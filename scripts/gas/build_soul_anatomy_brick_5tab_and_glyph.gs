/**
 * ============================================================================
 * LIFE OS v3.7.6 — SOUL_ANATOMY_BRICK (ESOTERIC & PSYCHOMETRIC STATE MACHINE)
 * File: build_soul_anatomy_brick_5tab_and_glyph.gs
 * Target Workbook: LifeOS :: Brick :: SOUL_ANATOMY_BRICK
 * Hardened for LifeOS-v3 Immutable Laws 1–9:
 *   - 10-Tab Universal Law 9 Spine + 🔮 SOUL_GLYPH_MAP executive constitution glyph
 *   - 100% acyclic DAG: SOUL_SKL_10 (TAX!F15) reads upstream 9 rubric gates (I6:I14)
 *     + AVERAGE(F6:F14) instead of circular SIGNALS_OUT lookup
 *   - Fixes missing leading '=' on SOUL_WAVE_01 (ENG!C15), defines ACCENT_BG,
 *     fixes TREE bottleneck refs to '🧬 SKILL_TAXONOMY_MATRIX'!F{r} (not Col F sparkline)
 *   - Law 8 compliant: zero merged cells, live =NOW(), COUNTIF(B6:B17,"?*")
 *   - Law 1 Hub-Relay: CONTEXT_IN pulls from Feed_Hub with graceful baseline fallbacks
 * ============================================================================
 */

const SOUL_BRICK_CFG = {
  WORKBOOK_TITLE: 'LifeOS :: Brick :: SOUL_ANATOMY_BRICK',
  PROP_KEY: 'SOUL_ANATOMY_BRICK_ID',
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  SCHEMA_VERSION: '3.7.6',
  PILLAR_OWNER: 'P6 (Esoteric Self) & P0 (Shadow Self)',
  CROSS_PILLARS: 'P1 (Health & Vitality), P4 (Skills & Mission)',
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
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    ACCENT_BG: '#EEF2FF',
    KPI_BG: '#F1F5F9',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    APEX_BG: '#FEF9C3',
    INTEL_BG: '#DBEAFE',
    SENT_BG: '#EDE9FE',
    INST_BG: '#FEE2E2',
    BODY_BG: '#DCFCE7',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B',
    SLATE_BG: '#F1F5F9',
    SLATE_FG: '#475569'
  },
  SKILLS: [
    {
      id: 'SOUL_SKL_01',
      regime: 'FIXED_CONSTITUTION_APEX',
      cat: 'Esencia & YO / Apex Agency',
      drivers: 'Apex Self-Observation + VITAL_COHERENCE',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85)),85)',
      targetVal: 70, fixedXp: 210, dynExpr: '(F6*2.4)', bloom: 'Evaluating', mult: 2.2,
      criterion: 'Observe impulses & thoughts from apex YO/Esencia without immediate reaction (Coherence >= 70)',
      bottleneckExpr: 'IF({M}>=70,"Apex YO / Esencia Witness Steady ("&ROUND({M},1)&")","Anchor observer stance via breath & pause (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_02',
      regime: 'FIXED_CONSTITUTION_APEX',
      cat: 'Consciencia & Amor / Polarity Bridge',
      drivers: 'Awareness Clarity + Relational/Creative Resonance',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))+VALUE(XLOOKUP("VITAL_MANA",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,80)))/2,1),82.5)',
      targetVal: 70, fixedXp: 190, dynExpr: '(F7*2.4)', bloom: 'Analyzing', mult: 1.8,
      criterion: 'Balance Consciencia (clarity) and Amor (attunement/care) without distortion (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"Consciencia & Amor Polarity Balanced ("&ROUND({M},1)&")","Re-center clarity & care (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_03',
      regime: 'EARNED_STRATA_COHERENCE',
      cat: 'Imaginación Creadora / Creative Bridge',
      drivers: 'Creative Synthesis + Anti-Rationalization Check',
      liveExpr: 'IFERROR(ROUND((VALUE(XLOOKUP("VITAL_MANA",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,80))+(100-VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))))/2,1),55)',
      targetVal: 70, fixedXp: 175, dynExpr: '(F8*2.7)', bloom: 'Creating', mult: 3.0,
      criterion: 'Channel Imaginación creadora into concrete works; reject excuse-making rationalizations (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"Imaginación Creadora Productive ("&ROUND({M},1)&")","Turn imagination into 1 tangible output & lower shadow drag (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_04',
      regime: 'FIXED_CONSTITUTION_APEX',
      cat: 'Círculo de la Inteligencia / Intuición & Razón',
      drivers: 'Intuición, Mente, Memoria, Razón (Alma Intelectiva)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("MBTI_INTUITION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,82.5)),82.5)',
      targetVal: 75, fixedXp: 215, dynExpr: '(F9*2.3)', bloom: 'Analyzing', mult: 1.8,
      criterion: 'Pair Intuición & Memoria with rigorous Razón so Mente stays clear rather than over-spinning (>= 75)',
      bottleneckExpr: 'IF({M}>=75,"Intellect Circle (Intuición/Razón) Sharp ("&ROUND({M},1)&")","Check over-analysis vs. clear Razón (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_05',
      regime: 'FIXED_CONSTITUTION_APEX',
      cat: 'Arquetipo / Structural Pattern Lens',
      drivers: 'Archetypal Pattern Alignment + Narrative Coherence',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85)),85)',
      targetVal: 70, fixedXp: 185, dynExpr: '(F10*2.4)', bloom: 'Understanding', mult: 1.2,
      criterion: 'Align daily choices with high-signal Arquetipo patterns rather than reactive roles (>= 70)',
      bottleneckExpr: 'IF({M}>=70,"Arquetipo Pattern Lens Aligned ("&ROUND({M},1)&")","Verify archetype fit vs. reactive habit (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_06',
      regime: 'EARNED_STRATA_COHERENCE',
      cat: 'Círculo del Sentimiento / Voluntad & Intención',
      drivers: 'Espíritu, Voluntad, Sentimiento, Intención (Alma Sensitiva)',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("VITAL_STAMINA",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)),70)',
      targetVal: 70, fixedXp: 170, dynExpr: '(F11*2.7)', bloom: 'Applying', mult: 1.5,
      criterion: 'Keep Voluntad & Intención steady across Sentimiento & Espíritu shifts (Stamina >= 70)',
      bottleneckExpr: 'IF({M}>=70,"Sentiment Circle & Voluntad Steady ("&ROUND({M},1)&")","Ground Voluntad & Intención (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_07',
      regime: 'DYNAMIC_SOMATIC_DRIVE',
      cat: 'Círculo de los Instintos / Alma Animal',
      drivers: 'Instintos, Pasiones, Deseos (Alma Instintiva)',
      liveExpr: 'IFERROR(100-VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)),30)',
      targetVal: 65, fixedXp: 135, dynExpr: '(F12*3.0)', bloom: 'Evaluating', mult: 2.2,
      criterion: 'Regulate Instintos, Pasiones & Deseos constructively without suppressing or over-acting (>= 65)',
      bottleneckExpr: 'IF({M}>=65,"Instinct Circle Regulated ("&ROUND({M},1)&")","PRIORITY FIX: Regulate Pasiones/Deseos & lower shadow grip (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_08',
      regime: 'DYNAMIC_SOMATIC_DRIVE',
      cat: 'Cuerpo / Forma, Energía & Materia',
      drivers: 'Forma, Energía, Materia + VITAL_HP',
      liveExpr: 'IFERROR(VALUE(XLOOKUP("VITAL_HP",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,75)),75)',
      targetVal: 70, fixedXp: 145, dynExpr: '(F13*3.0)', bloom: 'Applying', mult: 1.5,
      criterion: 'Sustain physical Forma, Energía & Materia via sleep, movement & somatic care (VITAL_HP >= 70)',
      bottleneckExpr: 'IF({M}>=70,"Cuerpo (Forma/Energía/Materia) Grounded ("&ROUND({M},1)&")","Prioritize VITAL_HP, sleep & physical recovery (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_09',
      regime: 'EARNED_STRATA_COHERENCE',
      cat: 'Proyección Eslabonada / Red-Line Integrity',
      drivers: 'Cross-Strata Alignment (Apex -> Circles -> Cuerpo)',
      liveExpr: 'IFERROR(ROUND((F6+F9+F11+F13)/4,1),78.1)',
      targetVal: 72, fixedXp: 165, dynExpr: '(F14*2.8)', bloom: 'Evaluating', mult: 2.2,
      criterion: 'Keep the red-line projection from YO into CUERPO congruent without self-deception (>= 72)',
      bottleneckExpr: 'IF({M}>=72,"Red-Line Projection Congruent ("&ROUND({M},1)&")","Audit gap between intention & physical action (cur: "&ROUND({M},1)&")")'
    },
    {
      id: 'SOUL_SKL_10',
      regime: 'EARNED_STRATA_COHERENCE',
      cat: 'Law 9 Proof / Anti-Rationalization Mastery',
      drivers: 'RUBRIC_GENERATOR (9 Upstream Gates R6:R14) + Acyclic Strata Mean',
      liveExpr: 'IFERROR(ROUND((COUNTIF(\'📐 RUBRIC_GENERATOR\'!$I$6:$I$14,"VERIFIED")/9)*50+(AVERAGE(F6:F14)*0.50),1),0)',
      targetVal: 70, fixedXp: 150, dynExpr: '(F15*3.2)', bloom: 'Creating', mult: 3.0,
      criterion: 'Maintain verified proof gates & zero parity/formula drift across all Law 9 tabs',
      bottleneckExpr: 'IF({M}>=70,"SOUL_ANATOMY_PROVEN ("&ROUND({M},1)&")","Build upstream Soul Anatomy proof >= 70 (cur: "&ROUND({M},1)&")")'
    }
  ]
};

