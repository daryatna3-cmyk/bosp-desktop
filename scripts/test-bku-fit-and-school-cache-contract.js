'use strict';
/*
 * Kontrak dua perbaikan:
 *
 * 1. TAB BKU tampil penuh tanpa scroll kiri-kanan, dengan memangkas kolom URAIAN
 *    saja — seperti tab ARKAS dan BHP. Tab arkas/bhp tidak boleh ikut berubah,
 *    dan tidak boleh ada perubahan data (hanya tampilan).
 *
 * 2. PERPINDAHAN TAB AKUN SEKOLAH diringankan seperti akun admin: pembacaan
 *    DAFTAR SEKOLAH dan konteks sekolah (identitas + periode aktif) tidak lagi
 *    diulang dari nol pada setiap perpindahan tab.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

/* ---------- 1. Tab BKU: tabel penuh, kolom URAIAN dipangkas ---------- */

/* Dulu blok dicari dengan regex `...[\s\S]*?\n    \}` yang berhenti di kurung tutup
 * PERTAMA. Sejak ada blok rincian-barang tepat sesudah komentar itu, regex lama
 * berhenti terlalu cepat sehingga `if (state.current === 'bku')` tidak ikut
 * terambil dan uji merah padahal tab BKU tetap seperti rancangan.
 * Sekarang akhir blok dicari dengan mencocokkan kurung kurawal. Dibetulkan 2026-12-06. */
const posKomentar = app.indexOf('// Tab BKU: kolom URAIAN dipangkas');
assert.ok(posKomentar > 0, 'blok penyesuaian lebar tab BKU harus ada');
const posBku = app.indexOf("if (state.current === 'bku') {", posKomentar);
assert.ok(posBku > 0, 'blok BKU harus ada setelah komentarnya');
let kedalaman = 0;
let akhirBlok = -1;
for (let i = app.indexOf('{', posBku); i < app.length; i += 1) {
  if (app[i] === '{') kedalaman += 1;
  else if (app[i] === '}') {
    kedalaman -= 1;
    if (kedalaman === 0) { akhirBlok = i + 1; break; }
  }
}
assert.ok(akhirBlok > 0, 'akhir blok BKU harus ketemu');
const kode = app.slice(posKomentar, akhirBlok);

// Hanya tab BKU. Tab arkas dan bhp tidak boleh ikut tersentuh.
assert.ok(kode.includes("if (state.current === 'bku')"), 'penyesuaian lebar hanya untuk tab BKU');
assert.ok(!/state\.current === 'arkas'/.test(kode) && !/state\.current === 'bhp'/.test(kode), 'tab arkas/bhp tidak boleh ikut diubah');

// Tabel editor itu satu elemen bersama ARKAS/BKU/BHP, jadi sisa pengaturan lebar
// dari render sebelumnya WAJIB dibersihkan — kalau tidak, tab BHP mewarisi
// "table-layout: fixed" dan lebar piksel milik tab BKU.
const posReset = app.indexOf("editorTable.style.tableLayout = '';");
const posGuard = app.indexOf("if (state.current === 'bku') {");
assert.ok(app.includes("const editorTable = head.closest('table');"), 'tabel editor harus diambil sekali untuk direset');
assert.ok(posReset > 0, 'gaya tabel harus direset setiap render');
assert.ok(posGuard > posReset, 'reset harus mendahului blok BKU');
assert.ok(!app.includes("if (state.current === 'bku') {\n      const table = head.closest('table');"), 'blok BKU memakai tabel yang sudah direset');
assert.strictEqual(app.split("editorTable.style.tableLayout = '';").length - 1, 1, 'reset gaya tabel hanya boleh ada satu tempat');
assert.strictEqual(app.split("table.style.tableLayout = 'fixed';").length - 1, 1, 'layout tetap hanya boleh dipasang di blok BKU');

// Tabel dipaksa mengisi lebar kontainer supaya tidak ada scroll kiri-kanan.
assert.ok(kode.includes("table.style.tableLayout = 'fixed'"), 'tabel memakai layout tetap agar kolom tidak melebar');
assert.ok(kode.includes('table.style.width = wrap.clientWidth'), 'lebar tabel dikunci selebar kontainer');

