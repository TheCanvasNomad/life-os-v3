/**
 * ============================================================================
 * LIFE OS v3.7.0 — HUMAN DESIGN OS 5-TAB SYMBIOTIC ENGINE & SKY TRANSIT SYNC
 * File: scripts/gas/build_and_sync_human_design_os_5tab.gs
 * Target Workbook: LifeOS :: Brick :: Human_Design_OS (fallback: Human_Design_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Human_Design_OS (v3.2.0 -> v3.7.0):
 *  - Verified real live tab & column layouts:
 *      * Dashboard tab is `💠 HD_DASHBOARD` (not `💎 HD_DASHBOARD`)
 *      * `CONTEXT_IN` stores live numeric scores in Col B (`B2:B19`: VITAL_HP,
 *        VITAL_MANA, VITAL_STAMINA, VITAL_COHERENCE, ACUTE_STRESS, ZODIAC_ALIGNMENT,
 *        TRANSIT_HD_SPLIT_BRIDGE, TRANSIT_HD_CONDITIONING_LOAD, ZODIAC_WIP_COUNT,
 *        RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET) — never overwrites Hub relays
 *      * `SIGNALS_OUT` preserves existing 5-col rows R2:R6 & R15:R17 (scores in
 *        Col C: HD_STRATEGY_COHERENCE, HD_AUTHORITY_CLARITY, HD_BIO_READINESS,
 *        HD_ALIGNMENT_RATE) and existing 10-col Law 9 bus keys R18:R19
 *        (`HUMAN_DESIGN_OS_SKILL_XP`, `HUMAN_DESIGN_OS_PROOF_SCORE`), plus adds
 *        R20:R21 (`HD_ENGINE_SCORE`, `HD_SKY_WAVE_MULT`) for Feed_Hub R632:R633
 *  - Fixed draft bugs:
 *      * `ReferenceError: errors is not defined` -> `formulaErrors`
 *      * Missing leading `=` on `HD_WAVE_01!C14` (`waveMultExpr`)
 *      * Circular dependency on `HD_SKL_10` (reads `RUBRIC_MASTER_SCORE` instead
 *        of self-referencing `HD_PROOF_SCORE`)
 *      * Law 8 zero merged cells across all 5 tabs (`TREE!C3` Mean Lvl,
 *        `TREE!D3` Total XP, `TREE!E3` Gauntlets, `TREE!F3` Proof Score)
 *      * Live `=NOW()` timestamps & bounded `RUBRIC_MULTIPLIER_NET` (`1.00x–1.50x`)
 *        on `📐 RUBRIC_GENERATOR!H6:H15`.
 * ============================================================================
 */

