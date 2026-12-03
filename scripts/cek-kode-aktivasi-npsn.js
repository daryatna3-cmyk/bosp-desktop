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

console.log('\nLULUS: ' + lulus + '  GAGAL: ' + gagal);
process.exit(gagal ? 1 : 0);
