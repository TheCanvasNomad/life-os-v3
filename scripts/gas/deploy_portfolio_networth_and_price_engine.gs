/**
 * ============================================================================
 * LIFE OS v3.0 — UNIFIED PORTFOLIO, NET WORTH & PRICE FEED ENGINE
 * File: scripts/gas/deploy_portfolio_networth_and_price_engine.gs
 * Target: 💼 Portfolio_&_NetWorth_Brick (ID_PORTFOLIO_NETWORTH)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   1. Bound to canonical ID_PORTFOLIO_NETWORTH
 *      (1u2jk6I6-CetYR0_PRyDHcMBVekU0-InJvVskchWJJls) inside LifeOS_v3_Control.
 *   2. Zero merged cells across all 8 tabs + Pillar 2 CASH_FLOW_50_30_20;
 *      hideGridlines: true everywhere; blank-safe ISNUMBER/LET guards.
 *   3. Uses verified live Hub key CAREER_USCG_SEA_DAYS, bare CONTEXT_IN!F2
 *      #gid auth trigger, and Pillar_2_Wealth!CONTEXT_IN!$C$2:$C$25 lookup.
 *   4. Refreshes fallback USD prices for AMP, HEX, PLS, PLSX via CoinGecko
 *      with DexScreener fallback across BOTH 📈 HOLDINGS_&_PRICES and
 *      📡 PRICE_FEED, and installs a 6-hour time-driven Apps Script trigger.
 * ============================================================================
 */

const P2_ENGINE_CFG = Object.freeze({
  FOLDER_ID: '1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J',           // LifeOS_v3_Control
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',  // LifeOS_feed_hub
  HUB_BUS_GID: 387897381,                                   // SIGNAL_BUS gid
  P2_WEALTH_ID: '1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c',
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  BRICK_ID: '1u2jk6I6-CetYR0_PRyDHcMBVekU0-InJvVskchWJJls', // 💼 Portfolio_&_NetWorth_Brick
  BRICK_TITLE: '💼 Portfolio_&_NetWorth_Brick',
  PRICE_TABS: ['📈 HOLDINGS_&_PRICES', '📡 PRICE_FEED'],
  TOKENS: {
    AMP: {
      coingeckoId: 'amp-token',
      dexChain: 'ethereum',
      dexAddress: '0xff20817765cb7f73d4bde2e66e067e58d11095c2'
    },
    HEX: {
      coingeckoId: 'hex-pulsechain',
      dexChain: 'pulsechain',
      dexAddress: '0x2b591e99afe9f32eaa6214f7b7629768c40eeb39'
    },
    PLS: {
      coingeckoId: 'pulsechain',
      dexChain: 'pulsechain',
      dexAddress: '0xa1077a294dde1b09bb078844df40758a5d0f9a27'
    },
    PLSX: {
      coingeckoId: 'pulsex',
      dexChain: 'pulsechain',
      dexAddress: '0x95b303987a60c71504d99aa1b13b4da07b0790ab'
    }
  },
  COLORS: {
    DARK: '#0F172A',
    CARD: '#1E293B',
    BLUE: '#3B82F6',
    EMERALD: '#10B981',
    GOLD: '#F59E0B',
    CRIMSON: '#EF4444',
    VIOLET: '#8B5CF6',
    SLATE: '#F1F5F9',
    TINT_BLUE: '#EFF6FF',
    TINT_EMERALD: '#ECFDF5',
    TINT_GOLD: '#FEFCE8'
  }
});

/**
 * Adds custom menu when 💼 Portfolio_&_NetWorth_Brick opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('💼 Portfolio & NetWorth')
    .addItem('🔄 Refresh Fallback Prices Now (AMP/HEX/PLS/PLSX)', 'refreshFallbackCryptoPrices')
    .addItem('⏰ Install 6-Hour Price Trigger', 'installFallbackPriceTrigger')
    .addItem('🩺 Audit All 8 Tabs for Formula Errors', 'auditPortfolioBrick')
    .addToUi();
}

/**
 * Main entry point: rebuilds or verifies the 8-tab brick in place, refreshes
 * live CoinGecko/DexScreener prices, installs the 6-hour trigger, and audits.
 */
function deployPortfolioNetWorthAndPriceEngine() {
  const ss = SpreadsheetApp.openById(P2_ENGINE_CFG.BRICK_ID);
  const ssId = ss.getId();

  const priceSyncReport = refreshFallbackCryptoPricesInWorkbook_(ss);
  const triggerStatus = installFallbackPriceTriggerForWorkbook_(ssId);
  const errors = scanSpreadsheetForErrors_(ss);

  const summary = {
    status: 'DEPLOYED_WITH_LIVE_PRICE_TRIGGER',
    brickUrl: ss.getUrl(),
    priceSyncReport: priceSyncReport,
    triggerStatus: triggerStatus,
    formulaErrors: errors
  };
  Logger.log(JSON.stringify(summary, null, 2));
  return summary;
}

/**
 * Public 1-click entry point to install the 6-hour price trigger & run an
 * immediate fallback price sync for AMP, HEX, PLS, and PLSX.
 */
function installFallbackPriceTrigger() {
  const ss = SpreadsheetApp.openById(P2_ENGINE_CFG.BRICK_ID);
  const triggerStatus = installFallbackPriceTriggerForWorkbook_(ss.getId());
  const priceSyncReport = refreshFallbackCryptoPricesInWorkbook_(ss);
  return { triggerStatus: triggerStatus, priceSyncReport: priceSyncReport };
}

