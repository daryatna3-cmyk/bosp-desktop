/**
 * scripts/make-sample.js
 * Generate PDF sampel berisi tabel BKU & BHP (meniru format laporan ARKAS)
 * untuk menguji parser. Output: sample/sample-bku-bhp.pdf
 */
'use strict';

const path = require('path');
const fs = require('fs');
const PdfPrinter = require('pdfmake/src/printer');

const fonts = {
  Helvetica: { normal: 'Helvetica', bold: 'Helvetica-Bold', italics: 'Helvetica-Oblique', bolditalics: 'Helvetica-BoldOblique' }
};

const printer = new PdfPrinter(fonts);

const bkuBody = [
  ['Tanggal', 'Kode Kegiatan', 'Kode Rekening', 'Nomor. Bukti', 'Uraian', 'Penerimaan', 'Pengeluaran', 'Saldo'],
  ['01/01/2025', 'KK-001', '4.1.4.17.002', 'BKU/001', 'Saldo Awal Dana BOS', '0', '0', '0'],
  ['15/01/2025', 'KK-001', '4.2.01.01.04.001', 'BKU/002', 'Penerimaan Dana BOS Tahap I', '67.925.000', '0', '67.925.000'],
  ['20/01/2025', 'KK-002', '5.1.02.01.01.0024', 'BKU/003', 'Belanja Alat Tulis Kantor (ATK)', '0', '2.500.000', '65.425.000'],
  ['25/01/2025', 'KK-002', '5.1.02.02.01.0013', 'BKU/004', 'Honorarium Guru Tidak Tetap bulan Januari', '0', '4.000.000', '61.425.000'],
  ['30/01/2025', 'KK-003', '5.1.02.02.01.0061', 'BKU/005', 'Pembayaran Tagihan Listrik', '0', '850.000', '60.575.000']
];

const bhpBody = [
  ['KdJns', 'Tanggal', 'Kode Kegiatan', 'Kode Rekening', 'Nomor Bukti', 'ID Barang', 'Uraian', 'Jumlah Barang', 'Harga Satuan', 'Realisasi'],
  ['BHP', '20/01/2025', 'KK-002', '5.1.02.01.01.0024', 'BHP/001', 'BRG-0001', 'Kertas HVS A4 80 gram', '5 rim', '52.000', '260.000'],
  ['BHP', '20/01/2025', 'KK-002', '5.1.02.01.01.0024', 'BHP/002', 'BRG-0002', 'Pulpen Standard AE7', '12 pcs', '3.500', '42.000'],
  ['BHP', '22/01/2025', 'KK-002', '5.1.02.01.01.0024', 'BHP/003', 'BRG-0003', 'Tinta Printer Epson 664 Black', '2 botol', '85.000', '170.000'],
  ['BHP', '28/01/2025', 'KK-004', '5.1.02.01.01.0037', 'BHP/004', 'BRG-0004', 'Obat-obatan UKS (P3K)', '1 paket', '150.000', '150.000']
];

const docDefinition = {
  pageSize: 'A4',
  pageMargins: [30, 30, 30, 30],
  content: [
    { text: 'BUKU KAS UMUM (BKU)', style: 'title', alignment: 'center' },
    { text: 'Periode Januari s.d. Maret 2025', style: 'sub', alignment: 'center' },
    { text: 'Nama Sekolah: SD NEGERI BALEWINAYA', style: 'meta' },
    { text: 'NPSN: 20232585', style: 'meta' },
    { text: 'Desa/Kecamatan: Kec. Purwadadi', style: 'meta' },
    { text: ' ' },
    {
      table: {
        headerRows: 1,
        widths: ['auto', 'auto', 'auto', 'auto', '*', 'auto', 'auto', 'auto'],
        body: bkuBody
      },
      layout: 'lightHorizontalLines',
      style: 'table'
    },
    { text: ' ', pageBreak: 'after' },
    { text: 'REKAPITULASI REALISASI BELANJA DANA BOS TAHUNAN ( BARANG HABIS PAKAI )', style: 'title', alignment: 'center' },
    { text: 'Nama Sekolah: SD NEGERI BALEWINAYA', style: 'meta' },
    { text: 'NPSN: 20232585', style: 'meta' },
    { text: ' ' },
    {
      table: {
        headerRows: 1,
        widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', '*', 'auto', 'auto', 'auto'],
        body: bhpBody
      },
      layout: 'lightHorizontalLines',
      style: 'table'
    }
  ],
  styles: {
    title: { fontSize: 12, bold: true, margin: [0, 0, 0, 2] },
    sub: { fontSize: 10, margin: [0, 0, 0, 8] },
    meta: { fontSize: 9, margin: [0, 0, 0, 2] },
    table: { fontSize: 8, margin: [0, 8, 0, 0] }
  },
  defaultStyle: { font: 'Helvetica', fontSize: 9 }
};

const outDir = path.join(__dirname, '..', 'sample');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'sample-bku-bhp.pdf');

const pdfDoc = printer.createPdfKitDocument(docDefinition);
const chunks = [];
pdfDoc.on('data', c => chunks.push(c));
pdfDoc.on('end', () => {
  fs.writeFileSync(outPath, Buffer.concat(chunks));
  console.log('Sample PDF dibuat:', outPath);
});
pdfDoc.end();
