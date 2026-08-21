'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const supabase = require('../lib/supabase');

function findBinongNpsn() {
  const file = fs.readFileSync(require('path').join(__dirname, '..', 'supabase', 'seed-all-schools.sql'), 'utf8');
  const line = file.split(/\r?\n/).find(row => row.includes("'binong',") && row.includes("'SD "));
  const match = line && line.match(/^\s*\('([^']+)'/);
  return match && match[1];
}

(async () => {
  const summary = await supabase.getPilotSummary();
  const npsn = findBinongNpsn();
  const school = await supabase.getSchoolByNpsn(npsn);
  let resetTableReady = true;
  try {
    await supabase.getPendingEmailResetBySchool(school.id);
  } catch (error) {
    resetTableReady = !error.message.includes("Could not find the table 'public.email_reset_requests'");
    if (resetTableReady) throw error;
  }
  const result = {
    schoolCount: summary.schoolCount,
    outsidePilot: school && {
      npsn: school.npsn,
      nama: school.nama_sekolah,
      kecamatan: school.kecamatan && school.kecamatan.nama,
      kabupaten: school.kabupaten && school.kabupaten.nama,
      schoolIdPresent: Boolean(school.id)
    },
    resetTableReady
  };
  console.log(JSON.stringify(result, null, 2));
  if (summary.schoolCount !== 1058) throw new Error('Jumlah sekolah Supabase tidak 1058.');
  if (!school || !school.kecamatan || school.kecamatan.nama.toLowerCase() !== 'binong') throw new Error('Lookup Binong gagal.');
  if (resetTableReady) console.log('email_reset_requests siap digunakan.');
  else console.log('email_reset_requests belum dijalankan di Supabase.');
})().catch(error => {
  console.error('[verify-email-reset]', error.message);
  process.exitCode = 1;
});
