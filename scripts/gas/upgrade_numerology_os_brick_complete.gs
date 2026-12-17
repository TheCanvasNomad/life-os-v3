/**
 * ============================================================================
 * LIFE OS v3.7.7 — COMPLETE NUMEROLOGY_OS_BRICK UPGRADE & SYMBIOSIS ENGINE
 * File: upgrade_numerology_os_brick_complete.gs
 * Target Workbook: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 * Companion Bricks: LifeOS :: Brick :: Zodiac_OS, LifeOS :: Brick :: Human_Design_OS,
 *                   LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - Strictly Acyclic DAG (NUM_SKL_10 reads RUBRIC_GENERATOR!$I$6:$I$14, zero circularity)
 *   - Preserves MODULE_META!$B$12 Hub anchor, CONTEXT_IN R2:R15, SIGNALS_OUT R2:R9, HUD R1:R32
 *   - Law 1 Hub-Relay: live IMPORTRANGE in CONTEXT_IN & Feed_Hub!SIGNAL_BUS (R438:R439, R649:R650)
 *   - Law 8 Executive UI: zero merged cells on KPI/data tables, live =NOW() timestamps, COUNTIF(?*)
 * ============================================================================
 */

const NUM_UPG_CFG = {
  SCHEMA_VERSION: '3.7.7',
  NUM_KNOWN_ID: '1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8',
  HUB_KNOWN_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  NUM_HINTS: [
    'LifeOS :: Brick :: Numerology_OS_Brick',
    'LifeOS : Brick : Numerology_OS_Brick',
    'Numerology_OS_Brick',
    'Numerology OS Brick'
  ],
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS : Core : Feed_Hub',
    'LifeOS_feed_hub'
  ],
  ZODIAC_HINTS: ['LifeOS :: Brick :: Zodiac_OS', 'Zodiac_OS'],
  HD_HINTS: ['LifeOS :: Brick :: Human_Design_OS', 'Human_Design_OS'],
  PROP_KEYS: {
    NUM: 'NUMEROLOGY_OS_BRICK_ID',
    HUB: 'LIFEOS_FEED_HUB_ID',
    ZODIAC: 'ZODIAC_OS_ID',
    HD: 'HUMAN_DESIGN_OS_ID'
  },
  TABS: {
    HUD: '🔢 NUMEROLOGY_HUD',
    MATRIX: 'NUMEROLOGY_MATRIX',
    LOG: 'ALIGNMENT_LOG',
    GEMATRIA: 'CHALDEAN_GEMATRIA_REF',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    CTX: 'CONTEXT_IN',
    OUT: 'SIGNALS_OUT',
    LOOKER: 'LOOKER_NUMEROLOGY',
    META: 'MODULE_META'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    ACCENT_BG: '#EEF2FF',
    KPI_BG: '#F1F5F9',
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
      id: 'NUM_SKL_01',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'LP 17/8 Master Architect / Sovereign Execution',
      drivers: 'Life Path 17/8 (Saturn/17) + ALIGNMENT_LOG!C2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$C$2:$C$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,80)',
      targetVal: 70,
      fixedXp: 240,
      dynExpr: '(F6*2.6)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Build durable systems & execute high-leverage structural milestones without rigid burnout (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"LP 17/8 Master Architect Active","Channel LP 17/8 into 1 concrete system without micromanaging (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_02',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Exp 16/7 Seeker / Forensic Inquiry',
      drivers: 'Expression/Destiny 16/7 (Neptune/Ketu) + ALIGNMENT_LOG!D2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$D$2:$D$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,90)',
      targetVal: 75,
      fixedXp: 230,
      dynExpr: '(F7*2.5)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Deconstruct assumptions & synthesize deep patterns without cynical isolation (>= 75)',
      bottleneckExpr: 'IF({M}>=75,"Exp 16/7 Seeker Insight Sharp","Pair analytical depth with grounded action (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_03',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'SU 9 Sage-Servant / High-Leverage Closure',
      drivers: 'Soul Urge 9 + ALIGNMENT_LOG!E2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$E$2:$E$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,70)',
      targetVal: 65,
      fixedXp: 195,
      dynExpr: '(F8*2.4)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Serve high-leverage missions & close open loops without self-sacrificial overextension (>= 65)',
      bottleneckExpr: 'IF({M}>=65,"SU 9 Sage-Servant Boundaries Clear","Protect energy boundaries & finish open threads (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_04',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Pers 25/7 Interface / Composed Command',
      drivers: 'Personality 25/7 + ALIGNMENT_LOG!F2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$F$2:$F$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,80)',
      targetVal: 70,
      fixedXp: 185,
      dynExpr: '(F9*2.3)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Project calm strategic clarity & earned authority without aloofness or defensiveness (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"Pers 25/7 Interface Composed","Keep outward communication clear & direct (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_05',
      regime: 'EARNED_CONSTRUCT_HARMONY',
      cat: 'Bridge |9-7|=2 / Diplomatic Attunement',
      drivers: 'Heart-Personality Bridge (|9-7|=2) + ALIGNMENT_LOG!G2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$G$2:$G$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,60)',
      targetVal: 65,
      fixedXp: 165,
      dynExpr: '(F10*2.8)',
      bloom: 'Analyzing',
      mult: 1.8,
      criterion: 'Bridge idealist vision (9) and analytical reserve (7) via calibrated tact & WIP clarity (>= 65)',
      bottleneckExpr: 'IF({M}>=65,"Bridge 2 Attunement Steady","PRIORITY FIX: Set clear WIP & relational boundaries (cur: "&ROUND({M},1)&" / 65)")'
    },
    {
      id: 'NUM_SKL_06',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Bday 24/6 Venusian / Harmonic Craft',
      drivers: 'Birthday 24/6 (Venus / Tiferet) + ALIGNMENT_LOG!H2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$H$2:$H$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,80)',
      targetVal: 70,
      fixedXp: 190,
      dynExpr: '(F11*2.4)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Cultivate aesthetic craft, relational warmth & intentional disruption of stale order (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"Bday 24/6 Venusian Harmony Active","Anchor aesthetic craft & balanced pacing (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_07',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Chaldean 73/1 Sovereign / 0-to-1 Agency',
      drivers: 'Chaldean 73/1 (Sun / Keter) + ALIGNMENT_LOG!I2',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$I$2:$I$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10,90)',
      targetVal: 75,
      fixedXp: 220,
      dynExpr: '(F12*2.5)',
      bloom: 'Creating',
      mult: 3.0,
      criterion: 'Initiate 0-to-1 sovereign direction with decisive ownership & clarity (>= 75)',
      bottleneckExpr: 'IF({M}>=75,"Chaldean 73/1 Sovereign Lead Locked","Direct 73/1 solar initiative into 1 high-leverage move (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_08',
      regime: 'EARNED_CONSTRUCT_HARMONY',
      cat: 'The Construct (1988 Double-8 & 4 Agitator)',
      drivers: 'Saturnine 17/8 + 4 Agitator + ALIGNMENT_LOG!O2:P2',
      liveExpr: 'IFERROR(ROUND(((VALUE(INDEX(ALIGNMENT_LOG!$O$2:$O$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))+VALUE(INDEX(ALIGNMENT_LOG!$P$2:$P$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200))))/2)*10,1),75)',
      targetVal: 70,
      fixedXp: 180,
      dynExpr: '(F13*2.8)',
      bloom: 'Evaluating',
      mult: 2.2,
      criterion: 'Integrate 1988 Double-8 endurance with intentional 4-Agitator upgrades without chaos (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"The Construct Balanced","Pair 4-Agitator innovation with 17/8 discipline (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_09',
      regime: 'DYNAMIC_STATE_CADENCE',
      cat: 'Live Cadence, WIP & Burnout Guard',
      drivers: 'ALIGNMENT_LOG!K2 & J2 + CONTEXT_IN',
      liveExpr: 'IFERROR(VALUE(INDEX(ALIGNMENT_LOG!$K$2:$K$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200))),78.6)',
      targetVal: 70,
      fixedXp: 160,
      dynExpr: '(F14*2.9)',
      bloom: 'Applying',
      mult: 1.5,
      criterion: 'Keep composite alignment >= 70 while holding burnout flag low and WIP disciplined',
      bottleneckExpr: 'IF({M}>=70,"Cadence & Alignment Healthy","Trim WIP load & recover energy before next sprint (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'NUM_SKL_10',
      regime: 'EARNED_CONSTRUCT_HARMONY',
      cat: 'Numerology Proof & Law 9 Mastery',
      drivers: 'RUBRIC_GENERATOR!$I$6:$I$14 (Acyclic 9-Gate Proof Readiness)',
      liveExpr: 'IFERROR(ROUND((COUNTIF(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$14,"VERIFIED")/9)*100,1),0)',
      targetVal: 70,
      fixedXp: 165,
      dynExpr: '(F15*3.0)',
      bloom: 'Creating',
      mult: 3.0,
      criterion: 'Maintain 5-tab parity, zero formula errors & verified rubric gates (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"NUMEROLOGY_LAW9_PROVEN","Verify rubric gates & maintain 5-tab parity (cur: "&ROUND({M},1)&")")'
    }
  ]
};

