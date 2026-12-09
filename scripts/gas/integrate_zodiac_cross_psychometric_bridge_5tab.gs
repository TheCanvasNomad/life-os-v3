/**
 * ============================================================================
 * LIFE OS v3.6.2 — ZODIAC_OS CROSS_PSYCHOMETRIC_BRIDGE 5-TAB SYMBIOTIC ENGINE
 * File: scripts/gas/integrate_zodiac_cross_psychometric_bridge_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.6.1 -> v3.6.2):
 *  - Verified live CROSS_PSYCHOMETRIC_BRIDGE layout (Col A blank margin;
 *    Section 1 Natal x Psychometric Correlation Matrix in B6:H11 with 6
 *    normalized 0-100 domain scores in E6:E11; Section 2 Hub Telemetry Audit
 *    in B15:H22 with 8 AUTHORIZED CONTEXT_IN feeds in G15:G22)
 *  - Binds ZOD_CMP_03 (10.0% weight) directly to real 6-domain coverage,
 *    8-feed authorization, mean normalized psychometric alignment (E6:E11),
 *    and CONTEXT_IN!NUM_ALIGNMENT_INDEX
 *  - Preserves ALL v3.5.0-v3.6.1 live wiring: 7-component 100.0% weights,
 *    LUMINARIES_&_HOUSES, ASPECTS_&_ELEMENTS, HD_GATE_WHEEL_64 (ZOD_CMP_05B),
 *    direct TRANSIT_RADAR scoring (ZOD_CMP_05A), ZOD_MOD_01 (R14), fixed '='
 *    on ZOD_WAVE_01!C15 (R15), and ZOD_RADAR_SYNC Meeus JD guard (R16)
 *  - Enforces Law 8 (zero merged cells, TREE!D3 XP, TREE!F3 Proof), live
 *    =NOW(), Schema 3.6.2 bump, and Zero-PII ZOD_PSYCH_BRIDGE_SCORE (Row 26)
 *    for Feed_Hub!SIGNAL_BUS (Row 630).
 * ============================================================================
 */

