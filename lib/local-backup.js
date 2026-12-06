'use strict';

/*
 * local-backup.js — cadangan harian versi DESKTOP.
 *
 * Isi satu cadangan:  <backup>/<YYYY-MM-DD>/
 *                       bosp.db            (salinan konsisten lewat VACUUM INTO)
 *                       manifest.json      (daftar berkas + ukuran + jumlah tabel)
 *                       data/              (kwitansi, sppd, pegawai, berkas JSON runtime)
 *
 * Aturan:
 *   - Satu cadangan per hari; kalau folder hari ini sudah ada dan tidak dipaksa,
 *     proses dilewati.
 *   - Hanya 7 cadangan terbaru yang disimpan.
 *   - Berkas sesi (sessions.json / revoked-sessions.json) TIDAK dicadangkan:
 *     memulihkannya bisa menghidupkan kembali token login lama.
 *   - Tidak ada jaringan. Semua operasi berkas lokal.
 */

const fs = require('fs');
const path = require('path');
const appPaths = require('./app-paths');

const MAX_BACKUPS = Number(process.env.BOSP_BACKUP_KEEP || 7) || 7;
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // cek tiap 6 jam; cadangan tetap 1x/hari
// bosp.db sudah disalin sebagai VACUUM INTO di akar folder cadangan (konsisten);
// salinan mentah file yang sedang terbuka tidak boleh ikut.
const SKIP_FILES = new Set(['sessions.json', 'revoked-sessions.json', 'bosp.db']);
const SKIP_SUFFIX = ['-wal', '-shm', '.tmp'];

let timer = null;

function todayKey(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function stamp(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return todayKey(date) + 'T' + pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());
}

function backupRoot(options = {}) {
  return options.backupDir || process.env.BOSP_BACKUP_DIR || appPaths.BACKUP_DIR;
}

function dataRoot(options = {}) {
  return options.dataDir || process.env.BOSP_DATA_DIR || appPaths.DATA_DIR;
}

function listBackups(options = {}) {
  const root = backupRoot(options);
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /^\d{4}-\d{2}-\d{2}/.test(entry.name))
    .map(entry => {
      const full = path.join(root, entry.name);
      const dbFile = path.join(full, 'bosp.db');
      const stat = fs.existsSync(dbFile) ? fs.statSync(dbFile) : null;
      return {
        name: entry.name,
        dir: full,
        db: fs.existsSync(dbFile) ? dbFile : null,
        sizeBytes: stat ? stat.size : 0,
        createdAt: stat ? stat.mtime.toISOString() : null
      };
    })
    .sort((a, b) => b.name.localeCompare(a.name));
}

/* `root` adalah folder "data" di dalam cadangan. Dulu jalur yang dicatat dihitung
 * terhadap targetDir yang sedang diproses, sehingga berkas di subfolder tercatat
 * sebagai "contoh.txt" — bukan "kwitansi/contoh.txt". Akibatnya manifest tidak bisa
 * dipakai untuk memeriksa kelengkapan cadangan. Sekarang semua jalur relatif
 * terhadap root yang sama. */
function copyDataFiles(sourceDir, targetDir, collected, root) {
  if (!fs.existsSync(sourceDir)) return;
  const akar = root || targetDir;
  fs.mkdirSync(targetDir, { recursive: true });
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    if (SKIP_FILES.has(entry.name)) continue;
    if (SKIP_SUFFIX.some(suffix => entry.name.endsWith(suffix))) continue;
    const from = path.join(sourceDir, entry.name);
    const to = path.join(targetDir, entry.name);
    if (entry.isDirectory()) {
      copyDataFiles(from, to, collected, akar);
      continue;
    }
    fs.copyFileSync(from, to);
    collected.push(path.relative(akar, to).split(path.sep).join('/'));
  }
}

function prune(options = {}) {
  const keep = options.keep || MAX_BACKUPS;
  const backups = listBackups(options);
  const removed = [];
  for (const item of backups.slice(keep)) {
    try {
      fs.rmSync(item.dir, { recursive: true, force: true });
      removed.push(item.name);
    } catch (error) {
      console.error('[local-backup] gagal menghapus cadangan lama ' + item.name + ': ' + error.message);
    }
  }
  return removed;
}

