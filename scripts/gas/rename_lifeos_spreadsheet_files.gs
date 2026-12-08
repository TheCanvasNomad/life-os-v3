/**
 * ============================================================================
 * LIFE OS v3.3 — GOOGLE DRIVE SPREADSHEET FILE NAME STANDARDIZER
 * File: rename_lifeos_spreadsheet_files.gs
 * ============================================================================
 * Renames the actual Google Drive spreadsheet FILE NAME (`DriveApp.getFileById(id).setName(newFileName)`)
 * across your LifeOS ecosystem so every file in Google Drive has a uniform,
 * unmistakable `LifeOS :: ...` file name:
 *
 *   - Core Spine Files:
 *       `LifeOS :: Core :: Feed_Hub`
 *       `LifeOS :: Core :: Master_Bus`
 *       `LifeOS :: Core :: Rubric_Governor`
 *   - Pillar 0–6 Files:
 *       `LifeOS :: Pillar 0 :: Shadow_Self` .. `LifeOS :: Pillar 6 :: Esoteric_Self`
 *   - Active Standalone Brick Files:
 *       `LifeOS :: Brick :: <Canonical_Brick_Name>`
 *   - Raw Data Silo Files (`RAW_DATA_*`):
 *       `LifeOS :: Raw_Data :: <Clean_Silo_Name>`
 *
 * Hardened Edition:
 *   - Derives clean Brick names from canonical MODULE_REGISTRY Brick_Name
 *     (preventing messy Form "(Responses)" names or typos) while archiving the
 *     actual live Drive filename in `Previous_File_Name`
 *   - Disambiguates duplicate Drive raw silos cleanly with `_V2` suffix
 *   - Supports both `MODULE_META` and `📋 MODULE_META`
 *   - Adds/updates `Drive_File_Name` column in `MODULE_REGISTRY`
 *   - Logs 1 summary row matching the exact 10-column `⚙️ ANTIGRAVITY_RUN_LOG` schema
 * ============================================================================
 */

