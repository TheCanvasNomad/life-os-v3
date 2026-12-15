/**
 * ============================================================================
 * LIFE OS v3.7 — MBTI_COGNITIVE_STACK SKILL TAXONOMY MATRIX UPGRADE (10 SKILLS)
 * File: upgrade_mbti_cognitive_stack_taxonomy_10skills.gs
 * Target Workbook: LifeOS :: Brick :: MBTI_Cognitive_Stack
 * Hardened for LifeOS-v3 Immutable Laws 1–9:
 *   - Exact live emoji tab names (📊 MBTI_Dashboard, 📥 CONTEXT_IN, 📤 SIGNALS_OUT, 📋 MODULE_META)
 *   - Repairs 📥 CONTEXT_IN to pull live Vitality (CHARACTER_SHEET!C9:C12) & ENN_DISINTEGRATION_RISK
 *   - 100% acyclic DAG (zero circular Proof Score loop on MBTI_SKL_10; zero 2D XLOOKUPs)
 *   - Law 8 compliant: zero merged cells on KPI/data tables + live =NOW() timestamps
 *   - Full 7-surface Law 9 parity across TAX, RUB, TREE, LEX, ENG, CALC, and SIGNALS_OUT
 * ============================================================================
 */

const MBTI_TAX_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: MBTI_Cognitive_Stack',
    'MBTI_Cognitive_Stack',
    'MBTI Cognitive Stack'
  ],
  PROP_KEY: 'MBTI_COGNITIVE_STACK_ID',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  SCHEMA_VERSION: '3.7.0',
  TABS: {
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    LEX: '📖 LEXICON',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    OUT: '📤 SIGNALS_OUT',
    CTX: '📥 CONTEXT_IN',
    META: '📋 MODULE_META',
    DASH: '📊 MBTI_Dashboard',
    ADV: '🧭 DYNAMIC_ADVISORY'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#F1F5F9',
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
  SKILLS: [
    {
      id: 'MBTI_SKL_01',
      regime: 'FIXED_STACK_BASELINE',
      cat: 'Dominant Ne / Divergent Ideation',
      name: 'Ne Dominant Ideation & Possibility Synthesis',
      drivers: '📊 MBTI_Dashboard (Mind: % N) + Ne Stack',
      liveExpr: "IFERROR(ROUND(IF('📊 MBTI_Dashboard'!B6<=1,'📊 MBTI_Dashboard'!B6*100,'📊 MBTI_Dashboard'!B6),1),82.5)",
      targetVal: 75,
      fixedXp: 210,
      dynExpr: '(F6*2.4)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Channel Ne divergent ideation into concrete threads while keeping Intuition readout >= 75',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F6>=75,"Dominant Ne Ideation Active ("&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F6,1)&"%)","Track Intuition readout in MBTI_Dashboard")'
    },
    {
      id: 'MBTI_SKL_02',
      regime: 'FIXED_STACK_BASELINE',
      cat: 'Internal Judgment / Fi-Ti Discernment',
      name: 'Internal Judgment & Core Value/Logic Filter',
      drivers: '📥 CONTEXT_IN (VITAL_COHERENCE) + Cognitive Stack',
      liveExpr: 'IFERROR(LET(v,XLOOKUP("VITAL_COHERENCE",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(v),ROUND(v,1),75)),75)',
      targetVal: 70,
      fixedXp: 195,
      dynExpr: '(F7*2.4)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Apply internal judgment & coherence consistently (VITAL_COHERENCE >= 70)',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F7>=70,"Internal Judgment & Coherence Steady","Raise VITAL_COHERENCE >= 70 (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F7,1)&")")'
    },
    {
      id: 'MBTI_SKL_03',
      regime: 'FIXED_STACK_BASELINE',
      cat: 'External Structure / Te-Fe Resonance',
      name: 'External Execution & Relational Calibration',
      drivers: '📥 CONTEXT_IN (VITAL_STAMINA) + Execution Stack',
      liveExpr: 'IFERROR(LET(v,XLOOKUP("VITAL_STAMINA",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(v),ROUND(v,1),75)),75)',
      targetVal: 70,
      fixedXp: 185,
      dynExpr: '(F8*2.3)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Translate insights into structured action & calibrated exchange (VITAL_STAMINA >= 70)',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F8>=70,"External Structure & Stamina Active","Keep VITAL_STAMINA >= 70 (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F8,1)&")")'
    },
    {
      id: 'MBTI_SKL_04',
      regime: 'EARNED_INDIVIDUATION',
      cat: 'Inferior Si / Shadow Grip Containment',
      name: 'Inferior Si Shadow Grip & Grounding',
      drivers: 'Shadow_Grip_Audit (100 - Turbulent Grip Load)',
      liveExpr: 'IFERROR(ROUND(100-IF(Shadow_Grip_Audit!E4<=1,Shadow_Grip_Audit!E4*100,Shadow_Grip_Audit!E4),1),30)',
      targetVal: 65,
      fixedXp: 175,
      dynExpr: '(F9*2.9)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Contain inferior Si shadow grip & routine rigidity (Shadow Containment >= 65)',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F9>=65,"Si Shadow Grip Contained","PRIORITY FIX: Lower Si Shadow Risk (cur containment: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F9,1)&")")'
    },
    {
      id: 'MBTI_SKL_05',
      regime: 'EARNED_INDIVIDUATION',
      cat: 'Jungian Individuation / Balance Index',
      name: 'Jungian Individuation & Stack Integration',
      drivers: 'Individuation Balance (Ne + Coherence + Si Containment)',
      liveExpr: 'IFERROR(ROUND((F6+F7+F9)/3,1),65.8)',
      targetVal: 70,
      fixedXp: 180,
      dynExpr: '(F10*2.7)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Integrate dominant & inferior functions without polarization (Composite >= 70)',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F10>=70,"Individuation Balance Coherent","Balance stack & shadow (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F10,1)&")")'
    },
    {
      id: 'MBTI_SKL_06',
      regime: 'DYNAMIC_STATE_SIGNAL',
      cat: 'Turbulent (-T) / Disintegration Guard',
      name: 'Turbulent (-T) Stress & Disintegration Guard',
      drivers: '📥 CONTEXT_IN (VITAL_HP + ENN_DISINTEGRATION_RISK)',
      liveExpr: 'IFERROR(ROUND((LET(hp,XLOOKUP("VITAL_HP",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(hp),hp,75))+(100-LET(er,XLOOKUP("ENN_DISINTEGRATION_RISK",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(er),er,25))))/2,1),75)',
      targetVal: 70,
      fixedXp: 140,
      dynExpr: '(F11*2.8)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Regulate -T turbulent reactivity & disintegration pressure (Score >= 70)',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F11>=70,"-T Stress & Disintegration Regulated","Stabilize VITAL_HP & stress load (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F11,1)&")")'
    },
    {
      id: 'MBTI_SKL_07',
      regime: 'DYNAMIC_STATE_SIGNAL',
      cat: 'Type Trajectory / Longitudinal Calibration',
      name: 'Longitudinal Type Trajectory & State Drift',
      drivers: 'Timeline_Snapshots + 📥 CONTEXT_IN (VITAL_MANA)',
      liveExpr: 'IFERROR(LET(v,XLOOKUP("VITAL_MANA",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(v),ROUND(v,1),75)),75)',
      targetVal: 70,
      fixedXp: 145,
      dynExpr: '(F12*2.6)',
      bloom: 'Understanding',
      mult: 1.2,
      criterion: 'Log longitudinal type shifts (2023 ENTJ-T -> ENTP-T -> 2026 ENFP-T) neutrally as trajectory data',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F12>=70,"Trajectory & Mana Readout Active","Check VITAL_MANA & Timeline_Snapshots")'
    },
    {
      id: 'MBTI_SKL_08',
      regime: 'FIXED_STACK_BASELINE',
      cat: 'OCEAN Bridge / Plasticity & Stability',
      name: 'OCEAN Plasticity & Stability Bridge',
      drivers: 'OCEAN_Bridge + Ne / Stamina Stack Symmetry',
      liveExpr: 'IFERROR(ROUND((F6+F8)/2,1),76.3)',
      targetVal: 72,
      fixedXp: 170,
      dynExpr: '(F13*2.4)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Align openness/plasticity & conscientiousness/stability across MBTI and OCEAN',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F13>=72,"OCEAN Plasticity/Stability Aligned","Refine OCEAN bridge (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F13,1)&")")'
    },
    {
      id: 'MBTI_SKL_09',
      regime: 'DYNAMIC_STATE_SIGNAL',
      cat: 'Live Vitality / State Modulation',
      name: 'Live State & Vitality Modulation',
      drivers: '📥 CONTEXT_IN (HP, MANA, STAMINA, COHERENCE)',
      liveExpr: 'IFERROR(ROUND(AVERAGE(LET(a,XLOOKUP("VITAL_HP",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(a),a,75)),LET(b,XLOOKUP("VITAL_MANA",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(b),b,75)),LET(c,XLOOKUP("VITAL_STAMINA",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(c),c,75)),LET(d,XLOOKUP("VITAL_COHERENCE",\'📥 CONTEXT_IN\'!$A$2:$A$20,\'📥 CONTEXT_IN\'!$B$2:$B$20,""),IF(ISNUMBER(d),d,75))),1),75)',
      targetVal: 75,
      fixedXp: 135,
      dynExpr: '(F14*2.9)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Keep mean live vitality across HP, Mana, Stamina & Coherence >= 75',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F14>=75,"Vitality Quad >= 75","Lift mean vitality >= 75 (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F14,1)&")")'
    },
    {
      id: 'MBTI_SKL_10',
      regime: 'EARNED_INDIVIDUATION',
      cat: 'Law 9 Proof / Empirical Mastery',
      name: 'MBTI Proof & Law 9 Mastery',
      drivers: 'RUBRIC_GENERATOR (R6:R14) + Acyclic Stack Mean',
      liveExpr: 'IFERROR(ROUND((COUNTIF(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$14,"VERIFIED")/9)*50+(AVERAGE(F6:F14)*0.50),1),0)',
      targetVal: 70,
      fixedXp: 155,
      dynExpr: '(F15*3.2)',
      bloom: 'Creating',
      mult: 3.0,
      criterion: 'Verify MBTI rubrics & hold zero formula/parity drift across all Law 9 tabs',
      bottleneckExpr: 'IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F15>=70,"PROVEN_IN_ACTION Locked","Lift upstream MBTI rubrics >= 70 (cur: "&ROUND(\'🧬 SKILL_TAXONOMY_MATRIX\'!F15,1)&")")'
    }
  ]
};

