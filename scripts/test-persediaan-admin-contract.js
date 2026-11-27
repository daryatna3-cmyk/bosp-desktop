'use strict';

/*
 * Gate kontrak: PERSEDIAAN di akun admin (permintaan pemilik 2026-11-27).
 *
 * Dua lapis, seperti gate lain:
 *  - WIRING: menu/tab & panel benar-benar terpasang di markup + app.js.
 *  - FUNGSI: server sungguhan dijalankan (port khusus, DB sementara), login sebagai
 *    ADMIN_KECAMATAN, lalu hitung persediaan + unduh template untuk sekolah di
 *    cakupannya — dan ditolak untuk sekolah di luar cakupan.
 *
 * DB uji memakai BOSP_LOCAL_DB ke berkas sementara, jadi bosp.db asli tidak tersentuh.
 */

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { promisify } = require('util');

const scryptAsync = promisify(crypto.scrypt);
const ROOT = path.join(__dirname, '..');
const PORT = 3197;
const BASE = 'http://127.0.0.1:' + PORT;
const berkasDb = path.join(os.tmpdir(), 'bosp-uji-persediaan-' + process.pid + '.db');
process.env.BOSP_LOCAL_DB = berkasDb;
process.env.PORT = String(PORT);
process.env.BOSP_TEST_MODE = 'true';

const db = require('../lib/db-local');

let lulus = 0;
let gagal = 0;
const daftarGagal = [];
async function uji(nama, fn) {
  try {
    await fn();
    lulus += 1;
    console.log('PASS  ' + nama);
  } catch (e) {
    gagal += 1;
    daftarGagal.push(nama + ' → ' + (e && e.message));
    console.log('FAIL  ' + nama + ' → ' + (e && e.message));
  }
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return 'scrypt$' + salt.toString('base64url') + '$' + Buffer.from(key).toString('base64url');
}

const KAB = 'kab-subang';
const KEC = 'kec-purwadadi';
const KEC_LAIN = 'kec-cibogo';
const S1 = 'sch-1';
const S2 = 'sch-2';
const S3 = 'sch-3';
const PERIODE = 'per-2026-s1';
const ADMIN = { username: 'ujipersediaan', password: 'Rahasia-12345' };

async function isiFixtures() {
  await db.request('kabupaten', {}, { method: 'POST', body: { id: KAB, nama: 'Subang' } });
  await db.request('kecamatan', {}, { method: 'POST', body: { id: KEC, kabupaten_id: KAB, nama: 'Purwadadi', nama_normalized: 'purwadadi' } });
  await db.request('kecamatan', {}, { method: 'POST', body: { id: KEC_LAIN, kabupaten_id: KAB, nama: 'Cibogo', nama_normalized: 'cibogo' } });
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: S1, npsn: '20500001', nama_sekolah: 'SDN PURWADADI I', nama_normalized: 'sdn purwadadi i', status: 'NEGERI', kecamatan_id: KEC, kabupaten_id: KAB, active: 1 }
  });
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: S2, npsn: '20500099', nama_sekolah: 'SDN CIBOGO I', nama_normalized: 'sdn cibogo i', status: 'NEGERI', kecamatan_id: KEC_LAIN, kabupaten_id: KAB, active: 1 }
  });
  /* Sekolah besar: satu baris BHP untuk SETIAP barang pada kamus persediaan.
   * Hasilnya jauh melewati 544 baris kapasitas template (dulu menggelembungkan
   * error "Data (N baris) melebihi kapasitas template." dan menggagalkan unduhan
   * semua sekolah). */
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: S3, npsn: '20500002', nama_sekolah: 'SDN PURWADADI II', nama_normalized: 'sdn purwadadi ii', status: 'NEGERI', kecamatan_id: KEC, kabupaten_id: KAB, active: 1 }
  });
  await db.request('users', {}, {
    method: 'POST',
    body: {
      id: 'usr-admin-kec', username: ADMIN.username, password_hash: await hashPassword(ADMIN.password),
      role: 'ADMIN_KECAMATAN', kecamatan_id: KEC, kabupaten_id: KAB, active: 1
    }
  });
  await db.request('bosp_periods', {}, {
    method: 'POST', body: { id: PERIODE, tahun_anggaran: 2026, semester: 1, nama_periode: 'Semester I 2026', status: 'OPEN' }
  });
  await db.replaceTransactionDataset({
    schoolId: S1, periodeId: PERIODE, datasetType: 'BHP',
    rows: [
      { tanggal: '2026-02-10', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '010', id_barang: 'B001', uraian: 'Kertas HVS', jumlah: 10, harga_satuan: 55000, realisasi: 550000, source_row: 1 },
      { tanggal: '2026-02-11', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '011', id_barang: 'B002', uraian: 'Pulpen', jumlah: 20, harga_satuan: 7500, realisasi: 150000, source_row: 2 }
    ],
    sourceFilename: 'BHP-S1.pdf', sourceHash: 'h-bhp-1', parserVersion: 'school-upload-v1', uploadedBy: 'usr-admin-kec',
    metadata: { npsn: '20500001' }
  });
  const kamus = require('../lib/data/korek-persediaan.json');
  const bhpBesar = kamus.master.map((barang, index) => ({
    tanggal: '2026-02-10', kode_kegiatan: '1.01.01', kode_rekening: barang.kodeBelanja,
    nomor_bukti: String(100 + index), id_barang: 'B' + String(index + 1).padStart(3, '0'),
    uraian: barang.uraian, jumlah: 2 + (index % 5), harga_satuan: 10000 + index,
    realisasi: 20000 + index, source_row: index + 1
  }));
  await db.replaceTransactionDataset({
    schoolId: S3, periodeId: PERIODE, datasetType: 'BHP',
    rows: bhpBesar,
    sourceFilename: 'BHP-S3.pdf', sourceHash: 'h-bhp-3', parserVersion: 'school-upload-v1', uploadedBy: 'usr-admin-kec',
    metadata: { npsn: '20500002' }
  });
}

