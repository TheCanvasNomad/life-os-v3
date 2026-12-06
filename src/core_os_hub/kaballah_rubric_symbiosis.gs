/**
 * ============================================================================
 * LIFE OS v3.0 — KABALLAH TREE OF LIFE <-> RUBRIC GOVERNOR SYMBIOSIS (v2.3.0)
 * File: src/core_os_hub/kaballah_rubric_symbiosis.gs
 * Targets:
 *   - 🎛️ LifeOS_Rubric_Governor (ID_RUBRIC_GOVERNOR)
 *   - Kaballah Tree of Life OS Engine (ID_KABBALAH)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   1. Feeds RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET, RUBRIC_PRIORITY_QUEST,
 *      and SABOTEUR_HIJACK_RISK into Kabbalah's '📥 CONTEXT_IN' tab with
 *      blank-safe XLOOKUP formulas and zero circularity.
 *   2. Resolves P6_TRUE_WILL_ALIGNMENT_PCT (Row 11) and RESOLVED_LIVE_STATE
 *      (Row 12) dynamically without overwriting D12's 5-state trigger logic.
 *   3. Adds Section D (KAB_SYM_01..03 + KAB_SYMBIOSIS_NET) into Rubric
 *      Governor's ⚡ RULES_&_SYNERGY_ENGINE using strictly non-circular
 *      '📡 HUB_SIGNAL_INGEST'!$A$3:$A$333 lookups and wires F34 into NET_MULT.
 * ============================================================================
 */

const KAB_SYM_CFG = Object.freeze({
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  KAB_ID: '19yYbAFijH5LH_PnQOQhpBNiYbmBbzqhSxZJEd4-tPw0',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  KAB_CTX_TAB: '📥 CONTEXT_IN',
  GOV_HUB_TAB: '📡 HUB_SIGNAL_INGEST',
  GOV_RULES_TAB: '⚡ RULES_&_SYNERGY_ENGINE',
  GOV_HUD_TAB: '🎛️ RUBRIC_COMMAND_HUD',
  COLORS: {
    DARK: '#0F172A',
    CARD: '#1E293B',
    VIOLET: '#8B5CF6',
    TINT_VIOLET: '#F5F3FF'
  }
});

/**
 * Synchronizes bidirectional symbiosis between Kaballah Tree of Life OS Engine
 * and 🎛️ LifeOS_Rubric_Governor.
 *
 * @return {{status: string, governorUrl: string, kaballahUrl: string}}
 */
