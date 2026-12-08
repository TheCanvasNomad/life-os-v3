/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 1 (HEALTH & VITALITY) AUDIT REPAIR, UPGRADE & BEAUTIFICATION
 * File: scripts/gas/upgrade_and_beautify_pillar_1.gs
 * Bound Canonical Workbook ID: 1dzuXlVWO5VRtla0p0ZuziZAvpm2ZySslPLZOhWDQGSI
 * ============================================================================
 * Upgrades:
 *   1. CALCULATIONS!B17:C17: Dynamic BYROW(A17:A25) unique-calendar-date active
 *      habit streaks & 7D compliance rates (merges same-day AM/PM check-ins).
 *   2. DASHBOARD!H19:H22: Blank-safe dopamine status labels (`CLEAN_START` for
 *      1..6 clean days instead of `RESET`).
 *   3. CALCULATIONS!B38 & SIGNALS_OUT!A13:J15: Decouples P1_VOLTRON_STATE from
 *      SIGNALS_OUT regex round-trip and adds live P1_DAILY_ENERGY & P1_ACUTE_STRESS
 *      signals (with CALCULATIONS!B8/B10 fallbacks and dynamic =NOW() timestamps).
 *   4. CONTEXT_IN: Replaces hardcoded Hub ID with P1_CONFIG!$G$6 and expands
 *      SIGNAL_BUS lookup ranges to $A$2:$A$380.
 *   5. LOOKER_HEALTH_SERIES: Zero-PII 14-column export (B:O incl. Bio_Source_Note
 *      header in N1; strictly omits Journal_Notes in Col P).
 *   6. DASHBOARD: Appends unmerged 💚 VOLTRON & ACUTE BIO-TELEMETRY DOCK (Law 8)
 *      and applies #0F2922 deep-emerald executive styling + semantic badges.
 * ============================================================================
 */

const P1_UPGRADE_CFG = {
  PILLAR_1_ID: '1dzuXlVWO5VRtla0p0ZuziZAvpm2ZySslPLZOhWDQGSI',
  PILLAR_1_TITLE: '💚 Pillar_1_Health',
  PALETTE: {
    HEADER_BG: '#0F2922',
    HEADER_FG: '#F8FAFC',
    SUBHEADER_BG: '#1B4332',
    SUBHEADER_FG: '#ECFDF5',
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

function auditAndBeautifyPillar1() {
  const ss = resolvePillar1Spreadsheet_();
  const changes = [];

  changes.push(upgradeP1HabitStreaksAndLabels_(ss));
  changes.push(decoupleVoltronAndAddAcuteMetrics_(ss));
  changes.push(normalizeP1ContextInAndSignalsOut_(ss));
  changes.push(upgradeP1LookerAndDashboard_(ss));
  const styledTabs = beautifyPillar1Tabs_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_1_UPGRADED_AND_BEAUTIFIED',
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    changesApplied: changes,
    tabsStyled: styledTabs
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolvePillar1Spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('PILLAR_1_ID') || P1_UPGRADE_CFG.PILLAR_1_ID;
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P1_UPGRADE_CFG.PILLAR_1_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P1_UPGRADE_CFG.PILLAR_1_TITLE + '".');
}

function upgradeP1HabitStreaksAndLabels_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  const dash = ss.getSheetByName('DASHBOARD');

  if (calc) {
    // Clear any stale per-row values in B18:C25 so BYROW(A17:A25) spills cleanly
    calc.getRange('B18:C25').clearContent();
    calc.getRange('B17').setFormula(
      '=BYROW(A17:A25,LAMBDA(hab,IF(hab="","",IF(COUNT(DATABASE!$B$2:$B)=0,"",LET(dates,SORT(UNIQUE(FILTER(DATABASE!$B$2:$B,DATABASE!$B$2:$B<>"")),1,FALSE),done,MAP(dates,LAMBDA(d,IF(COUNTIFS(DATABASE!$B$2:$B,d,DATABASE!$K$2:$K,"*"&hab&"*")>0,1,0))),IF(INDEX(done,1)=0,0,LET(cum_miss,SCAN(0,done,LAMBDA(acc,v,acc+IF(v=0,1,0))),COUNTIF(cum_miss,0))))))))'
    );
    calc.getRange('C17').setFormula(
      '=BYROW(A17:A25,LAMBDA(hab,IF(hab="","",IF(COUNT(DATABASE!$B$2:$B)=0,"",LET(dates,UNIQUE(FILTER(DATABASE!$B$2:$B,DATABASE!$B$2:$B>=(MAX(DATABASE!$B$2:$B)-6))),hit,SUM(MAP(dates,LAMBDA(d,IF(COUNTIFS(DATABASE!$B$2:$B,d,DATABASE!$K$2:$K,"*"&hab&"*")>0,1,0)))),ROUND((hit/MAX(1,ROWS(dates)))*100,1))))))'
    );
  }

  if (dash) {
    for (let dr = 19; dr <= 22; dr++) {
      dash.getRange(dr, 8).setFormula(
        '=IF(NOT(ISNUMBER(F' + dr + ')),"UNLOGGED",IF(F' + dr + '>=30,"SOVEREIGN",IF(F' + dr + '>=7,"BUILDING",IF(F' + dr + '>0,"CLEAN_START","RESET"))))'
      );
    }
  }

  return 'Upgraded CALCULATIONS!B17:C17 to unique-calendar-date BYROW streaks & 7D compliance + fixed DASHBOARD!H19:H22 dopamine labels';
}

