'use strict';

/**
 * MESIN SPPD — LAMA PERJALANAN, NOMOR SURAT, DAN ATURAN HITUNG.
 *
 * Sumber aturan: `docs/analysis/BEDAH-APLIKASI-SPPD-5.2-2025-2026-09-25.md`
 * (bedah mentah `APLIKASI SPPD 5.2 2025.xlsm`) + jawaban pemilik 2026-09-25 di
 * `docs/SCOPE-GABUNGAN-BOSP.md` V.13 §9–§9.1.
 *
 * ATURAN YANG MENGIKAT (jangan diubah tanpa keputusan pemilik baru):
 *   1. Lama perjalanan  = tanggal kembali − tanggal berangkat + 1
 *        (aslinya `Cetak SPPD!N25` = `="a. "&O27-O26+1`).
 *   2. `PENGELUARAN` baris BKU = TARIF PER HARI
 *        ⇒ Jumlah Kotor = tarif × jumlah hari        (jawaban pemilik butir A)
 *   3. Jumlah Penerimaan = Jumlah Kotor − PPh 23, dan PPh 23 diisi 0
 *        (jawaban pemilik butir 4).
 *   4. Nomor surat: angka urut naik otomatis PER SEKOLAH dan TIDAK reset; nomornya SAMA
 *      bila TANGGAL + KODE KEGIATAN + KODE REKENING sama (jawaban pemilik butir 6).
 *   5. Tanggal berangkat berasal dari baris BKU, tanggal kembali boleh disunting
 *        (jawaban pemilik butir B).
 *
 * CACAT BERKAS ACUAN YANG SENGAJA **TIDAK** DITIRU:
 *   - `E16` ditulis tangan `1` padahal `F16` = 4  ⇒ di sini volume hari dihitung, bukan ditulis tangan;
 *   - `I16` = `SUM(I12:I12)` hanya menjumlah satu sel ⇒ di sini SELURUH baris dijumlahkan;
 *   - lama perjalanan selalu 1 hari karena tanggal kembali = tanggal berangkat
 *        ⇒ di sini tanggal kembali boleh berbeda;
 *   - kolom `PPh 23*` tak pernah berisi ⇒ di sini nilainya ada, bawaannya 0.
 *
 * Modul ini MURNI: tidak membaca diska, tidak menyentuh jaringan, tidak menyimpan apa pun.
 * Semua masukannya dari pemanggil, semua keluarannya bisa diuji.
 */

const HARI_MS = 24 * 60 * 60 * 1000;

/** Awalan nomor surat seperti contoh acuan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi`. */
const AWALAN_NOMOR_DEFAULT = 'KP.06.01';
/** PPh 23 bawaan — pemilik menjawab "diisi 0". */
const PPH23_DEFAULT = 0;
/** Batas kewarasan lama perjalanan; lebih dari ini hampir pasti salah ketik tanggal. */
const MAKS_HARI = 365;
/** Panjang maksimum satu isian teks. */
const MAKS_PANJANG = 200;

const BULAN_ID = Object.freeze([
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]);
const HARI_ID = Object.freeze(['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']);

function galat(pesan, status, code) {
  const error = new Error(pesan);
  error.status = status;
  error.code = code;
  return error;
}

/** Teks satu baris: dipangkas, spasi ganda dirapatkan, dipotong di MAKS_PANJANG. */
function teks(nilai) {
  return String(nilai == null ? '' : nilai).replace(/\s+/g, ' ').trim().slice(0, MAKS_PANJANG);
}

const dua = (n) => String(n).padStart(2, '0');

/**
 * Terima tanggal dari beberapa bentuk yang lazim dan kembalikan `YYYY-MM-DD`.
 * Bentuk yang diterima:
 *   - `YYYY-MM-DD` (dan ISO lengkap, bagian tanggalnya diambil — diperlakukan sebagai UTC);
 *   - `DD-MM-YYYY` / `DD/MM/YYYY` (gaya isian Indonesia);
 *   - objek `Date`.
 * Tanggal yang tidak nyata (mis. 31-02-2024) DITOLAK, bukan digeser diam-diam.
 */
