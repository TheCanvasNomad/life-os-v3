/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 7: END-TO-END PROOF-GATED BLOOM RUBRIC WIRING
 * File: scripts/gas/part07_wire_dynamic_bloom_engines.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Completes the zero-circularity single-source-of-truth scoring DAG:
 *   02_Master_Chart (BF:CO *_PROOF text)
 *     -> 17_Filter_Rubric_Audit (36 dynamic TRUE/FALSE gates -> OWN..THR,
 *        Chomsky_0_100, Chomsky_Tier, MASS..SEC, GameTheory_0_100,
 *        Proof_Density_Pct)
 *     -> 02_Master_Chart (AJ:AN Game Theory & AO:AU Chomsky live INDEX/MATCH)
 *     -> 12_Chomsky_Engine & 13_GameTheory_Engine (preserving Phase 2 KPI
 *        headers, sparklines, legends, & rationale + live `proof_density_pct`)
 *     -> 11_Pyramid_Visual, 16_Iceberg_Visual, All_Entities_Index,
 *        15_Master_AZ_Index
 *
 * Hardening vs. raw draft:
 *   1. Uses `TRIM(cell&"")=""` and `NOT(ISNUMBER(...))` guards instead of
 *      blank checks that misfire on formula `""` outputs.
 *   2. Preserves the full Phase 2 executive KPI strips, legends, sparklines,
 *      `why_filtered`, `math_breakdown`, and `why_this_score` on BOTH
 *      `12_Chomsky_Engine` and `13_GameTheory_Engine`, appending live
 *      `proof_density_pct` (`O` on Chomsky, `N` on Game Theory) non-destructively.
 */

