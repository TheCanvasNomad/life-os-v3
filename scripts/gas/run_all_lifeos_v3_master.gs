/**
 * ============================================================================
 * LIFE OS v3.0 — MASTER ANTIGRAVITY RUNNER: HUB, MASTER BUS, RUBRIC GOVERNOR & PILLARS 0–6
 * File: scripts/gas/run_all_lifeos_v3_master.gs
 * Target Run Log: LifeOS_feed_hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U) -> ⚙️ ANTIGRAVITY_RUN_LOG
 * ============================================================================
 * Hardened & Law-7/Law-8-Compliant Edition:
 *   - Registry-bound canonical HUB_ID fallback (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U).
 *   - Sequentially executes LifeOS_feed_hub, optional Master Bus & Rubric Governor
 *     hooks (SKIPPED_OPTIONAL_HOOK when not yet attached), Pillars 0–6, and
 *     Voltron Spine Sync (Step 11).
 *   - Persists structured run diagnostics to ScriptProperties &
 *     LifeOS_feed_hub!⚙️ ANTIGRAVITY_RUN_LOG with Inter typography, dark-navy
 *     header (#16213E), frozen Row 1, zebra striping, #CBD5E1 borders,
 *     Emerald/Amber/Crimson status badges, and zero merged cells.
 * ============================================================================
 */

const MASTER_RUNNER_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_PROP_ID: 'LIFEOS_HUB_ID',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  WRITE_RUN_LOG_SHEET: true,
  RUN_VOLTRON_SPINE_SYNC_AFTER: true,
  INTER_STEP_PAUSE_MS: 250,
  SEQUENCE: [
    {
      step: 1,
      id: 'FEED_HUB',
      label: 'LifeOS_feed_hub',
      fnName: 'auditAndBeautifyLifeOSFeedHub',
      optional: false
    },
    {
      step: 2,
      id: 'MASTER_BUS',
      label: 'LifeOS_Master_Bus',
      fnName: 'auditAndBeautifyMasterBus',
      optional: true
    },
    {
      step: 3,
      id: 'RUBRIC_GOVERNOR',
      label: '🎛️ LifeOS_Rubric_Governor',
      fnName: 'auditAndBeautifyRubricGovernor',
      optional: true
    },
    {
      step: 4,
      id: 'PILLAR_0',
      label: '🌑 Pillar_0_Shadow_Self',
      fnName: 'auditAndBeautifyPillar0',
      optional: false
    },
    {
      step: 5,
      id: 'PILLAR_1',
      label: '💚 Pillar_1_Health',
      fnName: 'auditAndBeautifyPillar1',
      optional: false
    },
    {
      step: 6,
      id: 'PILLAR_2',
      label: '💰 Pillar_2_Wealth',
      fnName: 'auditAndBeautifyPillar2',
      optional: false
    },
    {
      step: 7,
      id: 'PILLAR_3',
      label: '💞 Pillar_3_Relationships',
      fnName: 'auditAndBeautifyPillar3',
      optional: false
    },
    {
      step: 8,
      id: 'PILLAR_4',
      label: '🛠️ Pillar_4_Skills_Mission',
      fnName: 'auditAndBeautifyPillar4',
      optional: false
    },
    {
      step: 9,
      id: 'PILLAR_5',
      label: '🏆 Pillar_5_Experience_Legacy',
      fnName: 'auditAndBeautifyPillar5',
      optional: false
    },
    {
      step: 10,
      id: 'PILLAR_6',
      label: '🔮 Pillar_6_Esoteric_Self',
      fnName: 'auditAndBeautifyPillar6',
      optional: false
    }
  ]
};

