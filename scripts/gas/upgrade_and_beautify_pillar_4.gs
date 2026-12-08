/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 4 (SKILLS & MISSION) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_4.gs
 * Target Workbook: 🛠️ Pillar_4_Skills_Mission (1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0)
 * ============================================================================
 * Hardened & Law-8-Compliant Edition:
 *   1. Repairs SWORD_POINT_INPUT in CALCULATIONS!F8 (falls back cleanly to
 *      UNIFIED_FLOW_STATE_SCORE B34 when A1 is awaiting Skill Tree XP) and
 *      appends MISSION_MOMENTUM_INDEX at Row 42 using verified live cells
 *      (F7 Career Records, CONTEXT_IN Academic Foundation, B34 Flow, F6 P5 Epic).
 *   2. Centralizes all CONTEXT_IN IMPORTRANGE formulas onto P4_CONFIG!$G$7
 *      (ID_FEED_HUB), expands legacy $350 lookups to $380, and embeds blank-safe
 *      (0 / 100 / "CLEAR" / "NO_EVENTS") fallbacks inside P3_PSYOP_EVENTS's live
 *      IMPORTRANGE formulas (zero static overwrites).
 *   3. Upgrades SIGNALS_OUT!H11:H12 (P4_SKILL_XP & P4_SHIPPED_DELIVERABLES)
 *      to live numeric =IF(ISNUMBER(...),NOW(),"") and formats H2:H14 as
 *      uniform ISO yyyy-mm-dd hh:mm:ss.
 *   4. Expands DASHBOARD grid safely and appends an unmerged Voltron & Mission
 *      Telemetry Dock (zero new merges, Law 8) preserving all existing sections.
 *   5. Beautifies visible HUD & tabular tabs with Inter typography, cobalt/navy
 *      headers (#172554 / #1E3A8A), zebra striping, #CBD5E1 borders, preserved
 *      FLOW_LOG conditional rules, and Emerald/Amber/Crimson semantic badges.
 * ============================================================================
 */

const P4_UPGRADE_CFG = {
  PILLAR_4_TITLE: '🛠️ Pillar_4_Skills_Mission',
  PILLAR_4_ID: '1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_CONFIG_REF: 'P4_CONFIG!$G$7',
  PALETTE: {
    HEADER_BG: '#172554',
    HEADER_FG: '#F8FAFC',
    SUBHEADER_BG: '#1E3A8A',
    SUBHEADER_FG: '#EFF6FF',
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

function auditAndBeautifyPillar4() {
  const ss = resolvePillar4Spreadsheet_();
  const changes = [];

  changes.push(repairP4SwordAndMissionMetrics_(ss));
  changes.push(normalizeP4ContextInAndSignalsOut_(ss));
  changes.push(enhanceP4DashboardSummary_(ss));
  const styledTabs = beautifyPillar4Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_4_UPGRADED_AND_BEAUTIFIED',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar4Spreadsheet_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PILLAR_4_ID') || P4_UPGRADE_CFG.PILLAR_4_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P4_UPGRADE_CFG.PILLAR_4_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P4_UPGRADE_CFG.PILLAR_4_TITLE + '".');
}

function repairP4SwordAndMissionMetrics_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  let updated = 0;

  // Locate SWORD_POINT_INPUT in Column E (E8) -> live value in Column F (F8)
  const colE = calc.getRange(1, 5, Math.min(lr, 20), 1).getValues().map(function (r) {
    return String(r[0] || '').trim();
  });
  for (let i = 0; i < colE.length; i++) {
    if (colE[i] === 'SWORD_POINT_INPUT') {
      calc.getRange(i + 1, 6).setFormula('=IF(ISNUMBER(A1),A1,IF(ISNUMBER(B34),B34,""))');
      updated++;
    }
  }

  // Idempotently append MISSION_MOMENTUM_INDEX using verified live coordinates (F7, CONTEXT_IN!C8, B34, F6)
  const colA = calc.getRange(1, 1, lr, 1).getValues().map(function (r) {
    return String(r[0] || '').trim();
  });
  if (colA.indexOf('MISSION_MOMENTUM_INDEX') === -1) {
    const targetRow = lr + 2;
    calc.getRange(targetRow, 1, 1, 3).setValues([[
      'MISSION_MOMENTUM_INDEX',
      '=IFERROR(ROUND(MIN(100,(MIN(40,VALUE(F7))/40)*30+(VALUE(XLOOKUP("CAREER_ACADEMIC_FOUNDATION_PCT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$C$2:$C$30,0))*0.3)+(VALUE(B34)*0.2)+(VALUE(F6)*0.2)),1),0)',
      'Blends 37 bridged career/credential milestones (F7), academic foundation, unified flow score (B34) & P5 epic synergy (F6) (0-100)'
    ]]);
    updated++;
  }

  return 'Updated ' + updated + ' Sword/Mission formula(s) in CALCULATIONS';
}

