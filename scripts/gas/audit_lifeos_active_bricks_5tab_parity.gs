/**
 * ============================================================================
 * LIFE OS v3.4 — BATCH 5-TAB PARITY & FORMULA ERROR AUDITOR (ACTIVE BRICKS)
 * File: scripts/gas/audit_lifeos_active_bricks_5tab_parity.gs
 * ============================================================================
 * Hardened for LifeOS v3.2.0–v3.4.1 heterogeneous Law 9 layouts:
 *  - Header-aware Row 2 -> Row 3 KPI resolution across all 5 Law 9 tabs so
 *    v3.2.0, v3.3.0 (F3 total XP), v3.3.1/v3.4.1 (G3 total XP), and Law 8
 *    unmerged SKILL_TREE KPI strips (D3 XP, F3 Proof) are audited accurately
 *    with zero false-positive parity drift.
 *  - Excludes Core Spine & Pillar workbooks under both legacy and standardized
 *    `LifeOS :: Core/Pillar :: ...` naming conventions.
 *  - Scans every display cell across all 5 Law 9 tabs for formula error tokens.
 *  - Logs compact audit results to `⚙️ ANTIGRAVITY_RUN_LOG` in `Feed_Hub`.
 * ============================================================================
 */

const BRICK_5TAB_AUDIT_CFG = {
  HUB_HINTS: ['LifeOS :: Core :: Feed_Hub', 'LifeOS_feed_hub'],
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  REGISTRY_TAB: 'MODULE_REGISTRY',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  CURSOR_PROP_KEY: 'LAW9_BRICK_AUDIT_CURSOR',
  BATCH_SIZE: 8,
  MAX_AUTO_RUNTIME_MS: 270000,
  ERROR_TOKENS: ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:']
};

function auditActiveBricks5TabBatch() {
  const runId = 'BRICK_5TAB_AUD_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd_HHmmss');
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const hubSs = resolveBrickAuditHub_();
  const activeBricks = discoverActiveStandaloneBricks_(hubSs);

  const props = PropertiesService.getScriptProperties();
  let cursor = parseInt(props.getProperty(BRICK_5TAB_AUDIT_CFG.CURSOR_PROP_KEY) || '0', 10);
  if (isNaN(cursor) || cursor < 0 || cursor >= activeBricks.length) {
    cursor = 0;
  }

  const endIdx = Math.min(activeBricks.length, cursor + BRICK_5TAB_AUDIT_CFG.BATCH_SIZE);
  const batchSlice = activeBricks.slice(cursor, endIdx);

  const results = [];
  const errors = [];

  for (let i = 0; i < batchSlice.length; i++) {
    const b = batchSlice[i];
    const bStart = new Date();
    try {
      const ss = SpreadsheetApp.openById(b.id);
      const brickAudit = inspectSingleBrick5TabParity_(ss, b.name);
      brickAudit.durationMs = new Date().getTime() - bStart.getTime();
      results.push(brickAudit);
      Logger.log('[' + runId + '] ' + b.name + ' -> ' + brickAudit.healthStatus + ' (' + brickAudit.durationMs + ' ms)');
    } catch (err) {
      const elapsed = new Date().getTime() - bStart.getTime();
      const msg = (err && err.message) ? String(err.message) : String(err);
      errors.push({
        brick: b.name || b.id,
        healthStatus: 'AUDIT_ERROR',
        durationMs: elapsed,
        errorMessage: msg
      });
      Logger.log('[' + runId + '] [ERROR] ' + (b.name || b.id) + ': ' + msg);
    }
  }

  SpreadsheetApp.flush();

  const nextCursor = (endIdx >= activeBricks.length) ? 0 : endIdx;
  const completedCycle = (endIdx >= activeBricks.length);
  props.setProperty(BRICK_5TAB_AUDIT_CFG.CURSOR_PROP_KEY, String(nextCursor));

  const report = {
    runId: runId,
    timestampUtc: nowStr,
    totalActiveBricksDiscovered: activeBricks.length,
    processedRange: activeBricks.length === 0 ? '0..0 of 0' : ((cursor + 1) + '..' + endIdx + ' of ' + activeBricks.length),
    nextBatchCursor: nextCursor,
    completedFullCycle: completedCycle,
    auditedCount: results.length,
    errorCount: errors.length,
    results: results,
    errors: errors
  };

  logBrick5TabAuditToHub_(hubSs, report);
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function auditAllActiveBricks5TabAuto() {
  const autoStart = new Date().getTime();
  const runs = [];
  let guard = 0;

  while (guard < 20) {
    guard++;
    const res = auditActiveBricks5TabBatch();
    runs.push({
      batch: guard,
      processedRange: res.processedRange,
      auditedCount: res.auditedCount,
      errorCount: res.errorCount,
      completedFullCycle: res.completedFullCycle
    });
    if (res.completedFullCycle || res.totalActiveBricksDiscovered === 0) break;
    if ((new Date().getTime() - autoStart) > BRICK_5TAB_AUDIT_CFG.MAX_AUTO_RUNTIME_MS) {
      Logger.log('Pausing brick audit auto-loop cleanly before timeout; cursor saved.');
      break;
    }
    Utilities.sleep(250);
  }

  return {
    status: 'BRICK_5TAB_AUTO_AUDIT_FINISHED',
    batchesExecuted: runs.length,
    runs: runs
  };
}

