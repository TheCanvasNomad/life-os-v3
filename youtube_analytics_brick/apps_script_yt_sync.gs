/**
 * LIFE OS v3.0 — MULTI-CHANNEL YOUTUBE ANALYTICS ENGINE (SINGLE-PASTE BUNDLE)
 * Built from Law-2 modular source files in youtube_analytics_brick/gas_modules/.
 * Zero hardcoded secrets or Spreadsheet IDs.
 */


/**
 * ============================================================================
 * LIFE OS v3.0 — YOUTUBE ANALYTICS ENGINE CONFIG & PURE HELPERS
 * Module: youtube_analytics_brick/gas_modules/config_and_helpers.gs
 * ============================================================================
 * Zero hardcoded secrets or Spreadsheet IDs:
 *   - YT_CLIENT_ID, YT_CLIENT_SECRET & YT_REFRESH_<CHANNEL_KEY> live strictly
 *     in PropertiesService.getScriptProperties().
 *   - All raw writes are pure atomic values (ZERO formulas in 📥 RAW_* tabs).
 * ============================================================================
 */

const YT_CONFIG = {
  TABS: {
    HUD: '📊 YT_EXECUTIVE_HUD',
    HUD_CANVAS_NOMAD: '🧭 HUD_CANVAS_NOMAD',
    HUD_GILDED_AI: '🤖 HUD_GILDED_AI',
    YPP_RADAR: '💰 YPP_MONETIZATION_RADAR',
    METRICS: '🧮 METRICS_ENGINE',
    GROWTH: '🌱 GROWTH_LEDGER',
    RAW_DAILY: '📥 RAW_CHANNEL_DAILY',
    RAW_VIDEOS: '📥 RAW_VIDEO_SNAPSHOT',
    RAW_TRAFFIC: '📥 RAW_TRAFFIC_WEEKLY',
    RAW_PLAYLISTS: '📥 RAW_PLAYLIST_SNAPSHOT',
    LOOKER: 'LOOKER_YOUTUBE',
    REGISTRY: '⚙️ CHANNEL_REGISTRY',
    PARAMS: '🎛️ PARAM_CONFIG_HUB',
    META: '🧩 MODULE_META',
    CONTEXT: '📡 CONTEXT_IN',
    SIGNALS: '📤 SIGNALS_OUT'
  },
  PROPS: {
    CLIENT_ID: 'YT_CLIENT_ID',
    CLIENT_SECRET: 'YT_CLIENT_SECRET',
    REFRESH_PREFIX: 'YT_REFRESH_',
    ACCESS_PREFIX: 'YT_ACCESS_',
    ACCESS_EXP_PREFIX: 'YT_ACCESS_EXP_',
    OAUTH_STATE_PREFIX: 'YT_OAUTH_STATE_'
  },
  CALENDAR_NAME: 'Life OS',
  SUB_MILESTONES: [100, 500, 1000, 5000, 10000, 25000, 50000, 100000],
  MOMENTUM_SURGE_THRESHOLD: 1.50
};

/**
 * Parses an ISO-8601 duration string (e.g., PT1M30S, PT1H2M3S, P1DT2H) into seconds.
 *
 * @param {string} isoStr
 * @return {number}
 */
function parseIsoDurationToSeconds_(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return 0;
  const m = isoStr.trim().toUpperCase().match(
    /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/
  );
  if (!m) return 0;
  const days = parseInt(m[1] || '0', 10);
  const hours = parseInt(m[2] || '0', 10);
  const mins = parseInt(m[3] || '0', 10);
  const secs = parseInt(m[4] || '0', 10);
  return (days * 86400) + (hours * 3600) + (mins * 60) + secs;
}

/**
 * Classifies a video as 'Short' (<= shortMaxSec) or 'Long_Form'.
 *
 * @param {number} durationSec
 * @param {number} shortMaxSec
 * @return {string}
 */
function classifyVideoFormat_(durationSec, shortMaxSec) {
  const cap = (typeof shortMaxSec === 'number' && shortMaxSec > 0) ? shortMaxSec : 180;
  if (typeof durationSec !== 'number' || isNaN(durationSec) || durationSec < 0) {
    return 'Long_Form';
  }
  return durationSec <= cap ? 'Short' : 'Long_Form';
}

/**
 * Reads tunable parameters from 🎛️ PARAM_CONFIG_HUB into a keyed dictionary.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @return {Object}
 */
function readParamConfig_(ss) {
  const defaults = {
    Upsert_Lookback_Days: 3,
    Daily_Trigger_Hour: 4,
    Analytics_Top_Videos_Limit: 50,
    XP_Per_1000_Engaged_Views: 15,
    XP_Per_Watch_Hour: 5,
    XP_Per_Net_Sub: 2,
    XP_Per_Video_Published: 25,
    Short_Max_Duration_Sec: 180,
    Maritime_Hitch_Mode: false
  };
  const sh = ss.getSheetByName(YT_CONFIG.TABS.PARAMS);
  if (!sh || sh.getLastRow() < 2) return defaults;

  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  for (let i = 0; i < rows.length; i++) {
    const k = String(rows[i][0] || '').trim();
    const v = rows[i][1];
    if (k && v !== '' && v !== null && v !== undefined) {
      defaults[k] = v;
    }
  }
  return defaults;
}

/**
 * Reads registered channels from ⚙️ CHANNEL_REGISTRY.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @return {Array<Object>}
 */
function readChannelRegistry_(ss) {
  const sh = ss.getSheetByName(YT_CONFIG.TABS.REGISTRY);
  if (!sh || sh.getLastRow() < 2) return [];

  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getValues();
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const key = String(rows[i][0] || '').trim();
    if (!key) continue;
    out.push({
      rowNumber: i + 2,
      channelKey: key,
      channelName: String(rows[i][1] || key).trim(),
      channelHandle: String(rows[i][2] || '').trim(),
      channelId: String(rows[i][3] || '').trim(),
      pillarTag: String(rows[i][4] || 'P4_Creative_Brand').trim(),
      oauthPropKey: String(rows[i][5] || (YT_CONFIG.PROPS.REFRESH_PREFIX + key)).trim(),
      monetizedFlag: rows[i][6] === true || String(rows[i][6]).toUpperCase() === 'TRUE',
      syncStatus: String(rows[i][7] || '').trim()
    });
  }
  return out;
}

/**
 * Updates Channel_ID (Col D), Sync_Status (Col H), Last_Sync_UTC (Col I),
 * Current_Subscribers (Col K), and Channel_Created_Date (Col L) on ⚙️ CHANNEL_REGISTRY.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {number} rowNumber
 * @param {string} channelId
 * @param {string} status
 * @param {number=} subscriberCount
 * @param {string=} createdDate
 */
