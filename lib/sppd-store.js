'use strict';

/**
 * PENYIMPANAN SPPD — SENGAJA TERPISAH DARI SUPABASE.
 *
 * Alasan sama dengan kwitansi: data yang masuk Supabase adalah hasil tombol "sinkron" di
 * tab BKU dan hanya boleh sekali per periode. Kalau SPPD ikut menulis ke sana, sekolah
 * jadi wajib sinkron setiap membuat surat → rekapan admin rusak.
 *
 * BENTUK BERKAS (per sekolah):
 *   data/sppd/<npsn>.json → {
 *     version, npsn, awalan, akhiran,
 *     counter: { tahun: { "<tahun>": <angka> }, peta: { "<sidik jari>": <urut> } },
 *     surat: [ …record hasil lib/sppd.js `rapikanSurat`… ],
 *     updatedAt
 *   }
 *
 * NOMOR SURAT — aturan pemilik:
 *   "nomor akan sama kalau ketiga kategori TANGGAL, KODE KEGIATAN dan KODE REKENING sama",
 *   dan angka urut keluaran nomor surat SPPD per sekolah DI-RESET setiap tahun.
 *   ⇒ nomor TIDAK disimpan sebagai teks, melainkan DITURUNKAN dari `urut` + awalan + akhiran.
 *     Akibatnya kalau sekolah membetulkan nama/akhiran suratnya, seluruh nomor ikut rapi
 *     tanpa perlu menyunting satu per satu. Yang disimpan hanya `urut` tiap sidik jari.
 *
 * Akhiran nomor (mis. `SDN.Sidamekar.Purwadadi`) diambil dari identitas sekolah dan boleh
 * disunting pemilik di layar — lihat `sppd.akhiranDariSekolah()`.
 */

const fs = require('fs');
const path = require('path');
const sppd = require('./sppd.js');

const FILE_VERSION = 1;

const DATA_DIR = process.env.BOSP_DATA_DIR
  ? path.resolve(process.env.BOSP_DATA_DIR)
  : path.join(__dirname, '..', 'data');
const AKAR = process.env.BOSP_SPPD_DIR
  ? path.resolve(process.env.BOSP_SPPD_DIR)
  : path.join(DATA_DIR, 'sppd');

/** Batas kewarasan jumlah surat per sekolah. */
const MAKS_SURAT = 2000;

let _diperingatkan = false;
function peringatan(pesan, error) {
  if (_diperingatkan) return;
  _diperingatkan = true;
  console.warn(`[sppd-store] ${pesan}${error ? ` — ${error.message}` : ''}`);
}

function galat(pesan, status, code) {
  const error = new Error(pesan);
  error.status = status;
  error.code = code;
  return error;
}

function bersih(nilai) {
  return String(nilai == null ? '' : nilai).replace(/\s+/g, ' ').trim();
}

/** NPSN hanya angka: dipakai sebagai nama berkas, sekaligus penjaga agar tidak keluar folder lewat `../`. */
function npsnSah(npsn) {
  const teks = bersih(npsn);
  if (!/^\d{6,12}$/.test(teks)) throw galat('NPSN tidak sah — harus 6-12 angka.', 400, 'SPPD_NPSN_INVALID');
  return teks;
}

const berkasSekolah = (npsn) => path.join(AKAR, `${npsnSah(npsn)}.json`);

function kosongkan(npsn) {
  return {
    version: FILE_VERSION, npsn: String(npsn),
    awalan: sppd.AWALAN_NOMOR_DEFAULT, akhiran: '',
    counter: { terakhir: 0, tahun: {}, peta: {} }, surat: [], updatedAt: null
  };
}

