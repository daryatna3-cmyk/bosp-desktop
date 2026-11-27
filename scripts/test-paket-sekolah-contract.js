'use strict';

/*
 * Gate kontrak: format paket `.bosp` sekolah (F1).
 *
 * Dua bagian, seperti gate lain di repo ini:
 *   A. FORMAT  — berkas yang ditulis memuat manifest + 3 tabel, tanpa tabel terlarang.
 *   B. PENOLAKAN — paket yang diubah/dipalsukan harus ditolak dengan kode yang tepat,
 *                  bukan diterima diam-diam.
 *
 * Jalankan: npm run test-paket-kecamatan
 */

const assert = require('assert');
const JSZip = require('jszip');

const paket = require('../lib/paket-sekolah');

let lulus = 0;
let gagal = 0;
const daftarGagal = [];

async function uji(nama, fn) {
  try {
    await fn();
    lulus += 1;
    console.log('PASS  ' + nama);
  } catch (e) {
    gagal += 1;
    daftarGagal.push(nama + ' → ' + (e && e.message));
    console.log('FAIL  ' + nama + ' → ' + (e && e.message));
  }
}

async function harusGagal(kode, fn) {
  let hasil = null;
  let galat = null;
  try {
    hasil = await fn();
  } catch (e) {
    galat = e;
  }
  if (!galat) {
    assert.fail('seharusnya ditolak dengan ' + kode + ', tetapi berhasil: ' + JSON.stringify(hasil && hasil.manifest));
  }
  assert.strictEqual(galat.kode || galat.code, kode, 'kode galat: ' + (galat.kode || galat.code) + ' (' + galat.message + ')');
  return galat;
}

/* ---------- contoh data satu sekolah ---------- */

const SEKOLAH = {
  id: 'sch-1',
  npsn: '20512345',
  nama_sekolah: 'SDN PURWADADI I',
  kecamatan: 'Purwadadi',
  kabupaten: 'Subang'
};
const PERIODE = { tahun: 2026, semester: 1 };

