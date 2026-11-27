'use strict';

/*
 * Gate kontrak: rekap se-kecamatan memakai data hasil impor paket (F6).
 *
 * Yang diuji BUKAN penulisan berkas .xlsx (sudah dijaga test ekspor lain), tetapi
 * PEMILIHAN DATA — bagian yang paling mudah salah: sekolah hasil impor harus ikut,
 * sekolah tanpa data harus tidak ikut, dan angka yang diserahkan ke exporter harus
 * sama dengan isi paket.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const berkasDb = path.join(os.tmpdir(), 'bosp-uji-rekap-kecamatan-' + process.pid + '.db');
process.env.BOSP_LOCAL_DB = berkasDb;

const db = require('../lib/db-local');
const ekspor = require('../lib/paket-ekspor');
const impor = require('../lib/paket-impor');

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
const KEC = 'kec-purwadadi';
const ADMIN = 'usr-admin-kec';
const PERIODE = 'per-2026-s1';
const ACTIVE = { id: PERIODE, tahun_anggaran: 2026, semester: 1 };
const ADMIN_KEC = { id: ADMIN, role: 'ADMIN_KECAMATAN', kecamatanId: KEC };
const S1 = 'sch-1';
const S2 = 'sch-2';
const S3 = 'sch-3';

const ROWS_BKU_S1 = [
  { tanggal: '2026-01-05', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '001', uraian: 'Belanja ATK', penerimaan: 0, pengeluaran: 250000, saldo: 9750000, source_row: 1 },
  { tanggal: '2026-01-06', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.02', nomor_bukti: '002', uraian: 'Belanja Listrik', penerimaan: 0, pengeluaran: 750000, saldo: 9000000, source_row: 2 },
  // Baris "Terima ..." adalah sumber sheet PAJAK (lib/engine.js), jadi satu baris
  // penerimaan pajak wajib ada agar PAJAK bisa dibuktikan ikut terisi.
  { tanggal: '2026-01-08', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.02', nomor_bukti: '002', uraian: 'Terima Pajak Restoran', penerimaan: 35000, pengeluaran: 0, saldo: 9035000, source_row: 3 }
];
const ROWS_BHP_S1 = [
  { tanggal: '2026-01-07', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '003', id_barang: 'B001', uraian: 'Kertas', jumlah: 10, harga_satuan: 50000, realisasi: 500000, source_row: 1 }
];
const ROWS_BKU_S2 = [
  { tanggal: '2026-02-01', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '011', uraian: 'Belanja Honor', penerimaan: 0, pengeluaran: 1000000, saldo: 8000000, source_row: 1 }
];

async function isiFixtures() {
  await db.request('kabupaten', {}, { method: 'POST', body: { id: KAB, nama: 'Subang' } });
  await db.request('kecamatan', {}, { method: 'POST', body: { id: KEC, kabupaten_id: KAB, nama: 'Purwadadi', nama_normalized: 'purwadadi' } });
  const sekolah = [
    { id: S1, npsn: '20500001', nama: 'SDN PURWADADI I' },
    { id: S2, npsn: '20500002', nama: 'SDN PURWADADI II' },
    { id: S3, npsn: '20500003', nama: 'SDN PURWADADI III' }
  ];
  for (const s of sekolah) {
    await db.request('schools', {}, {
      method: 'POST',
      body: { id: s.id, npsn: s.npsn, nama_sekolah: s.nama, nama_normalized: s.nama, status: 'NEGERI', kecamatan_id: KEC, active: 1 }
    });
  }
  await db.request('users', {}, {
    method: 'POST',
    body: { id: ADMIN, username: 'adminkec', role: 'ADMIN_KECAMATAN', kecamatan_id: KEC, kabupaten_id: KAB, active: 1 }
  });
  await db.request('bosp_periods', {}, {
    method: 'POST',
    body: { id: PERIODE, tahun_anggaran: 2026, semester: 1, nama_periode: 'Semester I 2026', status: 'OPEN' }
  });

  await db.replaceTransactionDataset({
    schoolId: S1, periodeId: PERIODE, datasetType: 'BKU', rows: ROWS_BKU_S1,
    sourceFilename: 'BKU-S1.pdf', sourceHash: 'h1', parserVersion: 'school-upload-v1', uploadedBy: ADMIN,
    metadata: { npsn: '20500001' }
  });
  await db.replaceTransactionDataset({
    schoolId: S1, periodeId: PERIODE, datasetType: 'BHP', rows: ROWS_BHP_S1,
    sourceFilename: 'BHP-S1.pdf', sourceHash: 'h2', parserVersion: 'school-upload-v1', uploadedBy: ADMIN,
    metadata: { npsn: '20500001' }
  });
  // S2 mewakili sekolah yang datanya masuk lewat jalur PDF (upload lama), bukan paket.
  await db.replaceTransactionDataset({
    schoolId: S2, periodeId: PERIODE, datasetType: 'BKU', rows: ROWS_BKU_S2,
    sourceFilename: 'BKU-S2.pdf', sourceHash: 'h3', parserVersion: 'school-upload-v1', uploadedBy: ADMIN,
    metadata: { npsn: '20500002' }
  });
}

/* Meniru resolveAdminExportPayload() untuk mode KECAMATAN: katalog = sekolah dalam
 * cakupan, lalu hanya sekolah yang punya dataset pada periode aktif yang ikut. */
