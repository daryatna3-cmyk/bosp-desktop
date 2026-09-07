const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { compute } = require('../lib/engine');
const { viewSheet } = require('../lib/xlsx-ops');

(async () => {
  const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'tests', 'golden', 'fixtures', 'bosp-2026-sample.json'), 'utf8'));
  const template = path.join(__dirname, '..', 'template', 'Template Kertas Kerja BOSP.xlsx');
  const master = (await viewSheet('DAFTAR SEKOLAH', 1200, null, template)).rows;
  const serverSource = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.match(serverSource, /document_edits/);
  assert.doesNotMatch(serverSource, /sptjm_nomor/);
  const templateData = await viewSheet('BA REKON', 60, null, template);
  const originalBaText = (templateData.rows.find(row => row.r === 5).cells || []).find(cell => cell.c === 'A').v;

  const editedText = 'Pada hari ini, Kamis tanggal Sepuluh Bulan April Tahun Dua Ribu Dua Puluh Lima, Kami Pengelola BOS Kabupaten Subang telah melakukan Rekonsiliasi Realisasi BOS Reguler Triwulan I Tahun 2025, kepada:';
  const result = await compute({ ...fixture.payload, metadata: {
    document_edits: {
      'BA REKON!A5': editedText,
      'SPTJM!A2': 'Nomor : .............................................'
    }
  } }, master);
  const get = (sheet, r, c) => result.overrides[sheet] && result.overrides[sheet][`${r}:${c}`];

  assert.match(get('BA REKON', 5, 'A'), /Kabupaten Subang telah melakukan Rekonsiliasi Realisasi BOS Reguler Triwulan I Tahun Anggaran 2026, kepada:/, 'suffix BA harus otomatis mengikuti periode aktif');
  assert.doesNotMatch(get('BA REKON', 5, 'A'), /Triwulan I Tahun 2025/, 'periode lama tidak boleh terbawa dari teks edit');
  assert.match(get('BA REKON', 5, 'A'), /^Pada hari ini, Kamis tanggal Sepuluh Bulan April Tahun Dua Ribu Dua Puluh Lima, Kami Pengelola BOS/, 'prefix BA tetap mengikuti edit manual');
  assert.strictEqual(get('SPTJM', 2, 'A'), 'Nomor :  .............................................', 'baris nomor harus diedit langsung, tanpa nomor otomatis');
  assert.match(get('BA REKON', 2, 'A'), /TRIWULAN I TAHUN 2026/);
  assert.match(get('BA REKON', 11, 'A'), /Triwulan I Tahun Anggaran 2026/);
  assert.match(get('BA REKON', 16, 'B'), /Jumlah Penerimaan Triwulan I/);
  assert.match(get('LAM BA REKON', 2, 'A'), /TRIWULAN I TAHUN 2026/);
  assert.strictEqual(get('LAM BA REKON', 2, 'A'), get('LAM BA REKON', 2, 'A').toUpperCase(), 'judul LAM harus kapital semua');
  assert.match(get('SPTJM', 9, 'A'), /semester I Tahun Anggaran 2026/);
  assert.match(get('SPTJM', 14, 'B'), /Jumlah Penerimaan Semester I/);
  assert.strictEqual(String(get('BA REKON', 5, 'A')).includes('2026'), true, 'suffix teks BA wajib mengikuti periode aktif');
  const adminPeriodResult = await compute({ ...fixture.payload, adminPeriod: { tanggal_mulai: '2026-04-01', tanggal_akhir: '2026-06-30' }, metadata: { document_edits: {} } }, master);
  const adminGet = (sheet, r, c) => adminPeriodResult.overrides[sheet] && adminPeriodResult.overrides[sheet][`${r}:${c}`];
  assert.match(adminGet('BA REKON', 2, 'A'), /TRIWULAN II TAHUN 2026/);
  assert.match(adminGet('BA REKON', 16, 'B'), /Jumlah Penerimaan Triwulan II/);
  assert.match(adminGet('LAM BA REKON', 2, 'A'), /TRIWULAN II TAHUN 2026/);
  assert.match(adminGet('SPTJM', 9, 'A'), /semester I Tahun Anggaran 2026/);
  const semesterResult = await compute({ ...fixture.payload, adminPeriod: { tanggal_mulai: '2026-01-01', tanggal_akhir: '2026-06-30' }, metadata: { document_edits: {} } }, master);
  const semesterGet = (sheet, r, c) => semesterResult.overrides[sheet] && semesterResult.overrides[sheet][`${r}:${c}`];
  assert.match(semesterGet('BA REKON', 16, 'B'), /Jumlah Penerimaan Semester I/);
  assert.match(semesterGet('LAM BA REKON', 2, 'A'), /SEMESTER I TAHUN 2026/);
  assert.strictEqual(semesterGet('BA REKON', 24, 'F'), semesterResult.info.tunai);
  assert.strictEqual(semesterGet('BA REKON', 25, 'F'), semesterResult.info.bank);
  assert.strictEqual(semesterGet('SPTJM', 22, 'F'), semesterResult.info.tunai);
  assert.strictEqual(semesterGet('SPTJM', 23, 'F'), semesterResult.info.bank);
  const editedRecapResult = await compute({ ...fixture.payload, adminPeriod: { tanggal_mulai: '2026-01-01', tanggal_akhir: '2026-06-30' }, metadata: { rekap_edits: { '8:O': '3000000', '8:P': '5500000' }, document_edits: {} } }, master);
  const editedRecapGet = (sheet, r, c) => editedRecapResult.overrides[sheet] && editedRecapResult.overrides[sheet][`${r}:${c}`];
  assert.strictEqual(editedRecapGet('BA REKON', 24, 'F'), 3000000, 'BA REKON harus mengambil Tunai dari REKAP O');
  assert.strictEqual(editedRecapGet('BA REKON', 25, 'F'), 5500000, 'BA REKON harus mengambil Bank dari REKAP P');
  assert.strictEqual(editedRecapGet('SPTJM', 22, 'F'), 3000000, 'SPTJM harus mengambil Tunai dari REKAP O');
  assert.strictEqual(editedRecapGet('SPTJM', 23, 'F'), 5500000, 'SPTJM harus mengambil Bank dari REKAP P');
  assert.strictEqual(originalBaText, 'Pada hari ini, Kamis tanggal Sepuluh Bulan April Tahun Dua Ribu Dua Puluh Lima, Kami Pengelola BOS Kabupaten Subang telah melakukan Rekonsiliasi Realisasi BOS Reguler Triwulan I Tahun 2025, kepada:', 'template asli harus tetap persis');
  console.log('Document metadata and direct edit tests: PASS');
})().catch(error => { console.error(error.stack || error); process.exit(1); });
