/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 20: POPPERIAN H0 vs. H1 FALSIFICATION ENGINE
 * File: scripts/gas/part20_build_falsification_engine.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Appends `h0_disproof_test`, `h1_disproof_test`, and live formula-driven
 *    `falsification_verdict` (`FI:FK`, taking `02_Master_Chart` to `167` cols),
 *    using `ISNUMBER(AV)` + `TO_TEXT(...)` guards so blank truth scores never
 *    falsely trigger `H1_SURVIVES` via `N("") = 0`.
 * 2. Builds Law 8 compliant `22_Falsification_Engine` (zero merged cells,
 *    live `=NOW()`, 9-metric KPI bar, exact `A2:FK200` `QUERY` spill, and
 *    color-coded conditional badges).
 * 3. Appends the color-coded 4-tile Falsification Verdict KPI strip onto
 *    `01_Dashboard` (`R13:R15`).
 */

function part20_BuildFalsificationEngine() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const dash = ss.getSheetByName('01_Dashboard');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  // 1. Append 3 new columns to 02_Master_Chart if missing
  const newCols = ['h0_disproof_test', 'h1_disproof_test', 'falsification_verdict'];
  const existingHeaders = master
    .getRange(1, 1, 1, Math.max(master.getLastColumn(), 1))
    .getValues()[0]
    .map(h => String(h || '').trim());
  const toAdd = newCols.filter(h => existingHeaders.indexOf(h) === -1);
  if (toAdd.length) {
    if (master.getMaxColumns() < existingHeaders.length + toAdd.length) {
      master.insertColumnsAfter(master.getMaxColumns(), existingHeaders.length + toAdd.length - master.getMaxColumns());
    }
    master.getRange(1, existingHeaders.length + 1, 1, toAdd.length)
      .setValues([toAdd])
      .setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setWrap(true);
  }

  const lastCol = master.getLastColumn();
  const lastColLet = numToCol_(lastCol);
  const mH = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const col = name => numToCol_(mH.indexOf(name) + 1);
  const rows = 40;

  const cTopic = col('topic_id');
  const cName  = col('term_or_topic');
  const cOff   = col('official_narrative');
  const cAlt   = col('alternative_theory');
  const cDis   = col('disproof_condition');
  const cTruth = col('truth_probability_score');
  const cGap   = col('narrative_gap');
  const cVer   = col('falsification_verdict');
  const cH0    = col('h0_disproof_test');
  const cH1    = col('h1_disproof_test');

  // Formula-driven verdict with ISNUMBER + TO_TEXT guards (prevents blank truth -> 0 false H1_SURVIVES)
  const vForms = [];
  for (let r = 2; r <= rows + 1; r++) {
    vForms.push([
      '=IF(TRIM($' + cTopic + r + '&"")="","",' +
      'IF(AND(LEN(TRIM(TO_TEXT(' + cOff + r + ')))<8,LEN(TRIM(TO_TEXT(' + cAlt + r + ')))<8),"DUAL_FAILURE / GAP",' +
      'IF(AND(ISNUMBER(' + cTruth + r + '),' + cTruth + r + '>=70,LEN(TRIM(TO_TEXT(' + cDis + r + ')))>=8),"H0_SURVIVES",' +
      'IF(AND(ISNUMBER(' + cTruth + r + '),' + cTruth + r + '<=35,LEN(TRIM(TO_TEXT(' + cGap + r + ')))>=8),"H1_SURVIVES","ASYMMETRIC_CONTEST"))))'
    ]);
  }
  master.getRange(2, mH.indexOf('falsification_verdict') + 1, rows, 1).setFormulas(vForms);

  // 2. Build Law 8 compliant 22_Falsification_Engine
  const eng = ss.getSheetByName('22_Falsification_Engine') || ss.insertSheet('22_Falsification_Engine');
  eng.clear();
  eng.setHiddenGridlines(true);

  eng.getRange('A1:I1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  eng.getRange('A1').setValue('⚖️ 22_FALSIFICATION_ENGINE — POPPERIAN H0 vs. H1 STRESS-TEST MATRIX (v3.7.7)');
  eng.getRange('A2:I2').setValues([[
    'Topics_Tested', 'H0_SURVIVES', 'H1_SURVIVES', 'ASYMMETRIC_CONTEST',
    'DUAL_FAILURE / GAP', 'H0_Tests_Logged', 'H1_Tests_Logged', 'Mean_Truth_Pct', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  eng.getRange('A3:I3').setFormulas([[
    '=COUNTIF(A6:A45,"?*")',
    '=COUNTIF(I6:I45,"H0_SURVIVES")',
    '=COUNTIF(I6:I45,"H1_SURVIVES")',
    '=COUNTIF(I6:I45,"ASYMMETRIC_CONTEST")',
    '=COUNTIF(I6:I45,"DUAL_FAILURE / GAP")',
    '=COUNTIF(E6:E45,"?*")',
    '=COUNTIF(F6:F45,"?*")',
    '=IFERROR(ROUND(AVERAGE(H6:H45),1),0)',
    '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  eng.getRange('H3').setNumberFormat('0.0"%"');
  eng.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm');

  eng.getRange('A5:I5').setValues([[
    'topic_id', 'term_or_topic', 'H0 (Official Narrative)', 'H1 (Alternative Theory)',
    'H0 Disproof Test', 'H1 Disproof Test', 'General Disproof Condition',
    'Truth % (Empirical)', 'Verdict_Status'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold').setWrap(true);
  eng.setFrozenRows(5);

  eng.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT ' + [cTopic, cName, cOff, cAlt, cH0, cH1, cDis, cTruth, cVer].join(',') +
    ' WHERE ' + cName + ' IS NOT NULL AND ' + cName + ' <> \'\' ORDER BY ' + cVer + ' ASC, ' + cTopic + ' ASC",0),"")'
  );
  eng.getRange('A6:I45').setWrap(true).setVerticalAlignment('top');
  eng.getRange('H6:I45').setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  [105, 220, 260, 260, 200, 200, 220, 105, 175].forEach((w, i) => eng.setColumnWidth(i + 1, w));

  const vRange = eng.getRange('I6:I45');
  eng.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('H0_SURVIVES').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('H1_SURVIVES').setBackground('#ede9fe').setFontColor('#5b21b6').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ASYMMETRIC_CONTEST').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('DUAL_FAILURE / GAP').setBackground('#fee2e2').setFontColor('#991b1b').setBold(true).setRanges([vRange]).build()
  ]);

  // 3. Upsert 4-tile Falsification Verdict KPI strip on 01_Dashboard (rows 13..15)
  if (dash) {
    dash.getRange('A13:D13').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold');
    dash.getRange('A13').setValue('⚖️ POPPERIAN FALSIFICATION VERDICT SUMMARY (22_Falsification_Engine)');
    dash.getRange('A14:D14')
      .setValues([['H0_SURVIVES', 'H1_SURVIVES', 'ASYMMETRIC_CONTEST', 'DUAL_FAILURE / GAP']])
      .setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
    dash.getRange('A15:D15').setFormulas([[
      '=COUNTIF(\'22_Falsification_Engine\'!I6:I500,"H0_SURVIVES")',
      '=COUNTIF(\'22_Falsification_Engine\'!I6:I500,"H1_SURVIVES")',
      '=COUNTIF(\'22_Falsification_Engine\'!I6:I500,"ASYMMETRIC_CONTEST")',
      '=COUNTIF(\'22_Falsification_Engine\'!I6:I500,"DUAL_FAILURE / GAP")'
    ]]).setFontSize(14).setFontWeight('bold').setHorizontalAlignment('center');
    dash.getRange('A15').setBackground('#dcfce7').setFontColor('#166534');
    dash.getRange('B15').setBackground('#ede9fe').setFontColor('#5b21b6');
    dash.getRange('C15').setBackground('#fef3c7').setFontColor('#92400e');
    dash.getRange('D15').setBackground('#fee2e2').setFontColor('#991b1b');
  }

  SpreadsheetApp.flush();
  ss.toast('Part 20 done: 22_Falsification_Engine & 01_Dashboard 4-tile KPI strip live.', 'LifeOS', 6);
}

function numToCol_(n) {
  let s = '';
  let num = n;
  while (num > 0) {
    const m = (num - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    num = Math.floor((num - m) / 26);
  }
  return s;
}
