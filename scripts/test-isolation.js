/**
 * scripts/test-isolation.js — uji isolasi payload per sekolah (pending Fase 2A / Fase 2B).
 *
 * Cara kerja:
 *  - Membuat SALINAN current.xlsx di temp sebagai berkas kerja server uji.
 *  - Membuat basis data SQLite SEMENTARA (BOSP_LOCAL_DB) dan mengisi 2 akun sekolah
 *    test (A & B) di sana — sejak arsitektur DB-first, akun tidak lagi dibaca dari
 *    sheet DAFTAR SEKOLAH.
 *  - Menjalankan server sendiri di port 3199 dengan file kerja = salinan tsb
 *    (env BOSP_CURRENT_XLSX) — tidak menyentuh current.xlsx asli / server produksi,
 *    dan tidak menyentuh data/bosp.db milik instalasi pengguna.
 *  - User A upload PDF sample (payload A); User B sync-payload sintetis (payload B).
 *  - Memverifikasi sheet dependen (RO) User A hanya menampilkan data A dan User B
 *    hanya data B, termasuk setelah User A sinkronisasi ulang.
 *
 * Jalankan: node scripts/test-isolation.js
 * (harus dari root project; Supabase tidak wajib untuk alur ini)
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);
const { parsePdf } = require('../lib/parser');
const { viewSheet } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');

/* `sample/*.pdf` adalah dokumen sekolah NYATA dan sengaja tidak ikut repo (.gitignore).
 * Di klon baru/GitHub Actions berkasnya tidak ada, jadi uji ini tidak bisa dijalankan —
 * bukan karena kodenya salah. Berhenti dengan kode 0 dan alasan yang jelas. */
if (!fs.existsSync(path.join(ROOT, 'sample', 'SAMPEL BKU SIDA.pdf'))) {
  require('./_fixture').lewatiUji('test-isolation', 'SAMPEL BKU SIDA.pdf');
  process.exit(0);
}

/* ---------- Lingkungan uji terisolasi ----------
 * Akun, sesi, dan ikatan perangkat hidup di basis data (arsitektur DB-first). Uji ini
 * memakai berkas SQLite SEMENTARA supaya (a) data/bosp.db milik instalasi pengguna
 * tidak tersentuh, dan (b) ikatan perangkat asli tidak menolak akun uji dengan 403.
 * Dulu akun disuntikkan ke sheet DAFTAR SEKOLAH, cara itu sudah tidak berlaku.
 * Dibetulkan 2026-12-06. */
/* Sapu sisa jalankan sebelumnya (berkas SQLite baru lepas kunci setelah proses keluar). */
const DIR_DATA = path.join(ROOT, 'data');
try {
  for (const nama of fs.readdirSync(DIR_DATA)) {
    if (nama.startsWith('.tmp-isolasi-')) {
      try { fs.rmSync(path.join(DIR_DATA, nama), { recursive: true, force: true }); } catch (_) { /* masih terkunci */ }
    }
  }
} catch (_) { /* folder data belum ada */ }
const SANDI_UJI = fs.mkdtempSync(path.join(DIR_DATA, '.tmp-isolasi-'));
process.env.BOSP_LOCAL_DB = path.join(SANDI_UJI, 'isolasi.db');
process.env.BOSP_APPDATA = path.join(SANDI_UJI, 'appdata');
process.env.BOSP_AKUN_CLOUD = 'mati';
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_WAJIB_PERSETUJUAN = 'false';

const REAL_XLSX = require('./_fixture').pastikanCurrentXlsx();
const SAMPLE_PDF = path.join(ROOT, 'sample', 'SAMPEL BKU SIDA.pdf');
const PORT = 3199;
const BASE = `http://127.0.0.1:${PORT}`;