function updateChannelRegistryStatus_(ss, rowNumber, channelId, status, subscriberCount, createdDate) {
  const sh = ss.getSheetByName(YT_CONFIG.TABS.REGISTRY);
  if (!sh) return;
  if (channelId) {
    sh.getRange(rowNumber, 4).setValue(channelId);
  }
  sh.getRange(rowNumber, 8).setValue(status);
  sh.getRange(rowNumber, 9).setValue(Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC');
  if (typeof subscriberCount === 'number' && !isNaN(subscriberCount)) {
    sh.getRange(rowNumber, 11).setValue(subscriberCount);
  }
  if (createdDate) {
    sh.getRange(rowNumber, 12).setValue(String(createdDate).slice(0, 10));
  }
}

/**
 * Atomic composite-key upsert for formula-free 📥 RAW_* tabs (preserves Row 1 headers).
 * Writes pure atomic values only (ZERO formulas).
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {Array<Array<*>>} incomingRows Rows where col 0 is unique Composite_Key
 * @param {number} numCols Expected column width
 * @param {boolean} sortByDateCol1 Sort ascending by col 1 then col 2 when true
 */
function upsertByCompositeKey_(sheet, incomingRows, numCols, sortByDateCol1) {
  if (!incomingRows || incomingRows.length === 0) return;

  const byKey = {};
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const existing = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();
    for (let i = 0; i < existing.length; i++) {
      const k = String(existing[i][0] || '').trim();
      if (k) byKey[k] = existing[i];
    }
  }

  for (let j = 0; j < incomingRows.length; j++) {
    const r = incomingRows[j];
    const k = String(r[0] || '').trim();
    if (k) byKey[k] = r;
  }

  const merged = Object.keys(byKey).map(function (k) { return byKey[k]; });
  if (sortByDateCol1) {
    merged.sort(function (a, b) {
      const da = String(a[1] || '');
      const db = String(b[1] || '');
      if (da !== db) return da < db ? -1 : 1;
      const ca = String(a[2] || '');
      const cb = String(b[2] || '');
      return ca < cb ? -1 : (ca > cb ? 1 : 0);
    });
  }

  if (lastRow >= 2) {
    sheet.getRange(2, 1, lastRow - 1, numCols).clearContent();
  }
  if (merged.length > 0) {
    sheet.getRange(2, 1, merged.length, numCols).setValues(merged);
  }
}

/**
 * Formats a Date offset by deltaDays in UTC as YYYY-MM-DD.
 *
 * @param {number} deltaDays
 * @return {string}
 */
function formatUtcDateOffset_(deltaDays) {
  const d = new Date(Date.now() + deltaDays * 86400000);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}

/**
 * Adds deltaDays to an ISO YYYY-MM-DD UTC date string and returns YYYY-MM-DD.
 *
 * @param {string} isoDate
 * @param {number} deltaDays
 * @return {string}
 */
function addUtcDays_(isoDate, deltaDays) {
  const parts = String(isoDate || '').slice(0, 10).split('-');
  if (parts.length !== 3) return formatUtcDateOffset_(deltaDays);
  const dt = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return Utilities.formatDate(dt, 'UTC', 'yyyy-MM-dd');
}

/**
 * ============================================================================
 * LIFE OS v3.0 — MULTI-BRAND-ACCOUNT YOUTUBE OAUTH2 FLOW
 * Module: youtube_analytics_brick/gas_modules/oauth_multi_channel.gs
 * ============================================================================
 * Supports authorizing multiple YouTube Brand Accounts sequentially under one
 * Apps Script Web App deployment, storing refresh tokens exclusively in
 * PropertiesService under YT_REFRESH_<CHANNEL_KEY>.
 *
 * Required ScriptProperties (Project Settings -> Script Properties):
 *   - YT_CLIENT_ID
 *   - YT_CLIENT_SECRET
 *   - YT_REDIRECT_URI  (Web App /exec URL, or auto-detected via ScriptApp.getService().getUrl())
 * ============================================================================
 */

const YT_OAUTH_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const YT_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';

/**
 * Builds the OAuth2 consent URL for a specific channelKey using
 * access_type=offline and prompt="consent select_account" so Brand Accounts
 * can be selected cleanly and a refresh token is guaranteed.
 *
 * @param {string} channelKey e.g. 'CANVAS_NOMAD' or 'GILDED_AI'
 * @return {string} Authorization URL
 */
