/**
 * ============================================================================
 * LIFE OS v3.0 — PULSECHAIN BLOCK EXPLORER IMPORTER (GOOGLE SHEETS + CSV READY)
 * File: scripts/gas/import_pulsechain_explorer_csvs.gs
 * Target Tab: ⛓️ PULSECHAIN_TX_LEDGER (in 💼 Portfolio_&_NetWorth_Brick)
 * ============================================================================
 * Bound Canonical Workbook ID: 1u2jk6I6-CetYR0_PRyDHcMBVekU0-InJvVskchWJJls
 * Supports BOTH native Google Spreadsheets (e.g., Drive-converted Blockscout
 * exports) AND raw CSV files via fallback Drive search, deduplicating across
 * all 3 owned PulseChain wallets by `pls_<ownerPrefix>_<txHash>` and sorting
 * chronologically by BlockNumber ascending.
 * ============================================================================
 */

const PULSE_PORTFOLIO_BRICK_ID = '1u2jk6I6-CetYR0_PRyDHcMBVekU0-InJvVskchWJJls';

const PULSE_CSV_TARGETS = [
  {
    fileId: '1__AMRmkkOnPtsBYKP931zhS4q5Hl8huW2sP8ggTF7_4',
    address: '0x8eF0cDd76818D55EfD2BACa386734C520263b5b3',
    fallbackName: 'Pulsechain_block_explorer_main.csv',
    walletLabel: 'MetaMask Main (0x8eF0...5b3)'
  },
  {
    fileId: '1-8gsef8pty2KEzuy3Ck-4IydFo0r_ihDHbSpK-molek',
    address: '0x7cEd5AF469a22eD8eF743C690252781e67Aa2c8c',
    fallbackName: 'Pulsechain_block_explorer_ledg.csv',
    walletLabel: 'Ledger Nano X (0x7cEd...2c8c)'
  },
  {
    fileId: '1GEUJzsqqzIkxyaMXML0ZXe2i4NzlLb5EDZKd3X1hKTE',
    address: '0x4D8aF6d5637D1c564556eebC3c13F0dea509b9F0',
    fallbackName: 'Pulsechain_block_explorer_meta.csv',
    walletLabel: 'MetaMask (0x4D8a...9F0)'
  }
];

const OWNED_PULSE_WALLETS = {
  '0x8ef0cdd76818d55efd2baca386734c520263b5b3': true,
  '0x7ced5af469a22ed8ef743c690252781e67aa2c8c': true,
  '0x4d8af6d5637d1c564556eebc3c13f0dea509b9f0': true
};

