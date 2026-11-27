'use strict';

/*
 * uji-pembaruan.js — memeriksa rantai pembaruan TANPA membuka jendela Electron.
 *
 * Yang diuji:
 *   1. %APPDATA%\BOSP\update.json terbaca (jalur yang sama dengan main.js)
 *   2. manifest di URL itu bisa diambil
 *   3. perbandingan versi berjalan
 *
 * Pakai:
 *   node scripts\uji-pembaruan.js
 *   node scripts\uji-pembaruan.js --versi 1.0.3   (simulasi aplikasi lama)
 */

const fs = require('fs');
const path = require('path');

const appPaths = require('../lib/app-paths');
const updater = require('../lib/updater');

function arg(nama, bawaan) {
  const i = process.argv.indexOf('--' + nama);
  if (i === -1) return bawaan;
  return process.argv[i + 1] || bawaan;
}

const berkas = path.join(appPaths.APP_DATA_ROOT, 'update.json');
const paket = require('../package.json');
const versiSekarang = arg('versi', paket.version);

function gagal(pesan) {
  console.error('GAGAL: ' + pesan);
  process.exit(1);
}

console.log('Berkas manifest : ' + berkas);
if (!fs.existsSync(berkas)) gagal('update.json tidak ada di ' + berkas);

let isi;
try {
  isi = JSON.parse(fs.readFileSync(berkas, 'utf8'));
} catch (error) {
  gagal('update.json bukan JSON valid: ' + error.message);
}
if (!isi || !isi.url) gagal('update.json tidak punya field "url"');

console.log('URL manifest    : ' + isi.url);
console.log('Versi sekarang  : ' + versiSekarang);

updater.periksa({ url: String(isi.url).trim(), versiSekarang })
  .then((info) => {
    console.log('Versi tersedia  : ' + info.versiBaru);
    console.log('Ada pembaruan   : ' + (info.adaPembaruan ? 'ya' : 'tidak'));
    console.log('Catatan         : ' + String((info.manifest && info.manifest.notes) || '-'));
    console.log('SHA256 manifest : ' + String((info.manifest && info.manifest.sha256) || '-'));
    console.log('OK');
  })
  .catch((error) => gagal(error.message));
