/**
 * ============================================================================
 * LIFE OS v3.3 — BIO_CORE BIOMETRIC SKILL TREE & LAW 9 FULL-SYNC UPGRADER
 * File: upgrade_bio_core_skill_tree.gs
 * Target Workbook: LifeOS :: Brick :: BIO_CORE (ID: 1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA)
 * Hardened Edition (Schema 3.3.0):
 *   - Fixed BIO_SKL_04 signal key from non-existent BIO_RHR_EFFICIENCY -> live BIO_RHR_7D_AVG
 *   - Uses exact XLOOKUP against live BIO_CALCULATIONS keys (DEEP_REM_MINS, WORKOUT_MINS, TOTAL_BIOMETRIC_LOGS)
 *   - Law 8 compliant: zero merged cells (uses OVERFLOW_CELL banners & clean unmerged KPI strip)
 *   - Live =NOW() timestamps across 🌳 SKILL_TREE, 📖 LEXICON, ⚖️ SCORING_ENGINE & SIGNALS_OUT
 *   - Updates MODULE_META to Schema 3.3.0 and preserves all Hub SIGNAL_BUS IMPORTRANGE coordinates
 * ============================================================================
 */

const BIO_SKILL_CFG = {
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
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  SKILLS: [
    {
      id: 'BIO_SKL_01',
      cat: 'Circadian & Sleep',
      name: 'Sleep Architecture & Restoration',
      driverLabel: 'BIO_SLEEP_INDEX + DEEP_REM_MINS',
      seedXp: 120,
      volExpr: '(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,60))*3.5)',
      qualExpr: '(MIN(250,IFERROR(VALUE(XLOOKUP("DEEP_REM_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,120)),120)*1.5))',
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 55,
      criterion: 'Achieve Sleep Index >= 75 and >= 120 min combined Deep + REM restorative sleep',
      verifyExpr: 'AND(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=75,IFERROR(VALUE(XLOOKUP("DEEP_REM_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=120)',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=75,"Gate Met — Push toward 8h duration (cur: "&ROUND(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&")","Raise Sleep Index >= 75 (cur: "&ROUND(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&")")'
    },
    {
      id: 'BIO_SKL_02',
      cat: 'Circadian & Sleep',
      name: 'Circadian & Chronotype Consistency',
      driverLabel: 'BIO_SLEEP_CONSISTENCY (Wolf Anchor)',
      seedXp: 100,
      volExpr: '(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,25))*4.0)',
      qualExpr: '(IF(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=60,200,50))',
      bloom: 'Analyzing',
      tierMult: 1.8,
      baseXp: 60,
      criterion: 'Stabilize sleep/wake midpoint variance so Sleep Consistency reaches >= 60%',
      verifyExpr: 'VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=60',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=60,"Chronotype Locked (>=60%)","PRIORITY FIX: Raise Sleep Consistency >= 60% (cur: "&ROUND(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&"%)")'
    },
    {
      id: 'BIO_SKL_03',
      cat: 'Autonomic Recovery',
      name: 'HRV & Parasympathetic Readiness',
      driverLabel: 'BIO_HRV_RECOVERY (0–100)',
      seedXp: 110,
      volExpr: '(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,30))*4.0)',
      qualExpr: '(IF(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=55,220,60))',
      bloom: 'Evaluating',
      tierMult: 2.2,
      baseXp: 65,
      criterion: 'Sustain vagal recovery & breathwork downregulation for HRV Recovery >= 55',
      verifyExpr: 'VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=55',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=55,"Parasympathetic Ready (>=55)","PRIORITY FIX: Raise HRV Recovery >= 55 (cur: "&ROUND(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&")")'
    },
    {
      id: 'BIO_SKL_04',
      cat: 'Cardiovascular',
      name: 'Cardiovascular Efficiency & RHR Control',
      driverLabel: 'BIO_RHR_7D_AVG Normalized Efficiency (0–100)',
      seedXp: 120,
      volExpr: '(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,45))*3.5)',
      qualExpr: '(IF(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=70,180,80))',
      bloom: 'Analyzing',
      tierMult: 1.8,
      baseXp: 60,
      criterion: 'Improve Resting Heart Rate efficiency score >= 70 toward athletic <= 55 bpm baseline',
      verifyExpr: 'VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=70',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=70,"Cardio Efficiency Locked","Lower RHR to reach Efficiency >= 70 (cur: "&ROUND(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&")")'
    },
    {
      id: 'BIO_SKL_05',
      cat: 'Athletic Conditioning',
      name: 'Aerobic Volume & Step Cadence',
      driverLabel: 'BIO_ACTIVITY_INDEX (0–100)',
      seedXp: 150,
      volExpr: '(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,85))*4.5)',
      qualExpr: '(IF(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=85,250,100))',
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 55,
      criterion: 'Maintain high daily step cadence & aerobic movement (Activity Index >= 85)',
      verifyExpr: 'VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=85',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=85,"ATHLETIC_FLOW Active ("&ROUND(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&")","Push Activity Index >= 85")'
    },
    {
      id: 'BIO_SKL_06',
      cat: 'Athletic Conditioning',
      name: 'Metabolic Output & Training Load',
      driverLabel: 'BIO_ACTIVITY_INDEX + WORKOUT_MINS',
      seedXp: 130,
      volExpr: '(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,80))*3.0)',
      qualExpr: '(MIN(300,IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,60)),60)*2.5))',
      bloom: 'Creating',
      tierMult: 3.0,
      baseXp: 70,
      criterion: 'Execute structured conditioning sessions (>= 60 min/day avg active mins) balanced with recovery',
      verifyExpr: 'IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=60',
      bottleneckExpr: 'IF(IFERROR(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=60,"Training Load Verified ("&ROUND(VALUE(XLOOKUP("WORKOUT_MINS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)&" min)","Log >= 60 workout mins")'
    },
    {
      id: 'BIO_SKL_07',
      cat: 'Body Composition',
      name: 'Body Mass & Somatic Stability',
      driverLabel: 'TOTAL_BIOMETRIC_LOGS Continuity',
      seedXp: 110,
      volExpr: '(MIN(400,IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,100)),100)*2.5))',
      qualExpr: 150,
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 50,
      criterion: 'Maintain consistent wearable & body-mass telemetry (>= 30 logged biometric records)',
      verifyExpr: 'IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=30',
      bottleneckExpr: 'IF(IFERROR(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)>=30,"Telemetry Stream Verified ("&ROUND(VALUE(XLOOKUP("TOTAL_BIOMETRIC_LOGS",BIO_CALCULATIONS!$A$2:$A$30,BIO_CALCULATIONS!$B$2:$B$30,0)),0)&" logs)","Reach >= 30 biometric logs")'
    },
    {
      id: 'BIO_SKL_08',
      cat: 'Systems Synthesis',
      name: 'Biometric Telemetry & Cross-Pillar Hygiene',
      driverLabel: 'BIO_READINESS_SCORE + P1_HEALTH_BASE_SCORE',
      seedXp: 140,
      volExpr: '(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,64))*4.0)',
      qualExpr: '(VALUE(XLOOKUP("P1_HEALTH_BASE_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))*2.0)',
      bloom: 'Creating',
      tierMult: 3.0,
      baseXp: 75,
      criterion: 'Synthesize wearable readiness into Pillar 1 Health & Human Design strategy with zero errors',
      verifyExpr: 'VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=60',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))>=75,"PEAK_BANDWIDTH Synced","Raise Composite Readiness >= 75 (cur: "&ROUND(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),1)&")")'
    }
  ]
};

