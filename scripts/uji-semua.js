'use strict';

/*
 * uji-semua.js — menjalankan SEMUA scripts/test-*.js lalu melaporkan ringkasannya.
 *
 * Kenapa ada: sebelumnya penyapuan uji hanya hidup di berkas PowerShell pribadi
 * (temp/sapu-semua.ps1) yang tidak ikut repo, tidak jalan di Linux/CI, dan kolom
 * ringkasannya pernah menampilkan nilai kosong sehingga log-nya menyesatkan.
 * Versi ini memakai Node saja, jadi sama hasilnya di laptop maupun di GitHub Actions.
 *
 *   node scripts/uji-semua.js                 (semua, lewati yang butuh GUI/installer)
 *   node scripts/uji-semua.js --hanya golden   (hanya yang namanya mengandung "golden")
 *   node scripts/uji-semua.js --lewati pembaruan,verifikasi
 *   node scripts/uji-semua.js --semua          (jangan lewati apa pun)
 *   node scripts/uji-semua.js --verbose        (tampilkan keluaran penuh yang gagal)
 *
 * Keluar 1 bila ada satu uji yang gagal — siap dipakai sebagai langkah CI.
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const AKAR = path.join(__dirname, '..');
const BATAS_MS = 5 * 60 * 1000;

/* Semua uji di scripts/test-*.js dijalankan. Dulu test-desktop-golden.js dilewati
 * karena disangka butuh jendela Electron; ternyata ia berjalan dengan node biasa
 * (46 pemeriksaan, tanpa GUI), jadi tidak ada alasan melewatinya. Kalau suatu saat
 * ada uji yang memang butuh perangkat keras/jaringan tertentu, tambahkan di sini
 * BESERTA alasannya — jangan diam-diam dilewati. */
const LEWATI_BAWAAN = [];

function arg(nama, bawaan = '') {
  const i = process.argv.indexOf('--' + nama);
  if (i < 0) return bawaan;
  const nilai = process.argv[i + 1];
  return nilai && !nilai.startsWith('--') ? nilai : bawaan;
}
const ada = (nama) => process.argv.includes('--' + nama);

function ringkas(keluaran) {
  const baris = String(keluaran).split(/\r?\n/).map((b) => b.trim()).filter(Boolean);
  /* Baris kesimpulan lebih berguna daripada baris pemeriksaan terakhir: cari
   * "LULUS"/"PASS" lebih dulu, baru "ok"/"PASS" per butir, terakhir baris apa pun. */
  for (let i = baris.length - 1; i >= 0; i -= 1) {
    if (/LULUS|PASS\b/i.test(baris[i]) && baris[i].length > 4) return baris[i].slice(0, 72);
  }
  for (let i = baris.length - 1; i >= 0; i -= 1) {
    if (/^(OK|GAGAL)\b/i.test(baris[i]) && baris[i].length > 4) return baris[i].slice(0, 72);
  }
  return baris.length ? baris[baris.length - 1].slice(0, 72) : '(tanpa keluaran)';
}

function jalankanSatu(berkas) {
  return new Promise((selesai) => {
    const mulai = Date.now();
    const anak = spawn(process.execPath, [berkas], {
      cwd: AKAR,
      windowsHide: true,
      env: Object.assign({}, process.env, {
        /* Uji tidak boleh menyentuh data asli pengguna. */
        BOSP_TEST_MODE: '1',
        BOSP_AKUN_CLOUD: 'mati',
        BOSP_AUTH_RATE_LIMIT: '1000',
        BOSP_WAJIB_PERSETUJUAN: 'false'
      })
    });
    let keluaran = '';
    anak.stdout.on('data', (d) => { keluaran += String(d); });
    anak.stderr.on('data', (d) => { keluaran += String(d); });
    let habis = false;
    const jam = setTimeout(() => { habis = true; anak.kill(); }, BATAS_MS);
    anak.on('close', (kode) => {
      clearTimeout(jam);
      selesai({
        nama: path.basename(berkas),
        kode: habis ? 'WAKTU' : kode,
        ms: Date.now() - mulai,
        keluaran,
        ringkas: habis ? 'melebihi batas waktu' : ringkas(keluaran)
      });
    });
  });
}

