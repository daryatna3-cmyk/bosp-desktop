'use strict';

/**
 * RUTE SPPD — dipasang dari `server.js` lewat satu baris `pasang(app, {...})`.
 *
 * KENAPA DIPISAH: `server.js` ada di ZONA BEKU. Semua logika taruh di sini supaya
 * kaki perubahan di sana sekecil mungkin (sama seperti `lib/kwitansi-routes.js`).
 *
 * ATURAN AKSES (arahan pemilik 2026-12-03):
 *  - HANYA akun SEKOLAH (`USER` / `SEKOLAH`) — bukan admin wilayah.
 *  - Paket PRO TIDAK lagi dituntut untuk seluruh rute: "gua hanya minta yang
 *    dikunci itu tombol tambah baris untuk pro". Hanya penambahan pegawai BARU
 *    yang ditolak untuk akun FREE (lihat /api/sppd/pegawai/simpan).
 *  - Super Admin tetap boleh masuk untuk pemeriksaan.
 *
 * SUMBER DATA: baris BKU datang dari halaman (hasil pemetaan PDF yang sama dengan tab BKU).
 * Rute ini TIDAK PERNAH membaca/menulis tabel `bku` di Supabase — yang ditulis hanyalah
 * berkas SPPD sendiri (`lib/sppd-store.js`) dan berkas daftar pegawai (`lib/pegawai-store.js`).
 *
 * Daftar kode kegiatan & rekening dibaca lewat `lib/kwitansi.js` supaya TIDAK ada dua daftar
 * acuan yang bisa saling menyimpang (`daftarKegiatan` · `daftarRekening` · `uraianKegiatan`).
 */

const sppd = require('./sppd.js');
const store = require('./sppd-store.js');
const pegawaiStore = require('./pegawai-store.js');
const kwitansi = require('./kwitansi.js');

function tolak(res, status, pesan, kode) {
  return res.status(status).json({ error: pesan, code: kode });
}

