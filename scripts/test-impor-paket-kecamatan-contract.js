'use strict';

/*
 * Gate kontrak: impor paket `.bosp` di laptop kecamatan (F3).
 *
 *   A. FUNGSI   — 12 pemeriksaan, idempoten, kunci LOCKED, aturan paket lebih tua.
 *   B. JEJAK    — setiap impor yang diterima meninggalkan audit_log.
 *   C. WIRING   — rute server, guard peran, dan batas ukuran benar-benar terpasang.
 *
 * Basis data uji memakai BOSP_LOCAL_DB ke berkas sementara.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');

const berkasDb = path.join(os.tmpdir(), 'bosp-uji-impor-paket-' + process.pid + '.db');
process.env.BOSP_LOCAL_DB = berkasDb;

const db = require('../lib/db-local');
const paket = require('../lib/paket-sekolah');
const ekspor = require('../lib/paket-ekspor');
const impor = require('../lib/paket-impor');
const { sha256 } = require('../lib/bosp-file');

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

const KAB = 'kab-subang';
const KEC_A = 'kec-purwadadi';
const KEC_B = 'kec-cibogo';
const SEKOLAH = 'sch-purwadadi-1';
const SEKOLAH_B = 'sch-cibogo-1';
const ADMIN = 'usr-admin-kec';
const PERIODE = 'per-2026-s1';
const ACTIVE = { id: PERIODE, tahun_anggaran: 2026, semester: 1 };
const ADMIN_KEC = { id: ADMIN, role: 'ADMIN_KECAMATAN', kecamatanId: KEC_A };

async function isiFixtures() {
  await db.request('kabupaten', {}, { method: 'POST', body: { id: KAB, nama: 'Subang' } });
  await db.request('kecamatan', {}, { method: 'POST', body: { id: KEC_A, kabupaten_id: KAB, nama: 'Purwadadi', nama_normalized: 'purwadadi' } });
  await db.request('kecamatan', {}, { method: 'POST', body: { id: KEC_B, kabupaten_id: KAB, nama: 'Cibogo', nama_normalized: 'cibogo' } });
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: SEKOLAH, npsn: '20512345', nama_sekolah: 'SDN PURWADADI I', nama_normalized: 'SDN PURWADADI I', status: 'NEGERI', kecamatan_id: KEC_A, active: 1 }
  });
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: SEKOLAH_B, npsn: '20599999', nama_sekolah: 'SDN CIBOGO I', nama_normalized: 'SDN CIBOGO I', status: 'NEGERI', kecamatan_id: KEC_B, active: 1 }
  });
  await db.request('users', {}, {
    method: 'POST',
    body: { id: ADMIN, username: 'adminkec', role: 'ADMIN_KECAMATAN', kecamatan_id: KEC_A, kabupaten_id: KAB, active: 1 }
  });
  await db.request('bosp_periods', {}, {
    method: 'POST',
    body: { id: PERIODE, tahun_anggaran: 2026, semester: 1, nama_periode: 'Semester I 2026', status: 'OPEN' }
  });

  const dsBku = 'ds-bku';
  const dsBhp = 'ds-bhp';
  await db.request('transaction_datasets', {}, {
    method: 'POST',
    body: { id: dsBku, school_id: SEKOLAH, periode_id: PERIODE, dataset_type: 'BKU', status: 'SYNCED', source_filename: 'BKU.pdf', source_hash: 'hash-sumber', uploaded_at: '2026-02-10T04:00:00.000Z' }
  });
  await db.request('transaction_datasets', {}, {
    method: 'POST',
    body: { id: dsBhp, school_id: SEKOLAH, periode_id: PERIODE, dataset_type: 'BHP', status: 'SYNCED', source_filename: 'BHP.pdf', source_hash: 'hash-sumber', uploaded_at: '2026-02-10T04:00:00.000Z' }
  });
  for (let i = 1; i <= 3; i += 1) {
    await db.request('bku', {}, {
      method: 'POST',
      body: { school_id: SEKOLAH, periode: '2026-S1', periode_id: PERIODE, dataset_id: dsBku, tanggal: '2026-01-0' + i, kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '0' + i, uraian: 'Belanja ' + i, penerimaan: 0, pengeluaran: 100000 * i, saldo: 9000000 - 100000 * i, source_row: i }
    });
  }
  for (let i = 1; i <= 2; i += 1) {
    await db.request('bhp', {}, {
      method: 'POST',
      body: { school_id: SEKOLAH, periode: '2026-S1', periode_id: PERIODE, dataset_id: dsBhp, tanggal: '2026-01-1' + i, kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '0' + i, id_barang: 'B00' + i, uraian: 'Barang ' + i, jumlah: 2, harga_satuan: 50000, realisasi: 100000, source_row: i }
    });
  }
}

async function kosongkanSekolah() {
  await db.request('bku', { school_id: 'eq.' + SEKOLAH }, { method: 'DELETE' });
  await db.request('bhp', { school_id: 'eq.' + SEKOLAH }, { method: 'DELETE' });
  await db.request('transaction_datasets', { school_id: 'eq.' + SEKOLAH }, { method: 'DELETE' });
}

async function bongkar(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const isi = {};
  for (const nama of Object.keys(zip.files)) {
    if (zip.files[nama].dir) continue;
    isi[nama] = await zip.files[nama].async('string');
  }
  return isi;
}

async function bangun(isi) {
  const zip = new JSZip();
  for (const nama of Object.keys(isi)) zip.file(nama, isi[nama]);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

/* Ubah manifest/tabel lalu hitung ulang checksum — supaya yang diuji benar-benar
 * isi paket, bukan kegagalan checksum. */
