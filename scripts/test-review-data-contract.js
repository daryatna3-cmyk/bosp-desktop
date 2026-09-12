'use strict';
/*
 * Kontrak: REVIEW DATA untuk Super Admin & Admin Kabupaten.
 *
 * Keputusan pemilik 2026-09-12:
 *   "No 2 Review PDF jadi Review Data bro. dan ganti iconnya dengan 'Review Data' yang sudah
 *    gua siapkan difolder penggantian Icon."
 *   Ditegaskan lewat pilihan: pasang HANYA untuk admin (SA & Admin Kabupaten) — akun sekolah
 *   tetap Review PDF karena berkasnya masih ada di sesi unggah mereka. Isi panel: ringkasan
 *   angka + kelengkapan kolom.
 *
 * Sebab pergantiannya: berkas PDF hanya tersedia di sesi pengunggahnya, sedangkan admin tidak
 * pernah mengunggah berkas sekolah — jadi Review PDF selalu berujung "berkas belum tersedia".
 * Angka hasil mapping selalu ada karena tersimpan di basis data.
 *
 * Yang dikunci di sini:
 *   1. Hanya SUPER_ADMIN & ADMIN_KABUPATEN yang mendapat tombol Review Data.
 *   2. Akun sekolah TIDAK kehilangan Review PDF.
 *   3. Ikon Review Data memakai berkas yang disiapkan pemilik, dan berkasnya benar-benar ada.
 *   4. Tombol Review Data muncul berdasarkan ADA-TIDAKNYA DATA, bukan ada-tidaknya berkas PDF —
 *      sebab untuk admin berkas PDF justru sering tidak ada. Ini inti perbaikannya.
 *   5. Panel memuat ringkasan angka + kelengkapan kolom.
 *   6. Gaya tidak memakai kelas CSS baru: berkas CSS termasuk zona beku.
 *   7. Aksi review-data tersambung ke panelnya.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');

/* ---------- 1 & 4. Syarat munculnya tombol ---------- */

const syarat = /const peninjauData = Boolean\(state\.currentUser && \['SUPER_ADMIN', 'ADMIN_KABUPATEN'\]\.includes\(state\.currentUser\.role\)\);/.exec(app);
assert.ok(syarat, 'peninjauData harus dibatasi ke SUPER_ADMIN dan ADMIN_KABUPATEN saja');

const blokTombol = /if \(peninjauData && barisTabAktif\.length\) \{[\s\S]*?\} else if \(hasCurrentTabPdf\) \{/.exec(app);
assert.ok(blokTombol, 'tombol Review Data harus bersyarat DATA ada, bukan berkas PDF ada');
assert.ok(
  /const barisTabAktif = state\.current === 'arkas' \? state\.arkas : state\.current === 'bhp' \? state\.bhp : state\.bku;/.test(app),
  'syaratnya harus membaca baris tab yang sedang aktif'
);
assert.ok(
  !/if \(hasCurrentTabPdf && peninjauData\)/.test(app),
  'Review Data TIDAK boleh ikut bergantung pada ada-tidaknya berkas PDF'
);

/* ---------- 2. Akun sekolah tetap Review PDF ---------- */

assert.ok(
  /addButton\.innerHTML = '<img class="numbered-icon" src="\/ref-assets\/Penggantian%20Icon\/6\.png" alt="Review PDF" \/>Review PDF'/.test(app),
  'Review PDF harus tetap ada untuk akun non-admin'
);
assert.ok(
  /addButton\.dataset\.action = 'review-pdf';/.test(app),
  'aksi review-pdf harus tetap ada'
);
assert.ok(
  /addButton\.dataset\.action = 'viled-file';/.test(app),
  'aksi Viled File tidak boleh hilang'
);

/* ---------- 3. Ikon yang disiapkan pemilik ---------- */

assert.ok(
  /src="\/ref-assets\/Penggantian%20Icon\/Review%20Data\.png" alt="Review Data"/.test(app),
  'tombol admin harus memakai ikon Review Data dari folder penggantian Icon'
);

const berkasIkon = path.join(root, 'sample', 'ref', 'Penggantian Icon', 'Review Data.png');
assert.ok(fs.existsSync(berkasIkon), 'berkas ikon harus benar-benar ada di folder penggantian Icon: ' + berkasIkon);

const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
assert.ok(
  /app\.use\('\/ref-assets', express\.static\(path\.join\(__dirname, 'sample', 'ref'\)\)\);/.test(server),
  'alamat /ref-assets harus benar-benar melayani folder sample/ref'
);

/* ---------- 5. Isi panel ---------- */

assert.ok(/function openDataReview\(\) \{/.test(app), 'harus ada pungsi openDataReview');
const panel = /function openDataReview\(\) \{[\s\S]*?\n  \}/.exec(app);
assert.ok(panel, 'isi pungsi openDataReview harus ditemukan');
assert.ok(/mod\.sum1 \? mod\.sum1\.calc\(rows\)/.test(panel[0]), 'panel harus menampilkan ringkasan angka pertama');
assert.ok(/mod\.sum2 \? mod\.sum2\.calc\(rows\)/.test(panel[0]), 'panel harus menampilkan ringkasan angka kedua');
assert.ok(/Kelengkapan kolom/.test(panel[0]), 'panel harus memuat daftar kelengkapan kolom');
assert.ok(/berkas \|\| 'tidak tercatat'/.test(panel[0]), 'panel harus menyebut berkas sumber, termasuk bila tidak tercatat');
assert.ok(/mod\.fields \|\| \[\]/.test(panel[0]), 'kelengkapan kolom harus dihitung dari definisi kolom modul');

/* ---------- 6. Tidak ada kelas CSS baru (berkas CSS beku) ---------- */

assert.ok(
  /addButton\.className = 'btn-review-pdf';[\s\S]{0,200}Review Data/.test(app),
  'tombol Review Data harus memakai kelas gaya yang sudah ada (btn-review-pdf)'
);
assert.ok(
  !/btn-review-data/.test(app),
  'tidak boleh memakai kelas gaya baru — berkas CSS termasuk zona beku'
);
assert.ok(
  /wrap\.className = 'history-modal';/.test(panel[0]),
  'panel harus memakai kelas modal yang sudah ada'
);

/* ---------- 7. Aksi tersambung ---------- */

assert.ok(
  /if \(action === 'review-data'\) \{\s*openDataReview\(\);\s*return;\s*\}/.test(app),
  "aksi 'review-data' harus memanggil openDataReview"
);

console.log('OK  kontrak Review Data (admin saja, ikon baru, tanpa gaya baru, tetap berbasis angka) — semua syarat terpenuhi');
