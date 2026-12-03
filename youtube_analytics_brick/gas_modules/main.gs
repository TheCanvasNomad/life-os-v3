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
    .addItem('✨ Consolidate & Sparkline Upgrade', 'consolidateAndUpgradeToSparklines')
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
