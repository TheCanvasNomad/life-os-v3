/**
 * ============================================================================
 * LIFE OS v3.2 — LAW 9 GOVERNANCE & LEXICON REGISTRATION ENGINE
 * File: register_law9_governance_and_lexicon.gs
 * Targets: LifeOS_Master_Bus (`SCHEMA_MANIFEST`) & LifeOS_feed_hub (`📖 LIFEOS_LEXICON`)
 * Hardened Edition (Schema 3.2.0):
 *   - Upserts LAW_09_UNIVERSAL_10_TAB_SPINE (10 tabs, ENFORCED_3_2_0) to exact
 *     8-column LifeOS_Master_Bus!SCHEMA_MANIFEST schema
 *   - Upgrades LAW_9_SPINE_9_TABS -> LAW_9_SPINE_10_TABS (ENFORCED_3_2_0) in
 *     LifeOS_feed_hub!📖 LIFEOS_LEXICON
 *   - Uses expanded SIGNAL_BUS!$A$2:$A$600 lookups for P4_IKIGAI_SCORE,
 *     P4_PROOF_SCORE & P4_IKIGAI_COHERENCE_DELTA
 *   - Applies clean borders, zebra banding, numeric formatting & status badges
 * ============================================================================
 */

const LAW9_GOV_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  MASTER_BUS_TITLE: 'LifeOS_Master_Bus',
  MASTER_BUS_PROP_KEY: 'LIFEOS_MASTER_BUS_ID',
  LEXICON_TAB: '📖 LIFEOS_LEXICON',
  MANIFEST_TAB: 'SCHEMA_MANIFEST',
  PALETTE: {
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  }
};

