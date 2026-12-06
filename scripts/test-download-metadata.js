'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { fullExport, viewSheet } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');
const baseFile = require('./_fixture').pastikanCurrentXlsx();
const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'tests', 'golden', 'fixtures', 'bosp-2026-sample.json'), 'utf8'));
const payload = {
  meta: {
    ...fixture.payload.meta,
    npsn: '20999999',
    namaSekolah: 'SD NEGERI TEST EXPORT',
    kecamatan: 'Kecamatan Uji',
    kabupaten: 'Kabupaten Uji',
    provinsi: 'Provinsi Uji'
  },
  periode: fixture.payload.periode,
  bku: fixture.payload.bku,
  bhp: fixture.payload.bhp
};

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function cellsByRow(result) {
  return Object.fromEntries((result.rows || []).map(row => [row.r, Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v]))]));
}

(async () => {
  const before = sha256(baseFile);
  const output = path.join(os.tmpdir(), `bosp-metadata-${process.pid}-${Date.now()}.xlsx`);
  try {
    await fullExport(payload, output, baseFile);
    const bku = cellsByRow(await viewSheet('BKU', 20, null, output));
    const bhp = cellsByRow(await viewSheet('BHP', 20, null, output));
    for (const rows of [bku, bhp]) {
      assert.strictEqual(rows[5].C, '20999999', 'NPSN harus berada di C5');
      assert.strictEqual(rows[6].C, 'SD NEGERI TEST EXPORT', 'nama sekolah harus berada di C6');
      assert.strictEqual(rows[7].C, 'Kecamatan Uji', 'kecamatan harus berada di C7');
      assert.strictEqual(rows[8].C, 'Kabupaten Uji', 'kabupaten harus berada di C8');
      assert.strictEqual(rows[9].C, 'Provinsi Uji', 'provinsi harus berada di C9');
      assert.strictEqual(rows[5].D || '', '', 'NPSN tidak boleh terduplikasi di D5');
    }
    assert.strictEqual(sha256(baseFile), before, 'template sumber tidak boleh berubah');
    console.log('Download metadata tests: PASS');
  } finally {
    try { fs.unlinkSync(output); } catch (_) { /* output sudah dibersihkan */ }
  }
})().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
