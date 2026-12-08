/**
 * ============================================================================
 * LIFE OS v3.3 — ZODIAC_OS 5-TAB SYMBIOTIC ENGINE & FULL LAW 9 SYNC
 * File: build_and_sync_zodiac_os_5tab_symbiosis.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (ID: 1wQcAdR6ZxETOA1_nUmq1XYvPb9WvgSzmwcA4M0StH9M)
 * Hardened Edition (Schema 3.3.0):
 *   - Bound 100% to REAL live SIGNALS_OUT keys (ZODIAC_ALIGNMENT, SOLAR_MOMENTUM,
 *     LUNAR_REGULATION, ZODIAC_WIP_COUNT, ZODIAC_WIP_STATUS, TRANSIT_HD_SPLIT_BRIDGE,
 *     ZODIAC_OS_SKILL_XP, ZODIAC_OS_PROOF_SCORE) & CONTEXT_IN keys (DAILY_ENERGY,
 *     OCEAN_OPENNESS, HD_STRATEGY_COHERENCE, ACUTE_STRESS, NUM_ALIGNMENT_INDEX, RUBRIC_MASTER_SCORE)
 *   - Eliminated circular reference on ZOD_RUB_12 / ZOD_SKL_08 (no self-loop to PROOF_SCORE)
 *   - Zero duplicate static rows injected into SIGNALS_OUT; preserves Row 21/22 Hub IMPORTRANGE links
 *   - Law 8 compliant: zero merged cells (OVERFLOW_CELL banners + 15-col unmerged SKILL_TREE KPI strip),
 *     live =NOW() timestamps, semantic Emerald/Amber/Crimson conditional badges
 *   - Updates MODULE_META to Schema 3.3.0 and runs a full 5-tab zero-error & parity audit
 * ============================================================================
 */

