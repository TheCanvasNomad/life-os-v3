/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 17: ZERO-GAP ESOTERIC LENS & TARGETED TOPIC BACKFILL
 * File: scripts/gas/part17_fix_esoteric_lens_and_fill_topics.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Non-destructively backfills every derivable blank cell across all active
 *    topics on `02_Master_Chart` using targeted single-cell writes (NEVER
 *    calls `rngAll.setValues(vals)` which would flatten live formulas!) and
 *    formats fallback `timeline_events_feed` anchors with the canonical
 *    9-field `||` contract (`EVT-XXXX||Date||Precision||Type||Title||...`).
 * 2. Rebuilds `07_Esoteric_Lens` with split-`QUERY` formulas (`A2` -> `A:C`,
 *    `E2` -> `E:J`) filtered on non-empty `eso_*` columns so there are ZERO
 *    blank gaps at the top and ZERO `#REF!` collisions with `D2:D100`'s
 *    pure-Sheets Chaldean (1–8) Gematria (`Total / DigitalRoot`) formula.
 */

function part17_FixEsotericLensAndFillTopics() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const lastCol = Math.max(master.getLastColumn(), 1);
  const lastColLet = colLetFromNum_(lastCol);
  const mHeaders = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const numRows = Math.max(master.getLastRow() - 1, 1);
  const rngAll = master.getRange(2, 1, numRows, mHeaders.length);
  const vals = rngAll.getValues();
  const forms = rngAll.getFormulas();

  const colIdx = name => mHeaders.indexOf(name);
  const colLet = name => {
    const i = colIdx(name);
    return i === -1 ? null : colLetFromNum_(i + 1);
  };

  const getV = (r, name) => {
    const i = colIdx(name);
    return i === -1 ? '' : String(vals[r][i] || '').trim();
  };
  const isBlankCell = (r, name) => {
    const i = colIdx(name);
    if (i === -1) return false;
    return String(vals[r][i] || '').trim() === '' && String(forms[r][i] || '').trim() === '';
  };

  const writes = [];
  const setIfBlank = (r, name, value) => {
    const i = colIdx(name);
    if (i === -1 || value === '' || value === null || value === undefined) return 0;
    if (isBlankCell(r, name)) {
      vals[r][i] = value;
      writes.push({ row: r + 2, col: i + 1, val: value });
      return 1;
    }
    return 0;
  };

  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/New_York', 'yyyy-MM-dd');

  // Track highest EVT-XXXX ID
  let maxEvt = 0;
  const tlIdx = colIdx('timeline_events_feed');
  if (tlIdx !== -1) {
    vals.forEach(row => {
      const ms = String(row[tlIdx] || '').match(/EVT-(\d+)/g) || [];
      ms.forEach(m => {
        const n = parseInt(m.replace('EVT-', ''), 10);
        if (n > maxEvt) maxEvt = n;
      });
    });
  }

  // Pre-index normalized tags
  const tagMap = [];
  for (let r = 0; r < numRows; r++) {
    tagMap.push({
      r: r,
      tid: getV(r, 'topic_id'),
      tname: getV(r, 'term_or_topic'),
      tags: getV(r, 'master_tags').toLowerCase().split(/[;,]/).map(s => s.trim().replace(/_/g, '-')).filter(Boolean)
    });
  }

  let filledCount = 0;

  for (let r = 0; r < numRows; r++) {
    const tid = getV(r, 'topic_id');
    const tname = getV(r, 'term_or_topic');
    if (!tid || !tname) continue;

    filledCount += setIfBlank(r, 'record_type', 'Theory');
    filledCount += setIfBlank(r, 'temporal_status', 'Active / Ongoing');
    filledCount += setIfBlank(r, 'last_verified_date', today);
    filledCount += setIfBlank(r, 'arena_layer', 'Hybrid');
    filledCount += setIfBlank(r, 'adaptability_score', 3);

    const off = getV(r, 'official_narrative');
    const alt = getV(r, 'alternative_theory');
    if (off && alt) {
      filledCount += setIfBlank(r, 'narrative_gap', 'Official: ' + off.slice(0, 140) + ' vs. Alt: ' + alt.slice(0, 140));
      filledCount += setIfBlank(r, 'eso_exoteric_vs_esoteric', 'Exoteric: ' + off.slice(0, 100) + ' | Esoteric: ' + alt.slice(0, 100));
    }

    const core = [getV(r, 'one_line_def'), getV(r, 'key_mechanics'), getV(r, 'verified_precedent')].filter(Boolean).join(' | ');
    if (core.length >= 8) filledCount += setIfBlank(r, 'verified_core_facts', core);

    filledCount += setIfBlank(r, 'fact_check_status', getV(r, 'classified_or_withheld') ? 'Shielded / Redacted' : 'Unresolved');
    if (getV(r, 'blind_spots_assumptions')) filledCount += setIfBlank(r, 'unverified_noise', getV(r, 'blind_spots_assumptions'));

    if (getV(r, 'capital_trail').length >= 8) filledCount += setIfBlank(r, 'link_money_proof', getV(r, 'capital_trail'));
    const leg = getV(r, 'legal_immunity_clause') || getV(r, 'scope_boundaries');
    if (leg.length >= 8) filledCount += setIfBlank(r, 'link_legal_proof', leg);
    const ppl = getV(r, 'primary_actors') || getV(r, 'alleged_network');
    if (ppl.length >= 8) filledCount += setIfBlank(r, 'link_people_proof', ppl);
    const tech = getV(r, 'OWN_G1_PROOF') || getV(r, 'SRC_G1_PROOF');
    if (tech.length >= 8) filledCount += setIfBlank(r, 'link_tech_proof', tech);

    const myTags = tagMap[r].tags;
    if (myTags.length) {
      const overlaps = [];
      tagMap.forEach(other => {
        if (other.r === r || !other.tid || !other.tags.length) return;
        const shared = myTags.filter(t => other.tags.indexOf(t) !== -1);
        if (shared.length >= 2) overlaps.push({ tid: other.tid, shared: shared });
      });
      if (overlaps.length) {
        filledCount += setIfBlank(r, 'linked_topic_ids', overlaps.map(o => o.tid).join(';'));
        filledCount += setIfBlank(r, 'cross_links_log', overlaps.map(o => o.tid + ' (' + o.shared.join('/') + ')').join(' | '));
      }
    }

    // Exact 9-field `||` timeline anchor if completely blank
    if (isBlankCell(r, 'timeline_events_feed')) {
      maxEvt++;
      const evtId = 'EVT-' + String(maxEvt).padStart(4, '0');
      const era = (getV(r, 'era_or_date_range') || today).slice(0, 10);
      const sum = (getV(r, 'one_line_def') || getV(r, 'plain_summary') || tname).slice(0, 160);
      const actors = (getV(r, 'primary_actors') || 'Multiple').slice(0, 80);
      filledCount += setIfBlank(
        r,
        'timeline_events_feed',
        [evtId, era, 'Era/Origin', 'Historical Anchor', tname + ' — Origin Anchor', 'Global', actors, tname + ' baseline', sum].join('||')
      );
    }
  }

  // Targeted blank-cell writes ONLY (zero formula flattening)
  writes.forEach(w => master.getRange(w.row, w.col).setValue(w.val));

  // 2. Rebuild 07_Esoteric_Lens: zero blank top rows + split-QUERY + pure-Sheets Chaldean Gematria
  const eso = ss.getSheetByName('07_Esoteric_Lens') || ss.insertSheet('07_Esoteric_Lens');
  eso.clear();
  eso.getRange('A1:J1').setValues([[
    'topic_id', 'sephirot_node', 'tree_pillar', 'gematria_chaldean', 'tarot_or_archetype',
    'hermetic_principle', 'esoteric_lineage', 'ray_center', 'exoteric_vs_esoteric', 'ritual_or_date_alignment'
  ]]).setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold');
  eso.setFrozenRows(1);

  const cSep = colLet('eso_sephirot_node');
  const cPil = colLet('eso_tree_pillar');
  const cTar = colLet('eso_tarot_archetype');
  const cHer = colLet('eso_hermetic_principle');
  const cLin = colLet('eso_lineage');
  const cRay = colLet('eso_ray_center');
  const cExo = colLet('eso_exoteric_vs_esoteric');
  const cRit = colLet('eso_ritual_date_alignment');

  const whereClause =
    "WHERE B IS NOT NULL AND B <> '' AND (" +
    cSep + " <> '' OR " + cTar + " <> '' OR " + cHer + " <> '' OR " + cExo + " <> '')";

  eso.getRange('A2').setFormula(
    "=IFERROR(QUERY('02_Master_Chart'!A2:" + lastColLet + '200,"SELECT A,' + cSep + ',' + cPil + ' ' + whereClause + '",0),"No esoteric lens entries yet")'
  );
  eso.getRange('E2').setFormula(
    "=IFERROR(QUERY('02_Master_Chart'!A2:" + lastColLet + '200,"SELECT ' +
    cTar + ',' + cHer + ',' + cLin + ',' + cRay + ',' + cExo + ',' + cRit + ' ' + whereClause + '",0),"")'
  );

  const gemFormulas = [];
  for (let r = 2; r <= 100; r++) {
    gemFormulas.push([
      '=IF(TRIM(A' + r + '&"")="","",LET(' +
      'nm,IFERROR(INDEX(\'02_Master_Chart\'!$B$2:$B$200,MATCH(A' + r + ',\'02_Master_Chart\'!$A$2:$A$200,0)),""),' +
      's,REGEXREPLACE(UPPER(nm),"[^A-Z]",""),' +
      'IF(LEN(s)=0,"",LET(' +
      'tot,SUM(ARRAYFORMULA(IFERROR(SWITCH(MID(s,SEQUENCE(LEN(s)),1),' +
      '"A",1,"I",1,"J",1,"Q",1,"Y",1,"B",2,"K",2,"R",2,"C",3,"G",3,"L",3,"S",3,' +
      '"D",4,"M",4,"T",4,"E",5,"H",5,"N",5,"X",5,"U",6,"V",6,"W",6,"O",7,"Z",7,"F",8,"P",8,0),0))),' +
      'tot&" / "&(MOD(tot-1,9)+1)))))'
    ]);
  }
  eso.getRange('D2:D100').setFormulas(gemFormulas).setHorizontalAlignment('center');

  [110, 220, 140, 130, 190, 220, 220, 180, 320, 240].forEach((w, i) => eso.setColumnWidth(i + 1, w));
  eso.getRange('A2:J100').setWrap(true).setVerticalAlignment('top');

  SpreadsheetApp.flush();
  ss.toast('Part 17 done: backfilled ' + filledCount + ' blank cells & filtered 07_Esoteric_Lens cleanly.', 'LifeOS', 6);
}

function colLetFromNum_(n) {
  let s = '';
  let num = n;
  while (num > 0) {
    const m = (num - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    num = Math.floor((num - m) / 26);
  }
  return s;
}