function tanggalSah(nilai, label = 'tanggal') {
  const isi = String(nilai == null ? '' : (nilai instanceof Date ? nilai.toISOString() : nilai)).trim();
  if (!isi) throw galat(`Tanggal ${label} belum diisi.`, 400, 'SPPD_TANGGAL_KOSONG');

  let y; let m; let d;
  let cocok = /^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/.exec(isi);
  if (cocok) { y = +cocok[1]; m = +cocok[2]; d = +cocok[3]; }
  else {
    cocok = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(isi);
    if (!cocok) throw galat(`Tanggal ${label} tidak dikenali ("${isi.substring(0, 30)}").`, 400, 'SPPD_TANGGAL_INVALID');
    d = +cocok[1]; m = +cocok[2]; y = +cocok[3];
  }

  if (m < 1 || m > 12 || d < 1 || d > 31) throw galat(`Tanggal ${label} tidak sah: ${isi}.`, 400, 'SPPD_TANGGAL_INVALID');
  const uji = new Date(Date.UTC(y, m - 1, d));
  if (uji.getUTCFullYear() !== y || uji.getUTCMonth() !== m - 1 || uji.getUTCDate() !== d) {
    throw galat(`Tanggal ${label} tidak ada di kalender: ${isi}.`, 400, 'SPPD_TANGGAL_INVALID');
  }
  return `${y}-${dua(m)}-${dua(d)}`;
}

/** Hari ke-0 sejak 1970 (UTC) — dipakai untuk selisih tanggal tanpa jam. */
function keHari(tanggal) {
  const t = tanggalSah(tanggal);
  return Math.floor(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) / HARI_MS);
}

/**
 * Lama perjalanan dinas dalam hari — `kembali − berangkat + 1`.
 * Tanggal kembali yang lebih awal dari berangkat adalah kesalahan isian, bukan 0 hari.
 */
function hitungHari(berangkat, kembali) {
  const b = keHari(tanggalSah(berangkat, 'berangkat'));
  const k = keHari(tanggalSah(kembali, 'kembali'));
  const hari = k - b + 1;
  if (hari < 1) throw galat('Tanggal kembali tidak boleh lebih awal dari tanggal berangkat.', 400, 'SPPD_TANGGAL_TERBALIK');
  if (hari > MAKS_HARI) throw galat(`Lama perjalanan ${hari} hari — terlalu panjang, periksa tanggalnya.`, 400, 'SPPD_HARI_TIDAK_WAJAR');
  return hari;
}

/**
 * Lama perjalanan siap cetak — meniru `Cetak SPPD!N25` = `="a. "&O27-O26+1`
 * (label `a.` dipisah supaya bisa diganti tanpa mengubah angkanya).
 */
function lamaPerjalanan(butir = {}) {
  const berangkat = tanggalSah(butir.tanggalBerangkat || butir.berangkat || butir.tanggal, 'berangkat');
  const kembali = tanggalSah(butir.tanggalKembali || butir.kembali || berangkat, 'kembali');
  return { berangkat, kembali, hari: hitungHari(berangkat, kembali), teks: `a. ${hitungHari(berangkat, kembali)}` };
}

/** Nama hari Indonesia — meniru `Data sppd!L5` = `=TEXT(C5,"dddd")`. */
function namaHari(tanggal) {
  return HARI_ID[new Date(Date.UTC(+tanggalSah(tanggal).slice(0, 4), +tanggalSah(tanggal).slice(5, 7) - 1, +tanggalSah(tanggal).slice(8, 10))).getUTCDay()];
}

/** Tanggal panjang Indonesia — meniru `TEXT(...,"dd mmmm yyyy")` ⇒ `12 Agustus 2024`. */
function tanggalPanjang(tanggal) {
  const t = tanggalSah(tanggal);
  return `${+t.slice(8, 10)} ${BULAN_ID[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}`;
}

/**
 * Angka uang. Menerima number bulat ≥ 0, atau teks angka.
 * Teks yang diterima: `95000`, `95.000`, `95,000`, `Rp 95.000`.
 * Titik/koma hanya dibuang kalau polanya memang pemisah ribuan — supaya `95.50`
 * tidak diam-diam berubah menjadi `9550`.
 */
