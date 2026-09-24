'use strict';
/*
 * Bandingkan hash berkas kode LOKAL vs SERVER, lalu cetak DAFTAR-MASUK (hanya yang beda).
 * Ini metode deploy yang dipakai sejak 2026-09-24: server.js, package.json, lib/, public/,
 * scripts/. `data/` dan `template/` SENGAJA tidak dibandingkan — tidak boleh ditimpa.
 *
 * TIDAK MEMAKU JALUR: akar proyek dihitung dari lokasi berkas ini, jadi aman dipindah
 * laptop maupun folder. Kunci & host bisa diatur lewat env:
 *   BOSP_SSH_KEY     (bawaan: ~/.ssh/bosp_vps2)
 *   BOSP_SSH_HOST    (bawaan: bosp@103.55.37.172)
 *   BOSP_REMOTE_DIR  (bawaan: /srv/bosp)
 *
 * Pemakaian:  node scripts/deploy/banding-hash.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const KUNCI_BAWAAN = path.join(os.homedir(), '.ssh', 'bosp_vps2');
const SSH_KEY = process.env.BOSP_SSH_KEY || KUNCI_BAWAAN;
const HOST = process.env.BOSP_SSH_HOST || 'bosp@103.55.37.172';
const REMOTE = process.env.BOSP_REMOTE_DIR || '/srv/bosp';

const AKAR = ['lib', 'public', 'scripts'];
const BERKAS = ['server.js', 'package.json'];

if (!fs.existsSync(SSH_KEY)) {
  console.error('Kunci SSH tidak ditemukan: ' + SSH_KEY);
  console.error('Salin kunci dari laptop lama ke ' + KUNCI_BAWAAN + ', atau set env BOSP_SSH_KEY.');
  process.exit(1);
}

/* ---------- daftar berkas lokal + hash ---------- */
function daftarLokal() {
  const hasil = [];
  for (const f of BERKAS) if (fs.existsSync(path.join(ROOT, f))) hasil.push(f);
  for (const d of AKAR) {
    const abs = path.join(ROOT, d);
    if (!fs.existsSync(abs)) continue;
    (function jalan(rel) {
      for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
        const r = rel + '/' + e.name;
        if (e.isDirectory()) jalan(r);
        else hasil.push(r);
      }
    })(d);
  }
  const peta = {};
  for (const r of hasil) {
    peta[r] = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, r))).digest('hex');
  }
  return peta;
}

/* ---------- daftar berkas server + hash ---------- */
function daftarServer() {
  const perintah = 'cd ' + REMOTE + ' && for d in server.js package.json lib public scripts; do '
    + '[ -e "$d" ] && find "$d" -type f; done | sort | xargs sha256sum';
  const keluaran = execFileSync('ssh', [
    '-i', SSH_KEY, '-o', 'StrictHostKeyChecking=accept-new', HOST, perintah
  ], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  const peta = {};
  for (const baris of keluaran.split(String.fromCharCode(10))) {
    if (!baris.trim()) continue;
    const pisah = baris.indexOf('  ');
    if (pisah < 0) continue;
    peta[baris.slice(pisah + 2).trim()] = baris.slice(0, pisah).trim();
  }
  return peta;
}

const lokal = daftarLokal();
const server = daftarServer();

const sama = [], beda = [], hanyaLokal = [], hanyaServer = [];
for (const p of Object.keys(lokal).sort()) {
  if (!(p in server)) hanyaLokal.push(p);
  else if (server[p] === lokal[p]) sama.push(p);
  else beda.push(p);
}
for (const p of Object.keys(server).sort()) if (!(p in lokal)) hanyaServer.push(p);

console.log('lokal  : ' + Object.keys(lokal).length + ' berkas');
console.log('server : ' + Object.keys(server).length + ' berkas');
console.log('sama   : ' + sama.length);
console.log('');
console.log('BEDA (' + beda.length + '):');
beda.forEach(function (p) { console.log('  ' + p); });
console.log('HANYA LOKAL — perlu diunggah (' + hanyaLokal.length + '):');
hanyaLokal.forEach(function (p) { console.log('  ' + p); });
console.log('HANYA SERVER — periksa, jangan sentuh tanpa alasan (' + hanyaServer.length + '):');
hanyaServer.forEach(function (p) { console.log('  ' + p); });

const daftar = beda.concat(hanyaLokal).sort();
const tujuan = path.join(ROOT, 'tmp', 'daftar-masuk.txt');
fs.mkdirSync(path.dirname(tujuan), { recursive: true });
fs.writeFileSync(tujuan, daftar.join(String.fromCharCode(10)) + String.fromCharCode(10), 'utf8');
console.log('');
console.log('DAFTAR-MASUK (' + daftar.length + ' berkas) ditulis ke: ' + tujuan);
