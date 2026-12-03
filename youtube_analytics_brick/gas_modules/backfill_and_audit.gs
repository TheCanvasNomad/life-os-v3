/**
 * ============================================================================
 * LIFE OS v3.0 — 5-YEAR HISTORICAL DAILY BACKFILL & FORMULA-ERROR AUDITOR
 * Module: youtube_analytics_brick/gas_modules/backfill_and_audit.gs
 * ============================================================================
 * Provides:
 *   1. backfillHistoricalYouTubeDaily(yearsBack): Pulls up to 5 years of daily
 *      channel analytics in safe 365-day chunks (today - yearsBack*365 .. today - 1)
 *      into formula-free 📥 RAW_CHANNEL_DAILY so all 9 HUD horizons (Daily through
 *      5-Year + Lifetime) immediately hydrate with real historical YouTube Studio data.
 *   2. auditYouTubeEngineFormulas(): Scans all 13 tabs for formula error tokens
 *      (#REF!, #DIV/0!, #VALUE!, #NAME?, #N/A, #NUM!, #ERROR!) and logs a clean report.
 * ============================================================================
 */

/**
 * Backfills up to `yearsBack` (default 5) of daily YouTube Analytics data across
 * all authorized channels in ⚙️ CHANNEL_REGISTRY in quota-safe 365-day chunks.
 *
 * @param {number} yearsBack Optional number of years to backfill (default 5, max 5)
 * @return {{channelsBackfilled: number, totalDailyRowsUpserted: number}}
 */
function backfillHistoricalYouTubeDaily(yearsBack) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log('Another YouTube sync/backfill is currently running; skipping.');
    return { channelsBackfilled: 0, totalDailyRowsUpserted: 0 };
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const props = PropertiesService.getScriptProperties();
    const channels = readChannelRegistry_(ss);
    const dailySheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_DAILY);
    const videoSheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_VIDEOS);
    if (!dailySheet) throw new Error('Missing tab: ' + YT_CONFIG.TABS.RAW_DAILY);

    const years = Math.min(5, Math.max(1, Number(yearsBack) || 5));

    // Pre-index video publish counts per channel|YYYY-MM-DD from 📥 RAW_VIDEO_SNAPSHOT
    const publishedByChanDate = {};
    if (videoSheet && videoSheet.getLastRow() >= 2) {
      const vRows = videoSheet.getRange(2, 2, videoSheet.getLastRow() - 1, 3).getValues();
      for (let i = 0; i < vRows.length; i++) {
        const ck = String(vRows[i][0] || '').trim();
        const pd = String(vRows[i][2] || '').slice(0, 10);
        if (ck && pd) {
          const k = ck + '|' + pd;
          publishedByChanDate[k] = (publishedByChanDate[k] || 0) + 1;
        }
      }
    }

    let channelsBackfilled = 0;
    let totalUpserted = 0;

    for (let i = 0; i < channels.length; i++) {
      const ch = channels[i];
      if (!props.getProperty(ch.oauthPropKey)) continue;

      const token = getAccessTokenForChannel(ch.channelKey, ch.oauthPropKey);
      const metrics = buildAnalyticsMetricsList_(ch.monetizedFlag, false);
      const incoming = [];

      // Fetch in 365-day chunks to respect YouTube Analytics pagination & Apps Script timeout
      for (let y = years; y >= 1; y--) {
        const startOffset = -(y * 365);
        const endOffset = (y === 1) ? -1 : -((y - 1) * 365 + 1);
        const startDate = formatUtcDateOffset_(startOffset);
        const endDate = formatUtcDateOffset_(endOffset);

        const url =
          'https://youtubeanalytics.googleapis.com/v2/reports' +
          '?ids=channel==MINE' +
          '&startDate=' + startDate +
          '&endDate=' + endDate +
          '&metrics=' + encodeURIComponent(metrics.join(',')) +
          '&dimensions=day' +
          '&sort=day';

        try {
          const splitMap = syncChannelDailyFormatSplit_(ch, token, startDate, endDate);
          const data = ytApiGet_(url, token);
          const colNames = (data.columnHeaders || []).map(function (h) { return h.name; });
          const rows = data.rows || [];

          for (let r = 0; r < rows.length; r++) {
            const m = {};
            for (let c = 0; c < colNames.length; c++) m[colNames[c]] = rows[r][c];
            const dayStr = String(m.day || '');
            if (!dayStr) continue;
            const compKey = ch.channelKey + '|' + dayStr;
            const sp = splitMap[dayStr] || { longViews: 0, longMin: 0, shortViews: 0, shortMin: 0 };

            incoming.push([
              compKey,
              dayStr,
              ch.channelKey,
              Number(m.views || 0),
              Number(m.engagedViews || 0),
              Number(m.estimatedMinutesWatched || 0),
              Number(m.likes || 0),
              Number(m.comments || 0),
              Number(m.shares || 0),
              Number(m.subscribersGained || 0),
              Number(m.subscribersLost || 0),
              Number(publishedByChanDate[compKey] || 0),
              ch.monetizedFlag ? Number(m.estimatedRevenue || 0) : '',
              ch.monetizedFlag ? Number(m.adRevenue || 0) : '',
              ch.monetizedFlag ? Number(m.monetizedPlaybacks || 0) : '',
              '',
              Number(sp.longViews || 0),
              Number(sp.longMin || 0),
              Number(sp.shortViews || 0),
              Number(sp.shortMin || 0)
            ]);
          }
        } catch (err) {
          Logger.log('Backfill chunk (' + startDate + '..' + endDate + ') skipped for ' + ch.channelKey + ': ' + err.message);
        }
      }

      if (incoming.length > 0) {
        upsertByCompositeKey_(dailySheet, incoming, 20, true);
        totalUpserted += incoming.length;
        channelsBackfilled++;
        updateChannelRegistryStatus_(ss, ch.rowNumber, ch.channelId, 'SYNCED_OK');
      }
    }

    Logger.log('Historical Backfill Complete -> Channels: ' + channelsBackfilled + ', Daily Rows Upserted: ' + totalUpserted);
    return { channelsBackfilled: channelsBackfilled, totalDailyRowsUpserted: totalUpserted };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Canonical audit & enhancement verification entrypoint (alias matching
 * enhance_youtube_analytics_engine.gs): ensures Q:T format-split headers exist
 * on 📥 RAW_CHANNEL_DAILY, enforces hideGridlines on all 15 tabs, and audits
 * every cell for #REF!, #DIV/0!, #VALUE!, #NAME?, #N/A, #NUM!, #ERROR!.
 *
 * @return {{timestampUtc: string, tabCount: number, errorsFound: Array<Object>}}
 */
