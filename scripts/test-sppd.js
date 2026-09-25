'use strict';

/**
 * UJI KONTRAK — MESIN SPPD (`lib/sppd.js`)
 *
 * Dijalankan:  node scripts/test-sppd.js
 *
 * PATOKAN UJI INI DIAMBIL DARI BERKAS ACUAN, BUKAN KARANGAN.
 * Nilai di bawah ini adalah hasil tersimpan di `APLIKASI SPPD 5.2 2025.xlsm`
 * (lihat `docs/analysis/BEDAH-APLIKASI-SPPD-5.2-2025-2026-09-25.md`):
 *   - `Cetak SPPD!N25` = "a. 1"                        ⇒ lama perjalanan 1 hari
 *   - `Data sppd!L5`   = "Senin"  untuk tanggal 12-08-2024
 *   - `Cetak SPPD!U34` = ": 12 Agustus 2024"
 *   - `Data sppd!B5`   = "KP.06.01 /15-SDN.Sidamekar.Purwadadi"
 *   - `Data sppd!G5`   = "Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)"
 *     untuk kode kegiatan "07.05.06."
 *   - `Data sppd!P5`   = 95000  ⇒ `G12`=`H12`=`J12`= 95000 (harga satuan = kotor = penerimaan)
 *   - baris JUMLAH `Daftar Penerima`: `E16` = 1 (ditulis tangan) dan `F16` = 4 (jumlah penerima)
 *
 * Modul ini murni, jadi uji ini tidak menyentuh diska sama sekali.
 */

const sppd = require('../lib/sppd');

let lulus = 0;
let gagal = 0;

function cek(nama, syarat, keterangan) {
  if (syarat) { lulus += 1; console.log(`  OK    ${nama}`); }
  else { gagal += 1; console.log(`  GAGAL ${nama}${keterangan === undefined ? '' : ` — ${keterangan}`}`); }
}
function galatDari(fn) {
  try { fn(); return null; } catch (e) { return e; }
}
const kode = (fn) => (galatDari(fn) || {}).code;

console.log('=== UJI KONTRAK: lib/sppd.js ===');
console.log('');

/* ================= 1. LAMA PERJALANAN ================= */
console.log('-- lama perjalanan (acuan: `Cetak SPPD!N25` = "a. 1") --');
cek('berangkat = kembali → 1 hari', sppd.hitungHari('2024-08-12', '2024-08-12') === 1);
cek('teks lama perjalanan = "a. 1" (persis acuan)', sppd.lamaPerjalanan({ berangkat: '2024-08-12', kembali: '2024-08-12' }).teks === 'a. 1');
cek('2 hari ke depan → 3 hari (inklusif)', sppd.hitungHari('2024-08-12', '2024-08-14') === 3);
cek('beda bulan → 32 hari', sppd.hitungHari('2024-08-12', '2024-09-12') === 32);
cek('lintas tahun (31-12-2023 → 01-01-2024) → 2 hari', sppd.hitungHari('2023-12-31', '2024-01-01') === 2);
cek('29-02-2024 sah (2024 kabisat)', sppd.tanggalSah('29-02-2024') === '2024-02-29');
cek('29-02-2023 ditolak (bukan kabisat)', kode(() => sppd.tanggalSah('29-02-2023')) === 'SPPD_TANGGAL_INVALID');
cek('tanggal dibalik → SPPD_TANGGAL_TERBALIK', kode(() => sppd.hitungHari('2024-08-12', '2024-08-11')) === 'SPPD_TANGGAL_TERBALIK');
cek('terlalu panjang (>365) → SPPD_HARI_TIDAK_WAJAR', kode(() => sppd.hitungHari('2024-01-01', '2026-01-01')) === 'SPPD_HARI_TIDAK_WAJAR');
cek('kembali kosong → memakai berangkat (bawaan 1 hari)', sppd.lamaPerjalanan({ berangkat: '2024-08-12' }).hari === 1);

/* ================= 2. TANGGAL ================= */
console.log('-- bentuk tanggal --');
cek('ISO penuh diambil bagian tanggalnya', sppd.tanggalSah('2026-09-22T14:23:39.159Z') === '2026-09-22');
cek('gaya Indonesia DD-MM-YYYY diterima', sppd.tanggalSah('12-08-2024') === '2024-08-12');
cek('gaya Indonesia DD/MM/YYYY diterima', sppd.tanggalSah('12/08/2024') === '2024-08-12');
cek('tanggal tidak ada di kalender ditolak (31-02)', kode(() => sppd.tanggalSah('31-02-2024')) === 'SPPD_TANGGAL_INVALID');
cek('tanggal ngawur ditolak', kode(() => sppd.tanggalSah('kemarin')) === 'SPPD_TANGGAL_INVALID');
cek('tanggal kosong ditolak', kode(() => sppd.tanggalSah('')) === 'SPPD_TANGGAL_KOSONG');
cek('objek Date diterima', sppd.tanggalSah(new Date(Date.UTC(2024, 7, 12))) === '2024-08-12');

