'use strict';
const fs = require('fs');
const JSZip = require('jszip');
(async () => {
  const zip = await JSZip.loadAsync(fs.readFileSync('tmp-persediaan.xlsx'));
  const checks = [
    ['sheet1.xml', ['D42','H42','D48','H48','D49','H49']],
    ['sheet2.xml', ['E113','E119','E120']],
    ['sheet3.xml', ['A2','A3','K9','W9']]
  ];
  for (const [sheet, refs] of checks) {
    const xml = await zip.file('xl/worksheets/' + sheet).async('string');
    for (const ref of refs) {
      const cell = xml.match(new RegExp('<c[^>]*r="' + ref + '"[^>]*>(.*?)</c>'));
      const text = cell ? cell[0] : '';
      const formula = (text.match(/<f>(.*?)<\/f>/) || [])[1] || '';
      const cached = (text.match(/<v>(.*?)<\/v>/) || [])[1] || '';
      console.log(sheet, ref, 'formula=', formula || '(tidak ada)', 'cached=', cached || '(kosong)');
    }
  }
  console.log('calcChain_removed=', !zip.file('xl/calcChain.xml'));
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
