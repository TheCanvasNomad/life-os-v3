/**
 * ============================================================================
 * LIFE OS v3.0 — UNIFIED LEXICON WITH POINT TOTALS ENGINE
 * File: build_lifeos_lexicon_with_points.gs
 * Target Workbook: LifeOS_feed_hub (creates/updates `📖 LIFEOS_LEXICON`)
 * Hardened Edition:
 *   - Law 8 compliant: zero merged cells (uses OVERFLOW_CELL executive banner)
 *   - Exact verified P4_CONFIG!B10 (XP_CURVE_BASE=100) & B11 (FLOW_BASE_XP_PER_HR=50)
 *   - Exact KPI ranges: Voltron E18:E24 (live pts), Synergy F25:F29, Bloom C12:C17, Cap C25:C29
 *   - Dynamic SYM_P2_SOVEREIGN_FORTRESS bound to live P2_VOLTRON_STATE (F20)
 *   - SIGNAL_BUS lookup range expanded to $A$2:$A$400
 * ============================================================================
 */

const LEXICON_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  PILLAR_4_TITLE: '🛠️ Pillar_4_Skills_Mission',
  PILLAR_4_PROP_KEY: 'PILLAR_4_ID',
  TAB_NAME: '📖 LIFEOS_LEXICON',
  PALETTE: {
    HEADER_BG: '#16213E',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1F305E',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#EEF2FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  }
};