function decoupleVoltronAndAddAcuteMetrics_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (!calc || !out) return 'MISSING_CALC_OR_SIGNALS_OUT';

  let voltronCalcRow = 38;
  const lrCalc = calc.getLastRow();
  for (let r = 1; r <= lrCalc; r++) {
    const label = String(calc.getRange(r, 1).getValue() || '');
    if (label.indexOf('P1_VOLTRON_STATE') !== -1) {
      voltronCalcRow = r;
      calc.getRange(r, 2).setFormula(
        '=IFERROR(IF(AND(B8>=7,B10<=5.5),"PEAK_BANDWIDTH","RECOVERY_CALIBRATION"),"RECOVERY_CALIBRATION")'
      );
      break;
    }
  }

  const existingKeys = out.getRange(2, 1, Math.max(1, out.getLastRow() - 1), 1).getValues().flat().map(function (k) {
    return String(k || '').trim();
  });

  const vIdx = existingKeys.indexOf('P1_VOLTRON_STATE');
  if (vIdx !== -1) {
    const vr = vIdx + 2;
    out.getRange(vr, 5, 1, 5).setValues([[
      '=CALCULATIONS!B' + voltronCalcRow,
      '=IF(E' + vr + '="PEAK_BANDWIDTH",100,55)',
      '=E' + vr,
      '=NOW()',
      24
    ]]);
  }

  const additions = [
    {
      key: 'P1_DAILY_ENERGY',
      glyph: '⚡',
      domain: 'Pillar 1 / Acute IT',
      rawF: '=IFERROR(INDEX(FILTER(DATABASE!$G$2:$G,ISNUMBER(DATABASE!$G$2:$G)),1),CALCULATIONS!B8)',
      normF: '=IFERROR(ROUND(E{R}*10,1),0)',
      tagF: '=IF(E{R}>=7.5,"HIGH_ENERGY",IF(E{R}>=5,"STEADY","LOW_ENERGY"))',
      notes: 'Latest check-in acute energy level (1-10) bridged for cross-pillar telemetry'
    },
    {
      key: 'P1_ACUTE_STRESS',
      glyph: '🔥',
      domain: 'Pillar 1 / Acute WE',
      rawF: '=IFERROR(INDEX(FILTER(DATABASE!$I$2:$I,ISNUMBER(DATABASE!$I$2:$I)),1),CALCULATIONS!B10)',
      normF: '=IFERROR(ROUND(E{R}*10,1),0)',
      tagF: '=IF(E{R}<=4,"REGULATED",IF(E{R}<=6.5,"MODERATE_LOAD","HIGH_STRESS"))',
      notes: 'Latest check-in acute stress load (1-10) bridged for cross-pillar telemetry'
    }
  ];

  let addedCount = 0;
  additions.forEach(function (item) {
    const rowIdx = existingKeys.indexOf(item.key);
    const targetRow = (rowIdx !== -1) ? (rowIdx + 2) : (out.getLastRow() + 1);
    const rStr = String(targetRow);
    out.getRange(targetRow, 1, 1, 10).setValues([[
      item.key,
      'Pillar_1_Health',
      item.glyph,
      item.domain,
      item.rawF,
      item.normF.replace(/\{R\}/g, rStr),
      item.tagF.replace(/\{R\}/g, rStr),
      '=NOW()',
      24,
      item.notes
    ]]);
    if (rowIdx === -1) addedCount++;
  });

  return 'Decoupled P1_VOLTRON_STATE & upserted P1_DAILY_ENERGY + P1_ACUTE_STRESS (' + addedCount + ' new)';
}