async function agregasiSepertiServer() {
  const schools = await db.listSchoolsInScope({ kecamatanId: KEC, regionalRole: 'ADMIN_KECAMATAN' });
  const payloads = await db.listRegionalTransactionPayloads({
    schoolIds: schools.map(s => s.id),
    periodeId: ACTIVE.id,
    regionalRole: 'ADMIN_KECAMATAN',
    includeRows: true
  });
  const byId = new Map(schools.map(s => [String(s.id), s]));
  const entries = payloads.map(p => ({ payload: p, school: byId.get(String(p.schoolId)) })).filter(x => x.school);
  const bku = [];
  const bhp = [];
  for (const { payload, school } of entries) {
    const npsn = String(school.npsn || '').trim();
    bku.push(...(payload.bku || []).map(r => ({ ...r, npsn })));
    bhp.push(...(payload.bhp || []).map(r => ({ ...r, npsn })));
  }
  return { schools, entries, bku, bhp };
}

const jumlah = (rows, kolom) => rows.reduce((t, r) => t + Number(r[kolom] || 0), 0);

async function main() {
  await isiFixtures();

  // Sekolah 1 mengekspor paket, lalu datanya dikosongkan seperti keadaan laptop kecamatan.
  const paket = await ekspor.susunPaketSekolah({ schoolId: S1, periodeId: PERIODE, appVersion: '1.0.7' });
  await db.request('bku', { school_id: 'eq.' + S1 }, { method: 'DELETE' });
  await db.request('bhp', { school_id: 'eq.' + S1 }, { method: 'DELETE' });
  await db.request('transaction_datasets', { school_id: 'eq.' + S1 }, { method: 'DELETE' });

  const hasilImpor = await impor.imporPaket({ buffer: paket.buffer, namaBerkas: paket.namaBerkas, admin: ADMIN_KEC, activePeriod: ACTIVE });
  assert.strictEqual(hasilImpor.status, 'diterima', 'impor gagal: ' + hasilImpor.kode + ' ' + hasilImpor.alasan);

  let rekap = null;

  await uji('sekolah hasil impor ikut terpilih untuk rekap kecamatan', async () => {
    rekap = await agregasiSepertiServer();
    const npsn = rekap.entries.map(e => String(e.school.npsn));
    assert.ok(npsn.includes('20500001'), 'sekolah hasil impor tidak ikut: ' + npsn.join(','));
  });

  await uji('sekolah tanpa data tidak ikut direkap', async () => {
    const npsn = rekap.entries.map(e => String(e.school.npsn));
    assert.ok(!npsn.includes('20500003'), 'sekolah tanpa dataset ikut masuk rekap');
    assert.strictEqual(npsn.length, 2, 'jumlah sekolah dalam rekap: ' + npsn.length);
  });

  await uji('data impor dan data PDF lama bercampur dalam satu rekap', async () => {
    const npsn = new Set(rekap.bku.map(r => r.npsn));
    assert.ok(npsn.has('20500001') && npsn.has('20500002'), 'BKU hanya memuat: ' + [...npsn].join(','));
    assert.strictEqual(npsn.has('20500003'), false, 'sekolah tanpa data masuk ke BKU');
  });

  await uji('angka rekap sama dengan isi paket (penerimaan/pengeluaran)', async () => {
    const bkuS1 = rekap.bku.filter(r => r.npsn === '20500001');
    assert.strictEqual(bkuS1.length, ROWS_BKU_S1.length, 'jumlah baris BKU S1: ' + bkuS1.length);
    assert.strictEqual(jumlah(bkuS1, 'pengeluaran'), jumlah(ROWS_BKU_S1, 'pengeluaran'), 'total pengeluaran S1 berbeda');
    assert.strictEqual(jumlah(bkuS1, 'penerimaan'), jumlah(ROWS_BKU_S1, 'penerimaan'), 'total penerimaan S1 berbeda');
    const totalPengeluaran = jumlah(rekap.bku, 'pengeluaran');
    assert.strictEqual(totalPengeluaran, jumlah(ROWS_BKU_S1, 'pengeluaran') + jumlah(ROWS_BKU_S2, 'pengeluaran'), 'total pengeluaran rekap salah');
  });

  await uji('BHP dari paket ikut, lengkap dengan id barang & realisasi', async () => {
    const bhpS1 = rekap.bhp.filter(r => r.npsn === '20500001');
    assert.strictEqual(bhpS1.length, ROWS_BHP_S1.length, 'jumlah baris BHP: ' + bhpS1.length);
    assert.strictEqual(bhpS1[0].id_barang, 'B001');
    assert.strictEqual(jumlah(bhpS1, 'realisasi'), 500000);
  });

  await uji('dataset hasil impor menandai asal berkas supaya bisa diaudit', async () => {
    const ds = await db.getTransactionDataset({ schoolId: S1, periodeId: PERIODE, datasetType: 'BKU' });
    assert.strictEqual(ds.parser_version, 'paket-sekolah-v1');
    assert.ok(ds.metadata && ds.metadata.asal_berkas, 'metadata asal_berkas hilang');
    assert.strictEqual(String(ds.status).toUpperCase(), 'SYNCED');
  });

  /* ---------- Workbook nyata: isi rekap harus memuat data paket ---------- */
  const { viewSheet, fullExport } = require('../lib/xlsx-ops');
  const { compute } = require('../lib/engine');
  const TEMPLATE = path.join(__dirname, '..', 'template', 'current.xlsx');
  const berkasXlsx = path.join(os.tmpdir(), 'bosp-uji-rekap-' + process.pid + '.xlsx');

  // Payload disusun persis seperti resolveAdminExportPayload() mode KECAMATAN.
  const payload = {
    meta: {
      namaSekolah: 'Rekap Kecamatan — Purwadadi',
      kecamatan: 'Purwadadi',
      kabupaten: 'Subang',
      adminScope: 'KECAMATAN',
      adminScopeLabel: 'Purwadadi'
    },
    periode: '2026-S1',
    periodeId: PERIODE,
    schools: rekap.schools.map(s => ({ npsn: String(s.npsn).trim(), nama: s.nama_sekolah, kecamatan: 'Purwadadi' })),
    bku: rekap.bku,
    bhp: rekap.bhp,
    datasets: rekap.entries.flatMap(e => e.payload.datasets || []),
    adminEntries: rekap.entries.map(e => ({
      npsn: String(e.school.npsn).trim(),
      school: { nama: e.school.nama_sekolah, kecamatan: 'Purwadadi' },
      payload: e.payload
    })),
    adminSchools: rekap.entries.map(e => ({ npsn: String(e.school.npsn).trim(), nama: e.school.nama_sekolah, kecamatan: 'Purwadadi' })),
    metadata: { admin_export: true, admin_mode: 'KECAMATAN', admin_scope_label: 'Purwadadi', school_count: rekap.entries.length }
  };

  const master = await viewSheet('DAFTAR SEKOLAH', 3000, null, TEMPLATE);
  const pajakBySchool = [];
  const recapBySchool = [];
  let pajakOffset = 0;
  for (const entry of payload.adminEntries) {
    const entryPayload = { ...entry.payload, meta: { ...(entry.payload.meta || {}), npsn: entry.npsn, namaSekolah: entry.school.nama, kecamatan: entry.school.kecamatan } };
    const computed = await compute(entryPayload, master.rows || []);
    const pajak = (computed.overrides && computed.overrides.PAJAK) || {};
    pajakBySchool.push({ overrides: pajak, rowOffset: pajakOffset });
    recapBySchool.push({ npsn: entry.npsn, overrides: (computed.overrides && computed.overrides['Rekap_Semester I']) || {} });
    const maxRow = Object.keys(pajak).reduce((max, key) => { const m = /^(\d+):/.exec(key); return m ? Math.max(max, Number(m[1])) : max; }, 3);
    pajakOffset += Math.max(1, maxRow - 3 + 1);
  }

  await fullExport(payload, berkasXlsx, TEMPLATE, {}, { pajakBySchool, recapBySchool });

  const sel = (sheet, batas) => viewSheet(sheet, batas, null, berkasXlsx);
  const nilaiKolom = (sheet, kolom) => sheet.rows.map(r => String(r.cells.find(c => c.c === kolom)?.v ?? '').trim()).filter(Boolean);
  const semuaNilai = sheet => sheet.rows.flatMap(r => r.cells.map(c => String(c.v ?? '').trim())).filter(Boolean);
  const bkuSheet = await sel('BKU', 400);
  const pajakSheet = await sel('PAJAK', 400);
  const recapSheet = await sel('Rekap_Semester I', 400);

  await uji('workbook BKU memuat baris kedua sekolah (impor + PDF)', async () => {
    const npsn = new Set(nilaiKolom(bkuSheet, 'A'));
    assert.ok(npsn.has('20500001'), 'NPSN hasil impor tidak ada di sheet BKU');
    assert.ok(npsn.has('20500002'), 'NPSN jalur PDF tidak ada di sheet BKU');
    assert.ok(!npsn.has('20500003'), 'sekolah tanpa data ikut tertulis di BKU');
  });

  await uji('workbook BKU menulis total pengeluaran sesuai isi paket', async () => {
    const angka = semuaNilai(bkuSheet).map(v => Number(String(v).replace(/[^\d.-]/g, ''))).filter(v => Number.isFinite(v));
    const target = jumlah(ROWS_BKU_S1, 'pengeluaran');
    assert.ok(angka.includes(target), 'nominal ' + target + ' dari paket tidak ditemukan di sheet BKU');
  });

  await uji('sheet PAJAK ikut terisi dari data paket', async () => {
    const npsn = nilaiKolom(pajakSheet, 'A');
    assert.ok(npsn.includes('20500001'), 'NPSN hasil impor tidak ada di PAJAK: ' + npsn.join(','));
    assert.ok(semuaNilai(pajakSheet).length > 3, 'sheet PAJAK kosong');
  });

  await uji('sheet Rekap_Semester I ada dan berisi angka', async () => {
    const angka = semuaNilai(recapSheet).map(v => Number(String(v).replace(/[^\d.-]/g, ''))).filter(v => Number.isFinite(v) && v !== 0);
    assert.ok(angka.length > 0, 'sheet Rekap_Semester I tidak berisi angka');
  });

  await uji('jumlah sekolah di metadata workbook = sekolah yang benar-benar masuk', async () => {
    assert.strictEqual(payload.metadata.school_count, 2);
    assert.strictEqual(payload.adminSchools.length, 2);
    assert.ok(!payload.adminSchools.some(s => s.npsn === '20500003'), 'sekolah tanpa data ikut ke adminSchools');
  });

  try { fs.unlinkSync(berkasXlsx); } catch (_) {}

  /* ---------- Kontrak kode jalur ekspor ---------- */
  const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

  await uji('jalur ekspor membaca dataset lokal pada periode aktif', () => {
    assert.ok(server.includes('listRegionalTransactionPayloads({ schoolIds: selectedSchools.map(s => s.id), periodeId: periodId || null, regionalRole: user.role })'),
      'resolveAdminExportPayload tidak membaca dataset periode aktif');
    assert.ok(server.includes('const entries = payloads'), 'entries tidak disusun dari payload dataset');
  });

  await uji('ekspor menolak bila tidak ada data (bukan menghasilkan rekap kosong)', () => {
    assert.ok(server.includes("error.code = 'ADMIN_EXPORT_NO_DATA'"), 'penjagaan ADMIN_EXPORT_NO_DATA hilang');
  });

  await uji('template terikat periode dipakai lebih dulu, bawaan jadi cadangan', () => {
    const blok = server.slice(server.indexOf('const templateTerikat'), server.indexOf('const templateTerikat') + 600);
    assert.ok(blok.includes('templateRegistry.resolveTemplatePath'), 'resolveTemplatePath hilang');
    assert.ok(server.includes('const exportTemplate = templateTerikat || bawaanTemplate'), 'urutan template berubah');
  });

  await uji('tahun/semester rekap diambil dari master periode, bukan ditebak dari tanggal', () => {
    assert.ok(server.includes('const periodeRekap = periodId'), 'payload rekap tidak membaca master periode');
    assert.ok(server.includes('(await listPeriods() || []).find(item => String(item.id) === String(periodId))'), 'periode_id tidak dipetakan ke master periode');
    assert.ok(server.includes('periode: periodeRekap'), 'payload.periode tidak memakai hasil pemetaan periode');
  });

  await uji('label semester mendahulukan periode eksplisit', () => {
    const blok = server.slice(server.indexOf('function adminSemesterLabel'), server.indexOf('function adminFullExportFilename'));
    assert.ok(/const eksplisit = String\(payload\.periode \|\| ''\)\.match/.test(blok), 'periode eksplisit tidak dibaca lebih dulu');
    assert.ok(blok.indexOf('eksplisit') < blok.indexOf('adminRows'), 'periode aktif masih mendahului periode data');
  });

  await uji('nama berkas rekap menyebut kecamatan + semester + tahun', () => {
    assert.ok(server.includes('adminFullExportFilename(payload)'), 'helper nama berkas kecamatan tidak dipakai');
    assert.ok(server.includes('1. Rekap Kertas Kerja ${semester} Kec ${kecamatan} Tahun ${year}.xlsx'), 'pola nama berkas berubah');
  });

  console.log('');
  console.log('Hasil: ' + lulus + ' LULUS, ' + gagal + ' GAGAL');
  if (gagal) {
    console.log(daftarGagal.map(x => ' - ' + x).join('\n'));
    process.exitCode = 1;
  }
}

main()
  .catch(e => { console.error('GALAT UJI:', e); process.exitCode = 1; })
  .finally(() => {
    try { db.close(); } catch (_) {}
    try { if (fs.existsSync(berkasDb)) fs.unlinkSync(berkasDb); } catch (_) {}
  });
