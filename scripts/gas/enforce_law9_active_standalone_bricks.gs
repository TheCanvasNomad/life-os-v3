/**
 * ============================================================================
 * LIFE OS v3.2 — LAW 9 UNIVERSAL 10-TAB SPINE ENFORCER (ACTIVE STANDALONE BRICKS)
 * File: enforce_law9_active_standalone_bricks.gs
 * Hardened Edition:
 *   - Adds 10th mandatory Law 9 tab: ⚖️ SCORING_ENGINE (3 weighted components
 *     summing to 100.0%, Mastery Gate, conditional badges, live =NOW())
 *   - Law 8 compliant: zero merged cells (uses OVERFLOW_CELL banners)
 *   - Emoji-aware tab resolution (reuses 📤 SIGNALS_OUT, 📥/📡 CONTEXT_IN,
 *     📋/🧩 MODULE_META with zero duplicate tabs)
 *   - Own-brick SIGNALS_OUT lookups clamped to [0, 100]
 *   - 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema alignment
 * ============================================================================
 */

const LAW9_BRICKS_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  REGISTRY_TAB: 'MODULE_REGISTRY',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  CURSOR_PROP_KEY: 'LAW9_BRICK_BATCH_CURSOR',
  BATCH_SIZE: 8,
  MAX_AUTO_RUNTIME_MS: 270000,
  SCHEMA_VERSION: '3.2.0',
  EXCLUDE_NAMES: [
    'LifeOS_feed_hub',
    'LifeOS_Master_Bus',
    'LifeOS_Rubric_Governor',
    'Pillar_0_Shadow_Self',
    'Pillar_1_Health',
    'Pillar_2_Wealth',
    'Pillar_3_Relationships',
    'Pillar_4_Skills_Mission',
    'Pillar_5_Experience_Legacy',
    'Pillar_6_Esoteric_Self'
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

function enforceLaw9ActiveBricksBatch() {
  const runId = 'LAW9_BRICK_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd_HHmmss');
  const startedAt = new Date();
  const nowStr = Utilities.formatDate(startedAt, 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const hubSs = resolveLaw9HubWorkbook_();
  const regSheet = hubSs.getSheetByName(LAW9_BRICKS_CFG.REGISTRY_TAB);
  if (!regSheet) throw new Error('MODULE_REGISTRY tab missing in ' + hubSs.getName());
  const busSheet = hubSs.getSheetByName('SIGNAL_BUS');

  const activeBricks = loadActiveStandaloneBricksFromRegistry_(regSheet);
  const props = PropertiesService.getScriptProperties();
  let cursor = parseInt(props.getProperty(LAW9_BRICKS_CFG.CURSOR_PROP_KEY) || '0', 10);
  if (isNaN(cursor) || cursor < 0 || cursor >= activeBricks.length) cursor = 0;

  const endIdx = Math.min(activeBricks.length, cursor + LAW9_BRICKS_CFG.BATCH_SIZE);
  const batchSlice = activeBricks.slice(cursor, endIdx);
  const batchResults = [];
  const batchErrors = [];

  for (let i = 0; i < batchSlice.length; i++) {
    const bInfo = batchSlice[i];
    const bStart = new Date();
    try {
      const bSs = openBrickByRegistryOrTitle_(bInfo);
      const code = deriveBrickCode_(bInfo.name);
      const actions = [];

      const sigTab = ensureBrickSignalsOutSheet_(bSs);
      const sigName = sigTab.getName();
      actions.push(ensureBrickTaxonomyMatrix_(bSs, bInfo, code, sigName));
      actions.push(ensureBrickRubricGenerator_(bSs, bInfo, code));
      actions.push(ensureBrickSkillTree_(bSs, bInfo, code));
      actions.push(ensureBrickLexicon_(bSs, bInfo, code, sigName));
      actions.push(ensureBrickScoringEngine_(bSs, bInfo, code, sigName));
      actions.push(ensureBrickCalculations_(bSs, bInfo, code));
      actions.push(ensureBrickContextIn_(bSs, busSheet, bInfo));
      actions.push(ensureBrickModuleMeta_(bSs, bInfo, code));
      actions.push(ensureBrickSignalsOut_(bSs, bInfo, code, busSheet, sigTab));
      actions.push(ensureBrickLookerTab_(bSs, bInfo, code, sigName));

      styleBrickLaw9Tabs_(bSs);

      const elapsed = new Date().getTime() - bStart.getTime();
      batchResults.push({ brick: bInfo.name, code: code, status: 'SUCCESS', durationMs: elapsed, actions: actions });
      Logger.log('[' + runId + '] ' + bInfo.name + ' -> SUCCESS (' + elapsed + ' ms)');
    } catch (err) {
      const elapsed = new Date().getTime() - bStart.getTime();
      const msg = (err && err.message) ? String(err.message) : String(err);
      const stack = (err && err.stack) ? String(err.stack) : '';
      batchErrors.push({ brick: bInfo.name, status: 'ERROR', durationMs: elapsed, errorMessage: msg, stackTrace: stack });
      Logger.log('[' + runId + '] [ERROR] ' + bInfo.name + ': ' + msg);
      console.error('[' + runId + '] [ERROR] ' + bInfo.name + ': ' + msg + (stack ? '\n' + stack : ''));
    }
  }

  SpreadsheetApp.flush();

  const nextCursor = (endIdx >= activeBricks.length) ? 0 : endIdx;
  const completedCycle = (endIdx >= activeBricks.length);
  props.setProperty(LAW9_BRICKS_CFG.CURSOR_PROP_KEY, String(nextCursor));

  const report = {
    runId: runId,
    timestampUtc: nowStr,
    totalActiveStandaloneBricks: activeBricks.length,
    processedRange: (cursor + 1) + '..' + endIdx + ' of ' + activeBricks.length,
    nextBatchCursor: nextCursor,
    completedFullCycle: completedCycle,
    succeeded: batchResults.length,
    failed: batchErrors.length,
    results: batchResults,
    errors: batchErrors
  };

  appendBrickBatchLogToHub_(hubSs, report);
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function enforceLaw9AllActiveBricksAuto() {
  const autoStart = new Date().getTime();
  const runs = [];
  let guard = 0;

  while (guard < 15) {
    guard++;
    const res = enforceLaw9ActiveBricksBatch();
    runs.push({ batch: guard, processedRange: res.processedRange, succeeded: res.succeeded, failed: res.failed, completedFullCycle: res.completedFullCycle });
    if (res.completedFullCycle) break;
    if ((new Date().getTime() - autoStart) > LAW9_BRICKS_CFG.MAX_AUTO_RUNTIME_MS) {
      Logger.log('Pausing auto-loop cleanly before execution timeout; next cursor saved.');
      break;
    }
    Utilities.sleep(300);
  }

  return { status: 'AUTO_BATCH_RUN_FINISHED', batchesExecuted: runs.length, runs: runs };
}

function resetLaw9BrickBatchCursor() {
  PropertiesService.getScriptProperties().setProperty(LAW9_BRICKS_CFG.CURSOR_PROP_KEY, '0');
  return { status: 'LAW9_BRICK_BATCH_CURSOR_RESET_TO_0' };
}

function findBrickTabByCanonicalName_(ss, canonicalName) {
  const exact = ss.getSheetByName(canonicalName);
  if (exact) return exact;
  const target = String(canonicalName || '').toUpperCase();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    const clean = sheets[i].getName().replace(/^[^A-Za-z0-9]+/, '').trim().toUpperCase();
    if (clean === target) return sheets[i];
  }
  return null;
}

function quoteSheetRef_(tabName) {
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tabName)) return tabName;
  return "'" + tabName.replace(/'/g, "''") + "'";
}

