'use strict';

/*
 * backup-now.js — buat cadangan SEKARANG (di luar jadwal harian).
 *
 * Pemakaian:  node scripts/backup-now.js
 *             node scripts/backup-now.js --keep 14
 *
 * Cadangan ditulis ke %APPDATA%\BOSP\backup\<YYYY-MM-DD-HHmmss>\.
 * Aman dijalankan saat aplikasi hidup (SQLite VACUUM INTO membuat salinan konsisten).
 */

const fs = require('fs');
const path = require('path');
const appPaths = require('../lib/app-paths');
const backup = require('../lib/local-backup');

function arg(name, fallback = '') {
  const index = process.argv.indexOf('--' + name);
  if (index < 0) return fallback;
  const value = process.argv[index + 1];
  return value && !value.startsWith('--') ? value : fallback;
}

(async () => {
  const keep = Number(arg('keep', backup.MAX_BACKUPS)) || backup.MAX_BACKUPS;
  const dbFile = path.join(appPaths.DATA_DIR, 'bosp.db');
  if (!fs.existsSync(dbFile)) {
    console.error('Basis data belum ada: ' + dbFile);
    process.exitCode = 1;
    return;
  }
  const name = backup.todayKey() + 'T' + new Date().toTimeString().slice(0, 8).replace(/:/g, '');
  const result = await backup.runBackup({ force: true, keep, name });
  if (!result.ok) {
    console.error('Cadangan GAGAL: ' + (result.error || result.reason));
    process.exitCode = 1;
    return;
  }
  console.log('Cadangan dibuat: ' + result.dir);
  console.log('  ukuran bosp.db : ' + (result.dbBytes / 1024 / 1024).toFixed(2) + ' MB');
  console.log('  berkas data    : ' + result.dataFiles);
  console.log('  total baris    : ' + result.totalRows);
  if (result.pruned && result.pruned.length) console.log('  cadangan lama dihapus: ' + result.pruned.join(', '));
  console.log('  jumlah cadangan tersimpan: ' + result.backups + ' (batas ' + keep + ')');
  try { require('../lib/db-local').close(); } catch (_) {}
})();
