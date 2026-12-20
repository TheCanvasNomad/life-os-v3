/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX: DYNAMIC VIEWS & 17_FILTER_RUBRIC_AUDIT
 * File: upgrade_dynamic_and_bloom_rubric.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Hardened Upgrades (Laws 8 & 9):
 *   1. Preserves/ensures 100% dynamic `15_Master_AZ_Index` (live QUERY + class
 *      dropdown `B2`, zero merged cells).
 *   2. Preserves/ensures 100% dynamic `14_Timeline_Visual` (TO_TEXT + true
 *      chronological Year*100+Month sort across mixed ISO & fuzzy dates,
 *      zero merged cells).
 *   3. Creates `17_Filter_Rubric_Audit` (51 cols `A:AY`) with 36 Bloom-style
 *      TRUE/FALSE checkbox gates (20 Chomsky + 16 Game Theory), pre-calibrated
 *      from `02_Master_Chart` live 1–5 scores for exact Day-1 parity, blank-
 *      safe derived formulas, tier badges, and live delta audit rationale.
 * ============================================================================
 */

function upgradeDynamicAndBloomRubric() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  verifyDynamicViews_(ss);
  buildFilterRubricAuditTab_(ss);
  SpreadsheetApp.flush();
  ss.toast('Dynamic A-Z Index, Chronological Timeline, and 17_Filter_Rubric_Audit ready.', 'LifeOS', 6);
}

function verifyDynamicViews_(ss) {
  // Confirm 15_Master_AZ_Index and 14_Timeline_Visual already hold live QUERY formulas
  // (preserves hardened Phase 2 zero-merged layouts & true chronological sorting)
  const az = ss.getSheetByName('15_Master_AZ_Index');
  if (az && !az.getRange('A5').getFormula()) {
    az.getRange('A5').setFormula(
      '=IFERROR(QUERY(All_Entities_Index!A2:I,' +
      '"SELECT A,B,C,D,E,F,G,H,I WHERE B IS NOT NULL AND B <> \'\' "&IF(B2="ALL","","AND C = \'"&B2&"\' ")&"ORDER BY LOWER(B) ASC",0),"No matching records")'
    );
  }
  const tl = ss.getSheetByName('14_Timeline_Visual');
  if (tl && !tl.getRange('A6').getFormula()) {
    tl.getRange('A6').setFormula(
      '=IFERROR(QUERY(SORT(FILTER(ARRAYFORMULA({' +
      'TO_TEXT(\'07_Timeline_Events\'!C2:C200),\'07_Timeline_Events\'!B2:B200,\'07_Timeline_Events\'!E2:E200,' +
      'IF(\'07_Timeline_Events\'!F2:F200="","","●━━▶"),' +
      '\'07_Timeline_Events\'!F2:F200,\'07_Timeline_Events\'!G2:G200,\'07_Timeline_Events\'!I2:I200,' +
      '(IFERROR(VALUE(REGEXEXTRACT(TO_TEXT(\'07_Timeline_Events\'!C2:C200),"\\d{4}")),9999)*100)+' +
      'IF(REGEXMATCH(TO_TEXT(\'07_Timeline_Events\'!C2:C200),"\\d{4}-\\d{2}"),IFERROR(VALUE(REGEXEXTRACT(TO_TEXT(\'07_Timeline_Events\'!C2:C200),"\\d{4}-(\\d{2})")),0),' +
      'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"jan"),1,IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"feb|early"),2,' +
      'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"mar"),3,IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"apr"),4,' +
      'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"may"),5,IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"jun|mid"),6,' +
      'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"jul"),7,IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"aug"),8,' +
      'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"sep"),9,IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"oct"),10,' +
      'IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"nov|late"),11,IF(REGEXMATCH(LOWER(TO_TEXT(\'07_Timeline_Events\'!C2:C200)),"dec"),12,0)))))))))))))}), ' +
      '\'07_Timeline_Events\'!C2:C200<>""),8,TRUE),"SELECT Col1,Col2,Col3,Col4,Col5,Col6,Col7",0),"No dated events yet")'
    );
  }
}

