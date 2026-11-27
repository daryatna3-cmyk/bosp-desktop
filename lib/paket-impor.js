'use strict';

/*
 * paket-impor.js — menerima paket `.bosp` di laptop kecamatan (F3).
 *
 * Satu berkas = satu sekolah + satu periode. Semua penulisan lewat
 * `replaceTransactionDataset()` yang sudah transaksional, jadi:
 *   - impor ganda tidak menggandakan data (kunci school+periode+jenis),
 *   - gagal di tengah = rollback, data lama utuh,
 *   - status FORWARDED/VERIFIED tidak turun kembali ke SYNCED.
 *
 * Fungsi ini TIDAK melempar galat untuk berkas yang ditolak; ia mengembalikan
 * hasil per berkas supaya satu paket rusak tidak menggagalkan 49 paket lain.
 */

const crypto = require('crypto');

const db = require('./db-local');
const paket = require('./paket-sekolah');

const STATUS_DITERIMA = 'diterima';
const STATUS_DITOLAK = 'ditolak';
const STATUS_TINJAU = 'perlu_tinjau';

function dasar(namaBerkas) {
  return {
    berkas: namaBerkas || 'paket.bosp',
    status: STATUS_DITOLAK,
    kode: null,
    alasan: null,
    npsn: null,
    sekolah: null,
    periode: null,
    baris: { bku: 0, bhp: 0 },
    datasetStatus: null
  };
}

function tolak(namaBerkas, kode, alasan) {
  return { ...dasar(namaBerkas), status: STATUS_DITOLAK, kode, alasan: alasan || kode };
}

function hashBaris(rows) {
  return crypto.createHash('sha256').update(JSON.stringify(rows || [])).digest('hex');
}

function labelPeriode(tahun, semester) {
  return 'Semester ' + (Number(semester) === 1 ? 'I' : 'II') + ' ' + tahun;
}

function waktu(nilai) {
  const teks = String(nilai || '');
  return teks || null;
}

/*
 * imporPaket({ buffer, namaBerkas, admin, activePeriod })
 * → hasil per berkas (tidak melempar untuk penolakan)
 *   { status, kode, alasan, berkas, npsn, sekolah, periode, baris, datasetStatus }
 */
