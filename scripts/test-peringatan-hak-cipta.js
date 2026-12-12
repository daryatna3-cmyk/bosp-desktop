/* Uji kontrak popup peringatan hak cipta lagu.
 *
 * Yang dijaga:
 *   - popup dibuat dari JS, BUKAN dari index.html / style.css (zona beku);
 *   - muncul saat sesi siap dan ikut ditutup saat keluar;
 *   - ada centang "Jangan ingatkan lagi" yang benar-benar menyimpan penanda;
 *   - gambar ilustrasi ada dan tidak membengkakkan paket.
 *
 * Jalankan: node scripts/test-peringatan-hak-cipta.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
let lulus = 0;
let gagal = 0;

function check(syarat, nama, info) {
  if (syarat) { lulus += 1; console.log('LULUS  ' + nama); }
  else { gagal += 1; console.log('GAGAL  ' + nama + (info ? '  [' + info + ']' : '')); }
}

const berkasModul = path.join(ROOT, 'public', 'peringatan-hak-cipta.js');
check(fs.existsSync(berkasModul), 'modul peringatan ada', berkasModul);
const modul = fs.readFileSync(berkasModul, 'utf8');

const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
const styleCss = fs.readFileSync(path.join(ROOT, 'public', 'style.css'), 'utf8');

/* ---------- 1. Zona beku dihormati ---------- */
check(!indexHtml.includes('bosp-peringatan-hak-cipta'), 'index.html tidak disentuh (zona beku)', '');
check(!indexHtml.includes('peringatan-hak-cipta.js'), 'index.html tidak menyuntik modul', '');
check(!styleCss.includes('hc-kartu'), 'style.css tidak disentuh (zona beku)', '');

/* ---------- 2. Dipasang dari app.js ---------- */
check(appJs.includes('pastikanPeringatanHakCipta();'), 'popup dipasang setelah sesi siap', '');
check(appJs.includes('sembunyikanPeringatanHakCipta();'), 'popup ditutup saat keluar', '');
/* Nomor versi ?v= sengaja tidak dipaku: setiap kali modul berubah, angkanya
 * dinaikkan supaya peramban tidak memakai salinan lama. Yang dijaga di sini
 * adalah modulnya benar-benar disuntik dari app.js. */
check(/peringatan-hak-cipta\.js\?v=\d+/.test(appJs), 'app.js menyuntik modul peringatan', '');

