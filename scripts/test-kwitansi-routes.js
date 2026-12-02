'use strict';

/**
 * UJI KONTRAK RUTE KWITANSI
 *
 * Rute ini dipasang oleh `lib/kwitansi-routes.js`. Uji ini menyalakan Express
 * SUNGGUHAN di port acak dan memanggil rutenya lewat HTTP, supaya yang dibuktikan
 * benar-benar perilaku jaringan — bukan sekadar "berkasnya bisa dibaca".
 *
 * Yang diuji:
 *  - penjaga akses: akun sekolah + PRO (dan penolakannya)
 *  - rute benar-benar terdaftar (permintaan sah dijawab 200, bukan 404)
 *  - hitung → simpan → daftar → nomor berikutnya
 *  - unggah + baca logo
 *
 * Jalankan: node scripts/test-kwitansi-routes.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const DIR_UJI = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-rute-kwitansi-'));
process.env.BOSP_DATA_DIR = DIR_UJI;

const express = require('express');
const multer = require('multer');
const { pasang } = require('../lib/kwitansi-routes.js');

let lulus = 0;
let gagal = 0;
function cek(nama, dapat, harap) {
  const sama = JSON.stringify(dapat) === JSON.stringify(harap);
  if (sama) { lulus++; console.log(`  ✓ ${nama}`); }
  else { gagal++; console.log(`  ✗ ${nama}\n      dapat : ${JSON.stringify(dapat)}\n      harap : ${JSON.stringify(harap)}`); }
}

/* ── panggung: Express sungguhan dengan penjaga tiruan ──────────────────────── */
let pengguna = { role: 'SEKOLAH', npsn: '20200001', username: 'sdn-blendung' };
let proAktif = true;

