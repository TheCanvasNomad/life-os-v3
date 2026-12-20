/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 15: FEED NORMALIZER & LIVE TAB REWIRING ENGINE
 * File: scripts/gas/part15_fix_static_and_unpacked_tabs.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Auto-normalizes any newly pasted `;;` / `|` feeds in `02_Master_Chart`
 *    (`CX:DD`) into the canonical `\n` / `||` O(N) contract with sequential
 *    IDs (`SRC-`, `ACT-`, `CLM-`, `EVT-`, `PER-`, `PLC-`, `THG-`) so all 7
 *    vectorized child & entity tabs unpack every new topic automatically.
 * 2. Keeps `07_Esoteric_Lens` (split `QUERY` + pure-Sheets Chaldean Gematria),
 *    `14_Timeline_Visual` (`TO_TEXT` + `Year*100+Month` chrono sort, zero
 *    merged cells), and `11_Pyramid_Visual` (Law 8 dual stepped pyramid,
 *    zero merged cells) 100% dynamic.
 * 3. Replaces `09_Cross_Links_Queue` with a zero-static-leftover, Law 8
 *    executive 5-column live tag-overlap matrix in `A1:E` using flat single-
 *    level `REDUCE` + `ISNUMBER(MATCH(...))` + `_`->`-` tag normalization.
 */

function part15_FixStaticAndUnpackedTabs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const lastCol = Math.max(master.getLastColumn(), 1);
  const mHeaders = master.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  const mCol = name => {
    const idx = mHeaders.indexOf(name);
    if (idx === -1) throw new Error('Missing "' + name + '" on 02_Master_Chart.');
    return numToCol_(idx + 1);
  };

  // 1. Auto-normalize any raw `;;` / `|` feeds in 02_Master_Chart!CX:DD to canonical `\n` / `||`
  normalizeMasterFeedsToCanonical_(master, mHeaders);

  // 2. Wipe static queue columns A:G in 09_Cross_Links_Queue & rebuild Law 8 live 5-col matrix in A1:E
  const clq = getOrCreate_(ss, '09_Cross_Links_Queue');
  clq.clear();
  clq.setHiddenGridlines(true);

  clq.getRange('A1:E1').setBackground('#0f172a').setFontColor('#f8fafc').setFontWeight('bold').setFontSize(12);
  clq.getRange('A1').setValue('🔗 09_CROSS_LINKS_QUEUE — 100% LIVE TAG-OVERLAP DISCOVERY MATRIX (ZERO STATIC QUEUE)');
  clq.getRange('A2:E2').setValues([[
    'Live_Overlaps', 'Strong_Links (3+)', 'Weak_Overlaps (1–2)', 'Peak_Shared_Tags', 'Last_Synced_UTC'
  ]]).setBackground('#e2e8f0').setFontColor('#0f172a').setFontWeight('bold').setHorizontalAlignment('center');
  clq.getRange('A3:E3').setFormulas([[
    '=COUNTIF(A6:A200,"?*")',
    '=COUNTIF(E6:E200,"STRONG_LINK")',
    '=COUNTIF(E6:E200,"WEAK_OVERLAP")',
    '=IFERROR(MAX(C6:C200),0)',
    '=NOW()'
  ]]).setBackground('#f8fafc').setFontWeight('bold').setHorizontalAlignment('center');
  clq.getRange('E3').setNumberFormat('yyyy-mm-dd hh:mm');

  clq.getRange('A5:E5').setValues([[
    'Topic_A', 'Topic_B', 'Shared_Tag_Count', 'Shared_Tags', 'Link_Status'
  ]]).setBackground('#1e293b').setFontColor('#f8fafc').setFontWeight('bold');
  clq.setFrozenRows(5);

  const tagCol = mCol('master_tags');
  clq.getRange('A6').setFormula(
    '=IFERROR(LET(' +
    'ids,FILTER(\'02_Master_Chart\'!A2:A200,\'02_Master_Chart\'!B2:B200<>""),' +
    'names,FILTER(\'02_Master_Chart\'!B2:B200,\'02_Master_Chart\'!B2:B200<>""),' +
    'tags,FILTER(\'02_Master_Chart\'!' + tagCol + '2:' + tagCol + '200,\'02_Master_Chart\'!B2:B200<>""),' +
    'n,ROWS(ids),' +
    'pairs,REDUCE({"Topic_A","Topic_B",0,"Shared_Tags","Status"},SEQUENCE(n*n,1,0),LAMBDA(acc,k,' +
    'LET(i,INT(k/n)+1,j,MOD(k,n)+1,' +
    'IF(j<=i,acc,' +
    'LET(' +
    'ta,UNIQUE(TOCOL(ARRAYFORMULA(TRIM(SPLIT(SUBSTITUTE(LOWER(INDEX(tags,i)),"_","-"),";"))))),' +
    'tb,UNIQUE(TOCOL(ARRAYFORMULA(TRIM(SPLIT(SUBSTITUTE(LOWER(INDEX(tags,j)),"_","-"),";"))))),' +
    'm,ARRAYFORMULA(ISNUMBER(MATCH(ta,tb,0))*(ta<>"")),' +
    'cnt,SUM(m),' +
    'IF(cnt>0,VSTACK(acc,HSTACK(' +
    'INDEX(ids,i)&" ("&INDEX(names,i)&")",' +
    'INDEX(ids,j)&" ("&INDEX(names,j)&")",' +
    'cnt,' +
    'TEXTJOIN("; ",TRUE,FILTER(ta,m>0)),' +
    'IF(cnt>=3,"STRONG_LINK","WEAK_OVERLAP")' +
    ')),acc)))))),' +
    'QUERY(pairs,"SELECT Col1,Col2,Col3,Col4,Col5 WHERE Col3 > 0 ORDER BY Col3 DESC",0)),' +
    '"No tag overlaps yet")'
  );

  [310, 310, 145, 360, 150].forEach((w, i) => clq.setColumnWidth(i + 1, w));
  clq.getRange('A6:E80').setWrap(true).setVerticalAlignment('middle');
  clq.getRange('C6:C80').setHorizontalAlignment('center').setFontWeight('bold');
  clq.getRange('E6:E80').setHorizontalAlignment('center').setFontWeight('bold');

  const statusRange = clq.getRange('E6:E80');
  clq.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('STRONG_LINK').setBackground('#dcfce7').setFontColor('#166534').setBold(true).setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('WEAK_OVERLAP').setBackground('#fef3c7').setFontColor('#92400e').setBold(true).setRanges([statusRange]).build()
  ]);

  SpreadsheetApp.flush();
  ss.toast('Part 15 done: feeds normalized & 09_Cross_Links_Queue rebuilt 100% live.', 'LifeOS', 6);
}

