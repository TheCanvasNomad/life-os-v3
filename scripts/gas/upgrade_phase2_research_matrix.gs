/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX PHASE 2 VISUAL & ENGINE UPGRADE (33 TABS)
 * File: upgrade_phase2_research_matrix.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Hardened Phase 2 Upgrades (Law 8 Zero-Merged Cells, Spill-Safe, Error-Free):
 *   1. `14_Timeline_Visual`: True chronological sorting across mixed ISO &
 *      human fuzzy dates (Year*100 + Month extraction) + KPI ribbon + badges.
 *   2. `15_Master_AZ_Index`: Dynamic A–Z sortable/filterable master view across
 *      Theories, People, Places, and Things with dropdown class filter (`ALL`).
 *   3. `13_GameTheory_Engine`: Rubric banner, 7-col spill-safe `QUERY` (`A6:G`,
 *      fixing draft's `H6:I6` `#REF!` collision!), `SPARKLINE` power bars,
 *      truth prob, precedent, flag badges, math breakdown & auto-rationale.
 *   4. `12_Chomsky_Engine`: 5-filter weights banner, 8-col spill-safe `QUERY`
 *      (`A6:H`), `SPARKLINE` filter bars, tier badges, framing/control/gap &
 *      auto-excerpt rationale.
 *   5. `16_Iceberg_Visual`: Zero-merged dynamic ocean-depth Iceberg (Chomsky
 *      bands + Abyss `|Gap| >= 30` with `ISNUMBER`-guarded `ABS` fixing draft's
 *      `#VALUE!` bug on blank rows) + `SPARKLINE` depth bars.
 *   6. `09_Cross_Links_Queue`: Live tag-overlap matrix (`I:M`) with shared-tag
 *      list, overlap count, and `STRONG_LINK` / `WEAK_OVERLAP` badges.
 * ============================================================================
 */

function upgradePhase2VisualsAndEngines() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  buildChronologicalTimelineVisual_(ss);
  buildMasterAZIndex_(ss);
  upgradeGameTheoryEngine_(ss);
  upgradeChomskyEngine_(ss);
  buildIcebergVisual_(ss);
  buildDynamicCrossLinksView_(ss);
  SpreadsheetApp.flush();
  ss.toast('Phase 2 complete: Chronology, A-Z Index, Engines, Iceberg & Dynamic Cross-Links updated.', 'LifeOS', 7);
}

// 1. Chronological Timeline Visual (true chronological sort for mixed ISO + human dates)
function buildChronologicalTimelineVisual_(ss) {
  const vis = getOrCreatePhase2_(ss, '14_Timeline_Visual');
  vis.clear();
  vis.setHiddenGridlines(true);

  vis.getRange('A1:G1').setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setFontSize(12);
  vis.getRange('A1').setValue('⏳ RESEARCH MATRIX — CHRONOLOGICAL TIMELINE RAIL (DYNAMIC CHRONO ORDER • ZERO MERGED)');
  vis.setRowHeight(1, 32);

  vis.getRange('A2:G2').setValues([[
    'Events_Logged', 'Topics_Tracked', 'High_Impact_Incidents', 'Viral_Or_Inflection',
    'Narrative_Or_Origin', 'Echo_Or_Resurgence', 'Last_Synced_UTC'
  ]]).setBackground('#1E293B').setFontColor('#F8FAFC').setFontWeight('bold').setHorizontalAlignment('center');

  vis.getRange('A3:G3').setValues([[
    '=COUNTIF(\'07_Timeline_Events\'!F2:F500,"?*")',
    '=IFERROR(COUNTA(UNIQUE(FILTER(\'07_Timeline_Events\'!B2:B500,\'07_Timeline_Events\'!B2:B500<>""))),0)',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Leak*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Physical*")',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Inflection*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Viral*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Media*")',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Origin*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Narrative*")',
    '=COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Echo*")+COUNTIF(\'07_Timeline_Events\'!E2:E500,"*Resurgence*")',
    '=NOW()'
  ]]).setBackground('#F1F5F9').setFontWeight('bold').setHorizontalAlignment('center');
  vis.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm');

  vis.getRange('A5:G5').setValues([[
    'Date', 'Topic ID', 'Event Type', 'Rail', 'Milestone', 'Location', 'Source'
  ]]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setHorizontalAlignment('center');
  vis.setFrozenRows(5);

  const chronoFormula =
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
    '\'07_Timeline_Events\'!C2:C200<>""),8,TRUE),"SELECT Col1,Col2,Col3,Col4,Col5,Col6,Col7",0),"No dated events yet")';

  vis.getRange('A6').setFormula(chronoFormula);
  [135, 110, 195, 75, 290, 210, 200].forEach(function (w, i) { vis.setColumnWidth(i + 1, w); });
}

