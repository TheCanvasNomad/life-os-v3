/**
 * ============================================================================
 * LIFE OS v3.0 — GUARDRAIL & SIGNAL STATE-CHANGE AUDITOR
 * Module: src/bricks_sync/calendar_audit/signal_auditor.gs
 * ============================================================================
 * Monitors:
 *   A. LifeOS_Master_Bus!SYMBIOSIS_BUS (dynamically locates Row 3 header `Rule_ID`)
 *   B. LifeOS_feed_hub!SIGNAL_BUS (reads local HUB_SIGNAL_RELAY first to avoid
 *      unnecessary cross-spreadsheet openById calls; falls back to Hub if needed)
 *
 * Strictly uses Column E (`Raw_Value`) for signal summaries and ignores formula
 * errors (`#REF!`, `#N/A`, etc.) or `AWAITING` / `UNLOGGED` placeholders.
 * ============================================================================
 */

/**
 * Reads the live Hub Signal table from local HUB_SIGNAL_RELAY (preferred) or
 * directly from LifeOS_feed_hub!SIGNAL_BUS as fallback.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @return {{rows: Array<Array<*>>, headerRow: number, headers: Array<string>, hubId: string}}
 */
function readHubSignalsTable_(ssMaster) {
  const hubId = lookupHubSpreadsheetId_(ssMaster);

  // Preferred: read unified HUB_SIGNAL_RELAY right inside LifeOS_Master_Bus
  const relaySheet = ssMaster.getSheetByName(AUDIT_CONFIG.HUB_RELAY_SHEET_NAME);
  if (relaySheet && relaySheet.getLastRow() >= 5) {
    const relayRows = relaySheet.getDataRange().getValues();
    const found = findHeaderRow_(relayRows, 'Signal_Key');
    if (found.rowIndex >= 0 && relayRows.length > found.rowIndex + 1) {
      return { rows: relayRows, headerRow: found.rowIndex, headers: found.headers, hubId: hubId };
    }
  }

  // Fallback: open LifeOS_feed_hub!SIGNAL_BUS directly
  if (hubId) {
    try {
      const hubWb = SpreadsheetApp.openById(hubId);
      const sigSheet = hubWb.getSheetByName(AUDIT_CONFIG.SIGNAL_BUS_SHEET_NAME);
      if (sigSheet && sigSheet.getLastRow() >= 2) {
        const sigRows = sigSheet.getDataRange().getValues();
        const found = findHeaderRow_(sigRows, 'Signal_Key');
        if (found.rowIndex >= 0) {
          return { rows: sigRows, headerRow: found.rowIndex, headers: found.headers, hubId: hubId };
        }
      }
    } catch (e) {
      Logger.log('Hub SIGNAL_BUS fallback skipped: ' + e.message);
    }
  }

  return { rows: [], headerRow: -1, headers: [], hubId: hubId };
}

/**
 * Returns a map of Signal_Key -> Raw_Value (Column E, NOT Column B Source_Brick).
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ssMaster
 * @return {Object<string, string>}
 */
function readHubSignalMap_(ssMaster) {
  const map = {};
  const table = readHubSignalsTable_(ssMaster);
  if (table.headerRow === -1) return map;

  const idxSig = table.headers.indexOf('Signal_Key');
  const idxRaw = table.headers.indexOf('Raw_Value');
  if (idxSig === -1 || idxRaw === -1) return map;

  for (let r = table.headerRow + 1; r < table.rows.length; r++) {
    const k = String(table.rows[r][idxSig] || '').trim();
    const rawVal = String(table.rows[r][idxRaw] || '').trim();
    if (k && rawVal && !/^#/.test(rawVal) && !/AWAITING|UNLOGGED/i.test(rawVal)) {
      map[k] = rawVal;
    }
  }
  return map;
}

/**
 * Detects state-tag flips across SYMBIOSIS_BUS & SIGNAL_BUS and logs them to
 * the "Life OS" calendar.
 *
 * @param {boolean} seedOnly If true, seeds current state cursors without emitting events.
 * @return {number} Number of Calendar events created.
 */
