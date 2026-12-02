'use strict';

/**
 * PENYIMPANAN DAFTAR PEGAWAI PER SEKOLAH — TERPISAH DARI SUPABASE.
 *
 * KENAPA (keputusan pemilik 2026-09-25, butir 8):
 *  - Daftar pegawai **diisi sekolah sendiri lewat modal** (mirip pengisian template),
 *    diisi manual, dan **tersimpan**.
 *  - Data yang masuk Supabase adalah hasil tombol "sinkron" di tab BKU dan hanya boleh
 *    sekali per periode; kalau daftar pegawai ikut menulis ke sana, sekolah jadi wajib
 *    sinkron hanya untuk menambah satu nama → rekapan admin rusak.
 *  - Karena itu daftar pegawai disimpan di **berkas sendiri**, sejajar pola kwitansi.
 *
 * BENTUK BERKAS (per sekolah, supaya satu berkas rusak tidak mematikan yang lain):
 *   data/pegawai/<npsn>.json → { version, npsn, pegawai: [...], updatedAt }
 *
 * KEPALA SEKOLAH & BENDAHARA TIDAK DISIMPAN DI SINI.
 * Keduanya sudah ada di profil sekolah (`schools.nama_kepala`, `nip_kepala`,
 * `nama_bendahara`, `nip_bendahara`). Menyimpannya lagi di berkas ini akan membuat
 * dua sumber yang bisa saling menyimpang. Karena itu keduanya **ditambahkan saat dibaca**
 * lewat `gabungDenganProfil()` — sesuai keputusan pemilik: "Kepala & Bendahara otomatis ikut".
 *
 * Berkas ini ditulis dengan izin 0600 dan aman saat gagal: kegagalan menulis TIDAK pernah
 * menjatuhkan aplikasi, hanya diperingatkan sekali.
 */

const fs = require('fs');
const path = require('path');

const FILE_VERSION = 1;

const DATA_DIR = process.env.BOSP_DATA_DIR
  ? path.resolve(process.env.BOSP_DATA_DIR)
  : path.join(__dirname, '..', 'data');
const AKAR = process.env.BOSP_PEGAWAI_DIR
  ? path.resolve(process.env.BOSP_PEGAWAI_DIR)
  : path.join(DATA_DIR, 'pegawai');

/** Batas kewarasan: sekolah besar pun tidak sampai 500 pegawai. */
const MAKS_PEGAWAI = 500;
/** Panjang maksimum satu isian teks — dijaga supaya berkas tidak bisa digelembungkan. */
const MAKS_PANJANG = 120;

let _diperingatkan = false;
function peringatan(pesan, error) {
  if (_diperingatkan) return;
  _diperingatkan = true;
  console.warn(`[pegawai-store] ${pesan}${error ? ` — ${error.message}` : ''}`);
}

function galat(pesan, status, code) {
  const error = new Error(pesan);
  error.status = status;
  error.code = code;
  return error;
}

/**
 * NPSN hanya boleh angka: dipakai sebagai nama berkas, jadi ini sekaligus penjaga
 * agar tidak ada yang bisa keluar dari folder data lewat `../`.
 */
function npsnSah(npsn) {
  const teks = String(npsn == null ? '' : npsn).trim();
  if (!/^\d{6,12}$/.test(teks)) throw galat('NPSN tidak sah — harus 6-12 angka.', 400, 'PEGAWAI_NPSN_INVALID');
  return teks;
}

function berkasSekolah(npsn) {
  return path.join(AKAR, `${npsnSah(npsn)}.json`);
}

function kosongkan(npsn) {
  return { version: FILE_VERSION, npsn: String(npsn), pegawai: [], updatedAt: null };
}

/** Teks satu baris: dipangkas, spasi ganda dirapatkan, dipotong di MAKS_PANJANG. */
function teks(nilai) {
  return String(nilai == null ? '' : nilai).replace(/\s+/g, ' ').trim().slice(0, MAKS_PANJANG);
}

