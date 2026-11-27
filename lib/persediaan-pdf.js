'use strict';
/* lib/persediaan-pdf.js — unduhan PDF Laporan Persediaan.
 *
 * Isi: kop sekolah, ringkasan 6 blok (saldo awal, pembelian, saldo akhir, rusak,
 * beban, hibah), lalu tabel Rincian Barang per kode rekening persediaan.
 * Kolom disusun seperti sheet acuan, tetapi kolom yang selalu nol (rusak/hibah)
 * diringkas jadi satu kolom total supaya tetap terbaca di kertas A4 landscape.
 */

const PdfPrinter = require('pdfmake/src/printer');

const WARNA_KEPALA = '#e8eef8';
const GARIS = '#9aa7b8';

function printer() {
  const vfs = require('pdfmake/build/vfs_fonts.js');
  const b64 = (k) => Buffer.from(vfs[k], 'base64');
  return new PdfPrinter({
    Roboto: {
      normal: b64('Roboto-Regular.ttf'),
      bold: b64('Roboto-Medium.ttf'),
      italics: b64('Roboto-Italic.ttf'),
      bolditalics: b64('Roboto-MediumItalic.ttf')
    }
  });
}

function rp(nilai) {
  const n = Math.round(Number(nilai) || 0);
  if (!n) return '0';
  return n.toLocaleString('id-ID');
}

function sel(teks, opsi) {
  return Object.assign({ text: teks === undefined || teks === null ? '' : String(teks), fontSize: 6.5 }, opsi || {});
}

function kepalaTabel() {
  const th = (teks, extra) => sel(teks, Object.assign({ bold: true, alignment: 'center', fillColor: WARNA_KEPALA }, extra || {}));
  return [
    [
      { text: 'KODE REKENING', style: 'th', rowSpan: 2 },
      { text: 'URAIAN', style: 'th', rowSpan: 2 },
      { text: 'SALDO AWAL', style: 'th', colSpan: 4, alignment: 'center' }, {}, {}, {},
      { text: 'PEMBELIAN', style: 'th', colSpan: 4, alignment: 'center' }, {}, {}, {},
      { text: 'SALDO AKHIR', style: 'th', colSpan: 4, alignment: 'center' }, {}, {}, {},
      { text: 'RUSAK', style: 'th', rowSpan: 2 },
      { text: 'BEBAN', style: 'th', rowSpan: 2 },
      { text: 'HIBAH', style: 'th', rowSpan: 2 }
    ],
    [
      {}, {},
      th('JML'), th('SAT'), th('HARGA'), th('TOTAL'),
      th('JML'), th('SAT'), th('HARGA'), th('TOTAL'),
      th('JML'), th('SAT'), th('HARGA'), th('TOTAL'),
      {}, {}, {}
    ]
  ];
}

function badanTabel(baris) {
  const isi = [];
  for (const b of baris) {
    if (!b.jumlahBarang) continue; /* cabang kosong tidak perlu dicetak */
    const nama = (b.induk ? '' : '    ') + (b.uraian || '');
    const gaya = b.induk ? { bold: true } : {};
    if (b.barang) {
      isi.push([
        sel('', gaya), sel(nama, gaya),
        sel('-', { alignment: 'right' }), sel(b.satuan || '', { alignment: 'center' }), sel('-', { alignment: 'right' }), sel('0', { alignment: 'right' }),
        sel(b.jumlah, { alignment: 'right' }), sel(b.satuan || '', { alignment: 'center' }), sel(rp(b.harga), { alignment: 'right' }), sel(rp(b.beli), { alignment: 'right' }),
        sel(b.sisa, { alignment: 'right' }), sel(b.satuan || '', { alignment: 'center' }), sel(rp(b.sisa ? b.harga : 0), { alignment: 'right' }), sel(rp(b.saldo), { alignment: 'right' }),
        sel('0', { alignment: 'right' }), sel(rp(b.beban), { alignment: 'right' }), sel('0', { alignment: 'right' })
      ]);
      continue;
    }
    isi.push([
      sel(b.kode, gaya), sel(nama, gaya),
      sel('', gaya), sel('', gaya), sel('', gaya), sel(rp(b.saldoAwal), Object.assign({ alignment: 'right' }, gaya)),
      sel('', gaya), sel('', gaya), sel('', gaya), sel(rp(b.beli), Object.assign({ alignment: 'right' }, gaya)),
      sel('', gaya), sel('', gaya), sel('', gaya), sel(rp(b.saldo), Object.assign({ alignment: 'right' }, gaya)),
      sel(rp(b.rusak), Object.assign({ alignment: 'right' }, gaya)),
      sel(rp(b.beban), Object.assign({ alignment: 'right' }, gaya)),
      sel(rp(b.hibah), Object.assign({ alignment: 'right' }, gaya))
    ]);
  }
  return isi;
}

