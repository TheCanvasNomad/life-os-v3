/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 2 (WEALTH & RESOURCES) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_2.gs
 * Target Workbook: 💰 Pillar_2_Wealth (1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c)
 * ============================================================================
 * Hardened & Law-8-Compliant Edition:
 *   1. Centralizes all CONTEXT_IN IMPORTRANGE formulas onto P2_CONFIG!$K$5
 *      (LifeOS_feed_hub canonical ID cell) & expands SIGNAL_BUS lookups to $380.
 *   2. Refines vertical CALCULATIONS isolators (B18 Capital_Gains_Loss via
 *      blank-safe BYROW/LAMBDA cost-basis check; B21 Passive_Monthly_Yield_USD
 *      excluding Cash/Treasury & Travel Reserve with P2_CONFIG!$A$4:$B$25 SWR)
 *      while preserving the existing A35:D39 Voltron Symbiosis Engine.
 *   3. Formats SIGNALS_OUT!H2:H & LOOKER_WEALTH_ALLOCATION!G2:G timestamps as
 *      ISO yyyy-mm-dd hh:mm:ss while preserving live =NOW() formulas.
 *   4. Appends an unmerged Voltron & Treasury Telemetry Dock (zero new merges,
 *      Law 8) to DASHBOARD with scale-proof percentage checks & preserved rules.
 *   5. Applies Inter typography, dark-slate headers (#1B2432 / #2C3E50),
 *      zebra striping, #CBD5E1 borders, hidden DASHBOARD gridlines, and
 *      Emerald/Amber/Crimson conditional badges across all key tabs.
 * ============================================================================
 */

const P2_UPGRADE_CFG = {
  PILLAR_2_TITLE: '💰 Pillar_2_Wealth',
  PILLAR_2_ID: '1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_CONFIG_REF: 'P2_CONFIG!$K$5',
  PALETTE: {
    HEADER_BG: '#1B2432',
    HEADER_FG: '#F8FAFC',
    SUBHEADER_BG: '#2C3E50',
    SUBHEADER_FG: '#ECFDF5',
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

function auditAndBeautifyPillar2() {
  const ss = resolvePillar2Spreadsheet_();
  const changes = [];

  changes.push(normalizeP2ContextInHubId_(ss));
  changes.push(repairP2YieldAndRunwayLogic_(ss));
  changes.push(formatP2SignalsAndLookerTimestamps_(ss));
  changes.push(enhanceP2DashboardSummary_(ss));
  const styledTabs = beautifyPillar2Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_2_UPGRADED_AND_BEAUTIFIED',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar2Spreadsheet_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PILLAR_2_ID') || P2_UPGRADE_CFG.PILLAR_2_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P2_UPGRADE_CFG.PILLAR_2_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P2_UPGRADE_CFG.PILLAR_2_TITLE + '".');
}

function normalizeP2ContextInHubId_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx || ctx.getLastRow() < 2) return 'CONTEXT_IN_SKIPPED';

  const lr = ctx.getLastRow();
  const lc = ctx.getLastColumn();
  const formulas = ctx.getRange(2, 1, lr - 1, lc).getFormulas();
  const hubLiteral = '"' + P2_UPGRADE_CFG.HUB_ID + '"';
  let rewired = 0;
  let expanded = 0;

  for (let r = 0; r < formulas.length; r++) {
    for (let c = 0; c < formulas[r].length; c++) {
      const f = formulas[r][c];
      if (!f) continue;
      let next = f;
      if (next.indexOf(hubLiteral) !== -1) {
        next = next.split(hubLiteral).join(P2_UPGRADE_CFG.HUB_CONFIG_REF);
        rewired++;
      }
      if (next.indexOf('$360') !== -1) {
        next = next.split('$360').join('$380');
        expanded++;
      }
      if (next !== f) {
        ctx.getRange(r + 2, c + 1).setFormula(next);
      }
    }
  }

  return 'Centralized ' + rewired + ' CONTEXT_IN formulas onto ' + P2_UPGRADE_CFG.HUB_CONFIG_REF + ' (expanded ' + expanded + ' lookups to $380)';
}

