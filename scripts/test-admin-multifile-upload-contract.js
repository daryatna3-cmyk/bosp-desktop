'use strict';
/*
 * Gate kontrak: jalur upload MULTI-FILE PDF untuk Admin Kecamatan.
 *
 * Latar: commit 2a34aee menambahkan `#regional-file-input` (multiple),
 * `handleRegionalFiles()`, dan endpoint POST /api/admin/region/upload-multi —
 * tetapi TIDAK memasang satu pun event listener untuk memanggil
 * handleRegionalFiles(). Akibatnya jalur batch itu tidak bisa dijangkau dari UI
 * (kode mati). Gate ini mengunci dua hal:
 *   A. WIRING  — ada event yang benar-benar memanggil handleRegionalFiles.
 *   B. FUNGSI  — batch dengan >1 file (bahkan lintas sekolah) benar-benar
 *                menghasilkan lebih dari satu kelompok siap sinkron.
 *
 * Tanpa bagian B, gate bisa lulus hanya karena string-nya ada padahal fungsinya
 * tidak pernah jalan — persis jebakan yang membuat bug ini lolos sebelumnya.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const regionalUpload = require('../lib/regional-upload-contract');

/* ---------- A. WIRING ---------- */

// Input multi-file harus benar-benar ada dan menerima banyak berkas.
assert.ok(/<input[^>]*id="regional-file-input"[^>]*multiple/.test(html), 'input multi-file regional ada dan memakai atribut multiple');

