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
 * di Supabase, sesuai arahan pemilik: kwitansi selalu mengikuti data BKU aktif
 * dan difilter dari kolom TANGGAL berdasarkan triwulan pilihan user.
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
    triwulan: 1,
    alamat: '',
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
    galatSumber: '',
    galatUpload: false
  };

  /* ── alat kecil ──────────────────────────────────────────────────────────── */
  const $ = sel => document.querySelector(sel);

  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Membaca angka dari baris BKU/BHP.
   *
   * Baris itu disimpan apa adanya dari PDF ARKAS, jadi angkanya masih berformat
   * Indonesia: titik = pemisah ribuan, koma = desimal. Rumus lama di sini
   *   Number(String(n).replace(/[^\d.-]/g, ''))
   * membiarkan titik, sehingga "800.000" dibaca 800 (titik dianggap tanda
   * desimal). Akibatnya kwitansi mencetak "Delapan Ratus Rupiah" dan SPPD
   * menghitung tarif 800 untuk belanja delapan ratus ribu rupiah — laporan
   * pemilik 2026-12-03. Aturan sekarang:
   *   - ada koma            -> titik dibuang, koma jadi titik  ("1.250.000,50")
   *   - hanya titik, pola ribuan 1.234 / 1.234.567 -> titik dibuang
   *   - selain itu titik dibiarkan sebagai desimal          ("800.50") */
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
      /* bar alat — satu bahasa bevel 3D, warna dibedakan per fungsi */
      '.kp-btn,.kp-mini-btn,.kp-upload-bku,.kw-pilih-batch,.kw-pilih-cancel{appearance:none;border:1px solid transparent;border-radius:9px;padding:9px 14px;font:800 12px inherit;letter-spacing:.02em;cursor:pointer;color:#fff;background:linear-gradient(180deg,#67b0ff 0%,#2876df 46%,#0c48b5 100%);box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 -1px 0 rgba(4,30,90,.65) inset,0 2px 0 #063b95,0 4px 8px rgba(8,43,112,.24);text-shadow:0 1px 1px rgba(3,27,78,.55);transition:transform .12s ease,filter .12s ease,box-shadow .12s ease}',
      'body[data-theme="dark"] .kw-pilih-panel{border-color:rgba(89,205,255,.65);background:radial-gradient(ellipse at 100% 0%,rgba(33,154,255,.18),transparent 44%),linear-gradient(150deg,#152a4b 0%,#101e3a 68%,#111b36 100%);box-shadow:0 0 0 2px rgba(41,125,255,.16),0 0 22px rgba(54,156,255,.25),0 24px 58px rgba(0,0,0,.54),inset 0 2px 0 rgba(163,220,255,.12)}',
      'body[data-theme="dark"] .kw-pilih-head{border-color:rgba(79,196,255,.44);background:radial-gradient(ellipse at 8% 0%,rgba(47,202,255,.45),transparent 47%),linear-gradient(112deg,#073873,#0755b3 55%,#25277f)}',
      'body[data-theme="dark"] .kw-pilih-card{border-color:rgba(93,177,255,.4);background:linear-gradient(145deg,#1a3154,#132442)}',
      'body[data-theme="dark"] .kw-pilih-thumb{border-color:#345580;background:linear-gradient(145deg,#122442,#0e1d37)}',

      '.kp-btn:hover,.kp-mini-btn:hover,.kp-upload-bku:hover,.kw-pilih-batch:hover,.kw-pilih-cancel:hover{filter:brightness(1.07);transform:translateY(-1px);box-shadow:0 1px 0 rgba(255,255,255,.95) inset,0 -1px 0 rgba(4,30,90,.65) inset,0 3px 0 #063b95,0 6px 12px rgba(8,43,112,.28)}',
      '.kp-btn:active,.kp-mini-btn:active,.kp-upload-bku:active,.kw-pilih-batch:active,.kw-pilih-cancel:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(255,255,255,.75) inset,0 -1px 0 rgba(4,30,90,.55) inset,0 1px 0 #063b95,0 2px 4px rgba(8,43,112,.2)}',
      '#kp-cetak{background:linear-gradient(180deg,#67b0ff 0%,#2876df 46%,#0c48b5 100%);border-color:#2366bd}',
      '#kp-logo-btn{background:linear-gradient(180deg,#ffd878 0%,#e9a72d 46%,#a85d06 100%);border-color:#c9891e;color:#fff7d8;text-shadow:0 1px 1px rgba(88,45,0,.7);box-shadow:0 1px 0 rgba(255,255,255,.88) inset,0 -1px 0 rgba(112,54,0,.62) inset,0 2px 0 #8b4c03,0 4px 8px rgba(122,70,5,.25)}',
      '#kp-alamat-simpan{background:linear-gradient(180deg,#6ed59c 0%,#2fa866 46%,#187044 100%);border-color:#278d59}',
      '.kp-btn.hijau{background:linear-gradient(180deg,#6ed59c 0%,#2fa866 46%,#187044 100%)}',
      '.kp-btn.putih{background:linear-gradient(180deg,#ffd878 0%,#e9a72d 46%,#a85d06 100%);color:#fff7d8;border-color:#c9891e}',
      '.kp-btn[disabled],.kp-mini-btn[disabled],.kp-upload-bku[disabled]{opacity:.5;cursor:not-allowed;filter:none;transform:none}',
       /* Kerangka panel: tombol sejajar judul halaman, baris PAGER turun ke dasar
          (menempel di bawah) seperti tab BKU/BHP. */
       /* Panel dibuat setinggi area yang tersedia: 100vh − tinggi topbar (68px) −
          padding atas/bawah .content (24px + 44px) = 100vh − 136px. Kartu lalu
          meregang sampai dasar, jadi baris pager duduk paling bawah seperti tab
          BKU/BHP (bukan menggantung di tengah). */
       '#panel-persediaan.active{display:flex;flex-direction:column;min-height:calc(100vh - 136px)}',
       '#panel-persediaan .page-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
       '#panel-persediaan #kp-isi{display:flex;flex-direction:column;flex:1 1 auto;gap:10px}',
       '.kp-aksi{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
       '.kp-sheet-card{background:transparent;border:0;box-shadow:none;display:flex;flex-direction:column;flex:1 1 auto;min-height:0;margin-bottom:-22px}',
       '.kp-sheet-stage{background:radial-gradient(120% 100% at 50% 0,#e8edf5 0,#dfe4ec 60%,#d7dde8 100%);flex:1 1 auto;min-height:260px;padding:14px;display:flex;justify-content:center;align-items:center;overflow:auto;border-radius:12px}',
       'body[data-theme="dark"] .kp-sheet-stage{background:#10192b}',
       /* skala dari titik TENGAH supaya lembar tetap terpusat setelah dibesarkan */
       '.kp-sheet-stage .kp-prev-inner{transform-origin:center center}',
       '.kp-sheet-footer{margin-top:auto}',
       '@media (max-width:780px){#panel-persediaan.active{min-height:0}.kp-aksi{width:100%}.kp-sheet-stage{padding:10px;justify-content:flex-start}.kp-sheet-stage .kp-prev-inner{transform-origin:top left}}',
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
      '.kp-periode,.kp-alamat{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:4px 6px;border:1px solid #c1d0e2;border-radius:9px;background:linear-gradient(180deg,#ffffff 0%,#eef4fb 48%,#d7e2ef 100%);box-shadow:0 1px 0 #fff inset,0 1px 0 rgba(78,108,142,.25),0 3px 7px rgba(48,78,119,.12)}',
      '.kp-periode label,.kp-alamat-label{font:800 11px inherit;color:var(--muted)}',
      '.kp-periode select{appearance:none;border:1px solid #7956b7;border-radius:8px;background:linear-gradient(180deg,#d9c5ff 0%,#9d78dc 45%,#68429c 100%);color:#fff;font:800 11px inherit;padding:8px 28px 8px 10px;box-shadow:0 1px 0 rgba(255,255,255,.85) inset,0 -1px 0 rgba(47,24,87,.55) inset,0 2px 0 #4b2f7d,0 4px 8px rgba(64,40,112,.22);text-shadow:0 1px 1px rgba(40,20,80,.6);cursor:pointer}',
      '.kp-periode select:hover{filter:brightness(1.07);transform:translateY(-1px)}',
      /* Daftar pilihan yang TERBUKA digambar oleh sistem (bukan oleh gradien kita),
         sehingga teks putih jatuh di atas latar putih dan tidak terbaca. Hanya
         <option> yang dibuat gelap; tampilan select saat TERTUTUP tetap putih di
         atas gradien seperti desain yang sudah disetujui. */
      '.kp-periode select option{color:#2b1a4d;background:#fff}',
      '.kp-alamat-input{width:min(260px,38vw);font-weight:600;border:1px solid #70a8a0;border-radius:8px;background:linear-gradient(180deg,#faffff 0%,#e5f5f0 48%,#c4dfd6 100%);color:#165743;padding:8px 10px;box-shadow:0 2px 3px rgba(16,91,69,.22) inset,0 1px 0 #fff inset,0 2px 0 rgba(20,100,73,.25);outline:none}',
      '.kp-alamat-input:focus{border-color:#278d59;box-shadow:0 2px 4px rgba(16,91,69,.3) inset,0 0 0 2px rgba(47,168,102,.22)}',
      '.kp-mini-btn{padding:8px 11px;background:linear-gradient(180deg,#6ed59c 0%,#2fa866 46%,#187044 100%);border-color:#278d59}',
      '.kp-galat-aksi{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:9px}',
      '.kp-upload-bku{background:linear-gradient(180deg,#ffbc70 0%,#e57927 46%,#98420d 100%);border-color:#b65a1d;color:#fff7e8;text-shadow:0 1px 1px rgba(88,35,0,.7);box-shadow:0 1px 0 rgba(255,255,255,.88) inset,0 -1px 0 rgba(112,54,0,.62) inset,0 2px 0 #7b3509,0 4px 8px rgba(122,70,5,.25)}',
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
        /* ── LEMBAR KWITANSI (tampilan sesuai rancangan pemilik) ───────────────────
           Ukuran & posisi tetap dari berkas Excel (area cetak A1:M17: lebar 13 kolom
           A..M, tinggi 17 baris). Yang berubah hanya TAMPILANNYA: bingkai biru-emas,
           papan judul, kotak isian, dan tiga kotak tanda tangan.
           Warna ikut tercetak (print-color-adjust:exact) → di dialog cetak centang
           "Grafik latar belakang", kalau tidak warnanya hilang. */
        '.kw-sheet{width:258.2mm;color:#0a2a63;font-family:Georgia,"Times New Roman",Times,serif;font-size:11pt;line-height:1.18;display:grid;position:relative;border-radius:3mm;border:1.6pt solid #0a3a9b;background-color:#f2f8ff;background-image:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27600%27 height=%27260%27 viewBox=%270 0 600 260%27><g fill=%27none%27 stroke=%27%23b9d7f7%27 stroke-width=%2715%27 opacity=%27.8%27><path d=%27M340 -40 C430 40 530 20 680 95%27/><path d=%27M300 -60 C410 40 510 10 680 60%27/><path d=%27M-40 300 C60 215 165 245 285 180%27/><path d=%27M-40 335 C70 235 175 270 305 200%27/></g><g fill=%27none%27 stroke=%27%23ffffff%27 stroke-width=%278%27 opacity=%27.9%27><path d=%27M370 -40 C455 40 555 25 700 100%27/><path d=%27M-40 285 C70 205 175 235 295 172%27/></g></svg>"),linear-gradient(180deg,#ffffff 0,#f8fcff 48%,#e4f0fe 100%);background-repeat:no-repeat,no-repeat;background-position:right -26mm top -12mm,center;background-size:150mm auto,auto;box-shadow:0 26px 46px -18px rgba(8,24,52,.6),0 9px 18px -10px rgba(8,24,52,.42),0 0 0 1.1mm #ffffff inset,0 0 0 1.5mm #a9cdf3 inset,0 0 0 2.1mm #0a3a9b inset;grid-template-columns:18.2mm 19.8mm 10.8mm 23mm 14.3mm 18.2mm 18.2mm 18.2mm 18.2mm 18.2mm 18.2mm 40.7mm 22.2mm;grid-template-rows:13.2mm 6.6mm 9.5mm 9.8mm 5.3mm 7.4mm 2.4mm 5.8mm 7.1mm 3.2mm 5.3mm 5.3mm 11.6mm 5.3mm 5.3mm .8mm 6.4mm;padding:2.8mm;-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:content-box}',
        /* jaring pengaman: apa pun yang meluber tetap terpotong di dalam bingkai biru */
         '.kw-sheet{overflow:hidden}',
         /* Dua garis fisik untuk layar dan cetak; pseudo-elements tidak bergantung
            pada shadow yang browser sering hilangkan saat print. */
         '.kw-sheet::before,.kw-sheet::after{content:"";position:absolute;pointer-events:none;border-radius:2.2mm;z-index:0}',
         '.kw-sheet::before{inset:1.1mm;border:1.15pt solid #a9cdf3;box-shadow:0 0 0 .55mm #ffffff inset}',
         '.kw-sheet::after{inset:2.1mm;border:1.45pt solid #0a3a9b}',
         '.kw-sheet>*{position:relative;z-index:1}',
         /* Watermark logo besar: satu warna biru muda seperti ornamen, transparan,
            berada di belakang seluruh isi dan tetap ikut tercetak. */
         '.kw-logo-watermark{position:absolute!important;z-index:0!important;pointer-events:none;user-select:none;width:132mm;height:132mm;object-fit:contain;left:50%;top:54%;transform:translate(-50%,-50%);opacity:.13;filter:grayscale(1) sepia(1) hue-rotate(165deg) saturate(2.4) brightness(1.45);mix-blend-mode:multiply}',
         /* Emboss teks seperti pada gambar acuan: highlight tipis di atas + bayangan biru
            di bawah. Ini diwariskan ke teks biasa, bukan hanya ke kotak-kotak. */
         /* 3D tekst pada reference adalah emboss/shadow yang terlihat, tetapi tetap
            tajam—bukan blur global yang membuat semua teks berkabut. */
         /* Emboss reference yang terlihat: highlight putih di kiri-atas, garis biru
            pada kanan-bawah, lalu bayangan gelap pendek. Dibuat tajam, bukan blur tipis. */
         '.kw-sheet{text-shadow:-.16mm -.16mm 0 #ffffff,.18mm .18mm 0 #8eb5dd,0 .48mm .34mm rgba(4,28,78,.78)}',
         '.kw-nama-sekolah,.kw-alamat,.kw-tebal,.kw-kecil,.kw-jabatan,.kw-nama,.kw-nip,.kw-label,.kw-terbilang,.kw-rp,.kw-nilai-nominal,.kw-nomor-label,.kw-nomor-isi{ text-shadow:-.16mm -.16mm 0 #ffffff,.18mm .18mm 0 #8eb5dd,0 .48mm .34mm rgba(4,28,78,.78) }',
         /* 3D reference treatment: raised outer frame with dark blue base, light-blue
           highlight and a soft cast shadow. Shadows do not change the measured grid. */
        '.kw-sheet{border-color:#0751bd;box-shadow:0 3.2mm 5.5mm -2.2mm rgba(8,24,52,.72),0 1.1mm 0 #06449f,0 1.8mm 0 #8fc8ff,0 0 0 1.1mm #ffffff inset,0 0 0 1.5mm #a9cdf3 inset,0 0 0 2.1mm #0a3a9b inset,0 0 0 .7mm rgba(255,255,255,.85) inset}',
        /* Ornamen gelombang dipasang DUA lapis — kanan-atas dan kiri-bawah, seperti
           pada gambar rancangan (sebelumnya hanya satu lapis sehingga sisi kiri
           bawah kosong). Gambar yang sama dipakai lewat variabel. */
        '.kw-sheet{--gelombang:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27600%27 height=%27260%27 viewBox=%270 0 600 260%27><g fill=%27none%27 stroke=%27%23b9d7f7%27 stroke-width=%2715%27 opacity=%27.85%27><path d=%27M340 -40 C430 40 530 20 680 95%27/><path d=%27M300 -60 C410 40 510 10 680 60%27/><path d=%27M-40 300 C60 215 165 245 285 180%27/><path d=%27M-40 335 C70 235 175 270 305 200%27/></g><g fill=%27none%27 stroke=%27%23ffffff%27 stroke-width=%278%27 opacity=%27.9%27><path d=%27M370 -40 C455 40 555 25 700 100%27/><path d=%27M-40 285 C70 205 175 235 295 172%27/></g></svg>")}',
        /* pita gelombang di kepala lembar (seperti rancangan) */
        '.kw-sheet{--pita:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%271200%27 height=%27150%27 viewBox=%270 0 1200 150%27><defs><linearGradient id=%27a%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27><stop offset=%270%27 stop-color=%27%23dcecfe%27/><stop offset=%271%27 stop-color=%27%23ffffff%27/></linearGradient></defs><path d=%27M0 0 H1200 V66 C1000 132 800 26 600 70 C400 114 200 36 0 92 Z%27 fill=%27url(%23a)%27/><path d=%27M0 98 C200 44 400 118 600 76 C800 34 1000 140 1200 74%27 fill=%27none%27 stroke=%27%23a8cdf3%27 stroke-width=%276%27/></svg>")}',
        /* CATATAN: pita gelombang di kepala lembar DIBUANG — keluhan pemilik, garisnya
           memotong tulisan "Kp. Sidamukti" dan "Nomor :". Ornamen yang tersisa hanya
           lengkungan lembut di dua sudut, digeser lebih ke luar supaya tidak
           menyentuh tulisan. */
         '.kw-sheet{background-image:var(--gelombang),var(--gelombang),linear-gradient(180deg,#ffffff 0,#f8fcff 48%,#e4f0fe 100%);background-repeat:no-repeat,no-repeat,no-repeat;background-position:right -30mm top -18mm,left -34mm bottom -20mm,center;background-size:145mm auto,145mm auto,auto}',
         /* Final visual override: watermark logo besar dan ornamen gelombang dibuang.
            Logo kecil header tetap dirender. */
         '.kw-sheet{background-image:linear-gradient(180deg,#ffffff 0,#f8fcff 48%,#e4f0fe 100%);background-repeat:no-repeat;background-position:center;background-size:auto}',
         '.kw-logo-watermark{display:none!important}',
        '.kw-sel{display:flex;align-items:center;min-width:0;overflow:visible}',
        '.kw-sel.tengah{justify-content:center;text-align:center}',
         '.kw-sel.kanan{justify-content:flex-end;text-align:right}',
         /* Area merah: isi uraian panjang dinaikkan sehingga bagian bawahnya tidak
            menempel ke label/kotak tanda tangan. Grid tetap sama; yang berubah hanya
            alignment vertikal isi. */
         /* Naik 5mm tambahan sesuai ukur Browser Relay: blok pembayaran dan chip
            tanda tangan naik bersama, memberi ruang untuk memperbesar kotak ttd ke atas. */
         '.kw-red-naik{transform:translateY(-6.5mm)}',
         '.kw-keg-baris{display:block}',
         /* Kotak Lunas harus SAMA persis dengan kotak tanda tangan bendahara.
            Baris ttd dimulai di kolom 2, tiga kotak memakai gap 3mm; kotak kedua
            mulai 60,27mm dari sisi kiri baris dan lebarnya 57,27mm. */
         /* Area Lunas = batas kotak tanda tangan bendahara, bukan seluruh baris.
            Tepi kiri/kanan harus sama dengan kotak tengah; chip di dalamnya mengisi
            penuh area tersebut. */
         /* Hasil ukur Browser Relay di localhost:3000:
            chip Lunas 926,4..1316,4px; kotak bendahara 905,1..1273,9px.
            Dengan skala 5,2246px/mm, koreksi tepatnya:
            kiri -4,08mm dan kanan -8,13mm dari ukuran sebelumnya. */
         '.kw-lunas-sel{grid-area:11/6/12/11 !important;justify-content:stretch;padding:0;margin-left:5.69mm;margin-right:14.70mm}',
         '.kw-lunas-sel .kw-lunas-chip{width:100%;box-sizing:border-box;margin:0}',
         '.kw-atas{align-items:flex-start}',
        /* seluruh isi kotak tanda tangan mengikuti reference: rata kiri */
        '.kw-kotak-ttd{text-align:left;align-items:stretch}',
        '.kw-kotak-ttd .kw-jabatan,.kw-kotak-ttd .kw-nama,.kw-kotak-ttd .kw-nip{display:block;width:100%;text-align:left}',
        '.kw-kotak-ttd .kw-jabatan{padding-left:0}',
        '.kw-kotak-ttd .kw-nama.kanan,.kw-kotak-ttd .kw-nip.kanan{ text-align:left }',
         '.kw-kotak-ttd .kw-garis-ttd{align-self:stretch}',
         /* Area biru: chip tempat/tahun direntangkan ke kanan sampai batas kotak
            bendahara; tahun tetap menempel di ujung kanan. */
         '.kw-sel.antar{width:100%;padding-right:0}',
         '.kw-sel.antar .kw-tempat{margin-left:0}',
         '.kw-sel.antar .kw-kecil:last-child{margin-left:auto}',
         /* Kanan chip Lunas harus tepat sama dengan kanan kotak bendahara;
            cell grid-nya lebih lebar satu kolom, jadi kompensasi 18,2mm. */
         '.kw-lunas-chip{margin-left:auto;margin-right:18.2mm}',
        /* kotak isian putih (terbilang & nominal) */
        /* kotak isian: gradasi biru + bevel (cekung) seperti field di rancangan */
        '.kw-kotak-isi{background-image:linear-gradient(180deg,#d6ebff 0,#ffffff 28%,#f8fcff 52%,#c5ddf7 100%);border:1.3pt solid #65a8ed;border-top-color:#e9f6ff;border-left-color:#bfe1ff;border-right-color:#3987d6;border-bottom-color:#2d73be;border-radius:2.4mm;box-shadow:0 .9mm 1.8mm rgba(10,58,155,.34) inset,0 -.45mm .8mm rgba(255,255,255,.95) inset,0 1.1mm 1.7mm rgba(10,58,155,.18),0 0 0 .4mm #ffffff inset;margin:0 1mm}',
        /* tiga kotak tanda tangan */
        /* padding kiri/kanan dibuang: di gambar acuan tepi kiri kotak 1 ada di 18,0mm
           (sama dengan tepi kolom B), bukan 19,2mm. Tinggi baris 12–15 = 27,5mm. */
         /* Area ttd target dari ukur Browser Relay: top 545,1px, bottom 714,9px
            pada skala 1,38235. Itu setara tinggi 32,5mm; wrapper dinaikkan 5mm
            dari posisi lama tanpa menabrak chip Lunas/Kecamatan. */
         '.kw-ttd-baris{display:flex;gap:3mm;padding:0;height:32.5mm;box-sizing:border-box;transform:translateY(-5mm)}',
        '.kw-kotak-ttd{flex:1 1 0;min-width:0;border:1.4pt solid #5da4e9;border-top-color:#ecf8ff;border-left-color:#b8ddff;border-right-color:#3987d6;border-bottom-color:#2c72bd;border-radius:3.2mm;background-image:linear-gradient(180deg,#d8edff 0,#ffffff 22%,#f2f9ff 55%,#c4dcf5 100%);box-shadow:0 1.25mm 2.3mm rgba(10,58,155,.34) inset,0 -.4mm .8mm rgba(255,255,255,.98) inset,0 1.2mm 2mm rgba(10,58,155,.25),0 0 0 .5mm #ffffff inset;padding:1mm 2mm;text-align:center;display:flex;flex-direction:column}',
        /* Isi kotak dirapatkan ke BAWAH: di gambar acuan jabatan ada di y 77,1..79,5mm
           sedangkan nama ada di 94,0..96,7mm dan NIP di 98,0..101,2mm (tinggi kotak
           75,0..103,0mm) — jadi ruang tanda tangan ada DI ANTARA jabatan dan nama,
           bukan di bawah nama. `margin-bottom:auto` yang menggeser nama + NIP turun. */
        '.kw-jabatan{font-size:10pt;color:#17457f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:auto}',
        '.kw-kotak-ttd .kanan{text-align:right}',
        '.kw-garis-ttd{margin-top:2mm}',
        /* garis tanda tangan seperti pada rancangan */
        '.kw-garis-ttd{border-top:2.6pt solid #17457f;margin:0 5mm 1.2mm}',
        /* Posisi & ukuran logo DIUKUR dari GAMBAR REFERECE KWITANSI.png milik pemilik
           (alat ukur: tmp/ukur-referensi-4.ps1, 6,2248 px/mm):
             logo   : x 18,96..38,07mm  (lebar 19,28mm) · y 3,53..22,17mm (tinggi 18,80mm)
             acuan  : x 18,96mm dari tepi kiri · y 3,60mm dari atas
           Sebelumnya 16,5×19mm di 18,6mm — terlalu kecil dan terlalu ke kiri. */
        '.kw-logo-slot{align-items:flex-start;justify-content:flex-start;padding:3.6mm 0 0 18.96mm}',
        /* logonya PNG transparan — JANGAN dikasih kotak/badge, cukup gambar apa adanya */
        '.kw-logo{width:19.2mm;height:18.7mm;object-fit:contain}',
        '.kw-logo.kosong{display:flex;align-items:center;justify-content:center;text-align:center;color:#9fb2c8;font:600 8px/1.2 inherit;width:19.2mm;height:18.7mm}',
        /* Teks nama & alamat: huruf pertama DIUKUR di x 44,98mm pada gambar acuan;
           sel-nya mulai di x 48,79mm → digeser −4,81mm (padding kiri 1mm tetap). */
         '.kw-nama-sekolah{font-size:18pt;font-weight:700;letter-spacing:.01em;text-transform:uppercase;padding-left:1mm;margin-left:-4.81mm}',
        '.kw-alamat{font-size:10pt;color:#17457f;padding-left:1mm;margin-left:-4.81mm}',
        /* "Nomor :" + kotak nomor — DIUKUR dari gambar acuan:
             label "Nomor :" x 182,98..199,20mm · kotak nomor x 208,50..234,80mm
             keduanya segaris dengan NAMA SEKOLAH (tinggi baris 1–2 = 0..19,8mm),
             bukan di baris 2 seperti sebelumnya (dulu x 177,1 / 202,6 dan 6mm terlalu
             ke bawah). Sel-nya di kolom K/L baris 1–2 → digeser pakai margin. */
         /* Label Nomor pada reference adalah chip biru-putih bevel; warna kuning
            sebelumnya hanya penanda scope dan tidak boleh masuk ke UI. */
         '.kw-nomor-label{display:inline-flex;align-items:center;min-height:5.6mm;font-size:11pt;font-weight:700;font-style:italic;white-space:nowrap;margin-left:5.9mm;padding:.35mm 2.6mm;border:1pt solid #63a9ed;border-top-color:#f1fbff;border-left-color:#c7e8ff;border-right-color:#3c89d4;border-bottom-color:#2d71b5;border-radius:2.8mm;background-image:linear-gradient(180deg,#eaf8ff 0,#ffffff 28%,#d9edff 66%,#b8d7f2 100%);box-shadow:0 .55mm 1mm rgba(10,58,155,.35) inset,0 .7mm 1.1mm rgba(10,58,155,.22),0 0 .5mm rgba(255,255,255,.75) inset;text-shadow:0 .18mm .3mm rgba(10,58,155,.3)}',
        '.kw-nomor-isi{font-size:12pt;font-weight:700;background-image:linear-gradient(180deg,#e8f6ff 0,#ffffff 42%,#d4e7fa 100%);border:1pt solid #68a9e8;border-top-color:#eefaff;border-left-color:#c8e6ff;border-right-color:#438bd2;border-bottom-color:#3477b8;border-radius:2mm;box-shadow:0 .45mm 1mm rgba(10,58,155,.28) inset,0 .6mm 1.2mm rgba(10,58,155,.18);padding:.4mm 2.4mm;min-width:26mm;text-align:center}',
         /* Hanya pasangan Nomor/BNU01 yang boleh overlap: kotak nomor ditarik
            sedikit ke kiri sehingga bertumpu pada chip label seperti reference. */
         '.kw-nomor-sel{margin-right:1.63mm;margin-left:-5.2mm;z-index:2}',
        /* papan judul KWITANSI (biru gradasi, tepi emas) */
        /* papan judul: bentuk HEKSAGON bergaris EMAS (seperti rancangan) —
           lapisan luar emas + lapisan dalam biru, dua-duanya dipotong heksagon. */
        '.kw-judul{display:inline-flex;justify-content:center;padding:1.1pt;background-image:linear-gradient(180deg,#fff0a8 0,#f4c94d 24%,#c78c17 66%,#8d5a08 100%);clip-path:polygon(3.5% 0,96.5% 0,100% 50%,96.5% 100%,3.5% 100%,0 50%);min-width:104mm;box-shadow:0 1.2mm 2.3mm rgba(6,26,70,.5),0 .35mm 0 #fff2a8 inset,0 -.45mm 0 #8e5b0a inset}',
        '.kw-judul-isi{display:block;font-size:16pt;font-weight:700;letter-spacing:.34em;text-transform:uppercase;white-space:nowrap;color:#fff;background-image:linear-gradient(180deg,#9bd0ff 0,#2877e5 34%,#0b3e9b 70%,#062761 100%);clip-path:polygon(3.5% 0,96.5% 0,100% 50%,96.5% 100%,3.5% 100%,0 50%);padding:1mm 9mm 1mm 9.6mm;text-shadow:0 .35mm .8mm rgba(4,20,60,.75);box-shadow:0 .9mm 1.4mm rgba(3,23,76,.5) inset,0 .3mm .2mm rgba(255,255,255,.7) inset,0 -.4mm .3mm rgba(3,23,76,.8) inset}',
        /* Label 3D seperti gambar acuan: bukan sekadar teks, tetapi chip kecil
           dengan highlight atas, sisi biru, bevel dalam, dan bayangan bawah. */
        '.kw-label{display:inline-flex;align-items:center;min-height:5.6mm;padding:.45mm 3.2mm;border:1pt solid #63a9ed;border-top-color:#f1fbff;border-left-color:#c7e8ff;border-right-color:#3c89d4;border-bottom-color:#2d71b5;border-radius:2.8mm;background-image:linear-gradient(180deg,#eaf8ff 0,#ffffff 28%,#d9edff 66%,#b8d7f2 100%);box-shadow:0 .55mm 1mm rgba(10,58,155,.35) inset,0 .7mm 1.1mm rgba(10,58,155,.22),0 0 .5mm rgba(255,255,255,.75) inset;color:#0a2a63;text-shadow:0 .18mm .3mm rgba(10,58,155,.3);white-space:nowrap}',
        '.kw-tebal,.kw-titik{font-weight:700}',
         /* Teks terbilang boleh dua baris (permintaan pemilik 2026-12-05: "teks
            terbilang yang memuat 2 baris jangan sampai keluar dari area kotaknya").
            Kotaknya dinaikkan setinggi dua baris (baris grid 6–7) lewat kelas
            kw-kotak-terbilang, teks ditengahkan, dan `overflow:hidden` menjadi
            jaring pengaman terakhir: seburuk apa pun, teks tidak lagi tumpah ke
            bawah kotak. Besar huruf tetap 16pt dan hanya dikecilkan oleh
            pasKanTerbilang() kalau teksnya benar-benar tidak masuk. */
         '.kw-terbilang{display:block;width:100%;font-family:"Brush Script MT","Segoe Script",cursive;font-size:16pt;line-height:1.06;padding:0 2mm;box-sizing:border-box}',
         '.kw-kotak-isi.kw-kotak-terbilang{display:flex;align-items:center;overflow:hidden}',
         /* Wadah cetak tersembunyi di layar; kelas ini membuatnya bisa diukur
            (lihat pasKanTerbilang) tanpa terlihat dan tanpa menggeser halaman. */
         '#bosp-kwitansi-cetak.kw-ukur{display:block!important;position:fixed;left:-1000mm;top:0;visibility:hidden;pointer-events:none}',
        /* "Keg." dan teksnya HARUS satu aliran inline dalam satu kotak — kalau tidak,
           flex container memisahkan keduanya dan label "Keg." ikut turun ke baris
           kedua saat teksnya panjang. Ditambah rata ATAS supaya baris pertama
           selalu lurus, mau teksnya 1 baris atau 2 baris. */
        '.kw-keg-baris{display:block}',
        /* Tiga label di atas kotak tanda tangan juga berupa chip bevel pada acuan. */
        '.kw-kecil{display:inline-flex;align-items:center;min-height:5.6mm;padding:.35mm 2.7mm;border:1pt solid #63a9ed;border-top-color:#f1fbff;border-left-color:#c7e8ff;border-right-color:#3c89d4;border-bottom-color:#2d71b5;border-radius:2.8mm;background-image:linear-gradient(180deg,#eaf8ff 0,#ffffff 28%,#d9edff 66%,#b8d7f2 100%);box-shadow:0 .55mm 1mm rgba(10,58,155,.35) inset,0 .7mm 1.1mm rgba(10,58,155,.22),0 0 .5mm rgba(255,255,255,.75) inset;color:#17457f;text-shadow:0 .18mm .3mm rgba(10,58,155,.3);white-space:nowrap}',
        /* sel "tempat, tahun": kecamatan di kiri, tahun di ujung kanan (gambar acuan
           x 166,3mm dan 228..235mm — sel-nya mulai di kolom K = 177,1mm). */
         '.kw-sel.antar{justify-content:space-between}',
         /* Satu chip gabungan kecamatan + tahun, selebar area kotak penerima. */
         /* Hasil ukur Browser Relay: chip kecamatan 1255,6..1658,4px,
            kotak penerima 1289,6..1658,4px. Majukan kiri 6,51mm; kanan tetap. */
         '.kw-tempat-sel{grid-column:10 / 13;justify-content:stretch;margin-left:6.51mm}',
         /* Parent sudah sama lebar dengan kotak penerima; jangan kurangi lagi. */
         '.kw-tempat-chip{width:100%;justify-content:space-between;box-sizing:border-box;margin-left:0;margin-right:0}',
         '.kw-tempat-chip .kw-tahun{margin-left:auto}',
         '.kw-tempat{margin-left:0}',
         '.kw-nama{font-weight:700;text-decoration:underline;text-underline-offset:1.2px}',
         /* Area hijau: placeholder penerima tidak boleh tampil sama sekali. */
         '.kw-kotak-ttd .kw-nama[data-p="namaPenerima"]{display:none!important}',
         '.kw-kotak-ttd .kw-nama.penerima-placeholder{display:none!important}',
        '.kw-nip{white-space:nowrap;color:#17457f}',
        /* baris nominal — DIUKUR dari gambar acuan: chip "Nominal :" x 19,60..42,60mm
           dan kotak "Rp. …" x 54,80..87,90mm. Sel-nya (kolom A–B dan C–F) digeser
           pakai margin; sebelumnya chip 12,51..38,00 dan kotaknya 39,00..85,10 —
           jadi chip-nya 4,6mm terlalu ke kiri dan kotaknya 15mm terlalu lebar. */
        '.kw-nominal-label{font-weight:700;color:#fff;white-space:nowrap;background-image:linear-gradient(180deg,#6da7ff 0,#2f72dc 35%,#0a3a9b 72%,#062764 100%);border:1pt solid #f0ce5c;border-top-color:#fff0a5;border-left-color:#ffd96b;border-right-color:#a16d0b;border-bottom-color:#8a5907;border-radius:2.2mm;box-shadow:0 .7mm 1.2mm rgba(3,23,76,.6) inset,0 .65mm 1mm rgba(3,23,76,.22);padding:.6mm 2.6mm;margin-right:-4.6mm;text-shadow:0 .25mm .45mm rgba(0,20,70,.7)}',
         /* Ukur Browser Relay: label Nominal kurang 1,1mm ke kiri; kotak Rp
            kurang 0,9mm pada tepi kanan dibanding garis kotak ttd #1. */
         '.kw-nominal-label{transform:translateX(1.1mm)}',
         '.kw-nominal-kotak{margin:0 -2.7mm 0 6mm}',
        '.kw-rp{font-weight:700;white-space:nowrap}',
        '.kw-nilai-nominal{font-weight:700;white-space:nowrap}',
       '.kw-rp{font-weight:700;font-style:italic;white-space:nowrap}',
       '.kw-nilai-nominal{font-weight:700;font-style:italic;white-space:nowrap;}',
       /* area cetak: F4 (210×330mm) dengan setelan yang sama dengan Excel —
          margin atas 1,26" (=32mm), sisi kanan-kiri 0, rata tengah, skala 78%. */
         /* ── Kartu pilihan sebelum cetak ───────────────────────────────────── */
         '#kw-pilih-cetak{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 0%,rgba(44,155,255,.22),transparent 55%),rgba(5,17,49,.72);backdrop-filter:blur(5px) saturate(1.15);padding:18px}',
         '#kw-pilih-cetak.terbuka{display:flex}',
         '.kw-pilih-panel{position:relative;width:min(920px,96vw);max-height:92vh;overflow:auto;background:radial-gradient(ellipse at 100% 0%,rgba(107,234,255,.17),transparent 42%),linear-gradient(150deg,#fff 0%,#f2f9ff 65%,#e3f0ff 100%);border:1px solid rgba(105,222,255,.92);border-radius:20px;box-shadow:0 0 0 2px rgba(25,120,255,.18),0 0 24px rgba(53,177,255,.3),0 28px 66px rgba(4,22,69,.48),inset 0 2px 0 #fff;padding:22px}',
         '.kw-pilih-head{position:relative;margin:-22px -22px 16px;padding:18px 22px 16px;border-bottom:1px solid rgba(135,224,255,.55);border-radius:19px 19px 0 0;background:radial-gradient(ellipse at 8% 0%,rgba(80,223,255,.65),transparent 46%),linear-gradient(118deg,#0752ba 0%,#075fe1 48%,#252db9 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.48),inset 0 -4px 0 rgba(0,25,106,.24),0 6px 15px rgba(0,60,170,.22);color:#fff}',
         '.kw-pilih-head h3{color:#fff;text-shadow:0 2px 0 rgba(0,24,91,.48),0 0 12px rgba(100,226,255,.35)}',
         '.kw-pilih-head p{color:#d9f2ff}',
         '.kw-pilih-close{width:36px;height:36px;border:1px solid #a8eeff;border-radius:50%;background:linear-gradient(165deg,#71e7ff 0%,#1689ef 46%,#1449c4 100%);color:#fff;box-shadow:0 2px 0 rgba(255,255,255,.66) inset,0 -3px 0 rgba(0,25,105,.38) inset,0 0 12px rgba(79,214,255,.46),0 7px 14px rgba(0,44,133,.36)}',
         '.kw-pilih-card{border-color:#82d8ff;background:linear-gradient(145deg,#fff,#eaf5ff);box-shadow:0 2px 0 #fff inset,0 10px 20px -12px rgba(0,71,153,.42),0 0 14px rgba(70,175,255,.15)}',
         '.kw-pilih-card:hover{border-color:#36cfff;box-shadow:0 0 16px rgba(77,211,255,.4),0 12px 22px -9px rgba(0,64,168,.55)}',
         '.kw-pilih-thumb{border-color:#a9d8fa;background:linear-gradient(145deg,#f8fcff,#e5f3ff);box-shadow:inset 0 2px 5px rgba(20,65,122,.1),0 1px 0 #fff}',
         '.kw-pilih-batch{border-color:#91edff;border-radius:12px;background:linear-gradient(180deg,#65e4ff,#1387f3 42%,#193fba);box-shadow:0 2px 0 rgba(255,255,255,.58) inset,0 -4px 0 rgba(0,29,111,.3) inset,0 0 14px rgba(54,190,255,.35),0 10px 18px rgba(8,72,158,.3);color:#fff}',
         '.kw-pilih-batch.ringan{border-color:#82ffc0;background:linear-gradient(180deg,#65f4a5,#13bc70 48%,#087849);box-shadow:0 2px 0 rgba(255,255,255,.62) inset,0 -4px 0 rgba(0,68,41,.28) inset,0 0 13px rgba(54,235,154,.32),0 9px 17px rgba(8,119,70,.28);color:#fff}',
         '.kw-pilih-cancel{border-color:#a8d2f4;border-radius:12px;background:linear-gradient(180deg,#fff,#e7f4ff);color:#1761b7;box-shadow:0 2px 0 #fff inset,0 8px 14px -9px rgba(18,67,126,.4)}',
         'body[data-theme="dark"] .kw-pilih-panel{border-color:rgba(89,205,255,.65);background:radial-gradient(ellipse at 100% 0%,rgba(33,154,255,.18),transparent 44%),linear-gradient(150deg,#152a4b 0%,#101e3a 68%,#111b36 100%);box-shadow:0 0 0 2px rgba(41,125,255,.16),0 0 22px rgba(54,156,255,.25),0 24px 58px rgba(0,0,0,.54),inset 0 2px 0 rgba(163,220,255,.12)}',
         'body[data-theme="dark"] .kw-pilih-head{border-color:rgba(79,196,255,.44);background:radial-gradient(ellipse at 8% 0%,rgba(47,202,255,.45),transparent 47%),linear-gradient(112deg,#073873,#0755b3 55%,#25277f)}',
         'body[data-theme="dark"] .kw-pilih-card{border-color:rgba(93,177,255,.4);background:linear-gradient(145deg,#1a3154,#132442)}',
         'body[data-theme="dark"] .kw-pilih-thumb{border-color:#345580;background:linear-gradient(145deg,#122442,#0e1d37)}',

        '.kw-pilih-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;color:#103d78}',
        '.kw-pilih-head h3{margin:0;font:800 20px/1.2 Georgia,"Times New Roman",serif}',
        '.kw-pilih-head p{margin:5px 0 0;color:#526f91;font-size:12px}',
        '.kw-pilih-close{border:0;background:transparent;color:#315d8d;font-size:22px;cursor:pointer;padding:4px 8px}',
        '.kw-pilih-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}',
        '.kw-pilih-card{border:2px solid #a6c8e9;border-radius:10px;background:#fff;padding:10px;cursor:pointer;transition:.15s box-shadow,.15s border-color,.15s transform}',
        '.kw-pilih-card:focus{outline:3px solid rgba(40,118,201,.32);outline-offset:2px}',
        '.kw-pilih-card:hover{border-color:#2876c9;box-shadow:0 8px 22px rgba(10,58,155,.2);transform:translateY(-2px)}',
        '.kw-pilih-card h4{margin:5px 4px 9px;color:#164b87;font:800 14px/1.2 Georgia,"Times New Roman",serif}',
        '.kw-pilih-card p{margin:0 4px 5px;color:#607b9c;font-size:11px}',
        /* Preview diperbesar sampai hampir memenuhi wadah kartu; tidak ada ruang kosong
           besar di bawah sehingga dua kwitansi bisa dibaca sebelum diperbesar. */
        '.kw-pilih-thumb{height:182px;overflow:hidden;border:1px solid #b6d0e9;border-radius:7px;background:#eaf4ff;display:flex;align-items:flex-start;justify-content:center}',
        '.kw-pilih-thumb .kw-sheet{transform:scale(.39);transform-origin:top center;flex:0 0 auto;margin-top:4px}',
        '.kw-pilih-foot{margin-top:14px;display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}',
        '.kw-pilih-batch{background:linear-gradient(180deg,#67b0ff 0%,#2876df 46%,#0c48b5 100%);border-color:#2366bd}',
        '.kw-pilih-batch.ringan{background:linear-gradient(180deg,#aee6c2 0%,#51ad72 46%,#257044 100%);border-color:#398a59}',
        '.kw-pilih-batch:disabled{opacity:.55;cursor:wait}',
        '.kw-pilih-cancel{background:linear-gradient(180deg,#eef3fa 0%,#bdccdf 48%,#8296b1 100%);border-color:#8296b1;color:#193a62;text-shadow:0 1px 0 rgba(255,255,255,.75)}',
        /* Mode ringan khusus batch: buang efek rasterisasi yang paling mahal,
           tetapi JANGAN membuang gradient/background. Gradient biru pada judul,
           Nominal, dan chip tetap menjadi alas teks putih agar selalu terbaca. */
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-sheet,body.cetak-ringan #bosp-kwitansi-cetak .kw-sheet *{box-shadow:none !important;text-shadow:none !important}',
        /* Mode ringan memakai warna datar, bukan gradient berlapis. Bagian yang
           memuat teks putih diberi alas warna biru solid supaya tetap terbaca. */
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-sheet{contain:layout;background:#f8fcff !important;background-image:none !important}',
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-sheet *{background-image:none !important}',
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-label,body.cetak-ringan #bosp-kwitansi-cetak .kw-kecil,body.cetak-ringan #bosp-kwitansi-cetak .kw-nomor-label{background-color:#eaf4ff !important}',
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-kotak-isi,body.cetak-ringan #bosp-kwitansi-cetak .kw-kotak-ttd{background-color:#f3f9ff !important}',
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-judul{background-color:#c78c17 !important}',
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-judul-isi{color:#fff !important;background-color:#0b3e9b !important}',
        'body.cetak-ringan #bosp-kwitansi-cetak .kw-nominal-label{color:#fff !important;background-color:#0a3a9b !important}',
        /* Kartu 2: layout reference baru, dipakai hanya untuk cetak. */
        /* Kartu 2 = landscape seperti gambar reference, bukan portrait. Semua bagian
           memakai koordinat lembar yang sama agar tidak collapse/terpotong. */
        '.kw-sheet.kartu-2{display:block!important;height:110.3mm;min-height:110.3mm;box-sizing:content-box;background-image:linear-gradient(180deg,#ffffff 0,#f8fcff 47%,#dcecff 100%);border-radius:4mm}',
        '.kw-sheet.kartu-2 .kw-k2-header{position:absolute;top:2.8mm;left:2.8mm;right:2.8mm;height:25mm;display:grid;grid-template-columns:30mm 1fr 48mm;align-items:center;border-bottom:1.3pt solid #0a3a9b;padding:0 3mm 1.5mm;box-sizing:border-box}',
        '.kw-sheet.kartu-2 .kw-k2-logo{width:27mm;height:27mm;object-fit:contain}',
        '.kw-sheet.kartu-2 .kw-k2-school{font-size:18pt;font-weight:800;text-transform:uppercase;color:#062d6c;text-shadow:-.16mm -.16mm 0 #fff,.18mm .18mm 0 #8eb5dd,0 .48mm .34mm rgba(4,28,78,.78)}',
        '.kw-sheet.kartu-2 .kw-k2-address{font-size:10pt;margin-top:1.2mm}',
        '.kw-sheet.kartu-2 .kw-k2-number{align-self:start;justify-self:end;display:flex;gap:2mm;align-items:center;margin-top:4mm}',
        '.kw-sheet.kartu-2 .kw-k2-number-label{font-style:italic;font-weight:700}',
        '.kw-sheet.kartu-2 .kw-k2-number-value{min-width:25mm;padding:1.2mm 3mm;text-align:center;border:1pt solid #65a8ed;border-radius:2.5mm;background:linear-gradient(180deg,#eaf8ff,#c8e1fa);box-shadow:0 .7mm 1mm rgba(10,58,155,.3) inset,0 .7mm 1mm rgba(10,58,155,.18);font-weight:700}',
        '.kw-sheet.kartu-2 .kw-k2-title{position:absolute;top:23mm;left:50%;transform:translateX(-50%);z-index:2;display:flex;padding:1.2mm 13mm;color:#fff;font-size:17pt;font-weight:800;letter-spacing:.34em;background:linear-gradient(180deg,#67a9fa,#0a3a9b 70%,#062761);clip-path:polygon(3.5% 0,96.5% 0,100% 50%,96.5% 100%,3.5% 100%,0 50%);box-shadow:0 .9mm 1.4mm rgba(3,23,76,.5) inset,0 .3mm .2mm rgba(255,255,255,.7) inset}',
        '.kw-sheet.kartu-2 .kw-k2-main{position:absolute;top:34mm;left:5mm;right:5mm;height:67mm;display:grid;grid-template-columns:31mm 10mm 1fr;grid-template-rows:10mm 10mm 20mm 27mm;column-gap:2mm;padding:0;box-sizing:border-box}',
        '.kw-sheet.kartu-2 .kw-k2-label{align-self:center;justify-self:start;display:inline-flex;padding:1.1mm 4mm;border:1pt solid #65a8ed;border-radius:3mm;background:linear-gradient(180deg,#eaf8ff,#c1dcf7);box-shadow:0 .6mm 1mm rgba(10,58,155,.32) inset,0 .7mm 1mm rgba(10,58,155,.18);font-weight:700;white-space:nowrap}',
        '.kw-sheet.kartu-2 .kw-k2-value{align-self:center;font-weight:700}',
        '.kw-sheet.kartu-2 .kw-k2-money{display:flex;align-items:center;grid-column:3;grid-row:2;padding:1.1mm 3mm;border:1pt solid #65a8ed;border-radius:2.5mm;background:linear-gradient(180deg,#eaf8ff,#c8e1fa);box-shadow:0 .7mm 1mm rgba(10,58,155,.3) inset,0 .7mm 1mm rgba(10,58,155,.18);font:16pt "Brush Script MT","Segoe Script",cursive}',
        '.kw-sheet.kartu-2 .kw-k2-payment{grid-column:3;grid-row:3;line-height:1.2}',
        '.kw-sheet.kartu-2 .kw-k2-sign-head{grid-column:1/4;grid-row:4;display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;align-items:start}',
        '.kw-sheet.kartu-2 .kw-k2-sign-label{text-align:center;font-weight:700;margin-bottom:1mm;white-space:nowrap}',
        '.kw-sheet.kartu-2 .kw-k2-sign-box{height:17mm;border:1.3pt solid #65a8ed;border-radius:3mm;background:linear-gradient(180deg,#eaf8ff,#ffffff 42%,#c8def6);box-shadow:0 .8mm 1.5mm rgba(10,58,155,.32) inset,0 .8mm 1.2mm rgba(10,58,155,.2);box-sizing:border-box}',
        '.kw-sheet.kartu-2 .kw-k2-sign-foot{position:absolute;left:0;right:0;top:54mm;display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;text-align:center;font-weight:700}',
        '.kw-sheet.kartu-2 .kw-k2-sign-foot small{display:block;font-weight:400;font-size:10pt}',
        '.kw-sheet.kartu-2 .kw-k2-nominal{position:absolute;left:0;bottom:0;display:flex;align-items:center;gap:3mm;grid-area:auto;transform:translateY(-1mm)}',
        '.kw-sheet.kartu-2 .kw-k2-nominal-label{padding:1.3mm 4mm;color:#fff;border:1pt solid #f0ce5c;border-radius:2.5mm;background:linear-gradient(180deg,#6da7ff,#0a3a9b 72%,#062764);font-weight:700}',
        '.kw-sheet.kartu-2 .kw-k2-nominal-value{padding:1.3mm 4mm;min-width:38mm;border:1pt solid #65a8ed;border-radius:2.5mm;background:linear-gradient(180deg,#eaf8ff,#c8e1fa);font-weight:700;font-style:italic}',
        /* Kartu 2 memakai geometri Kartu 1 100%; aturan k2-* di atas adalah legacy
           dan tidak boleh mengubah display/tinggi/posisi karena markup k2-* sudah tidak
           dipakai. Yang dibedakan hanya warna, border, dan bayangan visual. */
        '.kw-sheet.kartu-2{display:grid!important;height:auto;min-height:0;box-sizing:content-box;background-image:linear-gradient(180deg,#ffffff 0,#f3f9ff 47%,#d8eaff 100%);border-radius:4mm}',
        '.kw-sheet.kartu-2 .kw-label{background-image:linear-gradient(180deg,#f7fcff 0,#d8eaff 54%,#a9c9e8 100%);border-color:#438bd2;box-shadow:0 .65mm 1.2mm rgba(10,58,155,.3) inset,0 .7mm 1.1mm rgba(10,58,155,.2)}',
        '.kw-sheet.kartu-2 .kw-kotak-isi{background-image:linear-gradient(180deg,#eaf8ff 0,#ffffff 35%,#c5def8 100%);border-color:#3789d3;box-shadow:0 .9mm 1.8mm rgba(10,58,155,.4) inset,0 1.1mm 1.7mm rgba(10,58,155,.24)}',
        '.kw-sheet.kartu-2 .kw-kotak-ttd{background-image:linear-gradient(180deg,#e7f6ff 0,#ffffff 35%,#b9d8f5 100%);border-color:#3789d3;box-shadow:0 1.2mm 2.2mm rgba(10,58,155,.38) inset,0 1.2mm 2mm rgba(10,58,155,.28),0 0 0 .5mm #fff inset}',
        '.kw-sheet.kartu-2 .kw-judul{background-image:linear-gradient(180deg,#8ac6ff 0,#2877e5 35%,#063b96 72%,#062761 100%);box-shadow:0 1.1mm 2mm rgba(3,23,76,.55),0 .35mm 0 #fff2a8 inset,0 -.45mm 0 #062761 inset}',
        '.kw-sheet.kartu-2 .kw-nominal-label{background-image:linear-gradient(180deg,#73b2ff 0,#2877e5 35%,#063b96 72%,#062761 100%);border-color:#e5c04b}',
        '.kw-sheet.kartu-2::before{border-color:#55a5e9!important}',
        '.kw-sheet.kartu-2::after{border-color:#063b96!important}',
        '#bosp-kwitansi-cetak{display:none}',
        '@page{size:210mm 330mm;margin:32mm 0 0}',
       '@media print{',
       '  body.cetak-kwitansi{background:#fff}',
       '  body.cetak-kwitansi > *{display:none !important}',
       '  body.cetak-kwitansi > #bosp-kwitansi-cetak{display:block !important}',
         /* Cetak harus mempertahankan dua garis bingkai + bevel 3D seperti layar. */
          '  #bosp-kwitansi-cetak .kw-sheet{zoom:.78;margin:0 auto;transform:none !important;border:1.6pt solid #0751bd !important;outline:1.15pt solid #8fc8ff;outline-offset:-3.2pt;box-shadow:0 3.2mm 5.5mm -2.2mm rgba(8,24,52,.72),0 1.1mm 0 #06449f,0 1.8mm 0 #8fc8ff,0 0 0 1.1mm #ffffff inset,0 0 0 1.5mm #a9cdf3 inset,0 0 0 2.1mm #0a3a9b inset,0 0 0 .7mm rgba(255,255,255,.85) inset !important;break-inside:avoid;page-break-inside:avoid;break-after:page;page-break-after:always}',
          '  #bosp-kwitansi-cetak .kw-sheet:last-child{break-after:auto;page-break-after:auto}',
          /* Batch dan cetak satu lembar harus memakai visual yang sama. Jangan
             mematikan emboss, bevel, gradient, atau bayangan pada dokumen resmi. */
         '}',
       /* ── KUNCI PRO pada pemilihan desain cetak ────────────────────────────
          Permintaan pemilik 2026-12-02: "di fitur kwitansi kunci tombol kartu 1
          dan 2 maupun 3D dan ringan setelah klik cetak F4".
          Tombolnya TIDAK dinonaktifkan begitu saja — tombol mati tanpa keterangan
          membuat sekolah mengira aplikasinya rusak. Yang dipakai: lencana kunci,
          warna redup, dan sekali diklik langsung membuka halaman paket PRO. */
       '.kw-terkunci{position:relative;filter:grayscale(.72) brightness(.97);opacity:.94}',
       '.kw-terkunci::after{content:"PRO";position:absolute;top:7px;right:7px;z-index:3;background:linear-gradient(180deg,#ffe08a,#d99a1b 55%,#9a6206);color:#3d2400;font:800 10px/1 inherit;letter-spacing:.08em;padding:5px 7px;border-radius:999px;box-shadow:0 1px 0 rgba(255,255,255,.85) inset,0 2px 5px rgba(80,48,0,.35);pointer-events:none}',
       '.kw-terkunci .kw-pilih-thumb{opacity:.55}',
       '.kw-terkunci .kw-pilih-thumb::before{content:none}',
       '.kw-terkunci:hover{border-color:#c79a2e;box-shadow:0 10px 22px -10px rgba(120,80,6,.45);transform:none}',
       '.kw-kunci-catatan{display:flex;align-items:center;gap:8px;margin:0 0 12px;padding:10px 12px;border:1px solid #ecd08a;border-radius:11px;background:linear-gradient(100deg,#fff8e4,#fffdf6);color:#6b4a04;font-size:12px;font-weight:700}',
       '.kw-kunci-catatan svg{width:16px;height:16px;flex:0 0 auto;color:#b07a10}',
       'body[data-theme="dark"] .kw-kunci-catatan{border-color:rgba(226,186,96,.5);background:linear-gradient(100deg,rgba(94,70,16,.5),rgba(40,32,14,.5));color:#f2d38a}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ── KUNCI PRO: satu sumber jawaban untuk seluruh fitur kwitansi ─────────── */
  /**
   * Apakah cetak kwitansi boleh dipakai sekarang.
   * Membaca window.bospPro milik app.js — jangan menebak sendiri, karena status PRO
   * bisa datang dari kode aktivasi luring maupun pembayaran Midtrans.
   * Kalau app.js belum siap (mis. halaman login), anggap belum PRO.
   */
  function proAktif() {
    try {
      return Boolean(window.bospPro && window.bospPro.aktif());
    } catch (_) { return false; }
  }

  /** Membuka halaman paket PRO. Dipakai setiap kali tombol terkunci ditekan. */
  function mintaPro() {
    const pesan = (window.bospPro && typeof window.bospPro.pesan === 'function')
      ? window.bospPro.pesan() : 'Fitur ini khusus paket PRO.';
    if (typeof APP !== 'undefined' && APP && typeof APP.toast === 'function') APP.toast(pesan, true);
    try {
      if (window.bospPro && typeof window.bospPro.minta === 'function') window.bospPro.minta();
    } catch (_) { /* popup gagal dibuka bukan alasan melempar galat */ }
  }

  const PRO_KUNCI_IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>';

  /**
   * Menandai tombol cetak sebagai terkunci (atau melepas tandanya) sesuai status PRO.
   * Dipanggil setiap kali kartu pilihan dibuka dan setiap status PRO berubah, supaya
   * akun yang baru membayar tidak perlu menutup aplikasi.
   */
  function terapkanKunciPro() {
    const modal = document.getElementById('kw-pilih-cetak');
    if (!modal) return;
    const boleh = proAktif();
    // 1. Dua kartu desain (Kartu 1 dan Kartu 2).
    modal.querySelectorAll('[data-desain]').forEach(kartu => {
      kartu.classList.toggle('kw-terkunci', !boleh);
      kartu.setAttribute('aria-disabled', boleh ? 'false' : 'true');
      if (boleh) kartu.removeAttribute('title');
      else kartu.title = 'Khusus paket PRO';
    });
    // 2. Empat tombol batch: Kartu 1/2 × 3D penuh/ringan.
    modal.querySelectorAll('[data-semua]').forEach(tombol => {
      tombol.classList.toggle('kw-terkunci', !boleh);
      tombol.setAttribute('aria-disabled', boleh ? 'false' : 'true');
    });
    // 3. Satu catatan di atas kartu, bukan empat tooltip terpisah.
    const kepala = modal.querySelector('.kw-pilih-head');
    const catatanLama = modal.querySelector('.kw-kunci-catatan');
    if (boleh) {
      if (catatanLama) catatanLama.remove();
    } else if (kepala && !catatanLama) {
      const catatan = document.createElement('p');
      catatan.className = 'kw-kunci-catatan';
      catatan.innerHTML = PRO_KUNCI_IKON + '<span>Cetak kwitansi (Kartu 1, Kartu 2, 3D penuh, ringan) '
        + 'khusus paket PRO. Tekan salah satu tombol untuk melihat paketnya.</span>';
      kepala.insertAdjacentElement('afterend', catatan);
    }
  }

  /* ── menu sidebar ────────────────────────────────────────────────────────── */
  function pasangMenu() {
    const existing = document.querySelector('.nav-item[data-module="persediaan"]');
    if (existing) {
      existing.classList.remove('hidden');
      existing.removeAttribute('hidden');
      existing.innerHTML = '<svg class="nav-ico"><use href="#i-calendar"/></svg>SPPD';
      existing.dataset.tooltip = 'SPPD';
      existing.title = 'SPPD';
      existing.setAttribute('aria-label', 'SPPD');
      // Tombol statis sudah diikat oleh app.js saat memasang handler navigasi.
      // Jangan menambahkan listener kedua: pemeriksaan akses PRO akan terpanggil ganda.
      return;
    }

    const nav = document.getElementById('nav');
    if (!nav) return;
    const btn = document.createElement('button');
    btn.className = 'nav-item';
    btn.dataset.module = 'persediaan';
    btn.innerHTML = '<svg class="nav-ico"><use href="#i-calendar"/></svg>SPPD';
    btn.addEventListener('click', () => APP.switchModule('persediaan'));
    btn.dataset.clickBound = '1';
    document.querySelector('.nav-item[data-module="persediaan"]')?.classList.remove('hidden');
    // Ditaruh langsung setelah menu PERSEDIAAN agar SPPD tetap jadi bagian dari grup itu.
    const persediaan = nav.querySelector('.nav-item[data-module="rincian-barang"]');
    if (persediaan) nav.insertBefore(btn, persediaan.nextSibling);
    else {
      const unduh = nav.querySelector('.nav-item[data-module="unduh"]');
      if (unduh) nav.insertBefore(btn, unduh);
      else nav.appendChild(btn);
    }
    btn.dataset.tooltip = 'SPPD';
    btn.title = 'SPPD';
    btn.setAttribute('aria-label', 'SPPD');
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
      '  <div class="kp-aksi">',
      '    <div class="kp-periode"><label for="kp-triwulan">Periode</label><select id="kp-triwulan" aria-label="Pilih triwulan"><option value="1">TRIWULAN I</option><option value="2">TRIWULAN II</option><option value="3">TRIWULAN III</option><option value="4">TRIWULAN IV</option></select></div>',
      '    <div class="kp-alamat"><label class="kp-alamat-label" for="kp-alamat">Alamat</label><input id="kp-alamat" class="kp-alamat-input" type="text" maxlength="180" placeholder="Tambahkan alamat sekolah" /><button type="button" class="kp-mini-btn" id="kp-alamat-simpan">Simpan alamat</button></div>',
      '    <input id="kp-logo-file" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />',
      '    <button type="button" class="kp-btn putih" id="kp-logo-btn">Unggah Logo</button>',
      '    <button type="button" class="kp-btn" id="kp-cetak">Cetak F4</button>',
      '  </div>',
      '</div>',
      '<div id="kp-kunci" class="kp-kunci hidden"></div>',
      '<div id="kp-isi" class="hidden">',
      '  <div id="kp-galat" class="kp-galat hidden"></div>',
      '  <div class="kp-sheet-card">',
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

    // Kartu pilihan desain sebelum mencetak.
    if (!document.getElementById('kw-pilih-cetak')) {
      const pilih = document.createElement('div');
      pilih.id = 'kw-pilih-cetak';
      pilih.innerHTML = '<div class="kw-pilih-panel" role="dialog" aria-modal="true" aria-labelledby="kw-pilih-title">'
        + '<div class="kw-pilih-head"><div><h3 id="kw-pilih-title">Pilih desain kwitansi</h3><p>Pilih kartu dan mode cetak. 3D penuh mempertahankan semua efek visual; mode ringan lebih cepat untuk data banyak dan tetap menjaga warna teks putih.</p></div><button type="button" class="kw-pilih-close" aria-label="Tutup">×</button></div>'
        + '<div class="kw-pilih-grid">'
        + '<button type="button" class="kw-pilih-card" data-desain="1"><div class="kw-pilih-thumb" id="kw-pilih-thumb-1"></div></button>'
        + '<button type="button" class="kw-pilih-card" data-desain="2"><div class="kw-pilih-thumb" id="kw-pilih-thumb-2"></div></button>'
        + '</div><div class="kw-pilih-foot">'
        + '<button type="button" class="kw-pilih-batch" data-semua="1" data-mode="penuh">Cetak semua Kartu 1 · 3D penuh</button>'
        + '<button type="button" class="kw-pilih-batch ringan" data-semua="1" data-mode="ringan">Cetak semua Kartu 1 · ringan</button>'
        + '<button type="button" class="kw-pilih-batch" data-semua="2" data-mode="penuh">Cetak semua Kartu 2 · 3D penuh</button>'
        + '<button type="button" class="kw-pilih-batch ringan" data-semua="2" data-mode="ringan">Cetak semua Kartu 2 · ringan</button>'
        + '<button type="button" class="kw-pilih-cancel">Batal</button></div></div>';
      document.body.appendChild(pilih);
      pilih.addEventListener('click', e => {
        /* Tombol yang terkunci TIDAK dibuat mati: sekali ditekan, halaman paket PRO
         * terbuka. Tombol mati tanpa penjelasan membuat sekolah mengira aplikasinya
         * rusak — itu keluhan yang justru mau dihindari. */
        const terkunci = e.target.closest('.kw-terkunci');
        if (terkunci && !proAktif()) { mintaPro(); return; }
        const batch = e.target.closest('[data-semua]');
        if (batch) { cetakSemua(Number(batch.dataset.semua), batch.dataset.mode === 'ringan', batch); return; }
        const card = e.target.closest('[data-desain]');
        if (card) mulaiCetak(Number(card.dataset.desain));
        if (e.target === pilih || e.target.closest('.kw-pilih-close') || e.target.closest('.kw-pilih-cancel')) tutupPilihanCetak();
      });
    }
    /* Begitu status PRO berubah (kode aktivasi atau pembayaran), tanda kunci pada
     * kartu dilepas tanpa perlu menutup aplikasi. */
    if (!window.__bospKwProListener) {
      window.__bospKwProListener = true;
      document.addEventListener('bosp:pro-berubah', () => terapkanKunciPro());
    }

    // Saat panel baru dipasang ukurannya masih 0 (panel belum tampil), jadi skala
    // pratinjau belum bisa dihitung. Pantau area-nya supaya begitu panel muncul
    // skala langsung dipasang — tanpa perlu jendela di-resize.
    pantauUkuranPratinjau();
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
      K.alamat = K.identitas.alamat;
      const alamat = $('#kp-alamat');
      if (alamat) alamat.value = K.alamat;
    } catch (e) {
      // Profil sekolah belum lengkap bukan alasan menghentikan halaman: seluruh
      // isian kwitansi tetap bisa diketik manual, dan itu memang disediakan.
      K.identitas = {
        npsn: K.npsn,
        namaSekolah: (APP.metaSekolah().namaSekolah || ''),
        alamat: (APP.metaSekolah().alamat || ''), kecamatan: (APP.metaSekolah().kecamatan || ''),
        namaKepala: '', nipKepala: '', namaBendahara: '', nipBendahara: ''
      };
      K.alamat = K.identitas.alamat;
      const alamat = $('#kp-alamat');
      if (alamat) alamat.value = K.alamat;
    }
  }

  async function muatDaftar() {
    const j = await api('/api/kwitansi');
    K.daftar = j.daftar || [];
    K.logoAda = Boolean(j.logoAda);
    // Nomor TIDAK diambil dari usulan urut toko (`nomorSaran`) — lihat pilihRecord():
    // nomornya mengikuti nomor bukti baris yang sedang tampil, persis sel L2.
    if (!K.nomorDisentuh) K.nomor = nomorBuktiAktif();
    return j;
  }

  /** Nomor bukti baris yang sedang tampil — sumber nomor kwitansi (sel L2). */
  function nomorBuktiAktif() {
    const rec = K.records && K.records[K.recordIndex];
    return rec ? String(rec.nomorBukti || '').trim() : '';
  }

  function parseTanggal(nilai) {
    const teks = String(nilai == null ? '' : nilai).trim();
    const m = /^(?:(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})|(\d{4})[-/.](\d{1,2})[-/.](\d{1,2}))$/.exec(teks);
    if (!m) return null;
    const hari = Number(m[1] || m[6]), bulan = Number(m[2] || m[5]), tahun = Number(m[3] || m[4]);
    const tanggal = new Date(tahun, bulan - 1, hari);
    return tanggal.getFullYear() === tahun && tanggal.getMonth() === bulan - 1 && tanggal.getDate() === hari
      ? { hari, bulan, tahun } : null;
  }

  function muatBaris() {
    const semuaBaris = APP.barisBku() || [];
    K.baris = semuaBaris.filter(row => {
      const tanggal = parseTanggal(row && row.tanggal);
      return tanggal && Math.floor((tanggal.bulan - 1) / 3) + 1 === Number(K.triwulan);
    });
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
          nomorBukti: String(row.nomorBukti || '').trim()
        };
        records.push(sebelumnya);
      }
    });
    K.records = records;
    if (K.recordIndex >= K.records.length) K.recordIndex = Math.max(0, K.records.length - 1);
    K.galatSumber = '';
    K.galatUpload = false;
    const semuaAda = semuaBaris.length > 0;
    const adaUang = K.records.length;
    if (!semuaAda) {
      K.galatSumber = 'Belum ada data BKU. Unggah PDF BKU terlebih dahulu agar kwitansi dapat dibuat.';
      K.galatUpload = true;
    } else if (!K.baris.length) {
      K.galatSumber = `Belum ada data BKU untuk TRIWULAN ${['I', 'II', 'III', 'IV'][Number(K.triwulan) - 1]}. Unggah PDF BKU yang memuat periode tersebut terlebih dahulu.`;
      K.galatUpload = true;
    } else if (!adaUang) {
      K.galatSumber = 'Data triwulan tersedia, tetapi belum ada baris pengeluaran. Kwitansi hanya untuk uang keluar.';
    }
    return adaUang;
  }

  /* ── pesan bila sumber baris belum siap (pengganti panel sumber lama) ──── */
  function renderGalat() {
    const el = $('#kp-galat');
    if (!el) return;
    if (K.galatSumber) {
      el.innerHTML = `<div>${esc(K.galatSumber)}</div>` + (K.galatUpload
        ? '<div class="kp-galat-aksi"><button type="button" class="kp-upload-bku" id="kp-upload-bku">Upload File PDF BKU</button></div>'
        : '');
      el.classList.remove('hidden');
    } else {
      el.textContent = '';
      el.classList.add('hidden');
    }
    const upload = $('#kp-upload-bku');
    if (upload) upload.addEventListener('click', () => {
      APP.switchModule('bku');
      setTimeout(() => {
        const tombol = document.getElementById('btn-upload');
        if (tombol) tombol.click();
      }, 120);
    });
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
  function lembarKwitansi(kw, gaya = '1') {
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
     // Hanya kecamatan/tempat yang boleh diedit langsung di lembar.
     // Semua teks lain adalah hasil perhitungan/identitas dan dibuat statis.
     const sel = (nama, teks, kelas, kosong, judul) => {
       const editable = nama === 'tempat';
       const attrs = editable
         ? ' class="kw-edit' + (kelas ? ' ' + kelas : '') + '" data-p="' + nama + '" contenteditable="true"'
           + ' spellcheck="false" role="textbox" tabindex="0"'
           + ' data-kosong="' + esc(kosong || '(kosong)') + '"'
           + ' title="' + esc(judul || 'Klik untuk mengubah') + '"'
         : ' class="' + (kelas || '') + '"';
       return '<span' + attrs + '>' + esc(teks == null ? '' : teks) + '</span>';
     };

    // Setiap potongan teks ditaruh di kotak grid sesuai kolom & barisnya di Excel
    // (`grid-area: baris-mulai/kolom-mulai/baris-akhir/kolom-akhir`).
     const kotak = (area, isi, kelas) =>
       '<div class="kw-sel' + (kelas ? ' ' + kelas : '') + '" style="grid-area:' + area + '">' + isi + '</div>';
     // Data lama kadang sudah menyimpan prefix "Kec."; reference hanya boleh
     // menampilkan satu prefix di chip gabungan.
     const tempatKecamatan = String(kw.tempat || 'Purwadadi').replace(/^\s*Kec\.?\s*/i, '').trim() || 'Purwadadi';

     return [
       '<div class="kw-sheet' + (gaya === '2' ? ' kartu-2' : '') + '">',
       // Watermark besar di belakang isi lembar; logo header tetap terpisah.
       K.logoAda
         ? '<img class="kw-logo-watermark" src="/api/kwitansi/logo?v=' + encodeURIComponent(K.logoUrl || 'active') + '" alt="" aria-hidden="true" />'
         : '',
       // A1:A2 — logo sekolah
      // CATATAN: kelas `kw-logo-slot` sudah ada di dalam `logo` — jangan dipasang
      // lagi di kotak grid, kalau tidak padding 3,4mm-nya dobel.
      kotak('1/1/3/2', logo, 'kw-atas'),
      // Nama sekolah — sel-nya dibiarkan tinggi baris 1–2 supaya TURUN ke tengah blok
      // kepala. Di gambar acuan huruf nama sekolah duduk di y 7,87..12,05mm; kalau
      // sel-nya hanya baris 1 (0..13,2mm) hasilnya 3mm terlalu tinggi.
      kotak('1/4/3/13', '<span class="kw-nama-sekolah">' + esc(s.nama || '') + '</span>'),
      // D2:L2 — alamat (10pt)
      kotak('2/4/3/13', '<span class="kw-alamat">' + esc(s.alamat || '') + '</span>'),
      // "Nomor :" + kotak nomor — segaris dengan nama sekolah (baris 1–2).
      kotak('1/11/3/12', '<span class="kw-nomor-label">Nomor :</span>'),
      kotak('1/12/3/13', '<span class="kw-nomor-isi">'
        + sel('nomor', kw.nomor, '', '(nomor)', 'Klik untuk mengubah nomor kwitansi') + '</span>', 'kanan kw-nomor-sel'),
      // baris 3 — judul (16pt tebal bergaris bawah)
      kotak('3/2/4/13', '<span class="kw-judul"><span class="kw-judul-isi">K W I T A N S I</span></span>', 'tengah'),
      // baris 4 — Sudah terima dari
      kotak('4/2/5/5', '<span class="kw-label">Sudah terima dari</span>'),
      kotak('4/5/5/6', ':'),
      kotak('4/6/5/13', '<span class="kw-tebal">' + sel('penerima', kw.penerima) + '</span>'),
      // baris 6 — Uang Sebesar (kotak abu-abu F6:L6, Brush Script MT 16pt)
       kotak('6/2/7/5', '<span class="kw-label">Uang Sebesar</span>', 'kw-red-naik'),
       kotak('6/5/7/6', ':', 'kw-red-naik'),
        /* Baris 6–7 (bukan 6 saja): kotak terbilang dibuat setinggi dua baris supaya
           baris kedua seperti "Rupiah" tetap di dalam kotak. Baris 7 tidak dipakai
           elemen lain, dan isi baris 8 ("Untuk Pembayaran") tidak ikut bergeser. */
        kotak('6/6/8/13', '<span class="kw-terbilang" id="kw-terbilang">' + esc(kw.terbilang || '') + '</span>', 'kw-kotak-isi kw-kotak-terbilang kw-red-naik'),
       // baris 8 — Untuk Pembayaran
       kotak('8/2/9/5', '<span class="kw-label">Untuk Pembayaran</span>', 'kw-red-naik'),
       kotak('8/5/9/6', ':', 'kw-red-naik'),
       kotak('8/6/9/13', sel('untukPembayaran', kw.untukPembayaran), 'kw-red-naik'),
       // F9:L10 (gabungan di Excel) — baris "Keg."
       kotak('9/6/11/13', '<span class="kw-keg-baris">Keg. '
         + sel('keteranganKegiatan', kw.keteranganKegiatan) + '</span>', 'kw-atas kw-red-naik'),
        // baris 11 — Mengetahui / Lunas dibayar / tempat & tahun.
       // Di gambar acuan: "Lunas dibayar tgl." mulai di x 84,9mm (sel-nya dulu mulai
       // di kolom G = 104,3mm → terlalu ke kanan 19mm), dan "2026" berdiri sendiri
       // di ujung KANAN baris (x ~228..235mm), tidak menempel pada nama kecamatan.
       kotak('11/2/12/4', '<span class="kw-kecil">Mengetahui</span>', 'kw-red-naik'),
       /* Lunas tetap ada: reference menempatkannya di atas kotak bendahara. */
       kotak('11/6/12/11', '<span class="kw-kecil kw-lunas-chip">Lunas dibayar tgl. '
         + esc(kw.tanggalBayar || '') + '</span>', 'kw-lunas-sel kw-red-naik'),
       /* Kec. + tahun satu chip: membentang dari sisi kiri sampai sisi kanan
          kotak penerima, dengan hanya kecamatan yang editable. */
       kotak('11/10/12/13', '<span class="kw-kecil kw-tempat-chip">'
         + 'Kec. ' + sel('tempat', tempatKecamatan, '', 'Purwadadi')
         + '<span class="kw-tahun">, ' + esc(kw.tahun || '') + '</span></span>', 'kw-tempat-sel kw-red-naik'),
      // baris 12-14 — dua kotak tanda tangan + satu kotak penerima.
      // Sesuai permintaan pemilik: judul "Kepala Sekolah"/"Bendahara" dan garis di
      // atas nama DIBUANG (area tanda tangan dipersempit), teks "KSPF SD NEGERI …"
      // dan "Bendahara SD NEGERI …" diletakkan DI DALAM kotak tanpa mengubah
      // posisinya, dan nama + NIP mengikuti di bawahnya dengan RATA KANAN.
      // Tinggi kotak: di gambar acuan tepi ATAS 75,02mm dan tepi BAWAH 102,98mm
      // (28mm) — jadi baris 12..15, bukan 12..14 (yang hanya 22,2mm dan menyisakan
      // celah kosong di atas baris Nominal).
      /* Kotak tanda tangan diperluas 5mm ke ATAS; bagian bawah tetap pada baris 16
         sehingga ruang nama/NIP dan baris Nominal tidak ikut turun. */
      '<div class="kw-ttd-baris" style="grid-area:12/2/16/13">',
      '<div class="kw-kotak-ttd">'
        + '<div class="kw-jabatan">' + sel('jabatanMengetahui', men.jabatan, '', 'KSPF ' + (s.nama || '')) + '</div>'
        + '<div class="kw-nama">' + sel('namaMengetahui', men.nama) + '</div>'
        + '<div class="kw-nip">NIP. ' + sel('nipMengetahui', men.nip, '', '(nip)') + '</div>'
      + '</div>',
      '<div class="kw-kotak-ttd">'
        + '<div class="kw-jabatan">' + sel('jabatanBendahara', ben.jabatan, '', 'Bendahara ' + (s.nama || '')) + '</div>'
        + '<div class="kw-nama">' + sel('namaBendahara', ben.nama) + '</div>'
        + '<div class="kw-nip">NIP. ' + sel('nipBendahara', ben.nip, '', '(nip)') + '</div>'
      + '</div>',
      '<div class="kw-kotak-ttd">'
        + '<div class="kw-jabatan">Diterima Oleh</div>'
        + '<div class="kw-garis-ttd"></div>'
         + (pene.nama ? '<div class="kw-nama">' + sel('namaPenerima', pene.nama) + '</div>' : '')
      + '</div>',
      '</div>',
      // baris 17 — Nominal: label biru + kotak putih berisi "Rp." dan angkanya
      // Label "Nominal :" diberi kolom A+B supaya kotak birunya tidak terbelah dua
      // baris dan tidak meluber ke luar bingkai (kolom A di baris ini kosong).
      kotak('17/1/18/3', '<span class="kw-nominal-label">Nominal :</span>', 'kanan'),
      kotak('17/4/18/6', '<span class="kw-rp">Rp.</span>'
        + sel('total', kw.totalTeks || '0', 'kw-nilai-nominal', '0', 'Klik untuk mengubah nominal — terbilang ikut berubah'),
        'kw-kotak-isi tengah kw-nominal-kotak'),
      '</div>'
    ].join('\n');
  }

  let pengamatPratinjau = null;

  /** Hitung ulang skala setiap kali area pratinjau berubah ukuran (termasuk saat
      panel baru dibuka) — supaya tidak bergantung pada event resize jendela. */
  function pantauUkuranPratinjau() {
    const wrap = document.querySelector('.kp-sheet-stage');
    if (!wrap || pengamatPratinjau || typeof ResizeObserver !== 'function') return;
    pengamatPratinjau = new ResizeObserver(() => ukurPratinjau());
    pengamatPratinjau.observe(wrap);
  }

  function ukurPratinjau() {
    const wrap = document.querySelector('.kp-sheet-stage');
    const inner = $('#kp-prev');
    if (!wrap || !inner) return;
    const lembar = inner.querySelector('.kw-sheet');
    // Panel belum tampil → lembar belum punya ukuran; jangan dipaksa, tunggu
    // ResizeObserver yang memanggil ulang.
    if (!lembar || lembar.offsetWidth < 40) return;
    // Dibesarkan sebisa mungkin (boleh melebihi 100%) supaya area kosong sesedikit
    // mungkin — pemilik minta lembarnya tampil besar di layar, cetakannya tetap.
    const lebarTersedia = Math.max(280, wrap.clientWidth - 28);
    const tinggiTersedia = Math.max(160, wrap.clientHeight - 28);
    const skala = Math.max(0.2, Math.min(
      lebarTersedia / lembar.offsetWidth,
      tinggiTersedia / lembar.offsetHeight
    ));
    inner.style.transform = `scale(${skala})`;
    // Ukuran pembungkus HANYA dipadatkan saat mengecil (supaya area gulir pas).
    // Saat membesar jangan dikali lagi — transform sudah membesarkannya, kalau
    // lebarnya ikut dikali maka lebarnya berlipat dua dan sisi kiri terpotong.
    inner.style.height = `${Math.round(lembar.offsetHeight * (skala < 1 ? skala : 1))}px`;
    inner.style.width = `${Math.round(lembar.offsetWidth * (skala < 1 ? skala : 1))}px`;
  }

  /* ---------- terbilang panjang tetap di dalam kotaknya (2026-12-05) ----------
   * Kotak "Uang Sebesar" hanya setinggi 9,8mm (dua baris). Huruf Brush Script 16pt
   * memakan ±2,2mm per huruf, jadi nominal ratusan ribu saja sudah menjadi dua
   * baris dan baris kedua ("Rupiah") tumpah ke bawah kotak — persis keluhan pemilik.
   * Dua lapis penjagaan:
   *   1. CSS: kotak dinaikkan ke baris grid 6–7 + overflow:hidden (lihat
   *      .kw-kotak-terbilang).
   *   2. Fungsi ini: huruf dikecilkan bertahap HANYA bila teksnya masih tidak muat,
   *      sehingga teks pendek tetap 16pt seperti rancangan.
   * Elemen yang sedang tidak tampil (mis. wadah cetak saat layar) tidak punya
   * tinggi terukur — pemanggil wajib memberi kelas kw-ukur lebih dulu. */
  const TERBILANG_PT_AWAL = 16;
  const TERBILANG_PT_MIN = 8;
  function pasKanTerbilang(akar) {
    const daftar = (akar || document).querySelectorAll('.kw-terbilang');
    for (const el of daftar) {
      const kotak = el.closest('.kw-kotak-isi');
      if (!kotak) continue;
      el.style.fontSize = TERBILANG_PT_AWAL + 'pt';
      const tinggi = kotak.clientHeight;
      if (!tinggi) continue;   // tidak terlihat → biarkan ukuran rancangan
      let ukuran = TERBILANG_PT_AWAL;
      for (let putaran = 0; putaran < 32; putaran += 1) {
        const muat = el.getBoundingClientRect().height <= tinggi + 0.5;
        if (muat || ukuran <= TERBILANG_PT_MIN) break;
        ukuran -= 0.5;
        el.style.fontSize = ukuran + 'pt';
      }
    }
  }

  /* Wadah cetak disembunyikan di layar (display:none) sehingga tidak bisa diukur.
   * Kelas kw-ukur membuatnya tampil di luar layar sesaat: tinggi asli terbaca,
   * hasil ukur dipakai, lalu kelasnya dilepas lagi. */
  function pasKanWadahCetak(wadah) {
    if (!wadah) return;
    wadah.classList.add('kw-ukur');
    try { pasKanTerbilang(wadah); } finally { wadah.classList.remove('kw-ukur'); }
  }

  function renderPratinjau() {
    const host = $('#kp-prev');
    if (!host) return;
    host.innerHTML = lembarKwitansi(K.kwitansi);
    pasKanTerbilang(host);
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
    if (!K.records.length) {
      K.kwitansi = null;
      renderPratinjau();
      renderGalat();
      return;
    }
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
      if (diLembar) {
        diLembar.textContent = j.kwitansi.terbilang || '';
        /* Nominal berubah → panjang terbilang berubah, jadi ukuran hurufnya
           dihitung ulang supaya tetap di dalam kotak. */
        pasKanTerbilang(diLembar.parentElement || document);
      }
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
    // Sel L2 lembar asli: `INDEX(BKU[Bukti],N1)` — nomor kwitansi SELALU nomor
    // bukti barisnya, jadi ikut berubah setiap pindah data.
    K.nomor = rec ? String(rec.nomorBukti || '').trim() : '';
    K.pilihan = {};
    K.kwitansi = null;
    hitung();
  }

  /* Alamat sekolah disimpan ke profil, bukan ke berkas kwitansi. */
  async function simpanAlamat() {
    const input = $('#kp-alamat');
    const alamat = String(input ? input.value : '').replace(/\s+/g, ' ').trim();
    if (!alamat) { APP.toast('Alamat sekolah belum diisi.', true); return; }
    const tombol = $('#kp-alamat-simpan');
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Menyimpan...'; }
    try {
      const j = await api('/api/school/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alamat })
      });
      K.alamat = alamat;
      K.identitas.alamat = alamat;
      APP.toast('Alamat sekolah tersimpan.');
      renderPratinjau();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    } finally {
      if (tombol) { tombol.disabled = false; tombol.textContent = 'Simpan alamat'; }
    }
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

  /* Kartu 2 sengaja memakai markup dan geometri Kartu 1 100% sama.
     Perbedaan hanya kelas visual `kartu-2`, supaya hasil cetak tidak bergeser. */
  function kartuKedua(kw) {
    return lembarKwitansi(kw, '2');
  }

  function tutupPilihanCetak() {
    const modal = document.getElementById('kw-pilih-cetak');
    if (modal) modal.classList.remove('terbuka');
  }

  function bukaPilihanCetak() {
    const modal = document.getElementById('kw-pilih-cetak');
    if (!modal) return;
    // Setiap buka modal mulai dari state bersih; batch sebelumnya tidak boleh
    // meninggalkan tombol Kartu 1/Kartu 2 dalam status "Menyiapkan...".
    modal.querySelectorAll('[data-semua]').forEach(btn => {
      btn.disabled = false;
      const kartu = btn.dataset.semua === '1' ? 'Kartu 1' : 'Kartu 2';
      btn.textContent = `${kartu} · ${btn.dataset.mode === 'ringan' ? 'ringan' : '3D penuh'}`;
    });
    // Render satu kali saja. Kartu 2 memakai clone DOM yang sama dengan kelas visual
    // berbeda; geometri dan isi tetap identik tanpa membangun HTML kedua kalinya.
    const thumb1 = $('#kw-pilih-thumb-1');
    const thumb2 = $('#kw-pilih-thumb-2');
    const html = lembarKwitansi(K.kwitansi);
    thumb1.innerHTML = html;
    /* Modal harus TERBUKA dulu sebelum diukur: elemen di dalam modal tertutup
       tidak punya tinggi (clientHeight = 0), jadi ukuran terbilang tidak bisa
       dihitung. Urutannya: tampilkan → ukur → klon untuk Kartu 2. */
    modal.classList.add('terbuka');
    pasKanTerbilang(thumb1);
    const sheet2 = thumb1.firstElementChild ? thumb1.firstElementChild.cloneNode(true) : null;
    if (sheet2) {
      sheet2.classList.add('kartu-2');
      thumb2.replaceChildren(sheet2);
    } else {
      thumb2.replaceChildren();
    }
    // Tanda kunci dipasang setiap kali kartu dibuka: status PRO bisa berubah kapan
    // saja (kode aktivasi atau pembayaran), dan kartu ini tidak dibangun ulang.
    terapkanKunciPro();
  }

  function mulaiCetak(desain) {
    /* Penjaga kedua, bukan hanya tampilan: kalau tombolnya berhasil ditekan lewat
     * jalur lain (Enter pada tombol, sisa DOM lama), cetak tetap tidak jalan. */
    if (!proAktif()) { tutupPilihanCetak(); mintaPro(); return; }
    tutupPilihanCetak();
    const wadah = document.getElementById('bosp-kwitansi-cetak');
    if (!wadah) return;
    wadah.innerHTML = desain === 2 ? kartuKedua(K.kwitansi) : lembarKwitansi(K.kwitansi);
    /* Ukuran huruf terbilang dihitung dari tinggi kotak yang sebenarnya, bukan
       dari tebakan panjang teks — hasil cetak dan pratinjau jadi sama. */
    pasKanWadahCetak(wadah);
    document.body.classList.add('cetak-kwitansi');
    const bersih = () => document.body.classList.remove('cetak-kwitansi');
    window.addEventListener('afterprint', bersih, { once: true });
    setTimeout(() => {
      if (typeof window.bospCetak === 'function') window.bospCetak(bersih);
      else { window.print(); setTimeout(bersih, 2000); }
    }, 80);
  }

  async function cetakSemua(desain, ringan, tombol) {
    if (!proAktif()) { tutupPilihanCetak(); mintaPro(); return; }
    if (!K.records.length) { APP.toast('Belum ada data kwitansi untuk dicetak.', true); return; }
    if (tombol) { tombol.disabled = true; tombol.textContent = ringan ? 'Menyiapkan mode ringan...' : 'Menyiapkan 3D penuh...'; }
    try {
      // Satu request batch untuk seluruh record, bukan satu request per kwitansi.
      const items = K.records.map(rec => ({
        mode: 'rekening', baris: K.baris, pilih: rec.sourceIndexes,
        kodeRekening: rec.kodeRekening, manual: K.manual,
        identitas: K.identitas, nomor: String(rec.nomorBukti || ''), pilihan: {}
      }));
      const response = await api('/api/kwitansi/susun-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      const semua = [];
      for (const kw of (response.kwitansi || [])) {
        if (kw) semua.push(desain === 2 ? kartuKedua(kw) : lembarKwitansi(kw));
      }
      const wadah = document.getElementById('bosp-kwitansi-cetak');
      if (!wadah || !semua.length) throw new Error('Tidak ada kwitansi yang berhasil disusun.');
      tutupPilihanCetak();
      wadah.innerHTML = semua.join('');
      pasKanWadahCetak(wadah);
      document.body.classList.add('cetak-kwitansi', 'cetak-batch');
      if (ringan) document.body.classList.add('cetak-ringan');
      const bersih = () => document.body.classList.remove('cetak-kwitansi', 'cetak-batch', 'cetak-ringan');
      window.addEventListener('afterprint', bersih, { once: true });
      setTimeout(() => {
        if (typeof window.bospCetak === 'function') window.bospCetak(bersih);
        else { window.print(); setTimeout(bersih, 2000); }
      }, 80);
    } catch (e) {
      APP.toast('Cetak semua gagal: ' + pesanGalat(e), true);
      if (tombol) {
        tombol.disabled = false;
        tombol.textContent = `${desain === 1 ? 'Kartu 1' : 'Kartu 2'} · ${ringan ? 'ringan' : '3D penuh'}`;
      }
    }
  }

  function cetak() {
    if (!K.kwitansi || !angka(K.kwitansi.total)) {
      APP.toast('Belum ada nominal untuk dicetak.', true);
      return;
    }
    bukaPilihanCetak();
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

    const tombolAlamat = $('#kp-alamat-simpan');
    if (tombolAlamat) tombolAlamat.addEventListener('click', simpanAlamat);
    const pilihanTriwulan = $('#kp-triwulan');
    if (pilihanTriwulan) {
      pilihanTriwulan.value = String(K.triwulan);
      pilihanTriwulan.addEventListener('change', () => {
        K.triwulan = Number(pilihanTriwulan.value) || 1;
        K.recordIndex = 0;
        K.kwitansi = null;
        muatBaris();
        if (K.records.length) {
          K.mode = 'rekening';
          K.kodeRekening = K.records[0].kodeRekening;
          K.pilih = new Set(K.records[0].sourceIndexes);
          K.nomor = String(K.records[0].nomorBukti || '').trim();
        }
        renderGalat();
        renderRecordNav();
        hitung();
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

  /* Perbarui alamat saat profil disimpan; render ulang memakai alamat terbaru. */
  function perbaruiAlamatProfil(alamat) {
    const nilai = String(alamat == null ? '' : alamat).replace(/\s+/g, ' ').trim();
    K.alamat = nilai;
    if (!K.identitas) K.identitas = {};
    K.identitas.alamat = nilai;
    const input = $('#kp-alamat');
    if (input) input.value = nilai;
    if (K.kwitansi) {
      if (!K.kwitansi.sekolah) K.kwitansi.sekolah = {};
      K.kwitansi.sekolah.alamat = nilai;
    }
    renderPratinjau();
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
  /* Catatan: tidak ada lagi layar "Fitur PERSEDIAAN belum aktif" di sini.
   * Arahan pemilik 2026-12-03 — yang dikunci hanya cetak F4, bukan halamannya.
   * Penjaganya: mulaiCetak() dan cetakSemua() lewat proAktif(). */

  async function mulaiInternal() {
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

    /* Halaman kwitansi TIDAK lagi dikunci utuh untuk akun FREE (arahan pemilik
     * 2026-12-02: "gua cuma minta setelah klik cetak F4 yang dikunci untuk PRO").
     * Mengunci seluruh halaman membuat sekolah tidak bisa melihat data kwitansinya
     * sama sekali — yang terkunci hanya tindakan mencetak, dan itu dijaga di
     * mulaiCetak()/cetakSemua() lewat proAktif(). */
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

  let mulaiAktif = null;
  function mulai() {
    if (mulaiAktif) return mulaiAktif;
    mulaiAktif = mulaiInternal().finally(() => { mulaiAktif = null; });
    return mulaiAktif;
  }

  /* Saat script dimuat sebelum login, percobaan awal mendapat 401 dan berhenti.
     Login berikutnya memberi sinyal ini agar Persediaan langsung dipasang tanpa refresh. */
  window.addEventListener('bosp:login-ready', () => { mulai().catch(() => {}); });

  window.BospKwitansi = { tampilkan, mulai, pasangMenu, perbaruiAlamatProfil, __terpasang: true, keadaan: K };
  mulai();
})();
