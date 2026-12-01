'use strict';

/*
 * buat-kode-persetujuan.js — alat ADMIN KECAMATAN untuk menyetujui pendaftaran akun sekolah.
 *
 * Alur lengkap:
 *   1. Sekolah mendaftar di aplikasi. Akun BELUM dibuat; aplikasi menampilkan kode
 *      pengajuan, mis. AJU-20233250-8KQ4M7XT. Sekolah mengirim kode itu ke Admin Kecamatan.
 *   2. Admin Kecamatan menjalankan skrip ini untuk membuat kode persetujuan.
 *   3. Sekolah menempelkan kode persetujuan di aplikasi. Akun dibuat dan instalasi terikat.
 *
 * Kode ditandatangani dengan kunci PRIVAT yang sama dengan kode PRO
 * (%APPDATA%\BOSP\kunci-pro\privat.pem). Siapa pun yang memegang kunci itu bisa menyetujui
 * pendaftaran sekolah mana pun — simpan di komputer admin, jangan dibagikan.
 *
 * KEADAAN SEKARANG (2026-12-01): kunci itu masih HANYA dipegang pemilik aplikasi, jadi
 * skrip ini dijalankan pemilik atas permintaan Admin Kecamatan. Kalau nanti alat ini
 * diserahkan ke Admin Kecamatan, kunci privatnya ikut diserahkan — itu keputusan pemilik,
 * bukan bawaan skrip.
 *
 * Contoh:
 *   node scripts/buat-kode-persetujuan.js --pengajuan AJU-20233250-8KQ4M7XT
 *   node scripts/buat-kode-persetujuan.js --pengajuan AJU-20233250-8KQ4M7XT --hari 30
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { uraiKodePengajuan, signKodePersetujuan, TTL_DEFAULT_MS } = require('../lib/persetujuan-akun');

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

function kunciPrivat() {
  const lokasi = process.env.BOSP_PRO_PRIVATE_KEY
    || path.join(process.env.APPDATA || '', 'BOSP', 'kunci-pro', 'privat.pem');
  if (!fs.existsSync(lokasi)) {
    console.error('Kunci privat tidak ditemukan di: ' + lokasi);
    console.error('Skrip ini harus dijalankan di komputer admin yang memegang kunci tersebut.');
    process.exit(1);
  }
  return crypto.createPrivateKey(fs.readFileSync(lokasi, 'utf8'));
}

function gagal(pesan) {
  console.error(pesan);
  process.exit(1);
}

const teksPengajuan = arg('pengajuan');
if (!teksPengajuan) {
  gagal('Pemakaian: node scripts/buat-kode-persetujuan.js --pengajuan AJU-20233250-8KQ4M7XT [--hari 14] [--kecamatan "Binong"]');
}

const pengajuan = uraiKodePengajuan(teksPengajuan);
if (!pengajuan.ok) gagal(pengajuan.alasan);

const hari = Number(arg('hari', ''));
const masaBerlaku = Number.isFinite(hari) && hari > 0 ? Math.round(hari * 24 * 60 * 60 * 1000) : TTL_DEFAULT_MS;

const issuedAt = Date.now();
const expiresAt = issuedAt + masaBerlaku;
const kode = signKodePersetujuan({
  npsn: pengajuan.npsn,
  nomor: pengajuan.nomor,
  kecamatan: arg('kecamatan'),
  issuedAt,
  expiresAt
}, kunciPrivat());

const tanggal = new Date(expiresAt).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });
console.log('');
console.log('PENGAJUAN   : ' + pengajuan.kode);
console.log('NPSN        : ' + pengajuan.npsn);
console.log('BERLAKU SAMPAI: ' + tanggal + '  (' + Math.round(masaBerlaku / 86400000) + ' hari)');
console.log('');
console.log('KODE PERSETUJUAN (kirim ke sekolah):');
console.log('');
console.log(kode);
console.log('');
console.log('Catatan: kode ini hanya berlaku di perangkat yang membuat pengajuan ' + pengajuan.kode + '.');
