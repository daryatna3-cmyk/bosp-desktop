'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const JSZip = require('jszip');
const os = require('os');
const path = require('path');
const { fullExport } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');
const baseFile = path.join(ROOT, 'template', 'current.xlsx');
const payload = {
  periode: 'Januari s/d Juni 2026',
  meta: {
    npsn: '20999999',
    namaSekolah: 'SD NEGERI TEST FORMULA',
    kecamatan: 'Kecamatan Uji',
    kabupaten: 'Kabupaten Uji',
    provinsi: 'Provinsi Uji'
  },
  bku: [{ tanggal: '01-01-2026', uraian: 'Saldo Bank', penerimaan: 0, pengeluaran: 0, saldo: 1000000 }],
  bhp: [{
    tanggal: '04-01-2026',
    uraian: 'Kertas A4',
    jumlah: '10',
    hargaSatuan: '25.000',
    realisasi: '250.000',
    kodeRekening: '5.1.02.01.01.0001',
    nomorBukti: 'BHP-001',
    kdjns: 'SHOULD-NOT-REPLACE-FORMULA'
  }]
};

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function cellXml(sheetXml, ref) {
  const escaped = ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp('<c r="' + escaped + '"[^>]*>[\\s\\S]*?<\\/c>').exec(sheetXml);
  assert.ok(match, `cell ${ref} harus ada`);
  return match[0];
}

(async () => {
  const before = sha256(baseFile);
  const output = path.join(os.tmpdir(), `bosp-formula-safety-${process.pid}-${Date.now()}.xlsx`);
  try {
    await fullExport(payload, output, baseFile, {});
    const zip = await JSZip.loadAsync(fs.readFileSync(output));
    const bhpXml = await zip.file('xl/worksheets/sheet11.xml').async('string');
    const workbookXml = await zip.file('xl/workbook.xml').async('string');

    const b12 = cellXml(bhpXml, 'B12');
    const b13 = cellXml(bhpXml, 'B13');
    assert.ok(/<f[^>]*t="shared"[^>]*ref="B12:B75"[^>]*si="0"[^>]*>LEFT\(G12,11\)<\/f>/.test(b12), 'B12 master shared formula harus dipertahankan');
    assert.ok(/<f[^>]*t="shared"[^>]*si="0"\s*\/><\/f>|<f[^>]*t="shared"[^>]*si="0"\s*\/>/.test(b13), 'B13 child shared formula harus dipertahankan');
    assert.ok(!b12.includes('SHOULD-NOT-REPLACE-FORMULA'), 'kdjns tidak boleh menggantikan formula B12');

    for (const [ref, formula, cached] of [
      ['C5', 'BKU!C5', '20999999'],
      ['C6', 'BKU!C6', 'SD NEGERI TEST FORMULA'],
      ['C7', 'BKU!C7', 'Kecamatan Uji'],
      ['C8', 'BKU!C8', 'Kabupaten Uji'],
      ['C9', 'BKU!C9', 'Provinsi Uji']
    ]) {
      const cell = cellXml(bhpXml, ref);
      assert.ok(cell.includes('<f>' + formula + '</f>'), `${ref} harus tetap formula link`);
      assert.ok(cell.includes('<v>' + cached + '</v>'), `${ref} harus memiliki cached value terbaru`);
    }

    const calcPr = /<calcPr\b[^>]*\/>/.exec(workbookXml);
    assert.ok(calcPr, 'calcPr harus tetap valid dan self-closing');
    assert.ok(/calcMode="auto"/.test(calcPr[0]), 'calcMode harus auto');
    assert.ok(/fullCalcOnLoad="1"/.test(calcPr[0]), 'fullCalcOnLoad harus aktif');
    assert.ok(/forceFullCalc="1"/.test(calcPr[0]), 'forceFullCalc harus aktif');
    assert.strictEqual(sha256(baseFile), before, 'template sumber tidak boleh berubah');
    console.log('Download formula safety tests: PASS');
  } finally {
    try { fs.unlinkSync(output); } catch (_) { /* output sudah dibersihkan */ }
  }
})().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
