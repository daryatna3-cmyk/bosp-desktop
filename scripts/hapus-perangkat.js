'use strict';

/*
 * hapus-perangkat.js — bersihkan baris perangkat sekolah yang salah daftar.
 *
 * Kenapa ada: perangkat yang salah daftar (atau sisa uji) hanya bisa DICABUT lewat
 * layar, dan barisnya tetap menumpuk di daftar walau sudah tidak berlaku. Server
 * sengaja menolak menghapus perangkat AKTIF, jadi skrip ini tidak bisa dipakai
 * untuk mematikan perangkat sekolah yang sedang dipakai.
 *
 *   node scripts/hapus-perangkat.js uji-gua            (cari saja, tidak menghapus)
 *   node scripts/hapus-perangkat.js uji-gua --hapus    (cari lalu hapus)
 *
 * Butuh BOSP_KUNCI_ADMIN di .env dan Edge Function yang sudah memuat aksi "hapus":
 *   supabase functions deploy aktivasi-sekolah --no-verify-jwt
 */

const fs = require('fs');
const path = require('path');

function muatEnv() {
  const berkas = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(berkas)) return;
  for (const baris of fs.readFileSync(berkas, 'utf8').split(/\r?\n/)) {
    const cocok = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(baris);
    if (!cocok) continue;
    if (process.env[cocok[1]] === undefined) {
      process.env[cocok[1]] = cocok[2].trim().replace(/^["']|["']$/g, '');
    }
  }
}

async function utama() {
  muatEnv();
  const perangkatAdmin = require('../lib/perangkat-admin');

  const arg = process.argv.slice(2);
  const pola = arg.find(a => !a.startsWith('--')) || '';
  const benarBenar = arg.includes('--hapus');
  if (!pola) {
    console.error('Sebutkan sidik perangkat (potongan juga boleh).');
    console.error('  node scripts/hapus-perangkat.js uji-gua            (cari saja)');
    console.error('  node scripts/hapus-perangkat.js uji-gua --hapus    (hapus)');
    process.exit(1);
  }

  const semua = await perangkatAdmin.daftar({});
  const cocok = semua.filter(p => String(p.sidik || '').toLowerCase().includes(pola.toLowerCase()));
  console.log('Total perangkat terbaca : ' + semua.length);
  console.log('Cocok dengan "' + pola + '" : ' + cocok.length);
  for (const p of cocok) {
    console.log('  ' + p.id + '  ' + p.npsn + '  ' + p.status + '  ' + (p.sidik || '(tanpa sidik)'));
  }
  if (!cocok.length) {
    console.log('\nTidak ada yang perlu dihapus.');
    return;
  }
  if (!benarBenar) {
    console.log('\nBelum dihapus. Tambahkan --hapus untuk benar-benar menghapus.');
    return;
  }

  console.log('');
  for (const p of cocok) {
    try {
      const hasil = await perangkatAdmin.hapus({ id: p.id });
      console.log('  DIHAPUS  ' + p.id + '  ' + (p.sidik || ''));
      if (!hasil.dihapus) console.log('           (server melaporkan 0 baris)');
    } catch (e) {
      console.error('  GAGAL    ' + p.id + '  ' + ((e && e.message) || e));
      if (e && e.belumDideploy) process.exitCode = 2;
    }
  }
}

utama().catch(e => {
  console.error('Tidak bisa dijalankan: ' + ((e && e.message) || e));
  process.exit(1);
});
