'use strict';

/*
 * test-xlsx-ringan.js — mengunci perilaku lib/xlsx-ringan.js.
 *
 * Yang diuji (semuanya berkas .xlsx tiruan, dibuat di folder sementara):
 *   1. bagian xl/externalLinks/*, entri <externalReferences>, Override di
 *      [Content_Types].xml, dan relasi externalLink ikut terbuang;
 *   2. nama rentang mati ([1]RA!#REF! dan '[4]Afkin (2)'!$D$22) ikut terbuang;
 *   3. sel, rumus, dan nilai di dalam sheet TIDAK berubah satu huruf pun;
 *   4. forceFullCalc dibuang, fullCalcOnLoad dipasang (angka tetap dihitung
 *      ulang sekali supaya benar);
 *   5. berkas yang rumusnya benar-benar memakai rujukan luar TIDAK diubah —
 *      dilaporkan "dilewati" supaya tidak ada rumus yang rusak;
 *   6. berkas tanpa tautan luar dikembalikan apa adanya.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');
const ringan = require('../lib/xlsx-ringan');

let lulus = 0;
function cek(nama, syarat, detail) {
  if (syarat) { lulus += 1; console.log('  OK  ' + nama); return; }
  console.error('  GAGAL  ' + nama + (detail ? '\n         ' + detail : ''));
  process.exitCode = 1;
}

const SHEET_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
  + '<row r="1"><c r="A1"><v>1</v></c><c r="B1"><f>SUM(A1:A1)</f><v>1</v></c></row>'
  + '</sheetData></worksheet>';

function workbookXml() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
    + '<sheets><sheet name="BKU" sheetId="1" r:id="rId1"/></sheets>'
    + '<definedNames>'
    /* nama mati gaya pertama */
    + '<definedName name="_17" localSheetId="0">[1]RA!#REF!</definedName>'
    /* nama mati gaya kedua: nama sheet diapit kutip */
    + '<definedName name="Alamat_Sekolah">\'[8]Data BALMOD BJB (2)\'!$B$2:$D$1047</definedName>'
    /* nama sah milik workbook sendiri — harus tetap ada */
    + '<definedName name="Total_BKU">BKU!$B$1</definedName>'
    + '</definedNames>'
    + '<externalReferences><externalReference r:id="rId2"/><externalReference r:id="rId3"/></externalReferences>'
    + '<calcPr calcId="191029" calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>'
    + '</workbook>';
}

async function buatBerkas({ sheet = SHEET_XML, tautan = 2 } = {}) {
  const zip = new JSZip();
  zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
    + '<Override PartName="/xl/externalLinks/externalLink1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.externalLink+xml"/>'
    + '<Override PartName="/xl/externalLinks/externalLink2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.externalLink+xml"/>'
    + '</Types>');
  zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
    + '</Relationships>');
  zip.file('xl/workbook.xml', workbookXml());
  zip.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
    + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/externalLink" Target="externalLinks/externalLink1.xml"/>'
    + '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/externalLink" Target="externalLinks/externalLink2.xml"/>'
    + '</Relationships>');
  zip.file('xl/worksheets/sheet1.xml', sheet);
  for (let i = 1; i <= tautan; i++) {
    zip.file('xl/externalLinks/externalLink' + i + '.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<externalLink xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<externalBook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId1">'
      + '<sheetNames><sheetName val="RA"/></sheetNames></externalBook></externalLink>');
    zip.file('xl/externalLinks/_rels/externalLink' + i + '.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/externalLinkPath" Target="file:///C:/DATA%20BOS/data.xlsx" TargetMode="External"/>'
      + '</Relationships>');
  }
  return zip.generateAsync({ type: 'nodebuffer' });
}

