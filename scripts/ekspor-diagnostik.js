'use strict';

/*
 * ekspor-diagnostik.js — bungkus keadaan aplikasi jadi satu berkas .zip untuk
 * penelusuran masalah.
 *
 *   node scripts/ekspor-diagnostik.js                     -> rilis\diagnostik-bosp-<versi>-<waktu>.zip
 *   node scripts/ekspor-diagnostik.js --keluaran D:\x.zip
 *
 * Sejak item 9 (2026-12-06) isi paketnya disusun oleh `lib/diagnostik.js`, modul yang
 * SAMA yang dipakai menu "Kirim Laporan Masalah…" di aplikasi. Dulu seluruh logikanya
 * hanya ada di skrip ini, dan skrip tidak ikut dipaket (`!scripts/**`), sehingga
 * pengguna aplikasi terpasang sama sekali tidak punya jalan untuk membuat paket ini.
 *
 * Isi zip (semuanya teks, tanpa isi BKU/BHP dan tanpa sandi):
 *   info.json, lingkungan.json, basisdata.json, templat.json, paket.json, zona-beku.txt
 */

const fs = require('fs');
const path = require('path');
const diagnostik = require('../lib/diagnostik');

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

(async () => {
  const PAKET = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  const waktu = new Date();
  const cap = waktu.toISOString().replace(/[:.]/g, '-');
  const bawaan = path.join(__dirname, '..', 'rilis', 'diagnostik-bosp-' + PAKET.version + '-' + cap + '.zip');
  const tujuan = path.resolve(arg('keluaran', bawaan));

  const isi = await diagnostik.susunZip({ waktu });
  fs.mkdirSync(path.dirname(tujuan), { recursive: true });
  fs.writeFileSync(tujuan, isi);

  console.log('Diagnostik dibuat: ' + tujuan);
  console.log('  versi   : ' + PAKET.version);
  console.log('  ukuran  : ' + (isi.length / 1024).toFixed(1) + ' KB');
  console.log('  isi     : info, lingkungan, basisdata, templat, paket, zona-beku');
})().catch(e => {
  console.error('Gagal membuat diagnostik: ' + e.message);
  process.exit(1);
});
