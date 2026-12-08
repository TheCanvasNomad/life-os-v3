/**
 * ============================================================================
 * LIFE OS v3.3 — BIO_CORE EXPANDED SCORING ENGINE & PROOF MATRIX
 * File: upgrade_bio_core_scoring_engine.gs
 * Target Workbook: LifeOS :: Brick :: BIO_CORE (ID: 1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA)
 * Hardened Edition (Schema 3.3.0):
 *   - Rebound BIO_CMP_04 from non-existent BIO_RHR_EFFICIENCY -> live BIO_RHR_7D_AVG
 *   - Prevented VALUE() false 0s on unit-suffixed strings (5.76 hrs, 23.5 ms, 68.5 bpm, 20.5%):
 *     Col D displays raw telemetry reading (SIGNALS_OUT!E) while Col E reads numeric 0–100 (SIGNALS_OUT!F)
 *   - Fixed table border span to cover all 6 component rows (R5:R11) + modifier block (R13:R14)
 *   - Law 8 compliant: zero merged cells (OVERFLOW_CELL banner), live =NOW(),
 *     and semantic Emerald/Amber/Crimson badges on both D3 (Gate_Status) and H6:H14
 * ============================================================================
 */

const BIO_ENG_CFG = {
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
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  }
};

function upgradeBioCoreScoringEngine() {
  const ss = resolveBioEngWorkbook_();
  const engInfo = buildExpandedBioScoringEngineTab_(ss);
  const syncInfo = syncBioTabsFromScoringEngine_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'BIO_CORE_SCORING_ENGINE_EXPANDED_AND_SYNCED',
    workbook: ss.getName(),
    schemaVersion: BIO_ENG_CFG.SCHEMA_VERSION,
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    scoringEngine: engInfo,
    downstreamSync: syncInfo
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedBioScoringEngineTab_(ss) {
  const tabName = '⚖️ SCORING_ENGINE';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(BIO_ENG_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_ENG_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('⚖️ BIO_CORE — 6-COMPONENT BIOMETRIC SCORING & PROOF ENGINE (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score',
    'Total_Component_Weight',
    'Mastery_Gate_Pct',
    'Gate_Status',
    'Local_Skill_XP',
    'Local_Proof_Score',
    'Readiness_Score_Ref',
    'Schema_Version',
    'Last_Synced_UTC'
  ]]).setBackground(BIO_ENG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_ENG_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,SUM(F6:F11)+E14)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"HIGH_READINESS",IF(A3>=45,"PROGRESSING","BUILDING")))',
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)',
    '=IFERROR(ROUND((' + rubRef + '!$D$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C13)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    BIO_ENG_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(BIO_ENG_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3:G3').setNumberFormat('0.0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID',
    'Biometric_Scoring_Component',
    'Weight_Pct',
    'Raw_Metric_Reading',
    'Normalized_0_100',
    'Weighted_Points',
    'Target_Gate_0_100',
    'Component_Status',
    'Scoring_Formula_&_Threshold_Spec'
  ]]).setBackground(BIO_ENG_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_ENG_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    [
      'BIO_CMP_01',
      'Sleep Architecture & Restoration',
      0.20,
      '=IFERROR(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,""),"")',
      '=IFERROR(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      '=ROUND(C6*E6,2)',
      85,
      '=IF(E6>=G6,"GATE_MET",IF(E6>=65,"ADEQUATE","NEEDS_RESTORATION"))',
      'Sleep index normalized 0–100 (20% weight; target >= 85)'
    ],
    [
      'BIO_CMP_02',
      'Circadian & Chronotype Consistency',
      0.15,
      '=IFERROR(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,""),"")',
      '=IFERROR(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      '=ROUND(C7*E7,2)',
      75,
      '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"IMPROVING","VOLATILE"))',
      'Sleep consistency % (15% weight; Wolf chronotype target >= 75%)'
    ],
    [
      'BIO_CMP_03',
      'HRV & Parasympathetic Readiness',
      0.20,
      '=IFERROR(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,""),"")',
      '=IFERROR(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      '=ROUND(C8*E8,2)',
      75,
      '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"IMPROVING","RECOVERY_NEEDED"))',
      'HRV recovery readiness score (20% weight; target >= 75)'
    ],
    [
      'BIO_CMP_04',
      'Cardiovascular Efficiency & RHR Control',
      0.15,
      '=IFERROR(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,""),"")',
      '=IFERROR(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      '=ROUND(C9*E9,2)',
      80,
      '=IF(E9>=G9,"GATE_MET",IF(E9>=60,"ADEQUATE","ELEVATED_RHR"))',
      'Resting HR efficiency score (15% weight; target >= 80)'
    ],
    [
      'BIO_CMP_05',
      'Aerobic Volume & Conditioning Load',
      0.20,
      '=IFERROR(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,""),"")',
      '=IFERROR(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      '=ROUND(C10*E10,2)',
      85,
      '=IF(E10>=G10,"GATE_MET",IF(E10>=65,"ADEQUATE","LOW_LOAD"))',
      'Activity index across steps & training load (20% weight; target >= 85)'
    ],
    [
      'BIO_CMP_06',
      'Skill Tree & Rubric Mastery Index',
      0.10,
      '=IFERROR(ROUND((' + rubRef + '!$D$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C13)*20)*0.5),1),0)',
      '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))',
      '=ROUND(C11*E11,2)',
      80,
      '=IF(E11>=G11,"GATE_MET",IF(E11>=50,"PROGRESSING","SEEDING"))',
      '50% Verified Rubric % + 50% Skill Tree Level progress (10% weight)'
    ]
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C11').setNumberFormat('0.0%');
  sh.getRange('E6:G11').setNumberFormat('0.0');
  sh.getRange('D11').setNumberFormat('0.0');

  sh.getRange('A13:I13').setValues([[
    'MOD_ID',
    'Systemic_Modifier_Name',
    'Weight_Or_Rule',
    'Raw_Signal',
    'Pts_Adjustment',
    'Running_Subtotal',
    'Coherence_Rule',
    'Modifier_Status',
    'Modifier_Formula_Spec'
  ]]).setBackground(BIO_ENG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_ENG_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(13, 24);

  sh.getRange('A14:I14').setValues([[
    'BIO_MOD_01',
    'Readiness Coherence Bonus / Drag',
    '+/-5.0 PTS',
    '=G3',
    '=IF(D14>=80,5,IF(D14<45,-5,0))',
    '=ROUND(SUM(F6:F11)+E14,2)',
    '80+ / <45',
    '=IF(E14>0,"COHERENCE_BOOST",IF(E14<0,"RECOVERY_DRAG","NEUTRAL"))',
    '+5.0 pts when Readiness >= 80; -5.0 pts when Readiness < 45'
  ]]).setFontWeight('bold').setBackground(BIO_ENG_CFG.PALETTE.KPI_BG);
  sh.setRowHeight(14, 26);
  sh.getRange('D14:F14').setNumberFormat('0.0');

  for (let i = 0; i < compRows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 9).setBackground((i % 2 === 0) ? '#FFFFFF' : BIO_ENG_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, 14, 9).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, 7, 9).setBorder(true, true, true, true, true, true, BIO_ENG_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(13, 1, 2, 9).setBorder(true, true, true, true, true, true, BIO_ENG_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const badgeRanges = [sh.getRange('D3'), sh.getRange('H6:H14')];
  const rules = [];
  ['GATE_MET', 'COHERENCE_BOOST', 'MASTERED', 'HIGH_READINESS'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_ENG_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_ENG_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build());
  });
  ['ADEQUATE', 'IMPROVING', 'PROGRESSING', 'NEUTRAL'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_ENG_CFG.PALETTE.AMBER_BG)
      .setFontColor(BIO_ENG_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build());
  });
  ['NEEDS_RESTORATION', 'VOLATILE', 'RECOVERY_NEEDED', 'ELEVATED_RHR', 'LOW_LOAD', 'SEEDING', 'RECOVERY_DRAG', 'BUILDING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_ENG_CFG.PALETTE.RED_BG)
      .setFontColor(BIO_ENG_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build());
  });
  sh.setConditionalFormatRules(rules);

  const widths = { 1: 120, 2: 265, 3: 115, 4: 130, 5: 125, 6: 125, 7: 120, 8: 175, 9: 360 };
  Object.keys(widths).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widths[c]);
  });

  return 'Expanded ' + tabName + ' (6 weighted components = 100.0% + coherence modifier)';
}

function syncBioTabsFromScoringEngine_(ss) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (out && out.getLastRow() >= 2) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const idxProof = keys.indexOf('BIO_CORE_PROOF_SCORE');
    if (idxProof !== -1) {
      const r = idxProof + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)').setNumberFormat('0.0');
      out.getRange(r, 6).setFormula('=E' + r).setNumberFormat('0.0');
      out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
  }
  return 'Synced BIO_CORE_PROOF_SCORE in SIGNALS_OUT with SCORING_ENGINE';
}

function resolveBioEngWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_ENG_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_ENG_CFG.TITLE_HINTS.length; i++) {
    const hint = BIO_ENG_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('BIO') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: BIO_CORE.');
}