function upgradeBioCoreSkillTree() {
  const ss = resolveBioCoreWorkbook_();
  const hubSs = tryResolveHubForBioCore_();
  const busSheet = hubSs ? hubSs.getSheetByName('SIGNAL_BUS') : null;

  const taxInfo = buildBioTaxonomyMatrix_(ss);
  const rubInfo = buildBioRubricGenerator_(ss);
  const treeInfo = buildBeautifiedBioSkillTree_(ss);
  const lexInfo = buildBioLexicon_(ss);
  const engInfo = syncBioScoringEngine_(ss);
  const calcInfo = syncBioCalculationsLaw9Block_(ss);
  const metaInfo = syncBioModuleMeta_(ss);
  const sigInfo = syncBioSignalsOut_(ss, busSheet);

  SpreadsheetApp.flush();

  const report = {
    status: 'BIO_CORE_SKILL_TREE_AND_LAW9_UPGRADED',
    workbook: ss.getName(),
    schemaVersion: BIO_SKILL_CFG.SCHEMA_VERSION,
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    taxonomy: taxInfo,
    rubricGenerator: rubInfo,
    skillTree: treeInfo,
    lexicon: lexInfo,
    scoringEngine: engInfo,
    calculations: calcInfo,
    moduleMeta: metaInfo,
    signalsOut: sigInfo
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildBioTaxonomyMatrix_(ss) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  sh.getRange('A1:K1').setValues([[
    'Skill_ID',
    'Skill_Name',
    'Skill_Category',
    'Biometric_Driver_Source',
    'Seed_XP',
    'Live_Biometric_XP',
    'Quality_Bonus_XP',
    'Rubric_Earned_XP',
    'Manual_AddOn_XP',
    'Calculated_Base_XP',
    'Total_Passive_XP'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = BIO_SKILL_CFG.SKILLS.map(function (sk, idx) {
    const r = idx + 2;
    return [
      sk.id,
      sk.name,
      sk.cat,
      sk.driverLabel,
      sk.seedXp,
      '=IFERROR(ROUND(' + sk.volExpr + ',0),0)',
      '=IFERROR(ROUND(' + sk.qualExpr + ',0),0)',
      '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED"),0)',
      0,
      '=E' + r + '+F' + r + '+G' + r + '+I' + r,
      '=E' + r + '+F' + r + '+G' + r + '+H' + r + '+I' + r
    ];
  });

  for (let extra = 0; extra < 2; extra++) {
    const r = 2 + BIO_SKILL_CFG.SKILLS.length + extra;
    rows.push([
      'BIO_ADDON_' + (extra + 1),
      '',
      'Custom / Add-On',
      'Manual / Rubric',
      0,
      0,
      0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+I' + r + ')',
      '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+H' + r + '+I' + r + ')'
    ]);
  }

  sh.getRange(2, 1, rows.length, 11).setValues(rows);
  sh.getRange(2, 5, rows.length, 7).setNumberFormat('#,##0');

  styleStandardSheetGrid_(sh, 2, 11);
  return 'Built 8-skill + 2-addon ' + tabName;
}

function buildBioRubricGenerator_(ss) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 BIO_CORE — BIOMETRIC RUBRIC GENERATOR & PROOF ENGINE (LAW 9 · v3.3.0)');

  sh.getRange('A2:I2').setValues([[
    'Total_Criteria',
    'Verified_Count',
    'Total_Rubric_XP',
    'Rubric_Completion_Pct',
    'Rubric_Rank',
    'Base_XP_Unit',
    'Creating_Mult',
    'Bio_Skill_XP_Total',
    'Combined_Bio_Pts'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=COUNTA(B6:B50)',
    '=COUNTIF(H6:H50,"VERIFIED")',
    '=SUM(I6:I50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(D3>=75,"PEAK_PHYSIOLOGY_PROOF",IF(D3>=45,"ACTIVE_CALIBRATION","SEEDING"))',
    50,
    3.0,
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15),0)',
    '=C3+H3'
  ]]).setFontWeight('bold').setBackground(BIO_SKILL_CFG.PALETTE.KPI_BG);

  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3').setNumberFormat('0.0');
  sh.getRange('H3:I3').setNumberFormat('#,##0');

  sh.getRange('A5:I5').setValues([[
    'Rubric_ID',
    'Skill_Name',
    'Verifiable_Biometric_Criterion',
    'Bloom_Stage',
    'Bloom_Mult',
    'Base_XP',
    'Readiness_Mult',
    'Verification_Status',
    'Rubric_Row_XP'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = BIO_SKILL_CFG.SKILLS.map(function (sk, idx) {
    const r = idx + 6;
    return [
      'BIO_RUB_' + String(idx + 1).padStart(2, '0'),
      sk.name,
      sk.criterion,
      sk.bloom,
      sk.tierMult,
      sk.baseXp,
      '=IFERROR(IF(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,64))>=75,1.15,1.0),1.0)',
      '=IFERROR(IF(' + sk.verifyExpr + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(H' + r + '))="VERIFIED",ROUND(E' + r + '*F' + r + '*G' + r + ',0),0)'
    ];
  });

  sh.getRange(6, 1, rows.length, 9).setValues(rows);
  sh.getRange(6, 5, rows.length, 3).setNumberFormat('0.00');
  sh.getRange(6, 9, rows.length, 1).setNumberFormat('#,##0');

  styleStandardSheetGrid_(sh, 6, 9);
  applyStatusBadgeFormatting_(sh.getRange(6, 8, rows.length, 1));
  return 'Built 8-criterion ' + tabName;
}

function buildBeautifiedBioSkillTree_(ss) {
  const tabName = '🌳 SKILL_TREE';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:O1
  sh.getRange('A1:O1')
    .setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('🩺 BIO_CORE — BIOMETRIC, RECOVERY & CONDITIONING SKILL TREE (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  // Law 8 compliant unmerged KPI strip across A2:O3
  sh.getRange('A2:O2').setValues([[
    'Active_Bio_Skills', 'Top_Mastery_Skill', 'Mean_Level', 'Total_Biometric_XP', 'Gauntlets_Cleared',
    'Bio_Proof_Score', 'Readiness_Score', 'Sleep_Index', 'Sleep_Consistency', 'HRV_Recovery',
    'RHR_Efficiency', 'Activity_Index', 'Rubric_Proof_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=IFERROR(INDEX(B6:B13,MATCH(MAX(D6:D13),D6:D13,0)),"")',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(SUM(D6:D15),0)',
    '=SUMPRODUCT(--(G6:L13=TRUE))&"/"&(COUNTA(B6:B13)*6)',
    '=IFERROR(VALUE(XLOOKUP("BIO_CORE_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_SLEEP_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_SLEEP_CONSISTENCY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_HRV_RECOVERY",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_RHR_7D_AVG",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_ACTIVITY_INDEX",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    BIO_SKILL_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('F3:M3').setNumberFormat('0.0');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'Skill_Category',
    'Biometric_Skill_Name',
    'Level',
    'Total_XP',
    'Next_Lvl_XP',
    'Level_Progress_Bar',
    'Remembering',
    'Understanding',
    'Applying',
    'Analyzing',
    'Evaluating',
    'Creating',
    'Gauntlet',
    'Mastery_Status',
    'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = BIO_SKILL_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const taxRow = 2 + idx;
    const isCore = idx < BIO_SKILL_CFG.SKILLS.length;
    const sk = isCore ? BIO_SKILL_CFG.SKILLS[idx] : null;

    const catCell = isCore ? sk.cat : 'Custom / Add-On';
    const nameCell = isCore ? sk.name : '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + taxRow;
    const bottleneckCell = isCore
      ? '=' + sk.bottleneckExpr
      : '=IF(B' + r + '="","Add custom biometric skill in SKILL_TAXONOMY_MATRIX","Next level at "&E' + r + '&" XP")';

    rows.push([
      catCell,
      nameCell,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))',
      '=IF(B' + r + '="","",OR(D' + r + '>=25,COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"Remembering",\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED")>0))',
      '=IF(B' + r + '="","",OR(D' + r + '>=100,COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"Understanding",\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED")>0))',
      '=IF(B' + r + '="","",OR(D' + r + '>=400,COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"Applying",\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED")>0))',
      '=IF(B' + r + '="","",OR(D' + r + '>=900,COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"Analyzing",\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED")>0))',
      '=IF(B' + r + '="","",OR(D' + r + '>=1600,COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"Evaluating",\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED")>0))',
      '=IF(B' + r + '="","",OR(D' + r + '>=2500,COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"Creating",\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED")>0))',
      '=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")',
      '=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))',
      bottleneckCell
    ]);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  sh.getRange(6, 3, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(6, 7, rows.length, 7).setHorizontalAlignment('center');
  sh.getRange(6, 14, rows.length, 1).setHorizontalAlignment('center');

  for (let i = 0; i < rows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 26);
    const bg = (i % 2 === 0) ? '#FFFFFF' : BIO_SKILL_CFG.PALETTE.ZEBRA_BG;
    sh.getRange(r, 1, 1, 15).setBackground(bg);
  }

  sh.getRange(1, 1, 5 + rows.length, 15).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, 1 + rows.length, 15)
    .setBorder(true, true, true, true, true, true, BIO_SKILL_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const cfRules = [];
  const bloomRange = sh.getRange(6, 7, rows.length, 6);
  cfRules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G6=TRUE')
    .setBackground(BIO_SKILL_CFG.PALETTE.GREEN_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([bloomRange])
    .build());
  cfRules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G6=FALSE')
    .setBackground(BIO_SKILL_CFG.PALETTE.SLATE_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.SLATE_FG)
    .setRanges([bloomRange])
    .build());

  const statusRange = sh.getRange(6, 14, rows.length, 1);
  [
    ['SOVEREIGN_MASTER', BIO_SKILL_CFG.PALETTE.AMBER_BG, BIO_SKILL_CFG.PALETTE.AMBER_FG],
    ['ADEPT', BIO_SKILL_CFG.PALETTE.GREEN_BG, BIO_SKILL_CFG.PALETTE.GREEN_FG],
    ['PRACTITIONER', BIO_SKILL_CFG.PALETTE.BLUE_BG, BIO_SKILL_CFG.PALETTE.BLUE_FG],
    ['NOVICE', BIO_SKILL_CFG.PALETTE.SLATE_BG, BIO_SKILL_CFG.PALETTE.SLATE_FG]
  ].forEach(function (spec) {
    cfRules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(spec[0])
      .setBackground(spec[1])
      .setFontColor(spec[2])
      .setBold(true)
      .setRanges([statusRange])
      .build());
  });

  sh.setConditionalFormatRules(cfRules);

  const colWidths = {
    1: 165, 2: 265, 3: 75, 4: 105, 5: 100, 6: 145,
    7: 105, 8: 110, 9: 95, 10: 95, 11: 95, 12: 95,
    13: 90, 14: 145, 15: 340
  };
  Object.keys(colWidths).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), colWidths[c]);
  });

  const plainTree = ss.getSheetByName('SKILL_TREE');
  if (plainTree && ss.getSheets().length > 2) {
    try { ss.deleteSheet(plainTree); } catch (e) {}
  }

  return 'Built & beautified 8-skill ' + tabName;
}

