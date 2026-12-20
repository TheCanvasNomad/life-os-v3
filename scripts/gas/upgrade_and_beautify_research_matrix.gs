/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX VISUAL PYRAMID & ANALYTIC ENGINES UPGRADER
 * File: upgrade_and_beautify_research_matrix.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Hardened Upgrades Applied Over Draft:
 *   1. `11_Pyramid_Visual`: Dual Stepped Pyramid (Assigned AZ vs. Dynamic BA)
 *      built with ZERO merged cells (Law 8 compliant via stepped color bands +
 *      OVERFLOW_CELL) PLUS a structured Tier-by-Tier Comparison & Drift Table
 *      with live `COUNTIF`, `TEXTJOIN/FILTER`, and `SPARKLINE` distribution bars.
 *   2. `12_Chomsky_Engine`: Spill-safe top KPI ribbon (`R2:R3`, frozen at R5,
 *      live `=NOW()`) so `QUERY` spill (`R6+`) can never collide with summary
 *      metrics, plus `WHERE B IS NOT NULL AND B <> ''` blank-row guard and
 *      tier conditional formatting badges.
 *   3. `13_GameTheory_Engine`: Spill-safe top KPI ribbon (`R2:R3`, frozen at R5,
 *      live `=NOW()`), `WHERE B IS NOT NULL AND B <> ''`, blank-safe
 *      `ISNUMBER` `FLAG: HIGH_LEVERAGE_LOW_PROOF` detector, and red/green badges.
 *   4. Targeted formatting upgrades on `02_Master_Chart` (`AN`, `AT`, `BB` `0.0`
 *      formats + Chomsky tier badges) and `06_Rank_Pyramid_Drift` (`DRIFT` badge).
 * ============================================================================
 */

function upgradeAndBeautifyResearchMatrix() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart tab.');

  buildVisualPyramidTab_(ss);
  buildChomskyEngineTab_(ss);
  buildGameTheoryEngineTab_(ss);
  styleResearchMatrixTabs_(ss, master);

  SpreadsheetApp.flush();
  ss.toast('Research_Matrix upgraded with Dual Pyramids, Chomsky Engine, and Game Theory Engine (30 tabs).', 'LifeOS', 6);
}

function buildVisualPyramidTab_(ss) {
  const sh = getOrCreateSheet_(ss, '11_Pyramid_Visual');
  sh.clear();
  sh.setHiddenGridlines(true);

  // Zero-merged top banner (Law 8)
  sh.getRange('A1:M1').setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setFontSize(12);
  sh.getRange('A1').setValue('🔺 LIFEOS RESEARCH MATRIX — DUAL STEPPED PYRAMID (ASSIGNED TIER vs. DYNAMIC ECHELON • ZERO MERGED CELLS)');
  sh.setRowHeight(1, 34);

  sh.getRange('A2:M2').setBackground('#1E293B').setFontColor('#CBD5E1').setFontSize(10);
  sh.getRange('A2').setValue('Left Pyramid: Assigned Qualitative Tier (02_Master_Chart!AZ)   •   Right Pyramid: Bottom-Up Formula Echelon (02_Master_Chart!BA)');
  sh.getRange('L2').setValue('Last_Sync:').setHorizontalAlignment('right').setFontWeight('bold');
  sh.getRange('M2').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm').setHorizontalAlignment('center').setFontWeight('bold');
  sh.setRowHeight(2, 24);

  // Section Headers (Unmerged)
  sh.getRange('A4:F4').setBackground('#1E293B').setFontColor('#F8FAFC').setFontWeight('bold');
  sh.getRange('A4').setValue('ASSIGNED PYRAMID (Qualitative / Skill Tier — Col AZ)');
  sh.getRange('H4:M4').setBackground('#1E293B').setFontColor('#F8FAFC').setFontWeight('bold');
  sh.getRange('H4').setValue('DYNAMIC ECHELON (Formula / Bottom-Up — Col BA)');
  sh.setRowHeight(4, 26);

  const tiers = [
    { key: 'T1_Apex',          label: 'T1 Apex',          pad: 2, span: 2, color: '#7F1D1D' },
    { key: 'T2_Institutional', label: 'T2 Institutional', pad: 1, span: 4, color: '#9A3412' },
    { key: 'T3_Operational',   label: 'T3 Operational',   pad: 1, span: 4, color: '#92400E' },
    { key: 'T4_Visible',       label: 'T4 Visible',       pad: 0, span: 6, color: '#1E40AF' },
    { key: 'T5_Artifact',      label: 'T5 Artifact',      pad: 0, span: 6, color: '#166534' },
    { key: 'T6_Base',          label: 'T6 Base',          pad: 0, span: 6, color: '#334155' }
  ];

  tiers.forEach(function (t, idx) {
    const row = 6 + idx * 2;
    sh.setRowHeight(row, 36);
    sh.setRowHeight(row + 1, 8);

    const lStart = 1 + t.pad;
    sh.getRange(row, lStart, 1, t.span)
      .setBackground(t.color)
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sh.getRange(row, lStart)
      .setFormula('="' + t.label + ' ("&COUNTIF(\'02_Master_Chart\'!$AZ$2:$AZ$500,"' + t.key + '")&"): "&IFERROR(TEXTJOIN(", ",TRUE,FILTER(\'02_Master_Chart\'!$B$2:$B$500,\'02_Master_Chart\'!$AZ$2:$AZ$500="' + t.key + '")),"—")')
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

    const rStart = 8 + t.pad;
    sh.getRange(row, rStart, 1, t.span)
      .setBackground(t.color)
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sh.getRange(row, rStart)
      .setFormula('="' + t.label + ' ("&COUNTIF(\'02_Master_Chart\'!$BA$2:$BA$500,"' + t.key + '")&"): "&IFERROR(TEXTJOIN(", ",TRUE,FILTER(\'02_Master_Chart\'!$B$2:$B$500,\'02_Master_Chart\'!$BA$2:$BA$500="' + t.key + '")),"—")')
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  });

  // Structured Tier-by-Tier Drift Table (R19:R26)
  sh.getRange('A19:H19').setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A19:H19').setValues([[
    'Tier_Key', 'Tier_Label', 'Assigned_Count', 'Dynamic_Count',
    'Net_Shift', 'Assigned_Topics', 'Dynamic_Topics', 'Dynamic_Distribution_Bar'
  ]]);
  sh.setRowHeight(19, 26);

  tiers.forEach(function (t, idx) {
    const r = 20 + idx;
    sh.getRange(r, 1, 1, 8).setValues([[
      t.key,
      t.label,
      '=COUNTIF(\'02_Master_Chart\'!$AZ$2:$AZ$500,A' + r + ')',
      '=COUNTIF(\'02_Master_Chart\'!$BA$2:$BA$500,A' + r + ')',
      '=D' + r + '-C' + r,
      '=IFERROR(TEXTJOIN("; ",TRUE,FILTER(\'02_Master_Chart\'!$B$2:$B$500,\'02_Master_Chart\'!$AZ$2:$AZ$500=A' + r + ')),"—")',
      '=IFERROR(TEXTJOIN("; ",TRUE,FILTER(\'02_Master_Chart\'!$B$2:$B$500,\'02_Master_Chart\'!$BA$2:$BA$500=A' + r + ')),"—")',
      '=IF(D' + r + '=0,"",SPARKLINE(D' + r + ',{"charttype","bar";"max",MAX(1,MAX($D$20:$D$25));"color1","' + t.color + '"}))'
    ]]);
    sh.setRowHeight(r, 28);
  });

  sh.setColumnWidth(7, 24);
  for (let c = 1; c <= 13; c++) {
    if (c !== 7) sh.setColumnWidth(c, 135);
  }
}

