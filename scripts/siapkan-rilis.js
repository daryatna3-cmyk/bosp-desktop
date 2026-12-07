'use strict';

/*
 * siapkan-rilis.js — menyiapkan berkas untuk diunggah ke hosting (pembaruan aplikasi).
 *
 *   node scripts/siapkan-rilis.js --exe "D:\build\BOSP-Setup-1.1.0.exe" --versi 1.1.0 ^
 *        --catatan "Perbaikan tampilan" --dasar https://kertas-kerja.my.id/update/bosp
 *
 * Hasil di folder rilis\ :
 *   BOSP-Setup-1.1.0.exe   (salinan installer)
 *   latest.json            (manifest: versi, url, sha256, catatan)
 *
 * Tinggal unggah KEDUA berkas itu ke hosting, di folder yang sama dengan --dasar.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

function sha256(berkas) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(berkas, 'r');
  const buffer = Buffer.alloc(1024 * 1024);
  try {
    let dibaca = 0;
    do {
      dibaca = fs.readSync(fd, buffer, 0, buffer.length, null);
      if (dibaca > 0) hash.update(buffer.subarray(0, dibaca));
    } while (dibaca > 0);
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

const exe = arg('exe');
const versi = arg('versi');
let catatan = arg('catatan', '');
let dasar = arg('dasar', '').replace(/\/+$/, '');
const repo = arg('repo').trim();
if (!dasar && repo) dasar = 'https://github.com/' + repo.replace(/^\/+|\/+$/g, '') + '/releases/latest/download';
/* Bawaan = GitHub Releases repo ini. Dulu bawaannya hosting kertas-kerja.my.id,
 * dan hosting itu akhirnya mati: aplikasi berhasil membaca manifest lalu GAGAL
 * mengunduh installer dengan "connect ETIMEDOUT 103.55.37.172:443". Alamat unduhan
 * sekarang harus selalu menunjuk tempat berkasnya benar-benar ada. */
if (!dasar) dasar = 'https://github.com/daryatna3-cmyk/bosp-desktop/releases/latest/download';

if (!exe || !fs.existsSync(exe)) {
  console.error('Wajib: --exe "path installer.exe" (berkas tidak ditemukan).');
  process.exit(1);
}
if (!/^\d+\.\d+\.\d+$/.test(versi)) {
  console.error('Wajib: --versi 1.1.0 (format tiga angka).');
  process.exit(1);
}

/* Catatan rilis diambil dari git: docs/rilis/v<versi>.md (lihat docs/rilis/README.md).
 * Dulu teksnya hanya dari --catatan, sehingga riwayat "versi ini berubah apa" hilang
 * bersama folder rilis. Bila berkas versi itu belum ada, perintah BERHENTI — lebih baik
 * gagal di sini daripada mengirim pembaruan tanpa keterangan. --catatan tetap menang
 * bila diberikan (untuk keadaan darurat). */
if (!catatan) {
  const berkasCatatan = path.join(__dirname, '..', 'docs', 'rilis', 'v' + versi + '.md');
  if (!fs.existsSync(berkasCatatan)) {
    console.error('Catatan rilis belum ada: docs/rilis/v' + versi + '.md');
    console.error('Buat kerangkanya dulu: node scripts/catat-rilis.js --versi ' + versi);
    process.exit(1);
  }
  const isi = fs.readFileSync(berkasCatatan, 'utf8').trim();
  if (!/^\s*[-*]\s+\S/m.test(isi)) {
    console.error('Catatan rilis kosong (belum ada butir): docs/rilis/v' + versi + '.md');
    process.exit(1);
  }
  catatan = isi.slice(0, 4000);
  console.log('Catatan rilis diambil dari docs/rilis/v' + versi + '.md');
}

const namaBerkas = path.basename(exe);
const tujuanFolder = path.resolve('rilis');

/* --kering: hitung semuanya, cetak hasilnya, tapi JANGAN menulis apa pun ke rilis\.
 * Alasannya nyata: menjalankan skrip ini untuk mencoba-coba pernah menimpa
 * rilis\latest.json milik versi yang sudah terbit. Dengan mode kering, percobaan
 * aman. */
const kering = process.argv.includes('--kering');
if (kering) {
  const isi = fs.readFileSync(exe);
  const hashKering = crypto.createHash('sha256').update(isi).digest('hex');
  console.log('[KERING] Versi      : ' + versi);
  console.log('[KERING] Berkas     : ' + namaBerkas + '  (' + (isi.length / 1048576).toFixed(1) + ' MB)');
  console.log('[KERING] sha256     : ' + hashKering);
  console.log('[KERING] url        : ' + (dasar + '/' + encodeURIComponent(namaBerkas)));
  console.log('[KERING] catatan    : ' + catatan.length + ' karakter (dari docs/rilis/v' + versi + '.md)');
  console.log('[KERING] Tidak ada berkas yang ditulis. Jalankan tanpa --kering untuk membuat rilis\\latest.json.');
  process.exit(0);
}

fs.mkdirSync(tujuanFolder, { recursive: true });
/* --tanpa-salin: hanya menulis latest.json. Dipakai ketika installer sudah diunggah
 * sebagai aset rilis (GitHub) dan menyalin 200+ MB ke rilis\ cuma memakan ruang —
 * kebijakan pemilik: project cukup menyimpan dua versi pemasang. */
const tanpaSalin = process.argv.includes('--tanpa-salin');
const tujuanExe = path.join(tujuanFolder, namaBerkas);
if (!tanpaSalin) fs.copyFileSync(exe, tujuanExe);

