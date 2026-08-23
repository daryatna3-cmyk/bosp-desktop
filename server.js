/**
 * server.js — Aplikasi web render/mapping PDF Kertas Kerja BOSP (BKU & BHP)
 * Berjalan di: http://localhost:3000
 */
'use strict';

require('dotenv').config();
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
const { exportExcel, exportPdf } = require('./lib/exporter');

const { viewSheet, applyEdits, fullExport, exportArkas, sheets: listSheets } = require('./lib/xlsx-ops');
const { compute: computeEngine } = require('./lib/engine');
const {
  configured: supabaseConfigured,
  host: supabaseHost,
  getPilotSummary,
  getSchoolByNpsn,
  getSchoolById,
  getSchoolUserBySchoolId,
  listSchoolsInScope,
  getRegionalSummary,
  getUserByUsername,
  getUserByGoogleEmail,
  getRegionNames,
  createGoogleSchoolUser,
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
  updateSupabaseUserIdentity
} = require('./lib/supabase');
const TEMPLATE_SRC = path.join(__dirname, 'template', 'Template Kertas Kerja BOSP.xlsx');
// File kerja admin (DAFTAR SEKOLAH & KODE REKENING). Override BOSP_CURRENT_XLSX
// dipakai untuk pengujian agar tidak menyentuh file kerja asli.
const CURRENT_XLSX = process.env.BOSP_CURRENT_XLSX ? path.resolve(process.env.BOSP_CURRENT_XLSX) : path.join(__dirname, 'template', 'current.xlsx');

