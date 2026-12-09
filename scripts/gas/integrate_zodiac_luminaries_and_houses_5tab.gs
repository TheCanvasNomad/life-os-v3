/**
 * ============================================================================
 * LIFE OS v3.5.0 — ZODIAC_OS LUMINARIES_&_HOUSES 10-SKILL 5-TAB SYMBIOTIC ENGINE
 * File: scripts/gas/integrate_zodiac_luminaries_and_houses_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS (v3.4.1 -> v3.5.0):
 *  - Verified live LUMINARIES_&_HOUSES layout (Col A blank margin; Section 1
 *    bodies P_01..P_11 in B6:K16; Section 2 houses H_01..H_12 in B20:K31)
 *  - Semantic exact LH_Count formulas (House 10*=2, House 6*=4, House 12*=1,
 *    House 9*=2, H_01=1, House 11+4=2, P_*+H_*=23, live TRANSIT_RADAR tight
 *    aspects, live TRANSIT_RADAR active HD channels, Capricorn bodies=4)
 *  - Fixes draft bugs: sk.mult undefined crash (-> sk.tierMult), broken regex
 *    substitutions on ZOD_SKL_06, SKILL_TREE bottleneck formulas referencing
 *    SPARKLINE Col F (-> '🧬 SKILL_TAXONOMY_MATRIX'!F{r}), ZOD_SKL_10 circular
 *    reference (-> RUBRIC_MASTER_SCORE), missing '=' on ZOD_WAVE_01!C15
 *  - Preserves v3.4.1 7-component TRANSIT_RADAR + ZOD_WAVE_01 + ZOD_RADAR_SYNC
 *    Meeus JD freshness guard in ⚖️ SCORING_ENGINE (100.0% weight sum)
 *  - Law 8 compliant (zero merged cells, COUNTIF(?*), live =NOW()) & STRICT_ZERO_PII
 *  - Preserves SIGNALS_OUT rows 2–24 so Feed_Hub!SIGNAL_BUS stays 100% FRESH.
 * ============================================================================
 */

