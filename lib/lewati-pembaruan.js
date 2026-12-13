'use strict';

/*
 * lewati-pembaruan.js — masa tenang untuk jawaban "Nanti" pada tawaran pembaruan.
 *
 * Kenapa ada: tawaran pembaruan otomatis muncul sendiri 12 detik setelah aplikasi
 * dibuka. Kalau pengguna menekan "Nanti", aplikasi menyimpan versi itu ke
 * %APPDATA%\BOSP\update-dilewati.json supaya tidak menanyakan hal yang sama di
 * setiap kali dibuka.
 *
 * Masalahnya (laporan pemilik 2026-12-14): catatan itu dulu berlaku SELAMANYA untuk
 * versi tersebut. Sekali menekan "Nanti" pada 3.1.3, tawaran 3.1.3 tidak pernah
 * muncul lagi — termasuk pada pembukaan aplikasi berikutnya, berhari-hari kemudian.
 * Dari sisi pengguna itu terlihat seperti "popup pembaruan tidak muncul lagi".
 *
 * Sekarang "Nanti" hanya berlaku selama masa tenang. Sesudahnya tawaran muncul lagi
 * dengan sendirinya. Versi yang berbeda tetap langsung ditawarkan (pemanggil
 * membandingkan versi yang dikembalikan dengan versi di manifest), dan tawaran
 * manual lewat menu Aplikasi → Cek Pembaruan tidak pernah terhalang catatan ini.
 */

/* 24 jam: cukup supaya aplikasi tidak menanyakan hal yang sama setiap kali dibuka
 * (bisa sampai beberapa kali sehari), tetapi tidak menyembunyikan pembaruan
 * selamanya. Satu angka, mudah diubah bila pemilik ingin lain. */
const MASA_TENANG_MS = 24 * 60 * 60 * 1000;

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * Versi yang masih boleh dilewati, atau '' bila sudah boleh ditawarkan lagi.
 *
 * @param {{versi?:string, pada?:string}|null} isi isi update-dilewati.json
 * @param {number} [sekarang] waktu sekarang (ms), bisa diisi untuk uji
 * @param {number} [masaTenang] masa tenang (ms)
 * @returns {string}
 */
function masihDilewati(isi, sekarang = Date.now(), masaTenang = MASA_TENANG_MS) {
  if (!isi || typeof isi !== 'object') return '';
  const versi = String(isi.versi || '').trim();
  if (!versi) return '';

  /* Catatan lama tanpa waktu yang sah: lebih baik ditawarkan sekali lagi daripada
   * menyembunyikan pembaruan tanpa batas waktu. */
  const pada = Date.parse(String(isi.pada || ''));
  if (!Number.isFinite(pada)) return '';
  if (!Number.isFinite(sekarang) || !Number.isFinite(masaTenang) || masaTenang <= 0) return '';

  if (sekarang - pada >= masaTenang) return '';
  /* Jam mundur (waktu sistem diubah): anggap masa tenang sudah lewat. */
  if (sekarang < pada) return '';
  return versi;
}

/** Keterangan singkat untuk log: "3.1.3 (dilewati 14 Des 2026 01:37)". */
function keterangan(isi) {
  if (!isi || typeof isi !== 'object') return '';
  const versi = String(isi.versi || '').trim();
  if (!versi) return '';
  const pada = Date.parse(String(isi.pada || ''));
  if (!Number.isFinite(pada)) return versi;
  const t = new Date(pada);
  const bulan = BULAN[t.getMonth()] || String(t.getMonth() + 1);
  const dua = n => String(n).padStart(2, '0');
  return versi + ' (dilewati ' + t.getDate() + ' ' + bulan + ' ' + t.getFullYear()
    + ' ' + dua(t.getHours()) + ':' + dua(t.getMinutes()) + ')';
}

module.exports = { masihDilewati, keterangan, MASA_TENANG_MS };
