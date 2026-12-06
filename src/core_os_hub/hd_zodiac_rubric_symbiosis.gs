/**
 * ============================================================================
 * LIFE OS v3.0 — HUMAN DESIGN OS & ZODIAC OS <-> RUBRIC GOVERNOR SYMBIOSIS (v2.4.0)
 * File: src/core_os_hub/hd_zodiac_rubric_symbiosis.gs
 * Targets:
 *   - 🎛️ LifeOS_Rubric_Governor (ID_RUBRIC_GOVERNOR)
 *   - Human Design OS (ID_HD)
 *   - Zodiac OS (ID_ZODIAC)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   1. Feeds RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET, RUBRIC_PRIORITY_QUEST,
 *      and SABOTEUR_HIJACK_RISK into each workbook's native 6-column CONTEXT_IN
 *      schema (preserving existing AUTHORIZED IMPORTRANGE triggers & zero errors).
 *   2. Adds Section E (HD_SYM_01, ZOD_SYM_01, ZOD_SYM_02 + HD_ZODIAC_SYMBIOSIS_NET)
 *      to ⚡ RULES_&_SYNERGY_ENGINE (Rows 36..40) using non-circular
 *      '📡 HUB_SIGNAL_INGEST'!$A$3:$A$333 lookups.
 *   3. Wires ONLY the non-overlapping additive ZOD_SYM_01 bonus (F38) into
 *      NET_MULT Row 14 & HUD!G4 (zero double-counting with SYN_01 or DBFx_03).
 * ============================================================================
 */

const HD_ZOD_SYM_CFG = Object.freeze({
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  HD_ID: '1yTiVyqmpz5FeZJSuN6_fmMfQZWq4HMcNCIKELBz8wp0',
  ZOD_ID: '1wQcAdR6ZxETOA1_nUmq1XYvPb9WvgSzmwcA4M0StH9M',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  GOV_HUB_TAB: '📡 HUB_SIGNAL_INGEST',
  GOV_RULES_TAB: '⚡ RULES_&_SYNERGY_ENGINE',
  GOV_HUD_TAB: '🎛️ RUBRIC_COMMAND_HUD',
  COLORS: {
    CARD: '#1E293B',
    TINT_BLUE: '#EFF6FF'
  }
});

/**
 * Synchronizes bidirectional symbiosis across Human Design OS, Zodiac OS,
 * and 🎛️ LifeOS_Rubric_Governor.
 *
 * @return {{status: string, governorUrl: string, hdUrl: string, zodiacUrl: string}}
 */
function syncHdAndZodiacRubricSymbiosis() {
  const govSs = SpreadsheetApp.openById(HD_ZOD_SYM_CFG.GOV_ID);
  const hdSs = SpreadsheetApp.openById(HD_ZOD_SYM_CFG.HD_ID);
  const zodSs = SpreadsheetApp.openById(HD_ZOD_SYM_CFG.ZOD_ID);

  wireHumanDesignContextIn_(hdSs);
  wireZodiacContextIn_(zodSs);
  wireGovernorSectionE_(govSs);

  return {
    status: 'HD_ZODIAC_RUBRIC_SYMBIOSIS_SYNCED',
    governorUrl: govSs.getUrl(),
    hdUrl: hdSs.getUrl(),
    zodiacUrl: zodSs.getUrl()
  };
}

