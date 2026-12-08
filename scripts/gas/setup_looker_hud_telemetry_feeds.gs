/**
 * ============================================================================
 * LIFE OS v3.1 — LOOKER STUDIO HUD TELEMETRY FEED & CALCULATED-FIELD PACK
 * File: setup_looker_hud_telemetry_feeds.gs
 * Targets: LifeOS_feed_hub & 🛠️ Pillar_4_Skills_Mission
 * Hardened Edition:
 *   - Eliminates #REF! array-overwrite collision in LOOKER_HUD_LAW9_PROOF_XP
 *     using a single atomic LET/QUERY/HSTACK dynamic array formula in A2
 *   - Covers expanded SIGNAL_BUS!A2:H600 (all 81 Law 9 workbooks = 164 rows)
 *   - Guarantees strictly numeric Raw_Value & Normalized_Score_0_100 columns
 *     for Looker Studio numeric schema stability
 *   - Live =NOW() timestamps and clean 0.0 / +0.0;-0.0;0.0 formats on Pillar 4
 * ============================================================================
 */

const LOOKER_HUD_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  P4_TITLE: '🛠️ Pillar_4_Skills_Mission',
  P4_PROP_KEY: 'PILLAR_4_ID',
  HUB_LOOKER_TAB: 'LOOKER_HUD_LAW9_PROOF_XP',
  P4_LOOKER_TAB: 'LOOKER_P4_IKIGAI_AUDIT',
  PALETTE: {
    HEADER_BG: '#16213E',
    HEADER_FG: '#FFFFFF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1'
  }
};

