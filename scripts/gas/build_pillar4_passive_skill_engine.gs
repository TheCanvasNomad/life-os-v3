/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 4 PASSIVE SKILL, RUBRIC & TAXONOMY ENGINE
 * File: scripts/gas/build_pillar4_passive_skill_engine.gs
 * Target Workbook: 🛠️ Pillar_4_Skills_Mission (1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0)
 * ============================================================================
 * Hardened & Law-7/Law-8-Compliant Edition:
 *   1. Appends 18 missing cross-brick signals (including OCEAN_EXTRAVERSION &
 *      EQ_EMOTIONAL_CONTROL) into CONTEXT_IN using 100% live
 *      IMPORTRANGE(P4_CONFIG!$G$7, "SIGNAL_BUS!$A$2:$A$380") formulas.
 *   2. Provisions 🧬 SKILL_TAXONOMY_MATRIX (21 core skills + 5 add-on slots)
 *      with scale/regex-safe numeric extractors across CONTEXT_IN!$A$2:$A$50.
 *   3. Provisions 📐 RUBRIC_GENERATOR (Law 8 ZERO merged cells; unmerged
 *      OVERFLOW_CELL banner) using verified P4_CONFIG!$B$11 (50 Base XP) and
 *      P4_CONFIG!$H$20 (3.0x Creating Mult), with 21 verifiable Bloom criteria.
 *   4. Upgrades FLOW_LOG using verified P4_CONFIG!$B$11 & $B$12 and upgrades
 *      SKILL_TREE rows 2..22 using verified P4_CONFIG!$B$10 (XP_CURVE_BASE=100).
 *   5. Syncs SIGNALS_OUT (P4_SKILLS_BASE_SCORE, P4_AVG_SKILL_LEVEL, P4_SKILL_XP)
 *      and CALCULATIONS!A1 using verified P4_CONFIG!$B$4/$B$5 and live =NOW().
 * ============================================================================
 */

const P4_PASSIVE_CFG = {
  PILLAR_4_TITLE: '🛠️ Pillar_4_Skills_Mission',
  PILLAR_4_ID: '1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0',
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  HUB_CONFIG_REF: 'P4_CONFIG!$G$7',
  TAXONOMY_TAB: '🧬 SKILL_TAXONOMY_MATRIX',
  RUBRIC_TAB: '📐 RUBRIC_GENERATOR',
  CROSS_BRICK_KEYS: [
    'CAREER_USCG_SEA_DAYS',
    'CAREER_ACADEMIC_FOUNDATION_PCT',
    'TRAVEL_CONTINENTS_COUNT',
    'TRAVEL_COUNTRIES_COUNT',
    'BUCKET_LIST_COMPLETION_PCT',
    'BUCKET_LIST_XP_TOTAL',
    'P3_INNER_CIRCLE_COUNT',
    'P3_CONFLICT_WIN_RATE',
    'P3_RELATIONSHIP_BASE_SCORE',
    'EQ_OTHER_AWARENESS',
    'EQ_EMPATHY',
    'EQ_INTERPERSONAL',
    'EQ_EMOTIONAL_CONTROL',
    'OCEAN_EXTRAVERSION',
    'YT_CREATIVE_VELOCITY_XP_7D',
    'YT_ARTIFACT_XP_7D',
    'YT_PORTFOLIO_WATCH_HOURS_28D',
    'P2_FINANCIAL_LEVEL',
    'P2_SAVINGS_RATE_PCT',
    'P2_FINANCIAL_HIERARCHY_SCORE',
    'P0_WISDOM_SCORE',
    'P1_PRANA_LEVEL',
    'KAB_EFFECTIVE_QUALITY'
  ]
};

function xNumC_(key) {
  return 'IFERROR(VALUE(XLOOKUP("' + key + '",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)';
}

function xNumB_(key) {
  return 'IFERROR(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("' + key + '",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,"0"),"0.##"),"[0-9.]+")),0)';
}

