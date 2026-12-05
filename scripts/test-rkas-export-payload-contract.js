'use strict';
/*
 * Kontrak: UNDUHAN EXCEL TAB RKAS KEMBALI BERISI, DAN JALUR UNDUHAN TAB UNDUH TIDAK TERSENTUH.
 *
 * Latar: hasil unduh RKAS keluar TANPA satu pun baris data. Terukur pada berkas
 * `RKAS_Hasil_Mapping (4).xlsx`: blok identitas terisi, tetapi sel di baris data (>=18) = 0,
 * sedangkan unduhan pembanding 2026-08-19 punya 3.552 sel di baris yang sama.
 *
 * Sebabnya: penulis berkas RKAS (`lib/xlsx-ops.js` exportArkas) membaca `payload.arkas`,
 * sedangkan pemuat payload berbasis basis data (`loadSchoolDbPayload`) tidak pernah mengisinya —
 * ia hanya memuat BKU dan BHP. Layar tetap normal karena rute layar memakai pungsi terpisah.
 *
 * Yang dikunci di sini:
 *   1. Pemuat payload punya jalan untuk mengikutkan RKAS + alamat, dan jalan itu MATI secara
 *      bawaan (default false) — supaya tidak ada pemanggil lama yang ikut berubah diam-diam.
 *   2. HANYA rute unduh tab RKAS (`/api/export-arkas`) yang menyalakannya.
 *   3. TIGA unduhan tab UNDUH (`/api/export-excel`, `/api/export-pdf`, `/api/export-full`)
 *      TIDAK menyalakannya dan TIDAK menyentuh `payload.arkas` sama sekali. Pemilik menyatakan
 *      jalur ini sudah 100% jadi dan meminta dikunci.
 *   4. Isi medan yang ditulis ke berkas RKAS tetap sama seperti sebelumnya (nama berkas, nama
 *      sekolah, alamat, kabupaten, provinsi, triwulan) — yang dipulihkan hanya datanya.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const guard = fs.readFileSync(path.join(__dirname, '..', 'docs', 'tests', 'tools', 'frozen-zone.js'), 'utf8');

/* ---------- 1. Pemuat payload punya jalan untuk RKAS, dan mati secara bawaan ---------- */

assert.ok(
  /async function loadSchoolDbPayload\(npsn, \{ periodId = null, required = true, forRkasExport = false \} = \{\}\) \{/.test(server),
  'loadSchoolDbPayload harus punya opsi forRkasExport dengan bawaan FALSE'
);

/* 2026-11-24: pemilik meminta unduhan memakai hasil upload terakhir walau belum
 * Sinkron, jadi resolveSchoolExportPayload mendapat opsi KEDUA `preferStaged`.
 * Kontrak yang diuji di sini tetap sama: forRkasExport mati secara bawaan. Karena
 * itu tanda tangan fungsi tidak lagi dikunci pada satu opsi saja — yang dikunci
 * adalah bawaan setiap opsinya FALSE, dan tidak ada opsi lain yang menyalakan
 * pemuatan RKAS. */
assert.ok(
  /async function resolveSchoolExportPayload\(req, body = \{\}, \{[^}]*forRkasExport = false[^}]*\} = \{\}\) \{/.test(server),
  'resolveSchoolExportPayload harus meneruskan opsi forRkasExport dengan bawaan FALSE'
);
assert.ok(
  /async function resolveSchoolExportPayload\(req, body = \{\}, \{[^}]*preferStaged = false[^}]*\} = \{\}\) \{/.test(server),
  'opsi preferStaged pun harus mati secara bawaan supaya pemanggil lama tidak berubah diam-diam'
);
assert.ok(
  !/forRkasExport = true/.test(server),
  'forRkasExport tidak boleh punya nilai bawaan TRUE di mana pun'
);

/* ---------- 2. Blok RKAS memakai pungsi yang sudah ada, bukan pungsi baru ---------- */

const blok = /if \(forRkasExport\) \{[\s\S]*?\n  \}/.exec(server);
assert.ok(blok, 'blok khusus RKAS harus ditemukan di loadSchoolDbPayload');

assert.ok(
  /loadSchoolArkasFromDb\(school, period\)/.test(blok[0]),
  'blok RKAS harus memakai loadSchoolArkasFromDb yang SUDAH ADA (dipakai layar), bukan pungsi baru'
);

assert.ok(
  /payload\.arkas = arkas \? arkas\.rows : \[\]/.test(blok[0]),
  'baris RKAS harus dipasang ke payload.arkas — inilah yang dibaca exportArkas'
);

assert.ok(
  /payload\.meta\.alamat = school\.alamat \|\| ''/.test(blok[0]),
  'alamat harus diisi supaya sel C6 pada berkas RKAS tidak kosong lagi'
);

/* ---------- 3. Hanya rute RKAS yang menyalakannya ---------- */

const pemakaianNyala = server.match(/forRkasExport: true/g) || [];
assert.strictEqual(
  pemakaianNyala.length, 1,
  'hanya SATU tempat yang boleh menyalakan forRkasExport, yaitu rute unduh tab RKAS'
);

