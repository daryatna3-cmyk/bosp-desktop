'use strict';

/*
 * test-verifikasi-rilis.js — membuktikan bahwa scripts/verifikasi-rilis.js
 * BENAR-BENAR menangkap kegagalan yang dulu lolos.
 *
 * Latar: v3.0.20 terbit dengan manifest yang menunjuk hosting mati. Manifest-nya
 * sah, installernya tidak ada. Semua pemeriksaan manual saat itu lulus karena
 * hanya manifest yang dilihat. Uji ini meniru keadaan-keadaan itu dengan server
 * lokal (tanpa internet):
 *
 *   A. sehat            → semua lulus, keluar 0
 *   B. installer hilang  → gagal pada "installer di dalam manifest", keluar 1
 *   C. sha256 salah      → gagal pada "sha256 manifest = sha256 installer", keluar 1
 *   D. catatan kosong    → gagal pada "catatan rilis terurai", keluar 1
 *   E. versi berbeda     → gagal pada "versi manifest = versi yang diminta"
 *   F. --tanpa-exe       → pemeriksaan lokal dilewati, bukan dianggap gagal
 *   G. manifest mati     → gagal pada "manifest bisa diambil"
 *
 * CATATAN PENTING: anak proses dijalankan dengan spawn ASINKRON. Sempat memakai
 * spawnSync dan seluruh uji menggantung, karena spawnSync memblokir event loop
 * sementara server yang menjawab permintaan anak itu hidup di loop yang sama.
 */

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const AKAR = path.join(__dirname, '..');
const SKRIP = path.join(AKAR, 'scripts', 'verifikasi-rilis.js');

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-verifikasi-'));
const berkasExe = path.join(folder, 'BOSP-Setup-9.9.9.exe');
const isiExe = crypto.randomBytes(4096);
fs.writeFileSync(berkasExe, isiExe);
const shaBenar = crypto.createHash('sha256').update(isiExe).digest('hex');
const shaSalah = 'f'.repeat(64);

const catatanPanjang = [
  '# v9.9.9 — Uji verifikasi rilis',
  '',
  '- Butir pertama yang cukup panjang untuk lolos ambang minimal.',
  '- Butir kedua juga cukup panjang supaya tidak dianggap kosong.'
].join('\n');

let lulus = 0;
const gagal = [];
function periksa(nama, benar, bukti) {
  if (benar) { lulus += 1; return; }
  gagal.push(nama + (bukti ? '  :: ' + bukti : ''));
}

const keadaan = { manifest: null, adaExe: true };
let server = null;
let port = 0;

function jalankan(tambahan) {
  return new Promise((resolve) => {
    const anak = spawn(process.execPath, [
      SKRIP,
      '--versi', '9.9.9',
      '--manifest', 'http://127.0.0.1:' + port + '/latest.json',
      '--exe', berkasExe,
      '--min-mb', '0',
      '--izinkan-http'
    ].concat(tambahan || []), { windowsHide: true });
    let keluaran = '';
    anak.stdout.on('data', (d) => { keluaran += String(d); });
    anak.stderr.on('data', (d) => { keluaran += String(d); });
    const jam = setTimeout(() => { anak.kill(); }, 60000);
    anak.on('close', (kode) => { clearTimeout(jam); resolve({ kode, keluaran }); });
  });
}

function manifestSehat(ubah) {
  return Object.assign({
    version: '9.9.9',
    url: 'http://127.0.0.1:' + port + '/BOSP-Setup-9.9.9.exe',
    sha256: shaBenar,
    notes: catatanPanjang
  }, ubah || {});
}

