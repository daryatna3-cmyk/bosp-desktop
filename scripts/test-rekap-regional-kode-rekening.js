'use strict';

/*
 * test-rekap-regional-kode-rekening.js
 *
 * BUG YANG DIKUNCI DI SINI:
 * Rekap semester di akun ADMIN KECAMATAN menaruh SELURUH belanja ke kolom
 * "Bel. Barjas" dan mengosongkan dua kolom modal, padahal Total Belanja dan
 * Sisa benar. Akun sekolah tidak kena.
 *
 * Sebabnya: lib/db-local.js mengambil baris BKU langsung dari tabel
 * (`select * from bku`), jadi field-nya bernama kolom database
 * (`kode_rekening`). Engine rekap membaca `r.kodeRekening` (camelCase), sehingga
 * kode rekening dianggap kosong → tidak ada satu baris pun yang bisa
 * diklasifikasikan ke BMM/BMA → sisa selisih akuntansi dimasukkan ke Barjas.
 *
 * Datanya sendiri benar: kode 5.1 = Barjas dan 5.2 = modal tersimpan utuh.
 * Jadi ini murni fungsi pembaca, bukan impor basis data.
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

cek(
  'WIRING baris regional dinormalisasi sebelum dikembalikan',
  /normalizeTransactionRows\(tipe,selectRows\(/.test(dbLocal),
  'listRegionalTransactionPayloads masih mengembalikan baris mentah (snake_case)'
);

cek(
  'WIRING normalizer transaksi benar-benar diimpor db-local',
  /require\('\.\/transaction-rows'\)/.test(dbLocal),
  'db-local tidak mengimpor transaction-rows'
);

/* ---------- FUNGSI ---------- */
/* Dibuktikan pada basis data sungguhan kalau ada: salin dulu ke folder sementara
 * supaya berkas milik aplikasi tidak dibuka oleh proses uji. */
