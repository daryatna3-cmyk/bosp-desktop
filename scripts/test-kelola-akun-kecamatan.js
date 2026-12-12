'use strict';
/*
 * scripts/test-kelola-akun-kecamatan.js — uji fitur "Kelola Akun" Admin Kecamatan
 * (usulan no. 4, keputusan pemilik: dipasang di akun admin kecamatan dan mengikuti
 * wilayahnya).
 *
 * Yang dijaga:
 *   1. Daftar akun hanya memuat sekolah di kecamatan admin yang login.
 *   2. Akun/pengajuan di kecamatan lain TIDAK bisa diubah — dijawab 404, bukan 403,
 *      supaya keberadaan akun kecamatan lain tidak bisa ditebak dari kode status.
 *   3. Setujui pengajuan membuat akun sekolah itu; tolak mengubah statusnya.
 *   4. Aktif/nonaktif dan sandi sementara bekerja, sandi sementara memaksa ganti sandi.
 *   5. Lepas ikatan menolak akun yang bukan pemilik ikatan perangkat ini.
 *   6. Role lain (sekolah) ditolak 403.
 *
 * Basis data & appdata SEMENTARA; port 3196; Supabase/akun-cloud dimatikan.
 * Jalankan: node scripts/test-kelola-akun-kecamatan.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);
const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.BOSP_TEST_PORT || 3196);
const BASE = 'http://127.0.0.1:' + PORT;

const DIR_DATA = path.join(ROOT, 'data');
try {
  for (const nama of fs.readdirSync(DIR_DATA)) {
    if (nama.startsWith('.tmp-kelola-akun-')) {
      try { fs.rmSync(path.join(DIR_DATA, nama), { recursive: true, force: true }); } catch (_) { /* masih terkunci */ }
    }
  }
} catch (_) { /* folder data belum ada */ }
const SANDI = fs.mkdtempSync(path.join(DIR_DATA, '.tmp-kelola-akun-'));
process.env.BOSP_LOCAL_DB = path.join(SANDI, 'kelola.db');
process.env.BOSP_APPDATA = path.join(SANDI, 'appdata');
process.env.BOSP_TEST_MODE = 'true';
process.env.BOSP_AKUN_CLOUD = 'mati';
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_WAJIB_PERSETUJUAN = 'false';
process.env.PORT = String(PORT);

let failures = 0;
function check(cond, label, detail) {
  console.log((cond ? 'PASS  ' : 'FAIL  ') + label + (detail ? ' :: ' + detail : ''));
  if (!cond) failures += 1;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
}

