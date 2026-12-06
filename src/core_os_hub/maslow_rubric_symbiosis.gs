/**
 * ============================================================================
 * LIFE OS v3.0 — MASLOW <-> RUBRIC GOVERNOR SYMBIOSIS UPGRADE (v2.2.0)
 * File: src/core_os_hub/maslow_rubric_symbiosis.gs
 * Target: 🎛️ LifeOS_Rubric_Governor (ID_RUBRIC_GOVERNOR)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   - Non-circular Two-Pass DAG: reads HUB_SIGNAL_INGEST!A3:J333 only.
 *   - Exact threshold parsing (<65 for D-Wave, >=65 for Reciprocity, >=50 for
 *     Freshness) with ISNUMBER blank-safety guards.
 *   - Single-counted Maslow D-Wave Homeostasis (-0.100 via DBFx_05 on Row 13)
 *     plus additive Reciprocity (+0.137) & Freshness (+0.050) bonuses in
 *     NET_MULT Row 14 (zero double-counting, zero circularity).
 *   - Publishes 7th signal RUBRIC_MASLOW_BYPASS_GUARD (HOLD_B_EXPANSION when
 *     MASLOW_D_WAVE_INDEX < 6.5, else CLEAR) to SIGNALS_OUT Row 8.
 * ============================================================================
 */

const MASLOW_SYM_CFG = Object.freeze({
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  GOV_TITLE: '🎛️ LifeOS_Rubric_Governor',
  HUB_TAB: '📡 HUB_SIGNAL_INGEST',
  RULES_TAB: '⚡ RULES_&_SYNERGY_ENGINE',
  HUD_TAB: '🎛️ RUBRIC_COMMAND_HUD',
  SIGNALS_TAB: '📤 SIGNALS_OUT',
  COLORS: {
    DARK: '#0F172A',
    CARD: '#1E293B',
    GOLD: '#F59E0B',
    SLATE: '#F1F5F9',
    TINT_GOLD: '#FEFCE8'
  }
});

/**
 * Installs/updates the Maslow <-> Rubric Governor symbiosis block (Section C
 * on ⚡ RULES_&_SYNERGY_ENGINE), wires NET_MULT without double-counting
 * DBFx_05, and publishes RUBRIC_MASLOW_BYPASS_GUARD on 📤 SIGNALS_OUT.
 *
 * @return {string}
 */
