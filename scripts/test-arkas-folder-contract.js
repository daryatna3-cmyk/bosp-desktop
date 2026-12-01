'use strict';

/*
 * Kontrak Jalur A: pengambilan BKU/BHP dari folder aplikasi.
 * Dua lapis:
 *   1. statis — rute, pemanggilan saat start, dan pemuatan UI
 *   2. perilaku — folder, nama bulan, semester, berkas ganda, draf
 * Semua uji memakai folder sementara; data aplikasi tidak disentuh.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const akar = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');
const main = fs.readFileSync(path.join(akar, 'main.js'), 'utf8');
const html = fs.readFileSync(path.join(akar, 'public', 'index.html'), 'utf8');
const panel = fs.readFileSync(path.join(akar, 'public', 'arkas-folder.js'), 'utf8');
const modul = fs.readFileSync(path.join(akar, 'lib', 'berkas-arkas.js'), 'utf8');

/* ------------------------------------------------------------ 1. statis */
assert.ok(server.includes("app.get('/api/arkas/pindai', requireSchoolSession"), 'rute pindai harus ada dan terikat sesi sekolah');
assert.ok(server.includes("app.post('/api/arkas/simpan-draf', requireSchoolSession"), 'rute simpan draf harus ada');
assert.ok(server.includes("app.get('/api/arkas/draf', requireSchoolSession"), 'rute daftar draf harus ada');
assert.ok(server.includes("app.delete('/api/arkas/draf/:periode', requireSchoolSession"), 'rute hapus draf harus ada');
assert.ok(main.includes('siapkanFolderArkas()'), 'folder harus disiapkan saat aplikasi dibuka');
assert.ok(html.includes('arkas-folder.js'), 'panel UI harus dimuat index.html');
assert.ok(panel.includes("querySelector('.top-actions')"), 'tombol harus dipasang di topbar');
assert.ok(panel.includes('icon%20folder%20riwayat.png'), 'tombol memakai ikon yang disiapkan pemilik');
assert.ok(panel.includes('aksi.insertBefore(tombol, aksi.firstChild)'), 'tombol ARKAS dipasang paling kiri di topbar');
assert.ok(panel.includes('/api/arkas/pindai') && panel.includes('/api/arkas/simpan-draf'), 'panel harus memanggil rute baru');
assert.ok(!panel.includes('app.js?v=') && !panel.includes('function loadDatasetHistory'), 'panel tidak boleh menimpa fungsi riwayat lama');
assert.ok(server.includes("app.post('/api/sync-payload'"), 'jalur sinkron lama harus tetap ada');
assert.ok(!/replaceTransactionDataset\([^)]*status:\s*'DRAFT'/.test(server), 'draf tidak boleh ditulis ke tabel dataset (fungsi itu memaksa SYNCED)');
assert.ok(!modul.includes('copyFileSync') && !modul.includes('writeFileSync'), 'modul folder tidak boleh menulis atau menyalin berkas');

/* ------------------------------------------------------------ 2. perilaku */
const sementara = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-arkas-'));
process.env.BOSP_DATA_DIR = path.join(sementara, 'data');
const dokumen = path.join(sementara, 'Dokumen');
fs.mkdirSync(dokumen, { recursive: true });

const arkas = require(path.join(akar, 'lib', 'berkas-arkas.js'));
const draf = require(path.join(akar, 'lib', 'draf-lokal.js'));

const tahun = 2026;
const f1 = arkas.pastikanFolder({ dokumen, tahun });
assert.ok(fs.existsSync(f1.jenis.BKU) && fs.existsSync(f1.jenis.BHP), 'BKU dan BHP harus dibuat');
assert.strictEqual(f1.jenis.BKU, path.join(dokumen, 'Kertas Kerja BOSP', 'Tahun', '2026', 'BKU'), 'jalur folder harus persis');
const f2 = arkas.pastikanFolder({ dokumen, tahun });
assert.strictEqual(f2.dibuat.length, 0, 'panggilan kedua tidak boleh membuat ulang');
fs.rmSync(f1.tahunDir, { recursive: true, force: true });
const f3 = arkas.pastikanFolder({ dokumen, tahun });
assert.strictEqual(f3.dibuat.length, 3, 'folder yang terhapus harus dibuat ulang');

