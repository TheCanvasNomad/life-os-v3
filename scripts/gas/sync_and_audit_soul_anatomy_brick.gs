/**
 * ============================================================================
 * LIFE OS v3.7.6 — SOUL_ANATOMY_BRICK SYNC & FULL-BRICK FORMULA ERROR AUDIT
 * File: sync_and_audit_soul_anatomy_brick.gs
 * Target Workbooks:
 *   - Brick: LifeOS :: Brick :: SOUL_ANATOMY_BRICK (1VyAQau6JOFXR3-_QYazx5ygD_gwylSBG1xALVAb5Vtk)
 *   - Hub:   LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Hardened for LifeOS-v3 Laws 1–9:
 *   - Uses exact Law 8 unmerged 🌳 SKILL_TREE coordinates: B3 (Mean Lvl),
 *     D3 (Total XP), F3 (Proof Score), O3 (=NOW())
 *   - Preserves hybrid live IFERROR(IMPORTRANGE(...), live_synced_val) formulas
 *     on CONTEXT_IN and Feed_Hub!SIGNAL_BUS R640:R643 (zero static-overwrite drift)
 *   - Verifies 0 formula errors across all 10 brick tabs + Feed_Hub SIGNAL_BUS,
 *     8-surface XP parity, and 7-surface Proof parity
 * ============================================================================
 */

const SOUL_SYNC_CFG = {
  SOUL_ID: '1VyAQau6JOFXR3-_QYazx5ygD_gwylSBG1xALVAb5Vtk',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  SOUL_HINTS: ['LifeOS :: Brick :: SOUL_ANATOMY_BRICK', 'SOUL_ANATOMY_BRICK'],
  HUB_HINTS: ['LifeOS :: Core :: Feed_Hub', 'LifeOS_feed_hub'],
  SOUL_PROP_KEY: 'SOUL_ANATOMY_BRICK_ID',
  HUB_PROP_KEY: 'LIFEOS_FEED_HUB_ID',
  SCHEMA_VERSION: '3.7.6',
  TABS: {
    GLYPH: '🔮 SOUL_GLYPH_MAP',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    TREE: '🌳 SKILL_TREE',
    ENG: '⚖️ SCORING_ENGINE',
    LEX: '📖 LEXICON',
    CALC: 'CALCULATIONS',
    CTX: 'CONTEXT_IN',
    OUT: '📤 SIGNALS_OUT',
    META: '📋 MODULE_META'
  },
  HUB_TABS: {
    SIGNAL_BUS: 'SIGNAL_BUS',
    MODULE_REGISTRY: 'MODULE_REGISTRY',
    CHAR_SHEET: 'CHARACTER_SHEET'
  },
  CONTEXT_SPECS: [
    { key: 'VITAL_COHERENCE', fb: 85, charCell: 'C12', source: 'Feed_Hub / CHARACTER_SHEET' },
    { key: 'VITAL_MANA', fb: 80, charCell: 'C10', source: 'Feed_Hub / CHARACTER_SHEET' },
    { key: 'VITAL_STAMINA', fb: 70, charCell: 'C11', source: 'Feed_Hub / CHARACTER_SHEET' },
    { key: 'VITAL_HP', fb: 75, charCell: 'C9', source: 'Feed_Hub / CHARACTER_SHEET' },
    { key: 'MBTI_INTUITION_PCT', fb: 82.5, charCell: null, source: 'MBTI_Cognitive_Stack (via Hub)' },
    { key: 'MBTI_SHADOW_RISK', fb: 70, charCell: null, busKey: 'MBTI_SHADOW_RISK', source: 'Feed_Hub / SIGNAL_BUS' }
  ]
};

