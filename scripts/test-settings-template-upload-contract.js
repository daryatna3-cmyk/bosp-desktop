'use strict';
/*
 * Gate kontrak: tab PENGATURAN aktif untuk seluruh admin dan memuat jalur unggah
 * template Kertas Kerja.
 *
 * Permintaan 2026-09-11: "simpan modal/fungsi upload template di pengaturan" dan
 * "tab pengaturan aktifkan lagi di semua admin".
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

/* ---------- A. Tombol sidebar PENGATURAN adalah menu, bukan tab panel ---------- */

assert.ok(app.includes("const settingsToggle = document.querySelector('[data-nav-toggle=\"settings\"]');"), 'grup PENGATURAN ditemukan');
assert.ok(app.includes("settingsToggle?.classList.toggle('hidden', !(admin || desktopSchoolTemplateAccess || Boolean(window.bospDesktop)))"), 'grup PENGATURAN tampil sesuai role dan desktop');
assert.ok(/function switchModule\(mod, opsi = \{\}\) \{\s*if \(mod === 'pengaturan' \|\| mod === 'email-reset-admin'\)[\s\S]{0,500}?return;/.test(app), 'panel Pengaturan tersembunyi tidak bisa dibuka sebagai tab');
assert.ok(app.includes("function isAdminUser(user)"), 'predikat admin tersedia di klien');

/* ---------- B. Modal & panel unggah template tetap tersedia tanpa navigasi sidebar ---------- */

const settingsPanel = /<section id="panel-settings"[\s\S]*?<\/section>/.exec(html);
assert.ok(settingsPanel, 'panel PENGATURAN ditemukan');
const panelHtml = settingsPanel ? settingsPanel[0] : '';
assert.ok(/<section id="panel-settings" class="panel hidden"/.test(panelHtml), 'panel Pengaturan tetap tersembunyi dan tidak tampil sebagai tab');
assert.ok(html.includes('id="nav-group-settings"') && html.includes('id="settings-template-open"'), 'grup Pengaturan menyediakan pintasan template');
assert.ok(html.includes('id="stab-template"'), 'panel sumber daftar template tetap ada');
assert.ok(html.includes('id="tpl-upload-open"'), 'tombol unggah dari panel sumber masih ada');
assert.ok(html.includes('id="tpl-table"'), 'daftar versi template tetap tersedia');
assert.ok(/id="template-upload-modal"[^>]*class="history-modal centered-modal hidden"/.test(html), 'modal unggah template tersedia, tersembunyi, dan terpusat');
assert.ok(!app.includes("switchModule('pengaturan')"), 'pintasan sidebar tidak membuka tab/panel Pengaturan');
for (const field of ['template-file', 'template-jenis', 'template-tahun', 'template-semester', 'template-catatan', 'template-upload-submit']) {
  assert.ok(html.includes('id="' + field + '"'), 'field modal tersedia: ' + field);
}
assert.ok(/id="template-file"[^>]*accept="\.xlsx/.test(html), 'input berkas hanya menerima .xlsx');

/* ---------- C. Klien memanggil endpoint yang benar ---------- */

assert.ok(app.includes("fetch('/api/admin/templates')"), 'klien memuat daftar template');
assert.ok(/fetch\('\/api\/admin\/templates', \{ method: 'POST', body: fd \}\)/.test(app), 'klien mengunggah template sebagai multipart');
assert.ok(app.includes("fd.append('template', file)"), 'berkas dikirim pada field "template"');
assert.ok(app.includes("'/api/admin/templates/' + encodeURIComponent(item.templateId) + '/bind'"), 'klien mengikat template ke periode');
assert.ok(app.includes("'/api/admin/templates/' + encodeURIComponent(item.templateId) + '/status'"), 'klien dapat mengubah status template');
assert.ok(app.includes("if (btn.dataset.stab === 'template') loadTemplates();"), 'tab TEMPLATE memuat daftar saat dibuka');

/* ---------- D. Endpoint server & otorisasinya ---------- */

assert.ok(server.includes("const templateRegistry = require('./lib/template-registry');"), 'registry template di-require server');
assert.ok(server.includes("app.get('/api/admin/templates', requireTemplateAccess"), 'endpoint daftar template memakai akses khusus admin di web dan admin/sekolah di desktop');
assert.ok(server.includes("app.post('/api/admin/templates', requireTemplateAccess, templateUploadMiddleware.single('template')"), 'endpoint unggah template memakai akses khusus + multer single "template"');
assert.ok(server.includes("app.post('/api/admin/templates/:id/bind', requireTemplateAccess"), 'endpoint ikat periode memakai akses template');
assert.ok(server.includes("app.post('/api/admin/templates/:id/status', requireTemplateAccess"), 'endpoint ubah status memakai akses template');
assert.ok(/const requireAdminTemplate = requireRole\('SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'\)/.test(server), 'fallback web unggah template terbuka untuk seluruh role admin');
assert.ok(server.includes("const DESKTOP_MODE = String(process.env.BOSP_DESKTOP || '') === '1';") && /if \(DESKTOP_MODE && \['USER', 'SEKOLAH'\]\.includes\(user\.role\)\)/.test(server), 'akun sekolah hanya boleh kelola template melalui desktop');

/* ---------- E. Guard /api/settings tetap utuh ---------- */

// Panel PENGATURAN dibuka untuk seluruh admin, tetapi kode referensi tetap khusus
// SUPER_ADMIN — guard ini dikunci scripts/verify-authorization.js.
assert.ok(server.includes("app.get('/api/settings', requireSuperAdmin"), 'guard /api/settings tetap Super Admin');
assert.ok(app.includes("const isSuperAdmin = Boolean(state.currentUser && state.currentUser.role === 'SUPER_ADMIN');"), 'klien memeriksa role sebelum memanggil /api/settings');
assert.ok(/if \(isSuperAdmin\) \{[\s\S]{0,140}?fetch\('\/api\/settings'\)/.test(app), 'pemanggilan /api/settings dibatasi SUPER_ADMIN');
assert.ok(app.includes("card.classList.toggle('hidden', !isSuperAdmin)"), 'kartu kode referensi disembunyikan untuk role non-Super-Admin');

/* ---------- F. Panel sekolah desktop benar-benar mengelola template ---------- */

assert.ok(app.includes("const desktopSchoolTemplateAccess = Boolean(window.bospDesktop)"), 'Pengaturan TEMPLATE hanya dibuka untuk sekolah di desktop');
assert.ok(/if \(Boolean\(window\.bospDesktop\)[\s\S]{0,180}?await loadTemplates\(\)/.test(app), 'loader template sekolah desktop tetap tersedia');
assert.ok(/\$\('#settings-template-open'\)\?\.addEventListener\('click',[\s\S]{0,900}?openTemplateUploadModal\(\)/.test(app), 'pintasan template membuka modal tanpa navigasi ke panel Pengaturan');
assert.ok(html.includes('class="history-modal centered-modal hidden"') && /\.history-modal\.centered-modal\s*\{[^}]*align-items:\s*center;[^}]*justify-content:\s*center/.test(fs.readFileSync(path.join(root, 'public', 'style.css'), 'utf8')), 'modal unggah template berada di tengah layar');
assert.ok(/\.sidebar-settings \.nav-group-items\s*\{[^}]*bottom:\s*calc\(100% \+ 8px\)/.test(fs.readFileSync(path.join(root, 'public', 'style.css'), 'utf8')), 'daftar Pengaturan drop-up berada di atas tombol');

/* ---------- G. Unduhan memakai template terikat ---------- */

assert.ok(server.includes('templateRegistry.resolveTemplatePath('), 'unduhan admin memakai template yang diikat ke periode');
assert.ok(server.includes('const exportTemplate = templateTerikat || bawaanTemplate;'), 'template bawaan tetap dipakai bila belum ada ikatan');

console.log('Settings + template upload contract tests: PASS');
