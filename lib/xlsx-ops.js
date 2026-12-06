/**
 * lib/xlsx-ops.js â€” operasi Template Kertas Kerja BOSP.xlsx di level XML (JSZip),
 * formula & style TIDAK disentuh kecuali sel yang diubah. Pengganti xlsx-ops.py
 * agar tidak bergantung pada spawn proses eksternal (diblokir sandbox mesin).
 */
'use strict';

const fs = require('fs');
const JSZip = require('jszip');
const periodeResolver = require('../public/periode-resolver');

/* ---------- util ---------- */

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function colToNum(col) {
  let n = 0;
  for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

function numToCol(n) {
  let s = '';
  while (n) { n -= 1; s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26); }
  return s;
}

async function openZip(file) {
  const buf = fs.readFileSync(file);
  return JSZip.loadAsync(buf);
}

function exportPeriodInfo(payload = {}) {
  const adminPeriod = payload.adminPeriod && payload.adminPeriod.tanggal_mulai && payload.adminPeriod.tanggal_akhir
    ? [{ tanggal: String(payload.adminPeriod.tanggal_mulai).slice(0, 10).split('-').reverse().join('-') }, { tanggal: String(payload.adminPeriod.tanggal_akhir).slice(0, 10).split('-').reverse().join('-') }]
    : null;
  return periodeResolver.resolve({ bku: adminPeriod || payload.bku || [], bhp: adminPeriod ? [] : payload.bhp || [] });
}

function exportPeriodLabel(payload = {}) {
  const info = exportPeriodInfo(payload);
  if (info.valid && info.rangeLabel) return info.rangeLabel.replace(/\bs\/d\b/g, 's.d.');
  const match = String(payload.periode || '').match(/^(\d{4})-S([12])/i);
  if (match) return `Semester ${match[2] === '1' ? 'I' : 'II'} ${match[1]}`;
  return String(payload.periode || '').trim();
}

async function sheetMap(zip) {
  const wb = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const rmap = {};
  for (const m of rels.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]*)"/g)) rmap[m[1]] = m[2];
  const out = [];
  for (const m of wb.matchAll(/<sheet\b[^>]*name="([^"]*)"[^>]*r:id="(rId\d+)"/g)) {
    const tgt = rmap[m[2]] || '';
    if (tgt.startsWith('worksheets/')) out.push({ name: m[1], path: 'xl/' + tgt });
  }
  return out;
}

async function sheetPath(zip, name) {
  for (const s of await sheetMap(zip)) {
    if (s.name.toLowerCase() === String(name).toLowerCase()) return s.path;
  }
  throw new Error('sheet tidak ditemukan: ' + name);
}

// sharedStrings di-cache PER WORKBOOK (WeakMap), bukan global.
// Sebelumnya cache ini satu variabel modul (`sstCache`) yang dipakai ulang untuk
// workbook apa pun. Di server yang sudah lama hidup, workbook pertama yang dibaca
// meninggalkan string table-nya, sehingga workbook berikutnya memetakan indeks
// `t="s"` ke string yang salah. Akibatnya findHeaderRow() gagal menemukan header
// BKU/BHP, blok datanya dilewati, dan file hasil unduhan admin keluar dengan
// BKU + BHP kosong (PAJAK tetap terisi karena ditulis di baris keras 4+).
// Lihat scripts/test-admin-export-sheet-cache.js.
const sstCacheByZip = new WeakMap();
async function getStrings(zip) {
  if (sstCacheByZip.has(zip)) return sstCacheByZip.get(zip);
  let strings = [];
  try {
    const sst = await zip.file('xl/sharedStrings.xml').async('string');
    for (const m of sst.matchAll(/<si>(.*?)<\/si>/gs)) {
      let t = '';
      for (const tm of m[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)) t += tm[1];
      strings.push(t);
    }
  } catch (e) {
    strings = [];
  }
  sstCacheByZip.set(zip, strings);
  return strings;
}

function parseCell(cxml, strings) {
  const attrs = /^<c\b([^>]*)>/.exec(cxml);
  let ref = null;
  let si = 0;
  if (attrs) {
    const m = /r="([A-Z]+)(\d+)"/.exec(attrs[1]);
    if (m) ref = m[1];
    const sm = /s="(\d+)"/.exec(attrs[1]);
    if (sm) si = parseInt(sm[1], 10);
  }
  const fm = /<f[^>]*>([^<]*)<\/f>/.exec(cxml);
  const f = fm ? fm[1] : null;
  const t = /t="([^"]+)"/.exec(cxml);
  // <v> bisa membawa atribut (mis. xml:space="preserve" utk nilai ber-spasi)
  const vm = /<v[^>]*>([\s\S]*?)<\/v>/.exec(cxml);
  let v = null;
  if (t && t[1] === 's' && vm) {
    const i = parseInt(vm[1], 10);
    v = i < strings.length ? strings[i] : null;
  } else if (t && t[1] === 'inlineStr') {
    const im = /<is><t[^>]*>([^<]*)<\/t><\/is>/.exec(cxml);
    v = im ? im[1] : '';
  } else if (vm) {
    v = vm[1];
  }
  return { c: ref, v, f, s: si };
}

/* style template: fill/bold/warna per sel (hanya metadata tampilan) */
async function getStyles(zip) {
  const sf = zip.file('xl/styles.xml');
  if (!sf) return { fills: [], fonts: [], cellXfs: [] };
  const xml = await sf.async('string');
  const fills = [];
  for (const m of xml.matchAll(/<fill>(.*?)<\/fill>/gs)) {
    const fg = /fgColor rgb="([0-9A-Fa-f]{8})"/.exec(m[1]);
    fills.push(fg ? '#' + fg[1].slice(2) : null);
  }
  const fonts = [];
  for (const m of xml.matchAll(/<font>(.*?)<\/font>/gs)) {
    const col = /<color rgb="([0-9A-Fa-f]{8})"/.exec(m[1]);
    fonts.push({ bold: /<b\/>/.test(m[1]), color: col ? '#' + col[1].slice(2) : null });
  }
  const cellXfs = [];
  for (const m of xml.matchAll(/<xf\b[^>]*>/gs)) {
    const x = m[0];
    const fontId = /fontId="(\d+)"/.exec(x);
    const fillId = /fillId="(\d+)"/.exec(x);
    cellXfs.push({ font: fontId ? parseInt(fontId[1], 10) : 0, fill: fillId ? parseInt(fillId[1], 10) : 0 });
  }
  return { fills, fonts, cellXfs };
}