async function utama() {
  const hanya = arg('hanya', '').toLowerCase();
  const lewatiArg = (arg('lewati', '') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const semua = ada('semua');
  const verbose = ada('verbose');

  let berkas = fs.readdirSync(path.join(AKAR, 'scripts'))
    .filter((n) => /^test-.*\.js$/.test(n))
    .sort()
    .map((n) => path.join(AKAR, 'scripts', n));

  const dilewati = [];
  if (!semua) {
    for (const aturan of LEWATI_BAWAAN) {
      const cocok = berkas.filter((b) => path.basename(b) === aturan.pola);
      berkas = berkas.filter((b) => path.basename(b) !== aturan.pola);
      cocok.forEach((b) => dilewati.push({ nama: path.basename(b), alasan: aturan.alasan }));
    }
  }
  if (hanya) berkas = berkas.filter((b) => path.basename(b).toLowerCase().includes(hanya));
  if (lewatiArg.length) {
    const dibuang = berkas.filter((b) => lewatiArg.some((p) => path.basename(b).toLowerCase().includes(p)));
    berkas = berkas.filter((b) => !dibuang.includes(b));
    dibuang.forEach((b) => dilewati.push({ nama: path.basename(b), alasan: 'diminta lewat --lewati' }));
  }

  if (!berkas.length) {
    console.log('Tidak ada uji yang cocok dengan pilihan ini.');
    process.exit(1);
  }

  console.log('Menyapu ' + berkas.length + ' uji' + (dilewati.length ? ' (' + dilewati.length + ' dilewati)' : ''));
  console.log('');

  const hasil = [];
  for (let i = 0; i < berkas.length; i += 1) {
    const nama = path.basename(berkas[i]);
    const h = await jalankanSatu(berkas[i]);
    hasil.push(h);
    const tanda = h.kode === 0 ? 'LULUS' : 'GAGAL';
    const detik = (h.ms / 1000).toFixed(1) + 's';
    console.log('  ' + tanda.padEnd(6) + nama.padEnd(52) + detik.padStart(8) + '  ' + (h.kode === 0 ? h.ringkas : ''));
    if (verbose && h.kode !== 0) {
      console.log('         ── keluaran ──');
      String(h.keluaran).split(/\r?\n/).slice(-40).forEach((b) => console.log('         ' + b));
    }
  }

  const gagal = hasil.filter((h) => h.kode !== 0);
  console.log('');
  console.log('LULUS: ' + (hasil.length - gagal.length) + ' · GAGAL: ' + gagal.length);
  if (dilewati.length) {
    console.log('Dilewati:');
    dilewati.forEach((d) => console.log('  - ' + d.nama + '  (' + d.alasan + ')'));
  }
  if (gagal.length) {
    console.log('');
    console.log('Yang gagal:');
    gagal.forEach((h) => {
      console.log('  ✗ ' + h.nama + ' (exit ' + h.kode + ')');
      console.log('    ' + h.ringkas);
      /* Baris terakhir saja tidak cukup untuk mendiagnosa: yang menentukan justru
       * pemeriksaan mana yang gagal. Dulu ini hanya muncul dengan --verbose, sehingga
       * log GitHub Actions berhenti di "GAGAL: 1" tanpa petunjuk apa pun. */
      String(h.keluaran).split(/\r?\n/).filter(b => b.trim()).slice(-12).forEach((b) => {
        console.log('      ' + b.trim());
      });
    });
    process.exit(1);
  }
}

utama().catch((e) => {
  console.error('Penyapuan uji tidak bisa dijalankan: ' + ((e && e.message) || e));
  process.exit(1);
});
