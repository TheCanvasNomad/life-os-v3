/**
 * ============================================================================
 * LIFE OS v3.7.0 — ZODIAC_OS FULL 5-TAB SYMBIOTIC SCORING SYSTEM -> ZODIAC_HUD
 * File: scripts/gas/upgrade_zodiac_hud_full_5tab_scoring_system.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.6.3 -> v3.7.0):
 *  - Aligns flush with live ♈ ZODIAC_HUD geometry (Col A blank margin;
 *    Section 9 rendered cleanly in B50:J82 below Section 8 Ephemeris R39:R48)
 *  - Zero merged cells (Law 8 compliant full-row styled banners across B:J)
 *  - Fixed all Law 8 unmerged SKILL_TREE coordinates:
 *      Mean_Skill_Level = TREE!C3, Total_Zodiac_XP = TREE!D3,
 *      Gauntlets_Cleared = TREE!E3, Zodiac_Proof_Score = TREE!F3
 *  - Includes all 10 SCORING_ENGINE rows in Block 3 (7 components 100.0% +
 *    ZOD_MOD_01 + ZOD_WAVE_01 + ZOD_RADAR_SYNC Meeus JD guard)
 *  - Uses live =NOW(), 5-tab XP/Proof PARITY_LOCKED checks, and bumps
 *    Schema_Version to 3.7.0 across TAX, TREE, ENG, LEX & MODULE_META.
 * ============================================================================
 */

