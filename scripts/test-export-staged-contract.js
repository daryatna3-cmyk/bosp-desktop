'use strict';

/*
 * Kontrak: unduhan Excel & PDF memakai hasil UPLOAD terakhir walau BELUM disinkronkan,
 * sedangkan Template Lengkap tetap DB-only (harus sinkron dulu).
 * Permintaan pemilik 2026-11-24.
 *
 * Tidak menyentuh jaringan — hanya membaca sumber dan memeriksa susunan pemanggilannya.
 */

const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');

let lulus = 0;
function uji(nama, fn) {
  try { fn(); lulus++; console.log('  ok   ' + nama); }
  catch (e) { console.error('  GAGAL ' + nama + ' → ' + e.message); process.exitCode = 1; }
}

const baca = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
const SERVER = baca('server.js');

console.log('KONTRAK UNDUH TANPA SINKRON (server.js)');

uji('resolveSchoolExportPayload punya opsi preferStaged', () => {
  const baris = SERVER.match(/async function resolveSchoolExportPayload\([^)]*\)/);
  assert.ok(baris, 'fungsi resolveSchoolExportPayload tidak ditemukan');
  assert.ok(baris[0].includes('preferStaged = false'), 'opsi preferStaged tidak ada di tanda tangan fungsi');
});

uji('jalur staging hanya dipakai bila diminta, dan hanya untuk akun sekolah', () => {
  const i = SERVER.indexOf('async function resolveSchoolExportPayload(');
  const blok = SERVER.slice(i, i + 1400);
  assert.ok(blok.includes('if (preferStaged && npsn && !isAdminRole(user))'), 'syarat preferStaged/role tidak sesuai');
  assert.ok(blok.includes('payloadFromStagedUpload(req, npsn)'), 'pemanggil payload staging tidak ada');
});

uji('payload staging menolak entry yang SUDAH disinkronkan', () => {
  const i = SERVER.indexOf('async function payloadFromStagedUpload(');
  assert.ok(i > 0, 'fungsi payloadFromStagedUpload tidak ada');
  const blok = SERVER.slice(i, i + 1600);
  assert.ok(blok.includes('entry.published'), 'penjaga entry published hilang');
  assert.ok(blok.includes('getLatestPayloadEntry(npsn, payloadOwnerKey(req), false)'), 'entry tidak diambil per pemilik sesi');
  assert.ok(blok.includes('getSchoolByNpsn(npsn)'), 'identitas sekolah tidak diambil dari master');
  assert.ok(blok.includes('namaSekolah'), 'nama sekolah tidak diisi (nama berkas bisa kosong)');
  assert.ok(blok.includes('activePeriodForSchool('), 'periode admin tidak diisi');
});

uji('Excel dan PDF memakai preferStaged, Template Lengkap TIDAK', () => {
  const excel = SERVER.indexOf("app.post('/api/export-excel'");
  const pdf = SERVER.indexOf("app.post('/api/export-pdf'");
  const full = SERVER.indexOf("app.post('/api/export-full'");
  assert.ok(excel > 0 && pdf > 0 && full > 0, 'salah satu rute ekspor tidak ditemukan');
  const blokExcel = SERVER.slice(excel, excel + 500);
  const blokPdf = SERVER.slice(pdf, pdf + 500);
  const blokFull = SERVER.slice(full, full + 500);
  assert.ok(blokExcel.includes('preferStaged: true'), 'export-excel tidak memakai hasil upload');
  assert.ok(blokPdf.includes('preferStaged: true'), 'export-pdf tidak memakai hasil upload');
  assert.ok(!blokFull.includes('preferStaged'), 'Template Lengkap ikut berubah (harus tetap DB-only)');
});

uji('RKAS tetap DB-only (jalur forRkasExport tidak diubah)', () => {
  const i = SERVER.indexOf("app.post('/api/export-arkas'");
  const blok = SERVER.slice(i, i + 700);
  assert.ok(blok.includes('forRkasExport: true'), 'opsi forRkasExport hilang');
  assert.ok(!blok.includes('preferStaged'), 'RKAS ikut memakai staging (tidak diminta)');
});

uji('unduhan tetap memotong kuota DOWNLOAD', () => {
  const excel = SERVER.indexOf("app.post('/api/export-excel'");
  const pdf = SERVER.indexOf("app.post('/api/export-pdf'");
  assert.ok(SERVER.slice(excel, excel + 3000).includes("consumeActionQuota(req, 'DOWNLOAD')"), 'kuota Excel tidak dipotong');
  assert.ok(SERVER.slice(pdf, pdf + 2000).includes("consumeActionQuota(req, 'DOWNLOAD')"), 'kuota PDF tidak dipotong');
});

console.log('\nKONTRAK UNDUH TANPA SINKRON: ' + (process.exitCode ? 'GAGAL' : 'LULUS') + ' (' + lulus + ' pemeriksaan)');
