/**
 * ============================================================================
 * LIFE OS v3.0 — LifeOS_Master_Bus (ID_MASTER_BUS) UNIFIED DEPLOY BUNDLE
 * ============================================================================
 * Auto-assembled from Law-2 modular sources (zero hardcoded workbook/form IDs):
 *   Calendar Audit (src/bricks_sync/calendar_audit/):
 *     1. utilities.gs          (Config, dynamic header finder, zero-PII sanitizers)
 *     2. calendar_writer.gs    (Life OS calendar lookup, Drive attachments, dedup)
 *     3. form_auditor.gs       (Drive modified-time pre-filter + ACTIVE & RAW_* scan)
 *     4. signal_auditor.gs     (SYMBIOSIS_BUS Row-3 + HUB_SIGNAL_RELAY state flips)
 *     5. main.gs               (onOpen menu, setupTriggers, runLifeOSCalendarAudit)
 *   Google Tasks & Keep Almanac Sync (src/bricks_sync/tasks_sync/):
 *     6. tasks_helpers.gs      (WORKBOOK_DIRECTORY, MODULE_META & Tasks API helpers)
 *     7. tasks_cleanup.gs      (Captain's Log purge, 24-Block DISC 28d, MoC 14d, Why-Deck)
 *     8. quests_habits_sync.gs (Pillar 5 DATABASE <-> Google Tasks <-> Calendar <-> Hub)
 *     9. history_almanac.gs    (Today in History Keep Almanac Doc + Yearly 9am Reminders)
 *
 * Setup inside LifeOS_Master_Bus:
 *   1. Extensions -> Apps Script -> paste into Code.gs -> Save.
 *   2. Services (+) -> Add "Tasks API" (Tasks) & "Google Calendar API" (Calendar).
 *   3. Reload -> Menu ⚡ LifeOS Audit & Tasks:
 *      - Run Cleanup (Purge Captain's Log + Align DISC/MoC + Fold Afformations)
 *      - Run Migrate "Today in History" -> Keep Almanac & Yearly 9am Reminders
 *      - Install 15-Min Unified Audit & Tasks Trigger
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
 * Adds the ⚡ LifeOS Audit & Tasks custom menu when LifeOS_Master_Bus opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ LifeOS Audit & Tasks')
    .addItem('🔄 Run Calendar Audit + Quests/Habits Sync Now', 'runLifeOSCalendarAudit')
    .addItem('🧹 Cleanup: Purge Captain\'s Log + Align DISC/MoC + Fold Afformations', 'runFullTasksCleanupAndConsolidation')
    .addItem('📜 Migrate "Today in History" -> Keep Almanac & Yearly 9am Reminders', 'migrateTodayInHistoryToAlmanacAndCalendar')
    .addSeparator()
    .addItem('🏆 Sync Pillar 5 Quests & Habits Only', 'runTasksQuestsAndHabitsSync')
    .addItem('🌱 Seed Baseline Cursors (No Backfill)', 'seedLifeOSAuditBaselines')
    .addItem('📍 Set Private Home Location', 'setDefaultHomeLocation')
    .addItem('⏰ Install 15-Min Unified Audit & Tasks Trigger', 'setupTriggers')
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
    // Run Two-Way Pillar 5 Quests & Habits sync when Google Tasks Advanced Service is enabled
    let taskNote = 'Tasks service not enabled';
    if (typeof Tasks !== 'undefined' && Tasks.Tasklists && typeof syncPillar5QuestsWithTasks === 'function') {
      const qStats = syncPillar5QuestsWithTasks();
      const hStats = syncCompletedHabitsToCalendarAndHub();
      taskNote = 'Quests +' + qStats.spawned + '/done:' + qStats.completedFromTasks + ', Habits today:' + hStats.habitsToday;
    }
    Logger.log('Audit complete: ' + formEvents + ' form event(s), ' + changeEvents + ' system change(s) | ' + taskNote);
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

// >>> MODULE: src/bricks_sync/tasks_sync/tasks_helpers.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — GOOGLE TASKS & ALMANAC SHARED HELPERS (ZERO HARDCODED IDS)
 * Module: src/bricks_sync/tasks_sync/tasks_helpers.gs
 * ============================================================================
 * Dynamically resolves all workbook IDs from LifeOS_Master_Bus!WORKBOOK_DIRECTORY
 * and live Form URLs from each Brick's MODULE_META tab.
 *
 * REQUIRED ADVANCED SERVICE:
 *   Apps Script Editor -> Services (+) -> Add "Tasks API" (Identifier: Tasks)
 * OPTIONAL ADVANCED SERVICE:
 *   Apps Script Editor -> Services (+) -> Add "Google Calendar API" (Calendar)
 * ============================================================================
 */

