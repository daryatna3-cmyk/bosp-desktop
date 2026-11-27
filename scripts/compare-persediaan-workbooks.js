'use strict';
const fs = require('fs');
const JSZip = require('jszip');

function attr(xml, tag) { const match = new RegExp('<' + tag + '\\b([^>]*)>').exec(xml); return match ? match[1] : ''; }
function parseCells(xml) {
  const out = new Map();
  for (const match of xml.matchAll(/<c\b([^>]*\br="([A-Z]+[0-9]+)"[^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const body = match[3] || '';
    out.set(match[2], {
      style: (match[1].match(/\bs="(\d+)"/) || [])[1] || '',
      formula: (body.match(/<f[^>]*>([\s\S]*?)<\/f>/) || [])[1] || '',
      text: [...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(item => item[1]).join(''),
      value: (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1] || ''
    });
  }
  return out;
}
(async () => {
  const files = process.argv.slice(2);
  const zips = [];
  for (const file of files) {
    const zip = await JSZip.loadAsync(fs.readFileSync(file));
    zips.push(zip);
    console.log('\nFILE', file, 'calcChain=', !!zip.file('xl/calcChain.xml'));
    for (const sheet of ['sheet1.xml', 'sheet2.xml', 'sheet3.xml']) {
      const xml = await zip.file('xl/worksheets/' + sheet).async('string');
      console.log(sheet, 'rows=', (xml.match(/<row\b/g) || []).length, 'merges=', (xml.match(/<mergeCell\b/g) || []).length, 'dim=', (xml.match(/<dimension[^>]+/) || [])[0] || '(none)', 'pane=', (xml.match(/<pane[^>]+/) || [])[0] || '(none)');
    }
    const styles = await zip.file('xl/styles.xml').async('string');
    console.log('styles', 'fonts=', attr(styles, 'fonts'), 'fills=', attr(styles, 'fills'), 'xfs=', attr(styles, 'cellXfs'));
    const wb = await zip.file('xl/workbook.xml').async('string');
    console.log('defined names #REF=', (wb.match(/<definedName[^>]*>#REF!<\/definedName>/g) || []).length);
  }
  for (const sheet of ['sheet1.xml', 'sheet2.xml', 'sheet3.xml']) {
    const a = parseCells(await zips[0].file('xl/worksheets/' + sheet).async('string'));
    const b = parseCells(await zips[1].file('xl/worksheets/' + sheet).async('string'));
    let formulas = 0, styles = 0, values = 0, missing = 0, extra = 0;
    const samples = [];
    for (const [ref, left] of a) {
      const right = b.get(ref);
      if (!right) { missing += 1; continue; }
      if (left.formula !== right.formula) formulas += 1;
      if (left.style !== right.style) styles += 1;
      if (left.text !== right.text || (!left.formula && !right.formula && left.value !== right.value)) {
        values += 1;
        if (samples.length < 18) samples.push({ ref, templateText: left.text || left.value, downloadText: right.text || right.value, templateFormula: left.formula, downloadFormula: right.formula });
      }
    }
    for (const ref of b.keys()) if (!a.has(ref)) extra += 1;
    console.log('\nDIFF', sheet, JSON.stringify({ formulas, styles, values, missing, extra }), JSON.stringify(samples));
  }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
