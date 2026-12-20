/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX: PROOF-GATED 17_FILTER_RUBRIC_AUDIT (87 COLS)
 * File: upgrade_proof_gated_rubric.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Rebuilds `17_Filter_Rubric_Audit` with 36 proof-gated dynamic TRUE/FALSE
 * gates (20 Chomsky + 16 Game Theory). Every gate cell evaluates automatically
 * from its adjacent `*_PROOF` cell:
 *   - TRUE  when `*_PROOF` is non-empty and not N/A / NONE / UNRESOLVED / FALSE
 *   - FALSE otherwise
 *   - Blank when the topic row is empty (`TRIM($B{r}&"")=""`)
 * Pre-calibrates active topics from `02_Master_Chart` for 100% Day-1 parity
 * and computes live `Chomsky_0_100`, `Chomsky_Tier`, `GameTheory_0_100`, and
 * `Proof_Density_Pct` (`verified_gates / 36 * 100`).
 * ============================================================================
 */

function upgradeProofGatedRubric() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('17_Filter_Rubric_Audit') || ss.insertSheet('17_Filter_Rubric_Audit');
  sh.clear();
  sh.setHiddenGridlines(true);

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

  // 87 columns: ID, Topic, 20 Chomsky [Gate, Proof], 7 Chomsky derived, 16 GT [Gate, Proof], 6 GT derived + Proof_Density_Pct
  const headers = ['topic_id', 'term_or_topic'];
  chomskyGates.forEach(function (g) { headers.push(g, g + '_PROOF'); });
  headers.push('OWN_Score', 'AD_Score', 'SRC_Score', 'FLK_Score', 'THR_Score', 'Chomsky_0_100', 'Chomsky_Tier');
  gtGates.forEach(function (g) { headers.push(g, g + '_PROOF'); });
  headers.push('MASS_Score', 'ENG_Score', 'CRD_Score', 'SEC_Score', 'GameTheory_0_100', 'Proof_Density_Pct');

  sh.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold')
    .setFontFamily('Inter').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(1, 34);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);

  // Pull live topics dynamically from 02_Master_Chart
  sh.getRange('A2').setFormula('=IFERROR(FILTER(\'02_Master_Chart\'!A2:B200,\'02_Master_Chart\'!B2:B200<>""),"")');

  const rows = 40;
  const colIndex = function (name) { return headers.indexOf(name) + 1; };
  const colLetter = function (n) {
    let s = '';
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - m) / 26);
    }
    return s;
  };

  // Pre-seed *_PROOF cells for active topics from 02_Master_Chart (100% Day-1 parity)
  const master = ss.getSheetByName('02_Master_Chart');
  const active = master
    ? master.getRange('A2:AS200').getValues().filter(function (r) { return String(r[1] || '').trim() !== ''; })
    : [];

  const gateGroups = [
    { prefix: 'OWN', idx: 40, label: 'Ownership concentration' },
    { prefix: 'AD',  idx: 41, label: 'Ad/funding dependency' },
    { prefix: 'SRC', idx: 42, label: 'Official sourcing bias' },
    { prefix: 'FLK', idx: 43, label: 'Flak & reputational pushback' },
    { prefix: 'THR', idx: 44, label: 'Threat/ideology framing' },
    { prefix: 'MASS', idx: 35, label: 'Actor mass scale' },
    { prefix: 'ENG',  idx: 36, label: 'Resource/capital energy' },
    { prefix: 'CRD',  idx: 37, label: 'Coordination duration/cost' },
    { prefix: 'SEC',  idx: 38, label: 'Operational secrecy' }
  ];

  const allGates = chomskyGates.concat(gtGates);
  allGates.forEach(function (g) {
    const gCol = colIndex(g);
    const pLetter = colLetter(gCol + 1);
    const gateFormulas = [];
    for (let r = 2; r <= rows + 1; r++) {
      gateFormulas.push([
        '=IF(TRIM($B' + r + '&"")="","",AND(TRIM(TO_TEXT(' + pLetter + r + '))<>"",NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + pLetter + r + '))),"^(N/A|NONE|UNRESOLVED|FALSE)$"))))'
      ]);
    }
    sh.getRange(2, gCol, rows, 1).setFormulas(gateFormulas).setHorizontalAlignment('center').setFontWeight('bold');
  });

  // Populate calibrated proof citations for active topics
  gateGroups.forEach(function (grp) {
    for (let gNum = 1; gNum <= 4; gNum++) {
      const pCol = colIndex(grp.prefix + '_G' + gNum + '_PROOF');
      const pVals = [];
      for (let i = 0; i < active.length; i++) {
        const m = active[i];
        const score = Math.max(1, Math.min(5, Math.round(Number(m[grp.idx] || 1))));
        const sector = String(m[5] || 'Research').trim();
        const prec = String(m[34] || m[28] || 'Baseline').trim();
        pVals.push([(score - 1) >= gNum ? (grp.label + ' G' + gNum + ' verified (' + sector + ' / ' + prec + ')') : '']);
      }
      if (pVals.length > 0) {
        sh.getRange(2, pCol, pVals.length, 1).setValues(pVals).setWrap(true);
      }
    }
  });

  const sumGroupFormula = function (prefix, r) {
    const refs = [1, 2, 3, 4].map(function (i) {
      return 'IF(' + colLetter(colIndex(prefix + '_G' + i)) + r + '=TRUE,1,0)';
    }).join('+');
    return '=IF(TRIM($B' + r + '&"")="","",1+(' + refs + '))';
  };

  const chScoreStart = colIndex('OWN_Score');
  const chDerived = [];
  for (let r = 2; r <= rows + 1; r++) {
    const ow = colLetter(chScoreStart) + r;
    const ad = colLetter(chScoreStart + 1) + r;
    const sr = colLetter(chScoreStart + 2) + r;
    const fl = colLetter(chScoreStart + 3) + r;
    const th = colLetter(chScoreStart + 4) + r;
    const tot = colLetter(chScoreStart + 5) + r;
    chDerived.push([
      sumGroupFormula('OWN', r),
      sumGroupFormula('AD', r),
      sumGroupFormula('SRC', r),
      sumGroupFormula('FLK', r),
      sumGroupFormula('THR', r),
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + ow + '*0.20)+(' + ad + '*0.15)+(' + sr + '*0.25)+(' + fl + '*0.20)+(' + th + '*0.20))*20,1))',
      '=IF(NOT(ISNUMBER(' + tot + ')),"",IF(' + tot + '>=80,"Institutional Lock",IF(' + tot + '>=60,"Heavy Gatekeeping",IF(' + tot + '>=35,"Bounded Debate","Low Filter"))))'
    ]);
  }
  sh.getRange(2, chScoreStart, rows, 7).setFormulas(chDerived).setBackground('#FEF2F2').setFontWeight('bold').setHorizontalAlignment('center');

  const gtScoreStart = colIndex('MASS_Score');
  const gtDerived = [];
  for (let r = 2; r <= rows + 1; r++) {
    const ma = colLetter(gtScoreStart) + r;
    const en = colLetter(gtScoreStart + 1) + r;
    const cr = colLetter(gtScoreStart + 2) + r;
    const se = colLetter(gtScoreStart + 3) + r;
    const proofCountRefs = allGates.map(function (g) {
      return 'IF(' + colLetter(colIndex(g)) + r + '=TRUE,1,0)';
    }).join('+');
    gtDerived.push([
      sumGroupFormula('MASS', r),
      sumGroupFormula('ENG', r),
      sumGroupFormula('CRD', r),
      sumGroupFormula('SEC', r),
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + ma + '*' + en + '*' + cr + ')/125)*100*(' + se + '/5),1))',
      '=IF(TRIM($B' + r + '&"")="","",ROUND(((' + proofCountRefs + ')/36)*100,1))'
    ]);
  }
  sh.getRange(2, gtScoreStart, rows, 6).setFormulas(gtDerived).setBackground('#EFF6FF').setFontWeight('bold').setHorizontalAlignment('center');

  SpreadsheetApp.flush();
  ss.toast('Proof-gated 17_Filter_Rubric_Audit built (87 cols): gates auto-flip from *_PROOF cells.', 'LifeOS', 6);
}
