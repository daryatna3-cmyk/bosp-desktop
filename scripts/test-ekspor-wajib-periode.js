'use strict';
/* Uji tidak boleh menyentuh Supabase: kode ini mematikan wasit akun lintas perangkat. */
process.env.BOSP_AKUN_CLOUD = 'mati';

/*
 * test-ekspor-wajib-periode.js — memastikan unduhan (ekspor) MENOLAK berjalan
 * selama periode belum ditentukan.
 *
 * Kenapa perlu: `loadSchoolDbPayload` (server.js:2261) sudah melempar
 * 428 ACTIVE_PERIOD_NOT_CONFIGURED, tetapi TIDAK ADA satu pun uji yang
 * menegaskan rute ekspor benar-benar sampai ke penjaga itu. Akibatnya penjaga
 * bisa dilewati tanpa ada yang merah — misalnya kalau `resolveSchoolExportPayload`
 * kelak mengembalikan payload kosong lebih dulu, atau kalau preferStaged
 * dipasang di rute yang seharusnya DB-first.
 *
 * Yang diuji di sini adalah PERILAKU rute, bukan isi berkasnya:
 *   /api/export-excel, /api/export-pdf, /api/export-full, /api/export-arkas
 *     → 428 + code ACTIVE_PERIOD_NOT_CONFIGURED saat periode belum ada
 *   sesudah periode aktif dipasang → penjaga itu TIDAK lagi muncul
 *     (supaya 428 di atas terbukti soal periode, bukan kegagalan umum)
 *
 * Catatan penting soal mode desktop: `supabaseConfigured` dipetakan dari
 * `configured` milik lib/db-local (server.js:124-126), jadi jalur DB-first tetap
 * bisa diuji luring dengan basis data lokal — tidak perlu jaringan.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-ekspor-periode-${process.pid}`);
process.env.BOSP_APPDATA = TMP;
process.env.BOSP_DATA_DIR = path.join(TMP, 'data');
process.env.BOSP_TEMPLATE_DIR = path.join(TMP, 'template');
process.env.BOSP_BACKUP_DIR = path.join(TMP, 'backup');
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.BOSP_DEVICE_RELEASE_LEDGER = path.join(TMP, 'data', 'device-release-codes-used.json');
process.env.PORT = '3198';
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

const base = 'http://127.0.0.1:3198';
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
  const now = new Date().toISOString();
  const NPSN = '20237701';

  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-w', nama: 'Subang', nama_normalized: 'subang', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-w', kabupaten_id: 'kab-w', nama: 'Purwadadi', nama_normalized: 'purwadadi', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-w1', npsn: NPSN, nama_sekolah: 'SD WAJIB PERIODE', nama_normalized: 'sd wajib periode', kecamatan_id: 'kec-w', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-w1', username: 'wajib@uji', password_hash: await hashPassword('SandiUji123'), role: 'SEKOLAH', school_id: 'sc-w1', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  const masuk = await call('POST', '/api/auth/login', { username: 'wajib@uji', password: 'SandiUji123' });
  equal('login akun sekolah 200', masuk.status, 200);
  const cookie = masuk.cookie;

  console.log('[1] Tanpa periode aktif, seluruh unduhan ditolak 428');
  const rute = [
    ['/api/export-excel', 'Excel'],
    ['/api/export-pdf', 'PDF'],
    ['/api/export-full', 'Template lengkap'],
    ['/api/export-arkas', 'RKAS']
  ];
  for (const [url, nama] of rute) {
    const hasil = await call('POST', url, { npsn: NPSN, meta: { npsn: NPSN } }, cookie);
    equal(nama + ': status 428 tanpa periode', hasil.status, 428);
    equal(nama + ': kode ACTIVE_PERIOD_NOT_CONFIGURED', hasil.data && hasil.data.code, 'ACTIVE_PERIOD_NOT_CONFIGURED');
  }

  console.log('\n[2] Penjaganya memang soal periode, bukan gagal umum');
  const periode = await db.getOrCreatePeriod({ tahunAnggaran: 2026, semester: 1, namaPeriode: 'Semester I 2026' });
  check('periode uji terbentuk', Boolean(periode && periode.id));
  await db.setActiveAdminPeriod({ kecamatanId: 'kec-w', periodeId: periode.id, tanggalMulai: null, tanggalAkhir: null, userId: null });
  /* getActiveAdminPeriod mengembalikan BARIS PERIODE-nya sendiri (id, tahun_anggaran,
   * semester, …) beserta scope_type/scope_id — bukan { periode_id }. */
  const aktif = await db.getActiveAdminPeriod({ kecamatanId: 'kec-w' });
  check('periode aktif kecamatan tersimpan', Boolean(aktif && String(aktif.id) === String(periode.id)),
    'dapat ' + JSON.stringify(aktif && aktif.id));

  const sesudahPeriode = await call('POST', '/api/export-excel', { npsn: NPSN, meta: { npsn: NPSN } }, cookie);
  check('ekspor tidak lagi ditolak 428 sesudah periode ada',
    sesudahPeriode.status !== 428, 'dapat ' + sesudahPeriode.status);
  check('kode ACTIVE_PERIOD_NOT_CONFIGURED hilang sesudah periode ada',
    !(sesudahPeriode.data && sesudahPeriode.data.code === 'ACTIVE_PERIOD_NOT_CONFIGURED'),
    'dapat ' + JSON.stringify(sesudahPeriode.data && sesudahPeriode.data.code));
  /* Bukti tambahan bahwa penjaganya sudah LEWAT: kegagalannya pindah ke tingkat
   * data (sekolah uji ini memang belum punya dataset transaksi). Pesannya dibawa
   * sebagai `error`, bukan `code` — rute ekspor memberi code 'EXPORT_FAILED'
   * untuk semua kegagalan yang tidak membawa .code sendiri. */
  check('kegagalan pindah ke tingkat dataset',
    /TRANSACTION_DATASET_NOT_FOUND/.test(String(sesudahPeriode.data && sesudahPeriode.data.error)),
    'dapat ' + JSON.stringify(sesudahPeriode.data && sesudahPeriode.data.error));

  console.log('\n[3] Rute ekspor tetap dijaga sesi sekolah sendiri');
  const npsnAsing = await call('POST', '/api/export-excel', { npsn: '20237799', meta: { npsn: '20237799' } }, cookie);
  equal('NPSN sekolah lain ditolak 403', npsnAsing.status, 403);
  equal('kode SCHOOL_SCOPE_FORBIDDEN', npsnAsing.data && npsnAsing.data.code, 'SCHOOL_SCOPE_FORBIDDEN');
  const tanpaSesi = await call('POST', '/api/export-excel', { npsn: NPSN }, '');
  equal('tanpa sesi ditolak 401', tanpaSesi.status, 401);

  console.log('\n[4] Penjaga tidak dilepas dari sumbernya');
  const sumberServer = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  const badanEkspor = /app\.post\('\/api\/export-excel'[\s\S]{0,400}/.exec(sumberServer);
  check('rute export-excel masih memanggil resolveSchoolExportPayload',
    Boolean(badanEkspor) && badanEkspor[0].includes('resolveSchoolExportPayload'));
  check('loadSchoolDbPayload masih melempar ACTIVE_PERIOD_NOT_CONFIGURED',
    /error\.code = 'ACTIVE_PERIOD_NOT_CONFIGURED'/.test(sumberServer));

  db.close();
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) { /* masih dipakai */ }

  console.log('\n==================================================');
  console.log('LULUS: ' + lulus + ' pemeriksaan');
  if (gagal.length) {
    console.log('GAGAL: ' + gagal.length + ' pemeriksaan');
    for (const g of gagal) console.log('  - ' + g);
  }
  process.exit(gagal.length ? 1 : 0);
})().catch((error) => {
  console.error('UJI BERHENTI:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