function syncSystemChangesToCalendar_(seedOnly) {
  const props = PropertiesService.getScriptProperties();
  const ssMaster = SpreadsheetApp.getActiveSpreadsheet();
  const cal = seedOnly ? null : getLifeOSCalendar_();
  const hubTable = readHubSignalsTable_(ssMaster);
  const hubSignals = seedOnly ? {} : readHubSignalMap_(ssMaster);
  const now = new Date();
  const dateStamp = Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd-HH');
  let changeCount = 0;

  // A. Monitor LifeOS_Master_Bus!SYMBIOSIS_BUS guardrails (header dynamically located at Row 3)
  const symSheet = ssMaster.getSheetByName(AUDIT_CONFIG.SYMBIOSIS_SHEET_NAME);
  if (symSheet && symSheet.getLastRow() >= 4) {
    const rows = symSheet.getDataRange().getValues();
    const found = findHeaderRow_(rows, 'Rule_ID');
    if (found.rowIndex >= 0) {
      const hdr = found.headers;
      const idxRule = hdr.indexOf('Rule_ID');
      const idxName = hdr.indexOf('Guardrail_Name');
      const idxVal = hdr.indexOf('Live_Value');
      const idxBadge = hdr.indexOf('State_Badge');
      const idxAction = hdr.indexOf('Target_Action / Protocol');

      for (let r = found.rowIndex + 1; r < rows.length; r++) {
        const ruleId = idxRule >= 0 ? String(rows[r][idxRule] || '').trim() : '';
        if (!ruleId || !/^SYM_/i.test(ruleId)) continue;

        const badge = idxBadge >= 0 ? String(rows[r][idxBadge] || '').trim() : '';
        const val = idxVal >= 0 ? String(rows[r][idxVal] || '').trim() : '';
        const name = idxName >= 0 ? String(rows[r][idxName] || '').trim() : '';
        const action = idxAction >= 0 ? String(rows[r][idxAction] || '').trim() : '';

        if (!badge || /^#/.test(badge) || /AWAITING/i.test(badge)) continue;

        const key = 'SYM_STATE::' + ruleId;
        const prev = props.getProperty(key);

        if (seedOnly || prev === null) {
          props.setProperty(key, badge);
          continue;
        }

        if (badge !== prev) {
          if (changeCount < AUDIT_CONFIG.MAX_EVENTS_PER_RUN) {
            const end = new Date(now.getTime() + AUDIT_CONFIG.EVENT_DURATION_MINUTES * 60000);
            const dedupKey = 'SYM:' + ruleId + ':' + prev + '->' + badge + ':' + dateStamp;
            const created = createRichLifeOSEvent_(cal, {
              dedupKey: dedupKey,
              title: 'Guardrail Shift: ' + name + ' (' + prev + ' → ' + badge + ')',
              startTime: now,
              endTime: end,
              location: resolveSubmissionLocation_([], [], hubSignals, props, false),
              description: [
                '📋 SUMMARY',
                'Symbiosis Guardrail ' + ruleId + ' (' + name + ') shifted from ' + prev + ' to ' + badge + ' (Live Value: ' + val + ').',
                '',
                '🔗 SPREADSHEET LINK',
                'https://docs.google.com/spreadsheets/d/' + ssMaster.getId() + '/edit#gid=' + symSheet.getSheetId(),
                '',
                '⚡ PRESCRIBED PROTOCOL',
                action || 'Review SYMBIOSIS_BUS in LifeOS_Master_Bus.'
              ].join('\n'),
              spreadsheetId: ssMaster.getId(),
              spreadsheetTitle: ssMaster.getName(),
              colorId: '6' // Tangerine
            }, props);
            if (created) changeCount++;
          }
          props.setProperty(key, badge);
        }
      }
    }
  }

  // B. Monitor Hub SIGNAL_BUS state flips (via local HUB_SIGNAL_RELAY or Hub fallback)
  if (hubTable.headerRow >= 0) {
    const hdr = hubTable.headers;
    const idxSig = hdr.indexOf('Signal_Key');
    const idxBrick = hdr.indexOf('Source_Brick');
    const idxScore = hdr.indexOf('Normalized_Score_0_100');
    const idxState = hdr.indexOf('State_Tag');

    if (idxSig >= 0 && idxState >= 0) {
      for (let r = hubTable.headerRow + 1; r < hubTable.rows.length; r++) {
        const sigKey = String(hubTable.rows[r][idxSig] || '').trim();
        const stateTag = String(hubTable.rows[r][idxState] || '').trim();
        if (!sigKey || !stateTag || /^#/.test(stateTag) || /AWAITING|UNLOGGED/i.test(stateTag)) continue;

        const propKey = 'SIG_STATE::' + sigKey;
        const prevState = props.getProperty(propKey);

        if (seedOnly || prevState === null) {
          props.setProperty(propKey, stateTag);
          continue;
        }

        if (stateTag !== prevState) {
          if (changeCount < AUDIT_CONFIG.MAX_EVENTS_PER_RUN) {
            const end = new Date(now.getTime() + AUDIT_CONFIG.EVENT_DURATION_MINUTES * 60000);
            const brick = idxBrick >= 0 ? String(hubTable.rows[r][idxBrick] || '').trim() : '';
            const score = idxScore >= 0 ? String(hubTable.rows[r][idxScore] || '').trim() : '';
            const targetId = hubTable.hubId || ssMaster.getId();
            const dedupKey = 'SIG:' + sigKey + ':' + prevState + '->' + stateTag + ':' + dateStamp;

            const created = createRichLifeOSEvent_(cal, {
              dedupKey: dedupKey,
              title: 'Signal State Change: ' + sigKey + ' (' + prevState + ' → ' + stateTag + ')',
              startTime: now,
              endTime: end,
              location: resolveSubmissionLocation_([], [], hubSignals, props, false),
              description: [
                '📋 SUMMARY',
                sigKey + ' from ' + brick + ' transitioned from ' + prevState + ' to ' + stateTag + ' (Score: ' + score + '/100).',
                '',
                '🔗 SPREADSHEET LINK',
                'https://docs.google.com/spreadsheets/d/' + targetId + '/edit'
              ].join('\n'),
              spreadsheetId: targetId,
              spreadsheetTitle: 'LifeOS_feed_hub',
              colorId: '11' // Tomato
            }, props);
            if (created) changeCount++;
          }
          props.setProperty(propKey, stateTag);
        }
      }
    }
  }

  return changeCount;
}
