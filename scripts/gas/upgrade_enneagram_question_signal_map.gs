/**
 * ============================================================================
 * LIFE OS v3.7.7 — ENNEAGRAM_TRITYPE_ENGINE: QUESTION_SIGNAL_MAP & SIGNALS_OUT
 * File: upgrade_enneagram_question_signal_map.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Enneagram_Tritype_Engine
 *   - Hub:   LifeOS :: Core :: Feed_Hub
 * ============================================================================
 * Hardened Non-Destructive Architecture (Laws 1, 3, 8, 9):
 *   1. Builds `QUESTION_SIGNAL_MAP` (zero merged cells, hidden gridlines,
 *      KPI ribbon in R2:R3, 50-question individual signal map in R6:R55
 *      mapping Form Responses 1!B:AY -> Raw_Latest, Score_0_100, Flag_State).
 *   2. Preserves `📤 SIGNALS_OUT!R1:R11` 100% intact (protecting all 10 live
 *      Feed_Hub!SIGNAL_BUS IMPORTRANGE links) and upserts ENN_Q01–ENN_Q50
 *      non-destructively starting at row 12 (`R12:R61`) with live `=NOW()`.
 *   3. Promotes Top 3 ACTIVE_BUFF + Top 3 SHADOW_TRIGGER micro-signals onto
 *      `Feed_Hub!SIGNAL_BUS` via live Law 1 `IMPORTRANGE` formulas (never
 *      overwriting live formulas with static numbers).
 *   4. Uses blank-safe `NOT(ISNUMBER(...))` and `TRIM(...&"")=""` guards
 *      (eliminating the JS `''` syntax bug and Google Sheets `ISBLANK()`
 *      formula-cell false-negative bug).
 * ============================================================================
 */

