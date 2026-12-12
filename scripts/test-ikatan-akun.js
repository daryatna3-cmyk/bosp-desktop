'use strict';
/* Uji tidak boleh menyentuh Supabase: kode ini mematikan wasit akun lintas perangkat. */
process.env.BOSP_AKUN_CLOUD = 'mati';

/*
 * test-ikatan-akun.js — uji ikatan akun, kode rilis sekolah, kode admin permanen,
 * backup wajib, submit paralel, pemakaian ulang, dan cakupan admin.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);
const { signReleaseCode } = require('../lib/device-release-code');
const proLicense = require('../lib/pro-license');
const localBackup = require('../lib/local-backup');
const adminRelease = require('../lib/admin-release-codes');

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-ikatan-${process.pid}`);
process.env.BOSP_APPDATA = TMP;
process.env.BOSP_DATA_DIR = path.join(TMP, 'data');
process.env.BOSP_TEMPLATE_DIR = path.join(TMP, 'template');
process.env.BOSP_BACKUP_DIR = path.join(TMP, 'backup');
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.BOSP_DEVICE_RELEASE_LEDGER = path.join(TMP, 'data', 'device-release-codes-used.json');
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
  const adminRelease = require('../lib/admin-release-codes');
  const adminCode = label => ({ 'Super admin': '98F3LDGGX7AW', 'Kab. Subang': 'BZV65Z3AA5MH', 'Kec. Binong': 'V4RRUBMB58C8', 'Kec. Purwadadi': 'CFZASYTSU26C', 'Kec. Ciasem': 'DX38PJN6MEMC' })[label];

  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-i', nama: 'Subang', nama_normalized: 'subang', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-i', kabupaten_id: 'kab-i', nama: 'Purwadadi', nama_normalized: 'purwadadi', created_at: now, updated_at: now } });
  for (const nomor of ['1', '2']) {
    await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-i' + nomor, npsn: '2023888' + nomor, nama_sekolah: 'SD IKAT ' + nomor, nama_normalized: 'sd ikat ' + nomor, kecamatan_id: 'kec-i', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
    await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-i' + nomor, username: 'ikat' + nomor + '@uji', password_hash: await hashPassword('SandiUji123'), role: 'SEKOLAH', school_id: 'sc-i' + nomor, active: 1, created_at: now, updated_at: now } });
  }
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-admin-i', username: 'admin@uji', password_hash: await hashPassword('AdminUji123'), role: 'SUPER_ADMIN', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-admin-kec-i', username: 'adminkec@uji', password_hash: await hashPassword('AdminKec123'), role: 'ADMIN_KECAMATAN', kecamatan_id: 'kec-i', kabupaten_id: 'kab-i', active: 1, created_at: now, updated_at: now } });
  const sekolahUji = await db.getSchoolByNpsn('20238881');
  const sekolahScope = { kecamatan: sekolahUji.kecamatan.nama, kabupaten: sekolahUji.kabupaten.nama, npsn: sekolahUji.npsn };
  const kodeKecamatanCocok = adminRelease.verifyAdminReleaseCodeForSchool('CFZASYTSU26C', sekolahScope);
  const kodeKecamatanLain = adminRelease.verifyAdminReleaseCodeForSchool('DX38PJN6MEMC', sekolahScope);
  check('kode admin kecamatan sekolah cocok diterima', kodeKecamatanCocok.ok === true);
  check('kode admin kecamatan lain ditolak', kodeKecamatanLain.ok === false);
  check('roster memuat 32 digest unik', adminRelease.ADMIN_CODES.length === 32 && adminRelease.ADMIN_CODES.every(item => /^[a-f0-9]{64}$/.test(item.digest)) && new Set(adminRelease.ADMIN_CODES.map(item => item.digest)).size === 32);
  const adminVerifyChecks = [
    adminRelease.verifyAdminReleaseCode(adminCode('Kec. Purwadadi'), { active: true, role: 'ADMIN_KECAMATAN', kecamatan_id: 'kec-i', kabupaten_id: 'kab-i' }, { kecamatan: 'Purwadadi', kabupaten: 'Subang' }).ok === true,
    adminRelease.verifyAdminReleaseCode(adminCode('Kec. Ciasem'), { active: true, role: 'ADMIN_KECAMATAN', kecamatan_id: 'kec-i', kabupaten_id: 'kab-i' }, { kecamatan: 'Purwadadi', kabupaten: 'Subang' }).ok === false,
    adminRelease.verifyAdminReleaseCode(adminCode('Kab. Subang'), { active: true, role: 'ADMIN_KABUPATEN' }, { kabupaten: 'Subang' }).ok === true,
    adminRelease.verifyAdminReleaseCode(adminCode('Super admin'), { active: true, role: 'SUPER_ADMIN' }, {}).ok === true
  ];
  check('scope kode admin sesuai kabupaten/kecamatan/super admin', adminVerifyChecks.every(Boolean));
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
  const payloadKodePro = JSON.stringify({ v: 1, npsn: '20238881', sampai: '2099-12-31', plan: 'PRO' });
  const kodeProUji = proLicense.b64urlEncode(Buffer.from(payloadKodePro)) + '.' + proLicense.b64urlEncode(crypto.sign(null, Buffer.from(payloadKodePro), privateKey));
  const verifyDeviceReleaseCodeAsTest = proLicense.verifyDeviceReleaseCode;
  proLicense.verifyDeviceReleaseCode = (kode, opsi) => verifyDeviceReleaseCodeAsTest(kode, { ...opsi, kunciPublik: publicKey });
  const backupCalls = [];
  const realBackup = localBackup.runBackup;
  const releaseLedger = path.join(TMP, 'data', 'device-release-codes-used.json');
  /* signReleaseCode sekarang MENOLAK kode yang masa berlakunya bukan 15 menit
   * (RELEASE_TTL_MS). Dulu uji membuat kode kedaluwarsa dengan cara mengirim
   * expiresAt di masa lalu — itu ditolak saat PENANDATANGANAN, bukan saat
   * verifikasi, sehingga uji gagal total. Kode kedaluwarsa kini dibuat dengan
   * issuedAt di masa lalu + selisih 15 menit yang sah. Dibetulkan 2026-12-06. */
  const releaseCode = (npsn, expiresAt = Date.now() + 15 * 60 * 1000, nonce = crypto.randomBytes(24).toString('base64url'), issuedAt = undefined) =>
    signReleaseCode(issuedAt ? { npsn, expiresAt, nonce, issuedAt } : { npsn, expiresAt, nonce }, privateKey);
  localBackup.runBackup = async (options) => {
    backupCalls.push({ binding: await ikatan.baca(), options });
    return { ok: true, created: true, dir: path.join(TMP, 'backup-test'), dbBytes: fs.statSync(process.env.BOSP_LOCAL_DB).size };
  };

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  console.log('[0] Akun admin tidak ikut ikatan perangkat (keputusan 2026-12-12)');
  await ikatan.lepas();
  const loginAdminUji = await call('POST', '/api/auth/login', { username: 'adminkec@uji', password: 'AdminKec123' });
  equal('login admin kecamatan di perangkat bebas tetap 200', loginAdminUji.status, 200);
  equal('akun admin TIDAK mengikat perangkat', await ikatan.baca(), null);
  check('peran admin dikenali modul ikatan',
    ikatan.peranAdmin({ role: 'ADMIN_KECAMATAN' }) === true && ikatan.peranAdmin({ role: 'SEKOLAH' }) === false);

  console.log('[1] Login pertama mengikat perangkat');
  equal('sebelum login belum terikat', await ikatan.baca(), null);
  const masuk1 = await call('POST', '/api/auth/login', { username: 'ikat1@uji', password: 'SandiUji123' });
  equal('login akun pertama 200', masuk1.status, 200);
  const setelah = await ikatan.baca();
  equal('perangkat terikat ke akun pertama', setelah && setelah.username, 'ikat1@uji');
  equal('nama sekolah tersimpan di ikatan', setelah && setelah.namaSekolah, 'SD IKAT 1');

  console.log('\n[1b] Admin tetap masuk di laptop yang sudah terikat akun sekolah');
  const adminDiLaptopSekolah = await call('POST', '/api/auth/login', { username: 'adminkec@uji', password: 'AdminKec123' });
  equal('admin masuk di perangkat terikat 200', adminDiLaptopSekolah.status, 200);
  const ikatanTetap = await ikatan.baca();
  equal('ikatan perangkat tidak berpindah ke admin', ikatanTetap && ikatanTetap.username, 'ikat1@uji');
  const adminSuperDiLaptopSekolah = await call('POST', '/api/auth/login', { username: 'admin@uji', password: 'AdminUji123' });
  equal('super admin juga masuk di perangkat terikat 200', adminSuperDiLaptopSekolah.status, 200);
  equal('ikatan masih milik akun sekolah sesudah super admin', (await ikatan.baca()).username, 'ikat1@uji');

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

  console.log('\n[6] Pelepasan ikatan sekolah: kode DEVICE_RELEASE dan kecocokan NPSN');
  process.env.BOSP_DESKTOP = '';
  const modeWebRelease = await call('POST', '/api/auth/release-device-binding', { kode: 'palsu' });
  equal('endpoint release menolak mode web', modeWebRelease.status, 404);
  process.env.BOSP_DESKTOP = '1';
  const statusPerangkat = await call('GET', '/api/auth/google-status');
  equal('status login memberi NPSN ikatan untuk admin', statusPerangkat.data && statusPerangkat.data.ikatan && statusPerangkat.data.ikatan.npsn, '20238881');
  /* Rute lama memang sudah tidak ada di server.js. Tetapi rute /api yang tidak
   * dikenal sekarang dijawab 401 (bukan 404) supaya daftar rute tidak bocor —
   * jadi menuntut angka 404 membuat uji merah padahal rutenya benar-benar hilang.
   * Sekarang diperiksa dua-duanya: tidak ada di sumber, dan tidak bisa dipakai.
   * Dibetulkan 2026-12-06. */
  check('endpoint permintaan lama sudah dihapus dari server.js',
    !fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8').includes('device-binding-release-request'));
  const ruteLama = await call('POST', '/api/auth/device-binding-release-request', {});
  check('endpoint permintaan lama tidak bisa dipakai',
    ruteLama.status !== 200 && !(ruteLama.data && ruteLama.data.ok === true), 'dapat ' + ruteLama.status);
  const challengeLama = await call('POST', '/api/auth/release-device-binding', { kode: releaseCode('20238881'), challenge: 'x' });
  equal('format challenge lama ditolak eksplisit', challengeLama.status, 400);
  const kodePalsu = await call('POST', '/api/auth/release-device-binding', { kode: 'palsu' });
  equal('kode asal-asalan ditolak', kodePalsu.status, 403);
  equal('kredensial admin lama tidak lagi diterima', (await call('POST', '/api/auth/release-device-binding', { username: 'admin@uji', password: 'AdminUji123' })).status, 400);
  const kodeProDitolak = await call('POST', '/api/auth/release-device-binding', { kode: kodeProUji });
  equal('kode aktivasi PRO ditolak sebagai kode pelepasan', kodeProDitolak.status, 403);
  const kodeNpsnLain = releaseCode('20238882');
  const pinjam = await call('POST', '/api/auth/release-device-binding', { kode: kodeNpsnLain });
  equal('kode untuk NPSN lain ditolak', pinjam.status, 403);
  const terbitKedaluwarsa = Date.now() - 60 * 60 * 1000;
  const kodeKedaluwarsa = releaseCode('20238881', terbitKedaluwarsa + 15 * 60 * 1000, undefined, terbitKedaluwarsa);
  const expiredRelease = await call('POST', '/api/auth/release-device-binding', { kode: kodeKedaluwarsa });
  equal('kode pelepasan kedaluwarsa ditolak', expiredRelease.status, 403);
  const kode = releaseCode('20238881');
  localBackup.runBackup = async () => ({ ok: false, created: false, error: 'uji gagal' });
  const backupFailedRelease = await call('POST', '/api/auth/release-device-binding', { kode });
  equal('backup gagal menggagalkan pelepasan', backupFailedRelease.status, 500);
  equal('ikatan tetap ada jika backup gagal', (await ikatan.baca()).username, 'ikat1@uji');
  equal('ledger tetap kosong jika backup gagal', fs.existsSync(releaseLedger) ? JSON.parse(fs.readFileSync(releaseLedger, 'utf8')).some(item => item.nonce === proLicense.uraiKode(kode).payload.nonce) : false, false);
  localBackup.runBackup = async (options) => {
    backupCalls.push({ binding: await ikatan.baca(), options });
    await new Promise(resolve => setTimeout(resolve, 150));
    return { ok: true, created: true, dir: path.join(TMP, 'backup-test'), dbBytes: fs.statSync(process.env.BOSP_LOCAL_DB).size };
  };
  const releasePromise = call('POST', '/api/auth/release-device-binding', { kode });
  await new Promise(resolve => setTimeout(resolve, 25));
  const concurrentReleasePromise = call('POST', '/api/auth/release-device-binding', { kode });
  const release = await releasePromise;
  const concurrentRelease = await concurrentReleasePromise;
  equal('submit paralel ditolak saat backup berjalan', concurrentRelease.status, 409);
  equal('kode sah melepas ikatan setelah backup', release.status, 200);
  equal('balasan menyatakan binding dilepas', release.data && release.data.released, true);
  check('backup disiapkan sebelum release', Boolean(release.data && release.data.backup && release.data.backup.dbBytes > 0));
  equal('backup dipanggil sebelum ikatan dilepas', backupCalls[0] && backupCalls[0].binding && backupCalls[0].binding.username, 'ikat1@uji');
  equal('ikatan perangkat kosong sesudah endpoint', await ikatan.baca(), null);
  const releaseUlang = await call('POST', '/api/auth/release-device-binding', { kode });
  /* Urutan pemeriksaan di server: 'belum terikat' (409) lebih dulu daripada
   * 'kode sudah dipakai' (410). Jadi percobaan ulang TEPAT sesudah pelepasan
   * memang 409 DEVICE_NOT_BOUND; replay yang sebenarnya diuji di bawah, sesudah
   * perangkat terikat ulang, dan di sana jawabannya 410. Dibetulkan 2026-12-06. */
  equal('percobaan ulang sesudah dilepas ditolak (perangkat belum terikat)', releaseUlang.status, 409);
  equal('kode penolakannya DEVICE_NOT_BOUND', releaseUlang.data && releaseUlang.data.code, 'DEVICE_NOT_BOUND');
  /* Ledger menyimpan nonce berawalan 'school:' (server.js: penggunaanKunci =
   * 'school:' + payload.nonce). Uji lama membandingkan nonce MENTAH sehingga
   * selalu false walau ledger-nya benar. Dibetulkan 2026-12-06. */
  const nonceKunci = 'school:' + proLicense.uraiKode(kode).payload.nonce;
  equal('nonce pemakaian tersimpan persisten di ledger', JSON.parse(fs.readFileSync(releaseLedger, 'utf8')).some(item => item.nonce === nonceKunci), true);
  const masukUlangUntukReplay = await call('POST', '/api/auth/login', { username: 'ikat1@uji', password: 'SandiUji123' });
  equal('akun lama bisa mengikat ulang sebelum uji replay lintas ikatan', masukUlangUntukReplay.status, 200);
  const replaySetelahRebind = await call('POST', '/api/auth/release-device-binding', { kode });
  equal('kode lama tetap ditolak setelah perangkat terikat ulang', replaySetelahRebind.status, 410);
  await ikatan.lepas();
  const masuk3 = await call('POST', '/api/auth/login', { username: 'ikat2@uji', password: 'SandiUji123' });
  equal('akun sekolah lain bisa login sesudah release', masuk3.status, 200);
  const baru = await ikatan.baca();
  equal('perangkat kini terikat akun kedua', baru && baru.username, 'ikat2@uji');


  db.close();
  localBackup.runBackup = realBackup;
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