// 2. Dynamic A-Z Master Index (Theories + People + Places + Things)
function buildMasterAZIndex_(ss) {
  const sh = getOrCreatePhase2_(ss, '15_Master_AZ_Index');
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:I1').setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🔤 15_MASTER_AZ_INDEX — UNIFIED A–Z SORTABLE & FILTERABLE MASTER DIRECTORY (v3.7.7)');
  sh.getRange('A2:I2').setValues([[
    'Filter Class:', 'ALL', 'Matching_Records:', '=COUNTIF(B5:B500,"?*")',
    'Theories:', '=COUNTIF(C5:C500,"Theory")', 'People/Places/Things:',
    '=COUNTIF(C5:C500,"Person")+COUNTIF(C5:C500,"Place")+COUNTIF(C5:C500,"Thing")', '=NOW()'
  ]]).setBackground('#F1F5F9').setFontWeight('bold');
  sh.getRange('B2').setBackground('#DBEAFE').setFontColor('#1E40AF').setHorizontalAlignment('center');
  sh.getRange('I2').setNumberFormat('yyyy-mm-dd hh:mm');

  const rule = SpreadsheetApp.newDataValidation().requireValueInList(['ALL', 'Theory', 'Person', 'Place', 'Thing']).build();
  sh.getRange('B2').setDataValidation(rule);

  sh.getRange('A4:I4').setValues([[
    'entity_id', 'name_az', 'entity_class', 'subtype_or_role', 'key_note',
    'belief_pct', 'engine_score_pct', 'calibration_gap', 'dynamic_echelon'
  ]]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setHorizontalAlignment('center');
  sh.setFrozenRows(4);

  sh.getRange('A5').setFormula(
    '=IFERROR(QUERY(All_Entities_Index!A2:I,' +
    '"SELECT A,B,C,D,E,F,G,H,I WHERE B IS NOT NULL AND B <> \'\' "&IF(B2="ALL","","AND C = \'"&B2&"\' ")&"ORDER BY LOWER(B) ASC",0),"No matching records")'
  );
  [110, 275, 115, 130, 340, 100, 125, 125, 145].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
}

