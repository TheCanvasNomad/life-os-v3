/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE LEXICON & FULL AUDIT
 * File: upgrade_numerology_lexicon_and_audit.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 *   - Hub:   LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - 33 Canonical Entries (10 live skills + 8 core archetypes + 4 live Law 9 signals + 5 bridge/guardrails + 6 Bloom gates)
 *   - Exact canonical SIGNALS_OUT key bindings (NUMEROLOGY_OS_BRICK_SKILL_XP, NUMEROLOGY_OS_BRICK_PROOF_SCORE, NUMEROLOGY_ENGINE_SCORE, NUM_FLOW_WAVE_MULT)
 *   - Law 8: Zero merged cells, COUNTIF(?*), TRIM() blank guards, live =NOW(), conditional badges (incl. CONSTRUCT_MASTERED)
 *   - Law 1: Preserves live IMPORTRANGE streaming on Feed_Hub!SIGNAL_BUS
 * ============================================================================
 */

const NUM_LEX_CFG = {
  SCHEMA_VERSION: '3.7.7',
  NUM_KNOWN_ID: '1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8',
  HUB_KNOWN_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  NUM_HINTS: [
    'LifeOS :: Brick :: Numerology_OS_Brick',
    'LifeOS : Brick : Numerology_OS_Brick',
    'Numerology_OS_Brick',
    'Numerology OS Brick'
  ],
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS : Core : Feed_Hub',
    'LifeOS_feed_hub'
  ],
  PROP_KEYS: {
    NUM: 'NUMEROLOGY_OS_BRICK_ID',
    HUB: 'LIFEOS_FEED_HUB_ID'
  },
  TABS: {
    LEX: '📖 LEXICON',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    OUT: 'SIGNALS_OUT'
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
  }
};

