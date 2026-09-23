'use strict';

/**
 * public/kwitansi-ui.js — TAB PERSEDIAAN (KWITANSI)
 *
 * Dimuat oleh `app.js` (lihat "JEMBATAN TAB PERSEDIAAN"). `index.html` dan
 * `style.css` adalah ZONA BEKU, jadi menu sidebar, panel, dan seluruh gayanya
 * dibuat dari berkas ini.
 *
 * SUMBER DATA: baris BKU diambil dari `BospApp.barisBku()` — yaitu hasil pemetaan
 * PDF yang sama dengan yang tampil di tab BKU. TIDAK ada pembacaan ke tabel `bku`
 * di Supabase, sesuai arahan pemilik 2026-09-23: sekolah cukup sekali sinkron, dan
 * kwitansi menyimpan hasilnya sendiri lewat tombol SIMPAN.
 *
 * AKSES: akun sekolah + paket PRO aktif (server menegakkan lewat `/api/kwitansi*`).
 */

(function () {
  const APP = window.BospApp;
  if (!APP) return;
  if (window.BospKwitansi && window.BospKwitansi.__terpasang) return;

  const MAKS_MANUAL = 50;
  const BARIS_MANUAL_AWAL = 8;

  const K = {
    user: null,
    pro: null,
    npsn: '',
    identitas: null,
    baris: [],
    mode: 'baris',
    pilih: new Set(),
    records: [],
    recordIndex: 0,
    kodeRekening: '',
    manual: [],
    pilihan: {},
    nomor: '',
    nomorDisentuh: false,
    kwitansi: null,
    daftar: [],
    idTersimpan: null,
    logoAda: false,
    logoUrl: '',
    memuat: false,
    galatSumber: ''
  };

  /* ── alat kecil ──────────────────────────────────────────────────────────── */
  const $ = sel => document.querySelector(sel);

  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rupiah(n) {
    const angka = Math.round(Math.abs(Number(n) || 0));
    return String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function angka(n) {
    const v = Number(String(n == null ? '' : n).replace(/[^\d.-]/g, ''));
    return Number.isFinite(v) ? v : 0;
  }

  async function api(url, opsi) {
    const r = await fetch(url, opsi);
    const isi = await r.json().catch(() => null);
    if (!r.ok || !isi || isi.ok === false) {
      const e = new Error((isi && isi.error) || `Permintaan gagal (${r.status}).`);
      e.code = isi && isi.code;
      e.status = r.status;
      throw e;
    }
    return isi;
  }

  function pesanGalat(e) {
    if (!e) return 'Terjadi kesalahan.';
    if (e.code === 'PRO_REQUIRED') return 'Paket PRO belum aktif untuk akun ini.';
    if (e.code === 'ROLE_FORBIDDEN') return 'Tab PERSEDIAAN hanya untuk akun sekolah.';
    if (e.code === 'AUTH_REQUIRED') return 'Sesi login habis. Silakan login ulang.';
    return e.message || 'Terjadi kesalahan.';
  }

  /* ── gaya (disuntik dari JS; style.css tidak disentuh) ───────────────────── */
  function pasangGaya() {
    if (document.getElementById('bosp-kwitansi-css')) return;
    const s = document.createElement('style');
    s.id = 'bosp-kwitansi-css';
    s.textContent = [
      /* sub-tab */
      '.kp-subtabs{display:flex;gap:8px;margin:14px 0 16px;flex-wrap:wrap}',
      '.kp-sub{border:1px solid var(--line);background:#fff;color:var(--muted);font:700 12px/1 inherit;letter-spacing:.04em;padding:9px 16px;border-radius:999px;cursor:pointer}',
      '.kp-sub.active{background:linear-gradient(180deg,#4a95fb,#0f50c5);border-color:transparent;color:#fff;box-shadow:0 6px 14px -6px rgba(15,80,197,.7)}',
      '.kp-sub[disabled]{opacity:.55;cursor:not-allowed}',
      '.kp-sub .kp-segera{font-weight:600;font-size:10px;opacity:.8;margin-left:6px}',
      /* bar alat */
      '.kp-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line)}',
      '.kp-bar-label{font:700 11px/1 inherit;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}',
      '.kp-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}',
      '.kp-seg button{border:0;background:transparent;padding:9px 14px;font:600 12px inherit;color:var(--muted);cursor:pointer;border-right:1px solid var(--line)}',
      '.kp-seg button:last-child{border-right:0}',
      '.kp-seg button.active{background:var(--blue-hover);color:#1a4b8c;font-weight:800}',
      '.kp-inp{border:1px solid var(--line);border-radius:9px;padding:9px 11px;font:600 13px inherit;color:var(--ink);background:#fff;min-width:0}',
      '.kp-inp:focus{outline:2px solid #9dc2f5;outline-offset:0}',
      '.kp-btn{border:0;border-radius:9px;padding:10px 16px;font:700 12px inherit;letter-spacing:.03em;cursor:pointer;color:#fff;background:linear-gradient(180deg,#4a95fb,#0f50c5)}',
      '.kp-btn:hover{filter:brightness(1.06)}',
      '.kp-btn.hijau{background:linear-gradient(180deg,#43b581,#2f855a)}',
      '.kp-btn.putih{background:#fff;color:#1a4b8c;border:1px solid var(--line)}',
      '.kp-btn[disabled]{opacity:.5;cursor:not-allowed;filter:none}',
      '.kp-pil{gap:8px;display:flex;align-items:center;margin-left:auto}',
      /* layar utama: hanya satu lembar kwitansi, seperti sheet Cetak Kwitansi 40T */
      '.kp-sheet-card{background:#fff;border-radius:14px;box-shadow:var(--shadow-card);overflow:hidden}',
      '.kp-sheet-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--line);background:#fff}',
      '.kp-sheet-nav{display:flex;align-items:center;gap:14px;color:#1a4b8c;font:800 12px inherit;letter-spacing:.04em}',
      '.kp-arrow{width:34px;height:34px;border:1px solid var(--line);border-radius:9px;background:#fff;color:#1a4b8c;font:800 20px/1 inherit;cursor:pointer}',
      '.kp-arrow:hover{background:var(--blue-hover);border-color:#9dc2f5}',
      '.kp-arrow[disabled]{opacity:.35;cursor:not-allowed}',
      '.kp-sheet-actions{display:flex;align-items:center;gap:8px}',
      '.kp-sheet-stage{background:#dfe4ec;min-height:calc(100vh - 190px);padding:24px;display:flex;justify-content:center;align-items:flex-start;overflow:auto}',
      'body[data-theme="dark"] .kp-sheet-stage{background:#10192b}',
      '.kp-sheet-stage .kp-prev-inner{transform-origin:top center}',
      '@media (max-width:780px){.kp-sheet-toolbar{align-items:flex-start;flex-direction:column}.kp-sheet-actions{width:100%;flex-wrap:wrap}.kp-sheet-stage{padding:10px;justify-content:flex-start}.kp-sheet-stage .kp-prev-inner{transform-origin:top left}}',
      /* tata letak lama tetap tersedia untuk kode internal yang belum dihapus */
      '.kp-grid{display:grid;grid-template-columns:minmax(320px,1fr) minmax(420px,1.15fr);gap:18px;align-items:start}',
      '@media (max-width:1180px){.kp-grid{grid-template-columns:1fr}}',
      '.kp-head{padding:14px 16px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.kp-head h3{margin:0;font-size:14px;font-weight:800;color:#10234a;letter-spacing:.01em}',
      'body[data-theme="dark"] .kp-head h3{color:#e8eefc}',
      '.kp-head .kp-note{font:600 11.5px inherit;color:var(--muted);margin-left:auto}',
      '.kp-body{padding:14px 16px;max-height:60vh;overflow:auto}',
      /* daftar baris BKU */
      '.kp-rows{border:1px solid var(--line);border-radius:10px;overflow:hidden}',
      '.kp-row{display:grid;grid-template-columns:30px 84px 108px 1fr 100px;gap:8px;padding:9px 10px;font:600 11.5px/1.35 inherit;border-bottom:1px solid var(--grid);align-items:center}',
      '.kp-row:last-child{border-bottom:0}',
      '.kp-row.head{background:var(--row-alt);font-weight:800;color:#1a4b8c;text-transform:uppercase;font-size:10px;letter-spacing:.04em}',
      '.kp-row.off{opacity:.42}',
      '.kp-row .kp-nb{color:var(--muted)}',
      '.kp-row .kp-uang{text-align:right;font-variant-numeric:tabular-nums;font-weight:800}',
      '.kp-pilih{cursor:pointer;display:flex;align-items:center;gap:10px}',
      '.kp-kosong{padding:26px 16px;text-align:center;color:var(--muted);font:600 12.5px inherit}',
      '.kp-kode{font-family:ui-monospace,Consolas,monospace;font-size:11px}',
      /* manual */
      '.kp-mrow{display:grid;grid-template-columns:1fr 62px 74px 100px 106px 28px;gap:6px;margin-bottom:6px}',
      '.kp-mrow .kp-inp{padding:7px 9px;font-size:12px;font-weight:500}',
      '.kp-hapus{border:1px solid var(--line);background:#fff;border-radius:8px;cursor:pointer;color:var(--red);font-weight:800}',
      /* pratinjau F4 */
      '.kp-prev-wrap{position:relative;background:#dfe4ec;border-radius:10px;padding:12px;overflow:hidden}',
      'body[data-theme="dark"] .kp-prev-wrap{background:#10192b}',
      '.kp-prev-inner{position:relative;transform-origin:top left}',
      /* kunci PRO */
      '.kp-kunci{margin:18px 0;padding:26px;border:1px dashed var(--line);border-radius:14px;text-align:center;background:#fff}',
      '.kp-kunci b{display:block;font-size:15px;color:#10234a;margin-bottom:6px}',
      '.kp-kunci p{color:var(--muted);font:600 12.5px/1.6 inherit;max-width:520px;margin:0 auto}',
      '.kp-galat{margin:12px 16px;padding:12px 14px;border-radius:10px;background:#fff5f5;border:1px solid #fed7d7;color:#9b2c2c;font:600 12.5px inherit}',
      /* daftar tersimpan */
      '.kp-simpanan{margin-top:14px}',
      '.kp-sim-row{display:grid;grid-template-columns:96px 1fr 116px auto;gap:10px;align-items:center;padding:9px 10px;border-bottom:1px solid var(--grid);font:600 11.5px inherit}',
      '.kp-sim-row.aktif{background:var(--blue-hover)}',
      '.kp-sim-row .kp-uang{text-align:right;font-variant-numeric:tabular-nums;font-weight:800}',
      '.kp-mini{border:1px solid var(--line);background:#fff;border-radius:8px;padding:6px 10px;font:700 11px inherit;cursor:pointer;color:#1a4b8c}',
      '.kp-mini.bahaya{color:var(--red)}',
      /* ── LEMBAR KWITANSI (F4: 210mm × 330mm) ─────────────────────────────── */
      '.kw-sheet{width:210mm;min-height:330mm;background:#fff;color:#111;padding:10mm 12mm;box-sizing:border-box;font-family:"Segoe UI",Arial,Helvetica,sans-serif;box-shadow:0 10px 30px -12px rgba(15,42,76,.45)}',
      '.kw-head{display:flex;align-items:flex-start;gap:10px}',
      '.kw-logo-slot{display:inline-flex;flex:0 0 auto}',
      '.kw-logo{width:21mm;height:21mm;object-fit:contain;flex:0 0 auto}',
      '.kw-logo.kosong{border:1px dashed #c3ccd8;border-radius:4px;display:flex;align-items:center;justify-content:center;text-align:center;color:#8b97a8;font:600 8px/1.2 inherit;padding:2px}',
      '.kw-sekolah{flex:1 1 auto;padding-top:1mm}',
      '.kw-nama-sekolah{font-size:16pt;font-weight:800;letter-spacing:.01em;line-height:1.15}',
      '.kw-alamat{font-size:9pt;margin-top:1.5mm}',
      '.kw-nomor{flex:0 0 auto;padding-top:6mm;font-size:11pt;white-space:nowrap}',
      '.kw-nomor .kw-nomor-isi{display:inline-block;min-width:26mm;background:#e9e9e9;padding:.6mm 2mm;font-weight:600;border-bottom:1px solid #999}',
      '.kw-judul{text-align:center;font-size:17pt;font-weight:800;letter-spacing:.42em;margin:7mm 0 1.4mm;text-transform:uppercase}',
      '.kw-garis{border-bottom:2.4pt double #111;margin-bottom:7mm}',
      '.kw-baris{display:flex;align-items:flex-start;font-size:11pt;margin-bottom:6.4mm}',
      '.kw-label{width:44mm;flex:0 0 auto;font-weight:600}',
      '.kw-titik{width:6mm;flex:0 0 auto}',
      '.kw-nilai{flex:1 1 auto;line-height:1.45}',
      '.kw-nilai.tebal{font-weight:700}',
      '.kw-nilai.hl{background:#e9e9e9;padding:.4mm 1.5mm}',
      '.kw-keg{font-size:10.5pt;margin:0 0 9mm 50mm}',
      '.kw-ttd{display:flex;gap:6mm;font-size:10.5pt}',
      '.kw-ttd > div{flex:1 1 0;min-width:0}',
      '.kw-ttd .kanan{text-align:left;padding-left:12mm}',
      '.kw-tengah{text-align:left;padding-left:6mm}',
      '.kw-ruang{height:22mm}',
      '.kw-nama{font-weight:800;text-decoration:underline;text-underline-offset:2px}',
      '.kw-nip{font-weight:600}',
      '.kw-nominal{display:flex;align-items:center;gap:4mm;font-size:11pt;margin-top:3mm;background:#e9e9e9;padding:1.6mm 3mm;width:78mm}',
      '.kw-nominal b{font-weight:800}',
      '.kw-nominal .kw-nilai-nominal{text-decoration:underline;font-style:italic;font-weight:800;color:#0b3fa8;font-size:12pt}',
      /* area cetak: hanya lembar kwitansi yang tampil */
      '#bosp-kwitansi-cetak{display:none}',
      '@page{size:210mm 330mm;margin:0}',
      '@media print{',
      '  body.cetak-kwitansi{background:#fff}',
      '  body.cetak-kwitansi > *{display:none !important}',
      '  body.cetak-kwitansi > #bosp-kwitansi-cetak{display:block !important}',
      '  #bosp-kwitansi-cetak .kw-sheet{box-shadow:none;margin:0}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ── menu sidebar ────────────────────────────────────────────────────────── */
  function pasangMenu() {
    if (document.querySelector('.nav-item[data-module="persediaan"]')) return;
    const nav = document.getElementById('nav');
    if (!nav) return;
    const btn = document.createElement('button');
    btn.className = 'nav-item';
    btn.dataset.module = 'persediaan';
    btn.innerHTML = '<svg class="nav-ico"><use href="#i-box"/></svg>PERSEDIAAN';
    btn.addEventListener('click', () => APP.switchModule('persediaan'));
    // Ditaruh setelah BHP — berdekatan dengan pekerjaan berkas, sebelum UNDUH.
    const unduh = nav.querySelector('.nav-item[data-module="unduh"]');
    if (unduh) nav.insertBefore(btn, unduh);
    else nav.appendChild(btn);
    btn.dataset.tooltip = 'PERSEDIAAN';
    btn.title = 'PERSEDIAAN';
    btn.setAttribute('aria-label', 'PERSEDIAAN');
  }

  /* ── kerangka panel ──────────────────────────────────────────────────────── */
  function pasangPanel() {
    if (document.getElementById('panel-persediaan')) return;
    const isi = document.querySelector('main.content');
    if (!isi) return;

    const panel = document.createElement('section');
    panel.id = 'panel-persediaan';
    panel.className = 'panel';
    panel.innerHTML = [
      '<div class="page-head">',
      '  <div class="editor-title-row"><h2>KWITANSI</h2></div>',
      '  <p class="period">Cetak Kwitansi 40T · gunakan tombol atas/bawah untuk berpindah data</p>',
      '</div>',
      '<div id="kp-kunci" class="kp-kunci hidden"></div>',
      '<div id="kp-isi" class="hidden">',
      '  <div class="kp-sheet-card">',
      '    <div class="kp-sheet-toolbar">',
      '      <div class="kp-sheet-nav">',
      '        <button type="button" class="kp-arrow" id="kp-atas" aria-label="Kwitansi sebelumnya" title="Kwitansi sebelumnya">↑</button>',
      '        <span id="kp-record-label">KWITANSI 0 / 0</span>',
      '        <button type="button" class="kp-arrow" id="kp-bawah" aria-label="Kwitansi berikutnya" title="Kwitansi berikutnya">↓</button>',
      '      </div>',
      '      <div class="kp-sheet-actions">',
      '        <input id="kp-logo-file" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />',
      '        <button type="button" class="kp-btn putih" id="kp-logo-btn">Unggah Logo</button>',
      '        <button type="button" class="kp-btn hijau" id="kp-simpan">Simpan</button>',
      '        <button type="button" class="kp-btn" id="kp-cetak">Cetak F4</button>',
      '      </div>',
      '    </div>',
      '    <div class="kp-sheet-stage"><div class="kp-prev-inner" id="kp-prev"></div></div>',
      '    <div id="kp-daftar" class="hidden"></div>',
      '  </div>',
      '</div>'
    ].join('\n');
    isi.appendChild(panel);

    // Lembar cetak: ditempel di body, hanya tampil saat mencetak.
    if (!document.getElementById('bosp-kwitansi-cetak')) {
      const cetak = document.createElement('div');
      cetak.id = 'bosp-kwitansi-cetak';
      document.body.appendChild(cetak);
    }
  }

  /* ── pemuatan data ───────────────────────────────────────────────────────── */
  async function muatIdentitas() {
    try {
      const j = await api('/api/school/profile');
      const s = j.school || {};
      K.identitas = {
        npsn: s.npsn || K.npsn,
        namaSekolah: s.namaSekolah || '',
        alamat: s.alamat || '',
        kecamatan: s.kecamatan || '',
        namaKepala: s.kepalaSekolah || '',
        nipKepala: s.nipKepala || '',
        namaBendahara: s.bendahara || '',
        nipBendahara: s.nipBendahara || ''
      };
    } catch (e) {
      // Profil sekolah belum lengkap bukan alasan menghentikan halaman: seluruh
      // isian kwitansi tetap bisa diketik manual, dan itu memang disediakan.
      K.identitas = {
        npsn: K.npsn,
        namaSekolah: (APP.metaSekolah().namaSekolah || ''),
        alamat: '', kecamatan: (APP.metaSekolah().kecamatan || ''),
        namaKepala: '', nipKepala: '', namaBendahara: '', nipBendahara: ''
      };
    }
  }

  async function muatDaftar() {
    const j = await api('/api/kwitansi');
    K.daftar = j.daftar || [];
    K.logoAda = Boolean(j.logoAda);
    if (!K.nomorDisentuh) K.nomor = j.nomorSaran || 'BNU01';
    const kolom = $('#kp-nomor');
    if (kolom && !K.nomorDisentuh) kolom.value = K.nomor;
    return j;
  }

  function muatBaris() {
    K.baris = APP.barisBku() || [];
    K.pilih = new Set();
    K.records = K.baris
      .map((r, i) => ({ row: r, sourceIndex: i }))
      .filter(x => angka(x.row.pengeluaran) > 0);
    if (K.recordIndex >= K.records.length) K.recordIndex = Math.max(0, K.records.length - 1);
    K.galatSumber = '';
    const adaUang = K.records.length;
    if (!K.baris.length) {
      K.galatSumber = 'Belum ada data BKU. Buka tab BKU lalu unggah PDF-nya lebih dulu — kwitansi mengambil baris dari hasil pemetaan PDF itu, bukan dari basis data.';
    } else if (!adaUang) {
      K.galatSumber = 'Data BKU sudah ada, tetapi belum ada baris pengeluaran. Kwitansi hanya untuk uang keluar.';
    }
    return adaUang;
  }

  /* ── panel sumber (kiri) ─────────────────────────────────────────────────── */
  function renderSumber() {
    const host = $('#kp-src');
    const judul = $('#kp-src-judul');
    const note = $('#kp-src-note');
    if (!host) return;

    if (K.galatSumber) {
      judul.textContent = 'KWITANSI';
      note.textContent = '';
      host.innerHTML = `<div class="kp-kosong">${esc(K.galatSumber)}</div>`;
      return;
    }

    if (K.mode === 'manual') {
      judul.textContent = 'BARIS MANUAL';
      note.textContent = `${K.manual.length} baris (maks ${MAKS_MANUAL})`;
      const baris = K.manual.map((m, i) => [
        '<div class="kp-mrow">',
        `<input class="kp-inp" data-m="${i}" data-f="uraian" placeholder="Uraian pembayaran" value="${esc(m.uraian || '')}" />`,
        `<input class="kp-inp" data-m="${i}" data-f="volume" placeholder="Vol" value="${esc(m.volume ?? '')}" />`,
        `<input class="kp-inp" data-m="${i}" data-f="satuan" placeholder="Satuan" value="${esc(m.satuan || '')}" />`,
        `<input class="kp-inp" data-m="${i}" data-f="biayaSatuan" placeholder="Biaya satuan" value="${esc(m.biayaSatuan ?? '')}" />`,
        `<input class="kp-inp" data-m="${i}" data-f="jumlah" placeholder="Jumlah" value="${esc(m.jumlah ?? '')}" />`,
        `<button type="button" class="kp-hapus" data-hapus="${i}" title="Hapus baris">&times;</button>`,
        '</div>'
      ].join('')).join('');
      host.innerHTML = baris + '<button type="button" class="kp-mini" id="kp-tambah" style="margin-top:8px">+ Tambah baris</button>';
      return;
    }

    if (K.mode === 'rekening') {
      judul.textContent = 'PILIH KODE REKENING';
      const peta = new Map();
      for (const r of K.baris) {
        const kode = String(r.kodeRekening || '').trim();
        if (!kode || angka(r.pengeluaran) <= 0) continue;
        const kini = peta.get(kode) || { kode, total: 0, jumlah: 0, uraian: '' };
        kini.total += angka(r.pengeluaran);
        kini.jumlah += 1;
        // Contoh uraian dari baris BKU-nya sendiri — supaya kode tidak tampil telanjang
        // tanpa keterangan. Uraian resmi kode rekening tetap diisi oleh mesin kwitansi.
        if (!kini.uraian && String(r.uraian || '').trim()) kini.uraian = String(r.uraian).trim();
        peta.set(kode, kini);
      }
      const daftar = [...peta.values()].sort((a, b) => b.total - a.total);
      note.textContent = `${daftar.length} kode rekening`;
      if (!daftar.length) {
        host.innerHTML = '<div class="kp-kosong">Tidak ada baris pengeluaran dengan kode rekening.</div>';
        return;
      }
      host.innerHTML = [
        '<div class="kp-rows">',
        '<div class="kp-row head"><span></span><span class="kp-kode">KODE</span><span>JML</span><span>URAIAN</span><span class="kp-uang">TOTAL</span></div>',
        ...daftar.map(d => [
          `<label class="kp-row kp-pilih ${K.kodeRekening === d.kode ? '' : 'off'}">`,
          `<input type="radio" name="kp-rek" value="${esc(d.kode)}" ${K.kodeRekening === d.kode ? 'checked' : ''} />`,
          `<span class="kp-kode">${esc(d.kode)}</span>`,
          `<span class="kp-nb">${d.jumlah} baris</span>`,
          `<span class="kp-nb">${esc(d.uraian || '-')}</span>`,
          `<span class="kp-uang">${rupiah(d.total)}</span>`,
          '</label>'
        ].join('')),
        '</div>'
      ].join('');
      return;
    }

    // mode: per baris BKU
    judul.textContent = 'BARIS BKU';
    const layak = K.baris.map((r, i) => ({ r, i })).filter(x => angka(x.r.pengeluaran) > 0);
    note.textContent = `${K.pilih.size} dari ${layak.length} baris dicentang`;
    host.innerHTML = [
      '<div class="kp-rows">',
      '<div class="kp-row head"><span></span><span>TGL</span><span class="kp-kode">KODE REK</span><span>URAIAN</span><span class="kp-uang">JUMLAH</span></div>',
      ...layak.map(({ r, i }) => [
        `<label class="kp-row kp-pilih ${K.pilih.has(i) ? '' : 'off'}">`,
        `<input type="checkbox" data-baris="${i}" ${K.pilih.has(i) ? 'checked' : ''} />`,
        `<span class="kp-nb">${esc(r.tanggal || '-')}</span>`,
        `<span class="kp-kode">${esc(r.kodeRekening || '-')}</span>`,
        `<span>${esc(r.uraian || '-')}<br><span class="kp-nb">No. ${esc(r.nomorBukti || '-')}</span></span>`,
        `<span class="kp-uang">${rupiah(r.pengeluaran)}</span>`,
        '</label>'
      ].join('')),
      '</div>'
    ].join('');
  }

  /* ── isian kwitansi (kanan) ──────────────────────────────────────────────── */
  function isian() {
    return K.pilihan || {};
  }

  function renderIsian() {
    const host = $('#kp-isian');
    if (!host) return;
    const p = isian();
    const id = K.identitas || {};
    const f = (nama, label, nilai, lebar) => [
      '<div style="margin-bottom:9px">',
      `<div class="kp-bar-label" style="margin-bottom:4px">${esc(label)}</div>`,
      `<input class="kp-inp" style="width:${lebar || '100%'}" data-p="${nama}" value="${esc(nilai == null ? '' : nilai)}" />`,
      '</div>'
    ].join('');

    host.innerHTML = [
      f('penerima', 'Sudah terima dari', p.penerima != null ? p.penerima : `KSPF ${id.namaSekolah || ''}`),
      f('untukPembayaran', 'Untuk Pembayaran', p.untukPembayaran != null ? p.untukPembayaran : (K.kwitansi ? K.kwitansi.untukPembayaran : '')),
      f('keteranganKegiatan', 'Keg. (keterangan kegiatan)', p.keteranganKegiatan != null ? p.keteranganKegiatan : (K.kwitansi ? K.kwitansi.keteranganKegiatan : '')),
      '<div style="display:flex;gap:8px">',
      `<div style="flex:1">${f('namaMengetahui', 'Nama KSPF / Kepala', p.namaMengetahui != null ? p.namaMengetahui : id.namaKepala)}</div>`,
      `<div style="flex:1">${f('nipMengetahui', 'NIP KSPF', p.nipMengetahui != null ? p.nipMengetahui : id.nipKepala)}</div>`,
      '</div>',
      '<div style="display:flex;gap:8px">',
      `<div style="flex:1">${f('namaBendahara', 'Nama Bendahara', p.namaBendahara != null ? p.namaBendahara : id.namaBendahara)}</div>`,
      `<div style="flex:1">${f('nipBendahara', 'NIP Bendahara', p.nipBendahara != null ? p.nipBendahara : id.nipBendahara)}</div>`,
      '</div>',
      '<div style="display:flex;gap:8px">',
      `<div style="flex:1">${f('tanggalBayar', 'Lunas dibayar tgl.', p.tanggalBayar != null ? p.tanggalBayar : (K.kwitansi ? K.kwitansi.tanggalBayar : ''))}</div>`,
      `<div style="flex:1">${f('tempat', 'Tempat', p.tempat != null ? p.tempat : (id.kecamatan || ''))}</div>`,
      `<div style="flex:1">${f('namaPenerima', 'Diterima oleh (nama)', p.namaPenerima)}</div>`,
      '</div>',
      f('total', 'Nominal (Rp) — boleh ditimpa', p.total != null ? p.total : (K.kwitansi ? K.kwitansi.total : ''), '180px'),
      '<div class="kp-note" id="kp-terbilang" style="margin-top:2px"></div>'
    ].join('');
  }

  /* ── lembar kwitansi ─────────────────────────────────────────────────────── */
  function lembarKwitansi(kw) {
    if (!kw) return '<div class="kp-kosong">Isi kwitansi belum bisa dihitung.</div>';
    const s = kw.sekolah || {};
    const pej = kw.pejabat || {};
    const men = pej.mengetahui || {};
    const ben = pej.bendahara || {};
    const pene = pej.penerima || {};
    // Logo: kalau sekolah belum mengunggah (atau berkasnya hilang), tampil kotak
    // penanda supaya posisinya jelas dan kwitansi tidak terlihat rusak.
    const logoCadangan = '<span class="kw-logo kosong" style="display:none">LOGO<br>SEKOLAH</span>';
    const logo = K.logoAda
      ? '<span class="kw-logo-slot">'
        + `<img class="kw-logo" src="/api/kwitansi/logo?v=${encodeURIComponent(K.logoUrl)}" alt="Logo sekolah"`
        + ' onerror="this.style.display=&quot;none&quot;;var p=this.nextElementSibling;if(p)p.style.display=&quot;flex&quot;;" />'
        + logoCadangan
        + '</span>'
      : '<span class="kw-logo-slot"><span class="kw-logo kosong" style="display:flex">LOGO<br>SEKOLAH</span></span>';

    return [
      '<div class="kw-sheet">',
      '  <div class="kw-head">',
      logo,
      '    <div class="kw-sekolah">',
      `      <div class="kw-nama-sekolah">${esc(s.nama || '')}</div>`,
      s.alamat ? `      <div class="kw-alamat">${esc(s.alamat)}</div>` : '',
      '    </div>',
      `    <div class="kw-nomor">Nomor : <span class="kw-nomor-isi">${esc(kw.nomor || '')}</span></div>`,
      '  </div>',
      '  <div class="kw-judul">Kwitansi</div>',
      '  <div class="kw-garis"></div>',
      '  <div class="kw-baris"><div class="kw-label">Sudah terima dari</div><div class="kw-titik">:</div>',
      `    <div class="kw-nilai tebal">${esc(kw.penerima || '')}</div></div>`,
      '  <div class="kw-baris"><div class="kw-label">Uang Sebesar</div><div class="kw-titik">:</div>',
      `    <div class="kw-nilai tebal hl">${esc(kw.terbilang || '')}</div></div>`,
      '  <div class="kw-baris"><div class="kw-label">Untuk Pembayaran</div><div class="kw-titik">:</div>',
      `    <div class="kw-nilai">${esc(kw.untukPembayaran || '')}</div></div>`,
      kw.keteranganKegiatan ? `  <div class="kw-keg">Keg. ${esc(kw.keteranganKegiatan)}</div>` : '<div style="height:9mm"></div>',
      '  <div class="kw-ttd">',
      '    <div>',
      '      <div>Mengetahui</div>',
      `      <div>${esc(men.jabatan || '')}</div>`,
      '      <div class="kw-ruang"></div>',
      `      <div class="kw-nama">${esc(men.nama || '')}</div>`,
      `      <div class="kw-nip">${men.nip ? 'NIP. ' + esc(men.nip) : '&nbsp;'}</div>`,
      '    </div>',
      '    <div class="kw-tengah">',
      `      <div>Lunas dibayar tgl. ${esc(kw.tanggalBayar || '')}</div>`,
      `      <div>${esc(ben.jabatan || '')}</div>`,
      '      <div class="kw-ruang"></div>',
      `      <div class="kw-nama">${esc(ben.nama || '')}</div>`,
      `      <div class="kw-nip">${ben.nip ? 'NIP. ' + esc(ben.nip) : '&nbsp;'}</div>`,
      '    </div>',
      '    <div class="kanan">',
      `      <div>${esc(kw.tempat || '')},&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${esc(kw.tahun || '')}</div>`,
      '      <div>Diterima Oleh</div>',
      '      <div class="kw-ruang"></div>',
      `      <div class="kw-nama">${pene.nama ? esc(pene.nama) : '( ' + '&nbsp;'.repeat(18) + ' )'}</div>`,
      '      <div class="kw-nip">&nbsp;</div>',
      '    </div>',
      '  </div>',
      '  <div class="kw-nominal"><span>Nominal :</span><b>Rp.</b>',
      `    <span class="kw-nilai-nominal">${esc(kw.totalTeks || '0')}</span></div>`,
      '</div>'
    ].join('\n');
  }

  function ukurPratinjau() {
    const wrap = document.querySelector('.kp-sheet-stage');
    const inner = $('#kp-prev');
    if (!wrap || !inner) return;
    const lembar = inner.querySelector('.kw-sheet');
    if (!lembar) return;
    const lebarTersedia = Math.max(280, wrap.clientWidth - 48);
    const skala = Math.min(1, lebarTersedia / lembar.offsetWidth);
    inner.style.transform = `scale(${skala})`;
    inner.style.height = `${Math.round(lembar.offsetHeight * skala)}px`;
    inner.style.width = `${Math.round(lembar.offsetWidth * skala)}px`;
  }

  function renderPratinjau() {
    const host = $('#kp-prev');
    if (!host) return;
    host.innerHTML = lembarKwitansi(K.kwitansi);
    const info = $('#kp-terbilang');
    if (info) {
      info.textContent = K.kwitansi ? `Terbilang: ${K.kwitansi.terbilang}` : '';
    }
    ukurPratinjau();
    renderRecordNav();
  }

  function renderRecordNav() {
    const label = $('#kp-record-label');
    const atas = $('#kp-atas');
    const bawah = $('#kp-bawah');
    const total = K.records.length;
    if (label) label.textContent = total ? `KWITANSI ${K.recordIndex + 1} / ${total}` : 'KWITANSI 0 / 0';
    if (atas) atas.disabled = total < 2 || K.recordIndex <= 0;
    if (bawah) bawah.disabled = total < 2 || K.recordIndex >= total - 1;
  }

  function renderDaftar() {
    const host = $('#kp-daftar');
    const jml = $('#kp-jml');
    if (!host) return;
    // Daftar tersimpan tidak ditampilkan di layar utama. Rekor aktif diganti
    // dengan ↑/↓, persis seperti navigasi sheet/record yang diminta pemilik.
    if (jml) jml.textContent = `${K.daftar.length} tersimpan`;
    host.classList.add('hidden');
    if (!K.daftar.length) {
      host.innerHTML = '<div class="kp-kosong">Belum ada kwitansi tersimpan. Kwitansi yang disimpan tersimpan terpisah dari data yang disinkron ke basis data.</div>';
      return;
    }
    host.innerHTML = [
      '<div class="kp-rows">',
      ...K.daftar.map(d => [
        `<div class="kp-sim-row ${K.idTersimpan === d.id ? 'aktif' : ''}">`,
        `<span class="kp-kode">${esc(d.nomor || '-')}</span>`,
        `<span>${esc(d.untukPembayaran || '-')}<br><span class="kp-nb">${esc(d.modeLabel || '')} · ${esc(d.tanggalBayar || '')}</span></span>`,
        `<span class="kp-uang">${rupiah(d.total)}</span>`,
        `<span style="display:flex;gap:6px"><button type="button" class="kp-mini" data-buka="${esc(d.id)}">Buka</button><button type="button" class="kp-mini bahaya" data-buang="${esc(d.id)}">Hapus</button></span>`,
        '</div>'
      ].join('')),
      '</div>'
    ].join('');
  }

  /* ── hitung + jaga fokus saat mengetik ───────────────────────────────────── */
  let timerHitung = null;

  function sinkronFieldOtomatis() {
    if (!K.kwitansi) return;
    const pasangan = {
      untukPembayaran: K.kwitansi.untukPembayaran,
      keteranganKegiatan: K.kwitansi.keteranganKegiatan,
      tanggalBayar: K.kwitansi.tanggalBayar,
      total: K.kwitansi.total
    };
    for (const [nama, nilai] of Object.entries(pasangan)) {
      if (K.pilihan[nama] !== undefined && K.pilihan[nama] !== '') continue;
      const kolom = document.querySelector(`#kp-isian [data-p="${nama}"]`);
      if (kolom && document.activeElement !== kolom) kolom.value = nilai == null ? '' : nilai;
    }
  }

  async function hitung() {
    if (!K.identitas) return;
    if (timerHitung) { clearTimeout(timerHitung); timerHitung = null; }
    try {
      const j = await api('/api/kwitansi/susun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: K.mode,
          baris: K.baris,
          pilih: K.mode === 'baris' && K.records.length
            ? [K.records[K.recordIndex].sourceIndex]
            : [...K.pilih],
          kodeRekening: K.kodeRekening,
          manual: K.manual,
          identitas: K.identitas,
          nomor: K.nomor,
          pilihan: K.pilihan
        })
      });
      K.kwitansi = j.kwitansi;
      renderPratinjau();
      sinkronFieldOtomatis();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
  }

  function hitungTertunda() {
    if (timerHitung) clearTimeout(timerHitung);
    timerHitung = setTimeout(hitung, 350);
  }

  function recordSaatIni() {
    return K.records[K.recordIndex] || null;
  }

  function pilihRecord(index) {
    if (!K.records.length) return;
    const next = Math.max(0, Math.min(K.records.length - 1, index));
    if (next === K.recordIndex && K.kwitansi) return;
    K.recordIndex = next;
    const rec = recordSaatIni();
    K.mode = 'baris';
    K.pilih = rec ? new Set([rec.sourceIndex]) : new Set();
    K.idTersimpan = null;
    K.nomorDisentuh = false;
    K.pilihan = {};
    K.kwitansi = null;
    hitung();
  }

  function renderModeAktif() {
    document.querySelectorAll('#kp-mode button').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === K.mode);
    });
    const kolom = $('#kp-nomor');
    if (kolom && kolom.value !== K.nomor) kolom.value = K.nomor;
  }

  /* ── simpan / cetak / logo ───────────────────────────────────────────────── */
  async function simpan() {
    if (!K.kwitansi) return;
    if (!angka(K.kwitansi.total)) {
      APP.toast('Nominal masih nol — belum ada yang bisa disimpan.', true);
      return;
    }
    // Nomor tetap menjadi bagian dari lembar kwitansi; pada tampilan ringkas
    // tidak ada panel isian terpisah, jadi ambil dari state yang sedang aktif.
    const nomor = String(K.nomor || K.kwitansi.nomor || '').trim();
    if (!nomor) {
      APP.toast('Nomor kwitansi masih kosong.', true);
      return;
    }
    K.kwitansi.nomor = nomor;
    K.nomor = nomor;
    const tombol = $('#kp-simpan');
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Menyimpan...'; }
    try {
      const j = await api('/api/kwitansi/simpan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kwitansi: K.kwitansi, id: K.idTersimpan })
      });
      K.idTersimpan = j.kwitansi.id;
      APP.toast(j.baru ? `Kwitansi ${nomor} tersimpan.` : `Kwitansi ${nomor} diperbarui.`);
      K.nomorDisentuh = false;
      await muatDaftar().catch(() => null);
      renderDaftar();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    } finally {
      if (tombol) { tombol.disabled = false; tombol.textContent = 'Simpan'; }
    }
  }

  function cetak() {
    if (!K.kwitansi || !angka(K.kwitansi.total)) {
      APP.toast('Belum ada nominal untuk dicetak.', true);
      return;
    }
    const wadah = document.getElementById('bosp-kwitansi-cetak');
    if (!wadah) return;
    wadah.innerHTML = lembarKwitansi(K.kwitansi);
    document.body.classList.add('cetak-kwitansi');
    const bersih = () => document.body.classList.remove('cetak-kwitansi');
    window.addEventListener('afterprint', bersih, { once: true });
    // Jeda kecil supaya lembar cetak selesai digambar sebelum dialog cetak muncul.
    setTimeout(() => {
      window.print();
      setTimeout(bersih, 2000);
    }, 80);
  }

  async function unggahLogo(berkas) {
    if (!berkas) return;
    const fd = new FormData();
    fd.append('logo', berkas);
    try {
      await api('/api/kwitansi/logo', { method: 'POST', body: fd });
      K.logoAda = true;
      K.logoUrl = String(Date.now());
      APP.toast('Logo sekolah tersimpan dan akan muncul di kwitansi.');
      renderPratinjau();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
  }

  /* ── buka / hapus kwitansi tersimpan ─────────────────────────────────────── */
  async function bukaKwitansi(id) {
    try {
      const j = await api('/api/kwitansi/ambil?id=' + encodeURIComponent(id));
      const kw = j.kwitansi;
      K.idTersimpan = kw.id;
      K.mode = kw.mode || 'baris';
      K.nomor = kw.nomor || '';
      K.nomorDisentuh = true;
      if (K.mode === 'rekening') K.kodeRekening = kw.kodeRekening || '';
      if (K.mode === 'manual') {
        K.manual = (kw.rincianManual || []).map(m => ({
          uraian: m.uraian, volume: m.volume, satuan: m.satuan,
          biayaSatuan: m.biayaSatuan, jumlah: m.jumlah
        }));
      }
      if (!K.manual.length) K.manual = [{ uraian: '', volume: '', satuan: '', biayaSatuan: '', jumlah: '' }];
      const pej = kw.pejabat || {};
      K.pilihan = {
        penerima: kw.penerima, untukPembayaran: kw.untukPembayaran,
        keteranganKegiatan: kw.keteranganKegiatan, tanggalBayar: kw.tanggalBayar,
        tempat: kw.tempat, total: kw.total,
        namaMengetahui: (pej.mengetahui || {}).nama, nipMengetahui: (pej.mengetahui || {}).nip,
        namaBendahara: (pej.bendahara || {}).nama, nipBendahara: (pej.bendahara || {}).nip,
        namaPenerima: (pej.penerima || {}).nama
      };
      K.kwitansi = kw;
      renderModeAktif();
      renderSumber();
      renderIsian();
      renderPratinjau();
      renderDaftar();
      const info = $('#kp-terbilang');
      if (info) info.textContent = `Terbilang: ${kw.terbilang}`;
      APP.toast(`Kwitansi ${kw.nomor || ''} dibuka.`);
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
  }

  async function hapusKwitansi(id) {
    const butir = K.daftar.find(d => d.id === id);
    if (!window.confirm(`Hapus kwitansi ${butir ? butir.nomor : ''}? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await api('/api/kwitansi/hapus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (K.idTersimpan === id) K.idTersimpan = null;
      await muatDaftar().catch(() => null);
      renderDaftar();
      APP.toast('Kwitansi dihapus.');
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
  }

  /* ── kejadian ────────────────────────────────────────────────────────────── */
  let kejadianTerpasang = false;

  function pasangKejadian() {
    if (kejadianTerpasang) return;
    kejadianTerpasang = true;

    document.querySelectorAll('#kp-mode button').forEach(btn => {
      btn.addEventListener('click', () => {
        K.mode = btn.dataset.mode;
        K.pilih = new Set();
        K.kodeRekening = '';
        if (K.mode === 'manual' && !K.manual.length) {
          K.manual = Array.from({ length: BARIS_MANUAL_AWAL }, () => ({ uraian: '', volume: '', satuan: '', biayaSatuan: '', jumlah: '' }));
        }
        K.pilihan = {};
        renderModeAktif();
        renderSumber();
        renderIsian();
        hitung();
      });
    });

    const sumber = $('#kp-src');
    if (sumber) {
      sumber.addEventListener('change', e => {
        const t = e.target;
        if (t.dataset && t.dataset.baris !== undefined) {
          const i = Number(t.dataset.baris);
          if (t.checked) K.pilih.add(i); else K.pilih.delete(i);
          renderSumber();
          hitung();
          return;
        }
        if (t.name === 'kp-rek') {
          K.kodeRekening = t.value;
          renderSumber();
          hitung();
        }
      });
      sumber.addEventListener('input', e => {
        const t = e.target;
        if (t.dataset && t.dataset.m !== undefined && t.dataset.f) {
          const i = Number(t.dataset.m);
          if (!K.manual[i]) return;
          K.manual[i][t.dataset.f] = t.value;
          hitungTertunda();
        }
      });
      sumber.addEventListener('click', e => {
        const t = e.target;
        if (t.id === 'kp-tambah') {
          if (K.manual.length >= MAKS_MANUAL) { APP.toast(`Maksimal ${MAKS_MANUAL} baris manual.`, true); return; }
          K.manual.push({ uraian: '', volume: '', satuan: '', biayaSatuan: '', jumlah: '' });
          renderSumber();
          return;
        }
        if (t.dataset && t.dataset.hapus !== undefined) {
          K.manual.splice(Number(t.dataset.hapus), 1);
          if (!K.manual.length) K.manual.push({ uraian: '', volume: '', satuan: '', biayaSatuan: '', jumlah: '' });
          renderSumber();
          hitung();
        }
      });
    }

    const isianHost = $('#kp-isian');
    if (isianHost) {
      isianHost.addEventListener('input', e => {
        const t = e.target;
        if (!t.dataset || !t.dataset.p) return;
        const nilai = t.value;
        if (nilai === '') delete K.pilihan[t.dataset.p];
        else K.pilihan[t.dataset.p] = nilai;
        hitungTertunda();
      });
    }

    const kolomNomor = $('#kp-nomor');
    if (kolomNomor) {
      kolomNomor.addEventListener('input', () => {
        K.nomor = kolomNomor.value;
        K.nomorDisentuh = true;
        if (K.kwitansi) { K.kwitansi.nomor = K.nomor; renderPratinjau(); }
      });
    }

    const tombolLogo = $('#kp-logo-btn');
    const berkasLogo = $('#kp-logo-file');
    if (tombolLogo && berkasLogo) {
      tombolLogo.addEventListener('click', () => berkasLogo.click());
      berkasLogo.addEventListener('change', () => {
        unggahLogo(berkasLogo.files && berkasLogo.files[0]);
        berkasLogo.value = '';
      });
    }

    const tombolAtas = $('#kp-atas');
    const tombolBawah = $('#kp-bawah');
    if (tombolAtas) tombolAtas.addEventListener('click', () => pilihRecord(K.recordIndex - 1));
    if (tombolBawah) tombolBawah.addEventListener('click', () => pilihRecord(K.recordIndex + 1));
    const tombolSimpan = $('#kp-simpan');
    if (tombolSimpan) tombolSimpan.addEventListener('click', simpan);
    const tombolCetak = $('#kp-cetak');
    if (tombolCetak) tombolCetak.addEventListener('click', cetak);

    const daftarHost = $('#kp-daftar');
    if (daftarHost) {
      daftarHost.addEventListener('click', e => {
        const t = e.target;
        if (t.dataset && t.dataset.buka) bukaKwitansi(t.dataset.buka);
        else if (t.dataset && t.dataset.buang) hapusKwitansi(t.dataset.buang);
      });
    }

    window.addEventListener('resize', ukurPratinjau);
  }

  /* ── dipanggil app.js saat tab PERSEDIAAN dibuka ─────────────────────────── */
  async function tampilkan() {
    if (!K.identitas) return;
    if (!K.user) return;
    const boleh = K.pro && K.pro.aktif;
    if (!boleh) return; // panel kunci sudah tampil di tempatnya

    muatBaris();
    // Satu kwitansi langsung aktif; navigasi ↑/↓ mengganti baris BKU yang dibaca.
    if (K.records.length && K.pilih.size === 0) {
      K.pilih = new Set([K.records[K.recordIndex].sourceIndex]);
    }
    renderSumber();
    renderIsian();
    await hitung();
    try {
      await muatDaftar();
      renderDaftar();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
    ukurPratinjau();
  }

  /* ── mulai ───────────────────────────────────────────────────────────────── */
  function tampilkanKunci(pesan) {
    const kunci = $('#kp-kunci');
    const isi = $('#kp-isi');
    if (isi) isi.classList.add('hidden');
    if (!kunci) return;
    kunci.classList.remove('hidden');
    kunci.innerHTML = [
      '<b>Fitur PERSEDIAAN belum aktif</b>',
      `<p>${esc(pesan)}</p>`
    ].join('');
  }

  async function mulai() {
    pasangGaya();
    let me = null;
    try {
      const r = await fetch('/api/auth/me', { headers: { Accept: 'application/json' } });
      if (r.ok) me = await r.json();
    } catch (_) { me = null; }
    if (!me || !me.authenticated || !me.user) return;

    const role = me.user.role;
    // Khusus akun sekolah. Admin wilayah tidak memakai tab ini.
    if (!['USER', 'SEKOLAH', 'SUPER_ADMIN'].includes(role)) return;

    K.user = me.user;
    K.pro = me.pro || null;
    K.npsn = String(me.user.npsn || '').trim();
    K.manual = Array.from({ length: BARIS_MANUAL_AWAL }, () => ({ uraian: '', volume: '', satuan: '', biayaSatuan: '', jumlah: '' }));

    pasangMenu();
    pasangPanel();

    if (!(K.pro && K.pro.aktif) && role !== 'SUPER_ADMIN') {
      const sampai = K.pro && K.pro.proUntil
        ? ` Masa aktif terakhir: ${new Date(K.pro.proUntil).toLocaleDateString('id-ID')}.`
        : '';
      tampilkanKunci('Paket PRO sekolah ini belum aktif, jadi kwitansi belum bisa dibuat.' + sampai
        + ' Buka menu akun di kanan atas untuk mengaktifkan paket PRO.');
      return;
    }

    const isi = $('#kp-isi');
    if (isi) isi.classList.remove('hidden');

    await muatIdentitas();
    pasangKejadian();
    try {
      await muatDaftar();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
    renderModeAktif();
    muatBaris();
    if (K.records.length && K.pilih.size === 0) K.pilih = new Set([K.records[K.recordIndex].sourceIndex]);
    renderSumber();
    renderIsian();
    renderDaftar();
    await hitung();

    // Kalau tab terakhir yang dipakai memang PERSEDIAAN, `switchModule` sudah
    // memanggil kita SEBELUM panel ini ada. Jadi pastikan panelnya aktif sendiri,
    // supaya tidak ada halaman yang tampak kosong setelah muat ulang.
    if (APP.state && APP.state.current === 'persediaan') {
      const panel = $('#panel-persediaan');
      if (panel && !panel.classList.contains('active')) {
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        panel.classList.add('active');
      }
    }
  }

  window.BospKwitansi = { tampilkan, mulai, __terpasang: true, keadaan: K };
  mulai();
})();
