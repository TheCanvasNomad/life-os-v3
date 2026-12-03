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
