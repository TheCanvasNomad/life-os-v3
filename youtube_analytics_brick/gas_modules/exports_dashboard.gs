/**
 * ============================================================================
 * LIFE OS v3.0 — YOUTUBE EXPORTS INGESTION & EXECUTIVE DASHBOARD BUILDER
 * Module: youtube_analytics_brick/gas_modules/exports_dashboard.gs
 * Target: YouTube_Analytics_Engine (Antigravity / Apps Script Runtime)
 * ============================================================================
 * Capabilities:
 *   1. Creates & styles 7 export & analytical tabs inside YouTube_Analytics_Engine
 *      (0 merged cells, hideGridlines: true everywhere, 100% blank-safe formulas):
 *      - 📈 EXPORTS_DASHBOARD (KPIs, Long-Form vs. Short-Form split, custom
 *        ratios, 6-col topic clusters, split Top-10 Long/Short leaderboards, charts)
 *      - 🗓️ EXPORT_MONTHLY_TRENDS (Monthly views, active days, spikes)
 *      - 🎬 EXPORT_UNIFIED_VIDEOS (832 unique video IDs + Composite Score)
 *      - 📜 EXPORT_HIST_TOP500 (Historical 2021-24 table + custom metrics)
 *      - ⚡ EXPORT_RECENT_2025 (Recent window table + custom metrics)
 *      - 📚 EXPORT_MASTER_1512 (Full 1,512-video catalog + format tiers)
 *      - ⏱️ EXPORT_DAILY_1219 (1,219 daily rows + 7d/28d/90d & Momentum)
 *   2. Provides ingestYouTubeExportPayload(payload) for Antigravity to bulk-load
 *      parsed rows from all 7 CSV exports into their corresponding tabs.
 *   3. Builds embedded charts and audits all export/dashboard tabs for 0 errors.
 * ============================================================================
 */

const EXPORT_DASH_CONFIG = {
  TABS: {
    DASHBOARD: '📈 EXPORTS_DASHBOARD',
    MONTHLY: '🗓️ EXPORT_MONTHLY_TRENDS',
    UNIFIED: '🎬 EXPORT_UNIFIED_VIDEOS',
    HIST_500: '📜 EXPORT_HIST_TOP500',
    REC_2025: '⚡ EXPORT_RECENT_2025',
    MASTER_1512: '📚 EXPORT_MASTER_1512',
    DAILY_1219: '⏱️ EXPORT_DAILY_1219'
  },
  COLORS: {
    NAVY_DARK: '#1B365D',
    NAVY_MED: '#2C5282',
    LF_BLUE: '#1E40AF',
    LF_TINT: '#EBF4FF',
    SF_TEAL: '#0F766E',
    SF_TINT: '#E6FFFA',
    GOLD_TINT: '#FEF9E7',
    SLATE_BG: '#F1F5F9',
    ZEBRA_BG: '#F8FAFC',
    WHITE: '#FFFFFF'
  }
};

/**
 * Main entry point: builds/refreshes the complete Exports Executive Dashboard,
 * dynamic formulas, Law-8 formatting (0 merges), embedded charts, and formula audit.
 *
 * @return {{timestampUtc: string, tabsPrepared: Array<string>, fixesApplied: Array<string>, formulaErrorsFound: Array<Object>}}
 */
function buildYouTubeExportsDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Must run inside YouTube_Analytics_Engine.');

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabsPrepared: [],
    fixesApplied: [],
    formulaErrorsFound: []
  };

  ensureExportTabsExist_(ss, report);
  buildExportsExecutiveDashboard_(ss, report);
  buildExportsCharts_(ss, report);
  beautifyExportTabs_(ss, report);
  auditExportFormulaErrors_(ss, report);

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Bulk-loads parsed CSV export rows into the target analytical tab.
 *
 * @param {string|Object} payload { tabKey, headers, rows }
 * @return {string}
 */
