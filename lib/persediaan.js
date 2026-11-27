'use strict';
/* lib/persediaan.js — mesin hitung Laporan Persediaan (Rincian Barang Persediaan).
 *
 * Sumber angka: baris BHP aplikasi. Setiap baris BHP hanya tahu kode belanja
 * (5.1.02.01.01.00xx) + nama barang, sedangkan laporan persediaan butuh kode
 * persediaan (1.1.7.xx). Penerjemahnya ada di lib/data/korek-persediaan.json —
 * diambil dari master 730 baris pada format kecamatan (sheet BHP kolom O:S).
 *
 * Aturan hitung mengikuti rumus file acuan:
 *   beli  = jumlah × harga
 *   sisa  = jumlah barang yang belum habis (input; 0 = habis semua)
 *   beban = (jumlah − sisa) × harga
 *   saldo akhir = sisa × harga
 *   saldo awal / persediaan rusak / beban hibah = 0 (belum dipakai di format ini)
 * Baris induk (1 → 1.1 → 1.1.7 → …) menjumlahkan anak-anaknya.
 */

const fs = require('fs');
const path = require('path');

const JALUR_DATA = path.join(__dirname, 'data', 'korek-persediaan.json');

let kamus = null;

function muatKamus() {
  if (kamus) return kamus;
  const isi = JSON.parse(fs.readFileSync(JALUR_DATA, 'utf8'));
  const peta = new Map();
  for (const baris of isi.master || []) {
    const kunci = gabungKunci(baris.uraian, baris.kodeBelanja);
    if (!peta.has(kunci)) peta.set(kunci, { kode: baris.kode, satuan: baris.satuan || '' });
  }
  kamus = { peta, pohon: isi.pohon || {}, entries: [...peta.entries()] };
  return kamus;
}

/* Kunci master = uraian + "-" + kode belanja (persis seperti VLOOKUP di file acuan).
 * Spasi dirapatkan dan huruf diseragamkan supaya cocok walau unggahan beda spasi. */
function normalkan(teks) {
  return String(teks === undefined || teks === null ? '' : teks)
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function gabungKunci(uraian, kodeBelanja) {
  return normalkan(uraian) + '|' + normalkan(kodeBelanja);
}

/* Cari kode persediaan sebuah barang. Kembalikan null kalau tidak ada di kamus. */
function cariKode(uraian, kodeBelanja) {
  const { peta } = muatKamus();
  return peta.get(gabungKunci(uraian, kodeBelanja)) || null;
}

function keAngka(nilai) {
  if (typeof nilai === 'number') return Number.isFinite(nilai) ? nilai : 0;
  const bersih = String(nilai === undefined || nilai === null ? '' : nilai)
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3}\b)/g, '')
    .replace(',', '.');
  const angka = Number(bersih);
  return Number.isFinite(angka) ? angka : 0;
}

/* Semua induk dari sebuah kode, dari yang paling panjang ke pendek:
 * 1.1.7.01.03.03.007 → ['1.1.7.01.03.03', '1.1.7.01.03', '1.1.7.01', '1.1.7', '1.1'] */
function rantaiInduk(kode) {
  const bagian = String(kode || '').split('.');
  const hasil = [];
  for (let n = bagian.length - 1; n >= 2; n -= 1) hasil.push(bagian.slice(0, n).join('.'));
  return hasil;
}

function kedalaman(kode) {
  return String(kode || '').split('.').length;
}

function bulat(nilai) {
  return Math.round(Number(nilai) || 0);
}

/**
 * hitungPersediaan(daftar) → { baris, ringkasan, belumTerpetakan, cacat }
 *
 * daftar: [{ kode?, kodeBelanja, uraian, satuan?, jumlah, harga, sisa? }]
 *  - kode  : paksa kode persediaan (hasil pilihan manual); kalau kosong dicari di kamus.
 *  - sisa  : jumlah barang yang belum habis. 0 / kosong = habis semua.
 */
