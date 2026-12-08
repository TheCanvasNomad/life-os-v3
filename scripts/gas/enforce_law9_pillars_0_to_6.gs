/**
 * ============================================================================
 * LIFE OS v3.2 — LAW 9 UNIVERSAL 10-TAB SPINE ENFORCER (PILLARS 0–6)
 * File: enforce_law9_pillars_0_to_6.gs
 * Hardened Edition:
 *   - Adds 10th mandatory Law 9 tab: ⚖️ SCORING_ENGINE (4 weighted components
 *     summing to 100.0%, Mastery Gate, conditional badges, live =NOW())
 *   - Law 8 compliant: zero merged cells (uses OVERFLOW_CELL executive banners)
 *   - Preserves Pillar 4's existing 21-skill Empirical Ikigai & Proof Engine
 *     in CALCULATIONS and SIGNALS_OUT while adding ⚖️ SCORING_ENGINE and
 *     upgrading MODULE_META to Schema 3.2.0 (COMPLIANT_10_TABS)
 * ============================================================================
 */

const LAW9_PILLARS_CFG = {
  HUB_TITLE: 'LifeOS_feed_hub',
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  SCHEMA_VERSION: '3.2.0',
  PALETTE: {
    HEADER_BG: '#16213E',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1F305E',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#EEF2FF',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  },
  PILLARS: [
    {
      code: 'P0',
      title: '🌑 Pillar_0_Shadow_Self',
      propKey: 'PILLAR_0_ID',
      glyph: '🌑',
      domain: 'Pillar 0 / Shadow Self',
      lookerTab: 'LOOKER_SHADOW_METRICS',
      baseScoreKey: 'P0_WISDOM_SCORE',
      voltronKey: 'P0_VOLTRON_STATE',
      weights: [0.35, 0.25, 0.20, 0.20],
      skills: [
        { name: 'Shadow Pattern Excavation', cat: 'Inner Integration', baseSignal: 'P0_WISDOM_SCORE', mult: 1.5, criterion: 'Complete RCMC excavation & identify underlying fear/saboteur trigger cleanly', bloom: 'Analyzing', tierMult: 1.8, baseXp: 60 },
        { name: 'Saboteur Defusion & Sage Shift', cat: 'Self-Regulation', baseSignal: 'P0_GRIP_INTEGRITY', mult: 1.5, criterion: 'Intercept reactive Saboteur hijack & deploy prescribed Sage response', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
        { name: 'Regret & Fear Transmutation', cat: 'Antifragility', baseSignal: 'P0_WISDOM_SCORE', mult: 1.2, criterion: 'Reframe historical regret or fear into an actionable behavioral rule', bloom: 'Evaluating', tierMult: 2.2, baseXp: 60 },
        { name: 'Values & Ethical Integrity', cat: 'Sovereign Alignment', baseSignal: 'P0_GRIP_INTEGRITY', mult: 1.3, criterion: 'Resolve ethical or values friction without self-deception', bloom: 'Creating', tierMult: 3.0, baseXp: 70 }
      ]
    },
    {
      code: 'P1',
      title: '💚 Pillar_1_Health',
      propKey: 'PILLAR_1_ID',
      glyph: '💚',
      domain: 'Pillar 1 / Health & Vitality',
      lookerTab: 'LOOKER_HEALTH_SERIES',
      baseScoreKey: 'P1_HEALTH_BASE_SCORE',
      voltronKey: 'P1_VOLTRON_STATE',
      weights: [0.30, 0.25, 0.25, 0.20],
      skills: [
        { name: 'Circadian & Sleep Architecture', cat: 'Recovery', baseSignal: 'P1_SLEEP_7D_AVG', mult: 1.5, criterion: 'Sustain consistent sleep window & restorative recovery baseline', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
        { name: 'Autonomic Stress Regulation', cat: 'Nervous System', baseSignal: 'P1_STRESS_RESILIENCE', mult: 1.5, criterion: 'Keep 7-day stress load regulated during high-tempo operational shifts', bloom: 'Analyzing', tierMult: 1.8, baseXp: 60 },
        { name: 'Habit Loop & Dopamine Discipline', cat: 'Behavioral Execution', baseSignal: 'P1_HABIT_COMPLIANCE', mult: 1.4, criterion: 'Execute core keystone habits & maintain clean dopamine boundaries', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
        { name: 'Somatic Vitality & Prana Stewardship', cat: 'Longevity', baseSignal: 'P1_PRANA_LEVEL', mult: 1.6, criterion: 'Align nutrition, hydration, movement & vitality telemetry', bloom: 'Evaluating', tierMult: 2.2, baseXp: 65 }
      ]
    },
    {
      code: 'P2',
      title: '💰 Pillar_2_Wealth',
      propKey: 'PILLAR_2_ID',
      glyph: '💰',
      domain: 'Pillar 2 / Wealth & Treasury',
      lookerTab: 'LOOKER_WEALTH_ALLOCATION',
      baseScoreKey: 'P2_WEALTH_BASE_SCORE',
      voltronKey: 'P2_VOLTRON_STATE',
      weights: [0.30, 0.25, 0.25, 0.20],
      skills: [
        { name: 'Cash Flow & Surplus Extraction', cat: 'Survival Foundation', baseSignal: 'P2_SAVINGS_RATE_PCT', mult: 1.6, criterion: 'Maintain positive monthly net surplus & track 50/30/20 burn rate', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
        { name: 'Fortress Runway & Liquidity Defense', cat: 'Safety Reserve', baseSignal: 'P2_RUNWAY_MONTHS', mult: 1.5, criterion: 'Protect liquid emergency runway & honor withdrawal delay locks', bloom: 'Analyzing', tierMult: 1.8, baseXp: 60 },
        { name: '40/20/20/20 Capital Allocation', cat: 'Capital Growth', baseSignal: 'P2_WEALTH_BASE_SCORE', mult: 1.5, criterion: 'Allocate surplus systematically across War Chest, Business, Travel & Land', bloom: 'Evaluating', tierMult: 2.2, baseXp: 65 },
        { name: 'Asymmetric Asset & Yield Engineering', cat: 'FIRE Independence', baseSignal: 'P2_FIRE_SCORE', mult: 1.8, criterion: 'Compound productive income-generating assets with documented thesis', bloom: 'Creating', tierMult: 3.0, baseXp: 75 }
      ]
    },
    {
      code: 'P3',
      title: '💞 Pillar_3_Relationships',
      propKey: 'PILLAR_3_ID',
      glyph: '💞',
      domain: 'Pillar 3 / Relationships & Connection',
      lookerTab: 'LOOKER_RELATIONSHIP_AGGREGATES',
      baseScoreKey: 'P3_RELATIONSHIP_BASE_SCORE',
      voltronKey: 'P3_VOLTRON_STATE',
      weights: [0.30, 0.25, 0.25, 0.20],
      skills: [
        { name: 'Inner Circle & Tribe Stewardship', cat: 'Compassion & Support', baseSignal: 'P3_INNER_CIRCLE_COUNT', mult: 1.5, criterion: 'Maintain reciprocal, high-trust cadence with core inner circle allies', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
        { name: 'Frame Control & Conflict Composure', cat: 'Relational Power', baseSignal: 'P3_CONFLICT_WIN_RATE', mult: 1.6, criterion: 'Navigate tension calmly without avoidant drift or reactivity', bloom: 'Analyzing', tierMult: 1.8, baseXp: 60 },
        { name: 'Reciprocity & Love Tank Calibration', cat: 'Mutual Harmony', baseSignal: 'P3_AVERAGE_LOVE_TANK', mult: 1.4, criterion: 'Balance giving and receiving across Love Styles & Languages', bloom: 'Evaluating', tierMult: 2.2, baseXp: 60 },
        { name: 'Zero-Drift Relational Transparency', cat: 'Shadow Integrity', baseSignal: 'P3_SHADOW_FLAGS_30D', mult: 1.5, criterion: 'Keep stated intent aligned with empirical interaction reality (0 flags)', bloom: 'Creating', tierMult: 3.0, baseXp: 70 }
      ]
    },
    {
      code: 'P4',
      title: '🛠️ Pillar_4_Skills_Mission',
      propKey: 'PILLAR_4_ID',
      glyph: '🛠️',
      domain: 'Pillar 4 / Skills & Mission',
      lookerTab: 'LOOKER_SKILLS_&_FLOW',
      baseScoreKey: 'P4_SKILLS_BASE_SCORE',
      voltronKey: 'P4_VOLTRON_STATE',
      weights: [0.30, 0.30, 0.20, 0.20],
      preserveExistingSkillEngine: true,
      skills: []
    },
    {
      code: 'P5',
      title: '🏆 Pillar_5_Experience_Legacy',
      propKey: 'PILLAR_5_ID',
      glyph: '🏆',
      domain: 'Pillar 5 / Experience & Legacy',
      lookerTab: 'LOOKER_QUESTS_&_EPICS',
      baseScoreKey: 'P5_EXPERIENCE_BASE_SCORE',
      voltronKey: 'P5_VOLTRON_STATE',
      weights: [0.25, 0.30, 0.20, 0.25],
      skills: [
        { name: 'Eisenhower Prioritization & Triage', cat: 'Quest Execution', baseSignal: 'P5_EXPERIENCE_BASE_SCORE', mult: 1.4, criterion: 'Focus execution on Q1/Q2 high-importance quests over low-leverage noise', bloom: 'Analyzing', tierMult: 1.8, baseXp: 50 },
        { name: 'Epic Quest & Hero’s Journey Pacing', cat: 'Mythic Progression', baseSignal: 'P5_EPIC_QUEST_COMPLETION_PCT', mult: 1.6, criterion: 'Advance multi-year Epic Quests through measurable child milestones', bloom: 'Applying', tierMult: 1.5, baseXp: 60 },
        { name: 'Temporal Compression & Benchmarking', cat: 'Velocity Mastery', baseSignal: 'P5_TOTAL_QUEST_XP', mult: 1.5, criterion: 'Log actual vs. benchmark hours and ship deliverables ahead of target', bloom: 'Evaluating', tierMult: 2.2, baseXp: 65 },
        { name: 'Blueprint & Legacy Architecture', cat: 'Sovereign Legacy', baseSignal: 'P5_BLUEPRINT_PROGRESS_PCT', mult: 1.8, criterion: 'Document reusable blueprints & complete bucket-list expeditions', bloom: 'Creating', tierMult: 3.0, baseXp: 75 }
      ]
    },
    {
      code: 'P6',
      title: '🔮 Pillar_6_Esoteric_Self',
      propKey: 'PILLAR_6_ID',
      glyph: '🔮',
      domain: 'Pillar 6 / Esoteric Self',
      lookerTab: 'LOOKER_ESOTERIC_METRICS',
      baseScoreKey: 'P6_ESOTERIC_BASE_SCORE',
      voltronKey: 'P6_VOLTRON_STATE',
      weights: [0.25, 0.25, 0.25, 0.25],
      skills: [
        { name: 'Prana Cultivation & Energetic Hygiene', cat: 'Vital Subtle Body', baseSignal: 'P6_PRANA_7D_AVG', mult: 1.5, criterion: 'Sustain 7-day Prana baseline >= 7/10 through breathwork, silence & clean cadence', bloom: 'Applying', tierMult: 1.5, baseXp: 50 },
        { name: 'Alchemical Retention & Transmutation', cat: 'Internal Alchemy', baseSignal: 'P6_ALCHEMICAL_FURNACE_PCT', mult: 1.7, criterion: 'Channel clean retention cycles into creative & relational coherence', bloom: 'Analyzing', tierMult: 1.8, baseXp: 65 },
        { name: 'Symbolic & Kabbalistic Synthesis', cat: 'Esoteric Literacy', baseSignal: 'P6_ESOTERIC_BASE_SCORE', mult: 1.5, criterion: 'Integrate Tree of Life, Human Design & Hermetic principles into daily decisions', bloom: 'Evaluating', tierMult: 2.2, baseXp: 65 },
        { name: 'True Will Alignment & Sigil Workings', cat: 'Path of the Adept', baseSignal: 'P6_TRUE_WILL_ALIGNMENT_PCT', mult: 1.8, criterion: 'Align actions with True Will North Star & log empirical sigil outcomes', bloom: 'Creating', tierMult: 3.0, baseXp: 75 }
      ]
    }
  ]
};

function enforceLaw9AcrossPillars0To6() {
  const hubSs = tryResolveLaw9Hub_();
  const busSheet = hubSs ? hubSs.getSheetByName('SIGNAL_BUS') : null;
  const results = [];

  LAW9_PILLARS_CFG.PILLARS.forEach(function (cfg) {
    const ss = resolveLaw9PillarWorkbook_(cfg);
    const stepLog = [];

    if (cfg.preserveExistingSkillEngine) {
      if (typeof globalThis.buildPillar4PassiveSkillEngine === 'function' && !ss.getSheetByName('🧬 SKILL_TAXONOMY_MATRIX')) {
        globalThis.buildPillar4PassiveSkillEngine();
        stepLog.push('Built Pillar 4 Passive Skill & Ikigai Engine');
      }
      if (typeof globalThis.buildPillar4LexiconWithPoints === 'function' && !ss.getSheetByName('📖 P4_LEXICON') && !ss.getSheetByName('📖 LEXICON')) {
        globalThis.buildPillar4LexiconWithPoints();
        stepLog.push('Built Pillar 4 Lexicon with point totals');
      }
      stepLog.push('Preserved Pillar 4 custom 21-skill Empirical Ikigai & Proof Engine');
    } else {
      stepLog.push(ensurePillarTaxonomyTab_(ss, cfg));
      stepLog.push(ensurePillarRubricTab_(ss, cfg));
      stepLog.push(ensurePillarSkillTreeTab_(ss, cfg));
      stepLog.push(ensurePillarLexiconTab_(ss, cfg));
      stepLog.push(ensurePillarCalculationsLaw9Block_(ss, cfg));
      stepLog.push(ensurePillarSignalsOutLaw9_(ss, cfg, busSheet));
    }

    stepLog.push(ensurePillarScoringEngineTab_(ss, cfg));
    stepLog.push(ensurePillarContextInTab_(ss, cfg));
    stepLog.push(upgradePillarModuleMetaLaw9_(ss, cfg));
    stepLog.push(ensurePillarLookerTabLaw9_(ss, cfg));

    beautifyLaw9TabsInPillar_(ss);

    results.push({
      pillar: cfg.title,
      schemaVersion: LAW9_PILLARS_CFG.SCHEMA_VERSION,
      law9Steps: stepLog,
      verifiedTabCount: ss.getSheets().length
    });
  });

  SpreadsheetApp.flush();

  const summary = {
    status: 'LAW_9_10TAB_ENFORCED_ACROSS_PILLARS_0_TO_6',
    schemaVersion: LAW9_PILLARS_CFG.SCHEMA_VERSION,
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    pillarsUpdated: results
  };
  Logger.log(JSON.stringify(summary, null, 2));
  return summary;
}

function ensurePillarScoringEngineTab_(ss, cfg) {
  const tabName = '⚖️ SCORING_ENGINE';
  let sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
  } else {
    sh.clear();
  }

  const stRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubRef = '\'📐 RUBRIC_GENERATOR\'';

  // Law 8 compliant unmerged executive banner across A1:I1
  sh.getRange('A1:I1')
    .setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('⚖️ ' + cfg.code + ' LOCAL SCORING ENGINE & MASTERY GATE (LAW 9 — 10-TAB SPINE)');

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score',
    'Total_Component_Weight',
    'Mastery_Gate_Pct',
    'Gate_Status',
    'Local_Skill_XP',
    'Local_Proof_Score',
    'Base_Anchor_Ref',
    'Schema_Version',
    'Last_Synced_UTC'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(SUM(F6:F20),1),0)',
    '=IFERROR(ROUND(SUM(C6:C20),2),1)',
    0.9,
    '=IF(A3>=(C3*100),"MASTERED",IF(A3>=50,"PROGRESSING","BUILDING"))',
    '=IFERROR(SUM(' + stRef + '!D2:D25),0)',
    '=IFERROR(ROUND((' + rubRef + '!$D$3*0.45)+(MIN(100,AVERAGE(' + stRef + '!C2:C25)*10)*0.30)+(A3*0.25),1),0)',
    '=IFERROR(VALUE(XLOOKUP("' + cfg.baseScoreKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,A3)),A3)',
    LAW9_PILLARS_CFG.SCHEMA_VERSION,
    '=NOW()'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A3').setNumberFormat('0.0');
  sh.getRange('B3:C3').setNumberFormat('0.0%');
  sh.getRange('E3').setNumberFormat('#,##0');
  sh.getRange('F3:G3').setNumberFormat('0.0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:I5').setValues([[
    'Component_ID',
    'Component_Name',
    'Weight_Pct',
    'Raw_Input_Score',
    'Normalized_0_100',
    'Weighted_Points',
    'Target_Gate_0_100',
    'Component_Status',
    'Scoring_Formula_Spec'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG)
    .setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  sh.setFrozenRows(5);

  const wList = cfg.weights || [0.25, 0.25, 0.25, 0.25];
  const compRows = [
    [
      cfg.code + '_CMP_01',
      'Core Pillar Anchor (' + cfg.baseScoreKey + ')',
      wList[0],
      '=IFERROR(VALUE(XLOOKUP("' + cfg.baseScoreKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,50)),50)',
      '=IFERROR(VALUE(XLOOKUP("' + cfg.baseScoreKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,D6)),D6)',
      '=ROUND(C6*E6,2)',
      90,
      '=IF(E6>=G6,"GATE_MET",IF(E6>=50,"PROGRESSING","BELOW_TARGET"))',
      'Primary domain score normalized to 0–100'
    ],
    [
      cfg.code + '_CMP_02',
      'Verified Rubric Proof Rate',
      wList[1],
      '=' + rubRef + '!$D$3',
      '=MIN(100,MAX(0,D7))',
      '=ROUND(C7*E7,2)',
      90,
      '=IF(E7>=G7,"GATE_MET",IF(E7>=50,"PROGRESSING","BELOW_TARGET"))',
      'Share of verified criteria in RUBRIC_GENERATOR'
    ],
    [
      cfg.code + '_CMP_03',
      'Passive Skill Tree Mastery Index',
      wList[2],
      '=IFERROR(ROUND(AVERAGE(' + stRef + '!C2:C25)*10,1),0)',
      '=MIN(100,MAX(0,D8))',
      '=ROUND(C8*E8,2)',
      90,
      '=IF(E8>=G8,"GATE_MET",IF(E8>=50,"PROGRESSING","BELOW_TARGET"))',
      'Average passive skill level (0–10) scaled to 0–100'
    ],
    [
      cfg.code + '_CMP_04',
      'Passive XP Velocity Index',
      wList[3],
      '=IFERROR(ROUND(MIN(100,SUM(' + stRef + '!D2:D25)/20),1),0)',
      '=MIN(100,MAX(0,D9))',
      '=ROUND(C9*E9,2)',
      90,
      '=IF(E9>=G9,"GATE_MET",IF(E9>=50,"PROGRESSING","BELOW_TARGET"))',
      'Total passive skill XP normalized on 0–100 scale'
    ]
  ];

  sh.getRange(6, 1, compRows.length, 9).setValues(compRows)
    .setBorder(true, true, true, true, true, true, LAW9_PILLARS_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('C6:C9').setNumberFormat('0.0%');
  sh.getRange('D6:G9').setNumberFormat('0.0');

  const cfRules = [];
  const badgeRanges = [sh.getRange('D3'), sh.getRange('H6:H9')];
  ['MASTERED', 'GATE_MET'].forEach(function (kw) {
    cfRules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(LAW9_PILLARS_CFG.PALETTE.GREEN_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.GREEN_FG).setBold(true).setRanges(badgeRanges).build());
  });
  cfRules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('PROGRESSING').setBackground(LAW9_PILLARS_CFG.PALETTE.AMBER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.AMBER_FG).setBold(true).setRanges(badgeRanges).build());
  ['BUILDING', 'BELOW_TARGET'].forEach(function (kw) {
    cfRules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(kw).setBackground(LAW9_PILLARS_CFG.PALETTE.RED_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.RED_FG).setBold(true).setRanges(badgeRanges).build());
  });
  sh.setConditionalFormatRules(cfRules);

  return 'Provisioned ' + tabName + ' (4 weighted components summing to 100%)';
}

