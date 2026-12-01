'use strict';

/*
 * Kontrak UI: ikon topbar "Ambil dari ARKAS" + dialog Lepas Ikatan Perangkat.
 * Hanya membaca berkas; tidak menyentuh data aplikasi.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const panel = fs.readFileSync(path.join(akar, 'public', 'arkas-folder.js'), 'utf8');
const pemulihan = fs.readFileSync(path.join(akar, 'public', 'pemulihan-akun.js'), 'utf8');
const html = fs.readFileSync(path.join(akar, 'public', 'index.html'), 'utf8');

/* ---------- ikon topbar ---------- */
assert.ok(panel.includes("tombol.title = 'Ambil BKU/BHP dari ARKAS'"), 'tooltip harus dipasang di tombol');
assert.ok(panel.includes('title="Ambil BKU/BHP dari ARKAS" />'), 'tooltip juga harus dipasang di <img>');
assert.ok(panel.includes("['notification-toggle', 'theme-toggle']"), 'notifikasi dan tema harus dipindah');
assert.ok(panel.includes('aksi.insertBefore(el, keluar)'), 'keduanya di kiri ikon keluar');
assert.ok(panel.includes('aksi.insertBefore(arkas, aksi.firstChild)'), 'ikon ARKAS tetap paling kiri');

/* ---------- pintu masuk lama + pintasan ---------- */
assert.ok(pemulihan.includes('#device-binding-reset-open,#pemulihan-akun-open,#forgot-email-link{display:none'), 'tiga pintu masuk lama disembunyikan');
assert.ok(pemulihan.includes("tombol !== 'x'"), 'Ctrl+Shift+X membuka pemulihan akun');
assert.ok(!pemulihan.includes("'z'"), 'Ctrl+Shift+Z tidak boleh diambil alih');

/* ---------- tampilan dialog ---------- */
assert.ok(pemulihan.includes('gear.png') && pemulihan.includes('gembok.png'), 'dialog memakai ikon gear dan gembok');
assert.ok(pemulihan.includes('Ikon%20Kode%20Pelepasan.png'), 'kolom kode memakai Ikon Kode Pelepasan.png milik pemilik');
assert.ok(pemulihan.includes('.dbk-input::after{content:none'), 'catatan "Cocok dicocokkan..." dihapus');
assert.ok(pemulihan.includes('height:fit-content !important'), 'kartu tidak dipaksa tinggi');
assert.ok(pemulihan.includes('width:min(620px,94vw)'), 'kartu dipadatkan');
assert.ok(html.includes('pemulihan-akun.js'), 'skrip pemulihan dimuat index.html');

console.log('kontrak UI topbar + pemulihan: LULUS');
