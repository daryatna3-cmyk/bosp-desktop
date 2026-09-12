'use strict';
/*
 * Kontrak: TOMBOL TOOLBAR & CARD UNGGAH PDF PER PERAN.
 *
 * Keputusan pemilik 2026-09-13 (setelah gua dua kali salah menebak elemen):
 *   "semua akun sebelum perubahan mempunyai tombol review pdf dan muncul setelah melakukan upload pdf.
 *    nah tombol itulah yang lu ganti pungsinya menjadi 'Ganti PDF' dan 'Pilih/Unggah PDF'. khusus
 *    untuk admin kecamatan."
 *   plus aturan sebelumnya: Review Data/Review PDF untuk Super Admin & Admin Kabupaten DIBATALKAN
 *   (tombolnya dibuang), card unggah PDF dihapus di semua peran admin, dan card SALDO & PENERIMAAN
 *   dimunculkan kembali.
 *
 * PENTING — beda elemen yang gua salah satukan sebelumnya:
 *   CARD unggah PDF : #import-box  (ikon PDF + #import-file + #import-hint + #btn-upload)
 *   TOMBOL toolbar  : #btn-add-row (yang berubah jadi Review PDF / Viled File)
 *
 * Yang dikunci di sini:
 *   1. Review Data DIBATALKAN sepenuhnya — tidak ada sisa kode mati.
 *   2. Super Admin & Admin Kabupaten: tombol toolbar TIDAK ADA.
 *   3. Admin Kecamatan: tombol toolbar GANTI PUNGSI jadi pengunggah PDF, labelnya
 *      "Ganti PDF" (sudah ada berkas) / "Pilih/Unggah PDF" (belum ada), dan aksinya
 *      memanggil pemilih berkas yang sama dengan card unggah (#openPdfPicker).
 *   4. Sekolah: tetap Review PDF.
 *   5. Card unggah PDF disembunyikan untuk SEMUA peran admin; card SALDO & PENERIMAAN
 *      dimunculkan kembali (mengalahkan aturan CSS zona beku, jadi lewat gaya langsung).
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public', 'style.css'), 'utf8');

/* ---------- 1. Review Data dibatalkan ---------- */

assert.ok(!/openDataReview/.test(app), 'pungsi openDataReview harus sudah dibuang (tidak boleh ada sisa kode mati)');
assert.ok(!/review-data/.test(app), "aksi 'review-data' harus sudah dibuang");
assert.ok(
  !/Review%20Data\.png/.test(app),
  'ikon Review Data tidak boleh lagi dipakai di app.js (fasilitasnya dibatalkan pemilik)'
);

/* ---------- 2 & 3 & 4. Tombol toolbar per peran ---------- */

