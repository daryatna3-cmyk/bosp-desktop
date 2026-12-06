'use strict';

/*
 * test-data-awal-installer.js — memastikan installer membawa data awal.
 *
 * Latar belakang (bug 2026-11-28): laptop yang baru memasang aplikasi mendapat
 * DB kosong. Master sekolah tidak ada, sehingga Folder Riwayat Data menampilkan
 * SCHOOL_NOT_FOUND dan Data RKAS 0 baris. Penyebabnya dua: build.files memuat
 * "!data/**" dan tidak ada berkas seed yang disalin ke %APPDATA%\BOSP\data.
 *
 * Uji ini memeriksa dua hal yang tidak boleh berubah:
 *   1. WIRING — seed/bosp.db ikut dipaket, dan ensureLayout() memanggil seed.
 *   2. FUNGSI — DB kosong terisi dari seed; DB yang sudah ada TIDAK ditimpa;
 *      lingkungan uji (BOSP_APPDATA terisi) tidak ikut menyalin.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const SEED = path.join(ROOT, 'seed', 'bosp.db');

let lulus = 0, gagal = 0, dilewati = 0;
function cek(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log('LULUS  ' + nama); }
  else { gagal++; console.log('GAGAL  ' + nama + (catatan ? '  → ' + catatan : '')); }
}

/* `seed/bosp.db` berisi DATA NYATA (1.058 sekolah, 68 pengguna) dan sengaja tidak ikut
 * repo. Di klon baru/GitHub Actions berkas itu tidak ada, jadi bagian FUNGSI di bawah
 * tidak bisa dijalankan — itu bukan kegagalan kode. Bagian WIRING (yang menjaga
 * package.json + app-paths + server.js) tetap berjalan tanpa bahan privat. */
const ADA_SEED = fs.existsSync(SEED);
function butuhSeed(nama, fn) {
  if (ADA_SEED) { uji(nama, fn); return; }
  dilewati++;
  console.log('DILEWATI  ' + nama);
}
function lewatiWiring(nama) {
  dilewati++;
  console.log('DILEWATI  ' + nama);
  console.log('          seed/bosp.db — basis data data awal installer (data sekolah nyata) sengaja tidak ikut repo.');
}

/* ---------- WIRING ---------- */

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const berkas = (pkg.build && pkg.build.files) || [];

/* Nomor versi dulu dipatok ke '1.0.14' sehingga uji ini merah di SEMUA rilis
 * sesudahnya. Yang sebenarnya dijaga: package.json dan package-lock.json harus
 * menyebut versi yang SAMA dan berbentuk semver. Dibetulkan 2026-12-06. */
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
cek('WIRING package dan lockfile versinya sama',
  /^\d+\.\d+\.\d+$/.test(String(pkg.version || '')) && pkg.version === String(lock.version || ''),
  'versi package/lockfile tidak sinkron (package ' + pkg.version + ', lockfile ' + lock.version + ')');
cek('WIRING seed/**/* ikut dipaket installer',
  berkas.includes('seed/**/*'),
  'build.files tidak memuat seed/**/*: ' + JSON.stringify(berkas));
cek('WIRING data/** tetap tidak dipaket (data pengguna, bukan aset)',
  berkas.includes('!data/**'),
  'pengecualian !data/** hilang');
if (ADA_SEED) {
  cek('WIRING berkas seed benar-benar ada', true);
} else {
  lewatiWiring('WIRING berkas seed benar-benar ada');
}