function buildBioLexicon_(ss) {
  const tabName = '📖 LEXICON';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:G1
  sh.getRange('A1:G1')
    .setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 BIO_CORE — BIOMETRIC LEXICON & POINT TOTALS (LAW 9 · v3.3.0)');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries',
    'Total_Biometric_XP',
    'Verified_Rubric_XP',
    'Bio_Proof_Score',
    'Scoring_Engine_Score',
    'Schema_Version',
    'Last_Synced_UTC'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A50)',
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!C3,0)',
    '=IFERROR(VALUE(XLOOKUP("BIO_CORE_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    BIO_SKILL_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(BIO_SKILL_CFG.PALETTE.KPI_BG);
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Skill_Or_Key',
    'Category',
    'Point_Total',
    'Unit_Type',
    'Live_Level_Or_Metric',
    'Status_Tag',
    'Definition_&_Biometric_Driver'
  ]]).setBackground(BIO_SKILL_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_SKILL_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = BIO_SKILL_CFG.SKILLS.map(function (sk, idx) {
    const r = 6 + idx;
    return [
      sk.name,
      'BIO_CORE / ' + sk.cat,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15,0),0)',
      'PASSIVE_BIO_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$C$6:$C$15,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$M$6:$M$15,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$N$6:$N$15,"NOVICE"),"NOVICE")',
      sk.criterion
    ];
  });

  rows.push([
    'BIO_CORE_SKILL_XP',
    'BIO_CORE / Law 9 XP',
    '=B3',
    'TOTAL_BIO_XP',
    '=B3',
    'PASSIVE_XP_ACTIVE',
    'Combined passive XP across all 8 BIO_CORE biometric & recovery skills'
  ]);
  rows.push([
    'BIO_CORE_PROOF_SCORE',
    'BIO_CORE / Law 9 Proof',
    '=D3',
    'SCORE_0_100',
    '=D3',
    '=IFERROR(XLOOKUP("BIO_CORE_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"BUILDING_PROOF"),"BUILDING_PROOF")',
    'Composite empirical proof score (Verified Rubrics + Biometric Skill Tree + Readiness)'
  ]);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleStandardSheetGrid_(sh, 6, 7);
  applyStatusBadgeFormatting_(sh.getRange(6, 6, rows.length, 1));
  return 'Updated ' + tabName + ' (' + rows.length + ' entries)';
}

