'use strict';
/* Uji mesin persediaan terhadap file acuan kecamatan.
 *
 * File acuan: "Format Lap Persediaan Semester 1 2026 SDN SIDAMEKAR.xlsx"
 * (8,8 MB, 14.503 baris BHP — terlalu besar untuk dibaca ulang tiap uji, dan
 *  exceljs kehabisan memori). Karena itu dipakai fixture kecil yang diekstrak
 *  langsung dari file itu: docs/tests/fixtures/persediaan-acuan.json, lengkap
 *  dengan sha256 file sumber (sumber_sha256) supaya ketahuan kalau acuannya berubah.
 *
 * Yang diperiksa:
 *  1. Kamus kode menerjemahkan SETIAP baris BHP ke kode persediaan yang sama
 *     dengan kolom M file acuan.
 *  2. Angka mesin = angka file acuan: 23.408.000 / 21.892.000 / 1.516.000.
 */
const fs = require('fs');
const path = require('path');
const { cariKode, hitungPersediaan } = require('../lib/persediaan');

const FIXTURE = path.join(__dirname, '..', 'docs', 'tests', 'fixtures', 'persediaan-acuan.json');

let lulus = 0;
let gagal = 0;
function periksa(nama, syarat, detail) {
  if (syarat) { lulus += 1; console.log('  LULUS ' + nama); }
  else { gagal += 1; console.log('  GAGAL ' + nama + (detail ? ' → ' + detail : '')); }
}
function rupiah(n) { return Number(n || 0).toLocaleString('id-ID'); }

const acuan = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));

/* ---------- 1. kamus kode ---------- */
console.log('\nBHP acuan: ' + acuan.bhp.length + ' baris data');
let cocok = 0;
const meleset = [];
for (const b of acuan.bhp) {
  const ketemu = cariKode(b.uraian, b.kodeBelanja);
  if (ketemu && ketemu.kode === b.kodeAcuan) cocok += 1;
  else meleset.push(b.uraian + ' [' + b.kodeBelanja + '] → ' + (ketemu ? ketemu.kode : 'tidak ketemu') + ' (acuan ' + b.kodeAcuan + ')');
}
periksa('kamus menerjemahkan semua baris BHP', cocok === acuan.bhp.length,
  cocok + '/' + acuan.bhp.length + (meleset.length ? ' | ' + meleset.slice(0, 3).join(' ; ') : ''));
console.log('  ' + cocok + '/' + acuan.bhp.length + ' baris cocok dengan kolom M file acuan');

/* ---------- 2. angka laporan ---------- */
console.log('Rincian acuan: ' + acuan.item.length + ' baris barang berisi angka');
const hasil = hitungPersediaan(acuan.item.map(i => ({
  kode: i.kode, uraian: i.uraian, jumlah: i.jumlah, harga: i.harga, sisa: i.sisa
})));
const r = hasil.ringkasan;
console.log('Hasil mesin  → beli ' + rupiah(r.pembelian) + ' | beban ' + rupiah(r.beban) + ' | saldo ' + rupiah(r.saldoAkhir));
console.log('File acuan   → beli ' + rupiah(acuan.acuan.pembelian) + ' | beban ' + rupiah(acuan.acuan.beban) + ' | saldo ' + rupiah(acuan.acuan.saldoAkhir));

periksa('jumlah baris barang = 136', acuan.item.length === 136, String(acuan.item.length));
periksa('pembelian sama dengan acuan', r.pembelian === acuan.acuan.pembelian, rupiah(r.pembelian));
periksa('beban sama dengan acuan', r.beban === acuan.acuan.beban, rupiah(r.beban));
periksa('saldo akhir sama dengan acuan', r.saldoAkhir === acuan.acuan.saldoAkhir, rupiah(r.saldoAkhir));
periksa('semua barang terpetakan', hasil.belumTerpetakan.length === 0, String(hasil.belumTerpetakan.length));
periksa('tidak ada input cacat', hasil.cacat.length === 0, String(hasil.cacat.length));
periksa('baris laporan memuat induk + barang', hasil.baris.filter(b => b.induk).length > 20,
  String(hasil.baris.filter(b => b.induk).length));

/* ---------- 3. konsistensi per barang ---------- */
/* Dibandingkan per kode dan berurutan: satu kode bisa punya beberapa barang dengan
 * nama/harga kembar, jadi mencari berdasarkan nama saja bisa mengambil baris lain. */
let beda = 0;
const perKode = new Map();
for (const b of hasil.baris.filter(x => x.barang)) {
  if (!perKode.has(b.kode)) perKode.set(b.kode, []);
  perKode.get(b.kode).push(b);
}
const kodeAcuan = [...new Set(acuan.item.map(i => i.kode))];
for (const kode of kodeAcuan) {
  const daftarAcuan = acuan.item.filter(i => i.kode === kode);
  const daftarMesin = perKode.get(kode) || [];
  if (daftarAcuan.length !== daftarMesin.length) { beda += Math.abs(daftarAcuan.length - daftarMesin.length); continue; }
  for (let n = 0; n < daftarAcuan.length; n += 1) {
    const a = daftarAcuan[n];
    const m = daftarMesin[n];
    if (m.beli !== a.beliAcuan || m.beban !== a.bebanAcuan || m.saldo !== a.saldoAcuan) beda += 1;
  }
}
periksa('nilai per barang = nilai acuan', beda === 0, beda + ' baris berbeda');

console.log('\n' + (gagal ? 'GAGAL: ' + gagal + ' pemeriksaan' : 'LULUS: ' + lulus + ' pemeriksaan'));
process.exit(gagal ? 1 : 0);
