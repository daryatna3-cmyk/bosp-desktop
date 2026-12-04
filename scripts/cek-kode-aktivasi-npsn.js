/* Cek kontrak kode aktivasi per-NPSN (arahan pemilik 2026-12-03, gambar 1 no. 4).
 *
 * Alat admin sekarang cukup diberi NPSN, lalu menandatangani kode dengan kunci privat
 * PRO. Yang diuji di sini: kode hasil alat admin BENAR-BENAR diterima oleh verifikator
 * yang dipakai aplikasi sekolah, dan kode itu tidak bisa dipakai sekolah lain.
 * Uji ini memakai kunci privat asli di %APPDATA%\BOSP\kunci-pro\privat.pem, jadi
 * hasilnya membuktikan pasangan kunci privat/publik masih cocok.
 *
 * Jalankan: node scripts/cek-kode-aktivasi-npsn.js
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const persetujuanAkun = require('../lib/persetujuan-akun');

let lulus = 0;
let gagal = 0;
function cek(nama, benar, pesan) {
  if (benar) { lulus++; console.log('  OK   ' + nama); }
  else { gagal++; console.log('  GAGAL ' + nama + (pesan ? ' — ' + pesan : '')); }
}

const berkasKunci = path.join(process.env.APPDATA || os.homedir(), 'BOSP', 'kunci-pro', 'privat.pem');
if (!fs.existsSync(berkasKunci)) {
  console.log('LEWAT: kunci privat tidak ada di ' + berkasKunci + ' — uji ini butuh kunci PRO asli.');
  process.exit(0);
}
const kunciPrivat = fs.readFileSync(berkasKunci, 'utf8');

/* Persis seperti alat-pro/server-kode-pro.js: NPSN saja, nomor pengajuan kosong. */
const npsn = '20233250';
const expiresAt = Date.now() + 14 * 24 * 60 * 60 * 1000;
const kode = persetujuanAkun.signKodePersetujuan({
  npsn,
  nomor: '',
  kecamatan: '',
  issuedAt: Date.now(),
  expiresAt
}, kunciPrivat);

cek('kode aktivasi NPSN berhasil ditandatangani', typeof kode === 'string' && kode.split('.').length === 2);
cek('kode aktivasi diterima untuk NPSN yang sama', persetujuanAkun.verifyKodePersetujuan(kode, { npsn }).ok === true);
cek('kode aktivasi ditolak untuk NPSN lain',
  persetujuanAkun.verifyKodePersetujuan(kode, { npsn: '20232589' }).kodeAlasan === 'KODE_NPSN_LAIN');
cek('teks kosong ditolak, bukan diloloskan',
  persetujuanAkun.verifyKodePersetujuan('', { npsn }).ok === false);

/* Kode aktivasi 8 karakter (arahan pemilik 2026-12-04). Bentuk inilah yang sekarang
 * dipakai alat admin dan berkas Excel; kode bertanda tangan di atas tetap diterima. */
const kodeSingkat = persetujuanAkun.buatKodeAktivasi(npsn);
cek('kode aktivasi pendek tepat 8 karakter',
  typeof kodeSingkat === 'string' && kodeSingkat.length === 8, String(kodeSingkat));
cek('kode pendek memakai huruf yang tidak mudah tertukar',
  persetujuanAkun.KODE_SINGKAT_RE.test(kodeSingkat));
cek('kode pendek selalu sama bila dibuat ulang (tidak berubah-ubah)',
  persetujuanAkun.buatKodeAktivasi(npsn) === kodeSingkat);
const cekSingkat = persetujuanAkun.verifyKodePersetujuan(kodeSingkat, { npsn });
cek('kode pendek diterima untuk NPSN yang sama', cekSingkat.ok === true, cekSingkat.alasan);
cek('kode pendek ditandai permanen', cekSingkat.permanen === true && cekSingkat.sisaHari === null);
cek('kode pendek tetap sah 5 tahun lagi',
  persetujuanAkun.verifyKodePersetujuan(kodeSingkat, { npsn, sekarang: Date.now() + 5 * 365 * 24 * 60 * 60 * 1000 }).ok === true);
cek('kode pendek ditolak untuk NPSN lain',
  persetujuanAkun.verifyKodePersetujuan(kodeSingkat, { npsn: '20232589' }).kodeAlasan === 'KODE_AKTIVASI_SALAH');
cek('kode pendek yang salah ketik ditolak',
  persetujuanAkun.verifyKodePersetujuan(kodeSingkat.slice(0, 7) + (kodeSingkat[7] === 'A' ? 'B' : 'A'), { npsn }).ok === false);
cek('kode pendek diterima dengan spasi dan huruf kecil',
  persetujuanAkun.verifyKodePersetujuan(' ' + kodeSingkat.toLowerCase().slice(0, 4) + ' ' + kodeSingkat.toLowerCase().slice(4) + ' ', { npsn }).ok === true);
cek('kode pendek tanpa NPSN ditolak dengan pesan jelas',
  persetujuanAkun.verifyKodePersetujuan(kodeSingkat, {}).kodeAlasan === 'KODE_NPSN_KOSONG');

console.log('\nLULUS: ' + lulus + '  GAGAL: ' + gagal);
process.exit(gagal ? 1 : 0);
