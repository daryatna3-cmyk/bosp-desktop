'use strict';
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

const FILES = [
  'template/template-bku-pajak-bhp.xlsx',
  'template/template-bku-pajak-bhp-Admin.xlsx'
];

async function sheetIndex(zip) {
  const wb = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const sheets = [...wb.matchAll(/<sheet[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map(m => ({ n: m[1], r: m[2] }));
  const relMap = new Map([...rels.matchAll(/<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map(m => [m[1], m[2]]));
  const out = [];
  for (const s of sheets) {
    let p = relMap.get(s.r) || '';
    if (!p.startsWith('xl/')) p = 'xl/' + p.replace(/^\//, '');
    out.push({ name: s.n, path: p });
  }
  return out;
}

(async () => {
  const main = await JSZip.loadAsync(fs.readFileSync('template/Template Kertas Kerja BOSP.xlsx'));
  const mainSheets = await sheetIndex(main);
  const mainPajak = mainSheets.find(s => s.name === 'PAJAK');
  const mainXml = mainPajak ? await main.file(mainPajak.path).async('string') : '';
  const mainRows = [...mainXml.matchAll(/<row r="(\d+)"/g)].map(m => Number(m[1]));
  const mainMax = mainRows.length ? Math.max(...mainRows) : 0;
  const mainFormulas = (mainXml.match(/<f[ >\/]/g) || []).length;
  console.log('PEMBANDING — template utama, sheet PAJAK: baris maks ' + mainMax + ', formula ' + mainFormulas);
  console.log('');

  for (const rel of FILES) {
    const full = path.join(__dirname, rel);
    console.log('===== ' + rel + '  (' + fs.statSync(full).size + ' byte)');
    const zip = await JSZip.loadAsync(fs.readFileSync(full));
    const sheets = await sheetIndex(zip);
    console.log('  sheet (' + sheets.length + '): ' + sheets.map(s => s.name).join(' | '));
    for (const name of ['BKU', 'PAJAK', 'BHP']) {
      const s = sheets.find(x => x.name === name);
      if (!s) { console.log('  ' + name + ': TIDAK ADA'); continue; }
      const xml = await zip.file(s.path).async('string');
      const rows = [...xml.matchAll(/<row r="(\d+)"/g)].map(m => Number(m[1]));
      console.log('  ' + name + ': baris maks ' + (rows.length ? Math.max(...rows) : 0) + ', formula ' + (xml.match(/<f[ >\/]/g) || []).length);
    }
    console.log('');
  }
})().catch(e => { console.error('GAGAL: ' + e.message); process.exitCode = 1; });
