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
