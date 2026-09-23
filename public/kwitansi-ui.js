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

  const K = {
    user: null,
    pro: null,
    npsn: '',
    identitas: null,
    baris: [],
    mode: 'rekening',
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
      /* bar alat */
      '.kp-btn{border:0;border-radius:9px;padding:10px 16px;font:700 12px inherit;letter-spacing:.03em;cursor:pointer;color:#fff;background:linear-gradient(180deg,#4a95fb,#0f50c5)}',
      '.kp-btn:hover{filter:brightness(1.06)}',
      '.kp-btn.hijau{background:linear-gradient(180deg,#43b581,#2f855a)}',
      '.kp-btn.putih{background:#fff;color:#1a4b8c;border:1px solid var(--line)}',
      '.kp-btn[disabled]{opacity:.5;cursor:not-allowed;filter:none}',
      /* layar utama: hanya satu lembar kwitansi, seperti sheet Cetak Kwitansi 40T */
      /* Kartu dibatasi tinggi viewport supaya LEMBAR-nya yang menggeser sendiri dan
         PAGER di bawah lembar selalu kelihatan — sama seperti tab BKU. */
      '.kp-sheet-card{background:#fff;border-radius:14px;box-shadow:var(--shadow-card);overflow:hidden;display:flex;flex-direction:column;max-height:calc(100vh - 215px)}',
      '.kp-sheet-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--line);background:#fff}',
      '.kp-sheet-caption{display:flex;align-items:center;gap:12px;color:#1a4b8c;font:800 12px inherit;letter-spacing:.04em}',
      '.kp-sheet-caption span{font:600 11px inherit;color:var(--muted);letter-spacing:0}',
      '.kp-chip{margin-left:4px;padding:3px 9px;border-radius:999px;background:var(--blue-hover);color:#1a4b8c;font:800 11px ui-monospace,Consolas,monospace;white-space:nowrap}',
      '.kp-sheet-actions{display:flex;align-items:center;gap:8px}',
      '.kp-sheet-stage{background:#dfe4ec;flex:1 1 auto;min-height:240px;padding:24px;display:flex;justify-content:center;align-items:flex-start;overflow:auto}',
      'body[data-theme="dark"] .kp-sheet-stage{background:#10192b}',
      '.kp-sheet-stage .kp-prev-inner{transform-origin:top center}',
      '@media (max-width:780px){.kp-sheet-toolbar{align-items:flex-start;flex-direction:column}.kp-sheet-actions{width:100%;flex-wrap:wrap}.kp-sheet-stage{padding:10px;justify-content:flex-start}.kp-sheet-stage .kp-prev-inner{transform-origin:top left}.kp-sheet-card{max-height:calc(100vh - 140px)}}',
      /* daftar kwitansi tersimpan (dipakai Buka/Hapus) */
      '.kp-rows{border:1px solid var(--line);border-radius:10px;overflow:hidden}',
      '.kp-kosong{padding:26px 16px;text-align:center;color:var(--muted);font:600 12.5px inherit}',
      '.kp-kode{font-family:ui-monospace,Consolas,monospace;font-size:11px}',
      /* nilai di lembar yang bisa diketik langsung — meniru sel Excel yang bisa ditimpa */
      '.kw-edit{cursor:text;border-radius:3px;outline:none}',
      '.kw-edit:hover{background:#f2f6fc;box-shadow:0 0 0 1px #dbe4f2 inset}',
      '.kw-edit:focus{background:#fffbe8;box-shadow:0 0 0 2px #e0c351 inset}',
      '.kw-edit:empty::before{content:attr(data-kosong);color:#b7c0cd;font-style:italic;font-weight:500}',
      '.kp-link{border:0;background:transparent;color:var(--muted);font:700 11px inherit;cursor:pointer;text-decoration:underline;padding:4px 2px}',
      '.kp-link[disabled]{opacity:.45;cursor:default;text-decoration:none}',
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
      /* Kolom tengah dibuat lebih lebar — "Bendahara <nama sekolah>" harus satu baris,
         seperti posisi kolom G pada lembar aslinya. */
      '.kw-ttd{display:grid;grid-template-columns:1fr 1.28fr 1fr;gap:6mm;font-size:10.5pt}',
      '.kw-ttd > div{min-width:0}',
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
      '  <p class="period">Cetak Kwitansi 40T · gunakan pager di bawah lembar untuk berpindah data</p>',
      '</div>',
      '<div id="kp-kunci" class="kp-kunci hidden"></div>',
      '<div id="kp-isi" class="hidden">',
      '  <div id="kp-galat" class="kp-galat hidden"></div>',
      '  <div class="kp-sheet-card">',
      '    <div class="kp-sheet-toolbar">',
      '      <div class="kp-sheet-caption"><b>CETAK KWITANSI 40T</b><span id="kp-aktif" class="kp-chip">—</span></div>',
      '      <div class="kp-sheet-actions">',
      '        <button type="button" class="kp-link" id="kp-otomatis" disabled title="Buangkan semua ubahan, kembali ke hitungan otomatis dari baris BKU">Kembalikan otomatis</button>',
      '        <input id="kp-logo-file" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />',
      '        <button type="button" class="kp-btn putih" id="kp-logo-btn">Unggah Logo</button>',
      '        <button type="button" class="kp-btn hijau" id="kp-simpan">Simpan</button>',
      '        <button type="button" class="kp-btn" id="kp-cetak">Cetak F4</button>',
      '      </div>',
      '    </div>',
      '    <div class="kp-sheet-stage"><div class="kp-prev-inner" id="kp-prev"></div></div>',
      '    <div class="table-footer kp-sheet-footer" id="kp-footer">',
      '      <span id="kp-record-label">Menampilkan 0 dari 0 kwitansi</span>',
      '      <div class="pager" id="kp-pager"></div>',
      '    </div>',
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
    return j;
  }

  function muatBaris() {
    K.baris = APP.barisBku() || [];
    K.pilih = new Set();
    // Meniru Kwi1/Kwi2 pada workbook: baris berurutan hanya menjadi satu record
    // bila tanggal + kode rekening + nomor bukti sama. Baris nol tetap menjadi
    // pemutus kelompok, seperti rumus OFFSET pada tabel BKU asli.
    const records = [];
    let sebelumnya = null;
    K.baris.forEach((row, sourceIndex) => {
      if (angka(row.pengeluaran) <= 0) {
        sebelumnya = null;
        return;
      }
      const kunci = [row.tanggal || '', row.kodeRekening || '', row.nomorBukti || ''].join('|');
      const sama = sebelumnya && sebelumnya.kunci === kunci && sebelumnya.akhir === sourceIndex - 1;
      if (sama) {
        sebelumnya.sourceIndexes.push(sourceIndex);
        sebelumnya.rows.push(row);
        sebelumnya.total += angka(row.pengeluaran);
        sebelumnya.akhir = sourceIndex;
      } else {
        sebelumnya = {
          kunci, akhir: sourceIndex, sourceIndexes: [sourceIndex], rows: [row],
          total: angka(row.pengeluaran),
          tanggal: String(row.tanggal || '').trim(),
          kodeRekening: String(row.kodeRekening || '').trim(),
          kodeKegiatan: String(row.kodeKegiatan || '').trim(),
          nomorBukti: String(row.nomorBukti || '').trim()
        };
        records.push(sebelumnya);
      }
    });
    K.records = records;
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

  /* ── pesan bila sumber baris belum siap (pengganti panel sumber lama) ──── */
  function renderGalat() {
    const el = $('#kp-galat');
    if (!el) return;
    if (K.galatSumber) {
      el.textContent = K.galatSumber;
      el.classList.remove('hidden');
    } else {
      el.textContent = '';
      el.classList.add('hidden');
    }
  }

  /* ── ubahan langsung di lembar (pengganti panel isian yang dihapus) ─────── */
  function adaUbahan() {
    return Boolean(K.nomorDisentuh || Object.keys(K.pilihan).length);
  }

  function perbaruiTombolOtomatis() {
    const btn = $('#kp-otomatis');
    if (btn) btn.disabled = !adaUbahan();
  }

  /** Simpan satu nilai yang diketik pemilik langsung di lembar kwitansi. */
  function terapkan(nama, nilai) {
    const teks = String(nilai == null ? '' : nilai).replace(/\s+/g, ' ').trim();
    if (nama === 'nomor') {
      K.nomor = teks;
      K.nomorDisentuh = true;
      if (K.kwitansi) K.kwitansi.nomor = teks;
      return;
    }
    if (!nama) return;
    if (teks === '') delete K.pilihan[nama];
    else K.pilihan[nama] = teks;
  }

  /** Kembalikan seluruh nilai ke hitungan otomatis dari baris BKU. */
  async function kembalikanOtomatis() {
    K.pilihan = {};
    K.nomorDisentuh = false;
    try { await muatDaftar(); } catch (_) { /* nomor dibiarkan apa adanya */ }
    perbaruiTombolOtomatis();
    await hitung();
  }

  /** Badan permintaan ke server — satu sumber, dipakai hitung() dan ketik nominal. */
  function badanSusun() {
    return {
      mode: K.mode,
      baris: K.baris,
      pilih: K.records.length ? K.records[K.recordIndex].sourceIndexes : [...K.pilih],
      kodeRekening: K.kodeRekening,
      manual: K.manual,
      identitas: K.identitas,
      nomor: K.nomor,
      pilihan: K.pilihan
    };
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

    // Nilai yang bisa ditimpa langsung di lembar — seperti sel Excel yang bisa
    // diketik di atasnya. `data-p` = nama di K.pilihan; `nomor` istimewa.
    const sel = (nama, teks, kelas, kosong, judul) =>
      '<span class="kw-edit' + (kelas ? ' ' + kelas : '') + '" data-p="' + nama + '" contenteditable="true"'
      + ' spellcheck="false" role="textbox" tabindex="0"'
      + ' data-kosong="' + esc(kosong || '(kosong)') + '"'
      + ' title="' + esc(judul || 'Klik untuk mengubah') + '">' + esc(teks == null ? '' : teks) + '</span>';

    return [
      '<div class="kw-sheet">',
      '  <div class="kw-head">',
      logo,
      '    <div class="kw-sekolah">',
      `      <div class="kw-nama-sekolah">${esc(s.nama || '')}</div>`,
      s.alamat ? `      <div class="kw-alamat">${esc(s.alamat)}</div>` : '',
      '    </div>',
      '    <div class="kw-nomor">Nomor : <span class="kw-nomor-isi">'
        + sel('nomor', kw.nomor, '', '(nomor)', 'Klik untuk mengubah nomor kwitansi') + '</span></div>',
      '  </div>',
      '  <div class="kw-judul">Kwitansi</div>',
      '  <div class="kw-garis"></div>',
      '  <div class="kw-baris"><div class="kw-label">Sudah terima dari</div><div class="kw-titik">:</div>',
      '    <div class="kw-nilai tebal">' + sel('penerima', kw.penerima) + '</div></div>',
      '  <div class="kw-baris"><div class="kw-label">Uang Sebesar</div><div class="kw-titik">:</div>',
      '    <div class="kw-nilai tebal hl"><span id="kw-terbilang">' + esc(kw.terbilang || '') + '</span></div></div>',
      '  <div class="kw-baris"><div class="kw-label">Untuk Pembayaran</div><div class="kw-titik">:</div>',
      '    <div class="kw-nilai">' + sel('untukPembayaran', kw.untukPembayaran) + '</div></div>',
      '  <div class="kw-keg">Keg. ' + sel('keteranganKegiatan', kw.keteranganKegiatan) + '</div>',
      '  <div class="kw-ttd">',
      '    <div>',
      '      <div>Mengetahui</div>',
      '      <div>' + sel('jabatanMengetahui', men.jabatan, '', 'KSPF ' + (s.nama || '')) + '</div>',
      '      <div class="kw-ruang"></div>',
      '      <div class="kw-nama">' + sel('namaMengetahui', men.nama) + '</div>',
      '      <div class="kw-nip">NIP. ' + sel('nipMengetahui', men.nip, '', '(nip)') + '</div>',
      '    </div>',
      '    <div class="kw-tengah">',
      '      <div>Lunas dibayar tgl. ' + sel('tanggalBayar', kw.tanggalBayar, '', 'hh/bb/tttt') + '</div>',
      '      <div>' + sel('jabatanBendahara', ben.jabatan, '', 'Bendahara ' + (s.nama || '')) + '</div>',
      '      <div class="kw-ruang"></div>',
      '      <div class="kw-nama">' + sel('namaBendahara', ben.nama) + '</div>',
      '      <div class="kw-nip">NIP. ' + sel('nipBendahara', ben.nip, '', '(nip)') + '</div>',
      '    </div>',
      '    <div class="kanan">',
      '      <div>' + sel('tempat', kw.tempat, '', 'Purwadadi')
        + ',&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + esc(kw.tahun || '') + '</div>',
      '      <div>Diterima Oleh</div>',
      '      <div class="kw-ruang"></div>',
      '      <div class="kw-nama">' + sel('namaPenerima', pene.nama, '', '( nama )') + '</div>',
      '      <div class="kw-nip">&nbsp;</div>',
      '    </div>',
      '  </div>',
      '  <div class="kw-nominal"><span>Nominal :</span><b>Rp.</b>',
      '    <span class="kw-nilai-nominal">'
        + sel('total', kw.totalTeks || '0', '', '0', 'Klik untuk mengubah nominal — terbilang ikut berubah')
        + '</span></div>',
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
    perbaruiTombolOtomatis();
  }

  function renderRecordNav() {
    const label = $('#kp-record-label');
    const pager = $('#kp-pager');
    const total = K.records.length;
    if (label) label.textContent = total ? `Menampilkan ${K.recordIndex + 1} dari ${total} kwitansi` : 'Menampilkan 0 dari 0 kwitansi';

    // Identitas data yang sedang tampil — supaya jelas kwitansi ini milik nomor
    // bukti & kode yang mana, persis yang dicetak di lembar.
    const chip = $('#kp-aktif');
    const rec = K.records[K.recordIndex];
    if (chip) {
      chip.textContent = rec
        ? `Bukti ${rec.nomorBukti || '-'} · Rek ${rec.kodeRekening || '-'} · Keg ${rec.kodeKegiatan || '-'}`
        : '—';
      chip.title = 'Kwitansi dibuat per nomor bukti + kode rekening (seperti Kwi1 lembar asli); baris "Keg." diambil dari kode kegiatan.';
    }

    if (!pager) return;
    pager.innerHTML = '';
    const make = (icon, page, disabled) => {
      const b = document.createElement('button');
      b.className = 'page-btn';
      b.disabled = disabled;
      b.setAttribute('aria-label', icon === 'chev-l' ? 'Kwitansi sebelumnya' : 'Kwitansi berikutnya');
      b.innerHTML = `<svg class="ico"><use href="#i-${icon}"/></svg>`;
      if (!disabled) b.addEventListener('click', () => pilihRecord(page - 1));
      return b;
    };
    const button = (page) => {
      const b = document.createElement('button');
      b.className = 'page-btn' + (page === K.recordIndex + 1 ? ' active' : '');
      b.textContent = String(page);
      b.dataset.page = String(page);
      if (page !== K.recordIndex + 1) b.addEventListener('click', () => pilihRecord(page - 1));
      return b;
    };
    pager.appendChild(make('chev-l', K.recordIndex, K.recordIndex <= 0));
    const pages = [];
    for (let p = 1; p <= total; p++) {
      if (total <= 7 || p === 1 || p === total || Math.abs(p - (K.recordIndex + 1)) <= 1) pages.push(p);
    }
    let previous = 0;
    for (const p of pages) {
      if (p - previous > 1) {
        const dots = document.createElement('span');
        dots.className = 'page-ellipsis';
        dots.textContent = '…';
        pager.appendChild(dots);
      }
      pager.appendChild(button(p));
      previous = p;
    }
    pager.appendChild(make('chev-r', K.recordIndex + 2, K.recordIndex >= total - 1));
  }

  function renderDaftar() {
    const host = $('#kp-daftar');
    const jml = $('#kp-jml');
    if (!host) return;
    // Daftar tersimpan tidak ditampilkan di layar utama: layar hanya memuat satu
    // lembar kwitansi, dan pindah data memakai pager di bawah lembar.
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
  let timerNominal = null;
  let urutHitung = 0;

  async function hitung() {
    if (!K.identitas) return;
    if (timerHitung) { clearTimeout(timerHitung); timerHitung = null; }
    const saya = ++urutHitung;
    try {
      const j = await api('/api/kwitansi/susun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(badanSusun())
      });
      if (saya !== urutHitung) return; // jawaban lama: sudah tidak relevan
      K.kwitansi = j.kwitansi;
      renderPratinjau();
      renderGalat();
    } catch (e) {
      if (saya !== urutHitung) return;
      APP.toast(pesanGalat(e), true);
    }
  }

  function hitungTertunda() {
    if (timerHitung) clearTimeout(timerHitung);
    timerHitung = setTimeout(hitung, 350);
  }

  /**
   * Ketik nominal di lembar: hitung ulang terbilang TANPA menggambar ulang lembar,
   * supaya kursor tidak melompat — persis perilaku sel D17 → F6 di Excel.
   */
  async function hitungNominal() {
    if (!K.identitas) return;
    const saya = ++urutHitung;
    try {
      const j = await api('/api/kwitansi/susun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(badanSusun())
      });
      if (saya !== urutHitung) return;
      K.kwitansi = j.kwitansi;
      const diLembar = $('#kw-terbilang');
      if (diLembar) diLembar.textContent = j.kwitansi.terbilang || '';
      const catatan = $('#kp-terbilang');
      if (catatan) catatan.textContent = `Terbilang: ${j.kwitansi.terbilang || ''}`;
      perbaruiTombolOtomatis();
    } catch (e) {
      /* galat dilaporkan saat fokus meninggalkan sel */
    }
  }

  function hitungNominalTertunda() {
    if (timerNominal) clearTimeout(timerNominal);
    timerNominal = setTimeout(hitungNominal, 300);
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
    // Formula Excel N2=2: satu record pager = satu kelompok Kwi1/Kwi2.
    // Mode ini hanya internal; pengguna tetap melihat satu sheet kwitansi.
    K.mode = 'rekening';
    K.kodeRekening = rec ? rec.kodeRekening : '';
    K.pilih = rec ? new Set(rec.sourceIndexes) : new Set();
    K.idTersimpan = null;
    K.nomorDisentuh = false;
    K.pilihan = {};
    K.kwitansi = null;
    hitung();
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
      renderGalat();
      renderPratinjau();
      renderDaftar();
      perbaruiTombolOtomatis();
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

    // Nilai pada lembar diketik langsung (menggantikan panel isian yang dihapus):
    // persis seperti sel Excel yang bisa ditimpa sebelum dicetak.
    const papan = $('#kp-prev');
    const selEdit = t => (t && t.closest ? t.closest('.kw-edit') : null);
    if (papan) {
      papan.addEventListener('focusin', e => {
        const sel = selEdit(e.target);
        if (sel) sel.dataset.asli = sel.textContent;
      });
      papan.addEventListener('keydown', e => {
        const sel = selEdit(e.target);
        if (!sel) return;
        if (e.key === 'Enter') { e.preventDefault(); sel.blur(); }
        else if (e.key === 'Escape') {
          e.preventDefault();
          sel.textContent = sel.dataset.asli == null ? '' : sel.dataset.asli;
          sel.blur();
        }
      });
      // Tempel selalu sebagai teks biasa — jangan membawa format dari luar.
      papan.addEventListener('paste', e => {
        const sel = selEdit(e.target);
        if (!sel) return;
        e.preventDefault();
        const teks = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\s+/g, ' ');
        document.execCommand('insertText', false, teks);
      });
      papan.addEventListener('input', e => {
        const sel = selEdit(e.target);
        if (!sel || sel.dataset.p !== 'total') return;
        // Nominal: terbilang ikut berubah saat itu juga (D17 → F6 di Excel).
        terapkan('total', sel.textContent);
        perbaruiTombolOtomatis();
        hitungNominalTertunda();
      });
      papan.addEventListener('focusout', e => {
        const sel = selEdit(e.target);
        if (!sel) return;
        const sebelum = String(sel.dataset.asli == null ? '' : sel.dataset.asli).replace(/\s+/g, ' ').trim();
        const sesudah = String(sel.textContent || '').replace(/\s+/g, ' ').trim();
        if (sesudah === sebelum) { perbaruiTombolOtomatis(); return; }
        terapkan(sel.dataset.p, sesudah);
        perbaruiTombolOtomatis();
        hitung();
      });
    }

    const tombolOtomatis = $('#kp-otomatis');
    if (tombolOtomatis) tombolOtomatis.addEventListener('click', kembalikanOtomatis);

    const tombolLogo = $('#kp-logo-btn');
    const berkasLogo = $('#kp-logo-file');
    if (tombolLogo && berkasLogo) {
      tombolLogo.addEventListener('click', () => berkasLogo.click());
      berkasLogo.addEventListener('change', () => {
        unggahLogo(berkasLogo.files && berkasLogo.files[0]);
        berkasLogo.value = '';
      });
    }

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
    // Satu kwitansi langsung aktif; pager di bawah lembar mengganti kelompok Kwi1/Kwi2.
    if (K.records.length && K.pilih.size === 0) {
      K.mode = 'rekening';
      K.kodeRekening = K.records[K.recordIndex].kodeRekening;
      K.pilih = new Set(K.records[K.recordIndex].sourceIndexes);
    }
    renderGalat();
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
    K.manual = [];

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
    muatBaris();
    if (K.records.length && K.pilih.size === 0) {
      K.mode = 'rekening';
      K.kodeRekening = K.records[K.recordIndex].kodeRekening;
      K.pilih = new Set(K.records[K.recordIndex].sourceIndexes);
    }
    renderGalat();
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
