// Dump item teks berposisi dari PDF asli untuk analisis geometri kolom
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2];
const MAXPAGES = parseInt(process.argv[3] || '2', 10);

(async () => {
  const mod = await import('pdfjs-dist/legacy/build/pdf.mjs');
  mod.GlobalWorkerOptions.workerSrc = pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs')).href;
  const buf = fs.readFileSync(FILE);
  const doc = await mod.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, isEvalSupported: false }).promise;
  console.log('PAGES:', doc.numPages);
  for (let p = 1; p <= Math.min(MAXPAGES, doc.numPages); p++) {
    const page = await doc.getPage(p);
    const c = await page.getTextContent();
    console.log(`\n===== PAGE ${p} =====`);
    const items = c.items.filter(i => typeof i.str === 'string' && i.str.trim())
      .map(i => ({ text: i.str.trim(), x: +i.transform[4].toFixed(1), y: +i.transform[5].toFixed(1), w: +(i.width || 0).toFixed(1) }));
    // klaster per baris kasar (toleransi 6)
    const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
    const lines = [];
    for (const it of sorted) {
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - it.y) <= 6) last.items.push(it);
      else lines.push({ y: it.y, items: [it] });
    }
    for (const ln of lines) {
      ln.items.sort((a, b) => a.x - b.x);
      const cells = ln.items.map(i => `${i.text}@${i.x}`).join('  ');
      console.log(`y=${ln.y}  ${cells}`);
    }
  }
})().catch(e => { console.error('ERR', e); process.exit(1); });
