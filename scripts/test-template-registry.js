'use strict';
/*
 * Gate kontrak: jalur upload template Kertas Kerja (docs/SCOPE-GABUNGAN-BOSP.md §5 & §14).
 *
 * Yang dikunci:
 *  - berkas non-XLSX ditolak
 *  - workbook kurang dari 11 sheet ditolak
 *  - 11 sheet tanpa sheet inti ditolak
 *  - template sah tersimpan sebagai VERSI BARU dan berkas lama tidak tertimpa
 *  - template diikat ke periode; periode lama tetap memakai template lamanya
 *  - template RKAS / BKU-PAJAK-BHP tidak dipaksa lolos validasi 11 sheet
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');

// Arahkan registry ke direktori sementara supaya folder template asli tidak tersentuh.
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-template-registry-'));
process.env.BOSP_TEMPLATE_DIR = TMP_DIR;

const registry = require('../lib/template-registry');

const CORE = registry.CORE_SHEETS;

async function buildXlsx(sheetNames) {
  const zip = new JSZip();
  zip.file('[Content_Types].xml', '<?xml version="1.0"?><Types/>');
  zip.file('xl/workbook.xml',
    '<?xml version="1.0"?><workbook><sheets>' +
    sheetNames.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') +
    '</sheets></workbook>');
  return zip.generateAsync({ type: 'nodebuffer' });
}

function fullSheetSet() {
  return [].concat(CORE, ['Rekap_Semester I', 'REKAP PAJAK']).filter((v, i, a) => a.indexOf(v) === i);
}

(async () => {
  const results = [];

  // 1. Bukan XLSX.
  await assert.rejects(
    registry.saveTemplate({ buffer: Buffer.from('bukan xlsx sama sekali'), originalFilename: 'catatan.xlsx', meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 } }),
    e => e.code === 'TEMPLATE_NOT_XLSX',
    'berkas non-XLSX harus ditolak'
  );
  results.push('ok  non-XLSX ditolak');

  // 2. Ekstensi salah (bukan .xlsx) langsung ditolak.
  await assert.rejects(
    registry.saveTemplate({ buffer: await buildXlsx(fullSheetSet()), originalFilename: 'template.pdf', meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 } }),
    e => e.code === 'TEMPLATE_NOT_XLSX',
    'ekstensi selain .xlsx harus ditolak'
  );
  results.push('ok  ekstensi non-.xlsx ditolak');

  // 3. Kurang dari 11 sheet.
  await assert.rejects(
    registry.saveTemplate({ buffer: await buildXlsx(['BKU', 'PAJAK', 'RO']), originalFilename: 'ringkas.xlsx', meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 } }),
    e => e.code === 'TEMPLATE_VALIDATION_FAILED' && /minimal 11 sheet/.test(e.message),
    'workbook <11 sheet harus ditolak'
  );
  results.push('ok  workbook <11 sheet ditolak');

  // 4. 11 sheet tapi tanpa sheet inti.
  const tanpaInti = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'Rekap_Semester I'];
  await assert.rejects(
    registry.saveTemplate({ buffer: await buildXlsx(tanpaInti), originalFilename: 'tanpa-inti.xlsx', meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 } }),
    e => e.code === 'TEMPLATE_VALIDATION_FAILED' && /Sheet inti tidak ditemukan/.test(e.message),
    '11 sheet tanpa sheet inti harus ditolak'
  );
  results.push('ok  11 sheet tanpa sheet inti ditolak');

  // 5. 11 sheet tanpa sheet Rekap juga ditolak.
  const tanpaRekap = CORE.concat(['EXTRA']).slice(0, 11);
  await assert.rejects(
    registry.saveTemplate({ buffer: await buildXlsx(tanpaRekap), originalFilename: 'tanpa-rekap.xlsx', meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 } }),
    e => e.code === 'TEMPLATE_VALIDATION_FAILED' && /sheet Rekap/.test(e.message),
    'tanpa sheet Rekap harus ditolak'
  );
  results.push('ok  tanpa sheet Rekap ditolak');

  // 6. Template sah tersimpan sebagai versi baru.
  const valid1 = await buildXlsx(fullSheetSet());
  const rec1 = await registry.saveTemplate({
    buffer: valid1, originalFilename: 'Template Kertas Kerja 2026 Semester I.xlsx',
    meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1, catatan: 'unggahan pertama' },
    user: { email: 'admin@example.test', role: 'ADMIN_KECAMATAN', id: 'u1' }
  });
  assert.ok(rec1.templateId && rec1.checksum, 'template sah menghasilkan id dan checksum');
  assert.strictEqual(rec1.status, 'DRAFT', 'template baru berstatus DRAFT');
  assert.strictEqual(rec1.validation.rekapSheet, 'Rekap_Semester I', 'sheet Rekap terdeteksi');
  assert.ok(fs.existsSync(path.join(TMP_DIR, rec1.storedFile)), 'berkas versi baru tertulis ke disk');
  results.push('ok  template sah tersimpan sebagai versi baru');

  // 7. Isi identik tidak boleh diunggah dua kali.
  await assert.rejects(
    registry.saveTemplate({ buffer: valid1, originalFilename: 'salinan.xlsx', meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 } }),
    e => e.code === 'TEMPLATE_DUPLICATE',
    'isi identik harus ditolak'
  );
  results.push('ok  isi identik ditolak');

  // 8. Versi kedua untuk periode berikutnya TIDAK menimpa berkas versi pertama.
  const valid2 = await buildXlsx(fullSheetSet().concat(['CATATAN']));
  const rec2 = await registry.saveTemplate({
    buffer: valid2, originalFilename: 'Template Kertas Kerja 2026 Semester II.xlsx',
    meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 2 },
    user: { email: 'admin@example.test', role: 'ADMIN_KECAMATAN' }
  });
  assert.notStrictEqual(rec1.templateId, rec2.templateId, 'versi baru punya id berbeda');
  assert.notStrictEqual(rec1.storedFile, rec2.storedFile, 'versi baru memakai berkas berbeda');
  assert.ok(fs.existsSync(path.join(TMP_DIR, rec1.storedFile)), 'berkas versi lama tetap ada setelah versi baru diunggah');
  results.push('ok  versi lama tidak tertimpa');

  // 9. Belum diikat -> resolusi mengembalikan null (pemanggil jatuh ke template bawaan).
  assert.strictEqual(registry.resolveTemplatePath({ jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 }), null, 'periode belum diikat mengembalikan null');
  results.push('ok  periode belum diikat -> null');

  // 10. Ikat periode semester I ke versi 1 dan semester II ke versi 2.
  registry.bindTemplate(rec1.templateId, { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 }, { email: 'admin@example.test' });
  registry.bindTemplate(rec2.templateId, { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 2 }, { email: 'admin@example.test' });
  const p1 = registry.resolveTemplatePath({ jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 });
  const p2 = registry.resolveTemplatePath({ jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 2 });
  assert.ok(p1 && p1.endsWith(rec1.storedFile.split(path.sep).pop()), 'semester I memakai template versi 1');
  assert.ok(p2 && p2.endsWith(rec2.storedFile.split(path.sep).pop()), 'semester II memakai template versi 2');
  results.push('ok  setiap periode memakai template terikatnya');

  // 11. Mengikat ulang periode yang sama tidak menghapus berkas versi lama.
  const rec3 = await registry.saveTemplate({
    buffer: await buildXlsx(fullSheetSet().concat(['REVISI'])), originalFilename: 'Template 2026 Semester I revisi.xlsx',
    meta: { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 }, user: { email: 'admin@example.test' }
  });
  registry.bindTemplate(rec3.templateId, { jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 }, { email: 'admin@example.test' });
  const p1baru = registry.resolveTemplatePath({ jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 });
  assert.ok(p1baru.endsWith(rec3.storedFile.split(path.sep).pop()), 'periode memakai versi terbaru yang diikat');
  assert.ok(fs.existsSync(path.join(TMP_DIR, rec1.storedFile)), 'berkas versi sebelumnya tetap tersimpan');
  assert.ok(fs.existsSync(path.join(TMP_DIR, rec2.storedFile)), 'periode lain tidak terpengaruh');
  results.push('ok  ikat ulang periode tidak menghapus versi lama');

  // 12. Template pensiun tidak lagi dipakai unduhan.
  registry.setTemplateStatus(rec3.templateId, 'RETIRED', { email: 'admin@example.test' });
  assert.strictEqual(registry.resolveTemplatePath({ jenis: 'SEKOLAH', tahunAnggaran: 2026, semester: 1 }), null, 'template RETIRED tidak dipakai');
  results.push('ok  template RETIRED tidak dipakai');

  // 13. RKAS / BKU-PAJAK-BHP tidak dipaksa validasi 11 sheet.
  const rkas = await registry.saveTemplate({
    buffer: await buildXlsx(['RKAS', 'BKU', 'BHP']), originalFilename: 'template-rkas-2026.xlsx',
    meta: { jenis: 'ADMIN_LENGKAP', tahunAnggaran: 2026, semester: null }, user: { email: 'admin@example.test' }
  });
  assert.strictEqual(rkas.validation.strukturKhusus, 'RKAS', 'RKAS dikenali sebagai struktur khusus');
  const bkuPajak = await registry.saveTemplate({
    buffer: await buildXlsx(['BKU', 'PAJAK', 'BHP']), originalFilename: 'template-bku-pajak-bhp-Admin.xlsx',
    meta: { jenis: 'ADMIN_PERSEKOLAH', tahunAnggaran: 2026, semester: null }, user: { email: 'admin@example.test' }
  });
  assert.strictEqual(bkuPajak.validation.strukturKhusus, 'BKU/PAJAK/BHP', 'BKU/PAJAK/BHP dikenali sebagai struktur khusus');
  results.push('ok  RKAS dan BKU/PAJAK/BHP tidak dipaksa 11 sheet');

  // 14. Jenis template tidak sah ditolak.
  assert.throws(() => registry.bindTemplate(rec1.templateId, { jenis: 'SEMBARANG' }), e => e.code === 'TEMPLATE_JENIS_INVALID', 'jenis tidak sah ditolak');
  results.push('ok  jenis template tidak sah ditolak');

  results.forEach(line => console.log('  ' + line));
  console.log('Template registry contract tests: PASS');
})().catch(e => {
  console.error('GAGAL: ' + (e && e.message));
  process.exitCode = 1;
}).finally(() => {
  try {
    if (typeof fs.rmSync === 'function') fs.rmSync(TMP_DIR, { recursive: true, force: true });
    else fs.rmdirSync(TMP_DIR, { recursive: true });
  } catch (e) { /* abaikan */ }
});
