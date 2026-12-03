/**
 * ============================================================================
 * LIFE OS v3.0 — TWO-TIER QUOTA-SAFE YOUTUBE DATA & ANALYTICS API SYNC
 * Module: youtube_analytics_brick/gas_modules/yt_api_sync.gs
 * ============================================================================
 * Scales cleanly to 1,600+ videos without hitting Apps Script's 6-min timeout:
 *   - Tier 1 (Channel Daily Upsert): 3-day rolling lookback (today-3..today-1)
 *     auto-healing YouTube's 48h analytics lag; Monetized_Flag guards revenue/CPM.
 *   - Tier 2 (Video Snapshot Two-Pass):
 *       Pass A: playlistItems.list (uploads playlist) + batched videos.list
 *               (1 quota unit per 50 videos; NEVER search.list!).
 *       Pass B: YouTube Analytics API v2 top 50 videos by views (maxResults=50)
 *               for engagedViews, watch minutes, subs, cards & end-screens.
 *   - Weekly Traffic Sources: insightTrafficSourceType dimensional upsert.
 * ============================================================================
 */

/**
 * Executes an authenticated GET request against YouTube Data or Analytics APIs.
 *
 * @param {string} url
 * @param {string} accessToken
 * @return {Object} Parsed JSON response
 */
function ytApiGet_(url, accessToken) {
  const resp = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + accessToken },
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  const text = resp.getContentText() || '{}';
  if (code < 200 || code >= 300) {
    throw new Error('YouTube API HTTP ' + code + ' on ' + url.split('?')[0] + ': ' + text);
  }
  return JSON.parse(text);
}

/**
 * Builds the Analytics API v2 metrics list respecting Monetized_Flag so
 * unmonetized channels never trigger a 403 Forbidden error.
 *
 * @param {boolean} monetizedFlag
 * @param {boolean} forVideoPass
 * @return {Array<string>}
 */
function buildAnalyticsMetricsList_(monetizedFlag, forVideoPass) {
  if (forVideoPass) {
    const base = [
      'views', 'engagedViews', 'estimatedMinutesWatched', 'subscribersGained',
      'cardClicks', 'cardImpressions', 'endScreenClicks', 'endScreenImpressions'
    ];
    if (monetizedFlag) base.push('estimatedRevenue');
    return base;
  }

  const base = [
    'views', 'engagedViews', 'estimatedMinutesWatched', 'likes',
    'comments', 'shares', 'subscribersGained', 'subscribersLost'
  ];
  if (monetizedFlag) {
    base.push('estimatedRevenue', 'adRevenue', 'monetizedPlaybacks', 'cpm');
  }
  return base;
}

/**
 * Runs full Two-Tier sync across all authorized channels in ⚙️ CHANNEL_REGISTRY.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @return {{channelsSynced: number, dailyRows: number, videosIndexed: number}}
 */
