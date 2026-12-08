/**
 * ============================================================================
 * LIFE OS v3.0 — VOLTRON SYMBIOSIS DOCKING: PHASE B (PART 2: P4, P5, P6)
 * File: scripts/gas/dock_voltron_phase_b_part2.gs
 * ============================================================================
 * Wires live IMPORTRANGE cross-pillar inbound context (CONTEXT_IN), dynamic
 * symbiotic rules & stretch unlocks (CALCULATIONS), standardized Voltron state
 * signals (P4_VOLTRON_STATE..P6_VOLTRON_STATE in SIGNALS_OUT), pillar bridges
 * (P4 flow fallback & P6 Prana bridge), and live IMPORTRANGE relays into
 * LifeOS_feed_hub!SIGNAL_BUS for:
 *   - Pillar 4: 🛠️ Pillar_4_Skills_Mission    (1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0)
 *   - Pillar 5: 🏆 Pillar_5_Experience_Legacy (1AdMP-VKzTPNbSSTUoLrbqAjtBdYlf4mzLYwyWbaUrQw)
 *   - Pillar 6: 🔮 Pillar_6_Esoteric_Self     (1vVvU5TfzjGYFMNbMlSNaUjREj8HBkDPMwbzLiBnfxA0)
 * ============================================================================
 */