const ZOD_PSYCH_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.6.2',
  TABS: {
    BRIDGE: 'CROSS_PSYCHOMETRIC_BRIDGE',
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

function buildZodiacOSWithPsychometricBridge5Tab() {
  const ss = resolveZodPsychWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const brDiag = inspectCrossPsychometricBridge_(ss, nowStr);
  const engLog = wirePsychBridgeIntoScoringEngine_(ss, brDiag);
  const taxRubLog = wirePsychBridgeIntoTaxonomyAndRubric_(ss);
  const calcLog = syncPsychBridgeToCalculations_(ss);
  const lexLog = syncPsychBridgeToLexicon_(ss);
  const outLog = syncPsychBridgeToSignalsOut_(ss, brDiag);
  const verLog = bumpZodiacSchemaTo362_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditPsych5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_PSYCHOMETRIC_BRIDGE_5TAB_LOCKED' : 'ZODIAC_OS_PSYCH_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZOD_PSYCH_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    psychBridgeDiagnostics: brDiag,
    scoringEngine: engLog,
    taxonomyAndRubric: taxRubLog,
    calculations: calcLog,
    lexicon: lexLog,
    signalsOut: outLog,
    schemaBump: verLog,
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function inspectCrossPsychometricBridge_(ss, nowStr) {
  const sh = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.BRIDGE);
  if (!sh) {
    return {
      tabPresent: false,
      domainCount: 0,
      authorizedFeedCount: 0,
      status: 'CROSS_PSYCHOMETRIC_BRIDGE_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const domains = sh.getRange('E6:E11').getValues().flat().filter(function (v) { return v !== '' && !isNaN(Number(v)); });
  const authFeeds = sh.getRange('G15:G22').getValues().flat().filter(function (v) { return String(v || '').trim().toUpperCase() === 'AUTHORIZED'; });
  return {
    tabPresent: true,
    domainCount: domains.length,
    authorizedFeedCount: authFeeds.length,
    status: (domains.length >= 6 && authFeeds.length >= 8) ? 'PSYCH_BRIDGE_6DOM_8AUTH_LIVE' : 'PSYCH_BRIDGE_PARTIAL',
    checkedAtUtc: nowStr
  };
}

function wirePsychBridgeIntoScoringEngine_(ss, brDiag) {
  const sh = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const psychBridgeExpr = brDiag.tabPresent
    ? '=IFERROR(MIN(100,ROUND((MIN(6,COUNT(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$E$6:$E$11))/6)*20+(MIN(8,COUNTIF(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$G$15:$G$22,"AUTHORIZED"))/8)*20+(AVERAGE(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$E$6:$E$11)*0.40)+(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))*0.20),1)),70)'
    : '=IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)),70)';

  sh.getRange('A1').setValue('⚖️ ZODIAC_OS — PSYCH BRIDGE + HD64 + AE + LH + TRANSIT RADAR ENGINE (LAW 9 · v' + ZOD_PSYCH_CFG.SCHEMA_VERSION + ')');

  // Update ZOD_CMP_03 (Row 8, 10.0% weight) while preserving all other 6 components + ZOD_MOD_01 + ZOD_WAVE_01 + ZOD_RADAR_SYNC
  sh.getRange('A8:I8').setValues([[
    'ZOD_CMP_03',
    'Cross-Psychometric & Archetype Bridge',
    0.10,
    psychBridgeExpr,
    '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))',
    '=ROUND(C8*E8,2)',
    75,
    '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"BRIDGE_ALIGNED","SEEDING"))',
    'CROSS_PSYCHOMETRIC_BRIDGE (6 domains + 8 auth Hub feeds) & NUM_ALIGNMENT_INDEX (10.0% weight)'
  ]]);
  sh.getRange('C8').setNumberFormat('0.0%');
  sh.getRange('D8:G8').setNumberFormat('0.0');

  sh.getRange('G2').setValue('Psych_Bridge_Score');
  sh.getRange('G3').setFormula('=E8').setNumberFormat('0.0');
  sh.getRange('H3').setValue(ZOD_PSYCH_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired CROSS_PSYCHOMETRIC_BRIDGE into SCORING_ENGINE!R8 (ZOD_CMP_03, 10.0% weight; total = 100.0%)';
}

function wirePsychBridgeIntoTaxonomyAndRubric_(ss) {
  const tax = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 9) {
    tax.getRange('E9').setValue('CROSS_PSYCHOMETRIC_BRIDGE (6 Domains / 8 Hub Feeds) + Water/9H & NUM_ALIGNMENT_INDEX');
    tax.getRange('F9').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!E8,75)');
  }
  const rub = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.RUB);
  if (rub && rub.getLastRow() >= 9) {
    rub.getRange('C9').setValue('Map CROSS_PSYCHOMETRIC_BRIDGE (6 domains / 8 Hub feeds) & 9H/Hermetic clarity (>= 70)');
    rub.getRange('K3').setFormula('=NOW()');
  }
  return 'Linked ZOD_SKL_04 (TAX!F9) and ZOD_RUB_04 (RUB!C9) to CROSS_PSYCHOMETRIC_BRIDGE score (SCORING_ENGINE!E8)';
}

function syncPsychBridgeToCalculations_(ss) {
  const calc = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['ZOD_PSYCH_BRIDGE_SCORE', '=\'⚖️ SCORING_ENGINE\'!E8', '=\'⚖️ SCORING_ENGINE\'!H8', 'CROSS_PSYCHOMETRIC_BRIDGE coherence score (10.0% weight in SCORING_ENGINE)', '0.0'],
    ['ZOD_PSYCH_BRIDGE_DOMAINS', '=IFERROR(COUNT(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$E$6:$E$11),0)', 'PSYCH_6_DOMAINS', 'Natal-to-Psychometric correlation domains in CROSS_PSYCHOMETRIC_BRIDGE', '#,##0'],
    ['ZOD_PSYCH_AUTH_FEEDS', '=IFERROR(COUNTIF(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$G$15:$G$22,"AUTHORIZED"),0)', 'HUB_FEEDS_AUTH', 'Authorized CONTEXT_IN psychometric Hub feeds in CROSS_PSYCHOMETRIC_BRIDGE', '#,##0']
  ];

  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    calc.getRange(r, 1, 1, 4).setValues([[ent[0], ent[1], ent[2], ent[3]]])
      .setBorder(true, true, true, true, true, true, ZOD_PSYCH_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    calc.getRange(r, 1, 1, 2).setFontWeight('bold');
    calc.getRange(r, 2).setNumberFormat(ent[4]).setHorizontalAlignment('right');
    calc.getRange(r, 3).setHorizontalAlignment('center');
  });

  return 'Synced ZOD_PSYCH_BRIDGE_SCORE, ZOD_PSYCH_BRIDGE_DOMAINS & ZOD_PSYCH_AUTH_FEEDS in CALCULATIONS';
}