const sumberPaths = fs.readFileSync(path.join(ROOT, 'lib', 'app-paths.js'), 'utf8');
cek('WIRING ensureLayout memanggil seedDataDir',
  /seedDataDir\(\s*\{/.test(sumberPaths),
  'ensureLayout tidak memanggil seedDataDir');
cek('WIRING seed membedakan BOSP_DATA_DIR eksplisit dan default internal',
  /defaultedBospDataDirValue/.test(sumberPaths) && /appDataEksplisit/.test(sumberPaths) && /dataDirEksplisit/.test(sumberPaths),
  'deteksi lingkungan uji tidak membedakan nilai eksplisit dari default');

const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
cek('WIRING server.js mencatat hasil penyemaian ke log',
  /data awal disalin dari installer/.test(serverSrc) && /penyemaian data awal gagal/.test(serverSrc),
  'hasil penyemaian tidak dilaporkan — kegagalan akan tidak terlihat');

/* ---------- FUNGSI ---------- */

const paths = require('../lib/app-paths');

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-seed-'));
}

function jumlahSekolah(berkasDb) {
  const db = new DatabaseSync(berkasDb, { readOnly: true });
  try { return db.prepare('select count(*) c from schools').get().c; } finally { db.close(); }
}

function ujiSeedPortabel(berkasDb) {
  const db = new DatabaseSync(berkasDb, { readOnly: true });
  try {
    const tabel = Object.fromEntries(['audit_log', 'ikatan_perangkat', 'kredensial_lokal'].map(nama => [
      nama, db.prepare('select count(*) c from "' + nama + '"').get().c
    ]));
    return tabel;
  } finally { db.close(); }
}

if (ADA_SEED) {
  const seedPortabel = ujiSeedPortabel(SEED);
  cek('SEED portabel tidak membawa log audit/perangkat/kredensial tersimpan',
    seedPortabel.audit_log === 0 && seedPortabel.ikatan_perangkat === 0 && seedPortabel.kredensial_lokal === 0,
    JSON.stringify(seedPortabel));
} else {
  lewatiWiring('SEED portabel tidak membawa log audit/perangkat/kredensial tersimpan');
}

function uji(nama, fn) {
  try { fn(); cek(nama, true); }
  catch (error) { cek(nama, false, error.message); }
}


butuhSeed('FUNGSI DB kosong terisi dari seed', () => {
  const dir = tmp();
  const hasil = paths.seedDataDir({ dataDir: dir, seedDb: SEED, paksa: true });
  assert.strictEqual(hasil.seeded, true, 'seedDataDir tidak melaporkan seeded');
  const db = path.join(dir, 'bosp.db');
  assert.ok(fs.existsSync(db), 'bosp.db tidak dibuat');
  const sekolah = jumlahSekolah(db);
  assert.ok(sekolah > 1000, 'jumlah sekolah hanya ' + sekolah);
  fs.rmSync(dir, { recursive: true, force: true });
});

butuhSeed('FUNGSI DB yang sudah ada TIDAK ditimpa', () => {
  const dir = tmp();
  const db = path.join(dir, 'bosp.db');
  fs.writeFileSync(db, 'database-pengguna', 'utf8');
  const hasil = paths.seedDataDir({ dataDir: dir, seedDb: SEED, paksa: true });
  assert.strictEqual(hasil.seeded, false, 'seed menimpa DB yang sudah ada');
  assert.strictEqual(hasil.skipped, 'DB_SUDAH_ADA');
  assert.strictEqual(fs.readFileSync(db, 'utf8'), 'database-pengguna', 'isi DB pengguna berubah');
  fs.rmSync(dir, { recursive: true, force: true });
});

butuhSeed('FUNGSI instalasi bersih tetap menyalin seed setelah applyEnvDefaults', () => {
  const dir = tmp();
  const simpan = {
    appData: process.env.BOSP_APPDATA,
    dataDir: process.env.BOSP_DATA_DIR,
    templateDir: process.env.BOSP_TEMPLATE_DIR,
    backupDir: process.env.BOSP_BACKUP_DIR,
    seedTemplateDir: process.env.BOSP_SEED_TEMPLATE_DIR
  };
  const envKeys = { appData: 'BOSP_APPDATA', dataDir: 'BOSP_DATA_DIR', templateDir: 'BOSP_TEMPLATE_DIR', backupDir: 'BOSP_BACKUP_DIR', seedTemplateDir: 'BOSP_SEED_TEMPLATE_DIR' };
  for (const env of Object.values(envKeys)) delete process.env[env];
  try {
    paths.applyEnvDefaults();
    const hasil = paths.ensureLayout({ dataDir: path.join(dir, 'data'), templateDir: path.join(dir, 'template'), backupDir: path.join(dir, 'backup'), legacyDir: path.join(dir, 'tidak-ada-legacy') });
    assert.strictEqual(hasil.seeding.seeded, true, 'default BOSP_DATA_DIR menyebabkan seed dilewati');
    assert.ok(jumlahSekolah(path.join(dir, 'data', 'bosp.db')) > 1000, 'DB hasil startup tidak berisi master sekolah');
  } finally {
    for (const [key, value] of Object.entries(simpan)) {
      const env = envKeys[key];
      if (value === undefined) delete process.env[env]; else process.env[env] = value;
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

butuhSeed('FUNGSI lingkungan uji eksplisit tetap melewati seed', () => {
  const dir = tmp();
  const simpan = process.env.BOSP_APPDATA;
  const simpanDataDir = process.env.BOSP_DATA_DIR;
  delete process.env.BOSP_DATA_DIR;
  process.env.BOSP_APPDATA = dir;
  try {
    const hasil = paths.seedDataDir({ dataDir: dir, seedDb: SEED });
    assert.strictEqual(hasil.seeded, false, 'seed berjalan di lingkungan uji eksplisit');
    assert.strictEqual(hasil.skipped, 'LINGKUNGAN_UJI');
    assert.ok(!fs.existsSync(path.join(dir, 'bosp.db')), 'DB terbuat di lingkungan uji');
  } finally {
    if (simpan === undefined) delete process.env.BOSP_APPDATA; else process.env.BOSP_APPDATA = simpan;
    if (simpanDataDir === undefined) delete process.env.BOSP_DATA_DIR; else process.env.BOSP_DATA_DIR = simpanDataDir;
    if (process.env.BOSP_DATA_DIR === paths.DATA_DIR && !simpanDataDir) {
      delete process.env.BOSP_DATA_DIR;
      paths.applyEnvDefaults();
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

uji('FUNGSI seed hilang tidak membuat aplikasi gagal', () => {
  const dir = tmp();
  const hasil = paths.seedDataDir({ dataDir: dir, seedDb: path.join(dir, 'tidak-ada.db'), paksa: true });
  assert.strictEqual(hasil.seeded, false);
  assert.strictEqual(hasil.skipped, 'SEED_TIDAK_ADA');
  assert.strictEqual(hasil.error, undefined, 'melempar galat padahal hanya seed hilang');
  fs.rmSync(dir, { recursive: true, force: true });
});

console.log('\n==================================================');
console.log('LULUS: ' + lulus + '  GAGAL: ' + gagal + (dilewati ? '  DILEWATI: ' + dilewati : ''));
console.log('==================================================');
process.exit(gagal ? 1 : 0);
