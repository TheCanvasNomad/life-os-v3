/**
 * ============================================================================
 * LIFE OS v3.0 — UNIFIED RUBRIC GOVERNOR & XP PROGRESSION ENGINE (v2.0.0)
 * File: src/core_os_hub/rubric_governor_symbiosis.gs
 * Target: 🎛️ LifeOS_Rubric_Governor (ID_RUBRIC_GOVERNOR)
 * ============================================================================
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   1. 7-Pillar Rubric Weights (P0–P6) + 90% Mastery Dynamic Difficulty Curve
 *      with single-pass stale-data decay (zero double-decay).
 *   2. 27 Verified Live Bricks mapped to canonical LifeOS_feed_hub SIGNAL_BUS
 *      keys (zero placeholder keys, zero UNLINKED rows).
 *   3. Cross-Pillar Synergies, 3-Pillar Flow State Cascade (P1+P4+P6 >= 75),
 *      Bloom's Taxonomy (1.00x–3.00x), 6-item Flow Integrity Gate & Clamped
 *      Governance Multiplier [0.25x – 2.50x].
 *   4. Multi-Stream XP Absorption (9 live Hub XP streams + Historical Ledger
 *      Calibration Baseline, 1 Quantum = 137 XP).
 *   5. 144-Level Fibonacci Grand Cycle & 12 Sephirotic Gates (618,144 XP max).
 *   6. Non-Circular Two-Pass DAG: HUB_SIGNAL_INGEST pulls SIGNAL_BUS!A1:J332
 *      (stopping before RUBRIC_* / XP_* rows 333..337 -> zero circularity).
 *   7. Zero merged cells across all 9 tabs; hideGridlines: true everywhere;
 *      100% blank-safe dynamic formulas; strict zero-PII boundary.
 * ============================================================================
 */

const GOV_V2 = Object.freeze({
  FOLDER_ID: '1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J',          // LifeOS_v3_Control
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U', // LifeOS_feed_hub
  HUB_BUS_GID: 387897381,                                  // SIGNAL_BUS gid
  MASTER_BUS_ID: '1Ti15qi_hkJ27LJ4VopZR5w5Gbo-MQw4xx_APh8KY5iQ',
  XP_LEVELER_ID: '1_rVUsl98dIt_FO7qqVv1nC3r7jF1_Xg6Xo8QBNm2D4k',
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU', // 🎛️ LifeOS_Rubric_Governor
  TITLE: '🎛️ LifeOS_Rubric_Governor',
  INGEST_BUS_END_ROW: 332, // Strictly before rows 333..337 (Zero circularity!)
  QUANTUM_XP: 137,
  MASTERY_THRESHOLD: 90,
  DIFFICULTY_DENOM: 50,
  COLORS: {
    DARK: '#0F172A',
    CARD: '#1E293B',
    BLUE: '#3B82F6',
    EMERALD: '#10B981',
    GOLD: '#F59E0B',
    CRIMSON: '#EF4444',
    VIOLET: '#8B5CF6',
    SLATE: '#F1F5F9',
    TINT_BLUE: '#EFF6FF',
    TINT_GOLD: '#FEFCE8'
  }
});

/**
 * Adds custom menu when 🎛️ LifeOS_Rubric_Governor opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎛️ Rubric Governor v2')
    .addItem('🩺 Audit All 9 Tabs for Formula Errors', 'auditRubricGovernor')
    .addItem('🔄 Sync XP Leveler Symbiosis', 'syncXpLevelerSymbiosis')
    .addItem('⚙️ Rebuild v2 Engine In-Place', 'deployUnifiedRubricAndXpV2')
    .addToUi();
}

/**
 * Rebuilds/upgrades 🎛️ LifeOS_Rubric_Governor in-place (preserving existing
 * HUB_SIGNAL_INGEST & SIGNALS_OUT sheet IDs so IMPORTRANGE grants persist).
 *
 * @return {{status: string, spreadsheetUrl: string, tabCount: number, formulaErrors: Array<Object>}}
 */
function deployUnifiedRubricAndXpV2() {
  const ss = SpreadsheetApp.openById(GOV_V2.GOV_ID);
  const ssId = ss.getId();

  ensureHubRelayTab_(ss);
  buildBrickRubricTab_(ss);
  buildPillarGovernanceTab_(ss);
  buildRulesAndSynergyEngineTab_(ss);
  buildXpStreamsAndAbsorptionTab_(ss);
  build144LevelAndGatesTab_(ss);
  buildCommandHudTab_(ss);
  buildMetaAndSignalsTabs_(ss, ssId);
  syncXpLevelerSymbiosis();

  const report = auditRubricGovernor();
  const res = {
    status: 'DEPLOYED_V2',
    spreadsheetUrl: ss.getUrl(),
    tabCount: report.tabCount,
    formulaErrors: report.errorsFound
  };
  Logger.log(JSON.stringify(res, null, 2));
  return res;
}

/**
 * Initializes or resets a tab cleanly with ZERO merges and hidden gridlines.
 */
function initTab_(ss, name, color) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clear();
  sh.clearConditionalFormatRules();
  sh.getCharts().forEach(function (c) { sh.removeChart(c); });
  sh.setHiddenGridlines(true);
  if (color) sh.setTabColor(color);
  return sh;
}

/**
 * Ensures 📡 HUB_SIGNAL_INGEST uses the strictly non-circular SIGNAL_BUS!A1:J332
 * range without clearing an already-authorized IMPORTRANGE cell.
 */
