'use strict';

/*
 * test-period-desktop.js — uji aturan periode pada aplikasi desktop per sekolah.
 *
 * Masalah yang diuji: tiap sekolah memasang aplikasi sendiri dan tidak ada admin
 * yang menetapkan periode lebih dulu. Dua mode:
 *   auto   (bawaan desktop) : periode mengikuti isi berkas, langsung disimpan
 *   strict (seperti daring) : unggahan ditolak kalau periode berbeda
 *
 * Yang diperiksa:
 *   1. Mode strict: periode data != periode aktif  -> 409 PERIOD_MISMATCH
 *   2. Mode auto  : periode data dipakai, periode aktif ikut berubah, data masuk
 *   3. Mode auto  : satu berkas berisi dua semester -> 422 PERIOD_MIXED_IN_FILE
 *   4. Mode auto  : berkas kedua di periode yang sama tetap diterima (idempoten)
 *
 * Jalankan: node scripts/test-period-desktop.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-periode-${process.pid}`);

process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = '3198';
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
  return { status: res.status, data, cookie: (res.headers.getSetCookie && res.headers.getSetCookie()[0] || '').split(';')[0] };
}

function barisBku(periode, jumlah) {
  const rows = [];
  const tahun = Number(String(periode).slice(0, 4));
  const bulan = String(periode).includes('S2') ? 8 : 2;
  for (let i = 1; i <= jumlah; i += 1) {
    rows.push({
      // Parser aplikasi memakai dd/mm/yyyy, bukan ISO.
      tanggal: String(i).padStart(2, '0') + '/' + String(bulan).padStart(2, '0') + '/' + tahun,
      uraian: 'Uji baris ' + i,
      penerimaan: i === 1 ? 1000000 : 0,
      pengeluaran: i === 1 ? 0 : 10000,
      saldo: 0,
      periode
    });
  }
  return rows;
}

(async () => {
  fs.mkdirSync(path.join(TMP, 'data'), { recursive: true });

  const db = require('../lib/db-local');
  const now = new Date().toISOString();
  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-1', nama: 'Kabupaten Uji Periode', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-1', kabupaten_id: 'kab-1', nama: 'Kecamatan Uji', nama_normalized: 'kecamatan uji', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-1', npsn: '99990001', nama_sekolah: 'SD UJI PERIODE', nama_normalized: 'sd uji periode', kecamatan_id: 'kec-1', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-1', username: 'sekolah@uji', password_hash: await hashPassword('Rahasia123!'), role: 'SEKOLAH', school_id: 'sc-1', active: 1, created_at: now, updated_at: now } });

  // Admin kabupaten menetapkan periode Semester I 2026 (seperti hasil migrasi produksi).
  const p1 = await db.getOrCreatePeriod({ tahunAnggaran: 2026, semester: 1, namaPeriode: 'Semester I 2026' });
  await db.setActiveAdminPeriod({ kabupatenId: 'kab-1', periodeId: p1.id, tanggalMulai: '2026-01-01', tanggalAkhir: '2026-06-30' });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) break; } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }

  const masuk = await call('POST', '/api/auth/login', { username: 'sekolah@uji', password: 'Rahasia123!' });
  equal('login sekolah', masuk.status, 200);
  const cookie = masuk.cookie;

  console.log('\n[1] Mode strict (meniru versi daring)');
  process.env.BOSP_PERIOD_GATE = 'strict';
  const tolak = await call('POST', '/api/sync-payload', { npsn: '99990001', meta: { npsn: '99990001' }, periode: '2026-S2', bku: barisBku('2026-S2', 2), bhp: [] }, cookie);
  equal('sinkron periode lain ditolak', tolak.status, 409);
  equal('kode galat periode', tolak.data && tolak.data.code, 'PERIOD_MISMATCH');

  console.log('\n[2] Mode auto (bawaan desktop)');
  delete process.env.BOSP_PERIOD_GATE;
  const terima = await call('POST', '/api/sync-payload', { npsn: '99990001', meta: { npsn: '99990001' }, periode: '2026-S2', bku: barisBku('2026-S2', 2), bhp: [] }, cookie);
  equal('sinkron diterima tanpa admin', terima.status, 200);
  equal('periode dilaporkan ke klien', terima.data && terima.data.period && terima.data.period.semester, 2);

  const dataset = await db.request('transaction_datasets', { school_id: 'eq.sc-1', dataset_type: 'eq.BKU' });
  equal('dataset BKU tersimpan', dataset.length >= 1, true);
  const periodeDataset = await db.request('bosp_periods', { id: 'eq.' + (dataset[0] && dataset[0].periode_id) });
  equal('dataset memakai periode Semester II 2026', periodeDataset[0] && periodeDataset[0].semester, 2);
  const barisTersimpan = await db.request('bku', { school_id: 'eq.sc-1' });
  equal('baris BKU ikut tersimpan', barisTersimpan.length, 2);

  const audit = await db.request('audit_log', { action: 'eq.PERIOD_AUTO_SET' });
  equal('perubahan periode tercatat di audit', audit.length, 1);
  const aktif = await db.getActiveAdminPeriod({ kecamatanId: 'kec-1' });
  equal('periode aktif kecamatan ikut berubah', aktif && aktif.semester, 2);
  const masihSatu = await db.request('bosp_periods', { tahun_anggaran: 'eq.2026' });
  equal('tidak ada periode dobel', masihSatu.length, 2);

  console.log('\n[3] Satu berkas dua semester');
  const campur = barisBku('2026-S1', 1).concat(barisBku('2026-S2', 1));
  const tolakCampur = await call('POST', '/api/sync-payload', { npsn: '99990001', meta: { npsn: '99990001' }, bku: campur, bhp: [] }, cookie);
  equal('berkas campur periode ditolak', tolakCampur.status, 422);
  equal('kode galat campur', tolakCampur.data && tolakCampur.data.code, 'PERIOD_MIXED_IN_FILE');

  console.log('\n[4] Sinkron ulang periode yang sama');
  const ulang = await call('POST', '/api/sync-payload', { npsn: '99990001', meta: { npsn: '99990001' }, periode: '2026-S2', bku: barisBku('2026-S2', 3), bhp: [] }, cookie);
  equal('sinkron ulang diterima', ulang.status, 200);
  const barisUlang = await db.request('bku', { school_id: 'eq.sc-1' });
  equal('baris lama diganti, bukan dobel', barisUlang.length, 3);

  db.close();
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
  console.error('[test-period-desktop] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
