'use strict';

/**
 * KONTROL SESI — metadata aman, pembersihan sesi kedaluwarsa, dan rute admin.
 *
 * KENAPA DIPISAH: `server.js` menyimpan beberapa REGION ZONA BEKU (jalur unduhan),
 * jadi logikanya ditaruh di sini dan `server.js` hanya memanggil satu kali
 * `sessionControl.pasang(app, {...})` — pola yang sama dengan `lib/kwitansi-routes.js`.
 *
 * ATURAN YANG DIPEGANG BERKAS INI:
 *
 *  1. TOKEN TIDAK PERNAH KELUAR. Daftar sesi hanya memuat `id` = sidik jari
 *     SHA-256 dari token, dipotong 12 heksadesimal. Sidik jari ini TIDAK dapat
 *     dibalik menjadi token, jadi daftar aman ditampilkan di layar admin.
 *  2. PERILAKU LOGIN TIDAK BERUBAH. Satu sesi aktif per akun (commit `a1bffca`)
 *     tetap dijaga `activeSessions` di `server.js`; berkas ini hanya MEMBACA
 *     keadaan itu untuk ditampilkan, dan MENGHAPUS butir saat admin mencabut.
 *  3. PEMBERSIHAN TIDAK PERNAH MENJATUHKAN APLIKASI. Semua kegagalan hanya
 *     diperingatkan, persis seperti `lib/session-store.js`.
 *  4. ADMIN WILAYAH HANYA MELIHAT/MENCABUT SESI DI DALAM WILAYAHNYA.
 *     Super Admin melihat semuanya. Admin Kecamatan/Kabupaten dibatasi oleh
 *     `kecamatanId`/`kabupatenId` (akun Supabase) atau nama wilayah (akun lama
 *     dari DAFTAR SEKOLAH, yang tidak menyimpan id wilayah pada sesi).
 *  5. SESI SENDIRI TIDAK DICABUT LEWAT RUTE INI. Kalau admin ingin keluar,
 *     jalurnya `/api/auth/logout`. Ini mencegah admin mengunci dirinya sendiri
 *     karena salah klik.
 */

const crypto = require('crypto');

const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
// Sesi diperiksa tiap 10 menit. Tanpa ini, sesi mati hanya dibuang saat tokennya
// dipakai lagi — artinya entri mati bisa menumpuk tanpa batas pada server yang sibuk.
const PRUNE_INTERVAL_MS = 10 * 60 * 1000;
const FINGERPRINT_HEX = 12;

/** Sidik jari token: aman ditampilkan, tidak dapat dibalik menjadi token. */
function fingerprint(token) {
  return crypto.createHash('sha256').update(String(token || ''), 'utf8').digest('hex').slice(0, FINGERPRINT_HEX);
}

function iso(value) {
  return Number.isFinite(value) && value > 0 ? new Date(value).toISOString() : null;
}

