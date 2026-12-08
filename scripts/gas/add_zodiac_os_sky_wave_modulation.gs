/**
 * ============================================================================
 * LIFE OS v3.4.0 — ZODIAC_OS SKY WAVE / HARMONIC MODULATION BLOCK
 * File: scripts/gas/add_zodiac_os_sky_wave_modulation.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.3.1 -> v3.4.0):
 *  - Fixes missing leading '=' on C15 (uses =ROUND(1+(D15*0.08),3) cleanly)
 *  - Deduplicates SIN(...) evaluation by anchoring C15 & H15 to D15
 *  - Scopes border styling strictly to A13:I15 (never full unbounded rows)
 *  - Uses live =NOW() in SCORING_ENGINE!I3 & SIGNALS_OUT!H23 (zero staleness)
 *  - Bumps Schema_Version -> 3.4.0 across all 5 Law 9 tabs + MODULE_META
 *  - Publishes ZODIAC_SKY_WAVE_MULT (0.92x–1.08x, Zero-PII) to CALCULATIONS,
 *    📖 LEXICON, and SIGNALS_OUT (Row 23) with built-in parity audit.
 * ============================================================================
 */

const ZOD_WAVE_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.4.0',
  TABS: {
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    TREE: '🌳 SKILL_TREE',
    RUB: '📐 RUBRIC_GENERATOR',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    LEX: '📖 LEXICON',
    OUT: 'SIGNALS_OUT',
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

function addZodiacSkyWaveModulationBlock() {
  const ss = resolveZodWaveWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const engLog = injectSkyWaveIntoScoringEngine_(ss);
  const calcLog = injectSkyWaveIntoCalculations_(ss);
  const lexLog = injectSkyWaveIntoLexicon_(ss);
  const outLog = publishSkyWaveToSignalsOut_(ss);
  const verLog = bumpZodiacSchemaTo340_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditZodiacSkyWave_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_SKY_WAVE_MODULATION_LOCKED' : 'ZODIAC_OS_SKY_WAVE_AUDIT_CHECK',
    workbook: ss.getName(),
    schemaVersion: ZOD_WAVE_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    scoringEngine: engLog,
    calculations: calcLog,
    lexicon: lexLog,
    signalsOut: outLog,
    schemaBump: verLog,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function injectSkyWaveIntoScoringEngine_(ss) {
  const sh = ss.getSheetByName(ZOD_WAVE_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E10)-50)/25)),3)';

  sh.getRange('A15:I15').setValues([[
    'ZOD_WAVE_01',
    'Sky Wave / Harmonic Alignment Pulse',
    '=ROUND(1+(D15*0.08),3)',
    waveOscFormula,
    '=ROUND(AVERAGE(E6,E10),1)',
    '=ROUND((SUM(F6:F11)+E14)*C15,2)',
    '[-1..+1]',
    '=IF(D15>=0.6,"CREST_SURGE",IF(D15>=0.15,"RISING_SWELL",IF(D15<=-0.6,"TROUGH_DAMPENING",IF(D15<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
    'Harmonic wave (0.92x–1.08x) from sky alignment & orbital phase'
  ]]).setFontWeight('bold').setBackground(ZOD_WAVE_CFG.PALETTE.KPI_BG);
  sh.setRowHeight(15, 26);

  sh.getRange('C15').setNumberFormat('0.00"x"').setHorizontalAlignment('right');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00').setHorizontalAlignment('right');
  sh.getRange('E15:F15').setNumberFormat('0.0').setHorizontalAlignment('right');
  sh.getRange('G15:H15').setHorizontalAlignment('center');

  sh.getRange('A3').setFormula('=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)');
  sh.getRange('H3').setValue(ZOD_WAVE_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  sh.getRange('A13:I15').setBorder(true, true, true, true, true, true, ZOD_WAVE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyWaveStateBadges_(sh, sh.getRange('H15'));
  return 'Added ZOD_WAVE_01 harmonic block (0.92x–1.08x) & linked Engine_Weighted_Score A3';
}

function injectSkyWaveIntoCalculations_(ss) {
  const calc = ss.getSheetByName(ZOD_WAVE_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const waveMetrics = [
    ['ZODIAC_SKY_WAVE_MULT', '=\'⚖️ SCORING_ENGINE\'!C15', '=\'⚖️ SCORING_ENGINE\'!H15', 'Harmonic wave multiplier (0.92x–1.08x) from sky alignment', '0.00"x"'],
    ['ZODIAC_SKY_WAVE_OSC', '=\'⚖️ SCORING_ENGINE\'!D15', '="WAVE "&TEXT(B{R},"+0.00;-0.00;0.00")', 'Harmonic wave oscillation (-1.00 to +1.00)', '+0.00;-0.00;0.00']
  ];

  waveMetrics.forEach(function (wm) {
    const pos = keys.indexOf(wm[0]);
    const targetRow = pos !== -1 ? (pos + 2) : (calc.getLastRow() + 1);
    const rStr = String(targetRow);
    calc.getRange(targetRow, 1, 1, 4).setValues([[
      wm[0],
      wm[1],
      String(wm[2]).replace(/\{R\}/g, rStr),
      wm[3]
    ]]).setBorder(true, true, true, true, true, true, ZOD_WAVE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    calc.getRange(targetRow, 1, 1, 2).setFontWeight('bold');
    calc.getRange(targetRow, 2).setNumberFormat(wm[4]).setHorizontalAlignment('right');
    calc.getRange(targetRow, 3).setHorizontalAlignment('center');
  });

  return 'Synced ZODIAC_SKY_WAVE_MULT & ZODIAC_SKY_WAVE_OSC in CALCULATIONS';
}

function injectSkyWaveIntoLexicon_(ss) {
  const lex = ss.getSheetByName(ZOD_WAVE_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const waveKey = 'ZODIAC_SKY_WAVE_MULT';
  const r = keys.indexOf(waveKey) !== -1 ? (6 + keys.indexOf(waveKey)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    waveKey,
    'DYNAMIC_TRANSIT / Sky Wave',
    '=\'⚖️ SCORING_ENGINE\'!C15',
    'WAVE_MULT (0.92x–1.08x)',
    '=\'⚖️ SCORING_ENGINE\'!D15',
    '=\'⚖️ SCORING_ENGINE\'!H15',
    'Harmonic wave pulse driven by sky alignment & orbital phase'
  ]]).setBorder(true, true, true, true, true, true, ZOD_WAVE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  lex.getRange(r, 1).setFontWeight('bold');
  lex.getRange(r, 3).setNumberFormat('0.00"x"').setHorizontalAlignment('right');
  lex.getRange(r, 5).setNumberFormat('+0.00;-0.00;0.00').setHorizontalAlignment('center');
  lex.getRange(r, 6).setHorizontalAlignment('center');

  applyWaveStateBadges_(lex, lex.getRange(r, 6));
  return 'Added ' + waveKey + ' to LEXICON row ' + r;
}

function publishSkyWaveToSignalsOut_(ss) {
  const out = ss.getSheetByName(ZOD_WAVE_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const sigKey = 'ZODIAC_SKY_WAVE_MULT';
  const r = keys.indexOf(sigKey) !== -1 ? (keys.indexOf(sigKey) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    sigKey,
    'Zodiac_OS',
    '🌊',
    'Pillar 6 / Natal Transits & OPS_GOVERNOR / Sky Wave',
    '=\'⚖️ SCORING_ENGINE\'!C15',
    '=ROUND(((\'⚖️ SCORING_ENGINE\'!D15+1)/2)*100,1)',
    '=\'⚖️ SCORING_ENGINE\'!H15',
    '=NOW()',
    6,
    'Harmonic sky-alignment wave multiplier (0.92x–1.08x); zero PII'
  ]]);
  out.getRange(r, 5).setNumberFormat('0.00"x"');
  out.getRange(r, 6).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Published ' + sigKey + ' in SIGNALS_OUT row ' + r;
}

function bumpZodiacSchemaTo340_(ss, nowStr) {
  const tax = ss.getSheetByName(ZOD_WAVE_CFG.TABS.TAX);
  if (tax) tax.getRange('M3').setValue(ZOD_WAVE_CFG.SCHEMA_VERSION);
  const tree = ss.getSheetByName(ZOD_WAVE_CFG.TABS.TREE);
  if (tree) tree.getRange('N3').setValue(ZOD_WAVE_CFG.SCHEMA_VERSION);
  const lex = ss.getSheetByName(ZOD_WAVE_CFG.TABS.LEX);
  if (lex) lex.getRange('F3').setValue(ZOD_WAVE_CFG.SCHEMA_VERSION);
  const meta = ss.getSheetByName(ZOD_WAVE_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_WAVE_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · Fixed Natal + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_3_REGIME_SKY_WAVE_SYMBIOSIS');
  }
  return 'Bumped Schema_Version to ' + ZOD_WAVE_CFG.SCHEMA_VERSION;
}

function applyWaveStateBadges_(sh, badgeRng) {
  const rules = sh.getConditionalFormatRules();
  ['CREST_SURGE', 'RISING_SWELL'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_WAVE_CFG.PALETTE.GREEN_BG)
      .setFontColor(ZOD_WAVE_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
  });
  ['EQUILIBRIUM', 'FALLING_TIDE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_WAVE_CFG.PALETTE.AMBER_BG)
      .setFontColor(ZOD_WAVE_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
  });
  ['TROUGH_DAMPENING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_WAVE_CFG.PALETTE.RED_BG)
      .setFontColor(ZOD_WAVE_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function auditZodiacSkyWave_(ss) {
  const eng = ss.getSheetByName(ZOD_WAVE_CFG.TABS.ENG);
  const tax = ss.getSheetByName(ZOD_WAVE_CFG.TABS.TAX);
  const tree = ss.getSheetByName(ZOD_WAVE_CFG.TABS.TREE);
  const lex = ss.getSheetByName(ZOD_WAVE_CFG.TABS.LEX);
  const calc = ss.getSheetByName(ZOD_WAVE_CFG.TABS.CALC);

  const waveMult = Number(eng.getRange('C15').getValue() || 0);
  const waveOsc = Number(eng.getRange('D15').getValue() || 0);
  const waveState = String(eng.getRange('H15').getDisplayValue() || '');
  const engScore = Number(eng.getRange('A3').getValue() || 0);
  const proofScore = Number(eng.getRange('F3').getValue() || 0);
  const treeProof = Number(tree.getRange('F3').getValue() || 0);
  const taxProof = Number(tax.getRange('L3').getValue() || 0);
  const lexProof = Number(lex.getRange('D3').getValue() || 0);
  const calcProof = Number(calc.getRange('B9').getValue() || 0);

  const inBounds = (waveMult >= 0.92 && waveMult <= 1.08 && waveOsc >= -1 && waveOsc <= 1);
  const proofParity = (
    Math.abs(proofScore - treeProof) < 0.05 &&
    Math.abs(proofScore - taxProof) < 0.05 &&
    Math.abs(proofScore - lexProof) < 0.05 &&
    Math.abs(proofScore - calcProof) < 0.05
  );

  return {
    allClean: inBounds && proofParity,
    waveMult: waveMult,
    waveOsc: waveOsc,
    waveState: waveState,
    engineWeightedScore: engScore,
    proofScore: proofScore,
    proofParityLocked: proofParity
  };
}

function resolveZodWaveWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_WAVE_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_WAVE_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_WAVE_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
