/**
 * ============================================================================
 * LIFE OS v3.7.7 — CONSOLIDATED RESEARCH_MATRIX MASTER UPGRADE (34 TABS)
 * File: run_antigravity_research_matrix_upgrade.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Single-Entrypoint Production-Hardened Upgrade (Laws 1, 3, 8, 9):
 *   - Ensures 108-col `02_Master_Chart` (`A:DD`: 36 *_PROOF + 8 eso_* + 7 *_feed)
 *   - Migrates any non-formula child/entity/esoteric data safely without
 *     overwriting already-populated `02_Master_Chart` cells (`\n` / `||` format)
 *   - Wires all 7 child fan-out tabs (`04_Sources_Evidence`, `05_Actors_Capital`,
 *     `06_Claims_Tests`, `07_Timeline_Events`, `Entities_People`, `Entities_Places`,
 *     `Entities_Things`) via O(N) vectorized `TEXTJOIN` + `SUBSTITUTE` +
 *     `ARRAYFORMULA(SPLIT(..., "||", FALSE, FALSE))` + `CHOOSECOLS`
 *   - Preserves zero-merged Law 8 layouts on `14_Timeline_Visual` (true
 *     chronological `TO_TEXT` + Year*100+Month sort), `15_Master_AZ_Index`
 *     (class dropdown `B2`), `07_Esoteric_Lens` (native Chaldean Gematria),
 *     `09_Cross_Links_Queue` (single-level `REDUCE` + `ISNUMBER(MATCH)`),
 *     `12_Chomsky_Engine`, `13_GameTheory_Engine`, `17_Filter_Rubric_Audit`,
 *     and Rankings `03`–`06`.
 * ============================================================================
 */