const ZOD_LH_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  PROP_KEY: 'ZODIAC_OS_ID',
  SCHEMA_VERSION: '3.5.0',
  TABS: {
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
      name: '10H Solar Zenith & MC Command',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 10*"),2)',
      drivers: 'LUMINARIES_&_HOUSES (10H: Sun, Jupiter) + ZODIAC_ALIGNMENT',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)',
      targetVal: 75,
      fixedXpExpr: '(180+(MIN(4,C{R})*35))',
      dynExpr: '(F{R}*2.6)',
      bloom: 'Applying',
      tierMult: 1.5,
      criterion: 'Command fixed 10H zenith & MC direction with ZODIAC_ALIGNMENT >= 75',
      bottleneckExpr: 'IF({TAX}!F{R}>=75,"Fixed 10H Zenith Locked (>=75)","Raise ZODIAC_ALIGNMENT >= 75 (cur: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_02',
      regime: 'FIXED_NATAL_MATH',
      cat: '6H Stellium / Craft & Systems',
      name: '6H Stellium Craft & Routine Execution',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 6*"),4)',
      drivers: 'LUMINARIES_&_HOUSES (6H Stellium: Mars/Sat/Ura/Nep) + DAILY_ENERGY',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 75,
      fixedXpExpr: '(170+(MIN(6,C{R})*40))',
      dynExpr: '(F{R}*2.5)',
      bloom: 'Applying',
      tierMult: 1.5,
      criterion: 'Anchor 6H Capricorn stellium density into repeatable craft & DAILY_ENERGY >= 75',
      bottleneckExpr: 'IF({TAX}!F{R}>=75,"Fixed 6H Craft & Energy Strong ("&ROUND({TAX}!F{R},1)&")","Raise DAILY_ENERGY >= 75 (cur: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_03',
      regime: 'FIXED_NATAL_MATH',
      cat: '12H Lunar / Deep Ideation',
      name: '12H Lunar Synthesis & Ideation Filter',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 12*"),1)',
      drivers: 'LUMINARIES_&_HOUSES (12H Gemini Moon) + ZODIAC_WIP_STATUS + LUNAR_REGULATION',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)',
      targetVal: 70,
      fixedXpExpr: '(160+(MIN(4,C{R})*30))',
      dynExpr: '(F{R}*2.6)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Channel 12H lunar synthesis into clean notes while honoring WIP <= 2 (>= 70)',
      bottleneckExpr: 'IF({TAX}!F{R}>=70,"12H Synthesis & WIP Discipline Aligned ("&ROUND({TAX}!F{R},1)&")","Raise 12H/WIP Discipline >= 70")'
    },
    {
      id: 'ZOD_SKL_04',
      regime: 'FIXED_CELESTIAL',
      cat: '9H Mercurial / Node & Philosophy',
      name: '9H Mercurial, Node & Hermetic Synthesis',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 9*"),2)',
      drivers: 'LUMINARIES_&_HOUSES (9H: Mercury, North Node) + NUM_ALIGNMENT_INDEX',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)',
      targetVal: 70,
      fixedXpExpr: '(165+(MIN(4,C{R})*30))',
      dynExpr: '(F{R}*2.6)',
      bloom: 'Evaluating',
      tierMult: 2.2,
      criterion: 'Integrate 9H Pisces placements & deterministic Hermetic/Numerology synthesis (>= 70)',
      bottleneckExpr: 'IF({TAX}!F{R}>=70,"9H & Esoteric Coherence Active ("&ROUND({TAX}!F{R},1)&")","Raise NUM_ALIGNMENT_INDEX >= 70")'
    },
    {
      id: 'ZOD_SKL_05',
      regime: 'FIXED_NATAL_MATH',
      cat: '1H Ascendant / Somatic Boundary',
      name: '1H Ascendant & Somatic Shield',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$20:$B$31,"H_01"),1)',
      drivers: 'LUMINARIES_&_HOUSES (1H Cancer ASC) + (100 - ACUTE_STRESS)',
      liveExpr: 'IFERROR(MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))),60)',
      targetVal: 65,
      fixedXpExpr: '(165+(MIN(4,C{R})*30))',
      dynExpr: '(F{R}*2.7)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Protect fixed 1H Cancer Ascendant somatic boundary (ACUTE_STRESS <= 35 / Calm >= 65)',
      bottleneckExpr: 'IF({TAX}!F{R}>=65,"1H Somatic Shield Intact","PRIORITY FIX: Lower ACUTE_STRESS <= 35 (Calm: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_06',
      regime: 'FIXED_NATAL_MATH',
      cat: '11H & 4H Axis / Network & Root',
      name: '11H & 4H Relational/Sanctuary Balance',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 11*")+COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 4*"),2)',
      drivers: 'LUMINARIES_&_HOUSES (11H Venus, 4H Pluto) · Mission/Sanctuary Axis',
      liveExpr: 'IFERROR(ROUND((F6+F10)/2,1),65)',
      targetVal: 65,
      fixedXpExpr: '(150+(MIN(4,C{R})*30))',
      dynExpr: '(F{R}*2.3)',
      bloom: 'Understanding',
      tierMult: 1.2,
      criterion: 'Balance outward 11H alliances & 10H zenith with private 4H sanctuary & somatic calm (>= 65)',
      bottleneckExpr: 'IF({TAX}!F{R}>=65,"11H/4H Axis Balanced ("&ROUND({TAX}!F{R},1)&")","Raise 10H/1H Axis mean >= 65 (cur: "&ROUND({TAX}!F{R},1)&")")'
    },
    {
      id: 'ZOD_SKL_07',
      regime: 'FIXED_CELESTIAL',
      cat: 'Celestial Math / Luminaries & Cusps',
      name: 'Luminaries & House Cusp Precision',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$6:$B$16,"P_*")+COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$20:$B$31,"H_*"),23)',
      drivers: 'LUMINARIES_&_HOUSES Layer-0 Registry (11 Bodies + 12 Houses = 23)',
      liveExpr: 'IFERROR(MIN(100,ROUND((C{R}/23)*100,1)),100)',
      targetVal: 80,
      fixedXpExpr: '(175+(MIN(30,C{R})*6))',
      dynExpr: '(F{R}*2.0)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Keep all 23 Layer-0 LUMINARIES_&_HOUSES body & house cusp rows complete (Zero-PII)',
      bottleneckExpr: 'IF({TAX}!C{R}>=23,"All 23 Layer-0 Luminaries & Houses Verified","Complete LUMINARIES_&_HOUSES ("&{TAX}!C{R}&"/23)")'
    },
    {
      id: 'ZOD_SKL_08',
      regime: 'DYNAMIC_TRANSIT',
      cat: 'Dynamic Sky / Transit Radar',
      name: 'Transit Radar & Aspect Timing',
      lhExpr: 'IFERROR(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"?*")-COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"—*"),0)',
      drivers: 'TRANSIT_RADAR (13-Body Aspects) + ZODIAC_RADAR_MOMENTUM',
      liveExpr: 'IFERROR(\'⚖️ SCORING_ENGINE\'!E10,IFERROR(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80)),80))',
      targetVal: 75,
      fixedXpExpr: '110',
      dynExpr: '(F{R}*3.3)',
      bloom: 'Evaluating',
      tierMult: 2.2,
      criterion: 'Track live TRANSIT_RADAR momentum (>= 75) against fixed luminaries without reactivity',
      bottleneckExpr: 'IF({TAX}!F{R}>=75,"Transit Radar Active ("&ROUND({TAX}!F{R},1)&" · "&{TAX}!C{R}&" tight aspects)","Monitor ZODIAC_RADAR_MOMENTUM")'
    },
    {
      id: 'ZOD_SKL_09',
      regime: 'DYNAMIC_TRANSIT',
      cat: 'Dynamic Sky / HD Gate Weather',
      name: 'HD Gate, Line & Conditioning Weather',
      lhExpr: 'IFERROR(VALUE(XLOOKUP("ACTIVE_TRANSIT_CHANNELS_LIST",TRANSIT_RADAR!$B$40:$B$50,TRANSIT_RADAR!$D$40:$D$50,0)),0)',
      drivers: 'TRANSIT_RADAR (HD Conditioning & Channels) + HD_STRATEGY_COHERENCE',
      liveExpr: 'IFERROR(\'⚖️ SCORING_ENGINE\'!E11,IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75))',
      targetVal: 70,
      fixedXpExpr: '130',
      dynExpr: '(F{R}*3.0)',
      bloom: 'Analyzing',
      tierMult: 1.8,
      criterion: 'Calibrate moving HD gate/line & channel weather against fixed chart structure (>= 70)',
      bottleneckExpr: 'IF({TAX}!F{R}>=70,"HD Weather Grounded ("&ROUND({TAX}!F{R},1)&" · "&{TAX}!C{R}&" ch)","Calibrate HD Weather >= 70")'
    },
    {
      id: 'ZOD_SKL_10',
      regime: 'EARNED_EXECUTION',
      cat: 'Earned Execution / WIP & Proof',
      name: 'WIP Ceiling (<= 2) & Law 9 Proof Mastery',
      lhExpr: 'IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$E$6:$E$16,"Capricorn"),4)',
      drivers: 'LUMINARIES_&_HOUSES (Capricorn Rigor) + RUBRIC_MASTER_SCORE + WIP <= 2',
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

function buildZodiacOSWithLuminariesAndHouses5Tab() {
  const ss = resolveZodLHWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const taxLog = buildLHTaxonomyMatrix_(ss);
  const rubLog = buildLHRubricGenerator_(ss);
  const treeLog = buildLHSkillTree_(ss);
  const engLog = buildLHScoringEngine_(ss);
  const lexLog = buildLHLexicon_(ss);
  const calcLog = buildLHCalculationsAndSignals_(ss);
  const metaLog = syncLHModuleMeta_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditLH5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_LUMINARIES_HOUSES_5TAB_LOCKED' : 'ZODIAC_OS_LH_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: ZOD_LH_CFG.SCHEMA_VERSION,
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

function buildLHTaxonomyMatrix_(ss) {
  const tabName = ZOD_LH_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:N1').setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🧬 ZODIAC_OS — LUMINARIES_&_HOUSES + TRANSIT SKILL TAXONOMY MATRIX (LAW 9 · v' + ZOD_LH_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Natal_XP', 'Dynamic_Transit_XP', 'Earned_Execution_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Fixed_Share_Pct',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'Zodiac_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=SUMIF(D6:D17,"FIXED_NATAL_MATH",M6:M17)+SUMIF(D6:D17,"FIXED_CELESTIAL",M6:M17)',
    '=SUMIF(D6:D17,"DYNAMIC_TRANSIT",M6:M17)',
    '=SUMIF(D6:D17,"EARNED_EXECUTION",M6:M17)',
    '=SUM(K6:K17)',
    '=SUM(L6:L17)',
    '=SUM(M6:M17)',
    '=IFERROR(B3/MAX(1,G3),0)',
    '=COUNTIF(H6:H15,">=0")&"/10"',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    ZOD_LH_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.0%');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Zodiac_Skill_Name', 'LH_Count', 'Regime_Type',
    'House_Or_Transit_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_Natal_XP', 'Dynamic_Transit_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = ZOD_LH_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZOD_LH_CFG.SKILLS.length;
    const sk = isCore ? ZOD_LH_CFG.SKILLS[idx] : null;
    const fixedFormula = isCore
      ? ('=IFERROR(ROUND(' + sk.fixedXpExpr.replace(/\{R\}/g, String(r)) + ',0),150)')
      : 0;
    const dynFormula = isCore
      ? ('=IFERROR(ROUND(' + sk.dynExpr.replace(/\{R\}/g, String(r)) + ',0),0)')
      : 0;

    rows.push([
      isCore ? sk.id : ('ZOD_ADDON_' + (idx - ZOD_LH_CFG.SKILLS.length + 1)),
      isCore ? sk.name : '',
      isCore ? ('=' + sk.lhExpr.replace(/\{R\}/g, String(r))) : 0,
      isCore ? sk.regime : 'EARNED_EXECUTION',
      isCore ? sk.drivers : 'Manual / Rubric / LH',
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

  styleLHGrid_(sh, 6, 14);
  applyLHRegimeBadges_(sh.getRange(6, 4, rows.length, 1));
  applyLHDeltaBadges_(sh.getRange(6, 8, rows.length, 1));
  setColWidthsLH_(sh, { 1: 115, 2: 280, 3: 90, 4: 165, 5: 270, 6: 90, 7: 85, 8: 105, 9: 105, 10: 120, 11: 95, 12: 110, 13: 120, 14: 100 });
  return 'Built 10-skill + 2-addon ' + tabName + ' linked to LUMINARIES_&_HOUSES & TRANSIT_RADAR';
}

function buildLHRubricGenerator_(ss) {
  const tabName = ZOD_LH_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:K1').setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📐 ZODIAC_OS — LUMINARIES_&_HOUSES & TRANSIT PROOF RUBRIC (LAW 9 · v' + ZOD_LH_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult',
    'Zodiac_Skill_XP', 'Combined_Zodiac_Pts', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B50,"?*")',
    '=COUNTIF(I6:I50,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"CELESTIAL_SOVEREIGN",IF(E3>=45,"LH_TRANSIT_ALIGNED","CALIBRATING"))',
    50,
    3.0,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0');
  sh.getRange('H3').setNumberFormat('0.00');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_LH_Basis'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = ZOD_LH_CFG.SKILLS.map(function (sk, idx) {
    const r = idx + 6;
    const isLHCountGate = (idx === 6);
    const liveRef = isLHCountGate
      ? '=\'🧬 SKILL_TAXONOMY_MATRIX\'!C' + r
      : '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r;
    const condFormula = isLHCountGate
      ? '(\'🧬 SKILL_TAXONOMY_MATRIX\'!C' + r + '>=23)'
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
      isLHCountGate ? '>= 23 rows' : ('>= ' + sk.targetVal),
      sk.tierMult,
      ctxFormula,
      '=IFERROR(IF(' + condFormula + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + sk.regime + '] ' + sk.bloom + ' (' + sk.tierMult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  sh.getRange(6, 9, rows.length, 1).setHorizontalAlignment('center');

  styleLHGrid_(sh, 6, 11);
  applyLHStatusBadges_(sh.getRange('F3'));
  applyLHStatusBadges_(sh.getRange(6, 9, rows.length, 1));
  setColWidthsLH_(sh, { 1: 115, 2: 280, 3: 350, 4: 135, 5: 105, 6: 105, 7: 95, 8: 110, 9: 115, 10: 105, 11: 280 });
  return 'Built 10-criterion ' + tabName;
}

function buildLHSkillTree_(ss) {
  const tabName = ZOD_LH_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:O1').setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🌳 ZODIAC_OS — LUMINARIES_&_HOUSES & TRANSIT SKILL TREE (LAW 9 · v' + ZOD_LH_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:O2').setValues([[
    'Active_Zodiac_Skills', 'Top_Mastery_Skill', 'Mean_Skill_Level', 'Total_Zodiac_XP',
    'Gauntlets_Cleared', 'Zodiac_Proof_Score', 'Fixed_Natal_XP', 'Dynamic_Transit_XP',
    'Earned_Execution_XP', 'Fixed_Share_Pct', 'LH_Blueprint_Rows', 'Radar_Momentum',
    'Rubric_Proof_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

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
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C12,23)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!E10,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    ZOD_LH_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3:I3').setNumberFormat('#,##0');
  sh.getRange('J3').setNumberFormat('0.0%');
  sh.getRange('K3').setNumberFormat('#,##0');
  sh.getRange('L3:M3').setNumberFormat('0.0');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'House_Or_Domain', 'Zodiac_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP',
    'Level_Progress_Bar', 'Remembering', 'Understanding', 'Applying', 'Analyzing',
    'Evaluating', 'Creating', 'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';
  const rows = [];
  const totalSlots = ZOD_LH_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < ZOD_LH_CFG.SKILLS.length;
    const sk = isCore ? ZOD_LH_CFG.SKILLS[idx] : null;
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
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  sh.getRange(6, 3, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(6, 7, rows.length, 8).setHorizontalAlignment('center');

  styleLHGrid_(sh, 6, 15);
  applyLHTreeFormatting_(sh, 6, rows.length);
  setColWidthsLH_(sh, {
    1: 215, 2: 280, 3: 75, 4: 105, 5: 100, 6: 145,
    7: 105, 8: 110, 9: 95, 10: 95, 11: 95, 12: 95,
    13: 90, 14: 145, 15: 360
  });
  return 'Built 10-skill + 2-addon ' + tabName;
}

function buildLHScoringEngine_(ss) {
  const tabName = ZOD_LH_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';

  sh.getRange('A1:I1').setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('⚖️ ZODIAC_OS — LUMINARIES_&_HOUSES + TRANSIT RADAR & WAVE SCORING ENGINE (LAW 9 · v' + ZOD_LH_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Fixed_Share_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C12),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"LH_RESONANCE",IF(A3>=45,"PROGRESSING","BUILDING")))',
    '=IFERROR(' + taxRef + '!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(' + taxRef + '!H3,0)',
    ZOD_LH_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('0.0%');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Zodiac_Scoring_Component', 'Weight_Pct', 'Raw_Metric_Reading',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100', 'Component_Status',
    'LUMINARIES_&_HOUSES / TRANSIT_RADAR Rule'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const momExpr = '=IFERROR(ROUND(MIN(100,MAX(0,(VALUE(XLOOKUP("SOLAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))*0.70)+(MIN(100,50+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Trine*")*12)+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Sext*")*8)+(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Conj*")*10)-(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Sq*")*5)-(COUNTIF(TRANSIT_RADAR!$H$8:$H$20,"Opp*")*5))*0.30))),1),80)';
  const hdExpr = '=IFERROR(ROUND(MIN(100,MAX(0,(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))*0.50)+(MAX(0,100-(VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",TRANSIT_RADAR!$B$40:$B$50,TRANSIT_RADAR!$D$40:$D$50,50))*0.25))*0.50))),1),75)';

  const compRows = [
    ['ZOD_CMP_01', 'Fixed 10H Solar & Luminary Alignment', 0.25, '=IFERROR(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,""),"")', '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,0)),0)', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', '10H Solar/MC alignment & fixed houses (25% weight)'],
    ['ZOD_CMP_02', '6H Stellium Craft & WIP Ceiling (<= 2)', 0.15, '=IFERROR("WIP "&XLOOKUP("ZODIAC_WIP_COUNT",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$E$2:$E$40,2)&"/2 · Lunar "&ROUND(VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)),1),"")', '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_WIP_STATUS",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,100))+VALUE(XLOOKUP("LUNAR_REGULATION",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,50)))/2,1),70)', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"CONTROLLED","OVER_WIP"))', '6H/12H WIP ceiling compliance & Lunar Regulation (15% weight)'],
    ['ZOD_CMP_03', '9H & 12H Synthesis / Esoteric Coherence', 0.15, '=IFERROR(VALUE(XLOOKUP("NUM_ALIGNMENT_INDEX",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,65)),65)', '=MIN(100,MAX(0,IFERROR(VALUE(D8),0)))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"SYNTHESIZING","SEEDING"))', '9H/12H synthesis & NUM_ALIGNMENT_INDEX coherence (15% weight)'],
    ['ZOD_CMP_04', '1H Ascendant & Somatic Shield', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("DAILY_ENERGY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,40))))/2,1),60)', '=MIN(100,MAX(0,IFERROR(VALUE(D9),0)))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"STEADY","STRAINED"))', '1H Cancer somatic calm (100 - ACUTE_STRESS) & DAILY_ENERGY (15% weight)'],
    ['ZOD_CMP_05A', 'Transit Radar Momentum (Direct Radar)', 0.10, momExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D10),0)))', '=ROUND(C10*E10,2)', 80, '=IF(E10>=85,"SURGING_RADAR",IF(E10>=65,"ACTIVE_RADAR","QUIET_RADAR"))', 'Direct TRANSIT_RADAR 13-body aspects + SOLAR_MOMENTUM (10% weight)'],
    ['ZOD_CMP_05B', 'HD Gate/Line & Aspect Weather', 0.10, hdExpr, '=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))', '=ROUND(C11*E11,2)', 75, '=IF(E11>=G11,"GATE_MET",IF(E11>=55,"ACTIVE_WEATHER","SHIFTING"))', 'Direct TRANSIT_RADAR conditioning load + HD_STRATEGY_COHERENCE (10% weight)'],
    ['ZOD_CMP_06', '10-Skill Tree & Rubric Mastery Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.5),1),0)', '=MIN(100,MAX(0,IFERROR(VALUE(D12),0)))', '=ROUND(C12*E12,2)', 80, '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))', '50% Verified Rubric % + 50% 10-Skill Tree progression (10% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C12').setNumberFormat('0.0%');
  sh.getRange('E6:G12').setNumberFormat('0.0');
  sh.getRange('D8:D12').setNumberFormat('0.0');

  sh.getRange('A13:I13').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric', 'Pts_Adjustment',
    'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(13, 24);

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E10,E11)-50)/25)),3)';

  sh.getRange('A14:I16').setValues([
    [
      'ZOD_MOD_01',
      'Earned Discipline Vs. Transit Spike Guard',
      '+/-5.0 PTS',
      '=ROUND((E7+E9)/2,1)',
      '=IF(D14>=75,5,IF(D14<50,-5,0))',
      '=ROUND(SUM(F6:F12)+E14,2)',
      '75+ / <50',
      '=IF(E14>0,"COHERENCE_BOOST",IF(E14<0,"FRICTION_DRAG","NEUTRAL"))',
      'Rewards earned WIP & somatic control rather than ungrounded transit spikes'
    ],
    [
      'ZOD_WAVE_01',
      'Sky Wave / Transit Radar Harmonic Pulse',
      '=ROUND(1+(D15*0.08),3)',
      waveOscFormula,
      '=ROUND(AVERAGE(E10,E11),1)',
      '=ROUND((SUM(F6:F12)+E14)*C15,2)',
      '[-1..+1]',
      '=IF(D15>=0.6,"CREST_SURGE",IF(D15>=0.15,"RISING_SWELL",IF(D15<=-0.6,"TROUGH_DAMPENING",IF(D15<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
      'Harmonic wave (0.92x–1.08x) driven by Radar Momentum (E10) & HD Weather (E11)'
    ],
    [
      'ZOD_RADAR_SYNC',
      'Transit Radar Freshness & Source Mode',
      '=IF(ISNUMBER(TRANSIT_RADAR!$C$5),"RADAR_LINKED","FALLBACK_MODE")',
      '=E10',
      '=E11',
      '=ROUND(SUM(F6:F12),1)',
      '=IF(AND(ISNUMBER(TRANSIT_RADAR!$C$5),TRANSIT_RADAR!$C$5>2460000),"RADAR_LIVE_MEEUS_JD_"&ROUND(TRANSIT_RADAR!$C$5,1),"CHECK_EPHEMERIS_CLOCK")',
      '=IF(AND(ISNUMBER(TRANSIT_RADAR!$C$5),TRANSIT_RADAR!$C$5>2460000),"RADAR_ACTIVE","CHECK_RADAR_SYNC")',
      'Live Meeus/VSOP87 Julian Day freshness guard on TRANSIT_RADAR!$C$5'
    ]
  ]).setFontWeight('bold');
  sh.getRange('A14:I15').setBackground(ZOD_LH_CFG.PALETTE.KPI_BG);
  sh.getRange('A16:I16').setBackground(ZOD_LH_CFG.PALETTE.ZEBRA_BG);
  sh.setRowHeight(14, 26);
  sh.setRowHeight(15, 26);
  sh.setRowHeight(16, 26);
  sh.getRange('C15').setNumberFormat('0.00"x"');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('D14:F14').setNumberFormat('0.0');
  sh.getRange('E15:F15').setNumberFormat('0.0');
  sh.getRange('D16:F16').setNumberFormat('0.0');

  styleLHGrid_(sh, 6, 9);
  applyLHStatusBadges_(sh.getRange('D3'));
  applyLHStatusBadges_(sh.getRange('H6:H16'));
  setColWidthsLH_(sh, { 1: 120, 2: 280, 3: 115, 4: 225, 5: 125, 6: 125, 7: 145, 8: 170, 9: 360 });
  return 'Built 7-component ' + tabName + ' (100.0%) + ZOD_MOD_01 + ZOD_WAVE_01 + ZOD_RADAR_SYNC';
}

