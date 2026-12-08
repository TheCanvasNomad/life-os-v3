/**
 * ============================================================================
 * LIFE OS v3.0 — VOLTRON SYMBIOSIS DOCKING: PHASE B (PART 1: P0, P1, P2, P3)
 * File: scripts/gas/dock_voltron_phase_b_part1.gs
 * ============================================================================
 * Wires live IMPORTRANGE cross-pillar inbound context (CONTEXT_IN), dynamic
 * symbiotic rules & stretch unlocks (CALCULATIONS), standardized Voltron state
 * signals (P0_VOLTRON_STATE..P3_VOLTRON_STATE in SIGNALS_OUT), and live
 * IMPORTRANGE relays into LifeOS_feed_hub!SIGNAL_BUS for:
 *   - Pillar 0: 🌑 Pillar_0_Shadow_Self (1dst5RTOgaIBr6EsXkuuqK5p18fSxnP3wUsn6gmhx-LU)
 *   - Pillar 1: 💚 Pillar_1_Health      (1dzuXlVWO5VRtla0p0ZuziZAvpm2ZySslPLZOhWDQGSI)
 *   - Pillar 2: 💰 Pillar_2_Wealth      (1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c)
 *   - Pillar 3: 💞 Pillar_3_Relationships (1hi-hShSgH9X8i5NpCmh_a5HfuxevrxWkFDuJmbB1D0k)
 * ============================================================================
 */

