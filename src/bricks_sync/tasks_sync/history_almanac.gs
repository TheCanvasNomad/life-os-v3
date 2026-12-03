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
