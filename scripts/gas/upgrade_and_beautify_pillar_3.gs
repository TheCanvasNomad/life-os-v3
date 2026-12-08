/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 3 (RELATIONSHIPS & CONNECTION) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_3.gs
 * Target Workbook: 💞 Pillar_3_Relationships (1hi-hShSgH9X8i5NpCmh_a5HfuxevrxWkFDuJmbB1D0k)
 * ============================================================================
 * Hardened & Law-8-Compliant Edition:
 *   1. Fixes date-corrupted number formats (DATABASE!G2 2/8/1900 -> 40.1;
 *      CALCULATIONS!B6:C6 2/26/1900 -> 58.3) while preserving 100% of live
 *      BYROW/LAMBDA and AVERAGE formulas (never overwrites live formulas).
 *   2. Applies live ISO DATE_TIME format (yyyy-mm-dd hh:mm:ss) to serial
 *      timestamp formulas in RELATIONSHIP_CHECKUP_LOG!C5 & PREFERENCE_PROFILE!B5
 *      without replacing their dynamic IMPORTS formulas with static strings.
 *   3. Patches SIGNALS_OUT!I10 (P3_CHECKUP_COUNT TTL = 168), upgrades
 *      SIGNALS_OUT!H11:H13 & LOOKER_RELATIONSHIP_AGGREGATES!F14:F16 from
 *      TEXT(NOW()) strings to numeric NOW() formulas, and enforces uniform ISO
 *      yyyy-mm-dd hh:mm:ss display across both telemetry tabs.
 *   4. Centralizes all CONTEXT_IN IMPORTRANGE formulas onto P3_CONFIG!$G$8
 *      (ID_FEED_HUB) and expands legacy $250/$350 SIGNAL_BUS ranges to $380.
 *   5. Appends an unmerged Zero-PII Voltron & Relational Telemetry Dock to
 *      DASHBOARD (zero new merges, Law 8) preserving all existing sections and
 *      conditional formatting rules.
 *   6. Beautifies visible HUD & tabular tabs with Inter typography, plum/burgundy
 *      headers (#2A1829 / #4A2545), zebra striping, #CBD5E1 borders, and
 *      Emerald/Amber/Crimson semantic badges.
 * ============================================================================
 */

const P3_UPGRADE_CFG = {
  PILLAR_3_TITLE: '💞 Pillar_3_Relationships',
  PILLAR_3_ID: '1hi-hShSgH9X8i5NpCmh_a5HfuxevrxWkFDuJmbB1D0k',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_CONFIG_REF: 'P3_CONFIG!$G$8',
  PALETTE: {
    HEADER_BG: '#2A1829',
    HEADER_FG: '#F8FAFC',
    SUBHEADER_BG: '#4A2545',
    SUBHEADER_FG: '#FDF2F8',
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

function auditAndBeautifyPillar3() {
  const ss = resolvePillar3Spreadsheet_();
  const changes = [];

  changes.push(repairP3DateFormatsAndScores_(ss));
  changes.push(repairP3SignalsAndLooker_(ss));
  changes.push(normalizeP3ContextInHubId_(ss));
  changes.push(formatP3LogTimestampFormulas_(ss));
  changes.push(enhanceP3DashboardSummary_(ss));
  const styledTabs = beautifyPillar3Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_3_UPGRADED_AND_BEAUTIFIED',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar3Spreadsheet_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PILLAR_3_ID') || P3_UPGRADE_CFG.PILLAR_3_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P3_UPGRADE_CFG.PILLAR_3_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P3_UPGRADE_CFG.PILLAR_3_TITLE + '".');
}

function repairP3DateFormatsAndScores_(ss) {
  let fixed = 0;

  // Preserve live BYROW formulas in DATABASE; restore numeric display format (fixes G2 2/8/1900 -> 40.1)
  const db = ss.getSheetByName('DATABASE');
  if (db && db.getLastRow() >= 2) {
    const lr = Math.max(200, db.getLastRow());
    db.getRange(2, 5, lr - 1, 7).setNumberFormat('0.0');   // E2:K200
    db.getRange(2, 10, lr - 1, 1).setNumberFormat('0.00'); // J2:J200 (Delta_H)
    fixed++;
  }

  // Preserve live AVERAGE formulas in CALCULATIONS; restore numeric display format (fixes B6:C6 2/26/1900 -> 58.3)
  const calc = ss.getSheetByName('CALCULATIONS');
  if (calc) {
    calc.getRange('B4:C10').setNumberFormat('0.0');
    calc.getRange('B9').setNumberFormat('0.00');
    calc.getRange('B11:B14').setNumberFormat('0');
    calc.getRange('C11:C14').setNumberFormat('0.0');
    fixed++;
  }

  return 'Restored numeric formats across DATABASE!E2:K200 & CALCULATIONS!B4:C14 (preserving live BYROW/AVERAGE formulas; fixes=' + fixed + ')';
}

function repairP3SignalsAndLooker_(ss) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  let patched = 0;

  if (out && out.getLastRow() >= 2) {
    const lr = out.getLastRow();
    const keys = out.getRange(2, 1, lr - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const r = i + 2;
      if (k === 'P3_CHECKUP_COUNT') {
        const ttlVal = String(out.getRange(r, 9).getValue() || '').trim();
        if (!ttlVal) {
          out.getRange(r, 9).setValue(168);
          patched++;
        }
      }
      // Upgrade TEXT(NOW(),...) strings to true live numeric NOW() formulas
      const fTs = String(out.getRange(r, 8).getFormula() || '');
      if (fTs.indexOf('TEXT(NOW()') !== -1) {
        out.getRange(r, 8).setFormula('=IF(E' + r + '="","",NOW())');
        patched++;
      }
    }
    out.getRange(2, 8, lr - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  const looker = ss.getSheetByName('LOOKER_RELATIONSHIP_AGGREGATES');
  if (looker && looker.getLastRow() >= 2) {
    const lr = looker.getLastRow();
    for (let r = 2; r <= lr; r++) {
      const fTs = String(looker.getRange(r, 6).getFormula() || '');
      if (fTs.indexOf('TEXT(NOW()') !== -1) {
        looker.getRange(r, 6).setFormula('=IF(C' + r + '="","",NOW())');
        patched++;
      }
    }
    looker.getRange(2, 6, lr - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    patched++;
  }

  return 'Patched ' + patched + ' SIGNALS_OUT / LOOKER_RELATIONSHIP_AGGREGATES TTLs & live ISO NOW() timestamps';
}

function normalizeP3ContextInHubId_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx || ctx.getLastRow() < 2) return 'CONTEXT_IN_SKIPPED';

  const lr = ctx.getLastRow();
  const lc = ctx.getLastColumn();
  const formulas = ctx.getRange(2, 1, lr - 1, lc).getFormulas();
  const hubLiteral = '"' + P3_UPGRADE_CFG.HUB_ID + '"';
  let rewired = 0;
  let expanded = 0;

  for (let r = 0; r < formulas.length; r++) {
    for (let c = 0; c < formulas[r].length; c++) {
      const f = formulas[r][c];
      if (!f) continue;
      let next = f;
      if (next.indexOf(hubLiteral) !== -1) {
        next = next.split(hubLiteral).join(P3_UPGRADE_CFG.HUB_CONFIG_REF);
        rewired++;
      }
      ['$250', '$350', '$360'].forEach(function (lim) {
        if (next.indexOf(lim) !== -1) {
          next = next.split(lim).join('$380');
          expanded++;
        }
      });
      if (next !== f) ctx.getRange(r + 2, c + 1).setFormula(next);
    }
  }

  return 'Centralized ' + rewired + ' CONTEXT_IN formulas onto ' + P3_UPGRADE_CFG.HUB_CONFIG_REF + ' (expanded ' + expanded + ' lookups to $380)';
}

function formatP3LogTimestampFormulas_(ss) {
  // Format live IMPORTS timestamp formulas as yyyy-mm-dd hh:mm:ss without overwriting formulas
  let formatted = 0;
  const chk = ss.getSheetByName('RELATIONSHIP_CHECKUP_LOG');
  if (chk) {
    chk.getRange('C5').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    formatted++;
  }
  const pref = ss.getSheetByName('PREFERENCE_PROFILE');
  if (pref) {
    pref.getRange('B5').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    formatted++;
  }
  return 'Applied live ISO DATE_TIME format to ' + formatted + ' serial timestamp formulas (RELATIONSHIP_CHECKUP_LOG!C5 & PREFERENCE_PROFILE!B5)';
}

function enhanceP3DashboardSummary_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  if (!dash) return 'DASHBOARD_NOT_FOUND';

  const lr = Math.max(1, dash.getLastRow());
  const colA = dash.getRange(1, 1, lr, 1).getValues().map(function (r) { return String(r[0] || ''); });
  if (colA.some(function (t) { return t.indexOf('VOLTRON & RELATIONAL TELEMETRY DOCK') !== -1; })) {
    return 'DASHBOARD Voltron dock already present';
  }

  const sr = lr + 2;
  if (dash.getMaxRows() < sr + 5) {
    dash.insertRowsAfter(dash.getMaxRows(), (sr + 5) - dash.getMaxRows());
  }

  // Law 8: ZERO new merged cells — full-row styled unmerged banner with OVERFLOW_CELL
  dash.getRange(sr, 1).setValue('💞 VOLTRON & RELATIONAL TELEMETRY DOCK (ZERO-PII AGGREGATES)');
  dash.getRange(sr, 1, 1, 7)
    .setBackground(P3_UPGRADE_CFG.PALETTE.HEADER_BG)
    .setFontColor(P3_UPGRADE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(sr + 1, 1, 1, 5).setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Cross_Pillar_Role'
  ]]).setBackground(P3_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P3_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const d1 = sr + 2;
  const d2 = sr + 3;
  const d3 = sr + 4;

  dash.getRange(d1, 1, 3, 5).setValues([
    [
      'P3_VOLTRON_STATE',
      '=IFERROR(XLOOKUP("P3_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,"NETWORK_THRIVING"),"NETWORK_THRIVING")',
      '=IFERROR(XLOOKUP("P3_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$F$2:$F$25,100),100)',
      '=B' + d1,
      'LifeOS_feed_hub & Rubric Governor (+0.250 Coherence Synergy)'
    ],
    [
      'P3_RELATIONSHIP_BASE_SCORE',
      '=IFERROR(XLOOKUP("P3_RELATIONSHIP_BASE_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,60),60)',
      '=IFERROR(XLOOKUP("P3_RELATIONSHIP_BASE_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$F$2:$F$25,60),60)',
      '=IFERROR(XLOOKUP("P3_RELATIONSHIP_BASE_SCORE",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$G$2:$G$25,"BUILDING_BONDS"),"BUILDING_BONDS")',
      'AQAL LL ("WE") & Maslow L3 Belonging'
    ],
    [
      'P3_SHADOW_FLAGS_30D',
      '=IFERROR(XLOOKUP("P3_SHADOW_FLAGS_30D",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$E$2:$E$25,0),0)',
      '=IFERROR(XLOOKUP("P3_SHADOW_FLAGS_30D",SIGNALS_OUT!$A$2:$A$25,SIGNALS_OUT!$F$2:$F$25,100),100)',
      '=IF(VALUE(B' + d3 + ')=0,"CLEAR","SHADOW_FLAG_ACTIVE")',
      'Pillar 0 Shadow Misalignment Bridge'
    ]
  ]);

  dash.getRange(d2, 2, 1, 2).setNumberFormat('0.0');
  dash.getRange(d3, 2).setNumberFormat('0');
  dash.getRange(d1, 3).setNumberFormat('0.0');
  dash.getRange(d3, 3).setNumberFormat('0.0');
  dash.getRange(sr + 1, 1, 4, 5).setBorder(true, true, true, true, true, true, P3_UPGRADE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const existing = dash.getConditionalFormatRules();
  dash.setConditionalFormatRules(existing.concat(buildP3StatusRules_(dash.getRange(d1, 2, 3, 3))));

  return 'Appended unmerged P3 Voltron & Relational telemetry dock at DASHBOARD!A' + sr + ':E' + d3;
}

function buildP3StatusRules_(targetRange) {
  const p = P3_UPGRADE_CFG.PALETTE;
  const rules = [];
  [
    'CLEAR', 'NETWORK_THRIVING', 'STRONG_TRIBE', 'STEADY_TANK', 'AUTHORIZED',
    'BOTH AUTHORIZED', 'BOTH SILOS AUTHORIZED', 'COLLABORATIVE_VENTURE_TIER',
    'SUPPORT_CAPACITY_SOLID', 'TRIBE_IN_SYNC', 'LIVE', 'FRESH', 'ACTIVE', 'KEEPER'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.GREEN_BG).setFontColor(p.GREEN_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'BUILDING_BONDS', 'ACTIVE_BUILD', 'SCALING_TRIBE', 'AVOIDANT_DELAYED',
    'BOND_CALIBRATION', 'EVALUATING', 'STABLE'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.AMBER_BG).setFontColor(p.AMBER_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'CRITICAL', 'STALE', 'SHADOW_FLAG_ACTIVE', 'CONNECTION_DRIFT_NOTICE',
    'SLEEPER', 'COOLING_OFF_BUFFER_ACTIVE'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.RED_BG).setFontColor(p.RED_FG).setBold(true).setRanges([targetRange]).build());
  });
  return rules;
}