const ZODIAC_5TAB_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS_feed_hub'
  ],
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  SCHEMA_VERSION: '3.3.0',
  TABS: {
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    META: 'MODULE_META',
    OUT: 'SIGNALS_OUT'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#EEF2FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  SKILLS: [
    {
      id: 'ZOD_SKL_01',
      cat: 'Solar Zenith & Focus',
      name: 'Solar Ignition & 10H Zenith Command',
      drivers: 'ZODIAC_ALIGNMENT + SOLAR_MOMENTUM (☉ Aries 10H)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
      targetVal: 75,
      seedXp: 130,
      volExpr: '(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,70))*4.2)',
      qualExpr: '(IF(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75,200,80))',
      criterion: 'Maintain ZODIAC_ALIGNMENT >= 75 via focused 10H execution',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75,"10H Solar Zenith Locked (>=75)","Raise ZODIAC_ALIGNMENT >= 75 (cur: "&ROUND(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),1)&")")'
    },
    {
      id: 'ZOD_SKL_02',
      cat: 'Lunar & WIP Discipline',
      name: '12H Lunar Synthesis & WIP Ceiling',
      drivers: 'ZODIAC_WIP_COUNT (<=2) + LUNAR_REGULATION (☽ Gemini 12H)',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)',
      targetVal: 70,
      seedXp: 120,
      volExpr: '(VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))*3.0)+(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50))*1.5)',
      qualExpr: '(IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2))<=2,180,60))',
      criterion: 'Honor OPS_GOVERNOR WIP ceiling (<= 2) while tracking 12H Lunar rhythm',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2))<=2,"WIP Ceiling Honored ("&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2) · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),1),"PRIORITY FIX: Cap Active WIP <= 2")'
    },
    {
      id: 'ZOD_SKL_03',
      cat: 'Esoteric & Hermetic Synthesis',
      name: '9H Mercurial & Hermetic Synthesis',
      drivers: 'NUM_ALIGNMENT_INDEX + OCEAN_OPENNESS (☿ Pisces 9H)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 70,
      seedXp: 125,
      volExpr: '(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65))*4.0)',
      qualExpr: '(IF(VALUE(XLOOKUP("OCEAN_OPENNESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))>=70,180,90))',
      criterion: 'Bridge tropical astrology, Human Design & Numerology into practical synthesis',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70,"9H Synthesis Coherent ("&ROUND(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Raise NUM_ALIGNMENT_INDEX >= 70")'
    },
    {
      id: 'ZOD_SKL_04',
      cat: '6H Execution & Stamina',
      name: '6H Capricorn Execution & Stamina',
      drivers: 'DAILY_ENERGY (♂/♄ 6H Capricorn)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 75,
      seedXp: 130,
      volExpr: '(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*4.2)',
      qualExpr: 190,
      criterion: 'Convert strategic intent into disciplined 6H Capricorn routines & DAILY_ENERGY >= 75',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=75,"6H Execution & Energy Strong ("&ROUND(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Raise DAILY_ENERGY >= 75")'
    },
    {
      id: 'ZOD_SKL_05',
      cat: '1H Somatic Shield & Pacing',
      name: '1H Somatic Shield & Stress Regulation',
      drivers: '100 - ACUTE_STRESS + DAILY_MOOD (↑ Cancer 1H)',
      liveExpr: 'IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),60)',
      targetVal: 65,
      seedXp: 115,
      volExpr: '(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40)))*4.0)',
      qualExpr: '(IF(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40)))>=65,200,70))',
      criterion: 'Protect 1H Cancer somatic boundaries & keep ACUTE_STRESS <= 35 (Calm >= 65)',
      bottleneckExpr: 'IF(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40)))>=65,"1H Somatic Shield Intact","PRIORITY FIX: Lower ACUTE_STRESS <= 35 (Calm: "&ROUND(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),1)&")")'
    },
    {
      id: 'ZOD_SKL_06',
      cat: 'Transit Radar & Timing',
      name: 'Transit Radar & Aspect Timing',
      drivers: 'SOLAR_MOMENTUM + ZODIAC_SUN_TRANSIT',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80)),80)',
      targetVal: 75,
      seedXp: 120,
      volExpr: '(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))*3.5)',
      qualExpr: 170,
      criterion: 'Pair live SOLAR_MOMENTUM windows with deliberate execution rather than reactivity',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75,"TRINE_SURGE Window Active ("&ROUND(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),1)&")","Monitor SOLAR_MOMENTUM timing")'
    },
    {
      id: 'ZOD_SKL_07',
      cat: 'Human Design Weather',
      name: 'HD Gate, Line & Channel Integration',
      drivers: 'HD_STRATEGY_COHERENCE + TRANSIT_HD_SPLIT_BRIDGE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 70,
      seedXp: 110,
      volExpr: '(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*3.6)',
      qualExpr: 150,
      criterion: 'Distinguish defined vs. conditioned HD centers and gate/line weather cleanly',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70,"HD Gate/Line Weather Grounded ("&ROUND(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Audit HD conditioning weather")'
    },
    {
      id: 'ZOD_SKL_08',
      cat: 'Hub Telemetry & Coherence',
      name: 'Hub Telemetry & Cross-Pillar Coherence',
      drivers: 'RUBRIC_MASTER_SCORE + ZODIAC_ALIGNMENT (Zero Circularity)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 65,
      seedXp: 135,
      volExpr: '(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,72))*2.2)+(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,92))*2.0)',
      qualExpr: 180,
      criterion: 'Publish zero-drift, zero-PII signals (ZODIAC_OS_SKILL_XP & ZODIAC_OS_PROOF_SCORE) to Feed_Hub',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65,"Hub Telemetry Coherent ("&ROUND(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Raise RUBRIC_MASTER_SCORE >= 65")'
    }
  ],
  RUBRICS: [
    { id: 'ZOD_RUB_01', skill: 'Solar Ignition & 10H Zenith Command', crit: 'ZODIAC_ALIGNMENT >= 75 across active transit cycle', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Idx >= 75', condExpr: 'VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75' },
    { id: 'ZOD_RUB_02', skill: 'Solar Ignition & 10H Zenith Command', crit: 'High-leverage 10H zenith alignment >= 80 without side-quest drift', bloom: 'Evaluating', mult: 2.2, liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Idx >= 80', condExpr: 'VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=80' },
    { id: 'ZOD_RUB_03', skill: '12H Lunar Synthesis & WIP Ceiling', crit: 'OPS_GOVERNOR WIP ceiling honored (ZODIAC_WIP_COUNT <= 2)', bloom: 'Analyzing', mult: 1.8, liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)', target: 'WIP <= 2', condExpr: 'VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,99))<=2' },
    { id: 'ZOD_RUB_04', skill: '12H Lunar Synthesis & WIP Ceiling', crit: 'Maintain 12H Lunar Regulation >= 50 across lunar phase reset', bloom: 'Understanding', mult: 1.2, liveExpr: 'IFERROR(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Lunar >= 50', condExpr: 'VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=50' },
    { id: 'ZOD_RUB_05', skill: '9H Mercurial & Hermetic Synthesis', crit: 'Numerology & Esoteric coherence aligned (NUM_ALIGNMENT_INDEX >= 65)', bloom: 'Evaluating', mult: 2.2, liveExpr: 'IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Num >= 65', condExpr: 'VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65' },
    { id: 'ZOD_RUB_06', skill: '9H Mercurial & Hermetic Synthesis', crit: 'Intellectual synthesis openness >= 70 (OCEAN_OPENNESS)', bloom: 'Remembering', mult: 1.0, liveExpr: 'IFERROR(VALUE(XLOOKUP("OCEAN_OPENNESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Open >= 70', condExpr: 'VALUE(XLOOKUP("OCEAN_OPENNESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70' },
    { id: 'ZOD_RUB_07', skill: '6H Capricorn Execution & Stamina', crit: 'DAILY_ENERGY >= 75 for sustained 6H Capricorn execution', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Energy >= 75', condExpr: 'VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=75' },
    { id: 'ZOD_RUB_08', skill: '1H Somatic Shield & Stress Regulation', crit: 'Somatic calm buffer >= 65 (ACUTE_STRESS <= 35)', bloom: 'Analyzing', mult: 1.8, liveExpr: 'IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100))),0)', target: 'Calm >= 65', condExpr: 'MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100)))>=65' },
    { id: 'ZOD_RUB_09', skill: 'Transit Radar & Aspect Timing', crit: 'SOLAR_MOMENTUM tracked & active (>= 70)', bloom: 'Analyzing', mult: 1.8, liveExpr: 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Mom >= 70', condExpr: 'VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=70' },
    { id: 'ZOD_RUB_10', skill: 'Transit Radar & Aspect Timing', crit: 'Convert TRINE_SURGE transit window (SOLAR_MOMENTUM >= 85) into output', bloom: 'Creating', mult: 3.0, liveExpr: 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Mom >= 85', condExpr: 'VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=85' },
    { id: 'ZOD_RUB_11', skill: 'HD Gate, Line & Channel Integration', crit: 'HD Strategy Coherence >= 65 alongside Transit HD Split Bridge', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'HD >= 65', condExpr: 'VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65' },
    { id: 'ZOD_RUB_12', skill: 'Hub Telemetry & Cross-Pillar Coherence', crit: 'Ecosystem RUBRIC_MASTER_SCORE >= 60 with clean zero-PII signals', bloom: 'Creating', mult: 3.0, liveExpr: 'IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Rubric >= 60', condExpr: 'VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=60' }
  ]
};

function buildAndSyncZodiacOS5TabSymbiosis() {
  const ss = resolveZodiacOSWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const taxLog = buildZodiacTaxonomyMatrix_(ss);
  const rubLog = buildZodiacRubricGenerator_(ss);
  const treeLog = buildZodiacSkillTree_(ss);
  const engLog = buildZodiacScoringEngine_(ss);
  const lexLog = buildZodiacLexicon_(ss);
  const calcLog = syncZodiacCalculationsMetaAndSignals_(ss);

  SpreadsheetApp.flush();

  const audit = auditZodiac5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_5_TAB_SYMBIOSIS_LOCKED' : 'ZODIAC_OS_SYMBIOSIS_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZODIAC_5TAB_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    tabsBuilt: {
      taxonomy: taxLog,
      rubricGenerator: rubLog,
      skillTree: treeLog,
      scoringEngine: engLog,
      lexicon: lexLog,
      calculationsMetaAndSignals: calcLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildZodiacTaxonomyMatrix_(ss) {
  const tabName = ZODIAC_5TAB_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();

  sh.getRange('A1:M1').setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('🧬 ZODIAC_OS — CELESTIAL, NATAL & TRANSIT SKILL TAXONOMY MATRIX (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:M2').setValues([[
    'Tracked_Skills', 'Total_Seed_XP', 'Transit_Telemetry_XP', 'Verified_Rubric_XP', 'Manual_AddOn_XP',
    'Grand_Total_Passive_XP', 'Avg_Skill_XP', 'Gates_At_Or_Above_Target', 'Top_XP_Skill',
    'Engine_Score_0_100', 'Zodiac_Proof_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:M3').setValues([[
    '=COUNTIF(B6:B15,"?*")', '=SUM(H6:H15)', '=SUM(I6:I15)', '=SUM(J6:J15)', '=SUM(K6:K15)',
    '=SUM(L6:L15)', '=IFERROR(ROUND(AVERAGE(L6:L13),0),0)', '=COUNTIF(G6:G13,">=0")&"/8"',
    '=IFERROR(INDEX(B6:B13,MATCH(MAX(L6:L13),L6:L13,0)),"")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    ZODIAC_5TAB_CFG.SCHEMA_VERSION, '=NOW()'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('J3:K3').setNumberFormat('0.0');
  sh.getRange('M3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:M5').setValues([[
    'Skill_ID', 'Zodiac_Skill_Name', 'Archetype_Or_Domain', 'Natal_&_Transit_Drivers', 'Live_Metric',
    'Target_Gate', 'Delta_Vs_Target', 'Seed_XP', 'Transit_Telemetry_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  for (let idx = 0; idx < ZODIAC_5TAB_CFG.SKILLS.length + 2; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZODIAC_5TAB_CFG.SKILLS.length;
    const sk = isCore ? ZODIAC_5TAB_CFG.SKILLS[idx] : null;
    rows.push([
      isCore ? sk.id : ('ZOD_ADDON_' + (idx - 7)),
      isCore ? sk.name : '',
      isCore ? sk.cat : 'Custom / Add-On',
      isCore ? sk.drivers : 'Manual / Rubric / Transit',
      isCore ? ('=' + sk.liveExpr) : '',
      isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(E' + r + '="",F' + r + '=""),"",ROUND(E' + r + '-F' + r + ',1)))',
      isCore ? sk.seedXp : 0,
      isCore ? ('=IFERROR(ROUND((' + sk.volExpr + '+' + sk.qualExpr + '),0),0)') : 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",H' + r + '+I' + r + '+J' + r + '+K' + r + ')',
      '=IF(B' + r + '="","",IFERROR(L' + r + '/MAX(1,$F$3),0))'
    ]);
  }
  sh.getRange(6, 1, rows.length, 13).setValues(rows);
  sh.getRange(6, 5, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 8, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 13, rows.length, 1).setNumberFormat('0.0%');
  styleZodiacGrid_(sh, 6, 13);
  return 'Built 8-skill + 2-addon ' + tabName;
}

function buildZodiacRubricGenerator_(ss) {
  const tabName = ZODIAC_5TAB_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();

  sh.getRange('A1:K1').setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 ZODIAC_OS — VERIFIABLE CELESTIAL, WIP & SOMATIC PROOF RUBRIC (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP', 'Rubric_Completion_Pct',
    'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult', 'Zodiac_Skill_XP', 'Combined_Zodiac_Pts', 'Last_Synced_UTC'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B50,"?*")', '=COUNTIF(I6:I50,"VERIFIED")', '=A3-B3', '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"CELESTIAL_SOVEREIGN",IF(E3>=45,"TRANSIT_ALIGNED","CALIBRATING"))',
    50, 3.0, '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)', '=D3+I3', '=NOW()'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage', 'Live_Readout',
    'Target_Gate', 'Bloom_Mult', 'Transit_Regime_Mult', 'Status', 'Rubric_XP', 'Verification_Basis'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = ZODIAC_5TAB_CFG.RUBRICS.map(function (c, idx) {
    const r = idx + 6;
    return [
      c.id, c.skill, c.crit, c.bloom, '=' + c.liveExpr, c.target, c.mult,
      '=IFERROR(IF(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))>=85,1.10,1.00),1.00)',
      '=IFERROR(IF(' + c.condExpr + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      'Auto-evaluated from SIGNALS_OUT & CONTEXT_IN (' + c.bloom + ' ' + c.mult.toFixed(1) + 'x)'
    ];
  });
  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  styleZodiacGrid_(sh, 6, 11);
  applyZodiacStatusBadges_(sh.getRange(6, 9, rows.length, 1));
  return 'Built 12-criterion ' + tabName;
}

function buildZodiacSkillTree_(ss) {
  const tabName = ZODIAC_5TAB_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();

  sh.getRange('A1:O1').setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('🌳 ZODIAC_OS — CELESTIAL, NATAL & SOMATIC SKILL TREE (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:O2').setValues([[
    'Active_Zodiac_Skills', 'Top_Mastery_Skill', 'Mean_Level', 'Total_Zodiac_XP', 'Gauntlets_Cleared',
    'Zodiac_Proof_Score', 'Zodiac_Alignment', 'Solar_Momentum', 'Lunar_Regulation', 'Active_WIP',
    'Daily_Energy', 'Somatic_Calm', 'Rubric_Proof_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=IFERROR(INDEX(B6:B13,MATCH(MAX(D6:D13),D6:D13,0)),"")',
    '=IFERROR(ROUND(AVERAGE(C6:C13),2),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,SUM(D6:D15))',
    '=SUMPRODUCT(--(G6:L13=TRUE))&"/"&(COUNTIF(B6:B13,"?*")*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)',
    '=IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    ZODIAC_5TAB_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:O5').setValues([[
    'Skill_Category', 'Zodiac_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP', 'Level_Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating',
    'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  for (let idx = 0; idx < ZODIAC_5TAB_CFG.SKILLS.length + 2; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZODIAC_5TAB_CFG.SKILLS.length;
    const sk = isCore ? ZODIAC_5TAB_CFG.SKILLS[idx] : null;
    const rowArr = [
      isCore ? sk.cat : 'Custom / Add-On',
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < 6; b++) {
      rowArr.push('=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED")>0))');
    }
    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(isCore ? ('=' + sk.bottleneckExpr) : ('=IF(B' + r + '="","Add custom skill in SKILL_TAXONOMY_MATRIX","Next level at "&E' + r + '&" XP")'));
    rows.push(rowArr);
  }
  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  styleZodiacGrid_(sh, 6, 15);
  applyZodiacTreeFormatting_(sh, 6, rows.length);
  return 'Built 8-skill + 2-addon ' + tabName;
}

function buildZodiacScoringEngine_(ss) {
  const tabName = ZODIAC_5TAB_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();

  sh.getRange('A1:I1').setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('⚖️ ZODIAC_OS — 6-COMPONENT CELESTIAL & COHERENCE SCORING ENGINE (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Solar_Momentum_Ref', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,SUM(F6:F11)+E14)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"CELESTIAL_FLOW",IF(A3>=45,"PROGRESSING","BUILDING")))',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)',
    '=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.40)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
    ZODIAC_5TAB_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Zodiac_Scoring_Component', 'Weight_Pct', 'Raw_Metric_Reading',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100', 'Component_Status', 'Scoring_Formula_&_Threshold_Spec'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    ['ZOD_CMP_01', 'Solar Zenith Alignment (10H)', 0.25, '=IFERROR(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,""),"")', '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=ROUND(C6*E6,2)', 80, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'ZODIAC_ALIGNMENT normalized 0–100 (25% weight; target >= 80)'],
    ['ZOD_CMP_02', '12H Lunar & WIP Ceiling Discipline', 0.15, '=IFERROR("WIP "&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2 · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)),1),"")', '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"CONTROLLED","OVER_WIP"))', 'Mean of WIP Ceiling compliance & Lunar Regulation (15% weight)'],
    ['ZOD_CMP_03', '9H Mercurial & Hermetic Synthesis', 0.15, '=IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"SYNTHESIZING","SEEDING"))', 'NUM_ALIGNMENT_INDEX esoteric coherence (15% weight)'],
    ['ZOD_CMP_04', '6H Execution & 1H Somatic Shield', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))))/2,1),60)', '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"STEADY","STRAINED"))', 'Mean of DAILY_ENERGY & Somatic Calm (100 - ACUTE_STRESS) (15% weight)'],
    ['ZOD_CMP_05', 'Transit Radar & HD Gate Weather', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))+VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)))/2,1),80)', '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 80, '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"ACTIVE_WEATHER","SHIFTING"))', 'Mean of SOLAR_MOMENTUM & HD_STRATEGY_COHERENCE (15% weight)'],
    ['ZOD_CMP_06', 'Skill Tree & Rubric Mastery Index', 0.15, '=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.5)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.5),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 80, '=IF(E11>=G11,"GATE_MET",IF(E11>=50,"PROGRESSING","SEEDING"))', '50% Verified Rubric % + 50% Skill Tree Level index (15% weight)']
  ];
  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);

  sh.getRange('A13:I13').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric', 'Pts_Adjustment',
    'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.getRange('A14:I14').setValues([[
    'ZOD_MOD_01', 'WIP & Somatic Coherence Modifier', '+/-5.0 PTS', '=ROUND((E7+E9)/2,1)',
    '=IF(D14>=75,5,IF(D14<50,-5,0))', '=ROUND(SUM(F6:F11)+E14,2)', '75+ / <50',
    '=IF(E14>0,"COHERENCE_BOOST",IF(E14<0,"FRICTION_DRAG","NEUTRAL"))',
    '+5.0 pts when WIP/Lunar & Energy/Somatic >= 75; -5.0 pts when < 50'
  ]]).setFontWeight('bold').setBackground(ZODIAC_5TAB_CFG.PALETTE.KPI_BG);

  styleZodiacGrid_(sh, 6, 9);
  applyZodiacStatusBadges_(sh.getRange('H6:H14'));
  return 'Built 6-component ' + tabName + ' (100.0% + coherence modifier)';
}

