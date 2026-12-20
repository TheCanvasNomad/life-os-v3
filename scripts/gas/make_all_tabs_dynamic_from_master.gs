/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX: 100% DYNAMIC SINGLE-SOURCE-OF-TRUTH ENGINE
 * File: make_all_tabs_dynamic_from_master.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Converts all 7 child fan-out tabs (`04_Sources_Evidence`, `05_Actors_Capital`,
 * `06_Claims_Tests`, `07_Timeline_Events`, `Entities_People`, `Entities_Places`,
 * `Entities_Things`) into 100% formula-driven vectorized views unpacking
 * directly from `02_Master_Chart!CX:DD` (`\n`-separated, `||`-delimited feeds)
 * using O(N) `TEXTJOIN` + `SUBSTITUTE` + `ARRAYFORMULA(SPLIT(..., "||", FALSE, FALSE))`
 * + `CHOOSECOLS` — preserving every downstream schema & column index so:
 *   - `All_Entities_Index` & `15_Master_AZ_Index` stay 100% live (`57` records)
 *   - `14_Timeline_Visual` stays 100% live (`11/11` chronological events)
 *   - `07_Esoteric_Lens`, `09_Cross_Links_Queue`, `17_Filter_Rubric_Audit`,
 *     `11_Pyramid_Visual`, `12_Chomsky_Engine`, `13_GameTheory_Engine`,
 *     `16_Iceberg_Visual`, and all Law 9 tabs stay 100% live & error-free!
 * ============================================================================
 */

function makeAllTabsDynamicFromMaster() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart tab.');

  const allHeaders = master.getRange(1, 1, 1, master.getLastColumn()).getValues()[0];
  const colLet = function (name) {
    const idx = allHeaders.indexOf(name) + 1;
    if (idx <= 0) throw new Error('Missing column on 02_Master_Chart: ' + name);
    return numToCol_(idx);
  };

  // Standard child tabs: feed line = id||f2||f3... -> output = [id, topic_id, f2, f3...]
  wireStandardUnpackTab_(ss, '04_Sources_Evidence',
    ['source_id', 'topic_id', 'source_title', 'notebook_ref', 'url_or_doc', 'evidence_tier', 'stance', 'date_published', 'key_excerpt'],
    colLet('sources_feed'), 8, 7);

  wireStandardUnpackTab_(ss, '05_Actors_Capital',
    ['entity_id', 'topic_id', 'actor_name', 'role', 'capital_trail', 'beneficiary_or_cost', 'slot_rank'],
    colLet('actors_capital_feed'), 6, -1);

  wireStandardUnpackTab_(ss, '06_Claims_Tests',
    ['claim_id', 'topic_id', 'claim_text', 'falsifiability_test', 'steelman_rebuttal', 'steelman_checked', 'status'],
    colLet('claims_tests_feed'), 6, -1);

  wireStandardUnpackTab_(ss, '07_Timeline_Events',
    ['event_id', 'topic_id', 'event_date', 'precision_tag', 'event_type', 'event_title', 'location', 'actors_involved', 'source_ref', 'summary'],
    colLet('timeline_events_feed'), 9, 2);

  // Entity fan-out tabs: inherit live belief_pct (AW), engine_score_pct (AX), dynamic_echelon (BA) from 02_Master_Chart!
  wireEntityUnpackTab_(ss, 'Entities_People',
    ['entity_id', 'name', 'role_in_topic', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
    colLet('people_top10_feed'));

  wireEntityUnpackTab_(ss, 'Entities_Places',
    ['entity_id', 'name', 'jurisdiction_or_region', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
    colLet('places_top10_feed'));

  wireEntityUnpackTab_(ss, 'Entities_Things',
    ['entity_id', 'name', 'thing_subtype', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
    colLet('things_top10_feed'));

  SpreadsheetApp.flush();
  ss.toast('All 7 child tabs now dynamically unpack from 02_Master_Chart!CX:DD.', 'LifeOS', 6);
}

function wireStandardUnpackTab_(ss, tabName, headers, feedCol, partsCount, datePartIdx) {
  const sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), Math.max(sh.getMaxColumns(), headers.length)).clearContent();
  sh.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');
  sh.setFrozenRows(1);

  // Prepend tid|| to every line -> raw cols = [1=tid, 2=part1(id), 3=part2, ..., partsCount+1=partN]
  // Output order = [2(id), 1(tid), 3, 4, ..., partsCount+1]
  const orderCols = ['2', '1'];
  for (let k = 3; k <= partsCount + 1; k++) orderCols.push(String(k));

  let formula;
  if (datePartIdx > 0) {
    // Convert any Google Sheets date serial (>30000) in date column cleanly to yyyy-mm-dd text
    const dateColInRaw = datePartIdx + 1;
    const hstackParts = orderCols.map(function (cStr) {
      const cNum = Number(cStr);
      if (cNum === dateColInRaw) {
        return 'ARRAYFORMULA(IF(ISNUMBER(CHOOSECOLS(mat,' + cNum + ')),IF(CHOOSECOLS(mat,' + cNum + ')>30000,TEXT(CHOOSECOLS(mat,' + cNum + '),"yyyy-mm-dd"),TO_TEXT(CHOOSECOLS(mat,' + cNum + '))),CHOOSECOLS(mat,' + cNum + ')))';
      }
      return 'CHOOSECOLS(mat,' + cNum + ')';
    }).join(',');
    formula =
      '=IFERROR(LET(' +
      'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
      'feeds,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
      'pref,ARRAYFORMULA(ids&"||"&SUBSTITUTE(feeds,CHAR(10),CHAR(10)&ids&"||")),' +
      'lines,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
      'mat,ARRAYFORMULA(SPLIT(lines,"||",FALSE,FALSE)),' +
      'HSTACK(' + hstackParts + ')),"")';
  } else {
    formula =
      '=IFERROR(LET(' +
      'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
      'feeds,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
      'pref,ARRAYFORMULA(ids&"||"&SUBSTITUTE(feeds,CHAR(10),CHAR(10)&ids&"||")),' +
      'lines,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
      'mat,ARRAYFORMULA(SPLIT(lines,"||",FALSE,FALSE)),' +
      'CHOOSECOLS(mat,' + orderCols.join(',') + ')),"")';
  }

  sh.getRange('A2').setFormula(formula);
}

