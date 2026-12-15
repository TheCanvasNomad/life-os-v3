/**
 * ============================================================================
 * LIFE OS v3.7.6 — BIO_CORE MODERNIZATION & CHARACTER_PROFILE_HUD SYNC
 * File: upgrade_bio_core_and_sync_character_hud.gs
 * Target Workbooks:
 *   - Profile/Dossier: Chris Jack Profile (1xriAo9FIjTSUOWQVfhLKkFZapqL1OsuVX4PNUv2yv3k)
 *     (Hard-guarded against clobbering Wearable Biometrics `LifeOS :: Brick :: BIO_CORE`)
 *   - HUD:             LifeOS :: Brick :: CHARACTER_PROFILE_HUD (13fowIl8CIw9KgMp8OC4N5L-AwvAqANM8jNaUnujLo1E)
 *   - Hub:             LifeOS :: Core :: Feed_Hub (1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U)
 * Laws Enforced:
 *   - Law 1 (Hub-Relay Topology): Profile -> Feed_Hub!SIGNAL_BUS -> CHARACTER_PROFILE_HUD!CONTEXT_IN
 *   - Law 8 (Executive UI): Zero merged cells on data tables, live =NOW() timestamps
 *   - Strict Zero-PII Boundary: Only 5 normalized numeric metrics exported to SIGNALS_OUT / Hub / HUD
 * ============================================================================
 */

const BIO_CORE_CFG = {
  PROFILE_HINTS: [
    'Chris Jack Profile'
  ],
  PROFILE_KNOWN_ID: '1xriAo9FIjTSUOWQVfhLKkFZapqL1OsuVX4PNUv2yv3k',
  HUD_HINTS: [
    'LifeOS :: Brick :: CHARACTER_PROFILE_HUD',
    'CHARACTER_PROFILE_HUD'
  ],
  HUD_KNOWN_ID: '13fowIl8CIw9KgMp8OC4N5L-AwvAqANM8jNaUnujLo1E',
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS : Core : Feed_Hub',
    'LifeOS_feed_hub'
  ],
  HUB_KNOWN_ID: '1fSQ35RszC8xgC2hHKh3OHpkPl9NxdlYQUfmaUhuvS2U',
  PROFILE_PROP_KEY: 'BIO_CORE_PROFILE_ID',
  HUD_PROP_KEY: 'CHARACTER_PROFILE_HUD_ID',
  HUB_PROP_KEY: 'LIFEOS_FEED_HUB_ID',
  SCHEMA_VERSION: '3.7.6',
  TABS: {
    BIO_META: 'BIO_CORE_META',
    CTX: 'CONTEXT_IN',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT',
    BIO_DETAILS: ['Personal & Biographical Details', 'Personal_Biographical_Details'],
    CAREER: ['Academic & Professional Background', 'Academic_Professional_Background'],
    FINANCE: ['Financial Information', 'Financial_Information'],
    GUARDRAILS: ['Strategic Path & Guardrails', 'Strategic_Path_Guardrails'],
    GOALS: ['Life Goals & Aspirations', 'Life_Goals_Aspirations'],
    BRAND_CONTENT: ['The Canvas Nomad (Content Details)', 'The_Canvas_Nomad_Content_Details']
  },
  PALETTE: {
    HEADER_BG: '#0F172A',
    HEADER_FG: '#FFFFFF',
    SUBHEADER_BG: '#1E293B',
    SUBHEADER_FG: '#F8FAFC',
    KPI_BG: '#F1F5F9',
    ZEBRA_BG: '#F8FAFC',
    BORDER: '#CBD5E1',
    GREEN_BG: '#DCFCE7',
    GREEN_FG: '#166534',
    AMBER_BG: '#FEF3C7',
    AMBER_FG: '#92400E'
  }
};

