'use strict';

/*
 * STATUS PRO YANG BERLAKU DI PERANGKAT INI.
 *
 * Kenapa berkas ini ada: ada DUA jalan sah menuju PRO, dan keduanya menyimpan di
 * tempat berbeda.
 *   1. Kode aktivasi luring  -> ditulis ke users/subscription_plan + pro_until di
 *      basis data LOKAL (server.js, rute /api/pro/aktivasi). Tidak pernah sampai ke
 *      Supabase, karena memang tidak perlu internet.
 *   2. Pembayaran Midtrans   -> ditulis di Supabase oleh Edge Function, lalu ditarik
 *      ke lokal oleh lib/pro-status-sync.js.
 *
 * Sebelum ini, /api/auth/me hanya bertanya ke Supabase. Akibatnya sekolah yang baru
 * mengaktifkan kode luring tetap terbaca FREE di menu dan di gerbang fitur — padahal
 * kodenya sah. Fungsi di sini menggabungkan keduanya dengan aturan HANYA MENAIKKAN:
 * tanggal berakhir yang paling jauh yang menang, dan "FREE" dari salah satu sumber
 * tidak pernah menurunkan PRO yang sah dari sumber lain.
 */

const db = require('./db-local.js');

/** Status dari basis data LOKAL. Ini yang paling dipercaya di perangkat ini. */
async function statusLokal(user) {
  const npsn = String((user && user.npsn) || '').trim();
  if (!npsn) return null;
  const sekolah = await db.getSchoolByNpsn(npsn).catch(() => null);
  if (!sekolah) return null;
  const rows = await db.request('users', {
    school_id: 'eq.' + sekolah.id,
    select: 'id,subscription_plan,pro_until',
    limit: '1'
  }).catch(() => null);
  const akun = Array.isArray(rows) ? rows[0] : null;
  if (!akun) {
    // Sekolah ada, akunnya belum. Dinyatakan apa adanya, tidak disembunyikan.
    return { terhubung: false, plan: 'FREE', proUntil: null, aktif: false, schoolId: sekolah.id, sumber: 'lokal' };
  }
  const sampai = akun.pro_until ? new Date(akun.pro_until) : null;
  const sah = Boolean(sampai && !Number.isNaN(sampai.getTime()));
  const aktif = Boolean(sah && sampai.getTime() > Date.now());
  return {
    terhubung: true,
    userId: akun.id,
    schoolId: sekolah.id,
    plan: aktif ? 'PRO' : 'FREE',
    proUntil: akun.pro_until || null,
    aktif,
    // Ditandai PRO tetapi tanggalnya sudah lewat: bukan PRO. Kolom plan saja
    // tidak cukup untuk menyatakan aktif — itu yang membuat akun kedaluwarsa
    // tampak masih PRO.
    ditandaiPro: Boolean(akun.subscription_plan && akun.subscription_plan !== 'FREE'),
    sumber: 'lokal'
  };
}

function waktu(nilai) {
  const t = nilai ? new Date(nilai).getTime() : NaN;
  return Number.isNaN(t) ? 0 : t;
}

/** Gabung dua status. Yang dipakai: tanggal berakhir paling jauh. */
function gabung(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  const aSampai = waktu(a.proUntil);
  const bSampai = waktu(b.proUntil);
  const menang = bSampai > aSampai ? b : a;
  const terhubung = a.terhubung !== false || b.terhubung !== false;
  return Object.assign({}, menang, {
    userId: menang.userId || a.userId || b.userId || null,
    schoolId: menang.schoolId || a.schoolId || b.schoolId || null,
    terhubung,
    sumber: a.sumber === 'lokal' && b.sumber === 'lokal' ? 'lokal' : 'lokal+server'
  });
}

/**
 * Status PRO yang berlaku: lokal sebagai dasar, jawaban server hanya boleh menaikkan.
 * Tidak pernah melempar — kegagalan jaringan bukan alasan menutup fitur sekolah.
 */
async function statusBerlaku(user) {
  const lokal = await statusLokal(user).catch(() => null);
  let remote = null;
  try {
    const proOrders = require('./pro-orders');
    remote = await proOrders.statusUntukSesi(user);
  } catch (_) {
    remote = null;
  }
  if (remote && remote.sumber === undefined) remote.sumber = 'server';
  return gabung(lokal, remote);
}

module.exports = { statusLokal, statusBerlaku, gabung };
