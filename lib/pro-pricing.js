'use strict';

/*
 * HARGA PRO — satu-satunya sumber angka.
 *
 * Dipakai server (jumlah yang dikirim ke Midtrans) dan dipakai tes. JANGAN menulis
 * angka harga di tempat lain, supaya tidak pernah ada dua angka yang berbeda.
 *
 * Dasarnya:
 *   - keputusan 86 (2026-09-16) : PRO tahunan Rp149.900 · PRO bulanan Rp14.900
 *   - keputusan 45              : masa berlaku PRO 12 bulan
 *   - permintaan pemilik 2026-09-22 : "ubah menjadi 1 tahun saja tidak menampilkan free
 *     dan bulanan" → paket BULANAN TIDAK LAGI DIJUAL. Angkanya tetap disimpan di berkas ini
 *     sebagai catatan sejarah, dan ditandai `dijual: false` supaya tidak dipakai tanpa sengaja.
 *   - permintaan pemilik 2026-09-22 : harga "belum termasuk pajak" → PAJAK DITAMBAHKAN.
 *
 * ⚠️ TARIF PAJAK HARUS DIKONFIRMASI PEMILIK SEBELUM UANG SUNGGUHAN MASUK.
 *    Yang gua temukan (hasil pencarian, bukan ingatan):
 *      · pajak.go.id (resmi, 2025-09-19) — kenaikan PPN 11% → 12% TIDAK berlaku umum;
 *        yang 12% hanya untuk barang/jasa mewah, dan tidak ada kenaikan baru pada 2026.
 *      · satu sumber sekunder (2026-08-05) justru menulis tarif umum 2026 = 12%.
 *    Karena itu nilai di bawah memakai **0,11** (tarif efektif menurut sumber resmi),
 *    dan angkanya MUDAH DIUBAH di satu tempat ini begitu pemilik memutuskan.
 */

const PRO_PRICE_DPP = 149900;     // harga sebelum pajak (keputusan 86)
const PRO_PERIOD_MONTHS = 12;     // keputusan 45
const PRO_TAX_RATE = 0.11;        // ⚠️ lihat catatan di atas — 0,11 atau 0,12?
const PRO_TAX_LABEL = 'PPN';

// Paket bulanan DIPERTAHANKAN hanya sebagai catatan; TIDAK dijual (permintaan 2026-09-22).
const PRO_MONTHLY_LEGACY = { harga: 14900, dijual: false, alasan: 'pemilik: tampilkan tahunan saja' };

function bulatkanRupiah(nilai) {
  const n = Number(nilai);
  if (!Number.isFinite(n) || n < 0) throw new Error('PRO_AMOUNT_INVALID');
  return Math.round(n);
}

/**
 * Hitungan tagihan PRO tahunan.
 * Mengembalikan angka yang dipakai di halaman (tampilan) SEKALIGUS yang dikirim ke Midtrans.
 * `gross` WAJIB bilangan bulat rupiah — Midtrans menolak pecahan sen.
 */
function hitungTagihan({ tahun = 1, taxRate = PRO_TAX_RATE } = {}) {
  const jumlahTahun = Math.max(1, Math.floor(Number(tahun) || 1));
  const dpp = bulatkanRupiah(PRO_PRICE_DPP * jumlahTahun);
  const rate = Number(taxRate);
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) throw new Error('PRO_TAX_RATE_INVALID');
  const pajak = bulatkanRupiah(dpp * rate);
  return {
    dpp,
    tahun: jumlahTahun,
    bulan: jumlahTahun * PRO_PERIOD_MONTHS,
    taxRate: rate,
    pajak,
    gross: dpp + pajak,
    keteranganPajak: PRO_TAX_LABEL + ' ' + (rate * 100).toFixed(0) + '%'
  };
}

/** Angka yang benar-benar dikirim ke Midtrans. */
function jumlahDibayar() {
  return hitungTagihan().gross;
}

module.exports = {
  PRO_PRICE_DPP,
  PRO_PERIOD_MONTHS,
  PRO_TAX_RATE,
  PRO_TAX_LABEL,
  PRO_MONTHLY_LEGACY,
  hitungTagihan,
  jumlahDibayar
};
