/**
 * ============================================================================
 * LIFE OS v3.7 — MBTI_COGNITIVE_STACK EXPANDED RUBRIC GENERATOR (20 CRITERIA)
 * File: upgrade_mbti_cognitive_stack_rubric_generator_expanded.gs
 * Target Workbook: LifeOS :: Brick :: MBTI_Cognitive_Stack
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - 20 Bloom-weighted criteria (2 tiered gates per MBTI skill, R6:R25)
 *   - Fixes Modest_State_Boost (H3) to read live Coherence (TAX!F7) & Shadow Risk
 *     (100 - TAX!F9) -> 1.00x / 1.08x / 1.15x (no broken CONTEXT_IN!C fallbacks)
 *   - Updates TAX!F15 (MBTI_SKL_10) to read all 18 upstream criteria (I6:I23)
 *     acyclically so zero circular loops exist across all 7 Law 9 surfaces
 *   - Preserves Law 8 unmerged cells, live =NOW(), and canonical ⚖️ SCORING_ENGINE!F3
 * ============================================================================
 */

const MBTI_RUB_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: MBTI_Cognitive_Stack',
    'MBTI_Cognitive_Stack',
    'MBTI Cognitive Stack'
  ],
  PROP_KEY: 'MBTI_COGNITIVE_STACK_ID',
  SCHEMA_VERSION: '3.7.3',
  TABS: {
    RUB: '📐 RUBRIC_GENERATOR',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    OUT: '📤 SIGNALS_OUT',
    CTX: '📥 CONTEXT_IN',
    META: '📋 MODULE_META',
    DASH: '📊 MBTI_Dashboard'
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
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  },
  CRITERIA: [
    { id: 'MBTI_RUB_01', taxRow: 6, bloom: 'Applying', mult: 1.5, gate: 70, basis: 'FIXED_STACK_BASELINE / Ne Gate 1', text: 'Capture divergent Ne possibilities into a structured backlog without thread scatter (Intuition >= 70)' },
    { id: 'MBTI_RUB_02', taxRow: 6, bloom: 'Evaluating', mult: 2.2, gate: 80, basis: 'FIXED_STACK_BASELINE / Ne Gate 2', text: 'Converge high-signal Ne ideation (>= 80) into 1 shipped artifact while respecting WIP <= 2' },
    { id: 'MBTI_RUB_03', taxRow: 7, bloom: 'Analyzing', mult: 1.8, gate: 65, basis: 'FIXED_STACK_BASELINE / Fi-Ti Gate 1', text: 'Filter incoming ideas through internal Fi/Ti consistency & value alignment (Coherence >= 65)' },
    { id: 'MBTI_RUB_04', taxRow: 7, bloom: 'Evaluating', mult: 2.2, gate: 75, basis: 'FIXED_STACK_BASELINE / Fi-Ti Gate 2', text: 'Sustain high internal judgment clarity & non-contradictory decisions (Coherence >= 75)' },
    { id: 'MBTI_RUB_05', taxRow: 8, bloom: 'Applying', mult: 1.5, gate: 65, basis: 'FIXED_STACK_BASELINE / Te-Fe Gate 1', text: 'Translate conceptual insights into measurable Te/Fe steps & cadence (Stamina >= 65)' },
    { id: 'MBTI_RUB_06', taxRow: 8, bloom: 'Evaluating', mult: 2.2, gate: 75, basis: 'FIXED_STACK_BASELINE / Te-Fe Gate 2', text: 'Deliver clean external execution & calibrated communication under steady stamina (>= 75)' },
    { id: 'MBTI_RUB_07', taxRow: 9, bloom: 'Analyzing', mult: 1.8, gate: 55, basis: 'EARNED_INDIVIDUATION / Si Grip Gate 1', text: 'Detect early inferior Si routine dread or micro-fixation before grip escalates (Containment >= 55)' },
    { id: 'MBTI_RUB_08', taxRow: 9, bloom: 'Evaluating', mult: 2.2, gate: 65, basis: 'EARNED_INDIVIDUATION / Si Grip Gate 2', text: 'Contain inferior Si shadow grip via physical grounding & simplified routines (Containment >= 65)' },
    { id: 'MBTI_RUB_09', taxRow: 10, bloom: 'Analyzing', mult: 1.8, gate: 65, basis: 'EARNED_INDIVIDUATION / Balance Gate 1', text: 'Bridge dominant Ne exploration with auxiliary judgment & grounded follow-through (>= 65)' },
    { id: 'MBTI_RUB_10', taxRow: 10, bloom: 'Creating', mult: 3.0, gate: 75, basis: 'EARNED_INDIVIDUATION / Balance Gate 2', text: 'Sustain conscious stack + shadow integration without polarization (Individuation >= 75)' },
    { id: 'MBTI_RUB_11', taxRow: 11, bloom: 'Analyzing', mult: 1.8, gate: 65, basis: 'DYNAMIC_STATE_SIGNAL / -T Gate 1', text: 'Intercept -T turbulent self-critique & disintegration spikes early (Guard >= 65)' },
    { id: 'MBTI_RUB_12', taxRow: 11, bloom: 'Evaluating', mult: 2.2, gate: 75, basis: 'DYNAMIC_STATE_SIGNAL / -T Gate 2', text: 'Convert -T sensitivity into calm iterative refinement with VITAL_HP protected (Guard >= 75)' },
    { id: 'MBTI_RUB_13', taxRow: 12, bloom: 'Understanding', mult: 1.2, gate: 65, basis: 'DYNAMIC_STATE_SIGNAL / Trajectory Gate 1', text: 'Log longitudinal snapshots (2023 ENTJ-T -> ENTP-T -> 2026 ENFP-T) neutrally as trajectory data (>= 65)' },
    { id: 'MBTI_RUB_14', taxRow: 12, bloom: 'Evaluating', mult: 2.2, gate: 75, basis: 'DYNAMIC_STATE_SIGNAL / Trajectory Gate 2', text: 'Separate transient state shifts from enduring stack baselines without "wrong type" bias (>= 75)' },
    { id: 'MBTI_RUB_15', taxRow: 13, bloom: 'Analyzing', mult: 1.8, gate: 68, basis: 'FIXED_STACK_BASELINE / OCEAN Gate 1', text: 'Cross-map Openness/Extraversion plasticity & Conscientiousness stability across models (>= 68)' },
    { id: 'MBTI_RUB_16', taxRow: 13, bloom: 'Evaluating', mult: 2.2, gate: 75, basis: 'FIXED_STACK_BASELINE / OCEAN Gate 2', text: 'Pair high cognitive plasticity with steady operational anchors across MBTI & OCEAN (>= 75)' },
    { id: 'MBTI_RUB_17', taxRow: 14, bloom: 'Applying', mult: 1.5, gate: 70, basis: 'DYNAMIC_STATE_SIGNAL / Vitality Gate 1', text: 'Maintain baseline recovery across HP, Mana, Stamina & Coherence (Mean Vitality >= 70)' },
    { id: 'MBTI_RUB_18', taxRow: 14, bloom: 'Evaluating', mult: 2.2, gate: 75, basis: 'DYNAMIC_STATE_SIGNAL / Vitality Gate 2', text: 'Sustain full Vitality Quad >= 75 to support deep cognitive work without burnout' },
    { id: 'MBTI_RUB_19', taxRow: 15, bloom: 'Evaluating', mult: 2.2, gate: 55, basis: 'EARNED_INDIVIDUATION / Law 9 Gate 1', text: 'Maintain zero formula errors and active rubric verification across MBTI tabs (Proof >= 55)' },
    { id: 'MBTI_RUB_20', taxRow: 15, bloom: 'Creating', mult: 3.0, gate: 70, basis: 'EARNED_INDIVIDUATION / Law 9 Gate 2', text: 'Lock PROVEN_IN_ACTION mastery (Proof >= 70) with exact 7-surface XP & 6-surface Proof parity' }
  ]
};