async function ubahPaket(buffer, ubah) {
  const isi = await bongkar(buffer);
  const manifest = JSON.parse(isi['manifest.json']);
  const tabel = {
    transaction_datasets: isi['tables/transaction_datasets.ndjson'],
    bku: isi['tables/bku.ndjson'],
    bhp: isi['tables/bhp.ndjson']
  };
  await ubah({ manifest, tabel });
  for (const nama of Object.keys(tabel)) {
    isi['tables/' + nama + '.ndjson'] = tabel[nama];
    manifest.checksums[nama] = sha256(tabel[nama] || '');
    manifest.counts[nama] = String(tabel[nama] || '').split('\n').filter(Boolean).length;
  }
  manifest.totalRows = Object.values(manifest.counts).reduce((a, b) => a + b, 0);
  isi['manifest.json'] = JSON.stringify(manifest, null, 2) + '\n';
  return bangun(isi);
}

async function jumlahBaris(jenis) {
  const ds = await db.getTransactionDataset({ schoolId: SEKOLAH, periodeId: PERIODE, datasetType: jenis, includeRows: true });
  return ds ? ds.rows.length : 0;
}

async function main() {
  await isiFixtures();
  const asli = await ekspor.susunPaketSekolah({ schoolId: SEKOLAH, periodeId: PERIODE, appVersion: '1.0.7' });
  await kosongkanSekolah();

  /* ---------- A. FUNGSI ---------- */

  let hasil = null;
  await uji('paket sah diterima dan menulis dataset SYNCED', async () => {
    hasil = await impor.imporPaket({ buffer: asli.buffer, namaBerkas: asli.namaBerkas, admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(hasil.status, 'diterima', 'status: ' + hasil.status + ' ' + hasil.kode + ' ' + hasil.alasan);
    assert.deepStrictEqual(hasil.ditulis.sort(), ['BHP', 'BKU']);
    assert.strictEqual(hasil.datasetStatus, 'SYNCED');
    assert.strictEqual(await jumlahBaris('BKU'), 3);
    assert.strictEqual(await jumlahBaris('BHP'), 2);
  });

  await uji('impor ulang berkas yang sama tidak menggandakan data', async () => {
    const ulang = await impor.imporPaket({ buffer: asli.buffer, namaBerkas: asli.namaBerkas, admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(ulang.status, 'diterima');
    assert.strictEqual(ulang.kode, 'TIDAK_BERUBAH');
    assert.strictEqual(await jumlahBaris('BKU'), 3);
    assert.strictEqual(await jumlahBaris('BHP'), 2);
  });

  await uji('impor meninggalkan jejak audit_log', async () => {
    const logs = await db.request('audit_log', { action: 'eq.IMPORT_PAKET_SEKOLAH', limit: '5' });
    assert.ok(logs.length >= 1, 'audit_log kosong');
    assert.strictEqual(logs[0].school_id, SEKOLAH);
  });

  await uji('NPSN di luar master ditolak SCHOOL_NOT_FOUND', async () => {
    const palsu = await ubahPaket(asli.buffer, ({ manifest }) => { manifest.npsn = '99999999'; });
    const r = await impor.imporPaket({ buffer: palsu, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.status, 'ditolak');
    assert.strictEqual(r.kode, 'SCHOOL_NOT_FOUND');
  });

  await uji('nama sekolah tidak cocok ditolak SCHOOL_MISMATCH', async () => {
    const palsu = await ubahPaket(asli.buffer, ({ manifest }) => { manifest.namaSekolah = 'SDN LAIN SEKALI'; });
    const r = await impor.imporPaket({ buffer: palsu, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.kode, 'SCHOOL_MISMATCH');
  });

  await uji('sekolah di kecamatan lain ditolak REGIONAL_SCOPE_FORBIDDEN', async () => {
    const palsu = await ubahPaket(asli.buffer, ({ manifest }) => {
      manifest.npsn = '20599999';
      manifest.namaSekolah = 'SDN CIBOGO I';
    });
    const r = await impor.imporPaket({ buffer: palsu, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.kode, 'REGIONAL_SCOPE_FORBIDDEN');
  });

  await uji('periode berbeda dengan periode aktif ditolak PERIOD_MISMATCH', async () => {
    const r = await impor.imporPaket({ buffer: asli.buffer, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: { id: 'lain', tahun_anggaran: 2026, semester: 2 } });
    assert.strictEqual(r.kode, 'PERIOD_MISMATCH');
  });

  await uji('tanpa periode aktif ditolak PERIOD_MISMATCH dengan pesan yang jelas', async () => {
    const r = await impor.imporPaket({ buffer: asli.buffer, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: null });
    assert.strictEqual(r.kode, 'PERIOD_MISMATCH');
    assert.ok(String(r.alasan).includes('belum diset'), 'pesan tidak menjelaskan periode belum diset');
  });

  await uji('dataset LOCKED tidak bisa ditimpa (DATASET_IMMUTABLE)', async () => {
    await db.request('transaction_datasets', { school_id: 'eq.' + SEKOLAH, dataset_type: 'eq.BKU' }, { method: 'PATCH', body: { status: 'LOCKED' } });
    const beda = await ubahPaket(asli.buffer, ({ tabel }) => {
      tabel.bku = tabel.bku.replace('"uraian":"Belanja 1"', '"uraian":"Belanja 1 diubah"');
    });
    const r = await impor.imporPaket({ buffer: beda, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.kode, 'DATASET_IMMUTABLE');
    await db.request('transaction_datasets', { school_id: 'eq.' + SEKOLAH, dataset_type: 'eq.BKU' }, { method: 'PATCH', body: { status: 'SYNCED' } });
  });

  await uji('paket lebih tua dari data tersimpan ditolak / perlu tinjau', async () => {
    const tua = await ubahPaket(asli.buffer, ({ manifest, tabel }) => {
      manifest.uploadedAt = '2026-01-01T00:00:00.000Z';
      tabel.bku = tabel.bku.replace('"uraian":"Belanja 1"', '"uraian":"Belanja 1 versi lama"');
    });
    const r = await impor.imporPaket({ buffer: tua, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.ok(['perlu_tinjau', 'ditolak'].includes(r.status), 'status tak terduga: ' + r.status);
    assert.ok(['PERLU_TINJAU', 'STALE_PACKAGE'].includes(r.kode), 'kode tak terduga: ' + r.kode);
    assert.strictEqual(await jumlahBaris('BKU'), 3, 'data lama ikut berubah');
  });

  await uji('berkas rusak ditolak BERKAS_RUSAK', async () => {
    const isi = await bongkar(asli.buffer);
    isi['tables/bku.ndjson'] = isi['tables/bku.ndjson'].replace('Belanja 1', 'Belanja 1 rusak');
    const rusak = await bangun(isi);
    const r = await impor.imporPaket({ buffer: rusak, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.kode, 'BERKAS_RUSAK');
  });

  await uji('paket migrasi penuh ditolak KIND_TIDAK_DIDUKUNG', async () => {
    const isi = await bongkar(asli.buffer);
    const manifest = JSON.parse(isi['manifest.json']);
    manifest.kind = 'desktop-migration';
    isi['manifest.json'] = JSON.stringify(manifest);
    const r = await impor.imporPaket({ buffer: await bangun(isi), namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.kode, 'KIND_TIDAK_DIDUKUNG');
  });

  await uji('gagal tulis di tengah → BKU dipulihkan, tidak tersimpan separuh', async () => {
    const sebelum = await jumlahBaris('BKU');
    const beda = await ubahPaket(asli.buffer, ({ manifest, tabel }) => {
      manifest.uploadedAt = '2026-03-01T00:00:00.000Z';
      tabel.bku = tabel.bku.replace(/"uraian":"Belanja 1"/g, '"uraian":"Belanja 1 BARU"');
      tabel.bhp = tabel.bhp.replace(/"uraian":"Barang 1"/g, '"uraian":"Barang 1 BARU"');
    });
    const asliTulis = db.replaceTransactionDataset;
    let panggilan = 0;
    db.replaceTransactionDataset = async (x) => {
      panggilan += 1;
      if (x.datasetType === 'BHP') throw new Error('DISK_PENUH_UJI');
      return asliTulis(x);
    };
    let r;
    try {
      r = await impor.imporPaket({ buffer: beda, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    } finally {
      db.replaceTransactionDataset = asliTulis;
    }
    assert.strictEqual(r.status, 'ditolak');
    assert.strictEqual(r.kode, 'TULIS_GAGAL');
    assert.ok(panggilan >= 2, 'penulisan kedua tidak pernah dicoba');
    assert.strictEqual(await jumlahBaris('BKU'), sebelum, 'BKU tidak dikembalikan');
    const bku = await db.getTransactionDataset({ schoolId: SEKOLAH, periodeId: PERIODE, datasetType: 'BKU', includeRows: true });
    assert.ok(bku.rows.every(row => !String(row.uraian).includes('BARU')), 'baris baru masih tertinggal');
  });

  await uji('paket tanpa baris transaksi ditolak, bukan diterima kosong', async () => {
    const kosong = await ubahPaket(asli.buffer, ({ tabel }) => {
      tabel.bku = '';
      tabel.bhp = '';
    });
    const r = await impor.imporPaket({ buffer: kosong, namaBerkas: 'x.bosp', admin: ADMIN_KEC, activePeriod: ACTIVE });
    assert.strictEqual(r.status, 'ditolak');
    assert.ok(['PAKET_KOSONG', 'DATASET_EMPTY'].includes(r.kode), 'kode tak terduga: ' + r.kode);
  });

  /* ---------- C. WIRING ---------- */

  const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

  await uji('server mendaftarkan rute impor dengan guard dan batas ukuran', () => {
    assert.ok(/app\.post\('\/api\/admin\/region\/impor-paket', requireRegionalUpload, paketUploadMiddleware\.array\('pakets', 50\)/.test(server), 'rute/guard/batas tidak sesuai');
  });

  await uji('rute impor mengembalikan ringkasan per berkas', () => {
    const blok = server.slice(server.indexOf("app.post('/api/admin/region/impor-paket'"));
    const badan = blok.slice(0, 1400);
    assert.ok(badan.includes('ringkasan'), 'tidak ada ringkasan');
    assert.ok(badan.includes('perluTinjau'), 'ringkasan tidak menghitung perlu tinjau');
    assert.ok(badan.includes('activePeriodForAdmin'), 'periode aktif tidak dibaca');
  });

  /* ---------- D. UI: WIRING + KONTRAK LAPORAN (F4) ---------- */

  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

  await uji('markup: input .bosp multiple ada tepat setelah input PDF regional', () => {
    const iRegional = html.indexOf('id="regional-file-input"');
    const iPaket = html.indexOf('id="paket-file-input"');
    assert.ok(iRegional > -1 && iPaket > iRegional, 'input paket tidak ada setelah input PDF');
    const tag = html.slice(iPaket - 60, iPaket + 80);
    assert.ok(/accept="\.bosp"/.test(tag), 'accept .bosp tidak ada');
    assert.ok(/\bmultiple\b/.test(tag), 'multiple tidak ada');
  });

  await uji('markup: panel impor punya 7 kolom laporan + ringkasan', () => {
    const panel = html.slice(html.indexOf('id="paket-impor-panel"'), html.indexOf('id="paket-impor-panel"') + 4000);
    const kolom = (panel.match(/<th scope="col"/g) || []).length;
    assert.strictEqual(kolom, 7, 'jumlah kolom laporan: ' + kolom);
    for (const id of ['paket-impor-periode', 'paket-impor-drop', 'paket-impor-daftar', 'paket-impor-status', 'paket-impor-laporan', 'paket-impor-ringkasan', 'paket-impor-tbody']) {
      assert.ok(panel.includes('id="' + id + '"'), 'elemen hilang: ' + id);
    }
  });

  await uji('wiring: setiap kontrol punya listener yang benar-benar memanggil handler', () => {
    const wajib = [
      ["$('#btn-paket-pilih')?.addEventListener('click'", 'tombol Pilih Berkas'],
      ["$('#paket-impor-drop')?.addEventListener('click'", 'klik drop zone'],
      ["paketFileInput?.addEventListener('change'", 'input berkas'],
      ["$('#btn-paket-impor')?.addEventListener('click', jalankanImporPaket)", 'tombol Impor'],
      ["$('#btn-paket-bersihkan')?.addEventListener('click'", 'tombol Kosongkan'],
      ["$('#paket-impor-daftar')?.addEventListener('click'", 'hapus berkas per item'],
      ["paketDrop.addEventListener('drop'", 'tarik-lepas berkas']
    ];
    for (const [pola, label] of wajib) assert.ok(app.includes(pola), 'listener hilang: ' + label);
  });

  await uji('wiring: impor mengirim field `pakets` ke rute yang benar, bukan sekadar string', () => {
    const blok = app.slice(app.indexOf('async function jalankanImporPaket()'), app.indexOf('async function jalankanImporPaket()') + 1800);
    assert.ok(blok.includes("fetch('/api/admin/region/impor-paket'"), 'rute impor tidak dipanggil');
    assert.ok(blok.includes("fd.append('pakets'"), 'field pakets tidak dikirim');
    assert.ok(blok.includes('renderLaporanPaket(data)'), 'laporan tidak dirender dari jawaban server');
  });

  // Sejak 2026-11-27 panel impor punya TAB sendiri, jadi gate peran pindah ke menu
  // sidebar (bukan lagi di dalam renderEditor). Yang dijaga tetap sama: hanya
  // ADMIN_KECAMATAN yang bisa membukanya.
  await uji('wiring: tab impor hanya tampil untuk ADMIN_KECAMATAN', () => {
    assert.ok(html.includes('id="nav-impor-paket"'), 'menu impor paket tidak ada di markup');
    assert.ok(/data-module="impor-paket"/.test(html), 'menu impor paket tidak memakai module sendiri');
    const blok = app.slice(app.indexOf("document.querySelector('.nav-item[data-module=\"impor-paket\"]')"), app.indexOf("document.querySelector('.nav-item[data-module=\"impor-paket\"]')") + 400);
    assert.ok(blok.includes("user.role !== 'ADMIN_KECAMATAN'"), 'gate peran menu impor tidak ada');
    assert.ok(blok.includes('classList.toggle'), 'menu tidak pernah disembunyikan/ditampilkan');
  });

  await uji('panel impor berada di tab sendiri, bukan di atas tabel BKU/BHP', () => {
    const panelEditor = html.slice(html.indexOf('id="panel-editor"'), html.indexOf('id="panel-impor-paket"'));
    assert.ok(!panelEditor.includes('id="paket-impor-panel"'), 'panel impor masih menumpang di panel editor');
    assert.ok(!panelEditor.includes('id="paket-kelengkapan"'), 'panel kelengkapan masih menumpang di panel editor');
    const seksi = html.slice(html.indexOf('id="panel-impor-paket"'), html.indexOf('id="panel-impor-paket"') + 4000);
    assert.ok(seksi.includes('id="paket-impor-panel"') && seksi.includes('id="paket-kelengkapan"'), 'isi tab impor tidak lengkap');
  });

  await uji('server: rute status-paket memakai guard baca regional', () => {
    assert.ok(/app\.get\('\/api\/admin\/region\/status-paket', requireRegionalRead/.test(server), 'rute status-paket tidak terdaftar dengan guard');
  });

  await uji('kontrak: hasil impor memuat semua kolom yang dirender tabel', () => {
    assert.ok(hasil, 'tidak ada hasil impor untuk diperiksa');
    for (const kunci of ['berkas', 'npsn', 'sekolah', 'periode', 'baris', 'status']) {
      assert.ok(Object.prototype.hasOwnProperty.call(hasil, kunci), 'kolom hilang di hasil impor: ' + kunci);
    }
    assert.ok(['diterima', 'ditolak', 'perlu_tinjau'].includes(hasil.status), 'status di luar tiga nilai tabel');
  });

  /* ---------- E. ALUR PERIKSA → TERUSKAN (F5) ---------- */

  await uji('sekolah hasil impor langsung terbaca editor (sumber editor-schools)', async () => {
    const sekolah = await db.listSchoolsInScope({ kecamatanId: KEC_A, regionalRole: 'ADMIN_KECAMATAN' });
    const payloads = await db.listRegionalTransactionPayloads({
      schoolIds: sekolah.map(s => s.id),
      periodeId: PERIODE,
      regionalRole: 'ADMIN_KECAMATAN',
      includeRows: false
    });
    assert.ok(payloads.some(p => String(p.schoolId) === SEKOLAH), 'sekolah hasil impor tidak terbaca sebagai tersinkron');
    const statuses = payloads.flatMap(p => (p.datasets || []).map(d => String(d.status).toUpperCase()));
    assert.ok(statuses.includes('SYNCED'), 'status bukan SYNCED setelah impor: ' + statuses.join(','));
  });

  await uji('teruskan memakai helper yang sudah ada → status menjadi FORWARDED', async () => {
    const sekolah = await db.listSchoolsInScope({ kecamatanId: KEC_A, regionalRole: 'ADMIN_KECAMATAN' });
    await db.forwardRegionalTransactionDatasets({ schoolIds: sekolah.map(s => s.id), periodeId: PERIODE, userId: ADMIN });
    const bku = await db.getTransactionDataset({ schoolId: SEKOLAH, periodeId: PERIODE, datasetType: 'BKU' });
    const bhp = await db.getTransactionDataset({ schoolId: SEKOLAH, periodeId: PERIODE, datasetType: 'BHP' });
    assert.strictEqual(String(bku.status).toUpperCase(), 'FORWARDED');
    assert.strictEqual(String(bhp.status).toUpperCase(), 'FORWARDED');
  });

  await uji('tidak ada rute forward baru — UI memakai rute yang sudah ada', () => {
    const jumlah = (server.match(/app\.post\('\/api\/admin\/region\/forward'/g) || []).length;
    assert.strictEqual(jumlah, 1, 'rute forward ganda: ' + jumlah);
    const blok = app.slice(app.indexOf('async function teruskanPaket()'), app.indexOf('async function teruskanPaket()') + 900);
    assert.ok(blok.includes("fetch('/api/admin/region/forward'"), 'UI tidak memanggil rute forward yang ada');
  });

  await uji('impor membuang cache editor supaya sekolah baru muncul tanpa restart', () => {
    const blok = server.slice(server.indexOf("app.post('/api/admin/region/impor-paket'"));
    assert.ok(blok.slice(0, 600).includes('invalidateRegionalCache'), 'cache editor tidak dibuang setelah impor');
  });

  await uji('status-paket mengembalikan ringkasan + daftar per sekolah', () => {
    const blok = server.slice(server.indexOf("app.get('/api/admin/region/status-paket'"));
    const badan = blok.slice(0, 2600);
    assert.ok(badan.includes('ringkasan'), 'tidak ada ringkasan');
    assert.ok(badan.includes('sekolah: daftar'), 'daftar per sekolah tidak dikirim');
    assert.ok(badan.includes('belumMasuk'), 'tidak menghitung yang belum masuk');
  });

  await uji('markup: panel kelengkapan punya angka, bar, daftar belum, dan tombol teruskan', () => {
    const kartu = html.slice(html.indexOf('id="paket-kelengkapan"'), html.indexOf('id="paket-kelengkapan"') + 1600);
    for (const id of ['paket-kelengkapan-angka', 'paket-kelengkapan-bar', 'paket-kelengkapan-isi', 'paket-kelengkapan-belum', 'btn-paket-teruskan']) {
      assert.ok(kartu.includes('id="' + id + '"'), 'elemen hilang: ' + id);
    }
    assert.ok(/id="btn-paket-teruskan" type="button" disabled/.test(kartu), 'tombol teruskan harus mulai nonaktif');
  });

  await uji('wiring: kelengkapan dimuat saat tab impor dibuka + tombol punya listener', () => {
    assert.ok(app.includes("$('#btn-paket-teruskan')?.addEventListener('click', teruskanPaket)"), 'listener teruskan hilang');
    const blok = app.slice(app.indexOf("} else if (mod === 'impor-paket')"), app.indexOf("} else if (mod === 'impor-paket')") + 500);
    assert.ok(blok.includes("$('#panel-impor-paket').classList.add('active')"), 'tab impor tidak mengaktifkan panelnya');
    assert.ok(blok.includes('muatInfoPaket()'), 'panel tidak memuat kelengkapan saat dibuka');
    assert.ok(app.includes('function renderKelengkapanPaket'), 'fungsi render kelengkapan hilang');
  });

  console.log('');
  console.log('Hasil: ' + lulus + ' LULUS, ' + gagal + ' GAGAL');
  if (gagal) {
    console.log(daftarGagal.map(x => ' - ' + x).join('\n'));
    process.exitCode = 1;
  }
}

main()
  .catch(e => {
    console.error('GALAT UJI:', e);
    process.exitCode = 1;
  })
  .finally(() => {
    try { db.close(); } catch (_) {}
    try { if (fs.existsSync(berkasDb)) fs.unlinkSync(berkasDb); } catch (_) {}
  });