function importPulsechainExplorerCsvs() {
  const ss = resolvePortfolioBrickForPulse_();
  const sh = ss.getSheetByName('⛓️ PULSECHAIN_TX_LEDGER');
  if (!sh) throw new Error('Tab "⛓️ PULSECHAIN_TX_LEDGER" not found in ' + ss.getName());

  const existingKeys = {};
  const lastRow = sh.getLastRow();
  if (lastRow >= 7) {
    sh.getRange(7, 19, lastRow - 6, 1).getValues().flat().forEach(function (k) {
      const s = String(k || '').trim().toLowerCase();
      if (s) existingKeys[s] = true;
    });
  }

  const rowsToAdd = [];
  const filesProcessed = [];

  PULSE_CSV_TARGETS.forEach(function (cfg) {
    const file = findPulseSourceInDrive_(cfg);
    if (!file) {
      Logger.log('Skipped missing Drive file for ' + cfg.walletLabel);
      return;
    }
    filesProcessed.push(file.getName());

    const rawRows = readPulseSourceRows_(file);
    if (!rawRows || rawRows.length < 2) return;

    const hdr = rawRows[0].map(function (h) { return String(h || '').trim(); });
    const idx = {
      hash: hdr.indexOf('TxHash'),
      block: hdr.indexOf('BlockNumber'),
      ts: hdr.indexOf('UnixTimestamp'),
      from: hdr.indexOf('FromAddress'),
      to: hdr.indexOf('ToAddress'),
      contract: hdr.indexOf('ContractAddress'),
      type: hdr.indexOf('Type'),
      val: hdr.indexOf('Value'),
      fee: hdr.indexOf('Fee'),
      status: hdr.indexOf('Status'),
      err: hdr.indexOf('ErrCode'),
      curP: hdr.indexOf('CurrentPrice'),
      openP: hdr.indexOf('TxDateOpeningPrice'),
      closeP: hdr.indexOf('TxDateClosingPrice')
    };

    for (let r = 1; r < rawRows.length; r++) {
      const row = rawRows[r];
      const txHash = String(row[idx.hash] || '').trim();
      if (!txHash) continue;

      const fromAddr = String(row[idx.from] || '').trim();
      const toAddr = String(row[idx.to] || '').trim();
      const txType = String(row[idx.type] || '').trim().toUpperCase();
      const status = String(row[idx.status] || '').trim().toLowerCase();

      const fromLc = fromAddr.toLowerCase();
      const toLc = toAddr.toLowerCase();
      const ownerPrefix = OWNED_PULSE_WALLETS[fromLc]
        ? fromLc.slice(0, 8)
        : (OWNED_PULSE_WALLETS[toLc] ? toLc.slice(0, 8) : 'ext00000');

      const dedupeKey = 'pls_' + ownerPrefix + '_' + txHash.toLowerCase();
      if (existingKeys[dedupeKey]) continue;
      existingKeys[dedupeKey] = true;

      const valRaw = String(row[idx.val] !== undefined && row[idx.val] !== '' ? row[idx.val] : '0').trim();
      const feeRaw = String(row[idx.fee] !== undefined && row[idx.fee] !== '' ? row[idx.fee] : '0').trim();
      const valPls = (Number(valRaw) || 0) / 1e18;
      const feePls = (Number(feeRaw) || 0) / 1e18;

      let txRole = 'OUT_CONTRACT_OR_GAS';
      if (status && status !== 'ok') {
        txRole = 'ERROR_TX';
      } else if (OWNED_PULSE_WALLETS[fromLc] && OWNED_PULSE_WALLETS[toLc]) {
        txRole = 'INTERNAL_WALLET_MOVE';
      } else if (txType === 'IN') {
        txRole = 'IN_EXTERNAL';
      } else if (valPls > 0) {
        txRole = 'OUT_TRANSFER';
      }

      const openRaw = row[idx.openP];
      const closeRaw = row[idx.closeP];

      rowsToAdd.push([
        cfg.walletLabel,
        txHash,
        Number(row[idx.block] || 0),
        String(row[idx.ts] || '').trim(),
        fromAddr,
        toAddr,
        String(row[idx.contract] || '').trim(),
        txType,
        "'" + valRaw,
        "'" + feeRaw,
        String(row[idx.status] || '').trim(),
        String(row[idx.err] || '').trim(),
        Number(row[idx.curP] || 0),
        openRaw !== '' && openRaw !== null && openRaw !== undefined ? Number(openRaw) : '',
        closeRaw !== '' && closeRaw !== null && closeRaw !== undefined ? Number(closeRaw) : '',
        valPls,
        feePls,
        txRole,
        dedupeKey
      ]);
    }
  });

  if (rowsToAdd.length > 0) {
    rowsToAdd.sort(function (a, b) { return Number(a[2]) - Number(b[2]); });
    const startRow = findNextPulseRow_(sh);
    const neededRows = startRow + rowsToAdd.length + 50;
    if (sh.getMaxRows() < neededRows) {
      sh.insertRowsAfter(sh.getMaxRows(), neededRows - sh.getMaxRows());
    }
    sh.getRange(startRow, 1, rowsToAdd.length, 19).setValues(rowsToAdd);
    sh.getRange(startRow, 16, rowsToAdd.length, 2).setNumberFormat('#,##0.000000');
  }

  const report = {
    status: 'PULSECHAIN_CSVS_IMPORTED',
    filesProcessed: filesProcessed,
    appendedRows: rowsToAdd.length
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

function readPulseSourceRows_(file) {
  if (file.getMimeType() === MimeType.GOOGLE_SHEETS) {
    const srcSs = SpreadsheetApp.openById(file.getId());
    return srcSs.getSheets()[0].getDataRange().getValues();
  }
  return Utilities.parseCsv(file.getBlob().getDataAsString('UTF-8'));
}

function resolvePortfolioBrickForPulse_() {
  const propId = PropertiesService.getScriptProperties().getProperty('PORTFOLIO_BRICK_ID') || PULSE_PORTFOLIO_BRICK_ID;
  if (propId) {
    try { return SpreadsheetApp.openById(propId); } catch (e) {}
  }
  const files = DriveApp.searchFiles(
    'title = "💼 Portfolio_&_NetWorth_Brick" and mimeType = "application/vnd.google-apps.spreadsheet" and trashed = false'
  );
  if (files.hasNext()) {
    return SpreadsheetApp.openById(files.next().getId());
  }
  throw new Error('Could not locate "💼 Portfolio_&_NetWorth_Brick" in Google Drive.');
}

function findPulseSourceInDrive_(cfg) {
  if (cfg.fileId) {
    try { return DriveApp.getFileById(cfg.fileId); } catch (e) {}
  }
  let it = DriveApp.searchFiles('title = "' + cfg.fallbackName + '" and trashed = false');
  if (it.hasNext()) return it.next();

  it = DriveApp.searchFiles('title contains "Pulsechain" and title contains "' + cfg.address + '" and trashed = false');
  if (it.hasNext()) return it.next();

  return null;
}

function findNextPulseRow_(sh) {
  const lr = sh.getLastRow();
  if (lr < 7) return 7;
  const hashes = sh.getRange(7, 2, lr - 6, 1).getValues().flat();
  for (let i = hashes.length - 1; i >= 0; i--) {
    if (String(hashes[i] || '').trim() !== '') {
      return 7 + i + 1;
    }
  }
  return 7;
}
