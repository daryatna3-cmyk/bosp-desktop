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
  const rows = [];
  for (let offset = 0; offset < 10000; offset += 1000) {
    const page = await request('schools', {
      select: 'id,npsn,nama_sekolah,kecamatan_id',
      kecamatan_id: 'not.is.null',
      limit: '1000',
      offset: String(offset)
    });
    const batch = Array.isArray(page) ? page : [];
    rows.push(...batch);
    if (batch.length < 1000) break;
  }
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
    select: 'id,username,password_hash,role,school_id,kecamatan_id,kabupaten_id,active,must_change_password,google_email',
    username: `eq.${String(username || '').trim()}`,
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function getUserByGoogleEmail(email) {
  const rows = await request('users', {
    select: 'id,username,password_hash,role,school_id,kecamatan_id,kabupaten_id,active,must_change_password,google_email',
    google_email: `eq.${String(email || '').trim()}`,
    limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function getRegionNames({ kecamatanId, kabupatenId } = {}) {
  const result = { kecamatan: null, kabupaten: null };
  if (kecamatanId) {
    const rows = await request('kecamatan', { select: 'id,nama,kabupaten_id', id: `eq.${String(kecamatanId).trim()}`, limit: '1' });
    if (rows[0]) result.kecamatan = rows[0].nama;
    kabupatenId = kabupatenId || (rows[0] && rows[0].kabupaten_id);
  }
  if (kabupatenId) {
    const rows = await request('kabupaten', { select: 'id,nama', id: `eq.${String(kabupatenId).trim()}`, limit: '1' });
    if (rows[0]) result.kabupaten = rows[0].nama;
  }
  return result;
}

function schoolAllowedForRegionalRole(school, regionalRole) {
  if (regionalRole === 'ADMIN_KECAMATAN') {
    return String(school.status || '').trim().toLowerCase() === 'negeri' && /^sd\b/i.test(String(school.nama_sekolah || '').trim());
  }
  if (regionalRole === 'ADMIN_KABUPATEN') {
    return String(school.status || '').trim().toLowerCase() === 'negeri' && /^(sd|smp)\b/i.test(String(school.nama_sekolah || '').trim());
  }
  return true;
}

/* Sekolah dalam scope admin wilayah. kecamatanId menang jika keduanya diisi. */
async function listSchoolsInScope({ kecamatanId, kabupatenId, regionalRole } = {}) {
  const select = 'id,npsn,nama_sekolah,nama_normalized,status,alamat,kecamatan_id,source_row,kecamatan(id,nama,nama_normalized,kabupaten_id)';
  const order = 'source_row.asc,nama_sekolah.asc';
  const limit = '2000';
  let rows = [];
  if (kecamatanId) {
    rows = await request('schools', { select, kecamatan_id: `eq.${String(kecamatanId).trim()}`, order, limit });
  } else if (kabupatenId) {
    const kecamatan = await request('kecamatan', { select: 'id', kabupaten_id: `eq.${String(kabupatenId).trim()}`, limit: '1000' });
    const ids = (Array.isArray(kecamatan) ? kecamatan : []).map(k => k.id);
    if (ids.length) rows = await request('schools', { select, kecamatan_id: `in.(${ids.join(',')})`, order, limit });
  } else {
    rows = await request('schools', { select, order, limit });
  }
  return (Array.isArray(rows) ? rows : []).filter(s => schoolAllowedForRegionalRole(s, regionalRole));
}

/* Rekap ringkas wilayah: jumlah sekolah per kecamatan (atau per kabupaten untuk SUPER_ADMIN). */
async function getRegionalSummary({ kecamatanId, kabupatenId, regionalRole } = {}) {
  if (kecamatanId) {
    const [kRows, sRows] = await Promise.all([
      request('kecamatan', { select: 'id,nama,kabupaten_id', id: `eq.${String(kecamatanId).trim()}`, limit: '1' }),
      request('schools', { select: 'id,npsn,nama_sekolah,status', kecamatan_id: `eq.${String(kecamatanId).trim()}`, limit: '2000' })
    ]);
    const k = Array.isArray(kRows) ? kRows[0] : null;
    const count = (Array.isArray(sRows) ? sRows : []).filter(s => schoolAllowedForRegionalRole(s, regionalRole)).length;
    return {
      scope: { kecamatanId },
      totalSchools: count,
      kecamatan: k ? [{ id: k.id, nama: k.nama, schoolCount: count }] : []
    };
  }
  if (kabupatenId) {
    const kecamatan = await request('kecamatan', { select: 'id,nama,kabupaten_id', kabupaten_id: `eq.${String(kabupatenId).trim()}`, order: 'nama.asc', limit: '1000' });
    const kecList = Array.isArray(kecamatan) ? kecamatan : [];
    const ids = kecList.map(k => k.id);
    const schools = ids.length
      ? await request('schools', { select: 'id,kecamatan_id,npsn,nama_sekolah,status', kecamatan_id: `in.(${ids.join(',')})`, limit: '2000' })
      : [];
    const schoolList = (Array.isArray(schools) ? schools : []).filter(s => schoolAllowedForRegionalRole(s, regionalRole));
    const perKec = kecList.map(k => ({
      id: k.id,
      nama: k.nama,
      schoolCount: schoolList.filter(s => String(s.kecamatan_id) === String(k.id)).length
    }));
    return { scope: { kabupatenId }, totalSchools: schoolList.length, kecamatan: perKec };
  }
  const kabupaten = await request('kabupaten', { select: 'id,nama', order: 'nama.asc', limit: '500' });
  const kabList = Array.isArray(kabupaten) ? kabupaten : [];
  const perKab = [];
  let total = 0;
  for (const kb of kabList) {
    const kecamatan = await request('kecamatan', { select: 'id', kabupaten_id: `eq.${kb.id}`, limit: '1000' });
    const ids = (Array.isArray(kecamatan) ? kecamatan : []).map(k => k.id);
    const rows = ids.length ? await request('schools', { select: 'id', kecamatan_id: `in.(${ids.join(',')})`, limit: '2000' }) : [];
    const count = Array.isArray(rows) ? rows.length : 0;
    total += count;
    perKab.push({ id: kb.id, nama: kb.nama, schoolCount: count });
  }
  return { scope: { all: true }, totalSchools: total, kabupaten: perKab };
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

async function createEmailResetRequest({ school, targetUserId, legacySheetRow, newEmail, kepalaSekolah, nipKepala, bendahara, nipBendahara }) {
  const created = await request('email_reset_requests', {}, {
    method: 'POST',
    body: {
      school_id: school.id,
      npsn: school.npsn,
      kecamatan_id: school.kecamatan_id,
      kabupaten_id: school.kabupaten && school.kabupaten.id,
      target_user_id: targetUserId || null,
      legacy_sheet_row: legacySheetRow || null,
      new_email: String(newEmail).trim(),
      nama_kepala: String(kepalaSekolah || '').trim(),
      nip_kepala: String(nipKepala || '').trim(),
      nama_bendahara: String(bendahara || '').trim(),
      nip_bendahara: String(nipBendahara || '').trim()
    },
    prefer: 'return=representation'
  });
  return Array.isArray(created) ? created[0] || null : created;
}

async function getPendingEmailResetBySchool(schoolId) {
  const rows = await request('email_reset_requests', {
    select: 'id,status,school_id,created_at', school_id: `eq.${schoolId}`, status: 'eq.PENDING', limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function listEmailResetRequests({ kecamatanId, kabupatenId, status = 'PENDING' } = {}) {
  const filters = { select: 'id,school_id,npsn,kecamatan_id,kabupaten_id,target_user_id,legacy_sheet_row,new_email,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara,status,created_at,reviewed_at,review_note', status: `eq.${status}`, order: 'created_at.desc', limit: '200' };
  if (kecamatanId) filters.kecamatan_id = `eq.${kecamatanId}`;
  if (kabupatenId) filters.kabupaten_id = `eq.${kabupatenId}`;
  const rows = await request('email_reset_requests', filters);
  return Array.isArray(rows) ? rows : [];
}

async function getEmailResetRequestById(requestId) {
  const rows = await request('email_reset_requests', {
    select: 'id,school_id,npsn,kecamatan_id,kabupaten_id,target_user_id,legacy_sheet_row,new_email,nama_kepala,nip_kepala,nama_bendahara,nip_bendahara,status,created_at,reviewed_at,review_note',
    id: `eq.${String(requestId || '').trim()}`, limit: '1'
  });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function updateEmailResetRequest(requestId, values) {
  const rows = await request('email_reset_requests', { id: `eq.${String(requestId || '').trim()}` }, {
    method: 'PATCH', body: values, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function updateSupabaseUserEmail(userId, newEmail) {
  const rows = await request('users', { id: `eq.${String(userId || '').trim()}` }, {
    method: 'PATCH', body: { username: String(newEmail).trim(), updated_at: new Date().toISOString() }, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function updateAdminCredentials(userId, { passwordHash, googleEmail, username, mustChangePassword }) {
  const body = { updated_at: new Date().toISOString() };
  if (passwordHash !== undefined) body.password_hash = passwordHash;
  if (googleEmail !== undefined) body.google_email = googleEmail;
  if (username !== undefined) body.username = username;
  if (mustChangePassword !== undefined) body.must_change_password = mustChangePassword;
  const rows = await request('users', { id: `eq.${String(userId || '').trim()}` }, {
    method: 'PATCH', body, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function updateSupabaseUserIdentity(userId, { username, googleEmail }) {
  const body = { updated_at: new Date().toISOString() };
  if (username !== undefined) body.username = username;
  if (googleEmail !== undefined) body.google_email = googleEmail;
  const rows = await request('users', { id: `eq.${String(userId || '').trim()}` }, {
    method: 'PATCH', body, prefer: 'return=representation'
  });
  return Array.isArray(rows) ? rows[0] || null : rows;
}

async function createAuditLog({ actorUserId, action, entityType, entityId, schoolId, metadata = {} }) {
  return request('audit_log', {}, {
    method: 'POST', body: {
      actor_user_id: actorUserId || null,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      school_id: schoolId || null,
      metadata
    }, prefer: 'return=representation'
  });
}

async function approveEmailResetRequest(requestId, reviewerId) {
  return request('rpc/approve_email_reset_request', {}, { method: 'POST', body: { p_request_id: requestId, p_reviewer_id: reviewerId }, prefer: 'return=representation' });
}

async function rejectEmailResetRequest(requestId, reviewerId, note) {
  return request('rpc/reject_email_reset_request', {}, { method: 'POST', body: { p_request_id: requestId, p_reviewer_id: reviewerId, p_note: note || null }, prefer: 'return=representation' });
}

module.exports = {
  configured,
  host,
  getPilotSummary,
  getSchoolByNpsn,
  getSchoolById,
  getSchoolUserBySchoolId,
  getUserByUsername,
  getUserByGoogleEmail,
  getRegionNames,
  listSchoolsInScope,
  getRegionalSummary,
  createGoogleSchoolUser,
  createEmailResetRequest,
  getPendingEmailResetBySchool,
  listEmailResetRequests,
  getEmailResetRequestById,
  updateEmailResetRequest,
  updateSupabaseUserEmail,
  createAuditLog,
  approveEmailResetRequest,
  rejectEmailResetRequest,
  updateAdminCredentials,
  updateSupabaseUserIdentity
};
