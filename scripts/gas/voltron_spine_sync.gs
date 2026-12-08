/**
 * ============================================================================
 * LIFE OS v3.0 — VOLTRON SYMBIOSIS SPINE SYNC (ANTIGRAVITY)
 * File: scripts/gas/voltron_spine_sync.gs
 * Bound Hub ID: 1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U (LifeOS_feed_hub)
 * Bound Governor ID: 1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU (🎛️ LifeOS_Rubric_Governor)
 * ============================================================================
 * Audits P0_VOLTRON_STATE..P6_VOLTRON_STATE in LifeOS_feed_hub!SIGNAL_BUS,
 * refreshes Last_Updated timestamps on non-formula resolved rows (preserving
 * IMPORTRANGE formulas once Phase B Pillar docking is active), and reports
 * Voltron Coherence status (>= 4/7 unlocks +0.25 VOLTRON_COHERENCE_BUFF).
 * ============================================================================
 */

const VOLTRON_SPINE_CFG = {
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_TITLE: 'LifeOS_feed_hub',
  GOVERNOR_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  GOVERNOR_TITLE: '🎛️ LifeOS_Rubric_Governor',
  POSITIVE_TAGS: {
    SHADOW_CLEAR: 'P0: Shadow Self',
    PEAK_BANDWIDTH: 'P1: Health & Vitality',
    FORTRESS_ACTIVE: 'P2: Wealth & Resources',
    NETWORK_THRIVING: 'P3: Relationships & Connection',
    CREATIVE_FLOW_UNLOCKED: 'P4: Skills & Mission',
    EXPEDITION_READY: 'P5: Experience & Legacy',
    CENTERED_SYNTHESIS: 'P6: Esoteric Self'
  },
  COHERENCE_THRESHOLD: 4
};

function syncVoltronSpine() {
  const hub = openSpreadsheetByIdOrTitle_('LIFEOS_HUB_ID', VOLTRON_SPINE_CFG.HUB_ID, VOLTRON_SPINE_CFG.HUB_TITLE);
  const bus = hub.getSheetByName('SIGNAL_BUS');
  if (!bus) throw new Error('SIGNAL_BUS not found in ' + hub.getName());

  const lr = bus.getLastRow();
  if (lr < 2) return { status: 'EMPTY_SIGNAL_BUS' };

  const data = bus.getRange(2, 1, lr - 1, 9).getValues();
  const nowDate = new Date();
  const nowStr = Utilities.formatDate(nowDate, 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const activePillars = [];
  const pendingPillars = [];
  const otherStates = [];

  for (let i = 0; i < data.length; i++) {
    const key = String(data[i][0] || '').trim();
    if (!/^P[0-6]_VOLTRON_STATE$/.test(key)) continue;

    const rawVal = String(data[i][4] || '').trim();
    const stateTag = String(data[i][6] || rawVal || 'AWAITING_PILLAR_DOCK').trim();

    if (VOLTRON_SPINE_CFG.POSITIVE_TAGS[stateTag]) {
      activePillars.push({ key: key, pillar: VOLTRON_SPINE_CFG.POSITIVE_TAGS[stateTag], state: stateTag });
    } else if (stateTag === 'AWAITING_PILLAR_DOCK' || !stateTag) {
      pendingPillars.push(key);
    } else {
      otherStates.push({ key: key, state: stateTag });
    }

    // Keep hub relay timestamp fresh as a numeric Date (for TTL FRESH/STALE math)
    // without overwriting IMPORTRANGE formulas once Phase B docking is wired.
    if (stateTag && stateTag !== 'AWAITING_PILLAR_DOCK') {
      const tsCell = bus.getRange(i + 2, 8);
      if (!tsCell.getFormula()) {
        tsCell.setValue(nowDate).setNumberFormat('yyyy-mm-dd hh:mm');
      }
    }
  }

  SpreadsheetApp.flush();

  const report = {
    status: 'VOLTRON_SPINE_SYNCED',
    timestampUtc: nowStr,
    activeCoherenceCount: activePillars.length,
    voltronBuffUnlocked: activePillars.length >= VOLTRON_SPINE_CFG.COHERENCE_THRESHOLD,
    activePillars: activePillars,
    advisoryPillars: otherStates,
    awaitingPhaseBDock: pendingPillars
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function openSpreadsheetByIdOrTitle_(propKey, fallbackId, title) {
  const id = PropertiesService.getScriptProperties().getProperty(propKey) || fallbackId;
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + title.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  throw new Error('Could not locate spreadsheet: ' + title);
}
