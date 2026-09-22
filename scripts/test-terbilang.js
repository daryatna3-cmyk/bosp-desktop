'use strict';

/*
 * UJI KONTRAK TERBILANG — memastikan mesin terbilang meniru berkas sekolah, bukan selera gua.
 *
 * Dua jenis harapan di bawah ini SENGAJA dipisah, supaya tidak ada klaim berlebihan:
 *   [BUKTI]   = nilai yang TERSIMPAN di dalam berkas `KWITANSI LPJ 2024 BLENDUNG.xlsm`
 *   [LACAK]   = dilacak tangan dari rumus `Cetak Kwitansi 40T!F6` (lihat lib/terbilang.js)
 *
 * [LACAK] belum diverifikasi dengan Excel yang benar-benar membuka berkas itu — mesin ini
 * tidak punya Excel. Cara memastikannya ada di akhir berkas ini.
 */
const assert = require('assert');
const path = require('path');
const terbilang = require(path.join(__dirname, '..', 'lib', 'terbilang.js')).terbilang;

let lulus = 0;
const gagal = [];
function uji(nama, fn) {
  try { fn(); lulus++; console.log('  ok   ' + nama); }
  catch (e) { gagal.push(nama + ' — ' + e.message); console.log('  GAGAL ' + nama + ' — ' + e.message); }
}

console.log('KONTRAK TERBILANG (meniru Cetak Kwitansi 40T!F6)');

// ── Nilai yang benar-benar ada di berkasnya ──────────────────────────────────
uji('[BUKTI] 0 → "Nol Rupiah" (nilai tersimpan di berkas)', () => {
  assert.equal(terbilang(0), 'Nol Rupiah');
});

// ── Nilai penting untuk aplikasi ─────────────────────────────────────────────
uji('[LACAK] 166389 → "Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah"', () => {
  assert.equal(terbilang(166389), 'Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah');
});

uji('[LACAK] 455000 → "Empat Ratus Lima Puluh Lima Ribu Rupiah"', () => {
  assert.equal(terbilang(455000), 'Empat Ratus Lima Puluh Lima Ribu Rupiah');
});

// ── Penanda "*" pada kelompok ribu: 1.000 & 1.500 & 1.001.000 ────────────────
// Koreksi 2026-09-22: gua sempat mengklaim di dokumen bahwa 1.500 menghasilkan
// "Seratus Lima Puluh Ribu Rupiah" dan menyebutnya keanehan. Itu KELIRU — salah hitung
// posisi digit. Rumus berkas sekolah menghasilkan bahasa Indonesia yang BENAR.
// ⭐ BUKTI BARU 2026-09-22 malam: pemilik mengubah berkas, dan sel F6 kini menyimpan HASIL
// yang dihitung Excel = "Satu Juta Dua Ratus Ribu Rupiah" (D17 = 1.200.000). Ini verifikasi
// pertama yang benar-benar berasal dari Excel — mesin kita harus sama persis.
uji('[BUKTI] 1200000 → "Satu Juta Dua Ratus Ribu Rupiah" (nilai TERSIMPAN di berkas)', () => {
  assert.equal(terbilang(1200000), 'Satu Juta Dua Ratus Ribu Rupiah');
});

uji('[LACAK] 1500 → "Seribu Lima Ratus Rupiah" (bukan keanehan)', () => {
  assert.equal(terbilang(1500), 'Seribu Lima Ratus Rupiah');
});

uji('[LACAK] 1001000 → "Satu Juta Seribu Rupiah"', () => {
  assert.equal(terbilang(1001000), 'Satu Juta Seribu Rupiah');
});

uji('[LACAK] 150000 → "Seratus Lima Puluh Ribu Rupiah"', () => {
  assert.equal(terbilang(150000), 'Seratus Lima Puluh Ribu Rupiah');
});

// ── Satuan, belasan, puluhan, ratusan ───────────────────────────────────────
uji('[LACAK] 1 · 11 · 12 · 21 · 100 · 101 · 110', () => {
  assert.equal(terbilang(1), 'Satu Rupiah');
  assert.equal(terbilang(11), 'Sebelas Rupiah');
  assert.equal(terbilang(12), 'Duabelas Rupiah');
  assert.equal(terbilang(21), 'Dua Puluh Satu Rupiah');
  assert.equal(terbilang(100), 'Seratus Rupiah');
  assert.equal(terbilang(101), 'Seratus Satu Rupiah');
  assert.equal(terbilang(110), 'Seratus Sepuluh Rupiah');
});

// ── Ribuan, jutaan, milyaran ────────────────────────────────────────────────
uji('[LACAK] 1000 · 100000 · 1000000 · 1000000000', () => {
  assert.equal(terbilang(1000), 'Seribu Rupiah');
  assert.equal(terbilang(100000), 'Seratus Ribu Rupiah');
  assert.equal(terbilang(1000000), 'Satu Juta Rupiah');
  assert.equal(terbilang(1000000000), 'Satu Milyar Rupiah');
});

