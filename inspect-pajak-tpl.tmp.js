'use strict';
/*
 * Inspeksi sekali pakai: bandingkan sheet PAJAK pada template utama dengan dua
 * template PAJAK baru dari user. Yang paling penting: apakah tata barisnya SAMA,
 * karena engine menulis nilai ke sel berdasarkan alamat "<baris>:<kolom>".
 */
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

const FILES = [
  'template/Template Kertas Kerja BOSP.xlsx',
  'template/template PAJAK.xlsx',
  'template/template PAJAK Admin.xlsx'
];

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

(async () => {
  for (const rel of FILES) {
    const full = path.join(__dirname, rel);
    console.log('==================================================');
    console.log(rel + '  (' + fs.statSync(full).size + ' byte)');
    const zip = await JSZip.loadAsync(fs.readFileSync(full));
    const idx = await sheetIndex(zip);
    console.log('  sheet: ' + Object.keys(idx).join(' | '));

    const pajakPath = idx['PAJAK'];
    if (!pajakPath) { console.log('  -> TIDAK ADA sheet PAJAK'); console.log(''); continue; }
    const xml = await zip.file(pajakPath).async('string');
    const rows = [...xml.matchAll(/<row r="(\d+)"/g)].map(m => Number(m[1]));
    console.log('  PAJAK: baris ' + (rows.length ? Math.min(...rows) + '..' + Math.max(...rows) : '-') + '  jumlah baris: ' + rows.length);
    const formulas = (xml.match(/<f[ >\/]/g) || []).length;
    console.log('  PAJAK: formula ' + formulas);

    // Tampilkan isi kolom A/B/C pada 12 baris pertama yang punya sel.
    const cells = [...xml.matchAll(/<c r="([A-C])(\d+)"[^>]*?(?:\/>|>(.*?)<\/c>)/g)].slice(0, 24);
    const sample = cells.map(m => {
      const bare = (m[3] || '').replace(/<[^>]+>/g, '');
      return m[1] + m[2] + '=' + (bare ? bare.slice(0, 24) : '');
    });
    console.log('  contoh sel: ' + sample.join('  '));
    console.log('');
  }
})().catch(e => { console.error('GAGAL: ' + e.message); process.exitCode = 1; });
