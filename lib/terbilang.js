'use strict';

/*
 * TERBILANG — angka menjadi huruf untuk kwitansi.
 *
 * ⚠️ BERKAS INI BUKAN "terbilang bahasa Indonesia yang benar". Berkas ini MENIRU PERSIS
 * rumus yang sudah dipakai sekolah di dalam `KWITANSI LPJ 2024 BLENDUNG.xlsm`
 * (sel `Cetak Kwitansi 40T!F6`, rumus 1.955 huruf, ditarik utuh 2026-09-22).
 *
 * Alasannya: kalau hasilnya berbeda dari berkas yang sudah bertahun dipakai bendahara,
 * kwitansi cetakan kita akan terlihat "salah" di mata sekolah — walaupun bahasa Indonesianya
 * lebih benar. Kesesuaian dengan berkas aslinya menang.
 *
 * RUMUS ASLINYA (bentuk luar):
 *   PROPER( IF(D17=0,"nol", IF(D17<0,"minus ","") & SUBSTITUTE(TRIM(<rangkaian>),"  "," ")) & " Rupiah" )
 *
 * URUTANNYA PENTING dan harus sama, dari paling dalam:
 *   1. angka → teks 15 digit (TEXT(ABS(D17),"000000000000000"))
 *   2. dirangkai 5 kelompok 3 digit: <d1> ratus <d2> puluh <d3> + akhiran
 *      trilyun · milyar · juta · ribu · (kelompok terakhir tanpa akhiran)
 *      khusus kelompok RIBU yang bernilai tepat 1 → tulis "*" lalu digit terakhirnya
 *   3–11. digit 1..9 diganti kata  (satu dua tiga empat lima enam tujuh delapan sembilan)
 *   12. "0 ratus" → dibuang      13. "0 puluh" → dibuang
 *   14. "satu puluh 0" → "sepuluh"
 *   15–23. "satu puluh satu" … "satu puluh sembilan" → sebelas … sembilanbelas
 *   24. "satu ratus" → "seratus"    25. "*satu ribu" → "seribu"    26. sisa "0" → dibuang
 *   27. TRIM (spasi berlebih dirapatkan)   28. "  " → " "
 *
 * TENTANG PENANDA "*" PADA KELOMPOK RIBU:
 *   Kelompok ribu yang bernilai TEPAT 1 ditulis "*" lalu digit terakhirnya, mis. 1.000 →
 *   "*1 ribu" → "satu ribu" → "seribu"; 1.500 → kelompok ribunya juga 1 (satu ribu) sehingga
 *   jadi "Seribu Lima Ratus Rupiah". Jadi penanda itu bekerja benar.
 *
 *   ⚠️ Koreksi 2026-09-22: gua SEMPAT menulis di dokumen bahwa 1.500 menghasilkan
 *   "Seratus Lima Puluh Ribu Rupiah" dan menyebutnya "keanehan yang wajib ditiru". Itu
 *   KELIRU — gua salah menghitung posisi digit saat melacak rumus. Setelah mesin ini
 *   dijalankan, hasilnya "Seribu Lima Ratus Rupiah", yaitu bahasa Indonesia yang benar.
 *   **Tidak ada keanehan.** Rumus berkas sekolah itu sehat.
 *
 * Dasar bukti: `tmp/rumus-terbilang.txt` (rumus utuh) dan hasil bedah
 * `tmp/bedah-KWITANSI-LPJ-2024-BLENDUNG-xlsm.txt`. Nilai `0 → "Nol Rupiah"` adalah
 * nilai yang TERSIMPAN di berkasnya (bukti langsung); kasus lain dilacak dari rumusnya
 * dan diverifikasi di `scripts/test-terbilang.js`.
 */

