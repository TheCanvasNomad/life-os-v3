/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX: SINGLE-SOURCE-OF-TRUTH UNIFIED MASTER FEED
 * File: convert_to_unified_master_feed.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Hardened Architecture Fixes Applied Over Draft:
 *   1. Non-Destructive Migration FIRST: Before rebuilding `17_Filter_Rubric_Audit`
 *      and `07_Esoteric_Lens`, reads existing live `*_PROOF` texts and esoteric
 *      rows and migrates them into `02_Master_Chart` cols `BF..CW` (108 cols
 *      total `A:DD`), preventing any data loss.
 *   2. Fixed Missing Derived Scores on `17_Filter_Rubric_Audit`: Wires ALL 13
 *      derived score columns (`AQ:AW` Chomsky + `CD:CI` Game Theory &
 *      `Proof_Density_Pct`) alongside the 36 live `[Gate, *_PROOF_TEXT]` pairs.
 *   3. Fixed `07_Esoteric_Lens`: Eliminates duplicate `LABEL` row bug, pulls
 *      live from `02_Master_Chart!CP..CW`, and computes `gematria_chaldean`
 *      natively via pure-Sheets `LET` + `SWITCH` formula (zero script lag).
 *   4. Fixed `09_Cross_Links_Queue`: Replaced invalid `COUNTIF(SPLIT(...))`
 *      (fails on virtual arrays in Google Sheets) with `ISNUMBER(MATCH(...))`
 *      + `_`-to-`-` normalization inside `REDUCE`/`LAMBDA`, outputting 5 live
 *      columns (`Topic_A`, `Topic_B`, `Shared_Tag_Count`, `Shared_Tags`, `Link_Status`).
 * ============================================================================
 */

