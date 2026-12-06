'use strict';

/*
 * Arahan pemilik 2026-12-05: "bisa ga lu pasang update otomatis saat aplikasi
 * dibuka pertama kali kalau ada internet terhubung?"
 *
 * Pemeriksaan ini mengunci janji-janji yang menyertai fitur itu:
 *   - berjalan sendiri saat aplikasi dibuka, tetapi hanya untuk aplikasi terpasang;
 *   - menunggu 12 detik dulu supaya tidak berebut dengan start server;
 *   - tidak ada internet → diam (boleh dicoba ulang sekali, tidak berulang);
 *   - sudah versi terbaru → diam, bukan kotak "sudah terbaru" tiap kali buka;
 *   - "Nanti" diingat per versi, jadi tidak ditanya berulang;
 *   - menu Cek Pembaruan tetap seperti dulu (manual, dengan pesan lengkap).
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const main = fs.readFileSync(path.join(akar, 'main.js'), 'utf8');

let lulus = 0, gagal = 0;
function cek(nama, syarat, bukti) {
  if (syarat) { lulus++; console.log('  OK   ' + nama); }
  else { gagal++; console.log('  GAGAL ' + nama + (bukti === undefined ? '' : ' :: ' + bukti)); }
}
const potong = (dari, sampai) => {
  const i = main.indexOf(dari);
  if (i < 0) return '';
  const j = main.indexOf(sampai, i);
  return main.slice(i, j < 0 ? main.length : j);
};

console.log('\n1. Pemeriksaan berjalan sendiri saat aplikasi dibuka');

cek('fungsi penjadwal ada', /function jadwalkanCekPembaruanOtomatis\(\) \{/.test(main));
cek('dipanggil setelah halaman aplikasi dimuat',
  main.indexOf('jadwalkanCekPembaruanOtomatis();') > main.indexOf('muatHalamanAplikasi(jendela);'));
cek('hanya untuk aplikasi terpasang', /if \(!app\.isPackaged\) \{ log\('cek pembaruan otomatis dilewati/.test(main));
cek('tidak jalan di mode uji',
  /if \(SMOKE \|\| process\.argv\.includes\('--shot'\) \|\| process\.argv\.includes\('--uji-pembaruan'\)\) return;/.test(main));
cek('bisa dimatikan lewat env untuk diagnosa', /BOSP_TANPA_CEK_OTOMATIS/.test(main));
cek('ditunda dulu, tidak berebut dengan start server',
  /const CEK_OTOMATIS_TUNDA_MS = 12 \* 1000;/.test(main) &&
  /setTimeout\(\(\) => coba\(1\), CEK_OTOMATIS_TUNDA_MS\)/.test(main));

console.log('\n2. Internet dan pengulangan');

cek('memakai net.isOnline untuk memeriksa sambungan',
  /const \{ app, BrowserWindow, Menu, dialog, shell, session, ipcMain, net \} = require\('electron'\)/.test(main) &&
  /typeof net\.isOnline === 'function'/.test(main));
cek('tanpa internet: dicatat lalu dicoba ulang SEKALI',
  /belum ada sambungan internet/.test(main) &&
  /if \(ulang > 0\) setTimeout\(\(\) => coba\(ulang - 1\), CEK_OTOMATIS_ULANG_MS\)/.test(main));
cek('tidak ada pengulangan tanpa batas',
  /setTimeout\(\(\) => coba\(1\), CEK_OTOMATIS_TUNDA_MS\)/.test(main) && !/coba\(ulang\)/.test(main));

console.log('\n3. Mode otomatis tidak pernah mengganggu');

const blokTidakAda = potong('if (!info.adaPembaruan) {', 'if (otomatis && versiDilewati()');
cek('sudah versi terbaru: mode otomatis diam',
  /if \(otomatis\) \{ log\('cek pembaruan otomatis: sudah versi terbaru/.test(blokTidakAda), blokTidakAda.slice(0, 120));
cek('mode manual tetap menampilkan "sudah versi terbaru"',
  /* Sejak popup pembaruan dirender di dalam halaman, kuncinya bernama pesan
   * (bukan message milik dialog bawaan Windows). */
  blokTidakAda.includes("pesan: 'Aplikasi sudah memakai versi terbaru."));

const blokPeriksa = potong('let info;', 'if (!info.adaPembaruan) {');
cek('gagal jaringan/ luring tidak memunculkan kotak galat di mode otomatis',
  /if \(otomatis\) \{ log\('cek pembaruan otomatis dilewati: ' \+ error\.message\); return; \}/.test(blokPeriksa));
cek('mode manual tetap memberi tahu kegagalan',
  /* Rinciannya diterjemahkan lebih dulu: "connect ETIMEDOUT 1.2.3.4:443" tidak
   * berarti apa pun bagi pengguna. */
  blokPeriksa.includes("pesan: 'Pembaruan tidak bisa dilanjutkan.") &&
  blokPeriksa.includes('rincian: pesanGalatPembaruan(error)'));

console.log('\n4. "Nanti" diingat per versi');

cek('versi yang dilewati disimpan ke berkas',
  /function berkasDilewati\(\)/.test(main) && /update-dilewati\.json/.test(main));
/* Sejak item 5, "Nanti" tidak berlaku bila versi terpasang sudah di bawah batas
 * minimum — pembaruan seperti itu wajib. */
cek('tidak menawarkan ulang versi yang sama (kecuali pembaruan wajib)',
  /if \(!info\.wajibPerbarui && otomatis && versiDilewati\(\) === String\(info\.versiBaru\)\)/.test(main));
cek('jawaban "Nanti" dicatat saat mode otomatis',
  main.includes('if (pilihan !== 0) {') && main.includes('if (otomatis) tandaiDilewati(info.versiBaru);'));
cek('menu manual tidak terhalang riwayat "Nanti"',
  /ipcMain\.handle\('app:cek-pembaruan', async \(\) => \{\s*\n\s*await cekPembaruan\(\);/.test(main));

console.log('\n5. Unduhan tetap sama seperti sebelumnya');

/* Pembaruan wajib hanya menawarkan satu tombol: pilihan "Nanti" yang tidak
 * menghasilkan apa-apa hanya membingungkan. Selain itu tetap dua tombol. */
cek('tombol unduh tersedia di kotak tawaran',
  main.includes("tombol: info.wajibPerbarui ? ['Unduh sekarang'] : (otomatis ? ['Unduh sekarang', 'Nanti'] : ['Unduh pembaruan', 'Nanti'])"));
cek('setelah unduh, pemasangan otomatis tetap ditawarkan',
  /jalankanPemasangan\(\{ installer: tujuan, versi: info\.versiBaru, tema, ukuranByte: hasil\.bytes \}\)/.test(main));

assert.ok(lulus + gagal >= 15, 'jumlah pemeriksaan tidak wajar');
console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal);
process.exit(gagal ? 1 : 0);