function syncAllRegisteredYouTubeChannels_(ss) {
  const params = readParamConfig_(ss);
  const channels = readChannelRegistry_(ss);
  const props = PropertiesService.getScriptProperties();

  const dailySheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_DAILY);
  const videoSheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_VIDEOS);
  const trafficSheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_TRAFFIC);
  const playlistSheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_PLAYLISTS);

  let channelsSynced = 0;
  let totalDailyRows = 0;
  let totalVideosIndexed = 0;
  let totalPlaylistsIndexed = 0;

  for (let i = 0; i < channels.length; i++) {
    const ch = channels[i];
    if (!props.getProperty(ch.oauthPropKey)) {
      Logger.log('Skipping unauthorized channel: ' + ch.channelKey);
      continue;
    }

    try {
      const token = getAccessTokenForChannel(ch.channelKey, ch.oauthPropKey);
      const chInfo = fetchAuthorizedChannelInfo_(token);
      const channelId = chInfo.channelId || ch.channelId;
      const uploadsPlaylistId = chInfo.uploadsPlaylistId;

      // Pass A + Pass B Video Snapshot (returns publish counts by date for Daily Spine!)
      const videoResult = syncVideoSnapshotTwoPass_(
        ch, token, uploadsPlaylistId, params, videoSheet
      );
      totalVideosIndexed += videoResult.videoCount;

      // Playlist Artifacts Snapshot (1 quota unit per 50 playlists -> feeds Artifact_XP)
      totalPlaylistsIndexed += syncChannelPlaylistsForToken_(ch, token, playlistSheet);

      // Tier 1: Channel Daily 3-day rolling lookback upsert (today-lookback..today-1) + Long/Short Format Split (Cols Q:T)
      const lookback = Math.max(3, Number(params.Upsert_Lookback_Days) || 3);
      const dailyStart = formatUtcDateOffset_(-lookback);
      const dailyEnd = formatUtcDateOffset_(-1);
      const formatSplitByDay = syncChannelDailyFormatSplit_(ch, token, dailyStart, dailyEnd);
      const dailyCount = syncChannelDailyMetrics_(
        ch, token, params, videoResult.publishedByDate, formatSplitByDay, dailySheet
      );
      totalDailyRows += dailyCount;

      // Weekly Traffic Sources rollup
      syncTrafficSourcesWeekly_(ch, token, trafficSheet);

      updateChannelRegistryStatus_(
        ss, ch.rowNumber, channelId, 'SYNCED_OK', chInfo.subscriberCount, chInfo.publishedAt
      );
      channelsSynced++;

      // Zero-PII Calendar Milestone Check (subscriber milestones + Momentum >= 1.50)
      checkAndLogYouTubeMilestones_(ss, ch, chInfo.subscriberCount);
    } catch (err) {
      Logger.log('Sync error for ' + ch.channelKey + ': ' + err.message);
      updateChannelRegistryStatus_(ss, ch.rowNumber, ch.channelId, 'ERROR: ' + String(err.message).slice(0, 60));
    }
  }

  return {
    channelsSynced: channelsSynced,
    dailyRows: totalDailyRows,
    videosIndexed: totalVideosIndexed,
    playlistsIndexed: totalPlaylistsIndexed
  };
}

/**
 * Fetches authorized channel's ID, uploads playlist ID, lifetime subscriber count,
 * and Day-1 creation date (publishedAt) in 1 quota unit via channels.list.
 *
 * @param {string} accessToken
 * @return {{channelId: string, uploadsPlaylistId: string, subscriberCount: number, publishedAt: string}}
 */
function fetchAuthorizedChannelInfo_(accessToken) {
  const url = 'https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails,statistics&mine=true';
  const data = ytApiGet_(url, accessToken);
  if (!data.items || data.items.length === 0) {
    throw new Error('No YouTube channel returned for authorized OAuth token.');
  }
  const item = data.items[0];
  return {
    channelId: item.id || '',
    uploadsPlaylistId: item.contentDetails && item.contentDetails.relatedPlaylists
      ? item.contentDetails.relatedPlaylists.uploads
      : '',
    subscriberCount: Number((item.statistics && item.statistics.subscriberCount) || 0),
    publishedAt: String((item.snippet && item.snippet.publishedAt) || '').slice(0, 10)
  };
}

/**
 * Fetches daily Long-Form vs. Short-Form views & watch minutes via YouTube
 * Analytics API v2 (`dimensions=day,creatorContentType`: VIDEO_ON_DEMAND +
 * LIVE_STREAM -> Long-Form YPP 4,000h core; SHORTS -> Short-Form 10M/90d funnel).
 * Gracefully falls back to `dimensions=day,insightTrafficSourceType` if needed.
 *
 * @param {Object} ch Channel registry record
 * @param {string} accessToken Bearer token
 * @param {string} startDate YYYY-MM-DD
 * @param {string} endDate YYYY-MM-DD
 * @return {Object<string, {longViews: number, longMin: number, shortViews: number, shortMin: number}>}
 */
