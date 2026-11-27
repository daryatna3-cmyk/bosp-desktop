'use strict';

/*
 * lepas-ikatan-akun.js — melihat / melepas ikatan perangkat ke akun.
 *
 * Aplikasi desktop mengikat satu instalasi ke satu akun (akun pertama yang login).
 * Kalau laptop dipindah tangan, salah login, atau akun sekolah berubah, ikatan perlu
 * dilepas oleh pemilik.
 *
 *   node scripts/lepas-ikatan-akun.js              -> lihat ikatan sekarang
 *   node scripts/lepas-ikatan-akun.js --lepas      -> lepas ikatan (cadangan dulu)
 *
 * Tutup aplikasi dulu supaya tidak ada dua penulis ke basis data.
 */

const ikatan = require('../lib/ikatan-akun');
const backup = require('../lib/local-backup');
const path = require('path');
const appPaths = require('../lib/app-paths');

function arg(nama) {
  return process.argv.includes('--' + nama);
}

(async () => {
  const sekarang = await ikatan.baca();
  if (!sekarang) {
    console.log('Perangkat BELUM terikat ke akun mana pun.');
    console.log('Akun pertama yang berhasil login akan menjadi pemilik instalasi ini.');
    return;
  }

  console.log('Ikatan perangkat sekarang:');
  console.log('  Akun        : ' + sekarang.username);
  console.log('  Sekolah     : ' + (sekarang.namaSekolah || '-') + (sekarang.npsn ? ' (NPSN ' + sekarang.npsn + ')' : ''));
  console.log('  Sejak       : ' + (sekarang.dibuat || '-'));
  console.log('  Basis data  : ' + path.join(appPaths.DATA_DIR, 'bosp.db'));

  if (!arg('lepas')) {
    console.log('');
    console.log('Tidak ada perubahan. Tambahkan --lepas kalau memang ingin melepas ikatan.');
    return;
  }

  console.log('');
  console.log('Membuat cadangan dulu sebelum melepas ikatan…');
  try {
    const hasil = await backup.runBackup({ force: true, name: 'sebelum-lepas-ikatan-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') });
    console.log('Cadangan: ' + hasil.dir);
  } catch (error) {
    console.error('Cadangan gagal: ' + error.message);
    console.error('Ikatan TIDAK dilepas. Perbaiki penyebabnya dulu.');
    process.exit(1);
  }

  await ikatan.lepas();
  console.log('');
  console.log('Ikatan dilepas. Akun pertama yang login berikutnya akan mengikat perangkat ini.');
})().catch(error => {
  console.error('Gagal: ' + error.message);
  process.exit(1);
});