function buildSoulAnatomyBrickComplete() {
  const ss = getOrCreateSoulBrickWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  ensureSoulSupportTabs_(ss, nowStr);
  const taxLog = buildSoulTaxonomyMatrix_(ss);
  const rubLog = buildSoulRubricGenerator_(ss);
  const treeLog = buildSoulSkillTree_(ss);
  const engLog = buildSoulScoringEngine_(ss);
  const lexLog = buildSoulLexicon_(ss);
  const glyphLog = buildSoulGlyphMapTab_(ss);
  const calcLog = syncSoulCalculationsAndSignals_(ss);

  const defaultSh = ss.getSheetByName('Sheet1');
  if (defaultSh && ss.getSheets().length > 1) ss.deleteSheet(defaultSh);

  SpreadsheetApp.flush();
  const audit = auditSoul5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'SOUL_ANATOMY_BRICK_5TAB_AND_GLYPH_LOCKED' : 'SOUL_BRICK_AUDIT_CHECK_REQUIRED',
    workbookName: ss.getName(),
    workbookUrl: ss.getUrl(),
    schemaVersion: SOUL_BRICK_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    steps: { taxonomy: taxLog, rubricGenerator: rubLog, skillTree: treeLog, scoringEngine: engLog, lexicon: lexLog, glyphMap: glyphLog, calculationsAndSignals: calcLog },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function getOrCreateSoulBrickWorkbook_() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(SOUL_BRICK_CFG.PROP_KEY);
  if (savedId) { try { return SpreadsheetApp.openById(savedId); } catch (e) {} }
  const it = DriveApp.searchFiles(
    'title = "' + SOUL_BRICK_CFG.WORKBOOK_TITLE.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) {
    const f = it.next();
    props.setProperty(SOUL_BRICK_CFG.PROP_KEY, f.getId());
    return SpreadsheetApp.openById(f.getId());
  }
  const newSs = SpreadsheetApp.create(SOUL_BRICK_CFG.WORKBOOK_TITLE);
  props.setProperty(SOUL_BRICK_CFG.PROP_KEY, newSs.getId());
  return newSs;
}

