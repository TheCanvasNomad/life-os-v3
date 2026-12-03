/**
 * ============================================================================
 * LIFE OS v3.0 — LifeOS_Master_Bus (ID_MASTER_BUS) COPY-PASTE DEPLOY BUNDLE
 * ============================================================================
 * Auto-assembled from Law-2 modular sources in src/bricks_sync/calendar_audit/:
 *   1. utilities.gs       (Config, dynamic header finder, zero-PII sanitizers)
 *   2. calendar_writer.gs (Life OS calendar lookup, Drive attachments, dedup)
 *   3. form_auditor.gs    (Drive modified-time pre-filter + ACTIVE & RAW_* scan)
 *   4. signal_auditor.gs  (SYMBIOSIS_BUS Row-3 + HUB_SIGNAL_RELAY state flips)
 *   5. main.gs            (onOpen menu, setupTriggers, runLifeOSCalendarAudit)
 *
 * Host Workbook: LifeOS_Master_Bus (1Ti15qi_hkJ27LJ4VopZR5w5Gbo-MQw4xx_APh8KY5iQ)
 * Setup:
 *   1. Open LifeOS_Master_Bus -> Extensions -> Apps Script -> paste into Code.gs.
 *   2. (Optional) Left sidebar Services (+) -> Add Google Calendar API (Calendar).
 *   3. Run setupTriggers() once (or use menu: ⚡ LifeOS Audit -> Install Trigger).
 *   4. (Optional) Use menu: ⚡ LifeOS Audit -> 📍 Set Private Home Location.
 * ============================================================================
 */

// >>> MODULE: src/bricks_sync/calendar_audit/utilities.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — CALENDAR AUDIT UTILITIES & CONFIGURATION
 * Module: src/bricks_sync/calendar_audit/utilities.gs
 * ============================================================================
 * Shared configuration constants, dynamic header-row lookup, cached Form title
 * resolution, smart location resolver, next-retest cadence calculator, and
 * strict zero-PII / zero-prose sanitizers.
 *
 * Privacy Boundary:
 *   - ZERO hardcoded personal addresses/cities in source (configure home base
 *     privately via menu: ⚡ LifeOS Audit -> 📍 Set Private Home Location).
 *   - Strictly private bricks/silos (Pillar 0, Body Count, CRM, Financial, and
 *     sensitive RAW_DATA_* silos) are enforced as metadata-only logs.
 * ============================================================================
 */

const AUDIT_CONFIG = {
  TARGET_CALENDAR_NAME: 'Life OS',
  MASTER_BUS_SHEET_NAME: 'WORKBOOK_DIRECTORY',
  SYMBIOSIS_SHEET_NAME: 'SYMBIOSIS_BUS',
  HUB_RELAY_SHEET_NAME: 'HUB_SIGNAL_RELAY',
  SIGNAL_BUS_SHEET_NAME: 'SIGNAL_BUS',
  EVENT_DURATION_MINUTES: 15,
  MAX_EVENTS_PER_RUN: 25,
  DEFAULT_GENERIC_LOCATION: 'LifeOS Home Base',
  SCRIPT_PROP_HOME_LOCATION: 'LIFEOS_PRIVATE_HOME_LOCATION',
  FORM_TAB_PATTERNS: [
    /^Form Responses \d+$/i,
    /^Form_Responses_\d+$/i,
    /^RAW_DATA_/i,
    /^Intake/i
  ],
  EXCLUDED_PII_HEADERS: [
    'name', 'email', 'phone', 'address', 'note', 'notes', 'reflection',
    'journal', 'comment', 'details', 'description', 'story', 'why',
    'contact', 'partner', 'person', 'fear', 'regret', 'dilemma', 'sigil',
    'dream', 'past', 'family', 'advice', 'mistake', 'worst', 'secret',
    'vice', 'memory', 'trauma', 'incident', 'true will'
  ],
  // Strictly metadata-only bricks/silos: NEVER serialize response fields to Calendar
  STRICT_PRIVATE_KEY_PATTERNS: [
    /^ID_PILLAR_0$/i,
    /^ID_PILLAR_2$/i,
    /^ID_BODY_COUNT$/i,
    /^ID_CORE_CRM$/i,
    /^ID_MASTER_CONTACTS_SYNC$/i,
    /^ID_PURGED_CONTACTS_VAULT$/i,
    /^RAW_SHADOW/i,
    /^RAW_REGRET/i,
    /^RAW_FEAR/i,
    /^RAW_PAST/i,
    /^RAW_KNOW_THY_SELF/i,
    /^RAW_LIFE_AUDIT/i,
    /^RAW_5Q_LIFE_AUDIT/i,
    /^RAW_PERSONAL_DEV/i,
    /^RAW_ROMANTIC/i,
    /^RAW_WEEKLY_REL/i,
    /^RAW_RELATIONS_OTHERS/i,
    /^RAW_SENSE_OF_TOUCH/i,
    /^RAW_101_TRAVELER/i,
    /^RAW_FINANCIAL/i
  ],
  // Retest cadence in days for "Next Recommended Retest" quick-glance metadata
  CADENCE_DAYS_BY_KEY: {
    ID_DISC: 28,
    ID_MOC_BEHAVIOR: 14,
    ID_TEMPERAMENTS: 30,
    ID_FOUR_TEMPERAMENTS: 30,
    ID_PQ: 30,
    ID_GRIT: 90,
    ID_EQ: 90,
    ID_SOVEREIGNTY_DESIRE: 90,
    ID_CIVIC_SOVEREIGNTY: 90,
    ID_RIASEC: 180,
    ID_16PF: 180,
    ID_MBTI: 180,
    ID_OCEAN: 180,
    ID_ENNEAGRAM: 180,
    ID_LOVE_STYLES: 180
  }
};

