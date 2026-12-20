/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 3: 14_TIMELINE_VISUAL CHRONOLOGICAL RAIL
 * File: scripts/gas/part03_timeline_visual.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Rebuilds `14_Timeline_Visual` as a Law 8 compliant (zero merged cells,
 * live =NOW(), 6-metric KPI bar) dynamic chronological rail reading live
 * from `07_Timeline_Events`:
 *   - Uses real `07_Timeline_Events` column mapping:
 *       A=event_id, B=topic_id, C=event_date, E=event_type,
 *       F=event_title/milestone, G=location, I=source
 *   - Wraps mixed numeric/text dates (`2016-03-01`, `Late 2016`, `2020`) in
 *     `TO_TEXT(...)` + numeric `Year*100+Month` sort key so Google Sheets
 *     `QUERY` never drops text dates or turns dates into serial numbers.
 */

function part03_TimelineVisual() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('14_Timeline_Visual') || ss.insertSheet('14_Timeline_Visual');

  sh.clear();
  sh.setHiddenGridlines(true);

  // Row 1: Executive Title Banner (Law 8: zero merged cells)
  sh.getRange('A1:G1')
    .setBackground('#0f172a')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setFontSize(12)
    .setVerticalAlignment('middle');
  sh.getRange('A1').setValue(
    '⏳ RESEARCH MATRIX — CHRONOLOGICAL TIMELINE RAIL (DYNAMIC CHRONO ORDER • ZERO MERGED)'
  );
  sh.setRowHeight(1, 34);

  // Row 2-3: Live KPI Telemetry Strip
  sh.getRange('A2:G2').setValues([[
    'Events_Logged',
    'Topics_Tracked',
    'High_Impact_Incidents',
    'Viral_Or_Inflection',
    'Narrative_Or_Origin',
    'Echo_Or_Resurgence',
    'Last_Synced_UTC'
  ]])
    .setBackground('#e2e8f0')
    .setFontColor('#0f172a')
    .setFontWeight('bold')
    .setFontSize(9)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sh.setRowHeight(2, 22);

  sh.getRange('A3:G3').setFormulas([[
    '=COUNTIF(\'07_Timeline_Events\'!F2:F500,"?*")',
    '=IFERROR(COUNTA(UNIQUE(FILTER(\'07_Timeline_Events\'!B2:B500,\'07_Timeline_Events\'!B2:B500<>""))),0)',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Leak*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Physical*")',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Inflection*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Viral*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Media*")',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Origin*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Narrative*")',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Echo*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Resurgence*")',
    '=NOW()'
  ]])
    .setBackground('#f8fafc')
    .setFontColor('#0f172a')
    .setFontWeight('bold')
    .setFontSize(11)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm');
  sh.setRowHeight(3, 28);

  // Row 4: Visual spacer
  sh.setRowHeight(4, 10);

  // Row 5: Table Header
  sh.getRange('A5:G5').setValues([[
    'Date', 'Topic', 'Type', 'Rail', 'Milestone', 'Location', 'Source'
  ]])
    .setBackground('#1e293b')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setRowHeight(5, 30);
  sh.setFrozenRows(5);

  // Row 6: Dynamic chronological spill (mixed ISO + fuzzy text dates via TO_TEXT + Year*100+Month)
  const chronoFormula =
    '=IFERROR(QUERY(SORT(FILTER(ARRAYFORMULA({' +
    'TO_TEXT(\'07_Timeline_Events\'!C2:C200),' +
    '\'07_Timeline_Events\'!B2:B200,' +
    '\'07_Timeline_Events\'!E2:E200,' +
    'IF(\'07_Timeline_Events\'!F2:F200="","","●━━▶"),' +
    '\'07_Timeline_Events\'!F2:F200,' +
    '\'07_Timeline_Events\'!G2:G200,' +
    '\'07_Timeline_Events\'!I2:I200,' +
    '(IFERROR(VALUE(REGEXEXTRACT(TO_TEXT(\'07_Timeline_Events\'!C2:C200),"\\\\d{4}")),9999)*100)+' +
    'IF(REGEXMATCH(TO_TEXT(\'07_Timeline_Events\'!C2:C200),"\\\\d{4}-\\\\d{2}"),' +
    'IFERROR(VALUE(REGEXEXTRACT(TO_TEXT(\'07_Timeline_Events\'!C2:C200),"\\\\d{4}-(\\\\d{2})")),0),' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"jan"),1,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"feb|early"),2,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"mar"),3,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"apr"),4,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"may"),5,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"jun|mid"),6,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"jul"),7,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"aug"),8,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"sep"),9,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"oct"),10,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"nov|late"),11,' +
    'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"dec"),12,0)))))))))))))' +
    '}), \'07_Timeline_Events\'!C2:C200<>""),8,TRUE),' +
    '"SELECT Col1,Col2,Col3,Col4,Col5,Col6,Col7",0),"No dated events yet")';

  sh.getRange('A6').setFormula(chronoFormula);

  // Column widths & body styling
  [135, 110, 195, 72, 290, 210, 200].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange('A6:G200').setVerticalAlignment('middle').setWrap(true);
  sh.getRange('D6:D200').setHorizontalAlignment('center').setFontColor('#2563eb').setFontWeight('bold');
  sh.getRange('A6:B200').setHorizontalAlignment('center').setFontWeight('bold');

  SpreadsheetApp.flush();
  ss.toast('Part 3 done: 14_Timeline_Visual live-sorted chronologically (Law 8 compliant).', 'LifeOS', 4);
}
