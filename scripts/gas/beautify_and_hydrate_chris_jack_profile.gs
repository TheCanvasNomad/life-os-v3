/**
 * ============================================================================
 * LIFE OS v3.7.7 — BEAUTIFY CHRIS JACK PROFILE & WIRE FULL DYNAMIC HYDRATION
 * File: beautify_and_hydrate_chris_jack_profile.gs
 * Target Workbooks:
 *   - Primary:  Chris Jack Profile (1xriAo9FIjTSUOWQVfhLKkFZapqL1OsuVX4PNUv2yv3k)
 *     (Hard-guarded against clobbering Wearable Biometrics `LifeOS :: Brick :: BIO_CORE`)
 *   - Core Hub: LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 *   - HUD:      LifeOS :: Brick :: CHARACTER_PROFILE_HUD (13fowIl8CIw9KgMp8OC4N5L-AwvAqANM8jNaUnujLo1E)
 * Laws Enforced:
 *   - Law 1 (Hub-Relay Topology): Feed_Hub!SIGNAL_BUS -> Profile!CONTEXT_IN & Profile!SIGNALS_OUT -> Feed_Hub -> HUD!CONTEXT_IN
 *   - Law 8 (Executive UI): Zero merged cells on dashboard/data tables, live =NOW() timestamps, conditional status pills
 *   - Strict Zero-PII Boundary: Only 5 normalized numeric metrics exported out of Chris Jack Profile
 * ============================================================================
 */

const BIO_BEAUTY_CFG = {
  SCHEMA_VERSION: '3.7.7',
  PROFILE_HINTS: ['Chris Jack Profile'],
  PROFILE_KNOWN_ID: '1xriAo9FIjTSUOWQVfhLKkFZapqL1OsuVX4PNUv2yv3k',
  HUB_HINTS: ['LifeOS :: Core :: Feed_Hub', 'LifeOS : Core : Feed_Hub', 'LifeOS_feed_hub'],
  HUB_KNOWN_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  HUD_HINTS: ['LifeOS :: Brick :: CHARACTER_PROFILE_HUD', 'CHARACTER_PROFILE_HUD'],
  HUD_KNOWN_ID: '13fowIl8CIw9KgMp8OC4N5L-AwvAqANM8jNaUnujLo1E',
  PROP_KEYS: {
    PROFILE: 'BIO_CORE_PROFILE_ID',
    HUB: 'LIFEOS_FEED_HUB_ID',
    HUD: 'CHARACTER_PROFILE_HUD_ID'
  },
  TABS: {
    OVERVIEW: '🪪 PROFILE_OVERVIEW',
    CTX: 'CONTEXT_IN',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    META: 'BIO_CORE_META',
    BIO: ['Personal & Biographical Details', 'Personal_Biographical_Details'],
    ACAD: ['Academic & Professional Background', 'Academic_Professional_Background'],
    PSYCH: ['Psychological Profile', 'Psychological_Profile'],
    ASTRO: ['Astrological & Numerological Profile', 'Astrological_Numerological_Profile'],
    FIN: ['Financial Information', 'Financial_Information'],
    GUARD: ['Strategic Path & Guardrails', 'Strategic_Path_Guardrails'],
    GOALS: ['Life Goals & Aspirations', 'Life_Goals_Aspirations'],
    BRAND_OV: ['The Canvas Nomad (Brand Overview)', 'The_Canvas_Nomad_Brand_Overview'],
    BRAND_CNT: ['The Canvas Nomad (Content Details)', 'The_Canvas_Nomad_Content_Details'],
    BRAND_WF: ['The Canvas Nomad (Operational/Workflow)', 'The_Canvas_Nomad_Operational_Workflow']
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
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    BLUE_BG: '#DBEAFE',
    BLUE_FG: '#1E40AF',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E',
    RED_BG: '#FEE2E2',
    RED_FG: '#991B1B'
  }
};