async function runBackup(options = {}) {
  const root = backupRoot(options);
  const sourceData = dataRoot(options);
  const key = options.name || todayKey(options.date || new Date());
  const targetDir = path.join(root, key);
  const targetDb = path.join(targetDir, 'bosp.db');

  if (fs.existsSync(targetDb) && !options.force) {
    return { created: false, skipped: true, reason: 'BACKUP_HARI_INI_SUDAH_ADA', dir: targetDir, backups: listBackups(options).length };
  }
  if (!options.dryRun) fs.mkdirSync(targetDir, { recursive: true });

  let db = null;
  try {
    db = require('./db-local');
  } catch (error) {
    return { created: false, ok: false, error: 'DB_TIDAK_TERBUKA: ' + error.message };
  }

  let dbInfo = { tables: {}, totalRows: 0 };
  try {
    dbInfo = db.tableSummary ? db.tableSummary() : dbInfo;
  } catch (_) { /* ringkasan tidak wajib */ }

  if (options.dryRun) {
    return { created: false, dryRun: true, dir: targetDir, dbInfo, backups: listBackups(options).length };
  }

  try {
    db.backupTo(targetDb);
  } catch (error) {
    return { created: false, ok: false, error: 'BACKUP_DB_GAGAL: ' + error.message, dir: targetDir };
  }

  const files = [];
  copyDataFiles(sourceData, path.join(targetDir, 'data'), files);

  const manifest = {
    createdAt: new Date().toISOString(),
    app: 'bosp-pdf-mapper-desktop',
    mode: 'desktop-offline',
    source: { dataDir: sourceData, db: path.join(sourceData, 'bosp.db') },
    dbBytes: fs.existsSync(targetDb) ? fs.statSync(targetDb).size : 0,
    dataFiles: files,
    dbTables: dbInfo.tables || {},
    totalRows: dbInfo.totalRows || 0
  };
  fs.writeFileSync(path.join(targetDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  const removed = prune(options);

  /* Cadangan dibaca ulang SEKARANG, bukan nanti saat dibutuhkan. Berkas yang rusak
   * (disk penuh, listrik mati di tengah VACUUM INTO) sama saja dengan tidak punya
   * cadangan, jadi kegagalannya harus terlihat di hari yang sama — bukan berbulan
   * kemudian ketika seseorang benar-benar memulihkan data. */
  let pemeriksaan = null;
  try {
    pemeriksaan = require('./cek-backup').periksaCadangan(targetDir);
  } catch (error) {
    /* Pemeriksaan yang tidak bisa berjalan bukan bukti cadangan rusak; jangan
     * menggagalkan pencadangan hanya karena alat periksanya bermasalah. */
    console.error('[local-backup] pemeriksaan cadangan tidak bisa dijalankan: ' + error.message);
  }
  if (pemeriksaan && pemeriksaan.ok === false) {
    const alasan = pemeriksaan.temuan.join('; ');
    console.error('[local-backup] cadangan baru TIDAK lolos pemeriksaan: ' + alasan);
    return {
      created: true,
      ok: false,
      error: 'CADANGAN_RUSAK: ' + alasan,
      dir: targetDir,
      dbBytes: manifest.dbBytes,
      dataFiles: files.length,
      totalRows: manifest.totalRows,
      pruned: removed,
      backups: listBackups(options).length
    };
  }

  return {
    created: true,
    ok: true,
    dir: targetDir,
    dbBytes: manifest.dbBytes,
    dataFiles: files.length,
    totalRows: manifest.totalRows,
    pruned: removed,
    backups: listBackups(options).length,
    cekCadangan: pemeriksaan ? 'LULUS' : 'DILEWATI'
  };
}

function findBackup(name, options = {}) {
  const wanted = String(name || '').trim();
  if (!wanted) return null;
  return listBackups(options).find(item => item.name === wanted || item.name.startsWith(wanted)) || null;
}

/* Pulihkan cadangan ke folder data aktif.
 * WAJIB dipanggil saat aplikasi mati (tidak ada koneksi SQLite terbuka).
 * Keadaan sekarang dicadangkan lebih dulu ke <backup>/sebelum-restore-<waktu>/. */
function restoreBackup(options = {}) {
  const target = findBackup(options.name || options.from, options);
  if (!target || !target.db) {
    const error = new Error('BACKUP_TIDAK_DITEMUKAN');
    error.code = 'BACKUP_TIDAK_DITEMUKAN';
    throw error;
  }
  const destination = dataRoot(options);
  fs.mkdirSync(destination, { recursive: true });
  const currentDb = path.join(destination, 'bosp.db');
  const safetyDir = options.safetyDir || path.join(backupRoot(options), 'sebelum-restore-' + stamp());
  if (fs.existsSync(currentDb) && options.safety !== false) {
    fs.mkdirSync(safetyDir, { recursive: true });
    fs.copyFileSync(currentDb, path.join(safetyDir, 'bosp.db'));
  }
  fs.copyFileSync(target.db, currentDb);
  for (const suffix of ['-wal', '-shm']) {
    const sideCar = currentDb + suffix;
    if (fs.existsSync(sideCar)) fs.unlinkSync(sideCar);
  }
  const dataDir = path.join(target.dir, 'data');
  if (fs.existsSync(dataDir)) {
    fs.cpSync(dataDir, destination, { recursive: true, force: true });
  }
  return { restored: true, from: target.dir, to: currentDb, safetyDir: fs.existsSync(safetyDir) ? safetyDir : null };
}

/* Dipanggil saat startup + setiap 6 jam. Tidak pernah menggagalkan server. */
function startScheduler(options = {}) {
  const disabled = String(process.env.BOSP_BACKUP_DISABLED || '').toLowerCase() === 'true';
  if (disabled) {
    console.log('[local-backup] cadangan otomatis dimatikan (BOSP_BACKUP_DISABLED=true)');
    return null;
  }
  const run = () => {
    runBackup(options)
      .then(result => {
        if (result.created) {
          console.log('[local-backup] cadangan dibuat: ' + result.dir + ' (' + result.totalRows + ' baris, ' + result.dataFiles + ' berkas data)');
          if (result.pruned && result.pruned.length) console.log('[local-backup] cadangan lama dihapus: ' + result.pruned.join(', '));
        } else if (result.skipped) {
          console.log('[local-backup] cadangan hari ini sudah ada, dilewati: ' + result.dir);
        } else if (result.error) {
          console.error('[local-backup] ' + result.error);
        }
      })
      .catch(error => console.error('[local-backup] ' + error.message));
  };
  run();
  timer = setInterval(run, options.intervalMs || CHECK_INTERVAL_MS);
  if (timer.unref) timer.unref();
  return timer;
}

function stopScheduler() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = { runBackup, listBackups, findBackup, restoreBackup, prune, startScheduler, stopScheduler, todayKey, MAX_BACKUPS };
