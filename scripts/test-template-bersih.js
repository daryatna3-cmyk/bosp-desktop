'use strict';

/*
 * test-template-bersih.js — PENJAGA SUMBER (usulan no. 3).
 *
 * Latar belakang: seluruh template yang dipakai jalur unduhan ternyata masih
 * membawa 52-53 tautan workbook LUAR sisa template 2017 (xl/externalLinks/*,
 * <externalReferences> di xl/workbook.xml, dan nama rentang mati seperti
 * `[1]RA!#REF!`). Excel menyegarkan tautan itu tiap kali berkas dibuka: lambat
 * beberapa detik, lalu berkas ditandai berubah sehingga menutupnya selalu
 * menanyakan "simpan?" walau tidak diedit (laporan pemilik 2026-12-06).
 *
 * Sudah dibersihkan sekali lewat scripts/bersihkan-template.js. Uji ini menjaga
 * supaya kotoran itu TIDAK BISA kembali tanpa ada yang sadar — misalnya kalau
 * suatu saat template diganti dengan versi baru dari ARKAS, atau ada yang
 * menyalin ulang berkas lama dari template/backups/.
 *
 * Yang diperiksa:
 *   1. Setiap berkas .xlsx di template/ bersih dari tautan workbook luar.
 *   2. Tidak ada nama rentang yang masih menunjuk workbook luar.
 *   3. Tidak ada satu pun rumus <f> yang memakai rujukan `[n]Sheet!`.
 *   4. Sheet wajib tiap template masih ada (jangan sampai "bersih" karena rusak).
 *   5. Dua template PAJAK memakai rujukan LOKAL BKU!C8/C9 (dulu `[53]BKU!C8`).
 *   6. Alat pembersih MENOLAK berkas yang rumusnya benar-benar butuh rujukan
 *      luar (supaya tidak ada yang memotong rumus hidup).
 *
 * Jalankan: node scripts/test-template-bersih.js   (atau npm run test-template-bersih)
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');
const xlsxRingan = require('../lib/xlsx-ringan');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATE_DIR = path.join(ROOT, 'template');

let lulus = 0;
function cek(nama, syarat, detail) {
  if (syarat) { lulus += 1; console.log('  OK    ' + nama); return; }
  console.error('  GAGAL ' + nama + (detail ? '\n        ' + detail : ''));
  process.exitCode = 1;
}

/* Sheet yang wajib ada di tiap template. Kalau sebuah berkas "bersih" tetapi
 * sheet-nya hilang, itu bukan keberhasilan — itu kerusakan. */
const SHEET_WAJIB = {
  'Template Kertas Kerja BOSP.xlsx': ['BKU', 'BHP', 'PAJAK'],
  'Template Kertas Kerja BOSP Admin Lengkap.xlsx': ['BKU', 'BHP', 'PAJAK'],
  'Template Kertas Kerja BOSP Admin Persekolah.xlsx': ['BKU', 'BHP', 'PAJAK'],
  'template-bku-pajak-bhp.xlsx': ['BKU', 'PAJAK', 'BHP'],
  'template-bku-pajak-bhp-Admin.xlsx': ['BKU', 'PAJAK', 'BHP'],
  'template RKAS.xlsx': [],
  'template-bku-bhp.xlsx': ['BKU', 'BHP'],
  'Format Lap Persediaan.xlsx': []
};

/* Batas ukuran wajar. Template bertaut luar 7-9 MB; setelah bersih 2-4 MB.
 * Batas ini menangkap kalau ada yang menaruh kembali berkas lama. */
const BATAS_MB = 5;