const TASKS_SYNC_CONFIG = {
  TARGET_CALENDAR_NAME: 'Life OS',
  DIRECTORY_TAB: 'WORKBOOK_DIRECTORY',
  SIGNALS_OUT_TAB: 'SIGNALS_OUT',
  QUESTS_TASKLIST_TITLE: '🏆 LifeOS Quests',
  ASSESSMENTS_TASKLIST_TITLE: '🧭 LifeOS Assessments & Rituals',
  HABIT_LIST_PATTERN: /habit|daily|routine|morning|evening|protocol/i,
  CAPTAINS_LOG_STALE_REGEX: /^Captain's Log - \d{4}-\d{2}-\d{2}\s*\|/i,
  WHY_AFFORMATION_REGEX: /^(?:(?:99|100)\s+Days\s+of\s+Afformations\s*\()?\s*Why\b/i,
  TODAY_IN_HISTORY_REGEX: /(?:^today in history\b|^on this day\b|\banniversary\b|\bmilestone\b)/i,
  DISC_TASK_MATCH_REGEX: /^(?:🎯\s*)?disc\b/i,
  MOC_TASK_MATCH_REGEX: /(?:map of consciousness|\bmoc\b.*check[- ]?in)/i,
  AM_PRIMER_TASK_TITLE: '🎭 Daily Intake AM Primer — Afformation Deck',
  DISC_TASK_TITLE: '🎯 DISC Workplace Behavioral Assessment (24-Block)',
  MOC_TASK_TITLE: '🧠 Map of Consciousness Behavioral Check-In',
  DISC_CADENCE_DAYS: 28,
  MOC_CADENCE_DAYS: 14,
  ALMANAC_DOC_NAME: '📅 LifeOS_Today_In_History_Keep_Almanac',
  PROP_ALMANAC_DOC_ID: 'LIFEOS_HISTORY_ALMANAC_DOC_ID'
};

/**
 * Verifies the Google Tasks Advanced Service is enabled in Apps Script.
 */
function assertTasksServiceEnabled_() {
  if (typeof Tasks === 'undefined' || !Tasks.Tasklists || !Tasks.Tasks) {
    throw new Error(
      'Google Tasks Advanced Service is not enabled. ' +
      'In Apps Script Editor -> Left Sidebar "Services (+)" -> Add "Tasks API" (Identifier: Tasks).'
    );
  }
}

/**
 * Dynamically resolves a workbook's Spreadsheet ID & metadata row from
 * LifeOS_Master_Bus!WORKBOOK_DIRECTORY by Workbook_Key (zero hardcoded IDs).
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @param {string} workbookKey
 * @return {{id: string, name: string, primaryTab: string, url: string}|null}
 */
function lookupWorkbookByKey_(ssMaster, workbookKey) {
  const dirSheet = ssMaster.getSheetByName(TASKS_SYNC_CONFIG.DIRECTORY_TAB);
  if (!dirSheet || dirSheet.getLastRow() < 2) return null;

  const data = dirSheet.getDataRange().getValues();
  const hdr = data[0].map(function (c) { return String(c || '').trim(); });
  const idxKey = hdr.indexOf('Workbook_Key') >= 0 ? hdr.indexOf('Workbook_Key') : hdr.indexOf('Registry_Key');
  const idxName = hdr.indexOf('Workbook_Name');
  const idxPrimary = hdr.indexOf('Primary_Tab');
  const idxId = hdr.indexOf('Spreadsheet_ID');
  const idxUrl = hdr.indexOf('Direct_URL');

  for (let r = 1; r < data.length; r++) {
    const key = idxKey >= 0 ? String(data[r][idxKey] || '').trim() : '';
    if (key === workbookKey) {
      const sid = idxId >= 0 ? String(data[r][idxId] || '').trim() : '';
      return {
        id: sid,
        name: idxName >= 0 ? String(data[r][idxName] || '').trim() : workbookKey,
        primaryTab: idxPrimary >= 0 ? String(data[r][idxPrimary] || '').trim() : '',
        url: (idxUrl >= 0 && data[r][idxUrl]) ? String(data[r][idxUrl]).trim() : ('https://docs.google.com/spreadsheets/d/' + sid + '/edit')
      };
    }
  }
  return null;
}

/**
 * Reads a key-value field dynamically from a Brick's MODULE_META tab.
 *
 * @param {string} spreadsheetId
 * @param {Array<string>} candidateFields
 * @return {string}
 */
function readModuleMetaField_(spreadsheetId, candidateFields) {
  if (!spreadsheetId) return '';
  try {
    const wb = SpreadsheetApp.openById(spreadsheetId);
    const meta = wb.getSheetByName('MODULE_META');
    if (!meta || meta.getLastRow() < 2) return '';
    const rows = meta.getDataRange().getValues();
    for (let r = 1; r < rows.length; r++) {
      const f = String(rows[r][0] || '').trim();
      if (candidateFields.indexOf(f) !== -1) {
        return String(rows[r][1] || '').trim();
      }
    }
  } catch (e) {
    Logger.log('readModuleMetaField_ skipped for ' + spreadsheetId + ': ' + e.message);
  }
  return '';
}

/**
 * Lists ALL Google Tasklists with pagination.
 *
 * @return {Array<Object>}
 */
function listAllTaskLists_() {
  assertTasksServiceEnabled_();
  const lists = [];
  let pageToken = null;
  do {
    const resp = Tasks.Tasklists.list({ maxResults: 100, pageToken: pageToken });
    if (resp && resp.items) {
      Array.prototype.push.apply(lists, resp.items);
    }
    pageToken = resp && resp.nextPageToken ? resp.nextPageToken : null;
  } while (pageToken);
  return lists;
}

/**
 * Finds or creates a Google Tasklist by exact title.
 *
 * @param {string} title
 * @return {Object} Tasklist resource
 */
function getOrCreateTaskList_(title) {
  const lists = listAllTaskLists_();
  for (let i = 0; i < lists.length; i++) {
    if (String(lists[i].title || '').trim() === title) {
      return lists[i];
    }
  }
  return Tasks.Tasklists.insert({ title: title });
}

/**
 * Lists ALL tasks inside a given tasklistId with full pagination.
 *
 * @param {string} tasklistId
 * @param {boolean} includeCompleted
 * @return {Array<Object>}
 */
function listAllTasksInList_(tasklistId, includeCompleted) {
  assertTasksServiceEnabled_();
  const tasks = [];
  let pageToken = null;
  do {
    const resp = Tasks.Tasks.list(tasklistId, {
      maxResults: 100,
      showCompleted: !!includeCompleted,
      showHidden: !!includeCompleted,
      showDeleted: false,
      pageToken: pageToken
    });
    if (resp && resp.items) {
      Array.prototype.push.apply(tasks, resp.items);
    }
    pageToken = resp && resp.nextPageToken ? resp.nextPageToken : null;
  } while (pageToken);
  return tasks;
}

/**
 * Formats a Date as RFC 3339 midnight UTC string required by Tasks API `due`.
 *
 * @param {Date} dateObj
 * @return {string}
 */
function toTaskDueRfc3339_(dateObj) {
  const ymd = Utilities.formatDate(dateObj, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return ymd + 'T00:00:00.000Z';
}

/**
 * Resolves the secondary "Life OS" Calendar dynamically by name.
 *
 * @return {GoogleAppsScript.Calendar.Calendar}
 */
function getTasksTargetCalendar_() {
  const matches = CalendarApp.getCalendarsByName(TASKS_SYNC_CONFIG.TARGET_CALENDAR_NAME);
  if (matches && matches.length > 0) return matches[0];
  return CalendarApp.createCalendar(TASKS_SYNC_CONFIG.TARGET_CALENDAR_NAME);
}

// >>> MODULE: src/bricks_sync/tasks_sync/tasks_cleanup.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — GOOGLE TASKS CLEANUP & RECURRING ASSESSMENT ALIGNMENT
 * Module: src/bricks_sync/tasks_sync/tasks_cleanup.gs
 * ============================================================================
 * Implements:
 *   1. purgeStaleCaptainsLogTasks(): Deletes generated daily backlog tasks
 *      matching /^Captain's Log - \d{4}-\d{2}-\d{2}\s*\|/i across all task lists
 *      while preserving historical/audio memories (e.g. "Captain's Log - 11.20.21").
 *   2. alignRecurringAssessmentTasks(): Updates "Disc Test" -> live 24-Block
 *      Workplace DISC Form (28-day cadence) and ensures Map of Consciousness
 *      Behavioral Check-In is active on a 14-day cadence (with live Form URLs
 *      read dynamically from each Brick's MODULE_META tab).
 *   3. consolidateAfformationTasks(): Folds any redundant "Why..." afformation
 *      tasks into 🧭 Daily_Intake_Brick!AFFORMATION_DECK (without altering Layer 1
 *      Form Responses 1), installs one consolidated AM Primer task, and removes
 *      redundant "Why..." task clutter.
 * ============================================================================
 */

/**
 * Runs all three cleanup & consolidation operations safely under a script lock.
 */
function runFullTasksCleanupAndConsolidation() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log('Another LifeOS Tasks operation is running; skipping.');
    return;
  }
  try {
    const purged = purgeStaleCaptainsLogTasks();
    const aligned = alignRecurringAssessmentTasks();
    const consolidated = consolidateAfformationTasks();
    Logger.log(
      'Tasks Cleanup Summary -> Captain\'s Log purged: ' + purged.deleted +
      ' (preserved memories: ' + purged.preserved + '), ' +
      'Assessments aligned: ' + aligned.updated + ', ' +
      'Why-Afformation tasks cleaned: ' + consolidated.deleted +
      ' (custom prompts added to deck: ' + consolidated.addedToDeck + ').'
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * 1. PURGE STALE DAILY "Captain's Log - YYYY-MM-DD | ..." BACKLOG TASKS
 *    Preserves historical/audio memory tasks such as "Captain's Log - 11.20.21".
 *
 * @return {{deleted: number, preserved: number}}
 */
function purgeStaleCaptainsLogTasks() {
  assertTasksServiceEnabled_();
  const lists = listAllTaskLists_();
  let deleted = 0;
  let preserved = 0;

  for (let i = 0; i < lists.length; i++) {
    const tl = lists[i];
    const tasks = listAllTasksInList_(tl.id, true);
    for (let j = 0; j < tasks.length; j++) {
      const task = tasks[j];
      const title = String(task.title || '').trim();
      if (!/captain'?s\s+log/i.test(title)) continue;

      if (TASKS_SYNC_CONFIG.CAPTAINS_LOG_STALE_REGEX.test(title)) {
        try {
          Tasks.Tasks.remove(tl.id, task.id);
          deleted++;
        } catch (e) {
          Logger.log('Failed to delete stale Captain\'s Log task (' + title + '): ' + e.message);
        }
      } else {
        // Historical / audio memory entry (e.g. "Captain's Log - 11.20.21") -> PRESERVE
        preserved++;
      }
    }
  }

  Logger.log('purgeStaleCaptainsLogTasks: deleted=' + deleted + ', preserved=' + preserved);
  return { deleted: deleted, preserved: preserved };
}

/**
 * 2. ALIGN RECURRING ASSESSMENT TASKS (24-BLOCK DISC 28d + MOC CHECK-IN 14d)
 *    Resolves live Form URLs dynamically from MODULE_META (zero hardcoded IDs).
 *
 * @return {{updated: number}}
 */
function alignRecurringAssessmentTasks() {
  assertTasksServiceEnabled_();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const discWb = lookupWorkbookByKey_(ssMaster, 'ID_DISC');
  const mocWb = lookupWorkbookByKey_(ssMaster, 'ID_MOC_BEHAVIOR');

  const discFormUrl = discWb
    ? readModuleMetaField_(discWb.id, ['Linked_Form_URL'])
    : '';
  const mocFormId = mocWb
    ? readModuleMetaField_(mocWb.id, ['Source_Form_ID', 'Linked_Form_ID'])
    : '';
  const mocFormUrl = mocFormId
    ? ('https://docs.google.com/forms/d/' + mocFormId + '/viewform')
    : '';

  const targetList = getOrCreateTaskList_(TASKS_SYNC_CONFIG.ASSESSMENTS_TASKLIST_TITLE);
  const allLists = listAllTaskLists_();

  const specs = [
    {
      key: 'DISC',
      regex: TASKS_SYNC_CONFIG.DISC_TASK_MATCH_REGEX,
      title: TASKS_SYNC_CONFIG.DISC_TASK_TITLE,
      cadenceDays: TASKS_SYNC_CONFIG.DISC_CADENCE_DAYS,
      notes: [
        'Cadence: Every ' + TASKS_SYNC_CONFIG.DISC_CADENCE_DAYS + ' days (4-Week Workplace Retest)',
        '24-Block Forced-Choice Form: ' + (discFormUrl || '(Run ID_DISC_create_form.gs to link Form)'),
        'Brick HUD: ' + (discWb ? discWb.url : ''),
        '[LifeOS_RECURRING:ID_DISC:28d]'
      ].join('\n')
    },
    {
      key: 'MOC',
      regex: TASKS_SYNC_CONFIG.MOC_TASK_MATCH_REGEX,
      title: TASKS_SYNC_CONFIG.MOC_TASK_TITLE,
      cadenceDays: TASKS_SYNC_CONFIG.MOC_CADENCE_DAYS,
      notes: [
        'Cadence: Every ' + TASKS_SYNC_CONFIG.MOC_CADENCE_DAYS + ' days (Bi-Weekly Behavioral Altitude Check-In)',
        'Behavioral Check-In Form: ' + (mocFormUrl || '(Open 🧠 Consciousness_Behavior_Brick)'),
        'Brick HUD: ' + (mocWb ? mocWb.url : ''),
        '[LifeOS_RECURRING:ID_MOC_BEHAVIOR:14d]'
      ].join('\n')
    }
  ];

  let updated = 0;
  const now = new Date();

  for (let s = 0; s < specs.length; s++) {
    const spec = specs[s];
    let existingListId = null;
    let existingTask = null;

    for (let i = 0; i < allLists.length; i++) {
      const tasks = listAllTasksInList_(allLists[i].id, true);
      for (let j = 0; j < tasks.length; j++) {
        const t = tasks[j];
        if (spec.regex.test(String(t.title || '').trim())) {
          if (!existingTask) {
            existingTask = t;
            existingListId = allLists[i].id;
          } else {
            try { Tasks.Tasks.remove(allLists[i].id, t.id); } catch (e) {}
          }
        }
      }
    }

    const nextDue = new Date(now.getTime() + spec.cadenceDays * 86400000);
    if (existingTask) {
      const isCompleted = existingTask.status === 'completed';
      const patch = {
        title: spec.title,
        notes: spec.notes,
        status: 'needsAction',
        due: isCompleted ? toTaskDueRfc3339_(nextDue) : (existingTask.due || toTaskDueRfc3339_(nextDue))
      };
      if (isCompleted) patch.completed = null;
      Tasks.Tasks.patch(patch, existingListId, existingTask.id);
      updated++;
    } else {
      Tasks.Tasks.insert({
        title: spec.title,
        notes: spec.notes,
        due: toTaskDueRfc3339_(nextDue)
      }, targetList.id);
      updated++;
    }
  }

  return { updated: updated };
}

/**
 * 3. CONSOLIDATE REDUNDANT "Why..." AFFORMATION TASKS INTO DAILY_INTAKE_BRICK!AFFORMATION_DECK
 *    Appends any missing custom "Why..." prompt into AFFORMATION_DECK (never alters
 *    Layer-1 Form Responses 1), installs one consolidated AM Primer task, and removes
 *    redundant individual "Why..." tasks.
 *
 * @return {{deleted: number, addedToDeck: number}}
 */
function consolidateAfformationTasks() {
  assertTasksServiceEnabled_();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const diWbMeta = lookupWorkbookByKey_(ssMaster, 'ID_DAILY_INTAKE');
  if (!diWbMeta || !diWbMeta.id) {
    throw new Error('Could not resolve ID_DAILY_INTAKE from WORKBOOK_DIRECTORY.');
  }

  const diWb = SpreadsheetApp.openById(diWbMeta.id);
  const deckSheet = diWb.getSheetByName('AFFORMATION_DECK');
  if (!deckSheet) {
    throw new Error('Missing AFFORMATION_DECK tab inside 🧭 Daily_Intake_Brick.');
  }

  const lastRow = Math.max(2, deckSheet.getLastRow());
  const existingVals = deckSheet.getRange(2, 1, lastRow - 1, 7).getValues();
  const promptSet = {};
  let populatedCount = 0;

  for (let r = 0; r < existingVals.length; r++) {
    const idVal = String(existingVals[r][0] || '').trim();
    const promptVal = String(existingVals[r][2] || '').trim();
    if (idVal && promptVal) {
      populatedCount = r + 1;
      promptSet[promptVal.toLowerCase()] = true;
    }
  }

  const allLists = listAllTaskLists_();
  let deleted = 0;
  let addedToDeck = 0;

  for (let i = 0; i < allLists.length; i++) {
    const tl = allLists[i];
    const tasks = listAllTasksInList_(tl.id, true);
    for (let j = 0; j < tasks.length; j++) {
      const task = tasks[j];
      const title = String(task.title || '').trim();
      if (!title || title === TASKS_SYNC_CONFIG.AM_PRIMER_TASK_TITLE) continue;
      if (!TASKS_SYNC_CONFIG.WHY_AFFORMATION_REGEX.test(title)) continue;

      const m = title.match(/\((Why[^)]+)\)/i);
      const cleanPrompt = m ? m[1].trim() : title.replace(/^(?:99|100)\s+Days\s+of\s+Afformations[:\-\s]*/i, '').trim();

      if (cleanPrompt && !promptSet[cleanPrompt.toLowerCase()]) {
        populatedCount++;
        const writeRow = populatedCount + 1;
        const deckId = 'AFF_' + ('000' + populatedCount).slice(-3);
        deckSheet.getRange(writeRow, 1, 1, 4).setValues([[
          deckId,
          'Tasks Import',
          cleanPrompt,
          'Pillar 0/6: Mindset & Sovereignty'
        ]]);
        promptSet[cleanPrompt.toLowerCase()] = true;
        addedToDeck++;
      }

      try {
        Tasks.Tasks.remove(tl.id, task.id);
        deleted++;
      } catch (e) {
        Logger.log('Could not remove Why task (' + title + '): ' + e.message);
      }
    }
  }

  const targetList = getOrCreateTaskList_(TASKS_SYNC_CONFIG.ASSESSMENTS_TASKLIST_TITLE);
  const deckUrl = 'https://docs.google.com/spreadsheets/d/' + diWbMeta.id + '/edit#gid=' + deckSheet.getSheetId();
  const primerNotes = [
    'Consolidated 95-Card Afformation Rotation (replaces redundant individual "Why..." tasks).',
    'Open AFFORMATION_DECK / 🧭 DAILY_HUD AM Primer for today\'s active prompt:',
    deckUrl,
    '[LifeOS_AM_PRIMER:AFFORMATION_DECK]'
  ].join('\n');

  const listTasks = listAllTasksInList_(targetList.id, true);
  const existingPrimer = listTasks.find(function (t) {
    return String(t.title || '').trim() === TASKS_SYNC_CONFIG.AM_PRIMER_TASK_TITLE;
  });

  const todayDue = toTaskDueRfc3339_(new Date());
  if (existingPrimer) {
    Tasks.Tasks.patch({
      notes: primerNotes,
      status: 'needsAction',
      completed: null,
      due: existingPrimer.due || todayDue
    }, targetList.id, existingPrimer.id);
  } else {
    Tasks.Tasks.insert({
      title: TASKS_SYNC_CONFIG.AM_PRIMER_TASK_TITLE,
      notes: primerNotes,
      due: todayDue
    }, targetList.id);
  }

  return { deleted: deleted, addedToDeck: addedToDeck };
}

// >>> MODULE: src/bricks_sync/tasks_sync/quests_habits_sync.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — TWO-WAY PILLAR 5 QUESTS & HABITS SYNC (TASKS <-> CALENDAR <-> HUB)
 * Module: src/bricks_sync/tasks_sync/quests_habits_sync.gs
 * ============================================================================
 * Implements:
 *   1. syncPillar5QuestsWithTasks(): Two-way sync between
 *      🏆 Pillar_5_Experience_Legacy!DATABASE (Status Col N, Calendar_Event_ID Col P,
 *      GTask_ID Col Y) and the "🏆 LifeOS Quests" Google Tasks list + "Life OS" Calendar.
 *      Strictly obeys Law 1 (NEVER touches Layer-1 RAW_DATA_Quests).
 *   2. syncCompletedHabitsToCalendarAndHub(): Logs newly completed Google Tasks
 *      habits onto the "Life OS" Calendar (strict zero-PII metadata) and pushes
 *      daily habit & 7-day quest counts into LifeOS_Master_Bus!SIGNALS_OUT ->
 *      LifeOS_feed_hub!SIGNAL_BUS -> 🧠 Psych_OS_Brick!CONTEXT_IN.
 * ============================================================================
 */

/**
 * Runs both Quests two-way sync and Habit telemetry sync under a script lock.
 */
function runTasksQuestsAndHabitsSync() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log('Another LifeOS Tasks sync run is active; skipping.');
    return;
  }
  try {
    const qStats = syncPillar5QuestsWithTasks();
    const hStats = syncCompletedHabitsToCalendarAndHub();
    Logger.log(
      'Two-Way Sync Complete -> Quests spawned: ' + qStats.spawned +
      ', completed from Tasks: ' + qStats.completedFromTasks +
      ', completed in Tasks: ' + qStats.completedInTasks +
      ' | Habits logged today: ' + hStats.habitsToday +
      ' (new calendar events: ' + hStats.newHabitEvents + ').'
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * 1. TWO-WAY SYNC: 🏆 Pillar_5_Experience_Legacy!DATABASE <-> Google Tasks <-> "Life OS" Calendar
 *
 * @return {{spawned: number, completedFromTasks: number, completedInTasks: number, questsCompleted7d: number}}
 */
function syncPillar5QuestsWithTasks() {
  assertTasksServiceEnabled_();
  const props = PropertiesService.getScriptProperties();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const p5Meta = lookupWorkbookByKey_(ssMaster, 'ID_PILLAR_5');
  if (!p5Meta || !p5Meta.id) {
    throw new Error('Could not resolve ID_PILLAR_5 from WORKBOOK_DIRECTORY.');
  }

  const p5Wb = SpreadsheetApp.openById(p5Meta.id);
  const dbSheet = p5Wb.getSheetByName('DATABASE');
  if (!dbSheet || dbSheet.getLastRow() < 2) {
    return { spawned: 0, completedFromTasks: 0, completedInTasks: 0, questsCompleted7d: 0 };
  }

  const lastRow = dbSheet.getLastRow();
  const lastCol = Math.max(25, dbSheet.getLastColumn());
  const values = dbSheet.getRange(1, 1, lastRow, lastCol).getValues();
  const hdr = values[0].map(function (c) { return String(c || '').trim(); });

  const idxName = hdr.indexOf('Quest Name');
  const idxPillar = hdr.indexOf('Primary Pillar');
  const idxTier = hdr.indexOf('Quest Tier');
  const idxTargetDate = hdr.indexOf('Target Completion Date');
  const idxStatus = hdr.indexOf('Status');
  const idxCalId = hdr.indexOf('Calendar_Event_ID');
  const idxEisen = hdr.indexOf('Eisenhower_Quadrant');
  const idxGTask = hdr.indexOf('GTask_ID') >= 0 ? hdr.indexOf('GTask_ID') : 24;

  const questList = getOrCreateTaskList_(TASKS_SYNC_CONFIG.QUESTS_TASKLIST_TITLE);
  const allTasks = listAllTasksInList_(questList.id, true);
  const taskById = {};
  for (let i = 0; i < allTasks.length; i++) {
    taskById[allTasks[i].id] = allTasks[i];
  }

  const cal = getTasksTargetCalendar_();
  let spawned = 0;
  let completedFromTasks = 0;
  let completedInTasks = 0;
  let questsCompleted7d = 0;
  const sevenDaysAgoMs = Date.now() - 7 * 86400000;

  for (let r = 1; r < values.length; r++) {
    const sheetRow = r + 1;
    const questName = idxName >= 0 ? String(values[r][idxName] || '').trim() : '';
    if (!questName) continue;

    const status = idxStatus >= 0 ? String(values[r][idxStatus] || '').trim() : '';
    const pillar = idxPillar >= 0 ? String(values[r][idxPillar] || '').trim() : 'Pillar 5';
    const tier = idxTier >= 0 ? String(values[r][idxTier] || '').trim() : 'Quest';
    const eisen = idxEisen >= 0 ? String(values[r][idxEisen] || '').trim() : '';
    const targetDate = idxTargetDate >= 0 ? values[r][idxTargetDate] : null;
    const gTaskId = String(values[r][idxGTask] || '').trim();
    const linkedTask = gTaskId ? taskById[gTaskId] : null;

    if (linkedTask && linkedTask.status === 'completed') {
      const doneTime = linkedTask.completed ? new Date(linkedTask.completed) : new Date();
      if (doneTime.getTime() >= sevenDaysAgoMs) questsCompleted7d++;

      if (!/^Complete$/i.test(status) && idxStatus >= 0) {
        dbSheet.getRange(sheetRow, idxStatus + 1).setValue('Complete');
        completedFromTasks++;
      }

      const dedupKey = 'QUEST_DONE::' + p5Meta.id + '::R' + sheetRow + '::' + linkedTask.id;
      if (!props.getProperty(dedupKey)) {
        const end = new Date(doneTime.getTime() + 30 * 60000);
        const ev = cal.createEvent(
          '🏆 [Quest Complete] ' + questName,
          doneTime,
          end,
          {
            location: 'LifeOS v3.0 // Pillar 5 Quests',
            description: [
              'Quest Completed via Google Tasks Two-Way Sync',
              '• Pillar: ' + pillar,
              '• Tier: ' + tier + (eisen ? ' (' + eisen + ')' : ''),
              '• Workbook: ' + p5Meta.url,
              '[LifeOS_QUEST_DONE:' + linkedTask.id + ']'
            ].join('\n')
          }
        );
        ev.setColor('5'); // Banana / Gold
        if (idxCalId >= 0 && !String(values[r][idxCalId] || '').trim()) {
          dbSheet.getRange(sheetRow, idxCalId + 1).setValue(ev.getId());
        }
        props.setProperty(dedupKey, doneTime.toISOString());
      }
      continue;
    }

    if (/^In Progress$/i.test(status) && !linkedTask) {
      const newTaskPayload = {
        title: '🏆 ' + questName,
        notes: [
          'LifeOS Pillar 5 Active Quest (Zero-PII Metadata)',
          '• Pillar: ' + pillar,
          '• Tier: ' + tier + (eisen ? ' | ' + eisen : ''),
          '• Track in Pillar 5: ' + p5Meta.url,
          '[LifeOS_P5_ROW:' + sheetRow + ']'
        ].join('\n')
      };
      if (targetDate instanceof Date && !isNaN(targetDate.getTime())) {
        newTaskPayload.due = toTaskDueRfc3339_(targetDate);
      }
      const created = Tasks.Tasks.insert(newTaskPayload, questList.id);
      if (created && created.id) {
        dbSheet.getRange(sheetRow, idxGTask + 1).setValue(created.id);
        spawned++;
      }
      continue;
    }

    if (/^Complete$/i.test(status) && linkedTask && linkedTask.status !== 'completed') {
      Tasks.Tasks.patch({ status: 'completed', completed: new Date().toISOString() }, questList.id, linkedTask.id);
      completedInTasks++;
      questsCompleted7d++;
    }
  }

  updateMasterBusTaskCounter_(ssMaster, 3, questsCompleted7d);

  return {
    spawned: spawned,
    completedFromTasks: completedFromTasks,
    completedInTasks: completedInTasks,
    questsCompleted7d: questsCompleted7d
  };
}

/**
 * 2. LOG COMPLETED GOOGLE TASKS HABITS ONTO "Life OS" CALENDAR & FEED HUB / PSYCH OS
 *
 * @return {{habitsToday: number, newHabitEvents: number}}
 */
function syncCompletedHabitsToCalendarAndHub() {
  assertTasksServiceEnabled_();
  const props = PropertiesService.getScriptProperties();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const cal = getTasksTargetCalendar_();
  const tz = Session.getScriptTimeZone();
  const todayYmd = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');

  const lists = listAllTaskLists_();
  let habitsToday = 0;
  let newHabitEvents = 0;

  for (let i = 0; i < lists.length; i++) {
    const tl = lists[i];
    const listTitle = String(tl.title || '').trim();
    if (!TASKS_SYNC_CONFIG.HABIT_LIST_PATTERN.test(listTitle)) continue;

    const tasks = listAllTasksInList_(tl.id, true);
    for (let j = 0; j < tasks.length; j++) {
      const task = tasks[j];
      if (task.status !== 'completed' || !task.completed) continue;

      const doneDate = new Date(task.completed);
      if (isNaN(doneDate.getTime())) continue;
      const doneYmd = Utilities.formatDate(doneDate, tz, 'yyyy-MM-dd');
      if (doneYmd !== todayYmd) continue;

      habitsToday++;

      const dedupKey = 'HABIT_DONE::' + task.id + '::' + doneYmd;
      if (props.getProperty(dedupKey)) continue;

      const safeTitle = String(task.title || 'Daily Habit').trim().slice(0, 80);
      const end = new Date(doneDate.getTime() + 15 * 60000);
      const ev = cal.createEvent(
        '✅ [LifeOS Habit] ' + safeTitle,
        doneDate,
        end,
        {
          location: 'LifeOS v3.0 // Daily Habit Execution',
          description: [
            'Zero-PII Daily Habit Completion Log',
            '• Task List: ' + listTitle,
            '• Completed: ' + Utilities.formatDate(doneDate, tz, 'yyyy-MM-dd HH:mm z'),
            '[LifeOS_HABIT_KEY:' + task.id + ':' + doneYmd + ']'
          ].join('\n')
        }
      );
      ev.setColor('10'); // Basil / Green
      props.setProperty(dedupKey, doneDate.toISOString());
      newHabitEvents++;
    }
  }

  updateMasterBusTaskCounter_(ssMaster, 2, habitsToday);

  return { habitsToday: habitsToday, newHabitEvents: newHabitEvents };
}

/**
 * Updates numeric count + UTC timestamp on LifeOS_Master_Bus!SIGNALS_OUT (Rows 2–3).
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @param {number} rowIndex 2 = TASKS_HABITS_COMPLETED_TODAY, 3 = TASKS_QUESTS_COMPLETED_7D
 * @param {number} countValue
 */
function updateMasterBusTaskCounter_(ssMaster, rowIndex, countValue) {
  const sigSheet = ssMaster.getSheetByName(TASKS_SYNC_CONFIG.SIGNALS_OUT_TAB);
  if (!sigSheet) return;
  sigSheet.getRange(rowIndex, 8).setValue(countValue);
  sigSheet.getRange(rowIndex, 10).setValue(new Date());
}

// >>> MODULE: src/bricks_sync/tasks_sync/history_almanac.gs
/**
 * ============================================================================
 * LIFE OS v3.0 — "TODAY IN HISTORY" KEEP ALMANAC & YEARLY 9:00 AM REMINDERS
 * Module: src/bricks_sync/tasks_sync/history_almanac.gs
 * ============================================================================
 * Implements Section 3:
 *   - Scans Google Tasks lists for "Today in History" / yearly milestone / quote
 *     entries.
 *   - Exports & formats them cleanly into a private Google Keep-ready Almanac
 *     Checklist Google Doc saved directly inside LifeOS_v3_Control (NEVER written
 *     to LOOKER_*, SIGNALS_OUT, or GitHub snapshots).
 *   - Pairs each dated entry with a yearly 9:00 AM recurring event on the
 *     "Life OS" Calendar (RRULE:FREQ=YEARLY, deduplicated via [LifeOS_ALMANAC:...]).
 *   - Removes migrated "Today in History" items from daily Google Tasks so daily
 *     execution lists stay clutter-free.
 * ============================================================================
 */

/**
 * Migrates "Today in History" tasks into a private Google Keep-formatted Almanac
 * Google Doc + yearly 9:00 AM "Life OS" Calendar reminders, then clears task clutter.
 *
 * @param {boolean} removeMigratedTasks Default true; pass false for dry-run copy only.
 * @return {{migrated: number, calendarReminders: number, removedTasks: number, docUrl: string}}
 */
function migrateTodayInHistoryToAlmanacAndCalendar(removeMigratedTasks) {
  const shouldRemove = (removeMigratedTasks === undefined) ? true : !!removeMigratedTasks;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log('Another LifeOS Almanac migration is active; skipping.');
    return { migrated: 0, calendarReminders: 0, removedTasks: 0, docUrl: '' };
  }

  try {
    assertTasksServiceEnabled_();
    const props = PropertiesService.getScriptProperties();
    const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
    const cal = getTasksTargetCalendar_();
    const tz = Session.getScriptTimeZone();

    const lists = listAllTaskLists_();
    const entries = [];

    for (let i = 0; i < lists.length; i++) {
      const tl = lists[i];
      const listTitle = String(tl.title || '').trim();
      const isHistoryList = /today in history|on this day|almanac|milestones|quotes/i.test(listTitle);
      const tasks = listAllTasksInList_(tl.id, true);

      for (let j = 0; j < tasks.length; j++) {
        const task = tasks[j];
        const title = String(task.title || '').trim();
        if (!title) continue;
        if (!isHistoryList && !TASKS_SYNC_CONFIG.TODAY_IN_HISTORY_REGEX.test(title)) continue;

        const parsedDate = parseAlmanacMonthDay_(title, task.due);
        entries.push({
          listId: tl.id,
          taskId: task.id,
          listTitle: listTitle,
          title: title,
          notes: String(task.notes || '').trim(),
          monthDay: parsedDate.monthDay,
          monthIndex: parsedDate.monthIndex,
          dayNum: parsedDate.dayNum
        });
      }
    }

    // Sort chronologically by MM-DD
    entries.sort(function (a, b) {
      return a.monthDay.localeCompare(b.monthDay);
    });

    // Build/update private Google Keep-ready Almanac Doc inside LifeOS_v3_Control
    const doc = getOrCreatePrivateAlmanacDoc_(ssMaster, props);
    const body = doc.getBody();
    body.clear();

    body.appendParagraph('📅 LIFEOS v3.0 — "TODAY IN HISTORY" GOOGLE KEEP ALMANAC')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);
    body.appendParagraph(
      'Private Personal Almanac (STRICTLY EXCLUDED from LOOKER_*, SIGNALS_OUT & GitHub). ' +
      'Copy any month block directly into a Google Keep note or checklist.'
    );
    body.appendParagraph('Last Exported: ' + Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm z'));
    body.appendParagraph('');

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December', 'Undated / Timeless Quotes'
    ];
    let currentBucket = -1;
    let calendarReminders = 0;
    let removedTasks = 0;

    if (entries.length === 0) {
      body.appendParagraph('☐ No pending "Today in History" tasks found in Google Tasks (all clear or already migrated).');
    } else {
      for (let e = 0; e < entries.length; e++) {
        const item = entries[e];
        if (item.monthIndex !== currentBucket) {
          currentBucket = item.monthIndex;
          body.appendParagraph('📌 ' + monthNames[currentBucket])
            .setHeading(DocumentApp.ParagraphHeading.HEADING2);
        }

        // Google Keep checklist-compatible format
        const line = '☐ [' + item.monthDay + '] ' + item.title + (item.notes ? ' — ' + item.notes.replace(/\s+/g, ' ') : '');
        body.appendParagraph(line);

        // Schedule yearly 9:00 AM recurring reminder on "Life OS" Calendar if MM-DD is known
        if (item.monthIndex >= 0 && item.monthIndex <= 11 && item.dayNum >= 1 && item.dayNum <= 31) {
          const almanacKey = item.monthDay + ':' + item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
          const propKey = 'ALMANAC_CAL::' + almanacKey;

          if (!props.getProperty(propKey)) {
            const yearNow = new Date().getFullYear();
            const start9am = new Date(yearNow, item.monthIndex, item.dayNum, 9, 0, 0);
            const end915am = new Date(yearNow, item.monthIndex, item.dayNum, 9, 15, 0);
            const recurrence = CalendarApp.newRecurrence().addYearlyRule();

            const series = cal.createEventSeries(
              '📜 Today in History: ' + item.title,
              start9am,
              end915am,
              recurrence,
              {
                location: 'LifeOS Almanac // Private Keep Archive',
                description: [
                  'Yearly 9:00 AM LifeOS Almanac Reminder (Zero-PII Calendar Pointer)',
                  '• Private Keep Almanac Doc: ' + doc.getUrl(),
                  '[LifeOS_ALMANAC:' + almanacKey + ']'
                ].join('\n')
              }
            );
            series.setColor('9'); // Blueberry
            props.setProperty(propKey, new Date().toISOString());
            calendarReminders++;
          }
        }

        if (shouldRemove) {
          try {
            Tasks.Tasks.remove(item.listId, item.taskId);
            removedTasks++;
          } catch (err) {
            Logger.log('Could not remove migrated history task (' + item.title + '): ' + err.message);
          }
        }
      }
    }

    doc.saveAndClose();
    Logger.log(
      'Almanac Migration Complete -> entries=' + entries.length +
      ', yearly 9am reminders=' + calendarReminders +
      ', removedTasks=' + removedTasks +
      ', doc=' + doc.getUrl()
    );

    return {
      migrated: entries.length,
      calendarReminders: calendarReminders,
      removedTasks: removedTasks,
      docUrl: doc.getUrl()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Finds or creates the private Google Keep Almanac Google Doc inside the same
 * parent folder as LifeOS_Master_Bus (LifeOS_v3_Control).
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @param {GoogleAppsScript.Properties.Properties} props
 * @return {GoogleAppsScript.Document.Document}
 */
function getOrCreatePrivateAlmanacDoc_(ssMaster, props) {
  const existingId = props.getProperty(TASKS_SYNC_CONFIG.PROP_ALMANAC_DOC_ID);
  if (existingId) {
    try {
      return DocumentApp.openById(existingId);
    } catch (e) {}
  }

  const doc = DocumentApp.create(TASKS_SYNC_CONFIG.ALMANAC_DOC_NAME);
  const docFile = DriveApp.getFileById(doc.getId());
  try {
    const masterFile = DriveApp.getFileById(ssMaster.getId());
    const parents = masterFile.getParents();
    if (parents.hasNext()) {
      docFile.moveTo(parents.next());
    }
  } catch (e) {
    Logger.log('Could not move Almanac Doc to LifeOS_v3_Control: ' + e.message);
  }
  props.setProperty(TASKS_SYNC_CONFIG.PROP_ALMANAC_DOC_ID, doc.getId());
  return doc;
}

/**
 * Extracts MM-DD from task due date or title (supports "MM/DD", "MM.DD.YY", "Jan 15").
 *
 * @param {string} title
 * @param {string} dueIso
 * @return {{monthDay: string, monthIndex: number, dayNum: number}}
 */
function parseAlmanacMonthDay_(title, dueIso) {
  if (dueIso) {
    const d = new Date(dueIso);
    if (!isNaN(d.getTime())) {
      const m = d.getUTCMonth();
      const day = d.getUTCDate();
      return {
        monthDay: ('0' + (m + 1)).slice(-2) + '-' + ('0' + day).slice(-2),
        monthIndex: m,
        dayNum: day
      };
    }
  }

  const numMatch = String(title || '').match(/\b(0?[1-9]|1[0-2])[\/.\-](0?[1-9]|[12]\d|3[01])\b/);
  if (numMatch) {
    const m = parseInt(numMatch[1], 10) - 1;
    const day = parseInt(numMatch[2], 10);
    return {
      monthDay: ('0' + (m + 1)).slice(-2) + '-' + ('0' + day).slice(-2),
      monthIndex: m,
      dayNum: day
    };
  }

  return { monthDay: 'UNDATED', monthIndex: 12, dayNum: 0 };
}