function getP4PassiveSkills_() {
  return [
    { cat: 'Communication', name: 'Active Listening', histXp: 100, brickExpr: '(' + xNumC_('EQ_OTHER_AWARENESS') + '*1.5)+(' + xNumC_('P3_RELATIONSHIP_BASE_SCORE') + '*1.0)', brickSources: 'Pillar 3 + EQ Other Awareness', criterion: 'Summarize partner/stakeholder intent accurately before responding in live dialogue', bloom: 'Understanding', mult: 1.2, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Communication', name: 'Public Speaking', histXp: 120, brickExpr: '(' + xNumC_('YT_PORTFOLIO_WATCH_HOURS_28D') + '*2.0)+(' + xNumC_('OCEAN_EXTRAVERSION') + '*1.0)', brickSources: 'YouTube Watch Hours + Extraversion', criterion: 'Deliver structured spoken/recorded narrative with clear thesis & pacing', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'PENDING' },
    { cat: 'Communication', name: 'Negotiation', histXp: 100, brickExpr: '(' + xNumC_('P3_CONFLICT_WIN_RATE') + '*2.0)+(' + xNumC_('EQ_INTERPERSONAL') + '*1.0)', brickSources: 'Pillar 3 Conflict Win Rate + Interpersonal EQ', criterion: 'Reach win-win terms or boundary alignment while preserving rapport', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'PENDING' },
    { cat: 'Leadership', name: 'Delegation', histXp: 100, brickExpr: '(' + xNumC_('P3_INNER_CIRCLE_COUNT') + '*1.5)+(' + xNumC_('EQ_INTERPERSONAL') + '*1.0)', brickSources: 'CRM Inner Circle + Interpersonal EQ', criterion: 'Assign clear scope, success criteria & handoff ownership without micromanaging', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'PENDING' },
    { cat: 'Leadership', name: 'Mentorship', histXp: 100, brickExpr: '(' + xNumC_('P3_INNER_CIRCLE_COUNT') + '*1.5)+(' + xNumC_('EQ_EMPATHY') + '*1.0)', brickSources: 'CRM Inner Circle + Empathy EQ', criterion: 'Guide peers or teammates with actionable frameworks & honest feedback', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'PENDING' },
    { cat: 'Leadership', name: 'Strategic Planning', histXp: 150, brickExpr: '(' + xNumC_('CAREER_ACADEMIC_FOUNDATION_PCT') + '*1.5)+(' + xNumC_('P5_EPIC_QUEST_COMPLETION_PCT') + '*2.0)', brickSources: 'Career Foundation + P5 Epic Quests', criterion: 'Sequence multi-step milestones, dependencies & fallback plans toward a target', bloom: 'Analyzing', mult: 1.8, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Technical', name: 'Data Analysis (Basic)', histXp: 150, brickExpr: '(' + xNumC_('CAREER_ACADEMIC_FOUNDATION_PCT') + '*1.2)+(' + xNumC_('P2_FINANCIAL_HIERARCHY_SCORE') + '*1.0)', brickSources: 'Academic Foundation + P2 Hierarchy', criterion: 'Clean, aggregate & interpret structured metrics into clear decisions', bloom: 'Analyzing', mult: 1.8, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Technical', name: 'Spreadsheet Automation (Advanced)', histXp: 200, brickExpr: '(' + xNumC_('P2_FINANCIAL_HIERARCHY_SCORE') + '*2.0)+(IFERROR(VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0)),0)*1.5)', brickSources: 'P2 Hierarchy + P4 Flow Telemetry', criterion: 'Build dynamic lookup/array formulas & Apps Script pipelines with zero errors', bloom: 'Creating', mult: 3.0, baseXp: 75, status: 'VERIFIED' },
    { cat: 'Problem Solving', name: 'Critical Thinking', histXp: 180, brickExpr: '(' + xNumC_('P0_WISDOM_SCORE') + '*1.5)+(' + xNumC_('CAREER_ACADEMIC_FOUNDATION_PCT') + '*1.0)', brickSources: 'P0 Wisdom + Academic Foundation', criterion: 'Test premises, isolate root variables & steelman competing interpretations', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Problem Solving', name: 'Root Cause Analysis', histXp: 150, brickExpr: '(' + xNumC_('P0_WISDOM_SCORE') + '*1.5)+(' + xNumC_('P2_SAVINGS_RATE_PCT') + '*1.0)', brickSources: 'P0 Wisdom + P2 Savings Efficiency', criterion: 'Trace recurring friction or anomalies back to structural/formula causes', bloom: 'Analyzing', mult: 1.8, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Well-being', name: 'Mindfulness', histXp: 100, brickExpr: '(' + xNumC_('P1_PRANA_LEVEL') + '*2.0)+(' + xNumC_('P0_WISDOM_SCORE') + '*1.0)', brickSources: 'P1 Prana + P0 Wisdom', criterion: 'Observe reactivity & somatic state neutrally before acting', bloom: 'Understanding', mult: 1.2, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Well-being', name: 'Stress Management', histXp: 100, brickExpr: '(' + xNumC_('P1_PRANA_LEVEL') + '*1.5)+(' + xNumC_('P2_RUNWAY_MONTHS') + '*1.5)', brickSources: 'P1 Prana + P2 Runway Buffer', criterion: 'Maintain steady execution & recovery under high tempo or travel load', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Financial Literacy', name: 'Budgeting', histXp: 150, brickExpr: '(' + xNumC_('P2_SAVINGS_RATE_PCT') + '*2.5)+(' + xNumB_('P2_FINANCIAL_LEVEL') + '*50)', brickSources: 'P2 Savings Rate + P2 Financial Level', criterion: 'Track inflows, burn rate, surplus & reserve allocation accurately', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Maritime & Seamanship', name: 'Maritime & Seamanship', histXp: 200, brickExpr: '(' + xNumB_('CAREER_USCG_SEA_DAYS') + '*2.0)+(' + xNumC_('P5_EPIC_QUEST_COMPLETION_PCT') + '*1.5)', brickSources: 'USCG Sea Days + P5 Maritime Quest', criterion: 'Execute deck/vessel watch, safety & seamanship standards reliably', bloom: 'Applying', mult: 1.5, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Video Editing & Media', name: 'Video Editing & Media', histXp: 200, brickExpr: '(' + xNumB_('YT_CREATIVE_VELOCITY_XP_7D') + '*1.0)+(' + xNumB_('YT_ARTIFACT_XP_7D') + '*1.5)', brickSources: 'YouTube Creative Velocity + Artifact XP', criterion: 'Cut, grade, sound-balance & export cohesive visual/video stories', bloom: 'Creating', mult: 3.0, baseXp: 70, status: 'VERIFIED' },
    { cat: 'AI & Systems Architecture', name: 'AI & Systems Architecture', histXp: 220, brickExpr: '(' + xNumB_('YT_CREATIVE_VELOCITY_XP_7D') + '*1.0)+(IFERROR(VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0)),0)*2.0)', brickSources: 'YouTube Velocity + P4 Flow Architecture', criterion: 'Design modular schemas, automated pipelines & deterministic prompts', bloom: 'Creating', mult: 3.0, baseXp: 75, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Perspective-Taking', histXp: 150, brickExpr: '(' + xNumC_('TRAVEL_CONTINENTS_COUNT') + '*2.0)+(' + xNumC_('EQ_OTHER_AWARENESS') + '*1.5)', brickSources: 'Travel Continents + EQ Other Awareness', criterion: 'Model multiple viewpoints, incentives & cultural contexts accurately', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Psyop Recognition & Defense', histXp: 150, brickExpr: '(' + xNumC_('P0_WISDOM_SCORE') + '*2.0)+(' + xNumC_('EQ_EMOTIONAL_CONTROL') + '*1.0)', brickSources: 'P0 Wisdom + EQ Emotional Control', criterion: 'Spot framing distortion, incentive manipulation & reactive triggers early', bloom: 'Analyzing', mult: 1.8, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Status Dynamics & Market Value', histXp: 120, brickExpr: '(' + xNumC_('P2_FINANCIAL_HIERARCHY_SCORE') + '*1.5)+(' + xNumC_('P3_RELATIONSHIP_BASE_SCORE') + '*1.0)', brickSources: 'P2 Hierarchy + P3 Relationship Score', criterion: 'Read leverage, credibility & real market demand without ego chasing', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'PENDING' },
    { cat: 'Meta-Skill', name: 'Narrative Intelligence', histXp: 150, brickExpr: '(' + xNumC_('BUCKET_LIST_COMPLETION_PCT') + '*1.5)+(' + xNumB_('YT_CREATIVE_VELOCITY_XP_7D') + '*1.0)', brickSources: 'Travel/Bucket List + YouTube Velocity', criterion: 'Weave lived experience & evidence into clear, memorable arcs', bloom: 'Creating', mult: 3.0, baseXp: 70, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Energy Control & Esoteric Knowledge', histXp: 140, brickExpr: '(' + xNumC_('KAB_EFFECTIVE_QUALITY') + '*2.0)+(' + xNumC_('P1_PRANA_LEVEL') + '*1.5)', brickSources: 'Kabbalah Quality + P1 Prana Level', criterion: 'Synthesize symbolic/philosophical systems & sustain high-coherence focus', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'VERIFIED' }
  ];
}

function buildPillar4PassiveSkillEngine() {
  const ss = resolveP4EngineWorkbook_();
  const addedContext = ensureP4CrossBrickContext_(ss);
  const taxInfo = buildSkillTaxonomyMatrixTab_(ss);
  const rubInfo = buildRubricGeneratorTab_(ss);
  const flowInfo = upgradeFlowLogPassiveXp_(ss);
  const treeInfo = upgradeSkillTreePassiveEngine_(ss);
  const sigInfo = syncP4SignalsOutWithPassiveSkills_(ss);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_4_PASSIVE_SKILL_ENGINE_BUILT',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    addedContextSignals: addedContext,
    taxonomyMatrix: taxInfo,
    rubricGenerator: rubInfo,
    flowLogUpgrade: flowInfo,
    skillTreeUpgrade: treeInfo,
    signalsOutSync: sigInfo
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function resolveP4EngineWorkbook_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PILLAR_4_ID') || P4_PASSIVE_CFG.PILLAR_4_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + P4_PASSIVE_CFG.PILLAR_4_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error('Could not locate "' + P4_PASSIVE_CFG.PILLAR_4_TITLE + '".');
}

function ensureP4CrossBrickContext_(ss) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx) return [];

  const existing = {};
  if (ctx.getLastRow() >= 2) {
    ctx.getRange(2, 1, ctx.getLastRow() - 1, 1).getValues().forEach(function (r) {
      const s = String(r[0] || '').trim();
      if (s) existing[s] = true;
    });
  }

  const ref = P4_PASSIVE_CFG.HUB_CONFIG_REF;
  const added = [];
  P4_PASSIVE_CFG.CROSS_BRICK_KEYS.forEach(function (key) {
    if (existing[key]) return;
    const r = ctx.getLastRow() + 1;
    ctx.getRange(r, 1, 1, 6).setValues([[
      key,
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$E$2:$E$380")),""))',
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$F$2:$F$380")),""))',
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$G$2:$G$380")),"AWAITING_AUTH"))',
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE(' + ref + ',"SIGNAL_BUS!$J$2:$J$380")),"AWAITING_AUTH"))',
      '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")'
    ]]);
    added.push(key);
  });

  return added;
}

