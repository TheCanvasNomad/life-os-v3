/**
 * ============================================================================
 * LIFE OS v3.3 — BIO_CORE 5-TAB SYMBIOSIS & CLOSED-LOOP WIRING ENGINE
 * File: sync_bio_core_5tab_symbiosis.gs
 * Target Workbook: LifeOS :: Brick :: BIO_CORE (ID: 1EecdB1CnjvaR6C7zx9mTVMx7M-vSIMOUgd3lMlEPmEA)
 * Hardened Edition (Schema 3.3.0):
 *   - Aligned to Law 8 unmerged 15-column 🌳 SKILL_TREE KPI layout
 *     (A3=Active_Bio_Skills, B3=Top_Skill, C3=Mean_Level, D3=Total_XP, E3=Gauntlets, F3=Proof, M3=Rubric_Pct, O3=NOW())
 *   - Locks single-source-of-truth XP parity (🧬 SKILL_TAXONOMY_MATRIX!F3) across all 5 tabs + CALCULATIONS + SIGNALS_OUT
 *   - Locks Proof Score parity (⚖️ SCORING_ENGINE!F3) across Skill Tree, Lexicon, Calculations & SIGNALS_OUT
 *   - Uses COUNTIF(...,"?*") for accurate active counts & live =NOW() timestamps
 *   - Runs a full cell-by-cell formula-error & parity audit across all 5 tabs
 * ============================================================================
 */

const BIO_SYMBIOSIS_CFG = {
  TITLE_HINTS: [
    'LifeOS :: Brick :: BIO_CORE',
    'LifeOS :: Brick :: BIO_Core',
    'BIO_CORE'
  ],
  PROP_KEY: 'BIO_CORE_ID',
  HUB_HINTS: [
    'LifeOS :: Core :: Feed_Hub',
    'LifeOS_feed_hub'
  ],
  HUB_PROP_KEY: 'LIFEOS_HUB_ID',
  SCHEMA_VERSION: '3.3.0',
  TABS: {
    TREE: '🌳 SKILL_TREE',
    TAX: '🧬 SKILL_TAXONOMY_MATRIX',
    RUB: '📐 RUBRIC_GENERATOR',
    LEX: '📖 LEXICON',
    ENG: '⚖️ SCORING_ENGINE',
    CALC: 'CALCULATIONS',
    OUT: 'SIGNALS_OUT'
  }
};

function enforceBioCore5TabSymbiosis() {
  const ss = resolveBioSymbiosisWorkbook_();
  const nowStr = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd HH:mm:ss');

  ensureAll5BioTabsExist_(ss);

  const rubLog = wireRubricGeneratorSymbiosis_(ss);
  const taxLog = wireSkillTaxonomySymbiosis_(ss);
  const treeLog = wireSkillTreeSymbiosis_(ss);
  const engLog = wireScoringEngineSymbiosis_(ss);
  const lexLog = wireLexiconSymbiosis_(ss);
  const outLog = wireCalculationsAndSignalsSymbiosis_(ss);

  SpreadsheetApp.flush();

  const audit = auditBioCore5TabSymbiosis_(ss);

  const report = {
    status: audit.allClean ? 'BIO_CORE_5_TAB_SYMBIOSIS_LOCKED' : 'BIO_CORE_SYMBIOSIS_NEEDS_ATTENTION',
    workbook: ss.getName(),
    schemaVersion: BIO_SYMBIOSIS_CFG.SCHEMA_VERSION,
    timestampUtc: nowStr,
    wiring: {
      rubricGenerator: rubLog,
      skillTaxonomy: taxLog,
      skillTree: treeLog,
      scoringEngine: engLog,
      lexicon: lexLog,
      calculationsAndSignals: outLog
    },
    symbiosisAudit: audit
  };

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function ensureAll5BioTabsExist_(ss) {
  if (!ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TAX) && typeof globalThis.buildExpandedBioTaxonomyTab_ === 'function') {
    globalThis.buildExpandedBioTaxonomyTab_(ss);
  }
  if (!ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.RUB) && typeof globalThis.buildExpandedBioRubricTab_ === 'function') {
    globalThis.buildExpandedBioRubricTab_(ss);
  }
  if (!ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TREE) && typeof globalThis.buildBeautifiedBioSkillTree_ === 'function') {
    globalThis.buildBeautifiedBioSkillTree_(ss);
  }
  if (!ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.ENG) && typeof globalThis.buildExpandedBioScoringEngineTab_ === 'function') {
    globalThis.buildExpandedBioScoringEngineTab_(ss);
  }
  if (!ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.LEX) && typeof globalThis.buildExpandedBioLexiconTab_ === 'function') {
    globalThis.buildExpandedBioLexiconTab_(ss);
  }
}