function buildLifeOSLexiconWithPoints() {
  const hubSs = resolveLexiconSpreadsheet_(LEXICON_CFG.HUB_TITLE, LEXICON_CFG.HUB_PROP_KEY);
  const p4Ss = tryResolveLexiconSpreadsheet_(LEXICON_CFG.PILLAR_4_TITLE, LEXICON_CFG.PILLAR_4_PROP_KEY);

  let sh = hubSs.getSheetByName(LEXICON_CFG.TAB_NAME);
  if (!sh) {
    sh = hubSs.insertSheet(LEXICON_CFG.TAB_NAME);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:G1
  sh.getRange('A1:G1')
    .setBackground(LEXICON_CFG.PALETTE.HEADER_BG)
    .setFontColor(LEXICON_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 LIFE OS v3.0 — CANONICAL LEXICON & POINT TOTALS LEDGER');

  sh.getRange('A2:G2').setValues([[
    'Total_Lexicon_Entries',
    'Active_Voltron_Pillars',
    'Voltron_Coherence_Pts',
    'Active_Synergy_Count',
    'Max_Bloom_Mult',
    'Scaffold_Cap_Pts',
    'Last_Built_UTC'
  ]]).setBackground(LEXICON_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LEXICON_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');
  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A200)',
    '=IFERROR(VALUE(XLOOKUP("VOLTRON_COHERENCE_COUNT",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$E$2:$E$400,0)),0)',
    '=IFERROR(SUM(E18:E24),0)',
    '=COUNTIF(F25:F29,"*ACTIVE*")',
    '=MAX(C12:C17)',
    '=MAX(C25:C29)',
    nowStr
  ]]).setBackground(LEXICON_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setHorizontalAlignment('center')
    .setBorder(true, true, true, true, true, true, LEXICON_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0');
  sh.getRange('F3').setNumberFormat('#,##0');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Key_Or_Tier',
    'Category_&_Scope',
    'Point_Or_Mult_Value',
    'Unit_Type',
    'Live_Or_Formula_Value',
    'Current_Status',
    'Canonical_Definition_&_Rule'
  ]]).setBackground(LEXICON_CFG.PALETTE.HEADER_BG)
    .setFontColor(LEXICON_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const p4Id = p4Ss ? p4Ss.getId() : '';
  const entries = [
    // Rows 6-11: Pillar 4 Skill Curve & Flow Engine (verified P4_CONFIG!B10 & B11)
    ['XP_CURVE_BASE', 'Pillar 4 / Skill Curve', 100, 'XP_BASE', p4Id ? '=IFERROR(IMPORTRANGE("' + p4Id + '","P4_CONFIG!B10"),100)' : 100, 'LOCKED_SPEC', 'Quadratic level base: XP required for Level L+1 = 100 * (L + 1)^2'],
    ['FLOW_BASE_XP_PER_HR', 'Pillar 4 / Flow Engine', 50, 'XP_PER_HR', p4Id ? '=IFERROR(IMPORTRANGE("' + p4Id + '","P4_CONFIG!B11"),50)' : 50, 'LOCKED_SPEC', 'Base XP awarded per hour of logged practice in FLOW_LOG'],
    ['FLOW_CHANNEL_MULT_FLOW', 'Pillar 4 / Flow Channel', 1.5, 'MULTIPLIER', 1.5, 'LOCKED_SPEC', 'Multiplier for Csikszentmihalyi FLOW channel sessions'],
    ['FLOW_CHANNEL_MULT_FOCUS', 'Pillar 4 / Flow Channel', 1.2, 'MULTIPLIER', 1.2, 'LOCKED_SPEC', 'Multiplier for Control & Arousal high-engagement flow sessions'],
    ['FLOW_CHANNEL_MULT_RELAX', 'Pillar 4 / Flow Channel', 1.0, 'MULTIPLIER', 1.0, 'LOCKED_SPEC', 'Multiplier for Relaxation recovery/consolidation sessions'],
    ['FLOW_CHANNEL_MULT_DRIFT', 'Pillar 4 / Flow Channel', 0.8, 'MULTIPLIER', 0.8, 'LOCKED_SPEC', 'Multiplier for Boredom, Worry, Anxiety & Apathy sessions'],

    // Rows 12-17: Bloom's Taxonomy Gauntlet (6 Tiers)
    ['BLOOM_1_REMEMBERING', 'Pillar 4 / Bloom Gauntlet', 1.0, 'XP_MULT (25 XP gate)', 25, 'TIER_1', 'Recall facts & basic concepts (unlocks at >= 25 XP or Remembering verification)'],
    ['BLOOM_2_UNDERSTANDING', 'Pillar 4 / Bloom Gauntlet', 1.2, 'XP_MULT (100 XP gate)', 100, 'TIER_2', 'Articulate mental models clearly (unlocks at >= 100 XP or Understanding verification)'],
    ['BLOOM_3_APPLYING', 'Pillar 4 / Bloom Gauntlet', 1.5, 'XP_MULT (400 XP gate)', 400, 'TIER_3', 'Execute live in real-world missions (unlocks at >= 400 XP or Applying verification)'],
    ['BLOOM_4_ANALYZING', 'Pillar 4 / Bloom Gauntlet', 1.8, 'XP_MULT (900 XP gate)', 900, 'TIER_4', 'Deconstruct systems & isolate root causes (unlocks at >= 900 XP or Analyzing verification)'],
    ['BLOOM_5_EVALUATING', 'Pillar 4 / Bloom Gauntlet', 2.2, 'XP_MULT (1,600 XP gate)', 1600, 'TIER_5', 'Audit & stress-test complex architectures (unlocks at >= 1,600 XP or Evaluating verification)'],
    ['BLOOM_6_CREATING', 'Pillar 4 / Bloom Gauntlet', 3.0, 'XP_MULT (2,500 XP gate)', 2500, 'TIER_6', 'Ship original artifacts, code or essays (unlocks at >= 2,500 XP or Creating verification)'],

    // Rows 18-24: Voltron Pillars 0-6 (7 Live Coherence Locks)
    ['P0_VOLTRON_STATE (SHADOW_CLEAR)', 'Voltron / Pillar 0', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P0_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,50)),50)', '=IFERROR(XLOOKUP("P0_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"SHADOW_ADVISORY"),"SHADOW_ADVISORY")', 'Pillar 0 Shadow Self coherence lock (100 pts when SHADOW_CLEAR; 50 pts advisory)'],
    ['P1_VOLTRON_STATE (PEAK_BANDWIDTH)', 'Voltron / Pillar 1', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P1_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,55)),55)', '=IFERROR(XLOOKUP("P1_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"RECOVERY_CALIBRATION"),"RECOVERY_CALIBRATION")', 'Pillar 1 Health & Vitality coherence lock (100 pts when PEAK_BANDWIDTH)'],
    ['P2_VOLTRON_STATE (FORTRESS_ACTIVE)', 'Voltron / Pillar 2', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P2_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,55)),55)', '=IFERROR(XLOOKUP("P2_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"RUNWAY_BUILDING"),"RUNWAY_BUILDING")', 'Pillar 2 Wealth & Treasury coherence lock (100 pts when FORTRESS_ACTIVE)'],
    ['P3_VOLTRON_STATE (NETWORK_THRIVING)', 'Voltron / Pillar 3', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P3_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,55)),55)', '=IFERROR(XLOOKUP("P3_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"BOND_CALIBRATION"),"BOND_CALIBRATION")', 'Pillar 3 Relationships coherence lock (100 pts when NETWORK_THRIVING)'],
    ['P4_VOLTRON_STATE (CREATIVE_FLOW_UNLOCKED)', 'Voltron / Pillar 4', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P4_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,58.6)),58.6)', '=IFERROR(XLOOKUP("P4_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"CRAFT_BUILDING"),"CRAFT_BUILDING")', 'Pillar 4 Skills & Mission coherence lock (100 pts when CREATIVE_FLOW_UNLOCKED)'],
    ['P5_VOLTRON_STATE (EXPEDITION_READY)', 'Voltron / Pillar 5', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P5_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,45)),45)', '=IFERROR(XLOOKUP("P5_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"QUEST_BUILDING"),"QUEST_BUILDING")', 'Pillar 5 Experience & Legacy coherence lock (100 pts when EXPEDITION_READY)'],
    ['P6_VOLTRON_STATE (CENTERED_SYNTHESIS)', 'Voltron / Pillar 6', 100, 'COHERENCE_PTS', '=IFERROR(VALUE(XLOOKUP("P6_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$F$2:$F$400,50)),50)', '=IFERROR(XLOOKUP("P6_VOLTRON_STATE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$G$2:$G$400,"ALCHEMICAL_CALIBRATION"),"ALCHEMICAL_CALIBRATION")', 'Pillar 6 Esoteric Self coherence lock (100 pts when CENTERED_SYNTHESIS)'],

    // Rows 25-29: Governance, Synergy & AQAL Modifiers
    ['VOLTRON_COHERENCE_BUFF', 'Governance / Synergy', 0.25, 'XP_MULT_ADD', '=IF(B3>=4,0.25,0)', '=IF(B3>=4,"ACTIVE_SYNERGY","STANDBY")', '+0.25x global XP multiplier when >= 4 Voltron pillars lock simultaneously'],
    ['SYM_P2_SOVEREIGN_FORTRESS', 'Governance / Synergy', 0.15, 'XP_MULT_ADD', '=IF(F20="FORTRESS_ACTIVE",0.15,0)', '=IF(F20="FORTRESS_ACTIVE","ACTIVE_SYNERGY","STANDBY")', '+0.15x synergy multiplier when financial fortress & surplus rules hold'],
    ['SCAFFOLD_BOOST_DELTA', 'Governance / Bounded Cap', 20, 'SCORE_PTS_CAP', '=IFERROR(VALUE(XLOOKUP("SCAFFOLD_BOOST_DELTA",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$E$2:$E$400,0)),0)', 'BOUNDED_CAP_20', 'Strictly clamped 0 to +20.0 pts boost above raw Conscientiousness'],
    ['AQAL_COHERENCE_TARGET', 'AQAL / Quadrant Buff', 15, 'XP_PCT_BUFF', '=IFERROR(VALUE(XLOOKUP("AQAL_BALANCE_SCORE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$E$2:$E$400,0)),0)', '=IF(E28>=85,"COHERENCE","IMBALANCE")', '+15% Global XP gain when AQAL balance >= 85 and quadrant spread <= 25 pts'],
    ['AQAL_IMBALANCE_PENALTY', 'AQAL / Quadrant Debuff', -20, 'XP_COST_PCT', '=IFERROR(VALUE(XLOOKUP("AQAL_BALANCE_SCORE",SIGNAL_BUS!$A$2:$A$400,SIGNAL_BUS!$E$2:$E$400,0)),0)', '=IF(E29<60,"IMBALANCE","NOMINAL")', '+20% systemic XP cost when AQAL balance < 60 or quadrant spread > 25 pts']
  ];

  const startRow = 6;
  sh.getRange(startRow, 1, entries.length, 7).setValues(entries);

  const lr = sh.getLastRow();
  const lc = sh.getLastColumn();
  sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange('A1').setFontSize(12);
  sh.getRange('A3:G3').setFontSize(11);
  sh.getRange(startRow, 1, lr - startRow + 1, 1).setFontWeight('bold');
  sh.getRange(startRow, 1, lr - startRow + 1, lc)
    .setBorder(true, true, true, true, true, true, LEXICON_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const bgs = [];
  for (let r = startRow; r <= lr; r++) {
    bgs.push(new Array(lc).fill((r % 2 === 0) ? '#FFFFFF' : LEXICON_CFG.PALETTE.ZEBRA_BG));
  }
  sh.getRange(startRow, 1, lr - startRow + 1, lc).setBackgrounds(bgs);

  const rules = [];
  const badgeRange = sh.getRange(startRow, 6, lr - startRow + 1, 1);

  ['ACTIVE_SYNERGY', 'COHERENCE', 'PEAK_BANDWIDTH', 'FORTRESS_ACTIVE', 'NETWORK_THRIVING', 'CREATIVE_FLOW_UNLOCKED', 'EXPEDITION_READY', 'CENTERED_SYNTHESIS', 'SHADOW_CLEAR'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LEXICON_CFG.PALETTE.GREEN_BG)
      .setFontColor(LEXICON_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });

  ['LOCKED_SPEC', 'BOUNDED_CAP_20', 'NOMINAL', 'SHADOW_ADVISORY', 'RECOVERY_CALIBRATION', 'RUNWAY_BUILDING', 'BOND_CALIBRATION', 'CRAFT_BUILDING', 'QUEST_BUILDING', 'ALCHEMICAL_CALIBRATION', 'STANDBY', 'TIER_1', 'TIER_2', 'TIER_3', 'TIER_4', 'TIER_5', 'TIER_6'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LEXICON_CFG.PALETTE.AMBER_BG)
      .setFontColor(LEXICON_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });

  ['IMBALANCE', 'CRITICAL'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LEXICON_CFG.PALETTE.RED_BG)
      .setFontColor(LEXICON_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([badgeRange])
      .build());
  });

  sh.setConditionalFormatRules(rules);

  const colWidths = [310, 200, 145, 175, 165, 215, 455];
  for (let c = 1; c <= lc; c++) {
    sh.setColumnWidth(c, colWidths[c - 1] || 180);
  }

  SpreadsheetApp.flush();

  const result = {
    status: 'LIFEOS_LEXICON_BUILT',
    tab: LEXICON_CFG.TAB_NAME,
    entriesWritten: entries.length,
    timestampUtc: nowStr
  };
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

function resolveLexiconSpreadsheet_(title, propKey) {
  if (propKey) {
    const id = PropertiesService.getScriptProperties().getProperty(propKey);
    if (id) {
      try { return SpreadsheetApp.openById(id); } catch (e) {}
    }
  }
  const it = DriveApp.searchFiles(
    'title = "' + title.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  throw new Error('Could not locate spreadsheet: ' + title);
}

function tryResolveLexiconSpreadsheet_(title, propKey) {
  try {
    return resolveLexiconSpreadsheet_(title, propKey);
  } catch (e) {
    return null;
  }
}