const app = express();
app.use(express.json({ limit: '8mb' }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

pasang(app, {
  getCurrentUser: () => pengguna,
  isSchoolRole: u => Boolean(u && ['USER', 'SEKOLAH'].includes(u.role)),
  proOrders: { statusUntukSesi: async () => (proAktif ? { aktif: true, plan: 'PRO' } : { aktif: false, plan: 'FREE', proUntil: null }) },
  upload
});

/* ── alat HTTP kecil ────────────────────────────────────────────────────────── */
const server = app.listen(0);
const port = server.address().port;

function panggil(method, jalur, isi, headers) {
  return new Promise((resolve, reject) => {
    const badan = isi === undefined ? null : (Buffer.isBuffer(isi) ? isi : Buffer.from(JSON.stringify(isi)));
    const h = { ...(headers || {}) };
    if (badan && !Buffer.isBuffer(isi)) h['Content-Type'] = 'application/json';
    if (badan) h['Content-Length'] = badan.length;
    const req = http.request({ host: '127.0.0.1', port, path: jalur, method, headers: h }, res => {
      const potongan = [];
      res.on('data', c => potongan.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(potongan);
        let json = null;
        try { json = JSON.parse(buf.toString('utf8')); } catch { /* bukan JSON (mis. logo) */ }
        resolve({ status: res.statusCode, json, buf, tipe: res.headers['content-type'] });
      });
    });
    req.on('error', reject);
    if (badan) req.write(badan);
    req.end();
  });
}

/* ── data uji ───────────────────────────────────────────────────────────────── */
const identitas = {
  npsn: '20200001',
  namaSekolah: 'SD NEGERI BLENDUNG',
  alamat: 'dusun Blendung, Desa Blendung Kec. Purwadadi - Subang',
  kecamatan: 'Purwadadi',
  namaKepala: 'ETI KUSNIAWATI, S.Pd.SD',
  nipKepala: '19680822 200801 2 002',
  namaBendahara: 'SUHATI ROHAYATI, S.Pd',
  nipBendahara: '19680105 198803 2 006'
};
const barisBku = [
  { tanggal: '2026-03-05', kodeKegiatan: '02.02.01.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'BNU01', uraian: 'Belanja bahan', pengeluaran: 400000 },
  { tanggal: '2026-03-31', kodeKegiatan: '02.02.01.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'BNU02', uraian: 'Belanja bahan lanjutan', pengeluaran: 800000 },
  { tanggal: '2026-03-01', kodeKegiatan: '02.', kodeRekening: '5.1.02.01.01.0001', nomorBukti: 'BKM01', uraian: 'Terima dana', penerimaan: 5000000, pengeluaran: 0 }
];

(async () => {
  try {
    console.log('\n1. Daftar awal (rute terdaftar?)');
    {
      const r = await panggil('GET', '/api/kwitansi');
      cek('status 200 — bukan 404, jadi rutenya benar-benar ada', r.status, 200);
      cek('daftar kosong', r.json.daftar, []);
      cek('usulan nomor pertama', r.json.nomorSaran, 'BNU01');
    }

    console.log('\n2. Hitung kwitansi dari baris BKU');
    let tersimpanId = null;
    {
      const r = await panggil('POST', '/api/kwitansi/susun', {
        mode: 'baris', baris: barisBku, pilih: [0, 1], identitas, nomor: 'BNU01'
      });
      cek('status', r.status, 200);
      cek('total', r.json.kwitansi.total, 1200000);
      cek('terbilang', r.json.kwitansi.terbilang, 'Satu Juta Dua Ratus Ribu Rupiah');
      cek('penerimaan tidak ikut dihitung', r.json.kwitansi.jumlahBaris, 2);
      cek('nama sekolah terbawa', r.json.kwitansi.sekolah.nama, 'SD NEGERI BLENDUNG');
    }

    console.log('\n2b. Susun batch — satu request untuk banyak kwitansi');
    {
      const r = await panggil('POST', '/api/kwitansi/susun-batch', {
        items: [
          { mode: 'baris', baris: barisBku, pilih: [0, 1], identitas, nomor: 'BNU01' },
          { mode: 'baris', baris: barisBku, pilih: [1], identitas, nomor: 'BNU02' }
        ]
      });
      cek('batch status 200', r.status, 200);
      cek('batch jumlah 2', r.json.jumlah, 2);
      cek('batch nomor mengikuti sumber pertama', r.json.kwitansi[0].nomor, 'BNU01');
      cek('batch nomor mengikuti sumber kedua', r.json.kwitansi[1].nomor, 'BNU02');
      cek('batch total kedua', r.json.kwitansi[1].total, 800000);
    }

    console.log('\n3. Tombol SIMPAN → tersimpan TERPISAH dari Supabase');
    {
      const susun = await panggil('POST', '/api/kwitansi/susun', {
        mode: 'baris', baris: barisBku, pilih: [0, 1], identitas, nomor: 'BNU01'
      });
      const r = await panggil('POST', '/api/kwitansi/simpan', { kwitansi: susun.json.kwitansi });
      cek('status', r.status, 200);
      cek('ditandai baru', r.json.baru, true);
      cek('berkas di folder kwitansi (bukan tabel bku)',
        fs.existsSync(path.join(DIR_UJI, 'kwitansi', '20200001.json')), true);
      tersimpanId = r.json.kwitansi.id;
    }

    console.log('\n4. Daftar & nomor berikutnya');
    {
      const r = await panggil('GET', '/api/kwitansi');
      cek('jumlah', r.json.jumlah, 1);
      cek('usulan nomor menerus', r.json.nomorSaran, 'BNU02');
      const ambil = await panggil('GET', '/api/kwitansi/ambil?id=' + encodeURIComponent(tersimpanId));
      cek('bisa dibuka lagi', ambil.json.kwitansi.nomor, 'BNU01');
    }

    console.log('\n5. Logo sekolah');
    {
      const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
      const batas = '----ujikwitansi' + Date.now();
      const kepala = Buffer.from(
        `--${batas}\r\nContent-Disposition: form-data; name="logo"; filename="logo.png"\r\nContent-Type: image/png\r\n\r\n`
      );
      const ekor = Buffer.from(`\r\n--${batas}--\r\n`);
      const isi = Buffer.concat([kepala, png, ekor]);
      const unggah = await panggil('POST', '/api/kwitansi/logo', isi, {
        'Content-Type': `multipart/form-data; boundary=${batas}`
      });
      cek('unggah diterima', unggah.status, 200);
      cek('ukuran tercatat', unggah.json.logo.byte, png.length);
      const ambil = await panggil('GET', '/api/kwitansi/logo');
      cek('logo bisa dibaca kembali', ambil.status, 200);
      cek('tipe berkas gambar', String(ambil.tipe).startsWith('image/png'), true);
      cek('isinya sama', ambil.buf.length, png.length);
    }

    console.log('\n6. Penjaga akses');
    {
      /* Arahan pemilik 2026-12-03: hanya tindakan CETAK yang dikunci PRO. Rute
       * kwitansi harus tetap melayani akun FREE supaya halamannya tidak kosong. */
      proAktif = false;
      const free = await panggil('GET', '/api/kwitansi');
      cek('akun sekolah belum PRO tetap boleh membaca kwitansi', free.status, 200);
      cek('daftar kwitansi tetap terkirim', free.json.ok, true);
      const freeSusun = await panggil('POST', '/api/kwitansi/susun', {
        mode: 'manual', manual: [{ uraian: 'Uji free', jumlah: 1000 }]
      });
      cek('akun FREE tetap bisa menyusun kwitansi', freeSusun.status, 200);
      proAktif = true;

      const asli = pengguna;
      pengguna = { role: 'SEKOLAH', npsn: '' };
      const tanpaNpsn = await panggil('GET', '/api/kwitansi');
      cek('sekolah tanpa NPSN ditolak', tanpaNpsn.status, 403);

      pengguna = { role: 'ADMIN_KECAMATAN', npsn: '20200001' };
      const admin = await panggil('GET', '/api/kwitansi');
      cek('admin wilayah ditolak', admin.status, 403);
      cek('kodenya peran', admin.json.code, 'ROLE_FORBIDDEN');

      pengguna = null;
      const kosong = await panggil('GET', '/api/kwitansi');
      cek('tanpa sesi → 401', kosong.status, 401);
      pengguna = asli;
    }

    console.log('\n7. Nominal nol tidak bisa disimpan');
    {
      const r = await panggil('POST', '/api/kwitansi/simpan', { kwitansi: { nomor: 'BNU09', total: 0 } });
      cek('ditolak 400', r.status, 400);
      cek('kodenya jelas', r.json.code, 'KWITANSI_TOTAL_EMPTY');
    }

    console.log('\n8. Hapus');
    {
      const r = await panggil('POST', '/api/kwitansi/hapus', { id: tersimpanId });
      cek('terhapus', r.json.dihapus, true);
      const lagi = await panggil('POST', '/api/kwitansi/hapus', { id: tersimpanId });
      cek('yang sudah terhapus → 404', lagi.status, 404);
    }

    console.log(`\n${'─'.repeat(60)}`);
    console.log(`LULUS: ${lulus}   GAGAL: ${gagal}`);
  } catch (e) {
    gagal++;
    console.error('UJI TERHENTI:', e);
  } finally {
    server.close();
    try { fs.rmSync(DIR_UJI, { recursive: true, force: true }); } catch { /* biarkan */ }
    console.log(gagal === 0 ? 'SEMUA UJI RUTE KWITANSI LULUS\n' : `ADA ${gagal} UJI GAGAL\n`);
    process.exit(gagal === 0 ? 0 : 1);
  }
})();
