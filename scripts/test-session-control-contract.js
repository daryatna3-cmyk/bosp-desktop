'use strict';
/*
 * Kontrak: KENDALI SESI (satu perangkat aktif).
 *
 * Berkas ini memusatkan empat hal yang mudah rusak diam-diam ketika kode auth disentuh:
 *
 *   1. PEMBERSIHAN sesi kedaluwarsa — token mati harus dibuang dari `sessions` DAN
 *      kunci akunnya harus dilepas dari `activeSessions`. Bila kunci tertinggal,
 *      pemilik akun bisa terkunci permanen: `activeSessionConflict()` hanya melihat
 *      `activeSessions`, jadi kunci tanpa token hidup = penolakan 409 selamanya.
 *   2. PENCABUTAN token lama saat login baru (`setSession`) dan saat logout
 *      (`clearSession`). Logout token LAMA tidak boleh melepas kunci milik sesi BARU.
 *   3. OTORISASI & KEAMANAN JAWABAN endpoint sesi: 401 tanpa sesi, 409 untuk sesi
 *      ganda, tanpa kebocoran token/kata sandi di badan jawaban, dan cookie
 *      HttpOnly + SameSite=Lax.
 *   4. KEHADIRAN perilaku di frontend: penanda `login=google-active`, pesan penolakan,
 *      penukaran `session_handoff`, dan kembali ke layar login saat sesi tidak sah.
 *
 * Sifat uji: statis terhadap sumber (seperti kontrak lain di proyek ini) + satu uji
 * perilaku nyata pada `lib/session-store` di folder sementara, untuk membuktikan bahwa
 * token yang dicabut TIDAK hidup lagi setelah server dimulai ulang.
 * Tidak menyentuh berkas sesi asli, tidak menghubungi jaringan, tidak mengubah kode produksi.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const server = read('server.js');
const app = read('public/app.js');
const html = read('public/index.html');

/* ---------- Pembantu pemotong blok ---------- */
function sliceBetween(source, startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.ok(start >= 0, `${label}: penanda awal tidak ditemukan (${startMarker})`);
  if (!endMarker) return source.slice(start);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.ok(end > start, `${label}: penanda akhir tidak ditemukan (${endMarker})`);
  return source.slice(start, end);
}