function syncChannelDailyFormatSplit_(ch, accessToken, startDate, endDate) {
  const byDay = {};

  function ensureDay_(d) {
    if (!byDay[d]) {
      byDay[d] = { longViews: 0, longMin: 0, shortViews: 0, shortMin: 0 };
    }
    return byDay[d];
  }

  // Primary: Official YouTube Analytics API v2 `creatorContentType` dimension
  try {
    const url =
      'https://youtubeanalytics.googleapis.com/v2/reports' +
      '?ids=channel==MINE' +
      '&startDate=' + startDate +
      '&endDate=' + endDate +
      '&metrics=views,estimatedMinutesWatched' +
      '&dimensions=day,creatorContentType' +
      '&sort=day';
    const data = ytApiGet_(url, accessToken);
    const rows = data.rows || [];
    for (let i = 0; i < rows.length; i++) {
      const dayStr = String(rows[i][0] || '');
      const ctype = String(rows[i][1] || '').toUpperCase();
      const vw = Number(rows[i][2] || 0);
      const wm = Number(rows[i][3] || 0);
      if (!dayStr) continue;
      const bucket = ensureDay_(dayStr);
      if (ctype === 'SHORTS') {
        bucket.shortViews += vw;
        bucket.shortMin += wm;
      } else {
        // VIDEO_ON_DEMAND & LIVE_STREAM -> Long-Form YPP 4,000h Core
        bucket.longViews += vw;
        bucket.longMin += wm;
      }
    }
    return byDay;
  } catch (err) {
    Logger.log('creatorContentType fallback to trafficSource for ' + ch.channelKey + ': ' + err.message);
  }

  // Fallback: `day,insightTrafficSourceType` (SHORTS feed -> Short-Form; remainder -> Long-Form)
  try {
    const fbUrl =
      'https://youtubeanalytics.googleapis.com/v2/reports' +
      '?ids=channel==MINE' +
      '&startDate=' + startDate +
      '&endDate=' + endDate +
      '&metrics=views,estimatedMinutesWatched' +
      '&dimensions=day,insightTrafficSourceType' +
      '&sort=day';
    const fbData = ytApiGet_(fbUrl, accessToken);
    const fbRows = fbData.rows || [];
    for (let i = 0; i < fbRows.length; i++) {
      const dayStr = String(fbRows[i][0] || '');
      const src = String(fbRows[i][1] || '').toUpperCase();
      const vw = Number(fbRows[i][2] || 0);
      const wm = Number(fbRows[i][3] || 0);
      if (!dayStr) continue;
      const bucket = ensureDay_(dayStr);
      if (src === 'SHORTS') {
        bucket.shortViews += vw;
        bucket.shortMin += wm;
      } else {
        bucket.longViews += vw;
        bucket.longMin += wm;
      }
    }
  } catch (fbErr) {
    Logger.log('Format split fallback skipped for ' + ch.channelKey + ': ' + fbErr.message);
  }

  return byDay;
}

/**
 * TIER 1: Channel Daily Upsert (today - Upsert_Lookback_Days through today - 1).
 * Auto-heals YouTube's 48-hour reporting lag and writes Cols A:T (including
 * Long_Form vs. Short_Form views & watch minutes in Cols Q:T).
 *
 * @param {Object} ch
 * @param {string} accessToken
 * @param {Object} params
 * @param {Object<string, number>} publishedByDate
 * @param {Object} formatSplitByDay Map returned by syncChannelDailyFormatSplit_()
 * @param {GoogleAppsScript.Spreadsheet.Sheet} dailySheet
 * @return {number} Number of daily rows upserted
 */
function syncChannelDailyMetrics_(ch, accessToken, params, publishedByDate, formatSplitByDay, dailySheet) {
  const lookback = Math.max(3, Number(params.Upsert_Lookback_Days) || 3);
  const startDate = formatUtcDateOffset_(-lookback);
  const endDate = formatUtcDateOffset_(-1);
  const metrics = buildAnalyticsMetricsList_(ch.monetizedFlag, false);
  const splitMap = formatSplitByDay || {};

  const url =
    'https://youtubeanalytics.googleapis.com/v2/reports' +
    '?ids=channel==MINE' +
    '&startDate=' + startDate +
    '&endDate=' + endDate +
    '&metrics=' + encodeURIComponent(metrics.join(',')) +
    '&dimensions=day' +
    '&sort=day';

  const data = ytApiGet_(url, accessToken);
  const colNames = (data.columnHeaders || []).map(function (h) { return h.name; });
  const rows = data.rows || [];
  const incoming = [];

  for (let i = 0; i < rows.length; i++) {
    const rowMap = {};
    for (let c = 0; c < colNames.length; c++) {
      rowMap[colNames[c]] = rows[i][c];
    }
    const dayStr = String(rowMap.day || '');
    if (!dayStr) continue;
    const compKey = ch.channelKey + '|' + dayStr;
    const sp = splitMap[dayStr] || { longViews: 0, longMin: 0, shortViews: 0, shortMin: 0 };

    incoming.push([
      compKey,
      dayStr,
      ch.channelKey,
      Number(rowMap.views || 0),
      Number(rowMap.engagedViews || 0),
      Number(rowMap.estimatedMinutesWatched || 0),
      Number(rowMap.likes || 0),
      Number(rowMap.comments || 0),
      Number(rowMap.shares || 0),
      Number(rowMap.subscribersGained || 0),
      Number(rowMap.subscribersLost || 0),
      Number(publishedByDate[dayStr] || 0),
      ch.monetizedFlag ? Number(rowMap.estimatedRevenue || 0) : '',
      ch.monetizedFlag ? Number(rowMap.adRevenue || 0) : '',
      ch.monetizedFlag ? Number(rowMap.monetizedPlaybacks || 0) : '',
      '', // Ad_Impressions
      Number(sp.longViews || 0),
      Number(sp.longMin || 0),
      Number(sp.shortViews || 0),
      Number(sp.shortMin || 0)
    ]);
  }

  upsertByCompositeKey_(dailySheet, incoming, 20, true);
  return incoming.length;
}