const ENN_MAP_CFG = {
  SCHEMA_VERSION: '3.7.7',
  TTL_HOURS: 4320,
  ENN_HINTS: [
    'LifeOS :: Brick :: Enneagram_Tritype_Engine',
    'LifeOS : Brick : Enneagram_Tritype_Engine',
    'Enneagram_Tritype_Engine'
  ],
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS : Core : Feed_Hub',
    'LifeOS_feed_hub'
  ],
  PROP_KEYS: {
    ENN: 'ENNEAGRAM_TRITYPE_ENGINE_ID',
    HUB: 'LIFEOS_FEED_HUB_ID'
  },
  TABS: {
    FORM: 'Form Responses 1',
    MAP: 'QUESTION_SIGNAL_MAP',
    OUT: '📤 SIGNALS_OUT'
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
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

function buildEnneagramQuestionSignalMapSpecs_() {
  const blocks = [
    { start: 1,  end: 5,  colStart: 2,  block: 'Type 1',   pillar: 'P0', brick: 'PSYCH_OS',             role: 'TRIGGER',  exportBus: 'YES' },
    { start: 6,  end: 10, colStart: 7,  block: 'Type 2',   pillar: 'P3', brick: 'Core_CRM',             role: 'MODIFIER', exportBus: 'YES' },
    { start: 11, end: 15, colStart: 12, block: 'Type 3',   pillar: 'P4', brick: 'Pillar_4_Engine',      role: 'TRIGGER',  exportBus: 'YES' },
    { start: 16, end: 20, colStart: 17, block: 'Type 4',   pillar: 'P6', brick: 'SOUL_ANATOMY_BRICK',   role: 'BUFF',     exportBus: 'YES' },
    { start: 21, end: 25, colStart: 22, block: 'Type 5',   pillar: 'P1', brick: 'BIO_CORE',             role: 'MODIFIER', exportBus: 'YES' },
    { start: 26, end: 30, colStart: 27, block: 'Type 6',   pillar: 'P2', brick: 'Pillar_2_Finance',     role: 'TRIGGER',  exportBus: 'YES' },
    { start: 31, end: 35, colStart: 32, block: 'Type 7',   pillar: 'P4', brick: 'WIP_Governor',         role: 'TRIGGER',  exportBus: 'YES' },
    { start: 36, end: 40, colStart: 37, block: 'Type 8',   pillar: 'P4', brick: 'Leadership_Engine',    role: 'BUFF',     exportBus: 'YES' },
    { start: 41, end: 45, colStart: 42, block: 'Type 9',   pillar: 'P1', brick: 'Dynamic_Stress_Brick', role: 'MODIFIER', exportBus: 'YES' },
    { start: 46, end: 48, colStart: 47, block: 'Instinct', pillar: 'P3', brick: 'Core_CRM',             role: 'MODIFIER', exportBus: 'YES' },
    { start: 49, end: 50, colStart: 50, block: 'Override', pillar: 'P4', brick: 'Pillar_4_Engine',      role: 'BUFF',     exportBus: 'YES' }
  ];

  const specs = [];
  blocks.forEach(function (b) {
    for (let q = b.start; q <= b.end; q++) {
      const colIdx = b.colStart + (q - b.start);
      const colLetter = colIndexToLetter_(colIdx);
      const qId = 'ENN_Q' + String(q).padStart(2, '0');
      let pillar = b.pillar;
      let brick = b.brick;
      let role = b.role;

      if (q === 2 || q === 4) { pillar = 'P1'; brick = 'Dynamic_Stress_Brick'; role = 'TRIGGER'; }
      if (q === 10) { pillar = 'P1'; brick = 'BIO_CORE'; role = 'TRIGGER'; }
      if (q === 23) { pillar = 'P4'; brick = 'Systems_Engine'; role = 'BUFF'; }
      if (q === 46) { pillar = 'P1/P2'; brick = 'BIO_CORE'; role = 'MODIFIER'; }
      if (q === 47) { pillar = 'P3/P4'; brick = 'Core_CRM'; role = 'MODIFIER'; }
      if (q === 48) { pillar = 'P3'; brick = 'Core_CRM'; role = 'MODIFIER'; }
      if (q === 49) { pillar = 'P4'; brick = 'Forensic_Audit'; role = 'MODIFIER'; }
      if (q === 50) { pillar = 'P6'; brick = 'Sovereignty_Engine'; role = 'BUFF'; }

      specs.push({
        qId: qId,
        colLetter: colLetter,
        block: b.block,
        pillar: pillar,
        brick: brick,
        role: role,
        exportBus: b.exportBus
      });
    }
  });
  return specs;
}

function upgradeEnneagramQuestionSignalMap() {
  const ennSs = resolveEnnWorkbook_(
    ENN_MAP_CFG.PROP_KEYS.ENN,
    ENN_MAP_CFG.ENN_HINTS,
    'LifeOS :: Brick :: Enneagram_Tritype_Engine'
  );
  const hubSs = tryResolveEnnWorkbook_(ENN_MAP_CFG.PROP_KEYS.HUB, ENN_MAP_CFG.HUB_HINTS);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const specs = buildEnneagramQuestionSignalMapSpecs_();
  const mapLog = writeQuestionSignalMapTab_(ennSs, specs, nowStr);
  const outInfo = upsertEnneagramMicroSignalsOut_(ennSs, specs);

  SpreadsheetApp.flush();

  const hubLog = wireTriggeredEnneagramSignalsToHub_(ennSs, hubSs, outInfo.rowMap, nowStr);
  const audit = auditEnneagramBrick_(ennSs, hubSs);

  const report = {
    status: audit.formulaErrorCount === 0 ? 'ENNEAGRAM_QUESTION_SIGNAL_MAP_READY' : 'ENNEAGRAM_AUDIT_WARNINGS',
    workbook: ennSs.getName(),
    schemaVersion: ENN_MAP_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    questionsMapped: specs.length,
    steps: {
      questionSignalMap: mapLog,
      signalsOut: outInfo.summary,
      feedHubSync: hubLog
    },
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function writeQuestionSignalMapTab_(ennSs, specs, nowStr) {
  const tabName = ENN_MAP_CFG.TABS.MAP;
  let sh = ennSs.getSheetByName(tabName);
  if (!sh) sh = ennSs.insertSheet(tabName); else sh.clear();

  const formRef = '\'' + ENN_MAP_CFG.TABS.FORM + '\'';
  const outRef = '\'' + ENN_MAP_CFG.TABS.OUT + '\'';

  // Row 1 Banner (Zero Merged Cells - Law 8)
  sh.getRange('A1:J1')
    .setBackground(ENN_MAP_CFG.PALETTE.HEADER_BG)
    .setFontColor(ENN_MAP_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11);
  sh.getRange('A1').setValue('🧭 ENNEAGRAM_TRITYPE_ENGINE — 50-QUESTION INDIVIDUAL SIGNAL MAP (v3.7.7 • LAW 8 ZERO-PII)');
  sh.setRowHeight(1, 32);

  // Row 2-3 Live KPI Strip
  sh.getRange('A2:J2')
    .setValues([[
      'Questions_Mapped',
      'Responses_Logged',
      'Active_Buffs_75Plus',
      'Shadow_Triggers_25Max',
      'Watch_Band',
      'Mean_Score_0_100',
      'Bus_Export_Ready',
      'Core_Tritype',
      'Last_Synced_UTC',
      'Schema_Version'
    ]])
    .setBackground(ENN_MAP_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(ENN_MAP_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:J3')
    .setValues([[
      '=COUNTA(A6:A55)',
      '=COUNTA(' + formRef + '!$A$2:$A$5000)',
      '=COUNTIF(I6:I55,"ACTIVE_BUFF")',
      '=COUNTIF(I6:I55,"SHADOW_TRIGGER")',
      '=COUNTIF(I6:I55,"WATCH")',
      '=IFERROR(ROUND(AVERAGE(H6:H55),1),0)',
      '=COUNTIF(J6:J55,"YES")',
      '=IFERROR(' + outRef + '!D6,"794")',
      '=NOW()',
      ENN_MAP_CFG.SCHEMA_VERSION
    ]])
    .setBackground(ENN_MAP_CFG.PALETTE.KPI_BG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(3, 26);
  sh.getRange('A3:E3').setNumberFormat('#,##0');
  sh.getRange('F3').setNumberFormat('0.0');
  sh.getRange('G3').setNumberFormat('#,##0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange('C3').setBackground(ENN_MAP_CFG.PALETTE.GREEN_BG).setFontColor(ENN_MAP_CFG.PALETTE.GREEN_FG);
  sh.getRange('D3').setBackground(ENN_MAP_CFG.PALETTE.RED_BG).setFontColor(ENN_MAP_CFG.PALETTE.RED_FG);
  sh.getRange('E3').setBackground(ENN_MAP_CFG.PALETTE.AMBER_BG).setFontColor(ENN_MAP_CFG.PALETTE.AMBER_FG);

  // Row 5 Table Header
  sh.getRange('A5:J5')
    .setValues([[
      'Question_ID',
      'Form_Col',
      'Block_Type',
      'Target_Pillar',
      'Target_Brick',
      'Signal_Role',
      'Raw_Latest',
      'Score_0_100',
      'Flag_State',
      'Export_To_Bus'
    ]])
    .setBackground(ENN_MAP_CFG.PALETTE.HEADER_BG)
    .setFontColor(ENN_MAP_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sh.setRowHeight(5, 26);
  sh.setFrozenRows(5);

  const rows = specs.map(function (sp, idx) {
    const r = 6 + idx;
    const latestRef = 'INDEX(' + formRef + '!$' + sp.colLetter + '$2:$' + sp.colLetter + '$5000,COUNTA(' + formRef + '!$A$2:$A$5000))';
    return [
      sp.qId,
      sp.colLetter,
      sp.block,
      sp.pillar,
      sp.brick,
      sp.role,
      '=IF(COUNTA(' + formRef + '!$A$2:$A$5000)=0,"",IFERROR(VALUE(' + latestRef + '),""))',
      '=IF(NOT(ISNUMBER(G' + r + ')),"",IFERROR((G' + r + '-1)*25,""))',
      '=IF(NOT(ISNUMBER(H' + r + ')),"",IF(H' + r + '>=75,"ACTIVE_BUFF",IF(H' + r + '<=25,"SHADOW_TRIGGER","WATCH")))',
      sp.exportBus
    ];
  });

  sh.getRange(6, 1, rows.length, 10).setValues(rows);
  sh.getRange('A6:D55').setHorizontalAlignment('center');
  sh.getRange('F6:J55').setHorizontalAlignment('center');
  sh.getRange('G6:H55').setNumberFormat('#,##0');

  for (let r = 6; r <= 55; r++) {
    sh.setRowHeight(r, 23);
    sh.getRange(r, 1, 1, 10).setBackground(((r - 6) % 2 === 0) ? '#FFFFFF' : ENN_MAP_CFG.PALETTE.ZEBRA_BG);
  }

  sh.getRange(1, 1, 55, 10).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(2, 1, 2, 10).setBorder(true, true, true, true, true, true, ENN_MAP_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(5, 1, 51, 10).setBorder(true, true, true, true, true, true, ENN_MAP_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const flagRng = sh.getRange('I6:I55');
  const roleRng = sh.getRange('F6:F55');
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('ACTIVE_BUFF')
      .setBackground(ENN_MAP_CFG.PALETTE.GREEN_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([flagRng])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('SHADOW_TRIGGER')
      .setBackground(ENN_MAP_CFG.PALETTE.RED_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([flagRng])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('WATCH')
      .setBackground(ENN_MAP_CFG.PALETTE.AMBER_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([flagRng])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('BUFF')
      .setBackground(ENN_MAP_CFG.PALETTE.GREEN_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([roleRng])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('TRIGGER')
      .setBackground(ENN_MAP_CFG.PALETTE.RED_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([roleRng])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('MODIFIER')
      .setBackground(ENN_MAP_CFG.PALETTE.BLUE_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.BLUE_FG)
      .setBold(true)
      .setRanges([roleRng])
      .build()
  ];
  sh.setConditionalFormatRules(rules);
  sh.setHiddenGridlines(true);

  const widths = { 1: 120, 2: 95, 3: 115, 4: 115, 5: 205, 6: 115, 7: 110, 8: 115, 9: 155, 10: 125 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Wrote 50-question ' + tabName + ' (' + nowStr + ')';
}

function upsertEnneagramMicroSignalsOut_(ennSs, specs) {
  const tabName = ENN_MAP_CFG.TABS.OUT;
  let sh = ennSs.getSheetByName(tabName);
  if (!sh) {
    sh = ennSs.insertSheet(tabName);
    sh.getRange('A1:J1').setValues([[
      'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
      'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Target_Brick'
    ]]).setBackground(ENN_MAP_CFG.PALETTE.HEADER_BG)
      .setFontColor(ENN_MAP_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }

  // Non-destructive upsert: preserve all existing core/Law 9 rows (e.g. R2:R11)
  const lastRow = sh.getLastRow();
  const existingKeys = lastRow >= 2
    ? sh.getRange(2, 1, lastRow - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  const mapRef = '\'' + ENN_MAP_CFG.TABS.MAP + '\'';
  const rowMap = {};
  let nextAppendRow = Math.max(2, lastRow + 1);

  specs.forEach(function (sp, idx) {
    const mapRow = 6 + idx;
    const foundIdx = existingKeys.indexOf(sp.qId);
    const targetRow = foundIdx !== -1 ? (foundIdx + 2) : nextAppendRow++;
    rowMap[sp.qId] = targetRow;

    const rowArr = [
      sp.qId,
      'Enneagram_Tritype_Engine',
      '🧭',
      sp.pillar + ' / ' + sp.brick,
      '=IF(NOT(ISNUMBER(' + mapRef + '!H' + mapRow + ')),"",' + mapRef + '!H' + mapRow + ')',
      '=IF(NOT(ISNUMBER(' + mapRef + '!H' + mapRow + ')),"",' + mapRef + '!H' + mapRow + ')',
      '=IF(TRIM(' + mapRef + '!I' + mapRow + '&"")="","NO_RESPONSE",' + mapRef + '!I' + mapRow + ')',
      '=NOW()',
      ENN_MAP_CFG.TTL_HOURS,
      sp.brick
    ];
    sh.getRange(targetRow, 1, 1, 10).setValues([rowArr]);
    sh.getRange(targetRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  });

  return {
    rowMap: rowMap,
    summary: 'Non-destructively upserted ' + specs.length + ' micro-signal rows on ' + tabName + ' (preserved R1:R11)'
  };
}

function wireTriggeredEnneagramSignalsToHub_(ennSs, hubSs, outRowMap, nowStr) {
  if (!hubSs) return { status: 'HUB_NOT_FOUND_SKIPPED' };
  const bus = hubSs.getSheetByName('SIGNAL_BUS');
  if (!bus) return { status: 'SIGNAL_BUS_NOT_FOUND' };

  const mapSh = ennSs.getSheetByName(ENN_MAP_CFG.TABS.MAP);
  if (!mapSh || mapSh.getLastRow() < 6) return { status: 'MAP_EMPTY' };

  const vals = mapSh.getRange(6, 1, Math.min(50, mapSh.getLastRow() - 5), 10).getValues();
  const buffs = [];
  const triggers = [];

  vals.forEach(function (row) {
    const qId = String(row[0] || '').trim();
    const pillar = String(row[3] || '').trim();
    const brick = String(row[4] || '').trim();
    const score = Number(row[7]);
    const flag = String(row[8] || '').trim();
    const exportBus = String(row[9] || '').trim().toUpperCase();
    if (!qId || exportBus !== 'YES' || isNaN(score)) return;
    if (flag === 'ACTIVE_BUFF') buffs.push({ qId: qId, pillar: pillar, brick: brick, score: score, flag: flag });
    if (flag === 'SHADOW_TRIGGER') triggers.push({ qId: qId, pillar: pillar, brick: brick, score: score, flag: flag });
  });

  buffs.sort(function (a, b) { return (b.score - a.score) || a.qId.localeCompare(b.qId); });
  triggers.sort(function (a, b) { return (a.score - b.score) || a.qId.localeCompare(b.qId); });

  const selected = buffs.slice(0, 3).concat(triggers.slice(0, 3));
  if (selected.length === 0) return { status: 'NO_TRIGGERED_DELTAS' };

  const ennId = ennSs.getId();
  const bLr = bus.getLastRow();
  const keys = bLr >= 2
    ? bus.getRange(2, 1, bLr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  let nextRow = Math.max(2, bLr + 1);
  selected.forEach(function (item) {
    const srcRow = outRowMap[item.qId];
    if (!srcRow) return;
    const idx = keys.indexOf(item.qId);
    const targetRow = idx !== -1 ? (idx + 2) : nextRow++;

    // Law 1: Live IMPORTRANGE relay from Enneagram_Tritype_Engine!'📤 SIGNALS_OUT'
    const rowArr = [
      item.qId,
      'Enneagram_Tritype_Engine',
      '🧭',
      item.pillar + ' / ' + item.brick,
      '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!E' + srcRow + '"),"AWAITING_AUTH")',
      '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!F' + srcRow + '"),0)',
      '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!G' + srcRow + '"),"AWAITING_AUTH")',
      '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!H' + srcRow + '"),NOW())',
      ENN_MAP_CFG.TTL_HOURS,
      '=IF(E' + targetRow + '="AWAITING_AUTH","STALE",IF(ISNUMBER(H' + targetRow + '),IF((NOW()-H' + targetRow + ')*24<=I' + targetRow + ',"FRESH","STALE"),"FRESH"))'
    ];
    bus.getRange(targetRow, 1, 1, 10).setValues([rowArr]);
    bus.getRange(targetRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  });

  return {
    status: 'HUB_TRIGGERED_DELTAS_WIRED_VIA_IMPORTRANGE',
    syncedUtc: nowStr,
    count: selected.length,
    keys: selected.map(function (s) { return s.qId; })
  };
}

function auditEnneagramBrick_(ennSs, hubSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  let totalCellsScanned = 0;

  ennSs.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    totalCellsScanned += lr * lc;
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let t = 0; t < tokens.length; t++) {
          if (s.indexOf(tokens[t]) !== -1) {
            errors.push({ workbook: ennSs.getName(), tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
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
        if (k.indexOf('ENN_') === 0 || k.indexOf('ENNEAGRAM_') === 0) {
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

  return { totalCellsScanned: totalCellsScanned, formulaErrorCount: errors.length, formulaErrors: errors };
}

function colIndexToLetter_(col) {
  let temp = col;
  let letter = '';
  while (temp > 0) {
    const rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - 1) / 26);
  }
  return letter;
}

function resolveEnnWorkbook_(propKey, hints, label) {
  const ss = tryResolveEnnWorkbook_(propKey, hints);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveEnnWorkbook_(propKey, hints) {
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