const HD_OS_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: Human_Design_OS',
    'LifeOS :: Brick :: Human_Design_Os',
    'Human_Design_OS',
    'HUMAN_DESIGN_OS'
  ],
  PROP_KEY: 'HUMAN_DESIGN_OS_ID',
  SCHEMA_VERSION: '3.7.0',
  TABS: {
    HUD: '💠 HD_DASHBOARD',
    ADV: 'ADVISORY_MATRIX',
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
    KPI_BG: '#F1F5F9',
    ACCENT_BG: '#EEF2FF',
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
      id: 'HD_SKL_01',
      regime: 'FIXED_HD_BLUEPRINT',
      cat: 'Projector Strategy / Invitation',
      drivers: 'Projector Type + SIGNALS_OUT!HD_STRATEGY_COHERENCE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)),100)',
      targetVal: 75,
      fixedXpExpr: '240',
      dynExpr: '(F6*2.8)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Wait for recognition & invitation before expending high-output guidance (>= 75)',
      bottleneckExpr: 'IF(F6>=75,"Projector Strategy & Invitation Aligned","Guard against uninvited effort (cur: "&ROUND(F6,1)&")")'
    },
    {
      id: 'HD_SKL_02',
      regime: 'FIXED_HD_BLUEPRINT',
      cat: 'Splenic Authority / Present Instinct',
      drivers: 'Defined Spleen (18.1▲, 44) + SIGNALS_OUT!HD_AUTHORITY_CLARITY',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)),100)',
      targetVal: 75,
      fixedXpExpr: '235',
      dynExpr: '(F7*2.8)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Honor instant present-moment Splenic discernment & flaw detection (>= 75)',
      bottleneckExpr: 'IF(F7>=75,"Splenic Inner Authority Clear","Trust present-moment Splenic signal (cur: "&ROUND(F7,1)&")")'
    },
    {
      id: 'HD_SKL_03',
      regime: 'FIXED_HD_BLUEPRINT',
      cat: '1/3 Profile / Investigator & Martyr',
      drivers: '1/3 Profile + Channel 43-23 & CONTEXT_IN!ZODIAC_ALIGNMENT',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7)),71.7)',
      targetVal: 70,
      fixedXpExpr: '220',
      dynExpr: '(F8*2.6)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Combine 1/3 investigative depth & experiential trial-and-error (>= 70)',
      bottleneckExpr: 'IF(F8>=70,"1/3 Investigator & Trial/Error Grounded","Refine 1/3 synthesis (cur: "&ROUND(F8,1)&")")'
    },
    {
      id: 'HD_SKL_04',
      regime: 'FIXED_CELESTIAL',
      cat: 'Defined Centers / Ajna, Throat, Spleen, Root',
      drivers: '4 Defined / 5 Undefined Centers + SIGNALS_OUT!HD_BIO_READINESS',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)),100)',
      targetVal: 75,
      fixedXpExpr: '215',
      dynExpr: '(F9*2.6)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Keep defined Ajna/Throat/Spleen/Root & PHS Calm/Valleys bio-readiness steady (>= 75)',
      bottleneckExpr: 'IF(F9>=75,"Defined Centers & PHS Steady","Protect Calm/Valleys environment (cur: "&ROUND(F9,1)&")")'
    },
    {
      id: 'HD_SKL_05',
      regime: 'EARNED_EXECUTION',
      cat: 'Open Conditioning / Head, G, Heart, Sacral, SP',
      drivers: 'SIGNALS_OUT!HD_ALIGNMENT_RATE + Law 5 WIP <= 2',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75))+IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))<=2,100,MAX(0,100-(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))-2)*35)))/2,1),85)',
      targetVal: 70,
      fixedXpExpr: '185',
      dynExpr: '(F10*3.1)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Release mental urgency, Ego proving & Sacral hustle in open centers (>= 70)',
      bottleneckExpr: 'IF(F10>=70,"Open-Center Conditioning Reconciled","Audit open centers for Not-Self pressure (cur: "&ROUND(F10,1)&")")'
    },
    {
      id: 'HD_SKL_06',
      regime: 'FIXED_CELESTIAL',
      cat: 'Incarnation Cross / RAX of Service',
      drivers: 'Right Angle Cross of Service (17/18 | 58/52) + VITAL_COHERENCE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,85)),85)',
      targetVal: 70,
      fixedXpExpr: '210',
      dynExpr: '(F11*2.5)',
      bloom: 'Understanding',
      mult: 1.2,
      criterion: 'Align service & systemic correction (RAX of Service) with invited recognition (>= 70)',
      bottleneckExpr: 'IF(F11>=70,"RAX of Service Alignment Active","Anchor service to invited windows (cur: "&ROUND(F11,1)&")")'
    },
    {
      id: 'HD_SKL_07',
      regime: 'FIXED_HD_BLUEPRINT',
      cat: 'Advisory Matrix / Non-Sacral Energy Pacing',
      drivers: '5-State Advisory Matrix + VITAL_HP & VITAL_STAMINA',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("VITAL_HP",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,75))+VALUE(XLOOKUP("VITAL_STAMINA",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,70)))/2,1),72.5)',
      targetVal: 75,
      fixedXpExpr: '175',
      dynExpr: '(F12*2.5)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Match daily action intensity to Projector energy state & non-Sacral pacing (>= 75)',
      bottleneckExpr: 'IF(F12>=75,"Advisory State Pacing Active","PRIORITY FIX: Raise Vital HP/Stamina avg >= 75 (cur: "&ROUND(F12,1)&")")'
    },
    {
      id: 'HD_SKL_08',
      regime: 'DYNAMIC_SKY_TRANSIT',
      cat: 'Sky Transits / Sun, Earth & Moon Gates',
      drivers: 'CONTEXT_IN!TRANSIT_HD_SUN_EARTH, MOON_GATE & SPLIT_BRIDGE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("TRANSIT_HD_SPLIT_BRIDGE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100)),100)',
      targetVal: 75,
      fixedXpExpr: '120',
      dynExpr: '(F13*3.4)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Track live sky transit gates & split bridging without letting weather hijack authority (>= 75)',
      bottleneckExpr: 'IF(F13>=75,"Sky Transit Split Bridge Tracked ("&ROUND(F13,1)&")","Monitor TRANSIT_HD_SPLIT_BRIDGE")'
    },
    {
      id: 'HD_SKL_09',
      regime: 'DYNAMIC_SKY_TRANSIT',
      cat: 'Sky Wave / Harmonic Resonance Pulse',
      drivers: 'CONTEXT_IN!TRANSIT_HD_CONDITIONING_LOAD + ZODIAC_ALIGNMENT',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7))+VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100)))/2,1),85.9)',
      targetVal: 70,
      fixedXpExpr: '130',
      dynExpr: '(F14*3.1)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Ride the harmonic sky wave smoothly while preserving fixed Projector/Splenic clarity (>= 70)',
      bottleneckExpr: 'IF(F14>=70,"Sky Wave & Conditioning Synced","Calibrate Sky Resonance >= 70 (cur: "&ROUND(F14,1)&")")'
    },
    {
      id: 'HD_SKL_10',
      regime: 'EARNED_EXECUTION',
      cat: 'Earned Proof / WIP <= 2 & Law 9 Mastery',
      drivers: 'CONTEXT_IN!RUBRIC_MASTER_SCORE + Law 5 WIP <= 2',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,66.5)),66.5)',
      targetVal: 65,
      fixedXpExpr: '150',
      dynExpr: '(F15*3.5)+(IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))<=2,100,50)*1.2)',
      bloom: 'Creating',
      mult: 3.0,
      criterion: 'Sustain active WIP <= 2 & ecosystem RUBRIC_MASTER_SCORE >= 65 with zero parity errors',
      bottleneckExpr: 'IF(F15>=70,"PROVEN_IN_ACTION Locked","Cross-Pillar Proof Active ("&ROUND(F15,1)&")")'
    }
  ]
};

