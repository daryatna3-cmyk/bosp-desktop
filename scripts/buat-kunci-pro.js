'use strict';

/*
 * buat-kunci-pro.js — membuat pasangan kunci untuk aktivasi PRO luring.
 *
 * Kunci privat disimpan di %APPDATA%\BOSP\kunci-pro\privat.pem (di luar folder
 * aplikasi, tidak ikut git). Kunci publik dicetak untuk ditempel ke
 * lib/pro-license.js (konstanta PUBLIC_KEY_B64).
 *
 * PERINGATAN: kalau kunci privat hilang, kode lama tetap sah (kunci publiknya
 * sudah tertanam di aplikasi), tapi kode BARU tidak bisa dibuat. Simpan cadangan
 * kunci privat di tempat aman.
 *
 *   node scripts/buat-kunci-pro.js            (buat kalau belum ada)
 *   node scripts/buat-kunci-pro.js --paksa    (buat ulang; kode lama jadi tidak sah
 *                                              kecuali kunci publik juga diganti)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const paksa = process.argv.includes('--paksa');
const dir = path.join(process.env.APPDATA || '', 'BOSP', 'kunci-pro');
const privat = path.join(dir, 'privat.pem');
const publik = path.join(dir, 'publik.txt');

if (fs.existsSync(privat) && !paksa) {
  console.log('Kunci sudah ada: ' + privat);
  console.log('Kunci publik: ' + fs.readFileSync(publik, 'utf8').trim());
  console.log('Pakai --paksa kalau memang ingin membuat pasangan baru.');
  process.exit(0);
}

fs.mkdirSync(dir, { recursive: true });
const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
fs.writeFileSync(privat, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
const pubB64 = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
fs.writeFileSync(publik, pubB64 + '\n', 'utf8');

console.log('Kunci privat : ' + privat);
console.log('Kunci publik : ' + pubB64);
console.log('');
console.log('Tempel kunci publik itu ke lib/pro-license.js → PUBLIC_KEY_B64.');
console.log('Cadangkan berkas privat.pem: tanpa itu kode baru tidak bisa dibuat.');
