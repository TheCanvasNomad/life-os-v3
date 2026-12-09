/**
 * ============================================================================
 * LIFE OS v3.7.2 — HUMAN DESIGN OS DECISION_&_BATTERY_ENGINE 5-TAB SYMBIOSIS
 * File: scripts/gas/integrate_hd_decision_and_battery_engine_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Human_Design_OS (fallback: Human_Design_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Human_Design_OS (v3.7.1 -> v3.7.2):
 *  - Verified live DECISION_&_BATTERY_ENGINE layout (Col A blank margin;
 *    Section 1 Net Battery Index in F11 [100%] & H11 [PEAK_RESONANCE];
 *    Section 3 Invitation Gatekeeper DEC_01..DEC_08 in C22:C29;
 *    Section 4 30-Day Outcome Audit in C32 [Success Rate], G32 [Splenic Acc],
 *    and AUD_01..AUD_06 in C34:C39)
 *  - Expands ⚖️ SCORING_ENGINE to 8 weighted components summing to 100.0%
 *    (25/15/10/10/10/10/10/10) with HD_CMP_04B (10.0% wt) directly bound to
 *    DECISION_&_BATTERY_ENGINE
 *  - Eliminates both circular references from draft (keeps HD_CMP_03B direct
 *    to ADVISORY_MATRIX and links TAX!F15 to RUBRIC_MASTER_SCORE + ENG!E11)
 *  - Propagates HD_WAVE_01 row shift (R15 -> R16) cleanly across
 *    SKILL_TAXONOMY_MATRIX!C13:C14, CALCULATIONS!B8:C8, and SIGNALS_OUT!E21:G21
 *  - Fixed missing leading '=' on HD_WAVE_01!C16, Law 8 unmerged TREE!D3/F3
 *    audit coordinates, live =NOW(), and Zero-PII HD_DECISION_BATTERY_SCORE
 *    (Row 23) for Feed_Hub!SIGNAL_BUS (Row 635).
 * ============================================================================
 */

