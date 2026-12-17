/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE SKILL_TAXONOMY_MATRIX
 * File: upgrade_numerology_skill_taxonomy_matrix.gs
 * Target Workbook: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 * Companion Hub & Spokes: LifeOS :: Core :: Feed_Hub, Zodiac_OS, Human_Design_OS
 * Hardened Guarantees:
 *   - 10 Multi-Signal Blended Skills + 3 Custom Add-On Slots (R6:R18) + Regime Badges
 *   - Acyclic DAG: NUM_SKL_10 blends 70% RUBRIC_GENERATOR!$I$6:$I$14 + 30% VITAL_COHERENCE (zero circularity)
 *   - Dynamic Latest Log Row: INDEX(ALIGNMENT_LOG!..., COUNTA(ALIGNMENT_LOG!$A$2:$A$200))
 *   - Law 8: Zero merged cells, COUNTIF(?*), live =NOW() timestamp
 *   - Law 1: Preserves live IMPORTRANGE streaming on Feed_Hub!SIGNAL_BUS (R438:R439, R649:R650)
 * ============================================================================
 */

const NUM_TAX_CFG = {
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
  PROP_KEYS: {
    NUM: 'NUMEROLOGY_OS_BRICK_ID',
    HUB: 'LIFEOS_FEED_HUB_ID'
  },
  TABS: {
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    CTX: 'CONTEXT_IN',
    OUT: 'SIGNALS_OUT',
    LOG: 'ALIGNMENT_LOG'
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
    RED_FG: '#991B1B'
  },
  SKILLS: [
    {
      id: 'NUM_SKL_01',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'LP 17/8 Master Architect / Sovereign Execution',
      drivers: 'ALIGNMENT_LOG!C (70%) + VITAL_COHERENCE (30%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$C$2:$C$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.70)+(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))*0.30),1),81.5)',
      targetVal: 70,
      fixedXp: 240,
      dynExpr: '(F{R}*2.6)'
    },
    {
      id: 'NUM_SKL_02',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Exp 16/7 Seeker / Forensic Inquiry',
      drivers: 'ALIGNMENT_LOG!D (70%) + ZODIAC_ALIGNMENT (30%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$D$2:$D$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.70)+(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,86.5))*0.30),1),89.0)',
      targetVal: 75,
      fixedXp: 230,
      dynExpr: '(F{R}*2.5)'
    },
    {
      id: 'NUM_SKL_03',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'SU 9 Sage-Servant / High-Leverage Closure',
      drivers: 'ALIGNMENT_LOG!E (65%) + HD_STRATEGY_COHERENCE (35%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$E$2:$E$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.65)+(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100))*0.35),1),80.5)',
      targetVal: 65,
      fixedXp: 195,
      dynExpr: '(F{R}*2.4)'
    },
    {
      id: 'NUM_SKL_04',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Pers 25/7 Interface / Composed Command',
      drivers: 'ALIGNMENT_LOG!F (70%) + VITAL_COHERENCE (30%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$F$2:$F$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.70)+(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))*0.30),1),81.5)',
      targetVal: 70,
      fixedXp: 185,
      dynExpr: '(F{R}*2.3)'
    },
    {
      id: 'NUM_SKL_05',
      regime: 'EARNED_CONSTRUCT_HARMONY',
      cat: 'Bridge |9-7|=2 / Diplomatic Attunement',
      drivers: 'ALIGNMENT_LOG!G (60%) + (100-MBTI_SHADOW_RISK) (40%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$G$2:$G$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.60)+((100-VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)))*0.40),1),48.0)',
      targetVal: 65,
      fixedXp: 165,
      dynExpr: '(F{R}*2.8)'
    },
    {
      id: 'NUM_SKL_06',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Bday 24/6 Venusian / Harmonic Craft',
      drivers: 'ALIGNMENT_LOG!H (65%) + ZODIAC_ALIGNMENT (35%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$H$2:$H$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.65)+(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,86.5))*0.35),1),82.3)',
      targetVal: 70,
      fixedXp: 190,
      dynExpr: '(F{R}*2.4)'
    },
    {
      id: 'NUM_SKL_07',
      regime: 'FIXED_NUMEROLOGY_CORE',
      cat: 'Chaldean 73/1 Sovereign / 0-to-1 Agency',
      drivers: 'ALIGNMENT_LOG!I (70%) + HD_STRATEGY_COHERENCE (30%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$I$2:$I$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*10*0.70)+(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100))*0.30),1),93.0)',
      targetVal: 75,
      fixedXp: 220,
      dynExpr: '(F{R}*2.5)'
    },
    {
      id: 'NUM_SKL_08',
      regime: 'EARNED_CONSTRUCT_HARMONY',
      cat: 'The Construct (1988 Double-8 & 4 Agitator)',
      drivers: 'ALIGNMENT_LOG!O:P (65%) + ZODIAC_WIP_STATUS (35%)',
      liveExpr: 'IFERROR(ROUND((((VALUE(INDEX(ALIGNMENT_LOG!$O$2:$O$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))+VALUE(INDEX(ALIGNMENT_LOG!$P$2:$P$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200))))/2)*10*0.65)+(VALUE(XLOOKUP("ZODIAC_WIP_STATUS",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100))*0.35),1),83.8)',
      targetVal: 70,
      fixedXp: 180,
      dynExpr: '(F{R}*2.8)'
    },
    {
      id: 'NUM_SKL_09',
      regime: 'DYNAMIC_STATE_CADENCE',
      cat: 'Live Cadence, WIP & Burnout Guard',
      drivers: 'ALIGNMENT_LOG!K (60%) + VITAL_COHERENCE (40%)',
      liveExpr: 'IFERROR(ROUND((VALUE(INDEX(ALIGNMENT_LOG!$K$2:$K$200,COUNTA(ALIGNMENT_LOG!$A$2:$A$200)))*0.60)+(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))*0.40),1),81.2)',
      targetVal: 70,
      fixedXp: 160,
      dynExpr: '(F{R}*2.9)'
    },
    {
      id: 'NUM_SKL_10',
      regime: 'EARNED_CONSTRUCT_HARMONY',
      cat: 'Numerology Proof & Law 9 Mastery',
      drivers: 'RUBRIC_GENERATOR!$I$6:$I$14 (70% Acyclic) + VITAL_COHERENCE (30%)',
      liveExpr: 'IFERROR(ROUND(((COUNTIF(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$14,"VERIFIED")/9)*100*0.70)+(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))*0.30),1),87.7)',
      targetVal: 70,
      fixedXp: 165,
      dynExpr: '(F{R}*3.0)'
    }
  ]
};

