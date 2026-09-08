'use strict';
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { parsePdf } = require('../lib/parser');
const { compute } = require('../lib/engine');
const { viewSheet, fullExport } = require('../lib/xlsx-ops');

(async () => {
  const root = path.join(__dirname, '..');
  const pdf = await parsePdf(fs.readFileSync(path.join(root, 'sample', 'SAMPEL BKU SIDA.pdf')));
  const master = await viewSheet('DAFTAR SEKOLAH', 3000, null, path.join(root, 'template', 'current.xlsx'));
  const computed = await compute(pdf, master.rows || []);
  assert.ok(Object.keys(computed.overrides.PAJAK || {}).length > 0, 'fixture PAJAK overrides harus ada');
  assert.ok(Object.keys(computed.overrides.RO || {}).length > 0, 'fixture RO overrides harus ada');

  const out = path.join(os.tmpdir(), `bosp-admin-export-${Date.now()}.xlsx`);
  try {
    await fullExport({
      ...pdf,
      metadata: { admin_export: true, admin_mode: 'SCHOOL', school_count: 1 },
      adminSchools: [{ npsn: pdf.meta.npsn, nama: pdf.meta.namaSekolah, kecamatan: pdf.meta.kecamatan }]
    }, out, path.join(root, 'template', 'current.xlsx'), {}, {
      pajakBySchool: [{ overrides: computed.overrides.PAJAK, rowOffset: 0 }],
      roBySchool: [{ overrides: computed.overrides.RO }]
    });

    const bku = await viewSheet('BKU', 25, null, out);
    const pajak = await viewSheet('PAJAK', 12, null, out);
    const ro = await viewSheet('RO', 12, null, out);
    const cell = (rows, row, col) => rows.find(item => item.r === row)?.cells.find(item => item.c === col)?.v;
    assert.equal(cell(bku.rows, 12, 'A'), String(pdf.meta.npsn), 'BKU kolom A NPSN harus terisi');
    assert.equal(cell(pajak.rows, 4, 'A'), String(pdf.meta.npsn), 'PAJAK harus membawa data engine');
    assert.equal(cell(ro.rows, 3, 'A'), String(pdf.meta.npsn), 'RO harus menyalin blok sekolah');
    assert.ok(String(cell(ro.rows, 3, 'F') || '').length > 0, 'RO nilai JML harus terisi');

    const multiOut = path.join(os.tmpdir(), `bosp-admin-export-multi-${Date.now()}.xlsx`);
    try {
      await fullExport({
        ...pdf,
        metadata: { admin_export: true, admin_mode: 'KECAMATAN', school_count: 2 },
        adminSchools: [
          { npsn: String(pdf.meta.npsn), nama: pdf.meta.namaSekolah, kecamatan: pdf.meta.kecamatan },
          { npsn: '20239999', nama: 'SD NEGERI UJI KEDUA', kecamatan: pdf.meta.kecamatan }
        ]
      }, multiOut, path.join(root, 'template', 'current.xlsx'), {}, {
        pajakBySchool: [
          { overrides: computed.overrides.PAJAK, rowOffset: 0 },
          { overrides: computed.overrides.PAJAK, rowOffset: 1360 }
        ],
        roBySchool: [{ overrides: computed.overrides.RO }, { overrides: computed.overrides.RO }]
      });
      const multiRo = await viewSheet('RO', 10000, null, multiOut);
      const npsns = multiRo.rows.map(row => row.cells.find(item => item.c === 'A')?.v).filter(Boolean);
      assert.ok(npsns.includes(String(pdf.meta.npsn)), 'RO blok sekolah pertama harus ada');
      assert.ok(npsns.includes('20239999'), 'RO blok sekolah kedua harus disalin');
    } finally {
      try { fs.unlinkSync(multiOut); } catch (_) {}
    }
    console.log('Admin full export fix tests: PASS');
  } finally {
    try { fs.unlinkSync(out); } catch (_) {}
  }
})().catch(error => { console.error(error.stack || error); process.exit(1); });
