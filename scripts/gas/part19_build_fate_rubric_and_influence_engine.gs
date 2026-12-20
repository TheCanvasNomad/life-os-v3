/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 19: FATE INFLUENCE RUBRIC & 21_INFLUENCE_ENGINE
 * File: scripts/gas/part19_build_fate_rubric_and_influence_engine.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Appends 16 proof-gated FATE columns (`FOC/AUT/TRB/EMO G1–G4_PROOF`) +
 *    6 formula-driven summary columns (`fate_focus_score`,
 *    `fate_authority_score`, `fate_tribe_score`, `fate_emotion_score`,
 *    `influence_risk_score`, `influence_tier`) onto `02_Master_Chart`
 *    (`EM:FH`, taking `02_Master_Chart` to `164` columns).
 * 2. Appends 39 paired columns (`CJ:DV`) onto `17_Filter_Rubric_Audit` with
 *    strict `TO_TEXT` + `LEN(TRIM(...))>=8` + anti-placeholder/anti-boilerplate
 *    TRUE/FALSE gates, 1–5 factor scores, `Influence_Score`, `Influence_Tier`,
 *    and `FATE_Proof_Density_Pct`.
 * 3. Builds Law 8 compliant `21_Influence_Engine` (zero merged cells, live
 *    `=NOW()`, 10-metric KPI bar, split `QUERY` in `A6:G` + collision-free
 *    `SPARKLINE` in `H` + `Influence_Tier` in `I` + `FATE_Proof_Density` in `J`
 *    + conditional formatting badges).
 */