const VOLTRON_B2_CFG = {
  HUB_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUB_TITLE: 'LifeOS_feed_hub',
  PILLARS: [
    {
      code: 'P4',
      id: '1PHTTv1Qpdy5JAyLarOaXYAIsNIuAk8YFBw9GqvIslT0',
      title: '🛠️ Pillar_4_Skills_Mission',
      propKey: 'PILLAR_4_ID',
      signalKey: 'P4_VOLTRON_STATE',
      glyph: '🛠️',
      domain: 'Pillar 4 / Voltron',
      positiveTag: 'CREATIVE_FLOW_UNLOCKED',
      fallbackNorm: 58.6,
      inboundKeys: [
        'SABOTEUR_HIJACK_RISK',
        'P2_RUNWAY_MONTHS',
        'P2_FINANCIAL_HIERARCHY_SCORE',
        'P3_RELATIONSHIP_BASE_SCORE',
        'P6_ESOTERIC_BASE_SCORE'
      ],
      rules: [
        {
          ruleId: 'P4_R1_FLAGSHIP_BUILD_STRETCH',
          label: 'Flagship Build & Flow Stretch Tier',
          desc: 'Unlocks FLAGSHIP_BUILD_STREAK when P1 Energy >= 7/10, P2 Runway >= 6 mo, and Flow Session Score >= 55',
          formula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(XLOOKUP("P2_RUNWAY_MONTHS",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=6,VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=55),"FLAGSHIP_BUILD_STREAK","CORE_CRAFT_PACING"),"CORE_CRAFT_PACING")'
        },
        {
          ruleId: 'P4_R2_BANDWIDTH_PACING_ADVISORY',
          label: 'Energy & Hijack Load Advisory',
          desc: 'Flags MAINTENANCE_MODE if P1 Energy < 6/10 or P0 Saboteur Hijack Risk >= 65; otherwise EXECUTION_READY',
          formula: '=IFERROR(IF(OR(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,"7"),"0.##"),"[0-9.]+"))<6,VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=65),"MAINTENANCE_MODE","EXECUTION_READY"),"EXECUTION_READY")'
        },
        {
          ruleId: 'P4_R3_LEGACY_MISSION_RESONANCE',
          label: 'Pillar 5 Epic & Pillar 6 Synthesis Link',
          desc: 'Checks whether P5 Epic Quest progress (> 0%) and P2 Financial Gate (>= L1) support mission shipping',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P5_EPIC_QUEST_COMPLETION_PCT",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>0,VALUE(XLOOKUP("P2_FINANCIAL_LEVEL",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=1),"MISSION_ALIGNED","FOUNDATION_ACTIVE"),"FOUNDATION_ACTIVE")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(XLOOKUP("P2_RUNWAY_MONTHS",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=6,VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",SIGNALS_OUT!$A$2:$A$30,SIGNALS_OUT!$E$2:$E$30,0))>=55),"CREATIVE_FLOW_UNLOCKED","CRAFT_BUILDING"),"CRAFT_BUILDING")'
    },
    {
      code: 'P5',
      id: '1AdMP-VKzTPNbSSTUoLrbqAjtBdYlf4mzLYwyWbaUrQw',
      title: '🏆 Pillar_5_Experience_Legacy',
      propKey: 'PILLAR_5_ID',
      signalKey: 'P5_VOLTRON_STATE',
      glyph: '🏆',
      domain: 'Pillar 5 / Voltron',
      positiveTag: 'EXPEDITION_READY',
      fallbackNorm: 45,
      inboundKeys: [
        'P1_ENERGY_7D_AVG',
        'P2_RUNWAY_MONTHS',
        'P3_RELATIONSHIP_BASE_SCORE',
        'P4_FLOW_SESSION_SCORE'
      ],
      rules: [
        {
          ruleId: 'P5_R1_GLOBAL_MILESTONE_STRETCH',
          label: 'Global Milestone & Expedition Stretch Tier',
          desc: 'Unlocks GLOBAL_MILESTONE_TIER when P2 Runway >= 6 mo, P1 Energy >= 7/10, and P2 Financial Level >= 1',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P2_RUNWAY_MONTHS",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=6,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(XLOOKUP("P2_FINANCIAL_LEVEL",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=1),"GLOBAL_MILESTONE_TIER","REGIONAL_FIELD_TIER"),"REGIONAL_FIELD_TIER")'
        },
        {
          ruleId: 'P5_R2_RUNWAY_FIELDWORK_TAG',
          label: 'Runway-Backed Fieldwork Readiness',
          desc: 'Flags RUNWAY_BACKED when P2 Runway >= 6 months; otherwise BUFFER_CONSCIOUS_TAG',
          formula: '=IFERROR(IF(VALUE(XLOOKUP("P2_RUNWAY_MONTHS",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=6,"RUNWAY_BACKED","BUFFER_CONSCIOUS_TAG"),"BUFFER_CONSCIOUS_TAG")'
        },
        {
          ruleId: 'P5_R3_TRIBE_CRAFT_ANCHOR',
          label: 'Relational & Craft Resonance Check',
          desc: 'Confirms ANCHORED_EXPEDITION when P3 Relationship Score >= 50 and P4 Flow Score >= 50',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P3_RELATIONSHIP_BASE_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=50,VALUE(XLOOKUP("P4_FLOW_SESSION_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=50),"ANCHORED_EXPEDITION","SOLO_SCOUTING"),"SOLO_SCOUTING")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P2_RUNWAY_MONTHS",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,0))>=6,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_ENERGY_7D_AVG",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$B$2:$B$40,"0"),"0.##"),"[0-9.]+"))>=7),"EXPEDITION_READY","QUEST_BUILDING"),"QUEST_BUILDING")'
    },
    {
      code: 'P6',
      id: '1vVvU5TfzjGYFMNbMlSNaUjREj8HBkDPMwbzLiBnfxA0',
      title: '🔮 Pillar_6_Esoteric_Self',
      propKey: 'PILLAR_6_ID',
      signalKey: 'P6_VOLTRON_STATE',
      glyph: '🔮',
      domain: 'Pillar 6 / Voltron',
      positiveTag: 'CENTERED_SYNTHESIS',
      fallbackNorm: 50,
      inboundKeys: [
        'SABOTEUR_HIJACK_RISK',
        'P1_PRANA_LEVEL',
        'P2_FINANCIAL_HIERARCHY_SCORE',
        'P5_EXPERIENCE_BASE_SCORE'
      ],
      rules: [
        {
          ruleId: 'P6_R1_ARCHITECT_META_STRETCH',
          label: 'Architect Meta-Synthesis Stretch Tier',
          desc: 'Unlocks ARCHITECT_META_TIER when P0 Wisdom >= 60, KAB_EFFECTIVE_QUALITY >= 0.65, and P2 Hierarchy >= 60',
          formula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P0_WISDOM_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60,LET(v_kq,VALUE(XLOOKUP("KAB_EFFECTIVE_QUALITY",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0)),IF(v_kq>1,v_kq/100,v_kq))>=0.65,VALUE(XLOOKUP("P2_FINANCIAL_HIERARCHY_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60),"ARCHITECT_META_TIER","INITIATE_SYNTHESIS"),"INITIATE_SYNTHESIS")'
        },
        {
          ruleId: 'P6_R2_PRANA_VIBRATION_BRIDGE',
          label: 'P1 Prana to P6 Vibratory Bridge',
          desc: 'Surfaces PRANA_FLOW_ACTIVE when P1 Prana >= 7.0/10 and HD Strategy Coherence is active',
          formula: '=IFERROR(IF(AND(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_PRANA_LEVEL",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"0"),"0.##"),"[0-9.]+"))>=7,VALUE(XLOOKUP("HD_STRATEGY_COHERENCE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=1),"PRANA_FLOW_ACTIVE","POLARITY_CALIBRATING"),"POLARITY_CALIBRATING")'
        },
        {
          ruleId: 'P6_R3_HIJACK_POLARITY_CHECK',
          label: 'Saboteur Hijack Polarity Mirror',
          desc: 'Flags SHADOW_MIRROR_ACTIVE when P0 Saboteur Hijack Risk >= 60; otherwise HARMONIC_WINDOW',
          formula: '=IFERROR(IF(VALUE(XLOOKUP("SABOTEUR_HIJACK_RISK",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60,"SHADOW_MIRROR_ACTIVE","HARMONIC_WINDOW"),"HARMONIC_WINDOW")'
        }
      ],
      stateFormula: '=IFERROR(IF(AND(VALUE(XLOOKUP("P0_WISDOM_SCORE",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0))>=60,LET(v_kq,VALUE(XLOOKUP("KAB_EFFECTIVE_QUALITY",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,0)),IF(v_kq>1,v_kq/100,v_kq))>=0.65,VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_PRANA_LEVEL",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,"0"),"0.##"),"[0-9.]+"))>=7),"CENTERED_SYNTHESIS","ALCHEMICAL_CALIBRATION"),"ALCHEMICAL_CALIBRATION")'
    }
  ]
};

function dockVoltronPhaseBPart2() {
  const hub = openSheetByPropIdOrTitleB2_(VOLTRON_B2_CFG.HUB_TITLE, 'LIFEOS_HUB_ID', VOLTRON_B2_CFG.HUB_ID);
  const busSheet = hub.getSheetByName('SIGNAL_BUS');
  if (!busSheet) throw new Error('SIGNAL_BUS not found in ' + hub.getName());

  const results = [];

  VOLTRON_B2_CFG.PILLARS.forEach(function (cfg) {
    const ss = openSheetByPropIdOrTitleB2_(cfg.title, cfg.propKey, cfg.id);
    const addedContext = ensureLiveContextInSubscriptionsB2_(ss, cfg.inboundKeys);
    const bridgeNotes = applyPillarSpecificBridgesB2_(ss, cfg.code);
    const calcSummary = upsertSymbiosisBlockInCalculationsB2_(ss, cfg);
    const signalRow = upsertVoltronStateInSignalsOutB2_(ss, cfg, calcSummary.masterStateRow);
    dockPillarLiveImportInHubB2_(busSheet, cfg, ss.getId());

    results.push({
      pillar: cfg.title,
      addedContextSignals: addedContext,
      bridgesApplied: bridgeNotes,
      symbiosisBlock: calcSummary,
      signalsOutRow: signalRow
    });
  });

  SpreadsheetApp.flush();
  const report = {
    status: 'VOLTRON_PHASE_B_PART2_COMPLETE',
    timestampUtc: Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss'),
    pillarsDocked: results
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function applyPillarSpecificBridgesB2_(ss, code) {
  const notes = [];

  if (code === 'P4') {
    const out = ss.getSheetByName('SIGNALS_OUT');
    if (out && out.getLastRow() >= 2) {
      const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat();
      for (let i = 0; i < keys.length; i++) {
        if (String(keys[i] || '').trim() === 'P4_SKILLS_BASE_SCORE') {
          const r = i + 2;
          out.getRange(r, 5).setFormula('=IF(ISNUMBER(CALCULATIONS!A1),CALCULATIONS!A1,IF(ISNUMBER(E7),E7,""))');
          notes.push('P4_SKILLS_BASE_SCORE wired to CALCULATIONS!A1 with live E7 flow fallback');
          break;
        }
      }
    }
  }

  if (code === 'P6') {
    const calc = ss.getSheetByName('CALCULATIONS');
    if (calc && calc.getLastRow() >= 14) {
      const rows = calc.getRange(1, 1, calc.getLastRow(), 1).getValues().flat();
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i] || '').trim() === 'Prana_7D_Avg') {
          calc.getRange(i + 1, 2).setFormula(
            '=IF(COUNT(DATABASE!C2:C8)>0,ROUND(AVERAGE(DATABASE!C2:C8),2),IFERROR(VALUE(REGEXEXTRACT(TEXT(XLOOKUP("P1_PRANA_LEVEL",CONTEXT_IN!$A$2:$A$40,CONTEXT_IN!$C$2:$C$40,""),"0.##"),"[0-9.]+")),""))'
          );
          notes.push('Prana_7D_Avg preserves DATABASE!C2:C8 with live P1_PRANA_LEVEL fallback');
          break;
        }
      }
    }
  }

  return notes;
}

function ensureLiveContextInSubscriptionsB2_(ss, inboundKeys) {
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
  const hubId = VOLTRON_B2_CFG.HUB_ID;
  const added = [];

  inboundKeys.forEach(function (key) {
    if (existing[key]) return;
    const r = ctx.getLastRow() + 1;
    if (hasSourceHub) {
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

function upsertSymbiosisBlockInCalculationsB2_(ss, cfg) {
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

function upsertVoltronStateInSignalsOutB2_(ss, cfg, masterStateRow) {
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

function dockPillarLiveImportInHubB2_(busSheet, cfg, pillarId) {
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

function openSheetByPropIdOrTitleB2_(title, propKey, fallbackId) {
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