function authorizeChannel(channelKey) {
  const props = PropertiesService.getScriptProperties();
  const clientId = props.getProperty(YT_CONFIG.PROPS.CLIENT_ID);
  const clientSecret = props.getProperty(YT_CONFIG.PROPS.CLIENT_SECRET);
  if (!clientId || !clientSecret) {
    throw new Error(
      'Missing YT_CLIENT_ID or YT_CLIENT_SECRET in Script Properties. ' +
      'Open Project Settings -> Script Properties and add both keys first.'
    );
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const channels = readChannelRegistry_(ss);
  const ch = channels.find(function (c) { return c.channelKey === channelKey; });
  if (!ch) {
    throw new Error('Channel_Key not found in ⚙️ CHANNEL_REGISTRY: ' + channelKey);
  }

  const redirectUri = resolveOAuthRedirectUri_(props);
  const scopes = [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/yt-analytics.readonly'
  ];
  if (ch.monetizedFlag) {
    scopes.push('https://www.googleapis.com/auth/yt-analytics-monetary.readonly');
  }

  const stateToken = Utilities.getUuid();
  props.setProperty(YT_CONFIG.PROPS.OAUTH_STATE_PREFIX + stateToken, JSON.stringify({
    channelKey: ch.channelKey,
    oauthPropKey: ch.oauthPropKey,
    rowNumber: ch.rowNumber,
    createdMs: Date.now()
  }));

  const params = {
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'offline',
    include_granted_scopes: 'true',
    prompt: 'consent select_account',
    state: stateToken
  };

  const query = Object.keys(params).map(function (k) {
    return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
  }).join('&');

  return YT_OAUTH_AUTH_URL + '?' + query;
}

/**
 * Web App GET handler delegating OAuth callback requests to authCallback(request).
 *
 * @param {Object} e
 * @return {GoogleAppsScript.HTML.HtmlOutput}
 */
function doGet(e) {
  return authCallback(e);
}

/**
 * Handles the OAuth2 redirect callback, validates CSRF state, exchanges code
 * for refresh_token, and persists it under YT_REFRESH_<CHANNEL_KEY>.
 *
 * @param {Object} request Apps Script doGet event object
 * @return {GoogleAppsScript.HTML.HtmlOutput}
 */
function authCallback(request) {
  const params = (request && request.parameter) ? request.parameter : {};
  if (params.error) {
    return HtmlService.createHtmlOutput('<h3>OAuth Denied</h3><p>' + params.error + '</p>');
  }
  const code = params.code;
  const state = params.state;
  if (!code || !state) {
    return HtmlService.createHtmlOutput('<h3>YouTube Analytics OAuth Endpoint</h3><p>Launch authorization from the 📺 YouTube Engine menu inside Google Sheets.</p>');
  }

  const props = PropertiesService.getScriptProperties();
  const statePropKey = YT_CONFIG.PROPS.OAUTH_STATE_PREFIX + state;
  const rawState = props.getProperty(statePropKey);
  if (!rawState) {
    return HtmlService.createHtmlOutput('<h3>Invalid or Expired State</h3><p>Please restart authorization from the sheet menu.</p>');
  }
  props.deleteProperty(statePropKey);

  const meta = JSON.parse(rawState);
  const clientId = props.getProperty(YT_CONFIG.PROPS.CLIENT_ID);
  const clientSecret = props.getProperty(YT_CONFIG.PROPS.CLIENT_SECRET);
  const redirectUri = resolveOAuthRedirectUri_(props);

  const resp = UrlFetchApp.fetch(YT_OAUTH_TOKEN_URL, {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    payload: {
      code: code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code'
    },
    muteHttpExceptions: true
  });

  const body = JSON.parse(resp.getContentText() || '{}');
  if (resp.getResponseCode() !== 200 || !body.access_token) {
    return HtmlService.createHtmlOutput(
      '<h3>Token Exchange Failed</h3><pre>' + resp.getContentText() + '</pre>'
    );
  }

  if (body.refresh_token) {
    props.setProperty(meta.oauthPropKey, body.refresh_token);
  }
  const expiresMs = Date.now() + ((Number(body.expires_in) || 3500) - 120) * 1000;
  props.setProperty(YT_CONFIG.PROPS.ACCESS_PREFIX + meta.channelKey, body.access_token);
  props.setProperty(YT_CONFIG.PROPS.ACCESS_EXP_PREFIX + meta.channelKey, String(expiresMs));

  // Auto-discover the authorized YouTube Channel ID immediately
  let discoveredChannelId = '';
  try {
    const chResp = ytApiGet_('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', body.access_token);
    if (chResp.items && chResp.items.length > 0) {
      discoveredChannelId = chResp.items[0].id || '';
    }
  } catch (err) {
    Logger.log('Channel ID discovery post-auth failed: ' + err.message);
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss && meta.rowNumber) {
      updateChannelRegistryStatus_(ss, meta.rowNumber, discoveredChannelId, 'AUTHORIZED_READY');
    }
  } catch (err) {
    Logger.log('Registry status update skipped in standalone Web App context: ' + err.message);
  }

  return HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;padding:24px;">' +
    '<h2>✅ Authorized: ' + meta.channelKey + '</h2>' +
    '<p>Refresh token stored securely in ScriptProperties (<code>' + meta.oauthPropKey + '</code>).</p>' +
    (discoveredChannelId ? '<p>Discovered Channel ID: <code>' + discoveredChannelId + '</code></p>' : '') +
    '<p>You may close this tab and return to <strong>YouTube_Analytics_Engine</strong>.</p></div>'
  );
}

/**
 * Returns a valid OAuth2 access token for channelKey, refreshing automatically
 * from YT_REFRESH_<CHANNEL_KEY> when expired.
 *
 * @param {string} channelKey
 * @param {string} oauthPropKeyOverride Optional explicit property key from CHANNEL_REGISTRY
 * @return {string} Bearer access token
 */
function getAccessTokenForChannel(channelKey, oauthPropKeyOverride) {
  const props = PropertiesService.getScriptProperties();
  const cachedToken = props.getProperty(YT_CONFIG.PROPS.ACCESS_PREFIX + channelKey);
  const cachedExp = Number(props.getProperty(YT_CONFIG.PROPS.ACCESS_EXP_PREFIX + channelKey) || 0);
  if (cachedToken && Date.now() < cachedExp) {
    return cachedToken;
  }

  const refreshKey = oauthPropKeyOverride || (YT_CONFIG.PROPS.REFRESH_PREFIX + channelKey);
  const refreshToken = props.getProperty(refreshKey);
  if (!refreshToken) {
    throw new Error('No refresh token found for ' + channelKey + ' (' + refreshKey + '). Run Authorize Selected Channel first.');
  }

  const clientId = props.getProperty(YT_CONFIG.PROPS.CLIENT_ID);
  const clientSecret = props.getProperty(YT_CONFIG.PROPS.CLIENT_SECRET);
  const resp = UrlFetchApp.fetch(YT_OAUTH_TOKEN_URL, {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    payload: {
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    },
    muteHttpExceptions: true
  });

  const body = JSON.parse(resp.getContentText() || '{}');
  if (resp.getResponseCode() !== 200 || !body.access_token) {
    throw new Error('Token refresh failed for ' + channelKey + ': ' + resp.getContentText());
  }

  const expiresMs = Date.now() + ((Number(body.expires_in) || 3500) - 120) * 1000;
  props.setProperty(YT_CONFIG.PROPS.ACCESS_PREFIX + channelKey, body.access_token);
  props.setProperty(YT_CONFIG.PROPS.ACCESS_EXP_PREFIX + channelKey, String(expiresMs));
  return body.access_token;
}

/**
 * Resolves the Web App redirect URI from ScriptProperties or ScriptApp.
 *
 * @param {GoogleAppsScript.Properties.Properties} props
 * @return {string}
 */
