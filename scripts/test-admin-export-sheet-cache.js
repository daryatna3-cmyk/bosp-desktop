'use strict';
/*
 * Gate kontrak: hasil unduhan admin (mode SEKOLAH / per sekolah) harus benar-benar
 * mengisi sheet BKU dan BHP, bukan hanya PAJAK.
 *
 * Latar bug (2026-09-11): `getStrings()` di lib/xlsx-ops.js menyimpan sharedStrings
 * pada cache tingkat MODUL (`sstCache`) yang tidak di-key per workbook. Di server
 * yang sudah lama hidup, workbook pertama yang dibaca (DAFTAR SEKOLAH / current.xlsx
 * di dalam sendAdminExport) meninggalkan cache itu, sehingga saat fullExport membaca
 * template PAJAK admin, indeks `t="s"` dipetakan ke string table workbook yang SALAH.
 * Akibatnya findHeaderRow() gagal menemukan baris header BKU/BHP, blok datanya
 * dilewati seluruhnya, dan file hasil unduhan keluar dengan BKU + BHP KOSONG.
 * Sheet PAJAK tidak terpengaruh karena datanya ditulis pada baris keras 4+ tanpa
 * deteksi header — itulah kenapa gejalanya "PAJAK ada, BKU/BHP kosong".
 *
 * Uji ini meniru urutan server: baca workbook lain DULU, baru ekspor. Tanpa perbaikan
 * cache, assertion BKU/BHP akan gagal.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');

const ROOT = path.join(__dirname, '..');
const { fullExport, viewSheet } = require('../lib/xlsx-ops');

const ADMIN_TEMPLATE = path.join(ROOT, 'template', 'template-bku-pajak-bhp-Admin.xlsx');
const OTHER_WORKBOOK = path.join(ROOT, 'template', 'current.xlsx');

function cellValues(xml) {
  const out = {};
  for (const m of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const ref = (/r="([A-Z]+\d+)"/.exec(m[1]) || [, ''])[1];
    const body = m[2] || '';
    if (!ref || !body.trim()) continue;
    const inline = /<t[^>]*>([\s\S]*?)<\/t>/.exec(body);
    const numeric = /<v>([\s\S]*?)<\/v>/.exec(body);
    const value = inline ? inline[1] : (numeric ? numeric[1] : '');
    if (String(value).trim() !== '') out[ref] = String(value);
  }
  return out;
}

async function sheetValues(file, sheetName) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const wb = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const rel = {};
  for (const m of rels.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]+)"/g)) rel[m[1]] = m[2];
  for (const m of wb.matchAll(/<sheet\b[^>]*name="([^"]+)"[^>]*r:id="(rId\d+)"/g)) {
    if (m[1] !== sheetName) continue;
    const xml = await zip.file('xl/' + String(rel[m[2]]).replace(/^\//, '')).async('string');
    return cellValues(xml);
  }
  return null;
}

const payload = {
  meta: { npsn: '20232668', namaSekolah: 'SD NEGERI CIDANGDEUR', kecamatan: 'Purwadadi', kabupaten: 'Subang', provinsi: 'Jawa Barat' },
  periode: '2026-S1',
  bku: [
    { npsn: '20232668', tanggal: '24-04-2026', kodeKegiatan: '06.05.08.', kodeRekening: '5.1.02.01.01.0029', nomorBukti: 'BNU39', uraian: 'Terima Pembelian Bahan', penerimaan: '512500', pengeluaran: '0', saldo: '512500' },
    { npsn: '20232668', tanggal: '25-04-2026', kodeKegiatan: '07.05.01.', kodeRekening: '5.1.02.01.01.0027', nomorBukti: 'BNU41', uraian: 'Terima Bea materai', penerimaan: '390000', pengeluaran: '0', saldo: '902500' }
  ],
  bhp: [
    { npsn: '20232668', tanggal: '24-04-2026', kodeKegiatan: '06.05.08.', kodeRekening: '5.1.02.01.01.0029', nomorBukti: 'BNU39', idBarang: '1.01.02.01.01.0001', uraian: 'Kertas', jumlah: '10', hargaSatuan: '5000', realisasi: '50000' }
  ],
  adminSchools: [{ npsn: '20232668', nama: 'SD NEGERI CIDANGDEUR', kecamatan: 'Purwadadi' }],
  metadata: { admin_export: true, admin_mode: 'SCHOOL', admin_role: 'ADMIN_KECAMATAN' }
};

(async () => {
  // Tiru urutan server: workbook lain dibaca lebih dulu dalam proses yang sama.
  assert.ok(fs.existsSync(OTHER_WORKBOOK), 'workbook lain untuk memancing cache harus ada');
  await viewSheet('BKU', 5, null, OTHER_WORKBOOK);

  // Hasil ekspor HARUS ditulis ke direktori sementara khusus, bukan ke folder repo.
  // (Di mesin ini os.tmpdir() menunjuk ke root repo, jadi tanpa subdir khusus file
  //  hasil uji bisa mendarat di D:\tes dan mengotori working tree.)
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-export-gate-'));
  const out = path.join(outDir, 'admin-per-sekolah.xlsx');
  const templateBefore = fs.statSync(ADMIN_TEMPLATE);
  try {
    await fullExport(payload, out, ADMIN_TEMPLATE, {}, {
      pajakBySchool: [{ overrides: { '4:A': '20232668', '4:B': 'SD NEGERI CIDANGDEUR', '4:G': 'Terima Pembelian Bahan', '4:H': 512500 }, rowOffset: 0 }],
      recapBySchool: []
    });

    const bku = await sheetValues(out, 'BKU');
    const bhp = await sheetValues(out, 'BHP');
    const pajak = await sheetValues(out, 'PAJAK');
    assert.ok(bku && bhp && pajak, 'hasil ekspor harus memuat sheet BKU, BHP, dan PAJAK');

    // BKU: baris data mulai baris 12 (header di baris 11) dan harus membawa NPSN.
    assert.strictEqual(bku.A12, '20232668', 'BKU baris pertama harus terisi NPSN (bukan kosong)');
    assert.strictEqual(bku.B12, '24-04-2026', 'BKU baris pertama harus terisi tanggal');
    assert.strictEqual(bku.F12, 'Terima Pembelian Bahan', 'BKU baris pertama harus terisi uraian');
    assert.strictEqual(bku.A13, '20232668', 'BKU baris kedua harus terisi NPSN');

    // BHP: baris data mulai baris 12 juga.
    assert.strictEqual(bhp.A12, '20232668', 'BHP baris pertama harus terisi NPSN (bukan kosong)');
    assert.strictEqual(bhp.G12, '1.01.02.01.01.0001', 'BHP baris pertama harus terisi ID Barang');
    assert.strictEqual(bhp.H12, 'Kertas', 'BHP baris pertama harus terisi uraian');

    // PAJAK tetap seperti sebelumnya.
    assert.strictEqual(pajak.A4, '20232668', 'PAJAK baris pertama tetap terisi NPSN');

    // Penjaga: template sumber tidak boleh tersentuh sama sekali oleh uji ini.
    const templateAfter = fs.statSync(ADMIN_TEMPLATE);
    assert.strictEqual(templateAfter.size, templateBefore.size, 'template sumber tidak boleh berubah ukuran');
    assert.strictEqual(templateAfter.mtimeMs, templateBefore.mtimeMs, 'template sumber tidak boleh tersentuh');

    console.log('Admin export (BKU/PAJAK/BHP) sheet-cache contract tests: PASS');
  } finally {
    if (typeof fs.rmSync === 'function') fs.rmSync(outDir, { recursive: true, force: true });
    else fs.rmdirSync(outDir, { recursive: true });
  }
})().catch(e => { console.error('GAGAL: ' + e.message); process.exitCode = 1; });