let failures = 0;
let serverLog = '';
function check(cond, label) {
  console.log((cond ? 'PASS' : 'FAIL') + '  ' + label);
  if (!cond) failures++;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derivedKey = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(derivedKey).toString('base64url')}`;
}

function cellsObject(row) {
  return Object.fromEntries((row.cells || []).map(c => [c.c, c.v]));
}

function rowText(row) {
  return JSON.stringify(row);
}

function api(cookie) {
  return (url, options = {}) => {
    options.headers = { ...(options.headers || {}), Cookie: cookie };
    return fetch(BASE + url, options);
  };
}

async function login(username, password) {
  const res = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const set = res.headers.get('set-cookie');
  if (!res.ok || !set) return null;
  return set.split(';')[0];
}

async function waitForServer(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(BASE + '/');
      if (res.status === 200) return;
    } catch (_) { /* belum siap */ }
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('server test tidak siap dalam ' + timeoutMs + 'ms');
}

(async () => {
  // 1. Baca identitas sekolah dari PDF sample (User A wajib sekolah tsb)
  const pdf = await parsePdf(fs.readFileSync(SAMPLE_PDF));
  const pdfMeta = pdf.meta || {};
  const pdfNpsn = String(pdfMeta.npsn || '').trim();
  const pdfNama = String(pdfMeta.namaSekolah || '').trim();
  check(Boolean(pdfNpsn && pdfNama), 'PDF sample punya NPSN (' + pdfNpsn + ') & nama sekolah');

  // 2. Salin current.xlsx → temp (tidak menyentuh file asli)
  const tmpXlsx = path.join(os.tmpdir(), 'bosp-isolation-' + Date.now() + '.xlsx');
  fs.copyFileSync(REAL_XLSX, tmpXlsx);

  // 3. Cari baris sekolah A (cocok dengan PDF) dan sekolah B (sembarang baris lain)
  const rows = (await viewSheet('DAFTAR SEKOLAH', 1500, null, tmpXlsx)).rows || [];
  const cells = rows.map(r => ({ r, c: cellsObject(r) }));
  const rowA = cells.find(x => String(x.c.B || '').trim() === pdfNpsn);
  const rowB = cells.find(x => x !== rowA && /^\d{6,12}$/.test(String(x.c.B || '').trim()) && String(x.c.C || '').trim());
  check(Boolean(rowA), 'Baris sekolah A (NPSN ' + pdfNpsn + ') ditemukan di salinan');
  check(Boolean(rowB), 'Baris sekolah B ditemukan di salinan');

  if (!rowA || !rowB) {
    fs.unlinkSync(tmpXlsx);
    process.exit(failures ? 1 : 0);
  }

  const userA = { username: 'isolation.a@test.local', password: 'TestA-123456' };
  const userB = { username: 'isolation.b@test.local', password: 'TestB-123456' };
  const schoolA = { npsn: String(rowA.c.B).trim(), nama: String(rowA.c.C).trim() };
  const schoolB = { npsn: String(rowB.c.B).trim(), nama: String(rowB.c.C).trim() };

  // 4. Siapkan akun uji di basis data SEMENTARA (bukan di salinan xlsx).
  const hashA = await hashPassword(userA.password);
  const hashB = await hashPassword(userB.password);
  const db = require('../lib/db-local');
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-iso', nama: 'Subang', nama_normalized: 'subang' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-iso', kabupaten_id: 'kab-iso', nama: 'Kec. Isolasi', nama_normalized: 'kec isolasi' } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-iso-a', npsn: schoolA.npsn, nama_sekolah: schoolA.nama, nama_normalized: schoolA.nama.toLowerCase(), kecamatan_id: 'kec-iso', provinsi: 'Jawa Barat', active: 1 } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-iso-b', npsn: schoolB.npsn, nama_sekolah: schoolB.nama, nama_normalized: schoolB.nama.toLowerCase(), kecamatan_id: 'kec-iso', provinsi: 'Jawa Barat', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-iso-a', username: userA.username, password_hash: hashA, role: 'SEKOLAH', school_id: 'sc-iso-a', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-iso-b', username: userB.username, password_hash: hashB, role: 'SEKOLAH', school_id: 'sc-iso-b', active: 1 } });

  // 5. Jalankan server test in-process (hindari spawn EPERM di Windows).
  //    server.js memanggil app.listen saat di-require; env test diset sebelum require.
  process.env.PORT = String(PORT);
  process.env.BOSP_CURRENT_XLSX = tmpXlsx;
  process.env.BOSP_TEST_MODE = 'true';
  try {
    require('../server.js');
  } catch (e) {
    console.error('Gagal memuat server.js:', e.message);
    try { fs.unlinkSync(tmpXlsx); } catch (_) { /* abaikan */ }
    process.exit(2);
  }

  const cleanup = () => {
    try { fs.unlinkSync(tmpXlsx); } catch (_) { /* sudah terhapus */ }
    try { fs.rmSync(SANDI_UJI, { recursive: true, force: true }); } catch (_) { /* sudah terhapus */ }
  };
  process.on('exit', cleanup);

  try {
    // Tunggu listener aktif (biasanya instan setelah require)
    await waitForServer();

    // 6. Login dua user sekolah berbeda.
    //    Satu instalasi hanya boleh terikat ke satu akun (lib/ikatan-akun.js), sedangkan
    //    uji ini sengaja memerankan dua akun pada satu perangkat untuk menguji isolasi
    //    data — jadi ikatan dilepas sebelum tiap login.
    const ikatan = require('../lib/ikatan-akun');
    await ikatan.lepas();
    const cookieA = await login(userA.username, userA.password);
    await ikatan.lepas();
    const cookieB = await login(userB.username, userB.password);
    check(Boolean(cookieA), 'Login User A (' + schoolA.nama + ') berhasil');
    check(Boolean(cookieB), 'Login User B (' + schoolB.nama + ') berhasil');

    const apiA = api(cookieA);
    const apiB = api(cookieB);

    // 7. User A upload PDF sample → payload A tersimpan di key sekolah A
    const fd = new FormData();
    fd.append('pdf', new Blob([new Uint8Array(fs.readFileSync(SAMPLE_PDF))], { type: 'application/pdf' }), 'SAMPEL BKU SIDA.pdf');
    const upRes = await apiA('/api/upload', { method: 'POST', body: fd });
    const up = upRes.status === 200 ? await upRes.json() : null;
    check(upRes.status === 200 && up && String(up.meta && up.meta.npsn || '').trim() === schoolA.npsn,
      'Upload User A diterima (payload NPSN ' + (up && up.meta && up.meta.npsn) + ')');

    // 8. User B sync-payload sintetis → payload B tersimpan di key sekolah B.
    //    Angka sengaja dibuat khas (tidak mungkin ada di template) sebagai penanda data.
    const payloadB = {
      npsn: schoolB.npsn,
      periode: 'Januari s/d Juni 2026',
      meta: { npsn: schoolB.npsn, namaSekolah: schoolB.nama, tahun: '2026', kabupaten: 'Subang', provinsi: 'Jawa Barat' },
      bku: [
        { tanggal: '01/01/2026', uraian: 'Saldo Bank', kodeRekening: '', penerimaan: '0', pengeluaran: '0', saldo: '8888888' },
        { tanggal: '02/01/2026', uraian: 'Terima Dana BOSP', kodeRekening: '', penerimaan: '9999999', pengeluaran: '0', saldo: '18888887' },
        { tanggal: '03/01/2026', uraian: 'Beli ATK (payload B)', kodeRekening: '5.1.02.01.01.0001', penerimaan: '0', pengeluaran: '1234567', saldo: '17654320' }
      ],
      bhp: []
    };
    const syncB = await apiB('/api/sync-payload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadB) });
    check(syncB.status === 200, 'Sync-payload User B diterima (NPSN ' + schoolB.npsn + ')');

    // 9. Sekolah A harus sinkron dulu sebelum RO/dokumen dipublikasikan.
    const payloadA1 = {
      npsn: schoolA.npsn,
      periode: 'Januari s/d Juni 2026',
      meta: { npsn: schoolA.npsn, namaSekolah: schoolA.nama, tahun: '2026', kabupaten: 'Subang', provinsi: 'Jawa Barat' },
      bku: up && Array.isArray(up.bku) ? up.bku : [],
      bhp: up && Array.isArray(up.bhp) ? up.bhp : []
    };
    const syncA1 = await apiA('/api/sync-payload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadA1) });
    check(syncA1.status === 200, 'Sync-payload User A diterima setelah upload');

    // 10. Sheet dependen harus membaca payload milik sekolah masing-masing:
    //     RO (nama sekolah) dan Rekap_Semester I (angka khas payload).
    const roA1 = await apiA('/api/sheet/RO?npsn=' + encodeURIComponent(schoolA.npsn) + '&max=500');
    const roB1 = await apiB('/api/sheet/RO?npsn=' + encodeURIComponent(schoolB.npsn) + '&max=500');
    const rtA1 = await apiA('/api/sheet/Rekap_Semester%20I?npsn=' + encodeURIComponent(schoolA.npsn) + '&max=500');
    const rtB1 = await apiB('/api/sheet/Rekap_Semester%20I?npsn=' + encodeURIComponent(schoolB.npsn) + '&max=500');
    const txtA1 = roA1.status === 200 ? rowText(await roA1.json()) : '';
    const txtB1 = roB1.status === 200 ? rowText(await roB1.json()) : '';
    const rtTxtA1 = rtA1.status === 200 ? rowText(await rtA1.json()) : '';
    const rtTxtB1 = rtB1.status === 200 ? rowText(await rtB1.json()) : '';
    check(roA1.status === 200 && txtA1.includes(schoolA.nama), 'RO User A menampilkan sekolah A (' + schoolA.nama + ')');
    check(roA1.status === 200 && !txtA1.includes(schoolB.nama), 'RO User A TIDAK menampilkan sekolah B');
    check(roB1.status === 200 && txtB1.includes(schoolB.nama), 'RO User B menampilkan sekolah B (' + schoolB.nama + ')');
    check(roB1.status === 200 && !txtB1.includes(schoolA.nama), 'RO User B TIDAK menampilkan sekolah A');
    check(rtB1.status === 200 && rtTxtB1.includes('9999999'), 'Rekap_Semester I User B memuat angka khas payload B (salur 9.999.999)');

    // 10. User A sinkronisasi ulang (payload baru berangka khas) — tidak boleh
    //     mengubah tampilan User B, dan payload A yang baru harus tampil untuk A.
    const payloadA2 = {
      npsn: schoolA.npsn,
      periode: 'Januari s/d Juni 2026',
      meta: { npsn: schoolA.npsn, namaSekolah: schoolA.nama, tahun: '2026', kabupaten: 'Subang', provinsi: 'Jawa Barat' },
      bku: [
        { tanggal: '01/01/2026', uraian: 'Saldo Bank', kodeRekening: '', penerimaan: '0', pengeluaran: '0', saldo: '1111111' },
        { tanggal: '02/01/2026', uraian: 'Beli Alat (payload A2)', kodeRekening: '5.1.02.01.01.0001', penerimaan: '0', pengeluaran: '2222222', saldo: '0' }
      ],
      bhp: []
    };
    const syncA2 = await apiA('/api/sync-payload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadA2) });
    check(syncA2.status === 200, 'Sync-payload ulang User A diterima');

    const roA2 = await apiA('/api/sheet/RO?npsn=' + encodeURIComponent(schoolA.npsn) + '&max=500');
    const roB2 = await apiB('/api/sheet/RO?npsn=' + encodeURIComponent(schoolB.npsn) + '&max=500');
    const rtA2 = await apiA('/api/sheet/Rekap_Semester%20I?npsn=' + encodeURIComponent(schoolA.npsn) + '&max=500');
    const rtB2 = await apiB('/api/sheet/Rekap_Semester%20I?npsn=' + encodeURIComponent(schoolB.npsn) + '&max=500');
    const txtA2 = roA2.status === 200 ? rowText(await roA2.json()) : '';
    const txtB2 = roB2.status === 200 ? rowText(await roB2.json()) : '';
    const rtTxtA2 = rtA2.status === 200 ? rowText(await rtA2.json()) : '';
    const rtTxtB2 = rtB2.status === 200 ? rowText(await rtB2.json()) : '';
    check(rtA2.status === 200 && rtTxtA2.includes('2222222'), 'Rekap_Semester I User A mencerminkan payload A terbaru (belanja 2.222.222)');
    check(rtA2.status === 200 && !rtTxtA2.includes('9999999'), 'Rekap_Semester I User A TIDAK memuat angka khas payload B');
    check(rtB2.status === 200 && rtTxtB2.includes('9999999'), 'Rekap_Semester I User B tetap memuat angka khas payload B');
    check(rtB2.status === 200 && !rtTxtB2.includes('2222222'), 'Rekap_Semester I User B TIDAK terpengaruh sync ulang User A');
    check(roB2.status === 200 && txtB2.includes(schoolB.nama), 'RO User B tetap menampilkan sekolah B');

    // 11. Scope wajib: tanpa NPSN, akun sekolah ditolak
    const roNoNpsn = await apiB('/api/sheet/RO?max=500');
    check(roNoNpsn.status === 403, 'RO tanpa NPSN ditolak 403 (SCHOOL_SCOPE_REQUIRED)');
  } catch (e) {
    console.error('ERROR:', e.message);
    console.error('--- server log ---\n' + serverLog.slice(-2000));
    failures++;
  } finally {
    cleanup();
  }

  console.log(failures === 0 ? '\nHASIL: SEMUA PASS' : '\nHASIL: ' + failures + ' FAIL');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
