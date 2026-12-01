'use strict';

/*
 * Kontrak UI: label "Hanya untuk akun PRO" di dua kotak unduh + tab PERSEDIAAN/SPPD
 * yang dibuka untuk semua akun (keputusan pemilik 2026-12-01).
 * Hanya membaca berkas; tidak menyentuh data aplikasi.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(akar, 'public', 'index.html'), 'utf8');
const label = fs.readFileSync(path.join(akar, 'public', 'label-pro-unduh.js'), 'utf8');
const aplikasi = fs.readFileSync(path.join(akar, 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');

/* ---------- label di dua kotak unduh ---------- */
assert.ok(html.includes('label-pro-unduh.js'), 'skrip label dimuat index.html');
assert.ok(label.includes("'dl-full'"), 'kotak Template Lengkap ikut diberi label');
assert.ok(label.includes("'dl-persediaan'"), 'kotak Template Persediaan ikut diberi label');
assert.ok(label.includes("const TEKS = 'PRO'"), 'teks penanda cukup "PRO"');
assert.ok(/color:#d4a017/i.test(label), 'warna kuning emas');
assert.ok(label.includes('rotate(-45deg)'), 'dimiringkan 45 derajat berlawanan arah jarum jam');
assert.ok(label.includes('position:absolute;top:10px;right:10px'), 'menempel di pojok kanan atas kotak');
assert.ok(label.includes('pointer-events:none'), 'penanda tidak menghalangi klik tombol');
assert.ok(!label.includes('disabled'), 'penanda tidak mematikan tombol apa pun');

/* ---------- dua kotak yang dimaksud memang ada ---------- */
assert.ok(html.includes('id="dl-full"'), 'tombol Template Lengkap ada');
assert.ok(html.includes('id="dl-persediaan"'), 'tombol Template Persediaan ada');

/* ---------- pagar PRO di tab sudah dilepas ---------- */
assert.ok(!aplikasi.includes("(mod === 'rincian-barang' || mod === 'persediaan') && !opsi.proVerified"),
  'switchModule tidak lagi memagari tab PERSEDIAAN/SPPD');
assert.ok(!server.includes("'/api/export-persediaan-pdf', requirePersediaanPro"),
  'cetak PDF PERSEDIAAN tidak lagi dipagari PRO');

console.log('kontrak label PRO + tab terbuka: LULUS');
