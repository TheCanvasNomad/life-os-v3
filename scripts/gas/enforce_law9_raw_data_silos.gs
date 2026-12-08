/**
 * ============================================================================
 * LIFE OS v3.3 — EXPANDED RAW DATA SILO LAW 9 ENGINE (10-TAB SPINE)
 * File: enforce_law9_raw_data_silos.gs
 * Hardened Edition (Schema 3.3.0):
 *   - 6 core passive skills + 3 custom add-on slots in 🧬 SKILL_TAXONOMY_MATRIX
 *   - 6 verifiable Bloom criteria in 📐 RUBRIC_GENERATOR (Applying -> Creating)
 *   - 9-row dynamic 🌳 SKILL_TREE (6 core + 3 add-on slots)
 *   - 17-entry zero-PII 📖 LEXICON (6 skills + 6 Bloom gates + 5 telemetry keys)
 *   - 6-component 100.0%-weighted zero-prose ⚖️ SCORING_ENGINE
 *   - 8 comprehensive zero-prose metrics in CALCULATIONS
 *   - 5 zero-PII SIGNALS_OUT rows preserving Row 2 (SKILL_XP) & Row 3 (PROOF_SCORE)
 *     so all existing LifeOS_feed_hub!SIGNAL_BUS IMPORTRANGE links stay 100% live
 *   - Fixed nested '=' syntax errors via expression helpers (no leading '=')
 *   - Mixed numeric/text-safe ACTIVE_DAYS & FILL_RATE_PCT formulas
 *   - Law 8 compliant: zero merged cells (OVERFLOW_CELL executive banners),
 *     semantic conditional formatting badges, live =NOW() timestamps
 *   - Exact 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema alignment
 * ============================================================================
 */

