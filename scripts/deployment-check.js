'use strict';

const required = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'BASE_URL'
];
const production = String(process.env.NODE_ENV || '').toLowerCase() === 'production';
const missing = required.filter(key => !String(process.env[key] || '').trim());
const errors = [];
if (production && missing.length) errors.push(`Environment production belum lengkap: ${missing.join(', ')}`);
if (production && !/^https:\/\//i.test(String(process.env.BASE_URL || ''))) errors.push('BASE_URL production harus HTTPS.');
if (production && String(process.env.COOKIE_SECURE || '').toLowerCase() !== 'true') errors.push('COOKIE_SECURE production harus true.');
if (production && String(process.env.BOSP_ENFORCE_LIFETIME_QUOTA || '').toLowerCase() !== 'true') errors.push('BOSP_ENFORCE_LIFETIME_QUOTA production harus true.');
if (String(process.env.BOSP_TEST_MODE || '').toLowerCase() === 'true' && production) errors.push('BOSP_TEST_MODE tidak boleh true di production.');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Deployment env check PASS (${production ? 'production' : 'non-production'})`);