function buildSkillTaxonomyMatrixTab_(ss) {
  let sh = ss.getSheetByName(P4_PASSIVE_CFG.TAXONOMY_TAB);
  if (!sh) sh = ss.insertSheet(P4_PASSIVE_CFG.TAXONOMY_TAB);
  else sh.clear();

  const skills = getP4PassiveSkills_();
  const headers = [[
    'Skill_ID', 'Skill_Name', 'Skill_Category', 'Primary_Reinforcement_Sources',
    'Historical_Seed_XP', 'Cross_Brick_Signal_XP', 'Rubric_Earned_XP',
    'Flow_Log_Earned_XP', 'Manual_AddOn_XP', 'Calculated_Base_XP', 'Total_Passive_XP'
  ]];

  sh.getRange(1, 1, 1, 11).setValues(headers)
    .setFontFamily('Inter').setBackground('#172554').setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = skills.map(function (sk, idx) {
    const r = idx + 2;
    return [
      'SKL_' + String(idx + 1).padStart(2, '0'),
      sk.name,
      sk.cat,
      sk.brickSources,
      sk.histXp,
      '=IFERROR(ROUND(' + sk.brickExpr + ',0),0)',
      '=IFERROR(SUMIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$I$8:$I$200,\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED"),0)',
      '=IFERROR(SUMIFS(FLOW_LOG!$I$2:$I$200,FLOW_LOG!$B$2:$B$200,B' + r + '),0)',
      0,
      '=E' + r + '+F' + r + '+I' + r,
      '=E' + r + '+F' + r + '+G' + r + '+H' + r + '+I' + r
    ];
  });

  for (let extra = 0; extra < 5; extra++) {
    const r = 2 + skills.length + extra;
    rows.push([
      'SKL_ADDON_' + (extra + 1), '', 'Custom / Add-On', 'Manual / Rubric / Flow', 0, 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$I$8:$I$200,\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED"),0))',
      '=IF(B' + r + '="","",IFERROR(SUMIFS(FLOW_LOG!$I$2:$I$200,FLOW_LOG!$B$2:$B$200,B' + r + '),0))',
      0,
      '=IF(B' + r + '="","",E' + r + '+F' + r + '+I' + r + ')',
      '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+H' + r + '+I' + r + ')'
    ]);
  }

  const body = sh.getRange(2, 1, rows.length, 11);
  body.setValues(rows).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(2, 5, rows.length, 7).setNumberFormat('#,##0');
  for (let c = 1; c <= 11; c++) sh.autoResizeColumn(c);

  return { tab: P4_PASSIVE_CFG.TAXONOMY_TAB, coreSkillsMapped: skills.length, addonSlotsProvisioned: 5 };
}

