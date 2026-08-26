'use strict';

const { schoolAllowedForRegionalRole } = require('../lib/supabase');

const cases = [
  [{ nama_sekolah: 'SD NEGERI SIDAMEKAR', status: 'negeri' }, 'ADMIN_KECAMATAN', true, 'Admin Kecamatan menerima SD Negeri'],
  [{ nama_sekolah: 'SDN SIDAMEKAR', status: 'negeri' }, 'ADMIN_KECAMATAN', true, 'Format singkat SDN Negeri diterima'],
  [{ nama_sekolah: 'SMP NEGERI 1 PURWADADI', status: 'negeri' }, 'ADMIN_KECAMATAN', false, 'Admin Kecamatan menolak SMP Negeri'],
  [{ nama_sekolah: 'SD NEGERI SIDAMEKAR', status: 'swasta' }, 'ADMIN_KECAMATAN', false, 'Admin Kecamatan menolak SD non-negeri'],
  [{ nama_sekolah: 'SD NEGERI SIDAMEKAR', status: 'negeri' }, 'ADMIN_KABUPATEN', true, 'Admin Kabupaten menerima SD Negeri'],
  [{ nama_sekolah: 'SMP NEGERI 1 PURWADADI', status: 'negeri' }, 'ADMIN_KABUPATEN', true, 'Admin Kabupaten menerima SMP Negeri'],
  [{ nama_sekolah: 'SMP SWASTA 1 PURWADADI', status: 'swasta' }, 'ADMIN_KABUPATEN', false, 'Admin Kabupaten menolak SMP non-negeri'],
  [{ nama_sekolah: 'TK NEGERI PURWADADI', status: 'negeri' }, 'ADMIN_KABUPATEN', false, 'Admin Kabupaten menolak jenjang selain SD/SMP']
];

let failures = 0;
for (const [school, role, expected, label] of cases) {
  const actual = schoolAllowedForRegionalRole(school, role);
  const ok = actual === expected;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label);
  if (!ok) failures++;
}
console.log(`\nHASIL: ${failures ? failures + ' FAIL' : 'SEMUA PASS'}`);
process.exitCode = failures ? 1 : 0;
