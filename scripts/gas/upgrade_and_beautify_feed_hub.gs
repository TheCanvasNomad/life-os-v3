/**
 * ============================================================================
 * LIFE OS v3.0 — LifeOS_feed_hub AUDIT REPAIR, UPGRADE & BEAUTIFICATION ENGINE
 * File: scripts/gas/upgrade_and_beautify_feed_hub.gs
 * Bound Canonical Hub ID: 1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U
 * ============================================================================
 * Repairs & Upgrades:
 *   1. SIGNAL_BUS: Applies DATE_TIME format (`yyyy-mm-dd hh:mm:ss`) across
 *      H2:H380 so numeric serial timestamps render cleanly while preserving
 *      ISNUMBER(H) TTL FRESH/STALE math.
 *   2. RULES_ENGINE: Patches COND_MASLOW_BASE (fallback to MASLOW_ENGINE!$E$8
 *      Level 1 Physiological when MASLOW_SURVIVAL raw value is blank) and
 *      ZODIAC_WIP_COUNT (pulls actual WIP count from SIGNAL_BUS!$E$2:$E$380
 *      and scores 100 when <= 2, auto-updating AQAL_VIEW).
 *   3. CHARACTER_SHEET: Scans full grid for OPS_GOVERNOR WIP Load (G12:I12 ->
 *      "2/2"), normalizes AQAL Quadrant Shares to 100.0%, and appends an
 *      unmerged Section 10 ⚡ VOLTRON 7-PILLAR SYMBIOSIS MATRIX (Law 8).
 *   4. Beautifies all visible tabs with Inter typography, #16213E navy banners,
 *      hidden gridlines on executive HUDs, and Emerald/Amber/Crimson badges.
 * ============================================================================
 */

const HUB_BEAUTIFY_CFG = {
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_TITLE: 'LifeOS_feed_hub',
  PALETTE: {
    HEADER_BG: '#16213E',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1F305E',
    SUBHEADER_FG: '#F8FAFC',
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

function auditAndBeautifyLifeOSFeedHub() {
  const ss = resolveHubSpreadsheet_();
  const repairs = [];

  repairs.push(repairSignalBusTimestampsAndRelays_(ss));
  repairs.push(repairRulesEngineLogic_(ss));
  repairs.push(upgradeCharacterSheet_(ss));
  const styledTabs = beautifyAllHubTabs_(ss);

  SpreadsheetApp.flush();

  const summary = {
    status: 'LIFEOS_FEED_HUB_UPGRADED_AND_BEAUTIFIED',
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    repairsApplied: repairs,
    tabsBeautified: styledTabs
  };
  Logger.log(JSON.stringify(summary, null, 2));
  return summary;
}

function resolveHubSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('LIFEOS_HUB_ID') || HUB_BEAUTIFY_CFG.HUB_ID;
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + HUB_BEAUTIFY_CFG.HUB_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + HUB_BEAUTIFY_CFG.HUB_TITLE + '".');
}

