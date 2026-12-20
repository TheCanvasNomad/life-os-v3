/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 4: 07_ESOTERIC_LENS DYNAMIC VIEW + PURE-SHEETS GEMATRIA
 * File: scripts/gas/part04_esoteric_lens.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Rebuilds `07_Esoteric_Lens` as a 100% dynamic, zero-error view pulling live
 * from the `eso_*` columns (`CP:CW`) of `02_Master_Chart`:
 *   1. Splits the `QUERY` spill cleanly across `A2` (`A:C`) and `E2` (`E:J`)
 *      so column `D` (`gematria_chaldean`) NEVER triggers a `#REF!` array
 *      overwrite collision.
 *   2. Computes `gematria_chaldean` (`Total / DigitalRoot`) via a pure-Sheets
 *      `LET + SEQUENCE + SWITCH + MOD(tot-1,9)+1` formula (zero Apps Script
 *      custom-function latency or `#NAME?` errors).
 */

function part04_EsotericLens() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart');

  const lastMasterCol = Math.max(master.getLastColumn(), 1);
  const headers = master.getRange(1, 1, 1, lastMasterCol).getValues()[0];
  const lastColLetter = numToCol_(lastMasterCol);

  const mCol = name => {
    const idx = headers.indexOf(name);
    if (idx === -1) {
      throw new Error('Missing column "' + name + '" on 02_Master_Chart. Run Part 1 first.');
    }
    return numToCol_(idx + 1);
  };

  const sh = getOrCreate_(ss, '07_Esoteric_Lens');
  sh.clear();

  sh.getRange('A1:J1').setValues([[
    'topic_id',
    'sephirot_node',
    'tree_pillar',
    'gematria_chaldean',
    'tarot_or_archetype',
    'hermetic_principle',
    'esoteric_lineage',
    'ray_center',
    'exoteric_vs_esoteric',
    'ritual_or_date_alignment'
  ]])
    .setBackground('#0f172a')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 30);

  // Split QUERY spills around Column D so D2:D60 never collides with array expansion
  sh.getRange('A2').setFormula(
    "=IFERROR(QUERY('02_Master_Chart'!A2:" + lastColLetter + "200," +
    '"SELECT A,' + mCol('eso_sephirot_node') + ',' + mCol('eso_tree_pillar') +
    " WHERE B IS NOT NULL AND B <> ''\",0),\"\")"
  );

  sh.getRange('E2').setFormula(
    "=IFERROR(QUERY('02_Master_Chart'!A2:" + lastColLetter + "200," +
    '"SELECT ' +
    mCol('eso_tarot_archetype') + ',' +
    mCol('eso_hermetic_principle') + ',' +
    mCol('eso_lineage') + ',' +
    mCol('eso_ray_center') + ',' +
    mCol('eso_exoteric_vs_esoteric') + ',' +
    mCol('eso_ritual_date_alignment') +
    " WHERE B IS NOT NULL AND B <> ''\",0),\"\")"
  );

  // Pure-Sheets Chaldean Gematria (Total / Digital Root 1-9) in D2:D60
  const gemFormulas = [];
  for (let r = 2; r <= 60; r++) {
    gemFormulas.push([
      '=IF(TRIM(A' + r + '&"")="","",LET(' +
      'nm,IFERROR(INDEX(\'02_Master_Chart\'!$B$2:$B$200,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""),' +
      's,REGEXREPLACE(UPPER(nm),"[^A-Z]",""),' +
      'IF(LEN(s)=0,"",LET(' +
      'tot,SUM(ARRAYFORMULA(IFERROR(SWITCH(MID(s,SEQUENCE(LEN(s)),1),' +
      '"A",1,"I",1,"J",1,"Q",1,"Y",1,' +
      '"B",2,"K",2,"R",2,' +
      '"C",3,"G",3,"L",3,"S",3,' +
      '"D",4,"M",4,"T",4,' +
      '"E",5,"H",5,"N",5,"X",5,' +
      '"U",6,"V",6,"W",6,' +
      '"O",7,"Z",7,' +
      '"F",8,"P",8,0),0))),' +
      'tot&" / "&(MOD(tot-1,9)+1)))))'
    ]);
  }
  sh.getRange('D2:D60').setFormulas(gemFormulas).setHorizontalAlignment('center');

  // Layout polish
  [105, 220, 140, 130, 190, 220, 220, 180, 320, 240].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange('A2:J200').setVerticalAlignment('top').setWrap(true);

  SpreadsheetApp.flush();
  ss.toast('Part 4 done: 07_Esoteric_Lens is live with split-QUERY + pure-Sheets Chaldean Gematria.', 'LifeOS', 4);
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