function upgradeMaslowRubricSymbiosis() {
  const ss = SpreadsheetApp.openById(MASLOW_SYM_CFG.GOV_ID);
  const rulesSh = ss.getSheetByName(MASLOW_SYM_CFG.RULES_TAB);
  const hudSh = ss.getSheetByName(MASLOW_SYM_CFG.HUD_TAB);
  const sigSh = ss.getSheetByName(MASLOW_SYM_CFG.SIGNALS_TAB);
  const hubRef = "'" + MASLOW_SYM_CFG.HUB_TAB + "'";
  const rulesRef = "'" + MASLOW_SYM_CFG.RULES_TAB + "'";

  if (rulesSh) {
    // Section C: Rows 24..28 (Header + 3 Maslow Vectors + Net Summary)
    rulesSh.getRange(24, 1, 1, 6).setValues([[
      'Symbiosis_Vector', 'Hub_Signal_Key', 'Live_Norm', 'Threshold', 'Symbiosis_State', 'Applied_Mod'
    ]]).setBackground(MASLOW_SYM_CFG.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

    const vectors = [
      ['Maslow D-Wave Homeostasis (< 65 Norm)', 'MASLOW_D_WAVE_INDEX', '<65', -0.10, function (r) { return 'C' + r + '<65'; }],
      ['Maslow Reciprocity Bonus (>= 65 Norm)', 'MASLOW_RECIPROCITY_INDEX', '>=65', 0.137, function (r) { return 'C' + r + '>=65'; }],
      ['Maslow Telemetry Freshness Factor (>= 50 Norm)', 'MASLOW_FRESHNESS_PCT', '>=50', 0.05, function (r) { return 'C' + r + '>=50'; }]
    ];

    const vecRows = vectors.map(function (v, i) {
      const r = 25 + i;
      return [
        v[0],
        v[1],
        '=IF(ISERROR(' + hubRef + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(B' + r + ',' + hubRef + '!$A$3:$A$333,' + hubRef + '!$F$3:$F$333,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
        v[2],
        '=IF(NOT(ISNUMBER(C' + r + ')),"AWAITING_SIGNAL",IF(' + v[4](r) + ',"ACTIVE","STANDBY"))',
        '=IF(E' + r + '="ACTIVE",' + v[3] + ',0)'
      ];
    });
    rulesSh.getRange(25, 1, vecRows.length, 6).setValues(vecRows);

    rulesSh.getRange(28, 1, 1, 6).setValues([[
      'MASLOW_SYMBIOSIS_NET', 'D-WAVE + RECIPROCITY + FRESHNESS',
      '=IF(E25="ACTIVE","HOLD_B_EXPANSION","CLEAR")', 'D>=6.5 Floor',
      '=IF(F28<0,"⚠️ D-WAVE GUARD",IF(F28>0,"🟢 MASLOW BOOST","⚖️ NEUTRAL"))',
      '=ROUND(SUM(F25:F27),3)'
    ]]).setBackground(MASLOW_SYM_CFG.COLORS.TINT_GOLD).setFontWeight('bold');

    rulesSh.getRange('C25:C27').setNumberFormat('0.0');
    rulesSh.getRange('F25:F28').setNumberFormat('+0.000;-0.000;0.000');

    // Keep DBFx_05 (Row 13) + NET_MULT (Row 14) single-counted (no double D-Wave penalty!)
    rulesSh.getRange('A13:H14').setValues([
      [
        'DBFx_05', 'Maslow Deficiency Base Strain (D-Wave < 6.5)', 'DEBUFF', 'MASLOW_D_WAVE_INDEX',
        -0.10,
        '=IF(ISERROR(' + hubRef + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(D13,' + hubRef + '!$A$3:$A$333,' + hubRef + '!$F$3:$F$333,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
        '=IF(NOT(ISNUMBER(F13)),"STANDBY",IF(F13<65,"ACTIVE","INACTIVE"))',
        '=IF(G13="ACTIVE",E13,0)'
      ],
      [
        'NET_MULT', 'CLAMPED GOVERNANCE MULTIPLIER (0.25x – 2.50x)', 'COMPOSITE', 'ALL_RULES + PYRAMID + MASLOW',
        '=SUM(H4:H13)+H15+SUM(F26:F27)',
        '=COUNTIF(G4:G13,"ACTIVE")+IF(G15="ACTIVE",1,0)+COUNTIF(E26:E27,"ACTIVE")',
        '=IF(H14>=1.20,"🔥 HIGH SYNERGY",IF(H14<0.95,"⚠️ DEBUFF DRAG","⚖️ BALANCED"))',
        '=ROUND(MIN(2.50,MAX(0.25,1+SUM(H4:H13)+H15+SUM(F26:F27))),3)'
      ]
    ]);
  }

  if (hudSh) {
    hudSh.getRange('G4:H4').setFormulas([[
      '=COUNTIF(' + rulesRef + '!G4:G8,"ACTIVE")+IF(' + rulesRef + '!G15="ACTIVE",1,0)+COUNTIF(' + rulesRef + '!E26:E27,"ACTIVE")',
      '=COUNTIF(' + rulesRef + '!G9:G13,"ACTIVE")'
    ]]);
  }

  if (sigSh) {
    const existing = sigSh.getRange(2, 1, Math.max(1, sigSh.getLastRow() - 1), 1).getValues().flat();
    const targetRow = existing.indexOf('RUBRIC_MASLOW_BYPASS_GUARD') !== -1
      ? (existing.indexOf('RUBRIC_MASLOW_BYPASS_GUARD') + 2)
      : (sigSh.getLastRow() + 1);
    sigSh.getRange(targetRow, 1, 1, 10).setValues([[
      'RUBRIC_MASLOW_BYPASS_GUARD',
      'LifeOS_Rubric_Governor',
      '🔺',
      'Foundation / Symbiosis',
      '=IF(ISERROR(' + hubRef + '!$A$2),"AWAITING_AUTH",IFERROR(LET(v_d,XLOOKUP("MASLOW_D_WAVE_INDEX",' + hubRef + '!$A$3:$A$333,' + hubRef + '!$E$3:$E$333,""),IF(OR(ISBLANK(v_d),v_d=""),"CLEAR",IF(VALUE(v_d)<6.5,"HOLD_B_EXPANSION","CLEAR"))),"CLEAR"))',
      '=IF(ISERROR(' + hubRef + '!$A$2),0,IFERROR(LET(v_f,XLOOKUP("MASLOW_D_WAVE_INDEX",' + hubRef + '!$A$3:$A$333,' + hubRef + '!$F$3:$F$333,0),IF(ISNUMBER(v_f),ROUND(v_f,1),IFERROR(ROUND(VALUE(v_f),1),0))),0))',
      'SYMBIOSIS_GUARD',
      '=NOW()',
      24,
      'Guards against B-Wave / Esoteric expansion when Maslow D-Wave < 6.5 floor'
    ]]);
  }

  return 'Maslow <-> Rubric Governor symbiosis upgrade (v2.2.0) complete.';
}
