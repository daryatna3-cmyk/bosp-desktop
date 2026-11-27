'use strict';
const ExcelJS = require('exceljs');

(async () => {
  for (const file of process.argv.slice(2)) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(file);
    console.log('\nFILE', file);
    for (const name of ['BA SO', 'Lap. Persediaan 108', 'Rincian Barang 108']) {
      const ws = wb.getWorksheet(name);
      if (!ws) { console.log('MISSING', name); continue; }
      console.log('SHEET', name, 'rows', ws.rowCount, 'cols', ws.columnCount);
      const wanted = name === 'BA SO'
        ? [9, 10, 13, 14, 16, 34, 35, 36, 37]
        : name === 'Lap. Persediaan 108'
          ? [6, 7, 8, 9, 10, 11, 17, 20, 23, 24, 25, 26, 33, 34, 37, 40, 41, 42, 57, 58, 59, 60, 61, 74, 75, 76, 77, 91, 92, 93, 108, 109, 110, 111, 112, 113, 119, 120]
          : Array.from({ length: 24 }, (_, i) => i + 9);
      for (const r of wanted) {
        const row = ws.getRow(r);
        const cells = [];
        for (let c = 1; c <= (name === 'Rincian Barang 108' ? 28 : 10); c += 1) {
          const cell = row.getCell(c);
          if (cell.value === null || cell.value === undefined) continue;
          let v = cell.value;
          if (typeof v === 'object') v = v.formula ? `=${v.formula}${v.result !== undefined ? ` [${v.result}]` : ''}` : JSON.stringify(v);
          const fill = cell.fill?.fgColor?.argb || cell.fill?.fgColor?.theme || '-';
          cells.push(`${cell.address}:${String(v).replace(/\s+/g, ' ').slice(0, 32)}{s${cell.styleId},b${cell.font?.bold ? 1 : 0},fill${fill}}`);
        }
        if (cells.length) console.log(cells.join(' | '));
      }
    }
  }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