function beautifyPillar3Tabs_(ss) {
  const p = P3_UPGRADE_CFG.PALETTE;
  const styled = [];
  const hudTabs = ['DASHBOARD', 'PREFERENCE_PROFILE', 'RELATIONSHIP_CHECKUP_LOG', 'RELATIONAL_REFLECTIONS_ENGINE'];
  const tabularTabs = ['FAMILY_REFLECTIONS_LOG', 'CONTEXT_IN', 'SIGNALS_OUT', 'LOOKER_RELATIONSHIP_AGGREGATES', 'DATABASE'];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    if (hudTabs.indexOf(name) !== -1) {
      sh.setHiddenGridlines(true);
      sh.getRange(1, 1, lr, Math.min(lc, 10)).setFontFamily('Inter').setVerticalAlignment('middle');
      if (name !== 'DASHBOARD') {
        sh.getRange(1, 1, 1, Math.min(lc, 10)).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
        if (sh.getConditionalFormatRules().length === 0 && lr >= 4) {
          sh.setConditionalFormatRules(buildP3StatusRules_(sh.getRange(4, 1, lr - 3, Math.min(lc, 10))));
        }
      }
      styled.push(name);
      return;
    }

    if (tabularTabs.indexOf(name) !== -1) {
      const cols = Math.min(lc, 12);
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
        sh.setConditionalFormatRules(existing.concat(buildP3StatusRules_(body)));
      }
      for (let c = 1; c <= cols; c++) {
        sh.autoResizeColumn(c);
        sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 18)));
      }
      styled.push(name);
      return;
    }

    if (name === 'CALCULATIONS' || name === 'P3_CONFIG') {
      const cols = Math.min(lc, 10);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      const subRow = (name === 'CALCULATIONS') ? 2 : 3;
      if (lr >= subRow) {
        sh.getRange(subRow, 1, 1, cols).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
      }
      if (name === 'CALCULATIONS' && lr >= 16) {
        sh.getRange(16, 1, 1, 4).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP3StatusRules_(sh.getRange(3, 1, lr - 2, cols))));
      }
      styled.push(name);
    }
  });

  return styled;
}
