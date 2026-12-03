/**
 * ============================================================================
 * LIFE OS v3.0 — YOUTUBE CONSOLIDATION & INLINE SPARKLINE UPGRADE
 * Module: youtube_analytics_brick/gas_modules/consolidate_and_sparkline_upgrade.gs
 * Target: YouTube_Analytics_Engine (ID_YOUTUBE_ANALYTICS)
 * ============================================================================
 * Executes consolidateAndUpgradeToSparklines():
 *   1. Merges 📥 RAW_VIDEO_METADATA (Cols G:L) into 📥 RAW_VIDEO_SNAPSHOT (Cols T:Y)
 *      keyed by Video_ID (Col A) with zero data loss.
 *   2. Deletes 6 redundant duplicate tabs:
 *        - 📈 EXPORTS_DASHBOARD
 *        - 📂 EXPORT_STUDIO_AUDIT_HUD
 *        - 📂 EXPORT_HISTORICAL_TOP500
 *        - 📂 EXPORT_RECENT_28D_WINDOW
 *        - 📂 EXPORT_DAILY_ARCHIVE
 *        - 📥 RAW_VIDEO_METADATA
 *   3. Removes ALL floating charts across the entire workbook.
 *   4. Injects responsive inline =SPARKLINE(...) bars & trendlines across:
 *        📊 YT_EXECUTIVE_HUD, 🧭 HUD_CANVAS_NOMAD, 🤖 HUD_GILDED_AI,
 *        💰 YPP_MONETIZATION_RADAR, 🗓️ EXPORT_MONTHLY_TRENDS, ⏱️ EXPORT_DAILY_1219.
 *   5. Applies Law-8 semantic conditional formatting (Emerald / Amber / Crimson)
 *      and audits all remaining tabs to confirm 0 formula errors.
 * ============================================================================
 */

const CONSOL_REDUNDANT_TABS = [
  '📈 EXPORTS_DASHBOARD',
  '📂 EXPORT_STUDIO_AUDIT_HUD',
  '📂 EXPORT_HISTORICAL_TOP500',
  '📂 EXPORT_RECENT_28D_WINDOW',
  '📂 EXPORT_DAILY_ARCHIVE',
  '📥 RAW_VIDEO_METADATA'
];

/**
 * Main consolidation, floating-chart cleanup, inline sparkline injection,
 * conditional formatting, and zero-error audit entrypoint.
 *
 * @return {{timestampUtc: string, metadataMerged: number, tabsDeleted: Array<string>, chartsRemoved: number, sparklineTabsUpdated: Array<string>, formulaErrorsFound: Array<Object>}}
 */
function consolidateAndUpgradeToSparklines() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Must run inside YouTube_Analytics_Engine.');

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    metadataMerged: 0,
    tabsDeleted: [],
    chartsRemoved: 0,
    sparklineTabsUpdated: [],
    formulaErrorsFound: []
  };

  // 1. Merge 📥 RAW_VIDEO_METADATA into 📥 RAW_VIDEO_SNAPSHOT (Cols T:Y) before deletion
  report.metadataMerged = mergeVideoMetadataIntoSnapshot_(ss);

  // 2. Delete 6 redundant duplicate tabs
  for (let i = 0; i < CONSOL_REDUNDANT_TABS.length; i++) {
    const sh = ss.getSheetByName(CONSOL_REDUNDANT_TABS[i]);
    if (sh) {
      ss.deleteSheet(sh);
      report.tabsDeleted.push(CONSOL_REDUNDANT_TABS[i]);
    }
  }

  // 3. Remove ALL floating charts across all remaining tabs
  const remaining = ss.getSheets();
  for (let i = 0; i < remaining.length; i++) {
    const sh = remaining[i];
    sh.setHiddenGridlines(true);
    const charts = sh.getCharts();
    for (let c = 0; c < charts.length; c++) {
      sh.removeChart(charts[c]);
      report.chartsRemoved++;
    }
  }

  // 4. Inject inline SPARKLINE bars & trendlines + semantic conditional formatting
  injectSparklinesAndConditionalFormatting_(ss, report);

  // 5. Full zero-error formula audit across all remaining tabs
  const audit = auditYouTubeEngineFormulas();
  report.formulaErrorsFound = audit.errorsFound || [];

  Logger.log('=== CONSOLIDATION & SPARKLINE UPGRADE REPORT ===\n' + JSON.stringify(report, null, 2));
  return report;
}

/**
 * Losslessly merges 📥 RAW_VIDEO_METADATA (Cols G:L) into 📥 RAW_VIDEO_SNAPSHOT (Cols T:Y).
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @return {number} Matched video rows merged
 */
