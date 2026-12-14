/* TARIK SEKOLAH — mengambil data sekolah dari server ke laptop kecamatan.
 *
 * KENAPA INI ADA
 * `server.js` memakai lib/db-local.js: basis data aplikasi ini adalah SQLite di
 * komputer sendiri. Data yang dikirim sekolah berakhir di Supabase, dan tidak
 * ada satu pun jalur yang membawanya turun. Tanpa modul ini, panel Kelengkapan
 * Paket dan tombol Teruskan di tab Impor tidak akan pernah berisi.
 *
 * KENAPA LEWAT EDGE FUNCTION
 * RLS menolak anon key, dan service_role tidak boleh ikut terpasang. Jadi
 * pembacaan dilakukan Edge Function `admin-tarik-sekolah` yang memegang
 * service_role dan memeriksa BOSP_KUNCI_ADMIN.
 *
 * YANG TIDAK DILAKUKAN MODUL INI
 *   * Tidak membuat sekolah, periode, atau akun baru. NPSN yang tidak ada di
 *     master lokal hanya dilaporkan dan dilewati.
 *   * Tidak menulis dataset kosong — itu akan menghapus data sekolah di laptop.
 *   * Tidak menyentuh dataset yang dikunci (replaceTransactionDataset menolak).
 */
'use strict';

const fs = require('fs');
const path = require('path');

const db = require('./db-local');

const FILE_CONFIG = path.join(__dirname, '..', 'config', 'supabase-publik.json');
const BATAS_WAKTU_MS = 120000;
const MAKS_SEKOLAH = 80;

function konfigurasi() {
  let isi;
  try {
    isi = JSON.parse(fs.readFileSync(FILE_CONFIG, 'utf8'));
  } catch (_) {
    throw new Error('config/supabase-publik.json tidak terbaca.');
  }
  const url = String(isi.url || '').replace(/\/+$/, '');
  const anonKey = String(isi.anonKey || '').trim();
  if (!url || !anonKey) throw new Error('config/supabase-publik.json belum lengkap (url / anonKey).');
  return { url, anonKey };
}

function siap() {
  try {
    konfigurasi();
  } catch (e) {
    return { siap: false, alasan: e.message };
  }
  if (!String(process.env.BOSP_KUNCI_ADMIN || '').trim()) {
    return {
      siap: false,
      /* Sama dengan lib/perangkat-admin.js: arahkan ke isian di aplikasi, bukan
       * ke .env. Variabel BOSP_KUNCI_ADMIN yang sudah terpasang tetap dibaca. */
      alasan: 'Kunci admin server (BOSP_KUNCI_ADMIN) belum diisi di laptop ini. Buka Pengaturan → Kunci Admin Server, tempel kuncinya, lalu coba lagi.',
    };
  }
  return { siap: true, alasan: null };
}

async function panggilFungsi(badan) {
  const { url, anonKey } = konfigurasi();
  const kunci = String(process.env.BOSP_KUNCI_ADMIN || '').trim();
  if (!kunci) throw new Error('BOSP_KUNCI_ADMIN belum diisi di .env laptop ini.');

  const pembatal = new AbortController();
  const jam = setTimeout(() => pembatal.abort(), BATAS_WAKTU_MS);
  let res;
  try {
    res = await fetch(url + '/functions/v1/admin-tarik-sekolah', {
      method: 'POST',
      signal: pembatal.signal,
      headers: {
        apikey: anonKey,
        Authorization: 'Bearer ' + anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...badan, kunci }),
    });
  } catch (e) {
    clearTimeout(jam);
    if (e && e.name === 'AbortError') {
      throw new Error('Server tidak menjawab dalam 2 menit. Coba lagi atau perkecil jumlah sekolah.');
    }
    throw new Error('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : 'gagal jaringan'));
  }
  clearTimeout(jam);

  const teks = await res.text();
  let isi = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = null; }

  if (!isi || typeof isi !== 'object') {
    if (res.status === 404) {
      throw new Error('Fungsi "admin-tarik-sekolah" belum ada di server. Deploy dulu dengan supabase functions deploy admin-tarik-sekolah --no-verify-jwt.');
    }
    throw new Error('Jawaban server tidak dikenali (HTTP ' + res.status + ').');
  }
  if (!res.ok || isi.ok === false) {
    const galat = new Error(String(isi.alasan || 'Permintaan ditolak server.'));
    galat.kodeAlasan = isi.kodeAlasan || null;
    galat.status = res.status;
    throw galat;
  }
  return isi;
}

/** Ambil data dari server. Tidak menulis apa pun ke basis data lokal. */
async function tarik({ tahun, semester, npsn = [] } = {}) {
  const t = Number(tahun);
  const s = Number(semester);
  if (!Number.isInteger(t) || t < 2000 || t > 2100) throw new Error('Tahun anggaran tidak sah.');
  if (s !== 1 && s !== 2) throw new Error('Semester harus 1 atau 2.');

  const daftar = [...new Set((Array.isArray(npsn) ? npsn : [])
    .map(v => String(v == null ? '' : v).replace(/\D/g, ''))
    .filter(Boolean))];
  if (!daftar.length) throw new Error('Tidak ada NPSN untuk ditarik.');
  if (daftar.length > MAKS_SEKOLAH) throw new Error('Maksimal ' + MAKS_SEKOLAH + ' sekolah per tarikan.');

  return panggilFungsi({ tahun: t, semester: s, npsn: daftar });
}