(async () => {
  console.log('1. Berkas bertautan luar dibersihkan, isinya tidak disentuh');
  const kotor = await buatBerkas();
  const hasil = await ringan.ringankan(kotor);
  const zip = await JSZip.loadAsync(hasil.buffer);
  const nama = Object.keys(zip.files);
  const wb = await zip.files['xl/workbook.xml'].async('string');
  const ct = await zip.files['[Content_Types].xml'].async('string');
  const rels = await zip.files['xl/_rels/workbook.xml.rels'].async('string');
  const sheet = await zip.files['xl/worksheets/sheet1.xml'].async('string');

  cek('lima puluh dua bagian tautan hilang (di sini: semua bagian externalLinks)',
    nama.filter(n => /^xl\/externalLinks\/externalLink\d+\.xml$/.test(n)).length === 0, nama.join(', '));
  cek('rels tiap tautan ikut hilang',
    nama.filter(n => /^xl\/externalLinks\/_rels\/.*\.rels$/.test(n)).length === 0, nama.join(', '));
  cek('folder tautan yang kosong tidak ditinggal',
    nama.filter(n => n.startsWith('xl/externalLinks') && zip.files[n].dir).length === 0, nama.join(', '));
  cek('<externalReferences> dibuang', !/externalReferences/.test(wb), wb.slice(0, 200));
  cek('Override content-types untuk tautan dibuang', !/externalLinks\/externalLink/.test(ct), ct);
  cek('relasi externalLink dibuang', !/relationships\/externalLink/.test(rels), rels);
  cek('nama rentang mati gaya [1]RA!#REF! dibuang', !/\[1\]RA!#REF!/.test(wb), wb);
  cek('nama rentang mati gaya \'[8]Data…\'!$B$2 dibuang', !/\[8\]Data BALMOD/.test(wb), wb);
  cek('nama rentang sah milik workbook sendiri DIPERTAHANKAN', /Total_BKU/.test(wb), wb);
  cek('isi sheet sama persis dengan aslinya', sheet === SHEET_XML, sheet);
  cek('forceFullCalc dibuang', !/forceFullCalc/.test(wb), wb);
  cek('fullCalcOnLoad tetap dipasang', /fullCalcOnLoad="1"/.test(wb), wb);
  cek('calcMode auto tetap ada', /calcMode="auto"/.test(wb), wb);
  cek('laporan jujur: 2 tautan, 2 nama, kalkulasi dirapikan',
    hasil.tautanDihapus === 2 && hasil.namaDihapus === 2 && hasil.kalkulasiDirapikan === true,
    JSON.stringify(hasil));

  console.log('\n2. Rumus yang benar-benar memakai rujukan luar → berkas TIDAK diubah');
  const berbahaya = await buatBerkas({
    sheet: SHEET_XML.replace('<f>SUM(A1:A1)</f>', '<f>[1]RA!A1</f>')
  });
  const ditahan = await ringan.ringankan(berbahaya);
  cek('dilaporkan dilewati, bukan dirusak',
    ditahan.dilewati === true && /rujukan workbook luar/.test(ditahan.alasan), JSON.stringify(ditahan.alasan));
  cek('isi berkas tetap sama byte demi byte', Buffer.compare(ditahan.buffer, berbahaya) === 0);

  console.log('\n3. Nama rentang luar yang DIPAKAI rumus → berkas juga tidak diubah');
  const terpakai = await buatBerkas({
    sheet: SHEET_XML.replace('<f>SUM(A1:A1)</f>', '<f>Alamat_Sekolah</f>')
  });
  const ditahan2 = await ringan.ringankan(terpakai);
  cek('dilaporkan karena nama rentangnya dipakai',
    ditahan2.dilewati === true && /nama rentang/.test(ditahan2.alasan), JSON.stringify(ditahan2.alasan));

  console.log('\n4. Berkas tanpa tautan luar dikembalikan apa adanya');
  const bersih = await buatBerkas({ tautan: 0 });
  const apaAdanya = await ringan.ringankan(bersih);
  cek('dilewati dengan alasan yang jelas',
    apaAdanya.dilewati === true && /tidak ada tautan/.test(apaAdanya.alasan), JSON.stringify(apaAdanya.alasan));

  console.log('\n5. Pemeriksaan pembaca berkas (ringankanBerkas) di disk');
  const tmp = path.join(os.tmpdir(), 'bosp-test-ringan-' + process.pid + '.xlsx');
  fs.writeFileSync(tmp, kotor);
  const diDisk = await ringan.ringankanBerkas(tmp);
  const ulang = fs.readFileSync(tmp);
  cek('berkas di disk ikut mengecil', ulang.length < kotor.length, kotor.length + ' → ' + ulang.length);
  cek('ukuran dilaporkan sebelum & sesudah',
    diDisk.ukuranSebelum === kotor.length && diDisk.ukuranSesudah === ulang.length, JSON.stringify(diDisk));
  fs.unlinkSync(tmp);

  console.log('\n' + (process.exitCode ? 'GAGAL' : 'OK') + ' — ' + lulus + ' pemeriksaan lulus');
})();
