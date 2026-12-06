'use strict';
/* Uji tidak boleh menyentuh Supabase: kode ini mematikan wasit akun lintas perangkat. */
process.env.BOSP_AKUN_CLOUD = 'mati';

/*
 * test-desktop-auth.js — uji otomatis Tahap 2 (login lokal + pembuangan fitur daring).
 *
 * Yang diuji:
 *   1. Adapter SQLite: verifikasi NPSN, registrasi + pembaruan master, kuota, reset email.
 *   2. HTTP in-process (port uji): /healthz, verifikasi, registrasi, login, sesi,
 *      scope sekolah, akun nonaktif, penolakan fitur daring.
 *
 * Basis data uji memakai berkas sementara (BOSP_LOCAL_DB) — data/bosp.db TIDAK disentuh.
 * Port uji 3199 — tidak menyalakan atau menghentikan server localhost:3100/3000.
 *
 * Jalankan:  node scripts/test-desktop-auth.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const { DatabaseSync } = require('node:sqlite');

const scryptAsync = promisify(crypto.scrypt);
const ROOT = path.resolve(__dirname, '..');
const TEST_PORT = Number(process.env.BOSP_TEST_PORT || 3199);
const TEST_DB = path.join(ROOT, 'data', `.tmp-test-auth-${process.pid}.db`);

process.env.BOSP_LOCAL_DB = TEST_DB;
// Uji memicu banyak login berurutan; batas laju dinaikkan khusus pengujian.
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_API_RATE_LIMIT = '10000';
// Jangan menyentuh %APPDATA%\\BOSP milik pengguna saat menguji.
process.env.BOSP_APPDATA = path.join(ROOT, 'data', '.tmp-test-appdata-' + process.pid);
process.env.PORT = String(TEST_PORT);
process.env.BOSP_ENFORCE_LIFETIME_QUOTA = 'false';
/* Jalur persetujuan Admin Kecamatan punya berkas uji sendiri
 * (scripts/test-persetujuan-akun.js). Berkas ini menguji autentikasi biasa, jadi
 * gerbang persetujuan dimatikan di sini supaya pendaftaran langsung membuat akun. */
process.env.BOSP_WAJIB_PERSETUJUAN = 'false';

let passed = 0;
const failures = [];

function check(name, condition, detail) {
  if (condition) {
    passed += 1;
    console.log('  PASS  ' + name);
  } else {
    failures.push(name + (detail ? ' :: ' + detail : ''));
    console.log('  FAIL  ' + name + (detail ? ' :: ' + detail : ''));
  }
}

function equal(name, actual, expected) {
  check(name, actual === expected, 'dapat ' + JSON.stringify(actual) + ', harus ' + JSON.stringify(expected));
}

async function verifyScrypt(password, stored) {
  const [, saltEncoded, keyEncoded] = String(stored || '').split('$');
  if (!saltEncoded || !keyEncoded) return false;
  const salt = Buffer.from(saltEncoded, 'base64url');
  const expected = Buffer.from(keyEncoded, 'base64url');
  const derived = await scryptAsync(String(password), salt, expected.length, { N: 16384, r: 8, p: 1 });
  return Buffer.from(derived).equals(expected);
}

