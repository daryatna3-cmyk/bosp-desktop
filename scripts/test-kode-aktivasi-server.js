/* Membuktikan kode aktivasi 8 karakter yang dihitung Edge Function (Deno/WebCrypto)
 * IDENTIK dengan yang dihitung aplikasi (node:crypto di lib/persetujuan-akun.js).
 * Kalau ini gagal, semua kode yang sudah dibagikan ke sekolah jadi tidak sah.
 */
'use strict';

const crypto = require('crypto');
const path = require('path');

const persetujuan = require(path.join(__dirname, '..', 'lib', 'persetujuan-akun'));

const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const RAHASIA = Buffer.from(
  '531748ec82d7e0060c62a8b15106d05516ca57e552a2be7c4cf7eb3807a295d9', 'hex');

/** Salinan logika supabase/functions/aktivasi-sekolah/index.ts (kodeAktivasi). */
function versiServer(npsn) {
  const sidik = crypto.createHmac('sha256', RAHASIA)
    .update('AKTIVASI-' + 8 + '|' + String(npsn).replace(/\D/g, ''), 'utf8')
    .digest();
  let keluar = '';
  for (let i = 0; i < 8; i += 1) keluar += ALFABET[sidik[i] % ALFABET.length];
  return keluar;
}

/* NPSN contoh: dua dari daftar sekolah nyata + dua nomor acak berformat sama. */
const daftar = ['20232585', '20233250', '20233548', '20232589', '20239999', '20230001'];

let gagal = 0;
for (const npsn of daftar) {
  const a = persetujuan.buatKodeAktivasi(npsn);
  const b = versiServer(npsn);
  const cocok = a === b && persetujuan.periksaKodeAktivasi(b, npsn);
  if (!cocok) gagal += 1;
  console.log((cocok ? 'COCOK ' : 'BEDA  ') + npsn + '  app=' + a + '  server=' + b);
}

/* Rahasia harus 32 byte (hex 64) — kalau bukan, WebCrypto menolak importKey. */
console.log('panjang rahasia (byte):', RAHASIA.length);

/* Huruf yang mudah tertukar tidak boleh pernah muncul. */
const berbahaya = daftar.map(versiServer).join('');
const terlarang = /[IO01]/.test(berbahaya);
console.log('ada huruf terlarang (I/O/0/1):', terlarang);

if (gagal || RAHASIA.length !== 32 || terlarang) {
  console.log('HASIL: GAGAL');
  process.exit(1);
}
console.log('HASIL: LULUS ' + daftar.length + '/' + daftar.length);