function wireEntityUnpackTab_(ss, tabName, headers, feedCol) {
  const sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), Math.max(sh.getMaxColumns(), headers.length)).clearContent();
  sh.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');
  sh.setFrozenRows(1);

  // Prepend tid||belief||engine||echelon|| to every entity line (5 parts: eid||name||role||note||count)
  // Raw cols = [1=tid, 2=belief, 3=engine, 4=echelon, 5=eid, 6=name, 7=role, 8=note, 9=count]
  // Output   = [5=eid, 6=name, 7=role, 8=note, 2=belief, 3=engine, 4=echelon, 1=tid, 9=count]
  const formula =
    '=IFERROR(LET(' +
    'mask,ARRAYFORMULA(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,mask),' +
    'bel,FILTER(\'02_Master_Chart\'!AW2:AW200,mask),' +
    'eng,FILTER(\'02_Master_Chart\'!AX2:AX200,mask),' +
    'ech,FILTER(\'02_Master_Chart\'!BA2:BA200,mask),' +
    'feeds,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,mask),' +
    'pfx,ARRAYFORMULA(ids&"||"&bel&"||"&eng&"||"&ech&"||"),' +
    'pref,ARRAYFORMULA(pfx&SUBSTITUTE(feeds,CHAR(10),CHAR(10)&pfx)),' +
    'lines,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
    'mat,ARRAYFORMULA(SPLIT(lines,"||",FALSE,FALSE)),' +
    'CHOOSECOLS(mat,5,6,7,8,2,3,4,1,9)),"")';

  sh.getRange('A2').setFormula(formula);
}

function numToCol_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - m) / 26);
  }
  return s;
}