function ringkasanTabel(r) {
  const baris = (label, nilai, tebal) => [
    sel(label, { bold: Boolean(tebal), fontSize: 8 }),
    sel(rp(nilai), { alignment: 'right', bold: Boolean(tebal), fontSize: 8 })
  ];
  return {
    table: {
      widths: [150, 80],
      body: [
        baris('Saldo Awal', r.saldoAwal),
        baris('Pembelian', r.pembelian),
        baris('Saldo Akhir', r.saldoAkhir, true),
        baris('Persediaan Rusak', r.rusak),
        baris('Beban Persediaan', r.beban),
        baris('Beban Hibah', r.hibah)
      ]
    },
    layout: 'lightHorizontalLines',
    margin: [0, 0, 0, 8]
  };
}

function buatDokumen({ meta, hasil }) {
  const m = meta || {};
  const r = hasil.ringkasan;
  return {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [22, 24, 22, 28],
    defaultStyle: { font: 'Roboto', fontSize: 6.5 },
    styles: {
      th: { bold: true, fontSize: 6.5, alignment: 'center', fillColor: WARNA_KEPALA }
    },
    content: [
      { text: 'LAPORAN PERSEDIAAN BARANG', bold: true, fontSize: 11, alignment: 'center' },
      { text: (m.namaSekolah || '') + (m.npsn ? '  ·  NPSN ' + m.npsn : ''), fontSize: 8, alignment: 'center', margin: [0, 2, 0, 0] },
      { text: m.periode || 'Semester I', fontSize: 8, alignment: 'center', margin: [0, 1, 0, 10] },
      {
        columns: [
          ringkasanTabel(r),
          {
            width: '*',
            stack: [
              { text: 'RINCIAN BARANG PERSEDIAAN', bold: true, fontSize: 8, margin: [0, 0, 0, 2] },
              {
                text: 'Jumlah barang: ' + r.jumlahBarang + ' item. ' +
                  'Saldo akhir = pembelian yang belum habis dipakai.',
                fontSize: 6.5, color: '#44506b'
              }
            ],
            margin: [16, 2, 0, 0]
          }
        ],
        margin: [0, 0, 0, 8]
      },
      {
        table: {
          headerRows: 2,
          widths: [78, '*', 20, 24, 40, 46, 20, 24, 40, 46, 20, 24, 40, 46, 34, 46, 34],
          body: kepalaTabel().concat(badanTabel(hasil.baris))
        },
        layout: {
          hLineWidth: () => 0.4,
          vLineWidth: () => 0.4,
          hLineColor: () => GARIS,
          vLineColor: () => GARIS
        }
      },
      {
        columns: [
          { width: '*', text: 'Dicetak dari Kertas Kerja BOSP', fontSize: 6, color: '#666' },
          { width: 'auto', text: new Date().toLocaleDateString('id-ID'), fontSize: 6, color: '#666' }
        ],
        margin: [0, 8, 0, 0]
      }
    ]
  };
}

function buatPdfPersediaan(data) {
  const doc = printer().createPdfKitDocument(buatDokumen(data));
  return new Promise((resolve, reject) => {
    const potongan = [];
    doc.on('data', (c) => potongan.push(c));
    doc.on('end', () => resolve(Buffer.concat(potongan)));
    doc.on('error', reject);
    doc.end();
  });
}

module.exports = { buatPdfPersediaan };