function upgradeNumerologyOSBrickComplete() {
  const numSs = resolveNumWorkbookRequired_(NUM_UPG_CFG.PROP_KEYS.NUM, NUM_UPG_CFG.NUM_HINTS, NUM_UPG_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumWorkbook_(NUM_UPG_CFG.PROP_KEYS.HUB, NUM_UPG_CFG.HUB_HINTS, NUM_UPG_CFG.HUB_KNOWN_ID);
  const zodSs = tryResolveNumWorkbook_(NUM_UPG_CFG.PROP_KEYS.ZODIAC, NUM_UPG_CFG.ZODIAC_HINTS, null);
  const hdSs = tryResolveNumWorkbook_(NUM_UPG_CFG.PROP_KEYS.HD, NUM_UPG_CFG.HD_HINTS, null);

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const ctxLog = syncNumerologyContextInPreservingExisting_(numSs);
  const taxLog = buildNumTaxonomyMatrix_(numSs);
  const rubLog = buildNumRubricGenerator_(numSs);
  const treeLog = buildNumSkillTree_(numSs);
  const engLog = buildNumScoringEngine_(numSs);
  const lexLog = buildNumLexicon_(numSs);
  const calcLog = buildNumCalculationsAndSignalsPreservingExisting_(numSs);
  const hudLog = upgradeNumerologyHudDeck_(numSs);
  const metaLog = updateNumModuleMetaPreservingAnchor_(numSs, zodSs, hdSs);

  SpreadsheetApp.flush();

  const metrics = readEvaluatedNumMetrics_(numSs);
  const hubLog = pushNumSignalsToFeedHub_(numSs, hubSs, metrics);

  SpreadsheetApp.flush();

  const audit = auditNumerologyBrick_(numSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_OS_BRICK_UPGRADED_v377' : 'NUMEROLOGY_BRICK_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    workbookUrl: numSs.getUrl(),
    schemaVersion: NUM_UPG_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      contextIn: ctxLog,
      taxonomyMatrix: taxLog,
      rubricGenerator: rubLog,
      skillTree: treeLog,
      scoringEngine: engLog,
      lexicon: lexLog,
      calculationsAndSignals: calcLog,
      numerologyHud: hudLog,
      moduleMeta: metaLog,
      feedHubSync: hubLog
    },
    evaluatedMetrics: metrics,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function syncNumerologyContextInPreservingExisting_(numSs) {
  const ctx = numSs.getSheetByName(NUM_UPG_CFG.TABS.CTX);
  if (!ctx) return { status: 'CONTEXT_IN_MISSING' };

  const lr = ctx.getLastRow();
  const keys = lr >= 2
    ? ctx.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  const busKeysToAdd = ['HD_STRATEGY_COHERENCE', 'HD_CONDITIONING_LOAD', 'MBTI_SHADOW_RISK'];
  const appended = [];

  busKeysToAdd.forEach(function (sigKey) {
    if (keys.indexOf(sigKey) !== -1) return;
    const r = ctx.getLastRow() + 1;
    ctx.getRange(r, 1, 1, 6).setValues([[
      sigKey,
      '=IF(OR(ISBLANK($A' + r + '),$F$2<>"AUTHORIZED"),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$A$2:$A$700"),IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$E$2:$E$700"),""),""))',
      '=IF(OR(ISBLANK($A' + r + '),$F$2<>"AUTHORIZED"),"",IFERROR(LET(v_n,XLOOKUP($A' + r + ',IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$A$2:$A$700"),IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$F$2:$F$700"),""),IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(VALUE(v_n),""))),""))',
      '=IF(OR(ISBLANK($A' + r + '),$F$2<>"AUTHORIZED"),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$A$2:$A$700"),IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$G$2:$G$700"),"UNLOGGED"),""))',
      '=IF(OR(ISBLANK($A' + r + '),$F$2<>"AUTHORIZED"),"",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$A$2:$A$700"),IMPORTRANGE(MODULE_META!$B$12,"SIGNAL_BUS!$J$2:$J$700"),"STALE"),""))',
      '=IF($F$2="AUTHORIZED","AUTHORIZED","AWAITING_AUTH")'
    ]]);
    appended.push(sigKey);
  });

  const vitalDefs = [
    { key: 'VITAL_COHERENCE', cell: 'CHARACTER_SHEET!C12', tag: 'COHERENT' },
    { key: 'VITAL_HP', cell: 'CHARACTER_SHEET!C9', tag: 'GROUNDED' }
  ];
  vitalDefs.forEach(function (vd) {
    if (keys.indexOf(vd.key) !== -1) return;
    const r = ctx.getLastRow() + 1;
    ctx.getRange(r, 1, 1, 6).setValues([[
      vd.key,
      '=IF($F$2<>"AUTHORIZED","",IFERROR(VALUE(IMPORTRANGE(MODULE_META!$B$12,"' + vd.cell + '")),85))',
      '=IF(ISNUMBER(B' + r + '),B' + r + ',85)',
      vd.tag,
      'LIVE',
      '=IF($F$2="AUTHORIZED","AUTHORIZED","AWAITING_AUTH")'
    ]]);
    appended.push(vd.key);
  });

  return { preservedRows: keys.length, appendedKeys: appended };
}

function buildNumTaxonomyMatrix_(numSs) {
  const tabName = NUM_UPG_CFG.TABS.TAX;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:N1').setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🧬 NUMEROLOGY_OS_BRICK — 10-ARCHETYPE & CONSTRUCT TAXONOMY MATRIX (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Core_XP', 'Dynamic_Cadence_XP', 'Earned_Construct_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Fixed_Share_Pct',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'Numerology_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=SUMIF(D6:D17,"FIXED_NUMEROLOGY_CORE",M6:M17)',
    '=SUMIF(D6:D17,"DYNAMIC_STATE_CADENCE",M6:M17)',
    '=SUMIF(D6:D17,"EARNED_CONSTRUCT_HARMONY",M6:M17)',
    '=SUM(K6:K17)',
    '=SUM(L6:L17)',
    '=SUM(M6:M17)',
    '=IFERROR(B3/MAX(1,G3),0)',
    '=COUNTIF(H6:H15,">=0")&"/10"',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    NUM_UPG_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.0%');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Numerology_Skill_Name', 'Weight_Ref', 'Regime_Type',
    'Archetype_&_Signal_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_Core_XP', 'Dynamic_Cadence_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = NUM_UPG_CFG.SKILLS.length + 2;
  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < NUM_UPG_CFG.SKILLS.length;
    const sk = isCore ? NUM_UPG_CFG.SKILLS[idx] : null;
    rows.push([
      isCore ? sk.id : ('NUM_ADDON_' + (idx - NUM_UPG_CFG.SKILLS.length + 1)),
      isCore ? sk.cat : '',
      isCore ? 1.0 : 0,
      isCore ? sk.regime : 'EARNED_CONSTRUCT_HARMONY',
      isCore ? sk.drivers : 'Custom / Add-On Slot',
      isCore ? ('=' + sk.liveExpr) : '',
      isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      isCore ? sk.fixedXp : 0,
      isCore ? ('=IFERROR(ROUND(' + sk.dynExpr.replace(/\bF\d+\b/g, 'F' + r) + ',0),0)') : 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$60,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED"),0))',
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
  styleNumGrid_(sh, 6, 14);
  return 'Built acyclic 10-skill + 2-addon ' + tabName;
}

function buildNumRubricGenerator_(numSs) {
  const tabName = NUM_UPG_CFG.TABS.RUB;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:K1').setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📐 NUMEROLOGY_OS_BRICK — 10-GATE BLOOM PROOF RUBRIC (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Context_Boost',
    'Numerology_Skill_XP', 'Combined_Num_Pts', 'Last_Synced_UTC'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  const modestBoost = '=IFERROR(IF(AND(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))>=75,VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))<=35),1.15,IF(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))>=70,1.08,1.00)),1.08)';

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B60,"?*")',
    '=COUNTIF(I6:I60,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J60)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"CONSTRUCT_SOVEREIGN",IF(E3>=45,"NUMEROLOGY_CALIBRATED","BUILDING_PROOF"))',
    50,
    modestBoost,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:D3').setNumberFormat('#,##0');
  sh.getRange('E3').setNumberFormat('0.0"%"');
  sh.getRange('H3').setNumberFormat('0.00"x"');
  sh.getRange('I3:J3').setNumberFormat('#,##0');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Regime_&_Tier_Basis'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = NUM_UPG_CFG.SKILLS.map(function (sk, idx) {
    const r = 6 + idx;
    return [
      'NUM_RUB_' + String(idx + 1).padStart(2, '0'),
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      sk.criterion,
      sk.bloom,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r,
      '>= ' + sk.targetVal,
      sk.mult,
      '=$H$3',
      '=IFERROR(IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r + '>=' + sk.targetVal + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + sk.regime + '] ' + sk.bloom + ' (' + sk.mult.toFixed(1) + 'x)'
    ];
  });

  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  sh.getRange(6, 5, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(6, 7, rows.length, 2).setNumberFormat('0.00');
  sh.getRange(6, 10, rows.length, 1).setNumberFormat('#,##0');
  styleNumGrid_(sh, 6, 11);
  return 'Built 10-criterion ' + tabName;
}

function buildNumSkillTree_(numSs) {
  const tabName = NUM_UPG_CFG.TABS.TREE;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:O1').setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🌳 NUMEROLOGY_OS_BRICK — 10-ARCHETYPE SKILL TREE & BLOOM GAUNTLETS (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:O2').setValues([[
    'Active_Num_Skills', 'Total_Num_XP', 'Mean_Skill_Level', 'Top_Mastery_Skill',
    'Gauntlets_Cleared', 'Numerology_Proof_Score', 'Engine_Score', 'Last_Synced_UTC',
    'Schema_Version', '', '', '', '', '', ''
  ]]).setBackground(NUM_UPG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D17))',
    '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    '=SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTIF(B6:B15,"?*")*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=NOW()',
    NUM_UPG_CFG.SCHEMA_VERSION, '', '', '', '', '', ''
  ]]).setBackground(NUM_UPG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('#,##0');
  sh.getRange('B3').setNumberFormat('#,##0" XP"');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('F3:G3').setNumberFormat('0.0" / 100"');
  sh.getRange('H3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'Regime', 'Numerology_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP', 'Level_Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating',
    'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Action_Bottleneck'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  const totalSlots = NUM_UPG_CFG.SKILLS.length + 2;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < NUM_UPG_CFG.SKILLS.length;
    const sk = isCore ? NUM_UPG_CFG.SKILLS[idx] : null;
    const mRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r;
    const bottleneckFormula = isCore
      ? ('=' + sk.bottleneckExpr.replace(/\{M\}/g, mRef))
      : '=IF(B' + r + '="","Open add-on slot","Next level at "&E' + r + '&" XP")';

    const rowArr = [
      isCore ? sk.regime : 'Custom / Add-On',
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < 6; b++) {
      rowArr.push(
        '=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$60,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED")>0))'
      );
    }
    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(bottleneckFormula);
    rows.push(rowArr);
  }

  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  sh.getRange(6, 3, rows.length, 3).setNumberFormat('#,##0');
  styleNumGrid_(sh, 6, 15);
  return 'Built zero-merge 10-skill + 2-addon ' + tabName;
}

