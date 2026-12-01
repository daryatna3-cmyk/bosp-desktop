'use strict';

/*
 * test-pro-bayar-online.js — pembayaran PRO dari desktop lewat Edge Function.
 *
 * Keputusan pemilik 2026-12-02: pemilih metode pembayaran Midtrans harus ada di desktop.
 * Kunci Midtrans tidak boleh ikut ke perangkat sekolah, jadi pesanan dibuatkan function
 * `pro-buat-pesanan` di Supabase; desktop hanya meneruskan NPSN + metode.
 *
 * Yang diuji dengan server function TIRUAN di localhost (tanpa jaringan luar):
 *   1. /api/pro/info melaporkan online = true saat URL function diatur.
 *   2. POST /api/pro/pesanan-online mengembalikan orderId + redirectUrl untuk dibuka di peramban.
 *   3. Baris pesanan PENDING tercatat lokal, sehingga popup tahu ada pembayaran menunggu.
 *   4. Kegagalan function diteruskan apa adanya (tidak dilaporkan sebagai sukses).
 *   5. Tanpa URL function, rute menolak 503 — bukan membuat pesanan palsu.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-bayaronline-${process.pid}`);
const PORT = '3193';
const PORT_FN = '3192';
const PORT_STATUS = '3191';
const base = 'http://127.0.0.1:' + PORT;

process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_WAJIB_PERSETUJUAN;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = PORT;
process.env.BOSP_PRO_PESANAN_URL = 'http://127.0.0.1:' + PORT_FN + '/pro-buat-pesanan';
process.env.BOSP_PRO_STATUS_URL = 'http://127.0.0.1:' + PORT_STATUS + '/pro-status';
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
  check(nama, JSON.stringify(dapat) === JSON.stringify(harus), 'dapat ' + JSON.stringify(dapat) + ', harus ' + JSON.stringify(harus));
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return 'scrypt$' + salt.toString('base64url') + '$' + Buffer.from(key).toString('base64url');
}

async function call(method, url, body, cookie) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (_) {}
  return { status: res.status, data, cookie: ((res.headers.getSetCookie && res.headers.getSetCookie()[0]) || '').split(';')[0] };
}

let jawabFn = null;
let muatanTerakhir = null;
const fnServer = http.createServer((req, res) => {
  let isi = '';
  req.on('data', c => isi += c);
  req.on('end', () => {
    try { muatanTerakhir = JSON.parse(isi || '{}'); } catch (_) { muatanTerakhir = null; }
    const { code, body } = jawabFn || { code: 500, body: { ok: false, code: 'UJI' } };
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  });
});
const statusServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, npsn: '20236666', plan: 'FREE', proUntil: null, aktif: false, akun: true }));
});

(async () => {
  await new Promise(r => fnServer.listen(Number(PORT_FN), '127.0.0.1', r));
  await new Promise(r => statusServer.listen(Number(PORT_STATUS), '127.0.0.1', r));
  fs.mkdirSync(path.join(TMP, 'data'), { recursive: true });
  const db = require('../lib/db-local');
  const now = new Date().toISOString();
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-b', nama: 'Kabupaten Bayar', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-b', kabupaten_id: 'kab-b', nama: 'Kecamatan Bayar', nama_normalized: 'kecamatan bayar', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-b', npsn: '20236666', nama_sekolah: 'SD UJI BAYAR', nama_normalized: 'sd uji bayar', kecamatan_id: 'kec-b', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-b', username: 'bayar@uji', password_hash: await hashPassword('Bayar123!'), role: 'SEKOLAH', school_id: 'sc-b', subscription_plan: 'FREE', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  const masuk = await call('POST', '/api/auth/login', { username: 'bayar@uji', password: 'Bayar123!' });
  equal('login sekolah', masuk.status, 200);
  const cookie = masuk.cookie;

  const info = await call('GET', '/api/pro/info', undefined, cookie);
  equal('pembayaran daring tersedia', info.data.online, true);
  equal('pemilih metode tersedia', Array.isArray(info.data.metode) && info.data.metode.length > 0, true);
  check('kunci Midtrans tidak ada di desktop', info.data.configured === false, String(info.data.configured));

  console.log('\n[1] Function mengembalikan pesanan');
  jawabFn = {
    code: 200,
    body: { ok: true, orderId: 'BOSP-PRO-20236666-UJI1', mode: 'sandbox', dpp: 149900, pajak: 16489, gross: 166389, bulan: 12, token: 'tok', redirectUrl: 'https://app.sandbox.midtrans.com/snap/v4/redirection/abc' }
  };
  const pesan = await call('POST', '/api/pro/pesanan-online', { metode: 'gopay' }, cookie);
  equal('pesanan daring dibuat', pesan.status, 200);
  equal('redirectUrl diteruskan', pesan.data.redirectUrl, 'https://app.sandbox.midtrans.com/snap/v4/redirection/abc');
  equal('metode diteruskan ke function', muatanTerakhir && muatanTerakhir.metode, 'gopay');
  equal('NPSN dari sesi, bukan isian pengguna', muatanTerakhir && muatanTerakhir.npsn, '20236666');

  const baris = await db.request('pro_orders', { npsn: 'eq.20236666', limit: '1' });
  equal('pesanan PENDING tercatat lokal', baris[0] && baris[0].status, 'PENDING');

  const info2 = await call('GET', '/api/pro/info', undefined, cookie);
  equal('popup tahu ada pembayaran menunggu', info2.data.terakhir && info2.data.terakhir.status, 'PENDING');

  console.log('\n[2] Function menolak');
  jawabFn = { code: 503, body: { ok: false, code: 'PRO_PAYMENT_NOT_CONFIGURED', error: 'Pembayaran belum siap: kunci Midtrans belum dipasang.' } };
  const gagalPesan = await call('POST', '/api/pro/pesanan-online', { metode: 'gopay' }, cookie);
  equal('kegagalan function bukan sukses', gagalPesan.status, 502);
  equal('alasan kegagalan diteruskan', gagalPesan.data.code, 'PRO_PAYMENT_NOT_CONFIGURED');

  console.log('\n[3] URL function belum diatur');
  delete process.env.BOSP_PRO_PESANAN_URL;
  delete process.env.BOSP_PRO_STATUS_URL;
  const tanpaUrl = await call('POST', '/api/pro/pesanan-online', { metode: 'gopay' }, cookie);
  equal('ditolak 503, bukan pesanan palsu', tanpaUrl.status, 503);
  equal('kode jelas', tanpaUrl.data.code, 'PRO_ONLINE_NOT_CONFIGURED');

  console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal.length);
  if (gagal.length) { gagal.forEach(g => console.log('  - ' + g)); process.exitCode = 1; }
  fnServer.close(); statusServer.close();
  setTimeout(() => process.exit(process.exitCode || 0), 150).unref();
})().catch((e) => {
  console.error('ERROR ' + e.message);
  try { fnServer.close(); statusServer.close(); } catch (_) {}
  process.exit(1);
});
