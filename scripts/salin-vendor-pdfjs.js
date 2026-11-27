'use strict';

/*
 * salin-vendor-pdfjs.js — menyalin berkas pdf.js dari node_modules ke public/vendor/pdfjs.
 *
 * Pratinjau PDF di aplikasi memakai pdf.js (bukan penampil bawaan browser) karena
 * jendela Electron tidak punya penampil PDF. Berkas yang dibutuhkan harus ada di
 * folder public supaya disajikan oleh server lokal tanpa internet.
 *
 * Jalankan setelah `npm install` atau saat memperbarui pdfjs-dist:
 *   npm run vendor:pdfjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SUMBER = path.join(ROOT, 'node_modules', 'pdfjs-dist');
const TUJUAN = path.join(ROOT, 'public', 'vendor', 'pdfjs');

const BERKAS = ['build/pdf.min.mjs', 'build/pdf.worker.min.mjs'];
const FOLDER = ['standard_fonts', 'cmaps'];

function salinBerkas(relatif) {
  const dari = path.join(SUMBER, relatif);
  const ke = path.join(TUJUAN, path.basename(relatif));
  if (!fs.existsSync(dari)) throw new Error('Tidak ada: ' + dari);
  fs.mkdirSync(path.dirname(ke), { recursive: true });
  fs.copyFileSync(dari, ke);
  return path.basename(ke) + ' (' + Math.round(fs.statSync(ke).size / 1024) + ' KB)';
}

function salinFolder(nama) {
  const dari = path.join(SUMBER, nama);
  const ke = path.join(TUJUAN, nama);
  if (!fs.existsSync(dari)) throw new Error('Tidak ada: ' + dari);
  fs.mkdirSync(ke, { recursive: true });
  let jumlah = 0;
  for (const item of fs.readdirSync(dari)) {
    const asal = path.join(dari, item);
    if (!fs.statSync(asal).isFile()) continue;
    fs.copyFileSync(asal, path.join(ke, item));
    jumlah += 1;
  }
  return nama + ' (' + jumlah + ' berkas)';
}

try {
  fs.mkdirSync(TUJUAN, { recursive: true });
  for (const berkas of BERKAS) console.log('  ' + salinBerkas(berkas));
  for (const folder of FOLDER) console.log('  ' + salinFolder(folder));
  console.log('Selesai: ' + path.relative(ROOT, TUJUAN));
} catch (error) {
  console.error('[vendor:pdfjs] ' + error.message);
  process.exitCode = 1;
}