// Sheet yang dihitung ulang dari BKU (sumber data) via engine — meniru formula template
const DEPENDENT_SHEETS = new Set(['PAJAK', 'RO', 'REKAP TRIWULAN', 'REKAP BELANJA', 'BA REKON', 'LAM BA REKON', 'SPTJM']);
const REGIONAL_RECAP_SHEETS = new Set(['REKAP TRIWULAN', 'REKAP BELANJA']);
const EMPTY_DEPENDENT_SHEETS = new Set(['RO', 'PAJAK', 'BA REKON', 'LAM BA REKON', 'SPTJM']);
const sessions = new Map();
const SESSION_COOKIE = 'bosp_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
// Payload kerja per sekolah — menggantikan lastPayload/engineCache global lama yang
// bisa saling menimpa antar-user. Key = NPSN sekolah (identitas wajib payload).
const PAYLOAD_TTL_MS = 24 * 60 * 60 * 1000;
const payloadStore = new Map(); // npsn → { payload, engineCache, updatedAt }
function payloadKeyFor(npsn) {
  return cleanAuthValue(npsn);
}
function getPayloadEntry(npsn) {
  const key = payloadKeyFor(npsn);
  if (!key) return null;
  const entry = payloadStore.get(key);
  if (!entry) return null;
  if (entry.updatedAt + PAYLOAD_TTL_MS < Date.now()) { payloadStore.delete(key); return null; }
  return entry;
}
function setPayloadEntry(npsn, payload, { published = false } = {}) {
  const key = payloadKeyFor(npsn);
  if (!key) return;
  payloadStore.set(key, { payload, engineCache: null, published: Boolean(published), updatedAt: Date.now() });
  sweepPayloadStore();
}
function sweepPayloadStore() {
  const now = Date.now();
  for (const [k, v] of payloadStore) if (v.updatedAt + PAYLOAD_TTL_MS < now) payloadStore.delete(k);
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

const app = express();
const PORT = process.env.PORT || 3000;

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
  return { token, adminId: p.adminId };
}
function getPendingSchoolGoogle(req) {
  const token = readCookies(req)[SCHOOL_GOOGLE_COOKIE];
  const p = pendingSchoolGoogle.get(token);
  if (!p || p.createdAt + PENDING_TTL_MS < Date.now()) { if (p) pendingSchoolGoogle.delete(token); return null; }
  return { token, legacyRow: p.legacyRow, userId: p.userId };
}
function clearPendingCookie(res) {
  res.setHeader('Set-Cookie', `${PENDING_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

app.use(express.static(path.join(__dirname, 'public')));
// Asset autentikasi lokal dari sample/ref, tidak bergantung CDN eksternal.
app.use('/ref-assets', express.static(path.join(__dirname, 'sample', 'ref')));
app.use(express.json({ limit: '25mb' }));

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
function getSession(req) {
  const token = readCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) { if (session) sessions.delete(token); return null; }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return session;
}
function setSession(res, user) {
  const token = require('crypto').randomBytes(32).toString('hex');
  sessions.set(token, { user, expiresAt: Date.now() + SESSION_TTL_MS });
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`);
}
function clearSession(req, res) {
  const token = readCookies(req)[SESSION_COOKIE];
  if (token) sessions.delete(token);
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}
async function getSchoolRows() {
  const data = await viewSheet('DAFTAR SEKOLAH', 1500, null, viewFile('DAFTAR SEKOLAH'));
  return data.rows || [];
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
  const rows = await getSchoolRows();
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
    return cleanAuthValue(cells.P) === wanted; // kolom P = AKUN SEKOLAH (bisa berupa email)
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
app.get('/api/auth/me', (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ authenticated: false });
  res.json({ authenticated: true, user: session.user });
});
app.post('/api/admin/change-password', async (req, res) => {
  try {
    const admin = getAdminSession(req);
    if (!admin || !admin.adminId) return res.status(403).json({ error: 'Akses admin diperlukan.' });
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 8) return res.status(400).json({ error: 'Password baru minimal 8 karakter.' });
    const account = await getUserByUsername(admin.username);
    if (!account || !await verifyPassword(currentPassword, account.password_hash)) return res.status(401).json({ error: 'Password saat ini tidak cocok.' });
    await updateAdminCredentials(admin.adminId, { passwordHash: await hashPassword(newPassword), mustChangePassword: false });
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
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'Username dan Password wajib diisi.' });
    const user = await findUserByCredentials(username, password);
    if (!user) return res.status(401).json({ error: 'Username atau Password tidak cocok.' });
    setSession(res, user);
    res.json({ authenticated: true, user });
  } catch (e) {
    console.error('[auth/login]', e);
    res.status(500).json({ error: 'Login gagal: ' + e.message });
  }
});
app.post('/api/auth/verify-school', async (req, res) => {
  try {
    const { npsn, namaSekolah, mode } = req.body || {};
    if (!npsn) return res.status(400).json({ error: 'NPSN wajib diisi.' });
    // Cari berdasarkan NPSN saja; nama sekolah opsional (jika dikirim, dicocokkan juga)
    const found = namaSekolah ? await findSchoolByIdentity(npsn, namaSekolah) : await findSchoolByNpsn(npsn);
    if (!found) return res.status(404).json({ error: 'NPSN Tidak Terdaftar Mohon Periksa Kembali', code: 'NPSN_NOT_REGISTERED' });
    if (mode === 'email-reset') {
      let hasAccount = found.registered;
      let resetSchool = {
        npsn: found.cells.B || '',
        namaSekolah: found.cells.C || ''
      };
      if (supabaseConfigured()) {
        const school = await getSchoolByNpsn(npsn);
        if (school) {
          const target = await getSchoolUserBySchoolId(school.id);
          if (target) {
            hasAccount = true;
            resetSchool = { npsn: school.npsn, namaSekolah: school.nama_sekolah };
          }
        }
      }
      if (!hasAccount) return res.status(404).json({ error: 'Data sekolah tidak ditemukan.', code: 'SCHOOL_ACCOUNT_NOT_FOUND' });
      return res.json({ verified: true, registered: true, school: resetSchool, resetMode: true });
    }
    if (!found.registered && supabaseConfigured()) {
      const supabaseSchool = await getSchoolByNpsn(npsn);
      if (supabaseSchool) {
        const supabaseAccount = await getSchoolUserBySchoolId(supabaseSchool.id);
        if (supabaseAccount) {
          return res.json({ verified: true, registered: true, school: null, code: 'SCHOOL_ACCOUNT_REGISTERED' });
        }
        if (!isPurwadadi(found.cells.F) && !getPendingGoogle(req)) {
          return res.status(403).json({ error: 'Sekolah di luar Kecamatan Purwadadi wajib menggunakan Login dengan Google.', code: 'GOOGLE_REGISTRATION_REQUIRED' });
        }
      }
    }
    const c = found.cells;
    res.json({
      verified: true,
      registered: found.registered,
      school: {
        no: c.A || '', npsn: c.B || '', namaSekolah: c.C || '', status: c.D || '',
        alamat: c.E || '', kecamatan: c.F || '', kepalaSekolah: c.L || '',
        nipKepala: c.M || '', bendahara: c.N || '', nipBendahara: c.O || '', row: found.row.r
      }
    });
  } catch (e) {
    console.error('[auth/verify-school]', e);
    res.status(500).json({ error: 'Verifikasi gagal: ' + e.message });
  }
});
app.post('/api/auth/email-reset-request', async (req, res) => {
  try {
    const { npsn, namaSekolah, newEmail, kepalaSekolah, nipKepala, bendahara, nipBendahara } = req.body || {};
    if (!npsn || !namaSekolah || !newEmail || !/^\S+@\S+\.\S+$/.test(String(newEmail).trim())) {
      return res.status(400).json({ error: 'NPSN, nama sekolah, dan email baru yang valid wajib diisi.' });
    }
    const found = await findSchoolByIdentity(npsn, namaSekolah);
    if (!found) return res.status(404).json({ error: 'Data sekolah tidak cocok.', code: 'SCHOOL_IDENTITY_MISMATCH' });
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Layanan pengajuan reset belum tersedia.' });
    const school = await getSchoolByNpsn(npsn);
    if (!school) return res.status(409).json({ error: 'Master sekolah belum tersedia di Supabase.' });
    const target = await getSchoolUserBySchoolId(school.id);
    if (!found.registered && !target) return res.status(409).json({ error: 'Sekolah ini belum memiliki akun yang perlu dipulihkan.', code: 'SCHOOL_ACCOUNT_NOT_FOUND' });
    const existingEmail = await findUserByEmail(newEmail);
    if (existingEmail) return res.status(409).json({ error: 'Email baru sudah digunakan akun lain.', code: 'EMAIL_ALREADY_USED' });
    const pending = await getPendingEmailResetBySchool(school.id);
    if (pending) return res.status(409).json({ error: 'Pengajuan reset email sekolah ini sedang ditinjau.', code: 'RESET_ALREADY_PENDING' });
    const request = await createEmailResetRequest({
      school,
      targetUserId: target && target.id,
      legacySheetRow: found.row.r,
      newEmail,
      kepalaSekolah,
      nipKepala,
      bendahara,
      nipBendahara
    });
    res.status(201).json({ submitted: true, status: 'PENDING', requestId: request && request.id, message: 'Pengajuan terkirim dan menunggu verifikasi Admin Kecamatan/Kabupaten.' });
  } catch (e) {
    console.error('[auth/email-reset-request]', e);
    res.status(500).json({ error: 'Pengajuan reset email gagal.' });
  }
});
app.post('/api/auth/register', async (req, res) => {
  try {
    const { npsn, namaSekolah, username, password, kepalaSekolah, nipKepala, bendahara, nipBendahara } = req.body || {};
    if (!npsn || !namaSekolah || !username || !password) return res.status(400).json({ error: 'NPSN, Nama Sekolah, Username, dan Password wajib diisi.' });
    if (String(password).trim().length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter.' });
    const found = await findSchoolByIdentity(npsn, namaSekolah);
    if (!found) return res.status(404).json({ error: 'Data sekolah belum terverifikasi.' });
    if (found.registered) return res.status(409).json({ error: 'Akun sekolah ini sudah terdaftar. Silakan login.' });
    if (!isPurwadadi(found.cells.F)) {
      return res.status(403).json({ error: 'Sekolah di luar Kecamatan Purwadadi wajib mendaftar melalui Login dengan Google.', code: 'GOOGLE_REGISTRATION_REQUIRED' });
    }
    const rows = await getSchoolRows();
    const duplicate = rows.some(r => cleanAuthValue(cellsObject(r).P) === cleanAuthValue(username));
    if (duplicate) return res.status(409).json({ error: 'Username/email sudah dipakai sekolah lain.' });
    // Tulis akun + data kepala/bendahara (jika diubah saat verifikasi)
    const cells = {
      ['P' + found.row.r]: String(username).trim(),
      ['Q' + found.row.r]: await hashPassword(String(password).trim()),
      ['R' + found.row.r]: 'USER'
    };
    if (kepalaSekolah != null) cells['L' + found.row.r] = String(kepalaSekolah).trim();
    if (nipKepala != null) cells['M' + found.row.r] = String(nipKepala).trim();
    if (bendahara != null) cells['N' + found.row.r] = String(bendahara).trim();
    if (nipBendahara != null) cells['O' + found.row.r] = String(nipBendahara).trim();
    await applyEdits('DAFTAR SEKOLAH', cells, [], CURRENT_XLSX, CURRENT_XLSX);
    const user = { ...found.user, username: String(username).trim(), role: 'USER' };
    setSession(res, user);
    res.json({ registered: true, authenticated: true, user });
  } catch (e) {
    console.error('[auth/register]', e);
    res.status(500).json({ error: 'Pendaftaran gagal: ' + e.message });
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
function requireSchoolUpload(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: 'Sesi login tidak ditemukan.', code: 'AUTH_REQUIRED' });
  if (!isSchoolRole(user)) return res.status(403).json({ error: 'Upload PDF hanya tersedia untuk akun sekolah.', code: 'ROLE_FORBIDDEN' });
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
app.get('/api/admin/region/summary', requireRegionalRead, async (req, res) => {
  try {
    if (!supabaseConfigured()) return res.status(503).json({ error: 'Supabase belum dikonfigurasi.', code: 'SUPABASE_NOT_CONFIGURED' });
    const scope = regionScopeFor(req.currentUser);
    const summary = await getRegionalSummary(scope);
    res.json(summary);
  } catch (e) {
    console.error('[admin/region/summary]', e.message);
    res.status(502).json({ error: 'Rekap wilayah tidak dapat dimuat.' });
  }
});
app.post('/api/auth/logout', (req, res) => { clearSession(req, res); res.json({ ok: true }); });
app.get('/api/auth/google-status', (req, res) => {
  const session = getSession(req);
  res.json({ configured: googleConfigured, authenticated: Boolean(session), user: session ? session.user : null });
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
  const PUBLIC_AUTH = ['/auth/me', '/auth/login', '/auth/logout', '/auth/google-status', '/auth/google-pending', '/auth/google-register', '/auth/google-cancel'];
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
      pendingAdminGoogle.set(token, { adminId: admin.adminId, createdAt: Date.now() });
      res.setHeader('Set-Cookie', `${ADMIN_GOOGLE_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(PENDING_TTL_MS / 1000)}`);
    } else {
      const session = getSession(req);
      const schoolUser = session && session.user;
      if (schoolUser && ['USER', 'SEKOLAH'].includes(schoolUser.role)) {
        const token = require('crypto').randomBytes(24).toString('hex');
        pendingSchoolGoogle.set(token, { legacyRow: schoolUser.row || null, userId: schoolUser.id || null, createdAt: Date.now() });
        res.setHeader('Set-Cookie', `${SCHOOL_GOOGLE_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(PENDING_TTL_MS / 1000)}`);
      }
    }
    next();
  }, passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

  // Callback setelah user memilih & menyetujui akun Google
  app.get('/auth/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/?login=google-fail' }),
    async (req, res) => {
      const { email, existingUser } = req.user;
      const adminPending = getPendingAdminGoogle(req);
      if (adminPending) {
        const conflict = await getUserByUsername(email) || await getUserByGoogleEmail(email);
        if (conflict && conflict.id !== adminPending.adminId) return res.redirect('/?admin-google=conflict');
        const updatedAdmin = await updateAdminCredentials(adminPending.adminId, { username: email, googleEmail: email });
        if (!updatedAdmin || updatedAdmin.id !== adminPending.adminId) {
          console.error('[auth/google/callback] Akun admin tidak berhasil diperbarui:', adminPending.adminId);
          return res.redirect('/?admin-google=update-failed');
        }
        const activeSession = getSession(req);
        if (activeSession && activeSession.user && activeSession.user.adminId === adminPending.adminId) {
          activeSession.user.username = email;
          activeSession.user.googleEmail = email;
        }
        pendingAdminGoogle.delete(adminPending.token);
        res.setHeader('Set-Cookie', `${ADMIN_GOOGLE_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
        return res.redirect('/?admin-google=linked');
      }
      const schoolPending = getPendingSchoolGoogle(req);
      if (schoolPending) {
        const conflict = await findUserByEmail(email);
        if (conflict && (conflict.username || '').toLowerCase() !== (getSession(req)?.user?.username || '').toLowerCase()) {
          return res.redirect('/?school-google=conflict');
        }
        const session = getSession(req);
        const schoolUser = session && session.user;
        if (!schoolUser || !['USER', 'SEKOLAH'].includes(schoolUser.role)) return res.redirect('/?school-google=invalid');
        if (schoolUser.row) {
          await applyEdits('DAFTAR SEKOLAH', { ['P' + schoolUser.row]: email }, [], CURRENT_XLSX, CURRENT_XLSX);
        } else if (schoolPending.userId) {
          const updatedSchool = await updateSupabaseUserIdentity(schoolPending.userId, { username: email, googleEmail: email });
          if (!updatedSchool || updatedSchool.id !== schoolPending.userId) return res.redirect('/?school-google=update-failed');
        } else {
          return res.redirect('/?school-google=update-failed');
        }
        schoolUser.username = email;
        schoolUser.googleEmail = email;
        schoolUser.provider = 'google';
        pendingSchoolGoogle.delete(schoolPending.token);
        res.setHeader('Set-Cookie', `${SCHOOL_GOOGLE_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
        return res.redirect('/?school-google=linked');
      }
      if (existingUser) {
        // Email sudah menjadi akun sekolah → langsung masuk
        setSession(res, { ...existingUser, provider: 'google', googleEmail: email });
        return res.redirect('/?login=google-ok');
      }
      // Email baru → simpan sesi pendaftaran, arahkan ke verifikasi sekolah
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

/* Upload PDF → mapping otomatis ke kolom BKU & BHP */
app.post('/api/upload', requireSchoolUpload, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File PDF tidak ditemukan pada request.' });
    }
    const name = req.file.originalname || 'file.pdf';
    if (!name.toLowerCase().endsWith('.pdf') && !/^application\/pdf/.test(req.file.mimetype)) {
      return res.status(400).json({ error: 'File harus berformat PDF.' });
    }
    const result = await parsePdf(req.file.buffer);
    const user = validatePdfSchool(req, result.meta || {});
    result.filename = name;
    setPayloadEntry(user.npsn, { meta: result.meta || {}, bku: result.bku || [], bhp: result.bhp || [] }, { published: false });
    res.json(result);
  } catch (e) {
    console.error('[upload]', e);
    res.status(e.status || 500).json({ error: e.message, code: e.code || 'UPLOAD_FAILED' });
  }
});

/* Upload PDF ARKAS — parser terpisah dari BKU/BHP */
app.post('/api/upload-arkas', requireSchoolUpload, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'File PDF ARKAS tidak ditemukan.' });
    const name = req.file.originalname || 'file.pdf';
    if (!name.toLowerCase().endsWith('.pdf') && !/^application\/pdf/.test(req.file.mimetype)) {
      return res.status(400).json({ error: 'File ARKAS harus berformat PDF.' });
    }
    const result = await parseArkasPdf(req.file.buffer);
    validatePdfSchool(req, result.meta || {});
    result.filename = name;
    res.json(result);
  } catch (e) {
    console.error('[upload-arkas]', e);
    res.status(e.status || 500).json({ error: e.message, code: e.code || 'UPLOAD_ARKAS_FAILED' });
  }
});

