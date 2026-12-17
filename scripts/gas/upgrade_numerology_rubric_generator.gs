/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE RUBRIC_GENERATOR & FULL AUDIT
 * File: upgrade_numerology_rubric_generator.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 *   - Hub:   LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - 12 Criteria (10 skill gates + 2 Bridge/Construct sub-gates R6:R17) + VERIFIED/PENDING pills
 *   - Fixed Col K formula concatenation ("["&'🧬 SKILL_TAXONOMY_MATRIX'!D6&"] Evaluating (2.2x)")
 *   - Law 8: Zero merged cells, COUNTIF(?*), live =NOW() timestamp
 *   - Law 1: Preserves live IMPORTRANGE streaming on Feed_Hub!SIGNAL_BUS (R438:R439, R649:R650)
 * ============================================================================
 */

const NUM_RUB_CFG = {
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
    RUB: '📐 RUBRIC_GENERATOR',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    HUD: '🔢 NUMEROLOGY_HUD'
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
    AMBER_FG: '#92400E'
  },
  CRITERIA: [
    { id: 'NUM_RUB_01', taxRow: 6, criterion: 'Build durable systems & execute high-leverage milestones without burnout (>= 70.0)', bloom: 'Evaluating', mult: 2.2, gate: 70.0 },
    { id: 'NUM_RUB_02', taxRow: 7, criterion: 'Deconstruct assumptions & synthesize deep patterns without cynical isolation (>= 75.0)', bloom: 'Analyzing', mult: 1.8, gate: 75.0 },
    { id: 'NUM_RUB_03', taxRow: 8, criterion: 'Serve high-leverage missions & close open loops without overextension (>= 65.0)', bloom: 'Evaluating', mult: 2.2, gate: 65.0 },
    { id: 'NUM_RUB_04', taxRow: 9, criterion: 'Project calm strategic clarity & earned authority without defensiveness (>= 70.0)', bloom: 'Applying', mult: 1.5, gate: 70.0 },
    { id: 'NUM_RUB_05', taxRow: 10, criterion: 'Bridge idealist vision (9) and analytical reserve (7) via clear boundaries (>= 65.0)', bloom: 'Analyzing', mult: 1.8, gate: 65.0 },
    { id: 'NUM_RUB_06', taxRow: 11, criterion: 'Cultivate aesthetic craft, warmth & balanced creative rhythm (>= 70.0)', bloom: 'Applying', mult: 1.5, gate: 70.0 },
    { id: 'NUM_RUB_07', taxRow: 12, criterion: 'Initiate 0-to-1 sovereign direction with decisive ownership (>= 75.0)', bloom: 'Creating', mult: 3.0, gate: 75.0 },
    { id: 'NUM_RUB_08', taxRow: 13, criterion: 'Integrate 1988 Double-8 endurance with 4-Agitator upgrades without scatter (>= 70.0)', bloom: 'Evaluating', mult: 2.2, gate: 70.0 },
    { id: 'NUM_RUB_09', taxRow: 14, criterion: 'Maintain composite cadence >= 70.0 with disciplined WIP & recovery', bloom: 'Applying', mult: 1.5, gate: 70.0 },
    { id: 'NUM_RUB_10', taxRow: 15, criterion: 'Sustain 5-tab parity, zero formula errors & verified rubric gates (>= 70.0)', bloom: 'Creating', mult: 3.0, gate: 70.0 },
    { id: 'NUM_RUB_11', taxRow: 10, criterion: 'Sub-Gate Bridge Check: Keep Bridge |9-7|=2 attunement >= 65.0 with explicit WIP cap', bloom: 'Applying', mult: 1.5, gate: 65.0 },
    { id: 'NUM_RUB_12', taxRow: 13, criterion: 'Sub-Gate Construct Check: Keep 1988 Double-8 + 4-Agitator pulse >= 72.0', bloom: 'Analyzing', mult: 1.8, gate: 72.0 }
  ]
};

