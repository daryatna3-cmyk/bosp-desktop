'use strict';

/*
 * app-paths.js — satu tempat untuk semua jalur versi DESKTOP.
 *
 * Aturan Tahap 3:
 *   - Kode & aset aplikasi boleh berada di folder instalasi yang READ-ONLY
 *     (Program Files). Tidak ada yang boleh ditulis ke sana.
 *   - Semua tulisan runtime masuk ke %APPDATA%\BOSP\ :
 *         %APPDATA%\BOSP\data\     -> bosp.db, sesi, kwitansi, SPPD, pegawai
 *         %APPDATA%\BOSP\template\ -> current.xlsx kerja + versi unggahan admin
 *         %APPDATA%\BOSP\backup\   -> cadangan harian
 *   - Template asli (master) tetap dibaca dari folder resources (read-only).
 *
 * Override untuk pengujian (JANGAN dipakai di produksi):
 *   BOSP_APPDATA      -> akar folder data (default %APPDATA%\BOSP)
 *   BOSP_DATA_DIR     -> folder data
 *   BOSP_TEMPLATE_DIR -> folder template kerja
 *   BOSP_BACKUP_DIR   -> folder cadangan
 *   BOSP_RESOURCES    -> folder resources (template master & skema)
 *   BOSP_APP_ROOT     -> akar kode aplikasi
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const APP_ROOT = (() => {
  const override = String(process.env.BOSP_APP_ROOT || '').trim();
  return override ? path.resolve(override) : path.resolve(__dirname, '..');
})();

/* Folder resources = tempat berkas read-only (di Electron nanti: process.resourcesPath/app). */
const RESOURCE_ROOT = (() => {
  const override = String(process.env.BOSP_RESOURCES || '').trim();
  return override ? path.resolve(override) : APP_ROOT;
})();

const SEED_TEMPLATE_DIR = path.join(RESOURCE_ROOT, 'template');

const APP_DATA_ROOT = (() => {
  const override = String(process.env.BOSP_APPDATA || '').trim();
  if (override) return path.resolve(override);
  const roaming = String(process.env.APPDATA || '').trim();
  if (roaming) return path.join(roaming, 'BOSP');
  return path.join(os.homedir(), '.bosp');
})();

function resolveDir(envName, fallback) {
  const override = String(process.env[envName] || '').trim();
  return override ? path.resolve(override) : fallback;
}

const DATA_DIR = resolveDir('BOSP_DATA_DIR', path.join(APP_DATA_ROOT, 'data'));
const TEMPLATE_DIR = resolveDir('BOSP_TEMPLATE_DIR', path.join(APP_DATA_ROOT, 'template'));
const BACKUP_DIR = resolveDir('BOSP_BACKUP_DIR', path.join(APP_DATA_ROOT, 'backup'));

/* Data lama (sebelum Tahap 3) berada di dalam folder project: <app>\data */
const LEGACY_DATA_DIR = path.join(APP_ROOT, 'data');

function resourcePath(...parts) {
  return path.join(RESOURCE_ROOT, ...parts);
}

function dataPath(...parts) {
  return path.join(DATA_DIR, ...parts);
}

function templatePath(...parts) {
  return path.join(TEMPLATE_DIR, ...parts);
}

function backupPath(...parts) {
  return path.join(BACKUP_DIR, ...parts);
}

/* Beberapa modul lama membaca folder dari env saat di-require. Isi defaultnya
 * supaya satu sumber kebenaran: app-paths. */
function applyEnvDefaults() {
  if (!String(process.env.BOSP_DATA_DIR || '').trim()) process.env.BOSP_DATA_DIR = DATA_DIR;
  if (!String(process.env.BOSP_TEMPLATE_DIR || '').trim()) process.env.BOSP_TEMPLATE_DIR = TEMPLATE_DIR;
  if (!String(process.env.BOSP_BACKUP_DIR || '').trim()) process.env.BOSP_BACKUP_DIR = BACKUP_DIR;
  if (!String(process.env.BOSP_SEED_TEMPLATE_DIR || '').trim()) process.env.BOSP_SEED_TEMPLATE_DIR = SEED_TEMPLATE_DIR;
  return exportsInfo();
}

/* Salin data dari folder project lama ke folder APPDATA (sekali saja).
 * Yang dibawa: bosp.db dan sub-folder penyimpanan (kwitansi/sppd/pegawai/...).
 * Sesi login sengaja TIDAK dibawa supaya semua pengguna login ulang. */
function migrateLegacyData(options = {}) {
  const target = options.dataDir || DATA_DIR;
  const legacy = options.legacyDir || LEGACY_DATA_DIR;
  const result = { migrated: false, files: [], skipped: [] };
  if (path.resolve(target) === path.resolve(legacy)) return result;
  try {
    if (!fs.existsSync(legacy) || !fs.statSync(legacy).isDirectory()) return result;
    const targetDb = path.join(target, 'bosp.db');
    if (fs.existsSync(targetDb)) return result;
    const legacyDb = path.join(legacy, 'bosp.db');
    if (!fs.existsSync(legacyDb)) return result;
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(legacyDb, targetDb);
    result.files.push('bosp.db');
    for (const entry of fs.readdirSync(legacy, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      // Folder sementara pengujian/backup tidak boleh ikut bermigrasi.
      if (entry.name.startsWith('.') || entry.name.startsWith('bosp-uji')) continue;
      const from = path.join(legacy, entry.name);
      const to = path.join(target, entry.name);
      if (fs.existsSync(to)) { result.skipped.push(entry.name); continue; }
      fs.cpSync(from, to, { recursive: true });
      result.files.push(entry.name + '/');
    }
    result.migrated = true;
  } catch (error) {
    result.error = error.message;
  }
  return result;
}

/* Siapkan folder-folder wajib. Dipanggil sebelum modul lain di-require. */
function ensureLayout(options = {}) {
  const dataDir = options.dataDir || DATA_DIR;
  const templateDir = options.templateDir || TEMPLATE_DIR;
  const backupDir = options.backupDir || BACKUP_DIR;
  for (const dir of [dataDir, templateDir, backupDir]) {
    try { fs.mkdirSync(dir, { recursive: true }); } catch (error) {
      console.error('[app-paths] gagal membuat folder ' + dir + ': ' + error.message);
    }
  }
  const migration = options.skipMigration ? { migrated: false, files: [] } : migrateLegacyData({ dataDir, legacyDir: options.legacyDir });
  return { dataDir, templateDir, backupDir, migration };
}

function exportsInfo() {
  return {
    appRoot: APP_ROOT,
    resourceRoot: RESOURCE_ROOT,
    appDataRoot: APP_DATA_ROOT,
    dataDir: DATA_DIR,
    templateDir: TEMPLATE_DIR,
    backupDir: BACKUP_DIR,
    seedTemplateDir: SEED_TEMPLATE_DIR,
    legacyDataDir: LEGACY_DATA_DIR
  };
}

module.exports = {
  APP_ROOT,
  RESOURCE_ROOT,
  APP_DATA_ROOT,
  DATA_DIR,
  TEMPLATE_DIR,
  BACKUP_DIR,
  SEED_TEMPLATE_DIR,
  LEGACY_DATA_DIR,
  resourcePath,
  dataPath,
  templatePath,
  backupPath,
  applyEnvDefaults,
  ensureLayout,
  migrateLegacyData,
  info: exportsInfo
};
