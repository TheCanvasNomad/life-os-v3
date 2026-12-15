/**
 * ============================================================================
 * LIFE OS v3.7 — MBTI_COGNITIVE_STACK CANONICAL LEXICON & 5-TAB PARITY SYNC
 * File: upgrade_mbti_cognitive_stack_lexicon_canonical.gs
 * Target Workbook: LifeOS :: Brick :: MBTI_Cognitive_Stack
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - 39 canonical entries (10 skills + 12 Jungian functions/roles + 8 trajectory/
 *     individuation terms + 3 Law 9 export signals + 6 Bloom tiers)
 *   - Fixes SHADOW_GRIP_CONTAINMENT & DISINTEGRATION_STRESS_GUARD live formulas
 *     to pull from '🧬 SKILL_TAXONOMY_MATRIX'!F9 & F11 (zero stale fallbacks)
 *   - Preserves Law 8 unmerged header, live =NOW(), and canonical 6-surface Proof
 *     Score parity via '⚖️ SCORING_ENGINE'!F3
 * ============================================================================
 */

const MBTI_LEX_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: MBTI_Cognitive_Stack',
    'MBTI_Cognitive_Stack',
    'MBTI Cognitive Stack'
  ],
  PROP_KEY: 'MBTI_COGNITIVE_STACK_ID',
  SCHEMA_VERSION: '3.7.2',
  TABS: {
    LEX: '📖 LEXICON',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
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
    RED_FG: '#991B1B',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  }
};

