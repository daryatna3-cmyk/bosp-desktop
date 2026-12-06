'use strict';
/*
 * Kontrak: PROFIL SEKOLAH OLEH AKUN SEKOLAH.
 *
 * Permintaan pemilik 2026-09-12 (scope tambahan):
 *   "card sesi Verifikasi Daftar Sekolah kamu copy semua cardnya untuk kita pasang di semua akun
 *    sekolah. agar bisa mengganti daftar profil sekolah. konsep dan pungsinya masih sama ya bro.
 *    tapi ini hanya untuk merubah kalau salah satu dari kepala sekolah atau bendahara ada
 *    yang pensiun."
 *
 * Ditegaskan lewat pilihan: sekolah boleh LANGSUNG menyimpan (konsep sama seperti sesi verifikasi,
 * tanpa alur persetujuan).
 *
 * Yang dikunci di sini:
 *   1. Jalurnya hanya untuk akun sekolah, dan NPSN diambil dari SESI — bukan dari kiriman browser.
 *      Ini yang mencegah satu sekolah mengubah data sekolah lain.
 *   2. Hanya empat kolom yang boleh diubah: L (nama kepala), M (NIP kepala), N (nama bendahara),
 *      O (NIP bendahara). Kolom identitas sekolah tidak ikut ditulis.
 *   3. Penulisannya memakai mekanisme yang sudah dipakai sesi verifikasi (applyEdits ke
 *      DAFTAR SEKOLAH) — bukan mekanisme baru.
 *   4. Kartu tampil di akun sekolah, ditempel dari JS (berkas index.html termasuk zona beku).
 *   5. Ada alamat muat (GET) dan simpan (POST).
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');

/* ---------- 1. Hanya akun sekolah, NPSN dari sesi ---------- */

const ruteGet = /app\.get\('\/api\/school\/profile'[\s\S]*?\n\}\);/.exec(server);
const rutePost = /app\.post\('\/api\/school\/profile'[\s\S]*?\n\}\);/.exec(server);
assert.ok(ruteGet, 'harus ada alamat muat profil sekolah');
assert.ok(rutePost, 'harus ada alamat simpan profil sekolah');

for (const [nama, blok] of [['GET', ruteGet[0]], ['POST', rutePost[0]]]) {
  assert.ok(/isSchoolRole\(user\)/.test(blok), nama + ' harus dibatasi ke akun sekolah');
  assert.ok(/findSchoolByNpsn\(user\.npsn\)/.test(blok), nama + ' harus memakai NPSN dari SESI, bukan dari kiriman browser');
  assert.ok(!/req\.body[^\n]*npsn/.test(blok), nama + ' TIDAK boleh menerima NPSN dari kiriman browser');
}

/* ---------- 2. Hanya kolom yang disetujui yang boleh ditulis ----------
 * Diperbarui 2026-09-24: kolom **E (alamat)** ditambahkan karena fungs alamat
 * yang diminta pemilik — "alamat sekolah dapat dilengkapi dan disimpan ke
 * profil sekolah, tetap dipakai sampai diubah" (Buku Keputusan B.8). Sisanya
 * (NPSN B, nama C, kecamatan F, dan kolom akun P/Q/R) TETAP terlarang.
 */

const penulisan = rutePost[0].match(/cells\['([A-Z])' \+ found\.row\.r\]/g) || [];
const kolom = penulisan.map(x => x.match(/'([A-Z])'/)[1]).sort().join(',');
assert.strictEqual(kolom, 'E,L,M,N,O', 'hanya kolom E, L, M, N, O yang boleh ditulis (alamat + kepala + bendahara)');
for (const terlarang of ['B', 'C', 'D', 'F', 'P', 'Q', 'R']) {
  assert.ok(
    !new RegExp("cells\\['" + terlarang + "' \\+ found\\.row\\.r\\]").test(rutePost[0]),
    'kolom ' + terlarang + ' (identitas/akun) TIDAK boleh diubah dari penanda profil sekolah'
  );
}

const skema = fs.readFileSync(path.join(root, 'supabase', 'phase6-free-excel-quota-pro.sql'), 'utf8');
assert.ok(skema.length > 0, 'berkas migrasi harus tetap ada sebagai acuan');

/* ---------- 3. Mekanisme sama seperti sesi verifikasi ---------- */

assert.ok(
  /await applyEdits\('DAFTAR SEKOLAH', cells, \[\], CURRENT_XLSX, CURRENT_XLSX\);/.test(rutePost[0]),
  'penulisan harus memakai applyEdits ke DAFTAR SEKOLAH seperti sesi verifikasi'
);
assert.ok(
  /if \(!Object\.keys\(cells\)\.length\)/.test(rutePost[0]),
  'kiriman kosong harus ditolak, bukan menulis tanpa perubahan'
);