const BKU = [
  { tanggal: '2026-01-05', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '01', uraian: 'Belanja ATK', penerimaan: 0, pengeluaran: 150000, saldo: 9850000, source_row: 1 },
  { tanggal: '2026-01-08', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.02', nomor_bukti: '02', uraian: 'Belanja listrik', penerimaan: 0, pengeluaran: 250000, saldo: 9600000, source_row: 2 },
  { tanggal: '2026-02-01', kode_kegiatan: '1.02.01', kode_rekening: '5.1.1.01', nomor_bukti: '03', uraian: 'Belanja cetak', penerimaan: 0, pengeluaran: 100000, saldo: 9500000, source_row: 3 }
];
const BHP = [
  { tanggal: '2026-01-10', kd_jns: '1', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '01', id_barang: 'B001', uraian: 'Kertas HVS', jumlah: 10, harga_satuan: 55000, realisasi: 550000, source_row: 1 },
  { tanggal: '2026-01-12', kd_jns: '1', kode_kegiatan: '1.01.01', kode_rekening: '5.1.1.01', nomor_bukti: '02', id_barang: 'B002', uraian: 'Tinta printer', jumlah: 4, harga_satuan: 95000, realisasi: 380000, source_row: 2 }
];
const DATASET = [
  { id: 'ds-bku', dataset_type: 'BKU', status: 'SYNCED', source_filename: 'BKU 2026 S1.pdf' },
  { id: 'ds-bhp', dataset_type: 'BHP', status: 'SYNCED', source_filename: 'BHP 2026 S1.pdf' }
];

async function buatPaket(ubah) {
  const opsi = ubah || {};
  const hasil = await paket.tulisPaket({
    school: SEKOLAH,
    periode: PERIODE,
    datasets: DATASET,
    bku: BKU,
    bhp: BHP,
    uploadedAt: '2026-02-10T04:00:00.000Z',
    sourceHash: 'abc123',
    appVersion: '1.0.7'
  });
  return hasil;
}

/* Bongkar ZIP jadi map teks, ubah, lalu bangun ulang — meniru berkas yang dipalsukan. */
async function bongkar(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const isi = {};
  for (const nama of Object.keys(zip.files)) {
    if (zip.files[nama].dir) continue;
    isi[nama] = await zip.files[nama].async('string');
  }
  return isi;
}

async function bangun(isi) {
  const zip = new JSZip();
  for (const nama of Object.keys(isi)) zip.file(nama, isi[nama]);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

async function main() {
  const asli = await buatPaket();

  /* ---------- A. FORMAT ---------- */

  await uji('nama berkas mengikuti pola BOSP-<NPSN>-<tahun>-S<n>.bosp', () => {
    assert.strictEqual(asli.namaBerkas, 'BOSP-20512345-2026-S1.bosp');
  });

  await uji('manifest memuat format, versi, kind, NPSN, dan periode', () => {
    const m = asli.manifest;
    assert.strictEqual(m.format, 'bosp-export');
    assert.strictEqual(m.version, 1);
    assert.strictEqual(m.kind, 'school-sync');
    assert.strictEqual(m.npsn, '20512345');
    assert.deepStrictEqual(m.periode, { tahun: 2026, semester: 1 });
    assert.strictEqual(m.totalRows, BKU.length + BHP.length + DATASET.length);
  });

  await uji('isi ZIP hanya manifest + 3 tabel, tanpa tabel terlarang', async () => {
    const isi = await bongkar(asli.buffer);
    const nama = Object.keys(isi).sort();
    assert.deepStrictEqual(nama, ['manifest.json', 'tables/bhp.ndjson', 'tables/bku.ndjson', 'tables/transaction_datasets.ndjson']);
    for (const terlarang of paket.TABEL_DILARANG) {
      assert.ok(!nama.includes('tables/' + terlarang + '.ndjson'), 'tabel terlarang ikut: ' + terlarang);
    }
  });

  await uji('paket sekolah tidak memuat kata sandi di dalam isinya', async () => {
    const isi = await bongkar(asli.buffer);
    const gabungan = Object.values(isi).join('\n').toLowerCase();
    assert.ok(!gabungan.includes('password_hash'), 'password_hash muncul di paket');
    assert.ok(!gabungan.includes('kredensial_lokal'), 'kredensial_lokal muncul di paket');
  });

  await uji('bacaPaket mengembalikan isi yang identik dengan aslinya', async () => {
    const baca = await paket.bacaPaket(asli.buffer);
    assert.strictEqual(baca.manifest.npsn, '20512345');
    assert.deepStrictEqual(baca.manifest.periode, { tahun: 2026, semester: 1 });
    assert.strictEqual(baca.tables.bku.length, BKU.length);
    assert.strictEqual(baca.tables.bhp.length, BHP.length);
    assert.strictEqual(baca.tables.transaction_datasets.length, DATASET.length);
    assert.deepStrictEqual(baca.tables.bku[1], BKU[1]);
    assert.deepStrictEqual(baca.tables.bhp[0], BHP[0]);
  });

  await uji('nama sekolah dinormalisasi untuk perbandingan master', () => {
    assert.strictEqual(paket.normalisasiNama('  sdn  purwadadi   i '), 'SDN PURWADADI I');
  });

  /* ---------- B. PENOLAKAN ---------- */

  await uji('berkas bukan ZIP ditolak FILE_NOT_BOSP', async () => {
    await harusGagal('FILE_NOT_BOSP', () => paket.bacaPaket(Buffer.from('ini bukan paket bosp')));
  });

  await uji('berkas kosong ditolak FILE_NOT_BOSP', async () => {
    await harusGagal('FILE_NOT_BOSP', () => paket.bacaPaket(Buffer.alloc(0)));
  });

  await uji('isi tabel diubah tanpa memperbarui checksum → BERKAS_RUSAK', async () => {
    const isi = await bongkar(asli.buffer);
    isi['tables/bku.ndjson'] = isi['tables/bku.ndjson'].replace('Belanja ATK', 'Belanja ATK (diubah)');
    const palsu = await bangun(isi);
    const galat = await harusGagal('BERKAS_RUSAK', () => paket.bacaPaket(palsu));
    assert.ok(String(galat.message).includes('bku'), 'pesan tidak menyebut tabel bku');
  });

  await uji('satu baris dihapus tanpa memperbarui manifest → BERKAS_RUSAK', async () => {
    const isi = await bongkar(asli.buffer);
    const baris = isi['tables/bku.ndjson'].split('\n').filter(Boolean);
    isi['tables/bku.ndjson'] = baris.slice(0, -1).join('\n') + '\n';
    const palsu = await bangun(isi);
    await harusGagal('BERKAS_RUSAK', () => paket.bacaPaket(palsu));
  });

  await uji('paket migrasi penuh (kind desktop-migration) ditolak KIND_TIDAK_DIDUKUNG', async () => {
    const isi = await bongkar(asli.buffer);
    const manifest = JSON.parse(isi['manifest.json']);
    manifest.kind = 'desktop-migration';
    isi['manifest.json'] = JSON.stringify(manifest);
    await harusGagal('KIND_TIDAK_DIDUKUNG', async () => paket.bacaPaket(await bangun(isi)));
  });

  await uji('versi manifest lebih baru ditolak VERSI_TERLALU_BARU', async () => {
    const isi = await bongkar(asli.buffer);
    const manifest = JSON.parse(isi['manifest.json']);
    manifest.version = 99;
    isi['manifest.json'] = JSON.stringify(manifest);
    await harusGagal('VERSI_TERLALU_BARU', async () => paket.bacaPaket(await bangun(isi)));
  });

  await uji('tabel users disusupkan ditolak TABEL_TERLARANG', async () => {
    const isi = await bongkar(asli.buffer);
    isi['tables/users.ndjson'] = JSON.stringify({ username: 'admin', password_hash: 'x' }) + '\n';
    await harusGagal('TABEL_TERLARANG', async () => paket.bacaPaket(await bangun(isi)));
  });

  await uji('tabel users yang hanya dicatat di manifest.counts ditolak TABEL_TERLARANG', async () => {
    const isi = await bongkar(asli.buffer);
    const manifest = JSON.parse(isi['manifest.json']);
    manifest.counts.users = 1;
    isi['manifest.json'] = JSON.stringify(manifest);
    await harusGagal('TABEL_TERLARANG', async () => paket.bacaPaket(await bangun(isi)));
  });

  await uji('paket melebihi batas ukuran ditolak TERLALU_BESAR', async () => {
    await harusGagal('TERLALU_BESAR', () => paket.bacaPaket(asli.buffer, { maksByte: 64 }));
  });

  await uji('paket tanpa satu pun baris ditolak PAKET_KOSONG saat dibuat', async () => {
    await harusGagal('PAKET_KOSONG', () => paket.tulisPaket({ school: SEKOLAH, periode: PERIODE, datasets: [], bku: [], bhp: [] }));
  });

  await uji('dataset tanpa baris BKU/BHP ditolak DATASET_EMPTY saat dibaca', async () => {
    const kosong = await paket.tulisPaket({ school: SEKOLAH, periode: PERIODE, datasets: DATASET, bku: [], bhp: [] });
    await harusGagal('DATASET_EMPTY', () => paket.bacaPaket(kosong.buffer));
  });

  await uji('periode tidak valid ditolak PERIODE_TIDAK_VALID', async () => {
    await harusGagal('PERIODE_TIDAK_VALID', () => paket.tulisPaket({ school: SEKOLAH, periode: { tahun: 2026, semester: 3 }, datasets: DATASET, bku: BKU, bhp: BHP }));
  });

  await uji('NPSN kosong ditolak NPSN_WAJIB', async () => {
    await harusGagal('NPSN_WAJIB', () => paket.tulisPaket({ school: { nama_sekolah: 'SDN TANPA NPSN' }, periode: PERIODE, datasets: DATASET, bku: BKU, bhp: BHP }));
  });

  await uji('manifest tanpa NPSN ditolak BERKAS_RUSAK', async () => {
    const isi = await bongkar(asli.buffer);
    const manifest = JSON.parse(isi['manifest.json']);
    delete manifest.npsn;
    isi['manifest.json'] = JSON.stringify(manifest);
    await harusGagal('BERKAS_RUSAK', async () => paket.bacaPaket(await bangun(isi)));
  });

  console.log('');
  console.log('Hasil: ' + lulus + ' LULUS, ' + gagal + ' GAGAL');
  if (gagal) {
    console.log(daftarGagal.map(x => ' - ' + x).join('\n'));
    process.exit(1);
  }
}

main().catch(e => {
  console.error('GALAT UJI:', e);
  process.exit(1);
});
