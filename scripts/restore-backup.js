'use strict';

/*
 * restore-backup.js — daftar & pulihkan cadangan versi DESKTOP.
 *
 * Pemakaian:
 *   node scripts/restore-backup.js                 -> daftar cadangan
 *   node scripts/restore-backup.js --from 2026-11-24T101500
 *   node scripts/restore-backup.js --from <nama> --force
 *
 * Aturan:
 *   - Aplikasi HARUS mati (port 3100 tidak melayani /healthz). Tanpa --force,
 *     skrip menolak jalan kalau aplikasi masih hidup.
 *   - Keadaan sekarang dicadangkan dulu ke <backup>\sebelum-restore-<waktu>\.
 *   - Tidak ada jaringan (kecuali pemeriksaan lokal ke 127.0.0.1).
 */

const http = require('http');
const appPaths = require('../lib/app-paths');
const backup = require('../lib/local-backup');

const PORT = Number(process.env.PORT || 3100);

function arg(name, fallback = '') {
  const index = process.argv.indexOf('--' + name);
  if (index < 0) return fallback;
  const value = process.argv[index + 1];
  return value && !value.startsWith('--') ? value : fallback;
}

function serverAlive(timeoutMs = 1200) {
  return new Promise(resolve => {
    const req = http.get({ host: '127.0.0.1', port: PORT, path: '/healthz', timeout: timeoutMs }, res => {
      res.resume();
      resolve(true);
    });
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.on('error', () => resolve(false));
  });
}

function formatSize(bytes) {
  return (bytes / 1024 / 1024).toFixed(2) + ' MB';
}

async function main() {
  const list = backup.listBackups();
  const from = arg('from');

  if (!from) {
    if (!list.length) {
      console.log('Belum ada cadangan di: ' + appPaths.BACKUP_DIR);
      return;
    }
    console.log('Cadangan tersedia di ' + appPaths.BACKUP_DIR + ':');
    for (const item of list) {
      console.log('  - ' + item.name + '  (' + formatSize(item.sizeBytes) + ', ' + (item.createdAt || '-') + ')');
    }
    console.log('\nPulihkan dengan: node scripts/restore-backup.js --from <nama>');
    return;
  }

  const alive = await serverAlive();
  if (alive && !process.argv.includes('--force')) {
    console.error('Aplikasi masih berjalan di http://localhost:' + PORT + '.');
    console.error('Tutup jendela aplikasi (Ctrl+C) dulu, lalu ulangi. Pakai --force hanya jika yakin.');
    process.exitCode = 1;
    return;
  }

  const result = backup.restoreBackup({ name: from });
  console.log('Dipulihkan dari : ' + result.from);
  console.log('Ke              : ' + result.to);
  if (result.safetyDir) console.log('Keadaan sebelumnya dicadangkan di: ' + result.safetyDir);
  console.log('\nJalankan aplikasi lagi (start.bat).');
}

main().catch(error => {
  if (error.code === 'BACKUP_TIDAK_DITEMUKAN') {
    console.error('Cadangan tidak ditemukan. Jalankan tanpa --from untuk melihat daftar.');
  } else {
    console.error('[restore-backup] ' + error.message);
  }
  process.exitCode = 1;
});