function routeBlock(source, declaration) {
  const start = source.indexOf(declaration);
  assert.ok(start >= 0, `rute ${declaration} harus ada`);
  const after = source.slice(start + declaration.length);
  const nextRoute = after.search(/\napp\.(get|post|put|patch|delete|use)\(/);
  return declaration + (nextRoute >= 0 ? after.slice(0, nextRoute) : after.slice(0, 4000));
}

const getSessionSrc = sliceBetween(server, 'function getSession(req)', 'function activeSessionConflict', 'getSession');
/* Penanda awal sengaja HANYA sampai nama parameter: sejak 2026-11-xx
 * setSession punya parameter ketiga `options = {}` (mis. untuk "ingat saya"),
 * sehingga penanda lama `function setSession(res, user)` tidak lagi cocok dan
 * uji ini merah padahal isi fungsinya tidak berubah. Dibetulkan 2026-12-06. */
const setSessionSrc = sliceBetween(server, 'function setSession(res, user', 'function clearSession', 'setSession');
const clearSessionSrc = sliceBetween(server, 'function clearSession(req, res)', 'function createPendingGoogleSession', 'clearSession');
const conflictSrc = sliceBetween(server, 'function activeSessionConflict(user, req)', 'function appendSetCookie', 'activeSessionConflict');
const consumeSrc = sliceBetween(server, 'function consumePendingGoogleSession(token)', '/* Kategori R1', 'consumePendingGoogleSession');
const bootSrc = sliceBetween(server, 'for (const stored of sessionStore.load())', 'const pendingGoogleSession', 'pemuatan sesi saat mulai');

/* ============================================================
 * 1. PEMBERSIHAN SESI KEDALUWARSA
 * ============================================================ */
assert.ok(/session\.expiresAt < Date\.now\(\)/.test(getSessionSrc), 'sesi kedaluwarsa harus dikenali dari expiresAt');
assert.ok(/if \(session\) sessions\.delete\(token\);/.test(getSessionSrc), 'token kedaluwarsa harus dibuang dari peta sesi');
assert.ok(
  /if \(session && session\.accountKey && activeSessions\.get\(session\.accountKey\) === token\) activeSessions\.delete\(session\.accountKey\);/.test(getSessionSrc),
  'kunci akun harus dilepas saat sesinya kedaluwarsa — kalau tidak, akun terkunci 409 selamanya'
);
assert.ok(
  /activeSessions\.get\(session\.accountKey\) === token/.test(getSessionSrc),
  'pelepasan kunci harus dijaga kesamaan token: jangan melepas kunci milik sesi baru'
);
assert.ok(
  getSessionSrc.indexOf('sessions.delete(token);') < getSessionSrc.indexOf('activeSessions.delete(session.accountKey);'),
  'sesi harus dihapus SEBELUM kunci akun dilepas (urutan pembersihan)'
);
assert.ok(/return null;/.test(getSessionSrc), 'sesi kedaluwarsa harus menghasilkan null, bukan sesi separuh hidup');
assert.ok(
  /session\.expiresAt = Date\.now\(\) \+ SESSION_TTL_MS;/.test(getSessionSrc) && /sessionStore\.save\(sessions\);/.test(getSessionSrc),
  'sesi yang sah harus memperpanjang TTL dan menandai penyimpanan'
);

/* 1b. Saat server mulai, kunci akun hanya boleh menunjuk token yang benar-benar hidup. */
assert.ok(
  /const held = key \? sessions\.get\(activeSessions\.get\(key\)\) : null;/.test(bootSrc),
  'pemulihan sesi harus memeriksa token yang sedang dipegang kunci akun'
);
assert.ok(
  /if \(key && \(!held \|\| \(held\.expiresAt \|\| 0\) <= stored\.session\.expiresAt\)\) activeSessions\.set\(key, stored\.token\);/.test(bootSrc),
  'kunci akun saat mulai harus menunjuk sesi paling segar, bukan token mati'
);

/* ============================================================
 * 2. PENCABUTAN (REVOKE) TOKEN LAMA
 * ============================================================ */
assert.ok(/randomBytes\(32\)\.toString\('hex'\)/.test(setSessionSrc), 'token sesi harus 32 byte acak');
assert.ok(/const previousToken = activeSessions\.get\(accountKey\);/.test(setSessionSrc), 'token lama harus dicari lewat kunci akun');
assert.ok(
  /if \(previousToken && previousToken !== token\) sessions\.delete\(previousToken\);/.test(setSessionSrc),
  'login baru harus MENCABUT token lama — satu perangkat aktif per akun'
);
assert.ok(/activeSessions\.set\(accountKey, token\);/.test(setSessionSrc), 'kunci akun harus pindah ke token baru');
assert.ok(
  setSessionSrc.indexOf('sessions.delete(previousToken);') < setSessionSrc.indexOf('activeSessions.set(accountKey, token);'),
  'pencabutan harus terjadi SEBELUM kunci akun dipindahkan'
);
assert.ok(/sessionStore\.persistNow\(sessions\);/.test(setSessionSrc), 'pencabutan harus langsung ditulis ke diska (bukan tertunda)');
assert.ok(/sessionStore\.revoke\(previousToken\)/.test(setSessionSrc), 'token lama harus masuk tombstone pencabutan lintas proses');

assert.ok(/if \(token\) sessions\.delete\(token\);/.test(clearSessionSrc), 'logout harus membuang token dari peta sesi');
assert.ok(
  /if \(session && session\.accountKey && activeSessions\.get\(session\.accountKey\) === token\) activeSessions\.delete\(session\.accountKey\);/.test(clearSessionSrc),
  'logout token lama tidak boleh melepas kunci milik sesi baru (dijaga kesamaan token)'
);
assert.ok(/sessionStore\.persistNow\(sessions\);/.test(clearSessionSrc), 'logout harus langsung ditulis ke diska');
assert.ok(/Max-Age=0/.test(clearSessionSrc), 'cookie sesi harus dihapus di peramban saat logout');
assert.ok(/HttpOnly/.test(clearSessionSrc) && /SameSite=Lax/.test(clearSessionSrc), 'cookie penghapus harus tetap HttpOnly + SameSite=Lax');

/* 2b. Perilaku nyata: token yang dicabut tidak boleh hidup lagi setelah restart. */
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-session-control-'));
process.env.BOSP_SESSION_FILE = path.join(sandbox, 'sessions.json');
process.env.BOSP_REVOKED_SESSION_FILE = path.join(sandbox, 'revoked-sessions.json');
const store = require(path.join(ROOT, 'lib', 'session-store'));

const mapAfterRevoke = new Map();
// Token lama sudah dihapus dari `sessions` (dicabut); hanya token baru yang tersisa.
mapAfterRevoke.set('tok-baru', { user: { id: 'acc-1' }, accountKey: 'acc-1', expiresAt: Date.now() + 3600 * 1000 });
store.persistNow(mapAfterRevoke);
const reloaded = store.load();
assert.strictEqual(reloaded.length, 1, 'hanya token yang tersisa yang boleh dimuat kembali');
store.revoke('tok-baru');
assert.ok(store.isRevoked('tok-baru'), 'token yang dicabut harus tercatat sebagai tombstone lintas proses');
assert.strictEqual(store.load().length, 0, 'token bertombstone tidak boleh dimuat oleh proses lain');
assert.strictEqual(reloaded[0].token, 'tok-baru', 'token yang dicabut tidak boleh muncul lagi setelah restart');

const mapWithExpired = new Map();
mapWithExpired.set('tok-hidup', { user: { id: 'acc-2' }, accountKey: 'acc-2', expiresAt: Date.now() + 3600 * 1000 });
mapWithExpired.set('tok-mati', { user: { id: 'acc-2' }, accountKey: 'acc-2', expiresAt: Date.now() - 1000 });
store.persistNow(mapWithExpired);
const written = JSON.parse(fs.readFileSync(process.env.BOSP_SESSION_FILE, 'utf8'));
assert.strictEqual(written.sessions.length, 1, 'sesi kedaluwarsa tidak boleh ikut ditulis ke diska');
assert.strictEqual(written.sessions[0].token, 'tok-hidup', 'hanya sesi hidup yang disimpan');

/* ============================================================
 * 3. OTORISASI & KEAMANAN JAWABAN ENDPOINT SESI
 * ============================================================ */
const meSrc = routeBlock(server, "app.get('/api/auth/me'");
assert.ok(
  /if \(!session\) return res\.status\(401\)\.json\(\{ authenticated: false \}\);/.test(meSrc),
  'tanpa sesi, /api/auth/me harus 401 { authenticated: false }'
);
assert.ok(
  /res\.json\(\{ authenticated: true, user: session\.user, pro \}\);/.test(meSrc),
  '/api/auth/me hanya boleh mengirim authenticated, user, dan pro'
);
assert.ok(!/user: session[,\s}]/.test(meSrc), '/api/auth/me tidak boleh mengirim objek sesi utuh (berisi accountKey/expiresAt)');
assert.ok(!/\btoken\s*:/.test(meSrc), '/api/auth/me tidak boleh mengirim token sesi');