function loadActiveStandaloneBricksFromRegistry_(regSheet) {
  const lr = regSheet.getLastRow();
  const lc = regSheet.getLastColumn();
  if (lr < 2) return [];

  const headers = regSheet.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h || '').trim(); });
  const colName = Math.max(0, headers.indexOf('Brick_Name'));
  const colGlyph = Math.max(1, headers.indexOf('Glyph'));
  const colDomain = Math.max(2, headers.indexOf('Domain_Pillar'));
  const colStatus = Math.max(4, headers.indexOf('Status'));
  const colId = Math.max(5, headers.indexOf('Spreadsheet_ID'));
  const colSig = headers.indexOf('Signals_Published');

  const rows = regSheet.getRange(2, 1, lr - 1, lc).getValues();
  const list = [];

  for (let r = 0; r < rows.length; r++) {
    const name = String(rows[r][colName] || '').trim();
    const status = String(rows[r][colStatus] || '').trim().toUpperCase();
    const sheetId = String(rows[r][colId] || '').trim();
    if (!name || status !== 'ACTIVE') continue;
    if (LAW9_BRICKS_CFG.EXCLUDE_NAMES.indexOf(name) !== -1) continue;

    list.push({
      name: name,
      glyph: String(rows[r][colGlyph] || '🧱').trim() || '🧱',
      domain: String(rows[r][colDomain] || 'LifeOS Brick').trim(),
      spreadsheetId: sheetId,
      signalsPublished: colSig >= 0 ? String(rows[r][colSig] || '').trim() : ''
    });
  }

  return list;
}

