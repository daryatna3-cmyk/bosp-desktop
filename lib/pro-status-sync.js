'use strict';

/*
 * MENARIK STATUS PRO DARI SUPABASE SAAT ONLINE.
 *
 * Kenapa perlu: aktivasi PRO lewat pembayaran Midtrans terjadi di server Supabase
 * (Edge Function), sedangkan aplikasi desktop membaca status paket dari basis data
 * LOKAL. Tanpa penarikan ini, sekolah yang sudah membayar tetap terlihat FREE saat
 * memakai aplikasi — keluhan yang justru mau dihindari.
 *
 * Aturan yang dipegang:
 *   - Tidak pernah menjadi syarat. Kalau jaringan mati atau URL belum diatur, fungsi
 *     ini diam saja dan aplikasi tetap jalan dengan status yang tersimpan lokal.
 *   - HANYA MENAIKKAN, tidak pernah menurunkan. Kode aktivasi luring (KODE) tidak
 *     pernah tercatat di Supabase, jadi jawaban "FREE" dari server tidak boleh
 *     menghapus PRO yang sah diberikan lewat kode.
 *   - Tidak menyimpan kunci apa pun. Fungsi server hanya membalas plan + pro_until.
 *
 * URL fungsi diatur lewat BOSP_PRO_STATUS_URL, mis.
 *   https://<project-ref>.supabase.co/functions/v1/pro-status
 * Sengaja tidak ditanam di kode supaya project bisa diganti tanpa membangun ulang.
 */

const supabase = require('./db-local.js');

const TIMEOUT_MS = 4000;

function urlFungsi() {
  return String(process.env.BOSP_PRO_STATUS_URL || '').trim();
}

function aktif() {
  return Boolean(urlFungsi());
}

/** Membaca status dari server. Mengembalikan null kalau tidak bisa — bukan melempar. */
async function tarikStatus(npsn) {
  const bersih = String(npsn || '').replace(/[^0-9]/g, '');
  const url = urlFungsi();
  if (!url || !bersih) return null;
  const pengawas = new AbortController();
  const jam = setTimeout(() => pengawas.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url + '?npsn=' + encodeURIComponent(bersih), {
      signal: pengawas.signal,
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (!data || data.ok !== true || data.akun === false) return null;
    return { plan: data.plan === 'PRO' ? 'PRO' : 'FREE', proUntil: data.proUntil || null, aktif: Boolean(data.aktif) };
  } catch (_) {
    return null;
  } finally {
    clearTimeout(jam);
  }
}

/**
 * Menarik status lalu menuliskannya ke basis data lokal bila memang lebih tinggi.
 * Mengembalikan { diperbarui, plan, proUntil } atau null kalau tidak ada yang dikerjakan.
 */
async function selaraskan(npsn) {
  const remote = await tarikStatus(npsn);
  if (!remote) return null;

  const sekolah = await supabase.getSchoolByNpsn(String(npsn || '').trim()).catch(() => null);
  if (!sekolah) return null;

  const rows = await supabase.request('users', {
    school_id: 'eq.' + sekolah.id,
    select: 'id,subscription_plan,pro_until',
    limit: '1'
  }).catch(() => null);
  const akun = Array.isArray(rows) ? rows[0] : null;
  if (!akun) return null;

  const lokal = akun.pro_until ? new Date(akun.pro_until) : null;
  const jarak = remote.proUntil ? new Date(remote.proUntil) : null;
  const lokalSah = Boolean(lokal && !Number.isNaN(lokal.getTime()));
  const jarakSah = Boolean(jarak && !Number.isNaN(jarak.getTime()));

  // Hanya bila tanggal server benar-benar lebih akhir. Tanggal lokal yang lebih akhir
  // (mis. dari kode aktivasi luring) tidak boleh dipendekkan.
  const perluNaik = jarakSah && (!lokalSah || jarak.getTime() > lokal.getTime());
  if (!perluNaik) return { diperbarui: false, plan: akun.subscription_plan || 'FREE', proUntil: akun.pro_until || null };

  await supabase.request('users', { school_id: 'eq.' + sekolah.id }, {
    method: 'PATCH',
    body: { subscription_plan: remote.plan, pro_until: jarak.toISOString() }
  });

  return { diperbarui: true, plan: remote.plan, proUntil: jarak.toISOString() };
}

/** Versi "tembak dan lupakan" untuk dipanggil dari rute login/pendaftaran. */
function selaraskanLatar(npsn) {
  selaraskan(npsn).catch(error => {
    console.error('[pro-status-sync]', (error && error.message) || error);
  });
}

module.exports = { aktif, urlFungsi, tarikStatus, selaraskan, selaraskanLatar };