console.log('-- nama hari & tanggal panjang (acuan: "Senin" & "12 Agustus 2024") --');
cek('12-08-2024 → Senin (persis acuan `Data sppd!L5`)', sppd.namaHari('2024-08-12') === 'Senin');
cek('13-08-2024 → Selasa', sppd.namaHari('2024-08-13') === 'Selasa');
cek('16-08-2024 → Jumat', sppd.namaHari('2024-08-16') === 'Jumat');
cek('tanggal panjang = "12 Agustus 2024" (persis acuan)', sppd.tanggalPanjang('2024-08-12') === '12 Agustus 2024');
cek('tanggal panjang Januari', sppd.tanggalPanjang('2025-01-01') === '1 Januari 2025');

/* ================= 3. ANGKA UANG ================= */
console.log('-- angka uang --');
cek('number bulat diterima', sppd.angkaSah(95000) === 95000);
cek('teks "95000" diterima', sppd.angkaSah('95000') === 95000);
cek('"95.000" dianggap pemisah ribuan', sppd.angkaSah('95.000') === 95000);
cek('"120,000" dianggap pemisah ribuan', sppd.angkaSah('120,000') === 120000);
cek('"Rp 120.000" diterima', sppd.angkaSah('Rp 120.000') === 120000);
cek('"95.50" DITOLAK (bukan ribuan, jangan diam-diam jadi 9550)', kode(() => sppd.angkaSah('95.50')) === 'SPPD_ANGKA_INVALID');
cek('negatif ditolak', kode(() => sppd.angkaSah(-1)) === 'SPPD_ANGKA_NEGATIF');
cek('pecahan ditolak', kode(() => sppd.angkaSah(95000.5)) === 'SPPD_ANGKA_TIDAK_BULAT');
cek('kosong ditolak', kode(() => sppd.angkaSah('   ')) === 'SPPD_ANGKA_KOSONG');

/* ================= 4. NOMOR SURAT ================= */
console.log('-- nomor surat (acuan: "KP.06.01 /15-SDN.Sidamekar.Purwadadi") --');
cek('susunNomor persis seperti acuan',
  sppd.susunNomor({ urut: 15, akhiran: 'SDN.Sidamekar.Purwadadi' }) === 'KP.06.01 /15-SDN.Sidamekar.Purwadadi',
  sppd.susunNomor({ urut: 15, akhiran: 'SDN.Sidamekar.Purwadadi' }));
cek('akhiran dari sekolah persis seperti acuan',
  sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'PURWADADI' }) === 'SDN.Sidamekar.Purwadadi',
  sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'PURWADADI' }));
cek('SD bukan negeri → SD.…', sppd.akhiranDariSekolah({ namaSekolah: 'SD Islam Al-Azhar', kecamatan: 'Cibadak' }) === 'SD.Islam Al-Azhar.Cibadak',
  sppd.akhiranDariSekolah({ namaSekolah: 'SD Islam Al-Azhar', kecamatan: 'Cibadak' }));
cek('SMP negeri → SMPN.…', sppd.akhiranDariSekolah({ namaSekolah: 'SMP NEGERI 2 SUBANG', kecamatan: 'SUBANG' }) === 'SMPN.2 Subang.Subang',
  sppd.akhiranDariSekolah({ namaSekolah: 'SMP NEGERI 2 SUBANG', kecamatan: 'SUBANG' }));
cek('tanda hubung tetap dibesarkan tiap kata', sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SUKA-MAJU', kecamatan: 'CIBOGO' }) === 'SDN.Suka-Maju.Cibogo',
  sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SUKA-MAJU', kecamatan: 'CIBOGO' }));
cek('nama sekolah kosong → hanya kecamatan', sppd.akhiranDariSekolah({ kecamatan: 'Purwadadi' }) === 'Purwadadi');
// Profil sekolah di aplikasi mengisi kecamatan sebagai "Kec. Purwadadi". Contoh acuan nomornya
// `SDN.Sidamekar.Purwadadi` — jadi awalan "Kec."/"Kecamatan"/"Kabupaten" harus dibuang.
cek('awalan "Kec." dibuang', sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'Kec. Purwadadi' }) === 'SDN.Sidamekar.Purwadadi',
  sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'Kec. Purwadadi' }));