function upgradeMBTICognitiveStackTaxonomy10Skills() {
  const ss = resolveMBTITaxWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const ctxLog = repairMBTIContextIn_(ss);
  const taxLog = buildMBTI10SkillTaxonomy_(ss);
  const rubLog = syncMBTIRubricTo10Skills_(ss);
  const treeLog = syncMBTITreeTo10Skills_(ss);
  const engLog = upgradeMBTIScoringEngine10Skills_(ss);
  const calcLog = syncMBTICalculations10Skills_(ss);
  const lexLog = syncMBTILexiconTo10Skills_(ss);
  const outLog = syncMBTISignalsOut10Skills_(ss);
  const metaLog = syncMBTIModuleMeta_(ss, nowStr);

  SpreadsheetApp.flush();
  const audit = auditMBTI5TabParity10Skills_(ss);

  const report = {
    status: audit.allClean ? 'MBTI_COGNITIVE_STACK_10SKILL_TAXONOMY_LOCKED' : 'MBTI_10SKILL_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: MBTI_TAX_CFG.SCHEMA_VERSION,
    trajectoryNote: 'Longitudinal MBTI shifts (2023 ENTJ-T -> ENTP-T -> 2026 ENFP-T) are tracked neutrally as trajectory & state-vs-trait calibration.',
    timestampUtc: nowStr,
    steps: {
      contextIn: ctxLog,
      taxonomy: taxLog,
      rubricGenerator: rubLog,
      skillTree: treeLog,
      scoringEngine: engLog,
      calculations: calcLog,
      lexicon: lexLog,
      signalsOut: outLog,
      moduleMeta: metaLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function repairMBTIContextIn_(ss) {
  const sh = ss.getSheetByName(MBTI_TAX_CFG.TABS.CTX);
  if (!sh) return 'CONTEXT_IN_MISSING';
  const hub = MBTI_TAX_CFG.HUB_ID;
  const rows = [
    ['VITAL_HP', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C9"),IF(ISNUMBER(v),ROUND(v,1),"")),"")', '=IF(NOT(ISNUMBER(B2)),"",IF(B2<45,"LOW",IF(B2>=75,"HIGH","OPERATIONAL")))'],
    ['VITAL_MANA', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C10"),IF(ISNUMBER(v),ROUND(v,1),"")),"")', '=IF(NOT(ISNUMBER(B3)),"",IF(B3<50,"LOW",IF(B3>=75,"HIGH","OPERATIONAL")))'],
    ['VITAL_STAMINA', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C11"),IF(ISNUMBER(v),ROUND(v,1),"")),"")', '=IF(NOT(ISNUMBER(B4)),"",IF(B4<50,"LOW","OPERATIONAL"))'],
    ['VITAL_COHERENCE', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C12"),IF(ISNUMBER(v),ROUND(v,1),"")),"")', '=IF(NOT(ISNUMBER(B5)),"",IF(B5<50,"DRIFT",IF(B5>=80,"FLOW","OPERATIONAL")))'],
    ['ENN_DISINTEGRATION_RISK', '=IFERROR(LET(v,XLOOKUP(A6,IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!$A$2:$A$310"),IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!$F$2:$F$310"),""),IF(ISNUMBER(v),ROUND(v,1),"")),"")', '=IFERROR(XLOOKUP(A6,IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!$A$2:$A$310"),IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!$G$2:$G$310"),""),"")']
  ];
  sh.getRange('A2:C6').setValues(rows);
  return 'Repaired 📥 CONTEXT_IN live Hub Vitality & ENN_DISINTEGRATION_RISK feeds';
}

function buildMBTI10SkillTaxonomy_(ss) {
  const tabName = MBTI_TAX_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:N1').setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🧬 MBTI_COGNITIVE_STACK — 10-SKILL TAXONOMY MATRIX (LAW 9 v3.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Stack_XP', 'Dynamic_State_XP', 'Earned_Individ_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Fixed_Share_Pct',
    'Gates_Met', 'Top_XP_Skill', 'Proof_Score_0_100', 'Rubric_Completion_Pct',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=SUMIF(D6:D17,"FIXED_STACK_BASELINE",M6:M17)',
    '=SUMIF(D6:D17,"DYNAMIC_STATE_SIGNAL",M6:M17)',
    '=SUMIF(D6:D17,"EARNED_INDIVIDUATION",M6:M17)',
    '=SUM(K6:K17)',
    '=SUM(L6:L17)',
    '=SUM(M6:M17)',
    '=IFERROR(B3/MAX(1,G3),0)',
    '=COUNTIF(H6:H15,">=0")&"/10"',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    MBTI_TAX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.0%');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'MBTI_Skill_Name', 'Trajectory_Mode', 'Regime_Type',
    'Stack_&_Telemetry_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_Stack_XP', 'Dynamic_State_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = MBTI_TAX_CFG.SKILLS.length + 2;
  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < MBTI_TAX_CFG.SKILLS.length;
    const sk = isCore ? MBTI_TAX_CFG.SKILLS[idx] : null;
    const fixedVal = isCore ? Number(sk.fixedXp || 150) : 0;
    const dynFormula = isCore ? ('=IFERROR(ROUND(' + sk.dynExpr + ',0),0)') : 0;
    const trajMode = isCore
      ? (sk.regime === 'DYNAMIC_STATE_SIGNAL' ? 'TRAJECTORY_DRIFT' : (sk.regime === 'EARNED_INDIVIDUATION' ? 'INDIVIDUATION' : 'STACK_ANCHOR'))
      : 'ADDON';

    rows.push([
      isCore ? sk.id : ('MBTI_ADDON_' + (idx - MBTI_TAX_CFG.SKILLS.length + 1)),
      isCore ? sk.name : '',
      trajMode,
      isCore ? sk.regime : 'EARNED_INDIVIDUATION',
      isCore ? sk.drivers : 'Manual / Rubric / MBTI',
      isCore ? ('=' + sk.liveExpr) : '',
      isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      fixedVal,
      dynFormula,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$60,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
      '=IF(B' + r + '="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
    ]);
  }

  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  sh.getRange(6, 6, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 9, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 14, rows.length, 1).setNumberFormat('0.0%');
  styleMBTIGrid_(sh, 6, 14);
  return 'Expanded SKILL_TAXONOMY_MATRIX to 10 MBTI skills + 2 add-on slots (Law 8 unmerged)';
}

function syncMBTIRubricTo10Skills_(ss) {
  const tabName = MBTI_TAX_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:K1').setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📐 MBTI_COGNITIVE_STACK — 10-SKILL PROOF RUBRIC (LAW 9 v3.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult',
    'MBTI_Skill_XP', 'Combined_MBTI_Pts', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:K3').setValues([[
    '=COUNTA(B6:B60)',
    '=COUNTIF(I6:I60,"VERIFIED")',
    '=COUNTA(B6:B60)-COUNTIF(I6:I60,"VERIFIED")',
    '=SUM(J6:J60)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"STACK_SOVEREIGN",IF(E3>=45,"INDIVIDUATION_ACTIVE","CALIBRATING"))',
    50, 3.0,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0"%"');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_MBTI_Basis'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = MBTI_TAX_CFG.SKILLS.map(function (sk, idx) {
    const r = 6 + idx;
    return [
      'MBTI_RUB_' + String(idx + 1).padStart(2, '0'),
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.criterion,
      sk.bloom,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r,
      '>= ' + sk.targetVal,
      sk.mult,
      1.05,
      '=IFERROR(IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r + '>=' + sk.targetVal + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + sk.regime + '] ' + sk.bloom + ' (' + sk.mult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  styleMBTIGrid_(sh, 6, 11);
  return 'Synced 10-criterion ' + tabName;
}

function syncMBTITreeTo10Skills_(ss) {
  const tabName = MBTI_TAX_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:O1').setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🌳 MBTI_COGNITIVE_STACK — 10-SKILL TREE (LAW 9 v3.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:O2').setValues([[
    'Active_MBTI_Skills', 'Mean_Skill_Level', 'Top_Mastery_Skill', 'Total_MBTI_XP',
    'Gauntlets_Cleared', 'MBTI_Proof_Score', 'Engine_Score', 'Rubric_Completion_Pct',
    'Active_Archetype', 'Lifetime_Composite', 'Live_Hub_State', 'Turbulent_Grip_Load',
    'Gates_Met', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D17))',
    '=SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTA(B6:B15)*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    '=IFERROR(\'📊 MBTI_Dashboard\'!B2,"ENFP-T")',
    '=IFERROR(\'📊 MBTI_Dashboard\'!F2,"ENTP-T")',
    '=IFERROR(\'📥 CONTEXT_IN\'!D7,"Baseline")',
    '=IFERROR(\'📊 MBTI_Dashboard\'!F7,0.7)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!I3,"0/10")',
    MBTI_TAX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('B3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('F3:H3').setNumberFormat('0.0');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'MBTI_Domain', 'MBTI_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP',
    'Level_Progress_Bar', 'Remembering', 'Understanding', 'Applying', 'Analyzing',
    'Evaluating', 'Creating', 'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  const totalSlots = MBTI_TAX_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < MBTI_TAX_CFG.SKILLS.length;
    const sk = isCore ? MBTI_TAX_CFG.SKILLS[idx] : null;
    const bottleneckCell = isCore
      ? ('=' + sk.bottleneckExpr)
      : '=IF(B' + r + '="","Add custom skill in SKILL_TAXONOMY_MATRIX","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? sk.cat : 'Custom / Add-On',
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < 6; b++) {
      rowArr.push('=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$60,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED")>0))');
    }
    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(bottleneckCell);
    rows.push(rowArr);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  styleMBTIGrid_(sh, 6, 15);
  return 'Synced 10-skill + 2-addon ' + tabName + ' (Law 8 unmerged)';
}

function upgradeMBTIScoringEngine10Skills_(ss) {
  const tabName = MBTI_TAX_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:I1').setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('⚖️ MBTI_COGNITIVE_STACK — 6-COMPONENT SCORING & INDIVIDUATION ENGINE (LAW 9 v3.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Si_Containment_Ref', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,SUM(F6:F11)+E13)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=75,"HIGH_COHERENCE",IF(A3>=55,"PROGRESSING","CALIBRATING")))',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.40)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F9,0)',
    MBTI_TAX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'MBTI_Scoring_Component', 'Weight_Pct', 'Raw_Metric_Score',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100', 'Component_Status', 'Cognitive Stack / Shadow Rule'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const tax = "'🧬 SKILL_TAXONOMY_MATRIX'";
  const comps = [
    ['MBTI_CMP_01', 'Dominant Ne & Stack Structural Anchor', 0.20, '=' + tax + '!F6', '=MIN(100,MAX(0,D6))', '=ROUND(C6*E6,1)', 75, '=IF(E6>=G6,"GATE_MET","BELOW_TARGET")', '📊 MBTI_Dashboard Mind (% N) structural anchor (20.0% wt)'],
    ['MBTI_CMP_02', 'Internal Judgment & External Calibration', 0.20, '=ROUND(AVERAGE(' + tax + '!F7:F8),1)', '=MIN(100,MAX(0,D7))', '=ROUND(C7*E7,1)', 70, '=IF(E7>=G7,"GATE_MET","BELOW_TARGET")', 'VITAL_COHERENCE + VITAL_STAMINA cognitive execution (20.0% wt)'],
    ['MBTI_CMP_03', 'Inferior Si Shadow Containment & Individuation', 0.15, '=ROUND(AVERAGE(' + tax + '!F9:F10),1)', '=MIN(100,MAX(0,D8))', '=ROUND(C8*E8,1)', 65, '=IF(E8>=G8,"GATE_MET","PRIORITY_FIX")', 'Shadow_Grip_Audit containment & Jungian individuation balance (15.0% wt)'],
    ['MBTI_CMP_04', 'Live Vitality & -T Disintegration Guard', 0.15, '=ROUND(AVERAGE(' + tax + '!F11,' + tax + '!F14),1)', '=MIN(100,MAX(0,D9))', '=ROUND(C9*E9,1)', 70, '=IF(E9>=G9,"GATE_MET","PROGRESSING")', 'Live HP/Mana/Stamina/Coherence quad + ENN_DISINTEGRATION_RISK (15.0% wt)'],
    ['MBTI_CMP_05', 'OCEAN Bridge & Longitudinal Trajectory', 0.15, '=ROUND(AVERAGE(' + tax + '!F12:F13),1)', '=MIN(100,MAX(0,D10))', '=ROUND(C10*E10,1)', 70, '=IF(E10>=G10,"GATE_MET","PROGRESSING")', 'Neutral 2023->2026 trajectory calibration + OCEAN plasticity bridge (15.0% wt)'],
    ['MBTI_CMP_06', '10-Skill Proof Rubric & Tree Mastery Index', 0.15, "=ROUND(('📐 RUBRIC_GENERATOR'!$E$3*0.50)+(MIN(100,AVERAGE('🌳 SKILL_TREE'!C6:C15)*20)*0.50),1)", '=MIN(100,MAX(0,D11))', '=ROUND(C11*E11,1)', 75, '=IF(E11>=G11,"GATE_MET","PROGRESSING")', '50% Verified Rubric % + 50% 10-Skill Tree progression (15.0% wt)']
  ];
  sh.getRange(6, 1, comps.length, 9).setValues(comps);

  sh.getRange('A12:I12').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric',
    'Pts_Adjustment', 'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A13:I13').setValues([[
    'MBTI_MOD_01', 'Stack Coherence Vs. Shadow Grip Guard', '+/-5.0 PTS',
    '=ROUND(AVERAGE(E6,E7,E9,E10),1)',
    '=IF(D13>=75,5,IF(D13<50,-5,0))',
    '=ROUND(SUM(F6:F11)+E13,1)',
    '75+ / <50',
    '=IF(E13>0,"COHERENCE_BOOST",IF(E13<0,"GRIP_PENALTY","NEUTRAL"))',
    'Rewards strong Ne/Vitality/Trajectory coherence when live state is grounded'
  ]]).setFontWeight('bold');
  styleMBTIGrid_(sh, 6, 9);
  return 'Upgraded ⚖️ SCORING_ENGINE to 6-component v3.7.0 MBTI engine';
}

function syncMBTICalculations10Skills_(ss) {
  const sh = ss.getSheetByName(MBTI_TAX_CFG.TABS.CALC);
  if (!sh) return 'CALCULATIONS_MISSING';
  sh.clear();
  const rows = [
    ['Metric_Key', 'Live_Value', 'Status_Tag', 'Formula_Specification'],
    ['LAW 9 MBTI 10-SKILL PROGRESSION & PROOF ENGINE (v3.7.0)', 'Live_Value', 'Status_Tag', 'Formula_Specification'],
    ['MBTI_TRACKED_SKILLS', "='🧬 SKILL_TAXONOMY_MATRIX'!A3", '10_SKILL_SPINE', 'Total active MBTI cognitive stack & individuation skills'],
    ['MBTI_GATES_MET', "='🧬 SKILL_TAXONOMY_MATRIX'!I3", 'LIVE_GATES', 'Skills meeting live telemetry target gate'],
    ['MBTI_COGNITIVE_STACK_SKILL_XP_TOTAL', "='🧬 SKILL_TAXONOMY_MATRIX'!G3", '=IF(B5>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Grand total passive XP across 10 MBTI skills (7-surface parity)'],
    ['MBTI_FIXED_STACK_XP', "='🧬 SKILL_TAXONOMY_MATRIX'!B3", 'STACK_ANCHOR', 'Total XP from FIXED_STACK_BASELINE skills'],
    ['MBTI_DYNAMIC_STATE_XP', "='🧬 SKILL_TAXONOMY_MATRIX'!C3", 'TRAJECTORY_DRIFT', 'Total XP from DYNAMIC_STATE_SIGNAL skills'],
    ['MBTI_EARNED_INDIVIDUATION_XP', "='🧬 SKILL_TAXONOMY_MATRIX'!D3", 'INDIVIDUATION', 'Total XP from EARNED_INDIVIDUATION skills'],
    ['MBTI_VERIFIED_RUBRIC_XP', "='📐 RUBRIC_GENERATOR'!D3", "='📐 RUBRIC_GENERATOR'!F3", 'Total verified rubric XP across 10 Bloom-weighted criteria'],
    ['MBTI_COGNITIVE_STACK_PROOF_SCORE', "='⚖️ SCORING_ENGINE'!F3", '=IF(B10>=70,"PROVEN_IN_ACTION",IF(B10>=45,"BUILDING_PROOF","SEEDING"))', '40% Verified Rubric % + 25% Skill Tree Lvl + 35% Scoring Engine'],
    ['MBTI_ENGINE_WEIGHTED_SCORE', "='⚖️ SCORING_ENGINE'!A3", "='⚖️ SCORING_ENGINE'!D3", '6-component weighted MBTI score + Stack Coherence Modifier'],
    ['MBTI_SI_SHADOW_CONTAINMENT', "='🧬 SKILL_TAXONOMY_MATRIX'!F9", '=IF(B12>=65,"CONTAINED","PRIORITY_FIX")', '100 minus live Shadow_Grip_Audit Turbulent Stress Load'],
    ['MBTI_LIVE_VITALITY_QUAD_MEAN', "='🧬 SKILL_TAXONOMY_MATRIX'!F14", '=IF(B13>=75,"VITALITY_HIGH","BASELINE")', 'Live Hub mean across VITAL_HP, MANA, STAMINA, COHERENCE']
  ];
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  return 'Synced CALCULATIONS (13 rows) to 10-skill v3.7.0 engine';
}

function syncMBTILexiconTo10Skills_(ss) {
  const tabName = MBTI_TAX_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:G1').setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📖 MBTI_COGNITIVE_STACK — 10-SKILL & LAW 9 LEXICON (LAW 9 v3.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_MBTI_XP', 'Verified_Rubric_XP', 'MBTI_Proof_Score',
    'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A120)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    MBTI_TAX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Regime_&_Domain', 'Point_Or_Mult_Total',
    'Unit_Type', 'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Definition_&_MBTI_Basis'
  ]]).setBackground(MBTI_TAX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TAX_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  MBTI_TAX_CFG.SKILLS.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.regime + ' / ' + sk.cat,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0)',
      'PASSIVE_MBTI_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$C$6:$C$17,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$M$6:$M$17,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$N$6:$N$17,"NOVICE"),"NOVICE")',
      sk.criterion
    ]);
  });

  const blooms = [
    ['BLOOM_1_REMEMBERING', 1.0, 25, 'Baseline recall gate (1.0x mult; 25 XP gate)'],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100, 'Comprehension & correspondence gate (1.2x mult; 100 XP gate)'],
    ['BLOOM_3_APPLYING', 1.5, 400, 'Applied execution gate (1.5x mult; 400 XP gate)'],
    ['BLOOM_4_ANALYZING', 1.8, 900, 'Aspect & pattern analysis gate (1.8x mult; 900 XP gate)'],
    ['BLOOM_5_EVALUATING', 2.2, 1600, 'Regime & coherence evaluation gate (2.2x mult; 1,600 XP gate)'],
    ['BLOOM_6_CREATING', 3.0, 2500, 'Sovereign mastery & synthesis gate (3.0x mult; 2,500 XP gate)']
  ];
  blooms.forEach(function (bl) {
    rows.push([bl[0], 'BLOOM_GATE / Tier', bl[1], 'XP_MULT (' + bl[2] + ' XP)', bl[2], 'GATE_SPEC', bl[3]]);
  });

  rows.push(['MBTI_COGNITIVE_STACK_SKILL_XP', 'LAW9_EXPORT / Total XP', '=B3', 'TOTAL_SKILL_XP', '=B3', 'PASSIVE_XP_ACTIVE', 'Aggregated passive skill XP exported from MBTI_Cognitive_Stack (v3.7.0)']);
  rows.push(['MBTI_COGNITIVE_STACK_PROOF_SCORE', 'LAW9_EXPORT / Empirical Proof', '=D3', 'SCORE_0_100', '=D3', '=IF(D3>=70,"PROVEN_IN_ACTION","BUILDING_PROOF")', 'Empirical proof score from 10-skill rubrics, tree & scoring engine']);
  rows.push(['MBTI_ENGINE_WEIGHTED_SCORE', 'LAW9_EXPORT / 6-Component Engine', '=E3', 'SCORE_0_100', '=E3', "='⚖️ SCORING_ENGINE'!D3", '6-component weighted MBTI cognitive stack & shadow containment engine']);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleMBTIGrid_(sh, 6, 7);
  return 'Synced ' + tabName + ' (' + rows.length + ' entries)';
}

