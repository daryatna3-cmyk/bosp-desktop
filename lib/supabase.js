'use strict';

const SUPABASE_URL = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

function configured() {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

function host() {
  try { return new URL(SUPABASE_URL).host; } catch (_) { return null; }
}

function assertConfigured() {
  if (!configured()) throw new Error('Konfigurasi Supabase belum lengkap di .env server.');
}

async function request(pathname, searchParams = {}) {
  assertConfigured();
  const url = new URL(`/rest/v1/${pathname}`, SUPABASE_URL);
  for (const [key, value] of Object.entries(searchParams)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      Accept: 'application/json'
    }
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase REST ${response.status}: ${body.slice(0, 180)}`);
  return body ? JSON.parse(body) : null;
}

async function getPilotSummary() {
  const schools = await request('schools', {
    select: 'id,npsn,nama_sekolah,kecamatan_id',
    kecamatan_id: 'not.is.null',
    limit: '1000'
  });
  const rows = Array.isArray(schools) ? schools : [];
  return {
    schoolCount: rows.length,
    hasPilotSchools: rows.length > 0,
    source: 'supabase'
  };
}

module.exports = { configured, host, getPilotSummary };
