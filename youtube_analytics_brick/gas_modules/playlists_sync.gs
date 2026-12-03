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
