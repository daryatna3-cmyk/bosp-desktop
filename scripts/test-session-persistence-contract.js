'use strict';
/*
 * Kontrak: SESI BERTAHAN LINTAS RESTART — tanpa menyentuh jalur unduhan.
 *
 * Latar: sesi disimpan di memori (`const sessions = new Map()`), jadi setiap kali server
 * dijalankan ulang SEMUA pemakai terlempar keluar. Itu terasa nyata pada pemasangan
 * produksi (2026-09-20) dan saat server dijalankan ulang 2026-09-19.
 *
 * Yang dikunci di sini:
 *   1. `lib/session-store.js` menulis & membaca kembali sesi dengan setia (token + objek sesi).
 *   2. Sesi yang sudah kedaluwarsa DIBUANG saat dimuat — bukan dihidupkan lagi.
 *   3. Berkas rusak / tidak ada TIDAK menjatuhkan aplikasi (kembali ke sesi kosong).
 *   4. Folder tujuan dibuat sendiri bila belum ada.
 *   5. `server.js` benar-benar menyambung ke penyimpan itu di LIMA titik: muat saat awal,
 *      simpan saat login, simpan saat logout, dan simpan berkala saat TTL bergeser.
 *   6. `/data/` ada di `.gitignore` — berkas sesi memuat token & data pemakai, jadi
 *      TIDAK BOLEH pernah masuk repo.
 *   7. `scripts/migrate-passwords.js` TIDAK meninggalkan salinan sandi teks biasa setelah
 *      migrasi berhasil — tetapi TETAP menyimpannya bila migrasi gagal.
 *
 * Uji ini sengaja TIDAK menyentuh berkas sesi asli: semuanya di folder sementara.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');

/* ---------- 0. Siapkan folder sementara SEBELUM modul dimuat ---------- */
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-session-test-'));
const storeFile = path.join(sandbox, 'nested', 'sessions.json');
process.env.BOSP_SESSION_FILE = storeFile;

const store = require(path.join(ROOT, 'lib', 'session-store'));

const future = () => Date.now() + 60 * 60 * 1000;
const past = () => Date.now() - 60 * 1000;

function sessionOf(accountKey, expiresAt, extra) {
  return Object.assign({ user: { id: accountKey, role: 'ADMIN_KECAMATAN' }, accountKey, expiresAt }, extra || {});
}

/* ---------- 1. Tulis lalu baca kembali: setia ---------- */
const live = new Map();
live.set('tok-hidup-1', sessionOf('kec-purwadadi', future()));
store.persistNow(live);
assert.ok(fs.existsSync(storeFile), 'berkas sesi harus terbentuk setelah persistNow');
const firstLoad = store.load();
assert.strictEqual(firstLoad.length, 1, 'satu sesi hidup harus dimuat kembali');
assert.strictEqual(firstLoad[0].token, 'tok-hidup-1', 'token harus sama persis');
assert.strictEqual(firstLoad[0].session.accountKey, 'kec-purwadadi', 'accountKey harus sama persis');
assert.strictEqual(firstLoad[0].session.user.role, 'ADMIN_KECAMATAN', 'objek user harus ikut terbawa');

/* ---------- 2. Yang kedaluwarsa DIBUANG, bukan dihidupkan ---------- */
const mixed = new Map();
mixed.set('tok-hidup-2', sessionOf('kec-purwadadi', future()));
mixed.set('tok-mati', sessionOf('kec-purwadadi', past()));
store.persistNow(mixed);
const afterPrune = store.load();
assert.strictEqual(afterPrune.length, 1, 'hanya sesi hidup yang boleh dimuat');
assert.strictEqual(afterPrune[0].token, 'tok-hidup-2', 'yang hidup harus tok-hidup-2');

/* ---------- 3. Berkas rusak TIDAK menjatuhkan aplikasi ---------- */
fs.writeFileSync(storeFile, '{ ini bukan json');
assert.deepStrictEqual(store.load(), [], 'berkas rusak harus menghasilkan sesi kosong, bukan lemparan');
fs.writeFileSync(storeFile, JSON.stringify({ version: 1, sessions: 'bukan array' }));
assert.deepStrictEqual(store.load(), [], 'bentuk tak terduga harus menghasilkan sesi kosong');

