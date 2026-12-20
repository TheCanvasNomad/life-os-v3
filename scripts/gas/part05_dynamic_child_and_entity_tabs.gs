/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 5: DYNAMIC CHILD & ENTITY FAN-OUT TABS (O(N) UNPACK)
 * File: scripts/gas/part05_dynamic_child_and_entity_tabs.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Rebuilds all 7 child & entity tabs as O(N) vectorized single-cell formulas
 * unpacking live from `02_Master_Chart!CX:DD` (`\n`-separated records,
 * `||`-delimited fields):
 *   - 04_Sources_Evidence  <- sources_feed        (9 cols, date-serial guarded)
 *   - 05_Actors_Capital    <- actors_capital_feed (7 cols)
 *   - 06_Claims_Tests      <- claims_tests_feed   (7 cols)
 *   - 07_Timeline_Events   <- timeline_events_feed (10 cols, feeds 14_Timeline_Visual)
 *   - Entities_People      <- people_top10_feed   (9 cols, auto-inherits AW/AX/BA)
 *   - Entities_Places      <- places_top10_feed   (9 cols, auto-inherits AW/AX/BA)
 *   - Entities_Things      <- things_top10_feed   (9 cols, auto-inherits AW/AX/BA)
 *
 * Hardening vs. nested REDUCE + `;;`/`|` draft:
 *   1. Uses `\n` + `||` with `SPLIT(lines,"||",FALSE,FALSE)` so commas, pipes,
 *      or semicolons inside prose never shift columns.
 *   2. Uses flat O(N) `TEXTJOIN + TOCOL + SPLIT + CHOOSECOLS` instead of nested
 *      `REDUCE` lambdas (fast, zero Sheets recursion limits).
 *   3. Preserves exact ID columns (`source_id`, `entity_id`, `claim_id`,
 *      `event_id`) and live Master Chart score inheritance (`AW`/`AX`/`BA`) so
 *      `All_Entities_Index`, `15_Master_AZ_Index`, and `14_Timeline_Visual`
 *      stay 100% wired with zero errors.
 */

