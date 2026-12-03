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
