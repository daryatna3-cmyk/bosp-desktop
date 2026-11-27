'use strict';
const fs = require('fs');
const JSZip = require('jszip');
const files = process.argv.slice(2);
(async () => {
  for (const file of files) {
    const zip = await JSZip.loadAsync(fs.readFileSync(file));
    console.log('\nFILE', file);
    for (const [sheet, refs] of [
      ['sheet1.xml', ['D42','H42','D48','H48','D49','H49','D9','D10','D14','D15']],
      ['sheet2.xml', ['B6','E6','E7','E23','E24','E40','E41','E57','E58','E74','E75','E91','E92','E113','E119','E120']],
      ['sheet3.xml', ['A2','A3','D6','A9','K9','W9','AA558','B560','B566','B567']]
    ]) {
      const xml = await zip.file('xl/worksheets/' + sheet).async('string');
      for (const ref of refs) {
        const match = xml.match(new RegExp('<c[^>]*r="' + ref + '"[^>]*>(.*?)</c>'));
        if (!match) continue;
        const cell = match[0];
        const formula = (cell.match(/<f[^>]*>(.*?)<\/f>/) || [])[1] || '(none)';
        const cache = (cell.match(/<v>(.*?)<\/v>/) || [])[1] || '(blank)';
        const inline = (cell.match(/<t[^>]*>(.*?)<\/t>/) || [])[1] || '';
        console.log(sheet, ref, 'f=', formula, 'v=', cache, 't=', inline);
      }
    }
    const wb = await zip.file('xl/workbook.xml').async('string');
    console.log('calcChain', !!zip.file('xl/calcChain.xml'), 'formulaErrors#REF', (wb.match(/<definedName[^>]*>#REF!<\/definedName>/g) || []).length);
  }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
