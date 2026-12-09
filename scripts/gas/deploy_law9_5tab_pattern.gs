/**
 * ============================================================================
 * LIFE OS v3.5.0 — LAW 9 CANONICAL 5-TAB SYMBIOTIC SPEC & DEPLOYER
 * File: scripts/gas/deploy_law9_5tab_pattern.gs
 * ============================================================================
 * Hardened to LifeOS v3.5.0 Laws 1–9 standards:
 *  - Law 8 compliant: ZERO merged cells across all 5 tabs & LAW_9_5TAB_SPEC
 *    (OVERFLOW_CELL title banners + unmerged 15-col SKILL_TREE KPI strip)
 *  - Dynamic COUNTIF(...,"?*") active counting (never counts empty "" add-on rows)
 *  - Live =NOW() timestamps across KPI strips & SIGNALS_OUT (zero staleness)
 *  - Full XP + Proof Score parity verifier in auditLaw95TabParity_()
 *  - Publishes LAW_9_5TAB_SPEC (5-Tab Architecture + Bloom Gauntlet + Parity
 *    Invariants) cleanly to LifeOS :: Core :: Rubric_Governor.
 * ============================================================================
 */

const LAW9_5TAB_SPEC = {
  LAW_NUMBER: 9,
  LAW_NAME: 'Symbiotic 5-Tab Progression & Proof Architecture',
  SCHEMA_VERSION: '3.5.0',
  TABS: [
    '🧬 SKILL_TAXONOMY_MATRIX',
    '📐 RUBRIC_GENERATOR',
    '🌳 SKILL_TREE',
    '⚖️ SCORING_ENGINE',
    '📖 LEXICON'
  ],
  BLOOM_TIERS: [
    { stage: 'Remembering', xpGate: 25, mult: 1.0 },
    { stage: 'Understanding', xpGate: 100, mult: 1.2 },
    { stage: 'Applying', xpGate: 400, mult: 1.5 },
    { stage: 'Analyzing', xpGate: 900, mult: 1.8 },
    { stage: 'Evaluating', xpGate: 1600, mult: 2.2 },
    { stage: 'Creating', xpGate: 2500, mult: 3.0 }
  ],
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#EEF2FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1'
  }
};

