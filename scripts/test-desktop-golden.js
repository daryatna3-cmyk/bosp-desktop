'use strict';

/*
 * test-desktop-golden.js — uji Tahap 6 untuk jalur utama versi desktop:
 * unggah PDF → parsing → review → unduh Excel/PDF → Sinkron → data tetap.
 *
 * Yang diuji:
 *   1. Golden parser: hasil parsing 3 contoh PDF dibandingkan dengan fixture
 *      (jumlah baris, total penerimaan/pengeluaran/BHP, cuplikan baris).
 *   2. Jalur HTTP sungguhan: login sekolah → unggah PDF → ekspor Excel & PDF →
 *      Sinkron → isi basis data.
 *   3. Kasus pinggir: berkas bukan PDF, PDF milik sekolah lain, PDF rusak
 *      (server harus tetap hidup).
 *
 * Basis data uji memakai folder sementara; data asli tidak disentuh.
 * Jalankan: node scripts/test-desktop-golden.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scryptAsync = promisify(crypto.scrypt);
const { parsePdf } = require('../lib/parser');

const ROOT = path.resolve(__dirname, '..');
const TMP = path.join(ROOT, 'data', `.tmp-golden-${process.pid}`);

/* `sample/*.pdf` adalah dokumen sekolah NYATA dan sengaja tidak ikut repo (.gitignore).
 * Uji ini membaca dua PDF contoh; tanpa keduanya tidak ada yang bisa diuji. Di klon
 * baru/GitHub Actions berhenti dengan kode 0 + alasan, bukan gagal. */
const PDF_DIPAKAI = ['sample-bku-bhp.pdf', 'BKU KORANJI.pdf'];
const PDF_HILANG = PDF_DIPAKAI.filter(n => !fs.existsSync(path.join(ROOT, 'sample', n)));
if (PDF_HILANG.length) {
  require('./_fixture').lewatiUji('test-desktop-golden', PDF_HILANG);
  process.exit(0);
}

process.env.BOSP_APPDATA = TMP;
delete process.env.BOSP_DATA_DIR;
delete process.env.BOSP_TEMPLATE_DIR;
delete process.env.BOSP_BACKUP_DIR;
delete process.env.BOSP_LOCAL_DB;
process.env.BOSP_LOCAL_DB = path.join(TMP, 'data', 'bosp.db');
process.env.PORT = '3197';
process.env.BOSP_AUTH_RATE_LIMIT = '1000';
process.env.BOSP_API_RATE_LIMIT = '10000';
process.env.BOSP_BACKUP_DISABLED = 'true';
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

function angka(nilai) {
  if (typeof nilai === 'number') return Math.round(nilai * 100) / 100;
  const teks = String(nilai === null || nilai === undefined ? '' : nilai).trim();
  if (!teks) return 0;
  const bersih = teks.replace(/[^0-9,.-]/g, '');
  const normal = bersih.includes(',') && !bersih.includes('.')
    ? bersih.replace(/\./g, '').replace(',', '.')
    : bersih.replace(/\./g, '');
  const n = Number(normal);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function totalBku(rows, kolom) {
  return Math.round(rows.reduce((s, r) => s + angka(r[kolom]), 0) * 100) / 100;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return 'scrypt$' + salt.toString('base64url') + '$' + Buffer.from(key).toString('base64url');
}

const base = 'http://127.0.0.1:3197';
async function call(method, url, body, cookie) {
  const headers = {};
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(base + url, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined
  });
  const tipe = res.headers.get('content-type') || '';
  let data = null;
  if (/json/.test(tipe)) { try { data = await res.json(); } catch (_) {} }
  const buffer = /json/.test(tipe) ? null : Buffer.from(await res.arrayBuffer());
  return {
    status: res.status,
    data,
    buffer,
    tipe,
    cookie: ((res.headers.getSetCookie && res.headers.getSetCookie()[0]) || '').split(';')[0]
  };
}

/* PDF satu halaman tanpa isi teks: struktur sah, tapi tidak ada yang bisa dibaca. */
function pdfKosong() {
  const objs = [
    '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\r\n',
    '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\r\n',
    '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<<>>/Contents 4 0 R>>endobj\r\n',
    '4 0 obj<</Length 0>>stream\r\n\r\nendstream endobj\r\n'
  ];
  let out = '%PDF-1.4\r\n';
  const offsets = [];
  for (const bagian of objs) { offsets.push(out.length); out += bagian; }
  const xref = out.length;
  out += 'xref\r\n0 ' + (objs.length + 1) + '\r\n0000000000 65535 f \r\n';
  for (const off of offsets) out += String(off).padStart(10, '0') + ' 00000 n \r\n';
  out += 'trailer<</Size ' + (objs.length + 1) + '/Root 1 0 R>>\r\nstartxref\r\n' + xref + '\r\n%%EOF';
  return Buffer.from(out, 'latin1');
}

function formPdf(berkas, nama) {
  const fd = new FormData();
  fd.append('pdf', new Blob([fs.readFileSync(berkas)], { type: 'application/pdf' }), nama);
  return fd;
}

