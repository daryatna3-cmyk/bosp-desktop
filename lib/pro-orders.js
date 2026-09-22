'use strict';

/*
 * PESANAN & AKTIVASI PRO — lapisan basis data (kerangka Midtrans).
 *
 * Sengaja ditaruh di lib/ dan BUKAN di server.js: berkas itu zona beku, jadi makin sedikit
 * baris yang perlu disentuh di sana, makin kecil risikonya. server.js hanya memanggil
 * pungsi-pungsi di sini.
 *
 * Dasarnya:
 *   - keputusan 45  : masa berlaku PRO 12 bulan
 *   - keputusan 68  : setelah pembayaran masuk, akun AKUN SEKOLAH menjadi PRO
 *   - keputusan 90  : diuji dengan simulator Midtrans lebih dulu
 *   - tabel pro_orders dibuat oleh supabase/phase7-pro-orders.sql (dijalankan pemilik 2026-09-22)
 *
 * AKTIVASI TIDAK DIKERJAKAN DI SINI SENDIRI. Selalu lewat activate_pro() yang sudah ada
 * (dibuat pada phase6) — supaya TIDAK ADA DUA JALUR yang bisa saling menyimpang.
 */

const supabase = require('./supabase.js');

const TABEL = 'pro_orders';

/** Pungsi activate_pro() dari phase6 — satu-satunya jalur aktivasi. */
async function aktifkanPro(userId, months = 12) {
  const id = String(userId || '').trim();
  if (!id) throw new Error('PRO_USER_REQUIRED');
  const jumlahBulan = Math.max(1, Math.floor(Number(months) || 12));
  return supabase.request('rpc/activate_pro', {}, {
    method: 'POST',
    body: { p_user_id: id, p_months: jumlahBulan },
    prefer: 'return=representation'
  });
}

/**
 * Jembatan identitas: sesi akun sekolah TIDAK selalu punya id pengguna basis data
 * (keputusan pemilik 2026-09-20 — jatah kuota pun dilewati karena hal yang sama).
 * Karena itu id dicari lewat jalur yang sama seperti lapisan lain: npsn → schools → users.
 * Tidak ada jalur identitas baru yang dibuat di sini.
 */
async function konteksSekolah(npsn) {
  const wanted = String(npsn || '').trim();
  if (!wanted) return { school: null, akun: null };
  const school = await supabase.getSchoolByNpsn(wanted).catch(() => null);
  if (!school) return { school: null, akun: null };
  const akun = await supabase.getSchoolUserBySchoolId(school.id).catch(() => null);
  return { school, akun };
}

/** Status PRO sebuah akun (dibaca dari kolom yang dibuat phase6). */
async function statusAkun(userId) {
  const id = String(userId || '').trim();
  if (!id) return null;
  const rows = await supabase.request('users', {
    select: 'subscription_plan,pro_until',
    id: `eq.${id}`,
    limit: '1'
  });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return null;
  const sampai = row.pro_until ? new Date(row.pro_until) : null;
  const aktif = Boolean(sampai && sampai.getTime() > Date.now());
  return {
    plan: aktif ? (row.subscription_plan || 'PRO') : 'FREE',
    proUntil: row.pro_until || null,
    aktif,
    // Masa berlaku PRO juga hanya berlaku bila kolomnya belum lewat — kolom yang ada
    // sejak phase6 ditegakkan di sini, bukan cuma dipercaya.
    ditandaiPro: Boolean(row.subscription_plan && row.subscription_plan !== 'FREE')
  };
}

/** Status PRO untuk sebuah sesi (dipakai /api/auth/me dan halaman paket). */
async function statusUntukSesi(user) {
  const npsn = String((user && user.npsn) || '').trim();
  if (!npsn) return null;
  const { school, akun } = await konteksSekolah(npsn);
  if (!akun) {
    // Akun sekolah ini belum terhubung ke basis data. Dinyatakan apa adanya, tidak disembunyikan.
    return { terhubung: false, plan: 'FREE', proUntil: null, aktif: false };
  }
  const status = await statusAkun(akun.id);
  return Object.assign({ terhubung: true, userId: akun.id, schoolId: school.id }, status || { plan: 'FREE', proUntil: null, aktif: false });
}

async function buatPesanan(values = {}) {
  const rows = await supabase.request(TABEL, {}, {
    method: 'POST',
    body: values,
    prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function ambilPesanan(orderId) {
  const id = String(orderId || '').trim();
  if (!id) return null;
  const rows = await supabase.request(TABEL, {
    select: '*',
    order_id: `eq.${id}`,
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function perbaruiPesanan(orderId, values = {}) {
  const id = String(orderId || '').trim();
  if (!id) throw new Error('PRO_ORDER_ID_REQUIRED');
  const rows = await supabase.request(TABEL, { order_id: `eq.${id}` }, {
    method: 'PATCH',
    body: Object.assign({}, values, { updated_at: new Date().toISOString() }),
    prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

/** Riwayat pesanan satu sekolah (untuk halaman paket). */
async function daftarPesananSekolah(schoolId, limit = 10) {
  const id = String(schoolId || '').trim();
  if (!id) return [];
  const rows = await supabase.request(TABEL, {
    select: 'order_id,status,amount_dpp,amount_tax,amount_gross,period_months,payment_type,created_at,paid_at,pro_until_after',
    school_id: `eq.${id}`,
    order: 'created_at.desc',
    limit: String(Math.max(1, Math.min(50, Number(limit) || 10)))
  });
  return Array.isArray(rows) ? rows : [];
}

/**
 * Catatan audit untuk pembayaran. Dibungkus di sini supaya server.js (zona beku) tidak
 * perlu menambah impor apa pun hanya untuk mencatat. Kegagalan mencatat TIDAK boleh
 * menggagalkan notifikasi yang sudah sah.
 */
async function catatAudit(values = {}) {
  try {
    return await supabase.createAuditLog(values);
  } catch (_) {
    return null;
  }
}

module.exports = {
  aktifkanPro,
  catatAudit,
  konteksSekolah,
  statusAkun,
  statusUntukSesi,
  buatPesanan,
  ambilPesanan,
  perbaruiPesanan,
  daftarPesananSekolah
};
