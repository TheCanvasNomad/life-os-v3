/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 22: 23_PARETO_80_20 EPISTEMIC NEUTRALITY ROUTING
 * File: scripts/gas/part22_upgrade_pareto_neutrality_routing.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Upgrades `23_Pareto_80_20` to an 11-column Law 8 executive routing matrix
 * combining Chomsky, Game Theory, Truth %, Falsification Verdict, and Disproof
 * Anchors to separate:
 *   - `CORE_80_SIGNAL`    (corroborated anchor; isolate residual 20% noise)
 *   - `ASYMMETRIC_WATCH`  (high filter >=75 or GT >=30 with <50% truth)
 *   - `FALSIFIED_CLAIM`   (explicit numeric Truth <=15% AND logged disproof >=8 chars)
 *   - `UNDETERMINED_GAP`  (blank Truth_Pct OR DUAL_FAILURE / GAP — never conflates
 *                          absence of evidence with evidence of absence!)
 *
 * Hardening vs. raw draft:
 *   - Uses `NOT(ISNUMBER(E))` so blank Truth_Pct rows stay in `UNDETERMINED_GAP`
 *     instead of falsely triggering `FALSIFIED_CLAIM` via `N("") = 0 <= 15`.
 *   - Guards `Epistemic_Note` (`J`) with `IF(TRIM($I6&"")="","",...)` so empty
 *     rows stay spotless.
 *   - Uses exact Master Chart column bound (`A2:FK200`) instead of `ZZ`.
 */

function part22_UpgradeParetoNeutralityRouting() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const tab = ss.getSheetByName('23_Pareto_80_20') || ss.insertSheet('23_Pareto_80_20');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const lastCol = Math.max(master.getLastColumn(), 1);
  const lastColLet = numToCol_(lastCol);
  const mH = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const col = name => numToCol_(mH.indexOf(name) + 1);

  const cTopic   = col('topic_id');
  const cName    = col('term_or_topic');
  const cChomsky = col('chomsky_score');
  const cGT      = col('game_theory_score');
  const cTruth   = col('truth_probability_score');
  const cVer     = col('falsification_verdict');
  const cCore    = col('verified_core_facts');
  const cNoise   = col('unverified_noise');
  const cDis     = col('disproof_condition');

  tab.clear();
  tab.setHiddenGridlines(true);

  if (tab.getMaxColumns() < 11) {
    tab.insertColumnsAfter(tab.getMaxColumns(), 11 - tab.getMaxColumns());
  }

  tab.getRange('A1:K1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  tab.getRange('A1').setValue('🎯 23_PARETO_80_20 — EPISTEMIC NEUTRALITY & 80/20 SIGNAL ROUTING (CHOMSKY + GAME THEORY + FALSIFICATION)');
  tab.getRange('A2:K2').setValues([[
    'Topics_Routed', 'CORE_80_SIGNAL', 'ASYMMETRIC_WATCH', 'FALSIFIED_CLAIM', 'UNDETERMINED_GAP',
    'Mean_Chomsky', 'Mean_GameTheory', 'Mean_Truth_Pct', 'Disproofs_Logged', 'Noise_Flagged', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  tab.getRange('A3:K3').setFormulas([[
    '=COUNTIF(A6:A45,"?*")',
    '=COUNTIF(I6:I45,"CORE_80_SIGNAL")',
    '=COUNTIF(I6:I45,"ASYMMETRIC_WATCH")',
    '=COUNTIF(I6:I45,"FALSIFIED_CLAIM")',
    '=COUNTIF(I6:I45,"UNDETERMINED_GAP")',
    '=IFERROR(ROUND(AVERAGE(C6:C45),1),0)',
    '=IFERROR(ROUND(AVERAGE(D6:D45),1),0)',
    '=IFERROR(ROUND(AVERAGE(E6:E45),1),0)',
    '=COUNTIF(K6:K45,"?*")',
    '=COUNTIF(H6:H45,"?*")',
    '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  tab.getRange('H3').setNumberFormat('0.0"%"');
  tab.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm');

  tab.getRange('A5:K5').setValues([[
    'topic_id', 'term_or_topic', 'Chomsky', 'GameTheory', 'Truth_Pct',
    'Verdict_Gate', '80%_Core_Signal', '20%_Quarantined_Or_Open',
    '20%_Substate', 'Epistemic_Note', 'Disproof_Anchor'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold').setWrap(true);
  tab.setFrozenRows(5);

  tab.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT ' + [cTopic, cName, cChomsky, cGT, cTruth, cVer, cCore, cNoise].join(',') +
    ' WHERE ' + cName + ' IS NOT NULL AND ' + cName + ' <> \'\' ORDER BY ' + cChomsky + ' DESC, ' + cTopic + ' ASC",0),"")'
  );

  const rows = 40;
  const ijkForms = [];
  for (let r = 6; r <= rows + 5; r++) {
    ijkForms.push([
      '=IF(TRIM($A' + r + '&"")="","",IF(OR(NOT(ISNUMBER(E' + r + ')),F' + r + '="DUAL_FAILURE / GAP"),"UNDETERMINED_GAP",IF(AND(E' + r + '<=15,LEN(TRIM(TO_TEXT(K' + r + ')))>=8),"FALSIFIED_CLAIM",IF(AND(OR(AND(ISNUMBER(C' + r + '),C' + r + '>=75),AND(ISNUMBER(D' + r + '),D' + r + '>=30)),E' + r + '<50),"ASYMMETRIC_WATCH","CORE_80_SIGNAL"))))',
      '=IF(TRIM($I' + r + '&"")="","",IF(I' + r + '="UNDETERMINED_GAP","Absence of evidence is not evidence of absence; cannot be proven or disproven yet",IF(I' + r + '="FALSIFIED_CLAIM","Active disproof/contradiction logged; keep out of 80% core",IF(I' + r + '="ASYMMETRIC_WATCH","High filter/leverage score without causal proof; flag correlation only","Documented/corroborated anchor; isolate residual 20% noise"))))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + cDis + '$2:$' + cDis + '$200,MATCH($A' + r + ',\'02_Master_Chart\'!$' + cTopic + '$2:$' + cTopic + '$200,0)),""))'
    ]);
  }
  tab.getRange(6, 9, rows, 3).setFormulas(ijkForms);
  tab.getRange('A6:K45').setWrap(true).setVerticalAlignment('top');
  tab.getRange('C6:F45').setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  tab.getRange('I6:I45').setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  [100, 220, 85, 95, 85, 165, 250, 250, 175, 265, 235].forEach((w, i) => tab.setColumnWidth(i + 1, w));

  const sRange = tab.getRange('I6:I45');
  const vRange = tab.getRange('F6:F45');
  tab.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('CORE_80_SIGNAL').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([sRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ASYMMETRIC_WATCH').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([sRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('FALSIFIED_CLAIM').setBackground('#fee2e2').setFontColor('#991b1b').setBold(true).setRanges([sRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('UNDETERMINED_GAP').setBackground('#e2e8f0').setFontColor('#334155').setBold(true).setRanges([sRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('H0_SURVIVES').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('H1_SURVIVES').setBackground('#ede9fe').setFontColor('#5b21b6').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ASYMMETRIC_CONTEST').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([vRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('DUAL_FAILURE / GAP').setBackground('#fee2e2').setFontColor('#991b1b').setBold(true).setRanges([vRange]).build()
  ]);

  SpreadsheetApp.flush();
  ss.toast('Part 22 done: 23_Pareto_80_20 preserves strict UNDETERMINED_GAP neutrality.', 'LifeOS', 6);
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
