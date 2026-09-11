'use strict';
/*
 * Kontrak: NAMA BERKAS SUMBER tidak lagi hilang saat Sinkron.
 *
 * Latar: isi kiriman Sinkron akun sekolah tidak memuat nama berkas sama sekali,
 * sehingga server menyimpan `source_filename` sebagai teks kosong. Akibatnya, setelah
 * halaman dimuat ulang, tab editor berbunyi "Belum ada file PDF" padahal tabelnya
 * berisi ratusan baris, dan asal-usul data tidak bisa ditelusuri. Terukur di basis
 * data: 16 dataset Kecamatan Purwadadi (BKU 7, BHP 7, RKAS 2) SEMUANYA kosong.
 *
 * Yang dikunci di sini:
 *   1. Isi kiriman Sinkron akun sekolah memuat `sourceFiles`, diambil dari berkas yang
 *      sedang dipakai (BKU, BHP, RKAS), tanpa duplikat dan tanpa nilai kosong.
 *   2. Cabang admin TIDAK ikut berubah — di sana nama berkas sudah disimpan server
 *      saat berkas diunggah, jadi tidak perlu dikirim dari sisi aplikasi.
 *   3. Seluruh medan lama pada isi kiriman tetap ada (tidak ada yang hilang).
 *   4. Jalur pemulihan memang mengembalikan `source_filename` ke aplikasi.
 *   5. Kotak unggah membedakan "belum ada data" dari "data ada tapi berkas belum
 *      tercatat" — tabel berisi data tidak boleh mengaku belum pernah ada berkas.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

/* ---------- 1. Isi kiriman Sinkron akun sekolah ---------- */

const sync = /async function syncPayload\(\) \{[\s\S]*?\n  \}/.exec(app);
assert.ok(sync, 'fungsi syncPayload harus ditemukan');
const kodeSync = sync[0];

const posSekolah = kodeSync.indexOf("body = { npsn: state.meta.npsn");
assert.ok(posSekolah > 0, 'cabang akun sekolah harus ditemukan');
// Ambil sampai penutup objeknya (bukan kurung kurawal pertama, karena ada `|| {}` di dalamnya).
const barisSekolah = kodeSync.slice(posSekolah, kodeSync.indexOf('};', posSekolah));

assert.ok(barisSekolah.includes('sourceFiles'), 'isi kiriman akun sekolah harus memuat sourceFiles');
assert.ok(kodeSync.includes('state.files && state.files.bku'), 'BKU harus ikut');
assert.ok(kodeSync.includes('state.files && state.files.bhp'), 'BHP harus ikut');
assert.ok(kodeSync.includes('state.arkasFile'), 'ARKAS harus ikut');
assert.ok(kodeSync.includes('new Set('), 'nama berkas tidak boleh duplikat');
assert.ok(kodeSync.includes('.filter(Boolean)'), 'nama berkas kosong tidak boleh ikut dikirim');

/* ---------- 2. Cabang admin tidak ikut berubah ---------- */

const cabangValidate = /url = '\/api\/admin\/region\/validate';[\s\S]*?body = \{[^}]*\};/.exec(kodeSync);
assert.ok(cabangValidate, 'cabang validasi Kabupaten harus ditemukan');
assert.ok(!cabangValidate[0].includes('sourceFiles'), 'cabang validasi tidak boleh ikut dikirimi sourceFiles');

const cabangMulti = /url = '\/api\/admin\/region\/sync-multi';[\s\S]*?body = \{[^}]*\};/.exec(kodeSync);
assert.ok(cabangMulti, 'cabang sync-multi harus ditemukan');
assert.ok(!cabangMulti[0].includes('sourceFiles'), 'cabang admin tidak perlu mengirim sourceFiles (server sudah menyimpannya saat unggah)');

/* ---------- 3. Tidak ada medan lama yang hilang ---------- */

['npsn: state.meta.npsn', 'meta: state.meta', 'periode: computePeriode(state.bku)',
  'adminPeriod: state.activeAdminPeriod || null', 'bku: state.bku', 'bhp: state.bhp',
  'derivedSnapshot: state.derivedSnapshot', 'documentEdits: state.documentEdits || {}'
].forEach(medan => {
  assert.ok(barisSekolah.includes(medan), `medan lama harus tetap ada: ${medan}`);
});

/* ---------- 4. Jalur simpan dan jalur pemulihan ---------- */

assert.ok(server.includes("sourceFiles: body.sourceFiles || []"),
  'endpoint sync-payload harus meneruskan sourceFiles ke penyimpanan');
assert.ok(server.includes('const files = sourceFiles.length ? sourceFiles : [payload.filename || null].filter(Boolean);'),
  'penyimpanan memakai sourceFiles, dengan cadangan payload.filename');
assert.ok(server.includes('sourceFilename: files.join(\', \')'),
  'nama berkas disimpan sebagai gabungan daftar berkas');
// Pemulihan: payload editor akun sekolah harus membawa source_filename.
assert.ok(server.includes('entry.datasets.push({ source_filename: item.sourceFilename'),
  'payload editor akun sekolah harus mengembalikan source_filename agar sempat dipulihkan');
assert.ok(app.includes("d.source_filename || d.sourceFilename"),
  'aplikasi harus membaca source_filename dari dataset saat memulihkan');

/* ---------- 5. Kotak unggah membedakan dua keadaan ---------- */

const posElse = app.indexOf("const jumlahBarisAda = state.current === 'arkas'");
assert.ok(posElse > 0, 'percabangan jumlah baris harus ada');
const blokPesan = app.slice(posElse - 120, posElse + 1500);

assert.ok(blokPesan.includes("$('#import-file').textContent = 'Berkas PDF tidak tercatat';"),
  'saat data ada tetapi berkas tidak tercatat, pesannya harus jujur');
assert.ok(blokPesan.includes("$('#import-file').textContent = 'Belum ada file PDF';"),
  'saat benar-benar belum ada data, pesan lama tetap dipakai');
assert.ok(/if \(jumlahBarisAda > 0\)/.test(blokPesan), 'pembeda harus berdasarkan jumlah baris yang ada');
// Baris total ARKAS tidak dihitung sebagai data.
assert.ok(blokPesan.includes("rows.filter(r => r.rowType !== 'total').length"),
  'baris total ARKAS tidak boleh dihitung sebagai data');
// Hanya teks tampilan.
['persistWorkbook', 'applyEdits', 'onCellEdit', 'fetch('].forEach(terlarang => {
  assert.ok(!blokPesan.includes(terlarang), `blok pesan tidak boleh memanggil ${terlarang}`);
});

console.log('Sync source filename tests: PASS');