/* ---------- view ---------- */

async function viewSheet(sheet, maxRows, npsn, srcFile, q, allowedNpsns, allowedHeaderRows = 7, allowedKecamatan = null, strictNpsn = false) {
  // Tidak perlu lagi mereset cache string: getStrings() kini di-key per workbook.
  const zip = await openZip(srcFile);
  const strings = await getStrings(zip);
  const styles = await getStyles(zip);
  const path = await sheetPath(zip, sheet);
  const xml = await zip.file(path).async('string');
  const sd = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
  if (!sd) return { name: sheet, totalRows: 0, rows: [], merges: [], cols: [] };
  const data = sd[1];
  const total = (data.match(/<row /g) || []).length;
  const rows = [];
  const hits = [];
  let shown = 0;
  let contentRows = 0;
  const ql = q ? String(q).toLowerCase() : null;
  const allowed = allowedNpsns ? new Set(allowedNpsns.map(x => String(x || '').trim()).filter(Boolean)) : null;
  const allowedKec = allowedKecamatan ? new Set(allowedKecamatan.map(x => String(x || '').trim().toLowerCase().replace(/^kec\.\s*/i, '').replace(/^kecamatan\s*/i, '')).filter(Boolean)) : null;
  const kecCol = sheet === 'Rekap_Semester I' ? 'F' : sheet === 'REKAP BELANJA' ? 'C' : null;
  for (const rowm of data.matchAll(/<row r="(\d+)"([^>]*)>/g)) {
    if (rowm[2].trimEnd().endsWith('/')) continue;
    const rno = parseInt(rowm[1], 10);
    const closeIdx = data.indexOf('</row>', rowm.index + rowm[0].length);
    if (closeIdx === -1) continue;
    const body = data.slice(rowm.index + rowm[0].length, closeIdx);
    const cells = [];
    for (const cm of body.matchAll(/<c\b[^>]*\/>|<c\b[^>]*>.*?<\/c>/gs)) {
      const pc = parseCell(cm[0], strings);
      if (pc.c !== null) {
        const st = styles.cellXfs[pc.s] || { font: 0, fill: 0 };
        const fill = styles.fills[st.fill];
        const font = styles.fonts[st.font];
        if (fill) pc.fill = fill;
        if (font && font.bold) pc.bold = true;
        if (font && font.color) pc.color = font.color;
        cells.push(pc);
      }
    }
    cells.sort((a, b) => colToNum(a.c) - colToNum(b.c));
    // lewati baris yang benar-benar kosong (tanpa nilai & tanpa formula)
    const hasContent = cells.some(c => ((c.v !== null && c.v !== undefined && String(c.v) !== '') || c.f));
    if (!hasContent) continue;
    contentRows++;
    const isNpsnHit = npsn && cells.some(c => String(c.v) === npsn);
    const isAllowedHit = allowed && cells.some(c => allowed.has(String(c.v || '').trim()));
    const kecCell = kecCol && cells.find(c => c.c === kecCol);
    const kecValue = kecCell ? String(kecCell.v || '').trim().toLowerCase().replace(/^kec\.\s*/i, '').replace(/^kecamatan\s*/i, '') : '';
    const isKecamatanHit = allowedKec && kecValue && allowedKec.has(kecValue);
    const isQHit = !strictNpsn && ql && cells.some(c => String(c.v).toLowerCase().includes(ql));
    if (allowed && !isAllowedHit && rno > allowedHeaderRows) continue;
    if (allowedKec && rno > allowedHeaderRows && !isKecamatanHit) continue;
    if (isQHit) {
      hits.push({ r: rno, cells }); // q = filter ketat: HANYA baris yang cocok
    } else if (ql) {
      continue;
    } else if (isNpsnHit) {
      hits.push({ r: rno, cells });
    } else if (strictNpsn && npsn && rno > allowedHeaderRows) {
      continue;
    } else if (shown < maxRows) {
      rows.push({ r: rno, cells }); shown++;
    }
  }
  const merges = [];
  const mm = /<mergeCells[^>]*>(.*?)<\/mergeCells>/s.exec(xml);
  if (mm) for (const gm of mm[1].matchAll(/<mergeCell ref="([^"]+)"/g)) merges.push(gm[1]);
  const cols = [];
  const cm2 = /<cols>(.*?)<\/cols>/s.exec(xml);
  if (cm2) {
    for (const cm of cm2[1].matchAll(/<col\b([^>]*)\/>/g)) {
      const mn = /min="(\d+)"/.exec(cm[1]);
      const mx = /max="(\d+)"/.exec(cm[1]);
      const w = /width="([\d.]+)"/.exec(cm[1]);
      cols.push({ min: mn ? +mn[1] : 1, max: mx ? +mx[1] : 1, width: w ? +w[1] : null });
    }
  }
  return { name: sheet, totalRows: contentRows, rawTotal: total, rows: [...rows, ...hits], merges, cols };
}

/* ---------- edit sel ---------- */

function cellExists(xml, ref) {
  return new RegExp('<c r="' + ref + '"( |/)').test(xml) || new RegExp('<c r="' + ref + '"[^>]*>').test(xml);
}

