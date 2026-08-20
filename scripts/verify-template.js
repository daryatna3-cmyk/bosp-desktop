// Verifikasi template ringan: load dengan exceljs, cetak isi 15 baris pertama tiap sheet
'use strict';
const ExcelJS = require('exceljs');
const path = require('path');

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.join(__dirname, '..', 'template', 'template-bku-bhp.xlsx'));
  console.log('Sheets:', wb.worksheets.map(s => s.name).join(', '));
  for (const name of ['BKU', 'BHP']) {
    const ws = wb.getWorksheet(name);
    console.log('\n=== ' + name + ' (rows ' + ws.rowCount + ') ===');
    for (let r = 1; r <= Math.min(14, ws.rowCount); r++) {
      const vals = [];
      for (let c = 1; c <= 12; c++) {
        const v = ws.getCell(r, c).value;
        if (v !== null && v !== undefined && v !== '') vals.push(String(v).slice(0, 28));
      }
      console.log('r' + r + ': ' + vals.join(' | '));
    }
  }
})().catch(e => { console.error('ERROR:', e); process.exit(1); });