/* Sinkronkan BKU yang sudah dinormalisasi frontend ke engine sheet turunan. */
app.post('/api/sync-payload', requireSchoolPayloadSelf, (req, res) => {
  try {
    const body = req.body || {};
    const npsn = req.currentUser.npsn || (body.meta && body.meta.npsn) || body.npsn || null;
    if (!npsn) return res.status(403).json({ error: 'NPSN scope wajib pada payload sekolah.', code: 'SCHOOL_SCOPE_REQUIRED' });
    setPayloadEntry(npsn, { meta: body.meta || {}, bku: body.bku || [], bhp: body.bhp || [] }, { published: true });
    res.json({ ok: true });
  } catch (e) {
    console.error('[sync-payload]', e);
    res.status(500).json({ error: e.message });
  }
});

/* Ekspor Excel dengan format menyerupai template */
app.post('/api/export-excel', requireSchoolPayloadSelf, async (req, res) => {
  try {
    const buf = await exportExcel(req.body || {});
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="BKU_BHP_BOSP.xlsx"');
    res.send(Buffer.from(buf));
  } catch (e) {
    console.error('[export-excel]', e);
    res.status(500).json({ error: 'Gagal ekspor Excel: ' + e.message });
  }
});

/* Ekspor Excel RKAS standalone — terpisah dari Template Kertas Kerja BOSP */
app.post('/api/export-arkas', requireSchoolPayloadSelf, async (req, res) => {
  try {
    const tmpOut = path.join(os.tmpdir(), 'rkas-' + Date.now() + '.xlsx');
    const result = await exportArkas(req.body || {}, tmpOut, path.join(__dirname, 'template', 'template RKAS.xlsx'));
    const buf = fs.readFileSync(tmpOut);
    fs.unlinkSync(tmpOut);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="RKAS_Hasil_Mapping.xlsx"');
    res.setHeader('X-RKAS-Rows', String(result.rows));
    res.send(buf);
  } catch (e) {
    console.error('[export-arkas]', e);
    res.status(500).json({ error: 'Gagal ekspor Excel RKAS: ' + e.message });
  }
});

