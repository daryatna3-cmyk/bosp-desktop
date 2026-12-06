'use strict';

/*
 * uji-paket.js — memeriksa hasil build installer (Tahap 7) tanpa memasangnya.
 *
 *   node scripts/uji-paket.js
 *
 * Yang diperiksa:
 *   1. installer .exe ada di folder dist
 *   2. paket aplikasi berisi main.js/server.js/public/template/master
 *   3. node_modules produksi ikut (express, pdfjs-dist, exceljs)
 *   4. aplikasi hasil paket bisa dijalankan mode --smoke (jendela terbuka, server siap)
 *   5. mesin pembaca PDF bisa dipakai dari dalam paket (pdfjs-dist) — ini pengaman
 *      untuk `asar: true`: kalau pdfjs tidak terbaca dari arsip, unggah PDF pengguna
 *      akan gagal padahal aplikasi tampak sehat.
 *
 * Sejak item 6 (2026-12-06) paket disimpan sebagai `resources/app.asar`, bukan folder
 * `resources/app`. Pemeriksaan di bawah mengenali DUA bentuk itu, supaya skrip ini tetap
 * berguna kalau suatu saat asar dimatikan lagi.
 */

const fs = require('fs');
const os = require('os');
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

/* ---------- pembaca isi paket (asar atau folder) ---------- */

/* Daftar entri di dalam app.asar. Formatnya: 8 byte pickle pembungkus, lalu pickle
 * berisi JSON direktori. Dibaca sendiri supaya skrip ini tidak menambah dependensi
 * (dan tidak bisa rusak karena versi @electron/asar berubah). */
function daftarEntriAsar(asarPath) {
  const fd = fs.openSync(asarPath, 'r');
  try {
    const kepala = Buffer.alloc(16);
    fs.readSync(fd, kepala, 0, 16, 0);
    if (kepala.readUInt32LE(0) !== 4) throw new Error('bukan berkas asar (pickle header salah)');
    const ukuranPickle = kepala.readUInt32LE(4);
    const isiPickle = Buffer.alloc(ukuranPickle);
    fs.readSync(fd, isiPickle, 0, ukuranPickle, 8);
    const ukuranJson = isiPickle.readUInt32LE(4);
    const json = JSON.parse(isiPickle.toString('utf8', 8, 8 + ukuranJson));
    const hasil = [];
    const telusuri = (simpul, awalan) => {
      for (const [nama, anak] of Object.entries(simpul.files || {})) {
        const jalur = awalan + '/' + nama;
        if (anak && anak.files) telusuri(anak, jalur);
        else hasil.push(jalur);
      }
    };
    telusuri(json, '');
    return hasil;
  } finally {
    fs.closeSync(fd);
  }
}

function bukaPaket(unpacked) {
  const asarPath = path.join(unpacked, 'resources', 'app.asar');
  const dirPath = path.join(unpacked, 'resources', 'app');
  if (fs.existsSync(asarPath)) {
    const daftar = new Set(daftarEntriAsar(asarPath).map(n => n.replace(/\\/g, '/')));
    return {
      bentuk: 'asar',
      ada(rel) {
        const bersih = '/' + rel.replace(/\\/g, '/').replace(/^\/+/, '');
        if (daftar.has(bersih)) return true;
        /* Berkas yang di-asarUnpack tetap terdaftar di arsip, tetapi isinya nyata di
         * app.asar.unpacked. Keduanya dianggap ada. */
        return fs.existsSync(path.join(unpacked, 'resources', 'app.asar.unpacked', rel));
      },
      terurai(rel) {
        return fs.existsSync(path.join(unpacked, 'resources', 'app.asar.unpacked', rel));
      },
      jumlahEntri: daftar.size
    };
  }
  if (fs.existsSync(dirPath)) {
    return {
      bentuk: 'folder',
      ada(rel) { return fs.existsSync(path.join(dirPath, rel)); },
      terurai() { return false; },
      jumlahEntri: null
    };
  }
  return null;
}

