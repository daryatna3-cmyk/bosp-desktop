'use strict';
/*
 * Kontrak: TOMBOL TOOLBAR & CARD UNGGAH PDF PER PERAN.
 *
 * Keputusan pemilik:
 *   "untuk card upload pdf lu hide/hapus saja di semua role admin dan munculkan lagi card SALDO dan
 *    PENERIMAAN"                                     → sembunyikan card unggah, munculkan dua kartu
 *   "batasi tab ... fokus ke tab BKU dan BHP"        → hanya di BKU & BHP
 *   "ini khusus admin kecamatan ... tombol itulah yang lu ganti pungsinya menjadi 'Ganti PDF' dan
 *    'Pilih/Unggah PDF'"                             → tombol toolbar kecamatan jadi pengunggah
 *   "Review Data/Review PDF yang ada di SA dan admin kabupaten ... buang/hapus saja tombolnya"
 *   dan yang paling menentukan soal tata letak:
 *   "kalimat munculkan lagi, berarti dia sudah punya UKURAN CARD dan POSISI TEPATNYA masing masing.
 *    jadi lu tuh ga usah ubah ukuran lah ubah posisi lah."
 *
 * Itu sebabnya di sini dilarang: mengubah lebar kartu, mengubah display/justify baris kartu, dan
 * mengubah ukuran/posisi apa pun. Yang boleh hanya MENAMPAKKAN kembali apa yang tadinya disembunyikan.
 *
 * Beda elemen yang mudah tertukar:
 *   CARD unggah PDF : #import-box      TOMBOL toolbar : #btn-add-row
 *   Card SALDO      : #card-1          Card PENERIMAAN : #card-2
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public', 'style.css'), 'utf8');

/* ---------- 1. Review Data dibatalkan; SA & Kabupaten tanpa tombol ---------- */

assert.ok(!/openDataReview/.test(app), 'openDataReview harus sudah dibuang (tidak ada kode mati)');
assert.ok(!/review-data/.test(app), "aksi 'review-data' harus sudah dibuang");
assert.ok(!/Review%20Data\.png/.test(app), 'ikon Review Data tidak boleh dipakai lagi');
/* Sejak ada mode editor khusus ekspor (`exportOnlyEditor`), aturannya ditulis
 * dengan awalan itu. Uji lama menuntut baris persis tanpa awalan sehingga merah.
 * Yang dijaga tetap: kedua peran itu WAJIB tetap ada di daftar tanpa tombol.
 * Dibetulkan 2026-12-06. */