/**
 * Dynamically locates the header row containing `requiredHeader` (handles
 * title banners on Rows 1–4 such as SYMBIOSIS_BUS Row 3 & HUB_SIGNAL_RELAY Row 4).
 *
 * @param {Array<Array<*>>} rows
 * @param {string} requiredHeader
 * @return {{rowIndex: number, headers: Array<string>}} rowIndex = -1 if not found
 */
function findHeaderRow_(rows, requiredHeader) {
  const maxScan = Math.min(rows.length, 10);
  for (let r = 0; r < maxScan; r++) {
    const normalized = rows[r].map(function (c) { return String(c || '').trim(); });
    if (normalized.indexOf(requiredHeader) !== -1) {
      return { rowIndex: r, headers: normalized };
    }
  }
  return { rowIndex: -1, headers: [] };
}

/**
 * Returns true if the registry key belongs to a strictly private / zero-prose boundary.
 *
 * @param {string} workbookKey
 * @param {string} workbookName
 * @return {boolean}
 */
function isStrictPrivateWorkbook_(workbookKey, workbookName) {
  const keyStr = String(workbookKey || '').trim();
  const nameStr = String(workbookName || '').trim();
  if (AUDIT_CONFIG.STRICT_PRIVATE_KEY_PATTERNS.some(function (rx) { return rx.test(keyStr); })) {
    return true;
  }
  return /Shadow|Ethical|Regret|Fear|PastReflections|Body Count|Core_CRM|Purged_Contacts|Master_Contacts/i.test(nameStr);
}

/**
 * Resolves LifeOS_feed_hub Spreadsheet ID dynamically from WORKBOOK_DIRECTORY.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @return {string}
 */
function lookupHubSpreadsheetId_(ssMaster) {
  const dirSheet = ssMaster.getSheetByName(AUDIT_CONFIG.MASTER_BUS_SHEET_NAME);
  if (!dirSheet || dirSheet.getLastRow() < 2) return '';
  const data = dirSheet.getDataRange().getValues();
  const found = findHeaderRow_(data, 'Spreadsheet_ID');
  if (found.rowIndex === -1) return '';

  const hdr = found.headers;
  const idxKey = hdr.indexOf('Workbook_Key');
  const idxName = hdr.indexOf('Workbook_Name');
  const idxId = hdr.indexOf('Spreadsheet_ID');

  for (let r = found.rowIndex + 1; r < data.length; r++) {
    const key = idxKey >= 0 ? String(data[r][idxKey] || '').trim() : '';
    const name = idxName >= 0 ? String(data[r][idxName] || '').trim() : '';
    if (key === 'ID_FEED_HUB' || name === 'LifeOS_feed_hub') {
      return String(data[r][idxId] || '').trim();
    }
  }
  return '';
}

