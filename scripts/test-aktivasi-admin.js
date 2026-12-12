'use strict';
/* Uji tidak boleh menyentuh Supabase: semua panggilan ke Edge Function diganti
 * penampung di bawah, jadi yang diuji adalah KEPUTUSAN server, bukan jaringan. */
process.env.BOSP_AKUN_CLOUD = 'mati';

/*
 * test-aktivasi-admin.js — jalur aktivasi perangkat untuk AKUN ADMIN.
 *
 * Keputusan pemilik 2026-12-12: akun admin tidak terikat perangkat, tetapi
 * untuk musiknya admin memakai pintu yang SAMA dengan sekolah — kode aktivasi
 * 8 karakter lalu menunggu persetujuan kecamatan. Bedanya hanya satu: akun
 * admin menyebut NPSN sekolah pangkal kodenya, karena tidak punya NPSN sendiri.
 *
 * Yang dijaga uji ini:
 *   1. admin tidak bisa memakai NPSN di luar wilayahnya;
 *   2. NPSN wajib dan harus ada di master sekolah;
 *   3. akun sekolah TIDAK berubah: NPSN tetap dari sesi, tanpa penanda;
 *   4. perangkat admin diberi penanda "ADMIN:<username>|" di sidik, supaya
 *      kecamatan tahu yang disetujui adalah laptop admin;
 *   5. status perangkat menyebut perannya, sehingga popup tahu kolom mana
 *      yang dibuka.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-aktivasi-admin-${process.pid}`);
process.env.BOSP_APPDATA = TMP;
process.env.BOSP_DATA_DIR = path.join(TMP, 'data');
process.env.BOSP_TEMPLATE_DIR = path.join(TMP, 'template');
process.env.BOSP_BACKUP_DIR = path.join(TMP, 'backup');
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
  check(nama, dapat === harus, 'dapat ' + JSON.stringify(dapat) + ', harus ' + JSON.stringify(harus));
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
  const db = require('../lib/db-local');
  const ikatan = require('../lib/ikatan-akun');
  const sinkron = require('../lib/sinkron-sekolah');

  /* ---------- penampung panggilan Edge Function ---------- */
  const panggilan = [];
  const asliAktifkan = sinkron.aktifkan;
  const asliStatus = sinkron.status;
  sinkron.aktifkan = async (opsi) => {
    panggilan.push(opsi);
    return {
      ok: true,
      status: 'MENUNGGU',
      npsn: String(opsi.npsn),
      namaSekolah: opsi.namaSekolah || '',
      token: 'token-uji-' + panggilan.length,
      catatan: ''
    };
  };
  sinkron.status = () => ({
    aktif: false, terdaftar: false, status: null, npsn: null, namaSekolah: null, disimpanPada: null
  });

  /* ---------- master uji ---------- */
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-aa', nama: 'Subang', nama_normalized: 'subang' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-aa', kabupaten_id: 'kab-aa', nama: 'Purwadadi', nama_normalized: 'purwadadi' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-ab', kabupaten_id: 'kab-aa', nama: 'Binong', nama_normalized: 'binong' } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-aa', npsn: '20235001', nama_sekolah: 'SD DALAM WILAYAH', nama_normalized: 'sd dalam wilayah', kecamatan_id: 'kec-aa', active: 1 } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-ab', npsn: '20235002', nama_sekolah: 'SD LUAR WILAYAH', nama_normalized: 'sd luar wilayah', kecamatan_id: 'kec-ab', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-kec-aa', username: 'kec.aa@uji', password_hash: await hashPassword('AdminAA123'), role: 'ADMIN_KECAMATAN', kecamatan_id: 'kec-aa', kabupaten_id: 'kab-aa', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-kab-aa', username: 'kab.aa@uji', password_hash: await hashPassword('AdminAB123'), role: 'ADMIN_KABUPATEN', kabupaten_id: 'kab-aa', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-sek-aa', username: 'sek.aa@uji', password_hash: await hashPassword('SekolahAA1'), role: 'SEKOLAH', school_id: 'sc-aa', active: 1 } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise((r) => setTimeout(r, 400));
  }

  try {
    await ikatan.lepas();

    /* ---------- 1. admin kecamatan: NPSN di wilayahnya ---------- */
    console.log('[1] Admin kecamatan mengaktifkan perangkat dengan NPSN di wilayahnya');
    const masukKec = await call('POST', '/api/auth/login', { username: 'kec.aa@uji', password: 'AdminAA123' });
    equal('login admin kecamatan 200', masukKec.status, 200);
    equal('akun admin tidak mengikat perangkat', await ikatan.baca(), null);
    const aktifKec = await call('POST', '/api/sinkron/aktifkan', { npsn: '20235001', kode: 'ABCDEFGH' }, masukKec.cookie);
    equal('aktivasi admin diterima', aktifKec.status, 200);
    equal('panggilan diteruskan sekali', panggilan.length, 1);
    equal('NPSN diambil dari isi kiriman admin', panggilan[0] && panggilan[0].npsn, '20235001');
    equal('nama sekolah diambil dari master, bukan dari kiriman',
      panggilan[0] && panggilan[0].namaSekolah, 'SD DALAM WILAYAH');
    equal('perangkat admin diberi penanda username', panggilan[0] && panggilan[0].penanda, 'ADMIN:kec.aa@uji');
    equal('jawaban membawa status perangkat', aktifKec.data && aktifKec.data.status, 'MENUNGGU');
    check('jawaban menyebut musik ikut disiapkan', aktifKec.data && typeof aktifKec.data.musikDrive === 'object');

    /* ---------- 2. batas wilayah ---------- */
    console.log('\n[2] NPSN di luar wilayah ditolak sebelum menyentuh server');
    const luarKec = await call('POST', '/api/sinkron/aktifkan', { npsn: '20235002', kode: 'ABCDEFGH' }, masukKec.cookie);
    equal('NPSN kecamatan lain ditolak 403', luarKec.status, 403);
    equal('kode penolakannya NPSN_DI_LUAR_WILAYAH', luarKec.data && luarKec.data.code, 'NPSN_DI_LUAR_WILAYAH');
    equal('tidak ada panggilan tambahan ke server', panggilan.length, 1);

    /* ---------- 3. bentuk masukan ---------- */
    console.log('\n[3] Masukan aktivasi admin diperiksa');
    const tanpaNpsn = await call('POST', '/api/sinkron/aktifkan', { kode: 'ABCDEFGH' }, masukKec.cookie);
    equal('NPSN kosong ditolak 400', tanpaNpsn.status, 400);
    equal('kode penolakannya NPSN_KOSONG', tanpaNpsn.data && tanpaNpsn.data.code, 'NPSN_KOSONG');
    const npsnAsing = await call('POST', '/api/sinkron/aktifkan', { npsn: '99999999', kode: 'ABCDEFGH' }, masukKec.cookie);
    equal('NPSN tidak ada di master ditolak 404', npsnAsing.status, 404);
    equal('kode penolakannya NPSN_TIDAK_ADA', npsnAsing.data && npsnAsing.data.code, 'NPSN_TIDAK_ADA');
    const kodeKosong = await call('POST', '/api/sinkron/aktifkan', { npsn: '20235001', kode: '' }, masukKec.cookie);
    equal('kode aktivasi kosong ditolak 400', kodeKosong.status, 400);
    equal('kode penolakannya KODE_KOSONG', kodeKosong.data && kodeKosong.data.code, 'KODE_KOSONG');
    equal('tidak ada panggilan tambahan dari masukan salah', panggilan.length, 1);

    /* ---------- 4. admin kabupaten: seluruh kabupaten ---------- */
    console.log('\n[4] Admin kabupaten boleh memakai NPSN mana pun di kabupatennya');
    const masukKab = await call('POST', '/api/auth/login', { username: 'kab.aa@uji', password: 'AdminAB123' });
    equal('login admin kabupaten 200', masukKab.status, 200);
    const aktifKab = await call('POST', '/api/sinkron/aktifkan', { npsn: '20235002', kode: 'ABCDEFGH' }, masukKab.cookie);
    equal('NPSN kabupaten lain kecamatan tapi satu kabupaten diterima', aktifKab.status, 200);
    equal('guru penanda tetap memakai username admin kabupaten',
      panggilan[panggilan.length - 1] && panggilan[panggilan.length - 1].penanda, 'ADMIN:kab.aa@uji');

    /* ---------- 5. akun sekolah tidak berubah ---------- */
    console.log('\n[5] Akun sekolah tetap seperti sebelumnya');
    const masukSek = await call('POST', '/api/auth/login', { username: 'sek.aa@uji', password: 'SekolahAA1' });
    equal('login sekolah 200', masukSek.status, 200);
    const aktifSek = await call('POST', '/api/sinkron/aktifkan', { kode: 'ABCDEFGH' }, masukSek.cookie);
    equal('aktivasi sekolah diterima', aktifSek.status, 200);
    const panggilanSekolah = panggilan[panggilan.length - 1];
    equal('sekolah memakai NPSN dari sesi, bukan dari kiriman', panggilanSekolah && panggilanSekolah.npsn, '20235001');
    equal('sekolah TIDAK diberi penanda admin', panggilanSekolah && panggilanSekolah.penanda, null);

    /* ---------- 6. status perangkat menyebut peran ---------- */
    console.log('\n[6] Status perangkat menyebut peran pemakainya');
    const statusAdmin = await call('GET', '/api/sinkron/status', null, masukKec.cookie);
    equal('admin boleh membaca status perangkat', statusAdmin.status, 200);
    equal('perannya ADMIN', statusAdmin.data && statusAdmin.data.peran, 'ADMIN');
    equal('keadaan awal belum terdaftar', statusAdmin.data && statusAdmin.data.terdaftar, false);
    const statusSekolah = await call('GET', '/api/sinkron/status', null, masukSek.cookie);
    equal('peran sekolah tetap SEKOLAH', statusSekolah.data && statusSekolah.data.peran, 'SEKOLAH');
    const statusTanpaSesi = await call('GET', '/api/sinkron/status', null, '');
    equal('tanpa sesi tetap 401', statusTanpaSesi.status, 401);

    /* ---------- 7. penanda sidik dari modul sinkron ---------- */
    console.log('\n[7] Penanda benar-benar masuk ke sidik perangkat');
    const sumberSinkron = fs.readFileSync(path.join(ROOT, 'lib', 'sinkron-sekolah.js'), 'utf8');
    check('sidik perangkat admin berawalan penanda',
      /sidik: \(penanda \? String\(penanda\) \+ '\|' : ''\) \+ sidikPerangkat\(\)/.test(sumberSinkron), '');
    const sidikUji = /sidik: \(penanda[^\n]*/.exec(sumberSinkron);
    check('baris sidik ditemukan', Boolean(sidikUji), sidikUji ? '' : 'tidak ditemukan');

    /* ---------- 8. alat pembuat kode menandai perangkat admin ---------- */
    console.log('\n[8] Alat kecamatan bisa membedakan laptop admin dari laptop sekolah');
    const sumberAlat = fs.readFileSync(path.join(ROOT, 'alat-pro', 'server-kode-pro.js'), 'utf8');
    check('alat membaca penanda ADMIN dari sidik',
      /ADMIN:\(\[\^\|\]\*\)\\\|/.test(sumberAlat), '');
    check('hasilnya dikirim ke layar sebagai perangkatAdmin',
      /perangkatAdmin = Boolean\(cocok\)/.test(sumberAlat), '');
    const halamanAlat = fs.readFileSync(path.join(ROOT, 'alat-pro', 'index.html'), 'utf8');
    check('tabel perangkat menampilkan tanda admin', /Perangkat admin: /.test(halamanAlat), '');

    console.log('\n==================================================');
    console.log('HASIL: ' + (gagal.length ? 'GAGAL ' + gagal.length + ' dari ' + (lulus + gagal.length) : 'LULUS ' + lulus + '/' + (lulus + gagal.length)));
    for (const g of gagal) console.log('  - ' + g);
    console.log('==================================================');
  } finally {
    sinkron.aktifkan = asliAktifkan;
    sinkron.status = asliStatus;
    try { db.close(); } catch (_) {}
    try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  }

  process.exit(gagal.length ? 1 : 0);
})().catch((error) => {
  console.error('[test-aktivasi-admin] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
