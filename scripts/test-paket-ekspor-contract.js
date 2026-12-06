'use strict';

/*
 * Gate kontrak: ekspor paket `.bosp` dari sisi sekolah (F2).
 *
 *   A. FUNGSI  — paket yang disusun benar-benar berisi data periode yang diminta,
 *                tanpa id internal, dan bisa dibaca balik oleh bacaPaket().
 *   B. WIRING  — rute server + tombol/jendela di UI benar-benar terpasang dan
 *                saling memanggil (pelajaran dari bug upload multi-file: kode yang
 *                ada tetapi tidak tersambung pernah lolos).
 *
 * Basis data uji memakai BOSP_LOCAL_DB ke berkas sementara, jadi bosp.db asli
 * tidak tersentuh.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const berkasDb = path.join(os.tmpdir(), 'bosp-uji-paket-ekspor-' + process.pid + '.db');
process.env.BOSP_LOCAL_DB = berkasDb;

const db = require('../lib/db-local');
const paket = require('../lib/paket-sekolah');
const ekspor = require('../lib/paket-ekspor');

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

async function harusGagal(kode, fn) {
  let galat = null;
  try {
    await fn();
  } catch (e) {
    galat = e;
  }
  assert.ok(galat, 'seharusnya gagal dengan ' + kode + ', tetapi berhasil');
  assert.strictEqual(galat.kode || galat.code, kode, 'kode galat: ' + (galat.kode || galat.code) + ' (' + galat.message + ')');
}

/* ---------- data uji ---------- */

const KAB = 'kab-subang';
const KEC = 'kec-purwadadi';
const SEKOLAH = 'sch-purwadadi-1';
const SEKOLAH_KOSONG = 'sch-tanpa-data';
const P1 = 'per-2026-s1';
const P2 = 'per-2026-s2';

async function siapkanData() {
  await db.request('kabupaten', {}, { method: 'POST', body: { id: KAB, nama: 'Subang' } });
  await db.request('kecamatan', {}, { method: 'POST', body: { id: KEC, kabupaten_id: KAB, nama: 'Purwadadi', nama_normalized: 'purwadadi' } });
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: SEKOLAH, npsn: '20512345', nama_sekolah: 'SDN PURWADADI I', nama_normalized: 'SDN PURWADADI I', status: 'NEGERI', kecamatan_id: KEC, active: 1 }
  });
  await db.request('schools', {}, {
    method: 'POST',
    body: { id: SEKOLAH_KOSONG, npsn: '20599999', nama_sekolah: 'SDN TANPA DATA', nama_normalized: 'SDN TANPA DATA', status: 'NEGERI', kecamatan_id: KEC, active: 1 }
  });
  await db.request('bosp_periods', {}, { method: 'POST', body: { id: P1, tahun_anggaran: 2026, semester: 1, nama_periode: 'Semester I 2026', status: 'OPEN' } });
  await db.request('bosp_periods', {}, { method: 'POST', body: { id: P2, tahun_anggaran: 2026, semester: 2, nama_periode: 'Semester II 2026', status: 'OPEN' } });

  await isiPeriode(P1, 'S1', '2026-02-10T04:00:00.000Z');
  await isiPeriode(P2, 'S2', '2026-08-10T04:00:00.000Z');
}

