/**
 * ============================================================================
 * LIFE OS v3.7.7 — SPILL-SAFE 17_FILTER_RUBRIC_AUDIT ROW & FORMULA SYNCHRONIZER
 * File: scripts/gas/sync_filter_rubric_audit_rows.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Keeps `17_Filter_Rubric_Audit` safely synced with `02_Master_Chart` as
 * topics grow beyond the initial 40 pre-wired rows (`R2:R41`):
 *   1. Detects when `A2` is already a live `FILTER('02_Master_Chart'!A2:B200, ...)`
 *      spill formula and NEVER writes static values into `A`/`B` underneath it
 *      (preventing `#REF! Array result was not expanded`).
 *   2. If `A2` is ever accidentally cleared, restores the live `FILTER` spill
 *      and clears any stray static values in `A3:B`.
 *   3. Expands grid rows as needed (`Math.max(mLastRow + 20, 45)`) and auto-fills
 *      all row-2 formulas (`C2:DV2`, covering Chomsky, Game Theory, and FATE)
 *      down to `targetEndRow` cleanly.
 */

function syncFilterRubricAuditRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  const audit = ss.getSheetByName('17_Filter_Rubric_Audit');
  if (!master || !audit) {
    throw new Error('Missing 02_Master_Chart or 17_Filter_Rubric_Audit.');
  }

  const mLastRow = master.getLastRow();
  if (mLastRow < 2) return;

  const lastACol = Math.max(audit.getLastColumn(), 1);
  const aHeaders = audit.getRange(1, 1, 1, lastACol).getValues()[0].map(h => String(h || '').trim());
  const aTopicIdx = aHeaders.indexOf('topic_id');
  const aTermIdx  = aHeaders.indexOf('term_or_topic');
  if (aTopicIdx === -1) throw new Error('topic_id column missing on 17_Filter_Rubric_Audit.');

  // 1. Ensure A2 uses a live dynamic FILTER spill (no static rows colliding with spill)
  const a2Formula = String(audit.getRange(2, aTopicIdx + 1).getFormula() || '').trim();
  const targetEndRow = Math.max(mLastRow + 20, 41);

  if (audit.getMaxRows() < targetEndRow + 4) {
    audit.insertRowsAfter(audit.getMaxRows(), targetEndRow + 4 - audit.getMaxRows());
  }

  if (!/^=IFERROR\(FILTER\(/i.test(a2Formula)) {
    // Clear stray static values in A2:B before restoring live dynamic FILTER spill
    audit.getRange(2, aTopicIdx + 1, audit.getMaxRows() - 1, aTermIdx !== -1 ? 2 : 1).clearContent();
    audit.getRange(2, aTopicIdx + 1).setFormula(
      '=IFERROR(FILTER(\'02_Master_Chart\'!A2:B200,\'02_Master_Chart\'!B2:B200<>""),"")'
    );
  } else {
    // Verify no static blockers exist in A3:B below the spill
    const belowRange = audit.getRange(3, aTopicIdx + 1, audit.getMaxRows() - 2, aTermIdx !== -1 ? 2 : 1);
    const belowForms = belowRange.getFormulas();
    // Only clear cells that somehow contain non-spill static entries if A2 is currently #REF!
    const a2Display = String(audit.getRange(2, aTopicIdx + 1).getDisplayValue() || '');
    if (a2Display.indexOf('#REF!') !== -1) {
      belowRange.clearContent();
    }
    void belowForms;
  }

  // 2. Auto-fill all row-2 formulas (C2:DV2) down to targetEndRow
  let extendedCols = 0;
  if (targetEndRow >= 3) {
    for (let c = 0; c < aHeaders.length; c++) {
      if (c === aTopicIdx || c === aTermIdx) continue;
      const cellR2 = audit.getRange(2, c + 1);
      const f2 = String(cellR2.getFormula() || '').trim();
      if (f2.startsWith('=')) {
        const lastCellF = String(audit.getRange(targetEndRow, c + 1).getFormula() || '').trim();
        if (!lastCellF.startsWith('=')) {
          cellR2.autoFill(
            audit.getRange(2, c + 1, targetEndRow - 1, 1),
            SpreadsheetApp.AutoFillSeries.DEFAULT_SERIES
          );
          extendedCols++;
        }
      }
    }
  }

  SpreadsheetApp.flush();
  ss.toast(
    'Audit sync complete: live FILTER spill verified & ' + extendedCols + ' formula column(s) extended to row ' + targetEndRow + '.',
    'LifeOS',
    5
  );
}
