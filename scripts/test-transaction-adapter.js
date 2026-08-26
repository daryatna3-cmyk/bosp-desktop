'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const contract = require('../lib/transaction-dataset-contract');
const supabaseSource = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');
const adapter = require('../lib/supabase');

assert.strictEqual(typeof adapter.getOrCreatePeriod, 'function');
assert.strictEqual(typeof adapter.getTransactionDataset, 'function');
assert.strictEqual(typeof adapter.replaceTransactionDataset, 'function');
assert.deepStrictEqual(contract.normalizeRows([{ description: 'x', income: '12', sourceRow: 2 }], 'BKU'), [{ tanggal: null, kode_kegiatan: null, kode_rekening: null, nomor_bukti: null, uraian: 'x', penerimaan: 12, pengeluaran: 0, saldo: null, source_row: 2 }]);
assert.strictEqual(contract.normalizeRows([{ date: '22-04-2026', kodeKegiatan: '08.04.13.', nomorBukti: 'BNU01', description: 'Terima PPN' }], 'BKU')[0].nomor_bukti, 'BNU01');
assert.deepStrictEqual(contract.normalizeRows([{ description: 'x', quantity: '3', hargaSatuan: '4' }], 'BHP'), [{ tanggal: null, kode_kegiatan: null, kode_rekening: null, nomor_bukti: null, id_barang: null, uraian: 'x', jumlah: 3, harga_satuan: 4, realisasi: 0, source_row: null }]);
assert.throws(() => contract.normalizeRows(null, 'BKU'), /ROWS_MUST_BE_ARRAY/);
assert.throws(() => contract.normalizeRows([null], 'BKU'), /ROW_INVALID/);
assert.throws(() => contract.normalizeRows([], 'RO'), /DATASET_TYPE_INVALID/);
assert.ok(supabaseSource.includes("request('bosp_periods'"));
assert.ok(supabaseSource.includes("request('transaction_datasets'"));
assert.ok(supabaseSource.includes("request('rpc/replace_transaction_dataset'"));
assert.ok(supabaseSource.includes("dataset_id: `eq.${dataset.id}`"));
assert.ok(!supabaseSource.includes('_private'));
console.log('Transaction adapter tests: PASS');
