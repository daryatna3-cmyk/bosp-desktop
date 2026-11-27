'use strict';

/*
 * ekspor-supabase.js — buat berkas `.bosp` dari basis data daring (Tahap 5).
 *
 * DIJALANKAN DI MESIN YANG MEMANG PUNYA AKSES. Kredensial lewat environment:
 *
 *   Windows (PowerShell):
 *     $env:SUPABASE_URL="https://xxxx.supabase.co"     <- Project URL, BUKAN connection string
 *     $env:SUPABASE_SERVICE_ROLE_KEY="<service role key>"
 *     node scripts/ekspor-supabase.js --out "D:\bosp-export.bosp"
 *
 * Atau klik `ekspor.bat` di folder ini (URL & kunci ditanya, kunci disamarkan).
 *
 * Sifat skrip: HANYA MEMBACA (GET). Tidak ada INSERT/UPDATE/DELETE.
 */

// Kalau dijalankan di mesin server yang punya .env, kredensial terbaca otomatis.
// Di folder desktop tidak ada .env, jadi tidak ada yang termuat (aman).
require('dotenv').config();

const fs = require('fs');
const os = require('os');
const path = require('path');
const bospFile = require('../lib/bosp-file');
const { periksaUrl, exportTables } = require('../lib/bosp-export');

function arg(name, fallback = '') {
  const index = process.argv.indexOf('--' + name);
  if (index < 0) return fallback;
  const value = process.argv[index + 1];
  return value && !value.startsWith('--') ? value : fallback;
}

function defaultOut() {
  const stamp = new Date().toISOString().slice(0, 10);
  return path.join(os.homedir(), 'Desktop', 'bosp-export-' + stamp + '.bosp');
}

(async () => {
  const urlMentah = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const kunci = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!urlMentah || !kunci) {
    console.error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi.');
    console.error('Isi lewat environment saat menjalankan perintah (jangan ditulis ke .env folder ini).');
    process.exitCode = 1;
    return;
  }

  const cek = periksaUrl(urlMentah);
  if (!cek.ok) {
    console.error('URL Supabase tidak dipakai: ' + cek.pesan);
    console.error('Nilai yang terbaca: ' + String(urlMentah).replace(/\/\/[^@]*@/, '//***@').slice(0, 90));
    process.exitCode = 1;
    return;
  }

  // Klien Supabase membaca URL saat di-require, jadi URL yang sudah dirapikan dipasang dulu.
  process.env.SUPABASE_URL = cek.url;
  const supabase = require('../lib/supabase');
  if (!supabase.configured()) {
    console.error('Klien Supabase tidak siap setelah URL diisi. Periksa kembali nilainya.');
    process.exitCode = 1;
    return;
  }

  const outPath = path.resolve(arg('out', defaultOut()));
  const hanya = arg('tables', '').split(',').map(x => x.trim()).filter(Boolean);
  const daftar = hanya.length ? bospFile.MIGRATION_TABLES.filter(t => hanya.includes(t)) : bospFile.MIGRATION_TABLES;

  console.log('Sumber : ' + supabase.host());
  console.log('Tujuan : ' + outPath);
  console.log('Tabel  : ' + daftar.join(', '));
  console.log('');

  const hasil = await exportTables({
    client: supabase,
    tables: daftar,
    outPath,
    source: { host: supabase.host(), exportedAt: new Date().toISOString(), tool: 'scripts/ekspor-supabase.js' },
    onTable: (name, jumlah) => console.log('  ' + name.padEnd(24) + jumlah + ' baris')
  });

  const mb = (hasil.bytes / 1024 / 1024).toFixed(2);
  console.log('');
  console.log('Selesai: ' + hasil.path + ' (' + mb + ' MB, ' + hasil.manifest.totalRows + ' baris)');
  console.log('Langkah berikutnya di komputer desktop:');
  console.log('  node scripts/impor-bosp.js --from "' + hasil.path + '" --dry-run');
  if (!fs.existsSync(hasil.path)) process.exitCode = 1;
})().catch(error => {
  console.error('[ekspor-supabase] ' + error.message);
  process.exitCode = 1;
});