function part05_DynamicChildAndEntityTabs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart');

  const headers = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const mCol = name => {
    const idx = headers.indexOf(name);
    if (idx === -1) {
      throw new Error('Missing column "' + name + '" on 02_Master_Chart. Run Part 1 first.');
    }
    return numToCol_(idx + 1);
  };

  const cBel = mCol('belief_pct');
  const cEng = mCol('engine_score_pct');
  const cEch = mCol('dynamic_echelon');

  const cSrc = mCol('sources_feed');
  const cAct = mCol('actors_capital_feed');
  const cClm = mCol('claims_tests_feed');
  const cTim = mCol('timeline_events_feed');
  const cPeo = mCol('people_top10_feed');
  const cPlc = mCol('places_top10_feed');
  const cThg = mCol('things_top10_feed');

  const buildChildFormula = (feedCol, colListExpr) =>
    '=IFERROR(LET(' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'feeds,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'pref,ARRAYFORMULA(ids&"||"&SUBSTITUTE(feeds,CHAR(10),CHAR(10)&ids&"||")),' +
    'lines,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
    'mat,ARRAYFORMULA(SPLIT(lines,"||",FALSE,FALSE)),' +
    colListExpr + '),"")';

  const buildEntityFormula = feedCol =>
    '=IFERROR(LET(' +
    'mask,ARRAYFORMULA(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,mask),' +
    'bel,FILTER(\'02_Master_Chart\'!' + cBel + '2:' + cBel + '200,mask),' +
    'eng,FILTER(\'02_Master_Chart\'!' + cEng + '2:' + cEng + '200,mask),' +
    'ech,FILTER(\'02_Master_Chart\'!' + cEch + '2:' + cEch + '200,mask),' +
    'feeds,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,mask),' +
    'pfx,ARRAYFORMULA(ids&"||"&bel&"||"&eng&"||"&ech&"||"),' +
    'pref,ARRAYFORMULA(pfx&SUBSTITUTE(feeds,CHAR(10),CHAR(10)&pfx)),' +
    'lines,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
    'mat,ARRAYFORMULA(SPLIT(lines,"||",FALSE,FALSE)),' +
    'CHOOSECOLS(mat,5,6,7,8,2,3,4,1,9)),"")';

  const dateGuard = colIdx =>
    'ARRAYFORMULA(IF(ISNUMBER(CHOOSECOLS(mat,' + colIdx + ')),' +
    'IF(CHOOSECOLS(mat,' + colIdx + ')>30000,' +
    'TEXT(CHOOSECOLS(mat,' + colIdx + '),"yyyy-mm-dd"),' +
    'TO_TEXT(CHOOSECOLS(mat,' + colIdx + '))),' +
    'CHOOSECOLS(mat,' + colIdx + ')))';

  const specs = [
    {
      tab: '04_Sources_Evidence',
      cols: ['source_id', 'topic_id', 'source_title', 'notebook_ref', 'url_or_doc', 'evidence_tier', 'stance', 'date_published', 'key_excerpt'],
      formula: buildChildFormula(
        cSrc,
        'HSTACK(CHOOSECOLS(mat,2),CHOOSECOLS(mat,1),CHOOSECOLS(mat,3),CHOOSECOLS(mat,4),CHOOSECOLS(mat,5),CHOOSECOLS(mat,6),CHOOSECOLS(mat,7),' +
        dateGuard(8) + ',CHOOSECOLS(mat,9))'
      ),
      widths: [105, 100, 240, 155, 175, 145, 125, 125, 340]
    },
    {
      tab: '05_Actors_Capital',
      cols: ['entity_id', 'topic_id', 'actor_name', 'role', 'capital_trail', 'beneficiary_or_cost', 'slot_rank'],
      formula: buildChildFormula(cAct, 'CHOOSECOLS(mat,2,1,3,4,5,6,7)'),
      widths: [105, 100, 210, 230, 320, 155, 95]
    },
    {
      tab: '06_Claims_Tests',
      cols: ['claim_id', 'topic_id', 'claim_text', 'falsifiability_test', 'steelman_rebuttal', 'steelman_checked', 'status'],
      formula: buildChildFormula(cClm, 'CHOOSECOLS(mat,2,1,3,4,5,6,7)'),
      widths: [105, 100, 300, 250, 320, 125, 130]
    },
    {
      tab: '07_Timeline_Events',
      cols: ['event_id', 'topic_id', 'event_date', 'precision_tag', 'event_type', 'event_title', 'location', 'actors_involved', 'source_ref', 'summary'],
      formula: buildChildFormula(
        cTim,
        'HSTACK(CHOOSECOLS(mat,2),CHOOSECOLS(mat,1),' +
        dateGuard(3) +
        ',CHOOSECOLS(mat,4),CHOOSECOLS(mat,5),CHOOSECOLS(mat,6),CHOOSECOLS(mat,7),CHOOSECOLS(mat,8),CHOOSECOLS(mat,9),CHOOSECOLS(mat,10))'
      ),
      widths: [105, 100, 120, 110, 185, 220, 185, 210, 175, 340]
    },
    {
      tab: 'Entities_People',
      cols: ['entity_id', 'name', 'role_in_topic', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
      formula: buildEntityFormula(cPeo),
      widths: [105, 210, 220, 320, 105, 125, 150, 135, 110]
    },
    {
      tab: 'Entities_Places',
      cols: ['entity_id', 'name', 'jurisdiction_or_region', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
      formula: buildEntityFormula(cPlc),
      widths: [105, 210, 195, 320, 105, 125, 150, 135, 110]
    },
    {
      tab: 'Entities_Things',
      cols: ['entity_id', 'name', 'thing_subtype', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
      formula: buildEntityFormula(cThg),
      widths: [105, 210, 155, 320, 105, 125, 150, 135, 110]
    }
  ];

  specs.forEach(spec => {
    const sh = getOrCreate_(ss, spec.tab);
    sh.clear();
    sh.getRange(1, 1, 1, spec.cols.length)
      .setValues([spec.cols])
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sh.setFrozenRows(1);
    sh.setRowHeight(1, 30);

    sh.getRange('A2').setFormula(spec.formula);
    sh.getRange(2, 1, 200, spec.cols.length).setVerticalAlignment('top').setWrap(true);
    spec.widths.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  });

  SpreadsheetApp.flush();
  ss.toast('Part 5 done: All 7 child & entity tabs live via O(N) vectorized unpack.', 'LifeOS', 5);
}

function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function numToCol_(n) {
  let col = '';
  let num = n;
  while (num > 0) {
    const rem = (num - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    num = Math.floor((num - 1) / 26);
  }
  return col;
}