function upgradeNumerologyLexiconAndAudit() {
  const numSs = resolveNumLexWorkbook_(NUM_LEX_CFG.PROP_KEYS.NUM, NUM_LEX_CFG.NUM_HINTS, NUM_LEX_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumLexWorkbook_(NUM_LEX_CFG.PROP_KEYS.HUB, NUM_LEX_CFG.HUB_HINTS, NUM_LEX_CFG.HUB_KNOWN_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const lexLog = buildExpandedNumLexicon_(numSs);
  SpreadsheetApp.flush();

  const audit = auditNumLexiconAndFullBrick_(numSs, hubSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_LEXICON_UPGRADED_AND_AUDITED' : 'NUMEROLOGY_LEXICON_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_LEX_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      lexicon: lexLog
    },
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedNumLexicon_(numSs) {
  const tabName = NUM_LEX_CFG.TABS.LEX;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  // Law 8: Full-width executive banner without merged cells
  sh.getRange('A1:G1')
    .setBackground(NUM_LEX_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_LEX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('📖 NUMEROLOGY_OS_BRICK — EXPANDED PYTHAGOREAN, CHALDEAN, CONSTRUCT & BLOOM LEXICON (v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Num_XP', 'Verified_Rubric_XP', 'Numerology_Proof_Score',
    'Engine_Weighted_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_LEX_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_LEX_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=IFERROR(COUNTIF(A6:A120,"?*"),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    NUM_LEX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_LEX_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Numerology_Term_Or_Skill', 'Regime_&_Domain', 'Value_Or_XP', 'Unit_Type',
    'Live_Readout', 'Status_Tag', 'Canonical_Definition_&_Guardrail'
  ]]).setBackground(NUM_LEX_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_LEX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];

  for (let i = 0; i < 10; i++) {
    const r = 6 + i;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!D' + r,
      '=IF(TRIM(A' + r + ')="","",IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$18,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$18,0),0))',
      'PASSIVE_NUM_XP',
      '=IF(TRIM(A' + r + ')="","",IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$18,\'🌳 SKILL_TREE\'!$C$6:$C$18,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$18,\'🌳 SKILL_TREE\'!$M$6:$M$18,"0/6")&")","Lvl 0"))',
      '=IF(TRIM(A' + r + ')="","",IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$18,\'🌳 SKILL_TREE\'!$N$6:$N$18,"NOVICE"),"NOVICE"))',
      '=IF(TRIM(A' + r + ')="","",IFERROR(XLOOKUP(A' + r + ',\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,\'📐 RUBRIC_GENERATOR\'!$C$6:$C$60,"Active numerology skill"),"Active numerology skill"))'
    ]);
  }

  const coreTerms = [
    ['LP_17_8_MASTER_ARCHITECT', 'FIXED_NUMEROLOGY_CORE', 17, 'COMPOUND_8', '1988-03-24 -> 17/8', 'CANONICAL_ARCHETYPE', 'Life Path 17/8: Master Architect building durable sovereign systems & capital'],
    ['EXP_16_7_SEEKER', 'FIXED_NUMEROLOGY_CORE', 16, 'COMPOUND_7', 'Full Birth Name -> 16/7', 'CANONICAL_ARCHETYPE', 'Expression/Destiny 16/7: Forensic inquiry, pattern synthesis & truth seeking'],
    ['SU_9_SAGE_SERVANT', 'FIXED_NUMEROLOGY_CORE', 9, 'ROOT_9', 'Vowels -> 9', 'CANONICAL_ARCHETYPE', 'Soul Urge / Heart Desire 9: High-leverage service, wisdom & closure'],
    ['PERS_25_7_INTERFACE', 'FIXED_NUMEROLOGY_CORE', 25, 'COMPOUND_7', 'Consonants -> 25/7', 'CANONICAL_ARCHETYPE', 'Personality 25/7: Composed, analytical outward interface & discernment'],
    ['BRIDGE_9_7_ATTUNEMENT', 'EARNED_CONSTRUCT_HARMONY', 2, 'DELTA_2', '|9 - 7| = 2', 'CONSTRUCT_BRIDGE', 'Bridge 2: Attunement & clear boundaries between idealist 9 and analytical 7'],
    ['BDAY_24_6_VENUSIAN', 'FIXED_NUMEROLOGY_CORE', 24, 'COMPOUND_6', 'Day 24 -> 24/6', 'CANONICAL_ARCHETYPE', 'Birthday 24/6: Venusian harmony, aesthetic craft & relational balance'],
    ['CHALDEAN_73_1_SOVEREIGN', 'FIXED_NUMEROLOGY_CORE', 73, 'COMPOUND_1', 'Chaldean 73/1', 'CANONICAL_ARCHETYPE', 'Chaldean 73/1: 0-to-1 sovereign leadership & solar initiative (1–8 scale)'],
    ['THE_CONSTRUCT_1988_4', 'EARNED_CONSTRUCT_HARMONY', 8, 'DOUBLE_8_4_AGITATOR', '1988 + 4 Agitator', 'CONSTRUCT_BRIDGE', 'The Construct: Saturnine 1988/8 container paired with intentional 4-Agitator upgrades']
  ];
  coreTerms.forEach(function (ct) { rows.push(ct); });

  const signalTerms = [
    ['NUMEROLOGY_OS_BRICK_SKILL_XP', 'LAW_9_XP / Total', '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_OS_BRICK_SKILL_XP",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)', 'TOTAL_NUM_XP', '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_OS_BRICK_SKILL_XP",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=IFERROR(XLOOKUP("NUMEROLOGY_OS_BRICK_SKILL_XP",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$G$2:$G$40,"LIVE"),"LIVE")', 'Total passive XP across all 10 Numerology & Construct skills'],
    ['NUMEROLOGY_OS_BRICK_PROOF_SCORE', 'LAW_9_PROOF / Composite', '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_OS_BRICK_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)', 'SCORE_0_100', '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_OS_BRICK_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=IFERROR(XLOOKUP("NUMEROLOGY_OS_BRICK_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$G$2:$G$40,"LIVE"),"LIVE")', 'Composite proof score combining rubric completion, skill tree level & engine score'],
    ['NUMEROLOGY_ENGINE_SCORE', 'LAW_9_ENGINE / Composite', '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_ENGINE_SCORE",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)', 'SCORE_0_100', '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_ENGINE_SCORE",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=IFERROR(XLOOKUP("NUMEROLOGY_ENGINE_SCORE",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$G$2:$G$40,"LIVE"),"LIVE")', '7-component weighted Numerology & Construct score + modifier + flow wave'],
    ['NUM_FLOW_WAVE_MULT', 'LAW_9_WAVE / Rhythm', '=IFERROR(VALUE(XLOOKUP("NUM_FLOW_WAVE_MULT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,1)),1)', 'WAVE_MULT (0.94x–1.06x)', '=IFERROR(VALUE(XLOOKUP("NUM_FLOW_WAVE_MULT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)),50)', '=IFERROR(XLOOKUP("NUM_FLOW_WAVE_MULT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$G$2:$G$40,"EQUILIBRIUM"),"EQUILIBRIUM")', 'Harmonic rhythm modifier modulating cadence across core & construct axes']
  ];
  signalTerms.forEach(function (st) { rows.push(st); });

  const bridgeTerms = [
    ['CHALDEAN_1_8_VIBRATION', 'CHALDEAN_SYSTEM / 1–8 Scale', 8, 'SOUND_VIBRATION', 'Numbers 1–8', 'CANONICAL_ARCHETYPE', 'Chaldean vibration model focusing on numbers 1–8, sound vibration, and daily-use names'],
    ['PYTHAGOREAN_MASTER_REDUCTION', 'PYTHAGOREAN_SYSTEM / Reduction', 8, 'NUMERICAL_REDUCTION', '17/8 • 16/7 • 24/6', 'CANONICAL_ARCHETYPE', 'Compound-to-single-digit reduction preserving master/compound nuance alongside core digit'],
    ['SATURNINE_DOUBLE_8_CONTAINER', 'CONSTRUCT_CONTAINER / 1988', 8, 'STRUCTURAL_ANCHOR', '1988 -> 8 / 17/8', 'CONSTRUCT_BRIDGE', 'Long-horizon structural endurance & accountability anchor from birth year 1988'],
    ['AGITATOR_4_UPGRADE_PULSE', 'CONSTRUCT_CATALYST / 4-Pulse', 4, 'CATALYST_RULE', 'Intentional Iteration', 'CONSTRUCT_BRIDGE', 'Controlled catalyst for breaking stale routines without triggering scatter or burnout'],
    ['WIP_BRIDGE_ATTUNEMENT_RULE', 'EXECUTION_GUARDRAIL / WIP Cap', 2, 'WIP_LIMIT', 'Cap Active Threads <= 2', 'CONSTRUCT_BRIDGE', 'Prevents spread across too many open ideas while keeping Bridge |9-7|=2 steady']
  ];
  bridgeTerms.forEach(function (bt) { rows.push(bt); });

  const blooms = [
    ['BLOOM_1_REMEMBERING', 1.0, 25, 'Baseline recall gate (1.0x mult; 25 XP gate)'],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100, 'Comprehension & correspondence gate (1.2x mult; 100 XP gate)'],
    ['BLOOM_3_APPLYING', 1.5, 400, 'Applied execution gate (1.5x mult; 400 XP gate)'],
    ['BLOOM_4_ANALYZING', 1.8, 900, 'Pattern & bridge analysis gate (1.8x mult; 900 XP gate)'],
    ['BLOOM_5_EVALUATING', 2.2, 1600, 'Construct evaluation & guardrail gate (2.2x mult; 1,600 XP gate)'],
    ['BLOOM_6_CREATING', 3.0, 2500, 'Sovereign synthesis & 0-to-1 creation gate (3.0x mult; 2,500 XP gate)']
  ];
  blooms.forEach(function (bl) {
    rows.push([bl[0], 'BLOOM_GATE / Tier', bl[1], 'XP_MULT (' + bl[2] + ' XP)', bl[2], 'GATE_SPEC', bl[3]]);
  });

  sh.getRange(6, 1, rows.length, 7).setValues(rows);

  const lr = sh.getLastRow();
  for (let r = 6; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 7).setBackground(((r - 6) % 2 === 0) ? '#FFFFFF' : NUM_LEX_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, 7).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, lr - 4, 7)
    .setBorder(true, true, true, true, true, true, NUM_LEX_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyNumLexBadges_(sh.getRange(6, 6, rows.length, 1));

  const widths = { 1: 300, 2: 235, 3: 130, 4: 185, 5: 215, 6: 185, 7: 410 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Built expanded ' + tabName + ' (' + rows.length + ' total entries)';
}

function auditNumLexiconAndFullBrick_(numSs, hubSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  let totalCellsScanned = 0;

  numSs.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    totalCellsScanned += lr * lc;
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ workbook: numSs.getName(), tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  });

  if (hubSs) {
    const bus = hubSs.getSheetByName('SIGNAL_BUS');
    if (bus && bus.getLastRow() >= 2) {
      const bVals = bus.getRange(2, 1, bus.getLastRow() - 1, Math.min(10, bus.getLastColumn())).getDisplayValues();
      for (let r = 0; r < bVals.length; r++) {
        const k = String(bVals[r][0] || '');
        if (k.indexOf('NUMEROLOGY_') === 0 || k.indexOf('NUM_') === 0) {
          for (let c = 0; c < bVals[r].length; c++) {
            const s = String(bVals[r][c] || '');
            for (let t = 0; t < tokens.length; t++) {
              if (s.indexOf(tokens[t]) !== -1) {
                errors.push({ workbook: hubSs.getName(), tab: 'SIGNAL_BUS', cell: bus.getRange(r + 2, c + 1).getA1Notation(), value: s });
                break;
              }
            }
          }
        }
      }
    }
  }

  const taxSh = numSs.getSheetByName(NUM_LEX_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_LEX_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_LEX_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_LEX_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_LEX_CFG.TABS.RUB);

  const taxXp = taxSh ? Number(taxSh.getRange('G3').getValue() || 0) : -1;
  const treeXp = treeSh ? Number(treeSh.getRange('B3').getValue() || 0) : -1;
  const engXp = engSh ? Number(engSh.getRange('E3').getValue() || 0) : -1;
  const lexXp = lexSh ? Number(lexSh.getRange('B3').getValue() || 0) : -1;
  const rubXp = rubSh ? Number(rubSh.getRange('I3').getValue() || 0) : -1;

  const engProof = engSh ? Number(engSh.getRange('F3').getValue() || 0) : -1;
  const treeProof = treeSh ? Number(treeSh.getRange('F3').getValue() || 0) : -1;
  const lexProof = lexSh ? Number(lexSh.getRange('D3').getValue() || 0) : -1;

  const xpParity = (taxXp > 0 && taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (engProof > 0 && Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    totalCellsScanned: totalCellsScanned,
    formulaErrorCount: errors.length,
    formulaErrors: errors,
    xpParityLocked: xpParity,
    xpAcross5Tabs: { taxG3: taxXp, treeB3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof }
  };
}

