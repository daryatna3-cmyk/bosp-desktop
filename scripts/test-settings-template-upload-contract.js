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

/* ---------- A. Tab PENGATURAN aktif untuk admin ---------- */

const navBlock = /const systemSettings = document\.querySelector\('\.nav-item\[data-module="pengaturan"\]'\);([\s\S]*?);/.exec(app);
assert.ok(navBlock, 'gating nav PENGATURAN ditemukan');
assert.ok(/systemSettings\.classList\.toggle\('hidden', !admin\)/.test(navBlock[1]), 'PENGATURAN tampil untuk seluruh admin');
assert.ok(!navBlock[1].includes('SUPER_ADMIN'), 'PENGATURAN tidak lagi dikunci ke SUPER_ADMIN');
assert.ok(app.includes("function isAdminUser(user)"), 'predikat admin tersedia di klien');

/* ---------- B. Modal & panel unggah template ada di PENGATURAN ---------- */

const settingsPanel = /<section id="panel-settings"[\s\S]*?<\/section>/.exec(html);
assert.ok(settingsPanel, 'panel PENGATURAN ditemukan');
const panelHtml = settingsPanel ? settingsPanel[0] : '';
assert.ok(panelHtml.includes('data-stab="template"'), 'ada tab TEMPLATE di dalam PENGATURAN');
assert.ok(panelHtml.includes('id="stab-template"'), 'ada panel isi tab TEMPLATE');
assert.ok(panelHtml.includes('id="tpl-upload-open"'), 'ada tombol Unggah Template di PENGATURAN');
assert.ok(panelHtml.includes('id="tpl-table"'), 'ada daftar versi template');
assert.ok(/id="template-upload-modal"[^>]*class="history-modal hidden"/.test(html), 'modal unggah template tersedia dan tersembunyi awalnya');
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
assert.ok(server.includes("app.get('/api/admin/templates', requireAdminTemplate"), 'endpoint daftar template ada');
assert.ok(server.includes("app.post('/api/admin/templates', requireAdminTemplate, templateUploadMiddleware.single('template')"), 'endpoint unggah template memakai multer single "template"');
assert.ok(server.includes("app.post('/api/admin/templates/:id/bind', requireAdminTemplate"), 'endpoint ikat periode ada');
assert.ok(server.includes("app.post('/api/admin/templates/:id/status', requireAdminTemplate"), 'endpoint ubah status ada');
assert.ok(/const requireAdminTemplate = requireRole\('SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'\)/.test(server), 'unggah template terbuka untuk seluruh role admin');

/* ---------- E. Guard /api/settings tetap utuh ---------- */

// Panel PENGATURAN dibuka untuk seluruh admin, tetapi kode referensi tetap khusus
// SUPER_ADMIN — guard ini dikunci scripts/verify-authorization.js.
assert.ok(server.includes("app.get('/api/settings', requireSuperAdmin"), 'guard /api/settings tetap Super Admin');
assert.ok(app.includes("const isSuperAdmin = Boolean(state.currentUser && state.currentUser.role === 'SUPER_ADMIN');"), 'klien memeriksa role sebelum memanggil /api/settings');
assert.ok(/if \(isSuperAdmin\) \{[\s\S]{0,140}?fetch\('\/api\/settings'\)/.test(app), 'pemanggilan /api/settings dibatasi SUPER_ADMIN');
assert.ok(app.includes("card.classList.toggle('hidden', !isSuperAdmin)"), 'kartu kode referensi disembunyikan untuk role non-Super-Admin');

/* ---------- F. Unduhan memakai template terikat ---------- */

assert.ok(server.includes('templateRegistry.resolveTemplatePath('), 'unduhan admin memakai template yang diikat ke periode');
assert.ok(server.includes('const exportTemplate = templateTerikat || bawaanTemplate;'), 'template bawaan tetap dipakai bila belum ada ikatan');

console.log('Settings + template upload contract tests: PASS');
