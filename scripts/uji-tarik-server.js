/* Uji sambungan nyata ke Edge Function admin-tarik-sekolah.
 *
 * Yang dibuktikan:
 *   1. Kunci yang salah DITOLAK (403) — jadi fungsi tidak terbuka untuk umum.
 *   2. Kunci yang benar diterima, dan fungsinya menjawab dengan bentuk data
 *      yang dipakai lib/tarik-sekolah.js.
 *
 * Nilai kunci tidak pernah dicetak. Kalau gagal, yang ditampilkan hanya pesan
 * dari server.
 *
 * Jalankan: node scripts/uji-tarik-server.js [tahun] [semester] [npsn,...]
 */
'use strict';

const fs = require('fs');
const path = require('path');

const AKAR = path.join(__dirname, '..');
const FILE_ENV = path.join(AKAR, '.env');
const FILE_CONFIG = path.join(AKAR, 'config', 'supabase-publik.json');

function bacaKunci() {
  let isi = '';
  try { isi = fs.readFileSync(FILE_ENV, 'utf8'); } catch (_) { return null; }
  for (const b of isi.split(/\r?\n/)) {
    const m = /^\s*BOSP_KUNCI_ADMIN\s*=\s*(.*)$/.exec(b);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '') || null;
  }
  return null;
}

const kunci = bacaKunci();
if (!kunci) {
  console.log('GAGAL: BOSP_KUNCI_ADMIN tidak ada di .env');
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(FILE_CONFIG, 'utf8'));
const url = String(cfg.url).replace(/\/+$/, '') + '/functions/v1/admin-tarik-sekolah';

const tahun = Number(process.argv[2] || 2026);
const semester = Number(process.argv[3] || 1);
const npsn = String(process.argv[4] || '20233250').split(',').map(v => v.trim()).filter(Boolean);

async function panggil(badan) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(badan)
  });
  const teks = await res.text();
  let isi = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = { mentah: teks.slice(0, 200) }; }
  return { status: res.status, isi };
}

(async () => {
  let gagal = 0;

  const salah = await panggil({ kunci: 'kunci-palsu-uji', tahun, semester, npsn });
  const ditolak = salah.status === 403 && salah.isi && salah.isi.kodeAlasan === 'KUNCI_SALAH';
  console.log((ditolak ? 'LULUS' : 'GAGAL') + ' kunci salah ditolak (HTTP ' + salah.status + ')');
  if (!ditolak) { gagal += 1; console.log('  jawaban: ' + JSON.stringify(salah.isi)); }

  const benar = await panggil({ kunci, tahun, semester, npsn });
  const bentukSah = benar.status === 200 && benar.isi && benar.isi.ok === true
    && benar.isi.periode && Array.isArray(benar.isi.sekolah);
  console.log((bentukSah ? 'LULUS' : 'GAGAL') + ' kunci benar diterima (HTTP ' + benar.status + ')');
  if (!bentukSah) {
    gagal += 1;
    console.log('  jawaban: ' + JSON.stringify(benar.isi));
  } else {
    const i = benar.isi;
    console.log('  periode: ' + (i.periode.nama_periode || (i.periode.tahun_anggaran + '-S' + i.periode.semester)));
    console.log('  sekolah dengan data: ' + i.sekolah.length + ' dari ' + npsn.length + ' NPSN diminta');
    for (const s of i.sekolah) {
      const jumlah = (s.datasets || []).map(d => d.dataset_type + ' ' + (d.rows || []).length).join(', ');
      console.log('   - ' + s.npsn + ' ' + (s.nama_sekolah || '') + ' [' + s.status + '] ' + jumlah);
    }
    if (i.dilewati && i.dilewati.length) console.log('  dilewati: ' + JSON.stringify(i.dilewati));
    if (i.dipotong) console.log('  ADA YANG DIPOTONG karena batas baris server');
  }

  console.log('');
  console.log(gagal ? 'HASIL: ' + gagal + ' gagal' : 'HASIL: semua lulus');
  process.exitCode = gagal ? 1 : 0;
})();
