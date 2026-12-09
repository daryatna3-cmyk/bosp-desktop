'use strict';

/*
 * paket-kunci.js — mengelola pasangan kunci untuk paket serah-terima.
 *
 *   node scripts/paket-kunci.js buat <folder-keluar>
 *   node scripts/paket-kunci.js cek <berkas-kunci-privat>
 *
 * Passphrase diambil dari variabel lingkungan BOSP_PASSFRASE supaya tidak
 * tertinggal di riwayat perintah. Kalau tidak ada, skrip menanyakannya.
 *
 * Hasil "buat":
 *   kunci-publik.pem       → ikut dipasang di aplikasi SEKOLAH (hanya mengunci)
 *   kunci-privat.bospkunci → hanya untuk aplikasi ADMIN (membuka)
 *
 * Berkas privat dibungkus passphrase (scrypt + AES-256-GCM). Kalau berkas ini
 * hilang, semua paket yang pernah dibuat tidak bisa dibuka lagi — simpan
 * salinan luring di tempat aman.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const readline = require('readline');
const paketAman = require('../lib/paket-aman');

function sidik(pem) {
  return crypto.createHash('sha256').update(pem).digest('hex').slice(0, 32);
}

function tanyaPassphrase(pertanyaan) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(pertanyaan, (jawab) => {
      rl.close();
      resolve(jawab);
    });
  });
}

async function ambilPassphrase() {
  const dariEnv = process.env.BOSP_PASSFRASE;
  if (dariEnv && dariEnv.length >= 8) return dariEnv;
  const jawab = await tanyaPassphrase('Passphrase kunci (minimal 8 karakter): ');
  if (!jawab || jawab.length < 8) throw new Error('Passphrase minimal 8 karakter.');
  return jawab;
}

async function buat(folder) {
  const keluar = path.resolve(folder || '.');
  fs.mkdirSync(keluar, { recursive: true });
  const passphrase = await ambilPassphrase();

  console.log('Membuat pasangan kunci RSA-3072…');
  const { publik, privat } = paketAman.buatPasanganKunci(3072);
  const terbungkus = paketAman.lindungiKunciPrivat(privat, passphrase);

  const berkasPublik = path.join(keluar, 'kunci-publik.pem');
  const berkasPrivat = path.join(keluar, 'kunci-privat.bospkunci');
  fs.writeFileSync(berkasPublik, publik, { mode: 0o644 });
  fs.writeFileSync(berkasPrivat, JSON.stringify(terbungkus, null, 2), { mode: 0o600 });

  console.log('Selesai.');
  console.log('  publik  : ' + berkasPublik);
  console.log('  privat  : ' + berkasPrivat + '  (dibungkus passphrase)');
  console.log('  sidik   : ' + sidik(publik));
  console.log('');
  console.log('Langkah berikutnya:');
  console.log('  1. kunci-publik.pem  → dipasang di aplikasi sekolah');
  console.log('  2. kunci-privat…     → hanya di komputer admin, plus salinan luring');
  console.log('  3. sidik di atas dipakai untuk memastikan kedua sisi memakai kunci yang sama');
}

function cek(berkas) {
  const isi = JSON.parse(fs.readFileSync(path.resolve(berkas), 'utf8'));
  const passphrase = process.env.BOSP_PASSFRASE;
  if (!passphrase) {
    console.error('Setel BOSP_PASSFRASE lebih dulu untuk memeriksa berkas ini.');
    process.exit(2);
  }
  const pem = paketAman.bukaKunciPrivat(isi, passphrase);
  const kunci = crypto.createPublicKey(pem);
  const publikPem = kunci.export({ type: 'spki', format: 'pem' });
  console.log('Berkas kunci terbuka. Sidik pasangan: ' + sidik(publikPem));
}

async function utama() {
  const aksi = process.argv[2];
  if (aksi === 'buat') return buat(process.argv[3]);
  if (aksi === 'cek') return cek(process.argv[3]);
  console.log('Pemakaian:');
  console.log('  node scripts/paket-kunci.js buat <folder-keluar>');
  console.log('  BOSP_PASSFRASE=... node scripts/paket-kunci.js cek <berkas-kunci-privat>');
  process.exitCode = 1;
}

utama().catch((e) => {
  console.error('GAGAL: ' + e.message);
  process.exitCode = 1;
});