function resolveOAuthRedirectUri_(props) {
  const explicit = props.getProperty('YT_REDIRECT_URI');
  if (explicit) return explicit.trim();
  const serviceUrl = ScriptApp.getService().getUrl();
  if (!serviceUrl) {
    throw new Error(
      'Deploy this script once as a Web App (Execute as: Me, Access: Only myself) ' +
      'and add the /exec URL to Authorized redirect URIs in Google Cloud Console (and Script Property YT_REDIRECT_URI).'
    );
  }
  return serviceUrl;
}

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

  // PASS A.2: Batched videos.list (50 IDs per call = 1 quota unit per 50 videos)
  const catalogById = {};
  const nowUtc = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC';
  for (let start = 0; start < videoIds.length; start += 50) {
    const batch = videoIds.slice(start, start + 50);
    const url =
      'https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics' +
      '&id=' + encodeURIComponent(batch.join(','));
    const resp = ytApiGet_(url, accessToken);
    const items = resp.items || [];

    for (let i = 0; i < items.length; i++) {
      const v = items[i];
      const vid = v.id;
      const snip = v.snippet || {};
      const stat = v.statistics || {};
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
        lastUpdated: nowUtc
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

  // Upsert atomic rows into 📥 RAW_VIDEO_SNAPSHOT (preserves other channels' videos)
  const incoming = Object.keys(catalogById).map(function (vid) {
    const r = catalogById[vid];
    return [
      r.videoId, r.channelKey, r.title, r.publishedAt, r.durationSec,
      r.formatType, r.views, r.engagedViews, r.watchMinutes,
      r.likes, r.comments, r.shares, r.subsGained,
      r.cardClicks, r.cardImpressions, r.endScreenClicks, r.endScreenImpressions,
      r.estimatedRevenue, r.lastUpdated
    ];
  });

  upsertByCompositeKey_(videoSheet, incoming, 19, false);
  return { videoCount: incoming.length, publishedByDate: publishedByDate };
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

/**
 * ============================================================================
 * LIFE OS v3.0 — YOUTUBE PLAYLIST ARTIFACT SYNC (1 QUOTA UNIT PER 50 PLAYLISTS)
 * Module: youtube_analytics_brick/gas_modules/playlists_sync.gs
 * ============================================================================
 * Syncs every playlist created/curated across all authorized channels in
 * ⚙️ CHANNEL_REGISTRY via YouTube Data API v3 (`playlists.list`, mine=true)
 * into formula-free `📥 RAW_PLAYLIST_SNAPSHOT` (Crimson #EF4444), feeding
 * Artifact_XP & Behavioral/Blended Conscientiousness in `🌱 GROWTH_LEDGER`.
 * ============================================================================
 */

/**
 * Syncs playlists for a single already-authenticated channel into 📥 RAW_PLAYLIST_SNAPSHOT.
 *
 * @param {Object} ch Channel registry entry
 * @param {string} accessToken Valid OAuth2 Bearer token
 * @param {GoogleAppsScript.Spreadsheet.Sheet} playlistSheet
 * @return {number} Number of playlists upserted for this channel
 */
function syncChannelPlaylistsForToken_(ch, accessToken, playlistSheet) {
  if (!playlistSheet) return 0;

  const incoming = [];
  const nowUtc = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC';
  let pageToken = '';

  do {
    const url =
      'https://www.googleapis.com/youtube/v3/playlists' +
      '?part=snippet,contentDetails,status' +
      '&mine=true' +
      '&maxResults=50' +
      (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');

    const resp = UrlFetchApp.fetch(url, {
      method: 'get',
      headers: { Authorization: 'Bearer ' + accessToken },
      muteHttpExceptions: true
    });

    if (resp.getResponseCode() !== 200) {
      Logger.log('Playlist fetch warning for ' + ch.channelKey + ': HTTP ' + resp.getResponseCode() + ' ' + resp.getContentText());
      break;
    }

    const data = JSON.parse(resp.getContentText() || '{}');
    const items = data.items || [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const pid = String(item.id || '').trim();
      if (!pid) continue;
      const snip = item.snippet || {};
      const content = item.contentDetails || {};
      const stat = item.status || {};
      const createdDate = snip.publishedAt ? String(snip.publishedAt).slice(0, 10) : nowUtc.slice(0, 10);

      incoming.push([
        pid,
        ch.channelKey,
        String(snip.title || '(Untitled Playlist)').slice(0, 140),
        createdDate,
        Number(content.itemCount || 0),
        String(stat.privacyStatus || 'public'),
        nowUtc
      ]);
    }

    pageToken = data.nextPageToken || '';
  } while (pageToken);

  upsertByCompositeKey_(playlistSheet, incoming, 7, false);
  return incoming.length;
}

/**
 * Standalone callable entrypoint: syncs playlists across all authorized channels
 * in ⚙️ CHANNEL_REGISTRY (checks ScriptProperties token rather than brittle Sync_Status).
 *
 * @return {number} Total playlists upserted across all authorized channels
 */
function syncAllChannelPlaylists() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  const channels = readChannelRegistry_(ss);
  const playlistSheet = ss.getSheetByName(YT_CONFIG.TABS.RAW_PLAYLISTS);
  if (!playlistSheet) {
    throw new Error('Missing tab: ' + YT_CONFIG.TABS.RAW_PLAYLISTS);
  }

  let totalUpserted = 0;
  for (let i = 0; i < channels.length; i++) {
    const ch = channels[i];
    if (!props.getProperty(ch.oauthPropKey)) continue;
    const token = getAccessTokenForChannel(ch.channelKey, ch.oauthPropKey);
    totalUpserted += syncChannelPlaylistsForToken_(ch, token, playlistSheet);
  }

  Logger.log('Synced ' + totalUpserted + ' playlist artifact(s) into ' + YT_CONFIG.TABS.RAW_PLAYLISTS + '.');
  return totalUpserted;
}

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

/**
 * ============================================================================
 * LIFE OS v3.0 — YOUTUBE EXPORTS INGESTION & EXECUTIVE DASHBOARD BUILDER
 * Module: youtube_analytics_brick/gas_modules/exports_dashboard.gs
 * Target: YouTube_Analytics_Engine (Antigravity / Apps Script Runtime)
 * ============================================================================
 * Capabilities:
 *   1. Creates & styles 7 export & analytical tabs inside YouTube_Analytics_Engine
 *      (0 merged cells, hideGridlines: true everywhere, 100% blank-safe formulas):
 *      - 📈 EXPORTS_DASHBOARD (KPIs, Long-Form vs. Short-Form split, custom
 *        ratios, 6-col topic clusters, split Top-10 Long/Short leaderboards, charts)
 *      - 🗓️ EXPORT_MONTHLY_TRENDS (Monthly views, active days, spikes)
 *      - 🎬 EXPORT_UNIFIED_VIDEOS (832 unique video IDs + Composite Score)
 *      - 📜 EXPORT_HIST_TOP500 (Historical 2021-24 table + custom metrics)
 *      - ⚡ EXPORT_RECENT_2025 (Recent window table + custom metrics)
 *      - 📚 EXPORT_MASTER_1512 (Full 1,512-video catalog + format tiers)
 *      - ⏱️ EXPORT_DAILY_1219 (1,219 daily rows + 7d/28d/90d & Momentum)
 *   2. Provides ingestYouTubeExportPayload(payload) for Antigravity to bulk-load
 *      parsed rows from all 7 CSV exports into their corresponding tabs.
 *   3. Builds embedded charts and audits all export/dashboard tabs for 0 errors.
 * ============================================================================
 */

const EXPORT_DASH_CONFIG = {
  TABS: {
    DASHBOARD: '📈 EXPORTS_DASHBOARD',
    MONTHLY: '🗓️ EXPORT_MONTHLY_TRENDS',
    UNIFIED: '🎬 EXPORT_UNIFIED_VIDEOS',
    HIST_500: '📜 EXPORT_HIST_TOP500',
    REC_2025: '⚡ EXPORT_RECENT_2025',
    MASTER_1512: '📚 EXPORT_MASTER_1512',
    DAILY_1219: '⏱️ EXPORT_DAILY_1219'
  },
  COLORS: {
    NAVY_DARK: '#1B365D',
    NAVY_MED: '#2C5282',
    LF_BLUE: '#1E40AF',
    LF_TINT: '#EBF4FF',
    SF_TEAL: '#0F766E',
    SF_TINT: '#E6FFFA',
    GOLD_TINT: '#FEF9E7',
    SLATE_BG: '#F1F5F9',
    ZEBRA_BG: '#F8FAFC',
    WHITE: '#FFFFFF'
  }
};

/**
 * Main entry point: builds/refreshes the complete Exports Executive Dashboard,
 * dynamic formulas, Law-8 formatting (0 merges), embedded charts, and formula audit.
 *
 * @return {{timestampUtc: string, tabsPrepared: Array<string>, fixesApplied: Array<string>, formulaErrorsFound: Array<Object>}}
 */
function buildYouTubeExportsDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Must run inside YouTube_Analytics_Engine.');

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabsPrepared: [],
    fixesApplied: [],
    formulaErrorsFound: []
  };

  ensureExportTabsExist_(ss, report);
  buildExportsExecutiveDashboard_(ss, report);
  buildExportsCharts_(ss, report);
  beautifyExportTabs_(ss, report);
  auditExportFormulaErrors_(ss, report);

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Bulk-loads parsed CSV export rows into the target analytical tab.
 *
 * @param {string|Object} payload { tabKey, headers, rows }
 * @return {string}
 */
function ingestYouTubeExportPayload(payload) {
  const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!data || !data.tabKey || !Array.isArray(data.rows)) {
    throw new Error('Invalid payload: expected { tabKey, headers, rows }.');
  }
  const tabName = EXPORT_DASH_CONFIG.TABS[data.tabKey];
  if (!tabName) {
    throw new Error('Unknown tabKey: ' + data.tabKey);
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName);

  sh.clearContents();
  if (Array.isArray(data.headers) && data.headers.length > 0) {
    sh.getRange(1, 1, 1, data.headers.length).setValues([data.headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  if (data.rows.length > 0) {
    const startRow = (Array.isArray(data.headers) && data.headers.length > 0) ? 2 : 1;
    sh.getRange(startRow, 1, data.rows.length, data.rows[0].length).setValues(data.rows);
  }
  sh.setHiddenGridlines(true);
  return 'Loaded ' + data.rows.length + ' rows into ' + tabName;
}

function ensureExportTabsExist_(ss, report) {
  const keys = Object.keys(EXPORT_DASH_CONFIG.TABS);
  for (let i = 0; i < keys.length; i++) {
    const name = EXPORT_DASH_CONFIG.TABS[keys[i]];
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    sh.setHiddenGridlines(true);
    report.tabsPrepared.push(name);
  }
}

function buildExportsExecutiveDashboard_(ss, report) {
  const name = EXPORT_DASH_CONFIG.TABS.DASHBOARD;
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);

  sh.getCharts().forEach(function (c) { sh.removeChart(c); });
  sh.clear();
  sh.setHiddenGridlines(true);
  sh.setTabColor(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK);
  sh.setFrozenRows(2);

  // Unmerged executive banner (LifeOS Law 8: zero merged cells on HUD tabs)
  sh.getRange('A1').setValue('📈 YOUTUBE ANALYTICS EXECUTIVE DASHBOARD — COMPLETE MULTI-PERIOD & FORMAT INTELLIGENCE');
  sh.getRange('A1:L1')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK)
    .setFontColor('#FFFFFF')
    .setFontSize(13)
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setRowHeight(1, 32);

  sh.getRange('A2').setValue('Unified Audit Across All 7 YouTube Exports • Historical Archive (2021–2024), Recent Window (2025) & Full 1,512-Video Catalog');
  sh.getRange('A2:L2')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_MED)
    .setFontColor('#E2E8F0')
    .setFontSize(10)
    .setVerticalAlignment('middle');
  sh.setRowHeight(2, 22);

  // Section 1: Headline KPIs (Rows 4-6)
  sh.getRange('A4').setValue('1. PORTFOLIO HEADLINE KPIs (LIVE FORMULAS LINKED TO EXPORT TABS)');
  sh.getRange('A4:L4')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK)
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');

  const kpiTitles = [[
    'Catalog Videos', 'Catalog Views', 'Daily Views (2021-24)', 'Hist Watch Hrs',
    'Hist Net Subs', 'Hist Impressions', 'Hist CTR (%)', 'Recent Views',
    'Recent Engaged', 'Recent Unique Viewers', 'Stayed to Watch (%)', 'Recent CTR (%)'
  ]];
  const kpiFormulas = [[
    `=IFERROR(COUNTA('${EXPORT_DASH_CONFIG.TABS.MASTER_1512}'!B2:B), 0)`,
    `=IFERROR(SUM('${EXPORT_DASH_CONFIG.TABS.MASTER_1512}'!D2:D), 0)`,
    `=IFERROR(SUM('${EXPORT_DASH_CONFIG.TABS.DAILY_1219}'!B2:B), 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!H2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!W2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!J2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!K2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!G2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!H2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!S2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!N2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!M2, 0)`
  ]];

  sh.getRange(5, 1, 1, 12).setValues(kpiTitles)
    .setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG)
    .setFontWeight('bold')
    .setWrap(true);
  sh.getRange(6, 1, 1, 12).setFormulas(kpiFormulas)
    .setFontSize(12)
    .setFontWeight('bold');
  sh.getRange('B6').setBackground(EXPORT_DASH_CONFIG.COLORS.GOLD_TINT);
  sh.getRange('D6:E6').setBackground(EXPORT_DASH_CONFIG.COLORS.GOLD_TINT);
  sh.getRange('H6').setBackground(EXPORT_DASH_CONFIG.COLORS.GOLD_TINT);

  sh.getRange('A6:F6').setNumberFormat('#,##0');
  sh.getRange('D6').setNumberFormat('#,##0.0');
  sh.getRange('G6').setNumberFormat('0.00');
  sh.getRange('H6:J6').setNumberFormat('#,##0');
  sh.getRange('K6:L6').setNumberFormat('0.00');

  // Section 2: Long-Form (Monetization Core) vs Short-Form (Discovery Funnel) (Rows 8-13)
  sh.getRange('A8').setValue('2. LONG-FORM (MONETIZATION & RETENTION ENGINE) vs. SHORT-FORM (DISCOVERY & REACH FUNNEL)');
  sh.getRange('A8:L8')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK)
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');

  const fmtHeaders = [[
    'Format Tier', 'Catalog Videos', 'Catalog Video %', 'Catalog Views',
    'Catalog View %', 'Avg Views / Video', 'Recent Videos', 'Recent Views',
    'Recent Watch Hrs', 'Recent Watch %', 'Engaged / View %', 'Strategic Role'
  ]];
  sh.getRange(9, 1, 1, 12).setValues(fmtHeaders)
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_MED)
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');

  const mTab = `'${EXPORT_DASH_CONFIG.TABS.MASTER_1512}'`;
  const rTab = `'${EXPORT_DASH_CONFIG.TABS.REC_2025}'`;

  const fmtRows = [
    [
      'Long_Form (>180s)',
      `=COUNTIF(${mTab}!G2:G, "Long_Form")`,
      `=IFERROR(B10/$B$13, 0)`,
      `=SUMIF(${mTab}!G2:G, "Long_Form", ${mTab}!D2:D)`,
      `=IFERROR(D10/$D$13, 0)`,
      `=IFERROR(D10/B10, 0)`,
      `=COUNTIF(${rTab}!E3:E, "Long_Form")`,
      `=SUMIF(${rTab}!E3:E, "Long_Form", ${rTab}!G3:G)`,
      `=SUMIF(${rTab}!E3:E, "Long_Form", ${rTab}!J3:J)`,
      `=IFERROR(I10/$I$13, 0)`,
      `=IFERROR(SUMIF(${rTab}!E3:E, "Long_Form", ${rTab}!H3:H)/MAX(1, H10), 0)`,
      'Monetization Core (YPP 4,000h Engine)'
    ],
    [
      'Classic_Short (<=60s)',
      `=COUNTIF(${mTab}!H2:H, "Classic_Short (<=60s)")`,
      `=IFERROR(B11/$B$13, 0)`,
      `=SUMIF(${mTab}!H2:H, "Classic_Short (<=60s)", ${mTab}!D2:D)`,
      `=IFERROR(D11/$D$13, 0)`,
      `=IFERROR(D11/B11, 0)`,
      `=COUNTIFS(${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")`,
      `=SUMIFS(${rTab}!G3:G, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")`,
      `=SUMIFS(${rTab}!J3:J, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")`,
      `=IFERROR(I11/$I$13, 0)`,
      `=IFERROR(SUMIFS(${rTab}!H3:H, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")/MAX(1, H11), 0)`,
      'Viral Reach & Discovery Funnel'
    ],
    [
      'Extended_Short (61-180s)',
      `=COUNTIF(${mTab}!H2:H, "Extended_Short (61-180s)")`,
      `=IFERROR(B12/$B$13, 0)`,
      `=SUMIF(${mTab}!H2:H, "Extended_Short (61-180s)", ${mTab}!D2:D)`,
      `=IFERROR(D12/$D$13, 0)`,
      `=IFERROR(D12/B12, 0)`,
      `=COUNTIFS(${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")`,
      `=SUMIFS(${rTab}!G3:G, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")`,
      `=SUMIFS(${rTab}!J3:J, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")`,
      `=IFERROR(I12/$I$13, 0)`,
      `=IFERROR(SUMIFS(${rTab}!H3:H, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")/MAX(1, H12), 0)`,
      'Mid-Length Shorts Bridge'
    ],
    [
      'TOTAL PORTFOLIO',
      '=SUM(B10:B12)',
      '=SUM(C10:C12)',
      '=SUM(D10:D12)',
      '=SUM(E10:E12)',
      '=IFERROR(D13/B13, 0)',
      '=SUM(G10:G12)',
      '=SUM(H10:H12)',
      '=SUM(I10:I12)',
      '=SUM(J10:J12)',
      `=IFERROR(${rTab}!H2/MAX(1, ${rTab}!G2), 0)`,
      'Combined Portfolio'
    ]
  ];

  // setValues safely handles mixed string labels + formulas in Apps Script
  sh.getRange(10, 1, 4, 12).setValues(fmtRows);
  sh.getRange('A10:L10').setBackground(EXPORT_DASH_CONFIG.COLORS.LF_TINT).setFontWeight('bold');
  sh.getRange('A11:L12').setBackground(EXPORT_DASH_CONFIG.COLORS.SF_TINT);
  sh.getRange('A13:L13').setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG).setFontWeight('bold');

  sh.getRange('B10:B13').setNumberFormat('#,##0');
  sh.getRange('C10:C13').setNumberFormat('0.0%');
  sh.getRange('D10:D13').setNumberFormat('#,##0');
  sh.getRange('E10:E13').setNumberFormat('0.0%');
  sh.getRange('F10:F13').setNumberFormat('#,##0.0');
  sh.getRange('G10:H13').setNumberFormat('#,##0');
  sh.getRange('I10:I13').setNumberFormat('#,##0.0');
  sh.getRange('J10:K13').setNumberFormat('0.0%');

  // Section 3: Custom Engineered Metrics (Left A15:F22) + Section 4: Topic Clusters (Right G15:L26)
  sh.getRange('A15').setValue('3. ENGINEERED CUSTOM METRICS & MONETIZATION BENCHMARKS');
  sh.getRange('A15:F15').setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK).setFontColor('#FFFFFF').setFontWeight('bold');

  sh.getRange('G15').setValue('4. TOPIC & GEOGRAPHY CLUSTER BREAKDOWN (MASTER CATALOG)');
  sh.getRange('G15:L15').setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_MED).setFontColor('#FFFFFF').setFontWeight('bold');

  sh.getRange(16, 1, 1, 6).setValues([['Custom Metric', 'Historical / Catalog', 'Recent Window', 'Definition', '', '']])
    .setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG).setFontWeight('bold');

  const dTab = `'${EXPORT_DASH_CONFIG.TABS.DAILY_1219}'`;
  const customRows = [
    ['YPP 4,000h Progress (%)', '=MIN(1, D6/4000)', '=MIN(1, I10/4000)', 'Progress toward 4,000 Long-Form watch hours', '', ''],
    ['Views per 1,000 Impressions', '=IFERROR(C6/F6*1000, 0)', `=IFERROR(H6/${rTab}!L2*1000, 0)`, 'Impression-to-view packaging efficiency', '', ''],
    ['Net Subs per 1,000 Views', '=IFERROR(E6/C6*1000, 0)', `=IFERROR(${rTab}!AD2/H6*1000, 0)`, 'Subscriber conversion velocity per 1K views', '', ''],
    ['Active Daily Consistency', `=IFERROR(AVERAGE(${dTab}!L2:L), 0)`, `=IFERROR(COUNTIF(${rTab}!G3:G, ">0")/MAX(1, COUNTA(${rTab}!G3:G)), 0)`, '% of days/items with active views', '', ''],
    ['Peak Single-Day / Video Views', `=IFERROR(MAX(${dTab}!B2:B), 0)`, `=IFERROR(MAX(${rTab}!G3:G), 0)`, 'Peak single-day spike / top video views', '', ''],
    ['Top-10 Hit Concentration', `=IFERROR(SUM(${mTab}!D2:D11)/MAX(1, B6), 0)`, `=IFERROR(SUM(${rTab}!G3:G12)/MAX(1, H6), 0)`, '% of views concentrated in Top 10 videos', '', '']
  ];
  sh.getRange(17, 1, 6, 6).setValues(customRows);
  sh.getRange('B17:C17').setNumberFormat('0.0%');
  sh.getRange('B18:C19').setNumberFormat('#,##0.0');
  sh.getRange('B20:C20').setNumberFormat('0.0%');
  sh.getRange('B21:C21').setNumberFormat('#,##0');
  sh.getRange('B22:C22').setNumberFormat('0.0%');

  // Section 4: Full 6-column Topic Cluster Breakdown (G16:L26, zero duplicate header!)
  sh.getRange(16, 7, 1, 6).setValues([[
    'Topic Cluster', 'Videos', 'Long-Form', 'Shorts', 'Total Views', 'Avg Views'
  ]]).setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG).setFontWeight('bold');

  sh.getRange('G17').setFormula(
    `=IF(COUNTA(${mTab}!I2:I)=0, "", IFERROR(INDEX(QUERY(${mTab}!A2:L, "select I, sum(D) where I is not null group by I order by sum(D) desc limit 10 label I '', sum(D) ''", 0), 0, 1), ""))`
  );
  const topicMetrics = [];
  for (let r = 17; r <= 26; r++) {
    topicMetrics.push([
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",COUNTIF(${mTab}!$I$2:$I,G${r}))`,
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",COUNTIFS(${mTab}!$I$2:$I,G${r},${mTab}!$G$2:$G,"Long_Form"))`,
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",COUNTIFS(${mTab}!$I$2:$I,G${r},${mTab}!$G$2:$G,"Short_Form"))`,
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",SUMIF(${mTab}!$I$2:$I,G${r},${mTab}!$D$2:$D))`,
      `=IF(OR(ISBLANK(G${r}),G${r}="",H${r}=0),"",ROUND(K${r}/H${r},1))`
    ]);
  }
  sh.getRange(17, 8, 10, 5).setFormulas(topicMetrics);
  sh.getRange('H17:K26').setNumberFormat('#,##0');
  sh.getRange('L17:L26').setNumberFormat('#,##0.0');

  // Section 5A: Top 10 Long-Form Videos (Row 28-39)
  sh.getRange('A28').setValue('5A. TOP 10 LONG-FORM VIDEOS (MONETIZATION & RETENTION LEADERS • >180s)');
  sh.getRange('A28:F28').setBackground(EXPORT_DASH_CONFIG.COLORS.LF_BLUE).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A29').setFormula(
    `=IF(COUNTIF(${mTab}!G2:G, "Long_Form")=0, "", IFERROR(QUERY(${mTab}!A1:L, "select A, B, I, F, D, J where G = 'Long_Form' order by D desc limit 10 label A '#', B 'Long-Form Title', I 'Topic', F 'Length', D 'Views', J 'Views/Sec'", 1), ""))`
  );

  // Section 5B: Top 10 Short-Form Videos (Row 41-52)
  sh.getRange('A41').setValue('5B. TOP 10 SHORT-FORM VIDEOS (DISCOVERY & REACH LEADERS • <=180s)');
  sh.getRange('A41:F41').setBackground(EXPORT_DASH_CONFIG.COLORS.SF_TEAL).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A42').setFormula(
    `=IF(COUNTIF(${mTab}!G2:G, "Short_Form")=0, "", IFERROR(QUERY(${mTab}!A1:L, "select A, B, I, F, D, J where G = 'Short_Form' order by D desc limit 10 label A '#', B 'Short-Form Title', I 'Topic', F 'Length', D 'Views', J 'Views/Sec'", 1), ""))`
  );

  report.fixesApplied.push('Built 📈 EXPORTS_DASHBOARD with KPIs, Long vs Short split, custom metrics, 6-col topic clusters, and split Top-10 tables.');
}