function normalizeName(value) {
  return String(value == null ? '' : value)
    .replace(/^kec\.\s*/i, '')
    .replace(/^kecamatan\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('id-ID');
}

/**
 * Waktu aktivitas terakhir.
 *
 * `server.js` menggeser `expiresAt` pada SETIAP permintaan yang sah, jadi
 * `expiresAt - TTL` adalah waktu aktivitas terakhir yang tepat — termasuk untuk
 * sesi lama yang sudah tersimpan di diska SEBELUM metadata ini ada.
 */
function lastActivityOf(session, ttlMs) {
  if (!session) return null;
  if (Number.isFinite(session.lastActivity)) return session.lastActivity;
  if (Number.isFinite(session.expiresAt)) return Math.max(0, session.expiresAt - ttlMs);
  return null;
}

/** Waktu sesi dibuat; untuk sesi lama nilainya DITURUNKAN, bukan dikarang. */
function createdAtOf(session, ttlMs) {
  if (!session) return null;
  if (Number.isFinite(session.createdAt)) return session.createdAt;
  return lastActivityOf(session, ttlMs);
}

function scopeOf(admin) {
  if (!admin) return 'NONE';
  if (admin.role === 'SUPER_ADMIN') return 'ALL';
  if (admin.role === 'ADMIN_KECAMATAN') return 'KECAMATAN';
  if (admin.role === 'ADMIN_KABUPATEN') return 'KABUPATEN';
  return 'NONE';
}

function sameId(a, b) {
  return Boolean(a) && Boolean(b) && String(a) === String(b);
}

/** Apakah sesi milik `user` berada di dalam wilayah admin ini? */
function inScope(admin, user) {
  const scope = scopeOf(admin);
  if (scope === 'ALL') return true;
  if (scope === 'NONE' || !user) return false;
  if (scope === 'KECAMATAN') {
    if (sameId(admin.kecamatanId, user.kecamatanId)) return true;
    const adminName = normalizeName(admin.kecamatan);
    return Boolean(adminName) && adminName === normalizeName(user.kecamatan);
  }
  if (sameId(admin.kabupatenId, user.kabupatenId)) return true;
  const adminKabupaten = normalizeName(admin.kabupaten);
  return Boolean(adminKabupaten) && adminKabupaten === normalizeName(user.kabupaten);
}

/** Bentuk aman satu sesi untuk ditampilkan. TIDAK memuat token. */
function summarize(token, session, { ttlMs = DEFAULT_TTL_MS, currentToken = '' } = {}) {
  const user = (session && session.user) || {};
  const lastActivity = lastActivityOf(session, ttlMs);
  const createdAt = createdAtOf(session, ttlMs);
  return {
    id: fingerprint(token),
    current: Boolean(currentToken) && token === currentToken,
    role: user.role || null,
    username: user.username || null,
    npsn: user.npsn || null,
    namaSekolah: user.namaSekolah || null,
    kecamatan: user.kecamatan || null,
    kabupaten: user.kabupaten || null,
    createdAt: iso(createdAt),
    lastActivity: iso(lastActivity),
    expiresAt: iso(session && session.expiresAt),
    // Jujur soal asal-usul: sesi yang dibuat SEBELUM metadata ini dipasang tidak
    // punya `createdAt` asli, jadi nilainya diturunkan dari `expiresAt - TTL`.
    metadataInferred: !Number.isFinite(session && session.createdAt)
  };
}

function pasang(app, deps = {}) {
  const {
    sessions,
    activeSessions,
    store,
    getAdminSession,
    ttlMs = DEFAULT_TTL_MS,
    createAuditLog = null,
    getSessionToken = () => ''
  } = deps;

  if (!sessions || typeof sessions.entries !== 'function') throw new Error('session-control: `sessions` Map wajib diberikan.');
  if (!activeSessions || typeof activeSessions.entries !== 'function') throw new Error('session-control: `activeSessions` Map wajib diberikan.');
  if (typeof getAdminSession !== 'function') throw new Error('session-control: `getAdminSession` wajib diberikan.');

  function persist() {
    if (!store || typeof store.persistNow !== 'function') return;
    try { store.persistNow(sessions); } catch (error) { console.error('[session-control:persist]', error.message); }
  }

  /**
   * Buang sesi kedaluwarsa + lepaskan kunci akun yang menunjuk token hilang.
   * Aman dipanggil kapan pun; satu kegagalan tidak menghentikan permintaan.
   */
  function prune(now = Date.now()) {
    let removed = 0;
    for (const [token, session] of sessions.entries()) {
      const expiresAt = session && session.expiresAt;
      if (!Number.isFinite(expiresAt) || expiresAt <= now) { sessions.delete(token); removed++; }
    }
    let unlinked = 0;
    for (const [key, token] of activeSessions.entries()) {
      if (!sessions.has(token)) { activeSessions.delete(key); unlinked++; }
    }
    if (removed || unlinked) persist();
    return { removed, unlinked };
  }

  function revokeToken(token) {
    const session = sessions.get(token);
    if (!session) return false;
    if (store && typeof store.revoke === 'function') store.revoke(token);
    sessions.delete(token);
    const key = session.accountKey;
    if (key && activeSessions.get(key) === token) activeSessions.delete(key);
    return true;
  }

  function audit(admin, action, metadata) {
    if (typeof createAuditLog !== 'function') return;
    try {
      Promise.resolve(createAuditLog({
        actorUserId: (admin && (admin.id || admin.adminId)) || null,
        action,
        entityType: 'session',
        entityId: null,
        schoolId: (admin && admin.schoolId) || null,
        metadata
      })).catch(error => console.error('[session-control:audit]', error.message));
    } catch (error) {
      console.error('[session-control:audit]', error.message);
    }
  }

  function adminOr403(req, res) {
    const admin = getAdminSession(req);
    if (!admin) {
      res.status(403).json({ error: 'Akses admin diperlukan.', code: 'ADMIN_REQUIRED' });
      return null;
    }
    return admin;
  }

  function visibleSessions(admin, currentToken) {
    const rows = [];
    for (const [token, session] of sessions.entries()) {
      if (!inScope(admin, session && session.user)) continue;
      rows.push(summarize(token, session, { ttlMs, currentToken }));
    }
    // Terbaru di atas. `lastActivity` null ditaruh paling bawah.
    rows.sort((a, b) => String(b.lastActivity || '').localeCompare(String(a.lastActivity || '')));
    return rows;
  }

  /* Pembersihan berkala. `unref()` supaya proses tetap boleh berhenti normal. */
  const timer = setInterval(() => {
    try { prune(); } catch (error) { console.error('[session-control:prune]', error.message); }
  }, PRUNE_INTERVAL_MS);
  if (timer && typeof timer.unref === 'function') timer.unref();

  /* ===== GET /api/admin/sessions — daftar sesi (tanpa token) ===== */
  app.get('/api/admin/sessions', (req, res) => {
    try {
      const admin = adminOr403(req, res);
      if (!admin) return;
      const pruned = prune();
      const currentToken = String(getSessionToken(req) || '');
      const rows = visibleSessions(admin, currentToken);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ scope: scopeOf(admin), total: rows.length, pruned, sessions: rows });
    } catch (error) {
      console.error('[admin/sessions]', error);
      res.status(500).json({ error: 'Daftar sesi tidak dapat dimuat.', code: 'SESSION_LIST_FAILED' });
    }
  });

  /* ===== POST /api/admin/sessions/revoke — cabut SATU sesi ===== */
  app.post('/api/admin/sessions/revoke', (req, res) => {
    try {
      const admin = adminOr403(req, res);
      if (!admin) return;
      const id = String((req.body && req.body.id) || '').trim().toLowerCase();
      if (!/^[0-9a-f]{12}$/.test(id)) {
        return res.status(400).json({ error: 'ID sesi tidak valid.', code: 'SESSION_ID_INVALID' });
      }
      const currentToken = String(getSessionToken(req) || '');
      let target = null;
      for (const [token, session] of sessions.entries()) {
        if (fingerprint(token) !== id) continue;
        if (!inScope(admin, session && session.user)) continue;
        target = token;
        break;
      }
      if (!target) {
        return res.status(404).json({ error: 'Sesi tidak ditemukan pada wilayah Anda.', code: 'SESSION_NOT_FOUND' });
      }
      if (target === currentToken) {
        return res.status(409).json({
          error: 'Sesi Anda sendiri tidak dapat dicabut dari sini. Gunakan Keluar.',
          code: 'CANNOT_REVOKE_SELF'
        });
      }
      const session = sessions.get(target);
      revokeToken(target);
      persist();
      audit(admin, 'SESSION_REVOKED', {
        session_id: id,
        scope: scopeOf(admin),
        target_role: (session && session.user && session.user.role) || null,
        target_npsn: (session && session.user && session.user.npsn) || null
      });
      res.json({ revoked: 1, id, scope: scopeOf(admin) });
    } catch (error) {
      console.error('[admin/sessions/revoke]', error);
      res.status(500).json({ error: 'Pencabutan sesi gagal.', code: 'SESSION_REVOKE_FAILED' });
    }
  });

  /* ===== POST /api/admin/sessions/revoke-all — cabut SEMUA sesi di wilayah admin =====
   * Butuh konfirmasi eksplisit `confirm: "REVOKE_ALL"` supaya tidak terpanggil
   * karena salah tekan atau badan permintaan yang kosong.
   */
  app.post('/api/admin/sessions/revoke-all', (req, res) => {
    try {
      const admin = adminOr403(req, res);
      if (!admin) return;
      const confirm = String((req.body && req.body.confirm) || '').trim().toUpperCase();
      if (confirm !== 'REVOKE_ALL') {
        return res.status(400).json({
          error: 'Konfirmasi diperlukan: kirim { "confirm": "REVOKE_ALL" }.',
          code: 'SESSION_CONFIRM_REQUIRED'
        });
      }
      const currentToken = String(getSessionToken(req) || '');
      const victims = [];
      for (const [token, session] of sessions.entries()) {
        if (token === currentToken) continue;
        if (!inScope(admin, session && session.user)) continue;
        victims.push({ token, role: (session.user && session.user.role) || null, npsn: (session.user && session.user.npsn) || null });
      }
      for (const v of victims) revokeToken(v.token);
      if (victims.length) persist();
      audit(admin, 'SESSION_REVOKED_ALL', {
        scope: scopeOf(admin),
        revoked: victims.length,
        kept_self: Boolean(currentToken),
        roles: Array.from(new Set(victims.map(v => v.role).filter(Boolean)))
      });
      res.json({ revoked: victims.length, keptSelf: Boolean(currentToken), scope: scopeOf(admin) });
    } catch (error) {
      console.error('[admin/sessions/revoke-all]', error);
      res.status(500).json({ error: 'Pencabutan seluruh sesi gagal.', code: 'SESSION_REVOKE_ALL_FAILED' });
    }
  });

  return { prune, visibleSessions, scopeOf };
}

module.exports = { pasang, pruneHelpers: { fingerprint, summarize, inScope, scopeOf }, fingerprint, summarize, inScope, scopeOf, PRUNE_INTERVAL_MS, DEFAULT_TTL_MS };
