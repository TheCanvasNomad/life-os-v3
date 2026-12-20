/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 11: SIX PILLARS, EVIDENCE-GATED LINKS & LINEAGE
 * File: scripts/gas/part11_clean_pillars_and_links.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Appends 34 plain-English headers (`DE:EL`, taking `02_Master_Chart` to
 *    `142` cols) covering evidence/link verification, narrative checks,
 *    6-pillar tracking, background lineages, and coordination-weighted power.
 * 2. Wires 5 live formula columns on `02_Master_Chart`:
 *      - `verified_links_count` (`DM`): counts `DI:DL` cells with `>=8` chars
 *        AND non-placeholder evidence text (`TO_TEXT`-guarded).
 *      - `link_status` (`DN`): `>=2 -> VERIFIED_CONNECTION`,
 *        `=1 -> SINGLE_LINK_OPEN`, `0 -> UNVERIFIED`.
 *      - `active_pillar_checks` (`DX`): live `0–20` counter unpacking `\n`/`;`
 *        items (`>=4` chars) from `six_pillar_checks_feed` (`DW`).
 *      - `capture_level` (`DY`): `>=15 SYSTEMIC_CAPTURE`, `>=9 HIGH_CAPTURE`,
 *        `>=4 MODERATE_CAPTURE`, `<4 LOW_CAPTURE`.
 *      - `coordination_power_score` (`EJ`): `ROUND(Mass * Adaptability * Coord^3, 1)`.
 * 3. Builds Law 8 compliant (zero merged cells, live `=NOW()`, KPI header,
 *    badge conditional formatting) `18_Six_Pillars` (split `QUERY` +
 *    `INDEX/MATCH` so `E` sparkline never causes `#REF!` spill collision) and
 *    `19_Links_And_Lineage` using exact range `A2:EL200`.
 */

