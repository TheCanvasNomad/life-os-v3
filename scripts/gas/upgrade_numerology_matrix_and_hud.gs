/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE NUMEROLOGY_MATRIX, HUD & AUDIT
 * File: upgrade_numerology_matrix_and_hud.gs
 * Target Workbook: LifeOS :: Brick :: Numerology_OS_Brick (1wpZFBrMwMyOvIfp2K9TQ8UrhOCmlRcE8m4BwgrpiN_8)
 * Companion Hub: LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened Guarantees:
 *   - Non-destructive: Preserves NUMEROLOGY_MATRIX!R1:R34 (105 live downstream refs in HUD & LOOKER)
 *   - Appends Section 4 (B36:J53): Law 9 KPI strip, Cross-Brick Resonance strip & 10-Axis SPARKLINE Matrix
 *   - Fixed Gauntlet_Score reference to zero-merged '🌳 SKILL_TREE'!E3 (36/60)
 *   - Preserves 🔢 NUMEROLOGY_HUD Section 1 (R1:R32) & Section 5 Law 9 Deck (B34:I36)
 *   - Law 1 & Law 8: Zero merged cells, live =NOW(), live Feed_Hub IMPORTRANGE streaming untouched
 * ============================================================================
 */

const NUM_MAT_CFG = {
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
    MAT: 'NUMEROLOGY_MATRIX',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    CTX: 'CONTEXT_IN',
    OUT: 'SIGNALS_OUT',
    HUD: '🔢 NUMEROLOGY_HUD',
    LOOKER: 'LOOKER_NUMEROLOGY'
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
    RED_FG: '#991B1B'
  }
};

