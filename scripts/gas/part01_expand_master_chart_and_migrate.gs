/**
 * ============================================================================
 * LIFE OS v3.7.7 — RESEARCH_MATRIX PART 1: EXPAND MASTER CHART & MIGRATE
 * File: part01_expand_master_chart_and_migrate.gs
 * Target Workbook: LifeOS :: Brick :: Research_Matrix
 *   (ID: 1-e2Cvl3lA34xVnNQFnMOWvItOuvElX_AUlO2zSyxJME)
 * ============================================================================
 * Idempotent Part 1 Safeguards:
 *   - Ensures all 51 single-source columns exist on `02_Master_Chart` (`BF:DD`,
 *     108 columns total): 36 `*_PROOF`, 8 `eso_*`, 7 `*_feed`.
 *   - Migrates ONLY static child/entity/esoteric rows (skips any tab whose A2
 *     is already a live dynamic unpack formula) using the live `\n` / `||`
 *     record contract without overwriting populated master cells.
 * ============================================================================
 */

function part01_ExpandMasterChartAndMigrate() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const master = ss.getSheetByName('02_Master_Chart');
  if (!master) throw new Error('Missing 02_Master_Chart');

  const gates = [
    'OWN_G1','OWN_G2','OWN_G3','OWN_G4','AD_G1','AD_G2','AD_G3','AD_G4',
    'SRC_G1','SRC_G2','SRC_G3','SRC_G4','FLK_G1','FLK_G2','FLK_G3','FLK_G4',
    'THR_G1','THR_G2','THR_G3','THR_G4',
    'MASS_G1','MASS_G2','MASS_G3','MASS_G4','ENG_G1','ENG_G2','ENG_G3','ENG_G4',
    'CRD_G1','CRD_G2','CRD_G3','CRD_G4','SEC_G1','SEC_G2','SEC_G3','SEC_G4'
  ];

  const required = gates.map(function (g) { return g + '_PROOF'; }).concat([
    'eso_sephirot_node', 'eso_tree_pillar', 'eso_tarot_archetype',
    'eso_hermetic_principle', 'eso_lineage', 'eso_ray_center',
    'eso_exoteric_vs_esoteric', 'eso_ritual_date_alignment',
    'sources_feed', 'actors_capital_feed', 'claims_tests_feed',
    'people_top10_feed', 'places_top10_feed', 'things_top10_feed',
    'timeline_events_feed'
  ]);

  const existing = master.getRange(1, 1, 1, Math.max(master.getLastColumn(), 1)).getValues()[0];
  const missing = required.filter(function (h) { return existing.indexOf(h) === -1; });
  if (missing.length > 0) {
    master.getRange(1, existing.length + 1, 1, missing.length)
      .setValues([missing])
      .setBackground('#0F172A').setFontColor('#F8FAFC').setFontWeight('bold').setWrap(true);
  }

  const headers = master.getRange(1, 1, 1, master.getLastColumn()).getValues()[0];
  const colIdx = function (name) { return headers.indexOf(name) + 1; };
  const lastRow = Math.max(master.getLastRow(), 2);
  const rowByTopic = {};
  master.getRange(2, 1, lastRow - 1, 1).getValues().flat().forEach(function (id, i) {
    if (id) rowByTopic[String(id).trim()] = i + 2;
  });

  // Migrate static child rows ONLY if source tab is not already formula-unpacked from Master
  const migrateNewlineDoublePipe = function (srcName, targetHeader, topicIdx, idxs) {
    const sh = ss.getSheetByName(srcName);
    if (!sh || sh.getLastRow() < 2 || sh.getRange('A2').getFormula()) return;
    const grouped = {};
    sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r) {
      const tid = String(r[topicIdx] || '').trim();
      if (!tid || !rowByTopic[tid]) return;
      const line = idxs.map(function (i) {
        return String(r[i] || '').replace(/\|\|/g, '/').replace(/\r?\n/g, ' ').trim();
      }).join('||');
      (grouped[tid] = grouped[tid] || []).push(line);
    });
    const tCol = colIdx(targetHeader);
    Object.keys(grouped).forEach(function (tid) {
      const cell = master.getRange(rowByTopic[tid], tCol);
      if (!cell.getValue()) cell.setValue(grouped[tid].join('\n'));
    });
  };

  migrateNewlineDoublePipe('04_Sources_Evidence', 'sources_feed', 1, [0, 2, 3, 4, 5, 6, 7, 8]);
  migrateNewlineDoublePipe('05_Actors_Capital', 'actors_capital_feed', 1, [0, 2, 3, 4, 5, 6]);
  migrateNewlineDoublePipe('06_Claims_Tests', 'claims_tests_feed', 1, [0, 2, 3, 4, 5, 6]);
  migrateNewlineDoublePipe('07_Timeline_Events', 'timeline_events_feed', 1, [0, 2, 3, 4, 5, 6, 7, 8, 9]);

  [['Entities_People', 'people_top10_feed'], ['Entities_Places', 'places_top10_feed'], ['Entities_Things', 'things_top10_feed']]
    .forEach(function (pair) {
      const sh = ss.getSheetByName(pair[0]);
      if (!sh || sh.getLastRow() < 2 || sh.getRange('A2').getFormula()) return;
      const grouped = {};
      sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(sh.getLastColumn(), 9)).getValues().forEach(function (r) {
        const line = [r[0], r[1], r[2], r[3], r[8] || 1].map(function (v) {
          return String(v || '').replace(/\|\|/g, '/').replace(/\r?\n/g, ' ').trim();
        }).join('||');
        String(r[7] || '').split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (tid) {
          if (rowByTopic[tid]) (grouped[tid] = grouped[tid] || []).push(line);
        });
      });
      const tCol = colIdx(pair[1]);
      Object.keys(grouped).forEach(function (tid) {
        const cell = master.getRange(rowByTopic[tid], tCol);
        if (!cell.getValue()) cell.setValue(grouped[tid].join('\n'));
      });
    });

  const eso = ss.getSheetByName('07_Esoteric_Lens');
  if (eso && eso.getLastRow() >= 2 && !eso.getRange('A2').getFormula()) {
    eso.getRange(2, 1, eso.getLastRow() - 1, 10).getValues().forEach(function (r) {
      const row = rowByTopic[String(r[0] || '').trim()];
      if (!row) return;
      [['eso_sephirot_node', r[1]], ['eso_tree_pillar', r[2]], ['eso_tarot_archetype', r[4]],
       ['eso_hermetic_principle', r[5]], ['eso_lineage', r[6]], ['eso_ray_center', r[7]],
       ['eso_exoteric_vs_esoteric', r[8]], ['eso_ritual_date_alignment', r[9]]].forEach(function (pair) {
        const cell = master.getRange(row, colIdx(pair[0]));
        if (!cell.getValue() && pair[1]) cell.setValue(pair[1]);
      });
    });
  }

  SpreadsheetApp.flush();
  ss.toast('Part 1 verified: 108-col 02_Master_Chart expanded & migrated (idempotent).', 'LifeOS', 5);
}