function buildHumanDesignOS5TabAndSkySync() {
  const ss = resolveHDWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const taxLog = buildHDTaxonomyMatrix_(ss);
  const rubLog = buildHDRubricGenerator_(ss);
  const treeLog = buildHDSkillTree_(ss);
  const engLog = buildHDScoringEngine_(ss);
  const lexLog = buildHDLexicon_(ss);
  const calcLog = buildHDCalculationsAndSignals_(ss);
  const metaLog = updateHDModuleMeta_(ss, nowStr);

  SpreadsheetApp.flush();

  const audit = auditHD5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'HUMAN_DESIGN_OS_5TAB_SKY_SYNC_LOCKED' : 'HD_OS_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: HD_OS_CFG.SCHEMA_VERSION,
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

function buildHDTaxonomyMatrix_(ss) {
  const tabName = HD_OS_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  styleUnmergedHDBanner_(sh, 1, 14, '🧬 HUMAN_DESIGN_OS — PROJECTOR BLUEPRINT & SKY TRANSIT TAXONOMY (LAW 9 · v' + HD_OS_CFG.SCHEMA_VERSION + ')', 'LAW 9 LIVE');

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_HD_XP', 'Dynamic_Sky_XP', 'Earned_Exec_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Fixed_Share_Pct',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'HD_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(HD_OS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=SUMIF(D6:D17,"FIXED_HD_BLUEPRINT",M6:M17)+SUMIF(D6:D17,"FIXED_CELESTIAL",M6:M17)',
    '=SUMIF(D6:D17,"DYNAMIC_SKY_TRANSIT",M6:M17)',
    '=SUMIF(D6:D17,"EARNED_EXECUTION",M6:M17)',
    '=SUM(K6:K17)',
    '=SUM(L6:L17)',
    '=SUM(M6:M17)',
    '=IFERROR(B3/MAX(1,G3),0)',
    '=COUNTIF(H6:H15,">=0")&"/10"',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    HD_OS_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(HD_OS_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.0%');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'HD_Skill_Name', 'Blueprint_Weight_Ref', 'Regime_Type',
    'Design_&_Sky_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_HD_XP', 'Dynamic_Sky_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = HD_OS_CFG.SKILLS.length + 2;
  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < HD_OS_CFG.SKILLS.length;
    const sk = isCore ? HD_OS_CFG.SKILLS[idx] : null;
    rows.push([
      isCore ? sk.id : ('HD_ADDON_' + (idx - HD_OS_CFG.SKILLS.length + 1)),
      isCore ? sk.cat : '',
      isCore ? (sk.regime === 'DYNAMIC_SKY_TRANSIT' ? '=\'⚖️ SCORING_ENGINE\'!C14' : 1.0) : 0,
      isCore ? sk.regime : 'EARNED_EXECUTION',
      isCore ? sk.drivers : 'Manual / Rubric / HD',
      isCore ? ('=' + sk.liveExpr) : '',
      isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      isCore ? ('=IFERROR(ROUND(' + sk.fixedXpExpr + ',0),150)') : 0,
      isCore ? ('=IFERROR(ROUND(' + sk.dynExpr + ',0),0)') : 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))',
      0,
      '=IF(B' + r + '="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
      '=IF(B' + r + '="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
    ]);
  }

  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  sh.getRange(6, 3, rows.length, 1).setNumberFormat('0.00');
  sh.getRange(6, 6, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 9, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 14, rows.length, 1).setNumberFormat('0.0%');
  styleHDGrid_(sh, 6, 14);
  return 'Built 10-skill + 2-addon ' + tabName;
}