function part11_CleanPillarsAndLinks() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart tab.');

  const newHeaders = [
    // Evidence & Link Verification
    'motive_note', 'means_note', 'opportunity_note', 'disproof_condition',
    'link_money_proof', 'link_legal_proof', 'link_people_proof', 'link_tech_proof',
    'verified_links_count', 'link_status',
    // Narrative & Media Checks
    'distraction_tactics', 'meme_trivialization', 'wording_shifts',
    'deleted_or_edited_records', 'verified_core_facts', 'unverified_noise',
    'fact_check_status', 'dismissal_tactics',
    // 6-Pillar Tracking & Background Lineages
    'six_pillar_checks_feed', 'active_pillar_checks', 'capture_level',
    'family_background', 'academic_mentors', 'group_affiliations',
    'legal_immunity_clause',
    // Power & Game Mechanics
    'target_currency', 'coordination_style', 'local_incentive_note',
    'rule_broken_note', 'system_stress_flags', 'adaptability_score',
    'coordination_power_score', 'ideology_org_money_ties', 'leaks_and_errors'
  ];

  const existing = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const missing = newHeaders.filter(h => existing.indexOf(h) === -1);
  if (missing.length) {
    if (master.getMaxColumns() < existing.length + missing.length) {
      master.insertColumnsAfter(master.getMaxColumns(), existing.length + missing.length - master.getMaxColumns());
    }
    master.getRange(1, existing.length + 1, 1, missing.length)
      .setValues([missing])
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setFontWeight('bold')
      .setWrap(true);
  }

  const lastCol = master.getLastColumn();
  const lastColLet = numToCol_(lastCol);
  const allH = master.getRange(1, 1, 1, lastCol).getValues()[0];
  const mIdx = name => allH.indexOf(name) + 1;
  const mCol = name => {
    const idx = mIdx(name);
    if (idx <= 0) throw new Error('Missing expected column "' + name + '" on 02_Master_Chart.');
    return numToCol_(idx);
  };
  const rows = Math.max(master.getLastRow() - 1, 40);

  // 1. Live Link Verification count & status (>=8 chars & non-placeholder)
  const cMoney  = mCol('link_money_proof');
  const cLegal  = mCol('link_legal_proof');
  const cPeople = mCol('link_people_proof');
  const cTech   = mCol('link_tech_proof');
  const cCnt    = mCol('verified_links_count');
  const cStatus = mCol('link_status');
  const antiPh  = '"^(CONFIRMED|VERIFIED|N/A|NA|NONE|UNRESOLVED|TRUE|FALSE|TBD|\\\\?)$"';

  const cntFormulas = [], statusFormulas = [];
  for (let r = 2; r <= rows + 1; r++) {
    const linkTerms = [cMoney, cLegal, cPeople, cTech].map(c =>
      'IF(AND(LEN(TRIM(TO_TEXT(' + c + r + ')))>=8,NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + c + r + '))),' + antiPh + '))),1,0)'
    ).join('+');
    cntFormulas.push(['=IF(TRIM($A' + r + '&"")="","",' + linkTerms + ')']);
    statusFormulas.push([
      '=IF(NOT(ISNUMBER(' + cCnt + r + ')),"",IF(' + cCnt + r + '>=2,"VERIFIED_CONNECTION",IF(' + cCnt + r + '=1,"SINGLE_LINK_OPEN","UNVERIFIED")))'
    ]);
  }
  master.getRange(2, mIdx('verified_links_count'), rows, 1).setFormulas(cntFormulas);
  master.getRange(2, mIdx('link_status'), rows, 1).setFormulas(statusFormulas);

  // 2. Live 6-Pillar active checks (0-20) & capture level
  const cPillarFeed = mCol('six_pillar_checks_feed');
  const cPillarCnt  = mCol('active_pillar_checks');
  const cCapture    = mCol('capture_level');
  const pillarCntFormulas = [], captureFormulas = [];
  for (let r = 2; r <= rows + 1; r++) {
    pillarCntFormulas.push([
      '=IF(TRIM($A' + r + '&"")="","",IF(TRIM(TO_TEXT(' + cPillarFeed + r + '))="",0,MIN(20,SUM(ARRAYFORMULA(IF(LEN(TRIM(SPLIT(SUBSTITUTE(TO_TEXT(' + cPillarFeed + r + '),CHAR(10),";"),";")))>=4,1,0))))))'
    ]);
    captureFormulas.push([
      '=IF(NOT(ISNUMBER(' + cPillarCnt + r + ')),"",IF(' + cPillarCnt + r + '>=15,"SYSTEMIC_CAPTURE",IF(' + cPillarCnt + r + '>=9,"HIGH_CAPTURE",IF(' + cPillarCnt + r + '>=4,"MODERATE_CAPTURE","LOW_CAPTURE"))))'
    ]);
  }
  master.getRange(2, mIdx('active_pillar_checks'), rows, 1).setFormulas(pillarCntFormulas);
  master.getRange(2, mIdx('capture_level'), rows, 1).setFormulas(captureFormulas);

  // 3. Live Coordination Power Score: ROUND(Mass * Adaptability * Coord^3, 1)
  const cMass  = mCol('actor_mass');
  const cAdapt = mCol('adaptability_score');
  const cCoord = mCol('coordination_cost');
  const cPower = mCol('coordination_power_score');
  const powerFormulas = [];
  for (let r = 2; r <= rows + 1; r++) {
    powerFormulas.push([
      '=IF(OR(NOT(ISNUMBER(' + cMass + r + ')),NOT(ISNUMBER(' + cAdapt + r + ')),NOT(ISNUMBER(' + cCoord + r + '))),"",ROUND(' + cMass + r + '*' + cAdapt + r + '*(' + cCoord + r + '^3),1))'
    ]);
  }
  master.getRange(2, mIdx('coordination_power_score'), rows, 1).setFormulas(powerFormulas);

  // 4. Build 18_Six_Pillars (Law 8 compliant, split QUERY A:D + E sparkline + F:G INDEX/MATCH)
  const sp = getOrCreate_(ss, '18_Six_Pillars');
  sp.clear();
  sp.setHiddenGridlines(true);
  sp.getRange('A1:G1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  sp.getRange('A1').setValue('🏛️ 18_SIX_PILLARS — SYSTEMIC CAPTURE & COORDINATION POWER ROLLUP (0–20 CHECKS)');
  sp.getRange('A2:G2').setValues([[
    'Topics_Audited', 'Avg_Pillar_Checks', 'Systemic_Capture', 'High_Capture',
    'Peak_Coord_Power', 'Max_Checks', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  sp.getRange('A3:G3').setFormulas([[
    '=COUNTIF(A6:A45,"?*")', '=IFERROR(ROUND(AVERAGE(D6:D45),1),0)',
    '=COUNTIF(F6:F45,"SYSTEMIC_CAPTURE")', '=COUNTIF(F6:F45,"HIGH_CAPTURE")',
    '=IFERROR(MAX(G6:G45),0)', '=IFERROR(MAX(D6:D45),0)', '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  sp.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm');
  sp.getRange('A5:G5').setValues([[
    'topic_id', 'term_or_topic', 'primary_sector', 'active_checks_0_20',
    'pillar_bar', 'capture_level', 'coordination_power_score'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold');
  sp.setFrozenRows(5);

  sp.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT A,B,' + mCol('primary_sector') + ',' + cPillarCnt +
    ' WHERE B IS NOT NULL AND B <> \'\' ORDER BY ' + cPillarCnt + ' DESC, A ASC",0),"")'
  );
  const spAux = [];
  for (let r = 6; r <= rows + 5; r++) {
    spAux.push([
      '=IF(NOT(ISNUMBER(D' + r + ')),"",SPARKLINE(D' + r + ',{"charttype","bar";"max",20;"color1","#991B1B"}))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + cCapture + '$2:$' + cCapture + '$200,MATCH($A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""))',
      '=IF(TRIM($A' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + cPower + '$2:$' + cPower + '$200,MATCH($A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""))'
    ]);
  }
  sp.getRange(6, 5, rows, 3).setFormulas(spAux);
  [105, 260, 175, 140, 145, 165, 175].forEach((w, i) => sp.setColumnWidth(i + 1, w));

  // 5. Build 19_Links_And_Lineage (Law 8 compliant, exact range A2:EL200)
  const ll = getOrCreate_(ss, '19_Links_And_Lineage');
  ll.clear();
  ll.setHiddenGridlines(true);
  ll.getRange('A1:J1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  ll.getRange('A1').setValue('🔗 19_LINKS_AND_LINEAGE — EVIDENCE-GATED CONNECTION & BACKGROUND MATRIX (v3.7.7)');
  ll.getRange('A2:J2').setValues([[
    'Topics_Audited', 'Verified_Connections', 'Single_Link_Open', 'Unverified',
    'Money_Proofs', 'Legal_Proofs', 'People_Proofs', 'Tech_Proofs',
    'Lineage_Logged', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  ll.getRange('A3:J3').setFormulas([[
    '=COUNTIF(A6:A45,"?*")', '=COUNTIF(C6:C45,"VERIFIED_CONNECTION")',
    '=COUNTIF(C6:C45,"SINGLE_LINK_OPEN")', '=COUNTIF(C6:C45,"UNVERIFIED")',
    '=COUNTIF(E6:E45,"?*")', '=COUNTIF(F6:F45,"?*")', '=COUNTIF(G6:G45,"?*")',
    '=COUNTIF(H6:H45,"?*")', '=COUNTIF(I6:I45,"?*")+COUNTIF(J6:J45,"?*")', '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  ll.getRange('J3').setNumberFormat('yyyy-mm-dd hh:mm');
  ll.getRange('A5:J5').setValues([[
    'topic_id', 'term_or_topic', 'link_status', 'verified_links_count',
    'money_proof', 'legal_proof', 'people_proof', 'tech_proof',
    'family_background', 'academic_mentors'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold');
  ll.setFrozenRows(5);

  ll.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:' + lastColLet + '200,' +
    '"SELECT A,B,' + cStatus + ',' + cCnt + ',' + cMoney + ',' + cLegal + ',' + cPeople + ',' + cTech + ',' +
    mCol('family_background') + ',' + mCol('academic_mentors') +
    ' WHERE B IS NOT NULL AND B <> \'\' ORDER BY ' + cCnt + ' DESC, A ASC",0),"")'
  );
  [105, 240, 175, 135, 220, 220, 220, 220, 210, 210].forEach((w, i) => ll.setColumnWidth(i + 1, w));

  SpreadsheetApp.flush();
  ss.toast('Part 11 complete: 02_Master_Chart (142 cols), 18_Six_Pillars & 19_Links_And_Lineage live.', 'LifeOS', 6);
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
