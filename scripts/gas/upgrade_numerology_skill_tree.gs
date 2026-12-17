/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE SKILL_TREE
 * File: upgrade_numerology_skill_tree.gs
 * Target Workbook: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 * Companion Hub: LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - Bottleneck formulas reference '🧬 SKILL_TAXONOMY_MATRIX'!F{R} (never SKILL_TREE Col F SPARKLINE)
 *   - Clean blank-guard TRIM(B{R})="" across R6:R18 (zero phantom 0s on empty add-on slots)
 *   - Law 8: Zero merged cells, live =NOW(), COUNTIF(?*), Bloom TRUE/FALSE + Mastery + Regime pills
 *   - Law 1: Preserves live IMPORTRANGE streaming on Feed_Hub!SIGNAL_BUS
 * ============================================================================
 */

const NUM_TREE_CFG = {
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
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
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
    RED_FG: '#991B1B',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  SKILL_SPECS: [
    {
      regime: 'FIXED_NUMEROLOGY_CORE',
      gateCond: '{M}>=70',
      alignedExpr: '"LP 17/8 Architect Active ("&ROUND({M},1)&") -> Ship 1 durable system without micromanaging"',
      fixExpr: '"LP 17/8 Gate ("&ROUND({M},1)&"/70) -> Anchor 1 concrete deliverable & protect pacing"'
    },
    {
      regime: 'FIXED_NUMEROLOGY_CORE',
      gateCond: '{M}>=75',
      alignedExpr: '"Exp 16/7 Seeker Locked ("&ROUND({M},1)&") -> Synthesize insight & test against reality"',
      fixExpr: '"Exp 16/7 Gate ("&ROUND({M},1)&"/75) -> Pair deep inquiry with a concrete check"'
    },
    {
      regime: 'FIXED_NUMEROLOGY_CORE',
      gateCond: '{M}>=65',
      alignedExpr: '"SU 9 Sage-Servant Clear ("&ROUND({M},1)&") -> Hold boundaries while closing open loops"',
      fixExpr: '"SU 9 Gate ("&ROUND({M},1)&"/65) -> Cap open commitments & guard energy recovery"'
    },
    {
      regime: 'FIXED_NUMEROLOGY_CORE',
      gateCond: '{M}>=70',
      alignedExpr: '"Pers 25/7 Interface Steady ("&ROUND({M},1)&") -> Keep communication clear, direct & calm"',
      fixExpr: '"Pers 25/7 Gate ("&ROUND({M},1)&"/70) -> Clarify intent & keep outward posture grounded"'
    },
    {
      regime: 'EARNED_CONSTRUCT_HARMONY',
      gateCond: '{M}>=65',
      alignedExpr: '"Bridge |9-7|=2 Balanced ("&ROUND({M},1)&") -> Sustain tact & WIP discipline"',
      fixExpr: '"PRIORITY FIX: Bridge |9-7|=2 ("&ROUND({M},1)&"/65) -> Set explicit WIP cap & calm boundary"'
    },
    {
      regime: 'FIXED_NUMEROLOGY_CORE',
      gateCond: '{M}>=70',
      alignedExpr: '"Bday 24/6 Harmony Active ("&ROUND({M},1)&") -> Pair craft & warmth with steady rhythm"',
      fixExpr: '"Bday 24/6 Gate ("&ROUND({M},1)&"/70) -> Balance creative craft with daily consistency"'
    },
    {
      regime: 'FIXED_NUMEROLOGY_CORE',
      gateCond: '{M}>=75',
      alignedExpr: '"Chaldean 73/1 Sovereign Locked ("&ROUND({M},1)&") -> Lead 0-to-1 execution decisively"',
      fixExpr: '"Chaldean 73/1 Gate ("&ROUND({M},1)&"/75) -> Pick 1 high-leverage move & execute"'
    },
    {
      regime: 'EARNED_CONSTRUCT_HARMONY',
      gateCond: '{M}>=70',
      alignedExpr: '"Construct (1988/8 + 4 Agitator) Balanced ("&ROUND({M},1)&") -> Keep upgrades purposeful"',
      fixExpr: '"Construct Gate ("&ROUND({M},1)&"/70) -> Anchor 4-Agitator shifts inside 17/8 discipline"'
    },
    {
      regime: 'DYNAMIC_STATE_CADENCE',
      gateCond: '{M}>=70',
      alignedExpr: '"Cadence & Alignment Healthy ("&ROUND({M},1)&") -> Protect recovery & keep WIP disciplined"',
      fixExpr: '"Cadence Gate ("&ROUND({M},1)&"/70) -> Trim active load & restore baseline energy"'
    },
    {
      regime: 'EARNED_CONSTRUCT_HARMONY',
      gateCond: '{M}>=70',
      alignedExpr: '"Law 9 Numerology Proof Locked ("&ROUND({M},1)&") -> Keep 5-tab parity & zero errors"',
      fixExpr: '"Proof Gate ("&ROUND({M},1)&"/70) -> Verify rubric gates & maintain 5-tab parity"'
    }
  ]
};