function buildRubricGeneratorTab_(ss) {
  let sh = ss.getSheetByName(P4_PASSIVE_CFG.RUBRIC_TAB);
  if (!sh) sh = ss.insertSheet(P4_PASSIVE_CFG.RUBRIC_TAB);
  else sh.clear();

  sh.setHiddenGridlines(true);

  // Law 8: ZERO merged cells — unmerged full-row banner with OVERFLOW
  sh.getRange('A1').setValue('📐 PILLAR 4 RUBRIC GENERATOR & PASSIVE RUBRIC XP ENGINE');
  sh.getRange('A1:I1').setBackground('#172554').setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontFamily('Inter').setFontSize(11).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  sh.getRange('A2:I2').setValues([[
    'Total_Rubric_Criteria', 'Verified_Criteria_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Rubric_Tier_Rank', 'Default_Base_XP',
    'Bloom_Creating_Mult', 'Flow_Log_Total_XP', 'Combined_P4_XP'
  ]]).setBackground('#1E3A8A').setFontColor('#EFF6FF').setFontWeight('bold').setFontFamily('Inter');

  sh.getRange('A3:I3').setValues([[
    '=COUNTA(B8:B100)',
    '=COUNTIF(H8:H100,"VERIFIED")',
    '=SUM(I8:I100)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(C3>=2500,"SOVEREIGN_RUBRIC",IF(C3>=1000,"ARCHITECT_RUBRIC",IF(C3>=400,"ADEPT_RUBRIC","INITIATE_RUBRIC")))',
    '=P4_CONFIG!$B$11',
    '=P4_CONFIG!$H$20',
    '=IFERROR(SUM(FLOW_LOG!$I$2:$I$200),0)',
    '=IFERROR(SUM(\'' + P4_PASSIVE_CFG.TAXONOMY_TAB + '\'!$K$2:$K$27),0)'
  ]]).setFontWeight('bold').setFontFamily('Inter');

  sh.getRange('A3:C3').setNumberFormat('#,##0');
  sh.getRange('D3').setNumberFormat('0.0"%"');
  sh.getRange('H3:I3').setNumberFormat('#,##0');

  sh.getRange('A7:I7').setValues([[
    'Rubric_ID', 'Skill_Name', 'Verifiable_Criterion_Standard', 'Bloom_Stage',
    'Bloom_Mult', 'Base_XP', 'Context_Mult', 'Verification_Status', 'Rubric_Row_XP'
  ]]).setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold').setFontFamily('Inter');
  sh.setFrozenRows(7);

  const skills = getP4PassiveSkills_();
  const ctxMult = '=IFERROR(IF(VALUE(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,73.3))>=80,1.1,IF(VALUE(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,73.3))<50,0.9,1)),1)';
  const rubricRows = skills.map(function (sk, idx) {
    const r = idx + 8;
    return [
      'RUB_' + String(idx + 1).padStart(2, '0'),
      sk.name, sk.criterion, sk.bloom, sk.mult, sk.baseXp, ctxMult, sk.status,
      '=IF(UPPER(TRIM(H' + r + '))="VERIFIED",ROUND(E' + r + '*F' + r + '*G' + r + ',0),0)'
    ];
  });

  sh.getRange(8, 1, rubricRows.length, 9).setValues(rubricRows).setFontFamily('Inter').setFontSize(10)
    .setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(8, 5, rubricRows.length, 3).setNumberFormat('0.00');
  sh.getRange(8, 9, rubricRows.length, 1).setNumberFormat('#,##0');
  for (let c = 1; c <= 9; c++) sh.autoResizeColumn(c);

  return { tab: P4_PASSIVE_CFG.RUBRIC_TAB, criteriaProvisioned: rubricRows.length };
}

