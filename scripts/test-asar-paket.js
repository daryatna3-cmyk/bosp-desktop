'use strict';

/*
 * test-asar-paket.js — kontrak paket asar (item 6, 2026-12-06).
 *
 * Yang dijaga di sini bukan "asar menyala", tetapi tiga akibat yang pernah / bisa
 * membuat aplikasi terpasang rusak tanpa terlihat:
 *
 *   1. `resources\app` TIDAK ADA lagi setelah asar menyala. Kode yang memaksa memakai
 *      folder itu tidak menemukan template master dan seed, lalu aplikasi berhenti
 *      tanpa pesan. resolveResourceRoot() harus memakai jalur bundel pada kasus itu.
 *   2. `spawn` dengan cwd DI DALAM arsip (…\app.asar) gagal di Windows. Proses server
 *      karena itu harus dijalankan dari folder induknya.
 *   3. `build.files` memuat `!scripts/**`, jadi kode yang menjalankan berkas di
 *      scripts/ TIDAK PERNAH bekerja pada aplikasi terpasang — menu Backup Sekarang
 *      dulu begitu. Sekarang cadangan dibuat lewat lib/local-backup langsung.
 *
 * Ditambah: pdfjs-dist WAJIB di-asarUnpack, karena lib/parser.js menunjuk worker-nya
 * lewat jalur berkas biasa (pathToFileURL), bukan jalur di dalam arsip.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const main = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
const shell = fs.readFileSync(path.join(ROOT, 'lib', 'desktop-shell.js'), 'utf8');
const ujiPaket = fs.readFileSync(path.join(ROOT, 'scripts', 'uji-paket.js'), 'utf8');

let lulus = 0;
const gagal = [];
function cek(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log('  OK   ' + nama); }
  else { gagal.push(nama + (catatan ? ' :: ' + catatan : '')); console.log('  GAGAL ' + nama + (catatan ? ' :: ' + catatan : '')); }
}

console.log('\n1. Konfigurasi build');

cek('build.asar menyala', pkg.build && pkg.build.asar === true, String(pkg.build && pkg.build.asar));
const unpack = (pkg.build && pkg.build.asarUnpack) || [];
cek('pdfjs-dist diurai di luar arsip', unpack.some(pola => pola.includes('pdfjs-dist')), JSON.stringify(unpack));
cek('seed diurai di luar arsip', unpack.some(pola => /(^|\/)seed\//.test(pola)), JSON.stringify(unpack));
cek('template diurai di luar arsip', unpack.some(pola => /(^|\/)template\//.test(pola)), JSON.stringify(unpack));
cek('scripts tidak ikut dipaket (dasar alasan backup dibuat in-process)',
  (pkg.build.files || []).includes('!scripts/**'));

console.log('\n2. Folder resources');

cek('resolveResourceRoot memakai fs.existsSync, bukan menebak resources/app',
  /function resolveResourceRoot/.test(shell) && /fs\.existsSync\(folderBiasa\)/.test(shell));
cek('jatuh ke jalur bundel bila resources/app tidak ada',
  /return options\.appPath \|\| folderBiasa;/.test(shell));

console.log('\n3. Proses server dijalankan dari luar arsip');

cek('cwd proses server tidak memakai APP_ROOT apa adanya',
  /const cwdServer = \/\\\.asar\$\/i\.test\(APP_ROOT\) \? path\.dirname\(APP_ROOT\) : APP_ROOT;/.test(main));
cek('spawn memakai cwdServer', /cwd: cwdServer,/.test(main));
cek('kegagalan spawn dicatat, bukan jadi galat tak tertangani',
  /child\.on\('error', error => \{/.test(main) && /server gagal dijalankan/.test(main));

console.log('\n4. Backup dijalankan di dalam proses');

cek('jalankanBackup tidak lagi menjalankan berkas di scripts/',
  !/scripts', 'backup-now\.js'/.test(main) && !/'scripts', 'backup-now\.js'/.test(main),
  'masih ada spawn scripts/backup-now.js');
cek('jalankanBackup memakai lib/local-backup', /require\('\.\/lib\/local-backup'\)/.test(main));
cek('hasil backup menyebut pemeriksaan cadangan', /result\.cekCadangan/.test(main));

console.log('\n5. Pemeriksa paket mengenali kedua bentuk');

cek('uji-paket memahami app.asar', /resources', 'app\.asar'/.test(ujiPaket));
cek('uji-paket memahami resources/app', /bentuk: 'folder'/.test(ujiPaket));
cek('uji-paket memeriksa pdfjs hasil urai', /asarUnpack/.test(ujiPaket));
cek('uji-paket memanaskan mesin pembaca PDF', /mesin pembaca PDF siap/.test(ujiPaket));

assert.ok(lulus + gagal >= 14, 'jumlah pemeriksaan tidak wajar');
console.log('\nKONTRAK PAKET ASAR: ' + (gagal.length ? 'GAGAL' : 'LULUS') + ' (' + lulus + ' pemeriksaan)');
if (gagal.length) { for (const g of gagal) console.log('  - ' + g); process.exit(1); }
