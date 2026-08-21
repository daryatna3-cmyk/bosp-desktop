'use strict';

require('dotenv').config();

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function required(label, value) {
  if (!value) throw new Error(`${label} belum diisi di .env`);
}

function safeHost(rawUrl) {
  try { return new URL(rawUrl).host; } catch (_) { return '(URL tidak valid)'; }
}

async function main() {
  required('SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL', url);
  required('SUPABASE_ANON_KEY/NEXT_PUBLIC_SUPABASE_ANON_KEY', anonKey);
  required('SUPABASE_SERVICE_ROLE_KEY', serviceRoleKey);

  const endpoint = new URL('/rest/v1/schools?select=id&limit=1', url);
  const response = await fetch(endpoint, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`
    }
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase REST ${response.status}: ${body.slice(0, 180)}`);

  const countEndpoint = new URL('/rest/v1/schools?select=id&kecamatan_id=not.is.null', url);
  countEndpoint.searchParams.set('limit', '1000');
  const countResponse = await fetch(countEndpoint, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: 'count=exact'
    }
  });
  if (!countResponse.ok) throw new Error(`Supabase count ${countResponse.status}: ${(await countResponse.text()).slice(0, 180)}`);
  const range = countResponse.headers.get('content-range') || '';
  const total = range.includes('/') ? range.split('/').pop() : 'tidak tersedia';

  console.log(JSON.stringify({
    ok: true,
    host: safeHost(url),
    serviceRoleConfigured: true,
    schoolsRequest: response.ok,
    schoolCount: total,
    note: 'Secret tidak ditampilkan.'
  }, null, 2));
}

main().catch(error => {
  console.error(JSON.stringify({ ok: false, error: error.message, note: 'Secret tidak ditampilkan.' }, null, 2));
  process.exitCode = 1;
});
