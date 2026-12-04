'use strict';

/**
 * MESIN KWITANSI — mengubah baris BKU (atau isian manual) menjadi SATU kwitansi
 * siap cetak, persis bentuk berkas `KWITANSI LPJ 2024 *.xlsm` (lembar
 * "Cetak Kwitansi 40T", area cetak A1:M17).
 *
 * ATURAN PENTING YANG SUDAH DIPASTIKAN DARI BERKAS ASLINYA:
 *  - Terbilang ada di sel F6, bersumber dari D17 (nominal). Sudah dipindahkan ke
 *    `lib/terbilang.js` dan diuji 100% sama dengan rumus Excel 1.955 huruf itu.
 *  - "Untuk Pembayaran" (F8) dan "Keg." (F9) BERGANTUNG MODE, bukan selalu lookup:
 *      · mode per baris    → Uraian BKU barisnya langsung (`INDEX(BKU[Uraian],N1)`)
 *      · mode per rekening → lookup lembar "Kode Rekening" / "Kode Kegiatan"
 *      · mode manual       → lookup itu + daftar uraian baris manual dipisah ", "
 *  - Tanggal & tahun pada blok tanda tangan bersumber dari baris ACUAN kelompok
 *    (`INDEX(BKU[Tanggal],N1)`; N1 = Kwi1 = baris pertama kelompok Kwi1/Kwi2).
 *  - Yang tercetak HANYA ringkasan: penerima, terbilang, uraian, keg., 3 tanda
 *    tangan, dan nominal. Tabel rincian (kolom O:S pada baris 19+) adalah alat
 *    bantu kerja dan DI LUAR area cetak — jadi tidak ikut dicetak.
 *
 * Modul ini MURNI hitungan: tidak menulis berkas, tidak menyentuh database.
 * Penyimpanan ada di `lib/kwitansi-store.js`.
 */

const fs = require('fs');
const path = require('path');
const { terbilang, proper } = require('./terbilang.js');

/** Tiga cara membuat kwitansi — sama dengan tiga mode di berkas aslinya. */
const MODE = Object.freeze({ BARIS: 'baris', REKENING: 'rekening', MANUAL: 'manual' });
const MODE_LABEL = Object.freeze({
  baris: 'Per Baris BKU',
  rekening: 'Per Kode Rekening',
  manual: 'Baris Manual'
});

/** Batas baris isian manual, mengikuti berkas aslinya (baris 20-40 → 21 baris kerja, disiapkan 50). */
const MAKS_BARIS_MANUAL = 50;

const REFERENSI_DIR = process.env.BOSP_REFERENSI_DIR
  ? path.resolve(process.env.BOSP_REFERENSI_DIR)
  : path.join(__dirname, '..', 'data', 'referensi');

// Cadangan: dua berkas acuan yang SAMA juga ada di `public/data/` dan DILACAK GIT,
// sedangkan `data/` di-`.gitignore` sehingga pemasangan/clone baru tidak
// memilikinya. Tanpa cadangan ini, acuan yang hilang hanya menghasilkan daftar
// kosong dan kwitansi diam-diam memakai uraian mentah baris BKU — persis cacat
// 2026-09-24 (lihat docs/audit/AUDIT-GABUNGAN.md bagian 12).
const REFERENSI_CADANGAN = path.join(__dirname, '..', 'public', 'data');

let _rekening = null;
let _kegiatan = null;

function bacaDaftar(namaBerkas) {
  let galatTerakhir = null;
  for (const dir of [REFERENSI_DIR, REFERENSI_CADANGAN]) {
    const berkas = path.join(dir, namaBerkas);
    try {
      const isi = JSON.parse(fs.readFileSync(berkas, 'utf8').replace(/^\uFEFF/, ''));
      if (dir !== REFERENSI_DIR) {
        console.warn(`[kwitansi] daftar acuan dibaca dari cadangan (${berkas}) — ${REFERENSI_DIR} tidak terbaca.`);
      }
      return Array.isArray(isi) ? isi : [];
    } catch (error) {
      galatTerakhir = error;
    }
  }
  console.warn(`[kwitansi] daftar acuan tidak terbaca (${path.join(REFERENSI_DIR, namaBerkas)}) — uraian kode akan kosong: ${galatTerakhir ? galatTerakhir.message : 'sebab tidak diketahui'}`);
  return [];
}

/** Daftar kode rekening acuan (279 butir) — dimuat sekali, lalu disimpan di memori. */
function daftarRekening() {
  if (!_rekening) _rekening = bacaDaftar('kode-rekening.json');
  return _rekening;
}

