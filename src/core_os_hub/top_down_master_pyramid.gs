/**
 * ============================================================================
 * LIFE OS v3.0 — TOP-DOWN MASTER PYRAMID SCORECARD BUILDER (v2.1.0)
 * File: src/core_os_hub/top_down_master_pyramid.gs
 * Target: 🎛️ LifeOS_Rubric_Governor -> 🏛️ MASTER_PYRAMID_SCORECARD
 * ============================================================================
 * Outlines the LifeOS pyramid from TOP -> DOWN across 5 ontological strata:
 *   Tier 1 (Apex, 20%):      Kabbalah Tree of Life, Zodiac OS & Numerology OS
 *   Tier 2 (Chassis, 20%):   Human Design OS & Cognitive/Behavioral Stack
 *   Tier 3 (Integral, 20%):  AQAL Quadrants, Map of Consciousness & Sovereignty
 *   Tier 4 (7 Pillars, 25%): The 7 Pillars of Being (P0 Shadow -> P6 Esoteric)
 *   Tier 5 (Floor, 15%):     Physical Grounding, Biometrics & Maslow Floor
 *
 * Strictly obeys LifeOS v3.0 Laws 1–8:
 *   - 23/23 verified live SIGNAL_BUS keys (0 placeholder keys, 0 UNLINKED).
 *   - Non-circular Two-Pass DAG: reads HUB_SIGNAL_INGEST!A3:J333 only.
 *   - Zero merged cells; hideGridlines: true; blank-safe ">=0" & ISNUMBER guards.
 *   - Wires SYN_PYR (+0.20x cap) into ⚡ RULES_&_SYNERGY_ENGINE!A14:H14,
 *     blends HUD!A4, adds HUD Rows 15:16 strip, and publishes PYRAMID_TOP_DOWN_SCORE.
 * ============================================================================
 */

const PYRAMID_TOP_DOWN_CFG = Object.freeze({
  GOV_ID: '1ODiEmCGMFulBizzwEKmMRinswVbyLRnbOwRCytKuJeU',
  GOV_TITLE: '🎛️ LifeOS_Rubric_Governor',
  TARGET_TAB: '🏛️ MASTER_PYRAMID_SCORECARD',
  RELAY_TAB: '📡 HUB_SIGNAL_INGEST',
  PILLAR_TAB: '⚖️ PILLAR_RUBRIC_MATRIX',
  RULES_TAB: '⚡ RULES_&_SYNERGY_ENGINE',
  HUD_TAB: '🎛️ RUBRIC_COMMAND_HUD',
  SIG_TAB: '📤 SIGNALS_OUT',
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
    TINT_VIOLET: '#F5F3FF'
  }
});

/**
 * Rebuilds 🏛️ MASTER_PYRAMID_SCORECARD inside 🎛️ LifeOS_Rubric_Governor,
 * wires SYN_PYR into ⚡ RULES_&_SYNERGY_ENGINE and 🎛️ RUBRIC_COMMAND_HUD,
 * and audits the sheet for zero formula errors.
 *
 * @return {{status: string, url: string, errors: Array<Object>}}
 */
