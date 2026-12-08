/**
 * ============================================================================
 * LIFE OS v3.3 — BIO_CORE EXPANDED RUBRIC GENERATOR & PROOF ENGINE
 * File: upgrade_bio_core_rubric_generator.gs
 * Target Workbook: LifeOS :: Brick :: BIO_CORE (ID: 1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA)
 * Hardened Edition (Schema 3.3.0):
 *   - Fixed BIO_RUB_04 key from "*SLEEP*HRS*" (unmatched!) -> exact XLOOKUP("SLEEP_HOURS")
 *   - Fixed BIO_RUB_07 signal key from BIO_RHR_EFFICIENCY -> live BIO_RHR_7D_AVG
 *   - Exact XLOOKUP bindings on DEEP_REM_MINS, SLEEP_HOURS, HRV_MS, STEPS, WORKOUT_MINS, TOTAL_BIOMETRIC_LOGS
 *   - Synchronizes ALL 4 downstream tabs (SKILL_TAXONOMY_MATRIX, SKILL_TREE, LEXICON, SCORING_ENGINE)
 *     to the new 11-column rubric coordinates (D3=Total_Rubric_XP, E3=Pct, F3=Rank, I=Status, J=XP)
 *   - Law 8 compliant: zero merged cells (OVERFLOW_CELL banner), live =NOW(), semantic badges
 * ============================================================================
 */