assert.ok(
  /const tombolDitiadakan = (exportOnlyEditor \|\| )?peranSekarang === 'SUPER_ADMIN' \|\| peranSekarang === 'ADMIN_KABUPATEN';/.test(app),
  'Super Admin & Admin Kabupaten harus tanpa tombol'
);
assert.ok(
  /exportOnlyEditor/.test(app),
  'penanda exportOnlyEditor harus dikenali (dipakai aturan tombol)'
);
assert.ok(
  /if \(tombolDitiadakan\) \{[\s\S]{0,160}addButton\.dataset\.action = '';/.test(app),
  'tombol kedua peran itu harus dikosongkan'
);

/* ---------- 2. Admin Kecamatan: tombolnya jadi pengunggah PDF ---------- */

assert.ok(/const tombolUnggahKecamatan = peranSekarang === 'ADMIN_KECAMATAN';/.test(app), 'aturan kecamatan harus ada');
assert.ok(
  /\+ \(fname \? 'Ganti PDF' : 'Pilih\/Unggah PDF'\);/.test(app),
  "label harus 'Ganti PDF' bila sudah ada berkas, 'Pilih/Unggah PDF' bila belum"
);
assert.ok(/addButton\.dataset\.action = 'upload-pdf';/.test(app), "aksi harus 'upload-pdf'");
assert.ok(
  /if \(action === 'upload-pdf'\) \{[\s\S]{0,120}openPdfPicker\(\);/.test(app),
  'aksi itu harus memakai pemilih berkas yang sama (openPdfPicker)'
);

/* ---------- 3. Akun sekolah tidak berubah ---------- */

assert.ok(/addButton\.dataset\.action = 'review-pdf';/.test(app), 'akun sekolah tetap Review PDF');
assert.ok(/\$\('#btn-upload'\)\.textContent = 'Ganti PDF';/.test(app) && /\$\('#btn-upload'\)\.textContent = 'Pilih PDF';/.test(app), 'label di dalam card unggah (sekolah) tidak ikut berubah');

/* ---------- 4. "Munculkan lagi": jangan ubah ukuran/posisi ---------- */

assert.ok(
  /editorPanel\.classList\.toggle\('regional-editor-compact', regionalEditor\)/.test(app),
  'mode ringkas dipakai kembali — dialah yang menghapus ruang kosong'
);
assert.ok(
  /if \(regionalEditor\) slotKartuRingkas\.appendChild\(kartuRingkas\);/.test(app),
  'kartu SALDO & PENERIMAAN harus MENGGANTIKAN POSISI card unggah PDF (#editor-import-slot)'
);
assert.ok(
  /kolomKartu\.insertBefore\(kartuRingkas, kolomKartu\.firstElementChild\)/.test(app),
  'untuk akun sekolah, kartunya dikembalikan ke .summary-col'
);
assert.ok(
  /const slotKartuRingkas = \$\('#editor-import-slot'\);/.test(app),
  'slot yang dipakai harus slot milik aplikasi sendiri, bukan posisi karangan'
);

assert.ok(
  !/kartuRingkas\.forEach/.test(app) && !/cardsRowEl/.test(app) && !/topRowEl/.test(app),
  'DILARANG mengarang ukuran/lebar kartu — pemilik: "ga usah ubah ukuran lah"'
);
assert.ok(
  !/cardsRowEl\.style\./.test(app) && !/topRowEl\.style\./.test(app) && !/style\.justifyContent/.test(app),
  'DILARANG mengubah posisi/display baris kartu — pemilik: "ga usah ... ubah posisi lah"'
);
assert.ok(
  !/style\.setProperty\('display'/.test(app),
  'tidak boleh menyetel display apa pun pada kartu/baris kartu'
);

/* ---------- 5. Card unggah PDF disembunyikan HANYA di BKU & BHP untuk peran admin ---------- */

assert.ok(
  /const regionalEditor = admin && \(state\.current === 'bku' \|\| state\.current === 'bhp'\);/.test(app),
  'batasnya HANYA tab BKU & BHP — di RKAS card unggah tetap tampil'
);
/* Syaratnya kini `regionalEditor || exportOnlyEditor` (mode editor khusus ekspor).
 * Uji lama menuntut syarat persis `regionalEditor` saja sehingga merah, padahal
 * kartu unggah tetap disembunyikan untuk editor regional. Dibetulkan 2026-12-06. */
assert.ok(
  /importBoxEl\.classList\.toggle\('hidden', regionalEditor( \|\| exportOnlyEditor)?\);/.test(app),
  'card unggah disembunyikan dengan syarat itu'
);
assert.ok(!/importBoxEl\.classList\.toggle\('hidden', admin\);/.test(app), 'jangan menyembunyikan hanya karena peran admin (card-nya hilang di RKAS)');
assert.ok(/else if \(schoolImportSlot\) schoolImportSlot\.appendChild\(importBoxEl\);/.test(app), 'akun sekolah tetap memakai kartu unggahnya');

/* ---------- 6. Aturan aslinya masih ada di berkas CSS zona beku ---------- */

assert.ok(/\.regional-editor-compact \.cards-row,/.test(css), 'aturan asli penyembunyi baris kartu harus tetap ada');
assert.ok(/\.cards-row \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); gap: 12px; \}/.test(css), 'bentuk asli .cards-row (ukuran & posisi asli kartu) tidak boleh diubah');
assert.ok(/id="import-box"/.test(fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8')), 'markah card unggah tetap ada di index.html');

console.log('OK  kontrak peran & tata letak: card unggah hilang di BKU/BHP untuk admin, dua kartu DIMUNCULKAN LAGI tanpa mengubah ukuran/posisinya, kecamatan tombolnya jadi pengunggah, SA/Kabupaten tanpa tombol, sekolah tidak berubah');