function angkaSah(nilai, label = 'angka') {
  if (typeof nilai === 'number') {
    if (!Number.isFinite(nilai)) throw galat(`${label} bukan angka yang sah.`, 400, 'SPPD_ANGKA_INVALID');
    if (nilai < 0) throw galat(`${label} tidak boleh negatif.`, 400, 'SPPD_ANGKA_NEGATIF');
    if (!Number.isInteger(nilai)) throw galat(`${label} harus angka bulat (rupiah).`, 400, 'SPPD_ANGKA_TIDAK_BULAT');
    return nilai;
  }
  let t = String(nilai == null ? '' : nilai).replace(/rp/gi, '').replace(/\s|_/g, '').trim();
  if (!t) throw galat(`${label} belum diisi.`, 400, 'SPPD_ANGKA_KOSONG');
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.split('.').join('');
  else if (/^\d{1,3}(,\d{3})+$/.test(t)) t = t.split(',').join('');
  if (!/^\d+$/.test(t)) throw galat(`${label} tidak dikenali sebagai angka ("${nilai}").`, 400, 'SPPD_ANGKA_INVALID');
  return Number(t);
}

/**
 * Maksud perjalanan dinas diambil dari daftar kode kegiatan — meniru
 * `Data sppd!G5` = `=VLOOKUP(N5,$AA$5:$AB$373,2,0)`.
 * `referensi` boleh berupa array `[{kode, uraian}]` atau peta `{ "07.05.06.": "uraian" }`.
 */
function maksudDariKode(kode, referensi) {
  const cari = teks(kode);
  if (!cari || !referensi) return '';
  if (Array.isArray(referensi)) {
    const baris = referensi.find(x => x && teks(x.kode) === cari);
    return baris ? teks(baris.uraian || baris.nama) : '';
  }
  if (typeof referensi === 'object') return teks(referensi[cari]);
  return '';
}

/**
 * Sidik jari penentu nomor surat — jawaban pemilik butir 6:
 * nomor SAMA bila TANGGAL + KODE KEGIATAN + KODE REKENING sama.
 * TANGGAL yang dipakai adalah **tanggal buat surat** (tanggal SPPD diterbitkan), bukan
 * tanggal berangkat — supaya menggeser tanggal berangkat tidak menerbitkan nomor baru.
 */
function sidikJariNomor(butir = {}) {
  const tanggal = tanggalSah(butir.tanggalBuat || butir.tanggal, 'tanggal buat');
  const kodeKegiatan = teks(butir.kodeKegiatan).toUpperCase();
  const kodeRekening = teks(butir.kodeRekening).toUpperCase();
  return `${tanggal}|${kodeKegiatan}|${kodeRekening}`;
}

/**
 * Susun nomor surat: `<awalan> /<urut>-<akhiran>` ⇒ `KP.06.01 /15-SDN.Sidamekar.Purwadadi`.
 * Angka urut naik otomatis per sekolah dan tidak reset (jawaban pemilik butir C).
 */
function susunNomor({ urut, awalan = AWALAN_NOMOR_DEFAULT, akhiran } = {}) {
  const n = Number(urut);
  if (!Number.isInteger(n) || n < 1) throw galat('Angka urut nomor surat harus bilangan bulat mulai 1.', 400, 'SPPD_URUT_NOMOR_INVALID');
  const ujung = teks(akhiran);
  if (!ujung) throw galat('Akhiran nomor surat (nama sekolah) belum diisi.', 400, 'SPPD_AKHIRAN_NOMOR_KOSONG');
  return `${teks(awalan) || AWALAN_NOMOR_DEFAULT} /${dua(n)}-${ujung}`;
}

/**
 * Huruf besar di awal tiap kata, termasuk setelah tanda hubung —
 * supaya `AL-AZHAR` menjadi `Al-Azhar`, bukan `Al-azhar`.
 * Spasi dipertahankan apa adanya supaya nama sekolah tetap terbaca.
 */
const judul = (s) => teks(s).toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase());

/**
 * Akhiran nomor surat dari identitas sekolah — meniru contoh acuan
 * `SD Nengeri Sidamekar` + kecamatan `Purwadadi` ⇒ `SDN.Sidamekar.Purwadadi`.
 * Aturannya sederhana dan sengaja mudah dibaca; hasilnya selalu bisa disunting pemilik di layar.
 */
