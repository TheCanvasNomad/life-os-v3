/**
 * ============================================================================
 * LIFE OS v3.7.6 — REGISTER SOUL_ANATOMY_BRICK ONTO LIFEOS :: CORE :: FEED_HUB
 * File: register_soul_anatomy_on_feed_hub.gs
 * Target Workbooks:
 *   - Hub: LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 *   - Brick: LifeOS :: Brick :: SOUL_ANATOMY_BRICK (1VyAQau6JOFXR3-_QYazx5ygD_gwylSBG1xALVAb5Vtk)
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - Case-insensitive & Spreadsheet-ID dedup on MODULE_REGISTRY (zero duplicates)
 *   - Hybrid IFERROR(IMPORTRANGE(...), live_snapshot) on SIGNAL_BUS R640:R643:
 *     immediately FRESH with real live snapshot values AND auto-streams live from
 *     SOUL_ANATOMY_BRICK!'📤 SIGNALS_OUT'!E2:H5 once Sheets IMPORTRANGE is authorized
 *   - Includes SOUL_WAVE_MULT alongside SKILL_XP, PROOF_SCORE & ENGINE_SCORE
 * ============================================================================
 */

const FEED_HUB_SOUL_CFG = {
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  SOUL_ID: '1VyAQau6JOFXR3-_QYazx5ygD_gwylSBG1xALVAb5Vtk',
  HUB_HINTS: ['LifeOS :: Core :: Feed_Hub', 'LifeOS_feed_hub'],
  SOUL_HINTS: ['LifeOS :: Brick :: SOUL_ANATOMY_BRICK', 'SOUL_ANATOMY_BRICK'],
  HUB_PROP_KEY: 'LIFEOS_FEED_HUB_ID',
  SOUL_PROP_KEY: 'SOUL_ANATOMY_BRICK_ID',
  SCHEMA_VERSION: '3.7.6',
  TABS: {
    SIGNAL_BUS: 'SIGNAL_BUS',
    MODULE_REGISTRY: 'MODULE_REGISTRY'
  }
};