function upgradeFlowLogPassiveXp_(ss) {
  const fl = ss.getSheetByName('FLOW_LOG');
  if (!fl) return 'FLOW_LOG_NOT_FOUND';

  const lr = Math.max(2, fl.getLastRow());
  for (let r = 2; r <= lr; r++) {
    if (!String(fl.getRange(r, 9).getFormula() || '').trim()) {
      fl.getRange(r, 9).setFormula('=IF(B' + r + '="","",IFERROR(ROUND(D' + r + '*P4_CONFIG!$B$11*IF(H' + r + '="Flow",P4_CONFIG!$B$12,IF(OR(H' + r + '="Control",H' + r + '="Arousal"),1.2,IF(H' + r + '="Relaxation",1,0.8))),0),0))');
    }
    if (!String(fl.getRange(r, 10).getFormula() || '').trim()) {
      fl.getRange(r, 10).setFormula('=IF(B' + r + '="","",IFERROR(MIN(100,ROUND((IF(H' + r + '="Flow",95,IF(H' + r + '="Control",85,IF(H' + r + '="Arousal",80,IF(H' + r + '="Relaxation",65,50))))*0.6)+(IFERROR(G' + r + ',7)*10*0.4),1)),0))');
    }
  }
  return 'Upgraded FLOW_LOG rows 2..' + lr + ' with verified P4_CONFIG!$B$11/$B$12 passive XP formulas';
}

