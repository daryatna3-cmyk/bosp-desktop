'use strict';

/**
 * RUTE KWITANSI — dipasang dari `server.js` lewat satu baris `pasang(app, {...})`.
 *
 * KENAPA DIPISAH: `server.js` ada di ZONA BEKU. Semua logika taruh di sini supaya
 * kaki perubahan di sana sekecil mungkin.
 *
 * ATURAN AKSES:
 *  - HANYA akun SEKOLAH (`USER` / `SEKOLAH`) — bukan admin wilayah.
 *  - Paket PRO TIDAK lagi dituntut di sini (arahan pemilik 2026-12-03): "gua cuma
 *    minta setelah klik cetak F4 yang dikunci untuk pro". Data kwitansi boleh
 *    dibaca & disiapkan akun FREE; cetaknya yang dijaga di halaman.
 *  - Super Admin tetap boleh masuk untuk keperluan pemeriksaan (bukan sekolah).
 *
 * SUMBER DATA: baris BKU dikirim dari halaman (hasil pemetaan PDF yang sama dengan
 * tab BKU). Rute ini TIDAK PERNAH membaca tabel `bku` di Supabase — sesuai arahan
 * pemilik, supaya sekolah tidak perlu sinkron ulang setiap membuat kwitansi.
 * Yang ditulis hanyalah berkas kwitansi sendiri (lihat `lib/kwitansi-store.js`).
 */

const kwitansi = require('./kwitansi.js');
const store = require('./kwitansi-store.js');

function tolak(res, status, pesan, kode) {
  return res.status(status).json({ error: pesan, code: kode });
}