/** Daftar kode kegiatan acuan (169 butir). */
function daftarKegiatan() {
  if (!_kegiatan) _kegiatan = bacaDaftar('kode-kegiatan.json');
  return _kegiatan;
}

/** Uraian resmi sebuah kode rekening. Kode tak dikenal mengembalikan teks kosong. */
function uraianRekening(kode) {
  const cari = String(kode == null ? '' : kode).trim();
  if (!cari) return '';
  const ketemu = daftarRekening().find(item => String(item.kode || '').trim() === cari);
  return ketemu ? String(ketemu.uraian || '').trim() : '';
}

/** Uraian resmi sebuah kode kegiatan. */
function uraianKegiatan(kode) {
  const cari = String(kode == null ? '' : kode).trim();
  if (!cari) return '';
  const ketemu = daftarKegiatan().find(item => String(item.kode || '').trim() === cari);
  return ketemu ? String(ketemu.uraian || '').trim() : '';
}

/* Titik = pemisah RIBUAN, koma = desimal (laporan pemilik 2026-12-04).
 * Rumus lama membiarkan titik apa adanya sehingga `466.000` dibaca 466,
 * `95.000` dibaca 95, dan `1.200.000` malah dibaca 0. Aturannya sekarang sama
 * dengan pembaca di kwitansi-ui.js / sppd-ui.js / parseLocalizedNumber. */
function angka(nilai) {
  if (typeof nilai === 'number') return Number.isFinite(nilai) ? nilai : 0;
  let teks = String(nilai == null ? '' : nilai).replace(/rp/gi, '').trim();
  if (!teks) return 0;
  const negatif = /^\s*-/.test(teks) || /^\(.*\)$/.test(teks);
  teks = teks.replace(/[^\d.,]/g, '');
  if (!teks) return 0;
  const koma = teks.lastIndexOf(',');
  const titik = teks.lastIndexOf('.');
  if (koma >= 0 && titik >= 0) {
    teks = koma > titik ? teks.replace(/\./g, '').replace(',', '.') : teks.replace(/,/g, '');
  } else if (koma >= 0) {
    teks = teks.slice(koma + 1).length <= 2 ? teks.replace(',', '.') : teks.replace(/,/g, '');
  } else if (titik >= 0) {
    const bagian = teks.split('.');
    if (bagian.length > 1 && bagian.slice(1).every(b => /^\d{3}$/.test(b))) teks = bagian.join('');
  }
  const n = Number(teks);
  if (!Number.isFinite(n)) return 0;
  return negatif ? -n : n;
}