function part07_WireDynamicBloomEngines() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart');

  const mHeaders = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const mCol = name => {
    const idx = mHeaders.indexOf(name);
    if (idx === -1) throw new Error('Missing "' + name + '" in 02_Master_Chart. Run Part 1 first.');
    return numToCol_(idx + 1);
  };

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

  // 1. Rebuild 17_Filter_Rubric_Audit (36 proof-gated dynamic TRUE/FALSE gates)
  const audit = getOrCreate_(ss, '17_Filter_Rubric_Audit');
  audit.clear();

  const aHeaders = ['topic_id', 'term_or_topic'];
  chomskyGates.forEach(g => aHeaders.push(g, g + '_PROOF_TEXT'));
  aHeaders.push('OWN_Score', 'AD_Score', 'SRC_Score', 'FLK_Score', 'THR_Score', 'Chomsky_0_100', 'Chomsky_Tier');
  gtGates.forEach(g => aHeaders.push(g, g + '_PROOF_TEXT'));
  aHeaders.push('MASS_Score', 'ENG_Score', 'CRD_Score', 'SEC_Score', 'GameTheory_0_100', 'Proof_Density_Pct');

  audit.getRange(1, 1, 1, aHeaders.length)
    .setValues([aHeaders])
    .setBackground('#0f172a')
    .setFontColor('#f8fafc')
    .setFontWeight('bold')
    .setWrap(true);
  audit.setFrozenRows(1);
  audit.setFrozenColumns(2);

  audit.getRange('A2').setFormula(
    '=IFERROR(FILTER(\'02_Master_Chart\'!A2:B200,\'02_Master_Chart\'!B2:B200<>""),"")'
  );

  const rows = 40; // Rows 2..41 (expandable)
  const aIdx = name => aHeaders.indexOf(name) + 1;
  const aLet = name => numToCol_(aIdx(name));

  chomskyGates.concat(gtGates).forEach(g => {
    const gCol = aIdx(g);
    const pCol = gCol + 1;
    const pLetter = numToCol_(pCol);
    const mpLetter = mCol(g + '_PROOF');

    const pFormulas = [];
    const gFormulas = [];
    for (let r = 2; r <= rows + 1; r++) {
      pFormulas.push([
        '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + mpLetter + '$2:$' + mpLetter + '$200,MATCH($A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""))'
      ]);
      gFormulas.push([
        '=IF(TRIM($A' + r + '&"")="","",AND(TRIM(' + pLetter + r + '&"")<>"",NOT(REGEXMATCH(UPPER(TRIM(' + pLetter + r + '&"")),"^(N/A|NONE|UNRESOLVED|FALSE)$"))))'
      ]);
    }
    audit.getRange(2, pCol, rows, 1).setFormulas(pFormulas).setWrap(true);
    audit.getRange(2, gCol, rows, 1).setFormulas(gFormulas).setHorizontalAlignment('center');
  });

  const sumGate = (prefix, r) =>
    '=IF(TRIM($B' + r + '&"")="","",1+(' +
    [1, 2, 3, 4].map(i => 'IF(' + aLet(prefix + '_G' + i) + r + '=TRUE,1,0)').join('+') +
    '))';

  const chScores = [];
  for (let r = 2; r <= rows + 1; r++) {
    const own = aLet('OWN_Score') + r;
    const ad  = aLet('AD_Score') + r;
    const src = aLet('SRC_Score') + r;
    const flk = aLet('FLK_Score') + r;
    const thr = aLet('THR_Score') + r;
    const tot = aLet('Chomsky_0_100') + r;
    chScores.push([
      sumGate('OWN', r), sumGate('AD', r), sumGate('SRC', r), sumGate('FLK', r), sumGate('THR', r),
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + own + '*0.2)+(' + ad + '*0.15)+(' + src + '*0.25)+(' + flk + '*0.2)+(' + thr + '*0.2))*20,1))',
      '=IF(NOT(ISNUMBER(' + tot + ')),"",IF(' + tot + '>=80,"Institutional Lock",IF(' + tot + '>=60,"Heavy Gatekeeping",IF(' + tot + '>=35,"Bounded Debate","Low Filter"))))'
    ]);
  }
  audit.getRange(2, aIdx('OWN_Score'), rows, 7)
    .setFormulas(chScores).setBackground('#fef2f2').setFontWeight('bold');

  const allGates = chomskyGates.concat(gtGates);
  const gtScores = [];
  for (let r = 2; r <= rows + 1; r++) {
    const ma = aLet('MASS_Score') + r;
    const en = aLet('ENG_Score') + r;
    const cr = aLet('CRD_Score') + r;
    const se = aLet('SEC_Score') + r;
    const totalTrue = allGates.map(g => 'IF(' + aLet(g) + r + '=TRUE,1,0)').join('+');
    gtScores.push([
      sumGate('MASS', r), sumGate('ENG', r), sumGate('CRD', r), sumGate('SEC', r),
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + ma + '*' + en + '*' + cr + ')/125)*100*(' + se + '/5),1))',
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + totalTrue + ')/36)*100,1))'
    ]);
  }
  audit.getRange(2, aIdx('MASS_Score'), rows, 6)
    .setFormulas(gtScores).setBackground('#eff6ff').setFontWeight('bold');

  // 2. Mirror live rubric scores back into 02_Master_Chart (AJ:AN & AO:AU)
  const auditCols = [
    aLet('MASS_Score'), aLet('ENG_Score'), aLet('CRD_Score'), aLet('SEC_Score'), aLet('GameTheory_0_100'),
    aLet('OWN_Score'), aLet('AD_Score'), aLet('SRC_Score'), aLet('FLK_Score'), aLet('THR_Score'),
    aLet('Chomsky_0_100'), aLet('Chomsky_Tier')
  ];
  const backRows = [];
  for (let r = 2; r <= rows + 1; r++) {
    backRows.push(auditCols.map(col =>
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + col + '$2:$' + col + '$45,MATCH($A' + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
    ));
  }
  master.getRange(2, 36, rows, 12).setFormulas(backRows); // AJ:AU

  // 3. Non-destructively wire live proof_density_pct onto 12_Chomsky_Engine (O) & 13_GameTheory_Engine (N)
  const pdCol = aLet('Proof_Density_Pct');
  [
    { name: '12_Chomsky_Engine', colNum: 15 },
    { name: '13_GameTheory_Engine', colNum: 14 }
  ].forEach(cfg => {
    const sh = ss.getSheetByName(cfg.name);
    if (!sh) return;
    if (sh.getMaxColumns() < cfg.colNum) {
      sh.insertColumnsAfter(sh.getMaxColumns(), cfg.colNum - sh.getMaxColumns());
    }
    sh.getRange(5, cfg.colNum)
      .setValue('proof_density_pct')
      .setBackground('#1e293b')
      .setFontColor('#f8fafc')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
    const pdRows = [];
    for (let r = 6; r <= rows + 5; r++) {
      pdRows.push([
        '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + pdCol + '$2:$' + pdCol + '$45,MATCH($A' + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
      ]);
    }
    sh.getRange(6, cfg.colNum, rows, 1)
      .setFormulas(pdRows)
      .setNumberFormat('0.0"%"')
      .setHorizontalAlignment('center')
      .setFontWeight('bold');
    sh.setColumnWidth(cfg.colNum, 125);
  });

  SpreadsheetApp.flush();
  ss.toast('Part 7 done: Proof-gated Bloom rubric drives 02_Master_Chart + both engines live.', 'LifeOS', 6);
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
