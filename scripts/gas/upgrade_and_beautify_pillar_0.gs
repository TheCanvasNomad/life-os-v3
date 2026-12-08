/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 0 (SHADOW SELF) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_0.gs
 * Bound Canonical Workbook ID: 1dst5RTOgaIBr6EsXkuuqK5p18fSxnP3wUsn6gmhx-LU
 * ============================================================================
 * Repairs & Upgrades:
 *   1. CALCULATIONS!B24: Preserves live IMPORTS!O3 and expands CONTEXT_IN
 *      lookup to $A$2:$A$40 for PQ_PRIMARY_SABOTEUR fallback.
 *   2. CONTEXT_IN: Expands legacy $260/$350 SIGNAL_BUS lookup ranges to $380.
 *   3. P0_CONFIG: Populates silo metadata & auth formulas strictly in J13:L15
 *      (preserving RAW_DATA_5Q_LifeAudit on Row 12).
 *   4. SIGNALS_OUT & LOOKER_SHADOW_METRICS: Patches P0_FEAR_MATRIX_STATUS
 *      timestamp (H12 + DATE_TIME format) and VAULT_SEALED_COUNT score (E14).
 *   5. DASHBOARD: Appends unmerged 🌑 SHADOW TELEMETRY & VOLTRON DOCK SUMMARY
 *      block (Law 8: zero new merges) and applies #1A1625 obsidian-violet
 *      executive styling + semantic badges across all visible & telemetry tabs.
 * ============================================================================
 */

const P0_UPGRADE_CFG = {
  PILLAR_0_ID: '1dst5RTOgaIBr6EsXkuuqK5p18fSxnP3wUsn6gmhx-LU',
  PILLAR_0_TITLE: '🌑 Pillar_0_Shadow_Self',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  SILOS: [
    {
      row: 13,
      name: 'RAW_DATA_RegretAudit',
      desc: 'Layer 1 Private Regret Audit Silo (1PrfsW-XpoNyHFnQ68f8IO1Z0ncin7ltWFQw7S3WVbHI -> REGRET_AUDIT_LOG)'
    },
    {
      row: 14,
      name: 'RAW_DATA_FearInsecurities',
      desc: 'Layer 1 Private Fear & Insecurity Silo (1KfFvvrJh5ys_lSCFKZlrHXxcOiAWgWsvAQeajnS1exo -> FEAR_&_INSECURITY_MATRIX)'
    },
    {
      row: 15,
      name: 'RAW_DATA_PastReflections',
      desc: 'Layer 1 Private Past Reflections Silo (1jKLpR7osfWF_DrIb0N9SQcxy6ZYz6N2CQEqUOGOsDdk -> REGRET_AUDIT_LOG)'
    }
  ],
  PALETTE: {
    HEADER_BG: '#1A1625',
    HEADER_FG: '#F8FAFC',
    SUBHEADER_BG: '#2E2640',
    SUBHEADER_FG: '#E2E8F0',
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

function auditAndBeautifyPillar0() {
  const ss = resolvePillar0Spreadsheet_();
  const changes = [];

  changes.push(repairP0CalculationsFormula_(ss));
  changes.push(repairP0ContextInRanges_(ss));
  changes.push(repairP0ConfigRows_(ss));
  changes.push(repairP0SignalsAndLooker_(ss));
  changes.push(enhanceP0DashboardBlock_(ss));
  const styledTabs = beautifyPillar0Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_0_UPGRADED_AND_BEAUTIFIED',
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar0Spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('PILLAR_0_ID') || P0_UPGRADE_CFG.PILLAR_0_ID;
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P0_UPGRADE_CFG.PILLAR_0_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P0_UPGRADE_CFG.PILLAR_0_TITLE + '".');
}

function repairP0CalculationsFormula_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  calc.getRange('B24').setFormula(
    '=IF(IMPORTS!O3<>"",IMPORTS!O3,LET(v_pq,IFERROR(XLOOKUP("PQ_PRIMARY_SABOTEUR",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,""),""),IF(v_pq<>"",v_pq,"Avoider (8.8) / Judge of Self (10.0)")))'
  );
  return 'Updated CALCULATIONS!B24 preserving IMPORTS!O3 with expanded CONTEXT_IN!$A$2:$A$40 fallback';
}

function repairP0ContextInRanges_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx) return 'CONTEXT_IN_NOT_FOUND';

  const lr = ctx.getLastRow();
  let updated = 0;
  if (lr >= 2) {
    const formulas = ctx.getRange(2, 3, lr - 1, 3).getFormulas();
    for (let i = 0; i < formulas.length; i++) {
      for (let c = 0; c < 3; c++) {
        const f = String(formulas[i][c] || '');
        if (f.indexOf('$260') !== -1 || f.indexOf('$350') !== -1) {
          ctx.getRange(i + 2, c + 3).setFormula(f.replace(/\$260/g, '$380').replace(/\$350/g, '$380'));
          updated++;
        }
      }
    }
  }
  return 'Expanded ' + updated + ' lookup range(s) in CONTEXT_IN to row 380';
}

function repairP0ConfigRows_(ss) {
  const cfg = ss.getSheetByName('P0_CONFIG');
  if (!cfg) return 'P0_CONFIG_NOT_FOUND';

  P0_UPGRADE_CFG.SILOS.forEach(function (s) {
    cfg.getRange(s.row, 10, 1, 3).setValues([[
      s.name,
      s.desc,
      '=IF(ISERROR(I' + s.row + '),"CLICK I' + s.row + ' -> ALLOW ACCESS","AUTHORIZED")'
    ]]);
  });

  return 'Populated P0_CONFIG J13:L15 silo metadata & authorization formulas (preserving Row 12)';
}