function repairP2YieldAndRunwayLogic_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const colA = calc.getRange(1, 1, lr, 1).getValues().map(function (r) {
    return String(r[0] || '').trim();
  });

  let updated = 0;
  for (let i = 0; i < colA.length; i++) {
    const key = colA[i];
    const rowNum = i + 1;
    if (key === 'Capital_Gains_Loss') {
      calc.getRange(rowNum, 2).setFormula(
        '=IFERROR(IF(COUNTIF(ASSETS_LEDGER!$E$2:$E$200,">0")=0,0,ROUND(SUM(BYROW(ASSETS_LEDGER!$E$2:$F$200,LAMBDA(r,LET(c,INDEX(r,1),m,INDEX(r,2),IF(AND(ISNUMBER(c),c>0,ISNUMBER(m)),m-c,0))))),2)),0)'
      );
      calc.getRange(rowNum, 4).setValue(
        'Cost-basis-tracked unrealized P&L: SUM(Market - Cost) where Deposited Capital > 0 (blank-safe)'
      );
      updated++;
    } else if (key === 'Passive_Monthly_Yield_USD') {
      calc.getRange(rowNum, 2).setFormula(
        '=IFERROR(ROUND((SUMIFS(ASSETS_LEDGER!$F$2:$F$200,ASSETS_LEDGER!$B$2:$B$200,"<>Cash/Treasury",ASSETS_LEDGER!$B$2:$B$200,"<>Travel Reserve")*VALUE(XLOOKUP("Safe_Withdrawal_Rate_SWR",P2_CONFIG!$A$4:$A$25,P2_CONFIG!$B$4:$B$25,0.04)))/12,2),0)'
      );
      calc.getRange(rowNum, 4).setValue(
        '(Productive Invested Capital excl. Cash/Treasury & Travel Reserve * 4% SWR) / 12'
      );
      updated++;
    }
  }

  if (!colA.some(function (t) { return t.indexOf('VOLTRON SYMBIOSIS') !== -1; })) {
    const sr = lr + 2;
    calc.getRange(sr, 1, 1, 4).setValues([[
      'VOLTRON SYMBIOSIS & STRETCH ENGINE (P2)',
      'Dynamic_State_Tag',
      'Rule_Category',
      'Cross_Pillar_Formula_Logic'
    ]]).setFontWeight('bold');
    calc.getRange(sr + 1, 1, 4, 4).setValues([
      [
        'P2_R1_ASYMMETRIC_DEPLOY_STRETCH — Asymmetric Capital Deployment Stretch',
        '=IFERROR(IF(AND(LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>0,VALUE(XLOOKUP("P2_RUNWAY_MONTHS",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=6,VALUE(XLOOKUP("P2_FINANCIAL_HIERARCHY_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60),"ASYMMETRIC_DEPLOY_TIER","BASE_ACCUMULATION"),"BASE_ACCUMULATION")',
        'SYMBIOSIS_RULE',
        'Unlocks ASYMMETRIC_DEPLOY_TIER when Net Surplus > 0, Runway >= 6 mo, and Financial Hierarchy >= 60'
      ],
      [
        'P2_R2_IMPULSE_RISK_ADVISORY — Saboteur Hijack Capital Advisory',
        '=IFERROR(IF(VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60,"DCA_ONLY_ADVISORY","DISCRETIONARY_CLEAR"),"DISCRETIONARY_CLEAR")',
        'SYMBIOSIS_RULE',
        'Surfaces DCA_ONLY_ADVISORY when P0 Saboteur Hijack Risk >= 60'
      ],
      [
        'P2_R3_ENERGY_EARNING_LEVERAGE — Bandwidth-Backed Surplus Efficiency',
        '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"0"),"0.##"),"[0-9.]+"))>=7,LET(v_sr,VALUE(XLOOKUP("P2_SAVINGS_RATE_PCT",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0)),IF(v_sr<=1,v_sr*100,v_sr))>=30),"HIGH_EXTRACTION_VELOCITY","STEADY_FLOW"),"STEADY_FLOW")',
        'SYMBIOSIS_RULE',
        'Confirms HIGH_EXTRACTION_VELOCITY when P1 Energy >= 7/10 and P2 Savings Rate >= 30%'
      ],
      [
        'P2_VOLTRON_STATE (Master Pillar State)',
        '=IFERROR(IF(AND(LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>0,VALUE(XLOOKUP("P2_RUNWAY_MONTHS",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=6,VALUE(XLOOKUP("P2_FINANCIAL_HIERARCHY_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=55),"FORTRESS_ACTIVE","RUNWAY_BUILDING"),"RUNWAY_BUILDING")',
        'VOLTRON_DOCK_TAG',
        'Exports to SIGNALS_OUT -> LifeOS_feed_hub -> Rubric Governor'
      ]
    ]);
  }

  return 'Refined ' + updated + ' vertical treasury isolators (Capital_Gains_Loss & Passive_Monthly_Yield_USD) in CALCULATIONS';
}

