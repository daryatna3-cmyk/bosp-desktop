'use strict';

/*
 * siapkan-skin.js — membangkitkan kulit installer SEBELUM electron-builder
 * berjalan, lalu MEMASTIKAN nomor versinya cocok dengan package.json.
 *
 * KENAPA ADA
 * Kulit installer (build/skin/out/*.bmp) bukan sekadar hiasan: nomor versi
 * dicetak KE DALAM GAMBAR oleh build/skin/gen.py —
 *
 *   footer()      : 'Kertas Kerja BOSP %s' % app_version()
 *   page_welcome(): 'Kertas Kerja BOSP %s akan dipasang di komputer ini.'
 *
 * Jadi kalau gambarnya tidak dibuat ulang, installer baru tetap menampilkan
 * versi lama. Itu yang terjadi: build/skin/out/versi.txt tertinggal di 3.0.13
 * (01/12/2026 22:48) sehingga installer 3.1.1 dan 3.1.2 mencetak "3.0.13" di
 * kartu selamat datang dan di kaki jendela.
 *
 * Sebelumnya penjaga ini hanya ada di build.ps1. Siapa pun yang menjalankan
 * `npm run dist` langsung (seperti build 3.1.1 dan 3.1.2) melewati penjaga itu
 * tanpa sadar. Sekarang skrip ini dipanggil sebagai `predist`, jadi jalur
 * `npm run dist` pun tidak bisa lagi menghasilkan installer dengan versi lama.
 *
 * Keluar 0 kalau kulit sudah cocok atau berhasil dibuat ulang.
 * Keluar 1 kalau tidak bisa dibuat / hasilnya tetap tidak cocok — build berhenti
 * lebih baik daripada mengirim installer yang menyebut versi salah.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const AKAR = path.join(__dirname, '..');
const FOLDER_SKIN = path.join(AKAR, 'build', 'skin');
const GEN = path.join(FOLDER_SKIN, 'gen.py');
const PENANDA = path.join(FOLDER_SKIN, 'out', 'versi.txt');
const WAJIB_BMP = ['page-welcome.bmp', 'page-progress.bmp', 'page-finish.bmp', 'page-mode-all.bmp', 'page-mode-user.bmp'];

function versiPaket() {
  return JSON.parse(fs.readFileSync(path.join(AKAR, 'package.json'), 'utf8')).version;
}

function versiKulit() {
  try { return fs.readFileSync(PENANDA, 'utf8').trim(); } catch (_) { return ''; }
}

function bmpLengkap() {
  return WAJIB_BMP.every(n => fs.existsSync(path.join(FOLDER_SKIN, 'out', n)));
}

function cariPython() {
  const calon = [
    process.env.BOSP_PYTHON,
    'python',
    'python3',
    'py',
  ].filter(Boolean);
  for (const exe of calon) {
    try {
      const cek = spawnSync(exe, ['-c', 'import PIL, sys; print(PIL.__version__)'], { encoding: 'utf8' });
      if (cek.status === 0) return { exe, pil: String(cek.stdout || '').trim() };
    } catch (_) { /* coba kandidat berikutnya */ }
  }
  return null;
}

function bangkitkan(python) {
  console.log('kulit installer: membuat ulang gambar (versi berubah)');
  const hasil = spawnSync(python.exe, [GEN], { cwd: AKAR, encoding: 'utf8' });
  if (hasil.stdout) process.stdout.write(hasil.stdout);
  if (hasil.stderr) process.stderr.write(hasil.stderr);
  if (hasil.status !== 0) {
    throw new Error('gen.py gagal (exit ' + hasil.status + '). Kulit installer tidak bisa dibuat, jadi build dihentikan.');
  }
}

function jalankan() {
  const paksa = process.argv.includes('--paksa');
  const versi = versiPaket();
  const sekarang = versiKulit();
  const lengkap = bmpLengkap();

  if (!paksa && sekarang === versi && lengkap) {
    console.log('kulit installer: sudah versi ' + versi + ' (gambar tidak dibuat ulang)');
    return 0;
  }

  const python = cariPython();
  if (!python) {
    console.error('kulit installer: Python + Pillow tidak ditemukan.');
    console.error('  Install Python lalu jalankan: pip install pillow');
    console.error('  Gambar di build/skin/out mencetak versi ' + (sekarang || '(tidak ada)') + ',');
    console.error('  sedangkan package.json versi ' + versi + '. Installer akan mencetak versi lama.');
    return 1;
  }
  if (python.pil) console.log('kulit installer: memakai ' + python.exe + ' (Pillow ' + python.pil + ')');

  try {
    bangkitkan(python);
  } catch (error) {
    console.error(error.message);
    return 1;
  }

  const sesudah = versiKulit();
  if (sesudah !== versi) {
    console.error('kulit installer: setelah dibuat, versi.txt berisi "' + sesudah + '"');
    console.error('  seharusnya "' + versi + '" (dari package.json). Build dihentikan');
    console.error('  supaya kartu installer tidak mencetak nomor versi yang salah.');
    return 1;
  }
  if (!bmpLengkap()) {
    console.error('kulit installer: selesai dibuat tetapi ada gambar wajib yang tidak ada di build/skin/out.');
    return 1;
  }
  console.log('kulit installer: versi ' + sesudah + ' cocok, ' + WAJIB_BMP.length + ' gambar wajib ada');
  return 0;
}

process.exit(jalankan());