const VOLTRON_B1_CFG = {
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_TITLE: 'LifeOS_feed_hub',
  PILLARS: [
    {
      code: 'P0',
      id: '1dst5RTOgaIBr6EsXkuuqK5p18fSxnP3wUsn6gmhx-LU',
      title: '🌑 Pillar_0_Shadow_Self',
      propKey: 'PILLAR_0_ID',
      signalKey: 'P0_VOLTRON_STATE',
      glyph: '🌑',
      domain: 'Pillar 0 / Voltron',
      positiveTag: 'SHADOW_CLEAR',
      fallbackNorm: 50,
      inboundKeys: [
        'P1_STRESS_7D_AVG',
        'P1_ENERGY_7D_AVG',
        'MONTHLY_NET_SURPLUS_USD',
        'FLOW_COHERENCE'
      ],
      rules: [
        {
          ruleId: 'P0_R1_SHADOW_INTEGRATION_STRETCH',
          label: 'Deep Integration Quest Unlock',
          desc: 'Unlocks DEEP_INTEGRATION_QUEST when Saboteur Hijack Risk < 50, P1 Stress <= 5/10, and Net Monthly Surplus > 0',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,100))<50,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_STRESS_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"5"),"0.##"),"[0-9.]+"))<=5,LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>0),"DEEP_INTEGRATION_QUEST","CALIBRATING"),"CALIBRATING")'
        },
        {
          ruleId: 'P0_R2_SOMATIC_FRICTION_ADVISORY',
          label: 'Stress-to-Shadow Friction Tag',
          desc: 'Flags PATTERN_SPIKE_ALERT when Saboteur Hijack Risk >= 60 or P1 Acute Stress > 6.5/10',
          formula: '=IFERROR(IF(OR(VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=60,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_STRESS_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"0"),"0.##"),"[0-9.]+"))>6.5),"PATTERN_SPIKE_ALERT","FRICTION_CONTAINED"),"FRICTION_CONTAINED")'
        },
        {
          ruleId: 'P0_R3_FLOW_TRANSMUTATION',
          label: 'Shadow-to-Flow Sublimation Check',
          desc: 'Evaluates whether Flow Coherence (>= 65%) is actively transmuting shadow resistance',
          formula: '=IFERROR(IF(VALUE(XLOOKUP("FLOW_COHERENCE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$D$2:$D$40,0))>=65,"TRANSMUTATION_ACTIVE","GROUNDING_NEEDED"),"GROUNDING_NEEDED")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,100))<55,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_STRESS_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"5"),"0.##"),"[0-9.]+"))<=5.5,LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>=0),"SHADOW_CLEAR","SHADOW_ADVISORY"),"SHADOW_ADVISORY")'
    },
    {
      code: 'P1',
      id: '1dzuXlVWO5VRtla0p0ZuziZAvpm2ZySslPLZOhWDQGSI',
      title: '💚 Pillar_1_Health',
      propKey: 'PILLAR_1_ID',
      signalKey: 'P1_VOLTRON_STATE',
      glyph: '💚',
      domain: 'Pillar 1 / Voltron',
      positiveTag: 'PEAK_BANDWIDTH',
      fallbackNorm: 55,
      inboundKeys: [
        'SABOTEUR_HIJACK_RISK',
        'FLOW_COHERENCE',
        'P5_EPIC_QUEST_COMPLETION_PCT'
      ],
      rules: [
        {
          ruleId: 'P1_R1_OUTPUT_SPRINT_STRETCH',
          label: 'High-Output Sprint Stretch Tier',
          desc: 'Unlocks HIGH_OUTPUT_SPRINT when 7d Energy >= 7.0/10, 7d Stress <= 5.0/10, and Sleep >= 7.0/10',
          formula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_STRESS_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"10"),"0.##"),"[0-9.]+"))<=5,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_SLEEP_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"0"),"0.##"),"[0-9.]+"))>=7),"HIGH_OUTPUT_SPRINT","PACED_EXECUTION"),"PACED_EXECUTION")'
        },
        {
          ruleId: 'P1_R2_ALLOSTATIC_SHADOW_LOAD',
          label: 'Allostatic Load & Shadow Pressure',
          desc: 'Surfaces RECOVERY_PRIORITY_TAG if Energy < 6.0/10 or Stress > 6.5/10 while Saboteur Risk >= 60',
          formula: '=IFERROR(IF(OR(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"7"),"0.##"),"[0-9.]+"))<6,AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_STRESS_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"0"),"0.##"),"[0-9.]+"))>6.5,VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=60)),"RECOVERY_PRIORITY_TAG","BANDWIDTH_STABLE"),"BANDWIDTH_STABLE")'
        },
        {
          ruleId: 'P1_R3_FLOW_PRANA_COHERENCE',
          label: 'Prana & Flow Resonance',
          desc: 'Confirms SOMATIC_FLOW_SYNC when P1 Prana >= 7.0/10 and Flow Coherence >= 65%',
          formula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_PRANA_LEVEL",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(XLOOKUP("FLOW_COHERENCE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=65),"SOMATIC_FLOW_SYNC","CALIBRATING"),"CALIBRATING")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_STRESS_7D_AVG",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,"10"),"0.##"),"[0-9.]+"))<=5.5),"PEAK_BANDWIDTH","RECOVERY_CALIBRATION"),"RECOVERY_CALIBRATION")'
    },
    {
      code: 'P2',
      id: '1NcqV_nHIXuyGz6SuwyXNZbh3AtazGOkuZcIZlTBxw5c',
      title: '💰 Pillar_2_Wealth',
      propKey: 'PILLAR_2_ID',
      signalKey: 'P2_VOLTRON_STATE',
      glyph: '💰',
      domain: 'Pillar 2 / Voltron',
      positiveTag: 'FORTRESS_ACTIVE',
      fallbackNorm: 55,
      inboundKeys: [
        'SABOTEUR_HIJACK_RISK',
        'P1_ENERGY_7D_AVG',
        'P2_FINANCIAL_HIERARCHY_SCORE',
        'MONTHLY_NET_SURPLUS_USD',
        'DEBT_TO_ASSET_PCT'
      ],
      rules: [
        {
          ruleId: 'P2_R1_ASYMMETRIC_DEPLOY_STRETCH',
          label: 'Asymmetric Capital Deployment Stretch',
          desc: 'Unlocks ASYMMETRIC_DEPLOY_TIER when Net Surplus > 0, Runway >= 6 mo, and Financial Hierarchy >= 60',
          formula: '=IFERROR(IF(AND(LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>0,VALUE(XLOOKUP("P2_RUNWAY_MONTHS",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=6,VALUE(XLOOKUP("P2_FINANCIAL_HIERARCHY_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60),"ASYMMETRIC_DEPLOY_TIER","BASE_ACCUMULATION"),"BASE_ACCUMULATION")'
        },
        {
          ruleId: 'P2_R2_IMPULSE_RISK_ADVISORY',
          label: 'Saboteur Hijack Capital Advisory',
          desc: 'Surfaces DCA_ONLY_ADVISORY when P0 Saboteur Hijack Risk >= 60',
          formula: '=IFERROR(IF(VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60,"DCA_ONLY_ADVISORY","DISCRETIONARY_CLEAR"),"DISCRETIONARY_CLEAR")'
        },
        {
          ruleId: 'P2_R3_ENERGY_EARNING_LEVERAGE',
          label: 'Bandwidth-Backed Surplus Efficiency',
          desc: 'Confirms HIGH_EXTRACTION_VELOCITY when P1 Energy >= 7/10 and P2 Savings Rate >= 30%',
          formula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"0"),"0.##"),"[0-9.]+"))>=7,LET(v_sr,VALUE(XLOOKUP("P2_SAVINGS_RATE_PCT",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0)),IF(v_sr<=1,v_sr*100,v_sr))>=30),"HIGH_EXTRACTION_VELOCITY","STEADY_FLOW"),"STEADY_FLOW")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>0,VALUE(XLOOKUP("P2_RUNWAY_MONTHS",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=6,VALUE(XLOOKUP("P2_FINANCIAL_HIERARCHY_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=55),"FORTRESS_ACTIVE","RUNWAY_BUILDING"),"RUNWAY_BUILDING")'
    },
    {
      code: 'P3',
      id: '1hi-hShSgH9X8i5NpCmh_a5HfuxevrxWkFDuJmbB1D0k',
      title: '💞 Pillar_3_Relationships',
      propKey: 'PILLAR_3_ID',
      signalKey: 'P3_VOLTRON_STATE',
      glyph: '💞',
      domain: 'Pillar 3 / Voltron',
      positiveTag: 'NETWORK_THRIVING',
      fallbackNorm: 55,
      inboundKeys: [
        'P1_ENERGY_7D_AVG',
        'P2_FINANCIAL_LEVEL',
        'MONTHLY_NET_SURPLUS_USD',
        'P4_FLOW_SESSION_SCORE'
      ],
      rules: [
        {
          ruleId: 'P3_R1_COLLABORATIVE_VENTURE_STRETCH',
          label: 'Collaborative Venture & Alliance Stretch',
          desc: 'Unlocks COLLABORATIVE_VENTURE_TIER when Inner Circle >= 4, Shadow Flags = 0, and P2 Financial Level >= 1',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P3_INNER_CIRCLE_COUNT",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=4,VALUE(XLOOKUP("P3_SHADOW_FLAGS_30D",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,1))=0,VALUE(XLOOKUP("P2_FINANCIAL_LEVEL",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=1),"COLLABORATIVE_VENTURE_TIER","NURTURE_CORE_TRIBE"),"NURTURE_CORE_TRIBE")'
        },
        {
          ruleId: 'P3_R2_SOLO_GRIND_DRIFT_NOTICE',
          label: 'Solo-Grind Relational Drift Advisory',
          desc: 'Flags CONNECTION_DRIFT_NOTICE if Love Tank < 55 while P4 Flow/Output load is high (> 75)',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P3_AVERAGE_LOVE_TANK",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,60))<55,VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>75),"CONNECTION_DRIFT_NOTICE","TRIBE_IN_SYNC"),"TRIBE_IN_SYNC")'
        },
        {
          ruleId: 'P3_R3_GENEROSITY_CAPACITY_CHECK',
          label: 'Kin Support & Surplus Alignment',
          desc: 'Confirms SUPPORT_CAPACITY_SOLID when Net Monthly Surplus > 0 and Inner Circle >= 3',
          formula: '=IFERROR(IF(AND(LET(v_s,XLOOKUP("MONTHLY_NET_SURPLUS_USD",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0),IF(ISNUMBER(v_s),v_s,IFERROR(VALUE(v_s),0)))>0,VALUE(XLOOKUP("P3_INNER_CIRCLE_COUNT",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=3),"SUPPORT_CAPACITY_SOLID","PROTECT_BANDWIDTH"),"PROTECT_BANDWIDTH")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P3_SHADOW_FLAGS_30D",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,1))=0,VALUE(XLOOKUP("P3_INNER_CIRCLE_COUNT",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=4,VALUE(XLOOKUP("P3_RELATIONSHIP_BASE_SCORE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=55),"NETWORK_THRIVING","BOND_CALIBRATION"),"BOND_CALIBRATION")'
    }
  ]
};

function dockVoltronPhaseBPart1() {
  const hub = openSheetByPropIdOrTitle_(VOLTRON_B1_CFG.HUB_TITLE, 'LIFEOS_HUB_ID', VOLTRON_B1_CFG.HUB_ID);
  const busSheet = hub.getSheetByName('SIGNAL_BUS');
  if (!busSheet) throw new Error('SIGNAL_BUS not found in ' + hub.getName());

  const results = [];

  VOLTRON_B1_CFG.PILLARS.forEach(function (cfg) {
    const ss = openSheetByPropIdOrTitle_(cfg.title, cfg.propKey, cfg.id);
    const addedContext = ensureLiveContextInSubscriptions_(ss, cfg.inboundKeys);
    const calcSummary = upsertSymbiosisBlockInCalculations_(ss, cfg);
    const signalRow = upsertVoltronStateInSignalsOut_(ss, cfg, calcSummary.masterStateRow);
    dockPillarLiveImportInHub_(busSheet, cfg, ss.getId());

    results.push({
      pillar: cfg.title,
      addedContextSignals: addedContext,
      symbiosisBlock: calcSummary,
      signalsOutRow: signalRow
    });
  });

  SpreadsheetApp.flush();
  const report = {
    status: 'VOLTRON_PHASE_B_PART1_COMPLETE',
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    pillarsDocked: results
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function ensureLiveContextInSubscriptions_(ss, inboundKeys) {
  const ctx = ss.getSheetByName('CONTEXT_IN');
  if (!ctx) throw new Error('CONTEXT_IN tab missing in ' + ss.getName());

  const lr = ctx.getLastRow();
  const lc = Math.max(6, ctx.getLastColumn());
  const headers = ctx.getRange(1, 1, 1, lc).getValues()[0].map(function (h) {
    return String(h || '').trim();
  });

  const existing = {};
  if (lr >= 2) {
    ctx.getRange(2, 1, lr - 1, 1).getValues().flat().forEach(function (k) {
      const s = String(k || '').trim();
      if (s) existing[s] = true;
    });
  }

  const hasSourceHub = headers.indexOf('Source_Hub') !== -1;
  const hasStateCol7 = headers.length >= 7 && headers[6] === 'State_Tag';
  const hubId = VOLTRON_B1_CFG.HUB_ID;
  const added = [];

  inboundKeys.forEach(function (key) {
    if (existing[key]) return;
    const r = ctx.getLastRow() + 1;

    if (hasSourceHub && hasStateCol7) {
      ctx.getRange(r, 1, 1, 7).setValues([[
        key, 'LifeOS_feed_hub',
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$E$2:$E$380")),"")`,
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$F$2:$F$380")),"")`,
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$J$2:$J$380")),"AWAITING_AUTH")`,
        '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")',
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$G$2:$G$380")),"LIVE")`
      ]]);
    } else if (hasSourceHub) {
      ctx.getRange(r, 1, 1, 6).setValues([[
        key, 'LifeOS_feed_hub',
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$E$2:$E$380")),"")`,
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$F$2:$F$380")),"")`,
        `=IFERROR(XLOOKUP(A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$J$2:$J$380")),"AWAITING_AUTH")`,
        '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")'
      ]]);
    } else {
      ctx.getRange(r, 1, 1, 6).setValues([[
        key,
        `=IF($A${r}="","",IFERROR(XLOOKUP($A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$E$2:$E$380")),""))`,
        `=IF($A${r}="","",IFERROR(XLOOKUP($A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$F$2:$F$380")),""))`,
        `=IF($A${r}="","",IFERROR(XLOOKUP($A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$G$2:$G$380")),"AWAITING_AUTH"))`,
        `=IF($A${r}="","",IFERROR(XLOOKUP($A${r},IMPORTRANGE("${hubId}","SIGNAL_BUS!$A$2:$A$380"),IMPORTRANGE("${hubId}","SIGNAL_BUS!$J$2:$J$380")),"AWAITING_AUTH"))`,
        '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")'
      ]]);
    }
    added.push(key);
  });

  return added;
}

function upsertSymbiosisBlockInCalculations_(ss, cfg) {
  const calc = ss.getSheetByName('CALCULATIONS');
  if (!calc) throw new Error('CALCULATIONS tab missing in ' + ss.getName());

  const lr = calc.getLastRow();
  let bannerRow = -1;
  if (lr >= 1) {
    const colA = calc.getRange(1, 1, lr, 1).getValues().flat();
    for (let i = 0; i < colA.length; i++) {
      if (String(colA[i] || '').indexOf('VOLTRON SYMBIOSIS') !== -1) {
        bannerRow = i + 1;
        break;
      }
    }
  }
  if (bannerRow === -1) bannerRow = lr + 2;

  const neededRows = bannerRow + cfg.rules.length + 5;
  if (calc.getMaxRows() < neededRows) {
    calc.insertRowsAfter(calc.getMaxRows(), neededRows - calc.getMaxRows());
  }

  calc.getRange(bannerRow, 1, 1, 4).setValues([[
    'VOLTRON SYMBIOSIS & STRETCH ENGINE (' + cfg.code + ')',
    'Dynamic_State_Tag', 'Rule_Category', 'Cross_Pillar_Formula_Logic'
  ]]).setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold');

  const rows = cfg.rules.map(function (r) {
    return [r.ruleId + ' — ' + r.label, r.formula, 'SYMBIOSIS_RULE', r.desc];
  });
  rows.push([
    cfg.signalKey + ' (Master Pillar State)',
    cfg.stateFormula,
    'VOLTRON_DOCK_TAG',
    'Exports to SIGNALS_OUT -> LifeOS_feed_hub -> Rubric Governor'
  ]);

  calc.getRange(bannerRow + 1, 1, rows.length, 4).setValues(rows);
  return { startRow: bannerRow, masterStateRow: bannerRow + rows.length, rulesWritten: rows.length };
}

function upsertVoltronStateInSignalsOut_(ss, cfg, masterStateRow) {
  const out = ss.getSheetByName('SIGNALS_OUT');
  if (!out) throw new Error('SIGNALS_OUT tab missing in ' + ss.getName());

  const lr = out.getLastRow();
  let targetRow = -1;
  if (lr >= 2) {
    const keys = out.getRange(2, 1, lr - 1, 1).getValues().flat();
    for (let i = 0; i < keys.length; i++) {
      if (String(keys[i] || '').trim() === cfg.signalKey) {
        targetRow = i + 2;
        break;
      }
    }
  }
  if (targetRow === -1) targetRow = lr + 1;

  out.getRange(targetRow, 1, 1, 9).setValues([[
    cfg.signalKey,
    ss.getName().replace(/^[^\w]+/, '').trim(),
    cfg.glyph,
    cfg.domain,
    `=CALCULATIONS!B${masterStateRow}`,
    `=IF(E${targetRow}="${cfg.positiveTag}",100,${cfg.fallbackNorm})`,
    `=E${targetRow}`,
    '=NOW()',
    24
  ]]);
  return targetRow;
}

function dockPillarLiveImportInHub_(busSheet, cfg, pillarId) {
  const lr = busSheet.getLastRow();
  const keys = busSheet.getRange(2, 1, Math.max(1, lr - 1), 1).getValues().flat();
  for (let r = 0; r < keys.length; r++) {
    if (String(keys[r] || '').trim() === cfg.signalKey) {
      const hr = r + 2;
      busSheet.getRange(hr, 5, 1, 5).setValues([[
        `=IFERROR(XLOOKUP(A${hr},IMPORTRANGE("${pillarId}","SIGNALS_OUT!$A$2:$A$30"),IMPORTRANGE("${pillarId}","SIGNALS_OUT!$E$2:$E$30"),"AWAITING_PILLAR_DOCK"),"AWAITING_PILLAR_DOCK")`,
        `=IFERROR(XLOOKUP(A${hr},IMPORTRANGE("${pillarId}","SIGNALS_OUT!$A$2:$A$30"),IMPORTRANGE("${pillarId}","SIGNALS_OUT!$F$2:$F$30"),0),0)`,
        `=IFERROR(XLOOKUP(A${hr},IMPORTRANGE("${pillarId}","SIGNALS_OUT!$A$2:$A$30"),IMPORTRANGE("${pillarId}","SIGNALS_OUT!$G$2:$G$30"),"AWAITING_PILLAR_DOCK"),"AWAITING_PILLAR_DOCK")`,
        `=IFERROR(XLOOKUP(A${hr},IMPORTRANGE("${pillarId}","SIGNALS_OUT!$A$2:$A$30"),IMPORTRANGE("${pillarId}","SIGNALS_OUT!$H$2:$H$30"),""),"")`,
        24
      ]]);
      break;
    }
  }
}

function openSheetByPropIdOrTitle_(title, propKey, fallbackId) {
  const id = (propKey && PropertiesService.getScriptProperties().getProperty(propKey)) || fallbackId;
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  const it = DriveApp.searchFiles(
    'title = "' + title.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  throw new Error('Could not locate spreadsheet: ' + title);
}
