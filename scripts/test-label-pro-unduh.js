'use strict';

/*
 * Kontrak UI: lencana "PRO" di dua kotak unduh + KUNCI kedua tombolnya untuk akun FREE
 * (keputusan pemilik 2026-12-02), dan penanda yang tidak lagi menempel di pojok.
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
assert.ok(label.includes('rotate(-45deg)'), 'dimiringkan 45 derajat berlawanan arah jarum jam');
assert.ok(label.includes('pointer-events:none'), 'penanda tidak menghalangi klik tombol');

/* ---------- penanda TIDAK lagi mepet pojok (revisi 2026-12-02) ----------
 * Dulu top:10px;right:10px. Karena teksnya diputar, sudutnya tetap menyentuh pojok.
 * Sekarang digeser masuk dan diberi bantalan sendiri. */
assert.ok(!label.includes('position:absolute;top:10px;right:10px'),
  'penanda tidak lagi menempel 10px dari pojok');
assert.ok(/position:absolute;top:22px;right:22px/.test(label),
  'penanda digeser masuk ke 22px dari pojok');
assert.ok(label.includes('border-radius:999px'), 'penanda berbentuk lencana, bukan teks telanjang');

/* ---------- kedua tombol DIKUNCI untuk akun FREE ---------- */
assert.ok(label.includes('TANDA_KUNCI'), 'ada penanda kunci pada tombol unduh');
assert.ok(label.includes('function terapkanKunci'), 'kunci dipasang/dilepas menurut status PRO');
assert.ok(label.includes('window.bospPro'), 'status PRO dibaca dari satu sumber (window.bospPro)');
assert.ok(label.includes("addEventListener('click', jagaKlik, true)"),
  'klik tombol terkunci ditangkap pada fase capture, sebelum pengunduh berjalan');
assert.ok(label.includes('stopImmediatePropagation'),
  'klik pada tombol terkunci tidak boleh sampai memicu unduhan');
assert.ok(label.includes("'bosp:pro-berubah'"),
  'kunci dilepas otomatis begitu status PRO berubah');
/* Tombolnya sengaja TIDAK dimatikan: tombol mati tanpa keterangan terbaca sebagai
 * aplikasi rusak. Yang dipakai aria-disabled + lencana + popup paket. */
assert.ok(!/\.disabled\s*=\s*true/.test(label), 'tombol unduh tidak dimatikan paksa');

/* ---------- dua kotak yang dimaksud memang ada ---------- */
assert.ok(html.includes('id="dl-full"'), 'tombol Template Lengkap ada');
assert.ok(html.includes('id="dl-persediaan"'), 'tombol Template Persediaan ada');

/* ---------- pagar PRO di tab sudah dilepas ---------- */
assert.ok(!aplikasi.includes("(mod === 'rincian-barang' || mod === 'persediaan') && !opsi.proVerified"),
  'switchModule tidak lagi memagari tab PERSEDIAAN/SPPD');
assert.ok(!server.includes("'/api/export-persediaan-pdf', requirePersediaanPro"),
  'cetak PDF PERSEDIAAN tidak lagi dipagari PRO');

console.log('kontrak label PRO + kunci unduh: LULUS');
