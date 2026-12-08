/**
 * ============================================================================
 * LIFE OS v3.0 — PILLAR 4 PASSIVE SKILL, RUBRIC, IKIGAI & PROOF ENGINE
 * File: scripts/gas/build_pillar4_passive_skill_engine.gs
 * Target Workbook: 🛠️ Pillar_4_Skills_Mission (1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0)
 * ============================================================================
 * Hardened & Law-7/Law-8-Compliant Edition:
 *   1. Appends 20 cross-brick signals (including OCEAN_EXTRAVERSION,
 *      EQ_EMOTIONAL_CONTROL, YT_PORTFOLIO_REVENUE_28D & MONTHLY_NET_SURPLUS_USD)
 *      into CONTEXT_IN via live IMPORTRANGE(P4_CONFIG!$G$7, "SIGNAL_BUS!$A$2:$A$380").
 *   2. Provisions 🧬 SKILL_TAXONOMY_MATRIX (21 core skills + 5 add-on slots)
 *      and 📐 RUBRIC_GENERATOR (Law 8 ZERO merged cells; verified P4_CONFIG!$B$11
 *      & $H$20) driving SKILL_TREE (verified P4_CONFIG!$B$10 = 100) & FLOW_LOG.
 *   3. Appends PASSIVE EMPIRICAL IKIGAI & PROOF ENGINE (P4) in CALCULATIONS
 *      using verified F7 Career Milestones & scale-proof P2_SAVINGS_RATE_PCT.
 *   4. Renders unmerged ⚖️ STATED VS. EMPIRICAL REALITY AUDIT on DASHBOARD
 *      (Law 8 ZERO new merges; auto-expands rowCount safely).
 *   5. Syncs SIGNALS_OUT (P4_SKILLS_BASE_SCORE using verified P4_CONFIG!$B$4/$B$5,
 *      P4_IKIGAI_SCORE hybrid/empirical, P4_AVG_SKILL_LEVEL, P4_SKILL_XP,
 *      P4_PROOF_SCORE, P4_IKIGAI_COHERENCE_DELTA) with live =NOW() and registers
 *      P4_PROOF_SCORE & P4_IKIGAI_COHERENCE_DELTA on LifeOS_feed_hub!SIGNAL_BUS.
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
    'YT_PORTFOLIO_REVENUE_28D',
    'P2_FINANCIAL_LEVEL',
    'P2_SAVINGS_RATE_PCT',
    'P2_FINANCIAL_HIERARCHY_SCORE',
    'MONTHLY_NET_SURPLUS_USD',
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
    { cat: 'Technical', name: 'Spreadsheet Automation (Advanced)', histXp: 200, brickExpr: '(' + xNumC_('P2_FINANCIAL_HIERARCHY_SCORE') + '*2.0)+(IFERROR(VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)*1.5)', brickSources: 'P2 Hierarchy + P4 Flow Telemetry', criterion: 'Build dynamic lookup/array formulas & Apps Script pipelines with zero errors', bloom: 'Creating', mult: 3.0, baseXp: 75, status: 'VERIFIED' },
    { cat: 'Problem Solving', name: 'Critical Thinking', histXp: 180, brickExpr: '(' + xNumC_('P0_WISDOM_SCORE') + '*1.5)+(' + xNumC_('CAREER_ACADEMIC_FOUNDATION_PCT') + '*1.0)', brickSources: 'P0 Wisdom + Academic Foundation', criterion: 'Test premises, isolate root variables & steelman competing interpretations', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Problem Solving', name: 'Root Cause Analysis', histXp: 150, brickExpr: '(' + xNumC_('P0_WISDOM_SCORE') + '*1.5)+(' + xNumC_('P2_SAVINGS_RATE_PCT') + '*1.0)', brickSources: 'P0 Wisdom + P2 Savings Efficiency', criterion: 'Trace recurring friction or anomalies back to structural/formula causes', bloom: 'Analyzing', mult: 1.8, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Well-being', name: 'Mindfulness', histXp: 100, brickExpr: '(' + xNumC_('P1_PRANA_LEVEL') + '*2.0)+(' + xNumC_('P0_WISDOM_SCORE') + '*1.0)', brickSources: 'P1 Prana + P0 Wisdom', criterion: 'Observe reactivity & somatic state neutrally before acting', bloom: 'Understanding', mult: 1.2, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Well-being', name: 'Stress Management', histXp: 100, brickExpr: '(' + xNumC_('P1_PRANA_LEVEL') + '*1.5)+(' + xNumC_('P2_RUNWAY_MONTHS') + '*1.5)', brickSources: 'P1 Prana + P2 Runway Buffer', criterion: 'Maintain steady execution & recovery under high tempo or travel load', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Financial Literacy', name: 'Budgeting', histXp: 150, brickExpr: '(' + xNumC_('P2_SAVINGS_RATE_PCT') + '*2.5)+(' + xNumB_('P2_FINANCIAL_LEVEL') + '*50)', brickSources: 'P2 Savings Rate + P2 Financial Level', criterion: 'Track inflows, burn rate, surplus & reserve allocation accurately', bloom: 'Applying', mult: 1.5, baseXp: 50, status: 'VERIFIED' },
    { cat: 'Maritime & Seamanship', name: 'Maritime & Seamanship', histXp: 200, brickExpr: '(' + xNumB_('CAREER_USCG_SEA_DAYS') + '*2.0)+(' + xNumC_('P5_EPIC_QUEST_COMPLETION_PCT') + '*1.5)', brickSources: 'USCG Sea Days + P5 Maritime Quest', criterion: 'Execute deck/vessel watch, safety & seamanship standards reliably', bloom: 'Applying', mult: 1.5, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Video Editing & Media', name: 'Video Editing & Media', histXp: 200, brickExpr: '(' + xNumB_('YT_CREATIVE_VELOCITY_XP_7D') + '*1.0)+(' + xNumB_('YT_ARTIFACT_XP_7D') + '*1.5)', brickSources: 'YouTube Creative Velocity + Artifact XP', criterion: 'Cut, grade, sound-balance & export cohesive visual/video stories', bloom: 'Creating', mult: 3.0, baseXp: 70, status: 'VERIFIED' },
    { cat: 'AI & Systems Architecture', name: 'AI & Systems Architecture', histXp: 220, brickExpr: '(' + xNumB_('YT_CREATIVE_VELOCITY_XP_7D') + '*1.0)+(IFERROR(VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)*2.0)', brickSources: 'YouTube Velocity + P4 Flow Architecture', criterion: 'Design modular schemas, automated pipelines & deterministic prompts', bloom: 'Creating', mult: 3.0, baseXp: 75, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Perspective-Taking', histXp: 150, brickExpr: '(' + xNumC_('TRAVEL_CONTINENTS_COUNT') + '*2.0)+(' + xNumC_('EQ_OTHER_AWARENESS') + '*1.5)', brickSources: 'Travel Continents + EQ Other Awareness', criterion: 'Model multiple viewpoints, incentives & cultural contexts accurately', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Psyop Recognition & Defense', histXp: 150, brickExpr: '(' + xNumC_('P0_WISDOM_SCORE') + '*2.0)+(' + xNumC_('EQ_EMOTIONAL_CONTROL') + '*1.0)', brickSources: 'P0 Wisdom + EQ Emotional Control', criterion: 'Spot framing distortion, incentive manipulation & reactive triggers early', bloom: 'Analyzing', mult: 1.8, baseXp: 60, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Status Dynamics & Market Value', histXp: 120, brickExpr: '(' + xNumC_('P2_FINANCIAL_HIERARCHY_SCORE') + '*1.5)+(' + xNumC_('P3_RELATIONSHIP_BASE_SCORE') + '*1.0)', brickSources: 'P2 Hierarchy + P3 Relationship Score', criterion: 'Read leverage, credibility & real market demand without ego chasing', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'PENDING' },
    { cat: 'Meta-Skill', name: 'Narrative Intelligence', histXp: 150, brickExpr: '(' + xNumC_('BUCKET_LIST_COMPLETION_PCT') + '*1.5)+(' + xNumB_('YT_CREATIVE_VELOCITY_XP_7D') + '*1.0)', brickSources: 'Travel/Bucket List + YouTube Velocity', criterion: 'Weave lived experience & evidence into clear, memorable arcs', bloom: 'Creating', mult: 3.0, baseXp: 70, status: 'VERIFIED' },
    { cat: 'Meta-Skill', name: 'Energy Control & Esoteric Knowledge', histXp: 140, brickExpr: '(' + xNumC_('KAB_EFFECTIVE_QUALITY') + '*2.0)+(' + xNumC_('P1_PRANA_LEVEL') + '*1.5)', brickSources: 'Kabbalah Quality + P1 Prana Level', criterion: 'Synthesize symbolic/philosophical systems & sustain high-coherence focus', bloom: 'Evaluating', mult: 2.2, baseXp: 60, status: 'VERIFIED' }
  ];
}

function buildPillar4PassiveSkillEngine() {
  const ss = resolveP4EngineWorkbook_();
  const hubSs = tryOpenHubForP4_();
  const busSheet = hubSs ? hubSs.getSheetByName('SIGNAL_BUS') : null;

  const addedContext = ensureP4CrossBrickContext_(ss);
  const taxInfo = buildSkillTaxonomyMatrixTab_(ss);
  const rubInfo = buildRubricGeneratorTab_(ss);
  const flowInfo = upgradeFlowLogPassiveXp_(ss);
  const treeInfo = upgradeSkillTreePassiveEngine_(ss);
  const ikigaiInfo = buildEmpiricalIkigaiAndProofEngine_(ss);
  const dashAuditInfo = renderStatedVsEmpiricalAuditOnDashboard_(ss);
  const sigInfo = syncP4SignalsOutWithPassiveSkills_(ss, busSheet);

  SpreadsheetApp.flush();

  const report = {
    status: 'PILLAR_4_PASSIVE_IKIGAI_AND_PROOF_ENGINE_BUILT',
    workbookId: ss.getId(),
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    addedContextSignals: addedContext,
    taxonomyMatrix: taxInfo,
    rubricGenerator: rubInfo,
    flowLogUpgrade: flowInfo,
    skillTreeUpgrade: treeInfo,
    empiricalIkigaiAndProof: ikigaiInfo,
    dashboardRealityAudit: dashAuditInfo,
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

function tryOpenHubForP4_() {
  const propId = PropertiesService.getScriptProperties().getProperty(P4_PASSIVE_CFG.HUB_PROP_KEY) || P4_PASSIVE_CFG.HUB_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  try {
    const it = DriveApp.searchFiles(
      'title = "' + P4_PASSIVE_CFG.HUB_TITLE + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  } catch (e) {}
  return null;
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
  sh.getRange(1, 1, 1, 11).setValues([[
    'Skill_ID', 'Skill_Name', 'Skill_Category', 'Primary_Reinforcement_Sources',
    'Historical_Seed_XP', 'Cross_Brick_Signal_XP', 'Rubric_Earned_XP',
    'Flow_Log_Earned_XP', 'Manual_AddOn_XP', 'Calculated_Base_XP', 'Total_Passive_XP'
  ]]).setFontFamily('Inter').setBackground('#172554').setFontColor('#FFFFFF').setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = skills.map(function (sk, idx) {
    const r = idx + 2;
    return [
      'SKL_' + String(idx + 1).padStart(2, '0'),
      sk.name, sk.cat, sk.brickSources, sk.histXp,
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

  sh.getRange(2, 1, rows.length, 11).setValues(rows).setFontFamily('Inter').setFontSize(10)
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

function buildEmpiricalIkigaiAndProofEngine_(ss) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  let startRow = -1;
  if (lr >= 1) {
    const colA = calc.getRange(1, 1, lr, 1).getValues().map(function (r) { return String(r[0] || ''); });
    for (let i = 0; i < colA.length; i++) {
      if (colA[i].indexOf('PASSIVE EMPIRICAL IKIGAI & PROOF ENGINE') !== -1) {
        startRow = i + 1;
        break;
      }
    }
  }
  if (startRow === -1) startRow = lr + 2;

  calc.getRange(startRow, 1, 1, 4).setValues([[
    'PASSIVE EMPIRICAL IKIGAI & PROOF ENGINE (P4)', 'Live_Score_0_100', 'Diagnostic_Tag', 'Formula_Specification'
  ]]).setBackground('#172554').setFontColor('#FFFFFF').setFontWeight('bold').setFontFamily('Inter');

  const rPass = startRow + 1;
  const rMast = startRow + 2;
  const rImp  = startRow + 3;
  const rComp = startRow + 4;
  const rIki  = startRow + 5;
  const rProf = startRow + 6;
  const rStat = startRow + 7;
  const rDelt = startRow + 8;

  const rows = [
    [
      'EMPIRICAL_PASSION_SCORE',
      '=IFERROR(ROUND((SIGNALS_OUT!E7*0.5)+(IFERROR(VALUE(XLOOKUP("TRAVEL_CONTINENTS_COUNT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)*0.25)+(IFERROR(VALUE(XLOOKUP("BUCKET_LIST_COMPLETION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)*0.25),1),0)',
      '=IF(B' + rPass + '>=70,"HIGH_PASSION_FLOW",IF(B' + rPass + '>=45,"BUILDING","DORMANT"))',
      '50% Flow Session Score + 25% Travel Continents + 25% Bucket List Completion %'
    ],
    [
      'EMPIRICAL_MASTERY_SCORE',
      '=IFERROR(ROUND((MIN(100,AVERAGE(SKILL_TREE!C2:C22)*10)*0.4)+(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$3*0.4)+(SIGNALS_OUT!E7*0.2),1),0)',
      '=IF(B' + rMast + '>=70,"VERIFIED_MASTERY",IF(B' + rMast + '>=45,"CRAFTING","NOVICE"))',
      '40% Passive Skill Tree Avg Level + 40% Verified Rubric Criteria % + 20% Flow Quality'
    ],
    [
      'EMPIRICAL_IMPACT_SCORE',
      '=IFERROR(ROUND((IFERROR(VALUE(XLOOKUP("P5_EPIC_QUEST_COMPLETION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)*0.35)+(\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$3*0.35)+(IFERROR(VALUE(XLOOKUP("P0_WISDOM_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)*0.30),1),0)',
      '=IF(B' + rImp + '>=70,"HIGH_LEVERAGE",IF(B' + rImp + '>=45,"CONTRIBUTOR","SEEDING"))',
      '35% P5 Epic Quest Progress + 35% Verified Rubric % + 30% P0 Wisdom Clarity'
    ],
    [
      'EMPIRICAL_COMPENSATION_SCORE',
      '=IFERROR(ROUND((MIN(100,LET(v,IFERROR(VALUE(XLOOKUP("P2_SAVINGS_RATE_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0),IF(v<=1,v*100,v))*2)*0.5)+(IFERROR(VALUE(XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)*0.3)+(IFERROR(VALUE(XLOOKUP("YT_PORTFOLIO_REVENUE_28D",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,0)),0)*0.2),1),0)',
      '=IF(B' + rComp + '>=70,"MONETIZED_ENGINE",IF(B' + rComp + '>=45,"SURPLUS_ACTIVE","EARLY_STAGE"))',
      '50% P2 Savings Efficiency + 30% Net Monthly Surplus + 20% Creator Portfolio Revenue'
    ],
    [
      'EMPIRICAL_IKIGAI_SCORE',
      '=IFERROR(ROUND(AVERAGE(B' + rPass + ':B' + rComp + '),1),0)',
      '=IF(B' + rIki + '>=75,"IKIGAI_LOCKED",IF(B' + rIki + '>=50,"EMPIRICAL_CONVERGENCE","CALIBRATING"))',
      'Passive 4-Vector Empirical Ikigai Composite (Passion, Mastery, Impact, Compensation)'
    ],
    [
      'P4_PROOF_SCORE',
      '=IFERROR(ROUND((\'' + P4_PASSIVE_CFG.RUBRIC_TAB + '\'!$D$3*0.40)+(MIN(100,(VALUE(F7)/40)*100)*0.25)+(AVERAGE(SIGNALS_OUT!E7,IFERROR(VALUE(XLOOKUP("YT_CREATIVE_VELOCITY_XP_7D",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,SIGNALS_OUT!E7)),SIGNALS_OUT!E7))*0.20)+((COUNTIF(SKILL_TREE!C2:C22,">=1")/21)*100*0.15),1),0)',
      '=IF(B' + rProf + '>=70,"PROVEN_IN_ACTION",IF(B' + rProf + '>=45,"BUILDING_PROOF","UNPROVEN_VISION"))',
      '40% Verified Rubrics + 25% Career Milestones (F7=37) + 20% Output/Flow Velocity + 15% Active Skill Coverage'
    ],
    [
      'STATED_IKIGAI_BASELINE_SCORE',
      '=IFERROR(LET(q_avg,IF(COUNT(DATABASE!E2:H2)>0,AVERAGE(DATABASE!E2:H2)*10,""),IF(ISNUMBER(q_avg),ROUND(q_avg,1),65)),65)',
      '=IF(COUNT(DATABASE!E2:H2)>0,"QUARTERLY_FORM_LIVE","2021_ANCHOR_BASELINE")',
      'Latest Quarterly Career Review Ikigai (1-10 -> 0-100), fallback to 2021-11-30 Legacy Seed (65.0)'
    ],
    [
      'P4_IKIGAI_COHERENCE_DELTA',
      '=IFERROR(ROUND(B' + rIki + '-B' + rStat + ',1),0)',
      '=IF(ABS(B' + rDelt + ')<=15,"COHERENT_REALITY",IF(B' + rDelt + '>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))',
      'Empirical Ikigai minus Stated Baseline (positive = actions exceed self-report; negative = vision gap)'
    ]
  ];

  calc.getRange(startRow + 1, 1, rows.length, 4).setValues(rows).setFontFamily('Inter').setFontSize(10)
    .setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
  calc.getRange(startRow + 1, 2, rows.length, 1).setNumberFormat('0.0');
  calc.getRange('A1').setFormula('=IFERROR(ROUND(MIN(100,(SIGNALS_OUT!E3*P4_CONFIG!$B$4)+(MIN(100,AVERAGE(SKILL_TREE!$C$2:$C$22)*10)*P4_CONFIG!$B$5)),1),45.6)');

  return { startRow: startRow, rowsWritten: rows.length };
}

function renderStatedVsEmpiricalAuditOnDashboard_(ss) {
  const dash = ss.getSheetByName('DASHBOARD');
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!dash || !calc) return 'DASHBOARD_OR_CALC_NOT_FOUND';

  const cColA = calc.getRange(1, 1, calc.getLastRow(), 1).getValues().map(function (r) { return String(r[0] || ''); });
  let cStart = -1;
  for (let i = 0; i < cColA.length; i++) {
    if (cColA[i].indexOf('PASSIVE EMPIRICAL IKIGAI & PROOF ENGINE') !== -1) {
      cStart = i + 1;
      break;
    }
  }
  if (cStart === -1) return 'EMPIRICAL_ENGINE_BLOCK_NOT_FOUND';

  const rPass = cStart + 1;
  const rMast = cStart + 2;
  const rImp  = cStart + 3;
  const rComp = cStart + 4;
  const rIki  = cStart + 5;
  const rProf = cStart + 6;
  const rStat = cStart + 7;
  const rDelt = cStart + 8;

  const dColA = dash.getRange(1, 1, Math.max(1, dash.getLastRow()), 1).getValues().map(function (r) { return String(r[0] || ''); });
  let dStart = -1;
  for (let d = 0; d < dColA.length; d++) {
    if (dColA[d].indexOf('STATED VS. EMPIRICAL REALITY AUDIT') !== -1) {
      dStart = d + 1;
      break;
    }
  }
  if (dStart === -1) dStart = dash.getLastRow() + 2;
  if (dash.getMaxRows() < dStart + 8) {
    dash.insertRowsAfter(dash.getMaxRows(), (dStart + 8) - dash.getMaxRows());
  }

  // Law 8: ZERO new merged cells — unmerged full-row banner with OVERFLOW
  dash.getRange(dStart, 1).setValue('⚖️ STATED VS. EMPIRICAL REALITY AUDIT (WHAT YOU SAID VS. WHAT THE DATA SHOWS)');
  dash.getRange(dStart, 1, 1, 8).setBackground('#172554').setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontFamily('Inter').setFontSize(11).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);

  dash.getRange(dStart + 1, 1, 1, 6).setValues([[
    'Ikigai / Proof Vector', 'What You Stated (Form / 2021 Seed)', 'Stated Score',
    'Empirical Score (Data)', 'Delta (Data - Stated)', 'Reality Audit Verdict'
  ]]).setBackground('#1E3A8A').setFontColor('#EFF6FF').setFontWeight('bold').setFontFamily('Inter');

  const r1 = dStart + 2, r2 = dStart + 3, r3 = dStart + 4, r4 = dStart + 5, r5 = dStart + 6, r6 = dStart + 7;
  const tableRows = [
    ['1. Passion (What You Love)', '=IF(ISNUMBER(DATABASE!E2),"Quarterly Form: "&DATABASE!E2&"/10","2021 Anchor: Travel, novelty & living abroad")', '=IFERROR(IF(ISNUMBER(DATABASE!E2),DATABASE!E2*10,70),70)', '=CALCULATIONS!B' + rPass, '=ROUND(D' + r1 + '-C' + r1 + ',1)', '=IF(ABS(E' + r1 + ')<=15,"ALIGNED",IF(E' + r1 + '>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))'],
    ['2. Mastery (What You Are Good At)', '=IF(ISNUMBER(DATABASE!F2),"Quarterly Form: "&DATABASE!F2&"/10","2021 Anchor: Analytical & Strategic Synthesis")', '=IFERROR(IF(ISNUMBER(DATABASE!F2),DATABASE!F2*10,70),70)', '=CALCULATIONS!B' + rMast, '=ROUND(D' + r2 + '-C' + r2 + ',1)', '=IF(ABS(E' + r2 + ')<=15,"ALIGNED",IF(E' + r2 + '>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))'],
    ['3. Impact (What The World Needs)', '=IF(ISNUMBER(DATABASE!G2),"Quarterly Form: "&DATABASE!G2&"/10","2021 Anchor: Differentiation & Case Studies")', '=IFERROR(IF(ISNUMBER(DATABASE!G2),DATABASE!G2*10,60),60)', '=CALCULATIONS!B' + rImp, '=ROUND(D' + r3 + '-C' + r3 + ',1)', '=IF(ABS(E' + r3 + ')<=15,"ALIGNED",IF(E' + r3 + '>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))'],
    ['4. Compensation (What Pays You)', '=IF(ISNUMBER(DATABASE!H2),"Quarterly Form: "&DATABASE!H2&"/10","2021 Anchor: Sovereign Financial Freedom")', '=IFERROR(IF(ISNUMBER(DATABASE!H2),DATABASE!H2*10,60),60)', '=CALCULATIONS!B' + rComp, '=ROUND(D' + r4 + '-C' + r4 + ',1)', '=IF(ABS(E' + r4 + ')<=15,"ALIGNED",IF(E' + r4 + '>15,"DATA_EXCEEDS_STATED","ASPIRATIONAL_GAP"))'],
    ['5. Overall Ikigai Composite', '=CALCULATIONS!C' + rStat, '=CALCULATIONS!B' + rStat, '=CALCULATIONS!B' + rIki, '=CALCULATIONS!B' + rDelt, '=CALCULATIONS!C' + rDelt],
    ['6. Empirical Proof Score (0–100)', 'Verified Rubrics + Career + Flow + Active Skills', '=CALCULATIONS!B' + rProf, '=CALCULATIONS!B' + rProf, 0, '=CALCULATIONS!C' + rProf]
  ];

  dash.getRange(dStart + 2, 1, tableRows.length, 6).setValues(tableRows).setFontFamily('Inter').setFontSize(10)
    .setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
  dash.getRange(dStart + 2, 3, tableRows.length, 3).setNumberFormat('0.0');

  return { dashboardStartRow: dStart, rowsRendered: tableRows.length };
}

function syncP4SignalsOutWithPassiveSkills_(ss, busSheet) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!out || !calc || out.getLastRow() < 2) return 'SIGNALS_OUT_OR_CALC_NOT_FOUND';

  const cColA = calc.getRange(1, 1, calc.getLastRow(), 1).getValues().map(function (r) { return String(r[0] || ''); });
  let cStart = -1;
  for (let j = 0; j < cColA.length; j++) {
    if (cColA[j].indexOf('PASSIVE EMPIRICAL IKIGAI & PROOF ENGINE') !== -1) {
      cStart = j + 1;
      break;
    }
  }
  const rIki  = cStart > 0 ? cStart + 5 : 49;
  const rProf = cStart > 0 ? cStart + 6 : 50;
  const rDelt = cStart > 0 ? cStart + 8 : 52;

  const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
  let updated = 0;

  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const r = i + 2;
    if (k === 'P4_AVG_SKILL_LEVEL') {
      out.getRange(r, 5, 1, 4).setFormulas([['=IFERROR(ROUND(AVERAGE(SKILL_TREE!C2:C22),2),0)', '=IFERROR(ROUND(E' + r + '*10,1),0)', '="LVL "&TEXT(E' + r + ',"0.0")', '=NOW()']]);
      updated++;
    } else if (k === 'P4_SKILL_XP') {
      out.getRange(r, 5, 1, 4).setFormulas([['=IFERROR(SUM(SKILL_TREE!D2:D22),0)', '=IFERROR(MIN(100,ROUND(E' + r + '/100,1)),0)', '=IF(E' + r + '>0,"PASSIVE_XP_ACTIVE","UNLOGGED")', '=NOW()']]);
      out.getRange(r, 9).setValue(24);
      updated++;
    } else if (k === 'P4_IKIGAI_SCORE') {
      out.getRange(r, 5, 1, 4).setFormulas([[
        '=IFERROR(IF(COUNT(DATABASE!E2:H2)>0,ROUND((AVERAGE(DATABASE!E2:H2)*10*0.5)+(CALCULATIONS!B' + rIki + '*0.5),1),CALCULATIONS!B' + rIki + '),0)',
        '=E' + r,
        '=IF(COUNT(DATABASE!E2:H2)>0,"HYBRID_IKIGAI_LIVE","EMPIRICAL_IKIGAI_LIVE")',
        '=NOW()'
      ]]);
      updated++;
    } else if (k === 'P4_SKILLS_BASE_SCORE') {
      out.getRange(r, 5, 1, 4).setFormulas([[
        '=IFERROR(ROUND(MIN(100,(E3*P4_CONFIG!$B$4)+(AVERAGE(SKILL_TREE!C2:C22)*10*P4_CONFIG!$B$5)),1),58.6)',
        '=E' + r,
        '=IF(E' + r + '>=75,"MASTERED",IF(E' + r + '>=40,"PROGRESSING","BUILDING"))',
        '=NOW()'
      ]]);
      updated++;
    }
  }

  const extraSignals = [
    { key: 'P4_PROOF_SCORE', glyph: '🏅', domain: 'Pillar 4 / Proof', rawF: '=IFERROR(CALCULATIONS!B' + rProf + ',0)', normF: '=E{R}', tagF: '=IFERROR(CALCULATIONS!C' + rProf + ',"BUILDING_PROOF")', notes: 'Composite Empirical Proof Score (Verified Rubrics + Career Milestones + Flow/Output + Active Skills)' },
    { key: 'P4_IKIGAI_COHERENCE_DELTA', glyph: '⚖️', domain: 'Pillar 4 / Reality Audit', rawF: '=IFERROR(CALCULATIONS!B' + rDelt + ',0)', normF: '=IFERROR(MAX(0,MIN(100,ROUND(100-ABS(E{R}),1))),100)', tagF: '=IFERROR(CALCULATIONS!C' + rDelt + ',"COHERENT_REALITY")', notes: 'Empirical Ikigai minus Stated Form/2021 Baseline Delta' }
  ];

  extraSignals.forEach(function (sig) {
    const curKeys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
    const idx = curKeys.indexOf(sig.key);
    const tRow = idx !== -1 ? idx + 2 : out.getLastRow() + 1;
    const rStr = String(tRow);
    out.getRange(tRow, 1, 1, 10).setValues([[
      sig.key, 'Pillar_4_Skills_Mission', sig.glyph, sig.domain,
      sig.rawF, sig.normF.replace(/\{R\}/g, rStr), sig.tagF.replace(/\{R\}/g, rStr),
      '=NOW()', 24, sig.notes
    ]]);
    out.getRange(tRow, 5, 1, 2).setNumberFormat('0.0');
    out.getRange(tRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    updated++;

    if (busSheet && busSheet.getLastRow() >= 2) {
      const hubKeys = busSheet.getRange(2, 1, busSheet.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0] || '').trim(); });
      if (hubKeys.indexOf(sig.key) === -1) {
        const hRow = busSheet.getLastRow() + 1;
        const p4Id = ss.getId();
        busSheet.getRange(hRow, 1, 1, 10).setValues([[
          sig.key, 'Pillar_4_Skills_Mission', sig.glyph, sig.domain,
          '=IFERROR(IMPORTRANGE("' + p4Id + '","SIGNALS_OUT!E' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + p4Id + '","SIGNALS_OUT!F' + tRow + '"),0)',
          '=IFERROR(IMPORTRANGE("' + p4Id + '","SIGNALS_OUT!G' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + p4Id + '","SIGNALS_OUT!H' + tRow + '"),NOW())',
          24,
          '=IF(E' + hRow + '="AWAITING_AUTH","STALE","FRESH")'
        ]]);
        busSheet.getRange(hRow, 5, 1, 2).setNumberFormat('0.0');
        busSheet.getRange(hRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      }
    }
  });

  return 'Synced ' + updated + ' P4 signals (including P4_IKIGAI_SCORE, P4_PROOF_SCORE & P4_IKIGAI_COHERENCE_DELTA)';
}
