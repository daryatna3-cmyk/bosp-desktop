'use strict';

/*
 * _fixture.js — penyedia berkas kerja untuk uji.
 *
 * Masalah yang dipecahkan: `template/current.xlsx` adalah WORKBOOK HIDUP. Ia lahir
 * saat aplikasi dipakai, tidak ikut repo (lihat .gitignore), dan di klon baru atau
 * di GitHub Actions berkas itu tidak ada. Dulu delapan berkas uji membacanya
 * langsung, sehingga semuanya merah di CI — padahal kodenya tidak salah.
 *
 * Sekarang uji memanggil pastikanCurrentXlsx(): kalau berkasnya belum ada, salinan
 * dibuat dari template induk yang memang ikut repo. Jadi uji tetap menguji hal yang
 * sama (membaca workbook kerja), tanpa bergantung pada sisa pemakaian di laptop.
 *
 * Template induk sengaja dipakai apa adanya: isinya sama dengan current.xlsx pada
 * pemasangan baru, sebelum ada unggahan admin.
 */

const fs = require('fs');
const path = require('path');

const AKAR = path.join(__dirname, '..');
const CURRENT = path.join(AKAR, 'template', 'current.xlsx');
const INDUK = path.join(AKAR, 'template', 'Template Kertas Kerja BOSP.xlsx');

/** Pastikan workbook kerja tersedia; kembalikan jalurnya. */
function pastikanCurrentXlsx() {
  if (fs.existsSync(CURRENT) && fs.statSync(CURRENT).size > 0) return CURRENT;
  if (!fs.existsSync(INDUK)) {
    throw new Error('template induk tidak ada: ' + INDUK
      + ' — uji ini butuh template/Template Kertas Kerja BOSP.xlsx di repo');
  }
  fs.mkdirSync(path.dirname(CURRENT), { recursive: true });
  fs.copyFileSync(INDUK, CURRENT);
  return CURRENT;
}

/* ---------- berkas PRIVAT (sengaja tidak ikut repo) ----------
 *
 * Sebagian berkas uji berasal dari dokumen sekolah NYATA: `sample/*.pdf` (BKU/RKAS asli)
 * dan `seed/bosp.db` (1.058 sekolah, 68 pengguna). Keduanya sengaja dikecualikan
 * .gitignore karena berisi nama sekolah dan angka anggaran — lihat catatan di .gitignore
 * dan docs/PINDAH-LAPTOP.md. Artinya di klon baru/GitHub Actions berkas itu memang TIDAK
 * ADA, dan uji yang membacanya tidak boleh dianggap gagal: kodenya tidak salah, bahannya
 * saja yang privat.
 *
 * Aturannya: uji memanggil `lewatiUji()` untuk menyatakan bagian yang butuh bahan privat
 * tidak dijalankan. Baris "DILEWATI" itu jujur — bukan lulus, bukan gagal.
 */

/** Berkas yang memang tidak ikut repo, beserta alasan yang bisa dibaca pengguna. */
const PRIVAT = {
  'SAMPEL BKU SIDA.pdf': 'PDF BKU sekolah asli (berisi nama sekolah + angka anggaran)',
  'SAMPEL BHP SIDA.pdf': 'PDF BHP sekolah asli',
  'SAMPEL RKAS SIDA.pdf': 'PDF RKAS sekolah asli',
  'bosp.db': 'basis data data awal installer (1.058 sekolah, 68 pengguna)'
};

function adaSample(nama) {
  return fs.existsSync(path.join(AKAR, 'sample', nama));
}

function adaSeedDb() {
  return fs.existsSync(path.join(AKAR, 'seed', 'bosp.db'));
}

/** Cetak satu baris DILEWATI yang menjelaskan berkas mana yang tidak ada dan kenapa. */
function lewatiUji(namaUji, berkasHilang) {
  const daftar = [].concat(berkasHilang);
  const rincian = daftar.map(n => n + (PRIVAT[n] ? ' — ' + PRIVAT[n] : '')).join('; ');
  console.log('DILEWATI  ' + namaUji);
  console.log('          butuh bahan privat yang sengaja tidak ikut repo: ' + rincian);
  console.log('          jalankan di laptop pengembang yang punya berkasnya untuk uji ini.');
}

module.exports = {
  pastikanCurrentXlsx, adaSample, adaSeedDb, lewatiUji, PRIVAT,
  CURRENT, INDUK, AKAR
};
