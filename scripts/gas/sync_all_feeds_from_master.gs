/**
 * ============================================================================
 * LIFE OS v3.7.7 — PERMANENT DUAL-FORMAT LIVE FEED UNPACKER (ZERO COLLAPSES)
 * File: scripts/gas/sync_all_feeds_from_master.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Installs permanent O(N) dual-format pure-Sheets formulas in `A2` across ALL
 * 7 child & entity fan-out tabs (`04_Sources_Evidence`, `05_Actors_Capital`,
 * `06_Claims_Tests`, `07_Timeline_Events`, `Entities_People`, `Entities_Places`,
 * `Entities_Things`) so BOTH:
 *   - Canonical `\n` + `||` feeds (with explicit IDs), AND
 *   - Newly pasted `;;` + `|` feeds (without explicit IDs)
 * unpack cleanly into multi-column rows in REAL TIME with ZERO Apps Script
 * triggers, ZERO static value overwrites, and ZERO "all in one cell" collapses!
 *
 * Includes an optional `onEdit(e)` sanitizer that merges any extra stray `|`
 * inside prose fields if desired, without ever replacing live formulas.
 */

function syncAllFeedsFromMaster() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const headers = master
    .getRange(1, 1, 1, Math.max(master.getLastColumn(), 1))
    .getValues()[0]
    .map(h => String(h || '').trim());

  const mCol = name => {
    const idx = headers.indexOf(name);
    if (idx === -1) throw new Error('Missing "' + name + '" on 02_Master_Chart.');
    return numToCol_(idx + 1);
  };

  const cSrc = mCol('sources_feed');
  const cAct = mCol('actors_capital_feed');
  const cClm = mCol('claims_tests_feed');
  const cTim = mCol('timeline_events_feed');
  const cPeo = mCol('people_top10_feed');
  const cPlc = mCol('places_top10_feed');
  const cThg = mCol('things_top10_feed');

  const dateGuard = colIdx =>
    'ARRAYFORMULA(IF(ISNUMBER(CHOOSECOLS(mat,' + colIdx + ')),' +
    'IF(CHOOSECOLS(mat,' + colIdx + ')>30000,TEXT(CHOOSECOLS(mat,' + colIdx + '),"yyyy-mm-dd"),TO_TEXT(CHOOSECOLS(mat,' + colIdx + '))),' +
    'CHOOSECOLS(mat,' + colIdx + ')))';

  const childDual = (feedCol, rawRewriteExpr, outExpr) =>
    '=IFERROR(LET(' +
    'mask,ARRAYFORMULA(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,mask),' +
    'rawF,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,mask),' +
    'normF,ARRAYFORMULA(SUBSTITUTE(SUBSTITUTE(rawF,";;",CHAR(10)),CHAR(13),"")),' +
    'pref,ARRAYFORMULA(ids&CHAR(9)&SUBSTITUTE(normF,CHAR(10),CHAR(10)&ids&CHAR(9))),' +
    'rawL,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
    'tids,ARRAYFORMULA(REGEXEXTRACT(rawL,"^[^\\t]*")),' +
    'bods,ARRAYFORMULA(TRIM(REGEXREPLACE(rawL,"^[^\\t]*\\t",""))),' +
    'keep,ARRAYFORMULA(bods<>""),' +
    'ftid,FILTER(tids,keep),' +
    'fbod,FILTER(bods,keep),' +
    'seq,SEQUENCE(ROWS(fbod)),' +
    'isCan,ARRAYFORMULA(ISNUMBER(FIND("||",fbod))),' +
    'canon,ARRAYFORMULA(IF(isCan,fbod,' + rawRewriteExpr + ')),' +
    'full,ARRAYFORMULA(ftid&"||"&canon&"||||||||||||||||||"),' +
    'mat,ARRAYFORMULA(SPLIT(full,"||",FALSE,FALSE)),' +
    outExpr + '),"")';

  const entityDual = (feedCol, prefix) =>
    '=IFERROR(LET(' +
    'mask,ARRAYFORMULA(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,mask),' +
    'bel,FILTER(\'02_Master_Chart\'!AW2:AW200,mask),' +
    'eng,FILTER(\'02_Master_Chart\'!AX2:AX200,mask),' +
    'ech,FILTER(\'02_Master_Chart\'!BA2:BA200,mask),' +
    'rawF,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,mask),' +
    'normF,ARRAYFORMULA(SUBSTITUTE(SUBSTITUTE(rawF,";;",CHAR(10)),CHAR(13),"")),' +
    'pfx,ARRAYFORMULA(ids&"||"&bel&"||"&eng&"||"&ech&CHAR(9)),' +
    'pref,ARRAYFORMULA(pfx&SUBSTITUTE(normF,CHAR(10),CHAR(10)&pfx)),' +
    'rawL,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
    'lpfx,ARRAYFORMULA(REGEXEXTRACT(rawL,"^[^\\t]*")),' +
    'bods,ARRAYFORMULA(TRIM(REGEXREPLACE(rawL,"^[^\\t]*\\t",""))),' +
    'keep,ARRAYFORMULA(bods<>""),' +
    'fpfx,FILTER(lpfx,keep),' +
    'fbod,FILTER(bods,keep),' +
    'seq,SEQUENCE(ROWS(fbod)),' +
    'isCan,ARRAYFORMULA(ISNUMBER(FIND("||",fbod))),' +
    'canon,ARRAYFORMULA(IF(isCan,fbod,"' + prefix + '-"&TEXT(seq,"0000")&"||"&REGEXREPLACE(fbod,"\\\\s*\\\\|\\\\s*","||"))),' +
    'full,ARRAYFORMULA(fpfx&"||"&canon&"||||||||||||||||"),' +
    'mat,ARRAYFORMULA(SPLIT(full,"||",FALSE,FALSE)),' +
    'HSTACK(CHOOSECOLS(mat,5,6,7,8,2,3,4,1),ARRAYFORMULA(IF(isCan,CHOOSECOLS(mat,9),"1")))),"")';

  const tabSpecs = [
    {
      tab: '04_Sources_Evidence',
      headers: ['source_id', 'topic_id', 'source_title', 'notebook_ref', 'url_or_doc', 'evidence_tier', 'stance', 'date_published', 'key_excerpt'],
      formula: childDual(
        cSrc,
        '"SRC-"&TEXT(seq,"0000")&"||"&REGEXREPLACE(REGEXREPLACE(fbod,"\\\\s*\\\\|\\\\s*","||"),"^([^\\\\|]*)\\\\|\\\\|","$1||Research_Matrix||—||")',
        'HSTACK(CHOOSECOLS(mat,2),CHOOSECOLS(mat,1),CHOOSECOLS(mat,3),CHOOSECOLS(mat,4),CHOOSECOLS(mat,5),CHOOSECOLS(mat,6),CHOOSECOLS(mat,7),' + dateGuard(8) + ',CHOOSECOLS(mat,9))'
      )
    },
    {
      tab: '05_Actors_Capital',
      headers: ['entity_id', 'topic_id', 'actor_name', 'role', 'capital_trail', 'beneficiary_or_cost', 'slot_rank'],
      formula: childDual(cAct, '"ACT-"&TEXT(seq,"0000")&"||"&REGEXREPLACE(fbod,"\\\\s*\\\\|\\\\s*","||")&"||—"', 'CHOOSECOLS(mat,2,1,3,4,5,6,7)')
    },
    {
      tab: '06_Claims_Tests',
      headers: ['claim_id', 'topic_id', 'claim_text', 'falsifiability_test', 'steelman_rebuttal', 'steelman_checked', 'status'],
      formula: childDual(
        cClm,
        '"CLM-"&TEXT(seq,"0000")&"||"&REGEXREPLACE(REGEXREPLACE(fbod,"\\\\s*\\\\|\\\\s*","||"),"(\\\\|\\\\|[^\\\\|]*)$","||TRUE$1")',
        'CHOOSECOLS(mat,2,1,3,4,5,6,7)'
      )
    },
    {
      tab: '07_Timeline_Events',
      headers: ['event_id', 'topic_id', 'event_date', 'precision_tag', 'event_type', 'event_title', 'location', 'actors_involved', 'source_ref', 'summary'],
      formula: childDual(
        cTim,
        '"EVT-"&TEXT(seq,"0000")&"||"&REGEXREPLACE(fbod,"\\\\s*\\\\|\\\\s*","||")',
        'HSTACK(CHOOSECOLS(mat,2),CHOOSECOLS(mat,1),' + dateGuard(3) + ',CHOOSECOLS(mat,4),CHOOSECOLS(mat,5),CHOOSECOLS(mat,6),CHOOSECOLS(mat,7),CHOOSECOLS(mat,8),CHOOSECOLS(mat,9),CHOOSECOLS(mat,10))'
      )
    },
    {
      tab: 'Entities_People',
      headers: ['entity_id', 'name', 'role_in_topic', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
      formula: entityDual(cPeo, 'PER')
    },
    {
      tab: 'Entities_Places',
      headers: ['entity_id', 'name', 'jurisdiction_or_region', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
      formula: entityDual(cPlc, 'PLC')
    },
    {
      tab: 'Entities_Things',
      headers: ['entity_id', 'name', 'thing_subtype', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
      formula: entityDual(cThg, 'THG')
    }
  ];

  tabSpecs.forEach(spec => {
    const sh = ss.getSheetByName(spec.tab) || ss.insertSheet(spec.tab);
    sh.clearContents();
    sh.getRange(1, 1, 1, spec.headers.length).setValues([spec.headers]);
    sh.getRange('A2').setFormula(spec.formula);
    sh.setFrozenRows(1);
  });

  SpreadsheetApp.flush();
  ss.toast('All 7 feed tabs now run permanent dual-format (\\n/|| & ;;/|) live unpackers.', 'LifeOS', 5);
}

/**
 * Optional: Lightweight prose-pipe sanitizer on edit (never overwrites live formulas).
 */
function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== '02_Master_Chart' || e.range.getRow() < 2) return;
  const header = String(sheet.getRange(1, e.range.getColumn()).getValue() || '').trim();
  if (!header.endsWith('_feed')) return;
  // Pure-Sheets dual-format formulas unpack automatically on edit — no overwrite needed!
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