async function waitForServer(timeoutMs = 15000) {
  const mulai = Date.now();
  while (Date.now() - mulai < timeoutMs) {
    try {
      const res = await fetch(BASE + '/');
      if (res.status === 200) return;
    } catch (_) { /* belum siap */ }
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('server uji tidak siap dalam ' + timeoutMs + 'ms');
}

async function login(username, password) {
  const res = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const set = res.headers.get('set-cookie');
  return { status: res.status, cookie: set ? set.split(';')[0] : '' };
}

function panggil(cookie) {
  return async (method, url, body) => {
    const res = await fetch(BASE + url, {
      method,
      headers: Object.assign({ Cookie: cookie || '' }, body === undefined ? {} : { 'Content-Type': 'application/json' }),
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    let data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    return { status: res.status, data };
  };
}

(async () => {
  /* ---------- 1. Master wilayah & akun uji ---------- */
  const db = require('../lib/db-local');
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-ka', nama: 'Subang', nama_normalized: 'subang' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-a', kabupaten_id: 'kab-ka', nama: 'Purwadadi', nama_normalized: 'purwadadi' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-b', kabupaten_id: 'kab-ka', nama: 'Binong', nama_normalized: 'binong' } });
  const sekolahA = { id: 'sc-ka-a', npsn: '20233250', nama_sekolah: 'SD NEGERI SIDAMEKAR', nama_normalized: 'sd negeri sidamekar', kecamatan_id: 'kec-a', active: 1 };
  const sekolahB = { id: 'sc-ka-b', npsn: '20232589', nama_sekolah: 'SD NEGERI BANTAR', nama_normalized: 'sd negeri bantar', kecamatan_id: 'kec-b', active: 1 };
  const sekolahC = { id: 'sc-ka-c', npsn: '20230001', nama_sekolah: 'SD NEGERI MENUNGGU', nama_normalized: 'sd negeri menunggu', kecamatan_id: 'kec-a', active: 1 };
  for (const s of [sekolahA, sekolahB, sekolahC]) {
    await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: s });
  }

  const admin = { username: 'kec.purwadadi@test.local', password: 'AdminKec-123456' };
  const adminLain = { username: 'kec.binong@test.local', password: 'AdminKec-654321' };
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-admin-a', username: admin.username, password_hash: await hashPassword(admin.password), role: 'ADMIN_KECAMATAN', kecamatan_id: 'kec-a', kabupaten_id: 'kab-ka', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-admin-b', username: adminLain.username, password_hash: await hashPassword(adminLain.password), role: 'ADMIN_KECAMATAN', kecamatan_id: 'kec-b', kabupaten_id: 'kab-ka', active: 1 } });
  // Akun sekolah di wilayah A dan di wilayah B (untuk menguji batas wilayah).
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-sek-a', username: 'sidamekar@test.local', password_hash: await hashPassword('SekolahA-123456'), role: 'SEKOLAH', school_id: 'sc-ka-a', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-sek-b', username: 'bantar@test.local', password_hash: await hashPassword('SekolahB-123456'), role: 'SEKOLAH', school_id: 'sc-ka-b', active: 1 } });
  // Pengajuan menunggu: satu di wilayah A (harus bisa diputus), satu di wilayah B.
  await db.request('pendaftaran_menunggu', { on_conflict: 'id' }, { method: 'POST', body: { id: 'peng-a', npsn: '20230001', nama_sekolah: sekolahC.nama_sekolah, username: 'menunggu@test.local', password_hash: await hashPassword('Menunggu-123456'), nomor: '0001', kode_pengajuan: 'KA-0001', status: 'MENUNGGU', dibuat: new Date().toISOString() } });
  await db.request('pendaftaran_menunggu', { on_conflict: 'id' }, { method: 'POST', body: { id: 'peng-b', npsn: '20232589', nama_sekolah: sekolahB.nama_sekolah, username: 'bantar2@test.local', password_hash: await hashPassword('Menunggu-654321'), nomor: '0002', kode_pengajuan: 'KA-0002', status: 'MENUNGGU', dibuat: new Date().toISOString() } });

  require('../server.js');
  const bersihkan = () => {
    try { fs.rmSync(SANDI, { recursive: true, force: true }); } catch (_) { /* masih dipakai */ }
  };
  process.on('exit', bersihkan);

  try {
    await waitForServer();

    /* ---------- 2. Login admin kecamatan A ---------- */
    const masuk = await login(admin.username, admin.password);
    check(masuk.status === 200 && Boolean(masuk.cookie), 'Login Admin Kecamatan A berhasil', 'status ' + masuk.status);
    const api = panggil(masuk.cookie);
    /* Sejak 2026-12-12 akun admin TIDAK lagi mengikat perangkat saat login
     * (lib/ikatan-akun.js). Bagian 8 di bawah justru menguji "perangkat terikat
     * ke ADMIN, lalu akun sekolah meminta lepas" — jadi ikatannya dibuat
     * eksplisit di sini, bukan lagi sebagai efek samping login. */
    await require('../lib/ikatan-akun').ikat({
      id: 'u-admin-a',
      username: admin.username,
      role: 'ADMIN_KECAMATAN',
      kecamatanId: 'kec-a',
      kabupatenId: 'kab-ka'
    });

    /* ---------- 3. Daftar akun hanya wilayah sendiri ---------- */
    const daftar = await api('GET', '/api/kecamatan/akun');
    const teksDaftar = JSON.stringify(daftar.data || {});
    check(daftar.status === 200 && daftar.data && daftar.data.ok, 'GET /api/kecamatan/akun terbaca', 'status ' + daftar.status);
    check(daftar.data.jumlahSekolah === 2, 'hanya 2 sekolah di wilayah A yang terdaftar', 'dapat ' + (daftar.data && daftar.data.jumlahSekolah));
    check(teksDaftar.includes('SD NEGERI SIDAMEKAR'), 'sekolah wilayah A tampil');
    check(!teksDaftar.includes('SD NEGERI BANTAR'), 'sekolah wilayah B TIDAK tampil');
    check(daftar.data.menunggu === 1, 'pengajuan menunggu dihitung hanya untuk wilayah A', 'dapat ' + (daftar.data && daftar.data.menunggu));
    check(teksDaftar.includes('KA-0001') && !teksDaftar.includes('KA-0002'), 'kode pengajuan wilayah B tidak ikut');
    check(!/password_hash/.test(teksDaftar), 'hash sandi tidak boleh ikut terkirim ke peramban');

    /* ---------- 4. Batas wilayah pada aksi ---------- */
    const aktifB = await api('POST', '/api/kecamatan/akun/u-sek-b/aktif', { aktif: false });
    check(aktifB.status === 404, 'akun kecamatan lain TIDAK bisa dinonaktifkan (404)', 'status ' + aktifB.status);
    const setujuB = await api('POST', '/api/kecamatan/pengajuan/peng-b/setujui', {});
    check(setujuB.status === 404, 'pengajuan kecamatan lain TIDAK bisa disetujui (404)', 'status ' + setujuB.status);
    const sandiB = await api('POST', '/api/kecamatan/akun/u-sek-b/sandi-sementara', {});
    check(sandiB.status === 404, 'sandi sementara akun kecamatan lain ditolak (404)', 'status ' + sandiB.status);

    /* Akun B harus tetap aktif setelah percobaan di atas. */
    const barisB = (await db.request('users', { id: 'eq.u-sek-b', limit: '1' }))[0];
    check(barisB && Number(barisB.active) === 1, 'akun kecamatan B tidak berubah');

    /* ---------- 5. Aktif / nonaktif ---------- */
    const nonaktif = await api('POST', '/api/kecamatan/akun/u-sek-a/aktif', { aktif: false });
    check(nonaktif.status === 200 && nonaktif.data.akun.aktif === false, 'akun wilayah sendiri bisa dinonaktifkan', 'status ' + nonaktif.status);
    const barisA = (await db.request('users', { id: 'eq.u-sek-a', limit: '1' }))[0];
    check(barisA && Number(barisA.active) === 0, 'status akun tersimpan sebagai nonaktif');
    const aktifkan = await api('POST', '/api/kecamatan/akun/u-sek-a/aktif', { aktif: true });
    check(aktifkan.status === 200 && aktifkan.data.akun.aktif === true, 'akun bisa diaktifkan kembali');

    /* ---------- 6. Sandi sementara ---------- */
    const sandi = await api('POST', '/api/kecamatan/akun/u-sek-a/sandi-sementara', {});
    check(sandi.status === 200 && Boolean(sandi.data.sandiSementara), 'sandi sementara dibuat', 'status ' + sandi.status);
    check(/^Bosp-\d{4}-[A-Z]{4}$/.test(String(sandi.data.sandiSementara || '')), 'bentuk sandi sementara mudah dibacakan', String(sandi.data.sandiSementara));
    const sesudah = (await db.request('users', { id: 'eq.u-sek-a', limit: '1' }))[0];
    check(Number(sesudah.must_change_password) === 1, 'sekolah wajib mengganti sandi setelah masuk');
    /* Login sekolah dengan sandi sementara diuji di bagian 10: satu instalasi hanya
     * terikat satu akun, jadi perangkat harus dilepas dulu — dan pelepasan itu akan
     * merusak uji "lepas ikatan" di bagian 8 kalau dilakukan di sini. */

    /* ---------- 7. Setujui & tolak pengajuan ---------- */
    const setuju = await api('POST', '/api/kecamatan/pengajuan/peng-a/setujui', {});
    check(setuju.status === 200 && setuju.data.disetujui === true, 'pengajuan wilayah A disetujui', 'status ' + setuju.status);
    const akunBaru = await db.request('users', { school_id: 'eq.sc-ka-c', role: 'eq.SEKOLAH', limit: '1' });
    check(Array.isArray(akunBaru) && akunBaru.length === 1 && akunBaru[0].username === 'menunggu@test.local', 'akun sekolah benar-benar dibuat dari pengajuan');
    const pengajuanA = (await db.request('pendaftaran_menunggu', { id: 'eq.peng-a', limit: '1' }))[0];
    check(String(pengajuanA.status) === 'DISETUJUI', 'status pengajuan menjadi DISETUJUI');
    const setujuUlang = await api('POST', '/api/kecamatan/pengajuan/peng-a/setujui', {});
    check(setujuUlang.status === 409, 'pengajuan yang sudah diputus tidak bisa disetujui ulang (409)', 'status ' + setujuUlang.status);

    await db.request('pendaftaran_menunggu', { on_conflict: 'id' }, { method: 'POST', body: { id: 'peng-a2', npsn: '20233250', nama_sekolah: sekolahA.nama_sekolah, username: 'dua@test.local', password_hash: await hashPassword('Dua-123456'), nomor: '0003', kode_pengajuan: 'KA-0003', status: 'MENUNGGU', dibuat: new Date().toISOString() } });
    const tolak = await api('POST', '/api/kecamatan/pengajuan/peng-a2/tolak', { alasan: 'Data tidak lengkap' });
    check(tolak.status === 200 && tolak.data.ditolak === true, 'pengajuan bisa ditolak');
    const pengajuanTolak = (await db.request('pendaftaran_menunggu', { id: 'eq.peng-a2', limit: '1' }))[0];
    check(String(pengajuanTolak.status) === 'DITOLAK', 'status pengajuan menjadi DITOLAK');

    /* ---------- 8. Lepas ikatan hanya untuk akun yang mengikat perangkat ---------- */
    const lepasSalah = await api('POST', '/api/kecamatan/akun/u-sek-a/lepas-ikatan', {});
    check(lepasSalah.status === 409 && lepasSalah.data.code === 'IKATAN_AKUN_LAIN', 'lepas ikatan menolak akun yang bukan pemilik ikatan', 'status ' + lepasSalah.status);

    /* ---------- 9. Role lain ditolak ---------- */
    // Perangkat masih terikat ke admin; lepas dulu supaya akun sekolah bisa login.
    const ikatan = require('../lib/ikatan-akun');
    await ikatan.lepas();
    const masukSekolah2 = await login('bantar@test.local', 'SekolahB-123456');
    check(masukSekolah2.status === 200, 'akun sekolah bisa login setelah ikatan dilepas', 'status ' + masukSekolah2.status);
    const apiSekolah = panggil(masukSekolah2.cookie);
    const daftarSekolah = await apiSekolah('GET', '/api/kecamatan/akun');
    check(daftarSekolah.status === 403 && daftarSekolah.data.code === 'ROLE_FORBIDDEN', 'akun sekolah tidak boleh membuka Kelola Akun (403)', 'status ' + daftarSekolah.status);

    /* ---------- 10. Sandi sementara benar-benar bisa dipakai ---------- */
    await ikatan.lepas();
    const masukSekolah = await login('sidamekar@test.local', sandi.data.sandiSementara);
    check(masukSekolah.status === 200, 'sandi sementara bisa dipakai login sekolah', 'status ' + masukSekolah.status);

    const tanpaSesi = panggil('');
    const anonim = await tanpaSesi('GET', '/api/kecamatan/akun');
    check(anonim.status === 401, 'tanpa sesi ditolak 401', 'status ' + anonim.status);
  } catch (e) {
    console.error('ERROR:', e.message);
    failures += 1;
  } finally {
    bersihkan();
  }

  console.log(failures === 0 ? '\nHASIL: SEMUA PASS' : '\nHASIL: ' + failures + ' FAIL');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