function writePeriodHeader(xml, payload) {
  const label = 'Periode ' + exportPeriodLabel(payload);
  const rows = /<sheetData>([\s\S]*?)<\/sheetData>/.exec(xml);
  if (!rows) return xml;
  const data = rows[1];
  for (const rowm of data.matchAll(/<row r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
    const body = rowm[2];
    const cells = [...body.matchAll(/<c\b[^>]*\/?>[\s\S]*?<\/c>|<c\b[^>]*\/>/g)];
    const rowText = cells.map(m => {
      const t = /<t[^>]*>([^<]*)<\/t>/.exec(m[0]);
      return t ? t[1] : '';
    }).join(' ');
    if (!/Periode/i.test(rowText)) continue;
    const target = cells.find(m => {
      const t = /<t[^>]*>([^<]*)<\/t>/.exec(m[0]);
      return t && !/^Periode$/i.test(t[1].trim());
    });
    if (!target) continue;
    const ref = /\br="([A-Z]+\d+)"/.exec(target[0]);
    if (ref) return replaceOrInsertCell(xml, ref[1], label);
  }
  return xml;
}

function replaceOrInsertCell(xml, ref, value) {
  const m = /^([A-Z]+)(\d+)$/.exec(ref);
  if (!m) return xml;
  const col = m[1];
  const rno = parseInt(m[2], 10);
  if (value === null || value === undefined) value = '';
  const isNum = typeof value === 'number' && isFinite(value);

  // sel existing?
  const pat = new RegExp('<c r="' + ref + '"( [^>]*)?/>|<c r="' + ref + '"([^>]*)>(.*?)</c>', 's');
  const ex = pat.exec(xml);
  if (ex) {
    const attrs = ex[1] || ex[2] || '';
    const s = /s="(\d+)"/.exec(attrs);
    const sattr = s ? ' s="' + s[1] + '"' : '';
    const cell = isNum
      ? '<c r="' + ref + '"' + sattr + '><v>' + value + '</v></c>'
      : '<c r="' + ref + '"' + sattr + ' t="inlineStr"><is><t xml:space="preserve">' + esc(value) + '</t></is></c>';
    return xml.slice(0, ex.index) + cell + xml.slice(ex.index + ex[0].length);
  }

  // baris existing?
  const rowRe = new RegExp('<row r="' + rno + '"([^>]*)>');
  const rm = rowRe.exec(xml);
  if (rm) {
    const cell = isNum
      ? '<c r="' + ref + '"><v>' + value + '</v></c>'
      : '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + esc(value) + '</t></is></c>';
    if (rm[1].trimEnd().endsWith('/')) {
      // baris self-closing â†’ ubah jadi berbody
      const open = '<row r="' + rno + '"' + rm[1].slice(0, -1) + '>';
      return xml.slice(0, rm.index) + open + cell + '</row>' + xml.slice(rm.index + rm[0].length);
    }
    const openEnd = rm.index + rm[0].length;
    const closeIdx = xml.indexOf('</row>', openEnd);
    if (closeIdx === -1) return xml;
    const body = xml.slice(openEnd, closeIdx);
    const coln = colToNum(col);
    let idx = body.length;
    for (const cm of body.matchAll(/<c\b[^>]*?(?:\/>|>.*?<\/c>)/gs)) {
      const cmr = /r="([A-Z]+)\d+"/.exec(cm[0]);
      if (!cmr) continue;
      if (colToNum(cmr[1]) < coln) idx = cm.index + cm[0].length;
      else { idx = cm.index; break; }
    }
    return xml.slice(0, openEnd) + body.slice(0, idx) + cell + body.slice(idx) + xml.slice(closeIdx);
  }
  return xml; // baris belum ada
}

// Terapkan banyak perubahan pada satu sheet dalam satu scan XML. Ini penting
// untuk export admin multi-sekolah: replaceOrInsertCell melakukan scan penuh
// per-cell dan membuat sheet RO 20k baris menjadi sangat lambat.
function replaceCellsBatch(xml, values) {
  const updates = new Map(Object.entries(values || {}).map(([ref, value]) => [String(ref), value == null ? '' : value]));
  if (!updates.size) return xml;
  // Tag boundary is deliberately strict: self-closing cells end at `/>` and
  // cannot consume the next sibling cell (important for template formulas).
  const cellRe = /<c\b([^>]*?\br="([A-Z]+\d+)"[^>]*?)(?:\/\s*>|>[\s\S]*?<\/c\s*>)/g;
  const written = new Set();
  const next = xml.replace(cellRe, (whole, attrs, ref) => {
    if (!updates.has(ref)) return whole;
    written.add(ref);
    const value = updates.get(ref);
    const style = /\bs="(\d+)"/.exec(attrs);
    const sattr = style ? ' s="' + style[1] + '"' : '';
    const isNum = typeof value === 'number' && isFinite(value);
    return isNum
      ? '<c r="' + ref + '"' + sattr + '><v>' + value + '</v></c>'
      : '<c r="' + ref + '"' + sattr + ' t="inlineStr"><is><t xml:space="preserve">' + esc(value) + '</t></is></c>';
  });
  const missing = [...updates.entries()].filter(([ref]) => !written.has(ref));
  if (!missing.length) return next;
  const byRow = new Map();
  for (const [ref, value] of missing) {
    const m = /^([A-Z]+)(\d+)$/.exec(ref); if (!m) continue;
    if (!byRow.has(m[2])) byRow.set(m[2], []);
    byRow.get(m[2]).push([ref, m[1], value]);
  }
  return next.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g, (whole, attrs, rowNo, body) => {
    const adds = byRow.get(rowNo);
    if (!adds) return whole;
    const cells = adds.map(([ref, col, value]) => {
      const isNum = typeof value === 'number' && isFinite(value);
      return isNum
        ? '<c r="' + ref + '"><v>' + value + '</v></c>'
        : '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + esc(value) + '</t></is></c>';
    }).join('');
    return '<row' + attrs + '>' + body + cells + '</row>';
  });
}

