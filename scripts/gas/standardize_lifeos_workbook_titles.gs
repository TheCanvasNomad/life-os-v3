/**
 * ============================================================================
 * LIFE OS v3.2 — UNIFORM WORKBOOK TITLE STANDARDIZER (PILLARS, BRICKS & RAW SILOS)
 * File: standardize_lifeos_workbook_titles.gs
 * Hardened Edition:
 *   - DRY_RUN defaults to true (previewLifeOSTitleStandardization() safe by default)
 *   - Fixes Drive query operator precedence with explicit parentheses
 *   - Reads actual live Drive filename for comparison & Previous_Title archival
 *     while deriving clean uniform Brick titles from canonical MODULE_REGISTRY names
 *   - Supports both 'MODULE_META' and '📋 MODULE_META' tabs
 *   - Collision-safe: flags duplicate target titles instead of silently colliding
 *   - Logs 1 concise summary row in exact 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema
 * ============================================================================
 */

const TITLE_STD_CFG = {
  DRY_RUN: true,
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  REGISTRY_TAB: 'MODULE_REGISTRY',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  PILLAR_MAP: {
    'Pillar_0_Shadow_Self': 'LifeOS :: Pillar 0 :: Shadow_Self',
    'Pillar_1_Health': 'LifeOS :: Pillar 1 :: Health',
    'Pillar_2_Wealth': 'LifeOS :: Pillar 2 :: Wealth',
    'Pillar_3_Relationships': 'LifeOS :: Pillar 3 :: Relationships',
    'Pillar_4_Skills_Mission': 'LifeOS :: Pillar 4 :: Skills_Mission',
    'Pillar_5_Experience_Legacy': 'LifeOS :: Pillar 5 :: Experience_Legacy',
    'Pillar_6_Esoteric_Self': 'LifeOS :: Pillar 6 :: Esoteric_Self'
  },
  CORE_MAP: {
    'LifeOS_feed_hub': 'LifeOS :: Core :: Feed_Hub',
    'LifeOS_Master_Bus': 'LifeOS :: Core :: Master_Bus',
    'LifeOS_Rubric_Governor': 'LifeOS :: Core :: Rubric_Governor'
  }
};

function previewLifeOSTitleStandardization() {
  return runLifeOSTitleStandardizer_(true);
}

function applyLifeOSTitleStandardization() {
  return runLifeOSTitleStandardizer_(false);
}

