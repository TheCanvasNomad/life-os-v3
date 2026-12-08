/**
 * ============================================================================
 * LIFE OS v3.3.1 — ZODIAC_OS FIXED NATAL / CELESTIAL-MATH VS. TRANSIT ENGINE
 * File: scripts/gas/upgrade_zodiac_os_5tab_fixed_natal.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS schema:
 *  - Separates all 8 skills & 12 rubrics into 3 explicit Regime Types:
 *      1. FIXED_NATAL_MATH (Blue)    — Invariant natal/angle/house & celestial math
 *      2. DYNAMIC_TRANSIT (Amber)    — Time-varying sky transits & HD gate weather
 *      3. EARNED_EXECUTION (Emerald) — WIP <= 2 discipline, somatic calm & Law 9 proof
 *  - Bound strictly to real live SIGNALS_OUT & CONTEXT_IN keys (zero static duplicates)
 *  - Zero circular references (ZOD_SKL_08 & ZOD_RUB_12 bound to RUBRIC_MASTER_SCORE)
 *  - STRICT_ZERO_PII enforced (birth timestamp/coords stay encapsulated in CONFIG_HUB)
 *  - Law 8 compliant: zero merged cells, COUNTIF(?*) active counting, live =NOW()
 *  - Preserves SIGNALS_OUT rows 2–20 & updates ZODIAC_OS_SKILL_XP / ZODIAC_OS_PROOF_SCORE
 *    in place so Feed_Hub!SIGNAL_BUS stays 100% FRESH.
 * ============================================================================
 */

