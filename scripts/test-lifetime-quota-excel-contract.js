'use strict';
/*
 * Kontrak: JATAH UNDUH AKUN FREE — Excel 3x seumur hidup, template lengkap tetap batas lama.
 *
 * Keputusan pemilik 2026-09-12:
 *   "tambahan untuk scope akun free unduh Excel BKU, PAJAK & BHP batas 3x seumur hidup"
 *   dan, saat ditanya apakah batas template lengkap masih berlaku: "masih berlaku bro".
 *
 * Jadi dua batas itu BERJALAN BERDAMPINGAN, tidak saling menggantikan. Yang dikunci di sini:
 *   1. Ada tiga jenis jatah tersendiri: UPLOAD (3), DOWNLOAD (1, perilaku lama), DOWNLOAD_EXCEL (3).
 *      Batas UPLOAD diubah 1 -> 3 atas perintah pemilik 2026-09-20.
 *   2. Unduhan Excel tidak memakan jatah unduh yang lama — ini inti "berdampingan".
 *   3. PRO selalu lolos tanpa memakai jatah.
 *   4. Batas atas pemakaian divalidasi, supaya angka mustahil tidak lolos diam-diam.
 *   5. Pemetaan rute -> jatah ada di pungsi bersama, BUKAN di dalam rute unduhan tab UNDUH,
 *      karena rute itu terkunci di zona beku.
 *   6. RPC di basis data (supabase/phase6-free-excel-quota-pro.sql) memakai batas yang sama.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const quota = require(path.join(__dirname, '..', 'lib', 'lifetime-quota-contract.js'));
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'phase6-free-excel-quota-pro.sql'), 'utf8');

/* ---------- 1. Tiga jenis jatah, dengan batas masing-masing ---------- */

assert.strictEqual(quota.FREE_LIFETIME_LIMIT, 1, 'jatah unduh template lengkap/PDF tetap 1');
assert.strictEqual(quota.FREE_UPLOAD_LIMIT, 3, 'jatah unggah harus 3x seumur hidup (diubah 2026-09-20)');
assert.strictEqual(quota.FREE_EXCEL_DOWNLOAD_LIMIT, 3, 'jatah unduh Excel harus 3x seumur hidup');
assert.ok(quota.ACTIONS.has('DOWNLOAD_EXCEL'), 'harus ada aksi DOWNLOAD_EXCEL');
assert.strictEqual(quota.limitFor('UPLOAD'), 3);
assert.strictEqual(quota.limitFor('DOWNLOAD'), 1);
assert.strictEqual(quota.limitFor('DOWNLOAD_EXCEL'), 3);

/* ---------- 2. Unduhan Excel TIDAK memakai jatah unduh yang lama ---------- */

const habis = { subscription_plan: 'FREE', free_upload_used: 3, free_download_used: 1, free_excel_download_used: 0 };

assert.strictEqual(
  quota.canConsume(habis, 'DOWNLOAD_EXCEL'), true,
  'jatah lama yang sudah habis TIDAK boleh menutup unduhan Excel — dua batas harus berdampingan'
);
assert.strictEqual(
  quota.canConsume(habis, 'DOWNLOAD'), false,
  'jatah unduh lama tetap habis untuk template lengkap'
);
assert.strictEqual(
  quota.canConsume(habis, 'UPLOAD'), false,
  'jatah unggah tetap habis'
);

/* ---------- 3. Batas 3x betul-betul mengikat ---------- */

const duaKali = { subscription_plan: 'FREE', free_excel_download_used: 2 };
const tigaKali = { subscription_plan: 'FREE', free_excel_download_used: 3 };
assert.strictEqual(quota.canConsume(duaKali, 'DOWNLOAD_EXCEL'), true, 'pemakaian ke-3 masih boleh');
assert.strictEqual(quota.canConsume(tigaKali, 'DOWNLOAD_EXCEL'), false, 'pemakaian ke-4 harus ditolak');

/* ---------- 4. PRO lolos tanpa memakai jatah ---------- */

const pro = { subscription_plan: 'PRO', free_upload_used: 1, free_download_used: 1, free_excel_download_used: 3 };
for (const aksi of ['UPLOAD', 'DOWNLOAD', 'DOWNLOAD_EXCEL']) {
  assert.strictEqual(quota.canConsume(pro, aksi), true, 'PRO harus selalu boleh: ' + aksi);
}

/* ---------- 5. Angka mustahil ditolak, bukan diloloskan ---------- */

assert.throws(() => quota.normalizeUsage({ subscription_plan: 'FREE', free_excel_download_used: 4 }), /EXCEL_DOWNLOAD_USAGE_INVALID/);
assert.throws(() => quota.normalizeUsage({ subscription_plan: 'FREE', free_excel_download_used: -1 }), /EXCEL_DOWNLOAD_USAGE_INVALID/);
assert.throws(() => quota.normalizeUsage({ subscription_plan: 'FREE', free_excel_download_used: 1.5 }), /EXCEL_DOWNLOAD_USAGE_INVALID/);
assert.throws(() => quota.normalizeAction('UNDUH'), /QUOTA_ACTION_INVALID/);

