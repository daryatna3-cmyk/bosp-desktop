'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const quota = require('../lib/lifetime-quota-contract');
const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'lifetime-quota.sql'), 'utf8');

const free = { subscription_plan: 'FREE', free_upload_used: 0, free_download_used: 0 };
assert.strictEqual(quota.canConsume(free, 'UPLOAD'), true);
assert.strictEqual(quota.canConsume({ ...free, free_upload_used: 1 }, 'UPLOAD'), false);
assert.strictEqual(quota.canConsume(free, 'DOWNLOAD'), true);
assert.strictEqual(quota.canConsume({ ...free, free_download_used: 1 }, 'DOWNLOAD'), false);
assert.strictEqual(quota.canConsume({ subscription_plan: 'PRO', free_upload_used: 1, free_download_used: 1 }, 'UPLOAD'), true);
assert.strictEqual(quota.canConsume({ subscription_plan: 'PRO', free_upload_used: 1, free_download_used: 1 }, 'DOWNLOAD'), true);
assert.strictEqual(quota.canConsume({ ...free, free_upload_used: 1 }, 'DOWNLOAD'), true);
assert.throws(() => quota.normalizeAction('EXPORT'), /QUOTA_ACTION_INVALID/);
assert.throws(() => quota.normalizeUsage({ subscription_plan: 'FREE', free_upload_used: 2 }), /UPLOAD_USAGE_INVALID/);
for (const marker of ['subscription_plan', 'free_upload_used', 'free_download_used', 'consume_lifetime_quota', 'for update', 'PRO', 'UPLOAD', 'DOWNLOAD']) assert.ok(sql.toLowerCase().includes(marker.toLowerCase()), `SQL marker missing: ${marker}`);
assert.ok(!/drop table|truncate|delete from/i.test(sql));
console.log('Lifetime quota tests: PASS');
