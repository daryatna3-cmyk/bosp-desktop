'use strict';
/*
 * Kontrak: tab RKAS TIDAK ditampilkan untuk ADMIN_KABUPATEN.
 *
 * Keputusan pemilik 2026-09-12: data RKAS untuk Admin Kabupaten sudah bisa dilihat dari
 * markas, sehingga tabnya hanya membingungkan.
 *
 * Yang dikunci:
 *   1. Penyembunyian memakai pola yang sudah ada (kelas `hidden`) — bukan menghapus elemen
 *      dan bukan menyentuh index.html (berkas zona beku).
 *   2. HANYA ADMIN_KABUPATEN yang disembunyikan. Role lain tetap melihat tabnya.
 *   3. Hanya tampilan: tidak ada perubahan pada data, perhitungan, maupun unduhan.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');

// Ambil blok penyembunyian: dari baris `const arkasTab ...` sampai baris toggle-nya.
const mulai = app.indexOf("const arkasTab = document.querySelector('.nav-item[data-module=\"arkas\"]')");
assert.ok(mulai >= 0, 'blok penyembunyian tab arkas harus ada');
// Jendela dipersempit ke baris keputusan itu saja: dari `const arkasTab` sampai akhir
// baris toggle-nya. Kalau jendelanya kelebaran, kode lain di bawahnya ikut terbaca dan
// uji jadi salah lapor.
const barisToggle = app.indexOf("classList.toggle('hidden', user.role === 'ADMIN_KABUPATEN')", mulai);
assert.ok(barisToggle > mulai, 'baris toggle harus ada setelah pengambilan elemen');
const blok = app.slice(mulai, app.indexOf('\n', barisToggle));

// 1. Pola: kelas hidden pada nav item, sama seperti tab PENGATURAN.
assert.ok(/classList\.toggle\('hidden', user\.role === 'ADMIN_KABUPATEN'\)/.test(blok),
  'tab arkas hanya boleh disembunyikan untuk ADMIN_KABUPATEN');
assert.ok(/querySelector\('\.nav-item\[data-module="arkas"\]'\)/.test(blok),
  'memakai pola nav item yang sudah ada, bukan menghapus elemen');

// 2. Hanya ADMIN_KABUPATEN — role lain tidak boleh ikut disembunyikan.
const barisKeputusan = blok.split('\n').filter(l => l.includes('classList.toggle')).join('\n');
assert.ok(!/ADMIN_KECAMATAN|SUPER_ADMIN|'USER'|'SEKOLAH'/.test(barisKeputusan),
  'baris keputusan tidak boleh menyebut role lain');

// 3. Tab RKAS tetap ada di index.html — hanya disembunyikan per role, tidak dihapus.
assert.ok(/data-module="arkas"/.test(html), 'tab arkas harus TETAP ada di index.html');

// 4. Hanya tampilan: tidak menyentuh data/unduhan di sekitar blok.
for (const terlarang of ['state.bku =', 'state.arkas =', 'persistWorkbook()', 'renderTable(', 'fetch(']) {
  assert.ok(!blok.includes(terlarang), 'penyembunyian tab tidak boleh menyentuh ' + terlarang);
}

console.log('Kontrak tab RKAS disembunyikan untuk Admin Kabupaten: PASS');