function resetBrickAuditCursor() {
  PropertiesService.getScriptProperties().setProperty(BRICK_5TAB_AUDIT_CFG.CURSOR_PROP_KEY, '0');
  return { status: 'LAW9_BRICK_AUDIT_CURSOR_RESET_TO_0' };
}

function discoverActiveStandaloneBricks_(hubSs) {
  const list = [];
  const seen = {};

  if (hubSs) {
    const reg = hubSs.getSheetByName(BRICK_5TAB_AUDIT_CFG.REGISTRY_TAB);
    if (reg && reg.getLastRow() >= 2) {
      const lr = reg.getLastRow();
      const lc = reg.getLastColumn();
      const headers = reg.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h || '').trim(); });
      const colName = Math.max(0, headers.indexOf('Brick_Name'));
      const colStatus = Math.max(4, headers.indexOf('Status'));
      const colId = Math.max(5, headers.indexOf('Spreadsheet_ID'));

      const rows = reg.getRange(2, 1, lr - 1, lc).getValues();
      rows.forEach(function (r) {
        const name = String(r[colName] || '').trim();
        const status = String(r[colStatus] || '').trim().toUpperCase();
        const id = String(r[colId] || '').trim();
        if (!id || seen[id]) return;
        if (status === 'ARCHIVED' || status === 'INACTIVE') return;
        if (
          /^Pillar_\d+_/i.test(name) ||
          /^LifeOS\s*::\s*(Core|Pillar)\b/i.test(name) ||
          /^(LifeOS_feed_hub|LifeOS_Master_Bus|LifeOS_Rubric_Governor|Feed_Hub|Master_Bus|Rubric_Governor)$/i.test(name)
        ) return;
        seen[id] = true;
        list.push({ id: id, name: name || id });
      });
    }
  }

  return list;
}

