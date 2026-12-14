/**
 * server.js — Aplikasi web render/mapping PDF Kertas Kerja BOSP (BKU & BHP)
 * Berjalan di: http://localhost:3100 (desktop offline)
 */
'use strict';

require('dotenv').config();

/* Tahap 3: semua tulisan runtime ke %APPDATA%\BOSP\. Harus dijalankan SEBELUM
 * modul lain di-require, karena beberapa modul membaca folder dari env/env saat load. */
const appPaths = require('./lib/app-paths');
appPaths.applyEnvDefaults();

/* Kunci admin yang pernah diisi lewat Pengaturan dipakai lebih dulu daripada
 * variabel lingkungan (lib/kunci-admin.js). Ditaruh sesudah appPaths supaya
 * folder datanya sudah pasti. */
const kunciAdmin = require('./lib/kunci-admin');
kunciAdmin.muatKeLingkungan();

const appLayout = appPaths.ensureLayout();
if (appLayout.migration && appLayout.migration.migrated) {
  console.log('[app-paths] data lama dipindahkan ke folder APPDATA: ' + (appLayout.migration.files || []).join(', '));
}
if (appLayout.migration && appLayout.migration.error) {
  console.error('[app-paths] migrasi data lama gagal: ' + appLayout.migration.error);
}
/* Data awal dari installer (seed/bosp.db). Tanpa langkah ini laptop yang baru
 * dipasang mulai dengan DB kosong: master sekolah tidak ada (SCHOOL_NOT_FOUND)
 * dan dataset BKU/BHP/RKAS 0 baris. */
const seeding = appLayout.seeding || {};
if (seeding.seeded) {
  console.log('[app-paths] data awal disalin dari installer: ' + Math.round(seeding.bytes / 1048576) + ' MB');
} else if (seeding.error) {
  console.error('[app-paths] penyemaian data awal gagal: ' + seeding.error);
} else if (seeding.skipped && seeding.skipped !== 'DB_SUDAH_ADA') {
  console.log('[app-paths] data awal tidak disalin: ' + seeding.skipped);
}

const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');
const express = require('express');
const multer = require('multer');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { parsePdf, parseArkasPdf } = require('./lib/parser');
/* Jalur A (tambahan): membaca PDF BKU/BHP dari folder milik aplikasi. Modul ini
 * hanya membaca; tidak ada PDF yang disalin atau disimpan. Jalur lama tetap. */
const arkasFolder = require('./lib/berkas-arkas');
/* Draf disimpan terpisah dari tabel dataset: replaceTransactionDataset() selalu
 * menulis SYNCED, dan draf belum boleh terlihat admin. Isinya baris saja. */
const drafLokal = require('./lib/draf-lokal');
/* Wasit "satu sekolah satu akun" lintas perangkat lewat Supabase (migrasi 2026-12-04).
 * Hanya memakai kunci anon dari config/supabase-publik.json — tidak perlu .env. */
const akunCloud = require('./lib/akun-cloud');
const { exportExcel, exportPdf } = require('./lib/exporter');

const { viewSheet, applyEdits, fullExport, exportArkas, sheets: listSheets } = require('./lib/xlsx-ops');
const { exportAdminWorkbook } = require('./lib/admin-exporter');
// Registry template Kertas Kerja: unggahan admin, versi immutable, ikatan periode.
const templateRegistry = require('./lib/template-registry');
// Pembaca rekening koran bank untuk kolom P "Sisa di Bank" pada REKAP SEMESTER.
// Jalur ini hanya untuk akun sekolah (USER/SEKOLAH); role SUPER_ADMIN,
// ADMIN_KABUPATEN, dan ADMIN_KECAMATAN tetap memakai kolom P yang sudah ada.
const bankStatement = require('./lib/bank-statement');
// Normalizer tunggal baris BKU/BHP: dipakai jalur live dan jalur dataset riwayat
// supaya semua konsumen (viewer, editor, pager, engine turunan) menerima bentuk
// field yang sama. Lihat lib/transaction-rows.js.
const { normalizeBkuRows, normalizeBhpRows } = require('./lib/transaction-rows');
// Laporan Persediaan: baris BHP → pohon kode 1.1.7 (kamus di lib/data/korek-persediaan.json).
const { hitungPersediaan } = require('./lib/persediaan');
const { buatPdfPersediaan } = require('./lib/persediaan-pdf');
const { exportPersediaanTemplate } = require('./lib/persediaan-export');
// Penulis workbook PAJAK (template gabungan BKU+PAJAK+BHP). Melihat lib/pajak-export.js.
const { writePajakWorkbook, PAJAK_TEMPLATE_XLSX, PAJAK_ADMIN_TEMPLATE_XLSX } = require('./lib/pajak-export');
// Cache TTL untuk jalur viewer admin regional (kategori R1 — performa).
const regionalCache = require('./lib/regional-cache');
const { compute: computeEngine, computePajakOnly, periodeInfo, periodeResolver } = require('./lib/engine');
const { perbaikiSaldoAwalBelanja } = require('./lib/rekap-belanja-saldo-awal');
const {
  configured: supabaseConfigured,
  host: supabaseHost,
  getPilotSummary,
  request: dbRequest,
  getSchoolByNpsn,
  getSchoolById,
  getSchoolUserBySchoolId,
  listSchoolsInScope,
  getRegionalSummary,
  listRegionalTransactionPayloads,
  forwardRegionalTransactionDatasets,
  validateForwardedRegionalDatasets,
  getOrCreatePeriod,
  listPeriods,
   getActiveAdminPeriod,
   setActiveAdminPeriod,
   getSchoolTransactionPayload,
   getSchoolArkasDataset,
   replaceSchoolArkasDataset,
   listDatasetHistory,
   deleteDatasetHistory,
   unlockDataset,

   replaceTransactionDataset,
  getUserByUsername,
  getUserByLogin,
  getUserByGoogleEmail,
  getRegionNames,
  createGoogleSchoolUser,
  verifySchoolIdentity,
  registerSchoolAccount,
  updateSchoolProfileLocal,
  createEmailResetRequest,
  getPendingEmailResetBySchool,
  listEmailResetRequests,
  getEmailResetRequestById,
  updateEmailResetRequest,
  updateSupabaseUserEmail,
  createAuditLog,
  approveEmailResetRequest,
  rejectEmailResetRequest,
  updateAdminCredentials,
  updateSupabaseUserIdentity,
   consumeLifetimeQuota
  } = require('./lib/db-local');

/* Catatan desktop luring: `configured` dari adapter lokal selalu bernilai true dan
 * dipetakan sebagai `supabaseConfigured` (nama lama) di blok impor di atas.
 * Penanda ini berarti "basis data tersedia", BUKAN "Supabase terhubung". */


const lifetimeQuota = require('./lib/lifetime-quota-contract');
const sessionStore = require('./lib/session-store');
const regionalUpload = require('./lib/regional-upload-contract');
const paketEkspor = require('./lib/paket-ekspor');
const paketImpor = require('./lib/paket-impor');
const paketSekolah = require('./lib/paket-sekolah');
/* Pemutar musik: hanya membaca %APPDATA%\BOSP\musik lewat HTTP, karena halaman
 * tidak boleh membuka file:// (contextIsolation aktif). Lihat lib/musik.js. */
const musik = require('./lib/musik');
/* Pustaka lagu dari Google Drive (service account, folder tetap privat).
 * Modul ini hanya membaca: files.list + files.get?alt=media. */
const musikDrive = require('./lib/musik-drive');
/* Sinkron langsung ke Supabase lewat token perangkat. Modul ini hanya memegang
 * kunci anon + token perangkat; service_role TIDAK pernah ada di komputer sekolah. */
const sinkronSekolah = require('./lib/sinkron-sekolah');
/* Persetujuan perangkat sekolah dari laptop kecamatan. Tabel `perangkat_sekolah`
 * ada di Supabase, sedangkan aplikasi ini hanya punya SQLite lokal — jadi modul
 * ini memakai Edge Function `aktivasi-sekolah` (anon key + BOSP_KUNCI_ADMIN),
 * bukan dbRequest. Lihat lib/perangkat-admin.js. */
const perangkatAdmin = require('./lib/perangkat-admin');
/* Penarik data sekolah dari Supabase ke SQLite laptop kecamatan. Tanpa ini
 * panel Kelengkapan Paket selalu kosong, karena semua panel admin membaca
 * basis data lokal (lib/db-local.js). Lihat lib/tarik-sekolah.js. */
const tarikSekolah = require('./lib/tarik-sekolah');
const APLIKASI_VERSI = require('./package.json').version;

// Paket PRO: harga, mesin Midtrans, dan lapisan pesanan. Ketiganya di lib/ (bukan zona beku).
const proPricing = require('./lib/pro-pricing');
const midtrans = require('./lib/midtrans');
const proOrders = require('./lib/pro-orders');
const proStatusSync = require('./lib/pro-status-sync');
/* Status PRO yang BERLAKU di perangkat ini: lokal (kode aktivasi) + server
 * (pembayaran Midtrans), hanya menaikkan. Lihat catatan di berkasnya. */
const proStatusLokal = require('./lib/pro-status-lokal');
const proLicense = require('./lib/pro-license');
const kredensialLokal = require('./lib/kredensial-lokal');
const ikatanAkun = require('./lib/ikatan-akun');
const localBackup = require('./lib/local-backup');
const recoveryCode = require('./lib/recovery-code');
const persetujuanAkun = require('./lib/persetujuan-akun');
const proOnline = require('./lib/pro-online');
/* Membuang tautan workbook LUAR sisa template (52 bagian externalLink + 197 nama
 * rentang mati) dari berkas hasil unduhan. Tanpa ini Excel selalu menyegarkan
 * tautan saat dibuka — lambat beberapa detik dan terus menanyakan "simpan?"
 * walau tidak diedit (laporan pemilik 2026-12-06). Lihat lib/xlsx-ringan.js. */
const xlsxRingan = require('./lib/xlsx-ringan');
/* Kode pemulihan akun: sekali pakai. Nonce yang sudah dipakai dicatat di berkas
 * kecil terpisah supaya tidak perlu mengubah skema basis data. */
const pemulihanAkunBerjalan = new Set();
const RECOVERY_LEDGER = path.resolve(process.env.BOSP_RECOVERY_LEDGER || appPaths.dataPath('account-recovery-codes-used.json'));
function bacaLedgerPemulihan(now = Date.now()) {
  try {
    const items = JSON.parse(fs.readFileSync(RECOVERY_LEDGER, 'utf8'));
    if (!Array.isArray(items)) return [];
    if (items.some(item => !item || typeof item.nonce !== 'string' || !Number.isSafeInteger(Number(item.expiresAt)))) throw new Error('Format ledger kode pemulihan rusak.');
    return items.filter(item => Number(item.expiresAt) > now);
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw new Error('Ledger kode pemulihan tidak dapat dibaca: ' + (error && error.message || 'kesalahan tidak diketahui'));
  }
}
function simpanLedgerPemulihan(items) {
  fs.mkdirSync(path.dirname(RECOVERY_LEDGER), { recursive: true });
  const temp = RECOVERY_LEDGER + '.' + process.pid + '.' + crypto.randomBytes(6).toString('hex') + '.tmp';
  try {
    fs.writeFileSync(temp, JSON.stringify(items) + '\n', { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(temp, RECOVERY_LEDGER);
  } catch (error) {
    try { fs.unlinkSync(temp); } catch (_) {}
    throw error;
  }
}
const adminReleaseCodes = require('./lib/admin-release-codes');
const deviceReleaseInProgress = new Set();
const DEVICE_RELEASE_LEDGER = path.resolve(process.env.BOSP_DEVICE_RELEASE_LEDGER || appPaths.dataPath('device-release-codes-used.json'));
function bacaLedgerPelepasan(now = Date.now()) {
  try {
    const items = JSON.parse(fs.readFileSync(DEVICE_RELEASE_LEDGER, 'utf8'));
    if (!Array.isArray(items)) return [];
    if (items.some(item => !item || typeof item.nonce !== 'string' || !Number.isSafeInteger(Number(item.expiresAt)))) throw new Error('Format ledger kode pelepasan rusak.');
    return items.filter(item => Number(item.expiresAt) > now);
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw new Error('Ledger kode pelepasan tidak dapat dibaca: ' + (error && error.message || 'kesalahan tidak diketahui'));
  }
}
function simpanLedgerPelepasan(items) {
  fs.mkdirSync(path.dirname(DEVICE_RELEASE_LEDGER), { recursive: true });
  const temp = DEVICE_RELEASE_LEDGER + '.' + process.pid + '.' + crypto.randomBytes(6).toString('hex') + '.tmp';
  try {
    fs.writeFileSync(temp, JSON.stringify(items) + '\n', { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(temp, DEVICE_RELEASE_LEDGER);
  } catch (error) {
    try { fs.unlinkSync(temp); } catch (_) {}
    throw error;
  }
}
const { assertGroupsMatchActivePeriod, assertArkasYearsMatchActivePeriod, periodMismatchError } = require('./lib/sync-period-gate');
const kwitansiRoutes = require('./lib/kwitansi-routes');
const sppdRoutes = require('./lib/sppd-routes');
// Template MASTER dibaca dari resources/ (read-only). File kerja yang ditulis
// aplikasi (current.xlsx + unggahan admin) berada di %APPDATA%\BOSP\template\.
const TEMPLATE_SRC = appPaths.resourcePath('template', 'Template Kertas Kerja BOSP.xlsx');
// File kerja admin (DAFTAR SEKOLAH & KODE REKENING). Override BOSP_CURRENT_XLSX
// dipakai untuk pengujian agar tidak menyentuh file kerja asli.
const CURRENT_XLSX = process.env.BOSP_CURRENT_XLSX ? path.resolve(process.env.BOSP_CURRENT_XLSX) : appPaths.templatePath('current.xlsx');
const ADMIN_TEMPLATE_XLSX = process.env.BOSP_ADMIN_XLSX ? path.resolve(process.env.BOSP_ADMIN_XLSX) : appPaths.resourcePath('template', 'Template Kertas Kerja BOSP Admin Lengkap.xlsx');
const ADMIN_SCHOOL_TEMPLATE_XLSX = process.env.BOSP_ADMIN_SCHOOL_XLSX ? path.resolve(process.env.BOSP_ADMIN_SCHOOL_XLSX) : appPaths.resourcePath('template', 'Template Kertas Kerja BOSP Admin Persekolah.xlsx');

// Sheet yang dihitung ulang dari BKU (sumber data) via engine — meniru formula template
const DEPENDENT_SHEETS = new Set(['PAJAK', 'RO', 'Rekap_Semester I', 'REKAP BELANJA', 'BA REKON', 'LAM BA REKON', 'SPTJM']);
const REGIONAL_RECAP_SHEETS = new Set(['REKAP_SEMESTER I', 'REKAP BELANJA']);
const EMPTY_DEPENDENT_SHEETS = new Set(['RO', 'PAJAK', 'BA REKON', 'LAM BA REKON', 'SPTJM']);
const sessions = new Map();
const activeSessions = new Map(); // account key → current session token
// Muat sesi dari diska supaya pemakai TIDAK terlempar keluar saat server dijalankan ulang.
for (const stored of sessionStore.load()) {
  sessions.set(stored.token, stored.session);
  const key = stored.session && stored.session.accountKey;
  const held = key ? sessions.get(activeSessions.get(key)) : null;
  if (key && (!held || (held.expiresAt || 0) <= stored.session.expiresAt)) activeSessions.set(key, stored.token);
}
const pendingGoogleSession = new Map();
const rateBuckets = new Map();
const SESSION_COOKIE = 'bosp_session';
const COOKIE_SECURE = String(process.env.COOKIE_SECURE || '').trim().toLowerCase() === 'true' || String(process.env.BASE_URL || '').startsWith('https://');
// Bisa dinaikkan lewat env untuk pengujian otomatis (desktop pemakaian tunggal).
const AUTH_RATE_LIMIT = Number(process.env.BOSP_AUTH_RATE_LIMIT || 20);
const API_RATE_LIMIT = Number(process.env.BOSP_API_RATE_LIMIT || 240);
const RATE_WINDOW_MS = 60 * 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
// Payload kerja terisolasi per sekolah + periode + pemilik sesi. Ini menggantikan
// state global lama yang bisa saling menimpa antar-user.
const PAYLOAD_TTL_MS = 24 * 60 * 60 * 1000;
const payloadStore = new Map(); // school|periode|owner → { payload, engineCache, published, updatedAt }
const pdfReviewStore = new Map(); // session owner → filename → { buffer, uploadedAt }
function payloadOwnerKey(value) {
  if (value && value.headers) return cleanAuthValue(readCookies(value)[SESSION_COOKIE]);
  return cleanAuthValue(value && (value.id || value.username || value.npsn));
}
function canonicalSourceFund(meta = {}, metadata = {}) {
  const value = meta.sumberDana ?? meta.sumber_dana ?? metadata.sumberDana ?? metadata.sumber_dana ?? metadata.sumber_dana_label;
  const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  return text || null;
}
function payloadPeriod(payload) {
  const explicit = cleanAuthValue(payload && (payload.periode || (payload.meta && payload.meta.periode)));
  if (explicit) return explicit;
  const info = periodeResolver.resolve({ bku: payload && payload.bku || [], bhp: payload && payload.bhp || [] });
  if (info.valid) return cleanAuthValue(`${info.tahun}-S${info.semesterNumbers.join('')}-T${info.triwulanNumbers.join('')}`);
  if (info.code === 'PERIOD_CROSS_YEAR' && Array.isArray(info.years) && info.years.length > 1) return `STAGED-YEARS-${info.years.join('-')}`;
  return 'STAGED';
}
function payloadKeyFor(npsn, payload, owner) {
  const school = cleanAuthValue(npsn);
  const period = payloadPeriod(payload);
  const ownerKey = cleanAuthValue(owner);
  return school && period && ownerKey ? `${school}|${period}|${ownerKey}` : '';
}
function getPayloadEntry(npsn, payload, owner) {
  const key = payloadKeyFor(npsn, payload, owner);
  if (!key) return null;
  const entry = payloadStore.get(key);
  if (!entry) return null;
  if (entry.updatedAt + PAYLOAD_TTL_MS < Date.now()) { payloadStore.delete(key); return null; }
  return entry;
}
function getLatestPayloadEntry(npsn, owner, publishedOnly = false) {
  const school = cleanAuthValue(npsn);
  const ownerKey = cleanAuthValue(owner);
  if (!school) return null;
  let latest = null;
  for (const [key, entry] of payloadStore) {
    if (entry.updatedAt + PAYLOAD_TTL_MS < Date.now()) { payloadStore.delete(key); continue; }
    if (!key.startsWith(`${school}|`)) continue;
    if (ownerKey && !key.endsWith(`|${ownerKey}`)) continue;
    // Staging lokal sekolah hanya boleh dibaca oleh pemilik sesi sekolah.
    if (entry.localOnly && !ownerKey) continue;
    if (publishedOnly && !entry.published) continue;
    if (!latest || entry.updatedAt > latest.updatedAt) latest = entry;
  }
  return latest;
}
function payloadFingerprint(payload = {}) {
  const raw = payload.metadata || {};
  const metadata = {
    rekap_edits: raw.rekap_edits || {},
    document_edits: raw.document_edits || {},
    sumber_dana: raw.sumber_dana || raw.sumberDana || null
  };
  return crypto.createHash('sha256').update(JSON.stringify({
    meta: payload.meta || {}, periode: payload.periode || null, adminPeriod: payload.adminPeriod || null,
    bku: payload.bku || [], bhp: payload.bhp || [], metadata
  })).digest('hex');
}
function attachDerivedSnapshot(payload, snapshot) {
  const next = { ...(payload || {}), metadata: { ...((payload && payload.metadata) || {}) } };
  if (snapshot) {
    next.derivedSnapshot = snapshot;
    next.metadata.derived_snapshot = snapshot;
  }
  return next;
}
async function computeDerivedSnapshot(payload, existingEntry = null) {
  const fingerprint = payloadFingerprint(payload);
  const existing = existingEntry && (existingEntry.derivedSnapshot || existingEntry.payload && existingEntry.payload.derivedSnapshot);
  const supplied = payload.derivedSnapshot;
  if (existing && existing.fingerprint === fingerprint && existing.computed) return { snapshot: existing, payload: attachDerivedSnapshot(payload, existing) };
  if (supplied && supplied.fingerprint === fingerprint && supplied.computed) return { snapshot: supplied, payload: attachDerivedSnapshot(payload, supplied) };
  const persisted = payload.metadata && payload.metadata.derived_snapshot;
  if (persisted && persisted.fingerprint === fingerprint && persisted.computed) return { snapshot: persisted, payload: attachDerivedSnapshot(payload, persisted) };
  const computed = perbaikiSaldoAwalBelanja(await computeEngine(payload, await getSchoolRows()));
  const snapshot = { version: 'derived-v1', fingerprint, computed };
  return { snapshot, payload: attachDerivedSnapshot(payload, snapshot) };
}
async function computedForEntry(entry, daftarSekolahRows = null) {
  /* Koreksi saldo awal REKAP BELANJA juga dijalankan pada snapshot lama: snapshot
   * yang direkam sebelum perbaikan ini masih menyimpan F = 0, sedangkan fungsi
   * koreksinya idempoten sehingga aman diulang di sini. */
  if (entry && entry.engineCache) return perbaikiSaldoAwalBelanja(entry.engineCache);
  if (entry && entry.enginePromise) return entry.enginePromise;
  const snapshot = entry && (entry.derivedSnapshot || entry.payload && entry.payload.derivedSnapshot || entry.payload && entry.payload.metadata && entry.payload.metadata.derived_snapshot);
  if (snapshot && snapshot.computed) {
    if (entry) entry.engineCache = perbaikiSaldoAwalBelanja(snapshot.computed);
    return entry ? entry.engineCache : perbaikiSaldoAwalBelanja(snapshot.computed);
  }
  // Dataset lama yang belum menyimpan snapshot dihitung sekali dan dipakai ulang
  // selama entry hidup; promise lock mencegah dua tab yang dibuka bersamaan
  // menjalankan computeEngine dua kali.
  const work = (async () => {
    const computed = perbaikiSaldoAwalBelanja(await computeEngine(entry.payload, daftarSekolahRows || await getSchoolRows()));
    entry.engineCache = computed;
    entry.derivedSnapshot = { version: 'derived-v1', fingerprint: payloadFingerprint(entry.payload), computed };
    return computed;
  })();
  if (entry) entry.enginePromise = work;
  try { return await work; } finally { if (entry && entry.enginePromise === work) entry.enginePromise = null; }
}
function setPayloadEntry(npsn, payload, { published = false, owner, localOnly = false, derivedSnapshot = null, engineCache = null } = {}) {
  const key = payloadKeyFor(npsn, payload, owner);
  if (!key) return false;
  const snapshot = derivedSnapshot || payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot || null;
  const storedPayload = attachDerivedSnapshot(payload, snapshot);
  payloadStore.set(key, { payload: storedPayload, engineCache: engineCache || snapshot && snapshot.computed || null, derivedSnapshot: snapshot, published: Boolean(published), localOnly: Boolean(localOnly), owner: cleanAuthValue(owner), updatedAt: Date.now() });
  sweepPayloadStore();
  return true;
}
function sweepPayloadStore() {
  const now = Date.now();
  for (const [k, v] of payloadStore) if (v.updatedAt + PAYLOAD_TTL_MS < now) payloadStore.delete(k);
}
/* Penjaga LOCKED ada di lapisan basis data: `replaceTransactionDataset` melempar
 * Error('DATASET_IMMUTABLE') tanpa penjelasan. Pesan mentah itu tidak bisa dibaca
 * pengguna, jadi diterjemahkan di sini: sebut jenis data + periode, kirim 423
 * (terkunci, bukan galat server 500), dan sertakan jalan keluarnya. Kode mesin
 * tetap `DATASET_IMMUTABLE` supaya pemanggil/uji lama tidak berubah. */
function galatDatasetTerkunci(type, periodeLabel) {
  const jenis = String(type || '').toUpperCase();
  const periode = String(periodeLabel || '').trim();
  const error = new Error(`Data ${jenis || 'transaksi'}${periode ? ' periode ' + periode : ''} sudah dikunci (LOCKED) sehingga tidak bisa ditimpa. Buka kunci dulu lewat Folder Riwayat, lalu klik Sinkron lagi.`);
  error.status = 423;
  error.code = 'DATASET_IMMUTABLE';
  return error;
}
function teruskanGalatDataset(err, type, periodeLabel) {
  if (err && String(err.message || '') === 'DATASET_IMMUTABLE') return galatDatasetTerkunci(type, periodeLabel);
  return err;
}

async function persistPayloadDatasets(req, payload, { npsn, sourceFiles = [], parserVersion = 'school-upload-v1', activePeriod = null } = {}) {
  if (!supabaseConfigured()) return { persisted: false, reason: 'SUPABASE_NOT_CONFIGURED', datasets: [] };
  const school = await getSchoolByNpsn(npsn);
  if (!school) { const error = new Error('NPSN tidak ditemukan pada master Supabase.'); error.status = 422; error.code = 'SCHOOL_NOT_FOUND'; throw error; }
  const groups = new Map();
  for (const type of ['BKU', 'BHP']) {
    const split = regionalUpload.splitRowsByPeriod(payload[type.toLowerCase()] || [], type.toLowerCase());
    if (split.invalid.length) { const error = new Error(`Periode ${type} tidak valid.`); error.status = 422; error.code = 'PERIOD_INVALID'; throw error; }
    for (const period of split.groups) {
      const key = `${period.year}|${period.semester}`;
      if (!groups.has(key)) groups.set(key, { year: period.year, semester: period.semester, bku: [], bhp: [] });
      groups.get(key)[type.toLowerCase()].push(...period.rows);
    }
  }
  if (!groups.size) {
    const explicit = String(payload.periode || '').match(/^(\d{4})-S([12])(?:-|$)/i);
    if (explicit) {
      groups.set(`${explicit[1]}|${explicit[2]}`, { year: Number(explicit[1]), semester: Number(explicit[2]), bku: payload.bku || [], bhp: payload.bhp || [] });
    } else {
      const error = new Error('Tanggal transaksi tidak ditemukan; periode wajib.'); error.status = 422; error.code = 'PAYLOAD_PERIOD_REQUIRED'; throw error;
    }
  }
  const groupList = [...groups.values()];
  if (activePeriod) assertGroupsMatchActivePeriod(activePeriod, groupList);
  const persisted = [];
  for (const group of groupList) {
    const period = activePeriod || await getOrCreatePeriod({ tahunAnggaran: group.year, semester: group.semester, namaPeriode: `Semester ${group.semester === 1 ? 'I' : 'II'} ${group.year}` });
    const groupPayload = {
      ...payload,
      periode: `${group.year}-S${group.semester}`,
      periodeId: period.id,
      bku: group.bku || [],
      bhp: group.bhp || [],
      meta: { ...(payload.meta || {}), npsn: school.npsn, namaSekolah: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama }
    };
    const derived = await computeDerivedSnapshot(groupPayload);
    for (const type of ['BKU', 'BHP']) {
      const rows = group[type.toLowerCase()];
      if (!rows.length) continue;
      const files = sourceFiles.length ? sourceFiles : [payload.filename || null].filter(Boolean);
      let saved;
      try {
        saved = await replaceTransactionDataset({
          schoolId: school.id,
          periodeId: period.id,
          datasetType: type,
          rows,
          sourceFilename: files.join(', '),
          sourceHash: crypto.createHash('sha256').update(JSON.stringify({ files, type, rows })).digest('hex'),
          parserVersion,
          uploadedBy: req.currentUser && req.currentUser.id,
          metadata: {
            npsn: school.npsn,
            nama_sekolah: school.nama_sekolah,
            source_files: files,
            rekap_edits: payload.metadata && payload.metadata.rekap_edits || {},
            document_edits: payload.metadata && payload.metadata.document_edits && typeof payload.metadata.document_edits === 'object' ? payload.metadata.document_edits : {},
            sumber_dana: canonicalSourceFund(payload.meta || {}, payload.metadata || {}),
            derived_snapshot: derived.snapshot
          }
        });
      } catch (err) { throw teruskanGalatDataset(err, type, period && period.nama_periode); }
      persisted.push({ npsn: school.npsn, schoolId: school.id, periodId: period.id, year: group.year, semester: group.semester, datasetType: type, rows: rows.length, dataset: Array.isArray(saved) ? saved[0] || saved : saved });
    }
  }
  return { persisted: true, school, datasets: persisted, derivedSnapshot: [...new Map(persisted.map(item => [item.periodId, item.dataset && item.dataset.metadata && item.dataset.metadata.derived_snapshot]).filter(([, snapshot]) => snapshot)).values()][0] || null };
}

// file kerja admin (persisten): inisialisasi dari template asli jika belum ada
if (!fs.existsSync(CURRENT_XLSX)) {
  try { fs.copyFileSync(TEMPLATE_SRC, CURRENT_XLSX); } catch (e) { /* abaikan */ }
}

const viewFile = (name) => {
  if (name === 'DAFTAR SEKOLAH' || name === 'KODE REKENING') {
    return fs.existsSync(CURRENT_XLSX) ? CURRENT_XLSX : TEMPLATE_SRC;
  }
  return TEMPLATE_SRC;
};

// Cache hasil baca sheet master yang dibaca dari file template (kategori R1).
// TTL panjang karena kesegarannya sudah dikunci oleh mtime file: begitu file
// template berubah, kunci cache ikut berubah sehingga tidak ada data basi.
const TEMPLATE_SHEET_CACHE_TTL_MS = 30 * 60 * 1000;
// Kategori R1 (performa): konteks sekolah untuk jalur AKUN SEKOLAH sendiri
// (identitas sekolah + periode aktif admin). Dua panggilan itu menempuh empat
// round-trip ke database dan sebelumnya dijalankan pada SETIAP perpindahan tab
// sekolah — terukur sekitar 4,4 detik. TTL dibuat pendek supaya perubahan
// periode oleh role SUPER_ADMIN, ADMIN_KABUPATEN, atau ADMIN_KECAMATAN tetap
// cepat terasa di sisi sekolah.
const SCHOOL_CONTEXT_TTL_MS = 60 * 1000;
function templateMtimeMs(srcFile) {
  try { return Math.round(fs.statSync(srcFile).mtimeMs); } catch (e) { return 0; }
}

/* Performa (2026-09-12): pembacaan sheet dari berkas template diulang PENUH pada setiap
 * permintaan — membuka berkas 8,84 MB lalu menafsirkan SELURUH baris sheet, walau yang
 * dikirim hanya sebagian. Terukur: membuka berkas 57,7 ms; penafsiran BKU 495,3 ms,
 * BHP 446,9 ms, PAJAK 161,5 ms.
 *
 * Yang disimpan hanya HASIL PEMBACAAN TEMPLATE — bukan jawaban akhir. Hasil itu murni
 * fungsi dari (nama sheet, jumlah baris, filter sekolah, pencarian, jumlah baris kepala,
 * mode penampil, berkas sumber). Seluruh lapisan data dari basis data (override dataset,
 * hitungan engine, periode) TETAP dihitung ulang setiap permintaan, sehingga data sekolah
 * tidak pernah tersaji basi.
 *
 * Kesegaran berkas dikunci lewat mtime DI DALAM kunci cache — pola yang sudah dipakai
 * untuk daftar sekolah di baris 584. Begitu berkas template berubah (termasuk oleh simpan
 * master, register, atau migrasi kata sandi), kuncinya ikut berubah sehingga pembacaan lama
 * tidak terpakai lagi. Karena itu tidak perlu titik pembatalan manual untuk perubahan berkas.
 *
 * Hasil yang diserahkan WAJIB disalin dalam (salinDalam) karena pemanggilnya mengubah isi
 * hasil itu di tempat: reset sheet, applyRegionalDatasetRows, dan applyOverrides. Menyimpan
 * objek aslinya akan merusak isi cache.
 */
const SHEET_READ_CACHE_TTL_MS = TEMPLATE_SHEET_CACHE_TTL_MS;
function salinDalam(nilai) {
  if (typeof structuredClone === 'function') return structuredClone(nilai);
  return JSON.parse(JSON.stringify(nilai));
}

/* Kunci pembacaan sheet. Cakupan role: jalur ini dipakai AKUN SEKOLAH sendiri (USER /
 * SEKOLAH) maupun editor dan penampil regional (SUPER_ADMIN, ADMIN_KABUPATEN,
 * ADMIN_KECAMATAN). Karena itu SELURUH argumen pembeda scope — npsn dan daftar sekolah
 * yang diizinkan — WAJIB ikut ke dalam kunci, supaya hasil satu sekolah/kecamatan tidak
 * pernah tersaji ke sekolah/kecamatan lain. */
function kunciPembacaanSheet({ name, maxRows, viewNpsn, srcFile, q, allowedNpsns, headerRows, schoolViewer }) {
  return regionalCache.scopeKey([
    'sheet-read', name, maxRows, viewNpsn || '', srcFile, templateMtimeMs(srcFile),
    q || '', headerRows, schoolViewer ? 1 : 0,
    Array.isArray(allowedNpsns) ? allowedNpsns.join(',') : (allowedNpsns || '')
  ]);
}

const app = express();
const PORT = process.env.PORT || 3100;
/* Desktop luring: hanya menerima koneksi dari komputer ini. Set BOSP_HOST=0.0.0.0
 * kalau memang perlu diakses dari perangkat lain di jaringan lokal. */
const HOST = process.env.BOSP_HOST || '127.0.0.1';

/* ===== Login dengan Google (OAuth 2.0) — opsional =====
 * Aktif hanya jika GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET diisi di .env.
 * Email Google harus cocok dengan kolom "AKUN SEKOLAH" (kolom P) di DAFTAR SEKOLAH.
 */
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const GOOGLE_CLIENT_SECRET = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const googleConfigured = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
// Sesi pendaftaran Google yang belum selesai (menunggu verifikasi sekolah), TTL 10 menit
const pendingGoogle = new Map(); // token → { email, createdAt }
const pendingAdminGoogle = new Map(); // token → { adminId, createdAt }
const pendingSchoolGoogle = new Map(); // token → { legacyRow, userId, createdAt }
const ADMIN_GOOGLE_COOKIE = 'bosp_admin_google_link';
const SCHOOL_GOOGLE_COOKIE = 'bosp_school_google_link';
const PENDING_COOKIE = 'bosp_google_pending';
const PENDING_TTL_MS = 10 * 60 * 1000;
function getPendingGoogle(req) {
  const token = readCookies(req)[PENDING_COOKIE];
  if (!token) return null;
  const p = pendingGoogle.get(token);
  if (!p || p.createdAt + PENDING_TTL_MS < Date.now()) {
    if (p) pendingGoogle.delete(token);
    return null;
  }
  return { token, email: p.email };
}
function getPendingAdminGoogle(req) {
  const token = readCookies(req)[ADMIN_GOOGLE_COOKIE];
  const p = pendingAdminGoogle.get(token);
  if (!p || p.createdAt + PENDING_TTL_MS < Date.now()) { if (p) pendingAdminGoogle.delete(token); return null; }
  return { token, adminId: p.adminId, user: p.user || null };
}
function getPendingSchoolGoogle(req) {
  const token = readCookies(req)[SCHOOL_GOOGLE_COOKIE];
  const p = pendingSchoolGoogle.get(token);
  if (!p || p.createdAt + PENDING_TTL_MS < Date.now()) { if (p) pendingSchoolGoogle.delete(token); return null; }
  return { token, legacyRow: p.legacyRow, userId: p.userId, user: p.user || null };
}
function clearPendingCookie(res) {
  res.setHeader('Set-Cookie', `${PENDING_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (COOKIE_SECURE) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
function rateLimit(name, limit) {
  return (req, res, next) => {
    if (process.env.BOSP_TEST_MODE === 'true') return next();
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    const key = `${name}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    else if (bucket.count >= limit) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi nanti.', code: 'RATE_LIMITED' });
    } else bucket.count++;
    next();
  };
}
app.use('/api/auth', rateLimit('auth', AUTH_RATE_LIMIT));
app.use('/api', rateLimit('api', API_RATE_LIMIT));
app.use(express.static(appPaths.resourcePath('public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('app.js') || filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));
// Asset autentikasi lokal dari sample/ref, tidak bergantung CDN eksternal.
app.use('/ref-assets', express.static(appPaths.resourcePath('sample', 'ref')));
/* Versi aplikasi untuk label di samping judul ("KERTAS KERJA BOSP v1.0.18").
 * Sumbernya package.json (APLIKASI_VERSI), jadi label ikut naik sendiri setiap
 * versi dinaikkan. Isinya hanya nomor versi — tanpa data sekolah atau akun. */
app.get('/api/app-info', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, version: APLIKASI_VERSI });
});
app.use(express.json({ limit: '25mb' }));

function auditActionFor(req, statusCode) {
  const pathName = String(req.path || '').toLowerCase();
  if (statusCode === 401 || statusCode === 403) return 'ACCESS_DENIED';
  if (pathName.includes('/login')) return statusCode < 400 ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED';
  if (pathName.includes('/logout')) return 'LOGOUT';
  if (pathName.includes('/register')) return statusCode < 400 ? 'REGISTER_SUCCESS' : 'REGISTER_FAILED';
  if (pathName.includes('/upload')) return statusCode < 400 ? 'UPLOAD_SUCCESS' : 'UPLOAD_FAILED';
  if (pathName.includes('/sync')) return statusCode < 400 ? 'SYNC_SUCCESS' : 'SYNC_FAILED';
  if (pathName.includes('/export')) return statusCode < 400 ? 'EXPORT_SUCCESS' : 'EXPORT_FAILED';
  if (pathName.endsWith('/save')) return statusCode < 400 ? 'EDIT_SUCCESS' : 'EDIT_FAILED';
  if (pathName.includes('/validate') || pathName.includes('/lock')) return statusCode < 400 ? 'VALIDATE_SUCCESS' : 'VALIDATE_FAILED';
  if (pathName.includes('/forward')) return statusCode < 400 ? 'FORWARD_SUCCESS' : 'FORWARD_FAILED';
  if (pathName.includes('/admin')) return statusCode < 400 ? 'ADMIN_ACTION_SUCCESS' : 'ADMIN_ACTION_FAILED';
  return statusCode < 400 ? 'API_SUCCESS' : 'API_ERROR';
}

function installAuditMiddleware() {
  app.use('/api', (req, res, next) => {
    const beforeUser = getCurrentUser(req);
    const startedAt = Date.now();
    res.on('finish', () => {
      if (!supabaseConfigured()) return;
      const user = getCurrentUser(req) || beforeUser;
      const statusCode = Number(res.statusCode || 500);
      const metadata = {
        method: req.method,
        route: req.path,
        status: statusCode,
        duration_ms: Date.now() - startedAt,
        result: statusCode === 401 || statusCode === 403 ? 'DENIED' : (statusCode < 400 ? 'SUCCESS' : 'ERROR'),
        npsn: user && user.npsn ? String(user.npsn) : null,
        role: user && user.role ? String(user.role) : null,
        query_keys: Object.keys(req.query || {})
      };
      Promise.resolve(createAuditLog({
        actorUserId: user && (user.id || user.adminId) || null,
        action: auditActionFor(req, statusCode),
        entityType: 'api_request',
        entityId: null,
        schoolId: user && user.schoolId || null,
        metadata
      })).catch(error => console.error('[audit-log]', error.message));
    });
    next();
  });
}
installAuditMiddleware();

function cleanAuthValue(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().toLocaleLowerCase('id-ID');
}
function normalizeDistrict(value) {
  return cleanAuthValue(value).replace(/^kec\.\s*/i, '').replace(/^kecamatan\s*/i, '').trim();
}
function isPurwadadi(value) {
  return normalizeDistrict(value) === 'purwadadi';
}
function isPasswordHash(value) {
  return /^scrypt\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/.test(String(value || ''));
}
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derivedKey = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(derivedKey).toString('base64url')}`;
}
async function verifyPassword(password, storedValue) {
  const stored = String(storedValue || '');
  if (isPasswordHash(stored)) {
    const [, saltEncoded, keyEncoded] = stored.split('$');
    try {
      const salt = Buffer.from(saltEncoded, 'base64url');
      const expected = Buffer.from(keyEncoded, 'base64url');
      const actual = Buffer.from(await scryptAsync(String(password), salt, expected.length, { N: 16384, r: 8, p: 1 }));
      return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
    } catch (_) {
      return false;
    }
  }
  // Kompatibilitas satu kali untuk akun lama. Akun akan di-hash setelah login sukses.
  const actual = Buffer.from(String(password).trim());
  const expected = Buffer.from(stored);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}
function hasPdfMagic(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}
function assertPdfUpload(file, message = 'File harus berupa PDF valid.') {
  if (!file || !hasPdfMagic(file.buffer)) {
    const error = new Error(message);
    error.status = 422;
    error.code = 'PDF_MAGIC_INVALID';
    throw error;
  }
}
function validatePdfSchool(req, meta) {
  const session = getSession(req);
  const pdfNpsn = cleanAuthValue(meta && meta.npsn);
  const pdfName = cleanAuthValue(meta && meta.namaSekolah);
  const userNpsn = cleanAuthValue(session && session.user && session.user.npsn);
  const userName = cleanAuthValue(session && session.user && session.user.namaSekolah);
  if (!pdfNpsn || !pdfName) {
    const error = new Error('PDF ditolak: NPSN dan Nama Sekolah tidak terbaca dari isi PDF.');
    error.code = 'PDF_IDENTITY_MISSING';
    error.status = 422;
    throw error;
  }
  if (!userNpsn || !userName || pdfNpsn !== userNpsn || pdfName !== userName) {
    const error = new Error('PDF ditolak: NPSN dan Nama Sekolah tidak sesuai dengan sekolah yang sedang login.');
    error.code = 'PDF_SCHOOL_MISMATCH';
    error.status = 403;
    throw error;
  }
  return session.user;
}
function readCookies(req) {
  const raw = String(req.headers.cookie || '');
  return Object.fromEntries(raw.split(';').map(x => x.trim().split('=')) .filter(x => x.length === 2).map(([k, v]) => [k, decodeURIComponent(v)]));
}
function sessionAccountKey(user) {
  if (!user) return '';
  const identity = user.id || user.adminId || user.schoolId || (user.npsn ? `school:${user.npsn}` : '') || user.username;
  return cleanAuthValue(identity);
}
function getSession(req) {
  const token = readCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const session = sessions.get(token);
  if (sessionStore.isRevoked(token)) {
    sessions.delete(token);
    if (session && session.accountKey && activeSessions.get(session.accountKey) === token) activeSessions.delete(session.accountKey);
    return null;
  }
  if (!session || session.expiresAt < Date.now()) {
    if (session) sessions.delete(token);
    if (session && session.accountKey && activeSessions.get(session.accountKey) === token) activeSessions.delete(session.accountKey);
    return null;
  }
  if (session.accountKey && activeSessions.get(session.accountKey) !== token) {
    sessions.delete(token);
    return null;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  { const touchedAt = Date.now(); if (!Number.isFinite(session.createdAt)) session.createdAt = touchedAt; session.lastActivity = touchedAt; }
  sessionStore.save(sessions);
  return session;
}
/* Desktop luring: satu komputer, satu pengguna. Sesi lama diambil alih saat login
 * ulang (mis. browser ditutup tanpa logout). Versi daring tetap memakai penjagaan
 * multi-perangkat di bawah ini. */
const DESKTOP_SESSION_TAKEOVER = true;
function activeSessionConflict(user, req) {
  if (DESKTOP_SESSION_TAKEOVER) return false;
  const key = sessionAccountKey(user);
  if (!key) return false;
  const activeToken = activeSessions.get(key);
  if (!activeToken) return false;
  const activeSession = sessions.get(activeToken);
  if (!activeSession || !Number.isFinite(activeSession.expiresAt) || activeSession.expiresAt <= Date.now()) {
    if (activeSessions.get(key) === activeToken) activeSessions.delete(key);
    if (activeSession) sessions.delete(activeToken);
    sessionStore.save(sessions);
    return false;
  }
  const currentToken = req ? readCookies(req)[SESSION_COOKIE] : '';
  return activeToken !== currentToken;
}
function appendSetCookie(res, cookie) {
  const current = res.getHeader('Set-Cookie');
  const cookies = Array.isArray(current) ? current.slice() : current ? [current] : [];
  cookies.push(cookie);
  res.setHeader('Set-Cookie', cookies);
}
function setSession(res, user, options = {}) {
  // "Ingat saya" memperpanjang umur sesi; tanpa itu tetap 7 hari seperti biasa.
  const ttlMs = (Number(options.days) > 0 ? Number(options.days) : 7) * 24 * 60 * 60 * 1000;
  const token = require('crypto').randomBytes(32).toString('hex');
  const accountKey = sessionAccountKey(user);
  if (accountKey) {
    const previousToken = activeSessions.get(accountKey);
    if (previousToken && previousToken !== token) sessionStore.revoke(previousToken);
    if (previousToken && previousToken !== token) sessions.delete(previousToken);
    activeSessions.set(accountKey, token);
  }
  { const createdAt = Date.now(); sessions.set(token, { user, accountKey, createdAt, lastActivity: createdAt, expiresAt: createdAt + ttlMs }); }
  sessionStore.persistNow(sessions);
  appendSetCookie(res, `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(ttlMs / 1000)}${COOKIE_SECURE ? '; Secure' : ''}`);
}
function clearSession(req, res) {
  const token = readCookies(req)[SESSION_COOKIE];
  const session = token ? sessions.get(token) : null;
  if (token) sessions.delete(token);
  if (session && session.accountKey && activeSessions.get(session.accountKey) === token) activeSessions.delete(session.accountKey);
  sessionStore.persistNow(sessions);
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`);
}
function createPendingGoogleSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  pendingGoogleSession.set(token, { user, expiresAt: Date.now() + PENDING_TTL_MS });
  return token;
}
function consumePendingGoogleSession(token) {
  const item = pendingGoogleSession.get(String(token || ''));
  if (!item || item.expiresAt < Date.now()) { if (item) pendingGoogleSession.delete(String(token || '')); return null; }
  pendingGoogleSession.delete(String(token || ''));
  return item.user;
}
/* Kategori R1 (performa): DAFTAR SEKOLAH dibaca ulang dari file template pada
 * setiap permintaan yang membutuhkan barisnya, termasuk saat engine dihitung
 * untuk akun sekolah sendiri (USER / SEKOLAH). Hasilnya kini di-cache dengan
 * kunci berisi mtime file. Role SUPER_ADMIN, ADMIN_KABUPATEN, dan
 * ADMIN_KECAMATAN memakai jalur regional yang sudah punya cache sendiri. */
async function getSchoolRows() {
  const src = viewFile('DAFTAR SEKOLAH');
  const data = await regionalCache.wrap(
    regionalCache.scopeKey(['daftar-sekolah-rows', src, templateMtimeMs(src)]),
    () => viewSheet('DAFTAR SEKOLAH', 1500, null, src),
    TEMPLATE_SHEET_CACHE_TTL_MS
  );
  return data.rows || [];
}

/* Kategori R1 (performa): DAFTAR SEKOLAH 3000 baris dengan cache bersama.
 * Jalur akun sekolah sendiri (USER / SEKOLAH) maupun jalur regional
 * (SUPER_ADMIN, ADMIN_KABUPATEN, ADMIN_KECAMATAN) memakai kunci yang sama,
 * sehingga keduanya saling menghangatkan cache. Sebelumnya beberapa tempat
 * membaca ulang file template pada setiap perpindahan tab. */
async function daftarSekolahRows() {
  const src = viewFile('DAFTAR SEKOLAH');
  return regionalCache.wrap(
    regionalCache.scopeKey(['daftar-sekolah', src, templateMtimeMs(src)]),
    () => viewSheet('DAFTAR SEKOLAH', 3000, null, src),
    TEMPLATE_SHEET_CACHE_TTL_MS
  );
}
function cellsObject(row) {
  return Object.fromEntries((row.cells || []).map(c => [c.c, c.v]));
}
function userFromRow(row, cells) {
  return {
    npsn: String(cells.B || '').trim(),
    namaSekolah: String(cells.C || '').trim(),
    kecamatan: String(cells.F || '').replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim(),
    kabupaten: 'Subang',
    provinsi: 'Jawa Barat',
    username: String(cells.P || '').trim(),
    googleEmail: String(cells.S || '').trim() || null,
    role: String(cells.R || 'USER').trim() || 'USER',
    kepalaSekolah: String(cells.L || '').trim(),
    nipKepala: String(cells.M || '').trim(),
    bendahara: String(cells.N || '').trim(),
    nipBendahara: String(cells.O || '').trim(),
    row: row.r
  };
}
async function findSchoolByNpsn(npsn) {
  const wantedNpsn = cleanAuthValue(npsn);
  if (!wantedNpsn) return null;
  const row = (await getSchoolRows()).find(r => cleanAuthValue(cellsObject(r).B) === wantedNpsn);
  if (!row) return null;
  const cells = cellsObject(row);
  return { row, cells, user: userFromRow(row, cells), registered: Boolean(String(cells.P || '').trim() && String(cells.Q || '').trim()) };
}
async function findSchoolByIdentity(npsn, schoolName) {
  const wantedNpsn = cleanAuthValue(npsn);
  const wantedName = cleanAuthValue(schoolName);
  const row = (await getSchoolRows()).find(r => {
    const cells = cellsObject(r);
    return cleanAuthValue(cells.B) === wantedNpsn && cleanAuthValue(cells.C) === wantedName;
  });
  if (!row) return null;
  const cells = cellsObject(row);
  return { row, cells, user: userFromRow(row, cells), registered: Boolean(String(cells.P || '').trim() && String(cells.Q || '').trim()) };
}
async function findUserByCredentials(username, password) {
  const wantedUser = cleanAuthValue(username);
  const wantedPassword = String(password == null ? '' : password).trim();
  // Di desktop, kolom google_email dipakai sebagai alias login (OAuth mati).
  const local = await getUserByLogin(username);
  if (local) {
    if (!local.active || !await verifyPassword(wantedPassword, local.password_hash)) return null;
    if (local.role === 'SEKOLAH' && local.school_id) {
      const school = await getSchoolById(local.school_id);
      if (!school) return null;
      return { id: local.id, schoolId: school.id, npsn: school.npsn, namaSekolah: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: school.kabupaten && school.kabupaten.nama, provinsi: school.provinsi || 'Jawa Barat', username: local.username, role: 'SEKOLAH', kepalaSekolah: school.nama_kepala || '', nipKepala: school.nip_kepala || '', bendahara: school.nama_bendahara || '', nipBendahara: school.nip_bendahara || '' };
    }
    if (['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(local.role)) {
      const region = await getRegionNames({ kecamatanId: local.kecamatan_id, kabupatenId: local.kabupaten_id });
      return { id: local.id, adminId: local.id, username: local.username, role: local.role, kecamatanId: local.kecamatan_id || null, kabupatenId: local.kabupaten_id || null, kecamatan: region.kecamatan, kabupaten: region.kabupaten, mustChangePassword: Boolean(local.must_change_password) };
    }
  }
  /* Cadangan berkas kerja: hanya untuk akun lama yang belum masuk tabel `users`.
   * Kegagalan membaca workbook TIDAK boleh menggagalkan login lokal desktop. */
  let rows = [];
  try {
    rows = await getSchoolRows();
  } catch (error) {
    console.error('[auth/login][legacy-workbook]', error.message);
  }
  for (const row of rows) {
    const cells = cellsObject(row);
    if (cleanAuthValue(cells.P) !== wantedUser) continue;
    const storedPassword = String(cells.Q == null ? '' : cells.Q).trim();
    if (!await verifyPassword(wantedPassword, storedPassword)) return null;
    if (storedPassword && !isPasswordHash(storedPassword)) {
      // Migrasi transparan: plaintext lama diubah menjadi hash setelah login valid.
      await applyEdits('DAFTAR SEKOLAH', { ['Q' + row.r]: await hashPassword(wantedPassword) }, [], CURRENT_XLSX, CURRENT_XLSX);
    }
    return userFromRow(row, cells);
  }
  if (!supabaseConfigured()) return null;
  const admin = await getUserByUsername(username);
  if (!admin || !admin.active || !['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(admin.role)) return null;
  if (!await verifyPassword(wantedPassword, admin.password_hash)) return null;
  const region = await getRegionNames({ kecamatanId: admin.kecamatan_id, kabupatenId: admin.kabupaten_id });
  return {
    id: admin.id,
    username: admin.username,
    role: admin.role,
    kecamatanId: admin.kecamatan_id || null,
    kabupatenId: admin.kabupaten_id || null,
    kecamatan: region.kecamatan,
    kabupaten: region.kabupaten,
    mustChangePassword: Boolean(admin.must_change_password),
    googleEmail: admin.google_email || null,
    adminId: admin.id
  };
}
async function findUserByEmail(email) {
  const wanted = cleanAuthValue(email);
  if (!wanted) return null;
  const row = (await getSchoolRows()).find(r => {
    const cells = cellsObject(r);
    return cleanAuthValue(cells.P) === wanted || cleanAuthValue(cells.S) === wanted; // P = login lama, S = Google tertaut
  });
  if (row) return userFromRow(row, cellsObject(row));
  if (!supabaseConfigured()) return null;
  const supabaseUser = await getUserByUsername(email) || await getUserByGoogleEmail(email);
  if (!supabaseUser || !supabaseUser.active) return null;
  if (['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(supabaseUser.role)) {
    return {
      id: supabaseUser.id,
      adminId: supabaseUser.id,
      username: supabaseUser.username,
      role: supabaseUser.role,
      kecamatanId: supabaseUser.kecamatan_id || null,
      kabupatenId: supabaseUser.kabupaten_id || null,
      ...(await getRegionNames({ kecamatanId: supabaseUser.kecamatan_id, kabupatenId: supabaseUser.kabupaten_id })),
      googleEmail: supabaseUser.google_email || email,
      mustChangePassword: Boolean(supabaseUser.must_change_password),
      provider: 'google'
    };
  }
  if (supabaseUser.role !== 'SEKOLAH' || !supabaseUser.school_id) return null;
  const school = await getSchoolById(supabaseUser.school_id);
  if (!school) return null;
  return {
    id: supabaseUser.id,
    npsn: school.npsn,
    namaSekolah: school.nama_sekolah,
    kecamatan: school.kecamatan && school.kecamatan.nama,
    kabupaten: 'Subang',
    provinsi: 'Jawa Barat',
    username: supabaseUser.username,
    role: 'USER',
    provider: 'google',
    googleEmail: supabaseUser.username,
    schoolId: school.id,
    kecamatan: school.kecamatan && school.kecamatan.nama,
    kabupaten: school.kabupaten && school.kabupaten.nama
  };
}
app.get('/api/auth/me', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  const session = getSession(req);
  if (!session) return res.status(401).json({ authenticated: false });
  // Status paket dibaca SEGAR dari basis data, bukan dari sesi: masa berlaku bisa lewat
  // kapan saja, dan sesi berumur 7 hari. Kegagalan membaca status tidak boleh
  // menggagalkan login — nilainya cukup null.
  let pro = null;
  try { pro = await proStatusLokal.statusBerlaku(session.user); } catch (_) { pro = null; }
  res.json({ authenticated: true, user: session.user, pro });
});
app.post('/api/auth/google-session', (req, res) => {
  const user = consumePendingGoogleSession(req.body && req.body.token);
  if (!user) return res.status(401).json({ authenticated: false, error: 'Sesi Google kedaluwarsa atau tidak valid.' });
  if (activeSessionConflict(user, req)) return res.status(409).json({ authenticated: false, code: 'ACCOUNT_ALREADY_ACTIVE', error: 'Akun ini sedang aktif di perangkat atau browser lain.' });
  setSession(res, user);
  res.json({ authenticated: true, user });
});
app.post('/api/admin/change-password', async (req, res) => {
  try {
    /* Ganti password MILIK SENDIRI — berlaku untuk semua peran (sekolah maupun admin).
     * Dulu memakai getAdminSession() sehingga akun sekolah selalu ditolak
     * "Akses admin diperlukan." */
    const sesi = getSession(req);
    const akunSesi = sesi && sesi.user;
    if (!akunSesi || !akunSesi.username) return res.status(401).json({ error: 'Sesi login tidak ditemukan. Silakan login ulang.' });
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 8) return res.status(400).json({ error: 'Password baru minimal 8 karakter.' });
    const account = await getUserByLogin(akunSesi.username);
    if (!account || !await verifyPassword(currentPassword, account.password_hash)) return res.status(401).json({ error: 'Password saat ini tidak cocok.' });
    await updateAdminCredentials(account.id, { passwordHash: await hashPassword(newPassword), mustChangePassword: false });
    const session = getSession(req);
    if (session) session.user.mustChangePassword = false;
    res.json({ changed: true, message: 'Password berhasil diubah.' });
  } catch (e) {
    console.error('[admin/change-password]', e);
    res.status(500).json({ error: 'Gagal mengubah password.' });
  }
});
app.post('/api/admin/link-google-email', async (req, res) => {
  return res.status(410).json({ error: 'Gunakan tombol Hubungkan Google agar email diverifikasi melalui OAuth.' });
});
app.post('/api/admin/link-google-email-legacy-disabled', async (req, res) => {
  try {
    const admin = getAdminSession(req);
    if (!admin || !admin.adminId) return res.status(403).json({ error: 'Akses admin diperlukan.' });
    const { googleEmail } = req.body || {};
    if (!/^\S+@\S+\.\S+$/.test(String(googleEmail || '').trim())) return res.status(400).json({ error: 'Email Google tidak valid.' });
    const existing = await getUserByUsername(googleEmail);
    if (existing && existing.id !== admin.adminId) return res.status(409).json({ error: 'Email tersebut sudah digunakan akun lain.' });
    await updateAdminCredentials(admin.adminId, { googleEmail: String(googleEmail).trim(), mustChangePassword: false });
    const session = getSession(req);
    if (session) { session.user.googleEmail = String(googleEmail).trim(); session.user.mustChangePassword = false; }
    res.json({ linked: true, googleEmail: String(googleEmail).trim() });
  } catch (e) {
    console.error('[admin/link-google-email]', e);
    res.status(500).json({ error: 'Gagal menautkan email Google.' });
  }
});
app.post('/api/auth/release-device-binding', async (req, res) => {
  if (String(process.env.BOSP_DESKTOP || '') !== '1') {
    return res.status(404).json({ error: 'Fitur ini hanya tersedia di aplikasi desktop.', code: 'DESKTOP_ONLY' });
  }
  if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'challenge')) {
    return res.status(400).json({ error: 'Format challenge lama tidak didukung. Gunakan kode yang dibuat berdasarkan NPSN.', code: 'FORMAT_CHALLENGE_LAMA' });
  }
    /* JANGAN di-uppercase. Kode pelepasan ditandatangani lalu ditulis sebagai
     * base64url (lib/pro-license.js: b64urlEncode), dan base64url PEKA huruf
     * besar/kecil. Dengan `.toUpperCase()` di sini, kode yang sah selalu gagal
     * diurai ("KODE_TIDAK_VALID") sehingga SEMUA kode pelepasan dari alat PRO
     * ditolak 403 — ditemukan lewat scripts/test-ikatan-akun.js 2026-12-06.
     * Yang dibuang hanya spasi/baris baru dan tanda kutip sisa salin-tempel. */
    const kode = String(req.body?.kode || '').trim().replace(/[\s"'`]+/g, '');
  if (!kode) return res.status(400).json({ error: 'Kode pelepasan wajib diisi.', code: 'DEVICE_RELEASE_CODE_REQUIRED' });

  let nonce;
  let sedang = false;
  try {
    const currentBinding = await ikatanAkun.baca();
    if (!currentBinding) return res.status(409).json({ error: 'Perangkat ini memang belum terikat ke akun sekolah atau admin.', code: 'DEVICE_NOT_BOUND' });
    if (currentBinding.userId && currentBinding.role && currentBinding.role !== 'SEKOLAH' && !['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(currentBinding.role)) {
      return res.status(409).json({ error: 'Jenis akun yang terikat tidak didukung untuk pelepasan.', code: 'DEVICE_BINDING_ROLE_UNSUPPORTED' });
    }
    const results = [];
    let penggunaanKunci = null;
    let adminUser = null;
    let schoolAdminCode = null;
    try {
      const schoolCode = proLicense.verifyDeviceReleaseCode(kode, { npsn: currentBinding.npsn, sekarang: Date.now() });
      if (schoolCode.ok) {
        results.push({ kind: 'school', ok: true, payload: schoolCode.payload, expiresAt: schoolCode.expiresAt });
        penggunaanKunci = 'school:' + schoolCode.payload.nonce;
      } else results.push({ kind: 'school', ok: false, code: schoolCode.kodeAlasan });
    } catch (error) {
      console.error('[auth/release-device-binding][school-code]', error.message);
    }
    try {
      const sekolahTerikat = currentBinding.npsn ? await getSchoolByNpsn(currentBinding.npsn) : null;
      const wilayahSekolah = sekolahTerikat ? {
        kecamatan: sekolahTerikat.kecamatan && sekolahTerikat.kecamatan.nama,
        kabupaten: sekolahTerikat.kabupaten && sekolahTerikat.kabupaten.nama,
        npsn: sekolahTerikat.npsn
      } : {};
      schoolAdminCode = adminReleaseCodes.verifyAdminReleaseCodeForSchool(kode, wilayahSekolah);
      if (schoolAdminCode.ok) {
        results.push({ kind: 'admin', ok: true, scope: schoolAdminCode.scope });
        penggunaanKunci = schoolAdminCode.key;
      }
    } catch (error) {
      console.error('[auth/release-device-binding][school-admin-code]', error.message);
    }
    try {
      adminUser = currentBinding.role && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(currentBinding.role)
        ? { id: currentBinding.userId, active: true, role: currentBinding.role, kecamatan_id: currentBinding.kecamatanId, kabupaten_id: currentBinding.kabupatenId }
        : (currentBinding.userId ? await getUserByUsername(currentBinding.username) : null);
      const regions = adminUser ? await getRegionNames({ kecamatanId: adminUser.kecamatan_id, kabupatenId: adminUser.kabupaten_id }) : {};
      const adminCode = adminReleaseCodes.verifyAdminReleaseCode(kode, adminUser, regions);
      if (adminCode.ok) {
        results.push({ kind: 'admin', ok: true, scope: adminCode.scope });
        penggunaanKunci = adminCode.key;
      } else results.push({ kind: 'admin', ok: false, code: adminCode.reason });
    } catch (error) {
      console.error('[auth/release-device-binding][admin-code]', error.message);
    }
    const hasilBerhasil = results.find(result => result.ok);
    if (!hasilBerhasil) {
      const alasan = results.find(result => result.kind === 'school' && result.code === 'KODE_NPSN_LAIN');
      return res.status(403).json({
        error: alasan ? 'Kode sekolah ini tidak cocok dengan NPSN ikatan perangkat.' : 'Kode pelepasan tidak dikenal atau tidak berlaku untuk akun/perangkat ini.',
        code: alasan ? 'KODE_NPSN_LAIN' : 'DEVICE_RELEASE_CODE_INVALID'
      });
    }
    const adminCodeSuccess = hasilBerhasil.kind === 'admin';
    nonce = penggunaanKunci;
    if (deviceReleaseInProgress.has(nonce)) return res.status(409).json({ error: 'Kode pelepasan sedang diproses. Tunggu hasilnya.', code: 'DEVICE_RELEASE_IN_PROGRESS' });
    if (!adminCodeSuccess) {
      const ledger = bacaLedgerPelepasan();
      if (ledger.some(item => item.nonce === nonce)) return res.status(410).json({ error: 'Kode pelepasan ini sudah pernah dipakai.', code: 'DEVICE_RELEASE_CODE_USED' });
    }
    deviceReleaseInProgress.add(nonce);
    sedang = true;

    const backupName = 'sebelum-lepas-ikatan-' + new Date().toISOString().replace(/[:.]/g, '-');
    const backup = await localBackup.runBackup({ force: true, name: backupName });
    if (!backup || backup.ok !== true || backup.created !== true) {
      console.error('[auth/release-device-binding] backup gagal:', backup && backup.error || 'hasil backup tidak sukses');
      return res.status(500).json({ error: 'Cadangan data gagal dibuat. Ikatan tidak diubah; coba lagi.', code: 'DEVICE_BINDING_BACKUP_FAILED' });
    }

    const latestBinding = await ikatanAkun.baca();
    if (!latestBinding || latestBinding.username !== currentBinding.username || latestBinding.userId !== currentBinding.userId || String(latestBinding.npsn || '') !== String(currentBinding.npsn || '')) {
      return res.status(409).json({ error: 'Ikatan berubah saat proses berjalan. Ikatan tidak dilepas.', code: 'DEVICE_RELEASE_BINDING_CHANGED' });
    }
    /* Catat nonce sebelum mutasi ikatan: bila proses terputus sesudahnya, kode
     * tetap tidak bisa diputar ulang. Backup sudah berhasil dan ikatan belum diubah. */
    if (!adminCodeSuccess) {
      simpanLedgerPelepasan([...bacaLedgerPelepasan(), { nonce, expiresAt: hasilBerhasil.expiresAt }]);
    }
    try {
      await ikatanAkun.lepas();
    } catch (error) {
      if (!adminCodeSuccess) simpanLedgerPelepasan(bacaLedgerPelepasan().filter(item => item.nonce !== nonce));
      throw error;
    }
    try {
      await createAuditLog({
        action: 'DESKTOP_DEVICE_BINDING_RELEASED',
        entityType: 'ikatan_perangkat',
        entityId: '1',
        metadata: { previous_username: currentBinding.username, npsn: currentBinding.npsn || null, backup_dir: backup.dir }
      });
    } catch (error) {
      console.error('[auth/release-device-binding][audit]', error.message);
    }

    return res.json({ released: true, backup: { dir: backup.dir, dbBytes: backup.dbBytes }, message: adminCodeSuccess ? `Ikatan akun admin dilepas dengan kode scope ${hasilBerhasil.scope}. Cadangan berhasil dibuat; data aplikasi tetap tersimpan.` : 'Ikatan akun sekolah dilepas. Cadangan berhasil dibuat; data sekolah tetap tersimpan.' });
  } catch (error) {
    console.error('[auth/release-device-binding]', error);
    return res.status(500).json({ error: 'Gagal melepas ikatan perangkat. Data dan ikatan tidak sengaja dihapus.', code: 'DEVICE_BINDING_RELEASE_FAILED' });
  } finally {
    if (sedang) deviceReleaseInProgress.delete(nonce);
  }
});

/* ------------------------------------------------------- pemulihan akun
 * Sekolah yang lupa email DAN sandi bisa dipulihkan dari jauh: pemilik aplikasi
 * membuat kode pemulihan di alat-pro (ditandatangani kunci privat), sekolah
 * menempelkannya di halaman login. Tanda tangan diperiksa dengan kunci publik
 * yang tertanam di aplikasi, jadi tidak perlu internet dan tidak bisa dipalsukan.
 * Satu kode hanya sekali pakai; nonce-nya dicatat di RECOVERY_LEDGER. */
app.post('/api/auth/recover-account', async (req, res) => {
  if (String(process.env.BOSP_DESKTOP || '') !== '1') {
    return res.status(404).json({ error: 'Fitur ini hanya tersedia di aplikasi desktop.', code: 'DESKTOP_ONLY' });
  }
  const kode = String(req.body && req.body.kode || '').trim().replace(/\s+/g, '');
  const sasaran = String(req.body && req.body.target || '').trim();
  const sandiBaru = String(req.body && req.body.sandiBaru || '');
  const emailBaru = String(req.body && req.body.emailBaru || '').trim().toLowerCase();

  if (!kode) return res.status(400).json({ error: 'Kode pemulihan wajib diisi.', code: 'RECOVERY_CODE_REQUIRED' });
  if (!sasaran) return res.status(400).json({ error: 'Isi NPSN sekolah atau username akun.', code: 'RECOVERY_TARGET_REQUIRED' });
  if (sandiBaru.length < 6) return res.status(400).json({ error: 'Sandi baru minimal 6 karakter.', code: 'PASSWORD_TOO_SHORT' });
  if (sandiBaru.length > 128) return res.status(400).json({ error: 'Sandi baru maksimal 128 karakter.', code: 'PASSWORD_TOO_LONG' });
  if (emailBaru && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBaru)) {
    return res.status(400).json({ error: 'Format email baru tidak valid.', code: 'EMAIL_INVALID' });
  }

  const npsnSasaran = /^\d{6,12}$/.test(sasaran) ? sasaran : '';
  const userSasaran = npsnSasaran ? '' : sasaran.toLowerCase();
  const cek = recoveryCode.verifyRecoveryCode(kode, {
    npsn: npsnSasaran || undefined,
    username: userSasaran || undefined,
    sekarang: Date.now()
  });
  if (!cek.ok) return res.status(403).json({ error: cek.alasan, code: cek.kodeAlasan });

  const nonce = String(cek.payload.nonce || '');
  let sedang = false;
  try {
    if (pemulihanAkunBerjalan.has(nonce)) {
      return res.status(409).json({ error: 'Kode ini sedang diproses. Tunggu hasilnya.', code: 'RECOVERY_IN_PROGRESS' });
    }
    let akun = null;
    let sekolah = null;
    if (cek.payload.npsn) {
      sekolah = await getSchoolByNpsn(cek.payload.npsn);
      if (!sekolah) return res.status(404).json({ error: 'NPSN tidak ada di master sekolah aplikasi ini.', code: 'NPSN_NOT_REGISTERED' });
      akun = await getSchoolUserBySchoolId(sekolah.id);
      if (!akun) {
        return res.status(409).json({
          error: 'Sekolah ini belum punya akun login. Pakai tombol Daftar di halaman login untuk membuatnya.',
          code: 'SCHOOL_ACCOUNT_MISSING'
        });
      }
    } else {
      akun = await getUserByUsername(cek.payload.username);
      if (!akun) return res.status(404).json({ error: 'Akun tidak ditemukan di perangkat ini.', code: 'ACCOUNT_NOT_FOUND' });
    }

    const ledger = bacaLedgerPemulihan();
    if (ledger.some(item => item.nonce === nonce)) {
      return res.status(410).json({ error: 'Kode pemulihan ini sudah pernah dipakai. Minta kode baru.', code: 'RECOVERY_CODE_USED' });
    }
    pemulihanAkunBerjalan.add(nonce);
    sedang = true;

    const usernameLama = String(akun.username || '');
    const gantiEmail = Boolean(emailBaru) && emailBaru !== usernameLama.toLowerCase();
    if (gantiEmail) {
      const sudahDipakai = await getUserByUsername(emailBaru);
      if (sudahDipakai && sudahDipakai.id !== akun.id) {
        return res.status(409).json({ error: 'Email ' + emailBaru + ' sudah dipakai akun lain.', code: 'EMAIL_ALREADY_USED' });
      }
    }

    const backupName = 'sebelum-pemulihan-akun-' + new Date().toISOString().replace(/[:.]/g, '-');
    const backup = await localBackup.runBackup({ force: true, name: backupName });
    if (!backup || backup.ok !== true || backup.created !== true) {
      console.error('[auth/recover-account] backup gagal:', backup && backup.error || 'hasil backup tidak sukses');
      return res.status(500).json({ error: 'Cadangan data gagal dibuat. Sandi tidak diubah; coba lagi.', code: 'RECOVERY_BACKUP_FAILED' });
    }

    /* Nonce dicatat sebelum mutasi: kalau proses terputus sesudahnya, kode tetap
     * tidak bisa diputar ulang. Kalau mutasi gagal, catatan itu dibatalkan lagi. */
    simpanLedgerPemulihan([...ledger, { nonce, expiresAt: cek.expiresAt, sasaran: cek.sasaran.nilai }]);
    try {
      const patch = { passwordHash: await hashPassword(sandiBaru), mustChangePassword: false };
      if (gantiEmail) patch.username = emailBaru;
      await updateAdminCredentials(akun.id, patch);
      if (Number(akun.active) !== 1) await dbRequest('users', { id: 'eq.' + akun.id }, { method: 'PATCH', body: { active: 1 } });
    } catch (error) {
      simpanLedgerPemulihan(bacaLedgerPemulihan().filter(item => item.nonce !== nonce));
      throw error;
    }

    try {
      await createAuditLog({
        action: 'ACCOUNT_RECOVERED_BY_SIGNED_CODE',
        entityType: 'users',
        entityId: akun.id,
        metadata: {
          sasaran: cek.sasaran,
          npsn: sekolah ? sekolah.npsn : null,
          email_lama: usernameLama,
          email_baru: gantiEmail ? emailBaru : null,
          backup_dir: backup.dir
        }
      });
    } catch (error) {
      console.error('[auth/recover-account][audit]', error.message);
    }

    const usernameAkhir = gantiEmail ? emailBaru : usernameLama;
    return res.json({
      ok: true,
      username: usernameAkhir,
      emailBerubah: gantiEmail,
      npsn: sekolah ? sekolah.npsn : null,
      namaSekolah: sekolah ? sekolah.nama_sekolah : null,
      backup: { dir: backup.dir, dbBytes: backup.dbBytes },
      message: 'Akun dipulihkan. Login dengan ' + usernameAkhir + ' dan sandi baru Anda.'
    });
  } catch (error) {
    console.error('[auth/recover-account]', error);
    return res.status(500).json({ error: 'Pemulihan akun gagal diproses. Data tidak diubah.', code: 'RECOVERY_FAILED' });
  } finally {
    if (sedang) pemulihanAkunBerjalan.delete(nonce);
  }
});
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, remember } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'Username dan Password wajib diisi.' });
    const user = await findUserByCredentials(username, password);
    if (!user) {
      /* Pendaftaran yang belum disetujui Admin Kecamatan bukan akun. Tanpa cabang ini
       * pengguna hanya melihat "tidak cocok" dan mengira datanya hilang. */
      const menunggu = await dbRequest('pendaftaran_menunggu', {
        username: `eq.${String(username).trim()}`,
        status: 'MENUNGGU',
        order: 'dibuat.desc',
        limit: '1'
      }).catch(() => null);
      const pengajuan = Array.isArray(menunggu) ? menunggu[0] : null;
      if (pengajuan) {
        return res.status(403).json({
          code: 'PENDAFTARAN_MENUNGGU',
          error: 'Pendaftaran ini belum disetujui Admin Kecamatan. Kirim kode pengajuan ' + pengajuan.kode_pengajuan + ' ke Admin Kecamatan, lalu tempelkan kode persetujuannya.',
          kodePengajuan: pengajuan.kode_pengajuan,
          npsn: pengajuan.npsn
        });
      }
      return res.status(401).json({ error: 'Username atau Password tidak cocok.' });
    }
    /* Satu instalasi satu akun: akun sekolah pertama yang berhasil login mengikat
     * perangkat. Akun admin DILEWATI (lib/ikatan-akun.periksa): admin harus bisa
     * masuk dari laptop sekolah yang sudah terikat, dan laptop admin tidak boleh
     * mengunci perangkat sehingga akun sekolahnya tidak bisa masuk. */
    const ikatan = await ikatanAkun.periksa(user);
    if (!ikatan.ok) return res.status(403).json({ code: ikatan.kode, error: ikatan.alasan, ikatan: ikatan.ikatan });
    if (activeSessionConflict(user, req)) return res.status(409).json({ code: 'ACCOUNT_ALREADY_ACTIVE', error: 'Akun ini sedang aktif di perangkat atau browser lain.' });
    setSession(res, user, { days: remember ? 30 : 7 });
    /* Status PRO dari pembayaran diambil dari Supabase saat online, lalu ditulis ke
     * basis data lokal supaya tetap terlihat saat luring. Dijalankan di latar belakang:
     * login tidak boleh menunggu jaringan, dan kalau gagal aplikasi tetap jalan. */
    proStatusSync.selaraskanLatar(user.npsn);
    res.json({ authenticated: true, user });
  } catch (e) {
    console.error('[auth/login]', e);
    res.status(500).json({ error: 'Login gagal: ' + e.message });
  }
});
/* Jawaban seragam saat pemeriksaan akun ke cloud tidak bisa dilakukan. Keputusan
 * pemilik 2026-12-04: tanpa internet, pendaftaran/verifikasi DITOLAK dengan perintah
 * jelas — bukan diloloskan lalu dibenturkan nanti. */
function tolakKarenaCloud(res, hasil) {
  const tanpaInternet = hasil && hasil.alasan === 'TANPA_INTERNET';
  return res.status(503).json({
    error: tanpaInternet
      ? 'Hidupkan internet dulu. Pendaftaran akun sekolah perlu koneksi supaya satu NPSN tidak punya dua akun di perangkat berbeda.'
      : 'Pemeriksaan akun ke server belum bisa dilakukan (' + ((hasil && (hasil.pesan || hasil.alasan)) || 'tidak diketahui') + '). Coba lagi sebentar.',
    code: tanpaInternet ? 'BUTUH_INTERNET' : 'AKUN_CLOUD_GAGAL'
  });
}

app.post('/api/auth/verify-school', async (req, res) => {
  try {
    const { npsn, namaSekolah, mode } = req.body || {};
    if (!npsn) return res.status(400).json({ error: 'NPSN wajib diisi.' });
    /* Desktop luring: reset akun lewat email daring tidak tersedia. Ditolak lebih awal
     * supaya pengguna mendapat alasan yang jelas, bukan galat dari adapter. */
    if (mode === 'email-reset') {
      return res.status(503).json({
        error: 'Reset akun melalui email tidak tersedia di versi desktop. Minta admin sekolah melakukan reset password lokal.',
        code: 'OFFLINE_FEATURE_DISABLED'
      });
    }
    /* Master lokal (tabel schools) adalah SATU-SATUNYA sumber verifikasi di desktop. */
    const identity = await verifySchoolIdentity(npsn, namaSekolah || null);
    if (!identity) {
      const known = await getSchoolByNpsn(npsn);
      if (known) return res.status(409).json({ error: 'Nama sekolah tidak cocok dengan NPSN tersebut. Periksa kembali data sekolah.', code: 'SCHOOL_IDENTITY_MISMATCH' });
      return res.status(404).json({ error: 'NPSN Tidak Terdaftar Mohon Periksa Kembali', code: 'NPSN_NOT_REGISTERED' });
    }
    const school = identity.school;
    const bentukSekolah = {
      npsn: school.npsn,
      namaSekolah: school.nama_sekolah,
      status: school.status || '',
      alamat: school.alamat || '',
      kecamatan: (school.kecamatan && school.kecamatan.nama) || '',
      kepalaSekolah: school.nama_kepala || '',
      nipKepala: school.nip_kepala || '',
      bendahara: school.nama_bendahara || '',
      nipBendahara: school.nip_bendahara || ''
    };
    /* Wasit lintas perangkat (migrasi 2026-12-04): sekolah ini bisa saja sudah punya
     * akun di laptop lain. Kalau master lokal belum mencatat akun, tanyakan ke cloud;
     * kalau internet mati, verifikasi DITOLAK supaya tidak lahir akun kedua. */
    if (!identity.registered && akunCloud.aktif()) {
      const cek = await akunCloud.cekAkun(school.npsn);
      if (!cek.ok) return tolakKarenaCloud(res, cek);
      if (cek.status === 'SUDAH_ADA') {
        return res.json({
          verified: true,
          registered: true,
          code: 'SCHOOL_ACCOUNT_REGISTERED',
          sumber: cek.sumber || '',
          terdaftarSejak: cek.sejak || null,
          pesan: 'Akun sekolah ini sudah terdaftar' + (cek.sumber === 'web' ? ' lewat web' : ' di perangkat lain') + '. Silakan login.',
          school: bentukSekolah,
          resetMode: false
        });
      }
    }
    res.json({
      verified: true,
      registered: identity.registered,
      school: bentukSekolah,
      resetMode: false
    });
  } catch (e) {
    console.error('[auth/verify-school]', e);
    res.status(500).json({ error: 'Verifikasi gagal: ' + e.message });
  }
});
app.post('/api/auth/email-reset-request', async (req, res) => {
  /* Desktop luring tidak mengirim email dan tidak punya kanal persetujuan daring.
   * Jalur darurat pengganti: reset password admin lokal (lihat DESKTOP-OFFLINE.md). */
  return res.status(503).json({
    error: 'Pengajuan reset akun melalui email tidak tersedia di versi desktop. Minta admin sekolah melakukan reset password lokal.',
    code: 'OFFLINE_FEATURE_DISABLED'
  });
});
app.post('/api/auth/register', async (req, res) => {
  try {
    const { npsn, namaSekolah, username, password, kepalaSekolah, nipKepala, bendahara, nipBendahara, kodeAktivasi } = req.body || {};
    if (!npsn || !namaSekolah || !username || !password) return res.status(400).json({ error: 'NPSN, Nama Sekolah, Username, dan Password wajib diisi.' });
    if (String(password).trim().length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter.' });
    /* Satu instalasi satu akun: setelah ada akun terikat, pendaftaran ditutup. */
    const ikatanSekarang = await ikatanAkun.baca();
    if (ikatanSekarang) {
      return res.status(403).json({
        code: 'REGISTRASI_DITUTUP',
        error: 'Aplikasi ini sudah terikat ke akun ' + ikatanSekarang.username + '. Satu instalasi hanya untuk satu akun; hubungi admin kalau perlu diganti.'
      });
    }
    const localIdentity = await verifySchoolIdentity(npsn, namaSekolah);
    if (!localIdentity) {
      const known = await getSchoolByNpsn(npsn);
      if (known) return res.status(409).json({ error: 'Nama sekolah tidak cocok dengan NPSN tersebut. Periksa kembali data sekolah.', code: 'SCHOOL_IDENTITY_MISMATCH' });
      return res.status(404).json({ error: 'NPSN tidak ada di master sekolah versi desktop.', code: 'NPSN_NOT_REGISTERED' });
    }
    if (localIdentity.registered) return res.status(409).json({ error: 'Akun sekolah ini sudah terdaftar. Silakan login.' });
    const userPassword = await hashPassword(String(password).trim());
    /* Kode aktivasi (arahan pemilik 2026-12-03): Admin Kecamatan mengetik NPSN di alat
     * admin dan menerima kode bertanda tangan. Sekolah menempelkannya di formulir, dan
     * akun langsung dibuat — tanpa menunggu persetujuan dan tanpa kode pengajuan AJU.
     * Kode mengikat NPSN, jadi kode sekolah lain ditolak di sini. */
    const kodeAktivasiTeks = String(kodeAktivasi || '').trim();
    let aktivasi = null;
    if (kodeAktivasiTeks) {
      aktivasi = persetujuanAkun.verifyKodePersetujuan(kodeAktivasiTeks, { npsn: String(npsn).trim() });
      if (!aktivasi.ok) {
        return res.status(403).json({
          error: aktivasi.alasan,
          code: aktivasi.kodeAlasan,
          kodeAlasan: aktivasi.kodeAlasan,
          aktivasiGagal: true
        });
      }
    }
    /* Persetujuan Admin Kecamatan (keputusan pemilik 2026-12-01). Selama wajib persetujuan
     * DAN tidak ada kode aktivasi yang sah, pendaftaran TIDAK membuat akun. Yang dibuat
     * hanya pengajuan lokal + kode pengajuan untuk dikirim ke Admin Kecamatan. Akun lahir
     * di /api/auth/persetujuan atau langsung di sini bila kode aktivasi sah. */
    if (!aktivasi && wajibPersetujuanAkun()) {
      const pengajuan = await buatPengajuanAkun({
        school: localIdentity.school,
        username: String(username).trim(),
        passwordHash: userPassword,
        kepalaSekolah, nipKepala, bendahara, nipBendahara
      });
      return res.status(202).json({
        pending: true,
        menungguPersetujuan: true,
        npsn: pengajuan.npsn,
        username: pengajuan.username,
        kodePengajuan: pengajuan.kode_pengajuan,
        expiresInfo: 'Kode persetujuan dari Admin Kecamatan biasanya berlaku 14 hari.',
        pesan: 'Pendaftaran diterima dan menunggu persetujuan Admin Kecamatan.'
      });
    }
    /* ── Satu NPSN satu akun, lintas perangkat (migrasi 2026-12-04) ─────────────
     * Penjagaan lokal di bawah hanya melihat basis data perangkat ini. Supaya sekolah
     * tidak bisa punya akun di dua laptop, klaim dikunci di cloud LEBIH DULU; primary
     * key school_id di tabel klaim yang menolak pendaftaran kedua.
     * Keputusan pemilik: tanpa internet, pendaftaran DITOLAK — bukan dicatat lalu
     * dibenturkan nanti, supaya tidak ada akun ganda yang menunggu dibereskan. */
    let terklaim = false;
    if (akunCloud.aktif()) {
      const cek = await akunCloud.cekAkun(npsn);
      if (!cek.ok) return tolakKarenaCloud(res, cek);
      if (cek.status === 'SUDAH_ADA') {
        return res.status(409).json({
          error: 'Akun sekolah ini sudah terdaftar' + (cek.sumber === 'web' ? ' lewat web' : ' di perangkat lain') + '. Silakan login, atau hubungi admin kalau perangkatnya berganti.',
          code: 'SCHOOL_ACCOUNT_REGISTERED',
          terdaftarSejak: cek.sejak || null
        });
      }
      const klaim = await akunCloud.klaimAkun(npsn, username);
      if (!klaim.ok) return tolakKarenaCloud(res, klaim);
      if (klaim.status === 'DIKLAIM') {
        terklaim = true;
      } else if (klaim.status === 'SUDAH_ADA') {
        return res.status(409).json({
          error: 'Akun sekolah ini baru saja terdaftar di perangkat lain. Silakan login, atau hubungi admin.',
          code: 'SCHOOL_ACCOUNT_REGISTERED',
          terdaftarSejak: klaim.sejak || null
        });
      } else {
        /* NPSN ini belum ada di master pusat, jadi cloud tidak bisa jadi wasit.
         * Pendaftaran tetap jalan dengan penjagaan lokal, tapi dicatat supaya
         * ketidakcocokan master bisa dibereskan admin. */
        console.warn('[auth/register] klaim cloud dilewati, status=' + klaim.status + ' npsn=' + npsn);
      }
    }
    let saved;
    try {
      saved = await registerSchoolAccount({ schoolId: localIdentity.school.id, username: String(username).trim(), passwordHash: userPassword, namaKepala: kepalaSekolah, nipKepala, namaBendahara: bendahara, nipBendahara });
    } catch (gagalBuat) {
      /* Akun lokal gagal dibuat → jangan tinggalkan klaim yang mengunci sekolah ini. */
      if (terklaim) { try { await akunCloud.lepasKlaim(npsn); } catch (_) { /* diabaikan */ } }
      throw gagalBuat;
    }
    const school = saved.school;
    const user = { id: saved.user.id, schoolId: school.id, npsn: school.npsn, namaSekolah: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: school.kabupaten && school.kabupaten.nama, provinsi: school.provinsi || 'Jawa Barat', username: saved.user.username, role: 'SEKOLAH', kepalaSekolah: school.nama_kepala || '', nipKepala: school.nip_kepala || '', bendahara: school.nama_bendahara || '', nipBendahara: school.nip_bendahara || '' };
    // Jejak lokal: pembuatan akun + pembaruan master dalam satu transaksi adapter.
    try {
      await createAuditLog({
        actorUserId: user.id,
        action: 'DESKTOP_SCHOOL_REGISTER',
        entityType: 'school',
        entityId: school.id,
        schoolId: school.id,
        metadata: { npsn: school.npsn, username: user.username, source: 'desktop-offline' }
      });
    } catch (auditError) {
      console.error('[auth/register][audit]', auditError.message);
    }
    try { await ikatanAkun.ikat(user); } catch (ikatanError) { console.error('[auth/register][ikatan]', ikatanError.message); }
    /* ── Satu kode, satu kali isi (keputusan pemilik 2026-12-12) ─────────────
     * Kode 8 karakter yang sah di sini adalah kode yang SAMA dengan yang
     * diperiksa Edge Function `aktivasi-sekolah` (lib/persetujuan-akun.js dan
     * function itu memakai HMAC yang identik). Jadi begitu akun lahir, perangkat
     * langsung didaftarkan: sinkron aktif + musik Drive siap. Sekolah tidak
     * diminta mengetik kode yang sama lagi di tab Ekspor Paket maupun di popup
     * musik — dua tempat itu hanya tersisa untuk akun yang sudah ada.
     *
     * Gagal mengikat TIDAK membatalkan akun: jaringan mati atau server menolak
     * hanya berarti kode masih perlu diisi sekali lagi lewat jalur lama. */
    let perangkat = { terikat: false, alasan: '' };
    if (aktivasi && aktivasi.ok) {
      try {
        const ikat = await sinkronSekolah.aktifkan({
          npsn: school.npsn,
          kode: kodeAktivasiTeks,
          namaSekolah: school.nama_sekolah || null
        });
        const musikDrive = await pasangMusikDariServer(ikat.token);
        perangkat = {
          terikat: true,
          status: ikat.status,
          namaSekolah: ikat.namaSekolah || '',
          musikDrive: musikDrive || null
        };
      } catch (perangkatError) {
        perangkat = { terikat: false, alasan: (perangkatError && perangkatError.message) || String(perangkatError) };
        console.error('[auth/register][perangkat]', perangkat.alasan);
      }
    }
    setSession(res, user);
    return res.json({ registered: true, authenticated: true, user, perangkat });
  } catch (e) {
    const code = String((e && e.message) || '');
    if (code === 'USERNAME_ALREADY_USED') return res.status(409).json({ error: 'Username/email sudah dipakai sekolah lain.', code });
    if (code === 'SCHOOL_ACCOUNT_ALREADY_EXISTS') return res.status(409).json({ error: 'Akun sekolah ini sudah terdaftar. Silakan login.', code });
    if (code === 'REGISTRATION_FIELDS_REQUIRED') return res.status(400).json({ error: 'Username dan password wajib diisi.', code });
    if (code === 'SCHOOL_NOT_FOUND') return res.status(404).json({ error: 'Data sekolah tidak ditemukan di master lokal.', code });
    console.error('[auth/register]', e);
    res.status(500).json({ error: 'Pendaftaran gagal: ' + e.message });
  }
});

/* ========== PERSETUJUAN PENDAFTARAN OLEH ADMIN KECAMATAN ==========
 * Keputusan pemilik 2026-12-01. Pendaftaran tidak lagi langsung membuat akun: ia
 * menghasilkan pengajuan lokal + kode pendek untuk dikirim ke Admin Kecamatan. Akun
 * dibuat hanya setelah kode persetujuan bertanda tangan ditempelkan di aplikasi.
 *
 * Nyala secara bawaan.Untuk keadaan darurat/pengujian bisa dimatikan dengan
 * BOSP_WAJIB_PERSETUJUAN=false — pendaftaran lalu kembali seperti semula. */
function wajibPersetujuanAkun() {
  const nilai = String(process.env.BOSP_WAJIB_PERSETUJUAN || '').trim().toLowerCase();
  return nilai !== 'false' && nilai !== '0' && nilai !== 'off';
}

async function buatPengajuanAkun({ school, username, passwordHash, kepalaSekolah, nipKepala, bendahara, nipBendahara }) {
  const npsn = String(school.npsn || '').trim();
  /* Pengajuan yang belum diputus untuk NPSN yang sama diganti: yang terakhir dikirim
   * sekolahlah yang berlaku, supaya kode lama tidak bisa dipakai diam-diam. */
  await dbRequest('pendaftaran_menunggu', { npsn, status: 'MENUNGGU' }, { method: 'DELETE' }).catch(() => null);
  const nomor = persetujuanAkun.buatNomorPengajuan();
  const kodePengajuan = persetujuanAkun.formatKodePengajuan(npsn, nomor);
  const baris = {
    npsn,
    nama_sekolah: String(school.nama_sekolah || ''),
    username: String(username).trim(),
    password_hash: passwordHash,
    nomor,
    kode_pengajuan: kodePengajuan,
    kepala_sekolah: kepalaSekolah || null,
    nip_kepala: nipKepala || null,
    bendahara: bendahara || null,
    nip_bendahara: nipBendahara || null,
    status: 'MENUNGGU',
    dibuat: new Date().toISOString()
  };
  await dbRequest('pendaftaran_menunggu', {}, { method: 'POST', body: baris });
  return baris;
}

app.get('/api/auth/pendaftaran-menunggu', async (req, res) => {
  try {
    const rows = await dbRequest('pendaftaran_menunggu', { status: 'MENUNGGU', order: 'dibuat.desc', limit: '1' });
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return res.json({ pending: false });
    return res.json({
      pending: true,
      npsn: row.npsn,
      namaSekolah: row.nama_sekolah || '',
      username: row.username,
      kodePengajuan: row.kode_pengajuan,
      dibuat: row.dibuat
    });
  } catch (e) {
    console.error('[auth/pendaftaran-menunggu]', e);
    res.status(500).json({ error: 'Gagal membaca pengajuan: ' + e.message });
  }
});

app.post('/api/auth/persetujuan', async (req, res) => {
  try {
    const kode = String((req.body || {}).kode || '').trim();
    if (!kode) return res.status(400).json({ error: 'Kode persetujuan belum diisi.', code: 'KODE_KOSONG' });

    /* Satu instalasi satu akun tetap berlaku: kalau sudah terikat, tidak ada yang perlu disetujui. */
    const ikatanSekarang = await ikatanAkun.baca();
    if (ikatanSekarang) {
      return res.status(403).json({
        code: 'REGISTRASI_DITUTUP',
        error: 'Aplikasi ini sudah terikat ke akun ' + ikatanSekarang.username + '.'
      });
    }

    const rows = await dbRequest('pendaftaran_menunggu', { status: 'MENUNGGU', order: 'dibuat.desc', limit: '1' });
    const pengajuan = Array.isArray(rows) ? rows[0] : null;
    if (!pengajuan) {
      return res.status(404).json({
        code: 'PENGAJUAN_TIDAK_ADA',
        error: 'Tidak ada pendaftaran yang menunggu persetujuan di perangkat ini. Isi formulir pendaftaran dulu.'
      });
    }

    /* NPSN dan nomor pengajuan diambil dari BASIS DATA, bukan dari isian pengguna —
     * kode yang disetujui untuk pengajuan lain harus gagal di sini. */
    const hasil = persetujuanAkun.verifyKodePersetujuan(kode, {
      npsn: pengajuan.npsn,
      nomor: pengajuan.nomor
    });
    if (!hasil.ok) {
      return res.status(400).json({ code: hasil.kodeAlasan, error: hasil.alasan });
    }

    const known = await getSchoolByNpsn(pengajuan.npsn);
    if (!known) return res.status(404).json({ code: 'NPSN_NOT_REGISTERED', error: 'NPSN pengajuan tidak ada lagi di master sekolah.' });
    const akunLama = await getSchoolUserBySchoolId(known.id);
    if (akunLama) {
      return res.status(409).json({ code: 'SCHOOL_ACCOUNT_ALREADY_EXISTS', error: 'Akun sekolah ini sudah terdaftar. Silakan login.' });
    }

    const saved = await registerSchoolAccount({
      schoolId: known.id,
      username: pengajuan.username,
      passwordHash: pengajuan.password_hash,
      namaKepala: pengajuan.kepala_sekolah,
      nipKepala: pengajuan.nip_kepala,
      namaBendahara: pengajuan.bendahara,
      nipBendahara: pengajuan.nip_bendahara
    });

    await dbRequest('pendaftaran_menunggu', { id: pengajuan.id }, {
      method: 'PATCH',
      body: { status: 'DISETUJUI', disetujui: new Date().toISOString(), kode_persetujuan: kode.slice(0, 64) }
    }).catch((e) => console.error('[auth/persetujuan][tandai]', e.message));

    const school = saved.school;
    const user = { id: saved.user.id, schoolId: school.id, npsn: school.npsn, namaSekolah: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: school.kabupaten && school.kabupaten.nama, provinsi: school.provinsi || 'Jawa Barat', username: saved.user.username, role: 'SEKOLAH', kepalaSekolah: school.nama_kepala || '', nipKepala: school.nip_kepala || '', bendahara: school.nama_bendahara || '', nipBendahara: school.nip_bendahara || '' };

    try {
      await createAuditLog({
        actorUserId: user.id,
        action: 'DESKTOP_SCHOOL_REGISTER_DISETUJUI',
        entityType: 'school',
        entityId: school.id,
        schoolId: school.id,
        metadata: {
          npsn: school.npsn,
          username: user.username,
          kode_pengajuan: pengajuan.kode_pengajuan,
          kecamatan_kode: hasil.kecamatan || null,
          /* Kode aktivasi 8 karakter berlaku selamanya ⇒ expiresAt null. */
          berlaku_sampai: hasil.expiresAt ? new Date(hasil.expiresAt).toISOString() : null,
          source: 'desktop-offline'
        }
      });
    } catch (auditError) {
      console.error('[auth/persetujuan][audit]', auditError.message);
    }

    try { await ikatanAkun.ikat(user); } catch (ikatanError) { console.error('[auth/persetujuan][ikatan]', ikatanError.message); }
    setSession(res, user);
    return res.json({ registered: true, authenticated: true, disetujui: true, sisaHari: hasil.sisaHari, user });
  } catch (e) {
    const code = String((e && e.message) || '');
    if (code === 'USERNAME_ALREADY_USED') return res.status(409).json({ error: 'Username/email sudah dipakai sekolah lain.', code });
    if (code === 'SCHOOL_ACCOUNT_ALREADY_EXISTS') return res.status(409).json({ error: 'Akun sekolah ini sudah terdaftar. Silakan login.', code });
    console.error('[auth/persetujuan]', e);
    res.status(500).json({ error: 'Persetujuan gagal diproses: ' + e.message });
  }
});

function getCurrentUser(req) {
  const session = getSession(req);
  return session && session.user ? session.user : null;
}
function isSchoolRole(user) {
  return Boolean(user && ['USER', 'SEKOLAH'].includes(user.role));
}
function isAdminRole(user) {
  return Boolean(user && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(user.role));
}
function requireRole(...roles) {
  return (req, res, next) => {
    const user = getCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
    if (!roles.includes(user.role)) return res.status(403).json({ error: 'Role tidak memiliki akses ke endpoint ini.', code: 'ROLE_FORBIDDEN' });
    req.currentUser = user;
    next();
  };
}
function requireSuperAdmin(req, res, next) {
  return requireRole('SUPER_ADMIN')(req, res, next);
}
function requireSchoolSelf(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Endpoint ini khusus akun sekolah.', code: 'ROLE_FORBIDDEN' });
  const requestedNpsn = String(req.query.npsn || req.body?.npsn || req.body?.meta?.npsn || '').trim();
  if (requestedNpsn && requestedNpsn !== String(user.npsn || '').trim()) {
    return res.status(403).json({ error: 'Akun sekolah hanya boleh mengakses NPSN sendiri.', code: 'SCHOOL_SCOPE_FORBIDDEN' });
  }
  req.currentUser = user;
  next();
}
function quotaEnforcementEnabled() {
  return String(process.env.BOSP_ENFORCE_LIFETIME_QUOTA || '').trim().toLowerCase() === 'true';
}
// Jatah unduh akun FREE tidak semuanya sama (keputusan pemilik 2026-09-12):
//   Excel BKU, PAJAK & BHP  -> 3x seumur hidup (jatah tersendiri)
//   Template lengkap, PDF   -> jatah unduh yang lama, batas 1x seumur hidup (tetap berlaku)
//
// Pemetaan ini sengaja diletakkan DI SINI, bukan di dalam rutenya, karena ketiga rute
// unduhan tab UNDUH sudah DIKUNCI di zona beku dan tidak boleh disentuh lagi. Dengan cara
// ini kode rute tetap sama persis, sementara arti jatahnya sudah benar.
const QUOTA_ACTION_BY_PATH = {
  '/api/export-excel': 'DOWNLOAD_EXCEL'
};

function quotaActionFor(req, action) {
  if (String(action || '').toUpperCase() !== 'DOWNLOAD') return action;
  const raw = String((req && (req.path || req.originalUrl || req.url)) || '');
  const jalur = raw.split('?')[0];
  return QUOTA_ACTION_BY_PATH[jalur] || action;
}

async function consumeActionQuota(req, action) {
  if (!quotaEnforcementEnabled()) return { allowed: true, bypass: true };
  const user = req.currentUser || getCurrentUser(req);
  // SEMENTARA atas keputusan pemilik 2026-09-20: sesi akun sekolah belum punya id pengguna basis
  // data, jadi jatahnya belum bisa dicatat. Akun sekolah DILEWATKAN tanpa pencatatan sampai
  // identitas kuota sekolah selesai, supaya sekolah tidak terkunci 503 saat penegakan dinyalakan.
  // Cabang ini tidak menulis apa pun. Akun non-sekolah tanpa id tetap ditolak 503 seperti semula.
  if (user && isSchoolRole(user) && !user.id) return { allowed: true, bypass: true, reason: 'SCHOOL_IDENTITY_PENDING' };
  if (!user || !user.id || !supabaseConfigured()) {
    const error = new Error('Quota belum dapat diverifikasi.'); error.status = 503; error.code = 'QUOTA_UNAVAILABLE'; throw error;
  }
  const jatah = quotaActionFor(req, action);
  const raw = await consumeLifetimeQuota(user.id, jatah);
  const result = lifetimeQuota.assertQuotaResult(raw, jatah);
  if (!result.allowed) {
    const error = new Error(
      jatah === 'UPLOAD' ? 'Jatah upload Free sudah digunakan.'
        : jatah === 'DOWNLOAD_EXCEL' ? `Jatah unduh Excel Free (${lifetimeQuota.FREE_EXCEL_DOWNLOAD_LIMIT}x seumur hidup) sudah habis.`
          : 'Jatah unduh Free sudah digunakan.'
    );
    error.status = 402;
    error.code = jatah === 'UPLOAD' ? 'FREE_UPLOAD_LIMIT'
      : jatah === 'DOWNLOAD_EXCEL' ? 'FREE_EXCEL_DOWNLOAD_LIMIT'
        : 'FREE_DOWNLOAD_LIMIT';
    throw error;
  }
  return result;
}
function requireSchoolUpload(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Upload PDF hanya tersedia untuk akun sekolah.', code: 'ROLE_FORBIDDEN' });
  req.currentUser = user;
  next();
}
function requireRegionalUpload(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (user.role !== 'ADMIN_KECAMATAN') return res.status(403).json({ error: 'Upload multi-file hanya tersedia untuk Admin Kecamatan.', code: 'ROLE_FORBIDDEN' });
  if (!user.kecamatanId) return res.status(403).json({ error: 'Scope kecamatan akun tidak tersedia.', code: 'REGIONAL_SCOPE_REQUIRED' });
  req.currentUser = user;
  next();
}
function requireRegionalRead(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isAdminRole(user)) return res.status(403).json({ error: 'Akses admin wilayah diperlukan.', code: 'ROLE_FORBIDDEN' });
  // Admin regional hanya boleh mengakses endpoint yang berscope wilayahnya sendiri;
  // viewer global/master tetap ditolak (lihat requireScopedSheetViewer).
  if (user.role === 'ADMIN_KECAMATAN' && !user.kecamatanId) {
    return res.status(403).json({ error: 'Scope kecamatan akun tidak tersedia.', code: 'REGIONAL_SCOPE_REQUIRED' });
  }
  if (user.role === 'ADMIN_KABUPATEN' && !user.kabupatenId) {
    return res.status(403).json({ error: 'Scope kabupaten akun tidak tersedia.', code: 'REGIONAL_SCOPE_REQUIRED' });
  }
  req.currentUser = user;
  next();
}
/* ========== KELOLA AKUN ADMIN KECAMATAN (usulan no. 4) ==========
 * Satu layar untuk admin kecamatan: lihat sekolah di wilayahnya beserta status akunnya,
 * setujui/tolak pendaftaran yang menunggu, aktif/nonaktifkan akun, beri sandi sementara,
 * dan lepas ikatan perangkat.
 *
 * Aturan wilayah dipegang lib/akun-kecamatan.js: setiap akun yang diubah WAJIB
 * sekolahnya berada di kecamatanId milik SESI (tidak pernah dari isian pengguna).
 * Akun di luar wilayah dijawab 404 — sama seperti akun yang tidak ada, supaya admin
 * kecamatan lain tidak bisa memancing keberadaan akun lewat kode status.
 * Rute ini tidak menyentuh jalur unduhan/mapping (zona beku). */
const akunKecamatan = require('./lib/akun-kecamatan');

function requireKelolaAkunKecamatan(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (user.role !== 'ADMIN_KECAMATAN') {
    return res.status(403).json({ error: 'Kelola Akun hanya untuk Admin Kecamatan.', code: 'ROLE_FORBIDDEN' });
  }
  if (!user.kecamatanId) {
    return res.status(403).json({ error: 'Scope kecamatan akun tidak tersedia.', code: 'REGIONAL_SCOPE_REQUIRED' });
  }
  req.currentUser = user;
  next();
}

/* Sandi sementara: mudah dibacakan lewat telepon (tanpa 0/O dan 1/I) tapi tetap acak. */
function buatSandiSementara() {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const angka = '23456789';
  const ambil = (sumber, n) => Array.from({ length: n }, () => sumber[crypto.randomInt(sumber.length)]).join('');
  return 'Bosp-' + ambil(angka, 4) + '-' + ambil(huruf, 4);
}

app.get('/api/kecamatan/akun', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const user = req.currentUser;
    const data = await akunKecamatan.daftarAkun(user.kecamatanId);
    const wilayah = await getRegionNames({ kecamatanId: user.kecamatanId, kabupatenId: user.kabupatenId });
    return res.json({ ok: true, wilayah, ...data });
  } catch (e) {
    console.error('[kecamatan/akun]', e);
    res.status(500).json({ error: 'Gagal memuat daftar akun: ' + e.message });
  }
});

app.post('/api/kecamatan/akun/:id/aktif', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const target = await akunKecamatan.cariAkunWilayah(req.currentUser.kecamatanId, req.params.id);
    if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan di wilayah Anda.', code: 'AKUN_TIDAK_ADA' });
    const aktif = Boolean((req.body || {}).aktif);
    const rows = await dbRequest('users', { id: 'eq.' + target.akun.id }, { method: 'PATCH', body: { active: aktif ? 1 : 0 } });
    const hasil = Array.isArray(rows) ? rows[0] : rows;
    createAuditLog({
      actorUserId: req.currentUser.id || req.currentUser.adminId || null,
      action: aktif ? 'KECAMATAN_AKUN_DIAKTIFKAN' : 'KECAMATAN_AKUN_DINONAKTIFKAN',
      entityType: 'user',
      entityId: target.akun.id,
      schoolId: target.sekolah.id,
      metadata: { npsn: target.sekolah.npsn, username: target.akun.username, kecamatan_id: req.currentUser.kecamatanId, source: 'desktop-offline' }
    }).catch(() => null);
    return res.json({ ok: true, akun: { id: target.akun.id, username: target.akun.username, aktif: Boolean(hasil && Number(hasil.active) === 1) } });
  } catch (e) {
    console.error('[kecamatan/akun/aktif]', e);
    res.status(500).json({ error: 'Gagal mengubah status akun: ' + e.message });
  }
});

app.post('/api/kecamatan/akun/:id/sandi-sementara', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const target = await akunKecamatan.cariAkunWilayah(req.currentUser.kecamatanId, req.params.id);
    if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan di wilayah Anda.', code: 'AKUN_TIDAK_ADA' });
    const sandi = buatSandiSementara();
    /* must_change_password = 1: sandi ini hanya untuk masuk sekali, sekolah wajib
     * menggantinya sendiri — admin tidak perlu tahu sandi permanen sekolah. */
    await dbRequest('users', { id: 'eq.' + target.akun.id }, {
      method: 'PATCH',
      body: { password_hash: await hashPassword(sandi), must_change_password: 1 }
    });
    createAuditLog({
      actorUserId: req.currentUser.id || req.currentUser.adminId || null,
      action: 'KECAMATAN_SANDI_SEMENTARA',
      entityType: 'user',
      entityId: target.akun.id,
      schoolId: target.sekolah.id,
      metadata: { npsn: target.sekolah.npsn, username: target.akun.username, kecamatan_id: req.currentUser.kecamatanId, source: 'desktop-offline' }
    }).catch(() => null);
    return res.json({
      ok: true,
      username: target.akun.username,
      sandiSementara: sandi,
      catatan: 'Sampaikan sandi ini ke sekolah. Saat login, sekolah diminta membuat sandi baru.'
    });
  } catch (e) {
    console.error('[kecamatan/akun/sandi]', e);
    res.status(500).json({ error: 'Gagal membuat sandi sementara: ' + e.message });
  }
});

app.post('/api/kecamatan/akun/:id/lepas-ikatan', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const target = await akunKecamatan.cariAkunWilayah(req.currentUser.kecamatanId, req.params.id);
    if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan di wilayah Anda.', code: 'AKUN_TIDAK_ADA' });
    const sekarang = await ikatanAkun.baca();
    if (!sekarang) return res.status(409).json({ error: 'Perangkat ini belum terikat ke akun mana pun.', code: 'DEVICE_NOT_BOUND' });
    if (String(sekarang.username || '').toLowerCase() !== String(target.akun.username || '').toLowerCase()) {
      return res.status(409).json({
        error: 'Perangkat ini terikat ke akun ' + sekarang.username + ', bukan akun yang dipilih.',
        code: 'IKATAN_AKUN_LAIN'
      });
    }
    await ikatanAkun.lepas();
    createAuditLog({
      actorUserId: req.currentUser.id || req.currentUser.adminId || null,
      action: 'KECAMATAN_LEPAS_IKATAN_PERANGKAT',
      entityType: 'user',
      entityId: target.akun.id,
      schoolId: target.sekolah.id,
      metadata: { npsn: target.sekolah.npsn, username: target.akun.username, kecamatan_id: req.currentUser.kecamatanId, source: 'desktop-offline' }
    }).catch(() => null);
    return res.json({ ok: true, dilepas: true, username: target.akun.username });
  } catch (e) {
    console.error('[kecamatan/akun/lepas-ikatan]', e);
    res.status(500).json({ error: 'Gagal melepas ikatan perangkat: ' + e.message });
  }
});

app.post('/api/kecamatan/pengajuan/:id/setujui', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const found = await akunKecamatan.cariPengajuanWilayah(req.currentUser.kecamatanId, req.params.id);
    if (!found) return res.status(404).json({ error: 'Pengajuan tidak ditemukan di wilayah Anda.', code: 'PENGAJUAN_TIDAK_ADA' });
    const { pengajuan, sekolah } = found;
    if (String(pengajuan.status || '').toUpperCase() !== 'MENUNGGU') {
      return res.status(409).json({ error: 'Pengajuan ini sudah diputus sebelumnya.', code: 'PENGAJUAN_SUDAH_DIPUTUS' });
    }
    const akunLama = await getSchoolUserBySchoolId(sekolah.id);
    if (akunLama) {
      return res.status(409).json({ error: 'Sekolah ini sudah punya akun. Gunakan sandi sementara bila sekolah lupa sandi.', code: 'SCHOOL_ACCOUNT_ALREADY_EXISTS' });
    }
    const saved = await registerSchoolAccount({
      schoolId: sekolah.id,
      username: pengajuan.username,
      passwordHash: pengajuan.password_hash,
      namaKepala: pengajuan.kepala_sekolah,
      nipKepala: pengajuan.nip_kepala,
      namaBendahara: pengajuan.bendahara,
      nipBendahara: pengajuan.nip_bendahara
    });
    await dbRequest('pendaftaran_menunggu', { id: pengajuan.id }, {
      method: 'PATCH',
      body: { status: 'DISETUJUI', disetujui: new Date().toISOString(), kode_persetujuan: 'KECAMATAN:' + String(req.currentUser.username || '') }
    });
    createAuditLog({
      actorUserId: req.currentUser.id || req.currentUser.adminId || null,
      action: 'KECAMATAN_SETUJUI_PENDAFTARAN',
      entityType: 'school',
      entityId: sekolah.id,
      schoolId: sekolah.id,
      metadata: { npsn: sekolah.npsn, username: pengajuan.username, kode_pengajuan: pengajuan.kode_pengajuan, kecamatan_id: req.currentUser.kecamatanId, source: 'desktop-offline' }
    }).catch(() => null);
    return res.json({ ok: true, disetujui: true, akun: { id: saved.user.id, username: saved.user.username }, npsn: sekolah.npsn, namaSekolah: sekolah.nama_sekolah });
  } catch (e) {
    const code = String((e && e.message) || '');
    if (code === 'USERNAME_ALREADY_USED') return res.status(409).json({ error: 'Username/email sudah dipakai sekolah lain.', code });
    if (code === 'SCHOOL_ACCOUNT_ALREADY_EXISTS') return res.status(409).json({ error: 'Sekolah ini sudah punya akun.', code });
    console.error('[kecamatan/pengajuan/setujui]', e);
    res.status(500).json({ error: 'Gagal menyetujui pengajuan: ' + e.message });
  }
});

app.post('/api/kecamatan/pengajuan/:id/tolak', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const found = await akunKecamatan.cariPengajuanWilayah(req.currentUser.kecamatanId, req.params.id);
    if (!found) return res.status(404).json({ error: 'Pengajuan tidak ditemukan di wilayah Anda.', code: 'PENGAJUAN_TIDAK_ADA' });
    if (String(found.pengajuan.status || '').toUpperCase() !== 'MENUNGGU') {
      return res.status(409).json({ error: 'Pengajuan ini sudah diputus sebelumnya.', code: 'PENGAJUAN_SUDAH_DIPUTUS' });
    }
    const alasan = String((req.body || {}).alasan || '').trim().slice(0, 240) || null;
    await dbRequest('pendaftaran_menunggu', { id: found.pengajuan.id }, {
      method: 'PATCH',
      body: { status: 'DITOLAK', disetujui: new Date().toISOString(), kode_persetujuan: alasan }
    });
    createAuditLog({
      actorUserId: req.currentUser.id || req.currentUser.adminId || null,
      action: 'KECAMATAN_TOLAK_PENDAFTARAN',
      entityType: 'school',
      entityId: found.sekolah.id,
      schoolId: found.sekolah.id,
      metadata: { npsn: found.sekolah.npsn, username: found.pengajuan.username, alasan, kecamatan_id: req.currentUser.kecamatanId, source: 'desktop-offline' }
    }).catch(() => null);
    return res.json({ ok: true, ditolak: true, npsn: found.sekolah.npsn });
  } catch (e) {
    console.error('[kecamatan/pengajuan/tolak]', e);
    res.status(500).json({ error: 'Gagal menolak pengajuan: ' + e.message });
  }
});

function requireSchoolPayloadSelf(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (user.role === 'SUPER_ADMIN') { req.currentUser = user; return next(); }
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Endpoint ini hanya untuk sekolah sendiri atau Super Admin.', code: 'ROLE_FORBIDDEN' });
  const requestedNpsn = String(req.query.npsn || req.body?.npsn || req.body?.meta?.npsn || '').trim();
  if (!requestedNpsn) return res.status(403).json({ error: 'NPSN scope wajib pada payload sekolah.', code: 'SCHOOL_SCOPE_REQUIRED' });
  if (requestedNpsn !== String(user.npsn || '').trim()) {
    return res.status(403).json({ error: 'Payload hanya boleh berisi NPSN sekolah sendiri.', code: 'SCHOOL_SCOPE_FORBIDDEN' });
  }
  req.currentUser = user;
  next();
}
/* Ekspor paket memakai schoolId dari SESI, bukan dari body — supaya akun sekolah
 * tidak bisa mengemas data sekolah lain jadi berkas. */
function requireSchoolSession(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Ekspor paket hanya tersedia untuk akun sekolah.', code: 'ROLE_FORBIDDEN' });
  if (!user.schoolId) return res.status(403).json({ error: 'Sesi ini tidak terikat ke sekolah mana pun.', code: 'SCHOOL_SCOPE_REQUIRED' });
  req.currentUser = user;
  next();
}
/* Status & aktivasi perangkat boleh dibuka akun sekolah DAN admin.
 *
 * Alasannya (keputusan pemilik 2026-12-12): akun admin tidak lagi terikat
 * perangkat, tetapi tetap perlu bisa memakai musik di laptopnya sendiri. Jalur
 * yang dipakai sama dengan sekolah — kode aktivasi 8 karakter, lalu menunggu
 * persetujuan kecamatan — jadi pintunya pun sama, bukan pintu kedua yang lebih
 * longgar. Bedanya hanya satu: admin harus menyebut NPSN sekolah yang jadi
 * pangkal kodenya, karena akun admin tidak punya NPSN sendiri. */
function requireSchoolOrAdminSession(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isSchoolRole(user) && !isAdminRole(user)) {
    return res.status(403).json({ error: 'Endpoint ini hanya untuk akun sekolah atau admin.', code: 'ROLE_FORBIDDEN' });
  }
  if (isSchoolRole(user) && !user.schoolId) {
    return res.status(403).json({ error: 'Sesi ini tidak terikat ke sekolah mana pun.', code: 'SCHOOL_SCOPE_REQUIRED' });
  }
  req.currentUser = user;
  next();
}
function requireSchoolOrSuperAdmin(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (user.role === 'SUPER_ADMIN') { req.currentUser = user; return next(); }
  return requireSchoolSelf(req, res, next);
}
function requireScopedSheetViewer(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  const name = decodeURIComponent(String(req.params.name || '')).trim().toUpperCase();
  if (name === 'DAFTAR SEKOLAH' || name === 'KODE REKENING') {
    if (user.role !== 'SUPER_ADMIN') return res.status(403).json({ error: 'Master sistem hanya dapat diakses Super Admin.', code: 'MASTER_FORBIDDEN' });
  }
  if (user.role === 'SUPER_ADMIN') { req.currentUser = user; return next(); }
  if (isAdminRole(user)) {
    if (user.role === 'ADMIN_KECAMATAN' && !user.kecamatanId) return res.status(403).json({ error: 'Scope kecamatan akun tidak tersedia.', code: 'REGIONAL_SCOPE_REQUIRED' });
    if (user.role === 'ADMIN_KABUPATEN' && !user.kabupatenId) return res.status(403).json({ error: 'Scope kabupaten akun tidak tersedia.', code: 'REGIONAL_SCOPE_REQUIRED' });
    req.currentUser = user;
    req.regionalSheetScope = { kecamatanId: user.kecamatanId || null, kabupatenId: user.kabupatenId || null, regionalRole: user.role };
    return next();
  }
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Role tidak memiliki akses viewer.', code: 'ROLE_FORBIDDEN' });
  const requestedNpsn = String(req.query.npsn || '').trim();
  if (!requestedNpsn) return res.status(403).json({ error: 'NPSN scope wajib untuk akun sekolah.', code: 'SCHOOL_SCOPE_REQUIRED' });
  if (requestedNpsn !== String(user.npsn || '').trim()) return res.status(403).json({ error: 'Akun sekolah hanya boleh mengakses NPSN sendiri.', code: 'SCHOOL_SCOPE_FORBIDDEN' });
  req.currentUser = user;
  next();
}
function getAdminSession(req) {
  const user = getCurrentUser(req);
  if (!isAdminRole(user)) return null;
  return user;
}
function adminCanReview(admin, request) {
  if (admin.role === 'SUPER_ADMIN') return true;
  if (admin.role === 'ADMIN_KABUPATEN') return String(admin.kabupatenId || '') === String(request.kabupaten_id || '');
  return admin.role === 'ADMIN_KECAMATAN' && String(admin.kecamatanId || '') === String(request.kecamatan_id || '');
}
app.get('/api/admin/email-reset-requests', async (req, res) => {
  try {
    const admin = getAdminSession(req);
    if (!admin) return res.status(403).json({ error: 'Akses admin diperlukan.' });
    const filters = admin.role === 'SUPER_ADMIN' ? {} : admin.role === 'ADMIN_KECAMATAN' ? { kecamatanId: admin.kecamatanId } : { kabupatenId: admin.kabupatenId };
    const requests = await listEmailResetRequests(filters);
    res.json({ requests });
  } catch (e) {
    console.error('[admin/email-reset-requests]', e);
    res.status(500).json({ error: 'Daftar pengajuan tidak dapat dimuat.' });
  }
});
app.post('/api/admin/email-reset-requests/:id/approve', async (req, res) => {
  try {
    const admin = getAdminSession(req);
    if (!admin) return res.status(403).json({ error: 'Akses admin diperlukan.' });
    const request = await getEmailResetRequestById(req.params.id);
    if (!request || !adminCanReview(admin, request)) return res.status(404).json({ error: 'Pengajuan tidak ditemukan.' });
    if (request.status !== 'PENDING') return res.status(409).json({ error: 'Pengajuan sudah diproses.' });
    if (request.target_user_id) {
      const result = await approveEmailResetRequest(request.id, admin.id);
      return res.json({ approved: true, result });
    }
    const schoolRows = await getSchoolRows();
    const row = schoolRows.find(item => item.r === Number(request.legacy_sheet_row));
    if (!row) return res.status(409).json({ error: 'Baris akun lama tidak ditemukan.' });
    await applyEdits('DAFTAR SEKOLAH', { ['P' + row.r]: request.new_email }, [], CURRENT_XLSX, CURRENT_XLSX);
    await updateEmailResetRequest(request.id, { status: 'APPROVED', reviewed_by: admin.id, reviewed_at: new Date().toISOString() });
    await createAuditLog({ actorUserId: admin.id, action: 'APPROVE_EMAIL_RESET', entityType: 'email_reset_request', entityId: request.id, schoolId: request.school_id, metadata: { new_email: request.new_email, legacy_sheet_row: row.r } });
    res.json({ approved: true, result: { id: request.id, status: 'APPROVED' } });
  } catch (e) {
    console.error('[admin/email-reset-approve]', e);
    res.status(500).json({ error: 'Persetujuan reset email gagal.' });
  }
});
app.post('/api/admin/email-reset-requests/:id/reject', async (req, res) => {
  try {
    const admin = getAdminSession(req);
    if (!admin) return res.status(403).json({ error: 'Akses admin diperlukan.' });
    const request = await getEmailResetRequestById(req.params.id);
    if (!request || !adminCanReview(admin, request)) return res.status(404).json({ error: 'Pengajuan tidak ditemukan.' });
    const result = await rejectEmailResetRequest(request.id, admin.id, req.body && req.body.note);
    res.json({ rejected: true, result });
  } catch (e) {
    console.error('[admin/email-reset-reject]', e);
    res.status(500).json({ error: 'Penolakan reset email gagal.' });
  }
});
/* ===== Endpoint regional berscope (Admin Kecamatan / Kabupaten) =====
 * Basis: Supabase master wilayah (kabupaten → kecamatan → schools).
 * Transaksi BKU/BHP belum di Supabase (Fase 3), jadi rekap tahap ini berbasis
 * master sekolah/wilayah, bukan agregat transaksi.
 */
function regionScopeFor(user) {
  if (user.role === 'ADMIN_KECAMATAN') return { kecamatanId: user.kecamatanId };
  if (user.role === 'ADMIN_KABUPATEN') return { kabupatenId: user.kabupatenId };
  return {}; // SUPER_ADMIN: seluruh wilayah
}
async function activePeriodForAdmin(user) {
  if (!user) return null;
  if (user.role === 'ADMIN_KECAMATAN') return getActiveAdminPeriod({ kecamatanId: user.kecamatanId });
  if (user.role === 'ADMIN_KABUPATEN') return getActiveAdminPeriod({ kabupatenId: user.kabupatenId });
  return null;
}
/* Desktop dipasang per sekolah: tidak ada admin yang bisa menetapkan periode lebih dulu.
 * Karena itu periode mengikuti ISI BERKAS saat belum ada admin yang mengunci, kecuali
 * BOSP_PERIOD_GATE=strict (meniru perilaku versi daring).
 *   auto   : periode data dipakai & dijadikan periode aktif sekolah tersebut
 *   strict : unggahan ditolak kalau periode data != periode aktif admin
 */
function periodGateMode() {
  return String(process.env.BOSP_PERIOD_GATE || '').toLowerCase() === 'strict' ? 'strict' : 'auto';
}

async function alignPeriodForSchool(school, groups) {
  const daftar = Array.isArray(groups) ? groups : [];
  if (!daftar.length) return null;
  const kunci = new Set(daftar.map(g => Number(g.year) + '-S' + Number(g.semester)));
  if (kunci.size > 1) {
    const error = new Error('Satu berkas memuat lebih dari satu periode (' + [...kunci].join(', ') + '). Pisahkan berkasnya per semester.');
    error.status = 422;
    error.code = 'PERIOD_MIXED_IN_FILE';
    throw error;
  }
  const g = daftar[0];
  const period = await getOrCreatePeriod({ tahunAnggaran: Number(g.year), semester: Number(g.semester), namaPeriode: `Semester ` + (Number(g.semester) === 1 ? 'I' : 'II') + ` ` + Number(g.year) });
  if (!period || !period.id) return null;
  const scope = school && school.kecamatan_id
    ? { kecamatanId: school.kecamatan_id }
    : { kabupatenId: school && school.kecamatan && school.kecamatan.kabupaten_id };
  if (!scope.kecamatanId && !scope.kabupatenId) return period;
  await setActiveAdminPeriod({ ...scope, periodeId: period.id, tanggalMulai: null, tanggalAkhir: null, userId: null });
  try {
    await createAuditLog({ action: 'PERIOD_AUTO_SET', entityType: 'bosp_periods', entityId: period.id, schoolId: (school && school.id) || null, metadata: { nama: period.nama_periode || null, sumber: 'desktop-auto' } });
  } catch (_) {}
  return period;
}

async function activePeriodForSchool(school) {
  if (!school) return null;
  const kecamatanPeriod = await getActiveAdminPeriod({ kecamatanId: school.kecamatan_id });
  if (kecamatanPeriod) return kecamatanPeriod;
  return getActiveAdminPeriod({ kabupatenId: school.kecamatan && school.kecamatan.kabupaten_id });
}

async function loadSchoolArkasFromDb(school, periode) {
  if (!school || !periode || !supabaseConfigured()) return null;
  const dataset = await getSchoolArkasDataset({ schoolId: school.id, periodeId: periode.id });
  if (!dataset || !Array.isArray(dataset.rows)) return null;
  return { rows: dataset.rows, filename: dataset.source_filename || null, meta: { npsn: school.npsn, namaSekolah: school.nama_sekolah }, dataset };
}

async function loadSchoolDbPayload(npsn, { periodId = null, required = true, forRkasExport = false } = {}) {
  if (!supabaseConfigured()) {
    if (required) {
      const error = new Error('Supabase belum dikonfigurasi sebagai sumber transaksi DB-first.');
      error.status = 503; error.code = 'DB_FIRST_UNAVAILABLE'; throw error;
    }
    return null;
  }
  const school = await getSchoolByNpsn(npsn);
  if (!school) {
    const error = new Error('NPSN sekolah tidak ditemukan pada master Supabase.');
    error.status = 404; error.code = 'SCHOOL_NOT_FOUND'; throw error;
  }
  let period = null;
  if (periodId) {
    const periods = await listPeriods();
    period = (Array.isArray(periods) ? periods : []).find(item => String(item.id) === String(periodId)) || null;
  } else {
    period = await activePeriodForSchool(school);
  }
  if (!period) {
    const error = new Error('Periode aktif sekolah belum ditentukan.');
    error.status = 428; error.code = 'ACTIVE_PERIOD_NOT_CONFIGURED'; throw error;
  }
  const payload = await getSchoolTransactionPayload({ school, periode: period });
  payload.adminPeriod = period;
  payload.derivedSnapshot = payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot || null;
  const scopedAdminPeriod = await activePeriodForSchool(school);
  if (scopedAdminPeriod && scopedAdminPeriod.tanggal_mulai && scopedAdminPeriod.tanggal_akhir) payload.adminPeriod = scopedAdminPeriod;
  payload.metadata = payload.datasets && payload.datasets[0] && payload.datasets[0].metadata || {};
  payload.meta = {
    ...payload.meta,
    npsn: school.npsn,
    namaSekolah: school.nama_sekolah,
    kecamatan: school.kecamatan && school.kecamatan.nama,
    kabupaten: school.kabupaten && school.kabupaten.nama,
    provinsi: school.provinsi || 'Jawa Barat',
      sumberDana: canonicalSourceFund(payload.meta || {}, payload.metadata || {})
    };
    // HANYA jalur unduh Excel tab RKAS yang membutuhkan RKAS + alamat.
    //
    // Sebabnya: penulis berkas RKAS (lib/xlsx-ops.js exportArkas) membaca `payload.arkas`,
    // sedangkan pemuat berbasis basis data ini tidak pernah mengisinya — hanya BKU dan BHP.
    // Akibatnya hasil unduh RKAS keluar tanpa satu pun baris data.
    //
    // Tiga unduhan tab UNDUH (export-excel, export-pdf, export-full) sengaja TIDAK memakai
    // opsi ini, supaya kiriman mereka tetap sama persis seperti sebelumnya. Jalur itu sudah
    // 100% jadi dan dikunci di zona beku.
    if (forRkasExport) {
      payload.meta.alamat = school.alamat || '';
      const arkas = await loadSchoolArkasFromDb(school, period);
      payload.arkas = arkas ? arkas.rows : [];
      payload.arkasMeta = arkas ? arkas.meta : {};
      payload.arkasFile = arkas && arkas.filename;
    }
    return payload;
  }

/* Payload hasil UPLOAD terakhir yang BELUM disinkronkan (permintaan pemilik 2026-11-24).
 *
 * Sejak DB-first dipasang, unduhan selalu membaca database sehingga sekolah harus Sinkron
 * lebih dulu. Pemilik meminta tab UNDUH (Excel & PDF) memakai hasil upload terakhir walau
 * belum sinkron — TANPA mengubah Template Lengkap (yang tetap DB-only, karena /api/export-full
 * TIDAK mengirim opsi preferStaged).
 *
 * Batas yang dijaga:
 *   - hanya sesi PEMILIK data itu sendiri (entry staging disimpan per sesi, localOnly),
 *   - hanya bila NPSN entry sama dengan NPSN akun yang login,
 *   - hanya entry yang BELUM published (kalau sudah sinkron, database yang dipakai),
 *   - identitas sekolah (nama, kecamatan) tetap diambil dari master Supabase.
 */
async function payloadFromStagedUpload(req, npsn) {
  if (!supabaseConfigured()) return null;
  const entry = getLatestPayloadEntry(npsn, payloadOwnerKey(req), false);
  if (!entry || entry.published || !entry.payload) return null;
  const school = await getSchoolByNpsn(npsn);
  if (!school) return null;
  const payload = { ...entry.payload };
  payload.meta = {
    ...(payload.meta || {}),
    npsn: school.npsn,
    namaSekolah: school.nama_sekolah,
    kecamatan: school.kecamatan && school.kecamatan.nama,
    kabupaten: school.kabupaten && school.kabupaten.nama,
    provinsi: school.provinsi || 'Jawa Barat',
    sumberDana: canonicalSourceFund(payload.meta || {}, payload.metadata || {})
  };
  payload.metadata = { ...(payload.metadata || {}) };
  payload.adminPeriod = payload.adminPeriod || (await activePeriodForSchool(school)) || null;
  return payload;
}

async function resolveSchoolExportPayload(req, body = {}, { forRkasExport = false, preferStaged = false } = {}) {
  // Fixture/test mode tetap boleh memakai payload lokal; production sekolah wajib DB-first.
  if (process.env.BOSP_TEST_MODE === 'true') return body;
  const user = req.currentUser || {};
  const npsn = String(user.npsn || body.npsn || body.meta && body.meta.npsn || '').trim();
  // Excel & PDF boleh memakai hasil upload terakhir yang belum disinkronkan.
  if (preferStaged && npsn && !isAdminRole(user)) {
    const staged = await payloadFromStagedUpload(req, npsn);
    if (staged) return staged;
  }
  const periodId = user.role === 'SUPER_ADMIN' ? (body.periodeId || null) : null;
  return loadSchoolDbPayload(npsn, { periodId, forRkasExport });
}

function schoolFullExportFilename(payload = {}) {
  const info = periodeResolver.resolve({ bku: payload.bku || [], bhp: payload.bhp || [] });
  let semester = '';
  let year = '';
  if (info.valid && info.tahun) {
    year = String(info.tahun);
    semester = info.semester && info.semester.length === 1 ? String(info.semester[0]) : '';
  } else {
    const match = String(payload.periode || '').match(/^(\d{4})-S([12])/i);
    if (match) { year = match[1]; semester = match[2] === '1' ? 'I' : 'II'; }
  }
  const periodLabel = semester && year ? `Semester ${semester} ${year}` : year ? `Semester ${year}` : 'Semester';
  const schoolName = String(payload.meta && payload.meta.namaSekolah || payload.meta && payload.meta.nama_sekolah || 'Sekolah').trim();
    const safeName = schoolName.replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim() || 'Sekolah';
    return `Kertas Kerja ${periodLabel} ${safeName}.xlsx`;
  }

  // Nama berkas unduhan RKAS mengikuti sekolah yang mengunduh (permintaan pemilik 2026-09-12):
  // "RKAS SDN PANTIWINAYA.xlsx", bukan lagi nama generik yang sama untuk semua sekolah.
  function rkasExportFilename(payload = {}) {
    const schoolName = String(
      payload.meta && (payload.meta.namaSekolah || payload.meta.nama_sekolah)
      || payload.meta && payload.meta.npsn
      || ''
    ).trim();
    const safeName = schoolName.replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim();
    return `RKAS ${safeName || 'Sekolah'}.xlsx`;
  }

function adminExportModesForRole(role) {
  // Keputusan pemilik 2026-09-17 (keputusan 79): mode unduh "1 KABUPATEN" DIHAPUS.
  // Tombolnya dibangun di sisi browser dari daftar ini (public/app.js:3112), jadi
  // menghapusnya di sini cukup untuk menghilangkan tombolnya — tanpa menyentuh
  // berkas maupun region zona beku, dan TANPA mengubah hasil unduhan yang berlaku.
  // Mode "1 KECAMATAN" tetap ada untuk Admin Kecamatan dan Admin Kabupaten.
  // Cakupan kabupaten "1 kecamatan per waktu" (keputusan 76) tetap DITUNDA.
  if (role === 'ADMIN_KECAMATAN') return ['SCHOOL', 'KECAMATAN'];
  if (role === 'ADMIN_KABUPATEN') return ['KECAMATAN'];
  if (role === 'SUPER_ADMIN') return ['SCHOOL', 'KECAMATAN'];
  return [];
}

function adminExportModeLabel(mode) {
  return mode === 'SCHOOL' ? 'PER SEKOLAH' : mode === 'KECAMATAN' ? '1 KECAMATAN' : '1 KABUPATEN';
}

function adminSemesterLabel(payload = {}) {
  // Periode eksplisit (dari master periode, bukan tebakan tanggal) menang lebih dulu:
  // nama berkas harus menyebut periode datanya, bukan periode aktif pengaturan admin.
  const eksplisit = String(payload.periode || '').match(/^(\d{4})-S([12])/i);
  if (eksplisit) return `Semester ${eksplisit[2] === '1' ? 'I' : 'II'} ${eksplisit[1]}`;
  const adminRows = payload.adminPeriod && payload.adminPeriod.tanggal_mulai && payload.adminPeriod.tanggal_akhir
    ? [{ tanggal: String(payload.adminPeriod.tanggal_mulai).slice(0, 10).split('-').reverse().join('-') }, { tanggal: String(payload.adminPeriod.tanggal_akhir).slice(0, 10).split('-').reverse().join('-') }]
    : null;
  const info = periodeResolver.resolve({ bku: adminRows || payload.bku || [], bhp: adminRows ? [] : payload.bhp || [] });
  if (info.valid && info.semester && info.semester.length === 1 && info.tahun) return `Semester ${info.semester[0]} ${info.tahun}`;
  const match = String(payload.periode || '').match(/^(\d{4})-S([12])/i);
  return match ? `Semester ${match[2] === '1' ? 'I' : 'II'} ${match[1]}` : `Semester ${new Date().getFullYear()}`;
}

function adminFullExportFilename(payload = {}) {
  const kecamatan = String(payload.meta && payload.meta.adminScopeLabel || payload.meta && payload.meta.kecamatan || 'Wilayah').trim()
    .replace(/^Kecamatan\s+/i, '').replace(/^Kec\.\s*/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim() || 'Wilayah';
  const semester = adminSemesterLabel(payload);
  const year = String(semester.match(/(\d{4})$/)?.[1] || new Date().getFullYear());
  return `1. Rekap Kertas Kerja ${semester} Kec ${kecamatan} Tahun ${year}.xlsx`;
}

function adminKabupatenFilename(user = {}) {
  const account = String(user.username || user.email || user.googleEmail || 'ADMIN').trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim() || 'ADMIN';
  return `1. Rekap Kertas Kerja Kec ${account} Tahun ${new Date().getFullYear()}.xlsx`;
}

async function adminExportCatalog(user) {
  const scope = regionScopeFor(user);
  const schools = await listSchoolsInScope({ ...scope, regionalRole: user.role });
  const kecamatanMap = new Map();
  for (const school of schools) {
    const kec = school.kecamatan;
    if (!kec || !kec.id) continue;
    kecamatanMap.set(String(kec.id), {
      id: String(kec.id),
      nama: kec.nama,
      kabupatenId: kec.kabupaten_id ? String(kec.kabupaten_id) : null,
      kabupaten: user.kabupaten || 'Subang'
    });
  }
  let periods = [];
  if (user.role === 'SUPER_ADMIN') periods = (await listPeriods()) || [];
  periods = periods.slice().sort((a, b) => Number(b.tahun_anggaran || 0) - Number(a.tahun_anggaran || 0) || Number(b.semester || 0) - Number(a.semester || 0));
  const kabupaten = [...new Map([...kecamatanMap.values()].map(item => [item.kabupatenId || item.kabupaten, {
    id: item.kabupatenId || user.kabupatenId || item.kabupaten,
    nama: item.kabupaten || user.kabupaten || 'Subang'
  }])).values()];
  return {
    role: user.role,
    modes: adminExportModesForRole(user.role),
    schools: schools.map(s => ({ id: String(s.id), npsn: String(s.npsn || '').trim(), nama: s.nama_sekolah, kecamatan: s.kecamatan && s.kecamatan.nama, kecamatanId: s.kecamatan_id ? String(s.kecamatan_id) : null, kabupaten: user.kabupaten || 'Subang' })),
    kecamatan: [...kecamatanMap.values()].sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id-ID')),
    kabupaten,
    periods,
    activePeriod: user.role === 'SUPER_ADMIN' ? (periods[0] || null) : await activePeriodForAdmin(user)
  };
}

async function resolveAdminExportPayload(req, body = {}) {
  const user = req.currentUser || {};
  if (!isAdminRole(user)) { const error = new Error('Role admin diperlukan.'); error.status = 403; error.code = 'ROLE_FORBIDDEN'; throw error; }
  const mode = String(body.mode || '').trim().toUpperCase();
  const allowedModes = adminExportModesForRole(user.role);
  if (!allowedModes.includes(mode)) { const error = new Error('Mode download tidak tersedia untuk role ini.'); error.status = 403; error.code = 'ADMIN_EXPORT_MODE_FORBIDDEN'; throw error; }
  const catalog = await adminExportCatalog(user);
  const activePeriod = user.role === 'SUPER_ADMIN' ? catalog.activePeriod : await activePeriodForAdmin(user);
  const requestedPeriodId = user.role === 'SUPER_ADMIN' ? String(body.periodeId || '').trim() : '';
  let periodId = requestedPeriodId || String(activePeriod && activePeriod.id || '').trim();
  const selectedNpsn = String(body.npsn || '').trim();
  const selectedKecamatanId = String(body.kecamatanId || '').trim();
  const selectedKabupatenId = String(body.kabupatenId || '').trim();
  const schoolMap = new Map(catalog.schools.map(s => [s.npsn, s]));
  const kecamatanMap = new Map(catalog.kecamatan.map(k => [k.id, k]));
  let selectedSchools = catalog.schools;
  let scopeLabel = user.role === 'SUPER_ADMIN' ? 'Seluruh wilayah' : adminDisplayScopeForExport(user);
  if (mode === 'SCHOOL') {
    const school = schoolMap.get(selectedNpsn);
    if (!school) { const error = new Error('Sekolah tidak berada dalam scope akun admin.'); error.status = 403; error.code = 'REGIONAL_SCOPE_FORBIDDEN'; throw error; }
    // Bila admin belum mengatur periode, ambil periode dataset terakhir sekolah.
    // Tidak perlu upload ulang: dataset BKU/BHP sudah menyimpan periode_id.
    if (!periodId) {
      const stored = await listRegionalTransactionPayloads({ schoolIds: [school.id], regionalRole: user.role });
      periodId = String(stored[0] && stored[0].periodeId || '').trim();
    }
    if (!periodId) { const error = new Error('Periode BKU/BHP sekolah belum ditemukan.'); error.status = 428; error.code = 'SCHOOL_DATA_PERIOD_NOT_FOUND'; throw error; }
    // Mode per sekolah memakai payload dan mapping yang sama dengan akun sekolah.
    // Jalur /api/export-* akun sekolah tidak diubah.
    const payload = await loadSchoolDbPayload(school.npsn, { periodId });
    const schoolName = school.nama || school.nama_sekolah || payload.meta?.namaSekolah || '';
    const schoolKecamatan = school.kecamatan?.nama || school.kecamatan || payload.meta?.kecamatan || '';
    payload.adminExport = { mode, role: user.role, scopeLabel: schoolName };
    payload.adminSchools = [{ npsn: String(school.npsn || '').trim(), nama: schoolName, kecamatan: schoolKecamatan }];
    // Mode per sekolah juga harus melalui jalur dependent-sheet yang sama
    // dengan mode agregat agar PAJAK dan RO tidak tertinggal kosong.
    payload.adminEntries = [{
      npsn: String(school.npsn || '').trim(),
      school: { nama: schoolName, kecamatan: schoolKecamatan },
      payload
    }];
    payload.metadata = { ...(payload.metadata || {}), admin_export: true, admin_role: user.role, admin_mode: mode, admin_scope_label: schoolName, school_count: 1 };
    return payload;
  }
  if (mode === 'KECAMATAN') {
    const kecamatan = kecamatanMap.get(selectedKecamatanId);
    if (!kecamatan) { const error = new Error('Kecamatan tidak berada dalam scope akun admin.'); error.status = 403; error.code = 'REGIONAL_SCOPE_FORBIDDEN'; throw error; }
    selectedSchools = catalog.schools.filter(s => String(s.kecamatanId) === String(kecamatan.id));
    scopeLabel = kecamatan.nama;
  } else if (mode === 'KABUPATEN') {
    const validKabupaten = catalog.kabupaten.find(k => String(k.id) === selectedKabupatenId || String(k.nama).toLowerCase() === selectedKabupatenId.toLowerCase()) || catalog.kabupaten[0];
    if (!validKabupaten) { const error = new Error('Kabupaten tidak berada dalam scope akun admin.'); error.status = 403; error.code = 'REGIONAL_SCOPE_FORBIDDEN'; throw error; }
    selectedSchools = catalog.schools;
    scopeLabel = validKabupaten.nama;
  }
  if (!selectedSchools.length) { const error = new Error('Tidak ada sekolah dalam scope download.'); error.status = 404; error.code = 'ADMIN_EXPORT_EMPTY_SCOPE'; throw error; }
  // Periode admin bersifat opsional untuk unduhan: jika belum diatur,
  // gunakan periode terbaru yang sudah tersimpan pada dataset dalam scope.
  const payloads = await listRegionalTransactionPayloads({ schoolIds: selectedSchools.map(s => s.id), periodeId: periodId || null, regionalRole: user.role });
  if (!periodId && payloads.length) periodId = String(payloads[0].periodeId || '').trim();
  // Dataset agregat hanya menyimpan periode_id, tanpa tahun/semester. Tanpa langkah
  // ini `payload.periode` selalu null untuk mode KECAMATAN, sehingga template yang
  // diikat ke periode tidak pernah terpilih (F6/K6.3). Tahun & semester diambil dari
  // master periode, bukan ditebak dari tanggal baris.
  const periodeRekap = periodId
    ? (await listPeriods() || []).find(item => String(item.id) === String(periodId)) || null
    : null;
  const schoolById = new Map(selectedSchools.map(s => [String(s.id), s]));
  // Dataset terbaru tetap dipilih oleh listRegionalTransactionPayloads();
  // urutan workbook harus mengikuti master sekolah seperti UI, bukan uploaded_at.
  const entries = payloads
    .map(payload => ({ payload, school: schoolById.get(String(payload.schoolId)) }))
    .filter(item => item.school)
    .sort((a, b) => compareAdminExportSchoolAlphabetical(a.school, b.school));
  if (!entries.length) { const error = new Error('Belum ada dataset BKU/BHP siap diunduh pada scope dan periode ini.'); error.status = 404; error.code = 'ADMIN_EXPORT_NO_DATA'; throw error; }
  const bku = [], bhp = [], datasets = [];
  for (const { payload, school } of entries) {
    const npsn = String(school.npsn || '').trim();
    bku.push(...(payload.bku || []).map(row => ({ ...row, npsn })));
    bhp.push(...(payload.bhp || []).map(row => ({ ...row, npsn })));
    datasets.push(...(payload.datasets || []));
  }
  // RO admin mengikuti urutan sekolah yang benar-benar sinkron, bukan seluruh
  // katalog kecamatan/kabupaten. Ini menjadi sumber mapping kolom A RO.
  const syncedSchools = entries
    .map(({ school }) => school)
    .filter(Boolean)
    .sort(compareRegionalSchoolMasterOrder);
  const syncedNpsn = new Set(syncedSchools.map(school => String(school.npsn || '').trim()));

  return {
    npsn: '',
    meta: {
      npsn: '',
      namaSekolah: `${adminExportModeLabel(mode)} — ${scopeLabel}`,
      kecamatan: mode === 'KECAMATAN' ? scopeLabel : user.kecamatan || '',
      kabupaten: user.kabupaten || scopeLabel || 'Subang',
      provinsi: 'Jawa Barat',
      adminScope: mode,
      adminScopeLabel: scopeLabel
    },
    periode: periodeRekap
      ? `${periodeRekap.tahun_anggaran}-S${periodeRekap.semester || 1}`
      : entries[0].payload.year ? `${entries[0].payload.year}-S${entries[0].payload.semester || 1}` : null,
    periodeId: periodId || null,
    adminPeriod: activePeriod || null,
    schools: selectedSchools.map(school => ({
      npsn: String(school.npsn || '').trim(),
      nama: school.nama,
      alamat: school.alamat || '',
      kecamatan: school.kecamatan && school.kecamatan.nama || school.kecamatan || '',
      kecamatanId: school.kecamatanId || null,
      kabupaten: school.kabupaten || user.kabupaten || ''
    })),
    bku, bhp, datasets,
    // Simpan payload per sekolah untuk engine PAJAK/RO saat workbook lengkap
    // dibuat; agregasi BKU/BHP tetap dipakai untuk sheet transaksi utama.
    adminEntries: entries.map(({ payload, school }) => ({
      npsn: String(school.npsn || '').trim(),
      school: { nama: school.nama || school.nama_sekolah || payload.meta?.namaSekolah || '', kecamatan: school.kecamatan?.nama || school.kecamatan || payload.meta?.kecamatan || '' },
      payload
    })),
    // Hanya sekolah yang punya dataset sinkron yang dipetakan ke RO.
    adminSchools: syncedSchools.map(school => ({ npsn: String(school.npsn || '').trim(), nama: school.nama || school.nama_sekolah || '', kecamatan: school.kecamatan?.nama || school.kecamatan || '' })),
    metadata: { admin_export: true, admin_role: user.role, admin_mode: mode, admin_scope_label: scopeLabel, school_count: syncedSchools.length, catalog_school_count: selectedSchools.length, synced_npsn: [...syncedNpsn] }
  };
}

function adminDisplayScopeForExport(user) {
  if (user.role === 'ADMIN_KABUPATEN') return user.kabupaten || 'Kabupaten Subang';
  if (user.role === 'ADMIN_KECAMATAN') return user.kecamatan || 'Wilayah kecamatan';
  return 'Seluruh wilayah';
}

/* Payload editor akun sekolah setelah restart: sumber utama Supabase, bukan localStorage. */
app.get('/api/school/editor-dataset', requireSchoolSelf, async (req, res) => {
  try {
    const payload = await loadSchoolDbPayload(req.currentUser.npsn);
    const school = await getSchoolByNpsn(req.currentUser.npsn);
    const periode = { id: payload.periodeId, tahun_anggaran: Number(String(payload.periode).slice(0, 4)), semester: Number(String(payload.periode).match(/S(\d+)/)?.[1] || 1) };
    const arkas = await loadSchoolArkasFromDb(school, periode);
    res.json({
      npsn: payload.meta.npsn,
      meta: payload.meta,
      periode: payload.periode,
      bku: payload.bku || [],
      bhp: payload.bhp || [],
      datasets: payload.datasets || [],
      derivedSnapshot: payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot || null,
      arkas: arkas ? arkas.rows : [],
      arkasMeta: arkas ? arkas.meta : {},
      arkasFile: arkas && arkas.filename,
      arkasPersisted: Boolean(arkas),
      arkasMessage: arkas ? null : 'Data ARKAS belum tersimpan untuk periode aktif.'
    });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message, code: error.code || 'SCHOOL_EDITOR_DATASET_FAILED' });
  }
});

function historyStatusScope(user, schools) {
  const role = String(user && user.role || '').toUpperCase();
  if (role === 'SEKOLAH' || role === 'USER') return { schoolIds: schools.map(s => s.id), statuses: null };
  if (role === 'ADMIN_KECAMATAN') return { schoolIds: schools.map(s => s.id), statuses: ['SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'] };
  if (role === 'ADMIN_KABUPATEN') return { schoolIds: schools.map(s => s.id), statuses: ['FORWARDED', 'VERIFIED', 'LOCKED'] };
  return { schoolIds: schools.map(s => s.id), statuses: ['SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'] };
}

function historySchoolLevel(school) {
  const name = String(school && school.nama_sekolah || '').trim();
  if (/^smp\s+negeri\b/i.test(name)) return 'SMP';
  if (/^(?:sd\s+negeri|sdn)\b/i.test(name)) return 'SD';
  return 'LAINNYA';
}

function historySummaryKey(item, role, schoolMap) {
  const school = schoolMap.get(String(item.schoolId));
  const periodKey = item.datasetType === 'ARKAS'
    ? String(item.period && item.period.tahun_anggaran || item.metadata && item.metadata.tahun_anggaran || item.periodId || 'unknown')
    : String(item.periodId || 'unknown');
  const kind = item.datasetType === 'ARKAS' ? 'ARKAS' : 'KERTAS_KERJA';
  const level = historySchoolLevel(school);
  if (role === 'ADMIN_KECAMATAN' || role === 'ADMIN_KABUPATEN' || role === 'SUPER_ADMIN') return `SUMMARY|${kind}|${level}|${periodKey}`;
  return null;
}

function historyGroupKey(item, role, schoolMap) {
  const school = schoolMap.get(String(item.schoolId));
  const period = String(item.periodId || 'unknown');
  if (item.datasetType === 'ARKAS') return `ARKAS|${item.schoolId}|${period}`;
  if (role === 'SEKOLAH' || role === 'USER') return `PERIOD|${period}`;
  if (role === 'ADMIN_KABUPATEN') return `COUNTY|${school && school.kecamatan_id || 'unknown'}|${period}`;
  return `SCHOOL|${item.schoolId}|${period}`;
}

function historyGroupLabel(group, role) {
  const period = group.period || {};
  const periodLabel = period.nama_periode || `Semester ${period.semester || ''} ${period.tahun_anggaran || ''}`.trim();
  if (group.summaryKind) return `${group.summaryKind === 'ARKAS' ? 'ARKAS' : 'Kertas Kerja'} ${group.level}${group.summaryKind === 'ARKAS' ? ` PERIODE ${period.tahun_anggaran || group.periodKey || ''}` : ` ${periodLabel}`}`.trim();
  if (group.datasetType === 'ARKAS') return `ARKAS ${period.tahun_anggaran || ''}`.trim();
  if (role === 'SEKOLAH' || role === 'USER') return periodLabel;
  if (role === 'ADMIN_KABUPATEN') return `${group.kecamatanName || 'Kecamatan'} — ${periodLabel}`;
  return `${group.schoolName || 'Sekolah'} — ${periodLabel}`;
}

const HISTORY_STATUS_RANK = { DRAFT: 1, SYNCED: 2, FORWARDED: 3, VERIFIED: 4, LOCKED: 5 };
function groupHistoryItems(items, scope) {
  const role = String(scope.user.role || '').toUpperCase();
  const schoolMap = new Map(scope.schools.map(school => [String(school.id), school]));
  const groups = new Map();
  for (const item of Array.isArray(items) ? items : []) {
    const school = schoolMap.get(String(item.schoolId));
    const summaryKey = historySummaryKey(item, role, schoolMap);
    const isAdminSummary = Boolean(summaryKey);
    const year = item.period && item.period.tahun_anggaran || item.metadata && item.metadata.tahun_anggaran || item.periodId;
    const key = isAdminSummary ? summaryKey : (item.datasetType === 'ARKAS' ? `ARKAS|${item.schoolId}|${year}` : role === 'SEKOLAH' || role === 'USER' ? `PERIOD|${item.periodId}` : role === 'ADMIN_KABUPATEN' ? `COUNTY|${school && school.kecamatan_id || 'unknown'}|${item.periodId}` : `SCHOOL|${item.schoolId}|${item.periodId}`);
    if (!groups.has(key)) {
      groups.set(key, { groupId: key, groupType: isAdminSummary ? 'SUMMARY' : key.split('|')[0], summaryKind: isAdminSummary ? (item.datasetType === 'ARKAS' ? 'ARKAS' : 'KERTAS_KERJA') : null, level: isAdminSummary ? historySchoolLevel(school) : null, periodKey: isAdminSummary ? String(item.datasetType === 'ARKAS' ? year : item.periodId) : null, datasetType: item.datasetType === 'ARKAS' ? 'ARKAS' : 'TRANSACTION', period: item.period || null, periodId: item.periodId, schoolId: isAdminSummary ? null : item.schoolId, schoolName: isAdminSummary ? null : school && school.nama_sekolah || null, schoolNpsn: isAdminSummary ? null : school && school.npsn || null, kecamatanId: isAdminSummary ? null : school && school.kecamatan_id || null, kecamatanName: isAdminSummary ? null : school && school.kecamatan && school.kecamatan.nama || null, datasetTypes: [], datasets: [], schoolIds: new Set(), kecamatanIds: new Set(), metadata: {}, status: 'DRAFT', uploadedAt: null, syncedAt: null, canDelete: true });
    }
    const group = groups.get(key);
    if (item.period && !group.period) group.period = item.period;
    if (school) { group.schoolIds.add(String(school.id)); if (school.kecamatan_id) group.kecamatanIds.add(String(school.kecamatan_id)); }
    group.metadata = { ...group.metadata, ...(item.metadata || {}) };
    if (!group.datasetTypes.includes(item.datasetType)) group.datasetTypes.push(item.datasetType);
    group.datasets.push({ id: item.id, schoolId: item.schoolId, datasetType: item.datasetType, status: item.status, sourceFilename: item.sourceFilename, uploadedAt: item.uploadedAt, forwardedAt: item.forwardedAt, verifiedAt: item.verifiedAt, lockedAt: item.lockedAt });
    if ((HISTORY_STATUS_RANK[String(item.status).toUpperCase()] || 0) > (HISTORY_STATUS_RANK[group.status] || 0)) group.status = String(item.status).toUpperCase();
    for (const field of ['uploadedAt', 'forwardedAt', 'verifiedAt', 'lockedAt']) if (item[field] && (!group[field] || String(item[field]) > String(group[field]))) group[field] = item[field];
    if (item.uploadedAt && (!group.uploadedAt || String(item.uploadedAt) > String(group.uploadedAt))) group.uploadedAt = item.uploadedAt;
    if (item.forwardedAt && (!group.syncedAt || String(item.forwardedAt) > String(group.syncedAt))) group.syncedAt = item.forwardedAt;
    if (item.uploadedAt && (!group.syncedAt || String(item.uploadedAt) > String(group.syncedAt))) group.syncedAt = item.uploadedAt;
    if (String(item.status).toUpperCase() === 'LOCKED') group.canDelete = false;
  }
  return [...groups.values()].map(group => {
    const period = group.period || {};
    const periodLabel = period.nama_periode || `Semester ${period.semester || ''} ${period.tahun_anggaran || ''}`.trim();
    const isArkas = group.datasetType === 'ARKAS';
    const scopeSchools = group.summaryKind ? scope.schools.filter(s => historySchoolLevel(s) === group.level) : [];
    const scopeKecamatanIds = new Set(scopeSchools.map(s => String(s.kecamatan_id || '')).filter(Boolean));
    const syncedSchoolCount = group.schoolIds.size;
    const scopeSchoolCount = group.summaryKind ? scopeSchools.length : 0;
    const syncedKecamatanCount = group.kecamatanIds.size;
    const scopeKecamatanCount = group.summaryKind ? scopeKecamatanIds.size : 0;
    const countText = group.summaryKind
      ? role === 'ADMIN_KABUPATEN'
        ? `${syncedKecamatanCount} kec. • ${syncedSchoolCount}/${scopeSchoolCount} sekolah • ${scopeKecamatanCount} kec.`
        : `${syncedSchoolCount}/${scopeSchoolCount} sekolah`
      : '';
    const primaryLabel = group.summaryKind ? historyGroupLabel(group, role) : isArkas ? `ARKAS ${period.tahun_anggaran || ''}`.trim() : (role === 'SEKOLAH' || role === 'USER' ? periodLabel : role === 'ADMIN_KABUPATEN' ? (group.kecamatanName || 'Kecamatan') : (group.schoolName || 'Sekolah'));
    const secondaryLabel = group.summaryKind ? countText : isArkas ? (group.schoolName || '') : (role === 'SEKOLAH' || role === 'USER' ? '' : periodLabel);
    const canDelete = role === 'SUPER_ADMIN' ? true : role === 'SEKOLAH' || role === 'USER' ? group.canDelete : false;
    return { ...group, schoolIds: [...group.schoolIds], kecamatanIds: [...group.kecamatanIds], scopeSchoolCount, syncedSchoolCount, scopeKecamatanCount, syncedKecamatanCount, label: historyGroupLabel(group, role), primaryLabel, secondaryLabel, canDelete };
  }).sort((a, b) => String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || '')));
}


async function loadHistoryItems(scope, periodId = null, type = '') {
  let allItems;
  if (scope.user.role === 'ADMIN_KABUPATEN') {
    const smpIds = scope.schools.filter(s => /^smp\s+negeri\b/i.test(String(s.nama_sekolah || ''))).map(s => s.id);
    const direct = await listDatasetHistory({ schoolIds: smpIds, periodId, statuses: ['SYNCED'], includeRows: true });
    const forwarded = await listDatasetHistory({ schoolIds: scope.schoolIds, periodId, statuses: scope.statuses, includeRows: true });
    allItems = [...forwarded, ...direct];
  } else allItems = await listDatasetHistory({ schoolIds: scope.schoolIds, periodId, statuses: scope.statuses, includeRows: true });
  return allItems.filter(item => !type || item.datasetType === type);
}

async function resolveHistoryScope(req) {
  const user = req.currentUser || getCurrentUser(req);
  if (!user) { const e = new Error('AUTH_REQUIRED'); e.status = 401; throw e; }
  if (isSchoolRole(user)) {
    const school = await getSchoolByNpsn(user.npsn);
    if (!school) { const e = new Error('SCHOOL_NOT_FOUND'); e.status = 404; throw e; }
    return { user, schools: [school], ...historyStatusScope(user, [school]) };
  }
  if (!isAdminRole(user)) { const e = new Error('ROLE_FORBIDDEN'); e.status = 403; throw e; }
  const regionalRole = user.role === 'SUPER_ADMIN' ? null : user.role;
  const schools = await listSchoolsInScope({ ...regionScopeFor(user), regionalRole });
  return { user, schools, ...historyStatusScope(user, schools) };
}

app.get('/api/dataset-history', async (req, res) => {
  try {
    const scope = await resolveHistoryScope(req);
    const type = String(req.query.datasetType || '').trim().toUpperCase();
    const periodId = String(req.query.periodId || '').trim() || null;
    const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
    const pageSize = Math.min(200, Math.max(1, Number.parseInt(req.query.pageSize || '200', 10) || 200));
    const rawItems = await loadHistoryItems(scope, periodId, type);
    const grouped = groupHistoryItems(rawItems, scope);
    const start = (page - 1) * pageSize;
    res.json({ role: scope.user.role, items: grouped.slice(start, start + pageSize), total: grouped.length, page, pageSize, schools: scope.schools.length });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message, code: error.code || 'DATASET_HISTORY_FAILED' });
  }
});

app.get('/api/dataset-history/group/:groupId', async (req, res) => {
  try {
    const scope = await resolveHistoryScope(req);
    const rawItems = await loadHistoryItems(scope);
    const grouped = groupHistoryItems(rawItems, scope);
    const group = grouped.find(item => item.groupId === req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Riwayat tidak ditemukan dalam scope akun.', code: 'HISTORY_GROUP_NOT_FOUND' });
    const selected = rawItems.filter(item => {
      const school = scope.schools.find(s => String(s.id) === String(item.schoolId));
      if (group.summaryKind) return historySummaryKey(item, scope.user.role, new Map(scope.schools.map(s => [String(s.id), s]))) === group.groupId;
      const key = item.datasetType === 'ARKAS' ? `ARKAS|${item.schoolId}|${item.period && item.period.tahun_anggaran || item.periodId}` : (scope.user.role === 'ADMIN_KABUPATEN' ? `COUNTY|${school && school.kecamatan_id || 'unknown'}|${item.periodId}` : (scope.user.role === 'SEKOLAH' || scope.user.role === 'USER' ? `PERIOD|${item.periodId}` : `SCHOOL|${item.schoolId}|${item.periodId}`));
      return key === group.groupId;
    });
    const historySchoolIds = new Set(Array.isArray(group.schoolIds) ? group.schoolIds.map(String) : []);
    const regionalSchools = group.summaryKind
      ? scope.schools.filter(s => historySchoolIds.has(String(s.id))).map(s => ({ npsn: String(s.npsn || '').trim(), nama: s.nama_sekolah, kecamatan: s.kecamatan && s.kecamatan.nama, kabupaten: 'Subang' }))
      : [];
    const detail = { ...group, bku: [], bhp: [], arkas: [], datasets: selected, metadata: group.metadata || {}, regionalSchools };
    for (const item of selected) {
      const sourceSchool = scope.schools.find(s => String(s.id) === String(item.schoolId));
      const sourceNpsn = String(sourceSchool && sourceSchool.npsn || item.metadata && item.metadata.npsn || '').trim();
      const rowsWithNpsn = (item.rows || []).map(row => ({ ...row, npsn: row.npsn || row.NPSN || sourceNpsn }));
      if (item.datasetType === 'ARKAS') detail.arkas.push(...rowsWithNpsn);
      else if (item.datasetType === 'BKU') detail.bku.push(...normalizeBkuRows(item.rows, { npsn: sourceNpsn }));
      else if (item.datasetType === 'BHP') detail.bhp.push(...normalizeBhpRows(item.rows, { npsn: sourceNpsn }));
    }
    res.json(detail);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message, code: error.code || 'DATASET_HISTORY_DETAIL_FAILED' });
  }
});

app.delete('/api/dataset-history/group/:groupId', async (req, res, next) => {
  regionalCache.invalidateRegionalCache('dataset-history-delete');
  const user = getCurrentUser(req);
  if (user && user.role === 'SUPER_ADMIN') return deleteHistoryGroup(req, res, true);
  return requireSchoolSelf(req, res, () => deleteHistoryGroup(req, res, false));
});

async function deleteHistoryGroup(req, res, allowLocked) {
  try {
    const scope = await resolveHistoryScope(req);
    const rawItems = await loadHistoryItems(scope);
    const grouped = groupHistoryItems(rawItems, scope);
    const group = grouped.find(item => item.groupId === req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Riwayat tidak ditemukan.', code: 'HISTORY_GROUP_NOT_FOUND' });
    if (!allowLocked && !group.canDelete) return res.status(409).json({ error: 'Periode sudah LOCKED dan tidak dapat dihapus.', code: 'DATASET_IMMUTABLE' });
    const targetSchool = allowLocked
      ? scope.schools.find(item => String(item.id) === String(group.schoolId))
      : scope.schools[0];
    if (!targetSchool) return res.status(404).json({ error: 'Sekolah dalam riwayat tidak ditemukan.', code: 'SCHOOL_NOT_FOUND' });
    const selected = rawItems.filter(item => {
      if (String(item.schoolId) !== String(targetSchool.id)) return false;
      if (group.datasetType === 'ARKAS') return item.datasetType === 'ARKAS' && String(item.period && item.period.tahun_anggaran || item.periodId) === String(group.period && group.period.tahun_anggaran || group.periodId);
      return item.datasetType !== 'ARKAS' && String(item.periodId) === String(group.periodId);
    });
    if (!selected.length) return res.status(404).json({ error: 'Dataset periode tidak ditemukan.', code: 'DATASET_NOT_FOUND' });
    const deleted = [];
    for (const item of selected) deleted.push(await deleteDatasetHistory({ datasetType: item.datasetType, id: item.id, schoolId: targetSchool.id, allowLocked }));
    res.json({ ok: true, deleted: deleted.flatMap(item => Array.isArray(item) ? item : [item]) });
  } catch (error) {
    res.status(error.status || 409).json({ error: error.message === 'DATASET_IMMUTABLE' ? 'Periode sudah LOCKED dan tidak dapat dihapus.' : error.message, code: error.code || error.message || 'DATASET_DELETE_FAILED' });
  }
}

/* Buka kunci periode yang sudah LOCKED.
 * Tanpa jalan ini sekolah benar-benar buntu: setiap Sinkron ditolak dengan
 * DATASET_IMMUTABLE (lihat galatDatasetTerkunci), dan tidak ada menu lain untuk
 * melepasnya. Kunci hanya boleh dibuka pihak yang menguncinya — Admin Kabupaten
 * atau Super Admin — dan statusnya turun ke VERIFIED, bukan SYNCED, supaya
 * tingkat tertinggi yang pernah dicapai tidak hilang (keputusan K.3). */
app.post('/api/dataset-history/group/:groupId/unlock', async (req, res) => {
  regionalCache.invalidateRegionalCache('dataset-history-unlock');
  try {
    const user = getCurrentUser(req);
    if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
    if (!['SUPER_ADMIN', 'ADMIN_KABUPATEN'].includes(user.role)) {
      return res.status(403).json({ error: 'Hanya Admin Kabupaten atau Super Admin yang dapat membuka kunci data.', code: 'UNLOCK_FORBIDDEN' });
    }
    const scope = await resolveHistoryScope(req);
    const rawItems = await loadHistoryItems(scope);
    const grouped = groupHistoryItems(rawItems, scope);
    const group = grouped.find(item => item.groupId === req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Riwayat tidak ditemukan dalam scope akun.', code: 'HISTORY_GROUP_NOT_FOUND' });
    if (group.datasetType === 'ARKAS') return res.status(422).json({ error: 'Kunci ARKAS tidak dibuka dari Folder Riwayat ini.', code: 'UNLOCK_NOT_APPLICABLE' });
    const schoolMap = new Map(scope.schools.map(school => [String(school.id), school]));
    const inGroup = rawItems.filter(item => {
      if (item.datasetType === 'ARKAS') return false;
      if (group.summaryKind) {
        const school = schoolMap.get(String(item.schoolId));
        return String(item.periodId) === String(group.periodId) && historySchoolLevel(school) === group.level;
      }
      return String(item.schoolId) === String(group.schoolId) && String(item.periodId) === String(group.periodId);
    });
    const locked = inGroup.filter(item => String(item.status || '').toUpperCase() === 'LOCKED');
    if (!locked.length) return res.status(409).json({ error: 'Tidak ada data terkunci pada periode ini.', code: 'DATASET_NOT_LOCKED' });
    const unlocked = [];
    for (const item of locked) {
      const row = await unlockDataset({ datasetType: item.datasetType, id: item.id, schoolId: item.schoolId, userId: user.id });
      if (row) unlocked.push({ id: item.id, datasetType: item.datasetType, schoolId: item.schoolId, status: row.status });
    }
    /* Jejak audit tidak boleh menggagalkan pembukaan kunci yang sudah tersimpan. */
    try {
      await createAuditLog({ actorUserId: user.id, action: 'DATASET_UNLOCK', entityType: 'transaction_datasets', entityId: group.groupId, schoolId: group.schoolId || null, metadata: { group_id: group.groupId, unlocked: unlocked.map(item => item.id) } });
    } catch (_) { /* abaikan */ }
    res.json({ ok: true, unlocked, datasets: unlocked.length, schools: new Set(unlocked.map(item => String(item.schoolId))).size });
  } catch (error) {
    console.error('[dataset-history/unlock]', error);
    res.status(error.status || 409).json({ error: error.message === 'DATASET_NOT_LOCKED' ? 'Data pada periode ini tidak sedang terkunci.' : (error.message || 'Buka kunci gagal.'), code: error.code || error.message || 'DATASET_UNLOCK_FAILED' });
  }
});
app.get('/api/admin/periods', requireRegionalRead, async (req, res) => {
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const periods = await listPeriods();
    const active = await activePeriodForAdmin(req.currentUser);
    res.json({ periods: Array.isArray(periods) ? periods : [], active });
  } catch (e) {
    console.error('[admin/periods]', e.message);
    res.status(502).json({ error: 'Daftar periode admin tidak dapat dimuat.', code: 'ADMIN_PERIODS_UNAVAILABLE' });
  }
});
app.post('/api/admin/active-period', requireRegionalRead, async (req, res) => {
  regionalCache.invalidateRegionalCache('admin-active-period');
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    if (!['ADMIN_KECAMATAN', 'ADMIN_KABUPATEN'].includes(req.currentUser.role)) return res.status(403).json({ error: 'Role tidak boleh mengatur periode.', code: 'ROLE_FORBIDDEN' });
    let periodId = String(req.body && req.body.periodeId || '').trim();
    const tanggalMulai = String(req.body && req.body.tanggalMulai || '').trim();
    const tanggalAkhir = String(req.body && req.body.tanggalAkhir || '').trim();
    if (!periodId && tanggalMulai && tanggalAkhir) {
      const start = new Date(tanggalMulai + 'T00:00:00');
      const end = new Date(tanggalAkhir + 'T00:00:00');
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return res.status(422).json({ error: 'Rentang tanggal periode tidak valid.', code: 'PERIOD_DATE_RANGE_INVALID' });
      const semester = start.getMonth() < 6 ? 1 : 2;
      const year = start.getFullYear();
      const period = await getOrCreatePeriod({ tahunAnggaran: year, semester, namaPeriode: `Periode ${tanggalMulai} s/d ${tanggalAkhir}` });
      periodId = period && period.id;
    }
    if (!periodId) return res.status(422).json({ error: 'Periode atau rentang tanggal wajib dipilih.', code: 'PERIOD_REQUIRED' });
    const saved = await setActiveAdminPeriod({ kecamatanId: req.currentUser.role === 'ADMIN_KECAMATAN' ? req.currentUser.kecamatanId : null, kabupatenId: req.currentUser.role === 'ADMIN_KABUPATEN' ? req.currentUser.kabupatenId : null, periodeId: periodId, tanggalMulai, tanggalAkhir, userId: req.currentUser.id });
    res.json({ ok: true, active: { ...saved.period, tanggal_mulai: tanggalMulai || null, tanggal_akhir: tanggalAkhir || null } });
  } catch (e) {
    console.error('[admin/active-period]', e.message);
    const code = e.message === 'PERIOD_NOT_FOUND' ? 'PERIOD_NOT_FOUND' : (e.message || 'ACTIVE_PERIOD_SAVE_FAILED');
    res.status(e.status || 422).json({ error: code === 'PERIOD_NOT_FOUND' ? 'Periode tidak ditemukan.' : 'Periode aktif gagal disimpan.', code });
  }
});
app.get('/api/admin/region/schools', requireRegionalRead, async (req, res) => {
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const scope = regionScopeFor(req.currentUser);
    const schools = await listSchoolsInScope(scope);
    res.json({ schools, scope });
  } catch (e) {
    console.error('[admin/region/schools]', e.message);
    res.status(502).json({ error: 'Daftar sekolah wilayah tidak dapat dimuat.' });
  }
});
// --- A-08 (peran admin, 2026-09-19): kunci & pembacaan bersama jalur editor ---
// Kunci cache scope akun regional. /editor-schools dan /editor-dataset memakai kunci
// yang SAMA supaya pembacaan daftar sekolah, periode aktif, dan daftar dataset
// tersinkron tidak dibayar dua kali pada muat pertama setelah masuk/refresh.
function regionalEditorScopeKey(user) {
  return regionalCache.scopeKey(['regional', user.role, user.kecamatanId || '', user.kabupatenId || '']);
}

// Daftar dataset tersinkron dalam scope — cukup dari METADATA dataset (includeRows:false),
// tanpa mengunduh baris bku/bhp. Dipakai untuk menyusun daftar sekolah tersinkron
// (/editor-schools) dan ringkasan pager (/editor-dataset).
async function editorSyncedDatasetsStrict(user, schoolIds, periodeId) {
  const key = regionalEditorScopeKey(user) + ':editor-synced:' + regionalCache.scopeKey([periodeId]);
  return regionalCache.wrap(key, () => listRegionalTransactionPayloads({
    schoolIds, periodeId, regionalRole: user.role, includeRows: false
  }));
}

// Varian dengan fallback periode untuk ADMIN_KECAMATAN. Fallback HANYA dijalankan bila
// daftar tegas benar-benar kosong, jadi perilaku lama tidak berubah; pada kasus normal
// (daftar tegas tidak kosong) hasilnya sama persis dengan pembacaan tegas.
async function editorSyncedDatasetsForEditor(user, schoolIds, periodeId, historyPeriodId) {
  const strict = await editorSyncedDatasetsStrict(user, schoolIds, periodeId);
  if (strict.length || user.role !== 'ADMIN_KECAMATAN') return strict;
  const key = regionalEditorScopeKey(user) + ':editor-synced-fallback:' + regionalCache.scopeKey([periodeId]);
  return regionalCache.wrap(key, () => listRegionalTransactionPayloads({
    schoolIds, periodeId: historyPeriodId || null, regionalRole: user.role, includeRows: false
  }));
}

// Pramuat latar payload editor SELURUH cakupan (dengan baris). Dipanggil SETELAH respons
// satu sekolah dikirim, supaya muat pertama tidak menunggu sisa cakupan tetapi cache
// tetap terisi seperti perilaku sebelumnya (pindah sekolah berikutnya jadi instan).
// Dua penjaga: (1) tidak ada pramuat ganda untuk kunci yang sama; (2) hasil pramuat
// dibuang bila cache dibersihkan di tengah jalan (data berubah saat pramuat berjalan)
// sehingga data basi tidak pernah ditulis balik ke cache.
const editorPayloadWarmInFlight = new Set();
function warmEditorPayloads(key, loader) {
  if (regionalCache.get(key) !== undefined) return;
  if (editorPayloadWarmInFlight.has(key)) return;
  const invalidationMark = regionalCache.stats().invalidations;
  editorPayloadWarmInFlight.add(key);
  Promise.resolve()
    .then(loader)
    .then(rows => {
      if (regionalCache.stats().invalidations !== invalidationMark) return;
      regionalCache.set(key, rows);
    })
    .catch(e => { console.error('[admin/region/editor-dataset] pramuat latar gagal:', e.message); })
    .finally(() => { editorPayloadWarmInFlight.delete(key); });
}

app.get('/api/admin/region/editor-schools', requireRegionalRead, async (req, res) => {
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const editorScopeKey = regionalEditorScopeKey(req.currentUser);
    const activePeriod = await regionalCache.wrap(editorScopeKey + ':active-period', () => activePeriodForAdmin(req.currentUser));
    const schools = await regionalCache.wrap(editorScopeKey + ':schools', () => listSchoolsInScope({ ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role }));
    // A-08 (peran admin, 2026-09-19): endpoint ini HANYA perlu tahu sekolah mana yang
    // sudah tersinkron, lalu membuang seluruh barisnya. Dulu ia memakai pemanggilan
    // bawaan sehingga ikut mengunduh ~18.853 baris / ~15 MB lewat ~70 permintaan,
    // dan itu penyebab utama data pertama lama tampil setelah masuk/refresh.
    // includeRows:false = cukup metadata dataset; himpunan NPSN yang dihasilkan sama.
    // A-08 lanjutan (2026-09-19): pembacaan yang sama dipakai /editor-dataset untuk
    // menyusun ringkasan pager, jadi hasilnya di-cache pada kunci scope yang sama
    // supaya muat pertama tidak membayar pembacaan yang sama dua kali.
    const payloads = await editorSyncedDatasetsStrict(req.currentUser, schools.map(s => s.id), activePeriod && activePeriod.id);
    const synced = new Set(payloads.map(item => {
      const school = schools.find(s => String(s.id) === String(item.schoolId));
      return school ? String(school.npsn || '').trim() : '';
    }).filter(Boolean));
    res.json({
      schools: schools.filter(s => synced.has(String(s.npsn || '').trim())).map(s => ({
        npsn: String(s.npsn || '').trim(),
        nama: s.nama_sekolah,
        kecamatan: s.kecamatan && s.kecamatan.nama,
        kabupaten: 'Subang'
      }))
    });
  } catch (e) {
    console.error('[admin/region/editor-schools]', e.message);
    res.status(502).json({ error: 'Daftar sekolah tersinkron tidak dapat dimuat.' });
  }
});
app.get('/api/admin/region/editor-dataset', requireRegionalRead, async (req, res) => {
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const npsn = String(req.query.npsn || '').trim();
    const historyGroupId = String(req.query.historyGroupId || '').trim();
    // Kategori R1 (performa): jalur editor BKU/BHP memakai endpoint ini, dan
    // pengukuran menunjukkan justru inilah tab paling berat (~9 detik). Tiga
    // pembacaan mahal di bawah di-cache per scope akun; yang di-cache hanya hasil
    // pembacaan, penyusunan payloadByNpsn tetap dijalankan setiap request.
    const editorScopeKey = regionalEditorScopeKey(req.currentUser);
    const activePeriod = await regionalCache.wrap(editorScopeKey + ':active-period', () => activePeriodForAdmin(req.currentUser));
    const schools = await regionalCache.wrap(editorScopeKey + ':schools', () => listSchoolsInScope({ ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role }));
    const historyPeriodId = historyGroupId && !historyGroupId.startsWith('SUMMARY|') ? String(historyGroupId.split('|').pop() || '').trim() : null;
    const editorSchoolIds = schools.map(s => s.id);
    const editorPeriodeId = historyPeriodId || (activePeriod && activePeriod.id) || null;
    const fullPayloadsKey = editorScopeKey + ':editor-payloads:' + regionalCache.scopeKey([historyPeriodId, activePeriod && activePeriod.id]);
    // Pembacaan SELURUH cakupan (dengan baris) dipertahankan apa adanya untuk mode
    // aggregate, dan sekarang dipakai juga sebagai PRAMUAT LATAR setelah satu sekolah
    // dikirim — supaya pindah sekolah berikutnya tetap instan seperti sebelumnya.
    const loadAllPayloads = async () => {
      let rows = await listRegionalTransactionPayloads({ schoolIds: editorSchoolIds, periodeId: editorPeriodeId, regionalRole: req.currentUser.role });
      if (req.currentUser.role === 'ADMIN_KECAMATAN' && !rows.length) rows = await listRegionalTransactionPayloads({ schoolIds: editorSchoolIds, periodeId: historyPeriodId || null, regionalRole: req.currentUser.role });
      return rows;
    };
    // A-08 (peran admin, 2026-09-19): muat pertama hanya butuh SATU sekolah, tetapi dulu
    // request ini selalu menarik SELURUH cakupan (~15 MB, ~70 permintaan) walau client
    // meminta ?npsn=... dan sisa hasilnya langsung dibuang. Sekarang: metadata dataset
    // (tanpa baris) untuk menyusun ringkasan pager, lalu baris satu sekolah saja.
    const scopedDatasets = await editorSyncedDatasetsForEditor(req.currentUser, editorSchoolIds, editorPeriodeId, historyPeriodId);
    const schoolById = new Map(schools.map(s => [String(s.id), s]));
    const payloadByNpsn = new Map();
    for (const payload of scopedDatasets) {
      const school = schoolById.get(String(payload.schoolId));
      const key = school && String(school.npsn || '').trim();
      if (key) payloadByNpsn.set(key, { payload, school });
    }
    if (historyGroupId && historyGroupId.startsWith('SUMMARY|')) {
      // Kategori R1 (performa): memuat SELURUH dataset riwayat dalam scope lalu
      // mengelompokkannya adalah bagian mahal. Hasilnya di-cache per scope akun
      // (pemfilteran per grup tetap dilakukan setiap request).
      const historyBundle = await regionalCache.wrap(editorScopeKey + ':history-items', async () => {
        const scope = await resolveHistoryScope({ ...req, currentUser: req.currentUser });
        return { scope, items: await loadHistoryItems(scope) };
      });
      const historyScope = historyBundle.scope;
      const historyItems = historyBundle.items;
      const historyGroups = groupHistoryItems(historyItems, historyScope);
      const historyGroup = historyGroups.find(item => item.groupId === historyGroupId);
      if (!historyGroup) return res.status(404).json({ error: 'Ringkasan riwayat tidak ditemukan dalam scope akun.', code: 'HISTORY_GROUP_NOT_FOUND' });
      const schoolMap = new Map(historyScope.schools.map(s => [String(s.id), s]));
      payloadByNpsn.clear();
      for (const item of historyItems) {
        if (historySummaryKey(item, historyScope.user.role, schoolMap) !== historyGroupId) continue;
        const school = schoolMap.get(String(item.schoolId));
        const key = school && String(school.npsn || '').trim();
        if (!key) continue;
        if (!payloadByNpsn.has(key)) payloadByNpsn.set(key, { payload: { schoolId: school.id, periodeId: item.periodId, bku: [], bhp: [], datasets: [] }, school });
        const entry = payloadByNpsn.get(key).payload;
        const sourceNpsn = String(school.npsn || item.metadata && item.metadata.npsn || '').trim();
        if (item.datasetType === 'BKU') entry.bku.push(...(item.rows || []).map(row => ({ ...row, npsn: row.npsn || sourceNpsn })));
        if (item.datasetType === 'BHP') entry.bhp.push(...(item.rows || []).map(row => ({ ...row, npsn: row.npsn || sourceNpsn })));
        entry.datasets.push({ source_filename: item.sourceFilename, datasetType: item.datasetType, metadata: item.metadata || {} });
      }
    }
    if (npsn) {
      const selected = payloadByNpsn.get(npsn);
      const school = schools.find(s => String(s.npsn || '').trim() === npsn);
      if (!school) return res.status(403).json({ error: 'Sekolah berada di luar scope akun regional.', code: 'REGIONAL_SCOPE_FORBIDDEN' });
      if (!selected) return res.json({ emptyState: true, npsn, school: { npsn, nama: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: 'Subang' } });
      const payload = selected.payload;
      // Mode riwayat (SUMMARY|) sudah membawa barisnya sendiri dari item riwayat, jadi
      // tidak perlu mengambil baris lagi. Selain mode itu, baris diambil HANYA untuk
      // sekolah yang sedang diminta.
      const fromHistorySummary = Boolean(historyGroupId && historyGroupId.startsWith('SUMMARY|'));
      let bkuRows = payload.bku;
      let bhpRows = payload.bhp;
      if (!fromHistorySummary) {
        // (1) Kalau pramuat latar sudah selesai, pakai hasilnya — pindah sekolah jadi
        // instan tanpa permintaan tambahan. Dibaca dengan `get` (tanpa menunggu).
        let servedFromWarm = false;
        const warmed = regionalCache.get(fullPayloadsKey);
        if (Array.isArray(warmed)) {
          const hit = warmed.find(item => String(item.schoolId) === String(school.id) && String(item.periodeId) === String(payload.periodeId));
          if (hit) { bkuRows = hit.bku; bhpRows = hit.bhp; servedFromWarm = true; }
        }
        // (2) Belum ada di pramuat: ambil baris HANYA sekolah ini, dengan kunci cache
        // sendiri sehingga kembali ke sekolah ini tidak mengunduh ulang.
        if (!servedFromWarm) {
          const singleKey = editorScopeKey + ':editor-school-rows:' + regionalCache.scopeKey([school.id, editorPeriodeId]);
          const single = await regionalCache.wrap(singleKey, async () => {
            let rows = await listRegionalTransactionPayloads({ schoolIds: [school.id], periodeId: editorPeriodeId, regionalRole: req.currentUser.role });
            if (req.currentUser.role === 'ADMIN_KECAMATAN' && !rows.length) rows = await listRegionalTransactionPayloads({ schoolIds: [school.id], periodeId: historyPeriodId || null, regionalRole: req.currentUser.role });
            return rows;
          });
          // Ikuti periodeId yang dipilih daftar metadata supaya sekolah dengan lebih dari
          // satu periode tidak berpindah periode saat barisnya diambil terpisah.
          const match = single.find(item => String(item.periodeId) === String(payload.periodeId)) || single[single.length - 1];
          bkuRows = match ? match.bku : [];
          bhpRows = match ? match.bhp : [];
        }
      }
      res.json({
        mode: 'single',
        npsn,
        periode: payload.periodeId,
        school: { npsn, nama: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: 'Subang' },
         bku: normalizeBkuRows(bkuRows, { npsn }),
         bhp: normalizeBhpRows(bhpRows, { npsn }),
        datasets: payload.datasets || [],
        // Fase 3 Bug B: kembalikan SELURUH daftar sekolah tersinkron dalam scope,
        // bukan hanya sekolah yang sedang dipilih. Sebelumnya daftar ini menyusut
        // menjadi satu sekolah sehingga pager di client kolaps jadi satu tombol dan
        // tombol pindah sekolah praktis hilang — user jadi terpaksa mengetik manual.
        schools: regionalSchoolSummaries(payloadByNpsn),
        selectedNpsn: npsn
      });
      // Pramuat latar dikirim SETELAH respons: muat pertama tidak menunggu sisa cakupan,
      // tetapi cache terisi seperti perilaku sebelumnya sehingga pindah sekolah
      // berikutnya (dan perpindahan tab) tetap instan.
      if (!fromHistorySummary) warmEditorPayloads(fullPayloadsKey, loadAllPayloads);
      return;
    }
    // Mode aggregate tetap memakai pembacaan seluruh cakupan (dengan baris) seperti
    // sebelumnya, dari cache yang sama dengan pramuat latar di atas.
    const fullPayloads = await regionalCache.wrap(fullPayloadsKey, loadAllPayloads);
    const payloadByNpsnFull = new Map();
    for (const payload of fullPayloads) {
      const school = schoolById.get(String(payload.schoolId));
      const key = school && String(school.npsn || '').trim();
      if (key) payloadByNpsnFull.set(key, { payload, school });
    }
    const entries = [...payloadByNpsnFull.values()].sort((a, b) => String(a.school.nama_sekolah || '').localeCompare(String(b.school.nama_sekolah || ''), 'id-ID'));
    const bku = []; const bhp = []; const datasets = [];
    for (const { payload, school } of entries) {
      const schoolNpsn = String(school.npsn || '').trim();
      bku.push(...normalizeBkuRows(payload.bku, { npsn: schoolNpsn }));
      bhp.push(...normalizeBhpRows(payload.bhp, { npsn: schoolNpsn }));
      datasets.push(...(payload.datasets || []));
    }
    res.json({
      mode: 'aggregate',
      periode: activePeriod && activePeriod.id || (entries[0] && entries[0].payload.periodeId) || null,
      school: { nama: req.currentUser.role === 'SUPER_ADMIN' ? 'SUPER ADMIN' : (req.currentUser.role === 'ADMIN_KABUPATEN' ? 'ADMIN KABUPATEN' : 'ADMIN KECAMATAN'), kecamatan: req.currentUser.kecamatan || '', kabupaten: 'Subang' },
      bku,
      bhp,
      datasets,
      schoolCount: entries.length,
      schools: regionalSchoolSummaries(payloadByNpsnFull)
    });
  } catch (e) {
    console.error('[admin/region/editor-dataset]', e.message);
    res.status(502).json({ error: 'Dataset editor sekolah tidak dapat dimuat.' });
  }
});
app.get('/api/admin/region/summary', requireRegionalRead, async (req, res) => {
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const scope = { ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role };
    const summary = await getRegionalSummary(scope);
    res.json(summary);
  } catch (e) {
    console.error('[admin/region/summary]', e.message);
    res.status(502).json({ error: 'Rekap wilayah tidak dapat dimuat.' });
  }
});
/* ── PAKET PRO: PESANAN & PEMBAYARAN (kerangka Midtrans) ─────────────────────
 * Izin pemilik 2026-09-22: "di zona beku jangan menyentuh yang lain, fokus disekitar
 * paket PRO saja". Karena itu di berkas ini hanya ada DUA rute baru + penyesuaian kecil
 * di /api/auth/me. Selebihnya di lib/pro-orders.js (basis data), lib/midtrans.js (mesin
 * bayar), dan lib/pro-pricing.js (angka harga) — ketiganya BUKAN zona beku.
 *
 * Dasar: keputusan 45 (12 bulan) · 56 & 90 (VA/QRIS Midtrans, diuji pakai simulator) ·
 *        68 (pembayaran masuk = akun otomatis PRO) · permintaan 2026-09-22 (hanya tahunan,
 *        tanpa modal, langsung ke pemilihan pembayaran).
 * ────────────────────────────────────────────────────────────────────────── */
app.get('/api/pro/info', (req, res, next) => {
  // Sengaja TIDAK dikunci ke peran sekolah saja: halaman paket harus tetap bisa
  // MENAMPILKAN rincian harga dan metode untuk akun apa pun yang sudah login, sambil
  // menjawab jujur apakah akun ini boleh membeli (bolehBeli). Sebelumnya rute ini
  // menolak akun non-sekolah sehingga halaman terjebak "Memuat harga ...".
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  req.currentUser = user;
  next();
}, async (req, res) => {
  // Angka harga TIDAK ditulis di peramban. Peramban menanyakannya ke sini, dan rute ini
  // membacanya dari lib/pro-pricing.js — tetap satu sumber angka.
  try {
    const tagihan = proPricing.hitungTagihan({ tahun: 1 });
    /* Status yang BERLAKU: kode aktivasi luring (lokal) maupun pembayaran (server).
     * Sebelumnya hanya server, sehingga sekolah yang mengaktifkan kode tetap melihat
     * halaman paket sebagai FREE. */
    const status = await proStatusLokal.statusBerlaku(req.currentUser);
    // Pesanan terakhir ikut dikirim supaya halaman bisa berkata jujur: "ada pembayaran yang
    // masih menunggu" atau "akun ini sudah PRO" — bukan menawarkan tombol bayar lagi.
    let terakhir = null;
    try {
      if (status && status.schoolId) terakhir = (await proOrders.daftarPesananSekolah(status.schoolId, 1))[0] || null;
    } catch (_) { terakhir = null; }
    res.json({
      ok: true,
      dpp: tagihan.dpp,
      pajak: tagihan.pajak,
      taxRate: tagihan.taxRate,
      gross: tagihan.gross,
      bulan: tagihan.bulan,
      keteranganPajak: tagihan.keteranganPajak,
      mode: midtrans.mode(),
      configured: midtrans.configured(),
      /* Desktop tidak memegang kunci Midtrans, jadi pembayaran dilakukan di halaman web.
       * Kalau URL status server diatur, halaman paket tetap bisa menawarkan tombol
       * "Cek status pembayaran" sebagai jalan aktivasi tanpa menutup aplikasi. */
      statusUrl: proStatusSync.aktif(),
      /* Pembayaran daring dari desktop: dibuat oleh Edge Function, bukan di sini. */
      online: proOnline.aktif(),
      /* Apakah batas FREE (unggah 3x, Excel 3x, template 1x) benar-benar ditegakkan di
       * perangkat ini. Halaman paket memakai penanda ini supaya keterangannya jujur:
       * batas tidak dipromosikan sebagai keunggulan kalau tidak sedang ditegakkan. */
      quotaEnforced: quotaEnforcementEnabled(),
      snapJsUrl: midtrans.snapJsUrl(),
      clientKey: midtrans.config().clientKey,
      metode: midtrans.daftarMetode(),
      pro: status,
      bolehBeli: isSchoolRole(req.currentUser),
      terakhir
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Gagal membaca rincian paket PRO.' });
  }
});

/* Aktivasi PRO luring dengan kode unik per sekolah.
 * Pembayaran daring (Midtrans) tidak tersedia di desktop, jadi paket PRO dibuka
 * lewat kode bertanda tangan yang dibuat pemilik aplikasi (lib/pro-license.js). */
app.post('/api/pro/aktivasi', requireRole('USER', 'SEKOLAH'), async (req, res) => {
  try {
    const kode = String((req.body || {}).kode || '').trim();
    if (!kode) return res.status(400).json({ error: 'Kode aktivasi wajib diisi.' });

    const npsn = String((req.currentUser && req.currentUser.npsn) || '').trim();
    if (!npsn) return res.status(400).json({ error: 'Akun ini bukan akun sekolah, jadi tidak punya NPSN untuk aktivasi.' });

    const hasil = await proLicense.verifyKode(kode, { npsn });
    if (!hasil.ok) return res.status(400).json({ error: hasil.alasan, code: hasil.kodeAlasan });

    const school = await getSchoolByNpsn(npsn);
    if (!school) return res.status(404).json({ error: 'Data sekolah tidak ditemukan di master lokal.' });

    /* Masa aktif diambil yang PALING AKHIR, bukan ditimpa.
     * Dua jalur PRO hidup berdampingan: kode aktivasi (luring) dan pembayaran Midtrans.
     * Kalau kode ditulis apa adanya, sekolah yang sudah PRO dari pembayaran sampai Juni 2027
     * lalu memasukkan kode yang berlaku sampai Januari 2027 akan kehilangan 5 bulan.
     * Karena itu tanggal yang lebih awal tidak boleh memendekkan masa aktif yang sudah ada. */
    let sampaiIso = hasil.sampai;
    const akunSekarang = await dbRequest('users', {
      school_id: 'eq.' + school.id,
      select: 'id,pro_until',
      limit: '1'
    }).catch(() => null);
    const barisAkun = Array.isArray(akunSekarang) ? akunSekarang[0] : null;
    const sampaiLama = barisAkun && barisAkun.pro_until ? new Date(barisAkun.pro_until) : null;
    if (sampaiLama && !Number.isNaN(sampaiLama.getTime()) && sampaiLama.getTime() > new Date(sampaiIso).getTime()) {
      sampaiIso = sampaiLama.toISOString();
    }

    await dbRequest('users', { school_id: 'eq.' + school.id }, {
      method: 'PATCH',
      body: { subscription_plan: 'PRO', pro_until: sampaiIso }
    });

    const bulan = Math.max(1, Math.min(60, Math.ceil((new Date(sampaiIso).getTime() - Date.now()) / (30 * 24 * 60 * 60 * 1000))));
    await dbRequest('pro_orders', { on_conflict: 'order_id' }, {
      method: 'POST',
      body: {
        order_id: 'KODE-' + school.npsn + '-' + Date.now().toString(36).toUpperCase(),
        user_id: (req.currentUser && req.currentUser.id) || null,
        school_id: school.id,
        npsn: school.npsn,
        nama_sekolah: school.nama_sekolah,
        plan: 'PRO',
        period_months: bulan,
        amount_dpp: 0,
        tax_rate: 0,
        amount_tax: 0,
        amount_gross: 0,
        status: 'PAID',
        payment_type: 'KODE',
        signature_verified: 1,
        pro_until_after: sampaiIso,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    });

    try {
      await createAuditLog({
        action: 'PRO_AKTIVASI_KODE',
        entityType: 'users',
        entityId: school.id,
        schoolId: school.id,
        metadata: { npsn: school.npsn, sampai: sampaiIso }
      });
    } catch (_) { /* audit bukan penghalang aktivasi */ }

    const sesi = getSession(req);
    if (sesi && sesi.user) sesi.user.subscriptionPlan = 'PRO';

    res.json({ ok: true, plan: 'PRO', proUntil: sampaiIso, message: 'Paket PRO aktif sampai ' + String(sampaiIso).slice(0, 10) + '.' });
  } catch (error) {
    console.error('[pro/aktivasi]', error);
    res.status(500).json({ error: 'Aktivasi gagal diproses: ' + error.message });
  }
});

app.post('/api/pro/order', requireRole('USER', 'SEKOLAH'), async (req, res) => {
  if (!midtrans.configured()) {
    return res.status(503).json({ ok: false, code: 'PRO_PAYMENT_NOT_CONFIGURED', error: 'Pembayaran belum siap di server ini: kunci Midtrans belum terpasang.' });
  }
  const user = req.currentUser;
  try {
    const jumlahTahun = Math.max(1, Math.min(3, Math.floor(Number((req.body || {}).tahun) || 1)));
    const tagihan = proPricing.hitungTagihan({ tahun: jumlahTahun });
    // Metode dipilih SEKOLAH di halaman kita (permintaan pemilik 2026-09-22). Dikirim ke
    // Midtrans sebagai enabled_payments berisi SATU nilai: menurut dokumentasi resmi, bila
    // hanya satu metode diisi, Snap TIDAK menampilkan daftar metode lagi dan langsung masuk
    // ke alur metode yang dipilih.
    const metode = String((req.body || {}).metode || '').trim();
    if (!midtrans.metodeDikenal(metode)) {
      return res.status(400).json({ ok: false, code: 'PRO_METODE_TIDAK_DIKENAL', error: 'Pilih dulu metode pembayarannya.' });
    }
    const konteks = await proOrders.konteksSekolah(user.npsn);
    if (!konteks.akun || !konteks.school) {
      return res.status(409).json({ ok: false, code: 'PRO_ACCOUNT_NOT_LINKED', error: 'Akun sekolah ini belum terhubung ke basis data, jadi paket PRO belum bisa dibeli. Hubungi admin kecamatan.' });
    }
    const orderId = midtrans.buatOrderId({ npsn: user.npsn });
    await proOrders.buatPesanan({
      order_id: orderId,
      user_id: konteks.akun.id,
      school_id: konteks.school.id,
      npsn: String(user.npsn || ''),
      nama_sekolah: String(user.namaSekolah || konteks.school.nama_sekolah || ''),
      plan: 'PRO',
      period_months: tagihan.bulan,
      amount_dpp: tagihan.dpp,
      tax_rate: tagihan.taxRate,
      amount_tax: tagihan.pajak,
      amount_gross: tagihan.gross,
      status: 'PENDING'
    });
    const snap = await midtrans.buatTransaksiSnap({
      orderId,
      grossAmount: tagihan.gross,
      itemName: 'PRO ' + tagihan.bulan + ' bulan',
      customer: { firstName: user.namaSekolah || 'Sekolah', email: user.googleEmail || null },
      finishUrl: BASE_URL + '/',
      enabledPayments: midtrans.metodeEnabled(metode)
    });
    res.json({
      ok: true,
      orderId,
      mode: midtrans.mode(),
      dpp: tagihan.dpp,
      pajak: tagihan.pajak,
      taxRate: tagihan.taxRate,
      gross: tagihan.gross,
      bulan: tagihan.bulan,
      keteranganPajak: tagihan.keteranganPajak,
      metode,
      token: snap.token,
      redirectUrl: snap.redirectUrl,
      clientKey: midtrans.config().clientKey,
      snapJsUrl: midtrans.snapJsUrl()
    });
  } catch (error) {
    const pesan = String((error && error.message) || error);
    if (pesan.indexOf('MIDTRANS_') === 0) {
      return res.status(502).json({ ok: false, code: pesan.split(':')[0], error: 'Gagal meminta pembayaran ke Midtrans: ' + pesan });
    }
    res.status(500).json({ ok: false, error: 'Gagal membuat pesanan PRO: ' + pesan });
  }
});

/* MENYELARASKAN STATUS PESANAN DENGAN MIDTRANS — jalur pengaman untuk notifikasi yang hilang.
 *
 * Kenapa ini ada: aktivasi PRO di jalur notifikasi webhook TIDAK PERNAH sampai di uji sandbox
 * pemilik (di log tidak ada satu pun baris [pro]). Notifikasi bisa hilang kalau URL notifikasi
 * belum diisi di dasbor Midtrans, kalau domain belum bisa dijangkau Midtrans, atau kalau
 * server sedang mati saat Midtrans mengirim. Akibatnya fatal: sekolah SUDAH BAYAR tetapi
 * tetap terlihat FREE, dan bisa membayar DUA KALI.
 *
 * Rute ini menanyakan status LANGSUNG ke Midtrans, lalu mengaktifkan lewat jalur yang SAMA
 * seperti notifikasi (activate_pro + penjaga pro_until_after), jadi tetap tidak ada dua jalur
 * aktivasi yang bisa saling menyimpang. Aman dipanggil berkali-kali: penjaganya pro_until_after.
 */
/* Membuat pesanan PRO DARING dari desktop.
 *
 * Kunci Midtrans tidak ada di sini; pesanan dibuat oleh Edge Function `pro-buat-pesanan`
 * yang memegang kunci itu. Desktop hanya meneruskan NPSN + metode pilihan sekolah, lalu
 * membuka URL pembayaran di peramban. Baris pesanan tetap dicatat LOKAL (status PENDING)
 * supaya halaman paket tahu ada pembayaran yang belum selesai — bukan menawarkan
 * "Bayar sekarang" lagi dan mengundang bayar dua kali. */
app.post('/api/pro/pesanan-online', requireRole('USER', 'SEKOLAH'), async (req, res) => {
  const user = req.currentUser;
  if (!proOnline.aktif()) {
    return res.status(503).json({ ok: false, code: 'PRO_ONLINE_NOT_CONFIGURED', error: 'Pembayaran daring belum diatur di perangkat ini.' });
  }
  try {
    /* TAHAP 3 (permintaan pemilik 2026-12-02): "supaya pembayaran berhasil untuk semua
     * sekolah". Dulu di sini ada penolakan 409 PRO_ACCOUNT_NOT_LINKED bila sekolah belum
     * punya akun di Supabase. Dua akibatnya:
     *   - 1.023 dari 1.058 sekolah di master tidak punya akun, jadi hampir semua sekolah
     *     tidak bisa membayar;
     *   - di laptop sekolah yang tidak memegang kunci Supabase, konteksSekolah() selalu
     *     kosong, sehingga SEMUA pembayaran ditolak lebih dulu di sini.
     * Sekarang keputusannya diserahkan ke Edge Function, yang memegang kunci dan
     * membuatkan akun sekolah bila perlu (lihat pastikanAkunSekolah di fungsi itu).
     * Konteks lokal tetap dipakai kalau ada — hanya untuk mencatat pesanan PENDING. */
    const konteks = await proOrders.konteksSekolah(user.npsn).catch(() => ({ akun: null, school: null }));
    const metode = String((req.body || {}).metode || '').trim();
    const hasil = await proOnline.buatPesanan({
      npsn: user.npsn,
      metode,
      tahun: (req.body || {}).tahun,
      username: user.username,
      namaSekolah: (konteks.school && konteks.school.nama_sekolah) || user.namaSekolah || ''
    });
    if (!hasil.ok) {
      return res.status(502).json({ ok: false, code: hasil.code || 'PRO_ONLINE_GAGAL', error: hasil.pesan || 'Pembayaran gagal dibuat.' });
    }
    /* Catatan lokal bersifat tambahan: kalau gagal, pembayaran tetap sah di server dan
     * statusnya tetap bisa ditarik lewat "Cek status pembayaran". */
    try {
      const now = new Date().toISOString();
      // Hanya dicatat kalau konteks Supabase-nya memang terbaca. Di laptop sekolah yang
      // tidak memegang kunci Supabase, konteks ini kosong — dan itu bukan alasan
      // pembayaran dianggap gagal: pesanannya sudah sah di server.
      if (konteks.akun && konteks.school) {
        await proOrders.buatPesanan({
          order_id: hasil.orderId,
          user_id: konteks.akun.id,
          school_id: konteks.school.id,
          npsn: String(user.npsn || ''),
          nama_sekolah: String(konteks.school.nama_sekolah || ''),
          plan: 'PRO',
          period_months: hasil.bulan || 12,
          amount_dpp: hasil.dpp || null,
          tax_rate: 0.11,
          amount_tax: hasil.pajak || null,
          amount_gross: hasil.gross || null,
          status: 'PENDING',
          created_at: now,
          updated_at: now
        });
      }
    } catch (catatError) {
      console.error('[pro/pesanan-online][catat]', catatError.message);
    }
    return res.json({
      ok: true,
      orderId: hasil.orderId,
      redirectUrl: hasil.redirectUrl,
      gross: hasil.gross,
      bulan: hasil.bulan,
      metode: metode || null
    });
  } catch (error) {
    console.error('[pro/pesanan-online]', error);
    res.status(500).json({ ok: false, error: 'Gagal membuat pesanan: ' + ((error && error.message) || error) });
  }
});

app.post('/api/pro/sinkron', requireRole('USER', 'SEKOLAH'), async (req, res) => {
  const user = req.currentUser;
  /* TOMBOL "CEK STATUS PEMBAYARAN" ADALAH JALUR AKTIVASI (keputusan pemilik 2026-12-01).
   *
   * Urutannya penting. Pembayaran lewat halaman paket web/Edge Function TIDAK
   * meninggalkan pesanan di basis data lokal, jadi memeriksa pesanan lokal lebih dulu
   * membuat tombol ini menjawab "belum ada pesanan" padahal pembayarannya sudah lunas.
   * Karena itu server ditanya LEBIH DULU, dan pemeriksaan Midtrans lokal hanya dipakai
   * kalau server belum mengenal pembayarannya.
   *
   * Hasilnya juga langsung ditulis ke basis data lokal (hanya menaikkan), sehingga status
   * PRO terpakai tanpa menutup aplikasi. */
  let dariServer = null;
  try {
    dariServer = await proStatusSync.selaraskan(user.npsn);
  } catch (error) {
    console.error('[pro/sinkron][server]', (error && error.message) || error);
  }
  const sampaiServer = dariServer && dariServer.proUntil ? new Date(dariServer.proUntil) : null;
  const aktifServer = Boolean(sampaiServer && !Number.isNaN(sampaiServer.getTime()) && sampaiServer.getTime() > Date.now());
  if (aktifServer) {
    return res.json({
      ok: true,
      aktif: true,
      status: 'PAID',
      sumber: 'server',
      sudahDiaktifkan: true,
      proUntil: sampaiServer.toISOString(),
      message: 'Pembayaran sudah terkonfirmasi di server.'
    });
  }
  if (!midtrans.configured()) {
    /* Desktop tidak memegang kunci Midtrans. Dulu cabang ini langsung menjawab "status
     * lokal" tanpa pernah memeriksa pesanannya, sehingga tombol "Cek status pembayaran"
     * tidak bisa mengonfirmasi apa pun kalau notifikasi tidak sampai (bug 2026-12-02).
     * Sekarang pesanannya ditanyakan ke Edge Function `pro-pesanan`, yang memegang kunci
     * dan menulis hasilnya ke database. Status lokal tetap dihormati: akun yang sudah PRO
     * tidak boleh tiba-tiba tampil FREE hanya karena jaringan sedang putus. */
    const lokal = user.id ? await proOrders.statusAkun(user.id).catch(() => null) : null;
    const aktifLokal = Boolean(lokal && lokal.aktif);

    let diperiksa = null;
    if (proOnline.aktif()) {
      // Tanpa nomor pesanan dari klien, pakai pesanan terakhir milik sekolah ini.
      let orderId = String((req.body || {}).orderId || '').trim();
      if (!orderId) {
        try {
          const konteks = await proOrders.konteksSekolah(user.npsn);
          if (konteks && konteks.school) {
            const terakhir = (await proOrders.daftarPesananSekolah(konteks.school.id, 1))[0] || null;
            orderId = terakhir && terakhir.order_id ? String(terakhir.order_id) : '';
          }
        } catch (_) { orderId = ''; }
      }
      if (orderId) diperiksa = await proOnline.periksaPesanan(orderId).catch(() => null);
    }

    if (diperiksa && diperiksa.ok && diperiksa.aktif) {
      // Fungsi sudah menulis pro_until di server; tarik sekali lagi supaya basis data
      // lokal ikut naik tanpa menutup aplikasi.
      const segar = await proStatusSync.selaraskan(user.npsn).catch(() => null);
      const sampai = (segar && segar.proUntil) || diperiksa.proUntil || null;
      return res.json({
        ok: true,
        aktif: true,
        status: 'PAID',
        sumber: 'pesanan',
        sudahDiaktifkan: Boolean(diperiksa.sudahDiaktifkan),
        proUntil: sampai,
        orderId: diperiksa.orderId || null,
        message: 'Pembayaran terkonfirmasi Midtrans. Paket PRO aktif.'
      });
    }

    const pesanDiperiksa = () => {
      if (!diperiksa) return null;
      if (!diperiksa.ok) return diperiksa.pesan || 'Pemeriksaan pesanan gagal.';
      if (diperiksa.status === 'PAID') return 'Pembayaran lunas, tetapi paket belum tercatat aktif. Coba lagi sebentar lagi.';
      if (diperiksa.midtrans === 'NOT_FOUND') return 'Midtrans belum mengenal pesanan ini — metode pembayaran belum dipilih. Buka halaman pembayaran, pilih metode, lalu periksa lagi.';
      if (diperiksa.status === 'EXPIRED') return 'Pesanan ini sudah kedaluwarsa. Buat pesanan baru untuk membayar.';
      if (diperiksa.status === 'FAILED') return 'Pembayaran pesanan ini gagal atau dibatalkan di Midtrans.';
      if (diperiksa.status === 'CANCELED') return 'Pesanan ini sudah dibatalkan. Buat pesanan baru untuk membayar.';
      if (diperiksa.status === 'PENDING') return 'Pembayaran belum masuk untuk pesanan ' + (diperiksa.orderId || '') + '. Kalau sudah membayar, tunggu sebentar lalu periksa lagi.';
      return null;
    };

    return res.json({
      ok: true,
      aktif: aktifLokal,
      status: aktifLokal ? 'PAID' : (diperiksa && diperiksa.status ? diperiksa.status : (dariServer ? 'PENDING' : 'NONE')),
      sumber: 'lokal',
      orderId: (diperiksa && diperiksa.orderId) || null,
      proUntil: aktifLokal ? lokal.proUntil : null,
      message: aktifLokal
        ? 'Paket PRO aktif menurut data yang tersimpan di perangkat ini.'
        : (pesanDiperiksa() || (dariServer
          ? 'Server belum mencatat pembayaran yang lunas untuk akun ini.'
          : 'Status ke server tidak bisa diperiksa sekarang. Periksa koneksi internet, lalu coba lagi.'))
    });
  }
  try {
    const konteks = await proOrders.konteksSekolah(user.npsn);
    if (!konteks.akun || !konteks.school) {
      return res.status(409).json({ ok: false, code: 'PRO_ACCOUNT_NOT_LINKED', error: 'Akun sekolah ini belum terhubung ke basis data.' });
    }
    const diminta = String((req.body || {}).orderId || '').trim();
    let pesanan = null;
    if (diminta) {
      pesanan = await proOrders.ambilPesanan(diminta);
      // Pesanan milik sekolah LAIN tidak boleh diperiksa dari sini.
      if (!pesanan || String(pesanan.school_id) !== String(konteks.school.id)) {
        return res.status(404).json({ ok: false, code: 'PRO_ORDER_NOT_FOUND', error: 'Pesanan itu bukan milik akun sekolah ini.' });
      }
    } else {
      pesanan = (await proOrders.daftarPesananSekolah(konteks.school.id, 1))[0] || null;
    }
    if (!pesanan) return res.json({ ok: true, status: 'NONE', aktif: false, proUntil: null, message: 'Belum ada pesanan paket PRO untuk akun ini.' });
    // Sudah pernah diaktifkan → cukup laporkan. TIDAK menanyakan Midtrans lagi dan TIDAK
    // mengaktifkan ulang, supaya masa berlaku tidak bisa ditambah berkali-kali.
    if (pesanan.pro_until_after) {
      const statusAkun = await proOrders.statusAkun(konteks.akun.id);
      return res.json({ ok: true, status: pesanan.status || 'PAID', aktif: Boolean(statusAkun && statusAkun.aktif), proUntil: pesanan.pro_until_after, orderId: pesanan.order_id, sudahDiaktifkan: true });
    }
    let mid = null;
    try {
      mid = await midtrans.ambilStatus(pesanan.order_id);
    } catch (error) {
      // 404 = Midtrans belum mengenal nomor pesanan ini (mis. kunci sandbox/produksi tertukar).
      // Dinyatakan apa adanya, bukan diubah menjadi "lunas".
      if (error && error.statusCode === 404) {
        return res.json({ ok: true, status: pesanan.status || 'PENDING', aktif: false, orderId: pesanan.order_id, message: 'Midtrans belum mengenal nomor pesanan ini.' });
      }
      throw error;
    }
    const jumlahMidtrans = Number(mid.gross_amount);
    if (Number.isFinite(jumlahMidtrans) && Number(pesanan.amount_gross) !== Math.round(jumlahMidtrans)) {
      await proOrders.perbaruiPesanan(pesanan.order_id, { raw_notification: mid });
      console.error('[pro] JUMLAH TIDAK COCOK (sinkron) order=' + pesanan.order_id + ' tagihan=' + pesanan.amount_gross + ' midtrans=' + mid.gross_amount);
      return res.status(409).json({ ok: false, code: 'PRO_AMOUNT_MISMATCH', error: 'Jumlah pembayaran tidak cocok dengan tagihan.' });
    }
    const status = midtrans.klasifikasi(mid.transaction_status, mid.fraud_status);
    const perubahan = {
      status,
      raw_notification: mid,
      payment_type: mid.payment_type || null,
      midtrans_transaction_id: mid.transaction_id || null,
      va_numbers: mid.va_numbers || null
    };
    if (status === 'PAID') {
      const hasil = await proOrders.aktifkanPro(pesanan.user_id, pesanan.period_months);
      let sampai = Array.isArray(hasil) ? hasil[0] : hasil;
      if (sampai && typeof sampai === 'object') sampai = sampai.pro_until || Object.values(sampai)[0] || null;
      perubahan.status = 'PAID';
      perubahan.paid_at = new Date().toISOString();
      perubahan.pro_until_after = sampai ? String(sampai) : null;
    }
    await proOrders.perbaruiPesanan(pesanan.order_id, perubahan);
    if (status === 'PAID') {
      await proOrders.catatAudit({
        actorUserId: pesanan.user_id,
        action: 'PRO_PAYMENT_PAID_SINKRON',
        entityType: 'pro_orders',
        entityId: pesanan.order_id,
        schoolId: pesanan.school_id,
        metadata: { payment_type: mid.payment_type || null, gross: mid.gross_amount || null, pro_until_after: perubahan.pro_until_after }
      });
    }
    console.log('[pro] sinkron order=' + pesanan.order_id + ' status=' + status);
    res.json({
      ok: true,
      status,
      aktif: status === 'PAID',
      proUntil: perubahan.pro_until_after || null,
      orderId: pesanan.order_id,
      paymentType: mid.payment_type || null
    });
  } catch (error) {
    console.error('[pro] gagal menyelaraskan status: ' + ((error && error.message) || error));
    res.status(500).json({ ok: false, error: 'Gagal memeriksa status pembayaran ke Midtrans.' });
  }
});

/* MEMBATALKAN PESANAN YANG MASIH MENUNGGU — supaya sekolah bisa GANTI METODE.
 *
 * Kenapa ini ada: satu pesanan membawa SATU metode (enabled_payments berisi satu nilai), dan
 * halaman mengunci tombol bayar selama masih ada pesanan PENDING (supaya tidak bayar dua kali).
 * Tanpa pembatalan, sekolah yang salah pilih metode — mis. terlanjur BNI VA padahal mau GoPay —
 * tertahan sampai VA kedaluwarsa 24 jam.
 *
 * Pengaman:
 *  1. Hanya pesanan MILIK sekolah ini.
 *  2. Hanya yang masih PENDING dan belum pernah mengaktifkan PRO.
 *  3. Status ditanyakan ULANG ke Midtrans sebelum membatalkan. Kalau ternyata sudah lunas,
 *     pembatalan DITOLAK dan sekolah diarahkan ke "Cek status pembayaran" — aktivasi tetap
 *     lewat satu jalur yang sama, tidak ada jalur aktivasi kedua di sini.
 */
app.post('/api/pro/batal', requireRole('USER', 'SEKOLAH'), async (req, res) => {
  if (!midtrans.configured()) {
    /* Desktop tidak memegang kunci Midtrans. Dulu cabang ini 503, sehingga sekolah yang
     * terlanjur membuat pesanan (mis. metodenya tidak tersedia) terkunci 24 jam tanpa
     * jalan keluar. Sekarang pembatalan dikerjakan Edge Function `pro-pesanan`. */
    if (!proOnline.aktif()) {
      return res.status(503).json({ ok: false, code: 'PRO_PAYMENT_NOT_CONFIGURED', error: 'Pembayaran belum siap di server ini: kunci Midtrans belum terpasang.' });
    }
    const userBatal = req.currentUser;
    try {
      let orderId = String((req.body || {}).orderId || '').trim();
      if (!orderId) {
        const konteks = await proOrders.konteksSekolah(userBatal.npsn);
        if (konteks && konteks.school) {
          const terakhir = (await proOrders.daftarPesananSekolah(konteks.school.id, 1))[0] || null;
          orderId = terakhir && terakhir.order_id ? String(terakhir.order_id) : '';
        }
      }
      if (!orderId) {
        return res.status(404).json({ ok: false, code: 'PRO_ORDER_NOT_FOUND', error: 'Tidak ada pesanan yang bisa dibatalkan.' });
      }
      const hasil = await proOnline.batalkanPesanan(orderId);
      if (hasil.ok) {
        console.log('[pro] batal (fungsi) order=' + orderId);
        return res.json({ ok: true, status: 'CANCELED', orderId });
      }
      const kode = hasil.code || 'PRO_BATAL_GAGAL';
      const status = kode === 'PRO_SUDAH_DIBAYAR' || kode === 'PRO_ORDER_SUDAH_AKTIF' ? 409 : 502;
      return res.status(status).json({ ok: false, code: kode, error: hasil.pesan || 'Gagal membatalkan pesanan.' });
    } catch (error) {
      console.error('[pro/batal][fungsi]', (error && error.message) || error);
      return res.status(500).json({ ok: false, error: 'Gagal membatalkan pesanan.' });
    }
  }
  const user = req.currentUser;
  try {
    const konteks = await proOrders.konteksSekolah(user.npsn);
    if (!konteks.akun || !konteks.school) {
      return res.status(409).json({ ok: false, code: 'PRO_ACCOUNT_NOT_LINKED', error: 'Akun sekolah ini belum terhubung ke basis data, jadi pesanan tidak bisa dibatalkan.' });
    }
    const diminta = String((req.body || {}).orderId || '').trim();
    const pesanan = diminta
      ? await proOrders.ambilPesanan(diminta)
      : ((await proOrders.daftarPesananSekolah(konteks.school.id, 1))[0] || null);
    // Pesanan milik sekolah LAIN tidak boleh dibatalkan dari sini.
    if (!pesanan || String(pesanan.school_id) !== String(konteks.school.id)) {
      return res.status(404).json({ ok: false, code: 'PRO_ORDER_NOT_FOUND', error: 'Pesanan itu bukan milik akun sekolah ini.' });
    }
    if (pesanan.pro_until_after) {
      return res.status(409).json({ ok: false, code: 'PRO_ORDER_SUDAH_AKTIF', error: 'Pesanan ini sudah diaktifkan, jadi tidak bisa dibatalkan.' });
    }
    if (String(pesanan.status || '').toUpperCase() !== 'PENDING') {
      return res.status(409).json({ ok: false, code: 'PRO_ORDER_TIDAK_BISA_DIBATALKAN', error: 'Pesanan ini tidak sedang menunggu pembayaran (status ' + (pesanan.status || 'tidak diketahui') + ').' });
    }

    // (1) Tanya Midtrans dulu — jangan sampai membatalkan pesanan yang sudah dibayar.
    let mid = null;
    try {
      mid = await midtrans.ambilStatus(pesanan.order_id);
    } catch (error) {
      // 404 = Midtrans belum mengenal nomor pesanan ini (mis. token dibuat tetapi metode
      // belum dipilih). Itu justru aman dibatalkan di sisi kita.
      if (!(error && error.statusCode === 404)) throw error;
    }
    if (mid) {
      const statusMid = midtrans.klasifikasi(mid.transaction_status, mid.fraud_status);
      if (statusMid === 'PAID') {
        await proOrders.perbaruiPesanan(pesanan.order_id, { raw_notification: mid });
        return res.status(409).json({
          ok: false,
          code: 'PRO_SUDAH_DIBAYAR',
          orderId: pesanan.order_id,
          error: 'Pembayaran untuk pesanan ini sudah masuk, jadi tidak dibatalkan. Paket diaktifkan lewat tombol "Cek status pembayaran".'
        });
      }
      if (statusMid === 'PENDING') {
        try {
          await midtrans.batalkanTransaksi(pesanan.order_id);
        } catch (error) {
          // 412 = Midtrans menolak membatalkan (mis. sudah settlement). Jangan diteruskan.
          if (error && error.statusCode === 412) {
            return res.status(409).json({ ok: false, code: 'PRO_TIDAK_BISA_DIBATALKAN', error: 'Midtrans menolak pembatalan pesanan ini — kemungkinan sudah dibayar. Tekan "Cek status pembayaran".' });
          }
          if (!(error && error.statusCode === 404)) throw error;
        }
      }
    }

    // (2) Tandai batal di sisi kita. FAILED sudah dikenal klasifikasi status.
    const tersimpan = await proOrders.perbaruiPesanan(pesanan.order_id, {
      status: 'FAILED',
      raw_notification: mid || null,
      midtrans_transaction_id: (mid && mid.transaction_id) || null
    });
    await proOrders.catatAudit({
      actorUserId: pesanan.user_id,
      action: 'PRO_ORDER_DIBATALKAN',
      entityType: 'pro_orders',
      entityId: pesanan.order_id,
      schoolId: pesanan.school_id,
      metadata: { alasan: 'sekolah mengganti metode pembayaran', status_midtrans: mid ? mid.transaction_status : null }
    });
    console.log('[pro] pesanan dibatalkan order=' + pesanan.order_id + ' npsn=' + String(user.npsn || ''));
    res.json({
      ok: true,
      orderId: pesanan.order_id,
      status: (tersimpan && tersimpan.status) || 'FAILED',
      message: 'Pesanan dibatalkan. Sekarang bisa pilih metode lain.'
    });
  } catch (error) {
    console.error('[pro] gagal membatalkan pesanan: ' + ((error && error.message) || error));
    res.status(500).json({ ok: false, error: 'Gagal membatalkan pesanan. Coba lagi sebentar lagi.' });
  }
});

app.post('/api/midtrans/notification', async (req, res) => {
  // TANPA login: yang memanggil rute ini Midtrans, bukan peramban. Keaslian dijaga
  // tanda tangan sha512(order_id + status_code + gross_amount + ServerKey).
  const body = req.body || {};
  const orderId = String(body.order_id || '').trim();
  try {
    if (!orderId) return res.status(400).json({ ok: false, error: 'order_id kosong' });
    const sah = midtrans.periksaTandaTangan({
      orderId,
      statusCode: body.status_code,
      grossAmount: body.gross_amount,
      signatureKey: body.signature_key
    });
    if (!sah) {
      console.warn('[pro] notifikasi Midtrans DITOLAK: tanda tangan tidak cocok, order=' + orderId);
      return res.status(401).json({ ok: false, error: 'tanda tangan tidak cocok' });
    }
    const pesanan = await proOrders.ambilPesanan(orderId);
    if (!pesanan) {
      console.warn('[pro] notifikasi untuk pesanan yang tidak dikenal: ' + orderId);
      return res.status(404).json({ ok: false, error: 'pesanan tidak dikenal' });
    }
    const jumlahNotifikasi = Number(body.gross_amount);
    if (Number.isFinite(jumlahNotifikasi) && Number(pesanan.amount_gross) !== Math.round(jumlahNotifikasi)) {
      await proOrders.perbaruiPesanan(orderId, { raw_notification: body, signature_verified: true });
      console.error('[pro] JUMLAH TIDAK COCOK order=' + orderId + ' tagihan=' + pesanan.amount_gross + ' notifikasi=' + body.gross_amount);
      return res.status(409).json({ ok: false, error: 'jumlah tidak cocok' });
    }
    const status = midtrans.klasifikasi(body.transaction_status, body.fraud_status);
    const perubahan = {
      status,
      signature_verified: true,
      raw_notification: body,
      payment_type: body.payment_type || null,
      midtrans_transaction_id: body.transaction_id || null,
      va_numbers: body.va_numbers || null
    };
    // Penjaga pengulangan: aktivasi HANYA dijalankan sekali, ditandai oleh pro_until_after
    // yang baru diisi setelah aktivasi berhasil. Midtrans memang mengirim ulang notifikasi.
    if (status === 'PAID' && !pesanan.pro_until_after) {
      const hasil = await proOrders.aktifkanPro(pesanan.user_id, pesanan.period_months);
      let sampai = Array.isArray(hasil) ? hasil[0] : hasil;
      if (sampai && typeof sampai === 'object') sampai = sampai.pro_until || Object.values(sampai)[0] || null;
      perubahan.status = 'PAID';
      perubahan.paid_at = new Date().toISOString();
      perubahan.pro_until_after = sampai ? String(sampai) : null;
    }
    const tersimpan = await proOrders.perbaruiPesanan(orderId, perubahan);
    await proOrders.catatAudit({
      actorUserId: pesanan.user_id,
      action: 'PRO_PAYMENT_' + status,
      entityType: 'pro_orders',
      entityId: orderId,
      schoolId: pesanan.school_id,
      metadata: { payment_type: body.payment_type || null, gross: body.gross_amount || null, pro_until_after: perubahan.pro_until_after || null }
    });
    console.log('[pro] notifikasi diproses order=' + orderId + ' status=' + status);
    res.json({ ok: true, status, proUntil: perubahan.pro_until_after || (tersimpan && tersimpan.pro_until_after) || null });
  } catch (error) {
    // Balasan bukan-2xx membuat Midtrans MENGIRIM ULANG notifikasi — itu yang kita mau bila
    // aktivasi gagal, supaya pembayaran yang sudah masuk tidak hilang diam-diam.
    console.error('[pro] gagal memproses notifikasi order=' + orderId + ': ' + ((error && error.message) || error));
    res.status(500).json({ ok: false, error: 'gagal memproses notifikasi' });
  }
});

/* Simpan sandi di komputer ini (isi otomatis di halaman login).
 * Hanya berlaku untuk komputer ini: tersimpan terenkripsi di %APPDATA%\BOSP.
 * GET sengaja menolak permintaan dari situs lain (lewat header Origin). */
app.get('/api/auth/kredensial', async (req, res) => {
  try {
    const asal = String(req.headers.origin || '');
    if (asal && !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(asal)) {
      return res.status(403).json({ tersimpan: false, error: 'Asal permintaan tidak diizinkan.' });
    }
    const k = await kredensialLokal.ambil();
    res.setHeader('Cache-Control', 'no-store');
    res.json(k ? { tersimpan: true, username: k.username, password: k.password } : { tersimpan: false });
  } catch (error) {
    console.error('[auth/kredensial]', error.message);
    res.json({ tersimpan: false });
  }
});

app.post('/api/auth/simpan-password', async (req, res) => {
  try {
    const sesi = getSession(req);
    if (!sesi || !sesi.user || !sesi.user.username) return res.status(401).json({ error: 'Sesi login tidak ditemukan.' });
    const { aktif, password } = req.body || {};
    if (!aktif) {
      await kredensialLokal.hapus(sesi.user.username);
      return res.json({ tersimpan: false, message: 'Sandi tidak lagi disimpan di komputer ini.' });
    }
    if (!password) return res.status(400).json({ error: 'Password wajib diisi.' });
    await kredensialLokal.simpan(sesi.user.username, password);
    res.json({ tersimpan: true, message: 'Sandi disimpan untuk login berikutnya.' });
  } catch (error) {
    console.error('[auth/simpan-password]', error);
    res.status(500).json({ error: 'Gagal menyimpan sandi: ' + error.message });
  }
});

app.post('/api/auth/logout', (req, res) => { clearSession(req, res); res.json({ ok: true }); });
app.get('/api/auth/google-status', async (req, res) => {
  const session = getSession(req);
  let ikatan = null;
  try { ikatan = await ikatanAkun.baca(); } catch (_) { ikatan = null; }
  res.json({
    configured: googleConfigured,
    mode: 'desktop-offline',
    // Desktop luring tidak punya kanal reset email; UI menyembunyikan tautannya.
    emailReset: false,
    // Satu instalasi satu akun: halaman login memakai ini untuk menutup pendaftaran.
    ikatan,
    authenticated: Boolean(session),
    user: session ? session.user : null
  });
});
/* Email Google yang menunggu verifikasi sekolah (sesi pendaftaran) */
app.get('/api/auth/google-pending', (req, res) => {
  const p = getPendingGoogle(req);
  res.json(p ? { pending: true, email: p.email } : { pending: false });
});
/* Selesaikan pendaftaran Google: verifikasi sekolah lalu simpan email ke DAFTAR SEKOLAH */
app.post('/api/auth/google-register', async (req, res) => {
  try {
    const p = getPendingGoogle(req);
    if (!p) return res.status(400).json({ error: 'Sesi pendaftaran Google berakhir. Silakan ulangi dari tombol "Login dengan Google".', code: 'GOOGLE_PENDING_EXPIRED' });
    const { npsn, namaSekolah, username, password: userPassword, kepalaSekolah, nipKepala, bendahara, nipBendahara } = req.body || {};
    if (!npsn || !namaSekolah) return res.status(400).json({ error: 'NPSN dan Nama Sekolah wajib diisi.' });
    const found = await findSchoolByIdentity(npsn, namaSekolah);
    if (!found) return res.status(404).json({ error: 'Data sekolah tidak ditemukan. Periksa NPSN dan Nama Sekolah.' });
    const wantEmail = p.email;
    const currentAkun = String(found.cells.P || '').trim();
    if (!isPurwadadi(found.cells.F)) {
      const school = await getSchoolByNpsn(npsn);
      if (!school || normalizeDistrict(school.kecamatan && school.kecamatan.nama) === 'purwadadi') {
        return res.status(409).json({ error: 'Data wilayah sekolah belum tersedia di Supabase.', code: 'SCHOOL_SCOPE_UNAVAILABLE' });
      }
      if (cleanAuthValue(school.nama_sekolah) !== cleanAuthValue(namaSekolah)) {
        return res.status(404).json({ error: 'NPSN dan Nama Sekolah tidak cocok.', code: 'SCHOOL_IDENTITY_MISMATCH' });
      }
      if (currentAkun) {
        return res.status(409).json({ error: 'NPSN sekolah ini sudah memiliki akun. Silakan login dengan akun yang sudah terdaftar.', code: 'SCHOOL_ACCOUNT_EXISTS' });
      }
      try {
        const result = await createGoogleSchoolUser({ email: wantEmail, school });
        const user = {
          npsn: school.npsn,
          namaSekolah: school.nama_sekolah,
          kecamatan: school.kecamatan && school.kecamatan.nama,
          kabupaten: 'Subang',
          provinsi: 'Jawa Barat',
          username: result.user.username,
          role: 'USER',
          provider: 'google',
          googleEmail: wantEmail,
          schoolId: school.id,
          kecamatan: school.kecamatan && school.kecamatan.nama,
          kabupaten: school.kabupaten && school.kabupaten.nama
        };
        setSession(res, user);
        clearPendingCookie(res);
        pendingGoogle.delete(p.token);
        return res.json({ registered: result.created, authenticated: true, automatic: true, user });
      } catch (error) {
        const status = error.code === 'SCHOOL_ACCOUNT_EXISTS' || error.code === 'GOOGLE_EMAIL_EXISTS' ? 409 : 502;
        return res.status(status).json({ error: error.message, code: error.code || 'SUPABASE_ACCOUNT_FAILED' });
      }
    }
    if (currentAkun && currentAkun.toLowerCase() !== wantEmail.toLowerCase()) {
      return res.status(409).json({ error: 'Sekolah ini sudah memiliki akun dengan email lain. Gunakan email tersebut saat login, atau hubungi administrator.', akunEmail: currentAkun });
    }
    let password = String(userPassword || '').trim() || null;
    const cells = {};
    if (!currentAkun) {
      password = password || crypto.randomBytes(12).toString('base64url');
      cells['P' + found.row.r] = wantEmail;
      cells['Q' + found.row.r] = await hashPassword(password);
      cells['R' + found.row.r] = 'USER';
    }
    // Data kepala/bendahara (jika diubah saat verifikasi tahap 2/3)
    if (kepalaSekolah != null) cells['L' + found.row.r] = String(kepalaSekolah).trim();
    if (nipKepala != null) cells['M' + found.row.r] = String(nipKepala).trim();
    if (bendahara != null) cells['N' + found.row.r] = String(bendahara).trim();
    if (nipBendahara != null) cells['O' + found.row.r] = String(nipBendahara).trim();
    if (Object.keys(cells).length) await applyEdits('DAFTAR SEKOLAH', cells, [], CURRENT_XLSX, CURRENT_XLSX);
    const user = { ...found.user, username: wantEmail, role: 'USER', provider: 'google', googleEmail: wantEmail, kabupaten: 'Subang', provinsi: 'Jawa Barat' };
    setSession(res, user);
    clearPendingCookie(res);
    pendingGoogle.delete(p.token);
    res.json({ registered: true, authenticated: true, user, password });
  } catch (e) {
    console.error('[auth/google-register]', e);
    res.status(500).json({ error: 'Pendaftaran gagal: ' + e.message });
  }
});
/* Batalkan sesi pendaftaran Google */
app.post('/api/auth/google-cancel', (req, res) => {
  const p = getPendingGoogle(req);
  if (p) pendingGoogle.delete(p.token);
  clearPendingCookie(res);
  res.json({ ok: true });
});
function requireAuth(req, res, next) {
  const PUBLIC_AUTH = ['/auth/me', '/auth/login', '/auth/logout', '/auth/google-status', '/auth/google-pending', '/auth/google-register', '/auth/google-cancel', '/auth/google-session'];
  if (PUBLIC_AUTH.includes(req.path)) return next();
  if (getSession(req)) return next();
  res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
}
app.use('/api', requireAuth);

/* Supabase pilot — read-only, tidak menggantikan current.xlsx pada Fase 1. */
app.get('/api/supabase/status', async (req, res) => {
  try {
    if (!supabaseConfigured()) {
      return res.json({ configured: false, connected: false, source: 'supabase' });
    }
    const pilot = await getPilotSummary();
    res.json({ configured: true, connected: true, host: supabaseHost(), ...pilot });
  } catch (e) {
    console.error('[supabase/status]', e.message);
    res.status(502).json({ configured: true, connected: false, error: 'Supabase tidak dapat diakses.' });
  }
});

/* ===== Alur OAuth Google (hanya aktif jika dikonfigurasi di .env) =====
 * Google dipakai sebagai jalur PENDAFTARAN akun sekolah:
 *  - email Google yang sudah cocok dengan kolom AKUN SEKOLAH → langsung masuk
 *  - email Google baru → sesi pendaftaran (pending) → verifikasi sekolah di frontend
 *    → email otomatis disimpan ke kolom AKUN SEKOLAH (P) di DAFTAR SEKOLAH
 */
if (googleConfigured) {
  passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: BASE_URL + '/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = String((profile.emails || []).find(e => e && e.value && e.value.includes('@'))?.value || '').trim();
      if (!email) return done(null, false, { message: 'NO_EMAIL' });
      const existingUser = await findUserByEmail(email);
      done(null, { email, existingUser });
    } catch (e) {
      console.error('[auth/google]', e);
      done(e);
    }
  }));

  // Mulai pendaftaran: redirect ke halaman pilih akun Google
  app.get('/auth/google', (req, res, next) => {
    const admin = getAdminSession(req);
    if (admin && admin.adminId) {
      const token = require('crypto').randomBytes(24).toString('hex');
      pendingAdminGoogle.set(token, { adminId: admin.adminId, user: admin, createdAt: Date.now() });
      res.setHeader('Set-Cookie', `${ADMIN_GOOGLE_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(PENDING_TTL_MS / 1000)}`);
    } else {
      const session = getSession(req);
      const schoolUser = session && session.user;
      if (schoolUser && ['USER', 'SEKOLAH'].includes(schoolUser.role)) {
        const token = require('crypto').randomBytes(24).toString('hex');
        pendingSchoolGoogle.set(token, { legacyRow: schoolUser.row || null, userId: schoolUser.id || null, user: schoolUser, createdAt: Date.now() });
        res.setHeader('Set-Cookie', `${SCHOOL_GOOGLE_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(PENDING_TTL_MS / 1000)}`);
      }
    }
    next();
  }, passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

  // Callback setelah user memilih & menyetujui akun Google
  app.get('/auth/google/callback',
    // Ditangani sendiri (bukan hanya failureRedirect) supaya galat yang DILEMPAR — mis. TokenError
    // dari kode otorisasi yang tidak sah — tidak berakhir sebagai 500. Sebabnya nyata: di jurnal
    // produksi ada 42 panggilan callback dengan parameter kacau, dan yang gagal dijawab 500.
    (req, res, next) => {
      passport.authenticate('google', { session: false }, (err, user) => {
        if (err) console.warn('[auth/google/callback] gagal:', (err && err.message) || err);
        if (err || !user) return res.redirect('/?login=google-fail');
        req.user = user;
        return next();
      })(req, res, next);
    },
    async (req, res) => {
      const { email, existingUser } = req.user;
      const adminPending = getPendingAdminGoogle(req);
      if (adminPending) {
        const conflict = await getUserByUsername(email) || await getUserByGoogleEmail(email);
        if (conflict && conflict.id !== adminPending.adminId) return res.redirect('/?admin-google=conflict');
        const updatedAdmin = await updateAdminCredentials(adminPending.adminId, { googleEmail: email });
        if (!updatedAdmin || updatedAdmin.id !== adminPending.adminId) {
          console.error('[auth/google/callback] Akun admin tidak berhasil diperbarui:', adminPending.adminId);
          return res.redirect('/?admin-google=update-failed');
        }
        const activeSession = getSession(req);
        const linkedAdmin = { ...(activeSession && activeSession.user && activeSession.user.adminId === adminPending.adminId ? activeSession.user : adminPending.user), googleEmail: email, provider: 'google' };
        if (!activeSession && adminPending.user) setSession(res, linkedAdmin);
        const handoff = createPendingGoogleSession(linkedAdmin);
        pendingAdminGoogle.delete(adminPending.token);
        appendSetCookie(res, `${ADMIN_GOOGLE_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
        return res.redirect('/?admin-google=linked&session_handoff=' + encodeURIComponent(handoff));
      }
      const schoolPending = getPendingSchoolGoogle(req);
      if (schoolPending) {
        const conflict = await findUserByEmail(email);
        if (conflict && (conflict.username || '').toLowerCase() !== (getSession(req)?.user?.username || '').toLowerCase()) {
          return res.redirect('/?school-google=conflict');
        }
        const session = getSession(req);
        const schoolUser = (session && session.user) || schoolPending.user;
        if (!schoolUser || !['USER', 'SEKOLAH'].includes(schoolUser.role)) return res.redirect('/?school-google=invalid');
        if (schoolUser.row) {
          // Akun lama tetap dipakai untuk login password; Google hanya ditautkan
          // sebagai identitas tambahan pada jalur legacy workbook.
          await applyEdits('DAFTAR SEKOLAH', { ['S' + schoolUser.row]: email }, [], CURRENT_XLSX, CURRENT_XLSX);
        } else if (schoolPending.userId) {
          const updatedSchool = await updateSupabaseUserIdentity(schoolPending.userId, { googleEmail: email });
          if (!updatedSchool || updatedSchool.id !== schoolPending.userId) return res.redirect('/?school-google=update-failed');
        } else {
          return res.redirect('/?school-google=update-failed');
        }
        schoolUser.googleEmail = email;
        schoolUser.provider = 'google';
        if (!session) setSession(res, schoolUser);
        const handoff = createPendingGoogleSession(schoolUser);
        pendingSchoolGoogle.delete(schoolPending.token);
        appendSetCookie(res, `${SCHOOL_GOOGLE_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
        return res.redirect('/?school-google=linked&session_handoff=' + encodeURIComponent(handoff));
      }
      if (existingUser) {
        const user = { ...existingUser, provider: 'google', googleEmail: email };
        if (activeSessionConflict(user, req)) return res.redirect('/?login=google-active');
        const handoff = createPendingGoogleSession(user);
        return res.redirect('/?login=google-ok&session_handoff=' + encodeURIComponent(handoff));
      }
      const token = require('crypto').randomBytes(24).toString('hex');
      pendingGoogle.set(token, { email, createdAt: Date.now() });
      res.setHeader('Set-Cookie', `${PENDING_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(PENDING_TTL_MS / 1000)}`);
      res.redirect('/?register=google');
    });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024 }
});
const regionalUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { files: regionalUpload.MAX_REGIONAL_FILES, fileSize: 30 * 1024 * 1024 }
});
/* Paket .bosp jauh lebih kecil dari batch PDF, tetapi batasnya tetap dipasang
 * supaya satu berkas aneh tidak menghabiskan memori. */
const paketUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { files: 50, fileSize: paketSekolah.MAX_BYTES }
});

async function persistRegionalGroups(req, groups) {
  const activePeriod = await activePeriodForAdmin(req.currentUser);
  assertGroupsMatchActivePeriod(activePeriod, groups);
  const schools = await listSchoolsInScope({ kecamatanId: req.currentUser.kecamatanId, regionalRole: req.currentUser.role });
  const allowed = new Map(schools.map(s => [String(s.npsn || '').trim(), s]));
  const persisted = [];
  for (const group of Array.isArray(groups) ? groups : []) {
    const npsn = String(group.npsn || '').trim();
    const school = allowed.get(npsn);
    if (!school || (group.schoolId && String(group.schoolId) !== String(school.id))) {
      const error = new Error('Sekolah berada di luar scope Admin Kecamatan.'); error.status = 403; error.code = 'REGIONAL_SCOPE_FORBIDDEN'; throw error;
    }
    const year = Number(group.year), semester = Number(group.semester);
    if (!Number.isInteger(year) || year < 2000 || year > 2100 || ![1, 2].includes(semester)) {
      const error = new Error('Periode dataset tidak valid.'); error.status = 422; error.code = 'PERIOD_INVALID'; throw error;
    }
    const period = await getOrCreatePeriod({ tahunAnggaran: year, semester, namaPeriode: `Semester ${semester === 1 ? 'I' : 'II'} ${year}` });
    for (const type of ['BKU', 'BHP']) {
      const rows = Array.isArray(group[type.toLowerCase()]) ? group[type.toLowerCase()] : [];
      if (!rows.length) continue;
      const files = Array.isArray(group.files) ? group.files : [];
      let saved;
      try {
        saved = await replaceTransactionDataset({
          schoolId: school.id, periodeId: period.id, datasetType: type, rows,
          sourceFilename: files.join(', ') || null,
          sourceHash: crypto.createHash('sha256').update(JSON.stringify({ files, type, rows })).digest('hex'),
          parserVersion: 'regional-multi-v1', uploadedBy: req.currentUser.id,
           metadata: { npsn, nama_sekolah: school.nama_sekolah, source_files: files, regional_role: req.currentUser.role, sumber_dana: canonicalSourceFund({ sumberDana: group.sumberDana }, {}) }

        });
      } catch (err) { throw teruskanGalatDataset(err, type, period && period.nama_periode); }
      persisted.push({ npsn, school: school.nama_sekolah, period: `${year}-S${semester}`, datasetType: type, rows: rows.length, dataset: Array.isArray(saved) ? saved[0] || saved : saved });
    }
    setPayloadEntry(npsn, { meta: { npsn, namaSekolah: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: 'Subang', sumberDana: canonicalSourceFund({ sumberDana: group.sumberDana }, {}) }, metadata: { ...(group.metadata || {}), sumber_dana: canonicalSourceFund({ sumberDana: group.sumberDana }, {}) }, periode: `${year}-S${semester}`, bku: group.bku || [], bhp: group.bhp || [] }, { published: true, owner: payloadOwnerKey(req) });
  }
  return persisted;
}

/* Koreksi satu sekolah dari panel editor Admin Kecamatan: staging saja, belum Sinkron. */
app.post('/api/admin/region/upload-correction', requireRegionalUpload, upload.single('pdf'), async (req, res) => {
  regionalCache.invalidateRegionalCache('region-upload-correction');
  try {
    if (!req.file) return res.status(400).json({ error: 'File PDF tidak ditemukan.', code: 'FILE_REQUIRED' });
    const result = await parsePdf(req.file.buffer);
    const npsn = String(result.meta && result.meta.npsn || '').trim();
    const targetNpsn = String(req.body && req.body.npsn || '').trim();
    const schools = await listSchoolsInScope({ kecamatanId: req.currentUser.kecamatanId, regionalRole: req.currentUser.role });
    const school = schools.find(s => String(s.npsn || '').trim() === npsn);
    if (!school || (targetNpsn && targetNpsn !== npsn)) return res.status(422).json({ error: 'PDF tidak cocok dengan sekolah yang dipilih.', code: 'PDF_SCHOOL_MISMATCH' });
    res.json({ ...result, filename: req.file.originalname || 'koreksi.pdf', staged: true, correction: true, school: school.nama_sekolah });
  } catch (e) {
    console.error('[admin/region/upload-correction]', e);
    res.status(e.status || 422).json({ error: e.message || 'Upload koreksi gagal.', code: e.code || 'REGIONAL_CORRECTION_FAILED' });
  }
});

/* Upload multi-file Admin Kecamatan: parse/validasi saja; tidak menyimpan ke database. */
app.post('/api/admin/region/upload-multi', requireRegionalUpload, regionalUploadMiddleware.array('pdfs', regionalUpload.MAX_REGIONAL_FILES), async (req, res) => {
  regionalCache.invalidateRegionalCache('region-upload-multi');
  try {
    const files = Array.isArray(req.files) ? req.files : [];
    const totalBytes = files.reduce((sum, file) => sum + Number(file.size || 0), 0);
    if (!files.length) return res.status(400).json({ error: 'Minimal satu file PDF wajib diunggah.', code: 'FILES_REQUIRED' });
    if (files.length > regionalUpload.MAX_REGIONAL_FILES) return res.status(413).json({ error: `Maksimal ${regionalUpload.MAX_REGIONAL_FILES} file per batch.`, code: 'FILES_LIMIT_EXCEEDED' });
    if (totalBytes > regionalUpload.MAX_REGIONAL_TOTAL_BYTES) return res.status(413).json({ error: 'Ukuran total batch melebihi batas 50 MB.', code: 'TOTAL_SIZE_LIMIT_EXCEEDED' });
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi untuk validasi scope.', code: 'SUPABASE_NOT_CONFIGURED' });
    const schools = await listSchoolsInScope({ kecamatanId: req.currentUser.kecamatanId, regionalRole: req.currentUser.role });
    const parsed = [];
    for (const file of files) {
      const name = file.originalname || 'file.pdf';
      if (!name.toLowerCase().endsWith('.pdf') && !/^application\/pdf/.test(file.mimetype || '')) {
        parsed.push({ filename: name, result: { meta: {}, bku: [], bhp: [] }, parseError: { code: 'FILE_NOT_PDF', message: 'File harus berformat PDF.' } }); continue;
      }
      try { assertPdfUpload(file); parsed.push({ filename: name, result: await parsePdf(file.buffer) }); }
      catch (error) { parsed.push({ filename: name, result: { meta: {}, bku: [], bhp: [] }, parseError: { code: error.code || 'PDF_PARSE_FAILED', message: error.message || 'PDF tidak dapat diproses.' } }); }
    }
    const parseErrors = parsed.filter(x => x.parseError).map(x => ({ filename: x.filename, ok: false, code: x.parseError.code, error: x.parseError.message }));
    const grouped = regionalUpload.groupParsedFiles(parsed.filter(x => !x.parseError), schools);
    const errors = parseErrors.concat(grouped.errors);
    if (errors.length) return res.status(422).json({ error: 'Batch ditolak; tidak ada data yang disimpan.', code: 'REGIONAL_BATCH_INVALID', files: grouped.results.concat(parseErrors), errors });
    res.json({ ok: true, staged: true, batch: { files: files.length, totalBytes, groups: grouped.groups.length }, files: grouped.results, groups: grouped.groups.map(g => ({ npsn: g.npsn, schoolId: g.school.id, school: g.school.nama_sekolah, year: g.year, semester: g.semester, files: g.files, bku: g.bku, bhp: g.bhp })) });
  } catch (e) {
    console.error('[admin/region/upload-multi]', e);
    res.status(e.status || 422).json({ error: e.message || 'Upload multi-file regional gagal.', code: e.code || 'REGIONAL_UPLOAD_FAILED' });
  }
});

/* Panel impor + kelengkapan (F4/F5): periode aktif, berapa sekolah sudah masuk, dan
 * daftar per sekolah. Angka "sudah masuk" dihitung dari dataset periode aktif yang
 * statusnya SYNCED/FORWARDED/VERIFIED/LOCKED — sama dengan sumber data editor, jadi
 * panel ini tidak bisa berbeda pendapat dengan daftar sekolah di editor. */
app.get('/api/admin/region/status-paket', requireRegionalRead, async (req, res) => {
  try {
    const activePeriod = await activePeriodForAdmin(req.currentUser);
    const schools = await listSchoolsInScope({ ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role });
    const statusBySchool = new Map();
    if (schools.length && activePeriod) {
      const payloads = await listRegionalTransactionPayloads({
        schoolIds: schools.map(s => s.id),
        periodeId: activePeriod.id,
        regionalRole: req.currentUser.role,
        includeRows: false
      });
      for (const item of payloads) {
        const dataset = (item.datasets || []).find(d => String(d.status || '').toUpperCase() !== 'DRAFT') || (item.datasets || [])[0] || null;
        statusBySchool.set(String(item.schoolId), {
          status: dataset && dataset.status ? String(dataset.status).toUpperCase() : null,
          uploaded_at: dataset && dataset.uploaded_at ? dataset.uploaded_at : null,
          jenis: (item.datasets || []).map(d => String(d.dataset_type || '').toUpperCase()).filter(Boolean)
        });
      }
    }
    const daftar = schools.map(s => {
      const info = statusBySchool.get(String(s.id)) || null;
      return {
        npsn: String(s.npsn || '').trim(),
        nama: s.nama_sekolah,
        masuk: Boolean(info),
        status: info ? info.status : null,
        uploaded_at: info ? info.uploaded_at : null,
        jenis: info ? info.jenis : []
      };
    });
    const sudahMasuk = daftar.filter(x => x.masuk).length;
    res.json({
      ok: true,
      periode: activePeriod ? {
        id: activePeriod.id,
        tahun_anggaran: activePeriod.tahun_anggaran,
        semester: activePeriod.semester,
        nama_periode: activePeriod.nama_periode
      } : null,
      ringkasan: { total: daftar.length, sudahMasuk, belumMasuk: Math.max(0, daftar.length - sudahMasuk) },
      sekolah: daftar
    });
  } catch (e) {
    console.error('[admin/region/status-paket]', e.message);
    res.status(502).json({ error: 'Status paket tidak dapat dimuat.', code: 'STATUS_PAKET_GAGAL' });
  }
});

/* ---------- Perangkat sekolah yang menunggu persetujuan ----------
 *
 * Kenapa ini perlu: sekolah menukar kode aktivasi jadi token lewat
 * `aktivasi-sekolah`, dan perangkatnya lahir berstatus MENUNGGU. Selama belum
 * disetujui, setiap kiriman ditolak (PERANGKAT_MENUNGGU). Dua rute ini yang
 * memberi jalan keluarnya tanpa harus membuka dasbor Supabase.
 *
 * Saklar yang dipakai tetap sama: anon key + BOSP_KUNCI_ADMIN, lewat Edge
 * Function yang SUDAH terpasang. Tidak ada tabel, rute, atau alur baru di sisi
 * sekolah — alur buat akun dengan kode aktivasi tidak disentuh sama sekali.
 *
 * Cakupan: daftar dari server disaring ulang di sini memakai sekolah yang ada di
 * kecamatan akun ini, jadi kunci admin yang bocor pun tidak membuka sekolah lain.
 */
app.get('/api/admin/region/perangkat', requireRegionalRead, async (req, res) => {
  try {
    const kesiapan = perangkatAdmin.siap();
    if (!kesiapan.siap) {
      return res.status(503).json({ error: kesiapan.alasan, code: 'KUNCI_ADMIN_BELUM_DIISI' });
    }
    const schools = await listSchoolsInScope({ ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role });
    if (!schools.length) return res.json({ ok: true, ringkasan: { menunggu: 0, aktif: 0, total: 0 }, perangkat: [] });

    const byNpsn = new Map(schools.map(s => [String(s.npsn || '').trim(), s]));
    const semua = await perangkatAdmin.daftar();

    const perangkat = semua
      .filter(r => byNpsn.has(r.npsn))
      .map(r => {
        const s = byNpsn.get(r.npsn) || {};
        return {
          id: r.id,
          npsn: r.npsn,
          nama: s.nama_sekolah || '',
          status: r.status,
          perangkat: r.sidik || '',
          dibuat_pada: r.dibuat_pada,
          disetujui_pada: r.disetujui_pada,
          terakhir_lihat: r.terakhir_lihat
        };
      });

    const menunggu = perangkat.filter(p => p.status === 'MENUNGGU').length;
    const aktif = perangkat.filter(p => p.status === 'AKTIF').length;
    res.json({ ok: true, ringkasan: { menunggu, aktif, total: perangkat.length }, perangkat });
  } catch (e) {
    console.error('[admin/region/perangkat]', e.message);
    res.status(502).json({ error: e.message || 'Daftar perangkat tidak dapat dimuat.', code: 'PERANGKAT_GAGAL' });
  }
});


/* ---------- Kunci admin server: isian sekali dari Pengaturan ----------
 *
 * Kenapa ada: kartu Perangkat Sekolah (dan Tarik dari Server) butuh
 * BOSP_KUNCI_ADMIN. Kunci itu sengaja tidak ditanam di installer, dan dulu satu-
 * satunya jalan mengisinya adalah .env di folder aplikasi (dilindungi Windows)
 * atau variabel lingkungan lewat setx. Di laptop yang belum diisi, kartunya
 * kosong dan pemilik membacanya sebagai "belum ada perangkat" (laporan
 * 2026-12-14).
 *
 * HANYA peran admin: rute memakai requireRegionalRead, dan halaman hanya
 * menampilkan isian ini untuk peran admin. Akun sekolah tidak pernah melihat
 * maupun bisa memanggilnya.
 *
 * Nilai kunci tidak pernah dikirim balik ke halaman. Simpan hanya dilakukan
 * setelah kunci diuji benar-benar bisa membaca daftar perangkat lewat Edge
 * Function yang SUDAH terpasang — tidak ada rute, tabel, atau alur baru.
 */
app.get('/api/admin/kunci', requireRegionalRead, (req, res) => {
  res.json({ ok: true, ...kunciAdmin.status() });
});

app.post('/api/admin/kunci', requireRegionalRead, async (req, res) => {
  const kandidat = String((req.body && req.body.kunci) || '').trim();
  if (!kandidat) return res.status(400).json({ error: 'Kunci admin masih kosong.' });
  const lama = process.env.BOSP_KUNCI_ADMIN || '';
  process.env.BOSP_KUNCI_ADMIN = kandidat;
  let jumlah = 0;
  try {
    const semua = await perangkatAdmin.daftar();
    jumlah = Array.isArray(semua) ? semua.length : 0;
  } catch (e) {
    /* Kunci tidak dipakai: kembalikan yang lama supaya kegagalan uji tidak
     * mematikan kunci yang sudah bekerja. */
    if (lama) process.env.BOSP_KUNCI_ADMIN = lama;
    else delete process.env.BOSP_KUNCI_ADMIN;
    return res.status(400).json({ error: 'Kunci ditolak: ' + (e.message || 'tidak bisa membaca daftar perangkat.') });
  }
  const hasil = kunciAdmin.simpan(kandidat);
  if (!hasil.ok) {
    if (lama) process.env.BOSP_KUNCI_ADMIN = lama;
    else delete process.env.BOSP_KUNCI_ADMIN;
    return res.status(500).json({ error: hasil.alasan });
  }
  log('kunci admin disimpan lewat Pengaturan oleh ' + (req.currentUser && req.currentUser.username) + ' (' + jumlah + ' perangkat terbaca)');
  res.json({ ok: true, jumlah, ...hasil.status });
});

/* ---------- Tarik data sekolah dari server ----------
 *
 * Kenapa perlu: aplikasi ini membaca basis data LOKAL. Data yang dikirim
 * sekolah berakhir di Supabase, jadi tanpa penarikan panel Kelengkapan Paket
 * selalu "0 dari N sekolah masuk" dan tombol Teruskan tidak meneruskan apa pun.
 *
 * Yang dikirim hanya NPSN sekolah di kecamatan akun ini. Daftarnya disusun dari
 * master lokal, bukan dari klien, jadi tarikan tidak bisa melebar ke kecamatan
 * lain. Penulisan memakai replaceTransactionDataset yang sama dengan impor
 * paket, sehingga semua panel admin yang sudah ada langsung melihat datanya.
 */
app.post('/api/admin/region/tarik', requireRegionalUpload, async (req, res) => {
  try {
    const kesiapan = tarikSekolah.siap();
    if (!kesiapan.siap) {
      return res.status(503).json({ error: kesiapan.alasan, code: 'KUNCI_ADMIN_BELUM_DIISI' });
    }
    const aktif = await activePeriodForAdmin(req.currentUser);
    if (!aktif) {
      return res.status(409).json({
        error: 'Periode aktif kecamatan belum diset. Tetapkan periode dulu supaya tarikan tahu periode mana yang diambil.',
        code: 'PERIODE_AKTIF_KOSONG'
      });
    }

    const schools = await listSchoolsInScope({ ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role });
    if (!schools.length) return res.status(409).json({ error: 'Tidak ada sekolah dalam cakupan akun ini.', code: 'SCOPE_KOSONG' });

    const npsn = schools.map(s => String(s.npsn || '').trim()).filter(Boolean);
    if (npsn.length > tarikSekolah.MAKS_SEKOLAH) {
      return res.status(413).json({
        error: 'Cakupan kecamatan ini ' + npsn.length + ' sekolah, sedangkan satu tarikan dibatasi ' + tarikSekolah.MAKS_SEKOLAH + '.',
        code: 'TERLALU_BANYAK_SEKOLAH'
      });
    }

    const data = await tarikSekolah.tarik({
      tahun: aktif.tahun_anggaran,
      semester: aktif.semester,
      npsn
    });
    const hasil = await tarikSekolah.simpanLokal(data, { userId: req.currentUser.id });

    try {
      await createAuditLog({
        actorUserId: req.currentUser.id,
        action: 'TARIK_SEKOLAH_DARI_SERVER',
        entityType: 'transaction_dataset',
        entityId: null,
        schoolId: null,
        metadata: { periode: aktif.id, sekolah: hasil.sekolah, ditulis: hasil.ditulis, dilewati: hasil.dilewati.length, gagal: hasil.gagal.length }
      });
    } catch (_) { /* jejak audit tidak boleh menggagalkan tarikan */ }

    res.json({ ok: true, ...hasil, diperiksa: npsn.length, ringkasanServer: { sekolahDariServer: (data.sekolah || []).length } });
  } catch (e) {
    console.error('[admin/region/tarik]', e.message);
    res.status(502).json({ error: e.message || 'Penarikan data gagal.', code: 'TARIK_GAGAL' });
  }
});

app.post('/api/admin/region/cabut-perangkat', requireRegionalUpload, async (req, res) => {
  try {
    const kesiapan = perangkatAdmin.siap();
    if (!kesiapan.siap) {
      return res.status(503).json({ error: kesiapan.alasan, code: 'KUNCI_ADMIN_BELUM_DIISI' });
    }
    const body = req.body || {};
    const diminta = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(v => String(v || '').trim()).filter(Boolean))];
    if (!diminta.length) return res.status(422).json({ error: 'Tidak ada perangkat yang dipilih.', code: 'PERANGKAT_KOSONG' });

    const schools = await listSchoolsInScope({ ...regionScopeFor(req.currentUser), regionalRole: req.currentUser.role });
    if (!schools.length) return res.status(403).json({ error: 'Tidak ada sekolah dalam cakupan akun ini.', code: 'REGIONAL_SCOPE_FORBIDDEN' });
    const npsnCakupan = new Set(schools.map(s => String(s.npsn || '').trim()));
    const milikCakupan = new Set((await perangkatAdmin.daftar()).filter(r => npsnCakupan.has(r.npsn)).map(r => r.id));

    let dicabut = 0;
    const gagal = [];
    for (const id of diminta) {
      if (!milikCakupan.has(id)) { gagal.push(id); continue; }
      try {
        dicabut += (await perangkatAdmin.cabut({ id })).diubah;
      } catch (e) {
        gagal.push(id);
        console.error('[admin/region/cabut-perangkat]', id, e.message);
      }
    }

    try {
      await createAuditLog({
        actorUserId: req.currentUser.id,
        action: 'CABUT_PERANGKAT_SEKOLAH',
        entityType: 'perangkat_sekolah',
        entityId: null,
        schoolId: null,
        metadata: { diminta: diminta.length, dicabut, ditolak: gagal.length }
      });
    } catch (_) { /* jejak audit tidak boleh menggagalkan pencabutan */ }

    res.json({ ok: true, dicabut, gagal: gagal.length });
  } catch (e) {
    console.error('[admin/region/cabut-perangkat]', e.message);
    res.status(502).json({ error: e.message || 'Pencabutan perangkat gagal.', code: 'CABUT_PERANGKAT_GAGAL' });
  }
});

/* Impor paket `.bosp` dari sekolah (F3). Laporan per berkas: satu paket rusak
 * tidak menggagalkan paket lain dalam batch yang sama. */
app.post('/api/admin/region/impor-paket', requireRegionalUpload, paketUploadMiddleware.array('pakets', 50), async (req, res) => {
  // Tanpa ini, daftar sekolah editor (yang di-cache per cakupan) masih versi lama
  // sehingga sekolah hasil impor tidak muncul sampai cache kedaluwarsa.
  regionalCache.invalidateRegionalCache('impor-paket');
  try {
    const files = Array.isArray(req.files) ? req.files : [];
    if (!files.length) return res.status(400).json({ error: 'Minimal satu berkas .bosp wajib diunggah.', code: 'FILES_REQUIRED' });
    const activePeriod = await activePeriodForAdmin(req.currentUser);
    const hasil = [];
    for (const file of files) {
      hasil.push(await paketImpor.imporPaket({
        buffer: file.buffer,
        namaBerkas: file.originalname || 'paket.bosp',
        admin: req.currentUser,
        activePeriod
      }));
    }
    const ringkasan = {
      diterima: hasil.filter(x => x.status === 'diterima').length,
      ditolak: hasil.filter(x => x.status === 'ditolak').length,
      perluTinjau: hasil.filter(x => x.status === 'perlu_tinjau').length
    };
    res.json({ ok: true, ringkasan, hasil });
  } catch (e) {
    console.error('[admin/region/impor-paket]', e);
    res.status(e.status || 500).json({ error: e.message || 'Impor paket gagal.', code: e.code || 'PAKET_IMPOR_GAGAL' });
  }
});

app.post('/api/admin/region/forward', requireRegionalUpload, async (req, res) => {
  regionalCache.invalidateRegionalCache('region-forward');
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const activePeriod = await activePeriodForAdmin(req.currentUser);
    if (!activePeriod) throw periodMismatchError(null, []);
    const schools = await listSchoolsInScope({ kecamatanId: req.currentUser.kecamatanId, regionalRole: 'ADMIN_KECAMATAN' });
    const forwarded = await forwardRegionalTransactionDatasets({ schoolIds: schools.map(s => s.id), periodeId: activePeriod.id, userId: req.currentUser.id });
    // Keputusan pemilik 2026-09-12: data RKAS BERHENTI di akun kecamatan yang
    // menyinkronkannya — tidak diteruskan ke Kabupaten maupun Super Admin. Karena itu
    // ARKAS tidak ikut diteruskan di sini; hanya BKU/BHP yang mengalir seperti sebelumnya.
    // Cakupan role tidak berubah: hanya ADMIN_KECAMATAN yang boleh meneruskan.
    res.json({ ok: true, forwarded, arkasForwarded: [] });
  } catch (e) {
    console.error('[admin/region/forward]', e);
    res.status(e.status || 502).json({ error: e.message || 'Penerusan sinkronisasi gagal.', code: e.code || 'REGIONAL_FORWARD_FAILED' });
  }
});

/* ===== PENGATURAN → BACKUP & RESTORE (permintaan pemilik 2026-11-28) =====
 * Semua operasi lokal, tanpa jaringan:
 *   - cadangkan sekarang  : bosp.db (VACUUM INTO, konsisten) + folder data
 *   - unduh cadangan      : berkas .db dari satu cadangan
 *   - pulihkan cadangan   : tulis penanda, penukaran terjadi saat aplikasi dibuka lagi
 *   - pulihkan dari berkas: unggah .db dari komputer lain
 * Pemulihan TIDAK menukar berkas saat SQLite terbuka (lihat lib/db-local.js). */
const backupUploadMiddleware = multer({ storage: multer.memoryStorage(), limits: { files: 1, fileSize: 512 * 1024 * 1024 } });
const requireBackupUser = requireRole('SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN', 'SEKOLAH', 'USER');
const appPathsBackup = require('./lib/app-paths');

function ringkasCadangan(item) {
  let bytes = Number(item.dbBytes || 0);
  try { if (!bytes && item.db && fs.existsSync(item.db)) bytes = fs.statSync(item.db).size; } catch (_) { /* ukuran opsional */ }
  let totalRows = null;
  try {
    const manifest = path.join(item.dir, 'manifest.json');
    if (fs.existsSync(manifest)) totalRows = Number(JSON.parse(fs.readFileSync(manifest, 'utf8')).totalRows || 0);
  } catch (_) { /* manifest opsional */ }
  return { name: item.name, at: item.at || item.createdAt || null, dbBytes: bytes, totalRows };
}

function berkasCadanganValid(berkas) {
  if (!Buffer.isBuffer(berkas) || berkas.length < 512) return false;
  return berkas.toString('utf8', 0, 15) === 'SQLite format 3';
}

app.get('/api/settings/backup/list', requireBackupUser, (req, res) => {
  try {
    const backups = (localBackup.listBackups() || []).map(ringkasCadangan);
    res.json({ ok: true, backupDir: appPathsBackup.BACKUP_DIR, keep: localBackup.MAX_BACKUPS, backups });
  } catch (e) {
    res.status(500).json({ error: 'Daftar cadangan gagal dibaca: ' + e.message, code: 'BACKUP_LIST_FAILED' });
  }
});

app.post('/api/settings/backup/run', requireBackupUser, async (req, res) => {
  try {
    const hasil = await localBackup.runBackup({ force: true, name: req.body && req.body.name });
    if (!hasil || hasil.ok !== true || hasil.created !== true) {
      return res.status(500).json({ error: (hasil && hasil.error) || 'Cadangan tidak dibuat.', code: hasil && hasil.error ? 'BACKUP_FAILED' : 'BACKUP_SKIPPED' });
    }
    res.json({ ok: true, dir: hasil.dir, dbBytes: hasil.dbBytes, dataFiles: hasil.dataFiles, totalRows: hasil.totalRows, backups: (localBackup.listBackups() || []).map(ringkasCadangan) });
  } catch (e) {
    res.status(500).json({ error: 'Cadangan gagal dibuat: ' + e.message, code: 'BACKUP_FAILED' });
  }
});

app.get('/api/settings/backup/download', requireBackupUser, (req, res) => {
  try {
    const target = localBackup.findBackup(req.query.name);
    if (!target || !target.db || !fs.existsSync(target.db)) {
      return res.status(404).json({ error: 'Cadangan tidak ditemukan.', code: 'BACKUP_TIDAK_DITEMUKAN' });
    }
    res.download(target.db, 'bosp-' + target.name + '.db');
  } catch (e) {
    res.status(500).json({ error: 'Cadangan gagal diunduh: ' + e.message, code: 'BACKUP_DOWNLOAD_FAILED' });
  }
});

/* Pulihkan dari daftar cadangan: hanya menulis penanda. */
app.post('/api/settings/backup/restore', requireBackupUser, (req, res) => {
  try {
    const target = localBackup.findBackup(req.body && req.body.name);
    if (!target || !target.db || !fs.existsSync(target.db)) {
      return res.status(404).json({ error: 'Cadangan tidak ditemukan.', code: 'BACKUP_TIDAK_DITEMUKAN' });
    }
    const penanda = appPathsBackup.dataPath('restore-pending.json');
    fs.mkdirSync(path.dirname(penanda), { recursive: true });
    fs.writeFileSync(penanda, JSON.stringify({
      app: 'bosp-restore', db: target.db, name: target.name, at: new Date().toISOString(),
      oleh: (req.currentUser && (req.currentUser.username || req.currentUser.email)) || ''
    }, null, 2), 'utf8');
    res.json({ ok: true, restart: true, name: target.name });
  } catch (e) {
    res.status(500).json({ error: 'Pemulihan gagal disiapkan: ' + e.message, code: 'RESTORE_FAILED' });
  }
});

/* Pulihkan dari berkas .db (pindah komputer / cadangan manual). */
app.post('/api/settings/backup/upload', requireBackupUser, backupUploadMiddleware.single('file'), (req, res) => {
  try {
    const berkas = req.file && req.file.buffer;
    if (!berkasCadanganValid(berkas)) {
      return res.status(422).json({ error: 'Berkas bukan basis data BOSP yang sah (.db).', code: 'RESTORE_FILE_INVALID' });
    }
    const folder = appPathsBackup.DATA_DIR;
    fs.mkdirSync(folder, { recursive: true });
    const tujuan = path.join(folder, 'restore-upload-' + new Date().toISOString().replace(/[:.]/g, '-') + '.db');
    fs.writeFileSync(tujuan, berkas);
    const penanda = appPathsBackup.dataPath('restore-pending.json');
    fs.writeFileSync(penanda, JSON.stringify({
      app: 'bosp-restore', db: tujuan, name: (req.file && req.file.originalname) || 'unggahan', at: new Date().toISOString(),
      oleh: (req.currentUser && (req.currentUser.username || req.currentUser.email)) || ''
    }, null, 2), 'utf8');
    res.json({ ok: true, restart: true, bytes: berkas.length });
  } catch (e) {
    res.status(500).json({ error: 'Berkas cadangan gagal disimpan: ' + e.message, code: 'RESTORE_UPLOAD_FAILED' });
  }
});

app.post('/api/admin/region/validate', requireRegionalRead, async (req, res) => {
  regionalCache.invalidateRegionalCache('region-validate');
  try {
    if (req.currentUser.role !== 'ADMIN_KABUPATEN') return res.status(403).json({ error: 'Validasi dataset hanya tersedia untuk Admin Kabupaten.', code: 'ROLE_FORBIDDEN' });
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const activePeriod = await activePeriodForAdmin(req.currentUser);
    if (!activePeriod) throw periodMismatchError(null, []);
    const nextStatus = String(req.body && req.body.status || 'VERIFIED').trim().toUpperCase();
    if (!['VERIFIED', 'LOCKED'].includes(nextStatus)) return res.status(422).json({ error: 'Status validasi tidak valid.', code: 'VALIDATION_STATUS_INVALID' });
    const schools = await listSchoolsInScope({ kabupatenId: req.currentUser.kabupatenId, regionalRole: 'ADMIN_KABUPATEN' });
    const allSchoolIds = schools.map(s => s.id);
    const directSmpIds = schools.filter(s => /^smp\s+negeri\b/i.test(String(s.nama_sekolah || ''))).map(s => s.id);
    const validated = await validateForwardedRegionalDatasets({ schoolIds: allSchoolIds, periodeId: activePeriod.id, userId: req.currentUser.id, nextStatus });
    const directSmpValidated = await validateForwardedRegionalDatasets({ schoolIds: directSmpIds, periodeId: activePeriod.id, userId: req.currentUser.id, nextStatus, sourceStatuses: ['SYNCED'] });
    // ARKAS tidak lagi divalidasi di sini: karena RKAS berhenti di kecamatan (keputusan
    // pemilik 2026-09-12), tidak akan pernah ada baris ARKAS berstatus FORWARDED untuk
    // divalidasi Kabupaten. Sekaligus menutup galat ARKAS 400 pada rute ini (Bagian I.1),
    // yang muncul justru karena pemanggilan yang tidak lagi diperlukan ini.
    res.json({ ok: true, status: nextStatus, validated, directSmpValidated, arkasValidated: [], arkasDirectSmpValidated: [] });
  } catch (e) {
    console.error('[admin/region/validate]', e);
    res.status(e.status || 502).json({ error: e.message || 'Validasi dataset gagal.', code: e.code || 'REGIONAL_VALIDATE_FAILED' });
  }
});

app.post('/api/admin/region/sync-multi', requireRegionalUpload, async (req, res) => {
  regionalCache.invalidateRegionalCache('region-sync-multi');
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const groups = Array.isArray(req.body && req.body.groups) ? req.body.groups : [];
    if (!groups.length) return res.status(422).json({ error: 'Tidak ada data staged untuk disinkronkan.', code: 'STAGED_DATA_REQUIRED' });
    await consumeActionQuota(req, 'UPLOAD');
    const persisted = await persistRegionalGroups(req, groups);
    const activePeriod = await activePeriodForAdmin(req.currentUser);
    const schools = await listSchoolsInScope({ kecamatanId: req.currentUser.kecamatanId, regionalRole: 'ADMIN_KECAMATAN' });
    const forwarded = await forwardRegionalTransactionDatasets({ schoolIds: schools.map(s => s.id), periodeId: activePeriod && activePeriod.id, userId: req.currentUser.id });
    // Sama seperti rute forward: RKAS berhenti di kecamatan (keputusan pemilik 2026-09-12).
    // Yang disinkronkan ke pusat hanya BKU/BHP.
    res.json({ ok: true, persisted, forwarded, arkasForwarded: [] });
  } catch (e) {
    console.error('[admin/region/sync-multi]', e);
    res.status(e.status || 502).json({ error: e.message || 'Sinkronisasi regional gagal.', code: e.code || 'REGIONAL_SYNC_FAILED' });
  }
});

/* ---------- Template Kertas Kerja: unggah & ikat periode (akun admin) ----------
 * Scope lama: docs/SCOPE-GABUNGAN-BOSP.md §5 & §14 — unggahan disimpan sebagai
 * versi baru (tidak menimpa), divalidasi minimal 11 sheet + sheet inti, lalu
 * diikat ke periode. Blok pengaturan admin memakainya lewat GET/POST di bawah. */
const templateUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: 60 * 1024 * 1024 }
});
const requireAdminTemplate = requireRole('SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN');

/* Versi DESKTOP berjalan di komputer sekolah tanpa admin. Kalau hanya admin yang boleh
 * mengunggah template, sekolah tidak punya cara sama sekali memperbarui template saat
 * kertas kerja berubah. Karena satu instalasi desktop hanya untuk satu akun sekolah
 * (lihat lib/ikatan-akun.js), template yang diunggah tetap hanya milik sekolah itu.
 * Di web (BOSP_DESKTOP tidak diisi) aturan lama tetap berlaku: admin saja. */
const DESKTOP_MODE = String(process.env.BOSP_DESKTOP || '') === '1';
function requireTemplateAccess(req, res, next) {
  /* req.currentUser baru diisi oleh requireRole(), jadi sesi harus dibaca dulu di sini. */
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (DESKTOP_MODE && ['USER', 'SEKOLAH'].includes(user.role)) {
    req.currentUser = user;
    return next();
  }
  return requireAdminTemplate(req, res, next);
}

app.get('/api/admin/templates', requireTemplateAccess, (req, res) => {
  try {
    res.json({ ok: true, ...templateRegistry.listTemplates() });
  } catch (e) {
    console.error('[admin/templates:list]', e);
    res.status(e.status || 500).json({ error: e.message || 'Daftar template gagal dimuat.', code: e.code || 'TEMPLATE_LIST_FAILED' });
  }
});

app.post('/api/admin/templates', requireTemplateAccess, templateUploadMiddleware.single('template'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Berkas template belum dipilih.', code: 'TEMPLATE_FILE_REQUIRED' });
    const record = await templateRegistry.saveTemplate({
      buffer: req.file.buffer,
      originalFilename: req.file.originalname,
      meta: {
        jenis: req.body && req.body.jenis,
        tahunAnggaran: req.body && req.body.tahunAnggaran,
        semester: req.body && req.body.semester,
        catatan: req.body && req.body.catatan
      },
      user: req.currentUser
    });
    res.json({ ok: true, template: record });
  } catch (e) {
    console.error('[admin/templates:upload]', e);
    res.status(e.status || 422).json({ error: e.message || 'Template gagal diunggah.', code: e.code || 'TEMPLATE_UPLOAD_FAILED' });
  }
});

app.post('/api/admin/templates/:id/bind', requireTemplateAccess, (req, res) => {
  try {
    const binding = templateRegistry.bindTemplate(req.params.id, {
      jenis: req.body && req.body.jenis,
      tahunAnggaran: req.body && req.body.tahunAnggaran,
      semester: req.body && req.body.semester
    }, req.currentUser);
    res.json({ ok: true, binding });
  } catch (e) {
    console.error('[admin/templates:bind]', e);
    res.status(e.status || 422).json({ error: e.message || 'Template gagal diikat ke periode.', code: e.code || 'TEMPLATE_BIND_FAILED' });
  }
});

app.post('/api/admin/templates/:id/status', requireTemplateAccess, (req, res) => {
  try {
    const record = templateRegistry.setTemplateStatus(req.params.id, req.body && req.body.status, req.currentUser);
    res.json({ ok: true, template: record });
  } catch (e) {
    console.error('[admin/templates:status]', e);
    res.status(e.status || 422).json({ error: e.message || 'Status template gagal diubah.', code: e.code || 'TEMPLATE_STATUS_FAILED' });
  }
});

/* Upload PDF → mapping otomatis ke kolom BKU & BHP */
app.post('/api/upload', requireSchoolUpload, upload.single('pdf'), async (req, res) => {
  regionalCache.invalidateRegionalCache('school-upload');
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File PDF tidak ditemukan pada request.' });
    }
    const name = req.file.originalname || 'file.pdf';
    if (!name.toLowerCase().endsWith('.pdf') && !/^application\/pdf/.test(req.file.mimetype)) {
      return res.status(400).json({ error: 'File harus berformat PDF.' });
    }
    assertPdfUpload(req.file);
    const result = await parsePdf(req.file.buffer);
    /* PDF hasil pindai (gambar) tidak punya lapisan teks. Aplikasi belum punya OCR,
     * jadi katakan terus terang daripada menampilkan tabel kosong. */
    const jumlahBaris = (result.bku || []).length + (result.bhp || []).length;
    if (!jumlahBaris) {
      const galat = new Error('Tidak ada tabel BKU/BHP yang terbaca. Kalau PDF ini hasil pindai (foto/scan), aplikasi belum mendukung OCR — cetak ulang PDF aslinya dari aplikasi BOSP.');
      galat.code = 'PDF_TIDAK_TERBACA';
      galat.status = 422;
      throw galat;
    }
    const user = validatePdfSchool(req, result.meta || {});
    result.filename = name;
    const owner = payloadOwnerKey(req);
    if (!pdfReviewStore.has(owner)) pdfReviewStore.set(owner, new Map());
    pdfReviewStore.get(owner).set(name, { buffer: Buffer.from(req.file.buffer), uploadedAt: Date.now() });
    const payload = { meta: result.meta || {}, bku: result.bku || [], bhp: result.bhp || [], periode: payloadPeriod({ meta: result.meta || {}, bku: result.bku || [], bhp: result.bhp || [] }) };
    // Upload hanya parse/normalisasi awal. Perhitungan resmi dilakukan sekali
    // pada /api/stage-payload setelah frontend menyelesaikan normalisasi data.
    setPayloadEntry(user.npsn, payload, { published: false, localOnly: true, owner: payloadOwnerKey(req) });
    res.json({ ...result, staged: true });
  } catch (e) {
    console.error('[upload]', e);
    res.status(e.status || 500).json({ error: e.message, code: e.code || 'UPLOAD_FAILED' });
  }
});

/* Upload PDF ARKAS — parser terpisah dari BKU/BHP */
app.post('/api/upload-arkas', requireSchoolUpload, upload.single('pdf'), async (req, res) => {
  regionalCache.invalidateRegionalCache('school-upload-arkas');
  try {
    if (!req.file) return res.status(400).json({ error: 'File PDF ARKAS tidak ditemukan.' });
    const name = req.file.originalname || 'file.pdf';
    if (!name.toLowerCase().endsWith('.pdf') && !/^application\/pdf/.test(req.file.mimetype)) {
      return res.status(400).json({ error: 'File ARKAS harus berformat PDF.' });
    }
    assertPdfUpload(req.file, 'File ARKAS harus berupa PDF valid.');
    const result = await parseArkasPdf(req.file.buffer);
    const user = validatePdfSchool(req, result.meta || {});
    result.filename = name;
    const owner = payloadOwnerKey(req);
    if (!pdfReviewStore.has(owner)) pdfReviewStore.set(owner, new Map());
    pdfReviewStore.get(owner).set(name, { buffer: Buffer.from(req.file.buffer), uploadedAt: Date.now() });
    if (supabaseConfigured() && process.env.BOSP_TEST_MODE !== 'true') {
      const school = await getSchoolByNpsn(user.npsn);
      const activePeriod = await activePeriodForSchool(school);
      if (!activePeriod) {
        const error = new Error('Periode aktif sekolah belum ditentukan untuk menyimpan ARKAS.');
        error.status = 428; error.code = 'ACTIVE_PERIOD_NOT_CONFIGURED'; throw error;
      }
      await replaceSchoolArkasDataset({
        schoolId: school.id,
        periodeId: activePeriod.id,
        rows: result.rows || [],
        sourceFilename: name,
        sourceHash: crypto.createHash('sha256').update(req.file.buffer).digest('hex'),
        parserVersion: 'arkas-upload-v1',
        uploadedBy: req.currentUser && req.currentUser.id,
        metadata: { npsn: school.npsn, nama_sekolah: school.nama_sekolah, sumber_dana: canonicalSourceFund(result.meta || {}, {}) }
      });
      result.persisted = true;
    }
    res.json(result);
  } catch (e) {
    console.error('[upload-arkas]', e);
    res.status(e.status || 500).json({ error: e.message, code: e.code || 'UPLOAD_ARKAS_FAILED' });
  }
});

/* ---------- Rekening koran bank → kolom P "Sisa di Bank" pada REKAP SEMESTER ----------
 *
 * Lingkup role: HANYA akun sekolah sendiri (USER / SEKOLAH) lewat requireSchoolUpload.
 * Role SUPER_ADMIN, ADMIN_KABUPATEN, dan ADMIN_KECAMATAN tidak memakai jalur ini —
 * mereka tetap memakai kolom P yang sudah ada.
 *
 * Saldo yang diambil = saldo pada TRANSAKSI TERAKHIR di BULAN PENUTUP periode yang
 * diminta. Baris ringkasan "Saldo Akhir" di dasar berkas TIDAK dipakai, karena bank
 * bisa mencetak sampai tanggal hari itu (mis. Januari s/d September) padahal periode
 * yang diminta cuma Semester I — saldo penutup berkas bukan jawabannya.
 *
 * Berkas hasil scan ditolak: tanpa lapisan teks, angkanya tidak bisa dipercaya.
 */
const bankStatementUpload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: 20 * 1024 * 1024 }
});

/* Bulan penutup periode, diambil dari periode aktif sekolah (semester/triwulan)
 * atau dari rentang tanggal periode admin. */
function bankStatementClosingMonth(adminPeriod) {
  const info = periodeInfo([], adminPeriod || null);
  if (info.akhir) return { bulan: info.akhir.getMonth() + 1, tahun: info.akhir.getFullYear(), sumber: 'rentang-periode' };
  const semester = Number((adminPeriod && adminPeriod.semester) || 0);
  const tahun = Number((adminPeriod && adminPeriod.tahun_anggaran) || 0);
  if ((semester === 1 || semester === 2) && tahun) return { bulan: semester * 6, tahun, sumber: 'semester' };
  return null;
}

app.post('/api/bank-statement', requireSchoolUpload, bankStatementUpload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Berkas rekening koran tidak ditemukan.', code: 'BANK_STATEMENT_FILE_REQUIRED' });
    }
    const name = req.file.originalname || 'rekening-koran.pdf';
    if (!name.toLowerCase().endsWith('.pdf') && !/^application\/pdf/.test(req.file.mimetype)) {
      return res.status(400).json({ error: 'Rekening koran harus berformat PDF.', code: 'BANK_STATEMENT_NOT_PDF' });
    }
    assertPdfUpload(req.file, 'Berkas rekening koran harus berupa PDF valid.');

    const berkas = await bankStatement.readStatement(req.file.buffer);
    if (!berkas.ok) {
      const scan = berkas.code === 'BANK_STATEMENT_SCAN_UNREADABLE';
      return res.status(422).json({
        error: scan
          ? 'Berkas ini hasil scan, jadi angkanya tidak bisa dibaca. Minta file PDF asli dari bank (unduhan internet banking), bukan hasil cetak yang dipindai.'
          : 'Berkas ini tidak dikenali sebagai rekening koran bank.',
        code: berkas.code
      });
    }

    // Kepemilikan berkas. NPSN di rekening koran wajib sama dengan NPSN akun
    // sekolah yang sedang login, supaya rekening koran sekolah lain tidak bisa
    // masuk ke kolom Sisa di Bank. Jalur ini tidak dipakai oleh role SUPER_ADMIN,
    // ADMIN_KABUPATEN, maupun ADMIN_KECAMATAN.
    const npsnSekolah = String(req.currentUser.npsn || '').trim();
    const identitas = berkas.identitas;
    if (!identitas || !identitas.npsn) {
      return res.status(422).json({
        error: 'Nomor NPSN tidak ditemukan di berkas ini, jadi kepemilikan rekening koran tidak bisa dipastikan. Pastikan berkasnya rekening koran asli dari bank.',
        code: 'BANK_STATEMENT_OWNER_UNKNOWN'
      });
    }
    if (identitas.npsn !== npsnSekolah) {
      return res.status(422).json({
        error: 'Rekening koran ini milik NPSN ' + identitas.npsn
          + (identitas.namaSingkat ? ' (' + identitas.namaSingkat + ')' : '')
          + ', bukan NPSN sekolah yang sedang login (' + (npsnSekolah || '-') + ').',
        code: 'BANK_STATEMENT_OWNER_MISMATCH'
      });
    }

    let adminPeriod = null;
    if (supabaseConfigured()) {
      try {
        const school = await getSchoolByNpsn(req.currentUser.npsn);
        adminPeriod = await activePeriodForSchool(school);
      } catch (error) {
        console.error('[bank-statement] periode tidak terbaca:', error.message);
      }
    }
    let penutup = bankStatementClosingMonth(adminPeriod);
    // Mode uji tanpa Supabase: periode boleh disebut eksplisit (YYYY-S1 / YYYY-S2)
    // supaya jalur ini tetap bisa diuji end-to-end di mesin lokal.
    if (!penutup && process.env.BOSP_TEST_MODE === 'true') {
      const match = /^(\d{4})-S([12])$/.exec(String(req.body.periode || '').trim());
      if (match) penutup = { bulan: Number(match[2]) * 6, tahun: Number(match[1]), sumber: 'uji' };
    }
    if (!penutup) {
      return res.status(428).json({
        error: 'Periode aktif sekolah belum ditentukan, jadi bulan penutup periode belum bisa diketahui.',
        code: 'ACTIVE_PERIOD_NOT_CONFIGURED'
      });
    }

    const hasil = bankStatement.saldoAkhirPeriode(berkas.rows, penutup.bulan, penutup.tahun);
    if (hasil.status !== 'OK') {
      return res.status(422).json({
        error: `Tidak ada transaksi pada ${bankStatement.MON_NAME[penutup.bulan]} ${penutup.tahun} di berkas ini.`,
        code: 'BANK_STATEMENT_PERIOD_EMPTY'
      });
    }

    const lengkap = berkas.kelengkapan.bertanggal === berkas.kelengkapan.bersaldo;
    res.json({
      ok: true,
      code: 'BANK_STATEMENT_OK',
      filename: name,
      periode: {
        bulan: penutup.bulan, namaBulan: bankStatement.MON_NAME[penutup.bulan],
        tahun: penutup.tahun, sumber: penutup.sumber
      },
      saldo: hasil.saldo,
      jumlahTransaksi: hasil.jumlah,
      tanggalTerakhir: hasil.terakhir
        ? `${String(hasil.terakhir.day).padStart(2, '0')}/${String(hasil.terakhir.month).padStart(2, '0')}/${hasil.terakhir.year}`
        : null,
      cakupanBerkas: berkas.tanggalData
        ? `${berkas.tanggalData.mulai.day}/${berkas.tanggalData.mulai.month}/${berkas.tanggalData.mulai.year} s.d ${berkas.tanggalData.akhir.day}/${berkas.tanggalData.akhir.month}/${berkas.tanggalData.akhir.year}`
        : null,
      kelengkapan: { ...berkas.kelengkapan, lengkap }
    });
  } catch (e) {
    console.error('[bank-statement]', e);
    res.status(e.status || 500).json({ error: e.message, code: e.code || 'BANK_STATEMENT_FAILED' });
  }
});

/* Review PDF: hanya file upload milik sesi aktif atau file project yang memang tersedia. */
function normalizedPdfName(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}
function findProjectPdf(filename) {
  const wanted = normalizedPdfName(filename);
  const roots = [
    path.join(__dirname, 'Contoh File Pdf'),
    path.join(__dirname, 'sample')
  ];
  const queue = roots.slice();
  while (queue.length) {
    const current = queue.shift();
    let entries = [];
    try { entries = fs.readdirSync(current, { withFileTypes: true }); } catch (_) { continue; }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) queue.push(full);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf') && normalizedPdfName(entry.name) === wanted) return full;
    }
  }
  return null;
}
app.get('/api/review-pdf', requireAuth, (req, res) => {
  const filename = path.basename(String(req.query.filename || '').split(',')[0].trim());
  if (!filename || !filename.toLowerCase().endsWith('.pdf')) return res.status(400).json({ error: 'Nama PDF tidak valid.', code: 'PDF_NAME_INVALID' });
  const owner = payloadOwnerKey(req);
  const stored = pdfReviewStore.get(owner)?.get(filename);
  if (stored?.buffer) {
    res.type('application/pdf').set('Content-Disposition', `inline; filename="${filename.replace(/"/g, '')}"`).send(stored.buffer);
    return;
  }
  const existing = findProjectPdf(filename);
  if (!existing) return res.status(404).json({ error: `File sumber "${filename}" belum tersedia. Upload ulang PDF jika file ini berasal dari upload baru.`, code: 'PDF_SOURCE_UNAVAILABLE' });
  res.type('application/pdf').set('Content-Disposition', `inline; filename="${filename.replace(/"/g, '')}"`).sendFile(existing);
});

/* Simpan payload staging ke runtime saja; tidak menyentuh Supabase dan tidak memakai quota. */
app.post('/api/stage-payload', requireSchoolPayloadSelf, async (req, res) => {
  regionalCache.invalidateRegionalCache('school-stage-payload');
  try {
    const body = req.body || {};
    const bodyNpsn = String(body.npsn || (body.meta && body.meta.npsn) || '').trim();
    const npsn = String(req.currentUser.npsn || '').trim();
    if (!bodyNpsn) return res.status(403).json({ error: 'NPSN scope wajib pada payload sekolah.', code: 'SCHOOL_SCOPE_REQUIRED' });
    if (bodyNpsn !== npsn) return res.status(403).json({ error: 'Payload hanya boleh berisi NPSN sekolah sendiri.', code: 'SCHOOL_SCOPE_FORBIDDEN' });
    const rawMetadata = body.metadata && typeof body.metadata === 'object' ? body.metadata : {};
    const documentEdits = rawMetadata.document_edits && typeof rawMetadata.document_edits === 'object' ? rawMetadata.document_edits : {};
    let payload = { meta: { ...(body.meta || {}), npsn }, periode: body.periode || (body.meta && body.meta.periode) || null, adminPeriod: body.adminPeriod || null, bku: body.bku || [], bhp: body.bhp || [], metadata: { ...rawMetadata, document_edits: documentEdits } };
    payload.periode = payloadPeriod(payload);
    const derived = await computeDerivedSnapshot(payload, getLatestPayloadEntry(npsn, payloadOwnerKey(req), false));
    payload = derived.payload;
    if (!setPayloadEntry(npsn, payload, { published: false, localOnly: true, owner: payloadOwnerKey(req), derivedSnapshot: derived.snapshot })) {
      return res.status(422).json({ error: 'Payload staging tidak dapat ditentukan.', code: 'PAYLOAD_PERIOD_REQUIRED' });
    }
    res.json({ ok: true, staged: true, derived: { version: derived.snapshot.version, fingerprint: derived.snapshot.fingerprint } });
  } catch (e) {
    console.error('[stage-payload]', e);
    res.status(e.status || 500).json({ error: e.message || 'Staging payload gagal.', code: e.code || 'STAGE_FAILED' });
  }
});

/* Sinkronkan BKU yang sudah dinormalisasi frontend ke engine sheet turunan. */
app.post('/api/sync-payload', requireSchoolPayloadSelf, async (req, res) => {
  regionalCache.invalidateRegionalCache('school-sync-payload');
  try {
    const body = req.body || {};
    const bodyNpsn = String(body.npsn || (body.meta && body.meta.npsn) || '').trim();
    const npsn = String(req.currentUser.npsn || '').trim();
    if (!bodyNpsn) return res.status(403).json({ error: 'NPSN scope wajib pada payload sekolah.', code: 'SCHOOL_SCOPE_REQUIRED' });
    if (bodyNpsn !== npsn) return res.status(403).json({ error: 'Payload hanya boleh berisi NPSN sekolah sendiri.', code: 'SCHOOL_SCOPE_FORBIDDEN' });
    const rawRekapEdits = body.rekapEdits && typeof body.rekapEdits === 'object' ? body.rekapEdits : {};
    const documentEdits = body.documentEdits && typeof body.documentEdits === 'object' ? body.documentEdits : {};
    let payload = { meta: { ...(body.meta || {}), npsn }, periode: body.periode || (body.meta && body.meta.periode) || null, bku: body.bku || [], bhp: body.bhp || [], derivedSnapshot: body.derivedSnapshot || null, metadata: { ...(body.metadata || {}), rekap_edits: rawRekapEdits, document_edits: documentEdits, sumber_dana: canonicalSourceFund(body.meta || {}, body.metadata || {}) } };
    payload.periode = payloadPeriod(payload);
    const previousEntry = getLatestPayloadEntry(npsn, payloadOwnerKey(req), false);
    const derived = await computeDerivedSnapshot(payload, previousEntry);
    payload = derived.payload;
    const school = await getSchoolByNpsn(npsn);
    const activePeriod = await activePeriodForSchool(school);
    const groups = [];
    for (const type of ['bku', 'bhp']) {
      const split = regionalUpload.splitRowsByPeriod(payload[type], type);
      if (split.invalid.length) { const error = new Error(`Periode ${type.toUpperCase()} tidak valid.`); error.status = 422; error.code = 'PERIOD_INVALID'; throw error; }
      for (const group of split.groups) groups.push({ year: group.year, semester: group.semester });
    }
    if (!groups.length) {
      const match = String(payload.periode || '').match(/^(\d{4})-S([12])(?:-|$)/i);
      if (match) groups.push({ year: Number(match[1]), semester: Number(match[2]) });
    }
    let periodeAktif = activePeriod;
    if (periodGateMode() === 'auto') {
      // Desktop per sekolah: periode mengikuti isi berkas, bukan menunggu admin.
      periodeAktif = (await alignPeriodForSchool(school, groups)) || activePeriod;
    } else {
      assertGroupsMatchActivePeriod(activePeriod, groups);
    }
    await consumeActionQuota(req, 'UPLOAD');
    const persistence = process.env.BOSP_TEST_MODE === 'true'
      ? { persisted: false, reason: 'TEST_MODE', datasets: [] }
      : await persistPayloadDatasets(req, payload, { npsn, sourceFiles: body.sourceFiles || [], parserVersion: 'school-sync-v1', activePeriod: periodeAktif });
    if (!setPayloadEntry(npsn, payload, { published: true, owner: payloadOwnerKey(req), derivedSnapshot: derived.snapshot })) {
      return res.status(422).json({ error: 'Periode payload tidak dapat ditentukan.', code: 'PAYLOAD_PERIOD_REQUIRED' });
    }
    res.json({ ok: true, persistence, derived: derived.snapshot, period: periodeAktif ? { id: periodeAktif.id, nama: periodeAktif.nama_periode, tahun: periodeAktif.tahun_anggaran, semester: periodeAktif.semester } : null });
  } catch (e) {
    console.error('[sync-payload]', e);
    res.status(e.status || 500).json({ error: e.message || 'Sinkronisasi gagal.', code: e.code || 'SYNC_FAILED' });
  }
});

/* ---------- Jalur A: ambil BKU/BHP dari folder aplikasi (TAMBAHAN) ----------
 * Sekolah menyimpan hasil cetak ARKAS — satu berkas per bulan — ke
 *   <Dokumen>\Kertas Kerja BOSP\Tahun\<tahun>\BKU  dan  ...\BHP
 * Dua rute di bawah hanya MEMBACA folder itu, lalu (kalau diminta) menyimpan
 * dataset dengan status DRAFT. Tidak ada PDF yang disalin, diunggah ke mana pun,
 * atau disimpan ke basis data. Rute lama tidak diubah sama sekali. */
app.get('/api/arkas/pindai', requireSchoolSession, async (req, res) => {
  try {
    const tahun = Number(req.query.tahun) || arkasFolder.tahunPerangkat();
    const dokumen = arkasFolder.folderDokumen();
    /* Pemilik berkas diperiksa SAAT PINDAI, bukan menunggu Simpan Draf. Aturannya
     * sama dengan tombol Upload PDF (validatePdfSchool): NPSN + nama sekolah di
     * dalam PDF wajib sama dengan sekolah yang sedang login. Berkas asing
     * langsung tampil sebagai DITOLAK dan tidak pernah dihitung "tersedia". */
    const hasil = await arkasFolder.pindai({
      dokumen, tahun, bacaPdf: parsePdf,
      validasi: isi => validatePdfSchool(req, isi && isi.meta)
    });
    res.json({
      ok: true,
      tahun,
      folder: {
        akar: hasil.folder.akar,
        tahunDir: hasil.folder.tahunDir,
        bku: hasil.folder.jenis.BKU,
        bhp: hasil.folder.jenis.BHP,
        dibuat: hasil.folder.dibuat
      },
      berkas: hasil.berkas.map(b => ({
        jenis: b.jenis,
        bulan: b.bulan,
        namaBulan: arkasFolder.NAMA_BULAN[b.bulan - 1],
        namaBerkas: b.nama,
        sumberBulan: b.sumberBulan,
        diubah: new Date(b.mtime).toISOString()
      })),
      peringatan: hasil.peringatan,
      diabaikan: hasil.diabaikan.map(d => ({ nama: path.basename(d.jalur), alasan: d.alasan })),
      ditolak: (hasil.ditolak || []).map(d => ({
        nama: d.nama,
        jenis: d.jenis,
        kode: d.kode,
        alasan: d.alasan,
        namaBulan: d.bulan ? arkasFolder.NAMA_BULAN[d.bulan - 1] : null
      })),
      semester: Object.values(hasil.semester).map(s => {
        const cek = arkasFolder.periksaSinkron(s);
        return {
          nama: s.nama,
          angka: s.angka,
          tahun: s.tahun,
          bulanAdaBku: s.bku.map(b => arkasFolder.NAMA_BULAN[b - 1]),
          bulanAdaBhp: s.bhp.map(b => arkasFolder.NAMA_BULAN[b - 1]),
          lengkap: s.lengkap,
          bulanKurang: s.kurang.map(b => arkasFolder.NAMA_BULAN[b - 1]),
          bolehSinkron: cek.boleh,
          pesanSinkron: cek.pesan
        };
      })
    });
  } catch (e) {
    console.error('[arkas/pindai]', e);
    res.status(e.status || 500).json({ error: e.message || 'Folder tidak dapat dipindai.', code: e.code || 'ARKAS_PINDAI_GAGAL' });
  }
});

app.post('/api/arkas/simpan-draf', requireSchoolSession, async (req, res) => {
  try {
    const body = req.body || {};
    const tahun = Number(body.tahun) || arkasFolder.tahunPerangkat();
    const semester = Number(body.semester);
    if (![1, 2].includes(semester)) {
      return res.status(422).json({ error: 'Semester harus 1 atau 2.', code: 'SEMESTER_INVALID' });
    }
    const npsn = String(req.currentUser.npsn || '').trim();
    if (!npsn) return res.status(403).json({ error: 'NPSN scope wajib.', code: 'SCHOOL_SCOPE_REQUIRED' });

    const dokumen = arkasFolder.folderDokumen();
    const hasil = await arkasFolder.pindai({
      dokumen, tahun, bacaPdf: parsePdf,
      validasi: isi => validatePdfSchool(req, isi && isi.meta)
    });
    const namaPeriode = 'Semester ' + (semester === 1 ? 'I' : 'II') + ' ' + tahun;
    const kumpulan = hasil.semester[namaPeriode];
    if (!kumpulan) {
      return res.status(404).json({ error: 'Periode ' + namaPeriode + ' tidak dikenal.', code: 'PERIODE_TIDAK_DIKENAL' });
    }

    const awal = semester === 1 ? 1 : 7;
    const akhir = semester === 1 ? 6 : 12;
    /* Ada berkas milik sekolah lain di periode ini? Batalkan seluruh draf, sama
     * seperti tombol Upload PDF yang menolak berkas asing — bukan menyaringnya
     * diam-diam, supaya sekolah tidak menyangka datanya lengkap. Berkas yang
     * bulannya tidak diketahui ikut dihitung: bisa jadi justru berkas asing. */
    const asing = (hasil.ditolak || []).filter(d => d.bulan === null || (d.bulan >= awal && d.bulan <= akhir));
    if (asing.length) {
      return res.status(403).json({
        error: 'Draf tidak disimpan: ' + asing.map(d => d.nama).join(', ') + ' bukan milik sekolah ini. '
          + 'Pindahkan berkas itu dari folder Kertas Kerja BOSP, lalu pindai ulang.',
        code: 'PDF_SCHOOL_MISMATCH',
        berkas: asing.map(d => ({ nama: d.nama, alasan: d.alasan }))
      });
    }
    const terpilih = hasil.berkas.filter(b => b.bulan >= awal && b.bulan <= akhir);
    if (!terpilih.length) {
      return res.status(422).json({ error: 'Belum ada berkas untuk ' + namaPeriode + '.', code: 'BERKAS_KOSONG' });
    }

    /* Aturan pemilik berkas: SAMA persis dengan tombol Upload PDF. NPSN dan Nama
     * Sekolah di dalam PDF wajib sama dengan sekolah yang sedang login. Dulu jalur
     * folder tidak memeriksanya, sehingga sekolah A bisa memetakan PDF sekolah B
     * hanya dengan menaruh berkasnya di folder bersama (laporan pemilik 2026-12-05:
     * "harusnya itu ditolak kaya alur upload file pdf"). */
    const dibaca = await arkasFolder.bacaBerkas(terpilih, parsePdf, {
      validasi: isi => validatePdfSchool(req, isi && isi.meta)
    });
    if (dibaca.ditolak.length) {
      const nama = dibaca.ditolak.map(d => d.nama);
      return res.status(403).json({
        error: 'Draf tidak disimpan: ' + nama.join(', ') + ' bukan milik sekolah ini. '
          + 'Pindahkan berkas itu dari folder Kertas Kerja BOSP, lalu pindai ulang.',
        code: 'PDF_SCHOOL_MISMATCH',
        berkas: dibaca.ditolak
      });
    }
    if (!dibaca.bku.length && !dibaca.bhp.length) {
      return res.status(422).json({
        error: 'Berkas ' + namaPeriode + ' tidak menghasilkan baris BKU/BHP.',
        code: 'BARIS_KOSONG',
        peringatan: hasil.peringatan
      });
    }

    /* Draf TIDAK ditulis ke transaction_datasets: fungsi itu selalu menyimpan
     * status SYNCED (terbukti saat diuji), padahal draf belum boleh terlihat
     * admin dan belum boleh diteruskan. Yang disimpan hanya barisnya. */
    const bulanAda = [...new Set([...kumpulan.bku, ...kumpulan.bhp])]
      .sort((a, b) => a - b)
      .map(b => arkasFolder.NAMA_BULAN[b - 1]);
    /* Draf periode yang sama DITIMPA (arahan pemilik 2026-12-04: "mau simpan draf
     * bisa menimpa draf lama yang periodenya sama"). Yang disimpan hanya satu berkas
     * per sekolah+periode, jadi menyimpan ulang otomatis mengganti isinya; waktu
     * `dibuat` tetap dipertahankan oleh drafLokal.simpan. */
    const drafSebelumnya = drafLokal.ambil({ npsn, periode: namaPeriode });
    const draf = drafLokal.simpan({
      npsn,
      periode: namaPeriode,
      tahun,
      semester,
      bku: dibaca.bku,
      bhp: dibaca.bhp,
      /* Pemilik berkas yang barusan diperiksa. Draf lama tidak punya medan ini;
       * saat draf seperti itu dibuka, berkas sumbernya diperiksa ulang. */
      pemilik: dibaca.identitas,
      sumber: dibaca.terbaca,
      bulan: bulanAda,
      kurang: kumpulan.kurang.map(b => arkasFolder.NAMA_BULAN[b - 1]),
      peringatan: hasil.peringatan
    });

    res.json({
      ok: true,
      periode: { nama: namaPeriode, tahun, semester },
      ditimpa: Boolean(drafSebelumnya),
      diperbaruiSebelumnya: drafSebelumnya ? drafSebelumnya.diperbarui || null : null,
      draf,
      berkas: dibaca.terbaca,
      gagal: dibaca.gagal,
      peringatan: hasil.peringatan,
      lengkap: kumpulan.lengkap,
      bulanKurang: kumpulan.kurang.map(b => arkasFolder.NAMA_BULAN[b - 1])
    });
  } catch (e) {
    console.error('[arkas/simpan-draf]', e);
    res.status(e.status || 500).json({ error: e.message || 'Draf gagal disimpan.', code: e.code || 'ARKAS_DRAF_GAGAL' });
  }
});

/* Daftar draf milik sekolah yang sedang masuk. Hanya draf; dataset yang sudah
 * tersinkron tetap dibaca lewat /api/dataset-history seperti biasa. */
app.get('/api/arkas/draf', requireSchoolSession, async (req, res) => {
  try {
    const npsn = String(req.currentUser.npsn || '').trim();
    if (!npsn) return res.status(403).json({ error: 'NPSN scope wajib.', code: 'SCHOOL_SCOPE_REQUIRED' });
    res.json({ ok: true, items: drafLokal.daftar({ npsn }) });
  } catch (e) {
    console.error('[arkas/draf]', e);
    res.status(500).json({ error: e.message || 'Daftar draf gagal dimuat.', code: 'ARKAS_DRAF_GAGAL' });
  }
});

/* Isi lengkap satu draf. Dipakai saat kartu DRAFT di Folder Riwayat Data diklik:
 * barisnya lalu ditampilkan ke tab BKU, BHP, PAJAK, dan seterusnya. Hanya draf
 * milik NPSN yang sedang masuk yang bisa dibaca. */
app.get('/api/arkas/draf/:periode', requireSchoolSession, async (req, res) => {
  try {
    const npsn = String(req.currentUser.npsn || '').trim();
    if (!npsn) return res.status(403).json({ error: 'NPSN scope wajib.', code: 'SCHOOL_SCOPE_REQUIRED' });
    const periode = String(req.params.periode || '').trim();
    const draf = drafLokal.ambil({ npsn, periode });
    if (!draf) return res.status(404).json({ error: 'Draf ' + periode + ' tidak ditemukan.', code: 'DRAF_TIDAK_ADA' });

    /* Draf yang dibuat sebelum aturan "berkas harus milik sekolah sendiri" tidak
     * menyimpan `pemilik`. Berkas sumbernya masih ada di folder? Baca ulang
     * identitasnya — draf berisi data sekolah lain tidak boleh dibuka sama sekali,
     * karena begitu terbuka datanya langsung masuk ke tab BKU/BHP/PAJAK. */
    let pemilik = draf.pemilik && draf.pemilik.npsn ? draf.pemilik : null;
    if (!pemilik && Array.isArray(draf.sumber) && draf.sumber.length) {
      const dokumen = arkasFolder.folderDokumen();
      for (const nama of draf.sumber) {
        const jalur = arkasFolder.cariBerkas({ dokumen, tahun: draf.tahun, nama });
        if (!jalur) continue;
        let isi = null;
        try { isi = await parsePdf(fs.readFileSync(jalur)); } catch (_) { continue; }
        if (!isi || !isi.meta || !isi.meta.npsn) continue;
        pemilik = { npsn: String(isi.meta.npsn || '').trim(), namaSekolah: String(isi.meta.namaSekolah || '').trim() };
        break;
      }
    }
    if (pemilik && pemilik.npsn && pemilik.npsn !== npsn) {
      return res.status(409).json({
        error: 'Draf ' + periode + ' dibuat dari berkas ' + (pemilik.namaSekolah || 'sekolah lain')
          + ' (NPSN ' + pemilik.npsn + '), bukan sekolah ini. Hapus draf itu lalu pindai ulang folder.',
        code: 'DRAF_SEKOLAH_LAIN',
        pemilik
      });
    }
    res.json({ ok: true, draf });
  } catch (e) {
    console.error('[arkas/draf/isi]', e);
    res.status(500).json({ error: e.message || 'Draf gagal dibaca.', code: 'ARKAS_DRAF_GAGAL' });
  }
});

/* Membuang satu draf. Berkas PDF di folder user tidak ikut disentuh. */
app.delete('/api/arkas/draf/:periode', requireSchoolSession, async (req, res) => {
  try {
    const npsn = String(req.currentUser.npsn || '').trim();
    if (!npsn) return res.status(403).json({ error: 'NPSN scope wajib.', code: 'SCHOOL_SCOPE_REQUIRED' });
    const periode = String(req.params.periode || '').trim();
    const terhapus = drafLokal.hapus({ npsn, periode });
    res.json({ ok: terhapus, periode });
  } catch (e) {
    console.error('[arkas/draf/hapus]', e);
    res.status(500).json({ error: e.message || 'Draf gagal dihapus.', code: 'ARKAS_DRAF_GAGAL' });
  }
});

/* ---------- Paket .bosp untuk admin kecamatan (F2) --------------------------
 * Satu berkas = satu sekolah + satu periode. Isinya hanya BKU/BHP; tabel
 * kredensial dan master tidak pernah ikut (lihat lib/paket-sekolah.js).
 * Tanpa jaringan: berkasnya dibawa sendiri oleh sekolah ke kecamatan. */
app.get('/api/sekolah/paket-periode', requireSchoolSession, async (req, res) => {
  try {
    const periode = await paketEkspor.daftarPeriode(req.currentUser.schoolId);
    res.json({
      ok: true,
      sekolah: { npsn: req.currentUser.npsn || '', nama: req.currentUser.namaSekolah || '' },
      periode
    });
  } catch (e) {
    console.error('[sekolah/paket-periode]', e);
    res.status(500).json({ error: 'Daftar periode paket tidak dapat dimuat.', code: e.code || 'PAKET_PERIODE_GAGAL' });
  }
});

app.post('/api/sekolah/ekspor-paket', requireSchoolSession, async (req, res) => {
  try {
    const hasil = await paketEkspor.susunPaketSekolah({
      schoolId: req.currentUser.schoolId,
      periodeId: (req.body && req.body.periodeId) || '',
      appVersion: APLIKASI_VERSI
    });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="' + String(hasil.namaBerkas).replace(/"/g, '') + '"');
    res.setHeader('Content-Length', String(hasil.buffer.length));
    res.end(hasil.buffer);
    // Jejak lokal: siapa mengekspor paket apa. Kegagalan audit tidak boleh
    // menggagalkan unduhan yang sudah terkirim.
    try {
      await createAuditLog({
        actorUserId: req.currentUser.id,
        action: 'EXPORT_PAKET_SEKOLAH',
        entityType: 'transaction_datasets',
        entityId: (hasil.periode && hasil.periode.id) || null,
        schoolId: req.currentUser.schoolId,
        metadata: { berkas: hasil.namaBerkas, periode: hasil.periode, counts: hasil.manifest.counts, totalRows: hasil.manifest.totalRows }
      });
    } catch (_) {}
  } catch (e) {
    console.error('[sekolah/ekspor-paket]', e);
    if (!res.headersSent) {
      const status = e.code === 'PAKET_KOSONG' ? 422 : e.code === 'PERIODE_TIDAK_DITEMUKAN' ? 404 : e.code === 'SCHOOL_NOT_FOUND' ? 404 : 500;
      res.status(status).json({ error: e.message || 'Ekspor paket gagal.', code: e.code || 'PAKET_EKSPOR_GAGAL' });
    }
  }
});

/* ── SINKRON LANGSUNG KE ADMIN ────────────────────────────────────────────────
 *
 * Kenapa terpisah dari /api/sekolah/ekspor-paket: ekspor hanya membuat berkas di
 * komputer, sedangkan tiga rute ini mengirim isi yang sama ke Supabase. NPSN
 * SELALU diambil dari sesi (req.currentUser), tidak pernah dari isi kiriman,
 * supaya sekolah tidak bisa mengirim atas nama sekolah lain.
 */
app.get('/api/sinkron/status', requireSchoolOrAdminSession, async (req, res) => {
  try {
    /* `peran` dipakai popup musik: akun admin perlu satu kolom tambahan (NPSN
     * sekolah pangkal kodenya), akun sekolah tidak. Datanya tetap lokal. */
    const peran = isAdminRole(req.currentUser) ? 'ADMIN' : 'SEKOLAH';
    const lokal = sinkronSekolah.status();
    /* Kuncinya `terdaftar`, bukan `terpasang`. lib/sinkron-sekolah.status() tidak
     * pernah mengembalikan `terpasang`, jadi pemeriksaan lama SELALU benar dan
     * rute ini tidak pernah menanyakan keadaan ke server — akibatnya perangkat
     * yang sudah disetujui admin tetap terpampang "Menunggu" selamanya. */
    if (!lokal.terdaftar) return res.json({ ok: true, ...lokal, peran });
    /* Ada token: tanyakan keadaan sebenarnya supaya status "Menunggu" berubah
     * sendiri menjadi "Aktif" begitu admin kecamatan menyetujui. Kalau jaringan
     * sedang mati, jawab dengan keadaan terakhir — bukan galat. */
    let terbaru = lokal;
    try { terbaru = await sinkronSekolah.segarkanStatus(); } catch (_) {}
    res.json({ ok: true, ...terbaru, peran });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Status sinkron tidak dapat dibaca.', code: 'SINKRON_STATUS_GAGAL' });
  }
});

/* Ambil konfigurasi musik Drive dari server lalu simpan di mesin ini.
 *
 * Dipanggil dari dua tempat: sesudah aktivasi perangkat berhasil (satu kode
 * aktivasi langsung menghidupkan sinkron DAN musik), dan dari tombol "Perbarui"
 * di Pengaturan Akun. Kegagalan di sini TIDAK PERNAH membatalkan aktivasi —
 * sekolah harus tetap bisa kirim data walau Drive belum siap. */
async function pasangMusikDariServer(token) {
  /* Mode Worker: kunci Google TIDAK boleh diunduh dan disimpan di laptop,
   * karena itu justru yang mau dihindari. Cukup laporkan bahwa musik siap
   * lewat perantara; token perangkat sudah tersimpan oleh aktifkan(). */
  if (musikDrive.modeWorker()) {
    return { terpasang: true, mode: 'worker', clientEmail: '', folder: 0, galat: '' };
  }
  try {
    const { kunci, folderIds } = await sinkronSekolah.konfigurasiMusik({ token });
    const simpan = musikDrive.pasangDariIsi(kunci, folderIds);
    return { terpasang: true, clientEmail: simpan.client_email, folder: (simpan.folder_ids || []).length, galat: '' };
  } catch (e) {
    return { terpasang: false, clientEmail: '', folder: 0, galat: (e && e.message) || String(e) };
  }
}

app.post('/api/sinkron/aktifkan', requireSchoolOrAdminSession, async (req, res) => {
  try {
    const user = req.currentUser;
    const kode = String((req.body && req.body.kode) || '').trim().toUpperCase();
    if (!kode) return res.status(400).json({ error: 'Kode aktivasi wajib diisi.', code: 'KODE_KOSONG' });
    /* Dua jalur, SATU pintu dan SATU kode:
     *   - sekolah : NPSN dari sesi, tepat seperti sebelumnya;
     *   - admin   : NPSN disebut sendiri (akun admin tidak punya NPSN), lalu
     *               diperiksa ada di master dan masih di wilayahnya.
     * Keduanya berakhir di Edge Function yang sama, dengan kode 8 karakter yang
     * sama, dan sama-sama menunggu persetujuan kecamatan di alat-pro. */
    let npsn = user.npsn;
    let namaSekolah = user.namaSekolah || null;
    let penanda = null;
    if (isAdminRole(user)) {
      npsn = String((req.body && req.body.npsn) || '').replace(/\D/g, '');
      if (!npsn) return res.status(400).json({ error: 'NPSN sekolah wajib diisi untuk akun admin.', code: 'NPSN_KOSONG' });
      const sekolah = await getSchoolByNpsn(npsn).catch(() => null);
      if (!sekolah) return res.status(404).json({ error: 'NPSN tidak ada di master sekolah aplikasi ini.', code: 'NPSN_TIDAK_ADA' });
      const kecamatanId = String((sekolah.kecamatan && sekolah.kecamatan.id) || '');
      const kabupatenId = String((sekolah.kecamatan && sekolah.kecamatan.kabupaten_id) || '');
      if (user.role === 'ADMIN_KECAMATAN' && kecamatanId !== String(user.kecamatanId || '')) {
        return res.status(403).json({ error: 'NPSN itu di luar kecamatan Anda.', code: 'NPSN_DI_LUAR_WILAYAH' });
      }
      if (user.role === 'ADMIN_KABUPATEN' && kabupatenId !== String(user.kabupatenId || '')) {
        return res.status(403).json({ error: 'NPSN itu di luar kabupaten Anda.', code: 'NPSN_DI_LUAR_WILAYAH' });
      }
      namaSekolah = sekolah.nama_sekolah || null;
      /* Penanda supaya kecamatan melihat di alat-pro bahwa ini laptop ADMIN,
       * bukan laptop sekolah, sebelum menyetujuinya. */
      penanda = 'ADMIN:' + String(user.username || 'admin');
    }
    const hasil = await sinkronSekolah.aktifkan({ npsn, kode, namaSekolah, penanda });
    /* Satu kode aktivasi = sinkron aktif + musik Drive siap. */
    const musikDriveHasil = await pasangMusikDariServer(hasil.token);
    res.json({ ok: true, ...hasil, musikDrive: musikDriveHasil });
  } catch (e) {
    const kode = e.kodeAlasan || e.code || 'SINKRON_AKTIVASI_GAGAL';
    const status = kode === 'KODE_SALAH' ? 403 : kode === 'NPSN_TIDAK_DITEMUKAN' ? 404 : 502;
    res.status(status).json({ error: e.message || 'Aktivasi perangkat gagal.', code: kode });
  }
});

app.post('/api/sinkron/kirim', requireSchoolSession, async (req, res) => {
  try {
    const periodeId = String((req.body && req.body.periodeId) || '').trim();
    if (!periodeId) return res.status(400).json({ error: 'Periode wajib dipilih.', code: 'PERIODE_KOSONG' });

    /* Baris diambil dari paketEkspor, bukan disusun ulang di sini: isi yang
     * terkirim harus identik dengan isi berkas .bosp untuk periode yang sama. */
    const paket = await paketEkspor.susunPaketSekolah({
      schoolId: req.currentUser.schoolId,
      periodeId,
      appVersion: APLIKASI_VERSI
    });

    const tahun = Number(paket.periode && paket.periode.tahun);
    const semester = Number(paket.periode && paket.periode.semester);
    if (!tahun || !semester) {
      return res.status(422).json({ error: 'Periode paket tidak lengkap.', code: 'PERIODE_TIDAK_LENGKAP' });
    }

    const hasil = await sinkronSekolah.kirim({
      tahun,
      semester,
      bku: paket.bku || [],
      bhp: paket.bhp || [],
      sumber: { berkas: paket.namaBerkas, jumlahBaris: paket.manifest && paket.manifest.totalRows }
    });

    try {
      await createAuditLog({
        actorUserId: req.currentUser.id,
        action: 'SINKRON_KIRIM_SEKOLAH',
        entityType: 'transaction_datasets',
        entityId: periodeId,
        schoolId: req.currentUser.schoolId,
        metadata: { periode: paket.periode, berkas: paket.namaBerkas, hasil }
      });
    } catch (_) {}

    res.json({ ok: true, ...hasil });
  } catch (e) {
    const kode = e.kodeAlasan || e.code || 'SINKRON_KIRIM_GAGAL';
    const status = kode === 'PERANGKAT_MENUNGGU' || kode === 'PERANGKAT_DICABUT' ? 403
      : kode === 'PAKET_KOSONG' || kode === 'PERIODE_TIDAK_LENGKAP' ? 422
      : kode === 'TOKEN_TIDAK_DIKENAL' ? 401
      : kode === 'PERIODE_TIDAK_DITEMUKAN' ? 404
      : 502;
    res.status(status).json({ error: e.message || 'Kirim ke admin gagal.', code: kode });
  }
});

/* Ekspor Excel dengan format menyerupai template */
app.post('/api/export-excel', requireSchoolPayloadSelf, async (req, res) => {
  try {
    // preferStaged: pakai hasil upload terakhir walau belum Sinkron (permintaan pemilik 2026-11-24).
    const payload = await resolveSchoolExportPayload(req, req.body || {}, { preferStaged: true });
    // 2026-09-11: unduhan Excel ini kini menghasilkan BKU + PAJAK + BHP memakai
    // template gabungan, menggantikan hasil BKU+BHP saja. Sheet PAJAK diisi dari
    // hasil engine (overrides), bukan dari formula BKU di template.
    const ds = await viewSheet('DAFTAR SEKOLAH', 3000, null, viewFile('DAFTAR SEKOLAH'));
    const existingEntry = getLatestPayloadEntry(payload.meta && payload.meta.npsn, payloadOwnerKey(req), false);
    const computed = await computedForEntry({ payload: attachDerivedSnapshot(payload, payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot), derivedSnapshot: payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot, engineCache: existingEntry && existingEntry.engineCache }, ds.rows || []);
    const tmpOut = path.join(os.tmpdir(), 'bosp-bku-pajak-bhp-' + Date.now() + '.xlsx');
    await writePajakWorkbook({ payload, outPath: tmpOut, admin: false, pajakOverrides: computed.overrides && computed.overrides.PAJAK || {} });
    const buf = fs.readFileSync(tmpOut);
    fs.unlinkSync(tmpOut);
    await consumeActionQuota(req, 'DOWNLOAD');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="BKU_PAJAK_BHP_BOSP.xlsx"');
    res.send(buf);
  } catch (e) {
    console.error('[export-excel]', e);
    res.status(e.status || 500).json({ error: e.message || 'Gagal ekspor Excel.', code: e.code || 'EXPORT_FAILED' });
  }
});

/* Ekspor Excel RKAS standalone — terpisah dari Template Kertas Kerja BOSP */
app.post('/api/export-arkas', requireSchoolPayloadSelf, async (req, res) => {
  try {
    // Satu-satunya pemanggil yang meminta RKAS ikut dimuat dari basis data.
    const payload = await resolveSchoolExportPayload(req, req.body || {}, { forRkasExport: true });
    const tmpOut = path.join(os.tmpdir(), 'rkas-' + Date.now() + '.xlsx');
    const result = await exportArkas(payload, tmpOut, appPaths.resourcePath('template', 'template RKAS.xlsx'));
    const buf = fs.readFileSync(tmpOut);
    fs.unlinkSync(tmpOut);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    // Nama berkas mengikuti sekolah pemilik data, bukan nama generik.
    res.setHeader('Content-Disposition', `attachment; filename="${rkasExportFilename(payload).replace(/"/g, '')}"`);
    await consumeActionQuota(req, 'DOWNLOAD');
    res.setHeader('X-RKAS-Rows', String(result.rows));
    res.send(buf);
  } catch (e) {
    console.error('[export-arkas]', e);
    res.status(e.status || 500).json({ error: e.message || 'Gagal ekspor Excel RKAS.', code: e.code || 'EXPORT_ARKAS_FAILED' });
  }
});

/* Ekspor PDF hasil render */
app.post('/api/export-pdf', requireSchoolPayloadSelf, async (req, res) => {
  try {
    // Sama seperti Excel: PDF memakai hasil upload terakhir walau belum Sinkron.
    const payload = await resolveSchoolExportPayload(req, req.body || {}, { preferStaged: true });
    const buf = await exportPdf(payload);
    await consumeActionQuota(req, 'DOWNLOAD');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="BKU_BHP_BOSP.pdf"');
    res.send(buf);
  } catch (e) {
    console.error('[export-pdf]', e);
    res.status(e.status || 500).json({ error: e.message || 'Gagal ekspor PDF.', code: e.code || 'EXPORT_PDF_FAILED' });
  }
});

/* ========== Laporan Persediaan (Rincian Barang) ==========
 * Sumber: baris BHP sekolah + angka "sisa" per barang (jumlah yang belum habis).
 * Kode persediaan 1.1.7.x dicari di kamus lib/data/korek-persediaan.json.
 * Tab PERSEDIAAN memakai JSON-nya, tombol unduh memakai PDF-nya.
 */
function itemPersediaanDariBody(body) {
  const daftar = body && Array.isArray(body.items) ? body.items : [];
  return daftar.map(row => ({
    indeks: Number.isInteger(row.indeks) ? row.indeks : undefined,
    uraian: row.uraian,
    kodeBelanja: row.kodeBelanja || row.kode_rekening || row.kodeRekening || '',
    kodeRekening: row.kodeRekening || row.kode_rekening || row.kodeBelanja || '',
    idBarang: row.idBarang || row.id_barang || '',
    jumlah: row.jumlah,
    harga: row.harga !== undefined ? row.harga : row.hargaSatuan,
    hargaSatuan: row.hargaSatuan !== undefined ? row.hargaSatuan : row.harga,
    realisasi: row.realisasi,
    sisa: row.sisa,
    kode: row.kode || ''
  }));
}

/**
 * Penjaga PERSEDIAAN untuk akun ADMIN (permintaan pemilik 2026-11-27).
 *
 * Akun sekolah tetap lewat `requireSchoolPayloadSelf` + gerbang PRO seperti sebelumnya.
 * Admin regional tidak punya paket PRO sekolah, dan datanya bukan data pribadi akun:
 * yang dihitung adalah BHP sekolah di dalam cakupannya. Karena itu NPSN diverifikasi
 * terhadap cakupan peran, bukan terhadap NPSN akun.
 */
async function requirePersediaanScope(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isAdminRole(user)) return requireSchoolPayloadSelf(req, res, next);
  const body = req.body || {};
  const npsn = String(req.query.npsn || body.npsn || body.meta && body.meta.npsn || '').trim();
  if (!npsn) return res.status(403).json({ error: 'Pilih sekolah dulu sebelum membuka atau mengunduh persediaan.', code: 'SCHOOL_SCOPE_REQUIRED' });
  try {
    const daftar = await listSchoolsInScope({ ...regionScopeFor(user), regionalRole: user.role });
    const school = (Array.isArray(daftar) ? daftar : []).find(item => String(item.npsn || '').trim() === npsn) || null;
    if (!school) return res.status(403).json({ error: 'Sekolah tidak berada dalam cakupan akun admin.', code: 'REGIONAL_SCOPE_FORBIDDEN' });
    req.currentUser = user;
    req.persediaanSchool = school;
    return next();
  } catch (error) {
    console.error('[persediaan:scope]', error.message);
    return res.status(503).json({ error: 'Cakupan sekolah belum dapat dibaca. Coba lagi.', code: 'REGIONAL_SCOPE_UNAVAILABLE' });
  }
}

/* Tidak lagi dipakai sejak tab PERSEDIAAN/SPPD dibuka untuk semua akun (2026-12-01).
 * Disimpan karena aturan pembatas PRO sekarang ada di unduhan; kalau nanti unduhan
 * template mau ditegakkan, pagar ini tinggal dipasang di rute unduhannya. */
async function requirePersediaanPro(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (user.role === 'SUPER_ADMIN') { req.currentUser = user; return next(); }
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Tab PERSEDIAAN hanya tersedia untuk akun sekolah.', code: 'ROLE_FORBIDDEN' });
  if (!String(user.npsn || '').trim()) return res.status(403).json({ error: 'Akun sekolah ini belum punya NPSN.', code: 'SCHOOL_SCOPE_REQUIRED' });
  try {
    const status = await proOrders.statusUntukSesi(user);
    if (!status || !status.aktif) return res.status(402).json({ error: 'Fitur PERSEDIAAN aktif setelah paket PRO sekolah menyala.', code: 'PRO_REQUIRED' });
    req.currentUser = user;
    req.persediaanPro = status;
    return next();
  } catch (error) {
    console.error('[persediaan:guard]', error.message);
    return res.status(503).json({ error: 'Status paket PRO belum dapat diverifikasi. Coba lagi.', code: 'PRO_STATUS_UNAVAILABLE' });
  }
}

app.post('/api/persediaan', requirePersediaanScope, async (req, res) => {
  try {
    const body = req.body || {};
    const hasil = hitungPersediaan(itemPersediaanDariBody(body));
    res.json(hasil);
  } catch (e) {
    console.error('[persediaan]', e.message);
    res.status(500).json({ error: e.message || 'Gagal menghitung persediaan.', code: 'PERSEDIAAN_FAILED' });
  }
});

app.post('/api/export-persediaan-template', requirePersediaanScope, async (req, res) => {
  try {
    const body = req.body || {};
    const adminTanpaSekolahSendiri = isAdminRole(req.currentUser) && !isSchoolRole(req.currentUser);
    // Admin: sumbernya dataset sekolah terpilih di basis data (bukan kiriman browser),
    // supaya template yang diunduh memakai angka yang sama dengan editor dan rekap.
    // Periode: pakai yang diminta, kalau tidak ada pakai periode dataset terbaru sekolah
    // itu — sama seperti resolveAdminExportPayload, supaya admin tidak perlu mengatur
    // periode lebih dulu hanya untuk mengunduh.
    let periodePersediaan = String(body.periodeId || '').trim();
    if (adminTanpaSekolahSendiri && !periodePersediaan) {
      const tersimpan = await listRegionalTransactionPayloads({
        schoolIds: [req.persediaanSchool.id], regionalRole: req.currentUser.role
      });
      periodePersediaan = String(tersimpan[0] && tersimpan[0].periodeId || '').trim();
    }
    const payload = adminTanpaSekolahSendiri
      ? await loadSchoolDbPayload(req.persediaanSchool.npsn, { periodId: periodePersediaan || null })
      : await resolveSchoolExportPayload(req, body, { preferStaged: true });
    const meta = { ...(body.meta || {}), ...(payload.meta || {}) };
    const activeUser = req.currentUser || {};
    // Admin tidak punya sesi sekolah, jadi nama/NIP kepala & bendahara diambil dari
    // master sekolah yang diunduh — tanpa ini blok tanda tangan BA SO keluar kosong.
    const indukSekolah = adminTanpaSekolahSendiri
      ? (await getSchoolByNpsn(req.persediaanSchool.npsn).catch(() => null) || {})
      : {};
    for (const [target, keys] of Object.entries({
      kepalaSekolah: ['kepalaSekolah', 'namaKepala', 'nama_kepala'], nipKepala: ['nipKepala', 'nip_kepala'],
      bendahara: ['bendahara', 'namaBendahara', 'nama_bendahara'], nipBendahara: ['nipBendahara', 'nip_bendahara']
    })) {
      const value = keys.map(key => meta[key] || payload.meta && payload.meta[key] || activeUser[key] || indukSekolah[key]).find(Boolean);
      if (value) meta[target] = value;
    }
    const bhp = Array.isArray(payload.bhp) ? payload.bhp : (Array.isArray(body.bhp) ? body.bhp : []);
    const result = await exportPersediaanTemplate({ meta, bhp, periode: body.periode || payload.periode, rincianOverrides: Array.isArray(body.rincianOverrides) ? body.rincianOverrides : [] });
    // Unduhan admin tidak memakai jatah unduh sekolah (jalur ekspor admin lain juga tidak).
    if (!adminTanpaSekolahSendiri) await consumeActionQuota(req, 'DOWNLOAD');
    const namaSekolah = String(meta.namaSekolah || 'Sekolah').replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim();
    const namaSingkat = namaSekolah.replace(/^SD\s+NEGERI\s+/i, 'SDN ').replace(/^SEKOLAH DASAR NEGERI\s+/i, 'SDN ').trim();
    const periodTahun = result.periodYear || new Date().getFullYear();
    const periodSemester = result.periodSemester || 1;
    const nama = `Format Lap Persediaan Semester ${periodSemester} ${periodTahun} ${namaSingkat}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="' + nama + '"');
    res.setHeader('X-Persediaan-Sheet', result.sheetName);
    res.setHeader('X-Persediaan-Rows', String(result.rows));
    res.send(result.buffer);
  } catch (e) {
    console.error('[export-persediaan-template]', e);
    res.status(e.status || 500).json({ error: e.message || 'Gagal membuat template persediaan.', code: e.code || 'PERSEDIAAN_TEMPLATE_FAILED', unmapped: e.unmapped });
  }
});

/* Unduh template persediaan untuk SEMUA sekolah dalam cakupan, satu berkas ZIP
 * (permintaan pemilik 2026-11-27, mengikuti pola "Template Lengkap" yang punya
 * pilihan per sekolah dan semua sekolah).
 *
 * Isi tiap berkas dihitung di server dari dataset BHP tersimpan untuk periode yang
 * sama dengan rekap, jadi hasilnya tidak bergantung pada sekolah mana yang sedang
 * dibuka di layar. */
app.post('/api/admin/export-persediaan-zip', requireRegionalRead, async (req, res) => {
  try {
    const user = req.currentUser || {};
    const body = req.body || {};
    const catalog = await adminExportCatalog(user);
    const periodeId = String(body.periodeId || '').trim()
      || String(catalog.activePeriod && catalog.activePeriod.id || '').trim();
    const schools = Array.isArray(catalog.schools) ? catalog.schools : [];
    if (!schools.length) { const error = new Error('Tidak ada sekolah dalam scope download.'); error.status = 404; error.code = 'ADMIN_EXPORT_EMPTY_SCOPE'; throw error; }
    const payloads = await listRegionalTransactionPayloads({
      schoolIds: schools.map(s => s.id), periodeId: periodeId || null, regionalRole: user.role
    });
    if (!payloads.length) { const error = new Error('Belum ada dataset BHP siap diunduh pada scope dan periode ini.'); error.status = 404; error.code = 'ADMIN_EXPORT_NO_DATA'; throw error; }
    const byId = new Map(schools.map(s => [String(s.id), s]));
    const entries = payloads
      .map(payload => ({ payload, school: byId.get(String(payload.schoolId)) }))
      .filter(item => item.school && Array.isArray(item.payload.bhp) && item.payload.bhp.length)
      .sort((a, b) => compareAdminExportSchoolAlphabetical(a.school, b.school));
    if (!entries.length) { const error = new Error('Belum ada BHP sekolah yang bisa dipetakan ke persediaan.'); error.status = 404; error.code = 'ADMIN_EXPORT_NO_DATA'; throw error; }

    const JSZip = require('jszip');
    const zip = new JSZip();
    const dipakai = new Set();
    const dilewati = [];
    let semesterTerakhir = null;
    let tahunTerakhir = null;
    for (const { payload, school } of entries) {
      const npsn = String(school.npsn || '').trim();
      // Blok tanda tangan BA SO diisi dari master sekolah, bukan dikosongkan:
      // akun admin tidak punya sesi sekolah, jadi nama/NIP kepala & bendahara harus
      // diambil dari data sekolah yang diunduh (permintaan pemilik 2026-11-27).
      const induk = await getSchoolByNpsn(npsn).catch(() => null) || {};
      const meta = {
        npsn, namaSekolah: school.nama, kecamatan: school.kecamatan,
        kabupaten: user.kabupaten || 'Subang', provinsi: 'Jawa Barat', periode: payload.periodeId,
        kepalaSekolah: induk.nama_kepala || '', nipKepala: induk.nip_kepala || '',
        bendahara: induk.nama_bendahara || '', nipBendahara: induk.nip_bendahara || ''
      };
      // Satu sekolah bermasalah TIDAK boleh menggagalkan seluruh paket unduhan
      // (permintaan pemilik 2026-11-27: "ko gabisa unduh semua sekolah" gara-gara
      // satu sekolah berisi lebih banyak baris daripada kapasitas template).
      // Sekolah yang gagal dicatat, sisanya tetap dikirim.
      let hasil;
      try {
        hasil = await exportPersediaanTemplate({ meta, bhp: payload.bhp, periode: payload.periodeId, rincianOverrides: [] });
      } catch (e) {
        console.error('[admin/export-persediaan-zip] lewati', npsn, e.code || '', e.message);
        dilewati.push({ nama: String(school.nama || npsn || '').trim(), alasan: e.code === 'PERSEDIAAN_UNMAPPED' ? 'Ada baris BHP yang belum cocok dengan kamus persediaan.' : (e.message || 'Gagal dibuat.') });
        continue;
      }
      const namaSekolah = String(meta.namaSekolah || 'Sekolah').replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim();
      const namaSingkat = namaSekolah.replace(/^SD\s+NEGERI\s+/i, 'SDN ').replace(/^SEKOLAH DASAR NEGERI\s+/i, 'SDN ').trim();
      const tahun = hasil.periodYear || new Date().getFullYear();
      const semester = hasil.periodSemester || 1;
      semesterTerakhir = semester;
      tahunTerakhir = tahun;
      // NPSN ikut di nama berkas supaya dua sekolah bernama mirip tidak saling menimpa.
      let nama = `Format Lap Persediaan Semester ${semester} ${tahun} ${namaSingkat} (${npsn}).xlsx`;
      let urutan = 2;
      while (dipakai.has(nama.toLowerCase())) { nama = `Format Lap Persediaan Semester ${semester} ${tahun} ${namaSingkat} (${npsn}) ${urutan++}.xlsx`; }
      dipakai.add(nama.toLowerCase());
      zip.file(nama, hasil.buffer);
    }
    if (!dipakai.size) {
      const pesan = dilewati.length === 1
        ? `${dilewati[0].nama}: ${dilewati[0].alasan}`
        : `Tidak ada sekolah yang bisa diunduh (${dilewati.length} sekolah gagal dibuat). ${dilewati.slice(0, 3).map(x => x.nama).join(', ')}${dilewati.length > 3 ? ', ...' : ''}`;
      const error = new Error(pesan); error.status = 422; error.code = 'PERSEDIAAN_ZIP_ALL_FAILED'; throw error;
    }
    if (dilewati.length) {
      // Daftar sekolah yang belum bisa dibuat ikut masuk ke dalam ZIP supaya admin
      // tahu sekolah mana yang perlu diperiksa, tanpa menebak-nebak.
      const info = ['Sekolah berikut belum bisa dibuatkan template persediaan:', '']
        .concat(dilewati.map((x, i) => `${i + 1}. ${x.nama} — ${x.alasan}`))
        .concat(['', 'Sekolah lain pada paket ini tetap tersedia di dalam ZIP.'])
        .join('\r\n');
      zip.file('INFO - sekolah belum bisa diunduh.txt', info);
    }

    const scopeLabel = String(catalog.activePeriod && catalog.activePeriod.nama_periode || '').trim()
      || `Semester ${semesterTerakhir || 1} ${tahunTerakhir || new Date().getFullYear()}`;
    const isi = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    const namaZip = `Template Persediaan ${adminDisplayScopeForExport(user)} ${scopeLabel}.zip`
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="' + namaZip + '"');
    res.setHeader('X-Persediaan-Files', String(dipakai.size));
    res.setHeader('X-Persediaan-Skipped', String(dilewati.length));
    return res.send(isi);
  } catch (e) {
    console.error('[admin/export-persediaan-zip]', e.message);
    return res.status(e.status || 500).json({ error: e.message || 'Gagal membuat ZIP template persediaan.', code: e.code || 'PERSEDIAAN_ZIP_FAILED' });
  }
});

/* KEPUTUSAN PEMILIK 2026-12-01: cetak PDF PERSEDIAAN ikut terbuka untuk akun FREE,
 * karena tab PERSEDIAAN/SPPD sudah dibuka. Kalau ini dibiarkan PRO-only, sekolah FREE
 * bisa mengisi tabnya tetapi tidak bisa mencetak hasilnya. Jatah unduh tetap berlaku
 * lewat consumeActionQuota(). */
app.post('/api/export-persediaan-pdf', requireSchoolPayloadSelf, async (req, res) => {
  try {
    const body = req.body || {};
    const hasil = hitungPersediaan(itemPersediaanDariBody(body));
    const buf = await buatPdfPersediaan({ meta: body.meta || {}, hasil, sisa: body.sisa || {} });
    await consumeActionQuota(req, 'DOWNLOAD');
    const nama = 'Laporan Persediaan ' + (body.meta && body.meta.namaSekolah ? body.meta.namaSekolah : '') +
      (body.meta && body.meta.periode ? ' ' + body.meta.periode : '') + '.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="' + nama.replace(/"/g, '').replace(/\s+/g, ' ').trim() + '"');
    res.send(buf);
  } catch (e) {
    console.error('[export-persediaan-pdf]', e);
    res.status(e.status || 500).json({ error: e.message || 'Gagal membuat PDF persediaan.', code: e.code || 'PERSEDIAAN_PDF_FAILED' });
  }
});

/* ========== Modul template lengkap (lib/xlsx-ops.js — JSZip, tanpa proses eksternal) ========== */

/* Daftar sheet */
app.get('/api/sheets', requireSchoolOrSuperAdmin, async (req, res) => {
  try {
    const list = await listSheets(TEMPLATE_SRC);
    res.json(list);
  } catch (e) {
    console.error('[sheets]', e.message);
    res.status(500).json({ error: e.message });
  }
});

/* Lihat isi sheet template */
app.get('/api/sheet/:name', requireScopedSheetViewer, async (req, res) => {
  try {
    const name = req.params.name;
    const max = parseInt(req.query.max || '200', 10);
    const requestedNpsn = req.query.npsn && req.query.npsn !== 'none' ? req.query.npsn : null;
    const schoolViewer = req.currentUser && isSchoolRole(req.currentUser);
    const regionalViewer = req.currentUser && isAdminRole(req.currentUser);
    const sheetUpper = String(name).toUpperCase();
    const regionalSearch = regionalViewer && ['RO', 'PAJAK'].includes(sheetUpper)
      ? String(req.query.q || '').trim().toLowerCase()
      : '';
    // Akun sekolah selalu dipaksa ke NPSN sesi; state frontend/query tidak boleh menentukan sekolah lain.
    let npsn = schoolViewer ? String(req.currentUser.npsn || '').trim() : requestedNpsn;
    // Akun sekolah tidak boleh memakai pencarian bebas yang dapat melewati scope NPSN.
    const q = schoolViewer ? null : (regionalViewer ? null : (req.query.q || null));
    let allowedNpsns = null;
    let regionalSchools = [];
    let regionalPayloads = [];
    let regionalActivePeriod = null;
    if (regionalViewer) {
      // Semua endpoint regional memakai allowlist master Supabase, termasuk RO dan dokumen.
      const scope = req.currentUser.role === 'ADMIN_KECAMATAN'
        ? { kecamatanId: req.currentUser.kecamatanId, regionalRole: req.currentUser.role }
        : req.currentUser.role === 'ADMIN_KABUPATEN'
          ? { kabupatenId: req.currentUser.kabupatenId, regionalRole: req.currentUser.role }
          : { regionalRole: req.currentUser.role };
      // Kategori R1 (performa): tiga pembacaan mahal di bawah ini di-cache per scope
      // akun. Yang di-cache HANYA hasil pembacaan; penulisan ke runtime payload store
      // (setPayloadEntry) di bawah tetap dijalankan setiap request supaya perilaku
      // aplikasi tidak berubah. Cache dibersihkan setiap kali data berubah.
      const regionalScopeKey = regionalCache.scopeKey([
        'regional', req.currentUser.role, req.currentUser.kecamatanId || '', req.currentUser.kabupatenId || ''
      ]);
      const schools = await regionalCache.wrap(regionalScopeKey + ':schools', () => listSchoolsInScope(scope));
      regionalSchools = schools;
      if (supabaseConfigured()) {
        const activePeriod = await regionalCache.wrap(regionalScopeKey + ':active-period', () => activePeriodForAdmin(req.currentUser));
        regionalActivePeriod = activePeriod;
        const schoolIds = schools.map(s => s.id);
        const periodeId = activePeriod && activePeriod.id;
        const storedPayloads = await regionalCache.wrap(
          regionalScopeKey + ':payloads:' + regionalCache.scopeKey([periodeId]),
          async () => {
            let rows = await listRegionalTransactionPayloads({ schoolIds, periodeId, regionalRole: req.currentUser.role });
            // Admin Kecamatan tetap dapat melihat hasil sinkron yang sudah ada jika
            // periode aktif belum disetel atau berbeda dari periode dataset terbaru.
            // Fallback ini hanya untuk viewer regional dan tidak mengubah jalur akun sekolah.
            if (req.currentUser.role === 'ADMIN_KECAMATAN' && !rows.length) {
              rows = await listRegionalTransactionPayloads({ schoolIds, periodeId: null, regionalRole: req.currentUser.role });
            }
            return rows;
          }
        );
        regionalPayloads = storedPayloads;
        for (const stored of storedPayloads) {
          const school = schools.find(s => String(s.id) === String(stored.schoolId));
          if (!school || !stored.year || !stored.semester) continue;
          setPayloadEntry(school.npsn, {
            meta: { npsn: school.npsn, namaSekolah: school.nama_sekolah, kecamatan: school.kecamatan && school.kecamatan.nama, kabupaten: 'Subang', provinsi: 'Jawa Barat', sumberDana: canonicalSourceFund({}, stored.metadata || {}) },
            metadata: stored.metadata || {},
            adminPeriod: activePeriod || null,
            periode: `${stored.year}-S${stored.semester}`,
            bku: stored.bku || [], bhp: stored.bhp || [], derivedSnapshot: stored.derivedSnapshot || null
          }, { published: true, owner: payloadOwnerKey(req), derivedSnapshot: stored.derivedSnapshot || null });
        }
      }
      allowedNpsns = schools.map(s => String(s.npsn || '').trim()).filter(Boolean);
      if (npsn && !allowedNpsns.includes(npsn)) {
        return res.status(403).json({ error: 'Sekolah berada di luar scope akun regional.', code: 'REGIONAL_SCOPE_FORBIDDEN' });
      }
    }
    const regionalAllNpsns = regionalViewer ? [...allowedNpsns] : [];
    const regionalPublishedNpsns = regionalViewer
      ? regionalAllNpsns.filter(x => getLatestPayloadEntry(x, null, true)).map(String)
      : [];
    const regionalPayloadByNpsn = new Map();
    for (const stored of regionalPayloads) {
      const school = regionalSchools.find(s => String(s.id) === String(stored.schoolId));
      if (school) regionalPayloadByNpsn.set(String(school.npsn).trim(), stored);
    }
    // Jika folder admin memilih satu grouped history, gunakan hanya dataset yang
    // termasuk group tersebut. Ini mencegah viewer kembali ke periode aktif umum.
    const historyGroupId = String(req.query.historyGroupId || '').trim();
    // Setelah admin memilih folder riwayat, RO harus memakai dataset riwayat
    // yang sama seperti BKU/PAJAK/BHP. Tanpa historyGroupId, RO tetap meminta
    // pencarian manual dan tidak menampilkan data otomatis.
    const ignoreHistoryForLiveRo = regionalViewer && req.currentUser.role === 'ADMIN_KECAMATAN' && sheetUpper === 'RO' && !historyGroupId;
    if (regionalViewer && historyGroupId && !ignoreHistoryForLiveRo && ['BKU', 'BHP', 'PAJAK', 'RO'].includes(sheetUpper)) {
      // Kategori R1 (performa): memuat seluruh dataset riwayat dalam scope lalu
      // mengelompokkannya adalah bagian mahal. Sama seperti jalur editor, hasilnya
      // di-cache per scope akun; pemfilteran per grup tetap dijalankan.
      const sheetHistoryBundle = await regionalCache.wrap(
        regionalCache.scopeKey(['regional', req.currentUser.role, req.currentUser.kecamatanId || '', req.currentUser.kabupatenId || '']) + ':history-items',
        async () => {
          const scope = await resolveHistoryScope(req);
          return { scope, items: await loadHistoryItems(scope) };
        }
      );
      const historyScope = sheetHistoryBundle.scope;
      const historyItems = sheetHistoryBundle.items;
      const historyGroups = groupHistoryItems(historyItems, historyScope);
      const historyGroup = historyGroups.find(item => item.groupId === historyGroupId);
      if (!historyGroup) return res.status(404).json({ error: 'Riwayat tidak ditemukan dalam scope akun.', code: 'HISTORY_GROUP_NOT_FOUND' });
      const schoolMap = new Map(historyScope.schools.map(s => [String(s.id), s]));
      const selectedHistory = historyItems.filter(item => {
        if (historyGroupId.startsWith('SUMMARY|')) return historySummaryKey(item, historyScope.user.role, schoolMap) === historyGroupId;
        const school = historyScope.schools.find(s => String(s.id) === String(item.schoolId));
        const key = item.datasetType === 'ARKAS'
          ? `ARKAS|${item.schoolId}|${item.period && item.period.tahun_anggaran || item.periodId}`
          : (historyScope.user.role === 'ADMIN_KABUPATEN'
            ? `COUNTY|${school && school.kecamatan_id || 'unknown'}|${item.periodId}`
            : `SCHOOL|${item.schoolId}|${item.periodId}`);
        return key === historyGroupId;
      });
      const groupedBySchool = new Map();
      for (const item of selectedHistory) {
        if (item.datasetType !== 'BKU' && item.datasetType !== 'BHP') continue;
        const school = historyScope.schools.find(s => String(s.id) === String(item.schoolId));
        if (!school) continue;
        const npsnKey = String(school.npsn || '').trim();
        if (!npsnKey) continue;
        if (!groupedBySchool.has(npsnKey)) groupedBySchool.set(npsnKey, {
          schoolId: school.id, year: item.period && item.period.tahun_anggaran, semester: item.period && item.period.semester,
          metadata: {}, bku: [], bhp: []
        });
        const payload = groupedBySchool.get(npsnKey);
        payload.metadata = { ...payload.metadata, ...(item.metadata || {}) };
        if (item.datasetType === 'BKU') payload.bku.push(...normalizeBkuRows(item.rows));
        if (item.datasetType === 'BHP') payload.bhp.push(...normalizeBhpRows(item.rows));
      }
      regionalPayloadByNpsn.clear();
      for (const [npsnKey, payload] of groupedBySchool) regionalPayloadByNpsn.set(npsnKey, payload);
    }
    const isRegionalTableSheet = ['REKAP_SEMESTER I', 'REKAP BELANJA'].includes(sheetUpper);
    const isRegionalSchoolSheet = ['RO', 'PAJAK', 'BKU', 'BHP', 'BA REKON', 'LAM BA REKON', 'SPTJM'].includes(sheetUpper);
    const isRegionalSingleSchoolSheet = ['BA REKON', 'LAM BA REKON', 'SPTJM'].includes(sheetUpper);
    // Tabel regional rekap memakai allowlist master agar Binong/SMP tidak bocor ke kecamatan.
    const viewAllowedNpsns = regionalViewer && isRegionalTableSheet ? regionalAllNpsns : null;
    const regionalSearchMatch = regionalSearch
      ? regionalSchools.find(s => String(s.npsn || '').trim().toLowerCase() === regionalSearch
        || String(s.nama_sekolah || '').trim().toLowerCase().includes(regionalSearch)
        || String(s.kecamatan && s.kecamatan.nama || '').trim().toLowerCase().includes(regionalSearch))
      : null;
    if (regionalViewer && !npsn && regionalSearchMatch && ['RO', 'PAJAK'].includes(sheetUpper)) {
      npsn = String(regionalSearchMatch.npsn || '').trim() || null;
    }
    const effectiveRegionalNpsn = npsn || null;
    if (regionalViewer && sheetUpper === 'PAJAK' && regionalSearch && !effectiveRegionalNpsn) {
      return res.json({ rows: [], cols: [], totalRows: 0, emptyState: true, keepSearch: true, emptyMessage: 'Sekolah tidak ditemukan dalam scope akun.', regionalSchools: regionalSchools.map(s => ({ npsn: String(s.npsn || '').trim(), nama: s.nama_sekolah, kecamatan: s.kecamatan && s.kecamatan.nama })), regionalSyncedSchools: regionalSchools.filter(s => regionalPayloadByNpsn.has(String(s.npsn || '').trim())).map(s => ({ npsn: String(s.npsn || '').trim(), nama: s.nama_sekolah, kecamatan: s.kecamatan && s.kecamatan.nama })) });
    }
    if (regionalViewer && isRegionalSingleSchoolSheet && !npsn) {
      // Dokumen regional harus memilih satu sekolah; RO memakai agregat semua sekolah.
      // Frontend akan mengisi daftar sekolah tersinkron dari metadata respons lalu mengulang dengan npsn.

      return res.json({ rows: [], cols: [], totalRows: 0, emptyState: true, emptyMessage: 'Pilih sekolah yang sudah sinkron untuk menampilkan data.', regionalSchools: regionalSchools.map(s => ({ npsn: String(s.npsn || '').trim(), nama: s.nama_sekolah, kecamatan: s.kecamatan && s.kecamatan.nama })), regionalSyncedSchools: regionalSchools.filter(s => regionalPayloadByNpsn.has(String(s.npsn || '').trim())).map(s => ({ npsn: String(s.npsn || '').trim(), nama: s.nama_sekolah, kecamatan: s.kecamatan && s.kecamatan.nama })) });
    }
    if (regionalViewer && isRegionalSchoolSheet && npsn && !regionalAllNpsns.includes(String(npsn))) {
      return res.status(403).json({ error: 'Sekolah berada di luar scope akun regional.', code: 'REGIONAL_SCOPE_FORBIDDEN' });
    }
    const headerRows = name === 'RO' || name === 'PAJAK' ? 2
      : name === 'REKAP BELANJA' && schoolViewer ? 6
        : (EMPTY_DEPENDENT_SHEETS.has(name) ? 3 : 7);
    // Dokumen satu-sekolah mempertahankan seluruh baris struktur template; nilai lama
    // dinetralkan khusus untuk akun sekolah sebelum payload sekolahnya tersinkron.
    const viewNpsn = schoolViewer ? null : (regionalViewer ? null : npsn);
    // Pembacaan template disimpan sementara; lapisan data basis data di bawah ini tetap
    // dihitung ulang (lihat catatan SHEET_READ_CACHE_TTL_MS di atas berkas ini).
    const berkasBaca = viewFile(name);
    const barisMaks = Math.min(max, 5000);
    const kunciBaca = kunciPembacaanSheet({ name, maxRows: barisMaks, viewNpsn, srcFile: berkasBaca, q, allowedNpsns: viewAllowedNpsns, headerRows, schoolViewer });
    let out = salinDalam(await regionalCache.wrap(
      kunciBaca,
      async () => salinDalam(await viewSheet(name, barisMaks, viewNpsn, berkasBaca, q, viewAllowedNpsns, headerRows, null, schoolViewer)),
      SHEET_READ_CACHE_TTL_MS
    ));
    let activeEntry = npsn
      ? getLatestPayloadEntry(npsn, schoolViewer ? payloadOwnerKey(req) : null, schoolViewer ? false : true)
      : null;
    // DB-first: cache runtime hanya akselerator; setelah restart, viewer sekolah
    // wajib memuat ulang dataset berdasarkan sekolah + periode aktif dari Supabase.
    if (process.env.BOSP_TEST_MODE !== 'true' && schoolViewer && npsn && supabaseConfigured() && (DEPENDENT_SHEETS.has(name) || ['BKU', 'BHP'].includes(sheetUpper))) {
      // Gunakan payload yang baru dipilih/upload dalam sesi terlebih dahulu. DB hanya fallback
      // setelah restart; jika selalu dipaksa ke activePeriod, pindah tab dapat mengganti periode
      // dan membuat O/P/Q REKAP kembali nol.
      const sessionEntry = getLatestPayloadEntry(npsn, payloadOwnerKey(req), false);
      if (sessionEntry && (sessionEntry.payload.bku?.length || sessionEntry.payload.bhp?.length)) {
        activeEntry = sessionEntry;
      }
    }
    // Kategori R1 (performa): blok ini hanya berguna untuk menempelkan periode
    // aktif ke payload, jadi dijalankan HANYA bila memang ada payload aktif.
    // Sebelumnya keempat round-trip database dibayar lebih dulu lalu hasilnya
    // dibuang saat payload kosong. Hasilnya juga di-cache pendek per sekolah
    // supaya pindah tab tidak mengulang biayanya. Role SUPER_ADMIN,
    // ADMIN_KABUPATEN, dan ADMIN_KECAMATAN memakai cache regional-nya sendiri.
    if (schoolViewer && isRegionalSingleSchoolSheet && npsn && activeEntry && supabaseConfigured()) {
      const schoolContext = await regionalCache.wrap(
        regionalCache.scopeKey(['school-context', npsn]),
        async () => {
          try {
            const school = await getSchoolByNpsn(npsn);
            return { period: await activePeriodForSchool(school) };
          } catch (error) {
            // Jangan simpan kegagalan: kembalikan periode kosong supaya tampilan
            // tetap jalan dan permintaan berikutnya mencoba lagi.
            console.error('[sheet] konteks sekolah tidak terbaca:', error.message);
            return { period: null };
          }
        },
        SCHOOL_CONTEXT_TTL_MS
      );
      if (schoolContext && schoolContext.period) {
        activeEntry.payload = { ...activeEntry.payload, adminPeriod: schoolContext.period };
      }
    }
    const hasSchoolPayload = Boolean(activeEntry && (activeEntry.published || (schoolViewer && activeEntry.localOnly)));
    const hasRegionalPayload = regionalViewer && regionalPayloadByNpsn.size > 0;
    if (schoolViewer) {
      // Sekolah hanya melihat identitas dan transaksi miliknya sendiri.
      resetSchoolViewerSheet(out, name, req.currentUser);
      if (hasSchoolPayload && ['BKU', 'BHP'].includes(sheetUpper)) {
        applyRegionalDatasetRows(out, sheetUpper, [{ npsn, school: null, payload: activeEntry.payload }]);
      }
    } else if (regionalViewer) {
      // Regional tidak boleh menampilkan nilai bawaan workbook sebagai data sinkron.
      resetRegionalEmptySheet(out, name, regionalAllNpsns, regionalPublishedNpsns);
      {
        // Kategori R1 (performa): sheet master DAFTAR SEKOLAH sebelumnya dibaca ulang
        // dari file template pada SETIAP request regional (unzip + parsing XML).
        // Sekarang hasil bacanya di-cache dengan kunci berisi mtime file, sehingga
        // otomatis tidak berlaku bila file template berubah.
        const daftarSekolahSrc = viewFile('DAFTAR SEKOLAH');
        const daftarSekolahMtime = templateMtimeMs(daftarSekolahSrc);
        // Memakai helper bersama supaya kunci cache identik dengan jalur akun
        // sekolah. Pemakainya jalur regional (role SUPER_ADMIN, ADMIN_KABUPATEN,
        // ADMIN_KECAMATAN) dan akun sekolah sendiri (USER / SEKOLAH). Yang berubah
        // hanya sumber pembacaan sheet-nya; filter scope, hak akses, dan isi
        // tampilan tetap sama.
        const ds = await daftarSekolahRows();
        // Hasil engine (computeEngine) bisa mahal dan dataset lama belum menyimpan
        // snapshot, sehingga sebelumnya dihitung ulang tiap request. Sekarang
        // di-cache per sekolah + periode + versi file template. Cache ini ikut
        // dibersihkan setiap kali data berubah.
        const computeForRegional = (keyNpsn, periode, payload) => regionalCache.wrap(
          regionalCache.scopeKey(['engine', keyNpsn, periode, daftarSekolahMtime]),
          () => computedForEntry({ payload, derivedSnapshot: payload.derivedSnapshot }, ds.rows || [])
        );
        if (isRegionalSchoolSheet && npsn && regionalPayloadByNpsn.has(String(npsn))) {
          const stored = regionalPayloadByNpsn.get(String(npsn));
          const school = regionalSchools.find(s => String(s.npsn).trim() === String(npsn));
          const selectedPayload = { meta: { npsn, namaSekolah: school && school.nama_sekolah, kecamatan: school && school.kecamatan && school.kecamatan.nama, kabupaten: 'Subang', provinsi: 'Jawa Barat', sumberDana: canonicalSourceFund({}, stored.metadata || {}) }, metadata: stored.metadata || {}, derivedSnapshot: stored.derivedSnapshot || stored.metadata && stored.metadata.derived_snapshot || null, adminPeriod: regionalActivePeriod || null, bku: stored.bku || [], bhp: stored.bhp || [], periode: `${stored.year}-S${stored.semester}` };
          if (sheetUpper === 'BKU' || sheetUpper === 'BHP') applyRegionalDatasetRows(out, sheetUpper, [{ npsn, school, payload: selectedPayload }]);
          else if (sheetUpper === 'PAJAK') applyRegionalPajakRows(out, [{ npsn, school, payload: selectedPayload, computed: await computeForRegional(npsn, selectedPayload.periode, selectedPayload) }]);
          else if (sheetUpper === 'RO') {
            const computed = await computeForRegional(npsn, selectedPayload.periode, selectedPayload);
            applyOverrides(out, computed.overrides.RO);
          }
        } else if (isRegionalSchoolSheet && npsn) {
          resetRegionalEmptySheet(out, name, regionalAllNpsns, []);
        }
        if (isRegionalSingleSchoolSheet && npsn) {
          // Dokumen hanya merender sekolah terpilih; RO memakai entries semua sekolah di bawah ini.
          const selectedStored = regionalPayloadByNpsn.get(String(npsn));
          if (selectedStored) {
            const selectedSchool = regionalSchools.find(s => String(s.npsn).trim() === String(npsn));
            const selectedEntry = { npsn: String(npsn), school: selectedSchool, payload: { meta: { npsn: String(npsn), namaSekolah: selectedSchool && selectedSchool.nama_sekolah, kecamatan: selectedSchool && selectedSchool.kecamatan && selectedSchool.kecamatan.nama, kabupaten: 'Subang', provinsi: 'Jawa Barat', sumberDana: canonicalSourceFund({}, selectedStored.metadata || {}) }, metadata: selectedStored.metadata || {}, derivedSnapshot: selectedStored.derivedSnapshot || selectedStored.metadata && selectedStored.metadata.derived_snapshot || null, bku: selectedStored.bku || [], bhp: selectedStored.bhp || [], periode: `${selectedStored.year}-S${selectedStored.semester}` } };

            if (sheetUpper === 'RO') {
              selectedEntry.computed = await computeForRegional(String(npsn), selectedEntry.payload.periode, selectedEntry.payload);
              applyRegionalRoRows(out, [selectedEntry], [selectedSchool], new Map([[String(npsn), selectedStored]]));
            }
          }
          out.regionalSelectedNpsn = String(npsn);
        }
        /* Keputusan pemilik 2026-09-19 — HANYA jalur ADMIN (regionalViewer):
           tab PAJAK harus benar-benar MENYARING satu sekolah yang dipilih, mengikuti
           perilaku tab BKU/BHP. Sebelum ini, baris sekolah terpilih yang sudah
           diterapkan di atas langsung ditimpa blok `entries` di bawah yang menerapkan
           SELURUH sekolah tersinkron, sehingga memilih sekolah tidak berpengaruh sama
           sekali pada isi tabel PAJAK (hanya judulnya yang berubah).
           Yang TIDAK disentuh: jalur akun sekolah (schoolViewer) dan rute unduhan —
           rute export membaca datanya lewat jalurnya masing-masing, jadi hasil
           unduhan tetap sama. */
        if (regionalViewer && sheetUpper === 'PAJAK' && npsn) {
          attachRegionalSchools(out, regionalSchools, regionalPayloadByNpsn);
          return res.json(out);
        }
        if (sheetUpper === 'RO' && npsn) {
          // Jalur RO keluar lebih awal dari pengisian daftar sekolah regional di
          // bawah, sehingga respons RO tidak membawa regionalSchools /
          // regionalSyncedSchools. Akibatnya pemilih sekolah di client tidak ikut
          // tersinkron (dropdown tertinggal di sekolah sebelumnya) padahal judul
          // dan request sudah pindah. Lengkapi dulu sebelum keluar.
          if (regionalViewer) attachRegionalSchools(out, regionalSchools, regionalPayloadByNpsn);
          return res.json(out);
        }
        const entries = [...regionalPayloadByNpsn.entries()].map(([schoolNpsn, stored]) => {
          const school = regionalSchools.find(s => String(s.npsn).trim() === schoolNpsn);
          return {
            npsn: schoolNpsn,
            school,
            payload: { meta: { npsn: schoolNpsn, namaSekolah: school && school.nama_sekolah, kecamatan: school && school.kecamatan && school.kecamatan.nama, kabupaten: 'Subang', provinsi: 'Jawa Barat', sumberDana: canonicalSourceFund({}, stored.metadata || {}) }, metadata: stored.metadata || {}, derivedSnapshot: stored.derivedSnapshot || stored.metadata && stored.metadata.derived_snapshot || null, adminPeriod: regionalActivePeriod || null, bku: stored.bku || [], bhp: stored.bhp || [], periode: `${stored.year}-S${stored.semester}` }
          };
        });
        entries.sort((a, b) => String(a.school && a.school.nama_sekolah || '').localeCompare(String(b.school && b.school.nama_sekolah || ''), 'id-ID'));
        if (sheetUpper === 'BKU' || sheetUpper === 'BHP') {
          applyRegionalDatasetRows(out, sheetUpper, entries);
        } else if (sheetUpper === 'PAJAK') {
          const computedEntries = [];
          for (const entry of entries) computedEntries.push({ ...entry, computed: await computedForEntry({ payload: entry.payload, derivedSnapshot: entry.payload.derivedSnapshot }, ds.rows || []) });
          applyRegionalPajakRows(out, computedEntries);
        } else if (sheetUpper === 'RO') {
          const computedEntries = [];
          for (const entry of entries) computedEntries.push({ ...entry, computed: await computedForEntry({ payload: entry.payload, derivedSnapshot: entry.payload.derivedSnapshot }, ds.rows || []) });
          applyRegionalRoRows(out, computedEntries, regionalSchools, regionalPayloadByNpsn);
        } else if (sheetUpper === 'REKAP_SEMESTER I') {
          const computedEntries = [];
          for (const entry of entries) computedEntries.push({ ...entry, computed: await computedForEntry({ payload: entry.payload, derivedSnapshot: entry.payload.derivedSnapshot }, ds.rows || []) });
          applyRegionalRekapTriwulanRows(out, computedEntries, regionalSchools, regionalPayloadByNpsn);
        } else if (sheetUpper === 'REKAP BELANJA') {
          const computedEntries = [];
          for (const entry of entries) computedEntries.push({ ...entry, computed: await computedForEntry({ payload: entry.payload, derivedSnapshot: entry.payload.derivedSnapshot }, ds.rows || []) });
          applyRegionalRekapBelanjaRows(out, computedEntries, regionalSchools, regionalPayloadByNpsn);
        }
      }
    }
    // Dokumen regional meniru akun sekolah: satu NPSN terpilih, satu engine lengkap.
    // Gunakan payload regional yang baru dimuat dari Supabase; cache global sekolah
    // tidak memiliki owner yang sama untuk akun Admin Kecamatan.
    if (regionalViewer && npsn && ['BA REKON', 'LAM BA REKON', 'SPTJM'].includes(sheetUpper)) {
      const regionalStored = regionalPayloadByNpsn.get(String(npsn).trim());
      if (regionalStored) {
        const selectedSchool = regionalSchools.find(s => String(s.npsn).trim() === String(npsn).trim());
        const regionalPayload = {
          meta: { npsn: String(npsn), namaSekolah: selectedSchool && selectedSchool.nama_sekolah, kecamatan: selectedSchool && selectedSchool.kecamatan && selectedSchool.kecamatan.nama, kabupaten: 'Subang', provinsi: 'Jawa Barat', sumberDana: canonicalSourceFund({}, regionalStored.metadata || {}) },
          metadata: regionalStored.metadata || {},
          adminPeriod: regionalActivePeriod || null,
          bku: regionalStored.bku || [],
          bhp: regionalStored.bhp || [],
          derivedSnapshot: regionalStored.derivedSnapshot || regionalStored.metadata && regionalStored.metadata.derived_snapshot || null,
          periode: `${regionalStored.year}-S${regionalStored.semester}`
        };
        // Kategori R1 (performa): memakai cache bersama lewat daftarSekolahRows()
        // supaya pindah tab regional tidak membaca ulang file template.
        const ds = await daftarSekolahRows();
        const regionalEngine = await computedForEntry({ payload: regionalPayload, derivedSnapshot: regionalPayload.derivedSnapshot }, ds.rows || []);
        applyOverrides(out, regionalEngine.overrides[sheetUpper]);
      }
    }
    // Sheet dependen sekolah dihitung dari payload aktif milik sesi sekolah.
    if (DEPENDENT_SHEETS.has(name) && npsn && hasSchoolPayload) {
      const entry = activeEntry;
      // Kategori R1 (performa): memakai cache bersama lewat daftarSekolahRows()
      // supaya akun sekolah tidak membaca ulang DAFTAR SEKOLAH dari file pada
      // setiap perpindahan tab. Role SUPER_ADMIN, ADMIN_KABUPATEN, dan
      // ADMIN_KECAMATAN memakai kunci yang sama sehingga cache saling menghangatkan.
      const ds = await daftarSekolahRows();
      const computed = await computedForEntry(entry, ds.rows || []);
      applyOverrides(out, computed.overrides[name]);
      if (schoolViewer && name === 'REKAP BELANJA') applySchoolBelanjaCorrections(out, computed.info);
      if (schoolViewer && computed.info) out.schoolBank = Number(computed.info.bank || 0);
    }
    if (regionalViewer) attachRegionalSchools(out, regionalSchools, regionalPayloadByNpsn);
    res.json(out);
  } catch (e) {
    console.error('[sheet]', e.message);
    res.status(500).json({ error: e.message });
  }
});

// Terapkan nilai hasil engine ke baris view: { "row:col": value }
function setViewerCell(out, rowNo, col, value) {
  const row = (out.rows || []).find(r => r.r === rowNo);
  if (!row) return;
  const cell = (row.cells || []).find(c => c.c === col);
  if (cell) cell.v = value;
}

function cloneViewerRow(templateRow, rowNo) {
  return { r: rowNo, cells: (templateRow && templateRow.cells || []).map(c => ({ ...c, v: null, f: null })) };
}
function setRowCell(row, col, value) {
  let cell = (row.cells || []).find(c => c.c === col);
  if (!cell) { cell = { c: col, v: null, f: null }; row.cells.push(cell); }
  cell.v = value == null ? '' : value;
  cell.f = null;
}
function regionalNumber(value) {
  if (value == null || value === '') return 0;
  const raw = String(value).trim().replace(/[^0-9,.-]/g, '');
  if (!raw) return 0;
  const normalized = /[.,]\d{3}$/.test(raw) || (raw.match(/[.,]/g) || []).length > 1
    ? raw.replace(/[.,]/g, '')
    : raw.replace(',', '.');
  return Number(normalized) || 0;
}
function compareRegionalSchoolMasterOrder(a, b) {
  const aRawRow = a && a.source_row;
  const bRawRow = b && b.source_row;
  const aRow = Number(aRawRow);
  const bRow = Number(bRawRow);
  const aHasRow = aRawRow !== null && aRawRow !== undefined && aRawRow !== '' && Number.isFinite(aRow);
  const bHasRow = bRawRow !== null && bRawRow !== undefined && bRawRow !== '' && Number.isFinite(bRow);
  if (aHasRow && bHasRow && aRow !== bRow) return aRow - bRow;
  if (aHasRow !== bHasRow) return aHasRow ? -1 : 1;
  return String(a && a.nama_sekolah || '').localeCompare(String(b && b.nama_sekolah || ''), 'id-ID');
}
function compareAdminExportSchoolAlphabetical(a, b) {
  const byName = String(a && (a.nama_sekolah || a.nama) || '').localeCompare(String(b && (b.nama_sekolah || b.nama) || ''), 'id-ID');
  if (byName !== 0) return byName;
  return String(a && a.npsn || '').localeCompare(String(b && b.npsn || ''), 'id-ID');
}
// Ringkasan daftar sekolah yang sudah tersinkron, untuk respons editor-dataset.
// Dipakai mode single DAN aggregate dengan urutan yang sama, supaya nomor urut di
// pager client konsisten di kedua mode.
function regionalSchoolSummaries(payloadByNpsn) {
  return [...payloadByNpsn.values()]
    .sort((a, b) => String(a.school && a.school.nama_sekolah || '').localeCompare(String(b.school && b.school.nama_sekolah || ''), 'id-ID'))
    .map(({ school }) => ({
      npsn: String(school && school.npsn || '').trim(),
      nama: school && school.nama_sekolah,
      kecamatan: school && school.kecamatan && school.kecamatan.nama,
      kabupaten: 'Subang'
    }))
    .filter(item => item.npsn);
}

// Lengkapi respons viewer regional dengan daftar sekolah dalam scope dan daftar
// sekolah yang sudah tersinkron. Dipakai respons normal DAN jalur RO yang keluar
// lebih awal — sebelumnya jalur RO melewatkan bagian ini sehingga pemilih sekolah
// di client tertinggal di sekolah sebelumnya.
function attachRegionalSchools(out, regionalSchools, regionalPayloadByNpsn) {
  const schools = Array.isArray(regionalSchools) ? regionalSchools : [];
  const toEntry = s => ({
    npsn: String(s.npsn || '').trim(),
    nama: s.nama_sekolah,
    kecamatan: s.kecamatan && s.kecamatan.nama
  });
  out.regionalSchools = schools.map(toEntry);
  out.regionalSyncedSchools = schools
    .filter(s => regionalPayloadByNpsn.has(String(s.npsn || '').trim()))
    .map(toEntry);
  return out;
}

function applyRegionalDatasetRows(out, sheetName, entries) {
  const headerRow = (out.rows || []).find(row => row.r === 11) || (out.rows || []).find(row => row.r === 12);
  const templateRow = (out.rows || []).find(row => row.r === 12) || headerRow;
  const dataStart = 12;
  const rows = [];
  for (const entry of entries) {
    const list = sheetName === 'BKU' ? entry.payload.bku : entry.payload.bhp;
    for (const src of Array.isArray(list) ? list : []) {
      const row = { r: dataStart + rows.length, cells: (templateRow && templateRow.cells || []).map(c => ({ ...c, f: null })) };
      if (sheetName === 'BKU') {
        setRowCell(row, 'A', entry.npsn); setRowCell(row, 'B', src.tanggal); setRowCell(row, 'C', src.kodeKegiatan);
        setRowCell(row, 'D', src.kodeRekening); setRowCell(row, 'E', src.nomorBukti); setRowCell(row, 'F', src.uraian);
        setRowCell(row, 'G', src.penerimaan); setRowCell(row, 'H', src.pengeluaran); setRowCell(row, 'I', src.saldo);
      } else {
        // Workbook referensi memakai formula B = LEFT(G, 11). Dataset lama
        // dapat menyimpan kdjns kosong, jadi turunkan dari ID Barang saat view.
        const idBarang = String(src.idBarang || '').trim();
        const kdjns = String(src.kdjns || '').trim() || idBarang.slice(0, 11);
        setRowCell(row, 'A', entry.npsn); setRowCell(row, 'B', kdjns); setRowCell(row, 'C', src.tanggal); setRowCell(row, 'D', src.kodeKegiatan);
        setRowCell(row, 'E', src.kodeRekening); setRowCell(row, 'F', src.nomorBukti); setRowCell(row, 'G', idBarang); setRowCell(row, 'H', src.uraian);
        setRowCell(row, 'I', src.jumlah); setRowCell(row, 'J', src.hargaSatuan); setRowCell(row, 'K', src.realisasi);
      }
      rows.push(row);
    }
  }
  out.rows = (out.rows || []).filter(row => row.r < dataStart).concat(rows);
  out.totalRows = out.rows.length;
}
function applyRegionalPajakRows(out, entries) {
  const templateRow = (out.rows || []).find(row => row.r === 4) || (out.rows || []).find(row => row.r > 3);
  const rows = [];
  for (const entry of entries) {
    const overrides = entry.computed && entry.computed.overrides && entry.computed.overrides.PAJAK || {};
    const sourceRows = Object.keys(overrides).map(k => /^(\d+):A$/.exec(k)).filter(Boolean).map(m => Number(m[1])).sort((a, b) => a - b);
    const sourceBku = (entry.payload && entry.payload.bku || []).filter(item => {
      const text = String(item.uraian || '').trim();
      return /^Terima\b/i.test(text) && !/^Terima\s+Dana\b/i.test(text);
    });
    for (let index = 0; index < sourceRows.length; index++) {
      const sourceRow = sourceRows[index];
      const source = sourceBku[index] || {};
      const row = { r: 4 + rows.length, cells: (templateRow && templateRow.cells || []).map(c => ({ ...c, f: null })) };
      const fallback = {
        A: entry.npsn, B: entry.school && (entry.school.nama_sekolah || entry.school.nama), C: source.tanggal,
        D: source.kodeKegiatan, E: source.kodeRekening, F: source.nomorBukti, G: source.uraian
      };
      for (const col of ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','AA','AB']) {
        const key = sourceRow + ':' + col;
        const value = Object.prototype.hasOwnProperty.call(overrides, key) ? overrides[key] : fallback[col];
        if (value !== undefined && value !== null && value !== '') setRowCell(row, col, value);
      }
      rows.push(row);
    }
  }
  out.rows = (out.rows || []).filter(row => row.r < 4).concat(rows); out.totalRows = out.rows.length;
}

function applyRegionalRoRows(out, entries, regionalSchools = [], payloadMap = new Map()) {
  const templateRows = (out.rows || []).filter(row => row.r >= 3);
  const rows = [];
  const byNpsn = new Map(entries.map(x => [x.npsn, x]));
  const schools = [...regionalSchools].sort(compareRegionalSchoolMasterOrder);
  for (const school of schools) {
    const npsn = String(school.npsn || '').trim(); const entry = byNpsn.get(npsn); const byKode = {};
    for (const src of entry ? (entry.payload.bku || []) : []) {
      const code = String(src.kodeRekening || '').trim(); if (!code) continue;
      const item = byKode[code] || { g: 0, h: 0 }; item.g += regionalNumber(src.penerimaan); item.h += regionalNumber(src.pengeluaran); byKode[code] = item;
    }
    for (const tpl of templateRows) {
      const row = { r: 3 + rows.length, cells: (tpl.cells || []).map(c => ({ ...c, f: null })) }; const code = String((tpl.cells || []).find(c => c.c === 'C')?.v || '').trim();
      const formula = String((tpl.cells || []).find(c => c.c === 'F')?.f || ''); const amount = entry ? ((formula.includes('$H$') ? (byKode[code] || {}).h : (byKode[code] || {}).g) || 0) : 0;
      setRowCell(row, 'A', npsn); setRowCell(row, 'F', amount); setRowCell(row, 'G', school.nama_sekolah); setRowCell(row, 'H', school.kecamatan && school.kecamatan.nama);
      if (entry) {
        const roOverrides = entry.computed && entry.computed.overrides && entry.computed.overrides.RO || {};
        const sourceRow = Object.keys(roOverrides).find(k => k === tpl.r + ':C');
        for (const col of ['B','C','D','E','F']) {
          const key = tpl.r + ':' + col;
          if (Object.prototype.hasOwnProperty.call(roOverrides, key)) setRowCell(row, col, roOverrides[key]);
        }
      }
      rows.push(row);
    }
  }
  out.rows = (out.rows || []).filter(row => row.r < 3).concat(rows); out.totalRows = rows.length;
}
function applyRegionalRekapTriwulanRows(out, entries, regionalSchools = [], payloadMap = new Map()) {
  const templateRows = (out.rows || []).filter(row => row.r >= 8);
  const templateByNpsn = new Map();
  for (const row of templateRows) {
    const npsn = String((row.cells || []).find(c => c.c === 'B')?.v || '').trim();
    if (npsn) templateByNpsn.set(npsn, row);
  }
  const computedByNpsn = new Map(entries.map(x => [x.npsn, x.computed && x.computed.info || {}]));
  const rows = [];
    const schools = [...regionalSchools].sort(compareRegionalSchoolMasterOrder);
  for (const [idx, school] of schools.entries()) {
    const npsn = String(school.npsn || '').trim();
    const tpl = templateByNpsn.get(npsn) || templateRows[idx] || templateRows[0]; if (!tpl) continue;
    const row = cloneViewerRow(tpl, 8 + rows.length); const set = (c, v) => setRowCell(row, c, v);
    const info = computedByNpsn.get(npsn) || {};
    const b = info.belanja || {}; const saldoAwal = regionalNumber(info.saldoAwal); const salur = regionalNumber(info.jmlSalur); const bbj = regionalNumber(b.BBJ); const bmm = regionalNumber(b.BMM); const bma = regionalNumber(b.BMA); const total = bbj + bmm + bma; const saldo = saldoAwal + salur - total; const tunai = regionalNumber(info.tunai); const bank = regionalNumber(info.bank); const jumlahSaldo = tunai + bank; const selisih = saldo - jumlahSaldo;
    // NOMOR mengikuti urutan asli workbook/PDF (nilai kolom A baris template), bukan indeks sortir nama.
    const tplNo = String((tpl.cells || []).find(c => c.c === 'A')?.v ?? '').trim();
    set('A', tplNo || idx + 1); set('B', npsn); set('C', school.nama_sekolah); set('D', school.status || 'Negeri'); set('E', school.alamat || ''); set('F', school.kecamatan && school.kecamatan.nama || '');
    set('G', saldoAwal); set('H', salur); set('I', bbj); set('J', bmm); set('K', bma); set('L', total); set('M', saldo); set('O', tunai); set('P', bank); set('Q', jumlahSaldo); set('R', payloadMap.has(npsn) ? selisih : 0); set('S', payloadMap.has(npsn) ? (selisih === 0 ? 'VALID' : 'SELISIH') : 'BELUM SINKRON'); rows.push(row);
  }
  out.rows = (out.rows || []).filter(row => row.r < 8).concat(rows); out.totalRows = rows.length;
}
function applyRegionalRekapBelanjaRows(out, entries, regionalSchools = [], payloadMap = new Map()) {
  const templateRows = (out.rows || []).filter(row => row.r >= 7); const templateByNpsn = new Map();
  for (const row of templateRows) { const npsn = String((row.cells || []).find(c => c.c === 'B')?.v || '').trim(); if (npsn) templateByNpsn.set(npsn, row); }
  const computedByNpsn = new Map(entries.map(x => [x.npsn, x.computed && x.computed.info || {}])); const rows = [];
  const schools = [...regionalSchools].sort(compareRegionalSchoolMasterOrder);
  for (const [idx, school] of schools.entries()) {
    const npsn = String(school.npsn || '').trim(); const tpl = templateByNpsn.get(npsn) || templateRows[idx] || templateRows[0]; if (!tpl) continue;
    const row = cloneViewerRow(tpl, 7 + rows.length); const set = (c, v) => setRowCell(row, c, v); const info = computedByNpsn.get(npsn) || {}; const b = info.belanja || {};
    const salur = regionalNumber(info.jmlSalur); const saldoAwal = regionalNumber(info.saldoAwal); const bbj = regionalNumber(b.BBJ); const bmm = regionalNumber(b.BMM); const bma = regionalNumber(b.BMA); const saldo = saldoAwal + salur - bbj - bmm - bma;
    // NOMOR mengikuti urutan asli workbook/PDF (nilai kolom A baris template), bukan indeks sortir nama.
    const tplNo = String((tpl.cells || []).find(c => c.c === 'A')?.v ?? '').trim();
    set('A', tplNo || idx + 1); set('B', npsn); set('C', school.kecamatan && school.kecamatan.nama || ''); set('D', school.nama_sekolah); set('E', salur); set('F', saldoAwal); set('G', bbj); set('H', bmm); set('I', bma); set('J', saldo); set('M', payloadMap.has(npsn) ? 0 : 0); set('N', 0); set('O', 0); set('P', 0); set('Q', 0); set('R', payloadMap.has(npsn) ? 0 : 0); rows.push(row);
  }
  out.rows = (out.rows || []).filter(row => row.r < 7).concat(rows); out.totalRows = rows.length;
}

function resetRegionalEmptySheet(out, name, allNpsns = [], publishedNpsns = []) {
  if (!out || !Array.isArray(out.rows)) return;
  const moneyCols = new Set(['E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T']);
  const docSheets = new Set(['BA REKON', 'LAM BA REKON', 'SPTJM']);
  const allSet = new Set(allNpsns.map(String));
  const publishedSet = new Set(publishedNpsns.map(String));
  for (const row of out.rows) {
    const rowNpsn = String((row.cells || []).find(c => c.c === 'B')?.v || '').trim();
    const isKnownSchool = allSet.has(rowNpsn);
    const isPublished = publishedSet.has(rowNpsn);
    // Rekap master tetap menampilkan sekolah scope, tetapi hanya payload published
    // yang boleh membawa nominal/identitas transaksi selain master.
    if (isKnownSchool && !isPublished && String(name).toUpperCase() === 'REKAP BELANJA') {
      for (const cell of row.cells || []) if (moneyCols.has(cell.c)) cell.v = '0';
    }
    if (isKnownSchool && !isPublished && String(name).toUpperCase() === 'REKAP_SEMESTER I') {
      for (const cell of row.cells || []) if (['G', 'H', 'I', 'J', 'K', 'L', 'M', 'O', 'P', 'Q', 'R'].includes(cell.c)) cell.v = '0';
    }
    if (!isKnownSchool || !isPublished) {
      for (const cell of row.cells || []) {
        if (moneyCols.has(cell.c) && /^-?\d+$/.test(String(cell.v == null ? '' : cell.v).trim())) cell.v = '0';
      }
    }
  }
    if (docSheets.has(String(name).toUpperCase())) {
      // Pertahankan seluruh header/teks dokumen; hanya data dinamis dinetralkan.
      const dynamicRefs = {
        'BA REKON': ['E7', 'E8', 'E9', 'L4', 'I12', 'F14', 'F15', 'I16', 'F18', 'F19', 'F20', 'I21', 'I22', 'F24', 'F25', 'G36', 'H37'],
        'LAM BA REKON': ['C5', 'C6', 'C7'],
        'SPTJM': ['E4', 'E5', 'F5', 'L5', 'I10', 'F12', 'F13', 'I14', 'F16', 'F17', 'F18', 'I19', 'I20', 'F22', 'F23', 'G35', 'H36']
      }[String(name).toUpperCase()] || [];
      const refs = new Set(dynamicRefs);
      for (const row of out.rows) {
        for (const cell of row.cells || []) {
          const ref = String(cell.c || '') + String(row.r);
          if (refs.has(ref)) cell.v = '';
          else if (['E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'].includes(cell.c)
            && /^-?\\d+$/.test(String(cell.v == null ? '' : cell.v).trim())) cell.v = '0';
        }
      }
    }
}

function applySchoolBelanjaCorrections(out, info) {
  const row = (out.rows || []).find(r => r.r > 6);
  if (!row || !info) return;
  const belanja = info.belanja || {};
  const saldoAwal = Number(info.saldoAwal || 0);
  const salur = Number(info.jmlSalur || 0);
  const bbj = Number(belanja.BBJ || 0), bmm = Number(belanja.BMM || 0), bma = Number(belanja.BMA || 0);
  const total = bbj + bmm + bma;
  const set = (c, v) => setViewerCell(out, row.r, c, v);
  const rb = info.rekapBelanja || { salur, saldoAwal, bbj, bmm, bma, saldo: saldoAwal + salur - total };
  set('E', rb.salur); set('F', rb.saldoAwal); set('G', rb.bbj); set('H', rb.bmm); set('I', rb.bma); set('J', rb.saldo);
  // Formula persis dari template: RT(H,G,I,J,K,M) - RB(E,F,G,H,I,J).
  set('M', salur - rb.salur);
  set('N', saldoAwal - rb.saldoAwal);
  set('O', bbj - rb.bbj);
  set('P', bmm - rb.bmm);
  set('Q', bma - rb.bma);
  set('R', (saldoAwal + salur - total) - rb.saldo);
}

function resetSchoolViewerSheet(out, name, user) {
  const npsn = String(user.npsn || '-').trim();
  const nama = String(user.namaSekolah || '-').trim();
    const kec = String(user.kecamatan || '-').trim();
    const kepala = String(user.kepalaSekolah || '').trim();
    const nipKepala = String(user.nipKepala || '').trim();
    const bendahara = String(user.bendahara || '').trim();
    const nipBendahara = String(user.nipBendahara || '').trim();
    if (name === 'BKU' || name === 'BHP') {
      // Struktur/header template tetap ditampilkan; hanya baris transaksi yang kosong
      // sebelum pengguna mengunggah PDF atau memilih riwayat secara eksplisit.
      for (const row of out.rows || []) {
        if (row.r < 12) continue;
        for (const cell of row.cells || []) cell.v = '';
      }
      return;
    }
    if (name === 'PAJAK') {
      // Header PAJAK tetap utuh, tetapi nominal dan isi baris data lama tidak
      // boleh ikut tampil tanpa payload BKU aktif dari sesi pengguna.
      for (const row of out.rows || []) {
        if (row.r < 4) continue;
        for (const cell of row.cells || []) cell.v = '';
      }
      return;
    }
    if (String(name).toUpperCase() === 'REKAP_SEMESTER I') {
      const dataRows = (out.rows || []).filter(row => row.r > 7);
      const row = dataRows.find(item => item.cells.some(c => String(c.v || '').trim() === npsn)) || dataRows[0];
      out.rows = (out.rows || []).filter(item => item.r <= 7 || item === row);
      if (row) {
        for (const [col, value] of [['O', 0], ['P', 0], ['Q', 0], ['R', 0], ['S', 'VALID']]) setViewerCell(out, row.r, col, value);
      }
      return;
    }
    if (name === 'REKAP BELANJA') {
      const dataRows = (out.rows || []).filter(row => row.r > 6);
      const own = dataRows.find(row => row.cells.some(c => String(c.v || '').trim() === npsn));
      const row = own || dataRows[0];
      out.rows = (out.rows || []).filter(item => item.r <= 6 || item === row);
      if (row) {
        for (const [col, value] of [['A', '1'], ['B', npsn], ['C', kec], ['D', nama], ['E', 0], ['F', 0], ['G', 0], ['H', 0], ['I', 0], ['J', 0], ['M', 0], ['N', 0], ['O', 0], ['P', 0], ['Q', 0], ['R', 0]]) setViewerCell(out, row.r, col, value);
      }
      return;
    }
    if (name === 'RO') {
    for (const row of out.rows || []) {
      if (row.r < 3) continue;
      setViewerCell(out, row.r, 'A', npsn);
      setViewerCell(out, row.r, 'F', 0);
      setViewerCell(out, row.r, 'G', nama);
      setViewerCell(out, row.r, 'H', kec);
    }
    return;
  }
  if (name === 'BA REKON') {
    setViewerCell(out, 4, 'L', npsn);
    setViewerCell(out, 7, 'E', nama);
    setViewerCell(out, 8, 'E', npsn);
    setViewerCell(out, 9, 'E', kec);
    setViewerCell(out, 36, 'G', bendahara);
    setViewerCell(out, 37, 'H', nipBendahara);
    for (const [r, c] of [[12, 'I'], [14, 'F'], [15, 'F'], [16, 'I'], [18, 'F'], [19, 'F'], [20, 'F'], [21, 'I'], [22, 'I'], [24, 'F'], [25, 'F']]) setViewerCell(out, r, c, 0);
    return;
  }
  if (name === 'LAM BA REKON') {
    setViewerCell(out, 4, 'E', npsn);
    setViewerCell(out, 5, 'C', nama);
    setViewerCell(out, 6, 'C', npsn);
    setViewerCell(out, 7, 'C', kec);
    for (const row of out.rows || []) {
      if (row.r < 10 || row.r > 297) continue;
      setViewerCell(out, row.r, 'D', '-');
      setViewerCell(out, row.r, 'E', '-');
      setViewerCell(out, row.r, 'F', '-');
    }
    return;
  }
  if (name === 'SPTJM') {
    setViewerCell(out, 4, 'E', nama);
    setViewerCell(out, 5, 'E', npsn);
    setViewerCell(out, 5, 'F', npsn);
    setViewerCell(out, 5, 'L', npsn);
    setViewerCell(out, 35, 'G', kepala);
    setViewerCell(out, 36, 'H', nipKepala);
    for (const [r, c] of [[10, 'I'], [12, 'F'], [13, 'F'], [14, 'I'], [16, 'F'], [17, 'F'], [18, 'F'], [19, 'I'], [20, 'I'], [22, 'F'], [23, 'F']]) setViewerCell(out, r, c, 0);
  }
}

function applyOverrides(out, overrides) {
  if (!overrides) return;
  const byRow = {};
  for (const key of Object.keys(overrides)) {
    const m = /^(\d+):([A-Z]+)$/.exec(key);
    if (!m) continue;
    const r = +m[1], c = m[2];
    if (!byRow[r]) byRow[r] = [];
    byRow[r].push({ c, v: String(overrides[key]) });
  }
  for (const r of Object.keys(byRow)) {
    let row = (out.rows || []).find(x => x.r === +r);
    if (!row) {
      row = { r: +r, cells: [] };
      out.rows.push(row);
    }
    for (const cell of byRow[r]) {
      const existing = row.cells.find(x => x.c === cell.c);
      if (existing) existing.v = cell.v;
      else row.cells.push(cell);
    }
  }
}

/* Simpan pengaturan admin (DAFTAR SEKOLAH & KODE REKENING) — persisten */
app.post('/api/sheet/:name/save', requireSuperAdmin, async (req, res) => {
  regionalCache.invalidateRegionalCache('sheet-save');
  const name = req.params.name;
  if (name !== 'DAFTAR SEKOLAH' && name !== 'KODE REKENING') {
    return res.status(403).json({ error: 'Sheet ini hanya untuk tampilan.' });
  }
  try {
    await applyEdits(name, req.body.cells || {}, req.body.appendRows || [], CURRENT_XLSX, CURRENT_XLSX);
    res.json({ ok: true });
  } catch (e) {
    console.error('[save]', e.message);
    res.status(500).json({ error: e.message });
  }
});

/* Pengaturan: kode saldo/penerimaan + daftar kode rekening */
// Guard endpoint ini SENGAJA tetap Super Admin saja. Panel PENGATURAN memang dibuka
// untuk seluruh role admin (di dalamnya ada unggah template Kertas Kerja), tetapi
// kode referensi tidak ikut diekspos ke role lain — sisi klien yang menyesuaikan.
// scripts/verify-authorization.js mengunci guard ini.
app.get('/api/settings', requireSuperAdmin, async (req, res) => {
  try {
    const bku = await viewSheet('BKU', 10, null, TEMPLATE_SRC);
    let saldoKode = '4.1.4.17.002';
    let penerimaanKode = '4.2.01.01.04.001';
    for (const row of (bku.rows || [])) {
      const hasSaldo = row.cells.some(c => String(c.v || '').toUpperCase() === 'SALDO');
      const hasPenerimaan = row.cells.some(c => String(c.v || '').toUpperCase() === 'PENERIMAAN');
      const code = row.cells.find(c => /^\d{1,2}\.\d{1,2}\.\d{2}\./.test(String(c.v || '')));
      if (code) {
        if (hasSaldo) saldoKode = String(code.v);
        if (hasPenerimaan) penerimaanKode = String(code.v);
      }
    }
    const kr = await viewSheet('KODE REKENING', 400, null, viewFile('KODE REKENING'));
    const kodeRekening = [];
    for (const row of (kr.rows || [])) {
      const a = row.cells.find(c => c.c === 'A');
      if (a && /^\d{1,2}\.\d{1,2}\.\d{2}\./.test(String(a.v || ''))) {
        const b = row.cells.find(c => c.c === 'B');
        kodeRekening.push({ kode: String(a.v), rincian: String((b && b.v) || ''), row: row.r });
      }
    }
    res.json({ saldoKode, penerimaanKode, kodeRekening });
  } catch (e) {
    console.error('[settings]', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('/healthz', (req, res) => {
  res.json({
    ok: true,
    service: 'bosp-pdf-mapper',
    mode: 'desktop-offline',
    storage: 'appdata',
    dataDir: appPaths.DATA_DIR,
    backupDir: appPaths.BACKUP_DIR,
    dbEngine: 'sqlite',
    dbHost: supabaseHost(),
    dbConfigured: supabaseConfigured(),
    googleLogin: googleConfigured,
    proPayment: midtrans.configured(),
    quotaEnforced: quotaEnforcementEnabled(),
    // Token proses: dipakai cangkang desktop memastikan port ini benar-benar miliknya.
    instanceId: process.env.BOSP_INSTANCE_ID || null,
    uptime_s: Math.floor(process.uptime())
  });
});

app.get('/api/admin/export-options', requireRegionalRead, async (req, res) => {
  try {
    res.json(await adminExportCatalog(req.currentUser));
  } catch (e) {
    console.error('[admin/export-options]', e.message);
    res.status(e.status || 502).json({ error: e.message || 'Pilihan export admin tidak dapat dimuat.', code: e.code || 'ADMIN_EXPORT_OPTIONS_FAILED' });
  }
});

async function sendAdminExport(req, res, kind) {
  let tmpOut = null;
  try {
    const payload = await resolveAdminExportPayload(req, req.body || {});
    await consumeActionQuota(req, 'DOWNLOAD');
    const mode = adminExportModeLabel(String(req.body && req.body.mode || '').toUpperCase());
    // 'excel' memakai loop perhitungan yang sama dengan 'full' — bedanya hanya
    // template yang dipakai (gabungan BKU+PAJAK+BHP) dan nama berkasnya.
    if (kind === 'full' || kind === 'excel') {
      tmpOut = path.join(os.tmpdir(), 'bosp-admin-' + kind + '-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.xlsx');
      const adminPajak = [];
      const adminRecap = [];
      let pajakOffset = 0;
      const adminMaster = await viewSheet('DAFTAR SEKOLAH', 3000, null, viewFile('DAFTAR SEKOLAH'));
      // PAJAK dan Rekap Semester admin memakai perhitungan yang sama dengan akun sekolah.
      for (const entry of payload.adminEntries || []) {
        const entryPayload = { ...entry.payload, meta: { ...(entry.payload.meta || {}), npsn: entry.npsn, namaSekolah: entry.school && entry.school.nama, kecamatan: entry.school && entry.school.kecamatan } };
        const entrySnapshot = entryPayload.derivedSnapshot || entryPayload.metadata && entryPayload.metadata.derived_snapshot || null;
        const computed = await computedForEntry({ payload: entryPayload, derivedSnapshot: entrySnapshot }, adminMaster.rows || []);
        const pajak = computed.overrides && computed.overrides.PAJAK || {};
        adminPajak.push({ overrides: pajak, rowOffset: pajakOffset });
        adminRecap.push({ npsn: entry.npsn, overrides: computed.overrides && computed.overrides['Rekap_Semester I'] || {} });
        const maxPajakRow = Object.keys(pajak).reduce((max, key) => { const m = /^(\d+):/.exec(key); return m ? Math.max(max, Number(m[1])) : max; }, 3);
        pajakOffset += Math.max(1, maxPajakRow - 3 + 1);
      }
      // PAJAK memakai template gabungan BKU+PAJAK+BHP; sheet BKU wajib ada karena
      // fullExport() membacanya lebih dulu sebelum bagian lain (yang opsional).
      const bawaanTemplate = kind === 'excel'
        ? PAJAK_ADMIN_TEMPLATE_XLSX
        : String(req.body && req.body.mode || '').toUpperCase() === 'SCHOOL'
          ? ADMIN_SCHOOL_TEMPLATE_XLSX
          : ADMIN_TEMPLATE_XLSX;
      // Template hasil unggahan admin yang sudah diikat ke periode dipakai lebih dulu.
      // Bila belum ada ikatan (atau periodenya tidak terbaca), unduhan jatuh ke template
      // bawaan sehingga perilaku lama tetap aman.
      const periodeRef = String((payload && payload.periode) || (payload && payload.meta && payload.meta.periode) || '');
      const periodeMatch = /^(\d{4})-S([12])$/.exec(periodeRef);
      const jenisTemplate = (kind === 'excel' || String(req.body && req.body.mode || '').toUpperCase() === 'SCHOOL')
        ? 'ADMIN_PERSEKOLAH'
        : 'ADMIN_LENGKAP';
      const templateTerikat = periodeMatch
        ? templateRegistry.resolveTemplatePath({
            jenis: jenisTemplate,
            tahunAnggaran: Number(periodeMatch[1]),
            semester: Number(periodeMatch[2])
          })
        : null;
      const exportTemplate = templateTerikat || bawaanTemplate;
      await fullExport({ ...payload, adminSchools: payload.adminSchools || [], metadata: payload.metadata || {} }, tmpOut, exportTemplate, {}, {
        pajakBySchool: adminPajak,
        recapBySchool: adminRecap
      });
      // Buang tautan workbook luar sisa template supaya Excel tidak lambat dibuka
      // dan tidak terus menanyakan simpan. Kegagalan di sini TIDAK boleh
      // menggagalkan unduhan — berkas asli tetap dikirim apa adanya.
      try { await xlsxRingan.ringankanBerkas(tmpOut); }
      catch (e) { console.error('[admin/export-' + kind + '][ringan]', e.message); }
      const buf = fs.readFileSync(tmpOut);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          const downloadName = kind === 'excel'
        ? 'BKU_PAJAK_BHP_Admin ' + mode.replace(/[^A-Z0-9 _-]/gi, '') + '.xlsx'
        : String(req.body && req.body.mode || '').toUpperCase() === 'SCHOOL'
        ? schoolFullExportFilename(payload)
        : String(req.body && req.body.mode || '').toUpperCase() === 'KECAMATAN'
          ? adminFullExportFilename(payload)
          : adminKabupatenFilename(req.currentUser);
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName.replace(/"/g, '')}"`);
      res.setHeader('X-Admin-Export-Schools', String((payload.schools || []).length || 1));
      return res.send(buf);
    }
    const buf = await exportPdf(payload);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="BKU_BHP_Admin ' + mode.replace(/[^A-Z0-9 _-]/gi, '') + '.pdf"');
    return res.send(Buffer.from(buf));
  } catch (e) {
    console.error('[admin/export-' + kind + ']', e.message);
    return res.status(e.status || 500).json({ error: e.message || 'Gagal ekspor admin.', code: e.code || 'ADMIN_EXPORT_FAILED' });
  } finally {
    if (tmpOut) { try { fs.unlinkSync(tmpOut); } catch (_) {} }
  }
}
app.post('/api/admin/export-excel', requireRegionalRead, (req, res) => sendAdminExport(req, res, 'excel'));
app.post('/api/admin/export-pdf', requireRegionalRead, (req, res) => sendAdminExport(req, res, 'pdf'));
app.post('/api/admin/export-full', requireRegionalRead, (req, res) => sendAdminExport(req, res, 'full'));

/* Unduh Template Kertas Kerja BOSP lengkap (semua sheet + formula) — jalur sekolah/Super Admin lama dipertahankan */
app.post('/api/export-full', requireSchoolPayloadSelf, async (req, res) => {
  try {
    const body = req.body || {};
    const payload = await resolveSchoolExportPayload(req, body);
    const ds = await viewSheet('DAFTAR SEKOLAH', 3000, null, viewFile('DAFTAR SEKOLAH'));
    const existingEntry = getLatestPayloadEntry(payload.meta && payload.meta.npsn, payloadOwnerKey(req), false);
    const computed = await computedForEntry({ payload: attachDerivedSnapshot(payload, payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot), derivedSnapshot: payload.derivedSnapshot || payload.metadata && payload.metadata.derived_snapshot, engineCache: existingEntry && existingEntry.engineCache }, ds.rows || []);
    const tmpOut = path.join(os.tmpdir(), 'bosp-full-' + Date.now() + '.xlsx');
    await fullExport(payload, tmpOut, CURRENT_XLSX, computed.overrides && computed.overrides.PAJAK || {}, { 'Rekap_Semester I': computed.overrides && computed.overrides['Rekap_Semester I'] || {} });
    /* Kartu unduhan ketiga (Template Lengkap): 52 tautan workbook luar sisa
     * template dibuang di sini. Terukur pada berkas unduhan nyata 2026-12-06:
     * 8,86 MB → 3,52 MB, buka pertama 4,47 dtk → 1,78 dtk, tautan luar 52 → 0. */
    try { await xlsxRingan.ringankanBerkas(tmpOut); }
    catch (e) { console.error('[export-full][ringan]', e.message); }
    const buf = fs.readFileSync(tmpOut);
    fs.unlinkSync(tmpOut);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    await consumeActionQuota(req, 'DOWNLOAD');
    const downloadName = schoolFullExportFilename(payload);
    res.setHeader('Content-Disposition', `attachment; filename="${downloadName.replace(/"/g, '')}"`);
    res.send(buf);
  } catch (e) {
    console.error('[export-full]', e.message);
    res.status(e.status || 500).json({ error: e.message || 'Gagal ekspor template lengkap.', code: e.code || 'EXPORT_FULL_FAILED' });
  }
});


/* ---------- Profil sekolah oleh sekolah sendiri ----------
 * Permintaan pemilik 2026-09-12: card sesi "Verifikasi Daftar Sekolah" dipasang juga di
 * semua akun sekolah, supaya sekolah bisa memperbarui sendiri profilnya — terutama ketika
 * kepala sekolah atau bendahara pensiun. Konsep dan pungsi sama seperti sesi verifikasi.
 *
 * Batas yang dijaga di sini:
 *   - hanya akun sekolah, dan hanya untuk dirinya sendiri (NPSN diambil dari sesinya,
 *     TIDAK dari kiriman browser, supaya tidak bisa mengubah sekolah lain),
 *   - kolom L (nama kepala), M (NIP kepala), N (nama bendahara), O (NIP bendahara),
 *     dan kolom E (alamat) dapat diperbarui oleh sekolah sendiri,
 *   - identitas NPSN, nama sekolah, dan kecamatan tetap tidak dapat diubah dari sini.
 */
function schoolProfileFromFound(found) {
  const c = found.cells || {};
  return {
    npsn: c.B || '',
    namaSekolah: c.C || '',
    alamat: c.E || '',
    kecamatan: c.F || '',
    kepalaSekolah: c.L || '',
    nipKepala: c.M || '',
    bendahara: c.N || '',
    nipBendahara: c.O || ''
  };
}

app.get('/api/school/profile', async (req, res) => {
  try {
    const user = getCurrentUser(req);
    if (!user || !isSchoolRole(user) || !user.npsn) {
      return res.status(403).json({ error: 'Hanya akun sekolah yang punya profil sekolah.', code: 'SCHOOL_PROFILE_FORBIDDEN' });
    }
    const localSchool = await getSchoolByNpsn(user.npsn);
    if (localSchool) return res.json({ school: { npsn: localSchool.npsn, namaSekolah: localSchool.nama_sekolah, alamat: localSchool.alamat || '', kecamatan: localSchool.kecamatan && localSchool.kecamatan.nama || '', kepalaSekolah: localSchool.nama_kepala || '', nipKepala: localSchool.nip_kepala || '', bendahara: localSchool.nama_bendahara || '', nipBendahara: localSchool.nip_bendahara || '' } });
    const found = await findSchoolByNpsn(user.npsn);
    if (!found) return res.status(404).json({ error: 'Data sekolah tidak ditemukan pada DAFTAR SEKOLAH.', code: 'SCHOOL_PROFILE_NOT_FOUND' });
    res.json({ school: schoolProfileFromFound(found) });
  } catch (e) {
    console.error('[school-profile:get]', e);
    res.status(500).json({ error: 'Gagal memuat profil sekolah: ' + e.message, code: 'SCHOOL_PROFILE_LOAD_FAILED' });
  }
});

app.post('/api/school/profile', async (req, res) => {
  try {
    const user = getCurrentUser(req);
    if (!user || !isSchoolRole(user) || !user.npsn) {
      return res.status(403).json({ error: 'Hanya akun sekolah yang boleh memperbarui profil sekolah.', code: 'SCHOOL_PROFILE_FORBIDDEN' });
    }
    const { kepalaSekolah, nipKepala, bendahara, nipBendahara, alamat } = req.body || {};
    const localSchool = await getSchoolByNpsn(user.npsn);
    if (localSchool) {
      try {
        const updatedLocal = await updateSchoolProfileLocal({ schoolId: localSchool.id, namaKepala: kepalaSekolah, nipKepala, namaBendahara: bendahara, nipBendahara, alamat });
        return res.json({ saved: true, school: { npsn: updatedLocal.npsn, namaSekolah: updatedLocal.nama_sekolah, alamat: updatedLocal.alamat || '', kecamatan: localSchool.kecamatan && localSchool.kecamatan.nama || '', kepalaSekolah: updatedLocal.nama_kepala || '', nipKepala: updatedLocal.nip_kepala || '', bendahara: updatedLocal.nama_bendahara || '', nipBendahara: updatedLocal.nip_bendahara || '' } });
      } catch (error) {
        if (error.message === 'SCHOOL_PROFILE_EMPTY') return res.status(400).json({ error: 'Tidak ada perubahan yang dikirim.', code: 'SCHOOL_PROFILE_EMPTY' });
        throw error;
      }
    }
    const found = await findSchoolByNpsn(user.npsn);
    if (!found) return res.status(404).json({ error: 'Data sekolah tidak ditemukan pada DAFTAR SEKOLAH.', code: 'SCHOOL_PROFILE_NOT_FOUND' });
    const cells = {};
    if (alamat != null) cells['E' + found.row.r] = String(alamat).trim();
    if (kepalaSekolah != null) cells['L' + found.row.r] = String(kepalaSekolah).trim();
    if (nipKepala != null) cells['M' + found.row.r] = String(nipKepala).trim();
    if (bendahara != null) cells['N' + found.row.r] = String(bendahara).trim();
    if (nipBendahara != null) cells['O' + found.row.r] = String(nipBendahara).trim();
    if (!Object.keys(cells).length) {
      return res.status(400).json({ error: 'Tidak ada perubahan yang dikirim.', code: 'SCHOOL_PROFILE_EMPTY' });
    }
    await applyEdits('DAFTAR SEKOLAH', cells, [], CURRENT_XLSX, CURRENT_XLSX);
    const updated = schoolProfileFromFound(found);
    if (alamat != null) updated.alamat = String(alamat).trim();
    if (kepalaSekolah != null) updated.kepalaSekolah = String(kepalaSekolah).trim();
    if (nipKepala != null) updated.nipKepala = String(nipKepala).trim();
    if (bendahara != null) updated.bendahara = String(bendahara).trim();
    if (nipBendahara != null) updated.nipBendahara = String(nipBendahara).trim();
    res.json({ saved: true, school: updated });
  } catch (e) {
    console.error('[school-profile:post]', e);
    res.status(500).json({ error: 'Gagal menyimpan profil sekolah: ' + e.message, code: 'SCHOOL_PROFILE_SAVE_FAILED' });
  }
});

/*
 * Tab PERSEDIAAN — kwitansi (dan nanti SPPD / SI).
 * Logikanya ada di `lib/kwitansi-routes.js` supaya berkas ini tidak digemukkan;
 * di sini cukup menyambungkan penjaga yang sudah ada. Rute ini TIDAK menyentuh
 * tabel `bku`: barisnya datang dari hasil pemetaan PDF di halaman, dan hasil
 * kwitansinya disimpan pada berkas sendiri (lib/kwitansi-store.js).
 */
kwitansiRoutes.pasang(app, {
  getCurrentUser,
  isSchoolRole,
  proOrders,
  upload
});

/*
 * SPPD menumpang di tab PERSEDIAAN yang sama. Logikanya ada di `lib/sppd-routes.js`
 * supaya berkas ini tidak digemukkan. Penjaganya SAMA PERSIS dengan kwitansi
 * (akun sekolah + paket PRO aktif). Rute ini juga tidak menyentuh tabel `bku`:
 * barisnya datang dari hasil pemetaan PDF di halaman, dan hasilnya disimpan pada
 * berkas sendiri (lib/sppd-store.js + lib/pegawai-store.js).
 */
sppdRoutes.pasang(app, {
  getCurrentUser,
  isSchoolRole,
  proOrders
});

/*
 * KONTROL SESI (metadata aman + pembersihan + rute admin).
 * Logikanya ada di `lib/session-control.js` supaya region zona beku di berkas ini
 * tidak bergeser. Yang dikirim hanya Map sesi yang SUDAH ada, penyimpan sesi,
 * penjaga admin, dan `createAuditLog` (dipakai bila Supabase dikonfigurasi —
 * helper itu sendiri sudah menangani ketiadaan konfigurasi lewat gerbang di
 * `installAuditMiddleware`). Token TIDAK pernah dikirim keluar: daftar sesi hanya
 * memakai sidik jari SHA-256 12 heksadesimal.
 */
const sessionControl = require('./lib/session-control');
const sessionControlApi = sessionControl.pasang(app, {
  sessions,
  activeSessions,
  store: sessionStore,
  getAdminSession,
  ttlMs: SESSION_TTL_MS,
  createAuditLog: supabaseConfigured() ? createAuditLog : null,
  getSessionToken: (req) => readCookies(req)[SESSION_COOKIE]
});
// Bersihkan sekali saat start (sesi kedaluwarsa di diska sudah disaring
// `sessionStore.load()`, tetapi kunci `activeSessions` bisa menunjuk token mati).
try { sessionControlApi.prune(); } catch (error) { console.error('[session-control]', error.message); }

/* Jalur darurat reset akun lokal: data/reset-password.txt dibaca SEKALI saat start.
 * Tidak ada jaringan, tidak ada berkas yang disajikan lewat HTTP. */
try {
  require('./lib/local-admin-reset').applyOnStartup().catch(error => {
    console.error('[local-admin-reset]', error.message);
  });
} catch (error) {
  console.error('[local-admin-reset]', error.message);
}

/* ---------- Kelola Akun: aksi massal + audit per wilayah (item 7) ----------
 *
 * Untuk kecamatan dengan 30+ sekolah, menyetujui atau mengaktifkan satu per satu
 * melelahkan. Tiga rute di bawah menambahkan:
 *   - POST /api/kecamatan/pengajuan/setujui-massal   setujui semua yang menunggu
 *   - POST /api/kecamatan/akun/aktif-massal          aktifkan/nonaktifkan sekaligus
 *   - GET  /api/kecamatan/audit-log                  jejak audit WILAYAH SENDIRI
 *
 * Batas wilayah tetap dipegang sesi, bukan isian pengguna: daftar sasaran selalu
 * berasal dari akunKecamatan.daftarAkun(user.kecamatanId). Tidak ada id yang diterima
 * dari badan permintaan, jadi admin tidak bisa menyentuh sekolah kecamatan lain
 * sekalipun menebak id-nya.
 *
 * Aksi massal TIDAK pernah menggagalkan seluruh permintaan karena satu item: setiap
 * sekolah dicatat hasilnya sendiri ({ ok, code }) supaya admin tahu mana yang perlu
 * ditangani manual. Setiap item juga menulis satu jejak audit, sama seperti aksi tunggal.
 * Rute ini tidak menyentuh jalur unduhan/mapping (zona beku).
 */
const BATAS_MASSAL = 200;

app.post('/api/kecamatan/pengajuan/setujui-massal', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const user = req.currentUser;
    const data = await akunKecamatan.daftarAkun(user.kecamatanId);
    const sasaran = data.baris.filter(b => b.pengajuan && b.pengajuan.id).slice(0, BATAS_MASSAL);
    const hasil = [];
    for (const baris of sasaran) {
      try {
        /* Dicek ulang per item: bisa saja akunnya sudah dibuat di antara pemuatan
         * daftar dan penyetujuan (dua admin bekerja bersamaan). */
        const akunLama = await getSchoolUserBySchoolId(baris.schoolId);
        if (akunLama) { hasil.push({ npsn: baris.npsn, ok: false, code: 'SCHOOL_ACCOUNT_ALREADY_EXISTS' }); continue; }
        const found = await akunKecamatan.cariPengajuanWilayah(user.kecamatanId, baris.pengajuan.id);
        if (!found) { hasil.push({ npsn: baris.npsn, ok: false, code: 'PENGAJUAN_TIDAK_ADA' }); continue; }
        if (String(found.pengajuan.status || '').toUpperCase() !== 'MENUNGGU') {
          hasil.push({ npsn: baris.npsn, ok: false, code: 'PENGAJUAN_SUDAH_DIPUTUS' }); continue;
        }
        const saved = await registerSchoolAccount({
          schoolId: found.sekolah.id,
          username: found.pengajuan.username,
          passwordHash: found.pengajuan.password_hash,
          namaKepala: found.pengajuan.kepala_sekolah,
          nipKepala: found.pengajuan.nip_kepala,
          namaBendahara: found.pengajuan.bendahara,
          nipBendahara: found.pengajuan.nip_bendahara
        });
        await dbRequest('pendaftaran_menunggu', { id: found.pengajuan.id }, {
          method: 'PATCH',
          body: { status: 'DISETUJUI', disetujui: new Date().toISOString(), kode_persetujuan: 'KECAMATAN:' + String(user.username || '') }
        });
        createAuditLog({
          actorUserId: user.id || user.adminId || null,
          action: 'KECAMATAN_SETUJUI_PENDAFTARAN_MASSAL',
          entityType: 'school',
          entityId: found.sekolah.id,
          schoolId: found.sekolah.id,
          metadata: { npsn: found.sekolah.npsn, username: found.pengajuan.username, kecamatan_id: user.kecamatanId, source: 'desktop-offline' }
        }).catch(() => null);
        hasil.push({ npsn: baris.npsn, ok: true, akun: saved.user.username });
      } catch (e) {
        const code = String((e && e.message) || 'GAGAL');
        if (!['USERNAME_ALREADY_USED', 'SCHOOL_ACCOUNT_ALREADY_EXISTS'].includes(code)) {
          console.error('[kecamatan/setujui-massal]', baris.npsn, code);
        }
        hasil.push({ npsn: baris.npsn, ok: false, code });
      }
    }
    return res.json({
      ok: true,
      diperiksa: sasaran.length,
      berhasil: hasil.filter(h => h.ok).length,
      gagal: hasil.filter(h => !h.ok).length,
      sisa: Math.max(0, data.baris.filter(b => b.pengajuan && b.pengajuan.id).length - sasaran.length),
      hasil
    });
  } catch (e) {
    console.error('[kecamatan/setujui-massal]', e);
    res.status(500).json({ error: 'Gagal menyetujui massal: ' + e.message });
  }
});

app.post('/api/kecamatan/akun/aktif-massal', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const user = req.currentUser;
    const aktif = Boolean((req.body || {}).aktif);
    const data = await akunKecamatan.daftarAkun(user.kecamatanId);
    /* Hanya akun yang statusnya BERBEDA — tidak ada gunanya menulis ulang akun yang
     * sudah aktif, dan jejak audit tidak boleh dipenuhi peristiwa kosong. */
    const sasaran = data.baris.filter(b => b.akun && Boolean(b.akun.aktif) !== aktif).slice(0, BATAS_MASSAL);
    const hasil = [];
    for (const baris of sasaran) {
      try {
        const target = await akunKecamatan.cariAkunWilayah(user.kecamatanId, baris.akun.id);
        if (!target) { hasil.push({ npsn: baris.npsn, ok: false, code: 'AKUN_TIDAK_ADA' }); continue; }
        await dbRequest('users', { id: 'eq.' + target.akun.id }, { method: 'PATCH', body: { active: aktif ? 1 : 0 } });
        createAuditLog({
          actorUserId: user.id || user.adminId || null,
          action: aktif ? 'KECAMATAN_AKUN_DIAKTIFKAN_MASSAL' : 'KECAMATAN_AKUN_DINONAKTIFKAN_MASSAL',
          entityType: 'user',
          entityId: target.akun.id,
          schoolId: target.sekolah.id,
          metadata: { npsn: target.sekolah.npsn, username: target.akun.username, kecamatan_id: user.kecamatanId, source: 'desktop-offline' }
        }).catch(() => null);
        hasil.push({ npsn: baris.npsn, ok: true });
      } catch (e) {
        console.error('[kecamatan/aktif-massal]', baris.npsn, e.message);
        hasil.push({ npsn: baris.npsn, ok: false, code: String(e.message || 'GAGAL') });
      }
    }
    return res.json({
      ok: true,
      aktif,
      diperiksa: sasaran.length,
      berhasil: hasil.filter(h => h.ok).length,
      gagal: hasil.filter(h => !h.ok).length,
      hasil
    });
  } catch (e) {
    console.error('[kecamatan/aktif-massal]', e);
    res.status(500).json({ error: 'Gagal mengubah status massal: ' + e.message });
  }
});

app.get('/api/kecamatan/audit-log', requireKelolaAkunKecamatan, async (req, res) => {
  try {
    const user = req.currentUser;
    const batas = Math.min(200, Math.max(1, Number((req.query || {}).batas) || 50));
    /* Wilayah dikenali dari dua tanda: metadata.kecamatan_id (ditulis rute di atas) dan
     * school_id yang berada di daftar sekolah wilayah ini (menangkap jejak lama yang
     * tidak menyimpan kecamatan_id). Keduanya harus diambil dari SESI. */
    const { sekolah } = await akunKecamatan.akunWilayah(user.kecamatanId);
    const sekolahWilayah = new Set((sekolah || []).map(s => String(s.id)));
    const namaSekolahById = new Map((sekolah || []).map(s => [String(s.id), String(s.nama_sekolah || '')]));
    const rows = await dbRequest('audit_log', { order: 'id.desc', limit: String(Math.min(1000, batas * 8)) });
    const daftar = (Array.isArray(rows) ? rows : []).filter(r => {
      const meta = r.metadata && typeof r.metadata === 'object' ? r.metadata : {};
      if (String(meta.kecamatan_id || '') === String(user.kecamatanId)) return true;
      return r.school_id ? sekolahWilayah.has(String(r.school_id)) : false;
    }).slice(0, batas).map(r => {
      const meta = r.metadata && typeof r.metadata === 'object' ? r.metadata : {};
      return {
        id: r.id,
        action: r.action,
        entityType: r.entity_type,
        entityId: r.entity_id,
        schoolId: r.school_id,
        namaSekolah: r.school_id ? (namaSekolahById.get(String(r.school_id)) || null) : null,
        npsn: meta.npsn || null,
        username: meta.username || null,
        waktu: r.created_at || r.waktu || null,
        aktor: r.actor_user_id || null
      };
    });
    return res.json({ ok: true, batas, jumlah: daftar.length, audit: daftar });
  } catch (e) {
    console.error('[kecamatan/audit-log]', e);
    res.status(500).json({ error: 'Gagal memuat jejak audit: ' + e.message });
  }
});

/* ── Pemutar musik (mini player) ────────────────────────────────────────────
 * Dua jenis sumber, satu daftar:
 *   lokal → folder pilihan user (D:\Lagu, flashdisk, drive jaringan). Daftarnya
 *           di lib/musik.js; folder bawaan %APPDATA%\BOSP\musik hanya titik awal.
 *   drive → folder Google Drive pemilik (lib/musik-drive.js, service account).
 *
 *   GET  /api/musik/sumber               → folder mana saja yang bisa dipilih
 *   GET  /api/musik/daftar?sumber=…      → lagu pada sumber itu ('semua' = semua)
 *   GET  /api/musik/berkas/:sumber/:nama → aliran berkas lokal (Range didukung)
 *   POST /api/musik/lokal                → daftarkan folder musik baru
 *   POST /api/musik/lokal/hapus          → lepaskan folder dari daftar
 *   GET  /api/musik/drive/status         → ringkasan pemasangan Drive (tanpa rahasia)
 *   GET  /api/musik/drive/berkas/:id     → aliran berkas Drive (proxy, Range diteruskan)
 *
 * Semuanya berada setelah requireAuth di atas, jadi tetap wajib sesi login.
 * Yang keluar ke halaman hanya id opak + judul. URL Drive, webViewLink, dan
 * webContentLink tidak pernah dikirim; id Drive yang tidak ada di hasil
 * pemindaian terakhir ditolak 404 oleh lib/musik-drive.js.
 * Rute lama /api/musik/daftar (tanpa sumber) dan /api/musik/berkas/:nama tetap
 * dipertahankan supaya pemasangan lama dan uji kontrak tidak patah.
 */
app.get('/api/musik/daftar', async (req, res) => {
  try {
    const sumber = String(req.query.sumber || '').trim() || 'semua';
    const paksa = String(req.query.segarkan || '') === '1';
    const lokal = sumber.startsWith('drive:')
      ? { folder: '', berkas: [], jumlah: 0, terpotong: false, galat: '' }
      : musik.daftarDi(sumber);
    let drive = { terpasang: false, berkas: [], folder: [], galat: '', terpotong: false };
    if (sumber === 'semua' || sumber.startsWith('drive:')) {
      try {
        drive = await musikDrive.daftar({ paksa });
      } catch (e) {
        drive.galat = e.message;
      }
    }
    const idDrive = sumber.startsWith('drive:') ? sumber.slice(6) : '';
    const berkasDrive = (drive.berkas || [])
      .filter((b) => !idDrive || b.folderId === idDrive)
      .map((b) => ({
        nama: b.nama, id: b.id, ukuran: b.ukuran, diubah: b.diubah, judul: b.judul,
        folder: b.folder, sumber: 'drive:' + b.folderId
      }));
    const berkas = (lokal.berkas || []).concat(berkasDrive);
    if (sumber === 'semua') {
      berkas.sort((a, b) => String(a.judul || '').localeCompare(String(b.judul || ''), 'id', { sensitivity: 'base', numeric: true }));
    }
    res.json({
      ok: true,
      sumber,
      folder: lokal.folder,
      berkas,
      jumlah: berkas.length,
      terpotong: Boolean(lokal.terpotong || drive.terpotong),
      lokal: { jumlah: lokal.jumlah || 0, terpotong: Boolean(lokal.terpotong), galat: lokal.galat || '' },
      drive: {
        terpasang: Boolean(drive.terpasang),
        jumlah: berkasDrive.length,
        galat: drive.galat || '',
        folder: (drive.folder || []).map((f) => ({ id: 'drive:' + f.id, nama: f.nama }))
      }
    });
  } catch (e) {
    console.error('[musik/daftar]', e.message);
    res.status(500).json({ error: 'Daftar musik tidak dapat dibaca: ' + e.message, code: 'MUSIK_GAGAL' });
  }
});

/* Folder mana saja yang bisa dipilih: satu entri "Semua", folder lokal
 * terdaftar, lalu folder Drive. Halaman memakai ini untuk menu pilihan. */
app.get('/api/musik/sumber', async (req, res) => {
  try {
    const lokal = musik.daftarFolder().map((f) => ({
      id: f.id, jenis: 'lokal', nama: f.nama, jalur: f.jalur, ada: f.ada, jumlah: f.jumlah, galat: f.galat || ''
    }));
    let drive = { terpasang: false, folder: [], galat: '' };
    try {
      const d = await musikDrive.daftar();
      drive = {
        terpasang: Boolean(d.terpasang),
        galat: d.galat || '',
        folder: (d.folder || []).map((f) => ({
          id: 'drive:' + f.id,
          jenis: 'drive',
          nama: f.nama,
          jumlah: (d.berkas || []).filter((b) => b.folderId === f.id).length
        }))
      };
    } catch (e) {
      drive.galat = e.message;
    }
    const total = lokal.reduce((a, f) => a + (f.jumlah || 0), 0) + drive.folder.reduce((a, f) => a + (f.jumlah || 0), 0);
    res.json({
      ok: true,
      sumber: [{ id: 'semua', jenis: 'semua', nama: 'Semua', jumlah: total }].concat(lokal, drive.folder),
      drive: { terpasang: drive.terpasang, galat: drive.galat },
      folderBawaan: musik.FOLDER_BAWAAN
    });
  } catch (e) {
    console.error('[musik/sumber]', e.message);
    res.status(500).json({ error: 'Daftar folder musik tidak terbaca: ' + e.message, code: 'MUSIK_SUMBER_GAGAL' });
  }
});

app.post('/api/musik/lokal', (req, res) => {
  try {
    const hasil = musik.tambahFolder((req.body || {}).jalur);
    res.json({ ok: true, jalur: hasil.folder, sudahAda: Boolean(hasil.sudahAda), folder: musik.daftarFolder() });
  } catch (e) {
    res.status(400).json({ error: e.message, code: 'MUSIK_FOLDER_GAGAL' });
  }
});

app.post('/api/musik/lokal/hapus', (req, res) => {
  try {
    const hasil = musik.hapusFolder((req.body || {}).id);
    res.json({ ok: true, ...hasil, folder: musik.daftarFolder() });
  } catch (e) {
    res.status(400).json({ error: e.message, code: 'MUSIK_FOLDER_GAGAL' });
  }
});

/* Rute lama: hanya folder pertama. Dipertahankan untuk pemasangan lama. */
app.get('/api/musik/berkas/:nama', (req, res) => {
  const penuh = musik.resolusi(req.params.nama);
  if (!penuh) return res.status(404).json({ error: 'Berkas musik tidak ditemukan.', code: 'MUSIK_TIDAK_ADA' });
  res.sendFile(penuh);
});

/* Rute baru: sumber wajib id folder yang terdaftar (lib/musik.js). Id karangan
 * tidak akan cocok, jadi tidak bisa dipakai membaca folder sembarangan. */
app.get('/api/musik/berkas/:sumber/:nama', (req, res) => {
  const penuh = musik.resolusiDi(req.params.sumber, req.params.nama);
  if (!penuh) return res.status(404).json({ error: 'Berkas musik tidak ditemukan.', code: 'MUSIK_TIDAK_ADA' });
  res.sendFile(penuh);
});

app.get('/api/musik/drive/status', (req, res) => {
  try {
    res.json({ ok: true, ...musikDrive.status() });
  } catch (e) {
    res.status(500).json({ error: 'Status musik Drive tidak terbaca: ' + e.message, code: 'MUSIK_DRIVE_GAGAL' });
  }
});

/* Tombol "Uji Sambungan" di Pengaturan Akun → Kode Aktivasi.
 *
 * Dua mode:
 *   - Worker (kunci Google di server): cukup menanyakan keadaan perangkat ke
 *     Worker. Tidak ada kunci yang perlu ditarik ke laptop.
 *   - Lokal (3.1.0): menarik ulang konfigurasi musik dari server seperti dulu.
 * Mode ditentukan oleh `workerMusik` di config/supabase-publik.json. */
app.post('/api/musik/drive/segarkan', async (req, res) => {
  if (musikDrive.modeWorker()) {
    const uji = await musikDrive.ujiSambungan();
    if (!uji.ok) {
      return res.status(uji.statusPerangkat && uji.statusPerangkat !== 'AKTIF' ? 409 : 502)
        .json({ error: uji.pesan, code: 'MUSIK_UJI_GAGAL', mode: uji.mode });
    }
    return res.json({ ok: true, mode: uji.mode, pesan: uji.pesan, musikDrive: { terpasang: true, folder: 0 } });
  }
  const musik = await pasangMusikDariServer(null);
  if (!musik.terpasang) {
    const belumAktif = /belum diaktifkan/i.test(musik.galat);
    return res.status(belumAktif ? 409 : 502).json({
      error: musik.galat,
      code: belumAktif ? 'BELUM_AKTIF' : 'MUSIK_SEGARKAN_GAGAL'
    });
  }
  res.json({ ok: true, mode: 'lokal', musikDrive: musik });
});

app.post('/api/musik/drive/lepas', (req, res) => {
  try {
    musikDrive.lepas();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Gagal melepas musik Drive: ' + e.message, code: 'MUSIK_LEPAS_GAGAL' });
  }
});

app.get('/api/musik/drive/berkas/:id', async (req, res) => {
  try {
    const hasil = await musikDrive.alirkan(req.params.id, req.headers.range);
    res.status(hasil.status);
    res.setHeader('Content-Type', hasil.tipe);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'no-store');
    if (hasil.panjang) res.setHeader('Content-Length', hasil.panjang);
    if (hasil.rentang) res.setHeader('Content-Range', hasil.rentang);
    hasil.stream.on('error', () => { try { res.destroy(); } catch (_) {} });
    hasil.stream.pipe(res);
  } catch (e) {
    const kode = e.kode === 'DRIVE_TIDAK_ADA' ? 404 : 502;
    res.status(kode).json({ error: e.message, code: e.kode || 'MUSIK_DRIVE_GAGAL' });
  }
});

app.listen(PORT, HOST, () => {
  console.log('Aplikasi BOSP PDF Mapper berjalan di http://' + HOST + ':' + PORT);
  console.log('  data   : ' + appPaths.DATA_DIR);
  console.log('  template: ' + appPaths.TEMPLATE_DIR);
  console.log('  backup : ' + appPaths.BACKUP_DIR);
  /* Cadangan harian: dijalankan sekali saat start, lalu dicek tiap 6 jam.
   * Kegagalan cadangan tidak boleh menghentikan aplikasi.
   *
   * DITUNDA 6 detik: runBackup memakai VACUUM INTO yang berjalan SINKRON di
   * thread yang sama dengan server. Kalau dipanggil langsung di sini, event loop
   * terblokir sehingga /healthz tidak dijawab, jendela tidak pernah dibuat, dan
   * aplikasi terasa "hang" saat dibuka — paling terasa pada buka pertama hari itu
   * karena hanya saat itulah salinan basis data benar-benar dibuat. */
  setTimeout(() => {
    try {
      require('./lib/local-backup').startScheduler();
    } catch (error) {
      console.error('[local-backup] gagal memulai cadangan otomatis: ' + error.message);
    }
  }, 6000);

  /* Panaskan pembaca PDF (usulan no. 6): pdfjs menyiapkan worker/font/CMap pada
   * pembacaan PERTAMA (±1,1 detik, terukur). Tanpa pemanasan, biaya itu dibayar
   * pengguna saat menekan "Unggah PDF" untuk pertama kali. Ditunda 2 detik supaya
   * tidak berebut dengan pembuatan jendela; gagal pun tidak menggagalkan start. */
  require('./lib/parser-panas').hangatkan().catch(() => null);
});