/* Ekspor PDF hasil render */
app.post('/api/export-pdf', requireSchoolPayloadSelf, async (req, res) => {
  try {
    const buf = await exportPdf(req.body || {});
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="BKU_BHP_BOSP.pdf"');
    res.send(buf);
  } catch (e) {
    console.error('[export-pdf]', e);
    res.status(500).json({ error: 'Gagal ekspor PDF: ' + e.message });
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
    // Akun sekolah selalu dipaksa ke NPSN sesi; state frontend/query tidak boleh menentukan sekolah lain.
    const npsn = schoolViewer ? String(req.currentUser.npsn || '').trim() : requestedNpsn;
    // Akun sekolah tidak boleh memakai pencarian bebas yang dapat melewati scope NPSN.
    const q = schoolViewer ? null : (req.query.q || null);
    let allowedNpsns = null;
    let allowedKecamatans = null;
    if (req.currentUser && isAdminRole(req.currentUser) && REGIONAL_RECAP_SHEETS.has(String(name).toUpperCase())) {
      if (req.currentUser.role === 'ADMIN_KECAMATAN') {
        // Rekap Admin Kecamatan difilter berdasarkan kecamatan, bukan NPSN.
        allowedKecamatans = req.currentUser.kecamatan ? [req.currentUser.kecamatan] : null;
      } else {
        const scope = req.currentUser.role === 'ADMIN_KABUPATEN'
          ? { kabupatenId: req.currentUser.kabupatenId, regionalRole: req.currentUser.role }
          : {};
        const schools = await listSchoolsInScope(scope);
        allowedNpsns = schools.filter(s => {
          const entry = getPayloadEntry(s.npsn);
          return entry && entry.published;
        }).map(s => s.npsn);
      }
    }
    const headerRows = name === 'RO' || name === 'PAJAK' ? 2
      : name === 'REKAP BELANJA' && schoolViewer ? 6
        : (EMPTY_DEPENDENT_SHEETS.has(name) ? 3 : 7);
    // Dokumen satu-sekolah mempertahankan seluruh baris struktur template; nilai lama
    // dinetralkan khusus untuk akun sekolah sebelum payload sekolahnya tersinkron.
    const viewNpsn = schoolViewer && !REGIONAL_RECAP_SHEETS.has(String(name).toUpperCase()) ? null : npsn;
    let out = await viewSheet(name, Math.min(max, 5000), viewNpsn, viewFile(name), q, allowedNpsns, headerRows, allowedKecamatans, schoolViewer);
    const activeEntry = npsn ? getPayloadEntry(npsn) : null;
    if (schoolViewer) {
      // Sel dinamis selalu dimulai dari identitas sekolah login dan nominal 0;
      // payload sekolah sendiri, bila sudah published, diterapkan sesudah reset ini.
      resetSchoolViewerSheet(out, name, req.currentUser);
    }
    // Sheet dependen: ganti nilai cache template lama dengan hasil hitung dari BKU
    // aktif sekolah yang bersangkutan (payload di-key per NPSN, bukan global).
    if (DEPENDENT_SHEETS.has(name) && npsn) {
      const entry = activeEntry;
      if (entry && entry.published) {
        if (!entry.engineCache) {
          const ds = await viewSheet('DAFTAR SEKOLAH', 3000, null, viewFile('DAFTAR SEKOLAH'));
          entry.engineCache = await computeEngine(entry.payload, ds.rows || []);
        }
        applyOverrides(out, entry.engineCache.overrides[name]);
        if (schoolViewer && name === 'REKAP BELANJA') applySchoolBelanjaCorrections(out, entry.engineCache.info);
      }
    }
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
    if (name === 'REKAP TRIWULAN') {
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

/* Unduh Template Kertas Kerja BOSP lengkap (semua sheet + formula) */
app.post('/api/export-full', requireSchoolPayloadSelf, async (req, res) => {
  try {
    const body = req.body || {};
    const payload = { meta: body.meta || {}, bku: body.bku || [], bhp: body.bhp || [] };
    if (body.periode) payload.periode = body.periode;
    const tmpOut = path.join(os.tmpdir(), 'bosp-full-' + Date.now() + '.xlsx');
    await fullExport(payload, tmpOut, CURRENT_XLSX);
    const buf = fs.readFileSync(tmpOut);
    fs.unlinkSync(tmpOut);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="Template Kertas Kerja BOSP Lengkap.xlsx"');
    res.send(buf);
  } catch (e) {
    console.error('[export-full]', e.message);
    res.status(500).json({ error: 'Gagal ekspor template lengkap: ' + e.message });
  }
});

app.listen(PORT, () => {
  console.log('Aplikasi BOSP PDF Mapper berjalan di http://localhost:' + PORT);
});
