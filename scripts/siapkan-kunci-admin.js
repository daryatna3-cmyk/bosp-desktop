/* Menyiapkan BOSP_KUNCI_ADMIN di .env laptop admin kecamatan.
 *
 * Kunci ini dipakai dua tempat dan harus SAMA PERSIS:
 *   1. file .env di laptop ini  (dibaca lib/perangkat-admin.js + lib/tarik-sekolah.js)
 *   2. Supabase → Edge Functions → Secrets, nama BOSP_KUNCI_ADMIN
 *
 * Kalau sudah ada nilainya, skrip ini TIDAK menimpanya — kunci yang sudah
 * terpasang di Supabase akan langsung tidak cocok kalau diganti diam-diam.
 * Pakai --putar untuk mengganti dengan sengaja (lalu perbarui Supabase juga).
 *
 * Nilai kunci TIDAK pernah dicetak. Jalankan dengan --tampilkan hanya kalau
 * benar-benar perlu menyalinnya secara manual.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FILE_ENV = path.join(__dirname, '..', '.env');
const NAMA = 'BOSP_KUNCI_ADMIN';
const argumen = new Set(process.argv.slice(2));
const putar = argumen.has('--putar');
const tampilkan = argumen.has('--tampilkan');

function bacaEnv() {
  try {
    return fs.readFileSync(FILE_ENV, 'utf8');
  } catch (_) {
    return '';
  }
}

function nilaiSekarang(isi) {
  const baris = isi.split(/\r?\n/);
  for (const b of baris) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(b);
    if (m && m[1] === NAMA) return m[2].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

function buatKunci() {
  /* 32 byte acak → 43 karakter base64url. Cukup panjang, tanpa karakter yang
   * menyulitkan saat ditempel ke dasbor Supabase. */
  return crypto.randomBytes(32).toString('base64url');
}

const isi = bacaEnv();
const ada = nilaiSekarang(isi);

if (ada && !putar) {
  console.log('SUDAH_ADA');
  console.log('BOSP_KUNCI_ADMIN sudah terisi di .env (' + ada.length + ' karakter). Tidak diubah.');
  console.log('Supabase harus memakai nilai yang sama. Untuk mengganti: node scripts/siapkan-kunci-admin.js --putar');
  if (tampilkan) console.log('NILAI:' + ada);
  process.exit(0);
}

const baru = buatKunci();
const tanpaBarisLama = isi
  .split(/\r?\n/)
  .filter(b => !/^\s*BOSP_KUNCI_ADMIN\s*=/.test(b))
  .join('\n')
  .replace(/\n+$/, '');
const hasil = (tanpaBarisLama ? tanpaBarisLama + '\n' : '') + NAMA + '=' + baru + '\n';

fs.writeFileSync(FILE_ENV, hasil, { encoding: 'utf8', mode: 0o600 });

console.log(ada ? 'DIPUTAR' : 'DIBUAT');
console.log('BOSP_KUNCI_ADMIN ditulis ke ' + FILE_ENV + ' (' + baru.length + ' karakter).');
console.log('Pratinjau: ' + baru.slice(0, 4) + '…' + baru.slice(-3) + '  (jangan disebar)');
console.log('Langkah berikut: pasang nilai yang SAMA sebagai secret di Supabase, lalu jalankan ulang aplikasi.');
if (tampilkan) console.log('NILAI:' + baru);