function parseKpiNumber_(rawVal) {
  if (typeof rawVal === 'number') return isNaN(rawVal) ? null : rawVal;
  const cleaned = String(rawVal || '').replace(/[^0-9.\-]/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.') return null;
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
}

function lookupKpiByHeader_(sh, headerPatterns, fallbackCell) {
  if (!sh) return null;
  const lc = Math.max(1, sh.getLastColumn());
  const lr = sh.getLastRow();
  if (lr >= 3) {
    const hdrs = sh.getRange(2, 1, 1, lc).getDisplayValues()[0];
    const vals = sh.getRange(3, 1, 1, lc).getValues()[0];
    for (let p = 0; p < headerPatterns.length; p++) {
      const re = headerPatterns[p];
      for (let c = 0; c < hdrs.length; c++) {
        if (re.test(String(hdrs[c] || '').trim())) {
          const parsed = parseKpiNumber_(vals[c]);
          if (parsed !== null) return parsed;
        }
      }
    }
  }
  if (fallbackCell) {
    return parseKpiNumber_(sh.getRange(fallbackCell).getValue());
  }
  return null;
}

function sumColumnByRow1Header_(sh, headerPattern) {
  if (!sh) return null;
  const lr = sh.getLastRow();
  const lc = Math.max(1, sh.getLastColumn());
  if (lr < 2) return null;
  const r1 = sh.getRange(1, 1, 1, lc).getDisplayValues()[0];
  for (let c = 0; c < r1.length; c++) {
    if (headerPattern.test(String(r1[c] || '').trim())) {
      const colVals = sh.getRange(2, c + 1, lr - 1, 1).getValues();
      let sum = 0;
      let found = false;
      for (let r = 0; r < colVals.length; r++) {
        const num = parseKpiNumber_(colVals[r][0]);
        if (num !== null) {
          sum += num;
          found = true;
        }
      }
      return found ? Math.round(sum * 100) / 100 : null;
    }
  }
  return null;
}

function inspectSingleBrick5TabParity_(ss, fallbackName) {
  const actualName = ss.getName() || fallbackName;
  const taxSh = ss.getSheetByName('🧬 SKILL_TAXONOMY_MATRIX');
  const rubSh = ss.getSheetByName('📐 RUBRIC_GENERATOR');
  const treeSh = ss.getSheetByName('🌳 SKILL_TREE') || ss.getSheetByName('SKILL_TREE');
  const engSh = ss.getSheetByName('⚖️ SCORING_ENGINE');
  const lexSh = ss.getSheetByName('📖 LEXICON') || ss.getSheetByName('📖 P4_LEXICON');

  const tabMap = {
    '🧬 SKILL_TAXONOMY_MATRIX': taxSh,
    '📐 RUBRIC_GENERATOR': rubSh,
    '🌳 SKILL_TREE': treeSh,
    '⚖️ SCORING_ENGINE': engSh,
    '📖 LEXICON': lexSh
  };

  const formulaErrors = [];
  const missingTabs = [];
  let cellsScanned = 0;

  Object.keys(tabMap).forEach(function (label) {
    const sh = tabMap[label];
    if (!sh) {
      missingTabs.push(label);
      formulaErrors.push({ tab: label, cell: 'N/A', value: 'MISSING_TAB' });
      return;
    }
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const disp = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < disp.length; r++) {
      for (let c = 0; c < disp[r].length; c++) {
        cellsScanned++;
        const txt = String(disp[r][c] || '');
        for (let t = 0; t < BRICK_5TAB_AUDIT_CFG.ERROR_TOKENS.length; t++) {
          if (txt.indexOf(BRICK_5TAB_AUDIT_CFG.ERROR_TOKENS[t]) !== -1) {
            formulaErrors.push({
              tab: label,
              cell: sh.getRange(r + 1, c + 1).getA1Notation(),
              value: txt
            });
            break;
          }
        }
      }
    }
  });

  // Supports BOTH v3.3+/v3.4+ Executive KPI Strips (Row 2->3) AND v3.2.0 Universal Spine tables (Row 1 headers)
  const taxXp = lookupKpiByHeader_(taxSh, [/^Grand_Total_Passive_XP$/i, /^Total_Passive_XP$/i], null) !== null
    ? lookupKpiByHeader_(taxSh, [/^Grand_Total_Passive_XP$/i, /^Total_Passive_XP$/i], null)
    : sumColumnByRow1Header_(taxSh, /^Total_Passive_XP$/i);
  const treeXp = lookupKpiByHeader_(treeSh, [/^Total_.*XP$/i, /Skill_XP/i], null) !== null
    ? lookupKpiByHeader_(treeSh, [/^Total_.*XP$/i, /Skill_XP/i], null)
    : sumColumnByRow1Header_(treeSh, /^(Current_XP|Total_XP)$/i);
  const engXp = lookupKpiByHeader_(engSh, [/^Local_Skill_XP$/i, /Skill_XP|Total.*XP/i], 'E3');
  const lexXp = lookupKpiByHeader_(lexSh, [/^Total_.*XP$/i, /^Total_Skill_Points$/i, /Skill_XP/i], 'B3');
  const rubXp = lookupKpiByHeader_(rubSh, [/Skill_XP_Total$/i, /Skill_XP$/i], 'H3');

  const xpValues = [taxXp, treeXp, engXp, lexXp, rubXp].filter(function (v) { return v !== null && !isNaN(v); });
  const minXp = xpValues.length ? Math.min.apply(null, xpValues) : 0;
  const maxXp = xpValues.length ? Math.max.apply(null, xpValues) : 0;
  const xpSpread = Math.abs(maxXp - minXp);
  const xpParityOk = (missingTabs.length === 0 && xpValues.length >= 4 && xpSpread < 0.05);

  const engProof = lookupKpiByHeader_(engSh, [/^Local_Proof_Score$/i, /Proof_Score/i], 'F3');
  const treeProof = lookupKpiByHeader_(treeSh, [/Proof_Score/i], null);
  const lexProof = lookupKpiByHeader_(lexSh, [/Proof_Score/i], 'D3');
  const proofVals = [engProof, treeProof, lexProof].filter(function (v) { return v !== null && !isNaN(v); });
  const proofSpread = proofVals.length >= 2
    ? Math.abs(Math.max.apply(null, proofVals) - Math.min.apply(null, proofVals))
    : 0;
  const proofParityOk = (missingTabs.length === 0 && proofVals.length >= 2 && proofSpread < 0.05);

  const schemaVer = engSh
    ? String(lookupSchemaVersion_(engSh) || '3.2.0')
    : 'UNKNOWN';
  const layoutTier = (treeProof !== null && lookupKpiByHeader_(taxSh, [/^Grand_Total_Passive_XP$/i], null) !== null)
    ? 'V33_PLUS_EXECUTIVE_5TAB'
    : 'V32_UNIVERSAL_SPINE';

  const healthStatus = (missingTabs.length > 0)
    ? 'INCOMPLETE_5_TABS'
    : (formulaErrors.length > 0)
        ? 'FORMULA_ERRORS_DETECTED'
        : (!xpParityOk || !proofParityOk)
            ? 'PARITY_DRIFT_DETECTED'
            : 'HEALTHY_5TAB_LOCKED';

  return {
    brick: actualName,
    schemaVersion: schemaVer,
    layoutTier: layoutTier,
    healthStatus: healthStatus,
    cellsScanned: cellsScanned,
    missingTabs: missingTabs,
    formulaErrorCount: formulaErrors.length,
    formulaErrors: formulaErrors.slice(0, 15),
    xpParity: {
      locked: xpParityOk,
      surfacesChecked: xpValues.length,
      spread: xpSpread,
      taxonomyXp: taxXp,
      skillTreeXp: treeXp,
      scoringEngineXp: engXp,
      lexiconXp: lexXp,
      rubricGeneratorXp: rubXp
    },
    proofParity: {
      locked: proofParityOk,
      surfacesChecked: proofVals.length,
      spread: proofSpread,
      scoringEngineProof: engProof,
      skillTreeProof: treeProof,
      lexiconProof: lexProof
    }
  };
}