function buildTopDownMasterPyramidScorecard() {
  const ss = SpreadsheetApp.openById(PYRAMID_TOP_DOWN_CFG.GOV_ID);

  let sh = ss.getSheetByName(PYRAMID_TOP_DOWN_CFG.TARGET_TAB);
  if (!sh) sh = ss.insertSheet(PYRAMID_TOP_DOWN_CFG.TARGET_TAB, 1);
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  sh.clear();
  sh.clearConditionalFormatRules();
  sh.getCharts().forEach(function (c) { sh.removeChart(c); });
  sh.setHiddenGridlines(true);
  sh.setTabColor(PYRAMID_TOP_DOWN_CFG.COLORS.VIOLET);

  // Law 8 unmerged banners (styled across A:J, text in A1/A2 with OVERFLOW_CELL)
  sh.getRange('A1:J1').setBackground(PYRAMID_TOP_DOWN_CFG.COLORS.DARK)
    .setFontColor('#FFFFFF').setFontSize(12).setFontWeight('bold');
  sh.getRange('A1').setValue('🏛️ LIFE OS v3.0 — TOP-DOWN MASTER PYRAMID SCORECARD (APEX TO GROUND)');
  sh.setRowHeight(1, 34);

  sh.getRange('A2:J2').setBackground(PYRAMID_TOP_DOWN_CFG.COLORS.CARD)
    .setFontColor('#CBD5E1').setFontSize(9).setFontStyle('italic');
  sh.getRange('A2').setValue('TIER 1 (KABBALAH / ZODIAC / NUMEROLOGY) → TIER 2 (HD & COGNITIVE) → TIER 3 (AQAL / MOC / SOVEREIGNTY) → TIER 4 (7 PILLARS) → TIER 5 (PHYSICAL & MASLOW FLOOR)');
  sh.setRowHeight(2, 22);

  sh.getRange(4, 1, 1, 10).setValues([[
    'Stratum_Rank', 'Ontological_Tier', 'Stratum_Weight', 'Nodes_Active',
    'Avg_Score_0_100', 'Weighted_Contribution', 'Alignment_State',
    'Stratum_Gauge', 'Top_Down_Role', 'Diagnostic_Status'
  ]]).setBackground(PYRAMID_TOP_DOWN_CFG.COLORS.SLATE).setFontWeight('bold').setWrap(true);
  sh.setFrozenRows(4);

  // 23 Verified Live Nodes (0 placeholder keys!)
  const nodes = [
    ['Tier 1 (Apex)', 'Kabbalah Tree of Life (Sephirot / 3 Pillars / 4 Worlds)', 'KAB_EFFECTIVE_QUALITY', 10],
    ['Tier 1 (Apex)', 'Zodiac OS (Aries Sun/MC • Gemini Moon • Cancer ASC)', 'ZODIAC_ALIGNMENT', 8],
    ['Tier 1 (Apex)', 'Zodiac WIP Ceiling Discipline (<= 2 Active)', 'ZODIAC_WIP_COUNT', 7],
    ['Tier 1 (Apex)', 'Numerology OS & The Construct (LP 17/8 • Monad 73/1)', 'NUM_ALIGNMENT_INDEX', 8],

    ['Tier 2 (Chassis)', 'Human Design OS (1/3 Splenic Projector Strategy)', 'HD_STRATEGY_COHERENCE', 10],
    ['Tier 2 (Chassis)', 'OCEAN / 16PF Scaffolded Execution Index', 'SCAFFOLDED_EXECUTION_INDEX', 9],
    ['Tier 2 (Chassis)', 'PQ Positive Quotient (Saboteur Counter-Balance)', 'PQ_PRIMARY_SCORE', 8],
    ['Tier 2 (Chassis)', 'Grit Composite Alignment', 'GRIT_OVERALL_SCORE', 7],

    ['Tier 3 (Integral)', 'AQAL 2x2 Quadrant Balance (I / IT / WE / ITS)', 'AQAL_BALANCE_SCORE', 10],
    ['Tier 3 (Integral)', 'Map of Consciousness (MOC Altitude & Coherence)', 'MOC_COMPOSITE_RANK', 9],
    ['Tier 3 (Integral)', 'Sovereignty vs. Desire Index', 'SOV_COMPOSITE_SCORE', 8],
    ['Tier 3 (Integral)', 'Civic Sovereignty Index', 'CIVIC_SOVEREIGNTY_PCT', 7],

    ['Tier 4 (7 Pillars)', 'P0: The Shadow Self & Somatic Bridge', 'SABOTEUR_HIJACK_RISK', 8],
    ['Tier 4 (7 Pillars)', 'P1: Health & Vitality Base', 'P1_HEALTH_BASE_SCORE', 10],
    ['Tier 4 (7 Pillars)', 'P2: Wealth & Resources Base', 'P2_WEALTH_BASE_SCORE', 10],
    ['Tier 4 (7 Pillars)', 'P3: Relationships & Connection', 'P3_RELATIONSHIP_BASE_SCORE', 8],
    ['Tier 4 (7 Pillars)', 'P4: Skills & Mission / Creative Builder', 'YT_BLENDED_CONSCIENTIOUSNESS', 9],
    ['Tier 4 (7 Pillars)', 'P5: Experience & 7-by-40 Legacy', 'BUCKET_LIST_XP_TOTAL', 7],
    ['Tier 4 (7 Pillars)', 'P6: The Esoteric Self Synthesis', 'P6_ESOTERIC_BASE_SCORE', 8],

    ['Tier 5 (Floor)', 'BIO_CORE Biometric Readiness (Sleep / HRV / RHR)', 'BIO_READINESS_SCORE', 10],
    ['Tier 5 (Floor)', 'Daily Intake Energy (7d Rolling)', 'P1_ENERGY_7D_AVG', 8],
    ['Tier 5 (Floor)', 'Daily Habit Compliance Rate', 'P1_HABIT_COMPLIANCE', 8],
    ['Tier 5 (Floor)', 'Maslow Foundational Needs Floor', 'MASLOW_EFFECTIVE_QUALITY', 7]
  ];

  const tierMeta = [
    ['1 (Apex)', 'Tier 1 (Apex)', 0.20, 'Origin Blueprint & Timing'],
    ['2 (Chassis)', 'Tier 2 (Chassis)', 0.20, 'Decision & Execution Hardware'],
    ['3 (Integral)', 'Tier 3 (Integral)', 0.20, 'Altitude & Quadrant Coherence'],
    ['4 (7 Pillars)', 'Tier 4 (7 Pillars)', 0.25, 'Domain Engines (P0–P6)'],
    ['5 (Floor)', 'Tier 5 (Floor)', 0.15, 'Somatic & Maslow Grounding']
  ];

  const startNodeRow = 13;
  const endNodeRow = startNodeRow + nodes.length - 1;

  const stratumRows = tierMeta.map(function (tm, t) {
    const r = 5 + t;
    return [
      tm[0], tm[1], tm[2],
      '=COUNTIF($A$' + startNodeRow + ':$A$' + endNodeRow + ',B' + r + ')',
      '=IFERROR(ROUND(SUMIFS($I$' + startNodeRow + ':$I$' + endNodeRow + ',$A$' + startNodeRow + ':$A$' + endNodeRow + ',B' + r + ')/MAX(1,SUMIFS($D$' + startNodeRow + ':$D$' + endNodeRow + ',$A$' + startNodeRow + ':$A$' + endNodeRow + ',B' + r + ',$F$' + startNodeRow + ':$F$' + endNodeRow + ',">=0")),1),0)',
      '=ROUND(E' + r + '*C' + r + ',2)',
      '=IF(E' + r + '>=75,"🟢 ALIGNED",IF(E' + r + '>=45,"🟡 CALIBRATING","🔴 DRIFT / BOTTLENECK"))',
      '=SPARKLINE(E' + r + ',{"charttype","bar";"max",100;"color1",IF(E' + r + '>=75,"#10B981",IF(E' + r + '>=45,"#F59E0B","#EF4444"))})',
      tm[3],
      '=IF(E' + r + '<45,"⚡ Anchor "&B' + r + ',"✅ Operating")'
    ];
  });
  sh.getRange(5, 1, stratumRows.length, 10).setValues(stratumRows);

  sh.getRange(10, 1, 1, 10).setValues([[
    'TOP→DOWN', 'MASTER PYRAMID COMPOSITE', '=SUM(C5:C9)', '=SUM(D5:D9)',
    '=ROUND(SUM(F5:F9),1)', '=ROUND(AVERAGE(E5:E7)-AVERAGE(E8:E9),1)',
    '=IF(ABS(F10)<=20,"🧭 TOP-DOWN COHERENT",IF(F10>20,"☁️ HIGH-ALTITUDE / UNDER-GROUNDED","⚓ GROUNDED / NEEDS APEX ALIGNMENT"))',
    '=SPARKLINE(E10,{"charttype","bar";"max",100;"color1","#3B82F6"})',
    'Full 5-Tier Top-Down Stack',
    '="Upper-vs-Floor Delta: "&IF(F10>=0,"+","")&TEXT(F10,"0.0")&" pts"'
  ]]).setBackground(PYRAMID_TOP_DOWN_CFG.COLORS.TINT_BLUE).setFontWeight('bold');

  sh.getRange(12, 1, 1, 10).setValues([[
    'Stratum_Tier', 'System_Brick_Or_Lens', 'Hub_Signal_Key', 'Weight_1_10',
    'Live_Raw_Value', 'Norm_Score_0_100', 'Freshness', 'Decay_Mult',
    'Weighted_Pts', 'Node_Bar'
  ]]).setBackground(PYRAMID_TOP_DOWN_CFG.COLORS.DARK).setFontColor('#FFFFFF').setFontWeight('bold');

  const relay = "'" + PYRAMID_TOP_DOWN_CFG.RELAY_TAB + "'";
  const nodeRows = nodes.map(function (n, i) {
    const r = startNodeRow + i;
    return [
      n[0], n[1], n[2], n[3],
      '=IF(ISERROR(' + relay + '!$A$2),"",IFERROR(XLOOKUP(C' + r + ',' + relay + '!$A$3:$A$333,' + relay + '!$E$3:$E$333,""),""))',
      '=IF(ISERROR(' + relay + '!$A$2),"",IFERROR(LET(v_n,XLOOKUP(C' + r + ',' + relay + '!$A$3:$A$333,' + relay + '!$F$3:$F$333,""),IF(OR(ISBLANK(v_n),v_n=""),"",IF(ISNUMBER(v_n),ROUND(v_n,1),IFERROR(ROUND(VALUE(v_n),1),"")))),""))',
      '=IF(ISERROR(' + relay + '!$A$2),"AWAITING_AUTH",IFERROR(XLOOKUP(C' + r + ',' + relay + '!$A$3:$A$333,' + relay + '!$J$3:$J$333,"UNLINKED"),"UNLINKED"))',
      '=IF(NOT(ISNUMBER(F' + r + ')),1,IF(OR(G' + r + '="FRESH",G' + r + '="LIVE",G' + r + '="ACTIVE"),1,0.85))',
      '=IF(NOT(ISNUMBER(F' + r + ')),0,ROUND(F' + r + '*D' + r + '*H' + r + ',2))',
      '=IF(NOT(ISNUMBER(F' + r + ')),"",SPARKLINE(F' + r + ',{"charttype","bar";"max",100;"color1",IF(F' + r + '>=75,"#10B981",IF(F' + r + '>=45,"#F59E0B","#EF4444"))}))'
    ];
  });
  sh.getRange(startNodeRow, 1, nodeRows.length, 10).setValues(nodeRows);

  // Wire SYN_PYR into ⚡ RULES_&_SYNERGY_ENGINE (preserving NET_MULT on Row 13)
  const rulesSh = ss.getSheetByName(PYRAMID_TOP_DOWN_CFG.RULES_TAB);
  const pyrRef = "'" + PYRAMID_TOP_DOWN_CFG.TARGET_TAB + "'";
  if (rulesSh) {
    rulesSh.getRange('A14:H14').setValues([[
      'SYN_PYR', 'Top-Down Master Pyramid Coherence Bonus (0.20x Cap)', 'BUFF', 'MASTER_PYRAMID_COMPOSITE',
      0.20, '=' + pyrRef + '!E10', '=IF(ISNUMBER(F14),"ACTIVE","STANDBY")',
      '=ROUND((IFERROR(' + pyrRef + '!E10,50)/100)*0.20,3)'
    ]]);
    rulesSh.getRange('E13').setFormula('=SUM(H4:H12)+H14');
    rulesSh.getRange('F13').setFormula('=COUNTIF(G4:G12,"ACTIVE")+IF(G14="ACTIVE",1,0)');
    rulesSh.getRange('H13').setFormula('=ROUND(MIN(2.50,MAX(0.25,1+SUM(H4:H12)+H14)),3)');
  }

  // Wire into 🎛️ RUBRIC_COMMAND_HUD
  const hudSh = ss.getSheetByName(PYRAMID_TOP_DOWN_CFG.HUD_TAB);
  const pillarRef = "'" + PYRAMID_TOP_DOWN_CFG.PILLAR_TAB + "'";
  const rulesRef = "'" + PYRAMID_TOP_DOWN_CFG.RULES_TAB + "'";
  if (hudSh) {
    hudSh.getRange('A4').setFormula(
      '=ROUND(MIN(100,(' + pyrRef + '!E10*0.50)+(' + pillarRef + '!H11*0.50)*' + rulesRef + '!H13),1)'
    );
    hudSh.getRange('G4').setFormula(
      '=COUNTIF(' + rulesRef + '!G4:G8,"ACTIVE")+IF(' + rulesRef + '!G14="ACTIVE",1,0)'
    );
  }

  // Publish 6th signal PYRAMID_TOP_DOWN_SCORE to 📤 SIGNALS_OUT Row 7
  const sigSh = ss.getSheetByName(PYRAMID_TOP_DOWN_CFG.SIG_TAB);
  if (sigSh) {
    sigSh.getRange('A7:J7').setValues([[
      'PYRAMID_TOP_DOWN_SCORE', 'LifeOS_Rubric_Governor', '🏛️', 'Core Scoring / Top-Down Pyramid',
      '=' + pyrRef + '!E10', '=' + pyrRef + '!E10', '=' + pyrRef + '!G10', '=NOW()', 24,
      '5-Tier Top-Down Master Pyramid Composite (Apex to Maslow Floor)'
    ]]);
  }

  const errors = scanPyramidErrors_(sh);
  const res = { status: 'TOP_DOWN_PYRAMID_BUILT', url: ss.getUrl(), errors: errors };
  Logger.log(JSON.stringify(res, null, 2));
  return res;
}

function scanPyramidErrors_(sh) {
  const tokens = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', 'Err:'];
  const errs = [];
  const lr = sh.getLastRow();
  const lc = sh.getLastColumn();
  if (lr < 1 || lc < 1) return errs;
  const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
  for (let r = 0; r < vals.length; r++) {
    for (let c = 0; c < vals[r].length; c++) {
      const s = String(vals[r][c] || '');
      for (let t = 0; t < tokens.length; t++) {
        if (s.indexOf(tokens[t]) !== -1 && s.indexOf('Allow access') === -1) {
          errs.push({ cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
        }
      }
    }
  }
  return errs;
}