const ZOD_FIXED_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.3.1',
  TABS: {
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    META: 'MODULE_META'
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
      regime: 'FIXED_NATAL_MATH',
      cat: 'Fixed Natal / Solar & Angles',
      name: 'Fixed Natal Chart & Angle Architecture',
      drivers: 'ZODIAC_ALIGNMENT · Fixed Houses & Angles (CONFIG_HUB)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
      targetVal: 75,
      seedXp: 160,
      volExpr: '(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,70))*3.5)',
      qualExpr: 220,
      bloom: 'Understanding',
      tierMult: 1.2,
      baseXp: 55,
      criterion: 'Anchor daily priorities to fixed natal/angle geometry rather than chasing ephemeral transit noise',
      verifyExpr: 'VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=70',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75,"Fixed Natal Anchor Locked (>=75)","Refine 10H Solar Execution >= 75 (cur: "&ROUND(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),1)&")")'
    },
    {
      id: 'ZOD_SKL_02',
      regime: 'FIXED_NATAL_MATH',
      cat: 'Fixed Natal / House Mechanics',
      name: 'Fixed House & Stellium Craft Mechanics',
      drivers: 'DAILY_ENERGY · Invariant 6H House Cusps & Structural Craft',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 75,
      seedXp: 150,
      volExpr: '(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*3.6)',
      qualExpr: 200,
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 60,
      criterion: 'Turn fixed structural 6H house mechanics into steady craft & repeatable routines (DAILY_ENERGY >= 75)',
      verifyExpr: 'VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=75,"Fixed 6H House Craft Strong ("&ROUND(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Raise DAILY_ENERGY >= 75")'
    },
    {
      id: 'ZOD_SKL_03',
      regime: 'FIXED_NATAL_MATH',
      cat: 'Celestial Math & Correspondences',
      name: 'Celestial Math, Orbital & Hermetic Synthesis',
      drivers: 'NUM_ALIGNMENT_INDEX + OCEAN_OPENNESS · Deterministic Ephemeris Math',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 70,
      seedXp: 140,
      volExpr: '(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65))*3.8)',
      qualExpr: 180,
      bloom: 'Analyzing',
      tierMult: 1.8,
      baseXp: 60,
      criterion: 'Separate deterministic celestial/ephemeris math from interpretive symbolism in synthesis notes',
      verifyExpr: 'VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70,"Celestial Math & Synthesis Aligned ("&ROUND(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Raise NUM_ALIGNMENT_INDEX >= 70")'
    },
    {
      id: 'ZOD_SKL_04',
      regime: 'DYNAMIC_TRANSIT',
      cat: 'Dynamic Sky / Transit Radar',
      name: 'Transit Radar & Aspect Timing',
      drivers: 'SOLAR_MOMENTUM + Live Ephemeris Aspects',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
      targetVal: 75,
      seedXp: 110,
      volExpr: '(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))*3.2)',
      qualExpr: 150,
      bloom: 'Evaluating',
      tierMult: 2.2,
      baseXp: 65,
      criterion: 'Read moving transits against your fixed natal baseline without mistaking sky weather for earned skill',
      verifyExpr: 'VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=70',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75,"Transit Window Tracked ("&ROUND(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),1)&")","Check SOLAR_MOMENTUM & active aspects")'
    },
    {
      id: 'ZOD_SKL_05',
      regime: 'DYNAMIC_TRANSIT',
      cat: 'Dynamic Sky / HD Gate Weather',
      name: 'HD Gate, Line & Channel Weather Calibration',
      drivers: 'HD_STRATEGY_COHERENCE + TRANSIT_HD_SPLIT_BRIDGE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 70,
      seedXp: 110,
      volExpr: '(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*3.4)',
      qualExpr: 140,
      bloom: 'Analyzing',
      tierMult: 1.8,
      baseXp: 60,
      criterion: 'Filter moving gate/line & conditioning weather through fixed natal self-awareness',
      verifyExpr: 'VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70,"HD Weather Grounded ("&ROUND(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Calibrate HD_STRATEGY_COHERENCE >= 70")'
    },
    {
      id: 'ZOD_SKL_06',
      regime: 'EARNED_EXECUTION',
      cat: 'Earned Execution / WIP & Load',
      name: '12H Ideation Capture & WIP Ceiling Control',
      drivers: 'ZODIAC_WIP_COUNT (<= 2) + ZODIAC_WIP_STATUS + LUNAR_REGULATION',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)',
      targetVal: 70,
      seedXp: 120,
      volExpr: '(VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))*2.5)+(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50))*1.5)',
      qualExpr: 170,
      bloom: 'Evaluating',
      tierMult: 2.2,
      baseXp: 65,
      criterion: 'Keep active WIP within OPS_GOVERNOR ceiling (<= 2) regardless of whether transit momentum is high or low',
      verifyExpr: 'VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,99))<=2',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,99))<=2,"WIP Ceiling Honored ("&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2) · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),1),"PRIORITY FIX: Enforce WIP <= 2 ceiling")'
    },
    {
      id: 'ZOD_SKL_07',
      regime: 'EARNED_EXECUTION',
      cat: 'Earned Execution / Somatic Shield',
      name: 'Somatic Boundary & Stress Regulation',
      drivers: '100 - ACUTE_STRESS + DAILY_MOOD (1H Cancer Shield)',
      liveExpr: 'IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),60)',
      targetVal: 65,
      seedXp: 115,
      volExpr: '(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40)))*3.8)',
      qualExpr: 160,
      bloom: 'Applying',
      tierMult: 1.5,
      baseXp: 55,
      criterion: 'Protect somatic energy & sleep/recovery windows during intense transits (ACUTE_STRESS <= 35 / Calm >= 65)',
      verifyExpr: 'MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100)))>=65',
      bottleneckExpr: 'IF(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40)))>=65,"1H Somatic Shield Intact","PRIORITY FIX: Lower ACUTE_STRESS <= 35 (Calm: "&ROUND(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),1)&")")'
    },
    {
      id: 'ZOD_SKL_08',
      regime: 'EARNED_EXECUTION',
      cat: 'Earned Execution / Law 9 Proof',
      name: 'Zero-Drift Telemetry & Cross-Pillar Proof',
      drivers: 'RUBRIC_MASTER_SCORE + ZODIAC_ALIGNMENT (Acyclic Law 9 Proof)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 65,
      seedXp: 135,
      volExpr: '(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,72))*2.0)+(VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))*2.0)',
      qualExpr: 190,
      bloom: 'Creating',
      tierMult: 3.0,
      baseXp: 75,
      criterion: 'Maintain zero-PII signal accuracy & verifiable cross-pillar proof (RUBRIC_MASTER_SCORE >= 60)',
      verifyExpr: 'VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=60',
      bottleneckExpr: 'IF(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65,"Cross-Pillar Proof Coherent ("&ROUND(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),1)&")","Raise RUBRIC_MASTER_SCORE >= 65")'
    }
  ],
  RUBRICS: [
    { id: 'ZOD_RUB_01', regime: 'FIXED_NATAL_MATH', skill: 'Fixed Natal Chart & Angle Architecture', crit: 'Fixed natal/angle solar alignment >= 70 (invariant baseline)', bloom: 'Understanding', mult: 1.2, liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Idx >= 70', condExpr: 'VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=70' },
    { id: 'ZOD_RUB_02', regime: 'FIXED_NATAL_MATH', skill: 'Fixed Natal Chart & Angle Architecture', crit: 'Solar alignment >= 75 with zero unanchored drift', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Idx >= 75', condExpr: 'VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=75' },
    { id: 'ZOD_RUB_03', regime: 'FIXED_NATAL_MATH', skill: 'Fixed House & Stellium Craft Mechanics', crit: 'DAILY_ENERGY >= 75 for repeatable 6H structural craft', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Energy >= 75', condExpr: 'VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=75' },
    { id: 'ZOD_RUB_04', regime: 'FIXED_NATAL_MATH', skill: 'Celestial Math, Orbital & Hermetic Synthesis', crit: 'Numerology & archetypal correspondence >= 65 (NUM_ALIGNMENT_INDEX)', bloom: 'Analyzing', mult: 1.8, liveExpr: 'IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Num >= 65', condExpr: 'VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65' },
    { id: 'ZOD_RUB_05', regime: 'FIXED_NATAL_MATH', skill: 'Celestial Math, Orbital & Hermetic Synthesis', crit: 'Intellectual synthesis openness >= 70 separating math from symbolism', bloom: 'Evaluating', mult: 2.2, liveExpr: 'IFERROR(VALUE(XLOOKUP("OCEAN_OPENNESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Open >= 70', condExpr: 'VALUE(XLOOKUP("OCEAN_OPENNESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=70' },
    { id: 'ZOD_RUB_06', regime: 'DYNAMIC_TRANSIT', skill: 'Transit Radar & Aspect Timing', crit: 'Live SOLAR_MOMENTUM tracked & active (>= 70)', bloom: 'Analyzing', mult: 1.8, liveExpr: 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Mom >= 70', condExpr: 'VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=70' },
    { id: 'ZOD_RUB_07', regime: 'DYNAMIC_TRANSIT', skill: 'Transit Radar & Aspect Timing', crit: 'Convert TRINE_SURGE transit window (SOLAR_MOMENTUM >= 85) into output', bloom: 'Creating', mult: 3.0, liveExpr: 'IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Mom >= 85', condExpr: 'VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=85' },
    { id: 'ZOD_RUB_08', regime: 'DYNAMIC_TRANSIT', skill: 'HD Gate, Line & Channel Weather Calibration', crit: 'HD Strategy Coherence >= 65 alongside Transit HD Split Bridge', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'HD >= 65', condExpr: 'VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=65' },
    { id: 'ZOD_RUB_09', regime: 'EARNED_EXECUTION', skill: '12H Ideation Capture & WIP Ceiling Control', crit: 'OPS_GOVERNOR WIP ceiling honored (ZODIAC_WIP_COUNT <= 2)', bloom: 'Evaluating', mult: 2.2, liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)', target: 'WIP <= 2', condExpr: 'VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,99))<=2' },
    { id: 'ZOD_RUB_10', regime: 'EARNED_EXECUTION', skill: '12H Ideation Capture & WIP Ceiling Control', crit: 'Maintain 12H Lunar Regulation >= 50 across lunar phase reset', bloom: 'Creating', mult: 3.0, liveExpr: 'IFERROR(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', target: 'Lunar >= 50', condExpr: 'VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0))>=50' },
    { id: 'ZOD_RUB_11', regime: 'EARNED_EXECUTION', skill: 'Somatic Boundary & Stress Regulation', crit: 'Somatic calm buffer >= 65 (ACUTE_STRESS <= 35)', bloom: 'Applying', mult: 1.5, liveExpr: 'IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100))),0)', target: 'Calm >= 65', condExpr: 'MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100)))>=65' },
    { id: 'ZOD_RUB_12', regime: 'EARNED_EXECUTION', skill: 'Zero-Drift Telemetry & Cross-Pillar Proof', crit: 'Ecosystem RUBRIC_MASTER_SCORE >= 60 with clean zero-PII signals', bloom: 'Creating', mult: 3.0, liveExpr: 'IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)', target: 'Rubric >= 60', condExpr: 'VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0))>=60' }
  ]
};

function upgradeZodiacOS5TabsFixedNatal() {
  const ss = resolveZodFixedWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const taxLog = buildFixedNatalTaxonomy_(ss);
  const rubLog = buildFixedNatalRubricGenerator_(ss);
  const treeLog = buildFixedNatalSkillTree_(ss);
  const engLog = buildFixedNatalScoringEngine_(ss);
  const lexLog = buildFixedNatalLexicon_(ss);
  const calcLog = syncFixedNatalCalcAndSignals_(ss, nowStr);
  const metaLog = syncFixedNatalModuleMeta_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditFixedNatal5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_5_TABS_FIXED_NATAL_SYMBIOSIS_LOCKED' : 'ZODIAC_OS_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZOD_FIXED_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    tabsUpgraded: {
      taxonomy: taxLog,
      rubricGenerator: rubLog,
      skillTree: treeLog,
      scoringEngine: engLog,
      lexicon: lexLog,
      calculationsAndSignals: calcLog,
      moduleMeta: metaLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildFixedNatalTaxonomy_(ss) {
  const tabName = ZOD_FIXED_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:N1').setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🧬 ZODIAC_OS — FIXED NATAL / CELESTIAL-MATH VS. TRANSIT SKILL TAXONOMY (LAW 9 · v' + ZOD_FIXED_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Natal_XP', 'Dynamic_Transit_XP', 'Earned_Execution_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Avg_Skill_XP',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'Zodiac_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=SUMIF(C6:C15,"FIXED_NATAL_MATH",M6:M15)',
    '=SUMIF(C6:C15,"DYNAMIC_TRANSIT",M6:M15)',
    '=SUMIF(C6:C15,"EARNED_EXECUTION",M6:M15)',
    '=SUM(K6:K15)',
    '=SUM(L6:L15)',
    '=SUM(M6:M15)',
    '=IFERROR(ROUND(AVERAGE(M6:M13),0),0)',
    '=COUNTIF(H6:H13,">=0")&"/8"',
    '=IFERROR(INDEX(B6:B13,MATCH(MAX(M6:M13),M6:M13,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    ZOD_FIXED_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:H3').setNumberFormat('#,##0');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Zodiac_Skill_Name', 'Regime_Type', 'Domain_Category',
    'Fixed_Natal_Or_Transit_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Seed_XP', 'Telemetry_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = ZOD_FIXED_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZOD_FIXED_CFG.SKILLS.length;
    const sk = isCore ? ZOD_FIXED_CFG.SKILLS[idx] : null;
    const telExpr = isCore ? ('(' + sk.volExpr + '+' + sk.qualExpr + ')') : '0';

    rows.push([
      isCore ? sk.id : ('ZOD_ADDON_' + (idx - ZOD_FIXED_CFG.SKILLS.length + 1)),
      isCore ? sk.name : '',
      isCore ? sk.regime : 'EARNED_EXECUTION',
      isCore ? sk.cat : 'Custom / Add-On',
      isCore ? sk.drivers : 'Manual / Rubric',
      isCore ? ('=' + sk.liveExpr) : '',
      isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      isCore ? sk.seedXp : 0,
      isCore ? ('=IFERROR(ROUND(' + telExpr + ',0),0)') : 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
      '=IF(B' + r + '="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
    ]);
  }

  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  sh.getRange(6, 6, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 9, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 14, rows.length, 1).setNumberFormat('0.0%');

  styleZodFixedGrid_(sh, 6, 14);
  applyZodFixedRegimeBadges_(sh.getRange(6, 3, rows.length, 1));
  applyZodFixedDeltaBadges_(sh.getRange(6, 8, rows.length, 1));
  setColWidthsFixed_(sh, { 1: 115, 2: 280, 3: 165, 4: 205, 5: 255, 6: 90, 7: 85, 8: 110, 9: 80, 10: 105, 11: 95, 12: 110, 13: 120, 14: 105 });
  return 'Built Fixed-Natal + Transit + Earned Taxonomy (' + rows.length + ' rows)';
}

function buildFixedNatalRubricGenerator_(ss) {
  const tabName = ZOD_FIXED_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:K1').setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📐 ZODIAC_OS — FIXED NATAL, CELESTIAL-MATH & TRANSIT PROOF RUBRIC (LAW 9 · v' + ZOD_FIXED_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult',
    'Zodiac_Skill_XP', 'Combined_Zodiac_Pts', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B50,"?*")',
    '=COUNTIF(I6:I50,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"CELESTIAL_SOVEREIGN",IF(E3>=45,"NATAL_TRANSIT_ALIGNED","CALIBRATING"))',
    50,
    3.0,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0"%"');
  sh.getRange('H3').setNumberFormat('0.00');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_Verification_Basis'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = ZOD_FIXED_CFG.RUBRICS.map(function (c, idx) {
    const r = idx + 6;
    const ctxFormula = (c.regime === 'FIXED_NATAL_MATH')
      ? 1.05
      : '=IFERROR(IF(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))>=85,1.10,1.00),1.00)';
    return [
      c.id, c.skill, c.crit, c.bloom,
      '=' + c.liveExpr, c.target, c.mult, ctxFormula,
      '=IFERROR(IF(' + c.condExpr + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + c.regime + '] ' + c.bloom + ' (' + c.mult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  sh.getRange(6, 9, rows.length, 1).setHorizontalAlignment('center');

  styleZodFixedGrid_(sh, 6, 11);
  applyZodFixedStatusBadges_(sh.getRange(6, 9, rows.length, 1));
  applyZodFixedStatusBadges_(sh.getRange('F3'));
  setColWidthsFixed_(sh, { 1: 115, 2: 270, 3: 345, 4: 135, 5: 105, 6: 105, 7: 95, 8: 110, 9: 115, 10: 105, 11: 295 });
  return 'Built 12-criterion ' + tabName;
}

function buildFixedNatalSkillTree_(ss) {
  const tabName = ZOD_FIXED_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:O1').setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🌳 ZODIAC_OS — FIXED NATAL, CELESTIAL-MATH & TRANSIT SKILL TREE (LAW 9 · v' + ZOD_FIXED_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:O2').setValues([[
    'Active_Zodiac_Skills', 'Top_Mastery_Skill', 'Mean_Skill_Level', 'Total_Zodiac_XP',
    'Gauntlets_Cleared', 'Zodiac_Proof_Score', 'Fixed_Natal_XP', 'Dynamic_Transit_XP',
    'Earned_Execution_XP', 'Solar_Momentum', 'Active_WIP', 'Somatic_Calm',
    'Rubric_Proof_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=IFERROR(INDEX(B6:B13,MATCH(MAX(D6:D13),D6:D13,0)),"N/A")',
    '=IFERROR(ROUND(AVERAGE(C6:C13),2),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D15))',
    '=SUMPRODUCT(--(G6:L13=TRUE))&"/"&(COUNTIF(B6:B13,"?*")*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)',
    '=IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,0)),0)',
    '=IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    ZOD_FIXED_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3:I3').setNumberFormat('#,##0');
  sh.getRange('J3').setNumberFormat('0.0');
  sh.getRange('K3').setNumberFormat('#,##0');
  sh.getRange('L3:M3').setNumberFormat('0.0');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'Skill_Category', 'Zodiac_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP',
    'Level_Progress_Bar', 'Remembering', 'Understanding', 'Applying', 'Analyzing',
    'Evaluating', 'Creating', 'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  const totalSlots = ZOD_FIXED_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZOD_FIXED_CFG.SKILLS.length;
    const sk = isCore ? ZOD_FIXED_CFG.SKILLS[idx] : null;
    const bottleneckCell = isCore
      ? ('=' + sk.bottleneckExpr)
      : '=IF(B' + r + '="","Add custom skill in SKILL_TAXONOMY_MATRIX","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? sk.cat : 'Custom / Add-On',
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$15,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];

    for (let b = 0; b < 6; b++) {
      rowArr.push(
        '=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED")>0))'
      );
    }

    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(bottleneckCell);
    rows.push(rowArr);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  sh.getRange(6, 3, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(6, 7, rows.length, 8).setHorizontalAlignment('center');

  styleZodFixedGrid_(sh, 6, 15);
  applyZodFixedTreeFormatting_(sh, 6, rows.length);
  setColWidthsFixed_(sh, {
    1: 205, 2: 280, 3: 75, 4: 105, 5: 100, 6: 145,
    7: 105, 8: 110, 9: 95, 10: 95, 11: 95, 12: 95,
    13: 90, 14: 145, 15: 350
  });
  return 'Built Fixed-Natal + Transit Skill Tree (' + rows.length + ' rows)';
}