function runLifeOSTitleStandardizer_(forceDryRun) {
  const isDry = (typeof forceDryRun === 'boolean') ? forceDryRun : Boolean(TITLE_STD_CFG.DRY_RUN);
  const startedAt = new Date();
  const runId = 'TITLE_STD_' + Utilities.formatDate(startedAt, 'UTC', 'yyyyMMdd_HHmmss');
  const nowStr = Utilities.formatDate(startedAt, 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const hubSs = tryOpenTitleStdHub_();
  const regSheet = hubSs ? hubSs.getSheetByName(TITLE_STD_CFG.REGISTRY_TAB) : null;

  const candidates = collectTitleStdCandidates_(regSheet);
  const targetCounts = {};
  candidates.forEach(function (item) {
    const proposed = computeUniformLifeOSTitle_(item.canonicalName || item.currentTitle, item.kind);
    if (proposed) targetCounts[proposed] = (targetCounts[proposed] || 0) + 1;
  });

  const plan = [];
  const applied = [];
  const skipped = [];
  const collisions = [];

  candidates.forEach(function (item) {
    const currentTitle = item.currentTitle;
    const baseTarget = computeUniformLifeOSTitle_(item.canonicalName || currentTitle, item.kind);

    if (!baseTarget) {
      skipped.push({ id: item.id, currentTitle: currentTitle, reason: 'No uniform mapping' });
      return;
    }

    if (currentTitle === baseTarget) {
      skipped.push({ id: item.id, currentTitle: currentTitle, reason: 'Already uniform' });
      return;
    }

    if (targetCounts[baseTarget] > 1) {
      collisions.push({
        id: item.id,
        kind: item.kind,
        oldTitle: currentTitle,
        collidingTarget: baseTarget,
        reason: 'Duplicate Drive workbook shares identical target title — resolve or disambiguate first'
      });
      skipped.push({ id: item.id, currentTitle: currentTitle, reason: 'Collision on ' + baseTarget });
      return;
    }

    const entry = {
      id: item.id,
      kind: item.kind,
      oldTitle: currentTitle,
      newTitle: baseTarget,
      dryRun: isDry
    };
    plan.push(entry);

    if (!isDry) {
      try {
        DriveApp.getFileById(item.id).setName(baseTarget);
        recordPreviousTitleInMeta_(item.id, currentTitle, baseTarget, nowStr);
        applied.push(entry);
      } catch (err) {
        skipped.push({
          id: item.id,
          currentTitle: currentTitle,
          reason: 'Rename error: ' + ((err && err.message) ? err.message : String(err))
        });
      }
    }
  });

  SpreadsheetApp.flush();

  const report = {
    runId: runId,
    timestampUtc: nowStr,
    dryRun: isDry,
    durationMs: new Date().getTime() - startedAt.getTime(),
    totalScanned: candidates.length,
    proposedRenames: plan.length,
    appliedRenames: applied.length,
    collisionsDetected: collisions.length,
    unchangedOrSkipped: skipped.length,
    collisions: collisions,
    changes: isDry ? plan : applied
  };

  logTitleStdReport_(hubSs, report);
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function collectTitleStdCandidates_(regSheet) {
  const seenIds = {};
  const list = [];

  function addFile(id, canonicalName, kind, liveTitleOverride) {
    if (!id || seenIds[id]) return;
    seenIds[id] = true;
    let liveTitle = liveTitleOverride || '';
    if (!liveTitle) {
      try {
        liveTitle = DriveApp.getFileById(id).getName();
      } catch (e) {
        liveTitle = canonicalName;
      }
    }
    list.push({
      id: id,
      currentTitle: liveTitle,
      canonicalName: canonicalName || liveTitle,
      kind: kind
    });
  }

  if (regSheet && regSheet.getLastRow() >= 2) {
    const lr = regSheet.getLastRow();
    const lc = regSheet.getLastColumn();
    const headers = regSheet.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h || '').trim(); });
    const colName = Math.max(0, headers.indexOf('Brick_Name'));
    const colStatus = Math.max(4, headers.indexOf('Status'));
    const colId = Math.max(5, headers.indexOf('Spreadsheet_ID'));

    const rows = regSheet.getRange(2, 1, lr - 1, lc).getValues();
    rows.forEach(function (r) {
      const name = String(r[colName] || '').trim();
      const status = String(r[colStatus] || '').trim().toUpperCase();
      const id = String(r[colId] || '').trim();
      if (!id || status === 'ARCHIVED') return;
      if (TITLE_STD_CFG.CORE_MAP[name]) {
        addFile(id, name, 'CORE');
      } else if (TITLE_STD_CFG.PILLAR_MAP[name]) {
        addFile(id, name, 'PILLAR');
      } else {
        addFile(id, name, 'BRICK');
      }
    });
  }

  Object.keys(TITLE_STD_CFG.PILLAR_MAP).forEach(function (pName) {
    const it = DriveApp.searchFiles(
      'title contains "' + pName.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    while (it.hasNext()) {
      const f = it.next();
      addFile(f.getId(), pName, 'PILLAR', f.getName());
    }
  });

  const rawIt = DriveApp.searchFiles(
    '(title contains "RAW_DATA_" or title contains "LifeOS :: Raw_Data ::") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  while (rawIt.hasNext()) {
    const rf = rawIt.next();
    addFile(rf.getId(), rf.getName(), 'RAW_DATA', rf.getName());
  }

  return list;
}

