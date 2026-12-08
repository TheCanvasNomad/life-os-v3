/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 4 LEXICON WITH POINT TOTALS ENGINE
 * File: build_pillar4_lexicon_with_points.gs
 * Target Workbook: 🛠️ Pillar_4_Skills_Mission (creates/updates `📖 P4_LEXICON`)
 * Hardened Edition:
 *   - Law 8 compliant: zero merged cells (uses OVERFLOW_CELL executive banner)
 *   - Verified P4_CONFIG!B10 (XP_CURVE_BASE=100), B11 (FLOW_BASE_XP_PER_HR=50),
 *     and B12 (FLOW_CHANNEL_MULT=1.5)
 *   - Dynamic P4_VOLTRON_STATE status badge bound to live SIGNALS_OUT
 * ============================================================================
 */

const P4_LEXICON_CFG = {
  PILLAR_4_TITLE: '🛠️ Pillar_4_Skills_Mission',
  PILLAR_4_PROP_KEY: 'PILLAR_4_ID',
  TAXONOMY_TAB: '🧬 SKILL_TAXONOMY_MATRIX',
  RUBRIC_TAB: '📐 RUBRIC_GENERATOR',
  LEXICON_TAB: '📖 P4_LEXICON',
  PALETTE: {
    HEADER_BG: '#172554',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E3A8A',
    SUBHEADER_FG: '#EFF6FF',
    KPI_BG: '#EFF6FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  },
  CORE_SKILLS: [
    'Active Listening',
    'Public Speaking',
    'Negotiation',
    'Delegation',
    'Mentorship',
    'Strategic Planning',
    'Data Analysis (Basic)',
    'Spreadsheet Automation (Advanced)',
    'Critical Thinking',
    'Root Cause Analysis',
    'Mindfulness',
    'Stress Management',
    'Budgeting',
    'Maritime & Seamanship',
    'Video Editing & Media',
    'AI & Systems Architecture',
    'Perspective-Taking',
    'Psyop Recognition & Defense',
    'Status Dynamics & Market Value',
    'Narrative Intelligence',
    'Energy Control & Esoteric Knowledge'
  ]
};

function buildPillar4LexiconWithPoints() {
  const ss = resolveP4LexiconWorkbook_();
  let sh = ss.getSheetByName(P4_LEXICON_CFG.LEXICON_TAB);
  if (!sh) {
    sh = ss.insertSheet(P4_LEXICON_CFG.LEXICON_TAB);
  } else {
    sh.clear();
  }

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  // Law 8 compliant unmerged executive banner across A1:G1
  sh.getRange('A1:G1')
    .setBackground(P4_LEXICON_CFG.PALETTE.HEADER_BG)
    .setFontColor(P4_LEXICON_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 PILLAR 4 (SKILLS & MISSION) — LEXICON & POINT TOTALS ENGINE');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Items_Count',
    'Total_Passive_Skill_Pts',
    'Verified_Rubric_Pts',
    'Empirical_Ikigai_Pts',
    'Empirical_Proof_Pts',
    'P4_Voltron_Lock_Pts',
    'Last_Built_UTC'
  ]]).setBackground(P4_LEXICON_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P4_LEXICON_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A200)',
    '=IFERROR(SUM(C6:C26),0)',
    '=IFERROR(SUM(\'' + P4_LEXICON_CFG.RUBRIC_TAB + '\'!$I$8:$I$200),0)',
    '=IFERROR(VALUE(XLOOKUP("P4_IKIGAI_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("P4_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("P4_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,58.6)),58.6)',
    nowStr
  ]]).setBackground(P4_LEXICON_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setHorizontalAlignment('center')
    .setBorder(true, true, true, true, true, true, P4_LEXICON_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:F3').setNumberFormat('0.0');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill',
    'Domain_&_Source',
    'Point_Or_Mult_Total',
    'Unit_Type',
    'Live_Level_Or_Metric',
    'Status_Tag',
    'Definition_&_Point_Calculation_Basis'
  ]]).setBackground(P4_LEXICON_CFG.PALETTE.HEADER_BG)
    .setFontColor(P4_LEXICON_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];

  P4_LEXICON_CFG.CORE_SKILLS.forEach(function (skName, idx) {
    const r = 6 + idx;
    rows.push([
      skName,
      'Pillar 4 / Skill Lexicon',
      '=IFERROR(XLOOKUP(A' + r + ',\'' + P4_LEXICON_CFG.TAXONOMY_TAB + '\'!$B$2:$B$30,\'' + P4_LEXICON_CFG.TAXONOMY_TAB + '\'!$K$2:$K$30,0),0)',
      'PASSIVE_SKILL_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',SKILL_TREE!$B$2:$B$25,SKILL_TREE!$C$2:$C$25,0)&" ("&XLOOKUP(A' + r + ',SKILL_TREE!$B$2:$B$25,SKILL_TREE!$M$2:$M$25,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',SKILL_TREE!$B$2:$B$25,SKILL_TREE!$N$2:$N$25,"NOVICE"),"NOVICE")',
      'Sum of Historical Seed + Cross-Brick Signal XP + Verified Rubric XP + Flow XP + Manual Add-On XP'
    ]);
  });

  const rules = [
    ['XP_CURVE_BASE', 'Pillar 4 / Level Curve', '=IFERROR(P4_CONFIG!B10,100)', 'BASE_XP_DIVISOR', '=IFERROR(ROUND(AVERAGE(SKILL_TREE!C2:C22),2),0)', 'ACTIVE_CURVE', 'Quadratic level base: XP needed for next level = 100 * (Level + 1)^2'],
    ['FLOW_BASE_XP_PER_HR', 'Pillar 4 / Flow Engine', '=IFERROR(P4_CONFIG!B11,50)', 'XP_PER_HOUR', '=IFERROR(SUM(FLOW_LOG!$I$2:$I$200),0)', 'FLOW_ENGINE', 'Base skill XP earned per hour of logged flow practice'],
    ['FLOW_CHANNEL_MULT_FLOW', 'Pillar 4 / Flow Channel', '=IFERROR(P4_CONFIG!B12,1.5)', 'XP_MULTIPLIER', '=IFERROR(SIGNALS_OUT!E7,0)', 'FLOW_CHANNEL', '1.50x multiplier for Csikszentmihalyi FLOW sessions'],
    ['BLOOM_1_REMEMBERING', 'Pillar 4 / Bloom Tier 1', 1.0, 'MULT (25 XP gate)', 25, 'TIER_1', 'Baseline recall / exposure (25 XP or Remembering verification)'],
    ['BLOOM_2_UNDERSTANDING', 'Pillar 4 / Bloom Tier 2', 1.2, 'MULT (100 XP gate)', 100, 'TIER_2', 'Model articulation (100 XP or Understanding verification)'],
    ['BLOOM_3_APPLYING', 'Pillar 4 / Bloom Tier 3', 1.5, 'MULT (400 XP gate)', 400, 'TIER_3', 'Applied execution (400 XP or Applying verification)'],
    ['BLOOM_4_ANALYZING', 'Pillar 4 / Bloom Tier 4', 1.8, 'MULT (900 XP gate)', 900, 'TIER_4', 'System & root-cause analysis (900 XP or Analyzing verification)'],
    ['BLOOM_5_EVALUATING', 'Pillar 4 / Bloom Tier 5', 2.2, 'MULT (1,600 XP gate)', 1600, 'TIER_5', 'Critique & synthesis (1,600 XP or Evaluating verification)'],
    ['BLOOM_6_CREATING', 'Pillar 4 / Bloom Tier 6', 3.0, 'MULT (2,500 XP gate)', 2500, 'TIER_6', 'Original artifact or shippable build (2,500 XP or Creating verification)']
  ];
  rules.forEach(function (rl) { rows.push(rl); });

  const kpis = [
    ['EMPIRICAL_IKIGAI_SCORE', 'Pillar 4 / Passive Ikigai', '=IFERROR(VALUE(XLOOKUP("P4_IKIGAI_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)', 'SCORE_0_100', '=IFERROR(XLOOKUP("P4_IKIGAI_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"EMPIRICAL_IKIGAI_LIVE"),"EMPIRICAL_IKIGAI_LIVE")', 'LIVE', 'Mean of Passion, Mastery, Impact & Compensation empirical vectors'],
    ['P4_PROOF_SCORE', 'Pillar 4 / Proof Engine', '=IFERROR(VALUE(XLOOKUP("P4_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)', 'SCORE_0_100', '=IFERROR(XLOOKUP("P4_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"BUILDING_PROOF"),"BUILDING_PROOF")', 'LIVE', '40% Verified Rubrics + 25% Career Milestones + 20% Output/Flow + 15% Active Skills'],
    ['P4_IKIGAI_COHERENCE_DELTA', 'Pillar 4 / Reality Audit', '=IFERROR(VALUE(XLOOKUP("P4_IKIGAI_COHERENCE_DELTA",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)', 'DELTA_POINTS', '=IFERROR(XLOOKUP("P4_IKIGAI_COHERENCE_DELTA",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"COHERENT_REALITY"),"COHERENT_REALITY")', 'LIVE', 'Empirical Ikigai minus Stated Form / 2021 Baseline score'],
    ['P4_SKILLS_BASE_SCORE', 'Pillar 4 / Composite Score', '=IFERROR(VALUE(XLOOKUP("P4_SKILLS_BASE_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)', 'SCORE_0_100', '=IFERROR(XLOOKUP("P4_SKILLS_BASE_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"PROGRESSING"),"PROGRESSING")', 'LIVE', 'Weighted composite of Ikigai fulfillment & Skill Tree mastery'],
    ['P4_VOLTRON_STATE', 'Pillar 4 / Voltron Spine', '=IFERROR(VALUE(XLOOKUP("P4_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,58.6)),58.6)', 'COHERENCE_PTS', '=IFERROR(XLOOKUP("P4_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"CREATIVE_FLOW_UNLOCKED"),"CREATIVE_FLOW_UNLOCKED")', '=IFERROR(XLOOKUP("P4_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"CRAFT_BUILDING"),"CRAFT_BUILDING")', '100 coherence pts when Pillar 4 locks into CREATIVE_FLOW_UNLOCKED']
  ];
  kpis.forEach(function (kp) { rows.push(kp); });

  const startRow = 6;
  sh.getRange(startRow, 1, rows.length, 7).setValues(rows);

  const lr = sh.getLastRow();
  const lc = sh.getLastColumn();
  sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange('A1').setFontSize(12);
  sh.getRange('A3:G3').setFontSize(11);
  sh.getRange(startRow, 1, lr - startRow + 1, 1).setFontWeight('bold');
  sh.getRange(startRow, 1, lr - startRow + 1, lc)
    .setBorder(true, true, true, true, true, true, P4_LEXICON_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const bgs = [];
  for (let r = startRow; r <= lr; r++) {
    bgs.push(new Array(lc).fill((r % 2 === 0) ? '#FFFFFF' : P4_LEXICON_CFG.PALETTE.ZEBRA_BG));
  }
  sh.getRange(startRow, 1, lr - startRow + 1, lc).setBackgrounds(bgs);

  const rulesFmt = [];
  const badgeRange = sh.getRange(startRow, 6, lr - startRow + 1, 1);

  ['SOVEREIGN_MASTER', 'ADEPT', 'CREATIVE_FLOW_UNLOCKED', 'LIVE', 'ACTIVE_CURVE', 'FLOW_ENGINE', 'FLOW_CHANNEL'].forEach(function (kw) {
    rulesFmt.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(P4_LEXICON_CFG.PALETTE.GREEN_BG)
      .setFontColor(P4_LEXICON_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });

  ['PRACTITIONER', 'CRAFT_BUILDING', 'TIER_1', 'TIER_2', 'TIER_3', 'TIER_4', 'TIER_5', 'TIER_6'].forEach(function (kw) {
    rulesFmt.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(P4_LEXICON_CFG.PALETTE.AMBER_BG)
      .setFontColor(P4_LEXICON_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });

  ['NOVICE', 'CRITICAL'].forEach(function (kw) {
    rulesFmt.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(P4_LEXICON_CFG.PALETTE.RED_BG)
      .setFontColor(P4_LEXICON_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });

  sh.setConditionalFormatRules(rulesFmt);

  const colWidths = [295, 200, 145, 175, 210, 200, 455];
  for (let c = 1; c <= lc; c++) {
    sh.setColumnWidth(c, colWidths[c - 1] || 180);
  }

  SpreadsheetApp.flush();

  const out = {
    status: 'P4_LEXICON_BUILT',
    tab: P4_LEXICON_CFG.LEXICON_TAB,
    rowsWritten: rows.length,
    timestampUtc: nowStr
  };
  Logger.log(JSON.stringify(out, null, 2));
  return out;
}

function resolveP4LexiconWorkbook_() {
  const propId = PropertiesService.getScriptProperties().getProperty(P4_LEXICON_CFG.PILLAR_4_PROP_KEY);
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P4_LEXICON_CFG.PILLAR_4_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P4_LEXICON_CFG.PILLAR_4_TITLE + '".');
}