function ingestYouTubeExportPayload(payload) {
  const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!data || !data.tabKey || !Array.isArray(data.rows)) {
    throw new Error('Invalid payload: expected { tabKey, headers, rows }.');
  }
  const tabName = EXPORT_DASH_CONFIG.TABS[data.tabKey];
  if (!tabName) {
    throw new Error('Unknown tabKey: ' + data.tabKey);
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName);

  sh.clearContents();
  if (Array.isArray(data.headers) && data.headers.length > 0) {
    sh.getRange(1, 1, 1, data.headers.length).setValues([data.headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  if (data.rows.length > 0) {
    const startRow = (Array.isArray(data.headers) && data.headers.length > 0) ? 2 : 1;
    sh.getRange(startRow, 1, data.rows.length, data.rows[0].length).setValues(data.rows);
  }
  sh.setHiddenGridlines(true);
  return 'Loaded ' + data.rows.length + ' rows into ' + tabName;
}

function ensureExportTabsExist_(ss, report) {
  const keys = Object.keys(EXPORT_DASH_CONFIG.TABS);
  for (let i = 0; i < keys.length; i++) {
    const name = EXPORT_DASH_CONFIG.TABS[keys[i]];
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    sh.setHiddenGridlines(true);
    report.tabsPrepared.push(name);
  }
}

function buildExportsExecutiveDashboard_(ss, report) {
  const name = EXPORT_DASH_CONFIG.TABS.DASHBOARD;
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);

  sh.getCharts().forEach(function (c) { sh.removeChart(c); });
  sh.clear();
  sh.setHiddenGridlines(true);
  sh.setTabColor(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK);
  sh.setFrozenRows(2);

  // Unmerged executive banner (LifeOS Law 8: zero merged cells on HUD tabs)
  sh.getRange('A1').setValue('📈 YOUTUBE ANALYTICS EXECUTIVE DASHBOARD — COMPLETE MULTI-PERIOD & FORMAT INTELLIGENCE');
  sh.getRange('A1:L1')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK)
    .setFontColor('#FFFFFF')
    .setFontSize(13)
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setRowHeight(1, 32);

  sh.getRange('A2').setValue('Unified Audit Across All 7 YouTube Exports • Historical Archive (2021–2024), Recent Window (2025) & Full 1,512-Video Catalog');
  sh.getRange('A2:L2')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_MED)
    .setFontColor('#E2E8F0')
    .setFontSize(10)
    .setVerticalAlignment('middle');
  sh.setRowHeight(2, 22);

  // Section 1: Headline KPIs (Rows 4-6)
  sh.getRange('A4').setValue('1. PORTFOLIO HEADLINE KPIs (LIVE FORMULAS LINKED TO EXPORT TABS)');
  sh.getRange('A4:L4')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK)
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');

  const kpiTitles = [[
    'Catalog Videos', 'Catalog Views', 'Daily Views (2021-24)', 'Hist Watch Hrs',
    'Hist Net Subs', 'Hist Impressions', 'Hist CTR (%)', 'Recent Views',
    'Recent Engaged', 'Recent Unique Viewers', 'Stayed to Watch (%)', 'Recent CTR (%)'
  ]];
  const kpiFormulas = [[
    `=IFERROR(COUNTA('${EXPORT_DASH_CONFIG.TABS.MASTER_1512}'!B2:B), 0)`,
    `=IFERROR(SUM('${EXPORT_DASH_CONFIG.TABS.MASTER_1512}'!D2:D), 0)`,
    `=IFERROR(SUM('${EXPORT_DASH_CONFIG.TABS.DAILY_1219}'!B2:B), 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!H2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!W2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!J2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.HIST_500}'!K2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!G2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!H2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!S2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!N2, 0)`,
    `=IFERROR('${EXPORT_DASH_CONFIG.TABS.REC_2025}'!M2, 0)`
  ]];

  sh.getRange(5, 1, 1, 12).setValues(kpiTitles)
    .setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG)
    .setFontWeight('bold')
    .setWrap(true);
  sh.getRange(6, 1, 1, 12).setFormulas(kpiFormulas)
    .setFontSize(12)
    .setFontWeight('bold');
  sh.getRange('B6').setBackground(EXPORT_DASH_CONFIG.COLORS.GOLD_TINT);
  sh.getRange('D6:E6').setBackground(EXPORT_DASH_CONFIG.COLORS.GOLD_TINT);
  sh.getRange('H6').setBackground(EXPORT_DASH_CONFIG.COLORS.GOLD_TINT);

  sh.getRange('A6:F6').setNumberFormat('#,##0');
  sh.getRange('D6').setNumberFormat('#,##0.0');
  sh.getRange('G6').setNumberFormat('0.00');
  sh.getRange('H6:J6').setNumberFormat('#,##0');
  sh.getRange('K6:L6').setNumberFormat('0.00');

  // Section 2: Long-Form (Monetization Core) vs Short-Form (Discovery Funnel) (Rows 8-13)
  sh.getRange('A8').setValue('2. LONG-FORM (MONETIZATION & RETENTION ENGINE) vs. SHORT-FORM (DISCOVERY & REACH FUNNEL)');
  sh.getRange('A8:L8')
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK)
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');

  const fmtHeaders = [[
    'Format Tier', 'Catalog Videos', 'Catalog Video %', 'Catalog Views',
    'Catalog View %', 'Avg Views / Video', 'Recent Videos', 'Recent Views',
    'Recent Watch Hrs', 'Recent Watch %', 'Engaged / View %', 'Strategic Role'
  ]];
  sh.getRange(9, 1, 1, 12).setValues(fmtHeaders)
    .setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_MED)
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');

  const mTab = `'${EXPORT_DASH_CONFIG.TABS.MASTER_1512}'`;
  const rTab = `'${EXPORT_DASH_CONFIG.TABS.REC_2025}'`;

  const fmtRows = [
    [
      'Long_Form (>180s)',
      `=COUNTIF(${mTab}!G2:G, "Long_Form")`,
      `=IFERROR(B10/$B$13, 0)`,
      `=SUMIF(${mTab}!G2:G, "Long_Form", ${mTab}!D2:D)`,
      `=IFERROR(D10/$D$13, 0)`,
      `=IFERROR(D10/B10, 0)`,
      `=COUNTIF(${rTab}!E3:E, "Long_Form")`,
      `=SUMIF(${rTab}!E3:E, "Long_Form", ${rTab}!G3:G)`,
      `=SUMIF(${rTab}!E3:E, "Long_Form", ${rTab}!J3:J)`,
      `=IFERROR(I10/$I$13, 0)`,
      `=IFERROR(SUMIF(${rTab}!E3:E, "Long_Form", ${rTab}!H3:H)/MAX(1, H10), 0)`,
      'Monetization Core (YPP 4,000h Engine)'
    ],
    [
      'Classic_Short (<=60s)',
      `=COUNTIF(${mTab}!H2:H, "Classic_Short (<=60s)")`,
      `=IFERROR(B11/$B$13, 0)`,
      `=SUMIF(${mTab}!H2:H, "Classic_Short (<=60s)", ${mTab}!D2:D)`,
      `=IFERROR(D11/$D$13, 0)`,
      `=IFERROR(D11/B11, 0)`,
      `=COUNTIFS(${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")`,
      `=SUMIFS(${rTab}!G3:G, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")`,
      `=SUMIFS(${rTab}!J3:J, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")`,
      `=IFERROR(I11/$I$13, 0)`,
      `=IFERROR(SUMIFS(${rTab}!H3:H, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, "<=60")/MAX(1, H11), 0)`,
      'Viral Reach & Discovery Funnel'
    ],
    [
      'Extended_Short (61-180s)',
      `=COUNTIF(${mTab}!H2:H, "Extended_Short (61-180s)")`,
      `=IFERROR(B12/$B$13, 0)`,
      `=SUMIF(${mTab}!H2:H, "Extended_Short (61-180s)", ${mTab}!D2:D)`,
      `=IFERROR(D12/$D$13, 0)`,
      `=IFERROR(D12/B12, 0)`,
      `=COUNTIFS(${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")`,
      `=SUMIFS(${rTab}!G3:G, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")`,
      `=SUMIFS(${rTab}!J3:J, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")`,
      `=IFERROR(I12/$I$13, 0)`,
      `=IFERROR(SUMIFS(${rTab}!H3:H, ${rTab}!E3:E, "Short_Form", ${rTab}!D3:D, ">60")/MAX(1, H12), 0)`,
      'Mid-Length Shorts Bridge'
    ],
    [
      'TOTAL PORTFOLIO',
      '=SUM(B10:B12)',
      '=SUM(C10:C12)',
      '=SUM(D10:D12)',
      '=SUM(E10:E12)',
      '=IFERROR(D13/B13, 0)',
      '=SUM(G10:G12)',
      '=SUM(H10:H12)',
      '=SUM(I10:I12)',
      '=SUM(J10:J12)',
      `=IFERROR(${rTab}!H2/MAX(1, ${rTab}!G2), 0)`,
      'Combined Portfolio'
    ]
  ];

  // setValues safely handles mixed string labels + formulas in Apps Script
  sh.getRange(10, 1, 4, 12).setValues(fmtRows);
  sh.getRange('A10:L10').setBackground(EXPORT_DASH_CONFIG.COLORS.LF_TINT).setFontWeight('bold');
  sh.getRange('A11:L12').setBackground(EXPORT_DASH_CONFIG.COLORS.SF_TINT);
  sh.getRange('A13:L13').setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG).setFontWeight('bold');

  sh.getRange('B10:B13').setNumberFormat('#,##0');
  sh.getRange('C10:C13').setNumberFormat('0.0%');
  sh.getRange('D10:D13').setNumberFormat('#,##0');
  sh.getRange('E10:E13').setNumberFormat('0.0%');
  sh.getRange('F10:F13').setNumberFormat('#,##0.0');
  sh.getRange('G10:H13').setNumberFormat('#,##0');
  sh.getRange('I10:I13').setNumberFormat('#,##0.0');
  sh.getRange('J10:K13').setNumberFormat('0.0%');

  // Section 3: Custom Engineered Metrics (Left A15:F22) + Section 4: Topic Clusters (Right G15:L26)
  sh.getRange('A15').setValue('3. ENGINEERED CUSTOM METRICS & MONETIZATION BENCHMARKS');
  sh.getRange('A15:F15').setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_DARK).setFontColor('#FFFFFF').setFontWeight('bold');

  sh.getRange('G15').setValue('4. TOPIC & GEOGRAPHY CLUSTER BREAKDOWN (MASTER CATALOG)');
  sh.getRange('G15:L15').setBackground(EXPORT_DASH_CONFIG.COLORS.NAVY_MED).setFontColor('#FFFFFF').setFontWeight('bold');

  sh.getRange(16, 1, 1, 6).setValues([['Custom Metric', 'Historical / Catalog', 'Recent Window', 'Definition', '', '']])
    .setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG).setFontWeight('bold');

  const dTab = `'${EXPORT_DASH_CONFIG.TABS.DAILY_1219}'`;
  const customRows = [
    ['YPP 4,000h Progress (%)', '=MIN(1, D6/4000)', '=MIN(1, I10/4000)', 'Progress toward 4,000 Long-Form watch hours', '', ''],
    ['Views per 1,000 Impressions', '=IFERROR(C6/F6*1000, 0)', `=IFERROR(H6/${rTab}!L2*1000, 0)`, 'Impression-to-view packaging efficiency', '', ''],
    ['Net Subs per 1,000 Views', '=IFERROR(E6/C6*1000, 0)', `=IFERROR(${rTab}!AD2/H6*1000, 0)`, 'Subscriber conversion velocity per 1K views', '', ''],
    ['Active Daily Consistency', `=IFERROR(AVERAGE(${dTab}!L2:L), 0)`, `=IFERROR(COUNTIF(${rTab}!G3:G, ">0")/MAX(1, COUNTA(${rTab}!G3:G)), 0)`, '% of days/items with active views', '', ''],
    ['Peak Single-Day / Video Views', `=IFERROR(MAX(${dTab}!B2:B), 0)`, `=IFERROR(MAX(${rTab}!G3:G), 0)`, 'Peak single-day spike / top video views', '', ''],
    ['Top-10 Hit Concentration', `=IFERROR(SUM(${mTab}!D2:D11)/MAX(1, B6), 0)`, `=IFERROR(SUM(${rTab}!G3:G12)/MAX(1, H6), 0)`, '% of views concentrated in Top 10 videos', '', '']
  ];
  sh.getRange(17, 1, 6, 6).setValues(customRows);
  sh.getRange('B17:C17').setNumberFormat('0.0%');
  sh.getRange('B18:C19').setNumberFormat('#,##0.0');
  sh.getRange('B20:C20').setNumberFormat('0.0%');
  sh.getRange('B21:C21').setNumberFormat('#,##0');
  sh.getRange('B22:C22').setNumberFormat('0.0%');

  // Section 4: Full 6-column Topic Cluster Breakdown (G16:L26, zero duplicate header!)
  sh.getRange(16, 7, 1, 6).setValues([[
    'Topic Cluster', 'Videos', 'Long-Form', 'Shorts', 'Total Views', 'Avg Views'
  ]]).setBackground(EXPORT_DASH_CONFIG.COLORS.SLATE_BG).setFontWeight('bold');

  sh.getRange('G17').setFormula(
    `=IF(COUNTA(${mTab}!I2:I)=0, "", IFERROR(INDEX(QUERY(${mTab}!A2:L, "select I, sum(D) where I is not null group by I order by sum(D) desc limit 10 label I '', sum(D) ''", 0), 0, 1), ""))`
  );
  const topicMetrics = [];
  for (let r = 17; r <= 26; r++) {
    topicMetrics.push([
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",COUNTIF(${mTab}!$I$2:$I,G${r}))`,
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",COUNTIFS(${mTab}!$I$2:$I,G${r},${mTab}!$G$2:$G,"Long_Form"))`,
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",COUNTIFS(${mTab}!$I$2:$I,G${r},${mTab}!$G$2:$G,"Short_Form"))`,
      `=IF(OR(ISBLANK(G${r}),G${r}=""),"",SUMIF(${mTab}!$I$2:$I,G${r},${mTab}!$D$2:$D))`,
      `=IF(OR(ISBLANK(G${r}),G${r}="",H${r}=0),"",ROUND(K${r}/H${r},1))`
    ]);
  }
  sh.getRange(17, 8, 10, 5).setFormulas(topicMetrics);
  sh.getRange('H17:K26').setNumberFormat('#,##0');
  sh.getRange('L17:L26').setNumberFormat('#,##0.0');

  // Section 5A: Top 10 Long-Form Videos (Row 28-39)
  sh.getRange('A28').setValue('5A. TOP 10 LONG-FORM VIDEOS (MONETIZATION & RETENTION LEADERS • >180s)');
  sh.getRange('A28:F28').setBackground(EXPORT_DASH_CONFIG.COLORS.LF_BLUE).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A29').setFormula(
    `=IF(COUNTIF(${mTab}!G2:G, "Long_Form")=0, "", IFERROR(QUERY(${mTab}!A1:L, "select A, B, I, F, D, J where G = 'Long_Form' order by D desc limit 10 label A '#', B 'Long-Form Title', I 'Topic', F 'Length', D 'Views', J 'Views/Sec'", 1), ""))`
  );

  // Section 5B: Top 10 Short-Form Videos (Row 41-52)
  sh.getRange('A41').setValue('5B. TOP 10 SHORT-FORM VIDEOS (DISCOVERY & REACH LEADERS • <=180s)');
  sh.getRange('A41:F41').setBackground(EXPORT_DASH_CONFIG.COLORS.SF_TEAL).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A42').setFormula(
    `=IF(COUNTIF(${mTab}!G2:G, "Short_Form")=0, "", IFERROR(QUERY(${mTab}!A1:L, "select A, B, I, F, D, J where G = 'Short_Form' order by D desc limit 10 label A '#', B 'Short-Form Title', I 'Topic', F 'Length', D 'Views', J 'Views/Sec'", 1), ""))`
  );

  report.fixesApplied.push('Built 📈 EXPORTS_DASHBOARD with KPIs, Long vs Short split, custom metrics, 6-col topic clusters, and split Top-10 tables.');
}