async function main() {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);

  const db = require('../lib/db-local');
  const reset = require('../lib/local-admin-reset');
  /* Uji ini memerankan BEBERAPA akun bergantian pada satu instalasi, sedangkan
   * aplikasi desktop sejak lama mengikat instalasi ke akun pertama yang login
   * (lib/ikatan-akun.js). Tanpa melepas ikatan di antara bagian, akun berikutnya
   * ditolak 403 dan uji ini selalu merah — uji ini ditulis sebelum aturan itu ada.
   * Melepas ikatan di sini sah karena setiap bagian memang menguji skenario
   * perangkat berbeda. Dibetulkan 2026-12-06. */
  const ikatan = require('../lib/ikatan-akun');
  const lepasIkatan = () => ikatan.lepas();

  /* ---------- Siapkan master uji ---------- */
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-uji', nama: 'Subang' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-uji', kabupaten_id: 'kab-uji', nama: 'Kec. Uji', nama_normalized: 'uji' } });
  const schools = [
    { id: 'school-uji-1', npsn: '99990001', nama_sekolah: 'SD UJI SATU', nama_normalized: 'sd uji satu', status: 'Negeri', alamat: 'Jl. Uji 1', kecamatan_id: 'kec-uji', provinsi: 'Jawa Barat', nama_kepala: 'KEPALA LAMA', nip_kepala: '111', nama_bendahara: 'BENDAHARA LAMA', nip_bendahara: '222', active: 1 },
    { id: 'school-uji-2', npsn: '99990002', nama_sekolah: 'SD UJI DUA', nama_normalized: 'sd uji dua', status: 'Negeri', alamat: 'Jl. Uji 2', kecamatan_id: 'kec-uji', provinsi: 'Jawa Barat', nama_kepala: 'KEPALA DUA', nip_kepala: '333', nama_bendahara: 'BENDAHARA DUA', nip_bendahara: '444', active: 1 },
    { id: 'school-uji-3', npsn: '99990003', nama_sekolah: 'SD UJI TIGA', nama_normalized: 'sd uji tiga', status: 'Negeri', alamat: 'Jl. Uji 3', kecamatan_id: 'kec-uji', provinsi: 'Jawa Barat', nama_kepala: 'KEPALA TIGA', nip_kepala: '555', nama_bendahara: 'BENDAHARA TIGA', nip_bendahara: '666', active: 1 }
  ];
  for (const school of schools) {
    await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: school });
  }

  console.log('\n[1] Uji adapter basis data lokal');
  const identity = await db.verifySchoolIdentity('99990001', null);
  check('verifikasi NPSN valid', Boolean(identity) && identity.school.nama_sekolah === 'SD UJI SATU');
  equal('NPSN valid belum punya akun', identity.registered, false);
  check('verifikasi NPSN tidak dikenal', (await db.verifySchoolIdentity('00000000', null)) === null);
  check('verifikasi nama tidak cocok ditolak', (await db.verifySchoolIdentity('99990001', 'SD LAIN')) === null);

  const quota = await db.consumeLifetimeQuota('apa-saja', 'DOWNLOAD');
  check('kuota lokal selalu mengizinkan', Boolean(quota && quota[0] && quota[0].allowed === true));

  let resetEmailError = '';
  try { await db.createEmailResetRequest({}); } catch (error) { resetEmailError = error.message; }
  equal('reset email daring ditolak adapter', resetEmailError, 'OFFLINE_EMAIL_RESET_DISABLED');

  /* ---------- Server HTTP in-process ---------- */
  require('../server.js');
  await new Promise(resolve => setTimeout(resolve, 1200));
  const base = 'http://127.0.0.1:' + TEST_PORT;

  async function call(method, url, body, cookie) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (cookie) headers.Cookie = cookie;
    const response = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    let data = null;
    try { data = await response.json(); } catch (_) { data = null; }
    const setCookie = response.headers.getSetCookie ? response.headers.getSetCookie() : [];
    return { status: response.status, data, cookie: setCookie.map(item => item.split(';')[0]).join('; '), setCookies: setCookie };
  }

  console.log('\n[2] Uji HTTP: status server & fitur daring');
  const health = await call('GET', '/healthz');
  equal('healthz status', health.status, 200);
  equal('healthz mode', health.data.mode, 'desktop-offline');
  equal('healthz basis data siap', health.data.dbConfigured, true);
  equal('healthz Google nonaktif', health.data.googleLogin, false);
  equal('healthz Midtrans nonaktif', health.data.proPayment, false);
  equal('healthz kuota tidak dipaksakan', health.data.quotaEnforced, false);

  const googleStatus = await call('GET', '/api/auth/google-status');
  equal('google-status configured=false', googleStatus.data.configured, false);
  equal('google-status mode desktop', googleStatus.data.mode, 'desktop-offline');
  equal('google-status emailReset=false', googleStatus.data.emailReset, false);

  console.log('\n[3] Uji HTTP: verifikasi sekolah');
  const notFound = await call('POST', '/api/auth/verify-school', { npsn: '00000000' });
  equal('NPSN tidak terdaftar → 404', notFound.status, 404);
  equal('kode NPSN_NOT_REGISTERED', notFound.data.code, 'NPSN_NOT_REGISTERED');

  const ok = await call('POST', '/api/auth/verify-school', { npsn: '99990001' });
  equal('NPSN valid → 200', ok.status, 200);
  equal('data kepala dari master', ok.data.school.kepalaSekolah, 'KEPALA LAMA');
  equal('belum terdaftar', ok.data.registered, false);

  const mismatch = await call('POST', '/api/auth/verify-school', { npsn: '99990001', namaSekolah: 'SD UJI SALAH' });
  equal('nama tidak cocok → 409', mismatch.status, 409);
  equal('kode SCHOOL_IDENTITY_MISMATCH', mismatch.data.code, 'SCHOOL_IDENTITY_MISMATCH');

  const resetMode = await call('POST', '/api/auth/verify-school', { npsn: '99990001', mode: 'email-reset' });
  equal('mode email-reset → 503', resetMode.status, 503);
  equal('kode OFFLINE_FEATURE_DISABLED', resetMode.data.code, 'OFFLINE_FEATURE_DISABLED');

  const resetRequest = await call('POST', '/api/auth/email-reset-request', { npsn: '99990001', namaSekolah: 'SD UJI SATU', newEmail: 'baru@contoh.sch.id' });
  equal('pengajuan reset email → 503', resetRequest.status, 503);

  console.log('\n[4] Uji HTTP: registrasi akun');
  const shortPassword = await call('POST', '/api/auth/register', { npsn: '99990001', namaSekolah: 'SD UJI SATU', username: 'sekolah1', password: '123' });
  equal('password < 6 ditolak', shortPassword.status, 400);

  const registered = await call('POST', '/api/auth/register', {
    npsn: '99990001', namaSekolah: 'SD UJI SATU', username: 'sekolah1', password: 'rahasia123',
    kepalaSekolah: 'KEPALA BARU', nipKepala: '111-NEW', bendahara: 'BENDAHARA BARU', nipBendahara: '222-NEW'
  });
  equal('registrasi → 200', registered.status, 200);
  equal('registrasi langsung login', registered.data.authenticated, true);
  equal('role akun baru', registered.data.user.role, 'SEKOLAH');
  const schoolCookie = registered.cookie;

  const masterAfter = await db.getSchoolByNpsn('99990001');
  equal('master: nama kepala diperbarui', masterAfter.nama_kepala, 'KEPALA BARU');
  equal('master: NIP kepala diperbarui', masterAfter.nip_kepala, '111-NEW');
  equal('master: bendahara diperbarui', masterAfter.nama_bendahara, 'BENDAHARA BARU');
  equal('master: NIP bendahara diperbarui', masterAfter.nip_bendahara, '222-NEW');

  const storedUser = (await db.getUserByUsername('sekolah1')) || {};
  check('password disimpan sebagai hash scrypt', /^scrypt\$/.test(String(storedUser.password_hash)));
  check('password hash cocok dengan password asli', await verifyScrypt('rahasia123', storedUser.password_hash));

  await lepasIkatan();
  const duplicateSchool = await call('POST', '/api/auth/register', { npsn: '99990001', namaSekolah: 'SD UJI SATU', username: 'sekolah1b', password: 'rahasia123' });
  equal('sekolah sudah punya akun → 409', duplicateSchool.status, 409);

  const duplicateUsername = await call('POST', '/api/auth/register', { npsn: '99990002', namaSekolah: 'SD UJI DUA', username: 'sekolah1', password: 'rahasia123' });
  equal('username duplikat → 409', duplicateUsername.status, 409);
  equal('kode USERNAME_ALREADY_USED', duplicateUsername.data.code, 'USERNAME_ALREADY_USED');

  await lepasIkatan();
  /* Pendaftaran tanpa mengisi nama/NIP tidak boleh mengosongkan master. */
  const registered2 = await call('POST', '/api/auth/register', { npsn: '99990003', namaSekolah: 'SD UJI TIGA', username: 'sekolah3', password: 'rahasia123' });
  equal('registrasi tanpa data kepala → 200', registered2.status, 200);
  const master3 = await db.getSchoolByNpsn('99990003');
  equal('master lama dipertahankan (kepala)', master3.nama_kepala, 'KEPALA TIGA');
  equal('master lama dipertahankan (NIP bendahara)', master3.nip_bendahara, '666');

  console.log('\n[5] Uji HTTP: login, sesi, dan scope');
  const meOk = await call('GET', '/api/auth/me', undefined, schoolCookie);
  equal('sesi hasil registrasi aktif', meOk.status, 200);
  equal('user sesi = sekolah1', meOk.data.user.username, 'sekolah1');

  const wrongPassword = await call('POST', '/api/auth/login', { username: 'sekolah1', password: 'salah-total' });
  equal('password salah → 401', wrongPassword.status, 401);

  const unknownUser = await call('POST', '/api/auth/login', { username: 'tidak-ada', password: 'apa-saja' });
  equal('user tidak dikenal → 401', unknownUser.status, 401);

  await lepasIkatan(); // perangkat terakhir terikat ke sekolah3 dari bagian [4]
  const loginOk = await call('POST', '/api/auth/login', { username: 'sekolah1', password: 'rahasia123' });
  equal('login ulang tanpa logout → 200 (ambil alih sesi desktop)', loginOk.status, 200);
  equal('role saat login', loginOk.data.user.role, 'SEKOLAH');
  equal('npsn saat login', loginOk.data.user.npsn, '99990001');

  const scopeForbidden = await call('GET', '/api/school/editor-dataset?npsn=99990002', undefined, loginOk.cookie);
  equal('akses NPSN lain → 403', scopeForbidden.status, 403);
  equal('kode SCHOOL_SCOPE_FORBIDDEN', scopeForbidden.data.code, 'SCHOOL_SCOPE_FORBIDDEN');

  const adminAsSchool = await call('GET', '/api/admin/email-reset-requests', undefined, loginOk.cookie);
  equal('akun sekolah ke rute admin → 403', adminAsSchool.status, 403);

  /* Akun nonaktif */
  await db.request('users', { username: 'eq.sekolah1' }, { method: 'PATCH', body: { active: 0 } });
  const inactive = await call('POST', '/api/auth/login', { username: 'sekolah1', password: 'rahasia123' });
  equal('akun nonaktif ditolak', inactive.status, 401);
  await db.request('users', { username: 'eq.sekolah1' }, { method: 'PATCH', body: { active: 1 } });

  console.log('\n[6] Uji admin lokal (jalur reset-password.txt)');
  const resetFile = path.join(ROOT, 'data', `.tmp-reset-${process.pid}.txt`);
  fs.writeFileSync(resetFile, '# akun admin uji\nadminuji|adminkuat123|SUPER_ADMIN\n', 'utf8');
  const applied = await reset.applyOnStartup({ file: resetFile });
  check('berkas reset diproses', applied.applied === true);
  check('berkas reset diganti nama', Boolean(applied.appliedFile) && fs.existsSync(applied.appliedFile));
  if (applied.appliedFile && fs.existsSync(applied.appliedFile)) fs.unlinkSync(applied.appliedFile);

  await lepasIkatan();
  const adminLogin = await call('POST', '/api/auth/login', { username: 'adminuji', password: 'adminkuat123' });
  equal('login admin lokal → 200', adminLogin.status, 200);
  equal('role admin lokal', adminLogin.data.user.role, 'SUPER_ADMIN');
  const adminRoute = await call('GET', '/api/admin/email-reset-requests', undefined, adminLogin.cookie);
  equal('rute admin terbuka untuk SUPER_ADMIN', adminRoute.status, 200);

  await lepasIkatan();
  const resetAgain = await call('POST', '/api/auth/register', { npsn: '99990002', namaSekolah: 'SD UJI DUA', username: 'sekolah2', password: 'rahasia123' });
  equal('sekolah kedua tetap bisa mendaftar', resetAgain.status, 200);

  console.log('\n[9] Login lewat email tertaut (akun hasil tautan Google)');
  await lepasIkatan();
  const { scrypt } = require('crypto');
  const { promisify } = require('util');
  const scryptAsync = promisify(scrypt);
  const garam = require('crypto').randomBytes(16);
  const kunci = await scryptAsync('rahasia123', garam, 64, { N: 16384, r: 8, p: 1 });
  const hashAlias = 'scrypt$' + garam.toString('base64url') + '$' + Buffer.from(kunci).toString('base64url');

  // Akun yang sudah ditautkan ke Google: username lama diganti email, dan di desktop
  // OAuth mati — jadi email itu harus bisa dipakai sebagai nama masuk.
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-alias', username: 'alias.satu@gmail.com', google_email: 'alias.satu@gmail.com', password_hash: hashAlias, role: 'SUPER_ADMIN', active: 1 } });

  const lewatEmail = await call('POST', '/api/auth/login', { username: 'alias.satu@gmail.com', password: 'rahasia123' });
  equal('login pakai email tertaut diterima', lewatEmail.status, 200);
  equal('akun yang sama terbuka', lewatEmail.data && lewatEmail.data.user && lewatEmail.data.user.username, 'alias.satu@gmail.com');

  const emailSalah = await call('POST', '/api/auth/login', { username: 'alias.satu@gmail.com', password: 'salah-total' });
  equal('email benar + sandi salah tetap 401', emailSalah.status, 401);

  const hurufBesar = await call('POST', '/api/auth/login', { username: 'ALIAS.SATU@GMAIL.COM', password: 'rahasia123' });
  equal('email tidak peka huruf besar/kecil', hurufBesar.status, 200);

  // Username lama yang tidak lagi terdaftar memang harus gagal — ini yang membuat
  // pengguna merasa "akun lama hilang" setelah menautkan Google.
  const namaLama = await call('POST', '/api/auth/login', { username: 'alias.satu', password: 'rahasia123' });
  equal('username sebelum tautan sudah tidak ada', namaLama.status, 401);

  console.log('\n[10] Ingat saya mengubah umur sesi');
  const tanpaIngat = await call('POST', '/api/auth/login', { username: 'alias.satu@gmail.com', password: 'rahasia123' });
  const cookieBiasa = (tanpaIngat.setCookies || []).join(' ');
  check('tanpa centang: sesi 7 hari', /Max-Age=604800/.test(cookieBiasa), cookieBiasa);

  const denganIngat = await call('POST', '/api/auth/login', { username: 'alias.satu@gmail.com', password: 'rahasia123', remember: true });
  const cookieIngat = (denganIngat.setCookies || []).join(' ');
  check('dengan centang: sesi 30 hari', /Max-Age=2592000/.test(cookieIngat), cookieIngat);
  check('cookie tetap HttpOnly', /HttpOnly/i.test(cookieIngat), cookieIngat);

  console.log('\n==================================================');
  console.log('LULUS: ' + passed + ' pemeriksaan');
  if (failures.length) {
    console.log('GAGAL: ' + failures.length + ' pemeriksaan');
    for (const item of failures) console.log('  - ' + item);
  }
  console.log('==================================================');

  try { db.close(); } catch (_) {}
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  process.exit(failures.length ? 1 : 0);
}

main().catch(error => {
  console.error('[test-desktop-auth] gagal total:', error);
  try { if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB); } catch (_) {}
  process.exit(1);
});