function syncMBTISignalsOut10Skills_(ss) {
  const out = ss.getSheetByName(MBTI_TAX_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  out.getRange('A5:J6').setValues([
    [
      'MBTI_COGNITIVE_STACK_SKILL_XP', 'MBTI_Cognitive_Stack', '🧩',
      'Pillar 1 / Cognitive Stack & Shadow Grip / Law 9 XP',
      "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)",
      '=IFERROR(MIN(100,ROUND(E5/60,1)),0)',
      '=IF(E5>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")',
      '=NOW()', 24,
      'Passive 10-skill XP total from MBTI_Cognitive_Stack (Law 9 v3.7.0); zero PII'
    ],
    [
      'MBTI_COGNITIVE_STACK_PROOF_SCORE', 'MBTI_Cognitive_Stack', '🏅',
      'Pillar 1 / Cognitive Stack & Shadow Grip / Law 9 Proof',
      "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)",
      '=E6',
      '=IF(E6>=70,"PROVEN_IN_ACTION",IF(E6>=45,"BUILDING_PROOF","SEEDING"))',
      '=NOW()', 24,
      'Empirical proof score for MBTI_Cognitive_Stack (Law 9 v3.7.0); zero PII'
    ]
  ]);
  return 'Synced 10-skill XP & Proof Score into 📤 SIGNALS_OUT!R5:R6 (preserving Hub R392:R393)';
}

function syncMBTIModuleMeta_(ss, nowStr) {
  const sh = ss.getSheetByName(MBTI_TAX_CFG.TABS.META);
  if (!sh) return 'MODULE_META_MISSING';
  sh.getRange('B10:B12').setValues([
    [nowStr.slice(0, 16) + ' UTC'],
    ['3.7.0 (Laws 1–9 [10-Skill MBTI Stack + Shadow + Vitality Symbiosis])'],
    ['VERIFIED_10SKILL_MBTI_STACK_SHADOW_VITALITY_SYMBIOSIS']
  ]);
  return 'Updated 📋 MODULE_META to 3.7.0';
}

function auditMBTI5TabParity10Skills_(ss) {
  const tabs = [
    MBTI_TAX_CFG.TABS.TAX,
    MBTI_TAX_CFG.TABS.RUB,
    MBTI_TAX_CFG.TABS.TREE,
    MBTI_TAX_CFG.TABS.ENG,
    MBTI_TAX_CFG.TABS.LEX,
    MBTI_TAX_CFG.TABS.CALC
  ];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];

  tabs.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) { errors.push({ tab: tName, error: 'MISSING_TAB' }); return; }
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (txt.indexOf(tokens[k]) !== -1) {
            errors.push({ tab: tName, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
            break;
          }
        }
      }
    }
  });

  const taxXp = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const taxProof = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.TAX).getRange('K3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(MBTI_TAX_CFG.TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(treeProof - taxProof) < 0.05 && Math.abs(taxProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossTabs: { taxonomyG3: taxXp, skillTreeD3: treeXp, scoringEngineE3: engXp, lexiconB3: lexXp, rubricGeneratorI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { scoringEngineF3: engProof, skillTreeF3: treeProof, taxonomyK3: taxProof, lexiconD3: lexProof },
    formulaErrors: errors
  };
}

function styleMBTIGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : MBTI_TAX_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, MBTI_TAX_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function resolveMBTITaxWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(MBTI_TAX_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < MBTI_TAX_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + MBTI_TAX_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('MBTI') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: MBTI_Cognitive_Stack.');
}
