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

async function getPilotSummary() {
  const schools = await request('schools', {
    select: 'id,npsn,nama_sekolah,kecamatan_id',
    kecamatan_id: 'not.is.null',
    limit: '2000'
  });
  const rows = Array.isArray(schools) ? schools : [];
  return {
    schoolCount: rows.length,
    hasPilotSchools: rows.length > 0,
    source: 'supabase'
  };
}

async function getSchoolByNpsn(npsn) {
  const rows = await request('schools', {
    select: 'id,npsn,nama_sekolah,nama_normalized,status,alamat,kecamatan_id,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara',
    npsn: `eq.${String(npsn || '').trim()}`,
    limit: '1'
  });
  const school = Array.isArray(rows) ? rows[0] : null;
  if (!school) return null;
  const districts = await request('kecamatan', {
    select: 'id,nama,nama_normalized,kabupaten_id',
    id: `eq.${school.kecamatan_id}`,
    limit: '1'
  });
  const district = Array.isArray(districts) ? districts[0] : null;
  let county = null;
  if (district && district.kabupaten_id) {
    const counties = await request('kabupaten', {
      select: 'id,nama',
      id: `eq.${district.kabupaten_id}`,
      limit: '1'
    });
    county = Array.isArray(counties) ? counties[0] : null;
  }
  return { ...school, kecamatan: district, kabupaten: county };
}

async function getSchoolById(schoolId) {
  const rows = await request('schools', {
    select: 'id,npsn,nama_sekolah,nama_normalized,status,alamat,kecamatan_id,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara',
    id: `eq.${String(schoolId || '').trim()}`,
    limit: '1'
  });
  const school = Array.isArray(rows) ? rows[0] : null;
  if (!school) return null;
  const districts = await request('kecamatan', {
    select: 'id,nama,nama_normalized,kabupaten_id',
    id: `eq.${school.kecamatan_id}`,
    limit: '1'
  });
  const district = Array.isArray(districts) ? districts[0] : null;
  let county = null;
  if (district && district.kabupaten_id) {
    const counties = await request('kabupaten', {
      select: 'id,nama',
      id: `eq.${district.kabupaten_id}`,
      limit: '1'
    });
    county = Array.isArray(counties) ? counties[0] : null;
  }
  return { ...school, kecamatan: district, kabupaten: county };
}

async function getSchoolUserBySchoolId(schoolId) {
  const rows = await request('users', {
    select: 'id,username,role,school_id,active',
    school_id: `eq.${schoolId}`,
    role: 'eq.SEKOLAH',
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function getUserByUsername(username) {
  const rows = await request('users', {
    select: 'id,username,role,school_id,active',
    username: `eq.${String(username || '').trim()}`,
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function createGoogleSchoolUser({ email, school }) {
  if (!email || !school || !school.id) throw new Error('Email Google atau sekolah Supabase tidak lengkap.');
  const existingBySchool = await getSchoolUserBySchoolId(school.id);
  if (existingBySchool) {
    if (String(existingBySchool.username).toLocaleLowerCase('id-ID') !== String(email).toLocaleLowerCase('id-ID')) {
      const error = new Error('Sekolah ini sudah memiliki akun Google lain.');
      error.code = 'SCHOOL_ACCOUNT_EXISTS';
      throw error;
    }
    return { user: existingBySchool, created: false };
  }
  const existingByEmail = await getUserByUsername(email);
  if (existingByEmail) {
    const error = new Error('Email Google ini sudah terhubung ke akun sekolah lain.');
    error.code = 'GOOGLE_EMAIL_EXISTS';
    throw error;
  }
  const created = await request('users', {}, {
    method: 'POST',
    body: {
      username: String(email).trim(),
      password_hash: null,
      role: 'SEKOLAH',
      school_id: school.id,
      active: true
    },
    prefer: 'return=representation'
  });
  const user = Array.isArray(created) ? created[0] : created;
  if (!user) throw new Error('Supabase tidak mengembalikan akun sekolah baru.');
  return { user, created: true };
}

async function request(pathname, searchParams = {}, options = {}) {
  assertConfigured();
  const url = new URL(`/rest/v1/${pathname}`, SUPABASE_URL);
  for (const [key, value] of Object.entries(searchParams)) url.searchParams.set(key, value);
  const headers = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    Accept: 'application/json',
    ...(options.prefer ? { Prefer: options.prefer } : {}),
    ...(options.body ? { 'Content-Type': 'application/json' } : {})
  };
  const response = await fetch(url, { method: options.method || 'GET', headers, body: options.body ? JSON.stringify(options.body) : undefined });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase REST ${response.status}: ${body.slice(0, 180)}`);
  return body ? JSON.parse(body) : null;
}

module.exports = { configured, host, getPilotSummary, getSchoolByNpsn, getSchoolById, getSchoolUserBySchoolId, getUserByUsername, createGoogleSchoolUser };
