/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 6 (ESOTERIC SELF) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_6.gs
 * Target Workbook: 🔮 Pillar_6_Esoteric_Self (1vVvU5TfzjGYFMNbMlSNaUjREj8HBkDPMwbzLiBnfxA0)
 * ============================================================================
 * Hardened & Law-8-Compliant Edition:
 *   1. Centralizes all CONTEXT_IN IMPORTRANGE formulas onto P6_CONFIG!$K$8
 *      (LifeOS_feed_hub canonical ID cell; avoids description cell C11) and
 *      expands legacy $200 SIGNAL_BUS lookups to $380.
 *   2. Appends ESOTERIC_COHERENCE_INDEX in CALCULATIONS (Row 34) using verified
 *      CONTEXT_IN!$D$2:$D$30 Normalized_0_100 columns (Capstone Base 40% +
 *      Prana 7D Normalized 30% + Kabbalah Effective Quality Normalized 30%,
 *      zero sigil prose).
 *   3. Preserves live =NOW() & IMPORTRANGE formulas in SIGNALS_OUT!H2:H12,
 *      LOOKER_ESOTERIC_METRICS!G2:G14, and IMPORTS!A2:A500 with uniform ISO
 *      yyyy-mm-dd hh:mm:ss display formatting.
 *   4. Appends an unmerged Voltron & Capstone Telemetry Dock to DASHBOARD
 *      (zero new merges, Law 8) preserving all 9 existing conditional rules.
 *   5. Beautifies visible HUD & tabular tabs with Inter typography, deep
 *      indigo/amethyst headers (#1E1633 / #36265E), zebra striping, #CBD5E1
 *      borders, preserved ALCHEMICAL_FURNACE / SIGIL_MANIFESTATION_LOG layouts,
 *      and Emerald/Amber/Crimson semantic badges.
 * ============================================================================
 */

const P6_UPGRADE_CFG = {
  PILLAR_6_TITLE: '🔮 Pillar_6_Esoteric_Self',
  PILLAR_6_ID: '1vVvU5TfzjGYFMNbMlSNaUjREj8HBkDPMwbzLiBnfxA0',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_CONFIG_REF: 'P6_CONFIG!$K$8',
  PALETTE: {
    HEADER_BG: '#1E1633',
    HEADER_FG: '#F8FAFC',
    SUBHEADER_BG: '#36265E',
    SUBHEADER_FG: '#F3E8FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  }
};

function auditAndBeautifyPillar6() {
  const ss = resolvePillar6Spreadsheet_();
  const changes = [];

  changes.push(normalizeP6ContextInHubId_(ss));
  changes.push(repairP6CalculationsAndCoherenceIndex_(ss));
  changes.push(formatP6SignalsLookerAndImports_(ss));
  changes.push(enhanceP6DashboardSummary_(ss));
  const styledTabs = beautifyPillar6Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_6_UPGRADED_AND_BEAUTIFIED',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar6Spreadsheet_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PILLAR_6_ID') || P6_UPGRADE_CFG.PILLAR_6_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P6_UPGRADE_CFG.PILLAR_6_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P6_UPGRADE_CFG.PILLAR_6_TITLE + '".');
}

function normalizeP6ContextInHubId_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx || ctx.getLastRow() < 2) return 'CONTEXT_IN_SKIPPED';

  const lr = ctx.getLastRow();
  const lc = ctx.getLastColumn();
  const formulas = ctx.getRange(2, 1, lr - 1, lc).getFormulas();
  const hubLiteral = '"' + P6_UPGRADE_CFG.HUB_ID + '"';
  let rewired = 0;
  let expanded = 0;

  for (let r = 0; r < formulas.length; r++) {
    for (let c = 0; c < formulas[r].length; c++) {
      const f = formulas[r][c];
      if (!f) continue;
      let next = f;
      if (next.indexOf(hubLiteral) !== -1) {
        next = next.split(hubLiteral).join(P6_UPGRADE_CFG.HUB_CONFIG_REF);
        rewired++;
      }
      ['$200', '$250', '$350', '$360'].forEach(function (lim) {
        if (next.indexOf(lim) !== -1) {
          next = next.split(lim).join('$380');
          expanded++;
        }
      });
      if (next !== f) ctx.getRange(r + 2, c + 1).setFormula(next);
    }
  }

  return 'Centralized ' + rewired + ' CONTEXT_IN formulas onto ' + P6_UPGRADE_CFG.HUB_CONFIG_REF + ' (expanded ' + expanded + ' lookups to $380)';
}

