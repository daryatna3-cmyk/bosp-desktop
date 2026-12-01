'use strict';

/*
 * test-pro-cek-status.js — tombol "Cek status pembayaran" sebagai JALUR AKTIVASI.
 *
 * Keputusan pemilik 2026-12-01: pembayaran dilakukan di halaman paket web, dan tombol
 * "Cek status pembayaran" di aplikasi desktop yang mengaktifkan paket begitu pembayaran
 * terkonfirmasi — tanpa menutup aplikasi.
 *
 * Kenapa perlu diuji: rute /api/pro/sinkron dulu menolak lebih awal kalau kunci Midtrans
 * tidak ada di desktop (503), dan hanya memeriksa pesanan LOKAL. Pembayaran lewat web tidak
 * meninggalkan pesanan lokal, jadi tombol ini tidak akan pernah mengaktifkan apa pun.
 *
 * Yang diuji di sini, dengan server status PALSU di localhost (tanpa jaringan luar):
 *   1. Server menyatakan PRO → tombol mengaktifkan paket dan menulisnya ke basis data lokal.
 *   2. /api/auth/me ikut melaporkan aktif (tanpa menutup aplikasi).
 *   3. Server kemudian menyatakan FREE → PRO lokal TIDAK diturunkan.
 *   4. Server tidak bisa dihubungi → tidak ada yang berubah, dan jawabannya jujur.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-cekstatus-${process.pid}`);
const PORT = '3198';
const PORT_STATUS = '3199';
const base = 'http://127.0.0.1:' + PORT;

process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_WAJIB_PERSETUJUAN;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = PORT;
process.env.BOSP_PRO_STATUS_URL = 'http://127.0.0.1:' + PORT_STATUS + '/status';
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

/* Server status palsu. `jawab` bisa diganti per langkah supaya tiap keadaan bisa diuji. */
let jawab = null;
const statusServer = http.createServer((req, res) => {
  if (!jawab) { res.writeHead(500); res.end('{}'); return; }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(jawab));
});

(async () => {
  await new Promise(resolve => statusServer.listen(Number(PORT_STATUS), '127.0.0.1', resolve));
  fs.mkdirSync(path.join(TMP, 'data'), { recursive: true });
  const db = require('../lib/db-local');
  const now = new Date().toISOString();
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-c', nama: 'Kabupaten Cek', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-c', kabupaten_id: 'kab-c', nama: 'Kecamatan Cek', nama_normalized: 'kecamatan cek', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-c', npsn: '20237777', nama_sekolah: 'SD UJI CEK', nama_normalized: 'sd uji cek', kecamatan_id: 'kec-c', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-c', username: 'cek@uji', password_hash: await hashPassword('Cek12345!'), role: 'SEKOLAH', school_id: 'sc-c', subscription_plan: 'FREE', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  const masuk = await call('POST', '/api/auth/login', { username: 'cek@uji', password: 'Cek12345!' });
  equal('login sekolah', masuk.status, 200);
  const cookie = masuk.cookie;

  const info = await call('GET', '/api/pro/info', undefined, cookie);
  equal('desktop: kunci Midtrans tidak ada', info.data.configured, false);
  equal('desktop: tombol cek status ditawarkan', info.data.statusUrl, true);

  console.log('\n[1] Server menyatakan PRO');
  const sampai = new Date(Date.now() + 365 * 86400000).toISOString();
  jawab = { ok: true, npsn: '20237777', plan: 'PRO', proUntil: sampai, aktif: true, akun: true };
  const sinkron = await call('POST', '/api/pro/sinkron', {}, cookie);
  equal('cek status berhasil', sinkron.status, 200);
  equal('paket dinyatakan aktif', sinkron.data.aktif, true);
  equal('sumber jawaban: server', sinkron.data.sumber, 'server');

  const saya = await call('GET', '/api/auth/me', undefined, cookie);
  equal('status PRO terbaca aplikasi tanpa restart', saya.data.pro && saya.data.pro.aktif, true);

  const baris = await db.request('users', { id: 'eq.u-c', limit: '1' });
  equal('basis data lokal diperbarui', baris[0].subscription_plan, 'PRO');

  console.log('\n[2] Server kemudian menyatakan FREE');
  jawab = { ok: true, npsn: '20237777', plan: 'FREE', proUntil: null, aktif: false, akun: true };
  const turun = await call('POST', '/api/pro/sinkron', {}, cookie);
  equal('PRO tidak diturunkan oleh jawaban FREE', turun.data.aktif, true);
  const baris2 = await db.request('users', { id: 'eq.u-c', limit: '1' });
  equal('tanggal PRO lokal tidak dipendekkan', baris2[0].pro_until, sampai);

  console.log('\n[3] Server tidak bisa dihubungi');
  jawab = null;
  const putus = await call('POST', '/api/pro/sinkron', {}, cookie);
  equal('tidak menjadi galat 5xx', putus.status, 200);
  equal('PRO yang sudah ada tetap berlaku', putus.data.aktif, true);

  console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal.length);
  if (gagal.length) {
    gagal.forEach(g => console.log('  - ' + g));
    process.exitCode = 1;
  }
  statusServer.close();
  setTimeout(() => process.exit(process.exitCode || 0), 150).unref();
})().catch((e) => {
  console.error('ERROR ' + e.message);
  try { statusServer.close(); } catch (_) {}
  process.exit(1);
});