function buildZodiacLexicon_(ss) {
  const tabName = ZODIAC_5TAB_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();

  sh.getRange('A1:G1').setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 ZODIAC_OS — CELESTIAL, HUMAN DESIGN & LAW 9 LEXICON (LAW 9 · v3.3.0)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Zodiac_XP', 'Verified_Rubric_XP', 'Zodiac_Proof_Score',
    'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold').setHorizontalAlignment('center');

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A100,"?*")', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    ZODIAC_5TAB_CFG.SCHEMA_VERSION, '=NOW()'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Category_&_Scope', 'Point_Or_Mult_Total', 'Unit_Type',
    'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Definition_&_Point_Basis'
  ]]).setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  ZODIAC_5TAB_CFG.SKILLS.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r, 'Zodiac_OS / ' + sk.cat,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0)',
      'PASSIVE_ZOD_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$C$6:$C$15,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$M$6:$M$15,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$N$6:$N$15,"NOVICE"),"NOVICE")',
      sk.criterion
    ]);
  });

  const zKeys = [
    ['ZODIAC_ALIGNMENT', 'Zodiac_OS / Solar', 'SCORE_0_100', 'F', 'E', 'Composite natal/transit alignment index'],
    ['SOLAR_MOMENTUM', 'Zodiac_OS / Transit Radar', 'SCORE_0_100', 'F', 'E', 'Live solar transit momentum score (0–100)'],
    ['LUNAR_REGULATION', 'Zodiac_OS / 12H Lunar', 'SCORE_0_100', 'F', 'E', 'Emotional & lunar phase regulation rhythm'],
    ['ZODIAC_WIP_COUNT', 'Zodiac_OS / Governance', 'WIP_CEILING_2', 'E', 'G', 'OPS_GOVERNOR active initiatives count (max 2)'],
    ['ZODIAC_OS_SKILL_XP', 'Zodiac_OS / Law 9 XP', 'TOTAL_ZOD_XP', 'E', 'F', 'Total passive XP across all 8 Zodiac_OS skills'],
    ['ZODIAC_OS_PROOF_SCORE', 'Zodiac_OS / Law 9 Proof', 'SCORE_0_100', 'E', 'F', 'Composite empirical proof score from SCORING_ENGINE']
  ];
  zKeys.forEach(function (zk) {
    rows.push([
      zk[0], zk[1],
      '=IFERROR(VALUE(XLOOKUP("' + zk[0] + '",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$' + zk[3] + '$2:$' + zk[3] + '$40,0)),0)',
      zk[2],
      '=IFERROR(XLOOKUP("' + zk[0] + '",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$' + zk[4] + '$2:$' + zk[4] + '$40,""),"")',
      '=IFERROR(XLOOKUP("' + zk[0] + '",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$G$2:$G$40,"LIVE"),"LIVE")',
      zk[5]
    ]);
  });

  [
    ['BLOOM_1_REMEMBERING', 1.0, 25, 'Baseline recall gate (1.0x mult; 25 XP gate)'],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100, 'Comprehension & correspondence gate (1.2x mult; 100 XP gate)'],
    ['BLOOM_3_APPLYING', 1.5, 400, 'Applied execution gate (1.5x mult; 400 XP gate)'],
    ['BLOOM_4_ANALYZING', 1.8, 900, 'Aspect & pattern analysis gate (1.8x mult; 900 XP gate)'],
    ['BLOOM_5_EVALUATING', 2.2, 1600, 'Regime & coherence evaluation gate (2.2x mult; 1,600 XP gate)'],
    ['BLOOM_6_CREATING', 3.0, 2500, 'Sovereign mastery & synthesis gate (3.0x mult; 2,500 XP gate)']
  ].forEach(function (bl) {
    rows.push([bl[0], 'Zodiac_OS / Bloom Gate', bl[1], 'XP_MULT (' + bl[2] + ' XP)', bl[2], 'GATE_SPEC', bl[3]]);
  });

  [
    ['NATAL_ASC_CANCER_1H', 'Natal / Ascendant', 1.0, 'ANCHOR_1H', 'Cancer 24°55\'', 'ACTIVE_ANCHOR', 'Ascendant somatic & protective boundary lens'],
    ['NATAL_MC_ARIES_10H', 'Natal / Midheaven', 1.0, 'ANCHOR_10H', 'Aries 8°11\'', 'ACTIVE_ANCHOR', 'Midheaven public mission & zenith direction'],
    ['NATAL_6H_CAPRICORN_STELLIUM', 'Natal / 6H Execution', 1.0, 'ANCHOR_6H', 'Capricorn', 'ACTIVE_ANCHOR', 'Disciplined daily systems, craft & stamina architecture'],
    ['NATAL_12H_GEMINI_MOON', 'Natal / 12H Lunar', 1.0, 'ANCHOR_12H', 'Gemini 28°17\'', 'ACTIVE_ANCHOR', 'Subconscious synthesis & quiet ideation chamber']
  ].forEach(function (a) { rows.push(a); });

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleZodiacGrid_(sh, 6, 7);
  applyZodiacStatusBadges_(sh.getRange(6, 6, rows.length, 1));
  return 'Built ' + tabName + ' (' + rows.length + ' entries)';
}

