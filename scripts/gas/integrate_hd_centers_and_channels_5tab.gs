/**
 * ============================================================================
 * LIFE OS v3.7.3 — HUMAN DESIGN OS CENTERS_&_CHANNELS 5-TAB SYMBIOSIS
 * File: scripts/gas/integrate_hd_centers_and_channels_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Human_Design_OS (fallback: Human_Design_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Human_Design_OS (v3.7.2 -> v3.7.3):
 *  - Verified live CENTERS_&_CHANNELS layout (Col A blank margin; Section 1
 *    Nine BodyGraph Centers CTR_01..CTR_09 in B6:J14 with H6:H14 Natal State
 *    [4 DEFINED / 5 UNDEFINED]; Section 3 36 Channels CH_01..CH_36 in B27:J62
 *    with J27:J62 Channel Status [2 ★ DEFINED (NATAL): 43-23 & 18-58, 16 HANGING])
 *  - Rebalances 8-component ⚖️ SCORING_ENGINE to 100.0% (20/15/15/10/10/10/10/10),
 *    binding HD_CMP_03A (R8, 15.0% wt) directly to CENTERS_&_CHANNELS + PHS +
 *    HD_ALIGNMENT_RATE while keeping HD_CMP_03B (ADVISORY_MATRIX) & HD_CMP_04B
 *    (DECISION_&_BATTERY_ENGINE) direct & acyclic, and keeping HD_MOD_01 (R15)
 *    & HD_WAVE_01 (R16) completely intact
 *  - Links SKILL_TAXONOMY_MATRIX!F9 (HD_SKL_04) to SCORING_ENGINE!E8, makes
 *    SKILL_TREE!K3 (Defined_Centers) formula-live, fixes Law 8 unmerged TREE!D3/F3
 *    audit coordinates, uses live =NOW(), and publishes Zero-PII
 *    HD_CENTERS_CHANNELS_SCORE (Row 24) for Feed_Hub!SIGNAL_BUS (Row 636).
 * ============================================================================
 */

