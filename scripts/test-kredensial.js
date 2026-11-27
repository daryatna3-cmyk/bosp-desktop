'use strict';

/*
 * test-kredensial.js — uji penyimpanan sandi lokal (isi otomatis halaman login).
 *
 * Yang diuji:
 *   1. Enkripsi/dekripsi bolak-balik, ciphertext berbeda tiap simpan.
 *   2. Sandi TIDAK muncul sebagai teks asli di berkas basis data.
 *   3. Sandi yang diubah (tamper) gagal dibuka → dianggap tidak ada.
 *   4. Lewat HTTP: simpan → terbaca di halaman login → hapus.
 *   5. Permintaan dari situs lain (header Origin) ditolak.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-kredensial-${process.pid}`);
process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = '3195';
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_API_RATE_LIMIT = '10000';
process.env.BOSP_BACKUP_DISABLED = 'true';
process.chdir(ROOT);

let lulus = 0;
const gagal = [];
function check(nama, kondisi, detail) {
  if (kondisi) { lulus += 1; console.log('  PASS  ' + nama); }
  else { gagal.push(nama + (detail ? ' :: ' + detail : '')); console.log('  FAIL  ' + nama + (detail ? ' :: ' + detail : '')); }
}
function equal(nama, dapat, harus) {
  check(nama, dapat === harus, 'dapat ' + JSON.stringify(dapat) + ', harus ' + JSON.stringify(harus));
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return 'scrypt$' + salt.toString('base64url') + '$' + Buffer.from(key).toString('base64url');
}

const base = 'http://127.0.0.1:3195';
async function call(method, url, body, cookie, extra) {
  const headers = Object.assign({}, extra || {});
  if (body) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (_) {}
  return { status: res.status, data, cookie: ((res.headers.getSetCookie && res.headers.getSetCookie()[0]) || '').split(';')[0] };
}

(async () => {
  const db = require('../lib/db-local');
  const kred = require('../lib/kredensial-lokal');

  console.log('[1] Enkripsi sandi');
  const sandi = 'RahasiaSekali123';
  const a = kred.enkripsi(sandi);
  const b = kred.enkripsi(sandi);
  check('format v1', a.startsWith('v1:'), a.slice(0, 12));
  check('ciphertext berbeda tiap simpan', a !== b);
  equal('dekripsi mengembalikan sandi', kred.dekripsi(a), sandi);
  check('teks asli tidak ada di ciphertext', !a.includes(sandi));

  console.log('\n[2] Simpan & baca lewat adapter');
  await kred.simpan('uji@sekolah', sandi);
  const hasil = await kred.ambil();
  equal('username terbaca', hasil && hasil.username, 'uji@sekolah');
  equal('sandi terbaca', hasil && hasil.password, sandi);

  const berkasDb = path.join(TMP, 'data', 'bosp.db');
  const isiDb = fs.readFileSync(berkasDb);
  check('sandi tidak tersimpan sebagai teks asli di berkas db', isiDb.indexOf(Buffer.from(sandi, 'utf8')) === -1);

  console.log('\n[3] Data diubah (tamper)');
  const baris = await db.request('kredensial_lokal', { username: 'eq.uji@sekolah' });
  const rusak = String(baris[0].secret).slice(0, -4) + 'AAAA';
  await db.request('kredensial_lokal', { username: 'eq.uji@sekolah' }, { method: 'PATCH', body: { secret: rusak } });
  equal('sandi rusak dianggap tidak ada', await kred.ambil(), null);

  console.log('\n[4] Lewat HTTP');
  const now = new Date().toISOString();
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-k', nama: 'Kabupaten K', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-k', kabupaten_id: 'kab-k', nama: 'Kecamatan K', nama_normalized: 'kecamatan k', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-k', npsn: '20239999', nama_sekolah: 'SD UJI KREDENSIAL', nama_normalized: 'sd uji kredensial', kecamatan_id: 'kec-k', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-k', username: 'kred@uji', password_hash: await hashPassword('SandiUji123'), role: 'SEKOLAH', school_id: 'sc-k', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  const masuk = await call('POST', '/api/auth/login', { username: 'kred@uji', password: 'SandiUji123' });
  equal('login', masuk.status, 200);
  const cookie = masuk.cookie;

  const sebelum = await call('GET', '/api/auth/kredensial');
  equal('sebelum disimpan: belum ada', sebelum.data.tersimpan, false);

  const simpan = await call('POST', '/api/auth/simpan-password', { aktif: true, password: 'SandiUji123' }, cookie);
  equal('simpan berhasil', simpan.status, 200);

  const sesudah = await call('GET', '/api/auth/kredensial');
  equal('terbaca di halaman login', sesudah.data.tersimpan, true);
  equal('username benar', sesudah.data.username, 'kred@uji');
  equal('sandi benar', sesudah.data.password, 'SandiUji123');

  const asing = await call('GET', '/api/auth/kredensial', undefined, undefined, { Origin: 'https://situs-jahat.example' });
  equal('permintaan dari situs lain ditolak', asing.status, 403);

  const hapus = await call('POST', '/api/auth/simpan-password', { aktif: false }, cookie);
  equal('hapus berhasil', hapus.status, 200);
  const kosong = await call('GET', '/api/auth/kredensial');
  equal('setelah dihapus: tidak ada', kosong.data.tersimpan, false);

  db.close();
  fs.rmSync(TMP, { recursive: true, force: true });

  console.log('\n==================================================');
  console.log('LULUS: ' + lulus + ' pemeriksaan');
  if (gagal.length) {
    console.log('GAGAL: ' + gagal.length + ' pemeriksaan');
    for (const g of gagal) console.log('  - ' + g);
  }
  console.log('==================================================');
  process.exit(gagal.length ? 1 : 0);
})().catch(error => {
  console.error('[test-kredensial] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