function buildChomskyEngineTab_(ss) {
  const sh = getOrCreateSheet_(ss, '12_Chomsky_Engine');
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:L1').setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📡 12_CHOMSKY_ENGINE — 5-FILTER PROPAGANDA & GATEKEEPING MODEL (v3.7.7)');
  sh.setRowHeight(1, 30);

  sh.getRange('A2:L2').setValues([[
    'Topics_Audited', 'Mean_Chomsky_Score', 'Institutional_Lock_Count', 'Heavy_Gatekeeping_Count',
    'Bounded_Debate_Count', 'Low_Filter_Count', 'Top_Filtered_Topic', 'Peak_Chomsky_Score',
    'Mean_Ownership', 'Mean_Sourcing', 'Last_Synced_UTC', 'Schema_Version'
  ]]).setBackground('#1E293B').setFontColor('#F8FAFC').setFontWeight('bold');

  sh.getRange('A3:L3').setValues([[
    '=COUNT(H6:H500)',
    '=IFERROR(ROUND(AVERAGE(H6:H500),1),0)',
    '=COUNTIF(I6:I500,"Institutional Lock")',
    '=COUNTIF(I6:I500,"Heavy Gatekeeping")',
    '=COUNTIF(I6:I500,"Bounded Debate")',
    '=COUNTIF(I6:I500,"Low Filter")',
    '=IFERROR(INDEX(B6:B500,1),"—")',
    '=IFERROR(MAX(H6:H500),0)',
    '=IFERROR(ROUND(AVERAGE(C6:C500),2),0)',
    '=IFERROR(ROUND(AVERAGE(E6:E500),2),0)',
    '=NOW()',
    '3.7.7'
  ]]).setBackground('#F1F5F9').setFontWeight('bold');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm');

  sh.getRange('A5:L5').setValues([[
    'topic_id', 'term_or_topic', 'ownership_1_5', 'ad_funding_1_5',
    'sourcing_1_5', 'flak_1_5', 'threat_ideology_1_5', 'chomsky_score',
    'chomsky_tier', 'framing_filter', 'control_mode', 'narrative_gap'
  ]]).setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(5);

  sh.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AO,AP,AQ,AR,AS,AT,AU,AC,AD,AA WHERE B IS NOT NULL AND B <> \'\' ORDER BY AT DESC",0),"")'
  );
  sh.getRange('H6:H500').setNumberFormat('0.0');
}

