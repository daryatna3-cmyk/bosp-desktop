'use strict';

/*
 * cek-supabase.js — periksa URL + kunci Supabase sebelum ekspor.
 *
 *   node scripts/cek-supabase.js
 *
 * Membaca SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY dari environment.
 * Kunci TIDAK pernah dicetak utuh — hanya panjang, jenis, dan sidik jari.
 *
 * Kode keluar: 0 kalau koneksi & kunci benar, 1 kalau ada masalah.
 */

require('dotenv').config();

const { diagnosa } = require('../lib/supabase-diag');
const { periksaUrl } = require('../lib/bosp-export');

(async () => {
  const urlMentah = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  const cekUrl = periksaUrl(urlMentah);
  if (!cekUrl.ok) {
    console.error('URL bermasalah: ' + cekUrl.pesan);
    process.exitCode = 1;
    return;
  }

  const hasil = await diagnosa({ url: cekUrl.url, kunci });

  console.log('URL        : ' + hasil.url + '  (ref: ' + (hasil.urlRef || '-') + ')');
  console.log('Kunci      : jenis=' + hasil.kunci.jenis + ', panjang=' + hasil.kunci.panjang + ', awalan=' + (hasil.kunci.awalan || '-') + ', sidik=' + (hasil.kunci.sidik || '-'));
  if (hasil.kunci.role) console.log('Klaim JWT  : role=' + hasil.kunci.role + (hasil.kunci.ref ? ', ref=' + hasil.kunci.ref : ''));
  if (hasil.kunci.kedaluwarsa) console.log('Kedaluwarsa: ' + hasil.kunci.kedaluwarsa);
  console.log('Uji akses  : ' + (hasil.status || 'tidak terhubung') + (hasil.galat ? ' (' + hasil.galat + ')' : ''));
  if (hasil.status && hasil.status !== 200 && hasil.badan) {
    const teks = typeof hasil.badan === 'string' ? hasil.badan : JSON.stringify(hasil.badan);
    console.log('Pesan      : ' + teks.slice(0, 200));
  }

  if (hasil.saran.length) {
    console.log('');
    console.log('Yang perlu diperbaiki:');
    for (const s of hasil.saran) console.log('  - ' + s);
  }

  process.exitCode = hasil.ok ? 0 : 1;
})().catch(error => {
  console.error('[cek-supabase] ' + error.message);
  process.exitCode = 1;
});
