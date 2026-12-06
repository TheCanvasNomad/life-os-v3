/**
 * ============================================================================
 * LIFE OS v3.0 — 🧩 Cognitive_Reasoning_Brick (IQ & CHC 4-DOMAIN ENGINE)
 * File: scripts/gas/deploy_cognitive_reasoning_brick.gs
 * Runtime: Google Apps Script / Antigravity
 * ============================================================================
 * Bound Canonical Workbook ID: 1y3TscDWGfA7JYIMiH7B8J9QJVpF89lKW06h15oKZkHQ
 * Parent Folder (LifeOS_v3_Control): 1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J
 *
 * Provisions / refreshes standalone 🧩 Cognitive_Reasoning_Brick (8 tabs):
 *   - 🧩 COGNITIVE_HUD (Unmerged executive dark-obsidian HUD, Sample-Calibrated
 *     Deviation IQ, 4-Domain Sub-IQs, Validity, Spread Flag, SPARKLINE bars &
 *     Read-Only Rubric Governor Symbiosis Cross-Check; zero merged cells)
 *   - Form Responses 1 (Standard Google Form intake: Timestamp, Respondent_ID, Q1..Q24)
 *   - Item_Bank (24 items across Gf, Gq, Gc, Gv; weights 1.0/1.5/2.5/4.0 = 52.0 max)
 *   - Scoring_Engine (100% dynamic ARRAYFORMULA + BYROW/MAP/LAMBDA, clamping [40,160])
 *   - Norm_Table (Dynamic N, mu, sigma over VALID rows + 7-band classification table)
 *   - CONTEXT_IN (6 Hub signals w/ bare #gid=387897381 auth trigger in F2)
 *   - MODULE_META & 📤 SIGNALS_OUT (4 normalized signals, TTL 168h)
 *
 * Also registers 🧩 Cognitive_Reasoning_Brick into:
 *   - LifeOS_feed_hub (MODULE_REGISTRY + SIGNAL_BUS w/ single bare auth trigger)
 *   - 🎛️ LifeOS_Rubric_Governor!🧱 BRICK_SCORING_RUBRIC under P0 (weight 8)
 *   - LifeOS_Master_Bus!WORKBOOK_DIRECTORY (ID_COGNITIVE_REASONING)
 * ============================================================================
 */

const COG_BRICK_CFG = {
  FOLDER_ID: '1cCrkeThYdMl4BOTI0ww8dhSxlpBPE53J', // LifeOS_v3_Control
  BRICK_ID: '1y3TscDWGfA7JYIMiH7B8J9QJVpF89lKW06h15oKZkHQ',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_SIGNAL_BUS_GID: '387897381',
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  MASTER_BUS_ID: '1Ti15qi_hkJ27LJ4VopZR5w5Gbo-MQw4xx_APh8KY5iQ',
  BRICK_TITLE: '🧩 Cognitive_Reasoning_Brick',
  COLORS: {
    DARK: '#0F172A',
    CARD: '#1E293B',
    BLUE: '#3B82F6',
    EMERALD: '#10B981',
    GOLD: '#F59E0B',
    CRIMSON: '#EF4444',
    VIOLET: '#8B5CF6',
    SLATE: '#F1F5F9',
    TINT_BLUE: '#EFF6FF',
    TINT_EMERALD: '#ECFDF5',
    TINT_GOLD: '#FEFCE8'
  }
};

function deployCognitiveReasoningBrick() {
  const ss = getOrCreateCognitiveBrick_();
  const ssId = ss.getId();
  PropertiesService.getScriptProperties().setProperty('COGNITIVE_BRICK_ID', ssId);

  buildFormResponsesTab_(ss);
  buildItemBankTab_(ss);
  buildNormTableTab_(ss);
  buildScoringEngineTab_(ss);
  buildCognitiveContextInTab_(ss);
  buildCognitiveHudTab_(ss);
  const sigSheet = buildCognitiveMetaAndSignalsTabs_(ss, ssId);

  const defSheet = ss.getSheetByName('Sheet1');
  if (defSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defSheet);
  }

  wireCognitiveBrickIntoHub_(ssId, ss.getUrl(), sigSheet.getSheetId());
  registerCognitiveBrickInRubricGovernor_();
  registerCognitiveBrickInMasterBus_(ssId);

  const errors = scanCogSpreadsheetForErrors_(ss);
  const report = {
    status: 'COGNITIVE_REASONING_BRICK_DEPLOYED',
    spreadsheetId: ssId,
    brickUrl: ss.getUrl(),
    maxWeightedPoints: 52.0,
    formulaErrors: errors,
    nextSteps: [
      '1. Link your 24-question Google Form (standard mode, non-Quiz) to the "Form Responses 1" tab.',
      '2. Verify/update Correct_Answer keys in Item_Bank!E2:E25 once the 24 form items are finalized.',
      '3. Click "Allow access" once on CONTEXT_IN!F2 and LifeOS_feed_hub!SIGNAL_BUS!E350.'
    ]
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function getOrCreateCognitiveBrick_() {
  if (COG_BRICK_CFG.BRICK_ID) {
    try {
      return SpreadsheetApp.openById(COG_BRICK_CFG.BRICK_ID);
    } catch (e) {
      Logger.log('Bound ID fallback search: ' + e.message);
    }
  }
  const files = DriveApp.searchFiles(
    'title = "' + COG_BRICK_CFG.BRICK_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (files.hasNext()) {
    return SpreadsheetApp.openById(files.next().getId());
  }
  const ss = SpreadsheetApp.create(COG_BRICK_CFG.BRICK_TITLE);
  try {
    DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(COG_BRICK_CFG.FOLDER_ID));
  } catch (e) {
    Logger.log('Folder move note: ' + e.message);
  }
  return ss;
}

function initCogSheet_(ss, name, color, hideGrid) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clear();
  sh.getCharts().forEach(function (c) { sh.removeChart(c); });
  sh.setHiddenGridlines(Boolean(hideGrid));
  if (color) sh.setTabColor(color);
  return sh;
}