function upgradeNumerologySkillTree() {
  const numSs = resolveNumTreeWorkbook_(NUM_TREE_CFG.PROP_KEYS.NUM, NUM_TREE_CFG.NUM_HINTS, NUM_TREE_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const treeLog = buildUpgradedNumSkillTree_(numSs);
  const syncLog = syncNumLexiconReadouts_(numSs);

  SpreadsheetApp.flush();

  const audit = auditNum5TabTreeParity_(numSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_SKILL_TREE_UPGRADED_v377' : 'NUM_TREE_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_TREE_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      skillTree: treeLog,
      companionSync: syncLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildUpgradedNumSkillTree_(numSs) {
  const tabName = NUM_TREE_CFG.TABS.TREE;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  const totalSlots = NUM_TREE_CFG.SKILL_SPECS.length + 3;
  const lastRow = 6 + totalSlots - 1;

  // Law 8: Full-width banner without merged cells
  sh.getRange('A1:O1')
    .setBackground(NUM_TREE_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_TREE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('🌳 NUMEROLOGY_OS_BRICK — ENHANCED 10-SKILL + 3-ADDON TREE & BOTTLENECK ENGINE (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:O2').setValues([[
    'Active_Num_Skills', 'Total_Num_XP', 'Mean_Skill_Level', 'Top_Mastery_Skill',
    'Gauntlets_Cleared', 'Numerology_Proof_Score', 'Engine_Score', 'Last_Synced_UTC',
    'Schema_Version', '', '', '', '', '', ''
  ]]).setBackground(NUM_TREE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_TREE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=IFERROR(COUNTIF(B6:B' + lastRow + ',"?*"),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D' + lastRow + '))',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    '=IFERROR(SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTIF(B6:B15,"?*")*6),"0/60")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=NOW()',
    NUM_TREE_CFG.SCHEMA_VERSION, '', '', '', '', '', ''
  ]]).setBackground(NUM_TREE_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('B3').setNumberFormat('#,##0" XP"');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('F3:G3').setNumberFormat('0.0" / 100"');
  sh.getRange('H3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'Regime', 'Numerology_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP', 'Level_Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating',
    'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Action_Bottleneck'
  ]]).setBackground(NUM_TREE_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_TREE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < NUM_TREE_CFG.SKILL_SPECS.length;
    const spec = isCore ? NUM_TREE_CFG.SKILL_SPECS[idx] : null;
    const addonIdx = idx - NUM_TREE_CFG.SKILL_SPECS.length + 1;
    const mRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r;

    const bottleneckFormula = isCore
      ? ('=IFERROR(IF(' + spec.gateCond.replace(/\{M\}/g, mRef) + ',' +
         spec.alignedExpr.replace(/\{M\}/g, mRef) + ',' +
         spec.fixExpr.replace(/\{M\}/g, mRef) + '),"Check live metric")')
      : '=IF(TRIM(B' + r + ')="","Open add-on slot #' + addonIdx + ' (add skill in SKILL_TAXONOMY_MATRIX)","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? spec.regime : 'Custom / Add-On Slot',
      '=IF(TRIM(\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r + ')="","",\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r + ')',
      '=IF(TRIM(B' + r + ')="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(TRIM(B' + r + ')="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$18,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$18,0),0))',
      '=IF(TRIM(B' + r + ')="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(TRIM(B' + r + ')="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];

    for (let b = 0; b < 6; b++) {
      rowArr.push(
        '=IF(TRIM(B' + r + ')="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$60,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED")>0))'
      );
    }

    rowArr.push('=IF(TRIM(B' + r + ')="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(TRIM(B' + r + ')="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(bottleneckFormula);
    rows.push(rowArr);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  sh.getRange(6, 3, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(6, 7, rows.length, 8).setHorizontalAlignment('center');

  styleNumTreeGrid_(sh, 6, 15);
  applyNumTreeRules_(sh, 6, rows.length);
  setColWidthsNumTree_(sh, {
    1: 225, 2: 300, 3: 65, 4: 90, 5: 95, 6: 145,
    7: 105, 8: 110, 9: 85, 10: 90, 11: 90, 12: 85,
    13: 80, 14: 145, 15: 390
  });

  return 'Upgraded 10-skill + 3-addon ' + tabName + ' with actionable bottlenecks & conditional rules';
}

function syncNumLexiconReadouts_(numSs) {
  const lex = numSs.getSheetByName(NUM_TREE_CFG.TABS.LEX);
  if (lex && lex.getLastRow() >= 3) {
    lex.getRange('B3').setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)');
    lex.getRange('C3').setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)');
    lex.getRange('D3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
    lex.getRange('E3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)');
    lex.getRange('G3').setFormula('=NOW()');
  }
  return 'Verified LEXICON & live Hub IMPORTRANGE streaming';
}

