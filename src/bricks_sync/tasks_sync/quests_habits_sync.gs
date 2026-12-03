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