function pasang(app, deps = {}) {
  const { getCurrentUser, isSchoolRole, proOrders } = deps;

  /**
   * Penjaga: akun sekolah. TIDAK menuntut PRO lagi di sini.
   *
   * ARAHAN PEMILIK 2026-12-03: "gua hanya minta yang dikunci itu tombol tambah
   * baris untuk pro". Karena itu seluruh rute SPPD terbuka untuk akun FREE —
   * termasuk membaca daftar pegawai, yang membuat Kepala Sekolah & Bendahara dari
   * profil sekolah tetap muncul. Satu-satunya penjaga PRO ada di
   * `/api/sppd/pegawai/simpan` dan hanya menolak penambahan pegawai BARU.
   *
   * Status PRO tetap ditempel ke `req.sppdPro` supaya rute yang butuh tahu tidak
   * memanggil ulang `statusUntukSesi`.
   */
  async function requireSekolah(req, res, next) {
    try {
      const user = getCurrentUser(req);
      if (!user) return tolak(res, 401, 'Sesi login tidak ditemukan.', 'AUTH_REQUIRED');

      if (user.role === 'SUPER_ADMIN') {
        req.sppdNpsn = String(req.query.npsn || (req.body && req.body.npsn) || '').trim();
        req.sppdUser = user;
        return next();
      }
      if (!isSchoolRole(user)) {
        return tolak(res, 403, 'Fitur PERSEDIAAN hanya tersedia untuk akun sekolah.', 'ROLE_FORBIDDEN');
      }

      const npsn = String(user.npsn || '').trim();
      if (!npsn) return tolak(res, 403, 'Akun sekolah ini belum punya NPSN.', 'SCHOOL_SCOPE_REQUIRED');

      let pro = null;
      try { pro = await proOrders.statusUntukSesi(user); } catch (_) { pro = null; }

      req.sppdNpsn = npsn;
      req.sppdUser = user;
      req.sppdPro = pro;
      next();
    } catch (e) {
      console.error('[sppd:guard]', e);
      tolak(res, 500, 'Gagal memeriksa akses SPPD.', 'SPPD_GUARD_FAILED');
    }
  }

  function npsnDari(req, res) {
    const npsn = String(req.sppdNpsn || (req.body && req.body.npsn) || '').trim();
    if (!npsn) {
      tolak(res, 400, 'NPSN wajib diisi.', 'SPPD_NPSN_REQUIRED');
      return null;
    }
    return npsn;
  }

  function kirimError(res, e, cadangan) {
    console.error('[sppd]', e);
    res.status(e.status || 500).json({ error: e.message || cadangan, code: e.code || 'SPPD_FAILED' });
  }

  /** Identitas sekolah untuk kepala surat + akhiran nomor. Dikirim dari halaman (profil sekolah). */
  function identitasDari(body = {}) {
    const i = (body.identitas && typeof body.identitas === 'object') ? body.identitas : {};
    const akhiran = String(i.akhiran || '').trim()
      || sppd.akhiranDariSekolah({ namaSekolah: i.nama, kecamatan: i.kecamatan });
    return {
      nama: i.nama || '',
      npsn: i.npsn || '',
      alamat: i.alamat || '',
      kecamatan: i.kecamatan || '',
      kabupaten: i.kabupaten || '',
      namaKepala: i.namaKepala || '',
      nipKepala: i.nipKepala || '',
      instansi: i.instansi || '',
      upt: i.upt || '',
      awalan: i.awalan || '',
      akhiran
    };
  }

  /* ── Daftar surat tersimpan + nomor yang diusulkan berikutnya ───────────── */
  app.get('/api/sppd', requireSekolah, (req, res) => {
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
        kelompok: store.kelompok(npsn),
        terakhir: Number(isi.counter.terakhir) || 0,
        awalan: isi.awalan,
        akhiran: isi.akhiran
      });
    } catch (e) { kirimError(res, e, 'Gagal memuat daftar SPPD.'); }
  });

  app.get('/api/sppd/ambil', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const butir = store.ambil(npsn, req.query.id);
      if (!butir) return tolak(res, 404, 'SPPD tidak ditemukan.', 'SPPD_NOT_FOUND');
      res.json({ ok: true, surat: butir });
    } catch (e) { kirimError(res, e, 'Gagal memuat SPPD.'); }
  });

  /* ── Nomor surat yang AKAN dipakai (tampilan saja, tidak menulis apa pun) ── */
  app.post('/api/sppd/nomor', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const body = req.body || {};
      const info = identitasDari(body);
      const hasil = store.nomorUntuk(npsn, body.butir || {}, { akhiran: info.akhiran, nomorManual: body.nomorManual });
      res.json({ ok: true, ...hasil });
    } catch (e) { kirimError(res, e, 'Gagal menghitung nomor surat.'); }
  });

  /* ── Tombol SIMPAN — inilah yang menulis berkas SPPD (bukan Supabase) ────── */
  app.post('/api/sppd/simpan', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const body = req.body || {};
      if (!body.butir || typeof body.butir !== 'object') {
        return tolak(res, 400, 'Isian SPPD kosong.', 'SPPD_EMPTY');
      }
      const info = identitasDari(body);
      // `nomorManual` = nomor timpaan pemilik (keputusan 2026-09-25: usul otomatis, bisa ditimpa).
      // Kalau dikirim, ia yang menang; kalau tidak, nomor diturunkan dari urut + awalan + akhiran.
      const hasil = store.simpan(npsn, body.butir, {
        id: body.id,
        akhiran: info.akhiran,
        awalan: info.awalan,
        nomorManual: body.nomorManual,
        referensiKegiatan: kwitansi.daftarKegiatan()
      });
      res.json({ ok: true, baru: hasil.baru, nomorBaru: hasil.nomorBaru, surat: hasil.ringkasan });
    } catch (e) { kirimError(res, e, 'Gagal menyimpan SPPD.'); }
  });

  app.post('/api/sppd/hapus', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const terhapus = store.hapus(npsn, (req.body && req.body.id) || req.query.id);
      if (!terhapus) return tolak(res, 404, 'SPPD tidak ditemukan.', 'SPPD_NOT_FOUND');
      res.json({ ok: true, dihapus: true });
    } catch (e) { kirimError(res, e, 'Gagal menghapus SPPD.'); }
  });

  /* ── Pratinjau: satu record + tiga dokumen (SPPD · Surat Tugas · Laporan) ── */
  app.post('/api/sppd/pratinjau', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const body = req.body || {};
      const info = identitasDari(body);
      const referensi = kwitansi.daftarKegiatan();
      // Bisa memakai record tersimpan (id) atau isian yang belum disimpan (butir).
      /* Kalau pemanggil mengirim butir terbaru, preview harus memakai butir itu.
         Record tersimpan hanya dipakai bila preview memang diminta berdasarkan id
         tanpa isian baru; kalau tidak, tanggal/perubahan di layar bisa tertinggal. */
      let data = body.id && !body.butir ? store.dokumen(npsn, body.id, info) : null;
      if (data && !data.surat.maksud && body.butir && body.butir.maksud) {
        data = { ...data, surat: { ...data.surat, maksud: body.butir.maksud } };
      }
      if (!data) {
        const record = sppd.rapikanSurat(body.butir || {}, { referensiKegiatan: referensi });
        const nomorInfo = store.nomorUntuk(npsn, body.butir || {}, { akhiran: info.akhiran, nomorManual: body.nomorManual });
        data = {
          surat: { ...record, nomor: nomorInfo.nomor, urut: nomorInfo.urut },
          identitas: {
            nama: info.nama, npsn: info.npsn || npsn, alamat: info.alamat,
            kecamatan: info.kecamatan, kabupaten: info.kabupaten,
            namaKepala: info.namaKepala, nipKepala: info.nipKepala,
            instansi: info.instansi || 'Dinas Pendidikan dan Kebudayaan',
            upt: info.upt || 'Satuan Pendidikan Formal'
          },
          lama: sppd.lamaPerjalanan({ berangkat: record.berangkat, kembali: record.kembali }),
          lampiran: {
            tanggalPanjang: sppd.tanggalPanjang(record.tanggalBuat),
            berangkatPanjang: sppd.tanggalPanjang(record.berangkat),
            kembaliPanjang: sppd.tanggalPanjang(record.kembali)
          }
        };
      }
      res.json({ ok: true, dokumen: data });
    } catch (e) { kirimError(res, e, 'Gagal menyusun pratinjau SPPD.'); }
  });

  /* ── Pratinjau batch: seluruh baris lengkap, tiga dokumen per baris ─────── */
  app.post('/api/sppd/pratinjau-batch', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const body = req.body || {};
      const items = Array.isArray(body.items) ? body.items : [];
      if (!items.length) return tolak(res, 400, 'Belum ada baris SPPD lengkap untuk direview.', 'SPPD_BATCH_EMPTY');
      if (items.length > 2000) return tolak(res, 400, 'Jumlah baris SPPD terlalu banyak.', 'SPPD_BATCH_TOO_LARGE');
      const hasil = [];
      const referensi = kwitansi.daftarKegiatan();
      const nomorBatch = store.nomorUntukBatch(npsn, items);
      for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const info = identitasDari(item);
        /* Batch preview harus menghormati butir terbaru dari tabel. Sebelumnya id
           selalu mengambil record lama dari store, sehingga tanggal yang sudah diubah
           dan disimpan belum terlihat di hasil cetak sampai state dimuat ulang. */
        let data = item.id && !item.butir ? store.dokumen(npsn, item.id, info) : null;
        if (data && !data.surat.maksud && item.butir && item.butir.maksud) {
          data = { ...data, surat: { ...data.surat, maksud: item.butir.maksud } };
        }
        if (!data) {
          const record = sppd.rapikanSurat(item.butir || {}, { referensiKegiatan: referensi });
          const nomorInfo = nomorBatch[index] || store.nomorUntuk(npsn, item.butir || {}, { akhiran: info.akhiran, nomorManual: item.nomorManual });
          data = {
            surat: { ...record, nomor: nomorInfo.nomor, urut: nomorInfo.urut },
            identitas: {
              nama: info.nama, npsn: info.npsn || npsn, alamat: info.alamat,
              kecamatan: info.kecamatan, kabupaten: info.kabupaten,
              namaKepala: info.namaKepala, nipKepala: info.nipKepala,
              instansi: info.instansi || 'Dinas Pendidikan dan Kebudayaan',
              upt: info.upt || 'Satuan Pendidikan Formal'
            },
            lama: sppd.lamaPerjalanan({ berangkat: record.berangkat, kembali: record.kembali }),
            lampiran: {
              tanggalPanjang: sppd.tanggalPanjang(record.tanggalBuat),
              berangkatPanjang: sppd.tanggalPanjang(record.berangkat),
              kembaliPanjang: sppd.tanggalPanjang(record.kembali)
            }
          };
        }
        hasil.push(data);
      }
      res.json({ ok: true, jumlah: hasil.length, dokumen: hasil });
    } catch (e) { kirimError(res, e, 'Gagal menyusun batch pratinjau SPPD.'); }
  });

  /* ── Semua dokumen Daftar Penerima untuk Review/Cetak batch ─────────────── */
  app.get('/api/sppd/penerima-semua', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const dokumen = store.penerimaSemua(npsn);
      if (!dokumen.length) return tolak(res, 404, 'Belum ada data penerima SPPD yang tersimpan.', 'SPPD_PENERIMA_EMPTY');
      res.json({ ok: true, jumlah: dokumen.length, dokumen });
    } catch (e) { kirimError(res, e, 'Gagal menyusun semua daftar penerima.'); }
  });

  /* ── Dokumen "Daftar Penerima Uang Harian" untuk satu nomor surat ───────── */
  app.get('/api/sppd/penerima', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const nomor = String(req.query.nomor || '').trim();
      if (!nomor) return tolak(res, 400, 'Nomor surat wajib dipilih.', 'SPPD_NOMOR_REQUIRED');
      const hasil = store.penerimaUntuk(npsn, nomor);
      if (!hasil.baris.length) return tolak(res, 404, 'Tidak ada penerima untuk nomor surat itu.', 'SPPD_PENERIMA_NOT_FOUND');
      res.json({ ok: true, ...hasil });
    } catch (e) { kirimError(res, e, 'Gagal menyusun daftar penerima.'); }
  });

  /* ── Daftar acuan kode (untuk isian maksud + saran kode) ────────────────── */
  app.get('/api/sppd/referensi', requireSekolah, (req, res) => {
    try {
      res.json({
        ok: true,
        kegiatan: kwitansi.daftarKegiatan(),
        rekening: kwitansi.daftarRekening()
      });
    } catch (e) { kirimError(res, e, 'Gagal memuat daftar kode acuan.'); }
  });

  /* ── Daftar pegawai: Kepala & Bendahara diambil dari profil sekolah ─────── */
  app.post('/api/sppd/pegawai', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const profil = ((req.body || {}).profil) || {};
      const tersimpan = pegawaiStore.daftar(npsn);
      const pegawai = pegawaiStore.gabungDenganProfil(tersimpan, profil);
      res.json({
        ok: true,
        pegawai,
        jumlah: pegawai.length,
        jumlahTersimpan: tersimpan.length,
        kepalaAda: Boolean(String(profil.namaKepala || '').trim()),
        bendaharaAda: Boolean(String(profil.namaBendahara || '').trim())
      });
    } catch (e) { kirimError(res, e, 'Gagal memuat daftar pegawai.'); }
  });

  /**
   * Simpan seluruh daftar pegawai sekaligus — tombol SIMPAN pada modal.
   *
   * SATU-SATUNYA titik yang dijaga PRO di SPPD (arahan pemilik 2026-12-03):
   * menambah pegawai BARU khusus PRO; menyunting pegawai yang sudah ada — termasuk
   * Kepala Sekolah & Bendahara yang datang dari profil sekolah — tetap boleh.
   * Karena itu penolakan hanya keluar kalau ada baris yang tidak dikenal, dan
   * pesannya menyebut baris mana saja supaya sekolah tidak bingung.
   */
  app.post('/api/sppd/pegawai/simpan', requireSekolah, (req, res) => {
    const npsn = npsnDari(req, res);
    if (!npsn) return;
    try {
      const badan = req.body || {};
      const masukan = badan.pegawai || [];
      const pro = req.sppdPro;
      const superAdmin = req.sppdUser && req.sppdUser.role === 'SUPER_ADMIN';
      if (!superAdmin && !(pro && pro.aktif)) {
        const baru = pegawaiStore.barisBaru(npsn, masukan, badan.profil || {});
        if (baru.length) {
          return tolak(res, 402,
            `Menambah pegawai baru khusus paket PRO (${baru.slice(0, 5).join(', ')}`
            + `${baru.length > 5 ? `, +${baru.length - 5} lainnya` : ''}). `
            + 'Menyunting pegawai yang sudah ada tetap bisa tanpa PRO.',
            'PRO_REQUIRED');
        }
      }
      const hasil = pegawaiStore.gantiSemua(npsn, masukan);
      res.json({ ok: true, jumlah: hasil.jumlah, dilewati: hasil.dilewati, pegawai: hasil.pegawai });
    } catch (e) { kirimError(res, e, 'Gagal menyimpan daftar pegawai.'); }
  });
}

module.exports = { pasang };
