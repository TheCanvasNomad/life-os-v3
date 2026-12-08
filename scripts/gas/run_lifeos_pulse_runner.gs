/**
 * ============================================================================
 * LIFE OS v3.0 — MASTER PULSE RUNNER: DAILY INTAKE, BIO_CORE, PILLAR 1 & YT
 * File: scripts/gas/run_lifeos_pulse_runner.gs
 * Hub Target: LifeOS_feed_hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * ============================================================================
 * Hardened & Law-7/Law-8-Compliant Edition:
 *   - Registry-bound canonical Spreadsheet IDs for Hub + all 4 pulse bricks
 *     (eliminating Drive emoji-prefix lookup failures).
 *   - Header-aware SIGNALS_OUT extractor supporting 5-col (Daily_Intake_Brick),
 *     7-col (YouTube_Analytics_Engine 📤 SIGNALS_OUT), and 9/10-col schemas
 *     (BIO_CORE, 💚 Pillar_1_Health) without column shifting.
 *   - Preserves 100% of live IMPORTRANGE formula cells in SIGNAL_BUS while
 *     refreshing static snapshot rows (e.g., YT_PORTFOLIO_* R319:R329) and
 *     updating MODULE_REGISTRY!Last_Synced cleanly.
 *   - Appends structured rows cleanly aligned to the 10-column
 *     ⚙️ ANTIGRAVITY_RUN_LOG schema (Run_ID, Logged_At_UTC, Step, Target_Label,
 *     Function_Name, Status, Duration_Ms, Summary, Error_Message, Stack_Trace).
 * ============================================================================
 */

const PULSE_RUNNER_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  RUN_LOG_TAB: '⚙️ ANTIGRAVITY_RUN_LOG',
  WRITE_RUN_LOG: true,
  SOURCES: [
    {
      id: 'DAILY_INTAKE',
      label: '🧭 Daily_Intake_Brick',
      spreadsheetId: '16ohf5mBA9xrRsyv5sOYqY1s7gaOSpSOzK1rE1Gw6BNI',
      propKey: 'DAILY_INTAKE_BRICK_ID',
      registryName: 'Daily_Intake_Brick'
    },
    {
      id: 'BIO_CORE',
      label: '🩺 BIO_CORE',
      spreadsheetId: '1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA',
      propKey: 'BIO_CORE_BRICK_ID',
      registryName: 'BIO_CORE'
    },
    {
      id: 'PILLAR_1_HEALTH',
      label: '💚 Pillar_1_Health',
      spreadsheetId: '1dzuXlVWO5VRtla0p0ZuziZAvpm2ZySslPLZOhWDQGSI',
      propKey: 'PILLAR_1_ID',
      registryName: 'Pillar_1_Health'
    },
    {
      id: 'YOUTUBE_ENGINE',
      label: 'YouTube_Analytics_Engine',
      spreadsheetId: '1ito0xPxorta8QmlYsTFPwtR1xNjtbTlWZzeEDOBxMpU',
      propKey: 'YOUTUBE_ENGINE_ID',
      registryName: 'YouTube_Analytics_Engine'
    }
  ]
};

