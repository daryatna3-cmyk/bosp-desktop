'use strict';

/*
 * test-desktop-paths.js — uji otomatis Tahap 3 (jalur APPDATA + backup).
 *
 * Yang diuji:
 *   1. Resolusi jalur: data/template/backup berada di bawah BOSP_APPDATA.
 *   2. Basis data terbuka di folder APPDATA, bukan di folder project.
 *   3. Migrasi data lama (bosp.db + subfolder) dan berkas sesi TIDAK ikut.
 *   4. Backup harian: isi bosp.db konsisten, manifest benar, tidak dobel per hari.
 *   5. Rotasi: hanya 7 cadangan terbaru yang disimpan.
 *   6. Restore lewat skrip: bosp.db kembali seperti isi cadangan.
 *
 * Jalankan: node scripts/test-desktop-paths.js
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const TMP_ROOT = path.join(ROOT, 'data', `.tmp-appdata-${process.pid}`);

process.env.BOSP_APPDATA = TMP_ROOT;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
process.env.BOSP_BACKUP_KEEP = '7';

let passed = 0;
const failures = [];
function check(name, condition, detail) {
  if (condition) { passed += 1; console.log('  PASS  ' + name); }
  else { failures.push(name + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + name + (detail ? ' :: ' + detail : '')); }
}
function equal(name, actual, expected) {
  check(name, actual === expected, 'dapat ' + JSON.stringify(actual) + ', harus ' + JSON.stringify(expected));
}

function rmrf(target) {
  try { if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true }); } catch (_) {}
}

async function main() {
  rmrf(TMP_ROOT);
  fs.mkdirSync(TMP_ROOT, { recursive: true });

  const appPaths = require('../lib/app-paths');
  const backup = require('../lib/local-backup');

  console.log('\n[1] Resolusi jalur');
  equal('dataDir di bawah BOSP_APPDATA', appPaths.DATA_DIR, path.join(TMP_ROOT, 'data'));
  equal('templateDir di bawah BOSP_APPDATA', appPaths.TEMPLATE_DIR, path.join(TMP_ROOT, 'template'));
  equal('backupDir di bawah BOSP_APPDATA', appPaths.BACKUP_DIR, path.join(TMP_ROOT, 'backup'));
  check('dataDir BUKAN folder project', path.resolve(appPaths.DATA_DIR) !== path.resolve(ROOT, 'data'), appPaths.DATA_DIR);

  const layout = appPaths.ensureLayout();
  check('folder data dibuat', fs.existsSync(layout.dataDir));
  check('folder template dibuat', fs.existsSync(layout.templateDir));
  check('folder backup dibuat', fs.existsSync(layout.backupDir));

  const env = appPaths.applyEnvDefaults();
  equal('env BOSP_DATA_DIR terisi', process.env.BOSP_DATA_DIR, appPaths.DATA_DIR);
  equal('env BOSP_TEMPLATE_DIR terisi', process.env.BOSP_TEMPLATE_DIR, appPaths.TEMPLATE_DIR);
  check('info() lengkap', Boolean(env && env.seedTemplateDir));

  console.log('\n[2] Basis data & penulisan berkas');
  const repoDb = path.join(ROOT, 'data', 'bosp.db');
  const repoDbBefore = fs.existsSync(repoDb) ? fs.statSync(repoDb).mtimeMs : null;

  const db = require('../lib/db-local');
  const localDb = path.join(appPaths.DATA_DIR, 'bosp.db');
  check('bosp.db dibuat di folder APPDATA', fs.existsSync(localDb), localDb);
  equal('adapter memakai path APPDATA', db.DB_PATH, localDb);

  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-path', nama: 'Kabupaten Uji Path' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-path', kabupaten_id: 'kab-path', nama: 'Kec. Path', nama_normalized: 'path' } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 's-uji', npsn: '88880001', nama_sekolah: 'SD PATH UJI', nama_normalized: 'sd path uji', kecamatan_id: 'kec-path', active: 1 } });
  const counted = (await db.request('schools', { limit: '10' })).length;
  check('tulis-baca basis data lokal berjalan', counted >= 1);

  const repoDbAfter = fs.existsSync(repoDb) ? fs.statSync(repoDb).mtimeMs : null;
  equal('bosp.db di folder project TIDAK tersentuh', repoDbAfter, repoDbBefore);

  fs.writeFileSync(path.join(appPaths.DATA_DIR, 'sessions.json'), '{"sessions":[]}', 'utf8');
  fs.mkdirSync(path.join(appPaths.DATA_DIR, 'kwitansi'), { recursive: true });
  fs.writeFileSync(path.join(appPaths.DATA_DIR, 'kwitansi', 'contoh.json'), '{"a":1}', 'utf8');

  console.log('\n[3] Migrasi data lama');
  const legacyDir = path.join(TMP_ROOT, 'legacy-project-data');
  fs.mkdirSync(path.join(legacyDir, 'kwitansi'), { recursive: true });
  fs.writeFileSync(path.join(legacyDir, 'bosp.db'), 'DB-LAMA', 'utf8');
  fs.writeFileSync(path.join(legacyDir, 'sessions.json'), 'JANGAN-DISALIN', 'utf8');
  fs.writeFileSync(path.join(legacyDir, 'kwitansi', 'lama.json'), '{"lama":1}', 'utf8');
  const migrationTarget = path.join(TMP_ROOT, 'migrated-data');
  const migration = appPaths.migrateLegacyData({ dataDir: migrationTarget, legacyDir });
  check('migrasi melaporkan berhasil', migration.migrated === true, JSON.stringify(migration));
  check('bosp.db lama ikut pindah', fs.existsSync(path.join(migrationTarget, 'bosp.db')));
  check('subfolder kwitansi ikut pindah', fs.existsSync(path.join(migrationTarget, 'kwitansi', 'lama.json')));
  check('sessions.json TIDAK ikut pindah', !fs.existsSync(path.join(migrationTarget, 'sessions.json')));
  const second = appPaths.migrateLegacyData({ dataDir: migrationTarget, legacyDir });
  check('migrasi tidak menimpa data yang sudah ada', second.migrated === false);

  console.log('\n[4] Cadangan harian');
  const result = await backup.runBackup({ force: true, name: '2099-01-01' });
  check('cadangan dibuat', result.created === true, JSON.stringify(result));
  check('cadangan punya bosp.db', Boolean(result.dir) && fs.existsSync(path.join(result.dir, 'bosp.db')));
  check('cadangan punya manifest.json', fs.existsSync(path.join(result.dir, 'manifest.json')));
  check('berkas data ikut dicadangkan', fs.existsSync(path.join(result.dir, 'data', 'kwitansi', 'contoh.json')));
  check('salinan mentah bosp.db tidak ikut ke data/', !fs.existsSync(path.join(result.dir, 'data', 'bosp.db')));
  check('sessions.json TIDAK dicadangkan', !fs.existsSync(path.join(result.dir, 'data', 'sessions.json')));

  const snapshot = new DatabaseSync(path.join(result.dir, 'bosp.db'));
  const snapshotRows = snapshot.prepare('select count(*) n from schools').get().n;
  const liveRows = db.tableSummary().tables.schools;
  snapshot.close();
  equal('isi cadangan sama dengan basis data aktif', snapshotRows, liveRows);

  const manifest = JSON.parse(fs.readFileSync(path.join(result.dir, 'manifest.json'), 'utf8'));
  check('manifest mencatat tabel', Boolean(manifest.dbTables && manifest.dbTables.schools === snapshotRows));

  const skipped = await backup.runBackup({ name: '2099-01-01' });
  check('cadangan hari yang sama tidak dobel', skipped.created === false && skipped.skipped === true);

  console.log('\n[5] Rotasi 7 cadangan');
  for (let day = 1; day <= 9; day += 1) {
    const name = '2000-01-' + String(day).padStart(2, '0');
    const dir = path.join(appPaths.BACKUP_DIR, name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'bosp.db'), 'x', 'utf8');
  }
  const removed = backup.prune({ keep: 7 });
  const remaining = backup.listBackups().map(item => item.name);
  equal('jumlah cadangan setelah rotasi', remaining.length, 7);
  check('cadangan tertua dihapus', removed.includes('2000-01-01'), removed.join(','));
  check('cadangan baru dipertahankan', remaining.includes('2099-01-01'));
  check('cadangan 2000-01-09 masih ada', remaining.includes('2000-01-09'));

  console.log('\n[6] Restore lewat skrip');
  db.close();
  const marker = path.join(appPaths.DATA_DIR, 'kwitansi', 'setelah-backup.json');
  fs.writeFileSync(marker, '{"baru":1}', 'utf8');
  const restoredInfo = backup.restoreBackup({ name: '2099-01-01' });
  check('restore melaporkan sukses', restoredInfo.restored === true && /bosp.db$/.test(restoredInfo.to), JSON.stringify(restoredInfo));
  check('berkas data dari cadangan kembali ada', fs.existsSync(path.join(appPaths.DATA_DIR, 'kwitansi', 'contoh.json')));
  check('berkas baru TIDAK dihapus saat restore', fs.existsSync(marker));
  const restored = new DatabaseSync(localDb);
  const restoredRows = restored.prepare('select count(*) n from schools').get().n;
  restored.close();
  equal('isi basis data setelah restore', restoredRows, snapshotRows);
  check('cadangan pengaman sebelum restore dibuat', Boolean(restoredInfo.safetyDir) && fs.existsSync(restoredInfo.safetyDir));
  console.log('\n==================================================');
  console.log('LULUS: ' + passed + ' pemeriksaan');
  if (failures.length) {
    console.log('GAGAL: ' + failures.length + ' pemeriksaan');
    for (const item of failures) console.log('  - ' + item);
  }
  console.log('==================================================');

  rmrf(TMP_ROOT);
  process.exit(failures.length ? 1 : 0);
}

main().catch(error => {
  console.error('[test-desktop-paths] gagal total:', error);
  rmrf(TMP_ROOT);
  process.exit(1);
});
