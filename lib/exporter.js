/**
 * lib/exporter.js
 * - exportExcel: isi template Kertas Kerja BOSP.xlsx (sheet BKU & BHP) dengan data hasil mapping
 * - exportPdf: render PDF rapi berisi tabel BKU & BHP (pdfmake, font Roboto dari vfs)
 */
'use strict';

const path = require('path');
const ExcelJS = require('exceljs');
const PdfPrinter = require('pdfmake/src/printer');

const TEMPLATE_PATH = path.join(__dirname, '..', 'template', 'template-bku-bhp.xlsx');

/* ---------- helper ---------- */

function toNum(v) {
  if (v === undefined || v === null || v === '') return null;
  const s = String(v).trim();
  const m = s.match(/^[\d.]+(?:,\d+)?$/);
  if (!m) return null;
  return parseFloat(s.replace(/\./g, '').replace(',', '.'));
}

// Isi nama sekolah: ganti sel yang berisi nama sekolah lama (pola SD/MI/SMP/...),
// atau isi sel kosong pertama mulai kolom 3. Awalan ": " dipertahankan.
function fillSchoolName(ws, row, name) {
  for (let c = 3; c <= 12; c++) {
    const raw = ws.getCell(row, c).value;
    if (raw !== null && raw !== undefined && raw !== '') {
      const v = String(raw).trim();
      const m = v.match(/^(:\s*)?(SD|MI|SMP|SMA|SMK|TK|PAUD|SLB)\b/i);
      if (m) {
        ws.getCell(row, c).value = (m[1] || '') + name;
        return;
      }
    }
  }
  for (let c = 3; c <= 12; c++) {
    const v = ws.getCell(row, c).value;
    if (v === null || v === undefined || v === '') {
      ws.getCell(row, c).value = name;
      return;
    }
  }
}

function fillEmptyFrom(ws, row, fromCol, value) {
  for (let c = fromCol; c <= 12; c++) {
    const v = ws.getCell(row, c).value;
    if (v === null || v === undefined || v === '') {
      ws.getCell(row, c).value = value;
      return;
    }
  }
}

// Meta generik untuk layout template apapun (sel hijau di template user):
// - NPSN, Nama Sekolah, Desa/Kecamatan, Kabupaten/Kota, Provinsi → dari meta PDF
// - periode: sel mana pun yang berisi "Periode" diganti (rentang tanggal PDF)
function fillMeta(ws, { namaSekolah, npsn, kecamatan, kabupaten, provinsi, periode }) {
  for (let r = 1; r <= 60; r++) {
    let joined = '';
    for (let c = 1; c <= 14; c++) joined += ' ' + String(ws.getCell(r, c).value || '');
    const label = joined.trim();
    if (!label) continue;
    if (/nama\s*sekolah/i.test(label) && namaSekolah) fillSchoolName(ws, r, namaSekolah);
    if (/^npsn/i.test(label) && npsn) {
      let done = false;
      for (let c = 3; c <= 14; c++) {
        const v = String(ws.getCell(r, c).value || '').trim();
        const m = v.match(/^(:?\s*)(\d{6,10})$/);
        if (m) { ws.getCell(r, c).value = (m[1].trim() ? m[1] : '') + String(npsn); done = true; break; }
      }
      if (!done) fillEmptyFrom(ws, r, 3, String(npsn));
    }
    if (/desa\s*\/\s*kecamatan/i.test(label) && kecamatan) fillMetaText(ws, r, kecamatan);
    if (/kabupaten\s*\/\s*kota/i.test(label) && kabupaten) fillMetaText(ws, r, kabupaten);
    if (/^provinsi/i.test(label) && provinsi) fillMetaText(ws, r, provinsi);
  }
  if (periode) {
    for (let r = 1; r <= 60; r++) {
      for (let c = 1; c <= 14; c++) {
        const v = String(ws.getCell(r, c).value || '');
        if (/Periode/i.test(v)) { ws.getCell(r, c).value = 'Periode ' + periode; return; }
      }
    }
  }
}

// Ganti nilai pada baris label: sel berisi teks non-label (mulai kolom 3),
// atau isi sel kosong pertama; awalan ": " dipertahankan.
// Token label (SALDO/PENERIMAAN/dst.) tidak pernah ditimpa.
const LABEL_TOKENS = /^(SALDO|PENERIMAAN|PENGELUARAN|JUMLAH|TOTAL|PAGU|BHP|BKU|RO|REKAP)$/i;
function fillMetaText(ws, row, value) {
  const labelText = String(ws.getCell(row, 1).value || '') + ' ' + String(ws.getCell(row, 2).value || '');
  for (let c = 3; c <= 14; c++) {
    const raw = ws.getCell(row, c).value;
    if (raw === null || raw === undefined) continue;
    const v = String(raw).trim();
    if (v === '') continue;
    if (LABEL_TOKENS.test(v)) continue;
    if (/^\d{1,2}\.\d{1,2}\./.test(v)) continue; // kode rekening (biru) — jangan ditimpa
    if (labelText.includes(v)) continue;
    const m = String(raw).match(/^(:\s*)?/);
    ws.getCell(row, c).value = (m && m[1] ? m[1] : '') + value;
    return;
  }
  fillEmptyFrom(ws, row, 3, value);
}