async function periksaBerkas(jalur) {
  const nama = path.basename(jalur);
  const zip = await JSZip.loadAsync(fs.readFileSync(jalur));

  const bagianTautan = Object.keys(zip.files).filter(n => /^xl\/externalLinks\/externalLink\d+\.xml$/.test(n));
  const relTautan = Object.keys(zip.files).filter(n => /^xl\/externalLinks\/_rels\/externalLink\d+\.xml\.rels$/.test(n));
  const wb = await zip.file('xl/workbook.xml').async('string');

  const punyaExternalReferences = /<externalReferences\b/.test(wb);
  const namaLuar = xlsxRingan.namaRentangLuar(wb);

  // Rumus yang masih memakai rujukan workbook luar: [n]NamaSheet!
  const rumusLuar = [];
  for (const entri of Object.keys(zip.files)) {
    if (!/^xl\/worksheets\/sheet\d+\.xml$/.test(entri)) continue;
    const xml = await zip.file(entri).async('string');
    let idx = 0;
    for (;;) {
      const buka = xml.indexOf('<f', idx);
      if (buka < 0) break;
      idx = buka + 2;
      const tutup = xml.indexOf('</f>', idx);
      if (tutup < 0) break;
      const isi = xml.slice(idx, tutup);
      if (/\[\d+\][^!<>]{0,90}!/.test(isi)) rumusLuar.push(entri + ': ' + isi.slice(0, 70));
      idx = tutup + 4;
    }
  }

  const sheet = [];
  for (const m of wb.matchAll(/<sheet\b[^>]*name="([^"]*)"/g)) sheet.push(m[1]);

  const mb = fs.statSync(jalur).size / 1048576;
  return { nama, bagianTautan, relTautan, punyaExternalReferences, namaLuar, rumusLuar, sheet, mb };
}

