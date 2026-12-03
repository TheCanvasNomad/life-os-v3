/**
 * ============================================================================
 * LIFE OS v3.0 — DAY-1 HISTORICAL DAILY BACKFILL & 16-TAB ENGINE AUDITOR
 * Module: youtube_analytics_brick/gas_modules/backfill_and_audit.gs
 * ============================================================================
 * Provides:
 *   1. backfillHistoricalYouTubeData(): Pulls historical daily channel analytics
 *      (including Long-Form vs. Short-Form watch splits in Cols Q:T) back to each
 *      authorized channel's exact Day-1 creation date (snippet.publishedAt) in
 *      quota-safe 365-day chunks, while refreshing live Current_Subscribers (Col K)
 *      and Channel_Created_Date (Col L) on ⚙️ CHANNEL_REGISTRY.
 *   2. backfillHistoricalYouTubeDaily(): Backward-compatible alias calling
 *      backfillHistoricalYouTubeData().
 *   3. auditAndEnhanceYouTubeEngine() / auditYouTubeEngineFormulas(): Verifies
 *      schema headers (RAW_CHANNEL_DAILY Q1:T1, CHANNEL_REGISTRY K1:L1), enforces
 *      hideGridlines: true across all 16 tabs (incl. 💰 YPP_MONETIZATION_RADAR &
 *      1,825-row 5-year engines), and audits for #REF!, #DIV/0!, #VALUE!, #NAME?,
 *      #N/A, #NUM!, #ERROR!.
 * ============================================================================
 */

/**
 * Pulls historical daily metrics (including Long-Form vs. Short-Form watch
 * splits in Cols Q:T) back to each authorized channel's exact Day-1 creation
 * date in safe 365-day chunks.
 *
 * @param {string=} overrideStartDate Optional YYYY-MM-DD start override
 * @return {{channelsBackfilled: number, totalDailyRowsUpserted: number, channels: Array<Object>}}
 */