function applyLaw95TabPatternToWorkbook(optSpreadsheetId) {
  const ss = optSpreadsheetId
    ? SpreadsheetApp.openById(String(optSpreadsheetId).trim())
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('No target spreadsheet available.');

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');
  const scopeTitle = ss.getName();

  ensureLaw9SupportTabs_(ss, scopeTitle);
  buildLaw9TaxonomyTab_(ss, scopeTitle);
  buildLaw9RubricTab_(ss, scopeTitle);
  buildLaw9SkillTreeTab_(ss, scopeTitle);
  buildLaw9ScoringEngineTab_(ss, scopeTitle);
  buildLaw9LexiconTab_(ss, scopeTitle);
  syncLaw9SignalsOut_(ss);

  SpreadsheetApp.flush();

  const audit = auditLaw95TabParity_(ss);
  const report = {
    law: 'Law ' + LAW9_5TAB_SPEC.LAW_NUMBER + ' — ' + LAW9_5TAB_SPEC.LAW_NAME,
    schemaVersion: LAW9_5TAB_SPEC.SCHEMA_VERSION,
    workbook: scopeTitle,
    timestampUtc: nowStr,
    tabsEnforced: LAW9_5TAB_SPEC.TABS,
    parityAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function publishLaw9SpecToRubricGovernor() {
  const hints = ['LifeOS :: Core :: Rubric_Governor', 'LifeOS_Rubric_Governor', 'Rubric_Governor'];
  let govSs = null;
  for (let i = 0; i < hints.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + hints[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) {
      govSs = SpreadsheetApp.openById(it.next().getId());
      break;
    }
  }
  if (!govSs) {
    return { status: 'RUBRIC_GOVERNOR_NOT_FOUND', message: 'No Rubric_Governor spreadsheet matched.' };
  }

  const tabName = 'LAW_9_5TAB_SPEC';
  let sh = govSs.getSheetByName(tabName) || govSs.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:D1').setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('LAW 9 — CANONICAL 5-TAB SYMBIOTIC PATTERN SPECIFICATION (v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ' · ZERO MERGED CELLS)')
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:D2').setValues([[
    'Tab_Name', 'Symbiotic_Role', 'Canonical_Inputs_And_Outputs', 'Parity_Invariant'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 26);
  sh.setFrozenRows(2);

  const specRows = [
    ['🧬 SKILL_TAXONOMY_MATRIX', 'XP & Metric Attribution Ledger', 'Combines Seed/Fixed XP, Live Telemetry XP, Verified Rubric XP (from RUBRIC_GENERATOR) & Manual AddOn XP into Total_Passive_XP (Col M)', 'Grand_Total_Passive_XP (G3) is the single canonical XP source; Fixed + Transit + Earned = G3'],
    ['📐 RUBRIC_GENERATOR', 'Verifiable Proof & Bloom Gauntlet', 'Evaluates live criteria across Bloom stages (1.0x–3.0x) with regime/readiness multipliers into VERIFIED/PENDING XP', 'Verified criteria feed SKILL_TAXONOMY_MATRIX & Completion % (E3); Skill_XP (I3) = TAX!G3'],
    ['🌳 SKILL_TREE', 'Visual RPG Progression & Gates', 'Quadratic level (0..10), SPARKLINE progress bar, dual-trigger Bloom gates (XP OR verified rubric), Mastery_Status & bottleneck focus', 'Law 8 unmerged 15-col KPI strip: Total_XP (D3) = TAX!G3; Proof_Score (F3) = ENG!F3'],
    ['⚖️ SCORING_ENGINE', 'Weighted 0–100 & Proof Engine', 'Weighted components summing to 100.0% + coherence modifier (+/-5.0 pts) + harmonic wave/pulse & radar freshness guard where applicable', 'Engine_Weighted_Score (A3), Local_Skill_XP (E3) = TAX!G3 & Local_Proof_Score (F3) publish outward'],
    ['📖 LEXICON', 'Canonical Term & Point Index', 'Indexes skills, live signals, Bloom gates (25..2,500 XP) & zero-PII anchors with live point totals & status badges', 'KPI totals (B3:E3) match TAX!G3, RUB!D3, ENG!F3 & ENG!A3; STRICT_ZERO_PII enforced']
  ];
  sh.getRange(3, 1, specRows.length, 4).setValues(specRows);

  sh.getRange('A9:D9').setValues([[
    'Bloom_Stage', 'XP_Gate_Threshold', 'Rubric_Multiplier', 'Dual_Trigger_Unlock_Rule'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(9, 24);

  const bloomRows = LAW9_5TAB_SPEC.BLOOM_TIERS.map(function (bt, idx) {
    return [
      'Bloom ' + (idx + 1) + ' — ' + bt.stage,
      bt.xpGate,
      bt.mult,
      'Unlocks when Skill Total_XP >= ' + bt.xpGate + ' OR >= 1 VERIFIED ' + bt.stage + ' rubric criterion'
    ];
  });
  sh.getRange(10, 1, bloomRows.length, 4).setValues(bloomRows);
  sh.getRange('B10:B15').setNumberFormat('#,##0" XP"');
  sh.getRange('C10:C15').setNumberFormat('0.0"x"');

  sh.getRange('A17:D17').setValues([[
    'Governance_Metadata', 'Canonical_Value', 'Enforcement_Law', 'Last_Published_UTC'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.getRange('A18:D18').setValues([[
    'Law 9 Universal 5-Tab Spec',
    'v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ' (Zero Merged Cells · Zero PII · Live =NOW())',
    'Laws 1–9 Immutable Architecture',
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG);
  sh.getRange('D18').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A1:D18').setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange('A2:D7').setBorder(true, true, true, true, true, true, LAW9_5TAB_SPEC.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('A9:D15').setBorder(true, true, true, true, true, true, LAW9_5TAB_SPEC.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('A17:D18').setBorder(true, true, true, true, true, true, LAW9_5TAB_SPEC.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  [240, 230, 420, 420].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  return { status: 'PUBLISHED_TO_RUBRIC_GOVERNOR', workbook: govSs.getName(), tab: tabName };
}

function ensureLaw9SupportTabs_(ss, scopeTitle) {
  let out = ss.getSheetByName('SIGNALS_OUT');
  if (!out) {
    out = ss.insertSheet('SIGNALS_OUT');
    out.getRange('A1:J1').setValues([[
      'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
      'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
    ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG)
      .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
      .setFontWeight('bold');
    out.setFrozenRows(1);
  }
  const lr = out.getLastRow();
  const keys = lr >= 2 ? out.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];
  const defaults = [
    ['LAW9_SKILL_XP', '⚡', scopeTitle + ' / Law 9 XP', '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)', '=IFERROR(MIN(100,ROUND(E{R}/50,1)),0)', '=IF(E{R}>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', 'Total passive XP across 5-tab Law 9 tree'],
    ['LAW9_PROOF_SCORE', '🏅', scopeTitle + ' / Law 9 Proof', '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)', '=E{R}', '=IF(E{R}>=70,"PROVEN_IN_ACTION",IF(E{R}>=45,"BUILDING_PROOF","SEEDING"))', 'Composite proof score from ⚖️ SCORING_ENGINE']
  ];
  defaults.forEach(function (d) {
    if (keys.indexOf(d[0]) === -1) {
      const r = out.getLastRow() + 1;
      const rStr = String(r);
      out.getRange(r, 1, 1, 10).setValues([[
        d[0], scopeTitle, d[1], d[2],
        String(d[3]).replace(/\{R\}/g, rStr),
        String(d[4]).replace(/\{R\}/g, rStr),
        String(d[5]).replace(/\{R\}/g, rStr),
        '=NOW()', 24, d[6]
      ]]);
    }
  });
}

function buildLaw9TaxonomyTab_(ss, scopeTitle) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:N1').setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🧬 ' + scopeTitle + ' — LAW 9 SKILL TAXONOMY MATRIX (v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ')')
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Baseline_XP', 'Dynamic_Signal_XP', 'Earned_Proof_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Avg_Skill_XP',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'Law9_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=SUMIF(D6:D15,"FIXED_BASELINE",M6:M15)',
    '=SUMIF(D6:D15,"DYNAMIC_SIGNAL",M6:M15)',
    '=SUMIF(D6:D15,"EARNED_EXECUTION",M6:M15)',
    '=SUM(K6:K15)', '=SUM(L6:L15)', '=SUM(M6:M15)',
    '=IFERROR(ROUND(AVERAGE(M6:M11),0),0)',
    '=COUNTIF(H6:H11,">=0")&"/6"',
    '=IFERROR(INDEX(B6:B11,MATCH(MAX(M6:M11),M6:M11,0)),"N/A")',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    LAW9_5TAB_SPEC.SCHEMA_VERSION,
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG).setHorizontalAlignment('center');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Skill_Name', 'Metric_Count', 'Regime_Type', 'Driver_Source',
    'Live_Metric', 'Target_Gate', 'Delta_Vs_Target', 'Seed_XP', 'Telemetry_XP',
    'Rubric_XP', 'Manual_AddOn_XP', 'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const defaultSkills = [
    ['L9_SKL_01', scopeTitle + ' — Core Architecture & Hygiene', 1, 'FIXED_BASELINE', 'SIGNALS_OUT', 70, 70, 120, 140],
    ['L9_SKL_02', scopeTitle + ' — Signal Calibration & Flow', 1, 'DYNAMIC_SIGNAL', 'SIGNALS_OUT', 70, 70, 110, 140],
    ['L9_SKL_03', scopeTitle + ' — Diagnostic Pattern Synthesis', 1, 'EARNED_EXECUTION', 'RUBRIC_GENERATOR', 70, 70, 115, 145],
    ['L9_SKL_04', scopeTitle + ' — Execution Cadence & Throughput', 1, 'EARNED_EXECUTION', 'SKILL_TREE', 75, 75, 125, 150],
    ['L9_SKL_05', scopeTitle + ' — Coherence & Constraint Guard', 1, 'DYNAMIC_SIGNAL', 'SCORING_ENGINE', 70, 70, 110, 135],
    ['L9_SKL_06', scopeTitle + ' — Cross-Pillar Proof & Mastery', 1, 'EARNED_EXECUTION', 'LEXICON', 70, 70, 130, 160]
  ];

  const rows = [];
  for (let i = 0; i < 10; i++) {
    const r = 6 + i;
    if (i < defaultSkills.length) {
      const s = defaultSkills[i];
      rows.push([
        s[0], s[1], s[2], s[3], s[4], s[5], s[6],
        '=ROUND(F' + r + '-G' + r + ',1)',
        s[7], s[8],
        '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0)',
        0,
        '=I' + r + '+J' + r + '+K' + r + '+L' + r,
        '=IFERROR(M' + r + '/MAX(1,$G$3),0)'
      ]);
    } else {
      rows.push([
        'L9_ADDON_' + (i - defaultSkills.length + 1), '', 0, 'EARNED_EXECUTION', 'Manual / Rubric',
        '', '', '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
        0, 0,
        '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))',
        0,
        '=IF(B' + r + '="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
        '=IF(B' + r + '="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
      ]);
    }
  }

  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  sh.getRange('A3:H3').setNumberFormat('#,##0');
  sh.getRange('K3:L3').setNumberFormat('0.0');
  sh.getRange('N3').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sh.getRange('N6:N15').setNumberFormat('0.0%');
  formatLaw9Table_(sh, 6, 14);
}

function buildLaw9RubricTab_(ss, scopeTitle) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:K1').setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📐 ' + scopeTitle + ' — LAW 9 RUBRIC GENERATOR & PROOF ENGINE (v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ')')
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult',
    'Law9_Skill_XP', 'Combined_Pts', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B50,"?*")',
    '=COUNTIF(I6:I50,"VERIFIED")',
    '=A3-B3',
    '=SUM(J6:J50)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"SOVEREIGN_PROOF",IF(E3>=45,"ACTIVE_PROOF","SEEDING"))',
    50, 3.0,
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=D3+I3',
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG).setHorizontalAlignment('center');
  sh.getRange('K3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Verification_Basis'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  for (let i = 0; i < 6; i++) {
    const r = 6 + i;
    const bt = LAW9_5TAB_SPEC.BLOOM_TIERS[i % LAW9_5TAB_SPEC.BLOOM_TIERS.length];
    rows.push([
      'L9_RUB_0' + (i + 1),
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      'Verify live metric >= target gate for ' + scopeTitle + ' skill #' + (i + 1),
      bt.stage,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!G' + r,
      bt.mult,
      1.0,
      '=IFERROR(IF(\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r + '>=\'🧬 SKILL_TAXONOMY_MATRIX\'!G' + r + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      bt.stage + ' (' + bt.mult.toFixed(1) + 'x)'
    ]);
  }
  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  formatLaw9Table_(sh, 6, 11);
}

function buildLaw9SkillTreeTab_(ss, scopeTitle) {
  const tabName = '🌳 SKILL_TREE';
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:O1').setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('🌳 ' + scopeTitle + ' — LAW 9 SKILL TREE (v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ')')
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  // Law 8 unmerged 15-col KPI strip
  sh.getRange('A2:O2').setValues([[
    'Active_Skills', 'Top_Skill', 'Mean_Level', 'Total_XP', 'Gauntlets_Cleared',
    'Proof_Score', 'Fixed_Baseline_XP', 'Dynamic_Signal_XP', 'Earned_Proof_XP',
    'Verified_Rubric_XP', 'Engine_Score', 'Gates_Met', 'Rubric_Proof_Pct',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B15,"?*")',
    '=IFERROR(INDEX(B6:B11,MATCH(MAX(D6:D11),D6:D11,0)),"N/A")',
    '=IFERROR(ROUND(AVERAGE(C6:C11),2),0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,SUM(D6:D15))',
    '=SUMPRODUCT(--(G6:L11=TRUE))&"/"&(COUNTIF(B6:B11,"?*")*6)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!B3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!C3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!D3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!E3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!I3,"0/6")',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)',
    LAW9_5TAB_SPEC.SCHEMA_VERSION,
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG).setHorizontalAlignment('center');
  sh.getRange('C3').setNumberFormat('"Lvl "0.00');
  sh.getRange('D3').setNumberFormat('#,##0" XP"');
  sh.getRange('O3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:O5').setValues([[
    'Regime_Class', 'Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP', 'Level_Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating',
    'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Bottleneck_Focus'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const stages = LAW9_5TAB_SPEC.BLOOM_TIERS;
  const rows = [];
  for (let i = 0; i < 10; i++) {
    const r = 6 + i;
    const arr = [
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!D' + r,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$15,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < stages.length; b++) {
      arr.push(
        '=IF(B' + r + '="","",OR(D' + r + '>=' + stages[b].xpGate + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"' + stages[b].stage + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED")>0))'
      );
    }
    arr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    arr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    arr.push('=IF(B' + r + '="","Open add-on slot","Next level gate at "&E' + r + '&" XP")');
    rows.push(arr);
  }
  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  formatLaw9Table_(sh, 6, 15);
}

function buildLaw9ScoringEngineTab_(ss, scopeTitle) {
  const tabName = '⚖️ SCORING_ENGINE';
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:I1').setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('⚖️ ' + scopeTitle + ' — LAW 9 SCORING ENGINE (v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ')')
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct',
    'Gate_Status', 'Local_Skill_XP', 'Local_Proof_Score',
    'Rubric_Pct_Ref', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,SUM(F6:F11)+E13)),1),0)',
    '=IFERROR(ROUND(SUM(C6:C11),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=65,"STRONG",IF(A3>=45,"PROGRESSING","BUILDING")))',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.40)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C11)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!$E$3,0)',
    LAW9_5TAB_SPEC.SCHEMA_VERSION,
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG).setHorizontalAlignment('center');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Component_Name', 'Weight_Pct', 'Raw_Metric',
    'Normalized_0_100', 'Weighted_Points', 'Target_Gate_0_100',
    'Component_Status', 'Spec'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const weights = [0.20, 0.20, 0.15, 0.15, 0.15, 0.15];
  const compRows = [];
  for (let i = 0; i < 6; i++) {
    const r = 6 + i;
    compRows.push([
      'L9_CMP_0' + (i + 1),
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      weights[i],
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!F' + r,
      '=MIN(100,MAX(0,D' + r + '))',
      '=ROUND(C' + r + '*E' + r + ',2)',
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!G' + r,
      '=IF(E' + r + '>=G' + r + ',"GATE_MET","PROGRESSING")',
      'Weight ' + (weights[i] * 100).toFixed(0) + '%'
    ]);
  }
  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);
  sh.getRange('C6:C11').setNumberFormat('0.0%');

  sh.getRange('A13:I13').setValues([[
    'L9_MOD_01', 'Coherence Modifier', '+/-5.0 PTS', '=AVERAGE(E6:E11)',
    '=IF(D13>=75,5,IF(D13<50,-5,0))', '=ROUND(SUM(F6:F11)+E13,2)',
    '75+ / <50', '=IF(E13>0,"COHERENCE_BOOST",IF(E13<0,"FRICTION_DRAG","NEUTRAL"))',
    'Coherence modifier around 100.0% component sum'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG);

  formatLaw9Table_(sh, 6, 9);
}

function buildLaw9LexiconTab_(ss, scopeTitle) {
  const tabName = '📖 LEXICON';
  let sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sh.clear();
  sh.setHiddenGridlines(true);

  sh.getRange('A1:G1').setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG);
  sh.getRange('A1')
    .setValue('📖 ' + scopeTitle + ' — LAW 9 LEXICON (v' + LAW9_5TAB_SPEC.SCHEMA_VERSION + ')')
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.setRowHeight(1, 34);

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Skill_XP', 'Verified_Rubric_XP',
    'Law9_Proof_Score', 'Scoring_Engine_Score', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  sh.getRange('A3:G3').setValues([[
    '=COUNTIF(A6:A80,"?*")',
    '=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)',
    '=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    LAW9_5TAB_SPEC.SCHEMA_VERSION,
    '=NOW()'
  ]]).setFontWeight('bold').setBackground(LAW9_5TAB_SPEC.PALETTE.KPI_BG).setHorizontalAlignment('center');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Term', 'Category', 'Point_Total', 'Unit_Type',
    'Live_Level_Or_Value', 'Status_Tag', 'Definition'
  ]]).setBackground(LAW9_5TAB_SPEC.PALETTE.HEADER_BG)
    .setFontColor(LAW9_5TAB_SPEC.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  for (let i = 0; i < 6; i++) {
    const r = 6 + i;
    rows.push([
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r,
      '=\'🧬 SKILL_TAXONOMY_MATRIX\'!D' + r,
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$15,0),0)',
      'PASSIVE_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$C$6:$C$15,0),"Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$N$6:$N$15,"NOVICE"),"NOVICE")',
      'Law 9 symbiotic skill entry'
    ]);
  }
  LAW9_5TAB_SPEC.BLOOM_TIERS.forEach(function (bt) {
    rows.push([
      'BLOOM_' + bt.stage.toUpperCase(),
      'BLOOM_GATE',
      bt.mult,
      'XP_MULT (' + bt.xpGate + ' XP)',
      bt.xpGate,
      'GATE_SPEC',
      'Bloom stage ' + bt.stage + ' (' + bt.mult.toFixed(1) + 'x multiplier; ' + bt.xpGate + ' XP gate)'
    ]);
  });

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  formatLaw9Table_(sh, 6, 7);
}

