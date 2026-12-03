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
