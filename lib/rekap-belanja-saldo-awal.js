'use strict';

/*
 * lib/rekap-belanja-saldo-awal.js — koreksi "Saldo Awal" pada sheet REKAP BELANJA.
 *
 * MASALAH (laporan pemilik 2026-12-05, data SD NEGERI SIDAMEKAR):
 *   grup 1 kolom Saldo Awal (F) = 0 dan SALDO (J) = 25.738.544, sedangkan REKAP
 *   SEMESTER menampilkan saldo awal 6.903.636 dan sisa 32.642.180. Grup 2
 *   (selisih) malah menampilkan 6.903.636 — angka saldo awal yang hilang itu
 *   "pindah" ke kolom selisih.
 *
 * SEBAB:
 *   lib/engine.js mengisi F dari PENERIMAAN kode rekening 4.1.4.17.002
 *   (saldoAwalKode). lib/parser.js sengaja memindahkan baris "Saldo Bank/Tunai"
 *   dari kolom PENERIMAAN ke kolom SALDO supaya saldo awal tidak terhitung dua
 *   kali sebagai penerimaan — akibatnya jumlah penerimaan kode 4.1.4.17.002 = 0,
 *   F = 0, J kehilangan saldo awal, dan R = RT − RB = 6.903.636.
 *
 * PENYELESAIAN:
 *   Angka saldo awal yang benar SUDAH dihitung engine sendiri (info.saldoAwal,
 *   dibaca dari kolom SALDO baris pembuka BKU, dan sudah dipakai REKAP SEMESTER).
 *   Nilai itulah yang dipakai untuk F; jumlah penerimaan kode 4.1.4.17.002 tetap
 *   menjadi cadangan bila BKU tidak punya baris pembuka.
 *
 *   Berkas ini TIDAK mengubah lib/engine.js (zona beku). Koreksi diterapkan pada
 *   objek hasil engine, sehingga ikut ke tampilan maupun ke unduhan karena
 *   keduanya membaca `overrides` yang sama. Fungsi ini idempoten: aman dijalankan
 *   berulang, termasuk pada snapshot lama yang masih menyimpan F = 0.
 */

function angka(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function perbaikiSaldoAwalBelanja(computed) {
  if (!computed || !computed.info || !computed.info.rekapBelanja) return computed;
  const info = computed.info;
  const rb = info.rekapBelanja;

  const saldoAwal = angka(info.saldoAwal);
  const dariKode = angka(rb.saldoAwal);
  const belanja = info.belanja || {};
  const bbj = angka(belanja.BBJ);
  const bmm = angka(belanja.BMM);
  const bma = angka(belanja.BMA);
  const totalBelanja = bbj + bmm + bma;
  const salur = angka(rb.salur);
  const jmlSalur = angka(info.jmlSalur);

  const saldoAwalDipakai = saldoAwal > 0 ? saldoAwal : dariKode;
  const saldo = salur + saldoAwalDipakai - totalBelanja;
  /* Sudah benar (atau memang tidak ada saldo awal): jangan sentuh apa pun. */
  if (saldoAwalDipakai === dariKode && angka(rb.saldo) === saldo) return computed;

  rb.saldoAwal = saldoAwalDipakai;
  rb.saldo = saldo;

  const ov = computed.overrides && computed.overrides['REKAP BELANJA'];
  if (!ov) return computed;
  const npsn = String(info.npsn || '').trim();
  const baris = Object.keys(ov)
    .map(k => String(k).split(':')[0])
    .find(r => String(ov[r + ':B'] || '').trim() === npsn);
  if (!baris) return computed;

  const tulis = (kolom, nilai) => {
    if (ov[baris + ':' + kolom] !== undefined) ov[baris + ':' + kolom] = nilai;
  };
  /* Grup 1 (E–J): nilai nyata yang dibaca manusia. */
  tulis('E', salur);
  tulis('F', saldoAwalDipakai);
  tulis('G', bbj);
  tulis('H', bmm);
  tulis('I', bma);
  tulis('J', saldo);
  /* Grup 2 (M–R): selisih RT − RB seperti formula template. Setelah F benar,
   * kelompok ini kembali 0 bila seluruh angka sudah cocok. */
  tulis('M', jmlSalur - salur);
  tulis('N', saldoAwal - saldoAwalDipakai);
  tulis('O', bbj - angka(rb.bbj));
  tulis('P', bmm - angka(rb.bmm));
  tulis('Q', bma - angka(rb.bma));
  tulis('R', (saldoAwal + jmlSalur - totalBelanja) - saldo);
  return computed;
}

module.exports = { perbaikiSaldoAwalBelanja };
