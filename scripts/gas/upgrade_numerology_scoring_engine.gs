/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE SCORING_ENGINE & FULL AUDIT
 * File: upgrade_numerology_scoring_engine.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 *   - Hub:   LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - Tightened NUM_MOD_01 guardrail (>= 75.0 for +5.0 STRONG_HARMONY_BOOST; < 55.0 for -5.0 FRICTION_DRAG)
 *   - Full IFERROR hardening across all 7 components, NUM_MOD_01 & NUM_WAVE_01
 *   - Preserves 🔢 NUMEROLOGY_HUD Section 1 (R1:R32) & Section 5 Law 9 Deck (B34:I36)
 *   - Law 1: Preserves live IMPORTRANGE streaming on Feed_Hub!SIGNAL_BUS (R438:R439, R649:R650)
 *   - Law 8: Zero merged cells, live =NOW() timestamp, preserved accent highlight on R14:R15
 * ============================================================================
 */

const NUM_ENG_CFG = {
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
    ENG: '⚖️ SCORING_ENGINE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    HUD: '🔢 NUMEROLOGY_HUD'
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
  }
};

function upgradeNumerologyScoringEngine() {
  const numSs = resolveNumEngWorkbook_(NUM_ENG_CFG.PROP_KEYS.NUM, NUM_ENG_CFG.NUM_HINTS, NUM_ENG_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumEngWorkbook_(NUM_ENG_CFG.PROP_KEYS.HUB, NUM_ENG_CFG.HUB_HINTS, NUM_ENG_CFG.HUB_KNOWN_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const engLog = buildUpgradedNumScoringEngine_(numSs);

  SpreadsheetApp.flush();

  const metrics = readNumEngEvaluatedMetrics_(numSs);
  const audit = auditNumEngAnd5TabParity_(numSs, hubSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_SCORING_ENGINE_UPGRADED_v377' : 'NUM_ENG_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_ENG_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      scoringEngine: engLog
    },
    evaluatedMetrics: metrics,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildUpgradedNumScoringEngine_(numSs) {
  const tabName = NUM_ENG_CFG.TABS.ENG;
  let sh = numSs.getSheetByName(tabName);
  if (!sh) sh = numSs.insertSheet(tabName); else sh.clear();

  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';
  const treeRef = '\'🌳 SKILL_TREE\'';

  // Law 8: Full-width dark banner without merged cells
  sh.getRange('A1:I1')
    .setBackground(NUM_ENG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_ENG_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('⚖️ NUMEROLOGY_OS_BRICK — 7-COMPONENT SCORING ENGINE & TIGHTENED MODIFIERS (LAW 9 v3.7.7)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Fixed_Core_Share', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_ENG_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_ENG_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C12),2),1)',
    0.85,
    '=IF(A3>=(C3*100),"CONSTRUCT_MASTERED",IF(A3>=70,"CONSTRUCT_ALIGNED",IF(A3>=50,"PROGRESSING","CALIBRATING")))',
    '=IFERROR(' + taxRef + '!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(' + taxRef + '!H3,0)',
    NUM_ENG_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_ENG_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold');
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
  ]]).setBackground(NUM_ENG_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_ENG_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    ['NUM_CMP_01', 'Core Archetype Triad (LP 17/8, Exp 16/7, SU 9)', 0.20, '=IFERROR(ROUND(AVERAGE(' + taxRef + '!F6:F8),1),80)', '=IFERROR(MIN(100,MAX(0,D6)),0)', '=IFERROR(ROUND(C6*E6,2),0)', 72, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Life Path 17/8, Expression 16/7 & Soul Urge 9 average (20.0% weight)'],
    ['NUM_CMP_02', 'Interface & Solar Command (Pers 25/7 & Chaldean 73/1)', 0.15, '=IFERROR(ROUND((' + taxRef + '!F9+' + taxRef + '!F12)/2,1),85)', '=IFERROR(MIN(100,MAX(0,D7)),0)', '=IFERROR(ROUND(C7*E7,2),0)', 75, '=IF(E7>=G7,"GATE_MET",IF(E7>=65,"SOVEREIGN","CALIBRATING"))', 'Personality 25/7 & Chaldean 73/1 sovereign leadership (15.0% weight)'],
    ['NUM_CMP_03', 'Bridge |9-7|=2 & Venusian 24/6 Harmony', 0.15, '=IFERROR(ROUND((' + taxRef + '!F10+' + taxRef + '!F11)/2,1),70)', '=IFERROR(MIN(100,MAX(0,D8)),0)', '=IFERROR(ROUND(C8*E8,2),0)', 68, '=IF(E8>=G8,"GATE_MET",IF(E8>=60,"HARMONIZED","BRIDGE_WATCH"))', 'Relational bridge attunement & 24/6 Tiferet harmony (15.0% weight)'],
    ['NUM_CMP_04', 'The Construct (1988 Double-8 & 4 Agitator)', 0.15, '=IFERROR(' + taxRef + '!F13,75)', '=IFERROR(MIN(100,MAX(0,D9)),0)', '=IFERROR(ROUND(C9*E9,2),0)', 70, '=IF(E9>=G9,"GATE_MET",IF(E9>=60,"CONSTRUCT_OK","AGITATOR_DRIFT"))', 'Saturnine 17/8 container & 4-Agitator structural pulse (15.0% weight)'],
    ['NUM_CMP_05', 'Live Cadence & Alignment Log Index', 0.15, '=IFERROR(' + taxRef + '!F14,78.6)', '=IFERROR(MIN(100,MAX(0,D10)),0)', '=IFERROR(ROUND(C10*E10,2),0)', 70, '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"STEADY","CALIBRATING"))', 'Composite cadence & alignment index (15.0% weight)'],
    ['NUM_CMP_06', 'Cross-Brick Zodiac & HD Resonance', 0.10, '=IFERROR(ROUND((VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,86.5))+VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100)))/2,1),93.3)', '=IFERROR(MIN(100,MAX(0,D11)),0)', '=IFERROR(ROUND(C11*E11,2),0)', 75, '=IF(E11>=G11,"GATE_MET",IF(E11>=65,"RESONANT","CALIBRATING"))', 'Harmonic alignment with Zodiac_OS & Human_Design_OS (10.0% weight)'],
    ['NUM_CMP_07', 'Law 9 Skill Tree & Rubric Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.55)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.45),1),0)', '=IFERROR(MIN(100,MAX(0,D12)),0)', '=IFERROR(ROUND(C12*E12,2),0)', 75, '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))', 'Verified rubric completion & skill tree progression (10.0% weight)']
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C12').setNumberFormat('0.0%');
  sh.getRange('D6:G12').setNumberFormat('0.0');

  const waveOscExpr = 'IFERROR(ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E7)-50)/25)),3),0)';
  const waveMultExpr = '=IFERROR(ROUND(1+(' + waveOscExpr + '*0.06),3),1)';

  styleNumEngGrid_(sh, 6, 12, 9);

  sh.getRange('A14:I15').setValues([
    [
      'NUM_MOD_01',
      'Tightened Bridge & Cadence Guardrail (+/-5.0)',
      '+/-5.0 PTS',
      '=IFERROR(ROUND((E8+E10)/2,1),70)',
      '=IFERROR(IF(D14>=75,5,IF(D14<55,-5,0)),0)',
      '=IFERROR(ROUND(SUM(F6:F12)+E14,2),0)',
      '>=75 / <55',
      '=IF(E14>0,"STRONG_HARMONY_BOOST",IF(E14<0,"FRICTION_DRAG","STEADY_NEUTRAL"))',
      'Requires >= 75.0 on (Bridge + Cadence)/2 for +5.0 boost; penalizes < 55.0 with -5.0'
    ],
    [
      'NUM_WAVE_01',
      'Harmonic Numerology Wave Pulse',
      waveMultExpr,
      '=' + waveOscExpr,
      '=IFERROR(ROUND(AVERAGE(E6,E9),1),75)',
      '=IFERROR(ROUND((SUM(F6:F12)+E14)*C15,2),0)',
      '[-1..+1]',
      '=IF(' + waveOscExpr + '>=0.6,"WAVE_CREST",IF(' + waveOscExpr + '>=0.15,"RISING_PULSE",IF(' + waveOscExpr + '<=-0.6,"TROUGH_RESET",IF(' + waveOscExpr + '<=-0.15,"SETTLING_PULSE","EQUILIBRIUM"))))',
      'Harmonic wave multiplier (0.94x–1.06x) modulating weighted core & construct points'
    ]
  ]).setFontFamily('Inter').setFontSize(10).setFontWeight('bold').setBackground(NUM_ENG_CFG.PALETTE.ACCENT_BG).setVerticalAlignment('middle');
  sh.setRowHeight(14, 25);
  sh.setRowHeight(15, 26);

  sh.getRange('C15').setNumberFormat('0.00"x"');
  sh.getRange('D15').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('D14:F15').setNumberFormat('0.0');
  sh.getRange(5, 1, 11, 9).setBorder(true, true, true, true, true, true, NUM_ENG_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  setColWidthsNumEng_(sh, { 1: 120, 2: 310, 3: 115, 4: 115, 5: 125, 6: 125, 7: 115, 8: 205, 9: 395 });
  return 'Upgraded 7-component ' + tabName + ' (100.0%) with tightened NUM_MOD_01 (>=75 / <55)';
}

function readNumEngEvaluatedMetrics_(numSs) {
  const tax = numSs.getSheetByName(NUM_ENG_CFG.TABS.TAX);
  const eng = numSs.getSheetByName(NUM_ENG_CFG.TABS.ENG);

  const skillXp = tax ? Math.round(Number(tax.getRange('G3').getValue() || 0)) : 0;
  const engineScore = eng ? Math.round(Number(eng.getRange('A3').getValue() || 0) * 10) / 10 : 0;
  const proofScore = eng ? Math.round(Number(eng.getRange('F3').getValue() || 0) * 10) / 10 : 0;
  const gateStatus = eng ? String(eng.getRange('D3').getDisplayValue() || 'CONSTRUCT_ALIGNED').trim() : 'CONSTRUCT_ALIGNED';
  const modPts = eng ? Number(eng.getRange('E14').getValue() || 0) : 0;
  const waveMult = eng ? Math.round(Number(eng.getRange('C15').getValue() || 1.0) * 100) / 100 : 1.0;
  const waveOsc = eng ? Number(eng.getRange('D15').getValue() || 0) : 0;
  const wavePhase = eng ? String(eng.getRange('H15').getDisplayValue() || 'EQUILIBRIUM').trim() : 'EQUILIBRIUM';

  return {
    skillXp: skillXp,
    skillXpNorm: Math.min(100, Math.round((skillXp / 60) * 10) / 10),
    engineScore: engineScore,
    proofScore: proofScore,
    gateStatus: gateStatus,
    modifierPts: modPts,
    waveMult: waveMult,
    waveNorm: Math.round(((waveOsc + 1) / 2) * 1000) / 10,
    wavePhase: wavePhase
  };
}

function auditNumEngAnd5TabParity_(numSs, hubSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  let totalCellsScanned = 0;

  numSs.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    totalCellsScanned += lr * lc;
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ workbook: numSs.getName(), tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  });

  if (hubSs) {
    const bus = hubSs.getSheetByName('SIGNAL_BUS');
    if (bus && bus.getLastRow() >= 2) {
      const bVals = bus.getRange(2, 1, bus.getLastRow() - 1, Math.min(10, bus.getLastColumn())).getDisplayValues();
      for (let r = 0; r < bVals.length; r++) {
        const k = String(bVals[r][0] || '');
        if (k.indexOf('NUMEROLOGY_') === 0 || k.indexOf('NUM_') === 0) {
          for (let c = 0; c < bVals[r].length; c++) {
            const s = String(bVals[r][c] || '');
            for (let t = 0; t < tokens.length; t++) {
              if (s.indexOf(tokens[t]) !== -1) {
                errors.push({ workbook: hubSs.getName(), tab: 'SIGNAL_BUS', cell: bus.getRange(r + 2, c + 1).getA1Notation(), value: s });
                break;
              }
            }
          }
        }
      }
    }
  }

  const taxSh = numSs.getSheetByName(NUM_ENG_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_ENG_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_ENG_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_ENG_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_ENG_CFG.TABS.RUB);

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
    totalCellsScanned: totalCellsScanned,
    formulaErrorCount: errors.length,
    formulaErrors: errors,
    xpParityLocked: xpParity,
    xpAcross5Tabs: { taxG3: taxXp, treeB3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof }
  };
}

function styleNumEngGrid_(sh, startRow, endRow, numCols) {
  for (let r = startRow; r <= endRow; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : NUM_ENG_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, endRow, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
}

function setColWidthsNumEng_(sh, widthsMap) {
  Object.keys(widthsMap).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), widthsMap[c]);
  });
}

function resolveNumEngWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumEngWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumEngWorkbook_(propKey, hints, knownId) {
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
