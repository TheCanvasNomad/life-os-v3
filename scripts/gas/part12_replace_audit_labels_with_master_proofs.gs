/**
 * ============================================================================
 * LIFE OS v3.7.7 — PART 12: SCRUB RUBRIC/LABEL JUNK & MIRROR REAL MASTER PROOFS
 * File: scripts/gas/part12_replace_audit_labels_with_master_proofs.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * 1. Scrubs synthetic rubric/playbook boilerplate (`Confirmed playbook`,
 *    `Ownership concentration G1 verified (...)`, `Ad/funding dependency`,
 *    `Sourcing filter`, `Flak filter`, `Threat ideology`, `\bG[1-4]\b verified`,
 *    or single-word placeholders) from all 36 `*_PROOF` columns on
 *    `02_Master_Chart`.
 * 2. Forces every `*_PROOF_TEXT` column on `17_Filter_Rubric_Audit` to mirror
 *    the exact `02_Master_Chart` proof cell via `INDEX/MATCH`.
 * 3. Hardens all 36 paired TRUE/FALSE gate formulas with `TO_TEXT(...)` +
 *    `LEN(TRIM(...))>=8` + anti-placeholder & anti-boilerplate `REGEXMATCH`.
 */

function part12_ReplaceAuditLabelsWithMasterProofs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (!master || !audit) {
    throw new Error('Missing 02_Master_Chart or 17_Filter_Rubric_Audit.');
  }

  const mHeaders = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const aHeaders = audit.getRange(1, 1, 1, Math.max(audit.getLastColumn(), 1)).getValues()[0];
  const mRows = Math.max(master.getLastRow() - 1, 1);
  const aRows = Math.max(audit.getLastRow() - 1, 40);

  const syntheticBoilerplateRe = /(\bG[1-4]\b\s+verified|confirmed\s*playbook|^(confirmed|verified|true|false|n\/a|na|none|unresolved|tbd|\?)$)/i;
  const labelPrefixRe = /^\s*\[?\s*(confirmed(\s*playbook)?|verified|ownership concentration|ad[\s\/]*funding dependency|sourcing filter|flak filter|threat ideology)\s*\]?\s*[:\-–—]?\s*/gi;

  const mTopicCol = toCol_(Math.max(mHeaders.indexOf('topic_id') + 1, 1));
  const aTopicCol = toCol_(Math.max(aHeaders.indexOf('topic_id') + 1, 1));
  const aNameCol  = toCol_(Math.max(aHeaders.indexOf('term_or_topic') + 1, 2));

  const proofMap = {};
  mHeaders.forEach((h, i) => {
    if (!/_PROOF$/i.test(String(h || ''))) return;
    const col = i + 1;
    const rng = master.getRange(2, col, mRows, 1);
    const cleaned = rng.getValues().map(([v]) => {
      const s = String(v || '').trim();
      if (!s) return [''];
      if (syntheticBoilerplateRe.test(s)) return [''];
      const stripped = s.replace(labelPrefixRe, '').trim();
      return [stripped.length < 8 || syntheticBoilerplateRe.test(stripped) ? '' : stripped];
    });
    rng.setValues(cleaned);
    proofMap[String(h).replace(/_PROOF$/i, '').toUpperCase()] = toCol_(col);
  });

  const antiJunkRegex =
    '"^(CONFIRMED|CONFIRMED PLAYBOOK|VERIFIED|N/A|NA|NONE|UNRESOLVED|TRUE|FALSE|TBD|\\\\?)$|\\\\bG[1-4]\\\\b\\\\s+VERIFIED|OWNERSHIP CONCENTRATION|AD/FUNDING DEPENDENCY"';

  let wired = 0;
  aHeaders.forEach((h, i) => {
    const raw = String(h || '').trim();
    const isProofCol = /_(PROOF|PROOF_TEXT|EVIDENCE)$/i.test(raw);
    const gateKey = raw.replace(/_(PROOF_TEXT|PROOF|EVIDENCE)$/i, '').toUpperCase();
    if (!isProofCol || !proofMap[gateKey]) return;

    const mProofCol = proofMap[gateKey];
    const col = i + 1;
    const colLet = toCol_(col);
    const formulas = [];
    for (let r = 2; r <= aRows + 1; r++) {
      formulas.push([
        '=IF(TRIM($' + aTopicCol + r + '&"")="","",IFERROR(INDEX(\'02_Master_Chart\'!$' + mProofCol + '$2:$' + mProofCol + '$200,MATCH($' + aTopicCol + r + ',\'02_Master_Chart\'!$' + mTopicCol + '$2:$' + mTopicCol + '$200,0)),""))'
      ]);
    }
    audit.getRange(2, col, aRows, 1).clearContent().setFormulas(formulas).setWrap(true);

    const gateIdx = aHeaders.findIndex(x => String(x || '').trim().toUpperCase() === gateKey);
    if (gateIdx !== -1) {
      const gFormulas = [];
      for (let r = 2; r <= aRows + 1; r++) {
        gFormulas.push([
          '=IF(TRIM($' + aNameCol + r + '&"")="","",AND(LEN(TRIM(TO_TEXT(' + colLet + r + ')))>=8,NOT(REGEXMATCH(UPPER(TRIM(TO_TEXT(' + colLet + r + '))),' + antiJunkRegex + '))))'
        ]);
      }
      audit.getRange(2, gateIdx + 1, aRows, 1).setFormulas(gFormulas).setHorizontalAlignment('center');
    }
    wired++;
  });

  SpreadsheetApp.flush();
  ss.toast('Part 12 done: mirrored ' + wired + ' real proof columns from 02_Master_Chart into 17_Filter_Rubric_Audit.', 'LifeOS', 6);
}

function toCol_(n) {
  let s = '';
  let num = n;
  while (num > 0) {
    const m = (num - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    num = Math.floor((num - m) / 26);
  }
  return s;
}