/** Baca berkas SPPD satu sekolah. Berkas rusak/hilang → mulai kosong, bukan gagal. */
function baca(npsn) {
  const berkas = berkasSekolah(npsn);
  try {
    if (!fs.existsSync(berkas)) return kosongkan(npsn);
    const mentah = fs.readFileSync(berkas, 'utf8').replace(/^\uFEFF/, '');
    const isi = JSON.parse(mentah);
    if (!isi || typeof isi !== 'object') return kosongkan(npsn);
    const counter = (isi.counter && typeof isi.counter === 'object') ? isi.counter : {};
    return {
      version: FILE_VERSION,
      npsn: String(npsn),
      awalan: bersih(isi.awalan) || sppd.AWALAN_NOMOR_DEFAULT,
      akhiran: bersih(isi.akhiran),
      counter: {
        terakhir: Number(counter.terakhir) || 0,
        tahun: (counter.tahun && typeof counter.tahun === 'object' && !Array.isArray(counter.tahun)) ? counter.tahun : {},
        peta: (counter.peta && typeof counter.peta === 'object' && !Array.isArray(counter.peta)) ? counter.peta : {}
      },
      surat: Array.isArray(isi.surat) ? isi.surat : [],
      updatedAt: isi.updatedAt || null
    };
  } catch (error) {
    peringatan(`berkas SPPD tidak terbaca — dimulai kosong (${berkas})`, error);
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
    peringatan(`gagal menulis SPPD ke diska (${berkas})`, error);
    throw galat('SPPD belum bisa disimpan ke diska. Coba lagi.', 500, 'SPPD_WRITE_FAILED');
  }
}

/** Ambil angka urut dari teks nomor surat, mis. `KP.06.01 /15-SDN.…` → 15. `null` bila tak ada. */
function angkaDariNomor(teksNomor) {
  const m = /\/\s*(\d+)/.exec(bersih(teksNomor));
  return m ? Number(m[1]) : null;
}

/**
 * Slot penomoran sebuah sidik jari. Bentuk berkas lama menyimpan **angka** saja
 * (`peta[sidik] = 3`); bentuk sekarang menyimpan objek supaya bisa menyimpan nomor
 * TIMPAAN pemilik (`{ urut: 3, nomor: 'KP.06.01 /15-…' }`). Keduanya dibaca.
 */
function slotDari(isi, sidik) {
  const isiSlot = isi.counter.peta[sidik];
  if (typeof isiSlot === 'number') return { urut: isiSlot, nomor: '' };
  if (isiSlot && typeof isiSlot === 'object') {
    return { urut: Number(isiSlot.urut) || 0, nomor: bersih(isiSlot.nomor) };
  }
  return { urut: 0, nomor: '' };
}

/**
 * Nomor surat yang ditampilkan: timpaan pemilik menang, kalau tidak ada baru DITURUNKAN
 * dari `urut` + awalan + akhiran. Lihat catatan di kepala berkas.
 */
function tahunDariSidik(sidik) {
  const m = /^(\d{4})-\d{2}-\d{2}\|/.exec(String(sidik || ''));
  return m ? m[1] : '';
}

function urutTahun(isi, tahun) {
  const kunci = String(tahun || '');
  if (!kunci) return 0;
  const tersimpan = Number(isi.counter.tahun && isi.counter.tahun[kunci]);
  if (Number.isInteger(tersimpan) && tersimpan > 0) return tersimpan;
  let terbesar = 0;
  for (const [sidik, slotMentah] of Object.entries(isi.counter.peta || {})) {
    if (tahunDariSidik(sidik) !== kunci) continue;
    const slot = typeof slotMentah === 'number' ? { urut: slotMentah } : slotMentah || {};
    terbesar = Math.max(terbesar, Number(slot.urut) || 0);
  }
  if (!isi.counter.tahun || typeof isi.counter.tahun !== 'object') isi.counter.tahun = {};
  if (terbesar) isi.counter.tahun[kunci] = terbesar;
  return terbesar;
}

function setUrutTahun(isi, tahun, urut) {
  if (!isi.counter.tahun || typeof isi.counter.tahun !== 'object') isi.counter.tahun = {};
  const kunci = String(tahun || '');
  if (kunci) isi.counter.tahun[kunci] = Math.max(Number(isi.counter.tahun[kunci]) || 0, Number(urut) || 0);
  isi.counter.terakhir = Math.max(Number(isi.counter.terakhir) || 0, Number(urut) || 0);
}

function nomorDari(isi, surat) {
  const slot = slotDari(isi, surat.sidikJari);
  if (slot.nomor) return slot.nomor;
  if (!slot.urut || !isi.akhiran) return '';
  return sppd.susunNomor({ urut: slot.urut, awalan: isi.awalan, akhiran: isi.akhiran });
}