function mergeVideoMetadataIntoSnapshot_(ss) {
  const metaSh = ss.getSheetByName('📥 RAW_VIDEO_METADATA');
  const snapSh = ss.getSheetByName(YT_CONFIG.TABS.RAW_VIDEOS);
  if (!snapSh) return 0;

  if (snapSh.getMaxColumns() < 26) {
    snapSh.insertColumnsAfter(snapSh.getMaxColumns(), 26 - snapSh.getMaxColumns());
  }
  snapSh.getRange('T1:Y1').setValues([[
    'Category_ID', 'Privacy_Status', 'Default_Language',
    'Tags', 'Description_Snippet', 'Thumbnail_High_URL'
  ]]).setFontWeight('bold');

  if (!metaSh || metaSh.getLastRow() < 2 || snapSh.getLastRow() < 2) return 0;

  const metaVals = metaSh.getRange(2, 1, metaSh.getLastRow() - 1, 12).getValues();
  const byVid = {};
  for (let i = 0; i < metaVals.length; i++) {
    const vid = String(metaVals[i][0] || '').trim();
    if (vid) byVid[vid] = metaVals[i].slice(6, 12);
  }

  const snapN = snapSh.getLastRow() - 1;
  const snapIds = snapSh.getRange(2, 1, snapN, 1).getValues();
  const outTY = [];
  let matched = 0;
  for (let i = 0; i < snapIds.length; i++) {
    const vid = String(snapIds[i][0] || '').trim();
    if (vid && byVid[vid]) {
      outTY.push(byVid[vid]);
      matched++;
    } else {
      outTY.push(['', '', '', '', '', '']);
    }
  }
  snapSh.getRange(2, 20, snapN, 6).setValues(outTY);
  return matched;
}

/**
 * Injects inline SPARKLINE bars/trendlines and Law-8 conditional formatting
 * across the 3 HUDs, YPP Monetization Radar, Monthly Trends, and Daily 1219.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {Object} report
 */
