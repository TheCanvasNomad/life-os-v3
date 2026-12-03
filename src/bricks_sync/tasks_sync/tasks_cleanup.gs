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