// 3. Game Theory Engine with Rubric, Sparklines & Auto-Rationale (Spill-Safe A6:G + H6:M60)
function upgradeGameTheoryEngine_(ss) {
  const sh = getOrCreatePhase2_(ss, '13_GameTheory_Engine');
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:M1').setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('♟️ 13_GAMETHEORY_ENGINE — RUBRIC: Score = ((Mass × Energy × Coord) / 125) × 100 × (Secrecy / 5)');
  sh.getRange('A2:M2').setBackground('#1E293B').setFontColor('#CBD5E1').setFontSize(9);
  sh.getRange('A2').setValue('1–5 Scale | Mass: 1=Lone, 5=Global Network | Energy: 1=DIY, 5=Multi-Billion | Coord: 1=Ad-hoc, 5=Sustained Multi-Year | Secrecy: 1=Fragile, 5=Airtight');

  sh.getRange('A3:M3').setValues([[
    'Topics:', '=COUNT(G6:G200)', 'Mean_GT:', '=IFERROR(ROUND(AVERAGE(G6:G200),1),0)',
    'Peak_GT:', '=IFERROR(MAX(G6:G200),0)', 'Flags:', '=COUNTIF(K6:K200,"HIGH_LEVERAGE_LOW_PROOF")',
    'OK:', '=COUNTIF(K6:K200,"OK")', 'Mean_Truth:', '=IFERROR(ROUND(AVERAGE(I6:I200),1),0)', '=NOW()'
  ]]).setBackground('#F1F5F9').setFontWeight('bold');
  sh.getRange('M3').setNumberFormat('yyyy-mm-dd hh:mm');

  sh.getRange('A5:M5').setValues([[
    'topic_id', 'term_or_topic', 'actor_mass', 'resource_energy', 'coordination_cost',
    'secrecy_factor', 'game_theory_score', 'power_bar', 'truth_prob_pct',
    'precedent', 'flag', 'math_breakdown', 'why_this_score (context & cue)'
  ]]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setHorizontalAlignment('center');
  sh.setFrozenRows(5);

  // Spill strictly into A6:G (7 columns) so H6:M60 never collide!
  sh.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AJ,AK,AL,AM,AN WHERE B IS NOT NULL AND B <> \'\' ORDER BY AN DESC",0),"")'
  );

  const formulas = [];
  for (let r = 6; r <= 60; r++) {
    formulas.push([
      '=IF(NOT(ISNUMBER(G' + r + ')),"",SPARKLINE(G' + r + ',{"charttype","bar";"max",100;"color1","#3B82F6"}))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AV$2:$AV$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AI$2:$AI$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IF(AND(ISNUMBER(G' + r + '),ISNUMBER(I' + r + '),G' + r + '>=25,I' + r + '<=50),"HIGH_LEVERAGE_LOW_PROOF","OK"))',
      '=IF(NOT(ISNUMBER(G' + r + ')),"","(("&C' + r + '&"*"&D' + r + '&"*"&E' + r + '&")/125)*100*("&F' + r + '&"/5) = "&TEXT(G' + r + ',"0.0"))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR("Precedent: "&INDEX(\'02_Master_Chart\'!$AI$2:$AI$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0))&" | "&LEFT(INDEX(\'02_Master_Chart\'!$I$2:$I$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),160),""))'
    ]);
  }
  sh.getRange('H6:M60').setFormulas(formulas).setWrap(true);
  sh.getRange('G6:G60').setNumberFormat('0.0');
  sh.getRange('I6:I60').setNumberFormat('0.0');
}

// 4. Chomsky 5-Filter Engine with Legend, Sparklines & Auto-Excerpt (Spill-Safe A6:H + I6:N60)
function upgradeChomskyEngine_(ss) {
  const sh = getOrCreatePhase2_(ss, '12_Chomsky_Engine');
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:N1').setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📡 12_CHOMSKY_ENGINE — 5-FILTER PROPAGANDA & GATEKEEPING INDEX (0–100)');
  sh.getRange('A2:N2').setBackground('#1E293B').setFontColor('#CBD5E1').setFontSize(9);
  sh.getRange('A2').setValue('Weights: Ownership (20%) | Funding/Ads (15%) | Sourcing (25%) | Flak (20%) | Threat/Ideology (20%) — High score = tight narrative filtering, NOT automatic proof of a plot.');

  sh.getRange('A3:N3').setValues([[
    'Audited:', '=COUNT(H6:H200)', 'Mean:', '=IFERROR(ROUND(AVERAGE(H6:H200),1),0)',
    'Inst_Lock:', '=COUNTIF(J6:J200,"Institutional Lock")', 'Heavy_Gate:', '=COUNTIF(J6:J200,"Heavy Gatekeeping")',
    'Bounded:', '=COUNTIF(J6:J200,"Bounded Debate")', 'Peak:', '=IFERROR(MAX(H6:H200),0)',
    'Synced:', '=NOW()'
  ]]).setBackground('#F1F5F9').setFontWeight('bold');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm');

  sh.getRange('A5:N5').setValues([[
    'topic_id', 'term_or_topic', 'ownership', 'funding', 'sourcing', 'flak', 'threat',
    'chomsky_score', 'filter_bar', 'chomsky_tier', 'framing_filter', 'control_mode',
    'narrative_gap', 'why_filtered (auto-excerpt)'
  ]]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setHorizontalAlignment('center');
  sh.setFrozenRows(5);

  sh.getRange('A6').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE,"SELECT A,B,AO,AP,AQ,AR,AS,AT WHERE B IS NOT NULL AND B <> \'\' ORDER BY AT DESC",0),"")'
  );

  const extra = [];
  for (let r = 6; r <= 60; r++) {
    extra.push([
      '=IF(NOT(ISNUMBER(H' + r + ')),"",SPARKLINE(H' + r + ',{"charttype","bar";"max",100;"color1","#DC2626"}))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AU$2:$AU$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AC$2:$AC$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AD$2:$AD$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AA$2:$AA$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),""))',
      '=IF(TRIM(B' + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$AC$2:$AC$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0))&" / "&INDEX(\'02_Master_Chart\'!$AD$2:$AD$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0))&" — "&LEFT(INDEX(\'02_Master_Chart\'!$I$2:$I$500,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$500,0)),160),""))'
    ]);
  }
  sh.getRange('I6:N60').setFormulas(extra).setWrap(true);
  sh.getRange('H6:H60').setNumberFormat('0.0');
}