function openBrickByRegistryOrTitle_(bInfo) {
  if (bInfo.spreadsheetId) {
    try { return SpreadsheetApp.openById(bInfo.spreadsheetId); } catch (e) {}
  }
  const candidates = ['LifeOS :: Brick :: ' + bInfo.name, bInfo.name];
  for (let i = 0; i < candidates.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + candidates[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  throw new Error('Could not open active brick workbook: ' + bInfo.name);
}

function deriveBrickCode_(brickName) {
  const clean = String(brickName || 'BRICK').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').toUpperCase();
  return clean.slice(0, 24) || 'BRICK';
}

function extractPrimarySignalKey_(bInfo, fallback) {
  const rawFirst = String(bInfo.signalsPublished || '').split(',')[0].trim();
  const cleaned = rawFirst.split('(')[0].trim().split(/\s+/)[0].trim();
  return (cleaned && cleaned.indexOf('[') === -1 && /^[A-Za-z0-9_]+$/.test(cleaned)) ? cleaned : fallback;
}

function buildBrickDefaultSkills_(bInfo, code) {
  const driverKey = extractPrimarySignalKey_(bInfo, '');
  return [
    { name: bInfo.name + ' Telemetry & Hygiene', cat: 'Data Integrity', driver: driverKey, mult: 1.5, criterion: 'Maintain accurate, fresh signal output in ' + bInfo.name + ' with zero errors', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
    { name: bInfo.name + ' Pattern & Diagnostic Synthesis', cat: 'Analytical Synthesis', driver: driverKey, mult: 1.5, criterion: 'Interpret recurring patterns & state tags from ' + bInfo.name + ' into decisions', bloom: 'Analyzing', tierMult: 1.8, baseXp: 60 },
    { name: bInfo.name + ' Cross-Pillar Leverage', cat: 'Systems Integration', driver: driverKey, mult: 1.8, criterion: 'Apply insights from ' + bInfo.name + ' to reinforce active pillars & quests', bloom: 'Creating', tierMult: 3.0, baseXp: 70 }
  ];
}

function ensureBrickSignalsOutSheet_(ss) {
  let out = findBrickTabByCanonicalName_(ss, 'SIGNALS_OUT');
  if (!out) {
    out = ss.insertSheet('SIGNALS_OUT');
    out.getRange('A1:J1').setValues([[
      'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
      'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
    ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
    out.setFrozenRows(1);
  }
  return out;
}

function ensureBrickScoringEngine_(ss, bInfo, code, sigName) {
  const tabName = '⚖️ SCORING_ENGINE';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  const sigRef = quoteSheetRef_(sigName);
  const stSheet = findBrickTabByCanonicalName_(ss, 'SKILL_TREE');
  const stRef = stSheet ? quoteSheetRef_(stSheet.getName()) : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const primarySig = extractPrimarySignalKey_(bInfo, code + '_PROOF_SCORE');

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('⚖️ ' + bInfo.name + ' — LOCAL SCORING ENGINE (LAW 9 — 10-TAB SPINE)');

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Primary_Signal_Ref', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(SUM(F6:F20),1),0)',
    '=IFERROR(ROUND(SUM(C6:C20),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=50,"PROGRESSING","BUILDING"))',
    '=IFERROR(SUM(' + stRef + '!D2:D10),0)',
    '=IFERROR(ROUND((' + rubRef + '!$D$3*0.6)+(MIN(100,AVERAGE(' + stRef + '!C2:C10)*20)*0.4),1),0)',
    '=IFERROR(MIN(100,MAX(0,VALUE(XLOOKUP("' + primarySig + '",' + sigRef + '!$A$2:$A$60,' + sigRef + '!$F$2:$F$60,A3)))),A3)',
    LAW9_BRICKS_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3:G3').setNumberFormat('0.0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Component_Name', 'Weight_Pct', 'Raw_Input_Score', 'Normalized_0_100',
    'Weighted_Points', 'Target_Gate_0_100', 'Component_Status', 'Scoring_Formula_Spec'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const compRows = [
    [code + '_CMP_01', 'Primary Brick Signal (' + primarySig + ')', 0.40, '=IFERROR(MIN(100,MAX(0,VALUE(XLOOKUP("' + primarySig + '",' + sigRef + '!$A$2:$A$60,' + sigRef + '!$F$2:$F$60,50)))),50)', '=MIN(100,MAX(0,D6))', '=ROUND(C6*E6,2)', 90, '=IF(E6>=G6,"GATE_MET",IF(E6>=50,"PROGRESSING","BELOW_TARGET"))', 'Primary normalized signal exported by ' + bInfo.name],
    [code + '_CMP_02', 'Verified Rubric Proof Rate', 0.30, '=' + rubRef + '!$D$3', '=MIN(100,MAX(0,D7))', '=ROUND(C7*E7,2)', 90, '=IF(E7>=G7,"GATE_MET",IF(E7>=50,"PROGRESSING","BELOW_TARGET"))', 'Share of verified criteria in RUBRIC_GENERATOR'],
    [code + '_CMP_03', 'Passive Skill Tree Level Index', 0.30, '=IFERROR(ROUND(MIN(100,AVERAGE(' + stRef + '!C2:C10)*20),1),0)', '=MIN(100,MAX(0,D8))', '=ROUND(C8*E8,2)', 90, '=IF(E8>=G8,"GATE_MET",IF(E8>=50,"PROGRESSING","BELOW_TARGET"))', 'Average passive skill level scaled to 0–100']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows)
    .setBorder(true, true, true, true, true, true, LAW9_BRICKS_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('C6:C8').setNumberFormat('0.0%');
  sh.getRange('D6:G8').setNumberFormat('0.0');

  const cfRules = [];
  const badgeRanges = [sh.getRange('D3'), sh.getRange('H6:H8')];
  ['MASTERED', 'GATE_MET'].forEach(function (kw) {
    cfRules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(LAW9_BRICKS_CFG.PALETTE.GREEN_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.GREEN_FG).setBold(true).setRanges(badgeRanges).build());
  });
  cfRules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('PROGRESSING').setBackground(LAW9_BRICKS_CFG.PALETTE.AMBER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.AMBER_FG).setBold(true).setRanges(badgeRanges).build());
  ['BUILDING', 'BELOW_TARGET'].forEach(function (kw) {
    cfRules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(LAW9_BRICKS_CFG.PALETTE.RED_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.RED_FG).setBold(true).setRanges(badgeRanges).build());
  });
  sh.setConditionalFormatRules(cfRules);

  return 'Provisioned ' + tabName + ' (weights sum to 100.0%)';
}

function ensureBrickTaxonomyMatrix_(ss, bInfo, code, sigName) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 2) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  sh.getRange('A1:J1').setValues([[
    'Skill_ID', 'Skill_Name', 'Skill_Category', 'Driver_Signal_Key', 'Seed_XP',
    'Live_Signal_XP', 'Rubric_Earned_XP', 'Manual_AddOn_XP', 'Total_Passive_XP', 'Law9_Formula_Basis'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(1);

  const sigRef = quoteSheetRef_(sigName);
  const skills = buildBrickDefaultSkills_(bInfo, code);
  const rows = skills.map(function (sk, idx) {
    const r = idx + 2;
    const signalFormula = sk.driver
      ? '=IFERROR(ROUND(MIN(100,MAX(0,VALUE(XLOOKUP("' + sk.driver + '",' + sigRef + '!$A$2:$A$60,' + sigRef + '!$F$2:$F$60,0))))*' + sk.mult + ',0),0)'
      : 0;
    return [
      code + '_SKL_' + String(idx + 1).padStart(2, '0'), sk.name, sk.cat, sk.driver, 100, signalFormula,
      '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$100,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$100,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$100,"VERIFIED"),0)',
      0, '=E' + r + '+F' + r + '+G' + r + '+H' + r,
      'Passive Seed + Own-Brick Signal (0-100 Clamped) + Verified Rubric XP + Manual Add-On'
    ];
  });

  for (let extra = 0; extra < 2; extra++) {
    const r = 2 + skills.length + extra;
    rows.push([
      code + '_ADDON_' + (extra + 1), '', 'Custom / Add-On', '', 0, 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$100,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$100,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$100,"VERIFIED"),0))',
      0, '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+H' + r + ')', 'Open custom skill slot'
    ]);
  }

  sh.getRange(2, 1, rows.length, 10).setValues(rows);
  sh.getRange(2, 5, rows.length, 5).setNumberFormat('#,##0');
  return 'Provisioned ' + tabName;
}

function ensureBrickRubricGenerator_(ss, bInfo, code) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 6) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  sh.getRange('A1:I1').setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 ' + bInfo.name + ' — RUBRIC GENERATOR (LAW 9)');

  sh.getRange('A2:I2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Total_Rubric_XP', 'Rubric_Completion_Pct',
    'Rubric_Status', 'Base_XP_Unit', 'Creating_Mult', 'Brick_Skill_XP_Total', 'Combined_Brick_Pts'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=COUNTA(B6:B100)', '=COUNTIF(H6:H100,"VERIFIED")', '=SUM(I6:I100)', '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(C3>=150,"ACTIVE_RUBRIC","CALIBRATING")', 50, 3.0, '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10),0)', '=C3+H3'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:I5').setValues([[
    'Rubric_ID', 'Skill_Name', 'Verifiable_Criterion', 'Bloom_Stage',
    'Bloom_Mult', 'Base_XP', 'Context_Mult', 'Verification_Status', 'Rubric_Row_XP'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const skills = buildBrickDefaultSkills_(bInfo, code);
  const rows = skills.map(function (sk, idx) {
    const r = idx + 6;
    return [code + '_RUB_' + String(idx + 1).padStart(2, '0'), sk.name, sk.criterion, sk.bloom, sk.tierMult, sk.baseXp, 1.0, 'VERIFIED', '=IF(UPPER(TRIM(H' + r + '))="VERIFIED",ROUND(E' + r + '*F' + r + '*G' + r + ',0),0)'];
  });

  sh.getRange(6, 1, rows.length, 9).setValues(rows);
  sh.getRange(6, 9, rows.length, 1).setNumberFormat('#,##0');
  return 'Provisioned ' + tabName;
}

function ensureBrickSkillTree_(ss, bInfo, code) {
  const tabName = '🌳 SKILL_TREE';
  if (findBrickTabByCanonicalName_(ss, 'SKILL_TREE')) return 'SKILL_TREE already present';
  const sh = ss.insertSheet(tabName);

  sh.getRange('A1:N1').setValues([[
    'Skill_Category', 'Skill_Name', 'Current_Level', 'Current_XP', 'XP_For_Next_Level', 'Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating', 'Gauntlet_Score', 'Mastery_Status'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(1);

  const skills = buildBrickDefaultSkills_(bInfo, code);
  const rows = skills.map(function (sk, idx) {
    const r = idx + 2;
    return [
      sk.cat, sk.name, '=MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100)))',
      '=IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$10,\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10,0),0)',
      '=IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2))',
      '=LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),SPARKLINE(pct,{"charttype","bar";"max",100;"color1","#16A34A"}))',
      '=D' + r + '>=25', '=D' + r + '>=100', '=D' + r + '>=400', '=D' + r + '>=900', '=D' + r + '>=1600', '=D' + r + '>=2500',
      '=COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6"',
      '=IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE")))'
    ];
  });

  sh.getRange(2, 1, rows.length, 14).setValues(rows);
  sh.getRange(2, 3, rows.length, 3).setNumberFormat('#,##0');
  return 'Provisioned ' + tabName;
}

function ensureBrickLexicon_(ss, bInfo, code, sigName) {
  const tabName = '📖 LEXICON';
  if (findBrickTabByCanonicalName_(ss, 'LEXICON')) return tabName + ' already present';
  const sh = ss.insertSheet(tabName);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');
  const sigRef = quoteSheetRef_(sigName);

  sh.getRange('A1:G1').setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 ' + bInfo.name + ' — LEXICON & POINT TOTALS (LAW 9)');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Skill_Points', 'Verified_Rubric_Points', 'Brick_Proof_Score',
    'Engine_Score_0_100', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A100)', '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10),0)', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!C3,0)',
    '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",' + sigRef + '!$A$2:$A$60,' + sigRef + '!$E$2:$E$60,0)),0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', LAW9_BRICKS_CFG.SCHEMA_VERSION, nowStr
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Domain_Group', 'Point_Or_Mult_Total', 'Unit_Type', 'Live_Level_Or_Metric', 'Status_Tag', 'Definition_&_Point_Basis'
  ]]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const skills = buildBrickDefaultSkills_(bInfo, code);
  const rows = skills.map(function (sk, idx) {
    const r = 6 + idx;
    return [
      sk.name, bInfo.domain,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$10,\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$10,0),0)',
      'PASSIVE_SKILL_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$2:$B$10,\'🌳 SKILL_TREE\'!$C$2:$C$10,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$2:$B$10,\'🌳 SKILL_TREE\'!$M$2:$M$10,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$2:$B$10,\'🌳 SKILL_TREE\'!$N$2:$N$10,"NOVICE"),"NOVICE")',
      sk.criterion
    ];
  });

  rows.push(['SCORING_ENGINE_SCORE', bInfo.domain, '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', 'SCORE_0_100', '=C' + (6 + skills.length), '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"PROGRESSING")', 'Weighted 0–100 score from ⚖️ SCORING_ENGINE']);
  rows.push([code + '_PROOF_SCORE', bInfo.domain, '=IFERROR(VALUE(XLOOKUP("' + code + '_PROOF_SCORE",' + sigRef + '!$A$2:$A$60,' + sigRef + '!$E$2:$E$60,0)),0)', 'SCORE_0_100', '=C' + (7 + skills.length), '=IFERROR(XLOOKUP("' + code + '_PROOF_SCORE",' + sigRef + '!$A$2:$A$60,' + sigRef + '!$G$2:$G$60,"BUILDING_PROOF"),"BUILDING_PROOF")', 'Empirical proof score from verified rubrics & skill tree progression']);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  return 'Provisioned ' + tabName;
}