function wireRubricGeneratorSymbiosis_(ss) {
  const rub = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.RUB);
  if (!rub) throw new Error('Missing tab: 📐 RUBRIC_GENERATOR');

  rub.getRange('A3').setFormula('=COUNTIF(B6:B50,"?*")');
  rub.getRange('B3').setFormula('=COUNTIF(I6:I50,"VERIFIED")');
  rub.getRange('C3').setFormula('=A3-B3');
  rub.getRange('D3').setFormula('=SUM(J6:J50)');
  rub.getRange('E3').setFormula('=IFERROR(ROUND((B3/MAX(1,A3))*100,1),0)');
  rub.getRange('I3').setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)');
  rub.getRange('J3').setFormula('=D3+I3');
  rub.getRange('K3').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  const lr = rub.getLastRow();
  for (let r = 6; r <= lr; r++) {
    const skillVal = String(rub.getRange(r, 2).getValue() || '').trim();
    if (!skillVal) continue;
    rub.getRange(r, 10).setFormula('=IF(UPPER(TRIM(I' + r + '))="VERIFIED",ROUND(G' + r + '*$G$3*H' + r + ',0),0)');
  }

  return 'Synced KPI strip & ' + Math.max(0, lr - 5) + ' rubric row XP formulas';
}

function wireSkillTaxonomySymbiosis_(ss) {
  const tax = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TAX);
  if (!tax) throw new Error('Missing tab: 🧬 SKILL_TAXONOMY_MATRIX');

  tax.getRange('A3').setFormula('=COUNTIF(B6:B15,"?*")');
  tax.getRange('B3').setFormula('=SUM(H6:H15)');
  tax.getRange('C3').setFormula('=SUM(I6:I15)');
  tax.getRange('D3').setFormula('=SUM(J6:J15)');
  tax.getRange('E3').setFormula('=SUM(K6:K15)');
  tax.getRange('F3').setFormula('=SUM(L6:L15)');
  tax.getRange('G3').setFormula('=IFERROR(ROUND(AVERAGE(L6:L13),0),0)');
  tax.getRange('H3').setFormula('=COUNTIF(G6:G13,">=0")&"/8"');
  tax.getRange('I3').setFormula('=IFERROR(INDEX(B6:B13,MATCH(MAX(L6:L13),L6:L13,0)),"")');
  tax.getRange('J3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)');
  tax.getRange('K3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
  tax.getRange('L3').setValue(BIO_SYMBIOSIS_CFG.SCHEMA_VERSION);
  tax.getRange('M3').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  for (let r = 6; r <= 15; r++) {
    tax.getRange(r, 10).setFormula(
      '=IF(B' + r + '="","",IFERROR(SUMIFS(\'📐 RUBRIC_GENERATOR\'!$J$6:$J$50,\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED"),0))'
    );
    tax.getRange(r, 12).setFormula(
      '=IF(B' + r + '="","",H' + r + '+I' + r + '+J' + r + '+K' + r + ')'
    );
    tax.getRange(r, 13).setFormula(
      '=IF(B' + r + '="","",IFERROR(L' + r + '/MAX(1,$F$3),0))'
    );
  }

  return 'Synced Taxonomy Rubric XP (J6:J15), Grand Total XP (F3), Engine Score (J3) & Proof Score (K3)';
}