/**
 * Simpan hasil `tarik()` ke basis data lokal lewat jalur yang sudah dipakai
 * impor paket. Mengembalikan ringkasan; tidak melempar untuk sekolah yang
 * dilewati supaya satu NPSN bermasalah tidak membatalkan seluruh tarikan.
 */
async function simpanLokal(data, { userId = null } = {}) {
  const periodeServer = data && data.periode ? data.periode : null;
  if (!periodeServer) throw new Error('Server tidak mengirim periode.');

  const periode = await db.getOrCreatePeriod({
    tahunAnggaran: Number(periodeServer.tahun_anggaran),
    semester: Number(periodeServer.semester),
    namaPeriode: periodeServer.nama_periode || ('Periode ' + periodeServer.tahun_anggaran + '-S' + periodeServer.semester)
  });

  const hasil = {
    periode: { id: periode.id, tahun: Number(periodeServer.tahun_anggaran), semester: Number(periodeServer.semester) },
    sekolah: 0,
    ditulis: 0,
    statusDibawa: 0,
    baris: { bku: 0, bhp: 0 },
    dilewati: Array.isArray(data.dilewati) ? [...data.dilewati] : [],
    gagal: [],
    dipotong: Boolean(data.dipotong)
  };

  for (const item of Array.isArray(data.sekolah) ? data.sekolah : []) {
    const npsn = String(item.npsn || '').replace(/\D/g, '');
    if (!npsn) continue;

    /* Sekolah harus sudah ada di master lokal. Tarikan tidak pernah membuat
     * sekolah baru: kalau master kecamatan belum memuat NPSN ini, itu masalah
     * data yang harus dibereskan admin, bukan ditambal diam-diam. */
    const sekolah = await db.getSchoolByNpsn(npsn);
    if (!sekolah) {
      hasil.dilewati.push({ npsn, alasan: 'NPSN tidak ada di master sekolah laptop ini.' });
      continue;
    }

    let terpakai = false;
    for (const ds of Array.isArray(item.datasets) ? item.datasets : []) {
      const jenis = String(ds.dataset_type || '').toUpperCase();
      if (jenis !== 'BKU' && jenis !== 'BHP') continue;
      const baris = Array.isArray(ds.rows) ? ds.rows : [];
      /* Dataset kosong tidak ditulis: replaceTransactionDataset menghapus lalu
       * menulis, jadi baris kosong = menghapus data sekolah di laptop ini. */
      if (!baris.length) continue;

      try {
        await db.replaceTransactionDataset({
          schoolId: sekolah.id,
          periodeId: periode.id,
          datasetType: jenis,
          rows: baris,
          sourceFilename: ds.source_filename || null,
          sourceHash: ds.source_hash || null,
          parserVersion: ds.parser_version || 'tarik-server-v1',
          uploadedBy: userId,
          metadata: {
            ...(ds.metadata && typeof ds.metadata === 'object' ? ds.metadata : {}),
            asal: 'tarik-server',
            ditarik_pada: new Date().toISOString(),
            server_uploaded_at: ds.uploaded_at || null
          }
        });
        hasil.ditulis += 1;
        hasil.baris[jenis.toLowerCase()] += baris.length;
        terpakai = true;

        /* Status di server ikut dibawa turun. replaceTransactionDataset selalu
         * menulis SYNCED untuk dataset baru, jadi tanpa langkah ini dataset yang
         * sudah LOCKED di pusat akan terlihat SYNCED di laptop kecamatan — dan
         * tombol "Teruskan" bisa mencoba meneruskan data yang sudah dikunci.
         * Hanya naik status yang dikerjakan; SYNCED dibiarkan apa adanya. */
        const statusServer = String(ds.status || '').toUpperCase();
        if (['FORWARDED', 'VERIFIED', 'LOCKED'].includes(statusServer)) {
          const tersimpan = await db.getTransactionDataset({
            schoolId: sekolah.id, periodeId: periode.id, datasetType: jenis
          });
          if (tersimpan && String(tersimpan.status || '').toUpperCase() !== statusServer) {
            const tambalan = { status: statusServer };
            if (statusServer === 'LOCKED') {
              tambalan.locked_at = ds.updated_at || new Date().toISOString();
            } else if (statusServer === 'VERIFIED') {
              tambalan.verified_at = ds.updated_at || new Date().toISOString();
            } else {
              tambalan.forwarded_at = ds.updated_at || new Date().toISOString();
            }
            await db.request('transaction_datasets', { id: 'eq.' + tersimpan.id }, {
              method: 'PATCH', body: tambalan
            });
            hasil.statusDibawa = (hasil.statusDibawa || 0) + 1;
          }
        }
      } catch (e) {
        hasil.gagal.push({ npsn, jenis, alasan: e.message });
      }
    }
    if (terpakai) hasil.sekolah += 1;
  }

  return hasil;
}

module.exports = { siap, tarik, simpanLokal, MAKS_SEKOLAH };