function repairP0SignalsAndLooker_(ss) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  let sigFixed = 0;
  if (out && out.getLastRow() >= 2) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat();
    for (let i = 0; i < keys.length; i++) {
      if (String(keys[i] || '').trim() === 'P0_FEAR_MATRIX_STATUS') {
        const r = i + 2;
        out.getRange(r, 8).setFormula('=IF(G' + r + '="ACTIVE",NOW(),"")');
        sigFixed++;
      }
    }
    out.getRange(2, 8, out.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  const looker = ss.getSheetByName('LOOKER_SHADOW_METRICS');
  let lookerFixed = 0;
  if (looker && looker.getLastRow() >= 2) {
    const lKeys = looker.getRange(2, 1, looker.getLastRow() - 1, 1).getValues().flat();
    for (let j = 0; j < lKeys.length; j++) {
      if (String(lKeys[j] || '').trim() === 'VAULT_SEALED_COUNT') {
        const lrRow = j + 2;
        looker.getRange(lrRow, 5).setFormula('=IF(ISNUMBER(D' + lrRow + '),ROUND(MIN(100,(D' + lrRow + '/12)*100),1),"")');
        lookerFixed++;
      }
    }
  }

  return 'Fixed ' + sigFixed + ' SIGNALS_OUT timestamp formula(s) & ' + lookerFixed + ' LOOKER_SHADOW_METRICS formula(s)';
}

function enhanceP0DashboardBlock_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  if (!dash) return 'DASHBOARD_NOT_FOUND';

  const colA = dash.getRange(1, 1, dash.getLastRow(), 1).getValues().flat().map(function (v) { return String(v || ''); });
  if (colA.some(function (t) { return t.indexOf('SHADOW TELEMETRY & VOLTRON DOCK SUMMARY') !== -1; })) {
    return 'DASHBOARD Voltron summary block already present';
  }

  const startRow = dash.getLastRow() + 2;
  const needed = startRow + 8;
  if (dash.getMaxRows() < needed) {
    dash.insertRowsAfter(dash.getMaxRows(), needed - dash.getMaxRows());
  }

  // Law 8: Unmerged full-row banner (zero new merges)
  dash.getRange(startRow, 1).setValue('🌑 SHADOW TELEMETRY & VOLTRON DOCK SUMMARY (ZERO PRIVATE PROSE)');
  dash.getRange(startRow, 1, 1, 5)
    .setBackground(P0_UPGRADE_CFG.PALETTE.HEADER_BG)
    .setFontColor(P0_UPGRADE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(startRow + 1, 1, 1, 5).setValues([[
    'Metric_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Source_Scope'
  ]]).setBackground(P0_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(P0_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  const summaryRows = [
    [
      'P0_WISDOM_SCORE',
      '=IFERROR(XLOOKUP("P0_WISDOM_SCORE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,66.7),66.7)',
      '=B' + (startRow + 2),
      '=IF(B' + (startRow + 2) + '>=70,"SOVEREIGN_CLEAR","PROGRESSING")',
      'CALCULATIONS!A1'
    ],
    [
      'SABOTEUR_HIJACK_RISK',
      '=IFERROR(XLOOKUP("SABOTEUR_HIJACK_RISK",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,64.3),64.3)',
      '=B' + (startRow + 3),
      '=IF(B' + (startRow + 3) + '>=60,"ELEVATED","REGULATED")',
      'Pillar 0 Shadow Arena'
    ],
    [
      'P0_VOLTRON_STATE',
      '=IFERROR(XLOOKUP("P0_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"SHADOW_ADVISORY"),"SHADOW_ADVISORY")',
      '=IFERROR(XLOOKUP("P0_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$F$2:$F$30,50),50)',
      '=B' + (startRow + 4),
      'LifeOS_feed_hub Relay'
    ]
  ];

  dash.getRange(startRow + 2, 1, summaryRows.length, 5).setValues(summaryRows);
  return 'Appended unmerged Pillar 0 Voltron summary block to DASHBOARD';
}

function beautifyPillar0Tabs_(ss) {
  const p = P0_UPGRADE_CFG.PALETTE;
  const execTabs = {
    DASHBOARD: true,
    SELF_CODEX_PROFILE: true,
    PERSONAL_GROWTH_AUDIT: true,
    LIFE_AUDIT_SNAPSHOT: true,
    REGRET_AUDIT_LOG: true,
    'FEAR_&_INSECURITY_MATRIX': true
  };
  const tabularTabs = {
    RAW_DATA_DukkhaReflection: true,
    RAW_DATA_EthicalDilemmas: true,
    CONTEXT_IN: true,
    SIGNALS_OUT: true,
    LOOKER_SHADOW_METRICS: true
  };
  const styled = [];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    if (sh.isSheetHidden() && !tabularTabs[name]) return;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setVerticalAlignment('middle');
    sh.getRange(1, 1, 1, lc)
      .setBackground(p.HEADER_BG)
      .setFontColor(p.HEADER_FG)
      .setFontWeight('bold');

    if (execTabs[name]) sh.setHiddenGridlines(true);
    if (tabularTabs[name]) sh.setFrozenRows(1);

    styled.push(name);
  });

  return styled;
}