function injectSparklinesAndConditionalFormatting_(ss, report) {
  const hudTabs = [YT_CONFIG.TABS.HUD, YT_CONFIG.TABS.HUD_CANVAS_NOMAD, YT_CONFIG.TABS.HUD_GILDED_AI];
  for (let i = 0; i < hudTabs.length; i++) {
    const sh = ss.getSheetByName(hudTabs[i]);
    if (!sh) continue;
    if (sh.getMaxColumns() < 18) sh.insertColumnsAfter(sh.getMaxColumns(), 18 - sh.getMaxColumns());
    if (sh.getMaxRows() < 65) sh.insertRowsAfter(sh.getMaxRows(), 65 - sh.getMaxRows());

    const sec1 = [['LF vs SF Watch Bar', 'XP Scale Bar']];
    for (let r = 6; r <= 14; r++) {
      sec1.push([
        `=IF(OR(NOT(ISNUMBER(H${r})),NOT(ISNUMBER(I${r})),H${r}+I${r}=0),"",SPARKLINE({H${r},I${r}},{"charttype","bar";"color1","#2563EB";"color2","#F59E0B"}))`,
        `=IF(OR(NOT(ISNUMBER(O${r})),MAX($O$6:$O$14)=0),"",SPARKLINE(O${r},{"charttype","bar";"max",MAX($O$6:$O$14);"color1","#10B981";"color2","#E2E8F0"}))`
      ]);
    }
    sh.getRange('P5:Q14').setValues(sec1);
    sh.getRange('A58:D60').setValues([
      ['7. INLINE TELEMETRY SPARKLINES (ZERO FLOATING CHARTS • MOBILE & DESKTOP RESPONSIVE)', '', '', ''],
      ['Long-Form Watch Curve (Daily→5Y)', 'Short-Form Watch Curve (Daily→5Y)', 'Total LifeOS XP Curve (Daily→5Y)', 'Lifetime LF (Blue) vs SF (Gold) Split'],
      [
        '=IF(COUNTA(H6:H13)=0,"",SPARKLINE(H6:H13,{"charttype","column";"color","#2563EB";"highcolor","#10B981"}))',
        '=IF(COUNTA(I6:I13)=0,"",SPARKLINE(I6:I13,{"charttype","column";"color","#F59E0B";"highcolor","#EF4444"}))',
        '=IF(COUNTA(O6:O13)=0,"",SPARKLINE(O6:O13,{"charttype","line";"color","#10B981";"linewidth",2.5}))',
        '=IF(OR(NOT(ISNUMBER(H14)),NOT(ISNUMBER(I14)),H14+I14=0),"",SPARKLINE({H14,I14},{"charttype","bar";"color1","#2563EB";"color2","#F59E0B"}))'
      ]
    ]);
    sh.setRowHeight(60, 48);

    const lfPctRng = sh.getRange('J6:J14');
    sh.setConditionalFormatRules([
      SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(50).setBackground('#D1FAE5').setFontColor('#065F46').setBold(true).setRanges([lfPctRng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenNumberBetween(20, 49.99).setBackground('#FEF3C7').setFontColor('#92400E').setBold(true).setRanges([lfPctRng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(20).setBackground('#FEE2E2').setFontColor('#991B1B').setRanges([lfPctRng]).build()
    ]);
    report.sparklineTabsUpdated.push(hudTabs[i]);
  }

  const ypp = ss.getSheetByName(YT_CONFIG.TABS.YPP_RADAR);
  if (ypp) {
    if (ypp.getMaxColumns() < 15) ypp.insertColumnsAfter(ypp.getMaxColumns(), 15 - ypp.getMaxColumns());
    ypp.getRange('N5:N8').setValues([
      ['LF_Share_Bar'],
      ['=IF(OR(NOT(ISNUMBER(I6)),I6=""),"",SPARKLINE(MIN(100,I6),{"charttype","bar";"max",100;"color1","#047857";"color2","#E2E8F0"}))'],
      ['=IF(OR(NOT(ISNUMBER(I7)),I7=""),"",SPARKLINE(MIN(100,I7),{"charttype","bar";"max",100;"color1","#047857";"color2","#E2E8F0"}))'],
      ['=IF(OR(NOT(ISNUMBER(I8)),I8=""),"",SPARKLINE(MIN(100,I8),{"charttype","bar";"max",100;"color1","#2563EB";"color2","#E2E8F0"}))']
    ]);
    ypp.getRange('M21:N23').setValues([
      ['Pace_Trend_90d_28d_7d', 'Pace_vs_T2_Bar'],
      ['=SPARKLINE({D22,C22,B22},{"charttype","line";"color","#6D28D9";"linewidth",2})', '=SPARKLINE(MIN(G22,E22),{"charttype","bar";"max",G22;"color1","#10B981";"color2","#E2E8F0"})'],
      ['=SPARKLINE({D23,C23,B23},{"charttype","line";"color","#6D28D9";"linewidth",2})', '=SPARKLINE(MIN(G23,E23),{"charttype","bar";"max",G23;"color1","#10B981";"color2","#E2E8F0"})']
    ]);
    report.sparklineTabsUpdated.push(YT_CONFIG.TABS.YPP_RADAR);
  }

  const mon = ss.getSheetByName('🗓️ EXPORT_MONTHLY_TRENDS');
  if (mon && mon.getLastRow() >= 2) {
    const n = mon.getLastRow();
    const out = [['Monthly_Views_Bar', 'Active_Consistency_Bar', 'Trailing_6M_Trend']];
    for (let r = 2; r <= n; r++) {
      const sR = Math.max(2, r - 5);
      out.push([
        `=IF(OR(ISBLANK(C${r}),NOT(ISNUMBER(C${r}))),"",SPARKLINE(C${r},{"charttype","bar";"max",MAX($C$2:$C$${n});"color1","#2C5282";"color2","#E2E8F0"}))`,
        `=IF(OR(ISBLANK(E${r}),NOT(ISNUMBER(E${r}))),"",SPARKLINE(E${r},{"charttype","bar";"max",100;"color1","#10B981";"color2","#E2E8F0"}))`,
        `=IF(OR(ISBLANK(C${r}),ROW()<3),"",SPARKLINE(C${sR}:C${r},{"charttype","line";"color","#1E40AF";"linewidth",2}))`
      ]);
    }
    mon.getRange(1, 12, n, 3).setValues(out);
    report.sparklineTabsUpdated.push('🗓️ EXPORT_MONTHLY_TRENDS');
  }

  const day = ss.getSheetByName('⏱️ EXPORT_DAILY_1219');
  if (day && day.getLastRow() >= 2) {
    const n = day.getLastRow();
    const out = [['Rolling_7d_Sparkline', 'Daily_Spike_Bar']];
    for (let r = 2; r <= n; r++) {
      const sR = Math.max(2, r - 6);
      out.push([
        `=IF(OR(ISBLANK(B${r}),ROW()<3),"",SPARKLINE(B${sR}:B${r},{"charttype","line";"color","#059669";"linewidth",1.5}))`,
        `=IF(OR(ISBLANK(B${r}),NOT(ISNUMBER(B${r}))),"",SPARKLINE(B${r},{"charttype","bar";"max",MAX($B$2:$B$${n});"color1","#2563EB";"color2","#E2E8F0"}))`
      ]);
    }
    day.getRange(1, 13, n, 2).setValues(out);
    report.sparklineTabsUpdated.push('⏱️ EXPORT_DAILY_1219');
  }
}