function syncAndAuditSoulAnatomyBrick() {
  const soulSs = resolveWorkbookRequired_(SOUL_SYNC_CFG.SOUL_PROP_KEY, SOUL_SYNC_CFG.SOUL_HINTS, SOUL_SYNC_CFG.SOUL_ID);
  const hubSs = tryResolveWorkbook_(SOUL_SYNC_CFG.HUB_PROP_KEY, SOUL_SYNC_CFG.HUB_HINTS, SOUL_SYNC_CFG.HUB_ID);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const inboundLog = syncFeedHubContextIntoSoul_(soulSs, hubSs, nowStr);
  const internalLog = refreshSoulInternalTimestamps_(soulSs, nowStr);

  SpreadsheetApp.flush();

  const metrics = readEvaluatedSoulMetrics_(soulSs);
  const outboundLog = pushSoulMetricsToFeedHub_(soulSs, hubSs, metrics);

  SpreadsheetApp.flush();

  const audit = auditAllSoulAnatomyTabs_(soulSs, hubSs);

  const report = {
    status: audit.allClean ? 'SOUL_ANATOMY_BRICK_SYNCED_AND_VERIFIED' : 'SOUL_ANATOMY_AUDIT_ISSUES_FOUND',
    brickWorkbook: soulSs.getName(),
    hubConnected: !!hubSs,
    hubWorkbook: hubSs ? hubSs.getName() : 'NOT_FOUND',
    schemaVersion: SOUL_SYNC_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    evaluatedMetrics: metrics,
    inboundContextSync: inboundLog,
    internalTimestampSync: internalLog,
    outboundHubSync: outboundLog,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function syncFeedHubContextIntoSoul_(soulSs, hubSs, nowStr) {
  const ctx = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.CTX);
  if (!ctx) return { status: 'CONTEXT_IN_MISSING', updatedRows: 0 };

  const hubId = hubSs ? hubSs.getId() : SOUL_SYNC_CFG.HUB_ID;
  const liveMap = {};

  if (hubSs) {
    const bus = hubSs.getSheetByName(SOUL_SYNC_CFG.HUB_TABS.SIGNAL_BUS);
    if (bus && bus.getLastRow() >= 2) {
      const bVals = bus.getRange(2, 1, bus.getLastRow() - 1, 7).getValues();
      for (let i = 0; i < bVals.length; i++) {
        const key = String(bVals[i][0] || '').trim();
        const normVal = Number(bVals[i][5]);
        if (key && !isNaN(normVal)) liveMap[key] = Math.round(normVal * 10) / 10;
      }
    }
    const charSh = hubSs.getSheetByName(SOUL_SYNC_CFG.HUB_TABS.CHAR_SHEET);
    if (charSh) {
      [['VITAL_HP', 'C9'], ['VITAL_MANA', 'C10'], ['VITAL_STAMINA', 'C11'], ['VITAL_COHERENCE', 'C12']].forEach(function (pair) {
        const v = Number(charSh.getRange(pair[1]).getValue());
        if (!isNaN(v) && v > 0) liveMap[pair[0]] = Math.round(v * 10) / 10;
      });
    }
  }

  const updated = [];
  SOUL_SYNC_CFG.CONTEXT_SPECS.forEach(function (sp, idx) {
    const r = 2 + idx;
    const syncedVal = (liveMap[sp.key] !== undefined) ? liveMap[sp.key] : sp.fb;
    let formula = syncedVal;
    if (sp.charCell) {
      formula = '=IFERROR(LET(v,IMPORTRANGE("' + hubId + '","\'CHARACTER_SHEET\'!' + sp.charCell + '"),IF(ISNUMBER(v),ROUND(v,1),' + syncedVal + ')),' + syncedVal + ')';
    } else if (sp.busKey) {
      formula = '=IFERROR(LET(v,XLOOKUP("' + sp.busKey + '",IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$A$2:$A$310"),IMPORTRANGE("' + hubId + '","\'SIGNAL_BUS\'!$F$2:$F$310"),' + syncedVal + '),IF(ISNUMBER(v),ROUND(v,1),' + syncedVal + ')),' + syncedVal + ')';
    }
    ctx.getRange(r, 1, 1, 2).setValues([[sp.key, formula]]);
    updated.push({ signalKey: sp.key, syncedFallback: syncedVal, syncedAt: nowStr });
  });

  return { status: 'CONTEXT_IN_HYBRID_SYNCED', updatedSignals: updated };
}

function refreshSoulInternalTimestamps_(soulSs, nowStr) {
  const cellUpdates = [
    { tab: SOUL_SYNC_CFG.TABS.GLYPH, cell: 'I3' },
    { tab: SOUL_SYNC_CFG.TABS.TAX, cell: 'N3' },
    { tab: SOUL_SYNC_CFG.TABS.RUB, cell: 'K3' },
    { tab: SOUL_SYNC_CFG.TABS.TREE, cell: 'O3' },
    { tab: SOUL_SYNC_CFG.TABS.ENG, cell: 'I3' },
    { tab: SOUL_SYNC_CFG.TABS.LEX, cell: 'G3' }
  ];
  const refreshed = [];
  cellUpdates.forEach(function (item) {
    const sh = soulSs.getSheetByName(item.tab);
    if (!sh) return;
    const rng = sh.getRange(item.cell);
    if (!rng.getFormula()) {
      rng.setFormula('=NOW()');
      refreshed.push(item.tab + '!' + item.cell);
    }
  });
  const meta = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.META);
  if (meta && meta.getLastRow() >= 2) {
    const mLr = meta.getLastRow();
    for (let r = 2; r <= mLr; r++) {
      meta.getRange(r, 4).setValue(nowStr.slice(0, 16) + ' UTC');
    }
    refreshed.push(SOUL_SYNC_CFG.TABS.META + '!D2:D' + mLr);
  }
  return refreshed;
}

