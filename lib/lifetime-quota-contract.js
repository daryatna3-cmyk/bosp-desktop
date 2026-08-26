'use strict';

const PLANS = new Set(['FREE', 'PRO']);
const ACTIONS = new Set(['UPLOAD', 'DOWNLOAD']);
const FREE_LIFETIME_LIMIT = 1;

function clean(value) { return String(value == null ? '' : value).trim(); }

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

function normalizeUsage(input = {}) {
  const plan = normalizePlan(input.subscriptionPlan ?? input.subscription_plan);
  const uploadUsed = Number(input.freeUploadUsed ?? input.free_upload_used ?? 0);
  const downloadUsed = Number(input.freeDownloadUsed ?? input.free_download_used ?? 0);
  if (!Number.isInteger(uploadUsed) || uploadUsed < 0 || uploadUsed > FREE_LIFETIME_LIMIT) throw new Error('UPLOAD_USAGE_INVALID');
  if (!Number.isInteger(downloadUsed) || downloadUsed < 0 || downloadUsed > FREE_LIFETIME_LIMIT) throw new Error('DOWNLOAD_USAGE_INVALID');
  return { subscription_plan: plan, free_upload_used: uploadUsed, free_download_used: downloadUsed };
}

function canConsume(input, action) {
  const usage = normalizeUsage(input);
  const normalizedAction = normalizeAction(action);
  return usage.subscription_plan === 'PRO'
    || (normalizedAction === 'UPLOAD' ? usage.free_upload_used < FREE_LIFETIME_LIMIT : usage.free_download_used < FREE_LIFETIME_LIMIT);
}

function assertQuotaResult(result, action) {
  const normalizedAction = normalizeAction(action);
  const row = Array.isArray(result) ? result[0] : result;
  if (!row || typeof row !== 'object') throw new Error('QUOTA_RESULT_INVALID');
  const usage = normalizeUsage(row);
  if (typeof row.allowed !== 'boolean') throw new Error('QUOTA_RESULT_INVALID');
  return { allowed: row.allowed, action: normalizedAction, ...usage };
}

module.exports = { PLANS, ACTIONS, FREE_LIFETIME_LIMIT, normalizePlan, normalizeAction, normalizeUsage, canConsume, assertQuotaResult };
