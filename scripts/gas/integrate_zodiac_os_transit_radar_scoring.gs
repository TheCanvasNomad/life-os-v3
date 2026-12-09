/**
 * ============================================================================
 * LIFE OS v3.4.1 — ZODIAC_OS TRANSIT RADAR INTEGRATION & FRESHNESS GUARD
 * File: scripts/gas/integrate_zodiac_os_transit_radar_scoring.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.4.0 -> v3.4.1):
 *  - Verified live TRANSIT_RADAR Meeus/VSOP87 Ephemeris Engine layout:
 *      * Live Julian Day clock: TRANSIT_RADAR!$C$5
 *      * 13-body Tightest Natal Aspects: TRANSIT_RADAR!$H$8:$H$20
 *      * Section 5 Hub Export Readouts: TRANSIT_RADAR!$B$40:$E$50
 *        (TRANSIT_HD_CONDITIONING_LOAD, TRANSIT_HD_SPLIT_BRIDGE, ACTIVE_TRANSIT_CHANNELS_LIST)
 *  - Expands ⚖️ SCORING_ENGINE from 6 to 7 components = 100.0% weight:
 *      * ZOD_CMP_05A (10%): Direct TRANSIT_RADAR Momentum (70% SOLAR_MOMENTUM + 30% live aspect balance)
 *      * ZOD_CMP_05B (10%): Direct TRANSIT_RADAR HD Weather (50% HD_STRATEGY_COHERENCE + 50% conditioning buffer)
 *      * ZOD_CMP_06  (10%): Skill Tree & Rubric Mastery Index
 *  - Fixes missing leading '=' on ZOD_WAVE_01!C15 (=ROUND(1+(D15*0.08),3))
 *  - Preserves Row 13 MOD_ID subheader cleanly when expanding components to R6:R12
 *  - Replaces static freshness text with live Meeus JD freshness guard on ZOD_RADAR_SYNC (R16)
 *  - Uses real live SIGNALS_OUT/CONTEXT_IN keys, live =NOW(), Schema 3.4.1 sync,
 *    and publishes ZODIAC_RADAR_MOMENTUM (Row 24, Zero-PII) for Feed_Hub!SIGNAL_BUS.
 * ============================================================================
 */

const ZOD_RADAR_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.4.1',
  TABS: {
    RADAR: 'TRANSIT_RADAR',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    TREE: '🌳 SKILL_TREE',
    RUB: '📐 RUBRIC_GENERATOR',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    LEX: '📖 LEXICON',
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
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  }
};

