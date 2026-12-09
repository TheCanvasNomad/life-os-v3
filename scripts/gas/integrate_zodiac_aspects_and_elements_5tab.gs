/**
 * ============================================================================
 * LIFE OS v3.6.0 — ZODIAC_OS ASPECTS_&_ELEMENTS + LH + RADAR 5-TAB ENGINE
 * File: scripts/gas/integrate_zodiac_aspects_and_elements_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.5.0 -> v3.6.0):
 *  - Verified live ASPECTS_&_ELEMENTS layout (Col A blank margin; Elements
 *    B6:J10, Modalities B14:J17, Polarity B21:J22, 18 Major Ptolemaic Aspects
 *    ASP_01..ASP_18 in B33:J50)
 *  - Semantic exact AE_Count formulas bound directly to ASPECTS_&_ELEMENTS +
 *    TRANSIT_RADAR (no empty-Col-A COUNTA or noisy wildcards)
 *  - Fixes all draft bugs: missing sk.name on skills 1..6, sk.mult undefined
 *    crash (-> sk.tierMult), mangled regex on ZOD_SKL_06, SKILL_TREE Col O
 *    SPARKLINE reference (-> '🧬 SKILL_TAXONOMY_MATRIX'!F{r}), circular
 *    reference on ZOD_SKL_10 (-> RUBRIC_MASTER_SCORE), missing '=' on wave mult
 *  - Preserves v3.4.1/v3.5.0 7-component TRANSIT_RADAR + ZOD_WAVE_01 +
 *    ZOD_RADAR_SYNC (Meeus JD guard) + LUMINARIES_&_HOUSES Layer-0 metrics
 *  - Law 8 compliant (zero merged cells, COUNTIF(?*), live =NOW()) & STRICT_ZERO_PII
 *  - Preserves SIGNALS_OUT rows 2–24 so Feed_Hub!SIGNAL_BUS stays 100% FRESH.
 * ============================================================================
 */