const FILE_RENAME_CFG = {
  DRY_RUN_DEFAULT: true,
  HUB_TITLE_HINTS: ['LifeOS :: Core :: Feed_Hub', 'LifeOS_feed_hub'],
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

function previewLifeOSSpreadsheetFileRenames() {
  return executeSpreadsheetFileRenames_(true);
}

function applyLifeOSSpreadsheetFileRenames() {
  return executeSpreadsheetFileRenames_(false);
}

function executeSpreadsheetFileRenames_(forceDryRun) {
  const isDryRun = (typeof forceDryRun === 'boolean') ? forceDryRun : Boolean(FILE_RENAME_CFG.DRY_RUN_DEFAULT);
  const startedAt = new Date();
  const runId = 'FILERENAME_' + Utilities.formatDate(startedAt, 'UTC', 'yyyyMMdd_HHmmss');
  const nowStr = Utilities.formatDate(startedAt, 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const hubSs = resolveHubForFileRename_();
  const regSheet = hubSs ? hubSs.getSheetByName(FILE_RENAME_CFG.REGISTRY_TAB) : null;

  const targets = collectSpreadsheetTargetsForRename_(regSheet);
  const usedNames = {};
  const planned = [];
  const renamed = [];
  const unchanged = [];

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const file = DriveApp.getFileById(t.id);
    const currentFileName = file.getName();
    const baseSource = t.canonicalName || currentFileName;
    let newFileName = buildUniformLifeOSFileName_(baseSource, t.kind);

    if (newFileName && usedNames[newFileName]) {
      usedNames[newFileName] += 1;
      newFileName = newFileName + '_V' + usedNames[newFileName];
    } else if (newFileName) {
      usedNames[newFileName] = 1;
    }

    if (!newFileName || currentFileName === newFileName) {
      unchanged.push({
        id: t.id,
        kind: t.kind,
        fileName: currentFileName,
        reason: 'Already uniform'
      });
      continue;
    }

    const changeObj = {
      id: t.id,
      kind: t.kind,
      oldFileName: currentFileName,
      newFileName: newFileName,
      dryRun: isDryRun
    };
    planned.push(changeObj);

    if (!isDryRun) {
      try {
        file.setName(newFileName);
        stampFileNameInModuleMeta_(t.id, currentFileName, newFileName, nowStr);
        renamed.push(changeObj);
      } catch (err) {
        unchanged.push({
          id: t.id,
          kind: t.kind,
          fileName: currentFileName,
          reason: 'setName failed: ' + ((err && err.message) ? err.message : String(err))
        });
      }
    }
  }

  if (!isDryRun && regSheet && renamed.length > 0) {
    syncRegistryFileNames_(regSheet, renamed);
  }

  SpreadsheetApp.flush();

  const report = {
    runId: runId,
    timestampUtc: nowStr,
    dryRun: isDryRun,
    durationMs: new Date().getTime() - startedAt.getTime(),
    totalFilesChecked: targets.length,
    proposedFileRenames: planned.length,
    completedFileRenames: renamed.length,
    alreadyUniformOrSkipped: unchanged.length,
    changes: isDryRun ? planned : renamed
  };

  logFileRenameAudit_(hubSs, report);
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function collectSpreadsheetTargetsForRename_(regSheet) {
  const seen = {};
  const list = [];

  function pushTarget(id, kind, canonicalName) {
    if (!id || seen[id]) return;
    seen[id] = true;
    list.push({ id: id, kind: kind, canonicalName: canonicalName || '' });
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
      if (FILE_RENAME_CFG.CORE_MAP[name]) {
        pushTarget(id, 'CORE', name);
      } else if (FILE_RENAME_CFG.PILLAR_MAP[name]) {
        pushTarget(id, 'PILLAR', name);
      } else {
        pushTarget(id, 'BRICK', name);
      }
    });
  }

  Object.keys(FILE_RENAME_CFG.PILLAR_MAP).forEach(function (pName) {
    const it = DriveApp.searchFiles(
      'title contains "' + pName.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    while (it.hasNext()) {
      pushTarget(it.next().getId(), 'PILLAR', pName);
    }
  });

  const rawIt = DriveApp.searchFiles(
    '(title contains "RAW_DATA_" or title contains "LifeOS :: Raw_Data ::") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  while (rawIt.hasNext()) {
    const f = rawIt.next();
    pushTarget(f.getId(), 'RAW_DATA', f.getName());
  }

  return list;
}

function buildUniformLifeOSFileName_(sourceName, kind) {
  const raw = String(sourceName || '').trim();
  if (!raw) return '';
  if (raw.indexOf('LifeOS :: ') === 0) return raw;

  const clean = raw.replace(/^[^\w]+/g, '').trim();

  if (FILE_RENAME_CFG.CORE_MAP[clean]) {
    return FILE_RENAME_CFG.CORE_MAP[clean];
  }
  if (FILE_RENAME_CFG.PILLAR_MAP[clean]) {
    return FILE_RENAME_CFG.PILLAR_MAP[clean];
  }

  if (kind === 'RAW_DATA' || /^RAW_DATA_/i.test(clean)) {
    const siloPart = clean.replace(/^RAW_DATA_/i, '');
    return 'LifeOS :: Raw_Data :: ' + formatUniformSlug_(siloPart);
  }

  return 'LifeOS :: Brick :: ' + formatUniformSlug_(clean);
}

function formatUniformSlug_(text) {
  const acronyms = {
    'OS': true, 'PQ': true, 'EQ': true, 'DISC': true,
    'MBTI': true, 'RIASEC': true, 'CRM': true, 'BIO': true,
    'YT': true, 'HUD': true, 'IT': true, 'AI': true,
    'KPI': true, 'IQ': true, 'PF16': true, 'USCG': true,
    'OCEAN': true, 'CORE': true, 'RPG': true, 'XP': true
  };
  const words = String(text || '')
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'Module';

  return words.map(function (w) {
    const up = w.toUpperCase();
    if (acronyms[up]) return up;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join('_');
}

function stampFileNameInModuleMeta_(fileId, oldFileName, newFileName, nowStr) {
  try {
    const ss = SpreadsheetApp.openById(fileId);
    const meta = ss.getSheetByName('MODULE_META') || ss.getSheetByName('📋 MODULE_META');
    if (!meta) return;
    const lr = meta.getLastRow();
    const keys = lr >= 2 ? meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
    const idx = keys.indexOf('Previous_File_Name');
    if (idx !== -1) {
      meta.getRange(idx + 2, 2, 1, 2).setValues([[oldFileName, 'Renamed file to ' + newFileName + ' on ' + nowStr]]);
    } else {
      meta.getRange(lr + 1, 1, 1, 3).setValues([['Previous_File_Name', oldFileName, 'Renamed file to ' + newFileName + ' on ' + nowStr]]);
    }
  } catch (e) {}
}

function syncRegistryFileNames_(regSheet, renamedList) {
  try {
    const lr = regSheet.getLastRow();
    const lc = regSheet.getLastColumn();
    if (lr < 2 || lc < 1) return;

    const headers = regSheet.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h || '').trim(); });
    const colId = headers.indexOf('Spreadsheet_ID');
    let colFile = headers.indexOf('Drive_File_Name');
    if (colFile === -1) {
      colFile = lc;
      regSheet.getRange(1, colFile + 1)
        .setValue('Drive_File_Name')
        .setBackground('#16213E')
        .setFontColor('#FFFFFF')
        .setFontWeight('bold');
    }

    const mapById = {};
    renamedList.forEach(function (r) { mapById[r.id] = r.newFileName; });

    const idVals = colId >= 0 ? regSheet.getRange(2, colId + 1, lr - 1, 1).getValues().flat() : [];
    for (let i = 0; i < idVals.length; i++) {
      const fid = String(idVals[i] || '').trim();
      if (fid && mapById[fid]) {
        regSheet.getRange(i + 2, colFile + 1).setValue(mapById[fid]);
      }
    }
  } catch (e) {}
}