function wireHumanDesignContextIn_(hdSs) {
  const ctxSh = hdSs.getSheetByName('CONTEXT_IN');
  if (!ctxSh) return;
  const existing = ctxSh.getRange(2, 1, Math.max(1, ctxSh.getLastRow() - 1), 1).getValues().flat();
  const hubId = HD_ZOD_SYM_CFG.HUB_ID;
  const specs = [
    ['RUBRIC_MASTER_SCORE', 'F', function (r) { return '=IF(NOT(ISNUMBER(B' + r + ')),"Baseline",IF(B' + r + '>=75,"Flow_State",IF(B' + r + '<50,"Shadow_Trigger","Baseline")))'; }],
    ['RUBRIC_MULTIPLIER_NET', 'E', function (r) { return '=IF(NOT(ISNUMBER(B' + r + ')),"Baseline",IF(B' + r + '>=1.2,"High_Energy",IF(B' + r + '<0.95,"Shadow_Trigger","Baseline")))'; }],
    ['RUBRIC_PRIORITY_QUEST', 'E', function (r) { return '=IF(OR(ISBLANK(B' + r + '),B' + r + '=""),"Baseline","Shadow_Trigger")'; }],
    ['SABOTEUR_HIJACK_RISK', 'F', function (r) { return '=IF(NOT(ISNUMBER(B' + r + ')),"Baseline",IF(B' + r + '>=60,"Shadow_Trigger","Baseline"))'; }]
  ];

  let nextR = ctxSh.getLastRow() + 1;
  specs.forEach(function (item) {
    const key = item[0];
    const col = item[1];
    const r = existing.indexOf(key) !== -1 ? (existing.indexOf(key) + 2) : nextR++;
    const valExpr = col === 'F'
      ? '=IF(ISBLANK($A' + r + '),"",IFERROR(LET(v_s,XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$F$2:$F$360"),""),IF(OR(ISBLANK(v_s),v_s=""),"",IF(ISNUMBER(v_s),ROUND(v_s,1),IFERROR(ROUND(VALUE(v_s),1),"")))),""))'
      : '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$E$2:$E$360"),""),""))';
    ctxSh.getRange(r, 1, 1, 6).setValues([[
      key,
      valExpr,
      '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$G$2:$G$360"),""),""))',
      item[2](r),
      '=IF($E$2="AUTHORIZED","AUTHORIZED","AWAITING_AUTH")',
      '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$J$2:$J$360"),"LIVE"),"LIVE"))'
    ]]);
  });
}

function wireZodiacContextIn_(zodSs) {
  const ctxSh = zodSs.getSheetByName('CONTEXT_IN');
  if (!ctxSh) return;
  const existing = ctxSh.getRange(2, 1, Math.max(1, ctxSh.getLastRow() - 1), 1).getValues().flat();
  const hubId = HD_ZOD_SYM_CFG.HUB_ID;
  const keys = ['RUBRIC_MASTER_SCORE', 'RUBRIC_MULTIPLIER_NET', 'RUBRIC_PRIORITY_QUEST', 'SABOTEUR_HIJACK_RISK'];

  let nextR = ctxSh.getLastRow() + 1;
  keys.forEach(function (key) {
    const r = existing.indexOf(key) !== -1 ? (existing.indexOf(key) + 2) : nextR++;
    ctxSh.getRange(r, 1, 1, 6).setValues([[
      key,
      '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$E$2:$E$360"),""),""))',
      '=IF(ISBLANK($A' + r + '),"",IFERROR(LET(v_n,XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$F$2:$F$360"),""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
      '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$G$2:$G$360"),"UNLOGGED"),"AWAITING_AUTH"))',
      '=IF(ISBLANK($A' + r + '),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$360"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$J$2:$J$360"),"STALE"),"AWAITING_AUTH"))',
      '=IF($F$2="AUTHORIZED","AUTHORIZED","AWAITING_AUTH")'
    ]]);
  });
}