function computeUniformLifeOSTitle_(rawTitle, kind) {
  const t = String(rawTitle || '').trim();
  if (!t) return '';
  if (t.indexOf('LifeOS :: ') === 0) return t;

  const stripped = t.replace(/^[^\w]+/g, '').trim();

  if (TITLE_STD_CFG.CORE_MAP[stripped]) {
    return TITLE_STD_CFG.CORE_MAP[stripped];
  }
  if (TITLE_STD_CFG.PILLAR_MAP[stripped]) {
    return TITLE_STD_CFG.PILLAR_MAP[stripped];
  }

  if (kind === 'RAW_DATA' || /^RAW_DATA_/i.test(stripped)) {
    const cleanRaw = stripped.replace(/^RAW_DATA_/i, '');
    return 'LifeOS :: Raw_Data :: ' + toPascalUnderscoreSlug_(cleanRaw);
  }

  return 'LifeOS :: Brick :: ' + toPascalUnderscoreSlug_(stripped);
}

function toPascalUnderscoreSlug_(str) {
  const acronyms = {
    'OS': true, 'PQ': true, 'EQ': true, 'DISC': true,
    'MBTI': true, 'RIASEC': true, 'CRM': true, 'BIO': true,
    'YT': true, 'HUD': true, 'IT': true, 'AI': true,
    'KPI': true, 'IQ': true, 'PF16': true, 'USCG': true,
    'OCEAN': true, 'CORE': true, 'RPG': true, 'XP': true
  };
  const tokens = String(str || '')
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) return 'Module';

  return tokens.map(function (tok) {
    const upper = tok.toUpperCase();
    if (acronyms[upper]) return upper;
    return tok.charAt(0).toUpperCase() + tok.slice(1);
  }).join('_');
}

function recordPreviousTitleInMeta_(fileId, oldTitle, newTitle, nowStr) {
  try {
    const ss = SpreadsheetApp.openById(fileId);
    const meta = ss.getSheetByName('MODULE_META') || ss.getSheetByName('📋 MODULE_META');
    if (!meta) return;
    const lr = meta.getLastRow();
    const keys = lr >= 2 ? meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
    const idxPrev = keys.indexOf('Previous_Title');
    if (idxPrev !== -1) {
      meta.getRange(idxPrev + 2, 2, 1, 2).setValues([[oldTitle, 'Renamed to ' + newTitle + ' on ' + nowStr]]);
    } else {
      meta.getRange(lr + 1, 1, 1, 3).setValues([['Previous_Title', oldTitle, 'Renamed to ' + newTitle + ' on ' + nowStr]]);
    }
  } catch (e) {}
}

function logTitleStdReport_(hubSs, report) {
  if (!hubSs) return;
  try {
    const sh = hubSs.getSheetByName(TITLE_STD_CFG.RUN_LOG_TAB);
    if (!sh) return;
    // Exact 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema
    const status = report.dryRun
      ? 'DRY_RUN_PREVIEW'
      : (report.collisionsDetected > 0 ? 'PARTIAL_SUCCESS' : 'SUCCESS');
    const summary = (report.dryRun ? 'Previewed ' + report.proposedRenames : 'Renamed ' + report.appliedRenames)
      + ' / ' + report.totalScanned + ' workbooks (Skipped: ' + report.unchangedOrSkipped
      + ', Collisions: ' + report.collisionsDetected + ')';
    const errText = report.collisions.length
      ? report.collisions.map(function (c) { return c.oldTitle + ' (' + c.id + ')'; }).join(' | ')
      : '';
    sh.appendRow([
      report.runId,
      report.timestampUtc,
      report.dryRun ? 'TITLE_STD_DRY' : 'TITLE_STD_LIVE',
      'LifeOS Ecosystem (' + report.totalScanned + ' workbooks)',
      report.dryRun ? 'previewLifeOSTitleStandardization' : 'applyLifeOSTitleStandardization',
      status,
      report.durationMs || 0,
      summary,
      errText,
      ''
    ]);
  } catch (e) {}
}

function tryOpenTitleStdHub_() {
  const id = PropertiesService.getScriptProperties().getProperty(TITLE_STD_CFG.HUB_PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  try {
    const it = DriveApp.searchFiles(
      '(title = "LifeOS_feed_hub" or title = "LifeOS :: Core :: Feed_Hub") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  } catch (e) {}
  return null;
}