function ensureBrickCalculations_(ss, bInfo, code) {
  let calc = findBrickTabByCanonicalName_(ss, 'CALCULATIONS');
  if (!calc) {
    calc = ss.insertSheet('CALCULATIONS');
    calc.getRange('A1:D1').setValues([['Metric_Key', 'Live_Value', 'Status_Tag', 'Formula_Specification']])
      .setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
    calc.setFrozenRows(1);
  }

  const lr = calc.getLastRow();
  const colA = lr >= 1 ? calc.getRange(1, 1, lr, 1).getValues().flat().map(function (v) { return String(v || ''); }) : [];
  if (colA.some(function (t) { return t.indexOf('LAW 9 BRICK SKILL & PROOF ENGINE') !== -1; })) {
    return 'CALCULATIONS Law 9 block already present';
  }

  const sr = lr + 2;
  const stSheet = findBrickTabByCanonicalName_(ss, 'SKILL_TREE');
  const stRef = stSheet ? quoteSheetRef_(stSheet.getName()) : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  calc.getRange(sr, 1, 1, 4).setValues([['LAW 9 BRICK SKILL & PROOF ENGINE (' + code + ')', 'Live_Value', 'Status_Tag', 'Formula_Specification']])
    .setBackground(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  calc.getRange(sr + 1, 1, 2, 4).setValues([
    [code + '_SKILL_XP_TOTAL', '=IFERROR(SUM(' + stRef + '!D2:D10),0)', '=IF(B' + (sr + 1) + '>0,"PASSIVE_XP_ACTIVE","UNLOGGED")', 'Total passive skill XP for ' + bInfo.name],
    [code + '_PROOF_SCORE', '=IFERROR(ROUND((' + rubRef + '!$D$3*0.6)+(MIN(100,AVERAGE(' + stRef + '!C2:C10)*20)*0.4),1),0)', '=IF(B' + (sr + 2) + '>=70,"PROVEN_IN_ACTION",IF(B' + (sr + 2) + '>=40,"BUILDING_PROOF","SEEDING"))', '60% Verified Rubric % + 40% Skill Tree Level progress']
  ]);

  return 'Ensured CALCULATIONS Law 9 block';
}

function ensureBrickContextIn_(ss, busSheet, bInfo) {
  let ctx = findBrickTabByCanonicalName_(ss, 'CONTEXT_IN');
  if (!ctx) {
    ctx = ss.insertSheet('CONTEXT_IN');
    ctx.getRange('A1:F1').setValues([['Signal_Key', 'Live_Value', 'Normalized_Score_0_100', 'State_Tag', 'Freshness_Status', 'Hub_Auth_Trigger']])
      .setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
    ctx.setFrozenRows(1);
  }
  return ctx.getName() + ' verified';
}

function ensureBrickModuleMeta_(ss, bInfo, code) {
  let meta = findBrickTabByCanonicalName_(ss, 'MODULE_META');
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC';
  if (!meta) {
    meta = ss.insertSheet('MODULE_META');
    meta.getRange('A1:C1').setValues([['Field', 'Value', 'Notes']]).setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
    meta.setFrozenRows(1);
    meta.getRange('A2:C8').setValues([
      ['Brick_Name', bInfo.name, 'Registered standalone LifeOS brick'],
      ['Registry_Key', 'ID_' + code, 'Bound to LifeOS_feed_hub MODULE_REGISTRY'],
      ['Domain_Pillar', bInfo.domain, 'Domain & AQAL alignment'],
      ['Schema_Version', LAW9_BRICKS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine])', 'Law 9 10-tab compliant'],
      ['Law_9_Compliance', 'COMPLIANT_10_TABS', 'Verified by Law 9 Brick Enforcer'],
      ['Privacy_Contract', 'ZERO_PII_AGGREGATES_ONLY', 'Strict zero PII in SIGNALS_OUT & LOOKER'],
      ['Last_Synced', nowStr, 'Updated by Law 9 Brick Enforcer']
    ]);
    return 'Created MODULE_META (Schema ' + LAW9_BRICKS_CFG.SCHEMA_VERSION + ')';
  }

  const lr = meta.getLastRow();
  const keys = lr >= 2 ? meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const idxVer = keys.indexOf('Schema_Version') !== -1 ? keys.indexOf('Schema_Version') : keys.indexOf('Version');
  if (idxVer !== -1) {
    meta.getRange(idxVer + 2, 2).setValue(LAW9_BRICKS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine])');
  } else {
    meta.getRange(meta.getLastRow() + 1, 1, 1, 3).setValues([['Schema_Version', LAW9_BRICKS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine])', 'Law 9 10-tab compliant']]);
  }
  ['Last_Synced', 'Last_Updated_UTC', 'Last_Upgraded_UTC'].forEach(function (tk) {
    const i = keys.indexOf(tk);
    if (i !== -1) meta.getRange(i + 2, 2).setValue(nowStr);
  });
  return 'Upgraded ' + meta.getName() + ' to Schema ' + LAW9_BRICKS_CFG.SCHEMA_VERSION;
}