function normalizeP1ContextInAndSignalsOut_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  const out = ss.getSheetByName('SIGNALS_OUT');
  let rewired = 0;

  if (ctx && ctx.getLastRow() >= 2) {
    const lr = ctx.getLastRow();
    const lc = ctx.getLastColumn();
    const formulas = ctx.getRange(2, 1, lr - 1, lc).getFormulas();
    for (let r = 0; r < formulas.length; r++) {
      for (let c = 0; c < formulas[r].length; c++) {
        let f = formulas[r][c];
        if (f && (f.indexOf('1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U') !== -1 || f.indexOf('$160') !== -1)) {
          f = f.replace(/"1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U"/g, 'P1_CONFIG!$G$6').replace(/\$160/g, '$380');
          ctx.getRange(r + 2, c + 1).setFormula(f);
          rewired++;
        }
      }
    }
  }

  if (out && out.getLastRow() >= 2) {
    out.getRange(2, 8, out.getLastRow() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  return 'Normalized ' + rewired + ' CONTEXT_IN formulas to P1_CONFIG!$G$6 & SIGNAL_BUS!$A$2:$A$380';
}

function upgradeP1LookerAndDashboard_(ss) {
  const looker = ss.getSheetByName('LOOKER_HEALTH_SERIES');
  if (looker) {
    looker.getRange('N1').setValue('Bio_Source_Note');
    looker.getRange('A2').setFormula(
      '=IFERROR(QUERY(DATABASE!B2:O,"SELECT B, C, D, E, F, G, H, I, J, K, L, M, N, O WHERE B IS NOT NULL ORDER BY B DESC, C ASC",0),"")'
    );
  }

  const dash = ss.getSheetByName('DASHBOARD');
  if (dash) {
    const colA = dash.getRange(1, 1, dash.getLastRow(), 1).getValues().flat().map(function (v) { return String(v || ''); });
    if (!colA.some(function (t) { return t.indexOf('VOLTRON & ACUTE BIO-TELEMETRY DOCK') !== -1; })) {
      const sr = dash.getLastRow() + 2;
      // Law 8: Unmerged full-row banner (zero new merges)
      dash.getRange(sr, 1).setValue('💚 VOLTRON & ACUTE BIO-TELEMETRY DOCK (P1 SYMBIOSIS STATUS)');
      dash.getRange(sr, 1, 1, 5)
        .setBackground(P1_UPGRADE_CFG.PALETTE.HEADER_BG)
        .setFontColor(P1_UPGRADE_CFG.PALETTE.HEADER_FG)
        .setFontWeight('bold')
        .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

      dash.getRange(sr + 1, 1, 1, 5).setValues([[
        'Signal_Key', 'Live_Value', 'Normalized_0_100', 'Status_Tag', 'Cross_Pillar_Consumer'
      ]]).setBackground(P1_UPGRADE_CFG.PALETTE.SUBHEADER_BG)
        .setFontColor(P1_UPGRADE_CFG.PALETTE.SUBHEADER_FG)
        .setFontWeight('bold');

      dash.getRange(sr + 2, 1, 3, 5).setValues([
        [
          'P1_VOLTRON_STATE',
          '=IFERROR(XLOOKUP("P1_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,"PEAK_BANDWIDTH"),"PEAK_BANDWIDTH")',
          '=IFERROR(XLOOKUP("P1_VOLTRON_STATE",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,100),100)',
          '=B' + (sr + 2),
          'LifeOS_feed_hub & Rubric Governor'
        ],
        [
          'P1_DAILY_ENERGY',
          '=IFERROR(XLOOKUP("P1_DAILY_ENERGY",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,0),0)',
          '=IFERROR(XLOOKUP("P1_DAILY_ENERGY",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,0),0)',
          '=IFERROR(XLOOKUP("P1_DAILY_ENERGY",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$G$2:$G$20,"STEADY"),"STEADY")',
          'Pillar 2, Pillar 4 & Pillar 5'
        ],
        [
          'P1_ACUTE_STRESS',
          '=IFERROR(XLOOKUP("P1_ACUTE_STRESS",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$E$2:$E$20,0),0)',
          '=IFERROR(XLOOKUP("P1_ACUTE_STRESS",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$F$2:$F$20,0),0)',
          '=IFERROR(XLOOKUP("P1_ACUTE_STRESS",SIGNALS_OUT!$A$2:$A$20,SIGNALS_OUT!$G$2:$G$20,"MODERATE_LOAD"),"MODERATE_LOAD")',
          'Pillar 0 Shadow & Polyvagal State'
        ]
      ]);
    }
  }

  return 'Upgraded LOOKER_HEALTH_SERIES (14-col zero-PII) & added unmerged Voltron dock card to DASHBOARD';
}

function beautifyPillar1Tabs_(ss) {
  const p = P1_UPGRADE_CFG.PALETTE;
  const targets = {
    DASHBOARD: true,
    DATABASE: true,
    LEGACY_HABIT_BASELINES: true,
    CALCULATIONS: true,
    P1_CONFIG: true,
    IMPORTS: true,
    CONTEXT_IN: true,
    SIGNALS_OUT: true,
    LOOKER_HEALTH_SERIES: true
  };
  const freeze = {
    DATABASE: true,
    LEGACY_HABIT_BASELINES: true,
    IMPORTS: true,
    CONTEXT_IN: true,
    SIGNALS_OUT: true,
    LOOKER_HEALTH_SERIES: true
  };
  const styled = [];

  ss.getSheets().forEach(function (sh) {
    const name = sh.getName();
    if (!targets[name]) return;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setVerticalAlignment('middle');
    sh.getRange(1, 1, 1, lc).setBackground(p.HEADER_BG).setFontColor(p.HEADER_FG).setFontWeight('bold');
    if (name === 'DASHBOARD') sh.setHiddenGridlines(true);
    if (freeze[name]) sh.setFrozenRows(1);

    styled.push(name);
  });

  return styled;
}
