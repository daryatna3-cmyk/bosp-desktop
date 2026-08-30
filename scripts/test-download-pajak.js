'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { compute } = require('../lib/engine');
const { fullExport, viewSheet } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');
const baseFile = path.join(ROOT, 'template', 'current.xlsx');
const masterRows = [{ r: 10, cells: [
  { c: 'B', v: '20999999' }, { c: 'C', v: 'SD NEGERI TEST EXPORT' }, { c: 'F', v: 'Kecamatan Uji' }
] }];
const payload = {
  periode: 'Januari s/d Juni 2026',
  meta: { npsn: '20999999', namaSekolah: 'SD NEGERI TEST EXPORT', kecamatan: 'Kecamatan Uji', kabupaten: 'Kabupaten Uji', provinsi: 'Provinsi Uji' },
  bku: [
    { tanggal: '01-01-2026', uraian: 'Saldo Bank', penerimaan: '0', pengeluaran: '0', saldo: '1.000.000', kodeRekening: '', nomorBukti: '' },
    { tanggal: '02-01-2026', uraian: 'Terima Dana BOSP', penerimaan: '9.000.000', pengeluaran: '0', saldo: '10.000.000', kodeRekening: '', nomorBukti: '' },
    { tanggal: '03-01-2026', uraian: 'Belanja ATK', penerimaan: '0', pengeluaran: '1.500.000', saldo: '8.500.000', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'B-001' },
    { tanggal: '04-01-2026', uraian: 'Terima PPN', penerimaan: '150.000', pengeluaran: '0', saldo: '8.350.000', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'B-001' }
  ],
  bhp: []
};

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function cellsByRow(result) {
  return Object.fromEntries((result.rows || []).map(row => [row.r, Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v]))]));
}

(async () => {
  const before = sha256(baseFile);
  const output = path.join(os.tmpdir(), `bosp-pajak-${process.pid}-${Date.now()}.xlsx`);
  try {
    const computed = await compute(payload, masterRows);
    assert.ok(Object.keys(computed.overrides.PAJAK || {}).length > 0, 'engine harus menghasilkan override PAJAK');
    await fullExport(payload, output, baseFile, computed.overrides.PAJAK);
    const pajak = cellsByRow(await viewSheet('PAJAK', 20, null, output));
    assert.strictEqual(pajak[4].A, '20999999');
    assert.strictEqual(pajak[4].B, 'SD NEGERI TEST EXPORT');
    assert.strictEqual(pajak[4].C, '04-01-2026');
    assert.strictEqual(pajak[4].E, '5.1.02.01.01.0001');
    assert.strictEqual(pajak[4].F, 'B-001');
    assert.strictEqual(pajak[4].G, 'Terima PPN');
    assert.strictEqual(Number(pajak[4].H), 1500000);
    assert.strictEqual(Number(pajak[4].I), 150000);
    assert.strictEqual(sha256(baseFile), before, 'template sumber tidak boleh berubah');
    console.log('Download PAJAK tests: PASS');
  } finally {
    try { fs.unlinkSync(output); } catch (_) { /* output sudah dibersihkan */ }
  }
})().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