function backfillHistoricalYouTubeData(overrideStartDate) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log('Another YouTube sync/backfill is currently running; skipping.');
    return { channelsBackfilled: 0, totalDailyRowsUpserted: 0, channels: [] };
  }

  const startedAtMs = Date.now();
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const props = PropertiesService.getScriptProperties();
    const channels = readChannelRegistry_(ss);
    const dailySheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_DAILY);
    const videoSheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_VIDEOS);
    if (!dailySheet) throw new Error('Missing tab: ' + YT_CONFIG.TABS.RAW_DAILY);

    // Ensure Q1:T1 format-split headers exist on 📥 RAW_CHANNEL_DAILY
    dailySheet.getRange('Q1:T1').setValues([[
      'Long_Form_Views', 'Long_Form_Watch_Minutes',
      'Short_Form_Views', 'Short_Form_Watch_Minutes'
    ]]);

    // Pre-index video publish counts + earliest video publish date per channel
    const publishedByChanDate = {};
    const earliestVidByChan = {};
    if (videoSheet && videoSheet.getLastRow() >= 2) {
      const vRows = videoSheet.getRange(2, 2, videoSheet.getLastRow() - 1, 3).getValues();
      for (let i = 0; i < vRows.length; i++) {
        const ck = String(vRows[i][0] || '').trim();
        const pd = String(vRows[i][2] || '').slice(0, 10);
        if (ck && pd) {
          const k = ck + '|' + pd;
          publishedByChanDate[k] = (publishedByChanDate[k] || 0) + 1;
          if (!earliestVidByChan[ck] || pd < earliestVidByChan[ck]) {
            earliestVidByChan[ck] = pd;
          }
        }
      }
    }

    const yesterday = formatUtcDateOffset_(-1);
    const default5YrStart = formatUtcDateOffset_(-1825);
    let channelsBackfilled = 0;
    let totalUpserted = 0;
    const summary = [];

    for (let i = 0; i < channels.length; i++) {
      const ch = channels[i];
      if (!props.getProperty(ch.oauthPropKey)) continue;

      const token = getAccessTokenForChannel(ch.channelKey, ch.oauthPropKey);
      const chInfo = fetchAuthorizedChannelInfo_(token);
      const channelId = chInfo.channelId || ch.channelId;

      // Determine exact Day-1 start date (override -> channel snippet.publishedAt -> earliest video -> 5y ago)
      const day1Start =
        (overrideStartDate && /^\d{4}-\d{2}-\d{2}$/.test(String(overrideStartDate)))
          ? String(overrideStartDate)
          : (chInfo.publishedAt || earliestVidByChan[ch.channelKey] || default5YrStart);

      const metrics = buildAnalyticsMetricsList_(ch.monetizedFlag, false);
      const incoming = [];
      let cursor = day1Start;
      let chunksDone = 0;

      // Walk chronologically in safe 365-day chunks from Day 1 through yesterday
      while (cursor <= yesterday) {
        if (Date.now() - startedAtMs > 270000) {
          Logger.log('Approaching Apps Script time guard; committing fetched rows for ' + ch.channelKey + ' up to ' + cursor);
          break;
        }
        const rawEnd = addUtcDays_(cursor, 364);
        const chunkEnd = rawEnd < yesterday ? rawEnd : yesterday;

        const url =
          'https://youtubeanalytics.googleapis.com/v2/reports' +
          '?ids=channel==MINE' +
          '&startDate=' + cursor +
          '&endDate=' + chunkEnd +
          '&metrics=' + encodeURIComponent(metrics.join(',')) +
          '&dimensions=day' +
          '&sort=day';

        try {
          const splitMap = syncChannelDailyFormatSplit_(ch, token, cursor, chunkEnd);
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
          chunksDone++;
        } catch (err) {
          Logger.log('Day-1 backfill chunk (' + cursor + '..' + chunkEnd + ') skipped for ' + ch.channelKey + ': ' + err.message);
        }

        cursor = addUtcDays_(chunkEnd, 1);
      }

      if (incoming.length > 0) {
        upsertByCompositeKey_(dailySheet, incoming, 20, true);
        totalUpserted += incoming.length;
        channelsBackfilled++;
      }

      // Always refresh live subscriber count & Day-1 creation date in ⚙️ CHANNEL_REGISTRY (Cols K:L)
      updateChannelRegistryStatus_(
        ss, ch.rowNumber, channelId, 'SYNCED_OK', chInfo.subscriberCount, day1Start
      );

      summary.push({
        channelKey: ch.channelKey,
        createdDate: day1Start,
        subscribers: chInfo.subscriberCount,
        chunksFetched: chunksDone,
        dailyRowsUpserted: incoming.length
      });
    }

    Logger.log('Day-1 Historical Backfill Complete -> ' + JSON.stringify(summary));
    return {
      channelsBackfilled: channelsBackfilled,
      totalDailyRowsUpserted: totalUpserted,
      channels: summary
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Backward-compatible alias delegating to backfillHistoricalYouTubeData().
 *
 * @param {number=} yearsBack Optional years-back window (omitted = full Day-1 creation date)
 * @return {Object}
 */
function backfillHistoricalYouTubeDaily(yearsBack) {
  if (yearsBack && Number(yearsBack) > 0) {
    const startOverride = formatUtcDateOffset_(-(Math.min(10, Number(yearsBack)) * 365));
    return backfillHistoricalYouTubeData(startOverride);
  }
  return backfillHistoricalYouTubeData();
}

/**
 * Canonical audit & enhancement verification entrypoint: ensures Q1:T1 format-split
 * headers on 📥 RAW_CHANNEL_DAILY and K1:L1 YPP metadata headers on ⚙️ CHANNEL_REGISTRY,
 * enforces hideGridlines: true across all 16 tabs (incl. 💰 YPP_MONETIZATION_RADAR),
 * and audits every tab (incl. 1,825-row 5-year engines) for spreadsheet formula errors.
 *
 * @return {{timestampUtc: string, tabCount: number, hasYppRadar: boolean, engineCapacityRows: number, errorsFound: Array<Object>}}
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
  const reg = ss.getSheetByName(YT_CONFIG.TABS.REGISTRY);
  if (reg) {
    reg.getRange('K1:L1').setValues([['Current_Subscribers', 'Channel_Created_Date']]);
  }
  return auditYouTubeEngineFormulas();
}

/**
 * Scans all 16 tabs of YouTube_Analytics_Engine for spreadsheet formula errors
 * (#REF!, #DIV/0!, #VALUE!, #NAME?, #N/A, #NUM!, #ERROR!) and ensures
 * hideGridlines: true is active across every tab.
 *
 * @return {{timestampUtc: string, tabCount: number, hasYppRadar: boolean, engineCapacityRows: number, errorsFound: Array<Object>}}
 */
function auditYouTubeEngineFormulas() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const errorTokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!'];
  const errorsFound = [];
  const sheets = ss.getSheets();
  let hasYppRadar = false;
  let engineCapacityRows = 0;

  for (let s = 0; s < sheets.length; s++) {
    const sh = sheets[s];
    const name = sh.getName();
    if (name === YT_CONFIG.TABS.YPP_RADAR) hasYppRadar = true;
    sh.setHiddenGridlines(true);

    const maxR = sh.getLastRow();
    const lastCol = Math.min(sh.getLastColumn(), 22);
    if (maxR < 1 || lastCol < 1) continue;

    if (name === YT_CONFIG.TABS.METRICS || name === YT_CONFIG.TABS.GROWTH) {
      engineCapacityRows = Math.max(engineCapacityRows, maxR - 1);
    }

    const scanRows = Math.min(maxR, 3020);
    const vals = sh.getRange(1, 1, scanRows, lastCol).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '').trim();
        if (errorTokens.indexOf(txt) !== -1) {
          errorsFound.push({
            tab: name,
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
    hasYppRadar: hasYppRadar,
    engineCapacityRows: engineCapacityRows,
    errorsFound: errorsFound
  };
  Logger.log('=== YOUTUBE ENGINE 16-TAB AUDIT REPORT ===\n' + JSON.stringify(report, null, 2));
  return report;
}
