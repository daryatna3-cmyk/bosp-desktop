/**
 * analyze-bku.js — dump BKU.xlsx: nilai + warna fill tiap sel (identifikasi marker hijau/biru)
 * Pakai JSZip (hindari exceljs OOM pada file besar).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

const FILE = process.argv[2] || path.join(__dirname, '..', 'sample', 'template-lengkap.xlsx');
const MAXROWS = parseInt(process.argv[3] || '40', 10);
const SHEET = process.argv[4] || 'BKU';

(async () => {
  const zip = await JSZip.loadAsync(fs.readFileSync(FILE));

  // sheet map
  const wbxml = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const rmap = {};
  for (const m of rels.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]*)"/g)) rmap[m[1]] = m[2];
  let path = null;
  for (const m of wbxml.matchAll(/<sheet\b[^>]*name="([^"]*)"[^>]*r:id="(rId\d+)"/g)) {
    if (m[1].toLowerCase() === SHEET.toLowerCase()) { path = 'xl/' + (rmap[m[2]] || ''); }
  }
  if (!path) { console.log('sheet tidak ada:', SHEET); return; }
  const xml = await zip.file(path).async('string');

  // shared strings
  let strings = [];
  try {
    const sst = await zip.file('xl/sharedStrings.xml').async('string');
    for (const m of sst.matchAll(/<si>(.*?)<\/si>/gs)) {
      let t = '';
      for (const tm of m[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)) t += tm[1];
      strings.push(t);
    }
  } catch (e) { /* tidak ada */ }

  // styles: cellXfs -> fillId -> fgColor rgb; fontId -> color rgb
  let styleFill = {};   // xfIndex -> rgb fill
  let styleFont = {};   // xfIndex -> rgb font
  try {
    const st = await zip.file('xl/styles.xml').async('string');
    const fills = [];
    for (const m of st.matchAll(/<fill>(.*?)<\/fill>/gs)) {
      const fm = /<fgColor[^>]*rgb="([0-9A-Fa-f]{8})"/.exec(m[1]);
      fills.push(fm ? fm[1].toUpperCase() : null);
    }
    const fonts = [];
    for (const m of st.matchAll(/<font>(.*?)<\/font>/gs)) {
      let col = null;
      const cm = /<color[^>]*rgb="([0-9A-Fa-f]{8})"/.exec(m[1]);
      const ci = /<color[^>]*indexed="(\d+)"/.exec(m[1]);
      const ct = /<color[^>]*theme="(\d+)"/.exec(m[1]);
      if (cm) col = cm[1].toUpperCase();
      else if (ci && +ci[1] === 2) col = 'FF0000FF'; // indexed 2 = merah (legacy)
      else if (ct && +ct[1] === 4) col = 'FFFF0000'; // theme 4 ~ merah (default office)
      fonts.push(col);
    }
    const xfs = /<cellXfs[^>]*count="\d+">(.*?)<\/cellXfs>/s.exec(st);
    if (xfs) {
      let idx = 0;
      for (const m of xfs[1].matchAll(/<xf\b([^>]*?)\/?>/g)) {
        const fillId = /fillId="(\d+)"/.exec(m[1]);
        const fontId = /fontId="(\d+)"/.exec(m[1]);
        if (fillId && /applyFill="1"/.test(m[1]) && fills[+fillId[1]]) styleFill[idx] = fills[+fillId[1]];
        if (fontId && fonts[+fontId[1]]) styleFont[idx] = fonts[+fontId[1]];
        idx++;
      }
    }
  } catch (e) { /* tidak ada */ }

  const colName = (n) => {
    let s = '';
    while (n) { n -= 1; s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26); }
    return s;
  };
  const colNum = (c) => {
    let n = 0;
    for (const ch of c) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n;
  };

  const sd = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
  if (!sd) { console.log('tidak ada sheetData'); return; }
  const data = sd[1];
  let shown = 0;
  for (const rowm of data.matchAll(/<row r="(\d+)"([^>]*)>/g)) {
    if (rowm[2].trimEnd().endsWith('/')) continue;
    const rno = +rowm[1];
    const closeIdx = data.indexOf('</row>', rowm.index + rowm[0].length);
    if (closeIdx === -1) continue;
    const body = data.slice(rowm.index + rowm[0].length, closeIdx);
    const cells = [];
    for (const cm of body.matchAll(/<c\b([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
      const attrs = cm[1];
      const inner = cm[2] || '';
      const rr = /r="([A-Z]+)(\d+)"/.exec(attrs);
      const s = /s="(\d+)"/.exec(attrs);
      const t = /t="([^"]+)"/.exec(attrs);
      const vm = /<v>([^<]*)<\/v>/.exec(inner);
      let v = '';
      if (t && t[1] === 's' && vm) v = strings[+vm[1]] || '';
      else if (t && t[1] === 'inlineStr') { const im = /<is><t[^>]*>([^<]*)<\/t><\/is>/.exec(inner); v = im ? im[1] : ''; }
      else if (vm) v = vm[1];
      const f = /<f[^>]*>([^<]*)<\/f>/.exec(inner);
      const fill = s ? (styleFill[+s[1]] || null) : null;
      const font = s ? (styleFont[+s[1]] || null) : null;
      cells.push({ ref: rr[1], v, f: f ? f[1] : null, fill, font });
    }
    cells.sort((a, b) => colNum(a.ref) - colNum(b.ref));
    const parts = cells
      .filter(c => c.v !== '' || c.f || (c.fill && c.fill !== 'FFFFFFFF') || (c.font && c.font !== 'FF000000'))
      .map(c => {
        let s = c.ref + '=' + (c.f ? '[' + c.f + ']' : c.v);
        if (c.fill && c.fill !== 'FFFFFFFF') s += '\u00A0\u25A0(' + c.fill.slice(2) + ')';
        if (c.font && c.font !== 'FF000000') s += '\u00A0\u2605(red:' + c.font.slice(2) + ')';
        return s;
      });
    if (parts.length) { console.log('r' + rno + ': ' + parts.join('  ')); shown++; }
    if (shown >= MAXROWS) break;
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