function readEvaluatedSoulMetrics_(soulSs) {
  const tax = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.TAX);
  const eng = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.ENG);
  const rub = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.RUB);
  const tree = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.TREE);

  const skillXp = tax ? Number(tax.getRange('G3').getValue() || 0) : 0;
  const engineScore = eng ? Number(eng.getRange('A3').getValue() || 0) : 0;
  const proofScore = eng ? Number(eng.getRange('F3').getValue() || 0) : 0;
  const gateStatus = eng ? String(eng.getRange('D3').getDisplayValue() || 'STRATA_ALIGNED').trim() : 'STRATA_ALIGNED';
  const waveMult = eng ? Number(eng.getRange('C15').getValue() || 1.0) : 1.0;
  const waveOsc = eng ? Number(eng.getRange('D15').getValue() || 0) : 0;
  const wavePhase = eng ? String(eng.getRange('H15').getDisplayValue() || 'EQUILIBRIUM').trim() : 'EQUILIBRIUM';
  const rubricPct = rub ? Number(rub.getRange('E3').getValue() || 0) : 0;
  const meanLevel = tree ? Number(tree.getRange('B3').getValue() || 0) : 0;

  return {
    skillXp: Math.round(skillXp),
    skillXpNorm: Math.min(100, Math.round((skillXp / 60) * 10) / 10),
    engineScore: Math.round(engineScore * 10) / 10,
    proofScore: Math.round(proofScore * 10) / 10,
    gateStatus: gateStatus,
    waveMult: Math.round(waveMult * 100) / 100,
    waveNorm: Math.round(((waveOsc + 1) / 2) * 1000) / 10,
    wavePhase: wavePhase,
    rubricCompletionPct: Math.round(rubricPct * 10) / 10,
    meanSkillLevel: Math.round(meanLevel * 100) / 100
  };
}

