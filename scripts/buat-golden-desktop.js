'use strict';

/*
 * buat-golden-desktop.js — membuat/menyegarkan fixture uji golden untuk jalur PDF.
 *
 * Fixture menyimpan ringkasan hasil parsing (bukan seluruh baris): jumlah baris,
 * total penerimaan/pengeluaran, dan beberapa baris pertama/terakhir. Tujuannya
 * mengunci perilaku parser supaya perubahan kode yang tidak disengaja langsung
 * terlihat pada uji golden.
 *
 * Jalankan hanya kalau perubahan hasil parsing MEMANG diinginkan:
 *   node scripts/buat-golden-desktop.js
 */

const fs = require('fs');
const path = require('path');
const { parsePdf } = require('../lib/parser');

const ROOT = path.resolve(__dirname, '..');
const TUJUAN = path.join(ROOT, 'docs', 'tests', 'golden', 'desktop');

const SAMPEL = [
  { berkas: 'sample/sample-bku-bhp.pdf', nama: 'sample-bku-bhp' },
  { berkas: 'sample/BKU KORANJI.pdf', nama: 'bku-koranji' },
  { berkas: 'sample/BHP KKORANJI.pdf', nama: 'bhp-kkoranji' }
];

/* Nilai di PDF memakai format Indonesia: "70.775.000", "1.234,56", atau kosong. */
function angka(nilai) {
  if (typeof nilai === 'number') return Math.round(nilai * 100) / 100;
  const teks = String(nilai === null || nilai === undefined ? '' : nilai).trim();
  if (!teks) return 0;
  const bersih = teks.replace(/[^0-9,.-]/g, '');
  const normal = bersih.includes(',') && !bersih.includes('.')
    ? bersih.replace(/\./g, '').replace(',', '.')
    : bersih.replace(/\./g, '');
  const n = Number(normal);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function ringkasBaris(rows) {
  if (!rows.length) return [];
  return rows.slice(0, 3).concat(rows.slice(-2)).map(r => ({
    tanggal: r.tanggal || r.tgl || '',
    uraian: String(r.uraian || r.nama || '').slice(0, 80),
    jumlah: r.realisasi !== undefined ? angka(r.realisasi) : angka(r.penerimaan) - angka(r.pengeluaran)
  }));
}

(async () => {
  fs.mkdirSync(TUJUAN, { recursive: true });
  for (const item of SAMPEL) {
    const buffer = fs.readFileSync(path.join(ROOT, item.berkas));
    const hasil = await parsePdf(buffer);
    const bku = hasil.bku || [];
    const bhp = hasil.bhp || [];
    const fixture = {
      berkas: item.berkas,
      meta: {
        npsn: String((hasil.meta && hasil.meta.npsn) || ''),
        namaSekolah: String((hasil.meta && hasil.meta.namaSekolah) || '')
      },
      jumlah: { bku: bku.length, bhp: bhp.length },
      total: {
        penerimaan: angka(bku.reduce((s, r) => s + angka(r.penerimaan), 0)),
        pengeluaran: angka(bku.reduce((s, r) => s + angka(r.pengeluaran), 0)),
        bhp: angka(bhp.reduce((s, r) => s + angka(r.realisasi !== undefined ? r.realisasi : angka(r.jumlah) * angka(r.hargaSatuan)), 0))
      },
      contoh: { bku: ringkasBaris(bku), bhp: ringkasBaris(bhp) }
    };
    const keluar = path.join(TUJUAN, item.nama + '.json');
    fs.writeFileSync(keluar, JSON.stringify(fixture, null, 2) + '\n', 'utf8');
    console.log('  ' + item.nama + ' → bku ' + bku.length + ', bhp ' + bhp.length +
      ', total ' + fixture.total.penerimaan + ' / ' + fixture.total.pengeluaran);
  }
  console.log('Fixture ditulis ke ' + path.relative(ROOT, TUJUAN));
})().catch(error => {
  console.error('[buat-golden-desktop] ' + error.message);
  process.exitCode = 1;
});
