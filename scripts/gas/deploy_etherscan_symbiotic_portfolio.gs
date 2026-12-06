/**
 * ============================================================================
 * LIFE OS v3.0 — SYMBIOTIC ETHERSCAN V2 + MULTI-ASSET PORTFOLIO ENGINE (v2.0.0)
 * File: scripts/gas/deploy_etherscan_symbiotic_portfolio.gs
 * Target: 💼 Portfolio_&_NetWorth_Brick (ID_PORTFOLIO_NETWORTH)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   - Bound to canonical ID_PORTFOLIO_NETWORTH
 *     (1u2jk6I6-CetYR0_PRyDHcMBVekU0-InJvVskchWJJls) inside LifeOS_v3_Control.
 *   - Zero merged cells; hideGridlines: true; zero secrets in code (reads
 *     ETHERSCAN_API_KEY exclusively from Apps Script PropertiesService).
 *   - Deduplicates Day-1 & incremental Etherscan V2 transactions by Tx_ID
 *     (Col L of 📒 UNIFIED_TRADE_LEDGER) and syncs live ETH/ERC-20 balances
 *     into ⛓️ ETHERSCAN_ONCHAIN + fallback USD prices (AMP/HEX/PLS/PLSX)
 *     into BOTH 📈 HOLDINGS_&_PRICES and 📡 PRICE_FEED.
 *
 * One-Time Setup in Apps Script:
 *   1. Open 💼 Portfolio_&_NetWorth_Brick -> Extensions -> Apps Script.
 *   2. Paste this file, save, and go to Project Settings -> Script Properties:
 *      Add ETHERSCAN_API_KEY = <your Etherscan V2 API key>.
 *   3. Paste your 0x... wallet address(es) into '⛓️ ETHERSCAN_ONCHAIN' Col B.
 *   4. Run runFullDayOneEtherscanSync() once (backfills from block 0 + live balances),
 *      and run installSymbioticSixHourTrigger() once to schedule the 6h sync.
 * ============================================================================
 */

const SYMBIOTIC_P2_CFG = Object.freeze({
  FOLDER_ID: '1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J',           // LifeOS_v3_Control
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',  // LifeOS_feed_hub
  P2_WEALTH_ID: '1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c',
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  BRICK_ID: '1u2jk6I6-CetYR0_PRyDHcMBVekU0-InJvVskchWJJls', // 💼 Portfolio_&_NetWorth_Brick
  BRICK_TITLE: '💼 Portfolio_&_NetWorth_Brick',
  ETHERSCAN_V2_URL: 'https://api.etherscan.io/v2/api',
  ETH_CHAIN_ID: '1',
  API_KEY_PROP: 'ETHERSCAN_API_KEY',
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
  }
});

/**
 * Adds custom Symbiotic Etherscan V2 menu when 💼 Portfolio_&_NetWorth_Brick opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⛓️ Etherscan & Portfolio')
    .addItem('⏪ Run Day-1 Full Etherscan Sync (Block 0)', 'runFullDayOneEtherscanSync')
    .addItem('🔄 Run Incremental On-Chain + Price Sync', 'runScheduledSymbioticSync')
    .addItem('⏰ Install 6-Hour Automated Trigger', 'installSymbioticSixHourTrigger')
    .addItem('🩺 Audit All 9 Tabs for Formula Errors', 'auditSymbioticPortfolio')
    .addToUi();
}

/**
 * Step 1 Entry Point: Ensures Script Property binding, refreshes fallback
 * prices, installs the 6-hour trigger, and audits all 9 tabs.
 */
