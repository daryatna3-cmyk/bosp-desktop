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

module.exports = { aktif, urlFungsi, buatPesanan };
