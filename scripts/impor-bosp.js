'use strict';

/*
 * impor-bosp.js — impor berkas `.bosp` ke aplikasi desktop.
 *
 *   node scripts/impor-bosp.js --from "D:\bosp-export.bosp" --dry-run
 *   node scripts/impor-bosp.js --from "D:\bosp-export.bosp" --replace
 *   node scripts/impor-bosp.js --from "D:\bosp-export.bosp" --force        (gabung/timpa)
 *   node scripts/impor-bosp.js --from "..." --tables schools,users
 *
 * Mode:
 *   --dry-run  hanya menghitung & memeriksa tabrakan, tidak menulis
 *   --replace  hapus isi tabel migrasi lalu isi ulang dengan id dari berkas
 *              (dipakai kalau id lokal berbeda dari produksi)
 *   --force    gabung/timpa walau tabel sudah berisi (tanpa menghapus)
 *
 * Aplikasi sebaiknya ditutup dulu supaya tidak ada dua penulis ke basis data yang sama.
 * Cadangan otomatis dibuat sebelum menulis.
 */

const path = require('path');
const { importBundle } = require('../lib/bosp-import');

function arg(name, fallback = '') {
  const index = process.argv.indexOf('--' + name);
  if (index < 0) return fallback;
  const value = process.argv[index + 1];
  return value && !value.startsWith('--') ? value : fallback;
}

function ada(name) {
  return process.argv.includes('--' + name);
}

(async () => {
  const dari = arg('from');
  if (!dari) {
    console.error('Wajib: --from "<berkas .bosp>"');
    process.exitCode = 1;
    return;
  }
  const berkas = path.resolve(dari);
  const hanya = arg('tables', '').split(',').map(x => x.trim()).filter(Boolean);

  const hasil = await importBundle(berkas, {
    tables: hanya.length ? hanya : undefined,
    dryRun: ada('dry-run'),
    replace: ada('replace'),
    force: ada('force')
  });

  console.log('Berkas   : ' + hasil.file);
  console.log('Dibuat   : ' + hasil.createdAt);
  console.log('Sumber   : ' + ((hasil.source && hasil.source.host) || '-'));
  console.log('Mode     : ' + hasil.mode + (hasil.dryRun ? ' (dry-run, tidak menulis)' : ''));
  console.log('');

  for (const [nama, jumlah] of Object.entries(hasil.tables)) {
    const info = hasil.analisa && hasil.analisa.rincian[nama];
    let catatan = '';
    if (info && (info.bentrok || info.idSama || info.baru)) {
      catatan = '  (id sama ' + info.idSama + ', bentrok ' + info.bentrok + ', baru ' + info.baru + ')';
    }
    console.log('  ' + nama.padEnd(24) + String(jumlah).padStart(6) + ' baris' + catatan);
  }

  if (hasil.analisa) {
    console.log('');
    console.log('Analisa id: sama=' + hasil.analisa.idSama + ', bentrok=' + hasil.analisa.bentrok + ', baru=' + hasil.analisa.baru);
    for (const c of hasil.analisa.contoh) {
      console.log('  contoh bentrok ' + c.tabel + ': ' + JSON.stringify(c));
    }
  }
  if (hasil.saran) console.log('\nSARAN: ' + hasil.saran);

  if (hasil.dryRun) {
    console.log('');
    console.log('Total ' + hasil.totalRows + ' baris. Tidak ada yang ditulis.');
    console.log('Lanjutkan dengan: node scripts/impor-bosp.js --from "' + hasil.file + '"' + (hasil.analisa && hasil.analisa.bentrok ? ' --replace' : ''));
    return;
  }

  console.log('');
  if (hasil.backupDir) console.log('Cadangan : ' + hasil.backupDir);
  if (hasil.keptUsers) console.log('Akun lokal dipertahankan: ' + hasil.keptUsers);
  if (hasil.sessionsCleared) console.log('Sesi login dikosongkan — semua pengguna harus login ulang.');
  if (hasil.failed && hasil.failed.length) {
    console.log('GAGAL: ' + hasil.failed.length + ' baris');
    for (const f of hasil.failed.slice(0, 10)) console.log('  - ' + f.table + ' ' + f.id + ': ' + f.error);
  } else {
    console.log('Impor selesai: ' + hasil.uploaded + ' baris masuk.');
  }
  if (hasil.after) {
    console.log('');
    console.log('Isi basis data sekarang:');
    for (const [nama, jumlah] of Object.entries(hasil.after)) {
      if (!jumlah) continue;
      console.log('  ' + nama.padEnd(24) + String(jumlah).padStart(6));
    }
  }
})().catch(error => {
  console.error('[impor-bosp] ' + error.message);
  process.exitCode = 1;
});
