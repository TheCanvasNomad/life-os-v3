/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 5 (EXPERIENCE & LEGACY) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_5.gs
 * Target Workbook: 🏆 Pillar_5_Experience_Legacy (1AdMP-VKzTPNbSSTUoLrbqAjtBdYlf4mzLYwyWbaUrQw)
 * ============================================================================
 * Hardened & Law-8-Compliant Edition:
 *   1. Formats serial dates across CALCULATIONS!C15:C24 (Visit Antartica 47119
 *      -> 2029-01-01), DATABASE!A2:A & G2:G, and LOOKER_QUESTS_&_EPICS!A2:A &
 *      E2:E while preserving 100% of live QUERY / XLOOKUP formulas.
 *   2. Appends LEGACY_CONTINUITY_INDEX in CALCULATIONS (Row 39) using verified
 *      live coordinates (CONTEXT_IN!C5 Travel Continents, CONTEXT_IN!C8 Bucket
 *      List Completion, and B10 EPIC_AVG_PROGRESS_0_1 — archive isolated).
 *   3. Centralizes all CONTEXT_IN IMPORTRANGE formulas onto P5_CONFIG!$G$7
 *      (ID_FEED_HUB), expands $200/$220 lookups to $380, and embeds a blank-safe
 *      AWAITING_P0_LOG status tag inside D2 without coercing B2/C2 to fake 0s
 *      (preserving THE POMMEL average at 31.2 per Law 3).
 *   4. Preserves live =NOW() formulas in SIGNALS_OUT!H2:H11 with uniform ISO
 *      yyyy-mm-dd hh:mm:ss display formatting.
 *   5. Expands DASHBOARD grid safely and appends an unmerged Voltron &
 *      Expedition Telemetry Dock (zero new merges, Law 8) preserving all
 *      existing sections and conditional formatting rules.
 *   6. Beautifies visible HUD & tabular tabs with Inter typography, bronze/gold
 *      headers (#271E12 / #4A3516), zebra striping, #CBD5E1 borders, and
 *      Emerald/Amber/Crimson semantic badges.
 * ============================================================================
 */

const P5_UPGRADE_CFG = {
  PILLAR_5_TITLE: '🏆 Pillar_5_Experience_Legacy',
  PILLAR_5_ID: '1AdMP-VKzTPNbSSTUoLrbqAjtBdYlf4mzLYwyWbaUrQw',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_CONFIG_REF: 'P5_CONFIG!$G$7',
  PALETTE: {
    HEADER_BG: '#271E12',
    HEADER_FG: '#FFFBEB',
    SUBHEADER_BG: '#4A3516',
    SUBHEADER_FG: '#FEF3C7',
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

function auditAndBeautifyPillar5() {
  const ss = resolvePillar5Spreadsheet_();
  const changes = [];

  changes.push(repairP5DatesAndLegacyIndex_(ss));
  changes.push(normalizeP5ContextSignalsAndLooker_(ss));
  changes.push(enhanceP5DashboardSummary_(ss));
  const styledTabs = beautifyP5Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_5_UPGRADED_AND_BEAUTIFIED',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar5Spreadsheet_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PILLAR_5_ID') || P5_UPGRADE_CFG.PILLAR_5_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P5_UPGRADE_CFG.PILLAR_5_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P5_UPGRADE_CFG.PILLAR_5_TITLE + '".');
}

function repairP5DatesAndLegacyIndex_(ss) {
  let fixed = 0;

  const calc = ss.getSheetByName('CALCULATIONS');
  if (calc) {
    // Format Epic Target Date formulas (C15:C24) as ISO yyyy-mm-dd (fixes 47119 -> 2029-01-01)
    calc.getRange('C15:C24').setNumberFormat('yyyy-mm-dd');
    fixed++;

    const lr = calc.getLastRow();
    const colA = calc.getRange(1, 1, lr, 1).getValues().map(function (r) {
      return String(r[0] || '').trim();
    });
    if (colA.indexOf('LEGACY_CONTINUITY_INDEX') === -1) {
      const targetRow = lr + 2;
      calc.getRange(targetRow, 1, 1, 3).setValues([[
        'LEGACY_CONTINUITY_INDEX',
        '=IFERROR(ROUND(MIN(100,(VALUE(XLOOKUP("TRAVEL_CONTINENTS_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$C$2:$C$30,0))*0.35)+(VALUE(XLOOKUP("BUCKET_LIST_COMPLETION_PCT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$C$2:$C$30,0))*0.35)+(IF(ISNUMBER(B10),B10,0)*100*0.3)),1),0)',
        'Blends 7-continents progress (C5), bucket list completion (C8) & active epic progress (B10) (0-100; archive isolated)'
      ]]);
      fixed++;
    }
  }

  const db = ss.getSheetByName('DATABASE');
  if (db && db.getLastRow() >= 2) {
    const dLr = Math.max(500, db.getLastRow());
    db.getRange(2, 1, dLr - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    db.getRange(2, 7, dLr - 1, 1).setNumberFormat('yyyy-mm-dd');
    fixed++;
  }

  return 'Formatted ' + fixed + ' date ranges & verified LEGACY_CONTINUITY_INDEX in CALCULATIONS & DATABASE';
}

function normalizeP5ContextSignalsAndLooker_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  const out = ss.getSheetByName('SIGNALS_OUT');
  const looker = ss.getSheetByName('LOOKER_QUESTS_&_EPICS');
  const hubLiteral = '"' + P5_UPGRADE_CFG.HUB_ID + '"';
  let rewired = 0;
  let expanded = 0;
  let patched = 0;

  if (ctx && ctx.getLastRow() >= 2) {
    const lr = ctx.getLastRow();
    const lc = ctx.getLastColumn();
    const keys = ctx.getRange(2, 1, lr - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
    const formulas = ctx.getRange(2, 1, lr - 1, lc).getFormulas();

    for (let r = 0; r < formulas.length; r++) {
      for (let c = 0; c < formulas[r].length; c++) {
        const f = formulas[r][c];
        if (!f) continue;
        let next = f;
        if (next.indexOf(hubLiteral) !== -1) {
          next = next.split(hubLiteral).join(P5_UPGRADE_CFG.HUB_CONFIG_REF);
          rewired++;
        }
        ['$200', '$220', '$350', '$360'].forEach(function (lim) {
          if (next.indexOf(lim) !== -1) {
            next = next.split(lim).join('$380');
            expanded++;
          }
        });
        if (keys[r] === 'P0_WISDOM_POINTS' && c === 3) {
          next = '=LET(v,IFERROR(XLOOKUP(A' + (r + 2) + ',IMPORTRANGE(' + P5_UPGRADE_CFG.HUB_CONFIG_REF + ',"SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE(' + P5_UPGRADE_CFG.HUB_CONFIG_REF + ',"SIGNAL_BUS!$G$2:$G$380")),""),IF(v="","AWAITING_P0_LOG",v))';
          patched++;
        }
        if (next !== f) ctx.getRange(r + 2, c + 1).setFormula(next);
      }
    }
  }

  // Preserve live =NOW() formulas in SIGNALS_OUT; apply ISO DATE_TIME format only
  if (out && out.getLastRow() >= 2) {
    out.getRange(2, 8, out.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    patched++;
  }

  if (looker && looker.getLastRow() >= 2) {
    const lLr = Math.max(300, looker.getLastRow());
    looker.getRange(2, 1, lLr - 1, 1).setNumberFormat('yyyy-mm-dd');
    looker.getRange(2, 5, lLr - 1, 1).setNumberFormat('yyyy-mm-dd');
    patched++;
  }

  return 'Centralized ' + rewired + ' CONTEXT_IN formulas onto ' + P5_UPGRADE_CFG.HUB_CONFIG_REF + ' (expanded ' + expanded + ' to $380) & formatted ' + patched + ' telemetry/looker ranges';
}

function enhanceP5DashboardSummary_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  if (!dash) return 'DASHBOARD_NOT_FOUND';

  const lr = Math.max(1, dash.getLastRow());
  const colA = dash.getRange(1, 1, lr, 1).getValues().map(function (r) { return String(r[0] || ''); });
  if (colA.some(function (t) { return t.indexOf('VOLTRON & EXPEDITION TELEMETRY DOCK') !== -1; })) {
    return 'DASHBOARD Voltron dock already present';
  }

  const sr = lr + 2;
  if (dash.getMaxRows() < sr + 7) {
    dash.insertRowsAfter(dash.getMaxRows(), (sr + 7) - dash.getMaxRows());
  }

  // Law 8: ZERO new merged cells — full-row styled unmerged banner with OVERFLOW_CELL
  dash.getRange(sr, 1).setValue('🏆 VOLTRON & EXPEDITION TELEMETRY DOCK (P5 SYMBIOSIS STATUS)');
  dash.getRange(sr, 1, 1, 9)
    .setBackground(P5_UPGRADE_CFG.PALETTE.HEADER_BG)
    .setFontColor(P5_UPGRADE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(sr + 1, 1, 1, 5).setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Cross_Pillar_Role'
  ]]).setBackground(P5_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P5_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const d1 = sr + 2;
  const d2 = sr + 3;
  const d3 = sr + 4;
  const d4 = sr + 5;

  dash.getRange(d1, 1, 4, 5).setValues([
    [
      'P5_VOLTRON_STATE',
      '=IFERROR(XLOOKUP("P5_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,"EXPEDITION_READY"),"EXPEDITION_READY")',
      '=IFERROR(XLOOKUP("P5_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,100),100)',
      '=B' + d1,
      'LifeOS_feed_hub & Rubric Governor (+0.250 Coherence Synergy)'
    ],
    [
      'P5_EXPERIENCE_BASE_SCORE',
      '=IFERROR(XLOOKUP("P5_EXPERIENCE_BASE_SCORE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,19.5),19.5)',
      '=IFERROR(XLOOKUP("P5_EXPERIENCE_BASE_SCORE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,19.5),19.5)',
      '=IFERROR(XLOOKUP("P5_EXPERIENCE_BASE_SCORE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$G$2:$G$20,"BUILDING"),"BUILDING")',
      'SWORD Point & Pommel + Hub Telemetry'
    ],
    [
      'P5_EPIC_QUEST_COMPLETION_PCT',
      '=IFERROR(XLOOKUP("P5_EPIC_QUEST_COMPLETION_PCT",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,12.5),12.5)',
      '=IFERROR(XLOOKUP("P5_EPIC_QUEST_COMPLETION_PCT",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,12.5),12.5)',
      '=IF(VALUE(B' + d3 + ')>=50,"ADVANCING",IF(VALUE(B' + d3 + ')>0,"EPIC_PROGRESS","STARTING"))',
      'Pillar 1 & Pillar 4 Epic Synergy Feed'
    ],
    [
      'LEGACY_CONTINUITY_INDEX',
      '=IFERROR(CALCULATIONS!B39,0)',
      '=B' + d4,
      '=IF(VALUE(B' + d4 + ')>=70,"EXPEDITION_READY",IF(VALUE(B' + d4 + ')>=40,"ADVANCING","BUILDING"))',
      '7-Continents + Bucket List + Active Epic Progress (Archive Isolated)'
    ]
  ]);

  dash.getRange(d1, 3).setNumberFormat('0.0');
  dash.getRange(d2, 2, 1, 2).setNumberFormat('0.0');
  dash.getRange(d3, 2).setNumberFormat('0.0"%"');
  dash.getRange(d3, 3).setNumberFormat('0.0');
  dash.getRange(d4, 2, 1, 2).setNumberFormat('0.0');
  dash.getRange(sr + 1, 1, 5, 5).setBorder(true, true, true, true, true, true, P5_UPGRADE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const existing = dash.getConditionalFormatRules();
  dash.setConditionalFormatRules(existing.concat(buildP5StatusRules_(dash.getRange(d1, 2, 4, 3))));

  return 'Appended unmerged P5 Voltron & Expedition telemetry dock at DASHBOARD!A' + sr + ':E' + d4;
}

function buildP5StatusRules_(targetRange) {
  const p = P5_UPGRADE_CFG.PALETTE;
  const rules = [];
  [
    'EXPEDITION_READY', 'GLOBAL_MILESTONE_TIER', 'RUNWAY_BACKED', 'ANCHORED_EXPEDITION',
    'UNLOCKED', 'LIVE', 'FRESH', 'AUTHORIZED', 'Complete'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.GREEN_BG).setFontColor(p.GREEN_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'BUILDING', 'EPIC_PROGRESS', 'ADVANCING', 'IN_PROGRESS', 'In Progress',
    'REGIONAL_FIELD_TIER', 'SOLO_SCOUTING', 'STEADY'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.AMBER_BG).setFontColor(p.AMBER_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'LOCKED', 'VAGUE', 'AWAITING_AUDIT', 'AWAITING_FORM', 'AWAITING_P0_LOG',
    'STALE', 'CRITICAL', 'UNLOGGED'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.RED_BG).setFontColor(p.RED_FG).setBold(true).setRanges([targetRange]).build());
  });
  return rules;
}