/**
 * TIER 2: Video Snapshot Two-Pass Quota-Safe Sync (scales to 1,600+ videos).
 *   Pass A: playlistItems.list + batched videos.list (50 IDs/call = 1 unit/50 vids).
 *   Pass B: YouTube Analytics API v2 top N videos by views (maxResults=50).
 *
 * @param {Object} ch
 * @param {string} accessToken
 * @param {string} uploadsPlaylistId
 * @param {Object} params
 * @param {GoogleAppsScript.Spreadsheet.Sheet} videoSheet
 * @return {{videoCount: number, publishedByDate: Object<string, number>}}
 */
function syncVideoSnapshotTwoPass_(ch, accessToken, uploadsPlaylistId, params, videoSheet) {
  const shortMaxSec = Number(params.Short_Max_Duration_Sec) || 180;
  const topLimit = Math.min(200, Math.max(10, Number(params.Analytics_Top_Videos_Limit) || 50));
  const publishedByDate = {};
  const videoIds = [];

  // PASS A.1: Paginate uploads playlist (1 quota unit per 50 items; NEVER search.list)
  if (uploadsPlaylistId) {
    let pageToken = '';
    do {
      const url =
        'https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50' +
        '&playlistId=' + encodeURIComponent(uploadsPlaylistId) +
        (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
      const resp = ytApiGet_(url, accessToken);
      const items = resp.items || [];
      for (let i = 0; i < items.length; i++) {
        const vid = items[i].contentDetails && items[i].contentDetails.videoId;
        if (vid) videoIds.push(vid);
      }
      pageToken = resp.nextPageToken || '';
    } while (pageToken);
  }

  // PASS A.2: Batched videos.list (50 IDs per call = 1 quota unit per 50 videos; includes Cols T:Y metadata!)
  const catalogById = {};
  const nowUtc = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC';
  for (let start = 0; start < videoIds.length; start += 50) {
    const batch = videoIds.slice(start, start + 50);
    const url =
      'https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics,status' +
      '&id=' + encodeURIComponent(batch.join(','));
    const resp = ytApiGet_(url, accessToken);
    const items = resp.items || [];

    for (let i = 0; i < items.length; i++) {
      const v = items[i];
      const vid = v.id;
      const snip = v.snippet || {};
      const stat = v.statistics || {};
      const statusObj = v.status || {};
      const thumbs = snip.thumbnails || {};
      const thumbUrl = (thumbs.maxres && thumbs.maxres.url) ||
        (thumbs.high && thumbs.high.url) ||
        (thumbs.medium && thumbs.medium.url) || '';
      const durSec = parseIsoDurationToSeconds_(v.contentDetails && v.contentDetails.duration);
      const pubAt = String(snip.publishedAt || '');
      const pubDate = pubAt.slice(0, 10);
      if (pubDate) {
        publishedByDate[pubDate] = (publishedByDate[pubDate] || 0) + 1;
      }

      catalogById[vid] = {
        videoId: vid,
        channelKey: ch.channelKey,
        title: String(snip.title || '').slice(0, 140),
        publishedAt: pubDate,
        durationSec: durSec,
        formatType: classifyVideoFormat_(durSec, shortMaxSec),
        views: Number(stat.viewCount || 0),
        engagedViews: '',
        watchMinutes: '',
        likes: Number(stat.likeCount || 0),
        comments: Number(stat.commentCount || 0),
        shares: '',
        subsGained: '',
        cardClicks: '',
        cardImpressions: '',
        endScreenClicks: '',
        endScreenImpressions: '',
        estimatedRevenue: '',
        lastUpdated: nowUtc,
        categoryId: String(snip.categoryId || ''),
        privacyStatus: String(statusObj.privacyStatus || ''),
        defaultLanguage: String(snip.defaultLanguage || snip.defaultAudioLanguage || ''),
        tags: Array.isArray(snip.tags) ? snip.tags.join(', ').slice(0, 500) : '',
        descriptionSnippet: String(snip.description || '').replace(/\s+/g, ' ').trim().slice(0, 200),
        thumbnailHighUrl: thumbUrl
      };
    }
  }

  // PASS B: YouTube Analytics API v2 top N videos by views (avoids 6-min timeout)
  const metrics = buildAnalyticsMetricsList_(ch.monetizedFlag, true);
  const startDate = '2015-01-01';
  const endDate = formatUtcDateOffset_(-1);
  try {
    const url =
      'https://youtubeanalytics.googleapis.com/v2/reports' +
      '?ids=channel==MINE' +
      '&startDate=' + startDate +
      '&endDate=' + endDate +
      '&metrics=' + encodeURIComponent(metrics.join(',')) +
      '&dimensions=video' +
      '&sort=-views' +
      '&maxResults=' + topLimit;

    const aData = ytApiGet_(url, accessToken);
    const colNames = (aData.columnHeaders || []).map(function (h) { return h.name; });
    const aRows = aData.rows || [];

    for (let i = 0; i < aRows.length; i++) {
      const m = {};
      for (let c = 0; c < colNames.length; c++) m[colNames[c]] = aRows[i][c];
      const vid = String(m.video || '');
      if (!vid || !catalogById[vid]) continue;

      const rec = catalogById[vid];
      rec.engagedViews = Number(m.engagedViews || 0);
      rec.watchMinutes = Number(m.estimatedMinutesWatched || 0);
      rec.subsGained = Number(m.subscribersGained || 0);
      rec.cardClicks = Number(m.cardClicks || 0);
      rec.cardImpressions = Number(m.cardImpressions || 0);
      rec.endScreenClicks = Number(m.endScreenClicks || 0);
      rec.endScreenImpressions = Number(m.endScreenImpressions || 0);
      if (ch.monetizedFlag && m.estimatedRevenue !== undefined) {
        rec.estimatedRevenue = Number(m.estimatedRevenue || 0);
      }
    }
  } catch (err) {
    Logger.log('Pass B top-video analytics skipped for ' + ch.channelKey + ': ' + err.message);
  }

  // Upsert atomic rows into 📥 RAW_VIDEO_SNAPSHOT (Cols A:Y — unified snapshot + metadata, NEVER creates RAW_VIDEO_METADATA!)
  if (videoSheet) {
    videoSheet.getRange('T1:Y1').setValues([[
      'Category_ID', 'Privacy_Status', 'Default_Language',
      'Tags', 'Description_Snippet', 'Thumbnail_High_URL'
    ]]);
  }
  const incoming = Object.keys(catalogById).map(function (vid) {
    const r = catalogById[vid];
    return [
      r.videoId, r.channelKey, r.title, r.publishedAt, r.durationSec,
      r.formatType, r.views, r.engagedViews, r.watchMinutes,
      r.likes, r.comments, r.shares, r.subsGained,
      r.cardClicks, r.cardImpressions, r.endScreenClicks, r.endScreenImpressions,
      r.estimatedRevenue, r.lastUpdated,
      r.categoryId, r.privacyStatus, r.defaultLanguage,
      r.tags, r.descriptionSnippet, r.thumbnailHighUrl
    ];
  });

  upsertByCompositeKey_(videoSheet, incoming, 25, false);
  return { videoCount: incoming.length, publishedByDate: publishedByDate };
}

/**
 * Syncs rich video metadata (Category_ID, Privacy_Status, Default_Language,
 * Tags, Description_Snippet, Thumbnail_High_URL) directly into Cols T:Y of
 * 📥 RAW_VIDEO_SNAPSHOT keyed by Video_ID (Col A) — never recreates a
 * separate 📥 RAW_VIDEO_METADATA tab.
 *
 * @param {Object} ch Channel registry record
 * @param {string} accessToken Bearer token
 * @param {GoogleAppsScript.Spreadsheet.Sheet} videoSheet 📥 RAW_VIDEO_SNAPSHOT sheet
 * @return {number} Number of video rows enriched in Cols T:Y
 */
function syncChannelVideoMetadata_(ch, accessToken, videoSheet) {
  if (!videoSheet || videoSheet.getLastRow() < 2) return 0;

  videoSheet.getRange('T1:Y1').setValues([[
    'Category_ID', 'Privacy_Status', 'Default_Language',
    'Tags', 'Description_Snippet', 'Thumbnail_High_URL'
  ]]);

  const numRows = videoSheet.getLastRow() - 1;
  const idChanRows = videoSheet.getRange(2, 1, numRows, 2).getValues();
  const existingTY = videoSheet.getRange(2, 20, numRows, 6).getValues();

  const rowIdxByVid = {};
  const channelVids = [];
  for (let i = 0; i < idChanRows.length; i++) {
    const vid = String(idChanRows[i][0] || '').trim();
    const ck = String(idChanRows[i][1] || '').trim();
    if (vid && ck === ch.channelKey) {
      rowIdxByVid[vid] = i;
      channelVids.push(vid);
    }
  }
  if (channelVids.length === 0) return 0;

  let enriched = 0;
  for (let start = 0; start < channelVids.length; start += 50) {
    const batch = channelVids.slice(start, start + 50);
    const url =
      'https://www.googleapis.com/youtube/v3/videos?part=snippet,status' +
      '&id=' + encodeURIComponent(batch.join(','));
    const resp = ytApiGet_(url, accessToken);
    const items = resp.items || [];

    for (let i = 0; i < items.length; i++) {
      const v = items[i];
      const idx = rowIdxByVid[v.id];
      if (idx === undefined) continue;
      const snip = v.snippet || {};
      const statusObj = v.status || {};
      const thumbs = snip.thumbnails || {};
      const thumbUrl = (thumbs.maxres && thumbs.maxres.url) ||
        (thumbs.high && thumbs.high.url) ||
        (thumbs.medium && thumbs.medium.url) || '';

      existingTY[idx] = [
        String(snip.categoryId || ''),
        String(statusObj.privacyStatus || ''),
        String(snip.defaultLanguage || snip.defaultAudioLanguage || ''),
        Array.isArray(snip.tags) ? snip.tags.join(', ').slice(0, 500) : '',
        String(snip.description || '').replace(/\s+/g, ' ').trim().slice(0, 200),
        thumbUrl
      ];
      enriched++;
    }
  }

  videoSheet.getRange(2, 20, numRows, 6).setValues(existingTY);
  return enriched;
}

/**
 * Weekly Traffic Source breakdown upsert into 📥 RAW_TRAFFIC_WEEKLY (last 7 days).
 *
 * @param {Object} ch
 * @param {string} accessToken
 * @param {GoogleAppsScript.Spreadsheet.Sheet} trafficSheet
 */
function syncTrafficSourcesWeekly_(ch, accessToken, trafficSheet) {
  const startDate = formatUtcDateOffset_(-7);
  const endDate = formatUtcDateOffset_(-1);
  const url =
    'https://youtubeanalytics.googleapis.com/v2/reports' +
    '?ids=channel==MINE' +
    '&startDate=' + startDate +
    '&endDate=' + endDate +
    '&metrics=' + encodeURIComponent('views,engagedViews,estimatedMinutesWatched') +
    '&dimensions=insightTrafficSourceType' +
    '&sort=-views';

  const data = ytApiGet_(url, accessToken);
  const rows = data.rows || [];
  const incoming = [];
  for (let i = 0; i < rows.length; i++) {
    const source = String(rows[i][0] || '').trim();
    if (!source) continue;
    incoming.push([
      ch.channelKey + '|' + startDate + '|' + source,
      startDate,
      ch.channelKey,
      source,
      Number(rows[i][1] || 0),
      Number(rows[i][2] || 0),
      Number(rows[i][3] || 0)
    ]);
  }
  upsertByCompositeKey_(trafficSheet, incoming, 7, true);
}