// Salin style (termasuk border/numFmt) dari baris referensi ke baris data,
// agar baris yang ditambahkan tetap memiliki garis tabel seperti template.
function applyRowStyle(ws, refRow, targetRow, maxCol) {
  for (let c = 1; c <= maxCol; c++) {
    const ref = ws.getCell(refRow, c);
    if (ref.style && Object.keys(ref.style).length) {
      ws.getCell(targetRow, c).style = ref.style;
    }
  }
}

const MONTHS = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

// Periode dari rentang tanggal baris: "Januari s/d Juni 2026"
function computePeriode(rows) {
  const mm = [];
  for (const r of rows || []) {
    const m = (r.tanggal || '').match(/^\d{1,2}[-/.](\d{1,2})[-/.](\d{4})$/);
    if (m) mm.push({ month: +m[1], year: +m[2] });
  }
  if (!mm.length) return null;
  const min = mm.reduce((a, b) => (a.year < b.year || (a.year === b.year && a.month < b.month)) ? a : b);
  const max = mm.reduce((a, b) => (a.year > b.year || (a.year === b.year && a.month > b.month)) ? a : b);
  if (min.year === max.year && min.month === max.month) return MONTHS[min.month] + ' ' + min.year;
  return MONTHS[min.month] + ' s/d ' + MONTHS[max.month] + ' ' + max.year;
}

function findRowWith(ws, tokens) {
  const minCol = Math.min(1, ws.actualColumnCount);
  for (let r = 1; r <= 60; r++) {
    let joined = '';
    let hasVal = false;
    for (let c = 1; c <= 20; c++) {
      const v = ws.getCell(r, c).value;
      if (v !== null && v !== undefined && v !== '') {
        hasVal = true;
        joined += ' ' + String(v);
      }
    }
    if (hasVal && tokens.every(t => joined.toUpperCase().includes(t))) return r;
  }
  return null;
}

/* ---------- Ekspor Excel (isi template) ---------- */

async function exportExcel(payload) {
  const { meta = {}, bku = [], bhp = [] } = payload || {};
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(TEMPLATE_PATH);

  const sheetBKU = wb.getWorksheet('BKU');
  const sheetBHP = wb.getWorksheet('BHP');

  if (sheetBKU) {
    const hdr = findRowWith(sheetBKU, ['KODE REKENING', 'PENERIMAAN', 'SALDO']);
    if (hdr) {
      fillMeta(sheetBKU, {
        namaSekolah: meta.namaSekolah, npsn: meta.npsn, kecamatan: meta.kecamatan,
        kabupaten: meta.kabupaten, provinsi: meta.provinsi, periode: computePeriode(bku) || meta.periode
      });
      const start = hdr + 1;
      bku.forEach((row, i) => {
        const r = start + i;
        const npsn = row.npsn || meta.npsn ? String(row.npsn || meta.npsn) : '';
        sheetBKU.getCell(r, 1).value = npsn;
        sheetBKU.getCell(r, 2).value = row.tanggal || '';
        sheetBKU.getCell(r, 3).value = row.kodeKegiatan || '';
        sheetBKU.getCell(r, 4).value = row.kodeRekening || '';
        sheetBKU.getCell(r, 5).value = row.nomorBukti || '';
        sheetBKU.getCell(r, 6).value = row.uraian || '';
        sheetBKU.getCell(r, 7).value = toNum(row.penerimaan) ?? (row.penerimaan || '');
        sheetBKU.getCell(r, 8).value = toNum(row.pengeluaran) ?? (row.pengeluaran || '');
        sheetBKU.getCell(r, 9).value = toNum(row.saldo) ?? (row.saldo || '');
        applyRowStyle(sheetBKU, start, r, 9);
      });
    }
  }

  if (sheetBHP) {
    const hdr = findRowWith(sheetBHP, ['ID BARANG', 'REALISASI']);
    if (hdr) {
      fillMeta(sheetBHP, {
        namaSekolah: meta.namaSekolah, npsn: meta.npsn, kecamatan: meta.kecamatan,
        kabupaten: meta.kabupaten, provinsi: meta.provinsi, periode: computePeriode(bhp) || meta.periode
      });
      const start = hdr + 1;
      bhp.forEach((row, i) => {
        const r = start + i;
        sheetBHP.getCell(r, 1).value = row.npsn || meta.npsn ? String(row.npsn || meta.npsn) : '';
        sheetBHP.getCell(r, 2).value = row.kdjns || '';
        sheetBHP.getCell(r, 3).value = row.tanggal || '';
        sheetBHP.getCell(r, 4).value = row.kodeKegiatan || '';
        sheetBHP.getCell(r, 5).value = row.kodeRekening || '';
        sheetBHP.getCell(r, 6).value = row.nomorBukti || '';
        sheetBHP.getCell(r, 7).value = row.idBarang || '';
        sheetBHP.getCell(r, 8).value = row.uraian || '';
        sheetBHP.getCell(r, 9).value = row.jumlah || '';
        sheetBHP.getCell(r, 10).value = toNum(row.hargaSatuan) ?? (row.hargaSatuan || '');
        sheetBHP.getCell(r, 11).value = toNum(row.realisasi) ?? (row.realisasi || '');
        applyRowStyle(sheetBHP, start, r, 11);
      });
    }
  }

  return wb.xlsx.writeBuffer();
}