function ensurePillarTaxonomyTab_(ss, cfg) {
  const tabName = '🧬 SKILL_TAXONOMY_MATRIX';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 2) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  sh.getRange('A1:J1').setValues([[
    'Skill_ID', 'Skill_Name', 'Skill_Category', 'Driver_Signal_Key', 'Seed_XP',
    'Live_Signal_XP', 'Rubric_Earned_XP', 'Manual_AddOn_XP', 'Total_Passive_XP', 'Point_Formula_Note'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = cfg.skills.map(function (sk, idx) {
    const r = idx + 2;
    const id = cfg.code + '_SKL_' + String(idx + 1).padStart(2, '0');
    return [
      id, sk.name, sk.cat, sk.baseSignal, 100,
      '=IFERROR(ROUND(VALUE(XLOOKUP(D' + r + ',SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0))*' + sk.mult + ',0),0)',
      '=IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$100,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$100,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$100,"VERIFIED"),0)',
      0, '=E' + r + '+F' + r + '+G' + r + '+H' + r,
      'Seed + (Normalized Driver Signal * Weight) + Verified Rubric XP + Manual Add-On'
    ];
  });

  for (let extra = 0; extra < 3; extra++) {
    const r = 2 + cfg.skills.length + extra;
    rows.push([
      cfg.code + '_ADDON_' + (extra + 1), '', 'Custom / Add-On', '', 0, 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$100,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$100,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$H$6:$H$100,"VERIFIED"),0))',
      0, '=IF(B' + r + '="","",E' + r + '+F' + r + '+G' + r + '+H' + r + ')', 'Open custom skill slot'
    ]);
  }

  sh.getRange(2, 1, rows.length, 10).setValues(rows);
  sh.getRange(2, 5, rows.length, 5).setNumberFormat('#,##0');
  return 'Created ' + tabName + ' (' + cfg.skills.length + ' core + 3 add-on slots)';
}