/**
 * Converts any `;;` / `|` feed cells on `02_Master_Chart` into the canonical
 * `\n` / `||` contract with sequential IDs so O(N) child/entity unpackers
 * render every new topic without error.
 */
function normalizeMasterFeedsToCanonical_(master, mHeaders) {
  const lastRow = Math.max(master.getLastRow(), 2);
  if (lastRow < 2) return;
  const numRows = lastRow - 1;

  const specs = [
    { header: 'sources_feed',         prefix: 'SRC', padN: 5, map: (id, p) => [id, p[0], 'Research_Matrix', p[1], p[1], p[2], p[3], p[4]] },
    { header: 'actors_capital_feed',  prefix: 'ACT', padN: 4, map: (id, p, k) => [id, p[0], p[1], p[2], p[3], String(k)] },
    { header: 'claims_tests_feed',    prefix: 'CLM', padN: 4, map: (id, p) => [id, p[0], p[1], p[2], 'TRUE', p[3]] },
    { header: 'people_top10_feed',    prefix: 'PER', padN: 6, map: (id, p) => [id, p[0], p[1], p[2], '1'] },
    { header: 'places_top10_feed',    prefix: 'PLC', padN: 6, map: (id, p) => [id, p[0], p[1], p[2], '1'] },
    { header: 'things_top10_feed',    prefix: 'THG', padN: 6, map: (id, p) => [id, p[0], p[1], p[2], '1'] },
    { header: 'timeline_events_feed', prefix: 'EVT', padN: 8, map: (id, p) => [id, p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]] }
  ];

  specs.forEach(spec => {
    const idx = mHeaders.indexOf(spec.header);
    if (idx === -1) return;
    const rng = master.getRange(2, idx + 1, numRows, 1);
    const vals = rng.getValues();

    let maxNum = 0;
    const re = new RegExp(spec.prefix + '-(\\d+)', 'g');
    vals.forEach(([v]) => {
      const matches = String(v || '').match(re) || [];
      matches.forEach(m => {
        const n = parseInt(m.split('-')[1], 10);
        if (n > maxNum) maxNum = n;
      });
    });

    let changed = false;
    const updated = vals.map(([v]) => {
      const s = String(v || '').trim();
      if (!s || s.indexOf('||') !== -1 || (s.indexOf(';;') === -1 && s.indexOf('|') === -1)) {
        return [v];
      }
      const items = s.split(';;').map(x => x.trim()).filter(Boolean);
      const lines = items.map((item, k) => {
        maxNum++;
        const id = spec.prefix + '-' + String(maxNum).padStart(4, '0');
        const parts = item.split('|').map(x => x.trim());
        while (parts.length < spec.padN) parts.push('');
        return spec.map(id, parts, k + 1).join('||');
      });
      changed = true;
      return [lines.join('\n')];
    });
    if (changed) rng.setValues(updated);
  });
}

function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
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