function pushSoulMetricsToFeedHub_(soulSs, hubSs, m) {
  if (!hubSs) return { status: 'HUB_NOT_FOUND_SKIPPED' };
  const bus = hubSs.getSheetByName(SOUL_SYNC_CFG.HUB_TABS.SIGNAL_BUS);
  if (!bus) return { status: 'SIGNAL_BUS_TAB_MISSING' };

  const soulId = soulSs.getId();
  const lr = bus.getLastRow();
  const keys = lr >= 2 ? bus.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];

  const proofState = m.proofScore >= 70 ? 'SOUL_ANATOMY_PROVEN' : (m.proofScore >= 45 ? 'BUILDING_PROOF' : 'SEEDING');
  const specs = [
    ['SOUL_ANATOMY_SKILL_XP', '🔮', 'P6 Esoteric / P0 Shadow / Law 9 XP', 2, m.skillXp, m.skillXpNorm, m.skillXp > 0 ? 'PASSIVE_XP_ACTIVE' : 'SEED_ONLY', 24],
    ['SOUL_ANATOMY_PROOF_SCORE', '🏅', 'P6 Esoteric / P0 Shadow / Law 9 Proof', 3, m.proofScore, m.proofScore, proofState, 24],
    ['SOUL_ANATOMY_ENGINE_SCORE', '⚖️', 'P6 Esoteric / P0 Shadow / Engine', 4, m.engineScore, m.engineScore, m.gateStatus, 6],
    ['SOUL_WAVE_MULT', '🌊', 'P6 Esoteric / P0 Shadow / Wave', 5, m.waveMult, m.waveNorm, m.wavePhase, 6]
  ];

  const syncedRows = [];
  specs.forEach(function (sp) {
    const idx = keys.indexOf(sp[0]);
    const targetRow = idx !== -1 ? (idx + 2) : (bus.getLastRow() + 1);
    const srcR = sp[3];
    bus.getRange(targetRow, 1, 1, 10).setValues([[
      sp[0], 'SOUL_ANATOMY_BRICK', sp[1], sp[2],
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!E' + srcR + '"),' + sp[4] + ')',
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!F' + srcR + '"),' + sp[5] + ')',
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!G' + srcR + '"),"' + sp[6] + '")',
      '=IFERROR(IMPORTRANGE("' + soulId + '","\'📤 SIGNALS_OUT\'!H' + srcR + '"),NOW())',
      sp[7], '=IF(ISNUMBER(E' + targetRow + '),"FRESH","STALE")'
    ]]);
    syncedRows.push({ signalKey: sp[0], row: targetRow, fallbackValue: sp[4], freshness: 'FRESH' });
  });

  return { signalBusRows: syncedRows };
}

