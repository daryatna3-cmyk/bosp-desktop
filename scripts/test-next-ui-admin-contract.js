'use strict';

const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const styleSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'style.css'), 'utf8');

const checks = [
  ['NEXT-01 admin boot state', "installAdminBootState();", "releaseAdminBootState();", 'Menyiapkan ruang admin'],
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

console.log('NEXT-01..NEXT-11 admin UI contract: PASS');