const hash = sha256(tanpaSalin ? exe : tujuanExe);
/* ---------- kanal, versi minimum, dan versi sebelumnya (item 5) ----------
 *
 * Aplikasi sekarang membaca tiga kunci tambahan dari manifest. Semuanya OPSIONAL:
 * manifest lama tanpa kunci ini tetap terbaca, jadi rilis yang sudah terbit tidak
 * perlu diubah.
 *
 *   --kanal beta                 kanal rilis (bawaan: stable)
 *   --minimum 3.0.20             versi terendah yang masih didukung; di bawah itu
 *                                pembaruan menjadi wajib dan "Nanti" tidak berlaku
 *   --sebelumnya 3.0.20          versi sebelumnya (untuk tombol "Pasang Versi Sebelumnya…")
 *   --sebelumnya-sha256 <hash>   sha256 installer versi sebelumnya
 *
 * `sebelumnya` hanya ditulis bila kedua nilai diberikan. Tanpa sha256, tombol kembali
 * tidak akan dipakai — dan lebih baik tidak menawarkannya sama sekali daripada
 * mengunduh berkas yang tidak bisa diperiksa keutuhannya.
 */
const kanal = (arg('kanal', 'stable') || 'stable').trim().toLowerCase();
if (!['stable', 'beta'].includes(kanal)) {
  console.error('--kanal harus "stable" atau "beta" (diberikan: ' + kanal + ').');
  process.exit(1);
}
const minimum = arg('minimum', '').trim();
if (minimum && !/^\d+\.\d+\.\d+$/.test(minimum)) {
  console.error('--minimum harus berbentuk tiga angka, mis. 3.0.20 (diberikan: ' + minimum + ').');
  process.exit(1);
}
if (minimum && /^\d+\.\d+\.\d+$/.test(minimum)) {
  const angka = v => String(v).split('.').map(Number);
  const [ax, ay, az] = angka(minimum);
  const [bx, by, bz] = angka(versi);
  const lebihBesar = ax > bx || (ax === bx && (ay > by || (ay === by && az > bz)));
  if (lebihBesar) {
    console.error('--minimum (' + minimum + ') lebih besar dari versi yang dirilis (' + versi + ').');
    process.exit(1);
  }
}

const versiSebelumnya = arg('sebelumnya', '').trim();
const shaSebelumnya = arg('sebelumnya-sha256', '').trim();
let sebelumnya = null;
if (versiSebelumnya) {
  if (!/^\d+\.\d+\.\d+$/.test(versiSebelumnya)) {
    console.error('--sebelumnya harus berbentuk tiga angka (diberikan: ' + versiSebelumnya + ').');
    process.exit(1);
  }
  if (versiSebelumnya === versi) {
    console.error('--sebelumnya tidak boleh sama dengan versi yang dirilis.');
    process.exit(1);
  }
  if (!/^[0-9a-f]{64}$/i.test(shaSebelumnya)) {
    console.error('--sebelumnya butuh --sebelumnya-sha256 berisi 64 huruf/angka hex.');
    console.error('Ambil dengan: node scripts/siapkan-rilis.js --exe <installer-lama> --versi x --kering');
    process.exit(1);
  }
  /* Alamat versi sebelumnya TIDAK boleh memakai ".../releases/latest/download/...".
   * Jalur itu selalu menunjuk rilis TERBARU, jadi begitu versi baru terbit, berkas versi
   * lama tidak ada lagi di sana dan tombol "Pasang Versi Sebelumnya…" mengunduh 404 —
   * persis kegagalan "connect/latest" yang pernah membuat pembaruan mati. Karena itu
   * alamatnya diarahkan ke rilis BERTAG: /releases/download/v<versi>/<berkas>. */
  const berkasSebelumnya = 'BOSP-Setup-' + versiSebelumnya + '.exe';
  const urlSebelumnya = /\/releases\/latest\/download$/.test(dasar)
    ? dasar.replace(/\/releases\/latest\/download$/, '/releases/download/v' + versiSebelumnya) + '/' + encodeURIComponent(berkasSebelumnya)
    : dasar + '/' + encodeURIComponent(berkasSebelumnya);
  sebelumnya = {
    version: versiSebelumnya,
    url: urlSebelumnya,
    sha256: shaSebelumnya.toLowerCase()
  };
}

const manifest = {
  version: versi,
  url: dasar + '/' + encodeURIComponent(namaBerkas),
  sha256: hash,
  channel: kanal,
  notes: catatan || ('Versi ' + versi)
};
if (minimum) manifest.minimum = minimum;
if (sebelumnya) manifest.sebelumnya = sebelumnya;
fs.writeFileSync(path.join(tujuanFolder, 'latest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const mb = (fs.statSync(tanpaSalin ? exe : tujuanExe).size / 1048576).toFixed(1);
console.log('Folder siap unggah: ' + tujuanFolder);
console.log('  ' + namaBerkas + '  (' + mb + ' MB)' + (tanpaSalin ? '  [tidak disalin, memakai berkas di ' + path.dirname(exe) + ']' : ''));
console.log('  latest.json');
console.log('');
console.log('sha256 : ' + hash);
console.log('url    : ' + manifest.url);
console.log('kanal  : ' + kanal + (minimum ? '   minimum: ' + minimum : '') + (sebelumnya ? '   sebelumnya: ' + sebelumnya.version : ''));
console.log('');
console.log('Unggah KEDUA berkas ke hosting, folder yang sama dengan alamat di atas.');
if (Number(mb) > 100) {
  console.log('');
  console.log('Peringatan: ukuran > 100 MB. Jangan pakai Google Drive untuk berkas ini;');
  console.log('gunakan hosting statis atau GitHub Releases.');
}
