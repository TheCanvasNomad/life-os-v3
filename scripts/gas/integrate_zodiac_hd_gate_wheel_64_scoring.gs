/**
 * ============================================================================
 * LIFE OS v3.6.1 — ZODIAC_OS HD_GATE_WHEEL_64 SCORING & 5-TAB SYMBIOSIS ENGINE
 * File: scripts/gas/integrate_zodiac_hd_gate_wheel_64_scoring.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.6.0 -> v3.6.1):
 *  - Verified live HD_GATE_WHEEL_64 layout (Col A blank margin; Section 1
 *    64-Gate Rave Mandala in B6:K69; Section 2 36-Channel Electromagnetic
 *    Matrix CH_01..CH_36 in B74:K109)
 *  - Binds ZOD_CMP_05B (10.0% weight) directly to real 64-gate coverage
 *    (COUNT(B6:B69)=64), natal active gates (I6:I69<>OPEN), live Active_Now
 *    channels (J74:J109=TRUE), and CONTEXT_IN!HD_STRATEGY_COHERENCE
 *  - Preserves 7-component 100.0% weight sum (25/15/10/15/15/10/10), direct
 *    TRANSIT_RADAR aspect scoring (ZOD_CMP_05A), ZOD_MOD_01 (R14), fixed '='
 *    on ZOD_WAVE_01!C15 (R15), and ZOD_RADAR_SYNC Meeus JD guard (R16)
 *  - Links SKILL_TAXONOMY_MATRIX!F14 (ZOD_SKL_09) directly to SCORING_ENGINE!E11
 *  - Uses live =NOW(), Schema 3.6.1 sync, Law 8 unmerged audit coordinates
 *    (TREE!D3 XP, TREE!F3 Proof), and publishes ZOD_HD_WHEEL_SCORE (Row 25)
 *    for Feed_Hub!SIGNAL_BUS (Row 629, Zero-PII).
 * ============================================================================
 */

const ZOD_HD64_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.6.1',
  TABS: {
    HD64: 'HD_GATE_WHEEL_64',
    AE: 'ASPECTS_&_ELEMENTS',
    LH: 'LUMINARIES_&_HOUSES',
    RADAR: 'TRANSIT_RADAR',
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
    RED_FG: '#991B1B'
  }
};

