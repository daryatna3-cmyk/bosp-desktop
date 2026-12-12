/* Uji kontrak: tombol topbar jadi "Simpan", dan sinkron langsung memakai tab Ekspor Paket.
 *
 * Yang dijaga:
 *   1. Tombol #btn-sync memakai ikon simpan dari folder ref dan tooltip "Simpan".
 *   2. Tiga rute sinkron ada, dan NPSN diambil dari SESI, bukan dari isi kiriman.
 *   3. "Kirim ke Admin" ada di dalam modal Ekspor Paket, bukan tombol topbar.
 *   4. Isi yang dikirim memakai baris dari paketEkspor (sama dengan berkas .bosp).
 *
 * Jalankan: node scripts/test-sinkron-tombol.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
let lulus = 0, gagal = 0;

function check(syarat, nama, info) {
  if (syarat) { lulus++; console.log('LULUS  ' + nama); }
  else { gagal++; console.log('GAGAL  ' + nama + (info ? '  [' + info + ']' : '')); }
}

const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
const serverJs = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
const paketEksporJs = fs.readFileSync(path.join(ROOT, 'lib', 'paket-ekspor.js'), 'utf8');
const sinkronJs = fs.readFileSync(path.join(ROOT, 'lib', 'sinkron-sekolah.js'), 'utf8');
const popupJs = fs.readFileSync(path.join(ROOT, 'public', 'peringatan-hak-cipta.js'), 'utf8');

/* ---------- 1. Tombol topbar ---------- */
const tombol = /<button[^>]*id="btn-sync"[^>]*>/.exec(indexHtml);
check(Boolean(tombol), 'tombol #btn-sync ada di topbar', '');
if (tombol) {
  check(/title="Simpan"/.test(tombol[0]), 'tooltip berubah jadi "Simpan"', tombol[0]);
  check(/aria-label="Simpan"/.test(tombol[0]), 'aria-label jadi "Simpan"', '');
  check(!/title="Sinkron"/.test(tombol[0]), 'tooltip "Sinkron" sudah hilang', '');
}
check(/id="btn-sync"[\s\S]{0,200}src="\/assets\/ikon-simpan\.png"/.test(indexHtml), 'ikon memakai public/assets', '');
/* Diperiksa pada elemen #btn-sync saja. Gambar yang sama masih dipakai tombol
 * Validasi Admin Kabupaten (index.html:601) — itu tombol lain, bukan sisa ikon
 * tombol simpan. */
if (tombol) {
  check(!/Penggantian%20Icon\/2\.png/.test(tombol[0]), 'elemen tombol simpan tidak memakai ikon lama', tombol[0]);
}
check(indexHtml.includes('Penggantian%20Icon/2.png'), 'ikon validasi admin tetap seperti semula', '');

const ikonSimpan = path.join(ROOT, 'public', 'assets', 'ikon-simpan.png');
check(fs.existsSync(ikonSimpan), 'berkas ikon simpan ada', ikonSimpan);
if (fs.existsSync(ikonSimpan)) {
  check(fs.statSync(ikonSimpan).size < 60000, 'ikon simpan di bawah 60 KB', fs.statSync(ikonSimpan).size + ' byte');
}

/* ---------- 2. Rute server ---------- */
check(serverJs.includes("app.get('/api/sinkron/status'"), 'rute status ada', '');
check(serverJs.includes("app.post('/api/sinkron/aktifkan'"), 'rute aktifkan ada', '');
check(serverJs.includes("app.post('/api/sinkron/kirim'"), 'rute kirim ada', '');

/* NPSN akun SEKOLAH tidak boleh diambil dari body: itu yang mencegah sekolah
 * mengirim atas nama sekolah lain.
 *
 * Sejak 2026-12-12 rute ini juga melayani akun ADMIN, yang memang tidak punya
 * NPSN di sesinya — jadi NPSN dari body hanya sah di dalam cabang admin, dan
 * wajib lolos pemeriksaan master sekolah + wilayah admin. */