function upgradeSkillTreePassiveEngine_(ss) {
  const st = ss.getSheetByName('SKILL_TREE');
  if (!st) return 'SKILL_TREE_NOT_FOUND';

  const lr = Math.max(22, st.getLastRow());
  for (let r = 2; r <= lr; r++) {
    const skillName = String(st.getRange(r, 2).getValue() || '').trim();
    if (!skillName && r > 22) continue;

    st.getRange(r, 4).setFormula('=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'' + P4_PASSIVE_CFG.TAXONOMY_TAB + '\'!$B$2:$B$30,\'' + P4_PASSIVE_CFG.TAXONOMY_TAB + '\'!$K$2:$K$30,0),0))');
    st.getRange(r, 3).setFormula('=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/MAX(1,P4_CONFIG!$B$10)))))');
    st.getRange(r, 5).setFormula('=IF(B' + r + '="","",IF(C' + r + '>=10,P4_CONFIG!$B$10*100,P4_CONFIG!$B$10*((C' + r + '+1)^2)))');
    st.getRange(r, 6).setFormula('=IF(B' + r + '="","",LET(flr,P4_CONFIG!$B$10*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),SPARKLINE(pct,{"charttype","bar";"max",100;"color1","#1D4ED8"})))');

    st.getRange(r, 7).setFormula('=IF(B' + r + '="","",OR(D' + r + '>=25,COUNTIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$8:$D$200,"Remembering",\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED")>0))');
    st.getRange(r, 8).setFormula('=IF(B' + r + '="","",OR(D' + r + '>=100,COUNTIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$8:$D$200,"Understanding",\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED")>0))');
    st.getRange(r, 9).setFormula('=IF(B' + r + '="","",OR(D' + r + '>=400,COUNTIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$8:$D$200,"Applying",\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED")>0))');
    st.getRange(r, 10).setFormula('=IF(B' + r + '="","",OR(D' + r + '>=900,COUNTIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$8:$D$200,"Analyzing",\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED")>0))');
    st.getRange(r, 11).setFormula('=IF(B' + r + '="","",OR(D' + r + '>=1600,COUNTIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$8:$D$200,"Evaluating",\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED")>0))');
    st.getRange(r, 12).setFormula('=IF(B' + r + '="","",OR(D' + r + '>=2500,COUNTIFS(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$B$8:$B$200,B' + r + ',\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$8:$D$200,"Creating",\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$H$8:$H$200,"VERIFIED")>0))');
    st.getRange(r, 13).setFormula('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    st.getRange(r, 14).setFormula('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
  }

  st.getRange('C2:E' + lr).setNumberFormat('#,##0');
  return 'Upgraded SKILL_TREE rows 2..' + lr + ' with verified P4_CONFIG!$B$10 passive XP & Bloom formulas';
}

function syncP4SignalsOutWithPassiveSkills_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (calc) {
    calc.getRange('A1').setFormula('=IF(AND(NOT(ISNUMBER(B1)),SUM(SKILL_TREE!$D$2:$D$30)=0),"",ROUND(MIN(100,(IF(ISNUMBER(B1),B1*10,IF(ISNUMBER(B34),B34,0))*P4_CONFIG!$B$4)+(MIN(100,AVERAGE(SKILL_TREE!$C$2:$C$30)*10)*P4_CONFIG!$B$5)),1))');
  }

  const out = ss.getSheetByName('SIGNALS_OUT');
  if (!out || out.getLastRow() < 2) return 'SIGNALS_OUT_NOT_FOUND';

  const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
  let updated = 0;

  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const r = i + 2;
    if (k === 'P4_AVG_SKILL_LEVEL') {
      out.getRange(r, 5, 1, 4).setFormulas([[
        '=IFERROR(ROUND(AVERAGE(SKILL_TREE!C2:C22),2),0)',
        '=IFERROR(ROUND(E' + r + '*10,1),0)',
        '="LVL "&TEXT(E' + r + ',"0.0")',
        '=NOW()'
      ]]);
      updated++;
    } else if (k === 'P4_SKILL_XP') {
      out.getRange(r, 5, 1, 4).setFormulas([[
        '=IFERROR(SUM(SKILL_TREE!D2:D22),0)',
        '=IFERROR(MIN(100,ROUND(E' + r + '/100,1)),0)',
        '=IF(E' + r + '>0,"PASSIVE_XP_ACTIVE","UNLOGGED")',
        '=NOW()'
      ]]);
      out.getRange(r, 9).setValue(24);
      updated++;
    } else if (k === 'P4_SKILLS_BASE_SCORE') {
      out.getRange(r, 5, 1, 4).setFormulas([[
        '=IFERROR(ROUND(MIN(100,(AVERAGE(SKILL_TREE!C2:C22)*10*P4_CONFIG!$B$5)+(IF(ISNUMBER(CALCULATIONS!B1),CALCULATIONS!B1*10,E7)*(1-P4_CONFIG!$B$5))),1),58.6)',
        '=E' + r,
        '=IF(E' + r + '>=75,"MASTERED",IF(E' + r + '>=40,"PROGRESSING","BUILDING"))',
        '=NOW()'
      ]]);
      updated++;
    }
  }

  return 'Synced ' + updated + ' key P4 signals in SIGNALS_OUT + aligned CALCULATIONS!A1 with live =NOW()';
}
