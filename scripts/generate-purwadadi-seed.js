'use strict';

const fs = require('fs');
const path = require('path');
const { viewSheet } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');
const CURRENT_XLSX = path.join(ROOT, 'template', 'current.xlsx');
const OUTPUT = path.join(ROOT, 'supabase', 'seed-purwadadi.sql');

function text(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}
function normalized(value) {
  return text(value).toLocaleLowerCase('id-ID');
}
function sql(value) {
  if (value == null || text(value) === '') return 'null';
  return "'" + text(value).replace(/'/g, "''") + "'";
}

async function main() {
  const out = await viewSheet('DAFTAR SEKOLAH', 5000, null, CURRENT_XLSX);
  const rows = (out.rows || [])
    .map(row => ({ row: row.r, cells: Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v])) }))
    .filter(item => text(item.cells.B) && text(item.cells.C) && normalized(item.cells.F).includes('purwadadi'));

  const seen = new Set();
  for (const item of rows) {
    const npsn = text(item.cells.B);
    if (seen.has(npsn)) throw new Error(`NPSN duplikat di source: ${npsn}`);
    seen.add(npsn);
  }

  const lines = [
    '-- BOSP PDF Mapper — seed master wilayah pilot',
    '-- Pilot: Kecamatan Purwadadi, Kabupaten Subang',
    '-- Dibuat dari template/current.xlsx; akun/password sengaja tidak ikut.',
    '-- Jalankan setelah schema.sql di Supabase SQL Editor.',
    '',
    'begin;',
    '',
    "insert into kabupaten (nama) values ('Subang') on conflict (nama) do update set updated_at = now();",
    "insert into kecamatan (kabupaten_id, nama, nama_normalized) select id, 'Purwadadi', 'purwadadi' from kabupaten where nama = 'Subang' on conflict (kabupaten_id, nama_normalized) do update set updated_at = now();",
    '',
    'insert into schools (npsn, nama_sekolah, nama_normalized, status, alamat, kecamatan_id, nama_kepala, nip_kepala, nama_bendahara, nip_bendahara, source_row)',
    "select v.npsn, v.nama_sekolah, v.nama_normalized, v.status, v.alamat, k.id, v.nama_kepala, v.nip_kepala, v.nama_bendahara, v.nip_bendahara, v.source_row",
    "from (values"
  ];

  const values = rows.map(item => {
    const c = item.cells;
    return `  (${sql(c.B)}, ${sql(c.C)}, ${sql(normalized(c.C))}, ${sql(c.D)}, ${sql(c.E)}, ${sql(c.L)}, ${sql(c.M)}, ${sql(c.N)}, ${sql(c.O)}, ${Number(item.row)})`;
  });
  lines.push(values.join(',\n'));
  lines.push(
    ") as v(npsn, nama_sekolah, nama_normalized, status, alamat, nama_kepala, nip_kepala, nama_bendahara, nip_bendahara, source_row)",
    "cross join kecamatan k join kabupaten kab on kab.id = k.kabupaten_id",
    "where kab.nama = 'Subang' and k.nama_normalized = 'purwadadi'",
    'on conflict (npsn) do update set',
    '  nama_sekolah = excluded.nama_sekolah,',
    '  nama_normalized = excluded.nama_normalized,',
    '  status = excluded.status,',
    '  alamat = excluded.alamat,',
    '  kecamatan_id = excluded.kecamatan_id,',
    '  nama_kepala = excluded.nama_kepala,',
    '  nip_kepala = excluded.nip_kepala,',
    '  nama_bendahara = excluded.nama_bendahara,',
    '  nip_bendahara = excluded.nip_bendahara,',
    '  source_row = excluded.source_row,',
    '  updated_at = now();',
    '',
    'commit;',
    '',
    "select kab.nama as kabupaten, k.nama as kecamatan, count(s.id) as jumlah_sekolah",
    'from schools s join kecamatan k on k.id = s.kecamatan_id join kabupaten kab on kab.id = k.kabupaten_id',
    "where kab.nama = 'Subang' and k.nama_normalized = 'purwadadi'",
    'group by kab.nama, k.nama;'
  );

  fs.writeFileSync(OUTPUT, lines.join('\n') + '\n', 'utf8');
  console.log(`Seed dibuat: ${OUTPUT}`);
  console.log(`Jumlah sekolah: ${rows.length}`);
}

main().catch(error => {
  console.error('[generate-purwadadi-seed]', error.message);
  process.exitCode = 1;
});