/* ---------- 3b. Tombol X dihapus total ---------- */
// Tombol X selalu terpotong (menempel keluar bingkai) walau guliran sudah
// dipindah, jadi pemilik minta dihapus. Menutup cukup lewat "Mengerti".
check(!modul.includes('hc-tutup'), 'tombol X benar-benar dihapus', 'masih ada sisa .hc-tutup');
check(!modul.includes('&times;'), 'tidak ada karakter X tersisa', '');
check(/\.hc-ok'\)\.addEventListener\('click'/.test(modul), 'Mengerti yang menutup popup', '');
check(/width:min\(600px,100%\)/.test(modul), 'lebar kartu 600px (diperkecil dari 760px)', '');
check(!/\.hc-kartu\{[^}]*overflow:\s*auto/.test(modul), 'kartu tidak memotong apa pun', 'overflow:auto masih di .hc-kartu');
check(/\.hc-dalam\{[^}]*overflow:\s*auto/.test(modul), 'gulir tetap di .hc-dalam', '');

/* ---------- 3c. Ikon segitiga dari folder ref ---------- */
check(modul.includes("IKON_SEGITIGA = 'assets/peringatan-segitiga.png'"), 'modul merujuk ikon segitiga', '');
check(/class=\\?"hc-segitiga\\?"[^>]*src=/.test(modul) || /<img class="hc-segitiga"/.test(modul), 'ikon segitiga dipasang sebagai gambar', '');
check(!/<span class="hc-segitiga">!<\/span>/.test(modul), 'kotak putih bertanda seru sudah diganti', '');
const segitiga = path.join(ROOT, 'public', 'assets', 'peringatan-segitiga.png');
check(fs.existsSync(segitiga), 'berkas ikon segitiga ada', segitiga);
if (fs.existsSync(segitiga)) {
  check(fs.statSync(segitiga).size < 60000, 'ikon segitiga di bawah 60 KB', fs.statSync(segitiga).size + ' byte');
}

/* ---------- 3. Bentuk yang diminta pemilik ---------- */
check(modul.includes('window.bospPeringatan'), 'modul mengekspor bospPeringatan', '');
check(modul.includes("ID_AKAR = 'bosp-peringatan-hak-cipta'"), 'id akar sesuai', '');
check(modul.includes('Jangan ingatkan lagi'), 'ada centang "Jangan ingatkan lagi"', '');
check(modul.includes('id="hc-jangan-ingatkan"') || modul.includes("id=\\\"hc-jangan-ingatkan\\\""), 'centang punya id', '');
check(modul.includes('hc-jangan-ingatkan') && modul.includes('checked'), 'centang dibaca saat ditutup', '');
check(/Mengerti/.test(modul), 'tombol Mengerti ada', '');
check(/Dilarang Memublikasikan/.test(modul), 'judul peringatan ada', '');
check(/berhak cipta/i.test(modul), 'uraian hak cipta ada', '');
check(/secara bijak dan sesuai dengan ketentuan/.test(modul), 'kalimat penutup ada', '');
check(/Peringatan/.test(modul), 'lencana Peringatan ada', '');

/* ---------- 4. Penanda "jangan ingatkan lagi" benar-benar dipakai ---------- */
check(modul.includes("KUNCI_SIMPAN = 'bosp.peringatanHakCipta.tutup'"), 'kunci localStorage tetap', '');
check(/localStorage\.setItem\(KUNCI_SIMPAN/.test(modul), 'centang menyimpan penanda', '');
check(/localStorage\.getItem\(KUNCI_SIMPAN\)/.test(modul), 'penanda dibaca sebelum tampil', '');
check(/sudahDisembunyikan\(\)\) return false/.test(modul), 'tidak tampil bila sudah ditandai', '');
// Menutup lewat X / Esc / latar TIDAK boleh dianggap "jangan ingatkan lagi".
check(/if \(centang && centang\.checked\) tandaiDisembunyikan\(\);/.test(modul),
  'hanya centang yang menyimpan penanda', '');

/* ---------- 5. Tidak muncul di layar masuk ---------- */
check(/app-shell/.test(modul), 'patokan tampil = #app-shell', '');
check(/'bosp:login-ready'/.test(modul), 'mendengar event login siap', '');

/* ---------- 5b. Kode Aktivasi pindah ke popup ini (2026-12-10) ----------
 * Satu-satunya tempat memasukkan kode aktivasi adalah popup ini. Yang dijaga:
 * kolomnya ada, diganti status sesudah kode masuk, dan Pengaturan Akun tidak
 * lagi menyimpan salinan kedua. */
check(modul.includes('id="hc-kode"'), 'popup punya kolom kode aktivasi', '');
check(modul.includes("fetch('/api/sinkron/aktifkan'"), 'kode dikirim ke /api/sinkron/aktifkan', '');
check(modul.includes("fetch('/api/sinkron/status'"), 'keadaan perangkat dibaca dari /api/sinkron/status', '');
check(modul.includes('id="hc-aktivasi-status"'), 'ada kotak status pengganti kolom', '');
check(/function tampilkanStatus/.test(modul), 'status MENUNGGU/AKTIF punya penyaji', '');
check(/MENUNGGU/.test(modul) && /sudah aktif/.test(modul), 'status menunggu dan aktif dibedakan', '');
check(!indexHtml.includes('account-aktivasi-section'), 'bagian kode aktivasi di Pengaturan Akun sudah dihapus', '');
check(!indexHtml.includes('aktivasi-kode-ui.js'), 'index.html tidak memuat skrip aktivasi lama', '');
check(!fs.existsSync(path.join(ROOT, 'public', 'aktivasi-kode-ui.js')), 'berkas aktivasi-kode-ui.js sudah dihapus', '');
/* Penanda "jangan ingatkan lagi" tidak boleh mengunci perangkat yang belum
 * pernah memasukkan kode: tanpa popup, kolomnya tidak bisa dijangkau. */
check(/tampilkanBilaPerlu/.test(modul) && /jenis === 'kolom'/.test(modul),
  'perangkat belum terdaftar tetap bisa membuka popup', '');

/* ---------- 5a. Status tampil tanpa jeda ----------
 * Popup tidak boleh menampilkan kolom kode lebih dulu lalu berganti status:
 * sekolah yang perangkatnya sudah aktif sempat melihat kolom kosong. */
check(/function ambilKeadaan/.test(modul), 'keadaan perangkat punya penjemput', '');
check(/function siapkanKeadaan/.test(modul), 'keadaan dijemput lebih awal (prefetch)', '');
check(/KUNCI_KEADAAN = 'bosp\.peringatanHakCipta\.keadaan'/.test(modul), 'jawaban terakhir disimpan di localStorage', '');
check(/siapkanKeadaan\(\);\s*\n\s*tampilkanBilaPerlu\(\);/.test(modul), 'prefetch dijalankan sebelum popup diputuskan tampil', '');
const badanBaca = modul.slice(modul.indexOf('async function bacaKeadaan'));
check(badanBaca.indexOf('keadaanTerakhir') < badanBaca.indexOf('await ambilKeadaan'),
  'jawaban tersimpan dipakai SEBELUM menunggu jaringan', '');
check(/function tampilkanMemeriksa/.test(modul) && /Memeriksa status perangkat/.test(modul),
  'ada keadaan "Memeriksa status perangkat…" saat jawaban belum ada', '');
const badanLepas = modul.slice(modul.indexOf('function lepas() {'), modul.indexOf('window.bospPeringatan = {'));
check(/removeItem\(KUNCI_KEADAAN\)/.test(badanLepas), 'jawaban tersimpan dibuang saat keluar akun', '');

/* ---------- 5b. Pintasan membuka lagi ----------
 * Popup bisa ditutup, dan setelah itu satu-satunya jalan kembali adalah
 * Ctrl+Shift+A. Uji ini menjaga pintasannya tetap ada, tetap memaksa tampil
 * (walau "jangan ingatkan lagi" dicentang), dan tidak bertabrakan dengan
 * pintasan aplikasi lain. */
check(/function onPintasan/.test(modul), 'ada pengendali pintasan', '');
check(/toLowerCase\(\) !== 'a'/.test(modul), 'pintasannya memakai huruf A', '');
check(/tampilkan\(true\)/.test(modul.slice(modul.indexOf('function onPintasan'))), 'pintasan memaksa popup tampil', '');
check(/document\.addEventListener\('keydown', onPintasan, true\)/.test(modul), 'pintasan terpasang di fase capture', '');
check(/e\.ctrlKey \|\| e\.metaKey/.test(modul) && /e\.shiftKey/.test(modul), 'butuh Ctrl (atau Cmd) + Shift', '');
check(!/tombol === 'a'/.test(fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8')),
  'Ctrl+Shift+A tidak dipakai pintasan aplikasi lain di main.js', '');

/* ---------- 5c. Akun admin: dilewati ikatan, tapi keadaan musiknya dijelaskan ----------
 * Admin tidak punya kode aktivasi (lib/ikatan-akun.js), jadi popup tidak boleh
 * menawarkan kolom kode kepada admin. Yang ditampilkan hanya keadaan musik di
 * laptop itu, karena token perangkat memang milik laptop, bukan akun. */
check(/function musikSiap/.test(modul) && /\/api\/musik\/drive\/status/.test(modul),
  'keadaan musik dibaca dari /api/musik/drive/status', '');
check(/res\.status === 401\) return \{ jenis: 'tanpa-akun' \}/.test(modul),
  '401 (belum ada sesi) tidak lagi disamakan dengan admin', '');
check(/res\.status === 403\) return \{ jenis: 'admin', musik: await musikSiap\(\) \}/.test(modul),
  '403 (akun admin) memakai keadaan musik, bukan kolom kode', '');