(async () => {
  fs.mkdirSync(path.join(TMP, 'data'), { recursive: true });

  console.log('[1] Golden parser (3 contoh PDF)');
  const fixtureDir = path.join(ROOT, 'docs', 'tests', 'golden', 'desktop');
  for (const berkas of fs.readdirSync(fixtureDir).filter(f => f.endsWith('.json'))) {
    const fixture = JSON.parse(fs.readFileSync(path.join(fixtureDir, berkas), 'utf8'));
    const hasil = await parsePdf(fs.readFileSync(path.join(ROOT, fixture.berkas)));
    const bku = hasil.bku || [];
    const bhp = hasil.bhp || [];
    equal(berkas + ': jumlah BKU', bku.length, fixture.jumlah.bku);
    equal(berkas + ': jumlah BHP', bhp.length, fixture.jumlah.bhp);
    equal(berkas + ': total penerimaan', totalBku(bku, 'penerimaan'), fixture.total.penerimaan);
    equal(berkas + ': total pengeluaran', totalBku(bku, 'pengeluaran'), fixture.total.pengeluaran);
    const totalBhp = Math.round(bhp.reduce((s, r) => s + angka(r.realisasi !== undefined ? r.realisasi : angka(r.jumlah) * angka(r.hargaSatuan)), 0) * 100) / 100;
    equal(berkas + ': total BHP', totalBhp, fixture.total.bhp);
    equal(berkas + ': NPSN', String((hasil.meta || {}).npsn || ''), fixture.meta.npsn);
    if (fixture.contoh.bku.length) {
      const pertama = bku[0] || {};
      equal(berkas + ': baris pertama BKU', String(pertama.uraian || '').slice(0, 40), String(fixture.contoh.bku[0].uraian).slice(0, 40));
    }
  }

  console.log('\n[2] Jalur HTTP: unggah → ekspor → sinkron');
  const db = require('../lib/db-local');
  const now = new Date().toISOString();
  const fixtureUtama = JSON.parse(fs.readFileSync(path.join(fixtureDir, 'sample-bku-bhp.json'), 'utf8'));

  await db.request('kabupaten', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kab-g', nama: 'Kabupaten Golden', created_at: now, updated_at: now } });
  await db.request('kecamatan', { on_conflict: 'id' }, { method: 'POST', body: { id: 'kec-g', kabupaten_id: 'kab-g', nama: 'Kecamatan Golden', nama_normalized: 'kecamatan golden', created_at: now, updated_at: now } });
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-g', npsn: fixtureUtama.meta.npsn, nama_sekolah: fixtureUtama.meta.namaSekolah, nama_normalized: String(fixtureUtama.meta.namaSekolah).toLowerCase(), kecamatan_id: 'kec-g', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  await db.request('users', { on_conflict: 'id' }, { method: 'POST', body: { id: 'u-g', username: 'golden@uji', password_hash: await hashPassword('Golden123!'), role: 'SEKOLAH', school_id: 'sc-g', active: 1, created_at: now, updated_at: now } });

  require(path.join(ROOT, 'server.js'));
  const batas = Date.now() + 45000;
  let siap = false;
  while (Date.now() < batas) {
    try { const r = await fetch(base + '/healthz'); if (r.ok) { siap = true; break; } } catch (_) {}
    await new Promise(r => setTimeout(r, 400));
  }
  check('server siap', siap);

  const masuk = await call('POST', '/api/auth/login', { username: 'golden@uji', password: 'Golden123!' });
  equal('login sekolah', masuk.status, 200);
  const cookie = masuk.cookie;

  const unggah = await call('POST', '/api/upload', formPdf(path.join(ROOT, 'sample/sample-bku-bhp.pdf'), 'sample-bku-bhp.pdf'), cookie);
  equal('unggah PDF diterima', unggah.status, 200);
  equal('BKU hasil unggah', (unggah.data.bku || []).length, fixtureUtama.jumlah.bku);
  equal('BHP hasil unggah', (unggah.data.bhp || []).length, fixtureUtama.jumlah.bhp);

  const excel = await call('POST', '/api/export-excel', { npsn: fixtureUtama.meta.npsn }, cookie);
  equal('ekspor Excel 200', excel.status, 200);
  check('Excel berisi berkas xlsx', excel.buffer && excel.buffer.slice(0, 2).toString() === 'PK', excel.buffer ? excel.buffer.length + ' byte' : 'kosong');
  check('ukuran Excel wajar (> 20 KB)', excel.buffer && excel.buffer.length > 20000, excel.buffer ? excel.buffer.length : 0);

  const berkasXlsx = path.join(TMP, 'hasil.xlsx');
  if (excel.buffer) fs.writeFileSync(berkasXlsx, excel.buffer);
  const { viewSheet } = require('../lib/xlsx-ops');
  const sheetBku = await viewSheet('BKU', 12, null, berkasXlsx).catch(() => ({ rows: [] }));
  check('sheet BKU pada Excel berisi baris', (sheetBku.rows || []).length > 0, String((sheetBku.rows || []).length));

  const pdf = await call('POST', '/api/export-pdf', { npsn: fixtureUtama.meta.npsn }, cookie);
  equal('ekspor PDF 200', pdf.status, 200);
  check('PDF diawali %PDF', pdf.buffer && pdf.buffer.slice(0, 4).toString() === '%PDF', pdf.buffer ? pdf.buffer.slice(0, 4).toString() : 'kosong');

  const sinkron = await call('POST', '/api/sync-payload', {
    npsn: fixtureUtama.meta.npsn,
    meta: unggah.data.meta,
    periode: unggah.data.periode,
    bku: unggah.data.bku,
    bhp: unggah.data.bhp,
    sourceFiles: ['sample-bku-bhp.pdf']
  }, cookie);
  equal('sinkron berhasil', sinkron.status, 200);

  const bkuDb = await db.request('bku', { school_id: 'eq.sc-g' });
  const bhpDb = await db.request('bhp', { school_id: 'eq.sc-g' });
  equal('BKU tersimpan di basis data', bkuDb.length, fixtureUtama.jumlah.bku);
  equal('BHP tersimpan di basis data', bhpDb.length, fixtureUtama.jumlah.bhp);
  equal('total penerimaan tersimpan utuh', totalBku(bkuDb, 'penerimaan'), fixtureUtama.total.penerimaan);

  // Durabilitas: baca dari koneksi terpisah (meniru aplikasi dibuka ulang).
  const { DatabaseSync } = require('node:sqlite');
  const cek = new DatabaseSync(process.env.BOSP_LOCAL_DB);
  const jumlahDisk = cek.prepare('select count(*) n from bku').get().n;
  cek.close();
  equal('data tetap ada setelah dibaca ulang dari disk', jumlahDisk, fixtureUtama.jumlah.bku);

  console.log('\n[3] Kasus pinggir');
  const bukanPdf = new FormData();
  bukanPdf.append('pdf', new Blob([Buffer.from('bukan pdf sama sekali')], { type: 'text/plain' }), 'catatan.txt');
  const tolakTeks = await call('POST', '/api/upload', bukanPdf, cookie);
  equal('berkas bukan PDF ditolak 400', tolakTeks.status, 400);
  check('alasan penolakan jelas', /PDF/i.test(String((tolakTeks.data || {}).error || '')), JSON.stringify(tolakTeks.data));

  const pdfRusak = new FormData();
  pdfRusak.append('pdf', new Blob([Buffer.from('%PDF-1.4 ini rusak dan tidak punya isi')], { type: 'application/pdf' }), 'rusak.pdf');
  const tolakRusak = await call('POST', '/api/upload', pdfRusak, cookie);
  check('PDF rusak ditolak dengan status 4xx', tolakRusak.status >= 400 && tolakRusak.status < 500, String(tolakRusak.status));
  const sehat = await call('GET', '/healthz');
  equal('server tetap hidup setelah PDF rusak', sehat.status, 200);

  const pdfSekolahLain = await call('POST', '/api/upload', formPdf(path.join(ROOT, 'sample/BKU KORANJI.pdf'), 'BKU KORANJI.pdf'), cookie);
  check('PDF milik sekolah lain ditolak', pdfSekolahLain.status >= 400 && pdfSekolahLain.status < 500, String(pdfSekolahLain.status) + ' ' + JSON.stringify(pdfSekolahLain.data || {}).slice(0, 120));

  /* PDF tanpa lapisan teks (meniru hasil pindai): ditolak dengan alasan jelas. */
  const pdfTanpaTeks = new FormData();
  pdfTanpaTeks.append('pdf', new Blob([pdfKosong()], { type: 'application/pdf' }), 'pindai.pdf');
  const tolakScan = await call('POST', '/api/upload', pdfTanpaTeks, cookie);
  equal('PDF tanpa teks ditolak 422', tolakScan.status, 422);
  equal('kode galat menyebut bukan OCR', (tolakScan.data || {}).code, 'PDF_TIDAK_TERBACA');
  check('pesan menyarankan cetak ulang PDF asli', /OCR/i.test(String((tolakScan.data || {}).error || '')), String((tolakScan.data || {}).error));

  /* Nama sekolah dengan karakter aneh harus tersimpan & terbaca utuh. */
  const namaAneh = 'SD "UJI" & <CO> Negeri 2';
  await db.request('schools', { on_conflict: 'id' }, { method: 'POST', body: { id: 'sc-aneh', npsn: '99991002', nama_sekolah: namaAneh, nama_normalized: namaAneh.toLowerCase(), kecamatan_id: 'kec-g', provinsi: 'Jawa Barat', active: 1, created_at: now, updated_at: now } });
  const cekAneh = await call('POST', '/api/auth/verify-school', { npsn: '99991002', namaSekolah: namaAneh });
  equal('verifikasi nama sekolah karakter aneh', cekAneh.status, 200);
  equal('nama kembali utuh', cekAneh.data && cekAneh.data.school && cekAneh.data.school.namaSekolah, namaAneh);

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
  console.error('[test-desktop-golden] gagal total:', error);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_) {}
  process.exit(1);
});
