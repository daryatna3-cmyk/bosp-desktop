'use strict';

/*
 * Kontrak: status PRO dari Supabase ditarik ke desktop tanpa membawa kunci rahasia.
 * Hanya membaca berkas — tidak memanggil jaringan dan tidak menyentuh basis data.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..');
const sync = fs.readFileSync(path.join(akar, 'lib', 'pro-status-sync.js'), 'utf8');
const server = fs.readFileSync(path.join(akar, 'server.js'), 'utf8');
const fnStatus = fs.readFileSync(path.join(akar, 'supabase', 'functions', 'pro-status', 'index.ts'), 'utf8');

/* ---------- sisi desktop ---------- */
assert.ok(sync.includes("process.env.BOSP_PRO_STATUS_URL"), 'URL fungsi dibaca dari lingkungan, bukan ditanam');
assert.ok(sync.includes('AbortController'), 'penarikan punya batas waktu');
assert.ok(!sync.includes('SERVICE_ROLE'), 'desktop tidak boleh memegang kunci service role');
assert.ok(!sync.includes('MIDTRANS_SERVER_KEY'), 'desktop tidak boleh memegang kunci Midtrans');
assert.ok(sync.includes('perluNaik') && sync.includes('.getTime() > lokal.getTime()'),
  'status hanya boleh dinaikkan, tanggal lokal yang lebih akhir tidak dipendekkan');
assert.ok(server.includes('proStatusSync.selaraskanLatar(user.npsn)'), 'dipanggil saat login');
assert.ok(server.includes("require('./lib/pro-status-sync')"), 'server memuat modul status');

/* ---------- sisi fungsi ---------- */
assert.ok(fnStatus.includes("'Cache-Control': 'no-store'"), 'jawaban status tidak di-cache');
assert.ok(!/return json\(\{[^}]*email/i.test(fnStatus), 'fungsi tidak membalas email');
assert.ok(fnStatus.includes('active') || fnStatus.includes('aktif'), 'fungsi membalas status aktif');

console.log('kontrak status PRO dari Supabase: LULUS');