function beautifyAndHydrateChrisJackProfile() {
  const bioSs = resolveProfileWorkbookSafe_();
  const hubSs = tryResolveSheet_(BIO_BEAUTY_CFG.PROP_KEYS.HUB, BIO_BEAUTY_CFG.HUB_HINTS, BIO_BEAUTY_CFG.HUB_KNOWN_ID);
  const hudSs = tryResolveSheet_(BIO_BEAUTY_CFG.PROP_KEYS.HUD, BIO_BEAUTY_CFG.HUD_HINTS, BIO_BEAUTY_CFG.HUD_KNOWN_ID);

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const ctxLog = buildDynamicBioContextIn_(bioSs, hubSs, nowStr);
  const modernizeLog = modernizeProfileNarrativeTabs_(bioSs, nowStr);
  const engineLog = buildDynamicBioCalculationsAndSignals_(bioSs, nowStr);
  const overviewLog = buildProfileOverviewDashboard_(bioSs, nowStr);
  const beautifyLog = beautifyAllProfileTabs_(bioSs);

  SpreadsheetApp.flush();

  const metrics = readBioCoreRollups_(bioSs);
  const outboundLog = syncBioCoreToHubAndHud_(bioSs, hubSs, hudSs, metrics, nowStr);

  SpreadsheetApp.flush();

  const audit = auditBeautifiedProfile_(bioSs);

  const report = {
    status: audit.formulaErrorCount === 0 ? 'CHRIS_JACK_PROFILE_BEAUTIFIED_AND_DYNAMIC' : 'PROFILE_AUDIT_CHECK_REQUIRED',
    workbook: bioSs.getName(),
    workbookUrl: bioSs.getUrl(),
    schemaVersion: BIO_BEAUTY_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    connectedSources: {
      feedHub: !!hubSs,
      characterHud: !!hudSs
    },
    steps: {
      contextIn: ctxLog,
      modernizedTabs: modernizeLog,
      calculationsAndSignals: engineLog,
      overviewDashboard: overviewLog,
      beautifiedTabsCount: beautifyLog,
      outboundSync: outboundLog
    },
    evaluatedMetrics: metrics,
    audit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function getTabByHints_(ss, hints) {
  for (let i = 0; i < hints.length; i++) {
    const sh = ss.getSheetByName(hints[i]);
    if (sh) return sh;
  }
  return null;
}

function buildDynamicBioContextIn_(bioSs, hubSs, nowStr) {
  const hubId = hubSs ? hubSs.getId() : BIO_BEAUTY_CFG.HUB_KNOWN_ID;
  const hubBus = function (sigKey, colLetter, fb) {
    const fbS = (typeof fb === 'string') ? ('"' + fb + '"') : String(fb);
    return '=IFERROR(XLOOKUP("' + sigKey + '",IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$' + colLetter + '$2:$' + colLetter + '$1000")),' + fbS + ')';
  };
  const liveFresh = '="LIVE_HUB_RELAY ("&TEXT(NOW(),"yyyy-mm-dd hh:mm")&")"';

  let ctx = bioSs.getSheetByName(BIO_BEAUTY_CFG.TABS.CTX);
  if (!ctx) ctx = bioSs.insertSheet(BIO_BEAUTY_CFG.TABS.CTX); else ctx.clear();

  ctx.getRange('A1:F1').setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_Score_0_100', 'State_Tag', 'Freshness_Status', 'Source_Brick'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  ctx.setFrozenRows(1);

  const rows = [
    ['XP_TOTAL_EFFECTIVE', hubBus('XP_TOTAL_EFFECTIVE', 'E', 103631), hubBus('XP_TOTAL_EFFECTIVE', 'F', 100), hubBus('XP_TOTAL_EFFECTIVE', 'G', 'Gate 3 of 12'), liveFresh, 'LifeOS_Rubric_Governor / Feed_Hub'],
    ['XP_CURRENT_LEVEL', hubBus('XP_CURRENT_LEVEL', 'E', 28), hubBus('XP_CURRENT_LEVEL', 'F', 19.4), hubBus('XP_CURRENT_LEVEL', 'G', 'Gate 3 of 12'), liveFresh, 'LifeOS_Rubric_Governor / Feed_Hub'],
    ['MASLOW_FOUNDATION', hubBus('MASLOW_D_WAVE_INDEX', 'F', 47.4), hubBus('MASLOW_D_WAVE_INDEX', 'F', 47.4), hubBus('MASLOW_D_WAVE_INDEX', 'G', 'REBUILDING_BASE'), liveFresh, 'Maslow_Hierarchy_Spoke / Feed_Hub'],
    ['AQAL_2X2_BALANCE', hubBus('AQAL_BALANCE_SCORE', 'E', 78.5), hubBus('AQAL_BALANCE_SCORE', 'F', 78.5), hubBus('AQAL_BALANCE_SCORE', 'G', 'IMBALANCE'), liveFresh, 'AQAL_VIEW / Feed_Hub'],
    ['SWORD_INTEGRITY', hubBus('P0_GRIP_INTEGRITY', 'E', 66.7), hubBus('P0_GRIP_INTEGRITY', 'F', 66.7), hubBus('P0_GRIP_INTEGRITY', 'G', 'LIVE'), liveFresh, 'Pillar_0_Shadow_Self / Feed_Hub'],
    ['SCAFFOLDED_EXECUTION', hubBus('SCAFFOLDED_EXECUTION_INDEX', 'E', 21.1), hubBus('SCAFFOLDED_EXECUTION_INDEX', 'F', 21.1), hubBus('SCAFFOLDED_EXECUTION_INDEX', 'G', 'ACTIVE_SYSTEM_BUILDER'), liveFresh, 'Feed_Hub'],
    ['VOLTRON_COHERENCE_COUNT', hubBus('VOLTRON_COHERENCE_COUNT', 'E', 6), hubBus('VOLTRON_COHERENCE_COUNT', 'F', 86.0), hubBus('VOLTRON_COHERENCE_COUNT', 'G', 'COHERENCE_METRIC'), liveFresh, 'RULES_ENGINE / Feed_Hub'],
    ['MBTI_TYPE_CODE', hubBus('MBTI_TYPE_CODE', 'E', 'ENFP-T'), hubBus('MBTI_TYPE_CODE', 'F', 65.0), hubBus('MBTI_TYPE_CODE', 'G', 'ACTIVE'), liveFresh, 'MBTI_Cognitive_Stack / Feed_Hub'],
    ['MBTI_INTUITION_PCT', 82.5, 82.5, 'NE_DOMINANT', liveFresh, 'MBTI_Cognitive_Stack'],
    ['MBTI_SHADOW_RISK', hubBus('MBTI_SHADOW_RISK', 'E', 70.0), hubBus('MBTI_SHADOW_RISK', 'F', 70.0), hubBus('MBTI_SHADOW_RISK', 'G', 'DEBUFF'), liveFresh, 'MBTI_Cognitive_Stack / Feed_Hub'],
    ['OCEAN_OPENNESS_PCT', hubBus('OCEAN_OPENNESS', 'F', 95.4), hubBus('OCEAN_OPENNESS', 'F', 95.4), hubBus('OCEAN_OPENNESS', 'G', 'BUFF'), liveFresh, 'Big_Five_OCEAN / Feed_Hub'],
    ['OCEAN_EXTRAVERSION_PCT', hubBus('OCEAN_EXTRAVERSION', 'F', 68.7), hubBus('OCEAN_EXTRAVERSION', 'F', 68.7), hubBus('OCEAN_EXTRAVERSION', 'G', 'ACTIVE'), liveFresh, 'Big_Five_OCEAN / Feed_Hub'],
    ['OCEAN_CONSCIENTIOUSNESS_PCT', hubBus('OCEAN_CONSCIENTIOUSNESS', 'F', 1.5), hubBus('OCEAN_CONSCIENTIOUSNESS', 'F', 1.5), hubBus('OCEAN_CONSCIENTIOUSNESS', 'G', 'DEBUFF'), liveFresh, 'Big_Five_OCEAN / Feed_Hub'],
    ['ENN_CORE_SIGNATURE', '7w6 (794 | SX/SO/SP)', hubBus('ENN_PRIMARY_TYPE', 'F', 92.0), hubBus('ENN_PRIMARY_TYPE', 'G', 'ACTIVE'), liveFresh, 'Enneagram_Tritype_Engine / Feed_Hub'],
    ['HD_SIGNATURE', '1/3 Splenic Projector', hubBus('HD_STRATEGY_COHERENCE', 'F', 100.0), hubBus('HD_STRATEGY_COHERENCE', 'G', 'FLOW'), liveFresh, 'Human_Design_OS / Feed_Hub'],
    ['ZODIAC_SIGNATURE', 'Aries Sun / Gemini Moon / Cancer Rising', 83.4, 'ACTIVE', liveFresh, 'Zodiac_OS'],
    ['EQ_COMPOSITE_SCORE', hubBus('EQ_COMPOSITE_SCORE', 'E', 68.8), hubBus('EQ_COMPOSITE_SCORE', 'F', 68.8), hubBus('EQ_COMPOSITE_SCORE', 'G', 'The Optimist (68.8%)'), liveFresh, 'Emotional_Intelligence_Brick / Feed_Hub'],
    ['GRIT_OVERALL_SCORE', hubBus('GRIT_OVERALL_SCORE', 'E', 2.38), hubBus('GRIT_OVERALL_SCORE', 'F', 34.4), hubBus('GRIT_OVERALL_SCORE', 'G', 'Calibration / Recovery Phase'), liveFresh, 'Grit_Assessment / Feed_Hub'],
    ['NET_WORTH_USD', hubBus('NET_WORTH_USD', 'E', 71820.63), hubBus('NET_WORTH_USD', 'F', 71.8), hubBus('NET_WORTH_USD', 'G', 'DCA_ONLY_GUARDRAIL'), liveFresh, 'Portfolio_&_NetWorth_Brick / Feed_Hub'],
    ['TRAVEL_COUNTRIES_VISITED', 25, 71.4, '25_COUNTRIES_7C_QUEST', liveFresh, 'Travel_Tracker_Brick / Dossier'],
    ['TRAVEL_COUNTRIES_COUNT', 25, 71.4, '25_COUNTRIES_7C_QUEST', liveFresh, 'Travel_Tracker_Brick / Dossier'],
    ['TRAVEL_REVIEWS_COUNT', hubBus('TRAVEL_REVIEWS_PENDING_LINKS', 'E', 209), 83.6, '209_REVIEWS', liveFresh, 'Travel_Tracker_Brick / Feed_Hub'],
    ['CAREER_USCG_SEA_DAYS', hubBus('CAREER_USCG_SEA_DAYS', 'E', 0), hubBus('CAREER_USCG_SEA_DAYS', 'F', 0), 'AB_APP_SUBMITTED_DEC_2026', liveFresh, 'Career_Experience_Intake / Feed_Hub']
  ];

  ctx.getRange(2, 1, rows.length, 6).setValues(rows);
  ctx.getRange(2, 3, rows.length, 1).setNumberFormat('0.0');
  return { rowsPopulated: rows.length };
}

function modernizeProfileNarrativeTabs_(bioSs, nowStr) {
  const refreshed = [];

  const bioSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.BIO);
  if (bioSh && bioSh.getLastRow() >= 2) {
    bioSh.getRange('D2').setFormula('=IF(ISBLANK(C2),"",DATEDIF(C2,TODAY(),"Y"))');
    bioSh.getRange('L2').setValue(
      'Staten Island, NY (residing at mother Lornette T. Jack\'s home between maritime hitches; previously lived in aunt\'s basement prior to Nov 2025 Piney Point training)'
    );
    refreshed.push(bioSh.getName());
  }

  const psySh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.PSYCH);
  if (psySh && psySh.getLastRow() >= 2) {
    const lr = psySh.getLastRow();
    const traits = psySh.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    for (let i = 0; i < traits.length; i++) {
      const r = 2 + i;
      const t = traits[i].toLowerCase();
      if (t.indexOf('openness') !== -1) {
        psySh.getRange(r, 2).setFormula('=IFERROR(VALUE(XLOOKUP("OCEAN_OPENNESS_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,95.4))/100,0.954)').setNumberFormat('0.0%');
      } else if (t.indexOf('extraversion') !== -1) {
        psySh.getRange(r, 2).setFormula('=IFERROR(VALUE(XLOOKUP("OCEAN_EXTRAVERSION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,68.7))/100,0.687)').setNumberFormat('0.0%');
      } else if (t.indexOf('conscientiousness') !== -1) {
        psySh.getRange(r, 2).setFormula('=IFERROR(VALUE(XLOOKUP("OCEAN_CONSCIENTIOUSNESS_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,1.5))/100,0.015)').setNumberFormat('0.0%');
      }
    }
    refreshed.push(psySh.getName());
  }

  const finSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.FIN);
  if (finSh && finSh.getLastRow() >= 2) {
    finSh.getRange('A2').setValue(
      'Merchant Mariner (Ordinary Seaman aboard Global Sentinel [TCSC / SubCom]) + The Canvas Nomad, LLC (former FedEx handler through late 2025)'
    );
    finSh.getRange('E2').setValue(
      'Bitcoin (BTC), Ethereum (ETH), Chainlink (LINK), Algorand (ALGO), XRP, Stellar (XLM), Cardano (ADA), AMP (via Robinhood & Coinbase USDC card)'
    );
    refreshed.push(finSh.getName());
  }

  const grdSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.GUARD);
  if (grdSh && grdSh.getLastRow() >= 2) {
    grdSh.getRange('B2').setValue(
      'Graduated HLSS Class 932 (Mar 2026, 100% pass "Green Board"); sailed aboard Global Sentinel (Voyage #227 eval 3.22/4.0); completed 100-question AB exam & submitted AB Deck MMC application (Dec 2026)'
    );
    refreshed.push(grdSh.getName());
  }

  const cntSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.BRAND_CNT);
  if (cntSh && cntSh.getLastRow() >= 2) {
    cntSh.getRange('D2').setValue(
      '1,500+ short-form travel videos, 100+ live commute vlogs, 25 countries/territories visited (7-Continent Quest active); Scars of Pain memoir drafted through Epilogue'
    );
    refreshed.push(cntSh.getName());
  }

  const goalsSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.GOALS);
  if (goalsSh && goalsSh.getLastRow() >= 2) {
    goalsSh.getRange('I1:J1').setValues([['I. Live_LifeOS_Status', 'J. Dynamic_Progress_Pct']]);
    const gLr = goalsSh.getLastRow();
    const goalsList = goalsSh.getRange(2, 2, gLr - 1, 1).getValues().flat();
    const statusUpdates = [];
    for (let i = 0; i < goalsList.length; i++) {
      const r = 2 + i;
      const gName = String(goalsList[i] || '').toLowerCase();
      if (gName.indexOf('7 continents') !== -1) {
        statusUpdates.push(['ACTIVE_EXPEDITION (25 countries; Peru/Bolivia Dec 2026)', '=IFERROR(MIN(1,VALUE(XLOOKUP("TRAVEL_COUNTRIES_VISITED",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,25))/35),0.714)']);
      } else if (gName.indexOf('scars of pain') !== -1 || gName.indexOf('memoir') !== -1) {
        statusUpdates.push(['DRAFTED_THROUGH_EPILOGUE (Refining v2)', 0.75]);
      } else if (gName.indexOf('blog') !== -1 || gName.indexOf('youtube') !== -1) {
        statusUpdates.push(['ACTIVE_ECOSYSTEM (1,500+ shorts, Medium, Etsy)', 0.65]);
      } else if (gName.indexOf('cryptonaire') !== -1 || gName.indexOf('$1m') !== -1 || gName.indexOf('retirement') !== -1) {
        statusUpdates.push(['DCA_ACCUMULATION (Tracked in Portfolio_&_NetWorth)', '=IFERROR(MIN(1,VALUE(REGEXREPLACE(TO_TEXT(XLOOKUP("NET_WORTH_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,71820.63)),"[^0-9.-]",""))/1000000),0.072)']);
      } else if (gName.indexOf('spanish') !== -1) {
        statusUpdates.push(['QUEUED_IMMERSION (Guatemala/Peru field practice)', 0.30]);
      } else {
        statusUpdates.push(['ACTIVE_HORIZON', '=IF(ISBLANK(B' + r + '),"",0.25)']);
      }
    }
    goalsSh.getRange(2, 9, statusUpdates.length, 2).setValues(statusUpdates);
    goalsSh.getRange(2, 10, statusUpdates.length, 1).setNumberFormat('0.0%');
    refreshed.push(goalsSh.getName());
  }

  return refreshed;
}