function buildExportsCharts_(ss, report) {
  const sh = ss.getSheetByName(EXPORT_DASH_CONFIG.TABS.DASHBOARD);
  const mSh = ss.getSheetByName(EXPORT_DASH_CONFIG.TABS.MONTHLY);
  if (!sh) return;

  const fmtChart = sh.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sh.getRange('A9:A12'))
    .addRange(sh.getRange('D9:D12'))
    .setPosition(28, 8, 0, 0)
    .setOption('title', 'Catalog Views: Long-Form vs. Short-Form Tiers')
    .setOption('colors', [EXPORT_DASH_CONFIG.COLORS.LF_BLUE])
    .setOption('width', 520)
    .setOption('height', 290)
    .build();
  sh.insertChart(fmtChart);

  if (mSh && mSh.getLastRow() >= 2) {
    const monthlyChart = sh.newChart()
      .setChartType(Charts.ChartType.LINE)
      .addRange(mSh.getRange('A1:A' + mSh.getLastRow()))
      .addRange(mSh.getRange('C1:C' + mSh.getLastRow()))
      .setPosition(44, 8, 0, 0)
      .setOption('title', 'Monthly Channel Views Trajectory')
      .setOption('colors', [EXPORT_DASH_CONFIG.COLORS.NAVY_MED])
      .setOption('width', 520)
      .setOption('height', 290)
      .build();
    sh.insertChart(monthlyChart);
  }

  report.fixesApplied.push('Added embedded charts on 📈 EXPORTS_DASHBOARD.');
}

