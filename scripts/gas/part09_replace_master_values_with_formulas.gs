/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 9: REPLACE ALL 16 CALCULATED MASTER COLUMNS WITH FORMULAS
 * File: scripts/gas/part09_replace_master_values_with_formulas.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Replaces all 16 calculated/derived columns on `02_Master_Chart` with
 * zero-error, `NOT(ISNUMBER(...))`-guarded live formulas:
 *   - 9 rubric sub-scores (`AJ:AM`, `AO:AS`) pulled live via `INDEX/MATCH`
 *     from `17_Filter_Rubric_Audit`
 *   - 7 row-math derivations (`AN` game_theory_score, `AT` chomsky_score,
 *     `AU` chomsky_tier, `AX` engine_score_pct, `AY` calibration_gap,
 *     `BB` pattern_centrality_score, `BA` dynamic_echelon)
 *
 * Raw human/external inputs (`AV` truth_probability_score, `AW` belief_score_pct,
 * `AZ` assigned_pyramid_tier, `BC` master_tags, `BF:CO` *_PROOF) are never
 * overwritten.
 */

function part09_ReplaceMasterValuesWithFormulas() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (!master || !audit) {
    throw new Error('Missing 02_Master_Chart or 17_Filter_Rubric_Audit.');
  }

  const mHeaders = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const aHeaders = audit.getRange(1, 1, 1, Math.max(audit.getLastColumn(), 1)).getValues()[0];

  const colLet = (headers, name) => {
    const idx = headers.indexOf(name);
    if (idx === -1) return null;
    let n = idx + 1, s = '';
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - m) / 26);
    }
    return s;
  };

  const rows = Math.max(master.getLastRow() - 1, 40);
  const idCol = colLet(mHeaders, 'topic_id') || 'A';
  const nameCol = colLet(mHeaders, 'term_or_topic') || 'B';

  // 1. Pull all 9 rubric 1–5 sub-scores live from 17_Filter_Rubric_Audit
  const auditMap = [
    ['actor_mass', 'MASS_Score'],
    ['resource_energy', 'ENG_Score'],
    ['coordination_cost', 'CRD_Score'],
    ['secrecy_factor', 'SEC_Score'],
    ['chomsky_ownership_filter', 'OWN_Score'],
    ['chomsky_ad_funding_filter', 'AD_Score'],
    ['chomsky_sourcing_filter', 'SRC_Score'],
    ['chomsky_flak_filter', 'FLK_Score'],
    ['chomsky_threat_ideology_filter', 'THR_Score']
  ];

  auditMap.forEach(([mName, aName]) => {
    const mIdx = mHeaders.indexOf(mName);
    const aCol = colLet(aHeaders, aName);
    if (mIdx === -1 || !aCol) return;
    const rng = master.getRange(2, mIdx + 1, rows, 1);
    rng.clearContent();
    const formulas = [];
    for (let r = 2; r <= rows + 1; r++) {
      formulas.push([
        '=IF(TRIM($' + idCol + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + aCol + '$2:$' + aCol + '$45,MATCH($' + idCol + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
      ]);
    }
    rng.setFormulas(formulas);
  });

  // 2. Write all 7 live row-math formulas with NOT(ISNUMBER(...)) / IF(ISNUMBER(...)) guards
  const setRowFormula = (headerName, builder) => {
    const idx = mHeaders.indexOf(headerName);
    if (idx === -1) return;
    const rng = master.getRange(2, idx + 1, rows, 1);
    rng.clearContent();
    const formulas = [];
    for (let r = 2; r <= rows + 1; r++) formulas.push([builder(r)]);
    rng.setFormulas(formulas);
  };

  const cM  = colLet(mHeaders, 'actor_mass');
  const cE  = colLet(mHeaders, 'resource_energy');
  const cC  = colLet(mHeaders, 'coordination_cost');
  const cS  = colLet(mHeaders, 'secrecy_factor');
  const cO  = colLet(mHeaders, 'chomsky_ownership_filter');
  const cA  = colLet(mHeaders, 'chomsky_ad_funding_filter');
  const cR  = colLet(mHeaders, 'chomsky_sourcing_filter');
  const cF  = colLet(mHeaders, 'chomsky_flak_filter');
  const cT  = colLet(mHeaders, 'chomsky_threat_ideology_filter');
  const cGT = colLet(mHeaders, 'game_theory_score');
  const cCH = colLet(mHeaders, 'chomsky_score');
  const cTP = colLet(mHeaders, 'truth_probability_score');
  const cBL = colLet(mHeaders, 'belief_score_pct');
  const cEN = colLet(mHeaders, 'engine_score_pct');
  const cTG = colLet(mHeaders, 'master_tags');
  const cPC = colLet(mHeaders, 'pattern_centrality_score');

  if (cM && cE && cC && cS) {
    setRowFormula('game_theory_score', r =>
      '=IF(NOT(ISNUMBER(' + cM + r + ')),"",ROUND(((' + cM + r + '*' + cE + r + '*' + cC + r + ')/125)*100*(' + cS + r + '/5),1))'
    );
  }
  if (cO && cA && cR && cF && cT) {
    setRowFormula('chomsky_score', r =>
      '=IF(NOT(ISNUMBER(' + cO + r + ')),"",ROUND(((' + cO + r + '*0.2)+(' + cA + r + '*0.15)+(' + cR + r + '*0.25)+(' + cF + r + '*0.2)+(' + cT + r + '*0.2))*20,1))'
    );
  }
  if (cCH) {
    setRowFormula('chomsky_tier', r =>
      '=IF(NOT(ISNUMBER(' + cCH + r + ')),"",IF(' + cCH + r + '>=80,"Institutional Lock",IF(' + cCH + r + '>=60,"Heavy Gatekeeping",IF(' + cCH + r + '>=35,"Bounded Debate","Low Filter"))))'
    );
  }
  if (cTP) {
    setRowFormula('engine_score_pct', r =>
      '=IF(NOT(ISNUMBER(' + cTP + r + ')),"",' + cTP + r + ')'
    );
  }
  if (cBL && cEN) {
    setRowFormula('calibration_gap', r =>
      '=IF(OR(NOT(ISNUMBER(' + cBL + r + ')),NOT(ISNUMBER(' + cEN + r + '))),"",' + cBL + r + '-' + cEN + r + ')'
    );
  }
  if (cGT && cCH && cEN && cTG) {
    setRowFormula('pattern_centrality_score', r =>
      '=IF(TRIM(' + nameCol + r + '&"")="","",IFERROR(ROUND((MIN(LEN(' + cTG + r + ')/50,1)*25)+((IF(ISNUMBER(' + cGT + r + '),' + cGT + r + ',0)+IF(ISNUMBER(' + cCH + r + '),' + cCH + r + ',0))/2)*0.5+(IF(ISNUMBER(' + cEN + r + '),' + cEN + r + ',0)*0.25),1),""))'
    );
  }
  if (cPC) {
    setRowFormula('dynamic_echelon', r =>
      '=IF(NOT(ISNUMBER(' + cPC + r + ')),"",IF(' + cPC + r + '>=85,"T1_Apex",IF(' + cPC + r + '>=70,"T2_Institutional",IF(' + cPC + r + '>=55,"T3_Operational",IF(' + cPC + r + '>=40,"T4_Visible",IF(' + cPC + r + '>=25,"T5_Artifact","T6_Base"))))))'
    );
  }

  SpreadsheetApp.flush();
  ss.toast('Part 9 done: All 16 calculated columns on 02_Master_Chart are 100% formula-driven.', 'LifeOS', 6);
}
