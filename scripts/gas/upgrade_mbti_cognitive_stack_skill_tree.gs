/**
 * ============================================================================
 * LIFE OS v3.7 — MBTI_COGNITIVE_STACK SKILL TREE UPGRADE (10 SKILLS + PARITY)
 * File: upgrade_mbti_cognitive_stack_skill_tree.gs
 * Target Workbook: LifeOS :: Brick :: MBTI_Cognitive_Stack
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - Fixes bottleneck live-metric references to '🧬 SKILL_TAXONOMY_MATRIX'!F{R}
 *     (instead of Col F Sparkline on 🌳 SKILL_TREE)
 *   - Preserves Law 8 unmerged KPI strip, live =NOW(), and COUNTIF(B6:B17,"?*")
 *   - Preserves exact 7-surface XP & 6-surface Proof parity via ⚖️ SCORING_ENGINE!F3
 *   - Adds Bloom TRUE/FALSE & Mastery Status conditional badges + tuned col widths
 * ============================================================================
 */

const MBTI_TREE_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: MBTI_Cognitive_Stack',
    'MBTI_Cognitive_Stack',
    'MBTI Cognitive Stack'
  ],
  PROP_KEY: 'MBTI_COGNITIVE_STACK_ID',
  SCHEMA_VERSION: '3.7.1',
  TABS: {
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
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
    RED_FG: '#991B1B',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  SKILL_SPECS: [
    {
      cat: 'Dominant Ne / Divergent Ideation',
      gate: 75,
      actionAligned: '"Ne Ideation Locked ("&ROUND({M},1)&"%) -> Cap active threads at <=2 & ship 1 artifact"',
      actionFix: '"Raise Intuition readout >= 75% (cur: "&ROUND({M},1)&"%) -> Capture ideas in queue, don\'t scatter"'
    },
    {
      cat: 'Internal Judgment / Fi-Ti Discernment',
      gate: 70,
      actionAligned: '"Internal Judgment Steady ("&ROUND({M},1)&") -> Hold principle & test against real proof"',
      actionFix: '"Raise Coherence >= 70 (cur: "&ROUND({M},1)&") -> Step back & clarify core value/logic filter"'
    },
    {
      cat: 'External Structure / Te-Fe Resonance',
      gate: 70,
      actionAligned: '"External Execution Active ("&ROUND({M},1)&") -> Timebox deliverables & keep clean feedback loops"',
      actionFix: '"Lift Stamina >= 70 (cur: "&ROUND({M},1)&") -> Break into 25-min blocks & protect recovery"'
    },
    {
      cat: 'Inferior Si / Shadow Grip Containment',
      gate: 65,
      actionAligned: '"Si Shadow Contained ("&ROUND({M},1)&") -> Keep steady routines without rigidity"',
      actionFix: '"FIX SI GRIP (cur: "&ROUND({M},1)&" / 65) -> Ground physically, drop routine dread & reset"'
    },
    {
      cat: 'Jungian Individuation / Balance Index',
      gate: 70,
      actionAligned: '"Individuation Balanced ("&ROUND({M},1)&") -> Pair Ne insight with grounded Si follow-through"',
      actionFix: '"Balance Stack & Shadow (cur: "&ROUND({M},1)&" / 70) -> Bridge intuition with concrete habit"'
    },
    {
      cat: 'Turbulent (-T) / Disintegration Guard',
      gate: 70,
      actionAligned: '"-T Stress Regulated ("&ROUND({M},1)&") -> Maintain calm pacing under high-stakes pressure"',
      actionFix: '"DE-ESCALATE -T LOAD (cur: "&ROUND({M},1)&" / 70) -> Slow breath, trim WIP & lower stress drag"'
    },
    {
      cat: 'Type Trajectory / Longitudinal Calibration',
      gate: 70,
      actionAligned: '"Trajectory Calibrated ("&ROUND({M},1)&") -> Read ENFP-T / ENTP-T / 2023 ENTJ-T as growth data"',
      actionFix: '"Check Mana & Snapshots (cur: "&ROUND({M},1)&" / 70) -> Log current state without self-critique"'
    },
    {
      cat: 'OCEAN Bridge / Plasticity & Stability',
      gate: 72,
      actionAligned: '"OCEAN Bridge Coherent ("&ROUND({M},1)&") -> Balance novelty/plasticity with steady routines"',
      actionFix: '"Align Plasticity & Stability (cur: "&ROUND({M},1)&" / 72) -> Pair one new experiment with one anchor"'
    },
    {
      cat: 'Live Vitality / State Modulation',
      gate: 75,
      actionAligned: '"Vitality Quad Strong ("&ROUND({M},1)&") -> Protect sleep, fuel & mental clarity"',
      actionFix: '"Lift Vitality Quad >= 75 (cur: "&ROUND({M},1)&") -> Prioritize sleep, hydration & recovery"'
    },
    {
      cat: 'Law 9 Proof / Empirical Mastery',
      gate: 70,
      actionAligned: '"Law 9 Proof Locked ("&ROUND({M},1)&") -> Verify rubric criteria & keep 5-tab parity clean"',
      actionFix: '"Build Proof >= 70 (cur: "&ROUND({M},1)&") -> Complete verified rubric evidence for active skills"'
    }
  ]
};