/**
 * Resolves a clean assessment title, caching FormApp lookups in ScriptProperties
 * so FormApp.openByUrl() is not repeatedly invoked on every 15-minute run.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} wb
 * @param {string} spreadsheetId
 * @param {string} fallbackName
 * @param {GoogleAppsScript.Properties.Properties} props
 * @return {string}
 */
function resolveCleanAssessmentName_(wb, spreadsheetId, fallbackName, props) {
  const cacheKey = 'FORM_TITLE::' + spreadsheetId;
  const cached = props.getProperty(cacheKey);
  if (cached) return cached;

  let clean = '';
  try {
    const formUrl = wb.getFormUrl();
    if (formUrl) {
      const form = FormApp.openByUrl(formUrl);
      const formTitle = String(form.getTitle() || '').trim();
      if (formTitle) {
        clean = formTitle.replace(/^Life\s*OS\s*\/\/\s*/i, '').trim();
      }
    }
  } catch (e) {
    // Form may be unlinked or owned externally; fall back to workbook name
  }

  if (!clean) {
    clean = String(fallbackName || 'LifeOS Assessment')
      .replace(/^Life\s*OS\s*\/\/\s*/i, '')
      .replace(/^RAW_DATA_/i, '')
      .replace(/\(Responses\)/i, '')
      .replace(/_/g, ' ')
      .trim();
  }

  props.setProperty(cacheKey, clean);
  return clean;
}

/**
 * Resolves the direct URL to the Brick's Gold HUD tab using WORKBOOK_DIRECTORY
 * `Primary_Tab` first, then falling back to /HUD|DASHBOARD/i matching.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} wb
 * @param {string} spreadsheetId
 * @param {string} primaryTabHint
 * @return {string}
 */
function resolveHudTabUrl_(wb, spreadsheetId, primaryTabHint) {
  let target = null;
  if (primaryTabHint) {
    target = wb.getSheetByName(primaryTabHint);
  }
  if (!target) {
    const sheets = wb.getSheets();
    target = sheets.find(function (s) { return /HUD|DASHBOARD/i.test(s.getName()); }) || sheets[0];
  }
  const gid = target ? target.getSheetId() : 0;
  return 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/edit#gid=' + gid;
}

/**
 * Smart location resolver:
 *   1. Explicit row location/city/port column (if non-PII & <= 80 chars)
 *   2. Hub SIGNAL_BUS `CURRENT_LOCATION` / `ACTIVE_PORT_OR_CITY` / `ACTIVE_OPERATIONAL_PHASE`
 *   3. Private ScriptProperty home location (or generic 'LifeOS Home Base')
 *
 * @param {Array<string>} headers
 * @param {Array<*>} rowVals
 * @param {Object<string, string>} hubSignals
 * @param {GoogleAppsScript.Properties.Properties} props
 * @param {boolean} isStrictPrivate
 * @return {string}
 */
function resolveSubmissionLocation_(headers, rowVals, hubSignals, props, isStrictPrivate) {
  if (!isStrictPrivate && headers && rowVals) {
    for (let c = 0; c < headers.length; c++) {
      const h = String(headers[c] || '').toLowerCase();
      if (/(location|city|port|place|coordinates|device_loc)/.test(h) && h.indexOf('address') === -1) {
        const val = String(rowVals[c] || '').trim();
        if (val && val.length <= 80) return val;
      }
    }
  }

  const homeBase = props.getProperty(AUDIT_CONFIG.SCRIPT_PROP_HOME_LOCATION) || AUDIT_CONFIG.DEFAULT_GENERIC_LOCATION;
  if (hubSignals['CURRENT_LOCATION']) return hubSignals['CURRENT_LOCATION'];
  if (hubSignals['ACTIVE_PORT_OR_CITY']) return hubSignals['ACTIVE_PORT_OR_CITY'];
  if (hubSignals['ACTIVE_OPERATIONAL_PHASE']) {
    const phase = hubSignals['ACTIVE_OPERATIONAL_PHASE'];
    if (/sea|hitch|vessel|sentinel/i.test(phase)) {
      return 'At Sea — Global Sentinel (' + phase + ')';
    }
    return homeBase + ' (' + phase + ')';
  }
  return homeBase;
}

/**
 * Computes the next recommended retest line based on workbook cadence.
 *
 * @param {string} workbookKey
 * @param {Date} eventTime
 * @return {string}
 */
