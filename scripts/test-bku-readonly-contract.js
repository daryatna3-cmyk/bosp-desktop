'use strict';
/*
 * Gate kontrak: tab ARKAS, BKU, dan BHP bersifat read-only.
 *
 * Permintaan 2026-09-11: di tab BKU kolom AKSI dihapus, kolom yang dilebarkan hanya
 * URAIAN, dan tombol "Tambah Baris" yang ada di tab ARKAS/BKU/BHP dihilangkan.
 * Sesuai docs/SCOPE-GABUNGAN-BOSP.md §2.2 & §3 (data resmi ARKAS tidak boleh diubah
 * dari aplikasi).
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public', 'style.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');

/* ---------- A. Kolom AKSI tidak dirender ---------- */

assert.ok(/const showAction = false;/.test(app), 'kolom AKSI tidak dirender di tab editor mana pun (BKU/ARKAS/BHP)');
assert.ok(!/const showAction = state\.current !== 'arkas'/.test(app), 'aturan lama yang masih menampilkan AKSI di BKU sudah tidak ada');
assert.ok(app.includes("thAct.textContent = 'AKSI';"), 'sel header AKSI hanya dirender di balik kondisi showAction');

/* ---------- B. Tombol Tambah Baris dihilangkan ---------- */

assert.ok(app.includes("addButton.className = 'btn-outline hidden';"), 'tombol Tambah Baris disembunyikan di tab read-only');
assert.ok(!/addButton\.dataset\.action = 'add-row'/.test(app), 'tidak ada lagi aksi add-row yang bisa diklik');
assert.ok(app.includes("addButton.dataset.action = 'review-pdf';"), 'Review PDF tetap tersedia');
assert.ok(app.includes("addButton.dataset.action = 'viled-file';"), 'status Viled File tetap tersedia');
assert.ok(app.includes("addButton.dataset.action = '';"), 'aksi tombol dikosongkan saat tidak ada PDF');
// Handler klik tidak boleh lagi menyisipkan baris: label "Tambah Baris" dan
// penyisipan barisnya sudah dihapus seluruhnya.
assert.ok(!/>Tambah Baris/.test(app), 'tidak ada lagi label tombol "Tambah Baris" di markup app.js');
assert.ok(!/state\[state\.current\]\.push\(row\)/.test(app), 'jalur penyisipan baris baru sudah tidak ada');

/* ---------- C. Hanya kolom URAIAN yang dilebarkan ---------- */

assert.ok(
  /#data-table td\[data-field="uraian"\] \{[^}]*width: 100%[^}]*max-width: none/.test(css),
  'kolom URAIAN melebar (width 100%) dan batas 420px dilepas'
);
assert.ok(!/#data-table td\[data-field="uraian"\] \{ max-width: 420px/.test(css), 'aturan pembatas 420px pada URAIAN sudah diganti');

// Kolom lain tidak boleh ikut dilebarkan: aturan lebar lain tidak berubah jumlahnya.
const lebarLain = (css.match(/body\[data-module="(arkas|bhp)"\] #data-table th:nth-child/g) || []).length;
assert.ok(lebarLain >= 6, 'aturan lebar kolom ARKAS/BHP yang ada tetap dipertahankan (' + lebarLain + ' aturan)');

/* ---------- D. Sabuk pengaman CSS ---------- */

// Selektor ditulis sebagai satu grup, jadi hanya selektor terakhir yang langsung
// diikuti blok deklarasinya.
for (const mod of ['bku', 'bhp', 'arkas']) {
  assert.ok(css.includes('body[data-module="' + mod + '"] #data-table th.act'), 'header AKSI disembunyikan lewat CSS untuk ' + mod);
  assert.ok(css.includes('body[data-module="' + mod + '"] #data-table td.act'), 'sel AKSI disembunyikan lewat CSS untuk ' + mod);
}
assert.ok(
  /body\[data-module="arkas"\] #data-table td\.act \{ display: none; \}/.test(css),
  'grup selektor penutup memakai display: none'
);

/* ---------- E. Tombolnya memang ada di markup ---------- */

assert.ok(html.includes('id="btn-add-row"'), 'tombol #btn-add-row masih ada di markup (dipakai Review PDF / Viled File)');

console.log('BKU/ARKAS/BHP read-only contract tests: PASS');