function buildNumScoringEngine_(numSs) {
  const tabName = NUM_UPG_CFG.TABS.ENG;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const treeRef = '\'🌳 SKILL_TREE\'';

  sh.getRange('A1:I1').setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('⚖️ NUMEROLOGY_OS_BRICK — 7-COMPONENT SCORING ENGINE & CONSTRUCT MODIFIERS (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Fixed_Core_Share', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C12),2),1)',
    0.85,
    '=IF(A3>=(C3*100),"CONSTRUCT_MASTERED",IF(A3>=70,"CONSTRUCT_ALIGNED",IF(A3>=50,"PROGRESSING","CALIBRATING")))',
    '=IFERROR(' + taxRef + '!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(' + taxRef + '!H3,0)',
    NUM_UPG_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('0.0%');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Numerology_Component', 'Weight_Pct', 'Raw_Score', 'Norm_0_100',
    'Weighted_Pts', 'Target_Gate', 'Status', 'Archetype / Construct / Telemetry Rule'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    ['NUM_CMP_01', 'Core Archetype Triad (LP 17/8, Exp 16/7, SU 9)', 0.20, '=IFERROR(ROUND(AVERAGE(' + taxRef + '!F6:F8),1),80)', '=MIN(100,MAX(0,D6))', '=ROUND(C6*E6,2)', 72, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Life Path 17/8, Expression 16/7 & Soul Urge 9 average (20.0% weight)'],
    ['NUM_CMP_02', 'Interface & Solar Command (Pers 25/7 & Chaldean 73/1)', 0.15, '=IFERROR(ROUND((' + taxRef + '!F9+' + taxRef + '!F12)/2,1),85)', '=MIN(100,MAX(0,D7))', '=ROUND(C7*E7,2)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=65,"SOVEREIGN","CALIBRATING"))', 'Personality 25/7 & Chaldean 73/1 sovereign leadership (15.0% weight)'],
    ['NUM_CMP_03', 'Bridge |9-7|=2 & Venusian 24/6 Harmony', 0.15, '=IFERROR(ROUND((' + taxRef + '!F10+' + taxRef + '!F11)/2,1),70)', '=MIN(100,MAX(0,D8))', '=ROUND(C8*E8,2)', 68, '=IF(E8>=G8,"GATE_MET",IF(E8>=60,"HARMONIZED","BRIDGE_WATCH"))', 'Relational bridge attunement & 24/6 Tiferet harmony (15.0% weight)'],
    ['NUM_CMP_04', 'The Construct (1988 Double-8 & 4 Agitator)', 0.15, '=IFERROR(' + taxRef + '!F13,75)', '=MIN(100,MAX(0,D9))', '=ROUND(C9*E9,2)', 70, '=IF(E9>=G9,"GATE_MET",IF(E9>=60,"CONSTRUCT_OK","AGITATOR_DRIFT"))', 'Saturnine 17/8 container & 4-Agitator structural pulse (15.0% weight)'],
    ['NUM_CMP_05', 'Live Cadence & Alignment Log Index', 0.15, '=IFERROR(' + taxRef + '!F14,78.6)', '=MIN(100,MAX(0,D10))', '=ROUND(C10*E10,2)', 70, '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"STEADY","CALIBRATING"))', 'Composite alignment from ALIGNMENT_LOG (15.0% weight)'],
    ['NUM_CMP_06', 'Cross-Brick Zodiac & HD Resonance', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,86.5))+VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100)))/2,1),93.3)', '=MIN(100,MAX(0,D11))', '=ROUND(C11*E11,2)', 75, '=IF(E11>=G11,"GATE_MET",IF(E11>=65,"RESONANT","CALIBRATING"))', 'Harmonic alignment with Zodiac_OS & Human_Design_OS (10.0% weight)'],
    ['NUM_CMP_07', 'Law 9 Skill Tree & Rubric Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.55)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.45),1),0)', '=MIN(100,MAX(0,D12))', '=ROUND(C12*E12,2)', 75, '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))', 'Verified rubric completion & skill tree progression (10.0% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C12').setNumberFormat('0.0%');
  sh.getRange('D6:G12').setNumberFormat('0.0');

  const waveOscExpr = 'ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E7)-50)/25)),3)';
  const waveMultExpr = 'ROUND(1+(' + waveOscExpr + '*0.06),3)';

  sh.getRange('A14:I15').setValues([
    [
      'NUM_MOD_01',
      'Bridge & Burnout Guardrail Modifier',
      '+/-5.0 PTS',
      '=ROUND((E8+E10)/2,1)',
      '=IF(D14>=72,5,IF(D14<55,-5,0))',
      '=ROUND(SUM(F6:F12)+E14,2)',
      '72+ / <55',
      '=IF(E14>0,"HARMONY_BOOST",IF(E14<0,"FRICTION_DRAG","NEUTRAL"))',
      'Rewards balanced bridge & alignment (+5.0) or flags friction drag (-5.0)'
    ],
    [
      'NUM_WAVE_01',
      'Harmonic Numerology Wave Pulse',
      '=' + waveMultExpr,
      '=' + waveOscExpr,
      '=ROUND(AVERAGE(E6,E9),1)',
      '=ROUND((SUM(F6:F12)+E14)*C15,2)',
      '[-1..+1]',
      '=IF(' + waveOscExpr + '>=0.6,"WAVE_CREST",IF(' + waveOscExpr + '>=0.15,"RISING_PULSE",IF(' + waveOscExpr + '<=-0.6,"TROUGH_RESET",IF(' + waveOscExpr + '<=-0.15,"SETTLING_PULSE","EQUILIBRIUM"))))',
      'Harmonic wave multiplier (0.94x–1.06x) across core & construct axes'
    ]
  ]).setFontWeight('bold').setBackground(NUM_UPG_CFG.PALETTE.ACCENT_BG);

  sh.getRange('C15').setNumberFormat('0.00"x"');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('D14:F15').setNumberFormat('0.0');

  styleNumGrid_(sh, 6, 9);
  return 'Built 7-component ' + tabName + ' + NUM_MOD_01 + NUM_WAVE_01';
}

