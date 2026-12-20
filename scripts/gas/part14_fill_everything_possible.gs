/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 14: NON-DESTRUCTIVE CROSS-COLUMN BACKFILL ENGINE
 * File: scripts/gas/part14_fill_everything_possible.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Backfills EVERY blank non-formula cell on `02_Master_Chart` that can be
 * legally derived from:
 *   1. Existing columns on the same row (cross-column backfill)
 *   2. Normalized tag overlap across other rows (`linked_topic_ids` &
 *      `cross_links_log`)
 *   3. Exact 8-field `||` baseline source entries for `sources_feed`
 *   4. Missing formulas on any of the 21 calculated columns (never overwrites
 *      existing formulas!)
 *
 * Hardening vs. raw draft:
 *   - NEVER calls `rngAll.setValues(vals)` (which would flatten live formulas
 *     into static values); writes ONLY individual blank non-formula cells.
 *   - Formats fallback `sources_feed` rows with the exact 8-field `||`
 *     contract (`SRC-XXXX||Title||Notebook||URL||Tier||Stance||Date||Excerpt`)
 *     so `04_Sources_Evidence`'s O(N) unpacker stays 100% zero-error.
 */

function part14_FillEverythingPossible() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const lastCol = Math.max(master.getLastColumn(), 1);
  const mHeaders = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const aHeaders = audit
    ? audit.getRange(1, 1, 1, Math.max(audit.getLastColumn(), 1)).getValues()[0].map(h => String(h || '').trim())
    : [];

  const lastRow = Math.max(master.getLastRow(), 2);
  const numRows = lastRow - 1;
  const rngAll = master.getRange(2, 1, numRows, mHeaders.length);
  const vals = rngAll.getValues();
  const forms = rngAll.getFormulas();

  const colIdx = (headers, name) => headers.indexOf(name);
  const colLet = (headers, name) => {
    const i = headers.indexOf(name);
    return i === -1 ? null : numToCol_(i + 1);
  };

  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/New_York', 'yyyy-MM-dd');
  const getV = (r, name) => {
    const i = colIdx(mHeaders, name);
    return i === -1 ? '' : String(vals[r][i] || '').trim();
  };
  const isBlankCell = (r, name) => {
    const i = colIdx(mHeaders, name);
    if (i === -1) return false;
    return String(vals[r][i] || '').trim() === '' && String(forms[r][i] || '').trim() === '';
  };

  // Track targeted writes so existing formulas are NEVER overwritten
  const textWrites = []; // { row (1-based), col (1-based), val }
  const setIfBlank = (r, name, value) => {
    const i = colIdx(mHeaders, name);
    if (i === -1 || value === '' || value === null || value === undefined) return 0;
    if (isBlankCell(r, name)) {
      vals[r][i] = value;
      textWrites.push({ row: r + 2, col: i + 1, val: value });
      return 1;
    }
    return 0;
  };

  // Determine next SRC-XXXX sequence number from existing sources_feed cells
  let maxSrcNum = 0;
  const srcFeedIdx = colIdx(mHeaders, 'sources_feed');
  if (srcFeedIdx !== -1) {
    vals.forEach(row => {
      const matches = String(row[srcFeedIdx] || '').match(/SRC-(\d+)/g) || [];
      matches.forEach(m => {
        const n = parseInt(m.replace('SRC-', ''), 10);
        if (n > maxSrcNum) maxSrcNum = n;
      });
    });
  }

  // Pre-index normalized tags per topic for automatic cross-linking
  const tagMap = [];
  for (let r = 0; r < numRows; r++) {
    const tid = getV(r, 'topic_id');
    const tname = getV(r, 'term_or_topic');
    const tags = getV(r, 'master_tags')
      .toLowerCase()
      .split(/[;,]/)
      .map(s => s.trim().replace(/_/g, '-'))
      .filter(Boolean);
    tagMap.push({ r: r, tid: tid, tname: tname, tags: tags });
  }

  let filledText = 0;

  // PASS 1: Cross-column non-destructive text/metadata backfill
  for (let r = 0; r < numRows; r++) {
    const tid = getV(r, 'topic_id');
    const tname = getV(r, 'term_or_topic');
    if (!tid || !tname) continue;

    filledText += setIfBlank(r, 'record_type', 'Theory');
    filledText += setIfBlank(r, 'temporal_status', 'Active / Ongoing');
    filledText += setIfBlank(r, 'last_verified_date', today);
    filledText += setIfBlank(r, 'arena_layer', 'Hybrid');
    filledText += setIfBlank(r, 'adaptability_score', 3);

    const off = getV(r, 'official_narrative');
    const alt = getV(r, 'alternative_theory');
    if (off && alt) {
      filledText += setIfBlank(r, 'narrative_gap', 'Official: ' + off.slice(0, 140) + ' vs. Alt: ' + alt.slice(0, 140));
    }

    const coreFallback = [getV(r, 'one_line_def'), getV(r, 'key_mechanics'), getV(r, 'verified_precedent')]
      .filter(Boolean)
      .join(' | ');
    if (coreFallback.length >= 8) {
      filledText += setIfBlank(r, 'verified_core_facts', coreFallback);
    }

    const withheld = getV(r, 'classified_or_withheld');
    filledText += setIfBlank(r, 'fact_check_status', withheld ? 'Shielded / Redacted' : 'Unresolved');

    const blindSpots = getV(r, 'blind_spots_assumptions');
    if (blindSpots) filledText += setIfBlank(r, 'unverified_noise', blindSpots);

    const cap = getV(r, 'capital_trail');
    if (cap.length >= 8) filledText += setIfBlank(r, 'link_money_proof', cap);

    const leg = getV(r, 'legal_immunity_clause') || getV(r, 'scope_boundaries');
    if (leg.length >= 8) filledText += setIfBlank(r, 'link_legal_proof', leg);

    const ppl = getV(r, 'primary_actors') || getV(r, 'alleged_network');
    if (ppl.length >= 8) filledText += setIfBlank(r, 'link_people_proof', ppl);

    const tech = getV(r, 'OWN_G1_PROOF') || getV(r, 'SRC_G1_PROOF');
    if (tech.length >= 8) filledText += setIfBlank(r, 'link_tech_proof', tech);

    const myTags = tagMap[r].tags;
    if (myTags.length) {
      const overlaps = [];
      tagMap.forEach(other => {
        if (other.r === r || !other.tid || !other.tags.length) return;
        const shared = myTags.filter(t => other.tags.indexOf(t) !== -1);
        if (shared.length >= 2) overlaps.push({ tid: other.tid, shared: shared });
      });
      if (overlaps.length) {
        filledText += setIfBlank(r, 'linked_topic_ids', overlaps.map(o => o.tid).join(';'));
        filledText += setIfBlank(r, 'cross_links_log', overlaps.map(o => o.tid + ' (' + o.shared.join('/') + ')').join(' | '));
      }
    }

    // Exact 8-field `||` contract for 04_Sources_Evidence
    if (isBlankCell(r, 'sources_feed')) {
      const srcSum = getV(r, 'origin_of_claim') || getV(r, 'plain_summary') || getV(r, 'one_line_def') || getV(r, 'SRC_G1_PROOF');
      if (srcSum) {
        maxSrcNum++;
        const srcId = 'SRC-' + String(maxSrcNum).padStart(4, '0');
        const feedLine = [
          srcId,
          tname + ' — Baseline Entry',
          'Research_Matrix',
          'Baseline Entry',
          'Tier-3 Secondary',
          'Neutral',
          today,
          srcSum.slice(0, 180)
        ].join('||');
        filledText += setIfBlank(r, 'sources_feed', feedLine);
      }
    }
  }

  // Apply ONLY targeted blank-cell text writes (zero formula flattening)
  textWrites.forEach(w => master.getRange(w.row, w.col).setValue(w.val));

  // PASS 2: Fill ONLY genuinely blank formula cells across calculated columns
  let filledFormulas = 0;
  const setFormulaIfBlank = (r, name, formula) => {
    const i = colIdx(mHeaders, name);
    if (i === -1) return 0;
    if (String(vals[r][i] || '').trim() === '' && String(forms[r][i] || '').trim() === '') {
      master.getRange(r + 2, i + 1).setFormula(formula);
      forms[r][i] = formula;
      return 1;
    }
    return 0;
  };

  const idLet = colLet(mHeaders, 'topic_id') || 'A';
  const nameLet = colLet(mHeaders, 'term_or_topic') || 'B';
  const cM = colLet(mHeaders, 'actor_mass');
  const cE = colLet(mHeaders, 'resource_energy');
  const cC = colLet(mHeaders, 'coordination_cost');
  const cS = colLet(mHeaders, 'secrecy_factor');
  const cO = colLet(mHeaders, 'chomsky_ownership_filter');
  const cA = colLet(mHeaders, 'chomsky_ad_funding_filter');
  const cR = colLet(mHeaders, 'chomsky_sourcing_filter');
  const cF = colLet(mHeaders, 'chomsky_flak_filter');
  const cT = colLet(mHeaders, 'chomsky_threat_ideology_filter');
  const cGT = colLet(mHeaders, 'game_theory_score');
  const cCH = colLet(mHeaders, 'chomsky_score');
  const cTP = colLet(mHeaders, 'truth_probability_score');
  const cBL = colLet(mHeaders, 'belief_score_pct');
  const cEN = colLet(mHeaders, 'engine_score_pct');
  const cTG = colLet(mHeaders, 'master_tags');
  const cPC = colLet(mHeaders, 'pattern_centrality_score');
  const cMoney = colLet(mHeaders, 'link_money_proof');
  const cLegal = colLet(mHeaders, 'link_legal_proof');
  const cPeople = colLet(mHeaders, 'link_people_proof');
  const cTech = colLet(mHeaders, 'link_tech_proof');
  const cCnt = colLet(mHeaders, 'verified_links_count');
  const cAdapt = colLet(mHeaders, 'adaptability_score');
  const cPFeed = colLet(mHeaders, 'six_pillar_checks_feed');
  const cPActive = colLet(mHeaders, 'active_pillar_checks');
  const antiPh = '"^(CONFIRMED|VERIFIED|N/A|NA|NONE|UNRESOLVED|TRUE|FALSE|TBD|\\\\?)$"';

  const auditMap = audit ? [
    ['actor_mass', 'MASS_Score'],
    ['resource_energy', 'ENG_Score'],
    ['coordination_cost', 'CRD_Score'],
    ['secrecy_factor', 'SEC_Score'],
    ['chomsky_ownership_filter', 'OWN_Score'],
    ['chomsky_ad_funding_filter', 'AD_Score'],
    ['chomsky_sourcing_filter', 'SRC_Score'],
    ['chomsky_flak_filter', 'FLK_Score'],
    ['chomsky_threat_ideology_filter', 'THR_Score']
  ] : [];

  for (let i = 0; i < numRows; i++) {
    const r = i + 2;
    if (!getV(i, 'topic_id')) continue;

    auditMap.forEach(([mName, aName]) => {
      const aLet = colLet(aHeaders, aName);
      if (!aLet) return;
      filledFormulas += setFormulaIfBlank(i, mName,
        '=IF(TRIM($' + idLet + r + '&"")="","",IFERROR(INDEX(\'17_Filter_Rubric_Audit\'!$' + aLet + '$2:$' + aLet + '$45,MATCH($' + idLet + r + ',\'17_Filter_Rubric_Audit\'!$A$2:$A$45,0)),""))'
      );
    });

    if (cM && cE && cC && cS) {
      filledFormulas += setFormulaIfBlank(i, 'game_theory_score',
        '=IF(NOT(ISNUMBER(' + cM + r + ')),"",ROUND(((' + cM + r + '*' + cE + r + '*' + cC + r + ')/125)*100*(' + cS + r + '/5),1))'
      );
    }
    if (cO && cA && cR && cF && cT) {
      filledFormulas += setFormulaIfBlank(i, 'chomsky_score',
        '=IF(NOT(ISNUMBER(' + cO + r + ')),"",ROUND(((' + cO + r + '*0.2)+(' + cA + r + '*0.15)+(' + cR + r + '*0.25)+(' + cF + r + '*0.2)+(' + cT + r + '*0.2))*20,1))'
      );
    }
    if (cCH) {
      filledFormulas += setFormulaIfBlank(i, 'chomsky_tier',
        '=IF(NOT(ISNUMBER(' + cCH + r + ')),"",IF(' + cCH + r + '>=80,"Institutional Lock",IF(' + cCH + r + '>=60,"Heavy Gatekeeping",IF(' + cCH + r + '>=35,"Bounded Debate","Low Filter"))))'
      );
    }
    if (cTP) filledFormulas += setFormulaIfBlank(i, 'engine_score_pct', '=IF(NOT(ISNUMBER(' + cTP + r + ')),"",' + cTP + r + ')');
    if (cBL && cEN) filledFormulas += setFormulaIfBlank(i, 'calibration_gap', '=IF(OR(NOT(ISNUMBER(' + cBL + r + ')),NOT(ISNUMBER(' + cEN + r + '))),"",' + cBL + r + '-' + cEN + r + ')');
    if (cGT && cCH && cEN && cTG) {
      filledFormulas += setFormulaIfBlank(i, 'pattern_centrality_score',
        '=IF(TRIM(' + nameLet + r + '&"")="","",IFERROR(ROUND((MIN(LEN(' + cTG + r + ')/50,1)*25)+((IF(ISNUMBER(' + cGT + r + '),' + cGT + r + ',0)+IF(ISNUMBER(' + cCH + r + '),' + cCH + r + ',0))/2)*0.5+(IF(ISNUMBER(' + cEN + r + '),' + cEN + r + ',0)*0.25),1),""))'
      );
    }
    if (cPC) {
      filledFormulas += setFormulaIfBlank(i, 'dynamic_echelon',
        '=IF(NOT(ISNUMBER(' + cPC + r + ')),"",IF(' + cPC + r + '>=85,"T1_Apex",IF(' + cPC + r + '>=70,"T2_Institutional",IF(' + cPC + r + '>=55,"T3_Operational",IF(' + cPC + r + '>=40,"T4_Visible",IF(' + cPC + r + '>=25,"T5_Artifact","T6_Base"))))))'
      );
    }
    if (cMoney && cLegal && cPeople && cTech) {
      filledFormulas += setFormulaIfBlank(i, 'verified_links_count',
        '=IF(TRIM($' + idLet + r + '&"")="","",' +
        [cMoney, cLegal, cPeople, cTech].map(c =>
          'IF(AND(LEN(TRIM(TO_TEXT(' + c + r + ')))>=8,NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + c + r + '))),' + antiPh + '))),1,0)'
        ).join('+') + ')'
      );
    }
    if (cCnt) {
      filledFormulas += setFormulaIfBlank(i, 'link_status',
        '=IF(NOT(ISNUMBER(' + cCnt + r + ')),"",IF(' + cCnt + r + '>=2,"VERIFIED_CONNECTION",IF(' + cCnt + r + '=1,"SINGLE_LINK_OPEN","UNVERIFIED")))'
      );
    }
    if (cM && cAdapt && cC) {
      filledFormulas += setFormulaIfBlank(i, 'coordination_power_score',
        '=IF(OR(NOT(ISNUMBER(' + cM + r + ')),NOT(ISNUMBER(' + cAdapt + r + ')),NOT(ISNUMBER(' + cC + r + '))),"",ROUND(' + cM + r + '*' + cAdapt + r + '*(' + cC + r + '^3),1))'
      );
    }
    if (cPFeed) {
      filledFormulas += setFormulaIfBlank(i, 'active_pillar_checks',
        '=IF(TRIM($' + idLet + r + '&"")="","",IF(TRIM(TO_TEXT(' + cPFeed + r + '))="",0,MIN(20,SUM(ARRAYFORMULA(IF(LEN(TRIM(SPLIT(SUBSTITUTE(TO_TEXT(' + cPFeed + r + '),CHAR(10),";"),";")))>=4,1,0))))))'
      );
    }
    if (cPActive) {
      filledFormulas += setFormulaIfBlank(i, 'capture_level',
        '=IF(NOT(ISNUMBER(' + cPActive + r + ')),"",IF(' + cPActive + r + '>=17,"Terminal Lock-In",IF(' + cPActive + r + '>=11,"Full 6-Pillar Consolidation",IF(' + cPActive + r + '>=5,"Cross-Pillar Coordination","Localized Drift"))))'
      );
    }
  }

  SpreadsheetApp.flush();
  ss.toast('Part 14 done: filled ' + filledText + ' blank cells & ' + filledFormulas + ' blank formulas (0 formulas overwritten).', 'LifeOS', 6);
}

function numToCol_(n) {
  let s = '';
  let num = n;
  while (num > 0) {
    const m = (num - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    num = Math.floor((num - m) / 26);
  }
  return s;
}
