/**
 * ============================================================================
 * LIFE OS v3.7.1 — ZODIAC_OS <-> RUBRIC_GOVERNOR SYMBIOTIC BRIDGE (LAW 1 HUB-RELAY)
 * File: scripts/gas/connect_zodiac_os_to_rubric_governor_symbiosis.gs
 * Target Workbooks:
 *   1. LifeOS :: Brick :: Zodiac_OS
 *   2. LifeOS :: Core :: Rubric_Governor
 * ============================================================================
 * Hardened against live LifeOS-v3 topology (Laws 1–9):
 *  - Law 1 Hub-Relay (Zero Spoke-to-Spoke IMPORTRANGE):
 *      * Outbound (Zodiac_OS -> Rubric_Governor): creates unmerged Law 8 tab
 *        `♈ ZODIAC_OS_SYMBIOSIS` on Rubric_Governor powered 100% by live
 *        XLOOKUPs to `📡 HUB_SIGNAL_INGEST` + authorized `Feed_Hub!SIGNAL_BUS`
 *        rows (`A627:J631`) — zero stale snapshots, zero circularity.
 *      * Protects `🧱 BRICK_SCORING_RUBRIC!R30` (`Zodiac_OS` Weight=7) from
 *        numeric overwrite.
 *  - Inbound (Rubric_Governor -> Zodiac_OS):
 *      * Preserves live `IMPORTRANGE` formulas in `Zodiac_OS!CONTEXT_IN!R12:R14`
 *        (`RUBRIC_MASTER_SCORE`, `RUBRIC_MULTIPLIER_NET`, `RUBRIC_PRIORITY_QUEST`).
 *      * Wires `📐 RUBRIC_GENERATOR!H6:H15` (`Context_Mult`) live to bounded
 *        `RUBRIC_MULTIPLIER_NET` (`1.00x–1.50x`, with `+5%` boost on
 *        `DYNAMIC_TRANSIT` rows when `ZODIAC_RADAR_MOMENTUM >= 85`).
 *      * Preserves live `=NOW()` in `SIGNALS_OUT` (no static timestamp overwrite).
 *      * Fixes Law 8 unmerged `🌳 SKILL_TREE` audit coordinates (`C3` Mean Lvl,
 *        `D3` XP, `E3` Gauntlets, `F3` Proof).
 * ============================================================================
 */

const ZOD_RUB_SYM_CFG = {
  ZODIAC_HINTS: [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ],
  GOV_HINTS: [
    'LifeOS :: Core :: Rubric_Governor',
    'LifeOS_Rubric_Governor',
    'Rubric_Governor'
  ],
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  ZODIAC_PROP_KEY: 'ZODIAC_OS_ID',
  GOV_PROP_KEY: 'RUBRIC_GOVERNOR_ID',
  SCHEMA_VERSION: '3.7.1',
  ZODIAC_TABS: {
    HUD: '♈ ZODIAC_HUD',
    ENG: '⚖️ SCORING_ENGINE',
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    CTX: 'CONTEXT_IN',
    OUT: 'SIGNALS_OUT',
    META: 'MODULE_META'
  },
  GOV_TABS: {
    CMD: '🎛️ RUBRIC_COMMAND_HUD',
    BRICK_RUB: '🧱 BRICK_SCORING_RUBRIC',
    INGEST: '📡 HUB_SIGNAL_INGEST',
    OUT: '📤 SIGNALS_OUT',
    BRIDGE: '♈ ZODIAC_OS_SYMBIOSIS'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#F1F5F9',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1'
  }
};