// Pasangan penggantian PERSIS seperti urutan SUBSTITUTE di rumus. Jangan diurutkan ulang.
const GANTI = [
  ['1', 'satu'], ['2', 'dua'], ['3', 'tiga'], ['4', 'empat'], ['5', 'lima'],
  ['6', 'enam'], ['7', 'tujuh'], ['8', 'delapan'], ['9', 'sembilan'],
  ['0 ratus', ''], ['0 puluh', ''],
  ['satu puluh 0', 'sepuluh'],
  ['satu puluh satu', 'sebelas'],
  ['satu puluh dua', 'duabelas'],
  ['satu puluh tiga', 'tigabelas'],
  ['satu puluh empat', 'empatbelas'],
  ['satu puluh lima', 'limabelas'],
  ['satu puluh enam', 'enambelas'],
  ['satu puluh tujuh', 'tujuhbelas'],
  ['satu puluh delapan', 'delapanbelas'],
  ['satu puluh sembilan', 'sembilanbelas'],
  ['satu ratus', 'seratus'],
  ['*satu ribu', 'seribu'],
  ['0', '']
];

// PROPER versi Excel: huruf pertama tiap kata besar, sisanya kecil.
function proper(teks) {
  return String(teks).toLowerCase().split(' ').map(w => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
}

// Rangkaian kelompok 3 digit — bagian paling dalam rumus.
function rangkai(teks) {
  const d = i => teks.charAt(i - 1);
  const nilai = i => Number(teks.slice(i - 1, i + 2));
  let keluaran = '';
  if (nilai(1) !== 0) keluaran += d(1) + ' ratus ' + d(2) + ' puluh ' + d(3) + ' trilyun ';
  if (nilai(4) !== 0) keluaran += d(4) + ' ratus ' + d(5) + ' puluh ' + d(6) + ' milyar ';
  if (nilai(7) !== 0) keluaran += d(7) + ' ratus ' + d(8) + ' puluh ' + d(9) + ' juta ';
  if (nilai(10) !== 0) {
    // Khusus RIBU: nilai tepat 1 → penanda "*" + digit terakhir (supaya bisa jadi "seribu").
    keluaran += (nilai(10) === 1 ? '*' : d(10) + ' ratus ' + d(11) + ' puluh ') + d(12) + ' ribu ';
  }
  if (nilai(13) !== 0) keluaran += d(13) + ' ratus ' + d(14) + ' puluh ' + d(15);
  return keluaran;
}

// Ganti SEMUA kemunculan, kiri ke kanan tanpa tumpang tindih — sama seperti SUBSTITUTE.
function gantiSemua(teks, cari, jadi) {
  return teks.split(cari).join(jadi);
}

/**
 * Angka → huruf, meniru `Cetak Kwitansi 40T!F6`.
 * @param {number|string} angka
 * @returns {string} contoh: 166389 → "Seratus Enam Puluh Enam Ribu Tiga Ratus Delapan Puluh Sembilan Rupiah"
 */
// Membaca angka. Angka dari JavaScript dipakai APA ADANYA (166388.6 tetap 166388.6);
// hanya teks yang dinormalkan gaya Indonesia (titik = pemisah ribuan, koma = desimal).
function keAngka(masukan) {
  if (typeof masukan === 'number') return Number.isFinite(masukan) ? masukan : null;
  if (typeof masukan !== 'string') return null;
  const bersih = masukan.replace(/[^0-9.,-]/g, '');
  if (!bersih || !/[0-9]/.test(bersih)) return null;
  const n = Number(bersih.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function terbilang(angka) {
  const nilai = keAngka(angka);
  if (nilai === null) throw new Error('TERBILANG_BUKAN_ANGKA');   // menolak, bukan mengarang
  const bulat = Math.round(Math.abs(nilai));           // TEXT(...) membulatkan ke bilangan bulat
  const teks = String(bulat).padStart(15, '0');
  let inti;
  if (nilai === 0) {
    inti = 'nol';                                       // cabang IF(D17=0,"nol",…)
  } else {
    let isi = rangkai(teks);
    for (const [cari, jadi] of GANTI) isi = gantiSemua(isi, cari, jadi);
    isi = isi.replace(/ {2,}/g, ' ').trim();             // TRIM
    isi = gantiSemua(isi, '  ', ' ');                    // jaring pengaman terakhir
    inti = (nilai < 0 ? 'minus ' : '') + isi;
  }
  return proper(inti + ' Rupiah');
}

module.exports = { terbilang, keAngka, proper, rangkai, GANTI };