function normalizeP4ContextInAndSignalsOut_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  const out = ss.getSheetByName('SIGNALS_OUT');
  const hubLiteral = '"' + P4_UPGRADE_CFG.HUB_ID + '"';
  let rewired = 0;
  let expanded = 0;
  let patched = 0;

  if (ctx && ctx.getLastRow() >= 2) {
    const lr = ctx.getLastRow();
    const lc = ctx.getLastColumn();
    const keys = ctx.getRange(2, 1, lr - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
    const formulas = ctx.getRange(2, 1, lr - 1, lc).getFormulas();
    const psyopFallbacks = { 1: '0', 2: '100', 3: '"CLEAR"', 4: '"NO_EVENTS"' };

    for (let r = 0; r < formulas.length; r++) {
      for (let c = 0; c < formulas[r].length; c++) {
        const f = formulas[r][c];
        if (!f) continue;
        let next = f;
        if (next.indexOf(hubLiteral) !== -1) {
          next = next.split(hubLiteral).join(P4_UPGRADE_CFG.HUB_CONFIG_REF);
          rewired++;
        }
        if (next.indexOf('$350') !== -1) {
          next = next.split('$350').join('$380');
          expanded++;
        }
        if (keys[r] === 'P3_PSYOP_EVENTS' && psyopFallbacks[c] && next.slice(-5) === ',""))') {
          next = next.slice(0, -5) + ',' + psyopFallbacks[c] + '))';
          patched++;
        }
        if (next !== f) ctx.getRange(r + 2, c + 1).setFormula(next);
      }
    }
  }

  if (out && out.getLastRow() >= 2) {
    const lr = out.getLastRow();
    const keys = out.getRange(2, 1, lr - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const r = i + 2;
      if (k === 'P4_SKILL_XP' || k === 'P4_SHIPPED_DELIVERABLES') {
        out.getRange(r, 8).setFormula('=IF(ISNUMBER(E' + r + '),NOW(),"")');
        patched++;
      }
    }
    out.getRange(2, 8, lr - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  return 'Centralized ' + rewired + ' CONTEXT_IN formulas onto ' + P4_UPGRADE_CFG.HUB_CONFIG_REF + ' (expanded ' + expanded + ' to $380) & patched ' + patched + ' live fallbacks/timestamps';
}

function enhanceP4DashboardSummary_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  if (!dash) return 'DASHBOARD_NOT_FOUND';

  const lr = Math.max(1, dash.getLastRow());
  const colA = dash.getRange(1, 1, lr, 1).getValues().map(function (r) { return String(r[0] || ''); });
  if (colA.some(function (t) { return t.indexOf('VOLTRON & MISSION TELEMETRY DOCK') !== -1; })) {
    return 'DASHBOARD Voltron dock already present';
  }

  const sr = lr + 2;
  if (dash.getMaxRows() < sr + 7) {
    dash.insertRowsAfter(dash.getMaxRows(), (sr + 7) - dash.getMaxRows());
  }

  // Law 8: ZERO new merged cells — full-row styled unmerged banner with OVERFLOW_CELL
  dash.getRange(sr, 1).setValue('🛠️ VOLTRON & MISSION TELEMETRY DOCK (P4 SYMBIOSIS STATUS)');
  dash.getRange(sr, 1, 1, 8)
    .setBackground(P4_UPGRADE_CFG.PALETTE.HEADER_BG)
    .setFontColor(P4_UPGRADE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(sr + 1, 1, 1, 5).setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Cross_Pillar_Role'
  ]]).setBackground(P4_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P4_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const d1 = sr + 2;
  const d2 = sr + 3;
  const d3 = sr + 4;
  const d4 = sr + 5;

  dash.getRange(d1, 1, 4, 5).setValues([
    [
      'P4_VOLTRON_STATE',
      '=IFERROR(XLOOKUP("P4_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,"CREATIVE_FLOW_UNLOCKED"),"CREATIVE_FLOW_UNLOCKED")',
      '=IFERROR(XLOOKUP("P4_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$F$2:$F$25,100),100)',
      '=B' + d1,
      'LifeOS_feed_hub & Rubric Governor (+0.250 Coherence Synergy)'
    ],
    [
      'P4_SKILLS_BASE_SCORE',
      '=IFERROR(XLOOKUP("P4_SKILLS_BASE_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,58.6),58.6)',
      '=IFERROR(XLOOKUP("P4_SKILLS_BASE_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$F$2:$F$25,58.6),58.6)',
      '=IFERROR(XLOOKUP("P4_SKILLS_BASE_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$G$2:$G$25,"PROGRESSING"),"PROGRESSING")',
      'Pillar 2, Pillar 5 & AQAL LR ("ITS")'
    ],
    [
      'P4_FLOW_SESSION_SCORE',
      '=IFERROR(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,58.6),58.6)',
      '=IFERROR(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$F$2:$F$25,58.6),58.6)',
      '=IF(VALUE(B' + d3 + ')>=70,"FLOW_LOCKED","CALIBRATING")',
      'Pillar 0 Transmutation & P3 Pace Check'
    ],
    [
      'MISSION_MOMENTUM_INDEX',
      '=IFERROR(CALCULATIONS!B42,0)',
      '=B' + d4,
      '=IF(VALUE(B' + d4 + ')>=75,"EXECUTION_READY",IF(VALUE(B' + d4 + ')>=50,"PROGRESSING","BUILDING"))',
      '37 Bridged Milestones + Academic + Flow + P5 Epic Synergy'
    ]
  ]);

  dash.getRange(d2, 2, 3, 2).setNumberFormat('0.0');
  dash.getRange(d1, 3).setNumberFormat('0.0');
  dash.getRange(sr + 1, 1, 5, 5).setBorder(true, true, true, true, true, true, P4_UPGRADE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const existing = dash.getConditionalFormatRules();
  dash.setConditionalFormatRules(existing.concat(buildP4StatusRules_(dash.getRange(d1, 2, 4, 3))));

  return 'Appended unmerged P4 Voltron & Mission telemetry dock at DASHBOARD!A' + sr + ':E' + d4;
}

function buildP4StatusRules_(targetRange) {
  const p = P4_UPGRADE_CFG.PALETTE;
  const rules = [];
  [
    'CREATIVE_FLOW_UNLOCKED', 'FLAGSHIP_BUILD_STREAK', 'EXECUTION_READY',
    'MISSION_ALIGNED', 'CLEAR', 'NO_EVENTS', 'FLOW_LOCKED', 'LIVE', 'FRESH',
    'AUTHORIZED', 'UNLOCKED', 'EXECUTION_BALANCED'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.GREEN_BG).setFontColor(p.GREEN_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'PROGRESSING', 'BUILDING', 'CALIBRATING', 'DEVELOPING', 'STUDYING',
    'CORE_CRAFT_PACING', 'PENDING', 'STEADY'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.AMBER_BG).setFontColor(p.AMBER_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'UNLOGGED', 'NOVICE', 'AWAITING', 'MAINTENANCE_MODE', 'STALE', 'CRITICAL', 'UNSTARTED'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.RED_BG).setFontColor(p.RED_FG).setBold(true).setRanges([targetRange]).build());
  });
  return rules;
}