(async () => {
  console.log('1. Setiap template bersih dari tautan workbook luar');
  const berkas = fs.readdirSync(TEMPLATE_DIR)
    .filter(n => n.toLowerCase().endsWith('.xlsx'))
    .sort();
  cek('ada template yang diperiksa', berkas.length >= 7, 'ditemukan: ' + berkas.length);

  const hasil = new Map();
  for (const nama of berkas) {
    const jalur = path.join(TEMPLATE_DIR, nama);
    const r = await periksaBerkas(jalur);
    hasil.set(nama, r);
    const bersih = r.bagianTautan.length === 0 && r.relTautan.length === 0
      && !r.punyaExternalReferences && r.namaLuar.length === 0 && r.rumusLuar.length === 0;
    cek(nama + ' bersih (' + Object.keys(r.sheet).length + ' sheet, ' + r.mb.toFixed(2) + ' MB)',
      bersih,
      JSON.stringify({
        bagianTautan: r.bagianTautan.length,
        externalReferences: r.punyaExternalReferences,
        namaRentangLuar: r.namaLuar.slice(0, 5),
        rumusLuar: r.rumusLuar.slice(0, 5)
      }));
  }

  console.log('');
  console.log('2. Sheet wajib tiap template masih ada');
  for (const [nama, wajib] of Object.entries(SHEET_WAJIB)) {
    const r = hasil.get(nama);
    if (!r) { cek(nama + ' ditemukan', false); continue; }
    const kurang = wajib.filter(s => !r.sheet.includes(s));
    cek(nama + ' -> ' + (wajib.length ? wajib.join(', ') : '(bebas)'), kurang.length === 0,
      'sheet wajib hilang: ' + kurang.join(', '));
  }

  console.log('');
  console.log('3. Ukuran template wajar (kalau > ' + BATAS_MB + ' MB, kemungkinan berkas lama kembali)');
  for (const [nama, r] of hasil) {
    cek(nama + ' ' + r.mb.toFixed(2) + ' MB', r.mb > 0.01 && r.mb < BATAS_MB);
  }

  console.log('');
  console.log('4. Dua template PAJAK memakai rujukan LOKAL BKU!C8 / BKU!C9');
  for (const nama of ['template-bku-pajak-bhp.xlsx', 'template-bku-pajak-bhp-Admin.xlsx']) {
    const zip = await JSZip.loadAsync(fs.readFileSync(path.join(TEMPLATE_DIR, nama)));
    const wb = await zip.file('xl/workbook.xml').async('string');
    const m = /<sheet\b[^>]*name="BHP"[^>]*r:id="([^"]+)"/.exec(wb);
    const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const rel = new RegExp('<Relationship[^>]*Id="' + m[1] + '"[^>]*Target="([^"]+)"').exec(rels);
    const xml = await zip.file('xl/' + rel[1].replace(/^\/?(xl\/)?/, '')).async('string');
    cek(nama + ' -> BHP!C8/C9 menunjuk BKU lokal',
      /<c r="C8"[^>]*>\s*<f>BKU!C8<\/f>/.test(xml) && /<c r="C9"[^>]*>\s*<f>BKU!C9<\/f>/.test(xml),
      'isi C8/C9 sekarang: ' + ((/<c r="C8".*?<\/c>/.exec(xml) || [])[0] || '').slice(0, 120));
  }

  console.log('');
  console.log('5. Alat pembersih MENOLAK berkas yang rumusnya benar-benar butuh rujukan luar');
  const tmp = path.join(os.tmpdir(), 'bosp-uji-template-' + process.pid);
  fs.mkdirSync(tmp, { recursive: true });
  try {
    const sumber = path.join(TEMPLATE_DIR, 'template-bku-pajak-bhp.xlsx');
    const zip = await JSZip.loadAsync(fs.readFileSync(sumber));
    // Sisipkan satu rumus yang memakai workbook luar + bagian externalLink tiruan.
    const wbPath = 'xl/workbook.xml';
    let wb = await zip.file(wbPath).async('string');
    wb = wb.replace('</workbook>', '<externalReferences><externalReference r:id="rIdLuar"/></externalReferences></workbook>');
    zip.file(wbPath, wb);
    zip.file('xl/externalLinks/externalLink1.xml', '<?xml version="1.0"?><externalLink xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"/>');
    const bkuPath = 'xl/worksheets/sheet1.xml';
    let bku = await zip.file(bkuPath).async('string');
    bku = bku.replace('<sheetData>', '<sheetData><row r="900"><c r="Z900"><f>[7]BKU!C8</f><v>0</v></c></row>');
    zip.file(bkuPath, bku);
    const nakal = path.join(tmp, 'template-jahat.xlsx');
    fs.writeFileSync(nakal, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));

    const hasilRingan = await xlsxRingan.ringankanBerkas(nakal);
    cek('berkas dengan rujukan luar NYATA dilewati, bukan dipotong',
      hasilRingan && hasilRingan.dilewati === true,
      JSON.stringify(hasilRingan));

    const sesudah = await periksaBerkas(nakal);
    cek('berkas yang dilewati tetap utuh (tautannya tidak hilang)',
      sesudah.bagianTautan.length === 1 && sesudah.rumusLuar.length === 1,
      JSON.stringify({ bagianTautan: sesudah.bagianTautan.length, rumusLuar: sesudah.rumusLuar }));
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('');
  console.log('6. Template bersih TIDAK diubah lagi oleh alat pembersih (idempoten)');
  try {
    const tmp2 = path.join(os.tmpdir(), 'bosp-uji-idem-' + process.pid + '.xlsx');
    fs.copyFileSync(path.join(TEMPLATE_DIR, 'template-bku-pajak-bhp.xlsx'), tmp2);
    const sebelum = fs.readFileSync(tmp2);
    const r = await xlsxRingan.ringankanBerkas(tmp2);
    const sesudah = fs.readFileSync(tmp2);
    cek('template yang sudah bersih tidak berubah isinya',
      sebelum.length === sesudah.length && sebelum.equals(sesudah),
      'sebelum ' + sebelum.length + ' B, sesudah ' + sesudah.length + ' B, laporan=' + JSON.stringify(r));
    try { fs.unlinkSync(tmp2); } catch (_) {}
  } catch (e) {
    cek('uji idempoten berjalan', false, e.message);
  }

  console.log('');
  if (process.exitCode) console.log('ADA YANG GAGAL — template tidak boleh dipakai untuk rilis.');
  else console.log('OK — ' + lulus + ' pemeriksaan lulus: semua template bersih dan terjaga.');
})().catch(e => { console.error(e); process.exit(1); });
