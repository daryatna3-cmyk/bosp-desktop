/**
 * scripts/prepare-template.js
 * Ekstrak sheet BKU & BHP dari template besar menjadi template ringan
 * (template-bku-bhp.xlsx) agar exceljs tidak membebani memori saat ekspor.
 * Menghapus 9 sheet lain yang tidak diperlukan untuk alur BKU/BHP.
 * Jalankan: node --max-old-space-size=4096 scripts/prepare-template.js
 */
'use strict';

const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');

const SRC = path.join(__dirname, '..', 'template', 'Template Kertas Kerja BOSP.xlsx');
const DST = path.join(__dirname, '..', 'template', 'template-bku-bhp.xlsx');
const KEEP = ['BKU', 'BHP'];

(async () => {
  const wb = new ExcelJS.Workbook();
  console.log('Memuat template besar...');
  await wb.xlsx.readFile(SRC);
  console.log('Sheets:', wb.worksheets.map(s => s.name).join(', '));

  for (const ws of [...wb.worksheets]) {
    if (!KEEP.includes(ws.name)) {
      wb.removeWorksheet(ws.id);
    }
  }
  console.log('Sheets tersisa:', wb.worksheets.map(s => s.name).join(', '));

  await wb.xlsx.writeFile(DST);
  console.log('Template ringan disimpan:', DST, fs.statSync(DST).size, 'bytes');
})().catch(e => { console.error('ERROR:', e); process.exit(1); });