/* ---------- 3b. Berkas ber-BOM tetap terbaca ---------- */
fs.writeFileSync(storeFile, '\uFEFF' + JSON.stringify({ version: 1, sessions: [{ token: 'tok-bom', session: sessionOf('kec-purwadadi', future()) }] }));
const afterBom = store.load();
assert.strictEqual(afterBom.length, 1, 'BOM di awal berkas tidak boleh membuat seluruh sesi hilang');
assert.strictEqual(afterBom[0].token, 'tok-bom', 'butir di berkas ber-BOM harus terbaca');

/* ---------- 4. Bentuk butir yang cacat dilewati, yang sehat tetap lolos ---------- */
fs.writeFileSync(storeFile, JSON.stringify({
  version: 1,
  sessions: [
    { token: '', session: sessionOf('a', future()) },
    { token: 'ok', session: null },
    { token: 'tok-sehat', session: sessionOf('kec-purwadadi', future()) }
  ]
}));
const afterJunk = store.load();
assert.strictEqual(afterJunk.length, 1, 'hanya butir sehat yang dimuat');
assert.strictEqual(afterJunk[0].token, 'tok-sehat', 'butir sehat harus lolos');

/* ---------- 5. Berkas yang ditulis TIDAK boleh menampung yang sudah mati ---------- */
const withDead = new Map();
withDead.set('tok-hidup-3', sessionOf('kec-purwadadi', future()));
withDead.set('tok-mati-2', sessionOf('kec-purwadadi', past()));
store.persistNow(withDead);
const written = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
assert.strictEqual(written.sessions.length, 1, 'yang mati tidak boleh ikut ditulis ke diska');
assert.strictEqual(written.sessions[0].token, 'tok-hidup-3', 'yang ditulis hanya yang hidup');

if (process.platform !== 'win32') {
  const mode = fs.statSync(storeFile).mode & 0o777;
  assert.strictEqual(mode, 0o600, 'berkas sesi harus ber-izin 0600 (memuat token & data pemakai)');
}

/* ---------- 6. server.js tersambung di lima titik ---------- */
const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
assert.ok(/const sessionStore = require\('\.\/lib\/session-store'\);/.test(server), 'server.js harus memuat penyimpan sesi');
assert.ok(/for \(const stored of sessionStore\.load\(\)\)/.test(server), 'sesi harus dimuat saat server mulai');
assert.ok(/sessionStore\.persistNow\(sessions\);/.test(server), 'login/logout harus menyimpan segera');
assert.ok(/sessionStore\.save\(sessions\);/.test(server), 'pergeseran TTL harus menyimpan berkala');
const persistCalls = server.match(/sessionStore\.persistNow\(sessions\);/g) || [];
assert.strictEqual(persistCalls.length, 2, 'persistNow harus dipanggil tepat dua kali: login dan logout');

/* ---------- 7. Berkas sesi tidak boleh pernah masuk repo ---------- */
const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
assert.ok(/^\/data\/$/m.test(gitignore), '.gitignore harus memuat /data/ supaya sesi tidak masuk repo');

/* ---------- 8. Skrip migrasi tidak meninggalkan sandi teks biasa setelah SUKSES ---------- */
const migrate = fs.readFileSync(path.join(ROOT, 'scripts', 'migrate-passwords.js'), 'utf8');
assert.ok(/fs\.rmSync\(backup, \{ force: true \}\)/.test(migrate), 'salinan pra-migrasi harus dihapus setelah sukses');
const catchIndex = migrate.indexOf('catch (error)');
const rmIndex = migrate.indexOf('fs.rmSync(backup');
assert.ok(catchIndex !== -1 && rmIndex > catchIndex, 'penghapusan harus SESUDAH blok gagal, supaya salinan tetap ada bila migrasi gagal');
assert.ok(/Migrasi GAGAL[\s\S]*disimpan di/.test(migrate), 'saat gagal, lokasi salinan harus diberitahukan');

/* ---------- Bersihkan ---------- */
fs.rmSync(sandbox, { recursive: true, force: true });

console.log('OK sesi bertahan lintas restart: tulis-baca setia · kedaluwarsa dibuang · berkas rusak aman · server.js tersambung di 5 titik · /data/ di-.gitignore · salinan sandi dihapus setelah migrasi sukses');
