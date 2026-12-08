/**
 * ============================================================================
 * LIFE OS v3.3 — BIO_CORE EXPANDED LEXICON & POINT TOTALS ENGINE
 * File: upgrade_bio_core_lexicon.gs
 * Target Workbook: LifeOS :: Brick :: BIO_CORE (ID: 1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA)
 * Hardened Edition (Schema 3.3.0):
 *   - Rebound BIO_RHR_EFFICIENCY -> live SIGNALS_OUT key BIO_RHR_7D_AVG
 *   - Prevented false 0s from VALUE("23.5 ms") / VALUE("5.76 hrs") / VALUE("68.5 bpm"):
 *     Point_Or_Mult_Total pulls numeric Normalized_Score_0_100 (Col F) while
 *     Live_Level_Or_Value displays the live raw telemetry reading (Col E)
 *   - Law 8 compliant: zero merged cells (OVERFLOW_CELL banner), live =NOW(),
 *     semantic Emerald / Amber / Crimson conditional formatting badges
 * ============================================================================
 */

const BIO_LEX_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: BIO_CORE',
    'LifeOS :: Brick :: BIO_Core',
    'BIO_CORE'
  ],
  PROP_KEY: 'BIO_CORE_ID',
  SCHEMA_VERSION: '3.3.0',
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#EEF2FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  CORE_BIO_SKILLS: [
    { name: 'Sleep Architecture & Restoration', cat: 'Circadian & Sleep', note: 'Sleep index & Deep+REM restoration points from SKILL_TAXONOMY_MATRIX' },
    { name: 'Circadian & Chronotype Consistency', cat: 'Circadian & Sleep', note: 'Sleep consistency % & Wolf chronotype stability points' },
    { name: 'HRV & Parasympathetic Readiness', cat: 'Autonomic Recovery', note: 'HRV recovery readiness & vagal regulation points' },
    { name: 'Cardiovascular Efficiency & RHR Control', cat: 'Cardiovascular', note: 'Resting HR efficiency & cardiac conditioning points' },
    { name: 'Aerobic Volume & Step Cadence', cat: 'Athletic Conditioning', note: 'Activity index & daily step cadence points' },
    { name: 'Metabolic Output & Training Load', cat: 'Athletic Conditioning', note: 'Active energy & weekly workout duration points' },
    { name: 'Body Mass & Somatic Stability', cat: 'Body Composition', note: 'Biometric logging depth & body-mass stability points' },
    { name: 'Biometric Telemetry & Cross-Pillar Hygiene', cat: 'Systems Synthesis', note: 'Composite readiness & Pillar 1 Health alignment points' }
  ]
};