function ensureSoulSupportTabs_(ss, nowStr) {
  const hub = SOUL_BRICK_CFG.HUB_ID;
  let ctx = ss.getSheetByName(SOUL_BRICK_CFG.TABS.CTX);
  if (!ctx) ctx = ss.insertSheet(SOUL_BRICK_CFG.TABS.CTX); else ctx.clear();
  ctx.getRange('A1:F1').setValues([['Signal_Key', 'Live_Value', 'Normalized_Score_0_100', 'State_Tag', 'Freshness_Status', 'Source_Brick']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  ctx.setFrozenRows(1);
  ctx.getRange('A2:F7').setValues([
    ['VITAL_COHERENCE', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C12"),IF(ISNUMBER(v),ROUND(v,1),85)),85)', '=B2', '=IF(C2>=80,"FLOW","COHERENT")', '=IF(ISERROR(IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!A1")),"FALLBACK_ACTIVE","HUB_LIVE")', 'Feed_Hub / CHARACTER_SHEET'],
    ['VITAL_MANA', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C10"),IF(ISNUMBER(v),ROUND(v,1),80)),80)', '=B3', '=IF(C3>=75,"HIGH","ENERGIZED")', '=$E$2', 'Feed_Hub / CHARACTER_SHEET'],
    ['VITAL_STAMINA', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C11"),IF(ISNUMBER(v),ROUND(v,1),70)),70)', '=B4', '=IF(C4>=70,"STEADY","LOW")', '=$E$2', 'Feed_Hub / CHARACTER_SHEET'],
    ['VITAL_HP', '=IFERROR(LET(v,IMPORTRANGE("' + hub + '","\'CHARACTER_SHEET\'!C9"),IF(ISNUMBER(v),ROUND(v,1),75)),75)', '=B5', '=IF(C5>=75,"GROUNDED","MODERATE")', '=$E$2', 'Feed_Hub / CHARACTER_SHEET'],
    ['MBTI_INTUITION_PCT', 82.5, '=B6', 'NE_DOMINANT', 'HUB_CALIBRATED', 'MBTI_Cognitive_Stack (via Hub)'],
    ['MBTI_SHADOW_RISK', '=IFERROR(LET(v,XLOOKUP("MBTI_SHADOW_RISK",IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!$A$2:$A$310"),IMPORTRANGE("' + hub + '","\'SIGNAL_BUS\'!$F$2:$F$310"),70),IF(ISNUMBER(v),ROUND(v,1),70)),70)', '=B7', '=IF(C7>=65,"SI_GRIP_WATCH","CONTAINED")', '=$E$2', 'Feed_Hub / SIGNAL_BUS']
  ]);

  let out = ss.getSheetByName(SOUL_BRICK_CFG.TABS.OUT);
  if (!out) out = ss.insertSheet(SOUL_BRICK_CFG.TABS.OUT);
  let meta = ss.getSheetByName(SOUL_BRICK_CFG.TABS.META);
  if (!meta) meta = ss.insertSheet(SOUL_BRICK_CFG.TABS.META); else meta.clear();
  meta.getRange('A1:D1').setValues([['Property_Key', 'Value', 'Category', 'Last_Synced_UTC']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  meta.setFrozenRows(1);
  meta.getRange('A2:D6').setValues([
    ['BRICK_NAME', SOUL_BRICK_CFG.WORKBOOK_TITLE, 'Identity', nowStr],
    ['SCHEMA_VERSION', SOUL_BRICK_CFG.SCHEMA_VERSION + ' (Laws 1–9 [10-Tab Soul Anatomy & Glyph])', 'Law 9 / Law 8', nowStr],
    ['PRIMARY_PILLARS', SOUL_BRICK_CFG.PILLAR_OWNER, 'Pillar Architecture', nowStr],
    ['CROSS_PILLARS', SOUL_BRICK_CFG.CROSS_PILLARS, 'Cross-Pillar Signals', nowStr],
    ['CASCADE_MODEL', 'Bidirectional (Top-down YO/Esencia/Arquetipo & Bottom-up Cuerpo/Instintos)', 'State Machine', nowStr]
  ]);
}

function buildSoulGlyphMapTab_(ss) {
  const tabName = SOUL_BRICK_CFG.TABS.GLYPH;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();
  sh.setGridLinesVisible(false);

  sh.getRange('A1:I1').setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🔮 SOUL_ANATOMY_BRICK — ESOTERIC CONSTITUTION GLYPH & LIVE STRATA TELEMETRY (v' + SOUL_BRICK_CFG.SCHEMA_VERSION + ')');
  sh.setRowHeight(1, 30);

  sh.getRange('A2:I2').setValues([[
    'Soul_Engine_Score', 'Soul_Proof_Score', 'Total_Soul_XP', 'Apex_YO_Score',
    'Intellect_Circle', 'Sentiment_Circle', 'Instinct_Circle', 'Cuerpo_Matter', 'Synced_UTC'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.setRowHeight(2, 22);

  sh.getRange('A3:I3').setValues([[
    "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)",
    "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F6,85)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F9,82.5)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F11,70)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F12,30)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F13,75)",
    '=NOW()'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 24);
  sh.getRange('A3:B3').setNumberFormat('0.0');
  sh.getRange('C3').setNumberFormat('#,##0" XP"');
  sh.getRange('D3:H3').setNumberFormat('0.0');
  sh.getRange('I3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  const layout = [
    ['', '', '', 'Esencia', '', '', '', '', ''],
    ['Alma', '', '', '▲', '', '', '', '', ''],
    ['espiritual', '', '', 'YO', '', '', '', '', ''],
    ['(inmortal)', '', '', '▼', '', '', '', '', ''],
    ['', 'Consciencia', '', '|', '', '', 'Amor', '', ''],
    ['┌──────────────┐', '', 'Imaginación', '│', 'Imaginación', '', '┌──────────────┐', '', ''],
    ['│ Círculo de la│', '', 'creadora', '▼', 'creadora', '', '│ Círculo del  │', '', ''],
    ['│ inteligencia │', '', '──', 'Arquetipo', '──', '', '│ sentimiento  │', '', ''],
    ['│   Intuición  │', '', '', '│', '', '', '│   Intención  │', '', ''],
    ['│  / \\ MENTE   │', '', '', '▼', '', '', '│  / \\ ESPÍRITU│', '', ''],
    ['│ Memoria─Razón│', '', '┌───', 'Círculo de', '───┐', '', '│Voluntad─Sent.│', '', ''],
    ['│Alma intelect.│', '', '│', 'los instintos', '│', '', '│Alma sensitiva│', '', ''],
    ['└──────────────┘', '', '│', 'Instintos  Pasiones', '│', '', '└──────────────┘', '', ''],
    ['Alma', '', '│', '  \\ / ALMA ANIMAL', '│', '', '', '', ''],
    ['animal', '', '│', '       ▼', '│', '', '', '', ''],
    ['(mortal)', '', '│', '     Deseos', '│', '', '', '', ''],
    ['', '', '└───', 'Alma instintiva', '───┘', '', '', '', ''],
    ['', '', '', '│', '', '', '', '', ''],
    ['', '', 'Forma', '▼', 'Energía', '', '', '', ''],
    ['', '', '', 'CUERPO', '', '', '', '', ''],
    ['', '', '', '▼', '', '', '', '', ''],
    ['', '', '', 'Materia', '', '', '', '', '']
  ];
  sh.getRange(5, 1, layout.length, 9).setValues(layout);
  sh.getRange(5, 1, layout.length, 9).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle').setHorizontalAlignment('center');

  sh.getRange(5, 4, 4, 1).setBackground(SOUL_BRICK_CFG.PALETTE.APEX_BG).setFontWeight('bold');
  sh.getRange(12, 4, 1, 1).setBackground(SOUL_BRICK_CFG.PALETTE.APEX_BG).setFontWeight('bold');
  sh.getRange(10, 1, 8, 1).setBackground(SOUL_BRICK_CFG.PALETTE.INTEL_BG).setFontWeight('bold');
  sh.getRange(10, 7, 8, 1).setBackground(SOUL_BRICK_CFG.PALETTE.SENT_BG).setFontWeight('bold');
  sh.getRange(15, 3, 7, 3).setBackground(SOUL_BRICK_CFG.PALETTE.INST_BG).setFontWeight('bold');
  sh.getRange(23, 3, 4, 3).setBackground(SOUL_BRICK_CFG.PALETTE.BODY_BG).setFontWeight('bold');

  sh.getRange('A28:I28').setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontColor('#991B1B').setFontWeight('bold');
  sh.getRange('A28').setValue('Red-Line Rule: Proyección eslabonada del Yo en el cuerpo — tracks congruence from YO/Esencia through Círculos & Instintos into CUERPO without inflating self-scores.');
  return 'Built Law 8 unmerged visual glyph & strata map on ' + tabName;
}

function buildSoulTaxonomyMatrix_(ss) {
  const tabName = SOUL_BRICK_CFG.TABS.TAX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:N1').setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🧬 SOUL_ANATOMY_BRICK — 10-STRATA TAXONOMY MATRIX (LAW 9 v3.7.6)');
  sh.setRowHeight(1, 32);

  sh.getRange('A2:N2').setValues([[
    'Tracked_Skills', 'Fixed_Apex_XP', 'Dynamic_Somatic_XP', 'Earned_Coherence_XP',
    'Verified_Rubric_XP', 'Manual_AddOn_XP', 'Grand_Total_Passive_XP', 'Apex_Share_Pct',
    'Gates_Met', 'Top_XP_Skill', 'Engine_Score_0_100', 'Soul_Proof_Score',
    'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:N3').setValues([[
    '=COUNTIF(B6:B17,"?*")',
    '=SUMIF(D6:D17,"FIXED_CONSTITUTION_APEX",M6:M17)',
    '=SUMIF(D6:D17,"DYNAMIC_SOMATIC_DRIVE",M6:M17)',
    '=SUMIF(D6:D17,"EARNED_STRATA_COHERENCE",M6:M17)',
    '=SUM(K6:K17)', '=SUM(L6:L17)', '=SUM(M6:M17)',
    '=IFERROR(B3/MAX(1,G3),0)', '=COUNTIF(H6:H15,">=0")&"/10"',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(M6:M15),M6:M15,0)),"N/A")',
    "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)", "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)",
    SOUL_BRICK_CFG.SCHEMA_VERSION, '=NOW()'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:N5').setValues([[
    'Skill_ID', 'Strata_Skill_Name', 'Strata_Weight_Ref', 'Regime_Type',
    'Constitution_&_Signal_Drivers', 'Live_Metric', 'Target_Gate', 'Delta_Vs_Target',
    'Fixed_Apex_XP', 'Dynamic_Somatic_XP', 'Rubric_XP', 'Manual_AddOn_XP',
    'Total_Passive_XP', 'XP_Share_Pct'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  for (let idx = 0; idx < 12; idx++) {
    const r = 6 + idx;
    const isCore = idx < 10;
    const sk = isCore ? SOUL_BRICK_CFG.SKILLS[idx] : null;
    rows.push([
      isCore ? sk.id : ('SOUL_ADDON_' + (idx - 9)),
      isCore ? sk.cat : '', isCore ? 1.0 : 0,
      isCore ? sk.regime : 'EARNED_STRATA_COHERENCE',
      isCore ? sk.drivers : 'Manual / Rubric / Soul Anatomy',
      isCore ? ('=' + sk.liveExpr) : '', isCore ? sk.targetVal : '',
      '=IF(B' + r + '="","",IF(OR(F' + r + '="",G' + r + '=""),"",ROUND(F' + r + '-G' + r + ',1)))',
      isCore ? sk.fixedXp : 0,
      isCore ? ('=IFERROR(ROUND(' + sk.dynExpr + ',0),0)') : 0,
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$60,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED"),0))',
      0, '=IF(B' + r + '="","",I' + r + '+J' + r + '+K' + r + '+L' + r + ')',
      '=IF(B' + r + '="","",IFERROR(M' + r + '/MAX(1,$G$3),0))'
    ]);
  }
  sh.getRange(6, 1, rows.length, 14).setValues(rows);
  return 'Built 10-strata + 2-addon ' + tabName;
}

function buildSoulRubricGenerator_(ss) {
  const tabName = SOUL_BRICK_CFG.TABS.RUB;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:K1').setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📐 SOUL_ANATOMY_BRICK — ANTI-RATIONALIZATION & COHERENCE RUBRIC (LAW 9 v3.7.6)');

  sh.getRange('A2:K2').setValues([[
    'Total_Criteria', 'Verified_Count', 'Pending_Count', 'Total_Rubric_XP',
    'Rubric_Completion_Pct', 'Proof_Rank', 'Base_XP_Unit', 'Context_Boost',
    'Soul_Skill_XP', 'Combined_Soul_Pts', 'Last_Synced_UTC'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  const modestBoost = '=IFERROR(IF(AND(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))>=75,VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70))<=35),1.15,IF(VALUE(XLOOKUP("VITAL_COHERENCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,85))>=70,1.08,1.00)),1.08)';
  sh.getRange('A3:K3').setValues([[
    '=COUNTIF(B6:B60,"?*")', '=COUNTIF(I6:I60,"VERIFIED")', '=A3-B3', '=SUM(J6:J60)',
    '=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)',
    '=IF(E3>=75,"STRATA_SOVEREIGN",IF(E3>=45,"COHERENCE_ACTIVE","CALIBRATING"))',
    50, modestBoost, "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)", '=D3+I3', '=NOW()'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:K5').setValues([[
    'Rubric_ID', 'Target_Skill', 'Verifiable_Proof_Criterion', 'Bloom_Stage',
    'Live_Readout', 'Target_Gate', 'Bloom_Mult', 'Context_Mult',
    'Status', 'Rubric_XP', 'Strata_&_Anti_Rationalization_Basis'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = SOUL_BRICK_CFG.SKILLS.map(function (sk, idx) {
    const r = 6 + idx;
    return [
      'SOUL_RUB_' + String(idx + 1).padStart(2, '0'),
      "='🧬 SKILL_TAXONOMY_MATRIX'!B" + r, sk.criterion, sk.bloom,
      "='🧬 SKILL_TAXONOMY_MATRIX'!F" + r, '>= ' + sk.targetVal, sk.mult, '=$H$3',
      "=IFERROR(IF('🧬 SKILL_TAXONOMY_MATRIX'!F" + r + '>=' + sk.targetVal + ',"VERIFIED","PENDING"),"PENDING")',
      '=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)',
      '[' + sk.regime + '] ' + sk.bloom + ' (' + sk.mult.toFixed(1) + 'x)'
    ];
  });
  sh.getRange(6, 1, rows.length, 11).setValues(rows);
  return 'Built 10-criterion ' + tabName;
}

function buildSoulSkillTree_(ss) {
  const tabName = SOUL_BRICK_CFG.TABS.TREE;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();

  sh.getRange('A1:O1').setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('🌳 SOUL_ANATOMY_BRICK — STRATA SKILL TREE & BLOOM GAUNTLETS (LAW 9 v3.7.6)');

  sh.getRange('A2:O2').setValues([[
    'Active_Soul_Skills', 'Mean_Skill_Level', 'Top_Mastery_Skill', 'Total_Soul_XP',
    'Gauntlets_Cleared', 'Soul_Proof_Score', 'Engine_Score', 'Rubric_Completion_Pct',
    'Apex_YO', 'Intellect_Circle', 'Sentiment_Circle', 'Instinct_Circle',
    'Cuerpo_Matter', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:O3').setValues([[
    '=COUNTIF(B6:B17,"?*")', '=IFERROR(ROUND(AVERAGE(C6:C15),2),0)',
    '=IFERROR(INDEX(B6:B15,MATCH(MAX(D6:D15),D6:D15,0)),"N/A")',
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,SUM(D6:D17))",
    '=SUMPRODUCT(--(G6:L15=TRUE))&"/"&(COUNTIF(B6:B15,"?*")*6)',
    "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)", "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)",
    "=IFERROR('📐 RUBRIC_GENERATOR'!E3,0)", "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F6,85)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F9,82.5)", "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F11,70)",
    "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F12,30)", "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F13,75)",
    SOUL_BRICK_CFG.SCHEMA_VERSION, '=NOW()'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:O5').setValues([[
    'Strata_Regime', 'Strata_Skill_Name', 'Level', 'Total_XP', 'Next_Lvl_XP', 'Level_Progress_Bar',
    'Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating',
    'Gauntlet', 'Mastery_Status', 'Next_Milestone_&_Action_Bottleneck'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];
  const rows = [];
  for (let idx = 0; idx < 12; idx++) {
    const r = 6 + idx;
    const isCore = idx < 10;
    const sk = isCore ? SOUL_BRICK_CFG.SKILLS[idx] : null;
    const mRef = "'🧬 SKILL_TAXONOMY_MATRIX'!F" + r;
    const rowArr = [
      isCore ? sk.regime : 'Custom / Add-On', "='🧬 SKILL_TAXONOMY_MATRIX'!B" + r,
      '=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))',
      '=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$17,\'🧬 SKILL_TAXONOMY_MATRIX\'!$M$6:$M$17,0),0))',
      '=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))',
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    ];
    for (let b = 0; b < 6; b++) {
      rowArr.push('=IF(B' + r + '="","",OR(D' + r + '>=' + bloomXpGates[b] + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$60,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$60,"' + bloomStages[b] + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$60,"VERIFIED")>0))');
    }
    rowArr.push('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    rowArr.push('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
    rowArr.push(isCore ? ('=' + sk.bottleneckExpr.replace(/\{M\}/g, mRef)) : '=IF(B' + r + '="","Open add-on slot","Next level at "&E' + r + '&" XP")');
    rows.push(rowArr);
  }
  sh.getRange(6, 1, rows.length, 15).setValues(rows);
  return 'Built 10-strata + 2-addon ' + tabName + ' (Law 8 unmerged)';
}

function buildSoulScoringEngine_(ss) {
  const tabName = SOUL_BRICK_CFG.TABS.ENG;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();
  const taxRef = "'🧬 SKILL_TAXONOMY_MATRIX'", rubRef = "'📐 RUBRIC_GENERATOR'", treeRef = "'🌳 SKILL_TREE'";

  sh.getRange('A1:I1').setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('⚖️ SOUL_ANATOMY_BRICK — STRATA COHERENCE & ANTI-RATIONALIZATION ENGINE (LAW 9 v3.7.6)');

  sh.getRange('A2:I2').setValues([[
    'Engine_Weighted_Score', 'Total_Component_Weight', 'Mastery_Gate_Pct', 'Gate_Status',
    'Local_Skill_XP', 'Local_Proof_Score', 'Apex_Share_Pct', 'Schema_Version', 'Last_Synced_UTC'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  sh.getRange('A3:I3').setValues([[
    '=IFERROR(ROUND(MIN(100,MAX(0,F15)),1),0)', '=IFERROR(ROUND(SUM(C6:C12),2),1)', 0.85,
    '=IF(A3>=(C3*100),"STRATA_MASTERED",IF(A3>=70,"STRATA_ALIGNED",IF(A3>=50,"PROGRESSING","CALIBRATING")))',
    '=IFERROR(' + taxRef + '!G3,0)',
    '=IFERROR(ROUND((' + rubRef + '!$E$3*0.40)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.25)+(A3*0.35),1),0)',
    '=IFERROR(' + taxRef + '!H3,0)', SOUL_BRICK_CFG.SCHEMA_VERSION, '=NOW()'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontWeight('bold');

  sh.getRange('A5:I5').setValues([[
    'Component_ID', 'Strata_Component', 'Weight_Pct', 'Raw_Score', 'Norm_0_100',
    'Weighted_Pts', 'Target_Gate', 'Status', 'Constitution / Telemetry Rule'
  ]]).setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const compRows = [
    ['SOUL_CMP_01', 'Apex YO / Esencia & Polarity (Consciencia / Amor)', 0.20, '=IFERROR(ROUND((' + taxRef + '!F6+' + taxRef + '!F7)/2,1),83.8)', '=MIN(100,MAX(0,D6))', '=ROUND(C6*E6,2)', 70, '=IF(E6>=G6,"GATE_MET",IF(E6>=60,"ALIGNED","CALIBRATING"))', 'Apex observer stance & Consciencia/Amor balance (20.0% weight)'],
    ['SOUL_CMP_02', 'Imaginación Creadora & Arquetipo Bridge', 0.15, '=IFERROR(ROUND((' + taxRef + '!F8+' + taxRef + '!F10)/2,1),70)', '=MIN(100,MAX(0,D7))', '=ROUND(C7*E7,2)', 70, '=IF(E7>=G7,"GATE_MET",IF(E7>=60,"BRIDGED","CALIBRATING"))', 'Creative synthesis & archetypal framing without rationalization (15.0% weight)'],
    ['SOUL_CMP_03', 'Círculo de la Inteligencia (Intuición & Razón)', 0.15, '=IFERROR(' + taxRef + '!F9,82.5)', '=MIN(100,MAX(0,D8))', '=ROUND(C8*E8,2)', 75, '=IF(E8>=G8,"GATE_MET",IF(E8>=65,"CLEAR_MIND","OVER_SPIN"))', 'Intuición, Mente, Memoria & Razón clarity (15.0% weight)'],
    ['SOUL_CMP_04', 'Círculo del Sentimiento (Voluntad & Intención)', 0.15, '=IFERROR(' + taxRef + '!F11,70)', '=MIN(100,MAX(0,D9))', '=ROUND(C9*E9,2)', 70, '=IF(E9>=G9,"GATE_MET",IF(E9>=60,"VOLITIONAL","STRAINED"))', 'Espíritu, Voluntad, Sentimiento & Intención coherence (15.0% weight)'],
    ['SOUL_CMP_05', 'Círculo de los Instintos (Alma Animal Guard)', 0.10, '=IFERROR(' + taxRef + '!F12,30)', '=MIN(100,MAX(0,D10))', '=ROUND(C10*E10,2)', 65, '=IF(E10>=G10,"GATE_MET",IF(E10>=50,"CONTAINED","IMPULSE_LOAD"))', 'Instintos, Pasiones & Deseos regulation (10.0% weight)'],
    ['SOUL_CMP_06', 'Cuerpo (Forma, Energía & Materia) & Red-Line', 0.15, '=IFERROR(ROUND((' + taxRef + '!F13+' + taxRef + '!F14)/2,1),76.6)', '=MIN(100,MAX(0,D11))', '=ROUND(C11*E11,2)', 70, '=IF(E11>=G11,"GATE_MET",IF(E11>=60,"EMBODIED","DRIFT"))', 'Physical Forma/Energía/Materia & red-line congruence (15.0% weight)'],
    ['SOUL_CMP_07', 'Law 9 Skill Tree & Rubric Proof Index', 0.10, '=IFERROR(ROUND((' + rubRef + '!$E$3*0.55)+(MIN(100,AVERAGE(' + treeRef + '!C6:C15)*20)*0.45),1),0)', '=MIN(100,MAX(0,D12))', '=ROUND(C12*E12,2)', 75, '=IF(E12>=G12,"GATE_MET",IF(E12>=50,"PROGRESSING","SEEDING"))', 'Verified rubric completion & skill tree progression (10.0% weight)']
  ];
  sh.getRange(6, 1, compRows.length, 9).setValues(compRows);

  sh.getRange('A13:I13').setValues([['MOD_ID', 'Coherence_Modifier_Name', 'Rule_Spec', 'Raw_Metric', 'Pts_Adjustment', 'Running_Subtotal', 'Threshold', 'Modifier_Status', 'Modifier_Formula_Spec']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');

  const waveOscExpr = 'ROUND(SIN((2*PI()*((NOW()-DATE(YEAR(NOW()),1,1))/365.25))+((AVERAGE(E6,E11)-50)/25)),3)';
  sh.getRange('A14:I15').setValues([
    ['SOUL_MOD_01', 'Anti-Rationalization & Red-Line Integrity Guard', '+/-5.0 PTS', '=ROUND((E10+E11)/2,1)', '=IF(D14>=70,5,IF(D14<50,-5,0))', '=ROUND(SUM(F6:F12)+E14,2)', '70+ / <50', '=IF(E14>0,"CONGRUENCE_BOOST",IF(E14<0,"RATIONALIZATION_DRAG","NEUTRAL"))', 'Prevents rationalization ("Fake Progress") by guarding instinct/body congruence'],
    ['SOUL_WAVE_01', 'Strata Resonance / Harmonic Pulse', '=ROUND(1+(' + waveOscExpr + '*0.06),3)', '=' + waveOscExpr, '=ROUND(AVERAGE(E6,E11),1)', '=ROUND((SUM(F6:F12)+E14)*C15,2)', '[-1..+1]', '=IF(' + waveOscExpr + '>=0.6,"RESONANT_CREST",IF(' + waveOscExpr + '>=0.15,"RISING_HARMONY",IF(' + waveOscExpr + '<=-0.6,"TROUGH_RESET",IF(' + waveOscExpr + '<=-0.15,"SETTLING_PHASE","EQUILIBRIUM"))))', 'Harmonic strata pulse (0.94x–1.06x) across upper & lower constitution']
  ]).setFontWeight('bold').setBackground(SOUL_BRICK_CFG.PALETTE.ACCENT_BG);
  return 'Built 7-component ' + tabName + ' (100.0%) + SOUL_MOD_01 + SOUL_WAVE_01';
}

function buildSoulLexicon_(ss) {
  const tabName = SOUL_BRICK_CFG.TABS.LEX;
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName); else sh.clear();
  sh.getRange('A1:G1').setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold').setFontSize(11);
  sh.getRange('A1').setValue('📖 SOUL_ANATOMY_BRICK — ESOTERIC CONSTITUTION & LAW 9 LEXICON (v3.7.6)');
  sh.getRange('A2:G2').setValues([['Lexicon_Entries', 'Total_Soul_XP', 'Verified_Rubric_XP', 'Soul_Proof_Score', 'Soul_Engine_Score', 'Schema_Version', 'Last_Synced_UTC']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.SUBHEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.SUBHEADER_FG).setFontWeight('bold');
  sh.getRange('A3:G3').setValues([['=COUNTIF(A6:A120,"?*")', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)", "=IFERROR('📐 RUBRIC_GENERATOR'!D3,0)", "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)", "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)", SOUL_BRICK_CFG.SCHEMA_VERSION, '=NOW()']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.getRange('A5:G5').setValues([['Constitution_Term_Or_Skill', 'Strata_&_Domain', 'Value_Or_XP', 'Unit_Type', 'Live_Readout', 'Status_Tag', 'Canonical_Definition_&_Guardrail']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  sh.setFrozenRows(5);

  const rows = [];
  for (let i = 0; i < 10; i++) {
    const r = 6 + i;
    rows.push([
      "='🧬 SKILL_TAXONOMY_MATRIX'!B" + r, "='🧬 SKILL_TAXONOMY_MATRIX'!D" + r,
      "=IFERROR(XLOOKUP(A" + r + ",'🧬 SKILL_TAXONOMY_MATRIX'!$B$6:$B$17,'🧬 SKILL_TAXONOMY_MATRIX'!$M$6:$M$17,0),0)",
      'PASSIVE_SOUL_XP',
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$C$6:$C$17,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$17,\'🌳 SKILL_TREE\'!$M$6:$M$17,"0/6")&")","Lvl 0")',
      "=IFERROR(XLOOKUP(A" + r + ",'🌳 SKILL_TREE'!$B$6:$B$17,'🌳 SKILL_TREE'!$N$6:$N$17,\"NOVICE\"),\"NOVICE\")",
      "=IFERROR(XLOOKUP(A" + r + ",'📐 RUBRIC_GENERATOR'!$B$6:$B$60,'📐 RUBRIC_GENERATOR'!$C$6:$C$60,\"Active strata skill\"),\"Active strata skill\")"
    ]);
  }
  [
    ['YO_ESENCIA', 'APEX_STRATA', 100, 'APEX_IDENTITY', 'Esencia / YO', 'CANONICAL_TERM', 'Apex observer identity & core essence above intellect/sentiment circles'],
    ['CONSCIENCIA_Y_AMOR', 'APEX_BRIDGE', 100, 'POLARITY_PAIR', 'Consciencia & Amor', 'CANONICAL_TERM', 'Upper dual streams of conscious clarity and relational/creative attunement'],
    ['IMAGINACION_CREADORA', 'BRIDGE_STRATA', 100, 'CREATIVE_SYNTHESIS', 'Creative Imagination', 'CANONICAL_TERM', 'Mediating creative imagination linking apex insight to form; guard against rationalization'],
    ['CIRCULO_DE_LA_INTELIGENCIA', 'UPPER_LEFT_CIRCLE', 100, 'ALMA_INTELECTIVA', 'Intuición, Mente, Memoria, Razón', 'CANONICAL_TERM', 'Intellectual circle & Alma intelectiva governing pattern intuition, memory, and reasoning'],
    ['ARQUETIPO', 'PATTERN_BRIDGE', 100, 'ARCHETYPE_LENS', 'Arquetipo', 'CANONICAL_TERM', 'Structural pattern / archetypal bridge mediating upper circles and instinctual drive'],
    ['CIRCULO_DEL_SENTIMIENTO', 'UPPER_RIGHT_CIRCLE', 100, 'ALMA_SENSITIVA', 'Intención, Espíritu, Voluntad, Sentimiento', 'CANONICAL_TERM', 'Sentiment circle & Alma sensitiva governing volition, intention, feeling, and spirit'],
    ['CIRCULO_DE_LOS_INSTINTOS', 'LOWER_CIRCLE', 100, 'ALMA_INSTINTIVA', 'Instintos, Pasiones, ALMA ANIMAL, Deseos', 'CANONICAL_TERM', 'Lower instinctual circle & Alma animal (mortal); regulated rather than demonized'],
    ['CUERPO_FORMA_ENERGIA_MATERIA', 'PHYSICAL_PROJECTION', 100, 'SOMATIC_BASE', 'Forma, Energía, Materia', 'CANONICAL_TERM', 'Physical body projection & red-line congruence ("proyección eslabonada del Yo en el cuerpo")']
  ].forEach(function (t) { rows.push(t); });
  sh.getRange(6, 1, rows.length, 7).setValues(rows);
  return 'Built ' + tabName + ' (' + rows.length + ' entries)';
}

function syncSoulCalculationsAndSignals_(ss) {
  let calc = ss.getSheetByName(SOUL_BRICK_CFG.TABS.CALC);
  if (!calc) calc = ss.insertSheet(SOUL_BRICK_CFG.TABS.CALC); else calc.clear();
  calc.getRange('A1:D1').setValues([['Metric_Key', 'Live_Value', 'Status_Tag', 'Symbiosis_Source']])
    .setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
  calc.setFrozenRows(1);
  calc.getRange('A2:D11').setValues([
    ['SOUL_ANATOMY_ENGINE_SCORE', "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)", "=IFERROR('⚖️ SCORING_ENGINE'!D3,\"STRATA_ALIGNED\")", 'Synced with ⚖️ SCORING_ENGINE!A3'],
    ['SOUL_ANATOMY_PROOF_SCORE', "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)", '=IF(B3>=70,"SOUL_ANATOMY_PROVEN","BUILDING_PROOF")', 'Synced with ⚖️ SCORING_ENGINE!F3'],
    ['SOUL_ANATOMY_SKILL_XP', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)", 'PASSIVE_XP_ACTIVE', 'Synced with 🧬 SKILL_TAXONOMY_MATRIX!G3'],
    ['SOUL_FIXED_APEX_XP', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!B3,0)", 'FIXED_CONSTITUTION_APEX', 'Fixed apex constitution strata XP'],
    ['SOUL_DYNAMIC_SOMATIC_XP', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!C3,0)", 'DYNAMIC_SOMATIC_DRIVE', 'Dynamic somatic/instinct strata XP'],
    ['SOUL_EARNED_COHERENCE_XP', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!D3,0)", 'EARNED_STRATA_COHERENCE', 'Earned coherence & red-line strata XP'],
    ['SOUL_RUBRIC_COMPLETION_PCT', "=IFERROR('📐 RUBRIC_GENERATOR'!E3,0)", "=IFERROR('📐 RUBRIC_GENERATOR'!F3,\"COHERENCE_ACTIVE\")", 'Verified 10-gate anti-rationalization rubric %'],
    ['SOUL_WAVE_MULT', "=IFERROR('⚖️ SCORING_ENGINE'!C15,1)", "=IFERROR('⚖️ SCORING_ENGINE'!H15,\"EQUILIBRIUM\")", 'Harmonic strata pulse (0.94x–1.06x)'],
    ['SOUL_RED_LINE_INTEGRITY', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F14,78.1)", '=IF(B10>=72,"CONGRUENT","DRIFT")', 'Cross-strata projection from YO into CUERPO'],
    ['SOUL_INSTINCT_CONTAINMENT', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!F12,30)", '=IF(B11>=65,"CONTAINED","IMPULSE_LOAD")', 'Círculo de los Instintos regulation readout']
  ]);

  const out = ss.getSheetByName(SOUL_BRICK_CFG.TABS.OUT);
  if (out) {
    out.clear();
    out.getRange('A1:J1').setValues([['Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value', 'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes']])
      .setBackground(SOUL_BRICK_CFG.PALETTE.HEADER_BG).setFontColor(SOUL_BRICK_CFG.PALETTE.HEADER_FG).setFontWeight('bold');
    out.setFrozenRows(1);
    out.getRange('A2:J5').setValues([
      ['SOUL_ANATOMY_SKILL_XP', 'SOUL_ANATOMY_BRICK', '🔮', 'P6 Esoteric / P0 Shadow', "=IFERROR('🧬 SKILL_TAXONOMY_MATRIX'!G3,0)", '=IFERROR(MIN(100,ROUND(E2/60,1)),0)', '=IF(E2>0,"PASSIVE_XP_ACTIVE","SEED_ONLY")', '=NOW()', 24, 'Zero-PII Soul Anatomy total XP'],
      ['SOUL_ANATOMY_PROOF_SCORE', 'SOUL_ANATOMY_BRICK', '🏅', 'P6 Esoteric / P0 Shadow', "=IFERROR('⚖️ SCORING_ENGINE'!F3,0)", '=E3', '=IF(E3>=70,"SOUL_ANATOMY_PROVEN","BUILDING_PROOF")', '=NOW()', 24, 'Zero-PII Soul Anatomy proof score'],
      ['SOUL_ANATOMY_ENGINE_SCORE', 'SOUL_ANATOMY_BRICK', '⚖️', 'P6 Esoteric / P0 Shadow', "=IFERROR('⚖️ SCORING_ENGINE'!A3,0)", '=E4', "=IFERROR('⚖️ SCORING_ENGINE'!D3,\"STRATA_ALIGNED\")", '=NOW()', 6, 'Zero-PII Soul Anatomy 7-component engine score'],
      ['SOUL_WAVE_MULT', 'SOUL_ANATOMY_BRICK', '🌊', 'P6 Esoteric / P0 Shadow', "=IFERROR('⚖️ SCORING_ENGINE'!C15,1)", "=IFERROR(ROUND((('⚖️ SCORING_ENGINE'!D15+1)/2)*100,1),50)", "=IFERROR('⚖️ SCORING_ENGINE'!H15,\"EQUILIBRIUM\")", '=NOW()', 6, 'Zero-PII Harmonic strata pulse (0.94x–1.06x)']
    ]);
  }
  return 'Synced CALCULATIONS (10 rows) & SIGNALS_OUT (4 signals)';
}

function auditSoul5TabSymbiosis_(ss) {
  const tabs = [SOUL_BRICK_CFG.TABS.TAX, SOUL_BRICK_CFG.TABS.RUB, SOUL_BRICK_CFG.TABS.TREE, SOUL_BRICK_CFG.TABS.ENG, SOUL_BRICK_CFG.TABS.LEX, SOUL_BRICK_CFG.TABS.GLYPH];
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  tabs.forEach(function (tName) {
    const sh = ss.getSheetByName(tName);
    if (!sh) { errors.push({ tab: tName, error: 'MISSING_TAB' }); return; }
    const vals = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const txt = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (txt.indexOf(tokens[k]) !== -1) { errors.push({ tab: tName, cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: txt }); break; }
        }
      }
    }
  });
  const taxXp = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.TAX).getRange('G3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.RUB).getRange('I3').getValue() || 0);
  const engProof = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const taxProof = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.TAX).getRange('L3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(SOUL_BRICK_CFG.TABS.LEX).getRange('D3').getValue() || 0);
  return {
    allClean: (errors.length === 0 && taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp && Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - taxProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05),
    xpAcrossAll5Tabs: { taxG3: taxXp, treeD3: treeXp, engE3: engXp, lexB3: lexXp, rubI3: rubXp },
    proofAcrossTabs: { engF3: engProof, treeF3: treeProof, taxL3: taxProof, lexD3: lexProof },
    formulaErrors: errors
  };
}