function syncBioScoringEngine_(ss) {
  const tabName = '⚖️ SCORING_ENGINE';
  const sh = ss.getSheetByName(tabName);
  if (!sh) return 'SCORING_ENGINE_NOT_FOUND';

  sh.getRange('E3').setFormula('=IFERROR(SUM(\'🌳 SKILL_TREE\'!D6:D15),0)');
  sh.getRange('F3').setFormula('=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$D$3*0.45)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.30)+(A3*0.25),1),0)');
  sh.getRange('D8').setFormula('=IFERROR(ROUND(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20),1),0)');
  sh.getRange('H3').setValue(BIO_SKILL_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  return 'Synced ' + tabName;
}

function syncBioCalculationsLaw9Block_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc || calc.getLastRow() < 1) return 'CALCULATIONS_SKIPPED';

  const colA = calc.getRange(1, 1, calc.getLastRow(), 1).getValues().flat().map(function (v) { return String(v || ''); });
  for (let i = 0; i < colA.length; i++) {
    if (colA[i] === 'BIO_CORE_SKILL_XP_TOTAL') {
      calc.getRange(i + 1, 2).setFormula('=IFERROR(SUM(\'🌳 SKILL_TREE\'!D6:D15),0)');
    } else if (colA[i] === 'BIO_CORE_PROOF_SCORE') {
      calc.getRange(i + 1, 2).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
    }
  }
  return 'Synced CALCULATIONS Law 9 formulas';
}