function runLifeOSPulseRunner() {
  const pulseId = 'PULSE_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd_HHmmss');
  const startedAt = new Date();
  const nowStr = Utilities.formatDate(startedAt, 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const sourceReports = [];
  const errors = [];
  let totalSignalsUpdated = 0;

  let hubSs = null;
  let busSheet = null;
  let regSheet = null;

  try {
    hubSs = openPulseSpreadsheet_(PULSE_RUNNER_CFG.HUB_TITLE, PULSE_RUNNER_CFG.HUB_PROP_KEY, PULSE_RUNNER_CFG.HUB_ID);
    busSheet = hubSs.getSheetByName('SIGNAL_BUS');
    regSheet = hubSs.getSheetByName('MODULE_REGISTRY');
    if (!busSheet) {
      throw new Error('Tab "SIGNAL_BUS" not found in ' + hubSs.getName());
    }
  } catch (hubErr) {
    const hMsg = (hubErr && hubErr.message) ? String(hubErr.message) : String(hubErr);
    const hStack = (hubErr && hubErr.stack) ? String(hubErr.stack) : '';
    logPulseError_(pulseId, 'LifeOS_feed_hub', hMsg, hStack);
    return {
      pulseId: pulseId,
      status: 'PULSE_ABORTED_HUB_UNAVAILABLE',
      error: hMsg,
      timestampUtc: nowStr
    };
  }

  const busLastRow = busSheet.getLastRow();
  const busRowMap = {};
  if (busLastRow >= 2) {
    const busKeys = busSheet.getRange(2, 1, busLastRow - 1, 1).getValues().map(function (r) {
      return String(r[0] || '').trim();
    });
    for (let r = 0; r < busKeys.length; r++) {
      const k = busKeys[r];
      if (k && !busRowMap[k]) {
        busRowMap[k] = r + 2;
      }
    }
  }

  for (let i = 0; i < PULSE_RUNNER_CFG.SOURCES.length; i++) {
    const srcCfg = PULSE_RUNNER_CFG.SOURCES[i];
    const stepStart = new Date();

    try {
      const srcSs = openPulseSpreadsheet_(srcCfg.label, srcCfg.propKey, srcCfg.spreadsheetId);
      const extracted = extractOutSignalsFromBrick_(srcSs);

      if (!extracted || extracted.length === 0) {
        throw new Error('No SIGNALS_OUT rows found in ' + srcSs.getName());
      }

      let updatedCount = 0;
      let skippedFormulaCount = 0;
      const signalErrors = [];

      for (let s = 0; s < extracted.length; s++) {
        const sig = extracted[s];
        try {
          const targetRow = busRowMap[sig.key];
          if (!targetRow) continue;

          const fRaw = String(busSheet.getRange(targetRow, 5).getFormula() || '').trim();
          const fNorm = String(busSheet.getRange(targetRow, 6).getFormula() || '').trim();
          const fState = String(busSheet.getRange(targetRow, 7).getFormula() || '').trim();
          const fTs = String(busSheet.getRange(targetRow, 8).getFormula() || '').trim();

          if (!fRaw && sig.rawValue !== '' && sig.rawValue !== null && sig.rawValue !== undefined) {
            busSheet.getRange(targetRow, 5).setValue(sig.rawValue);
          } else if (fRaw) {
            skippedFormulaCount++;
          }

          if (!fNorm && sig.normScore !== '' && sig.normScore !== null && sig.normScore !== undefined) {
            busSheet.getRange(targetRow, 6).setValue(sig.normScore);
          }

          if (!fState && sig.stateTag !== '' && sig.stateTag !== null && sig.stateTag !== undefined) {
            busSheet.getRange(targetRow, 7).setValue(sig.stateTag);
          }

          if (!fTs) {
            busSheet.getRange(targetRow, 8).setValue(nowStr).setNumberFormat('yyyy-mm-dd hh:mm:ss');
          }

          updatedCount++;
        } catch (rowErr) {
          signalErrors.push({
            signalKey: sig.key,
            error: (rowErr && rowErr.message) ? String(rowErr.message) : String(rowErr)
          });
        }
      }

      if (regSheet) {
        updateRegistryLastSynced_(regSheet, srcCfg.registryName, nowStr);
      }

      totalSignalsUpdated += updatedCount;
      const elapsed = new Date().getTime() - stepStart.getTime();
      const srcReport = {
        stepCode: 'PULSE_' + (i + 1),
        source: srcCfg.registryName,
        status: signalErrors.length === 0 ? 'SUCCESS' : 'PARTIAL_ERROR',
        durationMs: elapsed,
        signalsRead: extracted.length,
        hubRowsRefreshed: updatedCount,
        formulaCellsPreserved: skippedFormulaCount,
        staticCellsUpdated: Math.max(0, updatedCount - skippedFormulaCount),
        signalErrors: signalErrors
      };
      sourceReports.push(srcReport);

      if (signalErrors.length > 0) {
        errors.push(srcReport);
        logPulseError_(pulseId, srcCfg.registryName, JSON.stringify(signalErrors), '');
      } else {
        logPulseInfo_(pulseId, '[' + srcCfg.registryName + '] SUCCESS (' + elapsed + ' ms) — matched ' + updatedCount + ' signal(s), preserved ' + skippedFormulaCount + ' formula(s)');
      }
    } catch (srcErr) {
      const elapsed = new Date().getTime() - stepStart.getTime();
      const msg = (srcErr && srcErr.message) ? String(srcErr.message) : String(srcErr);
      const stack = (srcErr && srcErr.stack) ? String(srcErr.stack) : '';
      const errRecord = {
        stepCode: 'PULSE_' + (i + 1),
        source: srcCfg.registryName,
        status: 'ERROR',
        durationMs: elapsed,
        signalsRead: 0,
        hubRowsRefreshed: 0,
        formulaCellsPreserved: 0,
        staticCellsUpdated: 0,
        errorMessage: msg,
        stackTrace: stack
      };
      sourceReports.push(errRecord);
      errors.push(errRecord);
      logPulseError_(pulseId, srcCfg.registryName, msg, stack);
    }
  }

  SpreadsheetApp.flush();

  const totalElapsedMs = new Date().getTime() - startedAt.getTime();
  const finalReport = {
    pulseId: pulseId,
    status: errors.length === 0 ? 'PULSE_COMPLETE' : 'PULSE_COMPLETED_WITH_ERRORS',
    timestampUtc: nowStr,
    totalDurationMs: totalElapsedMs,
    totalSignalsRefreshed: totalSignalsUpdated,
    sourcesSucceeded: sourceReports.filter(function (r) { return r.status === 'SUCCESS'; }).length,
    sourcesWithIssues: errors.length,
    sources: sourceReports
  };

  persistPulseDiagnostics_(hubSs, finalReport, errors);
  Logger.log(JSON.stringify(finalReport, null, 2));
  return finalReport;
}

