'use strict';

/*
 * catat-rilis.js — kelola berkas catatan rilis di git: docs/rilis/v<versi>.md
 *
 *   node scripts/catat-rilis.js --versi 3.0.20      buat kerangka (tidak menimpa)
 *   node scripts/catat-rilis.js --periksa 3.0.20    periksa berkas ada & terisi
 *   node scripts/catat-rilis.js --daftar            daftar versi yang punya catatan
 *
 * Tanpa --versi, versi diambil dari package.json. Lihat docs/rilis/README.md.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'docs', 'rilis');
const VERSI_PAKET = require(path.join(ROOT, 'package.json')).version;

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

function berkas(versi) {
  return path.join(DIR, 'v' + versi + '.md');
}

function judul(teks) {
  const baris = String(teks || '').split(/\r?\n/).map(b => b.trim()).filter(Boolean);
  return baris.length ? baris[0].replace(/^#+\s*/, '') : '';
}

function periksa(versi) {
  const f = berkas(versi);
  if (!fs.existsSync(f)) return { ok: false, alasan: 'belum ada: ' + path.relative(ROOT, f) };
  const isi = fs.readFileSync(f, 'utf8');
  const butir = isi.split(/\r?\n/).filter(b => /^\s*[-*]\s+\S/.test(b));
  if (!butir.length) return { ok: false, alasan: 'belum ada butir catatan di ' + path.relative(ROOT, f) };
  if (!judul(isi)) return { ok: false, alasan: 'judul kosong di ' + path.relative(ROOT, f) };
  return { ok: true, isi, butir: butir.length };
}

const daftar = process.argv.includes('--daftar');
if (daftar) {
  if (!fs.existsSync(DIR)) {
    console.log('Belum ada docs/rilis.');
    process.exit(0);
  }
  const files = fs.readdirSync(DIR).filter(n => /^v\d+\.\d+\.\d+\.md$/.test(n)).sort();
  if (!files.length) console.log('Belum ada catatan rilis per versi.');
  for (const n of files) {
    const isi = fs.readFileSync(path.join(DIR, n), 'utf8');
    console.log(n.replace(/^v|\.md$/g, '').padEnd(10) + ' ' + judul(isi));
  }
  process.exit(0);
}

const versiPeriksa = arg('periksa');
if (versiPeriksa) {
  const hasil = periksa(versiPeriksa);
  if (!hasil.ok) {
    console.error('Catatan rilis BELUM SIAP — ' + hasil.alasan);
    process.exit(1);
  }
  console.log('Catatan rilis v' + versiPeriksa + ' siap (' + hasil.butir + ' butir).');
  console.log('Judul: ' + judul(hasil.isi));
  process.exit(0);
}

const versi = arg('versi', VERSI_PAKET);
if (!/^\d+\.\d+\.\d+$/.test(versi)) {
  console.error('Versi tidak sah: ' + versi + ' (harus tiga angka, mis. 3.0.20).');
  process.exit(1);
}

fs.mkdirSync(DIR, { recursive: true });
const f = berkas(versi);
if (fs.existsSync(f)) {
  console.log('Sudah ada: ' + path.relative(ROOT, f) + ' — tidak ditimpa.');
  console.log('Judul: ' + judul(fs.readFileSync(f, 'utf8')));
  process.exit(0);
}

const kerangka = [
  '# v' + versi + ' — ringkas satu baris',
  '',
  'Tulis dari sudut pandang pemakai aplikasi. Butir di bawah ini yang dibaca',
  'scripts/siapkan-rilis.js dan dikirim ke aplikasi sebagai catatan pembaruan.',
  '',
  '- (isi) perubahan yang dirasakan sekolah / admin kecamatan',
  '- (isi) perbaikan yang sebelumnya salah',
  '',
  'Hasil unduhan: TIDAK berubah / berubah (sebutkan kartu & kolomnya).',
  ''
].join('\n');

fs.writeFileSync(f, kerangka, 'utf8');
console.log('Dibuat: ' + path.relative(ROOT, f));
console.log('Isi butirnya dulu sebelum menjalankan siapkan-rilis.js.');
