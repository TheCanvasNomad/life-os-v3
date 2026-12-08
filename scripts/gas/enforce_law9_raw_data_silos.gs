/**
 * ============================================================================
 * LIFE OS v3.2 — LAW 9 UNIVERSAL 10-TAB SPINE ENFORCER (RAW_DATA_* SILOS)
 * File: enforce_law9_raw_data_silos.gs
 * Hardened Edition (Schema 3.2.0):
 *   - Provisions ⚖️ SCORING_ENGINE (10th spine tab) with 3 weighted zero-prose
 *     components summing to 100.0%, live =NOW() timestamp & conditional badges
 *   - Fixed nested '=' syntax bug via buildSubmissionCountExpr_() (expression
 *     without leading '=' so MIN/IF formulas parse cleanly with zero #ERROR!)
 *   - Law 8 compliant: zero merged cells (uses OVERFLOW_CELL banners)
 *   - Prefers 'Form Responses 1' / 'Form Responses*' when detecting intake tab
 *   - Live =NOW() timestamps & explicit numeric formats on SIGNALS_OUT and
 *     LifeOS_feed_hub!SIGNAL_BUS
 *   - 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema alignment
 *   - Strict Zero-Raw-Prose / Zero-PII export boundary
 * ============================================================================
 */

const LAW9_RAW_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  CURSOR_PROP_KEY: 'LAW9_RAW_SILO_CURSOR',
  BATCH_SIZE: 8,
  MAX_AUTO_RUNTIME_MS: 270000,
  SCHEMA_VERSION: '3.2.0',
  LAW9_RESERVED_TABS: [
    '📖 LEXICON',
    '📖 P4_LEXICON',
    '📐 RUBRIC_GENERATOR',
    '🌳 SKILL_TREE',
    'SKILL_TREE',
    '🧬 SKILL_TAXONOMY_MATRIX',
    '⚖️ SCORING_ENGINE',
    'CALCULATIONS',
    'CONTEXT_IN',
    'MODULE_META',
    'SIGNALS_OUT',
    '📤 SIGNALS_OUT'
  ],
  PALETTE: {
    HEADER_BG: '#16213E',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1F305E',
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

function enforceLaw9RawSilosBatch() {
  const runId = 'LAW9_RAW_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd_HHmmss');
  const startedAt = new Date();
  const nowStr = Utilities.formatDate(startedAt, 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const rawSilos = discoverAllRawDataSilos_();
  const props = PropertiesService.getScriptProperties();
  let cursor = parseInt(props.getProperty(LAW9_RAW_CFG.CURSOR_PROP_KEY) || '0', 10);
  if (isNaN(cursor) || cursor < 0 || cursor >= rawSilos.length) {
    cursor = 0;
  }

  const endIdx = Math.min(rawSilos.length, cursor + LAW9_RAW_CFG.BATCH_SIZE);
  const batchSlice = rawSilos.slice(cursor, endIdx);
  const hubSs = tryResolveLaw9RawHub_();
  const busSheet = hubSs ? hubSs.getSheetByName('SIGNAL_BUS') : null;

  const results = [];
  const errors = [];

  for (let i = 0; i < batchSlice.length; i++) {
    const item = batchSlice[i];
    const sStart = new Date();
    try {
      const ss = SpreadsheetApp.openById(item.id);
      const siloName = ss.getName();
      const code = deriveRawSiloCode_(siloName);
      const formTabName = detectPrimaryRawFormTab_(ss);
      const actions = [];

      actions.push(ensureRawSiloTaxonomy_(ss, siloName, code, formTabName));
      actions.push(ensureRawSiloRubricGenerator_(ss, siloName, code, formTabName));
      actions.push(ensureRawSiloSkillTree_(ss, siloName, code));
      actions.push(ensureRawSiloLexicon_(ss, siloName, code, formTabName));
      actions.push(ensureRawSiloCalculations_(ss, siloName, code, formTabName));
      actions.push(ensureRawSiloScoringEngine_(ss, siloName, code));
      actions.push(ensureRawSiloContextIn_(ss));
      actions.push(ensureRawSiloModuleMeta_(ss, siloName, code, formTabName));
      actions.push(ensureRawSiloSignalsOut_(ss, siloName, code, busSheet));
      actions.push(ensureRawSiloLookerAudit_(ss, siloName, code, formTabName));

      styleRawSiloLaw9Tabs_(ss);

      const elapsed = new Date().getTime() - sStart.getTime();
      results.push({
        silo: siloName,
        code: code,
        formTab: formTabName || 'NONE_DETECTED',
        status: 'SUCCESS',
        durationMs: elapsed,
        actions: actions
      });
      Logger.log('[' + runId + '] ' + siloName + ' -> SUCCESS (' + elapsed + ' ms)');
    } catch (err) {
      const elapsed = new Date().getTime() - sStart.getTime();
      const msg = (err && err.message) ? String(err.message) : String(err);
      const stack = (err && err.stack) ? String(err.stack) : '';
      errors.push({
        silo: item.name || item.id,
        status: 'ERROR',
        durationMs: elapsed,
        errorMessage: msg,
        stackTrace: stack
      });
      Logger.log('[' + runId + '] [ERROR] ' + (item.name || item.id) + ': ' + msg);
      console.error('[' + runId + '] [ERROR] ' + (item.name || item.id) + ': ' + msg + (stack ? '\n' + stack : ''));
    }
  }

  SpreadsheetApp.flush();

  const nextCursor = (endIdx >= rawSilos.length) ? 0 : endIdx;
  const completedCycle = (endIdx >= rawSilos.length);
  props.setProperty(LAW9_RAW_CFG.CURSOR_PROP_KEY, String(nextCursor));

  const report = {
    runId: runId,
    timestampUtc: nowStr,
    totalRawDataSilosDiscovered: rawSilos.length,
    processedRange: (cursor + 1) + '..' + endIdx + ' of ' + rawSilos.length,
    nextBatchCursor: nextCursor,
    completedFullCycle: completedCycle,
    succeeded: results.length,
    failed: errors.length,
    results: results,
    errors: errors
  };

  appendRawSiloBatchLog_(hubSs, report);
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function enforceLaw9AllRawSilosAuto() {
  const autoStart = new Date().getTime();
  const runs = [];
  let guard = 0;

  while (guard < 15) {
    guard++;
    const res = enforceLaw9RawSilosBatch();
    runs.push({
      batch: guard,
      processedRange: res.processedRange,
      succeeded: res.succeeded,
      failed: res.failed,
      completedFullCycle: res.completedFullCycle
    });
    if (res.completedFullCycle) break;
    if ((new Date().getTime() - autoStart) > LAW9_RAW_CFG.MAX_AUTO_RUNTIME_MS) {
      Logger.log('Pausing auto-loop cleanly before execution timeout; next cursor saved.');
      break;
    }
    Utilities.sleep(300);
  }

  return {
    status: 'RAW_SILO_AUTO_BATCH_FINISHED',
    batchesExecuted: runs.length,
    runs: runs
  };
}

function resetLaw9RawSiloCursor() {
  PropertiesService.getScriptProperties().setProperty(LAW9_RAW_CFG.CURSOR_PROP_KEY, '0');
  return { status: 'LAW9_RAW_SILO_CURSOR_RESET_TO_0' };
}

function discoverAllRawDataSilos_() {
  const found = {};
  const list = [];

  const it = DriveApp.searchFiles(
    'title contains "RAW_DATA_" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  while (it.hasNext()) {
    const f = it.next();
    const fid = f.getId();
    if (!found[fid]) {
      found[fid] = true;
      list.push({ id: fid, name: f.getName() });
    }
  }

  list.sort(function (a, b) {
    return String(a.name).localeCompare(String(b.name));
  });
  return list;
}

function deriveRawSiloCode_(siloName) {
  const stripped = String(siloName || 'RAW_SILO')
    .replace(/^RAW_DATA_/i, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase();
  return ('RAW_' + stripped).slice(0, 26);
}

function detectPrimaryRawFormTab_(ss) {
  const sheets = ss.getSheets();
  const names = sheets.map(function (s) { return s.getName(); });
  if (names.indexOf('Form Responses 1') !== -1) return 'Form Responses 1';
  for (let i = 0; i < names.length; i++) {
    if (names[i].indexOf('Form Responses') === 0) return names[i];
  }
  for (let i = 0; i < names.length; i++) {
    const n = names[i];
    if (LAW9_RAW_CFG.LAW9_RESERVED_TABS.indexOf(n) !== -1) continue;
    if (n.toUpperCase().indexOf('LOOKER') === 0) continue;
    if (n.indexOf('ANTIGRAVITY_') !== -1) continue;
    return n;
  }
  return '';
}

function buildSubmissionCountExpr_(formTabName) {
  if (!formTabName) return '0';
  const quoted = '\'' + formTabName.replace(/'/g, '\'\'') + '\'';
  return 'IFERROR(COUNTA(FILTER(' + quoted + '!$A$2:$A,LEN(TRIM(TO_TEXT(' + quoted + '!$A$2:$A)))>0)),0)';
}

function ensureRawSiloTaxonomy_(ss, siloName, code, formTabName) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 2) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  sh.getRange('A1:J1').setValues([[
    'Skill_ID',
    'Skill_Name',
    'Skill_Category',
    'Evidence_Source',
    'Seed_XP',
    'Passive_Entry_XP',
    'Rubric_Earned_XP',
    'Manual_AddOn_XP',
    'Total_Passive_XP',
    'Zero_Prose_Rule'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);

  const subExpr = buildSubmissionCountExpr_(formTabName);
  const rows = [
    [
      code + '_SKL_01',
      code + ' Logging Cadence & Consistency',
      'Passive Capture',
      formTabName || 'Silo Intake',
      50,
      '=IFERROR(MIN(1500,' + subExpr + '*25),0)',
      '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B2,\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED"),0)',
      0,
      '=E2+F2+G2+H2',
      'Counts submission rows only; zero raw prose read/exported'
    ],
    [
      code + '_SKL_02',
      code + ' Schema & Audit Hygiene',
      'Data Stewardship',
      'Law 9 Silo Guard',
      50,
      '=IFERROR(MIN(1000,' + subExpr + '*15),0)',
      '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B3,\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED"),0)',
      0,
      '=E3+F3+G3+H3',
      'Passive hygiene XP from verified silo runs; zero PII'
    ],
    [
      code + '_ADDON_1',
      '',
      'Custom / Add-On',
      'Manual / Rubric',
      0,
      0,
      '=IF(B4="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B4,\'📐 RUBRIC_GENERATOR\'!$H$6:$H$50,"VERIFIED"),0))',
      0,
      '=IF(B4="","",E4+F4+G4+H4)',
      'Open custom add-on slot'
    ]
  ];

  sh.getRange(2, 1, rows.length, 10).setValues(rows);
  sh.getRange(2, 5, rows.length, 5).setNumberFormat('#,##0');
  return 'Provisioned ' + tabName;
}

function ensureRawSiloRubricGenerator_(ss, siloName, code, formTabName) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 6) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 ' + siloName + ' — PASSIVE RUBRIC GENERATOR (ZERO RAW PROSE)');

  sh.getRange('A2:I2').setValues([[
    'Total_Criteria',
    'Verified_Count',
    'Total_Rubric_XP',
    'Rubric_Completion_Pct',
    'Rubric_Status',
    'Base_XP_Unit',
    'Creating_Mult',
    'Silo_Skill_XP_Total',
    'Combined_Silo_Pts'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const subExpr = buildSubmissionCountExpr_(formTabName);
  sh.getRange('A3:I3').setValues([[
    '=COUNTA(B6:B50)',
    '=COUNTIF(H6:H50,"VERIFIED")',
    '=SUM(I6:I50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(C3>=100,"ACTIVE_RUBRIC","SEEDING")',
    50,
    2.2,
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10),0)',
    '=C3+H3'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:I5').setValues([[
    'Rubric_ID',
    'Skill_Name',
    'Verifiable_Criterion',
    'Bloom_Stage',
    'Bloom_Mult',
    'Base_XP',
    'Context_Mult',
    'Verification_Status',
    'Rubric_Row_XP'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [
    [
      code + '_RUB_01',
      code + ' Logging Cadence & Consistency',
      'At least 1 valid timestamped entry recorded in ' + siloName,
      'Applying',
      1.5,
      50,
      '=IF(' + subExpr + '>=1,1,0)',
      '=IF(' + subExpr + '>=1,"VERIFIED","PENDING")',
      '=IF(UPPER(TRIM(H6))="VERIFIED",ROUND(E6*F6*G6,0),0)'
    ],
    [
      code + '_RUB_02',
      code + ' Schema & Audit Hygiene',
      'Multi-entry continuity (>= 3 submissions) without breaking write-only form tab',
      'Evaluating',
      2.2,
      50,
      '=IF(' + subExpr + '>=3,1,0)',
      '=IF(' + subExpr + '>=3,"VERIFIED","PENDING")',
      '=IF(UPPER(TRIM(H7))="VERIFIED",ROUND(E7*F7*G7,0),0)'
    ]
  ];

  sh.getRange(6, 1, rows.length, 9).setValues(rows);
  sh.getRange(6, 9, rows.length, 1).setNumberFormat('#,##0');
  return 'Provisioned ' + tabName;
}

function ensureRawSiloSkillTree_(ss, siloName, code) {
  const tabName = '🌳 SKILL_TREE';
  if (ss.getSheetByName('SKILL_TREE') || ss.getSheetByName(tabName)) {
    return 'SKILL_TREE already present';
  }
  const sh = ss.insertSheet(tabName);

  sh.getRange('A1:N1').setValues([[
    'Skill_Category',
    'Skill_Name',
    'Current_Level',
    'Current_XP',
    'XP_For_Next_Level',
    'Progress_Bar',
    'Remembering',
    'Understanding',
    'Applying',
    'Analyzing',
    'Evaluating',
    'Creating',
    'Gauntlet_Score',
    'Mastery_Status'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = [
    [
      'Passive Capture',
      code + ' Logging Cadence & Consistency',
      '=MIN(10,FLOOR(SQRT(MAX(0,D2)/100)))',
      '=IFERROR(XLOOKUP(B2,\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$10,\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10,0),0)',
      '=IF(C2>=10,10000,100*((C2+1)^2))',
      '=LET(flr,100*(C2^2),nxt,E2,pct,IF(C2>=10,100,MIN(100,MAX(0,ROUND(((D2-flr)/MAX(1,nxt-flr))*100,1)))),SPARKLINE(pct,{"charttype","bar";"max",100;"color1","#16A34A"}))',
      '=D2>=25',
      '=D2>=100',
      '=D2>=400',
      '=D2>=900',
      '=D2>=1600',
      '=D2>=2500',
      '=COUNTIF(G2:L2,TRUE)&"/6"',
      '=IF(L2,"SOVEREIGN_MASTER",IF(C2>=3,"ADEPT",IF(C2>=1,"PRACTITIONER","NOVICE")))'
    ],
    [
      'Data Stewardship',
      code + ' Schema & Audit Hygiene',
      '=MIN(10,FLOOR(SQRT(MAX(0,D3)/100)))',
      '=IFERROR(XLOOKUP(B3,\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$10,\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10,0),0)',
      '=IF(C3>=10,10000,100*((C3+1)^2))',
      '=LET(flr,100*(C3^2),nxt,E3,pct,IF(C3>=10,100,MIN(100,MAX(0,ROUND(((D3-flr)/MAX(1,nxt-flr))*100,1)))),SPARKLINE(pct,{"charttype","bar";"max",100;"color1","#16A34A"}))',
      '=D3>=25',
      '=D3>=100',
      '=D3>=400',
      '=D3>=900',
      '=D3>=1600',
      '=D3>=2500',
      '=COUNTIF(G3:L3,TRUE)&"/6"',
      '=IF(L3,"SOVEREIGN_MASTER",IF(C3>=3,"ADEPT",IF(C3>=1,"PRACTITIONER","NOVICE")))'
    ]
  ];

  sh.getRange(2, 1, rows.length, 14).setValues(rows);
  sh.getRange(2, 3, rows.length, 3).setNumberFormat('#,##0');
  return 'Provisioned ' + tabName;
}

function ensureRawSiloLexicon_(ss, siloName, code, formTabName) {
  const tabName = '📖 LEXICON';
  if (ss.getSheetByName(tabName)) return tabName + ' already present';
  const sh = ss.insertSheet(tabName);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  // Law 8 compliant unmerged executive banner across A1:G1
  sh.getRange('A1:G1')
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 ' + siloName + ' — ZERO-PII LEXICON & POINT TOTALS (LAW 9)');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries',
    'Total_Skill_Points',
    'Verified_Rubric_Points',
    'Silo_Proof_Score',
    'Submission_Count',
    'Privacy_Rule',
    'Last_Synced_UTC'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A50)',
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!C3,0)',
    '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,0)),0)',
    '=' + buildSubmissionCountExpr_(formTabName),
    'ZERO_RAW_PROSE',
    nowStr
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Key_Or_Skill',
    'Category',
    'Point_Or_Mult_Total',
    'Unit_Type',
    'Live_Metric',
    'Status_Tag',
    'Definition_&_Point_Basis'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  sh.getRange('A6:G8').setValues([
    [
      code + '_RAW_SUBMISSIONS',
      'Raw Silo / Count',
      '=E3',
      'ENTRY_COUNT',
      '=E3',
      '=IF(E3>0,"ACTIVE_SILO","AWAITING_SUBMISSIONS")',
      'Count of non-blank entries in ' + siloName + ' (zero raw text read or exported)'
    ],
    [
      code + '_SKILL_XP',
      'Raw Silo / Law 9 XP',
      '=B3',
      'PASSIVE_XP_PTS',
      '=B3',
      '=IF(B3>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")',
      'Passive skill XP derived from submission cadence & verified silo rubrics'
    ],
    [
      code + '_PROOF_SCORE',
      'Raw Silo / Law 9 Proof',
      '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,0)),0)',
      'SCORE_0_100',
      '=C8',
      '=IFERROR(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$G$2:$G$25,"SEEDING"),"SEEDING")',
      'Empirical proof score from verified rubrics & submission consistency'
    ]
  ]);

  return 'Provisioned ' + tabName;
}

function ensureRawSiloCalculations_(ss, siloName, code, formTabName) {
  let calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) {
    calc = ss.insertSheet('CALCULATIONS');
    calc.getRange('A1:D1').setValues([['Metric_Key', 'Live_Value', 'Status_Tag', 'Formula_Specification']])
      .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold');
    calc.setFrozenRows(1);
  }

  const lr = calc.getLastRow();
  const colA = lr >= 1 ? calc.getRange(1, 1, lr, 1).getValues().flat().map(function (v) { return String(v || ''); }) : [];
  if (colA.some(function (t) { return t.indexOf('LAW 9 RAW SILO ENGINE') !== -1; })) {
    return 'CALCULATIONS Law 9 block already present';
  }

  const sr = lr + 2;
  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  calc.getRange(sr, 1, 1, 4).setValues([[
    'LAW 9 RAW SILO ENGINE (' + code + ')',
    'Live_Value',
    'Status_Tag',
    'Formula_Specification'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  calc.getRange(sr + 1, 1, 3, 4).setValues([
    [
      code + '_RAW_SUBMISSIONS',
      '=' + buildSubmissionCountExpr_(formTabName),
      '=IF(B' + (sr + 1) + '>0,"POPULATED","EMPTY_SILO")',
      'Non-blank submission row count (zero prose/PII)'
    ],
    [
      code + '_SKILL_XP_TOTAL',
      '=IFERROR(SUM(' + stRef + '!D2:D10),0)',
      '=IF(B' + (sr + 2) + '>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")',
      'Total passive skill XP for ' + code
    ],
    [
      code + '_PROOF_SCORE',
      '=IFERROR(ROUND((' + rubRef + '!$D$3*0.7)+(MIN(100,B' + (sr + 1) + '*10)*0.3),1),0)',
      '=IF(B' + (sr + 3) + '>=70,"PROVEN_IN_ACTION",IF(B' + (sr + 3) + '>=35,"BUILDING_PROOF","SEEDING"))',
      '70% Verified Rubric % + 30% Submission Volume score (zero prose)'
    ]
  ]);

  return 'Ensured CALCULATIONS Law 9 block';
}

function ensureRawSiloScoringEngine_(ss, siloName, code) {
  const tabName = '⚖️ SCORING_ENGINE';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 8) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('⚖️ ' + siloName + ' — ZERO-PROSE SCORING ENGINE (LAW 9 v3.2.0)');

  sh.getRange('A2:I2').setValues([[
    'Composite_Score_0_100',
    'Total_Weight_Check',
    'Target_Mastery_Gate',
    'Scoring_Grade_Status',
    'Total_Skill_XP',
    'Silo_Proof_Score',
    'Submission_Count',
    'Schema_Version',
    'Last_Calculated_UTC'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(SUM(F6:F20),1),0)',
    '=IFERROR(ROUND(SUM(C6:C20),2),1)',
    0.9,
    '=IF(A3>=85,"OPTIMAL_SCORE",IF(A3>=55,"PROGRESSING","BUILDING"))',
    '=IFERROR(SUM(' + stRef + '!D2:D10),0)',
    '=IFERROR(ROUND((' + rubRef + '!$D$3*0.7)+(MIN(100,AVERAGE(' + stRef + '!C2:C10)*25)*0.3),1),0)',
    '=IFERROR(CALCULATIONS!B4,0)',
    LAW9_RAW_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('#,##0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID',
    'Component_Name',
    'Weight_Pct',
    'Raw_Input_Score',
    'Normalized_0_100',
    'Weighted_Points',
    'Target_Gate_0_100',
    'Component_Status',
    'Scoring_Formula_Spec'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [
    [
      code + '_CMP_01',
      'Zero-Prose Submission Volume Index',
      0.40,
      '=IFERROR(MIN(100,CALCULATIONS!B4*10),0)',
      '=MIN(100,MAX(0,IFERROR(VALUE(D6),0)))',
      '=ROUND(C6*E6,1)',
      90,
      '=IF(E6>=G6,"GATE_MET",IF(E6>=50,"PROGRESSING","BELOW_TARGET"))',
      'Non-blank submission count scaled 0–100 (zero raw prose read)'
    ],
    [
      code + '_CMP_02',
      'Verified Rubric Proof Rate',
      0.35,
      '=' + rubRef + '!$D$3',
      '=MIN(100,MAX(0,IFERROR(VALUE(D7),0)))',
      '=ROUND(C7*E7,1)',
      90,
      '=IF(E7>=G7,"GATE_MET",IF(E7>=50,"PROGRESSING","BELOW_TARGET"))',
      'Share of verified silo continuity criteria in RUBRIC_GENERATOR'
    ],
    [
      code + '_CMP_03',
      'Passive Skill Tree Mastery Index',
      0.25,
      '=IFERROR(ROUND(MIN(100,AVERAGE(' + stRef + '!C2:C10)*25),1),0)',
      '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))',
      '=ROUND(C8*E8,1)',
      90,
      '=IF(E8>=G8,"GATE_MET",IF(E8>=50,"PROGRESSING","BELOW_TARGET"))',
      'Average passive skill level scaled to 0–100'
    ]
  ];

  sh.getRange(6, 1, rows.length, 9).setValues(rows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(6, 3, rows.length, 1).setNumberFormat('0.0%');
  sh.getRange(6, 4, rows.length, 4).setNumberFormat('0.0');

  const rules = sh.getConditionalFormatRules();
  const statusRanges = [sh.getRange('D3'), sh.getRange('H6:H8')];
  ['OPTIMAL_SCORE', 'GATE_MET'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LAW9_RAW_CFG.PALETTE.GREEN_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges(statusRanges)
      .build());
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('PROGRESSING')
    .setBackground(LAW9_RAW_CFG.PALETTE.AMBER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.AMBER_FG)
    .setBold(true)
    .setRanges(statusRanges)
    .build());
  ['BUILDING', 'BELOW_TARGET'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LAW9_RAW_CFG.PALETTE.RED_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges(statusRanges)
      .build());
  });
  sh.setConditionalFormatRules(rules);

  return 'Provisioned ' + tabName + ' (Schema ' + LAW9_RAW_CFG.SCHEMA_VERSION + ')';
}

function ensureRawSiloContextIn_(ss) {
  let ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx) {
    ctx = ss.insertSheet('CONTEXT_IN');
    ctx.getRange('A1:F1').setValues([[
      'Signal_Key', 'Live_Value', 'Normalized_Score_0_100', 'State_Tag', 'Freshness_Status', 'Hub_Auth_Trigger'
    ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold');
    ctx.setFrozenRows(1);
  }
  return 'CONTEXT_IN verified';
}

function ensureRawSiloModuleMeta_(ss, siloName, code, formTabName) {
  let meta = ss.getSheetByName('MODULE_META');
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC';
  if (!meta) {
    meta = ss.insertSheet('MODULE_META');
    meta.getRange('A1:C1').setValues([['Field', 'Value', 'Notes']])
      .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold');
    meta.setFrozenRows(1);
    meta.getRange('A2:C8').setValues([
      ['Silo_Name', siloName, 'Layer 1 Raw Data Silo'],
      ['Registry_Key', 'ID_' + code, 'Raw data silo identifier'],
      ['Form_Intake_Tab', formTabName || 'Write-Only Intake', 'Untouched form-linked tab'],
      ['Schema_Version', LAW9_RAW_CFG.SCHEMA_VERSION + ' (Laws 1–9 Universal 10-Tab Spine)', 'Law 9 compliant'],
      ['Law_9_Compliance', 'COMPLIANT (10-Tab Zero-Prose Spine)', 'Verified by Law 9 Raw Silo Enforcer'],
      ['Privacy_Contract', 'ZERO_RAW_PROSE_EXPORT', 'Strict zero raw text or PII exported'],
      ['Last_Synced', nowStr, 'Updated by Law 9 Raw Silo Enforcer']
    ]);
    return 'Created MODULE_META (Schema ' + LAW9_RAW_CFG.SCHEMA_VERSION + ')';
  }

  const lr = meta.getLastRow();
  const keys = lr >= 2 ? meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const idxVer = keys.indexOf('Schema_Version');
  if (idxVer !== -1) {
    meta.getRange(idxVer + 2, 2).setValue(LAW9_RAW_CFG.SCHEMA_VERSION + ' (Laws 1–9 Universal 10-Tab Spine)');
  } else {
    meta.getRange(meta.getLastRow() + 1, 1, 1, 3).setValues([['Schema_Version', LAW9_RAW_CFG.SCHEMA_VERSION + ' (Laws 1–9 Universal 10-Tab Spine)', 'Law 9 compliant']]);
  }
  const idxComp = keys.indexOf('Law_9_Compliance');
  if (idxComp !== -1) {
    meta.getRange(idxComp + 2, 2).setValue('COMPLIANT (10-Tab Zero-Prose Spine)');
  } else {
    meta.getRange(meta.getLastRow() + 1, 1, 1, 3).setValues([['Law_9_Compliance', 'COMPLIANT (10-Tab Zero-Prose Spine)', 'Verified by Law 9 Raw Silo Enforcer']]);
  }
  return 'Upgraded MODULE_META to Schema ' + LAW9_RAW_CFG.SCHEMA_VERSION;
}

function ensureRawSiloSignalsOut_(ss, siloName, code, busSheet) {
  let out = ss.getSheetByName('SIGNALS_OUT');
  if (!out) {
    out = ss.insertSheet('SIGNALS_OUT');
    out.getRange('A1:J1').setValues([[
      'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
      'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
    ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold');
    out.setFrozenRows(1);
  }

  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  const sigs = [
    {
      key: code + '_SKILL_XP',
      glyph: '📥',
      domain: 'Raw Silo / Law 9 XP',
      rawF: '=IFERROR(SUM(' + stRef + '!D2:D10),0)',
      normF: '=IFERROR(MIN(100,ROUND(E{R}/10,1)),0)',
      tagF: '=IF(E{R}>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")',
      rawFmt: '#,##0',
      notes: 'Passive XP count/rubric total for ' + siloName + ' (zero raw prose)'
    },
    {
      key: code + '_PROOF_SCORE',
      glyph: '🏅',
      domain: 'Raw Silo / Law 9 Proof',
      rawF: '=IFERROR(ROUND((' + rubRef + '!$D$3*0.7)+(MIN(100,AVERAGE(' + stRef + '!C2:C10)*25)*0.3),1),0)',
      normF: '=E{R}',
      tagF: '=IF(E{R}>=70,"PROVEN_IN_ACTION",IF(E{R}>=35,"BUILDING_PROOF","SEEDING"))',
      rawFmt: '0.0',
      notes: 'Zero-PII empirical proof score for ' + siloName + ' (Law 9)'
    }
  ];

  sigs.forEach(function (sig) {
    const lr = out.getLastRow();
    const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
    const idx = keys.indexOf(sig.key);
    const tRow = idx !== -1 ? idx + 2 : Math.max(2, lr + 1);
    const rStr = String(tRow);

    out.getRange(tRow, 1, 1, 10).setValues([[
      sig.key,
      siloName,
      sig.glyph,
      sig.domain,
      sig.rawF,
      sig.normF.replace(/\{R\}/g, rStr),
      sig.tagF.replace(/\{R\}/g, rStr),
      '=NOW()',
      24,
      sig.notes
    ]]);
    out.getRange(tRow, 5).setNumberFormat(sig.rawFmt);
    out.getRange(tRow, 6).setNumberFormat('0.0');
    out.getRange(tRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

    if (busSheet && busSheet.getLastRow() >= 2) {
      const hubKeys = busSheet.getRange(2, 1, busSheet.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
      if (hubKeys.indexOf(sig.key) === -1) {
        const hRow = busSheet.getLastRow() + 1;
        busSheet.getRange(hRow, 1, 1, 10).setValues([[
          sig.key,
          siloName,
          sig.glyph,
          sig.domain,
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","SIGNALS_OUT!E' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","SIGNALS_OUT!F' + tRow + '"),0)',
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","SIGNALS_OUT!G' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","SIGNALS_OUT!H' + tRow + '"),NOW())',
          24,
          '=IF(E' + hRow + '="AWAITING_AUTH","STALE","FRESH")'
        ]]);
        busSheet.getRange(hRow, 5).setNumberFormat(sig.rawFmt);
        busSheet.getRange(hRow, 6).setNumberFormat('0.0');
        busSheet.getRange(hRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      }
    }
  });

  return 'Synced Law 9 zero-PII signals in SIGNALS_OUT';
}

function ensureRawSiloLookerAudit_(ss, siloName, code, formTabName) {
  const existing = ss.getSheets().filter(function (s) {
    return s.getName().toUpperCase().indexOf('LOOKER') === 0;
  });
  if (existing.length > 0) return existing[0].getName() + ' verified';

  const tabName = 'LOOKER_' + code + '_AUDIT';
  const sh = ss.insertSheet(tabName);
  sh.getRange('A1:F1').setValues([[
    'Signal_Key', 'Domain_Pillar', 'Raw_Value', 'Normalized_Score_0_100', 'State_Tag', 'Last_Updated'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A2').setFormula('=IFERROR(QUERY(SIGNALS_OUT!A2:H25,"SELECT A, D, E, F, G, H WHERE A IS NOT NULL",0),"")');
  return 'Provisioned ' + tabName + ' (strictly zero raw prose)';
}

function styleRawSiloLaw9Tabs_(ss) {
  const tabs = ['📖 LEXICON', '📐 RUBRIC_GENERATOR', '🌳 SKILL_TREE', '🧬 SKILL_TAXONOMY_MATRIX', '⚖️ SCORING_ENGINE'];
  tabs.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) return;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
    for (let c = 1; c <= Math.min(lc, 14); c++) {
      sh.autoResizeColumn(c);
      sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 16)));
    }
  });
}

function appendRawSiloBatchLog_(hubSs, report) {
  if (!hubSs) return;
  try {
    let logSheet = hubSs.getSheetByName(LAW9_RAW_CFG.RUN_LOG_TAB);
    if (!logSheet) return;
    const errSummary = report.errors.length
      ? report.errors.map(function (e) { return e.silo + ': ' + e.errorMessage; }).join(' | ')
      : '';
    const status = report.failed === 0 ? 'SUCCESS' : (report.succeeded > 0 ? 'PARTIAL_SUCCESS' : 'ERROR');
    logSheet.appendRow([
      report.runId,
      report.timestampUtc,
      'LAW9_RAW',
      'RAW_DATA_* Silos (' + report.processedRange + ')',
      'enforceLaw9RawSilosBatch',
      status,
      0,
      'Succeeded: ' + report.succeeded + ', Failed: ' + report.failed + ', NextCursor: ' + report.nextBatchCursor,
      errSummary,
      ''
    ]);
  } catch (e) {
    console.warn('Could not write raw silo batch log: ' + e);
  }
}

function tryResolveLaw9RawHub_() {
  const id = PropertiesService.getScriptProperties().getProperty(LAW9_RAW_CFG.HUB_PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  try {
    const it = DriveApp.searchFiles(
      'title = "' + LAW9_RAW_CFG.HUB_TITLE.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  } catch (e) {}
  return null;
}
