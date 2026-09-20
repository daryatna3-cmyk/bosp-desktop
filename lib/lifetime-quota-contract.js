'use strict';

/*
 * Kontrak kuota seumur hidup (Free/Pro).
 *
 * Keputusan pemilik 2026-09-12:
 *   - Akun FREE boleh mengunduh Excel BKU, PAJAK & BHP dibatasi 3x SEUMUR HIDUP.
 *   - Batas lama pada unduh TEMPLATE LENGKAP tetap berlaku, berdampingan (tidak digantikan).
 *   - Batas unggahan (UPLOAD) tetap 1x seumur hidup.
 *
 * DIUBAH ATAS PERINTAH PEMILIK 2026-09-20: batas UPLOAD dinaikkan 1x -> 3x seumur hidup.
 *   Kata pemilik: "3x upload 3x unduh 1x unduh template lengkap".
 *   Angka unduh Excel (3) dan unduh template lengkap/PDF (1) TIDAK berubah.
 *
 * Karena itu ada TIGA jenis jatah yang dihitung sendiri-sendiri:
 *   UPLOAD         -> free_upload_used         batas 3
 *   DOWNLOAD       -> free_download_used       batas 1  (template lengkap & PDF; perilaku lama)
 *   DOWNLOAD_EXCEL -> free_excel_download_used batas 3  (Excel BKU, PAJAK & BHP)
 *
 * Catatan penting: yang menentukan PRO atau FREE adalah KEPUTUSAN DI BASIS DATA
 * (RPC consume_lifetime_quota), bukan berkas ini. Berkas ini hanya memvalidasi hasilnya,
 * termasuk memastikan jumlah pemakaian yang dilaporkan masih masuk akal.
 */

const PLANS = new Set(['FREE', 'PRO']);
const ACTIONS = new Set(['UPLOAD', 'DOWNLOAD', 'DOWNLOAD_EXCEL']);
const FREE_UPLOAD_LIMIT = 3;
const FREE_DOWNLOAD_LIMIT = 1;
const FREE_EXCEL_DOWNLOAD_LIMIT = 3;
// Nama lama dipertahankan supaya pemakai lain (server.js, tes) tetap berjalan.
// Nilainya = batas unduh template lengkap / PDF, yaitu 1.
const FREE_LIFETIME_LIMIT = FREE_DOWNLOAD_LIMIT;

function clean(value) { return String(value == null ? '' : value).trim(); }

function limitFor(action) {
  const normalized = normalizeAction(action);
  if (normalized === 'DOWNLOAD_EXCEL') return FREE_EXCEL_DOWNLOAD_LIMIT;
  if (normalized === 'UPLOAD') return FREE_UPLOAD_LIMIT;
  return FREE_DOWNLOAD_LIMIT;
}

function normalizePlan(value) {
  const plan = clean(value).toUpperCase() || 'FREE';
  if (!PLANS.has(plan)) throw new Error('SUBSCRIPTION_PLAN_INVALID');
  return plan;
}

function normalizeAction(value) {
  const action = clean(value).toUpperCase();
  if (!ACTIONS.has(action)) throw new Error('QUOTA_ACTION_INVALID');
  return action;
}

function angkaPemakaian(input, camel, snake) {
  return Number(input[camel] ?? input[snake] ?? 0);
}

function normalizeUsage(input = {}) {
  const plan = normalizePlan(input.subscriptionPlan ?? input.subscription_plan);
  const uploadUsed = angkaPemakaian(input, 'freeUploadUsed', 'free_upload_used');
  const downloadUsed = angkaPemakaian(input, 'freeDownloadUsed', 'free_download_used');
  const excelUsed = angkaPemakaian(input, 'freeExcelDownloadUsed', 'free_excel_download_used');
  if (!Number.isInteger(uploadUsed) || uploadUsed < 0 || uploadUsed > FREE_UPLOAD_LIMIT) throw new Error('UPLOAD_USAGE_INVALID');
  if (!Number.isInteger(downloadUsed) || downloadUsed < 0 || downloadUsed > FREE_DOWNLOAD_LIMIT) throw new Error('DOWNLOAD_USAGE_INVALID');
  if (!Number.isInteger(excelUsed) || excelUsed < 0 || excelUsed > FREE_EXCEL_DOWNLOAD_LIMIT) throw new Error('EXCEL_DOWNLOAD_USAGE_INVALID');
  return {
    subscription_plan: plan,
    free_upload_used: uploadUsed,
    free_download_used: downloadUsed,
    free_excel_download_used: excelUsed
  };
}

function canConsume(input, action) {
  const usage = normalizeUsage(input);
  const normalizedAction = normalizeAction(action);
  if (usage.subscription_plan === 'PRO') return true;
  if (normalizedAction === 'UPLOAD') return usage.free_upload_used < FREE_UPLOAD_LIMIT;
  if (normalizedAction === 'DOWNLOAD_EXCEL') return usage.free_excel_download_used < FREE_EXCEL_DOWNLOAD_LIMIT;
  return usage.free_download_used < FREE_DOWNLOAD_LIMIT;
}

function assertQuotaResult(result, action) {
  const normalizedAction = normalizeAction(action);
  const row = Array.isArray(result) ? result[0] : result;
  if (!row || typeof row !== 'object') throw new Error('QUOTA_RESULT_INVALID');
  const usage = normalizeUsage(row);
  if (typeof row.allowed !== 'boolean') throw new Error('QUOTA_RESULT_INVALID');
  return { allowed: row.allowed, action: normalizedAction, ...usage };
}

module.exports = {
  PLANS,
  ACTIONS,
  FREE_LIFETIME_LIMIT,
  FREE_UPLOAD_LIMIT,
  FREE_DOWNLOAD_LIMIT,
  FREE_EXCEL_DOWNLOAD_LIMIT,
  limitFor,
  normalizePlan,
  normalizeAction,
  normalizeUsage,
  canConsume,
  assertQuotaResult
};