function applyNumLexBadges_(range) {
  const sh = range.getSheet();
  const rules = [];
  ['SOVEREIGN_MASTER', 'ADEPT', 'NUMEROLOGY_PROVEN', 'PASSIVE_XP_ACTIVE', 'CONSTRUCT_ALIGNED', 'CONSTRUCT_MASTERED'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_LEX_CFG.PALETTE.GREEN_BG).setFontColor(NUM_LEX_CFG.PALETTE.GREEN_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['CANONICAL_ARCHETYPE', 'PRACTITIONER'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_LEX_CFG.PALETTE.BLUE_BG).setFontColor(NUM_LEX_CFG.PALETTE.BLUE_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['CONSTRUCT_BRIDGE', 'GATE_SPEC', 'BUILDING_PROOF', 'PROGRESSING', 'EQUILIBRIUM', 'RISING_PULSE', 'WAVE_CREST'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_LEX_CFG.PALETTE.AMBER_BG).setFontColor(NUM_LEX_CFG.PALETTE.AMBER_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_LEX_CFG.PALETTE.RED_BG).setFontColor(NUM_LEX_CFG.PALETTE.RED_FG).setBold(true)
      .setRanges([range]).build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveNumLexWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumLexWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumLexWorkbook_(propKey, hints, knownId) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(propKey) || knownId;
  if (savedId) {
    try {
      const ss = SpreadsheetApp.openById(savedId);
      props.setProperty(propKey, ss.getId());
      return ss;
    } catch (e) {}
  }
  for (let i = 0; i < hints.length; i++) {
    const hint = hints[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) {
      const f = it.next();
      props.setProperty(propKey, f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }
  return null;
}