function syncBioModuleMeta_(ss) {
  const meta = ss.getSheetByName('MODULE_META');
  if (!meta || meta.getLastRow() < 2) return 'MODULE_META_SKIPPED';
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC';
  const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
  const updates = {
    'Last_Synced': nowStr,
    'Schema_Version': BIO_SKILL_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · 8-Skill Bio Engine])',
    'Law_9_Compliance': 'COMPLIANT_10_TABS (v3.3.0 8-Skill Biometric Spine)'
  };
  Object.keys(updates).forEach(function (k) {
    const idx = keys.indexOf(k);
    if (idx !== -1) meta.getRange(idx + 2, 2).setValue(updates[k]);
  });
  return 'Updated MODULE_META to Schema ' + BIO_SKILL_CFG.SCHEMA_VERSION;
}

function syncBioSignalsOut_(ss, busSheet) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (!out || out.getLastRow() < 2) return 'SIGNALS_OUT_NOT_FOUND';

  const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });

  const idxXp = keys.indexOf('BIO_CORE_SKILL_XP');
  if (idxXp !== -1) {
    const r = idxXp + 2;
    out.getRange(r, 5).setFormula('=IFERROR(SUM(\'🌳 SKILL_TREE\'!D6:D15),0)').setNumberFormat('#,##0');
    out.getRange(r, 6).setFormula('=IFERROR(MIN(100,ROUND(E' + r + '/35,1)),0)').setNumberFormat('0.0');
    out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  const idxProof = keys.indexOf('BIO_CORE_PROOF_SCORE');
  if (idxProof !== -1) {
    const r = idxProof + 2;
    out.getRange(r, 5).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)').setNumberFormat('0.0');
    out.getRange(r, 6).setFormula('=E' + r).setNumberFormat('0.0');
    out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  return 'Synced BIO_CORE_SKILL_XP & BIO_CORE_PROOF_SCORE in SIGNALS_OUT';
}