function buildHDRubricGenerator_(ss) {
  const tabName = HD_OS_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  styleUnmergedHDBanner_(sh, 1, 11, '📐 HUMAN_DESIGN_OS — PROJECTOR AUTHORITY & SKY TRANSIT PROOF RUBRIC (LAW 9 · v' + HD_OS_CFG.SCHEMA_VERSION + ')', 'RUBRIC GOV LINKED');

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult',
    'HD_Skill_XP', 'Combined_HD_Pts', 'Last_Synced_UTC'
  ]]).setBackground(HD_OS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:K3').setValues([[
    '=COUNTA(B6:B50)',
    '=COUNTIF(I6:I50,"VERIFIED")',
    '=COUNTA(B6:B50)-COUNTIF(I6:I50,"VERIFIED")',
    '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"PROJECTOR_SOVEREIGN",IF(E3>=45,"AUTHORITY_ALIGNED","CALIBRATING"))',
    50, 3.0,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(HD_OS_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_HD_Basis'
  ]]).setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = HD_OS_CFG.SKILLS.map(function (sk, idx) {
    const r = idx + 6;
    const ctxFormula = (sk.regime === 'DYNAMIC_SKY_TRANSIT')
      ? '=IFERROR(ROUND(MIN(1.50,MAX(1.00,IF(VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,80))>=85,1.05,1.00)*VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,1.05)))),2),1.05)'
      : '=IFERROR(ROUND(MIN(1.50,MAX(1.00,VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,1.05)))),2),1.05)';
    return [
      'HD_RUB_' + String(idx + 1).padStart(2, '0'),
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.criterion,
      sk.bloom,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r,
      '>= ' + sk.targetVal,
      sk.mult,
      ctxFormula,
      '=IFERROR(IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r + '>=' + sk.targetVal + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + sk.regime + '] ' + sk.bloom + ' (' + sk.mult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  styleHDGrid_(sh, 6, 11);
  return 'Built 10-criterion ' + tabName;
}

function buildHDSkillTree_(ss) {
  const tabName = HD_OS_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  styleUnmergedHDBanner_(sh, 1, 15, '🌳 HUMAN_DESIGN_OS — PROJECTOR & SKY TRANSIT SKILL TREE (LAW 9 · v' + HD_OS_CFG.SCHEMA_VERSION + ')', 'LAW 8 UNMERGED');

  sh.getRange('A2:O2').setValues([[
    'Active_HD_Skills', 'Top_Mastery_Skill', 'Mean_Skill_Level', 'Total_HD_XP',
    'Gauntlets_Cleared', 'HD_Proof_Score', 'Fixed_HD_XP', 'Dynamic_Sky_XP',
    'Earned_Exec_XP', 'Fixed_Share_Pct', 'Defined_Centers', 'Split_Bridge_Score',
    'Rubric_Proof_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(HD_OS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D17))',
    '=SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTA(B6:B15)*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!H3,0)',
    '4 / 9 Defined',
    '=IFERROR(VALUE(XLOOKUP("TRANSIT_HD_SPLIT_BRIDGE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100)),100)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    HD_OS_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(HD_OS_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:O5').setValues([[
    'HD_Domain', 'HD_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP', 'Level_Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating',
    'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  for (let idx = 0; idx < HD_OS_CFG.SKILLS.length + 2; idx++) {
    const r = 6 + idx;
    const isCore = idx < HD_OS_CFG.SKILLS.length;
    const sk = isCore ? HD_OS_CFG.SKILLS[idx] : null;
    const bn = isCore
      ? ('=' + sk.bottleneckExpr.replace(/F\d+/g, '\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r))
      : '=IF(B' + r + '="","Add custom skill in SKILL_TAXONOMY_MATRIX","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? sk.regime : 'Custom / Add-On',
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < 6; b++) {
      rowArr.push('=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED")>0))');
    }
    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(bn);
    rows.push(rowArr);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  styleHDGrid_(sh, 6, 15);
  return 'Built 10-skill + 2-addon ' + tabName;
}

function buildHDScoringEngine_(ss) {
  const tabName = HD_OS_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  const stRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';

  styleUnmergedHDBanner_(sh, 1, 9, '⚖️ HUMAN_DESIGN_OS — PROJECTOR AUTHORITY, SKY TRANSIT & WAVE ENGINE (LAW 9 · v' + HD_OS_CFG.SCHEMA_VERSION + ')', '100.0% WT');

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Fixed_Share_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(HD_OS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,F14)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"PROJECTOR_ALIGNED",IF(A3>=45,"PROGRESSING","BUILDING")))',
    '=IFERROR(' + taxRef + '!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(' + taxRef + '!H3,0)',
    HD_OS_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(HD_OS_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'HD_Scoring_Component', 'Weight_Pct', 'Raw_Metric_Score',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100', 'Component_Status',
    'Projector Blueprint / Sky Transit Rule'
  ]]).setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    ['HD_CMP_01', 'Fixed Projector Strategy & Splenic Authority', 0.25, '=IFERROR(ROUND((VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100))+VALUE(XLOOKUP("HD_AUTHORITY_CLARITY",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)))/2,1),100)', '=MIN(100,MAX(0,D6))', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Fixed Projector strategy & Splenic inner authority (25.0% weight)'],
    ['HD_CMP_02', 'Open-Center Conditioning & WIP <= 2 Guard', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("HD_ALIGNMENT_RATE",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,75))+IF(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))<=2,100,MAX(0,100-(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,2))-2)*35)))/2,1),87.5)', '=MIN(100,MAX(0,D7))', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=55,"DECONDITIONED","OVER_WIP"))', 'Open-center alignment rate & Law 5 WIP <= 2 guard (15.0% weight)'],
    ['HD_CMP_03', '1/3 Profile, Defined Centers & PHS Readiness', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7))+VALUE(XLOOKUP("HD_BIO_READINESS",SIGNALS_OUT!$A$2:$A$17,SIGNALS_OUT!$C$2:$C$17,100)))/2,1),85.9)', '=MIN(100,MAX(0,D8))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=55,"COHERENT","SEEDING"))', '1/3 profile, defined centers & PHS Calm/Valleys readiness (15.0% weight)'],
    ['HD_CMP_04', 'Somatic Shield & Non-Sacral Energy Pacing', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("VITAL_HP",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,75))+VALUE(XLOOKUP("VITAL_STAMINA",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,70))+MAX(0,100-VALUE(XLOOKUP("ACUTE_STRESS",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,60))))/3,1),61.7)', '=MIN(100,MAX(0,D9))', '=ROUND(C9*E9,2)', 75, '=IF(E9>=G9,"GATE_MET",IF(E9>=55,"STEADY","STRAINED"))', 'Non-Sacral pacing: Vital HP, Stamina & Somatic Calm (100 - ACUTE_STRESS) (15.0% weight)'],
    ['HD_CMP_05', 'Sky Transit Radar & HD Gate Weather', 0.15, '=IFERROR(ROUND((VALUE(XLOOKUP("TRANSIT_HD_SPLIT_BRIDGE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100))+VALUE(XLOOKUP("TRANSIT_HD_CONDITIONING_LOAD",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,100))+VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,71.7)))/3,1),90.6)', '=MIN(100,MAX(0,D10))', '=ROUND(C10*E10,2)', 80, '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"ACTIVE_SKY","SHIFTING"))', 'Hub-relayed sky transits: Split Bridge, Conditioning Load & Solar Alignment (15.0% weight)'],
    ['HD_CMP_06', 'HD Skill Tree & Rubric Mastery Index', 0.15, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.5)+(MIN(100,AVERAGE(' + stRef + '!C6:C15)*20)*0.5),1),0)', '=MIN(100,MAX(0,D11))', '=ROUND(C11*E11,2)', 80, '=IF(E11>=G11,"GATE_MET",IF(E11>=50,"PROGRESSING","SEEDING"))', '50% Verified HD Rubric % + 50% 10-Skill Tree progression (15.0% weight)']
  ];
  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);

  sh.getRange('A12:I12').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric',
    'Pts_Adjustment', 'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(HD_OS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const waveOscFormula = '=ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E10)-50)/25)),3)';
  sh.getRange('A13:I14').setValues([
    [
      'HD_MOD_01', 'Projector Authority Vs. Sky Conditioning Guard', '+/-5.0 PTS',
      '=ROUND((E7+E9)/2,1)', '=IF(D13>=75,5,IF(D13<50,-5,0))', '=ROUND(SUM(F6:F11)+E13,2)',
      '75+ / <50', '=IF(E13>0,"AUTHORITY_BOOST",IF(E13<0,"CONDITIONING_DRAG","NEUTRAL"))',
      'Rewards clean Projector/WIP boundaries rather than sky conditioning spikes'
    ],
    [
      'HD_WAVE_01', 'Sky Wave / Harmonic Transit Pulse', '=ROUND(1+(D14*0.08),3)',
      waveOscFormula, '=ROUND(AVERAGE(E6,E10),1)', '=ROUND((SUM(F6:F11)+E13)*C14,2)',
      '[-1..+1]', '=IF(D14>=0.6,"CREST_SURGE",IF(D14>=0.15,"RISING_SWELL",IF(D14<=-0.6,"TROUGH_DAMPENING",IF(D14<=-0.15,"FALLING_TIDE","EQUILIBRIUM"))))',
      'Harmonic sky wave (0.92x–1.08x) around fixed Projector/Splenic baseline'
    ]
  ]).setFontWeight('bold').setBackground(HD_OS_CFG.PALETTE.ACCENT_BG);

  styleHDGrid_(sh, 6, 9);
  return 'Built 6-component ' + tabName + ' (100.0%) + HD_MOD_01 + HD_WAVE_01 pulse';
}

