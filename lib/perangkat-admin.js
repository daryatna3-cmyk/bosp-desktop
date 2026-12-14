/* PERANGKAT ADMIN — persetujuan perangkat sekolah, sisi laptop kecamatan.
 *
 * KENAPA MODUL INI ADA
 * Sekolah menukar kode aktivasi jadi token perangkat lewat `aktivasi-sekolah`.
 * Perangkat baru lahir berstatus MENUNGGU, dan selama belum disetujui setiap
 * kiriman ditolak (PERANGKAT_MENUNGGU). Tanpa layar ini, persetujuan hanya bisa
 * dilakukan lewat dasbor Supabase — pemilik tidak bisa membereskannya sendiri
 * dari aplikasi.
 *
 * KENAPA LEWAT EDGE FUNCTION, BUKAN TABEL LANGSUNG
 * Tabel `perangkat_sekolah` ada di Supabase; aplikasi desktop hanya punya
 * SQLite lokal (lib/db-local.js). Membacanya langsung butuh service_role, dan
 * kunci itu tidak boleh ikut terpasang. Jadi jalurnya sama seperti sekolah:
 * HTTP ke Edge Function yang sudah ada, dengan anon key + kunci admin.
 *
 * Kunci admin TIDAK ditanam di kode. Ia dibaca dari BOSP_KUNCI_ADMIN di .env
 * laptop kecamatan, dan harus sama dengan secret yang dipasang di Supabase.
 * Kalau belum diisi, modul ini melapor dengan jelas, bukan gagal diam-diam.
 *
 * Cakupan: daftar perangkat disaring ulang oleh pemanggil (server.js) memakai
 * sekolah yang benar-benar ada di kecamatan akun itu. Edge Function sendiri
 * tidak tahu siapa pemanggilnya.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const FILE_CONFIG = path.join(__dirname, '..', 'config', 'supabase-publik.json');
const BATAS_WAKTU_MS = 30000;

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

function kunciAdmin() {
  return String(process.env.BOSP_KUNCI_ADMIN || '').trim();
}

/** Apakah persetujuan perangkat bisa dipakai di mesin ini. */
function siap() {
  try {
    konfigurasi();
  } catch (e) {
    return { siap: false, alasan: e.message };
  }
  if (!kunciAdmin()) {
    return {
      siap: false,
      /* Kalimat ini yang dibaca admin saat kartu Perangkat Sekolah gagal dimuat.
       * Sejak 2026-12-14 isiannya ada di dalam aplikasi (Pengaturan → Kunci Admin
       * Server), jadi jangan menyuruh orang menyunting .env atau memasang
       * variabel Windows — dua jalan lama itu tetap berlaku, tapi bukan yang
       * pertama harus ditempuh. */
      alasan: 'Kunci admin server (BOSP_KUNCI_ADMIN) belum diisi di laptop ini. Buka Pengaturan → Kunci Admin Server, tempel kuncinya, lalu coba lagi.',
    };
  }
  return { siap: true, alasan: null };
}