function ringkas(isi, surat) {
  const slot = slotDari(isi, surat.sidikJari);
  return {
    id: surat.id,
    nomor: nomorDari(isi, surat),
    urut: slot.urut || null,
    nomorDitimpa: Boolean(slot.nomor),
    tanggalBuat: surat.tanggalBuat,
    hariNama: surat.hariNama,
    berangkat: surat.berangkat,
    kembali: surat.kembali,
    hari: surat.hari,
    nama: surat.pegawai.nama,
    nip: surat.pegawai.nip,
    jabatan: surat.pegawai.jabatan,
    pangkatGolongan: surat.pegawai.pangkatGolongan,
    maksud: surat.maksud,
    tempatTujuan: surat.tempatTujuan,
    kodeKegiatan: surat.kodeKegiatan,
    kodeRekening: surat.kodeRekening,
    noBukti: surat.noBukti,
    tarif: surat.tarif,
    pph23: surat.pph23,
    sidikJari: surat.sidikJari
  };
}

function idBaru(npsn) {
  const acak = Math.random().toString(36).slice(2, 8);
  return `SPPD-${npsn}-${Date.now().toString(36)}-${acak}`;
}

/** Daftar surat tersimpan, urut nomor (urut keluaran). */
function daftar(npsn) {
  const isi = baca(npsn);
  return isi.surat
    .map(s => ringkas(isi, s))
    .sort((a, b) => (a.urut || 0) - (b.urut || 0));
}

function ambil(npsn, id) {
  const cari = bersih(id);
  if (!cari) return null;
  const isi = baca(npsn);
  const surat = isi.surat.find(s => s.id === cari);
  return surat ? { ...ringkas(isi, surat), pegawai: surat.pegawai, waktu: surat.waktu, awalan: isi.awalan, akhiran: isi.akhiran } : null;
}

/**
 * Nomor yang AKAN dipakai kalau record ini disimpan — untuk ditampilkan di layar.
 * Tidak mengubah berkas: `urut` yang belum ada hanya diusulkan dari counter tahun yang sesuai.
 */
function nomorUntuk(npsn, butir, opsi = {}) {
  const isi = baca(npsn);
  const akhiran = bersih(opsi.akhiran) || isi.akhiran;
  const sidik = sppd.sidikJariNomor(butir);
  const tahun = tahunDariSidik(sidik);
  const slot = slotDari(isi, sidik);
  const urut = slot.urut || urutTahun(isi, tahun) + 1;
  const nomorManual = bersih(opsi.nomorManual);
  const nomor = nomorManual || slot.nomor
    || (akhiran ? sppd.susunNomor({ urut, awalan: isi.awalan, akhiran }) : '');
  return {
    sidikJari: sidik, urut, nomor,
    sidikJariTersimpan: Boolean(slot.urut || slot.nomor),
    ditimpa: Boolean(slot.nomor)
  };
}

/**
 * Simpan satu surat (tombol SIMPAN). Tanpa `id` → record baru; dengan `id` → perbarui.
 *
 * ⚠️ Nomor bisa BERUBAH saat menyunting: kalau TANGGAL / KODE KEGIATAN / KODE REKENING diubah,
 * tiga kuncinya jadi berbeda ⇒ surat itu masuk ke nomor lain (sesuai jawaban pemilik butir 6).
 *
 * @returns {{ surat: object, ringkasan: object, baru: boolean, nomorBaru: boolean }}
 */
function nomorUntukBatch(npsn, items, opsi = {}) {
  const isi = baca(npsn);
  const akhiranDefault = bersih(opsi.akhiran) || isi.akhiran;
  const virtual = new Map();
  const tahunBerikutnya = new Map();
  const hasil = [];
  for (const item of (Array.isArray(items) ? items : [])) {
    const butir = item && item.butir ? item.butir : {};
    const sidik = sppd.sidikJariNomor(butir);
    const tahun = tahunDariSidik(sidik);
    const akhiran = bersih(item && item.akhiran) || bersih(item && item.identitas && item.identitas.akhiran) || akhiranDefault;
    const slotTersimpan = slotDari(isi, sidik);
    const slotVirtual = virtual.get(sidik);
    let urut = slotTersimpan.urut || (slotVirtual && slotVirtual.urut);
    if (!urut) {
      urut = (tahunBerikutnya.get(tahun) || urutTahun(isi, tahun)) + 1;
      tahunBerikutnya.set(tahun, urut);
    }
    const manual = bersih(item && item.nomorManual);
    let nomor = manual || slotTersimpan.nomor || (slotVirtual && slotVirtual.nomor);
    if (!nomor && akhiran) nomor = sppd.susunNomor({ urut, awalan: isi.awalan, akhiran });
    if (!slotTersimpan.urut) virtual.set(sidik, { urut, nomor });
    if (!tahunBerikutnya.has(tahun) || tahunBerikutnya.get(tahun) < urut) tahunBerikutnya.set(tahun, urut);
    const manualNumber = manual ? angkaDariNomor(manual) : null;
    if (manualNumber && manualNumber > (tahunBerikutnya.get(tahun) || 0)) tahunBerikutnya.set(tahun, manualNumber);
    hasil.push({ sidikJari: sidik, urut, nomor, sidikJariTersimpan: Boolean(slotTersimpan.urut || slotTersimpan.nomor), ditimpa: Boolean(slotTersimpan.nomor || manual) });
  }
  return hasil;
}

