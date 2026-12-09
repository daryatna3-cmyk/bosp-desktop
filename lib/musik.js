'use strict';

/*
 * lib/musik.js — daftar berkas untuk pemutar musik di dalam aplikasi.
 *
 * Kenapa perlu lapisan ini: halaman berjalan di http://localhost dengan
 * contextIsolation aktif dan nodeIntegration mati, jadi <audio src="file:///...">
 * tidak akan pernah diputar. Berkas musik karena itu dibaca server Express lalu
 * dialirkan lewat HTTP — perlakuan yang sama dengan public/ dan /ref-assets.
 *
 * Sejak 2026-12-09 folder TIDAK dikunci ke %APPDATA%\BOSP\musik lagi: user boleh
 * memilih folder lagunya di mana saja (D:\Lagu, folder di flashdisk, folder
 * bersama di drive jaringan). Daftar folder disimpan di
 * %APPDATA%\BOSP\data\musik-folder.json dan folder bawaan tetap dipakai sebagai
 * titik awal supaya pemasangan lama tidak kehilangan lagunya.
 *
 * Nama berkas yang datang dari klien tidak pernah dipakai sebagai jalur: selalu
 * diambil basename-nya, ekstensinya dicocokkan dengan daftar putih, lalu
 * keberadaannya diperiksa ulang DI DALAM folder yang terdaftar. Id folder yang
 * tidak terdaftar ditolak, jadi "sumber=lokal:xxx" karangan tidak membuka apa pun.
 *
 * Lagu TIDAK ikut installer. Installer sudah membawa template + seed; menambah
 * pustaka lagu berarti +1,4 GB dan masalah lisensi, sedangkan folder ini milik user.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const appPaths = require('./app-paths');

const EKSTENSI = new Set(['.mp3', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.wav', '.flac', '.weba']);
/* Batas tampis: satu folder berisi ribuan berkas akan memperlambat peramban,
 * bukan server. 500 lebih dari cukup untuk pemakaian kerja. */
const MAKS_BERKAS = 500;
/* Delapan folder sudah jauh lebih banyak dari kebutuhan; batas ini menjaga
 * menu pemilih tetap terbaca. */
const MAKS_FOLDER = 8;

const FILE_FOLDER = path.join(appPaths.DATA_DIR, 'musik-folder.json');
const FOLDER_BAWAAN = appPaths.dataPath('musik');

function folder() {
  return FOLDER_BAWAAN;
}

function pastikanFolder() {
  const dir = folder();
  try { fs.mkdirSync(dir, { recursive: true }); } catch (_) { /* read-only: biarkan */ }
  return dir;
}

function jenisDidukung(nama) {
  return EKSTENSI.has(path.extname(String(nama || '')).toLowerCase());
}

/** Id sumber stabil per jalur: berubah kalau jalurnya berubah, bukan per urutan. */
function idDari(jalur) {
  return 'lokal:' + crypto.createHash('sha1').update(path.resolve(jalur).toLowerCase()).digest('hex').slice(0, 12);
}

function simpanJalur(daftar) {
  fs.mkdirSync(path.dirname(FILE_FOLDER), { recursive: true });
  fs.writeFileSync(FILE_FOLDER, JSON.stringify({ folder: daftar }, null, 2), { mode: 0o600 });
}

/** Daftar jalur folder yang terdaftar (selalu minimal satu). */
function bacaJalur() {
  let isi = null;
  try {
    isi = JSON.parse(fs.readFileSync(FILE_FOLDER, 'utf8'));
  } catch (_) {
    isi = null;
  }
  let jalur = isi && Array.isArray(isi.folder)
    ? isi.folder.filter((p) => typeof p === 'string' && p.trim()).map((p) => path.resolve(p))
    : [];
  if (!jalur.length) {
    jalur = [FOLDER_BAWAAN];
    /* Dicatat sekali supaya user melihat folder bawaan di menu dan bisa
     * menghapusnya kalau memang tidak dipakai. Gagal menulis bukan alasan
     * untuk menolak memutar musik. */
    try { simpanJalur(jalur); } catch (_) { /* biarkan */ }
  }
  return jalur;
}

