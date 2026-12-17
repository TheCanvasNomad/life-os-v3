/**
 * ============================================================================
 * LIFE OS v3.7.7 — NUMEROLOGY_OS_BRICK: UPGRADE CHALDEAN_GEMATRIA_REF & AUDIT
 * File: upgrade_numerology_chaldean_gematria_ref.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Numerology_OS_Brick
 *   - Hub:   LifeOS :: Core :: Feed_Hub
 * ============================================================================
 * Non-Destructive Architecture & Law 1 / Law 3 / Law 8 / Law 9 Enforcement:
 *   1. Preserves existing CHALDEAN_GEMATRIA_REF!R1:R30 intact (Section 1A A–Z
 *      lookup table A5:B30, Section 1B 1–8 Vibration Groups C5:F12, Section 2
 *      Local Baseline Nomenclature C13:F18, and Section 3 Single-Input Scratch
 *      Calculator C19:F23). If the tab is newly created, scaffolds A1:F30
 *      Zero-PII with blank nomenclature inputs.
 *   2. Appends live Scratch_Digit_Matches & Sandbox_Rule to Section 1B (G4:H12).
 *   3. Appends Section 4 (A32:G34): Law 9 Sandbox Isolation & Live Telemetry
 *      Strip (PRIVATE_LOCAL_ONLY / BLOCKED_FROM_EXPORT + live Engine Score,
 *      Proof Score, Total XP, Scratch_Entries_Logged, and =NOW()).
 *   4. Appends Section 5 (A36:G48): 10-slot blank-safe auto-computing Private
 *      Scratchpad (type any word/brand/project OR raw number in Col A; auto-
 *      computes Chaldean sum via A5:B30, Reduced Root 1–9 / Master 11-22-33,
 *      Chaldean 1–8 digit, Planetary Vibration, and 1/6/8 Construct Resonance).
 *   5. Zero merged cells (Law 8), strict Zero-PII in source code (Law 3),
 *      never overwrites live IMPORTRANGE formulas on Feed_Hub!SIGNAL_BUS (Law 1),
 *      and verifies exact 5-tab XP/Proof parity across canonical KPI cells.
 * ============================================================================
 */

const NUM_GEM_CFG = {
  SCHEMA_VERSION: '3.7.7',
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
    GEM: 'CHALDEAN_GEMATRIA_REF',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#F1F5F9',
    ACCENT_BG: '#EEF2FF',
    SANDBOX_BG: '#FEF3C7',
    SANDBOX_FG: '#92400E',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  AZ_CIPHER: [
    ['A', 1], ['B', 2], ['C', 3], ['D', 4], ['E', 5], ['F', 8], ['G', 3],
    ['H', 5], ['I', 1], ['J', 1], ['K', 2], ['L', 3], ['M', 4], ['N', 5],
    ['O', 7], ['P', 8], ['Q', 1], ['R', 2], ['S', 3], ['T', 4], ['U', 6],
    ['V', 6], ['W', 6], ['X', 5], ['Y', 1], ['Z', 7]
  ],
  CIPHER_ROWS: [
    [1, 'A, I, J, Q, Y', 'Sun (Keter)', 'Sovereign Initiation, Leadership & Originality'],
    [2, 'B, K, R', 'Moon (Yesod)', 'Attunement, Diplomacy & Duality'],
    [3, 'C, G, L, S', 'Jupiter (Chesed)', 'Expression, Expansion & Synthesis'],
    [4, 'D, M, T', 'Uranus / Rahu', 'Structural Agitation, Systems & Order'],
    [5, 'E, H, N, X', 'Mercury (Hod)', 'Velocity, Intellect & Communication'],
    [6, 'U, V, W', 'Venus (Tiferet)', 'Harmony, Aesthetics & Magnetism'],
    [7, 'O, Z', 'Neptune / Ketu', 'Mystic Inquiry, Forensics & Depth'],
    [8, 'F, P', 'Saturn (Binah)', 'Material Mastery, Karma & Discipline']
  ]
};