function runHubAndPillars0To6Master() {
  const runId = 'RUN_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd_HHmmss');
  const startedAt = new Date();
  const entries = [];
  const errors = [];

  logMasterInfo_(runId, 'Starting sequential master upgrade across Hub, Master Bus, Rubric Governor & Pillars 0–6...');

  for (let i = 0; i < MASTER_RUNNER_CFG.SEQUENCE.length; i++) {
    const item = MASTER_RUNNER_CFG.SEQUENCE[i];
    const stepStart = new Date();
    const fn = globalThis[item.fnName];

    if (typeof fn !== 'function') {
      const elapsed = new Date().getTime() - stepStart.getTime();
      const status = item.optional ? 'SKIPPED_OPTIONAL_HOOK' : 'MISSING_FUNCTION';
      const note = item.optional
        ? 'Optional hook "' + item.fnName + '" not yet defined; skipped safely.'
        : 'Missing function "' + item.fnName + '" in script project scope.';
      const record = buildMasterStepRecord_(runId, item, status, elapsed, item.optional ? note : null, item.optional ? '' : note, '');
      entries.push(record);
      if (!item.optional) {
        errors.push(record);
        logMasterError_(runId, item.label, note, '');
      } else {
        logMasterInfo_(runId, '[' + item.label + '] ' + note);
      }
      continue;
    }

    try {
      const output = fn();
      const elapsed = new Date().getTime() - stepStart.getTime();
      const summaryText = summarizeMasterStepOutput_(output);
      const record = buildMasterStepRecord_(runId, item, 'SUCCESS', elapsed, summaryText, '', '');
      entries.push(record);
      logMasterInfo_(runId, '[' + item.label + '] SUCCESS (' + elapsed + ' ms) — ' + summaryText);
    } catch (err) {
      const elapsed = new Date().getTime() - stepStart.getTime();
      const msg = (err && err.message) ? String(err.message) : String(err);
      const stack = (err && err.stack) ? String(err.stack) : '';
      const record = buildMasterStepRecord_(runId, item, 'ERROR', elapsed, null, msg, stack);
      entries.push(record);
      errors.push(record);
      logMasterError_(runId, item.label, msg, stack);
    }

    if (i < MASTER_RUNNER_CFG.SEQUENCE.length - 1 && MASTER_RUNNER_CFG.INTER_STEP_PAUSE_MS > 0) {
      Utilities.sleep(MASTER_RUNNER_CFG.INTER_STEP_PAUSE_MS);
    }
  }

  let spineSyncResult = null;
  if (MASTER_RUNNER_CFG.RUN_VOLTRON_SPINE_SYNC_AFTER && typeof globalThis.syncVoltronSpine === 'function') {
    const spineItem = { step: 11, id: 'VOLTRON_SPINE', label: '⚡ Voltron Spine Sync', fnName: 'syncVoltronSpine', optional: false };
    const spineStart = new Date();
    try {
      spineSyncResult = globalThis.syncVoltronSpine();
      const spineElapsed = new Date().getTime() - spineStart.getTime();
      const summaryText = summarizeMasterStepOutput_(spineSyncResult);
      entries.push(buildMasterStepRecord_(runId, spineItem, 'SUCCESS', spineElapsed, summaryText, '', ''));
      logMasterInfo_(runId, '[Voltron Spine Sync] SUCCESS (' + spineElapsed + ' ms)');
    } catch (spineErr) {
      const spineElapsed = new Date().getTime() - spineStart.getTime();
      const sMsg = (spineErr && spineErr.message) ? String(spineErr.message) : String(spineErr);
      const sStack = (spineErr && spineErr.stack) ? String(spineErr.stack) : '';
      const errRec = buildMasterStepRecord_(runId, spineItem, 'ERROR', spineElapsed, null, sMsg, sStack);
      entries.push(errRec);
      errors.push(errRec);
      logMasterError_(runId, 'Voltron Spine Sync', sMsg, sStack);
      spineSyncResult = { status: 'ERROR', error: sMsg };
    }
  }

  const totalElapsedMs = new Date().getTime() - startedAt.getTime();
  const successCount = entries.filter(function (e) { return e.status === 'SUCCESS'; }).length;

  const finalReport = {
    runId: runId,
    status: errors.length === 0 ? 'MASTER_SEQUENCE_COMPLETE' : 'MASTER_SEQUENCE_COMPLETED_WITH_ERRORS',
    startedAtUtc: Utilities.formatDate(startedAt, 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    totalDurationMs: totalElapsedMs,
    succeeded: successCount,
    failed: errors.length,
    totalTargets: entries.length,
    spineSync: spineSyncResult,
    steps: entries
  };

  persistMasterRunDiagnostics_(finalReport, errors);
  Logger.log(JSON.stringify(finalReport, null, 2));
  return finalReport;
}

function runPillars0To6OnlyMaster() {
  const originalSeq = MASTER_RUNNER_CFG.SEQUENCE;
  try {
    MASTER_RUNNER_CFG.SEQUENCE = originalSeq.filter(function (s) {
      return ['FEED_HUB', 'MASTER_BUS', 'RUBRIC_GOVERNOR'].indexOf(s.id) === -1;
    });
    return runHubAndPillars0To6Master();
  } finally {
    MASTER_RUNNER_CFG.SEQUENCE = originalSeq;
  }
}

function buildMasterStepRecord_(runId, item, status, durationMs, summary, errorMessage, stackTrace) {
  return {
    runId: runId,
    step: item.step,
    targetId: item.id,
    targetLabel: item.label,
    fnName: item.fnName,
    status: status,
    durationMs: durationMs,
    summary: summary || '',
    errorMessage: errorMessage || '',
    stackTrace: stackTrace || '',
    loggedAtUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss')
  };
}

