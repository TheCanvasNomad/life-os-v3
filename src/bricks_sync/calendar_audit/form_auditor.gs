/**
 * ============================================================================
 * LIFE OS v3.0 — UNIFIED FORM SUBMISSION AUDITOR (LAW-1 & ZERO-PII COMPLIANT)
 * Module: src/bricks_sync/calendar_audit/form_auditor.gs
 * ============================================================================
 * Scans ACTIVE_BRICK workbooks and active Layer-1 RAW_* Form silos listed in
 * LifeOS_Master_Bus!WORKBOOK_DIRECTORY (skipping frozen LEGACY_* / ARCHIVE_*
 * workbooks). Uses DriveApp last-modified timestamps as a fast pre-filter so
 * unchanged workbooks are skipped in milliseconds, keeping 15-min runs well
 * under Apps Script's 6-minute execution limit.
 * ============================================================================
 */

/**
 * Audits all eligible workbooks in WORKBOOK_DIRECTORY for newly appended Form rows.
 *
 * @param {boolean} seedOnly If true, records current cursors without emitting events.
 * @return {number} Number of Calendar events created.
 */
function syncFormSubmissionsToCalendar_(seedOnly) {
  const props = PropertiesService.getScriptProperties();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const dirSheet = ssMaster.getSheetByName(AUDIT_CONFIG.MASTER_BUS_SHEET_NAME);
  if (!dirSheet) throw new Error('Missing WORKBOOK_DIRECTORY tab on active spreadsheet.');

  const data = dirSheet.getDataRange().getValues();
  const found = findHeaderRow_(data, 'Spreadsheet_ID');
  if (found.rowIndex === -1) {
    throw new Error('Could not locate WORKBOOK_DIRECTORY header row.');
  }

  const headers = found.headers;
  // Support both live canonical 'Workbook_Key' and legacy 'Registry_Key'
  const idxKey = headers.indexOf('Workbook_Key') >= 0 ? headers.indexOf('Workbook_Key') : headers.indexOf('Registry_Key');
  const idxName = headers.indexOf('Workbook_Name');
  const idxPrimaryTab = headers.indexOf('Primary_Tab');
  const idxSecondaryTab = headers.indexOf('Secondary_Or_Parent_Tab');
  const idxDomain = headers.indexOf('Domain_Pillar');
  const idxId = headers.indexOf('Spreadsheet_ID');
  const idxStatus = headers.indexOf('Lifecycle_Status');

  const cal = seedOnly ? null : getLifeOSCalendar_();
  const hubSignals = seedOnly ? {} : readHubSignalMap_(ssMaster);
  const seenIds = {};
  let createdCount = 0;

  for (let r = found.rowIndex + 1; r < data.length; r++) {
    if (!seedOnly && createdCount >= AUDIT_CONFIG.MAX_EVENTS_PER_RUN) break;

    const status = idxStatus >= 0 ? String(data[r][idxStatus] || '').trim() : '';
    const spreadsheetId = idxId >= 0 ? String(data[r][idxId] || '').trim() : '';
    const workbookKey = idxKey >= 0 ? String(data[r][idxKey] || '').trim() : '';
    const workbookName = idxName >= 0 ? String(data[r][idxName] || '').trim() : '';
    const primaryTab = idxPrimaryTab >= 0 ? String(data[r][idxPrimaryTab] || '').trim() : '';
    const secondaryTab = idxSecondaryTab >= 0 ? String(data[r][idxSecondaryTab] || '').trim() : '';
    const domainPillar = idxDomain >= 0 ? String(data[r][idxDomain] || '').trim() : '';

    if (!spreadsheetId || seenIds[spreadsheetId]) continue;
    seenIds[spreadsheetId] = true;

    // Include ACTIVE_BRICK workbooks AND live Layer-1 RAW_* Form silos; skip ARCHIVE/LEGACY
    const isActiveBrick = /^ACTIVE/i.test(status);
    const isActiveRawSilo = /^RAW_/i.test(workbookKey) && !/^ARCHIVE/i.test(workbookName) && !/^LEGACY_/i.test(workbookKey);
    if (!isActiveBrick && !isActiveRawSilo) continue;

    // Fast Drive modified-time pre-filter (skips unchanged workbooks in milliseconds!)
    const modPropKey = 'FILE_MOD::' + spreadsheetId;
    let currentModIso = '';
    try {
      currentModIso = DriveApp.getFileById(spreadsheetId).getLastUpdated().toISOString();
    } catch (e) {
      Logger.log('Skipping inaccessible file (' + workbookName + '): ' + e.message);
      continue;
    }

    const prevModIso = props.getProperty(modPropKey);
    if (!seedOnly && prevModIso && prevModIso === currentModIso) {
      continue;
    }

    let wb;
    try {
      wb = SpreadsheetApp.openById(spreadsheetId);
    } catch (e) {
      Logger.log('Skipping unopened workbook (' + workbookName + '): ' + e.message);
      continue;
    }

    const strictPrivate = isStrictPrivateWorkbook_(workbookKey, workbookName);
    const hudUrl = resolveHudTabUrl_(wb, spreadsheetId, primaryTab);
    const cleanAssessmentName = resolveCleanAssessmentName_(wb, spreadsheetId, workbookName, props);
    const liveBrickSummary = (seedOnly || strictPrivate)
      ? ''
      : readBrickSignalsSummary_(wb, secondaryTab);

    let workbookHitCap = false;

    for (const sh of wb.getSheets()) {
      const tabName = sh.getName();
      if (!AUDIT_CONFIG.FORM_TAB_PATTERNS.some(function (rx) { return rx.test(tabName); })) continue;

      const lastRow = sh.getLastRow();
      const propKey = 'FORM_ROWS::' + spreadsheetId + '::' + tabName;
      const prevRow = Number(props.getProperty(propKey) || 0);

      if (seedOnly) {
        props.setProperty(propKey, String(lastRow));
        continue;
      }

      if (lastRow > prevRow && lastRow >= 2) {
        const startRow = Math.max(2, prevRow + 1);
        const numCols = sh.getLastColumn();
        const colHeaders = numCols > 0 ? sh.getRange(1, 1, 1, numCols).getValues()[0].map(String) : [];
        const newRows = sh.getRange(startRow, 1, lastRow - startRow + 1, numCols).getValues();
        let lastProcessedRow = prevRow;

        for (let i = 0; i < newRows.length; i++) {
          if (createdCount >= AUDIT_CONFIG.MAX_EVENTS_PER_RUN) {
            workbookHitCap = true;
            break;
          }

          const rowVals = newRows[i];
          const sheetRowNum = startRow + i;
          const runNumber = sheetRowNum - 1;
          const rawTs = rowVals[0];
          const eventTime = (rawTs instanceof Date && !isNaN(rawTs.getTime())) ? rawTs : new Date();
          const endTime = new Date(eventTime.getTime() + AUDIT_CONFIG.EVENT_DURATION_MINUTES * 60000);

          const resolvedLocation = resolveSubmissionLocation_(colHeaders, rowVals, hubSignals, props, strictPrivate);
          const safeMetrics = strictPrivate ? '' : buildZeroPiiRowSummary_(colHeaders, rowVals);
          const nextDueLine = computeNextRetestLine_(workbookKey, eventTime);

          // Compare against prior summary snapshot for quick-glance delta tracking
          const prevSnapKey = 'PREV_SUMMARY::' + (workbookKey || spreadsheetId);
          const prevSummary = strictPrivate ? '' : (props.getProperty(prevSnapKey) || '');
          const deltaLine = (!strictPrivate && liveBrickSummary && prevSummary && prevSummary !== liveBrickSummary)
            ? 'Prior Snapshot: ' + prevSummary
            : '';

          const title = cleanAssessmentName + ' (Run #' + runNumber + ')';
          const summaryBlock = strictPrivate
            ? 'Private Layer-1 submission recorded (STRICT ZERO-PII / ZERO-PROSE — open workbook HUD directly).'
            : (liveBrickSummary || (cleanAssessmentName + ' logged in ' + (domainPillar || 'LifeOS v3.0') + '.'));

          const description = [
            '📋 SUMMARY',
            summaryBlock,
            deltaLine ? '↩ ' + deltaLine : null,
            '',
            '🔗 SPREADSHEET & HUD LINK',
            hudUrl,
            '',
            '📊 QUICK-GLANCE TELEMETRY',
            '• Brick / Registry: ' + workbookName + (workbookKey ? ' (' + workbookKey + ')' : ''),
            '• Domain / Pillar: ' + (domainPillar || 'LifeOS Core'),
            '• Intake Tab: ' + tabName + ' (Row ' + sheetRowNum + ')',
            '• Submitted: ' + Utilities.formatDate(eventTime, Session.getScriptTimeZone(), 'EEE, MMM d, yyyy • h:mm a z'),
            nextDueLine ? '• ' + nextDueLine : null,
            safeMetrics ? '\n📈 ZERO-PII RESPONSE SNAPSHOT\n' + safeMetrics : null
          ].filter(function (x) { return x !== null; }).join('\n');

          const dedupKey = 'FORM:' + spreadsheetId + ':' + tabName + ':R' + sheetRowNum;
          const created = createRichLifeOSEvent_(cal, {
            dedupKey: dedupKey,
            title: title,
            startTime: eventTime,
            endTime: endTime,
            location: resolvedLocation,
            description: description,
            spreadsheetId: spreadsheetId,
            spreadsheetTitle: workbookName,
            colorId: pickBrickColorId_(workbookKey, domainPillar)
          }, props);

          if (created) createdCount++;
          lastProcessedRow = sheetRowNum;
        }

        props.setProperty(propKey, String(lastProcessedRow));
        if (!strictPrivate && liveBrickSummary) {
          props.setProperty('PREV_SUMMARY::' + (workbookKey || spreadsheetId), liveBrickSummary);
        }
      } else if (lastRow < prevRow) {
        props.setProperty(propKey, String(lastRow));
      }
    }

    // Only advance file modified-time cursor if all new rows in this workbook were processed
    if (!workbookHitCap) {
      props.setProperty(modPropKey, currentModIso);
    }
  }

  return createdCount;
}