function wireSkillTreeSymbiosis_(ss) {
  const tree = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TREE);
  if (!tree) throw new Error('Missing tab: 🌳 SKILL_TREE');

  // Law 8 unmerged 15-column KPI strip coordinates
  tree.getRange('A3').setFormula('=COUNTIF(B6:B15,"?*")');
  tree.getRange('B3').setFormula('=IFERROR(INDEX(B6:B13,MATCH(MAX(D6:D13),D6:D13,0)),"")');
  tree.getRange('C3').setFormula('=IFERROR(ROUND(AVERAGE(C6:C13),2),0)');
  tree.getRange('D3').setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,SUM(D6:D15))');
  tree.getRange('E3').setFormula('=SUMPRODUCT(--(G6:L13=TRUE))&"/"&(COUNTIF(B6:B13,"?*")*6)');
  tree.getRange('F3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
  tree.getRange('M3').setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!E3,0)');
  tree.getRange('N3').setValue(BIO_SYMBIOSIS_CFG.SCHEMA_VERSION);
  tree.getRange('O3').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  const bloomStages = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'];
  const bloomXpGates = [25, 100, 400, 900, 1600, 2500];

  for (let r = 6; r <= 15; r++) {
    tree.getRange(r, 2).setFormula('=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r);
    tree.getRange(r, 3).setFormula('=IF(B' + r + '="","",MIN(10,FLOOR(SQRT(MAX(0,D' + r + ')/100))))');
    tree.getRange(r, 4).setFormula('=IF(B' + r + '="","",IFERROR(XLOOKUP(B' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0))');
    tree.getRange(r, 5).setFormula('=IF(B' + r + '="","",IF(C' + r + '>=10,10000,100*((C' + r + '+1)^2)))');
    tree.getRange(r, 6).setFormula(
      '=IF(B' + r + '="","",LET(flr,100*(C' + r + '^2),nxt,E' + r + ',pct,IF(C' + r + '>=10,100,MIN(100,MAX(0,ROUND(((D' + r + '-flr)/MAX(1,nxt-flr))*100,1)))),clr,IF(C' + r + '>=3,"#059669",IF(C' + r + '>=1,"#2563EB","#D97706")),SPARKLINE(pct,{"charttype","bar";"max",100;"color1",clr})))'
    );

    for (let b = 0; b < 6; b++) {
      const col = 7 + b;
      const stage = bloomStages[b];
      const xpGate = bloomXpGates[b];
      tree.getRange(r, col).setFormula(
        '=IF(B' + r + '="","",OR(D' + r + '>=' + xpGate + ',COUNTIFS(\'📐 RUBRIC_GENERATOR\'!$B$6:$B$50,B' + r + ',\'📐 RUBRIC_GENERATOR\'!$D$6:$D$50,"' + stage + '",\'📐 RUBRIC_GENERATOR\'!$I$6:$I$50,"VERIFIED")>0))'
      );
    }

    tree.getRange(r, 13).setFormula('=IF(B' + r + '="","",COUNTIF(G' + r + ':L' + r + ',TRUE)&"/6")');
    tree.getRange(r, 14).setFormula('=IF(B' + r + '="","",IF(L' + r + ',"SOVEREIGN_MASTER",IF(C' + r + '>=3,"ADEPT",IF(C' + r + '>=1,"PRACTITIONER","NOVICE"))))');
  }

  return 'Synced 10 Skill Tree rows with Taxonomy XP & dual-trigger Rubric Bloom gates';
}

function wireScoringEngineSymbiosis_(ss) {
  const eng = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.ENG);
  if (!eng) throw new Error('Missing tab: ⚖️ SCORING_ENGINE');

  eng.getRange('D11').setFormula(
    '=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.5)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.5),1),0)'
  );
  eng.getRange('E11').setFormula('=MIN(100,MAX(0,IFERROR(VALUE(D11),0)))');
  eng.getRange('F11').setFormula('=ROUND(C11*E11,2)');

  eng.getRange('A3').setFormula('=IFERROR(ROUND(MIN(100,MAX(0,SUM(F6:F11)+E14)),1),0)');
  eng.getRange('B3').setFormula('=IFERROR(ROUND(SUM(C6:C11),2),1)');
  eng.getRange('E3').setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)');
  eng.getRange('F3').setFormula(
    '=IFERROR(ROUND((\'📐 RUBRIC_GENERATOR\'!$E$3*0.40)+(MIN(100,AVERAGE(\'🌳 SKILL_TREE\'!C6:C13)*20)*0.25)+(A3*0.35),1),0)'
  );
  eng.getRange('G3').setFormula('=IFERROR(VALUE(XLOOKUP("BIO_READINESS_SCORE",SIGNALS_OUT!$A$2:$A$35,SIGNALS_OUT!$F$2:$F$35,0)),0)');
  eng.getRange('H3').setValue(BIO_SYMBIOSIS_CFG.SCHEMA_VERSION);
  eng.getRange('I3').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  return 'Synced Scoring Engine Component 6, Local_Skill_XP (E3) & Local_Proof_Score (F3)';
}

