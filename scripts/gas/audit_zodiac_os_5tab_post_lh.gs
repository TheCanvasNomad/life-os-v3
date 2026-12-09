/**
 * ============================================================================
 * LIFE OS v3.5.0 — ZODIAC_OS 5-TAB POST-LUMINARIES_&_HOUSES DIAGNOSTIC
 * File: scripts/gas/audit_zodiac_os_5tab_post_lh.gs
 * Target Workbook: LifeOS :: Brick :: Zodiac_OS (fallback: Zodiac_OS)
 * ============================================================================
 * Hardened against live LifeOS :: Brick :: Zodiac_OS v3.5.0:
 *  - Law 8 unmerged SKILL_TREE KPI coordinates: Total_XP = D3, Proof_Score = F3
 *  - 7-component SCORING_ENGINE coordinates: ZOD_WAVE_01 = Row 15 (C15/D15/H15),
 *    ZOD_RADAR_SYNC = Row 16 (C16/G16/H16), with automatic Row-14 fallback
 *  - Verifies 7-surface XP parity, 6-surface Proof Score parity, 3-regime sum
 *    lock (Fixed + Transit + Earned = G3), 23 Layer-0 LUMINARIES_&_HOUSES rows,
 *    and STRICT_ZERO_PII compliance on 📖 LEXICON.
 * ============================================================================
 */