// URAIAN adalah kolom yang menyerap sisa ruang.
assert.ok(kode.includes('// 6 URAIAN'), 'kolom URAIAN dikenali pada indeks 6');
assert.ok(kode.includes('widths[6] = Math.max(lower[6], inner - othersW)'), 'URAIAN menyerap sisa ruang kontainer');
assert.ok(kode.includes("if (i === 6) cell.style.wordBreak = 'break-word'"), 'uraian panjang dipatahkan, bukan melebarkan tabel');

// Kolom nominal dilindungi: hanya kolom teks (3,4,5) yang dikorbankan lebih dulu.
assert.ok(kode.includes('for (const i of [3, 4, 5])'), 'hanya kolom teks yang dikurangi saat ruang kurang');
assert.ok(kode.includes('const lower = [44, 60, 72, 84, 92, 80, 110, 92, 92, 96]'), 'batas bawah lebar harus ditetapkan');

// Hanya tampilan: tidak boleh menyentuh data, state, atau unduhan.
['persistWorkbook', 'row[', 'onCellEdit', 'applyEdits', 'fetch('].forEach(terlarang => {
  assert.ok(!kode.includes(terlarang), `blok tampilan tidak boleh memanggil ${terlarang}`);
});

/* ---------- 2. Akun sekolah seringan akun admin ---------- */

// Konteks sekolah: hanya dijalankan bila memang ada payload aktif.
assert.ok(
  server.includes('isRegionalSingleSchoolSheet && npsn && activeEntry && supabaseConfigured()'),
  'konteks sekolah tidak boleh diambil saat tidak ada payload aktif'
);
assert.ok(
  !server.includes('isRegionalSingleSchoolSheet && npsn && supabaseConfigured()'),
  'bentuk lama tanpa penjaga activeEntry tidak boleh tersisa'
);
assert.ok(server.includes("regionalCache.scopeKey(['school-context', npsn])"), 'konteks sekolah harus di-cache per sekolah');
assert.ok(server.includes('const SCHOOL_CONTEXT_TTL_MS'), 'TTL konteks sekolah harus eksplisit');

// DAFTAR SEKOLAH: jalur sekolah memakai cache yang sama dengan jalur admin.
// Satu helper bersama: kuncinya memakai mtime file template sehingga otomatis
// tidak berlaku bila template berubah, dan dipakai jalur sekolah maupun regional.
const helper = /async function daftarSekolahRows\(\)[\s\S]*?\n\}/.exec(server);
assert.ok(helper, 'helper daftarSekolahRows harus ada');
assert.ok(helper[0].includes("regionalCache.scopeKey(['daftar-sekolah', src, templateMtimeMs(src)])"), 'helper harus memakai kunci berisi mtime template');
assert.ok(helper[0].includes('regionalCache.wrap('), 'helper harus membungkus pembacaan dengan cache');

const panggilan = server.split('await daftarSekolahRows()').length - 1;
assert.ok(panggilan >= 3, 'jalur sekolah dan jalur regional harus memakai helper yang sama (ditemukan ' + panggilan + ')');

// Jalur pindah tab akun sekolah tidak boleh lagi membaca DAFTAR SEKOLAH dari file.
const blokSekolah = /Sheet dependen sekolah dihitung[\s\S]*?computedForEntry\(entry/.exec(server);
assert.ok(blokSekolah, 'blok sheet dependen sekolah harus ditemukan');
assert.ok(blokSekolah[0].includes('await daftarSekolahRows()'), 'jalur sekolah harus membaca DAFTAR SEKOLAH lewat cache');
assert.ok(!blokSekolah[0].includes("viewSheet('DAFTAR SEKOLAH'"), 'jalur sekolah tidak boleh membaca DAFTAR SEKOLAH langsung dari file');

assert.ok(server.includes("regionalCache.scopeKey(['daftar-sekolah-rows', src, templateMtimeMs(src)])"), 'getSchoolRows harus di-cache');

console.log('BKU fit + school cache tests: PASS');