function part19_BuildFateRubricAndInfluenceEngine() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (!master || !audit) throw new Error('Missing 02_Master_Chart or 17_Filter_Rubric_Audit.');

  const factors = ['FOC', 'AUT', 'TRB', 'EMO'];
  const gates = ['G1', 'G2', 'G3', 'G4'];

  // 1. Append 22 headers to 02_Master_Chart
  const masterNewHeaders = [];
  factors.forEach(f => gates.forEach(g => masterNewHeaders.push(f + '_' + g + '_PROOF')));
  masterNewHeaders.push(
    'fate_focus_score', 'fate_authority_score', 'fate_tribe_score', 'fate_emotion_score',
    'influence_risk_score', 'influence_tier'
  );

  const mExisting = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0].map(h => String(h || '').trim());
  const mMissing = masterNewHeaders.filter(h => mExisting.indexOf(h) === -1);
  if (mMissing.length) {
    if (master.getMaxColumns() < mExisting.length + mMissing.length) {
      master.insertColumnsAfter(master.getMaxColumns(), mExisting.length + mMissing.length - master.getMaxColumns());
    }
    master.getRange(1, mExisting.length + 1, 1, mMissing.length)
      .setValues([mMissing])
      .setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setWrap(true);
  }

  // 2. Append 39 headers to 17_Filter_Rubric_Audit
  const auditNewHeaders = [];
  factors.forEach(f => gates.forEach(g => {
    auditNewHeaders.push(f + '_' + g, f + '_' + g + '_PROOF_TEXT');
  }));
  auditNewHeaders.push(
    'FOC_Score', 'AUT_Score', 'TRB_Score', 'EMO_Score',
    'Influence_Score', 'Influence_Tier', 'FATE_Proof_Density_Pct'
  );

  const aExisting = audit.getRange(1, 1, 1, Math.max(audit.getLastColumn(), 1)).getValues()[0].map(h => String(h || '').trim());
  const aMissing = auditNewHeaders.filter(h => aExisting.indexOf(h) === -1);
  if (aMissing.length) {
    if (audit.getMaxColumns() < aExisting.length + aMissing.length) {
      audit.insertColumnsAfter(audit.getMaxColumns(), aExisting.length + aMissing.length - audit.getMaxColumns());
    }
    audit.getRange(1, aExisting.length + 1, 1, aMissing.length)
      .setValues([aMissing])
      .setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setWrap(true);
  }

  const lastMCol = master.getLastColumn();
  const lastMColLet = numToCol_(lastMCol);
  const mH = master.getRange(1, 1, 1, lastMCol).getValues()[0].map(h => String(h || '').trim());
  const aH = audit.getRange(1, 1, 1, audit.getLastColumn()).getValues()[0].map(h => String(h || '').trim());
  const mCol = name => numToCol_(mH.indexOf(name) + 1);
  const aCol = name => numToCol_(aH.indexOf(name) + 1);

  const mTopic = mCol('topic_id');
  const aTopic = aCol('topic_id');
  const aName  = aCol('term_or_topic');
  const rows   = 40;
  const antiJunk = '"^(CONFIRMED|CONFIRMED PLAYBOOK|VERIFIED|N/A|NA|NONE|UNRESOLVED|TRUE|FALSE|TBD|\\\\?)$|\\\\bG[1-4]\\\\b\\\\s+VERIFIED"';

  // 3. Wire 17_Filter_Rubric_Audit gates, mirrors, 1-5 scores, Influence_Score/Tier & FATE_Proof_Density_Pct
  const allFateGateCols = [];
  factors.forEach(f => {
    const gCols = [];
    gates.forEach(g => {
      const mProof = mCol(f + '_' + g + '_PROOF');
      const aGate  = aCol(f + '_' + g);
      const aText  = aCol(f + '_' + g + '_PROOF_TEXT');
      gCols.push(aGate);
      allFateGateCols.push(aGate);

      const textForms = [], gateForms = [];
      for (let r = 2; r <= rows + 1; r++) {
        textForms.push([
          '=IF(TRIM($' + aTopic + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + mProof + '$2:$' + mProof + '$200,MATCH($' + aTopic + r + ',\'02_Master_Chart\'!$' + mTopic + '$2:$' + mTopic + '$200,0)),""))'
        ]);
        gateForms.push([
          '=IF(TRIM($' + aName + r + '&"")="","",AND(LEN(TRIM(TO_TEXT(' + aText + r + ')))>=8,NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + aText + r + '))),' + antiJunk + '))))'
        ]);
      }
      audit.getRange(2, aH.indexOf(f + '_' + g + '_PROOF_TEXT') + 1, rows, 1).setFormulas(textForms).setWrap(true);
      audit.getRange(2, aH.indexOf(f + '_' + g) + 1, rows, 1).setFormulas(gateForms).setHorizontalAlignment('center');
    });

    const sForms = [];
    for (let r = 2; r <= rows + 1; r++) {
      sForms.push([
        '=IF(TRIM($' + aName + r + '&"")="","",1+(' + gCols.map(c => 'IF(' + c + r + '=TRUE,1,0)').join('+') + '))'
      ]);
    }
    audit.getRange(2, aH.indexOf(f + '_Score') + 1, rows, 1).setFormulas(sForms).setBackground('#fef2f2').setFontWeight('bold');
  });

  const cF = aCol('FOC_Score'), cA = aCol('AUT_Score'), cT = aCol('TRB_Score'), cE = aCol('EMO_Score');
  const cIS = aCol('Influence_Score');
  const infScoreForms = [], infTierForms = [], pdForms = [];
  for (let r = 2; r <= rows + 1; r++) {
    infScoreForms.push(['=IF(TRIM($' + aName + r + '&"")="","",ROUND(((' + cF + r + '+' + cA + r + '+' + cT + r + '+' + cE + r + ')/4)*20,1))']);
    infTierForms.push(['=IF(NOT(ISNUMBER(' + cIS + r + ')),"",IF(' + cIS + r + '>=80,"High Coercion",IF(' + cIS + r + '>=60,"Active Framing",IF(' + cIS + r + '>=40,"Moderate Push","Low Influence"))))']);
    pdForms.push(['=IF(TRIM($' + aName + r + '&"")="","",ROUND(((' + allFateGateCols.map(c => 'IF(' + c + r + '=TRUE,1,0)').join('+') + ')/16)*100,1))']);
  }
  audit.getRange(2, aH.indexOf('Influence_Score') + 1, rows, 1).setFormulas(infScoreForms).setBackground('#fef2f2').setFontWeight('bold');
  audit.getRange(2, aH.indexOf('Influence_Tier') + 1, rows, 1).setFormulas(infTierForms).setBackground('#fef2f2').setFontWeight('bold');
  audit.getRange(2, aH.indexOf('FATE_Proof_Density_Pct') + 1, rows, 1).setFormulas(pdForms).setBackground('#fef2f2').setFontWeight('bold');

  // 4. Mirror 4 factor scores back to 02_Master_Chart + transparent local math for influence_risk_score & influence_tier
  [
    ['fate_focus_score', 'FOC_Score'],
    ['fate_authority_score', 'AUT_Score'],
    ['fate_tribe_score', 'TRB_Score'],
    ['fate_emotion_score', 'EMO_Score']
  ].forEach(([mName, aNameKey]) => {
    const aLet = aCol(aNameKey);
    const fArr = [];
    for (let r = 2; r <= rows + 1; r++) {
      fArr.push([
        '=IF(TRIM($' + mTopic + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + aLet + '$2:$' + aLet + '$45,MATCH($' + mTopic + r + ',\'17_Filter_Rubric_Audit\'!$' + aTopic + '$2:$' + aTopic + '$45,0)),""))'
      ]);
    }
    master.getRange(2, mH.indexOf(mName) + 1, rows, 1).setFormulas(fArr);
  });

  const cFC = mCol('fate_focus_score'), cFD = mCol('fate_authority_score'),
        cFE = mCol('fate_tribe_score'), cFF = mCol('fate_emotion_score'),
        cFG = mCol('influence_risk_score'), cFH = mCol('influence_tier');
  const mInfScore = [], mInfTier = [];
  for (let r = 2; r <= rows + 1; r++) {
    mInfScore.push(['=IF(NOT(ISNUMBER(' + cFC + r + ')),"",ROUND(((' + cFC + r + '+' + cFD + r + '+' + cFE + r + '+' + cFF + r + ')/4)*20,1))']);
    mInfTier.push(['=IF(NOT(ISNUMBER(' + cFG + r + ')),"",IF(' + cFG + r + '>=80,"High Coercion",IF(' + cFG + r + '>=60,"Active Framing",IF(' + cFG + r + '>=40,"Moderate Push","Low Influence"))))']);
  }
  master.getRange(2, mH.indexOf('influence_risk_score') + 1, rows, 1).setFormulas(mInfScore);
  master.getRange(2, mH.indexOf('influence_tier') + 1, rows, 1).setFormulas(mInfTier);

  // 5. Build Law 8 compliant 21_Influence_Engine (collision-free A6:G spill + H bar + I tier + J FATE proof density)
  const eng = getOrCreate_(ss, '21_Influence_Engine');
  eng.clear();
  eng.setHiddenGridlines(true);
  eng.getRange('A1:J1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  eng.getRange('A1').setValue('🎯 21_INFLUENCE_ENGINE — FATE BEHAVIORAL INFLUENCE MODEL (FOCUS • AUTHORITY • TRIBE • EMOTION)');
  eng.getRange('A2:J2').setValues([[
    'Topics_Audited', 'Mean_Influence', 'High_Coercion', 'Active_Framing', 'Moderate_Push',
    'Low_Influence', 'Peak_Score', 'Mean_FATE_Proof', 'FATE_Gates', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  eng.getRange('A3:J3').setFormulas([[
    '=COUNTIF(A6:A45,"?*")', '=IFERROR(ROUND(AVERAGE(G6:G45),1),0)',
    '=COUNTIF(I6:I45,"High Coercion")', '=COUNTIF(I6:I45,"Active Framing")',
    '=COUNTIF(I6:I45,"Moderate Push")', '=COUNTIF(I6:I45,"Low Influence")',
    '=IFERROR(MAX(G6:G45),0)', '=IFERROR(ROUND(AVERAGE(J6:J45),1),0)', '=16', '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  eng.getRange('H3').setNumberFormat('0.0"%"');
  eng.getRange('J3').setNumberFormat('yyyy-mm-dd hh:mm');

  eng.getRange('A5:J5').setValues([[
    'topic_id', 'term_or_topic', 'Focus (1-5)', 'Authority (1-5)',
    'Tribe (1-5)', 'Emotion (1-5)', 'Influence_Score_0_100', 'Influence_Bar',
    'Influence_Tier', 'FATE_Proof_Density'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold');
  eng.setFrozenRows(5);

  eng.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastMColLet + '200,' +
    '"SELECT A,B,' + cFC + ',' + cFD + ',' + cFE + ',' + cFF + ',' + cFG +
    ' WHERE B IS NOT NULL AND B <> \'\' ORDER BY ' + cFG + ' DESC, A ASC",0),"")'
  );

  const cFPD = aCol('FATE_Proof_Density_Pct');
  const hij = [];
  for (let r = 6; r <= rows + 5; r++) {
    hij.push([
      '=IF(NOT(ISNUMBER(G' + r + ')),"",SPARKLINE(G' + r + ',{"charttype","bar";"max",100;"color1","#DC2626"}))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + cFH + '$2:$' + cFH + '$200,MATCH($A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + cFPD + '$2:$' + cFPD + '$45,MATCH($A' + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
    ]);
  }
  eng.getRange(6, 8, rows, 3).setFormulas(hij);
  eng.getRange('J6:J45').setNumberFormat('0.0"%"').setHorizontalAlignment('center').setFontWeight('bold');
  [105, 260, 100, 115, 95, 110, 150, 155, 145, 145].forEach((w, i) => eng.setColumnWidth(i + 1, w));

  SpreadsheetApp.flush();
  ss.toast('Part 19 done: FATE 16-gate rubric & 21_Influence_Engine are live.', 'LifeOS', 6);
}

function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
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
