'use strict';

/**
 * UJI KONTRAK KWITANSI
 *
 * Membuktikan tiga hal yang paling mudah salah:
 *  1. Tiga mode menghasilkan total + terbilang yang benar.
 *  2. Kwitansi contoh dari pemilik (Rp1.200.000) menghasilkan kata yang PERSIS
 *     sama dengan berkas Excel-nya: "Satu Juta Dua Ratus Ribu Rupiah".
 *  3. Penyimpanan kwitansi benar-benar TERPISAH dari Supabase (berkas sendiri),
 *     dan NPSN palsu tidak bisa dipakai untuk keluar dari folder data.
 *
 * Jalankan: node scripts/test-kwitansi.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

// Penyimpanan diarahkan ke folder sementara supaya data asli tidak tersentuh.
const DIR_UJI = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-kwitansi-'));
process.env.BOSP_DATA_DIR = DIR_UJI;

const kwitansi = require('../lib/kwitansi.js');
const store = require('../lib/kwitansi-store.js');

let lulus = 0;
let gagal = 0;

function cek(nama, dapat, harap) {
  const sama = JSON.stringify(dapat) === JSON.stringify(harap);
  if (sama) { lulus++; console.log(`  ✓ ${nama}`); }
  else { gagal++; console.log(`  ✗ ${nama}\n      dapat : ${JSON.stringify(dapat)}\n      harap : ${JSON.stringify(harap)}`); }
}

function cekBenar(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log(`  ✓ ${nama}`); }
  else { gagal++; console.log(`  ✗ ${nama}${catatan ? `\n      ${catatan}` : ''}`); }
}

/* ── Data uji: bentuk baris BKU persis seperti yang dipakai aplikasi ───────── */
const barisBku = [
  { tanggal: '2026-03-05', kodeKegiatan: '02.02.01.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'BNU01', uraian: 'Belanja bahan bangunan', penerimaan: 0, pengeluaran: 400000, saldo: 1000000 },
  { tanggal: '2026-03-05', kodeKegiatan: '02.02.01.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'BNU02', uraian: 'Belanja bahan bangunan lanjutan', penerimaan: 0, pengeluaran: 400000, saldo: 600000 },
  { tanggal: '2026-03-31', kodeKegiatan: '02.02.01.', kodeRekening: '5.1.02.02.0001', nomorBukti: 'BNU03', uraian: 'Bunga Reza Sinta Safitri', penerimaan: 0, pengeluaran: 400000, saldo: 200000 },
  // Penerimaan: BUKAN objek kwitansi — harus diabaikan di semua mode BKU.
  { tanggal: '2026-03-01', kodeKegiatan: '02.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'BKM01', uraian: 'Terima dana BOSP', penerimaan: 5000000, pengeluaran: 0, saldo: 5000000 }
];

const identitas = {
  npsn: '20200001',
  namaSekolah: 'SD NEGERI BLENDUNG',
  alamat: 'dusun Blendung, Desa Blendung Kec. Purwadadi - Subang',
  kecamatan: 'Purwadadi',
  kabupaten: 'Subang',
  namaKepala: 'ETI KUSNIAWATI, S.Pd.SD',
  nipKepala: '19680822 200801 2 002',
  namaBendahara: 'SUHATI ROHAYATI, S.Pd',
  nipBendahara: '19680105 198803 2 006'
};

console.log('\n1. Mode PER BARIS BKU');
{
  const hasil = kwitansi.susunKwitansi({
    mode: 'baris', baris: barisBku, pilih: [0, 2], identitas
  });
  cek('total = 400.000 + 400.000', hasil.total, 800000);
  cek('totalTeks pakai titik ribuan', hasil.totalTeks, '800.000');
  cek('terbilang', hasil.terbilang, 'Delapan Ratus Ribu Rupiah');
  cek('kode rekening dominan dipakai', hasil.kodeRekening, '5.1.02.01.01.0001');
  cek('"Sudah terima dari" = KSPF + nama sekolah', hasil.penerima, 'KSPF SD NEGERI BLENDUNG');
  cek('mode per baris memakai uraian BKU langsung', hasil.untukPembayaran, 'Belanja bahan bangunan');
  cek('baris penerimaan tidak ikut', hasil.barisSumber.length, 2);
  cek('NIP bendahara terbawa dari identitas', hasil.pejabat.bendahara.nip, '19680105 198803 2 006');
}

console.log('\n2. Mode PER KODE REKENING');
{
  const hasil = kwitansi.susunKwitansi({
    mode: 'rekening', baris: barisBku, kodeRekening: '5.1.02.01.01.0001', identitas
  });
  cek('total', hasil.total, 800000);
  cek('hanya baris kode itu', hasil.barisSumber.map(b => b.nomorBukti), ['BNU01', 'BNU02']);
  // Kode yang tidak ada di daftar acuan: "Untuk Pembayaran" harus jatuh ke uraian
  // baris BKU-nya, bukan tampil kosong di kwitansi.
  const kodeAsing = kwitansi.susunKwitansi({
    mode: 'baris', baris: barisBku, pilih: [1], identitas,
    pilihan: { kodeRekening: '9.9.9.9' }
  });
  cek('kode asing → pakai uraian baris BKU', kodeAsing.untukPembayaran, 'Belanja bahan bangunan lanjutan');
  cek('"Keg." diambil dari kode kegiatan acuan', hasil.keteranganKegiatan,
    'Kegiatan pemberdayaan perpustakaan terutama untuk pengembangan minat baca peserta didik');
}

console.log('\n3. Mode MANUAL');
{
  const hasil = kwitansi.susunKwitansi({
    mode: 'manual', identitas,
    manual: [
      { uraian: 'Bunga Reza Sinta Safitri', volume: 1, satuan: 'orang', biayaSatuan: 400000 },
      { uraian: 'Bunga kedua', volume: 1, satuan: 'orang', biayaSatuan: 400000 },
      { uraian: 'Bunga ketiga', volume: 1, satuan: 'orang', biayaSatuan: 400000 }
    ],
    pilihan: { untukPembayaran: 'Belanja Jasa Tenaga Pendidikan / Honorarium Guru' }
  });
  cek('jumlah dihitung volume × biaya satuan', hasil.rincianManual.map(r => r.jumlah), [400000, 400000, 400000]);
  cek('total', hasil.total, 1200000);
  cek('terbilang', hasil.terbilang, 'Satu Juta Dua Ratus Ribu Rupiah');
}

console.log('\n4. KWITANSI CONTOH PEMILIK (Rp1.200.000, D17 di berkas Excel)');
{
  const hasil = kwitansi.susunKwitansi({
    mode: 'manual', identitas, nomor: 'BNU01',
    manual: [
      { uraian: 'Bunga Reza Sinta Safitri', volume: 1, biayaSatuan: 400000 },
      { uraian: 'Bunga Reza Sinta Safitri', volume: 1, biayaSatuan: 400000 },
      { uraian: 'Bunga Reza Sinta Safitri', volume: 1, biayaSatuan: 400000 }
    ],
    pilihan: {
      untukPembayaran: 'Belanja Jasa Tenaga Pendidikan / Honorarium Guru',
      keteranganKegiatan: 'Pembayaran Honor tenaga administrasi',
      tanggalBayar: '31/03/2026'
    }
  });
  cek('terbilang SAMA dengan sel F6 berkas Excel', hasil.terbilang, 'Satu Juta Dua Ratus Ribu Rupiah');
  cek('nominal untuk sel D17', hasil.total, 1200000);
  cek('"Lunas dibayar tgl."', hasil.tanggalBayar, '31/03/2026');
  cek('baris "Purwadadi, ____ 2026" → tahun', hasil.tahun, '2026');
  cek('tempat', hasil.tempat, 'Purwadadi');
  cek('kepala sekolah', hasil.pejabat.mengetahui.nama, 'ETI KUSNIAWATI, S.Pd.SD');
}

console.log('\n5. Nomor kwitansi');
{
  cek('usulan pertama', kwitansi.saranNomor([], 'BNU'), 'BNU01');
  cek('menerus dari yang tertinggi', kwitansi.saranNomor(['BNU01', 'BNU02', 'BNU07', 'BKM03'], 'BNU'), 'BNU08');
  cek('awalan lain tidak mengganggu', kwitansi.saranNomor(['BKM09'], 'BNU'), 'BNU01');
  cek('lebar 3 digit di atas 99', kwitansi.saranNomor(['BNU99'], 'BNU'), 'BNU100');
  cek('pecah nomor', kwitansi.pecahNomor('BNU12'), { prefix: 'BNU', urutan: 12 });
}

console.log('\n6. Penyimpanan TERPISAH dari Supabase (tombol simpan)');
{
  const npsn = '20200001';
  const butir = kwitansi.susunKwitansi({ mode: 'baris', baris: barisBku, pilih: [0], identitas });
  const simpan1 = store.simpan(npsn, { ...butir, nomor: 'BNU01' });
  cek('butir baru ditandai baru', simpan1.baru, true);
  cekBenar('berkas ditulis di luar Supabase',
    fs.existsSync(path.join(DIR_UJI, 'kwitansi', `${npsn}.json`)),
    'harus ada data/kwitansi/<npsn>.json');
  cek('daftar berisi 1', store.daftar(npsn).length, 1);

  const simpan2 = store.simpan(npsn, { ...butir, nomor: 'BNU02', total: 500000 });
  cek('nomor berikutnya tersimpan', store.daftar(npsn).length, 2);

  const dikunci = store.ambil(npsn, simpan1.butir.id);
  const diperbarui = store.simpan(npsn, { ...butir, nomor: 'BNU01', total: 999000 }, { id: simpan1.butir.id });
  cek('perbarui tidak menambah butir', store.daftar(npsn).length, 2);
  cek('createdAt dipertahankan', diperbarui.butir.createdAt, dikunci.createdAt);
  cek('total ikut berubah', store.ambil(npsn, simpan1.butir.id).total, 999000);

  cek('nomor terpakai terbaca untuk usulan', store.nomorTerpakai(npsn).sort(), ['BNU01', 'BNU02']);
  cek('usulan lanjut', kwitansi.saranNomor(store.nomorTerpakai(npsn)), 'BNU03');

  cek('hapus', store.hapus(npsn, simpan2.butir.id), true);
  cek('sisa 1', store.daftar(npsn).length, 1);
  cek('hapus id tak ada → false', store.hapus(npsn, 'KWI-tidak-ada'), false);

  console.log('\n7. Penjaga keamanan & logo');
  let ditolak = false;
  try { store.baca('../rahasia'); } catch (e) { ditolak = e.code === 'KWITANSI_NPSN_INVALID'; }
  cek('NPSN berisi "../" ditolak', ditolak, true);

  const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
  const meta = store.simpanLogo(npsn, png, 'image/png');
  cek('logo tersimpan sebagai berkas terpisah', meta.file, `${npsn}.png`);
  cek('logo bisa dibaca ulang', store.ambilLogo(npsn).mime, 'image/png');
  cek('ukuran logo tercatat', store.ambilLogo(npsn).buffer.length, png.length);
  let tolakJenis = false;
  try { store.simpanLogo(npsn, png, 'application/pdf'); } catch (e) { tolakJenis = e.code === 'KWITANSI_LOGO_TYPE'; }
  cek('jenis berkas selain gambar ditolak', tolakJenis, true);
  cek('logo dihapus', store.hapusLogo(npsn), true);
  cek('setelah dihapus tidak ada', store.ambilLogo(npsn), null);
}

console.log('\n8. PARITAS FORMULA LEMBAR ASLI (sheet "Cetak Kwitansi 40T")');
{
  const RK = '5.1.02.01.01.0001';
  const KG = '02.02.01.';
  const URAIAN_REK = 'Belanja Bahan-Bahan Bangunan dan Konstruksi';
  const URAIAN_KEG = 'Kegiatan pemberdayaan perpustakaan terutama untuk pengembangan minat baca peserta didik';

  // F9 pada mode per baris = "Keg. " & Uraian BKU (BUKAN lookup Kode Kegiatan).
  const perBaris = kwitansi.susunKwitansi({ mode: 'baris', baris: barisBku, pilih: [1], identitas });
  cek('F9 mode per baris memakai Uraian BKU', perBaris.keteranganKegiatan, 'Belanja bahan bangunan lanjutan');

  // N1 lembar asli = baris ACUAN (Kwi1 = baris pertama kelompok), jadi tanggal &
  // tahun mengikuti baris pertama, bukan baris terakhir yang ikut tercentang.
  const campur = kwitansi.susunKwitansi({ mode: 'baris', baris: barisBku, pilih: [0, 2], identitas });
  cek('tanggal dari baris acuan (baris pertama)', campur.tanggalBayar, '05/03/2026');
  cek('tahun dari baris acuan', campur.tahun, '2026');

  // Satu kelompok Kwi1/Kwi2 → tanggal acuan, total kelompok, nomor bukti acuan.
  const kelompok = kwitansi.susunKwitansi({
    mode: 'rekening', baris: barisBku, pilih: [0, 1], kodeRekening: RK, identitas
  });
  cek('kelompok: total = jumlah anggota kelompok', kelompok.total, 800000);
  cek('kelompok: nomor = Bukti baris acuan (INDEX(BKU[Bukti],N1))', kelompok.nomor, 'BNU01');
  cek('kelompok: tanggal acuan', kelompok.tanggalBayar, '05/03/2026');

  // F8/F9 mode manual = uraian kode & daftar uraian baris manual dipisah ", ".
  const manual = kwitansi.susunKwitansi({
    mode: 'manual',
    manual: [
      { uraian: 'Bunga A', volume: 1, biayaSatuan: 400000 },
      { uraian: 'Bunga B', volume: 1, biayaSatuan: 400000 }
    ],
    pilihan: { kodeRekening: RK, kodeKegiatan: KG }
  });
  cek('F8 manual = uraian kode + daftar uraian baris', manual.untukPembayaran, `${URAIAN_REK} : Bunga A, Bunga B`);
  cek('F9 manual = uraian kode kegiatan + daftar uraian baris', manual.keteranganKegiatan, `${URAIAN_KEG} : Bunga A, Bunga B`);

  // rangkaiUraian: tanpa uraian resmi, tanda pisah " : " tidak dipakai.
  cek('rangkaiUraian tanpa uraian resmi', kwitansi.rangkaiUraian('', ['a', 'b']), 'a, b');
  cek('rangkaiUraian tanpa daftar', kwitansi.rangkaiUraian('X', []), 'X');
  cek('rangkaiUraian keduanya', kwitansi.rangkaiUraian('X', ['a', 'b']), 'X : a, b');
}

console.log('\n9. NOMOR KWITANSI = NOMOR BUKTI BARIS ACUAN (sel L2)');
{
  // Tanpa nomor dari pemanggil, mesin WAJIB memakai nomor bukti baris acuan —
  // bukan usulan urut apa pun. Ini yang bikin nomor sempat tertahan di "BNU01".
  const perBaris = kwitansi.susunKwitansi({ mode: 'baris', baris: barisBku, pilih: [1], identitas });
  cek('nomor otomatis = bukti baris yang dipilih', perBaris.nomor, 'BNU02');
  const perBarisLain = kwitansi.susunKwitansi({ mode: 'baris', baris: barisBku, pilih: [2], identitas });
  cek('pindah baris → nomor ikut berubah', perBarisLain.nomor, 'BNU03');
  const diketik = kwitansi.susunKwitansi({ mode: 'baris', baris: barisBku, pilih: [1], nomor: 'BNU-999', identitas });
  cek('nomor yang diketik pemilik menang', diketik.nomor, 'BNU-999');
  const tanpaBukti = kwitansi.susunKwitansi({
    mode: 'baris',
    baris: [{ tanggal: '2026-03-05', kodeKegiatan: '02.02.01.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: '', uraian: 'Bunga bank', pengeluaran: 5000 }],
    pilih: [0], identitas
  });
  cek('baris tanpa bukti → nomor kosong (diisi tangan)', tanpaBukti.nomor, '');
}

console.log(`\n${'─'.repeat(60)}`);
console.log(`LULUS: ${lulus}   GAGAL: ${gagal}`);
try { fs.rmSync(DIR_UJI, { recursive: true, force: true }); } catch { /* biarkan */ }
console.log(gagal === 0 ? 'SEMUA UJI KWITANSI LULUS\n' : `ADA ${gagal} UJI GAGAL\n`);
process.exit(gagal === 0 ? 0 : 1);