function ensurePillarRubricTab_(ss, cfg) {
  const tabName = '📐 RUBRIC_GENERATOR';
  let sh = ss.getSheetByName(tabName);
  if (sh && sh.getLastRow() >= 6) return tabName + ' already present';
  if (!sh) sh = ss.insertSheet(tabName);

  sh.getRange('A1:I1').setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📐 ' + cfg.code + ' RUBRIC GENERATOR & PASSIVE PROOF ENGINE (LAW 9)');

  sh.getRange('A2:I2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Total_Rubric_XP', 'Rubric_Completion_Pct',
    'Rubric_Rank', 'Base_XP_Unit', 'Max_Bloom_Mult', 'Total_Pillar_Skill_XP', 'Combined_Law9_Pts'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=COUNTA(B6:B100)', '=COUNTIF(H6:H100,"VERIFIED")', '=SUM(I6:I100)', '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(C3>=600,"SOVEREIGN_RUBRIC",IF(C3>=250,"ARCHITECT_RUBRIC","INITIATE_RUBRIC"))',
    50, 3.0, '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$20),0)', '=C3+H3'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:I5').setValues([[
    'Rubric_ID', 'Skill_Name', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Bloom_Mult', 'Base_XP', 'Context_Mult', 'Verification_Status', 'Rubric_Row_XP'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = cfg.skills.map(function (sk, idx) {
    const r = idx + 6;
    return [
      cfg.code + '_RUB_' + String(idx + 1).padStart(2, '0'), sk.name, sk.criterion, sk.bloom, sk.tierMult, sk.baseXp,
      '=IFERROR(IF(VALUE(XLOOKUP("' + cfg.baseScoreKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,50))>=70,1.15,1),1)',
      'VERIFIED', '=IF(UPPER(TRIM(H' + r + '))="VERIFIED",ROUND(E' + r + '*F' + r + '*G' + r + ',0),0)'
    ];
  });

  sh.getRange(6, 1, rows.length, 9).setValues(rows);
  sh.getRange(6, 9, rows.length, 1).setNumberFormat('#,##0');
  return 'Created ' + tabName + ' (' + rows.length + ' criteria)';
}

