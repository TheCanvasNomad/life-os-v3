/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 16: 20_TAGS_CLOUD & 07_ESOTERIC_LENS LIVE MIRROR
 * File: scripts/gas/part16_tags_cloud_and_esoteric_lens.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Builds `20_Tags_Cloud` (Law 8 compliant: zero merged cells, live `=NOW()`,
 *    4-metric KPI bar) as a 100% live tag frequency rollup from
 *    `02_Master_Chart!master_tags`:
 *      - Uses virtual-array safe `SUM(ARRAYFORMULA(IF(clean=t,1,0)))` instead
 *        of `COUNTIF(clean, t)` (which fails in Sheets on non-range arrays).
 *      - Normalizes `_` -> `-` and splits `A6:B` separately from `C`
 *        (`SPARKLINE`) and `D` (`topics_using_tag` via `ISNUMBER(SEARCH(...))`)
 *        so there is zero `#REF!` array-overwrite collision.
 * 2. Keeps `07_Esoteric_Lens` as a pure split-`QUERY` dynamic mirror of
 *    `02_Master_Chart!eso_*` + pure-Sheets Chaldean Gematria (`D2:D60`).
 */

function part16_TagsCloudAndEsotericLens() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const lastCol = Math.max(master.getLastColumn(), 1);
  const lastColLet = colLetFromNum_(lastCol);
  const headers = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const colLet = name => {
    const idx = headers.indexOf(name);
    if (idx === -1) throw new Error('Missing "' + name + '" on 02_Master_Chart.');
    return colLetFromNum_(idx + 1);
  };

  const tagCol = colLet('master_tags');

  // 1. 20_Tags_Cloud (Law 8 executive layout, collision-free A6:B spill + C sparkline + D topics)
  const tc = ss.getSheetByName('20_Tags_Cloud') || ss.insertSheet('20_Tags_Cloud');
  tc.clear();
  tc.setHiddenGridlines(true);

  tc.getRange('A1:D1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  tc.getRange('A1').setValue('🏷️ 20_TAGS_CLOUD — LIVE TAG FREQUENCY & CROSS-TOPIC CLUSTER ROLLUP (v3.7.7)');
  tc.getRange('A2:D2').setValues([[
    'Unique_Tags', 'Shared_Tags (2+)', 'Total_Tag_Uses', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  tc.getRange('A3:D3').setFormulas([[
    '=COUNTIF(A6:A205,"?*")',
    '=COUNTIF(B6:B205,">=2")',
    '=SUM(B6:B205)',
    '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  tc.getRange('D3').setNumberFormat('yyyy-mm-dd hh:mm');

  tc.getRange('A5:D5').setValues([[
    'tag', 'count', 'frequency_bar', 'topics_using_tag'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold');
  tc.setFrozenRows(5);

  tc.getRange('A6').setFormula(
    '=IFERROR(LET(' +
    'rawTags,FILTER(\'02_Master_Chart\'!' + tagCol + '2:' + tagCol + '200,\'02_Master_Chart\'!' + tagCol + '2:' + tagCol + '200<>""),' +
    'norm,SUBSTITUTE(SUBSTITUTE(LOWER(TEXTJOIN(";",TRUE,rawTags)),",",";"),"_","-"),' +
    'flat,TOCOL(ARRAYFORMULA(TRIM(SPLIT(norm,";"))),1),' +
    'clean,FILTER(flat,flat<>""),' +
    'uniq,UNIQUE(clean),' +
    'cnts,MAP(uniq,LAMBDA(t,SUM(ARRAYFORMULA(IF(clean=t,1,0))))),' +
    'SORT(HSTACK(uniq,cnts),2,FALSE,1,TRUE)),"No tags yet")'
  );

  const cdFormulas = [];
  for (let r = 6; r <= 205; r++) {
    cdFormulas.push([
      '=IF(NOT(ISNUMBER(B' + r + ')),"",SPARKLINE(B' + r + ',{"charttype","bar";"max",MAX(1,MAX($B$6:$B$205));"color1","#0EA5E9"}))',
      '=IF(TRIM(A' + r + '&"")="","",IFERROR(TEXTJOIN(", ",TRUE,FILTER(\'02_Master_Chart\'!$A$2:$A$200&" ("&\'02_Master_Chart\'!$B$2:$B$200&")",ARRAYFORMULA(ISNUMBER(SEARCH(";"&A' + r + '&";",";"&REGEXREPLACE(SUBSTITUTE(SUBSTITUTE(LOWER(\'02_Master_Chart\'!$' + tagCol + '$2:$' + tagCol + '$200),",",";"),"_","-"),"\\\\s*;\\\\s*",";")&";"))))),""))'
    ]);
  }
  tc.getRange('C6:D205').setFormulas(cdFormulas);
  tc.getRange('B6:B205').setHorizontalAlignment('center').setFontWeight('bold');
  tc.getRange('A6:D205').setVerticalAlignment('middle').setWrap(true);
  [230, 95, 165, 620].forEach((w, i) => tc.setColumnWidth(i + 1, w));

  // 2. 07_Esoteric_Lens (split-QUERY + pure-Sheets Chaldean Gematria, zero static rows)
  const eso = ss.getSheetByName('07_Esoteric_Lens') || ss.insertSheet('07_Esoteric_Lens');
  eso.clear();
  eso.getRange('A1:J1').setValues([[
    'topic_id', 'sephirot_node', 'tree_pillar', 'gematria_chaldean', 'tarot_or_archetype',
    'hermetic_principle', 'esoteric_lineage', 'ray_center', 'exoteric_vs_esoteric', 'ritual_or_date_alignment'
  ]]).setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold');
  eso.setFrozenRows(1);

  eso.getRange('A2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT A,' + colLet('eso_sephirot_node') + ',' + colLet('eso_tree_pillar') +
    ' WHERE B IS NOT NULL AND B <> \'\'",0),"")'
  );
  eso.getRange('E2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT ' + colLet('eso_tarot_archetype') + ',' + colLet('eso_hermetic_principle') + ',' +
    colLet('eso_lineage') + ',' + colLet('eso_ray_center') + ',' +
    colLet('eso_exoteric_vs_esoteric') + ',' + colLet('eso_ritual_date_alignment') +
    ' WHERE B IS NOT NULL AND B <> \'\'",0),"")'
  );
  const gemFormulas = [];
  for (let r = 2; r <= 60; r++) {
    gemFormulas.push([
      '=IF(TRIM(A' + r + '&"")="","",LET(' +
      'nm,IFERROR(INDEX(\'02_Master_Chart\'!$B$2:$B$200,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""),' +
      's,REGEXREPLACE(UPPER(nm),"[^A-Z]",""),' +
      'IF(LEN(s)=0,"",LET(' +
      'tot,SUM(ARRAYFORMULA(IFERROR(SWITCH(MID(s,SEQUENCE(LEN(s)),1),' +
      '"A",1,"I",1,"J",1,"Q",1,"Y",1,"B",2,"K",2,"R",2,"C",3,"G",3,"L",3,"S",3,' +
      '"D",4,"M",4,"T",4,"E",5,"H",5,"N",5,"X",5,"U",6,"V",6,"W",6,"O",7,"Z",7,"F",8,"P",8,0),0))),' +
      'tot&" / "&(MOD(tot-1,9)+1)))))'
    ]);
  }
  eso.getRange('D2:D60').setFormulas(gemFormulas).setHorizontalAlignment('center');
  [105, 220, 140, 130, 190, 220, 220, 180, 320, 240].forEach((w, i) => eso.setColumnWidth(i + 1, w));
  eso.getRange('A2:J200').setWrap(true).setVerticalAlignment('top');

  SpreadsheetApp.flush();
  ss.toast('Part 16 done: 20_Tags_Cloud live (virtual-array safe) & 07_Esoteric_Lens synced.', 'LifeOS', 6);
}

function colLetFromNum_(n) {
  let s = '';
  let num = n;
  while (num > 0) {
    const m = (num - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    num = Math.floor((num - m) / 26);
  }
  return s;
}