uji('[LACAK] 1234 → "Seribu Dua Ratus Tiga Puluh Empat Rupiah"', () => {
  assert.equal(terbilang(1234), 'Seribu Dua Ratus Tiga Puluh Empat Rupiah');
});

uji('[LACAK] 2500000 → "Dua Juta Lima Ratus Ribu Rupiah"', () => {
  assert.equal(terbilang(2500000), 'Dua Juta Lima Ratus Ribu Rupiah');
});

// ── Negatif & pembulatan ────────────────────────────────────────────────────
uji('[LACAK] negatif diberi awalan "Minus"', () => {
  assert.equal(terbilang(-5000), 'Minus Lima Ribu Rupiah');
});

uji('[LACAK] pecahan dibulatkan (TEXT membulatkan ke bilangan bulat)', () => {
  assert.equal(terbilang(166388.6), terbilang(166389));   // angka JS: titik tetap desimal
  assert.equal(terbilang(1234.4), terbilang(1234));
});

uji('teks bergaya Indonesia: "166.389" = 166389 (titik = pemisah ribuan)', () => {
  assert.equal(terbilang('166.389'), terbilang(166389));
  assert.equal(terbilang('1.500'), terbilang(1500));
});

// ── Masukan tidak sah harus DITOLAK, bukan menghasilkan kwitansi palsu ───────
uji('masukan bukan angka → ditolak', () => {
  assert.throws(() => terbilang('abc'), /TERBILANG_BUKAN_ANGKA/);
  assert.throws(() => terbilang(undefined), /TERBILANG_BUKAN_ANGKA/);
  assert.throws(() => terbilang(null), /TERBILANG_BUKAN_ANGKA/);
});

// ── Sifat wajib: tidak ada angka yang tersisa / kata rusak ──────────────────
uji('tidak ada digit yang tertinggal di hasil (sampel 1..3000 + nilai besar)', () => {
  const contoh = [];
  for (let i = 1; i <= 3000; i++) contoh.push(i);
  [1500, 15000, 150000, 166389, 1001000, 999999, 1234567, 1000000000, 999999999999].forEach(n => contoh.push(n));
  for (const n of contoh) {
    const t = terbilang(n);
    assert.ok(!/[0-9]/.test(t), 'masih ada digit pada ' + n + ' → "' + t + '"');
    assert.ok(t.endsWith(' Rupiah'), 'tidak berakhiran " Rupiah" pada ' + n);
    assert.ok(!/ {2,}/.test(t), 'ada spasi ganda pada ' + n + ' → "' + t + '"');
    assert.ok(!/(satu puluh|0 ratus|0 puluh|nol)/.test(t), 'sisa pola mentah pada ' + n + ' → "' + t + '"');
  }
});

uji('awalan huruf besar semua kata (PROPER)', () => {
  const t = terbilang(166389);
  assert.equal(t, 'Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah');
  assert.ok(!/[a-z]{2,}/.test(t.split(' ').map(w => w.slice(0, 1)).join('')), 'ada kata tidak berawalan besar');
});

console.log('');
console.log(gagal.length === 0
  ? 'KONTRAK TERBILANG: LULUS (' + lulus + ' pemeriksaan)'
  : 'KONTRAK TERBILANG: GAGAL (' + gagal.length + ')');
if (gagal.length) { console.log('rincian kegagalan:'); gagal.forEach(g => console.log('  - ' + g)); }
console.log('');
// Catatan 2026-09-22 malam: [LACAK] 1500 → "Seratus Lima Puluh Ribu Rupiah" yang dulu diminta
// di sini MEMANG KELIRU (salah hitung posisi digit). Yang benar "Seribu Lima Ratus Rupiah",
// dan itu sudah dibuktikan lewat nilai tersimpan 1.200.000 di berkasnya ([BUKTI]).
// Yang masih perlu dibuktikan tinggal nilai yang benar-benar akan dicetak kwitansi:
console.log('CARA MEMBUKTIKAN [LACAK] DENGAN EXCEL (sekali saja, 1 menit):');
console.log('  1. Buka "KWITANSI LPJ 2024 BLENDUNG.xlsm", masuk lembar "Cetak Kwitansi 40T".');
console.log('  2. Ketik 166389 di sel D17, lihat teks terbilangnya.');
console.log('  3. Yang diharapkan mesin kita:');
console.log('     "Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah"');
console.log('     Kalau berbeda, kirim teks yang muncul — berarti ada aturan yang salah gua baca.');
process.exitCode = gagal.length === 0 ? 0 : 1;