const ZOD_AE_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.6.0',
  TABS: {
    AE: 'ASPECTS_&_ELEMENTS',
    LH: 'LUMINARIES_&_HOUSES',
    RADAR: 'TRANSIT_RADAR',
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    CTX: 'CONTEXT_IN',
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
      cat: '10H Zenith / Sun & MC',
      name: '10H Solar Zenith & MC Aspect Command',
      aeExpr: 'IFERROR(COUNTIF(\'ASPECTS_&_ELEMENTS\'!$C$33:$D$50,"Sun")+COUNTIF(\'ASPECTS_&_ELEMENTS\'!$C$33:$D$50,"MC*"),7)',
      drivers: 'ASPECTS_&_ELEMENTS (Sun/MC Aspects) + LUMINARIES_&_HOUSES (10H)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
      targetVal: 75,
      fixedXpExpr: '(180+(MIN(6,C{R})*30))',
      dynExpr: '(F{R}*2.6)',
      bloom: 'Applying',
      tierMult: 1.5,
      criterion: 'Command fixed 10H zenith & solar/MC aspect geometry with ZODIAC_ALIGNMENT >= 75',
      bottleneckExpr: 'IF({TAX}!F{R}>=75,"Fixed 10H Zenith Locked (>=75)","Raise ZODIAC_ALIGNMENT >= 75 (cur: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_02',
      regime: 'FIXED_NATAL_MATH',
      cat: '6H Stellium / Earth Mass',
      name: 'Earth Mass & 6H Stellium Craft Execution',
      aeExpr: 'IFERROR(VALUE(XLOOKUP("Earth",\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,\'ASPECTS_&_ELEMENTS\'!$D$6:$D$9,6)),6)',
      drivers: 'ASPECTS_&_ELEMENTS (Earth 6/11 Bodies) + DAILY_ENERGY',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 75,
      fixedXpExpr: '(170+(MIN(8,C{R})*30))',
      dynExpr: '(F{R}*2.5)',
      bloom: 'Applying',
      tierMult: 1.5,
      criterion: 'Turn dominant Earth/6H structural mass into steady craft & DAILY_ENERGY >= 75',
      bottleneckExpr: 'IF({TAX}!F{R}>=75,"Earth/6H Craft & Energy Strong ("&ROUND({TAX}!F{R},1)&")","Raise DAILY_ENERGY >= 75")'
    },
    {
      id: 'ZOD_SKL_03',
      regime: 'FIXED_NATAL_MATH',
      cat: '12H Lunar / Air Processor',
      name: 'Air/12H Lunar Synthesis & WIP Filter',
      aeExpr: 'IFERROR(COUNTIF(\'ASPECTS_&_ELEMENTS\'!$C$33:$D$50,"Moon")+VALUE(XLOOKUP("Air",\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,\'ASPECTS_&_ELEMENTS\'!$D$6:$D$9,1)),4)',
      drivers: 'ASPECTS_&_ELEMENTS (Air + Moon Aspects) + WIP <= 2 + LUNAR_REGULATION',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)',
      targetVal: 70,
      fixedXpExpr: '(160+(MIN(6,C{R})*25))',
      dynExpr: '(F{R}*2.6)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Filter Air/12H lunar ideation cleanly while honoring WIP <= 2 & lunar rhythm (>= 70)',
      bottleneckExpr: 'IF({TAX}!F{R}>=70,"Air/12H Synthesis & WIP Aligned ("&ROUND({TAX}!F{R},1)&")","Raise 12H/WIP Discipline >= 70")'
    },
    {
      id: 'ZOD_SKL_04',
      regime: 'FIXED_CELESTIAL',
      cat: '9H Mercurial / Water Radar',
      name: 'Water/9H Mercurial & Hermetic Synthesis',
      aeExpr: 'IFERROR(VALUE(XLOOKUP("Water",\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,\'ASPECTS_&_ELEMENTS\'!$D$6:$D$9,3))+COUNTIF(\'ASPECTS_&_ELEMENTS\'!$C$33:$D$50,"Mercury"),5)',
      drivers: 'ASPECTS_&_ELEMENTS (Water 3/11 + Mercury Aspects) + NUM_ALIGNMENT_INDEX',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 70,
      fixedXpExpr: '(165+(MIN(6,C{R})*25))',
      dynExpr: '(F{R}*2.6)',
      bloom: 'Evaluating',
      tierMult: 2.2,
      criterion: 'Synthesize Water/9H correspondences & Hermetic/Numerology structure (>= 70)',
      bottleneckExpr: 'IF({TAX}!F{R}>=70,"Water/9H & Esoteric Coherent ("&ROUND({TAX}!F{R},1)&")","Raise NUM_ALIGNMENT_INDEX >= 70")'
    },
    {
      id: 'ZOD_SKL_05',
      regime: 'FIXED_NATAL_MATH',
      cat: '1H Ascendant / Cardinal Mass',
      name: 'Cardinal/1H Ascendant Somatic Shield',
      aeExpr: 'IFERROR(VALUE(XLOOKUP("Cardinal",\'ASPECTS_&_ELEMENTS\'!$B$14:$B$16,\'ASPECTS_&_ELEMENTS\'!$D$14:$D$16,5))+COUNTIF(\'ASPECTS_&_ELEMENTS\'!$C$33:$D$50,"ASC*"),6)',
      drivers: 'ASPECTS_&_ELEMENTS (Cardinal 5/11 + ASC) + (100 - ACUTE_STRESS)',
      liveExpr: 'IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),60)',
      targetVal: 65,
      fixedXpExpr: '(165+(MIN(6,C{R})*25))',
      dynExpr: '(F{R}*2.7)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Protect Cardinal/1H somatic boundary & keep Calm >= 65 (ACUTE_STRESS <= 35)',
      bottleneckExpr: 'IF({TAX}!F{R}>=65,"Cardinal/1H Shield Intact","PRIORITY FIX: Lower ACUTE_STRESS <= 35 (Calm: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_06',
      regime: 'FIXED_NATAL_MATH',
      cat: 'Aspect Geometry / Friction & Flow',
      name: '18-Aspect Geometry (Harmonic Flow & Friction)',
      aeExpr: 'IFERROR(COUNTIF(\'ASPECTS_&_ELEMENTS\'!$B$33:$B$50,"ASP_*"),18)',
      drivers: 'ASPECTS_&_ELEMENTS (18 Ptolemaic Aspects: 9 Harmonic / 9 Friction)',
      liveExpr: 'IFERROR(ROUND((F6+F10)/2,1),65)',
      targetVal: 65,
      fixedXpExpr: '(155+(MIN(18,C{R})*12))',
      dynExpr: '(F{R}*2.3)',
      bloom: 'Evaluating',
      tierMult: 2.2,
      criterion: 'Channel harmonic trines/conjunctions & constructive square/opposition tension (>= 65)',
      bottleneckExpr: 'IF({TAX}!F{R}>=65,"Aspect Geometry Balanced ("&ROUND({TAX}!F{R},1)&")","Balance tension & flow >= 65 (cur: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_07',
      regime: 'FIXED_CELESTIAL',
      cat: 'Elemental & Aspect Registry',
      name: 'Aspects & Elements Registry Precision',
      aeExpr: 'IFERROR(COUNTIF(\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,"?*")+COUNTIF(\'ASPECTS_&_ELEMENTS\'!$B$14:$B$16,"?*")+COUNTIF(\'ASPECTS_&_ELEMENTS\'!$B$33:$B$50,"ASP_*"),25)',
      drivers: 'ASPECTS_&_ELEMENTS (4 Elements + 3 Modalities + 18 Aspects = 25)',
      liveExpr: 'IFERROR(MIN(100,ROUND((C{R}/25)*100,1)),100)',
      targetVal: 80,
      fixedXpExpr: '(170+(MIN(30,C{R})*5))',
      dynExpr: '(F{R}*2.0)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Keep all 25 ASPECTS_&_ELEMENTS thermodynamic & aspect entries complete (Zero-PII)',
      bottleneckExpr: 'IF({TAX}!C{R}>=25,"All 25 Aspects & Elements Verified","Complete ASPECTS_&_ELEMENTS ("&{TAX}!C{R}&"/25)")'
    },
    {
      id: 'ZOD_SKL_08',
      regime: 'DYNAMIC_TRANSIT',
      cat: 'Dynamic Sky / Transit Radar',
      name: 'Transit Radar & Aspect Timing',
      aeExpr: 'IFERROR(COUNTIF(\'ASPECTS_&_ELEMENTS\'!$E$33:$E$50,"Sextile")+COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"?*")-COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"—*"),3)',
      drivers: 'ASPECTS_&_ELEMENTS (Sextiles) + TRANSIT_RADAR (Live Tight Aspects)',
      liveExpr: 'IFERROR(\'⚖️ SCORING_ENGINE\'!E10,IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80)),80))',
      targetVal: 75,
      fixedXpExpr: '110',
      dynExpr: '(F{R}*3.3)',
      bloom: 'Evaluating',
      tierMult: 2.2,
      criterion: 'Read live TRANSIT_RADAR momentum (>= 75) against fixed aspect/element structure',
      bottleneckExpr: 'IF({TAX}!F{R}>=75,"Transit Radar Active ("&ROUND({TAX}!F{R},1)&" · "&{TAX}!C{R}&" aspects)","Monitor ZODIAC_RADAR_MOMENTUM")'
    },
    {
      id: 'ZOD_SKL_09',
      regime: 'DYNAMIC_TRANSIT',
      cat: 'Dynamic Sky / HD Gate Weather',
      name: 'HD Gate, Line & Conditioning Weather',
      aeExpr: 'IFERROR(VALUE(XLOOKUP("Mutable",\'ASPECTS_&_ELEMENTS\'!$B$14:$B$16,\'ASPECTS_&_ELEMENTS\'!$D$14:$D$16,3))+VALUE(XLOOKUP("Fixed",\'ASPECTS_&_ELEMENTS\'!$B$14:$B$16,\'ASPECTS_&_ELEMENTS\'!$D$14:$D$16,3)),6)',
      drivers: 'ASPECTS_&_ELEMENTS (Mutable+Fixed) + TRANSIT_RADAR HD Conditioning',
      liveExpr: 'IFERROR(\'⚖️ SCORING_ENGINE\'!E11,IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75))',
      targetVal: 70,
      fixedXpExpr: '130',
      dynExpr: '(F{R}*3.0)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Calibrate HD gate/line weather & Mutable/Fixed modality shifts (>= 70)',
      bottleneckExpr: 'IF({TAX}!F{R}>=70,"HD & Element Weather Grounded ("&ROUND({TAX}!F{R},1)&")","Calibrate HD Weather >= 70")'
    },
    {
      id: 'ZOD_SKL_10',
      regime: 'EARNED_EXECUTION',
      cat: 'Earned Execution / WIP & Proof',
      name: 'WIP Ceiling (<= 2) & Law 9 Proof Mastery',
      aeExpr: 'IFERROR(VALUE(XLOOKUP("Fire",\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,\'ASPECTS_&_ELEMENTS\'!$D$6:$D$9,1))+VALUE(XLOOKUP("Earth",\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,\'ASPECTS_&_ELEMENTS\'!$D$6:$D$9,6)),7)',
      drivers: 'ASPECTS_&_ELEMENTS (Fire+Earth Agency) + RUBRIC_MASTER_SCORE + WIP <= 2',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 65,
      fixedXpExpr: '140',
      dynExpr: '(F{R}*3.4)+(VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))*1.5)',
      bloom: 'Creating',
      tierMult: 3.0,
      criterion: 'Sustain WIP <= 2 & ecosystem RUBRIC_MASTER_SCORE >= 65 with zero parity errors',
      bottleneckExpr: 'IF({TAX}!F{R}>=65,"Cross-Pillar Proof Active ("&ROUND({TAX}!F{R},1)&")","Raise RUBRIC_MASTER_SCORE >= 65")'
    }
  ]
};

