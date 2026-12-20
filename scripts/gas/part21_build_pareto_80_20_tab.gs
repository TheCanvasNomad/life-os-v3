/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 21: 23_PARETO_80_20 SIGNAL / NOISE QUARANTINE ENGINE
 * File: scripts/gas/part21_build_pareto_80_20_tab.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Builds Law 8 compliant `23_Pareto_80_20` (zero merged cells, live `=NOW()`,
 * 8-metric KPI bar, color-coded Verdict & Noise Routing badges) gated by
 * `22_Falsification_Engine` verdicts (`FK`) and `02_Master_Chart` signal/noise
 * columns (`DS`, `DT`):
 *   - Uses exact Master Chart column bound (`A2:FK200`) instead of `ZZ`.
 *   - Guards `Noise_Routing` with `ISNUMBER(D)` so topics with blank
 *     `truth_probability_score` show `PENDING_TRUTH_SCORE` rather than falsely
 *     quarantining via `N("") = 0 < 35`.
 */

function part21_BuildPareto8020Tab() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const fals = ss.getSheetByName('22_Falsification_Engine');
  if (!master || !fals) throw new Error('Missing 02_Master_Chart or 22_Falsification_Engine.');

  const lastCol = Math.max(master.getLastColumn(), 1);
  const lastColLet = numToCol_(lastCol);
  const mH = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const col = name => numToCol_(mH.indexOf(name) + 1);

  const cTopic = col('topic_id');
  const cName  = col('term_or_topic');
  const cCore  = col('verified_core_facts');
  const cNoise = col('unverified_noise');
  const cTruth = col('truth_probability_score');
  const cVer   = col('falsification_verdict');

  const tab = ss.getSheetByName('23_Pareto_80_20') || ss.insertSheet('23_Pareto_80_20');
  tab.clear();
  tab.setHiddenGridlines(true);

  // Law 8 executive banner + live 8-metric KPI strip
  tab.getRange('A1:H1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  tab.getRange('A1').setValue('🎯 23_PARETO_80_20 — SIGNAL vs. QUARANTINED NOISE GATE (DRIVEN BY 22_FALSIFICATION_ENGINE)');
  tab.getRange('A2:H2').setValues([[
    'Topics_Routed', 'Keep_80_Core', 'Quarantine_20', 'Pending_Truth',
    'Core_Signal_Logged', 'Noise_Flagged', 'Mean_Truth_Pct', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  tab.getRange('A3:H3').setFormulas([[
    '=COUNTIF(A6:A45,"?*")',
    '=COUNTIF(G6:G45,"KEEP_80_CORE_PLUS_FLAGGED_20")',
    '=COUNTIF(G6:G45,"QUARANTINE_20_PCT")',
    '=COUNTIF(G6:G45,"PENDING_TRUTH_SCORE")',
    '=COUNTIF(E6:E45,"?*")',
    '=COUNTIF(F6:F45,"?*")',
    '=IFERROR(ROUND(AVERAGE(D6:D45),1),0)',
    '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  tab.getRange('G3').setNumberFormat('0.0"%"');
  tab.getRange('H3').setNumberFormat('yyyy-mm-dd hh:mm');

  tab.getRange('A5:H5').setValues([[
    'topic_id', 'term_or_topic', 'Verdict_Gate', 'Truth_Pct',
    '80%_Core_Signal', '20%_Quarantined_Noise', 'Noise_Routing', 'Gate_Reason'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold').setWrap(true);
  tab.setFrozenRows(5);

  tab.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT ' + [cTopic, cName, cVer, cTruth, cCore, cNoise].join(',') +
    ' WHERE ' + cName + ' IS NOT NULL AND ' + cName + ' <> \'\' ORDER BY ' + cTruth + ' DESC, ' + cTopic + ' ASC",0),"")'
  );

  const rows = 40;
  const ghForms = [];
  for (let r = 6; r <= rows + 5; r++) {
    ghForms.push([
      '=IF(TRIM($A' + r + '&"")="","",IF(NOT(ISNUMBER(D' + r + ')),"PENDING_TRUTH_SCORE",IF(OR(C' + r + '="DUAL_FAILURE / GAP",D' + r + '<35),"QUARANTINE_20_PCT","KEEP_80_CORE_PLUS_FLAGGED_20")))',
      '=IF(TRIM($A' + r + '&"")="","",IF(C' + r + '="DUAL_FAILURE / GAP","Failed symmetry / missing proof gates",IF(C' + r + '="H0_SURVIVES","Official account survived; H1 in 20% noise",IF(C' + r + '="H1_SURVIVES","Corroborated alternative; H0 gaps flagged","Asymmetric contest; isolate unverified noise"))))'
    ]);
  }
  tab.getRange(6, 7, rows, 2).setFormulas(ghForms);
  tab.getRange('A6:H45').setWrap(true).setVerticalAlignment('top');
  tab.getRange('C6:D45').setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  tab.getRange('G6:G45').setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  [105, 230, 170, 95, 290, 290, 220, 250].forEach((w, i) => tab.setColumnWidth(i + 1, w));

  const vRange = tab.getRange('C6:C45');
  const rRange = tab.getRange('G6:G45');
  tab.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('H0_SURVIVES').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('H1_SURVIVES').setBackground('#ede9fe').setFontColor('#5b21b6').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ASYMMETRIC_CONTEST').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('DUAL_FAILURE / GAP').setBackground('#fee2e2').setFontColor('#991b1b').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('KEEP_80_CORE_PLUS_FLAGGED_20').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([rRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('QUARANTINE_20_PCT').setBackground('#fee2e2').setFontColor('#991b1b').setBold(true).setRanges([rRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('PENDING_TRUTH_SCORE').setBackground('#f1f5f9').setFontColor('#475569').setBold(true).setRanges([rRange]).build()
  ]);

  SpreadsheetApp.flush();
  ss.toast('Part 21 done: 23_Pareto_80_20 live and gated by 22_Falsification_Engine.', 'LifeOS', 6);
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