function syncZodiacCalculationsMetaAndSignals_(ss) {
  let calc = ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.CALC) || ss.insertSheet(ZODIAC_5TAB_CFG.TABS.CALC);
  calc.clear();
  calc.getRange('A1:D1').setValues([['Metric_Key', 'Live_Value', 'Status_Tag', 'Symbiosis_Source']])
    .setBackground(ZODIAC_5TAB_CFG.PALETTE.HEADER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  calc.setFrozenRows(1);
  calc.getRange('A2:D6').setValues([
    ['ZODIAC_OS_SKILL_XP_TOTAL', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)', '=IF(B2>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Synced with SKILL_TAXONOMY_MATRIX!F3'],
    ['ZODIAC_OS_AVG_SKILL_LEVEL', '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)', '="LVL "&TEXT(B3,"0.00")', 'Synced with SKILL_TREE!C3'],
    ['ZODIAC_OS_RUBRIC_COMPLETION_PCT', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)', '=IF(B4>=75,"HIGH_PROOF","CALIBRATING")', 'Synced with RUBRIC_GENERATOR!E3'],
    ['ZODIAC_OS_ENGINE_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', 'Synced with SCORING_ENGINE!A3'],
    ['ZODIAC_OS_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IF(B6>=70,"PROVEN_IN_ACTION",IF(B6>=45,"BUILDING_PROOF","SEEDING"))', 'Synced with SCORING_ENGINE!F3']
  ]);

  const out = ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.OUT);
  if (out && out.getLastRow() >= 2) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const idxXp = keys.indexOf('ZODIAC_OS_SKILL_XP');
    if (idxXp !== -1) {
      const r = idxXp + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)').setNumberFormat('#,##0');
      out.getRange(r, 6).setFormula('=IFERROR(MIN(100,ROUND(E' + r + '/45,1)),0)').setNumberFormat('0.0');
      out.getRange(r, 7).setFormula('=IF(E' + r + '>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")');
      out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
    const idxProof = keys.indexOf('ZODIAC_OS_PROOF_SCORE');
    if (idxProof !== -1) {
      const r = idxProof + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)').setNumberFormat('0.0');
      out.getRange(r, 6).setFormula('=E' + r).setNumberFormat('0.0');
      out.getRange(r, 7).setFormula('=IF(E' + r + '>=70,"PROVEN_IN_ACTION",IF(E' + r + '>=45,"BUILDING_PROOF","SEEDING"))');
      out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
  }

  const meta = ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const nowMin = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC';
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const upd = {
      'Last_Synced': nowMin,
      'Schema_Version': ZODIAC_5TAB_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · 5-Tab Symbiosis])',
      'Law_9_Compliance': 'COMPLIANT_10_TABS (v3.3.0 5-Tab Symbiotic Engine)'
    };
    Object.keys(upd).forEach(function (k) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(upd[k]);
    });
  }
  return 'Locked CALCULATIONS, MODULE_META (v3.3.0) & SIGNALS_OUT (ZODIAC_OS_SKILL_XP / ZODIAC_OS_PROOF_SCORE)';
}

