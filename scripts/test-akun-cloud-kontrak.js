'use strict';
/* Kontrak lib/akun-cloud.js — diuji tanpa jaringan: global.fetch diganti tiruan. */

process.env.SUPABASE_URL = 'https://contoh.supabase.co';
process.env.SUPABASE_ANON_KEY = 'kunci-uji';
delete process.env.BOSP_AKUN_CLOUD;

const akunCloud = require('../lib/akun-cloud');

let lulus = 0;
let gagal = 0;
function cek(nama, kondisi, catatan) {
  if (kondisi) { lulus++; console.log('OK   ' + nama); }
  else { gagal++; console.log('GAGAL ' + nama + (catatan ? '  -> ' + catatan : '')); }
}

const fetchAsli = global.fetch;
function tiru(jawaban) {
  global.fetch = async (url, opsi) => {
    if (!String(url).includes('/rest/v1/rpc/')) throw new Error('URL tak terduga: ' + url);
    if (jawaban instanceof Error) throw jawaban;
    return {
      ok: jawaban.status >= 200 && jawaban.status < 300,
      status: jawaban.status,
      text: async () => JSON.stringify(jawaban.body)
    };
  };
}

(async () => {
  cek('wasit aktif saat kunci tersedia', akunCloud.aktif() === true);

  process.env.BOSP_AKUN_CLOUD = 'mati';
  cek('BOSP_AKUN_CLOUD=mati mematikan wasit', akunCloud.aktif() === false);
  delete process.env.BOSP_AKUN_CLOUD;

  tiru({ status: 200, body: { status: 'SUDAH_ADA', npsn: '20232589', sumber: 'desktop', username: 'a@b.c', sejak: '2026-12-04T00:00:00Z' } });
  const sudah = await akunCloud.cekAkun('20232589');
  cek('cekAkun membaca SUDAH_ADA', sudah.ok && sudah.status === 'SUDAH_ADA' && sudah.username === 'a@b.c', JSON.stringify(sudah));

  tiru({ status: 200, body: { status: 'BELUM_ADA', npsn: '20232589' } });
  const belum = await akunCloud.cekAkun('20232589');
  cek('cekAkun membaca BELUM_ADA', belum.ok && belum.status === 'BELUM_ADA');

  tiru({ status: 200, body: { status: 'DIKLAIM', npsn: '20232589' } });
  const klaim = await akunCloud.klaimAkun('20232589', 'sekolah@contoh.id');
  cek('klaimAkun membaca DIKLAIM', klaim.ok && klaim.status === 'DIKLAIM');

  tiru({ status: 200, body: { status: 'SUDAH_ADA', sumber: 'web' } });
  const kalah = await akunCloud.klaimAkun('20232589', 'sekolah@contoh.id');
  cek('klaimAkun kedua ditolak (SUDAH_ADA)', kalah.ok && kalah.status === 'SUDAH_ADA' && kalah.sumber === 'web');

  const galatJaringan = new Error('getaddrinfo ENOTFOUND');
  galatJaringan.name = 'TypeError';
  tiru(galatJaringan);
  const putus = await akunCloud.cekAkun('20232589');
  cek('jaringan putus -> TANPA_INTERNET', putus.ok === false && putus.alasan === 'TANPA_INTERNET', JSON.stringify(putus));

  const batal = new Error('aborted');
  batal.name = 'AbortError';
  tiru(batal);
  const waktuHabis = await akunCloud.klaimAkun('20232589', 'x');
  cek('waktu habis -> TANPA_INTERNET', waktuHabis.ok === false && waktuHabis.alasan === 'TANPA_INTERNET');

  tiru({ status: 401, body: { message: 'permission denied' } });
  const ditolak = await akunCloud.cekAkun('20232589');
  cek('HTTP 401 -> CLOUD_GAGAL', ditolak.ok === false && ditolak.alasan === 'CLOUD_GAGAL' && ditolak.status === 401);

  tiru({ status: 200, body: { status: 'DILEPAS', baris: 1 } });
  const lepas = await akunCloud.lepasKlaim('20232589');
  cek('lepasKlaim membaca DILEPAS', lepas.ok && lepas.status === 'DILEPAS');

  /* Tanpa kunci sama sekali: wasit harus mati, bukan mencoba menembak URL kosong. */
  const urlSimpan = process.env.SUPABASE_URL;
  const kunciSimpan = process.env.SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_ANON_KEY;
  process.env.BOSP_AKUN_CLOUD = 'mati';
  cek('tanpa kunci + dimatikan -> nonaktif', akunCloud.aktif() === false);
  process.env.SUPABASE_URL = urlSimpan;
  process.env.SUPABASE_ANON_KEY = kunciSimpan;
  delete process.env.BOSP_AKUN_CLOUD;

  global.fetch = fetchAsli;
  console.log('');
  console.log('LULUS ' + lulus + ' · GAGAL ' + gagal);
  process.exitCode = gagal === 0 ? 0 : 1;
})();
