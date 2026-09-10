'use strict';
/*
 * Cache TTL sederhana untuk jalur viewer ADMIN REGIONAL (kategori R1 — performa).
 *
 * Latar: setiap perpindahan tab admin menjalankan ulang seluruh pipeline regional
 * dari nol — query daftar sekolah, query periode aktif, menarik SELURUH baris
 * transaksi semua sekolah dalam scope, lalu membaca ulang sheet DAFTAR SEKOLAH
 * dari file template. Pengukuran 2026-09-10 menunjukkan tab BKU/BHP memakan
 * ~9 detik dan hampir seluruhnya waktu server.
 *
 * Modul ini hanya menyimpan HASIL PEMBACAAN (read-only) dari tiga sumber mahal
 * itu. Logika setelahnya — termasuk penulisan ke runtime payload store — tetap
 * dijalankan setiap request supaya perilaku aplikasi tidak berubah.
 *
 * Aturan pemakaian:
 *  - Nilai yang di-cache WAJIB diperlakukan read-only. Jangan sort/splice/push
 *    ke array atau objek yang dikembalikan cache.
 *  - TTL adalah jaring pengaman; sumber utama kesegaran data adalah
 *    invalidateRegionalCache() yang dipanggil setiap kali data berubah.
 */

// TTL sengaja panjang. Kesegaran data TIDAK bergantung pada TTL, melainkan pada
// invalidateRegionalCache() yang dipanggil di 12 route yang mengubah data. TTL
// hanya jaring pengaman terakhir. Nilai pendek (semula 30 detik) membuat pindah
// tab setelah jeda sebentar selalu jatuh ke jalur lambat dan terasa berat.
const DEFAULT_TTL_MS = 5 * 60 * 1000;

const store = new Map();
const metrics = { hits: 0, misses: 0, sets: 0, invalidations: 0 };

function now() {
  return Date.now();
}

function get(key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= now()) {
    store.delete(key);
    return undefined;
  }
  return entry.value;
}

function set(key, value, ttlMs = DEFAULT_TTL_MS) {
  store.set(key, { value, expiresAt: now() + ttlMs, storedAt: now() });
  metrics.sets++;
  return value;
}

function has(key) {
  return get(key) !== undefined;
}

// Ambil dari cache; kalau tidak ada, jalankan loader lalu simpan hasilnya.
// Nilai `undefined` tidak di-cache supaya kegagalan pembacaan tidak menempel.
async function wrap(key, loader, ttlMs = DEFAULT_TTL_MS) {
  const hit = get(key);
  if (hit !== undefined) {
    metrics.hits++;
    return hit;
  }
  metrics.misses++;
  const value = await loader();
  if (value !== undefined) set(key, value, ttlMs);
  return value;
}

// Dipakai oleh SEMUA route yang mengubah data regional/sekolah.
// Mutasi jarang terjadi, jadi membersihkan seluruh cache jauh lebih aman
// daripada memilih-milih key (risiko salah pilih = data basi).
function invalidateRegionalCache(reason) {
  const size = store.size;
  store.clear();
  metrics.invalidations++;
  if (reason) metrics.lastReason = reason;
  return size;
}

function stats() {
  return { size: store.size, ...metrics, ttlMs: DEFAULT_TTL_MS };
}

function reset() {
  store.clear();
  metrics.hits = 0;
  metrics.misses = 0;
  metrics.sets = 0;
  metrics.invalidations = 0;
  delete metrics.lastReason;
}

// Kunci cache. Selalu menyertakan identitas scope supaya data satu kecamatan
// tidak pernah terbaca oleh kecamatan lain.
function scopeKey(parts) {
  return parts.map(part => String(part === null || part === undefined ? '' : part)).join('|');
}

module.exports = {
  DEFAULT_TTL_MS,
  get,
  set,
  has,
  wrap,
  invalidateRegionalCache,
  stats,
  reset,
  scopeKey
};