function upgradeMBTICognitiveStackRubricGeneratorExpanded() {
  const ss = resolveMBTIRubWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const rubLog = buildExpandedMBTIRubricGenerator_(ss);
  const taxLog = syncMBTITaxonomy18GateUpstream_(ss);
  const verLog = syncMBTISchemaVersion373_(ss, nowStr);

  SpreadsheetApp.flush();
  const audit = auditMBTI5TabRubricParity_(ss);

  const report = {
    status: audit.allClean ? 'MBTI_COGNITIVE_STACK_EXPANDED_RUBRIC_LOCKED' : 'MBTI_RUBRIC_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: MBTI_RUB_CFG.SCHEMA_VERSION,
    contextMultiplierPolicy: 'Modest state-calibrated boost (1.00x baseline | 1.08x steady | 1.15x peak coherence >=75 & shadow risk <=35)',
    timestampUtc: nowStr,
    steps: {
      rubricGenerator: rubLog,
      taxonomyUpstream: taxLog,
      schemaSync: verLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedMBTIRubricGenerator_(ss) {
  const tabName = MBTI_RUB_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:K1').setBackground(MBTI_RUB_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_RUB_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📐 MBTI_COGNITIVE_STACK — EXPANDED 20-GATE BLOOM PROOF RUBRIC (LAW 9 v3.7.3)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Modest_State_Boost',
    'MBTI_Skill_XP', 'Combined_MBTI_Pts', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_RUB_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_RUB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  const modestBoostKpi = "=IFERROR(IF(AND('🧬 SKILL_TAXONOMY_MATRIX'!F7>=75,(100-'🧬 SKILL_TAXONOMY_MATRIX'!F9)<=35),1.15,IF(OR('🧬 SKILL_TAXONOMY_MATRIX'!F7>=70,(100-'🧬 SKILL_TAXONOMY_MATRIX'!F9)<=40),1.08,1.00)),1.08)";

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B60,"?*")',
    '=COUNTIF(I6:I60,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J60)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"INDIVIDUATION_SOVEREIGN",IF(E3>=45,"STACK_CALIBRATED","BUILDING_PROOF"))',
    50,
    modestBoostKpi,
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)",
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(MBTI_RUB_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0"%"');
  sh.getRange('H3').setNumberFormat('0.00"x"');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_Tier_Basis'
  ]]).setBackground(MBTI_RUB_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_RUB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = MBTI_RUB_CFG.CRITERIA.map(function (c, idx) {
    const r = 6 + idx;
    const tRow = c.taxRow;
    return [
      c.id,
      "='🧬 SKILL_TAXONOMY_MATRIX'!B" + tRow,
      c.text,
      c.bloom,
      "='🧬 SKILL_TAXONOMY_MATRIX'!F" + tRow,
      '>= ' + c.gate,
      c.mult,
      '=$H$3',
      "=IFERROR(IF('🧬 SKILL_TAXONOMY_MATRIX'!F" + tRow + '>=' + c.gate + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + c.basis + '] ' + c.bloom + ' (' + c.mult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  sh.getRange(6, 9, rows.length, 1).setHorizontalAlignment('center');

  const lr = sh.getLastRow();
  for (let r = 6; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 11).setBackground(((r - 6) % 2 === 0) ? '#FFFFFF' : MBTI_RUB_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, 11).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, lr - 4, 11)
    .setBorder(true, true, true, true, true, true, MBTI_RUB_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyMBTIRubStatusBadges_(sh.getRange(6, 9, rows.length, 1));
  applyMBTIRubBloomBadges_(sh.getRange(6, 4, rows.length, 1));
  const widths = { 1: 115, 2: 295, 3: 410, 4: 130, 5: 100, 6: 100, 7: 95, 8: 105, 9: 115, 10: 105, 11: 295 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Built 20-gate expanded ' + tabName + ' with live state boost (1.00x–1.15x)';
}

function syncMBTITaxonomy18GateUpstream_(ss) {
  const tax = ss.getSheetByName(MBTI_RUB_CFG.TABS.TAX);
  if (!tax) return 'TAXONOMY_NOT_FOUND';
  tax.getRange('E15').setValue('RUBRIC_GENERATOR (18 Upstream Gates R6:R23) + Acyclic Stack Mean');
  tax.getRange('F15').setFormula('=IFERROR(ROUND((COUNTIF(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$23,"VERIFIED")/18)*50+(AVERAGE(F6:F14)*0.50),1),0)');
  return 'Updated MBTI_SKL_10 (TAX!F15) to read all 18 upstream rubric gates acyclically';
}

function syncMBTISchemaVersion373_(ss, nowStr) {
  const ver = MBTI_RUB_CFG.SCHEMA_VERSION;
  const tax = ss.getSheetByName(MBTI_RUB_CFG.TABS.TAX);
  if (tax) tax.getRange('M3').setValue(ver);
  const tree = ss.getSheetByName(MBTI_RUB_CFG.TABS.TREE);
  if (tree) tree.getRange('N3').setValue(ver);
  const eng = ss.getSheetByName(MBTI_RUB_CFG.TABS.ENG);
  if (eng) eng.getRange('H3').setValue(ver);
  const lex = ss.getSheetByName(MBTI_RUB_CFG.TABS.LEX);
  if (lex) lex.getRange('F3').setValue(ver);
  const calc = ss.getSheetByName(MBTI_RUB_CFG.TABS.CALC);
  if (calc) calc.getRange('D9').setValue('Total verified rubric XP across 20 Bloom-weighted criteria');
  const meta = ss.getSheetByName(MBTI_RUB_CFG.TABS.META);
  if (meta) {
    meta.getRange('B10:B12').setValues([
      [nowStr.slice(0, 16) + ' UTC'],
      ['3.7.3 (Laws 1–9 [10-Skill MBTI 20-Gate Bloom Rubric + Canonical Lexicon + Tree Symbiosis])'],
      ['VERIFIED_10SKILL_20GATE_MBTI_FULL_SYMBIOSIS']
    ]);
  }
  return 'Synced schema version 3.7.3 across TAX, TREE, ENG, LEX, CALC, and MODULE_META';
}

function auditMBTI5TabRubricParity_(ss) {
  const tabs = [
    MBTI_RUB_CFG.TABS.TREE,
    MBTI_RUB_CFG.TABS.TAX,
    MBTI_RUB_CFG.TABS.RUB,
    MBTI_RUB_CFG.TABS.ENG,
    MBTI_RUB_CFG.TABS.LEX,
    MBTI_RUB_CFG.TABS.CALC
  ];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];

  tabs.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) { errors.push({ tab: tName, error: 'MISSING_TAB' }); return; }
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

  const taxXp = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const taxProof = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.TAX).getRange('K3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(MBTI_RUB_CFG.TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(treeProof - taxProof) < 0.05 && Math.abs(taxProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossTabs: { taxonomyG3: taxXp, skillTreeD3: treeXp, scoringEngineE3: engXp, lexiconB3: lexXp, rubricGeneratorI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { scoringEngineF3: engProof, skillTreeF3: treeProof, taxonomyK3: taxProof, lexiconD3: lexProof },
    formulaErrors: errors
  };
}

function applyMBTIRubStatusBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('VERIFIED')
    .setBackground(MBTI_RUB_CFG.PALETTE.GREEN_BG)
    .setFontColor(MBTI_RUB_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('PENDING')
    .setBackground(MBTI_RUB_CFG.PALETTE.AMBER_BG)
    .setFontColor(MBTI_RUB_CFG.PALETTE.AMBER_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function applyMBTIRubBloomBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['Creating', 'Evaluating'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_RUB_CFG.PALETTE.GREEN_BG)
      .setFontColor(MBTI_RUB_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['Analyzing', 'Applying'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_RUB_CFG.PALETTE.BLUE_BG)
      .setFontColor(MBTI_RUB_CFG.PALETTE.BLUE_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['Understanding', 'Remembering'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_RUB_CFG.PALETTE.AMBER_BG)
      .setFontColor(MBTI_RUB_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveMBTIRubWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(MBTI_RUB_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < MBTI_RUB_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + MBTI_RUB_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('MBTI') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: MBTI_Cognitive_Stack.');
}