function hitungPersediaan(daftar) {
  const { pohon } = muatKamus();
  const barang = [];
  const belumTerpetakan = [];
  const cacat = [];

  for (const asal of daftar || []) {
    const jumlah = keAngka(asal.jumlah);
    const harga = keAngka(asal.harga);
    const sisaMasuk = keAngka(asal.sisa);
    const uraian = String(asal.uraian || '').trim();
    let kode = String(asal.kode || '').trim();
    let satuan = String(asal.satuan || '').trim();

    if (!kode) {
      let ketemu = cariKode(uraian, asal.kodeBelanja);
      if (!ketemu) {
        /* Ada satu baris BHP yang tidak ada di kamus. Pemilik minta tetap masuk
         * untuk uji template: pilih kode terdekat dari kode belanja (nomor objek
         * belanja 5.1.02.xx → rumpun persediaan terdekat 1.1.7.xx), lalu laporkan
         * sebagai perkiraan supaya tidak dikira hasil mapping exact. */
        const { peta } = muatKamus();
        const kodeBelanja = normalkan(asal.kodeBelanja || '');
        const token = uraian.toUpperCase().split(/[^A-Z0-9]+/).filter(x => x.length > 2);
        let skorTerbaik = -1;
        let kandidat = null;
        for (const [key, value] of peta.entries()) {
          const [namaKamus, rekening] = key.split('|');
          const tokensKamus = namaKamus.split(/[^A-Z0-9]+/).filter(x => x.length > 2);
          let skor = 0;
          for (const t of token) if (tokensKamus.includes(t)) skor += Math.min(t.length, 12);
          if (kodeBelanja && rekening === kodeBelanja) skor += 2;
          if (skor > skorTerbaik) { skorTerbaik = skor; kandidat = value; }
        }
        if (!kandidat) {
          belumTerpetakan.push({ uraian: uraian, kodeBelanja: asal.kodeBelanja || '', jumlah: jumlah, harga: harga });
          continue;
        }
        ketemu = kandidat;
        cacat.push({ uraian: uraian, pesan: 'Perkiraan: dimasukkan ke kode terdekat ' + kandidat.kode + '; periksa hasil template.' });
      }
      kode = ketemu.kode;
      if (!satuan) satuan = ketemu.satuan;
    }

    if (sisaMasuk < 0) cacat.push({ uraian: uraian, pesan: 'Sisa tidak boleh negatif.' });
    if (sisaMasuk > jumlah) cacat.push({ uraian: uraian, pesan: 'Sisa (' + sisaMasuk + ') melebihi jumlah beli (' + jumlah + ').' });
    const sisa = Math.min(Math.max(sisaMasuk, 0), jumlah);

    barang.push({
      indeks: Number.isInteger(asal.indeks) ? asal.indeks : undefined,
      kode: kode,
      uraian: uraian,
      satuan: satuan,
      jumlah: jumlah,
      harga: harga,
      realisasi: keAngka(asal.realisasi) || bulat(jumlah * harga),
      idBarang: String(asal.idBarang || asal.id_barang || ''),
      sisa: sisa,
      beli: keAngka(asal.realisasi) || bulat(jumlah * harga),
      beban: bulat((jumlah - sisa) * harga),
      saldo: bulat(sisa * harga)
    });
  }

  /* Agregasi ke setiap induk. */
  const total = new Map();
  const kosong = () => ({ saldoAwal: 0, beli: 0, beban: 0, saldo: 0, rusak: 0, hibah: 0, item: 0 });
  for (const b of barang) {
    for (const kode of [b.kode].concat(rantaiInduk(b.kode))) {
      if (!total.has(kode)) total.set(kode, kosong());
      const t = total.get(kode);
      t.beli += b.beli;
      t.beban += b.beban;
      t.saldo += b.saldo;
      t.item += 1;
    }
  }

  /* Baris laporan: semua kode yang punya barang + semua induk yang punya nama. */
  const semuaKode = new Set(Object.keys(pohon));
  for (const kode of total.keys()) semuaKode.add(kode);

  const baris = [];
  const urut = [...semuaKode].sort(bandingKode);
  for (const kode of urut) {
    const punyaBarang = barang.some(b => b.kode === kode);
    const t = total.get(kode) || kosong();
    const nama = pohon[kode] || (punyaBarang ? '' : '');
    if (!nama && !t.item) continue;
    /* Kode barang (8 segmen) tidak dibuatkan baris sendiri: di sheet acuan kode itu
     * menempel pada baris barangnya, bukan baris terpisah. */
    const kodeBarang = punyaBarang && kedalaman(kode) >= 8;
    if (!kodeBarang) baris.push({
      level: kedalaman(kode),
      kode: kode,
      uraian: nama,
      induk: !punyaBarang,
      saldoAwal: t.saldoAwal,
      beli: t.beli,
      beban: t.beban,
      saldo: t.saldo,
      rusak: t.rusak,
      hibah: t.hibah,
      jumlahBarang: t.item
    });
    if (punyaBarang) {
      for (const b of barang.filter(x => x.kode === kode)) {
        baris.push({
          level: kedalaman(kode) + 1,
          indeks: b.indeks,
          kode: kode,
          uraian: b.uraian,
          idBarang: b.idBarang,
          induk: false,
          barang: true,
          satuan: b.satuan,
          jumlah: b.jumlah,
          harga: b.harga,
          sisa: b.sisa,
          saldoAwal: 0,
          beli: b.beli,
          beban: b.beban,
          saldo: b.saldo,
          rusak: 0,
          hibah: 0,
          jumlahBarang: 1
        });
      }
    }
  }

  const ringkasan = { saldoAwal: 0, pembelian: 0, beban: 0, saldoAkhir: 0, rusak: 0, hibah: 0, jumlahBarang: barang.length };
  for (const b of barang) {
    ringkasan.pembelian += b.beli;
    ringkasan.beban += b.beban;
    ringkasan.saldoAkhir += b.saldo;
  }

  return { baris, ringkasan, belumTerpetakan, cacat };
}

/* Urut kode per segmen angka: 1.1.7.01.03.03.007 < 1.1.7.01.03.04.001 */
function bandingKode(a, b) {
  const pa = String(a).split('.');
  const pb = String(b).split('.');
  const n = Math.max(pa.length, pb.length);
  for (let i = 0; i < n; i += 1) {
    const x = Number(pa[i] || 0);
    const y = Number(pb[i] || 0);
    if (x !== y) return x - y;
  }
  return 0;
}

module.exports = { cariKode, hitungPersediaan, rantaiInduk, keAngka, muatKamus };