function auditZodiac5TabSymbiosis_(ss) {
  const tabNames = [ZODIAC_5TAB_CFG.TABS.TREE, ZODIAC_5TAB_CFG.TABS.TAX, ZODIAC_5TAB_CFG.TABS.RUB, ZODIAC_5TAB_CFG.TABS.LEX, ZODIAC_5TAB_CFG.TABS.ENG];
  const errorTokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const formulaErrors = [];
  tabNames.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) { formulaErrors.push({ tab: name, error: 'MISSING_TAB' }); return; }
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let e = 0; e < errorTokens.length; e++) {
          if (txt.indexOf(errorTokens[e]) !== -1) {
            formulaErrors.push({ tab: name, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
            break;
          }
        }
      }
    }
  });
  const taxXp = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.TAX).getRange('F3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.RUB).getRange('I3').getValue() || 0);
  const engProof = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZODIAC_5TAB_CFG.TABS.LEX).getRange('D3').getValue() || 0);
  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);
  return {
    allClean: (formulaErrors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossAll5Tabs: { taxonomyF3: taxXp, skillTreeD3: treeXp, scoringEngineE3: engXp, lexiconB3: lexXp, rubricGeneratorI3: rubXp },
    proofScoreParityLocked: proofParity,
    proofScoreAcrossTabs: { scoringEngineF3: engProof, skillTreeF3: treeProof, lexiconD3: lexProof },
    formulaErrors: formulaErrors
  };
}

function styleZodiacGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : ZODIAC_5TAB_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols).setBorder(true, true, true, true, true, true, ZODIAC_5TAB_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function applyZodiacTreeFormatting_(sh, startRow, numRows) {
  const bloomRange = sh.getRange(startRow, 7, numRows, 6);
  const statusRange = sh.getRange(startRow, 14, numRows, 1);
  const rules = [
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=G' + startRow + '=TRUE').setBackground(ZODIAC_5TAB_CFG.PALETTE.GREEN_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([bloomRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=G' + startRow + '=FALSE').setBackground(ZODIAC_5TAB_CFG.PALETTE.SLATE_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SLATE_FG).setRanges([bloomRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('SOVEREIGN_MASTER').setBackground(ZODIAC_5TAB_CFG.PALETTE.AMBER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.AMBER_FG).setBold(true).setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ADEPT').setBackground(ZODIAC_5TAB_CFG.PALETTE.GREEN_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('PRACTITIONER').setBackground(ZODIAC_5TAB_CFG.PALETTE.BLUE_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.BLUE_FG).setBold(true).setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('NOVICE').setBackground(ZODIAC_5TAB_CFG.PALETTE.SLATE_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.SLATE_FG).setBold(true).setRanges([statusRange]).build()
  ];
  sh.setConditionalFormatRules(rules);
}

function applyZodiacStatusBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['VERIFIED', 'GATE_MET', 'COHERENCE_BOOST', 'CELESTIAL_SOVEREIGN', 'CELESTIAL_FLOW', 'MASTERED', 'PROVEN_IN_ACTION', 'TRINE_SURGE', 'PASSIVE_XP_ACTIVE', 'ACTIVE_ANCHOR', 'ADEPT'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZODIAC_5TAB_CFG.PALETTE.GREEN_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([range]).build());
  });
  ['PENDING', 'ALIGNED', 'CONTROLLED', 'SYNTHESIZING', 'STEADY', 'ACTIVE_WEATHER', 'PROGRESSING', 'NEUTRAL', 'TRANSIT_ALIGNED', 'BUILDING_PROOF', 'PRACTITIONER', 'GATE_SPEC', 'AT_CEILING', 'NEUTRAL_TRANSIT', 'NEW_MOON_RESET'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZODIAC_5TAB_CFG.PALETTE.AMBER_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.AMBER_FG).setBold(true).setRanges([range]).build());
  });
  ['OVER_WIP', 'STRAINED', 'FRICTION_DRAG', 'SEEDING', 'CALIBRATING', 'BUILDING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZODIAC_5TAB_CFG.PALETTE.RED_BG).setFontColor(ZODIAC_5TAB_CFG.PALETTE.RED_FG).setBold(true).setRanges([range]).build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveZodiacOSWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZODIAC_5TAB_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < ZODIAC_5TAB_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles('title = "' + ZODIAC_5TAB_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false');
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
