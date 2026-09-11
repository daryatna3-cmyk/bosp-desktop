'use strict';
/*
 * Kontrak: menekan tombol pager pada TAB EDITOR tidak membangun ulang tabel.
 *
 * Latar: pada tab editor seluruh baris dirender sekaligus (BKU 544 baris, BHP 211,
 * RKAS 332). Sebelumnya setiap klik pager menjalankan renderTable() lagi — seluruh
 * tabel dibongkar dan dibuat ulang padahal datanya tidak berubah — lalu baru
 * menggulir. Itu pekerjaan boros terbesar pada perpindahan halaman.
 *
 * Yang dikunci di sini:
 *   - pada tab editor, klik pager TIDAK memanggil renderTable();
 *   - yang dibangun ulang hanya tombol pagernya (renderPager), supaya panah
 *     maju/mundur dan penanda halaman aktif tetap benar;
 *   - pada tab VIEWER, renderTable() TETAP dipanggil karena di sana halaman
 *     benar-benar memotong data;
 *   - pengguliran ke baris tujuan tidak berubah.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

const mk = /const mk = \(label, page, opts\) => \{[\s\S]*?\n    \};/.exec(app);
assert.ok(mk, 'fungsi pembuat tombol pager (mk) harus ditemukan');
const kode = mk[0];

// Percabangan tab editor vs tab viewer harus ada.
assert.ok(kode.includes('const modeGulir ='), 'tab editor harus dikenali terpisah');
assert.ok(kode.includes("state.current === 'bku'") && kode.includes("state.current === 'arkas'") && kode.includes("state.current === 'bhp'"),
  'tab editor yang memuat seluruh baris harus disebut lengkap');

// Tab editor: hanya pager yang dibangun ulang.
const posGulir = kode.indexOf('renderPager(total, totalPages);');
assert.ok(posGulir > 0, 'pada tab editor, hanya tombol pager yang dibangun ulang');

// renderTable SESUAI urutannya: hanya di cabang viewer, dan sebelum cabang editor.
const posRenderTable = kode.indexOf('renderTable(MODULES[state.current], state[state.current]);');
assert.ok(posRenderTable > 0, 'tab viewer tetap harus merender ulang tabelnya');
assert.ok(posRenderTable < posGulir, 'renderTable hanya boleh berada di cabang viewer');
assert.strictEqual(kode.split('renderTable(').length - 1, 1, 'renderTable hanya boleh dipanggil sekali di dalam mk');

// Cabang viewer harus keluar lebih dulu supaya tidak jatuh ke jalur gulir.
assert.ok(/if \(!modeGulir\) \{[\s\S]*?return;/.test(kode), 'cabang viewer harus keluar lebih dulu');

// Pengguliran ke baris tujuan tidak berubah.
assert.ok(kode.includes("wrap.scrollTo({ top: Math.max(0, target.offsetTop - PAGER_SCROLL_OFFSET), behavior: 'smooth' })"),
  'pengguliran ke baris tujuan memakai offset bersama PAGER_SCROLL_OFFSET');
assert.ok(kode.includes('#table-body tr:nth-child('), 'baris tujuan dihitung dari nomor halaman seperti semula');

// Label disegarkan setelah menggulir.
assert.ok(kode.includes('jadwalkanLabelPager();'), 'label harus disegarkan setelah pindah halaman');

// Hanya tampilan: tidak menyentuh data maupun unduhan.
['persistWorkbook', 'applyEdits', 'onCellEdit', 'fetch('].forEach(terlarang => {
  assert.ok(!kode.includes(terlarang), `pemindah halaman tidak boleh memanggil ${terlarang}`);
});

console.log('Pager click no table rebuild tests: PASS');