function replaceRoColumnA(xml, values) {
  const updates = new Map(Object.entries(values || {}).map(([ref, value]) => [String(ref), value == null ? '' : String(value)]));
  if (!updates.size) return xml;
  return xml.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g, (whole, attrs, rowNo, body) => {
    const ref = 'A' + rowNo;
    if (!updates.has(ref)) return whole;
    const pattern = new RegExp('<c\\b([^>]*\\br="' + ref + '"[^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/c>)');
    const match = pattern.exec(body);
    if (!match) return whole;
    const cellAttrs = match[1]
      .replace(/\\s+t="[^"]*"/g, '')
      .replace(/\\s+xmlns(?::[^=]+)?="[^"]*"/g, '')
      .replace(/\\s*\/$/, '')
      .trimEnd();
    const cell = '<c' + cellAttrs + ' t="inlineStr"><is><t xml:space="preserve">' + esc(updates.get(ref)) + '</t></is></c>';
    return '<row' + attrs + '>' + body.slice(0, match.index) + cell + body.slice(match.index + match[0].length) + '</row>';
  });
}

function updateFormulaCachedValue(xml, ref, value) {
  const pat = new RegExp('<c r="' + ref + '"([^>]*)>([\\s\\S]*?)</c>', 's');
  const ex = pat.exec(xml);
  if (!ex || !/<f\b/.test(ex[2])) return xml;
  const attrs = ex[1];
  const body = ex[2];
  const formula = /<f\b[^>]*>([\s\S]*?)<\/f>/.exec(body);
  if (!formula) return xml;
  const cached = '<v>' + esc(value == null ? '' : String(value)) + '</v>';
  const rest = body.replace(/<v>[\s\S]*?<\/v>/, cached);
  const nextAttrs = /\bt="/.test(attrs) ? attrs : attrs + ' t="str"';
  const cell = '<c r="' + ref + '"' + nextAttrs + '>' + rest + '</c>';
  return xml.slice(0, ex.index) + cell + xml.slice(ex.index + ex[0].length);
}

function clearDataRows(xml, startRow, endRow, preserveCols = []) {
  const keep = new Set(preserveCols);
  return xml.replace(/<row\b([^>]*\br="(\d+)"[^>]*)>([\s\S]*?)<\/row>/g, (whole, attrs, rowNo, body) => {
    const r = Number(rowNo);
    if (r < startRow || r > endRow) return whole;
    const nextBody = body.replace(/<c\b([^>]*\br="([A-Z]+)\d+"[^>]*)(?:\/>|>[\s\S]*?<\/c>)/g, (cell, cellAttrs, col) => {
      // Formula cells are structural links (e.g. BKU column A and BHP column B).
      // Keep them even when the template is being cleared for a school export.
      if (keep.has(col) || /<f\b/.test(cell)) return cell;
      const style = /\bs="(\d+)"/.exec(cellAttrs);
      const sattr = style ? ' s="' + style[1] + '"' : '';
      return '<c r="' + col + rowNo + '"' + sattr + '/>';
    });
    return '<row' + attrs + '>' + nextBody + '</row>';
  });
}

function ensureSheetRows(xml, templateRowNo, endRow) {
  const sd = /(<sheetData>)(.*?)(<\/sheetData>)/s.exec(xml);
  if (!sd || endRow < templateRowNo) return xml;
  const templateRe = new RegExp('<row r="' + templateRowNo + '"[^>]*>[\\s\\S]*?<\\/row>');
  const templateMatch = templateRe.exec(sd[2]);
  if (!templateMatch) return xml;
  let data = sd[2];
  let maxR = 0;
  for (const m of data.matchAll(/<row r="(\d+)"/g)) maxR = Math.max(maxR, Number(m[1]));
  if (maxR >= endRow) return xml;
  let added = '';
  for (let rowNo = maxR + 1; rowNo <= endRow; rowNo++) {
    const cloned = templateMatch[0]
      .replace(new RegExp('r="' + templateRowNo + '"', 'g'), 'r="' + rowNo + '"')
      .replace(new RegExp('([A-Z]+)' + templateRowNo + '\\b', 'g'), '$1' + rowNo);
    added += cloned;
  }
  data += added;
  return xml.slice(0, sd.index) + sd[1] + data + sd[3] + xml.slice(sd.index + sd[0].length);
}

function appendRows(xml, valuesRows, startR) {
  const sd = /(<sheetData>)(.*?)(<\/sheetData>)/s.exec(xml);
  if (!sd) return xml;
  const data = sd[2];
  let maxR = 0;
  for (const m of data.matchAll(/<row r="(\d+)"/g)) maxR = Math.max(maxR, parseInt(m[1], 10));
  let r = startR || maxR + 1;
  let out = '';
  for (const values of valuesRows) {
    let cells = '';
    for (let i = 0; i < values.length; i++) {
      const col = numToCol(i + 1);
      const v = values[i];
      if (typeof v === 'number' && isFinite(v)) cells += '<c r="' + col + r + '"><v>' + v + '</v></c>';
      else cells += '<c r="' + col + r + '" t="inlineStr"><is><t xml:space="preserve">' + esc(v == null ? '' : v) + '</t></is></c>';
    }
    out += '<row r="' + r + '">' + cells + '</row>';
    r++;
  }
  const prefix = xml.slice(0, sd.index + sd[1].length);
  const suffix = xml.slice(sd.index + sd[1].length + sd[2].length);
  return prefix + data + out + suffix;
}

function setFullCalc(wbXml) {
  const attrs = (/<calcPr\b([^>]*)\/>/.exec(wbXml) || [null, ''])[1]
    .replace(/\sfullCalcOnLoad="[^"]*"/g, '')
    .replace(/\sforceFullCalc="[^"]*"/g, '')
    .replace(/\scalcMode="[^"]*"/g, '');
  const calc = '<calcPr' + attrs + ' calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>';
  const m = /<calcPr\b[^>]*\/>/.exec(wbXml);
  if (m) return wbXml.slice(0, m.index) + calc + wbXml.slice(m.index + m[0].length);
  const w = /<\/workbook>/.exec(wbXml);
  if (w) return wbXml.slice(0, w.index) + calc + wbXml.slice(w.index);
  return wbXml;
}

