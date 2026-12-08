'use strict';

/*
 * lib/musik.js — daftar berkas untuk pemutar musik di dalam aplikasi.
 *
 * Kenapa perlu lapisan ini: halaman berjalan di http://localhost dengan
 * contextIsolation aktif dan nodeIntegration mati, jadi <audio src="file:///...">
 * tidak akan pernah diputar. Berkas musik karena itu dibaca server Express lalu
 * dialirkan lewat HTTP — perlakuan yang sama dengan public/ dan /ref-assets.
 *
 * Folder yang dibaca HANYA satu: %APPDATA%\BOSP\musik. Nama berkas yang datang
 * dari klien tidak pernah dipakai sebagai jalur: selalu diambil basename-nya,
 * ekstensinya dicocokkan dengan daftar putih, lalu keberadaannya diperiksa ulang.
 * Dengan begitu "../../config/supabase-publik.json" tidak akan pernah terbuka.
 *
 * Lagu TIDAK ikut installer. Installer sudah membawa template + seed; menambah
 * 20 lagu berarti +100 MB dan masalah lisensi, sedangkan folder ini milik user.
 */

const fs = require('fs');
const path = require('path');
const appPaths = require('./app-paths');

const EKSTENSI = new Set(['.mp3', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.wav', '.flac', '.weba']);
// Batas tampis: satu folder berisi ribuan berkas akan memperlambat peramban,
// bukan server. 500 lebih dari cukup untuk pemakaian kerja.
const MAKS_BERKAS = 500;

function folder() {
  return appPaths.dataPath('musik');
}

function pastikanFolder() {
  const dir = folder();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function jenisDidukung(nama) {
  return EKSTENSI.has(path.extname(String(nama || '')).toLowerCase());
}

/** Daftar lagu yang bisa diputar, terurut menurut nama (angka ikut diurutkan). */
function daftar() {
  const dir = pastikanFolder();
  let isi = [];
  try {
    isi = fs.readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    return { folder: dir, berkas: [], jumlah: 0, terpotong: false, galat: error.message };
  }
  const berkas = [];
  for (const entri of isi) {
    if (!entri.isFile()) continue;
    if (!jenisDidukung(entri.name)) continue;
    let info = null;
    try { info = fs.statSync(path.join(dir, entri.name)); } catch (_) { continue; }
    if (!info.isFile() || info.size <= 0) continue;
    berkas.push({ nama: entri.name, ukuran: info.size, diubah: info.mtimeMs });
  }
  berkas.sort((a, b) => a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base', numeric: true }));
  const terpotong = berkas.length > MAKS_BERKAS;
  return {
    folder: dir,
    berkas: terpotong ? berkas.slice(0, MAKS_BERKAS) : berkas,
    jumlah: berkas.length,
    terpotong
  };
}

/**
 * Jalur absolut berkas yang diminta, atau null bila tidak sah.
 * Penjagaan berlapis: basename → daftar putih ekstensi → hasil harus berada
 * di dalam folder musik → harus benar-benar berkas biasa.
 */
function resolusi(nama) {
  const bersih = path.basename(String(nama || ''));
  if (!bersih || bersih === '.' || bersih === '..') return null;
  if (!jenisDidukung(bersih)) return null;
  const dir = pastikanFolder();
  const penuh = path.join(dir, bersih);
  const akar = path.resolve(dir) + path.sep;
  if (!path.resolve(penuh).startsWith(akar)) return null;
  try {
    if (!fs.statSync(penuh).isFile()) return null;
  } catch (_) {
    return null;
  }
  return penuh;
}

module.exports = { folder, pastikanFolder, daftar, resolusi, jenisDidukung, EKSTENSI, MAKS_BERKAS };