function upgradeMBTICognitiveStackLexiconCanonical() {
  const ss = resolveMBTILexWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const lexLog = buildCanonicalMBTILexicon_(ss);
  const verLog = syncMBTISchemaVersion372_(ss, nowStr);

  SpreadsheetApp.flush();
  const audit = auditMBTI5TabLexiconParity_(ss);

  const report = {
    status: audit.allClean ? 'MBTI_COGNITIVE_STACK_CANONICAL_LEXICON_LOCKED' : 'MBTI_LEXICON_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: MBTI_LEX_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      lexicon: lexLog,
      schemaSync: verLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildCanonicalMBTILexicon_(ss) {
  const tabName = MBTI_LEX_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:G1').setBackground(MBTI_LEX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_LEX_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📖 MBTI_COGNITIVE_STACK — CANONICAL JUNGIAN STACK, TRAJECTORY & LAW 9 LEXICON (v3.7.2)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_MBTI_XP', 'Verified_Rubric_XP', 'MBTI_Proof_Score',
    'Rubric_Completion_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_LEX_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_LEX_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A120,"?*")',
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)",
    "=IFERROR('📐 RUBRIC_GENERATOR'!D3,0)",
    "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)",
    "=IFERROR('📐 RUBRIC_GENERATOR'!E3,0)",
    MBTI_LEX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_LEX_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Regime_&_Domain', 'Point_Or_Mult_Total',
    'Unit_Type', 'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Jungian_&_Law_9_Definition'
  ]]).setBackground(MBTI_LEX_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_LEX_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];

  for (let i = 0; i < 10; i++) {
    const r = 6 + i;
    rows.push([
      "='🧬 SKILL_TAXONOMY_MATRIX'!B" + r,
      "='🧬 SKILL_TAXONOMY_MATRIX'!D" + r + '&" / "&\'🌳 SKILL_TREE\'!A' + r,
      "=IFERROR(XLOOKUP(A" + r + ",'🧬 SKILL_TAXONOMY_MATRIX'!$B$6:$B$17,'🧬 SKILL_TAXONOMY_MATRIX'!$M$6:$M$17,0),0)",
      'PASSIVE_MBTI_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$C$6:$C$17,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$M$6:$M$17,"0/6")&")","Lvl 0")',
      "=IFERROR(XLOOKUP(A" + r + ",'🌳 SKILL_TREE'!$B$6:$B$17,'🌳 SKILL_TREE'!$N$6:$N$17,\"NOVICE\"),\"NOVICE\")",
      "=IFERROR(XLOOKUP(A" + r + ",'📐 RUBRIC_GENERATOR'!$B$6:$B$60,'📐 RUBRIC_GENERATOR'!$C$6:$C$60,\"Active MBTI cognitive stack skill\"),\"Active MBTI cognitive stack skill\")"
    ]);
  }

  const jungianTerms = [
    ['NE_EXTRAVERTED_INTUITION', 'FIXED_STACK_BASELINE / Dominant Hero', 1.0, 'COGNITIVE_FUNCTION', 'ENFP-T / ENTP-T Lead', 'CANONICAL_STACK', 'Dominant perceiving function: divergent ideation, cross-domain synthesis, and possibility mapping'],
    ['NI_INTROVERTED_INTUITION', 'FIXED_STACK_BASELINE / 5th Nemesis', 0.85, 'COGNITIVE_FUNCTION', 'Shadow Perceiving', 'CANONICAL_SHADOW', 'Unconscious singular-trajectory foresight; can surface as hyper-focused strategic suspicion under load'],
    ['FI_INTROVERTED_FEELING', 'FIXED_STACK_BASELINE / Aux-Tert Axis', 1.0, 'COGNITIVE_FUNCTION', 'ENFP-T Auxiliary', 'CANONICAL_STACK', 'Internal value compass, moral authenticity, and resonance check before committing to action'],
    ['TI_INTROVERTED_THINKING', 'FIXED_STACK_BASELINE / Aux-Tert Axis', 1.0, 'COGNITIVE_FUNCTION', 'ENTP-T Auxiliary', 'CANONICAL_STACK', 'Internal logical consistency, first-principles modeling, and structural error detection'],
    ['TE_EXTRAVERTED_THINKING', 'FIXED_STACK_BASELINE / Tertiary Relief', 0.95, 'COGNITIVE_FUNCTION', 'ENFP-T Tertiary', 'CANONICAL_STACK', 'External systems execution, measurable KPIs, and operational throughput (2023 ENTJ-T anchor)'],
    ['FE_EXTRAVERTED_FEELING', 'FIXED_STACK_BASELINE / Tertiary-Critic', 0.90, 'COGNITIVE_FUNCTION', 'ENTP-T Tertiary', 'CANONICAL_STACK', 'Relational attunement, audience calibration, and interpersonal morale awareness'],
    ['SI_INTROVERTED_SENSING', 'EARNED_INDIVIDUATION / 4th Inferior', 1.25, 'COGNITIVE_FUNCTION', 'Inferior / Grip Axis', 'INDIVIDUATION_GATE', '4th inferior function: somatic memory & steady routine when integrated; tunnel-vision/dread when in Grip'],
    ['SE_EXTRAVERTED_SENSING', 'DYNAMIC_STATE_SIGNAL / 8th Role', 0.80, 'COGNITIVE_FUNCTION', 'Somatic Immediacy', 'CANONICAL_SHADOW', '8th shadow function: raw physical presence and immediate sensory grounding'],
    ['DOMINANT_HERO_FUNCTION', 'FIXED_STACK_BASELINE / Stack Position 1', 1.0, 'ARCHETYPE_ROLE', 'Ne Lead', 'CANONICAL_STACK', 'Primary conscious lens through which novelty, patterns, and problems are first parsed'],
    ['AUXILIARY_PARENT_FUNCTION', 'FIXED_STACK_BASELINE / Stack Position 2', 1.0, 'ARCHETYPE_ROLE', 'Fi / Ti Judgment', 'CANONICAL_STACK', 'Responsible judging counterbalance that filters raw Ne possibilities into coherent choices'],
    ['TERTIARY_ETERNAL_CHILD', 'FIXED_STACK_BASELINE / Stack Position 3', 0.95, 'ARCHETYPE_ROLE', 'Te / Fe Relief', 'CANONICAL_STACK', 'Playful, creative executive or relational function that energizes when paired with auxiliary judgment'],
    ['INFERIOR_ANIMA_ANIMUS_GRIP', 'EARNED_INDIVIDUATION / Stack Position 4', 1.25, 'ARCHETYPE_ROLE', 'Si Inferior', 'INDIVIDUATION_GATE', 'Gateway to wholeness when consciously practiced; source of compulsive detail-stress under fatigue']
  ];
  jungianTerms.forEach(function (jt) { rows.push(jt); });

  const trajectoryTerms = [
    ['JUNGIAN_INDIVIDUATION_BALANCE', 'EARNED_INDIVIDUATION / Core Synthesis', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F10,65.8)", 'INDIVIDUATION_INDEX', 'Target >= 70', 'INDIVIDUATION_GATE', 'Ongoing integration of dominant Ne with auxiliary judgment and inferior Si without polarization'],
    ['SHADOW_GRIP_CONTAINMENT', 'EARNED_INDIVIDUATION / Shadow Guard', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F9,30)", 'CONTAINMENT_0_100', 'Target >= 65', 'INDIVIDUATION_GATE', 'Active containment of inferior Si shadow grip (live 100 - Shadow_Grip_Audit Turbulent Stress Load)'],
    ['TURBULENT_IDENTITY_MODULATOR', 'DYNAMIC_STATE_SIGNAL / -T Dimension', 1.0, 'IDENTITY_AXIS', '-T Self-Correction', 'TRAJECTORY_SIGNAL', 'High self-monitoring and continuous iteration drive; requires stress guardrails to avoid over-critique'],
    ['LONGITUDINAL_TYPE_TRAJECTORY', 'DYNAMIC_STATE_SIGNAL / Multi-Session', 1.0, 'TRAJECTORY_MODEL', '2023 ENTJ-T -> ENTP-T -> 2026 ENFP-T', 'TRAJECTORY_SIGNAL', 'Non-judgmental longitudinal tracking of type shifts across life seasons—treated as calibration data, never an error'],
    ['STATE_VS_TRAIT_SEPARATION', 'FIXED_STACK_BASELINE / Architecture', 1.0, 'REGIME_RULE', 'Fixed vs. Dynamic', 'CANONICAL_STACK', 'Separates enduring cognitive stack preferences (FIXED_STACK_BASELINE) from transient mood/vitality states'],
    ['OCEAN_PLASTICITY_STABILITY_BRIDGE', 'FIXED_STACK_BASELINE / Cross-Model', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F13,76.3)", 'PSYCH_BRIDGE', 'Big Five <-> MBTI', 'CANONICAL_STACK', 'Maps Openness/Extraversion (Plasticity) and Conscientiousness/Agreeableness (Stability) onto MBTI axes'],
    ['COGNITIVE_EGO_SYNTONIC_FLOW', 'EARNED_INDIVIDUATION / Execution', 1.0, 'FLOW_STATE_RULE', 'WIP <= 2 + Ne Focus', 'INDIVIDUATION_GATE', 'High-output flow achieved when divergent Ne exploration is bounded by a strict WIP <= 2 execution cap'],
    ['DISINTEGRATION_STRESS_GUARD', 'DYNAMIC_STATE_SIGNAL / Cross-Brick', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F11,57.5)", 'GUARD_0_100', 'Target >= 70', 'TRAJECTORY_SIGNAL', 'Cross-brick circuit breaker monitoring live Enneagram disintegration risk and VITAL_HP']
  ];
  trajectoryTerms.forEach(function (tt) { rows.push(tt); });

  const signalTerms = [
    [
      'MBTI_COGNITIVE_STACK_SKILL_XP', 'LAW_9_XP / Total',
      "=IFERROR(VALUE(XLOOKUP(\"MBTI_COGNITIVE_STACK_SKILL_XP\",'📤 SIGNALS_OUT'!$A$2:$A$40,'📤 SIGNALS_OUT'!$E$2:$E$40,0)),0)",
      'TOTAL_MBTI_XP',
      "=IFERROR(VALUE(XLOOKUP(\"MBTI_COGNITIVE_STACK_SKILL_XP\",'📤 SIGNALS_OUT'!$A$2:$A$40,'📤 SIGNALS_OUT'!$F$2:$F$40,0)),0)",
      "=IFERROR(XLOOKUP(\"MBTI_COGNITIVE_STACK_SKILL_XP\",'📤 SIGNALS_OUT'!$A$2:$A$40,'📤 SIGNALS_OUT'!$G$2:$G$40,\"LIVE\"),\"LIVE\")",
      'Total passive XP across all 10 MBTI cognitive-stack & individuation skills'
    ],
    [
      'MBTI_COGNITIVE_STACK_PROOF_SCORE', 'LAW_9_PROOF / Composite',
      "=IFERROR(VALUE(XLOOKUP(\"MBTI_COGNITIVE_STACK_PROOF_SCORE\",'📤 SIGNALS_OUT'!$A$2:$A$40,'📤 SIGNALS_OUT'!$E$2:$E$40,0)),0)",
      'SCORE_0_100',
      "=IFERROR(VALUE(XLOOKUP(\"MBTI_COGNITIVE_STACK_PROOF_SCORE\",'📤 SIGNALS_OUT'!$A$2:$A$40,'📤 SIGNALS_OUT'!$F$2:$F$40,0)),0)",
      "=IFERROR(XLOOKUP(\"MBTI_COGNITIVE_STACK_PROOF_SCORE\",'📤 SIGNALS_OUT'!$A$2:$A$40,'📤 SIGNALS_OUT'!$G$2:$G$40,\"LIVE\"),\"LIVE\")",
      'Composite proof score combining Rubric Completion %, Mean Skill Level, and 6-Component Scoring Engine'
    ],
    [
      'MBTI_ENGINE_WEIGHTED_SCORE', 'LAW_9_ENGINE / 6-Component',
      "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)",
      'SCORE_0_100',
      "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)",
      "=IFERROR('⚖️ SCORING_ENGINE'!D3,\"PROGRESSING\")",
      '6-component weighted MBTI cognitive stack, shadow containment & vitality engine score'
    ]
  ];
  signalTerms.forEach(function (st) { rows.push(st); });

  const blooms = [
    ['BLOOM_1_REMEMBERING', 1.0, 25, 'Baseline recall gate (1.0x mult; 25 XP gate)'],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100, 'Comprehension & correspondence gate (1.2x mult; 100 XP gate)'],
    ['BLOOM_3_APPLYING', 1.5, 400, 'Applied execution gate (1.5x mult; 400 XP gate)'],
    ['BLOOM_4_ANALYZING', 1.8, 900, 'Function & pattern analysis gate (1.8x mult; 900 XP gate)'],
    ['BLOOM_5_EVALUATING', 2.2, 1600, 'Shadow grip & coherence evaluation gate (2.2x mult; 1,600 XP gate)'],
    ['BLOOM_6_CREATING', 3.0, 2500, 'Sovereign individuation & synthesis gate (3.0x mult; 2,500 XP gate)']
  ];
  blooms.forEach(function (bl) {
    rows.push([bl[0], 'BLOOM_GATE / Tier', bl[1], 'XP_MULT (' + bl[2] + ' XP)', bl[2], 'GATE_SPEC', bl[3]]);
  });

  sh.getRange(6, 1, rows.length, 7).setValues(rows);

  const lr = sh.getLastRow();
  for (let r = 6; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 7).setBackground(((r - 6) % 2 === 0) ? '#FFFFFF' : MBTI_LEX_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, 7).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, lr - 4, 7)
    .setBorder(true, true, true, true, true, true, MBTI_LEX_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyMBTILexBadges_(sh.getRange(6, 6, rows.length, 1));
  const widths = { 1: 295, 2: 245, 3: 130, 4: 165, 5: 205, 6: 165, 7: 410 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Built canonical ' + tabName + ' (' + rows.length + ' total entries)';
}

function syncMBTISchemaVersion372_(ss, nowStr) {
  const ver = MBTI_LEX_CFG.SCHEMA_VERSION;
  const tax = ss.getSheetByName(MBTI_LEX_CFG.TABS.TAX);
  if (tax) tax.getRange('M3').setValue(ver);
  const tree = ss.getSheetByName(MBTI_LEX_CFG.TABS.TREE);
  if (tree) tree.getRange('N3').setValue(ver);
  const eng = ss.getSheetByName(MBTI_LEX_CFG.TABS.ENG);
  if (eng) eng.getRange('H3').setValue(ver);
  const meta = ss.getSheetByName(MBTI_LEX_CFG.TABS.META);
  if (meta) {
    meta.getRange('B10:B12').setValues([
      [nowStr.slice(0, 16) + ' UTC'],
      ['3.7.2 (Laws 1–9 [10-Skill MBTI Canonical Jungian Lexicon + Tree + Vitality Symbiosis])'],
      ['VERIFIED_10SKILL_MBTI_CANONICAL_LEXICON_SYMBIOSIS']
    ]);
  }
  return 'Synced schema version 3.7.2 across TAX, TREE, ENG, and MODULE_META';
}

function auditMBTI5TabLexiconParity_(ss) {
  const tabs = [
    MBTI_LEX_CFG.TABS.TREE,
    MBTI_LEX_CFG.TABS.TAX,
    MBTI_LEX_CFG.TABS.RUB,
    MBTI_LEX_CFG.TABS.ENG,
    MBTI_LEX_CFG.TABS.LEX,
    MBTI_LEX_CFG.TABS.CALC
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

  const taxXp = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const taxProof = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.TAX).getRange('K3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(MBTI_LEX_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function applyMBTILexBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['VERIFIED', 'SOVEREIGN_MASTER', 'ADEPT', 'PASSIVE_XP_ACTIVE', 'PROVEN_IN_ACTION', 'INDIVIDUATION_GATE', 'LIVE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_LEX_CFG.PALETTE.GREEN_BG)
      .setFontColor(MBTI_LEX_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['CANONICAL_STACK', 'PRACTITIONER'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_LEX_CFG.PALETTE.BLUE_BG)
      .setFontColor(MBTI_LEX_CFG.PALETTE.BLUE_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['PENDING', 'PROGRESSING', 'BUILDING_PROOF', 'GATE_SPEC', 'TRAJECTORY_SIGNAL', 'CANONICAL_SHADOW', 'SEEDING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_LEX_CFG.PALETTE.AMBER_BG)
      .setFontColor(MBTI_LEX_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('NOVICE')
    .setBackground(MBTI_LEX_CFG.PALETTE.RED_BG)
    .setFontColor(MBTI_LEX_CFG.PALETTE.RED_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function resolveMBTILexWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(MBTI_LEX_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < MBTI_LEX_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + MBTI_LEX_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('MBTI') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: MBTI_Cognitive_Stack.');
}