function buildLHLexicon_(ss) {
  const tabName = ZOD_LH_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:G1').setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📖 ZODIAC_OS — LUMINARIES_&_HOUSES & LAW 9 LEXICON (LAW 9 · v' + ZOD_LH_CFG.SCHEMA_VERSION + ')')
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Zodiac_XP', 'Verified_Rubric_XP', 'Zodiac_Proof_Score',
    'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A120,"?*")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    ZOD_LH_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 28);
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Regime_&_Domain', 'Point_Or_Mult_Total', 'Unit_Type',
    'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Definition_&_LH_Basis'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];

  ZOD_LH_CFG.SKILLS.forEach(function (sk, idx) {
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
    'LH_REGISTRY_ROW_COUNT',
    'FIXED_NATAL_MATH / Blueprint',
    '=IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$6:$B$16,"P_*")+COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$20:$B$31,"H_*"),0)',
    'LH_ROWS',
    'Encapsulated in CONFIG_HUB (Zero-PII)',
    'FIXED_ANCHOR',
    'Live Layer-0 row count pulled from LUMINARIES_&_HOUSES (11 bodies + 12 houses = 23)'
  ]);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleLHGrid_(sh, 6, 7);
  applyLHStatusBadges_(sh.getRange(6, 6, rows.length, 1));
  setColWidthsLH_(sh, { 1: 280, 2: 235, 3: 130, 4: 155, 5: 235, 6: 165, 7: 365 });
  return 'Built ' + tabName + ' (' + rows.length + ' entries linked to LUMINARIES_&_HOUSES)';
}