function convertToUnifiedMasterFeed() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart');

  const chomskyGates = [
    'OWN_G1', 'OWN_G2', 'OWN_G3', 'OWN_G4',
    'AD_G1', 'AD_G2', 'AD_G3', 'AD_G4',
    'SRC_G1', 'SRC_G2', 'SRC_G3', 'SRC_G4',
    'FLK_G1', 'FLK_G2', 'FLK_G3', 'FLK_G4',
    'THR_G1', 'THR_G2', 'THR_G3', 'THR_G4'
  ];
  const gtGates = [
    'MASS_G1', 'MASS_G2', 'MASS_G3', 'MASS_G4',
    'ENG_G1', 'ENG_G2', 'ENG_G3', 'ENG_G4',
    'CRD_G1', 'CRD_G2', 'CRD_G3', 'CRD_G4',
    'SEC_G1', 'SEC_G2', 'SEC_G3', 'SEC_G4'
  ];
  const allGates = chomskyGates.concat(gtGates);

  const newMasterHeaders = []
    .concat(chomskyGates.map(function (g) { return g + '_PROOF'; }))
    .concat(gtGates.map(function (g) { return g + '_PROOF'; }))
    .concat([
      'eso_sephirot_node', 'eso_tree_pillar', 'eso_tarot_archetype',
      'eso_hermetic_principle', 'eso_lineage', 'eso_ray_center',
      'eso_exoteric_vs_esoteric', 'eso_ritual_date_alignment',
      'sources_feed', 'actors_capital_feed', 'claims_tests_feed',
      'people_top10_feed', 'places_top10_feed', 'things_top10_feed',
      'timeline_events_feed'
    ]);

  // Append only missing headers onto 02_Master_Chart (Cols 58..108 = BF..DD)
  const existingHeaders = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const missing = newMasterHeaders.filter(function (h) { return existingHeaders.indexOf(h) === -1; });
  if (missing.length > 0) {
    const startCol = existingHeaders.length + 1;
    master.getRange(1, startCol, 1, missing.length)
      .setValues([missing])
      .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setWrap(true);
  }

  const allHeaders = master.getRange(1, 1, 1, master.getLastColumn()).getValues()[0];
  const mColIdx = function (name) { return allHeaders.indexOf(name) + 1; };
  const mCol = function (name) { return colToLetter_(mColIdx(name)); };

  // Snapshot existing live proofs & esoteric rows into 02_Master_Chart before rebuilding views
  migrateExistingProofsAndEsoteric_(ss, master, allGates, mColIdx);

  // 1. Dynamic 17_Filter_Rubric_Audit (reads *_PROOF directly from 02_Master_Chart + all 13 derived scores)
  const audit = getOrCreateUnified_(ss, '17_Filter_Rubric_Audit');
  audit.clear();
  audit.setHiddenGridlines(true);

  const auditHeaders = ['topic_id', 'term_or_topic'];
  chomskyGates.forEach(function (g) { auditHeaders.push(g, g + '_PROOF_TEXT'); });
  auditHeaders.push('OWN_Score', 'AD_Score', 'SRC_Score', 'FLK_Score', 'THR_Score', 'Chomsky_0_100', 'Chomsky_Tier');
  gtGates.forEach(function (g) { auditHeaders.push(g, g + '_PROOF_TEXT'); });
  auditHeaders.push('MASS_Score', 'ENG_Score', 'CRD_Score', 'SEC_Score', 'GameTheory_0_100', 'Proof_Density_Pct');

  audit.getRange(1, 1, 1, auditHeaders.length)
    .setValues([auditHeaders])
    .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setWrap(true);
  audit.setFrozenRows(1);
  audit.setFrozenColumns(2);
  audit.getRange('A2').setFormula('=IFERROR(FILTER(\'02_Master_Chart\'!A2:B200,\'02_Master_Chart\'!B2:B200<>""),"")');

  const rows = 40;
  const aColIdx = function (name) { return auditHeaders.indexOf(name) + 1; };

  allGates.forEach(function (g) {
    const gIdx = aColIdx(g);
    const pIdx = gIdx + 1;
    const masterProofCol = mCol(g + '_PROOF');
    const gFormulas = [];
    const pFormulas = [];
    for (let r = 2; r <= rows + 1; r++) {
      const pRef = colToLetter_(pIdx) + r;
      pFormulas.push([
        '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + masterProofCol + '$2:$' + masterProofCol + '$200,MATCH($A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""))'
      ]);
      gFormulas.push([
        '=IF(TRIM($A' + r + '&"")="","",AND(TRIM(TO_TEXT(' + pRef + '))<>"",NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + pRef + '))),"^(N/A|NONE|UNRESOLVED|FALSE)$"))))'
      ]);
    }
    audit.getRange(2, gIdx, rows, 1).setFormulas(gFormulas).setHorizontalAlignment('center').setFontWeight('bold');
    audit.getRange(2, pIdx, rows, 1).setFormulas(pFormulas).setWrap(true);
  });

  const sumGrp = function (pref, r) {
    const refs = [1, 2, 3, 4].map(function (k) {
      return 'IF(' + colToLetter_(aColIdx(pref + '_G' + k)) + r + '=TRUE,1,0)';
    }).join('+');
    return '=IF(TRIM($B' + r + '&"")="","",1+(' + refs + '))';
  };

  const chStart = aColIdx('OWN_Score');
  const chDerived = [];
  for (let r = 2; r <= rows + 1; r++) {
    const ow = colToLetter_(chStart) + r;
    const ad = colToLetter_(chStart + 1) + r;
    const sr = colToLetter_(chStart + 2) + r;
    const fl = colToLetter_(chStart + 3) + r;
    const th = colToLetter_(chStart + 4) + r;
    const tot = colToLetter_(chStart + 5) + r;
    chDerived.push([
      sumGrp('OWN', r), sumGrp('AD', r), sumGrp('SRC', r), sumGrp('FLK', r), sumGrp('THR', r),
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + ow + '*0.20)+(' + ad + '*0.15)+(' + sr + '*0.25)+(' + fl + '*0.20)+(' + th + '*0.20))*20,1))',
      '=IF(NOT(ISNUMBER(' + tot + ')),"",IF(' + tot + '>=80,"Institutional Lock",IF(' + tot + '>=60,"Heavy Gatekeeping",IF(' + tot + '>=35,"Bounded Debate","Low Filter"))))'
    ]);
  }
  audit.getRange(2, chStart, rows, 7).setFormulas(chDerived).setBackground('#FEF2F2').setFontWeight('bold').setHorizontalAlignment('center');

  const gtStart = aColIdx('MASS_Score');
  const gtDerived = [];
  for (let r = 2; r <= rows + 1; r++) {
    const ma = colToLetter_(gtStart) + r;
    const en = colToLetter_(gtStart + 1) + r;
    const cr = colToLetter_(gtStart + 2) + r;
    const se = colToLetter_(gtStart + 3) + r;
    const proofRefs = allGates.map(function (g) {
      return 'IF(' + colToLetter_(aColIdx(g)) + r + '=TRUE,1,0)';
    }).join('+');
    gtDerived.push([
      sumGrp('MASS', r), sumGrp('ENG', r), sumGrp('CRD', r), sumGrp('SEC', r),
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + ma + '*' + en + '*' + cr + ')/125)*100*(' + se + '/5),1))',
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + proofRefs + ')/36)*100,1))'
    ]);
  }
  audit.getRange(2, gtStart, rows, 6).setFormulas(gtDerived).setBackground('#EFF6FF').setFontWeight('bold').setHorizontalAlignment('center');

  // 2. Dynamic 07_Esoteric_Lens (pulls live from 02_Master_Chart + native Chaldean formula in Col D)
  const eso = getOrCreateUnified_(ss, '07_Esoteric_Lens');
  eso.clear();
  eso.setHiddenGridlines(true);
  eso.getRange('A1:J1').setValues([[
    'topic_id', 'sephirot_node', 'tree_pillar', 'gematria_chaldean',
    'tarot_or_archetype', 'hermetic_principle', 'esoteric_lineage',
    'ray_center', 'exoteric_vs_esoteric', 'ritual_or_date_alignment'
  ]]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');
  eso.setFrozenRows(1);

  eso.getRange('A2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:DD200,"SELECT A,' + mCol('eso_sephirot_node') + ',' + mCol('eso_tree_pillar') + ' WHERE B IS NOT NULL AND B <> \'\'",0),"")'
  );
  const gemFormulas = [];
  for (let r = 2; r <= 51; r++) {
    gemFormulas.push([
      '=IF(TRIM(A' + r + '&"")="","",LET(nm,IFERROR(INDEX(\'02_Master_Chart\'!$B$2:$B$200,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""),s,REGEXREPLACE(UPPER(nm),"[^A-Z]",""),IF(LEN(s)=0,"",LET(tot,SUM(ARRAYFORMULA(IFERROR(SWITCH(MID(s,SEQUENCE(LEN(s)),1),"A",1,"I",1,"J",1,"Q",1,"Y",1,"B",2,"K",2,"R",2,"C",3,"G",3,"L",3,"S",3,"D",4,"M",4,"T",4,"E",5,"H",5,"N",5,"X",5,"U",6,"V",6,"W",6,"O",7,"Z",7,"F",8,"P",8,0),0))),tot&" / "&(MOD(tot-1,9)+1)))))'
    ]);
  }
  eso.getRange('D2:D51').setFormulas(gemFormulas).setHorizontalAlignment('center').setFontWeight('bold');
  eso.getRange('E2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:DD200,"SELECT ' +
    mCol('eso_tarot_archetype') + ',' + mCol('eso_hermetic_principle') + ',' + mCol('eso_lineage') + ',' +
    mCol('eso_ray_center') + ',' + mCol('eso_exoteric_vs_esoteric') + ',' + mCol('eso_ritual_date_alignment') +
    ' WHERE B IS NOT NULL AND B <> \'\'",0),"")'
  );

  // 3. Dynamic 09_Cross_Links_Queue (live ISNUMBER(MATCH) tag-overlap formula engine in I2:M)
  const clq = getOrCreateUnified_(ss, '09_Cross_Links_Queue');
  clq.getRange('I2:M50').clearContent();
  clq.getRange('I1:M1').setValues([['Topic_A', 'Topic_B', 'Shared_Tag_Count', 'Shared_Tags', 'Link_Status']])
    .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');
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

  SpreadsheetApp.flush();
  ss.toast('Unified single-source-of-truth feed wired cleanly to 108-col 02_Master_Chart.', 'LifeOS', 6);
}