function integrateHDGateWheel64IntoZodiacScoring() {
  const ss = resolveZodHD64Workbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const hdDiag = inspectHDGateWheel64_(ss, nowStr);
  const engLog = wireHD64IntoScoringEngine_(ss, hdDiag);
  const taxLog = wireHD64IntoTaxonomyAndTree_(ss);
  const calcLog = syncHD64ToCalculations_(ss, hdDiag);
  const lexLog = syncHD64ToLexicon_(ss);
  const outLog = syncHD64ToSignalsOut_(ss, hdDiag);
  const verLog = bumpZodiacSchemaTo361_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditHD645TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_HD_GATE_WHEEL_64_LOCKED' : 'ZODIAC_OS_HD64_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZOD_HD64_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    hdGateWheel64Diagnostics: hdDiag,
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

function inspectHDGateWheel64_(ss, nowStr) {
  const sh = ss.getSheetByName(ZOD_HD64_CFG.TABS.HD64);
  if (!sh) {
    return {
      tabPresent: false,
      gateCount: 0,
      status: 'HD_GATE_WHEEL_64_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const gateVals = sh.getRange('B6:B69').getValues().flat().filter(function (v) { return v !== '' && !isNaN(Number(v)); });
  return {
    tabPresent: true,
    gateCount: gateVals.length,
    rowCount: sh.getLastRow(),
    colCount: sh.getLastColumn(),
    status: gateVals.length >= 64 ? 'HD_64_WHEEL_POPULATED' : 'HD_64_PARTIAL_ROWS',
    checkedAtUtc: nowStr
  };
}

function wireHD64IntoScoringEngine_(ss, hdDiag) {
  const sh = ss.getSheetByName(ZOD_HD64_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';

  const momExpr = '=IFERROR(ROUND(MIN(100,MAX(0,(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))*0.70)+(MIN(100,50+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Trine*")*12)+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Sext*")*8)+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Conj*")*10)-(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Sq*")*5)-(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Opp*")*5))*0.30))),1),80)';

  const hdWheelScoreExpr = hdDiag.tabPresent
    ? '=IFERROR(MIN(100,ROUND((MIN(64,COUNT(\'HD_GATE_WHEEL_64\'!$B$6:$B$69))/64)*40+(MIN(30,COUNTIF(\'HD_GATE_WHEEL_64\'!$I$6:$I$69,"<>OPEN")+COUNTIF(\'HD_GATE_WHEEL_64\'!$J$74:$J$109,TRUE))/30)*35+(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*0.25),1)),75)'
    : '=IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)';

  sh.getRange('A1').setValue('⚖️ ZODIAC_OS — HD64 + ASPECTS_&_ELEMENTS + LH + TRANSIT RADAR ENGINE (LAW 9 · v' + ZOD_HD64_CFG.SCHEMA_VERSION + ')');

  const compRows = [
    ['ZOD_CMP_01', 'Fixed 10H Solar & Luminary Alignment', 0.25, '=IFERROR(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,""),"")', '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Fixed natal/solar baseline via ZODIAC_ALIGNMENT (25.0% weight)'],
    ['ZOD_CMP_02', '6H Craft Stamina & WIP Ceiling (<= 2)', 0.15, '=IFERROR("WIP "&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2 · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)),1),"")', '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"CONTROLLED","OVER_WIP"))', 'Earned WIP <= 2 & 12H Lunar discipline (15.0% weight)'],
    ['ZOD_CMP_03', 'Aspect Geometry & Esoteric Synthesis', 0.10, '=IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"SYNTHESIZING","SEEDING"))', 'Aspect/element & NUM_ALIGNMENT_INDEX coherence (10.0% weight)'],
    ['ZOD_CMP_04', 'Cardinal/1H Somatic Shield', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))))/2,1),60)', '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"STEADY","STRAINED"))', 'Earned DAILY_ENERGY & Somatic Calm (100 - ACUTE_STRESS) (15.0% weight)'],
    ['ZOD_CMP_05A', 'Transit Radar & Aspect Timing', 0.15, momExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 80, '=IF(E10>=85,"SURGING_RADAR",IF(E10>=65,"ACTIVE_RADAR","QUIET_RADAR"))', 'Direct TRANSIT_RADAR 13-body aspects + SOLAR_MOMENTUM (15.0% weight)'],
    ['ZOD_CMP_05B', 'HD Gate Wheel 64 Resonance', 0.10, hdWheelScoreExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 75, '=IF(E11>=G11,"GATE_MET",IF(E11>=55,"WHEEL_ALIGNED","CONDITIONED_DRIFT"))', 'HD_GATE_WHEEL_64 64-gate coverage, 36-channel live activation & coherence (10.0% weight)'],
    ['ZOD_CMP_06', '10-Skill Tree & Rubric Mastery Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.5),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D12),0)))', '=ROUND(C12*E12,2)', 80, '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))', '50% Verified Rubric % + 50% 10-Skill Tree progression (10.0% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C12').setNumberFormat('0.0%');
  sh.getRange('E6:G12').setNumberFormat('0.0');
  sh.getRange('D8:D12').setNumberFormat('0.0');

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E10,E11)-50)/25)),3)';

  sh.getRange('A14:I15').setValues([
    [
      'ZOD_MOD_01', 'Earned Discipline Vs. Transit Spike Guard', '+/-5.0 PTS',
      '=ROUND((E7+E9)/2,1)', '=IF(D14>=75,5,IF(D14<50,-5,0))', '=ROUND(SUM(F6:F12)+E14,2)',
      '75+ / <50', '=IF(E14>0,"COHERENCE_BOOST",IF(E14<0,"FRICTION_DRAG","NEUTRAL"))',
      'Rewards earned WIP & somatic control rather than ungrounded transit/wheel spikes'
    ],
    [
      'ZOD_WAVE_01', 'Sky Wave / Harmonic Alignment Pulse', '=ROUND(1+(D15*0.08),3)',
      waveOscFormula, '=ROUND(AVERAGE(E6,E10,E11),1)', '=ROUND((SUM(F6:F12)+E14)*C15,2)',
      '[-1..+1]', '=IF(D15>=0.6,"CREST_SURGE",IF(D15>=0.15,"RISING_SWELL",IF(D15<=-0.6,"TROUGH_DAMPENING",IF(D15<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
      'Harmonic wave (0.92x–1.08x) driven by 10H Solar (E6), Radar (E10) & HD64 Wheel (E11)'
    ]
  ]).setFontWeight('bold').setBackground(ZOD_HD64_CFG.PALETTE.KPI_BG);
  sh.getRange('C15').setNumberFormat('0.00"x"');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00');

  sh.getRange('G2').setValue('HD64_Wheel_Score');
  sh.getRange('A3').setFormula('=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)');
  sh.getRange('B3').setFormula('=IFERROR(ROUND(SUM(C6:C12),2),1)');
  sh.getRange('E3').setFormula('=IFERROR(' + taxRef + '!G3,0)');
  sh.getRange('F3').setFormula('=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)');
  sh.getRange('G3').setFormula('=E11').setNumberFormat('0.0');
  sh.getRange('H3').setValue(ZOD_HD64_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired HD_GATE_WHEEL_64 (10.0% weight, ZOD_CMP_05B) into SCORING_ENGINE (total = 100.0%) + preserved ZOD_RADAR_SYNC (R16)';
}

function wireHD64IntoTaxonomyAndTree_(ss) {
  const tax = ss.getSheetByName(ZOD_HD64_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 14) {
    tax.getRange('F14').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!E11,75)');
  }
  return 'Linked HD Gate/Line skill row (F14) in SKILL_TAXONOMY_MATRIX to SCORING_ENGINE!E11';
}