function integrateTransitRadarIntoZodiacScoring() {
  const ss = resolveZodRadarWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const radarDiag = inspectTransitRadarFreshness_(ss, nowStr);
  const engLog = upgradeScoringEngineWithTransitRadar_(ss, radarDiag);
  const calcLog = syncRadarMetricsToCalculations_(ss);
  const lexLog = syncRadarMetricsToLexicon_(ss);
  const outLog = syncRadarMetricsToSignalsOut_(ss, radarDiag);
  const verLog = bumpZodiacSchemaTo341_(ss, nowStr);

  SpreadsheetApp.flush();

  const report = {
    status: 'ZODIAC_OS_TRANSIT_RADAR_SCORING_INTEGRATED',
    workbook: ss.getName(),
    schemaVersion: ZOD_RADAR_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    radarDiagnostics: radarDiag,
    scoringEngine: engLog,
    calculations: calcLog,
    lexicon: lexLog,
    signalsOut: outLog,
    schemaBump: verLog
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function inspectTransitRadarFreshness_(ss, nowStr) {
  const radar = ss.getSheetByName(ZOD_RADAR_CFG.TABS.RADAR);
  if (!radar) {
    return {
      radarTabPresent: false,
      freshnessStatus: 'RADAR_TAB_MISSING_FALLBACK_ACTIVE',
      julianDay: null,
      checkedAtUtc: nowStr
    };
  }

  const jdVal = Number(radar.getRange('C5').getValue() || 0);
  const hasLiveJd = jdVal > 2460000;
  return {
    radarTabPresent: true,
    freshnessStatus: hasLiveJd ? ('RADAR_LIVE_MEEUS_JD_' + jdVal.toFixed(1)) : 'RADAR_PRESENT_CHECK_EPHEMERIS_CLOCK',
    julianDay: hasLiveJd ? jdVal : null,
    checkedAtUtc: nowStr
  };
}

function upgradeScoringEngineWithTransitRadar_(ss, radarDiag) {
  const sh = ss.getSheetByName(ZOD_RADAR_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const hasRadar = Boolean(radarDiag && radarDiag.radarTabPresent);

  const momentumExpr = hasRadar
    ? 'IFERROR(ROUND(MIN(100,MAX(0,(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))*0.70)+(MIN(100,50+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Trine*")*12)+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Sext*")*8)+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Conj*")*10)-(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Sq*")*5)-(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Opp*")*5))*0.30))),1),80)'
    : 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80)),80)';

  const hdWeatherExpr = hasRadar
    ? 'IFERROR(ROUND(MIN(100,MAX(0,(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*0.50)+(MAX(0,100-(VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",TRANSIT_RADAR!$B$40:$B$50,TRANSIT_RADAR!$D$40:$D$50,50))*0.25))*0.50))),1),75)'
    : 'IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)';

  const compRows = [
    [
      'ZOD_CMP_01',
      'Fixed 10H Solar Zenith Alignment',
      0.25,
      '=IFERROR(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,""),"")',
      '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
      '=ROUND(C6*E6,2)',
      75,
      '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))',
      'Fixed natal/solar baseline via ZODIAC_ALIGNMENT (25% weight)'
    ],
    [
      'ZOD_CMP_02',
      'Earned WIP Ceiling & Lunar Discipline (<= 2)',
      0.15,
      '=IFERROR("WIP "&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2 · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)),1),"")',
      '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)',
      '=ROUND(C7*E7,2)',
      75,
      '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"CONTROLLED","OVER_WIP"))',
      'Mean of earned WIP ceiling compliance & 12H Lunar Regulation (15% weight)'
    ],
    [
      'ZOD_CMP_03',
      'Celestial Math & Hermetic Synthesis',
      0.15,
      '=IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))',
      '=ROUND(C8*E8,2)',
      75,
      '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"SYNTHESIZING","SEEDING"))',
      'NUM_ALIGNMENT_INDEX celestial math & synthesis coherence (15% weight)'
    ],
    [
      'ZOD_CMP_04',
      'Somatic Shield & Craft Stamina',
      0.15,
      '=IFERROR(ROUND((VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))))/2,1),60)',
      '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))',
      '=ROUND(C9*E9,2)',
      75,
      '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"STEADY","STRAINED"))',
      'Mean of DAILY_ENERGY & Somatic Calm (100 - ACUTE_STRESS) (15% weight)'
    ],
    [
      'ZOD_CMP_05A',
      'Transit Radar Momentum (Direct Radar)',
      0.10,
      '=' + momentumExpr,
      '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))',
      '=ROUND(C10*E10,2)',
      80,
      '=IF(E10>=85,"SURGING_RADAR",IF(E10>=65,"ACTIVE_RADAR","QUIET_RADAR"))',
      'Direct TRANSIT_RADAR 13-body aspect balance + SOLAR_MOMENTUM (10% weight)'
    ],
    [
      'ZOD_CMP_05B',
      'HD Gate/Line & Aspect Weather',
      0.10,
      '=' + hdWeatherExpr,
      '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))',
      '=ROUND(C11*E11,2)',
      75,
      '=IF(E11>=G11,"GATE_MET",IF(E11>=55,"ACTIVE_WEATHER","SHIFTING"))',
      'Direct TRANSIT_RADAR conditioning load + HD_STRATEGY_COHERENCE (10% weight)'
    ],
    [
      'ZOD_CMP_06',
      'Skill Tree & Rubric Mastery Index',
      0.10,
      '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C13)*20)*0.5),1),0)',
      '=MIN(100,MAX(0,IFERROR(VALUE(D12),0)))',
      '=ROUND(C12*E12,2)',
      80,
      '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))',
      '50% Verified Rubric % + 50% Skill Tree Level index (10% weight)'
    ]
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C12').setNumberFormat('0.0%');
  sh.getRange('E6:G12').setNumberFormat('0.0');
  sh.getRange('D8:D12').setNumberFormat('0.0');

  sh.getRange('A13:I13').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric', 'Pts_Adjustment',
    'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(ZOD_RADAR_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_RADAR_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(13, 24);

  sh.getRange('A14:I14').setValues([[
    'ZOD_MOD_01',
    'Earned Discipline Vs. Transit Spike Guard',
    '+/-5.0 PTS',
    '=ROUND((E7+E9)/2,1)',
    '=IF(D14>=75,5,IF(D14<50,-5,0))',
    '=ROUND(SUM(F6:F12)+E14,2)',
    '75+ / <50',
    '=IF(E14>0,"COHERENCE_BOOST",IF(E14<0,"FRICTION_DRAG","NEUTRAL"))',
    'Rewards earned WIP & somatic control rather than ungrounded transit spikes'
  ]]).setFontWeight('bold').setBackground(ZOD_RADAR_CFG.PALETTE.KPI_BG);
  sh.setRowHeight(14, 26);

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E10,E11)-50)/25)),3)';

  sh.getRange('A15:I15').setValues([[
    'ZOD_WAVE_01',
    'Sky Wave / Transit Radar Harmonic Pulse',
    '=ROUND(1+(D15*0.08),3)',
    waveOscFormula,
    '=ROUND(AVERAGE(E10,E11),1)',
    '=ROUND((SUM(F6:F12)+E14)*C15,2)',
    '[-1..+1]',
    '=IF(D15>=0.6,"CREST_SURGE",IF(D15>=0.15,"RISING_SWELL",IF(D15<=-0.6,"TROUGH_DAMPENING",IF(D15<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
    'Harmonic wave (0.92x–1.08x) driven by Radar Momentum (E10) & HD Weather (E11)'
  ]]).setFontWeight('bold').setBackground(ZOD_RADAR_CFG.PALETTE.KPI_BG);
  sh.setRowHeight(15, 26);
  sh.getRange('C15').setNumberFormat('0.00"x"');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('E15:F15').setNumberFormat('0.0');

  sh.getRange('A16:I16').setValues([[
    'ZOD_RADAR_SYNC',
    'Transit Radar Freshness & Source Mode',
    '=IF(ISNUMBER(TRANSIT_RADAR!$C$5),"RADAR_LINKED","FALLBACK_MODE")',
    '=E10',
    '=E11',
    '=ROUND(SUM(F6:F12),1)',
    '=IF(AND(ISNUMBER(TRANSIT_RADAR!$C$5),TRANSIT_RADAR!$C$5>2460000),"RADAR_LIVE_MEEUS_JD_"&ROUND(TRANSIT_RADAR!$C$5,1),"CHECK_EPHEMERIS_CLOCK")',
    '=IF(AND(ISNUMBER(TRANSIT_RADAR!$C$5),TRANSIT_RADAR!$C$5>2460000),"RADAR_ACTIVE","CHECK_RADAR_SYNC")',
    'Live Meeus/VSOP87 Julian Day freshness guard on TRANSIT_RADAR!$C$5'
  ]]).setFontWeight('bold').setBackground(ZOD_RADAR_CFG.PALETTE.ZEBRA_BG);
  sh.setRowHeight(16, 26);
  sh.getRange('D16:F16').setNumberFormat('0.0');

  sh.getRange('A3').setFormula('=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)');
  sh.getRange('B3').setFormula('=IFERROR(ROUND(SUM(C6:C12),2),1)');
  sh.getRange('G3').setFormula('=E10');
  sh.getRange('H3').setValue(ZOD_RADAR_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  for (let i = 0; i < compRows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 9).setBackground((i % 2 === 0) ? '#FFFFFF' : ZOD_RADAR_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, 16, 9).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange('A5:I16').setBorder(true, true, true, true, true, true, ZOD_RADAR_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyRadarStatusBadges_(sh, sh.getRange('H6:H16'));
  return 'Integrated live TRANSIT_RADAR into SCORING_ENGINE (7 components = 100.0% + wave + Meeus JD freshness guard)';
}

function syncRadarMetricsToCalculations_(ss) {
  const calc = ss.getSheetByName(ZOD_RADAR_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['ZODIAC_RADAR_MOMENTUM', '=\'⚖️ SCORING_ENGINE\'!E10', '=\'⚖️ SCORING_ENGINE\'!H10', 'Direct TRANSIT_RADAR momentum (0–100)', '0.0'],
    ['ZODIAC_RADAR_HD_WEATHER', '=\'⚖️ SCORING_ENGINE\'!E11', '=\'⚖️ SCORING_ENGINE\'!H11', 'Direct TRANSIT_RADAR HD/aspect weather (0–100)', '0.0'],
    ['ZODIAC_RADAR_FRESHNESS', '=\'⚖️ SCORING_ENGINE\'!G16', '=\'⚖️ SCORING_ENGINE\'!H16', 'Live Meeus JD anti-static freshness guard on TRANSIT_RADAR', null]
  ];

  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    calc.getRange(r, 1, 1, 4).setValues([[ent[0], ent[1], ent[2], ent[3]]])
      .setBorder(true, true, true, true, true, true, ZOD_RADAR_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    calc.getRange(r, 1, 1, 2).setFontWeight('bold');
    if (ent[4]) calc.getRange(r, 2).setNumberFormat(ent[4]).setHorizontalAlignment('right');
    calc.getRange(r, 3).setHorizontalAlignment('center');
  });

  return 'Synced ZODIAC_RADAR_MOMENTUM, ZODIAC_RADAR_HD_WEATHER & ZODIAC_RADAR_FRESHNESS in CALCULATIONS';
}