function syncKaballahAndRubricSymbiosis() {
  const govSs = SpreadsheetApp.openById(KAB_SYM_CFG.GOV_ID);
  const kabSs = SpreadsheetApp.openById(KAB_SYM_CFG.KAB_ID);

  // 1. Wire Rubric & Hub signals into Kabbalah '📥 CONTEXT_IN'
  const ctxSh = kabSs.getSheetByName(KAB_SYM_CFG.KAB_CTX_TAB);
  if (ctxSh) {
    const existing = ctxSh.getRange(2, 1, Math.max(1, ctxSh.getLastRow() - 1), 1).getValues().flat();
    const hubId = KAB_SYM_CFG.HUB_ID;

    // Resolve P6_TRUE_WILL_ALIGNMENT_PCT (Row 11)
    const idxTrueWill = existing.indexOf('P6_TRUE_WILL_ALIGNMENT_PCT');
    if (idxTrueWill !== -1) {
      const r = idxTrueWill + 2;
      ctxSh.getRange(r, 2, 1, 3).setValues([[
        '=IFERROR(ROUND(AVERAGE(B13,B14),1),"")',
        '=IF(NOT(ISNUMBER(B' + r + ')),"AWAITING_DATA","SYNCED")',
        '=IF(NOT(ISNUMBER(B' + r + ')),"","Construct_Aligned")'
      ]]);
    }

    // Resolve RESOLVED_LIVE_STATE Col B (Row 12) while preserving D12 trigger
    const idxResolved = existing.indexOf('RESOLVED_LIVE_STATE');
    if (idxResolved !== -1) {
      const r = idxResolved + 2;
      ctxSh.getRange(r, 2, 1, 2).setValues([[
        '=IFERROR(LET(v_p,XLOOKUP("RUBRIC_PRIORITY_QUEST",$A$2:$A$25,$B$2:$B$25,""),IF(OR(ISBLANK(v_p),v_p=""),"Shadow_Trigger",v_p)),"Shadow_Trigger")',
        'RESOLVED'
      ]]);
    }

    const specs = [
      ['RUBRIC_MASTER_SCORE', 'F', function (r) { return '=IF(NOT(ISNUMBER(B' + r + ')),"",IF(B' + r + '>=75,"Flow_State",IF(B' + r + '<50,"Shadow_Trigger","Baseline")))'; }],
      ['RUBRIC_MULTIPLIER_NET', 'E', function (r) { return '=IF(NOT(ISNUMBER(B' + r + ')),"",IF(B' + r + '>=1.2,"High_Energy",IF(B' + r + '<0.95,"Shadow_Trigger","Baseline")))'; }],
      ['RUBRIC_PRIORITY_QUEST', 'E', function (r) { return '=IF(OR(ISBLANK(B' + r + '),B' + r + '=""),"","Shadow_Trigger")'; }],
      ['SABOTEUR_HIJACK_RISK', 'F', function (r) { return '=IF(NOT(ISNUMBER(B' + r + ')),"",IF(B' + r + '>=60,"Shadow_Trigger","Baseline"))'; }]
    ];

    let nextR = ctxSh.getLastRow() + 1;
    specs.forEach(function (item) {
      const key = item[0];
      const col = item[1];
      const r = existing.indexOf(key) !== -1 ? (existing.indexOf(key) + 2) : nextR++;
      const valFormula = col === 'F'
        ? '=IF(ISBLANK($A' + r + '),"",IFERROR(LET(v_x,XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$350"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$F$2:$F$350"),""),IF(OR(ISBLANK(v_x),v_x=""),"",IF(ISNUMBER(v_x),ROUND(v_x,1),IFERROR(ROUND(VALUE(v_x),1),"")))),""))'
        : '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$350"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$E$2:$E$350"),""),""))';
      ctxSh.getRange(r, 1, 1, 5).setValues([[
        key,
        valFormula,
        '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$350"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$J$2:$J$350"),"LIVE"),"LIVE"))',
        item[2](r),
        '=$E$2'
      ]]);
    });
  }

  // 2. Add Section D (Rows 30..34) into Rubric Governor ⚡ RULES_&_SYNERGY_ENGINE
  const rulesSh = govSs.getSheetByName(KAB_SYM_CFG.GOV_RULES_TAB);
  const hudSh = govSs.getSheetByName(KAB_SYM_CFG.GOV_HUD_TAB);
  const hubRef = "'" + KAB_SYM_CFG.GOV_HUB_TAB + "'";
  const rulesRef = "'" + KAB_SYM_CFG.GOV_RULES_TAB + "'";

  if (rulesSh) {
    rulesSh.getRange(30, 1, 1, 6).setValues([[
      'Kabbalah_Symbiosis_Vector', 'Hub_Signal_Key', 'Live_Norm', 'Rule_Check', 'Status', 'Applied_Mod'
    ]]).setBackground(KAB_SYM_CFG.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

    const kabVectors = [
      ['KAB_SYM_01: Tree of Life Pillar Symmetry (>= 80)', 'KAB_PILLAR_EQUILIBRIUM', '>=80', 0.08, function (r) { return 'C' + r + '>=80'; }],
      ['KAB_SYM_02: Lurianic Grounding Deficit (< 65)', 'KAB_GROUNDING_INDEX', '<65', -0.08, function (r) { return 'C' + r + '<65'; }],
      ['KAB_SYM_03: 32 Paths Conduit Flow (>= 70)', 'KAB_32_PATHS_FLOW', '>=70', 0.05, function (r) { return 'C' + r + '>=70'; }]
    ];

    const rows = kabVectors.map(function (v, i) {
      const r = 31 + i;
      return [
        v[0], v[1],
        '=IF(ISERROR(' + hubRef + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(B' + r + ',' + hubRef + '!$A$3:$A$333,' + hubRef + '!$F$3:$F$333,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
        v[2],
        '=IF(NOT(ISNUMBER(C' + r + ')),"AWAITING_SIGNAL",IF(' + v[4](r) + ',"ACTIVE","STANDBY"))',
        '=IF(E' + r + '="ACTIVE",' + v[3] + ',0)'
      ];
    });
    rulesSh.getRange(31, 1, rows.length, 6).setValues(rows);

    rulesSh.getRange(34, 1, 1, 6).setValues([[
      'KAB_SYMBIOSIS_NET', 'PILLAR SYMMETRY + GROUNDING + 32 PATHS',
      '=IF(E32="ACTIVE","GROUNDING_DEFICIT","TREE_GROUNDED")', 'Grounding >= 65',
      '=IF(F34>0,"🟢 TREE SYNERGY",IF(F34<0,"⚠️ SHEVIRAT DRAG","⚖️ EQUILIBRIUM"))',
      '=ROUND(SUM(F31:F33),3)'
    ]]).setBackground(KAB_SYM_CFG.COLORS.TINT_VIOLET).setFontWeight('bold');

    rulesSh.getRange('D14:H14').setValues([[
      'ALL_RULES + PYRAMID + MASLOW + KABBALAH',
      '=SUM(H4:H13)+H15+SUM(F26:F27)+F34',
      '=COUNTIF(G4:G13,"ACTIVE")+IF(G15="ACTIVE",1,0)+COUNTIF(E26:E27,"ACTIVE")+COUNTIF(E31:E33,"ACTIVE")',
      '=IF(H14>=1.20,"🔥 HIGH SYNERGY",IF(H14<0.95,"⚠️ DEBUFF DRAG","⚖️ BALANCED"))',
      '=ROUND(MIN(2.50,MAX(0.25,1+SUM(H4:H13)+H15+SUM(F26:F27)+F34)),3)'
    ]]);
  }

  if (hudSh) {
    hudSh.getRange('G4:H4').setFormulas([[
      '=COUNTIF(' + rulesRef + '!G4:G8,"ACTIVE")+IF(' + rulesRef + '!G15="ACTIVE",1,0)+COUNTIF(' + rulesRef + '!E26:E27,"ACTIVE")+IF(' + rulesRef + '!E31="ACTIVE",1,0)+IF(' + rulesRef + '!E33="ACTIVE",1,0)',
      '=COUNTIF(' + rulesRef + '!G9:G13,"ACTIVE")+IF(' + rulesRef + '!E32="ACTIVE",1,0)'
    ]]);
  }

  return {
    status: 'KABALLAH_RUBRIC_SYMBIOSIS_SYNCED',
    governorUrl: govSs.getUrl(),
    kaballahUrl: kabSs.getUrl()
  };
}