async function utama() {
  server = http.createServer((req, res) => {
    const jalur = String(req.url || '').split('?')[0];
    if (jalur === '/latest.json') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(keadaan.manifest));
      return;
    }
    if (jalur === '/BOSP-Setup-9.9.9.exe') {
      if (!keadaan.adaExe) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': String(isiExe.length) });
      res.end(req.method === 'HEAD' ? undefined : isiExe);
      return;
    }
    res.writeHead(404);
    res.end('tidak ada');
  });

  await new Promise((selesai) => server.listen(0, '127.0.0.1', selesai));
  port = server.address().port;

  /* A. sehat */
  keadaan.manifest = manifestSehat();
  keadaan.adaExe = true;
  const a = await jalankan();
  periksa('A. manifest + installer sehat → keluar 0', a.kode === 0, a.keluaran.slice(-400));
  periksa('A. laporan menyebut RILIS SIAP', /RILIS SIAP/.test(a.keluaran));
  periksa('A. sha256 diperiksa dan cocok',
    /sha256 manifest = sha256 installer/.test(a.keluaran) && !/\[GAGAL\]/.test(a.keluaran));

  /* B. installer hilang — persis kasus v3.0.20 */
  keadaan.adaExe = false;
  keadaan.manifest = manifestSehat();
  const b = await jalankan();
  periksa('B. installer 404 → keluar 1', b.kode === 1, 'kode ' + b.kode);
  periksa('B. pesan menunjuk unduhan yang akan gagal',
    /installer di dalam manifest bisa diunduh/.test(b.keluaran) && /HTTP 404/.test(b.keluaran), b.keluaran.slice(-400));
  periksa('B. laporan menyebut RILIS BERMASALAH', /RILIS BERMASALAH/.test(b.keluaran));

  /* C. sha256 berbeda */
  keadaan.adaExe = true;
  keadaan.manifest = manifestSehat({ sha256: shaSalah });
  const c = await jalankan();
  periksa('C. sha256 salah → keluar 1', c.kode === 1, 'kode ' + c.kode);
  periksa('C. pesan menyebut ketidakcocokan sha256',
    /\[GAGAL\] sha256 manifest = sha256 installer/.test(c.keluaran) && /f{12}/.test(c.keluaran), c.keluaran.slice(-400));

  /* D. catatan rilis terlalu pendek */
  keadaan.manifest = manifestSehat({ notes: 'pendek' });
  const d = await jalankan();
  periksa('D. catatan terlalu pendek → keluar 1', d.kode === 1, 'kode ' + d.kode);
  periksa('D. pesan menyebut catatan rilis', /catatan terlalu pendek/.test(d.keluaran), d.keluaran.slice(-300));

  /* E. versi manifest tidak sama dengan yang diminta */
  keadaan.manifest = manifestSehat({ version: '9.9.8', url: 'http://127.0.0.1:' + port + '/BOSP-Setup-9.9.8.exe' });
  const e = await jalankan();
  periksa('E. versi berbeda → keluar 1', e.kode === 1, 'kode ' + e.kode);
  periksa('E. pesan menyebut versi yang diharapkan', /diharapkan 9\.9\.9/.test(e.keluaran), e.keluaran.slice(-300));

  /* F. tanpa --exe: pemeriksaan lokal dilewati, bukan dianggap gagal */
  keadaan.manifest = manifestSehat();
  const f = await new Promise((resolve) => {
    const anak = spawn(process.execPath, [
      SKRIP, '--versi', '9.9.9',
      '--manifest', 'http://127.0.0.1:' + port + '/latest.json',
      '--tanpa-exe', '--min-mb', '0', '--izinkan-http'
    ], { windowsHide: true });
    let keluaran = '';
    anak.stdout.on('data', (x) => { keluaran += String(x); });
    anak.stderr.on('data', (x) => { keluaran += String(x); });
    anak.on('close', (kode) => resolve({ kode, keluaran }));
  });
  periksa('F. --tanpa-exe tetap lulus', f.kode === 0, f.keluaran.slice(-300));
  periksa('F. --tanpa-exe melaporkan "dilewati"', /dilewati \(--tanpa-exe\)/.test(f.keluaran), f.keluaran.slice(-300));

  /* G. manifest tidak bisa diambil sama sekali */
  const g = await new Promise((resolve) => {
    const anak = spawn(process.execPath, [
      SKRIP, '--versi', '9.9.9',
      '--manifest', 'http://127.0.0.1:1/latest.json',
      '--tanpa-exe', '--min-mb', '0', '--izinkan-http'
    ], { windowsHide: true });
    let keluaran = '';
    anak.stdout.on('data', (x) => { keluaran += String(x); });
    anak.stderr.on('data', (x) => { keluaran += String(x); });
    anak.on('close', (kode) => resolve({ kode, keluaran }));
  });
  periksa('G. server mati → keluar 1', g.kode === 1, 'kode ' + g.kode);
  periksa('G. pesan menyebut manifest tidak bisa diambil', /manifest bisa diambil/.test(g.keluaran), g.keluaran.slice(-300));

  assert.ok(lulus + gagal.length >= 14, 'jumlah pemeriksaan tidak wajar');
}

utama()
  .then(() => {
    if (server) server.close();
    try { fs.rmSync(folder, { recursive: true, force: true }); } catch (_) { /* abaikan */ }
    console.log('');
    if (gagal.length) {
      console.log('VERIFIKASI RILIS: GAGAL (' + gagal.length + ' dari ' + (lulus + gagal.length) + ')');
      gagal.forEach((g) => console.log('  ✗ ' + g));
      process.exit(1);
    }
    console.log('VERIFIKASI RILIS: LULUS (' + lulus + ' pemeriksaan)');
  })
  .catch((e) => {
    if (server) server.close();
    try { fs.rmSync(folder, { recursive: true, force: true }); } catch (_) { /* abaikan */ }
    console.log('VERIFIKASI RILIS: GAGAL (galat tak tertangani)');
    console.log('  ' + ((e && e.stack) || e));
    process.exit(1);
  });