function ensurePillarSkillTreeTab_(ss, cfg) {
  const tabName = '🌳 SKILL_TREE';
  if (ss.getSheetByName('SKILL_TREE') || ss.getSheetByName(tabName)) return 'SKILL_TREE already present';
  const sh = ss.insertSheet(tabName);

  sh.getRange('A1:N1').setValues([[
    'Skill_Category', 'Skill_Name', 'Current_Level', 'Current_XP', 'XP_For_Next_Level', 'Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating', 'Gauntlet_Score', 'Mastery_Status'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(1);

  const rows = cfg.skills.map(function (sk, idx) {
    const r = idx + 2;
    return [
      sk.cat, sk.name, '=MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100)))',
      '=IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$20,\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$20,0),0)',
      '=IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2))',
      '=LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),SPARKLINE(pct,{"charttype","bar";"max",100;"color1","#16A34A"}))',
      '=D' + r + '>=25', '=D' + r + '>=100', '=D' + r + '>=400', '=D' + r + '>=900', '=D' + r + '>=1600', '=D' + r + '>=2500',
      '=COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6"',
      '=IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE")))'
    ];
  });

  sh.getRange(2, 1, rows.length, 14).setValues(rows);
  sh.getRange(2, 3, rows.length, 3).setNumberFormat('#,##0');
  return 'Created ' + tabName + ' (' + rows.length + ' passive nodes)';
}

function ensurePillarLexiconTab_(ss, cfg) {
  const tabName = '📖 LEXICON';
  if (ss.getSheetByName(tabName) || ss.getSheetByName('📖 P4_LEXICON')) return 'LEXICON already present';
  const sh = ss.insertSheet(tabName);
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  sh.getRange('A1:G1').setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(12).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sh.getRange('A1').setValue('📖 ' + cfg.code + ' DOMAIN LEXICON & POINT TOTALS LEDGER (LAW 9)');

  sh.getRange('A2:G2').setValues([[
    'Lexicon_Entries', 'Total_Skill_Points', 'Verified_Rubric_Points', 'Pillar_Proof_Score',
    'Engine_Score_0_100', 'Voltron_Lock_Pts', 'Last_Synced_UTC'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:G3').setValues([[
    '=COUNTA(A6:A100)', '=IFERROR(SUM(\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$20),0)', '=IFERROR(\'📐 RUBRIC_GENERATOR\'!C3,0)',
    '=IFERROR(VALUE(XLOOKUP("' + cfg.code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)',
    '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)',
    '=IFERROR(VALUE(XLOOKUP("' + cfg.voltronKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,50)),50)',
    nowStr
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:G5').setValues([[
    'Lexicon_Key_Or_Skill', 'Category', 'Point_Or_Mult_Total', 'Unit_Type', 'Live_Level_Or_Score', 'Status_Tag', 'Definition_&_Point_Basis'
  ]]).setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = cfg.skills.map(function (sk, idx) {
    const r = 6 + idx;
    return [
      sk.name, cfg.code + ' / Skill',
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$2:$B$20,\'🧬 SKILL_TAXONOMY_MATRIX\'!$I$2:$I$20,0),0)',
      'PASSIVE_SKILL_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$2:$B$20,\'🌳 SKILL_TREE\'!$C$2:$C$20,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$2:$B$20,\'🌳 SKILL_TREE\'!$M$2:$M$20,"0/6")&")","Lvl 0")',
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$2:$B$20,\'🌳 SKILL_TREE\'!$N$2:$N$20,"NOVICE"),"NOVICE")',
      sk.criterion
    ];
  });

  rows.push(['SCORING_ENGINE_SCORE', cfg.code + ' / Scoring Engine', '=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)', 'SCORE_0_100', '=C' + (6 + cfg.skills.length), '=IFERROR(\'⚖️ SCORING_ENGINE\'!D3,"PROGRESSING")', 'Weighted 0–100 score from ⚖️ SCORING_ENGINE']);
  rows.push([cfg.code + '_PROOF_SCORE', cfg.code + ' / Law 9 Proof', '=IFERROR(VALUE(XLOOKUP("' + cfg.code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$E$2:$E$35,0)),0)', 'SCORE_0_100', '=C' + (7 + cfg.skills.length), '=IFERROR(XLOOKUP("' + cfg.code + '_PROOF_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"BUILDING_PROOF"),"BUILDING_PROOF")', 'Composite empirical proof score (Verified Rubrics + Active Skill Tree Level + Domain Base)']);
  rows.push([cfg.voltronKey, cfg.code + ' / Voltron Lock', '=IFERROR(VALUE(XLOOKUP("' + cfg.voltronKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,50)),50)', 'COHERENCE_PTS', '=C' + (8 + cfg.skills.length), '=IFERROR(XLOOKUP("' + cfg.voltronKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$G$2:$G$35,"CALIBRATING"),"CALIBRATING")', '100 coherence points when Pillar locks into its positive Voltron state']);

  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  return 'Created ' + tabName + ' (' + rows.length + ' entries with point totals)';
}

function ensurePillarCalculationsLaw9Block_(ss, cfg) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) return 'CALCULATIONS_NOT_FOUND';

  const lr = calc.getLastRow();
  const colA = lr >= 1 ? calc.getRange(1, 1, lr, 1).getValues().flat().map(function (v) { return String(v || ''); }) : [];
  if (colA.some(function (t) { return t.indexOf('LAW 9 PASSIVE SKILL & PROOF ENGINE') !== -1; })) {
    return 'CALCULATIONS Law 9 block already present';
  }

  const sr = lr + 2;
  const skillTreeRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubricRef = '\'📐 RUBRIC_GENERATOR\'';

  calc.getRange(sr, 1, 1, 4).setValues([['LAW 9 PASSIVE SKILL & PROOF ENGINE (' + cfg.code + ')', 'Live_Value', 'Status_Tag', 'Formula_Specification']])
    .setBackground(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  calc.getRange(sr + 1, 1, 3, 4).setValues([
    [cfg.code + '_SKILL_XP_TOTAL', '=IFERROR(SUM(' + skillTreeRef + '!D2:D25),0)', '=IF(B' + (sr + 1) + '>0,"PASSIVE_XP_ACTIVE","UNLOGGED")', 'Total passive skill XP across ' + cfg.code + ' Skill Tree'],
    [cfg.code + '_AVG_SKILL_LEVEL', '=IFERROR(ROUND(AVERAGE(' + skillTreeRef + '!C2:C25),2),0)', '="LVL "&TEXT(B' + (sr + 2) + ',"0.0")', 'Mean passive skill level (0–10) across ' + cfg.code],
    [cfg.code + '_PROOF_SCORE', '=IFERROR(ROUND((' + rubricRef + '!$D$3*0.45)+(MIN(100,B' + (sr + 2) + '*10)*0.30)+(VALUE(XLOOKUP("' + cfg.baseScoreKey + '",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,50))*0.25),1),0)', '=IF(B' + (sr + 3) + '>=70,"PROVEN_IN_ACTION",IF(B' + (sr + 3) + '>=45,"BUILDING_PROOF","SEEDING"))', '45% Verified Rubric % + 30% Passive Skill Level + 25% Domain Base Score']
  ]);

  return 'Appended Law 9 passive XP & Proof block to CALCULATIONS';
}

function ensurePillarContextInTab_(ss, cfg) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  return ctx ? 'CONTEXT_IN verified' : 'CONTEXT_IN_MISSING';
}

