'use strict';

/*
 * test-kartu1-bku-npsn.js — mengunci dua hal yang diminta pemilik 2026-12-06.
 *
 * 1. UNDUHAN CARD 1 ("Excel BKU, PAJAK & BHP"): kolom A tabel BKU — yang judulnya
 *    "NPSN" — WAJIB terisi NPSN sekolah di setiap baris transaksi. Sebelumnya
 *    kolom itu kosong (hanya judulnya yang terisi).
 * 2. UNDUHAN CARD 3 ("Template Lengkap") TIDAK BOLEH ikut berubah: kolom A sheet
 *    BKU di sana tetap seperti template aslinya (kosong), karena pemilik meminta
 *    perubahan hanya di card 1.
 *
 * Ditambah penjaga template (usulan 2): tidak satu pun berkas template boleh
 * masih membawa tautan workbook luar — itulah yang membuat Excel lambat dibuka
 * dan terus menanyakan "simpan?".
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const JSZip = require('jszip');
const { writePajakWorkbook } = require('../lib/pajak-export');
const { fullExport } = require('../lib/xlsx-ops');

let lulus = 0;
function cek(nama, syarat, detail) {
  if (syarat) { lulus += 1; console.log('  OK    ' + nama); return; }
  console.error('  GAGAL ' + nama + (detail ? '\n        ' + detail : ''));
  process.exitCode = 1;
}

const ROOT = path.resolve(__dirname, '..');
const NPSN = '20233250';

const payload = {
  meta: {
    npsn: NPSN, namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'Cisalak',
    kabupaten: 'Subang', provinsi: 'Jawa Barat', periode: '2026-S1', tahun: 2026
  },
  bku: [
    { tanggal: '01-07-2026', kodeKegiatan: '', kodeRekening: '', nomorBukti: 'Saldo Bank Bulan Juni 2026', uraian: '', penerimaan: '6.903.636', pengeluaran: '0', saldo: '6.903.636' },
    { tanggal: '03-07-2026', kodeKegiatan: '07.12.03.', kodeRekening: '5.1.02.02.01.0013', nomorBukti: 'BNU111', uraian: 'Belanja ATK', penerimaan: '0', pengeluaran: '465.682', saldo: '6.437.954' },
    { tanggal: '04-07-2026', kodeKegiatan: '07.12.04.', kodeRekening: '5.1.02.02.01.0014', nomorBukti: 'BNU112', uraian: 'Belanja Cetak', penerimaan: '0', pengeluaran: '100.000', saldo: '6.337.954' }
  ],
  bhp: [
    { tanggal: '03-06-2026', kodeKegiatan: '06.05.09.', kodeRekening: '5.1.02.01.01.0030', nomorBukti: 'BNU86', idBarang: '1.1.12.01.03.0007.006', uraian: 'Ember Plastik', jumlah: '3', hargaSatuan: '45.000', realisasi: '135.000' }
  ]
};

async function bukaSheet(jalur, namaSheet) {
  const zip = await JSZip.loadAsync(fs.readFileSync(jalur));
  const wb = await zip.file('xl/workbook.xml').async('string');
  const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const m = new RegExp('<sheet\\b[^>]*name="' + namaSheet + '"[^>]*r:id="([^"]+)"').exec(wb);
  assert(m, 'sheet ' + namaSheet + ' tidak ditemukan');
  const rel = new RegExp('<Relationship[^>]*Id="' + m[1] + '"[^>]*Target="([^"]+)"').exec(rels);
  const jalurSheet = 'xl/' + rel[1].replace(/^\/?(xl\/)?/, '');
  const xml = await zip.file(jalurSheet).async('string');
  const strings = [];
  const sf = zip.file('xl/sharedStrings.xml');
  if (sf) {
    const sx = await sf.async('string');
    for (const si of sx.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
      strings.push([...si[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join(''));
    }
  }
  const sel = new Map();
  for (const cm of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const ref = (/r="([A-Z]+\d+)"/.exec(cm[1]) || [])[1];
    if (!ref) continue;
    const t = (/t="([^"]+)"/.exec(cm[1]) || [])[1];
    const body = cm[2] || '';
    let nilai = '';
    if (t === 's') {
      const idx = Number((/<v>([\s\S]*?)<\/v>/.exec(body) || [])[1]);
      nilai = strings[idx] == null ? '' : strings[idx];
    } else if (t === 'inlineStr') {
      nilai = [...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join('');
    } else {
      nilai = (/<v>([\s\S]*?)<\/v>/.exec(body) || [])[1] || '';
    }
    sel.set(ref, nilai);
  }
  const tautan = Object.keys(zip.files).filter(n => /^xl\/externalLinks\/externalLink\d+\.xml$/.test(n)).length;
  return { sel, xml, tautan };
}

(async () => {
  const tmp = path.join(os.tmpdir(), 'bosp-test-kartu1-' + process.pid + '.xlsx');
  const tmp3 = path.join(os.tmpdir(), 'bosp-test-kartu3-' + process.pid + '.xlsx');

  console.log('1. Unduhan card 1 — kolom A sheet BKU berisi NPSN');
  await writePajakWorkbook({ payload, outPath: tmp, admin: false, pajakOverrides: {} });
  const bku = await bukaSheet(tmp, 'BKU');
  cek('kepala BKU C5 = NPSN', bku.sel.get('C5') === NPSN, JSON.stringify(bku.sel.get('C5')));
  cek('judul kolom A11 tetap "NPSN"', String(bku.sel.get('A11') || '').toUpperCase() === 'NPSN', JSON.stringify(bku.sel.get('A11')));
  const barisData = [12, 13, 14];
  const aIsi = barisData.map(r => bku.sel.get('A' + r));
  cek('A12..A14 terisi NPSN semua baris', aIsi.every(v => v === NPSN), JSON.stringify(aIsi));
  cek('data transaksi tidak bergeser (B12 tanggal, F13 uraian, I14 saldo)',
    bku.sel.get('B12') === '01-07-2026'
    && bku.sel.get('F13') === 'Belanja ATK'
    && String(bku.sel.get('I14')) === '6337954',
    JSON.stringify([bku.sel.get('B12'), bku.sel.get('F13'), bku.sel.get('I14')]));

  const bhp = await bukaSheet(tmp, 'BHP');
  cek('sheet BHP: kolom A juga NPSN', bhp.sel.get('A12') === NPSN, JSON.stringify(bhp.sel.get('A12')));
  cek('sheet BHP: C8/C9 kini rujukan LOKAL (Kabupaten/Kota & Provinsi terisi)',
    bhp.sel.get('C8') === 'Subang' && bhp.sel.get('C9') === 'Jawa Barat',
    JSON.stringify([bhp.sel.get('C8'), bhp.sel.get('C9')]));

  console.log('\n2. Berkas card 1 bebas tautan workbook luar');
  cek('0 bagian externalLinks', bku.tautan === 0, 'tautan=' + bku.tautan);
  cek('tidak ada <externalReferences> di workbook', !/externalReferences/.test(bku.xml));
  const ukuran1 = fs.statSync(tmp).size;
  cek('ukuran wajar (< 4 MB)', ukuran1 < 4 * 1024 * 1024, (ukuran1 / 1048576).toFixed(2) + ' MB');

  console.log('\n3. Unduhan card 3 — TIDAK berubah (kolom A tetap kosong)');
  await fullExport(payload, tmp3, require('./_fixture').pastikanCurrentXlsx(), {});
  const bku3 = await bukaSheet(tmp3, 'BKU');
  cek('kepala BKU C5 = NPSN (seperti sebelumnya)', bku3.sel.get('C5') === NPSN, JSON.stringify(bku3.sel.get('C5')));
  /* Pembanding yang jujur: template/current.xlsx sendiri menyimpan isi kolom A
   * (mis. A12 = 0), dan clearDataRows() memang mempertahankannya. Jadi yang
   * dibuktikan di sini: isi kolom A hasil card 3 SAMA PERSIS dengan template,
   * bukan diisi NPSN. */
  const tpl = await bukaSheet(require('./_fixture').pastikanCurrentXlsx(), 'BKU');
  const a3 = [12, 13, 14].map(r => bku3.sel.get('A' + r) || '');
  const aTpl = [12, 13, 14].map(r => tpl.sel.get('A' + r) || '');
  cek('kolom A sheet BKU card 3 tetap sama dengan template (tidak diisi NPSN)',
    a3.join('|') === aTpl.join('|') && !a3.includes(NPSN), JSON.stringify({ a3, aTpl }));
  cek('baris transaksi card 3 tetap sama', bku3.sel.get('F13') === 'Belanja ATK', JSON.stringify(bku3.sel.get('F13')));

  console.log('\n4. Penjaga template: tidak ada tautan workbook luar di sumber');
  const dirTemplate = path.join(ROOT, 'template');
  const berkasTemplate = fs.readdirSync(dirTemplate).filter(n => n.toLowerCase().endsWith('.xlsx'));
  const masihKotor = [];
  for (const nama of berkasTemplate) {
    const zip = await JSZip.loadAsync(fs.readFileSync(path.join(dirTemplate, nama)));
    const n = Object.keys(zip.files).filter(x => /^xl\/externalLinks\/externalLink\d+\.xml$/.test(x)).length;
    if (n) masihKotor.push(nama + ' (' + n + ')');
  }
  cek(berkasTemplate.length + ' template diperiksa, semuanya bersih', masihKotor.length === 0, masihKotor.join(', '));

  for (const f of [tmp, tmp3]) { try { fs.unlinkSync(f); } catch (_) {} }
  console.log('\n' + (process.exitCode ? 'GAGAL' : 'OK') + ' — ' + lulus + ' pemeriksaan lulus');
})().catch(e => { console.error('GAGAL: ' + e.message); process.exit(1); });
