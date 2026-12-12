'use strict';

/*
 * Pintasan Ctrl+Shift+A untuk memunculkan lagi popup peringatan musik.
 *
 * Uji ini mengambil fungsi onPintasan() apa adanya dari public/peringatan-hak-cipta.js
 * lalu menjalankannya dengan objek event buatan. Jadi yang diuji perilakunya,
 * bukan cuma keberadaan teks di berkas.
 *
 * Tidak menyentuh jaringan, tidak membuka jendela.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const modul = fs.readFileSync(path.join(ROOT, 'public', 'peringatan-hak-cipta.js'), 'utf8');

let lulus = 0;
function ok(nama, syarat) {
  assert.ok(syarat, nama);
  lulus += 1;
  console.log('LULUS  ' + nama);
}

/* ---------- ambil sumber fungsinya ---------- */
const awal = modul.indexOf('function onPintasan(e) {');
ok('fungsi onPintasan ada di modul', awal > -1);

/* Cari penutup fungsi dengan menghitung kurung kurawal. */
let dalam = 0;
let akhir = -1;
for (let i = modul.indexOf('{', awal); i < modul.length; i += 1) {
  if (modul[i] === '{') dalam += 1;
  else if (modul[i] === '}') {
    dalam -= 1;
    if (dalam === 0) { akhir = i + 1; break; }
  }
}
ok('sumber fungsi terbaca utuh', akhir > awal);

const sumber = modul.slice(modul.indexOf('{', awal), akhir);
const buat = new Function('tampilkan', 'return function (e) ' + sumber + ';');
const panggilan = [];
const onPintasan = buat((paksa) => { panggilan.push(paksa); return true; });

function tekan(event) {
  panggilan.length = 0;
  let dicegah = false;
  onPintasan({ preventDefault: () => { dicegah = true; }, ...event });
  return { tampil: panggilan.length, paksa: panggilan[0], dicegah };
}

/* ---------- yang harus membuka popup ---------- */
let hasil = tekan({ ctrlKey: true, shiftKey: true, key: 'a' });
ok('Ctrl+Shift+A membuka popup', hasil.tampil === 1);
ok('dibuka dengan paksa (abaikan "jangan ingatkan lagi")', hasil.paksa === true);
ok('perilaku bawaan tombol dicegah', hasil.dicegah === true);

hasil = tekan({ ctrlKey: true, shiftKey: true, key: 'A' });
ok('huruf besar A juga berlaku (Caps Lock)', hasil.tampil === 1);

hasil = tekan({ metaKey: true, shiftKey: true, key: 'a' });
ok('Cmd+Shift+A berlaku (macOS)', hasil.tampil === 1);

/* ---------- yang tidak boleh membuka popup ---------- */
ok('A tanpa Ctrl tidak membuka', tekan({ shiftKey: true, key: 'a' }).tampil === 0);
ok('Ctrl+A tanpa Shift tidak membuka', tekan({ ctrlKey: true, key: 'a' }).tampil === 0);
ok('Ctrl+Shift+Alt+A tidak membuka', tekan({ ctrlKey: true, shiftKey: true, altKey: true, key: 'a' }).tampil === 0);
ok('Ctrl+Shift+U (pintasan pembaruan) tidak membuka', tekan({ ctrlKey: true, shiftKey: true, key: 'u' }).tampil === 0);
ok('event kosong tidak melempar galat', tekan({}).tampil === 0);

/* ---------- pemasangan ---------- */
ok('pendengar dipasang di fase capture',
  /document\.addEventListener\('keydown', onPintasan, true\)/.test(modul));
const pemasangan = modul.indexOf("document.addEventListener('keydown', onPintasan, true)");
/* pasang() terletak di antara tampilkanBilaPerlu() dan lepas(). */
ok('pendengar dipasang di dalam pasang(), bukan di luar',
  pemasangan > modul.indexOf('function pasang() {') && pemasangan < modul.indexOf('function lepas()'));
ok('pintasan diumumkan lewat bospPeringatan.pintasan',
  /pintasan: 'Ctrl\+Shift\+A'/.test(modul));

/* ---------- tidak bertabrakan dengan pintasan aplikasi ---------- */
const mainJs = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
ok('main.js tidak memakai Ctrl+Shift+A', !/tombol === 'a'/.test(mainJs));
ok('main.js tetap memakai Ctrl+Shift+U untuk pembaruan', /tombol === 'u'/.test(mainJs));

console.log('\nPINTASAN MUSIK: LULUS (' + lulus + ' pemeriksaan)');