/* ---------- 3b. Kolom kepala/bendahara memang berisi data itu (patokan DAFTAR SEKOLAH) ---------- */

/* Nilai sel kini dirapikan lewat String(...).trim() dan ditulis satu per baris,
 * bukan lagi `c.L || ''` sebaris. Uji lama menuntut bentuk lama sehingga merah.
 * Yang dijaga tetap sama dan lebih ketat: URUTAN kolom tidak boleh tertukar
 * (L kepala, M NIP kepala, N bendahara, O NIP bendahara). Dibetulkan 2026-12-06. */
assert.ok(
  /kepalaSekolah: String\(cells\.L \|\| ''\)\.trim\(\),[\s\S]{0,140}nipKepala: String\(cells\.M \|\| ''\)\.trim\(\),[\s\S]{0,140}bendahara: String\(cells\.N \|\| ''\)\.trim\(\),[\s\S]{0,140}nipBendahara: String\(cells\.O \|\| ''\)\.trim\(\),/.test(server),
  'peta kolom DAFTAR SEKOLAH harus tetap: L kepala, M NIP kepala, N bendahara, O NIP bendahara'
);
assert.ok(
  /cells\['L' \+ found\.row\.r\] = String\(kepalaSekolah\)\.trim\(\)/.test(server),
  'sesi verifikasi pun menulis kepala sekolah ke kolom L — jadi rujukannya sama'
);

/* ---------- 4 & 5. Tampilan profil sekolah dan pemakaian alamat ---------- */

assert.ok(/function openSchoolProfile\(\) \{/.test(app), 'harus ada fungsi pembuka profil sekolah');
assert.ok(/\$\('#settings-school-profile-open'\)\?\.classList\.toggle\('hidden', !school\)/.test(app), 'menu Profil Sekolah hanya tampil untuk akun sekolah');
assert.ok(/\$\('#settings-school-profile-open'\)\?\.addEventListener\('click'/.test(app), 'item sidebar harus membuka profil sekolah');
assert.ok(/fetch\('\/api\/school\/profile'\)/.test(app), 'panel harus memuat profil dari endpoint yang tersedia');
for (const kolom of ['sp-kepala', 'sp-nip-kepala', 'sp-bendahara', 'sp-nip-bendahara']) {
  assert.ok(app.includes(kolom), 'kolom yang sudah ada harus tetap dipertahankan: ' + kolom);
}
assert.ok(app.indexOf('id="sp-nip-kepala"') < app.indexOf('id="sp-password-current"'), 'password saat ini harus berada setelah NIP Kepala Sekolah');
assert.ok(app.indexOf('id="sp-nip-bendahara"') < app.indexOf('id="sp-password-new"'), 'password baru harus berada setelah NIP Bendahara');
assert.ok(/fetch\('\/api\/admin\/change-password'/.test(app), 'password baru harus memakai endpoint ganti password yang ada');
assert.ok(/id="sp-alamat"[^>]*value=/.test(app) && !/id="sp-alamat"[^>]*readonly/.test(app), 'alamat harus dapat diedit pada profil sekolah');
assert.ok(/body: JSON\.stringify\(kirim\)/.test(app), 'profil termasuk alamat harus dikirim ke server');
assert.ok(/\$\('#account-password-section'\)\?\.classList\.toggle\('hidden', !admin\)/.test(app), 'form password pengaturan akun tidak boleh tampil untuk sekolah; fungsi admin tetap dipisahkan');
assert.ok(/toast\('Profil sekolah disimpan\.'\)/.test(app), 'harus ada pemberitahuan setelah profil berhasil disimpan');

const kwitansi = fs.readFileSync(path.join(root, 'public', 'kwitansi-ui.js'), 'utf8');
const sppd = fs.readFileSync(path.join(root, 'public', 'sppd-ui.js'), 'utf8');
assert.ok(/function perbaruiAlamatProfil\(alamat\)/.test(kwitansi) && /K\.kwitansi\.sekolah\.alamat = nilai/.test(kwitansi) && /renderPratinjau\(\)/.test(kwitansi), 'alamat yang disimpan harus memperbarui dan merender ulang kwitansi aktif');
assert.ok(/function perbaruiAlamatProfil\(alamat\)/.test(sppd) && /S\.identitas\.alamat = nilai/.test(sppd) && /teks\(i\.alamat\)/.test(sppd), 'alamat yang disimpan harus dipakai pada dokumen SPPD');

console.log('OK  kontrak profil sekolah (alamat + password) dan pemakaian alamat pada kwitansi/SPPD — semua syarat terpenuhi');
