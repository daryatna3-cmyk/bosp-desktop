'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const exporter = fs.readFileSync(path.join(root, 'lib', 'admin-exporter.js'), 'utf8');
const xlsxOps = fs.readFileSync(path.join(root, 'lib', 'xlsx-ops.js'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');

assert.ok(server.includes("app.get('/api/admin/export-options', requireRegionalRead"), 'admin export options route missing');
assert.ok(server.includes("app.post('/api/admin/export-excel', requireRegionalRead"), 'admin Excel route missing');
assert.ok(server.includes("app.post('/api/admin/export-pdf', requireRegionalRead"), 'admin PDF route missing');
assert.ok(server.includes("app.post('/api/admin/export-full', requireRegionalRead"), 'admin full route missing');
assert.ok(server.includes('ADMIN_SCHOOL_TEMPLATE_XLSX'), 'admin school template path missing');
assert.ok(server.includes('const derived = await computeDerivedSnapshot(payload, previousEntry)'), 'stage must compute derived snapshot');
assert.ok(server.includes('derived_snapshot: derived.snapshot'), 'sync dataset must persist derived snapshot');
assert.ok(server.includes('computedForEntry('), 'viewer/export must consume cached derived result');
assert.ok(appJs.includes('derivedSnapshot: state.derivedSnapshot'), 'frontend sync must carry derived snapshot');
assert.ok(appJs.includes('state.derivedSnapshot = saved.derivedSnapshot'), 'frontend must restore derived snapshot locally');
assert.ok(appJs.includes('Menampilkan \' + (index + 1) + \' dari \' + total + \' sekolah'), 'regional pager must show school position');
// 2026-11-27 (permintaan pemilik): PERSEDIAAN ikut punya pager sekolah, karena datanya
// dihitung dari BHP sekolah yang sedang dibuka — jadi daftar tab sah bertambah satu.
assert.ok(appJs.includes("const REGIONAL_SCHOOL_TABS = new Set(['bku', 'bhp', 'rincian-barang'])"), 'regional editor tabs must use school navigation');
// 2026-09-10: user meminta navigasi sekolah ada di SEMUA tab data KECUALI
// REKAP SEMESTER, REKAP BELANJA, dan UNDUH. Daftar tab diperluas, dan ketiga tab
// yang dikecualikan itu dikunci supaya tidak ikut suatu saat nanti.
assert.ok(appJs.includes("const REGIONAL_VIEWER_SCHOOL_TABS = new Set(['pajak', 'ro', 'barekon', 'lam', 'sptjm'])"), 'PAJAK, RO, dan sheet dokumen harus pakai navigasi sekolah');
['rekap', 'belanja', 'unduh'].forEach(excluded => {
  assert.ok(!new RegExp("REGIONAL_VIEWER_SCHOOL_TABS[^\\n]*'" + excluded + "'").test(appJs), 'tab ' + excluded + ' tidak boleh punya navigasi sekolah');
});
assert.ok(appJs.includes('row.kode_kegiatan ?? row.kodeKegiatan'), 'history BKU must accept both field naming styles');
assert.ok(appJs.includes('row.id_barang ?? row.idBarang'), 'history BHP must accept both item-id field naming styles');
assert.ok(appJs.includes('data.regionalSyncedSchools'), 'history selection must preserve synced school list');
assert.ok(appJs.includes('editorWrap.scrollTop = 0'), 'history selection must reset editor scroll');
assert.ok(appJs.includes('if (isRegionalSchoolNavigation()) renderRegionalSchoolPager();'), 'regional pager render hook missing');
assert.ok(/\?\s+ADMIN_SCHOOL_TEMPLATE_XLSX\s*:\s*ADMIN_TEMPLATE_XLSX/.test(server), 'admin full export template split missing');
assert.ok(server.includes('schoolFullExportFilename(payload)'), 'admin school filename must reuse school export rename function');
assert.ok(server.includes('adminFullExportFilename(payload)'), 'admin regional filename helper missing');
assert.ok(server.includes('1. Rekap Kertas Kerja ${semester} Kec ${kecamatan} Tahun ${year}.xlsx'), 'admin regional filename format missing');
assert.ok(server.includes('adminSemesterLabel(payload)'), 'admin semester label helper missing');
assert.ok(xlsxOps.includes('exportPeriodLabel(payload)'), 'export period formatter missing');
assert.ok(xlsxOps.includes("['I', 'J', 'K', 'O', 'P']"), 'admin recap mapping must be limited to I/J/K/O/P');
assert.ok(server.includes('recapBySchool'), 'admin recap mapping payload missing');
assert.ok(server.includes("if (role === 'ADMIN_KECAMATAN') return ['SCHOOL', 'KECAMATAN'];"), 'Admin Kecamatan mode matrix missing');
// Keputusan pemilik 79 (2026-09-17): mode unduh `KABUPATEN` DIHAPUS, jadi kontrak
// lamanya sengaja tidak berlaku lagi. Yang dijaga sekarang: mode `KABUPATEN` TIDAK
// boleh muncul kembali untuk role mana pun. Hasil unduhan yang berlaku tidak berubah.
assert.ok(server.includes("if (role === 'ADMIN_KABUPATEN') return ['KECAMATAN'];"), 'Admin Kabupaten mode matrix missing');
assert.ok(server.includes("if (role === 'SUPER_ADMIN') return ['SCHOOL', 'KECAMATAN'];"), 'Super Admin mode matrix missing');
assert.ok(!/return \[[^\]]*'KABUPATEN'[^\]]*\]/.test(server), 'mode unduh KABUPATEN harus tetap terhapus (keputusan 79)');
assert.ok(server.includes('schools: selectedSchools.map(school => ({'), 'selected schools must be passed to admin exporter');
assert.ok(server.includes("app.post('/api/export-excel', requireSchoolPayloadSelf"), 'school Excel route changed');
assert.ok(server.includes("app.post('/api/export-pdf', requireSchoolPayloadSelf"), 'school PDF route changed');
assert.ok(server.includes("app.post('/api/export-full', requireSchoolPayloadSelf"), 'school full route changed');
assert.ok(app.includes("'/api/admin/export-excel'"), 'admin Excel client route missing');
assert.ok(app.includes("'/api/admin/export-pdf'"), 'admin PDF client route missing');
assert.ok(app.includes("'/api/admin/export-full'"), 'admin full client route missing');
assert.ok(app.includes("if (isAdminScopedExportUser()) return openAdminExportModal();"), 'admin mode picker not wired');
assert.ok(html.includes('id="admin-export-modal"'), 'admin mode picker markup missing');
assert.ok(exporter.includes('ADMIN_TEMPLATE_PATH'), 'reference template path missing');
assert.ok(exporter.includes('exportAdminWorkbook'), 'admin exporter missing');

console.log('Admin export contract tests: PASS');