function buildExportsCharts_(ss, report) {
  const sh = ss.getSheetByName(EXPORT_DASH_CONFIG.TABS.DASHBOARD);
  const mSh = ss.getSheetByName(EXPORT_DASH_CONFIG.TABS.MONTHLY);
  if (!sh) return;

  const fmtChart = sh.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sh.getRange('A9:A12'))
    .addRange(sh.getRange('D9:D12'))
    .setPosition(28, 8, 0, 0)
    .setOption('title', 'Catalog Views: Long-Form vs. Short-Form Tiers')
    .setOption('colors', [EXPORT_DASH_CONFIG.COLORS.LF_BLUE])
    .setOption('width', 520)
    .setOption('height', 290)
    .build();
  sh.insertChart(fmtChart);

  if (mSh && mSh.getLastRow() >= 2) {
    const monthlyChart = sh.newChart()
      .setChartType(Charts.ChartType.LINE)
      .addRange(mSh.getRange('A1:A' + mSh.getLastRow()))
      .addRange(mSh.getRange('C1:C' + mSh.getLastRow()))
      .setPosition(44, 8, 0, 0)
      .setOption('title', 'Monthly Channel Views Trajectory')
      .setOption('colors', [EXPORT_DASH_CONFIG.COLORS.NAVY_MED])
      .setOption('width', 520)
      .setOption('height', 290)
      .build();
    sh.insertChart(monthlyChart);
  }

  report.fixesApplied.push('Added embedded charts on 📈 EXPORTS_DASHBOARD.');
}