/**
 * Header-aware SIGNALS_OUT extractor supporting 5-col, 7-col & 9/10-col schemas.
 */
function extractOutSignalsFromBrick_(ss) {
  const candidates = ['SIGNALS_OUT', '📤 SIGNALS_OUT', 'LIFEOS_SIGNAL_OUT'];
  let outSheet = null;

  for (let i = 0; i < candidates.length; i++) {
    const sh = ss.getSheetByName(candidates[i]);
    if (sh) {
      outSheet = sh;
      break;
    }
  }

  if (!outSheet) {
    const allSheets = ss.getSheets();
    for (let j = 0; j < allSheets.length; j++) {
      if (allSheets[j].getName().indexOf('SIGNALS_OUT') !== -1) {
        outSheet = allSheets[j];
        break;
      }
    }
  }

  if (!outSheet) return [];

  const lr = outSheet.getLastRow();
  const lc = outSheet.getLastColumn();
  if (lr < 2 || lc < 4) return [];

  const width = Math.min(lc, 10);
  const headers = outSheet.getRange(1, 1, 1, width).getValues()[0].map(function (h) {
    return String(h || '').trim().toLowerCase();
  });

  function findCol_(names, fallbackIdx) {
    for (let i = 0; i < names.length; i++) {
      const idx = headers.indexOf(names[i]);
      if (idx !== -1) return idx;
    }
    return fallbackIdx;
  }

  const cRaw = findCol_(['raw_value', 'raw_summary', 'value'], 4);
  const cNorm = findCol_(['normalized_score_0_100', 'normalized_0_100'], 5);
  const cState = findCol_(['state_tag', 'status_tag'], 6);

  const rows = outSheet.getRange(2, 1, lr - 1, width).getValues();
  const displayRows = outSheet.getRange(2, 1, lr - 1, width).getDisplayValues();
  const list = [];

  for (let r = 0; r < rows.length; r++) {
    const key = String(rows[r][0] || '').trim();
    if (!key || key === 'Metric_Key' || key.indexOf('RPG ') === 0) continue;

    const rawVal = (cRaw < width && rows[r][cRaw] !== '') ? rows[r][cRaw] : (cRaw < width ? displayRows[r][cRaw] : '');
    const normVal = (cNorm < width && rows[r][cNorm] !== '') ? rows[r][cNorm] : (cNorm < width ? displayRows[r][cNorm] : '');
    const stateVal = (cState < width && rows[r][cState] !== '') ? rows[r][cState] : (cState < width ? displayRows[r][cState] : '');

    list.push({
      key: key,
      rawValue: rawVal,
      normScore: normVal,
      stateTag: stateVal
    });
  }

  return list;
}

