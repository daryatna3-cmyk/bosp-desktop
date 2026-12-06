'use strict';

/*
 * bersihkan-pemasang.js — simpan hanya beberapa versi pemasang (installer).
 *
 * Kebijakan pemilik (2026-12-06): di project cukup DUA berkas pemasang —
 * versi sebelumnya dan versi terbaru — supaya folder kerja tidak menelan
 * ratusan MB sampai gigabyte. Aturan yang sama dipakai di GitHub Releases.
 *
 *   node scripts/bersihkan-pemasang.js            (kering: hanya melaporkan)
 *   node scripts/bersihkan-pemasang.js --jalankan  (pindahkan yang lama ke arsip)
 *   node scripts/bersihkan-pemasang.js --jalankan --hapus  (hapus permanen)
 *   node scripts/bersihkan-pemasang.js --jaga 3    (kalau suatu saat butuh 3 versi)
 *
 * Bawaannya "kering": tidak ada berkas yang disentuh sampai --jalankan diberikan.
 * Tanpa --hapus, pemasang lama DIPINDAHKAN ke <folder>\arsip-pemasang\ — masih bisa
 * diambil kembali. Dengan --hapus, berkas benar-benar dibuang.
 *
 * Dihitung sebagai SATU kumpulan: salinan di dist\ dan rilis\ ikut dihitung, jadi
 * "dua versi" berarti dua berkas, bukan dua per folder. Kalau versi yang sama ada di
 * dua folder, yang dipertahankan adalah salinan di folder yang lebih dulu disebut
 * (bawaan: dist dulu, karena itu hasil build yang asli).
 *
 * Isi dist\arsip-pemasang\ dan rilis\arsip-pemasang\ selalu dianggap kandidat buang:
 * folder itu sendiri sudah berarti "tidak dipakai".
 *
 * Berkas selain BOSP-Setup-<x.y.z>.exe (latest.json, catatan-*.txt, .blockmap)
 * tidak pernah disentuh.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}

function argDaftar(nama, bawaan) {
  const hasil = [];
  for (let i = 0; i < process.argv.length; i += 1) {
    if (process.argv[i] !== '--' + nama) continue;
    const nilai = process.argv[i + 1];
    if (nilai && !nilai.startsWith('--')) hasil.push(nilai);
  }
  return hasil.length ? hasil : bawaan;
}

const jaga = Math.max(0, Number(arg('jaga', '2')) || 0);
const jalankan = process.argv.includes('--jalankan');
const hapus = process.argv.includes('--hapus');
const folder = ['dist', 'rilis'].map(f => path.resolve(ROOT, f));

function versiDari(nama) {
  const m = /^BOSP-Setup-(\d+)\.(\d+)\.(\d+)\.exe$/i.exec(nama);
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

/* ---------- Kumpulkan kandidat ---------- */
const kandidat = [];
const arsip = [];

folder.forEach((dir, urutan) => {
  if (!fs.existsSync(dir)) return;
  for (const nama of fs.readdirSync(dir)) {
    const penuh = path.join(dir, nama);
    if (!fs.statSync(penuh).isFile()) continue;
    const versi = versiDari(nama);
    if (!versi) continue;
    kandidat.push({ nama, versi, penuh, urutan, folder: path.basename(dir) });
  }
  /* Isi folder arsip selalu dibuang lebih dulu. */
  const dirArsip = path.join(dir, 'arsip-pemasang');
  if (fs.existsSync(dirArsip)) {
    for (const nama of fs.readdirSync(dirArsip)) {
      const penuh = path.join(dirArsip, nama);
      if (!fs.statSync(penuh).isFile() || !versiDari(nama)) continue;
      arsip.push({ nama, penuh, ukuran: fs.statSync(penuh).size, folder: path.basename(dir) + '\\arsip-pemasang' });
    }
  }
});

if (!kandidat.length && !arsip.length) {
  console.log('Tidak ada berkas BOSP-Setup-*.exe di dist maupun rilis. Tidak ada yang perlu dirapikan.');
  process.exit(0);
}

/* ---------- Tentukan yang disimpan: N versi terbaru, satu berkas per versi ---------- */
kandidat.sort((a, b) => bandingVersi(a, b) || a.urutan - b.urutan);
const versiDisimpan = [];
const simpan = [];
for (const k of kandidat) {
  const kunci = k.versi.join('.');
  if (versiDisimpan.includes(kunci)) continue;      // salinan kedua versi yang sama
  if (versiDisimpan.length < jaga) {
    versiDisimpan.push(kunci);
    simpan.push(k);
    continue;
  }
  break;
}
const buang = kandidat.filter(k => !simpan.includes(k));

console.log('Pemasang ditemukan : ' + kandidat.length + ' berkas di ' + folder.filter(f => fs.existsSync(f)).map(f => path.basename(f)).join(' + '));
console.log('Kebijakan          : simpan ' + jaga + ' versi (versi sebelumnya + terbaru)');
for (const s of simpan) console.log('  SIMPAN  ' + s.nama + '  (' + s.folder + ')');

if (!buang.length && !arsip.length) {
  console.log('\nSudah sesuai kebijakan. Tidak ada yang perlu dibuang.');
  process.exit(0);
}

let totalBuang = 0;
for (const b of buang) {
  const ukuran = fs.statSync(b.penuh).size;
  totalBuang += ukuran;
  console.log('  ' + (hapus ? 'HAPUS   ' : 'ARSIP   ') + b.nama + '  (' + b.folder + ', ' + mb(ukuran) + ')');
}
for (const a of arsip) {
  totalBuang += a.ukuran;
  console.log('  ' + (hapus ? 'HAPUS   ' : 'ARSIP   ') + a.nama + '  (' + a.folder + ', ' + mb(a.ukuran) + ')');
}

console.log('\nTotal di luar kebijakan: ' + mb(totalBuang));

if (!jalankan) {
  console.log('\nMode KERING: belum ada berkas yang disentuh.');
  console.log('Tambahkan --jalankan untuk menjalankannya' + (hapus ? '.' : ' (berkas lama dipindah ke <folder>\\arsip-pemasang).'));
  console.log('Tambahkan --hapus untuk benar-benar membuang (arsip tidak dibuat).');
  process.exit(0);
}

if (hapus) {
  for (const b of buang) fs.rmSync(b.penuh, { force: true });
  for (const a of arsip) fs.rmSync(a.penuh, { force: true });
  /* Folder arsip yang kosong ikut dibuang supaya tidak menyisakan cangkang. */
  for (const dir of folder) {
    const dirArsip = path.join(dir, 'arsip-pemasang');
    try {
      if (fs.existsSync(dirArsip) && !fs.readdirSync(dirArsip).length) fs.rmdirSync(dirArsip);
    } catch (_) { /* biarkan */ }
  }
  console.log('\nSelesai: ' + (buang.length + arsip.length) + ' berkas dibuang permanen (' + mb(totalBuang) + ').');
} else {
  for (const b of buang) {
    const dirArsip = path.join(path.dirname(b.penuh), 'arsip-pemasang');
    fs.mkdirSync(dirArsip, { recursive: true });
    fs.renameSync(b.penuh, path.join(dirArsip, b.nama));
  }
  console.log('\nSelesai: ' + buang.length + ' berkas dipindah ke arsip-pemasang (' + mb(totalBuang) + ').');
  console.log('Ingat: memindahkan TIDAK menghemat ruang. Jalankan dengan --hapus untuk membuangnya.');
}