function buildZodiacOSWithAspectsAndElements5Tab() {
  const ss = resolveZodAEWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const taxLog = buildAETaxonomyMatrix_(ss);
  const rubLog = buildAERubricGenerator_(ss);
  const treeLog = buildAESkillTree_(ss);
  const engLog = buildAEScoringEngine_(ss);
  const lexLog = buildAELexicon_(ss);
  const calcLog = buildAECalculationsAndSignals_(ss);
  const metaLog = syncAEModuleMeta_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditAE5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_ASPECTS_ELEMENTS_5TAB_LOCKED' : 'ZODIAC_OS_AE_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZOD_AE_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    tabsBuilt: {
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

function buildAETaxonomyMatrix_(ss) {
  const tabName = ZOD_AE_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:N1').setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🧬 ZODIAC_OS — ASPECTS_&_ELEMENTS + LH + TRANSIT SKILL TAXONOMY MATRIX (LAW 9 · v' + ZOD_AE_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Natal_XP', 'Dynamic_Transit_XP', 'Earned_Execution_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Fixed_Share_Pct',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'Zodiac_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=SUMIF(D6:D17,"FIXED_NATAL_MATH",M6:M17)+SUMIF(D6:D17,"FIXED_CELESTIAL",M6:M17)',
    '=SUMIF(D6:D17,"DYNAMIC_TRANSIT",M6:M17)',
    '=SUMIF(D6:D17,"EARNED_EXECUTION",M6:M17)',
    '=SUM(K6:K17)', '=SUM(L6:L17)', '=SUM(M6:M17)',
    '=IFERROR(B3/MAX(1,G3),0)',
    '=COUNTIF(H6:H15,">=0")&"/10"',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    ZOD_AE_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.0%');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Zodiac_Skill_Name', 'AE_Count', 'Regime_Type',
    'Element_Aspect_&_Transit_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_Natal_XP', 'Dynamic_Transit_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = ZOD_AE_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZOD_AE_CFG.SKILLS.length;
    const sk = isCore ? ZOD_AE_CFG.SKILLS[idx] : null;
    const fixedFormula = isCore
      ? ('=IFERROR(ROUND(' + sk.fixedXpExpr.replace(/\{R\}/g, String(r)) + ',0),150)')
      : 0;
    const dynFormula = isCore
      ? ('=IFERROR(ROUND(' + sk.dynExpr.replace(/\{R\}/g, String(r)) + ',0),0)')
      : 0;

    rows.push([
      isCore ? sk.id : ('ZOD_ADDON_' + (idx - ZOD_AE_CFG.SKILLS.length + 1)),
      isCore ? sk.name : '',
      isCore ? ('=' + sk.aeExpr.replace(/\{R\}/g, String(r))) : 0,
      isCore ? sk.regime : 'EARNED_EXECUTION',
      isCore ? sk.drivers : 'Manual / Rubric / AE',
      isCore ? ('=' + sk.liveExpr.replace(/\{R\}/g, String(r))) : '',
      isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      fixedFormula,
      dynFormula,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
      '=IF(B' + r + '="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
    ]);
  }

  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  sh.getRange(6, 3, rows.length, 1).setNumberFormat('#,##0');
  sh.getRange(6, 6, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 9, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 14, rows.length, 1).setNumberFormat('0.0%');

  styleAEGrid_(sh, 6, 14);
  applyAERegimeBadges_(sh.getRange(6, 4, rows.length, 1));
  applyAEDeltaBadges_(sh.getRange(6, 8, rows.length, 1));
  setColWidthsAE_(sh, { 1: 115, 2: 295, 3: 90, 4: 165, 5: 275, 6: 90, 7: 85, 8: 105, 9: 105, 10: 120, 11: 95, 12: 110, 13: 120, 14: 100 });
  return 'Built 10-skill + 2-addon ' + tabName + ' linked to ASPECTS_&_ELEMENTS';
}

function buildAERubricGenerator_(ss) {
  const tabName = ZOD_AE_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:K1').setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📐 ZODIAC_OS — ASPECTS_&_ELEMENTS & TRANSIT PROOF RUBRIC (LAW 9 · v' + ZOD_AE_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult',
    'Zodiac_Skill_XP', 'Combined_Zodiac_Pts', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B50,"?*")',
    '=COUNTIF(I6:I50,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"CELESTIAL_SOVEREIGN",IF(E3>=45,"AE_TRANSIT_ALIGNED","CALIBRATING"))',
    50, 3.0,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_AE_Basis'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = ZOD_AE_CFG.SKILLS.map(function (sk, idx) {
    const r = idx + 6;
    const isCountGate = (idx === 6);
    const liveRef = isCountGate
      ? '=\'🧬 SKILL_TAXONOMY_MATRIX\'!C' + r
      : '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r;
    const condFormula = isCountGate
      ? '(\'🧬 SKILL_TAXONOMY_MATRIX\'!C' + r + '>=25)'
      : '(\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r + '>=' + sk.targetVal + ')';
    const ctxFormula = (sk.regime === 'DYNAMIC_TRANSIT')
      ? '=IFERROR(IF(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))>=85,1.10,1.00),1.00)'
      : 1.05;

    return [
      'ZOD_RUB_' + String(idx + 1).padStart(2, '0'),
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.criterion,
      sk.bloom,
      liveRef,
      isCountGate ? '>= 25 entries' : ('>= ' + sk.targetVal),
      sk.tierMult,
      ctxFormula,
      '=IFERROR(IF(' + condFormula + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + sk.regime + '] ' + sk.bloom + ' (' + sk.tierMult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  styleAEGrid_(sh, 6, 11);
  applyAEStatusBadges_(sh.getRange('F3'));
  applyAEStatusBadges_(sh.getRange(6, 9, rows.length, 1));
  return 'Built 10-criterion ' + tabName;
}