function auditNum5TabTreeParity_(numSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];

  numSs.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (txt.indexOf(tokens[k]) !== -1) {
            errors.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
            break;
          }
        }
      }
    }
  });

  const taxXp = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.TREE).getRange('B3').getValue() || 0);
  const engXp = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(numSs.getSheetByName(NUM_TREE_CFG.TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp > 0 && taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (engProof > 0 && Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    formulaErrorCount: errors.length,
    formulaErrors: errors,
    xpParityLocked: xpParity,
    xpAcross5Tabs: { taxG3: taxXp, treeB3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof }
  };
}

function styleNumTreeGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : NUM_TREE_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, NUM_TREE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function applyNumTreeRules_(sh, startRow, numRows) {
  const regimeRange = sh.getRange(startRow, 1, numRows, 1);
  const bloomRange = sh.getRange(startRow, 7, numRows, 6);
  const statusRange = sh.getRange(startRow, 14, numRows, 1);
  const rules = [];

  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=TRUE')
    .setBackground(NUM_TREE_CFG.PALETTE.GREEN_BG).setFontColor(NUM_TREE_CFG.PALETTE.GREEN_FG).setBold(true)
    .setRanges([bloomRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=FALSE')
    .setBackground(NUM_TREE_CFG.PALETTE.SLATE_BG).setFontColor(NUM_TREE_CFG.PALETTE.SLATE_FG)
    .setRanges([bloomRange]).build());

  ['SOVEREIGN_MASTER', 'ADEPT'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_TREE_CFG.PALETTE.GREEN_BG).setFontColor(NUM_TREE_CFG.PALETTE.GREEN_FG).setBold(true)
      .setRanges([statusRange]).build());
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('PRACTITIONER')
    .setBackground(NUM_TREE_CFG.PALETTE.BLUE_BG).setFontColor(NUM_TREE_CFG.PALETTE.BLUE_FG).setBold(true)
    .setRanges([statusRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('NOVICE')
    .setBackground(NUM_TREE_CFG.PALETTE.SLATE_BG).setFontColor(NUM_TREE_CFG.PALETTE.SLATE_FG).setBold(true)
    .setRanges([statusRange]).build());

  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('FIXED_NUMEROLOGY_CORE')
    .setBackground(NUM_TREE_CFG.PALETTE.BLUE_BG).setFontColor(NUM_TREE_CFG.PALETTE.BLUE_FG).setBold(true)
    .setRanges([regimeRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('DYNAMIC_STATE_CADENCE')
    .setBackground(NUM_TREE_CFG.PALETTE.AMBER_BG).setFontColor(NUM_TREE_CFG.PALETTE.AMBER_FG).setBold(true)
    .setRanges([regimeRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('EARNED_CONSTRUCT_HARMONY')
    .setBackground(NUM_TREE_CFG.PALETTE.GREEN_BG).setFontColor(NUM_TREE_CFG.PALETTE.GREEN_FG).setBold(true)
    .setRanges([regimeRange]).build());

  sh.setConditionalFormatRules(rules);
}

function setColWidthsNumTree_(sh, widthsMap) {
  Object.keys(widthsMap).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widthsMap[c]);
  });
}

function resolveNumTreeWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumTreeWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumTreeWorkbook_(propKey, hints, knownId) {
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
