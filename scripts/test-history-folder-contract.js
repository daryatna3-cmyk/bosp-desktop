'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const supabase = fs.readFileSync(path.join(__dirname, '..', 'lib', 'supabase.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'phase5-arkas-dataset.sql'), 'utf8');
const validation = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'validate-history-readonly.sql'), 'utf8');

assert.ok(server.includes("app.get('/api/dataset-history'"), 'history list endpoint harus tersedia');
assert.ok(server.includes("app.get('/api/dataset-history/group/:groupId'"), 'grouped history detail endpoint harus tersedia');
assert.ok(server.includes("app.delete('/api/dataset-history/group/:groupId'"), 'grouped delete endpoint harus tersedia');
assert.ok(server.includes("user.role === 'SUPER_ADMIN'"), 'Super Admin harus punya jalur hapus riwayat');
assert.ok(app.includes('btn-validation') && app.includes('data-validation-status'), 'dropdown validasi harus tersedia');
assert.ok(server.includes('deleteHistoryGroup(req, res, true)'), 'Super Admin harus melewati delete guard LOCKED');
assert.ok(server.includes('function groupHistoryItems'), 'grouping per role harus server-side');
assert.ok(supabase.includes("String(row.status || '').toUpperCase() !== 'LOCKED'"), 'delete guard LOCKED harus ada');
assert.ok(server.includes("ADMIN_KABUPATEN"), 'scope kabupaten harus diproses');
assert.ok(server.includes('SMP'), 'jalur SMP langsung kabupaten harus terwakili');
assert.ok(supabase.includes('async function listDatasetHistory'), 'adapter history list harus ada');
assert.ok(supabase.includes('async function deleteDatasetHistory'), 'adapter history delete harus ada');
assert.ok(app.includes("id=\"btn-history-folder\"" ) || app.includes("$('#btn-history-folder')"), 'folder topbar harus punya handler');
assert.ok(app.includes("fetch('/api/dataset-history')"), 'UI harus memuat history');
assert.ok(app.includes('data-history-select'), 'UI harus bisa memilih grouped history');
assert.ok(app.includes('/api/dataset-history/group/'), 'UI harus memuat detail grouped history');
assert.ok(app.includes('data.bku') && app.includes('data.bhp') && app.includes('data.arkas'), 'detail grouped harus mengisi semua tab');
assert.ok(server.includes('primaryLabel') && server.includes('secondaryLabel'), 'label konteks dan periode harus tersedia');
assert.ok(server.includes('groupHistoryItems'), 'list tidak boleh satu item per file');
assert.ok(server.includes("item.datasetType !== 'ARKAS'"), 'delete periode transaksi tidak boleh ikut menghapus ARKAS');
assert.ok(server.includes('metadata: group.metadata || {}'), 'detail grouped harus membawa metadata rekap');
assert.ok(server.includes('historyGroupId'), 'viewer regional harus menerima group yang dipilih dari folder');
assert.ok(server.includes('regionalPayloadByNpsn.clear()'), 'payload regional harus diganti dengan dataset group terpilih');
assert.ok(html.includes('id="history-modal"'), 'modal history harus tersedia');
assert.ok(sql.includes("'FORWARDED', 'VERIFIED', 'LOCKED'"), 'ARKAS harus mengikuti status workflow');
assert.ok(validation.includes('select table_name'), 'validasi Supabase harus read-only');
assert.ok(!/\b(insert|update|delete)\b/i.test(validation.replace(/--.*$/gm, '')), 'file validasi tidak boleh mengubah data');

/* --- Kartu DRAFT di Folder Riwayat Data (laporan pemilik 2026-12-03) ---------
 * Dulu kartu DRAFT tidak punya penanda apa pun sehingga tidak bisa diklik, dan
 * tidak ada rute untuk membaca isi satu draf. Sekarang tiga bagian ini wajib ada:
 * rute baca per periode, pemanggil di app.js, dan penanda klik di arkas-folder.js. */
const folder = fs.readFileSync(path.join(__dirname, '..', 'public', 'arkas-folder.js'), 'utf8');
assert.ok(server.includes("app.get('/api/arkas/draf/:periode'"), 'rute baca isi satu draf harus tersedia');
assert.ok(server.includes('drafLokal.ambil({ npsn, periode })'), 'rute draf harus memakai pembaca draf lokal');
assert.ok(app.includes('function bukaDrafArkas'), 'app.js harus bisa menampilkan draf ke layar');
assert.ok(app.includes("bosp:buka-draf"), 'jembatan event dari arkas-folder.js ke app.js harus ada');
assert.ok(app.includes("'draf:' + periode"), 'draf harus ditandai sebagai sumber riwayat, bukan riwayat tersinkron');
assert.ok(folder.includes('data-arkas-buka'), 'kartu DRAFT harus punya penanda klik');
assert.ok(/bosp:buka-draf/.test(folder), 'kartu DRAFT harus mengirim event saat diklik');
/* Daftar "Berkas terpakai" (juli.pdf — BKU · juli, dst.) dihapus atas permintaan
 * pemilik. Yang tidak boleh muncul lagi adalah baris per-berkas itu, bukan chip
 * jumlah berkas di kepala modal. */
assert.ok(!/— BKU ·/.test(folder), 'daftar "Berkas terpakai" per berkas tidak boleh muncul lagi');
assert.ok(!/Berkas terpakai<\/div>/.test(folder), 'judul daftar "Berkas terpakai" harus sudah dihapus');
console.log('History folder contract tests: PASS');