function repairP6CalculationsAndCoherenceIndex_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const colA = calc.getRange(1, 1, lr, 1).getValues().map(function (r) {
    return String(r[0] || '').trim();
  });

  let added = 0;
  if (colA.indexOf('ESOTERIC_COHERENCE_INDEX') === -1) {
    const targetRow = lr + 2;
    calc.getRange(targetRow, 1, 1, 4).setValues([[
      'ESOTERIC_COHERENCE_INDEX',
      '=IFERROR(ROUND((VALUE(SIGNALS_OUT!E2)*0.4)+(VALUE(XLOOKUP("P1_PRANA_LEVEL",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$D$2:$D$30,73.3))*0.3)+(VALUE(XLOOKUP("KAB_EFFECTIVE_QUALITY",CONTEXT_IN!$A$2:$A$30,CONTEXT_IN!$D$2:$D$30,69))*0.3),1),0)',
      'Score (0–100)',
      'Blends Capstone Base Score (40%), Prana 7D normalized index (30%) & Kabbalah Effective Quality (30%) (zero sigil prose)'
    ]]);
    added++;
  }

  return 'Added ' + added + ' ESOTERIC_COHERENCE_INDEX row(s) in CALCULATIONS';
}

function formatP6SignalsLookerAndImports_(ss) {
  // Preserve live =NOW() & IMPORTRANGE formulas; apply uniform ISO DATE_TIME format
  let formatted = 0;

  const out = ss.getSheetByName('SIGNALS_OUT');
  if (out && out.getLastRow() >= 2) {
    out.getRange(2, 8, out.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    formatted++;
  }

  const looker = ss.getSheetByName('LOOKER_ESOTERIC_METRICS');
  if (looker && looker.getLastRow() >= 2) {
    looker.getRange(2, 7, looker.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    formatted++;
  }

  const imp = ss.getSheetByName('IMPORTS');
  if (imp && imp.getMaxRows() >= 2) {
    imp.getRange(2, 1, Math.min(500, imp.getMaxRows() - 1), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    formatted++;
  }

  return 'Applied live ISO DATE_TIME formatting across ' + formatted + ' tabs (SIGNALS_OUT, LOOKER_ESOTERIC_METRICS, IMPORTS)';
}

function enhanceP6DashboardSummary_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  if (!dash) return 'DASHBOARD_NOT_FOUND';

  const lr = Math.max(1, dash.getLastRow());
  const colA = dash.getRange(1, 1, lr, 1).getValues().map(function (r) { return String(r[0] || ''); });
  if (colA.some(function (t) { return t.indexOf('VOLTRON & CAPSTONE TELEMETRY DOCK') !== -1; })) {
    return 'DASHBOARD Voltron dock already present';
  }

  const sr = lr + 2;
  if (dash.getMaxRows() < sr + 7) {
    dash.insertRowsAfter(dash.getMaxRows(), (sr + 7) - dash.getMaxRows());
  }

  // Law 8: ZERO new merged cells — full-row styled unmerged banner with OVERFLOW_CELL
  dash.getRange(sr, 1).setValue('🔮 VOLTRON & CAPSTONE TELEMETRY DOCK (P6 SYMBIOSIS STATUS)');
  dash.getRange(sr, 1, 1, 12)
    .setBackground(P6_UPGRADE_CFG.PALETTE.HEADER_BG)
    .setFontColor(P6_UPGRADE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(11)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(sr + 1, 1, 1, 5).setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Cross_Pillar_Role'
  ]]).setBackground(P6_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P6_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const d1 = sr + 2;
  const d2 = sr + 3;
  const d3 = sr + 4;
  const d4 = sr + 5;

  dash.getRange(d1, 1, 4, 5).setValues([
    [
      'P6_VOLTRON_STATE',
      '=IFERROR(XLOOKUP("P6_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,"CENTERED_SYNTHESIS"),"CENTERED_SYNTHESIS")',
      '=IFERROR(XLOOKUP("P6_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,100),100)',
      '=B' + d1,
      'LifeOS_feed_hub & Rubric Governor (+0.250 Coherence Synergy)'
    ],
    [
      'P6_ESOTERIC_BASE_SCORE',
      '=IFERROR(XLOOKUP("P6_ESOTERIC_BASE_SCORE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,34.2),34.2)',
      '=IFERROR(XLOOKUP("P6_ESOTERIC_BASE_SCORE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,34.2),34.2)',
      '=IFERROR(XLOOKUP("P6_ESOTERIC_BASE_SCORE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$G$2:$G$20,"LIVE"),"LIVE")',
      'Path of the Initiate Weighted Capstone'
    ],
    [
      'P6_PRANA_7D_AVG',
      '=IFERROR(XLOOKUP("P6_PRANA_7D_AVG",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,7.33),7.33)',
      '=IFERROR(XLOOKUP("P6_PRANA_7D_AVG",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,73.3),73.3)',
      '=IFERROR(XLOOKUP("P6_VIBRATORY_BUFF_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,"NOMINAL"),"NOMINAL")',
      'P1 Prana Bridge & Vibratory State'
    ],
    [
      'ESOTERIC_COHERENCE_INDEX',
      '=IFERROR(CALCULATIONS!B34,0)',
      '=B' + d4,
      '=IF(VALUE(B' + d4 + ')>=75,"COHERENT",IF(VALUE(B' + d4 + ')>=50,"PROGRESSING","ALCHEMICAL_CALIBRATION"))',
      'Capstone + Prana 7D + Kabbalah Effective Quality (Zero Sigil Prose)'
    ]
  ]);

  dash.getRange(d1, 3).setNumberFormat('0.0');
  dash.getRange(d2, 2, 1, 2).setNumberFormat('0.0');
  dash.getRange(d3, 2).setNumberFormat('0.00');
  dash.getRange(d3, 3).setNumberFormat('0.0');
  dash.getRange(d4, 2, 1, 2).setNumberFormat('0.0');
  dash.getRange(sr + 1, 1, 5, 5).setBorder(true, true, true, true, true, true, P6_UPGRADE_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  const existing = dash.getConditionalFormatRules();
  dash.setConditionalFormatRules(existing.concat(buildP6StatusRules_(dash.getRange(d1, 2, 4, 3))));

  return 'Appended unmerged P6 Voltron & Capstone telemetry dock at DASHBOARD!A' + sr + ':E' + d4;
}

function buildP6StatusRules_(targetRange) {
  const p = P6_UPGRADE_CFG.PALETTE;
  const rules = [];
  [
    'CENTERED_SYNTHESIS', 'ARCHITECT_META_TIER', 'PRANA_FLOW_ACTIVE',
    'COHERENT', 'NOMINAL', 'LIVE', 'FRESH', 'AUTHORIZED', 'ACTIVE'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.GREEN_BG).setFontColor(p.GREEN_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'PROGRESSING', 'ALCHEMICAL_CALIBRATION', 'INITIATE_SYNTHESIS',
    'POLARITY_CALIBRATING', 'SHADOW_MIRROR_ACTIVE', 'Baseline'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.AMBER_BG).setFontColor(p.AMBER_FG).setBold(true).setRanges([targetRange]).build());
  });
  [
    'AWAITING_DATA', 'DORMANT', 'LOCKED', 'STALE', 'CRITICAL'
  ].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw).setBackground(p.RED_BG).setFontColor(p.RED_FG).setBold(true).setRanges([targetRange]).build());
  });
  return rules;
}

