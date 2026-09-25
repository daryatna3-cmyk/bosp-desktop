'use strict';

/**
 * public/sppd-ui.js — SUB-TAB "SPPD" DI DALAM TAB PERSEDIAAN
 *
 * Dimuat oleh `app.js` (lihat "JEMBATAN TAB PERSEDIAAN"). `index.html` dan `style.css`
 * adalah ZONA BEKU, jadi sub-tab, papan langkah, dan seluruh gayanya dibuat dari berkas ini.
 *
 * ALURNYA MENGIKUTI PAPAN `Menu` DI BERKAS ACUANNYA (dikonfirmasi pemilik 2026-09-25).
 * Berkas `APLIKASI SPPD 5.2 2025.xlsm` **digerakkan tombol**, dan tiap lembar punya tombol
 * navigasi. Peta tombolnya sudah dibaca dari relasi gambarnya (lihat
 * `docs/analysis/ALUR-SPPD-2026-09-25.md`):
 *
 *   MENU → [BKU SPPD] · [DATA PEGAWAI] · [DATA SPPD] · [CETAK SPPD] · [CETAK DAFTAR SPPD]
 *   dan tombol `DATA PEGAWAI` menuju **nama tetap `#pegawai`** — tabel pegawai yang menempel
 *   di lembar `Data sppd` kolom S–V. Di tiga lembar bahkan ada tombol peringatan
 *   **"ISI DATA PEGAWAI DULU"**, karena Pangkat/Jabatan/NIP adalah `VLOOKUP` ke tabel itu.
 *
 * ⇒ Karena itu halaman ini berupa **5 langkah berurutan** dengan papan langkah sebagai MENU:
 *   1. BKU SPPD         → baris BKU yang akan dibuatkan SPPD
 *   2. DATA PEGAWAI     → WAJIB lebih dulu (Nama · NIP · Golongan · Jabatan)
 *   3. DATA SPPD        → isian 7 kolom seperti lembar aslinya
 *   4. CETAK SPPD       → pilih baris → TIGA dokumen (SPPD · Surat Tugas · Laporan)
 *   5. CETAK DAFTAR SPPD→ pilih nomor surat → SATU dokumen (Daftar Penerima Uang Harian)
 *
 * SEMUA HITUNGAN UANG ADA DI SERVER (`lib/sppd.js`) lewat `/api/sppd/pratinjau` dan
 * `/api/sppd/penerima`. Halaman ini hanya menampilkan nomor surat yang akan dipakai.
 */

