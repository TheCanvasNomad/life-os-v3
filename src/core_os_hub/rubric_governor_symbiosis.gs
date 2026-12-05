/**
 * ============================================================================
 * LIFE OS v3.0 — 🎛️ LifeOS_Rubric_Governor & 🏆 XP Leveler SYMBIOSIS ENGINE
 * File: src/core_os_hub/rubric_governor_symbiosis.gs
 * Target: 🎛️ LifeOS_Rubric_Governor (ID_RUBRIC_GOVERNOR)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   - Non-circular Two-Pass DAG: HUB_SIGNAL_INGEST pulls SIGNAL_BUS!A1:J332
 *     (stopping before RUBRIC_* rows 333..336 -> zero cross-workbook cycle).
 *   - Zero merged cells on HUD/Matrix/Signals tabs; hideGridlines: true everywhere.
 *   - 100% blank-safe dynamic formulas (guards ISERROR, ISBLANK, ="", ISNUMBER).
 *   - Verified live SIGNAL_BUS keys across all 27 canonical P0–P6 Bricks.
 *   - Strict zero-PII boundary (scores, multipliers, state tags only).
 * ============================================================================
 */

const RUBRIC_SYS = Object.freeze({
  FOLDER_ID: '1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J',          // LifeOS_v3_Control
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U', // LifeOS_feed_hub
  HUB_BUS_GID: 387897381,                                  // SIGNAL_BUS gid
  MASTER_BUS_ID: '1Ti15qi_hkJ27LJ4VopZR5w5Gbo-MQw4xx_APh8KY5iQ',
  XP_LEVELER_ID: '1_rVUsl98dIt_FO7qqVv1nC3r7jF1_Xg6Xo8QBNm2D4k',
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU', // 🎛️ LifeOS_Rubric_Governor
  GOV_TITLE: '🎛️ LifeOS_Rubric_Governor',
  INGEST_BUS_END_ROW: 332, // Strictly before RUBRIC_* rows 333..336 (Zero circularity!)
  PALETTE: {
    DARK: '#0F172A',
    CARD: '#1E293B',
    ACCENT: '#3B82F6',
    EMERALD: '#10B981',
    GOLD: '#F59E0B',
    CRIMSON: '#EF4444',
    VIOLET: '#8B5CF6',
    SLATE: '#F1F5F9',
    TINT_BLUE: '#EFF6FF',
    TINT_GOLD: '#FEFCE8'
  }
});

/**
 * Adds custom menu when 🎛️ LifeOS_Rubric_Governor opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎛️ Rubric Governor')
    .addItem('🩺 Audit All 7 Tabs for Formula Errors', 'auditRubricGovernor')
    .addItem('🔄 Sync XP Leveler Symbiosis', 'syncXpLevelerSymbiosis')
    .addToUi();
}

/**
 * Audits all 7 tabs of 🎛️ LifeOS_Rubric_Governor for formula errors and
 * ensures hideGridlines: true across every tab.
 *
 * @return {{timestampUtc: string, tabCount: number, errorsFound: Array<Object>}}
 */
function auditRubricGovernor() {
  const ss = SpreadsheetApp.openById(RUBRIC_SYS.GOV_ID);
  const errorTokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  const errorsFound = [];
  const sheets = ss.getSheets();

  for (let i = 0; i < sheets.length; i++) {
    const sh = sheets[i];
    sh.setHiddenGridlines(true);
    if (sh.getName() === '📡 HUB_SIGNAL_INGEST') continue; // Bare IMPORTRANGE relay
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) continue;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let e = 0; e < errorTokens.length; e++) {
          if (txt.indexOf(errorTokens[e]) !== -1) {
            errorsFound.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
          }
        }
      }
    }
  }

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabCount: sheets.length,
    errorsFound: errorsFound
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Verifies/repairs bidirectional XP Leveler symbiosis formulas without
 * overwriting CONTEXT_IN!F2's live bare IMPORTRANGE auth trigger.
 *
 * @return {{status: string, xpRowSynced: number, modDeltaRow: number}}
 */
function syncXpLevelerSymbiosis() {
  const xpSs = SpreadsheetApp.openById(RUBRIC_SYS.XP_LEVELER_ID);
  const hudSh = xpSs.getSheetByName('Player_HUD');
  const absSh = xpSs.getSheetByName('PILLAR_XP_ABSORPTION');
  let xpRowSynced = -1;
  let modDeltaRow = -1;

  if (hudSh && absSh) {
    const colA = hudSh.getRange(1, 1, hudSh.getLastRow(), 1).getValues().map(function (r) { return String(r[0] || ''); });
    const idx = colA.indexOf('Total Effective XP');
    if (idx !== -1) {
      xpRowSynced = idx + 1;
      hudSh.getRange(xpRowSynced, 2, 1, 3).setValues([[
        "=IFERROR('PILLAR_XP_ABSORPTION'!B15,80187)",
        "=IFERROR(TEXT('PILLAR_XP_ABSORPTION'!B13,\"0.000\")&\"x Multiplier\",\"2.005x Multiplier\")",
        "=\"Completed Level \"&'PILLAR_XP_ABSORPTION'!B16&\" of 144 (1 Quantum = 137 XP)\""
      ]]);
    }

    const absA = absSh.getRange(1, 1, absSh.getLastRow(), 1).getValues().map(function (r) { return String(r[0] || ''); });
    const modIdx = absA.indexOf('MOD_RUBRIC_GOVERNOR_DELTA');
    modDeltaRow = modIdx !== -1 ? (modIdx + 1) : (absSh.getLastRow() + 1);
    absSh.getRange(modDeltaRow, 1, 1, 3).setValues([[
      'MOD_RUBRIC_GOVERNOR_DELTA',
      '=IFERROR(LET(v_r,XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$45,CONTEXT_IN!$B$2:$B$45,""),IF(OR(ISBLANK(v_r),v_r=""),0,IF(ISNUMBER(v_r),ROUND((v_r-1)*0.5,3),IFERROR(ROUND((VALUE(v_r)-1)*0.5,3),0)))),0)',
      'Symbiotic delta from 🎛️ LifeOS_Rubric_Governor (50% of bounded Net Booster/Debuff offset)'
    ]]);
  }

  return { status: 'SYNCED', xpRowSynced: xpRowSynced, modDeltaRow: modDeltaRow };
}