// Input itu harus punya listener yang memanggil handleRegionalFiles.
assert.ok(app.includes('regionalFileInput.addEventListener('), 'input multi-file regional punya listener change');
assert.ok(/regionalFileInput\.addEventListener\('change'[\s\S]{0,400}?handleRegionalFiles\(/.test(app), 'listener input multi-file memanggil handleRegionalFiles()');

// Titik masuk UI harus mengarah ke input multi-file untuk pengguna batch.
assert.ok(/function openPdfPicker\(\)\s*\{[\s\S]*?isMultiFileUploadUser\(\)[\s\S]*?regionalFileInput\.click\(\)/.test(app), 'tombol upload mengarah ke input multi-file untuk pengguna batch');
assert.ok(app.includes("$('#btn-upload').addEventListener('click'") && app.includes('openPdfPicker();'), 'tombol #btn-upload memakai openPdfPicker');
assert.ok(app.includes('takePdfFiles(e.dataTransfer.files)'), 'drop zone mengirim seluruh berkas ke takePdfFiles');
assert.ok(/if \(isMultiFileUploadUser\(\) && list\.length > 1\) return handleRegionalFiles\(list\)/.test(app), 'batch >1 berkas memakai jalur batch, 1 berkas tetap jalur koreksi');

/* ---------- B2. PEMBATASAN FITUR BATCH ---------- */
// Fitur batch diperuntukkan semua admin, tetapi sementara hanya aktif untuk akun Pro:
// Super Admin dan Admin Kecamatan Purwadadi.
const multiFn = /function isMultiFileUploadUser\(\)\s*\{([\s\S]*?)\n  \}/.exec(app);
assert.ok(multiFn, 'ada predikat khusus pengguna batch');
const multiBody = multiFn ? multiFn[1] : '';
assert.ok(multiBody.includes("user.role === 'SUPER_ADMIN'"), 'Super Admin termasuk pengguna batch');
assert.ok(/ADMIN_KECAMATAN[\s\S]*?purwadadi/i.test(multiBody), 'Admin Kecamatan Purwadadi termasuk pengguna batch (tanpa peduli huruf besar/kecil)');
assert.ok(!/ADMIN_KABUPATEN/.test(multiBody), 'Admin Kabupaten belum termasuk pengguna batch');

/* ---------- B3. TAMPILAN SETELAH BATCH ---------- */
// Setelah unggah batch, admin harus melihat datanya, bukan tab kosong.
assert.ok(app.includes("state.regionalSelectedNpsn = first.npsn"), 'sekolah aktif dipindah ke kelompok pertama setelah batch');
assert.ok(app.includes("state.current = state.bku.length ? 'bku'"), 'setelah batch mendarat di editor yang memuat baris PDF pertama');
assert.ok(!/state\.regionalStaged = Array\.isArray\(data\.groups\) \? data\.groups : \[\];[\s\S]{0,300}?switchModule\('rekap'\)/.test(app), 'tidak lagi berhenti di tab REKAP yang tampil kosong');
assert.ok(app.includes('const sourceLabel = (Array.isArray(first.files) && first.files.length ? first.files : files.map(x => x.name)).join'), 'label sumber PDF diambil dari berkas kelompok, bukan menebak dari nama berkas');
assert.ok(app.includes('renderRegionalSchoolSelectors();'), 'daftar sekolah disegarkan setelah batch');

// Endpoint server harus menerima array berkas.
assert.ok(server.includes("app.post('/api/admin/region/upload-multi', requireRegionalUpload, regionalUploadMiddleware.array('pdfs'"), 'endpoint upload-multi menerima array pdfs');
assert.strictEqual(regionalUpload.MAX_REGIONAL_FILES, 50, 'batas 50 berkas per batch');

/* ---------- B. FUNGSI ---------- */

const schools = [
  { id: 's1', npsn: '20232668', nama_sekolah: 'SD NEGERI CIDANGDEUR' },
  { id: 's2', npsn: '20232669', nama_sekolah: 'SD NEGERI EKABAKTI' }
];
const pdf = (npsn, namaSekolah, filename) => ({
  filename: filename || npsn + '.pdf',
  result: {
    meta: { npsn, namaSekolah },
    bku: [{ tanggal: '05-03-2026', kodeRekening: '5.1.1.01', uraian: 'Belanja', pengeluaran: '1000' }],
    bhp: []
  }
});

// Dua berkas dari dua sekolah berbeda -> dua kelompok terpisah.
const twoSchools = regionalUpload.groupParsedFiles([
  pdf('20232668', 'SD NEGERI CIDANGDEUR'),
  pdf('20232669', 'SD NEGERI EKABAKTI')
], schools);
assert.strictEqual(twoSchools.errors.length, 0, 'batch dua sekolah yang sah tidak menghasilkan error');
assert.strictEqual(twoSchools.groups.length, 2, 'batch 2 berkas lintas sekolah menghasilkan 2 kelompok');
assert.deepStrictEqual(
  twoSchools.groups.map(g => g.npsn).sort(),
  ['20232668', '20232669'],
  'kelompok memuat kedua NPSN'
);
for (const group of twoSchools.groups) {
  assert.ok(group.bku.length === 1, 'setiap kelompok membawa baris BKU dari PDF-nya');
  assert.strictEqual(group.year, 2026, 'tahun periode terbaca dari tanggal');
  assert.strictEqual(group.semester, 1, 'semester periode terbaca dari tanggal');
}

// Dua berkas BERBEDA dari sekolah yang sama -> satu kelompok dengan dua baris.
// (Library memang de-duplikasi nama berkas, jadi berkas harus beda nama seperti di dunia nyata.)
const sameSchool = regionalUpload.groupParsedFiles([
  pdf('20232668', 'SD NEGERI CIDANGDEUR', '20232668-bku.pdf'),
  pdf('20232668', 'SD NEGERI CIDANGDEUR', '20232668-bhp.pdf')
], schools);
assert.strictEqual(sameSchool.groups.length, 1, 'dua berkas sekolah sama digabung jadi satu kelompok');
assert.strictEqual(sameSchool.groups[0].bku.length, 2, 'baris kedua berkas digabung dalam kelompok yang sama');
assert.strictEqual(sameSchool.groups[0].files.length, 2, 'kedua nama berkas tercatat sebagai sumber kelompok');

/* ---------- C. PAJAK/RO: dropdown sekolah saja, tanpa kolom pencarian ---------- */

assert.ok(app.includes("const SEARCH_SHEETS = new Set(['Rekap_Semester I', 'REKAP BELANJA']);"), 'PAJAK dan RO keluar dari daftar sheet ber-pencarian');
assert.ok(!/SEARCH_SHEETS = new Set\(\[[^\]]*'(?:RO|PAJAK)'/.test(app), 'tidak ada sisa PAJAK/RO di daftar sheet ber-pencarian');
assert.ok(app.includes("const needsRegionalSchoolSelection = ['PAJAK', 'RO'].includes(mod.sheet) || DOC_SHEETS.has(mod.sheet);"), 'PAJAK dan RO tetap memakai daftar sekolah tersinkron');
assert.ok(app.includes("sel.classList.toggle('hidden', !needsRegionalSchoolSelection);"), 'dropdown sekolah tampil justru di PAJAK/RO');
assert.ok(app.includes("sw.classList.add('hidden');"), 'kolom pencarian disembunyikan untuk sheet di luar SEARCH_SHEETS');

console.log('Admin multi-file PDF upload contract tests: PASS');
