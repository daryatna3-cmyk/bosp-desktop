'use strict';

const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

const ADMIN_TEMPLATE_PATH = path.join(__dirname, '..', '1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx');

function text(value) { return value == null ? '' : String(value); }
function num(value) {
  if (value == null || value === '') return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const n = Number(String(value).trim().replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}
function esc(value) {
  return text(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function colToNum(col) {
  let n = 0;
  for (const ch of col) n = n * 26 + ch.charCodeAt(0) - 64;
  return n;
}
function rowNumber(rowXml) {
  const match = /<row\b[^>]*\br="(\d+)"/.exec(rowXml);
  return match ? Number(match[1]) : 0;
}
function cellMap(rowXml) {
  const out = new Map();
  for (const match of rowXml.matchAll(/<c\b([^>]*)(?:\/>|>[\s\S]*?<\/c>)/g)) {
    const ref = /\br="([A-Z]+)\d+"/.exec(match[1]);
    if (ref) out.set(ref[1], match[0]);
  }
  return out;
}
function cellValue(cellXml) {
  if (!cellXml) return '';
  const inline = /<t[^>]*>([\s\S]*?)<\/t>/.exec(cellXml);
  if (inline) return inline[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const value = /<v[^>]*>([\s\S]*?)<\/v>/.exec(cellXml);
  return value ? value[1] : '';
}
function rowCells(rowXml) {
  const map = {};
  for (const [col, xml] of cellMap(rowXml)) map[col] = cellValue(xml);
  return map;
}
function makeCell(col, row, value, templateCell) {
  const sourceAttrs = templateCell ? (/^<c\b([^>]*)/.exec(templateCell) || ['', ''])[1] : '';
  const style = /\bs="\d+"/.exec(sourceAttrs);
  const attrs = ' r="' + col + row + '"' + (style ? ' ' + style[0] : '');
  if (typeof value === 'number' && Number.isFinite(value)) return '<c' + attrs + '><v>' + value + '</v></c>';
  return '<c' + attrs + ' t="inlineStr"><is><t xml:space="preserve">' + esc(value) + '</t></is></c>';
}
function makeRow(row, values, templateRow) {
  const open = /^<row\b([^>]*)>/.exec(templateRow);
  const attrs = open ? open[1].replace(/\br="\d+"/, 'r="' + row + '"') : ' r="' + row + '"';
  const templates = cellMap(templateRow);
  const cells = Object.keys(values).sort((a, b) => colToNum(a) - colToNum(b)).map(col => makeCell(col, row, values[col], templates.get(col))).join('');
  return '<row' + attrs + '>' + cells + '</row>';
}
function rowsInXml(xml) {
  const match = /<sheetData>([\s\S]*?)<\/sheetData>/.exec(xml);
  if (!match) return { prefix: '', body: '', suffix: '', rows: [] };
  const rows = [...match[1].matchAll(/<row\b[\s\S]*?(?:<\/row>|\/>)/g)].map(m => m[0]);
  return { prefix: xml.slice(0, match.index + '<sheetData>'.length), body: match[1], suffix: xml.slice(match.index + '<sheetData>'.length + match[1].length), rows };
}
function replaceRows(xml, startRow, valuesRows, templateRowNo) {
  const parsed = rowsInXml(xml);
  const template = parsed.rows.find(row => rowNumber(row) === templateRowNo) || parsed.rows.find(row => rowNumber(row) >= startRow);
  if (!template) return xml;
  const kept = parsed.rows.filter(row => rowNumber(row) < startRow);
  const generated = valuesRows.map((values, index) => makeRow(startRow + index, values, template));
  return parsed.prefix + kept.join('') + generated.join('') + parsed.suffix;
}
function replaceCell(xml, ref, value) {
  const re = new RegExp('<c\\b([^>]*\\br="' + ref + '"[^>]*)(?:\\/>|>[\\s\\S]*?<\\/c>)');
  const match = re.exec(xml);
  if (!match) return xml;
  const attrs = match[1].replace(/\s+t="[^"]*"/g, '');
  const cell = typeof value === 'number' && Number.isFinite(value)
    ? '<c' + attrs + '><v>' + value + '</v></c>'
    : '<c' + attrs + ' t="inlineStr"><is><t xml:space="preserve">' + esc(value) + '</t></is></c>';
  return xml.slice(0, match.index) + cell + xml.slice(match.index + match[0].length);
}
async function sheetMap(zip) {
  const workbook = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const relation = {};
  for (const match of rels.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]+)"/g)) relation[match[1]] = match[2];
  const out = {};
  for (const match of workbook.matchAll(/<sheet\b[^>]*name="([^"]+)"[^>]*r:id="(rId\d+)"/g)) {
    const target = relation[match[2]] || '';
    if (target.startsWith('worksheets/')) out[match[1]] = 'xl/' + target;
  }
  return out;
}
async function getSheet(zip, map, name) {
  const pathName = map[name];
  if (!pathName || !zip.file(pathName)) return null;
  return { path: pathName, xml: await zip.file(pathName).async('string') };
}
function normalizeKec(value) { return text(value).replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim(); }
function schoolSummary(school, bku) {
  const rows = Array.isArray(bku) ? bku : [];
  const opening = rows.find(row => /saldo\s+(?:awal|bank|tunai|kas)/i.test(text(row.uraian)));
  const saldoAwal = opening ? num(opening.saldo) : 0;
  const salur = rows.filter(row => /terima\s+dana/i.test(text(row.uraian))).reduce((sum, row) => sum + num(row.penerimaan), 0);
  const belanja = rows.reduce((sum, row) => sum + num(row.pengeluaran), 0);
  const type = { bbj: 0, bmm: 0, bma: 0 };
  for (const row of rows) {
    const code = text(row.kodeRekening).trim();
    if (/^5\.1\./.test(code)) type.bbj += num(row.pengeluaran);
    else if (/^5\.2\.05\./.test(code)) type.bma += num(row.pengeluaran);
    else if (/^5\.2\./.test(code)) type.bmm += num(row.pengeluaran);
  }
  const totalBelanja = type.bbj + type.bmm + type.bma || belanja;
  return { npsn: text(school.npsn), nama: text(school.nama), status: 'Negeri', alamat: text(school.alamat), kecamatan: normalizeKec(school.kecamatan), saldoAwal, salur, belanja, bbj: type.bbj, bmm: type.bmm, bma: type.bma, totalBelanja, sisa: saldoAwal + salur - belanja, tunai: 0, bank: 0 };
}
function summariesFor(payload) {
  const schoolMap = new Map((payload.schools || []).map(school => [text(school.npsn), school]));
  const rows = new Map();
  for (const row of payload.bku || []) { const key = text(row.npsn); if (!rows.has(key)) rows.set(key, []); rows.get(key).push(row); }
  return [...schoolMap.values()].map((school, index) => ({ ...schoolSummary(school, rows.get(text(school.npsn)) || []), no: index + 1 }));
}
function bkuRows(payload) { return (payload.bku || []).map(row => ({ A: text(row.npsn), B: text(row.tanggal), C: text(row.kodeKegiatan), D: text(row.kodeRekening), E: text(row.nomorBukti), F: text(row.uraian), G: num(row.penerimaan), H: num(row.pengeluaran), I: num(row.saldo) })); }
function bhpRows(payload) { return (payload.bhp || []).map(row => ({ A: text(row.npsn), B: text(row.kdjns), C: text(row.tanggal), D: text(row.kodeKegiatan), E: text(row.kodeRekening), F: text(row.nomorBukti), G: text(row.idBarang), H: text(row.uraian), I: num(row.jumlah), J: num(row.hargaSatuan), K: num(row.realisasi) })); }
function pajakRows(payload) { return (payload.bku || []).filter(row => /^Terima\b/i.test(text(row.uraian)) && !/^Terima\s+Dana\b/i.test(text(row.uraian))).map(row => ({ A: text(row.npsn), C: text(row.tanggal), D: text(row.kodeKegiatan), E: text(row.kodeRekening), F: text(row.nomorBukti), G: text(row.uraian), H: num(row.pengeluaran), I: /\bPPh\b/i.test(text(row.uraian)) ? 0 : num(row.penerimaan), J: /\bPPh\b/i.test(text(row.uraian)) ? num(row.penerimaan) : 0, X: 0, Y: 0, Z: 0, AA: 0, AB: 0 })); }
function rekapRows(summaries) { return summaries.map(s => ({ A: s.no, B: s.npsn, C: s.nama, D: s.status, E: s.alamat, F: s.kecamatan, G: s.saldoAwal, H: s.salur, I: s.bbj, J: s.bmm, K: s.bma, L: s.totalBelanja, M: s.sisa, O: s.tunai, P: s.bank, Q: s.tunai + s.bank, R: s.sisa - s.tunai - s.bank })); }
function rekapBelanjaRows(summaries) { return summaries.map(s => ({ A: s.no, B: s.npsn, C: s.kecamatan, D: s.nama, E: s.salur, F: s.saldoAwal, G: s.bbj, H: s.bmm, I: s.bma, J: s.saldoAwal + s.salur - s.totalBelanja, M: s.salur, N: s.saldoAwal, O: s.bbj, P: s.bmm, Q: s.bma, R: s.sisa - (s.saldoAwal + s.salur - s.totalBelanja) })); }
function daftarRows(payload) { return (payload.schools || []).map((s, i) => ({ A: i + 1, B: text(s.npsn), C: text(s.nama), D: 'Negeri', E: text(s.alamat), F: normalizeKec(s.kecamatan) })); }
function roRows(payload) {
  const out = [];
  for (const row of payload.bku || []) {
    const code = text(row.kodeRekening).trim();
    if (!/^\d/.test(code)) continue;
    out.push({ A: text(row.npsn), B: code.slice(0, 5), C: code, D: text(row.uraian), E: /^5\.1\./.test(code) ? 'BBJ' : /^5\.2\./.test(code) ? 'BMM' : '', F: num(row.pengeluaran || row.penerimaan) });
  }
  return out;
}
function updateSheet(zip, sheet, rows, start, template, updates = {}) {
  if (!sheet) return;
  let xml = rows && rows.length ? replaceRows(sheet.xml, start, rows, template) : sheet.xml;
  for (const [ref, value] of Object.entries(updates)) xml = replaceCell(xml, ref, value);
  zip.file(sheet.path, xml);
}

async function exportAdminWorkbook(payload, outPath, baseFile = ADMIN_TEMPLATE_PATH) {
  const zip = await JSZip.loadAsync(fs.readFileSync(baseFile));
  const map = await sheetMap(zip);
  const summaries = summariesFor(payload);
  const first = summaries[0] || {};
  const bku = await getSheet(zip, map, 'BKU');
  const bhp = await getSheet(zip, map, 'BHP');
  const pajak = await getSheet(zip, map, 'Pajak');
  const rekap = await getSheet(zip, map, 'Rekap_Semester_I');
  const rekapBelanja = await getSheet(zip, map, 'Rekap Belanja');
  const ro = await getSheet(zip, map, 'RO');
  const daftar = await getSheet(zip, map, 'Daftar Sekolah');
  updateSheet(zip, bku, bkuRows(payload), 12, 12, { C5: first.npsn || '', C6: first.nama || payload.meta && payload.meta.namaSekolah || '', C7: first.kecamatan || payload.meta && payload.meta.kecamatan || '', C8: payload.meta && payload.meta.kabupaten || '', C9: 'Jawa Barat' });
  updateSheet(zip, bhp, bhpRows(payload), 16, 16, { C5: first.npsn || '', C7: first.kecamatan || payload.meta && payload.meta.kecamatan || '', C8: payload.meta && payload.meta.kabupaten || '', C9: 'Jawa Barat' });
  updateSheet(zip, pajak, pajakRows(payload), 4, 4);
  updateSheet(zip, rekap, rekapRows(summaries), 8, 8);
  updateSheet(zip, rekapBelanja, rekapBelanjaRows(summaries), 7, 7);
  updateSheet(zip, daftar, daftarRows(payload), 4, 4);
  updateSheet(zip, ro, roRows(payload), 3, 3);
  const docs = {
    'BA_Rekon': { E7: first.nama || '', E8: first.npsn || '', E9: first.kecamatan || '', I12: first.saldoAwal || 0, F14: first.salur || 0, I16: first.salur || 0, F18: first.bbj || 0, F19: first.bmm || 0, F20: first.bma || 0, I21: first.totalBelanja || 0, I22: first.sisa || 0 },
    'Lamp.BA_Rekon': { C5: first.nama || '', C6: first.npsn || '', C7: first.kecamatan || '' },
    'SPTJM': { E4: first.nama || '', E5: first.npsn || '', I10: first.saldoAwal || 0, F12: first.salur || 0, I14: first.salur || 0, F16: first.bbj || 0, F17: first.bmm || 0, F18: first.bma || 0, I19: first.totalBelanja || 0, I20: first.sisa || 0 }
  };
  for (const [name, updates] of Object.entries(docs)) updateSheet(zip, await getSheet(zip, map, name), [], 1, 1, updates);
  fs.writeFileSync(outPath, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  return { bytes: fs.statSync(outPath).size, schoolCount: (payload.schools || []).length, bkuRows: (payload.bku || []).length, bhpRows: (payload.bhp || []).length };
}

module.exports = { ADMIN_TEMPLATE_PATH, exportAdminWorkbook };