/** Nama dibandingkan tanpa membedakan huruf besar/kecil, tanda baca, dan spasi. */
function namaNormal(nama) {
  return teks(nama).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

function idBaru(npsn) {
  const acak = Math.random().toString(36).slice(2, 8);
  return `PEG-${npsn}-${Date.now().toString(36)}-${acak}`;
}

/**
 * Rapikan satu baris pegawai. `sumber` menandai asalnya:
 * `sekolah` = diisi sekolah lewat modal · `profil` = disisipkan dari profil sekolah.
 */
function rapikan(baris, opsi = {}) {
  const nama = teks(baris && baris.nama);
  if (!nama) throw galat('Nama pegawai wajib diisi.', 400, 'PEGAWAI_NAMA_REQUIRED');
  return {
    id: teks(opsi.id || (baris && baris.id)) || null,
    nama,
    nip: teks(baris && baris.nip),
    /* UI memakai nama pangkatGolongan, sedangkan penyimpanan lama memakai golongan.\r
       Terima keduanya agar nilai 3a SPPD tidak hilang saat modal disimpan. */
    golongan: teks(baris && (baris.golongan || baris.pangkatGolongan)),
    jabatan: teks(baris && baris.jabatan),
    aktif: baris && baris.aktif === false ? false : true,
    sumber: opsi.sumber || teks((baris && baris.sumber)) || 'sekolah'
  };
}

/** Baca berkas pegawai satu sekolah. Berkas rusak/hilang → mulai kosong, bukan gagal. */
function baca(npsn) {
  const berkas = berkasSekolah(npsn);
  try {
    if (!fs.existsSync(berkas)) return kosongkan(npsn);
    const mentah = fs.readFileSync(berkas, 'utf8').replace(/^\uFEFF/, '');
    const isi = JSON.parse(mentah);
    if (!isi || typeof isi !== 'object') return kosongkan(npsn);
    return {
      version: FILE_VERSION,
      npsn: String(npsn),
      pegawai: Array.isArray(isi.pegawai) ? isi.pegawai : [],
      updatedAt: isi.updatedAt || null
    };
  } catch (error) {
    peringatan(`berkas pegawai tidak terbaca — dimulai kosong (${berkas})`, error);
    return kosongkan(npsn);
  }
}

/** Tulis atomik: tulis ke .tmp lalu ganti nama, supaya berkas tidak pernah setengah jadi. */
function tulis(npsn, isi) {
  const berkas = berkasSekolah(npsn);
  const keluaran = { ...isi, version: FILE_VERSION, npsn: String(npsn), updatedAt: new Date().toISOString() };
  try {
    fs.mkdirSync(path.dirname(berkas), { recursive: true });
    const tmp = `${berkas}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(keluaran), { mode: 0o600 });
    fs.renameSync(tmp, berkas);
    try { fs.chmodSync(berkas, 0o600); } catch { /* Windows tidak selalu mendukung */ }
    return keluaran;
  } catch (error) {
    peringatan(`gagal menulis daftar pegawai ke diska (${berkas})`, error);
    throw galat('Daftar pegawai belum bisa disimpan ke diska. Coba lagi.', 500, 'PEGAWAI_WRITE_FAILED');
  }
}

/** Daftar pegawai yang disimpan sekolah (belum termasuk Kepala & Bendahara dari profil). */
function daftar(npsn) {
  return baca(npsn).pegawai.slice();
}

function ambil(npsn, id) {
  const cari = String(id == null ? '' : id).trim();
  if (!cari) return null;
  return baca(npsn).pegawai.find(baris => baris.id === cari) || null;
}

/**
 * Tambah satu pegawai (tanpa `opsi.id`) atau perbarui yang sudah ada (dengan `opsi.id`).
 *
 * ⚠️ Sifatnya MENGGANTI SELURUH BARIS, bukan menambal: kolom yang tidak dikirim akan
 * menjadi kosong. Pemanggil (halaman/modal) wajib mengirim baris lengkap.
 *
 * @returns {{ pegawai: object, baru: boolean }}
 */
function simpan(npsn, baris, opsi = {}) {
  const sah = npsnSah(npsn);
  const isi = baca(sah);
  const id = teks(opsi.id || (baris && baris.id));
  const indeks = id ? isi.pegawai.findIndex(b => b.id === id) : -1;
  if (indeks < 0 && isi.pegawai.length >= MAKS_PEGAWAI) {
    throw galat(`Daftar pegawai sudah mencapai batas ${MAKS_PEGAWAI} nama.`, 400, 'PEGAWAI_TERLALU_BANYAK');
  }
  const butir = rapikan(baris, { id: indeks >= 0 ? id : idBaru(sah) });
  if (indeks >= 0) isi.pegawai[indeks] = butir;
  else isi.pegawai.push(butir);
  tulis(sah, isi);
  return { pegawai: butir, baru: indeks < 0 };
}

function hapus(npsn, id) {
  const cari = String(id == null ? '' : id).trim();
  if (!cari) return false;
  const isi = baca(npsn);
  const sebelum = isi.pegawai.length;
  isi.pegawai = isi.pegawai.filter(baris => baris.id !== cari);
  if (isi.pegawai.length === sebelum) return false;
  tulis(npsn, isi);
  return true;
}

/**
 * Simpan SELURUH daftar sekaligus — dipakai tombol "Simpan" pada modal daftar pegawai.
 *
 * Aturan baris (supaya pengisian manual lewat template tidak menyiksa):
 *  - baris yang **benar-benar kosong** (semua kolom kosong) → **dilewati**, bukan galat;
 *  - baris yang **ada isinya tetapi tanpa nama** → **ditolak** dengan `baris` (nomor baris
 *    pada isian, mulai 1) supaya sekolah tahu baris mana yang perlu dilengkapi;
 *  - `id` baris yang sudah ada dipertahankan supaya riwayat tidak dianggap baru.
 *
 * @returns {{ jumlah: number, dilewati: number, pegawai: object[] }}
 */
function gantiSemua(npsn, daftarBaru) {
  const sah = npsnSah(npsn);
  const masukan = Array.isArray(daftarBaru) ? daftarBaru : [];
  if (masukan.length > MAKS_PEGAWAI) {
    throw galat(`Daftar pegawai melebihi batas ${MAKS_PEGAWAI} nama.`, 400, 'PEGAWAI_TERLALU_BANYAK');
  }

  const lama = baca(sah).pegawai;
  const hasil = [];
  let dilewati = 0;

  masukan.forEach((baris, i) => {
    const kandidat = baris && typeof baris === 'object' ? baris : {};
    const adaIsi = ['nama', 'nip', 'golongan', 'pangkatGolongan', 'jabatan'].some(k => teks(kandidat[k]));
    if (!adaIsi) { dilewati += 1; return; }
    if (!teks(kandidat.nama)) {
      throw galat(`Baris ${i + 1}: nama pegawai wajib diisi (kolom lain sudah berisi).`, 400, 'PEGAWAI_NAMA_REQUIRED');
    }
    // Id lama dikenali lewat id, atau — kalau id tidak dikirim isian — lewat NIP/nama yang sama.
    const cocok = lama.find(b =>
      (teks(kandidat.id) && b.id === teks(kandidat.id)) ||
      (teks(kandidat.nip) && teks(b.nip) === teks(kandidat.nip)) ||
      (!teks(kandidat.nip) && !teks(b.nip) && namaNormal(b.nama) === namaNormal(kandidat.nama))
    );
    hasil.push(rapikan(kandidat, { id: cocok ? cocok.id : idBaru(sah) }));
  });

  tulis(sah, { ...kosongkan(sah), pegawai: hasil });
  return { jumlah: hasil.length, dilewati, pegawai: hasil };
}

/**
 * Sisipkan Kepala Sekolah & Bendahara dari profil sekolah di depan daftar pegawai —
 * supaya tidak perlu entri dua kali (keputusan pemilik, butir 8).
 *
 * Tidak menambah dobel: kalau sekolah sudah menuliskan orang itu di daftarnya
 * (NIP sama, atau nama sama saat NIP dua-duanya kosong), baris dari profil **tidak**
 * ditambahkan.
 *
 * @param {object[]} daftarPegawai hasil `daftar()` — isinya hanya pegawai yang disimpan sekolah
 * @param {{namaKepala?:string, nipKepala?:string, namaBendahara?:string, nipBendahara?:string}} profil
 * @returns {object[]} pegawai dari profil (kiri) + pegawai sekolah
 */
function gabungDenganProfil(daftarPegawai, profil = {}) {
  const tersimpan = Array.isArray(daftarPegawai) ? daftarPegawai.slice() : [];
  const punya = (kandidat) => tersimpan.some(b =>
    (teks(kandidat.nip) && teks(b.nip) === teks(kandidat.nip)) ||
    (!teks(kandidat.nip) && !teks(b.nip) && namaNormal(b.nama) === namaNormal(kandidat.nama))
  );

  // Profil sekolah boleh saja belum lengkap → hanya ditambahkan kalau namanya memang ada.
  // (Tanpa penjagaan ini, `rapikan()` akan melempar PEGAWAI_NAMA_REQUIRED dan halaman gagal.)
  const dariProfil = [];
  if (teks(profil.namaKepala)) {
    dariProfil.push({ ...rapikan({ nama: profil.namaKepala, nip: profil.nipKepala, jabatan: 'Kepala Sekolah' }, { sumber: 'profil' }), id: 'profil-kepala' });
  }
  if (teks(profil.namaBendahara)) {
    dariProfil.push({ ...rapikan({ nama: profil.namaBendahara, nip: profil.nipBendahara, jabatan: 'Bendahara' }, { sumber: 'profil' }), id: 'profil-bendahara' });
  }

  return dariProfil.filter(b => !punya(b)).concat(tersimpan);
}

/**
 * Kunci pembanding satu baris pegawai: NIP kalau ada, kalau tidak namanya.
 * Sama dengan aturan `gabungDenganProfil()` dan `gantiSemua()` — satu orang tidak
 * boleh dihitung dua kali hanya karena satu jalur memakai NIP dan jalur lain nama.
 */
function kunciBaris(baris) {
  const nip = teks(baris && baris.nip);
  if (nip) return `nip:${nip}`;
  return `nama:${namaNormal(baris && baris.nama)}`;
}

/**
 * Daftar baris yang BENAR-BENAR BARU pada isian yang akan disimpan.
 *
 * Dipakai penjaga PRO: menambah pegawai baru khusus paket PRO, sedangkan
 * menyunting pegawai yang sudah ada (termasuk Kepala Sekolah & Bendahara dari
 * profil sekolah) tetap boleh dilakukan akun FREE.
 *
 * @param {string} npsn
 * @param {object[]} masukan daftar yang dikirim halaman (belum disimpan)
 * @param {object} profil identitas sekolah (namaKepala/nipKepala/namaBendahara/nipBendahara)
 * @returns {string[]} nama baris baru; kosong berarti isian itu hanya menyunting
 */
function barisBaru(npsn, masukan, profil = {}) {
  const dasar = new Set(gabungDenganProfil(daftar(npsn), profil).map(kunciBaris));
  const baru = [];
  (Array.isArray(masukan) ? masukan : []).forEach((baris, i) => {
    const kandidat = baris && typeof baris === 'object' ? baris : {};
    const adaIsi = ['nama', 'nip', 'golongan', 'pangkatGolongan', 'jabatan'].some(k => teks(kandidat[k]));
    if (!adaIsi) return; // baris kosong memang dilewati, bukan penambahan
    if (!dasar.has(kunciBaris(kandidat))) baru.push(teks(kandidat.nama) || `baris ${i + 1}`);
  });
  return baru;
}

module.exports = {
  AKAR,
  MAKS_PEGAWAI,
  MAKS_PANJANG,
  barisBaru,
  npsnSah,
  namaNormal,
  baca,
  daftar,
  ambil,
  simpan,
  hapus,
  gantiSemua,
  gabungDenganProfil
};