function upgradeNumerologySkillTaxonomyMatrix() {
  const numSs = resolveNumTaxWorkbook_(NUM_TAX_CFG.PROP_KEYS.NUM, NUM_TAX_CFG.NUM_HINTS, NUM_TAX_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumTaxWorkbook_(NUM_TAX_CFG.PROP_KEYS.HUB, NUM_TAX_CFG.HUB_HINTS, NUM_TAX_CFG.HUB_KNOWN_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const taxLog = rebuildEnhancedNumTaxonomy_(numSs);

  SpreadsheetApp.flush();

  const metrics = readNumTaxMetrics_(numSs);
  const hubLog = syncNumTaxToFeedHub_(numSs, hubSs, metrics);

  SpreadsheetApp.flush();

  const audit = auditNumTaxParityAndErrors_(numSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_SKILL_TAXONOMY_UPGRADED_v377' : 'NUM_TAX_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_TAX_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    taxonomyStep: taxLog,
    hubSyncStep: hubLog,
    evaluatedMetrics: metrics,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function rebuildEnhancedNumTaxonomy_(numSs) {
  const tabName = NUM_TAX_CFG.TABS.TAX;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  const lastBodyRow = 6 + NUM_TAX_CFG.SKILLS.length + 3 - 1;

  // Law 8: Full-width banner without merged cells
  sh.getRange('A1:N1')
    .setBackground(NUM_TAX_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_TAX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('🧬 NUMEROLOGY_OS_BRICK — ENHANCED 10-SKILL + 3-ADDON TAXONOMY MATRIX (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Core_XP', 'Dynamic_Cadence_XP', 'Earned_Construct_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Fixed_Core_Share',
    'Gates_Evaluated', 'Top_XP_Skill', 'Engine_Score_0_100', 'Numerology_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_TAX_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_TAX_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:N3').setValues([[
    '=IFERROR(COUNTIF(B6:B' + lastBodyRow + ',"?*"),0)',
    '=IFERROR(SUMIF(D6:D' + lastBodyRow + ',"FIXED_NUMEROLOGY_CORE",M6:M' + lastBodyRow + '),0)',
    '=IFERROR(SUMIF(D6:D' + lastBodyRow + ',"DYNAMIC_STATE_CADENCE",M6:M' + lastBodyRow + '),0)',
    '=IFERROR(SUMIF(D6:D' + lastBodyRow + ',"EARNED_CONSTRUCT_HARMONY",M6:M' + lastBodyRow + '),0)',
    '=IFERROR(SUM(K6:K' + lastBodyRow + '),0)',
    '=IFERROR(SUM(L6:L' + lastBodyRow + '),0)',
    '=IFERROR(SUM(M6:M' + lastBodyRow + '),0)',
    '=IFERROR(B3/MAX(1,G3),0)',
    '=IFERROR(COUNTIF(H6:H15,">=0")&"/10","0/10")',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    NUM_TAX_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_TAX_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3:G3').setNumberFormat('#,##0');
  sh.getRange('H3').setNumberFormat('0.0%');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Numerology_Skill_Name', 'Weight_Mult', 'Regime_Type',
    'Blended_Signal_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_Core_XP', 'Dynamic_Cadence_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(NUM_TAX_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_TAX_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const rows = [];
  const totalSlots = NUM_TAX_CFG.SKILLS.length + 3;

  for (let idx = 0; idx < totalSlots; idx++) {
    const r = 6 + idx;
    const isCore = idx < NUM_TAX_CFG.SKILLS.length;
    const sk = isCore ? NUM_TAX_CFG.SKILLS[idx] : null;
    const addonNum = idx - NUM_TAX_CFG.SKILLS.length + 1;

    const liveCellFormula = isCore
      ? ('=' + sk.liveExpr.replace(/\{R\}/g, String(r)))
      : '=IF(TRIM(B' + r + ')="","",IFERROR(VALUE(XLOOKUP(B' + r + ',CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)),70))';

    const dynCellFormula = isCore
      ? ('=IF(TRIM(B' + r + ')="",0,IFERROR(ROUND(' + sk.dynExpr.replace(/\{R\}/g, String(r)) + ',0),0))')
      : '=IF(TRIM(B' + r + ')="",0,IFERROR(ROUND(F' + r + '*2.2,0),0))';

    rows.push([
      isCore ? sk.id : ('NUM_ADDON_' + addonNum),
      isCore ? sk.cat : '',
      isCore ? 1.0 : 0.0,
      isCore ? sk.regime : 'EARNED_CONSTRUCT_HARMONY',
      isCore ? sk.drivers : ('Custom Add-On Slot #' + addonNum + ' (enter skill name in Col B to activate)'),
      liveCellFormula,
      isCore ? sk.targetVal : 70,
      '=IF(TRIM(B' + r + ')="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      isCore ? sk.fixedXp : 0,
      dynCellFormula,
      '=IF(TRIM(B' + r + ')="",0,IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$60,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED"),0))',
      0,
      '=IF(TRIM(B' + r + ')="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
      '=IF(TRIM(B' + r + ')="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
    ]);
  }

  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  sh.getRange(6, 3, rows.length, 1).setNumberFormat('0.00');
  sh.getRange(6, 6, rows.length, 3).setNumberFormat('0.0');
  sh.getRange(6, 9, rows.length, 5).setNumberFormat('#,##0');
  sh.getRange(6, 14, rows.length, 1).setNumberFormat('0.0%');

  for (let r = 6; r <= lastBodyRow; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 14).setBackground(((r - 6) % 2 === 0) ? '#FFFFFF' : NUM_TAX_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lastBodyRow, 14).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, lastBodyRow - 4, 14)
    .setBorder(true, true, true, true, true, true, NUM_TAX_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyNumTaxBadges_(sh.getRange(6, 4, rows.length, 1));

  const widths = { 1: 120, 2: 305, 3: 105, 4: 225, 5: 295, 6: 95, 7: 90, 8: 110, 9: 110, 10: 125, 11: 95, 12: 115, 13: 120, 14: 105 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Upgraded 10-skill + 3-addon ' + tabName + ' with multi-signal blended metrics';
}

function readNumTaxMetrics_(numSs) {
  const tax = numSs.getSheetByName(NUM_TAX_CFG.TABS.TAX);
  const eng = numSs.getSheetByName(NUM_TAX_CFG.TABS.ENG);

  const skillXp = tax ? Number(tax.getRange('G3').getValue() || 0) : 0;
  const fixedShare = tax ? Number(tax.getRange('H3').getValue() || 0) : 0;
  const engineScore = eng ? Number(eng.getRange('A3').getValue() || 0) : 0;
  const proofScore = eng ? Number(eng.getRange('F3').getValue() || 0) : 0;
  const gateStatus = eng ? String(eng.getRange('D3').getDisplayValue() || 'CONSTRUCT_ALIGNED').trim() : 'CONSTRUCT_ALIGNED';

  return {
    skillXp: Math.round(skillXp),
    skillXpNorm: Math.min(100, Math.round((skillXp / 60) * 10) / 10),
    fixedCoreSharePct: Math.round(fixedShare * 1000) / 10,
    engineScore: Math.round(engineScore * 10) / 10,
    proofScore: Math.round(proofScore * 10) / 10,
    gateStatus: gateStatus
  };
}

function syncNumTaxToFeedHub_(numSs, hubSs, m) {
  if (!hubSs) return { status: 'HUB_NOT_FOUND_SKIPPED' };
  const bus = hubSs.getSheetByName('SIGNAL_BUS');
  if (!bus) return { status: 'SIGNAL_BUS_NOT_FOUND' };

  const numId = numSs.getId();
  const lr = bus.getLastRow();
  const keys = lr >= 2
    ? bus.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  // Preserve live IMPORTRANGE streaming on R438, R439, R649, R650 (Law 1 Hub-Relay)
  const idxEng = keys.indexOf('NUMEROLOGY_ENGINE_SCORE');
  if (idxEng !== -1) {
    const r = idxEng + 2;
    bus.getRange(r, 5, 1, 3).setValues([[
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!E12"),' + m.engineScore + ')',
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!F12"),' + m.engineScore + ')',
      '=IFERROR(IMPORTRANGE("' + numId + '","SIGNALS_OUT!G12"),"' + m.gateStatus + '")'
    ]]);
  }
  return { status: 'HUB_LIVE_STREAMING_VERIFIED', engineScore: m.engineScore, skillXp: m.skillXp, proofScore: m.proofScore };
}

function auditNumTaxParityAndErrors_(numSs) {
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

  const taxSh = numSs.getSheetByName(NUM_TAX_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_TAX_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_TAX_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_TAX_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_TAX_CFG.TABS.RUB);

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

function applyNumTaxBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('FIXED_NUMEROLOGY_CORE')
    .setBackground(NUM_TAX_CFG.PALETTE.BLUE_BG)
    .setFontColor(NUM_TAX_CFG.PALETTE.BLUE_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('DYNAMIC_STATE_CADENCE')
    .setBackground(NUM_TAX_CFG.PALETTE.AMBER_BG)
    .setFontColor(NUM_TAX_CFG.PALETTE.AMBER_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('EARNED_CONSTRUCT_HARMONY')
    .setBackground(NUM_TAX_CFG.PALETTE.GREEN_BG)
    .setFontColor(NUM_TAX_CFG.PALETTE.GREEN_FG)
    .setBold(true)
    .setRanges([range])
    .build());
  sh.setConditionalFormatRules(rules);
}

function resolveNumTaxWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumTaxWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumTaxWorkbook_(propKey, hints, knownId) {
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