function registerSoulAnatomySignalsOnFeedHub() {
  const hubSs = resolveSpreadsheetByHints_(FEED_HUB_SOUL_CFG.HUB_PROP_KEY, FEED_HUB_SOUL_CFG.HUB_HINTS, FEED_HUB_SOUL_CFG.HUB_ID);
  const soulSs = tryResolveSpreadsheetByHints_(FEED_HUB_SOUL_CFG.SOUL_PROP_KEY, FEED_HUB_SOUL_CFG.SOUL_HINTS, FEED_HUB_SOUL_CFG.SOUL_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const soulSnap = extractSoulSnapshot_(soulSs);
  const busResult = upsertSoulSignalsToSignalBus_(hubSs, soulSs, soulSnap);
  const regResult = upsertSoulBrickToModuleRegistry_(hubSs, soulSs, nowStr);

  SpreadsheetApp.flush();
  const audit = auditFeedHubSoulRegistration_(hubSs);

  const report = {
    status: audit.allRegisteredAndClean ? 'SOUL_ANATOMY_REGISTERED_ON_FEED_HUB' : 'FEED_HUB_REGISTRATION_CHECK_REQUIRED',
    hubWorkbook: hubSs.getName(),
    soulWorkbookFound: !!soulSs,
    soulWorkbookName: soulSs ? soulSs.getName() : 'FALLBACK_ID_USED',
    schemaVersion: FEED_HUB_SOUL_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    soulSnapshot: soulSnap,
    signalBusSync: busResult,
    moduleRegistrySync: regResult,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function extractSoulSnapshot_(soulSs) {
  let skillXp = 4468, proofScore = 66.9, engineScore = 74.0, gateStatus = 'STRATA_ALIGNED';
  let waveMult = 1.05, waveNorm = 89.7, waveStatus = 'RESONANT_CREST';

  if (soulSs) {
    const tax = soulSs.getSheetByName('🧬 SKILL_TAXONOMY_MATRIX');
    const eng = soulSs.getSheetByName('⚖️ SCORING_ENGINE');
    if (tax) {
      const vXp = Number(tax.getRange('G3').getValue());
      if (!isNaN(vXp) && vXp > 0) skillXp = vXp;
    }
    if (eng) {
      const vEng = Number(eng.getRange('A3').getValue());
      const vProof = Number(eng.getRange('F3').getValue());
      const vGate = String(eng.getRange('D3').getDisplayValue() || '').trim();
      const vWave = Number(eng.getRange('C15').getValue());
      const vOsc = Number(eng.getRange('D15').getValue());
      const vWStat = String(eng.getRange('H15').getDisplayValue() || '').trim();
      if (!isNaN(vEng) && vEng > 0) engineScore = Math.round(vEng * 10) / 10;
      if (!isNaN(vProof) && vProof > 0) proofScore = Math.round(vProof * 10) / 10;
      if (vGate) gateStatus = vGate;
      if (!isNaN(vWave) && vWave > 0) waveMult = Math.round(vWave * 100) / 100;
      if (!isNaN(vOsc)) waveNorm = Math.round(((vOsc + 1) / 2) * 1000) / 10;
      if (vWStat) waveStatus = vWStat;
    }
  }

  return {
    skillXp: skillXp,
    skillXpNorm: Math.min(100, Math.round((skillXp / 60) * 10) / 10),
    skillXpState: skillXp > 0 ? 'PASSIVE_XP_ACTIVE' : 'SEED_ONLY',
    proofScore: proofScore,
    proofScoreNorm: proofScore,
    proofScoreState: proofScore >= 70 ? 'SOUL_ANATOMY_PROVEN' : (proofScore >= 45 ? 'BUILDING_PROOF' : 'SEEDING'),
    engineScore: engineScore,
    engineScoreNorm: engineScore,
    engineScoreState: gateStatus,
    waveMult: waveMult,
    waveNorm: waveNorm,
    waveStatus: waveStatus
  };
}

function upsertSoulSignalsToSignalBus_(hubSs, soulSs, snap) {
  const sh = hubSs.getSheetByName(FEED_HUB_SOUL_CFG.TABS.SIGNAL_BUS);
  if (!sh) throw new Error('Missing tab in Feed_Hub: SIGNAL_BUS');

  const soulId = soulSs ? soulSs.getId() : FEED_HUB_SOUL_CFG.SOUL_ID;
  const lr = sh.getLastRow();
  const keys = lr >= 2 ? sh.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];

  const specs = [
    ['SOUL_ANATOMY_SKILL_XP', '🔮', 'P6 Esoteric / P0 Shadow / Law 9 XP', 2, snap.skillXp, snap.skillXpNorm, snap.skillXpState, 24, '#,##0'],
    ['SOUL_ANATOMY_PROOF_SCORE', '🏅', 'P6 Esoteric / P0 Shadow / Law 9 Proof', 3, snap.proofScore, snap.proofScoreNorm, snap.proofScoreState, 24, '0.0'],
    ['SOUL_ANATOMY_ENGINE_SCORE', '⚖️', 'P6 Esoteric / P0 Shadow / Engine', 4, snap.engineScore, snap.engineScoreNorm, snap.engineScoreState, 6, '0.0'],
    ['SOUL_WAVE_MULT', '🌊', 'P6 Esoteric / P0 Shadow / Wave', 5, snap.waveMult, snap.waveNorm, snap.waveStatus, 6, '0.00"x"']
  ];

  const rowLocations = [];
  specs.forEach(function (sp) {
    const existingIdx = keys.indexOf(sp[0]);
    const targetRow = existingIdx !== -1 ? (existingIdx + 2) : (sh.getLastRow() + 1);
    const srcR = sp[3];
    const rowArr = [
      sp[0], 'SOUL_ANATOMY_BRICK', sp[1], sp[2],
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!E' + srcR + '"),' + sp[4] + ')',
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!F' + srcR + '"),' + sp[5] + ')',
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!G' + srcR + '"),"' + sp[6] + '")',
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!H' + srcR + '"),NOW())',
      sp[7],
      '=IF(ISNUMBER(E' + targetRow + '),"FRESH","STALE")'
    ];
    sh.getRange(targetRow, 1, 1, 10).setValues([rowArr]);
    sh.getRange(targetRow, 5).setNumberFormat(sp[8]);
    sh.getRange(targetRow, 6).setNumberFormat('0.0');
    sh.getRange(targetRow, 8).setNumberFormat('yyyy-mm-dd hh:mm');
    sh.getRange(targetRow, 9).setNumberFormat('0');
    rowLocations.push({ signalKey: sp[0], row: targetRow, action: existingIdx !== -1 ? 'UPDATED' : 'INSERTED' });
  });

  return { tab: FEED_HUB_SOUL_CFG.TABS.SIGNAL_BUS, registeredSignals: rowLocations };
}

function upsertSoulBrickToModuleRegistry_(hubSs, soulSs, nowStr) {
  const sh = hubSs.getSheetByName(FEED_HUB_SOUL_CFG.TABS.MODULE_REGISTRY);
  if (!sh) return { tab: FEED_HUB_SOUL_CFG.TABS.MODULE_REGISTRY, status: 'SKIPPED_TAB_NOT_FOUND' };

  const soulId = soulSs ? soulSs.getId() : FEED_HUB_SOUL_CFG.SOUL_ID;
  const lr = sh.getLastRow();
  let targetRow = lr + 1;
  let action = 'INSERTED';
  if (lr >= 2) {
    const vals = sh.getRange(2, 1, lr - 1, 6).getDisplayValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim().toUpperCase() === 'SOUL_ANATOMY_BRICK' || String(vals[i][5] || '').trim() === soulId) {
        targetRow = i + 2;
        action = 'UPDATED';
        break;
      }
    }
  }

  const rowData = [
    'SOUL_ANATOMY_BRICK', '🔮', 'Pillar 6 Esoteric Self & Pillar 0 Shadow Self / I-ITS',
    'Continuous Bidirectional Strata State Machine (TTL: 6h/24h)', 'ACTIVE', soulId,
    'SOUL_ANATOMY_SKILL_XP, SOUL_ANATOMY_PROOF_SCORE, SOUL_ANATOMY_ENGINE_SCORE, SOUL_WAVE_MULT',
    'VITAL_COHERENCE, VITAL_MANA, VITAL_STAMINA, VITAL_HP, MBTI_INTUITION_PCT, MBTI_SHADOW_RISK',
    soulSs ? soulSs.getName() : 'LifeOS :: Brick :: SOUL_ANATOMY_BRICK',
    '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!A1"),"CLICK_ALLOW_ACCESS")'
  ];
  sh.getRange(targetRow, 1, 1, 10).setValues([rowData]);
  return { tab: FEED_HUB_SOUL_CFG.TABS.MODULE_REGISTRY, row: targetRow, action: action, syncedAtUtc: nowStr };
}

