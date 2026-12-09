'use strict';

/*
 * musik-drive-pasang.js — memasang pustaka lagu Google Drive di komputer ini.
 *
 * Pemakaian:
 *   node scripts/musik-drive-pasang.js "<kunci-service-account.json>" "<folderId>[,<folderId>]"
 *   node scripts/musik-drive-pasang.js --status
 *   node scripts/musik-drive-pasang.js --lepas
 *
 * Yang disimpan: %APPDATA%\BOSP\data\musik-drive.json
 *   - daftar folder id (bukan rahasia)
 *   - kunci service account dalam bentuk AES-256-GCM (bukan teks asli)
 * Berkas JSON asli TIDAK dihapus oleh skrip ini; hapus sendiri setelah berhasil.
 */

const fs = require('fs');
const musikDrive = require('../lib/musik-drive');

function tampilStatus() {
  const s = musikDrive.status();
  console.log('Berkas konfigurasi : ' + s.file);
  console.log('Terpasang          : ' + (s.terpasang ? 'ya' : 'belum'));
  console.log('Client email       : ' + (s.clientEmail || '-'));
  console.log('Folder Drive       : ' + (s.folderIds && s.folderIds.length ? s.folderIds.join(', ') : '-'));
  console.log('Berkas terdaftar   : ' + s.berkasTersimpan);
  console.log('Pindai terakhir    : ' + (s.dipindaiPada || '-'));
  if (s.galat) console.log('Galat terakhir     : ' + s.galat);
  return s.terpasang ? 0 : 1;
}

async function main() {
  const arg = process.argv.slice(2);
  if (!arg.length || arg[0] === '--status') process.exit(tampilStatus());

  if (arg[0] === '--lepas') {
    musikDrive.lepas();
    console.log('Konfigurasi musik Drive dihapus dari komputer ini.');
    return;
  }

  const kunciPath = arg[0];
  const folderIds = String(arg[1] || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!kunciPath || !fs.existsSync(kunciPath)) {
    console.error('Berkas kunci tidak ditemukan: ' + (kunciPath || '(kosong)'));
    process.exit(2);
  }
  if (!folderIds.length) {
    console.error('Folder ID belum diisi. Contoh: node scripts/musik-drive-pasang.js kunci.json 1AbC...,1DeF...');
    process.exit(2);
  }

  const hasil = musikDrive.pasang({ kunciPath, folderIds });
  console.log('Kunci tersimpan (terenkripsi) di: ' + hasil.file);
  console.log('Service account                : ' + hasil.client_email);
  console.log('Folder Drive                   : ' + hasil.folder_ids.join(', '));

  console.log('\nMemindai folder...');
  const daftar = await musikDrive.daftar({ paksa: true });
  if (daftar.galat) {
    console.error('Gagal memindai: ' + daftar.galat);
    process.exit(3);
  }
  for (const f of daftar.folder) console.log('  ' + f.nama + ' (' + f.id + ')');
  console.log('Total lagu terbaca: ' + daftar.berkas.length);
  const contoh = daftar.berkas.slice(0, 5).map((b) => b.judul);
  if (contoh.length) console.log('Contoh: ' + contoh.join(' | '));
}

main().catch((e) => {
  console.error('GAGAL: ' + e.message);
  process.exit(1);
});