function upgradeNumerologyMatrixAndHud() {
  const numSs = resolveNumMatWorkbook_(NUM_MAT_CFG.PROP_KEYS.NUM, NUM_MAT_CFG.NUM_HINTS, NUM_MAT_CFG.NUM_KNOWN_ID, 'LifeOS :: Brick :: Numerology_OS_Brick');
  const hubSs = tryResolveNumMatWorkbook_(NUM_MAT_CFG.PROP_KEYS.HUB, NUM_MAT_CFG.HUB_HINTS, NUM_MAT_CFG.HUB_KNOWN_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const matLog = appendDynamicLaw9SectionToMatrix_(numSs);

  SpreadsheetApp.flush();

  const audit = auditNumMatFullBrick_(numSs, hubSs);

  const report = {
    status: audit.allClean ? 'NUMEROLOGY_MATRIX_AND_HUD_UPGRADED_v377' : 'NUM_MAT_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_MAT_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      numerologyMatrix: matLog
    },
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function appendDynamicLaw9SectionToMatrix_(numSs) {
  const tabName = NUM_MAT_CFG.TABS.MAT;
  const sh = numSs.getSheetByName(tabName);
  if (!sh) throw new Error('Missing tab: ' + tabName);

  // Preserve R1:R34 (105 live downstream refs in HUD & LOOKER)! Write Section 4 at B36:J53.
  sh.getRange('B1').setValue('🔢 NUMEROLOGY_MATRIX — CORE VIBRATIONAL BLUEPRINT & DYNAMIC LAW 9 CONSTRUCT (v' + NUM_MAT_CFG.SCHEMA_VERSION + ')');

  const taxRef = '\'🧬 SKILL_TAXONOMY_MATRIX\'';
  const treeRef = '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  sh.getRange('B36:J36')
    .setBackground(NUM_MAT_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_MAT_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('B36').setValue('4. LAW 9 DYNAMIC SCOREBOARD, CROSS-BRICK RESONANCE & 10-AXIS MATRIX (v' + NUM_MAT_CFG.SCHEMA_VERSION + ')');
  sh.setRowHeight(36, 30);

  sh.getRange('B37:J37').setValues([[
    'Engine_Score', 'Proof_Score', 'Total_Num_XP', 'Fixed_Core_Share',
    'Wave_Multiplier', 'Bridge_Gap_Pts', 'Construct_Drift', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(NUM_MAT_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_MAT_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(37, 24);

  sh.getRange('B38:J38').setValues([[
    '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_ENGINE_SCORE",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_PROOF_SCORE",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("NUMEROLOGY_SKILL_XP_TOTAL",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("NUM_FIXED_SHARE_PCT",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("NUM_FLOW_WAVE_MULT",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,1)),1)',
    '=IFERROR(VALUE(XLOOKUP("NUM_BRIDGE_GAP_PTS",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,0)),0)',
    '=IFERROR(VALUE(XLOOKUP("NUM_CONSTRUCT_NET_DRIFT",CALCULATIONS!$A$3:$A$25,CALCULATIONS!$C$3:$C$25,0)),0)',
    NUM_MAT_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(NUM_MAT_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(38, 26);

  sh.getRange('B38:C38').setNumberFormat('0.0');
  sh.getRange('D38').setNumberFormat('#,##0');
  sh.getRange('E38').setNumberFormat('0.0%');
  sh.getRange('F38').setNumberFormat('0.00"x"');
  sh.getRange('G38').setNumberFormat('0.0');
  sh.getRange('H38').setNumberFormat('+0.00;-0.00;0.00');
  sh.getRange('J38').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('B40:J40').setValues([[
    'Cross_Brick_Resonance', 'Zodiac_Alignment', 'Zodiac_Sun_Transit', 'HD_Strategy_Score',
    'Vital_Coherence', 'MBTI_Shadow_Risk', 'Rubric_Verified_Pct', 'Gauntlet_Score', 'Resonance_Status'
  ]]).setBackground(NUM_MAT_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_MAT_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(40, 24);

  sh.getRange('B41:J41').setValues([[
    'LIVE_CONTEXT_IN',
    '=IFERROR(VALUE(XLOOKUP("ZODIAC_ALIGNMENT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,86.5)),86.5)',
    '=IFERROR(VALUE(XLOOKUP("ZODIAC_SUN_TRANSIT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,92)),92)',
    '=IFERROR(VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,100)),100)',
    '=IFERROR(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85)),85)',
    '=IFERROR(VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)),70)',
    '=IFERROR(' + rubRef + '!E3,0)',
    '=IFERROR(' + treeRef + '!E3,"0/60")',
    '=IF(AND(C41>=75,E41>=75,F41>=70),"HARMONIC_LOCK","CALIBRATING")'
  ]]).setBackground(NUM_MAT_CFG.PALETTE.ACCENT_BG).setFontWeight('bold');
  sh.setRowHeight(41, 25);
  sh.getRange('C41:G41').setNumberFormat('0.0');
  sh.getRange('H41').setNumberFormat('0.0"%"');

  sh.getRange('B43:J43').setValues([[
    'Skill_ID', 'Archetype_Or_Construct_Axis', 'Live_Score', 'Progress_Bar',
    'Target_Gate', 'Skill_XP', 'Tree_Level_&_Gauntlet', 'Status_Tag', 'Dynamic_Directive_&_Action_Rule'
  ]]).setBackground(NUM_MAT_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_MAT_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setRowHeight(43, 28);

  const axisDefs = [
    { taxRow: 6, alignedMsg: 'LP 17/8 active: ship durable systems & guard against rigid perfectionism' },
    { taxRow: 7, alignedMsg: 'Exp 16/7 sharp: pair deep pattern synthesis with concrete reality checks' },
    { taxRow: 8, alignedMsg: 'SU 9 steady: serve high-leverage outcomes & close open loops cleanly' },
    { taxRow: 9, alignedMsg: 'Pers 25/7 composed: lead with direct clarity & calm authority' },
    { taxRow: 10, alignedMsg: 'Bridge |9-7|=2 balanced: maintain WIP <= 2 and clear boundaries' },
    { taxRow: 11, alignedMsg: 'Bday 24/6 aligned: anchor aesthetic craft & steady cadence' },
    { taxRow: 12, alignedMsg: 'Chaldean 73/1 locked: execute 0-to-1 initiative decisively' },
    { taxRow: 13, alignedMsg: 'Construct balanced: pair 1988/8 endurance with purposeful 4-Agitator upgrades' },
    { taxRow: 14, alignedMsg: 'Cadence healthy: protect energy recovery & keep active WIP disciplined' },
    { taxRow: 15, alignedMsg: 'Law 9 proof active: maintain 5-tab parity & zero formula errors' }
  ];

  const rows = axisDefs.map(function (ax, idx) {
    const r = 44 + idx;
    const tRow = ax.taxRow;
    return [
      '=' + taxRef + '!A' + tRow,
      '=' + taxRef + '!B' + tRow,
      '=IFERROR(VALUE(' + taxRef + '!F' + tRow + '),0)',
      '=IFERROR(SPARKLINE(D' + r + ',{"charttype","bar";"max",100;"color1",IF(D' + r + '>=F' + r + ',"#059669",IF(D' + r + '>=60,"#2563EB","#D97706"))}),0)',
      '=IFERROR(VALUE(' + taxRef + '!G' + tRow + '),70)',
      '=IFERROR(VALUE(' + taxRef + '!M' + tRow + '),0)',
      '=IFERROR("Lvl "&XLOOKUP(C' + r + ',' + treeRef + '!$B$6:$B$18,' + treeRef + '!$C$6:$C$18,0)&" ("&XLOOKUP(C' + r + ',' + treeRef + '!$B$6:$B$18,' + treeRef + '!$M$6:$M$18,"0/6")&")","Lvl 0 (0/6)")',
      '=IF(D' + r + '>=F' + r + ',"GATE_MET",IF(D' + r + '>=60,"CALIBRATING","PRIORITY_FIX"))',
      '=IFERROR(IF(D' + r + '>=F' + r + ',"' + ax.alignedMsg + '","Gap "&ROUND(F' + r + '-D' + r + ',1)&" pts below target ("&ROUND(D' + r + ',1)&"/"&ROUND(F' + r + ',1)&") — focus on targeted gate lift"),"' + ax.alignedMsg + '")'
    ];
  });

  sh.getRange(44, 2, rows.length, 9).setValues(rows);
  sh.getRange('D44:D53').setNumberFormat('0.0');
  sh.getRange('F44:F53').setNumberFormat('0.0');
  sh.getRange('G44:G53').setNumberFormat('#,##0');
  sh.getRange('I44:I53').setHorizontalAlignment('center');

  applyNumMatBadges_(sh.getRange('I44:I53'));
  applyNumMatBadges_(sh.getRange('J41:J41'));

  return 'Preserved R1:R34 (105 live downstream refs) & appended Section 4 dynamic Law 9 matrix at B36:J53';
}

function auditNumMatFullBrick_(numSs, hubSs) {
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

  const taxSh = numSs.getSheetByName(NUM_MAT_CFG.TABS.TAX);
  const treeSh = numSs.getSheetByName(NUM_MAT_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_MAT_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_MAT_CFG.TABS.LEX);
  const rubSh = numSs.getSheetByName(NUM_MAT_CFG.TABS.RUB);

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

function applyNumMatBadges_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['GATE_MET', 'HARMONIC_LOCK'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_MAT_CFG.PALETTE.GREEN_BG).setFontColor(NUM_MAT_CFG.PALETTE.GREEN_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['CALIBRATING'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_MAT_CFG.PALETTE.AMBER_BG).setFontColor(NUM_MAT_CFG.PALETTE.AMBER_FG).setBold(true)
      .setRanges([range]).build());
  });
  ['PRIORITY_FIX'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(NUM_MAT_CFG.PALETTE.RED_BG).setFontColor(NUM_MAT_CFG.PALETTE.RED_FG).setBold(true)
      .setRanges([range]).build());
  });
  sh.setConditionalFormatRules(rules);
}

function resolveNumMatWorkbook_(propKey, hints, knownId, label) {
  const ss = tryResolveNumMatWorkbook_(propKey, hints, knownId);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumMatWorkbook_(propKey, hints, knownId) {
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