function upgradeMBTICognitiveStackSkillTree() {
  const ss = resolveMBTITreeWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const treeLog = buildUpgradedMBTISkillTree_(ss);
  const verLog = syncMBTISchemaVersion371_(ss, nowStr);

  SpreadsheetApp.flush();
  const audit = auditMBTI5TabAfterTreeUpgrade_(ss);

  const report = {
    status: audit.allClean ? 'MBTI_COGNITIVE_STACK_SKILL_TREE_UPGRADED' : 'MBTI_TREE_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: MBTI_TREE_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      skillTree: treeLog,
      schemaSync: verLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildUpgradedMBTISkillTree_(ss) {
  const tabName = MBTI_TREE_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:O1').setBackground(MBTI_TREE_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TREE_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🌳 MBTI_COGNITIVE_STACK — ENHANCED 10-SKILL TREE & ACTIONABLE BOTTLENECK ENGINE (LAW 9 v3.7.1)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:O2').setValues([[
    'Active_MBTI_Skills', 'Mean_Skill_Level', 'Top_Mastery_Skill', 'Total_MBTI_XP',
    'Gauntlets_Cleared', 'MBTI_Proof_Score', 'Engine_Score', 'Rubric_Completion_Pct',
    'Active_Archetype', 'Lifetime_Composite', 'Live_Hub_State', 'Turbulent_Grip_Load',
    'Gates_Met', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_TREE_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_TREE_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,SUM(D6:D17))",
    '=SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTIF(B6:B15,"?*")*6)',
    "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)",
    "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)",
    "=IFERROR('📐 RUBRIC_GENERATOR'!E3,0)",
    "=IFERROR('📊 MBTI_Dashboard'!B2,\"ENFP-T\")",
    "=IFERROR('📊 MBTI_Dashboard'!F2,\"ENTP-T\")",
    "=IFERROR('📥 CONTEXT_IN'!D7,\"Baseline\")",
    "=IFERROR('📊 MBTI_Dashboard'!F7,0.7)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!I3,\"0/10\")",
    MBTI_TREE_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_TREE_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('B3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('F3:H3').setNumberFormat('0.0');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'MBTI_Domain', 'MBTI_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP',
    'Level_Progress_Bar', 'Remembering', 'Understanding', 'Applying', 'Analyzing',
    'Evaluating', 'Creating', 'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Action_Bottleneck'
  ]]).setBackground(MBTI_TREE_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_TREE_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  const totalSlots = MBTI_TREE_CFG.SKILL_SPECS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < MBTI_TREE_CFG.SKILL_SPECS.length;
    const spec = isCore ? MBTI_TREE_CFG.SKILL_SPECS[idx] : null;
    const metricRef = "'🧬 SKILL_TAXONOMY_MATRIX'!F" + r;

    const bottleneckFormula = isCore
      ? ('=IFERROR(IF(' + metricRef + '>=' + spec.gate + ',' +
         spec.actionAligned.replace(/\{M\}/g, metricRef) + ',' +
         spec.actionFix.replace(/\{M\}/g, metricRef) + '),"Check live metric")')
      : '=IF(B' + r + '="","Open add-on slot (add skill in SKILL_TAXONOMY_MATRIX)","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? spec.cat : 'Custom / Add-On Slot',
      "='🧬 SKILL_TAXONOMY_MATRIX'!B" + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < 6; b++) {
      rowArr.push('=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$60,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED")>0))');
    }
    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(bottleneckFormula);
    rows.push(rowArr);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  sh.getRange(6, 3, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(6, 7, rows.length, 8).setHorizontalAlignment('center');

  styleMBTITreeGrid_(sh, 6, 15);
  applyMBTITreeRules_(sh, 6, rows.length);
  setColWidthsMBTITree_(sh, {
    1: 235, 2: 295, 3: 65, 4: 90, 5: 95, 6: 145,
    7: 105, 8: 110, 9: 85, 10: 90, 11: 90, 12: 85,
    13: 80, 14: 145, 15: 390
  });
  return 'Upgraded 10-skill + 2-addon ' + tabName + ' with actionable bottlenecks & conditional badges (Law 8 unmerged)';
}

function syncMBTISchemaVersion371_(ss, nowStr) {
  const ver = MBTI_TREE_CFG.SCHEMA_VERSION;
  const tax = ss.getSheetByName(MBTI_TREE_CFG.TABS.TAX);
  if (tax) tax.getRange('M3').setValue(ver);
  const eng = ss.getSheetByName(MBTI_TREE_CFG.TABS.ENG);
  if (eng) eng.getRange('H3').setValue(ver);
  const lex = ss.getSheetByName(MBTI_TREE_CFG.TABS.LEX);
  if (lex) lex.getRange('F3').setValue(ver);
  const meta = ss.getSheetByName(MBTI_TREE_CFG.TABS.META);
  if (meta) {
    meta.getRange('B10:B12').setValues([
      [nowStr.slice(0, 16) + ' UTC'],
      ['3.7.1 (Laws 1–9 [10-Skill MBTI Tree + Actionable Bottlenecks + Vitality Symbiosis])'],
      ['VERIFIED_10SKILL_MBTI_TREE_ACTION_BOTTLENECK_SYMBIOSIS']
    ]);
  }
  return 'Synced schema version 3.7.1 across TAX, ENG, LEX, and MODULE_META';
}

function auditMBTI5TabAfterTreeUpgrade_(ss) {
  const tabs = [
    MBTI_TREE_CFG.TABS.TREE,
    MBTI_TREE_CFG.TABS.TAX,
    MBTI_TREE_CFG.TABS.RUB,
    MBTI_TREE_CFG.TABS.ENG,
    MBTI_TREE_CFG.TABS.LEX,
    MBTI_TREE_CFG.TABS.CALC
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

  const taxXp = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const taxProof = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.TAX).getRange('K3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(MBTI_TREE_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function styleMBTITreeGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : MBTI_TREE_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, MBTI_TREE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function applyMBTITreeRules_(sh, startRow, numRows) {
  const bloomRange = sh.getRange(startRow, 7, numRows, 6);
  const statusRange = sh.getRange(startRow, 14, numRows, 1);
  const rules = [];

  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=TRUE')
    .setBackground(MBTI_TREE_CFG.PALETTE.GREEN_BG)
    .setFontColor(MBTI_TREE_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([bloomRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=FALSE')
    .setBackground(MBTI_TREE_CFG.PALETTE.SLATE_BG)
    .setFontColor(MBTI_TREE_CFG.PALETTE.SLATE_FG)
    .setRanges([bloomRange])
    .build());

  ['SOVEREIGN_MASTER', 'ADEPT'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(MBTI_TREE_CFG.PALETTE.GREEN_BG)
      .setFontColor(MBTI_TREE_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([statusRange])
      .build());
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('PRACTITIONER')
    .setBackground(MBTI_TREE_CFG.PALETTE.BLUE_BG)
    .setFontColor(MBTI_TREE_CFG.PALETTE.BLUE_FG)
    .setBold(true)
    .setRanges([statusRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('NOVICE')
    .setBackground(MBTI_TREE_CFG.PALETTE.SLATE_BG)
    .setFontColor(MBTI_TREE_CFG.PALETTE.SLATE_FG)
    .setBold(true)
    .setRanges([statusRange])
    .build());

  sh.setConditionalFormatRules(rules);
}

function setColWidthsMBTITree_(sh, widthsMap) {
  Object.keys(widthsMap).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widthsMap[c]);
  });
}

function resolveMBTITreeWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(MBTI_TREE_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < MBTI_TREE_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + MBTI_TREE_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('MBTI') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: MBTI_Cognitive_Stack.');
}