function migrateExistingProofsAndEsoteric_(ss, master, allGates, mColIdx) {
  const mIds = master.getRange('A2:A200').getValues().flat().map(function (v) { return String(v || '').trim(); });
  const rowById = {};
  mIds.forEach(function (id, i) { if (id) rowById[id] = i + 2; });

  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (audit && audit.getLastRow() >= 2 && audit.getLastColumn() >= 10) {
    const aHdrs = audit.getRange(1, 1, 1, audit.getLastColumn()).getValues()[0];
    const aVals = audit.getRange(2, 1, audit.getLastRow() - 1, audit.getLastColumn()).getValues();
    aVals.forEach(function (row) {
      const tid = String(row[0] || '').trim();
      const targetRow = rowById[tid];
      if (!targetRow) return;
      allGates.forEach(function (g) {
        const srcIdx = aHdrs.indexOf(g + '_PROOF') !== -1 ? aHdrs.indexOf(g + '_PROOF') : aHdrs.indexOf(g + '_PROOF_TEXT');
        if (srcIdx !== -1 && String(row[srcIdx] || '').trim() !== '') {
          const dstCol = mColIdx(g + '_PROOF');
          if (dstCol > 0 && String(master.getRange(targetRow, dstCol).getValue() || '').trim() === '') {
            master.getRange(targetRow, dstCol).setValue(row[srcIdx]);
          }
        }
      });
    });
  }

  const eso = ss.getSheetByName('07_Esoteric_Lens');
  if (eso && eso.getLastRow() >= 2 && !eso.getRange('A2').getFormula()) {
    const eVals = eso.getRange(2, 1, eso.getLastRow() - 1, 10).getValues();
    const mapCols = [
      [1, 'eso_sephirot_node'], [2, 'eso_tree_pillar'], [4, 'eso_tarot_archetype'],
      [5, 'eso_hermetic_principle'], [6, 'eso_lineage'], [7, 'eso_ray_center'],
      [8, 'eso_exoteric_vs_esoteric'], [9, 'eso_ritual_date_alignment']
    ];
    eVals.forEach(function (row) {
      const tid = String(row[0] || '').trim();
      const targetRow = rowById[tid];
      if (!targetRow) return;
      mapCols.forEach(function (pair) {
        const dstCol = mColIdx(pair[1]);
        if (dstCol > 0 && String(row[pair[0]] || '').trim() !== '') {
          master.getRange(targetRow, dstCol).setValue(row[pair[0]]);
        }
      });
    });
  }
}

function colToLetter_(col) {
  let s = '';
  while (col > 0) {
    const m = (col - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    col = Math.floor((col - m) / 26);
  }
  return s;
}

function getOrCreateUnified_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