function deploySymbioticPortfolioEngine() {
  const ss = resolveTargetWorkbook_();
  PropertiesService.getScriptProperties().setProperty('PORTFOLIO_BRICK_ID', ss.getId());

  const priceSync = refreshFallbackCryptoPricesInWorkbook_(ss);
  const triggerStatus = installSymbioticSixHourTrigger();
  const errors = scanSpreadsheetForErrors_(ss);

  const report = {
    status: 'SYMBIOTIC_PORTFOLIO_ENGINE_READY',
    brickUrl: ss.getUrl(),
    priceSync: priceSync,
    triggerStatus: triggerStatus,
    formulaErrors: errors
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Step 2 Entry Point (Run once after pasting 0x... wallet in ⛓️ ETHERSCAN_ONCHAIN Col B):
 * Backfills ALL ETH & ERC-20 transactions from block 0 into 📒 UNIFIED_TRADE_LEDGER
 * (deduplicated by Tx_ID) and syncs exact current on-chain balances + fallback prices.
 */
function runFullDayOneEtherscanSync() {
  const ss = resolveTargetWorkbook_();
  const histReport = syncEtherscanTransactions_(ss, true);
  const balReport = syncEtherscanBalancesInWorkbook_(ss);
  const priceReport = refreshFallbackCryptoPricesInWorkbook_(ss);

  const out = {
    status: 'DAY_ONE_FULL_SYNC_COMPLETE',
    historyBackfill: histReport,
    liveBalances: balReport,
    priceFeed: priceReport
  };
  Logger.log(JSON.stringify(out, null, 2));
  return out;
}

/**
 * Scheduled Every-6-Hours Entry Point:
 * Appends new on-chain transactions since last synced block, refreshes live
 * ETH/ERC-20 balances, and updates fallback prices for AMP/HEX/PLS/PLSX.
 */
function runScheduledSymbioticSync() {
  const ss = resolveTargetWorkbook_();
  let ethHist = { status: 'SKIPPED_NO_KEY_OR_WALLET' };
  let ethBal = { status: 'SKIPPED_NO_KEY_OR_WALLET' };

  try {
    ethHist = syncEtherscanTransactions_(ss, false);
    ethBal = syncEtherscanBalancesInWorkbook_(ss);
  } catch (e) {
    Logger.log('Etherscan sync note: ' + e.message);
  }

  const priceReport = refreshFallbackCryptoPricesInWorkbook_(ss);
  const out = {
    status: 'SCHEDULED_SYMBIOTIC_SYNC_COMPLETE',
    ethHistory: ethHist,
    ethBalances: ethBal,
    priceFeed: priceReport,
    syncedAtUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC'
  };
  Logger.log(JSON.stringify(out, null, 2));
  return out;
}

function installSymbioticSixHourTrigger() {
  PropertiesService.getScriptProperties().setProperty('PORTFOLIO_BRICK_ID', SYMBIOTIC_P2_CFG.BRICK_ID);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    const fn = t.getHandlerFunction();
    if (fn === 'runScheduledSymbioticSync' || fn === 'refreshFallbackCryptoPrices' || fn === 'syncEtherscanEthereumBalances') {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('runScheduledSymbioticSync')
    .timeBased()
    .everyHours(6)
    .create();

  return 'Installed 6-hour trigger for runScheduledSymbioticSync()';
}

function resolveTargetWorkbook_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PORTFOLIO_BRICK_ID') || SYMBIOTIC_P2_CFG.BRICK_ID;
  try { return SpreadsheetApp.openById(propId); } catch (e) {}
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * ============================================================================
 * ETHERSCAN V2 LIVE BALANCES & DAY-1 FULL / INCREMENTAL HISTORY SYNC
 * ============================================================================
 */
function getEtherscanApiKey_() {
  const key = PropertiesService.getScriptProperties().getProperty(SYMBIOTIC_P2_CFG.API_KEY_PROP);
  if (!key || !String(key).trim()) {
    throw new Error('Missing ETHERSCAN_API_KEY in Apps Script Project Settings -> Script Properties.');
  }
  return String(key).trim();
}

function getConfiguredEthWallets_(ss) {
  const sh = ss.getSheetByName('⛓️ ETHERSCAN_ONCHAIN');
  if (!sh || sh.getLastRow() < 4) return [];
  const raw = sh.getRange(4, 2, sh.getLastRow() - 3, 1).getValues().flat();
  const seen = {};
  const wallets = [];
  raw.forEach(function (w) {
    const addr = String(w || '').trim();
    const lc = addr.toLowerCase();
    if (lc.indexOf('0x') === 0 && lc.length === 42 && !seen[lc]) {
      seen[lc] = true;
      wallets.push(addr);
    }
  });
  return wallets;
}

function syncEtherscanBalancesInWorkbook_(ss) {
  const sh = ss.getSheetByName('⛓️ ETHERSCAN_ONCHAIN');
  if (!sh || sh.getLastRow() < 4) return { synced: 0, skipped: 0 };
  const apiKey = getEtherscanApiKey_();
  const lr = sh.getLastRow();
  let synced = 0;
  let skipped = 0;

  for (let r = 4; r <= lr; r++) {
    const ticker = String(sh.getRange(r, 1).getValue() || '').trim().toUpperCase();
    const wallet = String(sh.getRange(r, 2).getValue() || '').trim();
    const contractAddr = String(sh.getRange(r, 3).getValue() || '').trim();
    const decRaw = Number(sh.getRange(r, 4).getValue());
    const decimals = (isFinite(decRaw) && decRaw >= 0) ? decRaw : 18;

    if (!ticker || wallet.indexOf('0x') !== 0) {
      skipped++;
      continue;
    }

    let rawUnits = null;
    if (ticker === 'ETH' && !contractAddr) {
      rawUnits = fetchEthBalanceWei_(wallet, apiKey);
    } else if (contractAddr.indexOf('0x') === 0) {
      rawUnits = fetchErc20BalanceRaw_(wallet, contractAddr, apiKey);
    } else {
      skipped++;
      continue;
    }

    if (rawUnits !== null) {
      const qty = Number(rawUnits) / Math.pow(10, decimals);
      if (isFinite(qty)) {
        sh.getRange(r, 5).setValue(qty);
        sh.getRange(r, 6).setValue('SYNCED');
        sh.getRange(r, 7).setValue(Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC');
        synced++;
      }
    } else {
      sh.getRange(r, 6).setValue('API_SKIP');
      skipped++;
    }
    Utilities.sleep(220);
  }
  return { synced: synced, skipped: skipped };
}

function syncEtherscanTransactions_(ss, fullFromDayOne) {
  const wallets = getConfiguredEthWallets_(ss);
  if (wallets.length === 0) {
    return { appended: 0, note: 'No 0x wallet address configured in ⛓️ ETHERSCAN_ONCHAIN Col B' };
  }

  const apiKey = getEtherscanApiKey_();
  const ledger = ss.getSheetByName('📒 UNIFIED_TRADE_LEDGER');
  if (!ledger) throw new Error('📒 UNIFIED_TRADE_LEDGER tab missing.');

  const existingIds = {};
  const lr = ledger.getLastRow();
  if (lr >= 4) {
    ledger.getRange(4, 12, lr - 3, 1).getValues().flat().forEach(function (id) {
      const s = String(id || '').trim();
      if (s) existingIds[s] = true;
    });
  }

  const props = PropertiesService.getScriptProperties();
  const newRows = [];

  wallets.forEach(function (wallet) {
    const wLower = wallet.toLowerCase();
    const propKey = 'ETHERSCAN_LAST_BLOCK_' + wLower;
    const savedBlock = Number(props.getProperty(propKey) || 0);
    const startBlock = fullFromDayOne ? 0 : (savedBlock > 0 ? savedBlock + 1 : 0);
    let maxBlockSeen = savedBlock;

    const normalTxs = fetchEtherscanTxList_(wallet, 'txlist', startBlock, apiKey);
    normalTxs.forEach(function (tx) {
      const bNum = Number(tx.blockNumber || 0);
      if (bNum > maxBlockSeen) maxBlockSeen = bNum;
      if (String(tx.isError || '0') !== '0') return;

      const valueEth = Number(tx.value || 0) / 1e18;
      const gasEth = (Number(tx.gasUsed || 0) * Number(tx.gasPrice || 0)) / 1e18;
      if (valueEth <= 0 && gasEth <= 0) return;

      const isIncoming = String(tx.to || '').toLowerCase() === wLower;
      const action = isIncoming ? 'BUY' : 'SELL';
      const txId = String(tx.hash || '') + '_ETH';
      if (existingIds[txId]) return;
      existingIds[txId] = true;

      const dt = Utilities.formatDate(new Date(Number(tx.timeStamp || 0) * 1000), 'UTC', 'yyyy-MM-dd HH:mm');
      newRows.push([
        dt, 'ETH', 'Crypto_Core', action, valueEth,
        0, isIncoming ? 0 : gasEth, 0, 'Ethereum On-Chain', 'LIQUID_3D', bNum, txId
      ]);
    });

    Utilities.sleep(220);

    const erc20Txs = fetchEtherscanTxList_(wallet, 'tokentx', startBlock, apiKey);
    erc20Txs.forEach(function (tx) {
      const bNum = Number(tx.blockNumber || 0);
      if (bNum > maxBlockSeen) maxBlockSeen = bNum;

      const sym = String(tx.tokenSymbol || '').trim().toUpperCase();
      const dec = Number(tx.tokenDecimal || 18);
      const qty = Number(tx.value || 0) / Math.pow(10, isFinite(dec) ? dec : 18);
      if (!sym || qty <= 0) return;

      const isIncoming = String(tx.to || '').toLowerCase() === wLower;
      const action = isIncoming ? 'BUY' : 'SELL';
      const assetClass = (sym === 'USDC' || sym === 'USDT' || sym === 'DAI') ? 'Cash' : 'Crypto_Alt';
      const liqTier = (assetClass === 'Cash') ? 'INSTANT_CASH' : 'LIQUID_3D';
      const txId = String(tx.hash || '') + '_' + sym + '_' + String(tx.logIndex || '0');
      if (existingIds[txId]) return;
      existingIds[txId] = true;

      const dt = Utilities.formatDate(new Date(Number(tx.timeStamp || 0) * 1000), 'UTC', 'yyyy-MM-dd HH:mm');
      newRows.push([
        dt, sym, assetClass, action, qty,
        0, 0, 0, 'Ethereum On-Chain', liqTier, bNum, txId
      ]);
    });

    if (maxBlockSeen > savedBlock) {
      props.setProperty(propKey, String(maxBlockSeen));
    }
    Utilities.sleep(220);
  });

  if (newRows.length > 0) {
    newRows.sort(function (a, b) { return Number(a[10]) - Number(b[10]); });
    const startRow = Math.max(4, ledger.getLastRow() + 1);
    ledger.getRange(startRow, 1, newRows.length, 12).setValues(newRows);
    ledger.getRange(startRow, 5, newRows.length, 1).setNumberFormat('#,##0.000000');
  }

  return { appended: newRows.length, mode: fullFromDayOne ? 'DAY_ONE_BLOCK_0' : 'INCREMENTAL' };
}

function fetchEthBalanceWei_(address, apiKey) {
  const url = SYMBIOTIC_P2_CFG.ETHERSCAN_V2_URL +
    '?chainid=' + SYMBIOTIC_P2_CFG.ETH_CHAIN_ID +
    '&module=account&action=balance&address=' + encodeURIComponent(address) +
    '&tag=latest&apikey=' + encodeURIComponent(apiKey);
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return null;
  const json = JSON.parse(resp.getContentText());
  return (json && json.status === '1') ? String(json.result) : null;
}

function fetchErc20BalanceRaw_(address, contractAddress, apiKey) {
  const url = SYMBIOTIC_P2_CFG.ETHERSCAN_V2_URL +
    '?chainid=' + SYMBIOTIC_P2_CFG.ETH_CHAIN_ID +
    '&module=account&action=tokenbalance&contractaddress=' + encodeURIComponent(contractAddress) +
    '&address=' + encodeURIComponent(address) +
    '&tag=latest&apikey=' + encodeURIComponent(apiKey);
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return null;
  const json = JSON.parse(resp.getContentText());
  return (json && json.status === '1') ? String(json.result) : null;
}

function fetchEtherscanTxList_(address, action, startBlock, apiKey) {
  const url = SYMBIOTIC_P2_CFG.ETHERSCAN_V2_URL +
    '?chainid=' + SYMBIOTIC_P2_CFG.ETH_CHAIN_ID +
    '&module=account&action=' + action +
    '&address=' + encodeURIComponent(address) +
    '&startblock=' + startBlock +
    '&endblock=99999999&page=1&offset=1000&sort=asc' +
    '&apikey=' + encodeURIComponent(apiKey);
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return [];
  const json = JSON.parse(resp.getContentText());
  return (json && json.status === '1' && Array.isArray(json.result)) ? json.result : [];
}

/**
 * ============================================================================
 * FALLBACK CRYPTO PRICE ENGINE (AMP, HEX, PLS, PLSX) & AUDIT
 * ============================================================================
 */
function refreshFallbackCryptoPricesInWorkbook_(ss) {
  const prices = fetchFallbackUsdMap_();
  const tabUpdates = {};

  SYMBIOTIC_P2_CFG.PRICE_TABS.forEach(function (tabName) {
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
      if (!SYMBIOTIC_P2_CFG.TOKENS[ticker]) continue;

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

  return { tabUpdates: tabUpdates, prices: prices };
}

function fetchFallbackUsdMap_() {
  const out = {};
  const cfg = SYMBIOTIC_P2_CFG.TOKENS;

  try {
    const ids = Object.keys(cfg).map(function (k) { return cfg[k].coingeckoId; }).join(',');
    const cgUrl = 'https://api.coingecko.com/api/v3/simple/price?ids=' + encodeURIComponent(ids) + '&vs_currencies=usd';
    const resp = UrlFetchApp.fetch(cgUrl, { muteHttpExceptions: true });
    if (resp.getResponseCode() === 200) {
      const json = JSON.parse(resp.getContentText());
      Object.keys(cfg).forEach(function (ticker) {
        const cgId = cfg[ticker].coingeckoId;
        const p = json[cgId] && Number(json[cgId].usd);
        if (p && isFinite(p) && p > 0) out[ticker] = p;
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
          if (p && isFinite(p) && p > 0) out[ticker] = p;
        }
      }
    } catch (e) {
      Logger.log('DexScreener fetch note (' + ticker + '): ' + e.message);
    }
  });

  return out;
}

function auditSymbioticPortfolio() {
  const ss = resolveTargetWorkbook_();
  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabCount: ss.getSheets().length,
    formulaErrors: scanSpreadsheetForErrors_(ss)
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
        if (sh.getName() === 'CONTEXT_IN' && r === 1 && c === 5) continue;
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