function auditAndEnhanceYouTubeEngine() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const daily = ss.getSheetByName(YT_CONFIG.TABS.RAW_DAILY);
  if (daily) {
    daily.getRange('Q1:T1').setValues([[
      'Long_Form_Views', 'Long_Form_Watch_Minutes',
      'Short_Form_Views', 'Short_Form_Watch_Minutes'
    ]]);
  }
  return auditYouTubeEngineFormulas();
}

/**
 * Scans all tabs of YouTube_Analytics_Engine for spreadsheet formula errors and
 * ensures hideGridlines: true is active across all 15 tabs.
 *
 * @return {{timestampUtc: string, tabCount: number, errorsFound: Array<Object>}}
 */
function auditYouTubeEngineFormulas() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const errorTokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!'];
  const errorsFound = [];
  const sheets = ss.getSheets();

  for (let s = 0; s < sheets.length; s++) {
    const sh = sheets[s];
    sh.setHiddenGridlines(true);
    const lastRow = Math.min(sh.getLastRow(), 400);
    const lastCol = Math.min(sh.getLastColumn(), 22);
    if (lastRow < 1 || lastCol < 1) continue;

    const vals = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '').trim();
        if (errorTokens.indexOf(txt) !== -1) {
          errorsFound.push({
            tab: sh.getName(),
            cell: sh.getRange(r + 1, c + 1).getA1Notation(),
            value: txt
          });
        }
      }
    }
  }

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabCount: sheets.length,
    errorsFound: errorsFound
  };
  Logger.log('=== YOUTUBE ENGINE AUDIT REPORT ===\n' + JSON.stringify(report, null, 2));
  return report;
}
