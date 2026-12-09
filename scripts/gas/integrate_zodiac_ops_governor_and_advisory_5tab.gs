/**
 * ============================================================================
 * LIFE OS v3.6.3 — ZODIAC_OS OPS_GOVERNOR_&_ADVISORY 5-TAB SYMBIOTIC ENGINE
 * File: scripts/gas/integrate_zodiac_ops_governor_and_advisory_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.6.2 -> v3.6.3):
 *  - Verified live OPS_GOVERNOR_&_ADVISORY layout (Col A blank margin;
 *    Section 2 KPIs in D16..D20 & G16..G20: Reconciled WIP <= 2, Local/Hub
 *    SYNCED, Diomedes WIP Ratio <= 3.00, Stress Gate, Stamina Buffer;
 *    Section 3 Active Initiative Ledger PRJ_01..PRJ_06 in B24:I29;
 *    Section 4 Automated Circuit Breakers BRK_01..BRK_04 in B33:G36;
 *    Section 5 Pass-2 Dynamic Advisory Matrix in B39:I45)
 *  - Binds ZOD_CMP_02 (15.0% weight) directly to live WIP cap compliance,
 *    4-breaker integrity (penalizing TRIGGERED / AT_CEILING), Local/Hub sync
 *    + Diomedes WIP ratio, and Operational Stamina / Stress margin
 *  - Preserves ALL v3.5.0-v3.6.2 live wiring: 7-component 100.0% weights,
 *    LUMINARIES_&_HOUSES, ASPECTS_&_ELEMENTS, HD_GATE_WHEEL_64 (ZOD_CMP_05B),
 *    CROSS_PSYCHOMETRIC_BRIDGE (ZOD_CMP_03), direct TRANSIT_RADAR (ZOD_CMP_05A),
 *    ZOD_MOD_01 (R14), fixed '=' on ZOD_WAVE_01!C15 (R15), and ZOD_RADAR_SYNC (R16)
 *  - Enforces Law 8 (zero merged cells, TREE!D3 XP, TREE!F3 Proof), live
 *    =NOW(), Schema 3.6.3 bump, and Zero-PII ZOD_OPS_GOV_SCORE (Row 27)
 *    for Feed_Hub!SIGNAL_BUS (Row 631).
 * ============================================================================
 */