async function removeCalcChain(zip) {
  zip.remove('xl/calcChain.xml');
  const relPath = 'xl/_rels/workbook.xml.rels';
  const relFile = zip.file(relPath);
  if (relFile) {
    const xml = await relFile.async('string');
    zip.file(relPath, xml.replace(/<Relationship\b[^>]*Type="[^"]*\/calcChain"[^>]*\/>/g, ''));
  }
  const contentPath = '[Content_Types].xml';
  const contentFile = zip.file(contentPath);
  if (contentFile) {
    const xml = await contentFile.async('string');
    zip.file(contentPath, xml.replace(/<Override\b[^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/g, ''));
  }
}

async function applyEdits(sheet, cells, appendRowsData, outPath, baseFile) {
  const zip = await openZip(baseFile);
  const path = await sheetPath(zip, sheet);
  let xml = await zip.file(path).async('string');
  for (const [ref, value] of Object.entries(cells || {})) xml = replaceOrInsertCell(xml, ref, value);
  if (appendRowsData && appendRowsData.length) xml = appendRows(xml, appendRowsData);
  zip.file(path, xml);
  const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  fs.writeFileSync(outPath || baseFile, out);
  return { ok: true };
}

/* ---------- cari header ---------- */

async function findHeaderRow(zip, path, tokens) {
  const strings = await getStrings(zip);
  const xml = await zip.file(path).async('string');
  const sd = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
  if (!sd) return null;
  const data = sd[1];
  for (const rowm of data.matchAll(/<row r="(\d+)"([^>]*)>/g)) {
    if (rowm[2].trimEnd().endsWith('/')) continue;
    const rno = parseInt(rowm[1], 10);
    const closeIdx = data.indexOf('</row>', rowm.index + rowm[0].length);
    if (closeIdx === -1) continue;
    const body = data.slice(rowm.index + rowm[0].length, closeIdx);
    let txt = '';
    for (const cm of body.matchAll(/<c\b[^>]*\/>|<c\b[^>]*>.*?<\/c>/gs)) {
      const pc = parseCell(cm[0], strings);
      if (pc.v !== null && pc.v !== undefined) txt += ' ' + pc.v;
    }
    const up = txt.toUpperCase();
    if (tokens.every(t => up.includes(t))) return rno;
  }
  return null;
}

function writeFixedHeaderMetadata(xml, meta, preserveFormulaLinks = false) {
  const fields = [
    ['C5', meta.npsn],
    ['C6', meta.namaSekolah],
    ['C7', meta.kecamatan],
    ['C8', meta.kabupaten],
    ['C9', meta.provinsi]
  ];
  for (const [ref, value] of fields) {
    const nextValue = value == null ? '' : String(value);
    if (preserveFormulaLinks) xml = updateFormulaCachedValue(xml, ref, nextValue);
    else xml = replaceOrInsertCell(xml, ref, nextValue);
  }
  return xml;
}

/* ---------- full export ---------- */

async function fullExport(payload, outPath, baseFile, pajakOverrides = {}, dependentOverrides = {}) {
  const zip = await openZip(baseFile);
  const meta = payload.meta || {};
  const bku = payload.bku || [];
  const bhp = payload.bhp || [];
  const roOverrides = dependentOverrides.RO || {};
  const pajakBySchool = Array.isArray(dependentOverrides.pajakBySchool) ? dependentOverrides.pajakBySchool : [];
  const roBySchool = Array.isArray(dependentOverrides.roBySchool) ? dependentOverrides.roBySchool : [];
  const recapOverrides = dependentOverrides['Rekap_Semester I'] || {};
  const recapBySchool = Array.isArray(dependentOverrides.recapBySchool) ? dependentOverrides.recapBySchool : [];
  const adminExport = Boolean(payload.metadata && payload.metadata.admin_export);
  const adminAggregateExport = Boolean(adminExport && ['KECAMATAN', 'KABUPATEN'].includes(String(payload.metadata.admin_mode || '').toUpperCase()));

  // --- BKU ---
  const bkuPath = await sheetPath(zip, 'BKU');
  let xml = await zip.file(bkuPath).async('string');
  const strings = await getStrings(zip);
  const hdr = await findHeaderRow(zip, bkuPath, ['KODE REKENING', 'PENERIMAAN', 'SALDO']);
  // Metadata memakai cell tetap agar nilai lama dari template/current tidak
  // mendorong NPSN baru ke kolom sebelahnya.
  xml = writeFixedHeaderMetadata(xml, meta);

  // nama sekolah: cari sel ber-pola nama SD di blok meta
  if (meta.namaSekolah) {
    const sd = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
    if (sd) {
      for (const rowm of sd[1].matchAll(/<row r="(\d+)"([^>]*)>/g)) {
        const rno = parseInt(rowm[1], 10);
        if (hdr && rno >= hdr) break;
        const closeIdx = sd[1].indexOf('</row>', rowm.index + rowm[0].length);
        if (closeIdx === -1) continue;
        const body = sd[1].slice(rowm.index + rowm[0].length, closeIdx);
        for (const cm of body.matchAll(/<c\b([^>]*)>(.*?)<\/c>|<c\b([^>]*)\/>/gs)) {
          const attrs = cm[1] || cm[3];
          const rr = /r="([A-Z]+)(\d+)"/.exec(attrs || '');
          if (!rr) continue;
          const pc = parseCell('<c ' + attrs + '>' + (cm[2] || '') + '</c>', strings);
          if (pc.v && /^(SD|MI|SMP|SMA|SMK|TK|PAUD|SLB)\b/i.test(String(pc.v).trim())) {
            xml = replaceOrInsertCell(xml, rr[1] + rr[2], meta.namaSekolah);
            break;
          }
        }
        break;
      }
    }
  }

  // periode
  if (payload.periode) {
    const sd = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
    if (sd) {
      for (const rowm of sd[1].matchAll(/<row r="(\d+)"([^>]*)>/g)) {
        const rno = parseInt(rowm[1], 10);
        if (hdr && rno >= hdr) break;
        const closeIdx = sd[1].indexOf('</row>', rowm.index + rowm[0].length);
        if (closeIdx === -1) continue;
        const body = sd[1].slice(rowm.index + rowm[0].length, closeIdx);
        let txt = '';
        const cellsList = [];
        for (const cm of body.matchAll(/<c\b([^>]*)>(.*?)<\/c>|<c\b([^>]*)\/>/gs)) {
          const attrs = cm[1] || cm[3];
          const pc = parseCell('<c ' + attrs + '>' + (cm[2] || '') + '</c>', strings);
          cellsList.push({ attrs, body: cm[2] || '', pc });
          txt += ' ' + (pc.v || '');
        }
        if (/Periode/i.test(txt)) {
          for (const c of cellsList) {
            if (c.pc.v && !/^Periode$/i.test(String(c.pc.v).trim())) {
              const rr = /r="([A-Z]+)(\d+)"/.exec(c.attrs || '');
              if (rr) xml = replaceOrInsertCell(xml, rr[1] + rr[2], 'Periode ' + exportPeriodLabel(payload));
              break;
            }
          }
          break;
        }
      }
    }
  }

  // NPSN dan metadata header sudah ditulis ke cell tetap di atas.

  // data BKU
  if (hdr) {
    const start = hdr + 1;
    /* Kolom A pada tabel BKU berjudul "NPSN". Isinya:
     *   - workbook agregat admin  : NPSN sekolah asal tiap baris (satu sheet
     *     memuat transaksi banyak sekolah),
     *   - unduhan card 1 (Excel BKU, PAJAK & BHP) : NPSN sekolah sendiri —
     *     diminta pemilik 2026-12-06 karena kolom itu sebelumnya kosong
     *     (hanya judul kolomnya yang terisi).
     * Diaktifkan lewat dependentOverrides.npsnPerBaris supaya hasil unduhan
     * Template Lengkap (card 3) TIDAK berubah: di sana kolom A tetap seperti
     * template aslinya. */
    const isiNpsnPerBaris = adminExport || Boolean(dependentOverrides.npsnPerBaris);
    if (!adminExport) xml = clearDataRows(xml, start, 50000, isiNpsnPerBaris ? [] : ['A']);
    if (adminExport) xml = ensureSheetRows(xml, start, start + Math.max(0, bku.length - 1));
    const numF = (v) => {
      if (v === null || v === undefined || v === '') return '';
      const s = String(v).trim();
      if (/^[\d.,]+$/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
      return s;
    };
    const adminAggregateExport = Boolean(payload.metadata && payload.metadata.admin_export && ['KECAMATAN', 'KABUPATEN'].includes(String(payload.metadata.admin_mode || '').toUpperCase()));
    const bkuBatch = {};
    for (let i = 0; i < bku.length; i++) {
      const r = start + i;
      const row = bku[i];
      // Kolom A = NPSN. Lihat catatan di atas: hanya untuk workbook admin dan
      // unduhan card 1 (npsnPerBaris); template sekolah lain dibiarkan apa adanya.
      if (isiNpsnPerBaris) bkuBatch['A' + r] = String(row.npsn || meta.npsn || '');
      bkuBatch['B' + r] = row.tanggal || '';
      bkuBatch['C' + r] = row.kodeKegiatan || '';
      bkuBatch['D' + r] = row.kodeRekening || '';
      bkuBatch['E' + r] = row.nomorBukti || '';
      bkuBatch['F' + r] = row.uraian || '';
      bkuBatch['G' + r] = numF(row.penerimaan);
      bkuBatch['H' + r] = numF(row.pengeluaran);
      bkuBatch['I' + r] = numF(row.saldo);
    }
    xml = replaceCellsBatch(xml, bkuBatch);
  }
  zip.file(bkuPath, xml);

  // --- BHP ---
  try {
    const bhpPath = await sheetPath(zip, 'BHP');
    let bxml = await zip.file(bhpPath).async('string');
    // BHP C5:C9 adalah formula link ke BKU; hanya cache nilainya yang diupdate.
    bxml = writeFixedHeaderMetadata(bxml, meta, true);
    bxml = writePeriodHeader(bxml, payload);
    const bhdr = await findHeaderRow(zip, bhpPath, ['ID BARANG', 'REALISASI']);
    if (bhdr) {
      const start = bhdr + 1;
      if (!adminExport) bxml = clearDataRows(bxml, start, 50000, ['B']);
      if (adminExport) bxml = ensureSheetRows(bxml, start, start + Math.max(0, bhp.length - 1));
      const numF = (v) => {
        if (v === null || v === undefined || v === '') return '';
        const s = String(v).trim();
        if (/^[\d.,]+$/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
        return s;
      };
      const bhpBatch = {};
      for (let i = 0; i < bhp.length; i++) {
        const r = start + i;
        const row = bhp[i];
        bhpBatch['A' + r] = String(row.npsn || meta.npsn || '');
        // Kolom B adalah shared formula LEFT(G,11). Jangan menimpanya dengan kdjns.
        bhpBatch['C' + r] = row.tanggal || '';
        bhpBatch['D' + r] = row.kodeKegiatan || '';
        bhpBatch['E' + r] = row.kodeRekening || '';
        bhpBatch['F' + r] = row.nomorBukti || '';
        bhpBatch['G' + r] = row.idBarang || '';
        bhpBatch['H' + r] = row.uraian || '';
        bhpBatch['I' + r] = row.jumlah || '';
        bhpBatch['J' + r] = numF(row.hargaSatuan);
        bhpBatch['K' + r] = numF(row.realisasi);
      }
      bxml = replaceCellsBatch(bxml, bhpBatch);
    }
    zip.file(bhpPath, bxml);
  } catch (e) { /* BHP tidak ada */ }

  // --- PAJAK ---
  // Nilai PAJAK berasal dari engine yang sama dengan viewer aplikasi.
  if ((pajakOverrides && typeof pajakOverrides === 'object' && Object.keys(pajakOverrides).length) || pajakBySchool.length) {
    try {
      const pajakPath = await sheetPath(zip, 'PAJAK');
      let pxml = await zip.file(pajakPath).async('string');
      const rows = {};
      const sources = pajakBySchool.length ? pajakBySchool : [{ overrides: pajakOverrides, rowOffset: 0 }];
      if (!adminExport) pxml = clearDataRows(pxml, 4, 50000, ['X', 'Y', 'Z', 'AA', 'AB']);
      for (const source of sources) for (const [key, value] of Object.entries(source.overrides || {})) {
        const m = /^(\d+):([A-Z]+)$/.exec(key);
        if (!m) continue;
        const row = Number(m[1]) + Number(source.rowOffset || 0);
        if (!rows[row]) rows[row] = [];
        rows[row].push([m[2], value]);
      }
      // Mapping PAJAK mengikuti fungsi yang sudah terbukti: setiap nilai
      // hasil engine ditulis langsung ke cell target. A-W adalah data mapping;
      // X-AB hanya menerima cache hasil engine, formula template tetap utuh.
      const pajakBatch = {};
      for (const [row, cells] of Object.entries(rows)) {
        for (const [col, value] of cells) {
          // X-AB adalah formula bawaan template PAJAK. Jangan menimpa
          // formula/shared-formula dengan cache hasil engine.
          if (/^(X|Y|Z|AA|AB)$/.test(col)) continue;
          pajakBatch[col + row] = value;
        }
      }
      pxml = replaceCellsBatch(pxml, pajakBatch);
      zip.file(pajakPath, pxml);
    } catch (e) { /* PAJAK tidak ada */ }
  }

  // --- REKAP SEMESTER ---
  // current.xlsx memakai nama sheet `Rekap_Semester I`, sedangkan engine
  // menghitung baris dengan struktur legacy `Rekap_Semester I`. Salin hanya
  // kolom mapping yang diminta: I, J, K, O, P.
  if ((adminExport && recapBySchool.length) || (!adminExport && recapOverrides && Object.keys(recapOverrides).length)) {
    try {
      const recapPath = await sheetPath(zip, 'Rekap_Semester I');
      let recapXml = await zip.file(recapPath).async('string');
      const recapRows = await viewSheet('Rekap_Semester I', 2000, null, baseFile);
      const sources = adminExport ? recapBySchool : [{ npsn: String(meta.npsn || '').trim(), overrides: recapOverrides }];
      for (const sourceEntry of sources) {
        const sourceRows = {};
        for (const [key, value] of Object.entries(sourceEntry.overrides || {})) {
          const m = /^(\d+):([A-Z]+)$/.exec(key);
          if (!m || !/^(I|J|K|O|P)$/.test(m[2])) continue;
          if (!sourceRows[m[1]]) sourceRows[m[1]] = {};
          sourceRows[m[1]][m[2]] = value;
        }
        const recapNpsn = String(sourceEntry.npsn || meta.npsn || '').trim();
        const target = recapRows.rows.find(row => String((row.cells || []).find(cell => cell.c === 'B')?.v || '').trim() === recapNpsn);
        const source = Object.values(sourceRows)[0] || {};
        if (target) for (const col of ['I', 'J', 'K', 'O', 'P']) if (source[col] !== undefined) recapXml = replaceOrInsertCell(recapXml, col + target.r, source[col]);
      }
      zip.file(recapPath, recapXml);
    } catch (e) { /* Rekap semester tidak ada */ }
  }

  // --- RO ---
  // Untuk export admin, salin/isi blok template RO dengan NPSN dan nilai
  // override tiap sekolah. Jalur sekolah lama tetap memakai roOverrides.
  if ((adminExport && Array.isArray(payload.adminSchools) && payload.adminSchools.length) || (!adminExport && roOverrides && Object.keys(roOverrides).length)) {
    try {
      const roPath = await sheetPath(zip, 'RO');
      let rxml = await zip.file(roPath).async('string');
      const roRowsMatch = /<sheetData>([\s\S]*?)<\/sheetData>/.exec(rxml);
      const entries = Array.isArray(payload.adminSchools) ? payload.adminSchools : [];
      const schoolCount = Math.max(1, entries.length);
      const dataStart = 3;
      // Template admin sudah menyediakan blok RO untuk seluruh kapasitas scope.
      // Ukuran blok dihitung dari kapasitas template, bukan jumlah sekolah
      // yang kebetulan sudah sinkron. Jadi bila baru 2 sekolah sinkron,
      // hanya 2 blok pertama yang diisi dan blok lainnya tetap kosong.
      // Satu blok RO sekolah selalu berisi 283 baris data, mulai dari A3.
      // Jangan menghitung dari seluruh XML karena template admin memiliki
      // padding/baris bantu yang jumlahnya berbeda dengan blok data RO.
      const templateCount = 283;
      const roBatch = {};
      // Admin RO hanya memetakan NPSN ke kolom A. Semua kolom lain,
      // termasuk formula/struktur dari template admin, dipertahankan apa adanya.
      for (let i = 0; i < schoolCount; i++) {
        const npsn = String(entries[i] && entries[i].npsn || '').trim();
        if (!npsn) continue;
        for (let j = 0; j < templateCount; j++) {
          const rowNo = dataStart + i * templateCount + j;
          roBatch['A' + rowNo] = npsn;
        }
      }
      rxml = replaceCellsBatch(rxml, roBatch);
      zip.file(roPath, rxml);
    } catch (e) { /* RO tidak ada */ }
  }

  // Minta Excel menghitung ulang formula setelah membuka hasil export.
  const wbPath = 'xl/workbook.xml';
  const wbXml = setFullCalc(await zip.file(wbPath).async('string'));
  zip.file(wbPath, wbXml);

  // Calc chain lama tidak lagi valid setelah cell XML diubah.
  // Hapus chain beserta relasi/content-type dari hasil export saja.
  await removeCalcChain(zip);

  const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  fs.writeFileSync(outPath, out);
  return { ok: true, bytes: out.length };
}

/* ---------- export RKAS standalone ---------- */

function rkasNum(v) {
  if (v === null || v === undefined || v === '') return '';
  const s = String(v).trim();
  if (/^[\d.,]+$/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
  return s;
}

async function addArkasStyles(zip) {
  const file = zip.file('xl/styles.xml');
  if (!file) return {};
  let xml = await file.async('string');
  const fills = ['FFF4CCCC', 'FFD9EAD3', 'FFFFF2CC'];
  const fillIds = [];
  const fillsMatch = /<fills\b[^>]*count="(\d+)"[^>]*>([\s\S]*?)<\/fills>/.exec(xml);
  if (!fillsMatch) return {};
  let fillBody = fillsMatch[2];
  for (const color of fills) {
    const existing = fillBody.indexOf('rgb="' + color + '"');
    if (existing >= 0) fillIds.push((fillBody.slice(0, existing).match(/<fill>/g) || []).length - 1);
    else {
      fillIds.push(parseInt(fillsMatch[1], 10) + fillIds.length);
      fillBody += '<fill><patternFill patternType="solid"><fgColor rgb="' + color + '"/><bgColor indexed="64"/></patternFill></fill>';
    }
  }
  const newFillCount = (fillBody.match(/<fill>/g) || []).length;
  xml = xml.replace(fillsMatch[0], '<fills count="' + newFillCount + '">' + fillBody + '</fills>');
  const xfsMatch = /<cellXfs\b[^>]*count="(\d+)"[^>]*>([\s\S]*?)<\/cellXfs>/.exec(xml);
  if (!xfsMatch) return {};
  // Template RKAS memakai seluruh style 4â€“16 pada area data; semua harus
  // punya varian berwarna agar baris grup tidak kehilangan fill.
  const baseStyles = Array.from({ length: 13 }, (_, i) => i + 4);
  const styleMap = { group1: {}, group2: {}, group3: {} };
  let body = xfsMatch[2];
  let count = parseInt(xfsMatch[1], 10);
  for (const [type, fillId] of [['group1', fillIds[0]], ['group2', fillIds[1]], ['group3', fillIds[2]]]) {
    for (const base of baseStyles) {
      const xfRe = new RegExp('<xf\\b[^>]*?fontId="[^"]*"[^>]*?(?:/>|>[\\s\\S]*?<\\/xf>)', 'g');
      const matches = [...body.matchAll(xfRe)];
      const original = matches[base]?.[0];
      if (!original) continue;
      const cloned = original.replace(/fillId="\d+"/, 'fillId="' + fillId + '"').replace(/applyFill="\d+"/, 'applyFill="1"');
      body += cloned;
      styleMap[type][base] = count++;
    }
  }
  xml = xml.replace(xfsMatch[0], '<cellXfs count="' + count + '">' + body + '</cellXfs>');
  zip.file('xl/styles.xml', xml);
  return styleMap;
}

function rowFillStyle(xml, row, styleMap) {
  const map = styleMap[row.rowType];
  if (!map) return xml;
  const refs = ['A','B','C','D','E','F','G','H','I','J','K','L'];
  for (const col of refs) {
    const ref = col + row.__excelRow;
    const re = new RegExp('<c r="' + ref + '"([^>]*)');
    const m = re.exec(xml);
    if (!m) continue;
    const base = /s="(\d+)"/.exec(m[1]);
    const s = base && map[base[1]] !== undefined ? map[base[1]] : null;
    if (s === null) continue;
    const attrs = m[1].replace(/\s+s="\d+"/, '') + ' s="' + s + '"';
    xml = xml.slice(0, m.index) + '<c r="' + ref + '"' + attrs + xml.slice(m.index + m[0].length);
  }
  return xml;
}

async function exportArkas(payload, outPath, baseFile) {
  const zip = await openZip(baseFile);
  const sheets = await sheetMap(zip);
  if (!sheets.length) throw new Error('sheet RKAS tidak ditemukan');
  const sheet = sheets[0];
  const styleMap = await addArkasStyles(zip);
  let xml = await zip.file(sheet.path).async('string');
  const meta = payload.meta || {};
  const rows = payload.arkas || [];
  const put = (ref, val) => { xml = replaceOrInsertCell(xml, ref, val); };
  if (meta.npsn) put('C4', meta.npsn);
  if (meta.namaSekolah) put('C5', meta.namaSekolah);
  if (meta.alamat) put('C6', meta.alamat);
  if (meta.kabupaten) put('C7', meta.kabupaten);
  if (meta.provinsi) put('C8', meta.provinsi);
  if (meta.triwulan) put('C9', meta.triwulan);
  const fields = ['noUrut','kodeRekening','kodeProgram','uraian','volume','satuan','tarifHarga','jumlah','triwulan1','triwulan2','triwulan3','triwulan4'];
  const cols = ['A','B','C','D','E','F','G','H','I','J','K','L'];
  const dataStartRow = 18;
  const sheetDataMatch = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
  const templateRows = sheetDataMatch ? [...sheetDataMatch[1].matchAll(/<row\s+r="(\d+)"/g)].map(m => Number(m[1])) : [];
  const templateLastRow = templateRows.length ? Math.max(...templateRows) : dataStartRow - 1;
  const templateCapacity = Math.max(0, templateLastRow - dataStartRow + 1);
  if (rows.length > templateCapacity) {
    throw new Error('Data RKAS melebihi kapasitas template (' + templateCapacity + ' baris).');
  }
  rows.forEach((row, i) => {
    const r = dataStartRow + i; row.__excelRow = r;
    cols.forEach((col, j) => put(col + r, ['tarifHarga','jumlah','triwulan1','triwulan2','triwulan3','triwulan4'].includes(fields[j]) ? rkasNum(row[fields[j]]) : (row[fields[j]] || '')));
    xml = rowFillStyle(xml, row, styleMap);
  });
  zip.file(sheet.path, xml);
  const out = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  fs.writeFileSync(outPath, out);
  return { ok: true, bytes: out.length, rows: rows.length };
}

/* ---------- sheets list ---------- */

async function sheets(file) {
  const zip = await openZip(file);
  const map = await sheetMap(zip);
  const out = [];
  for (const s of map) {
    const xml = await zip.file(s.path).async('string');
    const sd = /<sheetData>(.*?)<\/sheetData>/s.exec(xml);
    const n = sd ? (sd[1].match(/<row /g) || []).length : 0;
    out.push({ name: s.name, rows: n });
  }
  return out;
}

module.exports = { viewSheet, applyEdits, fullExport, exportArkas, sheets };
