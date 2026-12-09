'use strict';

/*
 * paket-ekspor.js — menyusun paket `.bosp` untuk satu sekolah, satu periode (F2).
 *
 * Alur: baca dataset BKU/BHP yang sudah tersinkron di `bosp.db` lokal, rapikan
 * barisnya ke bentuk kanonik (tanpa id internal, tanpa jejak pengguna), lalu
 * serahkan ke lib/paket-sekolah.js untuk dibungkus jadi ZIP + manifest.
 *
 * Tidak ada jaringan dan tidak ada kredensial di sini.
 */

const db = require('./db-local');
const paket = require('./paket-sekolah');

const STATUS_TERBACA = ['SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'];

/* Kolom yang boleh keluar dari basis data. Semua id internal (id, dataset_id,
 * school_id, created_by, updated_by) sengaja dibuang: kalau ikut, id dari laptop
 * sekolah bisa bentrok dengan id di laptop kecamatan. */
const KOLOM_BKU = ['tanggal', 'kode_kegiatan', 'kode_rekening', 'nomor_bukti', 'uraian', 'penerimaan', 'pengeluaran', 'saldo', 'source_row'];
const KOLOM_BHP = ['tanggal', 'kode_kegiatan', 'kode_rekening', 'nomor_bukti', 'id_barang', 'uraian', 'jumlah', 'harga_satuan', 'realisasi', 'source_row'];

function rapikan(rows, kolom) {
  return (Array.isArray(rows) ? rows : []).map(row => {
    const bersih = {};
    for (const nama of kolom) {
      const nilai = row && row[nama];
      bersih[nama] = nilai === undefined ? null : nilai;
    }
    return bersih;
  });
}

function galat(kode, pesan) {
  const e = new Error(pesan || kode);
  e.kode = kode;
  e.code = kode;
  return e;
}

function periodeDariBaris(baris) {
  return {
    id: baris.id,
    tahun: Number(baris.tahun_anggaran),
    semester: Number(baris.semester),
    nama: baris.nama_periode ||
      ('Semester ' + (Number(baris.semester) === 1 ? 'I' : 'II') + ' ' + baris.tahun_anggaran)
  };
}

/* Daftar periode yang punya dataset tersinkron — untuk pilihan di jendela ekspor. */
async function daftarPeriode(schoolId) {
  const datasets = await db.request('transaction_datasets', {
    school_id: 'eq.' + String(schoolId || ''),
    order: 'uploaded_at.desc',
    limit: '200'
  });
  const peta = new Map();
  for (const d of datasets) {
    const status = String(d.status || '').toUpperCase();
    if (!STATUS_TERBACA.includes(status)) continue;
    const kunci = String(d.periode_id || '');
    if (!kunci) continue;
    const item = peta.get(kunci) || { periodeId: kunci, jenis: [], status: [], uploadedAt: null };
    item.jenis.push(String(d.dataset_type || '').toUpperCase());
    item.status.push(status);
    const waktu = String(d.uploaded_at || d.updated_at || '');
    if (waktu && (!item.uploadedAt || waktu > item.uploadedAt)) item.uploadedAt = waktu;
    peta.set(kunci, item);
  }

  const hasil = [];
  for (const item of peta.values()) {
    const baris = (await db.request('bosp_periods', { id: 'eq.' + item.periodeId, limit: '1' }))[0];
    if (!baris) continue;
    const periode = periodeDariBaris(baris);
    const status = item.status.every(s => s === item.status[0]) ? item.status[0] : item.status.join('/');
    hasil.push({
      ...periode,
      jenis: [...new Set(item.jenis)].sort().join(' + '),
      status,
      uploadedAt: item.uploadedAt
    });
  }
  hasil.sort((a, b) => (b.tahun - a.tahun) || (b.semester - a.semester));
  return hasil;
}

/*
 * susunPaketSekolah({ schoolId, periodeId, appVersion })
 * → { buffer, manifest, namaBerkas, periode }
 */
async function susunPaketSekolah(opsi = {}) {
  const schoolId = String(opsi.schoolId || '').trim();
  if (!schoolId) throw galat('SCHOOL_SCOPE_REQUIRED', 'Sesi ini tidak terikat ke sekolah mana pun.');

  const school = await db.getSchoolById(schoolId);
  if (!school) throw galat('SCHOOL_NOT_FOUND', 'Data sekolah tidak ditemukan di master lokal.');

  let periodeId = String(opsi.periodeId || '').trim();
  if (!periodeId) {
    const daftar = await daftarPeriode(schoolId);
    if (!daftar.length) {
      throw galat('PAKET_KOSONG', 'Belum ada data tersinkron. Jalankan Sinkron dulu.');
    }
    periodeId = daftar[0].id;
  }

  const barisPeriode = (await db.request('bosp_periods', { id: 'eq.' + periodeId, limit: '1' }))[0];
  if (!barisPeriode) throw galat('PERIODE_TIDAK_DITEMUKAN', 'Periode yang dipilih tidak ada di basis data lokal.');
  const periode = periodeDariBaris(barisPeriode);

  const datasets = [];
  const bku = [];
  const bhp = [];
  let uploadedAt = '';
  let sourceHash = '';

  for (const jenis of ['BKU', 'BHP']) {
    const dataset = await db.getTransactionDataset({ schoolId, periodeId, datasetType: jenis, includeRows: true });
    if (!dataset || !Array.isArray(dataset.rows) || !dataset.rows.length) continue;

    datasets.push({
      id: dataset.id,
      dataset_type: jenis,
      status: String(dataset.status || '').toUpperCase(),
      source_filename: dataset.source_filename || null,
      source_hash: dataset.source_hash || null,
      parser_version: dataset.parser_version || null,
      uploaded_at: dataset.uploaded_at || null
    });
    if (jenis === 'BKU') bku.push(...rapikan(dataset.rows, KOLOM_BKU));
    else bhp.push(...rapikan(dataset.rows, KOLOM_BHP));

    const waktu = String(dataset.uploaded_at || '');
    if (waktu && (!uploadedAt || waktu > uploadedAt)) uploadedAt = waktu;
    if (!sourceHash && dataset.source_hash) sourceHash = String(dataset.source_hash);
  }

  if (!datasets.length) {
    throw galat('PAKET_KOSONG', 'Belum ada data BKU/BHP tersinkron untuk periode ini. Jalankan Sinkron dulu.');
  }

  const hasil = await paket.tulisPaket({
    school: {
      npsn: school.npsn,
      nama_sekolah: school.nama_sekolah,
      kecamatan: school.kecamatan && school.kecamatan.nama,
      kabupaten: school.kabupaten && school.kabupaten.nama
    },
    periode,
    datasets,
    bku,
    bhp,
    uploadedAt: uploadedAt || null,
    sourceHash,
    parserVersion: 'school-sync-v1',
    appVersion: opsi.appVersion || ''
  });

  /* `bku` dan `bhp` ikut dikembalikan supaya jalur "Kirim ke Admin" (sinkron
   * langsung) memakai baris yang PERSIS sama dengan yang masuk ke paket .bosp.
   * Kalau jalur kirim menyusun barisnya sendiri, isi cloud bisa berbeda dengan
   * isi berkas yang diunduh — perbedaan seperti itu sangat sulit dilacak. */
  return { ...hasil, periode, bku, bhp };
}

module.exports = { daftarPeriode, susunPaketSekolah, KOLOM_BKU, KOLOM_BHP, STATUS_TERBACA };
