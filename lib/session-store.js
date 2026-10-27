'use strict';

/**
 * Penyimpan sesi ke diska — supaya sesi SELAMAT saat server dijalankan ulang.
 *
 * KENAPA BERKAS TERPISAH: `server.js` ada di ZONA BEKU. Logikanya ditaruh di sini
 * supaya kaki perubahan di `server.js` sekecil mungkin: muat sekali di awal, lalu
 * tandai saat berubah.
 *
 * ISI BERKAS INI MEMUAT TOKEN SESI + OBJEK USER, karena itu:
 *  - berkas ditulis dengan izin 0600 (hanya pemilik proses),
 *  - tempatnya WAJIB di luar git (`/data/` terdaftar di `.gitignore`),
 *  - kegagalan menulis TIDAK PERNAH menjatuhkan aplikasi — hanya diperingatkan sekali.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.BOSP_DATA_DIR
  ? path.resolve(process.env.BOSP_DATA_DIR)
  : path.join(__dirname, '..', 'data');
const FILE = process.env.BOSP_SESSION_FILE
  ? path.resolve(process.env.BOSP_SESSION_FILE)
  : path.join(DATA_DIR, 'sessions.json');
// Tombstone terpisah mencegah proses Node lama menghidupkan lagi token yang
// sudah dicabut oleh proses lain. Isinya hanya token + waktu pencabutan.
const REVOKED_FILE = process.env.BOSP_REVOKED_SESSION_FILE
  ? path.resolve(process.env.BOSP_REVOKED_SESSION_FILE)
  : path.join(DATA_DIR, 'revoked-sessions.json');

const WRITE_DEBOUNCE_MS = 2000;
// Saat pemakai aktif, TTL bergeser tiap permintaan. Tidak perlu menulis sesering itu.
const TOUCH_MIN_MS = 5 * 60 * 1000;

const FILE_VERSION = 1;

let timer = null;
let pending = null;
let lastScheduledAt = 0;
let warned = false;

function readRevoked() {
  try {
    if (!fs.existsSync(REVOKED_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(REVOKED_FILE, 'utf8').replace(/^\uFEFF/, ''));
    return parsed && typeof parsed === 'object' && parsed.revoked && typeof parsed.revoked === 'object' ? parsed.revoked : {};
  } catch (error) {
    warn(`berkas pencabutan sesi tidak terbaca (${REVOKED_FILE})`, error);
    return {};
  }
}

function isRevoked(token) {
  const at = Number(readRevoked()[String(token || '')]);
  return Number.isFinite(at) && at > 0;
}

function revoke(token) {
  const key = String(token || '');
  if (!key) return;
  try {
    const revoked = readRevoked();
    revoked[key] = Date.now();
    fs.mkdirSync(path.dirname(REVOKED_FILE), { recursive: true });
    const tmp = `${REVOKED_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ version: 1, revoked }), { mode: 0o600 });
    fs.renameSync(tmp, REVOKED_FILE);
    try { fs.chmodSync(REVOKED_FILE, 0o600); } catch { /* Windows */ }
  } catch (error) {
    warn(`gagal menulis pencabutan sesi (${REVOKED_FILE})`, error);
  }
}

function warn(message, error) {
  if (warned) return;
  warned = true;
  console.warn(`[session-store] ${message}${error ? ` — ${error.message}` : ''}`);
}

/**
 * Ambil sesi yang tersimpan di diska. Yang sudah kedaluwarsa dibuang.
 * Bentuk tiap butir: { token, session }.
 */
function load() {
  try {
    if (!fs.existsSync(FILE)) return [];
    // Buang BOM bila ada: editor/alat tertentu menuliskannya, dan JSON.parse menolaknya
    // — akibatnya seluruh sesi hilang diam-diam hanya karena satu karakter tak terlihat.
    const raw = fs.readFileSync(FILE, 'utf8').replace(/^\uFEFF/, '');
    const parsed = JSON.parse(raw);
    const rows = parsed && Array.isArray(parsed.sessions) ? parsed.sessions : [];
    const now = Date.now();
    const fresh = [];
    for (const row of rows) {
      if (!row || typeof row.token !== 'string' || !row.token || isRevoked(row.token)) continue;
      const session = row.session;
      if (!session || typeof session !== 'object') continue;
      if (!Number.isFinite(session.expiresAt) || session.expiresAt < now) continue;
      fresh.push({ token: row.token, session });
    }
    if (fresh.length !== rows.length) {
      console.log(`[session-store] ${fresh.length} sesi dimuat; ${rows.length - fresh.length} kedaluwarsa dibuang.`);
    } else if (fresh.length) {
      console.log(`[session-store] ${fresh.length} sesi dimuat dari ${FILE}.`);
    }
    return fresh;
  } catch (error) {
    warn(`berkas sesi tidak terbaca — sesi dimulai kosong (${FILE})`, error);
    return [];
  }
}

function serialize(sessions) {
  const now = Date.now();
  const rows = [];
  for (const [token, session] of sessions.entries()) {
    if (!session || typeof session !== 'object' || isRevoked(token)) continue;
    if (!Number.isFinite(session.expiresAt) || session.expiresAt < now) continue;
    rows.push({ token, session });
  }
  return { version: FILE_VERSION, savedAt: new Date(now).toISOString(), sessions: rows };
}

function writeNow() {
  timer = null;
  lastScheduledAt = Date.now();
  const payload = pending;
  pending = null;
  if (!payload) return;
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    const tmp = `${FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 0o600 });
    fs.renameSync(tmp, FILE);
    try { fs.chmodSync(FILE, 0o600); } catch { /* Windows tidak selalu mendukung */ }
  } catch (error) {
    warn(`gagal menulis sesi ke diska — sesi tetap berjalan di memori (${FILE})`, error);
  }
}

/**
 * Tandai perlu disimpan, dengan penundaan singkat dan pembatasan frekuensi.
 * Dipakai pada jalur yang sering dilewati (pembacaan sesi / pergeseran TTL).
 */
function save(sessions) {
  const now = Date.now();
  if (timer) return;
  if (now - lastScheduledAt < TOUCH_MIN_MS) return;
  pending = serialize(sessions);
  timer = setTimeout(writeNow, WRITE_DEBOUNCE_MS);
  if (typeof timer.unref === 'function') timer.unref();
}

/**
 * Simpan SEKARANG (tanpa jeda). Dipakai saat login dan logout, karena dua peristiwa
 * itu jarang terjadi dan justru paling penting tidak boleh hilang.
 */
function persistNow(sessions) {
  if (timer) { clearTimeout(timer); timer = null; }
  pending = serialize(sessions);
  writeNow();
}

module.exports = { load, save, persistNow, revoke, isRevoked, FILE, REVOKED_FILE };
