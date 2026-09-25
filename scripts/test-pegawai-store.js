'use strict';

/**
 * UJI KONTRAK — PENYIMPANAN DAFTAR PEGAWAI (`lib/pegawai-store.js`)
 *
 * Dijalankan:  node scripts/test-pegawai-store.js
 *
 * Yang dikunci uji ini:
 *  - isi benar-benar TERSIMPAN ke diska (dibaca ulang dari berkas, bukan dari ingatan proses);
 *  - NPSN tidak sah ditolak, termasuk percobaan keluar folder lewat `../`;
 *  - baris kosong pada pengisian manual dilewati, tetapi baris berisi tanpa nama DITOLAK
 *    beserta nomor barisnya;
 *  - Kepala & Bendahara dari profil sekolah ikut di depan TANPA menjadi entri dobel;
 *  - berkas rusak tidak menjatuhkan aplikasi (dimulai kosong, bukan melempar).
 *
 * Uji ini memakai folder data SEMENTARA, jadi tidak pernah menyentuh data asli sekolah.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

// PENTING: di sebagian shell Windows, TEMP/TMP menunjuk ke AKAR PROYEK, jadi `os.tmpdir()`
// bisa mengembalikan folder proyek itu sendiri. Folder uji diberi awalan `bosp-uji-` dan
// sudah didaftarkan di `.gitignore`, supaya kalau uji gagal di tengah tidak ada sampah
// yang ikut ter-commit.
const DIR_UJI = path.join(os.tmpdir(), `bosp-uji-pegawai-${process.pid}-${Date.now()}`);
process.env.BOSP_PEGAWAI_DIR = DIR_UJI;

const store = require('../lib/pegawai-store');

const NPSN = '20233250';
let lulus = 0;
let gagal = 0;

function cek(nama, syarat, keterangan) {
  if (syarat) { lulus += 1; console.log(`  OK    ${nama}`); }
  else { gagal += 1; console.log(`  GAGAL ${nama}${keterangan ? ` — ${keterangan}` : ''}`); }
}

/** Jalankan fungsi, kembalikan galatnya (atau null). Dipakai untuk menguji penolakan. */
function galatDari(fn) {
  try { fn(); return null; } catch (e) { return e; }
}

const berkas = (npsn) => path.join(DIR_UJI, `${npsn}.json`);

console.log('=== UJI KONTRAK: lib/pegawai-store.js ===');
console.log(`folder uji: ${DIR_UJI}`);
console.log('');

/* ---------- 1. sekolah tanpa berkas ---------- */
console.log('-- baca awal --');
cek('sekolah tanpa berkas → kosong', store.daftar(NPSN).length === 0);
cek('daftar() mengembalikan array', Array.isArray(store.daftar(NPSN)));

/* ---------- 2. simpan & benar-benar tersimpan ---------- */
console.log('-- simpan --');
const t1 = store.simpan(NPSN, { nama: 'HERYANTI,  S.Pd', nip: '198504052021212003', golongan: 'PPPK', jabatan: 'Guru' });
cek('simpan baru → baru=true', t1.baru === true);
cek('id dibuat otomatis berawalan PEG-', /^PEG-/.test(t1.pegawai.id || ''), t1.pegawai.id);
cek('nama dirapikan (spasi ganda dirapatkan)', t1.pegawai.nama === 'HERYANTI, S.Pd', t1.pegawai.nama);
cek('berkas sungguh dibuat di diska', fs.existsSync(berkas(NPSN)));
cek('dibaca ulang dari diska → 1 pegawai', store.daftar(NPSN).length === 1);

const t2 = store.simpan(NPSN, { nama: 'SUPRIYADI', jabatan: 'Penjaga Sekolah' });
cek('simpan kedua → jumlah 2', store.daftar(NPSN).length === 2);
cek('simpan kedua → baru=true', t2.baru === true);