const LAW9_RAW_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  CURSOR_PROP_KEY: 'LAW9_RAW_SILO_CURSOR',
  BATCH_SIZE: 6,
  MAX_AUTO_RUNTIME_MS: 270000,
  SCHEMA_VERSION: '3.3.0',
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
    '📋 MODULE_META',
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
  const runId = 'LAW9_RAW_V33_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd_HHmmss');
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
      actions.push(ensureRawSiloScoringEngine_(ss, siloName, code, formTabName));
      actions.push(ensureRawSiloCalculations_(ss, siloName, code, formTabName));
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
    schemaVersion: LAW9_RAW_CFG.SCHEMA_VERSION,
    durationMs: new Date().getTime() - startedAt.getTime(),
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

  while (guard < 20) {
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
    '(title contains "RAW_DATA_" or title contains "LifeOS :: Raw_Data ::") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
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
    .replace(/^LifeOS\s*::\s*Raw_Data\s*::\s*/i, '')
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

function quotedFormTab_(formTabName) {
  return formTabName ? '\'' + String(formTabName).replace(/'/g, '\'\'') + '\'' : '';
}

// Expression builders WITHOUT leading '=' so they compose cleanly inside formulas
function buildSubmissionCountExpr_(formTabName) {
  if (!formTabName) return '0';
  const q = quotedFormTab_(formTabName);
  return 'IFERROR(COUNTA(FILTER(' + q + '!$A$2:$A,LEN(TRIM(TO_TEXT(' + q + '!$A$2:$A)))>0)),0)';
}

function buildActiveDaysExpr_(formTabName) {
  if (!formTabName) return '0';
  const q = quotedFormTab_(formTabName);
  return 'IFERROR(ROWS(UNIQUE(FILTER(INT(IF(ISNUMBER(' + q + '!$A$2:$A),' + q + '!$A$2:$A,IFERROR(DATEVALUE(TO_TEXT(' + q + '!$A$2:$A)),0))),LEN(TRIM(TO_TEXT(' + q + '!$A$2:$A)))>0,IF(ISNUMBER(' + q + '!$A$2:$A),' + q + '!$A$2:$A,IFERROR(DATEVALUE(TO_TEXT(' + q + '!$A$2:$A)),0))>0))),0)';
}

function buildFillRatePctExpr_(formTabName) {
  if (!formTabName) return '0';
  const q = quotedFormTab_(formTabName);
  return 'IFERROR(ROUND(MIN(100,MAX(0,(COUNTA(' + q + '!$A$2:$Z$500)/MAX(1,COUNTA(' + q + '!$A$1:$Z$1)*MAX(1,COUNTA(' + q + '!$A$2:$A$500))))*100)),1),0)';
}

function getRawSiloSkillCatalog_(code, formTabName) {
  const subE = buildSubmissionCountExpr_(formTabName);
  const daysE = buildActiveDaysExpr_(formTabName);
  const fillE = buildFillRatePctExpr_(formTabName);

  return [
    {
      id: code + '_SKL_01',
      name: 'Logging Cadence & Consistency',
      cat: 'Passive Capture',
      source: formTabName || 'Intake Silo',
      seedXp: 75,
      volFormula: '=IFERROR(ROUND(MIN(1500,(' + subE + ')*25),0),0)',
      qualFormula: '=IFERROR(ROUND(MIN(500,(' + daysE + ')*40),0),0)',
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 50,
      criterion: 'Submit structured entries consistently with zero skipped intake cycles',
      note: 'Seed (75) + Submission Volume (25/entry, cap 1500) + Active Days (40/day, cap 500) + Rubric + Add-On'
    },
    {
      id: code + '_SKL_02',
      name: 'Schema & Fill-Rate Hygiene',
      cat: 'Data Stewardship',
      source: 'Silo Completeness',
      seedXp: 75,
      volFormula: '=IFERROR(ROUND((' + fillE + ')*5,0),0)',
      qualFormula: '=IFERROR(ROUND(MIN(400,(' + subE + ')*15),0),0)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      baseXp: 50,
      criterion: 'Keep non-blank field completeness high across intake rows without breaking form structure',
      note: 'Seed (75) + Fill-Rate Score (5x %, up to 500) + Entry Continuity (15/entry, cap 400) + Rubric + Add-On'
    },
    {
      id: code + '_SKL_03',
      name: 'Temporal Cadence & Streak Endurance',
      cat: 'Habit & Rhythm',
      source: 'Active Day Span',
      seedXp: 60,
      volFormula: '=IFERROR(ROUND(MIN(1200,(' + daysE + ')*50),0),0)',
      qualFormula: '=IFERROR(ROUND(MIN(300,(' + subE + ')*12),0),0)',
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 55,
      criterion: 'Sustain multi-day logging rhythm across shifts, travel, or schedule transitions',
      note: 'Seed (60) + Distinct Active Days (50/day, cap 1200) + Entry Volume (12/entry, cap 300) + Rubric + Add-On'
    },
    {
      id: code + '_SKL_04',
      name: 'Zero-PII Silo Isolation & Safety',
      cat: 'Governance & Privacy',
      source: 'Law 9 Silo Guard',
      seedXp: 70,
      volFormula: '=IFERROR(ROUND(MIN(900,(' + subE + ')*20),0),0)',
      qualFormula: 150,
      bloom: 'Evaluating',
      tierMult: 2.2,
      baseXp: 60,
      criterion: 'Keep raw form/prose strictly isolated inside the raw silo while exporting clean aggregates only',
      note: 'Seed (70) + Entry Volume (20/entry, cap 900) + Isolation Baseline (150) + Rubric + Add-On'
    },
    {
      id: code + '_SKL_05',
      name: 'Longitudinal Signal & Trend Readiness',
      cat: 'Analytical Synthesis',
      source: 'Historical Depth',
      seedXp: 50,
      volFormula: '=IFERROR(ROUND(MIN(1000,(' + subE + ')*18),0),0)',
      qualFormula: '=IFERROR(ROUND(MIN(350,(' + daysE + ')*30),0),0)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      baseXp: 60,
      criterion: 'Build enough clean historical observations to support multi-week trend & baseline analysis',
      note: 'Seed (50) + Entry Depth (18/entry, cap 1000) + Day Span (30/day, cap 350) + Rubric + Add-On'
    },
    {
      id: code + '_SKL_06',
      name: 'Cross-Brick Telemetry Contribution',
      cat: 'Systems Integration',
      source: 'SIGNAL_BUS Relay',
      seedXp: 50,
      volFormula: '=IFERROR(ROUND(MIN(1200,(' + subE + ')*20),0),0)',
      qualFormula: '=IFERROR(ROUND(MIN(400,(' + fillE + ')*3),0),0)',
      bloom: 'Creating',
      tierMult: 3.0,
      baseXp: 65,
      criterion: 'Feed reliable zero-PII counts & proof signals upstream into Pillars and LifeOS_feed_hub',
      note: 'Seed (50) + Relay Volume (20/entry, cap 1200) + Fill-Rate Bonus (3x %, cap 400) + Rubric + Add-On'
    }
  ];
}

function ensureRawSiloTaxonomy_(ss, siloName, code, formTabName) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  sh.getRange('A1:L1').setValues([[
    'Skill_ID',
    'Skill_Name',
    'Skill_Category',
    'Evidence_Source',
    'Seed_XP',
    'Volume_XP',
    'Hygiene_Or_Day_XP',
    'Rubric_Earned_XP',
    'Manual_AddOn_XP',
    'Calculated_Base_XP',
    'Total_Passive_XP',
    'Zero_Prose_Point_Rule'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);

  const catalog = getRawSiloSkillCatalog_(code, formTabName);
  const rows = catalog.map(function (sk, idx) {
    const r = idx + 2;
    return [
      sk.id,
      sk.name,
      sk.cat,
      sk.source,
      sk.seedXp,
      sk.volFormula,
      sk.qualFormula,
      '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$100,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$100,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$100,"VERIFIED"),0)',
      0,
      '=E' + r + '+F' + r + '+G' + r + '+I' + r,
      '=E' + r + '+F' + r + '+G' + r + '+H' + r + '+I' + r,
      sk.note
    ];
  });

  for (let extra = 0; extra < 3; extra++) {
    const r = 2 + catalog.length + extra;
    rows.push([
      code + '_ADDON_' + (extra + 1),
      '',
      'Custom / Add-On',
      'Manual / Rubric',
      0,
      0,
      0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$100,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$100,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$100,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+I' + r + ')',
      '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+H' + r + '+I' + r + ')',
      'Open custom add-on row; zero raw prose'
    ]);
  }

  sh.getRange(2, 1, rows.length, 12).setValues(rows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(2, 5, rows.length, 7).setNumberFormat('#,##0');
  return 'Expanded ' + tabName + ' (' + catalog.length + ' skills + 3 add-on slots)';
}

function ensureRawSiloRubricGenerator_(ss, siloName, code, formTabName) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 ' + siloName + ' — EXPANDED PASSIVE RUBRIC GENERATOR (ZERO RAW PROSE · v3.3.0)');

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

  sh.getRange('A3:I3').setValues([[
    '=COUNTA(B6:B100)',
    '=COUNTIF(H6:H100,"VERIFIED")',
    '=SUM(I6:I100)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(D3>=75,"HIGH_PROOF_SILO",IF(D3>=40,"ACTIVE_RUBRIC","SEEDING"))',
    50,
    3.0,
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15),0)',
    '=C3+H3'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3').setNumberFormat('0.0');
  sh.getRange('F3').setNumberFormat('#,##0');
  sh.getRange('G3').setNumberFormat('0.00');
  sh.getRange('H3:I3').setNumberFormat('#,##0');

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

  const subE = buildSubmissionCountExpr_(formTabName);
  const daysE = buildActiveDaysExpr_(formTabName);
  const fillE = buildFillRatePctExpr_(formTabName);
  const catalog = getRawSiloSkillCatalog_(code, formTabName);

  const conds = [
    '(' + subE + ')>=1',
    '(' + fillE + ')>=50',
    '(' + daysE + ')>=2',
    'TRUE',
    '(' + subE + ')>=5',
    '(' + subE + ')>=10'
  ];

  const rows = catalog.map(function (sk, idx) {
    const r = idx + 6;
    const cond = conds[idx] || ('(' + subE + ')>=1');
    return [
      code + '_RUB_' + String(idx + 1).padStart(2, '0'),
      sk.name,
      sk.criterion,
      sk.bloom,
      sk.tierMult,
      sk.baseXp,
      '=IF(' + cond + ',1.1,1.0)',
      '=IF(' + cond + ',"VERIFIED","PENDING")',
      '=IF(UPPER(TRIM(H' + r + '))="VERIFIED",ROUND(E' + r + '*F' + r + '*G' + r + ',0),0)'
    ];
  });

  sh.getRange(6, 1, rows.length, 9).setValues(rows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(6, 5, rows.length, 3).setNumberFormat('0.00');
  sh.getRange(6, 9, rows.length, 1).setNumberFormat('#,##0');
  applyRawStatusBadges_(sh, [sh.getRange('E3'), sh.getRange(6, 8, rows.length, 1)], ['HIGH_PROOF_SILO', 'VERIFIED'], ['ACTIVE_RUBRIC'], ['SEEDING', 'PENDING']);
  return 'Expanded ' + tabName + ' (' + rows.length + ' criteria)';
}

function ensureRawSiloSkillTree_(ss, siloName, code) {
  const tabName = '🌳 SKILL_TREE';
  let sh = ss.getSheetByName(tabName) || ss.getSheetByName('SKILL_TREE');
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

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

  const catalog = getRawSiloSkillCatalog_(code, '');
  const rows = [];

  for (let idx = 0; idx < catalog.length + 3; idx++) {
    const r = idx + 2;
    const isCore = idx < catalog.length;
    const catVal = isCore ? catalog[idx].cat : 'Custom / Add-On';
    const nameFormula = isCore ? catalog[idx].name : '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r;
    rows.push([
      catVal,
      nameFormula,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),SPARKLINE(pct,{"charttype","bar";"max",100;"color1","#16A34A"})))',
      '=IF(B' + r + '="","",D' + r + '>=25)',
      '=IF(B' + r + '="","",D' + r + '>=100)',
      '=IF(B' + r + '="","",D' + r + '>=400)',
      '=IF(B' + r + '="","",D' + r + '>=900)',
      '=IF(B' + r + '="","",D' + r + '>=1600)',
      '=IF(B' + r + '="","",D' + r + '>=2500)',
      '=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")',
      '=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))'
    ]);
  }

  sh.getRange(2, 1, rows.length, 14).setValues(rows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(2, 3, rows.length, 3).setNumberFormat('#,##0');
  return 'Expanded ' + sh.getName() + ' (' + rows.length + ' skill rows)';
}

function ensureRawSiloLexicon_(ss, siloName, code, formTabName) {
  const tabName = '📖 LEXICON';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  const subE = buildSubmissionCountExpr_(formTabName);
  const daysE = buildActiveDaysExpr_(formTabName);
  const fillE = buildFillRatePctExpr_(formTabName);

  // Law 8 compliant unmerged executive banner across A1:G1
  sh.getRange('A1:G1')
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 ' + siloName + ' — EXPANDED ZERO-PII LEXICON & POINT TOTALS (LAW 9 · v3.3.0)');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries',
    'Total_Skill_Points',
    'Verified_Rubric_Points',
    'Silo_Proof_Score',
    'Engine_Score_0_100',
    'Privacy_Rule',
    'Last_Synced_UTC'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A100)',
    '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!C3,0)',
    '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,0)),0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    'ZERO_RAW_PROSE',
    '=NOW()'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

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

  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const catalog = getRawSiloSkillCatalog_(code, formTabName);
  const rows = [];

  catalog.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      sk.name,
      'Raw Silo / Skill',
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$K$2:$K$15,0),0)',
      'PASSIVE_SKILL_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',' + stRef + '!$B$2:$B$15,' + stRef + '!$C$2:$C$15,0)&" ("&XLOOKUP(A' + r + ',' + stRef + '!$B$2:$B$15,' + stRef + '!$M$2:$M$15,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',' + stRef + '!$B$2:$B$15,' + stRef + '!$N$2:$N$15,"NOVICE"),"NOVICE")',
      sk.note
    ]);
  });

  const blooms = [
    ['BLOOM_1_REMEMBERING', 1.0, 25],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100],
    ['BLOOM_3_APPLYING', 1.5, 400],
    ['BLOOM_4_ANALYZING', 1.8, 900],
    ['BLOOM_5_EVALUATING', 2.2, 1600],
    ['BLOOM_6_CREATING', 3.0, 2500]
  ];
  blooms.forEach(function (bl) {
    rows.push([
      bl[0],
      'Raw Silo / Bloom Gate',
      bl[1],
      'BLOOM_MULT (' + bl[2] + ' XP)',
      bl[2],
      'GATE_SPEC',
      'Multiplier ' + bl[1] + 'x; unlocks at ' + bl[2] + ' XP or verified rubric stage'
    ]);
  });

  rows.push([code + '_RAW_SUBMISSIONS', 'Raw Silo / Count', '=' + subE, 'ENTRY_COUNT', '=' + subE, '=IF((' + subE + ')>0,"ACTIVE_SILO","AWAITING_SUBMISSIONS")', 'Non-blank entry count (zero raw prose)']);
  rows.push([code + '_FILL_RATE_PCT', 'Raw Silo / Hygiene', '=' + fillE, 'PERCENT_0_100', '=' + fillE, '=IF((' + fillE + ')>=75,"HIGH_FILL","IMPROVING")', 'Non-blank field completeness % (zero raw prose)']);
  rows.push([code + '_ACTIVE_DAYS', 'Raw Silo / Rhythm', '=' + daysE, 'DAY_COUNT', '=' + daysE, '=IF((' + daysE + ')>=3,"CONSISTENT_DAYS","SEEDING")', 'Distinct calendar dates with submissions']);
  rows.push(['SCORING_ENGINE_SCORE', 'Raw Silo / Scoring Engine', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', 'SCORE_0_100', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', '6-component weighted score from ⚖️ SCORING_ENGINE']);
  rows.push([code + '_PROOF_SCORE', 'Raw Silo / Proof Engine', '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,0)),0)', 'SCORE_0_100', '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,0)),0)', '=IFERROR(XLOOKUP("' + code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$G$2:$G$25,"SEEDING"),"SEEDING")', 'Zero-PII empirical proof score']);

  sh.getRange(6, 1, rows.length, 7).setValues(rows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  return 'Expanded ' + tabName + ' (' + rows.length + ' entries)';
}

