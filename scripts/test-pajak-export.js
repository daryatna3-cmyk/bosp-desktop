'use strict';
/*
 * Test offline untuk lib/pajak-export.js.
 *
 * Memanggil penulis workbook PAJAK dengan payload kecil, lalu MEMBACA ULANG
 * berkas hasilnya untuk memastikan:
 *   1. berkas hasil valid dan berisi sheet BKU, PAJAK, BHP;
 *   2. nilai override PAJAK benar-benar tertulis di sel yang dituju;
 *   3. kolom formula template (X..AB) TIDAK ikut tertimpa;
 *   4. offset baris untuk mode admin menggeser nilai ke baris yang benar.
 *
 * Tidak memakai kuota unduhan karena tidak menyentuh HTTP sama sekali.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');

const { writePajakWorkbook, PAJAK_TEMPLATE_XLSX, PAJAK_ADMIN_TEMPLATE_XLSX } = require('../lib/pajak-export');

function payloadSample() {
  return {
    meta: { npsn: '20232668', namaSekolah: 'SD NEGERI CIDANGDEUR' },
    periode: '2026-S1',
    metadata: {},
    bku: [
      { tanggal: '2026-01-05', kodeKegiatan: '01.01', kodeRekening: '5.1.1', nomorBukti: 'B-001', uraian: 'Terima Dana BOSP', penerimaan: 1000000, pengeluaran: 0, saldo: 1000000 }
    ],
    bhp: [
      { tanggal: '2026-01-06', kodeKegiatan: '01.01', kodeRekening: '5.1.1', nomorBukti: 'B-002', idBarang: '12345678901', uraian: 'ATK', jumlah: 2, hargaSatuan: 50000, realisasi: 100000 }
    ]
  };
}

async function sheetIndex(zip) {
  const wb = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const sheets = [...wb.matchAll(/<sheet[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map(m => ({ n: m[1], r: m[2] }));
  const relMap = new Map([...rels.matchAll(/<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map(m => [m[1], m[2]]));
  const out = {};
  for (const s of sheets) {
    let p = relMap.get(s.r) || '';
    if (!p.startsWith('xl/')) p = 'xl/' + p.replace(/^\//, '');
    out[s.n] = p;
  }
  return out;
}

// Apakah sel punya elemen formula? Menangani formula biasa maupun shared
// (self-closing, tanpa teks).
function cellHasFormula(xml, ref) {
  const re = new RegExp('<c r="' + ref + '"[^>]*?(?:/>|>(.*?)</c>)');
  const m = re.exec(xml);
  if (!m || !m[1]) return false;
  return /<f[ >\/]/.test(m[1]);
}

// Ambil isi sebuah sel dari XML sheet: mengembalikan teks <v> atau isi <f>.
function cellValue(xml, ref) {
  const re = new RegExp('<c r="' + ref + '"[^>]*?(?:/>|>(.*?)</c>)');
  const m = re.exec(xml);
  if (!m || !m[1]) return null;
  const inner = m[1];
  const v = /<v[^>]*>([^<]*)<\/v>/.exec(inner);
  if (v) return v[1];
  const is = /<t[^>]*>([^<]*)<\/t>/.exec(inner);
  if (is) return is[1];
  const f = /<f[^>]*>([^<]*)<\/f>/.exec(inner);
  if (f) return '=' + f[1];
  return '';
}

(async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pajak-test-'));
  const results = [];

  function check(label, fn) {
    try { fn(); results.push('  ok    ' + label); }
    catch (e) { results.push('  GAGAL ' + label + ' :: ' + e.message); throw e; }
  }

  console.log('Test penulis workbook PAJAK');
  console.log('  template sekolah: ' + path.basename(PAJAK_TEMPLATE_XLSX));
  console.log('  template admin  : ' + path.basename(PAJAK_ADMIN_TEMPLATE_XLSX));
  console.log('');

  // ---- Kasus 1: akun sekolah ----
  const schoolOut = path.join(tmpDir, 'sekolah.xlsx');
  await writePajakWorkbook({
    payload: payloadSample(),
    outPath: schoolOut,
    admin: false,
    pajakOverrides: { '12:A': '20232668', '12:C': 12345, '12:Y': 'JANGAN-TIMPA' }
  });

  const schoolZip = await JSZip.loadAsync(fs.readFileSync(schoolOut));
  const schoolIdx = await sheetIndex(schoolZip);
  const schoolPajakXml = await schoolZip.file(schoolIdx['PAJAK']).async('string');

  check('berkas sekolah terbentuk dan berisi BKU, PAJAK, BHP', () => {
    assert.ok(fs.existsSync(schoolOut), 'berkas hasil tidak ada');
    assert.ok(schoolIdx['BKU'], 'sheet BKU hilang');
    assert.ok(schoolIdx['PAJAK'], 'sheet PAJAK hilang');
    assert.ok(schoolIdx['BHP'], 'sheet BHP hilang');
  });

  check('nilai override PAJAK tertulis di sel yang dituju', () => {
    assert.strictEqual(cellValue(schoolPajakXml, 'A12'), '20232668', 'sel A12 tidak berisi NPSN');
    assert.strictEqual(cellValue(schoolPajakXml, 'C12'), '12345', 'sel C12 tidak berisi nilai');
  });

  check('kolom formula template (Y) TIDAK ikut tertimpa', () => {
    const y12 = cellValue(schoolPajakXml, 'Y12');
    assert.notStrictEqual(y12, 'JANGAN-TIMPA', 'kolom Y seharusnya tetap formula template');
    // Di template, kolom X..AB memakai shared formula: elemen <f> ada tetapi
    // tidak berisi teks (dirujuk lewat atribut si), jadi yang diperiksa adalah
    // keberadaan elemen <f>, bukan isi teksnya.
    assert.ok(cellHasFormula(schoolPajakXml, 'Y12'), 'kolom Y kehilangan formulanya');
  });

  check('override yang menyasar kolom X..AB memang diabaikan', () => {
    // Penjaga sebenarnya ada di dalam fullExport(); di sini cukup pastikan nilai
    // penanda tidak muncul di mana pun pada sheet PAJAK.
    assert.ok(!schoolPajakXml.includes('JANGAN-TIMPA'), 'nilai penanda bocor ke kolom formula');
  });

  // ---- Kasus 2: admin dengan offset baris ----
  const adminOut = path.join(tmpDir, 'admin.xlsx');
  await writePajakWorkbook({
    payload: { ...payloadSample(), adminSchools: [], adminEntries: [] },
    outPath: adminOut,
    admin: true,
    pajakBySchool: [
      { overrides: { '12:A': 'SEKOLAH-1' }, rowOffset: 0 },
      { overrides: { '12:A': 'SEKOLAH-2' }, rowOffset: 500 }
    ]
  });

  const adminZip = await JSZip.loadAsync(fs.readFileSync(adminOut));
  const adminIdx = await sheetIndex(adminZip);
  const adminPajakXml = await adminZip.file(adminIdx['PAJAK']).async('string');

  check('mode admin: sekolah pertama di baris asli, sekolah kedua tergeser offset', () => {
    assert.strictEqual(cellValue(adminPajakXml, 'A12'), 'SEKOLAH-1', 'sel A12 salah');
    assert.strictEqual(cellValue(adminPajakXml, 'A512'), 'SEKOLAH-2', 'sel A512 (offset 500) salah');
  });

  for (const line of results) console.log(line);
  console.log('');
  console.log('Test penulis workbook PAJAK: ' + results.filter(l => l.includes('ok')).length + '/' + results.length + ' PASS');
  fs.rmSync(tmpDir, { recursive: true, force: true });
  process.exitCode = results.some(l => l.includes('GAGAL')) ? 1 : 0;
})().catch(e => {
  console.error('GAGAL: ' + (e && e.message));
  process.exitCode = 1;
});