function wireLexiconSymbiosis_(ss) {
  const lex = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.LEX);
  if (!lex) throw new Error('Missing tab: 📖 LEXICON');

  lex.getRange('A3').setFormula('=COUNTIF(A6:A100,"?*")');
  lex.getRange('B3').setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)');
  lex.getRange('C3').setFormula('=IFERROR(\'📐 RUBRIC_GENERATOR\'!D3,0)');
  lex.getRange('D3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
  lex.getRange('E3').setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!A3,0)');
  lex.getRange('F3').setValue(BIO_SYMBIOSIS_CFG.SCHEMA_VERSION);
  lex.getRange('G3').setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  for (let r = 6; r <= 13; r++) {
    lex.getRange(r, 1).setFormula('=\'🧬 SKILL_TAXONOMY_MATRIX\'!B' + r);
    lex.getRange(r, 3).setFormula(
      '=IFERROR(XLOOKUP(A' + r + ',\'🧬 SKILL_TAXONOMY_MATRIX\'!$B$6:$B$15,\'🧬 SKILL_TAXONOMY_MATRIX\'!$L$6:$L$15,0),0)'
    );
    lex.getRange(r, 5).setFormula(
      '=IFERROR("Lvl "&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$C$6:$C$15,0)&" ("&XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$M$6:$M$15,"0/6")&")","Lvl 0")'
    );
    lex.getRange(r, 6).setFormula(
      '=IFERROR(XLOOKUP(A' + r + ',\'🌳 SKILL_TREE\'!$B$6:$B$15,\'🌳 SKILL_TREE\'!$N$6:$N$15,"NOVICE"),"NOVICE")'
    );
  }

  return 'Synced Lexicon KPI rollups & 8 skill rows with Taxonomy, Skill Tree & Scoring Engine';
}

function wireCalculationsAndSignalsSymbiosis_(ss) {
  const calc = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.CALC);
  if (calc && calc.getLastRow() >= 1) {
    const colA = calc.getRange(1, 1, calc.getLastRow(), 1).getValues().flat().map(function (v) { return String(v || '').trim(); });
    for (let i = 0; i < colA.length; i++) {
      if (colA[i] === 'BIO_CORE_SKILL_XP_TOTAL') {
        calc.getRange(i + 1, 2).setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)');
      } else if (colA[i] === 'BIO_CORE_AVG_SKILL_LEVEL') {
        calc.getRange(i + 1, 2).setFormula('=IFERROR(\'🌳 SKILL_TREE\'!C3,0)');
      } else if (colA[i] === 'BIO_CORE_PROOF_SCORE') {
        calc.getRange(i + 1, 2).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)');
      }
    }
  }

  const out = ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.OUT);
  if (out && out.getLastRow() >= 2) {
    const keys = out.getRange(2, 1, out.getLastRow() - 1, 1).getValues().flat().map(function (v) { return String(v || '').trim(); });

    const idxXp = keys.indexOf('BIO_CORE_SKILL_XP');
    if (idxXp !== -1) {
      const r = idxXp + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'🧬 SKILL_TAXONOMY_MATRIX\'!F3,0)').setNumberFormat('#,##0');
      out.getRange(r, 6).setFormula('=IFERROR(MIN(100,ROUND(E' + r + '/40,1)),0)').setNumberFormat('0.0');
      out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }

    const idxProof = keys.indexOf('BIO_CORE_PROOF_SCORE');
    if (idxProof !== -1) {
      const r = idxProof + 2;
      out.getRange(r, 5).setFormula('=IFERROR(\'⚖️ SCORING_ENGINE\'!F3,0)').setNumberFormat('0.0');
      out.getRange(r, 6).setFormula('=E' + r).setNumberFormat('0.0');
      out.getRange(r, 8).setFormula('=NOW()').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
  }

  return 'Synced CALCULATIONS & SIGNALS_OUT (BIO_CORE_SKILL_XP & BIO_CORE_PROOF_SCORE)';
}