/* ---------- 6. Bentuk jawaban RPC tetap divalidasi ---------- */

const jawab = quota.assertQuotaResult([{ allowed: true, subscription_plan: 'FREE', free_upload_used: 0, free_download_used: 0, free_excel_download_used: 1 }], 'DOWNLOAD_EXCEL');
assert.strictEqual(jawab.allowed, true);
assert.strictEqual(jawab.free_excel_download_used, 1);
assert.strictEqual(quota.assertQuotaResult({ allowed: false, subscription_plan: 'FREE' }, 'DOWNLOAD_EXCEL').allowed, false);
assert.throws(() => quota.assertQuotaResult(null, 'DOWNLOAD_EXCEL'), /QUOTA_RESULT_INVALID/);

/* ---------- 7. Pemetaan rute ada di pungsi bersama, bukan di dalam rute terkunci ---------- */

assert.ok(/const QUOTA_ACTION_BY_PATH = \{[\s\S]*?'\/api\/export-excel': 'DOWNLOAD_EXCEL'[\s\S]*?\};/.test(server),
  'pemetaan rute Excel ke jatah 3x harus ada di pungsi bersama');

const fungsiKuota = /const QUOTA_ACTION_BY_PATH[\s\S]*?async function consumeActionQuota/.exec(server);
assert.ok(fungsiKuota, 'blok pemetaan jatah harus ditemukan');
assert.ok(/function quotaActionFor\(req, action\) \{/.test(fungsiKuota[0]), 'harus ada quotaActionFor di pemetaan jatah');
assert.ok(
  /return QUOTA_ACTION_BY_PATH\[jalur\] \|\| action;/.test(fungsiKuota[0]),
  'jalur yang tidak terdaftar harus memakai jatah lama — bukan jatah Excel'
);

const ruteExcel = /app\.post\('\/api\/export-excel'[\s\S]*?\n\}\);/.exec(server);
assert.ok(ruteExcel, 'rute /api/export-excel harus ditemukan');
assert.ok(
  !/DOWNLOAD_EXCEL|quotaActionFor|QUOTA_ACTION_BY_PATH/.test(ruteExcel[0]),
  'rute unduhan tab UNDUH TIDAK boleh diubah — pemetaan jatah harus di luar rutenya'
);
assert.ok(/consumeActionQuota\(req, 'DOWNLOAD'\)/.test(ruteExcel[0]),
  'rute Excel tetap memanggil consumeActionQuota(req, \'DOWNLOAD\') seperti semula');

/* ---------- 8. Batas di basis data sama dengan batas di kode ---------- */

assert.ok(/free_excel_download_used integer not null default 0/.test(sql), 'kolom jatah Excel harus ada di migrasi');
assert.ok(/free_excel_download_used <= 3/.test(sql), 'batas 3 harus tercantum di constraint basis data');
assert.ok(/v_action not in \('UPLOAD', 'DOWNLOAD', 'DOWNLOAD_EXCEL'\)/.test(sql), 'RPC harus mengenal aksi DOWNLOAD_EXCEL');
assert.ok(/v_action = 'DOWNLOAD_EXCEL' and v_excel < 3/.test(sql), 'RPC harus memakai batas 3 untuk DOWNLOAD_EXCEL');
assert.ok(/v_action = 'DOWNLOAD' and v_download < 1/.test(sql), 'jatah unduh lama harus tetap batas 1 di RPC');
assert.ok(/v_action = 'UPLOAD' and v_upload < 3/.test(sql), 'jatah unggah harus batas 3 di RPC');
assert.ok(/free_upload_used <= 3/.test(sql), 'batas 3 unggah harus tercantum di constraint basis data');
// Penjaga cacat 2026-09-20: tidak boleh ada lagi `returning ...;` tanpa `into` yang membuang hasil.
assert.ok(!/returning true,/.test(sql), 'tidak boleh ada RETURNING yang membuang hasil (harus pakai into)');
assert.ok(/pro_until/.test(sql), 'PRO harus punya masa berlaku');

/* ---------- 9. Pengecualian pemilik (2026-09-20) ada di RPC dan hanya membaca ---------- */

assert.ok(/PENGECUALIAN PEMILIK/.test(sql), 'daftar pengecualian pemilik harus ada di RPC');
for (const akun of ['nextsstudio2026@gmail.com', 'kab.subang@domain.com', 'kec.purwadadi@domain.com']) {
  assert.ok(sql.includes(akun), 'akun pengecualian harus tercantum: ' + akun);
}
const blokPengecualian = /if lower\(coalesce\(v_username[\s\S]*?end if;/.exec(sql);
assert.ok(blokPengecualian, 'blok pengecualian harus ditemukan');
assert.ok(
  !/update |set free_/.test(blokPengecualian[0]),
  'cabang pengecualian TIDAK BOLEH menulis data — harus murni membaca'
);
assert.ok(/create or replace function public\.activate_pro/.test(sql), 'harus ada pungsi penanda pembayaran -> PRO');

console.log('OK  kontrak jatah unduh Free (Excel 3x + template lengkap tetap) : semua syarat terpenuhi');