const ZOD_HUD_FULL_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.7.0',
  ANCHOR_MARKER: '⚖️ 9. LAW 9 FULL 5-TAB SCORING & PROGRESSION SYSTEM',
  START_COL: 2, // Column B (Col A is the ZODIAC_HUD blank margin)
  NUM_COLS: 9,  // Columns B..J
  TABS: {
    HUD: '♈ ZODIAC_HUD',
    ENG: '⚖️ SCORING_ENGINE',
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    META: 'MODULE_META'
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

function upgradeZodiacHUDWithFullScoringSystem() {
  const ss = resolveZodHudFullWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const required = [
    ZOD_HUD_FULL_CFG.TABS.ENG,
    ZOD_HUD_FULL_CFG.TABS.TREE,
    ZOD_HUD_FULL_CFG.TABS.TAX,
    ZOD_HUD_FULL_CFG.TABS.RUB,
    ZOD_HUD_FULL_CFG.TABS.LEX
  ];
  required.forEach(function (t) {
    if (!ss.getSheetByName(t)) throw new Error('Missing required 5-tab sheet: ' + t);
  });

  let hud = ss.getSheetByName(ZOD_HUD_FULL_CFG.TABS.HUD);
  if (!hud) {
    hud = ss.insertSheet(ZOD_HUD_FULL_CFG.TABS.HUD);
  }

  const sc = ZOD_HUD_FULL_CFG.START_COL;
  const nc = ZOD_HUD_FULL_CFG.NUM_COLS;

  let startRow = findPriorHudAnchorRow_(hud);
  if (startRow > 0) {
    const clearRows = Math.max(40, hud.getLastRow() - startRow + 5);
    hud.getRange(startRow, sc, clearRows, nc).clear();
  } else {
    startRow = Math.max(hud.getLastRow() + 2, 50);
  }

  let r = startRow;

  // BLOCK 1: MASTER 5-TAB SCORING SYSTEM COMMAND STRIP (Law 8 unmerged banner)
  styleUnmergedBanner_(hud, r, sc, nc, ZOD_HUD_FULL_CFG.ANCHOR_MARKER + ' (v' + ZOD_HUD_FULL_CFG.SCHEMA_VERSION + ')', 'LAW 9 LIVE', ZOD_HUD_FULL_CFG.PALETTE.HEADER_BG, ZOD_HUD_FULL_CFG.PALETTE.HEADER_FG, 32);
  r++;

  hud.getRange(r, sc, 1, nc).setValues([[
    'Engine_Score', 'Local_Proof_Score', 'Total_Zodiac_XP', 'Mean_Skill_Lvl',
    'Rubric_Completion', 'Gauntlets_Cleared', 'Sky_Wave_Pulse', 'Coherence_Guard', 'Synced_UTC'
  ]]).setBackground(ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  hud.setRowHeight(r, 24);
  r++;

  const kpiRow = r;
  hud.getRange(kpiRow, sc, 1, nc).setValues([[
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    '=IFERROR(\'🌳 SKILL_TREE\'!E3,"0/60")',
    '=IFERROR(TEXT(\'⚖️ SCORING_ENGINE\'!C15,"0.00")&"x ("&\'⚖️ SCORING_ENGINE\'!H15&")","1.00x")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!H14,"NEUTRAL")',
    '=NOW()'
  ]]).setBackground(ZOD_HUD_FULL_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  hud.setRowHeight(kpiRow, 28);
  hud.getRange(kpiRow, sc, 1, 2).setNumberFormat('0.0');
  hud.getRange(kpiRow, sc + 2, 1, 1).setNumberFormat('#,##0" XP"');
  hud.getRange(kpiRow, sc + 3, 1, 1).setNumberFormat('"Lvl "0.00');
  hud.getRange(kpiRow, sc + 4, 1, 1).setNumberFormat('0.0"%"');
  hud.getRange(kpiRow, sc + 5, 1, 3).setHorizontalAlignment('center');
  hud.getRange(kpiRow, sc + 8, 1, 1).setNumberFormat('yyyy-mm-dd hh:mm').setHorizontalAlignment('center');
  r += 2;

  // BLOCK 2: REGIME ATTRIBUTION & 5-TAB SYMBIOSIS HEALTH STRIP
  styleUnmergedBanner_(hud, r, sc, nc, '🧬 REGIME XP SPLIT, LAYER-0 REGISTRIES & 5-TAB PARITY HEALTH', 'ZERO-PII', ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_BG, ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_FG, 26);
  r++;

  hud.getRange(r, sc, 1, nc).setValues([[
    'Fixed_Natal_XP', 'Dynamic_Transit_XP', 'Earned_Exec_XP', 'Verified_Rubric_XP',
    'Fixed_Share_Pct', 'Lexicon_Entries', 'Gate_Status', 'XP_Parity_Check', 'Proof_Parity_Check'
  ]]).setBackground(ZOD_HUD_FULL_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  hud.setRowHeight(r, 23);
  r++;

  const regRow = r;
  hud.getRange(regRow, sc, 1, nc).setValues([[
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!H3,0)',
    '=IFERROR(\'📖 LEXICON\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")',
    '=IF(AND(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3=\'🌳 SKILL_TREE\'!D3,\'🧬 SKILL_TAXONOMY_MATRIX\'!G3=\'⚖️ SCORING_ENGINE\'!E3,\'🧬 SKILL_TAXONOMY_MATRIX\'!G3=\'📖 LEXICON\'!B3,\'🧬 SKILL_TAXONOMY_MATRIX\'!G3=\'📐 RUBRIC_GENERATOR\'!I3),"PARITY_LOCKED","DRIFT")',
    '=IF(AND(ABS(\'⚖️ SCORING_ENGINE\'!F3-\'🌳 SKILL_TREE\'!F3)<0.05,ABS(\'⚖️ SCORING_ENGINE\'!F3-\'🧬 SKILL_TAXONOMY_MATRIX\'!L3)<0.05,ABS(\'⚖️ SCORING_ENGINE\'!F3-\'📖 LEXICON\'!D3)<0.05),"PARITY_LOCKED","DRIFT")'
  ]]).setFontWeight('bold');
  hud.setRowHeight(regRow, 25);
  hud.getRange(regRow, sc, 1, 4).setNumberFormat('#,##0');
  hud.getRange(regRow, sc + 4, 1, 1).setNumberFormat('0.0%');
  hud.getRange(regRow, sc + 5, 1, 1).setNumberFormat('#,##0');
  hud.getRange(regRow, sc + 6, 1, 3).setHorizontalAlignment('center');
  r += 2;

  // BLOCK 3: 7-COMPONENT WEIGHTED SCORING ENGINE + COHERENCE GUARD + SKY WAVE + RADAR GUARD
  styleUnmergedBanner_(hud, r, sc, nc, '⚖️ 7-COMPONENT WEIGHTED SCORING ENGINE (100.0%) + COHERENCE GUARD, SKY WAVE & RADAR SYNC', '100.0% WT', ZOD_HUD_FULL_CFG.PALETTE.HEADER_BG, ZOD_HUD_FULL_CFG.PALETTE.HEADER_FG, 28);
  r++;

  hud.getRange(r, sc, 1, nc).setValues([[
    'ID', 'Scoring_Component_Or_Modifier', 'Weight_Or_Rule', 'Raw_Score',
    'Norm_0_100', 'Weighted_Pts', 'Target_Gate', 'Status', 'Layer_0_&_Telemetry_Basis'
  ]]).setBackground(ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  hud.setRowHeight(r, 24);
  r++;

  const engStart = r;
  const engRowMap = [6, 7, 8, 9, 10, 11, 12, 14, 15, 16];
  const engIds = ['ZOD_CMP_01', 'ZOD_CMP_02', 'ZOD_CMP_03', 'ZOD_CMP_04', 'ZOD_CMP_05A', 'ZOD_CMP_05B', 'ZOD_CMP_06', 'ZOD_MOD_01', 'ZOD_WAVE_01', 'ZOD_RADAR_SYNC'];
  const engRows = engRowMap.map(function (srcR, idx) {
    return [
      engIds[idx],
      '=\'⚖️ SCORING_ENGINE\'!B' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!C' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!D' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!E' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!F' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!G' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!H' + srcR,
      '=\'⚖️ SCORING_ENGINE\'!I' + srcR
    ];
  });

  hud.getRange(engStart, sc, engRows.length, nc).setValues(engRows);
  for (let i = 0; i < engRows.length; i++) {
    const rowIdx = engStart + i;
    hud.setRowHeight(rowIdx, 24);
    const isMod = (i >= 7);
    hud.getRange(rowIdx, sc, 1, nc)
      .setBackground(isMod ? ZOD_HUD_FULL_CFG.PALETTE.ACCENT_BG : ((i % 2 === 0) ? '#FFFFFF' : ZOD_HUD_FULL_CFG.PALETTE.ZEBRA_BG))
      .setFontWeight(isMod ? 'bold' : 'normal');
    if (i < 7) {
      hud.getRange(rowIdx, sc + 2, 1, 1).setNumberFormat('0.0%');
    } else if (i === 8) {
      hud.getRange(rowIdx, sc + 2, 1, 1).setNumberFormat('0.00"x"');
      hud.getRange(rowIdx, sc + 3, 1, 1).setNumberFormat('+0.00;-0.00;0.00');
    }
    hud.getRange(rowIdx, sc + 4, 1, 2).setNumberFormat('0.0');
    hud.getRange(rowIdx, sc + 7, 1, 1).setHorizontalAlignment('center');
  }
  const engEnd = engStart + engRows.length - 1;
  r = engEnd + 2;

  // BLOCK 4: 10-SKILL RPG TREE, BLOOM GAUNTLET & VERIFIED RUBRIC STATUS
  styleUnmergedBanner_(hud, r, sc, nc, '🌳 10-SKILL RPG TREE, BLOOM GAUNTLETS & VERIFIED RUBRIC STATUS', '10 SKILLS', ZOD_HUD_FULL_CFG.PALETTE.HEADER_BG, ZOD_HUD_FULL_CFG.PALETTE.HEADER_FG, 28);
  r++;

  hud.getRange(r, sc, 1, nc).setValues([[
    'Regime', 'Zodiac_Skill_Name', 'Level', 'Total_XP', 'Level_Progress',
    'Gauntlet', 'Mastery_Status', 'Rubric_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_HUD_FULL_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  hud.setRowHeight(r, 24);
  r++;

  const treeStart = r;
  const skillHudRows = [];
  for (let s = 0; s < 10; s++) {
    const srcRow = 6 + s;
    skillHudRows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!D' + srcRow,
      '=\'🌳 SKILL_TREE\'!B' + srcRow,
      '=\'🌳 SKILL_TREE\'!C' + srcRow,
      '=\'🌳 SKILL_TREE\'!D' + srcRow,
      '=IFERROR(LET(lvl,\'🌳 SKILL_TREE\'!C' + srcRow + ',xp,\'🌳 SKILL_TREE\'!D' + srcRow + ',flr,100*(lvl^2),nxt,\'🌳 SKILL_TREE\'!E' + srcRow + ',pct,IF(lvl>=10,100,MIN(100,MAX(0,ROUND(((xp-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(lvl>=3,"#059669",IF(lvl>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})),"")',
      '=\'🌳 SKILL_TREE\'!M' + srcRow,
      '=\'🌳 SKILL_TREE\'!N' + srcRow,
      '=\'📐 RUBRIC_GENERATOR\'!I' + srcRow,
      '=\'🌳 SKILL_TREE\'!O' + srcRow
    ]);
  }

  hud.getRange(treeStart, sc, skillHudRows.length, nc).setValues(skillHudRows);
  for (let i = 0; i < skillHudRows.length; i++) {
    const rowIdx = treeStart + i;
    hud.setRowHeight(rowIdx, 24);
    hud.getRange(rowIdx, sc, 1, nc).setBackground((i % 2 === 0) ? '#FFFFFF' : ZOD_HUD_FULL_CFG.PALETTE.ZEBRA_BG);
    hud.getRange(rowIdx, sc + 2, 1, 2).setNumberFormat('#,##0');
    hud.getRange(rowIdx, sc + 2, 1, 1).setHorizontalAlignment('center').setFontWeight('bold');
    hud.getRange(rowIdx, sc + 5, 1, 3).setHorizontalAlignment('center');
  }
  const treeEnd = treeStart + skillHudRows.length - 1;

  const totalBlockRows = treeEnd - startRow + 1;
  hud.getRange(startRow, sc, totalBlockRows, nc)
    .setFontFamily('Inter')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, ZOD_HUD_FULL_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  bumpZodiacSchemaTo370_(ss, nowStr);
  SpreadsheetApp.flush();

  const hudErrors = scanRangeForErrors_(hud, startRow, sc, totalBlockRows, nc);

  const report = {
    status: hudErrors.length === 0 ? 'ZODIAC_HUD_FULL_5TAB_SCORING_SYSTEM_LOCKED' : 'ZODIAC_HUD_CHECK_REQUIRED',
    workbook: ss.getName(),
    hudTab: ZOD_HUD_FULL_CFG.TABS.HUD,
    schemaVersion: ZOD_HUD_FULL_CFG.SCHEMA_VERSION,
    rowSpan: 'B' + startRow + ':J' + treeEnd,
    formulaErrorCount: hudErrors.length,
    formulaErrors: hudErrors,
    timestampUtc: nowStr
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function styleUnmergedBanner_(sh, row, startCol, numCols, leftTitle, rightBadge, bg, fg, heightPx) {
  const vals = new Array(numCols).fill('');
  vals[0] = leftTitle;
  vals[numCols - 1] = rightBadge;
  sh.getRange(row, startCol, 1, numCols)
    .setValues([vals])
    .setBackground(bg)
    .setFontColor(fg)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange(row, startCol + numCols - 1).setHorizontalAlignment('right').setFontSize(9);
  sh.setRowHeight(row, heightPx);
}

function bumpZodiacSchemaTo370_(ss, nowStr) {
  const tax = ss.getSheetByName(ZOD_HUD_FULL_CFG.TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(ZOD_HUD_FULL_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = ss.getSheetByName(ZOD_HUD_FULL_CFG.TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(ZOD_HUD_FULL_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const eng = ss.getSheetByName(ZOD_HUD_FULL_CFG.TABS.ENG);
  if (eng) { eng.getRange('H3').setValue(ZOD_HUD_FULL_CFG.SCHEMA_VERSION); eng.getRange('I3').setFormula('=NOW()'); }
  const lex = ss.getSheetByName(ZOD_HUD_FULL_CFG.TABS.LEX);
  if (lex) { lex.getRange('F3').setValue(ZOD_HUD_FULL_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const meta = ss.getSheetByName(ZOD_HUD_FULL_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_HUD_FULL_CFG.SCHEMA_VERSION + ' (Laws 1–9 [Full 5-Tab Executive Command Deck on ZODIAC_HUD])');
    setMeta('Law_9_Compliance', 'VERIFIED_FULL_HUD_5TAB_OPS_PSYCH_HD64_AE_LH_RADAR_WAVE');
  }
}

function findPriorHudAnchorRow_(hud) {
  const lr = hud.getLastRow();
  if (lr < 1) return -1;
  const colsAB = hud.getRange(1, 1, lr, 2).getDisplayValues();
  for (let r = 0; r < colsAB.length; r++) {
    const txt = String(colsAB[r][0] || '') + ' ' + String(colsAB[r][1] || '');
    if (txt.indexOf('LAW 9 FULL 5-TAB SCORING') !== -1 || txt.indexOf('LAW 9 SCORING ENGINE & SKY WAVE') !== -1) {
      return r + 1;
    }
  }
  return -1;
}

function scanRangeForErrors_(sh, startRow, startCol, numRows, numCols) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const vals = sh.getRange(startRow, startCol, numRows, numCols).getDisplayValues();
  const errs = [];
  for (let r = 0; r < vals.length; r++) {
    for (let c = 0; c < vals[r].length; c++) {
      const s = String(vals[r][c] || '');
      for (let k = 0; k < tokens.length; k++) {
        if (s.indexOf(tokens[k]) !== -1) {
          errs.push({ cell: sh.getRange(startRow + r, startCol + c).getA1Notation(), value: s });
          break;
        }
      }
    }
  }
  return errs;
}

function resolveZodHudFullWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_HUD_FULL_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_HUD_FULL_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_HUD_FULL_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