function wireGovernorSectionE_(govSs) {
  const rulesSh = govSs.getSheetByName(HD_ZOD_SYM_CFG.GOV_RULES_TAB);
  const hudSh = govSs.getSheetByName(HD_ZOD_SYM_CFG.GOV_HUD_TAB);
  const hubRef = "'" + HD_ZOD_SYM_CFG.GOV_HUB_TAB + "'";
  const rulesRef = "'" + HD_ZOD_SYM_CFG.GOV_RULES_TAB + "'";

  if (rulesSh) {
    rulesSh.getRange(36, 1, 1, 6).setValues([[
      'HD_Zodiac_Symbiosis_Vector', 'Hub_Signal_Key', 'Live_Norm', 'Rule_Check', 'Status', 'Applied_Mod'
    ]]).setBackground(HD_ZOD_SYM_CFG.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

    const vectors = [
      ['HD_SYM_01: HD Strategy Coherence (>= 80)', 'HD_STRATEGY_COHERENCE', 'F', '>=80', 'C37>=80', 0.10],
      ['ZOD_SYM_01: Zodiac Alignment (>= 80)', 'ZODIAC_ALIGNMENT', 'F', '>=80', 'C38>=80', 0.05],
      ['ZOD_SYM_02: Zodiac WIP Ceiling Breach (> 2)', 'ZODIAC_WIP_COUNT', 'E', '>2', 'C39>2', -0.15]
    ];

    const rows = vectors.map(function (v, i) {
      const r = 37 + i;
      const colRef = v[2] === 'E' ? '$E$3:$E$333' : '$F$3:$F$333';
      return [
        v[0], v[1],
        '=IF(ISERROR(' + hubRef + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(B' + r + ',' + hubRef + '!$A$3:$A$333,' + hubRef + '!' + colRef + ',""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
        v[3],
        '=IF(NOT(ISNUMBER(C' + r + ')),"AWAITING_SIGNAL",IF(' + v[4] + ',"ACTIVE","STANDBY"))',
        '=IF(E' + r + '="ACTIVE",' + v[5] + ',0)'
      ];
    });
    rulesSh.getRange(37, 1, rows.length, 6).setValues(rows);

    rulesSh.getRange(40, 1, 1, 6).setValues([[
      'HD_ZODIAC_SYMBIOSIS_NET', 'HD COHERENCE + ZODIAC ALIGNMENT + WIP',
      '=IF(E39="ACTIVE","WIP_BREACH",IF(E37="ACTIVE","SPLENIC_ALIGNED","CALIBRATING"))', 'WIP <= 2',
      '=IF(F40>0,"🟢 COSMIC FLOW",IF(F40<0,"⚠️ WIP DRAG","⚖️ NEUTRAL"))',
      '=ROUND(SUM(F37:F39),3)'
    ]]).setBackground(HD_ZOD_SYM_CFG.COLORS.TINT_BLUE).setFontWeight('bold');

    // Wire ONLY non-overlapping additive ZOD_SYM_01 (F38) into NET_MULT Row 14
    rulesSh.getRange('D14:H14').setValues([[
      'ALL_RULES + PYRAMID + MASLOW + KAB + HD/ZOD',
      '=SUM(H4:H13)+H15+SUM(F26:F27)+F34+F38',
      '=COUNTIF(G4:G13,"ACTIVE")+IF(G15="ACTIVE",1,0)+COUNTIF(E26:E27,"ACTIVE")+COUNTIF(E31:E33,"ACTIVE")+IF(E38="ACTIVE",1,0)',
      '=IF(H14>=1.20,"🔥 HIGH SYNERGY",IF(H14<0.95,"⚠️ DEBUFF DRAG","⚖️ BALANCED"))',
      '=ROUND(MIN(2.50,MAX(0.25,1+SUM(H4:H13)+H15+SUM(F26:F27)+F34+F38)),3)'
    ]]);
  }

  if (hudSh) {
    hudSh.getRange('G4').setFormula(
      '=COUNTIF(' + rulesRef + '!G4:G8,"ACTIVE")+IF(' + rulesRef + '!G15="ACTIVE",1,0)+COUNTIF(' + rulesRef + '!E26:E27,"ACTIVE")+IF(' + rulesRef + '!E31="ACTIVE",1,0)+IF(' + rulesRef + '!E33="ACTIVE",1,0)+IF(' + rulesRef + '!E38="ACTIVE",1,0)'
    );
  }
}
