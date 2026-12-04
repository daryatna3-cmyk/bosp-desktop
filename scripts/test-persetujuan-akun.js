'use strict';
/* Uji tidak boleh menyentuh Supabase: kode ini mematikan wasit akun lintas perangkat. */
process.env.BOSP_AKUN_CLOUD = 'mati';

/*
 * test-persetujuan-akun.js — uji jalur persetujuan pendaftaran oleh Admin Kecamatan.
 *
 * Keputusan pemilik 2026-12-01: pendaftaran akun sekolah harus disetujui Admin Kecamatan.
 * Persetujuan dibuat luring sebagai kode bertanda tangan, pola yang sama dengan kode PRO.
 *
 * Yang diuji:
 *   1. Kode pengajuan: bentuk, pembacaan ulang, dan penolakan bentuk yang salah.
 *   2. Kode persetujuan: sah diterima; NPSN lain, nomor pengajuan lain, kedaluwarsa,
 *      isi diubah, kode tujuan lain, dan kode asal-asalan ditolak dengan alasan tepat.
 *   3. Lewat HTTP: mendaftar tidak membuat akun (202 + kode pengajuan), login ditolak
 *      dengan PENDAFTARAN_MENUNGGU, kode salah ditolak, kode sah membuat akun.
 *
 * Butuh kunci privat di %APPDATA%\BOSP\kunci-pro\privat.pem. Kalau tidak ada, bagian
 * yang menandatangani dilewati dengan catatan.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);
const { b64urlEncode, b64urlDecode } = require('../lib/pro-license');
const persetujuan = require('../lib/persetujuan-akun');

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-persetujuan-${process.pid}`);
const KUNCI_PRIVAT = path.join(process.env.APPDATA || '', 'BOSP', 'kunci-pro', 'privat.pem');
const PORT = '3197';
const base = 'http://127.0.0.1:' + PORT;

process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_WAJIB_PERSETUJUAN;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = PORT;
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

(async () => {
  console.log('[1] Kode pengajuan');
  const nomor = persetujuan.buatNomorPengajuan();
  equal('nomor pengajuan 8 karakter', nomor.length, 8);
  check('nomor memakai huruf/angka yang tidak mudah tertukar', /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(nomor), nomor);
  const kodeAju = persetujuan.formatKodePengajuan('20233250', nomor);
  equal('bentuk kode pengajuan', kodeAju, 'AJU-20233250-' + nomor);
  equal('kode pengajuan dibaca ulang', persetujuan.uraiKodePengajuan(kodeAju).npsn, '20233250');
  equal('kode pengajuan huruf kecil diterima', persetujuan.uraiKodePengajuan(kodeAju.toLowerCase()).nomor, nomor);
  equal('kode pengajuan berspasi diterima', persetujuan.uraiKodePengajuan(' AJU-20233250-' + nomor + ' ').ok, true);
  equal('kode pengajuan asal-asalan ditolak', persetujuan.uraiKodePengajuan('AJU-2023-ABC').kodeAlasan, 'PENGAJUAN_TIDAK_VALID');
  equal('kode pengajuan kosong ditolak', persetujuan.uraiKodePengajuan('   ').kodeAlasan, 'PENGAJUAN_KOSONG');

  if (!fs.existsSync(KUNCI_PRIVAT)) {
    console.log('\n  LEWATI bagian tanda tangan: kunci privat tidak ada di ' + KUNCI_PRIVAT);
    console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal.length);
    if (gagal.length) { gagal.forEach(g => console.log('  - ' + g)); process.exitCode = 1; }
    return;
  }

  console.log('\n[2] Kode persetujuan');
  const kunci = crypto.createPrivateKey(fs.readFileSync(KUNCI_PRIVAT, 'utf8'));
  const sekarang = Date.now();
  const kodeSah = persetujuan.signKodePersetujuan({ npsn: '20233250', nomor, issuedAt: sekarang, expiresAt: sekarang + 14 * 86400000 }, kunci);

  const hasilSah = persetujuan.verifyKodePersetujuan(kodeSah, { npsn: '20233250', nomor });
  check('kode persetujuan sah diterima', hasilSah.ok === true, JSON.stringify(hasilSah));
  equal('sisa hari dilaporkan', hasilSah.sisaHari, 13);
  equal('kode untuk NPSN lain ditolak', persetujuan.verifyKodePersetujuan(kodeSah, { npsn: '20232589', nomor }).kodeAlasan, 'KODE_NPSN_LAIN');
  equal('kode untuk pengajuan lain ditolak', persetujuan.verifyKodePersetujuan(kodeSah, { npsn: '20233250', nomor: 'ZZZZZZZZ' }).kodeAlasan, 'KODE_PENGAJUAN_LAIN');

  const kedaluwarsa = persetujuan.signKodePersetujuan({ npsn: '20233250', nomor, issuedAt: sekarang - 30 * 86400000, expiresAt: sekarang - 86400000 }, kunci);
  equal('kode kedaluwarsa ditolak', persetujuan.verifyKodePersetujuan(kedaluwarsa, { npsn: '20233250', nomor }).kodeAlasan, 'KODE_KEDALUWARSA');

  const [depan, belakang] = kodeSah.split('.');
  const isi = JSON.parse(b64urlDecode(depan).toString('utf8'));
  isi.npsn = '20232589';
  const diubah = b64urlEncode(Buffer.from(JSON.stringify(isi), 'utf8')) + '.' + belakang;
  equal('isi kode diubah ditolak', persetujuan.verifyKodePersetujuan(diubah, { npsn: '20232589', nomor }).kodeAlasan, 'KODE_TIDAK_SAH');

  const kodePro = persetujuan.signKodePersetujuan({ npsn: '20233250', nomor, issuedAt: sekarang, expiresAt: sekarang + 86400000 }, kunci);
  equal('kode persetujuan tidak bisa dipakai sebagai kode PRO', require('../lib/pro-license').verifyKode(kodePro, { npsn: '20233250' }).ok, false);
  equal('kode asal-asalan ditolak', persetujuan.verifyKodePersetujuan('ABC-123', { npsn: '20233250', nomor }).kodeAlasan, 'KODE_TIDAK_VALID');
  equal('kode kosong ditolak', persetujuan.verifyKodePersetujuan('', {}).kodeAlasan, 'KODE_KOSONG');

  console.log('\n[3] Lewat HTTP');
  fs.mkdirSync(path.join(TMP, 'data'), { recursive: true });
  const db = require('../lib/db-local');
  const now = new Date().toISOString();
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-s', nama: 'Kabupaten Setuju', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-s', kabupaten_id: 'kab-s', nama: 'Kecamatan Binong', nama_normalized: 'kecamatan binong', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-s', npsn: '20239911', nama_sekolah: 'SD UJI SETUJU', nama_normalized: 'sd uji setuju', kecamatan_id: 'kec-s', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  const daftar = await call('POST', '/api/auth/register', {
    npsn: '20239911', namaSekolah: 'SD UJI SETUJU', username: 'setuju@uji', password: 'Setuju123!',
    kepalaSekolah: 'Kepala Uji', nipKepala: '196001011980011001', bendahara: 'Bendahara Uji', nipBendahara: '197001011990011002'
  });
  equal('mendaftar belum membuat akun (202)', daftar.status, 202);
  equal('status menunggu persetujuan', daftar.data.pending, true);
  check('kode pengajuan dikembalikan', /^AJU-20239911-[A-Z2-9]{8}$/.test(String(daftar.data.kodePengajuan || '')), String(daftar.data.kodePengajuan));

  const akunBelumAda = await db.request('users', { username: 'eq.setuju@uji', limit: '1' });
  equal('tidak ada baris users sebelum disetujui', akunBelumAda.length, 0);

  const masukDini = await call('POST', '/api/auth/login', { username: 'setuju@uji', password: 'Setuju123!' });
  equal('login sebelum disetujui ditolak 403', masukDini.status, 403);
  equal('alasan login: pendaftaran menunggu', masukDini.data.code, 'PENDAFTARAN_MENUNGGU');

  const daftarPengajuan = await call('GET', '/api/auth/pendaftaran-menunggu');
  equal('pengajuan terbaca ulang', daftarPengajuan.data.pending, true);
  const nomorTersimpan = String(daftarPengajuan.data.kodePengajuan).split('-')[2];

  const kodeSalah = await call('POST', '/api/auth/persetujuan', { kode: 'bukan-kode' });
  equal('kode persetujuan asal-asalan ditolak', kodeSalah.status, 400);

  const kodePengajuanLain = persetujuan.signKodePersetujuan({ npsn: '20239911', nomor: 'ZZZZZZZZ', issuedAt: Date.now(), expiresAt: Date.now() + 86400000 }, kunci);
  const salahPengajuan = await call('POST', '/api/auth/persetujuan', { kode: kodePengajuanLain });
  equal('kode untuk pengajuan lain ditolak', salahPengajuan.data.code, 'KODE_PENGAJUAN_LAIN');

  const kodeBenar = persetujuan.signKodePersetujuan({ npsn: '20239911', nomor: nomorTersimpan, issuedAt: Date.now(), expiresAt: Date.now() + 14 * 86400000 }, kunci);
  const setuju = await call('POST', '/api/auth/persetujuan', { kode: kodeBenar });
  equal('kode sah membuat akun', setuju.status, 200);
  equal('akun langsung masuk', setuju.data.authenticated, true);
  equal('NPSN akun benar', setuju.data.user && setuju.data.user.npsn, '20239911');

  const saya = await call('GET', '/api/auth/me', undefined, setuju.cookie);
  equal('sesi aktif setelah persetujuan', saya.status, 200);

  const barisPengajuan = await db.request('pendaftaran_menunggu', { npsn: 'eq.20239911', limit: '1' });
  equal('pengajuan ditandai DISETUJUI', barisPengajuan[0] && barisPengajuan[0].status, 'DISETUJUI');

  const ikatan = await db.request('ikatan_perangkat', {});
  equal('instalasi terikat ke akun baru', ikatan[0] && ikatan[0].username, 'setuju@uji');

  console.log('\nLULUS ' + lulus + ' · GAGAL ' + gagal.length);
  if (gagal.length) {
    gagal.forEach(g => console.log('  - ' + g));
    process.exitCode = 1;
  }
  /* Server tetap mendengarkan setelah pengujian, jadi proses harus ditutup sendiri —
   * kalau tidak, skrip ini menggantung sampai batas waktu. */
  setTimeout(() => process.exit(process.exitCode || 0), 150).unref();
})().catch((e) => {
  console.error('ERROR ' + e.message);
  process.exit(1);
});