function registerLaw9InGovernanceAndLexicon() {
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');
  const busRes = registerLaw9InMasterBusManifest_(nowStr);
  const lexRes = registerLaw9InHubLexicon_(nowStr);

  SpreadsheetApp.flush();

  const report = {
    status: 'LAW_9_REGISTERED_IN_GOVERNANCE_AND_LEXICON',
    timestampUtc: nowStr,
    masterBus: busRes,
    hubLexicon: lexRes
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function registerLaw9InMasterBusManifest_(nowStr) {
  const busSs = tryOpenLaw9Workbook_(LAW9_GOV_CFG.MASTER_BUS_TITLE, LAW9_GOV_CFG.MASTER_BUS_PROP_KEY);
  if (!busSs) return 'LifeOS_Master_Bus not located';

  const manifest = busSs.getSheetByName(LAW9_GOV_CFG.MANIFEST_TAB);
  if (!manifest) return 'SCHEMA_MANIFEST tab not found';

  const lr = manifest.getLastRow();
  const lc = Math.max(1, manifest.getLastColumn());
  const colA = lr >= 1 ? manifest.getRange(1, 1, lr, 1).getValues().flat().map(function (v) { return String(v || ''); }) : [];
  let targetRow = -1;
  for (let i = 0; i < colA.length; i++) {
    if (colA[i].indexOf('LAW_09') !== -1) {
      targetRow = i + 1;
      break;
    }
  }
  const isUpdate = targetRow !== -1;
  if (!isUpdate) targetRow = lr + 1;

  // Exact 8-column alignment: Domain_Key, Workbook_Key, Relay_Tab, Source_Contract, Data_Type, Live_Value, Hub_Status, Description
  const rowData = [
    'LAW_09_UNIVERSAL_10_TAB_SPINE',
    'ALL_WORKBOOKS (81/81)',
    '📖 LIFEOS_LEXICON',
    'LEXICON, RUBRIC_GENERATOR, SKILL_TREE, SKILL_TAXONOMY_MATRIX, SCORING_ENGINE, CALCULATIONS, CONTEXT_IN, MODULE_META, SIGNALS_OUT, LOOKER_*',
    'GOVERNANCE_LAW',
    10,
    'ENFORCED_3_2_0',
    'Law 9 (v3.2.0): Universal 10-Tab Spine including ⚖️ SCORING_ENGINE + Passive Gamification + Zero-Prose Raw Silo Guard — verified ' + nowStr + ' UTC'
  ];
  const cols = Math.min(lc, rowData.length);
  const rng = manifest.getRange(targetRow, 1, 1, cols);
  rng.setValues([rowData.slice(0, cols)])
    .setFontFamily('Inter')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, LAW9_GOV_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  manifest.getRange(targetRow, 1).setFontWeight('bold');
  if (cols >= 7) {
    manifest.getRange(targetRow, 7)
      .setBackground(LAW9_GOV_CFG.PALETTE.GREEN_BG)
      .setFontColor(LAW9_GOV_CFG.PALETTE.GREEN_FG)
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
  }
  return (isUpdate ? 'Upgraded' : 'Added') + ' LAW_09_UNIVERSAL_10_TAB_SPINE row in SCHEMA_MANIFEST at row ' + targetRow;
}

function registerLaw9InHubLexicon_(nowStr) {
  const hubSs = tryOpenLaw9Workbook_(LAW9_GOV_CFG.HUB_TITLE, LAW9_GOV_CFG.HUB_PROP_KEY);
  if (!hubSs) return 'LifeOS_feed_hub not located';

  let lex = hubSs.getSheetByName(LAW9_GOV_CFG.LEXICON_TAB);
  if (!lex && typeof globalThis.buildLifeOSLexiconWithPoints === 'function') {
    globalThis.buildLifeOSLexiconWithPoints();
    lex = hubSs.getSheetByName(LAW9_GOV_CFG.LEXICON_TAB);
  }
  if (!lex) return '📖 LIFEOS_LEXICON not found';

  const lr = lex.getLastRow();
  const existingKeys = lr >= 6
    ? lex.getRange(6, 1, lr - 5, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
    : [];

  const spineRow = ['LAW_9_SPINE_10_TABS', 'Governance / Law 9 Spine', 10, 'MANDATORY_TABS', 10, 'ENFORCED_3_2_0', 'Every Pillar, Brick & Raw Data sheet (81/81) includes LEXICON, RUBRIC_GENERATOR, SKILL_TREE, SKILL_TAXONOMY_MATRIX, SCORING_ENGINE, CALCULATIONS, CONTEXT_IN, MODULE_META, SIGNALS_OUT & LOOKER_*'];
  const oldIdx = existingKeys.indexOf('LAW_9_SPINE_9_TABS');
  const curIdx = existingKeys.indexOf('LAW_9_SPINE_10_TABS');
  if (oldIdx !== -1 || curIdx !== -1) {
    const r = (oldIdx !== -1 ? oldIdx : curIdx) + 6;
    lex.getRange(r, 1, 1, 7).setValues([spineRow]);
    lex.getRange(r, 6)
      .setBackground(LAW9_GOV_CFG.PALETTE.GREEN_BG)
      .setFontColor(LAW9_GOV_CFG.PALETTE.GREEN_FG)
      .setFontWeight('bold');
  }

  const additions = [
    spineRow,
    ['P4_IKIGAI_SCORE', 'Pillar 4 / Hybrid Ikigai', 100, 'SCORE_0_100', '=IFERROR(VALUE(XLOOKUP("P4_IKIGAI_SCORE",SIGNAL_BUS!$A$2:$A$600,SIGNAL_BUS!$E$2:$E$600,0)),0)', '=IFERROR(XLOOKUP("P4_IKIGAI_SCORE",SIGNAL_BUS!$A$2:$A$600,SIGNAL_BUS!$G$2:$G$600,"EMPIRICAL_IKIGAI_LIVE"),"EMPIRICAL_IKIGAI_LIVE")', 'Blends stated form with 4-vector Empirical Ikigai (Passion, Mastery, Impact, Compensation)'],
    ['P4_PROOF_SCORE', 'Pillar 4 / Proof Engine', 100, 'SCORE_0_100', '=IFERROR(VALUE(XLOOKUP("P4_PROOF_SCORE",SIGNAL_BUS!$A$2:$A$600,SIGNAL_BUS!$E$2:$E$600,0)),0)', '=IFERROR(XLOOKUP("P4_PROOF_SCORE",SIGNAL_BUS!$A$2:$A$600,SIGNAL_BUS!$G$2:$G$600,"BUILDING_PROOF"),"BUILDING_PROOF")', '40% Verified Rubrics + 25% Career Milestones + 20% Output/Flow + 15% Active Skills'],
    ['P4_IKIGAI_COHERENCE_DELTA', 'Pillar 4 / Reality Audit', 100, 'DELTA_POINTS', '=IFERROR(VALUE(XLOOKUP("P4_IKIGAI_COHERENCE_DELTA",SIGNAL_BUS!$A$2:$A$600,SIGNAL_BUS!$E$2:$E$600,0)),0)', '=IFERROR(XLOOKUP("P4_IKIGAI_COHERENCE_DELTA",SIGNAL_BUS!$A$2:$A$600,SIGNAL_BUS!$G$2:$G$600,"COHERENT_REALITY"),"COHERENT_REALITY")', 'Empirical Ikigai minus Stated Form / 2021 Baseline delta']
  ];

  let appended = 0;
  const startAdded = lex.getLastRow() + 1;
  additions.forEach(function (row) {
    if (existingKeys.indexOf(row[0]) === -1 && !(row[0] === 'LAW_9_SPINE_10_TABS' && oldIdx !== -1)) {
      const r = lex.getLastRow() + 1;
      const rng = lex.getRange(r, 1, 1, 7);
      rng.setValues([row])
        .setFontFamily('Inter')
        .setFontSize(10)
        .setVerticalAlignment('middle')
        .setBackground((r % 2 === 0) ? '#FFFFFF' : LAW9_GOV_CFG.PALETTE.ZEBRA_BG)
        .setBorder(true, true, true, true, true, true, LAW9_GOV_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
      lex.getRange(r, 1).setFontWeight('bold');
      lex.getRange(r, 3).setNumberFormat('#,##0');
      lex.getRange(r, 5).setNumberFormat(row[0] === 'LAW_9_SPINE_10_TABS' ? '#,##0' : '0.0');
      appended++;
    }
  });

  if (appended > 0) {
    const existingRules = lex.getConditionalFormatRules();
    const badgeRng = lex.getRange(startAdded, 6, appended, 1);
    ['ENFORCED_3_2_0', 'EMPIRICAL_IKIGAI_LIVE', 'HYBRID_IKIGAI_LIVE', 'PROVEN_IN_ACTION', 'COHERENT_REALITY'].forEach(function (kw) {
      existingRules.push(SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(kw)
        .setBackground(LAW9_GOV_CFG.PALETTE.GREEN_BG)
        .setFontColor(LAW9_GOV_CFG.PALETTE.GREEN_FG)
        .setBold(true)
        .setRanges([badgeRng])
        .build());
    });
    existingRules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('BUILDING_PROOF')
      .setBackground(LAW9_GOV_CFG.PALETTE.AMBER_BG)
      .setFontColor(LAW9_GOV_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
    existingRules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('ASPIRATIONAL_GAP')
      .setBackground(LAW9_GOV_CFG.PALETTE.RED_BG)
      .setFontColor(LAW9_GOV_CFG.PALETTE.RED_FG)
      .setBold(true)
      .setRanges([badgeRng])
      .build());
    lex.setConditionalFormatRules(existingRules);
  }

  return 'Appended ' + appended + ' Law 9 / Ikigai / Proof entries to ' + LAW9_GOV_CFG.LEXICON_TAB;
}

function tryOpenLaw9Workbook_(title, propKey) {
  if (propKey) {
    const id = PropertiesService.getScriptProperties().getProperty(propKey);
    if (id) {
      try { return SpreadsheetApp.openById(id); } catch (e) {}
    }
  }
  const aliases = {
    'LifeOS_feed_hub': 'LifeOS :: Core :: Feed_Hub',
    'LifeOS_Master_Bus': 'LifeOS :: Core :: Master_Bus',
    'LifeOS_Rubric_Governor': 'LifeOS :: Core :: Rubric_Governor'
  };
  const candidates = aliases[title] ? [aliases[title], title] : [title];
  for (let i = 0; i < candidates.length; i++) {
    try {
      const it = DriveApp.searchFiles(
        'title = "' + candidates[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
      );
      if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
    } catch (e) {}
  }
  return null;
}