/** 1200000 → "1.200.000" (titik sebagai pemisah ribuan, seperti tampilan kwitansi). */
function rupiah(nilai) {
  const n = Math.round(Math.abs(angka(nilai)));
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** "2026-03-31" / "31/03/2026" → "31/03/2026" (hari/bulan/tahun). */
function tanggalIndo(nilai) {
  const teks = String(nilai == null ? '' : nilai).trim();
  if (!teks) return '';
  let cocok = /^(\d{4})-(\d{2})-(\d{2})/.exec(teks);
  if (cocok) return `${cocok[3]}/${cocok[2]}/${cocok[1]}`;
  cocok = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(teks);
  if (cocok) return `${cocok[1].padStart(2, '0')}/${cocok[2].padStart(2, '0')}/${cocok[3]}`;
  return teks;
}

/** Tahun saja dari sebuah tanggal — untuk baris "Purwadadi, ______ 2026". */
function tahunDari(nilai) {
  const teks = String(nilai == null ? '' : nilai).trim();
  const cocok = /(\d{4})/.exec(teks);
  return cocok ? cocok[1] : String(new Date().getFullYear());
}

/**
 * Rapikan satu baris BKU. Bentuk yang diterima = bentuk yang dipakai tab BKU:
 * { tanggal, kodeKegiatan, kodeRekening, nomorBukti, uraian, penerimaan, pengeluaran, saldo }
 */
function barisBaku(baris = {}, urutan = 0) {
  const pengeluaran = angka(baris.pengeluaran);
  return {
    urutan,
    tanggal: String(baris.tanggal || '').trim(),
    tanggalTeks: tanggalIndo(baris.tanggal),
    kodeKegiatan: String(baris.kodeKegiatan || '').trim(),
    kodeRekening: String(baris.kodeRekening || '').trim(),
    nomorBukti: String(baris.nomorBukti || '').trim(),
    uraian: String(baris.uraian || '').trim(),
    penerimaan: angka(baris.penerimaan),
    pengeluaran,
    saldo: angka(baris.saldo)
  };
}

/** Baris yang layak dikwitansi = ada uang keluar. Baris penerimaan tidak dikwitansi. */
function layakDikwitansi(baris) {
  return angka(baris && baris.pengeluaran) > 0;
}

function bersihkanTeks(nilai, maks) {
  const teks = String(nilai == null ? '' : nilai).replace(/\s+/g, ' ').trim();
  return maks && teks.length > maks ? teks.slice(0, maks) : teks;
}

/**
 * Rangkai uraian resmi sebuah kode dengan daftar uraian baris manual — meniru
 * sel F8/F9 lembar aslinya: `INDEX(...) & IF(N2=3," : "&S20&", "&S21&...)`.
 * Bila uraian resminya tidak ada, tanda pisah " : " tidak dipakai supaya tidak
 * menghasilkan teks yang dimulai dengan tanda pisah.
 */
function rangkaiUraian(uraianResmi, daftar) {
  const resmi = bersihkanTeks(uraianResmi, 300);
  const isi = (Array.isArray(daftar) ? daftar : []).filter(Boolean);
  if (!resmi) return isi.join(', ');
  return isi.length ? `${resmi} : ${isi.join(', ')}` : resmi;
}

/**
 * Susun SATU kwitansi.
 *
 * @param {object} input
 * @param {'baris'|'rekening'|'manual'} input.mode
 * @param {Array}  [input.baris]     Baris BKU mentah (mode 'baris' + 'rekening').
 * @param {number[]} [input.pilih]   Nomor urut baris yang dicentang (mode 'baris', mulai 0).
 * @param {string} [input.kodeRekening] Kode rekening terpilih (mode 'rekening').
 * @param {Array}  [input.manual]    Isian manual: [{ uraian, volume, satuan, biayaSatuan, jumlah }].
 * @param {object} [input.identitas] Identitas sekolah (dari tabel `schools`).
 * @param {object} [input.pilihan]   Ketikan pengguna yang menimpa hasil otomatis.
 * @returns {object} kwitansi siap dipakai lembar cetak
 */
function susunKwitansi(input = {}) {
  const mode = MODE[String(input.mode || '').toUpperCase()] || input.mode;
  const modeSah = Object.values(MODE).includes(mode) ? mode : MODE.BARIS;
  const identitas = input.identitas || {};
  const pilihan = input.pilihan || {};

  const namaSekolah = bersihkanTeks(identitas.namaSekolah || identitas.nama_sekolah || '');
  const tempat = bersihkanTeks(pilihan.tempat || identitas.kecamatan || '');

  let barisSumber = [];
  let total = 0;
  let kodeRekening = '';
  let kodeKegiatan = '';
  let untukPembayaran = '';
  let rincianManual = [];
  let daftarUraianManual = [];

  if (modeSah === MODE.MANUAL) {
    // ── Mode 3: isian manual ───────────────────────────────────────────────
    const daftar = Array.isArray(input.manual) ? input.manual.slice(0, MAKS_BARIS_MANUAL) : [];
    rincianManual = daftar.map((item, i) => {
      const volume = angka(item && item.volume);
      const biayaSatuan = angka(item && item.biayaSatuan);
      // Jumlah: pakai isian bila ada, kalau tidak hitung volume × biaya satuan.
      const jumlah = item && item.jumlah !== undefined && item.jumlah !== null && String(item.jumlah).trim() !== ''
        ? angka(item.jumlah)
        : volume * biayaSatuan;
      return {
        urutan: i,
        uraian: bersihkanTeks(item && item.uraian, 200),
        volume,
        satuan: bersihkanTeks(item && item.satuan, 30),
        biayaSatuan,
        jumlah
      };
    }).filter(item => item.uraian || item.jumlah);
    total = rincianManual.reduce((s, item) => s + item.jumlah, 0);
    kodeRekening = bersihkanTeks(pilihan.kodeRekening, 40);
    kodeKegiatan = bersihkanTeks(pilihan.kodeKegiatan, 40);
    // Sel F8 lembar aslinya: uraian resmi kode (lookup) lalu daftar uraian baris
    // manualnya, dipisah ", ". Excel menaruh ", " di akhir TIAP butir sehingga
    // menyisakan koma menggantung; koma menggantung itu sengaja tidak ditiru.
    daftarUraianManual = rincianManual.map(item => item.uraian).filter(Boolean);
    untukPembayaran = bersihkanTeks(pilihan.untukPembayaran, 300)
      || rangkaiUraian(uraianRekening(kodeRekening), daftarUraianManual);
  } else {
    // ── Mode 1 & 2: dari baris BKU ─────────────────────────────────────────
    const semua = (Array.isArray(input.baris) ? input.baris : [])
      .map((baris, i) => barisBaku(baris, i))
      .filter(layakDikwitansi);

    if (modeSah === MODE.REKENING) {
      const cari = bersihkanTeks(input.kodeRekening, 40);
      const pilih = Array.isArray(input.pilih) ? input.pilih.map(Number).filter(Number.isFinite) : [];
      // Workbook asli memakai kelompok Kwi2 untuk memilih satu transaksi; bila
      // indeks kelompok dikirim, jangan menjumlahkan semua transaksi dengan kode
      // rekening yang sama. Tanpa indeks, perilaku lama tetap didukung.
      barisSumber = pilih.length
        ? semua.filter(baris => pilih.includes(baris.urutan) && baris.kodeRekening === cari)
        : semua.filter(baris => baris.kodeRekening === cari);
      kodeRekening = cari;
    } else {
      const pilih = Array.isArray(input.pilih) ? input.pilih.map(Number) : [];
      barisSumber = semua.filter(baris => pilih.includes(baris.urutan));
      // Satu kwitansi = satu kode rekening. Bila centang campur, ambil yang terbanyak
      // supaya baris "Untuk Pembayaran" tetap benar, dan sisa baris tetap tampil di rincian.
      const hitung = new Map();
      for (const baris of barisSumber) {
        if (!baris.kodeRekening) continue;
        hitung.set(baris.kodeRekening, (hitung.get(baris.kodeRekening) || 0) + 1);
      }
      // Ketikan pengguna menang atas hasil otomatis — sama seperti `total` dan
      // `untukPembayaran`, supaya kode yang salah di berkas BKU masih bisa dibetulkan
      // langsung pada kwitansinya tanpa mengubah data BKU.
      kodeRekening = bersihkanTeks(pilihan.kodeRekening, 40)
        || [...hitung.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
        || '';
    }

    kodeKegiatan = bersihkanTeks(
      pilihan.kodeKegiatan
      || barisSumber.map(baris => baris.kodeKegiatan).find(Boolean)
      || '',
      40
    );
    total = barisSumber.reduce((s, baris) => s + baris.pengeluaran, 0);

    // Formula workbook F8: mode per baris (N2=1) memakai Uraian BKU langsung;
    // mode per rekening (N2=2) baru memakai lookup Kode Rekening. Ini penting:
    // sheet Kode Rekening tetap tersembunyi, tetapi hasilnya hanya dipakai pada
    // mode yang memang memanggilnya.
    untukPembayaran = bersihkanTeks(pilihan.untukPembayaran, 300)
      || (modeSah === MODE.BARIS
        ? barisSumber.map(baris => baris.uraian).find(Boolean)
        : uraianRekening(kodeRekening) || barisSumber.map(baris => baris.uraian).find(Boolean))
      || '';
  }

  // Nominal bisa ditimpa manual (di berkas aslinya ini sel D17 yang bisa diketik).
  if (pilihan.total !== undefined && pilihan.total !== null && String(pilihan.total).trim() !== '') {
    total = angka(pilihan.total);
  }

  // Sel N1 lembar aslinya menunjuk baris ACUAN kelompok (Kwi1 = baris pertama
  // kelompok itu). Karena itu tanggal & tahun diambil dari baris PERTAMA —
  // persis INDEX(BKU[Tanggal],N1) — bukan dari baris terakhir centang.
  const barisAcuan = barisSumber.length ? barisSumber[0] : null;
  const tanggalAcuan = pilihan.tanggalBayar || (barisAcuan ? barisAcuan.tanggal : '');
  const tanggalBayar = tanggalIndo(tanggalAcuan || new Date().toISOString().slice(0, 10));

  // Sel F9 lembar aslinya: mode per baris memakai Uraian BKU langsung, mode per
  // kode rekening memakai lookup Kode Kegiatan, mode manual memakai lookup itu
  // lalu ditambah daftar uraian baris manual. Semuanya ditiru apa adanya.
  const keteranganKegiatan = bersihkanTeks(
    pilihan.keteranganKegiatan
    || (modeSah === MODE.BARIS
      ? barisSumber.map(baris => baris.uraian).find(Boolean)
      : modeSah === MODE.MANUAL
        ? rangkaiUraian(uraianKegiatan(kodeKegiatan), daftarUraianManual)
        : uraianKegiatan(kodeKegiatan))
    || '',
    300
  );

  const pejabat = {
    mengetahui: {
      jabatan: bersihkanTeks(pilihan.jabatanMengetahui || `KSPF ${namaSekolah}`, 120),
      nama: bersihkanTeks(identitas.namaKepala || identitas.nama_kepala || pilihan.namaMengetahui, 120),
      nip: bersihkanTeks(identitas.nipKepala || identitas.nip_kepala || pilihan.nipMengetahui, 40)
    },
    bendahara: {
      jabatan: bersihkanTeks(pilihan.jabatanBendahara || `Bendahara ${namaSekolah}`, 120),
      nama: bersihkanTeks(identitas.namaBendahara || identitas.nama_bendahara || pilihan.namaBendahara, 120),
      nip: bersihkanTeks(identitas.nipBendahara || identitas.nip_bendahara || pilihan.nipBendahara, 40)
    },
    penerima: { nama: bersihkanTeks(pilihan.namaPenerima, 120) }
  };

  return {
    mode: modeSah,
    modeLabel: MODE_LABEL[modeSah],
    nomor: bersihkanTeks(input.nomor || (barisSumber.length ? barisSumber[0].nomorBukti : ''), 40),
    sekolah: {
      npsn: bersihkanTeks(identitas.npsn, 20),
      nama: namaSekolah,
      alamat: bersihkanTeks(identitas.alamat, 200),
      kecamatan: bersihkanTeks(identitas.kecamatan, 80),
      kabupaten: bersihkanTeks(identitas.kabupaten, 80)
    },
    // "Sudah terima dari" — mengikuti berkas aslinya: KSPF <nama sekolah>.
    penerima: bersihkanTeks(pilihan.penerima || `KSPF ${namaSekolah}`, 160),
    total: Math.round(total),
    totalTeks: rupiah(total),
    terbilang: terbilang(Math.round(total)),
    untukPembayaran,
    kodeRekening,
    uraianRekening: uraianRekening(kodeRekening),
    kodeKegiatan,
    keteranganKegiatan,
    tanggalBayar,
    tempat: tempat || 'Purwadadi',
    tahun: tahunDari(tanggalAcuan),
    pejabat,
    barisSumber,
    rincianManual,
    jumlahBaris: barisSumber.length || rincianManual.length
  };
}

/** "BNU01" → { prefix: 'BNU', urutan: 1 } */
function pecahNomor(nomor) {
  const teks = String(nomor == null ? '' : nomor).trim();
  const cocok = /^(.*?)(\d+)$/.exec(teks);
  if (!cocok) return { prefix: teks, urutan: 0 };
  return { prefix: cocok[1], urutan: Number(cocok[2]) };
}

/**
 * Usul nomor kwitansi berikutnya dari nomor yang sudah dipakai.
 * Semua kwitansi di aplikasi memakai awalan yang sama, jadi urutannya menerus
 * dari yang tertinggi — bukan dari kwitansi terakhir yang dibuka.
 *
 * @param {string[]} nomorTerpakai daftar nomor yang sudah tersimpan
 * @param {string} [prefix]        awalan; bila kosong, diambil dari nomor terakhir
 * @returns {string} mis. "BNU02"
 */
function saranNomor(nomorTerpakai = [], prefix) {
  const daftar = (Array.isArray(nomorTerpakai) ? nomorTerpakai : []).map(n => String(n || '').trim()).filter(Boolean);
  let awalan = bersihkanTeks(prefix, 20);
  if (!awalan) awalan = daftar.length ? pecahNomor(daftar[daftar.length - 1]).prefix : 'BNU';

  let tertinggi = 0;
  for (const nomor of daftar) {
    const { prefix: p, urutan } = pecahNomor(nomor);
    if (p === awalan && urutan > tertinggi) tertinggi = urutan;
  }
  const berikutnya = tertinggi + 1;
  const lebar = berikutnya > 99 ? 3 : 2;
  return `${awalan}${String(berikutnya).padStart(lebar, '0')}`;
}

module.exports = {
  MODE,
  MODE_LABEL,
  MAKS_BARIS_MANUAL,
  susunKwitansi,
  rangkaiUraian,
  saranNomor,
  pecahNomor,
  uraianRekening,
  uraianKegiatan,
  daftarRekening,
  daftarKegiatan,
  barisBaku,
  layakDikwitansi,
  rupiah,
  tanggalIndo,
  tahunDari,
  proper,
  terbilang
};