/* ---------- 3. perbarui baris yang sama ---------- */
console.log('-- perbarui --');
// Catatan penting: `simpan()` MENGGANTI SELURUH baris, bukan menambal. Jadi pemanggil
// (halaman/modal) wajib mengirim baris yang lengkap — kalau `nip` tidak dikirim, NIP
// yang lama ikut terhapus. Uji ini sengaja mengirim baris lengkap seperti pemakaian nyata.
const t3 = store.simpan(NPSN, { nama: 'HERYANTI, S.Pd', nip: '198504052021212003', golongan: 'PPPK', jabatan: 'Guru Kelas' }, { id: t1.pegawai.id });
cek('perbarui → baru=false', t3.baru === false);
cek('perbarui → jumlah tetap 2', store.daftar(NPSN).length === 2);
cek('perbarui → id tidak berubah', t3.pegawai.id === t1.pegawai.id);
cek('perbarui → nilai jabatan berubah', store.ambil(NPSN, t1.pegawai.id).jabatan === 'Guru Kelas');

/* ---------- 4. validasi ---------- */
console.log('-- validasi --');
cek('nama kosong → PEGAWAI_NAMA_REQUIRED', (galatDari(() => store.simpan(NPSN, { nama: '   ' })) || {}).code === 'PEGAWAI_NAMA_REQUIRED');
cek('tanpa body → PEGAWAI_NAMA_REQUIRED', (galatDari(() => store.simpan(NPSN, undefined)) || {}).code === 'PEGAWAI_NAMA_REQUIRED');
cek('NPSN huruf → PEGAWAI_NPSN_INVALID', (galatDari(() => store.daftar('abc')) || {}).code === 'PEGAWAI_NPSN_INVALID');
cek('NPSN dengan ../ ditolak (tidak bisa keluar folder)', (galatDari(() => store.daftar('../jahat')) || {}).code === 'PEGAWAI_NPSN_INVALID');
cek('NPSN 5 angka ditolak', (galatDari(() => store.daftar('12345')) || {}).code === 'PEGAWAI_NPSN_INVALID');
cek('galat NPSN berstatus 400', (galatDari(() => store.daftar('abc')) || {}).status === 400);

console.log('-- teks dipotong di batas --');
const panjang = store.simpan(NPSN, { nama: 'X'.repeat(400) });
cek('nama dipotong ke MAKS_PANJANG', panjang.pegawai.nama.length === store.MAKS_PANJANG, String(panjang.pegawai.nama.length));
store.hapus(NPSN, panjang.pegawai.id);

/* ---------- 5. hapus & ambil ---------- */
console.log('-- hapus & ambil --');
cek('ambil(id) → dapat barisnya', store.ambil(NPSN, t2.pegawai.id) !== null);
cek('ambil(id ngawur) → null', store.ambil(NPSN, 'TIDAK-ADA') === null);
cek('hapus → true', store.hapus(NPSN, t2.pegawai.id) === true);
cek('hapus → jumlah jadi 1', store.daftar(NPSN).length === 1);
cek('hapus ulang id yang sama → false', store.hapus(NPSN, t2.pegawai.id) === false);
cek('hapus tanpa id → false', store.hapus(NPSN, '') === false);

/* ---------- 6. gantiSemua (tombol Simpan pada modal) ---------- */
console.log('-- gantiSemua --');
const g1 = store.gantiSemua(NPSN, [
  { nama: 'HERYANTI, S.Pd', nip: '198504052021212003', golongan: 'PPPK', jabatan: 'Guru Kelas' },
  { nama: '', nip: '', golongan: '', jabatan: '' },
  { nama: 'SUPRIYADI', jabatan: 'Penjaga Sekolah' }
]);
cek('baris kosong dilewati (bukan galat)', g1.dilewati === 1, String(g1.dilewati));
cek('jumlah tersimpan 2', g1.jumlah === 2 && store.daftar(NPSN).length === 2);
cek('id baris lama dipertahankan lewat NIP yang sama', store.daftar(NPSN)[0].id === t1.pegawai.id);

