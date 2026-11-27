'use strict';

/*
 * local-admin-reset.js — jalur darurat reset akun untuk versi DESKTOP/LURING.
 *
 * Kenapa ada: versi desktop tidak punya reset password lewat email (tidak ada
 * Supabase, tidak ada pengiriman email). Kalau admin terkunci, harus ada jalur
 * lokal yang bisa dipakai tanpa internet.
 *
 * Cara pakai (lihat DESKTOP-OFFLINE.md):
 *   1. Buat berkas  data/reset-password.txt  di folder aplikasi desktop.
 *   2. Isi satu akun per baris:  username|password|ROLE
 *      - password boleh dikosongkan → dibuat acak dan dicetak di konsol server.
 *      - ROLE hanya dipakai bila akunnya BELUM ada (default SUPER_ADMIN).
 *   3. Jalankan aplikasi (start.bat). Berkas dibaca SEKALI saat startup,
 *      lalu diganti nama menjadi reset-password.applied-<waktu>.txt.
 *
 * Batasan keamanan:
 *   - Berkas hanya dibaca dari diska lokal, tidak pernah dikirim ke jaringan dan
 *     tidak pernah disajikan lewat HTTP (folder data/ bukan folder statis).
 *   - Password disimpan sebagai hash scrypt, sama seperti jalur login aplikasi.
 *   - Berkas tidak dihapus otomatis supaya jejaknya bisa diperiksa; berkas hanya
 *     diganti nama agar tidak diproses dua kali.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);
const db = require('./db-local');

const ROLE_VALID = new Set(['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN', 'SEKOLAH']);
const DATA_DIR = path.dirname(db.DB_PATH);
const DEFAULT_FILE = path.join(DATA_DIR, 'reset-password.txt');

function resetFilePath() {
  const override = String(process.env.BOSP_RESET_FILE || '').trim();
  return override ? path.resolve(override) : DEFAULT_FILE;
}

function text(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}

async function hashPassword(value) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(value).trim(), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
}

function randomPassword() {
  // Tanpa karakter ambigu (0/O, 1/l/I) supaya mudah diketik ulang.
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(14);
  let out = '';
  for (const byte of bytes) out += alphabet[byte % alphabet.length];
  return out;
}

function parseLines(raw) {
  const entries = [];
  for (const line of String(raw).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    // Pemisah boleh '|' atau '=' agar tidak salah ketik.
    const parts = trimmed.includes('|') ? trimmed.split('|') : trimmed.split('=');
    const username = text(parts[0]);
    if (!username) continue;
    entries.push({
      username,
      password: text(parts[1]),
      role: text(parts[2]).toUpperCase()
    });
  }
  return entries;
}

async function applyEntry(entry, results) {
  const role = entry.role || 'SUPER_ADMIN';
  if (entry.role && !ROLE_VALID.has(role)) {
    results.push({ username: entry.username, status: 'DITOLAK', reason: 'ROLE_TIDAK_DIKENAL:' + role });
    return;
  }
  const existing = await db.request('users', { username: `eq.${entry.username}`, limit: '1' });
  const password = entry.password || randomPassword();
  const passwordHash = await hashPassword(password);
  if (existing && existing.length) {
    const user = existing[0];
    await db.request('users', { id: `eq.${user.id}` }, {
      method: 'PATCH',
      body: { password_hash: passwordHash, active: 1 }
    });
    results.push({
      username: entry.username,
      status: 'PASSWORD_DIATUR_ULANG',
      role: user.role,
      password: entry.password ? null : password
    });
    return;
  }
  const id = 'user-' + crypto.createHash('sha256').update('local-admin:' + entry.username).digest('hex').slice(0, 24);
  const body = {
    id,
    username: entry.username,
    password_hash: passwordHash,
    role,
    active: 1,
    must_change_password: entry.password ? 0 : 1
  };
  if (role === 'SEKOLAH') {
    results.push({ username: entry.username, status: 'DITOLAK', reason: 'AKUN_SEKOLAH_BARU_HARUS_LEWAT_VERIFIKASI_SEKOLAH' });
    return;
  }
  await db.request('users', {}, { method: 'POST', body });
  results.push({
    username: entry.username,
    status: 'AKUN_DIBUAT',
    role,
    password: entry.password ? null : password
  });
}

async function applyOnStartup(options = {}) {
  const file = options.file || resetFilePath();
  if (!fs.existsSync(file)) return { applied: false, file, results: [] };
  const raw = fs.readFileSync(file, 'utf8');
  const entries = parseLines(raw);
  if (!entries.length) {
    console.warn('[local-admin-reset] Berkas ada tetapi tidak berisi baris akun yang sah: ' + file);
    return { applied: false, file, results: [] };
  }
  const results = [];
  for (const entry of entries) {
    try {
      await applyEntry(entry, results);
    } catch (error) {
      results.push({ username: entry.username, status: 'GAGAL', reason: error.message });
    }
  }
  for (const item of results) {
    try {
      await db.createAuditLog({
        action: 'DESKTOP_PASSWORD_RESET_FILE',
        entityType: 'user',
        entityId: item.username,
        metadata: { status: item.status, reason: item.reason || null, source: 'reset-password.txt' }
      });
    } catch (_) { /* audit tidak boleh menggagalkan reset */ }
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const applied = file.replace(/\.txt$/i, '') + '.applied-' + stamp + '.txt';
  try {
    fs.renameSync(file, applied);
  } catch (error) {
    console.warn('[local-admin-reset] Berkas gagal diganti nama: ' + error.message);
  }
  console.log('====================================================');
  console.log('[local-admin-reset] Berkas reset diproses: ' + file);
  for (const item of results) {
    if (item.status === 'GAGAL' || item.status === 'DITOLAK') {
      console.log('  - ' + item.username + ' :: ' + item.status + ' (' + (item.reason || '-') + ')');
    } else if (item.password) {
      console.log('  - ' + item.username + ' :: ' + item.status + ' (' + item.role + ') password sementara: ' + item.password);
    } else {
      console.log('  - ' + item.username + ' :: ' + item.status + ' (' + item.role + ') password sesuai berkas');
    }
  }
  console.log('  Berkas lama diganti nama menjadi: ' + path.basename(applied));
  console.log('  HAPUS berkas .applied-*.txt setelah password dicatat.');
  console.log('====================================================');
  return { applied: true, file, appliedFile: applied, results };
}

module.exports = { applyOnStartup, parseLines, resetFilePath, hashPassword, randomPassword, DATA_DIR };
