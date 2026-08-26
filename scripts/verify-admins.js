'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const { viewSheet } = require('../lib/xlsx-ops');
const URL_BASE = String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
async function get() {
  const url = new URL('/rest/v1/users', URL_BASE);
  url.searchParams.set('select', 'username,role,kecamatan_id,kabupaten_id,active,must_change_password,google_email');
  url.searchParams.set('role', 'in.(SUPER_ADMIN,ADMIN_KABUPATEN,ADMIN_KECAMATAN)');
  url.searchParams.set('limit', '100');
  const r = await fetch(url, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!r.ok) throw new Error(`Supabase ${r.status}`);
  return r.json();
}
(async()=>{
  const users = await get();
  const counts = users.reduce((a,u)=>(a[u.role]=(a[u.role]||0)+1,a),{});
  const invalid = users.filter(u => !u.active || !u.must_change_password || (u.google_email && u.role !== 'SUPER_ADMIN'));
  const scoped = users.filter(u => u.role==='ADMIN_KECAMATAN' && (!u.kecamatan_id || !u.kabupaten_id)).length;
  const roster = await viewSheet('DAFTAR SEKOLAH',100,null,path.join(__dirname,'..','Akun Admin.xlsx'));
  const rows=(roster.rows||[]).map(r=>Object.fromEntries((r.cells||[]).map(c=>[c.c,c.v]))).filter(r=>r.B&&r.C&&!['akun','daftar'].includes(String(r.B).toLowerCase()));
  console.log(JSON.stringify({total:users.length,counts,allActiveAndMustChange:invalid.length===0,scopedAdminMissingIds:scoped,rosterCount:rows.length,googleLinked:users.filter(u=>u.google_email).length},null,2));
  if(users.length!==32||counts.SUPER_ADMIN!==1||counts.ADMIN_KABUPATEN!==1||counts.ADMIN_KECAMATAN!==30||invalid.length||scoped) process.exit(1);
})().catch(e=>{console.error('[verify-admins]',e.message);process.exit(1)});
