// Audit: per halaman — header terdeteksi? jumlah baris data (diawali tanggal di kolom kiri)?
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2] || path.join(__dirname, '..', 'sample', 'SAMPEL BHP SIDA.pdf');
const norm = s => (s || '').toUpperCase().replace(/[.\- ]/g, '');
const DATE_RE = /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/;

(async () => {
  const mod = await import('pdfjs-dist/legacy/build/pdf.mjs');
  mod.GlobalWorkerOptions.workerSrc = pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs')).href;
  const doc = await mod.getDocument({ data: new Uint8Array(fs.readFileSync(FILE)), useSystemFonts: true, isEvalSupported: false }).promise;
  console.log('Total halaman:', doc.numPages);
  let totalRows = 0;
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const c = await page.getTextContent();
    const items = c.items.filter(i => typeof i.str === 'string' && i.str.trim())
      .map(i => ({ text: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width || 0, h: i.height || 8 }));
    const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
    const clusters = [];
    for (const it of sorted) {
      const l = clusters[clusters.length - 1];
      if (l && Math.abs(l.y - it.y) <= 6.5) l.items.push(it);
      else clusters.push({ y: it.y, items: [it] });
    }
    for (const cl of clusters) {
      cl.items.sort((a, b) => a.x - b.x);
      cl.text = cl.items.map(i => i.text).join(' ');
    }
    const hasBHPHdr = clusters.some(cl => {
      const t = norm(cl.text);
      return /IDBARANG/.test(t) && /REALISASI/.test(t) && /REKENING/.test(t) && /HARGA/.test(t);
    });
    const hasBkuHdr = clusters.some(cl => {
      const t = norm(cl.text);
      return /PENERIMAAN/.test(t) && /PENGELUARAN/.test(t) && /SALDO/.test(t) && /REKENING/.test(t);
    });
    const dateLines = clusters.filter(cl => {
      const first = cl.items[0];
      return first && first.x < 80 && DATE_RE.test(first.text);
    }).length;
    const jml = clusters.filter(cl => /^JUMLAH/i.test(cl.text.trim())).length;
    const sig = clusters.filter(cl => /^(MENYETUJUI|KEPALA SEKOLAH|BENDAHARA|NIP\.|KEC\.|TANDA TANGAN)/i.test(cl.text.trim())).length;
    totalRows += dateLines;
    console.log(`Hal ${p}: hdrBHP=${hasBHPHdr ? 'YA' : '-'} hdrBKU=${hasBkuHdr ? 'YA' : '-'} barisTanggal=${dateLines} Jumlah=${jml} ttd=${sig}`);
  }
  console.log('TOTAL baris data (diawali tanggal):', totalRows);
})().catch(e => { console.error('ERR', e); process.exit(1); });
