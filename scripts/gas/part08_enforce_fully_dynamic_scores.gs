/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 8: ENFORCE 100% FORMULA-DRIVEN SCORES (ZERO STATICS)
 * File: scripts/gas/part08_enforce_fully_dynamic_scores.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Enforces zero static numbers across `02_Master_Chart` (`AJ:AU`),
 * `12_Chomsky_Engine` (`A6:O45`), and `13_GameTheory_Engine` (`A6:N45`):
 *   1. `02_Master_Chart`:
 *        - `AJ:AM` (MASS, ENG, CRD, SEC) & `AO:AS` (OWN, AD, SRC, FLK, THR)
 *          pull live from `17_Filter_Rubric_Audit` via `INDEX/MATCH`.
 *        - `AN` (`game_theory_score`), `AT` (`chomsky_score`), and `AU`
 *          (`chomsky_tier`) compute locally via transparent visible formulas
 *          guarded with `NOT(ISNUMBER(...))`.
 *   2. `12_Chomsky_Engine` & `13_GameTheory_Engine`:
 *        - Preserves Law 8 executive banner, KPI strip, and header (`R1:R5`)
 *          instead of wiping from row 2.
 *        - Keeps live DESC-sorted `QUERY` in `A6` pulling from `02_Master_Chart`,
 *          plus live formulas for sparklines, tier/flag, `math_breakdown`,
 *          rationale excerpts, and `proof_density_pct` (`17_Filter_Rubric_Audit`).
 */