const gsSrc = routeBlock(server, "app.post('/api/auth/google-session'");
assert.ok(
  /consumePendingGoogleSession\(req\.body && req\.body\.token\)/.test(gsSrc),
  'handoff Google harus lewat sesi pending yang sekali pakai'
);
assert.ok(
  /if \(!user\) return res\.status\(401\)\.json\(\{ authenticated: false/.test(gsSrc),
  'token handoff tidak sah/kedaluwarsa harus 401'
);
assert.ok(
  /if \(activeSessionConflict\(user, req\)\) return res\.status\(409\)\.json\(\{ authenticated: false, code: 'ACCOUNT_ALREADY_ACTIVE'/.test(gsSrc),
  'handoff Google untuk akun yang sedang aktif harus 409 ACCOUNT_ALREADY_ACTIVE'
);
assert.ok(!/\btoken\s*:/.test(gsSrc), 'jawaban handoff tidak boleh mengirim token sesi');
assert.ok(
  /pendingGoogleSession\.delete\(String\(token \|\| ''\)\);\n\s*return item\.user;/.test(consumeSrc),
  'sesi handoff harus dihapus SEBELUM dikembalikan — tidak boleh dipakai dua kali'
);

const loginSrc = routeBlock(server, "app.post('/api/auth/login'");
/* Sejak ada cabang "pendaftaran masih MENUNGGU" (403 PENDAFTARAN_MENUNGGU), jawaban
 * 401 tidak lagi sebaris tepat sesudah `if (!user)` — uji lama menuntut bentuk
 * sebaris itu sehingga selalu merah. Yang dijaga sekarang tetap sama intinya:
 * kredensial salah WAJIB 401 dengan pesan seragam, dan tidak boleh ada pesan yang
 * membocorkan bagian mana yang salah. Dibetulkan 2026-12-06. */
assert.ok(
  /return res\.status\(401\)\.json\(\{ error: 'Username atau Password tidak cocok\.' \}\)/.test(loginSrc),
  'kredensial salah harus 401 dengan pesan seragam'
);
assert.ok(
  !/Password salah|Username tidak (ada|ditemukan|terdaftar)|akun tidak ditemukan|user tidak ditemukan/i.test(loginSrc),
  'kredensial salah harus 401 tanpa membocorkan bagian mana yang salah'
);
assert.ok(
  /if \(activeSessionConflict\(user, req\)\) return res\.status\(409\)\.json\(\{ code: 'ACCOUNT_ALREADY_ACTIVE'/.test(loginSrc),
  'login password kedua harus 409 ACCOUNT_ALREADY_ACTIVE'
);
assert.ok(/res\.json\(\{ authenticated: true, user \}\);/.test(loginSrc), 'login sukses hanya mengirim authenticated dan user');
assert.ok(!/\btoken\s*:/.test(loginSrc), 'jawaban login tidak boleh mengirim token sesi (token hanya lewat Set-Cookie)');

const logoutSrc = routeBlock(server, "app.post('/api/auth/logout'");
assert.ok(/clearSession\(req, res\)/.test(logoutSrc), 'logout harus memakai clearSession');
assert.ok(/res\.json\(\{ ok: true \}\)/.test(logoutSrc), 'logout harus menjawab { ok: true } tanpa data pemakai');

const statusSrc = routeBlock(server, "app.get('/api/auth/google-status'");
assert.ok(/const session = getSession\(req\);/.test(statusSrc), 'google-status harus membaca sesi lewat getSession (sesi kedaluwarsa = tanpa sesi)');
assert.ok(/authenticated: Boolean\(session\)/.test(statusSrc), 'google-status harus melaporkan authenticated dari sesi nyata');
assert.ok(/user: session \? session\.user : null/.test(statusSrc), 'google-status hanya boleh mengirim user bila sesi sah');

/* 3b. Cookie sesi + tidak ada kebocoran kata sandi di badan jawaban. */
assert.ok(/SESSION_TTL_MS = 7 \* 24 \* 60 \* 60 \* 1000/.test(server), 'TTL sesi harus 7 hari');
/* Max-Age tidak lagi dihitung langsung dari SESSION_TTL_MS, tetapi dari `ttlMs`
 * yang bisa diperpanjang opsi "ingat saya" (options.days). Uji lama menuntut
 * SESSION_TTL_MS sehingga merah. Yang dijaga sekarang: atribut keamanan cookie
 * tetap lengkap, Max-Age tetap diturunkan dari TTL, dan bawaannya tetap 7 hari.
 * Dibetulkan 2026-12-06. */
assert.ok(
  /HttpOnly; SameSite=Lax; Path=\/; Max-Age=\$\{Math\.floor\([A-Za-z]+ \/ 1000\)\}/.test(setSessionSrc),
  'cookie sesi harus HttpOnly, SameSite=Lax, Path=/, dan ber-Max-Age dari TTL'
);
assert.ok(
  /const ttlMs = \(Number\(options\.days\) > 0 \? Number\(options\.days\) : 7\) \* 24 \* 60 \* 60 \* 1000/.test(setSessionSrc),
  'umur sesi harus bawaan 7 hari bila options.days tidak diisi'
);
assert.ok(!/res\.(json|send)\([^\n]*password_hash/.test(server), 'jawaban JSON tidak boleh memuat password_hash');
assert.ok(!/res\.(json|send)\(\{[^}]*\bpassword\s*:/.test(server), 'jawaban JSON tidak boleh memuat kata sandi');

/* 3c. Penjaga sesi ganda memakai kunci akun yang stabil. */
assert.ok(/function sessionAccountKey\(user\)/.test(server), 'kunci akun harus punya satu sumber (sessionAccountKey)');
assert.ok(
  /const activeToken = activeSessions\.get\(key\);\n\s*if \(!activeToken\) return false;/.test(conflictSrc),
  'tanpa pemegang kunci, tidak boleh ada konflik sesi'
);
assert.ok(
  /const currentToken = req \? readCookies\(req\)\[SESSION_COOKIE\] : '';\n\s*return activeToken !== currentToken;/.test(conflictSrc),
  'konflik hanya bila token pemegang kunci berbeda dari cookie pemanggil'
);

/* ============================================================
 * 4. KEHADIRAN DI FRONTEND
 * ============================================================ */
assert.ok(/id="login-message"/.test(html), 'halaman login harus punya #login-message sebagai tempat pesan');
assert.ok(/qp\.get\('login'\) === 'google-active'/.test(app), 'frontend harus membaca penanda login=google-active');
assert.ok(
  /Akun ini sedang aktif di perangkat atau browser lain\./.test(app),
  'frontend harus menjelaskan penolakan sesi ganda kepada pemakai'
);
const activeBranch = app.indexOf('} else if (googleActive) {');
const activeText = app.indexOf('Akun ini sedang aktif di perangkat atau browser lain.', activeBranch);
assert.ok(activeBranch >= 0 && activeText > activeBranch, 'pesan sesi ganda harus tampil pada cabang google-active');
assert.ok(/\$\('#login-message'\)/.test(app.slice(activeBranch, activeText)), 'pesan harus ditulis ke #login-message');
assert.ok(
  /res = await fetch\('\/api\/auth\/google-session'/.test(app),
  'frontend harus menukar session_handoff lewat /api/auth/google-session'
);
assert.ok(/if \(!res\.ok && sessionHandoff\)/.test(app), 'penukaran handoff hanya bila /api/auth/me menolak');
assert.ok(
  /if \(res\.ok\) window\.history\.replaceState\(\{\}, '', '\/'\);/.test(app),
  'URL handoff harus dibersihkan setelah penukaran berhasil'
);
const bootAuth = app.indexOf("let res = await fetch('/api/auth/me'");
assert.ok(bootAuth >= 0, 'frontend harus memeriksa sesi lewat /api/auth/me saat memuat');
assert.ok(
  app.indexOf('showLoggedOut();', bootAuth) > bootAuth,
  'sesi tidak sah/kedaluwarsa harus mengembalikan pemakai ke layar login'
);
assert.ok(/fetch\('\/api\/auth\/google-status'\)/.test(app), 'frontend harus membaca google-status untuk status tombol Google');

/* ============================================================
 * 5. CATATAN RISIKO (tidak menggagalkan uji)
 * ============================================================ */
const hasSweep = /setInterval[\s\S]{0,200}activeSessions|(function|const)\s+(sweep|prune)\w*Sessions?/i.test(server);
if (!hasSweep) {
  console.log(
    'CATATAN  Tidak ada penyapu berkala untuk activeSessions. Kunci akun yang tokennya kedaluwarsa ' +
    'hanya dilepas saat cookie lamanya dipakai lagi atau server dimulai ulang; peramban yang membuang ' +
    'cookie tanpa logout bisa tertahan 409 sampai restart.'
  );
}

fs.rmSync(sandbox, { recursive: true, force: true });

console.log(
  'OK  kendali sesi: sesi kedaluwarsa dibersihkan (sesi + kunci akun, urutan benar) · ' +
  'token lama dicabut saat login & logout (kunci sesi baru tidak terlepas) · ' +
  '401/409 endpoint auth + tanpa kebocoran token/sandi + cookie HttpOnly/SameSite · ' +
  'frontend menampilkan penolakan sesi ganda & kembali ke login'
);