const galatBaris = galatDari(() => store.gantiSemua(NPSN, [
  { nama: 'BENAR' },
  { nama: '', nip: '999' }
]));
cek('baris berisi tanpa nama → PEGAWAI_NAMA_REQUIRED', (galatBaris || {}).code === 'PEGAWAI_NAMA_REQUIRED');
cek('galat menyebut nomor barisnya', /Baris 2/.test((galatBaris || {}).message || ''), (galatBaris || {}).message);

const g2 = store.gantiSemua(NPSN, []);
cek('daftar kosong → mengosongkan (0 pegawai)', g2.jumlah === 0 && store.daftar(NPSN).length === 0);

/* ---------- 7. aktif:false dipertahankan ---------- */
console.log('-- status aktif --');
const nonaktif = store.simpan(NPSN, { nama: 'PENSIUNAN', aktif: false });
cek('aktif:false tersimpan apa adanya', store.ambil(NPSN, nonaktif.pegawai.id).aktif === false);

/* ---------- 8. Kepala & Bendahara dari profil ---------- */
console.log('-- gabung dengan profil sekolah --');
cek('profil kosong → daftar apa adanya', store.gabungDenganProfil(store.daftar(NPSN), {}).length === 1);

const gab = store.gabungDenganProfil(store.daftar(NPSN), {
  namaKepala: 'DYAN NUR GUNAWAN, S.Pd', nipKepala: '198410262014101002',
  namaBendahara: 'KOKOM KOMALASARI, S.Pd.I', nipBendahara: '198504052021212013'
});
cek('kepala & bendahara ikut (total 3)', gab.length === 3, String(gab.length));
cek('Kepala Sekolah paling depan', gab[0].nama === 'DYAN NUR GUNAWAN, S.Pd' && gab[0].sumber === 'profil');
cek('Bendahara di urutan kedua', gab[1].nama === 'KOKOM KOMALASARI, S.Pd.I' && gab[1].jabatan === 'Bendahara');
cek('pegawai sekolah tetap ikut di belakang', gab[2].nama === 'PENSIUNAN');
cek('id baris profil ditandai (tidak bertabrakan dengan id sekolah)', gab[0].id === 'profil-kepala' && gab[1].id === 'profil-bendahara');

const dobel = store.gabungDenganProfil(
  [{ id: 'x', nama: 'DYAN NUR GUNAWAN, S.Pd', nip: '198410262014101002', golongan: '', jabatan: 'Kepala Sekolah', aktif: true, sumber: 'sekolah' }],
  { namaKepala: 'DYAN NUR GUNAWAN, S.Pd', nipKepala: '198410262014101002' }
);
cek('tidak dobel kalau NIP-nya sudah ada di daftar', dobel.length === 1, String(dobel.length));

const dobelNama = store.gabungDenganProfil(
  [{ id: 'y', nama: 'KOKOM KOMALASARI, S.Pd.I', nip: '', golongan: '', jabatan: 'Bendahara', aktif: true, sumber: 'sekolah' }],
  { namaBendahara: 'kokom komalasari, s.pd.i' }
);
cek('tidak dobel kalau nama sama & NIP dua-duanya kosong', dobelNama.length === 1, String(dobelNama.length));

/* ---------- 9. berkas rusak ---------- */
console.log('-- berkas rusak --');
fs.writeFileSync(berkas(NPSN), 'ini bukan json {{{', 'utf8');
cek('berkas rusak → dibaca kosong, tidak melempar', store.daftar(NPSN).length === 0);
cek('sesudah rusak, simpan tetap bisa', store.simpan(NPSN, { nama: 'PULIH' }).pegawai.nama === 'PULIH');

/* ---------- 10. tulis atomik ---------- */
console.log('-- tulis atomik --');
cek('tidak meninggalkan berkas .tmp', !fs.existsSync(`${berkas(NPSN)}.tmp`));

/* ---------- bersihkan ---------- */
fs.rmSync(DIR_UJI, { recursive: true, force: true });

console.log('');
console.log(`LULUS: ${lulus}   GAGAL: ${gagal}`);
process.exitCode = gagal === 0 ? 0 : 1;
