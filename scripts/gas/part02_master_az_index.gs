/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 2: 15_MASTER_AZ_INDEX LIVE A–Z DIRECTORY
 * File: scripts/gas/part02_master_az_index.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Rebuilds `15_Master_AZ_Index` as a Law 8 compliant (zero merged cells,
 * live =NOW(), frozen executive header + KPI strip) dynamic A–Z QUERY
 * directory fed by `All_Entities_Index!A2:I` with a class filter dropdown
 * (`ALL`, `Theory`, `Person`, `Place`, `Thing`) in `B2`.
 */

function part02_MasterAZIndex() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('15_Master_AZ_Index') || ss.insertSheet('15_Master_AZ_Index');

  // Preserve current filter selection if valid, default to ALL
  const currentFilter = String(sh.getRange('B2').getValue() || 'ALL').trim();
  const allowedClasses = ['ALL', 'Theory', 'Person', 'Place', 'Thing'];
  const activeFilter = allowedClasses.indexOf(currentFilter) !== -1 ? currentFilter : 'ALL';

  sh.clear();
  sh.setHiddenGridlines(false);

  // Row 1: Executive Title Banner (Law 8: zero merged cells)
  sh.getRange('A1:I1')
    .setBackground('#0f172a')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setFontSize(12)
    .setVerticalAlignment('middle');
  sh.getRange('A1').setValue(
    '🔤 15_MASTER_AZ_INDEX — UNIFIED A–Z SORTABLE & FILTERABLE MASTER DIRECTORY (v3.7.7)'
  );
  sh.setRowHeight(1, 34);

  // Row 2: Interactive Filter Dropdown + Live KPI Telemetry Strip
  sh.getRange('A2:I2').setValues([[
    'Filter Class:',
    activeFilter,
    'Matching:',
    '=COUNTIF(B5:B500,"?*")',
    'Theories:',
    '=COUNTIF(C5:C500,"Theory")',
    'Entities:',
    '=COUNTIF(C5:C500,"Person")+COUNTIF(C5:C500,"Place")+COUNTIF(C5:C500,"Thing")',
    '=NOW()'
  ]]);
  sh.getRange('A2:I2')
    .setBackground('#e2e8f0')
    .setFontColor('#0f172a')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.getRange('B2')
    .setBackground('#fef3c7')
    .setFontColor('#92400e')
    .setHorizontalAlignment('center');
  sh.getRange('D2').setHorizontalAlignment('center');
  sh.getRange('F2').setHorizontalAlignment('center');
  sh.getRange('H2').setHorizontalAlignment('center');
  sh.getRange('I2').setNumberFormat('yyyy-mm-dd hh:mm').setHorizontalAlignment('right');
  sh.setRowHeight(2, 28);

  const classRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(allowedClasses, true)
    .setAllowInvalid(false)
    .build();
  sh.getRange('B2').setDataValidation(classRule);

  // Row 3: Visual spacer
  sh.setRowHeight(3, 10);

  // Row 4: Table Header
  sh.getRange('A4:I4').setValues([[
    'entity_id',
    'name_az',
    'entity_class',
    'subtype_or_role',
    'key_note',
    'belief_pct',
    'engine_score_pct',
    'calibration_gap',
    'dynamic_echelon'
  ]])
    .setBackground('#1e293b')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setRowHeight(4, 30);
  sh.setFrozenRows(4);

  // Row 5: Single-cell dynamic A–Z QUERY spill (case-insensitive)
  sh.getRange('A5').setFormula(
    '=IFERROR(QUERY(All_Entities_Index!A2:I,' +
    '"SELECT A,B,C,D,E,F,G,H,I WHERE B IS NOT NULL AND B <> \'\' "&' +
    'IF(B2="ALL","","AND C = \'"&B2&"\' ")&' +
    '"ORDER BY LOWER(B) ASC",0),"No matching records")'
  );

  // Column widths & numeric alignment
  [120, 260, 120, 195, 360, 105, 125, 125, 155].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange('F5:H200').setNumberFormat('0').setHorizontalAlignment('center');
  sh.getRange('C5:C200').setHorizontalAlignment('center');
  sh.getRange('I5:I200').setHorizontalAlignment('center');

  // Conditional formatting for entity_class badges
  const classRange = sh.getRange('C5:C200');
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Theory').setBackground('#ede9fe').setFontColor('#5b21b6').setBold(true).setRanges([classRange]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Person').setBackground('#dbeafe').setFontColor('#1e40af').setBold(true).setRanges([classRange]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Place').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([classRange]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Thing').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([classRange]).build()
  ];
  sh.setConditionalFormatRules(rules);

  SpreadsheetApp.flush();
  ss.toast('Part 2 done: 15_Master_AZ_Index is live A–Z (Law 8 compliant).', 'LifeOS', 4);
}
