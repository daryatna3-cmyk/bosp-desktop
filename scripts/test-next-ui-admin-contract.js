'use strict';

const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const styleSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');

const checks = [
  ['NEXT-01 admin boot state', "installAdminBootState();", "releaseAdminBootState();", 'Memuat data sekolah terpilih'],
  ['NEXT-02 sidebar labels', 'function applySidebarTooltips()', 'setAttribute(\'aria-label\', label)', 'button.dataset.tooltip = label'],
  ['NEXT-03 sidebar settings overflow guard', '.sidebar-settings .nav-item{overflow:visible;font-size:0;gap:0}', 'nav-item[data-tooltip]::after'],
   ['NEXT-04 narrow toolbar guard', '#editor-import-slot,#editor-regional-school-select,#view-search,#regional-school-select{max-width:100%;min-width:0', '.viewer-title-row .search-input{flex:1 1 180px;width:auto}', '} @media (max-width: 600px)', '#editor-import-slot,#editor-regional-school-select,#view-search,#regional-school-select{width:100%;flex-basis:100%}'],
   ['NEXT-07 penanda penghapusan tombol Tampilan Cetak', 'Tombol "Tampilan Cetak" + openDocumentPrintTab() DIHAPUS'],
  ['NEXT-05 module persistence and viewer fallback', 'const LAST_MODULE_KEY =', 'saveLastModule(state.currentUser, mod);', "if ($('#view-title')?.textContent.trim() === 'Sheet') $('#view-title').textContent = 'Viewer';", "allowedInitialModule = savedModule === 'arkas' && state.currentUser?.role === 'ADMIN_KABUPATEN' ? 'bku' : savedModule"],
  ['NEXT-06 regional school request cache', 'regionalSchoolsRequest: null', 'regionalSchoolsLoaded: false', 'if (state.regionalSchoolsLoaded) return state.regionalSyncedSchools;', "fetch('/api/admin/region/editor-schools')"]
];

for (const [label, ...needles] of checks) {
  for (const needle of needles) {
    if (!source.includes(needle)) throw new Error(`${label}: missing ${needle}`);
  }
}

// Nomor 14 (keputusan 64): pemilih sekolah berdiri di kanan baris judul viewer.
if (!styleSource.includes('#regional-school-select { margin-left: auto; }')) {
  throw new Error('NEXT-09 nomor 14: aturan #regional-school-select { margin-left: auto; } hilang dari public/style.css');
}

// UI-17 (keputusan 63): kolom pencarian admin harus anak LANGSUNG .editor-head-row,
// yaitu SESUDAH #editor-import-slot. Kalau ia berada di dalam .editor-title-row,
// sisi kanannya hanya tepi blok judul → secara visual berhenti di tengah halaman.
const htmlSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const slotIdx = htmlSource.indexOf('<div id="editor-import-slot"></div>');
const inputIdx = htmlSource.indexOf('id="editor-regional-school-select"');
if (slotIdx === -1 || inputIdx === -1 || inputIdx < slotIdx) {
  throw new Error('NEXT-08 UI-17: #editor-regional-school-select harus berada SETELAH #editor-import-slot di dalam .editor-head-row');
}
if (/<div class="editor-title-row">[\s\S]{0,400}?editor-regional-school-select/.test(htmlSource)) {
  throw new Error('NEXT-08 UI-17: kolom pencarian admin masih berada di dalam .editor-title-row');
}