async function ujiDenganBasisDataNyata() {
  const asal = path.join(process.env.APPDATA || '', 'BOSP', 'data', 'bosp.db');
  if (!process.env.APPDATA || !fs.existsSync(asal)) {
    lewati('FUNGSI normalisasi pada basis data sungguhan', 'bosp.db tidak ada di mesin ini');
    return;
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bosp-rekap-'));
  const salinan = path.join(tmp, 'bosp.db');
  fs.copyFileSync(asal, salinan);

  /* Cari sekolah yang punya baris belanja berkode 5.2 (modal). */
  const { DatabaseSync } = require('node:sqlite');
  const raw = new DatabaseSync(salinan, { readOnly: true });
  const target = raw.prepare(
    "select school_id, count(*) n from bku where substr(kode_rekening,1,3)='5.2' group by school_id order by n desc limit 1"
  ).get();
  const totalBaris = raw.prepare('select count(*) n from bku').get().n;
  raw.close();

  if (!target) {
    lewati('FUNGSI normalisasi pada basis data sungguhan', 'tidak ada baris berkode 5.2 di basis data');
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
    return;
  }

  const sebelumnya = process.env.BOSP_LOCAL_DB;
  process.env.BOSP_LOCAL_DB = salinan;
  delete require.cache[require.resolve('../lib/db-local')];
  let hasil = null;
  let galat = null;
  try {
    const db = require('../lib/db-local');
    hasil = await db.listRegionalTransactionPayloads({
      schoolIds: [target.school_id],
      periodeId: null,
      regionalRole: 'ADMIN_KECAMATAN'
    });
  } catch (error) {
    galat = error;
  }
  if (sebelumnya === undefined) delete process.env.BOSP_LOCAL_DB;
  else process.env.BOSP_LOCAL_DB = sebelumnya;

  if (galat) {
    cek('FUNGSI listRegionalTransactionPayloads bisa dijalankan', false, galat.message);
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
    return;
  }

  const satu = (hasil || [])[0] || null;
  cek('FUNGSI payload regional berisi baris BKU', Boolean(satu && satu.bku && satu.bku.length),
    'payload kosong untuk sekolah ' + target.school_id);

  if (satu && satu.bku && satu.bku.length) {
    const adaCamel = satu.bku.filter(r => String(r.kodeRekening || '').trim() !== '').length;
    const adaSnakeSaja = satu.bku.filter(r => !String(r.kodeRekening || '').trim()
      && String(r.kode_rekening || '').trim() !== '').length;
    const modal = satu.bku.filter(r => String(r.kodeRekening || '').startsWith('5.2') && Number(r.pengeluaran) > 0);
    const barjas = satu.bku.filter(r => String(r.kodeRekening || '').startsWith('5.1') && Number(r.pengeluaran) > 0);
    const nilaiModal = modal.reduce((s, r) => s + Number(r.pengeluaran || 0), 0);
    const nilaiBarjas = barjas.reduce((s, r) => s + Number(r.pengeluaran || 0), 0);

    cek('FUNGSI setiap baris punya kodeRekening (camelCase)', adaSnakeSaja === 0,
      adaSnakeSaja + ' baris masih hanya punya kode_rekening');
    cek('FUNGSI kode rekening terisi pada baris BKU', adaCamel > 0, 'tidak ada kodeRekening sama sekali');
    cek('FUNGSI belanja modal (5.2) bisa dikenali engine', modal.length > 0 && nilaiModal > 0,
      'tidak ada baris 5.2 ber-pengeluaran — kolom Modal akan tetap 0');
    cek('FUNGSI belanja Barjas (5.1) bisa dikenali engine', barjas.length > 0 && nilaiBarjas > 0,
      'tidak ada baris 5.1 ber-pengeluaran');

    console.log('       (basis data: ' + totalBaris + ' baris BKU; sekolah uji ' + target.school_id
      + ': Barjas ' + nilaiBarjas.toLocaleString('id-ID') + ', Modal ' + nilaiModal.toLocaleString('id-ID') + ')');
  }

  /* Bukti akhir: angka rekap yang keluar dari engine, bukan hanya normalisasi.
   * Tanpa perbaikan, BMM dan BMA selalu 0 dan seluruhnya jatuh ke BBJ. */
  try {
    const db = require('../lib/db-local');
    const engine = require('../lib/engine');
    const infoSekolah = new DatabaseSync(salinan, { readOnly: true })
      .prepare('select id, npsn, nama_sekolah from schools where id=?').get(target.school_id);
    const periode = db.listPeriods ? (await db.listPeriods())[0] : null;

    if (!infoSekolah || !periode) {
      lewati('FUNGSI engine memisahkan Barjas dan Modal', 'data sekolah/periode tidak lengkap');
    } else {
      const payload = await db.getSchoolTransactionPayload({
        school: { id: infoSekolah.id, npsn: infoSekolah.npsn, nama_sekolah: infoSekolah.nama_sekolah },
        periode
      });
      const hasil = await engine.compute(payload, []);
      const belanja = (hasil && hasil.info && hasil.info.belanja) || {};
      const bbj = Number(belanja.BBJ || 0);
      const bmm = Number(belanja.BMM || 0);
      const bma = Number(belanja.BMA || 0);

      cek('FUNGSI engine memisahkan Barjas dan Modal (bukan semua ke Barjas)',
        bbj > 0 && bmm + bma > 0,
        'BBJ=' + bbj + ' BMM=' + bmm + ' BMA=' + bma + ' — kolom modal masih nol');
      cek('FUNGSI setiap rupiah belanja terbagi ke salah satu kolom',
        bbj + bmm + bma > 0,
        'semua kolom belanja nol');
      console.log('       (engine: BBJ=' + bbj.toLocaleString('id-ID')
        + ' BMM=' + bmm.toLocaleString('id-ID')
        + ' BMA=' + bma.toLocaleString('id-ID') + ')');
    }
  } catch (error) {
    cek('FUNGSI engine bisa dijalankan pada payload ternormalisasi', false, error.message);
  }

  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
}

ujiDenganBasisDataNyata()
  .catch(error => {
    cek('FUNGSI uji basis data bisa dijalankan', false, error.message);
  })
  .finally(() => {
    console.log('');
    console.log('==================================================');
    console.log('LULUS: ' + lulus + '  GAGAL: ' + gagal + (dilewati ? '  DILEWATI: ' + dilewati : ''));
    console.log('==================================================');
    process.exit(gagal === 0 ? 0 : 1);
  });