function ensureRawSiloScoringEngine_(ss, siloName, code, formTabName) {
  const tabName = '⚖️ SCORING_ENGINE';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const subE = buildSubmissionCountExpr_(formTabName);
  const daysE = buildActiveDaysExpr_(formTabName);
  const fillE = buildFillRatePctExpr_(formTabName);

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('⚖️ ' + siloName + ' — 6-COMPONENT ZERO-PROSE SCORING ENGINE (LAW 9 · v3.3.0)');

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score',
    'Total_Component_Weight',
    'Mastery_Gate_Pct',
    'Gate_Status',
    'Local_Skill_XP',
    'Local_Proof_Score',
    'Submission_Count',
    'Schema_Version',
    'Last_Synced_UTC'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(SUM(F6:F11),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=50,"PROGRESSING","BUILDING"))',
    '=IFERROR(SUM(' + stRef + '!D2:D10),0)',
    '=IFERROR(ROUND((' + rubRef + '!$D$3*0.5)+(A3*0.3)+(MIN(100,AVERAGE(' + stRef + '!C2:C10)*25)*0.2),1),0)',
    '=' + subE,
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
    'Zero_Prose_Scoring_Rule'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const compRows = [
    [code + '_CMP_01', 'Submission Volume Score', 0.25, '=(' + subE + ')*10', '=MIN(100,MAX(0,IFERROR(VALUE(D6),0)))', '=ROUND(C6*E6,2)', 90, '=IF(E6>=G6,"GATE_MET",IF(E6>=40,"PROGRESSING","SEEDING"))', 'Non-blank submission rows * 10 (capped 100); zero prose'],
    [code + '_CMP_02', 'Field Fill-Rate Hygiene', 0.20, '=' + fillE, '=MIN(100,MAX(0,IFERROR(VALUE(D7),0)))', '=ROUND(C7*E7,2)', 90, '=IF(E7>=G7,"GATE_MET",IF(E7>=40,"PROGRESSING","SEEDING"))', 'Non-blank cell fill percentage across active columns'],
    [code + '_CMP_03', 'Active Day Cadence Score', 0.15, '=(' + daysE + ')*20', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 90, '=IF(E8>=G8,"GATE_MET",IF(E8>=40,"PROGRESSING","SEEDING"))', 'Distinct active dates * 20 (capped 100)'],
    [code + '_CMP_04', 'Verified Rubric Proof Rate', 0.20, '=' + rubRef + '!$D$3', '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 90, '=IF(E9>=G9,"GATE_MET",IF(E9>=40,"PROGRESSING","SEEDING"))', 'Verified criteria % in RUBRIC_GENERATOR'],
    [code + '_CMP_05', 'Passive Skill Level Index', 0.10, '=IFERROR(ROUND(MIN(100,AVERAGE(' + stRef + '!C2:C10)*25),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 90, '=IF(E10>=G10,"GATE_MET",IF(E10>=40,"PROGRESSING","SEEDING"))', 'Mean skill level scaled to 0–100'],
    [code + '_CMP_06', 'Passive XP Velocity Index', 0.10, '=IFERROR(ROUND(MIN(100,E3/20),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 90, '=IF(E11>=G11,"GATE_MET",IF(E11>=40,"PROGRESSING","SEEDING"))', 'Total passive skill XP / 20 (capped 100)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('C6:C11').setNumberFormat('0.0%');
  sh.getRange('D6:G11').setNumberFormat('0.0');
  applyRawStatusBadges_(sh, [sh.getRange('D3'), sh.getRange('H6:H11')], ['MASTERED', 'GATE_MET'], ['PROGRESSING'], ['BUILDING', 'SEEDING']);

  return 'Expanded ' + tabName + ' (6 components = 100.0%, zero prose)';
}

function ensureRawSiloCalculations_(ss, siloName, code, formTabName) {
  let calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) {
    calc = ss.insertSheet('CALCULATIONS');
  } else {
    calc.clear();
  }

  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const engRef = '\'⚖️ SCORING_ENGINE\'';
  const subE = buildSubmissionCountExpr_(formTabName);
  const daysE = buildActiveDaysExpr_(formTabName);
  const fillE = buildFillRatePctExpr_(formTabName);

  calc.getRange('A1:D1').setValues([[
    'Telemetry_Or_Metric_Key',
    'Live_Value',
    'Status_Tag',
    'Zero_Prose_Calculation_Spec'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const rows = [
    [code + '_RAW_SUBMISSIONS', '=' + subE, '=IF(B2>0,"POPULATED","EMPTY_SILO")', 'Count of non-blank submission rows (zero prose)'],
    [code + '_FILL_RATE_PCT', '=' + fillE, '=IF(B3>=75,"HIGH_HYGIENE","NEEDS_COMPLETENESS")', 'Non-blank field completeness % (zero prose)'],
    [code + '_ACTIVE_DAYS', '=' + daysE, '=IF(B4>=3,"MULTI_DAY_CADENCE","SINGLE_OR_ZERO")', 'Distinct calendar dates logged (zero prose)'],
    [code + '_ENTRIES_PER_ACTIVE_DAY', '=IFERROR(ROUND(B2/MAX(1,B4),2),0)', '=IF(B5>=1,"ACTIVE_DENSITY","IDLE")', 'Average submissions per active day'],
    [code + '_SKILL_XP_TOTAL', '=IFERROR(SUM(' + stRef + '!D2:D10),0)', '=IF(B6>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Total passive skill XP across Skill Tree'],
    [code + '_AVG_SKILL_LEVEL', '=IFERROR(ROUND(AVERAGE(' + stRef + '!C2:C10),2),0)', '="LVL "&TEXT(B7,"0.0")', 'Mean passive skill level (0–10)'],
    [code + '_SCORING_ENGINE_SCORE', '=' + engRef + '!A3', '=' + engRef + '!D3', 'Weighted 0–100 score from SCORING_ENGINE'],
    [code + '_PROOF_SCORE', '=' + engRef + '!F3', '=IF(B9>=70,"PROVEN_IN_ACTION",IF(B9>=40,"BUILDING_PROOF","SEEDING"))', 'Zero-PII empirical proof score (0–100)']
  ];

  calc.getRange(2, 1, rows.length, 4).setValues(rows)
    .setBorder(true, true, true, true, true, true, LAW9_RAW_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  calc.getRange('B2').setNumberFormat('#,##0');
  calc.getRange('B3').setNumberFormat('0.0');
  calc.getRange('B4').setNumberFormat('#,##0');
  calc.getRange('B5').setNumberFormat('0.00');
  calc.getRange('B6').setNumberFormat('#,##0');
  calc.getRange('B7:B9').setNumberFormat('0.0');
  return 'Expanded CALCULATIONS (' + rows.length + ' comprehensive zero-prose metrics)';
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
  let prevTitle = '';
  if (meta && meta.getLastRow() >= 2) {
    const vals = meta.getRange(2, 1, meta.getLastRow() - 1, 2).getValues();
    vals.forEach(function (r) {
      if (String(r[0] || '').trim() === 'Previous_Title') prevTitle = String(r[1] || '').trim();
    });
  }
  if (!meta) {
    meta = ss.insertSheet('MODULE_META');
  } else {
    meta.clear();
  }
  meta.getRange('A1:C1').setValues([['Field', 'Value', 'Notes']])
    .setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  meta.setFrozenRows(1);

  const metaRows = [
    ['Silo_Name', siloName, 'Layer 1 Raw Data Silo'],
    ['Registry_Key', 'ID_' + code, 'Raw data silo identifier'],
    ['Form_Intake_Tab', formTabName || 'Write-Only Intake', 'Untouched form-linked intake tab'],
    ['Law_9_Spine_Tabs', 10, 'LEXICON, RUBRIC_GENERATOR, SKILL_TREE, SKILL_TAXONOMY_MATRIX, SCORING_ENGINE, CALCULATIONS, CONTEXT_IN, MODULE_META, SIGNALS_OUT, LOOKER_*'],
    ['Schema_Version', LAW9_RAW_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine])', 'Law 9 v3.3 expanded compliant'],
    ['Privacy_Contract', 'ZERO_RAW_PROSE_EXPORT', 'Strict zero raw text or PII read/exported'],
    ['Last_Synced', nowStr, 'Updated by Law 9 Raw Silo Enforcer']
  ];
  if (prevTitle) metaRows.push(['Previous_Title', prevTitle, 'Preserved prior Drive title']);
  meta.getRange(2, 1, metaRows.length, 3).setValues(metaRows);
  return 'Updated MODULE_META (Schema ' + LAW9_RAW_CFG.SCHEMA_VERSION + ')';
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

  // Upsert by Signal_Key so pre-existing custom signals (e.g. BUCKET_LIST_*) and
  // Row 2/3 Hub IMPORTRANGE targets (SKILL_XP / PROOF_SCORE) remain 100% intact.
  const sigs = [
    {
      key: code + '_SKILL_XP',
      glyph: '⚡',
      domain: 'Raw Silo / Law 9 XP',
      rawF: '=IFERROR(VALUE(XLOOKUP("' + code + '_SKILL_XP_TOTAL",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$B$2:$B$25,0)),0)',
      normF: '=IFERROR(MIN(100,ROUND(E{R}/20,1)),0)',
      tagF: '=IF(E{R}>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")',
      fmt: '#,##0',
      notes: 'Expanded passive skill XP across all 6 raw silo skills'
    },
    {
      key: code + '_PROOF_SCORE',
      glyph: '🏅',
      domain: 'Raw Silo / Law 9 Proof',
      rawF: '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$B$2:$B$25,0)),0)',
      normF: '=E{R}',
      tagF: '=IF(E{R}>=70,"PROVEN_IN_ACTION",IF(E{R}>=40,"BUILDING_PROOF","SEEDING"))',
      fmt: '0.0',
      notes: 'Zero-PII empirical proof score from 6-component SCORING_ENGINE & rubrics'
    },
    {
      key: code + '_RAW_SUBMISSIONS',
      glyph: '🔢',
      domain: 'Raw Silo / Cadence',
      rawF: '=IFERROR(VALUE(XLOOKUP("' + code + '_RAW_SUBMISSIONS",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$B$2:$B$25,0)),0)',
      normF: '=IFERROR(MIN(100,E{R}*10),0)',
      tagF: '=IFERROR(XLOOKUP("' + code + '_RAW_SUBMISSIONS",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$C$2:$C$25,"EMPTY_SILO"),"EMPTY_SILO")',
      fmt: '#,##0',
      notes: 'Non-blank submission count (zero raw prose)'
    },
    {
      key: code + '_FILL_RATE_PCT',
      glyph: '🧹',
      domain: 'Raw Silo / Hygiene',
      rawF: '=IFERROR(VALUE(XLOOKUP("' + code + '_FILL_RATE_PCT",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$B$2:$B$25,0)),0)',
      normF: '=E{R}',
      tagF: '=IFERROR(XLOOKUP("' + code + '_FILL_RATE_PCT",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$C$2:$C$25,"NEEDS_COMPLETENESS"),"NEEDS_COMPLETENESS")',
      fmt: '0.0',
      notes: 'Non-blank cell fill-rate percentage (zero raw prose)'
    },
    {
      key: code + '_ACTIVE_DAYS',
      glyph: '📅',
      domain: 'Raw Silo / Rhythm',
      rawF: '=IFERROR(VALUE(XLOOKUP("' + code + '_ACTIVE_DAYS",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$B$2:$B$25,0)),0)',
      normF: '=IFERROR(MIN(100,E{R}*20),0)',
      tagF: '=IFERROR(XLOOKUP("' + code + '_ACTIVE_DAYS",CALCULATIONS!$A$2:$A$25,CALCULATIONS!$C$2:$C$25,"SINGLE_OR_ZERO"),"SINGLE_OR_ZERO")',
      fmt: '#,##0',
      notes: 'Distinct active submission dates (zero raw prose)'
    }
  ];

  const hubKeys = (busSheet && busSheet.getLastRow() >= 2)
    ? busSheet.getRange(2, 1, busSheet.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  sigs.forEach(function (sig) {
    const lr = out.getLastRow();
    const existingKeys = lr >= 2
      ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
      : [];
    const idx = existingKeys.indexOf(sig.key);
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
    out.getRange(tRow, 5).setNumberFormat(sig.fmt);
    out.getRange(tRow, 6).setNumberFormat('0.0');
    out.getRange(tRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

    if (busSheet && hubKeys.indexOf(sig.key) === -1) {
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
      busSheet.getRange(hRow, 5).setNumberFormat(sig.fmt);
      busSheet.getRange(hRow, 6).setNumberFormat('0.0');
      busSheet.getRange(hRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      hubKeys.push(sig.key);
    }
  });

  return 'Synced ' + sigs.length + ' expanded zero-PII signals in SIGNALS_OUT';
}

function ensureRawSiloLookerAudit_(ss, siloName, code, formTabName) {
  const existing = ss.getSheets().filter(function (s) {
    return s.getName().toUpperCase().indexOf('LOOKER') === 0;
  });
  const tabName = existing.length > 0 ? existing[0].getName() : ('LOOKER_' + code + '_AUDIT');
  const sh = existing.length > 0 ? existing[0] : ss.insertSheet(tabName);
  sh.clear();

  sh.getRange('A1:F1').setValues([[
    'Signal_Key', 'Domain_Pillar', 'Raw_Value', 'Normalized_Score_0_100', 'State_Tag', 'Last_Updated'
  ]]).setBackground(LAW9_RAW_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_RAW_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A2').setFormula('=IFERROR(QUERY(SIGNALS_OUT!A2:H25,"SELECT A, D, E, F, G, H WHERE A IS NOT NULL",0),"")');
  return 'Refreshed ' + tabName + ' (strictly zero raw prose)';
}

function applyRawStatusBadges_(sh, ranges, greenKeys, amberKeys, redKeys) {
  const rules = sh.getConditionalFormatRules();
  greenKeys.forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LAW9_RAW_CFG.PALETTE.GREEN_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges(ranges)
      .build());
  });
  amberKeys.forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LAW9_RAW_CFG.PALETTE.AMBER_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges(ranges)
      .build());
  });
  redKeys.forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(LAW9_RAW_CFG.PALETTE.RED_BG)
      .setFontColor(LAW9_RAW_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges(ranges)
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function styleRawSiloLaw9Tabs_(ss) {
  const tabs = ['📖 LEXICON', '📐 RUBRIC_GENERATOR', '🌳 SKILL_TREE', '🧬 SKILL_TAXONOMY_MATRIX', '⚖️ SCORING_ENGINE', 'CALCULATIONS'];
  tabs.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) return;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
    for (let c = 1; c <= Math.min(lc, 14); c++) {
      sh.autoResizeColumn(c);
      sh.setColumnWidth(c, Math.min(440, Math.max(120, sh.getColumnWidth(c) + 16)));
    }
  });
}

function appendRawSiloBatchLog_(hubSs, report) {
  if (!hubSs) return;
  try {
    const logSheet = hubSs.getSheetByName(LAW9_RAW_CFG.RUN_LOG_TAB);
    if (!logSheet) return;
    const errSummary = report.errors.length
      ? report.errors.map(function (e) { return e.silo + ': ' + e.errorMessage; }).join(' | ')
      : '';
    const status = report.failed === 0 ? 'SUCCESS' : (report.succeeded > 0 ? 'PARTIAL_SUCCESS' : 'ERROR');
    logSheet.appendRow([
      report.runId,
      report.timestampUtc,
      'LAW9_RAW_V33',
      'RAW_DATA_* Silos (' + report.processedRange + ')',
      'enforceLaw9RawSilosBatch',
      status,
      report.durationMs || 0,
      'Schema ' + report.schemaVersion + ' | Succeeded: ' + report.succeeded + ', Failed: ' + report.failed + ', NextCursor: ' + report.nextBatchCursor,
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
      '(title = "LifeOS_feed_hub" or title = "LifeOS :: Core :: Feed_Hub") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  } catch (e) {}
  return null;
}
