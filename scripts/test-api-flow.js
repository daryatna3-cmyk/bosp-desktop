'use strict';
/*
 * scripts/test-api-flow.js — uji alur HTTP end-to-end:
 *   login sekolah -> unggah PDF sample -> sheet dependen terisi engine.
 *
 * Dulu berkas ini hanya skrip coba-coba: menembak http://localhost:3000 tanpa login,
 * tanpa penilaian PASS/FAIL, tanpa kode keluar — jadi selalu merah di repo dan tidak
 * bisa dipakai sebagai penjaga regresi. Sekarang berdiri sendiri:
 *   - server dijalankan in-process di port 3197 (bukan 3000/3100 milik pengguna),
 *   - basis data SQLite SEMENTARA (BOSP_LOCAL_DB) + APPDATA sementara,
 *   - satu akun sekolah uji dibuat di basis data itu, lalu login sungguhan.
 * Nilai harapan diambil dari hasil olah lib/engine.js atas sample/SAMPEL BKU SIDA.pdf.
 * Dibetulkan 2026-12-06.
 *
 * Jalankan: node scripts/test-api-flow.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.BOSP_TEST_PORT || 3197);
const BASE = 'http://127.0.0.1:' + PORT;
const SAMPLE_PDF = path.join(ROOT, 'sample', 'SAMPEL BKU SIDA.pdf');

/* `sample/*.pdf` adalah dokumen sekolah NYATA dan sengaja tidak ikut repo (.gitignore).
 * Di klon baru/GitHub Actions berkasnya tidak ada, jadi uji ini tidak bisa dijalankan —
 * bukan karena kodenya salah. Berhenti dengan kode 0 dan alasan yang jelas. */
if (!fs.existsSync(SAMPLE_PDF)) {
  require('./_fixture').lewatiUji('test-api-flow', 'SAMPEL BKU SIDA.pdf');
  process.exit(0);
}

/* Lingkungan uji: basis data & appdata sementara, tanpa Supabase. */
/* Sapu sisa jalankan sebelumnya: di Windows berkas SQLite masih terkunci saat proses
 * keluar, jadi folder .tmp-apiflow-* biasanya baru bisa dihapus pada jalankan berikutnya. */
const DIR_DATA = path.join(ROOT, 'data');
try {
  for (const nama of fs.readdirSync(DIR_DATA)) {
    if (nama.startsWith('.tmp-apiflow-')) {
      try { fs.rmSync(path.join(DIR_DATA, nama), { recursive: true, force: true }); } catch (_) { /* masih terkunci */ }
    }
  }
} catch (_) { /* folder data belum ada */ }
const SANDI = fs.mkdtempSync(path.join(DIR_DATA, '.tmp-apiflow-'));
process.env.BOSP_LOCAL_DB = path.join(SANDI, 'apiflow.db');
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

function cellValue(d, rc) {
  const [r, c] = rc.split(':');
  const row = (d.rows || []).find(x => x.r === +r);
  const cell = row && (row.cells || []).find(x => x.c === c);
  return cell ? String(cell.v) : '(kosong)';
}

(async () => {
  const user = { username: 'apiflow.sekolah@test.local', password: 'UjiFlow-123456' };

  /* ---------- 1. Siapkan akun sekolah uji di basis data sementara ---------- */
  const db = require('../lib/db-local');
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-flow', nama: 'Subang', nama_normalized: 'subang' } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-flow', kabupaten_id: 'kab-flow', nama: 'Kec. Flow', nama_normalized: 'kec flow' } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-flow', npsn: '20233250', nama_sekolah: 'SD NEGERI SIDAMEKAR', nama_normalized: 'sd negeri sidamekar', kecamatan_id: 'kec-flow', provinsi: 'Jawa Barat', active: 1 } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-flow', username: user.username, password_hash: await hashPassword(user.password), role: 'SEKOLAH', school_id: 'sc-flow', active: 1 } });

  /* ---------- 2. Nyalakan server in-process ---------- */
  require('../server.js');
  const bersihkan = () => {
    try { fs.rmSync(SANDI, { recursive: true, force: true }); } catch (_) { /* masih dipakai */ }
  };
  process.on('exit', bersihkan);

  try {
    await waitForServer();

    /* ---------- 3. Login sungguhan (unggah butuh sesi sekolah) ---------- */
    const loginRes = await fetch(BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    const setCookie = loginRes.headers.get('set-cookie');
    const cookie = setCookie ? setCookie.split(';')[0] : '';
    check(loginRes.status === 200 && Boolean(cookie), 'Login akun sekolah uji berhasil', 'status ' + loginRes.status);

    /* ---------- 4. Unggah PDF sample ---------- */
    const pdf = fs.readFileSync(SAMPLE_PDF);
    const form = new FormData();
    form.append('pdf', new Blob([new Uint8Array(pdf)], { type: 'application/pdf' }), 'SAMPEL BKU SIDA.pdf');
    const up = await fetch(BASE + '/api/upload', { method: 'POST', body: form, headers: { Cookie: cookie } });
    let upj = null;
    try { upj = await up.json(); } catch (_) { upj = null; }
    check(up.status === 200 && Boolean(upj && upj.meta), 'Unggah PDF sample diterima', 'status ' + up.status);
    if (upj && upj.meta) console.log('  upload meta: ' + JSON.stringify(upj.meta));

    /* ---------- 5. Sheet dependen harus terisi hasil olah engine ---------- */
    for (const [name, checks] of [
      /* Judul periode mengikuti hasil lib/periode-resolver: sample BKU ini mencakup
       * Januari 2026 (satu semester penuh), jadi engine menulis "Semester I" —
       * bukan lagi "Triwulan I" seperti masa sebelum periode semester diberlakukan.
       * Nilai lama di skrip ini sudah kedaluwarsa, bukan regresi. Dibetulkan 2026-12-06. */
      ['RO', [['3:F', '69825000'], ['3:A', '20233250']]],
      ['BA REKON', [['7:E', 'SD NEGERI SIDAMEKAR'], ['8:E', '20233250'], ['16:I', '69825000'], ['22:I', '6903636'], ['2:A', 'REALISASI BOS REGULER SEMESTER I TAHUN 2026']]],
      ['SPTJM', [['4:E', 'SD NEGERI SIDAMEKAR'], ['20:I', '6903636']]],
      ['LAM BA REKON', [['10:D', '69825000'], ['14:D', '38304364'], ['2:A', 'REKAPITULASI REALISASI BOS REGULER SEMESTER I TAHUN 2026']]]
    ]) {
      /* Akun sekolah wajib menyertakan NPSN-nya sendiri (SCHOOL_SCOPE_REQUIRED);
       * tanpa itu rute menolak 403 — skrip lama tidak menyertakan NPSN sama sekali. */
      const res = await fetch(BASE + '/api/sheet/' + encodeURIComponent(name) + '?npsn=20233250&max=400', { headers: { Cookie: cookie } });
      const d = res.status === 200 ? await res.json() : { rows: [] };
      check(res.status === 200, 'Sheet ' + name + ' terbaca', 'status ' + res.status);
      for (const [rc, expect] of checks) {
        const v = cellValue(d, rc);
        check(v === String(expect), name + ' r' + rc + ' = ' + expect, 'dapat ' + v);
      }
      console.log('  ' + name + ' totalRows=' + d.totalRows + ' rows=' + (d.rows || []).length);
    }
  } catch (e) {
    console.error('ERROR:', e.message);
    failures += 1;
  } finally {
    bersihkan();
  }

  console.log(failures === 0 ? '\nHASIL: SEMUA PASS' : '\nHASIL: ' + failures + ' FAIL');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