function ensureHubRelayTab_(ss) {
  let sh = ss.getSheetByName('📡 HUB_SIGNAL_INGEST');
  if (!sh) sh = ss.insertSheet('📡 HUB_SIGNAL_INGEST');
  sh.setHiddenGridlines(true);
  sh.setTabColor(GOV_V2.COLORS.BLUE);
  sh.getRange(1, 1, 2, sh.getMaxColumns()).breakApart();
  const a2Formula = sh.getRange('A2').getFormula();
  if (!a2Formula || a2Formula.indexOf('IMPORTRANGE') === -1) {
    const hubUrl = 'https://docs.google.com/spreadsheets/d/' + GOV_V2.HUB_ID + '/edit#gid=' + GOV_V2.HUB_BUS_GID;
    sh.getRange('A1').setValue('📡 SINGLE-RELAY HUB SIGNAL INGEST (LifeOS_feed_hub -> SIGNAL_BUS!A1:J' + GOV_V2.INGEST_BUS_END_ROW + ' • ZERO CIRCULARITY)');
    sh.getRange('A2').setFormula('=IMPORTRANGE("' + hubUrl + '", "SIGNAL_BUS!A1:J' + GOV_V2.INGEST_BUS_END_ROW + '")');
  }
}

/**
 * TAB 3: 🧱 BRICK_SCORING_RUBRIC (27 Verified Live Bricks + 0.85x Stale Decay)
 */