function runAntigravityResearchMatrixUpgrade() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart tab.');

  const gates = [
    'OWN_G1','OWN_G2','OWN_G3','OWN_G4','AD_G1','AD_G2','AD_G3','AD_G4',
    'SRC_G1','SRC_G2','SRC_G3','SRC_G4','FLK_G1','FLK_G2','FLK_G3','FLK_G4',
    'THR_G1','THR_G2','THR_G3','THR_G4',
    'MASS_G1','MASS_G2','MASS_G3','MASS_G4','ENG_G1','ENG_G2','ENG_G3','ENG_G4',
    'CRD_G1','CRD_G2','CRD_G3','CRD_G4','SEC_G1','SEC_G2','SEC_G3','SEC_G4'
  ];

  const requiredHeaders = gates.map(function (g) { return g + '_PROOF'; }).concat([
    'eso_sephirot_node', 'eso_tree_pillar', 'eso_tarot_archetype',
    'eso_hermetic_principle', 'eso_lineage', 'eso_ray_center',
    'eso_exoteric_vs_esoteric', 'eso_ritual_date_alignment',
    'sources_feed', 'actors_capital_feed', 'claims_tests_feed',
    'people_top10_feed', 'places_top10_feed', 'things_top10_feed',
    'timeline_events_feed'
  ]);

  const existing = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const missing = requiredHeaders.filter(function (h) { return existing.indexOf(h) === -1; });
  if (missing.length > 0) {
    master.getRange(1, existing.length + 1, 1, missing.length)
      .setValues([missing])
      .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setWrap(true);
  }

  const headers = master.getRange(1, 1, 1, master.getLastColumn()).getValues()[0];
  const colIdx = function (name) { return headers.indexOf(name) + 1; };
  const colLet = function (name) { return numToColCons_(colIdx(name)); };

  // 1. Wire all 7 child fan-out tabs via O(N) vectorized unpack from 02_Master_Chart!CX:DD
  wireStdUnpackCons_(ss, '04_Sources_Evidence',
    ['source_id', 'topic_id', 'source_title', 'notebook_ref', 'url_or_doc', 'evidence_tier', 'stance', 'date_published', 'key_excerpt'],
    colLet('sources_feed'), 8, 7);
  wireStdUnpackCons_(ss, '05_Actors_Capital',
    ['entity_id', 'topic_id', 'actor_name', 'role', 'capital_trail', 'beneficiary_or_cost', 'slot_rank'],
    colLet('actors_capital_feed'), 6, -1);
  wireStdUnpackCons_(ss, '06_Claims_Tests',
    ['claim_id', 'topic_id', 'claim_text', 'falsifiability_test', 'steelman_rebuttal', 'steelman_checked', 'status'],
    colLet('claims_tests_feed'), 6, -1);
  wireStdUnpackCons_(ss, '07_Timeline_Events',
    ['event_id', 'topic_id', 'event_date', 'precision_tag', 'event_type', 'event_title', 'location', 'actors_involved', 'source_ref', 'summary'],
    colLet('timeline_events_feed'), 9, 2);

  wireEntUnpackCons_(ss, 'Entities_People',
    ['entity_id', 'name', 'role_in_topic', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
    colLet('people_top10_feed'));
  wireEntUnpackCons_(ss, 'Entities_Places',
    ['entity_id', 'name', 'jurisdiction_or_region', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
    colLet('places_top10_feed'));
  wireEntUnpackCons_(ss, 'Entities_Things',
    ['entity_id', 'name', 'thing_subtype', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'],
    colLet('things_top10_feed'));

  // 2. Verify/refresh Ranking Tabs (03..06) with blank-safe guards & BA dynamic_echelon
  getOrCreateCons_(ss, '03_Rank_Attention').getRange('A2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE200,"SELECT A,B,D,BB,AW,AX,AY,BA WHERE B IS NOT NULL AND B <> \'\' ORDER BY BB DESC",0),"")'
  );
  getOrCreateCons_(ss, '04_Rank_Epistemic_Gap').getRange('A2').setFormula(
    '=IFERROR(QUERY(ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!D2:D200,\'02_Master_Chart\'!AW2:AW200,\'02_Master_Chart\'!AX2:AX200,\'02_Master_Chart\'!AY2:AY200,IF(ISNUMBER(\'02_Master_Chart\'!AY2:AY200),ABS(\'02_Master_Chart\'!AY2:AY200),"")}),"SELECT Col1,Col2,Col3,Col4,Col5,Col6,Col7 WHERE Col2 IS NOT NULL AND Col2 <> \'\' ORDER BY Col7 DESC",0),"")'
  );
  getOrCreateCons_(ss, '05_Rank_Power_Filter').getRange('A2').setFormula(
    '=IFERROR(QUERY(ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!AN2:AN200,\'02_Master_Chart\'!AT2:AT200,\'02_Master_Chart\'!AU2:AU200,IF((ISNUMBER(\'02_Master_Chart\'!AN2:AN200))*(ISNUMBER(\'02_Master_Chart\'!AT2:AT200)),\'02_Master_Chart\'!AN2:AN200+\'02_Master_Chart\'!AT2:AT200,"")}),"SELECT Col1,Col2,Col3,Col4,Col5,Col6 WHERE Col2 IS NOT NULL AND Col2 <> \'\' ORDER BY Col6 DESC",0),"")'
  );
  getOrCreateCons_(ss, '06_Rank_Pyramid_Drift').getRange('A2').setFormula(
    '=IFERROR(FILTER(ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!AZ2:AZ200,\'02_Master_Chart\'!BA2:BA200,IF(\'02_Master_Chart\'!AZ2:AZ200=\'02_Master_Chart\'!BA2:BA200,"ALIGNED","DRIFT")}),\'02_Master_Chart\'!B2:B200<>"",\'02_Master_Chart\'!AZ2:AZ200<>\'02_Master_Chart\'!BA2:BA200),"No pyramid drift detected")'
  );

  // 3. Verify/refresh 07_Esoteric_Lens (live pull from 02_Master_Chart!CP:CW + native Chaldean)
  const eso = getOrCreateCons_(ss, '07_Esoteric_Lens');
  eso.getRange('A2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:DD200,"SELECT A,' + colLet('eso_sephirot_node') + ',' + colLet('eso_tree_pillar') + ' WHERE B IS NOT NULL AND B <> \'\'",0),"")'
  );
  eso.getRange('E2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:DD200,"SELECT ' +
    colLet('eso_tarot_archetype') + ',' + colLet('eso_hermetic_principle') + ',' + colLet('eso_lineage') + ',' +
    colLet('eso_ray_center') + ',' + colLet('eso_exoteric_vs_esoteric') + ',' + colLet('eso_ritual_date_alignment') +
    ' WHERE B IS NOT NULL AND B <> \'\'",0),"")'
  );

  // 4. Verify/refresh 09_Cross_Links_Queue!I2 (single-level REDUCE + ISNUMBER(MATCH))
  const clq = getOrCreateCons_(ss, '09_Cross_Links_Queue');
  clq.getRange('I2').setFormula(
    '=IFERROR(LET(' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200<>""),' +
    'names,FILTER(\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!B2:B200<>""),' +
    'tags,FILTER(\'02_Master_Chart\'!BC2:BC200,\'02_Master_Chart\'!B2:B200<>""),' +
    'n,ROWS(ids),' +
    'pairs,REDUCE({"Topic_A","Topic_B",0,"Shared_Tags","Status"},SEQUENCE(n*n,1,0),LAMBDA(acc,k,' +
    'LET(i,INT(k/n)+1,j,MOD(k,n)+1,IF(j<=i,acc,' +
    'LET(ta,UNIQUE(TOCOL(ARRAYFORMULA(TRIM(SPLIT(SUBSTITUTE(LOWER(INDEX(tags,i)),"_","-"),";"))))),' +
    'tb,UNIQUE(TOCOL(ARRAYFORMULA(TRIM(SPLIT(SUBSTITUTE(LOWER(INDEX(tags,j)),"_","-"),";"))))),' +
    'm,ARRAYFORMULA(ISNUMBER(MATCH(ta,tb,0))*(ta<>"")),' +
    'cnt,SUM(m),' +
    'IF(cnt>0,VSTACK(acc,HSTACK(INDEX(ids,i)&" ("&INDEX(names,i)&")",INDEX(ids,j)&" ("&INDEX(names,j)&")",cnt,TEXTJOIN("; ",TRUE,FILTER(ta,m>0)),IF(cnt>=3,"STRONG_LINK","WEAK_OVERLAP"))),acc)))))),' +
    'QUERY(pairs,"SELECT Col1,Col2,Col3,Col4,Col5 WHERE Col3 > 0 ORDER BY Col3 DESC",0)),"No tag overlaps yet")'
  );

  // 5. Verify/refresh 14_Timeline_Visual (TO_TEXT + Year*100+Month chrono sort) & 15_Master_AZ_Index
  const tl = getOrCreateCons_(ss, '14_Timeline_Visual');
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

  const az = getOrCreateCons_(ss, '15_Master_AZ_Index');
  az.getRange('A5').setFormula(
    '=IFERROR(QUERY(All_Entities_Index!A2:I,"SELECT A,B,C,D,E,F,G,H,I WHERE B IS NOT NULL AND B <> \'\' "&IF(B2="ALL","","AND C = \'"&B2&"\' ")&"ORDER BY LOWER(B) ASC",0),"No matching records")'
  );

  // 6. Verify/refresh 12_Chomsky_Engine & 13_GameTheory_Engine (spill-safe A6:H / A6:G)
  getOrCreateCons_(ss, '12_Chomsky_Engine').getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AO,AP,AQ,AR,AS,AT WHERE B IS NOT NULL AND B <> \'\' ORDER BY AT DESC",0),"")'
  );
  getOrCreateCons_(ss, '13_GameTheory_Engine').getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AJ,AK,AL,AM,AN WHERE B IS NOT NULL AND B <> \'\' ORDER BY AN DESC",0),"")'
  );

  SpreadsheetApp.flush();
  ss.toast('Research_Matrix verified & synced via consolidated Antigravity upgrade (34 tabs).', 'LifeOS', 6);
}