function buildFixedNatalScoringEngine_(ss) {
  const tabName = ZOD_FIXED_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  sh.getRange('A1:I1').setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('⚖️ ZODIAC_OS — FIXED NATAL / CELESTIAL-MATH & TRANSIT SCORING ENGINE (LAW 9 · v' + ZOD_FIXED_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Solar_Momentum_Ref', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,SUM(F6:F11)+E14)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"CELESTIAL_FLOW",IF(A3>=45,"PROGRESSING","BUILDING")))',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C13)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
    ZOD_FIXED_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3:G3').setNumberFormat('0.0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Zodiac_Scoring_Component', 'Weight_Pct', 'Raw_Metric_Reading',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100', 'Component_Status',
    'Fixed_Natal_Vs_Transit_Rule'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    ['ZOD_CMP_01', 'Fixed Natal & Solar Baseline', 0.25, '=IFERROR(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,""),"")', '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Fixed birth-moment & solar baseline via ZODIAC_ALIGNMENT (25% weight)'],
    ['ZOD_CMP_02', 'Earned WIP Ceiling & Lunar Discipline (<= 2)', 0.15, '=IFERROR("WIP "&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2 · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)),1),"")', '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"CONTROLLED","OVER_WIP"))', 'Mean of earned WIP ceiling compliance & 12H Lunar Regulation (15% weight)'],
    ['ZOD_CMP_03', 'Celestial Math & Hermetic Synthesis', 0.15, '=IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"SYNTHESIZING","SEEDING"))', 'NUM_ALIGNMENT_INDEX celestial math & synthesis coherence (15% weight)'],
    ['ZOD_CMP_04', 'Somatic Shield & Craft Stamina', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))))/2,1),60)', '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"STEADY","STRAINED"))', 'Mean of DAILY_ENERGY & Somatic Calm (100 - ACUTE_STRESS) (15% weight)'],
    ['ZOD_CMP_05', 'Dynamic Transit & HD Weather', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))+VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)))/2,1),80)', '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 80, '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"ACTIVE_WEATHER","SHIFTING"))', 'Dynamic SOLAR_MOMENTUM & HD_STRATEGY_COHERENCE weather (15% weight)'],
    ['ZOD_CMP_06', 'Skill Tree & Rubric Mastery Index', 0.15, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C13)*20)*0.5),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 80, '=IF(E11>=G11,"GATE_MET",IF(E11>=50,"PROGRESSING","SEEDING"))', '50% Verified Rubric % + 50% Skill Tree Level index (15% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C11').setNumberFormat('0.0%');
  sh.getRange('E6:G11').setNumberFormat('0.0');
  sh.getRange('D8:D11').setNumberFormat('0.0');

  sh.getRange('A13:I13').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric', 'Pts_Adjustment',
    'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(13, 24);

  sh.getRange('A14:I14').setValues([[
    'ZOD_MOD_01',
    'Earned Discipline Vs. Transit Spike Guard',
    '+/-5.0 PTS',
    '=ROUND((E7+E9)/2,1)',
    '=IF(D14>=75,5,IF(D14<50,-5,0))',
    '=ROUND(SUM(F6:F11)+E14,2)',
    '75+ / <50',
    '=IF(E14>0,"COHERENCE_BOOST",IF(E14<0,"FRICTION_DRAG","NEUTRAL"))',
    'Rewards earned WIP & somatic control rather than ungrounded transit spikes'
  ]]).setFontWeight('bold').setBackground(ZOD_FIXED_CFG.PALETTE.KPI_BG);
  sh.setRowHeight(14, 26);
  sh.getRange('D14:F14').setNumberFormat('0.0');

  styleZodFixedGrid_(sh, 6, 9);
  applyZodFixedStatusBadges_(sh.getRange('D3'));
  applyZodFixedStatusBadges_(sh.getRange('H6:H14'));
  setColWidthsFixed_(sh, { 1: 120, 2: 280, 3: 115, 4: 225, 5: 125, 6: 125, 7: 120, 8: 170, 9: 360 });
  return 'Built 6-component ' + tabName + ' (100.0% + coherence guard)';
}