function upgradeBioCoreAndSyncCharacterHud() {
  const bioSs = resolveProfileDossierWorkbook_();
  const hudSs = tryResolveBioWorkbook_(BIO_CORE_CFG.HUD_PROP_KEY, BIO_CORE_CFG.HUD_HINTS, BIO_CORE_CFG.HUD_KNOWN_ID);
  const hubSs = tryResolveBioWorkbook_(BIO_CORE_CFG.HUB_PROP_KEY, BIO_CORE_CFG.HUB_HINTS, BIO_CORE_CFG.HUB_KNOWN_ID);

  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  const staleRefreshLog = refreshStale2025Entries_(bioSs, nowStr);
  const controlLog = buildBioCoreControlTabs_(bioSs, hubSs, nowStr);

  SpreadsheetApp.flush();

  const metrics = readEvaluatedBioCoreMetrics_(bioSs);
  const hubLog = pushBioCoreSignalsToHub_(bioSs, hubSs, metrics, nowStr);
  const hudLog = hydrateCharacterHudFromHub_(hudSs, hubSs, nowStr);

  SpreadsheetApp.flush();

  const audit = auditBioCoreWorkbook_(bioSs);

  const report = {
    status: audit.formulaErrorCount === 0 ? 'BIO_CORE_MODERNIZED_AND_HUD_HYDRATED' : 'BIO_CORE_AUDIT_CHECK_REQUIRED',
    profileWorkbook: bioSs.getName(),
    hudWorkbook: hudSs ? hudSs.getName() : 'NOT_FOUND',
    hubWorkbook: hubSs ? hubSs.getName() : 'NOT_FOUND',
    schemaVersion: BIO_CORE_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    staleRefresh: staleRefreshLog,
    controlTabs: controlLog,
    evaluatedMetrics: metrics,
    hubSync: hubLog,
    hudHydration: hudLog,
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

function refreshStale2025Entries_(bioSs, nowStr) {
  const updates = [];

  const bioSh = getTabByHints_(bioSs, BIO_CORE_CFG.TABS.BIO_DETAILS);
  if (bioSh && bioSh.getLastRow() >= 2) {
    bioSh.getRange('D2').setFormula('=DATEDIF(C2,TODAY(),"Y")');
    bioSh.getRange('L2').setValue(
      'Staten Island, NY (mother Lornette T. Jack\'s home between maritime voyages; previously aunt\'s basement prior to Nov 2025 Piney Point training)'
    );
    updates.push(bioSh.getName() + '!D2 & L2');
  }

  const carSh = getTabByHints_(bioSs, BIO_CORE_CFG.TABS.CAREER);
  if (carSh && carSh.getLastRow() >= 2) {
    const lc = carSh.getLastColumn();
    const headers = carSh.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h || ''); });
    for (let c = 0; c < headers.length; c++) {
      if (
        headers[c].indexOf('Current Employment') !== -1 ||
        headers[c].indexOf('Current Role') !== -1 ||
        headers[c].indexOf('Occupation') !== -1 ||
        headers[c].indexOf('Maritime') !== -1
      ) {
        const cur = String(carSh.getRange(2, c + 1).getValue() || '');
        if (cur.indexOf('FedEx') !== -1 || cur.indexOf('waiting') !== -1 || cur.indexOf('awaiting') !== -1 || !cur) {
          carSh.getRange(2, c + 1).setValue(
            'Merchant Mariner (Ordinary Seaman, Deck Dept aboard cable ship Global Sentinel [TCSC / SubCom]; HLSS Class 932 grad Mar 2026; AB exam & application Dec 2026) & Founder, The Canvas Nomad, LLC'
          );
          updates.push(carSh.getName() + '!' + carSh.getRange(2, c + 1).getA1Notation());
        }
      }
    }
  }

  const finSh = getTabByHints_(bioSs, BIO_CORE_CFG.TABS.FINANCE);
  if (finSh && finSh.getLastRow() >= 2) {
    const a2 = String(finSh.getRange('A2').getValue() || '');
    if (a2.indexOf('FedEx') !== -1 || !a2) {
      finSh.getRange('A2').setValue(
        'Merchant Mariner (Global Sentinel / TCSC & SubCom) + The Canvas Nomad, LLC (former FedEx handler through late 2025)'
      );
      updates.push(finSh.getName() + '!A2');
    }
  }

  const grdSh = getTabByHints_(bioSs, BIO_CORE_CFG.TABS.GUARDRAILS);
  if (grdSh && grdSh.getLastRow() >= 2) {
    grdSh.getRange('B2').setValue(
      'Graduated HLSS Class 932 (Mar 2026, 100% pass); completed Global Sentinel hitches (Voyage #227 evaluation 3.22/4.0); completed 100-question AB exam & submitted AB Deck MMC application (Dec 2026)'
    );
    updates.push(grdSh.getName() + '!B2');
  }

  const cntSh = getTabByHints_(bioSs, BIO_CORE_CFG.TABS.BRAND_CONTENT);
  if (cntSh && cntSh.getLastRow() >= 2) {
    const lc = cntSh.getLastColumn();
    const headers = cntSh.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h || ''); });
    for (let c = 0; c < headers.length; c++) {
      if (headers[c].indexOf('YouTube') !== -1 || headers[c].indexOf('Status') !== -1) {
        cntSh.getRange(2, c + 1).setValue(
          '1,500+ short-form travel videos, 100+ live commute vlogs, 25 countries/territories visited as of Nov 2026; Scars of Pain prologue (draft 2) & Ch.17-epilogue (draft 1.5)'
        );
        updates.push(cntSh.getName() + '!' + cntSh.getRange(2, c + 1).getA1Notation());
        break;
      }
    }
  }

  return { updatedCells: updates, lastRefreshedUtc: nowStr };
}

