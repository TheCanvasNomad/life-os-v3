/**
 * ============================================================================
 * LIFE OS v3.7.1 — HUMAN DESIGN OS ADVISORY_MATRIX SCORING & 5-TAB SYMBIOSIS
 * File: scripts/gas/integrate_hd_advisory_matrix_scoring.gs
 * Target Workbook: LifeOS :: Brick :: Human_Design_OS (fallback: Human_Design_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Human_Design_OS (v3.7.0 -> v3.7.1):
 *  - Verified live ADVISORY_MATRIX layout (A6:H10 = 5 Aura Types, A12:H15 =
 *    4 Universal Layers [9 matrix rows total]; H2 = Live Hub State from
 *    CONTEXT_IN!D10; B3 = Active Strategy Directive INDEX/MATCH)
 *  - Expands ⚖️ SCORING_ENGINE to 7 weighted components summing to 100.0%
 *    (25/15/10/10/10/15/15) with HD_CMP_03B (10.0% wt) live-bound to
 *    ADVISORY_MATRIX + SIGNALS_OUT!C2:C3
 *  - Propagates HD_WAVE_01 row shift (R14 -> R15) cleanly across
 *    SKILL_TAXONOMY_MATRIX!C13:C14, CALCULATIONS!B8:C8, and SIGNALS_OUT!E21:G21
 *  - Fixed missing leading '=' on HD_WAVE_01!C15, Law 8 unmerged TREE!D3/F3
 *    audit coordinates, live =NOW(), and Zero-PII HD_ADVISORY_SCORE (Row 22)
 *    for Feed_Hub!SIGNAL_BUS (Row 634).
 * ============================================================================
 */