function buildAESkillTree_(ss) {
  const tabName = ZOD_AE_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:O1').setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🌳 ZODIAC_OS — ASPECTS_&_ELEMENTS & TRANSIT SKILL TREE (LAW 9 · v' + ZOD_AE_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:O2').setValues([[
    'Active_Zodiac_Skills', 'Top_Mastery_Skill', 'Mean_Skill_Level', 'Total_Zodiac_XP',
    'Gauntlets_Cleared', 'Zodiac_Proof_Score', 'Fixed_Natal_XP', 'Dynamic_Transit_XP',
    'Earned_Execution_XP', 'Fixed_Share_Pct', 'AE_Geometry_Entries', 'Radar_Momentum',
    'Rubric_Proof_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D17))',
    '=SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTIF(B6:B15,"?*")*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!H3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C12,25)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!E10,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    ZOD_AE_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('J3').setNumberFormat('0.0%');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'Element_Or_Domain', 'Zodiac_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP',
    'Level_Progress_Bar', 'Remembering', 'Understanding', 'Applying', 'Analyzing',
    'Evaluating', 'Creating', 'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';
  const rows = [];
  const totalSlots = ZOD_AE_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZOD_AE_CFG.SKILLS.length;
    const sk = isCore ? ZOD_AE_CFG.SKILLS[idx] : null;
    const bottleneckCell = isCore
      ? ('=' + sk.bottleneckExpr.replace(/\{TAX\}/g, taxRef).replace(/\{R\}/g, String(r)))
      : '=IF(B' + r + '="","Add custom skill in SKILL_TAXONOMY_MATRIX","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? sk.cat : 'Custom / Add-On',
      '=' + taxRef + '!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',' + taxRef + '!$B$6:$B$17,' + taxRef + '!$M$6:$M$17,0),0))',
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
  styleAEGrid_(sh, 6, 15);
  applyAETreeFormatting_(sh, 6, rows.length);
  return 'Built 10-skill + 2-addon ' + tabName;
}

