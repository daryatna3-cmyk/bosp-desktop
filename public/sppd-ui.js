'use strict';

/**
 * PENANDA VERSI TAMPILAN LEMBAR.
 *
 * Kenapa perlu: index.html (zona beku) memuat '/sppd-ui.js?v=1' dengan nomor versi
 * tetap, dan server.js:437-443 hanya memasang 'no-cache' untuk app.js dan index.html
 * — sppd-ui.js memakai bawaan express.static ('public, max-age=0'), sehingga berkas
 * lama bisa bertahan di tab yang sudah lama terbuka. Menyalakan ulang server atau
 * laptop TIDAK memuat ulang tab yang sudah terbuka, jadi hasil cetak bisa tetap
 * memakai kode lama tanpa disadari.
 *
 * Angka ini dinaikkan setiap kali geometri lembar berubah. Nilainya muncul di
 * keterangan tiap halaman pada tampilan Review dan di window.BospSppd.versi,
 * jadi bisa dipastikan sendiri apakah tab sudah memakai kode terbaru.
 */
const VERSI_LEMBAR = 'sp-62';

/**
 * public/sppd-ui.js — SUB-TAB "SPPD" DI DALAM TAB PERSEDIAAN
 *
 * Dimuat oleh `app.js` (lihat "JEMBATAN TAB PERSEDIAAN"). `index.html` dan `style.css`
 * adalah ZONA BEKU, jadi sub-tab, papan, dan seluruh gayanya dibuat dari berkas ini.
 *
 * YANG DITAMPILKAN — arahan pemilik 2026-09-25:
 *   "menampilkan 1 sheet saja diaplikasi yaitu sheet DATA SPPD… untuk dokumen lu taro di tombol riview."
 *   ⇒ Halaman ini **HANYA** menampilkan lembar **DATA SPPD**. Ketiga dokumen (SPPD · Surat Tugas ·
 *     Laporan) dan dokumen Daftar Penerima berada di balik **tombol Review** berbentuk modal,
 *     sama seperti modal kwitansi.
 *
 * PUNGSI INTI LEMBAR INI — juga arahan pemilik:
 *   "sheet itu hanya menampilkan semua data yang ada mengandung kalimat
 *    'Uang Harian Perjalanan Dinas' yang ada di tab BKU. dan semuanya langsung menampilkan
 *    semua data itu. bukan kaya yang lu buat tambah baris satu persatu."
 *   ⇒ Baris **muncul sendiri** dari baris BKU yang uraiannya memuat **"Uang Harian Perjalanan Dinas"**,
 *     semuanya sekaligus. Di berkas Excel pun begitu: baris `Data sppd` adalah rumus yang menarik
 *     dari `BKU SPPD` (`='BKU SPPD'!A9`, `!B9`, `!D9`, `!G9`).
 *   ⇒ Yang tinggal diisi manusia: **Nomor Surat · Pegawai · Tempat tujuan · Waktu** (juga begitu di Excel).
 *     Nomor surat diusulkan otomatis tetapi **tetap bisa ditimpa**.
 *
 * KOLOM — meniru lembar `Data sppd` berkas acuan: hanya **7 kolom** yang tampil (A · B · C · D · G · H · K);
 * 10 kolom lain **disembunyikan** di berkas aslinya karena otomatis (VLOOKUP ke tabel pegawai,
 * tarikan dari BKU, atau hasil hitungan). Di sini kolom otomatis itu terkunci dan hanya tampil
 * kalau tombol "Lihat kolom otomatis" dinyalakan.
 *
 * SEMUA HITUNGAN UANG ADA DI SERVER (`lib/sppd.js`) lewat `/api/sppd/pratinjau` dan `/api/sppd/penerima`.
 */