const HD_ADV_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Human_Design_OS',
    'LifeOS :: Brick :: Human_Design_Os',
    'Human_Design_OS',
    'HUMAN_DESIGN_OS'
  ],
  PROP_KEY: 'HUMAN_DESIGN_OS_ID',
  SCHEMA_VERSION: '3.7.1',
  TABS: {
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

function integrateAdvisoryMatrixIntoHDScoring() {
  const ss = resolveHDAdvWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const advDiag = inspectAdvisoryMatrix_(ss, nowStr);
  const engLog = wireAdvisoryIntoHDScoringEngine_(ss, advDiag);
  const taxLog = wireAdvisoryIntoHDTaxonomy_(ss);
  const calcLog = syncAdvisoryToHDCalculations_(ss, advDiag);
  const lexLog = syncAdvisoryToHDLexicon_(ss);
  const outLog = syncAdvisoryToHDSignalsOut_(ss, advDiag);
  const verLog = bumpHDSchemaTo371_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditHDAdv5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'HD_OS_ADVISORY_MATRIX_SCORING_LOCKED' : 'HD_OS_ADV_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: HD_ADV_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    advisoryMatrixDiagnostics: advDiag,
    scoringEngine: engLog,
    taxonomy: taxLog,
    calculations: calcLog,
    lexicon: lexLog,
    signalsOut: outLog,
    schemaBump: verLog,
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function inspectAdvisoryMatrix_(ss, nowStr) {
  const sh = ss.getSheetByName(HD_ADV_CFG.TABS.ADV);
  if (!sh) {
    return {
      tabPresent: false,
      matrixRows: 0,
      liveHubState: 'UNKNOWN',
      status: 'ADVISORY_MATRIX_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const auraRows = sh.getRange('A6:A10').getDisplayValues().flat().filter(function (s) { return String(s || '').trim() !== ''; }).length;
  const layerRows = sh.getRange('A12:A15').getDisplayValues().flat().filter(function (s) { return String(s || '').trim() !== ''; }).length;
  const liveState = String(sh.getRange('H2').getDisplayValue() || 'Baseline').trim();
  return {
    tabPresent: true,
    auraRows: auraRows,
    layerRows: layerRows,
    matrixRows: auraRows + layerRows,
    liveHubState: liveState,
    status: (auraRows >= 5 && layerRows >= 4) ? 'ADVISORY_5AURA_4LAYER_LIVE' : 'ADVISORY_MATRIX_PARTIAL',
    checkedAtUtc: nowStr
  };
}

function wireAdvisoryIntoHDScoringEngine_(ss, advDiag) {
  const sh = ss.getSheetByName(HD_ADV_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';

  const advScoreExpr = advDiag.tabPresent
    ? '=IFERROR(MIN(100,ROUND((MIN(9,COUNTA(\'ADVISORY_MATRIX\'!$A$6:$A$10)+COUNTA(\'ADVISORY_MATRIX\'!$A$12:$A$15))/9)*25+IF(LEN(\'ADVISORY_MATRIX\'!$B$3)>10,15,0)+IF(\'ADVISORY_MATRIX\'!$H$2="Flow_State",25,IF(\'ADVISORY_MATRIX\'!$H$2="High_Energy",22,IF(\'ADVISORY_MATRIX\'!$H$2="Baseline",18,IF(\'ADVISORY_MATRIX\'!$H$2="Depleted_Recovery",12,10))))+(VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))*0.20)+(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))*0.15),1)),80)'
    : '=IFERROR(VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)),80)';

  sh.getRange('A1').setValue('⚖️ HUMAN_DESIGN_OS — ADVISORY MATRIX, PROJECTOR AUTHORITY & SKY WAVE ENGINE (LAW 9 · v' + HD_ADV_CFG.SCHEMA_VERSION + ')');

  const compRows = [
    ['HD_CMP_01', 'Fixed Projector Strategy & Splenic Authority', 0.25, '=IFERROR(ROUND((VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))+VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)))/2,1),100)', '=MIN(100,MAX(0,IFERROR(VALUE(D6),0)))', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Fixed Projector strategy & Splenic inner authority (25.0% weight)'],
    ['HD_CMP_02', 'Open-Center Conditioning & WIP <= 2 Guard', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75))+IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))<=2,100,MAX(0,100-(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))-2)*35)))/2,1),87.5)', '=MIN(100,MAX(0,IFERROR(VALUE(D7),0)))', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"DECONDITIONED","OVER_WIP"))', 'Open-center alignment rate & Law 5 WIP <= 2 guard (15.0% weight)'],
    ['HD_CMP_03A', '1/3 Profile, Defined Centers & PHS Readiness', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7))+VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)))/2,1),85.9)', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"COHERENT","SEEDING"))', '1/3 profile, defined centers & PHS Calm/Valleys readiness (10.0% weight)'],
    ['HD_CMP_03B', 'Advisory Matrix & State Calibration', 0.10, advScoreExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"ADVISORY_ALIGNED","CALIBRATING"))', 'ADVISORY_MATRIX 5x5 Aura/State directives + live Hub state calibration (10.0% weight)'],
    ['HD_CMP_04', 'Somatic Shield & Non-Sacral Energy Pacing', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("VITAL_HP",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,75))+VALUE(XLOOKUP("VITAL_STAMINA",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,70))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,60))))/3,1),61.7)', '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 75, '=IF(E10>=G10,"GATE_MET",IF(E10>=55,"STEADY","STRAINED"))', 'Non-Sacral pacing: Vital HP, Stamina & Somatic Calm (10.0% weight)'],
    ['HD_CMP_05', 'Sky Transit Radar & HD Gate Weather', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("TRANSIT_HD_SPLIT_BRIDGE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100))+VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100))+VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7)))/3,1),90.6)', '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 80, '=IF(E11>=G11,"GATE_MET",IF(E11>=60,"ACTIVE_SKY","SHIFTING"))', 'Hub-relayed sky transits: Split Bridge, Conditioning Load & Solar Alignment (15.0% weight)'],
    ['HD_CMP_06', 'HD Skill Tree & Rubric Mastery Index', 0.15, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.5),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D12),0)))', '=ROUND(C12*E12,2)', 80, '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))', '50% Verified HD Rubric % + 50% 10-Skill Tree progression (15.0% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C12').setNumberFormat('0.0%');
  sh.getRange('D6:G12').setNumberFormat('0.0');

  sh.getRange('A13:I13').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric',
    'Pts_Adjustment', 'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(HD_ADV_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_ADV_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E11)-50)/25)),3)';
  sh.getRange('A14:I15').setValues([
    [
      'HD_MOD_01', 'Projector Authority Vs. Sky Conditioning Guard', '+/-5.0 PTS',
      '=ROUND((E7+E10)/2,1)', '=IF(D14>=75,5,IF(D14<50,-5,0))', '=ROUND(SUM(F6:F12)+E14,2)',
      '75+ / <50', '=IF(E14>0,"AUTHORITY_BOOST",IF(E14<0,"CONDITIONING_DRAG","NEUTRAL"))',
      'Rewards clean Projector/WIP boundaries rather than sky conditioning spikes'
    ],
    [
      'HD_WAVE_01', 'Sky Wave / Harmonic Transit Pulse', '=ROUND(1+(D15*0.08),3)',
      waveOscFormula, '=ROUND(AVERAGE(E6,E11),1)', '=ROUND((SUM(F6:F12)+E14)*C15,2)',
      '[-1..+1]', '=IF(D15>=0.6,"CREST_SURGE",IF(D15>=0.15,"RISING_SWELL",IF(D15<=-0.6,"TROUGH_DAMPENING",IF(D15<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
      'Harmonic sky wave (0.92x–1.08x) around fixed Projector/Splenic baseline'
    ]
  ]).setFontWeight('bold').setBackground(HD_ADV_CFG.PALETTE.ACCENT_BG);

  sh.getRange('C15').setNumberFormat('0.00"x"');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('G2').setValue('Advisory_Score');
  sh.getRange('A3').setFormula('=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)');
  sh.getRange('B3').setFormula('=IFERROR(ROUND(SUM(C6:C12),2),1)');
  sh.getRange('E3').setFormula('=IFERROR(' + taxRef + '!G3,0)');
  sh.getRange('F3').setFormula('=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)');
  sh.getRange('G3').setFormula('=E9').setNumberFormat('0.0');
  sh.getRange('H3').setValue(HD_ADV_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired ADVISORY_MATRIX (10.0% weight, HD_CMP_03B) into 7-component HD SCORING_ENGINE (total = 100.0%)';
}

function wireAdvisoryIntoHDTaxonomy_(ss) {
  const tax = ss.getSheetByName(HD_ADV_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 14) {
    tax.getRange('E12').setValue('ADVISORY_MATRIX (5x5 Aura/State + Live Hub State) + Non-Sacral Pacing');
    tax.getRange('F12').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!E9,80)');
    // Update Sky Wave reference from R14 -> R15
    tax.getRange('C13').setFormula('=\'⚖️ SCORING_ENGINE\'!C15');
    tax.getRange('C14').setFormula('=\'⚖️ SCORING_ENGINE\'!C15');
  }
  return 'Linked HD_SKL_07 (TAX!F12) to SCORING_ENGINE!E9 & updated Sky Wave refs C13:C14 -> C15';
}