(function () {
  const APP = window.BospApp;
  if (!APP) return;
  if (window.BospSppd && window.BospSppd.__terpasang) return;

  const S = {
    user: null, pro: null, npsn: '', identitas: null,
    referensi: { kegiatan: [], rekening: [] },
    pegawai: [], daftar: [], kelompok: [], terakhir: 0, awalan: '', akhiran: '',
    baris: [], tersimpan: [], aktif: -1, tab: 'kwitansi', tampilOtomatis: false,
    langkah: 'datasppd', triwulan: 1, cetakBaris: 0, cetakNomor: '',
    logoAda: false, logoUrl: '', siap: false, cetakAktif: null
  };

  /* ── alat kecil ──────────────────────────────────────────────────────────── */
  const $ = sel => document.querySelector(sel);

  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rupiah(n) {
    const v = Math.round(Math.abs(Number(n) || 0));
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function angka(n) {
    const v = Number(String(n == null ? '' : n).replace(/[^\d.-]/g, ''));
    return Number.isFinite(v) ? v : 0;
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
    if (kode === 'PRO_REQUIRED') return 'Paket PRO sekolah belum aktif.';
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

  function triwulanDari(isoStr) {
    const t = iso(isoStr);
    if (!t) return 0;
    return Math.floor((+t.slice(5, 7) - 1) / 3) + 1;
  }

  const up = (s) => String(s == null ? '' : s).trim().toUpperCase();
  const teks = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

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

/* PAPAN LANGKAH — meniru papan tombol di lembar "Menu" berkas acuan. */
.sp-langkah { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 0 0 12px;
  padding: 8px 10px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 10px; }
.sp-langkah .sp-lbl { font-size: 10.5px; font-weight: 800; letter-spacing: .06em; color: var(--muted); margin-right: 4px; }
.sp-langkah button { appearance: none; border: 1px solid var(--line); background: var(--surface-1); color: var(--ink);
  font: inherit; font-size: 12px; font-weight: 700; letter-spacing: .03em; padding: 7px 12px; border-radius: 8px; cursor: pointer; }
.sp-langkah button:hover { background: var(--hover); }
.sp-langkah button.aktif { background: var(--blue-from); border-color: var(--blue-from); color: #fff; }
.sp-langkah button .sp-n { opacity: .65; margin-right: 5px; }

.sp-aksi { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.sp-card { background: var(--surface-2); border: 1px solid var(--line); border-radius: 10px; margin-bottom: 12px; overflow: hidden; }
.sp-card-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 9px 12px; border-bottom: 1px solid var(--line); }
.sp-card-head h3 { margin: 0; font-size: 13px; font-weight: 800; letter-spacing: .04em; color: var(--ink); }
.sp-card-head .sp-flex { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.sp-card-isi { padding: 11px 12px; }
.sp-nomor-teks { font-size: 11.5px; color: var(--muted); }
.sp-scroll { max-height: 46vh; overflow: auto; }
.sp-kosong { padding: 14px; color: var(--muted); font-size: 12.5px; }
.sp-wajib { padding: 9px 11px; border-radius: 8px; background: rgba(220, 60, 60, .10);
  border: 1px solid var(--red); color: var(--ink); font-size: 12.5px; margin: 0 0 10px; }
.sp-petunjuk { margin: 0 0 10px; font-size: 12px; color: var(--muted); }
.sp-petunjuk b { color: var(--ink); }

/* Lembar isian Data SPPD — kolomnya meniru lembar aslinya. */
.sp-sheet-wrap { overflow: auto; max-height: 58vh; }
.sp-sheet { border-collapse: separate; border-spacing: 0; width: max-content; min-width: 100%; font-size: 12px; }
.sp-sheet th { position: sticky; top: 0; z-index: 2; background: var(--surface-3); color: var(--muted);
  font-weight: 700; font-size: 10.5px; letter-spacing: .03em; text-align: left; padding: 6px 6px;
  border-bottom: 1px solid var(--line); border-right: 1px solid var(--line); white-space: nowrap; }
.sp-sheet td { padding: 0; border-bottom: 1px solid var(--line); border-right: 1px solid var(--line); vertical-align: top; }
.sp-sheet tbody tr:hover td { background: var(--hover); }
.sp-sheet input, .sp-sheet select { width: 100%; box-sizing: border-box; border: 1px solid transparent;
  background: transparent; color: var(--ink); font: inherit; font-size: 12px; padding: 5px 6px; border-radius: 0; }
.sp-sheet input:focus, .sp-sheet select:focus { outline: none; border-color: var(--blue-from); background: var(--surface-1); }
.sp-sheet .sp-c { text-align: center; font-variant-numeric: tabular-nums; padding: 5px 6px; color: var(--muted); }
.sp-sheet .sp-baca { padding: 5px 6px; font-variant-numeric: tabular-nums; color: var(--muted); }
.sp-sheet .sp-baru td { background: rgba(59, 130, 246, .07); }
.sp-baris-hapus { appearance: none; border: 0; background: transparent; color: var(--red); font: inherit;
  font-size: 15px; line-height: 1; cursor: pointer; padding: 4px 8px; }
.sp-sheet td.w-no { width: 38px; text-align: center; }
.sp-sheet td.w-aksi { width: 42px; }

/* Tabel biasa (BKU · pegawai) */
.sp-tabel { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.sp-tabel th, .sp-tabel td { padding: 5px 8px; text-align: left; border-bottom: 1px solid var(--line); white-space: nowrap; }
.sp-tabel th { position: sticky; top: 0; background: var(--surface-3); color: var(--muted); font-weight: 700; font-size: 11.5px; z-index: 1; }
.sp-tabel tbody tr:hover { background: var(--hover); }
.sp-tabel td.num { text-align: right; font-variant-numeric: tabular-nums; }
.sp-tabel input { width: 100%; box-sizing: border-box; padding: 4px 6px; border-radius: 6px;
  border: 1px solid var(--line); background: var(--surface-1); color: var(--ink); font: inherit; font-size: 12px; }
.sp-tabel input[readonly] { color: var(--muted); background: var(--surface-3); }

/* Lembar dokumen (juga dipakai saat mencetak) */
.sp-lembar { background: #fff; color: #111; padding: 26px 30px; border-radius: 6px; margin-bottom: 14px;
  font-family: "Times New Roman", Times, serif; font-size: 12.5px; line-height: 1.45; }
.sp-lembar * { box-sizing: border-box; }
.sp-kop { display: flex; align-items: center; gap: 12px; border-bottom: 2.5px solid #111; padding-bottom: 7px; }
.sp-kop img { width: 62px; height: 62px; object-fit: contain; }
.sp-kop-teks { flex: 1; text-align: center; line-height: 1.25; }
.sp-kop-teks .k1 { font-size: 13px; font-weight: 700; letter-spacing: .04em; }
.sp-kop-teks .k2 { font-size: 15px; font-weight: 700; letter-spacing: .04em; }
.sp-kop-teks .k3 { font-size: 17px; font-weight: 700; letter-spacing: .06em; }
.sp-kop-teks .k4 { font-size: 11.5px; }
.sp-judul { text-align: center; margin: 14px 0 2px; }
.sp-judul .j1 { font-size: 15px; font-weight: 700; letter-spacing: .16em; text-decoration: underline; }
.sp-judul .j2 { font-size: 12.5px; }
.sp-sppd-list { width: 100%; border-collapse: collapse; margin-top: 10px; }
.sp-sppd-list td { vertical-align: top; padding: 2px 0; }
.sp-sppd-list td.no { width: 18px; }
.sp-sppd-list td.lbl { width: 44%; }
.sp-sppd-list td.titik { width: 8px; }
.sp-ttd { margin-top: 16px; display: flex; justify-content: flex-end; gap: 36px; }
.sp-ttd-kotak { min-width: 240px; text-align: left; }
.sp-ttd-kotak .nm { margin-top: 52px; font-weight: 700; text-decoration: underline; }
.sp-penerima { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
.sp-penerima th, .sp-penerima td { border: 1px solid #111; padding: 3px 5px; }
.sp-penerima th { background: #eceff3; text-align: center; font-weight: 700; }
.sp-penerima td.num { text-align: right; font-variant-numeric: tabular-nums; }
.sp-penerima tr.jumlah td { font-weight: 700; background: #f4f6f9; }
.sp-travel { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11.5px; }
.sp-travel th, .sp-travel td { border: 1px solid #111; padding: 3px 6px; }
.sp-travel th { background: #eceff3; text-align: center; }

body.sp-cetak { background: #fff !important; }
body.sp-cetak > *:not(#bosp-sppd-cetak) { display: none !important; }
body.sp-cetak #bosp-sppd-cetak { display: block !important; }
#bosp-sppd-cetak { display: none; }
@media print {
  @page { size: A4 portrait; margin: 12mm; }
  body.sp-cetak > *:not(#bosp-sppd-cetak) { display: none !important; }
  body.sp-cetak #bosp-sppd-cetak { display: block !important; }
  .sp-lembar { page-break-after: always; border-radius: 0; padding: 0; margin: 0; }
  .sp-lembar:last-child { page-break-after: auto; }
}
`;
    document.head.appendChild(st);
  }

  /* ── papan langkah (MENU) ────────────────────────────────────────────────── */
  const LANGKAH = [
    { kunci: 'bku', judul: 'BKU SPPD' },
    { kunci: 'pegawai', judul: 'DATA PEGAWAI' },
    { kunci: 'datasppd', judul: 'DATA SPPD' },
    { kunci: 'cetaksppd', judul: 'CETAK SPPD' },
    { kunci: 'cetakdaftar', judul: 'CETAK DAFTAR SPPD' }
  ];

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
        '  <div class="editor-title-row"><h2>SPPD</h2></div>',
        '  <div class="sp-aksi"><span class="sp-nomor-teks" id="sp-ringkas"></span></div>',
        '</div>',
        '<div id="sp-kunci" class="kp-kunci hidden"></div>',
        '<div id="sp-isi" class="hidden">',
        '  <div id="sp-galat" class="kp-galat hidden"></div>',
        '  <div class="sp-langkah" id="sp-papan"></div>',
        '  <div id="sp-langkah-isi"></div>',
        '</div>'
      ].join('\n');
      panel.appendChild(isi);
    }

    if (!document.getElementById('bosp-sppd-cetak')) {
      const cetak = document.createElement('div');
      cetak.id = 'bosp-sppd-cetak';
      document.body.appendChild(cetak);
    }
    renderPapan();
    return true;
  }

  function renderPapan() {
    const papan = $('#sp-papan');
    if (!papan) return;
    papan.innerHTML = '<span class="sp-lbl">MENU</span>'
      + LANGKAH.map((l, i) => `<button type="button" data-langkah="${l.kunci}" class="${S.langkah === l.kunci ? 'aktif' : ''}">`
        + `<span class="sp-n">${i + 1}</span>${esc(l.judul)}</button>`).join('');
    const r = $('#sp-ringkas');
    if (r) {
      const baru = S.baris.filter(b => !b.id).length;
      r.textContent = S.baris.length ? `${S.baris.length} baris` + (baru ? ` · ${baru} belum disimpan` : ' · semua tersimpan') : '';
    }
  }

  function pilihLangkah(kunci) {
    if (!LANGKAH.some(l => l.kunci === kunci)) return;
    S.langkah = kunci;
    renderPapan();
    renderLangkah();
  }

  function renderLangkah() {
    const host = $('#sp-langkah-isi');
    if (!host) return;
    if (S.langkah === 'bku') return renderLangkahBku(host);
    if (S.langkah === 'pegawai') return renderLangkahPegawai(host);
    if (S.langkah === 'datasppd') return renderLangkahDataSppd(host);
    if (S.langkah === 'cetaksppd') return renderLangkahCetakSppd(host);
    return renderLangkahCetakDaftar(host);
  }

  function pilihTab(nama) {
    S.tab = nama;
    const panel = document.getElementById('panel-persediaan');
    if (panel) panel.classList.toggle('sp-sppd', nama === 'sppd');
    document.querySelectorAll('#sppd-tabs .sp-tab').forEach(b => b.classList.toggle('aktif', b.dataset.tab === nama));
    if (nama === 'sppd') renderLangkah();
  }

  function cetakLembar(html) {
    const wadah = document.getElementById('bosp-sppd-cetak');
    if (!wadah) return;
    wadah.innerHTML = html;
    document.body.classList.add('sp-cetak');
    const bersih = () => document.body.classList.remove('sp-cetak');
    window.addEventListener('afterprint', bersih, { once: true });
    setTimeout(() => { window.print(); setTimeout(bersih, 2000); }, 80);
  }

  /* ══ LANGKAH 1 — BKU SPPD ════════════════════════════════════════════════════
   * Di berkas aslinya, lembar `BKU SPPD` berisi baris BKU yang DITEMPEL (0 rumus) dan
   * punya autofilter — dari sanalah `Data sppd` menarik tanggal, kode kegiatan,
   * no bukti, dan uang harian. Di aplikasi, sumbernya sama: baris BKU hasil pemetaan PDF.
   */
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

  /**
   * INTI FITUR INI (koreksi pemilik 2026-09-25):
   * lembar DATA SPPD **menarik sendiri** SEMUA baris BKU yang uraiannya memuat
   * **"Uang Harian Perjalanan Dinas"** — semuanya sekaligus, TIDAK ditambah satu per satu.
   * Di berkas Excel pun begitu: baris `Data sppd` itu rumus yang menarik dari `BKU SPPD`.
   */
  const COCOK_UANG_HARIAN = /uang harian perjalanan dinas/i;

  function barisUangHarian() {
    return barisBku().filter(r => COCOK_UANG_HARIAN.test(r.uraian));
  }

  /**
   * Susun lembar isian = baris BKU (otomatis) + isian yang sudah tersimpan (digabung lewat No Bukti).
   * Pemilik hanya perlu melengkapi Nomor Surat · Pegawai · Tempat tujuan · Waktu.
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
        rec.pangkatGolongan = t.pangkatGolongan || '';
        rec.jabatan = t.jabatan || '';
        rec.maksud = t.maksud || rec.maksud;
        rec.tempatTujuan = t.tempatTujuan || '';
        if (iso(t.berangkat)) rec.berangkat = iso(t.berangkat);
        if (iso(t.kembali)) rec.kembali = iso(t.kembali);
        if (teks(t.waktu)) rec.waktu = t.waktu;
      }
      return rec;
    });

    // SPPD yang sudah tersimpan tetapi baris BKU-nya tidak ada lagi (mis. BKU diunggah ulang)
    // tetap DITAMPILKAN di bawah supaya tidak ada data yang hilang diam-diam.
    for (const t of (S.tersimpan || [])) {
      if (t.noBukti && dipakai.has(t.noBukti)) continue;
      const rec = barisKosong();
      rec.id = t.id; rec.nomor = t.nomor || ''; rec.tanggalBuat = iso(t.tanggalBuat);
      rec.nama = t.nama; rec.nip = t.nip; rec.pangkatGolongan = t.pangkatGolongan; rec.jabatan = t.jabatan;
      rec.maksud = t.maksud; rec.tempatTujuan = t.tempatTujuan;
      rec.berangkat = iso(t.berangkat); rec.kembali = iso(t.kembali); rec.waktu = t.waktu || '';
      rec.kodeKegiatan = t.kodeKegiatan; rec.kodeRekening = t.kodeRekening; rec.noBukti = t.noBukti;
      rec.tarif = t.tarif; rec.pph23 = t.pph23; rec.lepasBku = true;
      baris.push(rec);
    }
    S.baris = baris;
  }

  /** Langkah 1 bersifat MENUNJUKKAN sumbernya — barisnya sendiri muncul otomatis di langkah 3. */
  function renderLangkahBku(host) {
    const semua = barisBku();
    const cocok = barisUangHarian();

    host.innerHTML = [
      '<div class="sp-card">',
      '  <div class="sp-card-head"><h3>1 · BKU SPPD</h3>',
      '    <div class="sp-flex"><button type="button" class="kp-mini-btn" id="sp-buka-datasppd">Buka lembar DATA SPPD</button></div></div>',
      '  <div class="sp-card-isi">',
      '    <p class="sp-petunjuk">Baris di bawah ini <b>muncul sendiri</b> di lembar DATA SPPD — <b>tidak perlu ditambahkan satu per satu</b>. '
      + 'Yang ditarik adalah baris BKU yang uraiannya memuat <b>"Uang Harian Perjalanan Dinas"</b>, karena hanya baris itu yang merupakan perjalanan dinas. '
      + 'Di berkas Excel pun begitu: baris `Data sppd` adalah rumus yang menarik dari `BKU SPPD`.</p>',
      '    <p class="sp-nomor-teks">' + cocok.length + ' dari ' + semua.length + ' baris BKU memuat "Uang Harian Perjalanan Dinas"</p>',
      '    <div class="sp-scroll"><table class="sp-tabel" id="sp-tabel-bku"></table></div>',
      '  </div></div>'
    ].join('\n');

    const tabel = $('#sp-tabel-bku');
    if (!tabel) return;
    if (!cocok.length) {
      tabel.innerHTML = '<tbody><tr><td class="sp-kosong">Belum ada baris BKU yang memuat <b>"Uang Harian Perjalanan Dinas"</b>. '
        + 'Unggah PDF BKU di tab <b>BKU</b> dulu, lalu kembali ke sini.</td></tr></tbody>';
      return;
    }
    tabel.innerHTML = [
      '<thead><tr><th>Tanggal</th><th>No Bukti</th><th>Kode Kegiatan</th><th>Kode Rekening</th><th>Uraian</th>',
      '<th style="text-align:right">Uang Harian</th></tr></thead><tbody>',
      cocok.map(r => '<tr>'
        + `<td>${esc(r.tanggal)}</td><td>${esc(r.noBukti)}</td>`
        + `<td>${esc(r.kodeKegiatan) || '<span style="color:var(--red)">kosong</span>'}</td>`
        + `<td>${esc(r.kodeRekening)}</td><td>${esc(r.uraian.slice(0, 70))}</td>`
        + `<td class="num">${rupiah(r.tarif)}</td></tr>`).join(''),
      '</tbody>'
    ].join('');
  }

  /* ══ LANGKAH 2 — DATA PEGAWAI ════════════════════════════════════════════════
   * Di berkas aslinya tombol ini menuju nama tetap `#pegawai`, dan tiga lembar memasang
   * peringatan "ISI DATA PEGAWAI DULU" — sebab Pangkat/Jabatan/NIP adalah VLOOKUP ke sini.
   */
  function renderLangkahPegawai(host) {
    const kepalaAda = Boolean(teks((S.identitas || {}).namaKepala));
    const bendaharaAda = Boolean(teks((S.identitas || {}).namaBendahara));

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

    host.innerHTML = [
      '<div class="sp-card">',
      '  <div class="sp-card-head"><h3>2 · DATA PEGAWAI</h3>',
      '    <div class="sp-flex"><button type="button" class="kp-mini-btn" id="sp-peg-tambah">+ Tambah baris</button>',
      '      <button type="button" class="kp-btn" id="sp-peg-simpan">Simpan</button></div></div>',
      '  <div class="sp-card-isi">',
      (!kepalaAda || !bendaharaAda)
        ? '<p class="sp-wajib"><b>Lengkapi dulu:</b> profil sekolah belum memuat '
          + [!kepalaAda ? 'nama Kepala Sekolah' : '', !bendaharaAda ? 'nama Bendahara' : ''].filter(Boolean).join(' dan ')
          + '. Keduanya otomatis ikut ke daftar ini — isi di <b>Pengaturan → Profil Sekolah</b>, atau tambahkan manual di bawah.</p>'
        : '',
      '    <p class="sp-petunjuk">Langkah ini <b>wajib lebih dulu</b> — di berkas aslinya pun ada peringatan <b>"ISI DATA PEGAWAI DULU"</b>. '
        + 'Pangkat/Golongan, Jabatan, dan NIP di lembar Data SPPD diambil dari sini secara otomatis. '
        + 'Kepala Sekolah &amp; Bendahara ikut sendiri dari profil sekolah (tidak bisa dihapus di sini, supaya tidak ada dua sumber yang berbeda).</p>',
      '    <table class="sp-tabel" id="sp-tabel-pegawai">',
      '      <thead><tr><th>Nama</th><th>NIP</th><th>Pangkat/Golongan</th><th>Jabatan</th><th></th></tr></thead>',
      '      <tbody>' + S.pegawai.map(barisPegawai).join('') + '</tbody>',
      '    </table>',
      '  </div></div>'
    ].join('\n');

    const tbody = document.querySelector('#sp-tabel-pegawai tbody');
    const pasangHapus = () => tbody.querySelectorAll('.sp-peg-hapus').forEach(b => b.addEventListener('click', () => b.closest('tr').remove()));
    pasangHapus();
    const tambah = $('#sp-peg-tambah');
    if (tambah) tambah.addEventListener('click', () => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td><input class="sp-peg-nama"></td><td><input class="sp-peg-nip"></td><td><input class="sp-peg-gol"></td><td><input class="sp-peg-jab"></td>'
        + '<td style="text-align:center"><button type="button" class="sp-baris-hapus sp-peg-hapus">&times;</button></td>';
      tbody.appendChild(tr);
      pasangHapus();
      tr.querySelector('input').focus();
    });
    const simpan = $('#sp-peg-simpan');
    if (simpan) simpan.addEventListener('click', simpanPegawai);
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
      const j = await api('/api/sppd/pegawai/simpan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pegawai: daftar })
      });
      APP.toast(`${j.jumlah} pegawai tersimpan` + (j.dilewati ? `, ${j.dilewati} baris kosong dilewati.` : '.'));
      await muatPegawai();
      renderLangkah();
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  /* ══ LANGKAH 3 — DATA SPPD ═══════════════════════════════════════════════════
   * Lembar isian yang meniru lembar `Data sppd`: HANYA 7 kolom yang tampil (A · B · C · D · G · H · K);
   * 10 kolom lain DISEMBUNYIKAN di berkas aslinya karena sudah otomatis.
   */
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

  const kolomTerpakai = () => KOLOM.filter(k => k.tampil === true || S.tampilOtomatis);

  function barisKosong() {
    return {
      id: null, nomor: '', tanggalBuat: '', nama: '', nip: '', pangkatGolongan: '', jabatan: '',
      maksud: '', tempatTujuan: '', berangkat: '', kembali: '', waktu: '09.00 s/d Selesai',
      kodeKegiatan: '', kodeRekening: '', noBukti: '', tarif: 0, pph23: 0, dariBku: ''
    };
  }

  const sidikJari = (rec) => [iso(rec.tanggalBuat), up(rec.kodeKegiatan), up(rec.kodeRekening)].join('|');

  /** Maksud perjalanan dinas = uraian kode kegiatan — meniru `VLOOKUP(N5,$AA$5:$AB$373,2,0)`. */
  function maksudDariKode(kode) {
    const k = up(kode);
    if (!k) return '';
    const ketemu = (S.referensi.kegiatan || []).find(x => up(x.kode) === k);
    return ketemu ? teks(ketemu.uraian) : '';
  }

  /**
   * Akhiran nomor surat (mis. `SDN.Sidamekar.Purwadadi`), meniru `lib/sppd.js`.
   * Dipakai sebagai CADANGAN saat sekolah belum pernah menyimpan SPPD.
   * Awalan "Kec."/"Kecamatan"/"Kabupaten" dibuang supaya sama dengan contoh acuan.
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

  /** Nomor surat yang AKAN dipakai — dihitung dari daftar yang sudah dimuat (tanpa jaringan). */
  function nomorUntuk(rec) {
    if (!iso(rec.tanggalBuat)) return '';
    const ada = (S.daftar || []).find(s => s.sidikJari === sidikJari(rec));
    if (ada) return ada.nomor;
    const akhiran = akhiranSekolah();
    if (!akhiran) return '';
    return (S.awalan || 'KP.06.01') + ' /' + (Number(S.terakhir || 0) + 1) + '-' + akhiran;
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
      case 'tanggal': return `<td${lebar}><input type="date" data-i="${i}" data-k="${kolom.kunci}" value="${esc(iso(v))}"></td>`;
      case 'uang': return `<td${lebar}><input data-i="${i}" data-k="${kolom.kunci}" value="${esc(v ? rupiah(v) : '')}" inputmode="numeric"></td>`;
      default: return `<td${lebar}><input data-i="${i}" data-k="${kolom.kunci}" value="${esc(v)}"></td>`;
    }
  }

  function renderLangkahDataSppd(host) {
    // Lembar ini SELALU disusun ulang dari baris BKU + isian yang sudah tersimpan,
    // supaya apa yang tampil selalu sama dengan isi BKU — seperti rumus di berkas aslinya.
    bangunBaris();

    const jml = barisUangHarian().length;
    const kurang = S.baris.filter(b => !teks(b.nama)).length;

    host.innerHTML = [
      '<div class="sp-card">',
      '  <div class="sp-card-head"><h3>3 · DATA SPPD</h3>',
      '    <div class="sp-flex">',
      '      <button type="button" class="kp-mini-btn" id="sp-lihat-otomatis">Lihat kolom otomatis</button>',
      '      <button type="button" class="kp-mini-btn" id="sp-ke-cetak">Review &amp; cetak</button>',
      '      <button type="button" class="kp-btn" id="sp-simpan">Simpan</button>',
      '    </div></div>',
      '  <div class="sp-card-isi" style="padding:0">',
      '    <div style="padding:11px 12px 0">',
      '      <p class="sp-petunjuk">Seluruh baris BKU yang uraiannya memuat <b>"Uang Harian Perjalanan Dinas"</b> sudah tampil di bawah — ',
      '        <b>' + jml + ' baris</b>, muncul sendiri, tidak ditambahkan satu per satu. Tanggal, kode, no bukti, dan uang harian ikut dari BKU. ',
      '        Yang tinggal dilengkapi: <b>Nomor Surat</b>, <b>Pegawai</b>, <b>Tempat tujuan</b>, dan <b>Waktu</b>'
      + (kurang ? ' — <span style="color:var(--muted)">' + kurang + ' baris belum ada pegawainya</span>.' : '.') + '</p>',
      '    </div>',
      '    <div class="sp-sheet-wrap"><table class="sp-sheet" id="sp-tabel-sppd"></table></div>',
      '  </div></div>'
    ].join('\n');
    renderTabel();
  }

  function renderTabel() {
    const tabel = $('#sp-tabel-sppd');
    if (!tabel) return;
    const kol = kolomTerpakai();

    const tombol = $('#sp-lihat-otomatis');
    if (tombol) tombol.textContent = S.tampilOtomatis ? 'Sembunyikan kolom otomatis' : 'Lihat kolom otomatis';

    // Judul kolom SELALU dirender — termasuk saat lembar masih kosong.
    const kepala = '<thead><tr>'
      + kol.map(k => `<th${k.lebar ? ` style="width:${k.lebar}"` : ''}>${esc(k.judul)}${k.tampil !== true ? ' ·auto' : ''}</th>`).join('')
      + '<th class="w-aksi"></th></tr></thead>';

    const isiBaris = S.baris.length
      ? S.baris.map((rec, i) => `<tr data-i="${i}" class="${rec.id ? '' : 'sp-baru'}">`
        + kol.map(k => selHtml(k, rec, i)).join('')
        + `<td class="w-aksi"><button type="button" class="sp-baris-hapus" data-hapus="${i}" title="Hapus baris">&times;</button></td></tr>`).join('')
      : '<tr><td class="sp-kosong" colspan="' + (kol.length + 1) + '">Belum ada baris yang bisa ditarik dari BKU. '
        + 'Baris muncul otomatis kalau tab <b>BKU</b> sudah memuat baris dengan uraian <b>"Uang Harian Perjalanan Dinas"</b> — '
        + 'unggah PDF BKU di tab itu dulu, lalu kembali ke sini.</td></tr>';

    tabel.innerHTML = kepala + '<tbody>' + isiBaris + '</tbody>';
    pasangKejadianTabel();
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
      else rec[k] = el.value;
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
      const b = ev.target.closest('[data-hapus]');
      if (b) hapusBaris(Number(b.dataset.hapus));
    });

    tabel.addEventListener('focusin', (ev) => {
      const i = Number(ev.target.dataset && ev.target.dataset.i);
      if (Number.isInteger(i)) S.aktif = i;
    });
  }

  async function hapusBaris(i) {
    const rec = S.baris[i];
    if (!rec) return;
    if (rec.id) {
      try {
        await api('/api/sppd/hapus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: rec.id }) });
        await muatDaftar();
      } catch (e) { APP.toast(pesanGalat(e), true); return; }
    }
    S.baris.splice(i, 1);
    renderTabel();
    APP.toast(rec.id ? 'SPPD dihapus.' : 'Baris dibuang.');
  }

  function identitasKirim() {
    const i = S.identitas || {};
    return {
      nama: i.namaSekolah || '', npsn: S.npsn, alamat: i.alamat || '',
      kecamatan: i.kecamatan || '', namaKepala: i.namaKepala || '', nipKepala: i.nipKepala || ''
    };
  }

  function payloadBaris(b) {
    return {
      id: b.id || undefined,
      butir: {
        tanggalBuat: b.tanggalBuat, nama: b.nama, nip: b.nip,
        pangkatGolongan: b.pangkatGolongan, jabatan: b.jabatan, maksud: b.maksud,
        tempatTujuan: b.tempatTujuan, waktu: b.waktu,
        tanggalBerangkat: b.berangkat, tanggalKembali: b.kembali,
        kodeKegiatan: b.kodeKegiatan, kodeRekening: b.kodeRekening, noBukti: b.noBukti,
        tarif: String(angka(b.tarif)), pph23: String(angka(b.pph23))
      },
      identitas: identitasKirim(),
      nomorManual: nomorManualBaris(b)
    };
  }

  async function simpanSemua() {
    const siap = S.baris.map(b => b).filter(b => teks(b.nama) && iso(b.tanggalBuat) && up(b.kodeKegiatan));
    const lewat = S.baris.length - siap.length;
    if (!siap.length) {
      APP.toast('Belum ada baris yang bisa disimpan (butuh tanggal, pegawai, dan kode kegiatan).', true);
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
      renderPapan();
      renderLangkah();
      APP.toast(`${tersimpan} baris tersimpan` + (lewat ? `, ${lewat} baris dilewati (belum lengkap)` : '') + (gagal ? `, ${gagal} gagal` : '.'));
    } finally {
      if (tombol) tombol.disabled = false;
    }
  }

  /* ══ LANGKAH 4 — CETAK SPPD ══════════════════════════════════════════════════
   * Meniru `Cetak SPPD` yang dikendalikan satu sel "Nomor Urut": pilih barisnya, lalu
   * KETIGA dokumen menarik diri sendiri.
   */
  function barisSiapCetak() {
    return S.baris.filter(b => teks(b.nama) && iso(b.tanggalBuat) && up(b.kodeKegiatan));
  }

  function renderLangkahCetakSppd(host) {
    const siap = barisSiapCetak();
    if (!siap.length) {
      host.innerHTML = '<div class="sp-card"><div class="sp-card-head"><h3>4 · CETAK SPPD</h3></div>'
        + '<div class="sp-card-isi"><p class="sp-kosong">Belum ada baris yang lengkap. Isi dulu di langkah <b>3 · DATA SPPD</b> '
        + '(butuh tanggal, pegawai, dan kode kegiatan).</p></div></div>';
      return;
    }
    if (!Number.isInteger(S.cetakBaris) || S.cetakBaris >= siap.length) S.cetakBaris = 0;
    const opsi = siap.map((b, i) => `<option value="${i}"${i === S.cetakBaris ? ' selected' : ''}>`
      + `${i + 1}. ${esc(b.nama)} — ${esc(b.tanggalBuat)} — ${esc(b.nomor || '(nomor belum ada)')}</option>`).join('');

    host.innerHTML = [
      '<div class="sp-card">',
      '  <div class="sp-card-head"><h3>4 · CETAK SPPD</h3>',
      '    <div class="sp-flex">',
      '      <div class="kp-periode"><label for="sp-pilih-baris">Nomor Urut</label><select id="sp-pilih-baris">' + opsi + '</select></div>',
      '      <button type="button" class="kp-btn" id="sp-cetak-tiga" disabled>Cetak tiga dokumen</button>',
      '    </div></div>',
      '  <div class="sp-card-isi"><div id="sp-wadah-tiga"><p class="sp-kosong">Sedang menyusun dokumen…</p></div></div>',
      '</div>'
    ].join('\n');

    const sel = $('#sp-pilih-baris');
    if (sel) sel.addEventListener('change', () => { S.cetakBaris = Number(sel.value) || 0; isiTigaDokumen(); });
    isiTigaDokumen();
  }

  async function isiTigaDokumen() {
    const wadah = $('#sp-wadah-tiga');
    if (!wadah) return;
    const siap = barisSiapCetak();
    const b = siap[S.cetakBaris];
    if (!b) { wadah.innerHTML = '<p class="sp-kosong">Tidak ada baris yang dipilih.</p>'; return; }
    try {
      const j = await api('/api/sppd/pratinjau', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadBaris(b))
      });
      const d = j.dokumen;
      const html = lembarSppd(d) + lembarSuratTugas(d) + lembarLaporan(d);
      wadah.innerHTML = html;
      const tombol = $('#sp-cetak-tiga');
      if (tombol) {
        tombol.disabled = false;
        tombol.onclick = () => cetakLembar(html);
      }
    } catch (e) {
      wadah.innerHTML = '<p class="sp-wastempel sp-kosong">' + esc(pesanGalat(e)) + '</p>';
    }
  }

  /* ══ LANGKAH 5 — CETAK DAFTAR SPPD ═══════════════════════════════════════════
   * Meniru `Daftar Penerima SPPD` yang dikendalikan sel G1 (nomor surat).
   */
  function renderLangkahCetakDaftar(host) {
    const nomorAda = (S.kelompok || []).filter(k => k.jumlah > 0 && !String(k.nomor).startsWith('(tanpa nomor)'));
    if (!nomorAda.length) {
      host.innerHTML = '<div class="sp-card"><div class="sp-card-head"><h3>5 · CETAK DAFTAR SPPD</h3></div>'
        + '<div class="sp-card-isi"><p class="sp-kosong">Belum ada SPPD tersimpan. Simpan dulu di langkah <b>3 · DATA SPPD</b>, '
        + 'lalu kembali ke sini.</p></div></div>';
      return;
    }
    if (!S.cetakNomor || !nomorAda.some(k => k.nomor === S.cetakNomor)) S.cetakNomor = nomorAda[0].nomor;
    const opsi = nomorAda.map(k => `<option value="${esc(k.nomor)}"${k.nomor === S.cetakNomor ? ' selected' : ''}>`
      + `${esc(k.nomor)} — ${k.jumlah} penerima</option>`).join('');

    host.innerHTML = [
      '<div class="sp-card">',
      '  <div class="sp-card-head"><h3>5 · CETAK DAFTAR SPPD</h3>',
      '    <div class="sp-flex">',
      '      <div class="kp-periode"><label for="sp-pilih-nomor">Nomor Surat</label><select id="sp-pilih-nomor">' + opsi + '</select></div>',
      '      <button type="button" class="kp-btn" id="sp-cetak-daftar" disabled>Cetak daftar penerima</button>',
      '    </div></div>',
      '  <div class="sp-card-isi"><div id="sp-wadah-daftar"><p class="sp-kosong">Sedang menyusun dokumen…</p></div></div>',
      '</div>'
    ].join('\n');

    const sel = $('#sp-pilih-nomor');
    if (sel) sel.addEventListener('change', () => { S.cetakNomor = sel.value; isiDaftarPenerima(); });
    isiDaftarPenerima();
  }

  async function isiDaftarPenerima() {
    const wadah = $('#sp-wadah-daftar');
    if (!wadah) return;
    try {
      const j = await api('/api/sppd/penerima?nomor=' + encodeURIComponent(S.cetakNomor));
      const html = lembarPenerima(j);
      wadah.innerHTML = html;
      const tombol = $('#sp-cetak-daftar');
      if (tombol) { tombol.disabled = false; tombol.onclick = () => cetakLembar(html); }
    } catch (e) {
      wadah.innerHTML = '<p class="sp-kosong">' + esc(pesanGalat(e)) + '</p>';
    }
  }

  /* ══ DOKUMEN ═════════════════════════════════════════════════════════════════ */
  function kop() {
    const i = S.identitas || {};
    const logo = S.logoAda
      ? '<img src="/api/kwitansi/logo?t=' + esc(S.logoUrl) + '" alt="Logo" onerror="this.style.display=\'none\'">'
      : '<div style="width:62px"></div>';
    return [
      '<div class="sp-kop">', logo,
      '<div class="sp-kop-teks">',
      '<div class="k1">PEMERINTAH DAERAH KABUPATEN ' + esc(up(i.kabupaten || '')) + '</div>',
      '<div class="k2">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>',
      '<div class="k1">SATUAN PENDIDIKAN FORMAL</div>',
      '<div class="k3">' + esc(up(i.namaSekolah || '')) + '</div>',
      '<div class="k4">' + esc(i.alamat || '') + '</div>',
      '</div></div>'
    ].join('');
  }

  function lembarSppd(d) {
    const s = d.surat; const i = d.identitas;
    const baris = (no, label, nilai) => '<tr><td class="no">' + no + '</td><td class="lbl">' + label + '</td><td class="titik">:</td><td>' + (nilai || '') + '</td></tr>';
    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">SURAT PERINTAH PERJALANAN DINAS</div><div class="j2">(SPPD)</div></div>',
      '<div class="sp-judul"><div class="j2">Nomor : ' + esc(s.nomor || '') + '</div></div>',
      '<table class="sp-sppd-list">',
      baris('1.', 'Pejabat yang memberi perintah', 'KSPF ' + esc(i.nama)),
      baris('2.', 'Nama pegawai yang diperintah', esc(s.pegawai.nama)),
      baris('3.', 'a. Pangkat dan golongan', esc(s.pegawai.pangkatGolongan)),
      baris('', 'b. Jabatan/Instansi', esc(s.pegawai.jabatan)),
      baris('', 'c. NIP', esc(s.pegawai.nip)),
      baris('4.', 'Maksud perjalanan dinas', esc(s.maksud)),
      baris('5.', 'Alat angkut yang dipergunakan', 'Kendaraan Pribadi'),
      baris('6.', 'a. Tempat berangkat', esc(i.nama)),
      baris('', 'b. Tempat tujuan', esc(s.tempatTujuan)),
      baris('7.', 'a. Lamanya perjalanan dinas', esc(d.lama.teks) + ' (' + esc(String(d.lama.hari)) + ' hari)'),
      baris('', 'b. Tanggal berangkat', esc(d.lampiran.berangkatPanjang)),
      baris('', 'c. Tanggal harus kembali', esc(d.lampiran.kembaliPanjang)),
      baris('8.', 'Pembebanan Anggaran', ''),
      baris('', 'a. Instansi', 'Anggaran BOS'),
      baris('', 'b. Mata anggaran', esc(s.kodeRekening) + ' / ' + esc(s.kodeKegiatan)),
      baris('9.', 'Keterangan lain-lain', esc(s.waktu)),
      '</table>',
      '<div class="sp-ttd"><div class="sp-ttd-kotak">',
      '<div>Dikeluarkan di : ' + esc(i.kecamatan || '') + '</div>',
      '<div>Pada tanggal : ' + esc(d.lampiran.tanggalPanjang) + '</div>',
      '<div>KSPF ' + esc(i.nama) + '</div>',
      '<div class="nm">' + esc(i.namaKepala) + '</div>',
      '<div>NIP. ' + esc(i.nipKepala) + '</div>',
      '</div></div>',
      '</div>'
    ].join('');
  }

  function lembarSuratTugas(d) {
    const s = d.surat; const i = d.identitas;
    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">S U R A T   T U G A S</div><div class="j2">NOMOR : ' + esc(s.nomor || '') + '</div></div>',
      '<p style="margin-top:14px">Kepala SPF ' + esc(i.nama) + ' dengan ini menugaskan kepada:</p>',
      '<table class="sp-penerima"><thead><tr><th>No</th><th>Nama</th><th>NIP</th><th>Jabatan</th></tr></thead><tbody>',
      '<tr><td style="text-align:center">1</td><td>' + esc(s.pegawai.nama) + '</td><td>' + esc(s.pegawai.nip) + '</td><td>' + esc(s.pegawai.jabatan) + '</td></tr>',
      '</tbody></table>',
      '<p style="margin-top:12px">Untuk ' + esc(s.maksud) + ' Pada :</p>',
      '<table class="sp-sppd-list">',
      '<tr><td style="width:22%">Hari / Tanggal</td><td class="titik">:</td><td>' + esc(s.hariNama) + ', ' + esc(d.lampiran.tanggalPanjang) + '</td></tr>',
      '<tr><td>Tanggal</td><td class="titik">:</td><td>' + esc(d.lampiran.berangkatPanjang) + ' s.d. ' + esc(d.lampiran.kembaliPanjang) + '</td></tr>',
      '<tr><td>Waktu</td><td class="titik">:</td><td>' + esc(s.waktu) + '</td></tr>',
      '<tr><td>Tempat</td><td class="titik">:</td><td>' + esc(s.tempatTujuan) + '</td></tr>',
      '</table>',
      '<p style="margin-top:12px">Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.</p>',
      '<div class="sp-ttd"><div class="sp-ttd-kotak">',
      '<div>' + esc(i.kecamatan || '') + ', ' + esc(d.lampiran.tanggalPanjang) + '</div>',
      '<div>Kepala SPF ' + esc(i.nama) + '</div>',
      '<div class="nm">' + esc(i.namaKepala) + '</div>',
      '<div>NIP. ' + esc(i.nipKepala) + '</div>',
      '</div></div>',
      '</div>'
    ].join('');
  }

  function lembarLaporan(d) {
    const s = d.surat; const i = d.identitas;
    const baris = (no, label, nilai) => '<tr><td class="no">' + no + '</td><td class="lbl">' + label + '</td><td class="titik">:</td><td>' + (nilai || '') + '</td></tr>';
    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">LAPORAN PERJALANAN DINAS</div></div>',
      '<table class="sp-sppd-list" style="margin-top:12px">',
      baris('1.', 'Pejabat yang memberi perintah', 'KSPF ' + esc(i.nama)),
      baris('2.', 'Nama pegawai yang diperintah', esc(s.pegawai.nama)),
      baris('3.', 'a. Pangkat dan golongan', esc(s.pegawai.pangkatGolongan)),
      baris('', 'b. Jabatan/Instansi', esc(s.pegawai.jabatan)),
      baris('4.', 'Maksud perjalanan dinas', esc(s.maksud)),
      baris('5.', 'Alat angkut yang dipergunakan', 'Kendaraan Pribadi'),
      baris('6.', 'a. Tempat berangkat', esc(i.nama)),
      baris('', 'b. Tempat tujuan', esc(s.tempatTujuan)),
      baris('7.', 'a. Lamanya perjalanan dinas', esc(d.lama.teks) + ' (' + esc(String(d.lama.hari)) + ' hari)'),
      baris('', 'b. Tanggal berangkat', esc(d.lampiran.berangkatPanjang)),
      baris('', 'c. Tanggal harus kembali', esc(d.lampiran.kembaliPanjang)),
      '</table>',
      '<p style="margin-top:12px"><b>LAPORAN HASIL PELAKSANAAN TUGAS:</b></p>',
      '<p style="margin:6px 0 0">URAIAN HASIL PERJALANAN DINAS:</p>',
      '<div style="min-height:56px;margin-top:4px">&mdash;</div>',
      '<div class="sp-ttd"><div class="sp-ttd-kotak">',
      '<div>' + esc(i.kecamatan || '') + ', ' + esc(d.lampiran.tanggalPanjang) + '</div>',
      '<div>KSPF ' + esc(i.nama) + '</div>',
      '<div class="nm">' + esc(i.namaKepala) + '</div>',
      '<div>NIP. ' + esc(i.nipKepala) + '</div>',
      '</div></div>',
      '<table class="sp-travel" style="margin-top:18px">',
      '<thead><tr><th colspan="2">Berangkat dari</th><th colspan="2">Tiba di</th></tr>',
      '<tr><th>Tanggal</th><th>Pejabat yang memberi tugas</th><th>Tanggal</th><th>Pejabat yang menerima tugas</th></tr></thead>',
      '<tbody><tr><td>' + esc(d.lampiran.berangkatPanjang) + '</td><td>' + esc(s.pegawai.nama) + '</td><td>'
      + esc(d.lampiran.kembaliPanjang) + '</td><td>' + esc(s.pegawai.nama) + '</td></tr>',
      '<tr><td colspan="4" style="text-align:center">I. ' + esc(i.nama) + ' &nbsp;&nbsp; II. ' + esc(s.tempatTujuan) + '</td></tr></tbody>',
      '</table>',
      '</div>'
    ].join('');
  }

  function lembarPenerima(p) {
    const i = S.identitas || {};
    const j = p.jumlah || {};
    const isi = p.baris.map((b, n) => [
      '<tr>',
      '<td style="text-align:center">' + (n + 1) + '</td>',
      '<td>' + esc(b.nama) + '</td>',
      '<td>' + esc(b.nip) + '</td>',
      '<td>' + esc(b.jabatan) + '</td>',
      '<td style="text-align:center">' + esc(b.noBukti) + '</td>',
      '<td class="num">' + b.volumeHari + '</td>',
      '<td class="num">' + b.volumeUnit + '</td>',
      '<td class="num">' + rupiah(b.tarif) + '</td>',
      '<td class="num">' + rupiah(b.kotor) + '</td>',
      '<td class="num">' + rupiah(b.pph23) + '</td>',
      '<td class="num">' + rupiah(b.penerimaan) + '</td>',
      '</tr>'
    ].join('')).join('');

    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">DAFTAR PENERIMA UANG HARIAN PERJALANAN DINAS</div></div>',
      '<div class="sp-judul"><div class="j2">BANTUAN OPERASIONAL SEKOLAH (BOS)</div>',
      '<div class="j2">NOMOR : ' + esc(p.nomor) + '</div></div>',
      '<table class="sp-penerima"><thead>',
      '<tr><th rowspan="2">No</th><th rowspan="2">Nama</th><th rowspan="2">NIP</th><th rowspan="2">Jabatan</th><th rowspan="2">No Bukti</th>',
      '<th colspan="2">VOLUME</th><th rowspan="2">JUMLAH<br>HARGA SATUAN</th><th rowspan="2">JUMLAH<br>KOTOR</th><th rowspan="2">PPh 23*</th><th rowspan="2">JUMLAH<br>PENERIMAAN</th></tr>',
      '<tr><th>Jumlah Hari</th><th>Jumlah Unit</th></tr>',
      '</thead><tbody>',
      isi,
      '<tr class="jumlah"><td colspan="5" style="text-align:center">JUMLAH</td>',
      '<td class="num">' + (j.volumeHari || 0) + '</td>',
      '<td class="num">' + (j.volumeUnit || 0) + '</td>',
      '<td></td>',
      '<td class="num">' + rupiah(j.kotor) + '</td>',
      '<td class="num">' + rupiah(j.pph23) + '</td>',
      '<td class="num">' + rupiah(j.penerimaan) + '</td></tr>',
      '</tbody></table>',
      (j.hariSeragam === false ? '<p style="font-size:10px;margin:4px 0 0">Catatan: lama perjalanan antar-penerima berbeda; kolom Jumlah Hari menampilkan yang terpanjang.</p>' : ''),
      '<div class="sp-ttd" style="gap:36px">',
      '<div class="sp-ttd-kotak"><div>Mengetahui,</div><div>Kepala SPF ' + esc(i.namaSekolah || '') + '</div><div class="nm">' + esc(i.namaKepala || '') + '</div><div>NIP. ' + esc(i.nipKepala || '') + '</div></div>',
      '<div class="sp-ttd-kotak"><div>Bendahara,</div><div>&nbsp;</div><div class="nm">' + esc(i.namaBendahara || '') + '</div><div>NIP. ' + esc(i.nipBendahara || '') + '</div></div>',
      '</div>',
      '</div>'
    ].join('');
  }

  /* ══ MUAT DATA ═══════════════════════════════════════════════════════════════ */
  async function muatIdentitas() {
    try {
      const j = await api('/api/school/profile');
      const s = j.school || {};
      S.identitas = {
        npsn: s.npsn || S.npsn, namaSekolah: s.namaSekolah || '', alamat: s.alamat || '',
        kecamatan: s.kecamatan || '', kabupaten: s.kabupaten || '',
        namaKepala: s.kepalaSekolah || '', nipKepala: s.nipKepala || '',
        namaBendahara: s.bendahara || '', nipBendahara: s.nipBendahara || ''
      };
    } catch (_) {
      const m = APP.metaSekolah ? APP.metaSekolah() : {};
      S.identitas = {
        npsn: S.npsn, namaSekolah: m.namaSekolah || '', alamat: m.alamat || '', kecamatan: m.kecamatan || '',
        kabupaten: m.kabupaten || '', namaKepala: '', nipKepala: '', namaBendahara: '', nipBendahara: ''
      };
    }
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

  async function muatReferensi() {
    try {
      const j = await api('/api/sppd/referensi');
      S.referensi = { kegiatan: j.kegiatan || [], rekening: j.rekening || [] };
    } catch (_) { S.referensi = { kegiatan: [], rekening: [] }; }
  }

  /** Isian tersimpan dimuat, lalu DIGABUNG dengan baris BKU supaya lembar langsung berisi. */
  async function muatBarisTersimpan() {
    if (!S.daftar.length) { S.tersimpan = []; bangunBaris(); return; }
    const hasil = [];
    for (const s of S.daftar) {
      try {
        const j = await api('/api/sppd/ambil?id=' + encodeURIComponent(s.id));
        const r = j.surat;
        hasil.push({
          id: r.id, nomor: r.nomor || s.nomor,
          tanggalBuat: iso(r.tanggalBuat), nama: r.pegawai.nama, nip: r.pegawai.nip,
          pangkatGolongan: r.pegawai.pangkatGolongan, jabatan: r.pegawai.jabatan,
          maksud: r.maksud, tempatTujuan: r.tempatTujuan,
          berangkat: iso(r.berangkat), kembali: iso(r.kembali), waktu: r.waktu || '',
          kodeKegiatan: r.kodeKegiatan, kodeRekening: r.kodeRekening, noBukti: r.noBukti,
          tarif: r.tarif, pph23: r.pph23, dariBku: ''
        });
      } catch (_) { /* satu baris gagal dibaca jangan menghentikan sisanya */ }
    }
    S.tersimpan = hasil;
    bangunBaris();
  }

  /* ══ KEJADIAN & MULAI ════════════════════════════════════════════════════════ */
  function pasangKejadianHalaman() {
    const papan = $('#sp-papan');
    if (papan && !papan.dataset.kejadian) {
      papan.dataset.kejadian = '1';
      papan.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-langkah]');
        if (b) pilihLangkah(b.dataset.langkah);
      });
    }
    const isi = $('#sp-langkah-isi');
    if (isi && !isi.dataset.kejadian) {
      isi.dataset.kejadian = '1';
      isi.addEventListener('change', (ev) => {
        if (ev.target.id === 'sp-triwulan') { S.triwulan = Number(ev.target.value) || 1; renderLangkah(); }
      });
      isi.addEventListener('click', (ev) => {
        const id = ev.target.id;
        if (id === 'sp-buka-datasppd') return pilihLangkah('datasppd');
        if (id === 'sp-simpan') return simpanSemua();
        if (id === 'sp-lihat-otomatis') { S.tampilOtomatis = !S.tampilOtomatis; return renderTabel(); }
        if (id === 'sp-ke-cetak') { S.cetakBaris = 0; return pilihLangkah('cetaksppd'); }
        if (id === 'sp-peg-simpan') return simpanPegawai();
      });
    }
  }

  function tampilkanKunci(pesan) {
    const k = $('#sp-kunci'); const i = $('#sp-isi');
    if (i) i.classList.add('hidden');
    if (k) { k.classList.remove('hidden'); k.innerHTML = '<b>Fitur PERSEDIAAN belum aktif</b><p>' + esc(pesan) + '</p>'; }
  }

  async function mulai(percobaan) {
    const n = Number(percobaan) || 0;
    pasangGaya();
    let me = null;
    try {
      const r = await fetch('/api/auth/me', { headers: { Accept: 'application/json' } });
      if (r.ok) me = await r.json();
    } catch (_) { me = null; }

    // JANGAN menyerah sekali gagal: pada muat-ulang pertama sesi bisa belum siap.
    if (!me || !me.authenticated || !me.user) {
      if (n < 25) { setTimeout(() => mulai(n + 1), 200); return; }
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

    if (!(S.pro && S.pro.aktif) && role !== 'SUPER_ADMIN') {
      tampilkanKunci('Paket PRO sekolah ini belum aktif, jadi SPPD belum bisa dibuat.');
      return;
    }
    const isi = $('#sp-isi');
    if (isi) isi.classList.remove('hidden');

    try {
      await muatIdentitas();
      await Promise.all([muatReferensi(), muatPegawai().catch(() => { })]);
      await muatDaftar();
      await muatBarisTersimpan();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
    S.siap = true;
    renderPapan();
    if (S.tab === 'sppd') renderLangkah();
  }

  window.BospSppd = { mulai, pilihTab, pilihLangkah, __terpasang: true, keadaan: S };
  mulai();
})();
