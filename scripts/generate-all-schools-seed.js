'use strict';

const fs = require('fs');
const path = require('path');
const { viewSheet } = require('../lib/xlsx-ops');

const ROOT = path.join(__dirname, '..');
const CURRENT_XLSX = path.join(ROOT, 'template', 'current.xlsx');
const OUTPUT = path.join(ROOT, 'supabase', 'seed-all-schools.sql');
const text = value => String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
const norm = value => text(value).replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim().toLocaleLowerCase('id-ID');
const sql = value => value == null || text(value) === '' ? 'null' : `'${text(value).replace(/'/g, "''")}'`;

async function main() {
  const out = await viewSheet('DAFTAR SEKOLAH', 5000, null, CURRENT_XLSX);
  const rows = (out.rows || []).map(row => ({ row: row.r, c: Object.fromEntries((row.cells || []).map(cell => [cell.c, cell.v])) }))
    .filter(x => text(x.c.B) && text(x.c.C) && norm(x.c.F));
  const seen = new Set();
  for (const item of rows) {
    if (seen.has(text(item.c.B))) throw new Error(`NPSN duplikat di source: ${text(item.c.B)}`);
    seen.add(text(item.c.B));
  }
  const regions = [...new Set(rows.map(x => norm(x.c.F)))].sort((a, b) => a.localeCompare(b, 'id'));
  const lines = [
    '-- BOSP PDF Mapper — seed seluruh master sekolah',
    '-- Kabupaten Subang dari current.xlsx; akun/password sengaja tidak ikut.',
    '-- Jalankan setelah schema.sql dan seed-purwadadi.sql (aman diulang).',
    '', 'begin;', '',
    "insert into kabupaten (nama) values ('Subang') on conflict (nama) do update set updated_at = now();",
    'insert into kecamatan (kabupaten_id, nama, nama_normalized)',
    "select k.id, v.nama, v.nama_normalized from (values",
    regions.map((r, i) => `  (${sql(r.replace(/\b\w/g, ch => ch.toUpperCase()))}, ${sql(r)})${i < regions.length - 1 ? ',' : ''}`).join('\n'),
    ") as v(nama, nama_normalized) cross join kabupaten k where k.nama = 'Subang'",
    'on conflict (kabupaten_id, nama_normalized) do update set nama = excluded.nama, updated_at = now();', '',
    'insert into schools (npsn, nama_sekolah, nama_normalized, status, alamat, kecamatan_id, nama_kepala, nip_kepala, nama_bendahara, nip_bendahara, source_row)',
    'select v.npsn, v.nama_sekolah, v.nama_normalized, v.status, v.alamat, k.id, v.nama_kepala, v.nip_kepala, v.nama_bendahara, v.nip_bendahara, v.source_row',
    'from (values'
  ];
  lines.push(rows.map((item, i) => {
    const c = item.c;
    const region = norm(c.F);
    return `  (${[c.B, c.C, c.C && text(c.C).toLocaleLowerCase('id-ID'), c.D, c.E, region, c.L, c.M, c.N, c.O, item.row].map((v, j) => j === 10 ? String(Number(v)) : sql(v)).join(', ')})${i < rows.length - 1 ? ',' : ''}`;
  }).join('\n'));
  lines.push(
    ") as v(npsn, nama_sekolah, nama_normalized, status, alamat, kecamatan_normalized, nama_kepala, nip_kepala, nama_bendahara, nip_bendahara, source_row)",
    'join kecamatan k on k.nama_normalized = v.kecamatan_normalized',
    'join kabupaten kab on kab.id = k.kabupaten_id and kab.nama = \'Subang\'',
    'on conflict (npsn) do update set nama_sekolah = excluded.nama_sekolah, nama_normalized = excluded.nama_normalized, status = excluded.status, alamat = excluded.alamat, kecamatan_id = excluded.kecamatan_id, nama_kepala = excluded.nama_kepala, nip_kepala = excluded.nip_kepala, nama_bendahara = excluded.nama_bendahara, nip_bendahara = excluded.nip_bendahara, source_row = excluded.source_row, updated_at = now();',
    '', 'commit;', '',
    "select kab.nama as kabupaten, count(distinct k.id) as jumlah_kecamatan, count(s.id) as jumlah_sekolah from schools s join kecamatan k on k.id = s.kecamatan_id join kabupaten kab on kab.id = k.kabupaten_id where kab.nama = 'Subang' group by kab.nama;"
  );
  fs.writeFileSync(OUTPUT, lines.join('\n') + '\n', 'utf8');
  console.log(JSON.stringify({ output: OUTPUT, schoolCount: rows.length, regionCount: regions.length, regions }, null, 2));
}
main().catch(error => { console.error('[generate-all-schools-seed]', error.message); process.exitCode = 1; });