/**
 * TAB: Form Responses 1 (Standard Google Form destination tab: A=Timestamp, B=Respondent_ID, C:Z=Q1..Q24)
 */
function buildFormResponsesTab_(ss) {
  const sh = initCogSheet_(ss, 'Form Responses 1', COG_BRICK_CFG.COLORS.SLATE, false);
  const headers = ['Timestamp', 'Respondent_ID'];
  for (let q = 1; q <= 24; q++) {
    headers.push('Q' + q);
  }
  sh.getRange(1, 1, 1, 26).setValues([headers])
    .setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(1);
}

/**
 * TAB: Item_Bank (A2:F25 -> Item_ID, Domain, Tier, Weight, Correct_Answer, Baseline_Check)
 * Each domain has 6 items: 1.0 + 1.5 + 1.5 + 2.5 + 2.5 + 4.0 = 13.0 pts (52.0 pts total)
 */
function buildItemBankTab_(ss) {
  const sh = initCogSheet_(ss, 'Item_Bank', COG_BRICK_CFG.COLORS.VIOLET, true);
  sh.getRange(1, 1, 1, 6).setValues([[
    'Item_ID', 'Domain', 'Tier', 'Weight', 'Correct_Answer', 'Baseline_Check'
  ]]).setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(1);

  const spec = [
    ['Q1',  'Gf', 1, 1.0, 'C',  'YES'],
    ['Q2',  'Gf', 2, 1.5, 'B',  'NO'],
    ['Q3',  'Gf', 2, 1.5, 'D',  'NO'],
    ['Q4',  'Gf', 3, 2.5, 'A',  'NO'],
    ['Q5',  'Gf', 3, 2.5, 'C',  'NO'],
    ['Q6',  'Gf', 4, 4.0, 'B',  'NO'],
    ['Q7',  'Gq', 1, 1.0, 'B',  'YES'],
    ['Q8',  'Gq', 2, 1.5, '87', 'NO'],
    ['Q9',  'Gq', 2, 1.5, 'A',  'NO'],
    ['Q10', 'Gq', 3, 2.5, 'C',  'NO'],
    ['Q11', 'Gq', 3, 2.5, 'D',  'NO'],
    ['Q12', 'Gq', 4, 4.0, 'A',  'NO'],
    ['Q13', 'Gc', 1, 1.0, 'D',  'YES'],
    ['Q14', 'Gc', 2, 1.5, 'A',  'NO'],
    ['Q15', 'Gc', 2, 1.5, 'C',  'NO'],
    ['Q16', 'Gc', 3, 2.5, 'B',  'NO'],
    ['Q17', 'Gc', 3, 2.5, 'D',  'NO'],
    ['Q18', 'Gc', 4, 4.0, 'A',  'NO'],
    ['Q19', 'Gv', 1, 1.0, 'B',  'YES'],
    ['Q20', 'Gv', 2, 1.5, 'C',  'NO'],
    ['Q21', 'Gv', 2, 1.5, 'A',  'NO'],
    ['Q22', 'Gv', 3, 2.5, 'D',  'NO'],
    ['Q23', 'Gv', 3, 2.5, 'B',  'NO'],
    ['Q24', 'Gv', 4, 4.0, '54', 'NO']
  ];

  sh.getRange(2, 1, spec.length, 6).setValues(spec);
  sh.getRange('D2:D25').setNumberFormat('0.0');
  sh.getRange('A26:F26').setValues([[
    'TOTAL', '4 Domains', '24 Items', '=SUM(D2:D25)',
    'Update keys in Col E to match Form options', '4 Baselines'
  ]]).setBackground(COG_BRICK_CFG.COLORS.TINT_BLUE).setFontWeight('bold');
  sh.getRange('D26').setNumberFormat('0.0');
}

/**
 * TAB: Norm_Table
 */