function computeNextRetestLine_(workbookKey, eventTime) {
  const days = AUDIT_CONFIG.CADENCE_DAYS_BY_KEY[workbookKey];
  if (!days) return '';
  const nextDate = new Date(eventTime.getTime() + days * 86400000);
  return 'Next Recommended Retest: ' +
    Utilities.formatDate(nextDate, Session.getScriptTimeZone(), 'MMM d, yyyy') +
    ' (' + days + '-day cadence)';
}

/**
 * Builds a strict zero-PII / zero-prose summary of numeric or short categorical
 * columns from a newly appended Form response row.
 *
 * @param {Array<string>} headers
 * @param {Array<*>} values
 * @return {string}
 */
function buildZeroPiiRowSummary_(headers, values) {
  const lines = [];
  for (let c = 1; c < headers.length; c++) {
    const h = String(headers[c] || '').trim();
    const v = values[c];
    if (!h || v === '' || v === null || v === undefined) continue;

    const lowerH = h.toLowerCase();
    if (AUDIT_CONFIG.EXCLUDED_PII_HEADERS.some(function (bad) { return lowerH.indexOf(bad) !== -1; })) {
      continue;
    }

    const strVal = String(v).trim();
    // Exclude emails, URLs, phone-like strings, and prose > 35 chars
    if (/@/.test(strVal) || /^https?:\/\//i.test(strVal) || /^\+?[\d\s\-()]{7,}$/.test(strVal)) {
      continue;
    }

    if (typeof v === 'number' || (!isNaN(Number(strVal)) && strVal !== '') || strVal.length <= 35) {
      lines.push('• ' + h + ': ' + strVal);
    }
    if (lines.length >= 10) break;
  }
  return lines.join('\n');
}

// >>> MODULE: src/bricks_sync/calendar_audit/calendar_writer.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — GOOGLE CALENDAR WRITER & DRIVE ATTACHMENT HELPER
 * Module: src/bricks_sync/calendar_audit/calendar_writer.gs
 * ============================================================================
 * Dynamically resolves the secondary "Life OS" calendar (never touches your
 * primary calendar), creates deduplicated color-coded events, and attaches the
 * source Google Sheet natively when the Google Calendar Advanced Service
 * (Identifier: Calendar) is enabled—falling back cleanly to CalendarApp.
 * ============================================================================
 */

/**
 * Resolves the "Life OS" calendar by exact name (never hardcodes calendar IDs).
 *
 * @return {GoogleAppsScript.Calendar.Calendar}
 */
function getLifeOSCalendar_() {
  const matches = CalendarApp.getCalendarsByName(AUDIT_CONFIG.TARGET_CALENDAR_NAME);
  if (matches && matches.length > 0) {
    return matches[0];
  }
  return CalendarApp.createCalendar(AUDIT_CONFIG.TARGET_CALENDAR_NAME);
}

/**
 * Chooses a consistent Google Calendar colorId by workbook key / domain pillar.
 *
 * @param {string} workbookKey
 * @param {string} domainPillar
 * @return {string}
 */
function pickBrickColorId_(workbookKey, domainPillar) {
  const combined = String(workbookKey || '') + ' ' + String(domainPillar || '');
  if (/DISC|16PF|MOC|TEMPERAMENT|MBTI|OCEAN|ENN|PQ|GRIT|RIASEC|EQ|LOVE|PSYCH_OS|SOVEREIGNTY|CIVIC/i.test(combined)) {
    return '3'; // Grape (Psychometrics & Mind)
  }
  if (/INTAKE|BIO|HEALTH|PILLAR_1|FLOW/i.test(combined)) {
    return '10'; // Basil (Health & Daily Pulse)
  }
  if (/PILLAR_0|SHADOW|DOPPELGANGER|REGRET|FEAR|ETHICAL/i.test(combined)) {
    return '8'; // Graphite (Private Shadow Metadata)
  }
  if (/ZODIAC|HD|KABBALAH|NUMEROLOGY|PILLAR_6|ESOTERIC/i.test(combined)) {
    return '1'; // Lavender (Esoteric / Natal)
  }
  return '7'; // Peacock (General LifeOS Brick / Pillar)
}

