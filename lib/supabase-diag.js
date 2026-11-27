'use strict';

/*
 * supabase-diag.js — pemeriksa kredensial Supabase TANPA membocorkan kunci.
 *
 * Yang dilaporkan: bentuk kunci (JWT / format baru / publishable), panjang,
 * sidik jari (sha256 12 karakter pertama), klaim `role` dan `ref` di dalam JWT,
 * lalu satu permintaan uji ke tabel `kabupaten`.
 *
 * Tujuannya menjawab "kenapa 401 Invalid API key" dengan tepat:
 *   - kunci terpotong / ada spasi / ter-escape
 *   - kunci bukan service_role (mis. anon atau publishable)
 *   - kunci berasal dari project lain (ref berbeda dengan host URL)
 *   - kunci sudah di-rotate / dinonaktifkan
 */

const crypto = require('crypto');

function sidikJari(teks) {
  return crypto.createHash('sha256').update(String(teks), 'utf8').digest('hex').slice(0, 12);
}

function uraiJwt(token) {
  const bagian = String(token).split('.');
  if (bagian.length < 2) return null;
  try {
    const isi = bagian[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = Buffer.from(isi, 'base64').toString('utf8');
    const data = JSON.parse(json);
    return data && typeof data === 'object' ? data : null;
  } catch (_) {
    return null;
  }
}

function refDariUrl(url) {
  try {
    const host = new URL(String(url)).hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') return null;
    const pertama = host.split('.')[0];
    return pertama === 'db' ? host.split('.')[1] || null : pertama;
  } catch (_) {
    return null;
  }
}

function periksaKunci(kunci) {
  const nilai = String(kunci || '');
  const rapi = nilai.trim();
  const hasil = {
    panjang: rapi.length,
    adaSpasi: /\s/.test(rapi),
    adaKutip: /^["']|["']$/.test(rapi),
    sidik: rapi ? sidikJari(rapi) : null,
    // Hanya awalan (bagian publik/penanda jenis), bukan isi kunci.
    awalan: rapi ? rapi.slice(0, 6) + '…' : null,
    jenis: 'tidak dikenal',
    role: null,
    ref: null
  };
  if (!rapi) return { ...hasil, jenis: 'kosong' };
  if (rapi.startsWith('eyJ')) {
    hasil.jenis = 'JWT';
    const isi = uraiJwt(rapi);
    if (isi) {
      hasil.role = isi.role || null;
      hasil.ref = isi.ref || (typeof isi.iss === 'string' && isi.iss.includes('supabase') ? null : null);
      hasil.kedaluwarsa = isi.exp ? new Date(Number(isi.exp) * 1000).toISOString() : null;
    }
  } else if (rapi.startsWith('sb_secret_')) {
    hasil.jenis = 'secret (format baru)';
  } else if (rapi.startsWith('sb_publishable_')) {
    hasil.jenis = 'publishable (format baru)';
  } else if (/^service_role/i.test(rapi)) {
    hasil.jenis = 'label "service_role" ikut tersalin';
  }
  return hasil;
}

function saranUntuk({ kunci, urlRef, status, badan }) {
  const saran = [];
  if (!kunci.panjang) saran.push('Kunci kosong — tempel ulang kunci service_role.');
  if (kunci.adaSpasi) saran.push('Kunci mengandung spasi/baris baru. Tempel sebagai satu baris utuh.');
  if (kunci.adaKutip) saran.push('Kunci masih diapit tanda kutip. Hapus tanda kutipnya.');
  if (kunci.jenis === 'publishable (format baru)') saran.push('Itu kunci "publishable" (hanya untuk browser, dibatasi RLS). Yang dipakai ekspor adalah "service_role" atau "secret key".');
  if (kunci.jenis === 'label "service_role" ikut tersalin') saran.push('Teks "service_role" ikut tersalin. Ambil hanya kuncinya saja (dimulai eyJ... atau sb_secret_...).');
  if (kunci.jenis === 'JWT' && kunci.role && kunci.role !== 'service_role') saran.push('Klaim role di kunci ini adalah "' + kunci.role + '", bukan "service_role". Ambil kunci yang benar di Settings → API → service_role.');
  if (kunci.jenis === 'JWT' && !kunci.role) saran.push('Kunci tidak bisa dibaca sebagai JWT — kemungkinan terpotong. Salin ulang seluruh kunci.');
  if (kunci.ref && urlRef && kunci.ref !== urlRef) saran.push('Kunci berasal dari project lain (ref kunci: ' + kunci.ref + ', ref URL: ' + urlRef + '). Samakan URL dan kunci dari project yang sama.');
  if (kunci.panjang > 0 && kunci.jenis === 'JWT' && kunci.panjang < 100) saran.push('Panjang kunci hanya ' + kunci.panjang + ' karakter — JWT biasanya 200+. Kemungkinan terpotong.');
  if (status === 401 && !saran.length) saran.push('Kunci ditolak server. Kemungkinan sudah di-rotate/dinonaktifkan: buka Settings → API, salin ulang service_role.');
  if (status === 404) saran.push('Tabel tidak ditemukan: URL mungkin menunjuk project lain, atau database ini belum punya skema BOSP.');
  if (status === 0) saran.push('Tidak bisa menghubungi server: periksa internet, atau host pada URL salah.');
  if (status >= 500) saran.push('Server Supabase sedang bermasalah (status ' + status + '). Coba lagi beberapa saat.');
  if (Array.isArray(badan) && status === 200) saran.push('Kunci dan URL cocok — siap ekspor.');
  return saran;
}

async function diagnosa({ url, kunci, fetchImpl = globalThis.fetch, timeoutMs = 15000 } = {}) {
  const infoKunci = periksaKunci(kunci);
  const urlRef = refDariUrl(url);
  const hasil = { url: String(url || '').replace(/\/\/[^@]*@/, '//***@'), urlRef, kunci: infoKunci, status: 0, badan: null, saran: [] };

  if (!url || !kunci) {
    hasil.saran = ['URL dan kunci wajib diisi.'];
    return hasil;
  }

  const target = String(url).replace(/\/+$/, '') + '/rest/v1/kabupaten?select=id&limit=1';
  const pengendali = new AbortController();
  const timer = setTimeout(() => pengendali.abort(), timeoutMs);
  try {
    const res = await fetchImpl(target, {
      headers: {
        apikey: String(kunci).trim(),
        // Kunci non-JWT (sb_secret_...) tidak dikirim sebagai Bearer: PostgREST
        // membalas 401 kalau Authorization bukan JWT yang sah.
        ...(String(kunci).trim().startsWith('eyJ') ? { Authorization: 'Bearer ' + String(kunci).trim() } : {}),
        Accept: 'application/json'
      },
      signal: pengendali.signal
    });
    hasil.status = res.status;
    const teks = await res.text();
    try { hasil.badan = teks ? JSON.parse(teks) : null; } catch (_) { hasil.badan = String(teks).slice(0, 160); }
  } catch (error) {
    hasil.status = 0;
    hasil.galat = error.name === 'AbortError' ? 'waktu habis (' + timeoutMs + ' ms)' : error.message;
  } finally {
    clearTimeout(timer);
  }

  hasil.saran = saranUntuk({ kunci: infoKunci, urlRef, status: hasil.status, badan: hasil.badan });
  hasil.ok = hasil.status === 200;
  return hasil;
}

module.exports = { diagnosa, periksaKunci, refDariUrl, uraiJwt, sidikJari };
