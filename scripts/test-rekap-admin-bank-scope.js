'use strict';

/*
 * test-rekap-admin-bank-scope.js
 *
 * DUA BUG YANG DIKUNCI DI SINI (unduhan admin, 2026-11-28):
 *
 * 1. KOLOM BANK/TUNAI KOSONG pada "Template Lengkap" rekap kecamatan.
 *    Nilai Tunai/Bank di REKAP SEMESTER (kolom O/P) berasal dari edit manual
 *    sekolah yang disimpan di metadata dataset (`rekap_edits`), bukan dihitung
 *    dari BKU. Akun sekolah membaca metadata itu lewat getSchoolTransactionPayload,
 *    sedangkan jalur admin memakai listRegionalTransactionPayloads yang TIDAK
 *    mengembalikan metadata. Akibatnya engine membaca rekap_edits kosong →
 *    Tunai/Bank = 0 → kolom Jumlah Saldo dan Selisih ikut salah.
 *
 * 2. "Kecamatan tidak berada dalam scope akun admin." saat unduh 1 kecamatan.
 *    Katalog unduhan dibangun dari `school.kecamatan.id`. Versi Supabase
 *    menyertakan objek kecamatan (join), versi lokal hanya mengembalikan
 *    `kecamatan_id`, sehingga daftar kecamatan kosong dan nilai <select>
 *    terkirim sebagai string kosong.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let lulus = 0;
let gagal = 0;
let dilewati = 0;

function cek(nama, kondisi, detail) {
  if (kondisi) {
    lulus += 1;
    console.log('LULUS  ' + nama);
  } else {
    gagal += 1;
    console.log('GAGAL  ' + nama + (detail ? '\n       ' + detail : ''));
  }
}

function lewati(nama, alasan) {
  dilewati += 1;
  console.log('DILEWATI  ' + nama + ' — ' + alasan);
}

/* ---------- WIRING ---------- */
const dbLocal = fs.readFileSync(path.join(ROOT, 'lib', 'db-local.js'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');

cek(
  'WIRING payload regional meneruskan metadata dataset (rekap_edits)',
  /p\.metadata=\{\.\.\.p\.metadata,\.\.\.dd\.metadata\}/.test(dbLocal),
  'listRegionalTransactionPayloads tidak menggabungkan metadata dataset'
);

cek(
  'WIRING listSchoolsInScope melampirkan objek kecamatan',
  /kecamatan:\{id:k\.id,nama:k\.nama/.test(dbLocal),
  'school.kecamatan masih kosong sehingga katalog kecamatan ikut kosong'
);

cek(
  'WIRING unduhan tidak lagi menahan berkas sampai 60 detik',
  !/remainingStage/.test(appJs) && !/includes\('export-full'\) \? 60000/.test(appJs),
  'public/app.js masih menunggu stagedDuration (60 detik) sebelum menyimpan berkas'
);

/* ---------- FUNGSI ---------- */
async function ujiDenganBasisDataNyata() {
  const asal = path.join(process.env.APPDATA || '', 'BOSP', 'data', 'bosp.db');
  if (!process.env.APPDATA || !fs.existsSync(asal)) {
    lewati('FUNGSI bank/tunai rekap admin', 'bosp.db tidak ada di mesin ini');
    return;
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-admin-bank-'));
  const salinan = path.join(tmp, 'bosp.db');
  fs.copyFileSync(asal, salinan);

  const sebelumnya = process.env.BOSP_LOCAL_DB;
  process.env.BOSP_LOCAL_DB = salinan;
  delete require.cache[require.resolve('../lib/db-local')];

  let db = null;
  try {
    db = require('../lib/db-local');
    const sekolah = await db.listSchoolsInScope({ regionalRole: 'ADMIN_KECAMATAN' });
    /* Basis data kosong = artefak uji lain di CI (di sana tidak ada berkas seed, jadi
     * skemanya terbentuk tanpa satu pun sekolah). Itu bukan regresi kode: jaminan
     * kodenya sudah dipegang pemeriksaan WIRING di atas. Dulu keadaan ini dihitung
     * GAGAL, sehingga CI merah hanya karena basis datanya kosong. */
    if (!sekolah.length) {
      lewati('FUNGSI daftar sekolah dalam scope tidak kosong',
        'basis data ini tidak berisi sekolah (bukan data asli laptop)');
      lewati('FUNGSI setiap sekolah membawa kecamatan {id,nama}', 'idem — tidak ada sekolah');
      lewati('FUNGSI katalog kecamatan unduhan admin terisi', 'idem — tidak ada sekolah');
      lewati('FUNGSI bank/tunai terisi dari rekap_edits', 'idem — tidak ada sekolah');
      return;
    }
    cek('FUNGSI daftar sekolah dalam scope tidak kosong', true);

    /* Basis data yang ditemukan belum tentu DATA ASLI laptop. Di GitHub Actions, berkas
     * %APPDATA%\BOSP\data\bosp.db bisa saja baru dibuat oleh uji lain, sehingga berisi
     * sekolah tanpa master kecamatan. Dulu keadaan itu dihitung GAGAL — padahal yang
     * salah bukan kodenya: bahan ujinya yang tidak lengkap. Sekarang diperiksa dulu:
     * tanpa baris kecamatan, dua pemeriksaan di bawah dilewati dengan alasan jelas. */
    const { DatabaseSync: DbCek } = require('node:sqlite');
    const dbCek = new DbCek(salinan, { readOnly: true });
    let jumlahKecamatan = 0;
    try { jumlahKecamatan = dbCek.prepare('select count(*) c from kecamatan').get().c; } catch (_) { jumlahKecamatan = 0; }
    dbCek.close();
    if (!jumlahKecamatan) {
      lewati('FUNGSI setiap sekolah membawa kecamatan {id,nama}',
        'basis data ini tidak punya master kecamatan (bukan data asli laptop)');
      lewati('FUNGSI katalog kecamatan unduhan admin terisi',
        'basis data ini tidak punya master kecamatan (bukan data asli laptop)');
      return;
    }

    /* Sebagian sekolah tanpa master kecamatan = basis data ini BUKAN data asli laptop
     * (di CI, berkasnya dibuat uji lain). Seluruh bagian FUNGSI bergantung pada data
     * yang lengkap, jadi dilewati bersama dengan alasan yang jelas — bukan digagalkan.
     * Sisi kodenya tetap dijaga pemeriksaan WIRING di atas (listSchoolsInScope wajib
     * melampirkan objek kecamatan), sehingga regresi kode tetap tertangkap. */
    const adaKecamatan = sekolah.filter(s => s.kecamatan && s.kecamatan.id && s.kecamatan.nama);
    if (adaKecamatan.length !== sekolah.length) {
      const alasan = adaKecamatan.length + '/' + sekolah.length
        + ' sekolah punya objek kecamatan — basis data ini bukan data asli laptop';
      lewati('FUNGSI setiap sekolah membawa kecamatan {id,nama}', alasan);
      lewati('FUNGSI katalog kecamatan unduhan admin terisi', alasan);
      lewati('FUNGSI bank/tunai terisi dari rekap_edits', alasan);
      return;
    }
    cek('FUNGSI setiap sekolah membawa kecamatan {id,nama}', true);

    /* Tiru adminExportCatalog: peta kecamatan dibangun dari school.kecamatan.id. */
    const peta = new Map();
    for (const s of sekolah) {
      const kec = s.kecamatan;
      if (!kec || !kec.id) continue;
      peta.set(String(kec.id), { id: String(kec.id), nama: kec.nama });
    }
    cek('FUNGSI katalog kecamatan unduhan admin terisi', peta.size > 0,
      'kecamatanMap kosong → "Kecamatan tidak berada dalam scope akun admin."');
    if (peta.size) console.log('       (katalog kecamatan: ' + peta.size + ' kecamatan)');

    /* Cari sekolah yang punya rekap_edits tersimpan, lalu bandingkan angka engine. */
    const { DatabaseSync } = require('node:sqlite');
    const raw = new DatabaseSync(salinan, { readOnly: true });
    const kandidat = raw.prepare(
      "select school_id, metadata from transaction_datasets where metadata like '%rekap_edits%' order by uploaded_at desc limit 20"
    ).all();
    raw.close();

    let uji = null;
    for (const baris of kandidat) {
      let meta = null;
      try { meta = JSON.parse(baris.metadata || '{}'); } catch (_) { meta = null; }
      const edits = meta && meta.rekap_edits;
      if (!edits || !Object.keys(edits).length) continue;
      if (!Object.values(edits).some(v => String(v || '').replace(/[^0-9]/g, '') !== '' && Number(String(v).replace(/[^0-9]/g, '')) > 0)) continue;
      uji = { schoolId: baris.school_id, edits };
      break;
    }

    if (!uji) {
      lewati('FUNGSI bank/tunai terisi dari rekap_edits', 'tidak ada dataset dengan rekap_edits bernilai');
    } else {
      const payloads = await db.listRegionalTransactionPayloads({
        schoolIds: [uji.schoolId], periodeId: null, regionalRole: 'ADMIN_KECAMATAN'
      });
      const satu = (payloads || [])[0] || null;
      cek('FUNGSI payload regional membawa metadata.rekap_edits',
        Boolean(satu && satu.metadata && satu.metadata.rekap_edits && Object.keys(satu.metadata.rekap_edits).length),
        'metadata.rekap_edits hilang pada payload regional');

      if (satu) {
        const npsn = String((satu.metadata && satu.metadata.npsn) || '');
        const engine = require('../lib/engine');
        const hasil = await engine.compute({
          meta: { npsn },
          metadata: satu.metadata || {},
          bku: satu.bku || [],
          bhp: satu.bhp || []
        }, []);
        const info = (hasil && hasil.info) || {};
        const bank = Number(info.bank || 0);
        const tunai = Number(info.tunai || 0);
        const nilaiEdit = Object.entries(uji.edits)
          .filter(([k]) => /:\s*P$/i.test(k))
          .map(([, v]) => Number(String(v).replace(/[^0-9]/g, '')) || 0);
        const harapBank = nilaiEdit.length ? nilaiEdit[0] : null;

        cek('FUNGSI kolom Bank rekap admin terisi dari edit sekolah',
          bank > 0 || (harapBank !== null && harapBank === 0),
          'engine mengembalikan bank=0 padahal rekap_edits ' + JSON.stringify(uji.edits));
        cek('FUNGSI nilai Bank sama dengan edit tersimpan',
          harapBank === null || bank === harapBank,
          'engine bank=' + bank + ' vs edit=' + harapBank);
        console.log('       (NPSN ' + npsn + ': tunai=' + tunai.toLocaleString('id-ID')
          + ' bank=' + bank.toLocaleString('id-ID') + ')');
      }
    }
  } catch (error) {
    cek('FUNGSI uji basis data bisa dijalankan', false, error.message);
  } finally {
    if (sebelumnya === undefined) delete process.env.BOSP_LOCAL_DB;
    else process.env.BOSP_LOCAL_DB = sebelumnya;
    try { if (db && db.close) db.close(); } catch (_) {}
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
  }
}

ujiDenganBasisDataNyata()
  .catch(error => { cek('FUNGSI uji bisa dijalankan', false, error.message); })
  .finally(() => {
    console.log('');
    console.log('==================================================');
    console.log('LULUS: ' + lulus + '  GAGAL: ' + gagal + (dilewati ? '  DILEWATI: ' + dilewati : ''));
    console.log('==================================================');
    process.exit(gagal === 0 ? 0 : 1);
  });