function buildGameTheoryEngineTab_(ss) {
  const sh = getOrCreateSheet_(ss, '13_GameTheory_Engine');
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:K1').setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('♟️ 13_GAMETHEORY_ENGINE — ACTOR MASS, SECRECY & PROOF-GAP DETECTOR (v3.7.7)');
  sh.setRowHeight(1, 30);

  sh.getRange('A2:K2').setValues([[
    'Topics_Evaluated', 'Mean_Game_Theory_Score', 'Peak_Leverage_Score', 'High_Leverage_Low_Proof_Flags',
    'OK_Topics', 'Mean_Truth_Prob_Pct', 'Mean_Actor_Mass', 'Mean_Resource_Energy',
    'Mean_Secrecy_Factor', 'Last_Synced_UTC', 'Schema_Version'
  ]]).setBackground('#1E293B').setFontColor('#F8FAFC').setFontWeight('bold');

  sh.getRange('A3:K3').setValues([[
    '=COUNT(G6:G500)',
    '=IFERROR(ROUND(AVERAGE(G6:G500),1),0)',
    '=IFERROR(MAX(G6:G500),0)',
    '=COUNTIF(K6:K500,"FLAG: HIGH_LEVERAGE_LOW_PROOF")',
    '=COUNTIF(K6:K500,"OK")',
    '=IFERROR(ROUND(AVERAGE(H6:H500),1),0)',
    '=IFERROR(ROUND(AVERAGE(C6:C500),2),0)',
    '=IFERROR(ROUND(AVERAGE(D6:D500),2),0)',
    '=IFERROR(ROUND(AVERAGE(F6:F500),2),0)',
    '=NOW()',
    '3.7.7'
  ]]).setBackground('#F1F5F9').setFontWeight('bold');
  sh.getRange('J3').setNumberFormat('yyyy-mm-dd hh:mm');

  sh.getRange('A5:K5').setValues([[
    'topic_id', 'term_or_topic', 'actor_mass_1_5', 'resource_energy_1_5',
    'coordination_cost_1_5', 'secrecy_factor_1_5', 'game_theory_score',
    'truth_probability_score', 'verified_precedent', 'capital_trail',
    'big_actor_weak_proof_flag'
  ]]).setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(5);

  sh.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AJ,AK,AL,AM,AN,AV,AI,AG WHERE B IS NOT NULL AND B <> \'\' ORDER BY AN DESC",0),"")'
  );

  const flags = [];
  for (let r = 6; r <= 205; r++) {
    flags.push(['=IF(TRIM(B' + r + '&"")="","",IF(AND(ISNUMBER(G' + r + '),ISNUMBER(H' + r + '),G' + r + '>=25,H' + r + '<=50),"FLAG: HIGH_LEVERAGE_LOW_PROOF","OK"))']);
  }
  sh.getRange(6, 11, flags.length, 1).setFormulas(flags);
  sh.getRange('G6:H205').setNumberFormat('0.0');
}

function styleResearchMatrixTabs_(ss, master) {
  master.getRange('AN2:AN200').setNumberFormat('0.0');
  master.getRange('AT2:AT200').setNumberFormat('0.0');
  master.getRange('BB2:BB200').setNumberFormat('0.0');

  const driftSheet = ss.getSheetByName('06_Rank_Pyramid_Drift');
  if (driftSheet) {
    driftSheet.setConditionalFormatRules([
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('DRIFT')
        .setBackground('#FEE2E2').setFontColor('#991B1B').setBold(true)
        .setRanges([driftSheet.getRange('E2:E200')]).build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('ALIGNED')
        .setBackground('#DCFCE7').setFontColor('#166534').setBold(true)
        .setRanges([driftSheet.getRange('E2:E200')]).build()
    ]);
  }

  const chomsky = ss.getSheetByName('12_Chomsky_Engine');
  if (chomsky) {
    const rng = chomsky.getRange('I6:I200');
    chomsky.setConditionalFormatRules([
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Institutional Lock').setBackground('#FEE2E2').setFontColor('#991B1B').setBold(true).setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Heavy Gatekeeping').setBackground('#FEF3C7').setFontColor('#92400E').setBold(true).setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Bounded Debate').setBackground('#DBEAFE').setFontColor('#1E40AF').setBold(true).setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Low Filter').setBackground('#DCFCE7').setFontColor('#166534').setBold(true).setRanges([rng]).build()
    ]);
  }

  const gt = ss.getSheetByName('13_GameTheory_Engine');
  if (gt) {
    const rng = gt.getRange('K6:K205');
    gt.setConditionalFormatRules([
      SpreadsheetApp.newConditionalFormatRule().whenTextContains('FLAG:').setBackground('#FEE2E2').setFontColor('#991B1B').setBold(true).setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('OK').setBackground('#DCFCE7').setFontColor('#166534').setBold(true).setRanges([rng]).build()
    ]);
  }
}

function getOrCreateSheet_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