const HD_DEC_BAT_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Human_Design_OS',
    'LifeOS :: Brick :: Human_Design_Os',
    'Human_Design_OS',
    'HUMAN_DESIGN_OS'
  ],
  PROP_KEY: 'HUMAN_DESIGN_OS_ID',
  SCHEMA_VERSION: '3.7.2',
  TABS: {
    DECBAT: 'DECISION_&_BATTERY_ENGINE',
    ADV: 'ADVISORY_MATRIX',
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    CTX: 'CONTEXT_IN',
    META: 'MODULE_META'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#F1F5F9',
    ACCENT_BG: '#EEF2FF',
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

function integrateDecisionBatteryEngineIntoHDScoring() {
  const ss = resolveHDDecBatWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const decDiag = inspectDecisionBatteryEngine_(ss, nowStr);
  const engLog = wireDecBatIntoHDScoringEngine_(ss, decDiag);
  const taxLog = wireDecBatIntoHDTaxonomyAndTree_(ss);
  const calcLog = syncDecBatToHDCalculations_(ss, decDiag);
  const lexLog = syncDecBatToHDLexicon_(ss);
  const outLog = syncDecBatToHDSignalsOut_(ss, decDiag);
  const verLog = bumpHDSchemaTo372_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditHDDecBat5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'HD_OS_DECISION_BATTERY_ENGINE_LOCKED' : 'HD_OS_DECBAT_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: HD_DEC_BAT_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    decisionBatteryDiagnostics: decDiag,
    scoringEngine: engLog,
    taxonomyAndTree: taxLog,
    calculations: calcLog,
    lexicon: lexLog,
    signalsOut: outLog,
    schemaBump: verLog,
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function inspectDecisionBatteryEngine_(ss, nowStr) {
  const sh = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.DECBAT);
  if (!sh) {
    return {
      tabPresent: false,
      decisionCount: 0,
      auditCount: 0,
      status: 'DECISION_&_BATTERY_ENGINE_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const decCount = sh.getRange('C22:C29').getDisplayValues().flat().filter(function (s) { return String(s || '').trim() !== ''; }).length;
  const audCount = sh.getRange('C34:C39').getDisplayValues().flat().filter(function (s) { return String(s || '').trim() !== ''; }).length;
  return {
    tabPresent: true,
    netBatteryState: String(sh.getRange('H11').getDisplayValue() || ''),
    decisionCount: decCount,
    auditCount: audCount,
    status: (decCount > 0 && audCount > 0) ? 'DECBAT_BATTERY_AND_30D_AUDIT_LIVE' : 'DECISION_BATTERY_PARTIAL',
    checkedAtUtc: nowStr
  };
}

function wireDecBatIntoHDScoringEngine_(ss, decDiag) {
  const sh = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';

  const advScoreExpr = '=IFERROR(MIN(100,ROUND((MIN(9,COUNTA(\'ADVISORY_MATRIX\'!$A$6:$A$10)+COUNTA(\'ADVISORY_MATRIX\'!$A$12:$A$15))/9)*25+IF(LEN(\'ADVISORY_MATRIX\'!$B$3)>10,15,0)+IF(\'ADVISORY_MATRIX\'!$H$2="Flow_State",25,IF(\'ADVISORY_MATRIX\'!$H$2="High_Energy",22,IF(\'ADVISORY_MATRIX\'!$H$2="Baseline",18,IF(\'ADVISORY_MATRIX\'!$H$2="Depleted_Recovery",12,10))))+(VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))*0.20)+(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))*0.15),1)),80)';

  const decBatScoreExpr = decDiag.tabPresent
    ? '=IFERROR(MIN(100,ROUND((IF(\'DECISION_&_BATTERY_ENGINE\'!$F$11<=1,\'DECISION_&_BATTERY_ENGINE\'!$F$11*100,\'DECISION_&_BATTERY_ENGINE\'!$F$11)*0.40)+(IF(\'DECISION_&_BATTERY_ENGINE\'!$C$32<=1,\'DECISION_&_BATTERY_ENGINE\'!$C$32*100,\'DECISION_&_BATTERY_ENGINE\'!$C$32)*0.25)+(IF(\'DECISION_&_BATTERY_ENGINE\'!$G$32<=1,\'DECISION_&_BATTERY_ENGINE\'!$G$32*100,\'DECISION_&_BATTERY_ENGINE\'!$G$32)*0.20)+(MIN(10,COUNTA(\'DECISION_&_BATTERY_ENGINE\'!$C$22:$C$29)+COUNTA(\'DECISION_&_BATTERY_ENGINE\'!$C$34:$C$39))/10)*15,1)),85)'
    : '=IFERROR(VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75)),75)';

  sh.getRange('A1').setValue('⚖️ HUMAN_DESIGN_OS — DECISION & BATTERY + ADVISORY + PROJECTOR WAVE ENGINE (LAW 9 · v' + HD_DEC_BAT_CFG.SCHEMA_VERSION + ')');

  const compRows = [
    ['HD_CMP_01', 'Fixed Projector Strategy & Splenic Authority', 0.25, '=IFERROR(ROUND((VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))+VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)))/2,1),100)', '=MIN(100,MAX(0,IFERROR(VALUE(D6),0)))', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Fixed Projector strategy & Splenic inner authority (25.0% weight)'],
    ['HD_CMP_02', 'Open-Center Conditioning & WIP <= 2 Guard', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75))+IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))<=2,100,MAX(0,100-(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))-2)*35)))/2,1),87.5)', '=MIN(100,MAX(0,IFERROR(VALUE(D7),0)))', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"DECONDITIONED","OVER_WIP"))', 'Open-center alignment rate & Law 5 WIP <= 2 guard (15.0% weight)'],
    ['HD_CMP_03A', '1/3 Profile, Defined Centers & PHS Readiness', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7))+VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)))/2,1),85.9)', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"COHERENT","SEEDING"))', '1/3 profile, defined centers & PHS Calm/Valleys readiness (10.0% weight)'],
    ['HD_CMP_03B', 'Advisory Matrix & State Calibration', 0.10, advScoreExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"ADVISORY_ALIGNED","CALIBRATING"))', 'ADVISORY_MATRIX 5x5 Aura/State directives + live Hub state calibration (10.0% weight)'],
    ['HD_CMP_04A', 'Somatic Shield & Non-Sacral Energy Pacing', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("VITAL_HP",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,75))+VALUE(XLOOKUP("VITAL_STAMINA",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,70))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,60))))/3,1),61.7)', '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 75, '=IF(E10>=G10,"GATE_MET",IF(E10>=55,"STEADY","STRAINED"))', 'Non-Sacral pacing: Vital HP, Stamina & Somatic Calm (10.0% weight)'],
    ['HD_CMP_04B', 'Decision & Battery Engine Resonance', 0.10, decBatScoreExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 75, '=IF(E11>=G11,"GATE_MET",IF(E11>=55,"BATTERY_CHARGED","LOW_BATTERY"))', 'DECISION_&_BATTERY_ENGINE Net Battery, 30D Success Rate, Splenic Acc & Audit Depth (10.0% weight)'],
    ['HD_CMP_05', 'Sky Transit Radar & HD Gate Weather', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("TRANSIT_HD_SPLIT_BRIDGE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100))+VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100))+VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7)))/3,1),90.6)', '=MIN(100,MAX(0,IFERROR(VALUE(D12),0)))', '=ROUND(C12*E12,2)', 80, '=IF(E12>=G12,"GATE_MET",IF(E12>=60,"ACTIVE_SKY","SHIFTING"))', 'Hub-relayed sky transits: Split Bridge, Conditioning Load & Solar Alignment (10.0% weight)'],
    ['HD_CMP_06', 'HD Skill Tree & Rubric Mastery Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.5),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D13),0)))', '=ROUND(C13*E13,2)', 80, '=IF(E13>=G13,"GATE_MET",IF(E13>=50,"PROGRESSING","SEEDING"))', '50% Verified HD Rubric % + 50% 10-Skill Tree progression (10.0% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C13').setNumberFormat('0.0%');
  sh.getRange('D6:G13').setNumberFormat('0.0');

  sh.getRange('A14:I14').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric',
    'Pts_Adjustment', 'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(HD_DEC_BAT_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_DEC_BAT_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E12)-50)/25)),3)';
  sh.getRange('A15:I16').setValues([
    [
      'HD_MOD_01', 'Projector Authority Vs. Sky Conditioning Guard', '+/-5.0 PTS',
      '=ROUND((E7+E10+E11)/3,1)', '=IF(D15>=75,5,IF(D15<50,-5,0))', '=ROUND(SUM(F6:F13)+E15,2)',
      '75+ / <50', '=IF(E15>0,"AUTHORITY_BOOST",IF(E15<0,"CONDITIONING_DRAG","NEUTRAL"))',
      'Rewards clean Projector/WIP/Battery boundaries rather than sky conditioning spikes'
    ],
    [
      'HD_WAVE_01', 'Sky Wave / Harmonic Transit Pulse', '=ROUND(1+(D16*0.08),3)',
      waveOscFormula, '=ROUND(AVERAGE(E6,E12),1)', '=ROUND((SUM(F6:F13)+E15)*C16,2)',
      '[-1..+1]', '=IF(D16>=0.6,"CREST_SURGE",IF(D16>=0.15,"RISING_SWELL",IF(D16<=-0.6,"TROUGH_DAMPENING",IF(D16<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
      'Harmonic sky wave (0.92x–1.08x) around fixed Projector/Splenic baseline'
    ]
  ]).setFontWeight('bold').setBackground(HD_DEC_BAT_CFG.PALETTE.ACCENT_BG);

  sh.getRange('C16').setNumberFormat('0.00"x"');
  sh.getRange('D16').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('G2').setValue('Dec_Battery_Score');
  sh.getRange('A3').setFormula('=IFERROR(ROUND(MIN(100,MAX(0,F16)),1),0)');
  sh.getRange('B3').setFormula('=IFERROR(ROUND(SUM(C6:C13),2),1)');
  sh.getRange('E3').setFormula('=IFERROR(' + taxRef + '!G3,0)');
  sh.getRange('F3').setFormula('=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)');
  sh.getRange('G3').setFormula('=E11').setNumberFormat('0.0');
  sh.getRange('H3').setValue(HD_DEC_BAT_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired DECISION_&_BATTERY_ENGINE (10.0% weight, HD_CMP_04B) into 8-component HD SCORING_ENGINE (total = 100.0%)';
}

function wireDecBatIntoHDTaxonomyAndTree_(ss) {
  const tax = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 15) {
    tax.getRange('E15').setValue('DECISION_&_BATTERY_ENGINE (Net Battery + 30D Audit) + RUBRIC_MASTER_SCORE & WIP <= 2');
    // Acyclic blend of Hub-relayed RUBRIC_MASTER_SCORE and SCORING_ENGINE!E11
    tax.getRange('F15').setFormula('=IFERROR(ROUND((VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,66.5))+\'⚖️ SCORING_ENGINE\'!E11)/2,1),75)');
    // Update Sky Wave reference from R15 -> R16
    tax.getRange('C13').setFormula('=\'⚖️ SCORING_ENGINE\'!C16');
    tax.getRange('C14').setFormula('=\'⚖️ SCORING_ENGINE\'!C16');
  }
  return 'Linked HD_SKL_10 (TAX!F15) acyclically to RUBRIC_MASTER_SCORE + ENG!E11 & updated Sky Wave refs -> C16';
}

function syncDecBatToHDCalculations_(ss, decDiag) {
  const calc = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  // Update HD_SKY_WAVE_MULT (R8) reference from R15 -> R16
  calc.getRange('B8').setFormula('=\'⚖️ SCORING_ENGINE\'!C16');
  calc.getRange('C8').setFormula('=\'⚖️ SCORING_ENGINE\'!H16');
  calc.getRange('D8').setValue('Synced with SCORING_ENGINE!C16');

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['HD_DECISION_BATTERY_SCORE', '=\'⚖️ SCORING_ENGINE\'!E11', '=\'⚖️ SCORING_ENGINE\'!H11', 'DECISION_&_BATTERY_ENGINE resonance score (10.0% weight)', '0.0'],
    ['HD_NET_BATTERY_PCT', '=IFERROR(IF(\'DECISION_&_BATTERY_ENGINE\'!$F$11<=1,\'DECISION_&_BATTERY_ENGINE\'!$F$11*100,\'DECISION_&_BATTERY_ENGINE\'!$F$11),100)', '=IFERROR(\'DECISION_&_BATTERY_ENGINE\'!$H$11,"PEAK")', 'Composite Non-Sacral Net Battery Index (BAT_01..BAT_05)', '0.0'],
    ['HD_DECISION_AUDIT_ENTRIES', '=IFERROR(COUNTA(\'DECISION_&_BATTERY_ENGINE\'!$C$22:$C$29)+COUNTA(\'DECISION_&_BATTERY_ENGINE\'!$C$34:$C$39),0)', decDiag.tabPresent ? '=IFERROR("Success "&TEXT(\'DECISION_&_BATTERY_ENGINE\'!$C$32,"0%")&" · Splenic "&TEXT(\'DECISION_&_BATTERY_ENGINE\'!$G$32,"0%"),"DECBAT_LINKED")' : 'FALLBACK_MODE', 'Logged Invitation Gatekeeper + 30-Day Alignment Audit entries', '#,##0']
  ];
  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    calc.getRange(r, 1, 1, 4).setValues([ent.slice(0, 4)]);
    calc.getRange(r, 2).setNumberFormat(ent[4]);
  });

  return 'Updated HD_SKY_WAVE_MULT -> R16 & synced 3 Decision/Battery metrics in CALCULATIONS';
}

