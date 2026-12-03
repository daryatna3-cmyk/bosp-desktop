'use strict';

/*
 * test-pro-license.js — uji aktivasi PRO luring (kode per sekolah).
 *
 * Yang diuji:
 *   1. Kode sah diterima; kode untuk sekolah lain, kedaluwarsa, diubah isinya,
 *      dan kode asal-asalan ditolak dengan alasan yang tepat.
 *   2. Lewat HTTP: aktivasi mengubah paket akun sekolah menjadi PRO, menulis
 *      riwayat pesanan, dan /api/auth/me melaporkan aktif.
 *
 * Butuh kunci privat di %APPDATA%\BOSP\kunci-pro\privat.pem (dibuat oleh
 * scripts/buat-kunci-pro.js). Kalau tidak ada, bagian 2 dilewati dengan catatan.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);
const { verifyKode, verifyDeviceReleaseCode, b64urlEncode, b64urlDecode } = require('../lib/pro-license');
const { signReleaseCode } = require('../lib/device-release-code');

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-pro-${process.pid}`);
const KUNCI_PRIVAT = path.join(process.env.APPDATA || '', 'BOSP', 'kunci-pro', 'privat.pem');

process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = '3196';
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

function buatKode(npsn, sampai, kunci) {
  const payload = JSON.stringify({ v: 1, npsn: String(npsn), sampai, plan: 'PRO' });
  return b64urlEncode(Buffer.from(payload, 'utf8')) + '.' + b64urlEncode(crypto.sign(null, Buffer.from(payload, 'utf8'), kunci));
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return 'scrypt$' + salt.toString('base64url') + '$' + Buffer.from(key).toString('base64url');
}

const base = 'http://127.0.0.1:3196';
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
  console.log('[1] Verifikasi kode');
  if (!fs.existsSync(KUNCI_PRIVAT)) {
    console.log('  LEWATI: kunci privat tidak ada di ' + KUNCI_PRIVAT);
  } else {
    const kunci = crypto.createPrivateKey(fs.readFileSync(KUNCI_PRIVAT, 'utf8'));
    const sah = buatKode('20233250', '2099-12-31', kunci);

    const hasilSah = verifyKode(sah, { npsn: '20233250' });
    equal('kode PRO ditolak sebagai kode pelepasan', verifyDeviceReleaseCode(sah, { npsn: '20233250' }).kodeAlasan, 'KODE_TUJUAN');
    const kodeLepas = signReleaseCode({ npsn: '20233250', expiresAt: Date.now() + 15 * 60 * 1000, nonce: crypto.randomBytes(24).toString('base64url') }, kunci);
    equal('kode pelepasan diterima untuk NPSN yang cocok', verifyDeviceReleaseCode(kodeLepas, { npsn: '20233250' }).ok, true);
    equal('kode pelepasan ditolak untuk NPSN berbeda', verifyDeviceReleaseCode(kodeLepas, { npsn: '20232589' }).kodeAlasan, 'KODE_NPSN_LAIN');
    /* `issuedAt` WAJIB ada di payload uji ini. Verifikator memeriksa waktu terbit
     * (pro-license.js:115) SEBELUM nonce (baris 116), jadi payload tanpa issuedAt
     * ditolak dengan KODE_WAKTU_TERBIT — bukan karena nonce-nya salah. Dulu baris ini
     * tidak memuat issuedAt sehingga pemeriksaan nonce tidak pernah benar-benar diuji. */
    const payloadNoncePalsu = JSON.stringify({ v: 1, purpose: 'DEVICE_RELEASE', npsn: '20233250', issuedAt: Date.now(), expiresAt: Date.now() + 60000, nonce: 'short' });
    const kodeNoncePalsu = b64urlEncode(Buffer.from(payloadNoncePalsu)) + '.' + b64urlEncode(crypto.sign(null, Buffer.from(payloadNoncePalsu), kunci));
    equal('kode pelepasan tanpa nonce valid ditolak', verifyDeviceReleaseCode(kodeNoncePalsu, { npsn: '20233250' }).kodeAlasan, 'KODE_NONCE');
    check('kode sah diterima', hasilSah.ok === true, JSON.stringify(hasilSah));

    const sekolahLain = verifyKode(sah, { npsn: '20232589' });
    equal('kode sekolah lain ditolak', sekolahLain.kodeAlasan, 'KODE_SEKOLAH_LAIN');

    const kedaluwarsa = verifyKode(buatKode('20233250', '2020-01-31', kunci), { npsn: '20233250' });
    equal('kode kedaluwarsa ditolak', kedaluwarsa.kodeAlasan, 'KODE_KEDALUWARSA');

    // Ubah isi payload (npsn lain) tanpa tanda tangan baru -> harus gagal.
    const [depan, belakang] = sah.split('.');
    const payload = JSON.parse(b64urlDecode(depan).toString('utf8'));
    payload.npsn = '20232589';
    const palsu = b64urlEncode(Buffer.from(JSON.stringify(payload), 'utf8')) + '.' + belakang;
    equal('kode yang diubah ditolak', verifyKode(palsu, { npsn: '20232589' }).kodeAlasan, 'KODE_TIDAK_SAH');

    equal('kode asal-asalan ditolak', verifyKode('ABC-123', {}).kodeAlasan, 'KODE_TIDAK_VALID');

    console.log('\n[2] Aktivasi lewat HTTP');
    fs.mkdirSync(path.join(TMP, 'data'), { recursive: true });
    const db = require('../lib/db-local');
    const now = new Date().toISOString();
    await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-p', nama: 'Kabupaten Pro', created_at: now, updated_at: now } });
    await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-p', kabupaten_id: 'kab-p', nama: 'Kecamatan Pro', nama_normalized: 'kecamatan pro', created_at: now, updated_at: now } });
    await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-p', npsn: '20233250', nama_sekolah: 'SD UJI PRO', nama_normalized: 'sd uji pro', kecamatan_id: 'kec-p', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
    await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-p', username: 'pro@uji', password_hash: await hashPassword('Pro12345!'), role: 'SEKOLAH', school_id: 'sc-p', active: 1, created_at: now, updated_at: now } });

    require(path.join(ROOT, 'server.js'));
    const batas = Date.now() + 45000;
    while (Date.now() < batas) {
      try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
      await new Promise(r => setTimeout(r, 400));
    }

    const masuk = await call('POST', '/api/auth/login', { username: 'pro@uji', password: 'Pro12345!' });
    equal('login sekolah', masuk.status, 200);
    const cookie = masuk.cookie;

    const sebelum = await call('GET', '/api/auth/me', undefined, cookie);
    check('sebelum aktivasi paket FREE', !sebelum.data.pro || sebelum.data.pro.aktif === false, JSON.stringify(sebelum.data.pro || {}));
    const payloadScope = { npsn: '20233250', meta: { npsn: '20233250' }, bku: [], bhp: [] };
    /* KEPUTUSAN PEMILIK 2026-12-01: tab PERSEDIAAN dan SPPD dibuka untuk akun FREE.
     * Ketiga pemeriksaan di bawah dulu mengharapkan 402 PRO_REQUIRED; sekarang yang
     * diuji adalah kebalikannya — akun FREE memang TIDAK boleh dihalangi. Pembatas PRO
     * pindah ke unduhan template di tab UNDUH, bukan ke jalur hitung/cetak tab ini. */
    const tabelFree = await call('POST', '/api/persediaan', payloadScope, cookie);
    equal('PERSEDIAAN terbuka untuk akun FREE', [tabelFree.status, (tabelFree.data || {}).code], [200, undefined]);
    const templateFree = await call('POST', '/api/export-persediaan-template', { ...payloadScope, bhp: [] }, cookie);
    check('template PERSEDIAAN tidak lagi dipagari PRO', templateFree.status !== 402, 'status ' + templateFree.status);
    const pdfFree = await call('POST', '/api/export-persediaan-pdf', payloadScope, cookie);
    check('PDF PERSEDIAAN tidak lagi dipagari PRO', pdfFree.status !== 402, 'status ' + pdfFree.status);

    const kodeSalah = await call('POST', '/api/pro/aktivasi', { kode: 'BUKAN-KODE' }, cookie);
    equal('kode salah ditolak 400', kodeSalah.status, 400);

    const kodeBenar = buatKode('20233250', '2099-12-31', kunci);
    const aktivasi = await call('POST', '/api/pro/aktivasi', { kode: kodeBenar }, cookie);
    equal('aktivasi berhasil 200', aktivasi.status, 200);
    equal('paket PRO dikembalikan', aktivasi.data && aktivasi.data.plan, 'PRO');

    const sesudah = await call('GET', '/api/auth/me', undefined, cookie);
    check('status akun jadi PRO', sesudah.data.pro && sesudah.data.pro.aktif === true, JSON.stringify(sesudah.data.pro || {}));

    const akun = await db.request('users', { id: 'eq.u-p' });
    equal('kolom subscription_plan jadi PRO', akun[0] && akun[0].subscription_plan, 'PRO');
    equal('pro_until terisi dari kode', akun[0] && String(akun[0].pro_until).slice(0, 10), '2099-12-31');

    const riwayat = await db.request('pro_orders', { school_id: 'eq.sc-p' });
    equal('riwayat aktivasi tercatat', riwayat.length, 1);
    equal('riwayat memakai metode KODE', riwayat[0] && riwayat[0].payment_type, 'KODE');

    const tabelPro = await call('POST', '/api/persediaan', payloadScope, cookie);
    equal('PERSEDIAAN dapat dihitung setelah PRO aktif', tabelPro.status, 200);

    db.close();
  }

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
  console.error('[test-pro-license] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
