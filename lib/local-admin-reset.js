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
    /* Kolom ketiga (opsional): email/username BARU untuk akun sekolah yang lupa
     * email lamanya. Hanya dipakai kalau kuncinya akun yang sudah ada. */
    entries.push({
      username,
      password: text(parts[1]),
      role: text(parts[2]).toUpperCase(),
      usernameBaru: text(parts[3])
    });
  }
  return entries;
}

/* Kunci baris boleh berupa username langsung, atau `npsn:20232585` untuk akun
 * sekolah yang email loginnya sudah dilupakan. Dengan NPSN, admin tidak perlu
 * tahu username lama sama sekali. */
function npsnDariKunci(kunci) {
  const cocok = String(kunci || '').match(/^npsn\s*[:=]?\s*(\d{6,})$/i);
  return cocok ? cocok[1] : '';
}


async function applyEntry(entry, results) {
  const role = entry.role || 'SUPER_ADMIN';
  if (entry.role && !ROLE_VALID.has(role)) {
    results.push({ username: entry.username, status: 'DITOLAK', reason: 'ROLE_TIDAK_DIKENAL:' + role });
    return;
  }
  /* Kunci `npsn:20232585` dipakai kalau email login sekolah sudah dilupakan:
   * admin tidak perlu tahu username lama untuk memberi sandi/email baru. */
  const npsn = npsnDariKunci(entry.username);
  let existing;
  if (npsn) {
    const school = await db.getSchoolByNpsn(npsn);
    if (!school) {
      results.push({ username: entry.username, status: 'DITOLAK', reason: 'NPSN_TIDAK_DITEMUKAN' });
      return;
    }
    const akunSekolah = await db.getSchoolUserBySchoolId(school.id);
    if (!akunSekolah) {
      results.push({ username: 'npsn:' + npsn, status: 'DITOLAK', reason: 'AKUN_SEKOLAH_BELUM_ADA' });
      return;
    }
    existing = [akunSekolah];
  } else {
    existing = await db.request('users', { username: `eq.${entry.username}`, limit: '1' });
  }
  const password = entry.password || randomPassword();
  const passwordHash = await hashPassword(password);
  if (existing && existing.length) {
    const user = existing[0];
    const patch = { password_hash: passwordHash, active: 1, must_change_password: 1 };
    let usernameLama = null;
    if (entry.usernameBaru) {
      const baru = text(entry.usernameBaru).toLowerCase();
      const dipakai = await db.request('users', { username: `eq.${baru}`, limit: '1' });
      if (dipakai && dipakai.length && dipakai[0].id !== user.id) {
        results.push({ username: user.username, status: 'DITOLAK', reason: 'USERNAME_BARU_SUDAH_DIPAKAI' });
        return;
      }
      patch.username = baru;
      usernameLama = user.username;
    }
    await db.request('users', { id: `eq.${user.id}` }, { method: 'PATCH', body: patch });
    results.push({
      username: patch.username || user.username,
      usernameLama,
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

/* Setiap pemasangan diberi contoh berkas reset yang isinya HANYA komentar, supaya
 * admin di laptop mana pun tahu jalur daruratnya tanpa perlu dokumentasi terpisah.
 * Berkas ini tidak pernah diproses selama semua barisnya berawalan #. */
const CONTOH_BERKAS = `# reset-password.txt — jalur darurat lupa sandi / lupa email (versi desktop)
#
# Hapus tanda # pada baris contoh yang mau dipakai, isi datanya, lalu tutup dan
# buka aplikasi. Berkas dibaca SEKALI saat aplikasi mulai dan diganti nama menjadi
# reset-password.applied-<waktu>.txt. Hapus berkas .applied-*.txt setelah dicatat.
#
# FORMAT: kunci|sandiBaru|PERAN|emailBaru
#   kunci    : username akun, ATAU npsn:20232585 (untuk akun sekolah)
#   sandiBaru: minimal 6 karakter (kosongkan -> dibuat acak dan ditampilkan di log)
#   PERAN    : SUPER_ADMIN | ADMIN_KABUPATEN | ADMIN_KECAMATAN | SEKOLAH
#   emailBaru: opsional, untuk MENGGANTI email login akun yang sudah ada
#
# Contoh lupa sandi admin:
# kec.purwadadi@domain.com|Bosp-Baru-2026|ADMIN_KECAMATAN
#
# Contoh sekolah lupa sandi saja:
# sdn_balewinaya@gmail.com|SandiSekolahBaru1|SEKOLAH
#
# Contoh sekolah lupa sandi DAN email (cukup tahu NPSN):
# npsn:20232585|SandiSekolahBaru1|SEKOLAH|sdn.balewinaya.baru@gmail.com
`;

function pastikanContohBerkas() {
  const file = resetFilePath();
  try {
    if (fs.existsSync(file)) return file;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, CONTOH_BERKAS, { encoding: 'utf8', mode: 0o600 });
  } catch (error) {
    console.warn('[local-admin-reset] contoh berkas tidak bisa ditulis: ' + error.message);
  }
  return file;
}

async function applyOnStartup(options = {}) {
  const file = options.file || pastikanContohBerkas();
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
      const ganti = item.usernameLama ? ' [email lama: ' + item.usernameLama + ']' : '';
      console.log('  - ' + item.username + ' :: ' + item.status + ' (' + item.role + ') password sesuai berkas' + ganti);
    }
  }
  console.log('  Berkas lama diganti nama menjadi: ' + path.basename(applied));
  console.log('  HAPUS berkas .applied-*.txt setelah password dicatat.');
  console.log('====================================================');
  return { applied: true, file, appliedFile: applied, results };
}

module.exports = { applyOnStartup, parseLines, resetFilePath, pastikanContohBerkas, hashPassword, randomPassword, DATA_DIR };