function buildFilterRubricAuditTab_(ss) {
  const sh = ss.getSheetByName('17_Filter_Rubric_Audit') || ss.insertSheet('17_Filter_Rubric_Audit');
  sh.clear();
  sh.setHiddenGridlines(true);

  const headers = [
    'topic_id', 'term_or_topic',
    'OWN_G1', 'OWN_G2', 'OWN_G3', 'OWN_G4',
    'AD_G1', 'AD_G2', 'AD_G3', 'AD_G4',
    'SRC_G1', 'SRC_G2', 'SRC_G3', 'SRC_G4',
    'FLK_G1', 'FLK_G2', 'FLK_G3', 'FLK_G4',
    'THR_G1', 'THR_G2', 'THR_G3', 'THR_G4',
    'OWN_Score', 'AD_Score', 'SRC_Score', 'FLK_Score', 'THR_Score', 'Chomsky_0_100', 'Chomsky_Tier',
    'MASS_G1', 'MASS_G2', 'MASS_G3', 'MASS_G4',
    'ENG_G1', 'ENG_G2', 'ENG_G3', 'ENG_G4',
    'CRD_G1', 'CRD_G2', 'CRD_G3', 'CRD_G4',
    'SEC_G1', 'SEC_G2', 'SEC_G3', 'SEC_G4',
    'MASS_Score', 'ENG_Score', 'CRD_Score', 'SEC_Score', 'GameTheory_0_100',
    'audit_rationale'
  ];

  sh.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold')
    .setFontFamily('Inter').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(1, 34);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);

  // Pull live topic IDs & names dynamically from 02_Master_Chart
  sh.getRange('A2').setFormula('=IFERROR(FILTER(\'02_Master_Chart\'!A2:B200,\'02_Master_Chart\'!B2:B200<>""),"")');

  const rows = 50;
  const master = ss.getSheetByName('02_Master_Chart');
  const masterRows = master
    ? master.getRange('A2:AS200').getValues().filter(function (r) { return String(r[1] || '').trim() !== ''; })
    : [];

  const gatesFromScore = function (val) {
    const n = Math.max(1, Math.min(5, Math.round(Number(val || 1))));
    const checks = n - 1;
    return [checks >= 1, checks >= 2, checks >= 3, checks >= 4];
  };

  const chChecks = [];
  const gtChecks = [];
  for (let i = 0; i < rows; i++) {
    if (i < masterRows.length) {
      const m = masterRows[i];
      // Chomsky cols AO..AS = indices 40..44; Game Theory cols AJ..AM = indices 35..38
      chChecks.push(
        gatesFromScore(m[40]).concat(gatesFromScore(m[41]), gatesFromScore(m[42]), gatesFromScore(m[43]), gatesFromScore(m[44]))
      );
      gtChecks.push(
        gatesFromScore(m[35]).concat(gatesFromScore(m[36]), gatesFromScore(m[37]), gatesFromScore(m[38]))
      );
    } else {
      chChecks.push(new Array(20).fill(false));
      gtChecks.push(new Array(16).fill(false));
    }
  }

  const cbRule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  sh.getRange(2, 3, rows, 20).setDataValidation(cbRule).setValues(chChecks);
  sh.getRange(2, 30, rows, 16).setDataValidation(cbRule).setValues(gtChecks);

  const chomskyFormulas = [];
  const gtFormulas = [];
  const auditFormulas = [];
  for (let r = 2; r <= rows + 1; r++) {
    chomskyFormulas.push([
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(C' + r + ':F' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(G' + r + ':J' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(K' + r + ':N' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(O' + r + ':R' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(S' + r + ':V' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",ROUND(((W' + r + '*0.20)+(X' + r + '*0.15)+(Y' + r + '*0.25)+(Z' + r + '*0.20)+(AA' + r + '*0.20))*20,1))',
      '=IF(NOT(ISNUMBER(AB' + r + ')),"",IF(AB' + r + '>=80,"Institutional Lock",IF(AB' + r + '>=60,"Heavy Gatekeeping",IF(AB' + r + '>=35,"Bounded Debate","Low Filter"))))'
    ]);
    gtFormulas.push([
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(AD' + r + ':AG' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(AH' + r + ':AK' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(AL' + r + ':AO' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",1+COUNTIF(AP' + r + ':AS' + r + ',TRUE))',
      '=IF(TRIM(B' + r + '&"")="","",ROUND(((AT' + r + '*AU' + r + '*AV' + r + ')/125)*100*(AW' + r + '/5),1))'
    ]);
    auditFormulas.push([
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(LET(mCh,INDEX(\'02_Master_Chart\'!$AT$2:$AT$200,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),mGt,INDEX(\'02_Master_Chart\'!$AN$2:$AN$200,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),dCh,ROUND(AB' + r + '-mCh,1),dGt,ROUND(AX' + r + '-mGt,1),IF(AND(dCh=0,dGt=0),"SYNCED (Ch "&TEXT(AB' + r + ',"0.0")&" | GT "&TEXT(AX' + r + ',"0.0")&")","DELTA: ΔCh="&TEXT(dCh,"+0.0;-0.0;0.0")&" | ΔGT="&TEXT(dGt,"+0.0;-0.0;0.0"))),"UNMATCHED"))'
    ]);
  }
  sh.getRange(2, 23, rows, 7).setFormulas(chomskyFormulas).setBackground('#FEF2F2').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(2, 46, rows, 5).setFormulas(gtFormulas).setBackground('#EFF6FF').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(2, 51, rows, 1).setFormulas(auditFormulas).setWrap(true);
  sh.getRange('AB2:AB51').setNumberFormat('0.0');
  sh.getRange('AX2:AX51').setNumberFormat('0.0');

  const tierRng = sh.getRange('AC2:AC51');
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Institutional Lock').setBackground('#FEE2E2').setFontColor('#991B1B').setBold(true).setRanges([tierRng]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Heavy Gatekeeping').setBackground('#FEF3C7').setFontColor('#92400E').setBold(true).setRanges([tierRng]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Bounded Debate').setBackground('#DBEAFE').setFontColor('#1E40AF').setBold(true).setRanges([tierRng]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Low Filter').setBackground('#DCFCE7').setFontColor('#166534').setBold(true).setRanges([tierRng]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('SYNCED').setBackground('#DCFCE7').setFontColor('#166534').setBold(true).setRanges([sh.getRange('AY2:AY51')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('DELTA').setBackground('#FEF3C7').setFontColor('#92400E').setBold(true).setRanges([sh.getRange('AY2:AY51')]).build()
  ]);

  sh.setColumnWidth(1, 105);
  sh.setColumnWidth(2, 245);
  for (let c = 3; c <= 22; c++) sh.setColumnWidth(c, 58);
  for (let c = 23; c <= 28; c++) sh.setColumnWidth(c, 85);
  sh.setColumnWidth(29, 145);
  for (let c = 30; c <= 45; c++) sh.setColumnWidth(c, 60);
  for (let c = 46; c <= 50; c++) sh.setColumnWidth(c, 92);
  sh.setColumnWidth(51, 290);
}