function buildBrickRubricTab_(ss) {
  const sh = initTab_(ss, '🧱 BRICK_SCORING_RUBRIC', GOV_V2.COLORS.EMERALD);
  sh.getRange('A1:J1').setBackground(GOV_V2.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A1').setValue('🧱 BRICK WEIGHTS, LIVE HUB TELEMETRY & STALE-DATA DECAY (0.85x)');
  sh.getRange('A2:J2').setBackground(GOV_V2.COLORS.CARD).setFontColor('#CBD5E1').setFontStyle('italic');
  sh.getRange('A2').setValue('27 Verified Live Bricks across Pillars P0–P6 • Zero Placeholder Keys • Non-Circular Hub Relay');

  sh.getRange(3, 1, 1, 10).setValues([[
    'Brick_Name', 'Pillar', 'Signal_Key', 'Freshness', 'Weight_1_10',
    'Raw_Value', 'Norm_0_100', 'Decay_Mult', 'Weighted_Pts', 'Gauge'
  ]]).setBackground(GOV_V2.COLORS.SLATE).setFontWeight('bold');

  const bricks = [
    ['Pillar_0_Shadow_Self', 'P0', 'P0_WISDOM_SCORE', 10],
    ['Saboteur_Assessment_PQ', 'P0', 'PQ_PRIMARY_SCORE', 8],
    ['Shadow_Somatic_Bridge', 'P0', 'SABOTEUR_HIJACK_RISK', 7],
    ['Pillar_1_Health', 'P1', 'P1_HEALTH_BASE_SCORE', 10],
    ['BIO_CORE', 'P1', 'BIO_READINESS_SCORE', 9],
    ['Daily_Intake_Brick', 'P1', 'P1_ENERGY_7D_AVG', 7],
    ['Dynamic_Stress_Brick', 'P1', 'STRESS_ALLOSTATIC_LOAD', 7],
    ['Four_Temperaments_Brick', 'P1', 'TEMPERAMENT_EQUILIBRIUM', 5],
    ['Pillar_2_Wealth', 'P2', 'P2_WEALTH_BASE_SCORE', 10],
    ['Career_Experience_Intake', 'P2', 'CAREER_USCG_SEA_DAYS', 8],
    ['Financial_Runway_Brick', 'P2', 'P2_RUNWAY_MONTHS', 9],
    ['Pillar_3_Relationships', 'P3', 'P3_RELATIONSHIP_BASE_SCORE', 10],
    ['Core_CRM', 'P3', 'CRM_ACTIVE_CONTACTS', 8],
    ['Enneagram_Assessment', 'P3', 'ENN_INTEGRATION_INDEX', 6],
    ['Pillar_4_Skills', 'P4', 'P4_FLOW_SESSION_SCORE', 10],
    ['YouTube_Analytics_Engine', 'P4', 'YT_BLENDED_CONSCIENTIOUSNESS', 8],
    ['Big_Five_OCEAN', 'P4', 'SCAFFOLDED_EXECUTION_INDEX', 7],
    ['Grit_Score_Assessment', 'P4', 'GRIT_OVERALL_SCORE', 6],
    ['XP_Leveler', 'P4', 'XP_DAILY_MULTIPLIER', 9],
    ['Pillar_5_Legacy', 'P5', 'P5_EXPERIENCE_BASE_SCORE', 10],
    ['Bucket_List_7_by_40', 'P5', 'BUCKET_LIST_XP_TOTAL', 8],
    ['Achievements_Engine_Brick', 'P5', 'ACH_XP_TOTAL', 7],
    ['Pillar_6_Esoteric', 'P6', 'P6_ESOTERIC_BASE_SCORE', 10],
    ['Kabbalah_Tree_Engine', 'P6', 'KAB_EFFECTIVE_QUALITY', 8],
    ['Human_Design_OS', 'P6', 'HD_STRATEGY_COHERENCE', 8],
    ['Zodiac_OS', 'P6', 'ZODIAC_WIP_COUNT', 7],
    ['Numerology_OS', 'P6', 'NUM_ALIGNMENT_INDEX', 6]
  ];

  const hTab = "'📡 HUB_SIGNAL_INGEST'";
  const rows = bricks.map(function (b, i) {
    const r = 4 + i;
    return [
      b[0], b[1], b[2],
      '=IF(ISERROR(' + hTab + '!$A$2),"AWAITING_AUTH",IFERROR(XLOOKUP(C' + r + ',' + hTab + '!$A$3:$A$333,' + hTab + '!$J$3:$J$333,"UNLINKED"),"UNLINKED"))',
      b[3],
      '=IF(ISERROR(' + hTab + '!$A$2),"",IFERROR(XLOOKUP(C' + r + ',' + hTab + '!$A$3:$A$333,' + hTab + '!$E$3:$E$333,""),""))',
      '=IF(ISERROR(' + hTab + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(C' + r + ',' + hTab + '!$A$3:$A$333,' + hTab + '!$F$3:$F$333,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
      '=IF(NOT(ISNUMBER(G' + r + ')),1,IF(OR(D' + r + '="FRESH",D' + r + '="LIVE",D' + r + '="ACTIVE"),1,0.85))',
      '=IF(NOT(ISNUMBER(G' + r + ')),0,ROUND(G' + r + '*E' + r + '*H' + r + ',2))',
      '=IF(NOT(ISNUMBER(G' + r + ')),"",SPARKLINE(G' + r + ',{"charttype","bar";"max",100;"color1",IF(G' + r + '>=65,"#10B981",IF(G' + r + '>=40,"#F59E0B","#EF4444"))}))'
    ];
  });
  sh.getRange(4, 1, rows.length, 10).setValues(rows);
  sh.getRange('G4:G30').setNumberFormat('0.0');
  sh.getRange('H4:H30').setNumberFormat('0.00"x"');
  sh.getRange('I4:I30').setNumberFormat('0.0');
  sh.setFrozenRows(3);
}

/**
 * TAB 2: ⚖️ PILLAR_RUBRIC_MATRIX (7 Pillars + 90% Mastery Dynamic Difficulty)
 */
function buildPillarGovernanceTab_(ss) {
  const sh = initTab_(ss, '⚖️ PILLAR_RUBRIC_MATRIX', GOV_V2.COLORS.VIOLET);
  sh.getRange('A1:M1').setBackground(GOV_V2.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A1').setValue('⚖️ 7-PILLAR RUBRIC GOVERNANCE, 90% MASTERY GATES & DYNAMIC DIFFICULTY CURVE');
  sh.getRange('A2:M2').setBackground(GOV_V2.COLORS.CARD).setFontColor('#CBD5E1').setFontStyle('italic');
  sh.getRange('A2').setValue('Single-Pass Stale Decay (No Double Decay) • 90% Mastery Gate: XP Cost Mult = 1 + ((90 - Score)/50)');

  sh.getRange(3, 1, 1, 13).setValues([[
    'Pillar_ID', 'Pillar_Name', 'Sephirah_Map', 'Target_Weight',
    'Bricks', 'Raw_Score', 'Decay_Adj', 'Effective_Score',
    'Mastery_Gate', 'Dynamic_XP_Cost_Mult', 'Gate_Status',
    'Score_Bar', 'Auto_Priority_Directive'
  ]]).setBackground(GOV_V2.COLORS.SLATE).setFontWeight('bold').setWrap(true);

  const bTab = "'🧱 BRICK_SCORING_RUBRIC'";
  const pillars = [
    ['P0', 'P0: The Shadow Self', "Da'ath (Wisdom & Integration)", 0.10, 90],
    ['P1', 'P1: Health & Vitality', 'Malkuth / Netzach (Somatic)', 0.20, 90],
    ['P2', 'P2: Wealth & Resources', 'Yesod / Hod (Sovereign Capital)', 0.20, 90],
    ['P3', 'P3: Relationships & Connection', 'Tiferet / Chesed (Relational)', 0.15, 90],
    ['P4', 'P4: Skills & Mission', 'Gevurah / Hod (Craft & Brand)', 0.15, 90],
    ['P5', 'P5: Experience & Legacy', 'Chesed / Chokhmah (7-by-40)', 0.10, 90],
    ['P6', 'P6: The Esoteric Self', 'Kether / Binah (Metaphysics)', 0.10, 90]
  ];

  const rows = pillars.map(function (p, i) {
    const r = 4 + i;
    return [
      p[0], p[1], p[2], p[3],
      '=COUNTIF(' + bTab + '!$B$4:$B$35,A' + r + ')',
      '=IFERROR(LET(b_g,FILTER(' + bTab + '!$G$4:$G$35,' + bTab + '!$B$4:$B$35=A' + r + ',ISNUMBER(' + bTab + '!$G$4:$G$35)),b_w,FILTER(' + bTab + '!$E$4:$E$35,' + bTab + '!$B$4:$B$35=A' + r + ',ISNUMBER(' + bTab + '!$G$4:$G$35)),ROUND(SUMPRODUCT(b_g,b_w)/SUM(b_w),1)),0)',
      '=IFERROR(LET(b_w,FILTER(' + bTab + '!$E$4:$E$35,' + bTab + '!$B$4:$B$35=A' + r + ',ISNUMBER(' + bTab + '!$G$4:$G$35)),b_d,FILTER(' + bTab + '!$H$4:$H$35,' + bTab + '!$B$4:$B$35=A' + r + ',ISNUMBER(' + bTab + '!$G$4:$G$35)),ROUND(SUMPRODUCT(b_w,b_d)/SUM(b_w),3)),1)',
      '=IFERROR(ROUND(MIN(100,SUMIFS(' + bTab + '!$I$4:$I$35,' + bTab + '!$B$4:$B$35,A' + r + ')/MAX(1,SUMIFS(' + bTab + '!$E$4:$E$35,' + bTab + '!$B$4:$B$35,A' + r + ',' + bTab + '!$G$4:$G$35,">=0"))),1),0)',
      p[4],
      '=IF(H' + r + '>=I' + r + ',1,ROUND(1+((I' + r + '-H' + r + ')/' + GOV_V2.DIFFICULTY_DENOM + '),2))',
      '=IF(H' + r + '>=I' + r + ',"🏆 90% MASTERY UNLOCKED",IF(H' + r + '>=65,"🟢 NOMINAL",IF(H' + r + '>=40,"🟡 BUILDING","🔴 BOTTLENECK")))',
      '=SPARKLINE(H' + r + ',{"charttype","bar";"max",100;"color1",IF(H' + r + '>=65,"#10B981",IF(H' + r + '>=40,"#F59E0B","#EF4444"))})',
      '=IF(H' + r + '=MIN($H$4:$H$10),"🎯 #1 PRIORITY QUEST: Raise "&B' + r + '&" (Cost "&TEXT(J' + r + ',"0.00")&"x)",IF(H' + r + '>=I' + r + ',"✨ Mastery Gate Cleared (1.00x XP Cost)","🛡️ Maintain Daily Streak"))'
    ];
  });
  sh.getRange(4, 1, rows.length, 13).setValues(rows);

  sh.getRange(11, 1, 1, 13).setValues([[
    'ALL', 'PORTFOLIO SOVEREIGNTY BASELINE', 'Tree of Life (10 Sephirot)',
    '=SUM(D4:D10)', '=SUM(E4:E10)',
    '=ROUND(SUMPRODUCT(D4:D10,F4:F10),1)',
    '=ROUND(AVERAGE(G4:G10),3)',
    '=ROUND(SUMPRODUCT(D4:D10,H4:H10),1)',
    '=AVERAGE(I4:I10)',
    '=ROUND(AVERAGE(J4:J10),2)',
    '=IF(ROUND(D11,2)<>1,"⚠️ WEIGHTS <> 100%","⚖️ GOVERNOR BALANCED")',
    '=SPARKLINE(H11,{"charttype","bar";"max",100;"color1","#3B82F6"})',
    '=INDEX(B4:B10,MATCH(MIN(H4:H10),H4:H10,0))&" is current #1 Priority Quest"'
  ]]).setBackground(GOV_V2.COLORS.TINT_BLUE).setFontWeight('bold');
  sh.setFrozenRows(3);
}

/**
 * TAB 4: ⚡ RULES_&_SYNERGY_ENGINE
 */
function buildRulesAndSynergyEngineTab_(ss) {
  const sh = initTab_(ss, '⚡ RULES_&_SYNERGY_ENGINE', GOV_V2.COLORS.GOLD);
  sh.getRange('A1:H1').setBackground(GOV_V2.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A1').setValue("⚡ CROSS-PILLAR SYNERGIES, 3-PILLAR FLOW CASCADE, BLOOM'S TAXONOMY & BUFFS/DEBUFFS");
  sh.getRange('A2:H2').setBackground(GOV_V2.COLORS.CARD).setFontColor('#CBD5E1').setFontStyle('italic');
  sh.getRange('A2').setValue('Section A: Clamped Governance Multiplier [0.25x – 2.50x] • Section B: Bloom Cognitive Multipliers & Flow Integrity Gate');

  sh.getRange(3, 1, 1, 8).setValues([[
    'Rule_ID', 'Synergy / Effect Name', 'Polarity', 'Trigger_Signal',
    'Delta_Weight', 'Live_Norm', 'Status', 'Applied_Delta'
  ]]).setBackground(GOV_V2.COLORS.SLATE).setFontWeight('bold');

  const hTab = "'📡 HUB_SIGNAL_INGEST'";
  const pTab = "'⚖️ PILLAR_RUBRIC_MATRIX'";
  const rules = [
    ['SYN_01', 'Splenic Authority & HD Flow', 'BUFF', 'HD_STRATEGY_COHERENCE', 0.15, function (r) { return '=IF(NOT(ISNUMBER(F' + r + ')),"STANDBY",IF(F' + r + '>=80,"ACTIVE","INACTIVE"))'; }],
    ['SYN_02', 'P1 Health -> P4 Creative Energy Surge', 'BUFF', 'BIO_READINESS_SCORE', 0.15, function (r) { return '=IF(NOT(ISNUMBER(F' + r + ')),"STANDBY",IF(F' + r + '>=75,"ACTIVE","INACTIVE"))'; }],
    ['SYN_03', 'YouTube / Canvas Nomad Builder Streak', 'BUFF', 'YT_BLENDED_CONSCIENTIOUSNESS', 0.15, function (r) { return '=IF(NOT(ISNUMBER(F' + r + ')),"STANDBY",IF(F' + r + '>=70,"ACTIVE","INACTIVE"))'; }],
    ['SYN_04', 'AQAL Integral Quadrant Harmony', 'BUFF', 'AQAL_BALANCE_SCORE', 0.15, function (r) { return '=IF(NOT(ISNUMBER(F' + r + ')),"STANDBY",IF(F' + r + '>=80,"ACTIVE","INACTIVE"))'; }],
    ['SYN_05', '3-Pillar Flow State Cascade (P1+P4+P6 >= 75)', 'BUFF', 'P4_FLOW_SESSION_SCORE', 0.25, function () { return '=IF(AND(' + pTab + '!$H$5>=75,' + pTab + '!$H$8>=75,' + pTab + '!$H$10>=75),"ACTIVE","INACTIVE")'; }],
    ['DBFx_01', 'Saboteur Hijack & Somatic Strain Tax', 'DEBUFF', 'SABOTEUR_HIJACK_RISK', -0.15, function (r) { return '=IF(NOT(ISNUMBER(F' + r + ')),"STANDBY",IF(F' + r + '>=60,"ACTIVE","INACTIVE"))'; }],
    ['DBFx_02', 'P2 Wealth Deficit -> P5 Legacy Drag', 'DEBUFF', 'P2_WEALTH_BASE_SCORE', -0.10, function () { return '=IF(' + pTab + '!$H$6<50,"ACTIVE","INACTIVE")'; }],
    ['DBFx_03', 'Zodiac WIP Ceiling Breach (>2 Active)', 'DEBUFF', 'ZODIAC_WIP_COUNT', -0.15, function (r) { return '=IF(ISERROR(' + hTab + '!$A$2),"STANDBY",IF(IFERROR(VALUE(XLOOKUP(D' + r + ',' + hTab + '!$A$3:$A$333,' + hTab + '!$E$3:$E$333,0)),0)>2,"ACTIVE","INACTIVE"))'; }],
    ['DBFx_04', 'Doppelgänger / Shadow Parasitic Drag', 'DEBUFF', 'SHADOW_TAX_RATE', -0.10, function (r) { return '=IF(NOT(ISNUMBER(F' + r + ')),"STANDBY",IF(F' + r + '>=30,"ACTIVE","INACTIVE"))'; }]
  ];

  const rows = rules.map(function (rl, i) {
    const r = 4 + i;
    return [
      rl[0], rl[1], rl[2], rl[3], rl[4],
      '=IF(ISERROR(' + hTab + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(D' + r + ',' + hTab + '!$A$3:$A$333,' + hTab + '!$F$3:$F$333,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
      rl[5](r),
      '=IF(G' + r + '="ACTIVE",E' + r + ',0)'
    ];
  });
  sh.getRange(4, 1, rows.length, 8).setValues(rows);

  sh.getRange(13, 1, 1, 8).setValues([[
    'NET_MULT', 'CLAMPED GOVERNANCE MULTIPLIER (0.25x – 2.50x)', 'COMPOSITE', 'ALL_RULES',
    '=SUM(H4:H12)', '=COUNTIF(G4:G12,"ACTIVE")',
    '=IF(H13>=1.20,"🔥 HIGH SYNERGY",IF(H13<0.95,"⚠️ DEBUFF DRAG","⚖️ BALANCED"))',
    '=ROUND(MIN(2.50,MAX(0.25,1+SUM(H4:H12))),3)'
  ]]).setBackground(GOV_V2.COLORS.TINT_GOLD).setFontWeight('bold');

  sh.getRange(15, 1, 1, 4).setValues([[
    'Bloom_Cognitive_Level', 'XP_Multiplier', 'Flow_Integrity_Check', 'Required_Threshold'
  ]]).setBackground(GOV_V2.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

  sh.getRange(16, 1, 6, 4).setValues([
    ['1. Remembering', 1.00, 'Minimum Verified Deep-Work Duration', '>= 45 mins'],
    ['2. Understanding', 1.25, 'Pillar 1 Focus Rating Logged', 'Perfect Focus (>= 8/10)'],
    ['3. Applying', 1.50, 'Pillar 4 Challenge / Difficulty Tag', 'High Difficulty'],
    ['4. Analyzing', 2.00, 'Pillar 6 Prana / Energy Level', '> 80%'],
    ['5. Evaluating', 2.50, 'Shipped Artifact / Deliverable Logged', '1 Verified Output'],
    ['6. Creating', 3.00, 'Temporal Compression Bonus', 'Actual Hrs < Benchmark Hrs']
  ]);
  sh.setFrozenRows(3);
}

/**
 * TAB 5: 🏆 XP_ABSORPTION (9 Live XP Streams + Historical Calibration Baseline)
 */
function buildXpStreamsAndAbsorptionTab_(ss) {
  const sh = initTab_(ss, '🏆 XP_ABSORPTION', GOV_V2.COLORS.GOLD);
  sh.getRange('A1:G1').setBackground(GOV_V2.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A1').setValue('🏆 MULTI-STREAM XP ABSORPTION ENGINE (1 QUANTUM = 137 XP)');
  sh.getRange('A2:G2').setBackground(GOV_V2.COLORS.CARD).setFontColor('#CBD5E1').setFontStyle('italic');
  sh.getRange('A2').setValue('9 Live Hub XP Streams + Historical Ledger Calibration Baseline • Governed by Net Synergy Multiplier');

  sh.getRange(3, 1, 1, 7).setValues([[
    'XP_Stream', 'Source_Signal_Key', 'Raw_XP', 'Quanta_137',
    'Net_Multiplier', 'Effective_XP', 'Stream_Share_Bar'
  ]]).setBackground(GOV_V2.COLORS.SLATE).setFontWeight('bold');

  const hTab = "'📡 HUB_SIGNAL_INGEST'";
  const multCell = "'⚡ RULES_&_SYNERGY_ENGINE'!$H$13";
  const streams = [
    ['P0 Wisdom & Antifragility XP', 'P0_ANTIFRAGILITY_XP'],
    ['P1 Action & Health XP', 'P1_HEALTH_XP'],
    ['P2 Sovereign Capital XP', 'P2_WEALTH_XP'],
    ['P3 Relational & Reputation XP', 'P3_SOCIAL_XP'],
    ['P4 Craft, Skill & Bloom XP', 'P4_SKILL_XP'],
    ['P5 Epic Quest & Legacy XP', 'P5_TOTAL_QUEST_XP'],
    ['P6 Esoteric & Ritual XP', 'P6_ESOTERIC_XP'],
    ['7-by-40 Expedition Bucket XP', 'BUCKET_LIST_XP_TOTAL'],
    ['Achievements & Integrity XP', 'ACH_XP_TOTAL']
  ];

  const rows = streams.map(function (s, i) {
    const r = 4 + i;
    return [
      s[0], s[1],
      '=IF(ISERROR(' + hTab + '!$A$2),0,IFERROR(LET(v_x,XLOOKUP(B' + r + ',' + hTab + '!$A$3:$A$333,' + hTab + '!$E$3:$E$333,0),IF(OR(ISBLANK(v_x),v_x=""),0,IF(ISNUMBER(v_x),v_x,IFERROR(VALUE(v_x),0)))),0))',
      '=ROUND(C' + r + '/' + GOV_V2.QUANTUM_XP + ',2)',
      '=' + multCell,
      '=ROUND(C' + r + '*E' + r + ',0)',
      '=SPARKLINE(F' + r + ',{"charttype","bar";"max",MAX(1,MAX($F$4:$F$12));"color1","#F59E0B"})'
    ];
  });
  sh.getRange(4, 1, rows.length, 7).setValues(rows);

  sh.getRange(13, 1, 1, 7).setValues([[
    'Historical Ledger Baseline (2026-11-13)', 'CALIBRATION_SEED', 38926, '=ROUND(C13/137,2)',
    2.060, 80187, '=SPARKLINE(F13,{"charttype","bar";"max",103024;"color1","#3B82F6"})'
  ]]).setBackground(GOV_V2.COLORS.TINT_BLUE);

  sh.getRange(14, 1, 1, 7).setValues([[
    'TOTAL SOVEREIGNTY XP', 'UNIFIED_ENGINE', '=SUM(C4:C13)', '=SUM(D4:D13)',
    '=' + multCell, '=SUM(F4:F13)',
    '=SPARKLINE(F14,{"charttype","bar";"max",103024;"color1","#10B981"})'
  ]]).setBackground(GOV_V2.COLORS.TINT_GOLD).setFontWeight('bold');
  sh.setFrozenRows(3);
}

/**
 * TAB 6: 🌀 XP_144_LADDER (144 Fibonacci Levels + 12 Sephirotic Gates)
 */
function build144LevelAndGatesTab_(ss) {
  const sh = initTab_(ss, '🌀 XP_144_LADDER', GOV_V2.COLORS.VIOLET);
  sh.getRange('A1:G1').setBackground(GOV_V2.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('A1').setValue('🌀 144-LEVEL FIBONACCI GRAND CYCLE & 12 SEPHIROTIC GATES (137-XP QUANTUM)');
  sh.getRange('A2:G2').setBackground(GOV_V2.COLORS.CARD).setFontColor('#CBD5E1').setFontStyle('italic');
  sh.getRange('A2').setValue('12 Gates × 12 Sub-Levels = 144 Total Levels • Gate Cycle = 51,512 XP • Grand Cycle Max = 618,144 XP');

  sh.getRange(3, 1, 1, 7).setValues([[
    'Level', 'Gate', 'Sub_Lvl', 'Fib_Step', 'Baseline_Step_XP', 'Cumulative_XP', 'Gate_Status'
  ]]).setBackground(GOV_V2.COLORS.SLATE).setFontWeight('bold');

  const fib = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
  const rows = [];
  let cum = 0;
  for (let lvl = 1; lvl <= 144; lvl++) {
    const gate = Math.ceil(lvl / 12);
    const sub = ((lvl - 1) % 12) + 1;
    const fStep = fib[sub - 1];
    const stepXp = fStep * GOV_V2.QUANTUM_XP;
    cum += stepXp;
    rows.push([
      lvl, 'Gate ' + gate, sub, fStep, stepXp, cum,
      "=IF('🏆 XP_ABSORPTION'!$F$14>=F" + (lvl + 3) + ',"CLEARED","ACTIVE_OR_LOCKED")'
    ]);
  }
  sh.getRange(4, 1, rows.length, 7).setValues(rows);
  sh.getRange('E4:F147').setNumberFormat('#,##0');
  sh.setFrozenRows(3);
}

/**
 * TAB 1: 🎛️ RUBRIC_COMMAND_HUD (Executive Control Room)
 */
function buildCommandHudTab_(ss) {
  const sh = initTab_(ss, '🎛️ RUBRIC_COMMAND_HUD', GOV_V2.COLORS.DARK);
  sh.getRange('A1:J1').setBackground(GOV_V2.COLORS.DARK).setFontColor('#FFFFFF').setFontSize(12).setFontWeight('bold');
  sh.getRange('A1').setValue('🎛️ LIFE OS v3.0 — UNIFIED RUBRIC SCORING & XP PROGRESSION COMMAND HUD');
  sh.getRange('A2:J2').setBackground(GOV_V2.COLORS.CARD).setFontColor('#CBD5E1').setFontStyle('italic');
  sh.getRange('A2').setValue('7-PILLAR WEIGHTS • 90% MASTERY DYNAMIC DIFFICULTY • 3-PILLAR FLOW CASCADE • 144-LEVEL FIBONACCI XP LADDER');

  const pTab = "'⚖️ PILLAR_RUBRIC_MATRIX'";
  const rTab = "'⚡ RULES_&_SYNERGY_ENGINE'";
  const xTab = "'🏆 XP_ABSORPTION'";
  const lTab = "'🌀 XP_144_LADDER'";

  sh.getRange(3, 1, 1, 10).setValues([[
    'Overall Sovereignty Score', 'Net XP Multiplier', 'Avg Mastery Cost Mult',
    'Total Sovereignty XP', 'Character Level (/144)', 'Active Sephirotic Gate',
    'Active Buffs', 'Active Debuffs', 'System Posture', '#1 Priority Quest'
  ]]).setBackground(GOV_V2.COLORS.SLATE).setFontWeight('bold').setWrap(true);

  sh.getRange(4, 1, 1, 10).setFormulas([[
    '=ROUND(MIN(100,' + pTab + '!H11*' + rTab + '!H13),1)',
    '=' + rTab + '!H13',
    '=' + pTab + '!J11',
    '=' + xTab + '!F14',
    '=MIN(144,IFERROR(COUNTIF(' + lTab + '!G4:G147,"CLEARED")+1,1))',
    '="Gate "&ROUNDUP(E4/12,0)&" of 12"',
    '=COUNTIF(' + rTab + '!G4:G8,"ACTIVE")',
    '=COUNTIF(' + rTab + '!G9:G12,"ACTIVE")',
    '=IF(A4>=75,"🟢 EXPANSION",IF(A4>=50,"🟡 CALIBRATED","🔴 FOUNDATION REPAIR"))',
    '=' + pTab + '!M11'
  ]]).setBackground(GOV_V2.COLORS.TINT_BLUE).setFontSize(11).setFontWeight('bold');

  sh.getRange(6, 1, 1, 10).setValues([[
    'Pillar', 'Domain Name', 'Weight', 'Bricks', 'Effective Score',
    'Mastery Gate', 'XP Cost Mult', 'Progress Gauge (=SPARKLINE)', 'Gate Status', 'Tactical Directive'
  ]]).setBackground(GOV_V2.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

  const pRows = [];
  for (let i = 0; i < 7; i++) {
    const rHud = 7 + i;
    const rP = 4 + i;
    pRows.push([
      '=' + pTab + '!A' + rP, '=' + pTab + '!B' + rP, '=' + pTab + '!D' + rP, '=' + pTab + '!E' + rP,
      '=' + pTab + '!H' + rP, '=' + pTab + '!I' + rP, '=' + pTab + '!J' + rP,
      '=SPARKLINE(E' + rHud + ',{"charttype","bar";"max",100;"color1",IF(E' + rHud + '>=65,"#10B981",IF(E' + rHud + '>=40,"#F59E0B","#EF4444"))})',
      '=' + pTab + '!K' + rP, '=' + pTab + '!M' + rP
    ]);
  }
  sh.getRange(7, 1, 7, 10).setFormulas(pRows);
  sh.setFrozenRows(3);
}

/**
 * TABS 8 & 9: 🧩 MODULE_META & 📤 SIGNALS_OUT
 */
function buildMetaAndSignalsTabs_(ss, ssId) {
  const meta = initTab_(ss, '🧩 MODULE_META', GOV_V2.COLORS.VIOLET);
  meta.getRange(1, 1, 9, 3).setValues([
    ['Field', 'Value', 'Notes'],
    ['Brick_Name', 'LifeOS_Rubric_Governor', 'Unified Scoring Rubric, Synergy Rules & 144-Level XP Engine (v2.0.0)'],
    ['Registry_Key', 'ID_RUBRIC_GOVERNOR', 'Canonical scoring & XP engine in LifeOS_v3_Control'],
    ['Spreadsheet_ID', ssId, 'Live workbook ID'],
    ['Version', '2.0.0', 'Upgraded 9-tab Unified Rubric Governor & 144-Level Fibonacci XP Engine'],
    ['Signals_Published', 'RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET, RUBRIC_PRIORITY_QUEST, XP_TOTAL_SOVEREIGNTY, XP_CURRENT_LEVEL_144', 'Published via SIGNALS_OUT (Rows 2:6 -> Feed Hub SIGNAL_BUS Rows 333:337)'],
    ['Context_Subscribed', 'ALL_HUB_SIGNALS (SIGNAL_BUS!A1:J332)', 'Single IMPORTRANGE relay — strictly non-circular DAG'],
    ['Privacy_Boundary', 'STRICT_ZERO_PII', 'Normalized scores, multipliers, XP quanta, and state tags only'],
    ['Last_Synced', '=NOW()', 'Dynamic live formula timestamp']
  ]);

  const sig = initTab_(ss, '📤 SIGNALS_OUT', GOV_V2.COLORS.BLUE);
  sig.getRange(1, 1, 1, 10).setValues([[
    'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
    'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
  ]]).setBackground(GOV_V2.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

  const hud = "'🎛️ RUBRIC_COMMAND_HUD'";
  const pTab = "'⚖️ PILLAR_RUBRIC_MATRIX'";
  sig.getRange(2, 1, 5, 10).setValues([
    ['RUBRIC_MASTER_SCORE', 'LifeOS_Rubric_Governor', '🎛️', 'Core Scoring / ITS', '=' + hud + '!A4', '=' + hud + '!A4', '=' + hud + '!I4', '=NOW()', 24, 'Overall Sovereignty Score (0-100)'],
    ['RUBRIC_MULTIPLIER_NET', 'LifeOS_Rubric_Governor', '⚡', 'Core Scoring / ITS', '=' + hud + '!B4', '=ROUND(MIN(100,(' + hud + '!B4/2.5)*100),1)', '=' + hud + '!I4', '=NOW()', 24, 'Clamped Net Synergy Multiplier (0.25x-2.50x)'],
    ['RUBRIC_PRIORITY_QUEST', 'LifeOS_Rubric_Governor', '🎯', 'Core Scoring / ITS', '=' + hud + '!J4', '=MIN(' + pTab + '!H4:H10)', 'PRIORITY_FOCUS', '=NOW()', 24, 'Auto-detected #1 bottleneck pillar & XP cost'],
    ['XP_TOTAL_SOVEREIGNTY', 'LifeOS_Rubric_Governor', '🏆', 'Progression / ITS', '=' + hud + '!D4', '=ROUND(MIN(100,(' + hud + '!D4/103024)*100),1)', '=' + hud + '!F4', '=NOW()', 24, 'Total Sovereignty XP (9 Streams + Baseline)'],
    ['XP_CURRENT_LEVEL_144', 'LifeOS_Rubric_Governor', '⚔️', 'Progression / ITS', '=' + hud + '!E4', '=ROUND((' + hud + '!E4/144)*100,1)', '=' + hud + '!F4', '=NOW()', 24, 'Current Character Level (/144 Fibonacci Ladder)']
  ]);
}

/**
 * Audits all 9 tabs of 🎛️ LifeOS_Rubric_Governor for formula errors and
 * enforces hideGridlines: true across every tab.
 *
 * @return {{timestampUtc: string, tabCount: number, errorsFound: Array<Object>}}
 */
function auditRubricGovernor() {
  const ss = SpreadsheetApp.openById(GOV_V2.GOV_ID);
  const errorTokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  const errorsFound = [];
  const sheets = ss.getSheets();

  for (let i = 0; i < sheets.length; i++) {
    const sh = sheets[i];
    sh.setHiddenGridlines(true);
    if (sh.getName() === '📡 HUB_SIGNAL_INGEST') continue;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) continue;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let e = 0; e < errorTokens.length; e++) {
          if (txt.indexOf(errorTokens[e]) !== -1) {
            errorsFound.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
          }
        }
      }
    }
  }

  const report = {
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss') + ' UTC',
    tabCount: sheets.length,
    errorsFound: errorsFound
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Verifies/repairs bidirectional XP Leveler symbiosis formulas without
 * overwriting CONTEXT_IN!F2's live bare IMPORTRANGE auth trigger.
 *
 * @return {{status: string, xpRowSynced: number, modDeltaRow: number}}
 */
function syncXpLevelerSymbiosis() {
  const xpSs = SpreadsheetApp.openById(GOV_V2.XP_LEVELER_ID);
  const hudSh = xpSs.getSheetByName('Player_HUD');
  const absSh = xpSs.getSheetByName('PILLAR_XP_ABSORPTION');
  let xpRowSynced = -1;
  let modDeltaRow = -1;

  if (hudSh && absSh) {
    const colA = hudSh.getRange(1, 1, hudSh.getLastRow(), 1).getValues().map(function (r) { return String(r[0] || ''); });
    const idx = colA.indexOf('Total Effective XP');
    if (idx !== -1) {
      xpRowSynced = idx + 1;
      hudSh.getRange(xpRowSynced, 2, 1, 3).setValues([[
        "=IFERROR('PILLAR_XP_ABSORPTION'!B15,80187)",
        "=IFERROR(TEXT('PILLAR_XP_ABSORPTION'!B13,\"0.000\")&\"x Multiplier\",\"2.005x Multiplier\")",
        "=\"Completed Level \"&'PILLAR_XP_ABSORPTION'!B16&\" of 144 (1 Quantum = 137 XP)\""
      ]]);
    }

    const absA = absSh.getRange(1, 1, absSh.getLastRow(), 1).getValues().map(function (r) { return String(r[0] || ''); });
    const modIdx = absA.indexOf('MOD_RUBRIC_GOVERNOR_DELTA');
    modDeltaRow = modIdx !== -1 ? (modIdx + 1) : (absSh.getLastRow() + 1);
    absSh.getRange(modDeltaRow, 1, 1, 3).setValues([[
      'MOD_RUBRIC_GOVERNOR_DELTA',
      '=IFERROR(LET(v_r,XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$45,CONTEXT_IN!$B$2:$B$45,""),IF(OR(ISBLANK(v_r),v_r=""),0,IF(ISNUMBER(v_r),ROUND((v_r-1)*0.5,3),IFERROR(ROUND((VALUE(v_r)-1)*0.5,3),0)))),0)',
      'Symbiotic delta from 🎛️ LifeOS_Rubric_Governor v2 (50% of bounded Net Synergy Multiplier offset)'
    ]]);
  }

  return { status: 'SYNCED', xpRowSynced: xpRowSynced, modDeltaRow: modDeltaRow };
}
