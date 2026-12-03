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
