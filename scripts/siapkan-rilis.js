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
const catatan = arg('catatan', '');
let dasar = arg('dasar', '').replace(/\/+$/, '');
const repo = arg('repo').trim();
if (!dasar && repo) dasar = 'https://github.com/' + repo.replace(/^\/+|\/+$/g, '') + '/releases/latest/download';
if (!dasar) dasar = 'https://kertas-kerja.my.id/update/bosp';

if (!exe || !fs.existsSync(exe)) {
  console.error('Wajib: --exe "path installer.exe" (berkas tidak ditemukan).');
  process.exit(1);
}
if (!/^\d+\.\d+\.\d+$/.test(versi)) {
  console.error('Wajib: --versi 1.1.0 (format tiga angka).');
  process.exit(1);
}

const namaBerkas = path.basename(exe);
const tujuanFolder = path.resolve('rilis');
fs.mkdirSync(tujuanFolder, { recursive: true });
const tujuanExe = path.join(tujuanFolder, namaBerkas);
fs.copyFileSync(exe, tujuanExe);

const hash = sha256(tujuanExe);
const manifest = {
  version: versi,
  url: dasar + '/' + encodeURIComponent(namaBerkas),
  sha256: hash,
  notes: catatan || ('Versi ' + versi)
};
fs.writeFileSync(path.join(tujuanFolder, 'latest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const mb = (fs.statSync(tujuanExe).size / 1048576).toFixed(1);
console.log('Folder siap unggah: ' + tujuanFolder);
console.log('  ' + namaBerkas + '  (' + mb + ' MB)');
console.log('  latest.json');
console.log('');
console.log('sha256 : ' + hash);
console.log('url    : ' + manifest.url);
console.log('');
console.log('Unggah KEDUA berkas ke hosting, folder yang sama dengan alamat di atas.');
if (Number(mb) > 100) {
  console.log('');
  console.log('Peringatan: ukuran > 100 MB. Jangan pakai Google Drive untuk berkas ini;');
  console.log('gunakan hosting statis atau GitHub Releases.');
}