/**
 * Creates a rich Calendar event with deterministic deduplication and optional
 * native Google Drive spreadsheet attachment (Calendar Advanced Service).
 *
 * @param {GoogleAppsScript.Calendar.Calendar} cal
 * @param {Object} opts
 * @param {string} opts.dedupKey
 * @param {string} opts.title
 * @param {Date}   opts.startTime
 * @param {Date}   opts.endTime
 * @param {string} opts.location
 * @param {string} opts.description
 * @param {string} opts.spreadsheetId
 * @param {string} opts.spreadsheetTitle
 * @param {string} opts.colorId
 * @param {GoogleAppsScript.Properties.Properties} props
 * @return {boolean} true if event was created, false if skipped as duplicate
 */
function createRichLifeOSEvent_(cal, opts, props) {
  if (opts.dedupKey) {
    const dedupProp = 'AUDIT_DEDUP::' + opts.dedupKey;
    if (props.getProperty(dedupProp)) {
      return false;
    }
    props.setProperty(dedupProp, new Date().toISOString());
  }

  const calId = cal.getId();
  const fileUrl = 'https://docs.google.com/spreadsheets/d/' + opts.spreadsheetId + '/edit';
  const fullDescription = opts.description +
    (opts.dedupKey ? '\n\n[LifeOS_AUDIT_KEY:' + opts.dedupKey + ']' : '');

  try {
    if (typeof Calendar !== 'undefined' && Calendar.Events) {
      const resource = {
        summary: opts.title,
        location: opts.location,
        description: fullDescription,
        colorId: opts.colorId || '3',
        start: {
          dateTime: opts.startTime.toISOString(),
          timeZone: Session.getScriptTimeZone()
        },
        end: {
          dateTime: opts.endTime.toISOString(),
          timeZone: Session.getScriptTimeZone()
        },
        attachments: [
          {
            fileUrl: fileUrl,
            title: opts.spreadsheetTitle || opts.title,
            mimeType: 'application/vnd.google-apps.spreadsheet'
          }
        ]
      };
      Calendar.Events.insert(resource, calId, { supportsAttachments: true });
      return true;
    }
  } catch (e) {
    Logger.log('Advanced Calendar attachment fallback used: ' + e.message);
  }

  const ev = cal.createEvent(opts.title, opts.startTime, opts.endTime, {
    description: fullDescription,
    location: opts.location
  });
  if (opts.colorId) {
    ev.setColor(opts.colorId);
  }
  return true;
}

// >>> MODULE: src/bricks_sync/calendar_audit/form_auditor.gs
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

// >>> MODULE: src/bricks_sync/calendar_audit/signal_auditor.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — GUARDRAIL & SIGNAL STATE-CHANGE AUDITOR
 * Module: src/bricks_sync/calendar_audit/signal_auditor.gs
 * ============================================================================
 * Monitors:
 *   A. LifeOS_Master_Bus!SYMBIOSIS_BUS (dynamically locates Row 3 header `Rule_ID`)
 *   B. LifeOS_feed_hub!SIGNAL_BUS (reads local HUB_SIGNAL_RELAY first to avoid
 *      unnecessary cross-spreadsheet openById calls; falls back to Hub if needed)
 *
 * Strictly uses Column E (`Raw_Value`) for signal summaries and ignores formula
 * errors (`#REF!`, `#N/A`, etc.) or `AWAITING` / `UNLOGGED` placeholders.
 * ============================================================================
 */

/**
 * Reads the live Hub Signal table from local HUB_SIGNAL_RELAY (preferred) or
 * directly from LifeOS_feed_hub!SIGNAL_BUS as fallback.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @return {{rows: Array<Array<*>>, headerRow: number, headers: Array<string>, hubId: string}}
 */
function readHubSignalsTable_(ssMaster) {
  const hubId = lookupHubSpreadsheetId_(ssMaster);

  // Preferred: read unified HUB_SIGNAL_RELAY right inside LifeOS_Master_Bus
  const relaySheet = ssMaster.getSheetByName(AUDIT_CONFIG.HUB_RELAY_SHEET_NAME);
  if (relaySheet && relaySheet.getLastRow() >= 5) {
    const relayRows = relaySheet.getDataRange().getValues();
    const found = findHeaderRow_(relayRows, 'Signal_Key');
    if (found.rowIndex >= 0 && relayRows.length > found.rowIndex + 1) {
      return { rows: relayRows, headerRow: found.rowIndex, headers: found.headers, hubId: hubId };
    }
  }

  // Fallback: open LifeOS_feed_hub!SIGNAL_BUS directly
  if (hubId) {
    try {
      const hubWb = SpreadsheetApp.openById(hubId);
      const sigSheet = hubWb.getSheetByName(AUDIT_CONFIG.SIGNAL_BUS_SHEET_NAME);
      if (sigSheet && sigSheet.getLastRow() >= 2) {
        const sigRows = sigSheet.getDataRange().getValues();
        const found = findHeaderRow_(sigRows, 'Signal_Key');
        if (found.rowIndex >= 0) {
          return { rows: sigRows, headerRow: found.rowIndex, headers: found.headers, hubId: hubId };
        }
      }
    } catch (e) {
      Logger.log('Hub SIGNAL_BUS fallback skipped: ' + e.message);
    }
  }

  return { rows: [], headerRow: -1, headers: [], hubId: hubId };
}

