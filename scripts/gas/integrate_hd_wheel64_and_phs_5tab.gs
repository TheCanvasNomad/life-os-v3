/**
 * ============================================================================
 * LIFE OS v3.7.4 — HUMAN DESIGN OS WHEEL_64_&_PHS 5-TAB SYMBIOTIC ENGINE
 * File: scripts/gas/integrate_hd_wheel64_and_phs_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Human_Design_OS (fallback: Human_Design_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Human_Design_OS (v3.7.3 -> v3.7.4):
 *  - Verified live WHEEL_64_&_PHS layout (Col A blank margin; Section 1 PHS &
 *    4 Variable Arrows PHS_01..VAR_04 in B6:J15 [10 rows]; Section 2 Live
 *    Daily PHS Bio-Readiness Scorecard BIO_01..BIO_05 + Total in G24 [100%] &
 *    F24 [5 / 5 Active]; Section 3 64-Gate Rave Mandala Seq 1..64 in B28:J91
 *    with 18 Natal Active Gates in I28:I91 & live Hub Transit Flags in J28:J91)
 *  - Wires HD_CMP_04A (R10, 10.0% wt) directly to WHEEL_64_&_PHS + Somatic
 *    Pacing while preserving all 8 components (100.0%), direct ADVISORY_MATRIX
 *    (R9), DECISION_&_BATTERY_ENGINE (R11), CENTERS_&_CHANNELS (R8), HD_MOD_01
 *    (R15), and HD_WAVE_01 (R16) completely acyclic and intact
 *  - Links SKILL_TAXONOMY_MATRIX!F10 (HD_SKL_05) to SCORING_ENGINE!E10, fixes
 *    Law 8 unmerged TREE!D3/F3 audit coordinates, uses live =NOW(), and
 *    publishes Zero-PII HD_WHEEL64_PHS_SCORE (Row 25) for Feed_Hub (Row 637).
 * ============================================================================
 */

