'use strict';

/*
 * test-ikatan-akun.js — uji aturan "satu instalasi satu akun".
 *
 * Yang diuji:
 *   1. Login pertama mengikat perangkat ke akun itu.
 *   2. Login akun lain ditolak 403 PERANGKAT_TERIKAT.
 *   3. Login ulang akun yang sama tetap boleh.
 *   4. Pendaftaran akun baru ditutup setelah ada ikatan.
 *   5. Setelah ikatan dilepas, akun lain boleh mengikat.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-ikatan-${process.pid}`);
process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = '3194';
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_API_RATE_LIMIT = '10000';
process.env.BOSP_BACKUP_DISABLED = 'true';
process.env.BOSP_DESKTOP = '1';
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

const base = 'http://127.0.0.1:3194';
async function call(method, url, body, cookie) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (_) {}
  return { status: res.status, data, cookie: ((res.headers.getSetCookie && res.headers.getSetCookie()[0]) || '').split(';')[0] };
}

(async () => {
  const db = require('../lib/db-local');
  const ikatan = require('../lib/ikatan-akun');
  const now = new Date().toISOString();

  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-i', nama: 'Kabupaten I', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-i', kabupaten_id: 'kab-i', nama: 'Kecamatan I', nama_normalized: 'kecamatan i', created_at: now, updated_at: now } });
  for (const nomor of ['1', '2']) {
    await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-i' + nomor, npsn: '2023888' + nomor, nama_sekolah: 'SD IKAT ' + nomor, nama_normalized: 'sd ikat ' + nomor, kecamatan_id: 'kec-i', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
    await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-i' + nomor, username: 'ikat' + nomor + '@uji', password_hash: await hashPassword('SandiUji123'), role: 'SEKOLAH', school_id: 'sc-i' + nomor, active: 1, created_at: now, updated_at: now } });
  }
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-admin-i', username: 'admin@uji', password_hash: await hashPassword('AdminUji123'), role: 'SUPER_ADMIN', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  console.log('[1] Login pertama mengikat perangkat');
  equal('sebelum login belum terikat', await ikatan.baca(), null);
  const masuk1 = await call('POST', '/api/auth/login', { username: 'ikat1@uji', password: 'SandiUji123' });
  equal('login akun pertama 200', masuk1.status, 200);
  const setelah = await ikatan.baca();
  equal('perangkat terikat ke akun pertama', setelah && setelah.username, 'ikat1@uji');
  equal('nama sekolah tersimpan di ikatan', setelah && setelah.namaSekolah, 'SD IKAT 1');

  console.log('\n[2] Akun lain ditolak');
  const masuk2 = await call('POST', '/api/auth/login', { username: 'ikat2@uji', password: 'SandiUji123' });
  equal('akun lain ditolak 403', masuk2.status, 403);
  equal('kode PERANGKAT_TERIKAT', masuk2.data && masuk2.data.code, 'PERANGKAT_TERIKAT');
  check('pesan menyebut akun terikat', /ikat1@uji/.test(String(masuk2.data && masuk2.data.error)));

  console.log('\n[3] Akun yang sama tetap boleh');
  const ulang = await call('POST', '/api/auth/login', { username: 'ikat1@uji', password: 'SandiUji123' });
  equal('login ulang 200', ulang.status, 200);

  console.log('\n[4] Pendaftaran akun baru ditutup');
  const daftar = await call('POST', '/api/auth/register', { npsn: '20238882', namaSekolah: 'SD IKAT 2', username: 'baru@uji', password: 'rahasia123' });
  equal('registrasi ditolak 403', daftar.status, 403);
  equal('kode REGISTRASI_DITUTUP', daftar.data && daftar.data.code, 'REGISTRASI_DITUTUP');

  console.log('\n[5] Halaman login menerima info ikatan');
  const status = await call('GET', '/api/auth/google-status');
  equal('status memuat ikatan', status.data && status.data.ikatan && status.data.ikatan.username, 'ikat1@uji');

  console.log('\n[6] Endpoint pemulihan dibatasi dan menolak non-admin');
  process.env.BOSP_DESKTOP = '';
  const modeWeb = await call('POST', '/api/auth/release-device-binding', { username: 'admin@uji', password: 'AdminUji123' });
  equal('endpoint pemulihan menolak mode web', modeWeb.status, 404);
  process.env.BOSP_DESKTOP = '1';
  const adminSalah = await call('POST', '/api/auth/release-device-binding', { username: 'ikat1@uji', password: 'SandiUji123' });
  equal('akun sekolah tidak berwenang melepas ikatan', adminSalah.status, 403);
  const sandiSalah = await call('POST', '/api/auth/release-device-binding', { username: 'admin@uji', password: 'salah' });
  equal('password admin salah ditolak', sandiSalah.status, 403);
  const adminValid = await call('POST', '/api/auth/release-device-binding', { username: 'admin@uji', password: 'AdminUji123' });
  equal('admin sah melepas ikatan setelah backup', adminValid.status, 200);
  equal('balasan menyatakan binding dilepas', adminValid.data && adminValid.data.released, true);
  check('backup disiapkan sebelum release', Boolean(adminValid.data && adminValid.data.backup && adminValid.data.backup.dbBytes > 0));
  equal('ikatan perangkat kosong sesudah endpoint', await ikatan.baca(), null);
  const masuk3 = await call('POST', '/api/auth/login', { username: 'ikat2@uji', password: 'SandiUji123' });
  equal('akun sekolah lain bisa login sesudah release', masuk3.status, 200);
  const baru = await ikatan.baca();
  equal('perangkat kini terikat akun kedua', baru && baru.username, 'ikat2@uji');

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
  console.error('[test-ikatan-akun] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