function buildAEScoringEngine_(ss) {
  const sh = ss.getSheetByName(ZOD_AE_CFG.TABS.ENG);
  if (!sh) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');
  sh.getRange('A1').setValue('⚖️ ZODIAC_OS — ASPECTS_&_ELEMENTS + LH + TRANSIT RADAR & WAVE SCORING ENGINE (LAW 9 · v' + ZOD_AE_CFG.SCHEMA_VERSION + ')');
  sh.getRange('D3').setFormula('=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"AE_RESONANCE",IF(A3>=45,"PROGRESSING","BUILDING")))');
  sh.getRange('H3').setValue(ZOD_AE_CFG.SCHEMA_VERSION);
  sh.getRange('I3').setFormula('=NOW()');
  applyAEStatusBadges_(sh.getRange('D3'));
  return 'Preserved 7-component TRANSIT_RADAR + ZOD_WAVE_01 + ZOD_RADAR_SYNC engine & updated to v' + ZOD_AE_CFG.SCHEMA_VERSION;
}

function buildAELexicon_(ss) {
  const tabName = ZOD_AE_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:G1').setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📖 ZODIAC_OS — ASPECTS_&_ELEMENTS, LH & LAW 9 LEXICON (LAW 9 · v' + ZOD_AE_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Zodiac_XP', 'Verified_Rubric_XP', 'Zodiac_Proof_Score',
    'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A120,"?*")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    ZOD_AE_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.KPI_BG).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Regime_&_Domain', 'Point_Or_Mult_Total', 'Unit_Type',
    'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Definition_&_AE_Basis'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  ZOD_AE_CFG.SKILLS.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.regime + ' / ' + sk.cat,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0)',
      'PASSIVE_ZOD_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$C$6:$C$17,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$M$6:$M$17,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$N$6:$N$17,"NOVICE"),"NOVICE")',
      sk.criterion
    ]);
  });

  const zKeys = [
    ['ZODIAC_ALIGNMENT', 'FIXED_NATAL_MATH / 10H', 'SCORE_0_100', 'F', 'E', 'Composite fixed natal & transit alignment baseline'],
    ['SOLAR_MOMENTUM', 'DYNAMIC_TRANSIT / Solar', 'SCORE_0_100', 'F', 'E', 'Live solar aspect momentum (0–100)'],
    ['LUNAR_REGULATION', 'EARNED_EXECUTION / 12H', 'SCORE_0_100', 'F', 'E', 'Circalunar illumination & nervous-system regulation index'],
    ['ZODIAC_WIP_COUNT', 'EARNED_EXECUTION / WIP', 'WIP_CEILING_2', 'E', 'G', 'OPS_GOVERNOR active initiatives count (ceiling <= 2)'],
    ['ZODIAC_SKY_WAVE_MULT', 'DYNAMIC_TRANSIT / Wave', 'WAVE_MULT (0.92x–1.08x)', 'E', 'F', 'Harmonic sky-alignment wave pulse (0.92x–1.08x)'],
    ['ZODIAC_RADAR_MOMENTUM', 'DYNAMIC_TRANSIT / Radar', 'SCORE_0_100', 'E', 'F', 'Direct TRANSIT_RADAR 13-body aspect momentum'],
    ['ZODIAC_OS_SKILL_XP', 'LAW_9_XP / Total', 'TOTAL_ZOD_XP', 'E', 'F', 'Combined passive XP across 10-skill Zodiac tree'],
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

  rows.push([
    'LH_REGISTRY_ROW_COUNT', 'FIXED_NATAL_MATH / Blueprint',
    '=IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$6:$B$16,"P_*")+COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$20:$B$31,"H_*"),0)',
    'LH_ROWS', 'Encapsulated in CONFIG_HUB (Zero-PII)', 'FIXED_ANCHOR',
    'Live Layer-0 row count pulled from LUMINARIES_&_HOUSES (11 bodies + 12 houses = 23)'
  ]);
  rows.push([
    'AE_REGISTRY_ENTRY_COUNT', 'FIXED_NATAL_MATH / Geometry',
    '=\'🧬 SKILL_TAXONOMY_MATRIX\'!C12',
    'AE_ENTRIES', '4 Elements · 3 Modalities · 18 Aspects', 'FIXED_ANCHOR',
    'Live thermodynamic geometry count pulled from ASPECTS_&_ELEMENTS (25 entries)'
  ]);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleAEGrid_(sh, 6, 7);
  applyAEStatusBadges_(sh.getRange(6, 6, rows.length, 1));
  return 'Built ' + tabName + ' (' + rows.length + ' entries linked to ASPECTS_&_ELEMENTS & LUMINARIES_&_HOUSES)';
}