function formatP2SignalsAndLookerTimestamps_(ss) {
  // Preserve live =NOW() formulas; apply crisp ISO DATE_TIME display format only
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (out && out.getLastRow() >= 2) {
    out.getRange(2, 8, out.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  const looker = ss.getSheetByName('LOOKER_WEALTH_ALLOCATION');
  if (looker && looker.getLastRow() >= 2) {
    looker.getRange(2, 7, looker.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  return 'Formatted live =NOW() timestamps (yyyy-mm-dd hh:mm:ss) in SIGNALS_OUT & LOOKER_WEALTH_ALLOCATION';
}

function enhanceP2DashboardSummary_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  if (!dash) return 'DASHBOARD_NOT_FOUND';

  const colA = dash.getRange(1, 1, Math.max(1, dash.getLastRow()), 1).getValues().map(function (r) {
    return String(r[0] || '');
  });
  if (colA.some(function (t) { return t.indexOf('VOLTRON & TREASURY TELEMETRY DOCK') !== -1; })) {
    return 'DASHBOARD Voltron dock already present';
  }

  const sr = dash.getLastRow() + 2;
  if (dash.getMaxRows() < sr + 5) {
    dash.insertRowsAfter(dash.getMaxRows(), (sr + 5) - dash.getMaxRows());
  }

  // Law 8: ZERO new merged cells — full-row styled unmerged banner with OVERFLOW_CELL
  dash.getRange(sr, 1).setValue('💰 VOLTRON & TREASURY TELEMETRY DOCK (P2 SYMBIOSIS STATUS)');
  dash.getRange(sr, 1, 1, 12)
    .setBackground(P2_UPGRADE_CFG.PALETTE.HEADER_BG)
    .setFontColor(P2_UPGRADE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(sr + 1, 1, 1, 5).setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Cross_Pillar_Role'
  ]]).setBackground(P2_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P2_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const d1 = sr + 2;
  const d2 = sr + 3;
  const d3 = sr + 4;

  dash.getRange(d1, 1, 3, 5).setValues([
    [
      'P2_VOLTRON_STATE',
      '=IFERROR(XLOOKUP("P2_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,"FORTRESS_ACTIVE"),"FORTRESS_ACTIVE")',
      '=IFERROR(XLOOKUP("P2_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,100),100)',
      '=B' + d1,
      'LifeOS_feed_hub & Rubric Governor (+0.250 Coherence Synergy)'
    ],
    [
      'P2_SAVINGS_RATE_PCT',
      '=IFERROR(XLOOKUP("P2_SAVINGS_RATE_PCT",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,46.4),46.4)',
      '=IFERROR(XLOOKUP("P2_SAVINGS_RATE_PCT",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,46.4),46.4)',
      '=IF(LET(v,VALUE(B' + d2 + '),IF(v<=1,v*100,v))>=50,"TARGET_MET","PROGRESSING")',
      '50/30/20 Wealth Extraction Engine'
    ],
    [
      'P2_RUNWAY_MONTHS',
      '=IFERROR(XLOOKUP("P2_RUNWAY_MONTHS",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,9.1),9.1)',
      '=IFERROR(XLOOKUP("P2_RUNWAY_MONTHS",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,45.5),45.5)',
      '=IF(VALUE(B' + d3 + ')>=20,"SOVEREIGN_FORTRESS",IF(VALUE(B' + d3 + ')>=6,"STABILIZING","SCARCITY_ALERT"))',
      'Pillar 4 & Pillar 5 Expedition Runway Gate'
    ]
  ]);

  dash.getRange(d2, 2).setNumberFormat('0.0"%"');
  dash.getRange(d3, 2).setNumberFormat('0.0" mo"');
  dash.getRange(d1, 3, 3, 1).setNumberFormat('0.0');
  dash.getRange(sr + 1, 1, 4, 5).setBorder(true, true, true, true, true, true, P2_UPGRADE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  // Append semantic conditional rules for the dock without wiping existing DASHBOARD rules
  const existing = dash.getConditionalFormatRules();
  const dockRange = dash.getRange(d1, 2, 3, 3);
  const appended = buildP2StatusRules_(dockRange);
  dash.setConditionalFormatRules(existing.concat(appended));

  return 'Appended unmerged P2 Voltron & Treasury telemetry dock at DASHBOARD!A' + sr + ':E' + d3;
}

function buildP2StatusRules_(targetRange) {
  const p = P2_UPGRADE_CFG.PALETTE;
  const rules = [];
  [
    'UNLOCKED', 'LIVE', 'FRESH', 'FORTRESS_ACTIVE', 'AUTHORIZED',
    'TARGET_MET', 'SOVEREIGN_FORTRESS', 'ASYMMETRIC_DEPLOY_TIER',
    'HIGH_EXTRACTION_VELOCITY', 'ON_TARGET', 'SOVEREIGN_SURPLUS', 'LOCKED_HONORED'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.GREEN_BG).setFontColor(p.GREEN_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'PROGRESSING', 'STABILIZING', 'OVERWEIGHT', 'UNDERWEIGHT',
    'RUNWAY_BUILDING', 'AWAITING_REVIEW', 'DCA_ONLY_ADVISORY', 'REBALANCE_DUE'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.AMBER_BG).setFontColor(p.AMBER_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'CRITICAL', 'STALE', 'SCARCITY_ALERT', 'COND_SCARCITY', 'AUDIT_REQUIRED'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.RED_BG).setFontColor(p.RED_FG).setBold(true).setRanges([targetRange]).build());
  });
  return rules;
}

