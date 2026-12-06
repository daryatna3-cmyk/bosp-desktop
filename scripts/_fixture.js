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

module.exports = { pastikanCurrentXlsx, CURRENT, INDUK, AKAR };