function logFileRenameAudit_(hubSs, report) {
  if (!hubSs) return;
  try {
    const sh = hubSs.getSheetByName(FILE_RENAME_CFG.RUN_LOG_TAB);
    if (!sh) return;
    // Exact 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema
    const status = report.dryRun ? 'DRY_RUN_PREVIEW' : 'SUCCESS';
    const summary = (report.dryRun ? 'Previewed ' + report.proposedFileRenames : 'Renamed ' + report.completedFileRenames)
      + ' / ' + report.totalFilesChecked + ' Drive spreadsheet files (Already uniform/skipped: ' + report.alreadyUniformOrSkipped + ')';
    sh.appendRow([
      report.runId,
      report.timestampUtc,
      report.dryRun ? 'FILERENAME_DRY' : 'FILERENAME_LIVE',
      'All LifeOS Drive Spreadsheets (' + report.totalFilesChecked + ' files)',
      report.dryRun ? 'previewLifeOSSpreadsheetFileRenames' : 'applyLifeOSSpreadsheetFileRenames',
      status,
      report.durationMs || 0,
      summary,
      '',
      ''
    ]);
  } catch (e) {}
}

function resolveHubForFileRename_() {
  const id = PropertiesService.getScriptProperties().getProperty(FILE_RENAME_CFG.HUB_PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < FILE_RENAME_CFG.HUB_TITLE_HINTS.length; i++) {
    const hint = FILE_RENAME_CFG.HUB_TITLE_HINTS[i];
    try {
      const it = DriveApp.searchFiles(
        'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
      );
      if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
    } catch (e) {}
  }
  return null;
}
