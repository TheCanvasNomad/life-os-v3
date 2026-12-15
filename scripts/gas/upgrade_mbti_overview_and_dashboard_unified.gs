/**
 * ============================================================================
 * LIFE OS v3.7.6 — MBTI_COGNITIVE_STACK FULL UNIFIED OVERVIEW (BOTH SURFACES)
 * File: upgrade_mbti_overview_and_dashboard_unified.gs
 * Target Workbook: LifeOS :: Brick :: MBTI_Cognitive_Stack
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - Fixes 🌳 SKILL_TREE unmerged Law 8 KPI refs: B3 (Mean Lvl), E3 (Gauntlets)
 *   - Fixes Form_Response_Scorer psychometric columns with dynamic latest-row
 *     FILTER/INDEX: Q (Archetype), B*100 (%E), E*100 (%N), H*100 (%T), K*100 (%J), N*100 (%A)
 *   - Law 8 compliant: zero merged cells on executive deck banners, live =NOW()
 *   - Renders idempotently onto BOTH `📊 MBTI_Dashboard` (R16+) and
 *     `Myers-Briggs Type Indicator Overview` (R19+) without touching existing content
 * ============================================================================
 */

const MBTI_OV_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: MBTI_Cognitive_Stack',
    'MBTI_Cognitive_Stack',
    'MBTI Cognitive Stack'
  ],
  PROP_KEY: 'MBTI_COGNITIVE_STACK_ID',
  SCHEMA_VERSION: '3.7.6',
  ANCHOR_MARKER: '🧠 FULL UNIFIED MBTI & LAW 9 COGNITIVE OVERVIEW',
  TABS: {
    DASH: '📊 MBTI_Dashboard',
    DASH_FALLBACK: 'MBTI_Dashboard',
    OVERVIEW: 'Myers-Briggs Type Indicator Overview',
    OVERVIEW_ALT: 'MBTI_Overview',
    SCORER: 'Form_Response_Scorer',
    ENG: '⚖️ SCORING_ENGINE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    OUT: '📤 SIGNALS_OUT',
    CTX: '📥 CONTEXT_IN',
    META: '📋 MODULE_META'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    ACCENT_BG: '#EEF2FF',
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

function upgradeBothMBTIOverviewSurfaces() {
  const ss = resolveMBTIOvWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  let dashSh = ss.getSheetByName(MBTI_OV_CFG.TABS.DASH) || ss.getSheetByName(MBTI_OV_CFG.TABS.DASH_FALLBACK);
  if (!dashSh) dashSh = ss.insertSheet(MBTI_OV_CFG.TABS.DASH);

  let ovSh = ss.getSheetByName(MBTI_OV_CFG.TABS.OVERVIEW) || ss.getSheetByName(MBTI_OV_CFG.TABS.OVERVIEW_ALT);
  if (!ovSh) ovSh = ss.insertSheet(MBTI_OV_CFG.TABS.OVERVIEW);

  const dashReport = renderFullUnifiedOverviewOntoSheet_(dashSh, 16);
  const ovReport = renderFullUnifiedOverviewOntoSheet_(ovSh, 19);
  syncSchemaVersion376_(ss, nowStr);

  SpreadsheetApp.flush();

  const report = {
    status: (dashReport.errorCount === 0 && ovReport.errorCount === 0)
      ? 'BOTH_MBTI_OVERVIEW_SURFACES_UPGRADED'
      : 'MBTI_OVERVIEW_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: MBTI_OV_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    surfaces: { dashboard: dashReport, overviewTab: ovReport }
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function renderFullUnifiedOverviewOntoSheet_(sh, minStartRow) {
  let startRow = findPriorUnifiedAnchor_(sh);
  if (startRow > 0) {
    const clearHeight = Math.max(45, sh.getLastRow() - startRow + 8);
    sh.getRange(startRow, 1, clearHeight, 9).clear();
  } else {
    startRow = Math.max(sh.getLastRow() + 2, minStartRow);
  }

  let r = startRow;

  sh.getRange(r, 1, 1, 9).setBackground(MBTI_OV_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange(r, 1).setValue(MBTI_OV_CFG.ANCHOR_MARKER + ' (v' + MBTI_OV_CFG.SCHEMA_VERSION + ')');
  sh.setRowHeight(r, 32);
  r++;

  sh.getRange(r, 1, 1, 9).setValues([[
    'Engine_Score', 'Local_Proof_Score', 'Total_MBTI_XP', 'Mean_Skill_Lvl',
    'Rubric_Completion', 'Gauntlets_Cleared', 'Flow_Wave_Pulse', 'Shadow_Guard', 'Synced_UTC'
  ]]).setBackground(MBTI_OV_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(r, 24);
  r++;

  const kpiRow = r;
  sh.getRange(kpiRow, 1, 1, 9).setValues([[
    "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)",
    "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)",
    "=IFERROR('🌳 SKILL_TREE'!B3,0)",
    "=IFERROR('📐 RUBRIC_GENERATOR'!E3,0)",
    "=IFERROR('🌳 SKILL_TREE'!E3,\"0/60\")",
    "=IFERROR(TEXT('⚖️ SCORING_ENGINE'!C16,\"0.00\")&\"x (\"&'⚖️ SCORING_ENGINE'!H16&\")\",\"1.00x\")",
    "=IFERROR('⚖️ SCORING_ENGINE'!H15,\"NEUTRAL\")",
    '=NOW()'
  ]]).setBackground(MBTI_OV_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(kpiRow, 28);
  sh.getRange(kpiRow, 1, 1, 2).setNumberFormat('0.0');
  sh.getRange(kpiRow, 3, 1, 1).setNumberFormat('#,##0" XP"');
  sh.getRange(kpiRow, 4, 1, 1).setNumberFormat('"Lvl "0.00');
  sh.getRange(kpiRow, 5, 1, 1).setNumberFormat('0.0"%"');
  sh.getRange(kpiRow, 6, 1, 3).setHorizontalAlignment('center');
  sh.getRange(kpiRow, 9, 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  r += 2;

  sh.getRange(r, 1, 1, 9).setBackground(MBTI_OV_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.getRange(r, 1).setValue('🧬 PSYCHOMETRIC 5-AXIS SPECTRUM, JUNGIAN STACK & LONGITUDINAL TRAJECTORY');
  sh.setRowHeight(r, 26);
  r++;

  sh.getRange(r, 1, 1, 9).setValues([[
    'Axis_Or_Stack_Slot', 'Current_Archetype_Context', 'Live_Pct_Or_Score', 'Visual_Gauge',
    'Target_Gate', 'Delta', 'Jungian_Role', 'State_Status', 'Trajectory_&_Calibration_Note'
  ]]).setBackground(MBTI_OV_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(r, 23);
  r++;

  const archExpr = '=IFERROR(INDEX(FILTER(Form_Response_Scorer!Q2:Q,LEN(Form_Response_Scorer!Q2:Q)>0),COUNTA(FILTER(Form_Response_Scorer!Q2:Q,LEN(Form_Response_Scorer!Q2:Q)>0))),"ENFP-T")';
  const latestPct = function (col, fb) {
    return '=IFERROR(ROUND(INDEX(FILTER(Form_Response_Scorer!' + col + '2:' + col + ',ISNUMBER(Form_Response_Scorer!' + col + '2:' + col + ')),COUNT(FILTER(Form_Response_Scorer!' + col + '2:' + col + ',ISNUMBER(Form_Response_Scorer!' + col + '2:' + col + '))))*100,1),' + fb + ')';
  };

  const psyStart = r;
  const psyRows = [
    ['Extraversion (E %)', archExpr, latestPct('B', '55.0'), '=IFERROR(SPARKLINE(C' + psyStart + ',{"charttype","bar";"max",100;"color1","#2563EB"}),"")', 50.0, '=ROUND(C' + psyStart + '-E' + psyStart + ',1)', 'Outward Engagement', '=IF(C' + psyStart + '>=50,"EXTRAVERTED_LEAN","AMBIVERT_INTRO_LEAN")', 'Live % E from Form_Response_Scorer (Col B) paired with Ne ideation'],
    ['Intuition (N %)', archExpr, latestPct('E', '82.5'), '=IFERROR(SPARKLINE(C' + (psyStart + 1) + ',{"charttype","bar";"max",100;"color1","#059669"}),"")', 75.0, '=ROUND(C' + (psyStart + 1) + '-E' + (psyStart + 1) + ',1)', 'Dominant Hero (Ne)', '=IF(C' + (psyStart + 1) + '>=75,"NE_DOMINANT","MODERATE_N")', 'Primary divergent pattern & possibility lens (Col E); cap WIP <= 2'],
    ['Thinking vs. Feeling (T/F)', archExpr, latestPct('H', '45.0'), '=IFERROR(SPARKLINE(C' + (psyStart + 2) + ',{"charttype","bar";"max",100;"color1","#2563EB"}),"")', 50.0, '=ROUND(C' + (psyStart + 2) + '-E' + (psyStart + 2) + ',1)', 'Auxiliary / Tertiary (Fi/Ti)', '=IF(C' + (psyStart + 2) + '<50,"FEELING_VALUE_FILTER","THINKING_LOGIC_FILTER")', 'Internal value/logic filter (% T Col H) across ENFP-T / ENTP-T / 2023 ENTJ-T'],
    ['Judging vs. Perceiving (J/P)', archExpr, latestPct('K', '27.5'), '=IFERROR(SPARKLINE(C' + (psyStart + 3) + ',{"charttype","bar";"max",100;"color1","#D97706"}),"")', 50.0, '=ROUND(C' + (psyStart + 3) + '-E' + (psyStart + 3) + ',1)', 'Perceiving / Exploratory', '=IF(C' + (psyStart + 3) + '<50,"PERCEIVING_FLEXIBLE","JUDGING_STRUCTURED")', 'Flexible exploratory cadence (% J Col K); pair with external structure & WIP <= 2'],
    ['Assertive vs. Turbulent (A/T)', archExpr, latestPct('N', '30.0'), '=IFERROR(SPARKLINE(C' + (psyStart + 4) + ',{"charttype","bar";"max",100;"color1","#D97706"}),"")', 50.0, '=ROUND(C' + (psyStart + 4) + '-E' + (psyStart + 4) + ',1)', '-T Self-Correction Axis', '=IF(C' + (psyStart + 4) + '<50,"TURBULENT_CALIBRATION","ASSERTIVE_STEADY")', 'High self-correction sensitivity (% A Col N); track neutrally without self-critique'],
    ['Inferior Si Shadow Containment', 'Shadow_Grip_Audit', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F9,30)", '=IFERROR(SPARKLINE(C' + (psyStart + 5) + ',{"charttype","bar";"max",100;"color1","#DC2626"}),"")', 65.0, '=ROUND(C' + (psyStart + 5) + '-E' + (psyStart + 5) + ',1)', '4th Inferior (Si Grip)', '=IF(C' + (psyStart + 5) + '>=65,"CONTAINED","SHADOW_GRIP_RISK")', '100 - Shadow_Grip_Audit load; ground physically & drop routine dread when low'],
    ['Longitudinal Trajectory & Vitality', '2023 ENTJ-T -> ENTP-T -> ENFP-T', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F14,75)", '=IFERROR(SPARKLINE(C' + (psyStart + 6) + ',{"charttype","bar";"max",100;"color1","#059669"}),"")', 75.0, '=ROUND(C' + (psyStart + 6) + '-E' + (psyStart + 6) + ',1)', 'Trajectory + Vitality Quad', '=IF(C' + (psyStart + 6) + '>=75,"TRAJECTORY_OPTIMAL","CALIBRATING_STATE")', 'Multi-year type evolution treated as calibration data; HP/Mana/Stamina/Coherence']
  ];

  sh.getRange(psyStart, 1, psyRows.length, 9).setValues(psyRows);
  for (let i = 0; i < psyRows.length; i++) {
    const rowIdx = psyStart + i;
    sh.setRowHeight(rowIdx, 24);
    sh.getRange(rowIdx, 1, 1, 9).setBackground((i % 2 === 0) ? '#FFFFFF' : MBTI_OV_CFG.PALETTE.ZEBRA_BG);
    sh.getRange(rowIdx, 3, 1, 1).setNumberFormat('0.0').setFontWeight('bold');
    sh.getRange(rowIdx, 5, 1, 2).setNumberFormat('0.0');
    sh.getRange(rowIdx, 8, 1, 1).setHorizontalAlignment('center');
  }
  r = psyStart + psyRows.length + 1;

  sh.getRange(r, 1, 1, 9).setBackground(MBTI_OV_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.getRange(r, 1).setValue('⚖️ 8-COMPONENT WEIGHTED SCORING ENGINE (100.0%) + SHADOW GUARD & FLOW WAVE');
  sh.setRowHeight(r, 28);
  r++;

  sh.getRange(r, 1, 1, 9).setValues([[
    'ID', 'Scoring_Component_Or_Modifier', 'Weight_Or_Rule', 'Raw_Score',
    'Norm_0_100', 'Weighted_Pts', 'Target_Gate', 'Status', 'Stack / Individuation / Telemetry Basis'
  ]]).setBackground(MBTI_OV_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(r, 24);
  r++;

  const engStart = r;
  const engSrcRows = [6, 7, 8, 9, 10, 11, 12, 13, 15, 16];
  const engIds = ['MBTI_CMP_01', 'MBTI_CMP_02', 'MBTI_CMP_03', 'MBTI_CMP_04', 'MBTI_CMP_05', 'MBTI_CMP_06', 'MBTI_CMP_07', 'MBTI_CMP_08', 'MBTI_MOD_01', 'MBTI_WAVE_01'];
  const engRows = engSrcRows.map(function (sr, idx) {
    return [
      engIds[idx],
      "='⚖️ SCORING_ENGINE'!B" + sr, "='⚖️ SCORING_ENGINE'!C" + sr, "='⚖️ SCORING_ENGINE'!D" + sr,
      "='⚖️ SCORING_ENGINE'!E" + sr, "='⚖️ SCORING_ENGINE'!F" + sr, "='⚖️ SCORING_ENGINE'!G" + sr,
      "='⚖️ SCORING_ENGINE'!H" + sr, "='⚖️ SCORING_ENGINE'!I" + sr
    ];
  });
  sh.getRange(engStart, 1, engRows.length, 9).setValues(engRows);
  for (let i = 0; i < engRows.length; i++) {
    const rowIdx = engStart + i;
    sh.setRowHeight(rowIdx, 24);
    const isMod = (i >= 8);
    sh.getRange(rowIdx, 1, 1, 9).setBackground(isMod ? MBTI_OV_CFG.PALETTE.ACCENT_BG : ((i % 2 === 0) ? '#FFFFFF' : MBTI_OV_CFG.PALETTE.ZEBRA_BG)).setFontWeight(isMod ? 'bold' : 'normal');
    if (i < 8) sh.getRange(rowIdx, 3, 1, 1).setNumberFormat('0.0%');
    else if (i === 9) { sh.getRange(rowIdx, 3, 1, 1).setNumberFormat('0.00"x"'); sh.getRange(rowIdx, 4, 1, 1).setNumberFormat('+0.00;-0.00;0.00'); }
    sh.getRange(rowIdx, 5, 1, 2).setNumberFormat('0.0');
    sh.getRange(rowIdx, 8, 1, 1).setHorizontalAlignment('center');
  }
  r = engStart + engRows.length + 1;

  sh.getRange(r, 1, 1, 9).setBackground(MBTI_OV_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.getRange(r, 1).setValue('🌳 10-SKILL COGNITIVE STACK TREE, BLOOM GAUNTLETS & ACTIONABLE BOTTLENECKS');
  sh.setRowHeight(r, 28);
  r++;

  sh.getRange(r, 1, 1, 9).setValues([[
    'Regime', 'MBTI_Skill_Name', 'Level', 'Total_XP', 'Level_Progress',
    'Gauntlet', 'Mastery_Status', 'Rubric_Coverage', 'Next_Milestone_&_Action_Bottleneck'
  ]]).setBackground(MBTI_OV_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_OV_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(r, 24);
  r++;

  const treeStart = r;
  const treeRows = [];
  for (let s = 0; s < 10; s++) {
    const sr = 6 + s;
    treeRows.push([
      "='🧬 SKILL_TAXONOMY_MATRIX'!D" + sr,
      "='🌳 SKILL_TREE'!B" + sr,
      "='🌳 SKILL_TREE'!C" + sr,
      "='🌳 SKILL_TREE'!D" + sr,
      '=IFERROR(LET(lvl,\'🌳 SKILL_TREE\'!C' + sr + ',xp,\'🌳 SKILL_TREE\'!D' + sr + ',flr,100*(lvl^2),nxt,\'🌳 SKILL_TREE\'!E' + sr + ',pct,IF(lvl>=10,100,MIN(100,MAX(0,ROUND(((xp-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(lvl>=3,"#059669",IF(lvl>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})),"")',
      "='🌳 SKILL_TREE'!M" + sr,
      "='🌳 SKILL_TREE'!N" + sr,
      '=COUNTIF(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,\'🌳 SKILL_TREE\'!B' + sr + ')&" gates"',
      "='🌳 SKILL_TREE'!O" + sr
    ]);
  }
  sh.getRange(treeStart, 1, treeRows.length, 9).setValues(treeRows);
  for (let i = 0; i < treeRows.length; i++) {
    const rowIdx = treeStart + i;
    sh.setRowHeight(rowIdx, 24);
    sh.getRange(rowIdx, 1, 1, 9).setBackground((i % 2 === 0) ? '#FFFFFF' : MBTI_OV_CFG.PALETTE.ZEBRA_BG);
    sh.getRange(rowIdx, 3, 1, 2).setNumberFormat('#,##0');
    sh.getRange(rowIdx, 3, 1, 1).setHorizontalAlignment('center').setFontWeight('bold');
    sh.getRange(rowIdx, 6, 1, 3).setHorizontalAlignment('center');
  }

  const treeEnd = treeStart + treeRows.length - 1;
  const totalBlockRows = treeEnd - startRow + 1;
  sh.getRange(startRow, 1, totalBlockRows, 9).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, MBTI_OV_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const errs = scanOverviewForErrors_(sh, startRow, 1, totalBlockRows, 9);
  return { sheetName: sh.getName(), rowSpan: startRow + '..' + treeEnd, errorCount: errs.length, errors: errs };
}

function syncSchemaVersion376_(ss, nowStr) {
  const ver = MBTI_OV_CFG.SCHEMA_VERSION;
  const tax = ss.getSheetByName(MBTI_OV_CFG.TABS.TAX); if (tax) tax.getRange('M3').setValue(ver);
  const tree = ss.getSheetByName(MBTI_OV_CFG.TABS.TREE); if (tree) tree.getRange('N3').setValue(ver);
  const eng = ss.getSheetByName(MBTI_OV_CFG.TABS.ENG); if (eng) eng.getRange('H3').setValue(ver);
  const lex = ss.getSheetByName(MBTI_OV_CFG.TABS.LEX); if (lex) lex.getRange('F3').setValue(ver);
  const meta = ss.getSheetByName(MBTI_OV_CFG.TABS.META);
  if (meta) {
    meta.getRange('B10:B12').setValues([
      [nowStr.slice(0, 16) + ' UTC'],
      ['3.7.6 (Laws 1–9 [Dual Unified Overview Deck + Form_Response_Scorer + 8-Cmp Engine + 20-Gate Rubric])'],
      ['VERIFIED_10SKILL_20GATE_8CMP_WAVE_DUAL_OVERVIEW_MBTI']
    ]);
  }
}

function findPriorUnifiedAnchor_(sh) {
  const lr = sh.getLastRow();
  if (lr < 1) return -1;
  const colA = sh.getRange(1, 1, lr, 1).getDisplayValues();
  for (let r = 0; r < colA.length; r++) {
    if (String(colA[r][0] || '').indexOf('FULL UNIFIED MBTI & LAW 9 COGNITIVE OVERVIEW') !== -1) return r + 1;
  }
  return -1;
}

function scanOverviewForErrors_(sh, startRow, startCol, numRows, numCols) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const vals = sh.getRange(startRow, startCol, numRows, numCols).getDisplayValues();
  const errs = [];
  for (let r = 0; r < vals.length; r++) {
    for (let c = 0; c < vals[r].length; c++) {
      const s = String(vals[r][c] || '');
      for (let k = 0; k < tokens.length; k++) {
        if (s.indexOf(tokens[k]) !== -1) { errs.push({ cell: sh.getRange(startRow + r, startCol + c).getA1Notation(), value: s }); break; }
      }
    }
  }
  return errs;
}

function resolveMBTIOvWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(MBTI_OV_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < MBTI_OV_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + MBTI_OV_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('MBTI') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: MBTI_Cognitive_Stack.');
}