function simpan(npsn, butir, opsi = {}) {
  const sah = npsnSah(npsn);
  const isi = baca(sah);
  const record = sppd.rapikanSurat(butir, { referensiKegiatan: opsi.referensiKegiatan });

  const id = bersih(opsi.id || (butir && butir.id));
  const indeks = id ? isi.surat.findIndex(s => s.id === id) : -1;
  if (indeks < 0 && isi.surat.length >= MAKS_SURAT) {
    throw galat(`Jumlah surat SPPD sudah mencapai batas ${MAKS_SURAT}.`, 400, 'SPPD_TERLALU_BANYAK');
  }

  // Akhiran nomor diambil dari identitas sekolah; kalau berubah, seluruh nomor ikut menyesuaikan.
  const akhiran = bersih(opsi.akhiran) || isi.akhiran;
  if (akhiran) isi.akhiran = akhiran;
  if (bersih(opsi.awalan)) isi.awalan = bersih(opsi.awalan);

  const slotLama = indeks >= 0 ? slotDari(isi, isi.surat[indeks].sidikJari) : null;
  const slot = slotDari(isi, record.sidikJari);
  const nomorBaru = !slot.urut;
  if (nomorBaru) {
    const tahun = tahunDariSidik(record.sidikJari);
    slot.urut = urutTahun(isi, tahun) + 1;
    setUrutTahun(isi, tahun, slot.urut);
  }

  // Nomor TIMPAAN pemilik (keputusan 2026-09-25: "usul otomatis, tapi bisa saya timpa").
  // Kalau diisi, ia yang menang. Angka di dalamnya (mis. `/15-`) sekaligus menyetel urut
  // supaya surat berikutnya melanjutkan dari nomor di buku surat pemilik, bukan dari hitungan sendiri.
  const nomorManual = bersih(opsi.nomorManual);
  if (nomorManual) {
    slot.nomor = nomorManual;
    const n = angkaDariNomor(nomorManual);
    if (n) {
      slot.urut = n;
      setUrutTahun(isi, tahunDariSidik(record.sidikJari), n);
    }
  }
  isi.counter.peta[record.sidikJari] = { urut: slot.urut, nomor: slot.nomor };
  const urut = slot.urut;

  const butirBaru = {
    ...record,
    id: indeks >= 0 ? id : idBaru(sah),
    createdAt: indeks >= 0 ? (isi.surat[indeks].createdAt || new Date().toISOString()) : new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (indeks >= 0) isi.surat[indeks] = butirBaru;
  else isi.surat.push(butirBaru);

  tulis(sah, isi);
  return {
    surat: butirBaru,
    ringkasan: ringkas(isi, butirBaru),
    baru: indeks < 0,
    // `nomorBaru` = benar kalau surat ini MENDAPAT nomor yang belum ada, DITIMPA pemilik,
    // atau saat disunting ia BERPINDAH nomor karena tiga kuncinya berubah. Perbandingan
    // dengan slot lama hanya berlaku untuk penyuntingan (`indeks >= 0`) — pada record baru
    // `slotLama` bernilai null, dan tanpa penjagaan ini semua record baru akan dilaporkan
    // "nomorBaru" (cacat yang pernah lolos ke uji).
    nomorBaru: nomorBaru || Boolean(nomorManual) || (indeks >= 0 && !!slotLama && slotLama.urut !== urut)
  };
}

function hapus(npsn, id) {
  const cari = bersih(id);
  if (!cari) return false;
  const isi = baca(npsn);
  const sebelum = isi.surat.length;
  isi.surat = isi.surat.filter(s => s.id !== cari);
  if (isi.surat.length === sebelum) return false;
  // `urut` sengaja TIDAK dikembalikan dalam tahun berjalan. Akibatnya nomor yang sudah
  // keluar TIDAK akan dipakai ulang untuk kunci yang berbeda; tahun berikutnya memiliki counter sendiri.
  // Kalau surat dihapus lalu dibuat ulang dengan TIGA KUNCI YANG SAMA, ia memang
  // mendapat nomor yang sama lagi — itu memang arti aturan "nomor sama bila tiga
  // kuncinya sama", bukan kekeliruan.
  tulis(npsn, isi);
  return true;
}

/** Kelompokkan surat per nomor surat — dasar pemilih pada dokumen Daftar Penerima. */
function kelompok(npsn) {
  const isi = baca(npsn);
  const peta = new Map();
  for (const s of isi.surat) {
    const kunci = ringkas(isi, s).nomor || `(tanpa nomor) ${s.sidikJari}`;
    if (!peta.has(kunci)) peta.set(kunci, { nomor: kunci, urut: slotDari(isi, s.sidikJari).urut || null, sidikJari: s.sidikJari, surat: [] });
    peta.get(kunci).surat.push(ringkas(isi, s));
  }
  return [...peta.values()]
    .map(g => ({ ...g, jumlah: g.surat.length }))
    .sort((a, b) => (a.urut || 0) - (b.urut || 0));
}

/**
 * Isi dokumen "Daftar Penerima Uang Harian" untuk SATU nomor surat.
 * Jawaban pemilik butir D: menampilkan SEMUA orang yang nomor suratnya sama.
 * Uang harian tiap orang dihitung dengan lama perjalanannya sendiri (`lib/sppd.js`).
 */
function penerimaSemua(npsn) {
  return kelompok(npsn)
    .filter(g => g.jumlah > 0 && !String(g.nomor).startsWith('(tanpa nomor)'))
    .map(g => penerimaUntuk(npsn, g.nomor));
}

function penerimaUntuk(npsn, nomor) {
  const cari = bersih(nomor);
  const isi = baca(npsn);
  const cocok = isi.surat.filter(s => bersih(ringkas(isi, s).nomor) === cari);
  if (!cocok.length) return { nomor: cari, baris: [], jumlah: null, surat: [] };

  const hasil = sppd.susunDaftarPenerima(cocok.map(s => ({
    nama: s.pegawai.nama,
    nip: s.pegawai.nip,
    jabatan: s.pegawai.jabatan,
    pangkatGolongan: s.pegawai.pangkatGolongan,
    noBukti: nomorDari(isi, s),
    tarif: s.tarif,
    pph23: s.pph23,
    hari: s.hari
  })));

  return {
    nomor: cari,
    baris: hasil.baris,
    jumlah: hasil.jumlah,
    surat: cocok.map(s => ringkas(isi, s))
  };
}

/**
 * Data siap cetak untuk tiga dokumen (SPPD · Surat Tugas · Laporan).
 * `identitas` = identitas sekolah dari profil (nama, npsn, alamat, kepala, nip kepala, kecamatan, dst).
 */
function dokumen(npsn, id, identitas = {}) {
  const isi = baca(npsn);
  const surat = isi.surat.find(s => s.id === bersih(id));
  if (!surat) return null;
  const r = ringkas(isi, surat);
  return {
    surat: { ...r, pegawai: surat.pegawai, waktu: surat.waktu, pph23: surat.pph23 },
    identitas: {
      nama: bersih(identitas.nama),
      npsn: bersih(identitas.npsn) || isi.npsn,
      alamat: bersih(identitas.alamat),
      kecamatan: bersih(identitas.kecamatan),
      kabupaten: bersih(identitas.kabupaten),
      namaKepala: bersih(identitas.namaKepala),
      nipKepala: bersih(identitas.nipKepala),
      instansi: bersih(identitas.instansi) || 'Dinas Pendidikan dan Kebudayaan',
      upt: bersih(identitas.upt) || 'Satuan Pendidikan Formal'
    },
    lama: sppd.lamaPerjalanan({ berangkat: surat.berangkat, kembali: surat.kembali }),
    lampiran: {
      tanggalPanjang: sppd.tanggalPanjang(surat.tanggalBuat),
      berangkatPanjang: sppd.tanggalPanjang(surat.berangkat),
      kembaliPanjang: sppd.tanggalPanjang(surat.kembali)
    }
  };
}

module.exports = {
  AKAR,
  MAKS_SURAT,
  npsnSah,
  baca,
  daftar,
  ambil,
  nomorUntuk,
  nomorUntukBatch,
  simpan,
  hapus,
  kelompok,
  penerimaUntuk,
  penerimaSemua,
  dokumen
};