function auditAllSoulAnatomyTabs_(soulSs, hubSs) {
  const errorTokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const formulaErrors = [];
  let totalCellsScanned = 0;
  const tabSummaries = [];

  soulSs.getSheets().forEach(function (sh) {
    const tName = sh.getName();
    const lr = sh.getLastRow(), lc = sh.getLastColumn();
    let tabErrs = 0;
    if (lr >= 1 && lc >= 1) {
      const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
      totalCellsScanned += lr * lc;
      for (let r = 0; r < vals.length; r++) {
        for (let c = 0; c < vals[r].length; c++) {
          const s = String(vals[r][c] || '');
          for (let k = 0; k < errorTokens.length; k++) {
            if (s.indexOf(errorTokens[k]) !== -1) {
              tabErrs++;
              formulaErrors.push({ workbook: soulSs.getName(), tab: tName, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
              break;
            }
          }
        }
      }
    }
    tabSummaries.push({ tab: tName, rows: lr, cols: lc, errors: tabErrs });
  });

  if (hubSs) {
    const bus = hubSs.getSheetByName(SOUL_SYNC_CFG.HUB_TABS.SIGNAL_BUS);
    if (bus && bus.getLastRow() >= 2) {
      const bVals = bus.getRange(2, 1, bus.getLastRow() - 1, Math.min(10, bus.getLastColumn())).getDisplayValues();
      for (let r = 0; r < bVals.length; r++) {
        if (String(bVals[r][0] || '').indexOf('SOUL_') === 0) {
          for (let c = 0; c < bVals[r].length; c++) {
            const s = String(bVals[r][c] || '');
            for (let k = 0; k < errorTokens.length; k++) {
              if (s.indexOf(errorTokens[k]) !== -1) {
                formulaErrors.push({ workbook: hubSs.getName(), tab: SOUL_SYNC_CFG.HUB_TABS.SIGNAL_BUS, cell: bus.getRange(r + 2, c + 1).getA1Notation(), value: s });
                break;
              }
            }
          }
        }
      }
    }
  }

  const glyphSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.GLYPH);
  const taxSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.TAX);
  const treeSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.TREE);
  const engSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.ENG);
  const lexSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.LEX);
  const rubSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.RUB);
  const calcSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.CALC);
  const outSh = soulSs.getSheetByName(SOUL_SYNC_CFG.TABS.OUT);

  const taxXp = taxSh ? Number(taxSh.getRange('G3').getValue() || 0) : -1;
  const treeXp = treeSh ? Number(treeSh.getRange('D3').getValue() || 0) : -1;
  const engXp = engSh ? Number(engSh.getRange('E3').getValue() || 0) : -1;
  const lexXp = lexSh ? Number(lexSh.getRange('B3').getValue() || 0) : -1;
  const rubXp = rubSh ? Number(rubSh.getRange('I3').getValue() || 0) : -1;
  const glyphXp = glyphSh ? Number(glyphSh.getRange('C3').getValue() || 0) : -1;
  const calcXp = calcSh ? Number(calcSh.getRange('B4').getValue() || 0) : -1;
  const outXp = outSh ? Number(outSh.getRange('E2').getValue() || 0) : -1;

  const engProof = engSh ? Number(engSh.getRange('F3').getValue() || 0) : -1;
  const treeProof = treeSh ? Number(treeSh.getRange('F3').getValue() || 0) : -1;
  const taxProof = taxSh ? Number(taxSh.getRange('L3').getValue() || 0) : -1;
  const lexProof = lexSh ? Number(lexSh.getRange('D3').getValue() || 0) : -1;
  const glyphProof = glyphSh ? Number(glyphSh.getRange('B3').getValue() || 0) : -1;
  const calcProof = calcSh ? Number(calcSh.getRange('B3').getValue() || 0) : -1;
  const outProof = outSh ? Number(outSh.getRange('E3').getValue() || 0) : -1;

  const xpParity = (taxXp > 0 && taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp && rubXp === glyphXp && glyphXp === calcXp && calcXp === outXp);
  const proofParity = (engProof > 0 && Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - taxProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05 && Math.abs(engProof - glyphProof) < 0.05 && Math.abs(engProof - calcProof) < 0.05 && Math.abs(engProof - outProof) < 0.05);

  return {
    allClean: (formulaErrors.length === 0 && xpParity && proofParity),
    totalTabsAudited: tabSummaries.length,
    totalCellsScanned: totalCellsScanned,
    formulaErrorCount: formulaErrors.length,
    formulaErrors: formulaErrors,
    xpParityLocked: xpParity,
    xpAcross8Surfaces: { glyphC3: glyphXp, taxG3: taxXp, treeD3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp, calcB4: calcXp, outE2: outXp },
    proofParityLocked: proofParity,
    proofAcross7Surfaces: { glyphB3: glyphProof, engF3: engProof, treeF3: treeProof, taxL3: taxProof, lexD3: lexProof, calcB3: calcProof, outE3: outProof },
    tabBreakdown: tabSummaries
  };
}

function resolveWorkbookRequired_(propKey, hints, fallbackId) {
  const ss = tryResolveWorkbook_(propKey, hints, fallbackId);
  if (ss) return ss;
  throw new Error('Could not locate workbook for ' + propKey);
}

function tryResolveWorkbook_(propKey, hints, fallbackId) {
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