function jalankanSmoke(exe, cwd, argumen) {
  const logPath = path.join(process.env.APPDATA || '', 'BOSP', 'logs', 'desktop.log');
  const sebelum = fs.existsSync(logPath) ? fs.statSync(logPath).size : 0;
  return new Promise(resolve => {
    // --user-data-dir terpisah supaya tidak bentrok dengan aplikasi yang sedang terbuka
    const profil = path.join(os.tmpdir(), 'bosp-smoke-' + Date.now());
    const anak = spawn(exe, argumen.concat(['--user-data-dir=' + profil]), { cwd, stdio: 'ignore' });
    const batas = setTimeout(() => { try { anak.kill(); } catch (_) {} resolve({ status: 'timeout', log: '' }); }, 90000);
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

/* ---------- pemeriksaan ---------- */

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

  const paket = bukaPaket(unpacked);
  check('paket aplikasi ada (resources\\app.asar atau resources\\app)', Boolean(paket));
  if (!paket) {
    console.log('\nLULUS: ' + lulus + ' | GAGAL: ' + gagal.length);
    process.exit(1);
  }
  console.log('        bentuk paket: ' + paket.bentuk + (paket.jumlahEntri ? ' (' + paket.jumlahEntri + ' entri)' : ''));

  check('main.js ikut terpaket', paket.ada('main.js'));
  check('server.js ikut terpaket', paket.ada('server.js'));
  check('preload.js ikut terpaket', paket.ada('preload.js'));
  check('public/index.html ikut terpaket', paket.ada('public/index.html'));
  check('public/vendor/pdfjs ikut terpaket', paket.ada('public/vendor/pdfjs/pdf.min.mjs'));
  check('template master ikut terpaket', paket.ada('template/Template Kertas Kerja BOSP.xlsx'));
  check('aset ikon sample/ref ikut terpaket', paket.ada('sample/ref/Penggantian Icon/1 SDN.png'));
  check('supabase/schema.sqlite.sql ikut terpaket', paket.ada('supabase/schema.sqlite.sql'));
  check('data awal installer (seed/bosp.db) ikut terpaket', paket.ada('seed/bosp.db'));

  for (const nama of ['express', 'pdfjs-dist', 'exceljs', 'jszip']) {
    check('dependensi ' + nama + ' ikut', paket.ada('node_modules/' + nama + '/package.json'));
  }

  /* pdfjs dibaca lewat `pathToFileURL(require.resolve(...))`, yaitu jalur BERKAS BIASA,
   * bukan jalur di dalam arsip. Karena itu pdfjs-dist WAJIB di-asarUnpack; kalau tidak,
   * aplikasi tetap terbuka tetapi setiap unggah PDF gagal. */
  if (paket.bentuk === 'asar') {
    check('node_modules/pdfjs-dist diurai di luar arsip (asarUnpack)', paket.terurai('node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs'));
    check('seed/bosp.db diurai di luar arsip (asarUnpack)', paket.terurai('seed/bosp.db'));
  }

  const exeApp = fs.readdirSync(unpacked).find(n => n.toLowerCase().endsWith('.exe') && !/unins/i.test(n));
  check('exe aplikasi ada', Boolean(exeApp), fs.readdirSync(unpacked).join(', '));

  if (exeApp) {
    const exe = path.join(unpacked, exeApp);

    console.log('\nMenjalankan ' + exeApp + ' --smoke (maks 90 detik)…');
    const hasil = await jalankanSmoke(exe, unpacked, ['--smoke']);
    check('aplikasi paket berhenti sendiri (bukan timeout)', hasil.status !== 'timeout', hasil.status);
    check('log memuat "server siap"', /server siap/.test(hasil.log), hasil.log.slice(-200));
    check('log memuat SMOKE_OK', /SMOKE_OK/.test(hasil.log), hasil.log.slice(-200));
    const judul = (hasil.log.match(/SMOKE_OK (?:judul|title)=([^\n]+)/) || [])[1];
    if (judul) console.log('        judul jendela: ' + judul.trim());

    /* Pemeriksaan asar yang sesungguhnya: jalankan aplikasi tanpa --smoke, biarkan
     * lib/parser-panas.js memanaskan mesin pembaca PDF. Baris log "mesin pembaca PDF
     * siap" hanya muncul kalau pdfjs-dist benar-benar bisa dimuat dari dalam paket.
     * Tanpa pemeriksaan ini, asar bisa merusak jalur unggah PDF tanpa terlihat. */
    console.log('\nMemanaskan mesin pembaca PDF dari dalam paket (maks 90 detik)…');
    const sebelumLog = path.join(process.env.APPDATA || '', 'BOSP', 'logs', 'desktop.log');
    const proses = spawn(exe, ['--user-data-dir=' + path.join(os.tmpdir(), 'bosp-panas-' + Date.now())], {
      cwd: unpacked,
      stdio: 'ignore',
      env: { ...process.env, BOSP_PANAS_LOG: '1', BOSP_TANPA_CEK_OTOMATIS: '1' }
    });
    const awal = fs.existsSync(sebelumLog) ? fs.statSync(sebelumLog).size : 0;
    let logPanas = '';
    const batas = Date.now() + 90000;
    while (Date.now() < batas) {
      await new Promise(r => setTimeout(r, 700));
      try {
        if (fs.existsSync(sebelumLog)) logPanas = fs.readFileSync(sebelumLog).subarray(awal).toString('utf8');
      } catch (_) {}
      if (/mesin pembaca PDF siap/.test(logPanas) || /SMOKE_GAGAL|Gagal memulai/.test(logPanas)) break;
    }
    try { proses.kill(); } catch (_) {}
    check('mesin pembaca PDF (pdfjs-dist) bisa dimuat dari dalam paket',
      /mesin pembaca PDF siap/.test(logPanas),
      logPanas.split('\n').filter(n => /parser-panas|pdfjs|Gagal/i.test(n)).slice(-3).join(' | ') || 'tidak ada baris log');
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