function syncDecBatToHDLexicon_(ss) {
  const lex = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_DECISION_BATTERY_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (6 + keys.indexOf(kName)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    kName, 'EARNED_EXECUTION / DECISION_&_BATTERY_ENGINE',
    '=\'⚖️ SCORING_ENGINE\'!E11', 'SCORE_0_100', '=\'⚖️ SCORING_ENGINE\'!C11', '=\'⚖️ SCORING_ENGINE\'!H11',
    '10.0% weighted component from DECISION_&_BATTERY_ENGINE Net Battery & 30-Day Audit'
  ]]);
  lex.getRange(r, 3).setNumberFormat('0.0');
  lex.getRange(r, 5).setNumberFormat('0.0%');

  return 'Synced ' + kName + ' in LEXICON row ' + r;
}

function syncDecBatToHDSignalsOut_(ss, decDiag) {
  const out = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  // Update HD_SKY_WAVE_MULT (R21) references from R15 -> R16
  out.getRange('E21:G21').setValues([[
    '=\'⚖️ SCORING_ENGINE\'!C16',
    '=ROUND(((\'⚖️ SCORING_ENGINE\'!D16+1)/2)*100,1)',
    '=\'⚖️ SCORING_ENGINE\'!H16'
  ]]);

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_DECISION_BATTERY_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Human_Design_OS', '🔋', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Decision & Battery',
    '=\'⚖️ SCORING_ENGINE\'!E11', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H11', '=NOW()', 6,
    'DECISION_&_BATTERY_ENGINE score (' + decDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Updated HD_SKY_WAVE_MULT -> R16 & synced HD_DECISION_BATTERY_SCORE in SIGNALS_OUT row ' + r;
}