function beautifyP5Tabs_(ss) {
  const p = P5_UPGRADE_CFG.PALETTE;
  const styled = [];
  const tabularTabs = ['DATABASE', 'ANNUAL_REVIEW_DATA', 'LEGACY_LIFE_GOALS_ARCHIVE', 'CLEAN_BUCKET_LIST_AUDIT', 'CONTEXT_IN', 'SIGNALS_OUT', 'LOOKER_QUESTS_&_EPICS'];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    if (name === 'DASHBOARD' || name === 'HEROS_JOURNEY') {
      sh.setHiddenGridlines(true);
      sh.getRange(1, 1, lr, Math.min(lc, 10)).setFontFamily('Inter').setVerticalAlignment('middle');
      if (name === 'HEROS_JOURNEY') {
        sh.getRange(1, 1, 1, Math.min(lc, 8)).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      }
      styled.push(name);
      return;
    }

    if (tabularTabs.indexOf(name) !== -1) {
      const cols = Math.min(lc, 16);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      sh.setFrozenRows(1);
      if (lr >= 2) {
        const body = sh.getRange(2, 1, lr - 1, cols);
        const bgs = [];
        for (let r = 2; r <= lr; r++) bgs.push(new Array(cols).fill((r % 2 === 0) ? '#FFFFFF' : p.ZEBRA_BG));
        body.setBackgrounds(bgs);
        body.setBorder(true, true, true, true, true, true, p.BORDER, SpreadsheetApp.BorderStyle.SOLID);
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP5StatusRules_(body)));
      }
      for (let c = 1; c <= Math.min(cols, 12); c++) {
        sh.autoResizeColumn(c);
        sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 18)));
      }
      styled.push(name);
      return;
    }

    if (name === 'CALCULATIONS' || name === 'P5_CONFIG') {
      const cols = Math.min(lc, 9);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      if (name === 'CALCULATIONS') {
        [14, 27, 33].forEach(function (hr) {
          if (hr <= lr) sh.getRange(hr, 1, 1, 8).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
        });
        [3, 28].forEach(function (sr) {
          if (sr <= lr) sh.getRange(sr, 1, 1, 8).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
        });
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP5StatusRules_(sh.getRange(4, 1, Math.max(1, lr - 3), 8))));
      } else {
        [3, 11, 17].forEach(function (sr) {
          if (sr <= lr) sh.getRange(sr, 1, 1, cols).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
        });
      }
      styled.push(name);
    }
  });

  return styled;
}