(function () {
  const APP = window.BospApp;
  if (!APP) return;
  if (window.BospSppd && window.BospSppd.__terpasang) return;

  const S = {
    user: null, pro: null, npsn: '', identitas: null,
    referensi: { kegiatan: [], rekening: [] },
    pegawai: [], daftar: [], tersimpan: [], kelompok: [],
    terakhir: 0, awalan: '', akhiran: '',
    baris: [], aktif: 0, tab: 'kwitansi', halaman: 1,
    logoAda: false, logoUrl: '', siap: false, cetakAktif: null
  };

  /* ── alat kecil ──────────────────────────────────────────────────────────── */
  const $ = sel => document.querySelector(sel);

  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Sama dengan kwitansi-ui.js: data BKU/BHP masih berformat Indonesia (titik =
   * ribuan, koma = desimal), jadi "800.000" harus dibaca 800000 — bukan 800.
   * Rumus lama membiarkan titik sehingga tarif SPPD terbaca ratusan rupiah
   * (laporan pemilik 2026-12-03). */
  function angka(n) {
    if (typeof n === 'number') return Number.isFinite(n) ? n : 0;
    let teks = String(n == null ? '' : n).trim();
    if (!teks) return 0;
    const negatif = teks.charAt(0) === '-';
    teks = teks.replace(/[^\d.,]/g, '');
    if (!teks) return 0;
    if (teks.indexOf(',') >= 0) {
      teks = teks.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(teks)) {
      teks = teks.replace(/\./g, '');
    }
    const v = Number(teks);
    if (!Number.isFinite(v)) return 0;
    return negatif ? -v : v;
  }

  function rupiah(n) {
    const nilai = typeof n === 'string' ? angka(n) : Number(n) || 0;
    return String(Math.round(Math.abs(nilai))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  async function api(url, opsi) {
    const r = await fetch(url, opsi);
    let j = {};
    try { j = await r.json(); } catch (_) { j = {}; }
    if (!r.ok) {
      const e = new Error(j.error || ('Permintaan gagal (' + r.status + ').'));
      e.code = j.code; e.status = r.status;
      throw e;
    }
    return j;
  }

  function pesanGalat(e) {
    const kode = e && e.code;
    if (kode === 'PRO_REQUIRED') return 'Menambah pegawai baru khusus paket PRO. Mengubah pegawai yang sudah ada tetap bisa.';
    if (kode === 'ROLE_FORBIDDEN') return 'Fitur ini hanya untuk akun sekolah.';
    if (kode === 'SCHOOL_SCOPE_REQUIRED') return 'Akun sekolah ini belum punya NPSN.';
    if (kode === 'AUTH_REQUIRED') return 'Sesi login sudah berakhir. Muat ulang halaman.';
    return (e && e.message) || 'Terjadi kesalahan.';
  }

  const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  function iso(nilai) {
    const t = String(nilai == null ? '' : nilai).trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(t);
    if (m) return `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
    return '';
  }

  function namaHari(isoStr) {
    const t = iso(isoStr);
    if (!t) return '';
    return NAMA_HARI[new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10))).getUTCDay()];
  }

  function hitungHari(berangkat, kembali) {
    const b = iso(berangkat); const k = iso(kembali);
    if (!b || !k) return 0;
    const d = Math.round((Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10))
      - Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10))) / 86400000) + 1;
    return d > 0 ? d : 0;
  }

  const up = (s) => String(s == null ? '' : s).trim().toUpperCase();
  const teks = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  function namaSekolahIsi(s) {
    const akronim = new Set(['sd', 'smp', 'sma', 'smk', 'mi', 'mts', 'ma', 'tk', 'uptd']);
    return teks(s).toLowerCase().split(' ').filter(Boolean).map((kata) =>
      akronim.has(kata) ? kata.toUpperCase() : kata.charAt(0).toUpperCase() + kata.slice(1)).join(' ');
  }

  /* ── gaya ────────────────────────────────────────────────────────────────── */
  function pasangGaya() {
    if (document.getElementById('bosp-sppd-gaya')) return;
    const st = document.createElement('style');
    st.id = 'bosp-sppd-gaya';
    st.textContent = `
/* Saat sub-tab SPPD aktif: sembunyikan isi KWITANSI. Saat KWITANSI aktif: sembunyikan isi SPPD. */
#panel-persediaan.sp-sppd > .page-head,
#panel-persediaan.sp-sppd > #kp-kunci,
#panel-persediaan.sp-sppd > #kp-isi { display: none !important; }
#panel-persediaan:not(.sp-sppd) > #sppd-isi { display: none !important; }

.sp-tabs { display: flex; gap: 6px; margin: 0 0 12px; border-bottom: 1px solid var(--line); }
.sp-tab { appearance: none; border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 13px;
  font-weight: 700; letter-spacing: .04em; padding: 7px 14px; border-bottom: 2px solid transparent; cursor: pointer; }
.sp-tab:hover { color: var(--ink); }
.sp-tab.aktif { color: var(--ink); border-bottom-color: var(--blue-from); }

.sp-aksi { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
 .sp-card { background: #fff; border: 1px solid #dbe4f0; border-radius: 14px; box-shadow: var(--shadow-card); margin-bottom: 18px; overflow: hidden; position: relative; }
 .sp-card::before { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: 14px; box-shadow: inset 0 1px 0 rgba(255,255,255,.9); }
 .sp-card-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 13px 16px; border-bottom: 1px solid var(--line); background: linear-gradient(180deg, #fff, #fbfdff); }
 .sp-card-head h3 { margin: 0; font-size: 15px; font-weight: 700; letter-spacing: 0; color: #0f172a; }
.sp-card-head .sp-flex { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.sp-card-isi { padding: 11px 12px; }
 /* SPPD mengikuti palet gelap kartu/tabel BKU; hanya warna dan border. */
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-card { background: #172033; border-color: #2a4772; box-shadow: 0 10px 26px rgba(0,0,0,.28); }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-card-head { background: linear-gradient(180deg, #172640, #122039); border-bottom-color: #253653; }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-card-head h3 { color: #e5edf9; }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-card::before { box-shadow: inset 0 1px 0 rgba(143,177,230,.10); }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-sheet td { background: #101b30; border-color: #253653; color: #e5edf9; }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-sheet tbody tr:nth-child(even) td { background: #172640; }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-sheet tbody tr:hover td { background: #20365c; }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-sheet input,
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-sheet select { color: #e5edf9; }
 body[data-theme="dark"] #panel-persediaan.sp-sppd .sp-table-footer { background: #101b30; border-color: #253653; color: #c5d3e8; }
.sp-nomor-teks { font-size: 11.5px; color: var(--muted); }
.sp-kosong { padding: 14px; color: var(--muted); font-size: 12.5px; }
.sp-petunjuk { margin: 0 0 10px; font-size: 12px; color: var(--muted); }
.sp-petunjuk b { color: var(--ink); }
.sp-scroll { max-height: 60vh; overflow: auto; }

/* Lembar isian Data SPPD — kolomnya meniru lembar aslinya. */
 .sp-sheet-wrap { overflow: auto; max-height: calc(100vh - 270px); min-height: 300px; }
 .sp-sheet { border-collapse: collapse; table-layout: auto; width: max-content; min-width: 100%; font-size: 12.5px; }
 .sp-sheet th { position: sticky; top: 0; z-index: 3; background: linear-gradient(180deg, #4778f9, #033dde); color: #fff;
   font-weight: 700; font-size: 11.5px; letter-spacing: .3px; text-align: center; padding: 11px 8px;
   border: 1px solid #e2e8f0; white-space: nowrap; text-transform: uppercase; }
 .sp-sheet td { border: 1px solid #e2e8f0; padding: 0; height: 29px; vertical-align: middle; }
 .sp-sheet tbody tr:nth-child(even) td { background: var(--surface-3); }
  .sp-sheet tbody tr:hover td { background: var(--blue-hover); }
  .sp-sheet input, .sp-sheet select { width: 100%; box-sizing: border-box; border: 1px solid transparent;
    background: transparent; color: var(--ink); font: inherit; font-size: 12.5px; padding: 6px 8px; border-radius: 0; }
   .sp-sheet .sp-tanggal-cell { position: relative; min-width: 150px; }
  .sp-sheet .sp-tanggal-label { display: block; padding: 6px 38px 6px 8px; white-space: nowrap; cursor: pointer; position: relative; z-index: 1; }
  .sp-sheet .sp-tanggal-picker { position: absolute; top: 0; right: 0; z-index: 2; width: 34px; height: 100%; padding: 5px 7px; opacity: 1; cursor: pointer; color: transparent; background: transparent; }
  .sp-sheet .sp-tanggal-picker::-webkit-calendar-picker-indicator { opacity: .85; cursor: pointer; }
  body[data-theme="dark"] .sp-sheet .sp-tanggal-picker::-webkit-calendar-picker-indicator { filter: invert(1) brightness(1.35); opacity: .95; }
  .sp-sheet .sp-tanggal-cell:focus-within { outline: 2px solid var(--blue-from); outline-offset: -2px; }
 .sp-sheet input:focus, .sp-sheet select:focus { outline: none; border-color: var(--blue-from); background: var(--surface-1); }
 /* Field DATA SPPD menyatu dengan sel; hanya date picker yang tetap menjadi kontrol native. */
 #panel-persediaan.sp-sppd .sp-sheet input:not(.sp-tanggal-picker),
 #panel-persediaan.sp-sppd .sp-sheet select { border: 0 !important; outline: 0 !important; background: transparent !important; box-shadow: none !important; border-radius: 0 !important; }
 #panel-persediaan.sp-sppd .sp-sheet input:not(.sp-tanggal-picker):focus,
 #panel-persediaan.sp-sppd .sp-sheet select:focus { outline: none !important; border: 0 !important; background: transparent !important; box-shadow: none !important; }
 .sp-sheet .sp-c { text-align: center; font-variant-numeric: tabular-nums; padding: 6px 8px; color: var(--muted); }
 .sp-sheet .sp-baca { padding: 6px 8px; font-variant-numeric: tabular-nums; color: var(--muted); }
 .sp-sheet td.w-no { width: 38px; text-align: center; }
 .sp-sheet td.w-aksi { width: 42px; }
 .sp-baris-hapus { appearance: none; border: 0; background: transparent; color: var(--red); font: inherit;
  font-size: 15px; line-height: 1; cursor: pointer; padding: 4px 8px; }

/* Tabel biasa (daftar pegawai di dalam modal) */
.sp-tabel { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.sp-tabel th, .sp-tabel td { padding: 5px 8px; text-align: left; border-bottom: 1px solid var(--line); white-space: nowrap; }
.sp-tabel th { position: sticky; top: 0; background: var(--surface-3); color: var(--muted); font-weight: 700; font-size: 11.5px; z-index: 1; }
.sp-tabel input { width: 100%; box-sizing: border-box; padding: 4px 6px; border-radius: 6px;
  border: 1px solid var(--line); background: var(--surface-1); color: var(--ink); font: inherit; font-size: 12px; }
.sp-tabel input[readonly] { color: var(--muted); background: var(--surface-3); }

/* MODAL — pratinjau dokumen & daftar pegawai */
 .sp-modal { position: fixed; inset: 0; z-index: 9000; background: radial-gradient(ellipse at 50% 0%,rgba(44,155,255,.22),transparent 55%),rgba(5,17,49,.72); backdrop-filter: blur(5px) saturate(1.15); display: flex;
   align-items: flex-start; justify-content: center; padding: 22px; overflow: auto; }
 .sp-modal[hidden] { display: none; }
  .sp-modal-kotak { position: relative; background: radial-gradient(ellipse at 100% 0%,rgba(107,234,255,.17),transparent 42%),linear-gradient(150deg,#fff 0%,#f2f9ff 65%,#e3f0ff 100%); border: 1px solid rgba(105,222,255,.92); border-radius: 20px;
    box-shadow: 0 0 0 2px rgba(25,120,255,.18),0 0 24px rgba(53,177,255,.3),0 28px 66px rgba(4,22,69,.48),inset 0 2px 0 #fff; width: min(1040px, 100%); }
  body[data-theme="dark"] .sp-modal-kotak { background: radial-gradient(ellipse at 100% 0%,rgba(33,154,255,.18),transparent 44%),linear-gradient(150deg,#152a4b 0%,#101e3a 68%,#111b36 100%); border-color: rgba(89,205,255,.65); box-shadow: 0 0 0 2px rgba(41,125,255,.16),0 0 22px rgba(54,156,255,.25),0 24px 58px rgba(0,0,0,.54),inset 0 2px 0 rgba(163,220,255,.12); }
 .sp-modal-head { position: relative; display: flex; align-items: center; gap: 10px; padding: 13px 16px; border: 0; border-bottom: 1px solid rgba(135,224,255,.55); border-radius: 19px 19px 0 0; background: radial-gradient(ellipse at 8% 0%,rgba(80,223,255,.65),transparent 46%),linear-gradient(118deg,#0752ba 0%,#075fe1 48%,#252db9 100%); box-shadow: inset 0 2px 0 rgba(255,255,255,.48),inset 0 -4px 0 rgba(0,25,106,.24),0 6px 15px rgba(0,60,170,.22); }
 .sp-modal-head h3 { margin: 0; font-size: 14px; font-weight: 800; color: #fff; text-shadow: 0 2px 0 rgba(0,24,91,.48),0 0 12px rgba(100,226,255,.35); }
 body[data-theme="dark"] .sp-modal-head { border-bottom-color: rgba(79,196,255,.44); background: radial-gradient(ellipse at 8% 0%,rgba(47,202,255,.45),transparent 47%),linear-gradient(112deg,#073873,#0755b3 55%,#25277f); }
 .sp-modal-head .kp-btn { border-color: rgba(174,238,255,.88); border-radius: 12px; background: linear-gradient(180deg,#6ce4ff 0%,#1688f5 35%,#0753c9 72%,#073a9d 100%); color: #fff; box-shadow: 0 2px 0 rgba(255,255,255,.66) inset,0 -4px 0 rgba(0,27,112,.32) inset,0 0 0 1px rgba(22,107,222,.18),0 10px 20px -9px rgba(0,64,168,.66); text-shadow: 0 1px 2px rgba(0,26,92,.38); }
 .sp-modal-head .kp-btn:hover { filter: brightness(1.08); box-shadow: 0 0 14px rgba(77,211,255,.42),0 12px 22px -9px rgba(0,64,168,.72); }
 .sp-modal-body { background: linear-gradient(180deg,rgba(224,243,255,.64),rgba(247,251,255,.8)); }
 body[data-theme="dark"] .sp-modal-body { background: linear-gradient(180deg,#132747,#101d36); color: #e7f1ff; }

.sp-modal-head .sp-flex { margin-left: auto; display: flex; gap: 8px; }
/* Tombol terkunci (khusus PRO): tetap bisa diklik supaya halaman paket terbuka. */
.sp-terkunci { position: relative; opacity: .92; filter: grayscale(.55); }
.sp-lencana-pro { display: inline-block; margin-left: 7px; padding: 3px 7px; border-radius: 999px;
  background: linear-gradient(180deg,#ffe08a,#d99a1b 55%,#9a6206); color: #3d2400;
  font-size: 9.5px; font-weight: 800; letter-spacing: .08em; vertical-align: 1px; }
.sp-modal-body { padding: 14px; max-height: calc(100vh - 170px); overflow: auto; }
.sp-catatan { margin: 0 0 10px; font-size: 11.5px; color: var(--muted); }

/* ── DOKUMEN CETAK — meniru berkas acuan: F4 potret, huruf Times, garis hitam.
   Margin 20mm kiri/kanan diambil dari berkas acuan Excel: isinya ±170mm, bukan
   188mm. Lebar di layar sengaja sama dengan lebar cetak, jadi yang terlihat di
   Review itulah yang keluar di kertas. ────────────────────────────────────── */
/* Jarak atas-bawah kertas TIDAK diatur di sini (0) melainkan lewat kelas per halaman
   .sp-hal-* di bawah — kalau diatur dua kali (margin @page + padding), hasil cetak
   6mm lebih turun daripada tampilan di layar. */
/* ── KOTAK KERTAS F4 ─────────────────────────────────────────────────────────
   Dipakai BERSAMA oleh tampilan Review dan wadah cetak. Di Review tingginya
   dipaksa 330mm (min-height) supaya tepi bawah kertas terlihat; di cetak kotak
   inilah yang menentukan batas halaman. Dengan begitu tampilan Review dan hasil
   cetak memakai geometri yang sama — tidak lagi "beda terus" saat dicetak. ── */
.sp-kertas { width: 210mm; max-width: 100%; margin: 0 auto 14px; background: #fff;
  border-radius: 4px; box-shadow: 0 10px 30px rgba(0, 0, 0, .35); }
.sp-kertas > .sp-lembar { margin: 0 !important; border-radius: 0 !important;
  box-shadow: none !important; width: 100% !important; }
/* Di Review: tampilkan setinggi kertas F4, jadi kalau isi melebihi 330mm
   kotaknya ikut memanjang dan keterangannya memerah. */
/* Lebar WAJIB tepat 210mm, tidak boleh ikut menyempit mengikuti lebar jendela —
   kalau menyempit, teks membungkus lebih banyak dan tinggi halaman di Review jadi
   berbeda dari hasil cetak. Jendela yang sempit cukup di-scroll mendatar. */
#sp-modal-isi { overflow-x: auto; }
#sp-modal-isi .sp-kertas { min-height: 330mm; width: 210mm !important; max-width: none !important; }
#sp-modal-isi .sp-kertas > .sp-lembar { width: 210mm !important; max-width: none !important; }
.sp-kertas-label { margin: -6px 0 14px; text-align: right; font-size: 10.5px;
  color: var(--muted); font-variant-numeric: tabular-nums; }
.sp-kertas-label.lewat { color: var(--red); font-weight: 700; }

.sp-lembar { width: 210mm; max-width: 100%; background: #fff; color: #111; padding: 0 15mm;
  border-radius: 4px; margin: 0 auto 14px; box-shadow: 0 10px 30px rgba(0, 0, 0, .35);
  font-family: "Times New Roman", Times, serif; font-size: 11pt; line-height: 1.32; }
.sp-lembar * { box-sizing: border-box; }
.sp-lembar p { margin: 0 0 7pt; }
.sp-lembar b { font-weight: 700; }

/* PENTING — pendaran baris. style.css mewarnai SEMUA baris genap tbody
   dan di tema gelap menimpanya lagi dengan !important berkekuatan (0,2,4).
   Akibatnya dokumen cetak bergaris-garis pucat. Selektor ber-ID di bawah menang
   tanpa perlu menyentuh style.css (zona beku). */
#sp-modal .sp-lembar tr, #sp-modal .sp-lembar td, #sp-modal .sp-lembar th,
#bosp-sppd-cetak .sp-lembar tr, #bosp-sppd-cetak .sp-lembar td, #bosp-sppd-cetak .sp-lembar th {
  background: transparent !important;
}

/* Kepala surat. UKURAN LOGO DAN HURUF DIAMBIL DARI CETAKAN ACUAN, bukan dikira-kira:
     - logo kabupaten tercetak 73,6 x 78,7 pt (26 x 27,8 mm), tepi kiri di x=14,9mm
       (operator "73.6 0 0 78.72 42.2 826.6 cm" pada CETAK SPPD di excel.pdf);
     - huruf kop 14pt / 14pt / 14pt / 22pt (nama sekolah) / 11pt (alamat) dengan
       jarak baris 18pt - 18pt - 25pt - 15,6pt.
   Logo dipasang absolute supaya TIDAK menyempitkan teks kop — kalau ikut aliran
   flex, baris alamat terpotong jadi dua baris. Keduanya rata BAWAH dengan teks,
   sama seperti acuan. */
.sp-kop { position: relative; }
.sp-kop .sp-logo-kiri, .sp-kop .sp-logo-kanan {
  position: absolute; top: 0; bottom: auto; width: 73.6pt; height: 78.7pt; object-fit: contain; }
.sp-kop .sp-logo-kiri { left: 0; }
.sp-kop .sp-logo-kanan { right: 0; }
/* lekuk 5mm: teks kop rata tengah pada 20mm-190mm, sama dengan acuan (19,7-191,9mm) */
.sp-kop-teks { margin: 0 5mm; text-align: center; }
.sp-kop-teks .k1 { font-size: 14pt; font-weight: 700; line-height: 18pt; }
.sp-kop-teks .k2 { font-size: 14pt; font-weight: 700; line-height: 18pt; }
.sp-kop-teks .k3 { font-size: 22pt; font-weight: 700; line-height: 25pt; }
/* Alamat 11pt — sama dengan acuan. Terukur pada data sekolah ini: lebar teks alamat
   115,92mm @10pt, jadi @11pt +-127,5mm; bidang teks kop 160mm (170mm - 2x5mm) sehingga
   tepi kirinya jatuh di +-36,3mm, sedangkan logo kabupaten berakhir di 41mm -> tumpang
   +-4,7mm. Acuan sendiri menumpang +-3,9mm (logo 14,9-40,8mm, alamat 36,9mm). */
.sp-kop-teks .k4 { font-size: 11pt; line-height: 15.6pt; }

/* Seluruh isi dokumen selain kop diberi lekuk 5mm supaya jatuh pada 20mm-190mm.
   CATATAN: namanya sp-badan, BUKAN sp-isi — id #sp-isi sudah dipakai panel SPPD. */
.sp-badan { padding: 0 5mm; }
.sp-kop-garis { border-top: 2.4pt solid #111; border-bottom: .8pt solid #111; height: 1.8pt; margin: 3pt 0 10pt; }

/* judul dokumen */
.sp-lembar .sp-judul { text-align: center; margin: 12pt 0 3pt; }
.sp-lembar .sp-judul .j1 { font-size: 12pt; font-weight: 700; text-decoration: underline; }
/* "SURAT TUGAS" di acuan 18pt (SPPD 12pt) */
.sp-lembar .sp-judul .j1-besar { font-size: 18pt; }
/* Laporan: judulnya 11pt TEBAL berjarak huruf TANPA garis bawah — dari operator Tf
   halaman 3 acuan. Sebelumnya ikut gaya SPPD (12pt + garis bawah), itu keliru. */
.sp-lembar .sp-judul .j1-lap { font-size: 11pt; font-weight: 700; text-decoration: none; }
.sp-lembar .sp-judul .j2 { font-size: 11pt; }
.sp-renggang { letter-spacing: .3em; }

/* tabel label tanpa kotak (Nomor · Dikeluarkan di · Nama/NIP · butir Laporan).
   table-layout:fixed WAJIB supaya lebar kolom benar-benar dipatuhi — dengan
   layout otomatis, kolom label melebar sendiri dan titik dua bergeser jauh
   ke kanan dibanding acuan. */
.sp-tbl { width: 100%; border-collapse: collapse; table-layout: fixed; }
.sp-tbl td { vertical-align: top; padding: 0; }
.sp-tbl td.k { padding-right: 4pt; }
.sp-tbl td.t { width: 10pt; }

/* SPPD — baris 1.–9. */
.sp-kepala-sppd { margin-top: 5pt; }
/* titik dua "Nomor"/"Lembar ke" di 67pt dari tepi isi — diukur dari acuan */
.sp-kepala-sppd td.k { width: 67pt; }
/* Ukuran KOLOM diambil dari acuan (operator re pada CETAK SPPD di excel.pdf):
       kolom nomor : 6,70 mm   (pemisah acuan di 25,90 dari tepi 19,20)
       kolom label : 85,54 mm  (kolom nilai acuan mulai di 111,44)
       kolom nilai : sisa, dibiarkan otomatis
   Ditulis dalam mm, bukan %, karena pembagian persen pada table-layout:fixed
   tidak menghasilkan angka yang sama (dengan 49,23% kolom nilai meleset).
   Lebar TABEL sendiri tetap 100% kotak isi — lihat catatan di atas. */
 .sp-borang { border-collapse: collapse; table-layout: fixed; margin-top: 7pt; width: 173.07mm; margin-left: -0.88mm; }
/* Review memakai geometri cetak yang sama, termasuk offset kiri tabel. */
#sp-modal-isi .sp-lembar.sp-hal-sppd .sp-borang,
#sp-modal-isi .sp-lembar.sp-hal-sppd .sp-perjalanan {
  width: 173.07mm; margin-left: -0.88mm;
}
/* Lebar tabel DIKEMBALIKAN ke lebar kotak isi (100%, terukur 169,89 mm).
   Percobaan memaksakan lebar acuan 173,07 mm saya BATALKAN: dengan lebar mati
   dalam mm, tabel berhenti mengikuti kotak isi dan hasil cetak pemilik jadi
   bergeser ke samping. Acuan memang 3 mm lebih lebar (173,07), tetapi tepi tabel
   yang sekarang sudah dikenal dan tidak menggeser apa pun. */
/* padding 2pt = tinggi baris ±6,4mm, berpatokan pada jarak antar baris berkas acuan
   (1.→2. = 5,9mm). Dengan 2,5pt dokumen SPPD jadi 19mm lebih tinggi dari kertas. */
/* padding 1,5pt = jarak antar baris +-17,6pt seperti acuan (acuan berkisar
   15,0-23,4pt, rata-rata 17,6pt) */
.sp-borang td { border: 1px solid #111; padding: 1.5pt 3.4pt; vertical-align: top; }
.sp-borang td.no { width: 6.7mm; padding-left: 4pt; padding-right: 2pt; }
/* Kolom LABEL dari acuan: garis pemisah label/nilai di 103,54 mm, tepi kiri tabel
   19,20 mm, kolom nomor 6,70 mm -> 103,54 - 25,90 = 77,64 mm. Sebelumnya di sini
   tertulis 85,54 mm (kelebihan 7,90 mm): kolom kanan tergencet dan tabel pertama
   halaman 1 tampak kacau — itu yang diperbaiki pada sp-13. */
.sp-borang td.lbl { width: 77.64mm; }
/* Jarak judul -> tabel acuan hanya sekitar 0,56 mm setelah garis bawah SPPD. */
.sp-hal-sppd .sp-judul .j2 { text-decoration: underline; }
.sp-hal-sppd .sp-borang { margin-top: 1pt; }
/* Sel NILAI di acuan mulai di 111,44 mm sedangkan garis pemisahnya di 103,54 mm:
   isinya menjorok 7,90 mm dari garis. Lekuk itu dipasang di sini supaya GARIS dan
   TITIK AWAL teks sama-sama cocok acuan. Tepi tabel kita 0,9 mm di kanan acuan
   (20,11 vs 19,20 mm), jadi teks nilai jatuh di +-112,4 mm. */
.sp-borang td.v { padding-left: 22.4pt; }
/* ── GARIS DALAM KELOMPOK SUB-BUTIR (3, 6, 7, 8): DIBUANG DARI KEDUA KOLOM ──
   Permintaan pemilik: "kolom di tabel sebelah kanan harus sama dengan kolom
   sebelah kiri". Di berkas acuan pita itu memang POLOS SELURUH LEBAR: pada
   CETAK SPPD di excel.pdf halaman 1 garis mendatar penuh hanya ada di 87,22 dan
   110,02 mm — tidak satu pun garis di dalam pita, baik kolom nomor, label,
   maupun NILAI (terukur dengan tmp/grid-pdf.js).
   Sejak sp-13 kolom LABEL dan kolom NILAI memakai satu <tr> per sub-butir, jadi
   batas dalam antar sub-butir dibuang dari KEDUA sisi pada KEDUA kolom: sel atas
   dibuang garis BAWAHNYA (sp-gb), sel bawah dibuang garis ATASNYA (sp-gt).
   Alasannya border-collapse:collapse mengambil garis yang lebih kuat di antara
   dua sel bersebelahan — membuang satu sisi saja menyisakan garis.
   Sisi LUAR kelompok tetap bergaris dari sel baris tetangga, jadi kotak besarnya
   utuh. Kekhususan selektor (0,2,1) + !important mengalahkan
   td,th{...!important} milik style.css (0,0,1) maupun .sp-lembar td{...!important}
   blok cetak (0,1,1). */
.sp-borang td.sp-gb { border-bottom: 0 !important; }
.sp-borang td.sp-gt { border-top: 0 !important; }
/* Nomor kelompok (3., 6., 7., 8.) TETAP satu sel gabungan tegak: angkanya hanya
   boleh muncul sekali, dan sel gabungan tidak punya sisi dalam untuk digambari —
   itu sebabnya aman walau style.css memasang garis pada setiap td/th. */
/* Sub-butir a./b./c.: flex memaksa baris lanjutan rata dengan teks di atasnya,
   meniru pembungkusan "PP No. 6 Tahun 1997" pada acuan. Dengan inline-block,
   "a." sempat tertinggal sendirian di baris pertama. */
.sp-borang .sp-a { display: flex; padding-left: 3.4pt; }
.sp-borang .sp-a .n { flex: none; width: 16.6pt; }
.sp-borang .sp-a .isi { flex: 1 1 auto; min-width: 0; }
.sp-coret { font-size: 10pt; margin: 1pt 0 0; }
/* Blok kanan (Dikeluarkan di · Surat Tugas). Acuan memulai kolomnya di x=364,73pt
   = 128,8mm mutlak. Blok ini anak .sp-badan yang lebarnya 160mm (170mm kotak isi
   dikurangi lekuk 2x5mm) dan tepi kanannya di 180mm, jadi lebarnya 180-128,8 = 51,2mm
   = 32% dari 160mm. Dengan 35,8% blok jatuh 6mm terlalu ke kiri (terukur 63,4%). */
/* margin 0: di acuan jarak "Coret yang tidak perlu" -> "Dikeluarkan di" hanya satu
   tinggi baris (5,1mm = 183,9mm -> 189,0mm pada Tm). Dengan margin 10pt jaraknya
   jadi 8,5mm (terukur 188,6 -> 197,1 pada cetakan) — 3,4mm terlalu besar. */
.sp-keluar { width: 41.23%; margin: -10pt -8mm 0 auto; }
 .sp-keluar .sp-tbl { width: max-content; table-layout: auto; }
 .sp-keluar td.k { width: auto; white-space: nowrap; }
 .sp-keluar .sp-tbl td:last-child { white-space: nowrap; }
/* nowrap: nama sekolah yang panjang tidak boleh patah dua baris — kalau lebih panjang
   dari blok, teksnya melebar ke kanan (masih ada +-30mm margin kertas), bukan terpotong. */
.sp-keluar .garis { display: block; width: 100%; max-width: none; border-top: 0; padding-top: 0; white-space: nowrap; }
.sp-keluar .sp-tbl tr:nth-child(2) td { border-bottom: 1pt solid #111; padding-bottom: 2pt; }
.sp-jarak { height: 18pt; }
/* Ruang tanda tangan mengikuti jarak BASELINE pada acuan: SPPD 57,6pt,
   Surat Tugas 86,4pt, Laporan ±74,5pt — sudah dikurangi tinggi baris nama. */
/* 43pt = persis jarak tanda tangan acuan (baseline 57,6pt dikurangi tinggi baris
   nama 14,6pt). Sempat diturunkan ke 32pt demi keamanan satu halaman, sekarang
   dikembalikan karena kertas terbukti F4 330mm dan lembar hanya +-302mm. */
/* 32pt, bukan 43pt (angka acuan 57,6pt). Dengan 43pt tinggi lembar SPPD menjadi
   316,34mm dan pada cetakan nyata catatan PERHATIAN terlempar jadi halaman ke-2
   (terbukti pada CETAK SPPD di aplikasi.pdf: halaman 2 hanya berisi PERHATIAN).
   Dengan 32pt lembar menjadi +-302mm dan sudah terbukti tercetak 3 halaman.
   Selisih jaraknya 3,9mm lebih rapat per tanda tangan — tidak terlihat. */
.sp-ruang-ttd { height: 32pt; }
.sp-ruang-ttd-st { height: 72pt; }
.sp-ruang-ttd-lap { height: 58pt; }
/* Baris "Kepala SPF …" pada Surat Tugas WAJIB satu baris. Nama sekolah huruf besar
   bisa lebih lebar dari blok 37%, dan sebelumnya barisnya pecah dua ("Kepala SPF
   SD NEGERI" / "SIDAMEKAR") — itu yang pemilik sebut kacau. */
.sp-ttd-kanan .sp-ttd-kepala { white-space: nowrap; width: max-content; }
.sp-nama-ttd { font-weight: 700; text-decoration: underline; }

/* tabel perjalanan Berangkat / Tiba di */
/* margin 0: di acuan jarak baris "NIP." -> "Berangkat" hanya satu tinggi baris
   (5,1mm = 224,6mm -> 229,7mm pada Tm). Dengan 14pt menjadi 11,1mm (terukur
   229,9 -> 241,0) — 6mm terlalu besar. */
.sp-perjalanan { width: 173.07mm; margin-left: -0.88mm; border-collapse: collapse; table-layout: fixed; margin-top: 0; }
/* Ruang tanda tangan dipertahankan 32pt agar catatan PERHATIAN tetap berada di
   halaman SPPD; percobaan memperbesarnya mendorong catatan ke halaman ke-2. */
.sp-hal-sppd .sp-perjalanan .sp-ruang-ttd { height: 32pt; }
/* Acuan tabel perjalanan: pemisah kolom isi berada di x=103,54mm, sama dengan
   tabel utama; teks kolom kanan menjorok 7,90mm dari garis pemisah. */
.sp-hal-sppd .sp-perjalanan td:nth-child(2) { width: 77.64mm; padding-left: 0.85mm; }
.sp-hal-sppd .sp-perjalanan td:nth-child(3) { padding-left: 22.4pt; }
/* Baris II tidak boleh memperpanjang lembar: gunakan ruang yang sama agar
   PERHATIAN tidak membuat dokumen SPPD pecah menjadi 4 halaman. */
.sp-hal-sppd .sp-perjalanan tr:nth-child(2) .sp-ruang-ttd { height: 32pt; }
.sp-perjalanan td { border: 1px solid #111; padding: 2.5pt 6pt; vertical-align: top; }
.sp-perjalanan td.rom { width: 16pt; }
/* Acuan: "PERHATIAN :" 8pt, sisanya 7pt, jarak baris 12pt, HANYA DUA baris, dan
   bloknya menjorok 20pt dari tepi isi. Sebelumnya 8,5pt sehingga jadi empat baris. */
.sp-perhatian { margin: 3pt 0 0 20pt; font-size: 7pt; line-height: 12pt; text-align: justify; }
.sp-perhatian .sp-perhatian-kepala { font-size: 8pt; }

/* Surat Tugas */
.sp-st-isi { margin-left: 0; }
/* calc(100% - 20pt) WAJIB: width 100% + margin-left membuat tabel lebih lebar
   dari kertas (terukur meluber 14px pada uji cetak). Indentasi 20pt diambil dari
   acuan: label "Nama" mulai ±7mm dari tepi isi, bukan 15mm. */
.sp-st-field { width: calc(100% - 20pt); margin-left: 20pt; table-layout: fixed; }
/* jarak baris 28,8pt = 10,2mm (acuan); titik dua 134,5pt; nilai 20pt setelahnya */
.sp-st-field td { padding: 7.15pt 0; }
.sp-st-field td.k { width: 134.5pt; }
.sp-st-field td.t { width: 20pt; }
/* Surat Tugas memakai 32% (kaki tanda tangan acuan juga di x=128,8mm, blok di dalam
   .sp-badan 160mm -> 180-128,8 = 51,2mm). Laporan 33,4% karena acuan menaruh kakinya
   di x=135,7mm mutlak, tepi isi 12,6mm, lebar isi 184,8mm, tanpa lekuk badan
   -> 197,4-135,7 = 61,7mm = 33,4% (terukur 66,6% — persis acuan). */
/* SURAT TUGAS: blok tanda tangan digeser KE KIRI (lebar 32% -> 45%) atas permintaan
   pemilik, supaya nama sekolah yang panjang tidak terpotong tepi kertas dan tidak
   jadi dua baris. Baris "Kepala SPF ..." sendiri sudah nowrap (lihat di atas),
   jadi dengan blok lebih lebar ia punya +-67mm ruang sebelum tepi kertas. */
.sp-ttd-kanan { width: 45%; margin: 24pt 0 0 auto; }

/* Laporan Perjalanan Dinas.
   Angka dari operator Tm HALAMAN 3 acuan (hlm. 935,4pt): isi mulai x=12,6mm (bloknya
   di kolom A, bukan kolom B seperti SPPD), titik dua "Kepada Yth." 28,3mm dari tepi isi,
   titik dua butir 49,4mm, jarak baris butir 14,5pt (dulu saya pakai 28,5pt — terlalu
   longgar), blok uraian berjarak 45,7mm, dan kaki tanda tangan 25,4mm. */
.sp-lembar.sp-hal-lap { padding-left: 12.6mm; padding-right: 12.6mm; }
.sp-hal-lap .sp-badan { padding: 0; }
.sp-hal-lap .sp-ttd-kanan { width: 33.4%; }
.sp-lap-kepala td.k { width: 80pt; }
/* jarak kepala→butir 10,2mm dan jarak antar butir 5,1mm (acuan, dari Tm) */
.sp-lap-butir { margin-top: 14.5pt; }
.sp-lap-butir td { padding: 1pt 0; }
.sp-lap-butir td.no { width: 20pt; }
.sp-lap-butir td.k { width: 120pt; }
.sp-uraian-butir { margin: 0 0 4pt; }
.sp-garis-isi { position: relative; border-bottom: .8pt solid #111; height: 21pt; margin-left: 20pt; }
.sp-garis-isi .nomor { position: absolute; left: -20pt; top: 1pt; }

/* Daftar Penerima Uang Harian */
/* Daftar Penerima di berkas acuan dicetak MENDATAR (pageSetup landscape) supaya
   11 kolomnya lega — di layar pun ditampilkan selebar kertasnya. */
.sp-lembar.sp-lanskap { width: 297mm; max-width: none; padding: 15mm 10mm; box-sizing: border-box; margin-left: auto; margin-right: auto; }
.sp-lembar.sp-lanskap .sp-judul { margin-top: 0; margin-bottom: 8pt; }
  .sp-lembar.sp-lanskap .sp-judul .j1 { font-size: 11pt; text-decoration: none; line-height: 1.1; letter-spacing: normal; }
  .sp-lembar.sp-lanskap .sp-judul .j2 { font-size: 10pt; line-height: 1.1; letter-spacing: normal; }
  .sp-lembar.sp-lanskap .sp-renggang { letter-spacing: normal; }
  .sp-lembar.sp-lanskap .sp-pen-kepala { margin-top: 10pt; }
  .sp-lembar.sp-lanskap .sp-ttd-dua { display: block; margin-top: 18pt; }
  .sp-lembar.sp-lanskap .sp-ttd-baris { display: grid; grid-template-columns: minmax(0, 1fr) 28%; column-gap: 18pt; min-height: 1.25em; line-height: 1.25; white-space: nowrap; }
  .sp-lembar.sp-lanskap .sp-ttd-baris.ruang { min-height: 72pt; }
  .sp-lembar.sp-lanskap .sp-penerima th.kolom-kotor { white-space: normal; line-height: 1.1; }
  .sp-lembar.sp-lanskap .sp-penerima th.kolom-penerimaan { padding-left: 4pt; padding-right: 4pt; font-size: 8.5pt; line-height: 1.05; }
  .sp-lembar.sp-lanskap .sp-penerima td.n { white-space: nowrap; }
  .sp-lembar.sp-lanskap .sp-penerima { table-layout: fixed; font-size: 9pt; }
  .sp-lembar.sp-lanskap .sp-penerima th { white-space: normal; overflow: visible; line-height: 1.05; padding: 2pt 2pt; }
  .sp-lembar.sp-lanskap .sp-penerima th.kolom-kotor { white-space: nowrap; font-size: 8.5pt; padding-left: 1pt; padding-right: 1pt; }
  .sp-lembar.sp-lanskap .sp-penerima td.n { white-space: nowrap; overflow: visible; text-align: center; padding-left: 4pt; padding-right: 4pt; }
 .sp-lembar.sp-lanskap .sp-penerima td { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: anywhere; }
 .sp-lembar.sp-lanskap .sp-penerima td.n { overflow-wrap: normal; }
  .sp-lembar.sp-lanskap .sp-penerima td:nth-child(2),
  .sp-lembar.sp-lanskap .sp-penerima td:nth-child(3),
  .sp-lembar.sp-lanskap .sp-penerima td:nth-child(4) { white-space: normal; overflow: visible; }


/* ── MARGIN ATAS TIAP HALAMAN — BERBEDA PER DOKUMEN, seperti hasil cetak acuan ──
   Angka diambil dari operator Tm pada CETAK SPPD di excel.pdf (halaman 935,4pt):
     SPPD         baris pertama kop  y=893,20 -> 42,20pt dari tepi atas = 14,9mm
     Surat Tugas  baris pertama kop  y=850,00 -> 85,40pt dari tepi atas = 30,1mm
     Laporan      judul              y=838,38 -> 97,00pt dari tepi atas = 34,2mm
   Tinggi baris dikurangi ascent Times (ascent 0,891em, descent 0,216em) memberi
   lekuk atas 10mm / 25,3mm / 25,8mm. Sebelumnya ketiganya 6mm sehingga posisi
   tiap halaman tidak sama dengan acuan. */
.sp-lembar.sp-hal-sppd { padding-top: 10mm; }
.sp-lembar.sp-hal-st { padding-top: 25.3mm; }
.sp-lembar.sp-hal-lap { padding-top: 25.8mm; }
.sp-penerima { width: 100%; border-collapse: collapse; font-size: 10pt; }
.sp-penerima th, .sp-penerima td { border: 1px solid #111; padding: 2.5pt 4pt; vertical-align: middle; }
.sp-penerima th { text-align: center; font-weight: 700; background: transparent; }
.sp-penerima td.c { text-align: center; }
.sp-penerima td.n { text-align: right; font-variant-numeric: tabular-nums; }
.sp-penerima tr.jumlah td { font-weight: 700; }
.sp-pen-kepala { margin-top: 12pt; }
.sp-pen-kepala td.k { width: 104pt; }
.sp-ttd-dua { margin-top: 24pt; }
.sp-ttd-baris { display: grid; }

/* paling akhir: tabel label memang tidak berkotak */
.sp-lembar .sp-tbl td { border: 0; }

body.sp-cetak { background: #fff !important; }
body.sp-cetak > *:not(#bosp-sppd-cetak) { display: none !important; }
body.sp-cetak #bosp-sppd-cetak { display: block !important; }
#bosp-sppd-cetak { display: none; }

/* CETAK — F4 potret seperti berkas acuan.
   WAJIB: aturan cetak global di style.css memberi SETIAP td/th garis abu-abu
   (#94a3b8) dan th berlatar biru tua. Tanpa penimpaan di bawah, hasil cetak
   SPPD memang kacau. */
@media print {
  /* WAJIB — akar masalah cetakan SPPD pecah jadi 4-5 halaman.
     style.css baris 2186-2208 mencatat sendiri: @media (min-width:601px) memasang
     height:100vh + overflow:hidden pada body/.main-col/.content, dan kueri itu IKUT
     MENYALA saat mencetak (lebar @page 210mm = 794px, jauh di atas 601px). Penulis
     sebelumnya membuktikannya ("isi dokumen dipotong setinggi satu halaman": 1 halaman
     vs 4 halaman) tetapi menetralkannya HANYA untuk body[data-module="lam"], supaya
     modul lain tidak tersentuh. Jalur cetak SPPD memakai body.sp-cetak sehingga belum
     ternetralkan — paginasi jadi kacau dan tabel terbelah ke halaman berikutnya. */
  /* html WAJIB ikut. Bukti dari CETAK SPPD di aplikasi.pdf: kotak latar body hanya
     297,9mm (= 1126px = tinggi jendela layar, bukan 330mm kertas) dan paginasi
     memotong tiap +-298mm, sehingga tabel terbelah. Jadi selektor 100vh itu bukan
     cuma pada body/.main-col/.content tetapi juga pada html. */
  html.sp-cetak,
  body.sp-cetak,
  body.sp-cetak .main-col,
  body.sp-cetak main.content,
  body.sp-cetak .content,
  body.sp-cetak #bosp-sppd-cetak,
  body.sp-cetak .sp-lembar {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    overflow: visible !important;
  }

  /* SEMUA margin kertas = 0. Jarak tepi diatur HANYA oleh lekuk .sp-lembar dan
     .sp-hal-*, supaya layar dan cetak memakai satu sumber angka yang sama.
     Sebelumnya kiri/kanan 15mm ditumpuk di atas lekuk lembar: isi halaman Laporan
     menyempit jadi +-149mm (seharusnya 184,8mm) sehingga baris "Dasar" pecah dua
     padahal di acuan satu baris. */
  /* AKAR MASALAH cetakan 4-5 halaman — TERBUKTI 2026-09-26.
     kwitansi-ui.js (baris 407) menyuntik @page{size:210mm 330mm;margin:32mm 0 0}
     di luar media apa pun. Siapa yang menyuntik BELAKANGAN, dialah yang menang:
     @page tidak punya keunggulan kekhususan, hanya urutan. kwitansi-ui.js dan
     sppd-ui.js sama-sama dimuat sebagai skrip dinamis (urutannya BALAPAN), jadi
     kadang gaya SPPD menang, kadang gaya KWITANSI — itulah sebab hasil cetak
     pemilik kadang benar kadang kacau.
     Bila KWITANSI menang: tepi atas kertas 32mm (bukan 0), tinggi isi tinggal
     298mm, lembar SPPD (308mm) terbelah — halaman 2 hanya berisi baris tabel
     terakhir + PERHATIAN, dan nama di Laporan terlempar ke halaman 5.
     Bukti: CETAK SPPD di aplikasi.pdf, 5 halaman, kotak latar mulai y=32,01mm.
      OBAT — dua lapis:
      (1) menang URUTAN saat mencetak (menangkanKertas), dan
      (2) batas halaman lewat break-before, bukan break-after.
      Halaman BERNAMA (@page sppd + page: sppd) SUDAH DIBUANG: Chrome ternyata
      tidak memberi keunggulan kekhususan pada halaman bernama, jadi cara itu tidak
      menolong dan hanya menambah perilaku yang belum teruji pada cetakan F4. */
   /* F4 potret; Chromium membulatkan hasil MediaBox ke unit PDF-nya. */
  /* @page SPPD dipasang sementara oleh cetakLembar(). Jangan membuatnya global,
     karena @page global akan mengambil alih margin jalur KWITANSI. */
  body.sp-cetak > *:not(#bosp-sppd-cetak) { display: none !important; }
  body.sp-cetak #bosp-sppd-cetak { display: block !important; width: auto !important; text-align: left !important; }
  /* display/float/text-align dipaksa: kalau lembar sampai mewarisi inline-block atau
     text-align:center, lembar menyusut selebar isinya dan menggeser seluruh dokumen —
     terbukti pada uji cetak, halaman Laporan menyusut jadi 136mm sehingga baris
     "Dasar" pecah dua padahal di acuan satu baris. */
  /* PENTING: lekuk kiri/kanan TIDAK dinolkan di sini. Lekuk dari layar (15mm, dan
     12,6mm untuk Laporan) memang yang mengatur tepi isi — kalau dinolkan, isi
     menempel tepi kertas. Yang dinolkan hanya margin, bukan padding. */
  /* Batas halaman ditentukan KOTAK KERTAS, bukan lembarnya — sama seperti yang
     terlihat di Review. Satu kotak = satu halaman. */
   .sp-kertas { width: auto !important; max-width: none !important; margin: 0 !important;
     border-radius: 0 !important; box-shadow: none !important; background: #fff !important;
     page-break-after: auto; break-after: auto;
     page-break-inside: avoid; break-inside: avoid; }
   /* Halaman baru diminta oleh kotak kertas KEDUA dan seterusnya. Tidak ada
      break-after sama sekali, jadi tidak mungkin ada halaman sisa di belakang. */
   .sp-kertas + .sp-kertas { page-break-before: always; break-before: page; }
  .sp-lembar { width: auto !important; max-width: none !important;
    margin: 0 !important; border-radius: 0 !important; box-shadow: none !important;
    display: block !important; float: none !important; text-align: left !important;
     background: #fff !important; page-break-after: auto; break-after: auto; }
  /* Lembar TERAKHIR tidak boleh memaksa halaman baru — kalau tidak, keluar satu
     halaman kosong di belakang (terjadi pada CETAK SPPD di aplikasi.pdf: 4 halaman
     padahal isinya cuma 3). Selektor :last-child saja ternyata tidak cukup, jadi lembar
     terakhir juga ditandai kelas .sp-akhir oleh cetakLembar(). */
  .sp-lembar:last-child, .sp-lembar.sp-akhir,
  .sp-kertas:last-child, .sp-kertas.sp-akhir {
    page-break-after: auto !important; break-after: auto !important; }
  /* Keterangan tinggi halaman hanya untuk Review, tidak ikut tercetak. */
  .sp-kertas-label { display: none !important; }
  .sp-lembar.sp-lanskap { page: auto !important; width: 297mm !important; height: 210mm !important; max-height: 210mm !important; max-width: none !important;
     margin-left: auto !important; margin-right: auto !important; padding: 15mm 10mm !important; box-sizing: border-box !important; }
  .sp-lembar.sp-lanskap .sp-judul { margin-top: 0 !important; margin-bottom: 8pt !important; }
  .sp-lembar.sp-lanskap .sp-judul .j1 { font-size: 11pt !important; text-decoration: none !important; line-height: 1.1 !important; letter-spacing: normal !important; }
  .sp-lembar.sp-lanskap .sp-judul .j2 { font-size: 10pt !important; line-height: 1.1 !important; letter-spacing: normal !important; }
  .sp-lembar.sp-lanskap .sp-renggang { letter-spacing: normal !important; }
  .sp-lembar.sp-lanskap .sp-pen-kepala { margin-top: 10pt !important; }
  .sp-lembar.sp-lanskap .sp-ttd-dua { display: block !important; margin-top: 18pt !important; }
  .sp-lembar.sp-lanskap .sp-ttd-baris { display: grid !important; grid-template-columns: minmax(0, 1fr) 28% !important; column-gap: 18pt !important; min-height: 1.25em !important; line-height: 1.25 !important; white-space: nowrap !important; }
  .sp-lembar.sp-lanskap .sp-ttd-baris.ruang { min-height: 72pt !important; }
  .sp-lembar.sp-lanskap .sp-penerima { font-size: 9pt !important; }
  .sp-lembar.sp-lanskap .sp-penerima th.kolom-kotor { white-space: normal !important; line-height: 1.1 !important; font-size: 8.5pt !important; padding-left: 1pt !important; padding-right: 1pt !important; }
  .sp-lembar.sp-lanskap .sp-penerima th.kolom-penerimaan { padding-left: 4pt !important; padding-right: 4pt !important; font-size: 8.5pt !important; line-height: 1.05 !important; }
  .sp-lembar.sp-lanskap .sp-penerima td.n { white-space: nowrap !important; text-align: center !important; padding-left: 4pt !important; padding-right: 4pt !important; overflow: visible !important; overflow-wrap: normal !important; }
  .sp-lembar.sp-lanskap .sp-penerima { width: 100% !important; table-layout: fixed !important; font-size: 9pt !important; }
  .sp-lembar.sp-lanskap .sp-penerima th { white-space: normal !important; overflow: visible !important; line-height: 1.05 !important; padding: 2pt 2pt !important; }
  .sp-lembar.sp-lanskap .sp-penerima td { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; overflow-wrap: anywhere !important; }
  .sp-lembar.sp-lanskap .sp-penerima td:nth-child(2),
  .sp-lembar.sp-lanskap .sp-penerima td:nth-child(3),
  .sp-lembar.sp-lanskap .sp-penerima td:nth-child(4) { white-space: normal !important; overflow: visible !important; }
   .sp-lembar.sp-lanskap { page-break-inside: avoid !important; break-inside: avoid !important; page-break-after: auto !important; break-after: auto !important; }
   .sp-lembar.sp-lanskap .sp-penerima { page-break-inside: avoid !important; break-inside: avoid !important; }
   /* Wadah boleh memuat beberapa nomor; setiap lembar .sp-lanskap sendiri
      memaksa halaman baru lewat break-before dari cetakLembar(). */
   body.sp-cetak #bosp-sppd-cetak:has(.sp-lembar.sp-lanskap) { width: 330mm !important; height: auto !important; max-height: none !important; overflow: visible !important; }
  .sp-lembar.sp-lanskap .sp-penerima th,
  .sp-lembar.sp-lanskap .sp-penerima td { padding-top: 3pt !important; padding-bottom: 3pt !important; }
  .sp-lembar.sp-lanskap .sp-ttd-dua { page-break-inside: auto !important; break-inside: auto !important; }
  .sp-lembar.sp-lanskap:last-child { page-break-after: auto !important; break-after: auto !important; }
  /* lekuk atas per halaman harus diulang di sini: aturan .sp-lembar { padding: 0 } di atas
     menimpanya kalau tidak disebut ulang (keduanya !important, yang lebih khusus menang). */
  .sp-lembar.sp-hal-sppd { padding-top: 10mm !important; }
  .sp-lembar.sp-hal-st { padding-top: 25.3mm !important; }
  .sp-lembar.sp-hal-lap { padding-top: 25.8mm !important; }
  .sp-lembar.sp-hal-lap { padding-left: 12.6mm !important; padding-right: 12.6mm !important; }
  .sp-hal-lap .sp-badan { padding: 0 !important; }
  .sp-lembar table { font-size: inherit !important; }
   /* .sp-borang ikut dipaksa 100% seperti semula. Lebar mati dalam mm sudah
      dibatalkan karena membuat tabel berhenti mengikuti kotak isi. */
   .sp-lembar .sp-borang, .sp-lembar .sp-perjalanan, .sp-lembar .sp-penerima { width: 100% !important; }
   .sp-lembar.sp-hal-sppd .sp-borang, .sp-lembar.sp-hal-sppd .sp-perjalanan {
     width: 173.07mm !important; margin-left: -0.88mm !important;
   }
   .sp-lembar.sp-hal-sppd .sp-perjalanan td:nth-child(2) { width: 77.64mm !important; padding-left: 0.85mm !important; }
   .sp-lembar.sp-hal-sppd .sp-perjalanan td:nth-child(3) { padding-left: 22.4pt !important; }
  /* urutan penting: .sp-tbl lebih dulu, .sp-st-field di akhir supaya tabel Surat
     Tugas tetap sempit 20pt (kalau tidak, tabelnya meluber dari kertas). */
   .sp-lembar .sp-tbl { width: 100% !important; }
   .sp-lembar.sp-hal-sppd .sp-keluar .sp-tbl { width: max-content !important; table-layout: auto !important; }
   .sp-lembar .sp-st-field { width: calc(100% - 20pt) !important; }
  /* selektor ber-ID: mengalahkan pewarnaan baris genap milik style.css */
  #bosp-sppd-cetak .sp-lembar tr, #bosp-sppd-cetak .sp-lembar td, #bosp-sppd-cetak .sp-lembar th {
    background: transparent !important; color: #111 !important;
  }
  .sp-lembar td, .sp-lembar th { border: 1px solid #111 !important; color: #111 !important; }
  .sp-lembar tr, .sp-lembar td { page-break-inside: avoid; break-inside: avoid; }
   .sp-lembar .sp-tbl td { border: 0 !important; }
   /* Blok SPPD: garis bawah harus tetap terlihat saat cetak. */
   .sp-lembar.sp-hal-sppd .sp-keluar .sp-tbl tr:nth-child(2) td {
     border-bottom: 1pt solid #111 !important; padding-bottom: 2pt !important;
   }
 }
`;
    document.head.appendChild(st);
  }

  /* ── kerangka: sub-tab + HANYA lembar DATA SPPD + modal ───────────────────── */
  function pasangKerangka() {
    const panel = document.getElementById('panel-persediaan');
    if (!panel) return false;

    if (!document.getElementById('sppd-tabs')) {
      const tabs = document.createElement('div');
      tabs.id = 'sppd-tabs';
      tabs.className = 'sp-tabs';
      tabs.innerHTML = [
        '<button type="button" class="sp-tab aktif" data-tab="kwitansi">KWITANSI</button>',
        '<button type="button" class="sp-tab" data-tab="sppd">SPPD</button>'
      ].join('');
      panel.insertBefore(tabs, panel.firstChild);
      tabs.addEventListener('click', (ev) => {
        const b = ev.target.closest('.sp-tab');
        if (b) pilihTab(b.dataset.tab);
      });
    }

    if (!document.getElementById('sppd-isi')) {
      const isi = document.createElement('div');
      isi.id = 'sppd-isi';
      isi.innerHTML = [
        '<div class="page-head">',
        '  <div class="editor-title-row"><h2>DATA SPPD</h2></div>',
        '  <div class="sp-aksi">',
        '    <button type="button" class="kp-btn putih" id="sp-pegawai-btn">Daftar Pegawai</button>',
        '    <button type="button" class="kp-btn putih" id="sp-review-btn">Review SPPD</button>',
        '    <button type="button" class="kp-btn putih" id="sp-penerima-btn">Review Daftar Penerima SPPD</button>',
        '    <button type="button" class="kp-btn" id="sp-simpan">Simpan</button>',
        '  </div>',
        '</div>',
        '<div id="sp-kunci" class="kp-kunci hidden"></div>',
        '<div id="sp-isi" class="hidden">',
        '  <div id="sp-galat" class="kp-galat hidden"></div>',
        '  <div class="sp-card">',
        '    <div class="sp-card-head"><h3>DATA SPPD</h3><span class="sp-nomor-teks" id="sp-label"></span></div>',
        '    <div class="sp-card-isi" style="padding:0">',
        '      <div class="sp-sheet-wrap"><table class="sp-sheet" id="sp-tabel-sppd"></table></div>',
        '      <div class="table-footer sp-table-footer" id="sp-table-footer">',
        '        <span id="sp-page-info">Menampilkan 0 baris</span>',
        '        <div class="pager" id="sp-pager"></div>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');
      panel.appendChild(isi);
    }

    if (!document.getElementById('bosp-sppd-cetak')) {
      const cetak = document.createElement('div');
      cetak.id = 'bosp-sppd-cetak';
      document.body.appendChild(cetak);
    }
    if (!document.getElementById('sp-modal')) {
      const m = document.createElement('div');
      m.id = 'sp-modal';
      m.className = 'sp-modal';
      m.hidden = true;
      m.innerHTML = [
        '<div class="sp-modal-kotak">',
        '  <div class="sp-modal-head"><h3 id="sp-modal-judul"></h3>',
        '    <div class="sp-flex">',
        '      <button type="button" class="kp-btn" id="sp-modal-aksi" hidden></button>',
        '      <button type="button" class="kp-btn" id="sp-modal-cetak" hidden>Cetak</button>',
        '      <button type="button" class="kp-btn putih" id="sp-modal-tutup">Tutup</button>',
        '    </div>',
        '  </div>',
        '  <div class="sp-modal-body" id="sp-modal-isi"></div>',
        '</div>'
      ].join('\n');
      document.body.appendChild(m);
      m.addEventListener('click', (ev) => { if (ev.target === m) tutupModal(); });
      /* PENGENDALI MODAL DIPASANG DI SINI, bukan di pasangKejadianHalaman().
       *
       * Sebabnya: pasangKejadianHalaman() mencari tombolnya sekali dengan
       * getElementById(). Kalau urutan pemasangan berubah — atau panel PERSEDIAAN
       * digambar ulang sehingga modal ini sempat terlewat — tombol "Simpan daftar
       * pegawai" dan "Tutup" berhenti bekerja tanpa pesan apa pun, dan sekolah
       * melihatnya sebagai tombol mati. Dipasang di sini, tombolnya hidup segera
       * setelah modalnya ada, dan tidak bisa ketinggalan urutan. */
      pasangKendaliModal();
    }
    ['sp-review-btn', 'sp-penerima-btn'].forEach((id) => {
      const tombol = document.getElementById(id);
      if (tombol) tombol.disabled = !S.siap;
    });
    return true;
  }

  /**
   * Satu pendengar klik untuk SELURUH tombol modal (Tutup · Simpan · Cetak ·
   * Tambah baris · hapus baris), dipasang di document dan hanya sekali.
   *
   * MENGAPA TIDAK per elemen: tombol "Tutup" dan "Simpan daftar pegawai" pernah
   * mati karena pendengarnya diikat ke elemen yang sudah diganti saat panel
   * PERSEDIAAN digambar ulang. Dengan delegasi di document, tombol hidup walau
   * modalnya dibuat ulang berapa kali pun, dan tidak ada risiko penyimpanan ganda
   * karena pendengar ini dijamin hanya terpasang satu kali.
   */
  function pasangKendaliModal() {
    if (S.kendaliModal) return;
    S.kendaliModal = true;
    document.addEventListener('click', (ev) => {
      const t = ev.target;
      if (!t || typeof t.closest !== 'function') return;

      if (t.closest('#sp-modal-tutup')) { ev.preventDefault(); tutupModal(); return; }
      if (t.closest('#sp-modal-aksi')) {
        ev.preventDefault();
        if (typeof S.modalAksi === 'function') S.modalAksi();
        return;
      }
      if (t.closest('#sp-modal-cetak')) {
        ev.preventDefault();
        if (S.modalCetak) cetakLembar(S.modalCetak);
        return;
      }
      if (t.closest('#sp-peg-tambah')) { ev.preventDefault(); tambahBarisPegawai(); return; }
      const hapus = t.closest('.sp-peg-hapus');
      if (hapus) { const tr = hapus.closest('tr'); if (tr) tr.remove(); }
    });
  }

  function pilihTab(nama) {
    S.tab = nama;
    const panel = document.getElementById('panel-persediaan');
    if (panel) panel.classList.toggle('sp-sppd', nama === 'sppd');
    document.querySelectorAll('#sppd-tabs .sp-tab').forEach(b => b.classList.toggle('aktif', b.dataset.tab === nama));
    if (nama === 'sppd') renderSemua();
  }

  /* ── modal ───────────────────────────────────────────────────────────────── */
  /**
   * Bungkus tiap lembar dalam KOTAK KERTAS F4 (210 x 330 mm).
   *
   * Dipakai BERSAMA oleh tampilan Review dan wadah cetak, supaya apa yang terlihat
   * di Review itulah yang keluar di kertas: satu lembar satu halaman, dan tepi bawah
   * kertas kelihatan. Sebelumnya Review hanya menumpuk lembar tanpa batas halaman,
   * jadi jumlah halaman baru ketahuan setelah dicetak.
   *
   * `tandai` = true hanya di Review: menambahkan keterangan tinggi isi tiap halaman.
   * Kalau isi melebihi 330mm, keterangannya memerah — itu penanda paling awal bahwa
   * lembar akan terbelah jadi dua halaman.
   */
  function bungkusKertas(wadah, tandai) {
    if (!wadah) return;
    Array.from(wadah.children).forEach((anak) => {
      if (!anak.classList || !anak.classList.contains('sp-lembar')) return;
      const kertas = document.createElement('div');
      kertas.className = 'sp-kertas';
      wadah.insertBefore(kertas, anak);
      kertas.appendChild(anak);
      if (!tandai) return;
      const tinggi = anak.getBoundingClientRect().height / 96 * 25.4;
      const lebih = tinggi - 330;
      const label = document.createElement('div');
      label.className = 'sp-kertas-label' + (lebih > 0.5 ? ' lewat' : '');
      label.textContent = (lebih > 0.5
        ? 'Kertas F4 210 x 330 mm — isi ' + tinggi.toFixed(2) + ' mm, LEWAT ' + lebih.toFixed(2) + ' mm: akan pecah jadi 2 halaman'
        : 'Kertas F4 210 x 330 mm — isi ' + tinggi.toFixed(2) + ' mm')
        + ' · versi tampilan ' + VERSI_LEMBAR;
      kertas.parentNode.insertBefore(label, kertas.nextSibling);
    });
  }

  function bukaModal(judul, html, opsi = {}) {
    /* Kalau kerangka belum ada (mis. panel PERSEDIAAN baru digambar ulang), buat
     * dulu — bukan menyerah diam-diam. Dulu `return` di sini membuat tombol Tutup
     * dan Simpan tidak pernah ada, sehingga popup tampak "tidak aktif". */
    if (!document.getElementById('sp-modal')) pasangKerangka();
    const m = document.getElementById('sp-modal');
    if (!m) return;
    document.getElementById('sp-modal-judul').textContent = judul;
    document.getElementById('sp-modal-isi').innerHTML = html;
    const cetak = document.getElementById('sp-modal-cetak');
    cetak.hidden = !opsi.bisaCetak;
    S.modalCetak = opsi.cetak || null;
    const aksi = document.getElementById('sp-modal-aksi');
    aksi.hidden = !opsi.aksi;
    /* Jangan pernah mewarisi keadaan mati dari pemakaian sebelumnya — tombol
     * yang tertinggal `disabled` terbaca sekolah sebagai aplikasi rusak. */
    aksi.disabled = false;
    const tutup = document.getElementById('sp-modal-tutup');
    if (tutup) tutup.disabled = false;
    if (opsi.aksi) aksi.textContent = opsi.aksi;
    S.modalAksi = opsi.onAksi || null;
    pasangKendaliModal();
    m.hidden = false;
    /* Review harus mulai dari ujung atas lembar, sama seperti preview cetak. */
    const isi = document.getElementById('sp-modal-isi');
    if (isi) { isi.scrollTop = 0; isi.scrollLeft = 0; }
    m.scrollTop = 0; m.scrollLeft = 0;
    const kotak = m.querySelector('.sp-modal-kotak');
    if (kotak) { kotak.scrollTop = 0; kotak.scrollLeft = 0; }
    /* Setelah modal tampil (kalau masih hidden, tinggi elemen terbaca 0). */
    bungkusKertas(isi, true);
  }

  function tutupModal() {
    const m = document.getElementById('sp-modal');
    if (m) m.hidden = true;
    S.modalAksi = null;
    S.modalCetak = null;
  }

  /**
   * Pastikan aturan @page milik lembar SPPD yang MENANG saat mencetak.
   *
   * @page tidak mengenal keunggulan kekhususan: yang menang adalah yang paling
   * belakang di <head>. kwitansi-ui.js menyuntik '@page{size:210mm 330mm;
   * margin:32mm 0 0}' dan berkas itu dimuat sebagai skrip dinamis, jadi urutannya
   * terhadap sppd-ui.js adalah BALAPAN. Bila kwitansi yang belakangan, tepi atas
   * kertas jadi 32mm (bukan 0) dan isi hanya tersisa 298mm — lembar 308mm terbelah,
   * cetakan jadi 5 halaman. Terbukti pada CETAK SPPD di aplikasi.pdf.
   *
   * Jadi gaya SPPD DIPINDAH ke paling akhir <head> selama mencetak, lalu
   * DIKEMBALIKAN ke posisi semula supaya cetak KWITANSI tidak ikut berubah.
   */
  function menangkanKertas() {
    const st = document.getElementById('bosp-sppd-gaya');
    if (!st || !st.parentNode) return () => { };
    const induk = st.parentNode;
    const sesudah = st.nextSibling;
    induk.appendChild(st);
    /* sekali saja: afterprint dan timer 2 detik bisa dua-duanya memanggil ini. */
    let sudah = false;
    return () => {
      if (sudah) return;
      sudah = true;
      try { induk.insertBefore(st, sesudah); } catch (_) { try { induk.appendChild(st); } catch (_2) { } }
    };
  }

  async function tungguGambar(wadah) {
    const gambar = Array.from(wadah.querySelectorAll('img'));
    if (!gambar.length) return;
    await Promise.all(gambar.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((selesai) => {
        const beres = () => { img.removeEventListener('load', beres); img.removeEventListener('error', beres); selesai(); };
        img.addEventListener('load', beres, { once: true });
        img.addEventListener('error', beres, { once: true });
      });
    }));
  }

  async function cetakLembar(html) {
    const wadah = document.getElementById('bosp-sppd-cetak');
    if (!wadah) return;
    wadah.innerHTML = html;
    await tungguGambar(wadah);
    /* ── Kenapa ada langkah membuang lembar kosong ──────────────────────────
       Halaman kosong di belakang TIDAK hilang hanya dengan mematikan pemecahan
       pada lembar terakhir. Kalau berkas cetak menyimpan satu lembar tanpa isi di
       belakang, pemecahan halaman tetap datang dari lembar SEBELUMNYA, sehingga
       lembar kosong itu tetap dapat halamannya sendiri → hasilnya 4 halaman
       padahal isinya 3. Terbukti pada 'hasil anak dajal..pdf' (halaman 4 berisi
       0 potong teks). Jadi lembar yang benar-benar kosong dibuang lebih dulu. ── */
    Array.from(wadah.children).forEach((anak) => {
      if (!anak.classList || !anak.classList.contains('sp-lembar')) return;
      if (!anak.textContent.trim() && !anak.querySelector('table, img, svg')) anak.remove();
    });
    /* Daftar Penerima adalah satu lembar landscape sendiri. Jangan membungkusnya
       ke kotak F4 potret karena wrapper itu dapat memicu halaman kosong kedua. */
    const hanyaPenerima = wadah.children.length > 0
      && Array.from(wadah.children).every(anak => anak.classList && anak.classList.contains('sp-lanskap'));
    if (!hanyaPenerima) {
      /* Lembar SPPD biasa dibungkus kotak kertas F4 agar satu kotak = satu halaman. */
      bungkusKertas(wadah, false);
    }

    /* Batas halaman dipasang dari ATAS: halaman baru diminta oleh kotak kertas
       KEDUA dan seterusnya (break-before), bukan lewat break-after pada tiap kotak.
       Pendekatan break-after masih menyisakan satu halaman kosong di belakang pada
       berkas pemilik (4 halaman, halaman 4 kosong) walaupun lembar terakhir sudah
       dimatikan pemecahannya. Dengan break-before, halaman baru selalu diminta oleh
       kotak BERIKUTNYA — sesudah kotak terakhir tidak ada apa pun yang bisa meminta
       halaman baru, jadi halaman sisa tidak mungkin terbentuk.

       Dipasang sebagai gaya sebaris + important supaya tidak bisa dikalahkan aturan
       mana pun, termasuk style.css yang termasuk zona beku. */
    Array.from(wadah.children).forEach((anak, i) => {
      anak.style.setProperty('break-after', 'auto', 'important');
      anak.style.setProperty('page-break-after', 'auto', 'important');
      if (i === 0) {
        anak.style.setProperty('break-before', 'auto', 'important');
        anak.style.setProperty('page-break-before', 'auto', 'important');
      } else {
        anak.style.setProperty('break-before', 'page', 'important');
        anak.style.setProperty('page-break-before', 'always', 'important');
      }
    });
    const terakhir = wadah.lastElementChild;
    if (terakhir) terakhir.classList.add('sp-akhir');
    document.body.classList.add('sp-cetak');
    // Kelas juga dipasang di <html>. Aturan `height: 100vh; overflow: hidden` di
    // style.css (baris 1908) menempel pada html juga, dan itulah yang membuat paginasi
    // cetak mengikuti tinggi JENDELA LAYAR (297,9mm = 1126px) alih-alih tinggi kertas
    // (330mm) — akibatnya tabel terbelah ke halaman berikutnya.
    document.documentElement.classList.add('sp-cetak');
    const pulihKertas = menangkanKertas();
    // @page SPPD hanya hidup selama proses cetak SPPD. Setelah dialog ditutup,
    // aturan ini dibuang agar margin KWITANSI tetap berasal dari jalurnya sendiri.
    const pageStyle = document.createElement('style');
    pageStyle.id = 'bosp-sppd-page-cetak';
    pageStyle.textContent = hanyaPenerima
      ? '@page { size: 330mm 210mm; margin: 0; } @page lanskap { size: 330mm 210mm; margin: 0; }'
      : '@page { size: 210mm 330mm; margin: 0; } @page lanskap { size: 297mm 210mm; margin: 0; }';
    document.head.appendChild(pageStyle);
    const bersih = () => {
      document.body.classList.remove('sp-cetak');
      document.documentElement.classList.remove('sp-cetak');
      if (pageStyle.parentNode) pageStyle.parentNode.removeChild(pageStyle);
      pulihKertas();
    };
    window.addEventListener('afterprint', bersih, { once: true });
    setTimeout(() => {
      if (typeof window.bospCetak === 'function') window.bospCetak(bersih);
      else { window.print(); setTimeout(bersih, 2000); }
    }, 80);
  }

  /* ── sumber: baris BKU yang memuat "Uang Harian Perjalanan Dinas" ─────────── */
  function barisBku() {
    const semua = (APP.barisBku ? APP.barisBku() : []) || [];
    return semua.map((r, i) => ({
      index: i,
      tanggal: iso(r.tanggal),
      noBukti: teks(r.nomorBukti || r.noBukti),
      kodeKegiatan: teks(r.kodeKegiatan),
      kodeRekening: teks(r.kodeRekening),
      uraian: teks(r.uraian),
      tarif: angka(r.pengeluaran != null ? r.pengeluaran : r.penerimaan)
    })).filter(r => r.tanggal);
  }

  const COCOK_UANG_HARIAN = /uang harian perjalanan dinas/i;
  const barisUangHarian = () => barisBku().filter(r => COCOK_UANG_HARIAN.test(r.uraian));

  /**
   * Susun lembar = SELURUH baris BKU yang cocok (otomatis) + isian tersimpan (digabung lewat No Bukti).
   * Pemilik tidak menambah baris satu per satu — semuanya tampil sekaligus.
   */
  function bangunBaris() {
    const auto = barisUangHarian();
    const dipakai = new Set();
    const baris = auto.map(r => {
      const rec = barisKosong();
      rec.otomatis = true;
      rec.tanggalBuat = r.tanggal;
      rec.berangkat = r.tanggal;
      rec.kembali = r.tanggal;
      rec.kodeKegiatan = r.kodeKegiatan;
      rec.kodeRekening = r.kodeRekening;
      rec.noBukti = r.noBukti;
      rec.tarif = r.tarif;
      rec.dariBku = r.uraian;
      rec.maksud = maksudDariKode(r.kodeKegiatan);

      const t = (S.tersimpan || []).find(x => x.noBukti && x.noBukti === r.noBukti);
      if (t) {
        dipakai.add(r.noBukti);
        rec.id = t.id;
        rec.nomor = t.nomor || '';
        rec.nama = t.nama || '';
        rec.nip = t.nip || '';
        const pTersimpan = (S.pegawai || []).find(p =>
          teks(p.nama) === teks(t.nama) && teks(p.nip) === teks(t.nip));
        rec.pangkatGolongan = t.pangkatGolongan || (pTersimpan && (pTersimpan.pangkatGolongan || pTersimpan.golongan)) || '';
        rec.jabatan = t.jabatan || (pTersimpan && pTersimpan.jabatan) || '';
        rec.maksud = t.maksud || rec.maksud;
        rec.tempatTujuan = t.tempatTujuan || '';
        /* Di lembar acuan, Tanggal Berangkat dan Tanggal Kembali adalah
           formula yang mengikuti Tanggal Buat. Jangan hidupkan kembali tanggal
           BKU lama setelah pengguna mengubah Tanggal Buat. */
        if (iso(t.tanggalBuat)) {
          rec.tanggalBuat = iso(t.tanggalBuat);
          rec.berangkat = rec.tanggalBuat;
          rec.kembali = rec.tanggalBuat;
        } else {
          if (iso(t.berangkat)) rec.berangkat = iso(t.berangkat);
          if (iso(t.kembali)) rec.kembali = iso(t.kembali);
        }
        if (teks(t.waktu)) rec.waktu = t.waktu;
      }
      return rec;
    });

    // SPPD tersimpan yang baris BKU-nya tidak ada lagi (mis. BKU diunggah ulang) tetap ditampilkan.
    for (const t of (S.tersimpan || [])) {
      if (t.noBukti && dipakai.has(t.noBukti)) continue;
      const rec = barisKosong();
      rec.id = t.id; rec.nomor = t.nomor || ''; rec.tanggalBuat = iso(t.tanggalBuat);
      rec.nama = t.nama; rec.nip = t.nip;
      const pTersimpan = (S.pegawai || []).find(p => teks(p.nama) === teks(t.nama) && teks(p.nip) === teks(t.nip));
      rec.pangkatGolongan = t.pangkatGolongan || (pTersimpan && (pTersimpan.pangkatGolongan || pTersimpan.golongan)) || '';
      rec.jabatan = t.jabatan || (pTersimpan && pTersimpan.jabatan) || '';
      rec.maksud = t.maksud; rec.tempatTujuan = t.tempatTujuan;
      rec.berangkat = iso(t.berangkat); rec.kembali = iso(t.kembali); rec.waktu = t.waktu || '';
      rec.kodeKegiatan = t.kodeKegiatan; rec.kodeRekening = t.kodeRekening; rec.noBukti = t.noBukti;
      rec.tarif = t.tarif; rec.pph23 = t.pph23; rec.lepasBku = true;
      baris.push(rec);
    }
    S.baris = baris;
    if (S.aktif >= S.baris.length) S.aktif = 0;
  }

  /* ── kolom lembar (meniru lembar aslinya) ─────────────────────────────────── */
  const KOLOM = [
    { kunci: 'no', judul: 'No', tipe: 'no', tampil: true, lebar: '44px' },
    { kunci: 'nomor', judul: 'Nomor Surat', tipe: 'nomor', tampil: true, lebar: '236px' },
    { kunci: 'tanggalBuat', judul: 'Tanggal Buat', tipe: 'tanggal', tampil: true, lebar: '132px' },
    { kunci: 'nama', judul: 'Pegawai yang diperintah', tipe: 'pegawai', tampil: true, lebar: '220px' },
    { kunci: 'pangkatGolongan', judul: 'Pangkat golongan', tipe: 'teks', lebar: '150px' },
    { kunci: 'jabatan', judul: 'Jabatan', tipe: 'teks', lebar: '132px' },
    { kunci: 'maksud', judul: 'Maksud perjalanan dinas', tipe: 'teks', tampil: true, lebar: '330px' },
    { kunci: 'tempatTujuan', judul: 'Tempat tujuan', tipe: 'teks', tampil: true, lebar: '170px' },
    { kunci: 'berangkat', judul: 'Tanggal berangkat', tipe: 'tanggal', lebar: '128px' },
    { kunci: 'kembali', judul: 'Tanggal Kembali', tipe: 'tanggal', lebar: '122px' },
    { kunci: 'waktu', judul: 'Waktu', tipe: 'teks', tampil: true, lebar: '140px' },
    { kunci: 'hariNama', judul: 'Hari', tipe: 'baca', lebar: '78px' },
    { kunci: 'nip', judul: 'NIP', tipe: 'teks', lebar: '150px' },
    { kunci: 'kodeKegiatan', judul: 'Kode Kegiatan', tipe: 'teks', lebar: '126px' },
    { kunci: 'kodeRekening', judul: 'Kode Rekening', tipe: 'teks', lebar: '148px' },
    { kunci: 'noBukti', judul: 'No Bukti', tipe: 'teks', lebar: '104px' },
    { kunci: 'tarif', judul: 'Uang harian', tipe: 'uang', lebar: '110px' },
    { kunci: 'pph23', judul: 'PPh 23', tipe: 'uang', lebar: '88px' },
    { kunci: 'lama', judul: 'Lama', tipe: 'baca', lebar: '62px' },
    { kunci: 'kotor', judul: 'Jumlah Kotor', tipe: 'baca', lebar: '104px' }
  ];

  // DATA SPPD selalu menampilkan kolom yang memang menjadi bagian dari lembar ini.
  // Kolom otomatis tidak lagi memiliki sakelar tampilan.
  const kolomTerpakai = () => KOLOM.filter(k => k.tampil === true);

  function barisKosong() {
    return {
      id: null, nomor: '', tanggalBuat: '', nama: '', nip: '', pangkatGolongan: '', jabatan: '',
      maksud: '', tempatTujuan: '', berangkat: '', kembali: '', waktu: '09.00 s/d Selesai',
      kodeKegiatan: '', kodeRekening: '', noBukti: '', tarif: 0, pph23: 0, dariBku: ''
    };
  }

  const sidikJari = (rec) => [iso(rec.tanggalBuat), up(rec.kodeKegiatan), up(rec.kodeRekening)].join('|');

  /**
   * Maksud perjalanan dinas: referensi utama menjadi sumber pertama. Jika kode
   * belum ada di sana, fallback ke RKAS aktif dengan mencocokkan KODE PROGRAM
   * dan mengambil URAIAN. RKAS hanya fallback; tidak menggantikan referensi utama.
   */
  function normalisasiKode(kode) {
    return up(kode).replace(/\s+/g, '').replace(/[^A-Z0-9.]/g, '');
  }

  function maksudDariKode(kode) {
    const k = normalisasiKode(kode);
    if (!k) return '';
    const ketemu = (S.referensi.kegiatan || []).find(x => normalisasiKode(x.kode) === k);
    if (ketemu && teks(ketemu.uraian)) return teks(ketemu.uraian);

    const arkas = APP.barisArkas ? APP.barisArkas() : [];
    const dariRkas = arkas.find(x => normalisasiKode(x.kodeProgram) === k && teks(x.uraian));
    return dariRkas ? teks(dariRkas.uraian) : '';
  }

  /**
   * Akhiran nomor surat (mis. `SDN.Sidamekar.Purwadadi`), meniru `lib/sppd.js`.
   * Dipakai sebagai CADANGAN saat sekolah belum pernah menyimpan SPPD. Awalan
   * "Kec."/"Kecamatan"/"Kabupaten" dibuang supaya sama dengan contoh acuan.
   */
  function akhiranSekolah() {
    if (S.akhiran) return S.akhiran;
    const i = S.identitas || {};
    const nama = up(i.namaSekolah);
    const kecMentah = teks(i.kecamatan).replace(/^(kecamatan|kec\.?|kabupaten|kab\.?)\s+/i, '');
    const kec = kecMentah.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
    if (!nama) return kec;
    const SINGKATAN = { SD: 'SDN', SMP: 'SMPN', SMA: 'SMAN', SMK: 'SMKN', SLB: 'SLBN' };
    let m = /^(SD|SMP|SMA|SMK|SLB)\s+NEGERI\s+(.+)$/.exec(nama);
    let kode = ''; let sisa;
    if (m) { kode = SINGKATAN[m[1]]; sisa = m[2]; }
    else {
      m = /^(SD|SMP|SMA|SMK|SLB)\s+(.+)$/.exec(nama);
      if (m) { kode = m[1]; sisa = m[2]; } else sisa = nama;
    }
    const judul = sisa.toLowerCase().replace(/(^|[\s-])([a-z])/g, (x, a, b) => a + b.toUpperCase());
    return [kode, judul, kec].filter(Boolean).join('.');
  }

  /**
   * Nomor surat: MENGUSULKAN, boleh ditimpa. Nomor SAMA bila TANGGAL + KODE KEGIATAN +
   * KODE REKENING sama — itulah yang dipakai dokumen Daftar Penerima sebagai kunci untuk
   * menampilkan berapa orang yang berangkat dalam satu kegiatan pada tanggal yang sama.
   */
  function nomorUntuk(rec) {
    if (!iso(rec.tanggalBuat)) return '';
    const sidik = sidikJari(rec);
    const ada = (S.daftar || []).find(s => s.sidikJari === sidik);
    if (ada) return ada.nomor;
    const tahun = iso(rec.tanggalBuat).slice(0, 4);
    const akhiran = akhiranSekolah();
    if (!akhiran) return '';
    const sudah = new Map();
    let terbesar = 0;
    for (const s of (S.daftar || [])) {
      if (iso(s.tanggalBuat).slice(0, 4) !== tahun) continue;
      terbesar = Math.max(terbesar, Number(s.urut) || 0);
      if (s.sidikJari && s.nomor) sudah.set(s.sidikJari, s.nomor);
    }
    for (let i = 0; i < S.baris.length; i++) {
      const kandidat = S.baris[i];
      if (!iso(kandidat.tanggalBuat) || iso(kandidat.tanggalBuat).slice(0, 4) !== tahun) continue;
      const kunci = sidikJari(kandidat);
      if (sudah.has(kunci)) {
        if (kunci === sidik) return sudah.get(kunci);
        continue;
      }
      terbesar += 1;
      const nomorBaru = (S.awalan || 'KP.06.01') + ' /' + String(terbesar).padStart(2, '0') + '-' + akhiran;
      sudah.set(kunci, nomorBaru);
      if (kunci === sidik) return nomorBaru;
    }
    return (S.awalan || 'KP.06.01') + ' /' + String(terbesar + 1).padStart(2, '0') + '-' + akhiran;
  }

  /** Nomor hanya dikirim sebagai TIMPAAN kalau isiannya berbeda dari usulan otomatis. */
  function nomorManualBaris(rec) {
    const diketik = teks(rec.nomor);
    if (!diketik) return '';
    return diketik === teks(nomorUntuk(rec)) ? '' : diketik;
  }

  function opsiPegawai(rec) {
    const kepala = ['<option value="">— pilih pegawai —</option>'];
    return kepala.concat(S.pegawai.map((p, i) => {
      const cocok = p.nama === rec.nama && (p.nip || '') === (rec.nip || '');
      return `<option value="${i}"${cocok ? ' selected' : ''}>${esc(p.nama)}${p.jabatan ? ' — ' + esc(p.jabatan) : ''}</option>`;
    })).join('');
  }

  function tampilanTanggal(nilai) {
    const t = iso(nilai);
    if (!t) return '';
    return (+t.slice(8, 10)) + ' ' + NAMA_BULAN[+t.slice(5, 7) - 1] + ' ' + t.slice(0, 4);
  }

  function tanggalInputKeIso(nilai) {
    const t = teks(nilai);
    if (!t) return '';
    const cocok = /^(\d{1,2})\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d{4})$/i.exec(t);
    if (cocok) {
      const bulan = NAMA_BULAN.findIndex(x => x.toLowerCase() === cocok[2].toLowerCase()) + 1;
      return `${cocok[3]}-${String(bulan).padStart(2, '0')}-${String(cocok[1]).padStart(2, '0')}`;
    }
    return iso(t);
  }

  function selHtml(kolom, rec, i) {
    const v = rec[kolom.kunci];
    const lebar = kolom.lebar ? ` style="width:${kolom.lebar}"` : '';

    if (kolom.tipe === 'no') return `<td class="w-no sp-c">${i + 1}</td>`;

    if (kolom.tipe === 'baca') {
      if (kolom.kunci === 'hariNama') return `<td class="sp-baca" data-baca="hariNama" data-i="${i}"${lebar}>${esc(namaHari(rec.tanggalBuat) || '—')}</td>`;
      if (kolom.kunci === 'lama') return `<td class="sp-baca" data-baca="lama" data-i="${i}"${lebar}>${hitungHari(rec.berangkat, rec.kembali) || '—'}</td>`;
      return `<td class="sp-baca" data-baca="kotor" data-i="${i}"${lebar}>${rupiah(angka(rec.tarif) * hitungHari(rec.berangkat, rec.kembali))}</td>`;
    }

    // Kolom yang di berkas aslinya DISEMBUNYIKAN ⇒ teks terkunci, tidak bisa diketik.
    if (kolom.tampil !== true) {
      let nilai = v;
      if (kolom.tipe === 'uang') nilai = v ? rupiah(v) : '';
      else if (kolom.tipe === 'tanggal') nilai = iso(v);
      return `<td class="sp-baca"${lebar}>${esc(nilai == null || nilai === '' ? '' : nilai)}</td>`;
    }

    switch (kolom.tipe) {
      case 'nomor': {
        const usul = nomorUntuk(rec);
        rec._usulLama = usul;
        const nilai = teks(rec.nomor) || usul;
        return `<td${lebar}><input data-i="${i}" data-k="nomor" value="${esc(nilai)}" title="Usulan otomatis — boleh ditimpa dengan nomor dari buku surat"></td>`;
      }
      case 'pegawai': return `<td${lebar}><select data-i="${i}" data-k="nama">${opsiPegawai(rec)}</select></td>`;
      case 'tanggal': return `<td${lebar} class="sp-tanggal-cell"><span class="sp-tanggal-label">${esc(tampilanTanggal(v))}</span><input class="sp-tanggal-picker" type="date" data-i="${i}" data-k="${kolom.kunci}" value="${esc(iso(v))}" aria-label="Pilih tanggal"></td>`;
      case 'uang': return `<td${lebar}><input data-i="${i}" data-k="${kolom.kunci}" value="${esc(v ? rupiah(v) : '')}" inputmode="numeric"></td>`;
      default: return `<td${lebar}><input data-i="${i}" data-k="${kolom.kunci}" value="${esc(v)}"></td>`;
    }
  }

  function renderTabel() {
    const tabel = $('#sp-tabel-sppd');
    if (!tabel) return;
    const kol = kolomTerpakai();

    const label = $('#sp-label');
    if (label) {
      const baru = S.baris.filter(b => !b.id).length;
      label.textContent = S.baris.length
        ? S.baris.length + ' baris' + (baru ? ' · ' + baru + ' belum disimpan' : ' · semua tersimpan')
        : '';
    }

    // Judul kolom SELALU dirender — termasuk saat lembar masih kosong.
    const kepala = '<thead><tr>'
      + kol.map(k => `<th${k.lebar ? ` style="width:${k.lebar}"` : ''}>${esc(k.judul)}${k.tampil !== true ? ' ·auto' : ''}</th>`).join('')
      + '<th class="w-aksi"></th></tr></thead>';

    const isiBaris = S.baris.length
      ? S.baris.map((rec, i) => `<tr data-i="${i}" class="${rec.id ? '' : 'sp-baru'}">`
        + kol.map(k => selHtml(k, rec, i)).join('')
        + `<td class="w-aksi"><button type="button" class="sp-baris-hapus" data-hapus="${i}" title="Kosongkan isian baris ini">&times;</button></td></tr>`).join('')
      : '<tr><td class="sp-kosong" colspan="' + (kol.length + 1) + '">Belum ada baris yang bisa ditarik dari BKU. '
        + 'Baris muncul otomatis kalau tab <b>BKU</b> sudah memuat baris dengan uraian <b>"Uang Harian Perjalanan Dinas"</b> — '
        + 'unggah PDF BKU di tab itu dulu, lalu kembali ke sini.</td></tr>';

    tabel.innerHTML = kepala + '<tbody>' + isiBaris + '</tbody>';
    renderPagerSppd(S.baris.length);
    pasangPagerSppd();
    pasangKejadianTabel();
  }

  const SPPD_PAGE_SIZE = 16;
  let jadwalPagerSppd = 0;

  function labelPagerSppd(total, halaman) {
    const info = $('#sp-page-info');
    if (!info) return;
    if (!total) { info.textContent = 'Menampilkan 0 baris'; return; }
    const mulai = (halaman - 1) * SPPD_PAGE_SIZE + 1;
    const akhir = Math.min(halaman * SPPD_PAGE_SIZE, total);
    info.textContent = 'Menampilkan ' + mulai + ' - ' + akhir + ' dari ' + total + ' baris';
  }

  function buatTombolPagerSppd(label, halaman, opsi) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'page-btn' + (opsi.active ? ' active' : '');
    b.disabled = Boolean(opsi.disabled);
    if (opsi.icon) b.innerHTML = '<svg class="ico"><use href="#i-' + opsi.icon + '"/></svg>';
    else b.textContent = label;
    if (!opsi.icon) b.dataset.page = String(halaman);
    if (!opsi.disabled && !opsi.active) {
      b.addEventListener('click', () => {
        S.halaman = halaman;
        renderPagerSppd(S.baris.length);
        const wrap = document.querySelector('#panel-persediaan.sp-sppd .sp-sheet-wrap');
        const target = document.querySelector('#sp-tabel-sppd tbody tr[data-i="' + ((halaman - 1) * SPPD_PAGE_SIZE) + '"]');
        const kepala = document.querySelector('#sp-tabel-sppd thead');
        const tinggiKepala = kepala ? kepala.getBoundingClientRect().height : 42;
        if (target && wrap) wrap.scrollTo({ top: Math.max(0, target.offsetTop - tinggiKepala), behavior: 'smooth' });
      });
    }
    return b;
  }

  function renderPagerSppd(total) {
    const pager = $('#sp-pager');
    const footer = $('#sp-table-footer');
    if (!pager || !footer) return;
    const totalHalaman = Math.max(1, Math.ceil(total / SPPD_PAGE_SIZE));
    S.halaman = Math.max(1, Math.min(totalHalaman, S.halaman || 1));
    footer.classList.toggle('hidden', total === 0);
    labelPagerSppd(total, S.halaman);
    pager.innerHTML = '';
    if (!total) return;
    pager.appendChild(buatTombolPagerSppd('', S.halaman - 1, { icon: 'chev-l', disabled: S.halaman <= 1 }));
    const pages = [];
    for (let p = 1; p <= totalHalaman; p++) {
      if (totalHalaman <= 7 || p === 1 || p === totalHalaman || Math.abs(p - S.halaman) <= 1) pages.push(p);
    }
    let sebelumnya = 0;
    for (const p of pages) {
      if (p - sebelumnya > 1) {
        const e = document.createElement('span');
        e.className = 'page-ellipsis';
        e.textContent = '…';
        pager.appendChild(e);
      }
      pager.appendChild(buatTombolPagerSppd(String(p), p, { active: p === S.halaman }));
      sebelumnya = p;
    }
    pager.appendChild(buatTombolPagerSppd('', S.halaman + 1, { icon: 'chev-r', disabled: S.halaman >= totalHalaman }));
  }

  function syncPagerSppd() {
    const wrap = document.querySelector('#panel-persediaan.sp-sppd .sp-sheet-wrap');
    const tabel = $('#sp-tabel-sppd');
    if (!wrap || !tabel || !S.baris.length) return;
    const rows = Array.from(tabel.querySelectorAll('tbody tr[data-i]'));
    if (!rows.length) return;
    const kepala = tabel.querySelector('thead');
    const tinggiKepala = kepala ? kepala.getBoundingClientRect().height : 42;
    const acuan = wrap.getBoundingClientRect().top + tinggiKepala + 1;
    let lo = 0; let hi = rows.length - 1; let hasil = 0;
    while (lo <= hi) {
      const tengah = (lo + hi) >> 1;
      if (rows[tengah].getBoundingClientRect().bottom >= acuan) { hasil = tengah; hi = tengah - 1; }
      else lo = tengah + 1;
    }
    const halaman = Math.min(Math.ceil(S.baris.length / SPPD_PAGE_SIZE), Math.floor(hasil / SPPD_PAGE_SIZE) + 1);
    if (halaman !== S.halaman) { S.halaman = halaman; renderPagerSppd(S.baris.length); }
    else labelPagerSppd(S.baris.length, halaman);
  }

  function jadwalkanPagerSppd() {
    if (jadwalPagerSppd) return;
    jadwalPagerSppd = requestAnimationFrame(() => { jadwalPagerSppd = 0; syncPagerSppd(); });
  }

  function pasangPagerSppd() {
    const wrap = document.querySelector('#panel-persediaan.sp-sppd .sp-sheet-wrap');
    if (wrap && !wrap.dataset.pagerBound) {
      wrap.dataset.pagerBound = '1';
      wrap.addEventListener('scroll', jadwalkanPagerSppd, { passive: true });
    }
  }

  function segarkanTurunan(i) {
    const rec = S.baris[i];
    if (!rec) return;
    const t = (sel) => document.querySelector(`#sp-tabel-sppd ${sel}`);
    const hari = t(`[data-baca="hariNama"][data-i="${i}"]`);
    if (hari) hari.textContent = namaHari(rec.tanggalBuat) || '—';
    const lama = t(`[data-baca="lama"][data-i="${i}"]`);
    if (lama) lama.textContent = hitungHari(rec.berangkat, rec.kembali) || '—';
    const kotor = t(`[data-baca="kotor"][data-i="${i}"]`);
    if (kotor) kotor.textContent = rupiah(angka(rec.tarif) * hitungHari(rec.berangkat, rec.kembali));

    const inp = t(`[data-k="nomor"][data-i="${i}"]`);
    if (inp) {
      const usulBaru = nomorUntuk(rec);
      const belumDisentuh = !rec._usulLama || teks(inp.value) === teks(rec._usulLama);
      if (belumDisentuh) inp.value = usulBaru;
      rec._usulLama = usulBaru;
    }
  }

  function isiDariPegawai(rec, i) {
    const p = S.pegawai[Number(rec._pilihPegawai)];
    if (!p) return;
    rec.nama = p.nama; rec.nip = p.nip;
    rec.pangkatGolongan = p.pangkatGolongan || p.golongan || '';
    rec.jabatan = p.jabatan || '';
    const t = (sel, nilai) => { const el = document.querySelector(`#sp-tabel-sppd ${sel}`); if (el) el.value = nilai; };
    t(`[data-k="nip"][data-i="${i}"]`, rec.nip);
    t(`[data-k="pangkatGolongan"][data-i="${i}"]`, rec.pangkatGolongan);
    t(`[data-k="jabatan"][data-i="${i}"]`, rec.jabatan);
  }

  function isiMaksudDariKode(rec, i) {
    const maksud = maksudDariKode(rec.kodeKegiatan);
    if (!maksud) return;
    rec.maksud = maksud;
    const el = document.querySelector(`#sp-tabel-sppd [data-k="maksud"][data-i="${i}"]`);
    if (el) el.value = rec.maksud;
  }

  function pasangKejadianTabel() {
    const tabel = $('#sp-tabel-sppd');
    if (!tabel || tabel.dataset.kejadian) return;
    tabel.dataset.kejadian = '1';

    tabel.addEventListener('input', (ev) => {
      const el = ev.target;
      const i = Number(el.dataset.i);
      const k = el.dataset.k;
      if (!Number.isInteger(i) || !k || !S.baris[i]) return;
      const rec = S.baris[i];
      if (k === 'nama' && el.tagName === 'SELECT') rec._pilihPegawai = el.value;
      else if (k === 'tarif' || k === 'pph23') rec[k] = angka(el.value);
      else if (el.classList.contains('sp-tanggal-picker')) {
        rec[k] = iso(el.value);
        /* Tanggal Buat adalah tanggal acuan pada template. Perubahan ini
           otomatis mengubah tanggal berangkat dan kembali agar hasil cetak
           tidak mencampur tanggal baru dengan tanggal BKU lama. */
        if (k === 'tanggalBuat' && rec[k]) {
          rec.berangkat = rec[k];
          rec.kembali = rec[k];
          ['berangkat', 'kembali'].forEach((kolom) => {
            const picker = document.querySelector(`#sp-tabel-sppd [data-k="${kolom}"][data-i="${i}"]`);
            const label = picker?.closest('.sp-tanggal-cell')?.querySelector('.sp-tanggal-label');
            if (picker) picker.value = rec[k];
            if (label) label.textContent = tampilanTanggal(rec[k]);
          });
        }
        const label = el.closest('.sp-tanggal-cell')?.querySelector('.sp-tanggal-label');
        if (label) label.textContent = tampilanTanggal(rec[k]);
      } else rec[k] = el.value;
      segarkanTurunan(i);
    });

    tabel.addEventListener('change', (ev) => {
      const el = ev.target;
      const i = Number(el.dataset.i);
      const k = el.dataset.k;
      if (!Number.isInteger(i) || !k || !S.baris[i]) return;
      if (k === 'nama' && el.tagName === 'SELECT') { isiDariPegawai(S.baris[i], i); segarkanTurunan(i); }
      else if (k === 'kodeKegiatan') { isiMaksudDariKode(S.baris[i], i); segarkanTurunan(i); }
      else segarkanTurunan(i);
    });

    tabel.addEventListener('click', (ev) => {
      const label = ev.target.closest('.sp-tanggal-label');
      if (label) {
        const picker = label.closest('.sp-tanggal-cell')?.querySelector('.sp-tanggal-picker');
        if (picker && typeof picker.showPicker === 'function') {
          try { picker.showPicker(); } catch (_) { picker.focus(); }
        } else if (picker) picker.focus();
        return;
      }
      const b = ev.target.closest('[data-hapus]');
      if (b) kosongkanBaris(Number(b.dataset.hapus));
    });

    tabel.addEventListener('focusin', (ev) => {
      const i = Number(ev.target.dataset && ev.target.dataset.i);
      if (Number.isInteger(i)) S.aktif = i;
    });
  }

  /** Baris datang dari BKU, jadi "×" hanya MENGOSONGKAN isian manusia — bukan menghapus data SPPD. */
  async function kosongkanBaris(i) {
    const rec = S.baris[i];
    if (!rec) return;
    if (!rec.id) { APP.toast('Baris ini belum disimpan, isiannya sudah kosong.'); return; }
    try {
      await api('/api/sppd/hapus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: rec.id }) });
      await muatTersimpan();
      renderSemua();
      APP.toast('Isian SPPD untuk baris ini dihapus.');
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  function renderSemua() {
    bangunBaris();
    renderTabel();
  }

  /**
   * Identitas sekolah yang dikirim ke server. `kabupaten` WAJIB ikut — Surat Tugas
   * menulis "Kepala SPF … Kabupaten Subang", dan sebelum ini kolom itu kosong.
   * `namaBendahara`/`nipBendahara` ikut supaya blok tanda tangan Daftar Penerima utuh.
   */
  function identitasKirim() {
    const i = S.identitas || {};
    const m = metaAplikasi();
    return {
      nama: i.namaSekolah || m.namaSekolah || '', npsn: S.npsn, alamat: i.alamat || m.alamat || '',
      kecamatan: i.kecamatan || m.kecamatan || '', kabupaten: i.kabupaten || m.kabupaten || '',
      namaKepala: i.namaKepala || '', nipKepala: i.nipKepala || '',
      namaBendahara: i.namaBendahara || '', nipBendahara: i.nipBendahara || ''
    };
  }

  function payloadBaris(b) {
    return {
      id: b.id || undefined,
      butir: {
        tanggalBuat: b.tanggalBuat, nama: b.nama, nip: b.nip,
        pangkatGolongan: b.pangkatGolongan, jabatan: b.jabatan, maksud: b.maksud,
        tempatTujuan: b.tempatTujuan, waktu: b.waktu,
        /* Template asli mengisi Tanggal Berangkat dan Tanggal Kembali dari
           Tanggal Buat. Kirim sumber tunggal ini agar preview/simpan tidak
           membawa tanggal BKU lama yang masih ada di record. */
        tanggalBerangkat: b.tanggalBuat, tanggalKembali: b.tanggalBuat,
        kodeKegiatan: b.kodeKegiatan, kodeRekening: b.kodeRekening, noBukti: b.noBukti,
        tarif: String(angka(b.tarif)), pph23: String(angka(b.pph23))
      },
      identitas: identitasKirim(),
      nomorManual: nomorManualBaris(b)
    };
  }

  async function simpanSemua() {
    const siap = S.baris.filter(b => teks(b.nama) && iso(b.tanggalBuat) && up(b.kodeKegiatan));
    const lewat = S.baris.length - siap.length;
    if (!siap.length) {
      APP.toast('Belum ada baris yang bisa disimpan — pilih dulu Pegawai-nya (butuh pegawai dan kode kegiatan).', true);
      return;
    }
    const tombol = $('#sp-simpan');
    if (tombol) tombol.disabled = true;
    let tersimpan = 0; let gagal = 0;
    try {
      for (const b of siap) {
        try {
          const j = await api('/api/sppd/simpan', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadBaris(b))
          });
          b.id = j.surat.id;
          b.nomor = j.surat.nomor;
          tersimpan += 1;
        } catch (e) { gagal += 1; APP.toast(b.nama + ': ' + pesanGalat(e), true); }
      }
      await muatDaftar();
      await muatTersimpan();
      renderSemua();
      APP.toast(tersimpan + ' baris tersimpan' + (lewat ? ', ' + lewat + ' baris dilewati (belum dipilih pegawainya)' : '') + (gagal ? ', ' + gagal + ' gagal' : '.'));
    } finally {
      if (tombol) tombol.disabled = false;
    }
  }

  /* ── modal: daftar pegawai ───────────────────────────────────────────────── */
  function bukaModalPegawai() {
    const barisPegawai = (p, i) => [
      `<tr data-i="${i}">`,
      `<td><input class="sp-peg-nama" value="${esc(p.nama || '')}"${p.sumber === 'profil' ? ' readonly title="dari profil sekolah"' : ''}></td>`,
      `<td><input class="sp-peg-nip" value="${esc(p.nip || '')}"${p.sumber === 'profil' ? ' readonly' : ''}></td>`,
      `<td><input class="sp-peg-gol" value="${esc(p.pangkatGolongan || p.golongan || '')}"></td>`,
      `<td><input class="sp-peg-jab" value="${esc(p.jabatan || '')}"></td>`,
      `<td style="text-align:center;width:40px">${p.sumber === 'profil'
        ? '<span class="sp-nomor-teks">profil</span>'
        : '<button type="button" class="sp-baris-hapus sp-peg-hapus">&times;</button>'}</td>`,
      '</tr>'
    ].join('');

    const kepalaAda = Boolean(teks((S.identitas || {}).namaKepala));
    const bendaharaAda = Boolean(teks((S.identitas || {}).namaBendahara));

    bukaModal('Daftar pegawai', [
      (!kepalaAda || !bendaharaAda)
        ? '<p class="sp-catatan" style="color:var(--ink)"><b>Lengkapi dulu:</b> profil sekolah belum memuat '
          + [!kepalaAda ? 'nama Kepala Sekolah' : '', !bendaharaAda ? 'nama Bendahara' : ''].filter(Boolean).join(' dan ')
          + '. Keduanya otomatis ikut ke daftar ini — isi di <b>Pengaturan → Profil Sekolah</b>, atau tambahkan manual di bawah.</p>'
        : '',
      '<p class="sp-catatan"><b>ISI DATA PEGAWAI DULU</b></p>',
      '<table class="sp-tabel" id="sp-tabel-pegawai">',
      '<thead><tr><th>Nama</th><th>NIP</th><th>Pangkat/Golongan</th><th>Jabatan</th><th></th></tr></thead>',
      '<tbody>' + S.pegawai.map(barisPegawai).join('') + '</tbody>',
      '</table>',
      /* Permintaan pemilik 2026-12-02: HANYA tombol ini yang dikunci untuk akun FREE.
       * Tombolnya tetap bisa ditekan — sekali tekan, halaman paket PRO terbuka, karena
       * tombol mati tanpa penjelasan terbaca sebagai aplikasi rusak. */
      '<div class="sp-aksi" style="margin-top:10px;align-items:center;gap:10px">'
        + (bolehTambahPegawai()
          ? '<button type="button" class="kp-mini-btn" id="sp-peg-tambah">+ Tambah baris</button>'
          : '<button type="button" class="kp-mini-btn sp-terkunci" id="sp-peg-tambah" aria-disabled="true">'
            + '+ Tambah baris <span class="sp-lencana-pro">PRO</span></button>'
            + '<span class="sp-catatan" style="margin:0">Menambah pegawai baru khusus paket PRO. '
            + 'Pegawai dari profil sekolah tetap tampil dan bisa disunting.</span>')
        + '</div>'
    ].join(''), { aksi: 'Simpan daftar pegawai', onAksi: simpanPegawai });

    /* Baris baru dan tombol hapus TIDAK diikat satu per satu di sini. Satu pendengar
     * delegasi di dalam modal (dipasang sekali saat modal dibuat) yang mengurus
     * keduanya — dulu tiap baris mengikat pendengarnya sendiri, dan itu yang membuat
     * tombol berhenti bekerja begitu isi modal digambar ulang. */
  }

  /** Apakah akun ini boleh menambah baris pegawai (khusus PRO). */
  function bolehTambahPegawai() {
    try {
      return Boolean(window.bospPro && window.bospPro.aktif());
    } catch (_) { return false; }
  }

  /** Satu baris pegawai kosong. Dipakai tombol "+ Tambah baris". */
  function tambahBarisPegawai() {
    const tbody = document.querySelector('#sp-tabel-pegawai tbody');
    if (!tbody) return;
    if (!bolehTambahPegawai()) {
      APP.toast((window.bospPro && typeof window.bospPro.pesan === 'function')
        ? window.bospPro.pesan() : 'Menambah pegawai khusus paket PRO.', true);
      try { if (window.bospPro) window.bospPro.minta(); } catch (_) { /* abaikan */ }
      return;
    }
    const tr = document.createElement('tr');
    tr.innerHTML = '<td><input class="sp-peg-nama"></td><td><input class="sp-peg-nip"></td>'
      + '<td><input class="sp-peg-gol"></td><td><input class="sp-peg-jab"></td>'
      + '<td style="text-align:center"><button type="button" class="sp-baris-hapus sp-peg-hapus">&times;</button></td>';
    tbody.appendChild(tr);
    const input = tr.querySelector('input');
    if (input) input.focus();
  }

  async function simpanPegawai() {
    const tbody = document.querySelector('#sp-tabel-pegawai tbody');
    if (!tbody) return;
    const daftar = [...tbody.querySelectorAll('tr')].map(tr => ({
      nama: tr.querySelector('.sp-peg-nama').value,
      nip: tr.querySelector('.sp-peg-nip').value,
      pangkatGolongan: tr.querySelector('.sp-peg-gol').value,
      jabatan: tr.querySelector('.sp-peg-jab').value
    }));
    try {
      /* `profil` ikut dikirim supaya server tahu baris mana yang berasal dari profil
       * sekolah (Kepala & Bendahara). Tanpa itu, server tidak bisa membedakan
       * "menyunting pegawai yang sudah ada" dari "menambah pegawai baru". */
      const j = await api('/api/sppd/pegawai/simpan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pegawai: daftar, profil: identitasKirim() })
      });
      APP.toast(j.jumlah + ' pegawai tersimpan' + (j.dilewati ? ', ' + j.dilewati + ' baris kosong dilewati.' : '.'));
      await muatPegawai();
      tutupModal();
      renderTabel();
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  /* ── dokumen (di balik tombol Review) ────────────────────────────────────── */
  function kop() {
    const i = S.identitas || {};
    // Dibaca saat render (bukan saat boot) supaya meta sekolah yang baru siap belakangan
    // tetap terpakai — lihat catatan di kabupatenSekolah().
    const kab = kabupatenSekolah();
    const namaSekolah = teks(i.namaSekolah) || teks(metaAplikasi().namaSekolah);
    const alamat = teks(i.alamat) || teks(metaAplikasi().alamat);
    // Logo SEKOLAH (unggahan sekolah) tampil di KANAN. Logo kiri adalah logo
    // KABUPATEN dari berkas acuan `APLIKASI SPPD 5.2 2025.xlsm` (xl/media/image3.jpeg),
    // bukan logo sekolah — sebelumnya keduanya tertukar dan kop jadi berbeda dari acuan.
    const logoKanan = S.logoAda
      ? '<img class="sp-logo-kanan" src="/api/kwitansi/logo?t=' + esc(S.logoUrl) + '" alt="Logo sekolah"'
        + ' onerror="this.style.display=\'none\'">'
      : '';
    return [
      '<div class="sp-kop">',
      '<img class="sp-logo-kiri" src="/assets/images/logo-kabupaten.jpg" alt="Logo kabupaten">',
      '<div class="sp-kop-teks">',
      // `trim()` penting: tanpa itu spasi sisa setelah "KABUPATEN" membuat baris ini
      // terbelah dua saat nama kabupaten belum terisi.
      '<div class="k1">' + esc(('PEMERINTAH DAERAH KABUPATEN ' + up(kab)).trim()) + '</div>',
      '<div class="k2">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>',
      '<div class="k1">SATUAN PENDIDIKAN FORMAL</div>',
      '<div class="k3">' + esc(up(namaSekolah)) + '</div>',
      '<div class="k4">' + esc(alamat) + '</div>',
      '</div>',
      logoKanan,
      '</div>',
      '<div class="sp-kop-garis"></div>'
    ].join('');
  }

  /* ── alat dokumen: tanggal, uang, uraian rekening ────────────────────────── */

  /** `12-08-2024` — meniru sel `O26`/`O27` pada berkas acuan. */
  function tglPendek(nilai) {
    const t = iso(nilai);
    return t ? t.slice(8, 10) + '-' + t.slice(5, 7) + '-' + t.slice(0, 4) : '';
  }

  /** `12 Agustus 2024` — meniru `TEXT(...,"dd mmmm yyyy")` pada berkas acuan. */
  function tglPanjang(nilai) {
    const t = iso(nilai);
    if (!t) return '';
    return (+t.slice(8, 10)) + ' ' + NAMA_BULAN[+t.slice(5, 7) - 1] + ' ' + t.slice(0, 4);
  }

  /** `Rp 95.000` seperti kolom uang pada berkas acuan. */
  const rupiahRp = (n) => 'Rp ' + rupiah(n);

  /** Uraian "Rincian Objek" dari daftar kode rekening (mis. `5.1.02.04.01.0003`). */
  function uraianRekening(kode) {
    const k = up(kode);
    if (!k) return '';
    const ketemu = (S.referensi.rekening || []).find(x => up(x.kode) === k);
    return ketemu ? teks(ketemu.uraian) : '';
  }

  /**
   * Nama kecamatan TANPA awalan "Kec."/"Kecamatan"/"Kab." — berkas acuan menulis
   * "Purwadadi, 12 Agustus 2024", padahal profil sekolah menyimpan "Kec. Purwadadi".
   */
  /** Meta sekolah yang sudah dimuat aplikasi — CADANGAN, bukan sumber utama. */
  function metaAplikasi() {
    try { return (APP.metaSekolah && APP.metaSekolah()) || {}; } catch (_) { return {}; }
  }

  /**
   * Kabupaten untuk baris pertama kop. Dibaca SAAT RENDER, bukan saat boot: ketika
   * halaman baru dimuat, meta sekolah sering belum siap, sehingga
   * `S.identitas.kabupaten` berisi kosong dan kop sempat berbunyi
   * "PEMERINTAH DAERAH KABUPATEN" saja — terbukti pada uji cetak.
   */
  function kabupatenSekolah() {
    return teks((S.identitas || {}).kabupaten) || teks(metaAplikasi().kabupaten);
  }

  function namaKec() {
    const i = S.identitas || {};
    return teks(i.kecamatan || metaAplikasi().kecamatan).replace(/^(kecamatan|kec\.?|kabupaten|kab\.?)\s+/i, '');
  }

  /** Satu baris label + titik dua, sama seperti blok label pada berkas acuan. */
  const selLabel = (k, v) => '<tr><td class="k">' + k + '</td><td class="t">:</td><td>' + v + '</td></tr>';

  /**
   * DOKUMEN 1 — SURAT PERINTAH PERJALANAN DINAS.
   * Susunannya meniru sel `Cetak SPPD!B10`–`C59` berkas acuan: baris 1.–9. di dalam
   * kotak, "Coret yang tidak perlu", blok "Dikeluarkan di" di kanan, tabel perjalanan
   * I/II, lalu catatan PERHATIAN.
   */
  function lembarSppd(d) {
    const s = d.surat; const i = d.identitas;
    const sekolah = namaSekolahIsi(i.nama || '');
    const lama = Math.max(1, Number(d.lama && d.lama.hari) || 1);
    const baris = (no, label, nilai) => '<tr><td class="no">' + no + '</td><td class="lbl">' + label
      + '</td><td class="v">' + (nilai || '') + '</td></tr>';
    /**
     * Kelompok sub-butir (3a-c, 6a-b, 7a-c, 8a-b): kolom NOMOR satu sel gabungan
     * tegak (rowspan) supaya angka kelompok muncul sekali, sedangkan kolom LABEL
     * dan NILAI memakai SATU BARIS PER SUB-BUTIR (masing-masing <tr> sendiri)
     * sehingga tiap label duduk sebaris dengan nilainya — persis acuan: pasangan
     * 3a di 91,67 mm, 3b di 103,59 mm, 3c di 108,89 mm (CETAK SPPD di excel.pdf).
     * Garis dalam antar sub-butir dibuang dari kedua sisi (sp-gb/sp-gt) pada kolom
     * label MAUPUN nilai — di acuan pita itu polos seluruh lebar.
     * Lihat catatan .sp-gb/.sp-gt di pasangGaya().
     * sekaligus, dan tidak bisa dikembalikan oleh aturan garis mana pun.
     */
    const kelompok = (no, butir, nilai) => {
      const n = butir.length;
      /* SATU BARIS PER SUB-BUTIR: tiap butir punya <tr> sendiri, jadi label dan
         nilainya duduk di baris yang sama dan tidak ada teks yang menunggu teks
         lain. Kolom NOMOR tetap satu sel gabungan tegak (rowspan). */
      let h = '';
      for (let k = 0; k < n; k++) {
        const klsL = 'lbl' + (k < n - 1 ? ' sp-gb' : '') + (k > 0 ? ' sp-gt' : '');
        const klsV = 'v' + (k < n - 1 ? ' sp-gb' : '') + (k > 0 ? ' sp-gt' : '');
        h += '<tr>'
          + (k === 0 ? '<td class="no" rowspan="' + n + '">' + (no || '') + '</td>' : '')
          + '<td class="' + klsL + '">' + (butir[k] || '') + '</td>'
          + '<td class="' + klsV + '">' + (nilai[k] || '') + '</td></tr>';
      }
      return h;
    };
    /** Sub-butir a./b./c. — nomornya di kolom sendiri supaya baris lanjutan rata. */
    const sub = (n, teks) => '<div class="sp-a"><span class="n">' + n
      + '.</span><span class="isi">' + teks + '</span></div>';
    const ttdNama = '<div class="sp-nama-ttd">' + esc(i.namaKepala || '') + '</div><div>NIP. ' + esc(i.nipKepala || '') + '</div>';

    return [
      '<div class="sp-lembar sp-hal-sppd">', kop(),
      '<div class="sp-badan">',
      '<table class="sp-tbl sp-kepala-sppd">',
      selLabel('Nomor', esc(s.nomor || '')),
      selLabel('Lembar ke', '1'),
      '</table>',
      // margin 10pt/1pt: acuan hanya 21,8mm dari "Lembar ke" ke baris 1. (bukan .sp-judul
      // bawaan, karena Laporan memakai bawaan itu dan posisinya sudah persis.)
      '<div class="sp-judul" style="margin:10pt 0 1pt"><div class="j1">SURAT PERINTAH PERJALANAN DINAS</div>'
        + '<div class="j2">(SPPD)</div></div>',
      '<table class="sp-borang">',
      baris('1.', 'Pejabat yang memberi perintah', 'KSPF ' + esc(sekolah)),
      // Sel kanan memuat NAMA dan, di baris bawahnya, NIP-nya. Hanya nomornya —
      // tanpa kata "NIP" di depan, sesuai permintaan pemilik.
      baris('2.', 'Nama / NIP pegawai yang diberi perintah',
        '<b>' + esc(s.pegawai.nama) + '</b>'
        + (teks(s.pegawai.nip) ? '<br>' + esc(s.pegawai.nip) : '')),
      // Pemenggalan baris ini DISENGAJA: di acuan teksnya memang dua baris terpisah
      // (D17 = "Jabatan & Gol Ruang Gaji menurut ", D18 = "PP No. 6 Tahun 1997"),
      // jadi baris kedua rata di bawah kata "Jabatan" dan tidak ikut lebar sel.
      kelompok('3.',
        [sub('a', 'Jabatan &amp; Gol Ruang Gaji menurut<br>PP No. 6 Tahun 1997'),
          sub('b', 'Jabatan / Instansi'),
          sub('c', 'Tingkat Biaya Perjalanan Dinas')],
        [esc(s.pegawai.pangkatGolongan), esc(s.pegawai.jabatan), 'Anggaran BOS']),
      baris('4.', 'Maksud perjalanan dinas', esc(s.maksud)),
      baris('5.', 'Alat angkut yang dipergunakan', 'Kendaraan Pribadi'),
      kelompok('6.',
        [sub('a', 'Tempat berangkat'), sub('b', 'Tempat tujuan')],
        ['a. ' + esc(sekolah), 'b. ' + esc(s.tempatTujuan)]),
      kelompok('7.',
        [sub('a', 'Lamanya perjalanan dinas'), sub('b', 'Tanggal berangkat'),
          sub('c', 'Tanggal harus kembali')],
        // acuan menulis "b.  12-08-2024" dengan DUA spasi (label di sel N26, tanggal di O26)
        ['a. ' + esc(String(lama)) + ' hari', 'b.&nbsp; ' + esc(tglPendek(s.berangkat)),
          'c.&nbsp; ' + esc(tglPendek(s.kembali))]),
      // "8. Pembebanan Anggaran" satu sel dengan sub-butir a/b (acuan: pita
      // 155,40-173,60 mm polos, tiga baris teks di dalamnya).
      kelompok('8.',
        ['Pembebanan Anggaran', sub('a', 'Instansi'), sub('b', 'Mata Anggaran')],
        ['', 'a. ' + esc(sekolah), 'b. 5.2.2.15.01']),
      baris('9.', 'Kerangan lain-lain', 'Lihat Lembar berikutnya'),
      '</table>',
      '<p class="sp-coret">Coret yang tidak perlu</p>',
      '<div class="sp-keluar">',
      '  <table class="sp-tbl">',
      selLabel('Dikeluarkan di', esc(namaKec())),
      selLabel('Pada tanggal', esc(tglPanjang(s.tanggalBuat))),
      '  </table>',
      '  <div class="garis">KSPF ' + esc(sekolah) + '</div>',
      '  <div class="sp-ruang-ttd"></div>',
      '  ' + ttdNama,
      '</div>',
      '<table class="sp-perjalanan">',
      '  <tr><td class="rom">I</td>',
      '    <td><div>Berangkat</div><div>Dari ' + esc(sekolah) + '</div>'
        + '<div>Pada Tanggal ' + esc(tglPanjang(s.berangkat)) + '</div>'
        + '<div class="sp-ruang-ttd"></div>' + ttdNama + '</td>',
      '    <td><div>Tiba di</div><div>' + esc(s.tempatTujuan) + '</div>'
        + '<div>Tanggal ' + esc(tglPanjang(s.berangkat)) + '</div>'
        + '<div class="sp-ruang-ttd"></div>'
        + '<div>&hellip;...................................</div><div>NIP.</div></td></tr>',
      '  <tr><td class="rom">II</td>',
      '    <td><div>Tiba di ' + esc(sekolah) + '</div><div>( Tempat Kedudukan )</div>'
        + '<div>Tanggal ' + esc(tglPanjang(s.kembali)) + '</div>'
        + '<div class="sp-ruang-ttd"></div>' + ttdNama + '</td>',
      '    <td></td></tr>',
      '</table>',
      // DIV, bukan P. Paragraf (P) diatur `orphans: 2` oleh peramban: kalau tinggal satu
      // baris yang muat, SELURUH paragraf dipindah ke halaman berikutnya — itu sebab
      // catatan ini berulang kali terlempar jadi halaman tersendiri. DIV tidak kena
      // aturan itu sehingga tetap tinggal di kaki halaman.
      '<div class="sp-perhatian"><span class="sp-perhatian-kepala">PERHATIAN :</span> Pejabat yang berwenang '
        + 'memberi SPPD Pegawai yang melakukan Perjalanan Dinas para Pejabat yang menyerahkan tanggal '
        + 'tiba serta Bendaharawan bertanggungjawab berdasarkan peraturan &ndash; peraturan keuangan '
        + 'Negara apabila Negara menderita kerugian akibat kesalahan.</div>',
      '</div>',
      '</div>'
    ].join('');
  }

  /**
   * DOKUMEN 2 — SURAT TUGAS.
   * Meniru `Cetak SPPD!A63`–`P107`: judul berjarak huruf, satu kalimat penugasan,
   * blok Nama/NIP/Jabatan, kalimat "Untuk … Pada :" + Hari/Tanggal/Waktu/Tempat,
   * penutup, lalu blok tanda tangan di kanan.
   */
  function lembarSuratTugas(d) {
    const s = d.surat; const i = d.identitas;
    const sekolah = i.nama || '';
    return [
      '<div class="sp-lembar sp-hal-st">', kop(),
      '<div class="sp-badan">',
      // margin 26pt: acuan menaruh judul 23,1mm di bawah baris alamat kop
      '<div class="sp-judul" style="margin-top:26pt"><div class="j1 j1-besar sp-renggang">SURAT TUGAS</div></div>',
      '<div class="sp-judul" style="margin-top:0"><div class="j2">NOMOR : ' + esc(s.nomor || '') + '</div></div>',
      '<p class="sp-st-isi">Yang Bertandatangan Kepala SPF ' + esc(sekolah) + ' Kabupaten '
        + esc(i.kabupaten || '') + ' Menugaskan Kepada:</p>',
      '<table class="sp-tbl sp-st-field">',
      selLabel('Nama', '<b>' + esc(s.pegawai.nama) + '</b>'),
      selLabel('NIP', esc(s.pegawai.nip)),
      selLabel('Jabatan', esc(s.pegawai.jabatan)),
      '</table>',
      '<p class="sp-st-isi">Untuk&nbsp;&nbsp;' + esc(s.maksud) + ' Pada :</p>',
      '<table class="sp-tbl sp-st-field">',
      selLabel('Hari', esc(s.hariNama)),
      selLabel('Tanggal', esc(tglPanjang(s.tanggalBuat))),
      selLabel('Waktu', esc(s.waktu)),
      selLabel('Tempat', esc(s.tempatTujuan)),
      '</table>',
      '<p class="sp-st-isi" style="margin-top:16pt">Demikian&nbsp; untuk&nbsp; dilaksanakan&nbsp; dengan&nbsp; penuh&nbsp; '
        + 'rasa&nbsp; tanggung&nbsp; jawab&nbsp; dan&nbsp; segera&nbsp; memberi&nbsp; laporannya.</p>',
      '<div class="sp-ttd-kanan">',
      '  <div>' + esc(namaKec()) + ', ' + esc(tglPanjang(s.tanggalBuat)) + '</div>',
      '  <div class="sp-ttd-kepala">Kepala SPF ' + esc(sekolah) + '</div>',
      '  <div class="sp-ruang-ttd-st"></div>',
      '  <div class="sp-nama-ttd">' + esc(i.namaKepala || '') + '</div>',
      '  <div>NIP. ' + esc(i.nipKepala || '') + '</div>',
      '</div>',
      '</div>',
      '</div>'
    ].join('');
  }

  /**
   * DOKUMEN 3 — LAPORAN PERJALANAN DINAS.
   * Meniru `Cetak SPPD!A124`–`Q175`. Bagian "URAIAN HASIL PERJALANAN DINAS" di berkas
   * acuan memang berupa garis-garis kosong untuk ditulis tangan, jadi di sini pun
   * disediakan 6 garis tiap butir (1., 2., 3.) — bukan teks contoh.
   */
  function lembarLaporan(d) {
    const s = d.surat; const i = d.identitas;
    const sekolah = i.nama || '';
    const tahun = (iso(s.tanggalBuat) || iso(s.berangkat) || '').slice(0, 4);
    const butir = (no, k, v) => '<tr><td class="no">' + no + '</td><td class="k">' + k + '</td><td class="t">:</td><td>' + v + '</td></tr>';
    const ruang = (no) => {
      let isi = '<div class="sp-garis-isi"><span class="nomor">' + no + '</span></div>';
      for (let n = 0; n < 5; n += 1) isi += '<div class="sp-garis-isi"></div>';
      return '<div class="sp-uraian-butir">' + isi + '</div>';
    };
    return [
      '<div class="sp-lembar sp-hal-lap">',
      '<div class="sp-badan">',
      // judul 11pt tebal berjarak huruf tanpa garis bawah; "TAHUN" tebal TANPA jarak huruf
      '<div class="sp-judul"><div class="j1 j1-lap sp-renggang" style="letter-spacing:.2em">LAPORAN PERJALANAN DINAS</div>',
      '<div class="j2" style="font-weight:700">TAHUN ' + esc(tahun) + '</div></div>',
      '<table class="sp-tbl sp-lap-kepala" style="margin-top:14pt">',
      // label tebal: di acuan keduanya memakai F2 (tebal), bukan F1
      selLabel('<b>Kepada Yth.</b>', 'Kepala SPF ' + esc(sekolah)),
      selLabel('<b>Dasar</b>', 'Surat Perintah Perjalanan Dinas Nomor: ' + esc(s.nomor || '')),
      '</table>',
      '<p class="sp-renggang" style="margin:20pt 0 0">LAPORAN HASIL PELAKSANAAN TUGAS:</p>',
      '<table class="sp-tbl sp-lap-butir">',
      butir('1.', 'Tujuan perjalanan', esc(s.maksud)),
      butir('2.', 'Tempat tujuan', esc(s.tempatTujuan)),
      butir('3.', 'Pada Hari dan tanggal', esc(tglPanjang(s.tanggalBuat))),
      butir('4.', 'Nama Petugas', esc(s.pegawai.nama)),
      '</table>',
      '<p class="sp-renggang" style="margin:47pt 0 0">URAIAN HASIL PERJALANAN DINAS:</p>',
      ruang('1.'), ruang('2.'), ruang('3.'),
      '<div class="sp-ttd-kanan">',
      '  <div>' + esc(namaKec()) + ',&nbsp; ' + esc(tglPanjang(s.tanggalBuat)) + '</div>',
      '  <div>Yang melaksanakan tugas</div>',
      '  <div class="sp-ruang-ttd-lap"></div>',
      '  <div class="sp-nama-ttd">' + esc(s.pegawai.nama) + '</div>',
      '  <div>NIP: ' + esc(s.pegawai.nip) + '</div>',
      '</div>',
      '</div>',
      '</div>'
    ].join('');
  }

  /**
   * DOKUMEN 4 — DAFTAR PENERIMA UANG HARIAN PERJALANAN DINAS.
   * Meniru lembar `Daftar Penerima SPPD` berkas acuan: judul, Rincian Objek / Kode
   * Rekening / Nomor Bukti, tabel 11 kolom + baris JUMLAH, lalu dua blok tanda tangan
   * (KSPF "Setuju Bayar," dan Bendahara "Lunas Bayar Tgl.").
   * Lambang batas kertas A4 mendatar dipakai di acuan; di sini tetap satu blok yang
   * bisa dicetak mendatar sendiri.
   */
  function lembarPenerima(p) {
    const i = S.identitas || {};
    const j = p.jumlah || {};
    const surat = (p.surat && p.surat[0]) || {};
    const baris = p.baris || [];
    const sekolah = i.namaSekolah || '';
    const kodeRek = teks(surat.kodeRekening) || '5.1.02.04.01.0003';
    const rincian = uraianRekening(kodeRek) || 'Belanja Perjalanan Dinas Dalam Kota / Dalam Daerah';
    /* Satu nomor surat bisa menaungi beberapa penerima. Label Nomor Bukti
       cukup menampilkan setiap nomor surat satu kali. */
    const bukti = [...new Set(baris.map(b => teks(b.noBukti)).filter(Boolean))];
    const tanggal = tglPanjang(surat.tanggalBuat || surat.berangkat);
    const totalTarif = baris.reduce((n, b) => n + (Number(b.tarif) || 0), 0);
    const uang = (n) => rupiahRp(n);

    const isiBaris = baris.map((b, n) => [
      '<tr>',
      '<td class="c">' + (n + 1) + '</td>',
      '<td>' + esc(b.nama) + '</td>',
      '<td>' + esc(b.nip || '-') + '</td>',
      '<td>' + esc(b.jabatan || '-') + '</td>',
      '<td class="c">' + b.volumeHari + '</td>',
      '<td class="c">' + b.volumeUnit + '</td>',
      '<td class="n">' + uang(b.tarif) + '</td>',
      '<td class="n">' + uang(b.kotor) + '</td>',
      '<td class="n">' + (Number(b.pph23) ? uang(b.pph23) : '') + '</td>',
      '<td class="n">' + uang(b.penerimaan) + '</td>',
      '<td></td>',
      '</tr>'
    ].join('')).join('');

    return [
      '<div class="sp-lembar sp-lanskap">',
      '<div class="sp-judul"><div class="j1">DAFTAR PENERIMA UANG HARIAN PERJALANAN DINAS</div>',
      '<div class="j2">BANTUAN OPERASIONAL SEKOLAH (BOS) ' + esc(up(sekolah)) + '</div></div>',
      '<table class="sp-tbl sp-pen-kepala" style="margin-top:16pt">',
      selLabel('Rincian Objek', esc(rincian) + (teks(surat.maksud) ? '<br>' + esc(surat.maksud) : '')),
      selLabel('Kode Rekening', esc(kodeRek)),
      selLabel('Nomor Bukti', esc(bukti.length ? bukti.join(', ') : teks(surat.noBukti))),
      '</table>',
      '<table class="sp-penerima" style="margin-top:14pt">',
      /* lebar kolom disalin dari berkas acuan (A11:K11) supaya pecah barisnya sama */
      '<colgroup><col style="width:3.9%"><col style="width:17.0%"><col style="width:14.0%"><col style="width:11.1%">',
      '<col style="width:6.7%"><col style="width:6.5%"><col style="width:10.0%"><col style="width:10.0%">',
      '<col style="width:5.5%"><col style="width:10.0%"><col style="width:5.3%"></colgroup>',
      '<thead>',
      '<tr>',
      '<th rowspan="2">NO</th><th rowspan="2">NAMA</th><th rowspan="2">NIP</th><th rowspan="2">JABATAN</th>',
      '<th>VOLUME</th><th>VOLUME</th>',
       '<th rowspan="2">JUMLAH<br>HARGA<br>SATUAN</th><th rowspan="2" class="kolom-kotor">JUMLAH<br>KOTOR</th>',
       '<th rowspan="2">PPH<br>23*)</th><th rowspan="2" class="kolom-penerimaan">JUMLAH<br>PENERIMAAN</th><th rowspan="2">TANDA<br>TANGAN</th>',
      '</tr>',
      '<tr><th>(Jumlah Hari)</th><th>(Jumlah Unit)</th></tr>',
      '</thead>',
      '<tbody>',
      isiBaris,
      '<tr class="jumlah">',
      '<td class="c" colspan="4">JUMLAH</td>',
      '<td class="c">' + (j.volumeHari || 0) + '</td>',
      '<td class="c">' + (j.volumeUnit || 0) + '</td>',
      '<td class="n">' + uang(totalTarif) + '</td>',
      '<td class="n">' + uang(j.kotor || 0) + '</td>',
      '<td class="n">' + (Number(j.pph23) ? uang(j.pph23) : '-') + '</td>',
      '<td class="n">' + uang(j.penerimaan || 0) + '</td>',
      '<td></td>',
      '</tr>',
      '</tbody></table>',
      (j.hariSeragam === false
        ? '<p style="font-size:9pt;margin:5pt 0 0">Catatan: lama perjalanan antar-penerima berbeda; kolom Jumlah Hari menampilkan yang terpanjang.</p>'
        : ''),
      '<div class="sp-ttd-dua">',
      '  <div class="sp-ttd-baris"><div></div><div>' + esc(namaKec()) + ', ' + esc(tanggal) + '</div></div>',
      '  <div class="sp-ttd-baris"><div>Setuju Bayar,</div><div>Lunas Bayar Tgl. ' + esc(tanggal) + '</div></div>',
      '  <div class="sp-ttd-baris"><div>KSPF ' + esc(up(sekolah)) + '</div><div>Bendahara</div></div>',
      '  <div class="sp-ttd-baris ruang"><div></div><div></div></div>',
      '  <div class="sp-ttd-baris"><div class="sp-nama-ttd">' + esc(i.namaKepala || '') + '</div><div class="sp-nama-ttd">' + esc(i.namaBendahara || '') + '</div></div>',
      '  <div class="sp-ttd-baris"><div>NIP. ' + esc(i.nipKepala || '') + '</div><div>NIP. ' + esc(i.nipBendahara || '') + '</div></div>',
      '</div>',
      '</div>'
    ].join('');
  }

  /* ── tombol Review ───────────────────────────────────────────────────────── */
  function barisTerpilih() {
    if (Number.isInteger(S.aktif) && S.aktif >= 0 && S.baris[S.aktif]) return S.baris[S.aktif];
    return S.baris.find(b => teks(b.nama) && iso(b.tanggalBuat) && up(b.kodeKegiatan)) || null;
  }

  function barisSiapCetak() {
    return S.baris.filter(b => teks(b.nama) && iso(b.tanggalBuat) && up(b.kodeKegiatan));
  }

  function htmlDokumenSppd(dokumen) {
    return lembarSppd(dokumen) + lembarSuratTugas(dokumen) + lembarLaporan(dokumen);
  }

  async function bukaReviewSppd() {
    const baris = barisSiapCetak();
    if (!baris.length) {
      APP.toast('Belum ada baris lengkap. Pilih Pegawai dan pastikan tanggal serta kode kegiatan terisi.', true);
      return;
    }
    try {
      const j = await api('/api/sppd/pratinjau-batch', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: baris.map(payloadBaris) })
      });
      const semua = (j.dokumen || []).map(htmlDokumenSppd).join('');
      if (!semua) throw new Error('Tidak ada dokumen SPPD yang berhasil disusun.');
      // Tombol Review SPPD langsung membuka halaman/dialog cetak batch.
      // Modal review tetap dipakai oleh Review Daftar Penerima SPPD.
      cetakLembar(semua);
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  async function bukaReviewPenerima() {
    try {
      const j = await api('/api/sppd/penerima-semua');
      const semua = (j.dokumen || []).map(lembarPenerima).join('');
      if (!semua) throw new Error('Tidak ada daftar penerima SPPD yang berhasil disusun.');
      // Sama seperti Review SPPD: langsung membuka dialog cetak dan memuat semua data.
      cetakLembar(semua);
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  /* ── muat data ───────────────────────────────────────────────────────────── */
  /**
   * Identitas sekolah untuk kepala surat & tanda tangan.
   * Profil sekolah jadi sumber pertama, `meta` yang sudah dimuat aplikasi jadi CADANGAN.
   * Cadangan ini wajib: tanpa itu kop terbelah jadi dua baris ("PEMERINTAH DAERAH KABUPATEN"
   * tanpa nama kabupaten) dan Surat Tugas kehilangan kata "Kabupaten <nama>".
   */
  async function muatIdentitas() {
    const m = APP.metaSekolah ? (APP.metaSekolah() || {}) : {};
    let s = {};
    try { const j = await api('/api/school/profile'); s = j.school || {}; } catch (_) { s = {}; }
    const pilih = (...nilai) => {
      for (const v of nilai) { const t = teks(v); if (t) return t; }
      return '';
    };
    S.identitas = {
      npsn: pilih(s.npsn, m.npsn) || S.npsn,
      namaSekolah: pilih(s.namaSekolah, m.namaSekolah),
      alamat: pilih(s.alamat, m.alamat),
      kecamatan: pilih(s.kecamatan, m.kecamatan),
      kabupaten: pilih(s.kabupaten, m.kabupaten),
      namaKepala: pilih(s.kepalaSekolah, m.kepalaSekolah, m.namaKepala),
      nipKepala: pilih(s.nipKepala, m.nipKepala),
      namaBendahara: pilih(s.bendahara, m.bendahara),
      nipBendahara: pilih(s.nipBendahara, m.nipBendahara)
    };
  }

  /**
   * Logo sekolah. Berkasnya diunggah lewat tab KWITANSI (`POST /api/kwitansi/logo`)
   * dan dipakai bersama di sini — sebelumnya `S.logoAda` tak pernah diisi sehingga
   * kop SPPD SELALU tampil tanpa logo, berbeda dari berkas acuan.
   */
  async function muatLogo() {
    try {
      const r = await fetch('/api/kwitansi/logo', { headers: { Accept: 'image/*' } });
      if (!r.ok) { S.logoAda = false; S.logoUrl = ''; return; }
      const capWaktu = String(Date.now());
      const url = '/api/kwitansi/logo?t=' + encodeURIComponent(capWaktu);
      /* Fetch di atas hanya memastikan berkas ada. Tunggu elemen Image selesai
         dimuat juga, supaya Review pertama tidak membentuk/cetak kop sebelum logo
         masuk cache; klik kedua sebelumnya berhasil karena cache sudah terisi. */
      await new Promise((selesai) => {
        const img = new Image();
        img.onload = () => selesai(true);
        img.onerror = () => selesai(false);
        img.src = url;
      }).then((ada) => {
        S.logoAda = ada;
        S.logoUrl = ada ? capWaktu : '';
      });
    } catch (_) { S.logoAda = false; S.logoUrl = ''; }
  }

  async function muatPegawai() {
    const j = await api('/api/sppd/pegawai', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profil: identitasKirim() })
    });
    S.pegawai = j.pegawai || [];
  }

  async function muatDaftar() {
    const j = await api('/api/sppd');
    S.daftar = j.daftar || [];
    S.kelompok = j.kelompok || [];
    S.terakhir = j.terakhir || 0;
    S.awalan = j.awalan || '';
    S.akhiran = j.akhiran || '';
  }

  /** Isian tersimpan ditarik, lalu DIGABUNG dengan baris BKU supaya lembar langsung berisi. */
  async function muatTersimpan() {
    if (!S.daftar.length) { S.tersimpan = []; return; }
    const hasil = [];
    for (const s of S.daftar) {
      try {
        const j = await api('/api/sppd/ambil?id=' + encodeURIComponent(s.id));
        const r = j.surat;
        hasil.push({
          id: r.id, nomor: r.nomor || s.nomor,
          tanggalBuat: iso(r.tanggalBuat), nama: r.pegawai.nama, nip: r.pegawai.nip,
          pangkatGolongan: r.pegawai.pangkatGolongan || '', jabatan: r.pegawai.jabatan || '',
          maksud: r.maksud, tempatTujuan: r.tempatTujuan,
          berangkat: iso(r.berangkat), kembali: iso(r.kembali), waktu: r.waktu || '',
          kodeKegiatan: r.kodeKegiatan, kodeRekening: r.kodeRekening, noBukti: r.noBukti,
          tarif: r.tarif, pph23: r.pph23
        });
      } catch (_) { /* satu baris gagal dibaca jangan menghentikan sisanya */ }
    }
    S.tersimpan = hasil;
  }

  async function muatReferensi() {
    try {
      const j = await api('/api/sppd/referensi');
      S.referensi = { kegiatan: j.kegiatan || [], rekening: j.rekening || [] };
    } catch (_) { S.referensi = { kegiatan: [], rekening: [] }; }
  }

  /* ── kejadian & mulai ────────────────────────────────────────────────────── */
  function pasangKejadianHalaman() {
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bind('sp-simpan', simpanSemua);
    bind('sp-pegawai-btn', bukaModalPegawai);
    bind('sp-review-btn', bukaReviewSppd);
    bind('sp-penerima-btn', bukaReviewPenerima);
    /* Tombol modal (Tutup / Simpan / Cetak) TIDAK diikat di sini lagi: pengendalinya
     * dipasang di pasangKerangka() begitu modalnya dibuat. Mengikatnya di dua tempat
     * membuat "Simpan daftar pegawai" menyimpan dua kali. */

    const tabel = $('#sp-tabel-sppd');
    if (tabel) tabel.addEventListener('focusin', (ev) => {
      const i = Number(ev.target.dataset && ev.target.dataset.i);
      if (Number.isInteger(i)) S.aktif = i;
    });
  }

  function tampilkanKunci(pesan) {
    const k = $('#sp-kunci'); const i = $('#sp-isi');
    if (i) i.classList.add('hidden');
    if (k) { k.classList.remove('hidden'); k.innerHTML = '<b>Fitur PERSEDIAAN belum aktif</b><p>' + esc(pesan) + '</p>'; }
  }

  /**
   * Menunggu sampai pengguna benar-benar masuk — TANPA satu pun permintaan jaringan.
   *
   * app.js melepas kelas `role-pending` dari <body> saat sesi terbaca
   * (app.js:1224 dan app.js:2784). Selama kelas itu masih ada, pengguna masih di
   * layar login; menembak /api/auth/me di situ hanya membakar jatah rate-limit
   * /api/auth dan menutup pintu login itu sendiri (lihat catatan di mulai()).
   * Karena itu cukup memantau DOM; begitu kelasnya lepas, baru periksa sesi sekali.
   */
  function tungguMasuk() {
    const b = document.body;
    if (!b) { setTimeout(tungguMasuk, 200); return; }
    if (b.classList.contains('role-pending')) { setTimeout(tungguMasuk, 1000); return; }
    mulai(0);
  }

  async function mulai(percobaan) {
    const n = Number(percobaan) || 0;
    pasangGaya();
    let me = null;
    let kode = 0;
    try {
      const r = await fetch('/api/auth/me', { headers: { Accept: 'application/json' } });
      kode = r.status;
      if (r.ok) me = await r.json();
    } catch (_) { me = null; kode = -1; }

    // JANGAN menyerah sekali gagal: pada muat-ulang pertama sesi bisa belum siap.
    if (!me || !me.authenticated || !me.user) {
      /* MENGAPA HARUS BERHENTI — sebab pemilik tidak bisa masuk aplikasi.
         server.js:114 memasang AUTH_RATE_LIMIT = 20 permintaan / 60 detik per IP
         untuk SEMUA /api/auth (server.js:435). Versi lama di sini menembak
         /api/auth/me 25 kali berjarak 200 ms dengan alasan "sesi mungkin belum
         siap". Untuk pengguna yang memang belum login, 401 itu jawaban yang
         BENAR dan pasti — jadi 25 tembakan itu tidak menghasilkan apa pun selain
         menghabiskan jatah, lalu permintaan LOGIN yang sesungguhnya
         (/api/auth/login atau /api/auth/google-session) ikut ditolak 429 dan
         halaman terjebak di layar login (console: 401 beruntun lalu 429).
         401/403 dan 429 = berhenti. Yang layak dicoba ulang hanya gangguan
         sesaat (jaringan/5xx), dan itu cukup 4 kali berjarak 1,5 detik. */
      if (kode === 401 || kode === 403 || kode === 429) return;
      if (n < 4) { setTimeout(() => mulai(n + 1), 1500); return; }
      console.warn('[sppd-ui] sesi belum terbaca setelah 25 percobaan — sub-tab SPPD tidak dipasang.');
      return;
    }
    const role = me.user.role;
    if (!['USER', 'SEKOLAH', 'SUPER_ADMIN'].includes(role)) return;

    S.user = me.user;
    S.pro = me.pro || null;
    S.npsn = String(me.user.npsn || '').trim();

    const panel = document.getElementById('panel-persediaan');
    if (!panel) {
      if (n < 40) { setTimeout(() => mulai(n + 1), 150); return; }
      console.warn('[sppd-ui] panel PERSEDIAAN tidak pernah muncul — sub-tab SPPD tidak dipasang.');
      return;
    }
    pasangKerangka();
    pasangKejadianHalaman();

    /* Permintaan pemilik 2026-12-02: SPPD TIDAK lagi dikunci utuh untuk akun FREE.
     * Yang dikunci hanya tombol "+ Tambah baris" di menu Daftar Pegawai. Karena itu
     * gerbang PRO selebar panel ini dibuang; satu-satunya gerbang tersisa ada di
     * samping tombol itu sendiri (lihat tombolTambahPegawai()). */
    const isi = $('#sp-isi');
    if (isi) isi.classList.remove('hidden');

    try {
      await muatIdentitas();
      await Promise.all([muatReferensi(), muatPegawai().catch(() => { }), muatLogo()]);
      await muatDaftar();
      await muatTersimpan();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
    S.siap = true;
    ['sp-review-btn', 'sp-penerima-btn'].forEach((id) => {
      const tombol = document.getElementById(id);
      if (tombol) tombol.disabled = false;
    });
    if (S.tab === 'sppd') renderSemua();
  }

  function perbaruiAlamatProfil(alamat) {
    const nilai = teks(alamat);
    if (!S.identitas) S.identitas = {};
    S.identitas.alamat = nilai;
  }

  window.BospSppd = { mulai, pilihTab, perbaruiAlamatProfil, __terpasang: true, keadaan: S, versi: VERSI_LEMBAR };
  tungguMasuk();
})();