function styleStandardSheetGrid_(sh, dataStartRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < dataStartRow) return;
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(dataStartRow - 1, 1, lr - dataStartRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, BIO_SKILL_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  for (let r = dataStartRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - dataStartRow) % 2 === 0) ? '#FFFFFF' : BIO_SKILL_CFG.PALETTE.ZEBRA_BG);
  }
  for (let c = 1; c <= numCols; c++) {
    sh.autoResizeColumn(c);
    sh.setColumnWidth(c, Math.min(420, Math.max(110, sh.getColumnWidth(c) + 16)));
  }
}

function applyStatusBadgeFormatting_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['VERIFIED', 'SOVEREIGN_MASTER', 'ADEPT', 'PASSIVE_XP_ACTIVE', 'PROVEN_IN_ACTION'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_SKILL_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_SKILL_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['PRACTITIONER', 'PENDING', 'BUILDING_PROOF'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_SKILL_CFG.PALETTE.AMBER_BG)
      .setFontColor(BIO_SKILL_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_SKILL_CFG.PALETTE.SLATE_BG)
      .setFontColor(BIO_SKILL_CFG.PALETTE.SLATE_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveBioCoreWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_SKILL_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_SKILL_CFG.TITLE_HINTS.length; i++) {
    const hint = BIO_SKILL_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('BIO') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: BIO_CORE.');
}

function tryResolveHubForBioCore_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_SKILL_CFG.HUB_PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_SKILL_CFG.HUB_HINTS.length; i++) {
    const hint = BIO_SKILL_CFG.HUB_HINTS[i];
    try {
      const it = DriveApp.searchFiles(
        'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
      );
      if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
    } catch (e) {}
  }
  return null;
}