function buildLHCalculationsAndSignals_(ss) {
  let calc = ss.getSheetByName(ZOD_LH_CFG.TABS.CALC) || ss.insertSheet(ZOD_LH_CFG.TABS.CALC);
  calc.clear();
  calc.setHiddenGridlines(true);

  calc.getRange('A1:D1').setValues([[
    'Metric_Key', 'Live_Value', 'Status_Tag', 'Symbiosis_Source'
  ]]).setBackground(ZOD_LH_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const calcRows = [
    ['ZOD_LH_REGISTRY_ROWS', '=IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$6:$B$16,"P_*")+COUNTIF(\'LUMINARIES_&_HOUSES\'!$B$20:$B$31,"H_*"),0)', 'FIXED_NATAL_MATH', 'Live Layer-0 count (11 bodies + 12 houses) from LUMINARIES_&_HOUSES'],
    ['ZOD_LH_6H_BODIES', '=IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 6*"),0)', 'FIXED_NATAL_MATH', 'Live 6H Capricorn stellium count in LUMINARIES_&_HOUSES'],
    ['ZOD_LH_10H_BODIES', '=IFERROR(COUNTIF(\'LUMINARIES_&_HOUSES\'!$H$6:$H$16,"House 10*"),0)', 'FIXED_NATAL_MATH', 'Live 10H Zenith body count in LUMINARIES_&_HOUSES'],
    ['ZODIAC_FIXED_NATAL_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)', 'FIXED_NATAL_MATH', 'Synced with SKILL_TAXONOMY_MATRIX!B3'],
    ['ZODIAC_DYNAMIC_TRANSIT_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)', 'DYNAMIC_TRANSIT', 'Synced with SKILL_TAXONOMY_MATRIX!C3'],
    ['ZODIAC_EARNED_EXECUTION_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)', 'EARNED_EXECUTION', 'Synced with SKILL_TAXONOMY_MATRIX!D3'],
    ['ZODIAC_OS_SKILL_XP_TOTAL', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IF(B8>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Synced with SKILL_TAXONOMY_MATRIX!G3'],
    ['ZODIAC_OS_AVG_SKILL_LEVEL', '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)', '="LVL "&TEXT(B9,"0.00")', 'Synced with SKILL_TREE!C3'],
    ['ZODIAC_OS_RUBRIC_COMPLETION_PCT', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)', '=IF(B10>=75,"HIGH_PROOF","CALIBRATING")', 'Synced with RUBRIC_GENERATOR!E3'],
    ['ZODIAC_SKY_WAVE_MULT', '=\'⚖️ SCORING_ENGINE\'!C15', '=\'⚖️ SCORING_ENGINE\'!H15', 'Synced with SCORING_ENGINE!C15'],
    ['ZODIAC_RADAR_MOMENTUM', '=\'⚖️ SCORING_ENGINE\'!E10', '=\'⚖️ SCORING_ENGINE\'!H10', 'Synced with SCORING_ENGINE!E10'],
    ['ZODIAC_RADAR_FRESHNESS', '=\'⚖️ SCORING_ENGINE\'!G16', '=\'⚖️ SCORING_ENGINE\'!H16', 'Synced with SCORING_ENGINE!G16'],
    ['ZODIAC_OS_ENGINE_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', 'Synced with SCORING_ENGINE!A3'],
    ['ZODIAC_OS_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IF(B15>=70,"PROVEN_IN_ACTION",IF(B15>=45,"BUILDING_PROOF","SEEDING"))', 'Synced with SCORING_ENGINE!F3']
  ];
  calc.getRange(2, 1, calcRows.length, 4).setValues(calcRows);

  const out = ss.getSheetByName(ZOD_LH_CFG.TABS.OUT);
  if (out && out.getLastRow() >= 2) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const patch = function (key, eF, fF, gF) {
      const idx = keys.indexOf(key);
      if (idx === -1) return;
      const r = idx + 2;
      out.getRange(r, 5, 1, 4).setValues([[eF.replace(/\{R\}/g, String(r)), fF.replace(/\{R\}/g, String(r)), gF.replace(/\{R\}/g, String(r)), '=NOW()']]);
    };
    patch('ZODIAC_OS_SKILL_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IFERROR(MIN(100,ROUND(E{R}/60,1)),0)', '=IF(E{R}>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")');
    patch('ZODIAC_OS_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=E{R}', '=IF(E{R}>=70,"PROVEN_IN_ACTION",IF(E{R}>=45,"BUILDING_PROOF","SEEDING"))');
    patch('ZODIAC_SKY_WAVE_MULT', '=\'⚖️ SCORING_ENGINE\'!C15', '=ROUND(((\'⚖️ SCORING_ENGINE\'!D15+1)/2)*100,1)', '=\'⚖️ SCORING_ENGINE\'!H15');
    patch('ZODIAC_RADAR_MOMENTUM', '=\'⚖️ SCORING_ENGINE\'!E10', '=E{R}', '=\'⚖️ SCORING_ENGINE\'!H10');
  }

  return 'Synced 14-row CALCULATIONS & preserved SIGNALS_OUT rows 2–24';
}

function syncLHModuleMeta_(ss, nowStr) {
  const meta = ss.getSheetByName(ZOD_LH_CFG.TABS.META);
  if (!meta) return 'MODULE_META not found';
  const lr = meta.getLastRow();
  if (lr >= 2) {
    const keys = meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_LH_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine · LUMINARIES_&_HOUSES + Transit Radar + Sky Wave])');
    setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_LH_RADAR_WAVE_SYMBIOSIS');
  }
  return 'Updated MODULE_META to v' + ZOD_LH_CFG.SCHEMA_VERSION;
}