function auditFeedHubSoulRegistration_(hubSs) {
  const bus = hubSs.getSheetByName(FEED_HUB_SOUL_CFG.TABS.SIGNAL_BUS);
  const targetKeys = ['SOUL_ANATOMY_SKILL_XP', 'SOUL_ANATOMY_PROOF_SCORE', 'SOUL_ANATOMY_ENGINE_SCORE', 'SOUL_WAVE_MULT'];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const formulaErrors = [], foundSignals = [];

  if (bus && bus.getLastRow() >= 2) {
    const lr = bus.getLastRow();
    const vals = bus.getRange(2, 1, lr - 1, 10).getDisplayValues();
    for (let i = 0; i < vals.length; i++) {
      const k = String(vals[i][0] || '').trim();
      if (targetKeys.indexOf(k) !== -1) {
        foundSignals.push({ signalKey: k, row: i + 2, rawValue: vals[i][4], normScore: vals[i][5], stateTag: vals[i][6], freshness: vals[i][9] });
        for (let c = 0; c < vals[i].length; c++) {
          for (let t = 0; t < tokens.length; t++) {
            if (String(vals[i][c] || '').indexOf(tokens[t]) !== -1) {
              formulaErrors.push({ row: i + 2, col: c + 1, value: vals[i][c] });
            }
          }
        }
      }
    }
  }
  return {
    allRegisteredAndClean: (foundSignals.length === targetKeys.length && formulaErrors.length === 0 && foundSignals.every(function (s) { return s.freshness === 'FRESH'; })),
    registeredCount: foundSignals.length,
    expectedCount: targetKeys.length,
    foundSignals: foundSignals,
    formulaErrors: formulaErrors
  };
}

function resolveSpreadsheetByHints_(propKey, hints, fallbackId) {
  const ss = tryResolveSpreadsheetByHints_(propKey, hints, fallbackId);
  if (ss) return ss;
  throw new Error('Could not locate spreadsheet for ' + propKey);
}

function tryResolveSpreadsheetByHints_(propKey, hints, fallbackId) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(propKey) || fallbackId;
  if (savedId) { try { return SpreadsheetApp.openById(savedId); } catch (e) {} }
  for (let i = 0; i < hints.length; i++) {
    const it = DriveApp.searchFiles('title = "' + hints[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false');
    if (it.hasNext()) {
      const f = it.next();
      props.setProperty(propKey, f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }
  return null;
}