function ensureBrickSignalsOut_(ss, bInfo, code, busSheet, out) {
  const sigName = out.getName();
  const sigRef = quoteSheetRef_(sigName);
  const stSheet = findBrickTabByCanonicalName_(ss, 'SKILL_TREE');
  const stRef = stSheet ? quoteSheetRef_(stSheet.getName()) : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  const law9Sigs = [
    { key: code + '_SKILL_XP', glyph: bInfo.glyph, domain: bInfo.domain + ' / Law 9 XP', rawF: '=IFERROR(SUM(' + stRef + '!D2:D10),0)', normF: '=IFERROR(MIN(100,ROUND(E{R}/10,1)),0)', tagF: '=IF(E{R}>0,"PASSIVE_XP_ACTIVE","UNLOGGED")', rawFmt: '#,##0', notes: 'Passive skill XP total from ' + bInfo.name + ' (Law 9)' },
    { key: code + '_PROOF_SCORE', glyph: '🏅', domain: bInfo.domain + ' / Law 9 Proof', rawF: '=IFERROR(ROUND((' + rubRef + '!$D$3*0.6)+(MIN(100,AVERAGE(' + stRef + '!C2:C10)*20)*0.4),1),0)', normF: '=E{R}', tagF: '=IF(E{R}>=70,"PROVEN_IN_ACTION",IF(E{R}>=40,"BUILDING_PROOF","SEEDING"))', rawFmt: '0.0', notes: 'Empirical proof score for ' + bInfo.name + ' (Law 9)' }
  ];

  law9Sigs.forEach(function (sig) {
    const lr = out.getLastRow();
    const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
    const idx = keys.indexOf(sig.key);
    const tRow = idx !== -1 ? idx + 2 : Math.max(2, lr + 1);
    const rStr = String(tRow);

    out.getRange(tRow, 1, 1, 10).setValues([[
      sig.key, bInfo.name, sig.glyph, sig.domain, sig.rawF,
      sig.normF.replace(/\{R\}/g, rStr), sig.tagF.replace(/\{R\}/g, rStr), '=NOW()', 24, sig.notes
    ]]);
    out.getRange(tRow, 5).setNumberFormat(sig.rawFmt);
    out.getRange(tRow, 6).setNumberFormat('0.0');
    out.getRange(tRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');

    if (busSheet && busSheet.getLastRow() >= 2) {
      const hubKeys = busSheet.getRange(2, 1, busSheet.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
      if (hubKeys.indexOf(sig.key) === -1) {
        const hRow = busSheet.getLastRow() + 1;
        busSheet.getRange(hRow, 1, 1, 10).setValues([[
          sig.key, bInfo.name, sig.glyph, sig.domain,
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","' + sigRef + '!E' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","' + sigRef + '!F' + tRow + '"),0)',
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","' + sigRef + '!G' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + ss.getId() + '","' + sigRef + '!H' + tRow + '"),NOW())',
          24, '=IF(E' + hRow + '="AWAITING_AUTH","STALE","FRESH")'
        ]]);
        busSheet.getRange(hRow, 5).setNumberFormat(sig.rawFmt);
        busSheet.getRange(hRow, 6).setNumberFormat('0.0');
        busSheet.getRange(hRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      }
    }
  });

  return 'Synced Law 9 signals in ' + sigName;
}

function ensureBrickLookerTab_(ss, bInfo, code, sigName) {
  const existingLooker = ss.getSheets().filter(function (s) {
    const up = s.getName().toUpperCase();
    return up.indexOf('LOOKER') === 0 || up.indexOf('LOOKER_') !== -1;
  });
  if (existingLooker.length > 0) return existingLooker[0].getName() + ' verified';
  const sigRef = quoteSheetRef_(sigName);
  const tabName = 'LOOKER_' + code + '_TELEMETRY';
  const sh = ss.insertSheet(tabName);
  sh.getRange('A1:F1').setValues([['Signal_Key', 'Domain_Pillar', 'Raw_Value', 'Normalized_Score_0_100', 'State_Tag', 'Last_Updated']])
    .setBackground(LAW9_BRICKS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_BRICKS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A2').setFormula('=IFERROR(QUERY(' + sigRef + '!A2:H60,"SELECT A, D, E, F, G, H WHERE A IS NOT NULL",0),"")');
  return 'Provisioned ' + tabName;
}

function styleBrickLaw9Tabs_(ss) {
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

function appendBrickBatchLogToHub_(hubSs, report) {
  if (!hubSs) return;
  try {
    let logSheet = hubSs.getSheetByName(LAW9_BRICKS_CFG.RUN_LOG_TAB);
    if (!logSheet) return;
    const errSummary = report.errors.length
      ? report.errors.map(function (e) { return e.brick + ': ' + e.errorMessage; }).join(' | ')
      : '';
    const status = report.failed === 0 ? 'SUCCESS' : (report.succeeded > 0 ? 'PARTIAL_SUCCESS' : 'ERROR');
    logSheet.appendRow([
      report.runId, report.timestampUtc, 'LAW9_V32_BRICKS',
      'Standalone Bricks (' + report.processedRange + ')', 'enforceLaw9ActiveBricksBatch',
      status, 0, 'Succeeded: ' + report.succeeded + ', Failed: ' + report.failed + ', NextCursor: ' + report.nextBatchCursor,
      errSummary, ''
    ]);
  } catch (e) {
    console.warn('Could not write brick batch log: ' + e);
  }
}

function resolveLaw9HubWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(LAW9_BRICKS_CFG.HUB_PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    '(title = "LifeOS :: Core :: Feed_Hub" or title = "' + LAW9_BRICKS_CFG.HUB_TITLE + '") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  throw new Error('Could not locate hub workbook: ' + LAW9_BRICKS_CFG.HUB_TITLE);
}
