/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX BRICK BUILDER (27-TAB LAW 9 ARCHITECTURE)
 * File: build_research_matrix_brick.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * Sibling Brick: LifeOS :: Brick :: Belief_Stance_Tracker
 *   (ID: 1ZlhB5xNyI5I8MssGhsp5wydyDJQu29tHmry4iShc2z0)
 * Core Hub: LifeOS :: Core :: Feed_Hub
 *   (ID: 1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * ============================================================================
 * Hardened Fixes Applied Over Draft:
 *   1. Fixed circular column collision on `02_Master_Chart`:
 *      Col 53 (`BA`) = `dynamic_echelon`, Col 54 (`BB`) = `pattern_centrality_score`,
 *      Col 55 (`BC`) = `master_tags` (never overwritten!).
 *   2. Fixed `All_Entities_Index`, `03_Rank_Attention`, `06_Rank_Pyramid_Drift`,
 *      and `10_Feed_Hub_Sync` to read `dynamic_echelon` from `BA` (not `BC`).
 *   3. Fixed `VSTACK` comma separators & `ARRAYFORMULA` wrappers in
 *      `All_Entities_Index`, `04_Rank_Epistemic_Gap`, `05_Rank_Power_Filter`,
 *      and removed the double-quoted condition string bug in `06_Rank_Pyramid_Drift`.
 *   4. Wired full live Law 9 formulas across `01_Dashboard`, `10_Feed_Hub_Sync`,
 *      `CALCULATIONS`, `RUBRIC_GENERATOR`, `SKILL_TAXONOMY_MATRIX`, `SKILL_TREE`,
 *      `LEXICON`, `SCORING_ENGINE`, `CONTEXT_IN`, `SIGNALS_OUT`, `MODULE_META`.
 *   5. Fixed infinite loop in `CHALDEAN_GEMATRIA(text)` when digital root === 9
 *      (`while (sum > 9)` instead of `while (sum > 8)`).
 *   6. Enforced Law 8 (zero merged cells, hidden gridlines, live `=NOW()`).
 * ============================================================================
 */

const BELIEF_TRACKER_ID = '1ZlhB5xNyI5I8MssGhsp5wydyDJQu29tHmry4iShc2z0';
const FEED_HUB_ID = '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U';
const RESEARCH_MATRIX_SCHEMA = '3.7.7-Law9';

function buildResearchMatrixBrick() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.rename('LifeOS :: Brick :: Research_Matrix');

  const tabSpecs = [
    { name: '01_Dashboard', headers: ['Metric', 'Value', 'Notes', 'Last_Sync'] },
    {
      name: '02_Master_Chart',
      headers: [
        'topic_id', 'term_or_topic', 'aliases_variants', 'record_type', 'domain_pillar',
        'primary_sector', 'secondary_sectors', 'one_line_def', 'plain_summary',
        'key_mechanics', 'scope_boundaries', 'primary_actors', 'beneficiaries_vs_costs',
        'geography_jurisdiction', 'arena_layer', 'era_or_date_range', 'temporal_status',
        'last_verified_date', 'stated_rationale', 'structural_incentives',
        'historical_antecedents', 'adjacent_concepts', 'counter_thesis_or_critique',
        'blind_spots_assumptions', 'official_narrative', 'alternative_theory',
        'narrative_gap', 'origin_of_claim', 'framing_filter', 'control_mode',
        'alleged_network', 'cui_bono_angle', 'capital_trail', 'classified_or_withheld',
        'verified_precedent', 'actor_mass', 'resource_energy', 'coordination_cost',
        'secrecy_factor', 'game_theory_score', 'chomsky_ownership_filter',
        'chomsky_ad_funding_filter', 'chomsky_sourcing_filter', 'chomsky_flak_filter',
        'chomsky_threat_ideology_filter', 'chomsky_score', 'chomsky_tier',
        'truth_probability_score', 'belief_score_pct', 'engine_score_pct',
        'calibration_gap', 'assigned_pyramid_tier', 'dynamic_echelon',
        'pattern_centrality_score', 'master_tags', 'linked_topic_ids', 'cross_links_log'
      ]
    },
    { name: 'All_Entities_Index', headers: ['entity_id', 'name', 'entity_class', 'subtype_or_role', 'key_note', 'belief_pct', 'engine_score_pct', 'calibration_gap', 'dynamic_echelon'] },
    { name: '03_Rank_Attention', headers: ['topic_id', 'term_or_topic', 'record_type', 'pattern_centrality_score', 'belief_score_pct', 'engine_score_pct', 'calibration_gap', 'dynamic_echelon'] },
    { name: '04_Rank_Epistemic_Gap', headers: ['topic_id', 'term_or_topic', 'record_type', 'belief_score_pct', 'engine_score_pct', 'calibration_gap', 'abs_gap'] },
    { name: '05_Rank_Power_Filter', headers: ['topic_id', 'term_or_topic', 'game_theory_score', 'chomsky_score', 'chomsky_tier', 'combined_load'] },
    { name: '06_Rank_Pyramid_Drift', headers: ['topic_id', 'term_or_topic', 'assigned_pyramid_tier', 'dynamic_echelon', 'drift_status'] },
    { name: '07_Timeline_Events', headers: ['event_id', 'topic_id', 'event_date', 'precision_tag', 'event_type', 'event_title', 'location', 'actors_involved', 'source_ref', 'summary'] },
    { name: '04_Sources_Evidence', headers: ['source_id', 'topic_id', 'source_title', 'notebook_ref', 'url_or_doc', 'evidence_tier', 'stance', 'date_published', 'key_excerpt'] },
    { name: '05_Actors_Capital', headers: ['entity_id', 'topic_id', 'actor_name', 'role', 'capital_trail', 'beneficiary_or_cost', 'slot_rank'] },
    { name: '06_Claims_Tests', headers: ['claim_id', 'topic_id', 'claim_text', 'falsifiability_test', 'steelman_rebuttal', 'steelman_checked', 'status'] },
    { name: 'Entities_People', headers: ['entity_id', 'name', 'role_in_topic', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'] },
    { name: 'Entities_Places', headers: ['entity_id', 'name', 'jurisdiction_or_region', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'] },
    { name: 'Entities_Things', headers: ['entity_id', 'name', 'thing_subtype', 'key_note', 'belief_pct', 'engine_score_pct', 'dynamic_echelon', 'linked_topic_ids', 'mention_count'] },
    { name: '07_Esoteric_Lens', headers: ['topic_id', 'sephirot_node', 'tree_pillar', 'gematria_chaldean', 'tarot_or_archetype', 'hermetic_principle', 'esoteric_lineage', 'ray_center', 'exoteric_vs_esoteric', 'ritual_or_date_alignment'] },
    { name: '08_Lists_Rubric', headers: ['category', 'allowed_value', 'weight_or_score', 'notes'] },
    { name: '09_Cross_Links_Queue', headers: ['queue_id', 'source_topic_id', 'target_topic_id', 'overlap_count', 'shared_tags', 'proposed_note', 'status'] },
    { name: '10_Feed_Hub_Sync', headers: ['topic_id', 'term_or_topic', 'truth_probability_score', 'belief_score_pct', 'calibration_gap', 'primary_sector', 'dynamic_echelon'] },
    { name: 'CALCULATIONS', headers: ['metric_key', 'formula_spec', 'live_value', 'status_tag'] },
    { name: 'RUBRIC_GENERATOR', headers: ['criterion_id', 'criterion_name', 'verified_count', 'total_rows', 'completion_pct', 'xp_value'] },
    { name: 'SKILL_TAXONOMY_MATRIX', headers: ['skill_id', 'skill_name', 'driver_signal', 'seed_xp', 'live_xp', 'rubric_xp', 'total_xp'] },
    { name: 'SKILL_TREE', headers: ['skill_name', 'level', 'xp', 'next_level_xp', 'remembering', 'understanding', 'applying', 'analyzing', 'evaluating', 'creating', 'mastery_status'] },
    { name: 'LEXICON', headers: ['tag_or_term', 'connections', 'avg_engine_score', 'echelon_band'] },
    { name: 'SCORING_ENGINE', headers: ['engine_metric', 'weight', 'live_value', 'notes'] },
    { name: 'CONTEXT_IN', headers: ['signal_key', 'source_brick', 'raw_value', 'normalized_0_100', 'state_tag', 'last_updated'] },
    { name: 'SIGNALS_OUT', headers: ['signal_key', 'source_brick', 'raw_value', 'normalized_0_100', 'state_tag', 'ttl_hours', 'last_updated'] },
    { name: 'MODULE_META', headers: ['field', 'value', 'notes'] }
  ];

  const existingByName = new Map(ss.getSheets().map(function (s) { return [s.getName(), s]; }));
  tabSpecs.forEach(function (spec) {
    const sheet = existingByName.get(spec.name) || ss.insertSheet(spec.name);
    sheet.getRange(1, 1, 1, spec.headers.length)
      .setValues([spec.headers])
      .setBackground('#0F172A')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setFontFamily('Inter');
    sheet.setFrozenRows(1);
    sheet.setHiddenGridlines(true);
  });

  ['Sheet1', 'Untitled'].forEach(function (legacyName) {
    const legacy = ss.getSheetByName(legacyName);
    if (legacy && ss.getSheets().length > 1) {
      ss.deleteSheet(legacy);
    }
  });

  seedRubricAndMeta(ss);
  seedInitialTopics(ss);
  wireFormulas(ss);
  wireLaw9AndDashboard(ss);
}

function seedRubricAndMeta(ss) {
  const rubric = ss.getSheetByName('08_Lists_Rubric');
  const rows = [
    ['record_type', 'Theory', 0, ''],
    ['record_type', 'Term', 0, ''],
    ['record_type', 'Person', 0, ''],
    ['record_type', 'Place', 0, ''],
    ['record_type', 'Thing', 0, ''],
    ['thing_subtype', 'Material', 0, ''],
    ['thing_subtype', 'Idea', 0, ''],
    ['thing_subtype', 'Theory', 0, ''],
    ['primary_sector', 'Financial', 0, ''],
    ['primary_sector', 'Media', 0, ''],
    ['primary_sector', 'Bio-Pharma', 0, ''],
    ['primary_sector', 'Intelligence', 0, ''],
    ['primary_sector', 'Educational', 0, ''],
    ['primary_sector', 'Geo-Spatial/Legal', 0, ''],
    ['pyramid_tier', 'T1_Apex', 6, 'Systemic nexus'],
    ['pyramid_tier', 'T2_Institutional', 5, 'Core hub'],
    ['pyramid_tier', 'T3_Operational', 4, 'Active engine'],
    ['pyramid_tier', 'T4_Visible', 3, 'Recurring node'],
    ['pyramid_tier', 'T5_Artifact', 2, 'Event/anomaly'],
    ['pyramid_tier', 'T6_Base', 1, 'Atomic primitive']
  ];
  rubric.getRange(2, 1, rows.length, 4).setValues(rows);

  const meta = ss.getSheetByName('MODULE_META');
  meta.getRange(2, 1, 6, 3).setValues([
    ['Brick_Name', 'Research_Matrix', 'Sibling to Belief_Stance_Tracker (Epistemics / Pillar 0 & 4)'],
    ['Belief_Tracker_ID', BELIEF_TRACKER_ID, 'Source for belief stance alignment'],
    ['Feed_Hub_ID', FEED_HUB_ID, 'Law 1 Hub-Relay anchor'],
    ['Schema_Version', RESEARCH_MATRIX_SCHEMA, 'Formula-safe non-destructive append contract'],
    ['Privacy_Boundary', 'STRICT_ZERO_PII', 'No private legal names, contact details, or personal accounts'],
    ['Last_Synced_UTC', '=NOW()', 'Dynamic live timestamp (Law 8)']
  ]);
}

function seedInitialTopics(ss) {
  const master = ss.getSheetByName('02_Master_Chart');
  const seeds = [
    ['TOP-0001', 'Christ Myth Theory / Astrotheology', 'Solar Christ; Zodiac Myth', 'Theory', 'Epistemics / I', 'Educational', 'Media;Intelligence', 'Argues canonical Gospel narratives encode solar and zodiacal cycles.', 'Contrasts esoteric astrotheology claims against mainstream first-century historical-critical scholarship.', '', '', '', '', '', '', '', 'Cyclical', '2026-12-20', '', '', '', '', '', '', '', '', '', '', 'Loaded Framing', 'Flooding', '', '', '', '', 'Partial Match', 2, 2, 2, 3, '', 3, 2, 3, 3, 3, '', '', 45, 60, '', '', 'T3_Operational', '', '', 'astrotheology;mythicism;solstice;equinox;scripture;framing;archetype', '', ''],
    ['TOP-0002', 'Sports Entertainment Legal Classification', 'Kayfabe; League Scripting', 'Theory', 'Epistemics / I', 'Geo-Spatial/Legal', 'Financial;Media', 'Conflates wrestling entertainment exemptions with mainstream sports leagues.', 'Compares antitrust and sports-commission precedents against statutory anti-rigging rules.', '', '', '', '', '', '', '', 'Active', '2026-12-20', '', '', '', '', '', '', '', '', '', '', 'Omission', 'Censorship', '', '', '', '', 'Confirmed Playbook', 3, 4, 3, 2, '', 3, 3, 4, 3, 3, '', '', 55, 90, '', '', 'T3_Operational', '', '', 'sports-law;antitrust;incentives;broadcasting;narrative-gap', '', ''],
    ['TOP-0003', 'Hollywood Institutional Network', 'Entertainment Complex; Gatekeepers', 'Theory', 'Epistemics / I', 'Media', 'Financial;Intelligence', 'Claims coordinated networks shape media output and reputations.', 'Tracks ownership concentration, sourcing filters, and corroboration gaps.', '', '', '', '', '', '', '', 'Active', '2026-12-20', '', '', '', '', '', '', '', '', '', '', 'Loaded Framing', 'Flooding', '', '', '', '', 'Confirmed Playbook', 4, 5, 4, 3, '', 5, 4, 5, 5, 4, '', '', 50, 100, '', '', 'T2_Institutional', '', '', 'media-control;ownership;flak;sourcing;gatekeepers;patronage', '', '']
  ];
  master.getRange(2, 1, seeds.length, seeds[0].length).setValues(seeds);
}

function wireFormulas(ss) {
  const master = ss.getSheetByName('02_Master_Chart');
  const lastRow = Math.max(master.getLastRow(), 25);
  for (let r = 2; r <= lastRow; r++) {
    // Game theory normalized 0-100 with secrecy factor (AJ=36, AK=37, AL=38, AM=39 -> AN=40)
    master.getRange(r, 40).setFormula('=IF(TRIM(AJ' + r + '&"")="","",IFERROR(ROUND(((AJ' + r + '*AK' + r + '*AL' + r + ')/125)*100*(IF(TRIM(AM' + r + '&"")="",3,AM' + r + ')/5),1),""))');
    // Chomsky weighted 0-100 (AO=41..AS=45 -> AT=46, AU=47)
    master.getRange(r, 46).setFormula('=IF(TRIM(AO' + r + '&"")="","",IFERROR(ROUND(((AO' + r + '*0.20)+(AP' + r + '*0.15)+(AQ' + r + '*0.25)+(AR' + r + '*0.20)+(AS' + r + '*0.20))*20,1),""))');
    master.getRange(r, 47).setFormula('=IF(NOT(ISNUMBER(AT' + r + ')),"",IF(AT' + r + '>=80,"Institutional Lock",IF(AT' + r + '>=60,"Heavy Gatekeeping",IF(AT' + r + '>=35,"Bounded Debate","Low Filter"))))');
    // Engine score & calibration gap (AX=50, AY=51)
    master.getRange(r, 50).setFormula('=IF(NOT(ISNUMBER(AV' + r + ')),"",AV' + r + ')');
    master.getRange(r, 51).setFormula('=IF(OR(NOT(ISNUMBER(AW' + r + ')),NOT(ISNUMBER(AX' + r + '))),"",AW' + r + '-AX' + r + ')');
    // Pattern centrality (BB=54 reading master_tags BC=55) & dynamic_echelon (BA=53 reading BB=54) — acyclic!
    master.getRange(r, 54).setFormula('=IF(TRIM(B' + r + '&"")="","",IFERROR(ROUND((MIN(LEN(BC' + r + ')/50,1)*25)+((IF(ISNUMBER(AN' + r + '),AN' + r + ',0)+IF(ISNUMBER(AT' + r + '),AT' + r + ',0))/2)*0.50+(IF(ISNUMBER(AX' + r + '),AX' + r + ',0)*0.25),1),""))');
    master.getRange(r, 53).setFormula('=IF(NOT(ISNUMBER(BB' + r + ')),"",IF(BB' + r + '>=85,"T1_Apex",IF(BB' + r + '>=70,"T2_Institutional",IF(BB' + r + '>=55,"T3_Operational",IF(BB' + r + '>=40,"T4_Visible",IF(BB' + r + '>=25,"T5_Artifact","T6_Base"))))))');
  }

  // Dynamic All_Entities_Index via VSTACK (comma-separated) + ARRAYFORMULA + QUERY
  ss.getSheetByName('All_Entities_Index').getRange('A2').setFormula(
    '=IFERROR(QUERY(VSTACK(' +
    'ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,IF(\'02_Master_Chart\'!B2:B200="","","Theory"),\'02_Master_Chart\'!D2:D200,\'02_Master_Chart\'!H2:H200,\'02_Master_Chart\'!AW2:AW200,\'02_Master_Chart\'!AX2:AX200,\'02_Master_Chart\'!AY2:AY200,\'02_Master_Chart\'!BA2:BA200}),' +
    'ARRAYFORMULA({Entities_People!A2:A200,Entities_People!B2:B200,IF(Entities_People!B2:B200="","","Person"),Entities_People!C2:C200,Entities_People!D2:D200,Entities_People!E2:E200,Entities_People!F2:F200,IF(Entities_People!B2:B200="","",Entities_People!E2:E200-Entities_People!F2:F200),Entities_People!G2:G200}),' +
    'ARRAYFORMULA({Entities_Places!A2:A200,Entities_Places!B2:B200,IF(Entities_Places!B2:B200="","","Place"),Entities_Places!C2:C200,Entities_Places!D2:D200,Entities_Places!E2:E200,Entities_Places!F2:F200,IF(Entities_Places!B2:B200="","",Entities_Places!E2:E200-Entities_Places!F2:F200),Entities_Places!G2:G200}),' +
    'ARRAYFORMULA({Entities_Things!A2:A200,Entities_Things!B2:B200,IF(Entities_Things!B2:B200="","","Thing"),Entities_Things!C2:C200,Entities_Things!D2:D200,Entities_Things!E2:E200,Entities_Things!F2:F200,IF(Entities_Things!B2:B200="","",Entities_Things!E2:E200-Entities_Things!F2:F200),Entities_Things!G2:G200})' +
    '),"SELECT Col1,Col2,Col3,Col4,Col5,Col6,Col7,Col8,Col9 WHERE Col2 IS NOT NULL AND Col2 <> \'\' ORDER BY Col8 DESC",0),"No entities indexed yet")'
  );

  // Ranking tabs (all reading BA for dynamic_echelon)
  ss.getSheetByName('03_Rank_Attention').getRange('A2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE200,"SELECT A,B,D,BB,AW,AX,AY,BA WHERE B IS NOT NULL AND B <> \'\' ORDER BY BB DESC",0),"")'
  );
  ss.getSheetByName('04_Rank_Epistemic_Gap').getRange('A2').setFormula(
    '=IFERROR(QUERY(ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!D2:D200,\'02_Master_Chart\'!AW2:AW200,\'02_Master_Chart\'!AX2:AX200,\'02_Master_Chart\'!AY2:AY200,IF(ISNUMBER(\'02_Master_Chart\'!AY2:AY200),ABS(\'02_Master_Chart\'!AY2:AY200),"")}),"SELECT Col1,Col2,Col3,Col4,Col5,Col6,Col7 WHERE Col2 IS NOT NULL AND Col2 <> \'\' ORDER BY Col7 DESC",0),"")'
  );
  ss.getSheetByName('05_Rank_Power_Filter').getRange('A2').setFormula(
    '=IFERROR(QUERY(ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!AN2:AN200,\'02_Master_Chart\'!AT2:AT200,\'02_Master_Chart\'!AU2:AU200,IF((ISNUMBER(\'02_Master_Chart\'!AN2:AN200))*(ISNUMBER(\'02_Master_Chart\'!AT2:AT200)),\'02_Master_Chart\'!AN2:AN200+\'02_Master_Chart\'!AT2:AT200,"")}),"SELECT Col1,Col2,Col3,Col4,Col5,Col6 WHERE Col2 IS NOT NULL AND Col2 <> \'\' ORDER BY Col6 DESC",0),"")'
  );
  ss.getSheetByName('06_Rank_Pyramid_Drift').getRange('A2').setFormula(
    '=IFERROR(FILTER(ARRAYFORMULA({\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!AZ2:AZ200,\'02_Master_Chart\'!BA2:BA200,IF(\'02_Master_Chart\'!AZ2:AZ200=\'02_Master_Chart\'!BA2:BA200,"ALIGNED","DRIFT")}),\'02_Master_Chart\'!B2:B200<>"",\'02_Master_Chart\'!AZ2:AZ200<>\'02_Master_Chart\'!BA2:BA200),"No pyramid drift detected")'
  );
  ss.getSheetByName('10_Feed_Hub_Sync').getRange('A2').setFormula(
    '=IFERROR(QUERY(\'02_Master_Chart\'!A2:BE200,"SELECT A,B,AV,AW,AY,F,BA WHERE B IS NOT NULL AND B <> \'\' ORDER BY BB DESC",0),"")'
  );
}

function wireLaw9AndDashboard(ss) {
  // RUBRIC_GENERATOR (5 epistemic proof criteria)
  ss.getSheetByName('RUBRIC_GENERATOR').getRange(2, 1, 5, 6).setValues([
    ['RES_RUB_01', 'Topics with Truth/Engine Score Logged', '=COUNT(\'02_Master_Chart\'!AX2:AX200)', '=COUNTIF(\'02_Master_Chart\'!B2:B200,"?*")', '=IF(D2=0,0,ROUND((C2/D2)*100,1))', '=ROUND(E2*1.5,0)'],
    ['RES_RUB_02', 'Topics with Full 5-Filter Chomsky Audit', '=COUNT(\'02_Master_Chart\'!AT2:AT200)', '=COUNTIF(\'02_Master_Chart\'!B2:B200,"?*")', '=IF(D3=0,0,ROUND((C3/D3)*100,1))', '=ROUND(E3*1.8,0)'],
    ['RES_RUB_03', 'Topics with Game Theory & Secrecy Matrix', '=COUNT(\'02_Master_Chart\'!AN2:AN200)', '=COUNTIF(\'02_Master_Chart\'!B2:B200,"?*")', '=IF(D4=0,0,ROUND((C4/D4)*100,1))', '=ROUND(E4*1.8,0)'],
    ['RES_RUB_04', 'Topics Calibrated Within <=25pt Belief Gap', '=COUNTIFS(\'02_Master_Chart\'!AY2:AY200,">=-25",\'02_Master_Chart\'!AY2:AY200,"<=25")', '=COUNTIF(\'02_Master_Chart\'!B2:B200,"?*")', '=IF(D5=0,0,ROUND((C5/D5)*100,1))', '=ROUND(E5*2.2,0)'],
    ['RES_RUB_05', 'Topics Tagged for Cross-Link Clustering', '=COUNTIF(\'02_Master_Chart\'!BC2:BC200,"?*")', '=COUNTIF(\'02_Master_Chart\'!B2:B200,"?*")', '=IF(D6=0,0,ROUND((C6/D6)*100,1))', '=ROUND(E6*1.2,0)']
  ]);

  // SKILL_TAXONOMY_MATRIX (5 core epistemic skills, acyclic)
  ss.getSheetByName('SKILL_TAXONOMY_MATRIX').getRange(2, 1, 5, 7).setValues([
    ['RES_SKL_01', 'Epistemic Calibration & Bias Reduction', 'Mean Abs Calibration Gap (02_Master_Chart!AY)', 150, '=IFERROR(ROUND(MAX(0,100-AVERAGE(ARRAYFORMULA(ABS(FILTER(\'02_Master_Chart\'!AY2:AY200,ISNUMBER(\'02_Master_Chart\'!AY2:AY200))))))*3,0),0)', '=RUBRIC_GENERATOR!F5', '=SUM(D2:F2)'],
    ['RES_SKL_02', 'Chomsky 5-Filter Media Forensics', 'Chomsky Score Coverage (02_Master_Chart!AT)', 140, '=IFERROR(ROUND(AVERAGE(\'02_Master_Chart\'!AT2:AT200)*2.5,0),0)', '=RUBRIC_GENERATOR!F3', '=SUM(D3:F3)'],
    ['RES_SKL_03', 'Game-Theory & Incentive Modeling', 'Game Theory Score (02_Master_Chart!AN)', 140, '=IFERROR(ROUND(AVERAGE(\'02_Master_Chart\'!AN2:AN200)*2.5,0),0)', '=RUBRIC_GENERATOR!F4', '=SUM(D4:F4)'],
    ['RES_SKL_04', 'Pattern Centrality & Taxonomy Synthesis', 'Pattern Centrality (02_Master_Chart!BB)', 130, '=IFERROR(ROUND(AVERAGE(\'02_Master_Chart\'!BB2:BB200)*3,0),0)', '=RUBRIC_GENERATOR!F6', '=SUM(D5:F5)'],
    ['RES_SKL_05', 'Falsifiability & Steelman Rigor', 'Engine Score Coverage (02_Master_Chart!AX)', 130, '=IFERROR(ROUND(AVERAGE(\'02_Master_Chart\'!AX2:AX200)*3,0),0)', '=RUBRIC_GENERATOR!F2', '=SUM(D6:F6)']
  ]);

  // SKILL_TREE (synced to SKILL_TAXONOMY_MATRIX)
  const treeRows = [];
  for (let i = 0; i < 5; i++) {
    const r = 2 + i;
    treeRows.push([
      '=SKILL_TAXONOMY_MATRIX!B' + r,
      '=MAX(1,INT(SQRT(C' + r + '/25)))',
      '=SKILL_TAXONOMY_MATRIX!G' + r,
      '=((B' + r + '+1)^2)*25',
      '=C' + r + '>=25',
      '=C' + r + '>=100',
      '=C' + r + '>=400',
      '=C' + r + '>=900',
      '=C' + r + '>=1600',
      '=C' + r + '>=2500',
      '=IF(C' + r + '>=1600,"MASTERED",IF(C' + r + '>=400,"APPLYING",IF(C' + r + '>=100,"DEVELOPING","SEEDING")))'
    ]);
  }
  ss.getSheetByName('SKILL_TREE').getRange(2, 1, treeRows.length, 11).setValues(treeRows);

  // SCORING_ENGINE
  ss.getSheetByName('SCORING_ENGINE').getRange(2, 1, 6, 4).setValues([
    ['Mean_Engine_Score', 0.25, '=IFERROR(ROUND(AVERAGE(\'02_Master_Chart\'!AX2:AX200),1),0)', 'Average truth_probability / engine_score_pct across active topics'],
    ['Calibration_Precision_Index', 0.25, '=IFERROR(ROUND(MAX(0,100-AVERAGE(ARRAYFORMULA(ABS(FILTER(\'02_Master_Chart\'!AY2:AY200,ISNUMBER(\'02_Master_Chart\'!AY2:AY200)))))),1),0)', '100 minus mean absolute belief-vs-engine calibration gap'],
    ['Power_Filter_Coverage', 0.20, '=IFERROR(ROUND((AVERAGE(\'02_Master_Chart\'!AN2:AN200)+AVERAGE(\'02_Master_Chart\'!AT2:AT200))/2,1),0)', 'Mean combined Game Theory & Chomsky 5-Filter score'],
    ['Rubric_Completion_Score', 0.30, '=IFERROR(ROUND(AVERAGE(RUBRIC_GENERATOR!E2:E6),1),0)', 'Mean epistemic audit rubric completion %'],
    ['Research_Proof_Score', 1.00, '=IFERROR(ROUND((C5*0.6)+(MIN(100,AVERAGE(SKILL_TREE!B2:B6)*20)*0.4),1),0)', 'Law 9 empirical proof score (60% Rubric + 40% Skill Tree Level)'],
    ['Research_Composite_Score', 1.00, '=IFERROR(ROUND((C2*B2)+(C3*B3)+(C4*B4)+(C5*B5),1),0)', 'Weighted epistemic research engine composite (0–100)']
  ]);

  // CALCULATIONS
  ss.getSheetByName('CALCULATIONS').getRange(2, 1, 6, 4).setValues([
    ['RES_TOPICS_COUNT', 'COUNTIF(02_Master_Chart!B2:B200,"?*")', '=COUNTIF(\'02_Master_Chart\'!B2:B200,"?*")', '=IF(C2>0,"ACTIVE","EMPTY")'],
    ['RES_MEAN_ABS_GAP', 'AVG(ABS(02_Master_Chart!AY2:AY200))', '=IFERROR(ROUND(AVERAGE(ARRAYFORMULA(ABS(FILTER(\'02_Master_Chart\'!AY2:AY200,ISNUMBER(\'02_Master_Chart\'!AY2:AY200))))),1),0)', '=IF(C3<=20,"CALIBRATED",IF(C3<=35,"MODERATE_GAP","HIGH_EPISTEMIC_GAP"))'],
    ['RES_MEAN_CENTRALITY', 'AVG(02_Master_Chart!BB2:BB200)', '=IFERROR(ROUND(AVERAGE(\'02_Master_Chart\'!BB2:BB200),1),0)', '=IF(C4>=60,"HIGH_SIGNAL","BUILDING")'],
    ['RES_SKILL_XP_TOTAL', 'SUM(SKILL_TAXONOMY_MATRIX!G2:G6)', '=SUM(SKILL_TAXONOMY_MATRIX!G2:G6)', '=IF(C5>0,"PASSIVE_XP_ACTIVE","SEEDING")'],
    ['RES_PROOF_SCORE', 'SCORING_ENGINE!C6', '=SCORING_ENGINE!C6', '=IF(C6>=70,"PROVEN_IN_ACTION",IF(C6>=45,"BUILDING_PROOF","SEEDING"))'],
    ['RES_COMPOSITE_SCORE', 'SCORING_ENGINE!C7', '=SCORING_ENGINE!C7', '=IF(C7>=70,"HIGH_RIGOR",IF(C7>=50,"CALIBRATING","EARLY_STAGE"))']
  ]);

  // LEXICON
  ss.getSheetByName('LEXICON').getRange(2, 1, 6, 4).setValues([
    ['Media', '=COUNTIF(\'02_Master_Chart\'!F2:F200,"Media")+COUNTIF(\'02_Master_Chart\'!G2:G200,"*Media*")', '=IFERROR(ROUND(AVERAGEIF(\'02_Master_Chart\'!F2:F200,"Media",\'02_Master_Chart\'!AX2:AX200),1),0)', 'T2_Institutional'],
    ['Financial', '=COUNTIF(\'02_Master_Chart\'!F2:F200,"Financial")+COUNTIF(\'02_Master_Chart\'!G2:G200,"*Financial*")', '=IFERROR(ROUND(AVERAGEIF(\'02_Master_Chart\'!G2:G200,"*Financial*",\'02_Master_Chart\'!AX2:AX200),1),0)', 'T2_Institutional'],
    ['Intelligence', '=COUNTIF(\'02_Master_Chart\'!F2:F200,"Intelligence")+COUNTIF(\'02_Master_Chart\'!G2:G200,"*Intelligence*")', '=IFERROR(ROUND(AVERAGEIF(\'02_Master_Chart\'!G2:G200,"*Intelligence*",\'02_Master_Chart\'!AX2:AX200),1),0)', 'T3_Operational'],
    ['Educational', '=COUNTIF(\'02_Master_Chart\'!F2:F200,"Educational")+COUNTIF(\'02_Master_Chart\'!G2:G200,"*Educational*")', '=IFERROR(ROUND(AVERAGEIF(\'02_Master_Chart\'!F2:F200,"Educational",\'02_Master_Chart\'!AX2:AX200),1),0)', 'T4_Visible'],
    ['Geo-Spatial/Legal', '=COUNTIF(\'02_Master_Chart\'!F2:F200,"Geo-Spatial/Legal")+COUNTIF(\'02_Master_Chart\'!G2:G200,"*Geo-Spatial*")', '=IFERROR(ROUND(AVERAGEIF(\'02_Master_Chart\'!F2:F200,"Geo-Spatial/Legal",\'02_Master_Chart\'!AX2:AX200),1),0)', 'T3_Operational'],
    ['Epistemics / I', '=COUNTIF(\'02_Master_Chart\'!E2:E200,"Epistemics / I")', '=IFERROR(ROUND(AVERAGEIF(\'02_Master_Chart\'!E2:E200,"Epistemics / I",\'02_Master_Chart\'!AX2:AX200),1),0)', 'T3_Operational']
  ]);

  // CONTEXT_IN (Law 1 Hub-Relay subscriptions)
  ss.getSheetByName('CONTEXT_IN').getRange(2, 1, 3, 6).setValues([
    ['RUBRIC_MASTER_SCORE', 'Feed_Hub / Rubric_Governor', '=IFERROR(INDEX(IMPORTRANGE("' + FEED_HUB_ID + '","SIGNAL_BUS!E2:E700"),MATCH("RUBRIC_MASTER_SCORE",IMPORTRANGE("' + FEED_HUB_ID + '","SIGNAL_BUS!A2:A700"),0)),"AWAITING_AUTH")', '=IF(ISNUMBER(C2),C2,"")', '=IF(ISNUMBER(C2),"AUTHORIZED","AWAITING_AUTH")', '=NOW()'],
    ['MBTI_INTUITION_PCT', 'Feed_Hub / MBTI_Cognitive_Stack', '=IFERROR(INDEX(IMPORTRANGE("' + FEED_HUB_ID + '","SIGNAL_BUS!E2:E700"),MATCH("MBTI_INTUITION_PCT",IMPORTRANGE("' + FEED_HUB_ID + '","SIGNAL_BUS!A2:A700"),0)),"AWAITING_AUTH")', '=IF(ISNUMBER(C3),C3,"")', '=IF(ISNUMBER(C3),"AUTHORIZED","AWAITING_AUTH")', '=NOW()'],
    ['ENN_TRITYPE', 'Feed_Hub / Enneagram_Tritype_Engine', '=IFERROR(INDEX(IMPORTRANGE("' + FEED_HUB_ID + '","SIGNAL_BUS!E2:E700"),MATCH("ENN_TRITYPE",IMPORTRANGE("' + FEED_HUB_ID + '","SIGNAL_BUS!A2:A700"),0)),"AWAITING_AUTH")', '=IF(C4="AWAITING_AUTH","",84)', '=IF(C4="AWAITING_AUTH","AWAITING_AUTH","AUTHORIZED")', '=NOW()']
  ]);

  // SIGNALS_OUT (Law 1 export surface)
  ss.getSheetByName('SIGNALS_OUT').getRange(2, 1, 5, 7).setValues([
    ['RESEARCH_MATRIX_SKILL_XP', 'Research_Matrix', '=CALCULATIONS!C5', '=MIN(100,ROUND(C2/25,1))', '=CALCULATIONS!D5', 24, '=NOW()'],
    ['RESEARCH_MATRIX_PROOF_SCORE', 'Research_Matrix', '=CALCULATIONS!C6', '=C3', '=CALCULATIONS!D6', 24, '=NOW()'],
    ['RESEARCH_MATRIX_COMPOSITE_SCORE', 'Research_Matrix', '=CALCULATIONS!C7', '=C4', '=CALCULATIONS!D7', 24, '=NOW()'],
    ['RESEARCH_MEAN_CALIBRATION_GAP', 'Research_Matrix', '=CALCULATIONS!C3', '=MAX(0,ROUND(100-C5,1))', '=CALCULATIONS!D3', 24, '=NOW()'],
    ['RESEARCH_PYRAMID_DRIFT_COUNT', 'Research_Matrix', '=COUNTIF(\'06_Rank_Pyramid_Drift\'!E2:E200,"DRIFT")', '=MAX(0,100-(C6*15))', '=IF(C6=0,"ALIGNED","DRIFT_DETECTED")', 24, '=NOW()']
  ]);

  // 01_Dashboard (Executive Telemetry)
  ss.getSheetByName('01_Dashboard').getRange(2, 1, 10, 4).setValues([
    ['Topics_Indexed', '=CALCULATIONS!C2', 'Active rows in 02_Master_Chart', '=NOW()'],
    ['All_Entities_Indexed', '=IF(All_Entities_Index!A2="No entities indexed yet",0,COUNTA(All_Entities_Index!B2:B500))', 'Unified Theories + People + Places + Things', '=NOW()'],
    ['Mean_Engine_Score_Pct', '=SCORING_ENGINE!C2', 'Average objective truth probability / engine score', '=NOW()'],
    ['Mean_Abs_Calibration_Gap', '=CALCULATIONS!C3', 'Average |Belief % - Engine %| epistemic gap (lower is tighter)', '=NOW()'],
    ['Mean_Power_Filter_Load', '=SCORING_ENGINE!C4', 'Mean Game Theory + Chomsky 5-Filter score (0–100)', '=NOW()'],
    ['Pyramid_Drift_Nodes', '=SIGNALS_OUT!C6', 'Topics where Assigned Pyramid Tier <> Dynamic Echelon', '=NOW()'],
    ['Rubric_Completion_Pct', '=SCORING_ENGINE!C5', 'Average completion across 5 epistemic proof gates', '=NOW()'],
    ['Research_Matrix_Skill_XP', '=CALCULATIONS!C5', 'Total Law 9 passive + rubric XP (5-skill tree)', '=NOW()'],
    ['Research_Matrix_Proof_Score', '=CALCULATIONS!C6', 'Law 9 empirical proof score (0–100)', '=NOW()'],
    ['Research_Composite_Score', '=CALCULATIONS!C7', 'Weighted epistemic rigor composite (0–100)', '=NOW()']
  ]);
}

/**
 * Custom Chaldean numerology reducer (1-9 digital root, safe termination).
 * Fixed infinite loop from draft when sum === 9.
 */
function CHALDEAN_GEMATRIA(text) {
  if (!text) return '';
  const map = {
    a: 1, i: 1, j: 1, q: 1, y: 1,
    b: 2, k: 2, r: 2,
    c: 3, g: 3, l: 3, s: 3,
    d: 4, m: 4, t: 4,
    e: 5, h: 5, n: 5, x: 5,
    u: 6, v: 6, w: 6,
    o: 7, z: 7,
    f: 8, p: 8
  };
  let sum = 0;
  const clean = String(text).toLowerCase();
  for (let i = 0; i < clean.length; i++) {
    sum += map[clean[i]] || 0;
  }
  while (sum > 9) {
    sum = String(sum).split('').reduce(function (acc, d) { return acc + Number(d); }, 0);
  }
  return sum || '';
}