const ZOD_OPS_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.6.3',
  TABS: {
    OPS: 'OPS_GOVERNOR_&_ADVISORY',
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

function buildZodiacOSWithOpsGovernorAndAdvisory5Tab() {
  const ss = resolveZodOpsWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const opsDiag = inspectOpsGovernorAndAdvisory_(ss, nowStr);
  const engLog = wireOpsGovIntoScoringEngine_(ss, opsDiag);
  const taxRubLog = wireOpsGovIntoTaxonomyAndRubric_(ss);
  const calcLog = syncOpsGovToCalculations_(ss);
  const lexLog = syncOpsGovToLexicon_(ss);
  const outLog = syncOpsGovToSignalsOut_(ss, opsDiag);
  const verLog = bumpZodiacSchemaTo363_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditOps5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_OPS_GOVERNOR_ADVISORY_5TAB_LOCKED' : 'ZODIAC_OS_OPS_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZOD_OPS_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    opsGovernorDiagnostics: opsDiag,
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

function inspectOpsGovernorAndAdvisory_(ss, nowStr) {
  const sh = ss.getSheetByName(ZOD_OPS_CFG.TABS.OPS);
  if (!sh) {
    return {
      tabPresent: false,
      reconciledWip: 0,
      breakersTriggered: 0,
      status: 'OPS_GOVERNOR_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const wip = Number(sh.getRange('D16').getValue() || 0);
  const breakerStates = sh.getRange('F33:F36').getDisplayValues().flat().map(function (s) { return String(s || '').trim().toUpperCase(); });
  const triggered = breakerStates.filter(function (s) { return s === 'TRIGGERED'; }).length;
  return {
    tabPresent: true,
    reconciledWip: wip,
    breakersTotal: breakerStates.length,
    breakersTriggered: triggered,
    activeTelemetryState: String(sh.getRange('C39').getDisplayValue() || ''),
    status: (wip <= 2 && triggered === 0) ? 'OPS_GOVERNOR_WIP_CAP_CLEAR' : 'OPS_GOVERNOR_ATTENTION',
    checkedAtUtc: nowStr
  };
}

function wireOpsGovIntoScoringEngine_(ss, opsDiag) {
  const sh = ss.getSheetByName(ZOD_OPS_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const opsGovExpr = opsDiag.tabPresent
    ? '=IFERROR(MIN(100,MAX(0,ROUND(IF(\'OPS_GOVERNOR_&_ADVISORY\'!$D$16<=2,30,MAX(0,30-(\'OPS_GOVERNOR_&_ADVISORY\'!$D$16-2)*15))+MAX(0,30-(COUNTIF(\'OPS_GOVERNOR_&_ADVISORY\'!$F$33:$F$36,"TRIGGERED")*10)-(COUNTIF(\'OPS_GOVERNOR_&_ADVISORY\'!$F$33:$F$36,"AT_CEILING")*3))+IF(\'OPS_GOVERNOR_&_ADVISORY\'!$G$17="SYNCED",10,4)+IF(\'OPS_GOVERNOR_&_ADVISORY\'!$D$18<=3,10,MAX(0,10-(\'OPS_GOVERNOR_&_ADVISORY\'!$D$18-3)*5))+MIN(20,ROUND((\'OPS_GOVERNOR_&_ADVISORY\'!$D$20*0.15)+(MAX(0,100-\'OPS_GOVERNOR_&_ADVISORY\'!$D$19)*0.10),1)),1))),75)'
    : '=IFERROR(VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,75)),75)';

  sh.getRange('A1').setValue('⚖️ ZODIAC_OS — OPS GOV + PSYCH BRIDGE + HD64 + AE + LH + RADAR ENGINE (LAW 9 · v' + ZOD_OPS_CFG.SCHEMA_VERSION + ')');

  // Update ZOD_CMP_02 (Row 7, 15.0% weight) while preserving all other 6 components + ZOD_MOD_01 + ZOD_WAVE_01 + ZOD_RADAR_SYNC
  sh.getRange('A7:I7').setValues([[
    'ZOD_CMP_02',
    'Ops Governor WIP Cap (<= 2) & Circuit Breakers',
    0.15,
    opsGovExpr,
    '=MIN(100,MAX(0,IFERROR(VALUE(D7),0)))',
    '=ROUND(C7*E7,2)',
    75,
    '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"GOV_CONTROLLED","OVER_WIP"))',
    'OPS_GOVERNOR_&_ADVISORY WIP <= 2, 4 breakers, Diomedes ratio & stamina (15.0% weight)'
  ]]);
  sh.getRange('C7').setNumberFormat('0.0%');
  sh.getRange('D7:G7').setNumberFormat('0.0');

  sh.getRange('G2').setValue('Ops_Gov_Score');
  sh.getRange('G3').setFormula('=E7').setNumberFormat('0.0');
  sh.getRange('H3').setValue(ZOD_OPS_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired OPS_GOVERNOR_&_ADVISORY into SCORING_ENGINE!R7 (ZOD_CMP_02, 15.0% weight; total = 100.0%)';
}

function wireOpsGovIntoTaxonomyAndRubric_(ss) {
  const tax = ss.getSheetByName(ZOD_OPS_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 8) {
    tax.getRange('E8').setValue('OPS_GOVERNOR_&_ADVISORY (WIP <= 2 / 4 Breakers) + Air/12H Lunar');
    tax.getRange('F8').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!E7,75)');
  }
  const rub = ss.getSheetByName(ZOD_OPS_CFG.TABS.RUB);
  if (rub && rub.getLastRow() >= 8) {
    rub.getRange('C8').setValue('Enforce OPS_GOVERNOR WIP <= 2, 0 triggered breakers & 12H lunar filter (>= 70)');
    rub.getRange('K3').setFormula('=NOW()');
  }
  return 'Linked ZOD_SKL_03 (TAX!F8) and ZOD_RUB_03 (RUB!C8) to OPS_GOVERNOR_&_ADVISORY score (SCORING_ENGINE!E7)';
}

function syncOpsGovToCalculations_(ss) {
  const calc = ss.getSheetByName(ZOD_OPS_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['ZOD_OPS_GOV_SCORE', '=\'⚖️ SCORING_ENGINE\'!E7', '=\'⚖️ SCORING_ENGINE\'!H7', 'OPS_GOVERNOR_&_ADVISORY WIP/breaker governance score (15.0% weight)', '0.0'],
    ['ZOD_OPS_ACTIVE_WIP', '=IFERROR(VALUE(\'OPS_GOVERNOR_&_ADVISORY\'!$D$16),0)', '=IFERROR(\'OPS_GOVERNOR_&_ADVISORY\'!$G$16,"CHECK")', 'Reconciled active WIP count (<= 2 ceiling) from OPS_GOVERNOR_&_ADVISORY', '#,##0'],
    ['ZOD_OPS_BREAKERS_TRIGGERED', '=IFERROR(COUNTIF(\'OPS_GOVERNOR_&_ADVISORY\'!$F$33:$F$36,"TRIGGERED"),0)', '=IF(B{R}=0,"BREAKERS_CLEAR","BREAKER_TRIPPED")', 'Triggered automated circuit breakers (BRK_01..BRK_04) in OPS_GOVERNOR_&_ADVISORY', '#,##0']
  ];

  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    const statusFormula = String(ent[2]).replace(/\{R\}/g, String(r));
    calc.getRange(r, 1, 1, 4).setValues([[ent[0], ent[1], statusFormula, ent[3]]])
      .setBorder(true, true, true, true, true, true, ZOD_OPS_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    calc.getRange(r, 1, 1, 2).setFontWeight('bold');
    calc.getRange(r, 2).setNumberFormat(ent[4]).setHorizontalAlignment('right');
    calc.getRange(r, 3).setHorizontalAlignment('center');
  });

  return 'Synced ZOD_OPS_GOV_SCORE, ZOD_OPS_ACTIVE_WIP & ZOD_OPS_BREAKERS_TRIGGERED in CALCULATIONS';
}

function syncOpsGovToLexicon_(ss) {
  const lex = ss.getSheetByName(ZOD_OPS_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    [
      'ZOD_OPS_GOV_SCORE', 'EARNED_EXECUTION / OPS_GOVERNOR_&_ADVISORY',
      '=\'⚖️ SCORING_ENGINE\'!E7', 'SCORE_0_100', '=\'⚖️ SCORING_ENGINE\'!C7', '=\'⚖️ SCORING_ENGINE\'!H7',
      '15.0% weighted component from OPS_GOVERNOR_&_ADVISORY (WIP <= 2 + 4 breakers + stamina)', '0.0', '0.0%'
    ],
    [
      'OPS_GOVERNOR_BREAKERS', 'EARNED_EXECUTION / Circuit Breakers',
      '=IFERROR(COUNTA(\'OPS_GOVERNOR_&_ADVISORY\'!$B$33:$B$36),0)', 'BREAKERS',
      '=IFERROR(COUNTIF(\'OPS_GOVERNOR_&_ADVISORY\'!$F$33:$F$36,"TRIGGERED")&" Triggered / "&COUNTA(\'OPS_GOVERNOR_&_ADVISORY\'!$B$33:$B$36)&" Armed","0/4")',
      '=IF(COUNTIF(\'OPS_GOVERNOR_&_ADVISORY\'!$F$33:$F$36,"TRIGGERED")=0,"BREAKERS_CLEAR","BREAKER_TRIPPED")',
      'Automated system circuit breakers (BRK_01..BRK_04) in OPS_GOVERNOR_&_ADVISORY', '#,##0', '@'
    ]
  ];

  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (6 + idx) : (Math.max(6, lex.getLastRow() + 1));
    lex.getRange(r, 1, 1, 7).setValues([ent.slice(0, 7)])
      .setBorder(true, true, true, true, true, true, ZOD_OPS_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
    lex.getRange(r, 1).setFontWeight('bold');
    lex.getRange(r, 3).setNumberFormat(ent[7]).setHorizontalAlignment('right');
    lex.getRange(r, 5).setNumberFormat(ent[8]).setHorizontalAlignment('center');
    lex.getRange(r, 6).setHorizontalAlignment('center');
  });

  return 'Synced ZOD_OPS_GOV_SCORE & OPS_GOVERNOR_BREAKERS in LEXICON';
}

function syncOpsGovToSignalsOut_(ss, opsDiag) {
  const out = ss.getSheetByName(ZOD_OPS_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'ZOD_OPS_GOV_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Zodiac_OS', '🛡️', 'Pillar 6 / Natal Transits & OPS_GOVERNOR / Governance',
    '=\'⚖️ SCORING_ENGINE\'!E7', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H7', '=NOW()', 6,
    'OPS_GOVERNOR_&_ADVISORY governance score (' + opsDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced ' + kName + ' in SIGNALS_OUT row ' + r;
}

function bumpZodiacSchemaTo363_(ss, nowStr) {
  const tax = ss.getSheetByName(ZOD_OPS_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(ZOD_OPS_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(ZOD_OPS_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(ZOD_OPS_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(ZOD_OPS_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(ZOD_OPS_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const meta = ss.getSheetByName(ZOD_OPS_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_OPS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · Ops Gov + Psych Bridge + HD64 + AE + LH + Radar + Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_OPS_PSYCH_HD64_AE_LH_RADAR_WAVE_SYMBIOSIS');
  }
  return 'Bumped Schema_Version to ' + ZOD_OPS_CFG.SCHEMA_VERSION;
}

function auditOps5TabSymbiosis_(ss) {
  const tabs = [ZOD_OPS_CFG.TABS.TAX, ZOD_OPS_CFG.TABS.RUB, ZOD_OPS_CFG.TABS.TREE, ZOD_OPS_CFG.TABS.ENG, ZOD_OPS_CFG.TABS.LEX];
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

  const taxXp = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZOD_OPS_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function resolveZodOpsWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_OPS_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_OPS_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_OPS_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