/**
 * Returns a map of Signal_Key -> Raw_Value (Column E, NOT Column B Source_Brick).
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @return {Object<string, string>}
 */
function readHubSignalMap_(ssMaster) {
  const map = {};
  const table = readHubSignalsTable_(ssMaster);
  if (table.headerRow === -1) return map;

  const idxSig = table.headers.indexOf('Signal_Key');
  const idxRaw = table.headers.indexOf('Raw_Value');
  if (idxSig === -1 || idxRaw === -1) return map;

  for (let r = table.headerRow + 1; r < table.rows.length; r++) {
    const k = String(table.rows[r][idxSig] || '').trim();
    const rawVal = String(table.rows[r][idxRaw] || '').trim();
    if (k && rawVal && !/^#/.test(rawVal) && !/AWAITING|UNLOGGED/i.test(rawVal)) {
      map[k] = rawVal;
    }
  }
  return map;
}

/**
 * Detects state-tag flips across SYMBIOSIS_BUS & SIGNAL_BUS and logs them to
 * the "Life OS" calendar.
 *
 * @param {boolean} seedOnly If true, seeds current state cursors without emitting events.
 * @return {number} Number of Calendar events created.
 */
function syncSystemChangesToCalendar_(seedOnly) {
  const props = PropertiesService.getScriptProperties();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const cal = seedOnly ? null : getLifeOSCalendar_();
  const hubTable = readHubSignalsTable_(ssMaster);
  const hubSignals = seedOnly ? {} : readHubSignalMap_(ssMaster);
  const now = new Date();
  const dateStamp = Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd-HH');
  let changeCount = 0;

  // A. Monitor LifeOS_Master_Bus!SYMBIOSIS_BUS guardrails (header dynamically located at Row 3)
  const symSheet = ssMaster.getSheetByName(AUDIT_CONFIG.SYMBIOSIS_SHEET_NAME);
  if (symSheet && symSheet.getLastRow() >= 4) {
    const rows = symSheet.getDataRange().getValues();
    const found = findHeaderRow_(rows, 'Rule_ID');
    if (found.rowIndex >= 0) {
      const hdr = found.headers;
      const idxRule = hdr.indexOf('Rule_ID');
      const idxName = hdr.indexOf('Guardrail_Name');
      const idxVal = hdr.indexOf('Live_Value');
      const idxBadge = hdr.indexOf('State_Badge');
      const idxAction = hdr.indexOf('Target_Action / Protocol');

      for (let r = found.rowIndex + 1; r < rows.length; r++) {
        const ruleId = idxRule >= 0 ? String(rows[r][idxRule] || '').trim() : '';
        if (!ruleId || !/^SYM_/i.test(ruleId)) continue;

        const badge = idxBadge >= 0 ? String(rows[r][idxBadge] || '').trim() : '';
        const val = idxVal >= 0 ? String(rows[r][idxVal] || '').trim() : '';
        const name = idxName >= 0 ? String(rows[r][idxName] || '').trim() : '';
        const action = idxAction >= 0 ? String(rows[r][idxAction] || '').trim() : '';

        if (!badge || /^#/.test(badge) || /AWAITING/i.test(badge)) continue;

        const key = 'SYM_STATE::' + ruleId;
        const prev = props.getProperty(key);

        if (seedOnly || prev === null) {
          props.setProperty(key, badge);
          continue;
        }

        if (badge !== prev) {
          if (changeCount < AUDIT_CONFIG.MAX_EVENTS_PER_RUN) {
            const end = new Date(now.getTime() + AUDIT_CONFIG.EVENT_DURATION_MINUTES * 60000);
            const dedupKey = 'SYM:' + ruleId + ':' + prev + '->' + badge + ':' + dateStamp;
            const created = createRichLifeOSEvent_(cal, {
              dedupKey: dedupKey,
              title: 'Guardrail Shift: ' + name + ' (' + prev + ' → ' + badge + ')',
              startTime: now,
              endTime: end,
              location: resolveSubmissionLocation_([], [], hubSignals, props, false),
              description: [
                '📋 SUMMARY',
                'Symbiosis Guardrail ' + ruleId + ' (' + name + ') shifted from ' + prev + ' to ' + badge + ' (Live Value: ' + val + ').',
                '',
                '🔗 SPREADSHEET LINK',
                'https://docs.google.com/spreadsheets/d/' + ssMaster.getId() + '/edit#gid=' + symSheet.getSheetId(),
                '',
                '⚡ PRESCRIBED PROTOCOL',
                action || 'Review SYMBIOSIS_BUS in LifeOS_Master_Bus.'
              ].join('\n'),
              spreadsheetId: ssMaster.getId(),
              spreadsheetTitle: ssMaster.getName(),
              colorId: '6' // Tangerine
            }, props);
            if (created) changeCount++;
          }
          props.setProperty(key, badge);
        }
      }
    }
  }

  // B. Monitor Hub SIGNAL_BUS state flips (via local HUB_SIGNAL_RELAY or Hub fallback)
  if (hubTable.headerRow >= 0) {
    const hdr = hubTable.headers;
    const idxSig = hdr.indexOf('Signal_Key');
    const idxBrick = hdr.indexOf('Source_Brick');
    const idxScore = hdr.indexOf('Normalized_Score_0_100');
    const idxState = hdr.indexOf('State_Tag');

    if (idxSig >= 0 && idxState >= 0) {
      for (let r = hubTable.headerRow + 1; r < hubTable.rows.length; r++) {
        const sigKey = String(hubTable.rows[r][idxSig] || '').trim();
        const stateTag = String(hubTable.rows[r][idxState] || '').trim();
        if (!sigKey || !stateTag || /^#/.test(stateTag) || /AWAITING|UNLOGGED/i.test(stateTag)) continue;

        const propKey = 'SIG_STATE::' + sigKey;
        const prevState = props.getProperty(propKey);

        if (seedOnly || prevState === null) {
          props.setProperty(propKey, stateTag);
          continue;
        }

        if (stateTag !== prevState) {
          if (changeCount < AUDIT_CONFIG.MAX_EVENTS_PER_RUN) {
            const end = new Date(now.getTime() + AUDIT_CONFIG.EVENT_DURATION_MINUTES * 60000);
            const brick = idxBrick >= 0 ? String(hubTable.rows[r][idxBrick] || '').trim() : '';
            const score = idxScore >= 0 ? String(hubTable.rows[r][idxScore] || '').trim() : '';
            const targetId = hubTable.hubId || ssMaster.getId();
            const dedupKey = 'SIG:' + sigKey + ':' + prevState + '->' + stateTag + ':' + dateStamp;

            const created = createRichLifeOSEvent_(cal, {
              dedupKey: dedupKey,
              title: 'Signal State Change: ' + sigKey + ' (' + prevState + ' → ' + stateTag + ')',
              startTime: now,
              endTime: end,
              location: resolveSubmissionLocation_([], [], hubSignals, props, false),
              description: [
                '📋 SUMMARY',
                sigKey + ' from ' + brick + ' transitioned from ' + prevState + ' to ' + stateTag + ' (Score: ' + score + '/100).',
                '',
                '🔗 SPREADSHEET LINK',
                'https://docs.google.com/spreadsheets/d/' + targetId + '/edit'
              ].join('\n'),
              spreadsheetId: targetId,
              spreadsheetTitle: 'LifeOS_feed_hub',
              colorId: '11' // Tomato
            }, props);
            if (created) changeCount++;
          }
          props.setProperty(propKey, stateTag);
        }
      }
    }
  }

  return changeCount;
}

// >>> MODULE: src/bricks_sync/calendar_audit/main.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — UNIFIED GOOGLE CALENDAR AUDIT ENTRYPOINTS & TRIGGERS (v3)
 * Module: src/bricks_sync/calendar_audit/main.gs
 * Host Workbook: LifeOS_Master_Bus (1Ti15qi_hkJ27LJ4VopZR5w5Gbo-MQw4xx_APh8KY5iQ)
 * ============================================================================
 * OPTIONAL ENHANCEMENT (Native Google Drive Attachments):
 *   Apps Script Editor -> Left Sidebar "Services (+)" -> Add "Google Calendar API"
 *   (Identifier: Calendar). Falls back cleanly to CalendarApp if not enabled.
 * ============================================================================
 */

/**
 * Adds the ⚡ LifeOS Audit menu when LifeOS_Master_Bus opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ LifeOS Audit')
    .addItem('🔄 Run Calendar Audit Now', 'runLifeOSCalendarAudit')
    .addItem('🌱 Seed Baseline Cursors (No Backfill)', 'seedLifeOSAuditBaselines')
    .addSeparator()
    .addItem('📍 Set Private Home Location', 'setDefaultHomeLocation')
    .addItem('⏰ Install 15-Min Calendar Audit Trigger', 'setupTriggers')
    .addToUi();
}

/**
 * Canonical LifeOS-v3 one-click installer (alias for setupLifeOSCalendarLogger).
 */
function setupTriggers() {
  setupLifeOSCalendarLogger();
}

/**
 * ONE-TIME SETUP:
 *   1. Verifies/provisions the secondary "Life OS" calendar.
 *   2. Seeds current Form row counts, Drive modified timestamps, and signal states
 *      so historical rows do not flood today's calendar.
 *   3. Installs an idempotent 15-minute time-driven trigger for runLifeOSCalendarAudit().
 */
function setupLifeOSCalendarLogger() {
  const cal = getLifeOSCalendar_();
  Logger.log('Verified target calendar: ' + cal.getName() + ' (' + cal.getId() + ')');

  seedLifeOSAuditBaselines();

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'runLifeOSCalendarAudit') {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('runLifeOSCalendarAudit')
    .timeBased()
    .everyMinutes(15)
    .create();

  Logger.log('Setup complete. 15-minute LifeOS Calendar Audit trigger is live.');
}

/**
 * Seeds all Form row cursors, file modified timestamps, and signal states without
 * creating retroactive calendar events.
 */
function seedLifeOSAuditBaselines() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    syncFormSubmissionsToCalendar_(true);
    syncSystemChangesToCalendar_(true);
    PropertiesService.getScriptProperties().setProperty('LIFEOS_AUDIT_SEEDED', 'true');
    Logger.log('Baseline cursors seeded cleanly (0 historical events emitted).');
  } finally {
    lock.releaseLock();
  }
}