const ruteRkas = /app\.post\('\/api\/export-arkas'[\s\S]*?\n\}\);/.exec(server);
assert.ok(ruteRkas, 'rute /api/export-arkas harus ditemukan');
assert.ok(
  /forRkasExport: true/.test(ruteRkas[0]),
  'rute /api/export-arkas harus menyalakan forRkasExport'
);

/* ---------- 4. Tiga unduhan tab UNDUH tidak tersentuh ---------- */

const ruteUnduh = {
  '/api/export-excel': /app\.post\('\/api\/export-excel'[\s\S]*?\n\}\);/.exec(server),
  '/api/export-pdf': /app\.post\('\/api\/export-pdf'[\s\S]*?\n\}\);/.exec(server),
  '/api/export-full': /app\.post\('\/api\/export-full'[\s\S]*?\n\}\);/.exec(server)
};

for (const [nama, isi] of Object.entries(ruteUnduh)) {
  assert.ok(isi, 'rute ' + nama + ' harus ditemukan');
  assert.ok(
    !/forRkasExport/.test(isi[0]),
    nama + ' TIDAK boleh menyalakan forRkasExport — jalur ini sudah 100% jadi'
  );
  assert.ok(
    !/payload\.arkas/.test(isi[0]),
    nama + ' TIDAK boleh menyentuh payload.arkas — jalur ini sudah 100% jadi'
  );
  assert.ok(
    /resolveSchoolExportPayload\(req, (req\.body \|\| \{\}|body)(?:\s*,\s*\{[^}]*\})?\)/.test(isi[0]),
    nama + ' harus tetap memanggil resolveSchoolExportPayload seperti semula (boleh dengan opsi preferStaged, TANPA forRkasExport)'
  );
}

/* ---------- 5. Tiga card di tab UNDUH tetap terpasang seperti semula ---------- */

for (const jangkar of [
  "bindTopDownload('#dl-excel', '/api/export-excel'",
  "bindTopDownload('#dl-pdf', '/api/export-pdf'",
  "$('#dl-full').addEventListener('click'",
  "download('/api/export-full', 'Template Kertas Kerja BOSP Lengkap.xlsx', payloadFull)"
]) {
  assert.ok(app.includes(jangkar), 'card tab UNDUH harus tetap terpasang: ' + jangkar);
}

/* ---------- 5b. Nama berkas unduhan RKAS mengikuti sekolah yang mengunduh ---------- */

assert.ok(
  /function rkasExportFilename\(payload = \{\}\) \{/.test(server),
  'harus ada pungsi penentu nama berkas RKAS'
);
assert.ok(
  /return `RKAS \$\{safeName \|\| 'Sekolah'\}\.xlsx`;/.test(server),
  "nama berkas RKAS harus berbentuk 'RKAS <nama sekolah>.xlsx'"
);
assert.ok(
  /res\.setHeader\('Content-Disposition', `attachment; filename="\$\{rkasExportFilename\(payload\)/.test(server),
  'header unduhan RKAS harus memakai nama berkas berbasis sekolah'
);
assert.ok(
  !/filename="RKAS_Hasil_Mapping\.xlsx"/.test(server),
  'nama generik RKAS_Hasil_Mapping.xlsx tidak boleh dipakai lagi untuk semua sekolah'
);

const handlerExcelRkas = /if \(state\.current === 'arkas'\) await download\('\/api\/export-arkas',[\s\S]{0,240}?\n/.exec(app);
assert.ok(handlerExcelRkas, 'pemanggilan unduh RKAS di browser harus ditemukan');
assert.ok(
  /'RKAS ' \+ \(namaSekolahRkas \|\| 'Sekolah'\) \+ '\.xlsx'/.test(handlerExcelRkas[0]),
  'browser harus memakai nama berkas yang memuat nama sekolah — nama dari Content-Disposition tidak terbaca saat unduhan lewat fetch + blob'
);
assert.ok(
  /state\.arkasMeta && state\.arkasMeta\.namaSekolah[\s\S]{0,80}state\.meta && state\.meta\.namaSekolah/.test(app),
  'nama sekolah diambil dari meta yang sedang aktif (arkasMeta lalu meta)'
);

/* ---------- 6. Jalur tab UNDUH benar-benar terkunci di penjaga ---------- */

for (const label of [
  'UNDUH card 1: /api/export-excel',
  'UNDUH card 2: /api/export-pdf',
  // Label region ini pernah diperluas menjadi 'rute /api/admin/export-* + /api/export-full'
  // ketika wilayah terkuncinya dilebarkan, tapi harapan tes ini tidak ikut diperbarui —
  // sehingga tes gagal terus walau penjaganya memang sudah benar. Dibetulkan 2026-09-17.
  'UNDUH card 3: rute /api/admin/export-* + /api/export-full',
  'UNDUH card 1 & 2: bindTopDownload',
  'UNDUH card 3: penangan tombol dl-full'
]) {
  assert.ok(
    guard.includes(label),
    'penjaga harus memuat region terkunci untuk: ' + label
  );
}

console.log('OK  kontrak unduhan RKAS + kunci jalur tab UNDUH: semua syarat terpenuhi');