function pasang(app, deps = {}) {
  const { getCurrentUser, isSchoolRole, proOrders, upload } = deps;

  /**
   * Penjaga: akun sekolah. TIDAK lagi menuntut PRO di sini.
   *
   * ARAHAN PEMILIK 2026-12-03: "gua cuma minta setelah klik cetak F4 yang dikunci
   * untuk pro". Mengunci seluruh rute kwitansi membuat akun FREE melihat halaman
   * kosong — bukan hanya tombol cetaknya. Karena itu data kwitansi boleh dibaca
   * dan disiapkan akun sekolah mana pun; yang dijaga PRO hanyalah tindakan
   * mencetak, dan itu dilakukan di halaman (kwitansi-ui.js: proAktif() pada
   * mulaiCetak() dan cetakSemua(), plus penahan Ctrl+P di app.js).
   *
   * Status PRO tetap dihitung dan ditempel ke `req.kwitansiPro` supaya rute yang
   * nanti butuh tahu tidak perlu memanggil ulang.
   */
  async function requireSekolah(req, res, next) {
    try {
      const user = getCurrentUser(req);
      if (!user) return tolak(res, 401, 'Sesi login tidak ditemukan.', 'AUTH_REQUIRED');

      if (user.role === 'SUPER_ADMIN') {
        req.kwitansiNpsn = String(req.query.npsn || (req.body && req.body.npsn) || '').trim();
        req.kwitansiUser = user;
        return next();
      }
      if (!isSchoolRole(user)) {
        return tolak(res, 403, 'Fitur PERSEDIAAN hanya tersedia untuk akun sekolah.', 'ROLE_FORBIDDEN');
      }

      const npsn = String(user.npsn || '').trim();
      if (!npsn) return tolak(res, 403, 'Akun sekolah ini belum punya NPSN.', 'SCHOOL_SCOPE_REQUIRED');

      let pro = null;
      try { pro = await proOrders.statusUntukSesi(user); } catch (_) { pro = null; }

      req.kwitansiNpsn = npsn;
      req.kwitansiUser = user;
      req.kwitansiPro = pro;
      next();
    } catch (e) {
      console.error('[kwitansi:guard]', e);
      tolak(res, 500, 'Gagal memeriksa akses.', 'KWITANSI_GUARD_FAILED');
    }
  }

  function npsnDari(req, res) {
    const npsn = String(req.kwitansiNpsn || (req.body && req.body.npsn) || '').trim();
    if (!npsn) {
      tolak(res, 400, 'NPSN wajib diisi.', 'KWITANSI_NPSN_REQUIRED');
      return null;
    }
    return npsn;
  }

  function kirimError(res, e, cadangan) {
    console.error('[kwitansi]', e);
    res.status(e.status || 500).json({ error: e.message || cadangan, code: e.code || 'KWITANSI_FAILED' });
  }

  /* ── Daftar kwitansi tersimpan + usulan nomor berikutnya ───────────────── */
  app.get('/api/kwitansi', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const daftar = store.daftar(npsn);
      const isi = store.baca(npsn);
      res.json({
        ok: true,
        npsn,
        daftar,
        jumlah: daftar.length,
        nomorSaran: kwitansi.saranNomor(daftar.map(butir => butir.nomor)),
        awalanTersimpan: Object.keys(isi.counter || {}),
        logoAda: Boolean(isi.logo),
        logoDiunggah: isi.logo ? isi.logo.uploadedAt : null
      });
    } catch (e) { kirimError(res, e, 'Gagal memuat daftar kwitansi.'); }
  });

  /* ── Susun kwitansi (hitung total + terbilang) ─────────────────────────── */
  app.post('/api/kwitansi/susun', requireSekolah, (req, res) => {
    try {
      const body = req.body || {};
      const hasil = kwitansi.susunKwitansi({
        mode: body.mode,
        baris: body.baris,
        pilih: body.pilih,
        kodeRekening: body.kodeRekening,
        manual: body.manual,
        identitas: body.identitas,
        nomor: body.nomor,
        pilihan: body.pilihan
      });
      res.json({ ok: true, kwitansi: hasil });
    } catch (e) { kirimError(res, e, 'Gagal menyusun kwitansi.'); }
  });

  /* ── Susun batch: satu request, satu hasil per kwitansi ─────────────────── */
  app.post('/api/kwitansi/susun-batch', requireSekolah, (req, res) => {
    try {
      const body = req.body || {};
      const items = Array.isArray(body.items) ? body.items : [];
      if (!items.length) return tolak(res, 400, 'Daftar kwitansi batch kosong.', 'KWITANSI_BATCH_EMPTY');
      const hasil = items.map(item => kwitansi.susunKwitansi({
        mode: item.mode,
        baris: item.baris,
        pilih: item.pilih,
        kodeRekening: item.kodeRekening,
        manual: item.manual,
        identitas: item.identitas,
        nomor: item.nomor,
        pilihan: item.pilihan
      }));
      res.json({ ok: true, jumlah: hasil.length, kwitansi: hasil });
    } catch (e) { kirimError(res, e, 'Gagal menyusun batch kwitansi.'); }
  });

  /* ── Tombol SIMPAN — inilah yang menulis ke berkas kwitansi (bukan Supabase) ── */
  app.post('/api/kwitansi/simpan', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const body = req.body || {};
      const kwitansiIsi = body.kwitansi;
      if (!kwitansiIsi || typeof kwitansiIsi !== 'object') {
        return tolak(res, 400, 'Isi kwitansi kosong.', 'KWITANSI_EMPTY');
      }
      if (!kwitansiIsi.total || Number(kwitansiIsi.total) <= 0) {
        return tolak(res, 400, 'Nominal kwitansi masih nol — belum ada yang bisa disimpan.', 'KWITANSI_TOTAL_EMPTY');
      }
      const hasil = store.simpan(npsn, kwitansiIsi, { id: body.id });
      res.json({ ok: true, baru: hasil.baru, ringkasan: hasil.ringkasan, kwitansi: hasil.butir });
    } catch (e) { kirimError(res, e, 'Gagal menyimpan kwitansi.'); }
  });

  app.get('/api/kwitansi/ambil', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const butir = store.ambil(npsn, req.query.id);
      if (!butir) return tolak(res, 404, 'Kwitansi tidak ditemukan.', 'KWITANSI_NOT_FOUND');
      res.json({ ok: true, kwitansi: butir });
    } catch (e) { kirimError(res, e, 'Gagal memuat kwitansi.'); }
  });

  app.post('/api/kwitansi/hapus', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const terhapus = store.hapus(npsn, (req.body && req.body.id) || req.query.id);
      if (!terhapus) return tolak(res, 404, 'Kwitansi tidak ditemukan.', 'KWITANSI_NOT_FOUND');
      res.json({ ok: true, dihapus: true });
    } catch (e) { kirimError(res, e, 'Gagal menghapus kwitansi.'); }
  });

  /* ── Logo sekolah (pemilik tidak punya logo per sekolah → sekolah unggah) ── */
  app.post('/api/kwitansi/logo', requireSekolah, (upload || ((a, b, c) => c())).single('logo'), (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      if (!req.file) return tolak(res, 400, 'Berkas logo tidak ditemukan.', 'KWITANSI_LOGO_EMPTY');
      const meta = store.simpanLogo(npsn, req.file.buffer, req.file.mimetype);
      res.json({ ok: true, logo: { ada: true, byte: meta.byte, mime: meta.mime, uploadedAt: meta.uploadedAt } });
    } catch (e) { kirimError(res, e, 'Gagal menyimpan logo.'); }
  });

  app.get('/api/kwitansi/logo', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const logo = store.ambilLogo(npsn);
      if (!logo) return tolak(res, 404, 'Logo belum diunggah.', 'KWITANSI_LOGO_NOT_FOUND');
      res.setHeader('Content-Type', logo.mime);
      res.setHeader('Cache-Control', 'no-store');
      res.send(logo.buffer);
    } catch (e) { kirimError(res, e, 'Gagal membaca logo.'); }
  });

  app.post('/api/kwitansi/logo/hapus', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      res.json({ ok: true, dihapus: store.hapusLogo(npsn) });
    } catch (e) { kirimError(res, e, 'Gagal menghapus logo.'); }
  });

  /* Jumlah acuan — dipakai halaman untuk menampilkan keterangan, bukan hitungan. */
  app.get('/api/kwitansi/acuan', requireSekolah, (req, res) => {
    res.json({ ok: true, rekening: kwitansi.daftarRekening().length, kegiatan: kwitansi.daftarKegiatan().length });
  });
}

module.exports = { pasang };