function upgradeNumerologyChaldeanGematriaRef() {
  const numSs = resolveNumGemWorkbook_(
    NUM_GEM_CFG.PROP_KEYS.NUM,
    NUM_GEM_CFG.NUM_HINTS,
    'LifeOS :: Brick :: Numerology_OS_Brick'
  );
  const hubSs = tryResolveNumGemWorkbook_(NUM_GEM_CFG.PROP_KEYS.HUB, NUM_GEM_CFG.HUB_HINTS);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const gemLog = upgradeChaldeanSandboxNonDestructive_(numSs);
  const syncLog = verifySignalsOutAndHubFreshness_(numSs, hubSs, nowStr);

  SpreadsheetApp.flush();

  const audit = auditNumGemAnd5TabParity_(numSs, hubSs);

  const report = {
    status: audit.allClean ? 'CHALDEAN_GEMATRIA_REF_UPGRADED_AND_AUDITED' : 'NUM_GEM_AUDIT_CHECK_REQUIRED',
    workbook: numSs.getName(),
    schemaVersion: NUM_GEM_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: {
      chaldeanSandbox: gemLog,
      signalsAndHub: syncLog
    },
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function upgradeChaldeanSandboxNonDestructive_(numSs) {
  const tabName = NUM_GEM_CFG.TABS.GEM;
  let sh = numSs.getSheetByName(tabName);
  let createdNew = false;

  if (!sh) {
    sh = numSs.insertSheet(tabName);
    createdNew = true;
    scaffoldBaseChaldeanSections_(sh);
  }

  // Ensure grid capacity (at least 52 rows x 8 cols) without truncating existing data
  if (sh.getMaxRows() < 52) {
    sh.insertRowsAfter(sh.getMaxRows(), 52 - sh.getMaxRows());
  }
  if (sh.getMaxColumns() < 8) {
    sh.insertColumnsAfter(sh.getMaxColumns(), 8 - sh.getMaxColumns());
  }

  // 1. Append live Scratch_Digit_Matches & Sandbox_Rule alongside Section 1B (G4:H12)
  sh.getRange('G4:H4')
    .setValues([['Scratch_Digit_Matches', 'Sandbox_Rule']])
    .setBackground(NUM_GEM_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_GEM_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  const groupMeta = [];
  for (let i = 0; i < 8; i++) {
    const r = 5 + i;
    groupMeta.push([
      '=IFERROR(COUNTIF($D$39:$D$48,C' + r + '),0)',
      'Local reference only — never exported'
    ]);
  }
  sh.getRange('G5:H12').setValues(groupMeta);
  sh.getRange('G5:G12').setHorizontalAlignment('center').setFontWeight('bold').setNumberFormat('#,##0');
  sh.getRange('H5:H12').setFontColor('#475569');
  for (let r = 5; r <= 12; r++) {
    sh.getRange(r, 7, 1, 2).setBackground(((r - 5) % 2 === 0) ? '#FFFFFF' : NUM_GEM_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange('G4:H12').setBorder(true, true, true, true, true, true, NUM_GEM_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  // 2. Section 4 (A32:G34): Law 9 Sandbox Isolation & Live Telemetry Strip (Zero Merged Cells)
  sh.getRange('A32:G32').clearContent()
    .setBackground(NUM_GEM_CFG.PALETTE.HEADER_BG)
    .setFontColor(NUM_GEM_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A32').setValue('🔒 4. LAW 9 SANDBOX ISOLATION & LIVE NUMEROLOGY TELEMETRY (PRIVATE_LOCAL_ONLY — ZERO EXPORT)');
  sh.setRowHeight(32, 30);

  sh.getRange('A33:G33')
    .setValues([[
      'Sandbox_Isolation',
      'Export_Policy',
      'Ref_Engine_Score',
      'Ref_Proof_Score',
      'Ref_Total_XP',
      'Scratch_Entries_Logged',
      'Last_Synced_UTC'
    ]])
    .setBackground(NUM_GEM_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_GEM_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(33, 24);

  sh.getRange('A34:G34')
    .setValues([[
      'PRIVATE_LOCAL_ONLY',
      'BLOCKED_FROM_EXPORT',
      '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
      '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
      '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
      '=IFERROR(COUNTIF($A$39:$A$48,"?*"),0)',
      '=NOW()'
    ]])
    .setBackground(NUM_GEM_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(34, 26);

  sh.getRange('A34:B34')
    .setBackground(NUM_GEM_CFG.PALETTE.SANDBOX_BG)
    .setFontColor(NUM_GEM_CFG.PALETTE.SANDBOX_FG);
  sh.getRange('C34:D34').setNumberFormat('0.0');
  sh.getRange('E34:F34').setNumberFormat('#,##0');
  sh.getRange('G34').setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange('A33:G34').setBorder(true, true, true, true, true, true, NUM_GEM_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  // 3. Section 5 (A36:G48): Multi-Entry Auto-Computing Private Scratchpad (Zero Merged Cells)
  sh.getRange('A36:G36').clearContent()
    .setBackground(NUM_GEM_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(NUM_GEM_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setFontSize(10);
  sh.getRange('A36').setValue('🧪 5. MULTI-ENTRY PRIVATE SCRATCHPAD (TYPE ANY WORD/BRAND/NOTE OR NUMBER IN COL A — AUTO-COMPUTES FROM A5:B30)');
  sh.setRowHeight(36, 26);

  sh.getRange('A37:G37')
    .setValues([[
      'Scratch_Name_Or_Note',
      'Raw_Cipher_Sum',
      'Reduced_Root_1_9',
      'Chaldean_1_8_Digit',
      'Planetary_Vibration_Meaning',
      'Construct_Resonance',
      'Privacy_Tag'
    ]])
    .setBackground(NUM_GEM_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(37, 25);

  const scratchRows = [];
  for (let idx = 0; idx < 11; idx++) {
    const r = 38 + idx;
    const label = (idx === 0) ? 'Sample: LIFEOS' : '';
    const sumFormula = '=IF(TRIM(A' + r + '&"")="","",IF(ISNUMBER(A' + r + '),A' + r + ',LET(v_s,REGEXREPLACE(UPPER(TRIM(REGEXREPLACE(A' + r + '&"","(?i)^sample:\\s*",""))),"[^A-Z]",""),IF(LEN(v_s)=0,"",SUM(ARRAYFORMULA(IFERROR(XLOOKUP(MID(v_s,SEQUENCE(LEN(v_s)),1),$A$5:$A$30,$B$5:$B$30,0),0)))))))';
    const rootFormula = '=IF(NOT(ISNUMBER(B' + r + ')),"",IF(OR(B' + r + '=11,B' + r + '=22,B' + r + '=33),B' + r + ',MOD(B' + r + '-1,9)+1))';
    const digit18Formula = '=IF(NOT(ISNUMBER(B' + r + ')),"",MOD(B' + r + '-1,8)+1)';
    const meaningFormula = '=IF(NOT(ISNUMBER(D' + r + ')),"",IFERROR(XLOOKUP(D' + r + ',$C$5:$C$12,$E$5:$E$12,"")&" — "&XLOOKUP(D' + r + ',$C$5:$C$12,$F$5:$F$12,""),""))';
    const resonanceFormula = '=IF(NOT(ISNUMBER(C' + r + ')),"",IF(OR(C' + r + '=1,C' + r + '=6,C' + r + '=8),"★ DIRECT CONSTRUCT (1/6/8)",IF(OR(C' + r + '=7,C' + r + '=9),"HARMONIC SEEKER/SAGE (7/9)",IF(OR(C' + r + '=11,C' + r + '=22,C' + r + '=33),"MASTER VIBRATION","CATALYTIC / NEUTRAL"))))';
    scratchRows.push([
      label,
      sumFormula,
      rootFormula,
      digit18Formula,
      meaningFormula,
      resonanceFormula,
      'LOCAL_SANDBOX_ONLY'
    ]);
  }
  sh.getRange(38, 1, scratchRows.length, 7).setValues(scratchRows);
  sh.getRange('A38:G38').setBackground(NUM_GEM_CFG.PALETTE.ACCENT_BG).setFontWeight('bold');
  sh.setRowHeight(38, 24);
  for (let r = 39; r <= 48; r++) {
    sh.setRowHeight(r, 23);
    sh.getRange(r, 1, 1, 7).setBackground(((r - 39) % 2 === 0) ? '#FFFFFF' : NUM_GEM_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange('B38:D48').setHorizontalAlignment('center').setFontWeight('bold').setNumberFormat('#,##0');
  sh.getRange('F38:G48').setHorizontalAlignment('center');
  sh.getRange('G38:G48').setFontColor('#92400E').setFontWeight('bold');
  sh.getRange('A37:G48').setBorder(true, true, true, true, true, true, NUM_GEM_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  // Conditional formatting badges on Section 5 Construct_Resonance (F38:F48)
  const rules = sh.getConditionalFormatRules().filter(function (rule) {
    return !rule.getRanges().some(function (rng) { return rng.getA1Notation() === 'F38:F48'; });
  });
  const resRange = sh.getRange('F38:F48');
  rules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('DIRECT CONSTRUCT')
      .setBackground(NUM_GEM_CFG.PALETTE.GREEN_BG)
      .setFontColor(NUM_GEM_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([resRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('HARMONIC')
      .setBackground(NUM_GEM_CFG.PALETTE.BLUE_BG)
      .setFontColor(NUM_GEM_CFG.PALETTE.BLUE_FG)
      .setBold(true)
      .setRanges([resRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('MASTER')
      .setBackground(NUM_GEM_CFG.PALETTE.SANDBOX_BG)
      .setFontColor(NUM_GEM_CFG.PALETTE.SANDBOX_FG)
      .setBold(true)
      .setRanges([resRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('CATALYTIC')
      .setBackground(NUM_GEM_CFG.PALETTE.SLATE_BG)
      .setFontColor(NUM_GEM_CFG.PALETTE.SLATE_FG)
      .setRanges([resRange])
      .build()
  );
  sh.setConditionalFormatRules(rules);

  sh.getRange('A32:G48').setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange('G4:H12').setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.setHiddenGridlines(true);

  const colWidths = { 1: 185, 2: 145, 3: 175, 4: 185, 5: 295, 6: 220, 7: 185, 8: 235 };
  Object.keys(colWidths).forEach(function (c) {
    sh.setColumnWidth(parseInt(c, 10), colWidths[c]);
  });

  return (createdNew ? 'Scaffolded & upgraded ' : 'Non-destructively upgraded ') + tabName +
    ' (preserved R1:R30, added Section 1B live match counter G4:H12, Section 4 Law 9 Telemetry A32:G34, and Section 5 10-slot auto-computing scratchpad A36:G48)';
}

function scaffoldBaseChaldeanSections_(sh) {
  sh.getRange('A1:F1').setBackground(NUM_GEM_CFG.PALETTE.HEADER_BG).setFontColor(NUM_GEM_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.getRange('A1').setValue('🔠 CHALDEAN_GEMATRIA_REF — 1–8 CIPHER, BASELINE NOMENCLATURE & LOCAL SCRATCH SANDBOX');
  sh.getRange('A2').setValue('Strictly Private Reference & Local Scratch Calculator • Scratch Text & Baseline Nomenclature NEVER Export to LOOKER_NUMEROLOGY or SIGNALS_OUT');
  sh.getRange('A3').setValue('1A. CHALDEAN CIPHER (A–Z)');
  sh.getRange('C3').setValue('1B. CHALDEAN 1–8 VIBRATION GROUPS');
  sh.getRange('A4:F4').setValues([['Letter', 'Value (1–8)', 'Group #', 'Assigned Letters', 'Planetary / Ray', 'Vibrational Essence']]);
  sh.getRange(5, 1, NUM_GEM_CFG.AZ_CIPHER.length, 2).setValues(NUM_GEM_CFG.AZ_CIPHER);
  sh.getRange(5, 3, NUM_GEM_CFG.CIPHER_ROWS.length, 4).setValues(NUM_GEM_CFG.CIPHER_ROWS);
}

function verifySignalsOutAndHubFreshness_(numSs, hubSs, nowStr) {
  const tax = numSs.getSheetByName(NUM_GEM_CFG.TABS.TAX);
  const eng = numSs.getSheetByName(NUM_GEM_CFG.TABS.ENG);

  const xpVal = tax ? Math.round(Number(tax.getRange('G3').getValue() || 0)) : 0;
  const proofVal = eng ? Math.round(Number(eng.getRange('F3').getValue() || 0) * 10) / 10 : 0;
  const engVal = eng ? Math.round(Number(eng.getRange('A3').getValue() || 0) * 10) / 10 : 0;
  const waveMult = eng ? Math.round(Number(eng.getRange('C15').getValue() || 1) * 100) / 100 : 1.0;

  // Law 1 safeguard: refresh only non-formula timestamp cells on SIGNALS_OUT;
  // NEVER overwrite live IMPORTRANGE formulas on Feed_Hub!SIGNAL_BUS.
  let outTimestampsTouched = 0;
  const out = numSs.getSheetByName(NUM_GEM_CFG.TABS.OUT);
  if (out && out.getLastRow() >= 2) {
    for (let r = 2; r <= out.getLastRow(); r++) {
      if (!out.getRange(r, 8).getFormula()) {
        out.getRange(r, 8).setFormula('=NOW()');
        outTimestampsTouched++;
      }
    }
  }

  let hubNumRowsVerified = 0;
  if (hubSs) {
    const bus = hubSs.getSheetByName('SIGNAL_BUS');
    if (bus && bus.getLastRow() >= 2) {
      const bVals = bus.getRange(2, 1, bus.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < bVals.length; i++) {
        const k = String(bVals[i][0] || '').trim();
        if (k.indexOf('NUMEROLOGY_') === 0 || k.indexOf('NUM_') === 0) {
          hubNumRowsVerified++;
        }
      }
    }
  }

  return {
    checkedTimestampUtc: nowStr,
    outTimestampsUpgradedToNow: outTimestampsTouched,
    hubSignalBusNumRowsVerified: hubNumRowsVerified,
    law1ImportRangePreserved: true,
    xp: xpVal,
    proof: proofVal,
    engine: engVal,
    waveMult: waveMult
  };
}

function auditNumGemAnd5TabParity_(numSs, hubSs) {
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
            errors.push({
              workbook: numSs.getName(),
              tab: sh.getName(),
              cell: sh.getRange(r + 1, c + 1).getA1Notation(),
              value: s
            });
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
                errors.push({
                  workbook: hubSs.getName(),
                  tab: 'SIGNAL_BUS',
                  cell: bus.getRange(r + 2, c + 1).getA1Notation(),
                  value: s
                });
                break;
              }
            }
          }
        }
      }
    }
  }

  // Canonical zero-merged KPI cells across 5 tabs + CHALDEAN_GEMATRIA_REF Section 4
  const taxSh = numSs.getSheetByName(NUM_GEM_CFG.TABS.TAX);
  const rubSh = numSs.getSheetByName(NUM_GEM_CFG.TABS.RUB);
  const treeSh = numSs.getSheetByName(NUM_GEM_CFG.TABS.TREE);
  const engSh = numSs.getSheetByName(NUM_GEM_CFG.TABS.ENG);
  const lexSh = numSs.getSheetByName(NUM_GEM_CFG.TABS.LEX);
  const gemSh = numSs.getSheetByName(NUM_GEM_CFG.TABS.GEM);

  const parseNum = function (v) {
    if (typeof v === 'number') return v;
    const m = String(v || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : -1;
  };

  const taxXp = taxSh ? parseNum(taxSh.getRange('G3').getValue()) : -1;
  const rubXp = rubSh ? parseNum(rubSh.getRange('I3').getValue()) : -1;
  const treeXp = treeSh ? parseNum(treeSh.getRange('B3').getValue()) : -1;
  const engXp = engSh ? parseNum(engSh.getRange('E3').getValue()) : -1;
  const lexXp = lexSh ? parseNum(lexSh.getRange('B3').getValue()) : -1;
  const gemXp = gemSh ? parseNum(gemSh.getRange('E34').getValue()) : -1;

  const engProof = engSh ? parseNum(engSh.getRange('F3').getValue()) : -1;
  const treeProof = treeSh ? parseNum(treeSh.getRange('F3').getValue()) : -1;
  const lexProof = lexSh ? parseNum(lexSh.getRange('D3').getValue()) : -1;
  const gemProof = gemSh ? parseNum(gemSh.getRange('D34').getValue()) : -1;

  const engScore = engSh ? parseNum(engSh.getRange('A3').getValue()) : -1;
  const gemEng = gemSh ? parseNum(gemSh.getRange('C34').getValue()) : -1;

  const xpParity = (
    taxXp > 0 &&
    taxXp === rubXp &&
    rubXp === treeXp &&
    treeXp === engXp &&
    engXp === lexXp &&
    lexXp === gemXp
  );
  const proofParity = (
    engProof > 0 &&
    Math.abs(engProof - treeProof) < 0.05 &&
    Math.abs(engProof - lexProof) < 0.05 &&
    Math.abs(engProof - gemProof) < 0.05
  );
  const engParity = (engScore > 0 && Math.abs(engScore - gemEng) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity && engParity),
    totalCellsScanned: totalCellsScanned,
    formulaErrorCount: errors.length,
    formulaErrors: errors,
    xpParityLocked: xpParity,
    xpAcrossTabs: { taxG3: taxXp, rubI3: rubXp, treeB3: treeXp, engE3: engXp, lexB3: lexXp, gemE34: gemXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof, gemD34: gemProof },
    engineParityLocked: engParity,
    engineAcrossTabs: { engA3: engScore, gemC34: gemEng }
  };
}

function resolveNumGemWorkbook_(propKey, hints, label) {
  const ss = tryResolveNumGemWorkbook_(propKey, hints);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveNumGemWorkbook_(propKey, hints) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(propKey);
  if (savedId) {
    try { return SpreadsheetApp.openById(savedId); } catch (e) {}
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