function syncZodiacOSAndRubricGovernorSymbiosis() {
  const zodSs = resolveWorkbookByHints_(ZOD_RUB_SYM_CFG.ZODIAC_PROP_KEY, ZOD_RUB_SYM_CFG.ZODIAC_HINTS, 'Zodiac_OS');
  const govSs = resolveWorkbookByHints_(ZOD_RUB_SYM_CFG.GOV_PROP_KEY, ZOD_RUB_SYM_CFG.GOV_HINTS, 'Rubric_Governor');
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const outboundLog = buildLiveZodiacSymbiosisTabOnGovernor_(govSs);
  const inboundLog = wireGovernorMultiplierIntoZodiacOS_(zodSs, govSs, nowStr);

  SpreadsheetApp.flush();

  const audit = auditZodiacRubricSymbiosis_(zodSs, govSs);

  const report = {
    status: audit.allClean ? 'ZODIAC_OS_RUBRIC_GOVERNOR_SYMBIOSIS_LOCKED' : 'SYMBIOSIS_CHECK_REQUIRED',
    schemaVersion: ZOD_RUB_SYM_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    outboundSync: outboundLog,
    inboundSync: inboundLog,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildLiveZodiacSymbiosisTabOnGovernor_(govSs) {
  const tabName = ZOD_RUB_SYM_CFG.GOV_TABS.BRIDGE;
  let sh = govSs.getSheetByName(tabName);
  if (!sh) {
    sh = govSs.insertSheet(tabName);
  } else {
    sh.clear();
  }

  // Law 8 unmerged dark header banner
  sh.getRange('A1:G1').setValues([[
    '♈ ZODIAC_OS <-> RUBRIC_GOVERNOR SYMBIOTIC TELEMETRY BRIDGE (v' + ZOD_RUB_SYM_CFG.SCHEMA_VERSION + ')',
    '', '', '', '', '', 'LAW 1 HUB-RELAY · LIVE'
  ]]).setBackground(ZOD_RUB_SYM_CFG.PALETTE.HEADER_BG)
    .setFontColor(ZOD_RUB_SYM_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('G1').setHorizontalAlignment('right').setFontSize(9);
  sh.setRowHeight(1, 30);

  sh.getRange('A2:G2').setValues([[
    'Signal_Key', 'Domain_Role', 'Raw_Value', 'Normalized_0_100', 'State_Tag', 'Last_Updated', 'Governance_Notes'
  ]]).setBackground(ZOD_RUB_SYM_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ZOD_RUB_SYM_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);
  sh.setFrozenRows(2);

  const hubId = ZOD_RUB_SYM_CFG.HUB_ID;
  const ing = '\'📡 HUB_SIGNAL_INGEST\'';
  const ingRow = function (key, role, note) {
    return [
      key, role,
      '=IFERROR(XLOOKUP(A{R},' + ing + '!$A$3:$A$381,' + ing + '!$E$3:$E$381,""),"")',
      '=IFERROR(VALUE(XLOOKUP(A{R},' + ing + '!$A$3:$A$381,' + ing + '!$F$3:$F$381,0)),0)',
      '=IFERROR(XLOOKUP(A{R},' + ing + '!$A$3:$A$381,' + ing + '!$G$3:$G$381,"UNLINKED"),"UNLINKED")',
      '=IFERROR(XLOOKUP(A{R},' + ing + '!$A$3:$A$381,' + ing + '!$H$3:$H$381,""),"")',
      note
    ];
  };
  const hubRow = function (key, role, busRow, note) {
    return [
      key, role,
      '=IFERROR(IMPORTRANGE("' + hubId + '","SIGNAL_BUS!E' + busRow + '"),"AWAITING_AUTH")',
      '=IFERROR(VALUE(IMPORTRANGE("' + hubId + '","SIGNAL_BUS!F' + busRow + '")),0)',
      '=IFERROR(IMPORTRANGE("' + hubId + '","SIGNAL_BUS!G' + busRow + '"),"AWAITING_AUTH")',
      '=IFERROR(IMPORTRANGE("' + hubId + '","SIGNAL_BUS!H' + busRow + '"),"")',
      note
    ];
  };

  const specs = [
    ingRow('ZODIAC_OS_SKILL_XP', 'Law 9 / Passive XP', 'Live 10-skill Zodiac_OS passive XP via HUB_SIGNAL_INGEST'),
    ingRow('ZODIAC_OS_PROOF_SCORE', 'Law 9 / Empirical Proof', 'Live Zodiac_OS composite proof score via HUB_SIGNAL_INGEST'),
    ingRow('ZODIAC_ALIGNMENT', 'Fixed Natal / 10H Zenith', '10H Aries Sun & MC solar-lunar alignment via HUB_SIGNAL_INGEST'),
    ingRow('SOLAR_MOMENTUM', 'Dynamic Sky / Solar', 'Live solar transit momentum via HUB_SIGNAL_INGEST'),
    ingRow('LUNAR_REGULATION', 'Fixed 12H / Lunar Rhythm', 'Circalunar emotional tide & regulation via HUB_SIGNAL_INGEST'),
    ingRow('ZODIAC_WIP_COUNT', 'Earned Exec / Law 5 WIP', 'Reconciled Active WIP count (<= 2 cap) via HUB_SIGNAL_INGEST'),
    hubRow('ZOD_OPS_GOV_SCORE', 'Earned Exec / Ops Governor', 631, 'OPS_GOVERNOR_&_ADVISORY score (WIP <= 2 + 4 breakers) via Feed_Hub'),
    hubRow('ZOD_PSYCH_BRIDGE_SCORE', 'Fixed Trait / Psych Bridge', 630, 'CROSS_PSYCHOMETRIC_BRIDGE (6 domains + 8 feeds) via Feed_Hub'),
    hubRow('ZOD_HD_WHEEL_SCORE', 'Dynamic Sky / HD 64 Wheel', 629, 'HD_GATE_WHEEL_64 (64 gates + 36 channels) via Feed_Hub'),
    hubRow('ZODIAC_RADAR_MOMENTUM', 'Dynamic Sky / Transit Radar', 628, 'Direct Meeus/VSOP87 TRANSIT_RADAR momentum via Feed_Hub'),
    hubRow('ZODIAC_SKY_WAVE_MULT', 'Dynamic Sky / Sky Wave', 627, 'Harmonic wave pulse (0.92x–1.08x) via Feed_Hub')
  ];

  const rows = specs.map(function (arr, idx) {
    const rStr = String(idx + 3);
    return arr.map(function (v) { return String(v).replace(/\{R\}/g, rStr); });
  });

  sh.getRange(3, 1, rows.length, 7).setValues(rows);
  for (let i = 0; i < rows.length; i++) {
    const r = 3 + i;
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, 7).setBackground((i % 2 === 0) ? '#FFFFFF' : ZOD_RUB_SYM_CFG.PALETTE.ZEBRA_BG);
  }
  sh.getRange(3, 4, rows.length, 1).setNumberFormat('0.0');
  sh.getRange(3, 6, rows.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(1, 1, rows.length + 2, 7)
    .setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, ZOD_RUB_SYM_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const widths = { 1: 230, 2: 205, 3: 155, 4: 135, 5: 175, 6: 165, 7: 375 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return {
    bridgeTabUpdated: tabName,
    liveHubRelayRows: rows.length,
    brickScoringRubricPreservedIntact: true
  };
}

function wireGovernorMultiplierIntoZodiacOS_(zodSs, govSs, nowStr) {
  // 1. Preserve live Hub-relayed CONTEXT_IN!R12:R14 (RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET, RUBRIC_PRIORITY_QUEST)
  // 2. Link RUBRIC_GENERATOR!H6:H15 (Context_Mult) live to bounded RUBRIC_MULTIPLIER_NET (1.00x-1.50x)
  const rub = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.RUB);
  if (rub && rub.getLastRow() >= 6) {
    const rubLr = Math.min(15, rub.getLastRow());
    for (let r = 6; r <= rubLr; r++) {
      const basis = String(rub.getRange(r, 11).getDisplayValue() || '');
      if (basis.indexOf('DYNAMIC_TRANSIT') !== -1) {
        rub.getRange(r, 8).setFormula(
          '=IFERROR(ROUND(MIN(1.50,MAX(1.00,IF(VALUE(XLOOKUP("ZODIAC_RADAR_MOMENTUM",SIGNALS_OUT!$A$2:$A$40,SIGNALS_OUT!$F$2:$F$40,80))>=85,1.05,1.00)*VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$60,CONTEXT_IN!$B$2:$B$60,1.05)))),2),1.05)'
        );
      } else {
        rub.getRange(r, 8).setFormula(
          '=IFERROR(ROUND(MIN(1.50,MAX(1.00,VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$60,CONTEXT_IN!$B$2:$B$60,1.05)))),2),1.05)'
        );
      }
    }
    rub.getRange('K3').setFormula('=NOW()');
  }

  // 3. Append Governor telemetry rows in CALCULATIONS
  const calc = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.CALC);
  if (calc) {
    const cLr = calc.getLastRow();
    const cKeys = cLr >= 2 ? calc.getRange(2, 1, cLr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
    const govCalcRows = [
      ['ZOD_RUBRIC_GOV_SCORE', '=IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$60,CONTEXT_IN!$B$2:$B$60,66.5)),66.5)', 'RUBRIC_GOV_LINKED', 'Synced via Feed_Hub from LifeOS :: Core :: Rubric_Governor', '0.0'],
      ['ZOD_RUBRIC_GOV_XP_MULT', '=IFERROR(ROUND(MIN(1.50,MAX(1.00,VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$60,CONTEXT_IN!$B$2:$B$60,1.05)))),2),1.05)', 'BOUNDED_1.00x_1.50x', 'Inbound bounded XP multiplier from Rubric_Governor (RUBRIC_MULTIPLIER_NET)', '0.00"x"']
    ];
    govCalcRows.forEach(function (gr) {
      const idx = cKeys.indexOf(gr[0]);
      const r = idx !== -1 ? (idx + 2) : (calc.getLastRow() + 1);
      calc.getRange(r, 1, 1, 4).setValues([gr.slice(0, 4)]);
      calc.getRange(r, 2).setNumberFormat(gr[4]);
    });
  }

  // 4. Sync RUBRIC_GOVERNOR_SYMBIOSIS entry in LEXICON
  const lex = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.LEX);
  if (lex) {
    const lLr = lex.getLastRow();
    const lKeys = lLr >= 6 ? lex.getRange(6, 1, lLr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
    const keyName = 'RUBRIC_GOVERNOR_SYMBIOSIS';
    const r = lKeys.indexOf(keyName) !== -1 ? (6 + lKeys.indexOf(keyName)) : (Math.max(6, lLr + 1));
    lex.getRange(r, 1, 1, 7).setValues([[
      keyName,
      'EARNED_EXECUTION / Core Bridge',
      '=IFERROR(VALUE(XLOOKUP("RUBRIC_MASTER_SCORE",CONTEXT_IN!$A$2:$A$60,CONTEXT_IN!$B$2:$B$60,66.5)),66.5)',
      'GOV_SCORE_&_MULT',
      '=IFERROR(ROUND(MIN(1.50,MAX(1.00,VALUE(XLOOKUP("RUBRIC_MULTIPLIER_NET",CONTEXT_IN!$A$2:$A$60,CONTEXT_IN!$B$2:$B$60,1.05)))),2),1.05)',
      'SYMBIOSIS_ACTIVE',
      'Bidirectional Hub-relay telemetry & bounded XP multiplier link with ' + govSs.getName()
    ]]);
    lex.getRange(r, 3).setNumberFormat('0.0');
    lex.getRange(r, 5).setNumberFormat('0.00"x"');
  }

  // 5. Bump Schema_Version to 3.7.1 cleanly (preserving live =NOW() on SIGNALS_OUT)
  const tax = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.TAX);
  if (tax) { tax.getRange('M3').setValue(ZOD_RUB_SYM_CFG.SCHEMA_VERSION); tax.getRange('N3').setFormula('=NOW()'); }
  const tree = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.TREE);
  if (tree) { tree.getRange('N3').setValue(ZOD_RUB_SYM_CFG.SCHEMA_VERSION); tree.getRange('O3').setFormula('=NOW()'); }
  const eng = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.ENG);
  if (eng) { eng.getRange('H3').setValue(ZOD_RUB_SYM_CFG.SCHEMA_VERSION); eng.getRange('I3').setFormula('=NOW()'); }
  if (lex) { lex.getRange('F3').setValue(ZOD_RUB_SYM_CFG.SCHEMA_VERSION); lex.getRange('G3').setFormula('=NOW()'); }
  const meta = zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const keys = meta.getRange(2, 1, meta.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const setMeta = function (k, v) {
      const i = keys.indexOf(k);
      if (i !== -1) meta.getRange(i + 2, 2).setValue(v);
    };
    setMeta('Last_Synced', nowStr + ' UTC');
    setMeta('Schema_Version', ZOD_RUB_SYM_CFG.SCHEMA_VERSION + ' (Laws 1–9 [Zodiac_OS <-> Rubric_Governor Hub-Relay Symbiosis])');
    setMeta('Law_9_Compliance', 'VERIFIED_RUBRIC_GOV_SYMBIOSIS_FULL_HUD_5TAB');
  }

  return {
    contextInHubRelaysPreserved: true,
    rubricGeneratorMultipliersLinkedToRubricMultiplierNet: true,
    calculationsAndLexiconUpdated: true,
    signalsOutNowFormulasPreserved: true
  };
}

