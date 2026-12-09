/* Uji lib/sinkron-sekolah.js tanpa jaringan.
 *
 * fetch diganti tiruan yang meniru supabase/functions/aktivasi-sekolah dan
 * sinkron-sekolah. Yang dibuktikan:
 *   1. token disimpan terenkripsi, dan KODE AKTIVASI tidak ikut tersimpan;
 *   2. permintaan sinkron tidak pernah memuat school_id (server yang menentukan);
 *   3. array kosong ditolak sebelum dikirim;
 *   4. token yang ditolak server dilupakan, bukan dipakai ulang.
 *
 * Jalankan: node scripts/test-sinkron-sekolah.js
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

/* Isolasi: jangan menyentuh %APPDATA%\BOSP milik pengguna. */
const AKAR_UJI = path.join(os.tmpdir(), 'bosp-uji-sinkron-' + process.pid);
fs.mkdirSync(AKAR_UJI, { recursive: true });
process.env.BOSP_APPDATA = AKAR_UJI;

const sinkron = require(path.join(__dirname, '..', 'lib', 'sinkron-sekolah'));

const DATA_DIR = path.join(AKAR_UJI, 'data');
const BERKAS_TOKEN = path.join(DATA_DIR, 'sinkron-sekolah.bin');

let lulus = 0;
let gagal = 0;
function cek(nama, syarat) {
  if (syarat) { lulus += 1; console.log('LULUS  ' + nama); }
  else { gagal += 1; console.log('GAGAL  ' + nama); }
}

const KODE_UJI = 'D5CA552K';
let jejak = [];

global.fetch = async (url, init) => {
  const badan = JSON.parse(init.body || '{}');
  jejak.push({ url: String(url), badan });

  if (String(url).endsWith('/aktivasi-sekolah')) {
    if (badan.kode !== KODE_UJI) {
      return new Response(JSON.stringify({ ok: false, alasan: 'Kode salah', kodeAlasan: 'KODE_SALAH' }), { status: 403 });
    }
    return new Response(JSON.stringify({
      ok: true,
      status: 'AKTIF',
      token: 'a'.repeat(64),
      npsn: '20233250',
      nama_sekolah: 'SD NEGERI SIDAMEKAR',
      catatan: 'Perangkat aktif.',
    }), { status: 200 });
  }

  if (String(url).endsWith('/sinkron-sekolah')) {
    if (badan.hanyaStatus) {
      return new Response(JSON.stringify({ ok: true, status: 'AKTIF', npsn: '20233250' }), { status: 200 });
    }
    if (!Array.isArray(badan.bku) && !Array.isArray(badan.bhp)) {
      return new Response(JSON.stringify({ ok: false, alasan: 'Kosong' }), { status: 400 });
    }
    return new Response(JSON.stringify({
      ok: true,
      npsn: '20233250',
      periode: { tahun: badan.tahun, semester: badan.semester, id: 'periode-uji' },
      ditulis: { bku: (badan.bku || []).length, bhp: (badan.bhp || []).length },
    }), { status: 200 });
  }

  return new Response('{}', { status: 404 });
};