function updateRegistryLastSynced_(regSheet, registryName, nowStr) {
  const lr = regSheet.getLastRow();
  const lc = regSheet.getLastColumn();
  if (lr < 2 || lc < 9) return;

  const headers = regSheet.getRange(1, 1, 1, lc).getValues()[0].map(function (h) {
    return String(h || '').trim();
  });
  const syncColIdx = headers.indexOf('Last_Synced') + 1;
  if (syncColIdx <= 0) return;

  const names = regSheet.getRange(2, 1, lr - 1, 1).getValues().map(function (r) {
    return String(r[0] || '').trim();
  });
  for (let r = 0; r < names.length; r++) {
    if (names[r] === registryName) {
      regSheet.getRange(r + 2, syncColIdx).setValue(nowStr + ' UTC');
      break;
    }
  }
}

function openPulseSpreadsheet_(title, propKey, fallbackId) {
  const id = (propKey && PropertiesService.getScriptProperties().getProperty(propKey)) || fallbackId;
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + title.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) {
    return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName() === title) {
    return active;
  }
  throw new Error('Could not locate spreadsheet in Google Drive: ' + title);
}

function persistPulseDiagnostics_(hubSs, report, errors) {
  try {
    const props = PropertiesService.getScriptProperties();
    props.setProperty('LAST_PULSE_RUN_JSON', JSON.stringify(report).slice(0, 8000));
    props.setProperty('LAST_PULSE_RUN_ERRORS', JSON.stringify(errors).slice(0, 8000));
  } catch (pErr) {
    console.warn('Could not write pulse diagnostics to ScriptProperties: ' + pErr);
  }

  if (!PULSE_RUNNER_CFG.WRITE_RUN_LOG || !hubSs) return;

  try {
    let logSheet = hubSs.getSheetByName(PULSE_RUNNER_CFG.RUN_LOG_TAB);
    if (!logSheet) {
      logSheet = hubSs.insertSheet(PULSE_RUNNER_CFG.RUN_LOG_TAB);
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
    }

    // Align cleanly to the canonical 10-column ⚙️ ANTIGRAVITY_RUN_LOG schema
    const rows = report.sources.map(function (s) {
      const summary = 'status=PULSE_SYNCED | signalsRead=' + (s.signalsRead || 0)
        + ' | busRowsMatched=' + (s.hubRowsRefreshed || 0)
        + ' | formulasPreserved=' + (s.formulaCellsPreserved || 0)
        + ' | staticUpdated=' + (s.staticCellsUpdated || 0);
      return [
        report.pulseId,
        report.timestampUtc,
        s.stepCode || 'PULSE',
        s.source,
        'runLifeOSPulseRunner',
        s.status,
        s.durationMs || 0,
        summary,
        s.errorMessage || (s.signalErrors && s.signalErrors.length ? JSON.stringify(s.signalErrors) : ''),
        s.stackTrace || ''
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
  } catch (lErr) {
    console.warn('Could not append pulse log row: ' + lErr);
  }
}

function logPulseInfo_(pulseId, msg) {
  const line = '[' + pulseId + '] ' + msg;
  Logger.log(line);
  console.log(line);
}

function logPulseError_(pulseId, source, msg, stack) {
  const line = '[' + pulseId + '] [ERROR] ' + source + ': ' + msg + (stack ? '\n' + stack : '');
  Logger.log(line);
  console.error(line);
}