async function panggilFungsi(badan) {
  const { url, anonKey } = konfigurasi();
  const kunci = kunciAdmin();
  if (!kunci) throw new Error('BOSP_KUNCI_ADMIN belum diisi di .env laptop ini.');

  const pembatal = new AbortController();
  const jam = setTimeout(() => pembatal.abort(), BATAS_WAKTU_MS);
  let res;
  try {
    res = await fetch(url + '/functions/v1/aktivasi-sekolah', {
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
      throw new Error('Server tidak menjawab dalam 30 detik. Periksa koneksi internet.');
    }
    throw new Error('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : 'gagal jaringan'));
  }
  clearTimeout(jam);

  const teks = await res.text();
  let isi = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = null; }

  if (!isi || typeof isi !== 'object') {
    if (res.status === 404) {
      throw new Error('Fungsi "aktivasi-sekolah" belum ada di server. Deploy dulu dengan supabase functions deploy aktivasi-sekolah --no-verify-jwt.');
    }
    throw new Error('Jawaban server tidak dikenali (HTTP ' + res.status + ').');
  }
  if (!res.ok || isi.ok === false) {
    const galat = new Error(String(isi.alasan || 'Permintaan ditolak server.'));
    galat.status = res.status;
    throw galat;
  }
  return isi;
}

/** Daftar perangkat. Tanpa `npsn`, server mengirim 200 baris terbaru. */
async function daftar({ npsn = null } = {}) {
  const n = String(npsn == null ? '' : npsn).replace(/\D/g, '');
  const hasil = await panggilFungsi({ aksi: 'daftar-perangkat', npsn: n || null });
  const baris = Array.isArray(hasil.perangkat) ? hasil.perangkat : [];
  return baris.map(r => ({
    id: String(r.id || ''),
    npsn: String(r.npsn || '').trim(),
    status: String(r.status || '').toUpperCase(),
    sidik: r.sidik || '',
    dibuat_pada: r.dibuat_pada || null,
    disetujui_pada: r.disetujui_pada || null,
    terakhir_lihat: r.terakhir_lihat || null,
  })).filter(r => r.id && r.npsn);
}

/** Setujui satu perangkat berdasarkan id. */
async function setujui({ id } = {}) {
  const bersih = String(id || '').trim();
  if (!bersih) throw new Error('Id perangkat wajib diisi.');
  const hasil = await panggilFungsi({ aksi: 'setujui', id: bersih });
  return { diubah: Number(hasil.diubah || hasil.jumlah || 0) };
}

/** Setujui SEMUA perangkat yang masih MENUNGGU, sekali klik.
 *
 *  Dipakai alat pembuat kode aktivasi (keputusan pemilik 2026-12-10: persetujuan
 *  perangkat hanya di alat itu, bukan di layar admin aplikasi).
 *
 *  DUA JALUR, dan yang kedua yang bikin tombolnya tetap hidup hari ini:
 *   1. Aksi `setujui-semua` — satu permintaan untuk seluruh antrean. Ini yang
 *      paling murah, TAPI hanya ada kalau Edge Function sudah dideploy ulang.
 *   2. Kalau server belum mengenal aksi itu, antreannya dibereskan satu per satu
 *      memakai aksi `setujui` yang sudah lama terpasang. Hasilnya sama, hanya
 *      butuh beberapa permintaan.
 *
 *  Kenapa tidak menunggu deploy saja: tombol yang cuma menampilkan "deploy dulu"
 *  adalah tombol mati. Pemilik perlu membereskan antrean sekarang, dan jalur
 *  per-perangkat sudah ada di server sejak awal.
 *
 *  Mengembalikan jumlah baris yang berubah; 0 + kosong:true berarti antrean
 *  memang kosong. `cara` menyebut jalur mana yang dipakai supaya alat bisa
 *  mengatakannya apa adanya. */
async function setujuiSemua() {
  const semua = await daftar();
  const menunggu = semua.filter((p) => p.status === 'MENUNGGU');
  if (!menunggu.length) return { diubah: 0, kosong: true, cara: '' };

  try {
    const hasil = await panggilFungsi({ aksi: 'setujui-semua' });
    return { diubah: Number(hasil.diubah || 0), cara: 'massal', kosong: false };
  } catch (e) {
    /* Hanya "aksi tidak dikenal" yang dialihkan ke jalur per-perangkat. Galat
     * lain (kunci salah, jaringan putus, server 5xx) tetap dilempar: menutupinya
     * dengan percobaan satu-satu hanya akan menyembunyikan masalah sebenarnya. */
    const pesan = String((e && e.message) || '');
    if (!/aksi tidak dikenal/i.test(pesan)) throw e;

    let diubah = 0;
    const gagal = [];
    for (const p of menunggu) {
      try {
        diubah += (await setujui({ id: p.id })).diubah;
      } catch (_) {
        gagal.push(p.id);
      }
    }
    return { diubah, gagal: gagal.length, cara: 'per-perangkat', kosong: false };
  }
}

/** Cabut satu perangkat. Token yang dicabut langsung berhenti berlaku. */
async function cabut({ id } = {}) {
  const bersih = String(id || '').trim();
  if (!bersih) throw new Error('Id perangkat wajib diisi.');
  const hasil = await panggilFungsi({ aksi: 'cabut', id: bersih });
  return { diubah: Number(hasil.diubah || hasil.jumlah || 0) };
}

/** Hapus baris perangkat yang MENUNGGU atau DICABUT.
 *  Perangkat AKTIF selalu ditolak server — cabut dulu. Dipakai untuk membersihkan
 *  perangkat yang salah daftar (atau sisa uji) supaya tidak menumpuk di daftar.
 *
 *  Butuh Edge Function `aktivasi-sekolah` yang sudah memuat aksi "hapus". Bila
 *  server belum diperbarui, galatnya diterjemahkan supaya jelas apa yang kurang
 *  — bukan sekadar "Aksi tidak dikenal". */
async function hapus({ id } = {}) {
  const bersih = String(id || '').trim();
  if (!bersih) throw new Error('Id perangkat wajib diisi.');
  try {
    const hasil = await panggilFungsi({ aksi: 'hapus', id: bersih });
    return { dihapus: Number(hasil.dihapus || 0) };
  } catch (e) {
    if (/aksi tidak dikenal/i.test(String(e && e.message))) {
      const galat = new Error(
        'Server belum memuat aksi "hapus". Deploy dulu: '
        + 'supabase functions deploy aktivasi-sekolah --no-verify-jwt'
      );
      galat.belumDideploy = true;
      throw galat;
    }
    throw e;
  }
}

module.exports = { siap, daftar, setujui, setujuiSemua, cabut, hapus };