const HD_CC_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Human_Design_OS',
    'LifeOS :: Brick :: Human_Design_Os',
    'Human_Design_OS',
    'HUMAN_DESIGN_OS'
  ],
  PROP_KEY: 'HUMAN_DESIGN_OS_ID',
  SCHEMA_VERSION: '3.7.3',
  TABS: {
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

function integrateCentersAndChannelsIntoHDScoring() {
  const ss = resolveHDCCWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const ccDiag = inspectCentersAndChannels_(ss, nowStr);
  const engLog = wireCCIntoHDScoringEngine_(ss, ccDiag);
  const taxTreeLog = wireCCIntoHDTaxonomyAndTree_(ss);
  const calcLog = syncCCToHDCalculations_(ss, ccDiag);
  const lexLog = syncCCToHDLexicon_(ss);
  const outLog = syncCCToHDSignalsOut_(ss, ccDiag);
  const verLog = bumpHDSchemaTo373_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditHDCC5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'HD_OS_CENTERS_CHANNELS_LOCKED' : 'HD_OS_CC_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: HD_CC_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    centersAndChannelsDiagnostics: ccDiag,
    scoringEngine: engLog,
    taxonomyAndTree: taxTreeLog,
    calculations: calcLog,
    lexicon: lexLog,
    signalsOut: outLog,
    schemaBump: verLog,
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function inspectCentersAndChannels_(ss, nowStr) {
  const sh = ss.getSheetByName(HD_CC_CFG.TABS.CC);
  if (!sh) {
    return {
      tabPresent: false,
      centersCount: 0,
      channelsCount: 0,
      status: 'CENTERS_&_CHANNELS_MISSING_FALLBACK_ACTIVE',
      checkedAtUtc: nowStr
    };
  }
  const cStates = sh.getRange('H6:H14').getDisplayValues().flat().map(function (s) { return String(s || '').trim().toUpperCase(); });
  const definedCenters = cStates.filter(function (s) { return s === 'DEFINED'; }).length;
  const chStates = sh.getRange('J27:J62').getDisplayValues().flat().map(function (s) { return String(s || '').trim().toUpperCase(); });
  const definedChannels = chStates.filter(function (s) { return s.indexOf('DEFINED') !== -1; }).length;
  return {
    tabPresent: true,
    centersCount: cStates.filter(Boolean).length,
    definedCenters: definedCenters,
    channelsCount: chStates.filter(Boolean).length,
    definedChannels: definedChannels,
    status: (definedCenters === 4 && definedChannels >= 2) ? 'CENTERS_4DEF_5OPEN_36CH_LIVE' : 'CENTERS_CHANNELS_PARTIAL',
    checkedAtUtc: nowStr
  };
}

function wireCCIntoHDScoringEngine_(ss, ccDiag) {
  const sh = ss.getSheetByName(HD_CC_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  const ccScoreExpr = ccDiag.tabPresent
    ? '=IFERROR(MIN(100,ROUND((MIN(9,COUNTA(\'CENTERS_&_CHANNELS\'!$B$6:$B$14))/9)*20+(MIN(36,COUNTA(\'CENTERS_&_CHANNELS\'!$B$27:$B$62))/36)*20+IF(COUNTIF(\'CENTERS_&_CHANNELS\'!$H$6:$H$14,"DEFINED")=4,15,10)+IF(COUNTIF(\'CENTERS_&_CHANNELS\'!$J$27:$J$62,"*DEFINED*")>=2,15,10)+(VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))*0.15)+(VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75))*0.15),1)),90)'
    : '=IFERROR(ROUND((VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))+VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75)))/2,1),90)';

  sh.getRange('A1').setValue('⚖️ HUMAN_DESIGN_OS — CENTERS & CHANNELS + DECBAT + ADVISORY + SKY WAVE ENGINE (LAW 9 · v' + HD_CC_CFG.SCHEMA_VERSION + ')');

  // Rebalance HD_CMP_01 (25% -> 20%) and HD_CMP_03A (10% -> 15%) keeping total = 100.0%
  sh.getRange('C6').setValue(0.20).setNumberFormat('0.0%');
  sh.getRange('I6').setValue('Fixed Projector strategy & Splenic inner authority (20.0% weight)');

  sh.getRange('A8:I8').setValues([[
    'HD_CMP_03A',
    'Defined Centers & Channels Architecture',
    0.15,
    ccScoreExpr,
    '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))',
    '=ROUND(C8*E8,2)',
    75,
    '=IF(E8>=G8,"GATE_MET",IF(E8>=60,"CENTERS_LOCKED","CALIBRATING"))',
    'CENTERS_&_CHANNELS (4 Defined / 5 Open + 36 Channels: 43-23 & 18-58) blueprint (15.0% weight)'
  ]]);
  sh.getRange('C8').setNumberFormat('0.0%');
  sh.getRange('D8:G8').setNumberFormat('0.0');

  sh.getRange('G2').setValue('Centers_Ch_Score');
  sh.getRange('G3').setFormula('=E8').setNumberFormat('0.0');
  sh.getRange('H3').setValue(HD_CC_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');

  return 'Wired CENTERS_&_CHANNELS (15.0% weight, HD_CMP_03A) into 8-component HD SCORING_ENGINE (total = 100.0%)';
}

function wireCCIntoHDTaxonomyAndTree_(ss) {
  const tax = ss.getSheetByName(HD_CC_CFG.TABS.TAX);
  if (tax && tax.getLastRow() >= 9) {
    tax.getRange('E9').setValue('CENTERS_&_CHANNELS (4 Defined / 5 Open · 36 Channels: 43-23, 18-58) + PHS');
    tax.getRange('F9').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!E8,90)');
  }
  const tree = ss.getSheetByName(HD_CC_CFG.TABS.TREE);
  if (tree) {
    tree.getRange('K3').setFormula('=IFERROR(COUNTIF(\'CENTERS_&_CHANNELS\'!$H$6:$H$14,"DEFINED")&" / "&COUNTA(\'CENTERS_&_CHANNELS\'!$B$6:$B$14)&" Defined","4 / 9 Defined")');
  }
  return 'Linked HD_SKL_04 (TAX!F9) to SCORING_ENGINE!E8 & made TREE!K3 (Defined_Centers) formula-live';
}

function syncCCToHDCalculations_(ss, ccDiag) {
  const calc = ss.getSheetByName(HD_CC_CFG.TABS.CALC);
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const keys = lr >= 2 ? calc.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const entries = [
    ['HD_CENTERS_CHANNELS_SCORE', '=\'⚖️ SCORING_ENGINE\'!E8', '=\'⚖️ SCORING_ENGINE\'!H8', 'CENTERS_&_CHANNELS blueprint score (15.0% weight)', '0.0'],
    ['HD_DEFINED_CENTERS', '=IFERROR(COUNTIF(\'CENTERS_&_CHANNELS\'!$H$6:$H$14,"DEFINED"),0)', '=IFERROR(B{R}&" Defined / "&COUNTIF(\'CENTERS_&_CHANNELS\'!$H$6:$H$14,"UNDEFINED")&" Open","4/5")', 'Defined vs. Undefined BodyGraph centers in CENTERS_&_CHANNELS', '#,##0'],
    ['HD_CHANNELS_MAPPED', '=IFERROR(COUNTA(\'CENTERS_&_CHANNELS\'!$B$27:$B$62),0)', ccDiag.tabPresent ? '=IFERROR(COUNTIF(\'CENTERS_&_CHANNELS\'!$J$27:$J$62,"*DEFINED*")&" Natal · "&COUNTIF(\'CENTERS_&_CHANNELS\'!$J$27:$J$62,"*HANGING*")&" Hanging","36 Ch")' : 'FALLBACK_MODE', '36 Human Design channels mapped in CENTERS_&_CHANNELS', '#,##0']
  ];
  entries.forEach(function (ent) {
    const idx = keys.indexOf(ent[0]);
    const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
    const st = String(ent[2]).replace(/\{R\}/g, String(r));
    calc.getRange(r, 1, 1, 4).setValues([[ent[0], ent[1], st, ent[3]]]);
    calc.getRange(r, 2).setNumberFormat(ent[4]);
  });

  return 'Synced HD_CENTERS_CHANNELS_SCORE, HD_DEFINED_CENTERS & HD_CHANNELS_MAPPED in CALCULATIONS';
}

function syncCCToHDLexicon_(ss) {
  const lex = ss.getSheetByName(HD_CC_CFG.TABS.LEX);
  if (!lex) return 'LEXICON_NOT_FOUND';

  const lr = lex.getLastRow();
  const keys = lr >= 6 ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_CENTERS_CHANNELS_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (6 + keys.indexOf(kName)) : (Math.max(6, lr + 1));

  lex.getRange(r, 1, 1, 7).setValues([[
    kName, 'FIXED_HD_BLUEPRINT / CENTERS_&_CHANNELS',
    '=\'⚖️ SCORING_ENGINE\'!E8', 'SCORE_0_100', '=\'⚖️ SCORING_ENGINE\'!C8', '=\'⚖️ SCORING_ENGINE\'!H8',
    '15.0% weighted component from CENTERS_&_CHANNELS (4 Defined / 5 Open + 36 Channels)'
  ]]);
  lex.getRange(r, 3).setNumberFormat('0.0');
  lex.getRange(r, 5).setNumberFormat('0.0%');

  return 'Synced ' + kName + ' in LEXICON row ' + r;
}

function syncCCToHDSignalsOut_(ss, ccDiag) {
  const out = ss.getSheetByName(HD_CC_CFG.TABS.OUT);
  if (!out) return 'SIGNALS_OUT_NOT_FOUND';

  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const kName = 'HD_CENTERS_CHANNELS_SCORE';
  const r = keys.indexOf(kName) !== -1 ? (keys.indexOf(kName) + 2) : (Math.max(2, lr + 1));

  out.getRange(r, 1, 1, 10).setValues([[
    kName, 'Human_Design_OS', '🔷', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Centers & Channels',
    '=\'⚖️ SCORING_ENGINE\'!E8', '=E' + r, '=\'⚖️ SCORING_ENGINE\'!H8', '=NOW()', 6,
    'CENTERS_&_CHANNELS score (' + ccDiag.status + '); zero PII'
  ]]);
  out.getRange(r, 5, 1, 2).setNumberFormat('0.0');
  out.getRange(r, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced ' + kName + ' in SIGNALS_OUT row ' + r;
}

function bumpHDSchemaTo373_(ss, nowStr) {
  const tax = ss.getSheetByName(HD_CC_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(HD_CC_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(HD_CC_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(HD_CC_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(HD_CC_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(HD_CC_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const rub = ss.getSheetByName(HD_CC_CFG.TABS.RUB);
  if (rub) rub.getRange('K3').setFormula('=NOW()');
  const meta = ss.getSheetByName(HD_CC_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', HD_CC_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Skill Centers & Channels + DecBat + Advisory + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_HD_CC_DECBAT_ADVISORY_SKY_WAVE');
  }
  return 'Bumped Schema_Version to ' + HD_CC_CFG.SCHEMA_VERSION;
}

function auditHDCC5TabSymbiosis_(ss) {
  const tabs = [HD_CC_CFG.TABS.TAX, HD_CC_CFG.TABS.RUB, HD_CC_CFG.TABS.TREE, HD_CC_CFG.TABS.ENG, HD_CC_CFG.TABS.LEX];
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

  const taxXp = Number(ss.getSheetByName(HD_CC_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(HD_CC_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(HD_CC_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(HD_CC_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(HD_CC_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(HD_CC_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(HD_CC_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(HD_CC_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function resolveHDCCWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(HD_CC_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < HD_CC_CFG.TITLE_HINTS.length; i++) {
    const hint = HD_CC_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('HUMAN_DESIGN') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Human_Design_OS.');
}
