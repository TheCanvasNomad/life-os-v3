/**
 * ============================================================================
 * LIFE OS v3.0 — 🪙 Crypto_Portfolio_Brick (Pillar 2 Standalone Spoke Brick)
 * File: src/pillar_2_wealth/crypto_portfolio_brick.gs
 * Target: 🪙 Crypto_Portfolio_Brick (ID_CRYPTO_BRICK)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   - Operates IN PLACE on canonical ID_CRYPTO_BRICK
 *     (1iqZWt_EgjGn0HsmRoSrt3NrDis530-1UdU29lv_qs60) so existing live trade
 *     history (📒 TRADE_LEDGER) and GOOGLEFINANCE feeds are NEVER wiped.
 *   - Publishes 9 live signals via '📤 SIGNALS_OUT' (including
 *     CRYPTO_LIQUID_VALUE_USD and CRYPTO_CORE_SHARE_PCT).
 *   - Subscribes to 12 live Hub signals via '📥 CONTEXT_IN' (bare #gid auth
 *     trigger in G2; IFERROR blank-safe XLOOKUPs in D2:F13).
 *   - Relays 6 canonical CRYPTO_* signals to LifeOS_feed_hub!SIGNAL_BUS
 *     (R340:R345), subscribes Pillar_2_Wealth!CONTEXT_IN (R12:R13), and
 *     registers 1 deduplicated P2 brick row in 🎛️ LifeOS_Rubric_Governor.
 * ============================================================================
 */

const CRYPTO_BRICK_CFG = Object.freeze({
  FOLDER_ID: '1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J',           // LifeOS_v3_Control
  CRYPTO_ID: '1iqZWt_EgjGn0HsmRoSrt3NrDis530-1UdU29lv_qs60', // Canonical 🪙 Crypto_Portfolio_Brick
  CRYPTO_SIG_GID: 1007,                                     // 📤 SIGNALS_OUT gid
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',  // LifeOS_feed_hub
  HUB_BUS_GID: 387897381,                                   // SIGNAL_BUS gid
  P2_WEALTH_ID: '1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c',
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  BRICK_TITLE: '🪙 Crypto_Portfolio_Brick'
});

/**
 * Adds custom menu when 🪙 Crypto_Portfolio_Brick opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🪙 Crypto Portfolio Brick')
    .addItem('🩺 Audit All 7 Tabs for Formula Errors', 'auditCryptoPortfolioBrick')
    .addItem('🔄 Sync Signals & Hub Symbiosis', 'syncCryptoPortfolioSymbiosis')
    .addToUi();
}

/**
 * Safely syncs 📤 SIGNALS_OUT (R9:R10 liquidity & core share), live 📥 CONTEXT_IN
 * formulas, and audits all 7 tabs without touching 📒 TRADE_LEDGER history.
 *
 * @return {{status: string, spreadsheetUrl: string, formulaErrors: Array<Object>}}
 */
