'use strict';

/*
 * bersihkan-pemasang.js — simpan hanya beberapa pemasang (installer) terakhir.
 *
 * Kenapa: setiap build menghasilkan dist\BOSP-Setup-<versi>.exe ±257 MB. Setelah
 * belasan rilis folder dist menembus 2 GB, padahal yang dipakai cuma versi terakhir
 * (dan satu versi sebelumnya untuk pembaruan bertahap). Skrip ini merapikannya:
 *
 *   node scripts/bersihkan-pemasang.js            (kering: hanya melaporkan)
 *   node scripts/bersihkan-pemasang.js --jalankan  (pindahkan yang lama ke arsip)
 *   node scripts/bersihkan-pemasang.js --jalankan --hapus  (hapus permanen)
 *
 * Bawaannya "kering": tidak ada berkas yang disentuh sampai --jalankan diberikan.
 * Tanpa --hapus, pemasang lama DIPINDAHKAN ke dist\arsip-pemasang\ — jadi masih bisa
 * diambil kembali bila ternyata dibutuhkan.
 *
 * Aturan penyimpanan: --jaga N (bawaan 3) versi terbaru berdasarkan nomor versi,
 * bukan tanggal berkas (tanggal bisa kacau setelah salin-tempel).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ARSIP = path.join(DIST, 'arsip-pemasang');

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

const jaga = Math.max(1, Number(arg('jaga', '3')) || 3);
const jalankan = process.argv.includes('--jalankan');
const hapus = process.argv.includes('--hapus');

function versiDari(nama) {
  const m = /BOSP-Setup-(\d+)\.(\d+)\.(\d+)\.exe$/i.exec(nama);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function bandingVersi(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a.versi[i] !== b.versi[i]) return b.versi[i] - a.versi[i];
  }
  return 0;
}

function mb(bytes) {
  return (Number(bytes || 0) / 1048576).toFixed(1) + ' MB';
}

if (!fs.existsSync(DIST)) {
  console.log('Folder dist belum ada — tidak ada yang perlu dirapikan.');
  process.exit(0);
}

const pemasang = fs.readdirSync(DIST)
  .map(nama => ({ nama, versi: versiDari(nama) }))
  .filter(x => x.versi)
  .map(x => {
    const penuh = path.join(DIST, x.nama);
    const info = fs.statSync(penuh);
    return { ...x, penuh, ukuran: info.size, waktu: info.mtime };
  })
  .sort(bandingVersi);

if (!pemasang.length) {
  console.log('Tidak ada berkas BOSP-Setup-*.exe di dist.');
  process.exit(0);
}

const simpan = pemasang.slice(0, jaga);
const lama = pemasang.slice(jaga);

console.log('Pemasang ditemukan : ' + pemasang.length);
console.log('Disimpan           : ' + simpan.length + ' versi terbaru (--jaga ' + jaga + ')');
for (const s of simpan) console.log('  SIMPAN  ' + s.nama + '  ' + mb(s.ukuran));

if (!lama.length) {
  console.log('\nTidak ada pemasang lama. Selesai.');
  process.exit(0);
}

let totalLama = 0;
for (const l of lama) totalLama += l.ukuran;
console.log('\nAkan dirapikan     : ' + lama.length + ' berkas, ' + mb(totalLama));
for (const l of lama) console.log('  ' + (hapus ? 'HAPUS   ' : 'ARSIP   ') + l.nama + '  ' + mb(l.ukuran));

if (!jalankan) {
  console.log('\nMode KERING: belum ada berkas yang disentuh.');
  console.log('Tambahkan --jalankan untuk menjalankannya' + (hapus ? '' : ' (pemasang lama dipindah ke dist\\arsip-pemasang).'));
  process.exit(0);
}

if (hapus) {
  for (const l of lama) fs.rmSync(l.penuh, { force: true });
  console.log('\nSelesai: ' + lama.length + ' pemasang lama dihapus permanen (' + mb(totalLama) + ').');
} else {
  fs.mkdirSync(ARSIP, { recursive: true });
  for (const l of lama) fs.renameSync(l.penuh, path.join(ARSIP, l.nama));
  console.log('\nSelesai: ' + lama.length + ' pemasang lama dipindah ke ' + path.relative(ROOT, ARSIP) + ' (' + mb(totalLama) + ').');
}
