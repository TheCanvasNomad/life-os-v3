/**
 * ============================================================================
 * LIFE OS v3.0 — ZERO-PII "Life OS" CALENDAR MILESTONE BRIDGE
 * Module: youtube_analytics_brick/gas_modules/calendar_milestones.gs
 * ============================================================================
 * Logs color-coded milestone events on the secondary "Life OS" calendar
 * (resolved dynamically via CalendarApp.getCalendarsByName('Life OS')) whenever:
 *   1. A channel crosses a subscriber milestone (100, 500, 1,000, 5,000, 10,000...)
 *   2. Latest Momentum_Index_7d_vs_28d in 🧮 METRICS_ENGINE >= 1.50
 * Every event links directly to 📊 YT_EXECUTIVE_HUD (#gid=...) with deterministic
 * ScriptProperties deduplication.
 * ============================================================================
 */

/**
 * Checks subscriber milestones and momentum surges for a synced channel and
 * writes deduplicated zero-PII events onto the "Life OS" Calendar.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {Object} ch Channel registry record
 * @param {number} currentSubCount Current lifetime subscriber count
 */
function checkAndLogYouTubeMilestones_(ss, ch, currentSubCount) {
  const props = PropertiesService.getScriptProperties();
  const cal = getLifeOSYouTubeCalendar_();
  const hudSheet = ss.getSheetByName(YT_CONFIG.TABS.HUD) || ss.getSheets()[0];
  const hudUrl = 'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/edit#gid=' + hudSheet.getSheetId();
  const now = new Date();
  const end = new Date(now.getTime() + 15 * 60000);

  // 1. Subscriber milestones (100, 500, 1k, 5k, 10k...)
  if (typeof currentSubCount === 'number' && currentSubCount > 0) {
    const prevMaxSub = Number(props.getProperty('YT_MAX_SUBS::' + ch.channelKey) || 0);
    for (let i = 0; i < YT_CONFIG.SUB_MILESTONES.length; i++) {
      const m = YT_CONFIG.SUB_MILESTONES[i];
      const dedupKey = 'YT_SUB_MILE::' + ch.channelKey + '::' + m;
      if (currentSubCount >= m && prevMaxSub > 0 && prevMaxSub < m && !props.getProperty(dedupKey)) {
        const ev = cal.createEvent(
          '📺 [YouTube Milestone] ' + ch.channelName + ' crossed ' + m.toLocaleString() + ' Subscribers!',
          now,
          end,
          {
            location: 'LifeOS v3.0 // P4 Creative Brand',
            description: [
              'Zero-PII YouTube Growth Milestone',
              '• Channel: ' + ch.channelName + ' (' + ch.channelKey + ')',
              '• Milestone Reached: ' + m.toLocaleString() + ' Subscribers (Live: ' + currentSubCount.toLocaleString() + ')',
              '• Executive HUD: ' + hudUrl,
              '[LifeOS_YT_MILESTONE:' + ch.channelKey + ':SUBS_' + m + ']'
            ].join('\n')
          }
        );
        ev.setColor('5'); // Banana / Gold
        props.setProperty(dedupKey, now.toISOString());
      }
    }
    if (currentSubCount > prevMaxSub) {
      props.setProperty('YT_MAX_SUBS::' + ch.channelKey, String(currentSubCount));
    }
  }

  // 2. Momentum Index >= 1.50 surge check (latest row for channel in 🧮 METRICS_ENGINE)
  const metricsSheet = ss.getSheetByName(YT_CONFIG.TABS.METRICS);
  if (!metricsSheet || metricsSheet.getLastRow() < 2) return;

  SpreadsheetApp.flush();
  const rows = metricsSheet.getRange(2, 1, Math.min(metricsSheet.getLastRow() - 1, 366), 17).getValues();
  let latestDate = '';
  let latestMomentum = 0;

  for (let r = rows.length - 1; r >= 0; r--) {
    const key = String(rows[r][2] || '').trim();
    if (key === ch.channelKey && rows[r][1]) {
      latestDate = String(rows[r][1]).slice(0, 10);
      latestMomentum = Number(rows[r][16] || 0); // Col Q: Momentum_Index_7d_vs_28d
      break;
    }
  }

  if (latestDate && latestMomentum >= YT_CONFIG.MOMENTUM_SURGE_THRESHOLD) {
    const surgeKey = 'YT_MOMENTUM::' + ch.channelKey + '::' + latestDate;
    if (!props.getProperty(surgeKey)) {
      const ev = cal.createEvent(
        '🚀 [YouTube Momentum Surge] ' + ch.channelName + ' (' + latestMomentum.toFixed(2) + 'x 7d/28d)',
        now,
        end,
        {
          location: 'LifeOS v3.0 // P4 Creative Brand',
          description: [
            'Zero-PII YouTube Velocity Alert',
            '• Channel: ' + ch.channelName + ' (' + ch.channelKey + ')',
            '• Momentum Index (7d vs 28d): ' + latestMomentum.toFixed(2) + 'x (Threshold: ' + YT_CONFIG.MOMENTUM_SURGE_THRESHOLD + 'x)',
            '• Anchor Date: ' + latestDate,
            '• Executive HUD: ' + hudUrl,
            '[LifeOS_YT_MOMENTUM:' + ch.channelKey + ':' + latestDate + ']'
          ].join('\n')
        }
      );
      ev.setColor('6'); // Tangerine
      props.setProperty(surgeKey, now.toISOString());
    }
  }
}

/**
 * Resolves the secondary "Life OS" Calendar dynamically by name.
 *
 * @return {GoogleAppsScript.Calendar.Calendar}
 */
function getLifeOSYouTubeCalendar_() {
  const matches = CalendarApp.getCalendarsByName(YT_CONFIG.CALENDAR_NAME);
  if (matches && matches.length > 0) return matches[0];
  return CalendarApp.createCalendar(YT_CONFIG.CALENDAR_NAME);
}