/**
 * Reads the Brick's published SIGNALS_OUT (or emoji-prefixed '📤 SIGNALS_OUT')
 * tab for a concise zero-PII quick-glance summary line.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} wb
 * @param {string} secondaryTabHint
 * @return {string}
 */
function readBrickSignalsSummary_(wb, secondaryTabHint) {
  let sigOut = null;
  if (secondaryTabHint && /SIGNALS_OUT/i.test(secondaryTabHint)) {
    sigOut = wb.getSheetByName(secondaryTabHint);
  }
  if (!sigOut) {
    sigOut = wb.getSheetByName('SIGNALS_OUT') ||
      wb.getSheets().find(function (s) { return /SIGNALS_OUT/i.test(s.getName()); });
  }
  if (!sigOut || sigOut.getLastRow() < 2) return '';

  const rows = sigOut.getDataRange().getValues();
  const found = findHeaderRow_(rows, 'Signal_Key');
  const startRow = found.rowIndex >= 0 ? found.rowIndex + 1 : 1;
  const parts = [];

  for (let r = startRow; r < Math.min(rows.length, startRow + 6); r++) {
    const k = String(rows[r][0] || '').trim();
    const raw = String(rows[r][1] || '').trim();
    const state = String(rows[r][3] || '').trim();
    if (!k || !raw || /^#/.test(raw) || /AWAITING/i.test(raw)) continue;
    if (/^TIER 2/i.test(k) || /^Target_Attribute/i.test(k)) continue;
    parts.push(k + ': ' + raw + (state && !/^#/.test(state) ? ' [' + state + ']' : ''));
  }
  return parts.slice(0, 3).join(' | ');
}