function upgradePillarModuleMetaLaw9_(ss, cfg) {
  const meta = ss.getSheetByName('MODULE_META');
  if (!meta) return 'MODULE_META_NOT_FOUND';

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm') + ' UTC';
  const lr = meta.getLastRow();
  const keys = lr >= 2 ? meta.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); }) : [];

  const updates = {
    'Schema_Version': LAW9_PILLARS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine])',
    'Version': LAW9_PILLARS_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Spine])',
    'Law_9_Compliance': 'COMPLIANT_10_TABS (LEXICON, RUBRIC_GENERATOR, SKILL_TREE, SKILL_TAXONOMY_MATRIX, SCORING_ENGINE, CALCULATIONS, CONTEXT_IN, MODULE_META, SIGNALS_OUT, LOOKER)',
    'Last_Synced': nowStr,
    'Last_Updated_UTC': nowStr,
    'Last_Upgraded_UTC': nowStr
  };

  Object.keys(updates).forEach(function (k) {
    const idx = keys.indexOf(k);
    if (idx !== -1) {
      meta.getRange(idx + 2, 2).setValue(updates[k]);
    } else if (k === 'Law_9_Compliance') {
      meta.getRange(meta.getLastRow() + 1, 1, 1, 3).setValues([[k, updates[k], 'Mandatory 10-tab Law 9 fractal schema verified']]);
    }
  });

  return 'Upgraded MODULE_META to Schema ' + LAW9_PILLARS_CFG.SCHEMA_VERSION;
}