cek('awalan "Kecamatan" dibuang', sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'Kecamatan Purwadadi' }) === 'SDN.Sidamekar.Purwadadi');
cek('awalan "Kabupaten" dibuang', sppd.akhiranDariSekolah({ namaSekolah: 'SD NEGERI SIDAMEKAR', kecamatan: 'Kabupaten Purwadadi' }) === 'SDN.Sidamekar.Purwadadi');
cek('urut 0 ditolak', kode(() => sppd.susunNomor({ urut: 0, akhiran: 'X' })) === 'SPPD_URUT_NOMOR_INVALID');
cek('urut pecahan ditolak', kode(() => sppd.susunNomor({ urut: 1.5, akhiran: 'X' })) === 'SPPD_URUT_NOMOR_INVALID');
cek('akhiran kosong ditolak', kode(() => sppd.susunNomor({ urut: 1 })) === 'SPPD_AKHIRAN_NOMOR_KOSONG');

console.log('-- sidik jari nomor: TANGGAL + KODE KEGIATAN + KODE REKENING (jawaban pemilik butir 6) --');
const kunciA = sppd.sidikJariNomor({ tanggalBuat: '2024-08-12', kodeKegiatan: '07.05.06.', kodeRekening: '5.1.02.04.01.0003' });
const kunciB = sppd.sidikJariNomor({ tanggalBuat: '12-08-2024', kodeKegiatan: ' 07.05.06. ', kodeRekening: '5.1.02.04.01.0003' });
const kunciC = sppd.sidikJariNomor({ tanggalBuat: '2024-08-13', kodeKegiatan: '07.05.06.', kodeRekening: '5.1.02.04.01.0003' });
const kunciD = sppd.sidikJariNomor({ tanggalBuat: '2024-08-12', kodeKegiatan: '06.05.14.', kodeRekening: '5.1.02.04.01.0003' });
const kunciE = sppd.sidikJariNomor({ tanggalBuat: '2024-08-12', kodeKegiatan: '07.05.06.', kodeRekening: '5.1.02.04.01.0009' });
cek('tiga kunci sama → sidik jari SAMA', kunciA === kunciB);
cek('tanggal beda → sidik jari BEDA', kunciA !== kunciC);
cek('kode kegiatan beda → sidik jari BEDA', kunciA !== kunciD);
cek('kode rekening beda → sidik jari BEDA', kunciA !== kunciE);

/* ================= 5. MAKSUD DARI KODE KEGIATAN ================= */
console.log('-- maksud perjalanan dari kode kegiatan (acuan `Data sppd!G5`) --');
const REF = [{ kode: '07.05.06.', uraian: 'Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)' }];
cek('uraian ditemukan (persis acuan)',
  sppd.maksudDariKode('07.05.06.', REF) === 'Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)');
cek('bentuk peta {kode: uraian} juga jalan', sppd.maksudDariKode('07.05.06.', { '07.05.06.': 'Ambil dana BOS' }) === 'Ambil dana BOS');
cek('kode tidak ada di daftar → teks kosong', sppd.maksudDariKode('99.99.99.', REF) === '');
cek('referensi kosong → teks kosong', sppd.maksudDariKode('07.05.06.', null) === '');

/* ================= 6. ATURAN HITUNG PENERIMA ================= */
console.log('-- aturan hitung (acuan `G12`=`H12`=`J12`= 95000) --');
const b1 = sppd.hitungBarisPenerima({ nama: 'DYAN', tarif: 95000 }, { hari: 1 });
cek('1 hari: kotor = tarif (persis acuan)', b1.kotor === 95000);
cek('1 hari: penerimaan = kotor (PPh 23 = 0)', b1.penerimaan === 95000);
cek('PPh 23 bawaan 0', b1.pph23 === 0);
cek('volume hari = 1, volume unit = 1', b1.volumeHari === 1 && b1.volumeUnit === 1);
cek('PENGELUARAN BKU boleh jadi sumber tarif', sppd.hitungBarisPenerima({ pengeluaran: '120.000' }, { hari: 1 }).tarif === 120000);

cek('2 hari → kotor = tarif × 2 (jawaban pemilik butir 3)', sppd.hitungBarisPenerima({ tarif: 95000 }, { hari: 2 }).kotor === 190000);
cek('5 hari → kotor = tarif × 5', sppd.hitungBarisPenerima({ tarif: 100000 }, { hari: 5 }).kotor === 500000);
cek('unit 2 → kotor = tarif × hari × unit', sppd.hitungBarisPenerima({ tarif: 50000, unit: 2 }, { hari: 3 }).kotor === 300000);
cek('hari 0 ditolak', kode(() => sppd.hitungBarisPenerima({ tarif: 1 }, { hari: 0 })) === 'SPPD_HARI_INVALID');
cek('hari pecahan ditolak', kode(() => sppd.hitungBarisPenerima({ tarif: 1 }, { hari: 1.5 })) === 'SPPD_HARI_INVALID');
cek('PPh 23 > kotor ditolak', kode(() => sppd.hitungBarisPenerima({ tarif: 1000, pph23: 2000 }, { hari: 1 })) === 'SPPD_PPH_MELEBIHI');
cek('PPh 23 = 500 → penerimaan = kotor − 500', sppd.hitungBarisPenerima({ tarif: 10000, pph23: 500 }, { hari: 1 }).penerimaan === 9500);

