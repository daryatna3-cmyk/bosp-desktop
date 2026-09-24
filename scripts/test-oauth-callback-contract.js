'use strict';
/*
 * Kontrak: GALAT DI CALLBACK LOGIN GOOGLE TIDAK BOLEH MENJADI 500.
 *
 * Permintaan pemilik 2026-09-25: "alihkan bro" — setelah jurnal produksi menunjukkan
 * 42 panggilan /auth/google/callback (banyak yang parameternya kacau) dan yang gagal
 * dijawab 500.
 *
 * Sebab aslinya: passport.authenticate('google', { failureRedirect: ... }) hanya menangani
 * KEGAGALAN AUTENTIKASI (done(null,false)). Galat yang DILEMPAR — mis. TokenError dari kode
 * otorisasi tidak sah — naik ke penangan galat Express, sehingga jawabannya 500.
 *
 * Yang dikunci di sini:
 *   1. Rute callback memakai BENTUK CALLBACK KUSTOM, bukan hanya failureRedirect.
 *   2. Cabang galat / tanpa user mengalihkan ke /?login=google-fail.
 *   3. Jalur SUKSES tidak diubah: req.user diisi lalu next() dipanggil.
 *   4. failureRedirect tidak boleh kembali ke rute ini.
 *
 * LAPISAN KEDUA (opsional, tidak menyala secara bawaan): uji perilaku sungguhan ke server
 * yang sedang hidup. Nyalakan dengan env BOSP_TEST_BASE, contoh:
 *   BOSP_TEST_BASE=https://kertas-kerja.my.id node scripts/test-oauth-callback-contract.js
 * Dipisah dari bawaan dengan sengaja: jawabannya bergantung pada PROSES yang sedang berjalan,
 * bukan pada kode di cakram — dan di proyek ini proses lama pernah memakai kode lama, sehingga
 * uji seperti itu bisa memberi alarm palsu tepat setelah suntingan backend.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

/* ---------- 1. Ambil blok rutenya (dibatasi rute berikutnya di indentasi yang sama) ---------- */
const awal = server.indexOf("app.get('/auth/google/callback'");
assert.ok(awal >= 0, 'harus ada rute /auth/google/callback');

// Batas blok = penutup rute ini, yaitu `  });` pada indentasi 2 spasi. Isi rutenya menjorok
// lebih dalam, jadi penutup pertama yang ketemu dipastikan milik rute ini.
// Ditulis lewat String.fromCharCode supaya tidak bergantung pada escape backslash di berkas.
const NL = String.fromCharCode(10);
const akhir = server.indexOf(NL + '  });', awal);
assert.ok(akhir > awal, 'penutup rute /auth/google/callback tidak ditemukan');
const blok = server.slice(awal, akhir + 6);

/* ---------- 2. Bentuk callback kustom ---------- */
assert.ok(
  /passport\.authenticate\('google',\s*\{\s*session:\s*false\s*\},\s*\(err,\s*user\)/.test(blok),
  'rute harus memakai bentuk callback kustom (err, user) supaya galat yang dilempar bisa ditangkap'
);

/* ---------- 3. Cabang galat mengalihkan, bukan melempar ---------- */
assert.ok(
  /res\.redirect\('\/\?login=google-fail'\)/.test(blok),
  'cabang galat / tanpa user harus mengalihkan ke /?login=google-fail'
);

/* ---------- 4. Jalur sukses tidak berubah ---------- */
assert.ok(/req\.user = user;/.test(blok), 'jalur sukses harus tetap mengisi req.user');
assert.ok(/next\(\);/.test(blok), 'jalur sukses harus melanjutkan ke penangan berikutnya');

/* ---------- 5. Pola lama penyebab 500 tidak boleh kembali ---------- */
assert.ok(
  !/failureRedirect:/.test(blok),
  'rute ini tidak boleh kembali hanya memakai failureRedirect — itulah penyebab jawaban 500'
);

console.log('OK  kontrak callback Google: bentuk callback kustom, galat dialihkan, jalur sukses utuh');

/* ---------- Lapisan kedua (opsional): perilaku sungguhan ---------- */
const base = (process.env.BOSP_TEST_BASE || '').trim();
if (!base) {
  console.log('LEWATI uji perilaku (set BOSP_TEST_BASE untuk menjalankannya ke server yang hidup)');
} else {
  const http = require('http');
  const https = require('https');
  const alamat = new URL('/auth/google/callback?code=bogus&authuser=5', base);
  const pengangkut = alamat.protocol === 'https:' ? https : http;

  const permintaan = pengangkut.get({
    hostname: alamat.hostname,
    port: alamat.port || (alamat.protocol === 'https:' ? 443 : 80),
    path: alamat.pathname + alamat.search,
    timeout: 20000
  }, (res) => {
    const lokasi = res.headers.location || '';
    console.log('UJI PERILAKU  ' + base + '  ->  status ' + res.statusCode + '  |  Location: ' + lokasi);
    res.resume();
    try {
      assert.notStrictEqual(res.statusCode, 500, 'callback dengan kode tidak sah TIDAK BOLEH menjawab 500');
      assert.strictEqual(res.statusCode, 302, 'callback dengan kode tidak sah harus dialihkan (302)');
      assert.ok(lokasi.indexOf('login=google-fail') >= 0, 'pengalihan harus menuju /?login=google-fail');
      console.log('OK  uji perilaku: 302 -> /?login=google-fail (bukan 500)');
    } catch (e) {
      console.error('GAGAL ' + e.message);
      process.exitCode = 1;
    }
  });

  permintaan.on('timeout', () => {
    permintaan.destroy();
    console.error('GAGAL uji perilaku: melewati batas waktu 20 detik');
    process.exitCode = 1;
  });
  permintaan.on('error', (e) => {
    console.error('GAGAL uji perilaku: ' + e.message);
    process.exitCode = 1;
  });
}