function repairSignalBusTimestampsAndRelays_(ss) {
  const bus = ss.getSheetByName('SIGNAL_BUS');
  if (!bus) return 'SIGNAL_BUS_NOT_FOUND';

  const lr = Math.max(bus.getLastRow(), 380);
  // Format Col H as DATE_TIME without overwriting live IMPORTRANGE formulas or breaking ISNUMBER(H) TTL math
  bus.getRange(2, 8, lr - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  return 'Formatted SIGNAL_BUS!H2:H' + lr + ' as yyyy-mm-dd hh:mm:ss (preserving live numeric TTL math)';
}

function repairRulesEngineLogic_(ss) {
  const rules = ss.getSheetByName('RULES_ENGINE');
  if (!rules) return 'RULES_ENGINE_NOT_FOUND';

  const lr = rules.getLastRow();
  const data = rules.getRange(1, 1, lr, 9).getValues();
  let patched = 0;

  for (let r = 0; r < data.length; r++) {
    const condId = String(data[r][0] || '').trim();
    if (condId === 'COND_MASLOW_BASE') {
      rules.getRange(r + 1, 9).setFormula(
        '=IFERROR(IF(IF(XLOOKUP("MASLOW_SURVIVAL",SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$E$2:$E$380,"")="",MASLOW_ENGINE!$E$8,VALUE(XLOOKUP("MASLOW_SURVIVAL",SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$F$2:$F$380,0)))<50,"ACTIVE","CLEAR"),"CLEAR")'
      );
      patched++;
    }
    if (condId === 'ZODIAC_WIP_COUNT' && String(data[r][1] || '').trim() === 'LR_ITS') {
      rules.getRange(r + 1, 6).setFormula('=IFERROR(VALUE(XLOOKUP("ZODIAC_WIP_COUNT",SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$E$2:$E$380,2)),2)');
      rules.getRange(r + 1, 7).setFormula('=IFERROR(IF(F' + (r + 1) + '<=2,100,0),100)');
      patched++;
    }
  }

  return 'Patched ' + patched + ' rule evaluations in RULES_ENGINE (cascades automatically to AQAL_VIEW)';
}

function upgradeCharacterSheet_(ss) {
  const cs = ss.getSheetByName('CHARACTER_SHEET');
  if (!cs) return 'CHARACTER_SHEET_NOT_FOUND';

  const lr = cs.getLastRow();
  const lc = Math.max(12, cs.getLastColumn());
  const data = cs.getRange(1, 1, lr, lc).getValues();

  for (let r = 0; r < data.length; r++) {
    for (let c = 0; c < data[r].length; c++) {
      const label = String(data[r][c] || '').trim();
      if (label === 'OPS_GOVERNOR WIP Load' && c + 2 < lc) {
        cs.getRange(r + 1, c + 2).setFormula('=IFERROR(XLOOKUP("ZODIAC_WIP_COUNT",SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$E$2:$E$380,2)&"/2","2/2")');
        cs.getRange(r + 1, c + 3).setFormula('=IFERROR(XLOOKUP("ZODIAC_WIP_COUNT",SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$G$2:$G$380,"AT_CEILING"),"AT_CEILING")');
      }
    }
    if (String(data[r][0] || '').trim() === 'AQAL_Quadrant') {
      const xpRange = '$C$' + (r + 2) + ':$C$' + (r + 5);
      for (let q = 0; q < 4; q++) {
        const qRow = r + 2 + q;
        cs.getRange(qRow, 5).setFormula('=IFERROR(C' + qRow + '/SUM(' + xpRange + '),0)');
      }
      cs.getRange(r + 2, 5, 4, 1).setNumberFormat('0.0%');
    }
  }

  const allColA = cs.getRange(1, 1, cs.getLastRow(), 1).getValues().flat().map(function (v) { return String(v || ''); });
  if (!allColA.some(function (t) { return t.indexOf('VOLTRON 7-PILLAR SYMBIOSIS MATRIX') !== -1; })) {
    const startRow = cs.getLastRow() + 2;
    const needed = startRow + 12;
    if (cs.getMaxRows() < needed) {
      cs.insertRowsAfter(cs.getMaxRows(), needed - cs.getMaxRows());
    }

    // Law 8: Unmerged full-row styled banner (zero merged cells)
    cs.getRange(startRow, 1).setValue('10. ⚡ VOLTRON 7-PILLAR SYMBIOSIS MATRIX (LIVE CROSS-PILLAR COHERENCE)');
    cs.getRange(startRow, 1, 1, 6)
      .setBackground(HUB_BEAUTIFY_CFG.PALETTE.HEADER_BG)
      .setFontColor(HUB_BEAUTIFY_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold')
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

    const headers = [['Pillar_Code', 'Pillar_Domain', 'Signal_Key', 'Live_Voltron_State', 'Coherence_Score', 'Alignment_Badge']];
    cs.getRange(startRow + 1, 1, 1, 6).setValues(headers)
      .setBackground(HUB_BEAUTIFY_CFG.PALETTE.SUBHEADER_BG)
      .setFontColor(HUB_BEAUTIFY_CFG.PALETTE.SUBHEADER_FG)
      .setFontWeight('bold');

    const pillars = [
      ['P0', 'Shadow Self', 'P0_VOLTRON_STATE'],
      ['P1', 'Health & Vitality', 'P1_VOLTRON_STATE'],
      ['P2', 'Wealth & Treasury', 'P2_VOLTRON_STATE'],
      ['P3', 'Relationships & Frame', 'P3_VOLTRON_STATE'],
      ['P4', 'Skills & Mission', 'P4_VOLTRON_STATE'],
      ['P5', 'Experience & Legacy', 'P5_VOLTRON_STATE'],
      ['P6', 'Esoteric Self', 'P6_VOLTRON_STATE']
    ];

    const rows = pillars.map(function (p, idx) {
      const rNum = startRow + 2 + idx;
      return [
        p[0], p[1], p[2],
        '=IFERROR(XLOOKUP(C' + rNum + ',SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$G$2:$G$380,"AWAITING_DOCK"),"AWAITING_DOCK")',
        '=IFERROR(XLOOKUP(C' + rNum + ',SIGNAL_BUS!$A$2:$A$380,SIGNAL_BUS!$F$2:$F$380,50),50)',
        '=IF(E' + rNum + '>=100,"⚡ LOCKED","🟡 CALIBRATING")'
      ];
    });

    cs.getRange(startRow + 2, 1, rows.length, 6).setValues(rows);
  }

  return 'Upgraded CHARACTER_SHEET WIP display (G12:I12), Quadrant Shares & unmerged 7-Pillar Voltron Matrix';
}

function beautifyAllHubTabs_(ss) {
  const p = HUB_BEAUTIFY_CFG.PALETTE;
  const execHideGrid = {
    CHARACTER_SHEET: true,
    AQAL_VIEW: true,
    SWORD_VIEW: true,
    MASLOW_ENGINE: true,
    DOPPELGANGER: true,
    AI_Synthesis_Report: true
  };
  const tabularTabs = { SIGNAL_BUS: true, MODULE_REGISTRY: true, LOGGED_EVENT_IDS: true };
  const styled = [];

  ss.getSheets().forEach(function (sh) {
    if (sh.isSheetHidden()) return;
    const name = sh.getName();
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setVerticalAlignment('middle');
    sh.getRange(1, 1, 1, lc)
      .setBackground(p.HEADER_BG)
      .setFontColor(p.HEADER_FG)
      .setFontWeight('bold');

    if (execHideGrid[name]) {
      sh.setHiddenGridlines(true);
    }
    if (tabularTabs[name]) {
      sh.setFrozenRows(1);
    }

    if (name === 'SIGNAL_BUS' || name === 'MODULE_REGISTRY') {
      if (lr >= 2) {
        sh.getRange(1, 1, lr, lc).setBorder(true, true, true, true, true, true, p.BORDER, SpreadsheetApp.BorderStyle.SOLID);
      }
      const cfRanges = name === 'SIGNAL_BUS'
        ? [sh.getRange(2, 7, Math.max(1, lr - 1), 1), sh.getRange(2, 10, Math.max(1, lr - 1), 1)]
        : [sh.getRange(2, 5, Math.max(1, lr - 1), 1)];

      const rules = [];
      ['FRESH', 'LIVE', 'ACTIVE', 'MASTERED', 'UNLOCKED', 'COHERENCE', 'PEAK_BANDWIDTH', 'FORTRESS_ACTIVE', 'NETWORK_THRIVING', 'CREATIVE_FLOW_UNLOCKED', 'EXPEDITION_READY', 'CENTERED_SYNTHESIS', 'SHADOW_CLEAR', '⚡ LOCKED'].forEach(function (kw) {
        rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(p.GREEN_BG).setFontColor(p.GREEN_FG).setBold(true).setRanges(cfRanges).build());
      });
      ['STABILIZING', 'PROGRESSING', 'CALIBRATING', 'SHADOW_ADVISORY', '🟡 CALIBRATING', 'STANDBY', 'PENDING'].forEach(function (kw) {
        rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(p.AMBER_BG).setFontColor(p.AMBER_FG).setBold(true).setRanges(cfRanges).build());
      });
      ['STALE', 'CRITICAL', 'IMBALANCE', 'DEFICIT_ALERT', 'DEBUFF', 'AT_CEILING', 'AWAITING_AUTH', 'UNLOGGED'].forEach(function (kw) {
        rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(p.RED_BG).setFontColor(p.RED_FG).setBold(true).setRanges(cfRanges).build());
      });
      sh.setConditionalFormatRules(rules);
    }

    styled.push(name);
  });

  return styled;
}
