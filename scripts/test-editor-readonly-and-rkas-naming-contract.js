'use strict';
/*
 * Kontrak dua permintaan:
 *
 * 1. Tabel editor ARKAS/BKU/BHP TIDAK boleh bisa diedit. Data hanya masuk lewat
 *    impor PDF. Sebelumnya setiap sel dibuat contentEditable dan menulis balik ke
 *    state lewat listener 'input' — padahal komentar di sekitarnya mengklaim
 *    read-only.
 *
 * 2. Nama yang tampak pengguna memakai RKAS, bukan ARKAS. Label sidebar dan judul
 *    modul berada di zona beku, jadi penyesuaian dilakukan di lapisan tampilan —
 *    berkas/region beku tidak boleh disentuh dan pengenal internal tidak boleh
 *    diubah karena memutus fungsi.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

/* ---------- 1. Tabel editor read-only ---------- */

assert.ok(app.includes("td.contentEditable = 'false';"), 'sel tabel editor harus non-editable');
assert.ok(!app.includes("td.contentEditable = !(state.current === 'bhp'"), 'bentuk lama yang membuat sel editable tidak boleh tersisa');
assert.ok(!app.includes('row[f[0]] = td.textContent'), 'sel tidak boleh lagi menulis balik ke state');
assert.ok(!app.includes('onCellEdit(row, f[0], td)'), 'pemanggil penyunting sel harus dibuang');

// Handler itu satu-satunya di dalam blok sel. Pastikan tidak ada listener 'input'
// yang tersisa di antara pembuatan sel dan penambahannya ke baris.
/* Dulu blok diambil dengan regex dari `mod.fields.forEach(f => {` PERTAMA (itu loop
 * HEADER tabel) sampai `trB.appendChild(td);` pertama, sehingga potongannya menelan
 * ratusan baris kode lain — termasuk pemanggilan persistWorkbook milik tab
 * rincian-barang/persediaan — dan uji selalu merah walau sel tabel editor tetap
 * read-only. Sekarang potongannya diambil dari loop sel terdekat SEBELUM
 * `trB.appendChild(td)`. Dibetulkan 2026-12-06. */
const penanda = "td.contentEditable = 'false';";
const posTanda = app.indexOf(penanda);
assert.ok(posTanda > 0, 'penanda sel read-only harus ditemukan');
const posLoop = app.lastIndexOf('mod.fields.forEach(f => {', posTanda);
const penandaAppend = 'trB.appendChild(td);';
const posAppend = app.indexOf(penandaAppend, posTanda);
assert.ok(posLoop > 0, 'blok pembuatan sel harus ditemukan');
assert.ok(posAppend > posTanda, 'penambahan sel ke baris harus ditemukan');
const blokSel = app.slice(posLoop, posAppend + penandaAppend.length);
assert.ok(!blokSel.includes("addEventListener('input'"), 'tidak boleh ada listener input pada sel tabel editor');
assert.ok(!blokSel.includes('persistWorkbook'), 'sel tidak boleh memicu penyimpanan');

// Jalur impor PDF harus tetap ada (sumber data satu-satunya).
assert.ok(app.includes("'/api/upload-arkas'"), 'impor PDF RKAS harus tetap berfungsi');
assert.ok(app.includes("'/api/export-arkas'"), 'unduhan RKAS harus tetap berfungsi');

/* ---------- 2. Nama tampilan RKAS ---------- */

assert.ok(app.includes('function applyRkasNaming()'), 'fungsi penamaan RKAS untuk sidebar harus ada');
assert.ok(app.includes('function applyRkasText('), 'fungsi pengganti teks judul harus ada');
assert.ok(app.includes('applyRkasNaming();'), 'penamaan sidebar harus dipanggil saat pindah tab');
assert.ok(app.includes('applyRkasText($(\'#page-title\'))'), 'judul halaman harus memakai RKAS');
assert.ok(app.includes('applyRkasText($(\'#table-title\'))'), 'judul tabel harus memakai RKAS');

['PDF ARKAS ', 'PDF ARKAS siap direview', 'baris ARKAS berhasil diimpor', 'Data ARKAS sudah tersimpan'].forEach(teks => {
  assert.ok(!app.includes(teks), 'teks lama masih ada: ' + teks);
});
assert.ok(app.includes("'Unggah file PDF ' + (state.current === 'arkas' ? 'RKAS' : state.current.toUpperCase())"), 'petunjuk unggah harus memakai RKAS');

// Pengenal internal WAJIB tetap utuh, kalau tidak fungsinya putus.
['data-module="arkas"', "=== 'arkas'", "upload-arkas", "export-arkas", 'normalizeArkasRows', 'arkas-row-', 'arkasMeta'].forEach(id => {
  assert.ok(app.includes(id), 'pengenal internal hilang: ' + id);
});

// Zona beku tidak boleh disentuh: judul di MODULES harus tetap berbunyi ARKAS,
// karena penggantiannya dilakukan di lapisan tampilan.
assert.ok(app.includes("title: 'RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (ARKAS)'"), 'region beku MODULES tidak boleh diubah');
assert.ok(app.includes("tableTitle: 'Data ARKAS'"), 'region beku MODULES tidak boleh diubah');

console.log('Editor read-only + RKAS naming tests: PASS');