// Keputusan 65 + 66: tombol "Tampilan Cetak" dihapus, fungsinya lewat Ctrl+P.
if (source.includes('btn-print-document')) throw new Error('NEXT-10: tombol "Tampilan Cetak" seharusnya sudah dihapus (keputusan 65 + 66)');
if (fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8').includes('btn-print-document')) throw new Error('NEXT-11: markup tombol "Tampilan Cetak" masih ada di public/index.html');

// B.1 nomor 1 (A-01/A-02): fase "peran belum diketahui" tidak boleh membocorkan elemen
// milik peran lain. Markup menandai `role-pending`, CSS menahannya, app.js melepasnya.
if (!htmlSource.includes('<body class="role-pending">')) {
  throw new Error('NEXT-12: <body> harus memakai kelas role-pending di public/index.html');
}
if (!styleSource.includes('.role-pending #panel-editor .top-row,')) {
  throw new Error('NEXT-12: aturan penahan fase memuat (.role-pending ... .top-row) hilang dari public/style.css');
}
if (!source.includes("document.body.classList.replace('role-pending', admin ? 'role-admin' : 'role-school');")) {
  throw new Error('NEXT-12: app.js tidak melepas kelas role-pending setelah peran terbaca');
}
// Pelepasan harus terjadi SETELAH tata letak per peran final (di renderEditor), bukan di boot,
// dan wajib punya jaring pengaman bila renderEditor tidak tercapai.
if (!source.includes("document.body.classList.contains('role-pending')")) {
  throw new Error('NEXT-12: jaring pengaman pelepasan role-pending hilang dari app.js');
}
if (!source.includes('Memuat data sekolah terpilih')) {
  throw new Error('NEXT-12: teks memuat yang disetujui (A-02) hilang dari app.js');
}
// Catatan pemilik 2026-09-18: ukuran card unggah PDF akun sekolah dikunci.
if (!styleSource.includes('#panel-editor #school-import-slot .import-box { height: 72px; min-height: 72px; flex: 0 0 auto; }')) {
  throw new Error('NEXT-13: ukuran card unggah PDF akun sekolah belum dikunci di public/style.css');
}

// A-05/A-06 (scope B.1 nomor 3): ikon kembar RKAS/LAM dibedakan; sidebar sempit tidak meluber.
if (!htmlSource.includes('<use href="#i-clock"/></svg>LAM BA REKON')) {
  throw new Error('NEXT-14 A-05: ikon LAM BA REKON harus berbeda dari RKAS (#i-file) - pakai #i-clock');
}
if (!styleSource.includes('@media (max-width: 430px) {')) {
  throw new Error('NEXT-14 A-06: aturan sidebar lebar sempit (<=430px) hilang dari public/style.css');
}

// Permintaan pemilik 2026-09-18 (di luar scope mana pun): RESET EMAIL pindah ke dalam
// tab PENGATURAN sebagai sub-tab; menu tersendiri di sidebar dihapus.
if (htmlSource.includes('data-module="email-reset-admin"') || htmlSource.includes('nav-email-reset-admin')) {
  throw new Error('NEXT-15: menu RESET EMAIL yang berdiri sendiri harus sudah dihapus dari sidebar');
}
if (!htmlSource.includes('data-stab="reset-email"') || !htmlSource.includes('id="stab-reset-email"')) {
  throw new Error('NEXT-15: sub-tab RESET EMAIL tidak ada di dalam #panel-settings');
}
if (!htmlSource.includes('id="email-reset-table"')) {
  throw new Error('NEXT-15: id email-reset-table harus dipertahankan agar logika lama tetap bekerja');
}
if (!source.includes("btn.dataset.stab === 'reset-email'")) {
  throw new Error('NEXT-15: app.js tidak memuat data reset email saat sub-tab dibuka');
}
if (source.includes("$('#nav-email-reset-admin')")) {
  throw new Error('NEXT-15: masih ada rujukan ke menu RESET EMAIL lama di app.js');
}

// A-11/SEK-07 (scope B.1 nomor 6): modul tersimpan wajib dipakai untuk SEMUA peran,
// bukan hanya jalur admin - akun sekolah juga harus kembali ke tab terakhir setelah reload.
if (!/adminMode\s*\?\s*\(allowedInitialModule \|\| 'bku'\)\s*:\s*\(allowedInitialModule \|\|/.test(source)) {
  throw new Error('NEXT-16: jalur non-admin tidak memakai allowedInitialModule (SEK-07 belum jalan)');
}

// A-11 (scope B.1 nomor 6): pemaksaan ke PENGATURAN AKUN tidak boleh mengotori modul
// terakhir pengguna (kalau dikotori, "kembali ke tab terakhir" tak pernah berlaku lagi).
if (!source.includes('if (keepModule) saveLastModule(data.user, keepModule);')) {
  throw new Error('NEXT-17: pemaksaan PENGATURAN AKUN masih menimpa modul terakhir pengguna');
}

console.log('NEXT-01..NEXT-17 admin UI contract: PASS');