console.log('-- baris JUMLAH (cacat acuan yang DIBETULKAN) --');
const d4 = sppd.susunDaftarPenerima([
  { nama: 'DYAN', tarif: 95000 },
  { nama: 'KOKOM', tarif: 120000 },
  { nama: 'HERYANTI', tarif: 120000 },
  { nama: 'SUPRIYADI', tarif: 120000 }
], { hari: 1 });
cek('4 penerima → volumeUnit 4 (acuan `F16` = 4)', d4.jumlah.volumeUnit === 4);
cek('volumeHari = lama perjalanan, bukan ditulis tangan (acuan `E16` = 1)', d4.jumlah.volumeHari === 1);
cek('kotor = jumlah SELURUH baris (acuan `I16` hanya 1 sel)', d4.jumlah.kotor === 455000, String(d4.jumlah.kotor));
cek('penerimaan = kotor saat PPh 23 = 0', d4.jumlah.penerimaan === 455000);
cek('setiap baris membawa volumeHari yang sama', d4.baris.every(b => b.volumeHari === 1));
cek('daftar kosong ditolak', kode(() => sppd.susunDaftarPenerima([], { hari: 1 })) === 'SPPD_PENERIMA_KOSONG');
const d2 = sppd.susunDaftarPenerima([{ tarif: 100000 }], { hari: 2 });
cek('2 hari → jumlah kotor ikut terkalikan', d2.jumlah.kotor === 200000);

/* ================= 7. RAPICAN SURAT ================= */
console.log('-- rapikanSurat --');
const s1 = sppd.rapikanSurat({
  tanggalBuat: '12-08-2024', nama: 'DYAN NUR GUNAWAN, S.Pd', nip: '19841026 201410 1 002',
  pangkatGolongan: 'Penata Muda Tk. I, III/b', jabatan: 'Kepala Sekolah',
  kodeKegiatan: '07.05.06.', kodeRekening: '5.1.02.04.01.0003', noBukti: 'BPU229',
  tempat: 'BJB', tarif: '95.000'
}, { referensiKegiatan: REF });
cek('tanggal dinormalkan', s1.tanggalBuat === '2024-08-12');
cek('tanggal kembali kosong → sama dengan berangkat (1 hari)', s1.kembali === '2024-08-12' && s1.hari === 1);
cek('nama hari ikut dihitung', s1.hariNama === 'Senin');
cek('maksud terisi otomatis dari kode kegiatan', s1.maksud.startsWith('Perjalanan dinas dalam rangka mengambil dana BOS'));
cek('waktu bawaan seperti acuan', s1.waktu === '09.00 s/d Selesai');
cek('tarif dari teks "95.000" = 95000', s1.tarif === 95000);
cek('kode dinormalkan (trim + huruf besar)', s1.kodeKegiatan === '07.05.06.' && s1.kodeRekening === '5.1.02.04.01.0003');
cek('PPh 23 bawaan 0', s1.pph23 === 0);
cek('sidik jari ikut dihitung', typeof s1.sidikJari === 'string' && s1.sidikJari.includes('07.05.06.'));
cek('pegawai tanpa nama ditolak', kode(() => sppd.rapikanSurat({ tanggalBuat: '2024-08-12' })) === 'SPPD_PEGAWAI_KOSONG');
cek('maksud manual menang atas hasil kode', sppd.rapikanSurat({ tanggalBuat: '2024-08-12', nama: 'A', kodeKegiatan: '07.05.06.', maksud: 'Maksud sendiri' }, { referensiKegiatan: REF }).maksud === 'Maksud sendiri');

const s2 = sppd.rapikanSurat({ tanggalBuat: '2024-08-12', nama: 'DYAN', kodeKegiatan: '07.05.06.', kodeRekening: 'X', tanggalBerangkat: '2024-08-20' });
cek('sidik jari memakai TANGGAL BUAT, bukan tanggal berangkat', s2.sidikJari === sppd.sidikJariNomor({ tanggalBuat: '2024-08-12', kodeKegiatan: '07.05.06.', kodeRekening: 'X' }));
cek('tanggal berangkat boleh berbeda → lama perjalanan ikut', sppd.rapikanSurat({ tanggalBuat: '2024-08-20', nama: 'A', tanggalBerangkat: '2024-08-20', tanggalKembali: '2024-08-22' }).hari === 3);

console.log('');
console.log(`LULUS: ${lulus}   GAGAL: ${gagal}`);
process.exitCode = gagal === 0 ? 0 : 1;