function akhiranDariSekolah({ namaSekolah, kecamatan } = {}) {
  const nama = teks(namaSekolah).toUpperCase();
  // Buang awalan "Kec."/"Kecamatan"/"Kab."/"Kabupaten": profil sekolah sering mengisinya begitu,
  // padahal contoh acuan nomornya `SDN.Sidamekar.Purwadadi` — tanpa awalan itu.
  const kec = judul(teks(kecamatan).replace(/^(kecamatan|kec\.?|kabupaten|kab\.?)\s+/i, ''));
  if (!nama) return kec;

  const SINGKATAN = { SD: 'SDN', SMP: 'SMPN', SMA: 'SMAN', SMK: 'SMKN', SLB: 'SLBN' };
  let cocok = /^(SD|SMP|SMA|SMK|SLB)\s+NEGERI\s+(.+)$/.exec(nama);
  let kode = '';
  let sisa = '';
  if (cocok) { kode = SINGKATAN[cocok[1]]; sisa = cocok[2]; }
  else {
    cocok = /^(SD|SMP|SMA|SMK|SLB)\s+(.+)$/.exec(nama);
    if (cocok) { kode = cocok[1]; sisa = cocok[2]; } else { sisa = nama; }
  }
  return [kode, judul(sisa), kec].filter(Boolean).join('.');
}

/**
 * Hitung satu baris penerima uang harian.
 * `hari` WAJIB dari pemanggil (lama perjalanan satu surat) — baris tidak boleh punya hari sendiri,
 * supaya cacat acuan (`E16` ditulis tangan) tidak ikut terbawa.
 */
function hitungBarisPenerima(baris = {}, opsi = {}) {
  const hari = Number(opsi.hari);
  if (!Number.isInteger(hari) || hari < 1) throw galat('Jumlah hari harus bilangan bulat mulai 1.', 400, 'SPPD_HARI_INVALID');

  const unit = baris.unit == null ? 1 : Number(baris.unit);
  if (!Number.isInteger(unit) || unit < 1) throw galat('Jumlah unit harus bilangan bulat mulai 1.', 400, 'SPPD_UNIT_INVALID');

  const tarif = angkaSah(baris.tarif == null ? baris.pengeluaran : baris.tarif, 'uang harian');
  const pph23 = angkaSah(baris.pph23 == null ? (opsi.pph23 == null ? PPH23_DEFAULT : opsi.pph23) : baris.pph23, 'PPh 23');
  const kotor = tarif * hari * unit;
  if (pph23 > kotor) throw galat('PPh 23 tidak boleh lebih besar dari jumlah kotor.', 400, 'SPPD_PPH_MELEBIHI');

  return {
    nama: teks(baris.nama),
    nip: teks(baris.nip),
    jabatan: teks(baris.jabatan),
    pangkatGolongan: teks(baris.pangkatGolongan || baris.golongan),
    noBukti: teks(baris.noBukti),
    tarif,
    volumeHari: hari,
    volumeUnit: unit,
    kotor,
    pph23,
    penerimaan: kotor - pph23
  };
}

/**
 * Susun seluruh daftar penerima satu surat + baris JUMLAH.
 *
 * Dua cacat acuan dibetulkan di sini:
 *   - baris JUMLAH menjumlahkan SELURUH baris (acuan: `I16` = `SUM(I12:I12)` — hanya satu sel);
 *   - `volumeHari` pada baris JUMLAH = lama perjalanan (acuan: ditulis tangan `1`),
 *     sedangkan `volumeUnit` = jumlah seluruh unit = banyak penerima.
 */