const blokAktifkan = /app\.post\('\/api\/sinkron\/aktifkan'[\s\S]{0,4000}?\r?\n\}\);/.exec(serverJs);
check(Boolean(blokAktifkan), 'blok aktifkan terbaca utuh', '');
if (blokAktifkan) {
  check(/let npsn = user\.npsn;/.test(blokAktifkan[0]), 'aktifkan memakai NPSN dari sesi untuk sekolah', '');
  check(/if \(isAdminRole\(user\)\) \{[\s\S]*?req\.body\.npsn/.test(blokAktifkan[0]),
    'NPSN dari kiriman hanya dibaca di cabang admin', '');
  check(/NPSN_DI_LUAR_WILAYAH/.test(blokAktifkan[0]), 'NPSN admin dibatasi wilayahnya', '');
  check(!/npsn:\s*(req\.body|body\.)/.test(blokAktifkan[0]), 'aktifkan tidak menyerahkan NPSN kiriman apa adanya', '');
}
check(/requireSchoolOrAdminSession/.test(serverJs.slice(serverJs.indexOf('/api/sinkron/status'), serverJs.indexOf('/api/sinkron/status') + 250)),
  'rute sinkron dijaga sesi sekolah atau admin', '');

/* ---------- 3. Kirim memakai baris dari paketEkspor ---------- */
check(paketEksporJs.includes('return { ...hasil, periode, bku, bhp };'), 'paketEkspor mengembalikan bku & bhp', '');
const blokKirim = /app\.post\('\/api\/sinkron\/kirim'[\s\S]{0,4000}?\r?\n\}\);/.exec(serverJs);
check(Boolean(blokKirim), 'blok kirim terbaca utuh', '');
if (blokKirim) {
  check(/susunPaketSekolah\(/.test(blokKirim[0]), 'kirim menyusun lewat paketEkspor', '');
  check(/bku:\s*paket\.bku/.test(blokKirim[0]) && /bhp:\s*paket\.bhp/.test(blokKirim[0]), 'baris diambil dari paket', '');
  check(/schoolId:\s*req\.currentUser\.schoolId/.test(blokKirim[0]), 'schoolId dari sesi', '');
}

/* ---------- 4. UI di dalam modal Ekspor Paket ---------- */
check(/id="paket-ekspor-kirim"/.test(indexHtml), 'tombol Kirim ke Admin ada di modal Ekspor Paket', '');
check(/id="paket-ekspor-kirim"[\s\S]{0,200}Kirim ke Admin/.test(indexHtml), 'label tombol benar', '');
check(appJs.includes("$('#paket-ekspor-kirim')?.addEventListener('click', kirimPaketKeAdmin)"), 'tombol terhubung ke pengirim', '');
check(appJs.includes('async function kirimPaketKeAdmin'), 'fungsi pengirim ada', '');
check(appJs.includes("fetch('/api/sinkron/kirim'"), 'klien memanggil rute kirim', '');
/* Sejak 2026-12-12 kolom kode aktivasi TIDAK ADA di tab ini: satu-satunya pintu
 * adalah popup peringatan musik. Rute aktifkan tetap dipakai, tapi dari popup. */
check(!appJs.includes('async function aktifkanPerangkat'), 'tab Ekspor Paket tidak punya fungsi aktivasi sendiri', '');
check(!/id=\\?"sinkron-kode\\?"/.test(appJs), 'tab Ekspor Paket tidak menyisipkan kolom kode', '');
check(popupJs.includes("fetch('/api/sinkron/aktifkan'"), 'popup peringatan musik yang memanggil rute aktifkan', '');
/* Tombol topbar TIDAK boleh ikut mengirim ke cloud — itu yang bikin bingung. */
check(!/\$\('#btn-sync'\)\?\.addEventListener\('click',\s*\(\)\s*=>\s*\{[\s\S]{0,200}sinkron/i.test(appJs),
  'tombol topbar tidak dipakai untuk sinkron cloud', '');

/* ---------- 5. Modul sinkron tidak membocorkan kunci ---------- */
check(!sinkronJs.includes('service_role'), 'modul sinkron tidak memakai service_role', '');
check(sinkronJs.includes("'config', 'supabase-publik.json'") || sinkronJs.includes('supabase-publik.json'),
  'modul sinkron memakai konfigurasi publik', '');

console.log('');
console.log('HASIL: ' + (gagal ? 'GAGAL ' : 'LULUS ') + lulus + '/' + (lulus + gagal));
process.exit(gagal ? 1 : 0);