function syncHD64ToCalculations_(ss, hdDiag) {
  const calc = ss.getSheetByName(ZOD_HD64_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['ZOD_HD_WHEEL_SCORE', '=\'⚖️ SCORING_ENGINE\'!E11', '=\'⚖️ SCORING_ENGINE\'!H11', 'HD_GATE_WHEEL_64 resonance score (10.0% weight in SCORING_ENGINE)', '0.0'],
    ['ZOD_HD_WHEEL_GATES', '=IFERROR(COUNT(\'HD_GATE_WHEEL_64\'!$B$6:$B$69),0)', hdDiag.tabPresent ? 'HD_64_LINKED' : 'FALLBACK_MODE', '64-Gate Rave Mandala entries in HD_GATE_WHEEL_64', '#,##0'],
    ['ZOD_HD_ACTIVE_CHANNELS', '=IFERROR(COUNTIF(\'HD_GATE_WHEEL_64\'!$J$74:$J$109,TRUE),0)', 'LIVE_CHANNELS', 'Live electromagnetic Active_Now channels in 36-channel matrix', '#,##0']
  ];

  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    calc.getRange(r, 1, 1, 4).setValues([[ent[0], ent[1], ent[2], ent[3]]])
      .setBorder(true, true, true, true, true, true, ZOD_HD64_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    calc.getRange(r, 1, 1, 2).setFontWeight('bold');
    calc.getRange(r, 2).setNumberFormat(ent[4]).setHorizontalAlignment('right');
    calc.getRange(r, 3).setHorizontalAlignment('center');
  });

  return 'Synced ZOD_HD_WHEEL_SCORE, ZOD_HD_WHEEL_GATES & ZOD_HD_ACTIVE_CHANNELS in CALCULATIONS';
}

function syncHD64ToLexicon_(ss) {
  const lex = ss.getSheetByName(ZOD_HD64_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'ZOD_HD_WHEEL_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (6 + keys.indexOf(kName)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    kName, 'DYNAMIC_TRANSIT / HD_GATE_WHEEL_64', '=\'⚖️ SCORING_ENGINE\'!E11', 'SCORE_0_100',
    '=\'⚖️ SCORING_ENGINE\'!C11', '=\'⚖️ SCORING_ENGINE\'!H11',
    '10.0% weighted component from HD_GATE_WHEEL_64 64-gate & 36-channel engine'
  ]]).setBorder(true, true, true, true, true, true, ZOD_HD64_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  lex.getRange(r, 1).setFontWeight('bold');
  lex.getRange(r, 3).setNumberFormat('0.0').setHorizontalAlignment('right');
  lex.getRange(r, 5).setNumberFormat('0.0%').setHorizontalAlignment('center');
  lex.getRange(r, 6).setHorizontalAlignment('center');

  return 'Synced ' + kName + ' in LEXICON row ' + r;
}

function syncHD64ToSignalsOut_(ss, hdDiag) {
  const out = ss.getSheetByName(ZOD_HD64_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'ZOD_HD_WHEEL_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Zodiac_OS', '🎡', 'Pillar 6 / Natal Transits & OPS_GOVERNOR / HD_GATE_WHEEL_64',
    '=\'⚖️ SCORING_ENGINE\'!E11', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H11', '=NOW()', 6,
    'HD_GATE_WHEEL_64 resonance score (' + hdDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced ' + kName + ' in SIGNALS_OUT row ' + r;
}

function bumpZodiacSchemaTo361_(ss, nowStr) {
  const tax = ss.getSheetByName(ZOD_HD64_CFG.TABS.TAX);
  if (tax) tax.getRange('M3').setValue(ZOD_HD64_CFG.SCHEMA_VERSION);
  const tree = ss.getSheetByName(ZOD_HD64_CFG.TABS.TREE);
  if (tree) tree.getRange('N3').setValue(ZOD_HD64_CFG.SCHEMA_VERSION);
  const lex = ss.getSheetByName(ZOD_HD64_CFG.TABS.LEX);
  if (lex) lex.getRange('F3').setValue(ZOD_HD64_CFG.SCHEMA_VERSION);
  const meta = ss.getSheetByName(ZOD_HD64_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_HD64_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · HD64 + AE + LH + Transit Radar + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_HD64_AE_LH_RADAR_WAVE_SYMBIOSIS');
  }
  return 'Bumped Schema_Version to ' + ZOD_HD64_CFG.SCHEMA_VERSION;
}

function auditHD645TabSymbiosis_(ss) {
  const tabs = [ZOD_HD64_CFG.TABS.TAX, ZOD_HD64_CFG.TABS.RUB, ZOD_HD64_CFG.TABS.TREE, ZOD_HD64_CFG.TABS.ENG, ZOD_HD64_CFG.TABS.LEX];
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

  const taxXp = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZOD_HD64_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function resolveZodHD64Workbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_HD64_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < ZOD_HD64_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_HD64_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles('title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false');
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