function pindaiFolder(dir) {
  let isi = [];
  try {
    isi = fs.readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    return { berkas: [], galat: error.message };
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
  return { berkas, galat: '' };
}

/** Semua folder terdaftar + jumlah lagu masing-masing. */
function daftarFolder() {
  return bacaJalur().map((jalur) => {
    const ada = fs.existsSync(jalur);
    const hasil = ada ? pindaiFolder(jalur) : { berkas: [], galat: 'Folder tidak ditemukan.' };
    return {
      id: idDari(jalur),
      jenis: 'lokal',
      nama: path.basename(jalur) || jalur,
      jalur,
      ada,
      jumlah: hasil.berkas.length,
      galat: hasil.galat || ''
    };
  });
}

function folderDariId(id) {
  const cari = String(id || '').trim();
  if (!cari) return null;
  return daftarFolder().find((f) => f.id === cari) || null;
}

/** Tambah folder musik. Jalur harus absolut dan benar-benar folder. */
function tambahFolder(jalur) {
  const bersih = String(jalur || '').trim();
  if (!bersih) throw new Error('Jalur folder belum diisi.');
  if (!path.isAbsolute(bersih)) throw new Error('Jalur folder harus penuh, misal D:\\Lagu.');
  const penuh = path.resolve(bersih);
  let info = null;
  try { info = fs.statSync(penuh); } catch (_) { throw new Error('Folder tidak ditemukan: ' + penuh); }
  if (!info.isDirectory()) throw new Error('Itu bukan folder: ' + penuh);
  const sekarang = bacaJalur();
  if (sekarang.some((p) => path.resolve(p).toLowerCase() === penuh.toLowerCase())) {
    return { ok: true, sudahAda: true, folder: penuh };
  }
  if (sekarang.length >= MAKS_FOLDER) throw new Error('Maksimal ' + MAKS_FOLDER + ' folder musik.');
  sekarang.push(penuh);
  simpanJalur(sekarang);
  return { ok: true, sudahAda: false, folder: penuh };
}

function hapusFolder(id) {
  const target = folderDariId(id);
  if (!target) throw new Error('Folder tidak terdaftar.');
  const sisa = bacaJalur().filter((p) => path.resolve(p).toLowerCase() !== path.resolve(target.jalur).toLowerCase());
  if (!sisa.length) throw new Error('Minimal satu folder musik harus tersisa.');
  simpanJalur(sisa);
  return { ok: true, terhapus: target.jalur };
}

/**
 * Daftar lagu. `sumber` = 'semua' (bawaan) atau id folder 'lokal:xxxx'.
 * Tiap berkas membawa `sumber` supaya halaman tahu rute mana yang harus dipakai.
 */
function daftarDi(sumber) {
  const folders = daftarFolder();
  const pilih = (!sumber || sumber === 'semua') ? folders : folders.filter((f) => f.id === sumber);
  if (!pilih.length) return { folder: '', berkas: [], jumlah: 0, terpotong: false, galat: 'Folder musik tidak terdaftar.' };
  const berkas = [];
  const galat = [];
  for (const f of pilih) {
    if (!f.ada) { galat.push(f.nama + ': folder tidak ditemukan'); continue; }
    const hasil = pindaiFolder(f.jalur);
    if (hasil.galat) galat.push(f.nama + ': ' + hasil.galat);
    for (const b of hasil.berkas) {
      berkas.push({
        nama: b.nama,
        ukuran: b.ukuran,
        diubah: b.diubah,
        judul: String(b.nama).replace(/\.[^.]+$/, ''),
        sumber: f.id,
        folder: f.nama
      });
    }
  }
  berkas.sort((a, b) => a.judul.localeCompare(b.judul, 'id', { sensitivity: 'base', numeric: true }));
  const terpotong = berkas.length > MAKS_BERKAS;
  return {
    folder: pilih.length === 1 ? pilih[0].jalur : pilih.map((f) => f.jalur).join(' · '),
    berkas: terpotong ? berkas.slice(0, MAKS_BERKAS) : berkas,
    jumlah: berkas.length,
    terpotong,
    galat: galat.join(' · ')
  };
}

/**
 * Jalur absolut berkas dari folder terdaftar, atau null bila tidak sah.
 * Penjagaan berlapis: sumber harus terdaftar → basename → daftar putih ekstensi
 * → hasil harus berada di dalam folder itu → harus benar-benar berkas biasa.
 */
function resolusiDi(sumber, nama) {
  const f = folderDariId(sumber);
  if (!f) return null;
  const bersih = path.basename(String(nama || ''));
  if (!bersih || bersih === '.' || bersih === '..') return null;
  if (!jenisDidukung(bersih)) return null;
  const penuh = path.join(f.jalur, bersih);
  const akar = path.resolve(f.jalur) + path.sep;
  if (!path.resolve(penuh).startsWith(akar)) return null;
  try {
    if (!fs.statSync(penuh).isFile()) return null;
  } catch (_) {
    return null;
  }
  return penuh;
}

/* ---------- bentuk lama (dipakai main.js dan uji lama) ---------- */

function daftar() {
  return daftarDi('semua');
}

function resolusi(nama) {
  const folders = daftarFolder();
  for (const f of folders) {
    const hasil = resolusiDi(f.id, nama);
    if (hasil) return hasil;
  }
  return null;
}

module.exports = {
  folder,
  pastikanFolder,
  daftar,
  resolusi,
  daftarDi,
  resolusiDi,
  daftarFolder,
  folderDariId,
  tambahFolder,
  hapusFolder,
  idDari,
  jenisDidukung,
  EKSTENSI,
  MAKS_BERKAS,
  MAKS_FOLDER,
  FILE_FOLDER,
  FOLDER_BAWAAN
};
