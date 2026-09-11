'use strict';
/*
 * Kontrak: pembacaan sheet dari berkas template disimpan sementara, dengan cara yang AMAN.
 *
 * Latar: pembacaan template diulang PENUH setiap permintaan. Terukur sebelum perbaikan -
 * membuka berkas 8,84 MB 57,7 ms; penafsiran BKU 495,3 ms, BHP 446,9 ms, PAJAK 161,5 ms.
 *
 * Yang dikunci di sini (semuanya wajib, karena masing-masing menutup satu cara cache jadi basi):
 *   1. Pembacaan template dibungkus penyimpanan sementara.
 *   2. mtime berkas masuk KE DALAM kunci — jadi berkas berubah = kunci berubah = otomatis
 *      tidak basi, tanpa perlu titik pembatalan manual.
 *   3. Seluruh argumen pembeda SCOPE (npsn + daftar sekolah yang diizinkan) masuk ke dalam
 *      kunci. Ini yang mencegah hasil satu sekolah/kecamatan tersaji ke sekolah/kecamatan lain.
 *   4. Hasil disalin dalam (deep clone) saat disimpan DAN saat diserahkan, karena pemanggil
 *      mengubah isinya di tempat. Kalau tidak, isi cache ikut rusak.
 *   5. Pemanggilan langsung yang lama sudah tidak ada lagi.
 *   6. Yang disimpan HANYA pembacaan template; lapisan basis data tetap dihitung ulang.
 *
 * Uji ini menjaga agar perbaikan performa tidak dibatalkan diam-diam oleh penyuntingan
 * berikutnya — dan agar cara "aman" yang diminta pemilik tetap utuh.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'server.js');
const src = fs.readFileSync(file, 'utf8');

// 1. Helper kunci + penyalin dalam ada.
assert.ok(src.includes('function kunciPembacaanSheet('), 'helper kunci pembacaan sheet harus ada');
assert.ok(src.includes('function salinDalam('), 'penyalin dalam harus ada');
assert.ok(src.includes('const SHEET_READ_CACHE_TTL_MS = TEMPLATE_SHEET_CACHE_TTL_MS;'),
  'TTL cache harus mengikuti TTL pembacaan template yang sudah ada');

const badanKunci = /function kunciPembacaanSheet\([\s\S]*?\n\}/.exec(src);
assert.ok(badanKunci, 'badan helper kunci harus ditemukan');

// 2. mtime WAJIB ada di dalam kunci (ini pengaman kesegaran berkas).
assert.ok(/templateMtimeMs\(srcFile\)/.test(badanKunci[0]),
  'mtime berkas WAJIB ada di dalam kunci supaya berkas berubah tidak menyajikan data basi');

// 3. Argumen pembeda scope WAJIB ada di dalam kunci (ini pengaman kebocoran antarwilayah).
for (const wajib of ['name', 'maxRows', 'viewNpsn', 'srcFile', 'q', 'allowedNpsns', 'headerRows', 'schoolViewer']) {
  assert.ok(new RegExp('\\b' + wajib + '\\b').test(badanKunci[0]),
    'argumen pembeda "' + wajib + '" WAJIB masuk ke dalam kunci cache');
}
assert.ok(/allowedNpsns[\s\S]{0,80}join/.test(badanKunci[0]),
  'daftar sekolah yang diizinkan harus ikut ke kunci, bukan hanya dihitung sekali');

// 4. Pembungkusan di tempat pemanggilan + salin dalam pada penyimpanan DAN penyerahan.
const blok = /const kunciBaca = kunciPembacaanSheet\([\s\S]*?SHEET_READ_CACHE_TTL_MS\n?\s*\)\)?;/.exec(src);
assert.ok(blok, 'pemanggilan viewSheet harus dibungkus penyimpanan sementara');
assert.ok(/regionalCache\.wrap\(/.test(blok[0]), 'harus memakai regionalCache.wrap');
const jumlahSalin = (blok[0].match(/salinDalam\(/g) || []).length;
assert.ok(jumlahSalin >= 2,
  'salin dalam harus dipakai DUA kali (saat menyimpan dan saat menyerahkan); ditemukan ' + jumlahSalin);

// 5. Pemanggilan langsung yang lama sudah hilang.
assert.ok(!src.includes('let out = await viewSheet('),
  'pemanggilan viewSheet langsung tanpa cache tidak boleh ada lagi');

// 6. Lapisan basis data TIDAK ikut dibungkus: override dataset & engine tetap di luar blok cache.
const posCache = src.indexOf('const kunciBaca = kunciPembacaanSheet(');
const posOverlay = src.indexOf('applyRegionalDatasetRows', posCache);
const posEngine = src.indexOf('computedForEntry', posCache);
assert.ok(posOverlay > posCache, 'override dataset harus tetap dihitung setelah pembacaan sheet');
assert.ok(posEngine > posCache, 'hitungan engine harus tetap dihitung setelah pembacaan sheet');

console.log('Kontrak cache pembacaan sheet: PASS');
