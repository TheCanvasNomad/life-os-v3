/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 10: EVIDENCE-ONLY PROOFS & STRICT RUBRIC GATE MIRROR
 * File: scripts/gas/part10_evidence_only_proofs_and_rubric_mirror.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Scrubs placeholder strings (`Confirmed`, `Verified`, `TRUE`, `FALSE`,
 *    `N/A`, `NA`, `None`, `Unresolved`, `TBD`, `?`) and leading
 *    `[Confirmed]:` / `Verified -` wrappers from all 36 `*_PROOF` columns
 *    on `02_Master_Chart`.
 * 2. Mirrors every `*_PROOF` cell into its paired `*_PROOF_TEXT` column on
 *    `17_Filter_Rubric_Audit` via `INDEX/MATCH`.
 * 3. Hardens all 36 TRUE/FALSE gate formulas with `TO_TEXT(...)` +
 *    `LEN(TRIM(...))>=8` + strict anti-placeholder `REGEXMATCH` so lazy
 *    one-word confirmations can never inflate Chomsky or Game Theory scores.
 */

function part10_EvidenceOnlyProofsAndRubricMirror() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (!master || !audit) {
    throw new Error('Missing 02_Master_Chart or 17_Filter_Rubric_Audit.');
  }

  const mHeaders = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const aHeaders = audit.getRange(1, 1, 1, Math.max(audit.getLastColumn(), 1)).getValues()[0];
  const lastRow = Math.max(master.getLastRow(), 2);
  const numRows = Math.max(lastRow - 1, 1);

  const placeholderRe = /^(confirmed|verified|true|false|n\/a|na|none|unresolved|tbd|\?)$/i;
  const proofCols = [];

  mHeaders.forEach((h, idx) => {
    if (!/_PROOF$/i.test(String(h || ''))) return;
    const col = idx + 1;
    proofCols.push({ header: String(h), col: col, letter: colToLetter_(col) });

    const rng = master.getRange(2, col, numRows, 1);
    const vals = rng.getValues();
    let changed = false;
    const cleaned = vals.map(([v]) => {
      const s = String(v || '').trim();
      if (!s) return [''];
      if (placeholderRe.test(s)) {
        changed = true;
        return [''];
      }
      const stripped = s
        .replace(/^\s*\[?\s*(confirmed|verified)\s*\]?\s*[:\-–—]?\s*/i, '')
        .trim();
      if (stripped !== s) changed = true;
      return [stripped];
    });
    if (changed) rng.setValues(cleaned);
  });

  const topicColLetter = colToLetter_(Math.max(mHeaders.indexOf('topic_id') + 1, 1));
  const auditTopicLetter = colToLetter_(Math.max(aHeaders.indexOf('topic_id') + 1, 1));
  const auditNameLetter = colToLetter_(Math.max(aHeaders.indexOf('term_or_topic') + 1, 2));
  const auditRows = Math.max(audit.getLastRow() - 1, 40);

  proofCols.forEach(({ header, letter }) => {
    const gateName = header.replace(/_PROOF$/i, '');
    const proofTextHeader = gateName + '_PROOF_TEXT';

    const pIdx = aHeaders.indexOf(proofTextHeader);
    const gIdx = aHeaders.indexOf(gateName);
    if (pIdx === -1 || gIdx === -1) return;

    const pCol = pIdx + 1;
    const gCol = gIdx + 1;
    const pLetter = colToLetter_(pCol);

    const pFormulas = [];
    const gFormulas = [];
    for (let r = 2; r <= auditRows + 1; r++) {
      pFormulas.push([
        '=IF(TRIM($' + auditTopicLetter + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + letter + '$2:$' + letter + '$200,MATCH($' + auditTopicLetter + r + ',\'02_Master_Chart\'!$' + topicColLetter + '$2:$' + topicColLetter + '$200,0)),""))'
      ]);
      gFormulas.push([
        '=IF(TRIM($' + auditNameLetter + r + '&"")="","",AND(LEN(TRIM(TO_TEXT(' + pLetter + r + ')))>=8,NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + pLetter + r + '))),"^(CONFIRMED|VERIFIED|N/A|NA|NONE|UNRESOLVED|TRUE|FALSE|TBD|\\\\?)$"))))'
      ]);
    }

    audit.getRange(2, pCol, auditRows, 1).setFormulas(pFormulas).setWrap(true);
    audit.getRange(2, gCol, auditRows, 1).setFormulas(gFormulas).setHorizontalAlignment('center');
  });

  SpreadsheetApp.flush();
  ss.toast('Part 10 done: scrubbed ' + proofCols.length + ' proof columns & hardened 36 strict evidence gates.', 'LifeOS', 6);
}

function colToLetter_(col) {
  let s = '';
  let n = col;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - m) / 26);
  }
  return s;
}