function buildFixedNatalLexicon_(ss) {
  const tabName = ZOD_FIXED_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:G1').setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📖 ZODIAC_OS — FIXED NATAL, CELESTIAL-MATH & TRANSIT LEXICON (LAW 9 · v' + ZOD_FIXED_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Zodiac_XP', 'Verified_Rubric_XP', 'Zodiac_Proof_Score',
    'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A100,"?*")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    ZOD_FIXED_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Category_&_Regime', 'Point_Or_Mult_Total', 'Unit_Type',
    'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Definition_&_Point_Basis'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];

  ZOD_FIXED_CFG.SKILLS.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      'Zodiac_OS / ' + sk.regime,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$15,0),0)',
      'PASSIVE_ZOD_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$C$6:$C$15,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$M$6:$M$15,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$N$6:$N$15,"NOVICE"),"NOVICE")',
      sk.criterion
    ]);
  });

  const zKeys = [
    ['ZODIAC_ALIGNMENT', 'FIXED_NATAL_MATH / Solar', 'SCORE_0_100', 'F', 'E', 'Composite fixed natal & transit alignment baseline'],
    ['SOLAR_MOMENTUM', 'DYNAMIC_TRANSIT / Radar', 'SCORE_0_100', 'F', 'E', 'Moving ephemeris solar transit momentum (0–100)'],
    ['LUNAR_REGULATION', 'EARNED_EXECUTION / Lunar', 'SCORE_0_100', 'F', 'E', '12H lunar phase & emotional regulation rhythm'],
    ['ZODIAC_WIP_COUNT', 'EARNED_EXECUTION / WIP', 'WIP_CEILING_2', 'E', 'G', 'OPS_GOVERNOR active initiatives count (ceiling <= 2)'],
    ['ZODIAC_OS_SKILL_XP', 'LAW_9_XP / Total', 'TOTAL_ZOD_XP', 'E', 'F', 'Combined passive XP across all 8 Zodiac_OS skills'],
    ['ZODIAC_OS_PROOF_SCORE', 'LAW_9_PROOF / Composite', 'SCORE_0_100', 'E', 'F', 'Composite empirical proof score from SCORING_ENGINE']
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

  const blooms = [
    ['BLOOM_1_REMEMBERING', 1.0, 25, 'Baseline recall gate (1.0x mult; 25 XP gate)'],
    ['BLOOM_2_UNDERSTANDING', 1.2, 100, 'Comprehension & correspondence gate (1.2x mult; 100 XP gate)'],
    ['BLOOM_3_APPLYING', 1.5, 400, 'Applied execution gate (1.5x mult; 400 XP gate)'],
    ['BLOOM_4_ANALYZING', 1.8, 900, 'Aspect & pattern analysis gate (1.8x mult; 900 XP gate)'],
    ['BLOOM_5_EVALUATING', 2.2, 1600, 'Regime & coherence evaluation gate (2.2x mult; 1,600 XP gate)'],
    ['BLOOM_6_CREATING', 3.0, 2500, 'Sovereign mastery & synthesis gate (3.0x mult; 2,500 XP gate)']
  ];
  blooms.forEach(function (bl) {
    rows.push([bl[0], 'BLOOM_GATE / Tier', bl[1], 'XP_MULT (' + bl[2] + ' XP)', bl[2], 'GATE_SPEC', bl[3]]);
  });

  // Zero-PII anchors: birth timestamp & coordinates stay strictly encapsulated in CONFIG_HUB
  const anchors = [
    ['FIXED_BIRTH_MOMENT_ANCHOR', 'FIXED_NATAL_MATH / Birth Epoch', 1.0, 'INVARIANT_EPOCH', 'Encapsulated in CONFIG_HUB (Zero-PII)', 'FIXED_ANCHOR', 'Invariant birth timestamp & coordinates governing natal angles/cusps (never exported)'],
    ['CELESTIAL_EPHEMERIS_MATH', 'FIXED_NATAL_MATH / Orbital Math', 1.0, 'DETERMINISTIC_LAW', 'Orbital / House Math', 'FIXED_ANCHOR', 'Deterministic celestial & house geometry separate from daily transit drift'],
    ['DYNAMIC_SKY_TRANSITS', 'DYNAMIC_TRANSIT / Ephemeris', 1.0, 'TIME_VARYING', 'Live Sky Transits', 'DYNAMIC_WEATHER', 'Moving planetary transits & HD gate/line weather']
  ];
  anchors.forEach(function (a) { rows.push(a); });

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleZodFixedGrid_(sh, 6, 7);
  applyZodFixedStatusBadges_(sh.getRange(6, 6, rows.length, 1));
  setColWidthsFixed_(sh, { 1: 280, 2: 225, 3: 130, 4: 155, 5: 235, 6: 165, 7: 365 });
  return 'Built ' + tabName + ' (' + rows.length + ' entries)';
}