function upgradeBioCoreLexicon() {
  const ss = resolveBioLexWorkbook_();
  const lexInfo = buildExpandedBioLexiconTab_(ss);
  SpreadsheetApp.flush();

  const report = {
    status: 'BIO_CORE_LEXICON_EXPANDED',
    workbook: ss.getName(),
    schemaVersion: BIO_LEX_CFG.SCHEMA_VERSION,
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    lexicon: lexInfo
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedBioLexiconTab_(ss) {
  const tabName = '📖 LEXICON';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:G1
  sh.getRange('A1:G1')
    .setBackground(BIO_LEX_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_LEX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 BIO_CORE — EXPANDED BIOMETRIC LEXICON & POINT TOTALS (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries',
    'Total_Biometric_XP',
    'Verified_Rubric_XP',
    'Bio_Proof_Score',
    'Scoring_Engine_Score',
    'Schema_Version',
    'Last_Synced_UTC'
  ]]).setBackground(BIO_LEX_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_LEX_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A100,"?*")',
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!C3,0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_CORE_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    BIO_LEX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(BIO_LEX_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill',
    'Category_&_Scope',
    'Point_Or_Mult_Total',
    'Unit_Type',
    'Live_Level_Or_Value',
    'Status_Tag',
    'Canonical_Definition_&_Point_Basis'
  ]]).setBackground(BIO_LEX_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_LEX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];

  BIO_LEX_CFG.CORE_BIO_SKILLS.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      sk.name,
      'BIO_CORE / ' + sk.cat,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0)',
      'PASSIVE_BIO_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$C$6:$C$15,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$M$6:$M$15,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$N$6:$N$15,"NOVICE"),"NOVICE")',
      sk.note
    ]);
  });

  // Live SIGNALS_OUT telemetry keys: numeric score in Col C, raw reading in Col E
  const bioKeys = [
    ['BIO_READINESS_SCORE', 'BIO_CORE / Readiness', 'SCORE_0_100', 'F', 'E', 'Composite physiological readiness score across sleep, recovery & activity'],
    ['BIO_SLEEP_INDEX', 'BIO_CORE / Sleep', 'SCORE_0_100', 'F', 'E', 'Sleep architecture & restorative sleep quality index'],
    ['BIO_SLEEP_CONSISTENCY', 'BIO_CORE / Circadian', 'SCORE_0_100', 'F', 'E', 'Circadian sleep/wake consistency index'],
    ['BIO_HRV_RECOVERY', 'BIO_CORE / Recovery', 'SCORE_0_100', 'F', 'E', 'Heart-rate variability & autonomic recovery readiness score'],
    ['BIO_RHR_7D_AVG', 'BIO_CORE / Cardio', 'SCORE_0_100', 'F', 'E', 'Resting heart-rate efficiency score (0–100) & 7-day rolling bpm'],
    ['BIO_ACTIVITY_INDEX', 'BIO_CORE / Activity', 'SCORE_0_100', 'F', 'E', 'Daily step & aerobic movement readiness index'],
    ['BIO_CORE_SKILL_XP', 'BIO_CORE / Law 9 XP', 'TOTAL_BIO_XP', 'E', 'F', 'Total passive XP accumulated across all 8 BIO_CORE skills'],
    ['BIO_CORE_PROOF_SCORE', 'BIO_CORE / Law 9 Proof', 'SCORE_0_100', 'E', 'F', 'Composite empirical proof score from rubrics, skill levels & readiness']
  ];
  bioKeys.forEach(function (bk) {
    rows.push([
      bk[0],
      bk[1],
      '=IFERROR(VALUE(XLOOKUP("' + bk[0] + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$' + bk[3] + '$2:$' + bk[3] + '$35,0)),0)',
      bk[2],
      '=IFERROR(XLOOKUP("' + bk[0] + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$' + bk[4] + '$2:$' + bk[4] + '$35,""),"")',
      '=IFERROR(XLOOKUP("' + bk[0] + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"LIVE"),"LIVE")',
      bk[5]
    ]);
  });

  const blooms = [
    ['BLOOM_1_REMEMBERING', 1.0, 25, 'Baseline recall / initial biometric gate (1.0x mult; 25 XP gate)'],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100, 'Pattern comprehension gate (1.2x mult; 100 XP gate)'],
    ['BLOOM_3_APPLYING', 1.5, 400, 'Applied routine execution gate (1.5x mult; 400 XP gate)'],
    ['BLOOM_4_ANALYZING', 1.8, 900, 'Diagnostic & trend analysis gate (1.8x mult; 900 XP gate)'],
    ['BLOOM_5_EVALUATING', 2.2, 1600, 'Recovery & load optimization gate (2.2x mult; 1,600 XP gate)'],
    ['BLOOM_6_CREATING', 3.0, 2500, 'Sovereign mastery & system synthesis gate (3.0x mult; 2,500 XP gate)']
  ];
  blooms.forEach(function (bl) {
    rows.push([
      bl[0],
      'BIO_CORE / Bloom Gauntlet',
      bl[1],
      'XP_MULT (' + bl[2] + ' XP)',
      bl[2],
      'GATE_SPEC',
      bl[3]
    ]);
  });

  rows.push([
    'SCORING_ENGINE_SCORE',
    'BIO_CORE / Scoring Engine',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    'SCORE_0_100',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")',
    'Weighted 0–100 score from ⚖️ SCORING_ENGINE (90.0% mastery gate)'
  ]);
  rows.push([
    'RUBRIC_COMPLETION_PCT',
    'BIO_CORE / Rubrics',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    'PERCENT_0_100',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!B3&"/"&\'📐 RUBRIC_GENERATOR\'!A3,"0/8")',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,"SEEDING")',
    'Percentage of verified criteria in 📐 RUBRIC_GENERATOR'
  ]);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);

  for (let i = 0; i < rows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 7).setBackground((i % 2 === 0) ? '#FFFFFF' : BIO_LEX_CFG.PALETTE.ZEBRA_BG);
  }

  sh.getRange(1, 1, 5 + rows.length, 7).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, 1 + rows.length, 7)
    .setBorder(true, true, true, true, true, true, BIO_LEX_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const badgeRange = sh.getRange(6, 6, rows.length, 1);
  const rules = [];
  ['SOVEREIGN_MASTER', 'ADEPT', 'PASSIVE_XP_ACTIVE', 'PROVEN_IN_ACTION', 'ATHLETIC_FLOW', 'PEAK_BANDWIDTH', 'OPERATIONAL', 'ADEQUATE', 'LIVE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_LEX_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_LEX_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });
  ['PRACTITIONER', 'GATE_SPEC', 'BUILDING_PROOF', 'ACTIVE_CALIBRATION', 'PROGRESSING', 'BUILDING', 'SEEDING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_LEX_CFG.PALETTE.AMBER_BG)
      .setFontColor(BIO_LEX_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });
  ['RECOVERY_NEEDED', 'VOLATILE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_LEX_CFG.PALETTE.RED_BG)
      .setFontColor(BIO_LEX_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });
  ['NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_LEX_CFG.PALETTE.SLATE_BG)
      .setFontColor(BIO_LEX_CFG.PALETTE.SLATE_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });
  sh.setConditionalFormatRules(rules);

  const widths = { 1: 265, 2: 185, 3: 130, 4: 155, 5: 145, 6: 165, 7: 370 };
  Object.keys(widths).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widths[c]);
  });

  return 'Expanded ' + tabName + ' (' + rows.length + ' entries with point totals)';
}

function resolveBioLexWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_LEX_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_LEX_CFG.TITLE_HINTS.length; i++) {
    const hint = BIO_LEX_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('BIO') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: BIO_CORE.');
}