function beautifyExportTabs_(ss, report) {
  const tabColors = {
    '📈 EXPORTS_DASHBOARD': EXPORT_DASH_CONFIG.COLORS.NAVY_DARK,
    '🗓️ EXPORT_MONTHLY_TRENDS': EXPORT_DASH_CONFIG.COLORS.NAVY_MED,
    '🎬 EXPORT_UNIFIED_VIDEOS': EXPORT_DASH_CONFIG.COLORS.SF_TEAL,
    '📜 EXPORT_HIST_TOP500': '#7C3AED',
    '⚡ EXPORT_RECENT_2025': '#D97706',
    '📚 EXPORT_MASTER_1512': EXPORT_DASH_CONFIG.COLORS.LF_BLUE,
    '⏱️ EXPORT_DAILY_1219': '#059669'
  };

  Object.keys(tabColors).forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) return;
    sh.setHiddenGridlines(true);
    sh.setTabColor(tabColors[name]);
    if (sh.getLastRow() >= 1 && sh.getLastColumn() >= 1) {
      sh.autoResizeColumns(1, Math.min(sh.getLastColumn(), 20));
    }
  });
  report.fixesApplied.push('Applied consistent colors, hidden gridlines, and column sizing across export tabs.');
}

function auditExportFormulaErrors_(ss, report) {
  const errorTokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  Object.keys(EXPORT_DASH_CONFIG.TABS).forEach(function (k) {
    const sh = ss.getSheetByName(EXPORT_DASH_CONFIG.TABS[k]);
    if (!sh || sh.getLastRow() < 1 || sh.getLastColumn() < 1) return;
    const vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let e = 0; e < errorTokens.length; e++) {
          if (txt.indexOf(errorTokens[e]) !== -1) {
            report.formulaErrorsFound.push({
              tab: sh.getName(),
              cell: sh.getRange(r + 1, c + 1).getA1Notation(),
              value: txt
            });
          }
        }
      }
    }
  });
}

