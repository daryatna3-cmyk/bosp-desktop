'use strict';

/*
 * test-diagnostik.js — kontrak paket laporan masalah (item 9, 2026-12-06).
 *
 * Yang dijaga:
 *   1. Kode tiket mudah dibacakan lewat telepon dan tidak memuat huruf yang tertukar.
 *   2. Paket berisi berkas yang dijanjikan, dan TIDAK memuat sandi/token.
 *   3. Saat server laporan belum dikonfigurasi, laporan TETAP tersimpan dan pengguna
 *      tetap menerima kode tiket — laporan tidak boleh hilang diam-diam.
 *   4. Saat pengiriman gagal (mis. luring), kegagalannya dilaporkan apa adanya.
 *   5. Saat pengiriman berhasil, hasilnya menyebut terkirim.
 *   6. Menu aplikasi benar-benar memanggil alur ini, dan skrip CLI memakai modul yang
 *      sama (dulu logikanya hanya di scripts/, yang tidak ikut dipaket).
 *
 * Tanpa internet: pengiriman diuji dengan fetch tiruan.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const JSZip = require('jszip');

const ROOT = path.resolve(__dirname, '..');
const diagnostik = require(path.join(ROOT, 'lib', 'diagnostik'));

let lulus = 0;
const gagal = [];
function cek(nama, syarat, catatan) {
  if (syarat) { lulus++; console.log('  OK   ' + nama); }
  else { gagal.push(nama + (catatan ? ' :: ' + catatan : '')); console.log('  GAGAL ' + nama + (catatan ? ' :: ' + catatan : '')); }
}

(async () => {
  console.log('\n1. Kode tiket');

  const kode = diagnostik.kodeTiket(new Date('2026-12-07T10:00:00Z'), Buffer.from([1, 2, 3, 4]));
  cek('berbentuk BOSP-YYYYMMDD-XXXX', /^BOSP-20261207-[A-Z2-9]{4}$/.test(kode), kode);
  cek('tanpa huruf yang mudah tertukar (I, O, 0, 1)',
    !/[IO01]/.test(kode.slice('BOSP-20261207-'.length)), kode);
  const banyak = new Set();
  for (let i = 0; i < 200; i += 1) banyak.add(diagnostik.kodeTiket());
  cek('200 kode acak hampir semuanya berbeda', banyak.size > 190, String(banyak.size));

  console.log('\n2. Isi paket');

  const isi = await diagnostik.susunZip({ zonaBeku: false });
  const zip = await JSZip.loadAsync(isi);
  for (const nama of ['info.json', 'lingkungan.json', 'basisdata.json', 'templat.json', 'paket.json', 'BACA-INI.txt']) {
    cek('paket memuat ' + nama, Boolean(zip.file(nama)));
  }
  const info = JSON.parse(await zip.file('info.json').async('string'));
  cek('info.json menyebut versi aplikasi', /^\d+\.\d+\.\d+$/.test(String(info.versi)), info.versi);
  const baca = await zip.file('BACA-INI.txt').async('string');
  cek('BACA-INI menyatakan tidak memuat isi BKU/BHP', /tidak berisi isi BKU\/BHP/i.test(baca));

  console.log('\n3. Penyamaran nilai rahasia');

  const samar = diagnostik.samarkanLingkungan({
    BOSP_DATA_DIR: 'C:\\data',
    SUPABASE_SERVICE_ROLE_KEY: 'rahasia-panjang-sekali',
    SUPABASE_URL: 'https://contoh.supabase.co?apikey=x',
    PATH: '/usr/bin',
    BOSP_TOKEN_UJI: 'abc'
  });
  cek('kunci rahasia diganti keterangan', samar.SUPABASE_SERVICE_ROLE_KEY === '(disamarkan, 22 karakter)', samar.SUPABASE_SERVICE_ROLE_KEY);
  cek('token BOSP juga disamarkan', samar.BOSP_TOKEN_UJI === '(disamarkan, 3 karakter)', samar.BOSP_TOKEN_UJI);
  cek('nilai rahasia tidak ikut keluar', !JSON.stringify(samar).includes('rahasia-panjang-sekali'));
  cek('kueri URL dibuang', samar.SUPABASE_URL === 'https://contoh.supabase.co', samar.SUPABASE_URL);
  cek('variabel tak relevan tidak ikut', samar.PATH === undefined);
  const zipRahasia = await JSZip.loadAsync(await diagnostik.susunZip({ zonaBeku: false }));
  const lingkunganPaket = await zipRahasia.file('lingkungan.json').async('string');
  cek('paket tidak memuat PATH sistem', !lingkunganPaket.includes('PATH'));
  cek('paket tidak memuat nilai rahasia', !lingkunganPaket.includes('rahasia-panjang-sekali'));

  console.log('\n4. Laporan tetap tersimpan saat server laporan belum ada');

  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-laporan-'));
  const hasilTanpaServer = await diagnostik.laporanMasalah({
    folder,
    zonaBeku: false,
    kode: 'BOSP-20261207-TEST',
    konfig: { url: '', kunci: '', bucket: 'laporan-masalah', siap: false }
  });
  cek('hasil menyatakan berhasil (berkas tersimpan)', hasilTanpaServer.ok === true, JSON.stringify(hasilTanpaServer));
  cek('kode tiket diberikan', hasilTanpaServer.kode === 'BOSP-20261207-TEST');
  cek('berkas benar-benar ada di folder laporan',
    Boolean(hasilTanpaServer.berkas) && fs.existsSync(hasilTanpaServer.berkas), hasilTanpaServer.berkas);
  cek('alasan belum terkirim dijelaskan',
    /belum dikonfigurasi/.test(String(hasilTanpaServer.alasan)), hasilTanpaServer.alasan);
  cek('berkasnya zip yang sah', fs.statSync(hasilTanpaServer.berkas).size > 300);

  console.log('\n5. Pengiriman gagal dilaporkan apa adanya');

  const gagalKirim = await diagnostik.kirimKeServer({
    kode: 'BOSP-20261207-GG01',
    isi: Buffer.from('x'),
    konfig: { url: 'https://contoh.invalid', kunci: 'kunci', bucket: 'laporan-masalah', siap: true },
    fetchImpl: async () => { throw new Error('getaddrinfo ENOTFOUND'); }
  });
  cek('galat jaringan tidak melempar, hanya dilaporkan',
    gagalKirim.terkirim === false && /galat jaringan/.test(gagalKirim.alasan), JSON.stringify(gagalKirim));

  const tolak = await diagnostik.kirimKeServer({
    kode: 'BOSP-20261207-GG02',
    isi: Buffer.from('x'),
    konfig: { url: 'https://contoh.invalid', kunci: 'kunci', bucket: 'laporan-masalah', siap: true },
    fetchImpl: async () => ({ ok: false, status: 403, text: async () => 'denied' })
  });
  cek('HTTP 403 dilaporkan dengan kodenya', /HTTP 403/.test(tolak.alasan), tolak.alasan);

  console.log('\n6. Pengiriman berhasil');

  let permintaan = null;
  const kirim = await diagnostik.kirimKeServer({
    kode: 'BOSP-20261207-OK01',
    isi: Buffer.from('isi-paket'),
    konfig: { url: 'https://contoh.supabase.co', kunci: 'eyJraW5jaQ', bucket: 'laporan-masalah', siap: true },
    fetchImpl: async (url, opsi) => { permintaan = { url, opsi }; return { ok: true, status: 200, text: async () => '' }; }
  });
  cek('hasil menyatakan terkirim', kirim.terkirim === true, JSON.stringify(kirim));
  cek('alamat tujuan memuat kode tiket', /laporan-masalah\/BOSP-20261207-OK01\.zip$/.test(String(kirim.alamat)), kirim.alamat);
  cek('memakai POST + apikey', permintaan && permintaan.opsi.method === 'POST' && permintaan.opsi.headers.apikey === 'eyJraW5jaQ');
  cek('kunci berawalan eyJ dipakai sebagai Bearer', permintaan && permintaan.opsi.headers.authorization === 'Bearer eyJraW5jaQ');

  const hasilTerkirim = await diagnostik.laporanMasalah({
    folder,
    zonaBeku: false,
    kode: 'BOSP-20261207-OK02',
    konfig: { url: 'https://contoh.supabase.co', kunci: 'kunci', bucket: 'laporan-masalah', siap: true },
    fetchImpl: async () => ({ ok: true, status: 200, text: async () => '' })
  });
  cek('alur penuh: terkirim + berkas lokal tetap disimpan',
    hasilTerkirim.terkirim === true && fs.existsSync(hasilTerkirim.berkas), JSON.stringify(hasilTerkirim));

  console.log('\n7. Pemasangan di aplikasi');

  const main = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
  const skrip = fs.readFileSync(path.join(ROOT, 'scripts', 'ekspor-diagnostik.js'), 'utf8');
  cek('menu Aplikasi memuat "Kirim Laporan Masalah…"', main.includes("label: 'Kirim Laporan Masalah…'"));
  cek('menu memanggil kirimLaporanMasalah', /click: \(\) => \{ kirimLaporanMasalah\(\); \}/.test(main));
  cek('fungsi kirimLaporanMasalah memakai lib/diagnostik',
    /async function kirimLaporanMasalah\(\)/.test(main) && /require\('\.\/lib\/diagnostik'\)\.laporanMasalah\(\)/.test(main));
  cek('pengguna selalu menerima kode tiket', /'Kode tiket: ' \+ hasil\.kode/.test(main));
  cek('tidak dijalankan dua kali bersamaan', /let laporanBerjalan = false;/.test(main) && /if \(laporanBerjalan\) \{/.test(main));
  cek('penawaran membuka folder berkas', /shell\.showItemInFolder\(hasil\.berkas\)/.test(main));
  cek('skrip CLI memakai modul yang sama, bukan logika kembar',
    /require\('\.\.\/lib\/diagnostik'\)/.test(skrip) && /diagnostik\.susunZip/.test(skrip));

  fs.rmSync(folder, { recursive: true, force: true });

  assert.ok(lulus + gagal.length >= 30, 'jumlah pemeriksaan tidak wajar');
  console.log('\nLAPORAN MASALAH: ' + (gagal.length ? 'GAGAL' : 'LULUS') + ' (' + lulus + ' pemeriksaan)');
  if (gagal.length) { for (const g of gagal) console.log('  - ' + g); process.exit(1); }
})().catch(error => {
  console.error('[test-diagnostik] gagal: ' + error.stack);
  process.exit(1);
});