function auditLH5TabSymbiosis_(ss) {
  const tabNames = [
    ZOD_LH_CFG.TABS.TREE, ZOD_LH_CFG.TABS.TAX, ZOD_LH_CFG.TABS.RUB,
    ZOD_LH_CFG.TABS.LEX, ZOD_LH_CFG.TABS.ENG, ZOD_LH_CFG.TABS.CALC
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

  const taxXp = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(ZOD_LH_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function styleLHGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : ZOD_LH_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, ZOD_LH_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function applyLHRegimeBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['FIXED_NATAL_MATH', 'FIXED_CELESTIAL'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_LH_CFG.PALETTE.BLUE_BG)
      .setFontColor(ZOD_LH_CFG.PALETTE.BLUE_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('DYNAMIC_TRANSIT')
    .setBackground(ZOD_LH_CFG.PALETTE.AMBER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.AMBER_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('EARNED_EXECUTION')
    .setBackground(ZOD_LH_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function applyLHDeltaBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberGreaterThanOrEqualTo(0)
    .setBackground(ZOD_LH_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenNumberLessThan(0)
    .setBackground(ZOD_LH_CFG.PALETTE.RED_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.RED_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function applyLHTreeFormatting_(sh, startRow, numRows) {
  const bloomRange = sh.getRange(startRow, 7, numRows, 6);
  const statusRange = sh.getRange(startRow, 14, numRows, 1);
  const rules = [];

  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=TRUE')
    .setBackground(ZOD_LH_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([bloomRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=G' + startRow + '=FALSE')
    .setBackground(ZOD_LH_CFG.PALETTE.SLATE_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SLATE_FG)
    .setRanges([bloomRange])
    .build());

  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('SOVEREIGN_MASTER')
    .setBackground(ZOD_LH_CFG.PALETTE.AMBER_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.AMBER_FG)
    .setBold(true)
    .setRanges([statusRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('ADEPT')
    .setBackground(ZOD_LH_CFG.PALETTE.GREEN_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([statusRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('PRACTITIONER')
    .setBackground(ZOD_LH_CFG.PALETTE.BLUE_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.BLUE_FG)
    .setBold(true)
    .setRanges([statusRange])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('NOVICE')
    .setBackground(ZOD_LH_CFG.PALETTE.SLATE_BG)
    .setFontColor(ZOD_LH_CFG.PALETTE.SLATE_FG)
    .setBold(true)
    .setRanges([statusRange])
    .build());

  sh.setConditionalFormatRules(rules);
}

function applyLHStatusBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['VERIFIED', 'GATE_MET', 'COHERENCE_BOOST', 'MASTERED', 'LH_RESONANCE', 'CELESTIAL_SOVEREIGN', 'SURGING_RADAR', 'ACTIVE_RADAR', 'RADAR_ACTIVE', 'SOVEREIGN_MASTER', 'ADEPT', 'PASSIVE_XP_ACTIVE', 'PROVEN_IN_ACTION', 'FIXED_ANCHOR', 'AT_CEILING', 'TRINE_SURGE', 'CREST_SURGE', 'RISING_SWELL', 'LIVE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_LH_CFG.PALETTE.GREEN_BG)
      .setFontColor(ZOD_LH_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['PENDING', 'PROGRESSING', 'ALIGNED', 'CONTROLLED', 'SYNTHESIZING', 'STEADY', 'LH_TRANSIT_ALIGNED', 'ACTIVE_WEATHER', 'QUIET_RADAR', 'EQUILIBRIUM', 'FALLING_TIDE', 'BUILDING_PROOF', 'GATE_SPEC', 'NEUTRAL', 'NEUTRAL_TRANSIT', 'NEW_MOON_RESET'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_LH_CFG.PALETTE.AMBER_BG)
      .setFontColor(ZOD_LH_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['CALIBRATING', 'OVER_WIP', 'STRAINED', 'SHIFTING', 'FRICTION_DRAG', 'TROUGH_DAMPENING', 'SEEDING', 'BUILDING', 'NOVICE'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(ZOD_LH_CFG.PALETTE.RED_BG)
      .setFontColor(ZOD_LH_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function setColWidthsLH_(sh, widthsMap) {
  Object.keys(widthsMap).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widthsMap[c]);
  });
}

function resolveZodLHWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(ZOD_LH_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < ZOD_LH_CFG.TITLE_HINTS.length; i++) {
    const hint = ZOD_LH_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');
}
