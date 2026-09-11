'use strict';
/*
 * Kontrak: TAB REKAP BELANJA tidak meluber ke kanan, dengan memangkas kolom
 * SALDO yang berada di TENGAH tabel (kolom J, penutup blok E-J).
 *
 * Latar: terukur scrollWidth 1592 vs clientWidth 1582 (+10 px) pada akun sekolah,
 * sehingga muncul scroll kiri-kanan. Arahan pemilik: pangkas kolom SALDO tengah.
 *
 * Yang dikunci di sini:
 *   - pangkasan hanya menyentuh kolom J, bukan kolom SALDO paling kanan (R);
 *   - selalu ada batas bawah dari panjang angka terpanjang, supaya nominal tidak
 *     terpotong elipsis;
 *   - hanya berlaku untuk jalur akun sekolah (schoolViewer);
 *   - hanya lebar tampilan: tidak menyentuh data, state, atau hasil unduhan.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

const blok = /if \(schoolViewer && sheetName === 'REKAP BELANJA'\) \{[\s\S]*?\n    \}/.exec(app);
assert.ok(blok, 'blok lebar kolom REKAP BELANJA harus ditemukan');
const kode = blok[0];

// Hanya jalur akun sekolah yang dipangkas.
assert.ok(kode.includes('schoolViewer'), 'pangkasan hanya untuk jalur akun sekolah');

// Kolom SALDO tengah (J) yang dipangkas.
assert.ok(kode.includes("const kolomSaldoTengah = colNum('J');"), 'kolom SALDO tengah harus kolom J');
assert.ok(/colWidths\[kolomSaldoTengah\] = Math\.max\(lebarMinimumSaldo, lebarSaldoTengah - 12\)/.test(kode),
  'lebar kolom J harus dikurangi, dengan batas bawah');

// Kolom SALDO paling kanan (R) TIDAK ikut dipangkas.
assert.ok(!kode.includes("colNum('R')"), 'kolom SALDO paling kanan (R) tidak boleh ikut dipangkas');

// Batas bawah dihitung dari panjang angka terpanjang, supaya tidak terpotong.
assert.ok(kode.includes("const lebarMinimumSaldo = panjangTeks('J') * 7 + 14;"),
  'batas bawah harus dihitung dari panjang angka terpanjang kolom J');
assert.ok(kode.includes('const panjangTeks = col =>'), 'panjang teks per kolom dihitung sekali dan dipakai ulang');

// Lebar awal tidak pernah bertambah oleh pangkasan ini.
assert.ok(!/colWidths\[kolomSaldoTengah\] = [^;]*\+/.test(kode), 'pangkasan tidak boleh melebarkan kolom');

// Hanya tampilan: tidak boleh menyentuh data, state, atau unduhan.
['persistWorkbook', 'applyEdits', 'onCellEdit', 'fetch(', 'row['].forEach(terlarang => {
  assert.ok(!kode.includes(terlarang), `blok lebar tidak boleh memanggil ${terlarang}`);
});

// Empat kolom nominal lain tetap dihitung seperti semula.
assert.ok(kode.includes('Math.min(220, panjangTeks(col) * 8 + 26)'),
  'rumus lebar kolom nominal lain tidak boleh berubah');

console.log('REKAP BELANJA saldo width tests: PASS');