function summarizeMasterStepOutput_(output) {
  if (!output) return 'Completed (no return payload)';
  if (typeof output === 'string') return output;
  const parts = [];
  if (output.status) parts.push('status=' + output.status);
  if (Array.isArray(output.changesApplied)) parts.push('changes=' + output.changesApplied.length);
  if (Array.isArray(output.repairsApplied)) parts.push('repairs=' + output.repairsApplied.length);
  if (Array.isArray(output.tabsStyled)) parts.push('tabs=' + output.tabsStyled.length);
  if (Array.isArray(output.tabsBeautified)) parts.push('tabs=' + output.tabsBeautified.length);
  return parts.length > 0 ? parts.join(' | ') : JSON.stringify(output).slice(0, 240);
}

function persistMasterRunDiagnostics_(report, errors) {
  try {
    const props = PropertiesService.getScriptProperties();
    props.setProperty('LAST_MASTER_RUN_JSON', JSON.stringify(report).slice(0, 8000));
    props.setProperty('LAST_MASTER_RUN_ERRORS', JSON.stringify(errors).slice(0, 8000));
  } catch (propErr) {
    console.warn('Could not persist ScriptProperties run log: ' + propErr);
  }

  if (!MASTER_RUNNER_CFG.WRITE_RUN_LOG_SHEET) return;

  try {
    const hub = resolveMasterHubSpreadsheet_();
    if (!hub) return;

    let logSheet = hub.getSheetByName(MASTER_RUNNER_CFG.RUN_LOG_TAB);
    if (!logSheet) {
      logSheet = hub.insertSheet(MASTER_RUNNER_CFG.RUN_LOG_TAB);
      logSheet.getRange(1, 1, 1, 10).setValues([[
        'Run_ID',
        'Logged_At_UTC',
        'Step',
        'Target_Label',
        'Function_Name',
        'Status',
        'Duration_Ms',
        'Summary',
        'Error_Message',
        'Stack_Trace'
      ]]).setFontFamily('Inter').setFontWeight('bold').setBackground('#16213E').setFontColor('#FFFFFF');
      logSheet.setFrozenRows(1);

      const statusRange = logSheet.getRange('F2:F200');
      logSheet.setConditionalFormatRules([
        SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('SUCCESS').setBackground('#DCFCE7').setFontColor('#166534').setBold(true).setRanges([statusRange]).build(),
        SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('SKIPPED_OPTIONAL_HOOK').setBackground('#FEF3C7').setFontColor('#92400E').setBold(true).setRanges([statusRange]).build(),
        SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('MISSING_FUNCTION').setBackground('#FEF3C7').setFontColor('#92400E').setBold(true).setRanges([statusRange]).build(),
        SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ERROR').setBackground('#FEE2E2').setFontColor('#991B1B').setBold(true).setRanges([statusRange]).build()
      ]);
    }

    const rows = report.steps.map(function (st) {
      return [
        st.runId,
        st.loggedAtUtc,
        st.step,
        st.targetLabel,
        st.fnName,
        st.status,
        st.durationMs,
        st.summary,
        st.errorMessage,
        st.stackTrace
      ];
    });

    if (rows.length > 0) {
      const startRow = Math.max(2, logSheet.getLastRow() + 1);
      const writeRange = logSheet.getRange(startRow, 1, rows.length, 10);
      writeRange.setValues(rows)
        .setFontFamily('Inter')
        .setFontSize(10)
        .setVerticalAlignment('middle')
        .setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
      const bgs = [];
      for (let r = 0; r < rows.length; r++) {
        bgs.push(new Array(10).fill(((startRow + r) % 2 === 0) ? '#FFFFFF' : '#F8FAFC'));
      }
      writeRange.setBackgrounds(bgs);
      for (let c = 1; c <= 10; c++) logSheet.autoResizeColumn(c);
    }
  } catch (sheetErr) {
    console.warn('Could not write run log tab in LifeOS_feed_hub: ' + sheetErr);
  }
}

function resolveMasterHubSpreadsheet_() {
  const propId = PropertiesService.getScriptProperties().getProperty(MASTER_RUNNER_CFG.HUB_PROP_ID) || MASTER_RUNNER_CFG.HUB_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + MASTER_RUNNER_CFG.HUB_TITLE.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  return null;
}

function logMasterInfo_(runId, msg) {
  const line = '[' + runId + '] ' + msg;
  Logger.log(line);
  console.log(line);
}

function logMasterError_(runId, label, msg, stack) {
  const line = '[' + runId + '] [ERROR] ' + label + ': ' + msg + (stack ? '\n' + stack : '');
  Logger.log(line);
  console.error(line);
}