function buildNormTableTab_(ss) {
  const sh = initCogSheet_(ss, 'Norm_Table', COG_BRICK_CFG.COLORS.BLUE, true);
  const se = 'Scoring_Engine';

  sh.getRange(1, 1, 5, 2).setValues([
    ['Overall_Sample_Metric', 'Value'],
    ['Valid_Sample_N', `=COUNTIF(${se}!$AG$2:$AG, "VALID")`],
    ['Sample_Mean_Mu', `=IF(B2>0, AVERAGEIF(${se}!$AG$2:$AG, "VALID", ${se}!$AE$2:$AE), 26.0)`],
    ['Sample_SD_Sigma', `=IF(B2>1, STDEV.S(FILTER(${se}!$AE$2:$AE, ${se}!$AG$2:$AG="VALID")), 8.5)`],
    ['Max_Weighted_Points', '=Item_Bank!D26']
  ]);
  sh.getRange('A1:B1').setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('B2').setNumberFormat('0');
  sh.getRange('B3:B5').setNumberFormat('0.00');

  sh.getRange(1, 4, 5, 5).setValues([
    ['Domain_Stat', 'Gf (AA)', 'Gq (AB)', 'Gc (AC)', 'Gv (AD)'],
    ['Valid_N', '=B2', '=B2', '=B2', '=B2'],
    ['Domain_Mean_Mu',
      `=IF($B$2>0, AVERAGEIF(${se}!$AG$2:$AG, "VALID", ${se}!$AA$2:$AA), 6.5)`,
      `=IF($B$2>0, AVERAGEIF(${se}!$AG$2:$AG, "VALID", ${se}!$AB$2:$AB), 6.5)`,
      `=IF($B$2>0, AVERAGEIF(${se}!$AG$2:$AG, "VALID", ${se}!$AC$2:$AC), 6.5)`,
      `=IF($B$2>0, AVERAGEIF(${se}!$AG$2:$AG, "VALID", ${se}!$AD$2:$AD), 6.5)`
    ],
    ['Domain_SD_Sigma',
      `=IF($B$2>1, STDEV.S(FILTER(${se}!$AA$2:$AA, ${se}!$AG$2:$AG="VALID")), 2.5)`,
      `=IF($B$2>1, STDEV.S(FILTER(${se}!$AB$2:$AB, ${se}!$AG$2:$AG="VALID")), 2.5)`,
      `=IF($B$2>1, STDEV.S(FILTER(${se}!$AC$2:$AC, ${se}!$AG$2:$AG="VALID")), 2.5)`,
      `=IF($B$2>1, STDEV.S(FILTER(${se}!$AD$2:$AD, ${se}!$AG$2:$AG="VALID")), 2.5)`
    ],
    ['Domain_Max_Pts',
      '=SUMIF(Item_Bank!$B$2:$B$25, "Gf", Item_Bank!$D$2:$D$25)',
      '=SUMIF(Item_Bank!$B$2:$B$25, "Gq", Item_Bank!$D$2:$D$25)',
      '=SUMIF(Item_Bank!$B$2:$B$25, "Gc", Item_Bank!$D$2:$D$25)',
      '=SUMIF(Item_Bank!$B$2:$B$25, "Gv", Item_Bank!$D$2:$D$25)'
    ]
  ]);
  sh.getRange('D1:H1').setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.getRange('E2:H2').setNumberFormat('0');
  sh.getRange('E3:H5').setNumberFormat('0.00');

  sh.getRange(7, 1, 8, 3).setValues([
    ['IQ_Floor', 'Classification_Tier', 'SD_Band_Notes'],
    [0,   'Extremely Low', '< 70 (-2.0+ SD)'],
    [70,  'Borderline',    '70–79 (-2.0 to -1.33 SD)'],
    [80,  'Low Average',   '80–89 (-1.33 to -0.67 SD)'],
    [90,  'Average',       '90–109 (-0.67 to +0.67 SD)'],
    [110, 'High Average',  '110–119 (+0.67 to +1.33 SD)'],
    [120, 'Superior',      '120–129 (+1.33 to +2.0 SD)'],
    [130, 'Very Superior', '130+ (+2.0+ SD)']
  ]);
  sh.getRange('A7:C7').setBackground(COG_BRICK_CFG.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');
}

/**
 * TAB: Scoring_Engine (100% Dynamic ARRAYFORMULA + BYROW/MAP/LAMBDA from Row 2)
 */
function buildScoringEngineTab_(ss) {
  const sh = initCogSheet_(ss, 'Scoring_Engine', COG_BRICK_CFG.COLORS.EMERALD, true);

  const headers = [
    'Timestamp', 'Respondent_ID',
    'Q1_Pts', 'Q2_Pts', 'Q3_Pts', 'Q4_Pts', 'Q5_Pts', 'Q6_Pts',
    'Q7_Pts', 'Q8_Pts', 'Q9_Pts', 'Q10_Pts', 'Q11_Pts', 'Q12_Pts',
    'Q13_Pts', 'Q14_Pts', 'Q15_Pts', 'Q16_Pts', 'Q17_Pts', 'Q18_Pts',
    'Q19_Pts', 'Q20_Pts', 'Q21_Pts', 'Q22_Pts', 'Q23_Pts', 'Q24_Pts',
    'Gf_Score', 'Gq_Score', 'Gc_Score', 'Gv_Score',
    'Weighted_Total', 'Baseline_Hits', 'Validity_Status',
    'Overall_Z', 'Deviation_IQ', 'Sample_Percentile', 'Classification_Tier', 'Calibration_Flag',
    'Gf_Z', 'Gf_IQ', 'Gq_Z', 'Gq_IQ', 'Gc_Z', 'Gc_IQ', 'Gv_Z', 'Gv_IQ',
    'Domain_Spread_Pts'
  ];

  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(1);

  const fr = `'Form Responses 1'`;
  const ib = 'Item_Bank';
  const nt = 'Norm_Table';

  sh.getRange('A2').setFormula(`=ARRAYFORMULA(IF(${fr}!A2:A="", "", ${fr}!A2:B))`);
  sh.getRange('C2').setFormula(`=ARRAYFORMULA(IF(${fr}!A2:A="", "", IF(UPPER(TRIM(TO_TEXT(${fr}!C2:Z)))=TRANSPOSE(UPPER(TRIM(TO_TEXT(${ib}!$E$2:$E$25)))), TRANSPOSE(${ib}!$D$2:$D$25), 0)))`);
  sh.getRange('AA2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", BYROW(C2:H, LAMBDA(r, SUM(r)))))`);
  sh.getRange('AB2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", BYROW(I2:N, LAMBDA(r, SUM(r)))))`);
  sh.getRange('AC2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", BYROW(O2:T, LAMBDA(r, SUM(r)))))`);
  sh.getRange('AD2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", BYROW(U2:Z, LAMBDA(r, SUM(r)))))`);
  sh.getRange('AE2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", AA2:AA + AB2:AB + AC2:AC + AD2:AD))`);
  sh.getRange('AF2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", (C2:C>0)*1 + (I2:I>0)*1 + (O2:O>0)*1 + (U2:U>0)*1))`);
  sh.getRange('AG2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(AF2:AF>=3, "VALID", "INVALID - BASELINE FAIL")))`);
  sh.getRange('AH2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(${nt}!$B$4>0, (AE2:AE - ${nt}!$B$3)/${nt}!$B$4, 0)))`);
  sh.getRange('AI2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(100 + 15*AH2:AH < 40, 40, IF(100 + 15*AH2:AH > 160, 160, ROUND(100 + 15*AH2:AH, 1)))))`);
  sh.getRange('AJ2').setFormula(`=MAP(A2:A, AG2:AG, AE2:AE, LAMBDA(v_ts, v_st, v_sc, IF(v_ts="", "", IF(v_st="VALID", IFERROR(PERCENTRANK(FILTER($AE$2:$AE, $AG$2:$AG="VALID"), v_sc, 3), 0.5), ""))))`);
  sh.getRange('AK2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(AG2:AG="VALID", VLOOKUP(AI2:AI, ${nt}!$A$8:$B$14, 2, TRUE), "INVALIDATED")))`);
  sh.getRange('AL2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(${nt}!$B$2<30, "PROVISIONAL (N<30)", "CALIBRATED")))`);
  sh.getRange('AM2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(${nt}!$E$4>0, (AA2:AA - ${nt}!$E$3)/${nt}!$E$4, 0)))`);
  sh.getRange('AN2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(100 + 15*AM2:AM < 40, 40, IF(100 + 15*AM2:AM > 160, 160, ROUND(100 + 15*AM2:AM, 1)))))`);
  sh.getRange('AO2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(${nt}!$F$4>0, (AB2:AB - ${nt}!$F$3)/${nt}!$F$4, 0)))`);
  sh.getRange('AP2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(100 + 15*AO2:AO < 40, 40, IF(100 + 15*AO2:AO > 160, 160, ROUND(100 + 15*AO2:AO, 1)))))`);
  sh.getRange('AQ2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(${nt}!$G$4>0, (AC2:AC - ${nt}!$G$3)/${nt}!$G$4, 0)))`);
  sh.getRange('AR2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(100 + 15*AQ2:AQ < 40, 40, IF(100 + 15*AQ2:AQ > 160, 160, ROUND(100 + 15*AQ2:AQ, 1)))))`);
  sh.getRange('AS2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(${nt}!$H$4>0, (AD2:AD - ${nt}!$H$3)/${nt}!$H$4, 0)))`);
  sh.getRange('AT2').setFormula(`=ARRAYFORMULA(IF(A2:A="", "", IF(100 + 15*AS2:AS < 40, 40, IF(100 + 15*AS2:AS > 160, 160, ROUND(100 + 15*AS2:AS, 1)))))`);
  sh.getRange('AU2').setFormula(`=MAP(A2:A, AN2:AN, AP2:AP, AR2:AR, AT2:AT, LAMBDA(v_ts, v_gf, v_gq, v_gc, v_gv, IF(v_ts="", "", ROUND(MAX(v_gf, v_gq, v_gc, v_gv)-MIN(v_gf, v_gq, v_gc, v_gv), 1))))`);

  sh.getRange('C2:AE250').setNumberFormat('0.0');
  sh.getRange('AH2:AH250').setNumberFormat('0.00');
  sh.getRange('AI2:AI250').setNumberFormat('0.0');
  sh.getRange('AJ2:AJ250').setNumberFormat('0.0%');
  sh.getRange('AM2:AU250').setNumberFormat('0.0');
}

/**
 * TAB: CONTEXT_IN (Subscribes to LifeOS_feed_hub!SIGNAL_BUS with bare F2 auth trigger)
 */
function buildCognitiveContextInTab_(ss) {
  const sh = initCogSheet_(ss, 'CONTEXT_IN', COG_BRICK_CFG.COLORS.BLUE, true);
  const hubUrl = 'https://docs.google.com/spreadsheets/d/' + COG_BRICK_CFG.HUB_ID + '/edit#gid=' + COG_BRICK_CFG.HUB_SIGNAL_BUS_GID;

  sh.getRange(1, 1, 1, 6).setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_Score_0_100', 'State_Tag', 'Freshness_Status', 'Hub_Auth_Trigger'
  ]]).setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(1);

  const keys = [
    'RUBRIC_MASTER_SCORE',
    'RUBRIC_MULTIPLIER_NET',
    'RUBRIC_PRIORITY_QUEST',
    'SABOTEUR_HIJACK_RISK',
    'FLOW_COHERENCE',
    'ACUTE_STRESS'
  ];

  for (let i = 0; i < keys.length; i++) {
    const r = 2 + i;
    const authFormula = i === 0
      ? `=IMPORTRANGE("${hubUrl}","SIGNAL_BUS!A1")`
      : '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")';
    sh.getRange(r, 1, 1, 6).setValues([[
      keys[i],
      `=IFERROR(XLOOKUP(A${r}, IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$A$2:$A$380"), IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$E$2:$E$380"), ""), "")`,
      `=IFERROR(VALUE(XLOOKUP(A${r}, IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$A$2:$A$380"), IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$F$2:$F$380"), "")), "")`,
      `=IFERROR(XLOOKUP(A${r}, IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$A$2:$A$380"), IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$G$2:$G$380"), "AWAITING_AUTH"), "AWAITING_AUTH")`,
      `=IFERROR(XLOOKUP(A${r}, IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$A$2:$A$380"), IMPORTRANGE("${hubUrl}","SIGNAL_BUS!$J$2:$J$380"), "AWAITING_AUTH"), "AWAITING_AUTH")`,
      authFormula
    ]]);
  }
}

/**
 * TAB: 🧩 COGNITIVE_HUD (Zero Merged Cells, Full-Row Styled Banners)
 */
function buildCognitiveHudTab_(ss) {
  const sh = initCogSheet_(ss, '🧩 COGNITIVE_HUD', COG_BRICK_CFG.COLORS.DARK, true);

  sh.getRange('A1').setValue('🧩 LIFE OS v3.0 — SAMPLE-CALIBRATED COGNITIVE REASONING & DEVIATION IQ HUD');
  sh.getRange('A1:G1')
    .setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF')
    .setFontSize(13).setFontWeight('bold').setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 38);

  sh.getRange('A2').setValue('Psychometric Guardrail: Sample-Calibrated Cognitive Reasoning Index (mu=100, sigma=15) — NOT a clinical WAIS/Stanford-Binet instrument or measure of fixed genetic destiny.');
  sh.getRange('A2:G2')
    .setBackground(COG_BRICK_CFG.COLORS.TINT_GOLD).setFontStyle('italic')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  const se = 'Scoring_Engine';
  const nt = 'Norm_Table';
  const ctx = 'CONTEXT_IN';

  sh.getRange(4, 1, 1, 7).setValues([[
    'Latest Deviation IQ', 'Weighted Score (/52)', 'Classification Tier',
    'Validity Status', 'Calibration Flag', 'Domain Spread (Pts)', 'Profile Balance'
  ]]).setBackground(COG_BRICK_CFG.COLORS.SLATE).setFontWeight('bold').setWrap(true);

  sh.getRange(5, 1, 1, 7).setFormulas([[
    `=IF(${nt}!$B$2=0, 100.0, INDEX(FILTER(${se}!$AI$2:$AI, ${se}!$AG$2:$AG="VALID"), ${nt}!$B$2))`,
    `=IF(${nt}!$B$2=0, 0, INDEX(FILTER(${se}!$AE$2:$AE, ${se}!$AG$2:$AG="VALID"), ${nt}!$B$2))`,
    `=IF(${nt}!$B$2=0, "AWAITING RUN #1", INDEX(FILTER(${se}!$AK$2:$AK, ${se}!$AG$2:$AG="VALID"), ${nt}!$B$2))`,
    `=IFERROR(LET(v_arr, FILTER(${se}!$AG$2:$AG, LEN(${se}!$AG$2:$AG)>0), INDEX(v_arr, ROWS(v_arr))), "UNLOGGED")`,
    `=IF(${nt}!$B$2<30, "PROVISIONAL (N=" & ${nt}!$B$2 & "<30)", "CALIBRATED (N=" & ${nt}!$B$2 & ")")`,
    `=IF(${nt}!$B$2=0, 0, INDEX(FILTER(${se}!$AU$2:$AU, ${se}!$AG$2:$AG="VALID"), ${nt}!$B$2))`,
    `=IF(F5>=15, "⚠️ SKEWED (>=1 SD SPREAD)", "✅ BALANCED PROFILE")`
  ]]).setFontSize(11).setFontWeight('bold');
  sh.getRange('A5:B5').setNumberFormat('0.0');
  sh.getRange('F5').setNumberFormat('0.0');

  sh.getRange(7, 1, 1, 7).setValues([[
    'CHC Reasoning Domain', 'Items & Max Pts', 'Latest Raw Pts', 'Domain Sub-IQ', 'Sub-IQ Gauge', 'Domain Focus', 'Status'
  ]]).setBackground(COG_BRICK_CFG.COLORS.CARD).setFontColor('#FFFFFF').setFontWeight('bold');

  const domains = [
    ['Gf — Fluid & Matrix Reasoning', 'Q1–Q6 (13.0 pts)', 'AA', 'AN', '#3B82F6', 'Abstract pattern induction & novel rule synthesis'],
    ['Gq — Quantitative & Series Logic', 'Q7–Q12 (13.0 pts)', 'AB', 'AP', '#10B981', 'Numerical sequences, ratios & algebraic traps'],
    ['Gc — Verbal & Deductive Logic', 'Q13–Q18 (13.0 pts)', 'AC', 'AR', '#8B5CF6', 'Syllogisms, ciphers & positional inference'],
    ['Gv — Spatial & 3D Visualization', 'Q19–Q24 (13.0 pts)', 'AD', 'AT', '#F59E0B', 'Mental rotation, cube nets & 3D surface math']
  ];

  for (let i = 0; i < domains.length; i++) {
    const r = 8 + i;
    const d = domains[i];
    sh.getRange(r, 1, 1, 7).setValues([[
      d[0],
      d[1],
      `=IF(${nt}!$B$2=0, 0, INDEX(FILTER(${se}!$${d[2]}$2:$${d[2]}, ${se}!$AG$2:$AG="VALID"), ${nt}!$B$2))`,
      `=IF(${nt}!$B$2=0, 100.0, INDEX(FILTER(${se}!$${d[3]}$2:$${d[3]}, ${se}!$AG$2:$AG="VALID"), ${nt}!$B$2))`,
      `=SPARKLINE(D${r}, {"charttype","bar";"max",160;"color1","${d[4]}"})`,
      d[5],
      `=IF(D${r}>=115,"STRONG",IF(D${r}>=85,"BASELINE","FOCUS"))`
    ]]);
  }
  sh.getRange('C8:D11').setNumberFormat('0.0');

  sh.getRange('A14').setValue('🎛️ RUBRIC GOVERNOR & COGNITIVE SYMBIOSIS CROSS-CHECK (READ-ONLY)');
  sh.getRange('A14:G14')
    .setBackground(COG_BRICK_CFG.COLORS.CARD).setFontColor('#FFFFFF')
    .setFontWeight('bold').setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  sh.getRange(15, 1, 1, 4).setValues([[
    'Rubric Master Score', 'Rubric Priority Quest', 'Saboteur Hijack Risk', 'Cognitive State Advisory'
  ]]).setBackground(COG_BRICK_CFG.COLORS.SLATE).setFontWeight('bold');

  sh.getRange(16, 1, 1, 4).setFormulas([[
    `=LET(v_s, IFERROR(XLOOKUP("RUBRIC_MASTER_SCORE", ${ctx}!$A$2:$A$15, ${ctx}!$C$2:$C$15, ""), ""), IF(ISNUMBER(v_s), v_s, IFERROR(VALUE(v_s), 0)))`,
    `=LET(v_q, IFERROR(XLOOKUP("RUBRIC_PRIORITY_QUEST", ${ctx}!$A$2:$A$15, ${ctx}!$B$2:$B$15, ""), ""), IF(v_q="", "UNLINKED", v_q))`,
    `=LET(v_r, IFERROR(XLOOKUP("SABOTEUR_HIJACK_RISK", ${ctx}!$A$2:$A$15, ${ctx}!$C$2:$C$15, ""), ""), IF(ISNUMBER(v_r), v_r, IFERROR(VALUE(v_r), 0)))`,
    `=IF(C16>=60, "⚠️ High Saboteur Hijack Risk ("&TEXT(C16,"0.0")&"%) — defer high-stakes retests until stress settles", "✅ Cognitive baseline clear for deep analytical sprints")`
  ]]);

  ss.setActiveSheet(sh);
  ss.moveActiveSheet(1);
}

/**
 * TABS: MODULE_META & 📤 SIGNALS_OUT
 */
function buildCognitiveMetaAndSignalsTabs_(ss, ssId) {
  const meta = initCogSheet_(ss, 'MODULE_META', COG_BRICK_CFG.COLORS.VIOLET, true);
  meta.getRange(1, 1, 7, 3).setValues([
    ['Field', 'Value', 'Notes'],
    ['Brick_Name', 'Cognitive_Reasoning_Brick', '24-Item CHC 4-Domain (Gf/Gq/Gc/Gv) Sample-Calibrated Deviation IQ Brick'],
    ['Registry_Key', 'ID_COGNITIVE_REASONING', 'Bound key in LifeOS_feed_hub & LifeOS_Master_Bus'],
    ['Spreadsheet_ID', ssId, 'Live workbook ID inside LifeOS_v3_Control'],
    ['Signals_Published', 'COG_DEVIATION_IQ, COG_WEIGHTED_SCORE, COG_DOMAIN_SPREAD, COG_CALIBRATION_STATUS', 'Exported via 📤 SIGNALS_OUT'],
    ['Context_Subscribed', 'RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET, RUBRIC_PRIORITY_QUEST, SABOTEUR_HIJACK_RISK, FLOW_COHERENCE, ACUTE_STRESS', 'Subscribed via CONTEXT_IN'],
    ['Last_Synced', '=NOW()', 'Dynamic live formula timestamp']
  ]);

  const sig = initCogSheet_(ss, '📤 SIGNALS_OUT', COG_BRICK_CFG.COLORS.BLUE, true);
  sig.getRange(1, 1, 1, 10).setValues([[
    'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
    'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
  ]]).setBackground(COG_BRICK_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');
  sig.setFrozenRows(1);

  const hud = `'🧩 COGNITIVE_HUD'`;
  sig.getRange(2, 1, 4, 10).setValues([
    ['COG_DEVIATION_IQ', 'Cognitive_Reasoning_Brick', '🧩', 'P0_Wisdom / I', `=${hud}!A5`, `=ROUND(MAX(0,MIN(100,((${hud}!A5-40)/120)*100)),1)`, `=${hud}!E5`, '=NOW()', 168, 'Sample-calibrated Deviation IQ (mu=100, sigma=15)'],
    ['COG_WEIGHTED_SCORE', 'Cognitive_Reasoning_Brick', '🎯', 'P0_Wisdom / I', `=${hud}!B5`, `=ROUND(MAX(0,MIN(100,(${hud}!B5/52)*100)),1)`, `=${hud}!D5`, '=NOW()', 168, 'Weighted total score out of 52.0 max points'],
    ['COG_DOMAIN_SPREAD', 'Cognitive_Reasoning_Brick', '⚖️', 'P0_Wisdom / I', `=${hud}!F5`, `=ROUND(MAX(0,MIN(100,100-(${hud}!F5*2))),1)`, `=${hud}!G5`, '=NOW()', 168, 'MAX-MIN sub-IQ spread across Gf, Gq, Gc, Gv'],
    ['COG_CALIBRATION_STATUS', 'Cognitive_Reasoning_Brick', '📏', 'P0_Wisdom / I', `=${hud}!E5`, `=IF(Norm_Table!B2>=30, 100, ROUND((Norm_Table!B2/30)*100, 1))`, `=${hud}!E5`, '=NOW()', 168, 'PROVISIONAL (N<30) vs CALIBRATED sample status']
  ]);
  return sig;
}

function wireCognitiveBrickIntoHub_(ssId, url, sigGid) {
  const hub = SpreadsheetApp.openById(COG_BRICK_CFG.HUB_ID);
  const sigUrl = 'https://docs.google.com/spreadsheets/d/' + ssId + '/edit#gid=' + sigGid;

  const reg = hub.getSheetByName('MODULE_REGISTRY');
  if (reg) {
    const names = reg.getRange(2, 1, Math.max(1, reg.getLastRow() - 1), 1).getValues().flat();
    if (names.indexOf('Cognitive_Reasoning_Brick') === -1) {
      reg.appendRow([
        'Cognitive_Reasoning_Brick', '🧩', 'Pillar 0 Wisdom & Intellect / I',
        'On Assessment Run (TTL: 168h)', 'ACTIVE', ssId,
        'COG_DEVIATION_IQ, COG_WEIGHTED_SCORE, COG_DOMAIN_SPREAD, COG_CALIBRATION_STATUS',
        'RUBRIC_MASTER_SCORE, RUBRIC_MULTIPLIER_NET, RUBRIC_PRIORITY_QUEST, SABOTEUR_HIJACK_RISK, FLOW_COHERENCE, ACUTE_STRESS',
        Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC', url
      ]);
    }
  }

  const bus = hub.getSheetByName('SIGNAL_BUS');
  if (bus) {
    const existingKeys = bus.getRange(2, 1, Math.max(1, bus.getLastRow() - 1), 1).getValues().flat();
    const outSpecs = [
      ['COG_DEVIATION_IQ', '🧩'],
      ['COG_WEIGHTED_SCORE', '🎯'],
      ['COG_DOMAIN_SPREAD', '⚖️'],
      ['COG_CALIBRATION_STATUS', '📏']
    ];
    let firstRow = bus.getLastRow() + 1;
    let r = firstRow;
    outSpecs.forEach(function (spec, idx) {
      if (existingKeys.indexOf(spec[0]) === -1) {
        const srcRow = 2 + idx;
        const colE = idx === 0
          ? `=IMPORTRANGE("${sigUrl}","'📤 SIGNALS_OUT'!E${srcRow}")`
          : `=IFERROR(IMPORTRANGE("${sigUrl}","'📤 SIGNALS_OUT'!E${srcRow}"),"")`;
        bus.getRange(r, 1, 1, 10).setValues([[
          spec[0], 'Cognitive_Reasoning_Brick', spec[1], 'P0_Wisdom / I',
          colE,
          `=IFERROR(IMPORTRANGE("${sigUrl}","'📤 SIGNALS_OUT'!F${srcRow}"),"")`,
          `=IFERROR(IMPORTRANGE("${sigUrl}","'📤 SIGNALS_OUT'!G${srcRow}"),"AWAITING_AUTH")`,
          `=IFERROR(IMPORTRANGE("${sigUrl}","'📤 SIGNALS_OUT'!H${srcRow}"),"")`,
          `=IFERROR(IMPORTRANGE("${sigUrl}","'📤 SIGNALS_OUT'!I${srcRow}"),168)`,
          `=IF(ISERROR($E$${firstRow}),"AWAITING_AUTH",IF(H${r}="","PENDING",IF(ISNUMBER(H${r}),IF(((NOW()-H${r})*24)>I${r},"STALE","FRESH"),"LIVE")))`
        ]]);
        r++;
      }
    });
  }
}

function registerCognitiveBrickInRubricGovernor_() {
  const gov = SpreadsheetApp.openById(COG_BRICK_CFG.GOV_ID);
  const brickTab = gov.getSheetByName('🧱 BRICK_SCORING_RUBRIC');
  if (!brickTab) return;

  const names = brickTab.getRange(4, 1, Math.max(1, brickTab.getLastRow() - 3), 1).getValues().flat();
  if (names.indexOf('Cognitive_Reasoning_Brick') === -1) {
    const r = brickTab.getLastRow() + 1;
    const hTab = `'📡 HUB_SIGNAL_INGEST'`;
    brickTab.getRange(r, 1, 1, 10).setValues([[
      'Cognitive_Reasoning_Brick',
      'P0',
      'COG_DEVIATION_IQ',
      `=IF(ISERROR(${hTab}!$A$2),"AWAITING_AUTH",IFERROR(XLOOKUP(C${r},${hTab}!$A$3:$A$380,${hTab}!$J$3:$J$380,"UNLINKED"),"UNLINKED"))`,
      8,
      `=IF(ISERROR(${hTab}!$A$2),"",IFERROR(XLOOKUP(C${r},${hTab}!$A$3:$A$380,${hTab}!$E$3:$E$380,""),""))`,
      `=IF(ISERROR(${hTab}!$A$2),"",IFERROR(LET(v_n,XLOOKUP(C${r},${hTab}!$A$3:$A$380,${hTab}!$F$3:$F$380,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))`,
      `=IF(NOT(ISNUMBER(G${r})),1,IF(OR(D${r}="FRESH",D${r}="LIVE",D${r}="ACTIVE"),1,0.85))`,
      `=IF(NOT(ISNUMBER(G${r})),0,ROUND(G${r}*E${r}*H${r},2))`,
      `=IF(NOT(ISNUMBER(G${r})),"",SPARKLINE(G${r},{"charttype","bar";"max",100;"color1",IF(G${r}>=65,"#10B981",IF(G${r}>=40,"#F59E0B","#EF4444"))}))`
    ]]);
  }
}

function registerCognitiveBrickInMasterBus_(ssId) {
  const bus = SpreadsheetApp.openById(COG_BRICK_CFG.MASTER_BUS_ID);
  const dir = bus.getSheetByName('WORKBOOK_DIRECTORY');
  if (!dir) return;
  const keys = dir.getRange(2, 1, Math.max(1, dir.getLastRow() - 1), 1).getValues().flat();
  if (keys.indexOf('ID_COGNITIVE_REASONING') === -1) {
    dir.appendRow([
      'ID_COGNITIVE_REASONING',
      COG_BRICK_CFG.BRICK_TITLE,
      'HUB_SIGNAL_RELAY',
      '🧩 COGNITIVE_HUD',
      '📤 SIGNALS_OUT',
      'Pillar 0 / CHC 4-Domain (Gf/Gq/Gc/Gv) Sample-Calibrated Deviation IQ Engine',
      ssId
    ]);
  }
}

function scanCogSpreadsheetForErrors_(ss) {
  const tokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', 'Err:'];
  const out = [];
  ss.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let t = 0; t < tokens.length; t++) {
          if (s.indexOf(tokens[t]) !== -1 && s.indexOf('Allow access') === -1) {
            out.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
          }
        }
      }
    }
  });
  return out;
}