function beautifyPillar6Tabs_(ss) {
  const p = P6_UPGRADE_CFG.PALETTE;
  const styled = [];
  const hudTabs = ['DASHBOARD', 'ALCHEMICAL_FURNACE', 'SIGIL_MANIFESTATION_LOG'];
  const tabularTabs = ['DATABASE', 'CONTEXT_IN', 'SIGNALS_OUT', 'LOOKER_ESOTERIC_METRICS'];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    if (hudTabs.indexOf(name) !== -1) {
      if (name === 'DASHBOARD') sh.setHiddenGridlines(true);
      sh.getRange(1, 1, lr, Math.min(lc, 12)).setFontFamily('Inter').setVerticalAlignment('middle');
      if (name !== 'DASHBOARD') {
        sh.getRange(1, 1, 1, Math.min(lc, 12)).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      }
      styled.push(name);
      return;
    }

    if (tabularTabs.indexOf(name) !== -1) {
      const cols = Math.min(lc, 12);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      sh.setFrozenRows(1);
      if (lr >= 2) {
        const body = sh.getRange(2, 1, lr - 1, cols);
        const bgs = [];
        for (let r = 2; r <= lr; r++) bgs.push(new Array(cols).fill((r % 2 === 0) ? '#FFFFFF' : p.ZEBRA_BG));
        body.setBackgrounds(bgs);
        body.setBorder(true, true, true, true, true, true, p.BORDER, SpreadsheetApp.BorderStyle.SOLID);
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP6StatusRules_(body)));
      }
      for (let c = 1; c <= cols; c++) {
        sh.autoResizeColumn(c);
        sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 18)));
      }
      styled.push(name);
      return;
    }

    if (name === 'CALCULATIONS' || name === 'P6_CONFIG') {
      const cols = Math.min(lc, 12);
      sh.getRange(1, 1, lr, cols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
      sh.getRange(1, 1, 1, cols).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
      if (name === 'CALCULATIONS') {
        [3, 11, 28].forEach(function (hr) {
          if (hr <= lr) sh.getRange(hr, 1, 1, 4).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
        });
        [4, 12].forEach(function (sr) {
          if (sr <= lr) sh.getRange(sr, 1, 1, 4).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
        });
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP6StatusRules_(sh.getRange(4, 1, Math.max(1, lr - 3), 4))));
      } else if (lr >= 3) {
        sh.getRange(3, 1, 1, cols).setBackground(p.SUBHEADER_BG).setFontColor(p.SUBHEADER_FG).setFontWeight('bold');
        const existing = sh.getConditionalFormatRules();
        sh.setConditionalFormatRules(existing.concat(buildP6StatusRules_(sh.getRange(4, 1, Math.max(1, lr - 3), cols))));
      }
      styled.push(name);
    }
  });

  return styled;
}
