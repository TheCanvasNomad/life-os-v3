/**
 * ============================================================================
 * LIFE OS v3.3 — BIO_CORE EXPANDED SKILL TAXONOMY MATRIX ENGINE
 * File: upgrade_bio_core_skill_taxonomy.gs
 * Target Workbook: LifeOS :: Brick :: BIO_CORE (ID: 1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA)
 * Hardened Edition (Schema 3.3.0):
 *   - Fixed XP_Share_Pct denominator from $L$3 (Schema_Version string!) -> $F$3 (Grand_Total_Passive_XP)
 *   - Fixed SKILL_TREE downstream row sync from B(r-4) -> B(r) (exact B6:B15 alignment)
 *   - Preserved unmerged SKILL_TREE KPI layout (C3=Mean_Level, D3=Total_Biometric_XP)
 *   - Rebound BIO_TAX_04 to live SIGNALS_OUT key BIO_RHR_7D_AVG & exact BIO_CALCULATIONS XLOOKUPs
 *   - Law 8 compliant: zero merged cells (OVERFLOW_CELL executive banner), live =NOW(),
 *     and semantic Emerald/Crimson badges on Delta_Vs_Target
 * ============================================================================
 */

const BIO_TAX_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: BIO_CORE',
    'LifeOS :: Brick :: BIO_Core',
    'BIO_CORE'
  ],
  PROP_KEY: 'BIO_CORE_ID',
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS_feed_hub'
  ],
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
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
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  },
  TAXONOMY_ROWS: [
    {
      id: 'BIO_TAX_01',
      name: 'Sleep Architecture & Restoration',
      cat: 'Circadian & Sleep',
      drivers: 'BIO_SLEEP_INDEX + DEEP_REM_MINS',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      targetVal: 75,
      seedXp: 120,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,60))*3.5)+(MIN(250,IFERROR(VALUE(XLOOKUP("DEEP_REM_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,120)),120)*1.5))'
    },
    {
      id: 'BIO_TAX_02',
      name: 'Circadian & Chronotype Consistency',
      cat: 'Circadian & Sleep',
      drivers: 'BIO_SLEEP_CONSISTENCY + Sleep Hours',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      targetVal: 60,
      seedXp: 100,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,25))*4.0)+(IF(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=60,200,50))'
    },
    {
      id: 'BIO_TAX_03',
      name: 'HRV & Parasympathetic Readiness',
      cat: 'Autonomic Recovery',
      drivers: 'BIO_HRV_RECOVERY + HRV_MS',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      targetVal: 55,
      seedXp: 110,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,30))*4.0)+(IF(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=55,220,60))'
    },
    {
      id: 'BIO_TAX_04',
      name: 'Cardiovascular Efficiency & RHR Control',
      cat: 'Cardiovascular',
      drivers: 'BIO_RHR_7D_AVG Efficiency + RESTING_HR',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      targetVal: 70,
      seedXp: 120,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,45))*3.5)+(IF(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=70,180,80))'
    },
    {
      id: 'BIO_TAX_05',
      name: 'Aerobic Volume & Step Cadence',
      cat: 'Athletic Conditioning',
      drivers: 'BIO_ACTIVITY_INDEX + STEPS (7D/30D)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      targetVal: 85,
      seedXp: 150,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,85))*4.5)+(IF(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=85,250,100))'
    },
    {
      id: 'BIO_TAX_06',
      name: 'Metabolic Output & Training Load',
      cat: 'Athletic Conditioning',
      drivers: 'BIO_ACTIVITY_INDEX + WORKOUT_MINS',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      targetVal: 60,
      seedXp: 130,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,80))*3.0)+(MIN(300,IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,60)),60)*2.5))'
    },
    {
      id: 'BIO_TAX_07',
      name: 'Body Mass & Somatic Stability',
      cat: 'Body Composition',
      drivers: 'TOTAL_BIOMETRIC_LOGS + LATEST_WEIGHT_LBS',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      targetVal: 30,
      seedXp: 110,
      bioXpExpr: '(MIN(400,IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,100)),100)*2.5))+150'
    },
    {
      id: 'BIO_TAX_08',
      name: 'Biometric Telemetry & Cross-Pillar Hygiene',
      cat: 'Systems Synthesis',
      drivers: 'BIO_READINESS_SCORE + P1_HEALTH_BASE_SCORE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      targetVal: 75,
      seedXp: 140,
      bioXpExpr: '(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,64))*4.0)+(VALUE(XLOOKUP("P1_HEALTH_BASE_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))*2.0)'
    }
  ]
};