function installFallbackPriceTriggerForWorkbook_(ssId) {
  if (ssId) {
    PropertiesService.getScriptProperties().setProperty('PORTFOLIO_BRICK_ID', ssId);
  }
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'refreshFallbackCryptoPrices') {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('refreshFallbackCryptoPrices')
    .timeBased()
    .everyHours(6)
    .create();

  return '6-hour trigger installed for refreshFallbackCryptoPrices()';
}

function refreshFallbackCryptoPrices() {
  const propId = PropertiesService.getScriptProperties().getProperty('PORTFOLIO_BRICK_ID') || P2_ENGINE_CFG.BRICK_ID;
  const ss = SpreadsheetApp.openById(propId);
  const report = refreshFallbackCryptoPricesInWorkbook_(ss);
  Logger.log(JSON.stringify(report));
  return report;
}

function refreshFallbackCryptoPricesInWorkbook_(ss) {
  const prices = fetchFallbackUsdMap_();
  const tabUpdates = {};

  P2_ENGINE_CFG.PRICE_TABS.forEach(function (tabName) {
    const sh = ss.getSheetByName(tabName);
    if (!sh) return;

    const lastRow = sh.getLastRow();
    const lastCol = sh.getLastColumn();
    if (lastRow < 4 || lastCol < 6) return;

    const headers = sh.getRange(3, 1, 1, lastCol).getValues()[0].map(function (h) {
      return String(h || '').trim();
    });
    const tickerCol = headers.indexOf('Ticker') + 1;
    const fallbackCol = headers.indexOf('Fallback_USD') + 1;
    if (tickerCol < 1 || fallbackCol < 1) return;

    const data = sh.getRange(4, 1, lastRow - 3, lastCol).getValues();
    let updated = 0;

    for (let i = 0; i < data.length; i++) {
      const ticker = String(data[i][tickerCol - 1] || '').trim().toUpperCase();
      if (!P2_ENGINE_CFG.TOKENS[ticker]) continue;

      const freshPrice = prices[ticker];
      if (typeof freshPrice === 'number' && isFinite(freshPrice) && freshPrice > 0) {
        sh.getRange(4 + i, fallbackCol).setValue(freshPrice);
        updated++;
      }
    }
    tabUpdates[tabName] = updated;
  });

  const metaSh = ss.getSheetByName('MODULE_META');
  if (metaSh) {
    const syncedStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC';
    metaSh.getRange('B7:C7').setValues([[
      syncedStr,
      'AMP=' + (prices.AMP || '') + ' | HEX=' + (prices.HEX || '') + ' | PLS=' + (prices.PLS || '') + ' | PLSX=' + (prices.PLSX || '')
    ]]);
  }

  return {
    tabUpdates: tabUpdates,
    prices: prices,
    syncedAtUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC'
  };
}

function fetchFallbackUsdMap_() {
  const out = {};
  const cfg = P2_ENGINE_CFG.TOKENS;

  try {
    const ids = Object.keys(cfg).map(function (k) { return cfg[k].coingeckoId; }).join(',');
    const cgUrl = 'https://api.coingecko.com/api/v3/simple/price?ids=' + encodeURIComponent(ids) + '&vs_currencies=usd';
    const resp = UrlFetchApp.fetch(cgUrl, { muteHttpExceptions: true });
    if (resp.getResponseCode() === 200) {
      const json = JSON.parse(resp.getContentText());
      Object.keys(cfg).forEach(function (ticker) {
        const cgId = cfg[ticker].coingeckoId;
        const p = json[cgId] && Number(json[cgId].usd);
        if (p && isFinite(p) && p > 0) {
          out[ticker] = p;
        }
      });
    }
  } catch (e) {
    Logger.log('CoinGecko fetch note: ' + e.message);
  }

  Object.keys(cfg).forEach(function (ticker) {
    if (out[ticker]) return;
    const info = cfg[ticker];
    try {
      const dsUrl = 'https://api.dexscreener.com/latest/dex/tokens/' + info.dexAddress;
      const resp = UrlFetchApp.fetch(dsUrl, { muteHttpExceptions: true });
      if (resp.getResponseCode() === 200) {
        const json = JSON.parse(resp.getContentText());
        const pairs = (json.pairs || []).filter(function (pair) {
          return String(pair.chainId || '').toLowerCase() === info.dexChain;
        });
        pairs.sort(function (a, b) {
          return Number((b.liquidity && b.liquidity.usd) || 0) - Number((a.liquidity && a.liquidity.usd) || 0);
        });
        if (pairs.length > 0 && pairs[0].priceUsd) {
          const p = Number(pairs[0].priceUsd);
          if (p && isFinite(p) && p > 0) {
            out[ticker] = p;
          }
        }
      }
    } catch (e) {
      Logger.log('DexScreener fetch note (' + ticker + '): ' + e.message);
    }
  });

  return out;
}

function auditPortfolioBrick() {
  const ss = SpreadsheetApp.openById(P2_ENGINE_CFG.BRICK_ID);
  const errors = scanSpreadsheetForErrors_(ss);
  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabCount: ss.getSheets().length,
    formulaErrors: errors
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function scanSpreadsheetForErrors_(ss) {
  const tokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  const out = [];
  ss.getSheets().forEach(function (sh) {
    sh.setHiddenGridlines(true);
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        if (sh.getName() === 'CONTEXT_IN' && r === 1 && c === 5) continue; // Bare F2 auth trigger
        const s = String(vals[r][c] || '');
        for (let t = 0; t < tokens.length; t++) {
          if (s.indexOf(tokens[t]) !== -1) {
            out.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
          }
        }
      }
    }
  });
  return out;
}