function upgradeNumerologyRubricGenerator() {
  const numSs = resolveNumRubWorkbook_(NUM_RUB_CFG.PROP_KEYS.NUM, NUM_RUB_CFG.NUM_HINTS, NUM_RUB_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumRubWorkbook_(NUM_RUB_CFG.PROP_KEYS.HUB, NUM_RUB_CFG.HUB_HINTS, NUM_RUB_CFG.HUB_KNOWN_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const rubLog = buildUpgradedNumRubric_(numSs);

  SpreadsheetApp.flush();

  const metrics = readNumRubMetrics_(numSs);
  const audit = auditNumRubAnd5TabParity_(numSs, hubSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_RUBRIC_GENERATOR_UPGRADED_v377' : 'NUM_RUB_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_RUB_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      rubricGenerator: rubLog
    },
    evaluatedMetrics: metrics,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildUpgradedNumRubric_(numSs) {
  const tabName = NUM_RUB_CFG.TABS.RUB;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  const lastCritRow = 6 + NUM_RUB_CFG.CRITERIA.length - 1;

  // Law 8: Full-width dark banner without merged cells
  sh.getRange('A1:K1')
    .setBackground(NUM_RUB_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_RUB_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('📐 NUMEROLOGY_OS_BRICK — 12-GATE BLOOM PROOF RUBRIC & CONSTRUCT SUB-GATES (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Context_Boost',
    'Numerology_Skill_XP', 'Combined_Num_Pts', 'Last_Synced_UTC'
  ]]).setBackground(NUM_RUB_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_RUB_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  const modestBoost = '=IFERROR(IF(AND(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))>=75,VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))<=35),1.15,IF(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))>=70,1.08,1.00)),1.08)';

  sh.getRange('A3:K3').setValues([[
    '=IFERROR(COUNTIF(B6:B' + lastCritRow + ',"?*"),0)',
    '=IFERROR(COUNTIF(I6:I' + lastCritRow + ',"VERIFIED"),0)',
    '=IFERROR(MAX(0,A3-B3),0)',
    '=IFERROR(SUM(J6:J' + lastCritRow + '),0)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"CONSTRUCT_SOVEREIGN",IF(E3>=45,"NUMEROLOGY_CALIBRATED","BUILDING_PROOF"))',
    50,
    modestBoost,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(D3+I3,0)',
    '=NOW()'
  ]]).setBackground(NUM_RUB_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold');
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
  ]]).setBackground(NUM_RUB_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_RUB_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = NUM_RUB_CFG.CRITERIA.map(function (cr, idx) {
    const r = 6 + idx;
    const taxCell = '\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + cr.taxRow;
    const regimeCell = '\'🧬 SKILL_TAXONOMY_MATRIX\'!D' + cr.taxRow;
    return [
      cr.id,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + cr.taxRow,
      cr.criterion,
      cr.bloom,
      '=IFERROR(VALUE(' + taxCell + '),0)',
      '>= ' + cr.gate.toFixed(1),
      cr.mult,
      '=$H$3',
      '=IFERROR(IF(E' + r + '>=' + cr.gate + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '="["&' + regimeCell + '&"] ' + cr.bloom + ' (' + cr.mult.toFixed(1) + 'x)"'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  sh.getRange(6, 9, rows.length, 1).setHorizontalAlignment('center');

  for (let r = 6; r <= lastCritRow; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 11).setBackground(((r - 6) % 2 === 0) ? '#FFFFFF' : NUM_RUB_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lastCritRow, 11).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, lastCritRow - 4, 11)
    .setBorder(true, true, true, true, true, true, NUM_RUB_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const statusRng = sh.getRange(6, 9, rows.length, 1);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('VERIFIED')
      .setBackground(NUM_RUB_CFG.PALETTE.GREEN_BG).setFontColor(NUM_RUB_CFG.PALETTE.GREEN_FG).setBold(true)
      .setRanges([statusRng]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('PENDING')
      .setBackground(NUM_RUB_CFG.PALETTE.AMBER_BG).setFontColor(NUM_RUB_CFG.PALETTE.AMBER_FG).setBold(true)
      .setRanges([statusRng]).build()
  ]);

  const widths = { 1: 120, 2: 305, 3: 410, 4: 135, 5: 105, 6: 105, 7: 95, 8: 105, 9: 115, 10: 105, 11: 315 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Upgraded 12-criterion ' + tabName + ' (10 skill gates + 2 sub-gates)';
}

function readNumRubMetrics_(numSs) {
  const rub = numSs.getSheetByName(NUM_RUB_CFG.TABS.RUB);
  const tax = numSs.getSheetByName(NUM_RUB_CFG.TABS.TAX);
  const eng = numSs.getSheetByName(NUM_RUB_CFG.TABS.ENG);

  return {
    totalCriteria: rub ? Number(rub.getRange('A3').getValue() || 12) : 12,
    verifiedCount: rub ? Number(rub.getRange('B3').getValue() || 0) : 0,
    rubricCompletionPct: rub ? Math.round(Number(rub.getRange('E3').getValue() || 0) * 10) / 10 : 0,
    rubricXp: rub ? Math.round(Number(rub.getRange('D3').getValue() || 0)) : 0,
    skillXp: tax ? Math.round(Number(tax.getRange('G3').getValue() || 0)) : 0,
    proofScore: eng ? Math.round(Number(eng.getRange('F3').getValue() || 0) * 10) / 10 : 0,
    engineScore: eng ? Math.round(Number(eng.getRange('A3').getValue() || 0) * 10) / 10 : 0
  };
}

function auditNumRubAnd5TabParity_(numSs, hubSs) {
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

  const taxSh = numSs.getSheetByName(NUM_RUB_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_RUB_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_RUB_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_RUB_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_RUB_CFG.TABS.RUB);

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

function resolveNumRubWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumRubWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumRubWorkbook_(propKey, hints, knownId) {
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