/**
 * MAIN TRIGGER HANDLER (Runs every 15 minutes or manually via menu).
 * Auto-seeds on first invocation if setupTriggers() has not been run yet.
 */
function runLifeOSCalendarAudit() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    Logger.log('Another audit run is already active; skipping.');
    return;
  }
  try {
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('LIFEOS_AUDIT_SEEDED') !== 'true') {
      syncFormSubmissionsToCalendar_(true);
      syncSystemChangesToCalendar_(true);
      props.setProperty('LIFEOS_AUDIT_SEEDED', 'true');
      Logger.log('First-run auto-seed complete (0 historical events emitted). Subsequent runs will log new activity.');
      return;
    }
    const formEvents = syncFormSubmissionsToCalendar_(false);
    const changeEvents = syncSystemChangesToCalendar_(false);
    Logger.log('Audit complete: ' + formEvents + ' form event(s), ' + changeEvents + ' system change(s) logged.');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Prompts the user to store their private fallback home location in ScriptProperties
 * (never committed to GitHub or spreadsheet cells).
 */
function setDefaultHomeLocation() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  const current = props.getProperty(AUDIT_CONFIG.SCRIPT_PROP_HOME_LOCATION) || AUDIT_CONFIG.DEFAULT_GENERIC_LOCATION;
  const resp = ui.prompt(
    'Set Private Home Base Location',
    'Stored privately in ScriptProperties only (current: ' + current + '):',
    ui.ButtonSet.OK_CANCEL
  );
  if (resp.getSelectedButton() === ui.Button.OK) {
    const val = String(resp.getResponseText() || '').trim();
    if (val) {
      props.setProperty(AUDIT_CONFIG.SCRIPT_PROP_HOME_LOCATION, val);
      ui.alert('Saved private home base location to ScriptProperties.');
    }
  }
}