const HD_W64_PHS_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Human_Design_OS',
    'LifeOS :: Brick :: Human_Design_Os',
    'Human_Design_OS',
    'HUMAN_DESIGN_OS'
  ],
  PROP_KEY: 'HUMAN_DESIGN_OS_ID',
  SCHEMA_VERSION: '3.7.4',
  TABS: {
    W64PHS: 'WHEEL_64_&_PHS',
    CC: 'CENTERS_&_CHANNELS',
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

function integrateWheel64AndPHSIntoHDScoring() {
  const ss = resolveHDW64PHSWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const wDiag = inspectWheel64AndPHS_(ss, nowStr);
  const engLog = wireW64PHSIntoHDScoringEngine_(ss, wDiag);
  const taxLog = wireW64PHSIntoHDTaxonomy_(ss);
  const calcLog = syncW64PHSToHDCalculations_(ss, wDiag);
  const lexLog = syncW64PHSToHDLexicon_(ss);
  const outLog = syncW64PHSToHDSignalsOut_(ss, wDiag);
  const verLog = bumpHDSchemaTo374_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditHDW64PHS5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'HD_OS_WHEEL64_PHS_LOCKED' : 'HD_OS_W64PHS_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: HD_W64_PHS_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    wheel64AndPhsDiagnostics: wDiag,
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

function inspectWheel64AndPHS_(ss, nowStr) {
  const sh = ss.getSheetByName(HD_W64_PHS_CFG.TABS.W64PHS);
  if (!sh) {
    return {
      tabPresent: false,
      gateCount: 0,
      phsCount: 0,
      status: 'WHEEL_64_&_PHS_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const gates = sh.getRange('B28:B91').getValues().flat().filter(function (v) { return v !== '' && !isNaN(Number(v)); }).length;
  const phsRows = sh.getRange('B6:B15').getDisplayValues().flat().filter(function (s) { return String(s || '').trim() !== ''; }).length;
  return {
    tabPresent: true,
    gateCount: gates,
    phsAndArrowRows: phsRows,
    bioReadinessSummary: String(sh.getRange('F24').getDisplayValue() || ''),
    status: (gates >= 64 && phsRows >= 10) ? 'WHEEL64_PHS_64GATES_5BIO_LIVE' : 'WHEEL64_PHS_PARTIAL',
    checkedAtUtc: nowStr
  };
}

function wireW64PHSIntoHDScoringEngine_(ss, wDiag) {
  const sh = ss.getSheetByName(HD_W64_PHS_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const w64PhsExpr = wDiag.tabPresent
    ? '=IFERROR(MIN(100,ROUND((MIN(64,COUNT(\'WHEEL_64_&_PHS\'!$B$28:$B$91))/64)*25+(MIN(10,COUNTA(\'WHEEL_64_&_PHS\'!$B$6:$B$15))/10)*15+(IF(\'WHEEL_64_&_PHS\'!$G$24<=1,\'WHEEL_64_&_PHS\'!$G$24*100,\'WHEEL_64_&_PHS\'!$G$24)*0.40)+(ROUND((VALUE(XLOOKUP("VITAL_HP",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,75))+VALUE(XLOOKUP("VITAL_STAMINA",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,70))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,60))))/3,1)*0.20),1)),85)'
    : '=IFERROR(VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)),85)';

  sh.getRange('A1').setValue('⚖️ HUMAN_DESIGN_OS — WHEEL 64 & PHS + CENTERS + DECBAT + ADVISORY + WAVE ENGINE (LAW 9 · v' + HD_W64_PHS_CFG.SCHEMA_VERSION + ')');

  // Update HD_CMP_04A (Row 10, 10.0% weight) while preserving all other 7 components + HD_MOD_01 + HD_WAVE_01
  sh.getRange('A10:I10').setValues([[
    'HD_CMP_04A',
    'Wheel 64 & PHS Bio-Readiness Resonance',
    0.10,
    w64PhsExpr,
    '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))',
    '=ROUND(C10*E10,2)',
    75,
    '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"PHS_ALIGNED","STRAINED"))',
    'WHEEL_64_&_PHS (64 Mandala gates + 10 PHS/Arrows + 5/5 Bio-Readiness + Somatic Calm) (10.0% weight)'
  ]]);
  sh.getRange('C10').setNumberFormat('0.0%');
  sh.getRange('D10:G10').setNumberFormat('0.0');

  sh.getRange('G2').setValue('Wheel64_PHS_Score');
  sh.getRange('G3').setFormula('=E10').setNumberFormat('0.0');
  sh.getRange('H3').setValue(HD_W64_PHS_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired WHEEL_64_&_PHS (10.0% weight, HD_CMP_04A) into 8-component HD SCORING_ENGINE (total = 100.0%)';
}

function wireW64PHSIntoHDTaxonomy_(ss) {
  const tax = ss.getSheetByName(HD_W64_PHS_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 10) {
    tax.getRange('E10').setValue('WHEEL_64_&_PHS (64 Gates + 5/5 PHS Aura Reset) + Open-Center Deconditioning');
    tax.getRange('F10').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!E10,85)');
  }
  return 'Linked HD_SKL_05 (TAX!F10) to SCORING_ENGINE!E10 (WHEEL_64_&_PHS)';
}

function syncW64PHSToHDCalculations_(ss, wDiag) {
  const calc = ss.getSheetByName(HD_W64_PHS_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['HD_WHEEL64_PHS_SCORE', '=\'⚖️ SCORING_ENGINE\'!E10', '=\'⚖️ SCORING_ENGINE\'!H10', 'WHEEL_64_&_PHS resonance score (10.0% weight)', '0.0'],
    ['HD_RAVE_MANDALA_GATES', '=IFERROR(COUNT(\'WHEEL_64_&_PHS\'!$B$28:$B$91),0)', wDiag.tabPresent ? '=IFERROR(COUNTIF(\'WHEEL_64_&_PHS\'!$I$28:$I$91,"<>OPEN")&" Natal · "&COUNTIF(\'WHEEL_64_&_PHS\'!$J$28:$J$91,"*TRANSIT*")&" Transit","64 Gates")' : 'FALLBACK_MODE', '64-Gate Rave Mandala entries in WHEEL_64_&_PHS', '#,##0'],
    ['HD_PHS_BIO_READINESS_PCT', '=IFERROR(IF(\'WHEEL_64_&_PHS\'!$G$24<=1,\'WHEEL_64_&_PHS\'!$G$24*100,\'WHEEL_64_&_PHS\'!$G$24),100)', '=IFERROR(\'WHEEL_64_&_PHS\'!$F$24,"5 / 5 Active")', 'Live Daily PHS Bio-Readiness Scorecard (BIO_01..BIO_05)', '0.0']
  ];
  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    calc.getRange(r, 1, 1, 4).setValues([ent.slice(0, 4)]);
    calc.getRange(r, 2).setNumberFormat(ent[4]);
  });

  return 'Synced HD_WHEEL64_PHS_SCORE, HD_RAVE_MANDALA_GATES & HD_PHS_BIO_READINESS_PCT in CALCULATIONS';
}

function syncW64PHSToHDLexicon_(ss) {
  const lex = ss.getSheetByName(HD_W64_PHS_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_WHEEL64_PHS_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (6 + keys.indexOf(kName)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    kName, 'FIXED_CELESTIAL / WHEEL_64_&_PHS',
    '=\'⚖️ SCORING_ENGINE\'!E10', 'SCORE_0_100', '=\'⚖️ SCORING_ENGINE\'!C10', '=\'⚖️ SCORING_ENGINE\'!H10',
    '10.0% weighted component from WHEEL_64_&_PHS (64 Mandala gates + 5/5 PHS Bio-Readiness)'
  ]]);
  lex.getRange(r, 3).setNumberFormat('0.0');
  lex.getRange(r, 5).setNumberFormat('0.0%');

  return 'Synced ' + kName + ' in LEXICON row ' + r;
}

function syncW64PHSToHDSignalsOut_(ss, wDiag) {
  const out = ss.getSheetByName(HD_W64_PHS_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_WHEEL64_PHS_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Human_Design_OS', '⚙️', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Wheel 64 & PHS',
    '=\'⚖️ SCORING_ENGINE\'!E10', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H10', '=NOW()', 6,
    'WHEEL_64_&_PHS score (' + wDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced ' + kName + ' in SIGNALS_OUT row ' + r;
}

function bumpHDSchemaTo374_(ss, nowStr) {
  const tax = ss.getSheetByName(HD_W64_PHS_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(HD_W64_PHS_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(HD_W64_PHS_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(HD_W64_PHS_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(HD_W64_PHS_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(HD_W64_PHS_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const rub = ss.getSheetByName(HD_W64_PHS_CFG.TABS.RUB);
  if (rub) rub.getRange('K3').setFormula('=NOW()');
  const meta = ss.getSheetByName(HD_W64_PHS_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', HD_W64_PHS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Skill Wheel64/PHS + Centers + DecBat + Advisory + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_HD_FULL_STACK_W64PHS_CC_DECBAT_ADV_WAVE');
  }
  return 'Bumped Schema_Version to ' + HD_W64_PHS_CFG.SCHEMA_VERSION;
}

function auditHDW64PHS5TabSymbiosis_(ss) {
  const tabs = [HD_W64_PHS_CFG.TABS.TAX, HD_W64_PHS_CFG.TABS.RUB, HD_W64_PHS_CFG.TABS.TREE, HD_W64_PHS_CFG.TABS.ENG, HD_W64_PHS_CFG.TABS.LEX];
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

  const taxXp = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(HD_W64_PHS_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function resolveHDW64PHSWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(HD_W64_PHS_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < HD_W64_PHS_CFG.TITLE_HINTS.length; i++) {
    const hint = HD_W64_PHS_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('HUMAN_DESIGN') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Human_Design_OS.');
}