function auditBioCore5TabSymbiosis_(ss) {
  const tabNames = [
    BIO_SYMBIOSIS_CFG.TABS.TREE,
    BIO_SYMBIOSIS_CFG.TABS.TAX,
    BIO_SYMBIOSIS_CFG.TABS.RUB,
    BIO_SYMBIOSIS_CFG.TABS.LEX,
    BIO_SYMBIOSIS_CFG.TABS.ENG
  ];

  const errorTokens = ['#REF!', '#NAME?', '#N/A', '#VALUE!', '#ERROR!', '#DIV/0!', 'Err:'];
  const tabSummaries = {};
  const formulaErrors = [];

  tabNames.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) {
      formulaErrors.push({ tab: name, cell: 'N/A', error: 'MISSING_TAB' });
      return;
    }
    const lr = sh.getLastRow();
    const lc = sh.getLastColumn();
    const vals = (lr >= 1 && lc >= 1) ? sh.getRange(1, 1, lr, lc).getDisplayValues() : [];
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const text = String(vals[r][c] || '');
        for (let e = 0; e < errorTokens.length; e++) {
          if (text.indexOf(errorTokens[e]) !== -1) {
            formulaErrors.push({
              tab: name,
              cell: sh.getRange(r + 1, c + 1).getA1Notation(),
              value: text
            });
            break;
          }
        }
      }
    }
    tabSummaries[name] = { rows: lr, cols: lc };
  });

  const taxXp = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TAX).getRange('F3').getValue() || 0);
  const treeXp = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TREE).getRange('D3').getValue() || 0);
  const engXp = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.ENG).getRange('E3').getValue() || 0);
  const lexXp = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.LEX).getRange('B3').getValue() || 0);
  const rubXp = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.RUB).getRange('I3').getValue() || 0);

  const engProof = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.ENG).getRange('F3').getValue() || 0);
  const treeProof = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.TREE).getRange('F3').getValue() || 0);
  const lexProof = Number(ss.getSheetByName(BIO_SYMBIOSIS_CFG.TABS.LEX).getRange('D3').getValue() || 0);

  const xpParity = (taxXp === treeXp && treeXp === engXp && engXp === lexXp && lexXp === rubXp);
  const proofParity = (Math.abs(engProof - treeProof) < 0.05 && Math.abs(engProof - lexProof) < 0.05);

  return {
    allClean: (formulaErrors.length === 0 && xpParity && proofParity),
    xpParityLocked: xpParity,
    xpAcrossAll5Tabs: {
      taxonomyF3: taxXp,
      skillTreeD3: treeXp,
      scoringEngineE3: engXp,
      lexiconB3: lexXp,
      rubricGeneratorI3: rubXp
    },
    proofScoreParityLocked: proofParity,
    proofScoreAcrossTabs: {
      scoringEngineF3: engProof,
      skillTreeF3: treeProof,
      lexiconD3: lexProof
    },
    formulaErrors: formulaErrors,
    tabsInspected: tabSummaries
  };
}

function resolveBioSymbiosisWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty(BIO_SYMBIOSIS_CFG.PROP_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) {}
  }
  for (let i = 0; i < BIO_SYMBIOSIS_CFG.TITLE_HINTS.length; i++) {
    const hint = BIO_SYMBIOSIS_CFG.TITLE_HINTS[i];
    const it = DriveApp.searchFiles(
      'title = "' + hint.replace(/"/g, '\\"') + '" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
    );
    if (it.hasNext()) return SpreadsheetApp.openById(it.next().getId());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active && active.getName().toUpperCase().indexOf('BIO') !== -1) return active;
  throw new Error('Could not locate LifeOS :: Brick :: BIO_CORE.');
}