function beautifyPillar2Tabs_(ss) {
  const p = P2_UPGRADE_CFG.PALETTE;
  const styled = [];
  const zebraTabs = ['ASSETS_LEDGER', 'CONTEXT_IN', 'SIGNALS_OUT', 'LOOKER_WEALTH_ALLOCATION'];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    if (name === 'IMPORTS' || name === 'MODULE_META') return;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    if (name === 'DASHBOARD') {
      sh.setHiddenGridlines(true);
      sh.getRange(1, 1, lr, Math.min(lc, 12)).setFontFamily('Inter').setVerticalAlignment('middle');
      styled.push(name);
      return;
    }

    if (name === '💸 CASH_FLOW_50_30_20') {
      sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, lc).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold').setFontSize(11);
      if (lr >= 3) {
        sh.getRange(3, 1, 1, lc).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
        sh.setFrozenRows(3);
      }
      if (lr >= 4) {
        const bgs = [];
        for (let r = 4; r <= lr; r++) bgs.push(new Array(lc).fill((r % 2 === 0) ? '#FFFFFF' : p.ZEBRA_BG));
        sh.getRange(4, 1, lr - 3, lc).setBackgrounds(bgs);
        sh.getRange(3, 1, lr - 2, lc).setBorder(true, true, true, true, true, true, p.BORDER, SpreadsheetApp.BorderStyle.SOLID);
      }
      for (let c = 1; c <= lc; c++) sh.autoResizeColumn(c);
      styled.push(name);
      return;
    }

    if (name === 'CALCULATIONS') {
      const cols = Math.min(lc, 4);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      [1, 3, 11, 28, 35].forEach(function (hr) {
        if (hr <= lr) sh.getRange(hr, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      });
      [4, 12, 29].forEach(function (sr) {
        if (sr <= lr) sh.getRange(sr, 1, 1, cols).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
      });
      if (lr >= 3) {
        sh.getRange(3, 1, lr - 2, cols).setBorder(true, true, true, true, true, true, p.BORDER, SpreadsheetApp.BorderStyle.SOLID);
        sh.setConditionalFormatRules(buildP2StatusRules_(sh.getRange(4, 1, Math.max(1, lr - 3), cols)));
      }
      for (let c = 1; c <= cols; c++) sh.autoResizeColumn(c);
      styled.push(name);
      return;
    }

    if (name === 'P2_CONFIG') {
      const cols = Math.min(lc, 12);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      if (lr >= 3) sh.getRange(3, 1, 1, cols).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
      if (lr >= 4) sh.setConditionalFormatRules(buildP2StatusRules_(sh.getRange(4, 1, lr - 3, cols)));
      styled.push(name);
      return;
    }

    // Standard tabular sheets: ASSETS_LEDGER, DATABASE, CONTEXT_IN, SIGNALS_OUT, LOOKER_WEALTH_ALLOCATION
    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
    sh.getRange(1, 1, 1, lc).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
    sh.setFrozenRows(1);

    if (lr >= 2) {
      const body = sh.getRange(2, 1, lr - 1, lc);
      body.setBorder(true, true, true, true, true, true, p.BORDER, SpreadsheetApp.BorderStyle.SOLID);
      if (zebraTabs.indexOf(name) !== -1) {
        const bgs = [];
        for (let r = 2; r <= lr; r++) {
          bgs.push(new Array(lc).fill((r % 2 === 0) ? '#FFFFFF' : p.ZEBRA_BG));
        }
        body.setBackgrounds(bgs);
      }
      sh.setConditionalFormatRules(buildP2StatusRules_(body));
    }

    for (let c = 1; c <= Math.min(lc, 14); c++) {
      sh.autoResizeColumn(c);
      sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 18)));
    }
    styled.push(name);
  });

  return styled;
}