(async () => {
  /* 1. Sebelum aktivasi */
  cek('belum aktivasi: status.aktif false', sinkron.status().aktif === false);

  /* 2. Kode salah ditolak, tidak ada token tertulis */
  let tolak = null;
  try { await sinkron.aktifkan({ npsn: '20233250', kode: 'AAAAAAAA' }); } catch (e) { tolak = e; }
  cek('kode salah ditolak', Boolean(tolak) && tolak.kodeAlasan === 'KODE_SALAH');
  cek('kode salah tidak menulis berkas token', !fs.existsSync(BERKAS_TOKEN));

  /* 3. Kode bentuknya salah ditolak tanpa menghubungi server */
  jejak = [];
  let bentuk = null;
  try { await sinkron.aktifkan({ npsn: '20233250', kode: 'D5CA552' }); } catch (e) { bentuk = e; }
  cek('kode 7 karakter ditolak lokal', Boolean(bentuk) && jejak.length === 0);

  /* 4. Aktivasi benar */
  const hasil = await sinkron.aktifkan({ npsn: '20233250', kode: 'd5ca-552k' });
  cek('aktivasi mengembalikan AKTIF', hasil.status === 'AKTIF');
  cek('berkas token ada', fs.existsSync(BERKAS_TOKEN));

  /* 5. Berkas token tidak memuat token asli maupun kode aktivasi */
  const mentah = fs.readFileSync(BERKAS_TOKEN, 'utf8');
  cek('token asli tidak terbaca di berkas', !mentah.includes('a'.repeat(64)));
  cek('kode aktivasi tidak tersimpan', !mentah.toUpperCase().includes(KODE_UJI));
  cek('berkas token berformat terenkripsi v1', mentah.startsWith('v1:'));

  /* 6. status() membaca kembali token terenkripsi */
  const st = sinkron.status();
  cek('status membaca token: aktif', st.aktif === true && st.npsn === '20233250');
  cek('nama sekolah ikut tersimpan', st.namaSekolah === 'SD NEGERI SIDAMEKAR');

  /* 7. Kirim: school_id tidak boleh ikut, token harus ikut */
  jejak = [];
  const kirimHasil = await sinkron.kirim({
    tahun: 2026,
    semester: 1,
    bku: [{ uraian: 'Saldo Bank', jumlah: 1000 }],
    bhp: [],
    sumber: { nama_berkas: 'BKU.xlsx', versi_parser: 'desktop-1' },
  });
  const badanKirim = jejak[0].badan;
  cek('kirim mengirim 1 baris BKU', kirimHasil.ditulis.bku === 1);
  cek('kirim memakai token perangkat', badanKirim.token === 'a'.repeat(64));
  cek('kirim TIDAK mengirim school_id', !('school_id' in badanKirim) && !('p_school_id' in badanKirim));
  cek('kirim membawa tahun & semester', badanKirim.tahun === 2026 && badanKirim.semester === 1);

  /* 8. Array kosong ditolak di aplikasi, tanpa memanggil server */
  jejak = [];
  let kosong = null;
  try { await sinkron.kirim({ tahun: 2026, semester: 1, bku: [], bhp: [] }); } catch (e) { kosong = e; }
  cek('array kosong ditolak lokal', Boolean(kosong) && jejak.length === 0);

  /* 9. Tahun/semester tidak sah ditolak lokal */
  jejak = [];
  let periode = null;
  try { await sinkron.kirim({ tahun: 2026, semester: 3, bku: [{}] }); } catch (e) { periode = e; }
  cek('semester 3 ditolak lokal', Boolean(periode) && jejak.length === 0);

  /* 10. segarkanStatus memperbarui status dari server */
  const segar = await sinkron.segarkanStatus();
  cek('segarkanStatus melaporkan AKTIF', segar.aktif === true);

  /* 11. Token dicabut server -> token lokal dilupakan */
  global.fetch = async () => new Response(
    JSON.stringify({ ok: false, alasan: 'Token perangkat tidak dikenal.', kodeAlasan: 'TOKEN_TIDAK_DIKENAL' }),
    { status: 401 },
  );
  const dicabut = await sinkron.segarkanStatus();
  cek('token ditolak server -> status tidak aktif', dicabut.aktif === false);
  cek('token ditolak server -> berkas dihapus', !fs.existsSync(BERKAS_TOKEN));

  /* 12. Kirim setelah token hilang harus berhenti dengan pesan jelas */
  let tanpaToken = null;
  try { await sinkron.kirim({ tahun: 2026, semester: 1, bku: [{}] }); } catch (e) { tanpaToken = e; }
  cek('kirim tanpa token ditolak', Boolean(tanpaToken) && /belum diaktifkan/i.test(tanpaToken.message));

  /* 13. Enkripsi bolak-balik */
  const pesan = 'rahasia-' + Date.now();
  cek('enkripsi/dekripsi bolak-balik', sinkron._dekripsi(sinkron._enkripsi(pesan)) === pesan);
  cek('enkripsi dua kali hasilnya beda (IV acak)', sinkron._enkripsi(pesan) !== sinkron._enkripsi(pesan));

  /* Bersihkan */
  try { fs.rmSync(AKAR_UJI, { recursive: true, force: true }); } catch (_) { /* abaikan */ }

  console.log('');
  console.log('HASIL: ' + (gagal ? 'GAGAL ' : 'LULUS ') + lulus + '/' + (lulus + gagal));
  process.exit(gagal ? 1 : 0);
})().catch((e) => {
  console.log('GAGAL TOTAL: ' + (e && e.message));
  process.exit(1);
});