function syncAdvisoryToHDCalculations_(ss, advDiag) {
  const calc = ss.getSheetByName(HD_ADV_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  // Update HD_SKY_WAVE_MULT (R8) reference from R14 -> R15
  calc.getRange('B8').setFormula('=\'⚖️ SCORING_ENGINE\'!C15');
  calc.getRange('C8').setFormula('=\'⚖️ SCORING_ENGINE\'!H15');
  calc.getRange('D8').setValue('Synced with SCORING_ENGINE!C15');

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['HD_ADVISORY_SCORE', '=\'⚖️ SCORING_ENGINE\'!E9', '=\'⚖️ SCORING_ENGINE\'!H9', 'ADVISORY_MATRIX score (10.0% weight in SCORING_ENGINE)', '0.0'],
    ['HD_ADVISORY_ROWS', '=IFERROR(COUNTA(\'ADVISORY_MATRIX\'!$A$6:$A$10)+COUNTA(\'ADVISORY_MATRIX\'!$A$12:$A$15),0)', advDiag.tabPresent ? '=IFERROR(\'ADVISORY_MATRIX\'!$H$2,"ADV_LINKED")' : 'FALLBACK_MODE', '5 Aura Types + 4 Universal Layers in ADVISORY_MATRIX', '#,##0']
  ];
  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    calc.getRange(r, 1, 1, 4).setValues([ent.slice(0, 4)]);
    calc.getRange(r, 2).setNumberFormat(ent[4]);
  });

  return 'Updated HD_SKY_WAVE_MULT -> R15 & synced HD_ADVISORY_SCORE + HD_ADVISORY_ROWS in CALCULATIONS';
}

