/**
 * ============================================================================
 * LIFE OS v3.0 — STANDALONE GOOGLE TASKS CLEANUP, TWO-WAY SYNC & ALMANAC BUNDLE
 * ============================================================================
 * Assembled from src/bricks_sync/tasks_sync/*.gs (also bundled inside ID_MASTER_BUS.gs).
 * Bind to LifeOS_Master_Bus (enable Services (+) -> Tasks API [Tasks]).
 * ============================================================================
 */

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

