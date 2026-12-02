'use strict';

/**
 * UJI KONTRAK RUTE SPPD (+ penyimpanannya)
 *
 * Rute dipasang oleh `lib/sppd-routes.js`. Uji ini menyalakan Express SUNGGUHAN di port
 * acak dan memanggilnya lewat HTTP, supaya yang dibuktikan benar-benar perilaku jaringan —
 * bukan sekadar "berkasnya bisa dibaca".
 *
 * CATATAN PENTING: di aplikasi ada penjaga login GLOBAL yang membalas 401 untuk semua
 * `/api/*` sebelum routing. Karena itu 401 saja TIDAK membuktikan sebuah rute terpasang.
 * Uji ini menembus penjaga global (penjaga tiruan) supaya rute yang sah harus menjawab
 * 200 — kalau rutenya tidak terdaftar, jawabannya 404 dan uji ini gagal.
 *
 * Jalankan: node scripts/test-sppd-routes.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const DIR_UJI = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-uji-sppd-'));
process.env.BOSP_DATA_DIR = DIR_UJI;

const express = require('express');
const { pasang } = require('../lib/sppd-routes.js');

let lulus = 0;
let gagal = 0;
function cek(nama, dapat, harap) {
  const sama = JSON.stringify(dapat) === JSON.stringify(harap);
  if (sama) { lulus++; console.log(`  OK    ${nama}`); }
  else { gagal++; console.log(`  GAGAL ${nama}\n        dapat : ${JSON.stringify(dapat)}\n        harap : ${JSON.stringify(harap)}`); }
}
const cekBenar = (nama, syarat, keterangan) => {
  if (syarat) { lulus++; console.log(`  OK    ${nama}`); }
  else { gagal++; console.log(`  GAGAL ${nama}${keterangan === undefined ? '' : ` — ${keterangan}`}`); }
};

/* ── panggung: Express sungguhan dengan penjaga tiruan ──────────────────────── */
let pengguna = { role: 'SEKOLAH', npsn: '20233250', username: 'sdn-sidamekar' };
let proAktif = true;

const app = express();
app.use(express.json({ limit: '8mb' }));

pasang(app, {
  getCurrentUser: () => pengguna,
  isSchoolRole: u => Boolean(u && ['USER', 'SEKOLAH'].includes(u.role)),
  proOrders: { statusUntukSesi: async () => (proAktif ? { aktif: true, plan: 'PRO' } : { aktif: false, plan: 'FREE', proUntil: null }) }
});

const server = app.listen(0);
const port = server.address().port;

async function panggil(method, jalur, isi) {
  const opsi = { method, headers: { Accept: 'application/json' } };
  if (isi !== undefined) { opsi.headers['Content-Type'] = 'application/json'; opsi.body = JSON.stringify(isi); }
  const r = await fetch(`http://127.0.0.1:${port}${jalur}`, opsi);
  let j = null;
  try { j = await r.json(); } catch (_) { j = null; }
  return { status: r.status, j };
}

const IDENTITAS = {
  nama: 'SD NEGERI SIDAMEKAR', npsn: '20233250', alamat: 'Kp. Sidamukti Desa Wanakerta',
  kecamatan: 'Purwadadi', kabupaten: 'Subang',
  namaKepala: 'DYAN NUR GUNAWAN, S.Pd', nipKepala: '198410262014101002'
};
const PROFIL = {
  namaKepala: IDENTITAS.namaKepala, nipKepala: IDENTITAS.nipKepala,
  namaBendahara: 'KOKOM KOMALASARI, S.Pd.I', nipBendahara: '198504052021212013'
};

const SURAT = (ubah = {}) => Object.assign({
  tanggalBuat: '2024-08-12', nama: 'DYAN NUR GUNAWAN, S.Pd', nip: '198410262014101002',
  pangkatGolongan: 'Penata Muda Tk. I, III/b', jabatan: 'Kepala Sekolah',
  kodeKegiatan: '07.05.06.', kodeRekening: '5.1.02.04.01.0003', noBukti: 'BPU229',
  tempatTujuan: 'BJB', tarif: '95.000', pph23: '0'
}, ubah);

