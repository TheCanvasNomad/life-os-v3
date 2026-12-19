/**
 * ============================================================================
 * LIFE OS v3.7.7 — ENNEAGRAM_TRITYPE_ENGINE: ENN_Q02 ROUTING & HUB SYNC
 * File: sync_enneagram_q02_routing.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: Enneagram_Tritype_Engine
 *   - Hub:   LifeOS :: Core :: Feed_Hub
 * ============================================================================
 * Hardened Routing & Law 1 / Law 8 Compliance:
 *   1. Updates ENN_Q02 on `QUESTION_SIGNAL_MAP` with multi-pillar routing:
 *      Primary P1 (Dynamic_Stress_Brick / BIO_CORE), Secondary P4
 *      (RUBRIC_GENERATOR), Guardrail P0 (PSYCH_OS), Role `TRIGGER_MODIFIER`.
 *   2. Uses blank-safe `NOT(ISNUMBER(...))` formulas (avoiding `ISBLANK()`
 *      false negatives on formula cells) for `Raw_Latest`, `Score_0_100`,
 *      and `Flag_State` (`ORDER_FRICTION_GUARD` >=75, `LOW_ORDER_ANCHOR` <=25,
 *      `WATCH` 26–74, `NO_RESPONSE` when blank).
 *   3. Keeps KPI counts `C3:E3` threshold-driven on `H6:H55` (`>=75`, `<=25`,
 *      `26–74`) so custom question flag tags always roll up accurately.
 *   4. Keeps `📤 SIGNALS_OUT` row for `ENN_Q02` 100% live formula-driven
 *      with `=NOW()` (Law 8) — never overwriting live formulas with static
 *      values or disturbing `R1:R11`.
 *   5. Throttles `Feed_Hub!SIGNAL_BUS` export when `ENN_Q02` is in `WATCH`
 *      (`26–74`). When triggered (`>=75` or `<=25`), wires a live Law 1
 *      `IMPORTRANGE` row on `Feed_Hub!SIGNAL_BUS`.
 * ============================================================================
 */

const ENN_Q02_CFG = {
  SCHEMA_VERSION: '3.7.7',
  TTL_HOURS: 4320,
  HIGH_THRESHOLD: 75,
  LOW_THRESHOLD: 25,
  ENN_HINTS: [
    'LifeOS :: Brick :: Enneagram_Tritype_Engine',
    'LifeOS : Brick : Enneagram_Tritype_Engine',
    'Enneagram_Tritype_Engine'
  ],
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS : Core : Feed_Hub',
    'LifeOS_feed_hub'
  ],
  PROP_KEYS: {
    ENN: 'ENNEAGRAM_TRITYPE_ENGINE_ID',
    HUB: 'LIFEOS_FEED_HUB_ID'
  },
  TABS: {
    FORM: 'Form Responses 1',
    MAP: 'QUESTION_SIGNAL_MAP',
    OUT: '📤 SIGNALS_OUT'
  }
};