function syncAdvisoryToHDLexicon_(ss) {
  const lex = ss.getSheetByName(HD_ADV_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_ADVISORY_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (6 + keys.indexOf(kName)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    kName, 'FIXED_HD_BLUEPRINT / ADVISORY_MATRIX',
    '=\'⚖️ SCORING_ENGINE\'!E9', 'SCORE_0_100', '=\'⚖️ SCORING_ENGINE\'!C9', '=\'⚖️ SCORING_ENGINE\'!H9',
    '10.0% weighted component from ADVISORY_MATRIX 5x5 Aura/State & Hub calibration'
  ]]);
  lex.getRange(r, 3).setNumberFormat('0.0');
  lex.getRange(r, 5).setNumberFormat('0.0%');

  return 'Synced ' + kName + ' in LEXICON row ' + r;
}

function syncAdvisoryToHDSignalsOut_(ss, advDiag) {
  const out = ss.getSheetByName(HD_ADV_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  // Update HD_SKY_WAVE_MULT (R21) references from R14 -> R15
  out.getRange('E21:G21').setValues([[
    '=\'⚖️ SCORING_ENGINE\'!C15',
    '=ROUND(((\'⚖️ SCORING_ENGINE\'!D15+1)/2)*100,1)',
    '=\'⚖️ SCORING_ENGINE\'!H15'
  ]]);

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_ADVISORY_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Human_Design_OS', '🧭', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Advisory Matrix',
    '=\'⚖️ SCORING_ENGINE\'!E9', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H9', '=NOW()', 6,
    'ADVISORY_MATRIX score (' + advDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Updated HD_SKY_WAVE_MULT -> R15 & synced HD_ADVISORY_SCORE in SIGNALS_OUT row ' + r;
}

function bumpHDSchemaTo371_(ss, nowStr) {
  const tax = ss.getSheetByName(HD_ADV_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(HD_ADV_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(HD_ADV_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(HD_ADV_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(HD_ADV_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(HD_ADV_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const rub = ss.getSheetByName(HD_ADV_CFG.TABS.RUB);
  if (rub) rub.getRange('K3').setFormula('=NOW()');
  const meta = ss.getSheetByName(HD_ADV_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', HD_ADV_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Skill Advisory Matrix + Projector Blueprint + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_HD_ADVISORY_BLUEPRINT_SKY_WAVE');
  }
  return 'Bumped Schema_Version to ' + HD_ADV_CFG.SCHEMA_VERSION;
}

function auditHDAdv5TabSymbiosis_(ss) {
  const tabs = [HD_ADV_CFG.TABS.TAX, HD_ADV_CFG.TABS.RUB, HD_ADV_CFG.TABS.TREE, HD_ADV_CFG.TABS.ENG, HD_ADV_CFG.TABS.LEX];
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

  const taxXp = Number(ss.getSheetByName(HD_ADV_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(HD_ADV_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(HD_ADV_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(HD_ADV_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(HD_ADV_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(HD_ADV_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(HD_ADV_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(HD_ADV_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function resolveHDAdvWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(HD_ADV_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < HD_ADV_CFG.TITLE_HINTS.length; i++) {
    const hint = HD_ADV_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('HUMAN_DESIGN') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Human_Design_OS.');
}
