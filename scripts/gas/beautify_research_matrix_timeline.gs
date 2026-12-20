/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX TIMELINE BEAUTIFIER & 14_TIMELINE_VISUAL
 * File: beautify_research_matrix_timeline.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Beautifies `07_Timeline_Events` and builds a zero-merged (Law 8) dynamic
 * `14_Timeline_Visual` chronological rail with KPI strip, live `=NOW()`,
 * blank-safe formulas (`TRIM(...&"")=""`), and event-type badges covering
 * both canonical tags (Leak, Origin, Inflection, Rebuttal, Echo) and live
 * event taxonomy (Physical, Viral, Narrative, Resurgence, Media, Polling).
 * ============================================================================
 */

function runBeautifyTimeline() {
  beautifyTimeline(SpreadsheetApp.getActiveSpreadsheet());
}

function beautifyTimeline(ss) {
  const targetSs = ss || SpreadsheetApp.getActiveSpreadsheet();
  const timeline = targetSs.getSheetByName('07_Timeline_Events');
  if (!timeline) throw new Error('Missing 07_Timeline_Events tab.');

  const lastRow = Math.max(timeline.getLastRow(), 2);
  const lastCol = Math.max(timeline.getLastColumn(), 10);

  // Header & layout polish on 07_Timeline_Events
  timeline.setFrozenRows(1);
  timeline.setFrozenColumns(2);
  timeline.setHiddenGridlines(true);
  timeline
    .getRange(1, 1, 1, lastCol)
    .setBackground('#0F172A')
    .setFontColor('#F8FAFC')
    .setFontWeight('bold')
    .setFontFamily('Inter')
    .setVerticalAlignment('middle');
  timeline.setRowHeight(1, 32);

  const widths = [110, 105, 125, 115, 190, 230, 185, 200, 175, 360];
  widths.forEach(function (w, i) {
    if (i < lastCol) timeline.setColumnWidth(i + 1, w);
  });

  if (lastRow >= 2) {
    const body = timeline.getRange(2, 1, lastRow - 1, lastCol);
    body.setVerticalAlignment('top').setWrap(true).setFontFamily('Inter').setFontSize(10);
    timeline.setRowHeights(2, lastRow - 1, 54);
    for (let r = 2; r <= lastRow; r++) {
      timeline.getRange(r, 1, 1, lastCol).setBackground(((r - 2) % 2 === 0) ? '#FFFFFF' : '#F8FAFC');
    }
  }

  // Event-type badges on 07_Timeline_Events!E2:E500
  applyTimelineEventBadges_(timeline, timeline.getRange('E2:E500'));

  // Build 14_Timeline_Visual (Law 8: Zero Merged Cells + Top KPI Ribbon + 60-row Blank-Safe Rail)
  const vis = targetSs.getSheetByName('14_Timeline_Visual') || targetSs.insertSheet('14_Timeline_Visual');
  vis.clear();
  vis.setHiddenGridlines(true);

  vis.getRange('A1:G1')
    .setBackground('#0F172A')
    .setFontColor('#F8FAFC')
    .setFontWeight('bold')
    .setFontFamily('Inter')
    .setFontSize(12);
  vis.getRange('A1').setValue('⏳ RESEARCH MATRIX — CHRONOLOGICAL TIMELINE RAIL (v3.7.7 • ZERO MERGED CELLS)');
  vis.setRowHeight(1, 32);

  vis.getRange('A2:G2')
    .setValues([[
      'Events_Logged', 'Topics_Tracked', 'High_Impact_Incidents', 'Viral_Or_Inflection',
      'Narrative_Or_Origin', 'Echo_Or_Resurgence', 'Last_Synced_UTC'
    ]])
    .setBackground('#1E293B')
    .setFontColor('#F8FAFC')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  vis.setRowHeight(2, 24);

  vis.getRange('A3:G3')
    .setValues([[
      '=COUNTIF(\'07_Timeline_Events\'!F2:F500,"?*")',
      '=IFERROR(COUNTA(UNIQUE(FILTER(\'07_Timeline_Events\'!B2:B500,\'07_Timeline_Events\'!B2:B500<>""))),0)',
      '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Leak*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Physical*")',
      '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Inflection*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Viral*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Media*")',
      '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Origin*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Narrative*")',
      '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Echo*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Resurgence*")',
      '=NOW()'
    ]])
    .setBackground('#F1F5F9')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  vis.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm');
  vis.setRowHeight(3, 26);

  vis.getRange('A5:G5')
    .setValues([['Date', 'Topic', 'Type', 'Rail', 'Milestone', 'Location', 'Source']])
    .setBackground('#0F172A')
    .setFontColor('#F8FAFC')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  vis.setRowHeight(5, 26);
  vis.setFrozenRows(5);

  const formulaRows = [];
  for (let r = 0; r < 60; r++) {
    const srcRow = r + 2;
    formulaRows.push([
      '=IF(TRIM(\'07_Timeline_Events\'!C' + srcRow + '&"")="","",\'07_Timeline_Events\'!C' + srcRow + ')',
      '=IF(TRIM(\'07_Timeline_Events\'!B' + srcRow + '&"")="","",\'07_Timeline_Events\'!B' + srcRow + ')',
      '=IF(TRIM(\'07_Timeline_Events\'!E' + srcRow + '&"")="","",\'07_Timeline_Events\'!E' + srcRow + ')',
      '=IF(TRIM(\'07_Timeline_Events\'!F' + srcRow + '&"")="","","●━━▶")',
      '=IF(TRIM(\'07_Timeline_Events\'!F' + srcRow + '&"")="","",\'07_Timeline_Events\'!F' + srcRow + ')',
      '=IF(TRIM(\'07_Timeline_Events\'!G' + srcRow + '&"")="","",\'07_Timeline_Events\'!G' + srcRow + ')',
      '=IF(TRIM(\'07_Timeline_Events\'!I' + srcRow + '&"")="","",\'07_Timeline_Events\'!I' + srcRow + ')'
    ]);
    vis.setRowHeight(6 + r, 32);
  }
  vis.getRange('A6:G65').setFormulas(formulaRows).setVerticalAlignment('middle').setWrap(true).setFontFamily('Inter').setFontSize(10);
  vis.getRange('D6:D65').setHorizontalAlignment('center').setFontColor('#2563EB').setFontWeight('bold');
  vis.getRange('A6:B65').setHorizontalAlignment('center').setFontWeight('bold');

  applyTimelineEventBadges_(vis, vis.getRange('C6:C65'));

  [135, 110, 195, 85, 290, 210, 200].forEach(function (w, i) { vis.setColumnWidth(i + 1, w); });
}

function applyTimelineEventBadges_(sheet, range) {
  const specs = [
    ['Leak', '#FEE2E2', '#991B1B'],
    ['Physical', '#FEE2E2', '#991B1B'],
    ['Origin', '#DBEAFE', '#1E40AF'],
    ['Narrative', '#DBEAFE', '#1E40AF'],
    ['Inflection', '#FEF3C7', '#92400E'],
    ['Viral', '#FEF3C7', '#92400E'],
    ['Media', '#FEF3C7', '#92400E'],
    ['Rebuttal', '#DCFCE7', '#166534'],
    ['Polling', '#DCFCE7', '#166534'],
    ['Echo', '#EDE9FE', '#5B21B6'],
    ['Resurgence', '#EDE9FE', '#5B21B6']
  ];
  const rules = specs.map(function (s) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains(s[0])
      .setBackground(s[1])
      .setFontColor(s[2])
      .setBold(true)
      .setRanges([range])
      .build();
  });
  sheet.setConditionalFormatRules(rules);
}