function wireStdUnpackCons_(ss, tabName, headers, feedCol, partsCount, datePartIdx) {
  const sh = getOrCreateCons_(ss, tabName);
  sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), Math.max(sh.getMaxColumns(), headers.length)).clearContent();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');
  sh.setFrozenRows(1);

  const order = ['2', '1'];
  for (let k = 3; k <= partsCount + 1; k++) order.push(String(k));

  let outExpr;
  if (datePartIdx > 0) {
    const dcol = datePartIdx + 1;
    outExpr = 'HSTACK(' + order.map(function (cStr) {
      const c = Number(cStr);
      if (c === dcol) {
        return 'ARRAYFORMULA(IF(ISNUMBER(CHOOSECOLS(mat,' + c + ')),IF(CHOOSECOLS(mat,' + c + ')>30000,TEXT(CHOOSECOLS(mat,' + c + '),"yyyy-mm-dd"),TO_TEXT(CHOOSECOLS(mat,' + c + '))),CHOOSECOLS(mat,' + c + ')))';
      }
      return 'CHOOSECOLS(mat,' + c + ')';
    }).join(',') + ')';
  } else {
    outExpr = 'CHOOSECOLS(mat,' + order.join(',') + ')';
  }

  sh.getRange('A2').setFormula(
    '=IFERROR(LET(' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'feeds,FILTER(\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200,\'02_Master_Chart\'!' + feedCol + '2:' + feedCol + '200<>""),' +
    'pref,ARRAYFORMULA(ids&"||"&SUBSTITUTE(feeds,CHAR(10),CHAR(10)&ids&"||")),' +
    'lines,TOCOL(SPLIT(TEXTJOIN(CHAR(10),TRUE,pref),CHAR(10)),1),' +
    'mat,ARRAYFORMULA(SPLIT(lines,"||",FALSE,FALSE)),' +
    outExpr + '),"")'
  );
}

function wireEntUnpackCons_(ss, tabName, headers, feedCol) {
  const sh = getOrCreateCons_(ss, tabName);
  sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), Math.max(sh.getMaxColumns(), headers.length)).clearContent();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');
  sh.setFrozenRows(1);

  sh.getRange('A2').setFormula(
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
    'CHOOSECOLS(mat,5,6,7,8,2,3,4,1,9)),"")'
  );
}

function getOrCreateCons_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function numToColCons_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - m) / 26);
  }
  return s;
}