function lookupSchemaVersion_(sh) {
  const lc = Math.max(1, sh.getLastColumn());
  if (sh.getLastRow() < 3) return '';
  const hdrs = sh.getRange(2, 1, 1, lc).getDisplayValues()[0];
  const vals = sh.getRange(3, 1, 1, lc).getDisplayValues()[0];
  for (let c = 0; c < hdrs.length; c++) {
    if (/Schema_Version/i.test(String(hdrs[c] || ''))) return vals[c];
  }
  return '';
}

function logBrick5TabAuditToHub_(hubSs, report) {
  if (!hubSs) return;
  try {
    let sh = hubSs.getSheetByName(BRICK_5TAB_AUDIT_CFG.RUN_LOG_TAB);
    if (!sh) {
      sh = hubSs.insertSheet(BRICK_5TAB_AUDIT_CFG.RUN_LOG_TAB);
      sh.getRange(1, 1, 1, 8).setValues([[
        'Run_ID', 'Logged_At_UTC', 'Step', 'Target_Label', 'Function_Name', 'Status', 'Duration_Ms', 'Summary'
      ]]).setFontWeight('bold').setBackground('#16213E').setFontColor('#FFFFFF');
      sh.setFrozenRows(1);
    }

    const rows = [];
    report.results.forEach(function (r) {
      const summary = 'Range=' + report.processedRange +
        ' | Schema=' + r.schemaVersion +
        ' | XP_Spread=' + r.xpParity.spread.toFixed(1) +
        ' | Proof_Spread=' + r.proofParity.spread.toFixed(1) +
        ' | Formula_Errors=' + r.formulaErrorCount +
        (r.missingTabs.length ? (' | Missing=' + r.missingTabs.join(',')) : '');
      rows.push([
        report.runId,
        report.timestampUtc,
        'LAW9_5TAB_BRICK_AUDIT',
        r.brick,
        'auditActiveBricks5TabBatch',
        r.healthStatus,
        r.durationMs || 0,
        summary
      ]);
    });
    report.errors.forEach(function (e) {
      rows.push([
        report.runId,
        report.timestampUtc,
        'LAW9_5TAB_BRICK_AUDIT',
        e.brick,
        'auditActiveBricks5TabBatch',
        e.healthStatus,
        e.durationMs || 0,
        e.errorMessage
      ]);
    });

    if (rows.length > 0) {
      sh.getRange(Math.max(2, sh.getLastRow() + 1), 1, rows.length, 8).setValues(rows);
    }
  } catch (e) {
    console.warn('Could not write brick 5-tab audit log: ' + e);
  }
}

function resolveBrickAuditHub_() {
  const id = PropertiesService.getScriptProperties().getProperty(BRICK_5TAB_AUDIT_CFG.HUB_PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BRICK_5TAB_AUDIT_CFG.HUB_HINTS.length; i++) {
    const hint = BRICK_5TAB_AUDIT_CFG.HUB_HINTS[i];
    try {
      const it = DriveApp.searchFiles(
        'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
      );
      if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
    } catch (e) {}
  }
  return null;
}