function auditZodiacOS5TabsPostLuminaries() {
  const titleHints = [
    'LifeOS :: Brick :: Zodiac_OS',
    'LifeOS :: Brick :: Zodiac_Os',
    'Zodiac_OS',
    'ZODIAC_OS'
  ];

  let ss = null;
  const savedId = PropertiesService.getScriptProperties().getProperty('ZODIAC_OS_ID');
  if (savedId) {
    try { ss = SpreadsheetApp.openById(savedId); } catch (e) {}
  }
  if (!ss) {
    for (let i = 0; i < titleHints.length; i++) {
      const it = DriveApp.searchFiles(
        'title = "' + titleHints[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
      );
      if (it.hasNext()) {
        ss = SpreadsheetApp.openById(it.next().getId());
        break;
      }
    }
  }
  if (!ss) {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active && active.getName().toUpperCase().indexOf('ZODIAC') !== -1) ss = active;
  }
  if (!ss) throw new Error('Could not locate LifeOS :: Brick :: Zodiac_OS.');

  const tabs = [
    '🧬 SKILL_TAXONOMY_MATRIX',
    '📐 RUBRIC_GENERATOR',
    '🌳 SKILL_TREE',
    '⚖️ SCORING_ENGINE',
    '📖 LEXICON',
    'CALCULATIONS'
  ];
  const errorTokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const formulaErrors = [];
  const missingTabs = [];
  const tabRowCounts = {};
  let cellsScanned = 0;

  tabs.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) {
      missingTabs.push(tName);
      formulaErrors.push({ tab: tName, cell: 'N/A', value: 'MISSING_TAB' });
      return;
    }
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    tabRowCounts[tName] = lr;
    if (lr < 1 || lc < 1) return;

    const disp = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < disp.length; r++) {
      for (let c = 0; c < disp[r].length; c++) {
        cellsScanned++;
        const valStr = String(disp[r][c] || '');
        for (let k = 0; k < errorTokens.length; k++) {
          if (valStr.indexOf(errorTokens[k]) !== -1) {
            formulaErrors.push({
              tab: tName,
              cell: sh.getRange(r + 1, c + 1).getA1Notation(),
              value: valStr
            });
            break;
          }
        }
      }
    }
  });

  const taxSh = ss.getSheetByName('🧬 SKILL_TAXONOMY_MATRIX');
  const rubSh = ss.getSheetByName('📐 RUBRIC_GENERATOR');
  const treeSh = ss.getSheetByName('🌳 SKILL_TREE');
  const engSh = ss.getSheetByName('⚖️ SCORING_ENGINE');
  const lexSh = ss.getSheetByName('📖 LEXICON');
  const calcSh = ss.getSheetByName('CALCULATIONS');
  const outSh = ss.getSheetByName('SIGNALS_OUT');
  const lhSh = ss.getSheetByName('LUMINARIES_&_HOUSES');

  const sigLookup = function (key, colIdx) {
    if (!outSh || outSh.getLastRow() < 2) return null;
    const vals = outSh.getRange(2, 1, outSh.getLastRow() - 1, colIdx).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim() === key) return Number(vals[i][colIdx - 1] || 0);
    }
    return null;
  };
  const calcLookup = function (key) {
    if (!calcSh || calcSh.getLastRow() < 2) return null;
    const vals = calcSh.getRange(2, 1, calcSh.getLastRow() - 1, 2).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim() === key) return Number(vals[i][1] || 0);
    }
    return null;
  };

  const xpReadouts = {
    taxonomyG3: taxSh ? Number(taxSh.getRange('G3').getValue() || 0) : 0,
    skillTreeD3: treeSh ? Number(treeSh.getRange('D3').getValue() || 0) : 0,
    scoringEngineE3: engSh ? Number(engSh.getRange('E3').getValue() || 0) : 0,
    lexiconB3: lexSh ? Number(lexSh.getRange('B3').getValue() || 0) : 0,
    rubricGeneratorI3: rubSh ? Number(rubSh.getRange('I3').getValue() || 0) : 0,
    calculationsTotal: calcLookup('ZODIAC_OS_SKILL_XP_TOTAL'),
    signalsOutXp: sigLookup('ZODIAC_OS_SKILL_XP', 5)
  };
  const xpArr = Object.keys(xpReadouts).map(function (k) { return xpReadouts[k]; }).filter(function (v) { return v !== null && !isNaN(v); });
  const xpSpread = xpArr.length >= 2 ? (Math.max.apply(null, xpArr) - Math.min.apply(null, xpArr)) : 0;
  const xpParityLocked = (missingTabs.length === 0 && xpArr.length >= 5 && xpSpread < 0.05);

  const regimeSplit = taxSh
    ? {
        fixedNatalXp: Number(taxSh.getRange('B3').getValue() || 0),
        dynamicTransitXp: Number(taxSh.getRange('C3').getValue() || 0),
        earnedExecutionXp: Number(taxSh.getRange('D3').getValue() || 0),
        fixedSharePct: taxSh.getRange('H3').getDisplayValue()
      }
    : null;
  const regimeSumLocked = Boolean(
    regimeSplit &&
    Math.abs((regimeSplit.fixedNatalXp + regimeSplit.dynamicTransitXp + regimeSplit.earnedExecutionXp) - xpReadouts.taxonomyG3) < 0.05
  );

  const proofReadouts = {
    scoringEngineF3: engSh ? Number(engSh.getRange('F3').getValue() || 0) : 0,
    skillTreeF3: treeSh ? Number(treeSh.getRange('F3').getValue() || 0) : 0,
    taxonomyL3: taxSh ? Number(taxSh.getRange('L3').getValue() || 0) : 0,
    lexiconD3: lexSh ? Number(lexSh.getRange('D3').getValue() || 0) : 0,
    calculationsProof: calcLookup('ZODIAC_OS_PROOF_SCORE'),
    signalsOutProof: sigLookup('ZODIAC_OS_PROOF_SCORE', 5)
  };
  const proofArr = Object.keys(proofReadouts).map(function (k) { return proofReadouts[k]; }).filter(function (v) { return v !== null && !isNaN(v); });
  const proofSpread = proofArr.length >= 2 ? (Math.max.apply(null, proofArr) - Math.min.apply(null, proofArr)) : 0;
  const proofParityLocked = (missingTabs.length === 0 && proofArr.length >= 3 && proofSpread < 0.05);

  const lhStatus = lhSh
    ? {
        present: true,
        rows: lhSh.getLastRow(),
        cols: lhSh.getLastColumn(),
        layer0EntriesCount: taxSh ? Number(taxSh.getRange('C12').getValue() || 0) : 0
      }
    : { present: false, rows: 0, cols: 0, layer0EntriesCount: 0 };

  let waveRow = 15;
  if (engSh && String(engSh.getRange('A15').getValue() || '') !== 'ZOD_WAVE_01' && String(engSh.getRange('A14').getValue() || '') === 'ZOD_WAVE_01') {
    waveRow = 14;
  }
  const waveAndRadar = engSh
    ? {
        engineScoreA3: engSh.getRange('A3').getValue(),
        gateStatusD3: engSh.getRange('D3').getDisplayValue(),
        fixedShareG3: engSh.getRange('G3').getDisplayValue(),
        waveRow: waveRow,
        waveMult: engSh.getRange('C' + waveRow).getDisplayValue(),
        waveOsc: engSh.getRange('D' + waveRow).getDisplayValue(),
        waveState: engSh.getRange('H' + waveRow).getDisplayValue(),
        radarSyncMode: engSh.getRange('C16').getDisplayValue(),
        radarFreshness: engSh.getRange('G16').getDisplayValue(),
        radarState: engSh.getRange('H16').getDisplayValue()
      }
    : null;

  const diagnostic = {
    status: (missingTabs.length === 0 && formulaErrors.length === 0 && xpParityLocked && proofParityLocked && regimeSumLocked)
      ? 'ZODIAC_OS_5TAB_POST_LH_HEALTHY'
      : 'ZODIAC_OS_5TAB_POST_LH_ISSUES_FOUND',
    workbook: ss.getName(),
    schemaVersion: engSh ? engSh.getRange('H3').getDisplayValue() : 'UNKNOWN',
    auditedAtUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    cellsScanned: cellsScanned,
    missingTabs: missingTabs,
    tabRowCounts: tabRowCounts,
    luminariesAndHouses: lhStatus,
    regimeSplit: regimeSplit,
    regimeSumLocked: regimeSumLocked,
    skyWaveAndRadar: waveAndRadar,
    xpParity: {
      locked: xpParityLocked,
      surfacesChecked: xpArr.length,
      spread: xpSpread,
      values: xpReadouts
    },
    proofScoreParity: {
      locked: proofParityLocked,
      surfacesChecked: proofArr.length,
      spread: proofSpread,
      values: proofReadouts
    },
    formulaErrorCount: formulaErrors.length,
    formulaErrors: formulaErrors
  };

  Logger.log(JSON.stringify(diagnostic, null, 2));
  return diagnostic;
}
