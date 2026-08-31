'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'phase5-arkas-dataset.sql'), 'utf8');

assert.ok(server.includes("app.get('/api/school/editor-dataset', requireSchoolSelf"), 'endpoint editor sekolah harus tersedia');
assert.ok(server.includes('getSchoolTransactionPayload'), 'endpoint harus mengambil BKU/BHP dari DB');
assert.ok(server.includes('loadSchoolArkasFromDb'), 'endpoint harus membaca ARKAS persisted');
assert.ok(server.includes('replaceSchoolArkasDataset'), 'upload ARKAS harus disimpan ke DB');
assert.ok(app.includes('async function hydrateSchoolEditorFromDb()'), 'frontend hydration harus tersedia');
assert.ok(app.includes("fetch('/api/school/editor-dataset')"), 'frontend harus memanggil endpoint hydration');
assert.ok(app.includes('if (!state.bku.length && dbBku.length)'), 'DB tidak boleh menimpa draft lokal non-empty');
assert.ok(app.includes('if (!state.arkas.length && dbArkas.length)'), 'ARKAS DB harus dihydrate bila state kosong');
assert.ok(app.includes("fetch('/api/stage-payload'"), 'history/upload harus men-stage payload ke engine');
assert.ok(app.includes('data.metadata && data.metadata.rekap_edits'), 'metadata rekap harus ikut hydration');
assert.ok(server.includes('const sessionEntry = getLatestPayloadEntry'), 'viewer harus memakai payload sesi sebelum DB fallback');
assert.ok(server.includes("String(item.periodId) === String(group.periodId)"), 'delete grouped harus scoped ke periode yang sama');
assert.ok(sql.includes('create table if not exists public.arkas_datasets'), 'migration ARKAS harus tersedia');
assert.ok(sql.includes('unique (school_id, periode_id)'), 'ARKAS harus scoped per sekolah/periode');
console.log('School hydration contract tests: PASS');