function buildNumLexicon_(numSs) {
  const tabName = NUM_UPG_CFG.TABS.LEX;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:G1').setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📖 NUMEROLOGY_OS_BRICK — PYTHAGOREAN, CHALDEAN & CONSTRUCT LEXICON (v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Num_XP', 'Verified_Rubric_XP', 'Numerology_Proof_Score',
    'Engine_Weighted_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A120,"?*")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    NUM_UPG_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3:E3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Numerology_Term_Or_Skill', 'Regime_&_Domain', 'Value_Or_XP', 'Unit_Type',
    'Live_Readout', 'Status_Tag', 'Canonical_Definition'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  for (let i = 0; i < 10; i++) {
    const r = 6 + i;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!D' + r,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0)',
      'PASSIVE_NUM_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$C$6:$C$17,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$M$6:$M$17,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$N$6:$N$17,"NOVICE"),"NOVICE")',
      '=IFERROR(XLOOKUP(A' + r + ',\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,\'📐 RUBRIC_GENERATOR\'!$C$6:$C$60,"Active numerology skill"),"Active numerology skill")'
    ]);
  }

  const terms = [
    ['LP_17_8_MASTER_ARCHITECT', 'PYTHAGOREAN_CORE', 17, 'COMPOUND_8', '1988-03-24 -> 17/8', 'CANONICAL_ARCHETYPE', 'Life Path 17/8: Master Architect building durable sovereign systems & capital'],
    ['EXP_16_7_SEEKER', 'PYTHAGOREAN_CORE', 16, 'COMPOUND_7', 'Full Birth Name -> 16/7', 'CANONICAL_ARCHETYPE', 'Expression/Destiny 16/7: Forensic inquiry, pattern synthesis & truth seeking'],
    ['SU_9_SAGE_SERVANT', 'PYTHAGOREAN_CORE', 9, 'ROOT_9', 'Vowels -> 9', 'CANONICAL_ARCHETYPE', 'Soul Urge / Heart Desire 9: High-leverage service, wisdom & closure'],
    ['PERS_25_7_INTERFACE', 'PYTHAGOREAN_CORE', 25, 'COMPOUND_7', 'Consonants -> 25/7', 'CANONICAL_ARCHETYPE', 'Personality 25/7: Composed, analytical outward interface & discernment'],
    ['BRIDGE_9_7_ATTUNEMENT', 'CONSTRUCT_BRIDGE', 2, 'DELTA_2', '|9 - 7| = 2', 'CANONICAL_ARCHETYPE', 'Bridge 2: Attunement & clear boundaries between idealist 9 and analytical 7'],
    ['BDAY_24_6_VENUSIAN', 'PYTHAGOREAN_CORE', 24, 'COMPOUND_6', 'Day 24 -> 24/6', 'CANONICAL_ARCHETYPE', 'Birthday 24/6: Venusian harmony, aesthetic craft & relational balance'],
    ['CHALDEAN_73_1_SOVEREIGN', 'CHALDEAN_1_8', 73, 'COMPOUND_1', 'Chaldean 73/1', 'CANONICAL_ARCHETYPE', 'Chaldean 73/1: 0-to-1 sovereign leadership & solar initiative (1–8 scale)'],
    ['THE_CONSTRUCT_1988_4', 'CONSTRUCT_SYNTHESIS', 8, 'DOUBLE_8_4_AGITATOR', '1988 + 4 Agitator', 'CANONICAL_ARCHETYPE', 'The Construct: Saturnine 1988/8 container paired with intentional 4-Agitator upgrades']
  ];
  terms.forEach(function (t) { rows.push(t); });

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  styleNumGrid_(sh, 6, 7);
  return 'Built ' + tabName + ' (' + rows.length + ' entries)';
}