function setupLookerHudTelemetryFeeds() {
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');
  const hubRes = buildHubHudLookerFeed_(nowStr);
  const p4Res = buildP4IkigaiLookerFeed_(nowStr);

  const lookerCalculatedFields = {
    Proof_Ratio_Pct: 'CASE WHEN EMPIRICAL_IKIGAI_SCORE > 0 THEN ROUND((P4_PROOF_SCORE / EMPIRICAL_IKIGAI_SCORE) * 100, 1) ELSE 0 END',
    Abs_Coherence_Drift: 'ABS(P4_IKIGAI_COHERENCE_DELTA)',
    Reality_Drift_Band: 'CASE WHEN ABS(P4_IKIGAI_COHERENCE_DELTA) <= 15 THEN "COHERENT_REALITY" WHEN P4_IKIGAI_COHERENCE_DELTA > 15 THEN "DATA_EXCEEDS_STATED" ELSE "ASPIRATIONAL_GAP" END',
    Proof_Maturity_Tier: 'CASE WHEN Normalized_Score_0_100 >= 70 THEN "PROVEN_IN_ACTION" WHEN Normalized_Score_0_100 >= 45 THEN "BUILDING_PROOF" ELSE "SEEDING" END'
  };

  SpreadsheetApp.flush();

  const report = {
    status: 'LOOKER_HUD_FEEDS_READY',
    timestampUtc: nowStr,
    hubFeed: hubRes,
    pillar4Feed: p4Res,
    lookerStudioCalculatedFields: lookerCalculatedFields
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function buildHubHudLookerFeed_(nowStr) {
  const hubSs = tryResolveWorkbookByTitleOrProp_(LOOKER_HUD_CFG.HUB_TITLE, LOOKER_HUD_CFG.HUB_PROP_KEY);
  if (!hubSs) return 'LifeOS_feed_hub not located';

  let sh = hubSs.getSheetByName(LOOKER_HUD_CFG.HUB_LOOKER_TAB);
  if (!sh) {
    sh = hubSs.insertSheet(LOOKER_HUD_CFG.HUB_LOOKER_TAB);
  } else {
    sh.clear();
  }

  sh.getRange('A1:H1').setValues([[
    'Signal_Key',
    'Source_Brick',
    'Domain_Pillar',
    'Metric_Group',
    'Raw_Value',
    'Normalized_Score_0_100',
    'State_Tag',
    'Last_Updated'
  ]]).setBackground(LOOKER_HUD_CFG.PALETTE.HEADER_BG)
    .setFontColor(LOOKER_HUD_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);

  sh.getRange('A2').setFormula(
    '=IFERROR(LET(' +
    'q,QUERY(SIGNAL_BUS!A2:H600,"SELECT A, B, D, E, F, G, H WHERE A IS NOT NULL AND (A LIKE \'%_PROOF_SCORE\' OR A LIKE \'%_SKILL_XP\' OR A = \'P4_IKIGAI_SCORE\' OR A = \'P4_IKIGAI_COHERENCE_DELTA\') LABEL A \'\', B \'\', D \'\', E \'\', F \'\', G \'\', H \'\'",0),' +
    'k,INDEX(q,0,1),' +
    'grp,ARRAYFORMULA(IF(RIGHT(k,12)="_PROOF_SCORE","PROOF_SCORE",IF(RIGHT(k,9)="_SKILL_XP","SKILL_XP","IKIGAI_AUDIT"))),' +
    'rawNum,ARRAYFORMULA(IFERROR(VALUE(INDEX(q,0,4)),0)),' +
    'normNum,ARRAYFORMULA(IFERROR(VALUE(INDEX(q,0,5)),0)),' +
    'HSTACK(INDEX(q,0,1),INDEX(q,0,2),INDEX(q,0,3),grp,rawNum,normNum,INDEX(q,0,6),INDEX(q,0,7))' +
    '),"")'
  );

  sh.getRange('E2:F220').setNumberFormat('0.0');
  sh.getRange('H2:H220').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  const widths = [270, 225, 290, 130, 110, 155, 185, 165];
  for (let c = 1; c <= 8; c++) {
    sh.setColumnWidth(c, widths[c - 1]);
  }

  return {
    tab: LOOKER_HUD_CFG.HUB_LOOKER_TAB,
    builtAtUtc: nowStr
  };
}

function buildP4IkigaiLookerFeed_(nowStr) {
  const p4Ss = tryResolveWorkbookByTitleOrProp_(LOOKER_HUD_CFG.P4_TITLE, LOOKER_HUD_CFG.P4_PROP_KEY);
  if (!p4Ss) return 'Pillar_4_Skills_Mission not located';

  let sh = p4Ss.getSheetByName(LOOKER_HUD_CFG.P4_LOOKER_TAB);
  if (!sh) {
    sh = p4Ss.insertSheet(LOOKER_HUD_CFG.P4_LOOKER_TAB);
  } else {
    sh.clear();
  }

  sh.getRange('A1:G1').setValues([[
    'Metric_Key',
    'Vector_Label',
    'Stated_Score',
    'Empirical_Score',
    'Delta_Data_Minus_Stated',
    'Verdict_Tag',
    'Last_Updated'
  ]]).setBackground(LOOKER_HUD_CFG.PALETTE.HEADER_BG)
    .setFontColor(LOOKER_HUD_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = [
    [
      'EMPIRICAL_PASSION_SCORE',
      '1. Passion (What You Love)',
      '=IFERROR(IF(ISNUMBER(DATABASE!E2),DATABASE!E2*10,70),70)',
      '=IFERROR(VALUE(XLOOKUP("EMPIRICAL_PASSION_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      '=ROUND(D2-C2,1)',
      '=IF(ABS(E2)<=15,"ALIGNED",IF(E2>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))',
      '=NOW()'
    ],
    [
      'EMPIRICAL_MASTERY_SCORE',
      '2. Mastery (What You Are Good At)',
      '=IFERROR(IF(ISNUMBER(DATABASE!F2),DATABASE!F2*10,70),70)',
      '=IFERROR(VALUE(XLOOKUP("EMPIRICAL_MASTERY_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      '=ROUND(D3-C3,1)',
      '=IF(ABS(E3)<=15,"ALIGNED",IF(E3>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))',
      '=NOW()'
    ],
    [
      'EMPIRICAL_IMPACT_SCORE',
      '3. Impact (What The World Needs)',
      '=IFERROR(IF(ISNUMBER(DATABASE!G2),DATABASE!G2*10,60),60)',
      '=IFERROR(VALUE(XLOOKUP("EMPIRICAL_IMPACT_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      '=ROUND(D4-C4,1)',
      '=IF(ABS(E4)<=15,"ALIGNED",IF(E4>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))',
      '=NOW()'
    ],
    [
      'EMPIRICAL_COMPENSATION_SCORE',
      '4. Compensation (What Pays You)',
      '=IFERROR(IF(ISNUMBER(DATABASE!H2),DATABASE!H2*10,60),60)',
      '=IFERROR(VALUE(XLOOKUP("EMPIRICAL_COMPENSATION_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      '=ROUND(D5-C5,1)',
      '=IF(ABS(E5)<=15,"ALIGNED",IF(E5>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))',
      '=NOW()'
    ],
    [
      'EMPIRICAL_IKIGAI_SCORE',
      '5. Overall Ikigai Composite',
      '=IFERROR(VALUE(XLOOKUP("STATED_IKIGAI_BASELINE_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,65)),65)',
      '=IFERROR(VALUE(XLOOKUP("EMPIRICAL_IKIGAI_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      '=ROUND(D6-C6,1)',
      '=IFERROR(XLOOKUP("P4_IKIGAI_COHERENCE_DELTA",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$C$2:$C$80,"COHERENT_REALITY"),"COHERENT_REALITY")',
      '=NOW()'
    ],
    [
      'P4_PROOF_SCORE',
      '6. Empirical Proof Score (0–100)',
      '=IFERROR(VALUE(XLOOKUP("P4_PROOF_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      '=IFERROR(VALUE(XLOOKUP("P4_PROOF_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$B$2:$B$80,0)),0)',
      0,
      '=IFERROR(XLOOKUP("P4_PROOF_SCORE",CALCULATIONS!$A$2:$A$80,CALCULATIONS!$C$2:$C$80,"BUILDING_PROOF"),"BUILDING_PROOF")',
      '=NOW()'
    ]
  ];

  sh.getRange(2, 1, rows.length, 7).setValues(rows)
    .setFontFamily('Inter')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, LOOKER_HUD_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('C2:D7').setNumberFormat('0.0');
  sh.getRange('E2:E7').setNumberFormat('+0.0;-0.0;0.0');
  sh.getRange('G2:G7').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  const widths = [255, 250, 120, 130, 175, 190, 165];
  for (let c = 1; c <= 7; c++) {
    sh.setColumnWidth(c, widths[c - 1]);
  }

  return {
    tab: LOOKER_HUD_CFG.P4_LOOKER_TAB,
    rowsWritten: rows.length
  };
}

function tryResolveWorkbookByTitleOrProp_(title, propKey) {
  if (propKey) {
    const id = PropertiesService.getScriptProperties().getProperty(propKey);
    if (id) {
      try { return SpreadsheetApp.openById(id); } catch (e) {}
    }
  }
  const aliases = {
    'LifeOS_feed_hub': 'LifeOS :: Core :: Feed_Hub',
    '🛠️ Pillar_4_Skills_Mission': 'LifeOS :: Pillar 4 :: Skills_Mission',
    'Pillar_4_Skills_Mission': 'LifeOS :: Pillar 4 :: Skills_Mission'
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