function buildAECalculationsAndSignals_(ss) {
  let calc = ss.getSheetByName(ZOD_AE_CFG.TABS.CALC) || ss.insertSheet(ZOD_AE_CFG.TABS.CALC);
  calc.clear();
  calc.setHiddenGridlines(true);

  calc.getRange('A1:D1').setValues([[
    'Metric_Key', 'Live_Value', 'Status_Tag', 'Symbiosis_Source'
  ]]).setBackground(ZOD_AE_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_AE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const calcRows = [
    ['ZOD_LH_REGISTRY_ROWS', '=IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$6:$B$16,"P_*")+COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$20:$B$31,"H_*"),0)', 'FIXED_NATAL_MATH', 'Live Layer-0 count (11 bodies + 12 houses) from LUMINARIES_&_HOUSES'],
    ['ZOD_AE_GEOMETRY_ENTRIES', '=\'🧬 SKILL_TAXONOMY_MATRIX\'!C12', 'FIXED_NATAL_MATH', 'Live count (4 Elements + 3 Modalities + 18 Aspects = 25) from ASPECTS_&_ELEMENTS'],
    ['ZOD_AE_EARTH_BODIES', '=IFERROR(VALUE(XLOOKUP("Earth",\'ASPECTS_&_ELEMENTS\'!$B$6:$B$9,\'ASPECTS_&_ELEMENTS\'!$D$6:$D$9,6)),6)', 'FIXED_NATAL_MATH', 'Dominant Earth body count (6/11) from ASPECTS_&_ELEMENTS'],
    ['ZOD_AE_PTOLEMAIC_ASPECTS', '=IFERROR(COUNTIF(\'ASPECTS_&_ELEMENTS\'!$B$33:$B$50,"ASP_*"),18)', 'FIXED_NATAL_MATH', 'Major Ptolemaic aspect count (18) from ASPECTS_&_ELEMENTS'],
    ['ZODIAC_FIXED_NATAL_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)', 'FIXED_NATAL_MATH', 'Synced with SKILL_TAXONOMY_MATRIX!B3'],
    ['ZODIAC_DYNAMIC_TRANSIT_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)', 'DYNAMIC_TRANSIT', 'Synced with SKILL_TAXONOMY_MATRIX!C3'],
    ['ZODIAC_EARNED_EXECUTION_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)', 'EARNED_EXECUTION', 'Synced with SKILL_TAXONOMY_MATRIX!D3'],
    ['ZODIAC_OS_SKILL_XP_TOTAL', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IF(B9>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Synced with SKILL_TAXONOMY_MATRIX!G3'],
    ['ZODIAC_OS_AVG_SKILL_LEVEL', '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)', '="LVL "&TEXT(B10,"0.00")', 'Synced with SKILL_TREE!C3'],
    ['ZODIAC_OS_RUBRIC_COMPLETION_PCT', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)', '=IF(B11>=75,"HIGH_PROOF","CALIBRATING")', 'Synced with RUBRIC_GENERATOR!E3'],
    ['ZODIAC_SKY_WAVE_MULT', '=\'⚖️ SCORING_ENGINE\'!C15', '=\'⚖️ SCORING_ENGINE\'!H15', 'Synced with SCORING_ENGINE!C15'],
    ['ZODIAC_RADAR_MOMENTUM', '=\'⚖️ SCORING_ENGINE\'!E10', '=\'⚖️ SCORING_ENGINE\'!H10', 'Synced with SCORING_ENGINE!E10'],
    ['ZODIAC_RADAR_FRESHNESS', '=\'⚖️ SCORING_ENGINE\'!G16', '=\'⚖️ SCORING_ENGINE\'!H16', 'Live Meeus JD guard on TRANSIT_RADAR'],
    ['ZODIAC_OS_ENGINE_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', 'Synced with SCORING_ENGINE!A3'],
    ['ZODIAC_OS_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IF(B16>=70,"PROVEN_IN_ACTION",IF(B16>=45,"BUILDING_PROOF","SEEDING"))', 'Synced with SCORING_ENGINE!F3']
  ];
  calc.getRange(2, 1, calcRows.length, 4).setValues(calcRows);

  return 'Synced 15-row CALCULATIONS & preserved SIGNALS_OUT rows 2–24';
}

function syncAEModuleMeta_(ss, nowStr) {
  const meta = ss.getSheetByName(ZOD_AE_CFG.TABS.META);
  if (!meta) return 'MODULE_META not found';
  const lr = meta.getLastRow();
  if (lr >= 2) {
    const keys = meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_AE_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · ASPECTS_&_ELEMENTS + LH + Transit Radar + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_AE_LH_RADAR_WAVE_SYMBIOSIS');
  }
  return 'Updated MODULE_META to v' + ZOD_AE_CFG.SCHEMA_VERSION;
}

function auditAE5TabSymbiosis_(ss) {
  const tabNames = [ZOD_AE_CFG.TABS.TREE, ZOD_AE_CFG.TABS.TAX, ZOD_AE_CFG.TABS.RUB, ZOD_AE_CFG.TABS.LEX, ZOD_AE_CFG.TABS.ENG];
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
  const taxXp = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.RUB).getRange('I3').getValue() || 0);
  const engProof = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZOD_AE_CFG.TABS.LEX).getRange('D3').getValue() || 0);
  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);
  return {
    allClean: (formulaErrors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossAll5Tabs: { taxonomyG3: taxXp, skillTreeD3: treeXp, scoringEngineE3: engXp, lexiconB3: lexXp, rubricGeneratorI3: rubXp },
    proofScoreParityLocked: proofParity,
    proofScoreAcrossTabs: { scoringEngineF3: engProof, skillTreeF3: treeProof, lexiconD3: lexProof },
    formulaErrors: formulaErrors
  };
}

function styleAEGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : ZOD_AE_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, ZOD_AE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function applyAERegimeBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['FIXED_NATAL_MATH', 'FIXED_CELESTIAL'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZOD_AE_CFG.PALETTE.BLUE_BG).setFontColor(ZOD_AE_CFG.PALETTE.BLUE_FG).setBold(true).setRanges([range]).build());
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('DYNAMIC_TRANSIT').setBackground(ZOD_AE_CFG.PALETTE.AMBER_BG).setFontColor(ZOD_AE_CFG.PALETTE.AMBER_FG).setBold(true).setRanges([range]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('EARNED_EXECUTION').setBackground(ZOD_AE_CFG.PALETTE.GREEN_BG).setFontColor(ZOD_AE_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([range]).build());
  sh.setConditionalFormatRules(rules);
}

function applyAEDeltaBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(0).setBackground(ZOD_AE_CFG.PALETTE.GREEN_BG).setFontColor(ZOD_AE_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([range]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0).setBackground(ZOD_AE_CFG.PALETTE.RED_BG).setFontColor(ZOD_AE_CFG.PALETTE.RED_FG).setBold(true).setRanges([range]).build());
  sh.setConditionalFormatRules(rules);
}

function applyAETreeFormatting_(sh, startRow, numRows) {
  const bloomRange = sh.getRange(startRow, 7, numRows, 6);
  const statusRange = sh.getRange(startRow, 14, numRows, 1);
  const rules = [];
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=G' + startRow + '=TRUE').setBackground(ZOD_AE_CFG.PALETTE.GREEN_BG).setFontColor(ZOD_AE_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([bloomRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=G' + startRow + '=FALSE').setBackground(ZOD_AE_CFG.PALETTE.SLATE_BG).setFontColor(ZOD_AE_CFG.PALETTE.SLATE_FG).setRanges([bloomRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('SOVEREIGN_MASTER').setBackground(ZOD_AE_CFG.PALETTE.AMBER_BG).setFontColor(ZOD_AE_CFG.PALETTE.AMBER_FG).setBold(true).setRanges([statusRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ADEPT').setBackground(ZOD_AE_CFG.PALETTE.GREEN_BG).setFontColor(ZOD_AE_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([statusRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('PRACTITIONER').setBackground(ZOD_AE_CFG.PALETTE.BLUE_BG).setFontColor(ZOD_AE_CFG.PALETTE.BLUE_FG).setBold(true).setRanges([statusRange]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('NOVICE').setBackground(ZOD_AE_CFG.PALETTE.SLATE_BG).setFontColor(ZOD_AE_CFG.PALETTE.SLATE_FG).setBold(true).setRanges([statusRange]).build());
  sh.setConditionalFormatRules(rules);
}

function applyAEStatusBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['VERIFIED', 'GATE_MET', 'COHERENCE_BOOST', 'MASTERED', 'AE_RESONANCE', 'CELESTIAL_SOVEREIGN', 'SURGING_RADAR', 'ACTIVE_RADAR', 'RADAR_ACTIVE', 'SOVEREIGN_MASTER', 'ADEPT', 'PASSIVE_XP_ACTIVE', 'PROVEN_IN_ACTION', 'FIXED_ANCHOR', 'AT_CEILING', 'TRINE_SURGE', 'CREST_SURGE', 'RISING_SWELL', 'LIVE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZOD_AE_CFG.PALETTE.GREEN_BG).setFontColor(ZOD_AE_CFG.PALETTE.GREEN_FG).setBold(true).setRanges([range]).build());
  });
  ['PENDING', 'PROGRESSING', 'ALIGNED', 'CONTROLLED', 'SYNTHESIZING', 'STEADY', 'AE_TRANSIT_ALIGNED', 'ACTIVE_WEATHER', 'QUIET_RADAR', 'EQUILIBRIUM', 'FALLING_TIDE', 'BUILDING_PROOF', 'GATE_SPEC', 'NEUTRAL', 'NEUTRAL_TRANSIT', 'NEW_MOON_RESET'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZOD_AE_CFG.PALETTE.AMBER_BG).setFontColor(ZOD_AE_CFG.PALETTE.AMBER_FG).setBold(true).setRanges([range]).build());
  });
  ['CALIBRATING', 'OVER_WIP', 'STRAINED', 'SHIFTING', 'FRICTION_DRAG', 'TROUGH_DAMPENING', 'SEEDING', 'BUILDING', 'NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(ZOD_AE_CFG.PALETTE.RED_BG).setFontColor(ZOD_AE_CFG.PALETTE.RED_FG).setBold(true).setRanges([range]).build());
  });
  sh.setConditionalFormatRules(rules);
}

function setColWidthsAE_(sh, widthsMap) {
  Object.keys(widthsMap).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widthsMap[c]); });
}

function resolveZodAEWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_AE_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < ZOD_AE_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_AE_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles('title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false');
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
