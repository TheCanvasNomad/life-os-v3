/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE CALCULATIONS & FULL AUDIT
 * File: upgrade_numerology_calculations_and_audit.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 *   - Hub:   LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - 13-metric staging & diagnostic layer across 4 categories (Core, Regime XP, Rubric/Gauntlet, Drift)
 *   - Fixed NUM_GAUNTLET_PCT to reference zero-merged '🌳 SKILL_TREE'!E3 (36/60 -> 60.0%)
 *   - Law 8: Zero merged cells, live =NOW() timestamp, conditional status pills (incl. CONSTRUCT_ALIGNED/WAVE_CREST)
 *   - Law 1: Preserves live IMPORTRANGE streaming on Feed_Hub!SIGNAL_BUS
 * ============================================================================
 */

const NUM_CALC_CFG = {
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
    CALC: 'CALCULATIONS',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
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

function upgradeNumerologyCalculationsAndAudit() {
  const numSs = resolveNumCalcWorkbook_(NUM_CALC_CFG.PROP_KEYS.NUM, NUM_CALC_CFG.NUM_HINTS, NUM_CALC_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumCalcWorkbook_(NUM_CALC_CFG.PROP_KEYS.HUB, NUM_CALC_CFG.HUB_HINTS, NUM_CALC_CFG.HUB_KNOWN_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const calcLog = buildExpandedNumCalculations_(numSs);

  SpreadsheetApp.flush();

  const metrics = readNumCalcMetrics_(numSs);
  const audit = auditNumCalcAnd5TabParity_(numSs, hubSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_CALCULATIONS_UPGRADED_AND_AUDITED' : 'NUM_CALC_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_CALC_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      calculations: calcLog
    },
    evaluatedMetrics: metrics,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildExpandedNumCalculations_(numSs) {
  const tabName = NUM_CALC_CFG.TABS.CALC;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  // Law 8: Full-width banner without merged cells
  sh.getRange('A1:F1')
    .setBackground(NUM_CALC_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_CALC_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('🧮 NUMEROLOGY_OS_BRICK — EXPANDED CALCULATIONS & DERIVATION LAYER (v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:F2').setValues([[
    'Metric_Key', 'Category', 'Live_Value', 'Unit_Format', 'Status_Tag', 'Formula_Basis_&_Diagnostic'
  ]]).setBackground(NUM_CALC_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_CALC_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);
  sh.setFrozenRows(2);

  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const treeRef = '\'🌳 SKILL_TREE\'';
  const engRef = '\'⚖️ SCORING_ENGINE\'';

  const rows = [
    ['NUMEROLOGY_ENGINE_SCORE', 'CORE_SUMMARY', '=IFERROR(' + engRef + '!A3,0)', 'SCORE_0_100', '=IFERROR(' + engRef + '!D3,"PROGRESSING")', '7-component weighted Numerology & Construct score + modifiers'],
    ['NUMEROLOGY_PROOF_SCORE', 'CORE_SUMMARY', '=IFERROR(' + engRef + '!F3,0)', 'SCORE_0_100', '=IF(C4>=70,"NUMEROLOGY_PROVEN",IF(C4>=45,"BUILDING_PROOF","SEEDING"))', 'Composite proof score synced across all 5 Law 9 tabs'],
    ['NUMEROLOGY_SKILL_XP_TOTAL', 'CORE_SUMMARY', '=IFERROR(' + taxRef + '!G3,0)', 'XP', '=IF(C5>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Grand total passive XP across 10 core skills + active add-ons'],
    ['NUM_FLOW_WAVE_MULT', 'CORE_SUMMARY', '=IFERROR(' + engRef + '!C15,1)', 'MULT_X', '=IFERROR(' + engRef + '!H15,"EQUILIBRIUM")', 'Harmonic wave pulse multiplier (0.94x–1.06x)'],

    ['NUM_FIXED_CORE_XP', 'REGIME_XP', '=IFERROR(' + taxRef + '!B3,0)', 'XP', 'FIXED_ANCHOR', 'Sum of FIXED_NUMEROLOGY_CORE passive XP'],
    ['NUM_EARNED_CONSTRUCT_XP', 'REGIME_XP', '=IFERROR(' + taxRef + '!D3,0)', 'XP', 'EARNED_CONSTRUCT', 'Sum of EARNED_CONSTRUCT_HARMONY passive XP'],
    ['NUM_DYNAMIC_CADENCE_XP', 'REGIME_XP', '=IFERROR(' + taxRef + '!C3,0)', 'XP', 'DYNAMIC_CADENCE', 'Sum of DYNAMIC_STATE_CADENCE passive XP'],
    ['NUM_FIXED_SHARE_PCT', 'REGIME_XP', '=IFERROR(' + taxRef + '!H3,0)', 'PCT', '=IF(C10>=0.55,"CORE_ANCHORED","HIGH_VARIABILITY")', 'Fixed Core XP as a share of Grand Total Passive XP'],

    ['NUM_RUBRIC_VERIFIED_PCT', 'RUBRIC_&_TREE', '=IFERROR(' + rubRef + '!E3/100,0)', 'PCT', '=IF(C11>=0.75,"CONSTRUCT_SOVEREIGN",IF(C11>=0.45,"CALIBRATED","PENDING"))', 'Share of verified proof gates in RUBRIC_GENERATOR'],
    ['NUM_COMBINED_POINTS', 'RUBRIC_&_TREE', '=IFERROR(' + rubRef + '!J3,0)', 'POINTS', 'XP_PLUS_RUBRIC', 'Combined Numerology points (Skill XP + Verified Rubric XP)'],
    ['NUM_GAUNTLET_PCT', 'RUBRIC_&_TREE', '=IFERROR(VALUE(LEFT(' + treeRef + '!E3,FIND("/",' + treeRef + '!E3)-1))/MAX(1,VALUE(MID(' + treeRef + '!E3,FIND("/",' + treeRef + '!E3)+1,10))),0)', 'PCT', '=IF(C13>=0.70,"GAUNTLET_STRONG",IF(C13>=0.45,"GAUNTLET_ACTIVE","SEEDING"))', 'Cleared Bloom gauntlets divided by total active core gates'],

    ['NUM_BRIDGE_GAP_PTS', 'DRIFT_WATCH', '=IFERROR(ROUND(MAX(0,65-' + taxRef + '!F10),1),0)', 'DELTA_PTS', '=IF(C14<=0,"BRIDGE_GATE_MET","PRIORITY_BRIDGE_GAP")', 'Points needed to clear Bridge |9-7|=2 gate (target 65.0)'],
    ['NUM_CONSTRUCT_NET_DRIFT', 'DRIFT_WATCH', '=IFERROR(ROUND(' + engRef + '!E14+((' + engRef + '!C15-1)*100),2),0)', 'NET_DRIFT', '=IF(C15>0,"POSITIVE_TAILWIND",IF(C15<0,"DRIFT_CAUTION","NEUTRAL"))', 'Net modifier points (NUM_MOD_01) plus wave pulse percentage shift']
  ];

  sh.getRange(3, 1, rows.length, 6).setValues(rows);

  sh.getRange('C3:C4').setNumberFormat('0.0');
  sh.getRange('C5').setNumberFormat('#,##0');
  sh.getRange('C6').setNumberFormat('0.00"x"');
  sh.getRange('C7:C9').setNumberFormat('#,##0');
  sh.getRange('C10:C11').setNumberFormat('0.0%');
  sh.getRange('C12').setNumberFormat('#,##0');
  sh.getRange('C13').setNumberFormat('0.0%');
  sh.getRange('C14').setNumberFormat('0.0');
  sh.getRange('C15').setNumberFormat('+0.00;-0.00;0.00');

  const lastRow = 2 + rows.length;
  for (let r = 3; r <= lastRow; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 6).setBackground(((r - 3) % 2 === 0) ? '#FFFFFF' : NUM_CALC_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lastRow, 6).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(2, 1, lastRow - 1, 6)
    .setBorder(true, true, true, true, true, true, NUM_CALC_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  sh.getRange(lastRow + 2, 1).setValue('Last_Synced_UTC').setFontWeight('bold');
  sh.getRange(lastRow + 2, 2).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  applyNumCalcBadges_(sh.getRange(3, 5, rows.length, 1));

  const widths = { 1: 245, 2: 155, 3: 115, 4: 120, 5: 195, 6: 410 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Built 13-row expanded ' + tabName + ' (v' + NUM_CALC_CFG.SCHEMA_VERSION + ')';
}

function readNumCalcMetrics_(numSs) {
  const calc = numSs.getSheetByName(NUM_CALC_CFG.TABS.CALC);
  const eng = numSs.getSheetByName(NUM_CALC_CFG.TABS.ENG);

  return {
    engineScore: calc ? Math.round(Number(calc.getRange('C3').getValue() || 0) * 10) / 10 : 0,
    proofScore: calc ? Math.round(Number(calc.getRange('C4').getValue() || 0) * 10) / 10 : 0,
    skillXp: calc ? Math.round(Number(calc.getRange('C5').getValue() || 0)) : 0,
    waveMult: calc ? Math.round(Number(calc.getRange('C6').getValue() || 1) * 100) / 100 : 1.0,
    fixedSharePct: calc ? Math.round(Number(calc.getRange('C10').getValue() || 0) * 1000) / 10 : 0,
    rubricVerifiedPct: calc ? Math.round(Number(calc.getRange('C11').getValue() || 0) * 1000) / 10 : 0,
    combinedPoints: calc ? Math.round(Number(calc.getRange('C12').getValue() || 0)) : 0,
    gauntletPct: calc ? Math.round(Number(calc.getRange('C13').getValue() || 0) * 1000) / 10 : 0,
    bridgeGapPts: calc ? Math.round(Number(calc.getRange('C14').getValue() || 0) * 10) / 10 : 0,
    constructNetDrift: calc ? Math.round(Number(calc.getRange('C15').getValue() || 0) * 100) / 100 : 0,
    gateStatus: eng ? String(eng.getRange('D3').getDisplayValue() || 'CONSTRUCT_ALIGNED').trim() : 'CONSTRUCT_ALIGNED',
    waveOsc: eng ? Number(eng.getRange('D15').getValue() || 0) : 0,
    wavePhase: eng ? String(eng.getRange('H15').getDisplayValue() || 'EQUILIBRIUM').trim() : 'EQUILIBRIUM'
  };
}

function auditNumCalcAnd5TabParity_(numSs, hubSs) {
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

  const taxSh = numSs.getSheetByName(NUM_CALC_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_CALC_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_CALC_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_CALC_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_CALC_CFG.TABS.RUB);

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

function applyNumCalcBadges_(range) {
  const sh = range.getSheet();
  const rules = [];
  ['NUMEROLOGY_PROVEN', 'CONSTRUCT_SOVEREIGN', 'CONSTRUCT_ALIGNED', 'CONSTRUCT_MASTERED', 'PASSIVE_XP_ACTIVE', 'CORE_ANCHORED', 'BRIDGE_GATE_MET', 'POSITIVE_TAILWIND', 'GAUNTLET_STRONG'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_CALC_CFG.PALETTE.GREEN_BG).setFontColor(NUM_CALC_CFG.PALETTE.GREEN_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['BUILDING_PROOF', 'CALIBRATED', 'PROGRESSING', 'GAUNTLET_ACTIVE', 'HIGH_VARIABILITY', 'NEUTRAL', 'WAVE_CREST', 'RISING_PULSE', 'EQUILIBRIUM'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_CALC_CFG.PALETTE.AMBER_BG).setFontColor(NUM_CALC_CFG.PALETTE.AMBER_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['PRIORITY_BRIDGE_GAP', 'DRIFT_CAUTION'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_CALC_CFG.PALETTE.RED_BG).setFontColor(NUM_CALC_CFG.PALETTE.RED_FG).setBold(true)
      .setRanges([range]).build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveNumCalcWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumCalcWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumCalcWorkbook_(propKey, hints, knownId) {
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