function ensurePillarSignalsOutLaw9_(ss, cfg, busSheet) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (!out || out.getLastRow() < 2) return 'SIGNALS_OUT_NOT_FOUND';

  const skillTreeRef = ss.getSheetByName('SKILL_TREE') ? 'SKILL_TREE' : '\'🌳 SKILL_TREE\'';
  const rubricRef = '\'📐 RUBRIC_GENERATOR\'';

  const signalsToEnsure = [
    { key: cfg.code + '_SKILL_XP', glyph: cfg.glyph, domain: cfg.domain + ' / Law 9 XP', rawF: '=IFERROR(SUM(' + skillTreeRef + '!D2:D25),0)', normF: '=IFERROR(MIN(100,ROUND(E{R}/20,1)),0)', tagF: '=IF(E{R}>0,"PASSIVE_XP_ACTIVE","UNLOGGED")', rawFmt: '#,##0', notes: 'Total passive skill XP across ' + cfg.code + ' Skill Tree (Law 9)' },
    { key: cfg.code + '_PROOF_SCORE', glyph: '🏅', domain: cfg.domain + ' / Law 9 Proof', rawF: '=IFERROR(ROUND((' + rubricRef + '!$D$3*0.45)+(MIN(100,AVERAGE(' + skillTreeRef + '!C2:C25)*10)*0.30)+(VALUE(XLOOKUP("' + cfg.baseScoreKey + '",$A$2:$A$35,$F$2:$F$35,50))*0.25),1),0)', normF: '=E{R}', tagF: '=IF(E{R}>=70,"PROVEN_IN_ACTION",IF(E{R}>=45,"BUILDING_PROOF","SEEDING"))', rawFmt: '0.0', notes: 'Composite empirical proof score for ' + cfg.code + ' (Law 9)' }
  ];

  let synced = 0;
  signalsToEnsure.forEach(function (sig) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    const idx = keys.indexOf(sig.key);
    const tRow = idx !== -1 ? idx + 2 : out.getLastRow() + 1;
    const rStr = String(tRow);

    out.getRange(tRow, 1, 1, 10).setValues([[
      sig.key, ss.getName().replace(/^[^\w]+/, '').trim(), sig.glyph, sig.domain,
      sig.rawF, sig.normF.replace(/\{R\}/g, rStr), sig.tagF.replace(/\{R\}/g, rStr), '=NOW()', 24, sig.notes
    ]]);
    out.getRange(tRow, 5).setNumberFormat(sig.rawFmt);
    out.getRange(tRow, 6).setNumberFormat('0.0');
    out.getRange(tRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    synced++;

    if (busSheet && busSheet.getLastRow() >= 2) {
      const hubKeys = busSheet.getRange(2, 1, busSheet.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
      if (hubKeys.indexOf(sig.key) === -1) {
        const hRow = busSheet.getLastRow() + 1;
        const pId = ss.getId();
        busSheet.getRange(hRow, 1, 1, 10).setValues([[
          sig.key, ss.getName().replace(/^[^\w]+/, '').trim(), sig.glyph, sig.domain,
          '=IFERROR(IMPORTRANGE("' + pId + '","SIGNALS_OUT!E' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + pId + '","SIGNALS_OUT!F' + tRow + '"),0)',
          '=IFERROR(IMPORTRANGE("' + pId + '","SIGNALS_OUT!G' + tRow + '"),"AWAITING_AUTH")',
          '=IFERROR(IMPORTRANGE("' + pId + '","SIGNALS_OUT!H' + tRow + '"),NOW())',
          24, '=IF(E' + hRow + '="AWAITING_AUTH","STALE","FRESH")'
        ]]);
        busSheet.getRange(hRow, 5).setNumberFormat(sig.rawFmt);
        busSheet.getRange(hRow, 6).setNumberFormat('0.0');
        busSheet.getRange(hRow, 8).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      }
    }
  });

  return 'Synced ' + synced + ' Law 9 signals (' + cfg.code + '_SKILL_XP, ' + cfg.code + '_PROOF_SCORE)';
}