function syncFixedNatalCalcAndSignals_(ss, nowStr) {
  let calc = ss.getSheetByName(ZOD_FIXED_CFG.TABS.CALC) || ss.insertSheet(ZOD_FIXED_CFG.TABS.CALC);
  calc.clear();
  calc.setHiddenGridlines(true);

  calc.getRange('A1:D1').setValues([[
    'Metric_Key', 'Live_Value', 'Status_Tag', 'Symbiosis_Source'
  ]]).setBackground(ZOD_FIXED_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const calcRows = [
    ['ZODIAC_FIXED_NATAL_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)', 'FIXED_NATAL_MATH', 'Synced with SKILL_TAXONOMY_MATRIX!B3'],
    ['ZODIAC_DYNAMIC_TRANSIT_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)', 'DYNAMIC_TRANSIT', 'Synced with SKILL_TAXONOMY_MATRIX!C3'],
    ['ZODIAC_EARNED_EXECUTION_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)', 'EARNED_EXECUTION', 'Synced with SKILL_TAXONOMY_MATRIX!D3'],
    ['ZODIAC_OS_SKILL_XP_TOTAL', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IF(B5>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Synced with SKILL_TAXONOMY_MATRIX!G3'],
    ['ZODIAC_OS_AVG_SKILL_LEVEL', '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)', '="LVL "&TEXT(B6,"0.00")', 'Synced with SKILL_TREE!C3'],
    ['ZODIAC_OS_RUBRIC_COMPLETION_PCT', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)', '=IF(B7>=75,"HIGH_PROOF","CALIBRATING")', 'Synced with RUBRIC_GENERATOR!E3'],
    ['ZODIAC_OS_ENGINE_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', 'Synced with SCORING_ENGINE!A3'],
    ['ZODIAC_OS_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IF(B9>=70,"PROVEN_IN_ACTION",IF(B9>=45,"BUILDING_PROOF","SEEDING"))', 'Synced with SCORING_ENGINE!F3']
  ];
  calc.getRange(2, 1, calcRows.length, 4).setValues(calcRows);
  calc.getRange('B2:B5').setNumberFormat('#,##0');
  calc.getRange('B6').setNumberFormat('0.00');
  calc.getRange('B7:B9').setNumberFormat('0.0');

  const out = ss.getSheetByName(ZOD_FIXED_CFG.TABS.OUT);
  if (out && out.getLastRow() >= 2) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const idxXp = keys.indexOf('ZODIAC_OS_SKILL_XP');
    if (idxXp !== -1) {
      const r = idxXp + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)');
      out.getRange(r, 6).setFormula('=IFERROR(MIN(100,ROUND(E' + r + '/45,1)),0)');
      out.getRange(r, 7).setFormula('=IF(E' + r + '>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")');
      out.getRange(r, 8).setFormula('=NOW()');
    }
    const idxProof = keys.indexOf('ZODIAC_OS_PROOF_SCORE');
    if (idxProof !== -1) {
      const r = idxProof + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
      out.getRange(r, 6).setFormula('=E' + r);
      out.getRange(r, 7).setFormula('=IF(E' + r + '>=70,"PROVEN_IN_ACTION",IF(E' + r + '>=45,"BUILDING_PROOF","SEEDING"))');
      out.getRange(r, 8).setFormula('=NOW()');
    }
  }

  return 'Locked 8-metric CALCULATIONS & preserved SIGNALS_OUT rows 2–20 (updated ZODIAC_OS_SKILL_XP & ZODIAC_OS_PROOF_SCORE)';
}

function syncFixedNatalModuleMeta_(ss, nowStr) {
  const meta = ss.getSheetByName(ZOD_FIXED_CFG.TABS.META);
  if (!meta) return 'MODULE_META not found (skipped)';
  const lr = meta.getLastRow();
  if (lr >= 2) {
    const keys = meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, val) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(val);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_FIXED_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · Fixed Natal vs. Transit])');
    setMeta('Law_9_Compliance', 'VERIFIED_3_REGIME_5TAB_SYMBIOSIS');
  }
  return 'Updated MODULE_META to v' + ZOD_FIXED_CFG.SCHEMA_VERSION;
}