function syncEnneagramQ02Routing() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    throw new Error('ENN_Q02 sync skipped: another execution holds the script lock.');
  }

  try {
    const ennSs = resolveEnnQ02Workbook_(
      ENN_Q02_CFG.PROP_KEYS.ENN,
      ENN_Q02_CFG.ENN_HINTS,
      'LifeOS :: Brick :: Enneagram_Tritype_Engine'
    );
    const hubSs = tryResolveEnnQ02Workbook_(ENN_Q02_CFG.PROP_KEYS.HUB, ENN_Q02_CFG.HUB_HINTS);
    const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

    const mapSh = ennSs.getSheetByName(ENN_Q02_CFG.TABS.MAP);
    if (!mapSh || mapSh.getLastRow() < 7) {
      throw new Error('QUESTION_SIGNAL_MAP is missing or incomplete; run upgradeEnneagramQuestionSignalMap first.');
    }

    const keys = mapSh.getRange(2, 1, mapSh.getLastRow() - 1, 1).getValues().flat().map(function (v) {
      return String(v || '').trim();
    });
    const keyIdx = keys.indexOf('ENN_Q02');
    const qRow = keyIdx !== -1 ? (keyIdx + 2) : 7;

    mapSh.getRange(qRow, 1, 1, 6).setValues([[
      'ENN_Q02',
      'C',
      'Type 1',
      'P1 (sec: P4, guard: P0)',
      'Dynamic_Stress_Brick / BIO_CORE -> RUBRIC_GENERATOR / PSYCH_OS',
      'TRIGGER_MODIFIER'
    ]]);

    const formRef = '\'' + ENN_Q02_CFG.TABS.FORM + '\'';
    const countExpr = 'COUNTA(' + formRef + '!$A$2:$A$5000)';
    const latestExpr = 'INDEX(' + formRef + '!$C$2:$C$5000,' + countExpr + ')';

    mapSh.getRange(qRow, 7).setFormula('=IF(' + countExpr + '=0,"",IFERROR(VALUE(' + latestExpr + '),""))');
    mapSh.getRange(qRow, 8).setFormula('=IF(NOT(ISNUMBER(G' + qRow + ')),"",IFERROR((G' + qRow + '-1)*25,""))');
    mapSh.getRange(qRow, 9).setFormula(
      '=IF(NOT(ISNUMBER(H' + qRow + ')),"NO_RESPONSE",IF(H' + qRow + '>=' + ENN_Q02_CFG.HIGH_THRESHOLD + ',"ORDER_FRICTION_GUARD",IF(H' + qRow + '<=' + ENN_Q02_CFG.LOW_THRESHOLD + ',"LOW_ORDER_ANCHOR","WATCH")))'
    );

    // Threshold-driven KPI counts on H6:H55 (invariant to custom flag names)
    mapSh.getRange('C3').setFormula('=COUNTIF(H6:H55,">=75")');
    mapSh.getRange('D3').setFormula('=COUNTIF(H6:H55,"<=25")');
    mapSh.getRange('E3').setFormula('=COUNTIFS(H6:H55,">25",H6:H55,"<75")');

    SpreadsheetApp.flush();

    const rawScore = mapSh.getRange(qRow, 8).getValue();
    const flagTag = String(mapSh.getRange(qRow, 9).getDisplayValue() || 'NO_RESPONSE').trim();
    const exportBus = String(mapSh.getRange(qRow, 10).getDisplayValue() || 'YES').trim().toUpperCase();
    const hasNumericScore = (rawScore !== '' && rawScore !== null && !isNaN(Number(rawScore)));
    const scoreNum = hasNumericScore ? Number(rawScore) : null;
    const isTriggered = hasNumericScore && (scoreNum >= ENN_Q02_CFG.HIGH_THRESHOLD || scoreNum <= ENN_Q02_CFG.LOW_THRESHOLD);

    // Non-destructive live formula upsert on 📤 SIGNALS_OUT (Law 8)
    const outSh = ennSs.getSheetByName(ENN_Q02_CFG.TABS.OUT);
    const mapRef = '\'' + ENN_Q02_CFG.TABS.MAP + '\'';
    let signalsOutRow = -1;
    if (outSh && outSh.getLastRow() >= 2) {
      const outKeys = outSh.getRange(2, 1, outSh.getLastRow() - 1, 1).getValues().flat().map(function (v) {
        return String(v || '').trim();
      });
      const outIdx = outKeys.indexOf('ENN_Q02');
      signalsOutRow = outIdx !== -1 ? (outIdx + 2) : (outSh.getLastRow() + 1);
      outSh.getRange(signalsOutRow, 1, 1, 10).setValues([[
        'ENN_Q02',
        'Enneagram_Tritype_Engine',
        '🧭',
        'P1 (sec: P4, guard: P0)',
        '=IF(NOT(ISNUMBER(' + mapRef + '!H' + qRow + ')),"",' + mapRef + '!H' + qRow + ')',
        '=IF(NOT(ISNUMBER(' + mapRef + '!H' + qRow + ')),"",' + mapRef + '!H' + qRow + ')',
        '=IF(TRIM(' + mapRef + '!I' + qRow + '&"")="","NO_RESPONSE",' + mapRef + '!I' + qRow + ')',
        '=NOW()',
        ENN_Q02_CFG.TTL_HOURS,
        'Dynamic_Stress_Brick / BIO_CORE -> RUBRIC_GENERATOR / PSYCH_OS'
      ]]);
      outSh.getRange(signalsOutRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }

    // Law 1 Hub Sync: throttle when WATCH; wire live IMPORTRANGE when triggered
    let hubAction = 'SKIPPED_NO_HUB';
    if (hubSs && signalsOutRow !== -1) {
      const bus = hubSs.getSheetByName('SIGNAL_BUS');
      if (bus) {
        const bLr = bus.getLastRow();
        const bKeys = bLr >= 2
          ? bus.getRange(2, 1, bLr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
          : [];
        const busIdx = bKeys.indexOf('ENN_Q02');

        if (exportBus === 'YES' && isTriggered) {
          const ennId = ennSs.getId();
          const targetRow = busIdx !== -1 ? (busIdx + 2) : (bus.getLastRow() + 1);
          bus.getRange(targetRow, 1, 1, 10).setValues([[
            'ENN_Q02',
            'Enneagram_Tritype_Engine',
            '🧭',
            'P1 / Dynamic_Stress_Brick',
            '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!E' + signalsOutRow + '"),"AWAITING_AUTH")',
            '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!F' + signalsOutRow + '"),0)',
            '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!G' + signalsOutRow + '"),"AWAITING_AUTH")',
            '=IFERROR(IMPORTRANGE("' + ennId + '","\'📤 SIGNALS_OUT\'!H' + signalsOutRow + '"),NOW())',
            ENN_Q02_CFG.TTL_HOURS,
            '=IF(E' + targetRow + '="AWAITING_AUTH","STALE",IF(ISNUMBER(H' + targetRow + '),IF((NOW()-H' + targetRow + ')*24<=I' + targetRow + ',"FRESH","STALE"),"FRESH"))'
          ]]);
          bus.getRange(targetRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
          hubAction = 'EXPORTED_TRIGGERED_SIGNAL_VIA_IMPORTRANGE';
        } else {
          hubAction = 'THROTTLED_NOT_TRIGGERED';
        }
      }
    }

    const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
    const mapDisp = mapSh.getRange(qRow, 1, 1, 10).getDisplayValues().flat();
    const outDisp = (outSh && signalsOutRow !== -1) ? outSh.getRange(signalsOutRow, 1, 1, 10).getDisplayValues().flat() : [];
    const errors = mapDisp.concat(outDisp).filter(function (v) {
      const s = String(v || '');
      return tokens.some(function (t) { return s.indexOf(t) !== -1; });
    });

    const report = {
      status: errors.length === 0 ? 'ENN_Q02_LOCKED_AND_SYNCED' : 'ENN_Q02_ERROR_DETECTED',
      schemaVersion: ENN_Q02_CFG.SCHEMA_VERSION,
      timestampUtc: nowStr,
      routing: {
        questionId: 'ENN_Q02',
        mapRow: qRow,
        signalsOutRow: signalsOutRow,
        formCol: 'C',
        primary: 'P1 (Dynamic_Stress_Brick / BIO_CORE)',
        secondary: 'P4 (RUBRIC_GENERATOR)',
        guardrail: 'P0 (PSYCH_OS)',
        ttlHours: ENN_Q02_CFG.TTL_HOURS
      },
      evaluation: {
        score0To100: scoreNum,
        flagTag: flagTag,
        triggered: isTriggered,
        signalsOutSynced: signalsOutRow !== -1,
        hubAction: hubAction
      },
      formulaErrors: errors
    };

    Logger.log(JSON.stringify(report, null, 2));
    return report;
  } finally {
    lock.releaseLock();
  }
}

function resolveEnnQ02Workbook_(propKey, hints, label) {
  const ss = tryResolveEnnQ02Workbook_(propKey, hints);
  if (ss) return ss;
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate workbook: ' + label);
}

function tryResolveEnnQ02Workbook_(propKey, hints) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(propKey);
  if (savedId) {
    try { return SpreadsheetApp.openById(savedId); } catch (e) {}
  }
  for (let i = 0; i < hints.length; i++) {
    const hint = hints[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) {
      const f = it.next();
      props.setProperty(propKey, f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }
  return null;
}