function buildHDLexicon_(ss) {
  const tabName = HD_OS_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  styleUnmergedHDBanner_(sh, 1, 7, '📖 HUMAN_DESIGN_OS — PROJECTOR & SKY TRANSIT LEXICON (LAW 9 · v' + HD_OS_CFG.SCHEMA_VERSION + ')', 'LAW 9 LIVE');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_HD_XP', 'Verified_Rubric_XP', 'HD_Proof_Score',
    'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(HD_OS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A120)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    HD_OS_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(HD_OS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term_Or_Skill', 'Regime_&_Domain', 'Point_Or_Mult_Total',
    'Unit_Type', 'Live_Level_Or_Value', 'Status_Tag', 'Canonical_Definition_&_HD_Basis'
  ]]).setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  HD_OS_CFG.SKILLS.forEach(function (sk, idx) {
    const r = 6 + idx;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.regime + ' / ' + sk.cat,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0)',
      'PASSIVE_HD_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$C$6:$C$17,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$M$6:$M$17,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$N$6:$N$17,"NOVICE"),"NOVICE")',
      sk.criterion
    ]);
  });

  const busKeys = [
    ['HUMAN_DESIGN_OS_SKILL_XP', 'LAW_9_XP / Total', 'TOTAL_HD_XP', 'Combined passive XP across 10-skill HD tree'],
    ['HUMAN_DESIGN_OS_PROOF_SCORE', 'LAW_9_PROOF / Composite', 'SCORE_0_100', 'Composite HD proof score from SCORING_ENGINE'],
    ['HD_ENGINE_SCORE', 'LAW_9_ENGINE / Composite', 'SCORE_0_100', 'Weighted HD + sky transit score'],
    ['HD_SKY_WAVE_MULT', 'DYNAMIC_SKY_TRANSIT / Wave', 'WAVE_MULT (0.92x–1.08x)', 'Harmonic sky wave multiplier around fixed blueprint']
  ];
  busKeys.forEach(function (hk) {
    rows.push([
      hk[0], hk[1],
      '=IFERROR(VALUE(XLOOKUP("' + hk[0] + '",SIGNALS_OUT!$A$18:$A$30,SIGNALS_OUT!$E$18:$E$30,0)),0)',
      hk[2],
      '=IFERROR(VALUE(XLOOKUP("' + hk[0] + '",SIGNALS_OUT!$A$18:$A$30,SIGNALS_OUT!$F$18:$F$30,0)),0)',
      '=IFERROR(XLOOKUP("' + hk[0] + '",SIGNALS_OUT!$A$18:$A$30,SIGNALS_OUT!$G$18:$G$30,"LIVE"),"LIVE")',
      hk[3]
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
    'RUBRIC_GOVERNOR_SYMBIOSIS', 'EARNED_EXECUTION / Core Bridge',
    '=IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,66.5)),66.5)',
    'GOV_SCORE_&_MULT',
    '=IFERROR(ROUND(MIN(1.50,MAX(1.00,VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,1.05)))),2),1.05)',
    'SYMBIOSIS_ACTIVE',
    'Live Hub-relayed Rubric_Governor sovereignty score & bounded XP multiplier'
  ]);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleHDGrid_(sh, 6, 7);
  return 'Built ' + tabName + ' (' + rows.length + ' entries)';
}

function buildHDCalculationsAndSignals_(ss) {
  let calc = ss.getSheetByName(HD_OS_CFG.TABS.CALC);
  if (!calc) calc = ss.insertSheet(HD_OS_CFG.TABS.CALC); else calc.clear();

  calc.getRange('A1:D1').setValues([[
    'Metric_Key', 'Live_Value', 'Status_Tag', 'Symbiosis_Source'
  ]]).setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const calcRows = [
    ['HD_FIXED_BLUEPRINT_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)', 'FIXED_HD_BLUEPRINT', 'Synced with SKILL_TAXONOMY_MATRIX!B3'],
    ['HD_DYNAMIC_SKY_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)', 'DYNAMIC_SKY_TRANSIT', 'Synced with SKILL_TAXONOMY_MATRIX!C3'],
    ['HD_EARNED_EXECUTION_XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)', 'EARNED_EXECUTION', 'Synced with SKILL_TAXONOMY_MATRIX!D3'],
    ['HD_SKILL_XP_TOTAL', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IF(B5>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Synced with SKILL_TAXONOMY_MATRIX!G3'],
    ['HD_AVG_SKILL_LEVEL', '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)', '="LVL "&TEXT(B6,"0.00")', 'Synced with SKILL_TREE!C3'],
    ['HD_RUBRIC_COMPLETION_PCT', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)', '=IF(B7>=75,"HIGH_PROOF","CALIBRATING")', 'Synced with RUBRIC_GENERATOR!E3'],
    ['HD_SKY_WAVE_MULT', '=\'⚖️ SCORING_ENGINE\'!C14', '=\'⚖️ SCORING_ENGINE\'!H14', 'Synced with SCORING_ENGINE!C14'],
    ['HD_ENGINE_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', 'Synced with SCORING_ENGINE!A3'],
    ['HD_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IF(B10>=70,"PROVEN_IN_ACTION",IF(B10>=45,"BUILDING_PROOF","SEEDING"))', 'Synced with SCORING_ENGINE!F3'],
    ['HD_RUBRIC_GOV_XP_MULT', '=IFERROR(ROUND(MIN(1.50,MAX(1.00,VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$B$2:$B$30,1.05)))),2),1.05)', 'BOUNDED_1.00x_1.50x', 'Hub-relayed Rubric_Governor multiplier']
  ];
  calc.getRange(2, 1, calcRows.length, 4).setValues(calcRows);

  // Preserve SIGNALS_OUT R2:R17 intact; update Law 9 10-col bus rows R18:R21 with live =NOW()
  const out = ss.getSheetByName(HD_OS_CFG.TABS.OUT);
  if (out) {
    out.getRange(18, 1, 4, 10).setValues([
      ['HUMAN_DESIGN_OS_SKILL_XP', 'Human_Design_OS', '💠', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Law 9 XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IFERROR(MIN(100,ROUND(E18/60,1)),0)', '=IF(E18>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', '=NOW()', 24, 'Passive skill XP total from Human_Design_OS (Law 9 v3.7.0)'],
      ['HUMAN_DESIGN_OS_PROOF_SCORE', 'Human_Design_OS', '🏅', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Law 9 Proof', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=E19', '=IF(E19>=70,"PROVEN_IN_ACTION",IF(E19>=45,"BUILDING_PROOF","SEEDING"))', '=NOW()', 24, 'Empirical proof score for Human_Design_OS (Law 9 v3.7.0)'],
      ['HD_ENGINE_SCORE', 'Human_Design_OS', '💠', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Engine', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=E20', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"BUILDING")', '=NOW()', 6, 'Weighted HD Projector blueprint + sky transit score; zero PII'],
      ['HD_SKY_WAVE_MULT', 'Human_Design_OS', '🌊', 'Pillar 6 / Tier 1 Natal BodyGraph & Strategy / Sky Wave', '=\'⚖️ SCORING_ENGINE\'!C14', '=ROUND(((\'⚖️ SCORING_ENGINE\'!D14+1)/2)*100,1)', '=\'⚖️ SCORING_ENGINE\'!H14', '=NOW()', 6, 'Harmonic sky wave multiplier (0.92x–1.08x); zero PII']
    ]);
  }

  return 'Synced CALCULATIONS & SIGNALS_OUT R18:R21 for Human_Design_OS';
}

function updateHDModuleMeta_(ss, nowStr) {
  const meta = ss.getSheetByName(HD_OS_CFG.TABS.META);
  if (!meta || meta.getLastRow() < 2) return 'META_MISSING';
  const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
  const setMeta = function (k, v) {
    const i = keys.indexOf(k);
    if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
  };
  setMeta('Last_Synced', nowStr + ' UTC');
  setMeta('Schema_Version', HD_OS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Skill Projector Blueprint + Sky Wave + Rubric Gov])');
  setMeta('Law_9_Compliance', 'VERIFIED_10SKILL_HD_BLUEPRINT_SKY_WAVE_SYMBIOSIS');
  return 'Updated MODULE_META to v' + HD_OS_CFG.SCHEMA_VERSION;
}

function auditHD5TabSymbiosis_(ss) {
  const tabs = [HD_OS_CFG.TABS.TREE, HD_OS_CFG.TABS.TAX, HD_OS_CFG.TABS.RUB, HD_OS_CFG.TABS.LEX, HD_OS_CFG.TABS.ENG];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const formulaErrors = [];

  tabs.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) { formulaErrors.push({ tab: name, error: 'MISSING_TAB' }); return; }
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let e = 0; e < tokens.length; e++) {
          if (txt.indexOf(tokens[e]) !== -1) {
            formulaErrors.push({ tab: name, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
            break;
          }
        }
      }
    }
  });

  const taxXp = Number(ss.getSheetByName(HD_OS_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(HD_OS_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(HD_OS_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(HD_OS_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(HD_OS_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(HD_OS_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(HD_OS_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(HD_OS_CFG.TABS.LEX).getRange('D3').getValue() || 0);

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

function styleUnmergedHDBanner_(sh, row, numCols, leftTitle, rightBadge) {
  const vals = new Array(numCols).fill('');
  vals[0] = leftTitle;
  vals[numCols - 1] = rightBadge;
  sh.getRange(row, 1, 1, numCols)
    .setValues([vals])
    .setBackground(HD_OS_CFG.PALETTE.HEADER_BG)
    .setFontColor(HD_OS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange(row, numCols).setHorizontalAlignment('right').setFontSize(9);
  sh.setRowHeight(row, 32);
}

function styleHDGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : HD_OS_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, HD_OS_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function resolveHDWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(HD_OS_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < HD_OS_CFG.TITLE_HINTS.length; i++) {
    const hint = HD_OS_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('HUMAN_DESIGN') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: Human_Design_OS.');
}