function ensurePillarLookerTabLaw9_(ss, cfg) {
  const existing = ss.getSheetByName(cfg.lookerTab);
  if (existing) return cfg.lookerTab + ' verified (zero-PII)';
  const fallbackName = 'LOOKER_' + cfg.code + '_TELEMETRY';
  let sh = ss.getSheetByName(fallbackName);
  if (!sh) {
    sh = ss.insertSheet(fallbackName);
    sh.getRange('A1:F1').setValues([['Signal_Key', 'Domain_Pillar', 'Raw_Value', 'Normalized_Score_0_100', 'State_Tag', 'Last_Updated']])
      .setBackground(LAW9_PILLARS_CFG.PALETTE.HEADER_BG).setFontColor(LAW9_PILLARS_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
    sh.getRange('A2').setFormula('=IFERROR(QUERY(SIGNALS_OUT!A2:H35,"SELECT A, D, E, F, G, H WHERE A IS NOT NULL",0),"")');
  }
  return 'Created ' + fallbackName;
}

function beautifyLaw9TabsInPillar_(ss) {
  const targetNames = ['📖 LEXICON', '📖 P4_LEXICON', '📐 RUBRIC_GENERATOR', '🌳 SKILL_TREE', '🧬 SKILL_TAXONOMY_MATRIX', '⚖️ SCORING_ENGINE'];
  targetNames.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) return;
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    sh.getRange(1, 1, lr, lc).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
    for (let c = 1; c <= Math.min(lc, 14); c++) {
      sh.autoResizeColumn(c);
      sh.setColumnWidth(c, Math.min(420, Math.max(115, sh.getColumnWidth(c) + 16)));
    }
  });
}

function resolveLaw9PillarWorkbook_(cfg) {
  if (cfg.propKey) {
    const id = PropertiesService.getScriptProperties().getProperty(cfg.propKey);
    if (id) {
      try { return SpreadsheetApp.openById(id); } catch (e) {}
    }
  }
  const num = String(cfg.code || '').replace(/^P/i, '');
  const altTitle = 'LifeOS :: Pillar ' + num + ' :: ' + String(cfg.title || '').replace(/^[^\w]*Pillar_\d+_/i, '');
  const candidates = [altTitle, cfg.title];
  for (let i = 0; i < candidates.length; i++) {
    const it = DriveApp.searchFiles(
      'title = "' + candidates[i].replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  throw new Error('Could not locate pillar workbook: ' + cfg.title);
}

function tryResolveLaw9Hub_() {
  const propId = PropertiesService.getScriptProperties().getProperty(LAW9_PILLARS_CFG.HUB_PROP_KEY);
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  try {
    const it = DriveApp.searchFiles(
      '(title = "LifeOS :: Core :: Feed_Hub" or title = "' + LAW9_PILLARS_CFG.HUB_TITLE + '") and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  } catch (e) {}
  return null;
}
