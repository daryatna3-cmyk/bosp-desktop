'use strict';

/*
 * pro-online.js — membuat pesanan PRO lewat Edge Function (bukan lewat VPS, bukan lewat
 * kunci Midtrans yang ditanam di desktop).
 *
 * Kenapa: memilih metode pembayaran Midtrans membutuhkan transaksi Snap, dan membuat
 * transaksi Snap membutuhkan MIDTRANS_SERVER_KEY. Kunci itu tidak boleh ikut di installer.
 * Jadi desktop hanya MENGIRIM npsn + metode ke function `pro-buat-pesanan`; function yang
 * memegang kunci dan mengembalikan token + URL pembayaran. Pembayaran diselesaikan di
 * peramban, dan statusnya ditarik kembali oleh pro-status-sync.js.
 *
 * URL diatur lewat BOSP_PRO_PESANAN_URL. Kalau tidak diisi, diturunkan dari
 * BOSP_PRO_STATUS_URL supaya cukup satu variabel yang dipasang di mesin sekolah.
 *
 * Tidak ada kunci di berkas ini. Kalau URL belum diatur, aktif() bernilai false dan
 * halaman paket hanya menawarkan aktivasi kode luring — bukan tombol yang tidak bisa jalan.
 */

const TIMEOUT_MS = 15000;

function urlFungsi() {
  const langsung = String(process.env.BOSP_PRO_PESANAN_URL || '').trim();
  if (langsung) return langsung;
  const status = String(process.env.BOSP_PRO_STATUS_URL || '').trim();
  if (!status) return '';
  // .../functions/v1/pro-status  ->  .../functions/v1/pro-buat-pesanan
  return status.replace(/pro-status\/?$/, 'pro-buat-pesanan');
}

function aktif() {
  return Boolean(urlFungsi());
}

/**
 * @param {{npsn:string, metode?:string, tahun?:number}} data
 * @returns {Promise<{ok:boolean, orderId?:string, redirectUrl?:string, gross?:number, bulan?:number, pesan?:string, code?:string}>}
 */
async function buatPesanan(data = {}) {
  const url = urlFungsi();
  if (!url) return { ok: false, code: 'PRO_ONLINE_NOT_CONFIGURED', pesan: 'Pembayaran daring belum diatur di perangkat ini.' };

  const muatan = {
    npsn: String(data.npsn || '').replace(/[^0-9]/g, ''),
    tahun: Number(data.tahun) || 1
  };
  const metode = String(data.metode || '').trim();
  if (metode) muatan.metode = metode;
  /* Username ikut dikirim supaya akun sekolah yang dibuatkan server (tahap 3) memakai
   * nama akun yang dikenal sekolah, bukan tebakan. Server tetap memeriksanya sendiri
   * dan jatuh ke nama bawaan kalau bentuknya tidak layak. */
  const username = String(data.username || '').trim();
  if (username) muatan.username = username;
  const namaSekolah = String(data.namaSekolah || '').trim();
  if (namaSekolah) muatan.namaSekolah = namaSekolah;

  const pengawas = new AbortController();
  const jam = setTimeout(() => pengawas.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(muatan),
      signal: pengawas.signal
    });
    const isi = await res.json().catch(() => null);
    if (!res.ok || !isi || isi.ok !== true) {
      return {
        ok: false,
        code: (isi && isi.code) || 'PRO_ONLINE_GAGAL',
        pesan: (isi && isi.error) || ('Pembayaran gagal dibuat (HTTP ' + res.status + ').')
      };
    }
    return {
      ok: true,
      orderId: isi.orderId || null,
      redirectUrl: isi.redirectUrl || null,
      gross: isi.gross || null,
      dpp: isi.dpp || null,
      pajak: isi.pajak || null,
      bulan: isi.bulan || null,
      mode: isi.mode || null
    };
  } catch (error) {
    const putus = error && (error.name === 'AbortError' || error.name === 'TimeoutError');
    return {
      ok: false,
      code: putus ? 'PRO_ONLINE_TIMEOUT' : 'PRO_ONLINE_TIDAK_TERHUBUNG',
      pesan: putus
        ? 'Server pembayaran tidak menjawab dalam 15 detik. Coba lagi.'
        : 'Server pembayaran tidak bisa dihubungi: ' + ((error && error.message) || error)
    };
  } finally {
    clearTimeout(jam);
  }
}

/* Alamat fungsi pemeriksa/pembatal pesanan. Diturunkan dari alamat pembuatan pesanan
 * supaya tetap cukup satu variabel lingkungan di mesin sekolah. */
function urlPeriksaPesanan() {
  const dasar = urlFungsi();
  if (!dasar) return '';
  return dasar.replace(/pro-buat-pesanan\/?$/, 'pro-pesanan');
}

/**
 * Memeriksa satu pesanan ke Edge Function `pro-pesanan` (yang memegang kunci Midtrans).
 * Desktop tidak bisa menanyakan Midtrans sendiri — inilah penggantinya.
 * @param {string} orderId
 * @returns {Promise<{ok:boolean, status?:string, aktif?:boolean, proUntil?:string|null, sudahDiaktifkan?:boolean, midtrans?:string, code?:string, pesan?:string}>}
 */
async function periksaPesanan(orderId) {
  return await panggilPesanan({ aksi: 'status', orderId });
}

/**
 * Membatalkan pesanan yang masih menunggu, lewat Edge Function.
 * @param {string} orderId
 */
async function batalkanPesanan(orderId) {
  const hasil = await panggilPesanan({ aksi: 'batal', orderId });
  if (hasil.ok) return { ok: true, status: hasil.status || 'CANCELED' };
  return hasil;
}

async function panggilPesanan(muatan) {
  const url = urlPeriksaPesanan();
  if (!url) return { ok: false, code: 'PRO_ONLINE_NOT_CONFIGURED', pesan: 'Pemeriksaan pesanan belum diatur di perangkat ini.' };
  const pengawas = new AbortController();
  const jam = setTimeout(() => pengawas.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(muatan),
      signal: pengawas.signal
    });
    const isi = await res.json().catch(() => null);
    if (!isi) return { ok: false, code: 'PRO_PESANAN_TIDAK_TERBACA', pesan: 'Jawaban server tidak bisa dibaca.' };
    if (!res.ok || isi.ok !== true) {
      return {
        ok: false,
        code: isi.code || 'PRO_PESANAN_GAGAL',
        status: isi.status || null,
        pesan: isi.error || ('Pemeriksaan gagal (HTTP ' + res.status + ').')
      };
    }
    return {
      ok: true,
      status: isi.status || null,
      aktif: Boolean(isi.aktif),
      sudahDiaktifkan: Boolean(isi.sudahDiaktifkan),
      proUntil: isi.proUntil || null,
      midtrans: isi.midtrans || null,
      orderId: isi.orderId || null
    };
  } catch (error) {
    const putus = error && (error.name === 'AbortError' || error.name === 'TimeoutError');
    return {
      ok: false,
      code: putus ? 'PRO_PESANAN_TIMEOUT' : 'PRO_PESANAN_TIDAK_TERHUBUNG',
      pesan: putus ? 'Server pemeriksa tidak menjawab dalam 15 detik.' : 'Server pemeriksa tidak bisa dihubungi.'
    };
  } finally {
    clearTimeout(jam);
  }
}

module.exports = { aktif, urlFungsi, buatPesanan, periksaPesanan, batalkanPesanan };