async function isiPeriode(periodeId, tanda, uploadedAt) {
  const dsBku = 'ds-' + tanda + '-bku';
  const dsBhp = 'ds-' + tanda + '-bhp';
  await db.request('transaction_datasets', {}, {
    method: 'POST',
    body: { id: dsBku, school_id: SEKOLAH, periode_id: periodeId, dataset_type: 'BKU', status: 'SYNCED', source_filename: 'BKU ' + tanda + '.pdf', source_hash: 'hash-bku-' + tanda, parser_version: 'school-sync-v1', uploaded_at: uploadedAt }
  });
  await db.request('transaction_datasets', {}, {
    method: 'POST',
    body: { id: dsBhp, school_id: SEKOLAH, periode_id: periodeId, dataset_type: 'BHP', status: 'SYNCED', source_filename: 'BHP ' + tanda + '.pdf', source_hash: 'hash-bhp-' + tanda, parser_version: 'school-sync-v1', uploaded_at: uploadedAt }
  });

  await db.request('bku', {}, {
    method: 'POST',
    body: { school_id: SEKOLAH, periode: '2026-' + tanda, periode_id: periodeId, dataset_id: dsBku, tanggal: '2026-01-05', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '01', uraian: 'Belanja ATK ' + tanda, penerimaan: 0, pengeluaran: 150000, saldo: 9850000, source_row: 1 }
  });
  await db.request('bku', {}, {
    method: 'POST',
    body: { school_id: SEKOLAH, periode: '2026-' + tanda, periode_id: periodeId, dataset_id: dsBku, tanggal: '2026-01-08', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.02', nomor_bukti: '02', uraian: 'Belanja listrik ' + tanda, penerimaan: 0, pengeluaran: 250000, saldo: 9600000, source_row: 2 }
  });
  await db.request('bhp', {}, {
    method: 'POST',
    body: { school_id: SEKOLAH, periode: '2026-' + tanda, periode_id: periodeId, dataset_id: dsBhp, tanggal: '2026-01-10', kdjns: '1', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '01', id_barang: 'B001', uraian: 'Kertas HVS ' + tanda, jumlah: 10, harga_satuan: 55000, realisasi: 550000, source_row: 1 }
  });
}

/* ---------- A. FUNGSI ---------- */

async function ujiFungsi() {
  const hasil = await ekspor.susunPaketSekolah({ schoolId: SEKOLAH, periodeId: P1, appVersion: '1.0.7' });
  const baca = await paket.bacaPaket(hasil.buffer);

  await uji('nama berkas memakai NPSN + periode yang diminta', () => {
    assert.strictEqual(hasil.namaBerkas, 'BOSP-20512345-2026-S1.bosp');
  });

  await uji('manifest membawa identitas sekolah dan kecamatan', () => {
    assert.strictEqual(baca.manifest.npsn, '20512345');
    assert.strictEqual(baca.manifest.namaSekolah, 'SDN PURWADADI I');
    assert.strictEqual(baca.manifest.kecamatan, 'Purwadadi');
    assert.strictEqual(baca.manifest.kabupaten, 'Subang');
    assert.deepStrictEqual(baca.manifest.periode, { tahun: 2026, semester: 1 });
  });

  await uji('jumlah baris paket sama dengan isi basis data', () => {
    assert.strictEqual(baca.tables.bku.length, 2);
    assert.strictEqual(baca.tables.bhp.length, 1);
    assert.strictEqual(baca.tables.transaction_datasets.length, 2);
    assert.strictEqual(baca.manifest.totalRows, 5);
  });

  await uji('paket hanya memuat data periode yang diminta', () => {
    assert.ok(baca.tables.bku.every(r => String(r.uraian).includes('S1')), 'ada baris semester lain ikut');
  });

  await uji('baris paket tidak membawa id internal maupun jejak pengguna', () => {
    const kunciTerlarang = ['id', 'dataset_id', 'school_id', 'periode_id', 'created_by', 'updated_by', 'created_at', 'updated_at'];
    for (const baris of baca.tables.bku.concat(baca.tables.bhp)) {
      for (const kunci of kunciTerlarang) {
        assert.ok(!(kunci in baris), 'kolom internal ikut: ' + kunci);
      }
    }
  });

  await uji('paket periode lain memuat periode itu saja', async () => {
    const hasil2 = await ekspor.susunPaketSekolah({ schoolId: SEKOLAH, periodeId: P2 });
    const baca2 = await paket.bacaPaket(hasil2.buffer);
    assert.deepStrictEqual(baca2.manifest.periode, { tahun: 2026, semester: 2 });
    assert.strictEqual(hasil2.namaBerkas, 'BOSP-20512345-2026-S2.bosp');
    assert.ok(baca2.tables.bku.every(r => String(r.uraian).includes('S2')), 'baris S1 ikut di paket S2');
  });

  await uji('tanpa periodeId, dipakai periode tersinkron terbaru', async () => {
    const tanpa = await ekspor.susunPaketSekolah({ schoolId: SEKOLAH });
    assert.strictEqual(tanpa.periode.tahun, 2026, 'tahun terpilih: ' + JSON.stringify(tanpa.periode));
    assert.strictEqual(tanpa.periode.semester, 2, 'semester terpilih: ' + JSON.stringify(tanpa.periode));
  });

  await uji('daftar periode hanya berisi periode yang punya dataset', async () => {
    const daftar = await ekspor.daftarPeriode(SEKOLAH);
    assert.strictEqual(daftar.length, 2);
    assert.strictEqual(daftar[0].semester, 2, 'urutan harus semester terbaru lebih dulu');
    assert.ok(daftar[0].jenis.includes('BKU') && daftar[0].jenis.includes('BHP'));
  });

  await uji('sekolah tanpa data ditolak PAKET_KOSONG', async () => {
    await harusGagal('PAKET_KOSONG', () => ekspor.susunPaketSekolah({ schoolId: SEKOLAH_KOSONG }));
  });

  await uji('periode yang tidak ada ditolak PERIODE_TIDAK_DITEMUKAN', async () => {
    await harusGagal('PERIODE_TIDAK_DITEMUKAN', () => ekspor.susunPaketSekolah({ schoolId: SEKOLAH, periodeId: 'per-tidak-ada' }));
  });

  await uji('schoolId kosong ditolak SCHOOL_SCOPE_REQUIRED', async () => {
    await harusGagal('SCHOOL_SCOPE_REQUIRED', () => ekspor.susunPaketSekolah({}));
  });
}

/* ---------- B. WIRING ---------- */

function bacaTeks(relatif) {
  return fs.readFileSync(path.join(__dirname, '..', relatif), 'utf8');
}

async function ujiWiring() {
  const server = bacaTeks('server.js');
  const html = bacaTeks('public/index.html');
  const klien = bacaTeks('public/app.js');

  await uji('server mendaftarkan rute ekspor + daftar periode', () => {
    assert.ok(/app\.post\('\/api\/sekolah\/ekspor-paket'/.test(server), 'rute POST ekspor-paket tidak ada');
    assert.ok(/app\.get\('\/api\/sekolah\/paket-periode'/.test(server), 'rute GET paket-periode tidak ada');
  });

  await uji('rute ekspor memakai schoolId dari sesi, bukan dari body', () => {
    const blok = server.slice(server.indexOf("app.post('/api/sekolah/ekspor-paket'"));
    const badan = blok.slice(0, 900);
    assert.ok(badan.includes('requireSchoolSession'), 'guard sesi sekolah tidak dipasang');
    assert.ok(badan.includes('req.currentUser.schoolId'), 'schoolId tidak diambil dari sesi');
    assert.ok(!/req\.body\.schoolId/.test(badan), 'schoolId diambil dari body — bisa dipakai untuk sekolah lain');
  });

  await uji('UI punya tombol dan jendela ekspor paket', () => {
    /* Id tombol berubah dari `btn-ekspor-paket` menjadi `nav-ekspor-paket` ketika
     * pintasan ini dipindah ke deretan menu samping. Uji lama masih menuntut id
     * lama sehingga selalu merah walau fiturnya sehat (dibetulkan 2026-12-06).
     * Yang dijaga sekarang: tombolnya benar-benar ada, dan memang sebuah menu. */
    assert.ok(html.includes('id="nav-ekspor-paket"'), 'tombol #nav-ekspor-paket tidak ada');
    assert.ok(/<button[^>]*class="[^"]*nav-item[^"]*"[^>]*id="nav-ekspor-paket"|<button[^>]*id="nav-ekspor-paket"[^>]*class="[^"]*nav-item/.test(html),
      'tombol ekspor paket bukan menu navigasi (class nav-item hilang)');
    assert.ok(html.includes('id="paket-ekspor-modal"'), 'jendela #paket-ekspor-modal tidak ada');
    assert.ok(html.includes('id="paket-ekspor-periode"'), 'pemilih periode tidak ada');
  });

  await uji('tombol benar-benar tersambung ke handler dan endpoint', () => {
    /* Satu id dipakai di DUA tempat: pegangan `eksporPaketControl` (untuk
     * menyembunyikan tombol per peran) dan pemasangan listener. Kalau keduanya
     * berbeda, tombol bisa terlihat tetapi tidak berfungsi — persis jenis bug
     * yang uji ini dijaga. */
    assert.ok(klien.includes("const eksporPaketControl = $('#nav-ekspor-paket')"),
      'pegangan tombol tidak menunjuk #nav-ekspor-paket');
    assert.ok(klien.includes("$('#nav-ekspor-paket')?.addEventListener"),
      'tidak ada listener pada tombol ekspor');
    assert.ok(!klien.includes('#btn-ekspor-paket'),
      'masih ada rujukan ke id lama #btn-ekspor-paket');
    assert.ok(klien.includes("fetch('/api/sekolah/paket-periode')"), 'daftar periode tidak pernah diminta');
    assert.ok(klien.includes("download('/api/sekolah/ekspor-paket'"), 'unduhan paket tidak pernah dipanggil');
  });

  await uji('tombol disembunyikan untuk peran admin', () => {
    assert.ok(/eksporPaketControl\.classList\.toggle\('hidden', !isSchoolRole\(user\)\)/.test(klien), 'visibilitas per peran tidak diatur');
  });
}

async function main() {
  await siapkanData();
  await ujiFungsi();
  await ujiWiring();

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
