'use strict';
/*
 * Kontrak: label pager baris tidak menyisakan KALIMAT SISA saat pager sekolah yang
 * dipakai.
 *
 * Latar: public/index.html:544 menaruh teks bawaan "Menampilkan 1 - 0 dari 0 baris"
 * pada #page-info, dan baris 564 menaruh "Menampilkan 0 dari 0 sekolah" pada
 * #view-page-info. Teks itu hanya ditimpa oleh renderPager(). Pada akun editor
 * regional, tab BKU/BHP memakai pager SEKOLAH sehingga renderPager() tidak pernah
 * jalan — akibatnya kalimat bawaan itu tertinggal di dalam halaman. Saat diperiksa
 * langsung di akun admin kecamatan, #page-info yang tersembunyi memang berisi
 * "Menampilkan 1 - 0 dari 0 baris". Tidak terlihat pengguna, tetapi angka bawaan
 * itu pernah membuat pembacaan audit jadi keliru.
 *
 * Yang dikunci di sini:
 *   - saat pager sekolah aktif, label pager baris DIKOSONGKAN;
 *   - pengosongan hanya terjadi ketika pager sekolah aktif, supaya teks yang
 *     ditulis renderPager() untuk pager baris tidak terhapus;
 *   - hanya tampilan: tidak menyentuh data, state, filter scope, atau unduhan.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

const fn = /function renderRegionalSchoolPager\(\) \{[\s\S]*?\n  \}/.exec(app);
assert.ok(fn, 'fungsi renderRegionalSchoolPager harus ditemukan');
const kode = fn[0];

// Pengosongan label pager baris harus ada.
assert.ok(kode.includes("if (enabled && rowInfo) rowInfo.textContent = '';"),
  'label pager baris harus dikosongkan saat pager sekolah aktif');

// Harus bergantung pada `enabled`, bukan dikosongkan tanpa syarat.
assert.ok(!/^\s*rowInfo\.textContent = '';\s*$/m.test(kode),
  'pengosongan tidak boleh tanpa syarat — teks dari renderPager() akan ikut terhapus');

// Urutan: setelah tombol-tombol disembunyikan, dan sebelum keluar lebih awal.
const posToggle = kode.indexOf("rowPager.classList.toggle('hidden', enabled)");
const posBersih = kode.indexOf("if (enabled && rowInfo) rowInfo.textContent = '';");
const posReturn = kode.indexOf('if (!enabled) return;');
assert.ok(posToggle > 0 && posBersih > posToggle, 'pengosongan dilakukan setelah penyembunyian');
assert.ok(posReturn > posBersih, 'pengosongan harus tercapai sebelum keluar lebih awal');

// Teks bawaan yang jadi sumber masalah tetap tidak diubah di berkas beku.
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
assert.ok(html.includes('Menampilkan 1 - 0 dari 0 baris'),
  'teks bawaan index.html sengaja TIDAK diubah (berkas zona beku) — ditangani dari sisi JS');

// Hanya tampilan.
['persistWorkbook', 'applyEdits', 'onCellEdit', 'fetch(', 'regionalSelectedNpsn ='].forEach(terlarang => {
  assert.ok(!kode.includes(terlarang), `fungsi tampilan tidak boleh memanggil ${terlarang}`);
});

console.log('Pager label stale text tests: PASS');
