'use strict';
const ExcelJS = require('exceljs');
function text(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') {
    if (v.formula) return '=' + v.formula;
    if (v.richText) return v.richText.map(x => x.text).join('');
    if (v.text) return v.text;
  }
  return String(v);
}
(async () => {
  const left = new ExcelJS.Workbook();
  const right = new ExcelJS.Workbook();
  await left.xlsx.readFile(process.argv[2]);
  await right.xlsx.readFile(process.argv[3]);
  for (const name of ['BA SO', 'Lap. Persediaan 108', 'Rincian Barang 108']) {
    const a = left.getWorksheet(name), b = right.getWorksheet(name);
    if (!a || !b) { console.log('MISSING SHEET', name); continue; }
    let textChanges = 0, formulaChanges = 0, styleChanges = 0, changedSample = [];
    for (let r=1; r<=Math.max(a.rowCount,b.rowCount); r++) for (let c=1; c<=Math.max(a.columnCount,b.columnCount); c++) {
      const x=a.getCell(r,c), y=b.getCell(r,c);
      const xv=text(x.value), yv=text(y.value);
      if (xv !== yv) {
        const xf=typeof x.value==='object' && !!x.value?.formula;
        const yf=typeof y.value==='object' && !!y.value?.formula;
        if (xf || yf) formulaChanges++;
        else if (xv || yv) {
          textChanges++;
          if (changedSample.length<50) changedSample.push(`${x.address}: ${JSON.stringify(xv)} => ${JSON.stringify(yv)}`);
        }
      }
      if (x.styleId !== y.styleId) styleChanges++;
    }
    console.log('\nSHEET',name,'textChanges=',textChanges,'formulaChanges=',formulaChanges,'styleChanges=',styleChanges);
    for (const item of changedSample) console.log(item);
  }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
