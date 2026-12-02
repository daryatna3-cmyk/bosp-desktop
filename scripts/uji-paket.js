'use strict';

/*
 * uji-paket.js — memeriksa hasil build installer (Tahap 7) tanpa memasangnya.
 *
 *   node scripts/uji-paket.js
 *
 * Yang diperiksa:
 *   1. installer .exe ada di folder dist
 *   2. folder dist\win-unpacked berisi aplikasi + server.js + public + template
 *   3. node_modules produksi ikut (express, pdfjs-dist, exceljs)
 *   4. aplikasi hasil paket bisa dijalankan mode --smoke (jendela terbuka, server siap)
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
let lulus = 0;
const gagal = [];

function check(nama, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  PASS  ' + nama); }
  else { gagal.push(nama + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + nama + (detail ? ' :: ' + detail : '')); }
}

function jalankanSmoke(exe, cwd) {
  const logPath = path.join(process.env.APPDATA || '', 'BOSP', 'logs', 'desktop.log');
  const sebelum = fs.existsSync(logPath) ? fs.statSync(logPath).size : 0;
  return new Promise(resolve => {
    // --user-data-dir terpisah supaya tidak bentrok dengan aplikasi yang sedang terbuka
    const profil = path.join(require('os').tmpdir(), 'bosp-smoke-' + Date.now());
    const anak = spawn(exe, ['--smoke', '--user-data-dir=' + profil], { cwd, stdio: 'ignore' });
    const batas = setTimeout(() => resolve({ status: 'timeout', log: '' }), 90000);
    anak.on('exit', kode => {
      clearTimeout(batas);
      let potongan = '';
      try {
        /* `sebelum` adalah UKURAN BERKAS dalam BYTE, jadi pemotongannya juga harus
         * di byte. Dulu di sini `readFileSync(..., 'utf8').slice(sebelum)`: panjang
         * string != panjang byte karena log memuat karakter multi-byte (◇ ‹—›), dan
         * setelah log tumbuh besar offset byte melewati panjang string sehingga
         * hasilnya SELALU kosong. Akibatnya dua pemeriksaan smoke gagal walau
         * aplikasi sebenarnya jalan (terbukti di log: "server siap" + SMOKE_OK). */
        if (fs.existsSync(logPath)) potongan = fs.readFileSync(logPath).subarray(sebelum).toString('utf8');
      } catch (_) {}
      resolve({ status: 'exit:' + kode, log: potongan });
    });
  });
}

(async () => {
  if (!fs.existsSync(DIST)) {
    console.error('Folder dist belum ada. Jalankan: npm run dist');
    process.exit(1);
  }

  const isiDist = fs.readdirSync(DIST);
  const kandidat = isiDist.filter(n => /^BOSP-Setup-.*\.exe$/i.test(n)).map(n => ({ n, w: fs.statSync(path.join(DIST, n)).mtimeMs })).sort((a, b) => b.w - a.w);
  const installer = kandidat.length ? kandidat[0].n : undefined;
  check('installer BOSP-Setup-*.exe ada', Boolean(installer), isiDist.join(', '));
  if (installer) {
    const mb = (fs.statSync(path.join(DIST, installer)).size / 1048576).toFixed(1);
    console.log('        ukuran: ' + mb + ' MB');
  }

  const unpacked = path.join(DIST, 'win-unpacked');
  check('folder win-unpacked ada', fs.existsSync(unpacked));
  if (!fs.existsSync(unpacked)) {
    console.log('\nLULUS: ' + lulus + ' | GAGAL: ' + gagal.length);
    process.exit(1);
  }

  const appDir = path.join(unpacked, 'resources', 'app');
  check('resources\\app ada (asar dimatikan)', fs.existsSync(appDir));
  check('server.js ikut terpaket', fs.existsSync(path.join(appDir, 'server.js')));
  check('main.js ikut terpaket', fs.existsSync(path.join(appDir, 'main.js')));
  check('preload.js ikut terpaket', fs.existsSync(path.join(appDir, 'preload.js')));
  check('public/index.html ikut terpaket', fs.existsSync(path.join(appDir, 'public', 'index.html')));
  check('public/vendor/pdfjs ikut terpaket', fs.existsSync(path.join(appDir, 'public', 'vendor', 'pdfjs', 'pdf.min.mjs')));
  check('template master ikut terpaket', fs.existsSync(path.join(appDir, 'template', 'Template Kertas Kerja BOSP.xlsx')));
  check('aset ikon sample/ref ikut terpaket', fs.existsSync(path.join(appDir, 'sample', 'ref', 'Penggantian Icon', '1 SDN.png')));
  check('supabase/schema.sqlite.sql ikut terpaket', fs.existsSync(path.join(appDir, 'supabase', 'schema.sqlite.sql')));

  for (const paket of ['express', 'pdfjs-dist', 'exceljs', 'jszip']) {
    check('dependensi ' + paket + ' ikut', fs.existsSync(path.join(appDir, 'node_modules', paket, 'package.json')));
  }

  const exeApp = fs.readdirSync(unpacked).find(n => n.toLowerCase().endsWith('.exe') && !/unins/i.test(n));
  check('exe aplikasi ada', Boolean(exeApp), fs.readdirSync(unpacked).join(', '));

  if (exeApp) {
    console.log('\nMenjalankan ' + exeApp + ' --smoke (maks 90 detik)…');
    const hasil = await jalankanSmoke(path.join(unpacked, exeApp), unpacked);
    check('aplikasi paket berhenti sendiri (bukan timeout)', hasil.status !== 'timeout', hasil.status);
    check('log memuat "server siap"', /server siap/.test(hasil.log), hasil.log.slice(-200));
    check('log memuat SMOKE_OK', /SMOKE_OK/.test(hasil.log), hasil.log.slice(-200));
    const judul = (hasil.log.match(/SMOKE_OK title=([^\n]+)/) || [])[1];
    if (judul) console.log('        judul jendela: ' + judul.trim());
  }

  console.log('\n==================================================');
  console.log('LULUS: ' + lulus + ' pemeriksaan');
  if (gagal.length) {
    console.log('GAGAL: ' + gagal.length + ' pemeriksaan');
    for (const g of gagal) console.log('  - ' + g);
    process.exitCode = 1;
  }
  console.log('==================================================');
})().catch(error => {
  console.error('[uji-paket] gagal:', error);
  process.exit(1);
});