check(/function tampilkanAdmin/.test(modul) && /jenis === 'admin'\) tampilkanAdmin/.test(modul),
  'keadaan admin punya penyaji sendiri', '');
check(/akun admin tidak perlu kode aktivasi/.test(modul),
  'kalimat untuk admin menyebut kode aktivasi tidak diperlukan', '');
check(/if \(isi && isi\.jenis === 'admin'\) return;/.test(modul),
  'keadaan admin tidak ikut disimpan (tidak berkedip di layar sekolah)', '');

/* ---------- 6. Gambar ilustrasi ---------- */
const gambar = path.join(ROOT, 'public', 'assets', 'peringatan-musik-3d.png');
check(fs.existsSync(gambar), 'ilustrasi peringatan ada', gambar);
check(modul.includes("GAMBAR = 'assets/peringatan-musik-3d.png'"), 'modul merujuk ilustrasi itu', '');
if (fs.existsSync(gambar)) {
  const ukuran = fs.statSync(gambar).size;
  check(ukuran < 900000, 'ilustrasi di bawah 900 KB', ukuran + ' byte');
}

console.log('');
console.log('HASIL: ' + (gagal ? 'GAGAL ' : 'LULUS ') + lulus + '/' + (lulus + gagal));
process.exit(gagal ? 1 : 0);