assert.ok(
  /const tombolDitiadakan = peranSekarang === 'SUPER_ADMIN' \|\| peranSekarang === 'ADMIN_KABUPATEN';/.test(app),
  'Super Admin & Admin Kabupaten harus punya aturan tombol ditiadakan'
);
assert.ok(
  /if \(tombolDitiadakan\) \{[\s\S]{0,160}addButton\.dataset\.action = '';/.test(app),
  'kedua peran itu tombolnya harus benar-benar dikosongkan (tanpa label, tanpa aksi)'
);
assert.ok(
  /const tombolUnggahKecamatan = peranSekarang === 'ADMIN_KECAMATAN';/.test(app),
  'Admin Kecamatan harus punya aturan tersendiri'
);
assert.ok(
  /tombolUnggahKecamatan\) \{[\s\S]{0,220}\+ \(fname \? 'Ganti PDF' : 'Pilih\/Unggah PDF'\);/.test(app),
  "label Admin Kecamatan harus 'Ganti PDF' bila sudah ada berkas, 'Pilih/Unggah PDF' bila belum"
);
assert.ok(
  /addButton\.dataset\.action = 'upload-pdf';/.test(app),
  "aksi tombol Admin Kecamatan harus 'upload-pdf'"
);
assert.ok(
  /if \(action === 'upload-pdf'\) \{[\s\S]{0,120}openPdfPicker\(\);/.test(app),
  'aksi upload-pdf harus memakai pemilih berkas yang SAMA dengan card unggah (openPdfPicker)'
);
assert.ok(
  /function openPdfPicker\(\) \{/.test(app),
  'pemilih berkas openPdfPicker harus tetap ada'
);
assert.ok(
  /addButton\.dataset\.action = 'review-pdf';/.test(app) && /alt="Review PDF" \/>Review PDF/.test(app),
  'akun sekolah harus tetap Review PDF seperti sebelumnya'
);

/* ---------- 5. Card unggah disembunyikan untuk admin, SALDO/PENERIMAAN muncul lagi ---------- */

assert.ok(
  /importBoxEl\.classList\.toggle\('hidden', regionalEditor\)/.test(app),
  'card unggah PDF (#import-box) harus disembunyikan — dengan syarat regionalEditor'
);
assert.ok(
  /const regionalEditor = admin && \(state\.current === 'bku' \|\| state\.current === 'bhp'\);/.test(app),
  'batasnya HANYA tab BKU & BHP — di tab RKAS card unggah PDF harus tetap tampil untuk admin'
);
assert.ok(
  !/importBoxEl\.classList\.toggle\('hidden', admin\);/.test(app),
  'jangan menyembunyikan card unggah hanya karena peran admin (itu yang membuat card hilang di tab RKAS)'
);
assert.ok(
  /const cardsRowEl = editorPanel \? editorPanel\.querySelector\('\.cards-row'\) : null;/.test(app),
  'baris kartu SALDO & PENERIMAAN harus diambil alih agar bisa dinyalakan kembali'
);
assert.ok(
  /cardsRowEl\.style\.display = 'flex';/.test(app) && /cardsRowEl\.style\.justifyContent = 'space-between';/.test(app),
  "baris kartu harus flex dengan space-between: SALDO di kiri dan PENERIMAAN di kanan"
);
assert.ok(
  /el\.style\.width = '24%';/.test(app),
  "lebar tiap kartu dikunci 24% supaya tidak melebar memenuhi baris (keluhan pemilik: 'dibikin memanjang')"
);
assert.ok(
  !/cardsRowEl\.style\.display = regionalEditor \? 'grid'/.test(app),
  "jangan biarkan baris kartu memakai grid 1fr: card identitas tersembunyi membuat kolomnya melebar jadi ~50% per kartu"
);
assert.ok(
  /else \{ el\.style\.removeProperty\('flex'\); el\.style\.removeProperty\('width'\); \}/.test(app),
  'untuk akun sekolah, gaya langsung itu harus dibersihkan lagi'
);
assert.ok(
  !/cardsRowEl\.style\.display = regionalEditor \? 'flex'/.test(app),
  "jangan memakai 'flex': .cards-row aslinya grid 2 kolom, memaksa flex membuat isinya memanjang"
);
assert.ok(
  /const topRowEl = editorPanel \? editorPanel\.querySelector\('\.top-row'\) : null;/.test(app),
  'induk .top-row harus diambil alih juga — .cards-row ada di dalamnya'
);
assert.ok(
  /if \(schoolInfoEl\) \{[\s\S]{0,180}setProperty\('display', 'none', 'important'\)/.test(app),
  "card IDENTITAS SEKOLAH harus dimatikan langsung dengan 'important' — aturan zona beku kalah oleh #school-info{display:grid !important}"
);
assert.ok(
  /else schoolInfoEl\.style\.removeProperty\('display'\);/.test(app),
  'untuk akun sekolah, gaya langsung itu harus dibersihkan lagi'
);
assert.ok(
  !/schoolInfoEl\.style\.display = /.test(app),
  "jangan pakai gaya inline biasa untuk ini: !important milik CSS tetap menang atasnya"
);
assert.ok(
  /if \(topRowEl\) topRowEl\.style\.display = regionalEditor \? 'flex' : '';/.test(app),
  "induk .top-row harus dinyalakan sebagai 'flex' (nilai aslinya, style.css:437); tanpa ini kartu tetap tak terlihat walau barisnya grid"
);
assert.ok(
  /\.regional-editor-compact \.top-row \{ display: none; \}/.test(css),
  'aturan zona beku yang menyembunyikan .top-row harus tetap ada — itu sebabnya gaya langsung diperlukan'
);
assert.ok(
  !/topRowEl\.style\.display = regionalEditor \? 'grid'/.test(app),
  "jangan memakai 'grid' untuk .top-row: nilai aslinya 'flex'"
);
assert.ok(
  /\.cards-row \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); gap: 12px; \}/.test(css),
  'bentuk asli .cards-row harus tetap grid 2 kolom di berkas CSS zona beku'
);
assert.ok(
  /\.regional-editor-compact \.cards-row/.test(css),
  'aturan CSS lama yang menyembunyikan .cards-row harus tetap ada (berkas CSS zona beku, tidak diubah)'
);
assert.ok(
  /\.regional-editor-compact \.cards-row,[\s\S]{0,80}display:\s*none;/.test(css),
  'gaya langsung dipakai justru karena aturan zona beku ini menyembunyikan baris kartu'
);
assert.ok(
  /id="import-box"/.test(fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8')),
  'card unggah PDF harus tetap ada di index.html (yang berubah hanya tampilnya, bukan markahnya)'
);
/* ---------- 5b. Kartu unggah tetap tersedia untuk sekolah ---------- */

assert.ok(
  /else if \(schoolImportSlot\) schoolImportSlot\.appendChild\(importBoxEl\);/.test(app),
  'kartu unggah tetap dipindahkan ke slot sekolah — akun sekolah tidak kehilangan apa pun'
);
assert.ok(
  /\$\('#btn-upload'\)\.textContent = 'Ganti PDF';/.test(app) && /\$\('#btn-upload'\)\.textContent = 'Pilih PDF';/.test(app),
  'label di dalam kartu unggah (untuk sekolah) tidak boleh ikut berubah'
);

console.log('OK  kontrak peran: Review Data dibatalkan, SA/Kabupaten tanpa tombol, Kecamatan tombolnya jadi pengunggah PDF, Sekolah tetap Review PDF, card unggah hilang untuk admin + SALDO/PENERIMAAN kembali');