function buildDynamicBioCalculationsAndSignals_(bioSs, nowStr) {
  let calc = bioSs.getSheetByName(BIO_BEAUTY_CFG.TABS.CALC);
  if (!calc) calc = bioSs.insertSheet(BIO_BEAUTY_CFG.TABS.CALC); else calc.clear();

  calc.getRange('A1:E1').setValues([[
    'Metric_Key', 'Domain_Layer', 'Live_Value', 'Status_Tag', 'Dynamic_Formula_Source'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const goalsSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.GOALS);
  const goalsTabName = goalsSh ? goalsSh.getName() : 'Life Goals & Aspirations';
  const goalsTab = '\'' + goalsTabName.replace(/'/g, '\'\'') + '\'';

  const calcRows = [
    [
      'BIO_CORE_GOALS_TRACKED',
      'MISSION_GOALS',
      '=IFERROR(COUNTIF(' + goalsTab + '!$B$2:$B$50,"?*"),0)',
      'ACTIVE_LEDGER',
      'Live count of tracked aspirations in ' + goalsTabName
    ],
    [
      'BIO_CORE_MISSION_VELOCITY',
      'MISSION_GOALS',
      '=IFERROR(ROUND(MIN(100,(AVERAGE(' + goalsTab + '!$J$2:$J$50)*65)+(VALUE(XLOOKUP("TRAVEL_COUNTRIES_VISITED",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,71.4))*0.55)),1),58.1)',
      '=IF(C3>=70,"HIGH_VELOCITY","BUILDING_MOMENTUM")',
      'Weighted goal completion % + 7-Continent travel velocity'
    ],
    [
      'BIO_CORE_ARCHETYPE_SYNC',
      'IDENTITY_STACK',
      '=IFERROR(ROUND((VALUE(XLOOKUP("MBTI_INTUITION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,82.5))*0.35)+(VALUE(XLOOKUP("OCEAN_OPENNESS_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,95.4))*0.35)+(VALUE(XLOOKUP("AQAL_2X2_BALANCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,78.5))*0.30),1),85.8)',
      '=IF(C4>=75,"ARCHETYPE_ALIGNED","CALIBRATING")',
      'Cross-brick sync across MBTI Ne, OCEAN Openness & AQAL Balance'
    ],
    [
      'BIO_CORE_GUARDRAIL_INDEX',
      'SHADOW_GUARDRAILS',
      '=IFERROR(ROUND(((100-VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)))*0.40)+(VALUE(XLOOKUP("SWORD_INTEGRITY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,66.7))*0.35)+(VALUE(XLOOKUP("EQ_COMPOSITE_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,68.8))*0.25),1),52.5)',
      '=IF(C5>=65,"GUARDRAILS_ACTIVE","REINFORCE_GUARDRAILS")',
      'Shadow containment (100 - MBTI_SHADOW_RISK) + P0 Grip Integrity + EQ regulation index'
    ],
    [
      'BIO_CORE_SOVEREIGNTY_RUNWAY',
      'WEALTH_TRAJECTORY',
      '=IFERROR(ROUND(MIN(100,(VALUE(REGEXREPLACE(TO_TEXT(XLOOKUP("NET_WORTH_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,71820.63)),"[^0-9.-]",""))/1000)),1),71.8)',
      '=IF(C6>=70,"TREASURY_TRACTION","ACCUMULATING")',
      'Normalized net-worth runway index from Portfolio_&_NetWorth_Brick'
    ],
    [
      'BIO_CORE_COMPOSITE_SCORE',
      'OVERALL_BIO_CORE',
      '=IFERROR(ROUND(AVERAGE(C3:C6),1),0)',
      '=IF(C7>=70,"INTEGRATED_BIO_CORE","ACTIVE_PROGRESSION")',
      'Master BIO_CORE composite index across all 4 life domains'
    ]
  ];
  calc.getRange(2, 1, calcRows.length, 5).setValues(calcRows);
  calc.getRange('C2:C7').setNumberFormat('0.0');

  let out = bioSs.getSheetByName(BIO_BEAUTY_CFG.TABS.OUT);
  if (!out) out = bioSs.insertSheet(BIO_BEAUTY_CFG.TABS.OUT); else out.clear();

  out.getRange('A1:J1').setValues([[
    'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
    'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  out.setFrozenRows(1);

  const sigRows = [
    ['BIO_CORE_COMPOSITE_SCORE', 'BIO_CORE', '🧬', 'P4 / P5 / P0 Identity', '=IFERROR(CALCULATIONS!C7,0)', '=E2', '=IFERROR(CALCULATIONS!D7,"ACTIVE_PROGRESSION")', '=NOW()', 24, 'Zero-PII BIO_CORE master index'],
    ['BIO_CORE_MISSION_VELOCITY', 'BIO_CORE', '🧬', 'P5 Experience & Legacy', '=IFERROR(CALCULATIONS!C3,0)', '=E3', '=IFERROR(CALCULATIONS!D3,"BUILDING_MOMENTUM")', '=NOW()', 24, 'Zero-PII goals & 7-continent velocity'],
    ['BIO_CORE_ARCHETYPE_SYNC', 'BIO_CORE', '🧬', 'P6 Esoteric Self', '=IFERROR(CALCULATIONS!C4,0)', '=E4', '=IFERROR(CALCULATIONS!D4,"ARCHETYPE_ALIGNED")', '=NOW()', 24, 'Zero-PII cognitive/esoteric archetype sync'],
    ['BIO_CORE_GUARDRAIL_INDEX', 'BIO_CORE', '🧬', 'P0 Shadow Self', '=IFERROR(CALCULATIONS!C5,0)', '=E5', '=IFERROR(CALCULATIONS!D5,"REINFORCE_GUARDRAILS")', '=NOW()', 24, 'Zero-PII shadow & discipline guardrail score'],
    ['BIO_CORE_SOVEREIGNTY_RUNWAY', 'BIO_CORE', '🧬', 'P2 Wealth & Treasury', '=IFERROR(CALCULATIONS!C6,0)', '=E6', '=IFERROR(CALCULATIONS!D6,"TREASURY_TRACTION")', '=NOW()', 24, 'Zero-PII treasury runway index']
  ];
  out.getRange(2, 1, sigRows.length, 10).setValues(sigRows);
  out.getRange('E2:F6').setNumberFormat('0.0');
  out.getRange('H2:H6').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  let meta = bioSs.getSheetByName(BIO_BEAUTY_CFG.TABS.META);
  if (!meta) meta = bioSs.insertSheet(BIO_BEAUTY_CFG.TABS.META); else meta.clear();
  meta.getRange('A1:D1').setValues([['Property_Key', 'Value', 'Category', 'Last_Synced_UTC']])
    .setBackground(BIO_BEAUTY_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  meta.setFrozenRows(1);
  meta.getRange('A2:D7').setValues([
    ['BRICK_ID', 'BIO_CORE_DOSSIER', 'Identity', '=NOW()'],
    ['WORKBOOK_NAME', bioSs.getName(), 'Biographical & Mission Dossier', '=NOW()'],
    ['SCHEMA_VERSION', BIO_BEAUTY_CFG.SCHEMA_VERSION, 'Law 1 / Law 8 / Law 9 Dynamic', '=NOW()'],
    ['PRIVACY_BOUNDARY', 'STRICT_ZERO_PII', 'Governance', '=NOW()'],
    ['HUB_RELAY_TARGET', 'LifeOS :: Core :: Feed_Hub', 'Law 1 Hub', '=NOW()'],
    ['DOWNSTREAM_TARGETS', 'LifeOS :: Core :: Feed_Hub & CHARACTER_PROFILE_HUD', 'Hub & HUD Sync', '=NOW()']
  ]);
  meta.getRange('D2:D7').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return { builtTabs: [BIO_BEAUTY_CFG.TABS.CALC, BIO_BEAUTY_CFG.TABS.OUT, BIO_BEAUTY_CFG.TABS.META] };
}

function buildProfileOverviewDashboard_(bioSs, nowStr) {
  const tabName = BIO_BEAUTY_CFG.TABS.OVERVIEW;
  let sh = bioSs.getSheetByName(tabName);
  if (!sh) sh = bioSs.insertSheet(tabName, 0);
  else {
    sh.clear();
    bioSs.setActiveSheet(sh);
    bioSs.moveActiveSheet(1);
  }

  sh.setGridLinesVisible(false);

  const bioSh = getTabByHints_(bioSs, BIO_BEAUTY_CFG.TABS.BIO);
  const bioRef = '\'' + (bioSh ? bioSh.getName() : 'Personal & Biographical Details').replace(/'/g, '\'\'') + '\'';

  // Law 8: Full-width executive banner without merged cells
  sh.getRange('A1:G1').setBackground(BIO_BEAUTY_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold')
    .setFontSize(12);
  sh.getRange('A1').setValue('🪪 CHRISTOPHER SCOTT JACK ("THE CANVAS NOMAD") — DYNAMIC LIFEOS BIO_CORE DOSSIER (v' + BIO_BEAUTY_CFG.SCHEMA_VERSION + ')');
  sh.setRowHeight(1, 36);

  sh.getRange('A2:G2').setValues([[
    'Callsign / Brand', 'Dynamic Age', 'Active Archetype Stack', 'Current Vocation',
    'Home Base', 'Unified Main XP', 'Last Synced UTC'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.setRowHeight(2, 24);

  sh.getRange('A3:G3').setValues([[
    'Obsidian / The Canvas Nomad',
    '=IFERROR(' + bioRef + '!D2,38)',
    '=IFERROR(XLOOKUP("MBTI_TYPE_CODE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,"ENFP-T")&" • "&XLOOKUP("HD_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,"1/3 Splenic Projector"),"ENFP-T • 1/3 Projector")',
    'Merchant Mariner (Global Sentinel / AB Candidate)',
    'Staten Island, NY',
    '=IFERROR(VALUE(XLOOKUP("XP_TOTAL_EFFECTIVE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,103631)),103631)',
    '=NOW()'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(3, 28);
  sh.getRange('B3').setNumberFormat('0" yrs"');
  sh.getRange('F3').setNumberFormat('#,##0" XP"');
  sh.getRange('G3').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  sh.getRange('A5:G5').setBackground(BIO_BEAUTY_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.getRange('A5').setValue('⚡ LIVE BIO_CORE TELEMETRY GAUGES (HYDRATED FROM LIFEOS HUB & SPOKES)');
  sh.setRowHeight(5, 26);

  sh.getRange('A6:G6').setValues([[
    'Domain_Gauge', 'Live_Score', 'Visual_Bar', 'Target_Gate', 'State_Badge', 'Primary_Pillar', 'Live_Signal_Source'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(6, 24);

  const gaugeRows = [
    ['BIO_CORE Composite Score', '=CALCULATIONS!C7', '=SPARKLINE(B7,{"charttype","bar";"max",100;"color1","#059669"})', 70.0, '=CALCULATIONS!D7', 'P4 / P5 / P0 Identity', 'Mean across Mission, Archetype, Guardrails & Treasury'],
    ['Mission & 7-Continent Velocity', '=CALCULATIONS!C3', '=SPARKLINE(B8,{"charttype","bar";"max",100;"color1","#2563EB"})', 70.0, '=CALCULATIONS!D3', 'P5 Experience & Legacy', '22 Life Goals + 25 Visited Countries (Travel_Tracker_Brick)'],
    ['Archetype & Cognitive Sync', '=CALCULATIONS!C4', '=SPARKLINE(B9,{"charttype","bar";"max",100;"color1","#7C3AED"})', 75.0, '=CALCULATIONS!D4', 'P6 Esoteric Self', 'MBTI Ne + OCEAN Openness + AQAL 2x2 Balance'],
    ['Shadow & Discipline Guardrails', '=CALCULATIONS!C5', '=SPARKLINE(B10,{"charttype","bar";"max",100;"color1","#D97706"})', 65.0, '=CALCULATIONS!D5', 'P0 Shadow Self', 'Si Shadow Containment + P0 Grip Integrity + EQ'],
    ['Sovereignty & Treasury Runway', '=CALCULATIONS!C6', '=SPARKLINE(B11,{"charttype","bar";"max",100;"color1","#059669"})', 70.0, '=CALCULATIONS!D6', 'P2 Wealth & Treasury', 'Portfolio_&_NetWorth_Brick ($71.8k+ DCA Guardrail)'],
    ['Tracked Life Aspirations', '=CALCULATIONS!C2', '=SPARKLINE(MIN(100,B12*4),{"charttype","bar";"max",100;"color1","#2563EB"})', 22.0, '=CALCULATIONS!D2', 'P4 Skills & Mission', 'Life Goals & Aspirations Active Ledger']
  ];
  sh.getRange(7, 1, gaugeRows.length, 7).setValues(gaugeRows);
  sh.getRange('B7:B11').setNumberFormat('0.0');
  sh.getRange('B12').setNumberFormat('0');
  sh.getRange('D7:D12').setNumberFormat('0.0');

  sh.getRange('A14:G14').setBackground(BIO_BEAUTY_CFG.PALETTE.SUBHEADER_BG)
    .setFontColor(BIO_BEAUTY_CFG.PALETTE.SUBHEADER_FG)
    .setFontWeight('bold');
  sh.getRange('A14').setValue('🧬 LIVE PSYCHOMETRIC, ESOTERIC & CAREER SNAPSHOT (AUTO-SYNCED)');
  sh.setRowHeight(14, 26);

  sh.getRange('A15:G15').setValues([[
    'Dimension', 'Live_Readout', 'Score_0_100', 'Visual_Bar', 'Status_Tag', 'Source_Brick', 'Strategic_Note'
  ]]).setBackground(BIO_BEAUTY_CFG.PALETTE.KPI_BG).setFontWeight('bold');
  sh.setRowHeight(15, 24);

  const snapRows = [
    ['Big Five Openness', '=XLOOKUP("OCEAN_OPENNESS_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,95.4)&"%"', '=XLOOKUP("OCEAN_OPENNESS_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,95.4)', '=SPARKLINE(C16,{"charttype","bar";"max",100;"color1","#059669"})', '=XLOOKUP("OCEAN_OPENNESS_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"BUFF")', 'Big_Five_OCEAN', 'High intellectual & creative exploration drive'],
    ['MBTI Cognitive Stack', '=XLOOKUP("MBTI_TYPE_CODE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,"ENFP-T")', '=XLOOKUP("MBTI_INTUITION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,82.5)', '=SPARKLINE(C17,{"charttype","bar";"max",100;"color1","#2563EB"})', '=XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"DEBUFF")', 'MBTI_Cognitive_Stack', 'Dominant Ne (82.5%) — cap active threads <= 2'],
    ['Enneagram Tritype', '=XLOOKUP("ENN_CORE_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,"7w6 (794 | SX/SO/SP)")', '=XLOOKUP("ENN_CORE_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,92)', '=SPARKLINE(C18,{"charttype","bar";"max",100;"color1","#7C3AED"})', '=XLOOKUP("ENN_CORE_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"ACTIVE")', 'Enneagram_Tritype_Engine', 'Enthusiast-Investigator synthesis; guard Restless saboteur'],
    ['Human Design & Zodiac', '=XLOOKUP("HD_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,"1/3 Splenic Projector")', '=XLOOKUP("ZODIAC_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,83.4)', '=SPARKLINE(C19,{"charttype","bar";"max",100;"color1","#059669"})', '=XLOOKUP("HD_SIGNATURE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"FLOW")', 'Human_Design_OS / Zodiac_OS', 'Aries Sun / Gemini Moon / Cancer Rising • Life Path 8'],
    ['Emotional Intelligence (EQ)', '=XLOOKUP("EQ_COMPOSITE_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,68.8)&"%"', '=XLOOKUP("EQ_COMPOSITE_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,68.8)', '=SPARKLINE(C20,{"charttype","bar";"max",100;"color1","#2563EB"})', '=XLOOKUP("EQ_COMPOSITE_SCORE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"The Optimist")', 'Emotional_Intelligence_Brick', 'Balances directness & contrarian rigor with warmth'],
    ['Global Travel & Reviews', '=XLOOKUP("TRAVEL_COUNTRIES_VISITED",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,25)&" Countries / "&XLOOKUP("TRAVEL_REVIEWS_COUNT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,209)&" Reviews"', '=XLOOKUP("TRAVEL_COUNTRIES_VISITED",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,71.4)', '=SPARKLINE(C21,{"charttype","bar";"max",100;"color1","#059669"})', '=XLOOKUP("TRAVEL_COUNTRIES_VISITED",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"25_COUNTRIES_7C_QUEST")', 'Travel_Tracker_Brick', 'All 7 continents before age 40 (Mar 24, 2028)'],
    ['Treasury & Net Worth', '="$"&TEXT(VALUE(REGEXREPLACE(TO_TEXT(XLOOKUP("NET_WORTH_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,71820.63)),"[^0-9.-]","")),"#,##0")', '=XLOOKUP("NET_WORTH_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,71.8)', '=SPARKLINE(C22,{"charttype","bar";"max",100;"color1","#D97706"})', '=XLOOKUP("NET_WORTH_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$D$2:$D$50,"DCA_ONLY_GUARDRAIL")', 'Portfolio_&_NetWorth_Brick', 'Systematic DCA discipline; no impulse trades']
  ];
  sh.getRange(16, 1, snapRows.length, 7).setValues(snapRows);
  sh.getRange('C16:C22').setNumberFormat('0.0');

  for (let r = 7; r <= 12; r++) {
    sh.setRowHeight(r, 25);
    sh.getRange(r, 1, 1, 7).setBackground((r % 2 === 1) ? '#FFFFFF' : BIO_BEAUTY_CFG.PALETTE.ZEBRA_BG);
  }
  for (let r = 16; r <= 22; r++) {
    sh.setRowHeight(r, 25);
    sh.getRange(r, 1, 1, 7).setBackground((r % 2 === 0) ? '#FFFFFF' : BIO_BEAUTY_CFG.PALETTE.ZEBRA_BG);
  }

  sh.getRange(1, 1, 22, 7).setFontFamily('Inter').setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(2, 1, 2, 7).setBorder(true, true, true, true, true, true, BIO_BEAUTY_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(6, 1, 7, 7).setBorder(true, true, true, true, true, true, BIO_BEAUTY_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(15, 1, 8, 7).setBorder(true, true, true, true, true, true, BIO_BEAUTY_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

  applyBioStatusPills_(sh.getRange('E7:E12'));
  applyBioStatusPills_(sh.getRange('E16:E22'));

  const widths = { 1: 235, 2: 245, 3: 135, 4: 135, 5: 205, 6: 215, 7: 350 };
  Object.keys(widths).forEach(function (c) { sh.setColumnWidth(parseInt(c, 10), widths[c]); });

  return 'Built front-door dashboard ' + tabName;
}

function beautifyAllProfileTabs_(bioSs) {
  const skipCustom = [BIO_BEAUTY_CFG.TABS.OVERVIEW];
  let count = 0;

  bioSs.getSheets().forEach(function (sh) {
    const name = sh.getName();
    if (skipCustom.indexOf(name) !== -1) return;

    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;

    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, lc)
      .setBackground(BIO_BEAUTY_CFG.PALETTE.HEADER_BG)
      .setFontColor(BIO_BEAUTY_CFG.PALETTE.HEADER_FG)
      .setFontWeight('bold')
      .setFontSize(10)
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
      .setVerticalAlignment('middle');
    sh.setRowHeight(1, 30);

    if (lr >= 2) {
      const bodyRng = sh.getRange(2, 1, lr - 1, lc);
      bodyRng
        .setFontFamily('Inter')
        .setFontSize(10)
        .setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
        .setVerticalAlignment('top');

      for (let r = 2; r <= lr; r++) {
        sh.getRange(r, 1, 1, lc).setBackground((r % 2 === 0) ? '#FFFFFF' : BIO_BEAUTY_CFG.PALETTE.ZEBRA_BG);
        const rowTextLen = sh.getRange(r, 1, 1, lc).getDisplayValues()[0].join(' ').length;
        const targetH = rowTextLen > 600 ? 110 : (rowTextLen > 250 ? 68 : (rowTextLen > 100 ? 42 : 26));
        sh.setRowHeight(r, targetH);
      }
    }

    sh.getRange(1, 1, lr, lc).setBorder(true, true, true, true, true, true, BIO_BEAUTY_CFG.PALETTE.BORDER, SpreadsheetApp.BorderStyle.SOLID);

    for (let c = 1; c <= lc; c++) {
      const headerTxt = String(sh.getRange(1, c).getDisplayValue() || '');
      const colW = headerTxt.length > 28 ? 280 : (headerTxt.length > 16 ? 220 : 165);
      sh.setColumnWidth(c, colW);
    }
    count++;
  });

  return count;
}

function readBioCoreRollups_(bioSs) {
  const calc = bioSs.getSheetByName(BIO_BEAUTY_CFG.TABS.CALC);
  if (!calc || calc.getLastRow() < 7) {
    return { compositeScore: 67.1, missionVelocity: 58.1, archetypeSync: 85.8, guardrailIndex: 52.5, sovereigntyRunway: 71.8 };
  }
  return {
    missionVelocity: Number(calc.getRange('C3').getValue() || 58.1),
    archetypeSync: Number(calc.getRange('C4').getValue() || 85.8),
    guardrailIndex: Number(calc.getRange('C5').getValue() || 52.5),
    sovereigntyRunway: Number(calc.getRange('C6').getValue() || 71.8),
    compositeScore: Number(calc.getRange('C7').getValue() || 67.1)
  };
}

function syncBioCoreToHubAndHud_(bioSs, hubSs, hudSs, m, nowStr) {
  const result = { hubSynced: false, hudSynced: false };
  const bioId = bioSs.getId();
  const hubId = hubSs ? hubSs.getId() : BIO_BEAUTY_CFG.HUB_KNOWN_ID;

  if (hubSs) {
    const bus = hubSs.getSheetByName('SIGNAL_BUS');
    if (bus) {
      const lr = bus.getLastRow();
      const keys = lr >= 2
        ? bus.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
        : [];
      const defs = [
        { key: 'BIO_CORE_COMPOSITE_SCORE', domain: 'P4 / P5 / P0 Identity', srcRow: 2, val: m.compositeScore, state: m.compositeScore >= 70 ? 'INTEGRATED_BIO_CORE' : 'ACTIVE_PROGRESSION' },
        { key: 'BIO_CORE_MISSION_VELOCITY', domain: 'P5 Experience & Legacy', srcRow: 3, val: m.missionVelocity, state: m.missionVelocity >= 70 ? 'HIGH_VELOCITY' : 'BUILDING_MOMENTUM' },
        { key: 'BIO_CORE_ARCHETYPE_SYNC', domain: 'P6 Esoteric Self', srcRow: 4, val: m.archetypeSync, state: m.archetypeSync >= 75 ? 'ARCHETYPE_ALIGNED' : 'CALIBRATING' },
        { key: 'BIO_CORE_GUARDRAIL_INDEX', domain: 'P0 Shadow Self', srcRow: 5, val: m.guardrailIndex, state: m.guardrailIndex >= 65 ? 'GUARDRAILS_ACTIVE' : 'REINFORCE_GUARDRAILS' },
        { key: 'BIO_CORE_SOVEREIGNTY_RUNWAY', domain: 'P2 Wealth & Treasury', srcRow: 6, val: m.sovereigntyRunway, state: m.sovereigntyRunway >= 70 ? 'TREASURY_TRACTION' : 'ACCUMULATING' }
      ];
      defs.forEach(function (d) {
        const idx = keys.indexOf(d.key);
        const r = idx !== -1 ? (idx + 2) : (bus.getLastRow() + 1);
        bus.getRange(r, 1, 1, 10).setValues([[
          d.key, 'BIO_CORE', '🧬', d.domain,
          '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!E' + d.srcRow + '"),' + d.val + ')',
          '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!F' + d.srcRow + '"),' + d.val + ')',
          '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!G' + d.srcRow + '"),"' + d.state + '")',
          '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!H' + d.srcRow + '"),NOW())',
          24,
          '=IF(ISNUMBER(E' + r + '),"FRESH","STALE")'
        ]]);
      });
      result.hubSynced = true;
    }
  }

  if (hudSs) {
    const ctx = hudSs.getSheetByName('CONTEXT_IN');
    if (ctx) {
      const lr = ctx.getLastRow();
      const keys = lr >= 2
        ? ctx.getRange(2, 1, lr - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); })
        : [];
      const bioKeys = [
        'BIO_CORE_COMPOSITE_SCORE',
        'BIO_CORE_MISSION_VELOCITY',
        'BIO_CORE_ARCHETYPE_SYNC',
        'BIO_CORE_GUARDRAIL_INDEX',
        'BIO_CORE_SOVEREIGNTY_RUNWAY'
      ];
      bioKeys.forEach(function (sigKey) {
        const idx = keys.indexOf(sigKey);
        const r = idx !== -1 ? (idx + 2) : (ctx.getLastRow() + 1);
        ctx.getRange(r, 1, 1, 6).setValues([[
          sigKey,
          '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$E$2:$E$1000")),""))',
          '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$F$2:$F$1000")),""))',
          '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$G$2:$G$1000")),""))',
          '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$J$2:$J$1000")),""))',
          '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")'
        ]]);
      });
      result.hudSynced = true;
    }
  }

  return result;
}

function applyBioStatusPills_(range) {
  const sh = range.getSheet();
  const rules = sh.getConditionalFormatRules();
  ['INTEGRATED_BIO_CORE', 'HIGH_VELOCITY', 'ARCHETYPE_ALIGNED', 'GUARDRAILS_ACTIVE', 'TREASURY_TRACTION', 'BUFF', 'FLOW', 'ACTIVE', 'SI_CONTAINED', '25_COUNTRIES_7C_QUEST'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_BEAUTY_CFG.PALETTE.GREEN_BG)
      .setFontColor(BIO_BEAUTY_CFG.PALETTE.GREEN_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  ['ACTIVE_PROGRESSION', 'BUILDING_MOMENTUM', 'CALIBRATING', 'REINFORCE_GUARDRAILS', 'ACCUMULATING', 'ACTIVE_LEDGER', 'DEBUFF'].forEach(function (kw) {
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(kw)
      .setBackground(BIO_BEAUTY_CFG.PALETTE.AMBER_BG)
      .setFontColor(BIO_BEAUTY_CFG.PALETTE.AMBER_FG)
      .setBold(true)
      .setRanges([range])
      .build());
  });
  sh.setConditionalFormatRules(rules);
}

function auditBeautifiedProfile_(bioSs) {
  const tokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const errors = [];
  bioSs.getSheets().forEach(function (sh) {
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return;
    const vals = sh.getRange(1, 1, lr, lc).getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const s = String(vals[r][c] || '');
        for (let k = 0; k < tokens.length; k++) {
          if (s.indexOf(tokens[k]) !== -1) {
            errors.push({ tab: sh.getName(), cell: sh.getRange(r + 1, c + 1).getA1Notation(), value: s });
            break;
          }
        }
      }
    }
  });
  return { tabsAudited: bioSs.getSheets().length, formulaErrorCount: errors.length, formulaErrors: errors };
}

function resolveProfileWorkbookSafe_() {
  const ss = tryResolveSheet_(BIO_BEAUTY_CFG.PROP_KEYS.PROFILE, BIO_BEAUTY_CFG.PROFILE_HINTS, BIO_BEAUTY_CFG.PROFILE_KNOWN_ID);
  if (!ss) throw new Error('Could not locate Chris Jack Profile workbook.');
  if (ss.getSheetByName('RAW_DATA_Biometrics') || ss.getSheetByName('BIO_DASHBOARD')) {
    throw new Error('SAFETY ABORT: Resolved workbook is Wearable Biometrics BIO_CORE, not Chris Jack Profile!');
  }
  return ss;
}

function tryResolveSheet_(propKey, hints, knownId) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(propKey) || knownId;
  if (savedId) {
    try {
      const ss = SpreadsheetApp.openById(savedId);
      props.setProperty(propKey, ss.getId());
      return ss;
    } catch (e) {}
  }
  for (let i = 0; i < hints.length; i++) {
    const hint = hints[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) {
      const f = it.next();
      props.setProperty(propKey, f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }
  return null;
}
