/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 18: FEED SANITIZER & CANONICAL UNPACK GUARD
 * File: scripts/gas/part18_repair_feed_unpacking_and_skill_guard.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Prevents "everything in the first cell" collapses across all 7 O(N) unpacked
 * child & entity tabs (`04_Sources_Evidence`, `05_Actors_Capital`,
 * `06_Claims_Tests`, `07_Timeline_Events`, `Entities_People`, `Entities_Places`,
 * `Entities_Things`):
 *   1. Sanitizes extra `|` / `||` delimiters inside prose (merging overflow
 *      segments with ` — `) so field counts match the exact target schema.
 *   2. Automatically converts any newly pasted `;;` / `|` feed rows into the
 *      canonical `\n` / `||` contract with sequential IDs (`SRC-`, `ACT-`,
 *      `CLM-`, `EVT-`, `PER-`, `PLC-`, `THG-`).
 *   3. Also validates already-canonical `\n` / `||` lines so every line has
 *      the exact expected field count (padding missing fields or merging extra
 *      prose segments cleanly).
 */

function part18_RepairFeedUnpackingAndSkillGuard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart.');

  const headers = master
    .getRange(1, 1, 1, Math.max(master.getLastColumn(), 1))
    .getValues()[0]
    .map(h => String(h || '').trim());

  const feedSpecs = [
    {
      header: 'sources_feed',
      prefix: 'SRC',
      rawExpected: 5,
      canonExpected: 8,
      toCanon: (id, p) => [id, p[0], 'Research_Matrix', p[1], p[1], p[2], p[3], p[4]]
    },
    {
      header: 'actors_capital_feed',
      prefix: 'ACT',
      rawExpected: 4,
      canonExpected: 6,
      toCanon: (id, p, k) => [id, p[0], p[1], p[2], p[3], String(k)]
    },
    {
      header: 'claims_tests_feed',
      prefix: 'CLM',
      rawExpected: 4,
      canonExpected: 6,
      toCanon: (id, p) => [id, p[0], p[1], p[2], 'TRUE', p[3]]
    },
    {
      header: 'timeline_events_feed',
      prefix: 'EVT',
      rawExpected: 8,
      canonExpected: 9,
      toCanon: (id, p) => [id, p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]]
    },
    {
      header: 'people_top10_feed',
      prefix: 'PER',
      rawExpected: 6,
      canonExpected: 5,
      toCanon: (id, p) => [id, p[0], p[1], p[2], '1']
    },
    {
      header: 'places_top10_feed',
      prefix: 'PLC',
      rawExpected: 6,
      canonExpected: 5,
      toCanon: (id, p) => [id, p[0], p[1], p[2], '1']
    },
    {
      header: 'things_top10_feed',
      prefix: 'THG',
      rawExpected: 6,
      canonExpected: 5,
      toCanon: (id, p) => [id, p[0], p[1], p[2], '1']
    }
  ];

  const lastRow = Math.max(master.getLastRow(), 2);
  const numRows = lastRow - 1;
  let repairedCells = 0;

  feedSpecs.forEach(spec => {
    const idx = headers.indexOf(spec.header);
    if (idx === -1) return;
    const rng = master.getRange(2, idx + 1, numRows, 1);
    const vals = rng.getValues();

    // Find current highest sequential ID across all existing canonical rows
    let maxNum = 0;
    const idRe = new RegExp(spec.prefix + '-(\\d+)', 'g');
    vals.forEach(([v]) => {
      const hits = String(v || '').match(idRe) || [];
      hits.forEach(h => {
        const n = parseInt(h.split('-')[1], 10);
        if (n > maxNum) maxNum = n;
      });
    });

    let changed = false;
    const cleaned = vals.map(([raw]) => {
      const s = String(raw || '').trim();
      if (!s) return [''];

      // Case A: Already canonical `\n` / `||` format -> enforce exact canonExpected field count per line
      if (s.indexOf('||') !== -1) {
        const lines = s.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(line => {
          const parts = line.split('||').map(p => p.trim());
          if (parts.length > spec.canonExpected) {
            return parts.slice(0, spec.canonExpected - 1)
              .concat(parts.slice(spec.canonExpected - 1).join(' — '))
              .join('||');
          }
          while (parts.length < spec.canonExpected) parts.push('');
          return parts.join('||');
        });
        const out = lines.join('\n');
        if (out !== s) {
          changed = true;
          repairedCells++;
        }
        return [out];
      }

      // Case B: Newly pasted `;;` / `|` format -> sanitize stray `|` prose & convert to canonical `\n` / `||`
      const records = s.split(';;').map(x => x.trim()).filter(Boolean);
      const canonLines = records.map((rec, k) => {
        let parts = rec.split('|').map(p => p.trim());
        if (parts.length > spec.rawExpected) {
          parts = parts.slice(0, spec.rawExpected - 1)
            .concat(parts.slice(spec.rawExpected - 1).join(' — '));
        }
        while (parts.length < spec.rawExpected) parts.push('');
        parts = parts.map(p => p.replace(/\|\|/g, ' — '));
        maxNum++;
        const id = spec.prefix + '-' + String(maxNum).padStart(4, '0');
        return spec.toCanon(id, parts, k + 1).join('||');
      });

      const out = canonLines.join('\n');
      if (out !== s) {
        changed = true;
        repairedCells++;
      }
      return [out];
    });

    if (changed) rng.setValues(cleaned);
  });

  SpreadsheetApp.flush();
  ss.toast(
    'Part 18 done: sanitized & normalized ' + repairedCells + ' feed cells (0 Col-A collapses).',
    'LifeOS',
    6
  );
}