function susunDaftarPenerima(daftar, opsi = {}) {
  const masukan = Array.isArray(daftar) ? daftar : [];
  if (!masukan.length) throw galat('Daftar penerima masih kosong.', 400, 'SPPD_PENERIMA_KOSONG');

  // Satu surat = satu lama perjalanan, jadi `opsi.hari` berlaku untuk seluruh baris.
  // Tetapi Daftar Penerima bisa memuat beberapa SURAT yang nomornya sama (nomor sama bila
  // tiga kuncinya sama) — dan tiap surat boleh punya lama perjalanan sendiri. Karena itu
  // baris boleh membawa `hari` sendiri; kalau tidak ada, `opsi.hari` yang dipakai.
  const baris = masukan.map(b => hitungBarisPenerima(b, {
    hari: (b && b.hari != null) ? b.hari : opsi.hari,
    pph23: opsi.pph23
  }));

  const hariUnik = [...new Set(baris.map(b => b.volumeHari))];
  const jumlah = {
    volumeHari: hariUnik.length === 1 ? hariUnik[0] : Math.max(...hariUnik),
    hariSeragam: hariUnik.length === 1,
    volumeUnit: baris.reduce((n, b) => n + b.volumeUnit, 0),
    kotor: baris.reduce((n, b) => n + b.kotor, 0),
    pph23: baris.reduce((n, b) => n + b.pph23, 0),
    penerimaan: baris.reduce((n, b) => n + b.penerimaan, 0)
  };
  return { baris, jumlah };
}

/**
 * Rapikan satu record SPPD dari isian halaman. Bentuk keluarannya mengikuti kolom
 * `Data sppd` (17 kolom) + `kodeRekening` yang ditambahkan atas jawaban pemilik butir 6.
 *
 * Tidak menetapkan nomor surat: nomor ditentukan penyimpanan (langkah 4) memakai `sidikJari`.
 */
function rapikanSurat(butir, opsi = {}) {
  const b = (butir && typeof butir === 'object') ? butir : {};
  const p = (b.pegawai && typeof b.pegawai === 'object') ? b.pegawai : {};

  const tanggalBuat = tanggalSah(b.tanggalBuat || b.tanggal, 'tanggal buat');
  const berangkat = tanggalSah(b.tanggalBerangkat || b.berangkat || tanggalBuat, 'berangkat');
  const kembali = tanggalSah(b.tanggalKembali || b.kembali || berangkat, 'kembali');
  const hari = hitungHari(berangkat, kembali);

  const pegawai = {
    nama: teks(b.nama || p.nama),
    nip: teks(b.nip || p.nip),
    pangkatGolongan: teks(b.pangkatGolongan || b.golongan || p.pangkatGolongan || p.golongan),
    jabatan: teks(b.jabatan || p.jabatan)
  };
  if (!pegawai.nama) throw galat('Nama pegawai yang diperintah wajib diisi.', 400, 'SPPD_PEGAWAI_KOSONG');

  const kodeKegiatan = teks(b.kodeKegiatan).toUpperCase();
  const kodeRekening = teks(b.kodeRekening).toUpperCase();

  return {
    id: teks(b.id) || null,
    tanggalBuat,
    berangkat,
    kembali,
    hari,
    hariNama: namaHari(tanggalBuat),
    pegawai,
    maksud: teks(b.maksud) || maksudDariKode(kodeKegiatan, opsi.referensiKegiatan),
    tempatTujuan: teks(b.tempatTujuan || b.tempat),
    waktu: teks(b.waktu) || '09.00 s/d Selesai',
    kodeKegiatan,
    kodeRekening,
    noBukti: teks(b.noBukti),
    tarif: angkaSah(b.tarif == null ? (b.pengeluaran == null ? 0 : b.pengeluaran) : b.tarif, 'uang harian'),
    pph23: angkaSah(b.pph23 == null ? PPH23_DEFAULT : b.pph23, 'PPh 23'),
    sidikJari: sidikJariNomor({ tanggalBuat, kodeKegiatan, kodeRekening })
  };
}

module.exports = {
  AWALAN_NOMOR_DEFAULT,
  PPH23_DEFAULT,
  MAKS_HARI,
  MAKS_PANJANG,
  BULAN_ID,
  HARI_ID,
  tanggalSah,
  keHari,
  hitungHari,
  lamaPerjalanan,
  namaHari,
  tanggalPanjang,
  angkaSah,
  maksudDariKode,
  sidikJariNomor,
  susunNomor,
  akhiranDariSekolah,
  hitungBarisPenerima,
  susunDaftarPenerima,
  rapikanSurat
};