function syncRadarMetricsToLexicon_(ss) {
  const lex = ss.getSheetByName(ZOD_RADAR_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'ZODIAC_RADAR_MOMENTUM';
  const r = keys.indexOf(kName) !== -1 ? (6 + keys.indexOf(kName)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    kName,
    'DYNAMIC_TRANSIT / Transit Radar',
    '=\'⚖️ SCORING_ENGINE\'!E10',
    'SCORE_0_100',
    '=\'⚖️ SCORING_ENGINE\'!E11',
    '=\'⚖️ SCORING_ENGINE\'!H10',
    'Live transit momentum from TRANSIT_RADAR 13-body ephemeris + SOLAR_MOMENTUM'
  ]]).setBorder(true, true, true, true, true, true, ZOD_RADAR_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  lex.getRange(r, 1).setFontWeight('bold');
  lex.getRange(r, 3).setNumberFormat('0.0').setHorizontalAlignment('right');
  lex.getRange(r, 5).setNumberFormat('0.0').setHorizontalAlignment('center');
  lex.getRange(r, 6).setHorizontalAlignment('center');

  applyRadarStatusBadges_(lex, lex.getRange(r, 6));
  return 'Synced ' + kName + ' in LEXICON row ' + r;
}

function syncRadarMetricsToSignalsOut_(ss, radarDiag) {
  const out = ss.getSheetByName(ZOD_RADAR_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'ZODIAC_RADAR_MOMENTUM';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName,
    'Zodiac_OS',
    '📡',
    'Pillar 6 / Natal Transits & OPS_GOVERNOR / Transit Radar',
    '=\'⚖️ SCORING_ENGINE\'!E10',
    '=E' + r,
    '=\'⚖️ SCORING_ENGINE\'!H10',
    '=NOW()',
    6,
    'Live TRANSIT_RADAR momentum signal (' + (radarDiag ? radarDiag.freshnessStatus : 'RADAR_LINKED') + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced ' + kName + ' in SIGNALS_OUT row ' + r;
}

function bumpZodiacSchemaTo341_(ss, nowStr) {
  const tax = ss.getSheetByName(ZOD_RADAR_CFG.TABS.TAX);
  if (tax) tax.getRange('M3').setValue(ZOD_RADAR_CFG.SCHEMA_VERSION);
  const tree = ss.getSheetByName(ZOD_RADAR_CFG.TABS.TREE);
  if (tree) tree.getRange('N3').setValue(ZOD_RADAR_CFG.SCHEMA_VERSION);
  const lex = ss.getSheetByName(ZOD_RADAR_CFG.TABS.LEX);
  if (lex) lex.getRange('F3').setValue(ZOD_RADAR_CFG.SCHEMA_VERSION);
  const meta = ss.getSheetByName(ZOD_RADAR_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_RADAR_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · Fixed Natal + Transit Radar + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_7COMP_RADAR_SKY_WAVE_SYMBIOSIS');
  }
  return 'Bumped Schema_Version to ' + ZOD_RADAR_CFG.SCHEMA_VERSION;
}

function applyRadarStatusBadges_(sh, badgeRng) {
  const rules = sh.getConditionalFormatRules();
  ['SURGING_RADAR', 'ACTIVE_RADAR', 'GATE_MET', 'COHERENCE_BOOST', 'CREST_SURGE', 'RISING_SWELL', 'RADAR_ACTIVE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_RADAR_CFG.PALETTE.GREEN_BG)
      .setFontColor(ZOD_RADAR_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
  });
  ['QUIET_RADAR', 'ALIGNED', 'CONTROLLED', 'SYNTHESIZING', 'STEADY', 'ACTIVE_WEATHER', 'EQUILIBRIUM', 'FALLING_TIDE', 'PROGRESSING', 'NEUTRAL', 'CHECK_RADAR_SYNC'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_RADAR_CFG.PALETTE.AMBER_BG)
      .setFontColor(ZOD_RADAR_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
  });
  ['OVER_WIP', 'STRAINED', 'SHIFTING', 'FRICTION_DRAG', 'TROUGH_DAMPENING', 'SEEDING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_RADAR_CFG.PALETTE.RED_BG)
      .setFontColor(ZOD_RADAR_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveZodRadarWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_RADAR_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_RADAR_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_RADAR_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
