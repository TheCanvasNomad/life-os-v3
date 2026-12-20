/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 6: 09_CROSS_LINKS_QUEUE LIVE TAG-OVERLAP MATRIX
 * File: scripts/gas/part06_dynamic_cross_links.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Wires a live, zero-error dynamic tag-overlap discovery engine into columns
 * `I1:M` of `09_Cross_Links_Queue`, preserving curated editorial rows in
 * `A1:G` (never wipes existing `CLQ-*` notes!).
 *
 * Hardening vs. nested REDUCE + COUNTIF draft:
 *   1. Replaces `COUNTIF(tb, ...)` (which fails in Sheets on virtual arrays
 *      from `SPLIT`) with `ISNUMBER(MATCH(ta, tb, 0))` + `UNIQUE(TOCOL(...))`.
 *   2. Normalizes `_` -> `-` (`SUBSTITUTE(LOWER(...), "_", "-")`) so tags like
 *      `elite_networks` and `elite-networks` match reliably.
 *   3. Uses flat single-level `REDUCE(..., SEQUENCE(n*n,1,0), ...)` (avoids
 *      nested REDUCE limits) and outputs the exact `Shared_Tags` list in `L`.
 */

function part06_DynamicCrossLinks() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = getOrCreate_(ss, '09_Cross_Links_Queue');

  // Preserve curated editorial queue in A1:G; build/refresh live engine in I1:M
  if (!String(sh.getRange('A1').getValue() || '').trim()) {
    sh.getRange('A1:G1').setValues([[
      'queue_id',
      'source_topic_id',
      'target_topic_id',
      'overlap_count',
      'shared_tags',
      'proposed_note',
      'status'
    ]])
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
  }

  // Clear only the dynamic engine zone I1:M200
  sh.getRange('I1:M200').clearContent();

  sh.getRange('I1:M1').setValues([[
    'Topic_A',
    'Topic_B',
    'Shared_Tag_Count',
    'Shared_Tags',
    'Link_Status'
  ]])
    .setBackground('#0f172a')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 30);

  const formula =
    '=IFERROR(LET(' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200<>""),' +
    'names,FILTER(\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!B2:B200<>""),' +
    'tags,FILTER(\'02_Master_Chart\'!BC2:BC200,\'02_Master_Chart\'!B2:B200<>""),' +
    'n,ROWS(ids),' +
    'pairs,REDUCE({"Topic_A","Topic_B",0,"Shared_Tags","Status"},SEQUENCE(n*n,1,0),LAMBDA(acc,k,' +
    'LET(i,INT(k/n)+1,j,MOD(k,n)+1,' +
    'IF(j<=i,acc,' +
    'LET(' +
    'ta,UNIQUE(TOCOL(ARRAYFORMULA(TRIM(SPLIT(SUBSTITUTE(LOWER(INDEX(tags,i)),"_","-"),";"))))),' +
    'tb,UNIQUE(TOCOL(ARRAYFORMULA(TRIM(SPLIT(SUBSTITUTE(LOWER(INDEX(tags,j)),"_","-"),";"))))),' +
    'm,ARRAYFORMULA(ISNUMBER(MATCH(ta,tb,0))*(ta<>"")),' +
    'cnt,SUM(m),' +
    'IF(cnt>0,VSTACK(acc,HSTACK(' +
    'INDEX(ids,i)&" ("&INDEX(names,i)&")",' +
    'INDEX(ids,j)&" ("&INDEX(names,j)&")",' +
    'cnt,' +
    'TEXTJOIN("; ",TRUE,FILTER(ta,m>0)),' +
    'IF(cnt>=3,"STRONG_LINK","WEAK_OVERLAP")' +
    ')),acc)))))),' +
    'QUERY(pairs,"SELECT Col1,Col2,Col3,Col4,Col5 WHERE Col3 > 0 ORDER BY Col3 DESC",0)),' +
    '"No tag overlaps yet")';

  sh.getRange('I2').setFormula(formula);

  // Column widths & alignment for dynamic block I:M
  sh.setColumnWidth(8, 28);   // H spacer
  sh.setColumnWidth(9, 280);  // I Topic_A
  sh.setColumnWidth(10, 280); // J Topic_B
  sh.setColumnWidth(11, 130); // K Shared_Tag_Count
  sh.setColumnWidth(12, 300); // L Shared_Tags
  sh.setColumnWidth(13, 140); // M Link_Status

  sh.getRange('I2:M200').setVerticalAlignment('middle').setWrap(true);
  sh.getRange('K2:K200').setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange('M2:M200').setHorizontalAlignment('center').setFontWeight('bold');

  // Conditional formatting for Link_Status badges
  const statusRange = sh.getRange('M2:M200');
  const existingRules = sh.getConditionalFormatRules().filter(rule =>
    !rule.getRanges().some(r => r.getA1Notation().indexOf('M') === 0)
  );
  existingRules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('STRONG_LINK').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('WEAK_OVERLAP').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([statusRange]).build()
  );
  sh.setConditionalFormatRules(existingRules);

  SpreadsheetApp.flush();
  ss.toast('Part 6 done: 09_Cross_Links_Queue live tag-overlap matrix synced (curated A:G preserved).', 'LifeOS', 4);
}

function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