async function login() {
  const res = await fetch(BASE + '/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: ADMIN.username, password: ADMIN.password })
  });
  const set = res.headers.get('set-cookie');
  assert.ok(res.ok && set, 'login admin gagal: ' + res.status);
  return set.split(';')[0];
}

async function tungguServer(ms = 20000) {
  const mulai = Date.now();
  while (Date.now() - mulai < ms) {
    try {
      const res = await fetch(BASE + '/');
      if (res.status === 200) return;
    } catch (_) { /* belum siap */ }
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('server uji tidak siap');
}

const itemBhp = [
  { indeks: 0, uraian: 'Kertas HVS', kodeRekening: '5.1.1.01', jumlah: 10, hargaSatuan: 55000, realisasi: 550000, idBarang: 'B001', sisa: 4 },
  { indeks: 1, uraian: 'Pulpen', kodeRekening: '5.1.1.01', jumlah: 20, hargaSatuan: 7500, realisasi: 150000, idBarang: 'B002', sisa: 20 }
];

async function main() {
  await isiFixtures();

  /* ---------- WIRING: markup & app.js ---------- */
  const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');

  await uji('wiring: menu PERSEDIAAN ada dan bukan menu mati', () => {
    assert.ok(/data-module="rincian-barang"/.test(html), 'menu PERSEDIAAN hilang dari sidebar');
    assert.ok(app.includes("if (['ADMIN_KECAMATAN', 'ADMIN_KABUPATEN'].includes(role)) return true;"), 'gerbang PRO masih menolak admin');
  });

  await uji('wiring: menu SPPD disembunyikan untuk akun admin', () => {
    const blok = app.slice(app.indexOf("document.querySelector('.nav-item[data-module=\"persediaan\"]')"), app.indexOf("document.querySelector('.nav-item[data-module=\"persediaan\"]')") + 200);
    assert.ok(blok.includes("classList.toggle('hidden', admin)"), 'gate SPPD untuk admin tidak ada');
  });

  await uji('wiring: tab PERSEDIAAN admin memuat payload sekolah lebih dulu', () => {
    assert.ok(app.includes("mod === 'bku' || mod === 'bhp' || mod === 'rincian-barang'"), 'tab PERSEDIAAN tidak ikut jalur regional');
    assert.ok(app.includes("if (mod === 'rincian-barang') Promise.resolve(muat).then(() => loadRincianBarangEditor());"), 'persediaan dihitung sebelum payload siap');
  });

  await uji('wiring: dialog unduh persediaan punya pilihan per sekolah + semua sekolah', () => {
    assert.ok(html.includes('id="persediaan-unduh-modal"'), 'dialog unduh persediaan tidak ada');
    assert.ok(html.includes('data-persediaan-mode="SEKOLAH"') && html.includes('data-persediaan-mode="SEMUA"'), 'dua pilihan unduh tidak ada');
    assert.ok(app.includes("$('#persediaan-unduh-sekolah')?.addEventListener"), 'tombol per sekolah tanpa listener');
    assert.ok(app.includes("$('#persediaan-unduh-semua')?.addEventListener"), 'tombol semua sekolah tanpa listener');
  });

  await uji('wiring: unduh per sekolah memakai sekolah aktif dari pager', () => {
    const blok = app.slice(app.indexOf('async function unduhTemplatePersediaan'), app.indexOf('async function unduhTemplatePersediaan') + 1800);
    assert.ok(blok.includes('state.regionalSelectedNpsn'), 'sekolah aktif tidak dipakai sebagai scope');
    assert.ok(blok.includes("'/api/export-persediaan-template'"), 'rute unduh per sekolah tidak dipanggil');
    assert.ok(blok.includes("'/api/admin/export-persediaan-zip'"), 'rute unduh semua sekolah tidak dipanggil');
  });

  await uji('wiring: pager sekolah juga aktif di tab PERSEDIAAN', () => {
    assert.ok(app.includes("const REGIONAL_SCHOOL_TABS = new Set(['bku', 'bhp', 'rincian-barang'])"), 'PERSEDIAAN tidak ikut pager sekolah');
    assert.ok(app.includes("renderTitleScope('#table-title', 'table-title-scope');"), 'nama sekolah tidak ditempel di judul tabel');
  });

  await uji('server: rute persediaan memakai penjaga cakupan, bukan hanya sekolah sendiri', () => {
    assert.ok(server.includes("app.post('/api/persediaan', requirePersediaanScope"), 'rute /api/persediaan belum memakai requirePersediaanScope');
    assert.ok(server.includes("app.post('/api/export-persediaan-template', requirePersediaanScope"), 'rute unduh template belum memakai requirePersediaanScope');
    assert.ok(server.includes("code: 'REGIONAL_SCOPE_FORBIDDEN'"), 'penolakan di luar cakupan hilang');
  });

  /* ---------- FUNGSI: server nyata ---------- */
  require('../server.js');
  await tungguServer();
  const cookie = await login();
  const api = (url, options = {}) => {
    options.headers = { ...(options.headers || {}), Cookie: cookie, 'Content-Type': 'application/json' };
    return fetch(BASE + url, options);
  };

  await uji('PERSEDIAAN admin: sekolah dalam cakupan dihitung (200)', async () => {
    const res = await api('/api/persediaan', { method: 'POST', body: JSON.stringify({ npsn: '20500001', items: itemBhp }) });
    const data = await res.json();
    assert.strictEqual(res.status, 200, 'status ' + res.status + ' ' + JSON.stringify(data).slice(0, 160));
    assert.ok(Array.isArray(data.baris) && data.baris.length > 0, 'tidak ada baris persediaan');
  });

  await uji('PERSEDIAAN admin: sekolah di luar cakupan ditolak (403)', async () => {
    const res = await api('/api/persediaan', { method: 'POST', body: JSON.stringify({ npsn: '20500099', items: itemBhp }) });
    const data = await res.json();
    assert.strictEqual(res.status, 403, 'status ' + res.status);
    assert.strictEqual(data.code, 'REGIONAL_SCOPE_FORBIDDEN');
  });

  await uji('PERSEDIAAN admin: tanpa NPSN ditolak dengan pesan jelas', async () => {
    const res = await api('/api/persediaan', { method: 'POST', body: JSON.stringify({ items: itemBhp }) });
    const data = await res.json();
    assert.strictEqual(res.status, 403);
    assert.strictEqual(data.code, 'SCHOOL_SCOPE_REQUIRED');
  });

  await uji('Unduh template persediaan admin: berkas xlsx benar-benar dibuat', async () => {
    const res = await api('/api/export-persediaan-template', {
      method: 'POST',
      body: JSON.stringify({
        npsn: '20500001', meta: { namaSekolah: 'SDN PURWADADI I', periode: '2026-S1' },
        rincianOverrides: [{ kodePersediaan: '1.1.7.01.001', jumlahBeban: 6 }]
      })
    });
    assert.strictEqual(res.status, 200, 'status ' + res.status);
    assert.match(String(res.headers.get('content-type')), /spreadsheetml/);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(buf.length > 5000, 'berkas terlalu kecil: ' + buf.length);
    assert.strictEqual(buf.slice(0, 2).toString('utf8'), 'PK', 'bukan berkas zip/xlsx');
    const nama = String(res.headers.get('content-disposition') || '');
    assert.ok(/Format Lap Persediaan/i.test(nama), 'nama berkas tidak sesuai pola: ' + nama);
    assert.ok(/SDN PURWADADI I/i.test(nama), 'nama berkas tidak menyebut sekolah: ' + nama);
  });

  await uji('Unduh template persediaan SEMUA sekolah: berkas ZIP berisi xlsx', async () => {
    const res = await api('/api/admin/export-persediaan-zip', { method: 'POST', body: JSON.stringify({}) });
    const buf = Buffer.from(await res.arrayBuffer());
    assert.strictEqual(res.status, 200, 'status ' + res.status + ' ' + buf.toString('utf8').slice(0, 160));
    assert.match(String(res.headers.get('content-type')), /zip/);
    assert.strictEqual(buf.slice(0, 2).toString('utf8'), 'PK', 'bukan berkas zip');
    const JSZip = require('jszip');
    const zip = await JSZip.loadAsync(buf);
    const isi = Object.keys(zip.files).filter(n => n.toLowerCase().endsWith('.xlsx'));
    assert.ok(isi.length >= 1, 'ZIP tidak berisi berkas xlsx');
    // Nama berkas menyebut sekolah supaya bisa dibedakan saat diekstrak.
    assert.ok(/PURWADADI/i.test(isi.join(' ')), 'nama berkas dalam ZIP tidak menyebut sekolah: ' + isi.join(','));
    assert.ok(String(res.headers.get('x-persediaan-files') || '0') !== '0', 'jumlah berkas tidak dilaporkan');
  });

  /* Regresi 2026-11-27: template resmi hanya punya 544 baris data (10..553).
   * Sekolah dengan BHP besar dulu membuat SELURUH unduhan gagal dengan
   * "Data (626 baris) melebihi kapasitas template." Sekarang grid baris diperluas
   * di tempat: tidak ada baris hilang, blok tanda tangan tetap utuh di bawah data. */
  await uji('Unduh SEMUA sekolah tetap berhasil walau satu sekolah >544 baris', async () => {
    const res = await api('/api/admin/export-persediaan-zip', { method: 'POST', body: JSON.stringify({}) });
    const buf = Buffer.from(await res.arrayBuffer());
    assert.strictEqual(res.status, 200, 'status ' + res.status + ' ' + buf.toString('utf8').slice(0, 200));
    const JSZip = require('jszip');
    const zip = await JSZip.loadAsync(buf);
    const daftar = Object.keys(zip.files);
    const besar = daftar.find(n => /PURWADADI II/i.test(n) && n.toLowerCase().endsWith('.xlsx'));
    assert.ok(besar, 'berkas sekolah besar tidak ada di ZIP: ' + daftar.join(', '));
    assert.ok(!daftar.some(n => /INFO - sekolah belum bisa/i.test(n)), 'masih ada sekolah yang dilewati: ' + daftar.join(', '));
    const xlsx = await JSZip.loadAsync(await zip.file(besar).async('nodebuffer'));
    /* Berkas wajib bebas calcChain yang sudah usang. Tanpa ini Excel menampilkan
     * "Kami menemukan masalah dengan beberapa isi ... (Properti perhitungan)" lalu
     * membuang rumus saat memperbaiki berkas (laporan pemilik 2026-11-27). */
    assert.ok(!xlsx.file('xl/calcChain.xml'), 'calcChain.xml masih ada di berkas');
    assert.ok(!/calcChain/.test(await xlsx.file('[Content_Types].xml').async('string')), 'calcChain masih tercatat di [Content_Types].xml');
    assert.ok(!/calcChain/.test(await xlsx.file('xl/_rels/workbook.xml.rels').async('string')), 'calcChain masih tertaut di workbook.xml.rels');
    assert.ok(/fullCalcOnLoad="1"/.test(await xlsx.file('xl/workbook.xml').async('string')), 'fullCalcOnLoad tidak diminta');
    const xml = await xlsx.file('xl/worksheets/sheet3.xml').async('string');
    const nomorBaris = [...xml.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>/g)].map(m => Number(m[1]));
    const barisTerakhir = Math.max(...nomorBaris);
    // Data dimulai baris 10; template asli berhenti di 553 (544 baris).
    assert.ok(barisTerakhir > 553, 'grid tidak diperluas, baris terakhir ' + barisTerakhir);
    const autoFilter = (xml.match(/<autoFilter ref="([A-Z]+\d+):([A-Z]+)(\d+)"/) || []);
    assert.ok(autoFilter[3] && Number(autoFilter[3]) > 553, 'autoFilter tidak ikut diperluas: ' + (autoFilter[0] || '-'));
    assert.ok(new RegExp('r="' + barisTerakhir + '"').test(xml), 'baris terakhir hilang dari sheet');
    // Batas atas area data = ujung autoFilter (template asli 553).
    const barisDataAkhir = Number(autoFilter[3]);
    // Blok tanda tangan tidak boleh tinggal di atas data: sel nama sekolah
    // (formula A2) dan sel tanggalnya harus sudah di bawah baris data terakhir.
    // Seluruh sel (bukan regex malas) supaya sel kosong bergaya `<c .../>` tidak
    // membuat pencarian melompat ke sel berikutnya.
    const selFormula = (kolom, pola) => {
      const hasil = [];
      const re = /<c\b([^>]*\br="([A-Z]{1,3})(\d+)"[^>]*?)(?:\/>|>((?:(?!<\/c>)[\s\S])*?)<\/c>)/g;
      let m;
      while ((m = re.exec(xml))) {
        if (m[2] !== kolom || !m[4]) continue;
        if (pola.test(m[4])) hasil.push({ baris: Number(m[3]), isi: m[4] });
      }
      return hasil;
    };
    const selNama = selFormula('B', /<f>A2<\/f>/).map(x => x.baris);
    assert.strictEqual(selNama.length, 1, 'sel nama sekolah di blok tanda tangan harus tepat satu, dapat ' + selNama.length);
    assert.ok(selNama[0] > barisDataAkhir, 'sel nama sekolah masih menempel di area data: B' + selNama[0] + ' (data sampai ' + barisDataAkhir + ')');
    // Formula di dalam blok yang digeser harus menunjuk sel yang ikut bergeser.
    assert.ok(selFormula('AA', new RegExp('<f>B' + selNama[0] + '</f>')).some(x => x.baris === selNama[0]),
      'formula AA nama tidak ikut bergeser');
    const selTanggal = selFormula('AA', /Lap\. Persediaan 108'!E111/).map(x => x.baris);
    assert.ok(selTanggal.length >= 1, 'sel tanggal tanda tangan tidak ditemukan');
    assert.ok(selTanggal.some(n => n > barisDataAkhir), 'sel tanggal tanda tangan masih di atas data: ' + selTanggal.join(',')
      + ' | data sampai ' + barisDataAkhir + ' | baris terakhir ' + barisTerakhir);
    // Tidak boleh ada sel blok tanda tangan yang tertinggal di tengah area data.
    const bocor = selTanggal.filter(n => n >= 10 && n <= barisDataAkhir);
    assert.deepStrictEqual(bocor, [], 'sel tanda tangan tertinggal di area data: ' + bocor.join(','));
  });

  await uji('Unduh template persediaan admin: di luar cakupan ditolak', async () => {
    const res = await api('/api/export-persediaan-template', {
      method: 'POST', body: JSON.stringify({ npsn: '20500099', meta: {} })
    });
    assert.strictEqual(res.status, 403, 'status ' + res.status);
  });

  console.log('');
  console.log('Hasil: ' + lulus + ' LULUS, ' + gagal + ' GAGAL');
  if (gagal) console.log(daftarGagal.map(x => ' - ' + x).join('\n'));
  process.exitCode = gagal ? 1 : 0;
}

main()
  .catch(e => { console.error('GALAT UJI:', e); process.exitCode = 1; })
  .finally(() => {
    setTimeout(() => {
      try { if (fs.existsSync(berkasDb)) fs.unlinkSync(berkasDb); } catch (_) {}
      process.exit(process.exitCode || 0);
    }, 200);
  });