/* ---------- Ekspor PDF (pdfmake) ---------- */

function buildPdfPrinter() {
  const vfs = require('pdfmake/build/vfs_fonts.js');
  const b64 = k => Buffer.from(vfs[k], 'base64');
  const fonts = {
    Roboto: {
      normal: b64('Roboto-Regular.ttf'),
      bold: b64('Roboto-Medium.ttf'),
      italics: b64('Roboto-Italic.ttf'),
      bolditalics: b64('Roboto-MediumItalic.ttf')
    }
  };
  return new PdfPrinter(fonts);
}

function moneyCell(v) {
  return { text: v || '', alignment: 'right' };
}

function buildDoc(payload) {
  const { meta = {}, bku = [], bhp = [] } = payload || {};

  const bkuBody = [
    [
      { text: 'Tanggal', style: 'th' }, { text: 'Kode Kegiatan', style: 'th' },
      { text: 'Kode Rekening', style: 'th' }, { text: 'Nomor. Bukti', style: 'th' },
      { text: 'Uraian', style: 'th' }, { text: 'Penerimaan', style: 'th' },
      { text: 'Pengeluaran', style: 'th' }, { text: 'Saldo', style: 'th' }
    ],
    ...bku.map(r => [
      { text: r.tanggal || '' }, { text: r.kodeKegiatan || '' },
      { text: r.kodeRekening || '' }, { text: r.nomorBukti || '' },
      { text: r.uraian || '' }, moneyCell(r.penerimaan), moneyCell(r.pengeluaran), moneyCell(r.saldo)
    ])
  ];

  const bhpBody = [
    [
      { text: 'KdJns', style: 'th' }, { text: 'Tanggal', style: 'th' },
      { text: 'Kode Kegiatan', style: 'th' }, { text: 'Kode Rekening', style: 'th' },
      { text: 'Nomor Bukti', style: 'th' }, { text: 'ID Barang', style: 'th' },
      { text: 'Uraian', style: 'th' }, { text: 'Jumlah Barang', style: 'th' },
      { text: 'Harga Satuan', style: 'th' }, { text: 'Realisasi', style: 'th' }
    ],
    ...bhp.map(r => [
      { text: r.kdjns || '' }, { text: r.tanggal || '' }, { text: r.kodeKegiatan || '' },
      { text: r.kodeRekening || '' }, { text: r.nomorBukti || '' }, { text: r.idBarang || '' },
      { text: r.uraian || '' }, { text: r.jumlah || '' }, moneyCell(r.hargaSatuan), moneyCell(r.realisasi)
    ])
  ];

  const metaLines = [];
  if (meta.namaSekolah) metaLines.push(`Nama Sekolah : ${meta.namaSekolah}`);
  if (meta.npsn) metaLines.push(`NPSN         : ${meta.npsn}`);
  if (meta.periode) metaLines.push(`Periode      : ${meta.periode}`);

  return {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [28, 28, 28, 28],
    content: [
      { text: 'BUKU KAS UMUM (BKU) & BARANG HABIS PAKAI (BHP)', style: 'title', alignment: 'center' },
      ...metaLines.map(t => ({ text: t, style: 'meta' })),
      { text: ' ' },
      { text: 'A. BUKU KAS UMUM (BKU)', style: 'section' },
      {
        table: { headerRows: 1, widths: ['auto', 'auto', 'auto', 'auto', '*', 'auto', 'auto', 'auto'], body: bkuBody },
        layout: 'lightHorizontalLines', style: 'table'
      },
      { text: ' ' },
      { text: 'B. REKAPITULASI REALISASI BELANJA DANA BOS (BARANG HABIS PAKAI)', style: 'section' },
      {
        table: {
          headerRows: 1,
          widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', '*', 'auto', 'auto', 'auto'],
          body: bhpBody
        },
        layout: 'lightHorizontalLines', style: 'table'
      }
    ],
    styles: {
      title: { fontSize: 13, bold: true, margin: [0, 0, 0, 6] },
      meta: { fontSize: 9, margin: [0, 0, 0, 1] },
      section: { fontSize: 10, bold: true, margin: [0, 6, 0, 4] },
      th: { bold: true, fillColor: '#E8EEF7' },
      table: { fontSize: 7.5, margin: [0, 4, 0, 8] }
    },
    defaultStyle: { font: 'Roboto', fontSize: 8 }
  };
}

function exportPdf(payload) {
  return new Promise((resolve, reject) => {
    try {
      const printer = buildPdfPrinter();
      const doc = printer.createPdfKitDocument(buildDoc(payload));
      const chunks = [];
      doc.on('data', c => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

module.exports = { exportExcel, exportPdf };