function upgradeBioCoreSkillTaxonomy() {
  const ss = resolveBioTaxonomyWorkbook_();
  const taxInfo = buildExpandedBioTaxonomyTab_(ss);
  const syncInfo = syncDownstreamBioTabsFromTaxonomy_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'BIO_CORE_SKILL_TAXONOMY_EXPANDED_AND_SYNCED',
    workbook: ss.getName(),
    schemaVersion: BIO_TAX_CFG.SCHEMA_VERSION,
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    taxonomy: taxInfo,
    downstreamSync: syncInfo
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedBioTaxonomyTab_(ss) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:M1
  sh.getRange('A1:M1')
    .setBackground(BIO_TAX_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_TAX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('🧬 BIO_CORE — EXPANDED BIOMETRIC SKILL TAXONOMY & XP ATTRIBUTION MATRIX (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:M2').setValues([[
    'Tracked_Skills',
    'Total_Seed_XP',
    'Biometric_Telemetry_XP',
    'Verified_Rubric_XP',
    'Manual_AddOn_XP',
    'Grand_Total_Passive_XP',
    'Avg_Skill_XP',
    'Skills_At_Or_Above_Target',
    'Top_XP_Skill',
    'Engine_Score_0_100',
    'Bio_Proof_Score',
    'Schema_Version',
    'Last_Synced_UTC'
  ]]).setBackground(BIO_TAX_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_TAX_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:M3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=SUM(H6:H15)',
    '=SUM(I6:I15)',
    '=SUM(J6:J15)',
    '=SUM(K6:K15)',
    '=SUM(L6:L15)',
    '=IFERROR(ROUND(AVERAGE(L6:L13),0),0)',
    '=COUNTIF(G6:G13,">=0")&"/8"',
    '=IFERROR(INDEX(B6:B13,MATCH(MAX(L6:L13),L6:L13,0)),"")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    BIO_TAX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(BIO_TAX_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('J3:K3').setNumberFormat('0.0');
  sh.getRange('M3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:M5').setValues([[
    'Skill_ID',
    'Biometric_Skill_Name',
    'Domain_Category',
    'Telemetry_Drivers',
    'Live_Metric',
    'Target_Gate',
    'Delta_Vs_Target',
    'Seed_XP',
    'Biometric_XP',
    'Rubric_XP',
    'Manual_AddOn_XP',
    'Total_Passive_XP',
    'XP_Share_Pct'
  ]]).setBackground(BIO_TAX_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_TAX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = BIO_TAX_CFG.TAXONOMY_ROWS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < BIO_TAX_CFG.TAXONOMY_ROWS.length;
    const item = isCore ? BIO_TAX_CFG.TAXONOMY_ROWS[idx] : null;

    rows.push([
      isCore ? item.id : ('BIO_ADDON_' + (idx - BIO_TAX_CFG.TAXONOMY_ROWS.length + 1)),
      isCore ? item.name : '',
      isCore ? item.cat : 'Custom / Add-On',
      isCore ? item.drivers : 'Manual / Rubric / Flow',
      isCore ? ('=' + item.liveExpr) : '',
      isCore ? item.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(E' + r + '="",F' + r + '=""),"",ROUND(E' + r + '-F' + r + ',1)))',
      isCore ? item.seedXp : 0,
      isCore ? ('=IFERROR(ROUND(' + item.bioXpExpr + ',0),0)') : 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",H' + r + '+I' + r + '+J' + r + '+K' + r + ')',
      '=IF(B' + r + '="","",IFERROR(L' + r + '/MAX(1,$F$3),0))'
    ]);
  }

  sh.getRange(6, 1, rows.length, 13).setValues(rows);
  sh.getRange(6, 5, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 8, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 13, rows.length, 1).setNumberFormat('0.0%');

  for (let i = 0; i < rows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 13).setBackground((i % 2 === 0) ? '#FFFFFF' : BIO_TAX_CFG.PALETTE.ZEBRA_BG);
  }

  sh.getRange(1, 1, 5 + rows.length, 13).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, 1 + rows.length, 13)
    .setBorder(true, true, true, true, true, true, BIO_TAX_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const deltaRange = sh.getRange(6, 7, rows.length, 1);
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberGreaterThanOrEqualTo(0)
      .setBackground(BIO_TAX_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_TAX_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([deltaRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberLessThan(0)
      .setBackground(BIO_TAX_CFG.PALETTE.RED_BG)
      .setFontColor(BIO_TAX_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([deltaRange])
      .build()
  ];
  sh.setConditionalFormatRules(rules);

  const widths = {
    1: 115, 2: 265, 3: 165, 4: 245, 5: 95, 6: 90, 7: 115,
    8: 85, 9: 110, 10: 95, 11: 115, 12: 125, 13: 110
  };
  Object.keys(widths).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widths[c]);
  });

  return 'Expanded ' + tabName + ' (' + BIO_TAX_CFG.TAXONOMY_ROWS.length + ' biometric skills + 2 add-on slots)';
}

function syncDownstreamBioTabsFromTaxonomy_(ss) {
  const tree = ss.getSheetByName('🌳 SKILL_TREE');
  if (tree) {
    tree.getRange('D3').setFormula('=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)');
    for (let r = 6; r <= 15; r++) {
      tree.getRange(r, 2).setFormula('=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r);
      tree.getRange(r, 4).setFormula(
        '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0))'
      );
    }
  }

  const rub = ss.getSheetByName('📐 RUBRIC_GENERATOR');
  if (rub) {
    rub.getRange('H3').setFormula('=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)');
  }

  const lex = ss.getSheetByName('📖 LEXICON');
  if (lex) {
    lex.getRange('B3').setFormula('=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)');
    for (let r = 6; r <= 13; r++) {
      lex.getRange(r, 3).setFormula(
        '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0)'
      );
    }
  }

  const eng = ss.getSheetByName('⚖️ SCORING_ENGINE');
  if (eng) {
    eng.getRange('E3').setFormula('=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)');
  }

  return 'Synchronized SKILL_TREE, RUBRIC_GENERATOR, LEXICON & SCORING_ENGINE with expanded taxonomy';
}

function resolveBioTaxonomyWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_TAX_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_TAX_CFG.TITLE_HINTS.length; i++) {
    const hint = BIO_TAX_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('BIO') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: BIO_CORE.');
}