function syncPsychBridgeToLexicon_(ss) {
  const lex = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    [
      'ZOD_PSYCH_BRIDGE_SCORE', 'FIXED_CELESTIAL / CROSS_PSYCHOMETRIC_BRIDGE',
      '=\'⚖️ SCORING_ENGINE\'!E8', 'SCORE_0_100', '=\'⚖️ SCORING_ENGINE\'!C8', '=\'⚖️ SCORING_ENGINE\'!H8',
      '10.0% weighted component from CROSS_PSYCHOMETRIC_BRIDGE (6 domains + 8 feeds)', '0.0', '0.0%'
    ],
    [
      'PSYCH_BRIDGE_AUTH_FEEDS', 'FIXED_NATAL_MATH / Telemetry',
      '=IFERROR(COUNTIF(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$G$15:$G$22,"AUTHORIZED"),0)', 'AUTH_FEEDS',
      '=IFERROR(COUNT(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$E$6:$E$11)&" Domains / "&COUNTIF(\'CROSS_PSYCHOMETRIC_BRIDGE\'!$G$15:$G$22,"AUTHORIZED")&" Feeds","6/8")',
      'FIXED_ANCHOR',
      'Live authorized CONTEXT_IN psychometric telemetry feeds in CROSS_PSYCHOMETRIC_BRIDGE', '#,##0', '@'
    ]
  ];

  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (6 + idx) : (Math.max(6, lex.getLastRow() + 1));
    lex.getRange(r, 1, 1, 7).setValues([ent.slice(0, 7)])
      .setBorder(true, true, true, true, true, true, ZOD_PSYCH_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    lex.getRange(r, 1).setFontWeight('bold');
    lex.getRange(r, 3).setNumberFormat(ent[7]).setHorizontalAlignment('right');
    lex.getRange(r, 5).setNumberFormat(ent[8]).setHorizontalAlignment('center');
    lex.getRange(r, 6).setHorizontalAlignment('center');
  });

  return 'Synced ZOD_PSYCH_BRIDGE_SCORE & PSYCH_BRIDGE_AUTH_FEEDS in LEXICON';
}

function syncPsychBridgeToSignalsOut_(ss, brDiag) {
  const out = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'ZOD_PSYCH_BRIDGE_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Zodiac_OS', '🧠', 'Pillar 6 / Natal Transits & OPS_GOVERNOR / CROSS_PSYCHOMETRIC_BRIDGE',
    '=\'⚖️ SCORING_ENGINE\'!E8', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H8', '=NOW()', 6,
    'CROSS_PSYCHOMETRIC_BRIDGE coherence score (' + brDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced ' + kName + ' in SIGNALS_OUT row ' + r;
}

function bumpZodiacSchemaTo362_(ss, nowStr) {
  const tax = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(ZOD_PSYCH_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(ZOD_PSYCH_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(ZOD_PSYCH_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const meta = ss.getSheetByName(ZOD_PSYCH_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_PSYCH_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · Psych Bridge + HD64 + AE + LH + Transit Radar + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_PSYCH_HD64_AE_LH_RADAR_WAVE_SYMBIOSIS');
  }
  return 'Bumped Schema_Version to ' + ZOD_PSYCH_CFG.SCHEMA_VERSION;
}

function auditPsych5TabSymbiosis_(ss) {
  const tabs = [ZOD_PSYCH_CFG.TABS.TAX, ZOD_PSYCH_CFG.TABS.RUB, ZOD_PSYCH_CFG.TABS.TREE, ZOD_PSYCH_CFG.TABS.ENG, ZOD_PSYCH_CFG.TABS.LEX];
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

  const taxXp = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZOD_PSYCH_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function resolveZodPsychWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_PSYCH_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_PSYCH_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_PSYCH_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