function part08_EnforceFullyDynamicScores() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  const ch = ss.getSheetByName('12_Chomsky_Engine');
  const gt = ss.getSheetByName('13_GameTheory_Engine');
  const master = ss.getSheetByName('02_Master_Chart');

  if (!audit || !ch || !gt || !master) {
    throw new Error('Missing one of: 17_Filter_Rubric_Audit, 12_Chomsky_Engine, 13_GameTheory_Engine, 02_Master_Chart');
  }

  const aHeaders = audit.getRange(1, 1, 1, audit.getLastColumn()).getValues()[0];
  const mHeaders = master.getRange(1, 1, 1, master.getLastColumn()).getValues()[0];

  const colLet = (headers, name) => {
    const i = headers.indexOf(name);
    if (i === -1) throw new Error('Missing header "' + name + '"');
    let n = i + 1, s = '';
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - m) / 26);
    }
    return s;
  };

  const rows = 40; // Rows 2..41 on Master Chart, Rows 6..45 on Engine tabs

  // Audit columns
  const A_OWN = colLet(aHeaders, 'OWN_Score');
  const A_AD  = colLet(aHeaders, 'AD_Score');
  const A_SRC = colLet(aHeaders, 'SRC_Score');
  const A_FLK = colLet(aHeaders, 'FLK_Score');
  const A_THR = colLet(aHeaders, 'THR_Score');
  const A_PD  = colLet(aHeaders, 'Proof_Density_Pct');

  const A_MAS = colLet(aHeaders, 'MASS_Score');
  const A_ENG = colLet(aHeaders, 'ENG_Score');
  const A_CRD = colLet(aHeaders, 'CRD_Score');
  const A_SEC = colLet(aHeaders, 'SEC_Score');

  // 1. Overwrite any static 1–5 numbers on 02_Master_Chart with live INDEX/MATCH from 17_Filter_Rubric_Audit
  const masterMap = [
    ['actor_mass', A_MAS],
    ['resource_energy', A_ENG],
    ['coordination_cost', A_CRD],
    ['secrecy_factor', A_SEC],
    ['chomsky_ownership_filter', A_OWN],
    ['chomsky_ad_funding_filter', A_AD],
    ['chomsky_sourcing_filter', A_SRC],
    ['chomsky_flak_filter', A_FLK],
    ['chomsky_threat_ideology_filter', A_THR]
  ];

  masterMap.forEach(([mName, aCol]) => {
    const idx = mHeaders.indexOf(mName);
    if (idx === -1) return;
    const f = [];
    for (let r = 2; r <= rows + 1; r++) {
      f.push([
        '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + aCol + '$2:$' + aCol + '$45,MATCH($A' + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
      ]);
    }
    master.getRange(2, idx + 1, rows, 1).setFormulas(f);
  });

  // 2. Visible transparent math formulas on 02_Master_Chart (AN, AT, AU)
  const cM = colLet(mHeaders, 'actor_mass');
  const cE = colLet(mHeaders, 'resource_energy');
  const cC = colLet(mHeaders, 'coordination_cost');
  const cS = colLet(mHeaders, 'secrecy_factor');
  const gtScoreIdx = mHeaders.indexOf('game_theory_score');
  if (gtScoreIdx !== -1) {
    const f = [];
    for (let r = 2; r <= rows + 1; r++) {
      f.push([
        '=IF(NOT(ISNUMBER(' + cM + r + ')),"",ROUND(((' + cM + r + '*' + cE + r + '*' + cC + r + ')/125)*100*(' + cS + r + '/5),1))'
      ]);
    }
    master.getRange(2, gtScoreIdx + 1, rows, 1).setFormulas(f);
  }

  const cO = colLet(mHeaders, 'chomsky_ownership_filter');
  const cA = colLet(mHeaders, 'chomsky_ad_funding_filter');
  const cR = colLet(mHeaders, 'chomsky_sourcing_filter');
  const cF = colLet(mHeaders, 'chomsky_flak_filter');
  const cT = colLet(mHeaders, 'chomsky_threat_ideology_filter');
  const chScoreIdx = mHeaders.indexOf('chomsky_score');
  const chTierIdx  = mHeaders.indexOf('chomsky_tier');
  if (chScoreIdx !== -1) {
    const cTot = colLet(mHeaders, 'chomsky_score');
    const scoreF = [];
    const tierF  = [];
    for (let r = 2; r <= rows + 1; r++) {
      scoreF.push([
        '=IF(NOT(ISNUMBER(' + cO + r + ')),"",ROUND(((' + cO + r + '*0.20)+(' + cA + r + '*0.15)+(' + cR + r + '*0.25)+(' + cF + r + '*0.20)+(' + cT + r + '*0.20))*20,1))'
      ]);
      tierF.push([
        '=IF(NOT(ISNUMBER(' + cTot + r + ')),"",IF(' + cTot + r + '>=80,"Institutional Lock",IF(' + cTot + r + '>=60,"Heavy Gatekeeping",IF(' + cTot + r + '>=35,"Bounded Debate","Low Filter"))))'
      ]);
    }
    master.getRange(2, chScoreIdx + 1, rows, 1).setFormulas(scoreF);
    if (chTierIdx !== -1) {
      master.getRange(2, chTierIdx + 1, rows, 1).setFormulas(tierF);
    }
  }

  // 3. Enforce 100% live QUERY + formula rows on 12_Chomsky_Engine (preserving R1:R5 KPI header)
  ch.getRange('A6:H45').clearContent();
  ch.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AO,AP,AQ,AR,AS,AT WHERE B IS NOT NULL AND B <> \'\' ORDER BY AT DESC",0),"")'
  );
  const chAux = [];
  for (let r = 6; r <= rows + 5; r++) {
    chAux.push([
      '=IF(NOT(ISNUMBER(H' + r + ')),"",SPARKLINE(H' + r + ',{"charttype","bar";"max",100;"color1","#DC2626"}))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AU$2:$AU$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AC$2:$AC$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AD$2:$AD$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AA$2:$AA$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AC$2:$AC$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0))&" / "&INDEX(\'02_Master_Chart\'!$AD$2:$AD$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0))&" — "&LEFT(INDEX(\'02_Master_Chart\'!$I$2:$I$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),160),""))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + A_PD + '$2:$' + A_PD + '$45,MATCH($A' + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
    ]);
  }
  ch.getRange(6, 9, rows, 7).setFormulas(chAux); // I6:O45

  // 4. Enforce 100% live QUERY + formula rows on 13_GameTheory_Engine (preserving R1:R5 KPI header)
  gt.getRange('A6:G45').clearContent();
  gt.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AJ,AK,AL,AM,AN WHERE B IS NOT NULL AND B <> \'\' ORDER BY AN DESC",0),"")'
  );
  const gtAux = [];
  for (let r = 6; r <= rows + 5; r++) {
    gtAux.push([
      '=IF(NOT(ISNUMBER(G' + r + ')),"",SPARKLINE(G' + r + ',{"charttype","bar";"max",100;"color1","#3B82F6"}))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AV$2:$AV$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AI$2:$AI$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IF(AND(ISNUMBER(G' + r + '),ISNUMBER(I' + r + '),G' + r + '>=25,I' + r + '<=50),"HIGH_LEVERAGE_LOW_PROOF","OK"))',
      '=IF(NOT(ISNUMBER(G' + r + ')),"","(("&C' + r + '&"*"&D' + r + '&"*"&E' + r + '&")/125)*100*("&F' + r + '&"/5) = "&TEXT(G' + r + ',"0.0"))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR("Precedent: "&INDEX(\'02_Master_Chart\'!$AI$2:$AI$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0))&" | "&LEFT(INDEX(\'02_Master_Chart\'!$I$2:$I$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),160),""))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + A_PD + '$2:$' + A_PD + '$45,MATCH($A' + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
    ]);
  }
  gt.getRange(6, 8, rows, 7).setFormulas(gtAux); // H6:N45

  SpreadsheetApp.flush();
  ss.toast('Part 8 done: Zero static scores remain across Master Chart + both engines.', 'LifeOS', 6);
}
