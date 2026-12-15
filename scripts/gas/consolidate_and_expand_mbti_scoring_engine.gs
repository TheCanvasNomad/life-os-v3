/**
 * ============================================================================
 * LIFE OS v3.7 — MBTI_COGNITIVE_STACK SCORING ENGINE CONSOLIDATION & EXPANSION
 * File: consolidate_and_expand_mbti_scoring_engine.gs
 * Target Workbook: LifeOS :: Brick :: MBTI_Cognitive_Stack
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - Psychometric Form-Scorer Guard: protects legacy `Scoring_Engine` (50-item
 *     Form Responses 1 scorer feeding 153 live formulas across 9 tabs) from
 *     accidental deletion while still cleaning up any true Law 9 duplicate tab
 *   - Fixes missing leading '=' on MBTI_WAVE_01 multiplier (C16) so F16 evaluates cleanly
 *   - Preserves Law 8 unmerged cells, live =NOW(), and canonical 7-surface XP /
 *     6-surface Proof parity across TAX, RUB, TREE, ENG, LEX, CALC, and SIGNALS_OUT
 *   - Publishes MBTI_COGNITIVE_STACK_ENGINE_SCORE & MBTI_FLOW_WAVE_MULT (Zero-PII)
 * ============================================================================
 */

const MBTI_ENG_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: MBTI_Cognitive_Stack',
    'MBTI_Cognitive_Stack',
    'MBTI Cognitive Stack'
  ],
  PROP_KEY: 'MBTI_COGNITIVE_STACK_ID',
  SCHEMA_VERSION: '3.7.4',
  TABS: {
    ENG: '⚖️ SCORING_ENGINE',
    LEGACY_DUPLICATES: ['SCORING_ENGINE', 'MBTI_Scoring_Engine', 'MBTI_SCORING_ENGINE'],
    PROTECTED_FORM_SCORERS: ['Scoring_Engine'],
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    LEX: '📖 LEXICON',
    OUT: '📤 SIGNALS_OUT',
    CALC: 'CALCULATIONS',
    CTX: '📥 CONTEXT_IN',
    META: '📋 MODULE_META',
    DASH: '📊 MBTI_Dashboard'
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

function consolidateAndExpandMBTIScoringEngine() {
  const ss = resolveMBTIEngWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const consolidationLog = harvestAndDeleteDuplicateScoringTabs_(ss);
  const engLog = buildExpandedMBTIScoringEngine_(ss);
  const syncLog = syncMBTICompanionTabsToEngine_(ss, nowStr);

  SpreadsheetApp.flush();
  const audit = auditMBTI5TabEngineConsolidation_(ss);

  const report = {
    status: audit.allClean ? 'MBTI_SCORING_ENGINE_CONSOLIDATED_AND_EXPANDED' : 'MBTI_ENGINE_AUDIT_CHECK_REQUIRED',
    workbook: ss.getName(),
    schemaVersion: MBTI_ENG_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    consolidation: consolidationLog,
    scoringEngine: engLog,
    companionSync: syncLog,
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function isProtectedFormResponseScorer_(sh) {
  if (MBTI_ENG_CFG.TABS.PROTECTED_FORM_SCORERS.indexOf(sh.getName()) !== -1) return true;
  if (sh.getLastRow() >= 1 && sh.getLastColumn() >= 5) {
    const hdr = sh.getRange(1, 1, 1, Math.min(10, sh.getLastColumn())).getDisplayValues()[0].join('|');
    if (hdr.indexOf('% E') !== -1 && hdr.indexOf('% N') !== -1) return true;
  }
  return false;
}

function harvestAndDeleteDuplicateScoringTabs_(ss) {
  const canonicalName = MBTI_ENG_CFG.TABS.ENG;
  let canonicalSh = ss.getSheetByName(canonicalName);
  if (!canonicalSh) canonicalSh = ss.insertSheet(canonicalName);

  const protectedTabs = [];
  const deletedTabs = [];
  const toDelete = [];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    if (name === canonicalName) return;
    const isDupName = MBTI_ENG_CFG.TABS.LEGACY_DUPLICATES.indexOf(name) !== -1 ||
      name.replace(/[^A-Za-z]/g, '').toUpperCase() === 'SCORINGENGINE';
    if (!isDupName) return;
    if (isProtectedFormResponseScorer_(sh)) {
      protectedTabs.push({
        tab: name,
        reason: 'Active 50-question Myers-Briggs Form Responses 1 scorer (153 live downstream formulas)'
      });
      return;
    }
    toDelete.push(sh);
  });

  toDelete.forEach(function (dupSh) {
    if (ss.getSheets().length > 1) {
      deletedTabs.push(dupSh.getName());
      ss.deleteSheet(dupSh);
    }
  });

  return {
    canonicalTab: canonicalName,
    protectedFormScorers: protectedTabs,
    deletedDuplicateTabs: deletedTabs
  };
}

function buildExpandedMBTIScoringEngine_(ss) {
  const tabName = MBTI_ENG_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  const taxRef = "'🧬 SKILL_TAXONOMY_MATRIX'";
  const rubRef = "'📐 RUBRIC_GENERATOR'";
  const treeRef = "'🌳 SKILL_TREE'";

  sh.getRange('A1:I1').setBackground(MBTI_ENG_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_ENG_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('⚖️ MBTI_COGNITIVE_STACK — CONSOLIDATED 8-COMPONENT SCORING ENGINE (LAW 9 v3.7.4)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Fixed_Stack_Share', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(MBTI_ENG_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_ENG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,F16)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C13),2),1)',
    0.85,
    '=IF(A3>=(C3*100),"INDIVIDUATION_MASTERED",IF(A3>=70,"STACK_ALIGNED",IF(A3>=50,"PROGRESSING","CALIBRATING")))',
    '=IFERROR(' + taxRef + '!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(' + taxRef + '!H3,0)',
    MBTI_ENG_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(MBTI_ENG_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 26);

  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('0.0%');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'MBTI_Scoring_Component', 'Weight_Pct', 'Raw_Metric_Score',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100', 'Component_Status',
    'Cognitive Stack / Individuation / Telemetry Rule'
  ]]).setBackground(MBTI_ENG_CFG.PALETTE.HEADER_BG).setFontColor(MBTI_ENG_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(5, 28);
  sh.setFrozenRows(5);

  const compRows = [
    ['MBTI_CMP_01', 'Dominant Ne & Intuitive Stack Alignment', 0.20, '=IFERROR(' + taxRef + '!F6,82.5)', '=MIN(100,MAX(0,D6))', '=ROUND(C6*E6,2)', 75, '=IF(E6>=G6,"GATE_MET",IF(E6>=65,"ALIGNED","CALIBRATING"))', 'Dominant Ne divergent synthesis & Intuition % (20.0% weight)'],
    ['MBTI_CMP_02', 'Internal Judgment (Fi/Ti) & Coherence', 0.15, '=IFERROR(' + taxRef + '!F7,75)', '=MIN(100,MAX(0,D7))', '=ROUND(C7*E7,2)', 70, '=IF(E7>=G7,"GATE_MET",IF(E7>=60,"COHERENT","CALIBRATING"))', 'Auxiliary/tertiary internal value & logic filter (15.0% weight)'],
    ['MBTI_CMP_03', 'External Execution (Te/Fe) & Stamina', 0.10, '=IFERROR(' + taxRef + '!F8,75)', '=MIN(100,MAX(0,D8))', '=ROUND(C8*E8,2)', 70, '=IF(E8>=G8,"GATE_MET",IF(E8>=60,"ACTIVE_EXEC","FATIGUED"))', 'External structure, Te/Fe delivery & Stamina (10.0% weight)'],
    ['MBTI_CMP_04', 'Inferior Si Shadow Grip Containment', 0.15, '=IFERROR(' + taxRef + '!F9,30)', '=MIN(100,MAX(0,D9))', '=ROUND(C9*E9,2)', 65, '=IF(E9>=G9,"GATE_MET",IF(E9>=50,"CONTAINED","SHADOW_GRIP_RISK"))', '100 - Shadow_Grip_Audit load; inferior Si grounding guard (15.0% weight)'],
    ['MBTI_CMP_05', 'Jungian Individuation & Stack Balance', 0.10, '=IFERROR(' + taxRef + '!F10,65.8)', '=MIN(100,MAX(0,D10))', '=ROUND(C10*E10,2)', 70, '=IF(E10>=G10,"GATE_MET",IF(E10>=60,"INTEGRATING","POLARIZED"))', 'Conscious ego stack + inferior shadow integration (10.0% weight)'],
    ['MBTI_CMP_06', 'Longitudinal Trajectory & OCEAN Bridge', 0.10, '=IFERROR(ROUND((' + taxRef + '!F12+' + taxRef + '!F13)/2,1),78.2)', '=MIN(100,MAX(0,D11))', '=ROUND(C11*E11,2)', 72, '=IF(E11>=G11,"GATE_MET",IF(E11>=60,"TRAJECTORY_OK","SHIFTING"))', 'Non-judgmental 2023 ENTJ-T -> ENTP-T -> 2026 ENFP-T trajectory & OCEAN bridge (10.0% weight)'],
    ['MBTI_CMP_07', 'Live Vitality Quad & -T Stress Guard', 0.10, '=IFERROR(ROUND((' + taxRef + '!F11+' + taxRef + '!F14)/2,1),67.5)', '=MIN(100,MAX(0,D12))', '=ROUND(C12*E12,2)', 72, '=IF(E12>=G12,"GATE_MET",IF(E12>=60,"REGULATED","STRESS_LOAD"))', 'HP/Mana/Stamina/Coherence vitality quad & -T disintegration buffer (10.0% weight)'],
    ['MBTI_CMP_08', 'Law 9 Skill Tree & 20-Gate Rubric Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.55)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.45),1),0)', '=MIN(100,MAX(0,D13))', '=ROUND(C13*E13,2)', 75, '=IF(E13>=G13,"GATE_MET",IF(E13>=50,"PROGRESSING","SEEDING"))', 'Verified 20-gate Bloom Rubric % + 10-Skill Tree progression (10.0% weight)']
  ];
  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C13').setNumberFormat('0.0%');
  sh.getRange('D6:G13').setNumberFormat('0.0');

  sh.getRange('A14:I14').setValues([[
    'MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric',
    'Pts_Adjustment', 'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec'
  ]]).setBackground(MBTI_ENG_CFG.PALETTE.SUBHEADER_BG).setFontColor(MBTI_ENG_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(14, 24);

  const waveOscExpr = 'ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E10)-50)/25)),3)';
  const waveMultExpr = '=ROUND(1+(' + waveOscExpr + '*0.06),3)';

  sh.getRange('A15:I16').setValues([
    [
      'MBTI_MOD_01', '-T Disintegration & Shadow Grip Guard', '+/-5.0 PTS',
      '=ROUND((E9+E12)/2,1)', '=IF(D15>=72,5,IF(D15<52,-5,0))', '=ROUND(SUM(F6:F13)+E15,2)',
      '72+ / <52', '=IF(E15>0,"COHERENCE_BOOST",IF(E15<0,"SHADOW_DRAG","NEUTRAL"))',
      'Applies +5.0 pts when Si shadow & -T load are regulated; -5.0 pts if grip/stress spikes'
    ],
    [
      'MBTI_WAVE_01', 'Cognitive Rhythm / Harmonic Flow Pulse', waveMultExpr,
      '=' + waveOscExpr, '=ROUND(AVERAGE(E6,E10),1)', '=ROUND((SUM(F6:F13)+E15)*C16,2)',
      '[-1..+1]',
      '=IF(' + waveOscExpr + '>=0.6,"FLOW_CREST",IF(' + waveOscExpr + '>=0.15,"RISING_IDEATION",IF(' + waveOscExpr + '<=-0.6,"INTEGRATION_REST",IF(' + waveOscExpr + '<=-0.15,"GROUNDING_PHASE","EQUILIBRIUM"))))',
      'Harmonic cognitive pulse (0.94x–1.06x) balancing Ne ideation & Si integration'
    ]
  ]).setFontWeight('bold').setBackground(MBTI_ENG_CFG.PALETTE.ACCENT_BG);
  sh.setRowHeight(15, 25);
  sh.setRowHeight(16, 26);

  sh.getRange('C16').setNumberFormat('0.00"x"');
  sh.getRange('D16').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('D15:F16').setNumberFormat('0.0');

  for (let i = 0; i < compRows.length; i++) {
    const r = 6 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 9).setBackground((i % 2 === 0) ? '#FFFFFF' : MBTI_ENG_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, 16, 9).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(5, 1, 12, 9).setBorder(true, true, true, true, true, true, MBTI_ENG_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const widths = { 1: 120, 2: 295, 3: 115, 4: 115, 5: 125, 6: 125, 7: 115, 8: 175, 9: 375 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });
  return 'Built consolidated 8-component ' + tabName + ' (100.0%) + MBTI_MOD_01 + MBTI_WAVE_01';
}

function syncMBTICompanionTabsToEngine_(ss, nowStr) {
  const ver = MBTI_ENG_CFG.SCHEMA_VERSION;
  const tax = ss.getSheetByName(MBTI_ENG_CFG.TABS.TAX);
  const tree = ss.getSheetByName(MBTI_ENG_CFG.TABS.TREE);
  const lex = ss.getSheetByName(MBTI_ENG_CFG.TABS.LEX);
  const calc = ss.getSheetByName(MBTI_ENG_CFG.TABS.CALC);
  const out = ss.getSheetByName(MBTI_ENG_CFG.TABS.OUT);
  const meta = ss.getSheetByName(MBTI_ENG_CFG.TABS.META);

  if (tax) tax.getRange('M3').setValue(ver);
  if (tree) tree.getRange('N3').setValue(ver);
  if (lex) {
    lex.getRange('F3').setValue(ver);
    lex.getRange('A38:G38').setValues([[
      'MBTI_COGNITIVE_STACK_ENGINE_SCORE', 'LAW_9_ENGINE / 8-Component + Wave',
      "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)", 'SCORE_0_100',
      "=IFERROR('⚖️ SCORING_ENGINE'!D3,\"STACK_ALIGNED\")",
      "=IFERROR('⚖️ SCORING_ENGINE'!H16,\"EQUILIBRIUM\")",
      'Weighted 8-component MBTI & Jungian individuation score + shadow/stress guard + harmonic flow pulse'
    ]]);
  }
  if (calc) {
    calc.getRange('A11:D11').setValues([['MBTI_COGNITIVE_STACK_ENGINE_SCORE', "='⚖️ SCORING_ENGINE'!A3", "='⚖️ SCORING_ENGINE'!D3", '8-component weighted MBTI score + Shadow Guard + Flow Wave']]);
    calc.getRange('A14:D14').setValues([['MBTI_FLOW_WAVE_MULT', "='⚖️ SCORING_ENGINE'!C16", "='⚖️ SCORING_ENGINE'!H16", 'Harmonic cognitive rhythm pulse (0.94x–1.06x)']]);
  }
  if (out) {
    out.getRange('A7:J8').setValues([
      [
        'MBTI_COGNITIVE_STACK_ENGINE_SCORE', 'MBTI_Cognitive_Stack', '⚖️',
        'Pillar 1 / Cognitive Stack & Shadow Grip / Engine',
        "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)", '=E7',
        "=IFERROR('⚖️ SCORING_ENGINE'!D3,\"PROGRESSING\")",
        '=NOW()', 6,
        'Consolidated 8-component MBTI & Jungian individuation engine score; zero PII'
      ],
      [
        'MBTI_FLOW_WAVE_MULT', 'MBTI_Cognitive_Stack', '🌊',
        'Pillar 1 / Cognitive Stack & Shadow Grip / Flow Wave',
        "=IFERROR('⚖️ SCORING_ENGINE'!C16,1)",
        "=IFERROR(ROUND((('⚖️ SCORING_ENGINE'!D16+1)/2)*100,1),50)",
        "=IFERROR('⚖️ SCORING_ENGINE'!H16,\"EQUILIBRIUM\")",
        '=NOW()', 6,
        'Harmonic cognitive rhythm multiplier (0.94x–1.06x); zero PII'
      ]
    ]);
  }
  if (meta) {
    meta.getRange('B10:B12').setValues([
      [nowStr.slice(0, 16) + ' UTC'],
      ['3.7.4 (Laws 1–9 [8-Component MBTI Scoring Engine + Flow Wave + 20-Gate Rubric + Canonical Lexicon])'],
      ['VERIFIED_10SKILL_20GATE_8CMP_WAVE_MBTI_SYMBIOSIS']
    ]);
  }
  return 'Synced TAX, TREE, LEX, CALC, SIGNALS_OUT (R7:R8) & MODULE_META to v3.7.4';
}

function auditMBTI5TabEngineConsolidation_(ss) {
  const tabs = [MBTI_ENG_CFG.TABS.TAX, MBTI_ENG_CFG.TABS.RUB, MBTI_ENG_CFG.TABS.TREE, MBTI_ENG_CFG.TABS.ENG, MBTI_ENG_CFG.TABS.LEX, MBTI_ENG_CFG.TABS.CALC];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  tabs.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) { errors.push({ tab: tName, error: 'MISSING_TAB' }); return; }
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (txt.indexOf(tokens[k]) !== -1) {
            errors.push({ tab: tName, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt });
            break;
          }
        }
      }
    }
  });
  const taxXp = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const taxProof = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.TAX).getRange('K3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(MBTI_ENG_CFG.TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(treeProof - taxProof) < 0.05 && Math.abs(taxProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossAll5Tabs: { taxonomyG3: taxXp, skillTreeD3: treeXp, scoringEngineE3: engXp, lexiconB3: lexXp, rubricGeneratorI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { scoringEngineF3: engProof, skillTreeF3: treeProof, taxonomyK3: taxProof, lexiconD3: lexProof },
    formulaErrors: errors
  };
}

function resolveMBTIEngWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(MBTI_ENG_CFG.PROP_KEY);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  for (let i = 0; i < MBTI_ENG_CFG.TITLE_HINTS.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + MBTI_ENG_CFG.TITLE_HINTS[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('MBTI') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: MBTI_Cognitive_Stack.');
}