/**
 * ============================================================================
 * LIFE OS v3.0 — YOUTUBE ANALYTICS ENGINE MENU & TRIGGER ORCHESTRATOR
 * Module: youtube_analytics_brick/gas_modules/main.gs
 * ============================================================================
 */

/**
 * Installs the 📺 YouTube Engine custom menu when YouTube_Analytics_Engine opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📺 YouTube Engine')
    .addItem('1. Authorize Selected Channel', 'authorizeSelectedChannel')
    .addItem('2. Run Manual Sync Now', 'runManualYouTubeSync')
    .addItem('⏪ Backfill Day-1 Historical Data', 'backfillHistoricalYouTubeData')
    .addItem('4. Install Daily 4:00 AM Trigger', 'installDailyYouTubeTrigger')
    .addSeparator()
    .addItem('📈 Build Exports Dashboard', 'buildYouTubeExportsDashboard')
    .addItem('🔍 Check OAuth & Sync Status', 'showYouTubeEngineStatus')
    .addItem('🩺 Audit All Tabs for Formula Errors', 'auditAndEnhanceYouTubeEngine')
    .addToUi();
}

/**
 * Canonical LifeOS-v3 trigger installer alias.
 */
function setupTriggers() {
  installDailyYouTubeTrigger();
}

/**
 * Opens an OAuth2 authorization modal for the channel selected on ⚙️ CHANNEL_REGISTRY
 * (or prompts the user to enter CANVAS_NOMAD / GILDED_AI).
 */
