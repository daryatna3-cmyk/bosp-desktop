'use strict';

/*
 * bosp-file.js — format berkas migrasi `.bosp` (Tahap 5).
 *
 * Satu berkas `.bosp` adalah ZIP berisi:
 *   manifest.json          format, versi, waktu, asal data, jumlah baris, sha256
 *   tables/<nama>.ndjson   satu baris JSON per record (NDJSON)
 *
 * Alasan NDJSON di dalam ZIP: bisa diperiksa per tabel, tidak perlu memuat seluruh
 * isi ke memori sekaligus, dan tetap satu berkas untuk dibawa antar komputer.
 *
 * Format ini HANYA berisi data. Tidak ada kredensial di dalamnya.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

const FORMAT = 'bosp-export';
const VERSION = 1;

/* Urutan impor wajib mengikuti ketergantungan kunci asing:
 * wilayah → sekolah → pengguna → periode → dataset → baris transaksi. */
const MIGRATION_TABLES = [
  'kabupaten',
  'kecamatan',
  'schools',
  'users',
  'bosp_periods',
  'transaction_datasets',
  'bku',
  'bhp',
  'arkas_datasets',
  'admin_period_settings'
];

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function toNdjson(rows) {
  if (!Array.isArray(rows) || !rows.length) return '';
  return rows.map(row => JSON.stringify(row)).join('\n') + '\n';
}

function parseNdjson(text) {
  const rows = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    if (!line.trim()) continue;
    rows.push(JSON.parse(line));
  }
  return rows;
}

async function writeBundle(options = {}) {
  const outPath = path.resolve(options.outPath || 'bosp-export.bosp');
  const tables = options.tables || {};
  const zip = new JSZip();
  const counts = {};
  const checksums = {};
  let totalRows = 0;

  for (const name of Object.keys(tables)) {
    const rows = Array.isArray(tables[name]) ? tables[name] : [];
    const text = toNdjson(rows);
    counts[name] = rows.length;
    checksums[name] = sha256(text);
    totalRows += rows.length;
    zip.file('tables/' + name + '.ndjson', text);
  }

  const manifest = {
    format: FORMAT,
    version: VERSION,
    app: 'bosp-pdf-mapper',
    kind: 'desktop-migration',
    createdAt: new Date().toISOString(),
    source: options.source || {},
    counts,
    checksums,
    totalRows
  };
  zip.file('manifest.json', JSON.stringify(manifest, null, 2) + '\n');

  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buffer);
  return { path: outPath, bytes: buffer.length, manifest };
}

async function readBundle(filePath, options = {}) {
  const absolute = path.resolve(filePath);
  if (!fs.existsSync(absolute)) {
    const error = new Error('Berkas tidak ditemukan: ' + absolute);
    error.code = 'FILE_TIDAK_ADA';
    throw error;
  }
  const zip = await JSZip.loadAsync(fs.readFileSync(absolute));
  const manifestFile = zip.file('manifest.json');
  if (!manifestFile) {
    const error = new Error('Bukan berkas .bosp: manifest.json tidak ada.');
    error.code = 'FORMAT_TIDAK_DIKENAL';
    throw error;
  }
  const manifest = JSON.parse(await manifestFile.async('string'));
  if (manifest.format !== FORMAT) {
    const error = new Error('Format berkas tidak cocok: ' + manifest.format);
    error.code = 'FORMAT_TIDAK_DIKENAL';
    throw error;
  }
  if (Number(manifest.version) > VERSION) {
    const error = new Error('Versi berkas (' + manifest.version + ') lebih baru dari aplikasi ini (' + VERSION + '). Perbarui aplikasi.');
    error.code = 'VERSI_TERLALU_BARU';
    throw error;
  }

  const wanted = Array.isArray(options.tables) && options.tables.length ? options.tables : Object.keys(manifest.counts || {});
  const tables = {};
  const issues = [];
  for (const name of wanted) {
    const entry = zip.file('tables/' + name + '.ndjson');
    const rows = entry ? parseNdjson(await entry.async('string')) : [];
    if (entry && options.verifyChecksums !== false) {
      const expected = manifest.checksums && manifest.checksums[name];
      const actual = sha256(entry ? await entry.async('string') : '');
      if (!expected) issues.push(name + ': checksum tidak tercatat di manifest');
      else if (expected !== actual) issues.push(name + ': checksum tidak cocok (berkas berubah/rusak)');
    }
    const expectedCount = manifest.counts && manifest.counts[name];
    if (expectedCount != null && expectedCount !== rows.length) {
      issues.push(name + ': jumlah baris ' + rows.length + ', manifest ' + expectedCount);
    }
    tables[name] = rows;
  }
  if (issues.length && options.strict !== false) {
    const error = new Error('Berkas .bosp tidak lolos pemeriksaan:\n - ' + issues.join('\n - '));
    error.code = 'BERKAS_RUSAK';
    error.issues = issues;
    throw error;
  }
  return { path: absolute, manifest, tables, issues };
}

module.exports = { FORMAT, VERSION, MIGRATION_TABLES, sha256, toNdjson, parseNdjson, writeBundle, readBundle };