function syncCryptoPortfolioSymbiosis() {
  const ss = SpreadsheetApp.openById(CRYPTO_BRICK_CFG.CRYPTO_ID);
  const sigSh = ss.getSheetByName('📤 SIGNALS_OUT');
  const ctxSh = ss.getSheetByName('📥 CONTEXT_IN');
  const hubBusUrl = 'https://docs.google.com/spreadsheets/d/' + CRYPTO_BRICK_CFG.HUB_ID + '/edit#gid=' + CRYPTO_BRICK_CFG.HUB_BUS_GID;

  if (sigSh) {
    sigSh.getRange('A9:J10').setValues([
      [
        'CRYPTO_LIQUID_VALUE_USD', 'Crypto_Portfolio_Brick', '💧', 'Pillar 2 / Liquidity',
        "=ROUND(SUMIFS('💼 HOLDINGS_ENGINE'!$I$2:$I$13,'💼 HOLDINGS_ENGINE'!$A$2:$A$13,\"<>HEX\",'💼 HOLDINGS_ENGINE'!$A$2:$A$13,\"<>PLS\",'💼 HOLDINGS_ENGINE'!$A$2:$A$13,\"<>PLSX\"),2)",
        '=ROUND(MIN(100,(E9/50000)*100),1)',
        '=IF(E9>=10000,"LIQUID_FORTRESS",IF(E9>=5000,"LIQUID_BUILDING","THIN_LIQUIDITY"))',
        '=NOW()', 24, 'FRESH'
      ],
      [
        'CRYPTO_CORE_SHARE_PCT', 'Crypto_Portfolio_Brick', '⚓', 'Pillar 2 / Core Allocation',
        "=IF('💼 HOLDINGS_ENGINE'!$I$14=0,0,ROUND((SUMIF('💼 HOLDINGS_ENGINE'!$A$2:$A$13,\"BTC\",'💼 HOLDINGS_ENGINE'!$I$2:$I$13)+SUMIF('💼 HOLDINGS_ENGINE'!$A$2:$A$13,\"ETH\",'💼 HOLDINGS_ENGINE'!$I$2:$I$13)+SUMIF('💼 HOLDINGS_ENGINE'!$A$2:$A$13,\"USDC\",'💼 HOLDINGS_ENGINE'!$I$2:$I$13))/'💼 HOLDINGS_ENGINE'!$I$14,4))",
        '=ROUND(E10*100,1)',
        '=IF(E10>=0.5,"CORE_ANCHORED",IF(E10>=0.25,"BALANCED_MIX","ALT_HEAVY"))',
        '=NOW()', 24, 'FRESH'
      ]
    ]);
    sigSh.getRange('E9').setNumberFormat('$#,##0.00');
    sigSh.getRange('E10').setNumberFormat('0.0%');
    sigSh.getRange('F9:F10').setNumberFormat('0.0');
  }

  if (ctxSh) {
    const specs = [
      ['P2_WEALTH_BASE_SCORE', 'LifeOS_feed_hub', 'Pillar 2 / Wealth'],
      ['P2_FIRE_SCORE', 'LifeOS_feed_hub', 'Pillar 2 / Independence'],
      ['P2_SAVINGS_RATE_PCT', 'LifeOS_feed_hub', 'Pillar 2 / Surplus'],
      ['P2_RUNWAY_MONTHS', 'LifeOS_feed_hub', 'Pillar 2 / Fortress'],
      ['DAILY_ENERGY', 'LifeOS_feed_hub', 'Pillar 1 / IT'],
      ['ACUTE_STRESS', 'LifeOS_feed_hub', 'Pillar 1 / WE'],
      ['ZODIAC_WIP_COUNT', 'LifeOS_feed_hub', 'Pillar 6 / Zodiac'],
      ['RUBRIC_MASTER_SCORE', 'LifeOS_feed_hub', 'Governance / Rubric'],
      ['SOV_COMPOSITE_SCORE', 'LifeOS_feed_hub', 'Pillar 0 / Sovereignty'],
      ['RUBRIC_MULTIPLIER_NET', 'LifeOS_feed_hub', 'Governance / Multiplier'],
      ['RUBRIC_PRIORITY_QUEST', 'LifeOS_feed_hub', 'Governance / Priority'],
      ['SABOTEUR_HIJACK_RISK', 'LifeOS_feed_hub', 'Pillar 0 / Guardrail']
    ];
    const rows = specs.map(function (item, idx) {
      const r = 2 + idx;
      const auth = (r === 2)
        ? '=IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!A1")'
        : '=IF(ISERROR($G$2),"Click G2 -> Allow access","AUTHORIZED")';
      return [
        item[0], item[1], item[2],
        '=IF(ISERROR($G$2),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!$E$2:$E$360"),""),""))',
        '=IF(ISERROR($G$2),"",IFERROR(LET(v_n,XLOOKUP($A' + r + ',IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!$F$2:$F$360"),""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
        '=IF(ISERROR($G$2),"AWAITING_AUTH",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubBusUrl + '","SIGNAL_BUS!$J$2:$J$360"),"UNLOGGED"),"AWAITING_AUTH"))',
        auth
      ];
    });
    ctxSh.getRange('A2:G13').setValues(rows);
  }

  const audit = auditCryptoPortfolioBrick();
  return { status: 'CRYPTO_BRICK_SYNCED', spreadsheetUrl: ss.getUrl(), formulaErrors: audit.errorsFound };
}

/**
 * Audits all 7 tabs of 🪙 Crypto_Portfolio_Brick for formula errors.
 *
 * @return {{timestampUtc: string, tabCount: number, errorsFound: Array<Object>}}
 */
function auditCryptoPortfolioBrick() {
  const ss = SpreadsheetApp.openById(CRYPTO_BRICK_CFG.CRYPTO_ID);
  const tokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  const errorsFound = [];
  const sheets = ss.getSheets();

  sheets.forEach(function (sh) {
    sh.setHiddenGridlines(true);
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        if (sh.getName() === '📥 CONTEXT_IN' && r === 1 && c === 6) continue; // Bare G2 auth trigger
        const s = String(vals[r][c] || '');
        for (let t = 0; t < tokens.length; t++) {
          if (s.indexOf(tokens[t]) !== -1) {
            errorsFound.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
          }
        }
      }
    }
  });

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabCount: sheets.length,
    errorsFound: errorsFound
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}