function syncLaw9SignalsOut_(ss) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (!out || out.getLastRow() < 2) return;
  const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
  const idxXp = keys.indexOf('LAW9_SKILL_XP');
  if (idxXp !== -1) {
    const r = idxXp + 2;
    out.getRange(r, 5).setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!G3,0)');
    out.getRange(r, 6).setFormula('=IFERROR(MIN(100,ROUND(E' + r + '/50,1)),0)');
    out.getRange(r, 8).setFormula('=NOW()');
  }
  const idxProof = keys.indexOf('LAW9_PROOF_SCORE');
  if (idxProof !== -1) {
    const r = idxProof + 2;
    out.getRange(r, 5).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
    out.getRange(r, 6).setFormula('=E' + r);
    out.getRange(r, 8).setFormula('=NOW()');
  }
}

function auditLaw95TabParity_(ss) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  LAW9_5TAB_SPEC.TABS.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) {
      errors.push({ tab: tName, error: 'MISSING_TAB' });
      return;
    }
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ tab: tName, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  });

  const taxXp = Number(ss.getSheetByName('🧬 SKILL_TAXONOMY_MATRIX').getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName('🌳 SKILL_TREE').getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName('⚖️ SCORING_ENGINE').getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName('📖 LEXICON').getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName('📐 RUBRIC_GENERATOR').getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName('⚖️ SCORING_ENGINE').getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName('🌳 SKILL_TREE').getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName('📖 LEXICON').getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);
  return {
    allClean: (errors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossTabs: { taxG3: taxXp, treeD3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofParityLocked: proofParity,
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, lexD3: lexProof },
    formulaErrors: errors
  };
}

function formatLaw9Table_(sh, startRow, numCols) {
  const lr = sh.getLastRow();
  if (lr < startRow) return;
  for (let r = startRow; r <= lr; r++) {
    sh.setRowHeight(r, 24);
    sh.getRange(r, 1, 1, numCols).setBackground(((r - startRow) % 2 === 0) ? '#FFFFFF' : LAW9_5TAB_SPEC.PALETTE.ZEBRA_BG);
  }
  sh.getRange(1, 1, lr, numCols).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(startRow - 1, 1, lr - startRow + 2, numCols)
    .setBorder(true, true, true, true, true, true, LAW9_5TAB_SPEC.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  for (let c = 1; c <= numCols; c++) {
    sh.autoResizeColumn(c);
    sh.setColumnWidth(c, Math.min(380, Math.max(110, sh.getColumnWidth(c) + 16)));
  }
}