function authorizeSelectedChannel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const activeSheet = ss.getActiveSheet();
  let channelKey = '';

  if (activeSheet.getName() === YT_CONFIG.TABS.REGISTRY) {
    const row = activeSheet.getActiveRange().getRow();
    if (row >= 2) {
      channelKey = String(activeSheet.getRange(row, 1).getValue() || '').trim();
    }
  }

  if (!channelKey) {
    const resp = ui.prompt(
      'Authorize YouTube Channel',
      'Enter Channel_Key from ⚙️ CHANNEL_REGISTRY (e.g. CANVAS_NOMAD or GILDED_AI):',
      ui.ButtonSet.OK_CANCEL
    );
    if (resp.getSelectedButton() !== ui.Button.OK) return;
    channelKey = String(resp.getResponseText() || '').trim().toUpperCase();
  }

  const authUrl = authorizeChannel(channelKey);
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;padding:16px;">' +
    '<h3>Authorize ' + channelKey + '</h3>' +
    '<p>Click below and pick the matching <strong>YouTube Brand Account</strong>:</p>' +
    '<p><a href="' + authUrl + '" target="_blank" style="display:inline-block;padding:10px 16px;background:#0F172A;color:#F8FAFC;text-decoration:none;border-radius:6px;font-weight:bold;">Open Google OAuth Consent ↗</a></p>' +
    '<p style="font-size:12px;color:#475569;">Token saves to ScriptProperties as <code>YT_REFRESH_' + channelKey + '</code>.</p>' +
    '</div>'
  ).setWidth(460).setHeight(210);
  ui.showModalDialog(html, '📺 Authorize YouTube Brand Account');
}

/**
 * Runs a lock-guarded manual or scheduled multi-channel sync across all authorized channels.
 */
function runManualYouTubeSync() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    Logger.log('Another YouTube sync is currently running; skipping.');
    return;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const res = syncAllRegisteredYouTubeChannels_(ss);
    Logger.log(
      'YouTube Sync Complete -> Channels: ' + res.channelsSynced +
      ', Daily Rows Upserted: ' + res.dailyRows +
      ', Videos Indexed: ' + res.videosIndexed +
      ', Playlists Indexed: ' + (res.playlistsIndexed || 0)
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * Installs an idempotent daily time-driven trigger at Daily_Trigger_Hour (default 4:00 AM).
 */
function installDailyYouTubeTrigger() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const params = readParamConfig_(ss);
  const hour = Math.max(0, Math.min(23, Number(params.Daily_Trigger_Hour) || 4));

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'runManualYouTubeSync') {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('runManualYouTubeSync')
    .timeBased()
    .everyDays(1)
    .atHour(hour)
    .create();

  Logger.log('Installed daily YouTube Analytics sync trigger at hour ' + hour + ':00.');
}

/**
 * Displays a concise zero-secret OAuth & readiness status dialog.
 */
function showYouTubeEngineStatus() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const channels = readChannelRegistry_(ss);
  const lines = [
    'YT_CLIENT_ID: ' + (props.getProperty(YT_CONFIG.PROPS.CLIENT_ID) ? 'SET ✅' : 'MISSING ❌'),
    'YT_CLIENT_SECRET: ' + (props.getProperty(YT_CONFIG.PROPS.CLIENT_SECRET) ? 'SET ✅' : 'MISSING ❌'),
    ''
  ];
  channels.forEach(function (ch) {
    const hasTok = !!props.getProperty(ch.oauthPropKey);
    lines.push(ch.channelKey + ' (' + ch.channelName + '): ' + (hasTok ? 'AUTHORIZED ✅' : 'AWAITING OAUTH ⏳') + ' | Monetized=' + ch.monetizedFlag);
  });
  SpreadsheetApp.getUi().alert('📺 YouTube Engine Status', lines.join('\n'), SpreadsheetApp.getUi().ButtonSet.OK);
}