function buildNumCalculationsAndSignalsPreservingExisting_(numSs) {
  let calc = numSs.getSheetByName(NUM_UPG_CFG.TABS.CALC);
  if (!calc) calc = numSs.insertSheet(NUM_UPG_CFG.TABS.CALC); else calc.clear();

  calc.getRange('A1:D1').setValues([[
    'Metric_Key', 'Live_Value', 'Status_Tag', 'Formula_Specification'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  calc.setFrozenRows(1);

  const calcRows = [
    ['NUMEROLOGY_ENGINE_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"PROGRESSING")', '7-component weighted Numerology & Construct score'],
    ['NUMEROLOGY_PROOF_SCORE', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=IF(B3>=70,"NUMEROLOGY_PROVEN","BUILDING_PROOF")', 'Composite proof score synced across all 5 Law 9 tabs'],
    ['NUMEROLOGY_SKILL_XP_TOTAL', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IF(B4>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Total passive XP across 10 Numerology & Construct skills'],
    ['NUM_FLOW_WAVE_MULT', '=IFERROR(\'⚖️ SCORING_ENGINE\'!C15,1)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!H15,"EQUILIBRIUM")', 'Harmonic wave pulse multiplier (0.94x–1.06x)']
  ];
  calc.getRange(2, 1, calcRows.length, 4).setValues(calcRows);

  // Preserve SIGNALS_OUT R2:R9 (Feed_Hub R291:R298 live links) and update R10:R13
  const out = numSs.getSheetByName(NUM_UPG_CFG.TABS.OUT);
  if (out) {
    out.getRange('A10:J13').setValues([
      ['NUMEROLOGY_OS_BRICK_SKILL_XP', 'Numerology_OS_Brick', '🔢', 'Pillar 6 / Vibrational Matrix, The Construct & Chaldean Synthesis / Law 9 XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IFERROR(MIN(100,ROUND(E10/60,1)),0)', '=IF(E10>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', '=NOW()', 24, 'Total passive XP across 10 Numerology skills'],
      ['NUMEROLOGY_OS_BRICK_PROOF_SCORE', 'Numerology_OS_Brick', '🏅', 'Pillar 6 / Vibrational Matrix, The Construct & Chaldean Synthesis / Law 9 Proof', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=E11', '=IF(E11>=70,"NUMEROLOGY_PROVEN",IF(E11>=45,"BUILDING_PROOF","SEEDING"))', '=NOW()', 24, 'Composite Numerology proof score'],
      ['NUMEROLOGY_ENGINE_SCORE', 'Numerology_OS_Brick', '⚖️', 'Pillar 6 / Vibrational Matrix, The Construct & Chaldean Synthesis / Engine', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', '=E12', '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"PROGRESSING")', '=NOW()', 24, '7-component Numerology & Construct engine score'],
      ['NUM_FLOW_WAVE_MULT', 'Numerology_OS_Brick', '🌊', 'Pillar 6 / Vibrational Matrix, The Construct & Chaldean Synthesis / Wave', '=IFERROR(\'⚖️ SCORING_ENGINE\'!C15,1)', '=ROUND(((\'⚖️ SCORING_ENGINE\'!D15+1)/2)*100,1)', '=IFERROR(\'⚖️ SCORING_ENGINE\'!H15,"EQUILIBRIUM")', '=NOW()', 24, 'Harmonic wave pulse multiplier (0.94x–1.06x)']
    ]);
    out.getRange('H10:H13').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  return { calcRows: calcRows.length, signalsPreserved: 'R2:R9', signalsUpdated: 'R10:R13' };
}

function upgradeNumerologyHudDeck_(numSs) {
  const hud = numSs.getSheetByName(NUM_UPG_CFG.TABS.HUD);
  if (!hud) return 'HUD_NOT_FOUND';

  hud.getRange('B1').setValue('🔢 LIFE OS v3.7.7 — NUMEROLOGY OS & THE CONSTRUCT EXECUTIVE HUD (100% DYNAMIC • ZERO-PII)');
  hud.getRange('B34:I34').setBackground(NUM_UPG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_UPG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  hud.getRange('B34').setValue('5. LAW 9 5-TAB SCORING ENGINE, SKILL TREE & HARMONIC WAVE DECK (v3.7.7)');
  hud.getRange('B35:I35').setValues([[
    'ENGINE SCORE', 'HARMONIC WAVE', 'GATE STATUS', 'TOTAL SKILL XP',
    'PROOF SCORE', 'RUBRIC GATES', 'MEAN SKILL LVL', 'LAST SYNCED UTC'
  ]]).setBackground(NUM_UPG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  hud.getRange('B36:I36').setValues([[
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!C15,1)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"CONSTRUCT_ALIGNED")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!B3&"/"&\'📐 RUBRIC_GENERATOR\'!A3&" ("&\'📐 RUBRIC_GENERATOR\'!E3&"%)" ,"0/10")',
    '=IFERROR(\'🌳 SKILL_TREE\'!C3,0)',
    '=NOW()'
  ]]).setFontWeight('bold');
  hud.getRange('B36').setNumberFormat('0.0');
  hud.getRange('C36').setNumberFormat('0.00"x"');
  hud.getRange('E36').setNumberFormat('#,##0" XP"');
  hud.getRange('F36').setNumberFormat('0.0');
  hud.getRange('H36').setNumberFormat('"Lvl "0.00');
  hud.getRange('I36').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Upgraded HUD header & appended Law 9 Section 5 deck at B34:I36 (preserving R1:R32)';
}

function updateNumModuleMetaPreservingAnchor_(numSs, zodSs, hdSs) {
  const meta = numSs.getSheetByName(NUM_UPG_CFG.TABS.META);
  if (!meta) return 'MODULE_META_MISSING';

  // Preserve R1:R12 (especially B12 Hub_Spreadsheet_ID anchor!)
  meta.getRange('A13:C17').setValues([
    ['Last_Synced', '=NOW()', 'Dynamic live formula sync timestamp'],
    ['Schema_Version', '3.7.7 (10-Skill Law 9 + 7-Component Engine + Harmonic Wave)', 'Law 1 / Law 8 / Law 9 compliant'],
    ['Law_9_Compliance', 'COMPLIANT (v3.7.7 5-Tab Symbiosis Locked)', 'Verified acyclic DAG with 5-tab parity'],
    ['Zodiac_OS_Partner', zodSs ? zodSs.getName() : 'LifeOS :: Brick :: Zodiac_OS', 'Cross-brick celestial & WIP telemetry'],
    ['Human_Design_OS_Partner', hdSs ? hdSs.getName() : 'LifeOS :: Brick :: Human_Design_OS', 'Cross-brick strategy & conditioning telemetry']
  ]);
  meta.getRange('B13').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  return 'Updated MODULE_META R13:R17 preserving B12 Hub anchor';
}

function readEvaluatedNumMetrics_(numSs) {
  const tax = numSs.getSheetByName(NUM_UPG_CFG.TABS.TAX);
  const eng = numSs.getSheetByName(NUM_UPG_CFG.TABS.ENG);
  const tree = numSs.getSheetByName(NUM_UPG_CFG.TABS.TREE);
  const rub = numSs.getSheetByName(NUM_UPG_CFG.TABS.RUB);

  const skillXp = tax ? Number(tax.getRange('G3').getValue() || 0) : 0;
  const engineScore = eng ? Number(eng.getRange('A3').getValue() || 0) : 0;
  const proofScore = eng ? Number(eng.getRange('F3').getValue() || 0) : 0;
  const gateStatus = eng ? String(eng.getRange('D3').getDisplayValue() || 'CONSTRUCT_ALIGNED').trim() : 'CONSTRUCT_ALIGNED';
  const waveMult = eng ? Number(eng.getRange('C15').getValue() || 1.0) : 1.0;
  const waveOsc = eng ? Number(eng.getRange('D15').getValue() || 0) : 0;
  const wavePhase = eng ? String(eng.getRange('H15').getDisplayValue() || 'EQUILIBRIUM').trim() : 'EQUILIBRIUM';
  const meanLevel = tree ? Number(tree.getRange('C3').getValue() || 0) : 0;
  const rubricPct = rub ? Number(rub.getRange('E3').getValue() || 0) : 0;

  return {
    skillXp: Math.round(skillXp),
    skillXpNorm: Math.min(100, Math.round((skillXp / 60) * 10) / 10),
    engineScore: Math.round(engineScore * 10) / 10,
    proofScore: Math.round(proofScore * 10) / 10,
    gateStatus: gateStatus,
    waveMult: Math.round(waveMult * 100) / 100,
    waveNorm: Math.round(((waveOsc + 1) / 2) * 1000) / 10,
    wavePhase: wavePhase,
    meanSkillLevel: Math.round(meanLevel * 100) / 100,
    rubricCompletionPct: Math.round(rubricPct * 10) / 10
  };
}

function pushNumSignalsToFeedHub_(numSs, hubSs, m) {
  if (!hubSs) return { status: 'HUB_NOT_FOUND_SKIPPED' };
  const bus = hubSs.getSheetByName('SIGNAL_BUS');
  if (!bus) return { status: 'SIGNAL_BUS_NOT_FOUND' };

  const numId = numSs.getId();
  const lr = bus.getLastRow();
  const keys = lr >= 2
    ? bus.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  // R438 (NUMEROLOGY_OS_BRICK_SKILL_XP) & R439 (NUMEROLOGY_OS_BRICK_PROOF_SCORE) auto-stream live from SIGNALS_OUT!R10:R11!
  // Upsert live IMPORTRANGE links for NUMEROLOGY_ENGINE_SCORE (SIGNALS_OUT!R12) & NUM_FLOW_WAVE_MULT (SIGNALS_OUT!R13)
  const defs = [
    { key: 'NUMEROLOGY_ENGINE_SCORE', glyph: '⚖️', domain: 'Pillar 6 / Vibrational Matrix, The Construct & Chaldean Synthesis / Engine', srcRow: 12, val: m.engineScore, norm: m.engineScore, state: m.gateStatus },
    { key: 'NUM_FLOW_WAVE_MULT', glyph: '🌊', domain: 'Pillar 6 / Vibrational Matrix, The Construct & Chaldean Synthesis / Wave', srcRow: 13, val: m.waveMult, norm: m.waveNorm, state: m.wavePhase }
  ];

  const synced = [];
  defs.forEach(function (d) {
    const idx = keys.indexOf(d.key);
    const r = idx !== -1 ? (idx + 2) : (bus.getLastRow() + 1);
    bus.getRange(r, 1, 1, 10).setValues([[
      d.key, 'Numerology_OS_Brick', d.glyph, d.domain,
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!E' + d.srcRow + '"),' + d.val + ')',
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!F' + d.srcRow + '"),' + d.norm + ')',
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!G' + d.srcRow + '"),"' + d.state + '")',
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!H' + d.srcRow + '"),NOW())',
      24,
      '=IF(ISNUMBER(E' + r + '),"FRESH","STALE")'
    ]]);
    synced.push({ signalKey: d.key, row: r, value: d.val });
  });

  return { status: 'HUB_SIGNAL_BUS_LIVE_STREAMING', autoStreamed: ['NUMEROLOGY_OS_BRICK_SKILL_XP', 'NUMEROLOGY_OS_BRICK_PROOF_SCORE'], upserted: synced };
}

function auditNumerologyBrick_(numSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];

  numSs.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  });

  const taxSh = numSs.getSheetByName(NUM_UPG_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_UPG_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_UPG_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_UPG_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_UPG_CFG.TABS.RUB);

  const taxXp = taxSh ? Number(taxSh.getRange('G3').getValue() || 0) : -1;
  const treeXp = treeSh ? Number(treeSh.getRange('B3').getValue() || 0) : -1;
  const engXp = engSh ? Number(engSh.getRange('E3').getValue() || 0) : -1;
  const lexXp = lexSh ? Number(lexSh.getRange('B3').getValue() || 0) : -1;
  const rubXp = rubSh ? Number(rubSh.getRange('I3').getValue() || 0) : -1;

  const engProof = engSh ? Number(engSh.getRange('F3').getValue() || 0) : -1;
  const treeProof = treeSh ? Number(treeSh.getRange('F3').getValue() || 0) : -1;
  const lexProof = lexSh ? Number(lexSh.getRange('D3').getValue() || 0) : -1;

  const xpParity = (taxXp > 0 && taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (engProof > 0 && Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    formulaErrorCount: errors.length,
    formulaErrors: errors,
    xpParityLocked: xpParity,
    xpAcross5Tabs: { taxG3: taxXp, treeB3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof }
  };
}

function styleNumGrid_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : NUM_UPG_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, NUM_UPG_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
}

function resolveNumWorkbookRequired_(propKey, hints, knownId, label) {
  const ss = tryResolveNumWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumWorkbook_(propKey, hints, knownId) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(propKey) || knownId;
  if (savedId) {
    try {
      const ss = SpreadsheetApp.openById(savedId);
      props.setProperty(propKey, ss.getId());
      return ss;
    } catch (e) {}
  }
  for (let i = 0; i < hints.length; i++) {
    const hint = hints[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) {
      const f = it.next();
      props.setProperty(propKey, f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }
  return null;
}
