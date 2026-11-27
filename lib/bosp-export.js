'use strict';

/*
 * bosp-export.js — inti ekspor Supabase → berkas .bosp (Tahap 5).
 *
 * Dipakai scripts/ekspor-supabase.js dan diuji dengan server REST tiruan
 * (scripts/test-ekspor-mock.js), jadi tidak butuh koneksi Supabase sungguhan
 * untuk memastikan paginasi & format berkas benar.
 *
 * Sifat: hanya membaca (GET). Tidak ada INSERT/UPDATE/DELETE.
 */

const bospFile = require('./bosp-file');

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

/* Periksa & rapikan URL yang dimasukkan pengguna.
 * Yang benar: Project URL Supabase, bentuknya https://<ref>.supabase.co
 * Yang sering salah: connection string database (postgresql://...@db.<ref>...) */
function periksaUrl(input) {
  const mentah = String(input || '').trim();
  if (!mentah) {
    return { ok: false, pesan: 'URL kosong.' };
  }
  if (/^postgres(ql)?:\/\//i.test(mentah)) {
    return {
      ok: false,
      pesan: 'Itu connection string DATABASE, bukan Project URL. Ambil "Project URL" di Settings → API, bentuknya https://<kode>.supabase.co'
    };
  }
  let url;
  try {
    url = new URL(mentah);
  } catch (_) {
    return { ok: false, pesan: 'URL tidak valid. Contoh yang benar: https://abcdefghijk.supabase.co' };
  }
  const host = url.hostname.toLowerCase();
  if (host.startsWith('db.')) {
    return {
      ok: false,
      pesan: 'Itu host database (db.<kode>.supabase.co). Pakai host API: https://' + host.replace(/^db\./, '') + ' (tanpa "db.")'
    };
  }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && LOCAL_HOSTS.has(host))) {
    return { ok: false, pesan: 'Gunakan https:// (bukan ' + url.protocol + '//).' };
  }
  if (!/supabase\.(co|in)$/i.test(host) && !LOCAL_HOSTS.has(host)) {
    return { ok: false, pesan: 'Host tidak terlihat seperti project Supabase: ' + host + '. Pastikan tidak ada salah ketik.' };
  }
  const bersih = url.origin;
  return { ok: true, url: bersih };
}

function terjemahkanGalat(error) {
  const pesan = String(error && error.message || error || '');
  if (/Supabase REST 401|Invalid API key|JWT/i.test(pesan)) {
    return pesan + '\nKunci ditolak. Pastikan memakai kunci "service_role" (bukan "anon"), dan URL berasal dari project yang sama.';
  }
  if (/Supabase REST 404/.test(pesan)) {
    return pesan + '\nTabel tidak ditemukan. Kemungkinan URL menunjuk project lain, atau skema database berbeda.';
  }
  if (/ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(pesan)) {
    return pesan + '\nHost tidak bisa dihubungi. Periksa koneksi internet dan penulisan nama project.';
  }
  return pesan;
}

async function exportTables(options = {}) {
  const client = options.client;
  if (!client || typeof client.requestAllRows !== 'function') {
    throw new Error('Klien Supabase tidak mendukung pembacaan berhalaman (requestAllRows tidak tersedia).');
  }
  const daftar = Array.isArray(options.tables) && options.tables.length ? options.tables : bospFile.MIGRATION_TABLES;
  const data = {};
  for (const name of daftar) {
    let rows;
    try {
      rows = await client.requestAllRows(name, { select: '*' });
    } catch (error) {
      const error2 = new Error('Gagal membaca tabel "' + name + '": ' + terjemahkanGalat(error));
      error2.table = name;
      error2.code = 'TABEL_GAGAL_DIBACA';
      throw error2;
    }
    data[name] = Array.isArray(rows) ? rows : [];
    if (typeof options.onTable === 'function') options.onTable(name, data[name].length);
  }
  const hasil = await bospFile.writeBundle({
    outPath: options.outPath,
    tables: data,
    source: options.source || {}
  });
  return { ...hasil, counts: hasil.manifest.counts };
}

module.exports = { periksaUrl, terjemahkanGalat, exportTables, LOCAL_HOSTS };