function beautifyExportTabs_(ss, report) {
  const tabColors = {
    '📈 EXPORTS_DASHBOARD': EXPORT_DASH_CONFIG.COLORS.NAVY_DARK,
    '🗓️ EXPORT_MONTHLY_TRENDS': EXPORT_DASH_CONFIG.COLORS.NAVY_MED,
    '🎬 EXPORT_UNIFIED_VIDEOS': EXPORT_DASH_CONFIG.COLORS.SF_TEAL,
    '📜 EXPORT_HIST_TOP500': '#7C3AED',
    '⚡ EXPORT_RECENT_2025': '#D97706',
    '📚 EXPORT_MASTER_1512': EXPORT_DASH_CONFIG.COLORS.LF_BLUE,
    '⏱️ EXPORT_DAILY_1219': '#059669'
  };

  Object.keys(tabColors).forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) return;
    sh.setHiddenGridlines(true);
    sh.setTabColor(tabColors[name]);
    if (sh.getLastRow() >= 1 && sh.getLastColumn() >= 1) {
      sh.autoResizeColumns(1, Math.min(sh.getLastColumn(), 20));
    }
  });
  report.fixesApplied.push('Applied consistent colors, hidden gridlines, and column sizing across export tabs.');
}

function auditExportFormulaErrors_(ss, report) {
  const errorTokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  Object.keys(EXPORT_DASH_CONFIG.TABS).forEach(function (k) {
    const sh = ss.getSheetByName(EXPORT_DASH_CONFIG.TABS[k]);
    if (!sh || sh.getLastRow() < 1 || sh.getLastColumn() < 1) return;
    const vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let e = 0; e < errorTokens.length; e++) {
          if (txt.indexOf(errorTokens[e]) !== -1) {
            report.formulaErrorsFound.push({
              tab: sh.getName(),
              cell: sh.getRange(r + 1, c + 1).getA1Notation(),
              value: txt
            });
          }
        }
      }
    }
  });
}