// 5. Dynamic Iceberg Visual (Law 8 Zero Merged Cells + ISNUMBER-guarded Abyss)
function buildIcebergVisual_(ss) {
  const sh = getOrCreatePhase2_(ss, '16_Iceberg_Visual');
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:E1').setBackground('#0C4A6E').setFontColor('#F0F9FF').setFontWeight('bold').setFontSize(12);
  sh.getRange('A1').setValue('🧊 LIFEOS RESEARCH MATRIX — DYNAMIC ICEBERG (BY CHOMSKY DEPTH & EPISTEMIC GAP • ZERO MERGED)');
  sh.getRange('A2:E2').setBackground('#075985').setFontColor('#E0F2FE').setFontSize(10);
  sh.getRange('A2').setValue('Surface = Low Filter (<40)  →  Waterline = Bounded Debate (40–59)  →  Deep Water = Institutional Lock (80+)  →  Abyss = |Gap| >= 30');
  sh.getRange('D2').setValue('Last_Sync:').setHorizontalAlignment('right').setFontWeight('bold');
  sh.getRange('E2').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm').setHorizontalAlignment('center').setFontWeight('bold');

  sh.getRange('A4:E4').setValues([['Depth_Zone', 'Filter_Rule', 'Topic_Count', 'Topics_At_This_Depth', 'Depth_Density']])
    .setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center');
  sh.setFrozenRows(4);

  const levels = [
    { zone: '🏔️ TIP OF THE ICEBERG', rule: 'Chomsky < 40 (Low Filter)', cond: 'ISNUMBER(\'02_Master_Chart\'!$AT$2:$AT$500),\'02_Master_Chart\'!$AT$2:$AT$500<40', count: 'COUNTIFS(\'02_Master_Chart\'!$AT$2:$AT$500,"<40",\'02_Master_Chart\'!$B$2:$B$500,"?*")', bg: '#E0F2FE', fg: '#0C4A6E', bar: '#0284C7' },
    { zone: '🌊 WATERLINE', rule: 'Chomsky 40–59 (Bounded Debate)', cond: 'ISNUMBER(\'02_Master_Chart\'!$AT$2:$AT$500),\'02_Master_Chart\'!$AT$2:$AT$500>=40,\'02_Master_Chart\'!$AT$2:$AT$500<60', count: 'COUNTIFS(\'02_Master_Chart\'!$AT$2:$AT$500,">=40",\'02_Master_Chart\'!$AT$2:$AT$500,"<60")', bg: '#BAE6FD', fg: '#0C4A6E', bar: '#0369A1' },
    { zone: '🤿 SHALLOW WATER', rule: 'Chomsky 60–79 (Heavy Gatekeeping)', cond: 'ISNUMBER(\'02_Master_Chart\'!$AT$2:$AT$500),\'02_Master_Chart\'!$AT$2:$AT$500>=60,\'02_Master_Chart\'!$AT$2:$AT$500<80', count: 'COUNTIFS(\'02_Master_Chart\'!$AT$2:$AT$500,">=60",\'02_Master_Chart\'!$AT$2:$AT$500,"<80")', bg: '#38BDF8', fg: '#082F49', bar: '#0C4A6E' },
    { zone: '🐋 DEEP WATER', rule: 'Chomsky 80+ (Institutional Lock)', cond: 'ISNUMBER(\'02_Master_Chart\'!$AT$2:$AT$500),\'02_Master_Chart\'!$AT$2:$AT$500>=80', count: 'COUNTIF(\'02_Master_Chart\'!$AT$2:$AT$500,">=80")', bg: '#0284C7', fg: '#F8FAFC', bar: '#F8FAFC' },
    { zone: '🕳️ THE ABYSS', rule: 'Epistemic Gap |Belief - Engine| >= 30', cond: 'ISNUMBER(\'02_Master_Chart\'!$AY$2:$AY$500),IF(ISNUMBER(\'02_Master_Chart\'!$AY$2:$AY$500),ABS(\'02_Master_Chart\'!$AY$2:$AY$500),0)>=30', count: 'COUNTIF(\'02_Master_Chart\'!$AY$2:$AY$500,">=30")+COUNTIF(\'02_Master_Chart\'!$AY$2:$AY$500,"<=-30")', bg: '#0F172A', fg: '#F8FAFC', bar: '#F43F5E' }
  ];

  levels.forEach(function (l, idx) {
    const r = 5 + idx;
    sh.getRange(r, 1, 1, 5).setValues([[
      l.zone,
      l.rule,
      '=' + l.count,
      '=IFERROR(TEXTJOIN("  •  ",TRUE,FILTER(\'02_Master_Chart\'!$B$2:$B$500,' + l.cond + ')),"— none in this depth —")',
      '=IF(C' + r + '=0,"",SPARKLINE(C' + r + ',{"charttype","bar";"max",MAX(1,MAX($C$5:$C$9));"color1","' + l.bar + '"}))'
    ]]).setBackground(l.bg).setFontColor(l.fg).setVerticalAlignment('middle').setWrap(true);
    sh.getRange(r, 1).setFontWeight('bold');
    sh.getRange(r, 3).setFontWeight('bold').setHorizontalAlignment('center');
    sh.setRowHeight(r, 58);
  });

  [215, 245, 110, 560, 150].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
}