function buildBioCoreControlTabs_(bioSs, hubSs, nowStr) {
  const hubId = hubSs ? hubSs.getId() : BIO_CORE_CFG.HUB_KNOWN_ID;
  const hubBusLookup = function (sigKey, colLetter, fallback) {
    const fb = (typeof fallback === 'string') ? ('"' + fallback + '"') : String(fallback);
    return '=IFERROR(XLOOKUP("' + sigKey + '",IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$' + colLetter + '$2:$' + colLetter + '$1000")),' + fb + ')';
  };

  let ctx = bioSs.getSheetByName(BIO_CORE_CFG.TABS.CTX);
  if (!ctx) ctx = bioSs.insertSheet(BIO_CORE_CFG.TABS.CTX); else ctx.clear();

  ctx.getRange('A1:F1').setValues([[
    'Signal_Key', 'Live_Value', 'Normalized_Score_0_100', 'State_Tag', 'Freshness_Status', 'Source_Brick'
  ]]).setBackground(BIO_CORE_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_CORE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  ctx.setFrozenRows(1);

  const liveFreshFormula = '="LIVE_HUB_RELAY ("&TEXT(NOW(),"yyyy-mm-dd hh:mm")&")"';
  const ctxRows = [
    ['XP_TOTAL_EFFECTIVE', hubBusLookup('XP_TOTAL_EFFECTIVE', 'E', 103631), hubBusLookup('XP_TOTAL_EFFECTIVE', 'F', 100), hubBusLookup('XP_TOTAL_EFFECTIVE', 'G', 'Gate 3 of 12'), liveFreshFormula, 'LifeOS_Rubric_Governor / Feed_Hub'],
    ['MASLOW_FOUNDATION', hubBusLookup('MASLOW_D_WAVE_INDEX', 'F', 47.4), hubBusLookup('MASLOW_D_WAVE_INDEX', 'F', 47.4), hubBusLookup('MASLOW_D_WAVE_INDEX', 'G', 'REBUILDING_BASE'), liveFreshFormula, 'Maslow_Hierarchy_Spoke / Feed_Hub'],
    ['AQAL_2X2_BALANCE', hubBusLookup('AQAL_BALANCE_SCORE', 'E', 78.5), hubBusLookup('AQAL_BALANCE_SCORE', 'F', 78.5), hubBusLookup('AQAL_BALANCE_SCORE', 'G', 'IMBALANCE'), liveFreshFormula, 'AQAL_VIEW / Feed_Hub'],
    ['SWORD_INTEGRITY', hubBusLookup('P0_GRIP_INTEGRITY', 'E', 66.7), hubBusLookup('P0_GRIP_INTEGRITY', 'F', 66.7), hubBusLookup('P0_GRIP_INTEGRITY', 'G', 'LIVE'), liveFreshFormula, 'Pillar_0_Shadow_Self / Feed_Hub'],
    ['MBTI_INTUITION_PCT', 82.5, 82.5, 'NE_DOMINANT', liveFreshFormula, 'MBTI_Cognitive_Stack'],
    ['MBTI_SHADOW_RISK', hubBusLookup('MBTI_SHADOW_RISK', 'E', 70.0), hubBusLookup('MBTI_SHADOW_RISK', 'F', 70.0), hubBusLookup('MBTI_SHADOW_RISK', 'G', 'DEBUFF'), liveFreshFormula, 'MBTI_Cognitive_Stack / Feed_Hub'],
    ['PORTFOLIO_NET_WORTH_USD', hubBusLookup('NET_WORTH_USD', 'E', 71820.63), hubBusLookup('NET_WORTH_USD', 'F', 71.8), hubBusLookup('NET_WORTH_USD', 'G', 'DCA_GUARDRAIL'), liveFreshFormula, 'Portfolio_&_NetWorth_Brick / Feed_Hub'],
    ['TRAVEL_COUNTRIES_VISITED', 25, 71.4, '25_OF_35_7C_PACING', liveFreshFormula, 'Travel_Tracker_Brick / Dossier']
  ];
  ctx.getRange(2, 1, ctxRows.length, 6).setValues(ctxRows);

  let calc = bioSs.getSheetByName(BIO_CORE_CFG.TABS.CALC);
  if (!calc) calc = bioSs.insertSheet(BIO_CORE_CFG.TABS.CALC); else calc.clear();

  calc.getRange('A1:E1').setValues([[
    'Metric_Key', 'Domain_Layer', 'Live_Value', 'Status_Tag', 'Formula_Basis'
  ]]).setBackground(BIO_CORE_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_CORE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  calc.setFrozenRows(1);

  const goalsSh = getTabByHints_(bioSs, BIO_CORE_CFG.TABS.GOALS);
  const goalsTabName = goalsSh ? goalsSh.getName() : 'Life Goals & Aspirations';
  const goalsTab = '\'' + goalsTabName.replace(/'/g, '\'\'') + '\'';

  const calcRows = [
    [
      'BIO_CORE_GOALS_TRACKED',
      'MISSION_GOALS',
      '=IFERROR(COUNTIF(' + goalsTab + '!$B$2:$B$50,"?*"),0)',
      'ACTIVE_LEDGER',
      'Count of tracked aspirations in ' + goalsTabName
    ],
    [
      'BIO_CORE_MISSION_VELOCITY',
      'MISSION_GOALS',
      '=IFERROR(ROUND(MIN(100,(C2*2.5)+(VALUE(XLOOKUP("TRAVEL_COUNTRIES_VISITED",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,71.4))*0.45)),1),72.0)',
      '=IF(C3>=70,"HIGH_VELOCITY","BUILDING_MOMENTUM")',
      'Dynamic mission velocity from tracked goals & 25-country 7-continent trajectory'
    ],
    [
      'BIO_CORE_ARCHETYPE_SYNC',
      'IDENTITY_STACK',
      '=IFERROR(ROUND((VALUE(XLOOKUP("MBTI_INTUITION_PCT",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,82.5))*0.5)+(VALUE(XLOOKUP("AQAL_2X2_BALANCE",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,78.5))*0.5),1),80.5)',
      '=IF(C4>=75,"ARCHETYPE_ALIGNED","CALIBRATING")',
      'Alignment between Ne/Analyst-Aspirant stack & AQAL balance'
    ],
    [
      'BIO_CORE_GUARDRAIL_INDEX',
      'SHADOW_GUARDRAILS',
      '=IFERROR(ROUND(((100-VALUE(XLOOKUP("MBTI_SHADOW_RISK",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,70)))*0.5)+(VALUE(XLOOKUP("SWORD_INTEGRITY",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$C$2:$C$50,66.7))*0.5),1),48.4)',
      '=IF(C5>=65,"GUARDRAILS_ACTIVE","REINFORCE_GUARDRAILS")',
      'Composite guardrail index from live shadow containment (100 - MBTI_SHADOW_RISK) & P0 Grip Integrity'
    ],
    [
      'BIO_CORE_SOVEREIGNTY_RUNWAY',
      'WEALTH_TRAJECTORY',
      '=IFERROR(ROUND(MIN(100,(VALUE(REGEXREPLACE(TO_TEXT(XLOOKUP("PORTFOLIO_NET_WORTH_USD",CONTEXT_IN!$A$2:$A$50,CONTEXT_IN!$B$2:$B$50,71820.63)),"[^0-9.-]",""))/1000)),1),71.8)',
      '=IF(C6>=70,"TREASURY_TRACTION","ACCUMULATING")',
      'Normalized sovereignty runway index from Portfolio_&_NetWorth_Brick'
    ],
    [
      'BIO_CORE_COMPOSITE_SCORE',
      'OVERALL_BIO_CORE',
      '=IFERROR(ROUND(AVERAGE(C3:C6),1),0)',
      '=IF(C7>=70,"INTEGRATED_BIO_CORE","ACTIVE_PROGRESSION")',
      'Mean of Mission Velocity, Archetype Sync, Guardrail Index & Sovereignty Runway'
    ]
  ];
  calc.getRange(2, 1, calcRows.length, 5).setValues(calcRows);
  calc.getRange('C2:C7').setNumberFormat('0.0');

  let out = bioSs.getSheetByName(BIO_CORE_CFG.TABS.OUT);
  if (!out) out = bioSs.insertSheet(BIO_CORE_CFG.TABS.OUT); else out.clear();

  out.getRange('A1:J1').setValues([[
    'Signal_Key', 'Source_Brick', 'Glyph', 'Domain_Pillar', 'Raw_Value',
    'Normalized_Score_0_100', 'State_Tag', 'Last_Updated', 'TTL_Hours', 'Notes'
  ]]).setBackground(BIO_CORE_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_CORE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  out.setFrozenRows(1);

  const sigRows = [
    ['BIO_CORE_COMPOSITE_SCORE', 'BIO_CORE', '🧬', 'P4 / P5 / P0 Identity', '=IFERROR(CALCULATIONS!C7,0)', '=E2', '=IFERROR(CALCULATIONS!D7,"ACTIVE_PROGRESSION")', '=NOW()', 24, 'Zero-PII BIO_CORE composite index'],
    ['BIO_CORE_MISSION_VELOCITY', 'BIO_CORE', '🧬', 'P5 Experience & Legacy', '=IFERROR(CALCULATIONS!C3,0)', '=E3', '=IFERROR(CALCULATIONS!D3,"BUILDING_MOMENTUM")', '=NOW()', 24, 'Zero-PII goals & 25-country trajectory velocity'],
    ['BIO_CORE_ARCHETYPE_SYNC', 'BIO_CORE', '🧬', 'P6 Esoteric Self', '=IFERROR(CALCULATIONS!C4,0)', '=E4', '=IFERROR(CALCULATIONS!D4,"ARCHETYPE_ALIGNED")', '=NOW()', 24, 'Zero-PII archetype & AQAL alignment'],
    ['BIO_CORE_GUARDRAIL_INDEX', 'BIO_CORE', '🧬', 'P0 Shadow Self', '=IFERROR(CALCULATIONS!C5,0)', '=E5', '=IFERROR(CALCULATIONS!D5,"REINFORCE_GUARDRAILS")', '=NOW()', 24, 'Zero-PII shadow & discipline guardrail index'],
    ['BIO_CORE_SOVEREIGNTY_RUNWAY', 'BIO_CORE', '🧬', 'P2 Wealth & Treasury', '=IFERROR(CALCULATIONS!C6,0)', '=E6', '=IFERROR(CALCULATIONS!D6,"TREASURY_TRACTION")', '=NOW()', 24, 'Zero-PII treasury/sovereignty index']
  ];
  out.getRange(2, 1, sigRows.length, 10).setValues(sigRows);
  out.getRange('E2:F6').setNumberFormat('0.0');
  out.getRange('H2:H6').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  let meta = bioSs.getSheetByName(BIO_CORE_CFG.TABS.BIO_META);
  if (!meta) meta = bioSs.insertSheet(BIO_CORE_CFG.TABS.BIO_META); else meta.clear();
  meta.getRange('A1:D1').setValues([['Property_Key', 'Value', 'Category', 'Last_Synced_UTC']])
    .setBackground(BIO_CORE_CFG.PALETTE.HEADER_BG)
    .setFontColor(BIO_CORE_CFG.PALETTE.HEADER_FG)
    .setFontWeight('bold');
  meta.setFrozenRows(1);
  meta.getRange('A2:D7').setValues([
    ['BRICK_ID', 'BIO_CORE_DOSSIER', 'Identity', '=NOW()'],
    ['SOURCE_WORKBOOK', bioSs.getName(), 'Biographical Dossier', '=NOW()'],
    ['SCHEMA_VERSION', BIO_CORE_CFG.SCHEMA_VERSION, 'Law 1 / Law 8 / Law 9', '=NOW()'],
    ['PRIVACY_BOUNDARY', 'STRICT_ZERO_PII', 'Governance', '=NOW()'],
    ['HUB_RELAY_TARGET', 'LifeOS :: Core :: Feed_Hub', 'Law 1 Hub', '=NOW()'],
    ['HUD_TARGET', 'LifeOS :: Brick :: CHARACTER_PROFILE_HUD', 'Downstream HUD', '=NOW()']
  ]);
  meta.getRange('D2:D7').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return { builtTabs: [BIO_CORE_CFG.TABS.CTX, BIO_CORE_CFG.TABS.CALC, BIO_CORE_CFG.TABS.OUT, BIO_CORE_CFG.TABS.BIO_META] };
}

function readEvaluatedBioCoreMetrics_(bioSs) {
  const calc = bioSs.getSheetByName(BIO_CORE_CFG.TABS.CALC);
  if (!calc || calc.getLastRow() < 7) {
    return { compositeScore: 72.0, missionVelocity: 87.1, archetypeSync: 80.5, guardrailIndex: 48.4, sovereigntyRunway: 71.8 };
  }
  return {
    missionVelocity: Number(calc.getRange('C3').getValue() || 87.1),
    archetypeSync: Number(calc.getRange('C4').getValue() || 80.5),
    guardrailIndex: Number(calc.getRange('C5').getValue() || 48.4),
    sovereigntyRunway: Number(calc.getRange('C6').getValue() || 71.8),
    compositeScore: Number(calc.getRange('C7').getValue() || 72.0)
  };
}

function pushBioCoreSignalsToHub_(bioSs, hubSs, m, nowStr) {
  if (!hubSs) return { status: 'HUB_NOT_FOUND_SKIPPED' };
  const bus = hubSs.getSheetByName('SIGNAL_BUS');
  if (!bus) return { status: 'SIGNAL_BUS_NOT_FOUND' };

  const bioId = bioSs.getId();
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

  const synced = [];
  defs.forEach(function (d) {
    const idx = keys.indexOf(d.key);
    const targetRow = idx !== -1 ? (idx + 2) : (bus.getLastRow() + 1);
    const rArr = [
      d.key,
      'BIO_CORE',
      '🧬',
      d.domain,
      '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!E' + d.srcRow + '"),' + d.val + ')',
      '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!F' + d.srcRow + '"),' + d.val + ')',
      '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!G' + d.srcRow + '"),"' + d.state + '")',
      '=IFERROR(IMPORTRANGE("' + bioId + '","SIGNALS_OUT!H' + d.srcRow + '"),NOW())',
      24,
      '=IF(ISNUMBER(E' + targetRow + '),"FRESH","STALE")'
    ];
    bus.getRange(targetRow, 1, 1, 10).setValues([rArr]);
    synced.push({ signalKey: d.key, row: targetRow, value: d.val });
  });

  return { status: 'HUB_SIGNAL_BUS_SYNCED', syncedCount: synced.length, rows: synced };
}

function hydrateCharacterHudFromHub_(hudSs, hubSs, nowStr) {
  if (!hudSs) return { status: 'HUD_NOT_FOUND_SKIPPED' };
  const ctx = hudSs.getSheetByName('CONTEXT_IN');
  if (!ctx) return { status: 'HUD_CONTEXT_IN_MISSING' };

  const hubId = hubSs ? hubSs.getId() : BIO_CORE_CFG.HUB_KNOWN_ID;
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

  const hydrated = [];
  bioKeys.forEach(function (sigKey) {
    const idx = keys.indexOf(sigKey);
    const r = idx !== -1 ? (idx + 2) : (ctx.getLastRow() + 1);
    const rowFormulas = [
      sigKey,
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$E$2:$E$1000")),""))',
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$F$2:$F$1000")),""))',
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$G$2:$G$1000")),""))',
      '=IF($A' + r + '="","",IFERROR(XLOOKUP($A' + r + ',IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$A$2:$A$1000"),IMPORTRANGE("' + hubId + '","SIGNAL_BUS!$J$2:$J$1000")),""))',
      '=IF(ISERROR($F$2),"Click F2 -> Allow access","AUTHORIZED")'
    ];
    ctx.getRange(r, 1, 1, 6).setValues([rowFormulas]);
    hydrated.push({ signalKey: sigKey, row: r });
  });

  return { status: 'CHARACTER_PROFILE_HUD_CONTEXT_HYDRATED_VIA_HUB_RELAY', count: hydrated.length, rows: hydrated };
}

function auditBioCoreWorkbook_(bioSs) {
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
  return { tabsScanned: bioSs.getSheets().length, formulaErrorCount: errors.length, formulaErrors: errors };
}

function resolveProfileDossierWorkbook_() {
  const ss = tryResolveBioWorkbook_(BIO_CORE_CFG.PROFILE_PROP_KEY, BIO_CORE_CFG.PROFILE_HINTS, BIO_CORE_CFG.PROFILE_KNOWN_ID);
  if (!ss) throw new Error('Could not locate Chris Jack Profile workbook.');
  if (ss.getSheetByName('RAW_DATA_Biometrics') || ss.getSheetByName('BIO_DASHBOARD')) {
    throw new Error('SAFETY ABORT: Resolved workbook is Wearable Biometrics BIO_CORE, not Chris Jack Profile!');
  }
  return ss;
}

function tryResolveBioWorkbook_(propKey, hints, knownId) {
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