(async () => {
  console.log('=== UJI KONTRAK: rute SPPD (Express sungguhan) ===');
  console.log('folder uji: ' + DIR_UJI);
  console.log('');

  /* ── 1. penjaga akses ─────────────────────────────────────────────────────── */
  console.log('-- penjaga akses --');
  pengguna = null;
  cek('tanpa login → 401 AUTH_REQUIRED', (await panggil('GET', '/api/sppd')).j.code, 'AUTH_REQUIRED');
  cek('tanpa login → POST simpan juga 401', (await panggil('POST', '/api/sppd/simpan', {})).status, 401);

  pengguna = { role: 'KECAMATAN', npsn: '' };
  cek('admin wilayah → 403 ROLE_FORBIDDEN', (await panggil('GET', '/api/sppd')).j.code, 'ROLE_FORBIDDEN');

  pengguna = { role: 'SEKOLAH', npsn: '' };
  cek('sekolah tanpa NPSN → 403 SCHOOL_SCOPE_REQUIRED', (await panggil('GET', '/api/sppd')).j.code, 'SCHOOL_SCOPE_REQUIRED');

  /* Arahan pemilik 2026-12-03: SPPD tidak dikunci utuh untuk akun FREE — yang
   * dikunci hanya penambahan pegawai baru. Membaca daftar surat & daftar pegawai
   * harus tetap jalan supaya Kepala Sekolah & Bendahara tetap muncul. */
  pengguna = { role: 'SEKOLAH', npsn: '20233250' };
  proAktif = false;
  const tanpaPro = await panggil('GET', '/api/sppd');
  cek('akun FREE tetap bisa membaca daftar SPPD', [tanpaPro.status, tanpaPro.j.ok], [200, true]);
  const pegFree = await panggil('POST', '/api/sppd/pegawai', { profil: PROFIL });
  cek('akun FREE tetap melihat Kepala & Bendahara dari profil',
    [pegFree.status, pegFree.j.jumlah], [200, 2]);
  proAktif = true;

  /* ── 2. rute benar-benar terdaftar (200, bukan 404) ───────────────────────── */
  console.log('-- rute terdaftar --');
  const kosong = await panggil('GET', '/api/sppd');
  cek('GET /api/sppd → 200 dan ok:true', [kosong.status, kosong.j.ok], [200, true]);
  cek('daftar awal kosong', kosong.j.jumlah, 0);
  cek('terakhir masih 0', kosong.j.terakhir, 0);

  const ref = await panggil('GET', '/api/sppd/referensi');
  cek('GET /api/sppd/referensi → 200', ref.status, 200);
  cekBenar('daftar kode kegiatan terisi', (ref.j.kegiatan || []).length > 0, String((ref.j.kegiatan || []).length));
  cekBenar('daftar kode rekening terisi', (ref.j.rekening || []).length > 0, String((ref.j.rekening || []).length));

  /* ── 3. daftar pegawai (Kepala & Bendahara otomatis ikut) ─────────────────── */
  console.log('-- daftar pegawai --');
  const peg0 = await panggil('POST', '/api/sppd/pegawai', { profil: PROFIL });
  cek('profil → kepala & bendahara otomatis ikut', [peg0.j.jumlah, peg0.j.jumlahTersimpan], [2, 0]);
  cek('kepala di urutan pertama', peg0.j.pegawai[0].nama, IDENTITAS.namaKepala);
  cek('bendahara di urutan kedua', peg0.j.pegawai[1].jabatan, 'Bendahara');

  const pegSimpan = await panggil('POST', '/api/sppd/pegawai/simpan', {
    pegawai: [
      { nama: 'HERYANTI, S.Pd', nip: '198504052021212003', jabatan: 'Guru' },
      { nama: '', nip: '', golongan: '', jabatan: '' },
      { nama: 'SUPRIYADI', jabatan: 'Penjaga Sekolah' }
    ]
  });
  cek('simpan pegawai → 2 tersimpan, 1 baris kosong dilewati', [pegSimpan.j.jumlah, pegSimpan.j.dilewati], [2, 1]);

  const peg1 = await panggil('POST', '/api/sppd/pegawai', { profil: PROFIL });
  cek('gabungan: 2 dari profil + 2 tersimpan', peg1.j.jumlah, 4);

  const pegGalat = await panggil('POST', '/api/sppd/pegawai/simpan', { pegawai: [{ nama: '', nip: '999' }] });
  cek('baris berisi tanpa nama ditolak', pegGalat.j.code, 'PEGAWAI_NAMA_REQUIRED');

  /* ── 3b. akun FREE: menyunting boleh, menambah pegawai baru ditolak ───────── */
  proAktif = false;
  const freeSunting = await panggil('POST', '/api/sppd/pegawai/simpan', {
    profil: PROFIL,
    pegawai: [
      { nama: PROFIL.namaKepala, nip: PROFIL.nipKepala, jabatan: 'Kepala Sekolah', pangkatGolongan: 'Penata Muda Tk. I, III/b' },
      { nama: PROFIL.namaBendahara, nip: PROFIL.nipBendahara, jabatan: 'Bendahara' },
      { nama: 'HERYANTI, S.Pd', nip: '198504052021212003', jabatan: 'Guru' },
      { nama: 'SUPRIYADI', jabatan: 'Penjaga Sekolah' }
    ]
  });
  cek('akun FREE boleh menyunting pegawai yang sudah ada', freeSunting.status, 200);

  const freeTambah = await panggil('POST', '/api/sppd/pegawai/simpan', {
    profil: PROFIL,
    pegawai: [{ nama: 'ORANG BARU, S.Pd', nip: '199001012020121001', jabatan: 'Guru' }]
  });
  cek('akun FREE ditolak saat menambah pegawai baru', [freeTambah.status, freeTambah.j.code], [402, 'PRO_REQUIRED']);
  cekBenar('pesan menyebut nama pegawai baru', /ORANG BARU/.test(String(freeTambah.j.error)), String(freeTambah.j.error));
  proAktif = true;

  const proTambah = await panggil('POST', '/api/sppd/pegawai/simpan', {
    profil: PROFIL,
    pegawai: [{ nama: 'ORANG BARU, S.Pd', nip: '199001012020121001', jabatan: 'Guru' }]
  });
  cek('akun PRO boleh menambah pegawai baru', proTambah.status, 200);

  /* ── 4. simpan surat + nomor otomatis ────────────────────────────────────── */
  console.log('-- nomor surat (jawaban pemilik butir 6) --');
  const s1 = await panggil('POST', '/api/sppd/simpan', { butir: SURAT(), identitas: IDENTITAS });
  cek('simpan pertama → 200', s1.status, 200);
  cek('ditandai baru', s1.j.baru, true);
  cek('nomor = KP.06.01 /1-SDN.Sidamekar.Purwadadi', s1.j.surat.nomor, 'KP.06.01 /01-SDN.Sidamekar.Purwadadi');
  cek('urut = 1', s1.j.surat.urut, 1);
  cek('tarif "95.000" tersimpan sebagai 95000', s1.j.surat.tarif, 95000);
  cek('lama perjalanan 1 hari', s1.j.surat.hari, 1);
  cek('maksud terisi otomatis dari kode kegiatan', String(s1.j.surat.maksud).length > 10, true);

  // Tiga kunci SAMA (tanggal + kode kegiatan + kode rekening) → nomor harus SAMA
  const s2 = await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ nama: 'KOKOM KOMALASARI, S.Pd.I', noBukti: 'BPU230' }), identitas: IDENTITAS });
  cek('tiga kunci sama → nomor SAMA', s2.j.surat.nomor, 'KP.06.01 /01-SDN.Sidamekar.Purwadadi');
  cek('tiga kunci sama → ditandai nomor tidak baru', s2.j.nomorBaru, false);

  // Tanggal berbeda → nomor naik
  const s3 = await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ tanggalBuat: '2024-08-13', noBukti: 'BPU231' }), identitas: IDENTITAS });
  cek('tanggal beda → nomor naik jadi 2', s3.j.surat.nomor, 'KP.06.01 /02-SDN.Sidamekar.Purwadadi');
  cek('tanggal beda → ditandai nomor baru', s3.j.nomorBaru, true);

  // Kode rekening berbeda → nomor naik
  const s4 = await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ kodeRekening: '5.1.02.04.01.0009', noBukti: 'BPU232' }), identitas: IDENTITAS });
  cek('kode rekening beda → nomor naik jadi 3', s4.j.surat.nomor, 'KP.06.01 /03-SDN.Sidamekar.Purwadadi');

  /* ── 5. nomor TIDAK reset sesudah dihapus ────────────────────────────────── */
  console.log('-- nomor tidak reset --');
  cek('hapus surat ke-3', (await panggil('POST', '/api/sppd/hapus', { id: s4.j.surat.id })).status, 200);
  const s5 = await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ kodeRekening: '5.1.02.04.01.0009', noBukti: 'BPU233' }), identitas: IDENTITAS });
  // Tiga kunci surat ke-5 SAMA dengan surat ke-4 yang baru dihapus ⇒ menurut aturan pemilik
  // ("nomor sama bila TANGGAL + KODE KEGIATAN + KODE REKENING sama") nomornya memang kembali 3.
  // Bukan kekeliruan: yang penting nomor itu tidak diberikan kepada KUNCI YANG BERBEDA.
  cek('dibuat ulang dengan tiga kunci sama → nomor dipakai ulang (3)', s5.j.surat.nomor, 'KP.06.01 /03-SDN.Sidamekar.Purwadadi');
  cek('angka urut terakhir tetap 3 (tidak lompat karena penghapusan)', (await panggil('GET', '/api/sppd')).j.terakhir, 3);

  /* ── 6. lihat nomor sebelum menyimpan ───────────────────────────────────── */
  console.log('-- usulan nomor (belum menulis apa pun)');
  const peek = await panggil('POST', '/api/sppd/nomor', { butir: SURAT({ tanggalBuat: '2024-09-01' }), identitas: IDENTITAS });
  cek('usulan nomor untuk kunci baru = urut 4 (terakhir 3 + 1)', peek.j.urut, 4);
  cek('ditandai belum pernah dipakai', peek.j.sidikJariTersimpan, false);
  cek('usulan tidak menambah surat (jumlah tetap 4)', (await panggil('GET', '/api/sppd')).j.jumlah, 4);

  /* ── 7. validasi isian ──────────────────────────────────────────────────── */
  console.log('-- validasi --');
  cek('isian kosong → 400 SPPD_EMPTY', (await panggil('POST', '/api/sppd/simpan', {})).j.code, 'SPPD_EMPTY');
  cek('tanpa nama pegawai → SPPD_PEGAWAI_KOSONG', (await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ nama: '' }), identitas: IDENTITAS })).j.code, 'SPPD_PEGAWAI_KOSONG');
  cek('tanggal kembali lebih awal → SPPD_TANGGAL_TERBALIK', (await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ tanggalKembali: '2024-08-11' }), identitas: IDENTITAS })).j.code, 'SPPD_TANGGAL_TERBALIK');
  cek('tanggal ngawur → SPPD_TANGGAL_INVALID', (await panggil('POST', '/api/sppd/simpan', { butir: SURAT({ tanggalBuat: 'kemarin' }), identitas: IDENTITAS })).j.code, 'SPPD_TANGGAL_INVALID');

  /* ── 8. daftar penerima (semua orang bernomor sama) ─────────────────────── */
  console.log('-- daftar penerima --');
  const nomor1 = s1.j.surat.nomor;
  const pen = await panggil('GET', '/api/sppd/penerima?nomor=' + encodeURIComponent(nomor1));
  cek('penerima → 200', pen.status, 200);
  cek('nomor sama → 2 penerima (DYAN & KOKOM)', pen.j.baris.length, 2);
  cek('jumlah kotor = 2 × 95000', pen.j.jumlah.kotor, 190000);
  cek('volume unit = 2', pen.j.jumlah.volumeUnit, 2);
  cek('volume hari = 1 (lama perjalanan, bukan ditulis tangan)', pen.j.jumlah.volumeHari, 1);
  cek('PPh 23 = 0', pen.j.jumlah.pph23, 0);
  cek('penerimaan = kotor', pen.j.jumlah.penerimaan, 190000);
  cek('nomor belum ada → 404 SPPD_PENERIMA_NOT_FOUND', (await panggil('GET', '/api/sppd/penerima?nomor=KP.99.99%20%2F9-X')).j.code, 'SPPD_PENERIMA_NOT_FOUND');
  cek('tanpa nomor → 400 SPPD_NOMOR_REQUIRED', (await panggil('GET', '/api/sppd/penerima')).j.code, 'SPPD_NOMOR_REQUIRED');

  /* ── 9. pratinjau tiga dokumen ──────────────────────────────────────────── */
  console.log('-- pratinjau 3 dokumen --');
  const pri = await panggil('POST', '/api/sppd/pratinjau', { id: s1.j.surat.id, identitas: IDENTITAS });
  cek('pratinjau tersimpan → 200', pri.status, 200);
  cek('lama perjalanan teks "a. 1" (persis acuan)', pri.j.dokumen.lama.teks, 'a. 1');
  cek('tanggal panjang Indonesia', pri.j.dokumen.lampiran.tanggalPanjang, '12 Agustus 2024');
  cek('nama hari Indonesia', pri.j.dokumen.surat.hariNama, 'Senin');
  cek('identitas sekolah ikut terkirim', pri.j.dokumen.identitas.nama, IDENTITAS.nama);
  cek('nama kepala ikut terkirim', pri.j.dokumen.identitas.namaKepala, IDENTITAS.namaKepala);

  const priDraft = await panggil('POST', '/api/sppd/pratinjau', { butir: SURAT({ tanggalBuat: '2024-10-01' }), identitas: IDENTITAS });
  cek('pratinjau isian yang belum disimpan → 200', priDraft.status, 200);
  cek('nomor usulan ikut dihitung', priDraft.j.dokumen.surat.nomor, 'KP.06.01 /04-SDN.Sidamekar.Purwadadi');

  /* ── 10. ambil & hapus ──────────────────────────────────────────────────── */
  console.log('-- ambil & hapus --');
  const amb = await panggil('GET', '/api/sppd/ambil?id=' + s1.j.surat.id);
  cek('ambil → 200', amb.status, 200);
  cek('membawa objek pegawai lengkap', amb.j.surat.pegawai.nama, SURAT().nama);
  cek('id ngawur → 404 SPPD_NOT_FOUND', (await panggil('GET', '/api/sppd/ambil?id=TIDAK-ADA')).j.code, 'SPPD_NOT_FOUND');
  cek('hapus id ngawur → 404', (await panggil('POST', '/api/sppd/hapus', { id: 'TIDAK-ADA' })).j.code, 'SPPD_NOT_FOUND');

  /* ── 11. Super Admin ────────────────────────────────────────────────────── */
  console.log('-- super admin --');
  pengguna = { role: 'SUPER_ADMIN', npsn: '' };
  cek('super admin + npsn sah → 200', (await panggil('GET', '/api/sppd?npsn=20233250')).status, 200);
  cek('super admin + npsn "../jahat" → 400 SPPD_NPSN_INVALID', (await panggil('GET', '/api/sppd?npsn=..%2Fjahat')).j.code, 'SPPD_NPSN_INVALID');
  cek('super admin tanpa npsn → 400 SPPD_NPSN_REQUIRED', (await panggil('GET', '/api/sppd')).j.code, 'SPPD_NPSN_REQUIRED');

  /* ── 12. bukti di diska ─────────────────────────────────────────────────── */
  console.log('-- bukti di diska --');
  const berkasSppd = path.join(DIR_UJI, 'sppd', '20233250.json');
  const berkasPeg = path.join(DIR_UJI, 'pegawai', '20233250.json');
  cekBenar('berkas SPPD benar-benar ditulis', fs.existsSync(berkasSppd), berkasSppd);
  cekBenar('berkas pegawai benar-benar ditulis', fs.existsSync(berkasPeg), berkasPeg);
  cekBenar('tidak meninggalkan berkas .tmp', !fs.existsSync(berkasSppd + '.tmp'));
  const isiBerkas = JSON.parse(fs.readFileSync(berkasSppd, 'utf8'));
  cek('berkas memuat 4 surat (s1, s2, s3, s5 — s4 sudah dihapus)', isiBerkas.surat.length, 4);
  cekBenar('berkas memuat peta urut per sidik jari', Object.keys(isiBerkas.counter.peta).length >= 3);
  cekBenar('akhiran nomor tersimpan', isiBerkas.akhiran === 'SDN.Sidamekar.Purwadadi', isiBerkas.akhiran);

  /* ── 13. nomor surat: usul otomatis, boleh DITIMPA pemilik ─────────────── */
  console.log('-- nomor surat: timpaan pemilik (keputusan 2026-09-25) --');
  // Bagian sebelumnya meninggalkan sesi sebagai SUPER_ADMIN tanpa NPSN — kembalikan dulu.
  pengguna = { role: 'SEKOLAH', npsn: '20233250' };

  const timpa = await panggil('POST', '/api/sppd/simpan', {
    butir: SURAT({ tanggalBuat: '2024-11-01', noBukti: 'BPU300' }),
    identitas: IDENTITAS,
    nomorManual: 'KP.06.01 /15-SDN.Sidamekar.Purwadadi'
  });
  cek('nomor timpaan dipakai apa adanya', timpa.j.surat.nomor, 'KP.06.01 /15-SDN.Sidamekar.Purwadadi');
  cek('ditandai nomorBaru karena ditimpa', timpa.j.nomorBaru, true);

  const saudara = await panggil('POST', '/api/sppd/simpan', {
    butir: SURAT({ tanggalBuat: '2024-11-01', noBukti: 'BPU301', nama: 'KOKOM KOMALASARI, S.Pd.I' }),
    identitas: IDENTITAS
  });
  cek('tiga kunci sama → ikut nomor timpaan', saudara.j.surat.nomor, 'KP.06.01 /15-SDN.Sidamekar.Purwadadi');

  const setelah = await panggil('POST', '/api/sppd/nomor', { butir: SURAT({ tanggalBuat: '2024-11-02' }), identitas: IDENTITAS });
  cek('angka di dalam timpaan menaikkan usulan berikutnya (16)', setelah.j.urut, 16);

  const dibaca = await panggil('GET', '/api/sppd/ambil?id=' + timpa.j.surat.id);
  cek('nomor timpaan tersimpan & terbaca ulang', dibaca.j.surat.nomor, 'KP.06.01 /15-SDN.Sidamekar.Purwadadi');
  cek('ditandai sebagai nomor timpaan', dibaca.j.surat.nomorDitimpa, true);

  // Bentuk berkas LAMA (peta berisi ANGKA, bukan objek) harus tetap terbaca.
  const berkasLama = path.join(DIR_UJI, 'sppd', '20233250.json');
  const isiLama = JSON.parse(fs.readFileSync(berkasLama, 'utf8'));
  const sidikPertama = Object.keys(isiLama.counter.peta)[0];
  isiLama.counter.peta = { [sidikPertama]: 7 };
  fs.writeFileSync(berkasLama, JSON.stringify(isiLama), 'utf8');
  const bacaLama = await panggil('POST', '/api/sppd/nomor', { butir: SURAT({ tanggalBuat: '2024-08-12' }), identitas: IDENTITAS });
  cek('bentuk berkas LAMA (peta berisi angka) tetap terbaca', bacaLama.j.nomor, 'KP.06.01 /07-SDN.Sidamekar.Purwadadi');
  cek('tanpa timpaan → ditandai belum ditimpa', bacaLama.j.ditimpa, false);

  server.close();
  fs.rmSync(DIR_UJI, { recursive: true, force: true });
  console.log('');
  console.log(`LULUS: ${lulus}   GAGAL: ${gagal}`);
  process.exitCode = gagal === 0 ? 0 : 1;
})().catch(e => {
  console.error('UJI GAGAL TOTAL:', e);
  try { server.close(); } catch (_) { }
  process.exitCode = 1;
});