function auditFixedNatal5TabSymbiosis_(ss) {
  const tabNames = [
    ZOD_FIXED_CFG.TABS.TREE,
    ZOD_FIXED_CFG.TABS.TAX,
    ZOD_FIXED_CFG.TABS.RUB,
    ZOD_FIXED_CFG.TABS.LEX,
    ZOD_FIXED_CFG.TABS.ENG,
    ZOD_FIXED_CFG.TABS.CALC
  ];
  const errorTokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const formulaErrors = [];

  tabNames.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) {
      formulaErrors.push({ tab: name, error: 'MISSING_TAB' });
      return;
    }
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

  const taxSh = ss.getSheetByName(ZOD_FIXED_CFG.TABS.TAX);
  const taxXp = Number(taxSh.getRange('G3').getValue() || 0);
  const fixedXp = Number(taxSh.getRange('B3').getValue() || 0);
  const transitXp = Number(taxSh.getRange('C3').getValue() || 0);
  const earnedXp = Number(taxSh.getRange('D3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.RUB).getRange('I3').getValue() || 0);
  const calcXp = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.CALC).getRange('B5').getValue() || 0);

  const engProof = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.LEX).getRange('D3').getValue() || 0);
  const calcProof = Number(ss.getSheetByName(ZOD_FIXED_CFG.TABS.CALC).getRange('B9').getValue() || 0);

  const regimeSumLocked = (fixedXp + transitXp + earnedXp === taxXp);
  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp && rubXp === calcXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05 && Math.abs(engProof - calcProof) < 0.05);

  return {
    allClean: (formulaErrors.length === 0 && regimeSumLocked && xpParity && proofParity),
    regimeSumLocked: regimeSumLocked,
    regimeBreakdown: {
      fixedNatalXp: fixedXp,
      dynamicTransitXp: transitXp,
      earnedExecutionXp: earnedXp,
      grandTotalXp: taxXp
    },
    xpParityLocked: xpParity,
    xpAcrossTabs: {
      taxonomyG3: taxXp,
      skillTreeD3: treeXp,
      scoringEngineE3: engXp,
      lexiconB3: lexXp,
      rubricGeneratorI3: rubXp,
      calculationsB5: calcXp
    },
    proofScoreParityLocked: proofParity,
    proofScoreAcrossTabs: {
      scoringEngineF3: engProof,
      skillTreeF3: treeProof,
      lexiconD3: lexProof,
      calculationsB9: calcProof
    },
    formulaErrors: formulaErrors
  };
}

function styleZodFixedGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : ZOD_FIXED_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, ZOD_FIXED_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function applyZodFixedRegimeBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('FIXED_NATAL_MATH')
    .setBackground(ZOD_FIXED_CFG.PALETTE.BLUE_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.BLUE_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('DYNAMIC_TRANSIT')
    .setBackground(ZOD_FIXED_CFG.PALETTE.AMBER_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.AMBER_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('EARNED_EXECUTION')
    .setBackground(ZOD_FIXED_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function applyZodFixedDeltaBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThanOrEqualTo(0)
    .setBackground(ZOD_FIXED_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(0)
    .setBackground(ZOD_FIXED_CFG.PALETTE.RED_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.RED_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function applyZodFixedTreeFormatting_(sh, startRow, numRows) {
  const bloomRange = sh.getRange(startRow, 7, numRows, 6);
  const statusRange = sh.getRange(startRow, 14, numRows, 1);
  const rules = [];

  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=TRUE')
    .setBackground(ZOD_FIXED_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([bloomRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=FALSE')
    .setBackground(ZOD_FIXED_CFG.PALETTE.SLATE_BG)
    .setFontColor(ZOD_FIXED_CFG.PALETTE.SLATE_FG)
    .setRanges([bloomRange])
    .build());

  ['SOVEREIGN_MASTER'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.AMBER_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([statusRange])
      .build());
  });
  ['ADEPT'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.GREEN_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([statusRange])
      .build());
  });
  ['PRACTITIONER'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.BLUE_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.BLUE_FG)
      .setBold(true)
      .setRanges([statusRange])
      .build());
  });
  ['NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.SLATE_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.SLATE_FG)
      .setBold(true)
      .setRanges([statusRange])
      .build());
  });

  sh.setConditionalFormatRules(rules);
}

function applyZodFixedStatusBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['VERIFIED', 'GATE_MET', 'COHERENCE_BOOST', 'MASTERED', 'CELESTIAL_FLOW', 'CELESTIAL_SOVEREIGN', 'SOVEREIGN_MASTER', 'ADEPT', 'PASSIVE_XP_ACTIVE', 'PROVEN_IN_ACTION', 'FIXED_ANCHOR', 'AT_CEILING', 'TRINE_SURGE', 'LIVE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.GREEN_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['PENDING', 'PROGRESSING', 'ALIGNED', 'CONTROLLED', 'SYNTHESIZING', 'STEADY', 'ACTIVE_WEATHER', 'NATAL_TRANSIT_ALIGNED', 'DYNAMIC_WEATHER', 'BUILDING_PROOF', 'GATE_SPEC', 'NEUTRAL', 'NEUTRAL_TRANSIT', 'NEW_MOON_RESET'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.AMBER_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['CALIBRATING', 'OVER_WIP', 'STRAINED', 'SHIFTING', 'FRICTION_DRAG', 'SEEDING', 'BUILDING', 'NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_FIXED_CFG.PALETTE.RED_BG)
      .setFontColor(ZOD_FIXED_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function setColWidthsFixed_(sh, widthsMap) {
  Object.keys(widthsMap).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widthsMap[c]);
  });
}

function resolveZodFixedWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_FIXED_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_FIXED_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_FIXED_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