assert.strictEqual(arkas.bulanDariNama('Januari.pdf'), 1);
assert.strictEqual(arkas.bulanDariNama('BKU Februari 2026.pdf'), 2);
assert.strictEqual(arkas.bulanDariNama('bhp-des.pdf'), 12);
assert.strictEqual(arkas.bulanDariNama('gabungan.pdf'), null);

const susun = arkas.susunSemester({ tahun, perBulan: { 1: { BKU: {}, BHP: {} }, 7: { BKU: {}, BHP: {} }, 12: { BKU: {}, BHP: {} } } });
assert.deepStrictEqual(susun['Semester I 2026'].kurang, [2, 3, 4, 5, 6], 'Semester I kurang februari–juni');
assert.deepStrictEqual(susun['Semester II 2026'].kurang, [8, 9, 10, 11], 'Semester II kurang agustus–november');
const cek = arkas.periksaSinkron(susun['Semester I 2026']);
assert.strictEqual(cek.boleh, false, 'sinkron harus ditolak saat belum lengkap');
assert.ok(cek.pesan.includes('februari') && cek.pesan.includes('juni'), 'pesan harus menyebut bulan yang kurang');

const berkasContoh = path.join(sementara, 'contoh.pdf');
fs.writeFileSync(berkasContoh, '%PDF-1.4\n');
fs.copyFileSync(berkasContoh, path.join(f1.jenis.BKU, 'Januari.pdf'));
fs.copyFileSync(berkasContoh, path.join(f1.jenis.BKU, 'Januari (lama).pdf'));
const sekarang = new Date();
fs.utimesSync(path.join(f1.jenis.BKU, 'Januari.pdf'), sekarang, sekarang);
const tua = new Date(sekarang.getTime() - 3600000);
fs.utimesSync(path.join(f1.jenis.BKU, 'Januari (lama).pdf'), tua, tua);
const pindai = arkas.pindai({ dokumen, tahun, bacaPdf: async () => ({ bku: [], bhp: [] }) });
Promise.resolve(pindai).then(hasil => {
  const januari = hasil.berkas.filter(b => b.jenis === 'BKU' && b.bulan === 1);
  assert.strictEqual(januari.length, 1, 'satu bulan hanya boleh dipakai satu berkas');
  assert.strictEqual(januari[0].nama, 'Januari.pdf', 'berkas terbaru yang dipakai');
  assert.ok(hasil.peringatan.join(' ').includes('Januari (lama).pdf'), 'peringatan harus menyebut berkas yang dilewati');

  const simpan = draf.simpan({ npsn: '20233250', periode: 'Semester I 2026', tahun, semester: 1, bku: [{ uraian: 'x' }], bhp: [], sumber: ['Januari.pdf'], bulan: ['januari'], kurang: ['februari'] });
  assert.strictEqual(simpan.status, 'DRAFT', 'draf harus berstatus DRAFT');
  const daftar = draf.daftar({ npsn: '20233250' });
  assert.strictEqual(daftar.length, 1, 'draf harus muncul di daftar');
  assert.strictEqual(daftar[0].periode, 'Semester I 2026', 'nama draf mengikuti periode');
  const isi = draf.ambil({ npsn: '20233250', periode: 'Semester I 2026' });
  assert.strictEqual(isi.bku.length, 1, 'isi draf harus terbaca kembali');
  assert.ok(!fs.readdirSync(path.join(process.env.BOSP_DATA_DIR, 'draf'), { recursive: true }).some(n => /\.pdf$/i.test(String(n))), 'tidak boleh ada PDF di folder data');
  assert.strictEqual(draf.hapus({ npsn: '20233250', periode: 'Semester I 2026' }), true, 'draf harus bisa dihapus');
  assert.strictEqual(draf.daftar({ npsn: '20233250' }).length, 0, 'daftar kosong setelah dihapus');

  fs.rmSync(sementara, { recursive: true, force: true });
  console.log('kontrak berkas ARKAS: LULUS');
}).catch(e => { console.error('GAGAL: ' + e.message); process.exit(1); });


