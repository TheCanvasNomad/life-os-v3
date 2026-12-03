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