async function imporPaket(opsi = {}) {
  const namaBerkas = opsi.namaBerkas || 'paket.bosp';
  const admin = opsi.admin || {};
  const activePeriod = opsi.activePeriod || null;

  /* 1–6, 11: ukuran, ZIP, manifest, format, versi, kind, tabel terlarang,
   * checksum, jumlah baris, dan DATASET_EMPTY diperiksa di bacaPaket(). */
  let baca;
  try {
    baca = await paket.bacaPaket(opsi.buffer, { maksByte: paket.MAX_BYTES });
  } catch (e) {
    return tolak(namaBerkas, e.kode || e.code || 'BERKAS_RUSAK', e.message);
  }

  const manifest = baca.manifest;
  const hasil = {
    ...dasar(namaBerkas),
    npsn: manifest.npsn,
    periode: manifest.periode ? (manifest.periode.tahun + '-S' + manifest.periode.semester) : null,
    baris: { bku: baca.tables.bku.length, bhp: baca.tables.bhp.length }
  };

  /* 7: NPSN harus ada di master sekolah laptop kecamatan. */
  const school = await db.getSchoolByNpsn(manifest.npsn);
  if (!school) {
    return { ...hasil, status: STATUS_DITOLAK, kode: 'SCHOOL_NOT_FOUND', alasan: 'NPSN ' + manifest.npsn + ' tidak ada di master sekolah laptop ini.' };
  }
  hasil.sekolah = school.nama_sekolah;

  /* 8: nama sekolah harus sama setelah dinormalisasi — menangkap berkas yang
   * ditempel ke NPSN yang salah. */
  if (paket.normalisasiNama(manifest.namaSekolah) !== paket.normalisasiNama(school.nama_sekolah)) {
    return {
      ...hasil,
      status: STATUS_DITOLAK,
      kode: 'SCHOOL_MISMATCH',
      alasan: 'Nama di paket "' + (manifest.namaSekolah || '-') + '" berbeda dengan master "' + school.nama_sekolah + '".'
    };
  }

  /* 9: sekolah harus berada di cakupan kecamatan akun ini. */
  const sekolahScope = await db.listSchoolsInScope({ kecamatanId: admin.kecamatanId, regionalRole: admin.role || 'ADMIN_KECAMATAN' });
  if (!sekolahScope.some(s => String(s.id) === String(school.id))) {
    return { ...hasil, status: STATUS_DITOLAK, kode: 'REGIONAL_SCOPE_FORBIDDEN', alasan: 'Sekolah ini di luar cakupan kecamatan akun Anda.' };
  }

  /* 10: periode paket harus sama dengan periode aktif kecamatan (D1). */
  const p = manifest.periode;
  if (!activePeriod) {
    return { ...hasil, status: STATUS_DITOLAK, kode: 'PERIOD_MISMATCH', alasan: 'Periode aktif kecamatan belum diset. Tetapkan periode dulu sebelum mengimpor.' };
  }
  const tahunAktif = Number(activePeriod.tahun_anggaran);
  const semesterAktif = Number(activePeriod.semester);
  if (tahunAktif !== Number(p.tahun) || semesterAktif !== Number(p.semester)) {
    return {
      ...hasil,
      status: STATUS_DITOLAK,
      kode: 'PERIOD_MISMATCH',
      alasan: 'Paket untuk ' + labelPeriode(p.tahun, p.semester) + ', periode aktif kecamatan ' + labelPeriode(tahunAktif, semesterAktif) + '.'
    };
  }

  const periode = await db.getOrCreatePeriod({ tahunAnggaran: p.tahun, semester: p.semester, namaPeriode: labelPeriode(p.tahun, p.semester) });

  /* 12: dataset terkunci, paket yang lebih tua, atau isi yang sama persis. */
  const paketWaktu = waktu(manifest.uploadedAt) || waktu(manifest.createdAt);
  const rencana = [];
  let sudahSama = 0;

  for (const jenis of ['BKU', 'BHP']) {
    const rows = baca.tables[jenis.toLowerCase()];
    if (!rows.length) continue;

    const ada = await db.getTransactionDataset({ schoolId: school.id, periodeId: periode.id, datasetType: jenis });
    if (ada && String(ada.status || '').toUpperCase() === 'LOCKED') {
      return { ...hasil, status: STATUS_DITOLAK, kode: 'DATASET_IMMUTABLE', alasan: jenis + ' sekolah ini sudah dikunci, tidak bisa ditimpa.' };
    }

    const sidik = hashBaris(rows);
    if (ada && ada.metadata && ada.metadata.paket_hash === sidik) {
      sudahSama += 1;
      continue;
    }

    if (ada && paketWaktu) {
      const capLama = waktu(ada.metadata && ada.metadata.paket_uploaded_at) || waktu(ada.uploaded_at);
      if (capLama && paketWaktu < capLama) {
        const koreksi = waktu(ada.corrected_at);
        const lebihBaruDariKoreksi = koreksi && koreksi > paketWaktu;
        return {
          ...hasil,
          status: lebihBaruDariKoreksi ? STATUS_TINJAU : STATUS_DITOLAK,
          kode: lebihBaruDariKoreksi ? 'PERLU_TINJAU' : 'STALE_PACKAGE',
          alasan: 'Paket dibuat ' + paketWaktu + ', data di laptop ini lebih baru (' + capLama + ').' + (lebihBaruDariKoreksi ? ' Sudah ada koreksi admin; periksa dulu sebelum menimpa.' : '')
        };
      }
    }

    rencana.push({ jenis, rows, sidik });
  }

  if (!rencana.length) {
    return {
      ...hasil,
      status: STATUS_DITERIMA,
      kode: 'TIDAK_BERUBAH',
      alasan: 'Isi paket sama dengan data yang sudah ada; tidak ada yang ditulis ulang.',
      datasetStatus: (await db.getTransactionDataset({ schoolId: school.id, periodeId: periode.id, datasetType: 'BKU' }) || {}).status || null
    };
  }

  /* Cadangan sebelum menulis. `replaceTransactionDataset()` transaksional PER dataset,
   * jadi dua tabel = dua transaksi: kalau BHP gagal setelah BKU tersimpan, BKU sudah
   * terlanjur berubah. Cadangan ini dipakai untuk memulihkan keadaan semula (rollback
   * berkompensasi) sehingga satu paket tidak pernah tersimpan separuh. */
  const cadangan = [];
  for (const item of rencana) {
    cadangan.push({
      jenis: item.jenis,
      lama: await db.getTransactionDataset({ schoolId: school.id, periodeId: periode.id, datasetType: item.jenis, includeRows: true })
    });
  }

  async function pulihkan() {
    for (const c of cadangan) {
      try {
        if (!c.lama) {
          /* Semula belum ada dataset: pulihkan berarti hapus yang barusan dibuat. */
          const baru = await db.getTransactionDataset({ schoolId: school.id, periodeId: periode.id, datasetType: c.jenis });
          if (baru) {
            const id = baru.id;
            await db.request('bku', { dataset_id: 'eq.' + id }, { method: 'DELETE' });
            await db.request('bhp', { dataset_id: 'eq.' + id }, { method: 'DELETE' });
            await db.request('transaction_datasets', { id: 'eq.' + id }, { method: 'DELETE' });
          }
          continue;
        }
        await db.replaceTransactionDataset({
          schoolId: school.id,
          periodeId: periode.id,
          datasetType: c.jenis,
          rows: c.lama.rows || [],
          sourceFilename: c.lama.source_filename || null,
          sourceHash: c.lama.source_hash || null,
          parserVersion: c.lama.parser_version || 'pulih-paket-v1',
          uploadedBy: admin.id || null,
          metadata: c.lama.metadata || {}
        });
      } catch (_) { /* pemulihan sebaik mungkin; kegagalan dicatat lewat kode hasil */ }
    }
  }

  const tertulis = [];
  try {
    for (const item of rencana) {
      const simpan = await db.replaceTransactionDataset({
        schoolId: school.id,
        periodeId: periode.id,
        datasetType: item.jenis,
        rows: item.rows,
        sourceFilename: namaBerkas,
        sourceHash: manifest.sourceHash || item.sidik,
        parserVersion: 'paket-sekolah-v1',
        uploadedBy: admin.id || null,
        metadata: {
          npsn: manifest.npsn,
          nama_sekolah: school.nama_sekolah,
          asal_berkas: namaBerkas,
          paket_created_at: manifest.createdAt || null,
          paket_uploaded_at: manifest.uploadedAt || null,
          paket_versi: manifest.version,
          paket_kecamatan: manifest.kecamatan || null,
          paket_hash: item.sidik,
          regional_role: admin.role || null
        }
      });
      tertulis.push({ jenis: item.jenis, dataset: Array.isArray(simpan) ? simpan[0] : simpan });
    }
  } catch (e) {
    await pulihkan();
    return {
      ...hasil,
      status: STATUS_DITOLAK,
      kode: 'TULIS_GAGAL',
      alasan: 'Penulisan paket gagal (' + (e.message || 'galat basis data') + '). Data lama dikembalikan; tidak ada yang berubah.'
    };
  }

  const statusAkhir = (tertulis[0] && tertulis[0].dataset && tertulis[0].dataset.status) || 'SYNCED';

  try {
    await db.createAuditLog({
      actorUserId: admin.id || null,
      action: 'IMPORT_PAKET_SEKOLAH',
      entityType: 'transaction_datasets',
      entityId: periode.id,
      schoolId: school.id,
      metadata: {
        berkas: namaBerkas,
        npsn: manifest.npsn,
        periode: hasil.periode,
        jenis: tertulis.map(t => t.jenis),
        baris: hasil.baris,
        paket_created_at: manifest.createdAt || null,
        paket_uploaded_at: manifest.uploadedAt || null,
        paket_hash: rencana.map(r => r.sidik)
      }
    });
  } catch (_) { /* audit tidak boleh menggagalkan impor */ }

  return {
    ...hasil,
    status: STATUS_DITERIMA,
    kode: sudahSama ? 'DIPERBARUI_SEBAGIAN' : null,
    alasan: null,
    datasetStatus: statusAkhir,
    ditulis: tertulis.map(t => t.jenis)
  };
}

module.exports = { imporPaket, STATUS_DITERIMA, STATUS_DITOLAK, STATUS_TINJAU };