const BIO_RUB_CFG = {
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
  },
  CRITERIA: [
    {
      id: 'BIO_RUB_01',
      skill: 'Sleep Architecture & Restoration',
      criterion: 'Maintain Sleep Index >= 75 on 0–100 scale',
      bloom: 'Applying',
      mult: 1.5,
      baseXp: 55,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      condExpr: 'VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=75',
      targetDesc: 'Idx >= 75'
    },
    {
      id: 'BIO_RUB_02',
      skill: 'Sleep Architecture & Restoration',
      criterion: 'Achieve >= 120 mins combined Deep + REM sleep restoration',
      bloom: 'Evaluating',
      mult: 2.2,
      baseXp: 65,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("DEEP_REM_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      condExpr: 'IFERROR(VALUE(XLOOKUP("DEEP_REM_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=120',
      targetDesc: '>= 120 min'
    },
    {
      id: 'BIO_RUB_03',
      skill: 'Circadian & Chronotype Consistency',
      criterion: 'Reach Sleep Consistency >= 60% to stabilize Wolf chronotype',
      bloom: 'Analyzing',
      mult: 1.8,
      baseXp: 60,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      condExpr: 'VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=60',
      targetDesc: '>= 60.0%'
    },
    {
      id: 'BIO_RUB_04',
      skill: 'Circadian & Chronotype Consistency',
      criterion: 'Maintain baseline sleep duration >= 6.0 hrs average',
      bloom: 'Understanding',
      mult: 1.2,
      baseXp: 50,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("SLEEP_HOURS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      condExpr: 'IFERROR(VALUE(XLOOKUP("SLEEP_HOURS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=6',
      targetDesc: '>= 6.0 hrs'
    },
    {
      id: 'BIO_RUB_05',
      skill: 'HRV & Parasympathetic Readiness',
      criterion: 'Elevate HRV Recovery Readiness >= 55 via recovery & breathwork',
      bloom: 'Evaluating',
      mult: 2.2,
      baseXp: 65,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      condExpr: 'VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=55',
      targetDesc: '>= 55.0'
    },
    {
      id: 'BIO_RUB_06',
      skill: 'HRV & Parasympathetic Readiness',
      criterion: 'Record baseline HRV telemetry across active biometric logs',
      bloom: 'Remembering',
      mult: 1.0,
      baseXp: 45,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("HRV_MS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      condExpr: 'IFERROR(VALUE(XLOOKUP("HRV_MS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>0',
      targetDesc: '> 0 ms'
    },
    {
      id: 'BIO_RUB_07',
      skill: 'Cardiovascular Efficiency & RHR Control',
      criterion: 'Achieve RHR Efficiency >= 70 on 0–100 cardiovascular scale',
      bloom: 'Analyzing',
      mult: 1.8,
      baseXp: 60,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      condExpr: 'VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=70',
      targetDesc: '>= 70.0'
    },
    {
      id: 'BIO_RUB_08',
      skill: 'Aerobic Volume & Step Cadence',
      criterion: 'Sustain Activity Index >= 85 (athletic step & movement cadence)',
      bloom: 'Applying',
      mult: 1.5,
      baseXp: 55,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      condExpr: 'VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=85',
      targetDesc: '>= 85.0'
    },
    {
      id: 'BIO_RUB_09',
      skill: 'Aerobic Volume & Step Cadence',
      criterion: 'Maintain >= 7,500 average daily/window step volume',
      bloom: 'Analyzing',
      mult: 1.8,
      baseXp: 60,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("STEPS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      condExpr: 'IFERROR(VALUE(XLOOKUP("STEPS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=7500',
      targetDesc: '>= 7,500'
    },
    {
      id: 'BIO_RUB_10',
      skill: 'Metabolic Output & Training Load',
      criterion: 'Complete >= 60 workout minutes across conditioning sessions',
      bloom: 'Creating',
      mult: 3.0,
      baseXp: 70,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      condExpr: 'IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=60',
      targetDesc: '>= 60 min'
    },
    {
      id: 'BIO_RUB_11',
      skill: 'Body Mass & Somatic Stability',
      criterion: 'Log >= 30 total biometric records for longitudinal stability',
      bloom: 'Applying',
      mult: 1.5,
      baseXp: 50,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)',
      condExpr: 'IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=30',
      targetDesc: '>= 30 logs'
    },
    {
      id: 'BIO_RUB_12',
      skill: 'Biometric Telemetry & Cross-Pillar Hygiene',
      criterion: 'Reach Composite Readiness >= 65 and publish clean BIO_CORE signals',
      bloom: 'Creating',
      mult: 3.0,
      baseXp: 75,
      liveExpr: 'IFERROR(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
      condExpr: 'VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=65',
      targetDesc: '>= 65.0'
    }
  ]
};

function upgradeBioCoreRubricGenerator() {
  const ss = resolveBioRubWorkbook_();
  const rubInfo = buildExpandedBioRubricTab_(ss);
  const syncInfo = syncBioTabsFromRubrics_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'BIO_CORE_RUBRIC_GENERATOR_EXPANDED_AND_SYNCED',
    workbook: ss.getName(),
    schemaVersion: BIO_RUB_CFG.SCHEMA_VERSION,
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    rubricGenerator: rubInfo,
    downstreamSync: syncInfo
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedBioRubricTab_(ss) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:K1
  sh.getRange('A1:K1')
    .setBackground(BIO_RUB_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_RUB_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 BIO_CORE — EXPANDED BIOMETRIC RUBRIC & VERIFIED PROOF ENGINE (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria',
    'Verified_Count',
    'Pending_Count',
    'Total_Rubric_XP',
    'Rubric_Completion_Pct',
    'Proof_Rank',
    'Base_XP_Unit',
    'Max_Bloom_Mult',
    'Biometric_Skill_XP',
    'Combined_Bio_Pts',
    'Last_Synced_UTC'
  ]]).setBackground(BIO_RUB_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_RUB_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B50,"?*")',
    '=COUNTIF(I6:I50,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"PEAK_PHYSIOLOGY_PROOF",IF(E3>=45,"ACTIVE_CALIBRATION","SEEDING"))',
    50,
    3.0,
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!L6:L15),0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(BIO_RUB_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.00');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID',
    'Target_Skill',
    'Verifiable_Biometric_Criterion',
    'Bloom_Stage',
    'Live_Readout',
    'Target_Gate',
    'Bloom_Mult',
    'Readiness_Mult',
    'Status',
    'Rubric_XP',
    'Verification_Basis'
  ]]).setBackground(BIO_RUB_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_RUB_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = BIO_RUB_CFG.CRITERIA.map(function (c, idx) {
    const r = idx + 6;
    return [
      c.id,
      c.skill,
      c.criterion,
      c.bloom,
      '=' + c.liveExpr,
      c.targetDesc,
      c.mult,
      '=IFERROR(IF(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,64))>=75,1.20,IF(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,64))>=60,1.05,1.00)),1.00)',
      '=IFERROR(IF(' + c.condExpr + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      'Auto-evaluated from BIO_CALCULATIONS & SIGNALS_OUT (' + c.bloom + ' ' + c.mult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('#,##0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  sh.getRange(6, 9, rows.length, 1).setHorizontalAlignment('center');

  for (let i = 0; i < rows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 11).setBackground((i % 2 === 0) ? '#FFFFFF' : BIO_RUB_CFG.PALETTE.ZEBRA_BG);
  }

  sh.getRange(1, 1, 5 + rows.length, 11).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, 1 + rows.length, 11)
    .setBorder(true, true, true, true, true, true, BIO_RUB_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const badgeRanges = [sh.getRange('F3'), sh.getRange(6, 9, rows.length, 1)];
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('VERIFIED')
      .setBackground(BIO_RUB_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_RUB_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('PEAK_PHYSIOLOGY_PROOF')
      .setBackground(BIO_RUB_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_RUB_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('ACTIVE_CALIBRATION')
      .setBackground(BIO_RUB_CFG.PALETTE.AMBER_BG)
      .setFontColor(BIO_RUB_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('PENDING')
      .setBackground(BIO_RUB_CFG.PALETTE.AMBER_BG)
      .setFontColor(BIO_RUB_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges(badgeRanges)
      .build()
  ];
  sh.setConditionalFormatRules(rules);

  const widths = { 1: 115, 2: 245, 3: 325, 4: 135, 5: 105, 6: 105, 7: 95, 8: 115, 9: 115, 10: 105, 11: 310 };
  Object.keys(widths).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widths[c]);
  });

  return 'Expanded ' + tabName + ' (' + rows.length + ' verifiable criteria)';
}

function syncBioTabsFromRubrics_(ss) {
  const tax = ss.getSheetByName('🧬 SKILL_TAXONOMY_MATRIX');
  if (tax) {
    for (let r = 6; r <= 15; r++) {
      tax.getRange(r, 10).setFormula(
        '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))'
      );
    }
  }

  // Sync SKILL_TREE M3 (Rubric_Proof_Pct = E3) & Bloom Gauntlets G6:L15 (Status = Col I)
  const tree = ss.getSheetByName('🌳 SKILL_TREE');
  if (tree) {
    tree.getRange('M3').setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)');
    const blooms = [
      [7, 25, 'Remembering'],
      [8, 100, 'Understanding'],
      [9, 400, 'Applying'],
      [10, 900, 'Analyzing'],
      [11, 1600, 'Evaluating'],
      [12, 2500, 'Creating']
    ];
    for (let r = 6; r <= 15; r++) {
      blooms.forEach(function (b) {
        tree.getRange(r, b[0]).setFormula(
          '=IF(B' + r + '="","",OR(D' + r + '>=' + b[1] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"' + b[2] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED")>0))'
        );
      });
    }
  }

  // Sync SCORING_ENGINE F3 & D11 to new Rubric_Completion_Pct cell E3
  const eng = ss.getSheetByName('⚖️ SCORING_ENGINE');
  if (eng) {
    eng.getRange('F3').setFormula('=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.40)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.25)+(A3*0.35),1),0)');
    eng.getRange('D11').setFormula('=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.5)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.5),1),0)');
  }

  // Sync LEXICON C3 (Verified_Rubric_XP = D3) & R29 (RUBRIC_COMPLETION_PCT = E3 / F3)
  const lex = ss.getSheetByName('📖 LEXICON');
  if (lex) {
    lex.getRange('C3').setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)');
    const lr = lex.getLastRow();
    if (lr >= 6) {
      const colA = lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
      const idx = colA.indexOf('RUBRIC_COMPLETION_PCT');
      if (idx !== -1) {
        const rr = idx + 6;
        lex.getRange(rr, 3).setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)');
        lex.getRange(rr, 5).setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!B3&"/"&\'📐 RUBRIC_GENERATOR\'!A3,"0/12")');
        lex.getRange(rr, 6).setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!F3,"SEEDING")');
      }
    }
  }

  return 'Synced SKILL_TAXONOMY_MATRIX, SKILL_TREE, SCORING_ENGINE & LEXICON to 11-col RUBRIC_GENERATOR';
}

function resolveBioRubWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_RUB_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_RUB_CFG.TITLE_HINTS.length; i++) {
    const hint = BIO_RUB_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('BIO') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: BIO_CORE.');
}