function bumpHDSchemaTo372_(ss, nowStr) {
  const tax = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(HD_DEC_BAT_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(HD_DEC_BAT_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(HD_DEC_BAT_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const rub = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.RUB);
  if (rub) rub.getRange('K3').setFormula('=NOW()');
  const meta = ss.getSheetByName(HD_DEC_BAT_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', HD_DEC_BAT_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Skill Decision & Battery + Advisory + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_HD_DECBAT_ADVISORY_BLUEPRINT_SKY_WAVE');
  }
  return 'Bumped Schema_Version to ' + HD_DEC_BAT_CFG.SCHEMA_VERSION;
}

function auditHDDecBat5TabSymbiosis_(ss) {
  const tabs = [HD_DEC_BAT_CFG.TABS.TAX, HD_DEC_BAT_CFG.TABS.RUB, HD_DEC_BAT_CFG.TABS.TREE, HD_DEC_BAT_CFG.TABS.ENG, HD_DEC_BAT_CFG.TABS.LEX];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  const missing = [];

  tabs.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) { missing.push(tName); errors.push({ tab: tName, error: 'MISSING_TAB' }); return; }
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

  const taxXp = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(HD_DEC_BAT_CFG.TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);

  return {
    allClean: (missing.length === 0 && errors.length === 0 && xpParity && proofParity),
    missingTabs: missing,
    xpParityLocked: xpParity,
    xpAcrossAll5Tabs: { taxonomyG3: taxXp, skillTreeD3: treeXp, scoringEngineE3: engXp, lexiconB3: lexXp, rubricGeneratorI3: rubXp },
    proofScoreParityLocked: proofParity,
    proofScoreAcrossTabs: { scoringEngineF3: engProof, skillTreeF3: treeProof, lexiconD3: lexProof },
    formulaErrors: errors
  };
}

function resolveHDDecBatWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(HD_DEC_BAT_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < HD_DEC_BAT_CFG.TITLE_HINTS.length; i++) {
    const hint = HD_DEC_BAT_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('HUMAN_DESIGN') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Human_Design_OS.');
}
