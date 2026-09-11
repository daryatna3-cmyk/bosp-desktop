'use strict';
/*
 * Kontrak: label pager baris mengikuti baris yang BENAR-BENAR TERLIHAT.
 *
 * Latar: label "Menampilkan X - Y dari N baris" dihitung hanya dari nomor halaman
 * (state.page x PAGE_SIZE), sedangkan tab editor merender SELURUH baris sekaligus
 * (isEditorScroll). Akibatnya label melacak tombol pager yang terakhir diklik, bukan
 * isi yang terlihat — tidak berubah saat digulir. Terukur di akun sekolah: BKU 544
 * baris, label berhenti di "529 - 544 dari 544" pada halaman ke-34.
 *
 * Yang dikunci di sini:
 *   - label dihitung dari baris pertama yang terlihat, memakai satuan PAGE_SIZE yang
 *     sama dengan pager (supaya angkanya tetap familiar);
 *   - penanda halaman aktif ikut diselaraskan;
 *   - pendengar gulir dipasang SEKALI pada tabel yang dipakai bersama;
 *   - label tidak diisi saat pager sekolah yang dipakai;
 *   - baris total ARKAS tidak dihitung sebagai data;
 *   - murni tampilan: state.page, data, dan hasil unduhan tidak diubah.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

/* ---------- 1. Label dihitung dari baris yang terlihat ---------- */

const fn = /function syncLabelPagerBaris\(\) \{[\s\S]*?\n  \}/.exec(app);
assert.ok(fn, 'fungsi syncLabelPagerBaris harus ada');
const kode = fn[0];

assert.ok(kode.includes("barisPertamaTerlihat(wrap, baris)"), 'halaman harus dihitung dari baris pertama yang terlihat');
assert.ok(kode.includes('Math.floor(barisPertamaTerlihat(wrap, baris) / PAGE_SIZE) + 1'),
  'satuan tetap PAGE_SIZE supaya angkanya sama dengan pager');
assert.ok(kode.includes("'Menampilkan ' + mulai + ' - ' + akhir + ' dari ' + total + ' baris'"),
  'teks label harus sama bentuknya dengan renderPager');

/* ---------- 2. Penanda halaman aktif ikut diselaraskan ---------- */

assert.ok(kode.includes("pager.querySelectorAll('.page-btn[data-page]')"), 'tombol pager ber-nomor harus dikenali');
assert.ok(kode.includes("b.classList.toggle('active', Number(b.dataset.page) === halaman)"), 'penanda halaman aktif diselaraskan');
assert.ok(app.includes('if (!opts.icon) b.dataset.page = String(page);'), 'nomor halaman disimpan di tombol pager');

/* ---------- 3. Pencarian baris memakai pembelahan, bukan penelusuran penuh ---------- */

const helper = /function barisPertamaTerlihat\(wrap, baris\) \{[\s\S]*?\n  \}/.exec(app);
assert.ok(helper, 'fungsi barisPertamaTerlihat harus ada');
assert.ok(helper[0].includes('>> 1'), 'pencarian baris harus memakai pembelahan agar tetap ringan');
// Patokan harus TEPI ATAS baris + offset gulir pager. Kalau memakai tepi bawah,
// atau tepi atas polos, baris SEBELUM tujuan masih ikut terhitung dan label
// meleset satu halaman tepat setelah tombol pager ditekan
// (terukur: klik halaman 34 menghasilkan label 513-528 yang berarti halaman 33).
assert.ok(helper[0].includes('getBoundingClientRect().top >= acuan'),
  'patokan baris acuan harus tepi atas baris, bukan tepi bawah');
assert.ok(!helper[0].includes('getBoundingClientRect().bottom > acuan'),
  'patokan tepi bawah tidak boleh dipakai lagi');

// Offset gulir pager harus SATU konstanta yang dipakai dua tempat, supaya label
// dan pengguliran tidak bisa berbeda patokan.
assert.ok(app.includes('const PAGER_SCROLL_OFFSET = 42;'), 'offset gulir pager harus satu konstanta bernama');
assert.ok(app.split('PAGER_SCROLL_OFFSET').length - 1 >= 3,
  'konstanta offset harus dipakai di perhitungan gulir DAN perhitungan label');
assert.ok(app.includes('target.offsetTop - PAGER_SCROLL_OFFSET'), 'pengguliran harus memakai konstanta itu');
assert.ok(helper[0].includes('wrap.getBoundingClientRect().top + PAGER_SCROLL_OFFSET'),
  'perhitungan label harus memakai konstanta yang sama');
assert.ok(!app.includes('target.offsetTop - 42'), 'angka 42 tidak boleh ditulis lepas lagi');

/* ---------- 4. Pendengar gulir dipasang sekali ---------- */

const pasang = app.split("wrapGulir.addEventListener('scroll'").length - 1;
assert.strictEqual(pasang, 1, 'pendengar gulir harus dipasang tepat satu tempat');
assert.ok(app.includes("wrapGulir.dataset.pagerLabelBound"), 'pemasangan harus dijaga supaya tidak berulang');
assert.ok(app.includes('{ passive: true }'), 'pendengar gulir harus pasif');
assert.ok(app.includes('requestAnimationFrame'), 'penyegaran label harus dijadwalkan per frame, bukan tiap kejadian gulir');

/* ---------- 5. Tidak mengisi label saat pager sekolah dipakai ---------- */

assert.ok(kode.includes("if (info.classList.contains('hidden')) { info.textContent = ''; return; }"),
  'saat pager sekolah yang dipakai, label harus DIKOSONGKAN — bukan sekadar dilewati, supaya tidak ada kalimat sisa');

/* ---------- 6. Baris total ARKAS tidak dihitung sebagai data ---------- */

assert.ok(kode.includes("rowType === 'total'"), 'baris total ARKAS harus dikecualikan dari hitungan');
assert.ok(kode.includes("if (total <= 0) return;"), 'tanpa data, label dari renderPager dibiarkan');

/* ---------- 7. Hanya tampilan ---------- */

['persistWorkbook', 'applyEdits', 'onCellEdit', 'fetch(', 'state.page ='].forEach(terlarang => {
  assert.ok(!kode.includes(terlarang), `fungsi label tidak boleh memanggil ${terlarang}`);
});

/* ---------- 8. Pemanggilan: setelah tabel dibangun, sekali per render ---------- */

const panggil = app.split('syncLabelPagerBaris();').length - 1;
assert.ok(panggil >= 2, 'label diselaraskan saat render dan saat gulir (ditemukan ' + panggil + ' pemanggilan)');

console.log('Pager label follows scroll tests: PASS');