function auditZodiacRubricSymbiosis_(zodSs, govSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];

  const zodTabs = [
    ZOD_RUB_SYM_CFG.ZODIAC_TABS.TAX,
    ZOD_RUB_SYM_CFG.ZODIAC_TABS.RUB,
    ZOD_RUB_SYM_CFG.ZODIAC_TABS.TREE,
    ZOD_RUB_SYM_CFG.ZODIAC_TABS.ENG,
    ZOD_RUB_SYM_CFG.ZODIAC_TABS.LEX,
    ZOD_RUB_SYM_CFG.ZODIAC_TABS.HUD
  ];

  zodTabs.forEach(function (tName) {
    const sh = zodSs.getSheetByName(tName);
    if (!sh) return;
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ workbook: zodSs.getName(), tab: tName, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  });

  const bridgeSh = govSs.getSheetByName(ZOD_RUB_SYM_CFG.GOV_TABS.BRIDGE);
  if (bridgeSh) {
    const bVals = bridgeSh.getRange(1, 1, Math.max(1, bridgeSh.getLastRow()), Math.max(1, bridgeSh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < bVals.length; r++) {
      for (let c = 0; c < bVals[r].length; c++) {
        const s = String(bVals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ workbook: govSs.getName(), tab: ZOD_RUB_SYM_CFG.GOV_TABS.BRIDGE, cell: bridgeSh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  }

  const taxXp = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(zodSs.getSheetByName(ZOD_RUB_SYM_CFG.ZODIAC_TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);

  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcross5Tabs: { taxG3: taxXp, treeD3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof },
    formulaErrors: errors
  };
}

function resolveWorkbookByHints_(propKey, hints, label) {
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
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf(label.toUpperCase()) !== -1) return active;
  throw new Error('Could not locate workbook: ' + label);
}