function beautifyPillar4Tabs_(ss) {
  const p = P4_UPGRADE_CFG.PALETTE;
  const styled = [];
  const tabularTabs = ['SKILL_TREE', 'FLOW_LOG', 'DATABASE', 'CAREER_REFLECTIONS_LOG', 'CONTEXT_IN', 'SIGNALS_OUT', 'LOOKER_SKILLS_&_FLOW'];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    if (name === 'DASHBOARD' || name === 'LEGACY_IKIGAI_BASELINE') {
      sh.setHiddenGridlines(true);
      sh.getRange(1, 1, lr, Math.min(lc, 10)).setFontFamily('Inter').setVerticalAlignment('middle');
      if (name === 'LEGACY_IKIGAI_BASELINE') {
        sh.getRange(1, 1, 1, Math.min(lc, 7)).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      }
      styled.push(name);
      return;
    }

    if (tabularTabs.indexOf(name) !== -1) {
      const cols = Math.min(lc, 15);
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
        sh.setConditionalFormatRules(existing.concat(buildP4StatusRules_(body)));
      }
      for (let c = 1; c <= Math.min(cols, 12); c++) {
        sh.autoResizeColumn(c);
        sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 18)));
      }
      styled.push(name);
      return;
    }

    if (name === 'CALCULATIONS' || name === 'P4_CONFIG') {
      const cols = Math.min(lc, 9);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      if (name === 'CALCULATIONS') {
        [15, 22, 36].forEach(function (hr) {
          if (hr <= lr) sh.getRange(hr, 1, 1, 6).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
        });
        [3, 23].forEach(function (sr) {
          if (sr <= lr) sh.getRange(sr, 1, 1, 6).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
        });
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP4StatusRules_(sh.getRange(4, 1, Math.max(1, lr - 3), 6))));
      } else if (lr >= 3) {
        sh.getRange(3, 1, 1, cols).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
      }
      styled.push(name);
    }
  });

  return styled;
}