// 6. Dynamic Cross-Links View (tag overlap detector on 09_Cross_Links_Queue!I:M)
function buildDynamicCrossLinksView_(ss) {
  const sh = getOrCreatePhase2_(ss, '09_Cross_Links_Queue');
  sh.getRange('I1:M1').setValues([[
    'Dynamic_Topic_A', 'Dynamic_Topic_B', 'Shared_Tag_Count', 'Shared_Tags', 'Status'
  ]]).setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold');

  const master = ss.getSheetByName('02_Master_Chart');
  const data = master.getRange('A2:BC100').getValues().filter(function (r) { return String(r[1] || '').trim() !== ''; });
  const rows = [];
  for (let i = 0; i < data.length; i++) {
    const tagsA = String(data[i][54] || '').split(';').map(function (t) { return t.trim().toLowerCase().replace(/_/g, '-'); }).filter(Boolean);
    for (let j = i + 1; j < data.length; j++) {
      const tagsB = new Set(String(data[j][54] || '').split(';').map(function (t) { return t.trim().toLowerCase().replace(/_/g, '-'); }).filter(Boolean));
      const shared = tagsA.filter(function (t) { return tagsB.has(t); });
      if (shared.length >= 1) {
        rows.push([
          data[i][0] + ' (' + data[i][1] + ')',
          data[j][0] + ' (' + data[j][1] + ')',
          shared.length,
          shared.join('; '),
          shared.length >= 3 ? 'STRONG_LINK' : 'WEAK_OVERLAP'
        ]);
      }
    }
  }
  if (rows.length > 0) {
    rows.sort(function (a, b) { return b[2] - a[2]; });
    sh.getRange(2, 9, rows.length, 5).setValues(rows);
  }
}

function getOrCreatePhase2_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
