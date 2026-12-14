/**
 * public/app.js — UI "KERTAS KERJA BOSP 2026"
 * Editor BKU/BHP, viewer sheet template (PAJAK..SPTJM), Pengaturan admin,
 * auto-fill no bukti (BBU) & kode saldo, unduh Excel/PDF/Template Lengkap.
 */
'use strict';

(function () {
  const $ = sel => document.querySelector(sel);

  /* ---------- Gaya tampilan yang TIDAK boleh lewat berkas zona beku ----------
   * Permintaan pemilik 2026-09-24:
   *   1. Logo & judul header sesi "Verifikasi Daftar Sekolah" diperbesar mengikuti
   *      skala sesi login supaya terlihat jelas.
   *   2. Susunan kartu "Profil Sekolah" dibuat seperti kartu sesi verifikasi:
   *      Identitas Sekolah selebar baris, lalu Kepala + Bendahara berdampingan.
   * public/style.css adalah berkas ZONA BEKU, jadi aturannya disuntik dari sini —
   * pola yang sama dengan kwitansi-ui.js dan installProPlansStyles().
   * Gaya yang dipakai sudah ADA di style.css (.verif-card, .verif-data-fields,
   * .verif-note-card, .icb-title, .btn-save-action) — di sini hanya ukuran header
   * dan susunan kolom panel profil yang ditambahkan.
   */
  function installTampilanVerifikasiStyles() {
    if (document.getElementById('bosp-verif-tampilan-style')) return;
    const style = document.createElement('style');
    style.id = 'bosp-verif-tampilan-style';
    style.textContent =
      /* --- 1. header sesi verifikasi, mengikuti skala sesi login --- */
      '.verif-brand-title{gap:18px}'
      + '.verif-header-logo{width:84px;height:84px;flex:0 0 84px}'
      + '.verif-title-block h1{font-size:40px;line-height:1.06;font-weight:900;letter-spacing:-.02em}'
      + '.verif-title-block p{font-size:16px;margin-top:9px;font-weight:600;line-height:1.5;max-width:560px}'
      + '@media (min-width:601px) and (max-width:1200px){'
      + '.verif-header-logo{width:58px;height:58px;flex:0 0 58px}'
      + '.verif-brand-title{gap:12px}'
      + '.verif-title-block h1{font-size:26px}'
      + '.verif-title-block p{font-size:13px;margin-top:6px}'
      + '}'
      + '@media (max-width:600px){'
      + '.verif-header-logo{width:52px;height:52px;flex:0 0 52px}'
      + '.verif-brand-title{gap:10px}'
      + '.verif-title-block h1{font-size:20px}'
      + '.verif-title-block p{font-size:11.5px;margin-top:4px}'
      + '}'
      /* --- 2. susunan panel Profil Sekolah (Kepala + Bendahara berdampingan) --- */
      + '#school-profile-modal .history-modal-card{width:min(680px,calc(100vw - 32px))}'
      + '.sp-stack{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}'
      + '.sp-stack > .sp-identity-card,.sp-stack > .verif-note-card{grid-column:1/-1}'
      + '@media (max-width:820px){.sp-stack{grid-template-columns:minmax(0,1fr)}}'
      /* --- 3. Gaya KOLOM ISIAN, disalin dari aturan ber-scope
       * `.verification-container input` di style.css (baris 1621-1631). Tanpa ini
       * isian panel profil jatuh ke gaya bawaan peramban: sudut 0px, tinggi 19px,
       * border "2px inset #767676", font 13,33px — terukur 2026-09-24. Nilainya
       * SENGAJA sama persis dengan sesi verifikasi. --- */
      + '#school-profile-body input{width:100%;padding:9px 11px;border:1px solid #e4e8ee;border-radius:6px;background:#f5f6f8;color:#273654;font-size:12px;font-weight:500;transition:all .2s;outline:none;box-sizing:border-box}'
      + '#school-profile-body input:focus{border-color:#4a8bea;background:#fff;box-shadow:0 0 0 3px rgba(59,130,246,.08)}'
      + '#school-profile-body input[readonly]{background:#f5f6f8;color:#64748b;cursor:default}'
      + '#school-profile-body .form-group{gap:6px;margin-bottom:14px}'
      + '#school-profile-body .form-group label{color:#17264b;font-size:11px;font-weight:700}'
      /* Isian identitas disusun 2 kolom supaya tidak melar dan menyisakan area kosong
       * (permintaan pemilik 2026-09-24: "gua paling benci ada area kosong"). */
      + '#school-profile-body .verif-data-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start}'
      + '#school-profile-body .sp-lebar{grid-column:1/-1}'
      + '@media (max-width:820px){#school-profile-body .verif-data-fields{grid-template-columns:minmax(0,1fr)}}'
      + '#school-profile-body .sp-identity-card{grid-column:1/-1}'
      + '#school-profile-body .account-password-wrap{position:relative;width:100%}'
      + '#school-profile-body .account-password-wrap input{padding-right:46px}'
      + '#school-profile-body .account-password-toggle{position:absolute;top:50%;right:8px;transform:translateY(-50%);width:30px;height:30px;display:grid;place-items:center;border:0;border-radius:7px;background:transparent;color:#526783;cursor:pointer}'
      + '#school-profile-body .account-password-toggle .settings-inline-icon{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8}'
      + '#school-profile-modal{align-items:center!important;justify-content:center!important;padding:16px!important}'
      + '#school-profile-modal .history-modal-card{width:min(680px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:hidden}'
      + '#school-profile-modal .history-modal-head{padding:12px 16px 8px}'
      + '#school-profile-body{padding:8px 12px!important}'
      + '#school-profile-body .sp-stack{gap:8px}'
      + '#school-profile-body .verif-card{padding:10px 12px 8px}'
      + '#school-profile-body .verif-card-heading{gap:8px}'
      + '#school-profile-body .verif-section-sub{margin-bottom:6px!important}'
      + '#school-profile-body .form-group{gap:5px!important;margin-bottom:6px!important}'
      + '#school-profile-body input{height:36px}'
      + '#school-profile-body .account-password-wrap input{height:36px;padding:9px 42px 9px 11px}'
      + '#school-profile-body .sp-identity-card{border-color:#62d8e6;background:linear-gradient(135deg,#edfcff 0%,#f7fdff 62%,#f1f1ff 100%);box-shadow:0 0 0 1px rgba(37,196,215,.14),0 12px 23px -14px rgba(20,106,153,.42),inset 0 2px 0 #fff}'
      + '#school-profile-body .sp-stack > .verif-card:nth-child(2){border-color:#ba9cf0;background:linear-gradient(135deg,#f5f0ff 0%,#fff 58%,#f5f8ff 100%);box-shadow:0 0 0 1px rgba(140,92,220,.13),0 12px 23px -14px rgba(88,55,154,.35),inset 0 2px 0 #fff}'
      + '#school-profile-body .sp-stack > .verif-card:nth-child(3){border-color:#f0c46d;background:linear-gradient(135deg,#fff8e8 0%,#fff 58%,#fff7f1 100%);box-shadow:0 0 0 1px rgba(229,164,46,.14),0 12px 23px -14px rgba(153,96,23,.34),inset 0 2px 0 #fff}'
      + '#school-profile-body .sp-stack > .verif-note-card{border-color:#70d7a7;background:linear-gradient(135deg,#edfff5,#f8fffb 65%,#effdff);box-shadow:0 0 0 1px rgba(44,193,123,.13),0 12px 23px -14px rgba(33,124,93,.32),inset 0 2px 0 #fff}'
      + '#school-profile-body .sp-identity-card .verif-card-icon{background:linear-gradient(145deg,#52deed,#118eb7 55%,#1556bc);box-shadow:0 6px 10px rgba(17,142,183,.3),inset 0 2px 2px rgba(255,255,255,.42),inset 0 -3px 0 rgba(9,65,126,.25)}'
      + '#school-profile-body .sp-stack > .verif-card:nth-child(2) .verif-card-icon{background:linear-gradient(145deg,#c09aff,#8952e5 55%,#5432ad);box-shadow:0 6px 10px rgba(91,54,167,.3),inset 0 2px 2px rgba(255,255,255,.42),inset 0 -3px 0 rgba(48,27,106,.25)}'
      + '#school-profile-body .sp-stack > .verif-card:nth-child(3) .verif-card-icon{background:linear-gradient(145deg,#ffd978,#ed9d28 55%,#af5917);box-shadow:0 6px 10px rgba(168,99,22,.3),inset 0 2px 2px rgba(255,255,255,.42),inset 0 -3px 0 rgba(103,52,10,.25)}'
      + '#school-profile-body .sp-profile-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap}'
      + '#school-profile-body #sp-save-status{max-width:100%}'
      + 'body[data-theme="dark"] #school-profile-body input,body[data-theme="dark"] #school-profile-body input[readonly]{background:rgba(12,29,63,.86)!important;border-color:#416aa4!important;color:#e5edf9!important;box-shadow:inset 0 2px 6px rgba(0,0,0,.30),0 0 0 1px rgba(111,169,255,.08)!important}'
      + 'body[data-theme="dark"] #school-profile-body input:focus{background:rgba(25,55,102,.92)!important;border-color:#6ea4ff!important;color:#f3f8ff!important;box-shadow:0 0 0 3px rgba(79,131,232,.20),inset 0 1px 0 rgba(210,232,255,.12)!important}'
      + 'body[data-theme="dark"] #school-profile-body .form-group label{color:#eef4ff!important}'
      /* --- 4. TEMA GELAP untuk permukaan kartu. Aturan gelap di style.css (baris
       * 3572-3606) dibatasi `.verification-container`, jadi panel profil masih
       * memakai kulit TERANG saat tema gelap: kartu nyaris putih, judul rgb(22,38,76)
       * nyaris tak terbaca. Nilai di bawah DISALIN apa adanya dari blok itu. --- */
      + 'body[data-theme="dark"] #school-profile-body .verif-card{'
      + 'background:linear-gradient(145deg,rgba(30,55,98,.70),rgba(8,23,52,.78))!important;'
      + 'border-color:rgba(111,169,255,.34)!important;'
      + 'color:#e5edf9!important;'
      + 'box-shadow:0 18px 42px rgba(0,0,0,.38),inset 0 1px 0 rgba(210,232,255,.14),inset 0 -2px 0 rgba(0,0,0,.22)!important;'
      + '-webkit-backdrop-filter:blur(18px) saturate(135%)!important;'
      + 'backdrop-filter:blur(18px) saturate(135%)!important}'
      + 'body[data-theme="dark"] #school-profile-body .verif-section-title,'
      + 'body[data-theme="dark"] #school-profile-body .verif-data-title{color:#eef4ff!important}'
      + 'body[data-theme="dark"] #school-profile-body .verif-section-sub,'
      + 'body[data-theme="dark"] #school-profile-body .verif-note-card p{color:#91a2bd!important}'
      + 'body[data-theme="dark"] #school-profile-body .verif-note-card{'
      + 'background:rgba(18,50,92,.68)!important;'
      + 'border-color:rgba(111,169,255,.30)!important;'
      + 'color:#cfe1fb!important}'
      + 'body[data-theme="dark"] #school-profile-body .sp-identity-card{border-color:rgba(52,210,226,.42)!important;background:linear-gradient(135deg,rgba(12,74,91,.58),rgba(13,38,67,.82) 65%,rgba(37,39,91,.55))!important}'
      + 'body[data-theme="dark"] #school-profile-body .sp-stack > .verif-card:nth-child(2){border-color:rgba(174,128,249,.4)!important;background:linear-gradient(135deg,rgba(66,44,107,.52),rgba(18,36,66,.84) 65%,rgba(27,40,76,.7))!important}'
      + 'body[data-theme="dark"] #school-profile-body .sp-stack > .verif-card:nth-child(3){border-color:rgba(239,187,87,.4)!important;background:linear-gradient(135deg,rgba(104,74,25,.48),rgba(20,38,64,.84) 65%,rgba(34,40,74,.7))!important}'
      + 'body[data-theme="dark"] #school-profile-body .sp-stack > .verif-note-card{border-color:rgba(75,215,154,.38)!important;background:linear-gradient(135deg,rgba(14,72,57,.48),rgba(14,39,65,.84) 65%,rgba(18,58,76,.64))!important}'
      + 'body[data-theme="dark"] #school-profile-body .icb-title{color:#cfe1fb!important}';
    (document.head || document.documentElement).appendChild(style);
  }
  installTampilanVerifikasiStyles();
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  const state = {
    meta: {},
    bku: [],
    bhp: [],
    'rincian-barang': [],
    rincianHierarchyCounts: [0, 0, 0],
    arkas: [],
    arkasMeta: {},
    arkasFile: null,
    derivedSnapshot: null,
    files: { bku: null, bhp: null, arkas: null },
    uploadStatus: { bku: 'idle', bhp: 'idle', arkas: 'idle' },
    current: 'bku',
    proStatus: null,
    pendingProModule: null,
    previousNonProModule: 'bku',
    settings: { saldoKode: '4.1.4.17.002', penerimaanKode: '4.2.01.01.04.001', kodeRekening: [] },
    krRows: [],       // data KODE REKENING (pengaturan)
    krOriginal: [],   // salinan asli untuk deteksi perubahan
    dsRows: [],       // data DAFTAR SEKOLAH
    dsOriginal: [],
    viewMax: 200,
    viewModule: null,
    viewEdits: {},
    documentEdits: {},
    regionalSchools: [],
    regionalSyncedSchools: [],
    regionalSelectedNpsn: null,
    regionalSchoolsLoaded: false,
    regionalSchoolsRequest: null,
    page: 1,
    googleConfigured: false,
    googleEmail: null,
    currentUser: null,
    emailResetMode: false,
     regionalStaged: [],
     adminPeriods: [],
     activeAdminPeriod: null,
    validationStatus: 'VERIFIED',
    historyGroupId: null,
    historyGroupPayload: null,
    selectedHistoryNpsn: null,
    selectedHistorySchoolName: null,
    notifications: [],
    pdfReviewUrl: null,
    pdfReviewFilename: null
  };

  /* ---------- Cache sesi viewer (kategori R1 — performa) ----------
   * Hasil request viewer disimpan per URL supaya perpindahan tab tidak selalu
   * menembak server. Supaya tidak pernah menyajikan data basi, setiap request
   * yang MENGUBAH data (selain GET/HEAD) otomatis membuang cache ini.
   * Pembungkus fetch dipasang sekali di sini agar SEMUA alur mutasi — upload,
   * simpan sel, atur periode, sinkron, hapus riwayat — ikut terpakai tanpa perlu
   * didaftarkan satu per satu di setiap pemanggil.
   */
  (function installViewCacheInvalidation() {
    if (typeof window === 'undefined' || typeof window.fetch !== 'function' || window.__bospViewCacheFetchWrapped) return;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (method !== 'GET' && method !== 'HEAD') state.viewCache = null;
      return nativeFetch(input, init);
    };
    window.__bospViewCacheFetchWrapped = true;
  })();

  const STORAGE_KEY = 'bosp-pdf-mapper-workbook-v1';
  const LAST_MODULE_KEY = 'bosp-last-module-v1';
  function lastModuleStorageKey(user) { return LAST_MODULE_KEY + ':' + storageKeyFor(user); }
  function readLastModule(user) {
    try {
      const saved = localStorage.getItem(lastModuleStorageKey(user));
      return saved && (MODULES[saved] || SHEET_MODULES[saved] || ['pengaturan', 'admin-account', 'unduh'].includes(saved)) ? saved : null;
    } catch (_) { return null; }
  }
  function saveLastModule(user, module) {
    try { if (module) localStorage.setItem(lastModuleStorageKey(user), module); } catch (_) { /* optional */ }
  }
  function installResponsiveRuntimeStyles() {
    if (document.getElementById('bosp-next-ui-responsive-runtime')) return;
    const style = document.createElement('style');
    style.id = 'bosp-next-ui-responsive-runtime';
    style.textContent = '@media (max-width: 900px) {'
      + '.nav-item{position:relative;overflow:visible}'
      + '.nav-item[data-tooltip]::after{content:attr(data-tooltip);position:absolute;left:calc(100% + 8px);top:50%;transform:translateY(-50%);display:none;z-index:120;white-space:nowrap;padding:6px 8px;border-radius:6px;background:#0f172a;color:#fff;font-size:11px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,.22)}'
      + '.nav-item[data-tooltip]:hover::after,.nav-item[data-tooltip]:focus-visible::after{display:block}'
      + '.sidebar-settings{min-width:0}.sidebar-settings .nav-item{overflow:visible;font-size:0;gap:0}'
      + '.content{min-width:0}.editor-head-row,.viewer-title-row{min-width:0;max-width:100%}'
      + '#editor-import-slot,#editor-regional-school-select,#view-search,#regional-school-select{max-width:100%;min-width:0;box-sizing:border-box}'
      + '.editor-title-row,.viewer-title-row{flex-wrap:wrap;align-items:flex-start}'
      + '.viewer-title-row .search-input{flex:1 1 180px;width:auto}'
      + '} @media (max-width: 600px) {'
      + '.sidebar-settings{overflow:visible}.sidebar-settings .nav-item{max-width:44px}'
      + '.editor-title-row,.viewer-title-row{width:100%;gap:8px}'
      + '#editor-import-slot,#editor-regional-school-select,#view-search,#regional-school-select{width:100%;flex-basis:100%}'
      + '}';
    document.head.appendChild(style);
  }
  function installAdminBootState() {
    if (!document.getElementById('bosp-admin-boot-state')) {
      const style = document.createElement('style');
      style.id = 'bosp-admin-boot-state';
      // Kartu identitas sekolah (`.school-info`) memang disembunyikan untuk peran admin
      // lewat `#panel-editor.regional-editor-compact .school-info`, TETAPI kelas itu baru
      // dipasang setelah peran selesai dibaca — jadi selama "Menyiapkan ruang admin..."
      // kartunya sempat terlihat (kedip). Dipadamkan di sini selagi boot berjalan;
      // begitu peran siap, aturan compact di public/style.css yang mengambil alih.
      style.textContent = '#bosp-admin-boot-state{display:flex;align-items:center;justify-content:center;min-height:180px;padding:24px;color:#64748b;font-size:13px;font-weight:700;text-align:center}'
        + '#panel-editor .school-info,#panel-editor .cards-row,#panel-editor .top-row{display:none!important}';
      document.head.appendChild(style);
    }
    const panel = $('#panel-editor');
    if (!panel || panel.dataset.adminBootReady === 'true') return;
    panel.dataset.adminBootReady = 'false';
    const body = $('#table-body');
    if (body) body.innerHTML = '<tr><td colspan="12" class="empty-note">Memuat data sekolah terpilih...</td></tr>';
    const view = $('#view-wrap');
    if (view) view.innerHTML = '<div id="bosp-admin-boot-state">Memuat data sekolah terpilih...</div>';
  }
  function releaseAdminBootState() {
    const panel = $('#panel-editor');
    if (panel) panel.dataset.adminBootReady = 'true';
  }
  function storageKeyFor(user) {
    if (!user) return STORAGE_KEY;
    const scope = user.role === 'ADMIN_KECAMATAN' ? `kecamatan:${user.kecamatanId || user.kecamatan || ''}`
      : user.role === 'ADMIN_KABUPATEN' ? `kabupaten:${user.kabupatenId || user.kabupaten || ''}`
        : user.role === 'SUPER_ADMIN' ? 'super-admin' : `school:${user.npsn || ''}`;
    return STORAGE_KEY + ':' + scope;
  }
  const THEME_KEY = 'bosp-theme';
  const NOTIFICATION_KEY = 'bosp-notifications-v1';
  let restoreNotice = false;
  let syncTimer = null;
  let themeMediaQuery = null;

  const periodCalendarModal = $('#period-calendar-modal');
  const periodCard = $('.period-calendar-card');
  const periodStartInput = $('#period-start-date');
  const periodEndInput = $('#period-end-date');
  const periodPreview = $('#period-calendar-preview');
  const periodGrid = $('#period-calendar-grid');
  const periodPickerToggle = $('#period-calendar-picker-toggle');
  const periodPickerMenu = $('#period-calendar-picker-menu');
  const periodPickerLabel = $('#period-calendar-picker-label');
  const periodPickerCurrentYear = $('#period-calendar-picker-current-year');
  const periodPickerMonths = $('#period-calendar-picker-months');
  const periodPickerYears = $('#period-calendar-picker-years');
  const periodPopover = $('#period-calendar-popover');
  const periodStartDisplay = $('#period-start-display');
  const periodEndDisplay = $('#period-end-display');
  const periodStartTrigger = $('#period-start-trigger');
  const periodEndTrigger = $('#period-end-trigger');
  let periodCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let periodCalendarTarget = 'start';
  function dateDisplay(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
  }
  function dateToIso(value) {
    const text = String(value || '').trim();
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
    if (!match) return '';
    const day = Number(match[1]); const month = Number(match[2]); const year = Number(match[3]);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  function setManualDate(input, iso) {
    if (input) input.value = iso ? dateDisplay(iso) : '';
  }
  function periodCalendarLabel(period) {
    return period && (period.nama_periode || (period.tahun_anggaran + ' Semester ' + period.semester)) || 'Periode';
  }
  function periodTypeLabel(startValue, endValue) {
    const start = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(startValue || ''));
    const end = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(endValue || ''));
    if (!start || !end || start[1] !== end[1]) return null;
    const year = Number(start[1]);
    const startMonth = Number(start[2]);
    const startDay = Number(start[3]);
    const endMonth = Number(end[2]);
    const endDay = Number(end[3]);
    const lastDay = new Date(year, endMonth, 0).getDate();
    if (startMonth === 1 && startDay === 1 && endMonth === 12 && endDay === 31) return 'Periode 1 Tahun';
    const semester = startMonth <= 6 ? 1 : 2;
    const semesterStart = semester === 1 ? [1, 1] : [7, 1];
    const semesterEnd = semester === 1 ? [6, 30] : [12, 31];
    if (startMonth === semesterStart[0] && startDay === semesterStart[1] && endMonth === semesterEnd[0] && endDay === semesterEnd[1]) return `Periode Semester ${semester === 1 ? 'I' : 'II'}`;
    const quarter = Math.floor((startMonth - 1) / 3) + 1;
    const quarterStartMonth = (quarter - 1) * 3 + 1;
    const quarterEndMonth = quarter * 3;
    if (startMonth === quarterStartMonth && startDay === 1 && endMonth === quarterEndMonth && endDay === new Date(year, quarterEndMonth, 0).getDate()) return `Periode Triwulan ${['I', 'II', 'III', 'IV'][quarter - 1]}`;
    return null;
  }
  function updatePeriodCalendarPreview() {
    if (!periodPreview) return;
    const start = periodStartInput?.value || '';
    const end = periodEndInput?.value || '';
    if (periodStartDisplay && document.activeElement !== periodStartDisplay) setManualDate(periodStartDisplay, start);
    if (periodEndDisplay && document.activeElement !== periodEndDisplay) setManualDate(periodEndDisplay, end);
    const typeLabel = periodTypeLabel(start, end);
    periodPreview.innerHTML = start && end
      ? `<span class="period-calendar-mark">▣</span> ${typeLabel || `Periode ${dateDisplay(start)} s/d ${dateDisplay(end)}`}`
      : '<span class="period-calendar-mark">▣</span> Pilih rentang tanggal.';
  }
  function renderPeriodCalendar() {
    if (!periodGrid) return;
    const y = periodCalendarMonth.getFullYear(); const m = periodCalendarMonth.getMonth();
    const monthNames = Array.from({ length: 12 }, (_, month) => new Date(2000, month, 1).toLocaleDateString('id-ID', { month: 'short' }));
    if (periodPickerLabel) periodPickerLabel.textContent = `${new Date(y, m, 1).toLocaleDateString('id-ID', { month: 'long' })} ${y}`;
    if (periodPickerCurrentYear) periodPickerCurrentYear.textContent = String(y);
    if (periodPickerMonths) {
      periodPickerMonths.innerHTML = monthNames.map((monthName, month) => `<button type="button" class="${month === m ? 'selected' : ''}" data-period-picker-month="${month}">${monthName}</button>`).join('');
    }
    if (periodPickerYears) {
      const minYear = Math.max(1900, y - 5); const maxYear = Math.min(2100, y + 5);
      periodPickerYears.innerHTML = Array.from({ length: maxYear - minYear + 1 }, (_, index) => { const year = minYear + index; return `<button type="button" class="${year === y ? 'selected' : ''}" data-period-picker-year="${year}">${year}</button>`; }).join('');
    }
    const firstDay = new Date(y, m, 1).getDay(); const days = new Date(y, m + 1, 0).getDate(); const prevDays = new Date(y, m, 0).getDate();
    const start = periodStartInput?.value || ''; const end = periodEndInput?.value || '';
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const dayOffset = i - firstDay + 1; const date = new Date(y, m, dayOffset); const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const muted = dayOffset < 1 || dayOffset > days; const inRange = start && end && iso >= start && iso <= end; const selected = iso === start || iso === end;
      cells.push(`<button type="button" class="${muted ? 'muted ' : ''}${inRange ? 'in-range ' : ''}${selected ? 'selected' : ''}" data-period-date="${iso}">${date.getDate()}</button>`);
    }
    periodGrid.innerHTML = cells.join('');
  }
  function showPeriodForm() {
    periodPopover?.classList.add('hidden');
    periodCard?.classList.remove('period-card-hidden');
    periodStartTrigger?.classList.remove('active');
    periodEndTrigger?.classList.remove('active');
    updatePeriodCalendarPreview();
  }
  function showPeriodCalendar(target) {
    periodCalendarTarget = target;
    periodStartTrigger?.classList.toggle('active', target === 'start');
    periodEndTrigger?.classList.toggle('active', target === 'end');
    periodCard?.classList.add('period-card-hidden');
    periodPopover?.classList.remove('hidden');
    const value = target === 'start' ? periodStartInput?.value : periodEndInput?.value;
    if (value) {
      const match = /^(\d{4})-(\d{2})-/.exec(value);
      if (match) periodCalendarMonth = new Date(Number(match[1]), Number(value.slice(5, 7)) - 1, 1);
    }
    renderPeriodCalendar();
  }
  periodGrid?.addEventListener('click', e => {
    const button = e.target.closest('[data-period-date]');
    if (!button) return;
    const value = button.dataset.periodDate;
    if (periodCalendarTarget === 'start') {
      periodStartInput.value = value;
      if (periodEndInput.value && periodEndInput.value < value) periodEndInput.value = value;
    } else {
      periodEndInput.value = value;
      if (periodStartInput.value && periodStartInput.value > value) periodStartInput.value = value;
    }
    showPeriodForm();
  });
  $('#period-calendar-prev')?.addEventListener('click', () => { periodCalendarMonth = new Date(periodCalendarMonth.getFullYear(), periodCalendarMonth.getMonth() - 1, 1); renderPeriodCalendar(); });
  $('#period-calendar-next')?.addEventListener('click', () => { periodCalendarMonth = new Date(periodCalendarMonth.getFullYear(), periodCalendarMonth.getMonth() + 1, 1); renderPeriodCalendar(); });
  periodPickerToggle?.addEventListener('click', () => {
    const open = periodPickerMenu?.classList.toggle('hidden') === false;
    periodPickerToggle.setAttribute('aria-expanded', String(open));
    renderPeriodCalendar();
  });
  periodPickerMenu?.addEventListener('click', e => {
    const monthButton = e.target.closest('[data-period-picker-month]');
    const yearButton = e.target.closest('[data-period-picker-year]');
    if (monthButton) periodCalendarMonth = new Date(periodCalendarMonth.getFullYear(), Number(monthButton.dataset.periodPickerMonth), 1);
    if (yearButton) periodCalendarMonth = new Date(Number(yearButton.dataset.periodPickerYear), periodCalendarMonth.getMonth(), 1);
    if (monthButton || yearButton) { periodPickerMenu.classList.add('hidden'); periodPickerToggle?.setAttribute('aria-expanded', 'false'); renderPeriodCalendar(); }
  });
  periodStartTrigger?.addEventListener('click', () => showPeriodCalendar('start'));
  periodEndTrigger?.addEventListener('click', () => showPeriodCalendar('end'));
  $('#admin-period-control')?.addEventListener('click', () => {
    const active = state.activeAdminPeriod || {};
    periodStartInput.value = active.tanggal_mulai || '';
    periodEndInput.value = active.tanggal_akhir || '';
    showPeriodForm();
    periodCalendarModal?.classList.remove('hidden');
  });
  $('#period-calendar-close')?.addEventListener('click', () => {
    periodPopover?.classList.add('hidden');
    periodCard?.classList.remove('period-card-hidden');
    periodStartTrigger?.classList.remove('active');
    periodEndTrigger?.classList.remove('active');
    periodCalendarModal?.classList.add('hidden');
  });
  periodCalendarModal?.addEventListener('click', e => {
    if (e.target === periodCalendarModal) {
      periodPopover?.classList.add('hidden');
      periodCard?.classList.remove('period-card-hidden');
      periodStartTrigger?.classList.remove('active');
      periodEndTrigger?.classList.remove('active');
      periodCalendarModal.classList.add('hidden');
    }
  });
  function commitManualDate(input, hidden) {
    if (!input || !hidden) return true;
    const raw = input.value.trim();
    if (!raw) { hidden.value = ''; input.classList.remove('invalid'); updatePeriodCalendarPreview(); return true; }
    const iso = dateToIso(raw);
    if (!iso) { input.classList.add('invalid'); return false; }
    input.classList.remove('invalid'); hidden.value = iso; setManualDate(input, iso); updatePeriodCalendarPreview(); return true;
  }
  periodStartDisplay?.addEventListener('change', () => commitManualDate(periodStartDisplay, periodStartInput));
  periodEndDisplay?.addEventListener('change', () => commitManualDate(periodEndDisplay, periodEndInput));
  periodStartDisplay?.addEventListener('blur', () => commitManualDate(periodStartDisplay, periodStartInput));
  periodEndDisplay?.addEventListener('blur', () => commitManualDate(periodEndDisplay, periodEndInput));
  periodStartInput?.addEventListener('change', updatePeriodCalendarPreview);
  periodEndInput?.addEventListener('change', updatePeriodCalendarPreview);
  $('#period-calendar-save')?.addEventListener('click', async () => {
    const startValid = commitManualDate(periodStartDisplay, periodStartInput);
    const endValid = commitManualDate(periodEndDisplay, periodEndInput);
    if (!startValid || !endValid) return toast('Gunakan format tanggal dd/mm/tttt yang valid.', true);
    const start = periodStartInput?.value || '';
    const end = periodEndInput?.value || '';
    if (!start || !end || start > end) return toast('Tanggal mulai dan akhir periode harus valid.', true);
    try {
      const res = await fetch('/api/admin/active-period', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tanggalMulai: start, tanggalAkhir: end }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Periode aktif gagal disimpan');
      state.activeAdminPeriod = data.active || null;
      $('#admin-period-label').textContent = periodCalendarLabel(state.activeAdminPeriod);
      periodPopover?.classList.add('hidden');
      periodCard?.classList.remove('period-card-hidden');
      periodCalendarModal?.classList.add('hidden');
      toast('Periode aktif admin disimpan');
      if (DOC_SHEETS.has(SHEET_MODULES[state.viewModule]?.sheet)) loadSheetView();
    } catch (e) { toast(e.message, true); }
  });
  const validationToggle = $('#btn-validation');
  const validationMenu = $('#admin-validation-menu');
  validationToggle?.addEventListener('click', event => {
    if (!state.currentUser || state.currentUser.role !== 'ADMIN_KABUPATEN') return;
    event.stopPropagation();
    const open = validationMenu?.classList.toggle('hidden') === false;
    validationToggle.setAttribute('aria-expanded', String(open));
  });
  validationMenu?.addEventListener('click', event => {
    const option = event.target.closest('[data-validation-status]');
    if (!option) return;
    const status = option.dataset.validationStatus;
    state.validationStatus = status;
    validationMenu.classList.add('hidden');
    validationToggle?.setAttribute('aria-expanded', 'false');
    syncPayload().catch(() => {});
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#admin-validation-control')) {
      validationMenu?.classList.add('hidden');
      validationToggle?.setAttribute('aria-expanded', 'false');
    }
  });
  // Tombol Simpan (dulu bernama Sinkron) tetap dipakai akun sekolah dan Admin Kecamatan.
  $('#btn-sync')?.addEventListener('click', () => {
    if (state.currentUser?.role === 'ADMIN_KABUPATEN') return;
    syncPayload().catch(() => {});
  });

  const historyModal = $('#history-modal');
  const historyBody = $('#history-modal-body');
  function historyStatusClass(status) { return String(status || '').toLowerCase().replace(/[^a-z]+/g, '-'); }
  function historyLabel(item) { return item.label || 'Riwayat data'; }
  async function loadDatasetHistory() {
    if (!historyBody) return;
    historyBody.innerHTML = '<div class="history-empty">Memuat riwayat...</div>';
    try {
      const res = await fetch('/api/dataset-history');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Riwayat gagal dimuat');
      const items = Array.isArray(data.items) ? data.items : [];
      if (!items.length) { historyBody.innerHTML = '<div class="history-empty">Belum ada periode tersimpan dalam folder.</div>'; return; }
      /* Kunci periode hanya boleh dibuka pihak yang menguncinya (Admin Kabupaten / Super Admin).
       * Tanpa tombol ini sekolah buntu: setiap Sinkron ditolak DATASET_IMMUTABLE. */
      const canUnlock = ['SUPER_ADMIN', 'ADMIN_KABUPATEN'].includes(String(state.currentUser && state.currentUser.role || '').toUpperCase());
      historyBody.innerHTML = items.map(item => {
        const status = String(item.status || '').toUpperCase();
        const tabs = Array.isArray(item.datasetTypes) ? item.datasetTypes.join(' + ') : '';
        const when = item.syncedAt || item.uploadedAt;
        const deleteButton = item.canDelete ? `<button class="history-delete" type="button" data-history-delete="${escAttr(item.groupId)}">Hapus</button>` : '';
        const unlockButton = canUnlock && status === 'LOCKED' && item.datasetType !== 'ARKAS' ? `<button class="history-unlock" type="button" data-history-unlock="${escAttr(item.groupId)}">Buka kunci</button>` : '';
        const actions = unlockButton || deleteButton ? `<div class="history-actions">${unlockButton}${deleteButton}</div>` : '';
        return `<div class="history-item"><div class="history-item-main" data-history-select="${escAttr(item.groupId)}"><div class="history-item-title">${esc(item.primaryLabel || historyLabel(item))}</div>${item.secondaryLabel ? `<div class="history-item-subtitle">${esc(item.secondaryLabel)}</div>` : ''}<div class="history-item-meta"><span>${esc(tabs)}</span><span class="history-status ${historyStatusClass(status)}">${esc(status)}</span><span>${when ? 'Update: ' + esc(new Date(when).toLocaleString('id-ID')) : 'Update belum tersedia'}</span><span>${item.canDelete ? 'Dapat dihapus' : 'Terkunci'}</span></div></div>${actions}</div>`;
      }).join('');
    } catch (error) { historyBody.innerHTML = `<div class="history-empty">${esc(error.message)}</div>`; }
  }
  /* Memasang satu payload ke state + engine. Dipakai DUA jalur: riwayat yang sudah
   * tersinkron (selectHistoryGroup) dan kartu DRAFT di Folder Riwayat Data
   * (bukaDrafArkas). Isinya sengaja tidak diubah supaya keduanya berperilaku sama. */
   async function terapkanPayloadRiwayat(data, groupId, pesanToast, opsi) {
      if (Array.isArray(data.bku)) { state.bku = data.bku.map((row, index) => ({ npsn: row.npsn || row.NPSN || state.meta.npsn, tanggal: row.tanggal, kodeKegiatan: row.kode_kegiatan ?? row.kodeKegiatan ?? '', kodeRekening: row.kode_rekening ?? row.kodeRekening ?? '', nomorBukti: row.nomor_bukti ?? row.nomorBukti ?? '', uraian: row.uraian, penerimaan: row.penerimaan, pengeluaran: row.pengeluaran, saldo: row.saldo, sourceRow: Number(row.source_row ?? row.sourceRow) || index + 1 })); state.uploadStatus.bku = state.bku.length ? 'success' : 'idle'; }
      if (Array.isArray(data.bhp)) { state.bhp = data.bhp.map((row, index) => ({ npsn: row.npsn || row.NPSN || state.meta.npsn, tanggal: row.tanggal, kdjns: row.kdjns ?? row.KDJNS ?? '', kodeKegiatan: row.kode_kegiatan ?? row.kodeKegiatan ?? '', kodeRekening: row.kode_rekening ?? row.kodeRekening ?? '', nomorBukti: row.nomor_bukti ?? row.nomorBukti ?? '', idBarang: row.id_barang ?? row.idBarang ?? '', uraian: row.uraian, jumlah: row.jumlah, hargaSatuan: row.harga_satuan ?? row.hargaSatuan, realisasi: row.realisasi, sourceRow: Number(row.source_row ?? row.sourceRow) || index + 1 })); state.uploadStatus.bhp = state.bhp.length ? 'success' : 'idle'; }
       /* Arahan pemilik 2026-12-04: hasil "Ambil dari ARKAS" harus SAMA dengan
        * tombol Upload PDF. Jalur unggah menjalankan autoFillBKU() sebelum baris
        * dipasang ke engine; itulah yang mengisi KODE REKENING saldo/penerimaan
        * dan NOMOR BUKTI (BBU/BNU). Komentar di jalur unggah bahkan menyebut nomor
        * bukti harus ikut masuk staging "agar engine PAJAK membacanya". Jalur draf
        * tidak pernah menjalankannya, sehingga kolom KODE REKENING dan NOMOR BUKTI
        * kosong dan nominal PAJAK terbaca 0. Sekarang draf memakai auto-fill yang
        * sama supaya hasil keduanya identik. */
       if (opsi && opsi.autoFillBku) { autoFillBKU(state.bku); state.viewEdits.PAJAK = {}; }
       if (Array.isArray(data.arkas) && data.arkas.length) { state.arkas = normalizeArkasRows(data.arkas); state.uploadStatus.arkas = 'success'; }
      if (data.datasets?.find(item => item.datasetType === 'ARKAS')?.sourceFilename) state.arkasFile = data.datasets.find(item => item.datasetType === 'ARKAS').sourceFilename;
      state.historyGroupId = groupId;
      state.historyGroupPayload = data;
      if (Array.isArray(data.regionalSyncedSchools) && data.regionalSyncedSchools.length) {
        state.regionalSyncedSchools = data.regionalSyncedSchools;
      } else if (Array.isArray(data.regionalSchools) && data.regionalSchools.length) {
        state.regionalSyncedSchools = data.regionalSchools;
      }
      state.selectedHistoryNpsn = data.schoolNpsn || data.npsn || data.school?.npsn || null;
      state.selectedHistorySchoolName = data.schoolName || data.school?.nama || null;
      if (isRegionalEditorUser() && state.selectedHistoryNpsn) state.regionalSelectedNpsn = state.selectedHistoryNpsn;
      if (isRegionalEditorUser() && state.regionalSyncedSchools.length) {
        const selectedExists = state.regionalSyncedSchools.some(s => String(s.npsn) === String(state.regionalSelectedNpsn || ''));
        if (!selectedExists) {
          state.regionalSelectedNpsn = String(state.regionalSyncedSchools[0].npsn);
          state.selectedHistoryNpsn = state.regionalSelectedNpsn;
          state.selectedHistorySchoolName = state.regionalSyncedSchools[0].nama || state.regionalSelectedNpsn;
        }
      }
      const persistedSourceFund = data.meta?.sumberDana || data.metadata?.sumber_dana || data.metadata?.sumberDana || null;
      state.meta = { ...(state.meta || {}), ...(data.meta || {}), npsn: data.npsn || data.schoolNpsn || state.meta.npsn, namaSekolah: data.schoolName || state.meta.namaSekolah, kecamatan: data.kecamatanName || state.meta.kecamatan, periode: data.periodId || data.period?.id || state.meta.periode, sumberDana: persistedSourceFund || state.meta.sumberDana || null };
      if (data.metadata && data.metadata.document_edits && typeof data.metadata.document_edits === 'object') state.documentEdits = { ...data.metadata.document_edits, ...state.documentEdits };
      state.viewEdits['Rekap_Semester I'] = { ...((data.metadata && data.metadata.rekap_edits) || {}), ...(state.viewEdits['Rekap_Semester I'] || {}) };
      const schoolViewer = Boolean(state.currentUser && ['USER', 'SEKOLAH'].includes(state.currentUser.role));
      if (schoolViewer) {
        const stageRes = await fetch('/api/stage-payload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ npsn: state.meta.npsn, meta: state.meta, periode: data.periodId || data.period?.id || data.period?.nama_periode, bku: state.bku, bhp: state.bhp,         metadata: { rekap_edits: state.viewEdits['Rekap_Semester I'], document_edits: state.documentEdits } }) });
        const stageData = await stageRes.json().catch(() => ({}));
        if (!stageRes.ok) throw new Error(stageData.error || 'Payload periode gagal dipasang ke engine');
      }
      // Dataset riwayat menggantikan hasil viewer/editor sebelumnya. Hapus cache
      // sheet agar PAJAK/RO tidak menampilkan snapshot kosong sebelum refresh.
      state.viewCache = null;
      sheetRequestSerial++;
      const editorWrap = document.querySelector('#panel-editor .table-wrap');
      if (editorWrap) { editorWrap.scrollTop = 0; editorWrap.scrollLeft = 0; }
      const viewerWrap = document.querySelector('#view-wrap');
      if (viewerWrap) { viewerWrap.scrollTop = 0; viewerWrap.scrollLeft = 0; }
      persistWorkbook();
      historyModal?.classList.add('hidden');
      switchModule(data.bhp?.length ? 'bhp' : data.bku?.length ? 'bku' : data.arkas?.length ? 'arkas' : state.currentModule);
      toast(pesanToast || 'Semua data pada riwayat berhasil ditampilkan');
  }

  async function selectHistoryGroup(groupId) {
    try {
      const res = await fetch('/api/dataset-history/group/' + encodeURIComponent(groupId));
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Riwayat gagal dimuat');
      await terapkanPayloadRiwayat(data, groupId);
    } catch (error) { toast(error.message, true); }
  }

  /* Kartu DRAFT di Folder Riwayat Data bisa diklik (laporan pemilik 2026-12-03).
   * Barisnya dibaca dari draf lokal lalu dipasang lewat jalur yang sama dengan
   * riwayat tersinkron, sehingga BKU, BHP, PAJAK, REKAP, dan tab lain ikut terisi.
   * RKAS sengaja tidak dipakai: draf hanya berisi baris BKU/BHP. */
  async function bukaDrafArkas(periode) {
    try {
      const res = await fetch('/api/arkas/draf/' + encodeURIComponent(periode));
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Draf gagal dibuka');
      const draf = data.draf || {};
      await terapkanPayloadRiwayat({
        bku: Array.isArray(draf.bku) ? draf.bku : [],
        bhp: Array.isArray(draf.bhp) ? draf.bhp : [],
        npsn: draf.npsn,
        schoolNpsn: draf.npsn,
        /* periodId WAJIB ikut: terapkanPayloadRiwayat menentukan state.meta.periode dari
         * data.periodId || data.period.id || state.meta.periode — dan nilai terakhir itu
         * dibaca SEBELUM objek meta yang baru dipasang. Tanpa periodId, draf akan tampil
         * dengan nama periode lama yang sedang terbuka. */
        periodId: draf.periode,
        period: { id: draf.periode, nama_periode: draf.periode },
        meta: { periode: draf.periode, npsn: draf.npsn }
      }, 'draf:' + periode, 'Draf ' + periode + ' ditampilkan', { autoFillBku: true });
    } catch (error) { toast(error.message, true); }
  }

  /* arkas-folder.js tidak bisa menyentuh state aplikasi, jadi ia mengirim event ini
   * saat kartu DRAFT diklik. */
  document.addEventListener('bosp:buka-draf', event => {
    const periode = event && event.detail && event.detail.periode;
    if (periode) bukaDrafArkas(periode);
  });
  $('#btn-history-folder')?.addEventListener('click', async () => { historyModal?.classList.remove('hidden'); await loadDatasetHistory(); });
  $('#history-modal-close')?.addEventListener('click', () => historyModal?.classList.add('hidden'));
  historyModal?.addEventListener('click', event => { if (event.target === historyModal) historyModal.classList.add('hidden'); });
  historyBody?.addEventListener('click', async event => {
    const select = event.target.closest('[data-history-select]');
    if (select) { await selectHistoryGroup(select.dataset.historySelect); return; }
    const unlock = event.target.closest('[data-history-unlock]');
    if (unlock) {
      if (!window.confirm('Buka kunci periode ini? Data LOCKED pada kelompok ini kembali ke status VERIFIED dan bisa ditimpa saat sekolah menekan Sinkron.')) return;
      try {
        const res = await fetch('/api/dataset-history/group/' + encodeURIComponent(unlock.dataset.historyUnlock) + '/unlock', { method: 'POST' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) toast(data.error || 'Kunci tidak dapat dibuka', true);
        else { toast('Kunci dibuka: ' + Number(data.datasets || 0) + ' dataset · ' + Number(data.schools || 0) + ' sekolah'); await loadDatasetHistory(); }
      } catch (_) { toast('Koneksi terputus. Kunci belum dibuka; periksa lalu coba lagi.', true); }
      return;
    }
    const del = event.target.closest('[data-history-delete]');
    if (!del) return;
    if (!window.confirm('Hapus seluruh riwayat periode ini? Dataset yang sudah LOCKED tidak dapat dihapus.')) return;
    try {
      const res = await fetch('/api/dataset-history/group/' + encodeURIComponent(del.dataset.historyDelete), { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) toast(data.error || 'Riwayat tidak dapat dihapus', true); else { toast('Riwayat periode dihapus'); await loadDatasetHistory(); }
    } catch (_) { toast('Jaringan terputus. Riwayat belum dihapus; periksa koneksi lalu coba lagi.', true); }
  });

  async function loadAdminPeriods() {
    if (!isAdminUser(state.currentUser) || state.currentUser.role === 'SUPER_ADMIN') return;
    try {
      const res = await fetch('/api/admin/periods');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Periode admin gagal dimuat');
      state.adminPeriods = Array.isArray(data.periods) ? data.periods : [];
      state.activeAdminPeriod = data.active || null;
      const periodLabel = $('#admin-period-label');
      if (periodLabel) periodLabel.textContent = periodCalendarLabel(state.activeAdminPeriod);
    } catch (e) { toast('Periode admin gagal dimuat: ' + e.message, true); }
  }

  async function syncPayload() {
    const button = state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN' ? $('#btn-validation') : $('#btn-sync');
    if (state.current === 'arkas' && state.arkas.length) {
      toast('Data RKAS sudah tersimpan. Sinkron RKAS menggunakan validasi tahun, bukan periode semester.');
      return { ok: true, skipped: true, reason: 'ARKAS_YEAR_SCOPED' };
    }
    if (button) button.disabled = true;
    try {
      let url = '/api/sync-payload';
      let body;
      if (state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN') {
        url = '/api/admin/region/validate';
        body = { status: state.validationStatus || 'VERIFIED' };
      } else if (isRegionalUploadUser() && state.regionalStaged.length) {
        url = '/api/admin/region/sync-multi';
        body = { groups: state.regionalStaged };
      } else if (isRegionalUploadUser()) {
        url = '/api/admin/region/forward';
        body = {};
      } else {
        // Nama berkas PDF yang sedang dipakai IKUT dikirim, supaya server menyimpan
        // source_filename (server.js:2507 -> 260/266). Sebelumnya isi kiriman ini
        // tidak memuat nama berkas sama sekali, sehingga yang tersimpan selalu teks
        // kosong: tab editor lalu berbunyi "Belum ada file PDF" padahal tabelnya
        // berisi ratusan baris, dan asal-usul data tidak bisa ditelusuri lagi.
        //
        // Cakupan role: HANYA akun sekolah sendiri (USER / SEKOLAH). Cabang admin
        // (ADMIN_KECAMATAN, ADMIN_KABUPATEN, SUPER_ADMIN) tidak perlu ini, karena
        // namanya sudah disimpan server saat berkas diunggah
        // (server.js:2054 dan 2074 memakai req.file.originalname). Hanya data
        // keterangan yang ditambah; baris, perhitungan, dan hasil unduhan tidak
        // berubah sama sekali.
        const sourceFiles = Array.from(new Set([
          state.files && state.files.bku,
          state.files && state.files.bhp,
          state.arkasFile
        ].map(nama => String(nama || '').trim()).filter(Boolean)));
        body = { npsn: state.meta.npsn, meta: state.meta, periode: computePeriode(state.bku), adminPeriod: state.activeAdminPeriod || null, bku: state.bku, bhp: state.bhp, derivedSnapshot: state.derivedSnapshot, rekapEdits: state.viewEdits['Rekap_Semester I'] || {}, documentEdits: state.documentEdits || {}, sourceFiles };
      }
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) { const error = new Error(data.error || 'Sinkronisasi gagal'); error.code = data.code; throw error; }
      if (data.derived && data.derived.computed) state.derivedSnapshot = data.derived;
      else if (data.persistence && data.persistence.derivedSnapshot) state.derivedSnapshot = data.persistence.derivedSnapshot;
      state.regionalStaged = [];
      persistWorkbook();
      // Desktop menyimpan ke basis data lokal, bukan "server". Nama periode ikut
      // ditampilkan supaya jelas data masuk ke periode yang mana.
      const namaPeriode = data && data.period && data.period.nama ? ' periode ' + data.period.nama : '';
      addNotification(state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN' ? 'Data berhasil divalidasi' : 'Data berhasil disimpan', state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN' ? 'Dataset regional sudah berstatus tervalidasi.' : 'Data terbaru sudah tersimpan di komputer ini' + namaPeriode + '.', 'success');
      toast(state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN' ? 'Data berhasil divalidasi' : 'Data tersimpan' + namaPeriode);
      return data;
    } catch (e) {
      // Pesan DATASET_IMMUTABLE sudah berupa kalimat lengkap dari server (sebut jenis
      // data + periode + cara membuka kunci). Jangan diberi awalan "Sinkronisasi gagal:"
      // lagi supaya tidak terbaca seperti galat teknis.
      toast(e.code === 'DATASET_IMMUTABLE' ? e.message : 'Sinkronisasi gagal: ' + e.message, true);
      throw e;
    } finally {
      if (button) button.disabled = false;
    }
  }

  function persistWorkbook() {
    try {
      localStorage.setItem(storageKeyFor(state.currentUser), JSON.stringify({
        meta: state.meta,
        bku: state.bku,
        bhp: state.bhp,
        'rincian-barang': state['rincian-barang'],
        rincianHierarchyCounts: state.rincianHierarchyCounts,
        files: state.files,

         uploadStatus: state.uploadStatus,
         arkas: state.arkas,
        arkasMeta: state.arkasMeta,
        arkasFile: state.arkasFile,
        derivedSnapshot: state.derivedSnapshot,
        current: state.current,
         viewEdits: state.viewEdits,
         documentEdits: state.documentEdits,
         regionalStaged: state.regionalStaged
      }));
    } catch (e) {
      // Penyimpanan lokal hanyalah fallback kenyamanan; jangan mengganggu alur utama.
      console.warn('Workbook lokal tidak dapat disimpan:', e);
    }
  }

  function restoreWorkbook() {
    try {
      const raw = localStorage.getItem(storageKeyFor(state.currentUser));
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || (!Array.isArray(saved.bku) && !Array.isArray(saved.bhp) && !Array.isArray(saved.arkas))) return false;
      state.meta = saved.meta && typeof saved.meta === 'object' ? saved.meta : {};
      state.bku = Array.isArray(saved.bku) ? saved.bku : [];
      state.bhp = Array.isArray(saved.bhp) ? saved.bhp : [];
      state['rincian-barang'] = Array.isArray(saved['rincian-barang']) ? saved['rincian-barang'] : [];
      state.rincianHierarchyCounts = Array.isArray(saved.rincianHierarchyCounts) ? saved.rincianHierarchyCounts : [0, 0, 0];
      state.files = saved.files && typeof saved.files === 'object' ? saved.files : { bku: null, bhp: null, arkas: null };
      state.uploadStatus = saved.uploadStatus && typeof saved.uploadStatus === 'object' ? saved.uploadStatus : { bku: 'idle', bhp: 'idle', arkas: 'idle' };
      state.arkas = normalizeArkasRows(saved.arkas);
      state.arkasMeta = saved.arkasMeta && typeof saved.arkasMeta === 'object' ? saved.arkasMeta : {};
      state.arkasFile = saved.arkasFile || null;
      state.derivedSnapshot = saved.derivedSnapshot && typeof saved.derivedSnapshot === 'object' ? saved.derivedSnapshot : null;
      state.viewEdits = saved.viewEdits && typeof saved.viewEdits === 'object' ? saved.viewEdits : {};
      state.documentEdits = saved.documentEdits && typeof saved.documentEdits === 'object' ? saved.documentEdits : {};
      state.regionalStaged = Array.isArray(saved.regionalStaged) ? saved.regionalStaged : [];
      state.current = ['bku', 'bhp', 'arkas'].includes(saved.current) ? saved.current : 'bku';
      restoreNotice = state.bku.length > 0 || state.bhp.length > 0 || state.arkas.length > 0;
      return restoreNotice;
    } catch (e) {
      console.warn('Workbook lokal tidak dapat dipulihkan:', e);
      return false;
    }
  }

  function restoreSchoolArkasOnly() {
    try {
      const raw = localStorage.getItem(storageKeyFor(state.currentUser));
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.arkas) || !saved.arkas.length) return false;
      state.arkas = normalizeArkasRows(saved.arkas);
      state.arkasMeta = saved.arkasMeta && typeof saved.arkasMeta === 'object' ? saved.arkasMeta : {};
      state.arkasFile = saved.arkasFile || null;
      state.files = saved.files && typeof saved.files === 'object'
        ? { bku: saved.files.bku || null, bhp: saved.files.bhp || null, arkas: saved.files.arkas || state.arkasFile }
        : { bku: null, bhp: null, arkas: state.arkasFile };
      state.uploadStatus.bku = state.files.bku ? 'success' : 'idle';
      state.uploadStatus.bhp = state.files.bhp ? 'success' : 'idle';
      state.files.arkas = state.arkasFile;
      state.uploadStatus.arkas = 'success';
      return state.arkas.length > 0;
    } catch (e) {
      console.warn('ARKAS lokal tidak dapat dipulihkan:', e);
      return false;
    }
  }

  async function hydrateSchoolEditorFromDb() {
    if (!state.currentUser || isAdminUser(state.currentUser)) return false;
    try {
      const res = await fetch('/api/school/editor-dataset');
      const data = await res.json();
      if (!res.ok) return false;
      // DB menjadi sumber pemulihan setelah restart. Draft lokal yang masih berisi
      // data tidak ditimpa; hanya slot kosong yang dihydrate dari dataset tersinkron.
      const dbBku = Array.isArray(data.bku) ? data.bku : [];
      const dbBhp = Array.isArray(data.bhp) ? data.bhp : [];
      if (!state.derivedSnapshot && data.derivedSnapshot && typeof data.derivedSnapshot === 'object') state.derivedSnapshot = data.derivedSnapshot;
      const dbArkas = Array.isArray(data.arkas) ? data.arkas : [];
      const hadEmptyState = state.bku.length === 0 && state.bhp.length === 0 && state.arkas.length === 0;
      if (!state.bku.length && dbBku.length) state.bku = dbBku;
      if (!state.bhp.length && dbBhp.length) state.bhp = dbBhp;
      if (!state.arkas.length && dbArkas.length) {
        state.arkas = normalizeArkasRows(dbArkas);
        state.arkasMeta = data.arkasMeta || {};
        state.arkasFile = data.arkasFile || null;
        state.files.arkas = state.arkasFile;
        state.uploadStatus.arkas = 'success';
      }
      state.meta = { ...(data.meta || {}), ...(state.meta || {}), npsn: data.npsn || state.meta.npsn, sumberDana: data.meta?.sumberDana || data.metadata?.sumber_dana || data.metadata?.sumberDana || state.meta.sumberDana || null };
      const datasetMetadata = data.datasets && data.datasets.find(d => d.metadata && d.metadata.document_edits)?.metadata;
      if (datasetMetadata && datasetMetadata.document_edits && typeof datasetMetadata.document_edits === 'object') state.documentEdits = { ...datasetMetadata.document_edits, ...state.documentEdits };
      const datasets = Array.isArray(data.datasets) ? data.datasets : [];
      const sourceByType = type => {
        const item = datasets.find(d => String(d.datasetType || d.dataset_type || '').toUpperCase() === type && (d.source_filename || d.sourceFilename));
        return item ? (item.source_filename || item.sourceFilename) : null;
      };
      const bkuSource = sourceByType('BKU');
      const bhpSource = sourceByType('BHP');
      const arkasSource = sourceByType('ARKAS') || data.arkasFile || null;
      // Sumber PDF harus tetap terisolasi per tab. Jangan memakai source
      // BKU sebagai fallback BHP (atau sebaliknya), karena itu membuat tombol
      // Review PDF membuka file dari tab lain.
      if (!state.files.bku) state.files.bku = bkuSource || null;
      if (!state.files.bhp) state.files.bhp = bhpSource || null;
      if (!state.files.arkas && arkasSource) state.files.arkas = arkasSource;
      if (!state.arkasFile && arkasSource) state.arkasFile = arkasSource;
      if (state.bku.length) state.uploadStatus.bku = 'success';
      if (state.bhp.length) state.uploadStatus.bhp = 'success';
      if (hadEmptyState && (dbBku.length || dbBhp.length || dbArkas.length)) {
        persistWorkbook();
        restoreNotice = true;
        addNotification('Data tersinkron dipulihkan', 'Dataset tersimpan berhasil dimuat kembali dari server.', 'success');
      }
      return dbBku.length > 0 || dbBhp.length > 0 || dbArkas.length > 0;
    } catch (_) {
      // Offline/local-only mode tetap dapat memakai localStorage.
      return false;
    }
  }

  const NOWRAP_FIELDS = new Set(['tanggal', 'kodeKegiatan', 'kodeRekening', 'nomorBukti', 'idBarang', 'kdjns', 'jumlah', 'npsn']);

  const MODULES = {
    bku: {
      title: 'BUKU KAS UMUM (BKU)', period: 'Periode Januari s/d Juni 2026', tableTitle: 'Data BKU',
      fields: [
        ['npsn', 'NPSN', false], ['tanggal', 'TANGGAL', false], ['kodeKegiatan', 'KODE KEGIATAN', false],
        ['kodeRekening', 'KODE REKENING', false], ['nomorBukti', 'NOMOR BUKTI', false], ['uraian', 'URAIAN', false],
        ['penerimaan', 'PENERIMAAN', true], ['pengeluaran', 'PENGELUARAN', true], ['saldo', 'SALDO', true]
      ],
      sum1: { label: 'SALDO', calc: rows => rows.length ? fmtNum(parseMoney(rows[rows.length - 1].saldo)) : '0' },
      // Card PENERIMAAN hanya menjumlahkan baris yang benar-benar
      // memiliki nomor bukti BBU. BNU, Setor, dan baris tanpa bukti tidak ikut.
      sum2: { label: 'PENERIMAAN', calc: rows => fmtNum(sum(rows.filter(r => /^BBU\s*\d+/i.test(String(r.nomorBukti || '').trim())), 'penerimaan')) }
    },
    bhp: {
      title: 'BARANG HABIS PAKAI (BHP)', period: 'Kertas Kerja 2026 Semester I', tableTitle: 'Data BHP',
      fields: [
        ['npsn', 'NPSN', false], ['kdjns', 'KdJns', false], ['tanggal', 'Tanggal', false],
        ['kodeKegiatan', 'Kode Kegiatan', false], ['kodeRekening', 'Kode Rekening', false],
        ['nomorBukti', 'Nomor Bukti', false], ['idBarang', 'ID Barang', false], ['uraian', 'Uraian', false],
        ['jumlah', 'Jumlah Barang', false], ['hargaSatuan', 'Harga Satuan', true], ['realisasi', 'Realisasi', true]
      ],
      sum1: { label: 'JUMLAH PDF', calc: rows => String(rows.length) },
      sum2: { label: 'REALISASI TOTAL', calc: rows => fmtNum(sum(rows, 'realisasi')) }
    },
    'rincian-barang': {
      title: 'RINCIAN BARANG PERSEDIAAN', period: 'Pemetaan dari data BHP', tableTitle: 'Rincian Barang Persediaan',
      fields: [
        ['kodePersediaan', 'KODE REKENING', false], ['uraian', 'URAIAN', false],
        ['jumlahBeli', 'JUMLAH', true], ['satuanBeli', 'SATUAN', false], ['hargaBeli', 'HARGA', true], ['pembelian', 'TOTAL', true],
        ['jumlahSaldoAkhir', 'JUMLAH', true], ['satuanSaldoAkhir', 'SATUAN', false], ['hargaSaldoAkhir', 'HARGA', true], ['totalSaldoAkhir', 'TOTAL', true],
        ['jumlahBeban', 'JUMLAH', true], ['satuanBeban', 'SATUAN', false], ['hargaBeban', 'HARGA', true], ['beban', 'TOTAL', true]
      ],
      sum1: { label: 'JUMLAH BARANG', calc: rows => String(rows.filter(r => r.rowType === 'item').length) },
      sum2: { label: 'TOTAL PEMBELIAN', calc: rows => fmtNum(sum(rows.filter(r => r.rowType === 'item'), 'pembelian')) }
    },
    'rincian-barang': {
      title: 'RINCIAN BARANG PERSEDIAAN', period: 'Pemetaan dari data BHP', tableTitle: 'Rincian Barang Persediaan',
      fields: [
        ['kodePersediaan', 'KODE REKENING', false], ['uraian', 'URAIAN', false],
        ['jumlahBeli', 'JUMLAH', true], ['satuanBeli', 'SATUAN', false], ['hargaBeli', 'HARGA', true], ['pembelian', 'TOTAL', true],
        ['jumlahSaldoAkhir', 'JUMLAH', true], ['satuanSaldoAkhir', 'SATUAN', false], ['hargaSaldoAkhir', 'HARGA', true], ['totalSaldoAkhir', 'TOTAL', true],
        ['jumlahBeban', 'JUMLAH', true], ['satuanBeban', 'SATUAN', false], ['hargaBeban', 'HARGA', true], ['beban', 'TOTAL', true]
      ],
      sum1: { label: 'JUMLAH BARANG', calc: rows => String(rows.filter(row => row.rowType === 'item').length) },
      sum2: { label: 'TOTAL PEMBELIAN', calc: rows => fmtNum(sum(rows.filter(row => row.rowType === 'item'), 'pembelian')) }
    },
    arkas: {
      title: 'RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (ARKAS)', period: 'Periode Januari s/d Desember 2026', tableTitle: 'Data ARKAS',
      fields: [
        ['noUrut', 'NO URUT', false], ['kodeRekening', 'KODE REKENING', false], ['kodeProgram', 'KODE PROGRAM', false],
        ['uraian', 'URAIAN', false], ['volume', 'VOLUME', false], ['satuan', 'SATUAN', false],
        ['tarifHarga', 'TARIF HARGA', true], ['jumlah', 'JUMLAH', true], ['triwulan1', 'TRIWULAN 1', true],
        ['triwulan2', 'TRIWULAN 2', true], ['triwulan3', 'TRIWULAN 3', true], ['triwulan4', 'TRIWULAN 4', true]
      ],
      sum1: { label: 'JUMLAH DATA', calc: rows => String(rows.length) },
      sum2: { label: 'TOTAL RINCIAN', calc: rows => fmtNum(sum(rows.filter(r => r.volume || r.satuan), 'jumlah')) }
    }
  };

    const SHEET_MODULES = {
    bku: { sheet: 'BKU', title: 'BUKU KAS UMUM (BKU)' },
    bhp: { sheet: 'BHP', title: 'BARANG HABIS PAKAI (BHP)' },
    pajak: { sheet: 'PAJAK', title: 'PAJAK' },
    rekap: { sheet: 'Rekap_Semester I', title: 'REKAP SEMESTER' },
    ro: { sheet: 'RO', title: 'RO' },
    belanja: { sheet: 'REKAP BELANJA', title: 'REKAP BELANJA' },
    barekon: { sheet: 'BA REKON', title: 'BA REKON' },
    lam: { sheet: 'LAM BA REKON', title: 'LAM BA REKON' },
    sptjm: { sheet: 'SPTJM', title: 'SPTJM' }
  };

  // Sheet yang dirender sebagai dokumen (bukan grid Excel), mengikuti layout PDF acuan
  const DOC_SHEETS = new Set(['BA REKON', 'LAM BA REKON', 'SPTJM']);

  /* ---------- util ---------- */
  function parseMoney(v) {
    if (v === undefined || v === null) return 0;
    const raw = String(v).trim();
    const m = raw.match(/[-\d.,]+/);
    if (!m) return 0;
    const token = m[0];
    // PDF/Excel payload dapat memakai titik atau koma sebagai pemisah ribuan.
    // Jika ada lebih dari satu separator, anggap semuanya pemisah ribuan.
    // Satu separator diikuti tepat tiga digit juga diperlakukan sebagai ribuan.
    const separators = (token.match(/[.,]/g) || []).length;
    let normalized = token;
    if (separators > 1 || /[.,]\d{3}$/.test(token)) {
      normalized = token.replace(/[.,]/g, '');
    } else {
      normalized = token.replace(',', '.');
    }
    return parseFloat(normalized) || 0;
  }
  function sum(rows, field) { return rows.reduce((a, r) => a + parseMoney(r[field]), 0); }
  function fmtNum(n) { return n.toLocaleString('id-ID'); }
  function normalizeArkasRows(input) {
    const source = Array.isArray(input) ? input : [];
    const dataRows = source.filter(r => r && r.rowType !== 'total').map(r => ({ ...r }));
    const existingTotal = source.find(r => r && r.rowType === 'total');
    for (const row of dataRows) {
      if (typeof row.uraian === 'string') {
        row.uraian = row.uraian.replace(/\s+Jumlah\s+Kepala\s+Sekolah[\s\S]*$/i, '').trim();
      }
    }
    const total = existingTotal ? { ...existingTotal, uraian: 'Jumlah', rowType: 'total' } : {
      noUrut: '', kodeRekening: '', kodeProgram: '', rowType: 'total', uraian: 'Jumlah',
      volume: '', satuan: '', tarifHarga: '',
      jumlah: fmtNum(sum(dataRows, 'jumlah')),
      triwulan1: fmtNum(sum(dataRows, 'triwulan1')),
      triwulan2: fmtNum(sum(dataRows, 'triwulan2')),
      triwulan3: fmtNum(sum(dataRows, 'triwulan3')),
      triwulan4: fmtNum(sum(dataRows, 'triwulan4'))
    };
    return dataRows.concat(total);
  }
  function esc(s) { return String(s).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[c])); }
  function escAttr(s) { return esc(s); }
  function todayDDMMYYYY() {
    const d = new Date();
    return String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear();
  }
  function resolvePeriode(rows) {
    return window.BospPeriodeResolver.resolve({ bku: rows || [], bhp: state.bhp || [] });
  }
  function computePeriode(rows) {
    const info = resolvePeriode(rows);
    return info.valid ? info.rangeLabel : null;
  }
  /* Periode yang DITAMPILKAN di header editor. Sumbernya sama dengan yang dipakai
   * mesin ekspor (lib/engine.js, periodeInfo): tanggal data BKU/BHP lebih dulu, lalu
   * periode aktif admin sebagai cadangan. Konstanta MODULES.*.period hanya dipakai
   * sebagai cadangan terakhir supaya subjudul tidak pernah kosong saat belum ada data.
   *
   * Kenapa perlu: header dulu menulis konstanta itu apa adanya, sehingga data Juli–
   * Desember 2026 tetap terbaca "Periode Januari s/d Juni 2026" padahal berkas ekspor
   * (PDF/Excel) sudah memakai periode yang benar. */
  function infoPeriodeTampilan() {
    const resolver = window.BospPeriodeResolver;
    if (!resolver) return null;
    const dariData = resolver.resolve({ bku: state.bku || [], bhp: state.bhp || [] });
    if (dariData && dariData.valid) return dariData;
    /* Cadangan: tanggal periode aktif admin (YYYY-MM-DD) dipakai seperti periodeInfo()
     * di server, jadi layar dan dokumen memakai sumber yang sama. */
    const aktif = state.activeAdminPeriod;
    if (aktif && aktif.tanggal_mulai && aktif.tanggal_akhir) {
      const keTanggal = nilai => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(nilai || '').trim());
        return m ? m[3] + '-' + m[2] + '-' + m[1] : String(nilai || '').trim();
      };
      const dariAdmin = resolver.resolve({
        bku: [{ tanggal: keTanggal(aktif.tanggal_mulai) }, { tanggal: keTanggal(aktif.tanggal_akhir) }],
        bhp: []
      });
      if (dariAdmin && dariAdmin.valid) return dariAdmin;
    }
    return null;
  }
  /* "Kertas Kerja <tahun> Semester II" / "... Triwulan II" / "... <tahun>" saja.
   * Dihitung dari periode yang sama dengan subjudul, bukan dari konstanta. */
  function judulKertasKerja(info) {
    const tahun = info && info.tahun ? info.tahun : new Date().getFullYear();
    if (info && info.periodKind === 'TRIWULAN' && info.triwulan && info.triwulan[0]) return 'Kertas Kerja ' + tahun + ' Triwulan ' + info.triwulan[0];
    if (info && info.periodKind === 'SEMESTER' && info.semester && info.semester[0]) return 'Kertas Kerja ' + tahun + ' Semester ' + info.semester[0];
    if (info && info.periodKind === 'TAHUN') return 'Kertas Kerja ' + tahun;
    return 'Kertas Kerja ' + tahun + ' Semester I';
  }
  let toastTimer = null;
  let pdfObjectUrl = null;
  function notificationScopeKey() { return storageKeyFor(state.currentUser || null) + ':' + NOTIFICATION_KEY; }
  function loadNotifications() {
    try { const saved = JSON.parse(localStorage.getItem(notificationScopeKey()) || '[]'); state.notifications = Array.isArray(saved) ? saved.slice(0, 30) : []; } catch (_) { state.notifications = []; }
    renderNotifications();
  }
  function addNotification(title, detail, type = 'info') {
    const item = { id: Date.now() + '-' + Math.random().toString(36).slice(2), title, detail, type, at: new Date().toISOString(), read: false };
    state.notifications = [item, ...(state.notifications || [])].slice(0, 30);
    try { localStorage.setItem(notificationScopeKey(), JSON.stringify(state.notifications)); } catch (_) { /* storage optional */ }
    renderNotifications();
  }
  function renderNotifications() {
    const list = $('#notification-list'); const badge = $('#notification-badge');
    if (!list) return;
    const items = Array.isArray(state.notifications) ? state.notifications : [];
    const unread = items.filter(item => !item.read).length;
    if (badge) { badge.textContent = String(unread); badge.classList.toggle('hidden', unread === 0); }
    list.innerHTML = items.length ? items.map(item => `<div class="notification-item ${item.read ? 'read' : ''}"><span class="notification-dot ${item.type}"></span><div><b>${esc(item.title)}</b><p>${esc(item.detail)}</p><small>${esc(new Date(item.at).toLocaleString('id-ID'))}</small></div></div>`).join('') : '<div class="notification-empty">Belum ada notifikasi.</div>';
  }
  function markNotificationsRead() {
    (state.notifications || []).forEach(item => { item.read = true; });
    try { localStorage.setItem(notificationScopeKey(), JSON.stringify(state.notifications || [])); } catch (_) { /* storage optional */ }
    renderNotifications();
  }
  function openPdfReview() {
    // Review hanya boleh memakai PDF milik tab yang sedang aktif.
    const filename = state.current === 'arkas' ? state.arkasFile : state.files[state.current];
    if (!filename) return toast('Belum ada PDF pada tab ' + state.current.toUpperCase() + '.', true);
    const cleanFilename = String(filename).split(',')[0].trim();
    const url = '/api/review-pdf?' + new URLSearchParams({ filename: cleanFilename }).toString();
    tampilkanPratinjauPdf(url, cleanFilename);
  }

  /* Pratinjau PDF DI DALAM aplikasi, dirender sendiri dengan pdf.js.
     Alasan: (1) tab baru selalu diblokir browser maupun Electron, (2) penampil PDF
     bawaan Chromium tidak tersedia di jendela Electron — iframe hanya kosong.
     pdf.js hanya butuh <canvas>, jadi hasilnya sama di browser dan desktop,
     dan tetap tanpa internet. */
  let pemuatPdfJs = null;
  function muatPdfJs() {
    if (!pemuatPdfJs) {
      pemuatPdfJs = import('/vendor/pdfjs/pdf.min.mjs').then(mod => {
        mod.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
        return mod;
      }).catch(error => {
        pemuatPdfJs = null;
        throw error;
      });
    }
    return pemuatPdfJs;
  }

  async function tampilkanPratinjauPdf(url, nama) {
    tutupPratinjauPdf();
    const lapisan = document.createElement('div');
    lapisan.id = 'pdf-preview';
    lapisan.className = 'pdf-preview';
    lapisan.innerHTML =
      '<div class="pdf-preview-panel" role="dialog" aria-modal="true" aria-label="Review PDF">' +
        '<div class="pdf-preview-head">' +
          '<b>' + esc(nama) + '</b>' +
          '<div class="pdf-preview-actions">' +
            '<span class="pdf-preview-pageinfo" data-pageinfo>—</span>' +
            '<button type="button" class="btn" data-zoom="-1" title="Perkecil">−</button>' +
            '<button type="button" class="btn" data-zoom="1" title="Perbesar">+</button>' +
            '<a class="btn" href="' + url + '" download="' + esc(nama) + '">Unduh</a>' +
            '<button type="button" class="btn" data-close>Tutup</button>' +
          '</div>' +
        '</div>' +
        '<div class="pdf-preview-body" data-body></div>' +
        '<p class="pdf-preview-status" data-status>Memuat PDF…</p>' +
      '</div>';
    document.body.appendChild(lapisan);
    // Satu frame: pastikan panel sudah punya lebar final sebelum menghitung skala.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const badan = lapisan.querySelector('[data-body]');
    const info = lapisan.querySelector('[data-pageinfo]');
    const status = lapisan.querySelector('[data-status]');
    const halaman = new Map();
    const ukuranDasar = new Map();
    let dokumen = null;
    let zoom = 1;

    const lebarAcuan = () => Math.max(320, badan.clientWidth - 40);

    const aturUkuranWadah = nomor => {
      const wadah = halaman.get(nomor);
      const dasar = ukuranDasar.get(nomor);
      if (!wadah || !dasar) return;
      const skala = (lebarAcuan() / dasar.width) * zoom;
      wadah.style.width = Math.round(dasar.width * skala) + 'px';
      wadah.style.height = Math.round(dasar.height * skala) + 'px';
    };

    const gambarHalaman = async nomor => {
      const wadah = halaman.get(nomor);
      const dasar = ukuranDasar.get(nomor);
      if (!wadah || !dasar || wadah.dataset.selesai === '1') return;
      try {
        const page = await dokumen.getPage(nomor);
        const skala = (lebarAcuan() / dasar.width) * zoom;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const vp = page.getViewport({ scale: skala * dpr });
        const kanvas = document.createElement('canvas');
        kanvas.width = Math.max(1, Math.floor(vp.width));
        kanvas.height = Math.max(1, Math.floor(vp.height));
        kanvas.style.width = Math.round(dasar.width * skala) + 'px';
        kanvas.style.height = Math.round(dasar.height * skala) + 'px';
        wadah.replaceChildren(kanvas);
        wadah.dataset.selesai = '1';
        await page.render({ canvasContext: kanvas.getContext('2d'), viewport: vp }).promise;
      } catch (error) {
        wadah.dataset.selesai = '1';
        wadah.textContent = 'Halaman ' + nomor + ' gagal digambar.';
      }
    };

    /* Halaman aktif = halaman yang menutupi 30% atas area pandang.
       Dulu memakai "entri IntersectionObserver terakhir", hasilnya melompat. */
    const perbaruiInfo = () => {
      if (!dokumen) return;
      const acuan = badan.scrollTop + badan.clientHeight * 0.3;
      let aktif = 1;
      for (const [nomor, wadah] of halaman) {
        if (wadah.offsetTop <= acuan) aktif = nomor;
      }
      info.textContent = 'hal ' + aktif + ' / ' + dokumen.numPages;
    };

    const segarkan = async () => {
      if (!dokumen) return;
      for (const nomor of halaman.keys()) aturUkuranWadah(nomor);
      for (const [nomor, wadah] of halaman) {
        wadah.dataset.selesai = '0';
        wadah.replaceChildren();
        if (wadah.getBoundingClientRect().top < window.innerHeight * 1.5) await gambarHalaman(nomor);
      }
      perbaruiInfo();
    };

    const pengamat = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const nomor = Number(entry.target.dataset.page || 0);
        if (nomor) gambarHalaman(nomor);
      }
    }, { root: badan, rootMargin: '300px 0px' });

    const pengendali = new AbortController();
    let menunggu = false;
    badan.addEventListener('scroll', () => {
      if (menunggu) return;
      menunggu = true;
      requestAnimationFrame(() => { menunggu = false; perbaruiInfo(); });
    }, { signal: pengendali.signal });

    let jedaUbah = null;
    window.addEventListener('resize', () => {
      clearTimeout(jedaUbah);
      jedaUbah = setTimeout(() => { if (dokumen) segarkan(); }, 250);
    }, { signal: pengendali.signal });
    lapisan.__batalkan = () => pengendali.abort();

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('PDF tidak bisa dibuka (HTTP ' + res.status + ').');
      const bytes = new Uint8Array(await res.arrayBuffer());
      const pdfjs = await muatPdfJs();
      dokumen = await pdfjs.getDocument({
        data: bytes,
        standardFontDataUrl: '/vendor/pdfjs/standard_fonts/',
        cMapUrl: '/vendor/pdfjs/cmaps/',
        cMapPacked: true
      }).promise;

      /* Ukuran tiap halaman dihitung lebih dulu (tanpa menggambar), supaya tinggi
         dokumen sudah final sejak awal — tidak ada lompatan tata letak saat menggulir. */
      for (let nomor = 1; nomor <= dokumen.numPages; nomor += 1) {
        const page = await dokumen.getPage(nomor);
        ukuranDasar.set(nomor, page.getViewport({ scale: 1 }));
        const wadah = document.createElement('div');
        wadah.className = 'pdf-preview-page';
        wadah.dataset.page = String(nomor);
        wadah.dataset.selesai = '0';
        wadah.textContent = 'Halaman ' + nomor;
        badan.appendChild(wadah);
        halaman.set(nomor, wadah);
        aturUkuranWadah(nomor);
        pengamat.observe(wadah);
      }

      info.textContent = 'hal 1 / ' + dokumen.numPages;
      status.textContent = dokumen.numPages + ' halaman · gulir untuk melihat semuanya';
      await gambarHalaman(1);
      perbaruiInfo();
    } catch (error) {
      status.textContent = 'Pratinjau gagal: ' + error.message + ' — pakai tombol Unduh untuk membuka berkasnya.';
      status.classList.add('pdf-preview-status-error');
    }

    const ubahZoom = async arah => {
      zoom = Math.min(2.5, Math.max(0.6, Math.round((zoom + arah * 0.2) * 10) / 10));
      await segarkan();
    };

    lapisan.addEventListener('click', event => {
      if (event.target === lapisan || (event.target.closest && event.target.closest('[data-close]'))) return tutupPratinjauPdf();
      const tombol = event.target.closest && event.target.closest('[data-zoom]');
      if (tombol) ubahZoom(Number(tombol.dataset.zoom));
    });
    document.addEventListener('keydown', tombolPratinjau);
  }

  function tombolPratinjau(e) { if (e.key === 'Escape') tutupPratinjauPdf(); }
  // Hook diagnostik: dipakai uji UI untuk membuka pratinjau tanpa login/unggah.
  window.__bospPreviewPdf = tampilkanPratinjauPdf;

  function tutupPratinjauPdf() {
    const lama = document.getElementById('pdf-preview');
    if (lama) {
      if (typeof lama.__batalkan === 'function') lama.__batalkan();
      lama.remove();
    }
    document.removeEventListener('keydown', tombolPratinjau);
  }

  /* ---------- Review Data (khusus Super Admin & Admin Kabupaten) ----------
   * Menggantikan Review PDF untuk kedua peran itu. Alasannya: berkas PDF hanya tersedia
   * di sesi pengunggahnya, sedangkan admin tidak mengunggah berkas sekolah — jadi Review
   * PDF selalu berujung "berkas belum tersedia". Yang ditampilkan di sini adalah ANGKA
   * hasil mapping, yang memang tersimpan di basis data dan selalu ada.
   * Isinya: identitas, ringkasan angka, berkas sumber, dan kelengkapan tiap kolom.
   */
  /* Tombol "Tampilan Cetak" + openDocumentPrintTab() DIHAPUS 2026-09-18
     (keputusan 65 + 66). Mencetak dokumen sekarang lewat Ctrl+P pada halamannya
     sendiri: aturan @media print di public/style.css sudah menyiapkan BA REKON
     dan SPTJM (judul panel tidak ikut tercetak, .doc-sheet lebar penuh).
     LAM BA REKON sengaja dikecualikan — pencetakannya hanya 1 halaman
     (sebabnya belum diketahui, keputusan 66). */  const notificationToggle = $('#notification-toggle');
  const notificationPanel = $('#notification-panel');
  notificationToggle?.addEventListener('click', event => { event.stopPropagation(); const open = notificationPanel?.classList.toggle('hidden') === false; notificationToggle.setAttribute('aria-expanded', String(open)); if (open) markNotificationsRead(); });
  $('#notification-close')?.addEventListener('click', () => { notificationPanel?.classList.add('hidden'); notificationToggle?.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('click', event => { if (!event.target.closest('#notification-panel') && !event.target.closest('#notification-toggle')) { notificationPanel?.classList.add('hidden'); notificationToggle?.setAttribute('aria-expanded', 'false'); } });
  function toast(msg, isErr) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (isErr) el.style.background = '#b91c1c';
    else el.style.background = '#0f172a';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  /* ---------- autentikasi ---------- */
  // Favicon mengikuti tema browser/OS, bukan tema aplikasi (bosp-theme).
  function updateThemeIcons(resolved) {
    const icon = $('#theme-toggle-icon');
    const toggle = $('#theme-toggle');
    if (!icon || !toggle) return;
    const temaAktif = resolved === 'dark' ? 'gelap' : 'terang';
    const temaBerikutnya = resolved === 'dark' ? 'terang' : 'gelap';
    icon.src = '/ref-assets/Icon%20Mode%20User/' + (resolved === 'dark' ? 'Gelap.png' : 'Terang.png');
    icon.alt = 'Tema ' + temaAktif;
    toggle.title = 'Tema ' + temaAktif + ' aktif; klik untuk beralih ke ' + temaBerikutnya;
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-pressed', String(resolved === 'dark'));
  }
  function applyTheme(theme, persist = true) {
    const selected = ['light', 'dark', 'system'].includes(theme) ? theme : 'system';
    const resolved = selected === 'system'
      ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : selected;
    document.body.dataset.theme = resolved;
    document.documentElement.dataset.themeChoice = selected;
    updateThemeIcons(resolved);
    $$('.theme-menu-item').forEach(btn => btn.classList.toggle('active', btn.dataset.themeChoice === selected));
    if (persist) localStorage.setItem(THEME_KEY, selected);
    if (themeMediaQuery && themeMediaQuery.removeEventListener) themeMediaQuery.removeEventListener('change', onSystemThemeChange);
    if (window.matchMedia) {
      themeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      if (themeMediaQuery.addEventListener) themeMediaQuery.addEventListener('change', onSystemThemeChange);
    }
  }
  function onSystemThemeChange() {
    if ((localStorage.getItem(THEME_KEY) || 'system') === 'system') applyTheme('system');
  }
  function isAdminUser(user) {
    return Boolean(user && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(user.role));
  }
  function isSchoolRole(user) {
    return Boolean(user && ['USER', 'SEKOLAH'].includes(user.role));
  }
  function adminDisplayName(user) {
    if (user.role === 'SUPER_ADMIN') return 'SUPER ADMIN';
    if (user.role === 'ADMIN_KABUPATEN') return 'ADMIN KABUPATEN';
    return 'ADMIN KECAMATAN';
  }
  function adminDisplayScope(user) {
    if (user.role === 'ADMIN_KABUPATEN') return 'Kabupaten Subang';
    return user.kecamatan || 'Wilayah kecamatan';
  }
  function applySchoolBrandIcon(user) {
    if (!user) return;
    const docIcon = document.querySelector('.doc-ico-img');
    if (!docIcon) return;
    if (isAdminUser(user)) {
      docIcon.src = '/ref-assets/Penggantian%20Icon/1%20ADMIN.png';
      return;
    }
    if (!['USER', 'SEKOLAH'].includes(user.role)) return;
    const schoolName = String(user.namaSekolah || user.name || state.meta.namaSekolah || '').trim();
    const isSmp = /^(SMP|MTS)\b/i.test(schoolName);
    docIcon.src = isSmp
      ? '/ref-assets/Penggantian%20Icon/1%20SMPN.png'
      : '/ref-assets/Penggantian%20Icon/1%20SDN.png';
  }
  /* ---------- Cangkang desktop (Electron) ----------
     Jendela dibuat tanpa bingkai. Area topbar tetap bisa dipakai untuk menggeser
     jendela, tetapi tidak menambahkan ikon kontrol jendela di samping ikon aplikasi. */
  function pasangCangkangDesktop() {
    if (!window.bospDesktop) return;
    pastikanGayaCetak();
    document.body.classList.add('desktop-shell');

    const topbar = document.querySelector('.topbar');
    document.getElementById('shell-window-controls')?.remove();

    // 3. Area geser jendela: pita tipis di atas supaya jendela bisa dipindah.
    if (!document.getElementById('shell-drag-strip')) { const strip = document.createElement('div'); strip.id = 'shell-drag-strip'; strip.className = 'shell-drag-strip shell-no-drag'; document.body.appendChild(strip); }
    const bilah = topbar;
    if (bilah) {
      bilah.classList.add('shell-drag');
      bilah.querySelectorAll('button, input, a, select, .account-menu').forEach(el => el.classList.add('shell-no-drag'));
    }

    /* Ctrl+P / menu "Pratinjau Cetak…" meminta halaman menjalankan jalur cetak normal.
     * Permintaan pemilik 2026-12-02: pada akun FREE pintasan ini dimatikan selama tab
     * KWITANSI yang aktif — cetak kwitansi (Kartu 1, Kartu 2, 3D, ringan) khusus PRO.
     * Cetak SPPD tidak ikut dikunci, jadi pintasannya hanya ditahan kalau memang
     * kwitansi yang sedang dibuka. */
    if (window.bospDesktop.onMintaPratinjau) {
      window.bospDesktop.onMintaPratinjau(() => {
        if (cetakKwitansiTerkunci()) {
          const pesan = (window.bospPro && typeof window.bospPro.pesan === 'function')
            ? window.bospPro.pesan() : 'Cetak kwitansi khusus paket PRO.';
          toast(pesan, true);
          try { if (window.bospPro) window.bospPro.minta(); } catch (_) { /* abaikan */ }
          return;
        }
        window.bospCetak();
      });
    }
  }

  /**
   * Apakah pintasan cetak sedang menunjuk ke KWITANSI pada akun yang belum PRO.
   * Hanya tab KWITANSI di dalam modul PERSEDIAAN yang dikunci; SPPD tetap boleh
   * dicetak akun FREE (pemilik hanya meminta tombol tambah baris yang dikunci).
   */
  function cetakKwitansiTerkunci() {
    try {
      if (!window.bospPro || window.bospPro.aktif()) return false;
      const aktif = document.querySelector('#sppd-tabs .sp-tab.aktif');
      const tabKwitansi = !aktif || aktif.dataset.tab === 'kwitansi';
      if (!tabKwitansi) return false;
      if (state.current !== 'persediaan') return false;
      // Belum ada kwitansi tersusun: tidak ada yang dicetak, jadi jangan dikunci.
      return Boolean(document.getElementById('kp-cetak'));
    } catch (_) { return false; }
  }

  /**
   * Menaikkan notifikasi (toast) di atas SELURUH modal.
   *
   * Kenapa perlu: bawaan `.toast` di style.css ber-`z-index:50`, sedangkan modal
   * SPPD 9000 dan modal paket PRO 100. Akibatnya setiap pesan galat yang muncul
   * saat modal terbuka — mis. "Simpan daftar pegawai" gagal — tertimbun di bawah
   * modal dan tidak pernah terlihat. Bagi sekolah, tombolnya tampak mati.
   * public/style.css tidak diubah (zona beku); aturan ini disuntik dari sini.
   */
  function pastikanToastDiAtasModal() {
    if (document.getElementById('bosp-toast-atas-modal')) return;
    const gaya = document.createElement('style');
    gaya.id = 'bosp-toast-atas-modal';
    gaya.textContent = '.toast{z-index:12000 !important}';
    document.head.appendChild(gaya);
  }

  function pastikanGayaCetak() {
    if (document.getElementById('gaya-cetak-shell')) return;
    const g = document.createElement('style');
    g.id = 'gaya-cetak-shell';
    g.textContent = '@media print{.shell-drag-strip,.shell-window-controls{display:none!important}}';
    document.head.appendChild(g);
  }

  /* Cetak kwitansi/SPPD: buat PDF lewat IPC, lalu buka dengan aplikasi PDF default Windows. */
  window.bospCetak = function (bersih) {
    const selesai = typeof bersih === 'function' ? bersih : () => {};
    const kwitansi = document.body.classList.contains('cetak-kwitansi');
    const sppd = document.body.classList.contains('sp-cetak') || document.documentElement.classList.contains('sp-cetak');
    const label = kwitansi ? 'Kwitansi F4' : (sppd ? 'SPPD' : 'Dokumen');
    if (window.bospDesktop && typeof window.bospDesktop.cetakPdf === 'function') {
      window.bospDesktop.cetakPdf({ preferCSSPageSize: kwitansi || sppd, label })
        .then(hasil => {
          if (!hasil || !hasil.ok) toast('Cetak gagal.' + (hasil && hasil.alasan ? ' ' + hasil.alasan : ''), true);
          selesai();
        })
        .catch(error => { toast('Cetak gagal: ' + error.message, true); selesai(); });
      return;
    }
    window.print();
    setTimeout(selesai, 2000);
  };

  function setAccountMenuUser(user) {
    const admin = isAdminUser(user);
    const school = Boolean(user && ['USER', 'SEKOLAH'].includes(user.role));
    const email = user && (user.googleEmail || user.username || user.email) || state.googleEmail || '-';
    /* 2026-12-10: bagian "Kode Aktivasi" DIPINDAH dari popup ini ke popup
     * peringatan hak cipta (public/peringatan-hak-cipta.js). Karena satu-satunya
     * alasan membuka popup ini untuk akun sekolah sudah tidak ada, aturannya
     * dikembalikan seperti semula: menu ini milik admin. */
    $('#settings-account-open')?.classList.toggle('hidden', !admin);
    $('#account-password-section')?.classList.toggle('hidden', !admin);
    $('#account-settings-divider')?.classList.toggle('hidden', !admin);
    $('#settings-logout-open')?.classList.toggle('hidden', !(admin || school));
    $('#settings-school-profile-open')?.classList.toggle('hidden', !school);
    $('#settings-pro-open')?.classList.toggle('hidden', !school);
    $('#settings-account-profile')?.classList.toggle('hidden', !(admin || school));
    const proStatus = $('#settings-pro-status');
    $('#settings-pro-status')?.classList.toggle('hidden', !school);
    const googleStatus = $('#admin-google-status');
    if (googleStatus) {
      googleStatus.textContent = (admin || school) && user.googleEmail ? `Google tertaut: ${user.googleEmail}` : '';
      googleStatus.classList.toggle('hidden', !((admin || school) && user.googleEmail));
    }

    // Visibilitas menu akun ditangani submenu Pengaturan di sidebar.
    pasangMenuProfilSekolah();

    /* ---------- Profil Sekolah (akun sekolah) ----------
     * Permintaan pemilik 2026-09-12: card sesi "Verifikasi Daftar Sekolah" dipasang juga di
     * akun sekolah, supaya sekolah bisa memperbarui sendiri profilnya ketika kepala sekolah
     * atau bendahara pensiun. Konsep dan pungsi sama seperti sesi verifikasi.
     * Ditempel dari JS supaya berkas index.html (zona beku) tidak perlu disentuh.
     */
    function amanHtml(v) {
      return String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    }

    function openSchoolProfile() {
      const lama = document.getElementById('school-profile-modal');
      if (lama) lama.remove();
      const wrap = document.createElement('div');
      wrap.id = 'school-profile-modal';
      // Ditengahkan seperti panel PENGATURAN AKUN, dan kartunya dibuat lebih pendek
      // (permintaan pemilik 2026-09-17). Gaya .modal-tengah disuntik dari bawah,
      // jadi public/style.css tidak perlu disentuh.
      wrap.className = 'history-modal modal-tengah';
      wrap.setAttribute('role', 'dialog');
      wrap.innerHTML = '<div class="history-modal-card">'
        + '<div class="history-modal-head"><div><h3>Profil Sekolah</h3><p>Identitas sekolah, kepala sekolah, dan bendahara.</p></div>'
        + '<button type="button" id="school-profile-close" class="history-close" aria-label="Tutup">&times;</button></div>'
        + '<div class="history-modal-body" id="school-profile-body">Memuat profil sekolah...</div></div>';
      document.body.appendChild(wrap);
      wrap.addEventListener('click', ev => { if (ev.target === wrap) wrap.remove(); });
      document.getElementById('school-profile-close').addEventListener('click', () => wrap.remove());

      fetch('/api/school/profile')
        .then(res => res.json().then(data => ({ ok: res.ok, data })))
        .then(({ ok, data }) => {
          if (!ok) throw new Error(data.error || 'Gagal memuat profil sekolah.');
          const s = data.school || {};
          const body = document.getElementById('school-profile-body');
          if (!body) return;
          // Gaya kartunya disamakan dengan kartu sesi verifikasi (permintaan pemilik
          // 2026-09-17): memakai kelas `verif-card` + `verif-card-heading` +
          // `verif-card-icon` + `verif-section-title` yang SUDAH ADA di public/style.css,
          // supaya kesan 3D-nya sama tanpa menulis ulang aturannya. public/style.css
          // sendiri tidak disentuh karena berkas itu zona beku.
          installProPlansStyles();
          body.innerHTML =
            '<div class="sp-stack">'
            + '<div class="verif-card sp-identity-card">'
            + '<div class="verif-card-heading">'
            + '<div class="verif-card-icon" aria-hidden="true"><svg class="ico"><use href="#i-clipboard"/></svg></div>'
            + '<div><div class="verif-section-title">Identitas Sekolah</div>'
            + '<p class="verif-section-sub">NPSN dan nama sekolah tetap. Alamat dapat diperbarui.</p></div>'
            + '</div>'
            + '<div class="verif-data-fields">'
            + '<div class="form-group"><label>NPSN</label><input value="' + amanHtml(s.npsn) + '" readonly /></div>'
            + '<div class="form-group"><label>Nama Sekolah</label><input value="' + amanHtml(s.namaSekolah) + '" readonly /></div>'
            + '<div class="form-group sp-lebar"><label for="sp-alamat">Alamat</label><input id="sp-alamat" placeholder="Alamat sekolah" value="' + amanHtml(s.alamat) + '" /></div>'
            + '</div>'
            + '</div>'
            + '<div class="verif-card">'
            + '<div class="verif-card-heading">'
            + '<div class="verif-card-icon" aria-hidden="true"><svg class="ico"><use href="#i-user"/></svg></div>'
            + '<div><div class="verif-section-title">Kepala Sekolah</div>'
            + '<p class="verif-section-sub">Perbarui bila terjadi pergantian, misalnya karena pensiun.</p></div>'
            + '</div>'
            + '<div class="form-group"><label>Nama Kepala Sekolah</label><input id="sp-kepala" placeholder="-" value="' + amanHtml(s.kepalaSekolah) + '" /></div>'
            + '<div class="form-group"><label>NIP Kepala Sekolah</label><input id="sp-nip-kepala" placeholder="-" value="' + amanHtml(s.nipKepala) + '" /></div>'
            + '<div class="form-group"><label for="sp-password-current">Password saat ini</label><div class="account-password-wrap"><input id="sp-password-current" type="password" autocomplete="current-password" /><button type="button" class="account-password-toggle" data-target="sp-password-current" aria-label="Tampilkan password"><svg class="settings-inline-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div></div>'
            + '</div>'
            + '<div class="verif-card">'
            + '<div class="verif-card-heading">'
            + '<div class="verif-card-icon" aria-hidden="true"><svg class="ico"><use href="#i-file"/></svg></div>'
            + '<div><div class="verif-section-title">Bendahara Sekolah</div>'
            + '<p class="verif-section-sub">Perbarui bila terjadi pergantian, misalnya karena pensiun.</p></div>'
            + '</div>'
            + '<div class="form-group"><label>Nama Bendahara</label><input id="sp-bendahara" placeholder="-" value="' + amanHtml(s.bendahara) + '" /></div>'
            + '<div class="form-group"><label>NIP Bendahara</label><input id="sp-nip-bendahara" placeholder="-" value="' + amanHtml(s.nipBendahara) + '" /></div>'
            + '<div class="form-group"><label for="sp-password-new">Password baru</label><div class="account-password-wrap"><input id="sp-password-new" type="password" autocomplete="new-password" placeholder="Minimal 8 karakter" /><button type="button" class="account-password-toggle" data-target="sp-password-new" aria-label="Tampilkan password"><svg class="settings-inline-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div></div>'
            + '</div>'
            + '<div class="verif-card verif-note-card">'
            + '<div class="verif-note-content">'
            + '<div class="icb-title"><img src="/ref-assets/Icon Card Verifikasi/Icon Peringatan dan Catatan.png" alt="Catatan" class="verif-status-img" /> Simpan perubahan</div>'
            + '<p id="sp-save-status">Perubahan langsung berlaku setelah disimpan.</p>'
            + '</div>'
            + '<div class="sp-profile-actions"><button type="button" id="sp-change-password" class="btn-save-action">Ganti Password</button>'
            + '<button type="button" id="sp-save" class="btn-save-action">Simpan Profil</button></div>'
            + '</div>'
            + '</div>';
          document.querySelectorAll('#school-profile-body .account-password-toggle').forEach(btn => btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            if (!input) return;
            const visible = input.type === 'text';
            input.type = visible ? 'password' : 'text';
            btn.setAttribute('aria-label', visible ? 'Tampilkan password' : 'Sembunyikan password');
          }));
          document.getElementById('sp-change-password').addEventListener('click', async () => {
            const currentPassword = document.getElementById('sp-password-current').value;
            const newPassword = document.getElementById('sp-password-new').value;
            const status = document.getElementById('sp-save-status');
            if (!currentPassword || !newPassword) {
              status.textContent = 'Isi password saat ini dan password baru.';
              return;
            }
            const btn = document.getElementById('sp-change-password');
            btn.disabled = true;
            status.textContent = 'Menyimpan password...';
            try {
              const passwordRes = await fetch('/api/admin/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentPassword, newPassword })
              });
              const passwordData = await passwordRes.json();
              if (!passwordRes.ok) throw new Error(passwordData.error || 'Gagal mengubah password.');
              document.getElementById('sp-password-current').value = '';
              document.getElementById('sp-password-new').value = '';
              status.textContent = passwordData.message || 'Password berhasil diubah.';
            } catch (error) {
              status.textContent = error.message;
            } finally {
              btn.disabled = false;
            }
          });
          document.getElementById('sp-save').addEventListener('click', async () => {
            const btn = document.getElementById('sp-save');
            if (btn) btn.disabled = true;
            try {
              const kirim = {
                alamat: document.getElementById('sp-alamat').value,
                kepalaSekolah: document.getElementById('sp-kepala').value,
                nipKepala: document.getElementById('sp-nip-kepala').value,
                bendahara: document.getElementById('sp-bendahara').value,
                nipBendahara: document.getElementById('sp-nip-bendahara').value
              };
              const res2 = await fetch('/api/school/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(kirim)
              });
              const data2 = await res2.json();
              if (!res2.ok) throw new Error(data2.error || 'Gagal menyimpan profil sekolah.');
              const alamatBaru = String(data2.school?.alamat ?? kirim.alamat).trim();
              state.meta = { ...(state.meta || {}), alamat: alamatBaru };
              if (state.currentUser && typeof state.currentUser === 'object') state.currentUser.alamat = alamatBaru;
              if (window.BospKwitansi?.keadaan?.identitas) {
                window.BospKwitansi.keadaan.identitas.alamat = alamatBaru;
                window.BospKwitansi.keadaan.alamat = alamatBaru;
                const inputAlamatKwitansi = document.getElementById('kp-alamat');
                if (inputAlamatKwitansi) inputAlamatKwitansi.value = alamatBaru;
                window.BospKwitansi.perbaruiAlamatProfil?.(alamatBaru);
              }
              if (window.BospSppd?.keadaan?.identitas) {
                window.BospSppd.keadaan.identitas.alamat = alamatBaru;
                window.BospSppd.perbaruiAlamatProfil?.(alamatBaru);
              }
              toast('Profil sekolah disimpan.');
              document.getElementById('school-profile-modal')?.remove();
            } catch (e) {
              toast(e.message, true);
            } finally {
              if (btn) btn.disabled = false;
            }
          });
        })
        .catch(e => {
          const body = document.getElementById('school-profile-body');
          if (body) body.textContent = e.message;
          toast(e.message, true);
        });
    }

    // Fungsi ini dipanggil melalui item Profil Sekolah pada submenu sidebar.
    openSchoolProfileFromSettings = openSchoolProfile;
    function pasangMenuProfilSekolah() {
      if (!isSchoolRole(state.currentUser)) return;
      document.getElementById('account-school-profile')?.remove();
    }
  }
  let openSchoolProfileFromSettings = null;
  function applyAccountRegionMeta() {
    const user = state.currentUser;
    if (!user || isAdminUser(user)) return;
    const kecamatan = String(user.kecamatan || '').replace(/^Kec\.\s*/i, '').replace(/^Kecamatan\s*/i, '').trim();
    if (kecamatan) state.meta.kecamatan = kecamatan;
    state.meta.kabupaten = 'Subang';
    state.meta.provinsi = 'Jawa Barat';
  }
  function updateSidebarYear() {
    const year = new Date().getFullYear();
    const el = $('#sidebar-year');
    if (el) el.textContent = 'TAHUN ANGGARAN ' + year;
  }
  /* Versi aplikasi ditampilkan di samping judul. Angkanya diambil dari server
   * (/api/app-info -> package.json), jadi tidak pernah bisa basi walau lupa
   * diperbarui di HTML. Satu permintaan saja per sesi; kalau gagal, labelnya
   * disembunyikan daripada menampilkan angka yang salah. */
  let versiAplikasi = null;
  function tampilkanVersiAplikasi() {
    const el = $('#app-versi');
    if (!el) return;
    const tulis = (versi) => {
      if (!versi) return;
      el.textContent = 'v' + versi;
      el.classList.remove('hidden');
    };
    if (versiAplikasi) { tulis(versiAplikasi); return; }
    fetch('/api/app-info', { headers: { Accept: 'application/json' } })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.version) return;
        versiAplikasi = data.version;
        tulis(versiAplikasi);
      })
      .catch(() => { /* tanpa versi lebih baik daripada versi salah */ });
  }
  function applySidebarTooltips() {
    const labels = {
      arkas: 'RKAS', bku: 'BKU', pajak: 'PAJAK', rekap: 'REKAP SEMESTER', ro: 'RO',
      belanja: 'REKAP BELANJA', barekon: 'BA REKON', lam: 'LAM BA REKON', sptjm: 'SPTJM',
      bhp: 'BHP', unduh: 'UNDUH', pengaturan: 'PENGATURAN',
      'impor-paket': 'IMPOR PAKET', 'rincian-barang': 'PERSEDIAAN', persediaan: 'SPPD',
      'kelola-akun': 'KELOLA AKUN'
    };
    document.querySelectorAll('.nav-item[data-module]').forEach(button => {
      const label = labels[button.dataset.module] || button.textContent.trim();
      button.dataset.tooltip = label;
      button.title = label;
      button.setAttribute('aria-label', label);
    });
  }
  function showLoggedIn(user) {
    updateSidebarYear();
    tampilkanVersiAplikasi();
    installResponsiveRuntimeStyles();
    pastikanToastDiAtasModal();
    applySidebarTooltips();
    state.currentUser = user || null;
    state.proStatus = null;
    state.pendingProModule = null;
    state.viewSearch = null;
    state.viewCache = null;
    state.historyGroupId = null;
    state.historyGroupPayload = null;
    state.selectedHistoryNpsn = null;
    state.selectedHistorySchoolName = null;
    const search = $('#view-search');
    if (search) {
      search.value = '';
      search.autocomplete = 'new-password';
      search.placeholder = user && user.role === 'ADMIN_KABUPATEN' ? 'Cari kecamatan / nama sekolah...' : 'Cari nama sekolah...';
    }
    const admin = isAdminUser(user);
    const topbarExit = $('#topbar-exit');
    if (topbarExit) topbarExit.classList.toggle('hidden', !window.bospDesktop);
    const periodControl = $('#admin-period-control');
    if (periodControl) periodControl.classList.toggle('hidden', !admin || user.role === 'SUPER_ADMIN');
    const validationControl = $('#admin-validation-control');
    if (validationControl) validationControl.classList.toggle('hidden', !admin || user.role !== 'ADMIN_KABUPATEN');
    const syncControl = $('#btn-sync');
    if (syncControl) syncControl.classList.toggle('hidden', admin && user.role === 'ADMIN_KABUPATEN');
    // Pintasan ekspor paket .bosp hanya untuk akun sekolah.
    const eksporPaketControl = $('#nav-ekspor-paket');
    if (eksporPaketControl) eksporPaketControl.classList.toggle('hidden', !isSchoolRole(user));
    if (user.role !== 'ADMIN_KABUPATEN') {
      $('#admin-validation-menu')?.classList.add('hidden');
      $('#btn-validation')?.setAttribute('aria-expanded', 'false');
    }
    // RESET EMAIL kini sub-tab DI DALAM PENGATURAN (permintaan pemilik 2026-09-18) — tombol
    // menu tersendiri di sidebar sudah dihapus, jadi yang di-toggle adalah tombol sub-tabnya.
    const adminResetTab = $('#stab-reset-email-btn');
    if (adminResetTab) adminResetTab.classList.toggle('hidden', !admin);
    // Tab PENGATURAN diaktifkan kembali untuk seluruh role admin. Di dalamnya ada
    // referensi KODE REKENING / DAFTAR SEKOLAH dan unggah template Kertas Kerja.
    const desktopSchoolTemplateAccess = Boolean(window.bospDesktop) && !admin && Boolean(user) && ['USER', 'SEKOLAH'].includes(user.role);
    const settingsTemplateOpen = $('#settings-template-open');
    const settingsUpdateOpen = $('#settings-update-open');
    const settingsToggle = document.querySelector('[data-nav-toggle="settings"]');
    settingsTemplateOpen?.classList.toggle('hidden', !(admin || desktopSchoolTemplateAccess));
    settingsUpdateOpen?.classList.toggle('hidden', !Boolean(window.bospDesktop));
    // 2026-12-10: sama seperti setAccountMenuUser — kode aktivasi tidak lagi
    // di sini, jadi aturannya kembali seperti semula (menu ini milik admin).
    $('#settings-account-open')?.classList.toggle('hidden', !admin);
    $('#settings-logout-open')?.classList.toggle('hidden', !(admin || isSchoolRole(user)));
    $('#settings-school-profile-open')?.classList.toggle('hidden', !isSchoolRole(user));
    $('#settings-pro-open')?.classList.toggle('hidden', !isSchoolRole(user));
    settingsToggle?.classList.toggle('hidden', !(admin || desktopSchoolTemplateAccess || Boolean(window.bospDesktop)));
    if (desktopSchoolTemplateAccess) pasangPengaturanSekolah();
    // Keputusan pemilik 2026-09-12: tab RKAS TIDAK ditampilkan untuk ADMIN_KABUPATEN,
    // karena data RKAS sudah bisa dilihat dari markas — tabnya hanya membingungkan.
    // Keputusan 83 (2026-09-16) MEMPERLUAS ini: SUPER_ADMIN juga disembunyikan.
    // Cakupan role: hanya tabnya yang disembunyikan. Akun sekolah sendiri (USER /
    // SEKOLAH) dan ADMIN_KECAMATAN tidak terpengaruh, dan data, perhitungan, hasil
    // unduhan, serta hak akses tidak berubah.
    // Ditempel dari JS supaya public/index.html (zona beku) tidak perlu disentuh.
    const arkasTab = document.querySelector('.nav-item[data-module="arkas"]');
    if (arkasTab) arkasTab.classList.toggle('hidden', user.role === 'ADMIN_KABUPATEN' || user.role === 'SUPER_ADMIN');
    // Permintaan pemilik 2026-11-27:
    //  - menu IMPOR PAKET punya tab sendiri (bukan lagi di atas tabel BKU/BHP), hanya
    //    untuk ADMIN_KECAMATAN karena hanya peran itu yang menerima paket sekolah;
    //  - menu SPPD disembunyikan untuk akun admin: datanya tidak pernah diisi lewat
    //    alur admin (BKU/BHP masuk dari paket sekolah), jadi menunya hanya menyesatkan.
    const imporPaketTab = document.querySelector('.nav-item[data-module="impor-paket"]');
    if (imporPaketTab) imporPaketTab.classList.toggle('hidden', user.role !== 'ADMIN_KECAMATAN');
    // Kelola Akun (usulan no. 4): hanya Admin Kecamatan, dan hanya bila akunnya punya
    // wilayah — tanpa kecamatanId server menolak, jadi menunya tidak perlu ditawarkan.
    pastikanPanelKelolaAkun();
    const kelolaAkunTab = document.querySelector('.nav-item[data-module="kelola-akun"]');
    if (kelolaAkunTab) {
      kelolaAkunTab.classList.toggle('hidden', !(user.role === 'ADMIN_KECAMATAN' && (user.kecamatanId || user.kecamatan)));
    }
    const sppdTab = document.querySelector('.nav-item[data-module="persediaan"]');
    if (sppdTab) sppdTab.classList.toggle('hidden', admin);
    if (admin) {
      installAdminBootState();
      state.regionalSelectedNpsn = null;
      state.regionalSchools = [];
      state.regionalSyncedSchools = [];
      state.regionalSchoolsLoaded = false;
      state.meta = {};
      state.bku = [];
      state.bhp = [];
      state.arkas = [];
      state.arkasMeta = {};
      state.files = { bku: null, bhp: null, arkas: null };
      $('#brand-title').textContent = adminDisplayName(user);
      $('#brand-school').textContent = adminDisplayScope(user);
      document.querySelectorAll('[data-school]').forEach(el => { el.textContent = adminDisplayScope(user); });
    } else {
      state.meta.npsn = user.npsn || state.meta.npsn || '';
      state.meta.namaSekolah = user.namaSekolah || state.meta.namaSekolah || '';
      state.meta.kecamatan = user.kecamatan || state.meta.kecamatan || '';
      state.meta.kabupaten = user.kabupaten || 'Subang';
      state.meta.provinsi = user.provinsi || 'Jawa Barat';
      document.querySelectorAll('[data-school]').forEach(el => { el.textContent = user.namaSekolah || el.textContent; });
    }
    // B.1 nomor 1 (2026-09-18): `role-pending` SENGAJA belum dilepas di sini. Pelepasannya
    // dilakukan di akhir blok per-peran pada renderEditor(), yaitu setelah posisi kartu dan
    // card unggah PDF final — supaya tidak ada elemen milik peran lain yang sempat terlukis.
    // Jaring pengaman: kalau renderEditor() tidak tercapai, kelas dilepas oleh timer ini.
    setTimeout(() => {
      if (document.body.classList.contains('role-pending')) {
        document.body.classList.replace('role-pending', admin ? 'role-admin' : 'role-school');
      }
    }, 6000);
    $('#login-screen').classList.add('hidden');
    $('#app-shell').classList.remove('hidden');
     setAccountMenuUser(user);
     applySchoolBrandIcon(user);
     loadAdminPeriods().catch(() => {});
     applyTheme(localStorage.getItem(THEME_KEY) || 'system');
     loadNotifications();
     /* Pemutar musik baru dipasang setelah sesi siap: rute /api/musik/* wajib login,
        dan tombol ♪ tidak boleh muncul di layar masuk. */
      pastikanPemutarMusik();
      /* Peringatan hak cipta lagu: modulnya di public/peringatan-hak-cipta.js.
         Muncul tiap aplikasi dibuka / setelah masuk, dan berhenti muncul bila
         pengguna sudah mencentang "Jangan ingatkan lagi". */
      pastikanPeringatanHakCipta();
     /* Modul yang dimuat sebelum login perlu diberi tahu setelah sesi siap.
        Event ini membuat tab PERSEDIAAN tidak bergantung pada refresh. */
     window.dispatchEvent(new CustomEvent('bosp:login-ready', { detail: { user } }));
  }
  function showLoggedOut() {
    kontrolSesiTutup();
    /* Player disembunyikan DAN dijeda saat keluar: rute musik wajib login, jadi
     * membiarkannya berbunyi di layar masuk hanya akan menghasilkan galat 401. */
    sembunyikanPemutarMusik();
    /* Popup peringatan hak cipta ikut ditutup saat keluar, supaya tidak
     * menggantung di atas layar masuk. */
    sembunyikanPeringatanHakCipta();
    // Halaman login selalu memakai skin terang, jadi favicon harus mengikuti tampilan login.
    applyTheme('light', false);
    $('#app-shell').classList.add('hidden');
    $('#login-screen').classList.remove('hidden');
    $('#login-message').textContent = '';
    $('#register-message').textContent = '';
    $('#register-message').classList.add('hidden');
    $('#verify-message').textContent = '';
    $('#verify-message').classList.add('hidden');
    $('#login-form').classList.remove('hidden');
    $('#show-register').classList.remove('hidden');
    $('#register-form').classList.add('hidden');
    $('#pemulihan-form')?.classList.add('hidden');
    $('#login-screen').classList.remove('pemulihan-mode');
    ['#p-npsn', '#p-email', '#p-password', '#p-password2', '#p-kode'].forEach(sel => { const el = $(sel); if (el) el.value = ''; });
    ['#p-v-npsn', '#p-v-nama', '#p-v-kepala', '#p-v-nip-kepala', '#p-v-bendahara', '#p-v-nip-bendahara'].forEach(sel => { const el = $(sel); if (el) el.value = '-'; });
    $('#register-form').classList.add('hidden');
    $('#login-screen').classList.remove('register-mode');
    $('#school-preview').classList.add('hidden');
    const npsnStatus = $('#npsn-status-slot');
    const npsnStatusText = $('#npsn-status-text');
    if (npsnStatus) { npsnStatus.className = 'npsn-status-slot hidden'; npsnStatus.querySelector('img').removeAttribute('src'); }
    if (npsnStatusText) { npsnStatusText.textContent = ''; npsnStatusText.className = ''; }
    state.googleEmail = null;
    state.currentUser = null;
    // Reset card verifikasi & form akun
    ['#v-npsn', '#v-nama'].forEach(sel => { const el = $(sel); if (el) el.value = '-'; });
    ['#v-alamat', '#v-kecamatan'].forEach(sel => { const el = $(sel); if (el) el.textContent = '-'; });
    ['#v-kabkota', '#v-provinsi'].forEach(sel => { const el = $(sel); if (el) el.textContent = '-'; });
    ['#v-kepala', '#v-nip-kepala', '#v-bendahara', '#v-nip-bendahara', '#v-email', '#v-password', '#reset-new-email'].forEach(sel => { const el = $(sel); if (el) el.value = ''; });
    state.emailResetMode = false;
    $('#account-registration-card')?.classList.remove('hidden');
    $('#email-reset-card')?.classList.add('hidden');
    $('#btn-submit-register')?.classList.remove('hidden');
    $('#btn-submit-register').textContent = 'Simpan';
    $('#register-note-text').textContent = 'Password dibuat acak otomatis. Anda dapat mengubahnya sebelum menyimpan.';
    $('#login-username').focus();
  }

  /* Password Toggle Logic */
  const passInput = $('#login-password');
  const passBtn = $('#toggle-password');
  if (passBtn && passInput) {
    passBtn.addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      const eyeAsset = passBtn.dataset.iconEye;
      passBtn.innerHTML = isPass
        ? '<svg class="ico-sm"><use href="#i-eye-off"/></svg>'
        : `<img class="password-icon-asset" src="${eyeAsset}" alt="Tampilkan password" />`;
    });
  }

  /* ===== Bilah Kode Aktivasi (arahan pemilik 2026-12-03) =====
   * public/index.html termasuk zona beku (docs/tests/tools/frozen-zone.js), jadi
   * bilah ini disisipkan dari sini — pola yang sama dengan panel ARKAS: berkas
   * beku tidak disentuh, DOM ditambah saat berjalan.
   *
   * Alurnya berubah: Admin Kecamatan cukup mengetik NPSN di alat admin untuk
   * membuat kode bertanda tangan, lalu sekolah menempelkannya di bilah ini. Kode
   * yang sah membuat akun LANGSUNG — tanpa kode pengajuan AJU lebih dulu dan
   * tanpa menunggu persetujuan. Tanpa kode, pendaftaran tetap menjadi pengajuan
   * seperti sebelumnya (BOSP_WAJIB_PERSETUJUAN). */
  /* Arahan pemilik 2026-12-03: kalimat peringatan di bawah kolom NPSN kini menunjuk
   * Kode Aktivasi, bukan NPSN. public/index.html termasuk zona beku, jadi teksnya
   * diganti saat berjalan — berkas HTML tidak disentuh. Yang diganti hanya simpul
   * teks; ikon peringatan di sebelah kirinya tetap. */
  function perbaikiTeksPeringatanNpsn() {
    const catatan = Array.from(document.querySelectorAll('.info-alert-inline'))
      .find(el => /Pastikan NPSN yang dimasukkan/.test(el.textContent));
    if (!catatan) return;
    Array.from(catatan.childNodes).forEach(simpul => {
      if (simpul.nodeType === 3 && simpul.textContent.trim()) {
        simpul.textContent = ' Pastikan Kode Aktivasi yang dimasukkan sesuai';
      }
    });
  }

  function pastikanBilahKodeAktivasi() {
    perbaikiTeksPeringatanNpsn();
    if (document.getElementById('register-kode-aktivasi')) return;
    const barisNpsn = document.querySelector('.verif-identity-card .input-action-row');
    if (!barisNpsn || !barisNpsn.parentNode) return;
    const baris = document.createElement('div');
    baris.className = 'input-action-row';
    baris.id = 'baris-kode-aktivasi';
    baris.style.marginTop = '10px';
    /* Teks bilah kode aktivasi (arahan pemilik 2026-12-04): label cukup "Kode
     * Aktivasi", contoh angka dihapus, dan keterangan panjang di bawah bilah juga
     * dihapus — cukup satu baris isian yang jelas. Nilai isian TIDAK diubah paksa
     * jadi huruf besar: kode bertanda tangan lama peka huruf besar-kecil. */
    baris.innerHTML =
      '<div class="form-group flex-1">'
      + '<label for="register-kode-aktivasi">Kode Aktivasi</label>'
      + '<div class="input-action-group">'
      + '<input id="register-kode-aktivasi" autocomplete="off" spellcheck="false"'
      + ' placeholder="Masukan Kode Aktivasi disini"'
      + ' style="letter-spacing:2px;font-weight:600" />'
      + '</div>'
      + '</div>';
    barisNpsn.parentNode.insertBefore(baris, barisNpsn.nextSibling);
  }

  function openRegisterMode(emailReset = false) {
    pastikanBilahKodeAktivasi();
    const barisAktivasi = $('#baris-kode-aktivasi');
    /* Mode "lupa email" memakai formulir yang sama; bilah aktivasi tidak relevan di sana. */
    if (barisAktivasi) barisAktivasi.classList.toggle('hidden', emailReset);
    state.emailResetMode = emailReset;
    $('#login-screen').classList.add('register-mode');
    $('#login-screen').classList.remove('pemulihan-mode');
    $('#login-form').classList.add('hidden');
    $('#show-register').classList.add('hidden');
    $('#register-form').classList.remove('hidden');
    const registrationCard = $('#account-registration-card');
    const resetCard = $('#email-reset-card');
    const submit = $('#btn-submit-register');
    const note = $('#register-note-text');
    if (registrationCard) registrationCard.classList.toggle('hidden', emailReset);
    if (resetCard) resetCard.classList.toggle('hidden', !emailReset);
    if (submit) submit.textContent = emailReset ? 'Kirim Pengajuan' : 'Simpan';
    if (note) note.textContent = emailReset
      ? 'Data akan diperiksa Admin Kecamatan/Kabupaten. Email lama tidak ditampilkan dan tidak diubah saat pengajuan.'
      : 'Password dibuat acak otomatis. Anda dapat mengubahnya sebelum menyimpan.';
    if ($('#v-email')) $('#v-email').value = '';
    if ($('#v-password')) $('#v-password').value = emailReset ? '' : randomPassword();
    if ($('#reset-new-email')) $('#reset-new-email').value = '';
    $('#register-npsn').focus();
  }
  $('#show-register').addEventListener('click', () => openRegisterMode(false));
  const forgotEmailLink = $('#forgot-email-link');
  if (forgotEmailLink) forgotEmailLink.addEventListener('click', event => {
    event.preventDefault();
    openRegisterMode(true);
  });
  /* ---------- verifikasi satu halaman ---------- */
  let verifiedSchool = null;
  function randomPassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    const buf = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(buf);
    else for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
    let out = '';
    for (let i = 0; i < buf.length; i++) out += chars[buf[i] % chars.length];
    return out;
  }
  function clearVerificationCards() {
    ['#v-npsn', '#v-nama', '#v-kepala', '#v-nip-kepala', '#v-bendahara', '#v-nip-bendahara'].forEach(sel => {
      const el = $(sel); if (el) el.value = '-';
    });
    ['#v-alamat', '#v-kecamatan', '#v-kabkota', '#v-provinsi'].forEach(sel => {
      const el = $(sel); if (el) el.textContent = '-';
    });
    ['#v-email', '#v-password'].forEach(sel => {
      const el = $(sel); if (el) el.value = '';
    });
  }
  $('#btn-back-register').addEventListener('click', async () => {
    const isGoogleRegistration = Boolean(state.googleEmail);
    const isEmailReset = Boolean(state.emailResetMode);
    if (isGoogleRegistration) {
      try { await fetch('/api/auth/google-cancel', { method: 'POST' }); } catch (e) { /* UI tetap kembali ke login */ }
    }
    verifiedSchool = null;
    const npsnStatus = $('#npsn-status-slot');
    const npsnStatusText = $('#npsn-status-text');
    if (npsnStatus) { npsnStatus.className = 'npsn-status-slot hidden'; npsnStatus.querySelector('img').removeAttribute('src'); }
    if (npsnStatusText) { npsnStatusText.textContent = ''; npsnStatusText.className = ''; }
    $('#btn-submit-register').classList.remove('hidden');
    $('#login-screen').classList.remove('register-mode');
    $('#register-form').classList.add('hidden');
    $('#login-form').classList.remove('hidden');
    $('#show-register').classList.remove('hidden');
    state.googleEmail = null;
    state.emailResetMode = false;
    const registrationCard = $('#account-registration-card');
    const resetCard = $('#email-reset-card');
    if (registrationCard) registrationCard.classList.remove('hidden');
    if (resetCard) resetCard.classList.add('hidden');
    $('#login-username').focus();
  });
  $('#btn-submit-register').addEventListener('click', () => {
    if (!verifiedSchool) {
      const message = $('#verify-message');
      message.classList.remove('hidden');
      message.textContent = 'Masukkan NPSN lalu klik "Cek Data" untuk memverifikasi sekolah.';
      message.className = 'login-message error';
      return;
    }
    if (state.emailResetMode) submitEmailReset(verifiedSchool);
    else if (state.googleEmail) googleRegister(verifiedSchool);
    else submitRegistration();
  });
  /* Kode pelepasan bertanda tangan Ed25519; NPSN aktif dicocokkan server-side. */
  const deviceBindingReset = $('#device-binding-reset');
  const deviceBindingResetOverlay = $('#device-binding-reset-overlay');
  const deviceBindingResetForm = $('#device-binding-reset-form');
  const deviceBindingResetMessage = $('#device-binding-reset-message');
  function tutupDialogLepasIkatan() {
    if (!deviceBindingReset) return;
    deviceBindingReset.classList.add('hidden');
    deviceBindingResetOverlay?.classList.add('hidden');
    document.body.classList.remove('device-binding-reset-open');
    deviceBindingResetForm?.reset();
    if (deviceBindingResetMessage) {
      deviceBindingResetMessage.textContent = '';
      deviceBindingResetMessage.className = 'device-binding-reset-message hidden';
    }
  }
  function bukaDialogLepasIkatan() {
    if (!deviceBindingReset || $('#login-screen')?.classList.contains('hidden')) return;
    deviceBindingReset.classList.remove('hidden');
    deviceBindingResetOverlay?.classList.remove('hidden');
    document.body.classList.add('device-binding-reset-open');
    $('#device-binding-reset-code')?.focus();
  }
  document.addEventListener('keydown', event => {
    if (event.ctrlKey && event.shiftKey && !event.altKey && String(event.key).toLowerCase() === 'z') {
      event.preventDefault();
      bukaDialogLepasIkatan();
      return;
    }
    if (event.key === 'Escape' && deviceBindingReset && !deviceBindingReset.classList.contains('hidden')) tutupDialogLepasIkatan();
  });
  $('#device-binding-reset-open')?.addEventListener('click', bukaDialogLepasIkatan);
  $('#device-binding-reset-close')?.addEventListener('click', tutupDialogLepasIkatan);
  $('#device-binding-reset-cancel')?.addEventListener('click', tutupDialogLepasIkatan);
  function tampilPesanPelepasan(teks, jenis = '') {
    if (!deviceBindingResetMessage) return;
    deviceBindingResetMessage.textContent = teks;
    deviceBindingResetMessage.className = 'device-binding-reset-message' + (jenis ? ' ' + jenis : '');
  }
  deviceBindingResetForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const kode = String($('#device-binding-reset-code')?.value || '').trim();
    const submit = $('#device-binding-reset-submit');
    if (!kode) {
      tampilPesanPelepasan('Masukkan kode pelepasan sekolah atau kode permanen admin yang sesuai wilayah.', 'error');
      return;
    }
    submit.disabled = true;
    tampilPesanPelepasan('Memverifikasi kode dan membuat cadangan database…');
    try {
      const response = await fetch('/api/auth/release-device-binding', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kode })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Ikatan gagal dilepas.');
      $('#device-binding-reset-code').value = '';
      tampilPesanPelepasan((result.message || 'Ikatan berhasil dilepas.') + (result.backup?.dir ? ' Cadangan: ' + result.backup.dir : ''), 'success');
      const trigger = $('#device-binding-reset-open');
      if (trigger) trigger.disabled = true;
      const loginMessage = $('#login-message');
      if (loginMessage) { loginMessage.textContent = 'Ikatan sudah dilepas. Sekarang login dengan akun sekolah yang baru.'; loginMessage.className = 'login-message'; }
    } catch (error) {
      tampilPesanPelepasan(error.message, 'error');
    } finally { submit.disabled = false; }
  });

  /* ---------- halaman pemulihan akun (kode bertanda tangan dari admin) ----------
   * Memakai tata letak yang sama dengan Verifikasi Daftar Sekolah. Kode diperiksa
   * dengan kunci publik bawaan, jadi tidak butuh internet dan tidak bisa dipalsukan. */
  let sekolahPemulihan = null;
  function pesanPemulihan(teks, jenis = '') {
    const kotak = $('#p-verify-message');
    if (!kotak) return;
    kotak.textContent = teks || '';
    kotak.className = 'login-message' + (jenis ? ' ' + jenis : '') + (teks ? '' : ' hidden');
  }
  function pesanAkunPemulihan(teks, jenis = '') {
    const kotak = $('#p-register-message');
    if (!kotak) return;
    kotak.textContent = teks || '';
    kotak.className = 'login-message' + (jenis ? ' ' + jenis : '') + (teks ? '' : ' hidden');
  }
  function setNilai(sel, nilai) { const el = $(sel); if (el) el.value = nilai == null || nilai === '' ? '-' : nilai; }
  function bukaPemulihan() {
    if (!$('#pemulihan-form')) return;
    $('#login-screen').classList.add('register-mode');
    $('#login-screen').classList.add('pemulihan-mode');
    $('#login-form').classList.add('hidden');
    $('#show-register').classList.add('hidden');
    $('#pemulihan-form').classList.remove('hidden');
    sekolahPemulihan = null;
    ['#p-npsn', '#p-email', '#p-password', '#p-password2', '#p-kode'].forEach(sel => { const el = $(sel); if (el) el.value = ''; });
    ['#p-v-npsn', '#p-v-nama', '#p-v-kepala', '#p-v-nip-kepala', '#p-v-bendahara', '#p-v-nip-bendahara'].forEach(sel => setNilai(sel, '-'));
    const slot = $('#p-npsn-status-slot');
    if (slot) { slot.className = 'npsn-status-slot hidden'; const gambar = slot.querySelector('img'); if (gambar) gambar.removeAttribute('src'); }
    const teksStatus = $('#p-npsn-status-text');
    if (teksStatus) { teksStatus.textContent = ''; teksStatus.className = ''; }
    $('#pemulihan-form .info-alert-inline')?.classList.remove('hidden');
    pesanPemulihan('');
    pesanAkunPemulihan('');
    $('#p-npsn').focus();
  }
  function tutupPemulihan() {
    $('#pemulihan-form')?.classList.add('hidden');
    $('#login-screen').classList.remove('pemulihan-mode');
    $('#login-screen').classList.remove('register-mode');
    $('#login-form').classList.remove('hidden');
    $('#show-register').classList.remove('hidden');
    $('#login-username').focus();
  }
  $('#pemulihan-akun-open')?.addEventListener('click', bukaPemulihan);
  $('#p-back')?.addEventListener('click', tutupPemulihan);
  $('#p-verify')?.addEventListener('click', async () => {
    const npsn = String($('#p-npsn')?.value || '').trim();
    const slot = $('#p-npsn-status-slot');
    const teksStatus = $('#p-npsn-status-text');
    if (slot) { slot.className = 'npsn-status-slot hidden'; const gambar = slot.querySelector('img'); if (gambar) gambar.removeAttribute('src'); }
    if (teksStatus) { teksStatus.textContent = ''; teksStatus.className = ''; }
    sekolahPemulihan = null;
    if (!/^\d{6,12}$/.test(npsn)) { pesanPemulihan('NPSN harus 6–12 angka.', 'error'); return; }
    pesanPemulihan('Memeriksa data sekolah…');
    try {
      const res = await fetch('/api/auth/verify-school', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ npsn })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === 'NPSN_NOT_REGISTERED') {
          if (slot) {
            slot.className = 'npsn-status-slot not-registered';
            const gambar = slot.querySelector('img');
            if (gambar) { gambar.src = '/ref-assets/Icon Card Verifikasi/Icon NPSN tidak Terdaftar.png'; gambar.alt = 'NPSN tidak terdaftar'; }
          }
          if (teksStatus) { teksStatus.textContent = 'NPSN Tidak Terdaftar Mohon Periksa Kembali'; teksStatus.className = 'not-registered'; }
        }
        throw new Error(data.error || 'Verifikasi gagal.');
      }
      const s = data.school || {};
      setNilai('#p-v-npsn', s.npsn);
      setNilai('#p-v-nama', s.namaSekolah);
      setNilai('#p-v-kepala', s.kepalaSekolah);
      setNilai('#p-v-nip-kepala', s.nipKepala);
      setNilai('#p-v-bendahara', s.bendahara);
      setNilai('#p-v-nip-bendahara', s.nipBendahara);
      if (!data.registered) {
        pesanPemulihan('Sekolah ini belum punya akun login. Pakai tombol Daftar di halaman login untuk membuat akun.', 'error');
        return;
      }
      sekolahPemulihan = s;
      if (slot) { slot.className = 'npsn-status-slot matched'; const gambar = slot.querySelector('img'); if (gambar) { gambar.src = '/ref-assets/Icon Card Verifikasi/Data Cocok.png'; gambar.alt = 'Data cocok'; } }
      if (teksStatus) { teksStatus.textContent = 'Data cocok. Isi akun baru dan kode pemulihan.'; teksStatus.className = 'matched'; }
      $('#pemulihan-form .info-alert-inline')?.classList.add('hidden');
      /* Tanpa notifikasi tambahan: ikon "Data Cocok" di kartu Identitas sudah
       * menandakan NPSN valid, jadi kotak pesan dibiarkan kosong. */
      pesanPemulihan('');
      $('#p-kode').focus();
    } catch (error) {
      pesanPemulihan(error.message, 'error');
    }
  });
  $('#p-submit')?.addEventListener('click', async () => {
    const tombol = $('#p-submit');
    const kode = String($('#p-kode')?.value || '').trim().replace(/\s+/g, '');
    const sandi = String($('#p-password')?.value || '');
    const ulangi = String($('#p-password2')?.value || '');
    const email = String($('#p-email')?.value || '').trim();
    if (!sekolahPemulihan) { pesanPemulihan('Tekan Cek Data dulu supaya NPSN terverifikasi.', 'error'); $('#p-npsn').focus(); return; }
    if (!kode) { pesanAkunPemulihan('Tempel kode pemulihan dari admin di kotak bawah.', 'error'); $('#p-kode').focus(); return; }
    if (sandi.length < 6) { pesanAkunPemulihan('Password baru minimal 6 karakter.', 'error'); $('#p-password').focus(); return; }
    if (sandi !== ulangi) { pesanAkunPemulihan('Ulangi password belum sama dengan password baru.', 'error'); $('#p-password2').focus(); return; }
    if (tombol) tombol.disabled = true;
    pesanAkunPemulihan('Memeriksa kode dan membuat cadangan data…');
    try {
      const res = await fetch('/api/auth/recover-account', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kode, target: sekolahPemulihan.npsn, sandiBaru: sandi, emailBaru: email || undefined })
      });
      const hasil = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(hasil.error || 'Akun gagal dipulihkan.');
      const namaAkhir = hasil.username || email || sekolahPemulihan.npsn;
      tutupPemulihan();
      const kolomAkun = $('#login-username');
      if (kolomAkun) kolomAkun.value = namaAkhir;
      const kolomSandi = $('#login-password');
      if (kolomSandi) { kolomSandi.value = ''; kolomSandi.focus(); }
      const pesanLogin = $('#login-message');
      if (pesanLogin) {
        pesanLogin.textContent = (hasil.message || 'Akun dipulihkan.') + ' Masukkan password baru yang tadi Anda ketik untuk login.';
        pesanLogin.className = 'login-message';
      }
    } catch (error) {
      pesanAkunPemulihan(error.message, 'error');
    } finally {
      if (tombol) tombol.disabled = false;
    }
  });
  $('#pemulihan-form')?.addEventListener('submit', event => { event.preventDefault(); $('#p-submit')?.click(); });
  $('#login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const message = $('#login-message');
    const button = e.currentTarget.querySelector('button[type="submit"]');
    message.textContent = 'Memeriksa akun...';
    message.className = 'login-message';
    button.disabled = true;
    try {
      const identifier = $('#login-username').value;
      const remember = Boolean($('#remember-me') && $('#remember-me').checked);
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: identifier, password: $('#login-password').value, remember })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login gagal');
      // Simpan akun terakhir supaya tidak perlu mengetik/paste ulang saat login berikutnya.
      try {
        localStorage.setItem('bosp:lastUser', String(identifier || '').trim());
        localStorage.setItem('bosp:remember', remember ? '1' : '0');
      } catch (_) { /* localStorage opsional */ }
      try {
        const mauSimpan = $('#simpan-password');
        const aktifSimpan = Boolean(mauSimpan && mauSimpan.checked);
        await fetch('/api/auth/simpan-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ aktif: aktifSimpan, password: $('#login-password').value })
        });
        if (!aktifSimpan) localStorage.removeItem('bosp:lastUser');
      } catch (_) { /* penyimpanan kredensial tidak boleh menggagalkan login */ }
      showLoggedIn(data.user);
      // Handler login TIDAK memakai medan pro dari balasan login: POST /api/auth/login tidak
      // mengirimkannya (hanya /api/auth/me yang mengirim). Status dibaca segar dari server.
      proSegarkanLencana();
      await bootApplication(false);
    } catch (err) {
      message.textContent = err.message;
      message.className = 'login-message error';
    } finally { button.disabled = false; }
  });
  /* Isi otomatis akun terakhir: hemat langkah, dan kurangi salah ketik. */
  (function pulihkanAkunTerakhir() {
    try {
      // Kredensial tersimpan (kalau ada): isi username + sandi + centang.
      fetch('/api/auth/kredensial').then(r => r.ok ? r.json() : null).then(k => {
        if (!k || !k.tersimpan) return;
        const kolomUser = $('#login-username');
        const kolomSandi = $('#login-password');
        if (kolomUser && !kolomUser.value) kolomUser.value = k.username || '';
        if (kolomSandi && !kolomSandi.value) kolomSandi.value = k.password || '';
        const simpan = $('#simpan-password');
        if (simpan) simpan.checked = true;
        const ingat = $('#remember-me');
        if (ingat) ingat.checked = true;
      }).catch(() => {});

      const terakhir = localStorage.getItem('bosp:lastUser');
      const kolom = $('#login-username');
      if (terakhir && kolom && !kolom.value) {
        kolom.value = terakhir;
        const sandi = $('#login-password');
        if (sandi) sandi.focus();
      }
      if (localStorage.getItem('bosp:remember') === '1') {
        const ingat = $('#remember-me');
        if (ingat) ingat.checked = true;
      }
    } catch (_) { /* localStorage opsional */ }
  })();

  /* Login dengan Google (OAuth) — redirect ke server, kembali dengan sesi */
  document.querySelector('.btn-google').addEventListener('click', () => {
    if (!state.googleConfigured) {
      const message = $('#login-message');
      message.textContent = 'Login dengan Google belum dikonfigurasi di server. Hubungi administrator.';
      message.className = 'login-message error';
      return;
    }
    window.location.href = '/auth/google';
  });
  $('#verify-school').addEventListener('click', async () => {
    const npsnStatus = $('#npsn-status-slot');
    const npsnStatusText = $('#npsn-status-text');
    if (npsnStatus) { npsnStatus.className = 'npsn-status-slot hidden'; npsnStatus.querySelector('img').removeAttribute('src'); }
    if (npsnStatusText) { npsnStatusText.textContent = ''; npsnStatusText.className = ''; }
    $('#btn-submit-register').classList.remove('hidden');
    const message = $('#verify-message');
    message.classList.remove('hidden');
    message.textContent = 'Memeriksa data sekolah...';
    message.className = 'login-message';
    try {
      const res = await fetch('/api/auth/verify-school', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ npsn: $('#register-npsn').value, mode: state.emailResetMode ? 'email-reset' : 'registration' })
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'NPSN_NOT_REGISTERED') {
          const iconSlot = $('#npsn-status-slot');
          const statusText = $('#npsn-status-text');
          if (iconSlot) {
            iconSlot.className = 'npsn-status-slot not-registered';
            const icon = iconSlot.querySelector('img');
            if (icon) { icon.src = '/ref-assets/Icon Card Verifikasi/Icon NPSN tidak Terdaftar.png'; icon.alt = 'NPSN tidak terdaftar'; }
          }
          if (statusText) { statusText.textContent = 'NPSN Tidak Terdaftar Mohon Periksa Kembali'; statusText.className = 'not-registered'; }
          verifiedSchool = null;
          clearVerificationCards();
          $('#btn-submit-register').classList.add('hidden');
          const message = $('#verify-message');
          message.classList.add('hidden');
          message.textContent = '';
          return;
        }
        throw new Error(data.error || 'Verifikasi gagal');
      }
      const npsnStatus = $('#npsn-status-slot');
      const npsnStatusText = $('#npsn-status-text');
      const registered = Boolean(data.registered);
      if (state.emailResetMode && data.resetMode) {
        if (npsnStatus) npsnStatus.className = 'npsn-status-slot matched';
        if (npsnStatusText) {
          npsnStatusText.textContent = 'Data sekolah ditemukan. Lengkapi data untuk pengajuan reset email.';
          npsnStatusText.className = 'matched';
        }
        verifiedSchool = data.school;
        $('#btn-submit-register').classList.remove('hidden');
        const setField = (sel, val) => { const el = $(sel); if (el) el.value = val || '-'; };
        setField('#v-npsn', data.school.npsn);
        setField('#v-nama', data.school.namaSekolah);
        ['#v-kepala', '#v-nip-kepala', '#v-bendahara', '#v-nip-bendahara'].forEach(sel => setField(sel, ''));
        ['#v-alamat', '#v-kecamatan', '#v-kabkota', '#v-provinsi'].forEach(sel => { const el = $(sel); if (el) el.textContent = '-'; });
        message.classList.add('hidden');
        return;
      }
      if (state.emailResetMode && registered) {
        verifiedSchool = null;
        $('#btn-submit-register').classList.add('hidden');
        clearVerificationCards();
        message.textContent = 'Akun sekolah sudah terdaftar. Data pengajuan tidak dapat diproses melalui formulir ini.';
        message.className = 'login-message error';
        return;
      }
      if (npsnStatus) {
        npsnStatus.className = 'npsn-status-slot ' + (registered ? 'registered' : 'matched');
        const icon = npsnStatus.querySelector('img');
        if (icon) {
          icon.src = '/ref-assets/Icon Card Verifikasi/' + (registered ? 'Akun Terdaftar.png' : 'Data Cocok.png');
          icon.alt = registered ? 'Akun terdaftar' : 'Data cocok';
        }
      }
      if (npsnStatusText) {
        npsnStatusText.textContent = registered ? 'Silahkan Login dengan Akun yang Sudah Terdaftar' : 'Data Terverifikasi Klik Simpan Untuk Login';
        npsnStatusText.className = registered ? 'registered' : 'matched';
      }
      if (data.registered) {
        verifiedSchool = null;
        $('#btn-submit-register').classList.add('hidden');
        clearVerificationCards();
        return;
      }
      $('#btn-submit-register').classList.remove('hidden');
      verifiedSchool = data.school;
      // Isi otomatis semua card dari data DAFTAR SEKOLAH
      const s = data.school;
      const setText = (sel, val) => { const el = $(sel); if (el) el.textContent = val || '-'; };
      const setField = (sel, val) => { const el = $(sel); if (el) el.value = val || '-'; };
      setField('#v-npsn', s.npsn);
      setField('#v-nama', s.namaSekolah);
      setText('#v-alamat', s.alamat);
      setText('#v-kecamatan', s.kecamatan);
      setText('#v-kabkota', '-');
      setText('#v-provinsi', '-');
      const setVal = (sel, val) => { const el = $(sel); if (el) el.value = val || '-'; };
      setVal('#v-kepala', s.kepalaSekolah);
      setVal('#v-nip-kepala', s.nipKepala);
      setVal('#v-bendahara', s.bendahara);
      setVal('#v-nip-bendahara', s.nipBendahara);
      // Data sekolah tampil langsung di card kiri; strip preview/message tidak lagi dipakai.
      $('#school-preview').classList.add('hidden');
      message.classList.add('hidden');
      message.textContent = '';
    } catch (err) { message.textContent = err.message; message.className = 'login-message error'; }
  });
  async function submitEmailReset(school) {
    const message = $('#register-message');
    const newEmail = String($('#reset-new-email')?.value || '').trim();
    if (!newEmail) {
      message.textContent = 'Email baru wajib diisi.';
      message.className = 'login-message error';
      message.classList.remove('hidden');
      return;
    }
    message.classList.remove('hidden');
    message.textContent = 'Mengirim pengajuan reset email...';
    message.className = 'login-message';
    try {
      const res = await fetch('/api/auth/email-reset-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npsn: school.npsn, namaSekolah: school.namaSekolah, newEmail,
          kepalaSekolah: $('#v-kepala').value, nipKepala: $('#v-nip-kepala').value,
          bendahara: $('#v-bendahara').value, nipBendahara: $('#v-nip-bendahara').value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pengajuan gagal');
      message.textContent = data.message || 'Pengajuan berhasil dikirim dan menunggu persetujuan admin.';
      message.className = 'login-message success';
      $('#btn-submit-register').classList.add('hidden');
    } catch (err) {
      message.textContent = err.message;
      message.className = 'login-message error';
    }
  }
  async function submitRegistration() {
    if (!verifiedSchool) return;
    const message = $('#register-message');
    message.classList.remove('hidden');
    const username = $('#v-email').value;
    const password = $('#v-password').value;
    if (!username || !password) {
      message.textContent = 'Email / Username dan Password wajib diisi.';
      message.className = 'login-message error';
      return;
    }
    message.textContent = 'Mendaftarkan akun...';
    message.className = 'login-message';
    /* Kode aktivasi dari Admin Kecamatan (bilah di bawah NPSN). Kalau sah, server
     * langsung membuat akun; kalau kosong, server menjawab 202 (pengajuan). */
    pastikanBilahKodeAktivasi();
    const kodeAktivasiEl = $('#register-kode-aktivasi');
    const kodeAktivasi = kodeAktivasiEl ? String(kodeAktivasiEl.value || '').trim() : '';
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npsn: verifiedSchool.npsn, namaSekolah: verifiedSchool.namaSekolah, username, password,
          kodeAktivasi,
          kepalaSekolah: $('#v-kepala').value, nipKepala: $('#v-nip-kepala').value,
          bendahara: $('#v-bendahara').value, nipBendahara: $('#v-nip-bendahara').value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pendaftaran gagal');
      /* Pendaftaran tidak langsung menjadi akun: Admin Kecamatan harus menyetujui.
       * Server menjawab 202 + kode pengajuan; akun baru dibuat setelah kode persetujuan
       * ditempelkan (lihat submitPersetujuan). */
      if (data.pending) {
        tampilkanPanelPersetujuan(data);
        return;
      }
      try {
        const mauSimpan = $('#simpan-password');
        const aktifSimpan = Boolean(mauSimpan && mauSimpan.checked);
        await fetch('/api/auth/simpan-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ aktif: aktifSimpan, password: $('#login-password').value })
        });
        if (!aktifSimpan) localStorage.removeItem('bosp:lastUser');
      } catch (_) { /* penyimpanan kredensial tidak boleh menggagalkan login */ }
      showLoggedIn(data.user);
      /* Satu kode dipakai sekali (keputusan pemilik 2026-12-12): server sudah
       * mengikat perangkat begitu akun lahir. Kalau pengikatan gagal — misalnya
       * luring — sekolah diberi tahu bahwa kode masih perlu diisi sekali di tab
       * Kirim ke Admin, bukan dibiarkan menebak. */
      const ikatPerangkat = data.perangkat || null;
      if (ikatPerangkat && ikatPerangkat.terikat) {
        toast(ikatPerangkat.status === 'AKTIF'
          ? 'Kode aktivasi sudah masuk dan perangkat ini sudah aktif.'
          : 'Kode aktivasi sudah masuk. Menunggu persetujuan.');
      } else if (ikatPerangkat && ikatPerangkat.alasan) {
        toast('Perangkat belum terikat: ' + ikatPerangkat.alasan + ' Masukkan kode aktivasi sekali di popup peringatan musik.', true);
      }
      await bootApplication(false);
    } catch (err) { message.textContent = err.message; message.className = 'login-message error'; }
  }
  $('#register-form').addEventListener('submit', e => { e.preventDefault(); submitRegistration(); });

  /* ===== Persetujuan pendaftaran oleh Admin Kecamatan =====
   * Panel ini hanya tampil kalau ada pengajuan lokal yang belum diputus. Kode pengajuan
   * dibuat server; halaman hanya menampilkannya supaya bisa dikirim ke Admin Kecamatan. */
  function tampilkanPanelPersetujuan(data) {
    const panel = $('#persetujuan-panel');
    if (!panel) return;
    const isian = $('#kode-pengajuan');
    if (isian) isian.value = data.kodePengajuan || '';
    panel.classList.remove('hidden');
    $('#btn-submit-register')?.classList.add('hidden');
    const message = $('#register-message');
    if (message) {
      message.className = 'login-message';
      message.textContent = 'Pendaftaran diterima. Akun belum aktif sampai Admin Kecamatan memberi kode persetujuan.';
      message.classList.remove('hidden');
    }
    $('#kode-persetujuan')?.focus();
  }
  async function muatPengajuanTertunda() {
    try {
      const res = await fetch('/api/auth/pendaftaran-menunggu');
      const data = await res.json();
      if (data && data.pending) tampilkanPanelPersetujuan(data);
    } catch (_) { /* tanpa jaringan lokal ini tidak terjadi; abaikan */ }
  }
  async function submitPersetujuan() {
    const message = $('#register-message');
    const kode = String($('#kode-persetujuan')?.value || '').trim();
    if (!kode) {
      message.textContent = 'Kode persetujuan belum diisi.';
      message.className = 'login-message error';
      message.classList.remove('hidden');
      return;
    }
    message.classList.remove('hidden');
    message.className = 'login-message';
    message.textContent = 'Memeriksa kode persetujuan...';
    try {
      const res = await fetch('/api/auth/persetujuan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kode persetujuan ditolak.');
      $('#persetujuan-panel')?.classList.add('hidden');
      message.textContent = 'Akun disetujui. Selamat datang!';
      message.className = 'login-message success';
      showLoggedIn(data.user);
      await bootApplication(false);
    } catch (err) {
      message.textContent = err.message;
      message.className = 'login-message error';
    }
  }
  $('#btn-persetujuan')?.addEventListener('click', submitPersetujuan);
  $('#show-register')?.addEventListener('click', () => { setTimeout(muatPengajuanTertunda, 60); });

  /* Mode pendaftaran Google: tampilkan layar verifikasi sekolah dengan email Google */
  async function showGoogleRegisterMode() {
    try {
      const res = await fetch('/api/auth/google-pending');
      const data = await res.json();
      if (!data.pending) {
        const msg = $('#login-message');
        msg.textContent = '';
        msg.className = 'login-message hidden';
        return;
      }
      state.googleEmail = data.email;
      $('#login-screen').classList.add('register-mode');
      $('#login-form').classList.add('hidden');
      $('#show-register').classList.add('hidden');
      $('#register-form').classList.remove('hidden');
      // Form akun: email Google terisi otomatis + password acak (bisa diedit)
      if ($('#v-email')) $('#v-email').value = data.email;
      if ($('#v-password')) $('#v-password').value = randomPassword();
      $('#register-npsn').focus();
    } catch (e) { /* biarkan layar login normal */ }
  }

  /* Selesaikan pendaftaran Google: server simpan email ke DAFTAR SEKOLAH & buat sesi */
  async function googleRegister(school) {
    const message = $('#register-message');
    message.classList.remove('hidden');
    message.textContent = 'Mendaftarkan akun dengan email ' + state.googleEmail + '...';
    message.className = 'login-message';
    try {
      const res = await fetch('/api/auth/google-register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npsn: school.npsn, namaSekolah: school.namaSekolah,
          username: $('#v-email').value || state.googleEmail, password: $('#v-password').value,
          kepalaSekolah: $('#v-kepala').value, nipKepala: $('#v-nip-kepala').value,
          bendahara: $('#v-bendahara').value, nipBendahara: $('#v-nip-bendahara').value
        })
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.akunEmail) throw new Error('Sekolah ini sudah memiliki akun: ' + data.akunEmail + '. Silakan login dengan akun Google tersebut.');
        throw new Error(data.error || 'Pendaftaran gagal');
      }
      const email = data.user.username;
      state.googleEmail = null;
      try {
        const mauSimpan = $('#simpan-password');
        const aktifSimpan = Boolean(mauSimpan && mauSimpan.checked);
        await fetch('/api/auth/simpan-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ aktif: aktifSimpan, password: $('#login-password').value })
        });
        if (!aktifSimpan) localStorage.removeItem('bosp:lastUser');
      } catch (_) { /* penyimpanan kredensial tidak boleh menggagalkan login */ }
      showLoggedIn(data.user);
      await bootApplication(false);
      toast(data.password ? 'Akun terdaftar dengan email Google! Password manual (simpan baik-baik): ' + data.password : 'Selamat datang, ' + email + '!');
    } catch (err) {
      message.textContent = err.message;
      message.className = 'login-message error';
    }
  }
  async function performLogout() {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch (e) { /* session lokal */ }
    state.meta = {};
    state.bku = [];
    state.bhp = [];
    state.arkas = [];
    state.arkasMeta = {};
    state.arkasFile = null;
    state.files = { bku: null, bhp: null, arkas: null };
    localStorage.removeItem(storageKeyFor(state.currentUser));
    localStorage.removeItem(STORAGE_KEY);
    const menu = $('#account-menu');
    if (menu) menu.classList.add('hidden');
    showLoggedOut();
  }
  function handleRegionalSchoolSearchInput(event, target) {
    const value = event.target.value;
    const npsn = resolveRegionalSchoolSearch(value);
    state.selectedHistoryNpsn = npsn;
    state.selectedHistorySchoolName = npsn ? (state.regionalSyncedSchools.find(s => String(s.npsn) === String(npsn))?.nama || value) : value;
      state.regionalSelectedNpsn = npsn;
      const schools = regionalSchoolList();
      state.regionalSchoolIndex = Math.max(0, schools.findIndex(s => String(s.npsn) === String(npsn)));
    if (target === 'editor' && state.current === 'rincian-barang') {
      // PERSEDIAAN admin: kolom cari di kepala halaman juga berpindah sekolah.
      showEditorLoading('rincian-barang');
      Promise.resolve(loadRegionalEditorDataset('rincian-barang')).then(() => loadRincianBarangEditor());
    } else if (target === 'editor' && (state.current === 'bku' || state.current === 'bhp')) loadRegionalEditorDataset(state.current);
    else loadSheetView();
  }
  $('#regional-school-select')?.addEventListener('input', event => handleRegionalSchoolSearchInput(event, 'view'));
  $('#editor-regional-school-select')?.addEventListener('input', event => handleRegionalSchoolSearchInput(event, 'editor'));
  $('#topbar-exit')?.addEventListener('click', () => window.bospDesktop?.tutup());
  // Tautan logout lama tetap mendukung konfirmasi/tab yang sudah ada; submenu Keluar
  // yang baru langsung memakai performLogout tanpa membuka panel Pengaturan.
  $('#settings-logout')?.addEventListener('click', event => {
    event.preventDefault();
    performLogout();
  });
  $('#account-logout')?.addEventListener('click', performLogout);

  // Modal Pengaturan Akun ditempatkan di document.body agar tidak terkurung oleh
  // panel Pengaturan yang tersembunyi. Isi form dan kontrol sesi tetap elemen yang sama.
  const accountSettingsModal = $('#account-settings-modal');
  if (accountSettingsModal && accountSettingsModal.parentElement !== document.body) {
    document.body.appendChild(accountSettingsModal);
  }
  function tutupMenuPengaturanSidebar() {
    const group = $('#nav-group-settings');
    if (group) group.hidden = true;
    document.querySelector('[data-nav-toggle="settings"]')?.setAttribute('aria-expanded', 'false');
  }
  function bukaPengaturanAkunPopup() {
    if (!state.currentUser || !(isAdminUser(state.currentUser) || isSchoolRole(state.currentUser))) return;
    tutupMenuPengaturanSidebar();
    accountSettingsModal?.classList.remove('hidden');
    if (isAdminUser(state.currentUser)) kontrolSesiBuka();
  }
  function tutupPengaturanAkunPopup() {
    accountSettingsModal?.classList.add('hidden');
    kontrolSesiTutup();
  }
  $('#settings-account-open')?.addEventListener('click', bukaPengaturanAkunPopup);
  $('#account-settings-close')?.addEventListener('click', tutupPengaturanAkunPopup);
  accountSettingsModal?.querySelector('.account-settings-card')?.addEventListener('click', event => event.stopPropagation());
  accountSettingsModal?.addEventListener('click', event => {
    if (event.target === accountSettingsModal) tutupPengaturanAkunPopup();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && accountSettingsModal && !accountSettingsModal.classList.contains('hidden')) tutupPengaturanAkunPopup();
  });
  $('#settings-logout-open')?.addEventListener('click', event => {
    event.preventDefault();
    tutupMenuPengaturanSidebar();
    performLogout();
  });
  $('#settings-school-profile-open')?.addEventListener('click', () => {
    tutupMenuPengaturanSidebar();
    if (!isSchoolRole(state.currentUser)) return;
    if (typeof openSchoolProfileFromSettings === 'function') openSchoolProfileFromSettings();
  });
  $('#settings-pro-open')?.addEventListener('click', () => {
    tutupMenuPengaturanSidebar();
    if (isSchoolRole(state.currentUser)) openProPlans();
  });

  $('#settings-pro-manage')?.addEventListener('click', () => openProPlans());
  const PENGATURAN_SUBMENU = new Set(['account', 'profile', 'pro', 'logout']);
  function pilihTabPengaturan(nama) {
    const panel = $('#panel-settings');
    if (PENGATURAN_SUBMENU.has(nama)) {
      const item = document.getElementById(({ account: 'settings-account-open', profile: 'settings-school-profile-open', pro: 'settings-pro-open', logout: 'settings-logout-open' })[nama]);
      if (!panel || !item || item.classList.contains('hidden')) return false;
      const group = $('#nav-group-settings');
      if (nama === 'profile') {
        bukaPanelPengaturan();
        group.hidden = true;
        document.querySelector('[data-nav-toggle="settings"]')?.setAttribute('aria-expanded', 'false');
        if (typeof openSchoolProfileFromSettings === 'function') openSchoolProfileFromSettings();
        return true;
      }
      bukaPanelPengaturan();
      panel.classList.add('settings-subview');
      $$('.spanel').forEach(section => section.classList.toggle('active', section.id === 'stab-' + nama));
      document.querySelectorAll('.sidebar-settings .nav-group-items .nav-item').forEach(button => button.classList.toggle('active', button === item));
      if (nama === 'account' && isAdminUser(state.currentUser)) kontrolSesiBuka();
      else kontrolSesiTutup();
      if (nama === 'pro' && isSchoolRole(state.currentUser)) proSegarkanLencana();
      return true;
    }
    const tombol = document.querySelector(`.tab[data-stab="${nama}"]`);
    if (!tombol || tombol.classList.contains('hidden')) return false;
    panel?.classList.remove('settings-subview');
    $$('.spanel').forEach(section => section.classList.remove('active'));
    tombol.click();
    return true;
  }
  function bukaPanelPengaturan() {
    $('#panel-settings')?.classList.remove('hidden');
    $('#panel-settings')?.classList.add('active');
    document.querySelectorAll('.panel').forEach(panel => {
      if (panel.id !== 'panel-settings') panel.classList.remove('active');
    });
    document.body.dataset.module = 'pengaturan';
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector('[data-nav-toggle="settings"]')?.classList.add('active');
    const group = $('#nav-group-settings');
    if (group) group.hidden = true;
    document.querySelector('[data-nav-toggle="settings"]')?.setAttribute('aria-expanded', 'false');
  }
  $('#settings-template-open')?.addEventListener('click', () => {
    if (!state.currentUser || (!isAdminUser(state.currentUser) && !(Boolean(window.bospDesktop) && isSchoolRole(state.currentUser)))) return;
    tutupMenuPengaturanSidebar();
    openTemplateUploadModal();
  });
  /* ========== DIALOG PEMBARUAN DI DALAM HALAMAN ==========
   * Dulu "Pembaruan tersedia" memakai kotak bawaan Windows: putih polos, tidak ikut
   * tema, dan catatan rilisnya tampil mentah ("# v3.0.20", "**tebal**"). Sekarang
   * pertanyaannya datang dari main.js lewat preload dan dirender sebagai modal yang
   * memakai kelas CSS yang sama dengan popup lain (.history-modal + kartu + tombol
   * btn-blue/btn-outline). index.html & style.css tetap tidak disentuh (zona beku).
   *
   * Catatan dari server sudah diurai (lib/catatan-rilis.js) menjadi judul/butir/paragraf,
   * jadi di sini tinggal menata — tidak ada markdown yang ditampilkan apa adanya. */
  let pembaruanJawab = null;

  /* Gaya khusus jendela pembaruan, ditulis di sini karena public/style.css
   * termasuk zona beku. Semua aturan dibatasi dengan #pembaruan-dialog supaya
   * popup lain yang memakai .history-modal tidak ikut berubah.
   *
   * Kenapa perlu (laporan pemilik 2026-12-14: "tombolnya kepotong"): kartu modal
   * dibatasi max-height:calc(100vh - 110px) DAN overflow:hidden, sedangkan isinya
   * (.history-modal-body) punya max-height:calc(100vh - 190px) sendiri. Judul
   * (±76px) + isi (100vh−190px) + baris tombol (±54px) melebihi tinggi kartu,
   * jadi bagian paling bawah — baris tombol — dipotong. Di sini kartu dijadikan
   * kolom flex: hanya isi yang mengecil dan bergulir, tombol selalu terlihat. */
  function pasangGayaPembaruan() {
    if (document.getElementById('pembaruan-gaya')) return;
    const gaya = document.createElement('style');
    gaya.id = 'pembaruan-gaya';
    gaya.textContent = [
      '#pembaruan-dialog .history-modal-card{display:flex;flex-direction:column;}',
      '#pembaruan-dialog .history-modal-head{flex:0 0 auto;}',
      '#pembaruan-dialog .history-modal-body{flex:1 1 auto;min-height:0;max-height:none;}',
      '#pembaruan-dialog #pembaruan-aksi{flex:0 0 auto;margin-top:0;align-content:start;}',
      '#pembaruan-dialog #pembaruan-aksi button{min-height:38px;padding:8px 12px;}',
      /* Catatan rilis: dulu satu blok teks tanpa jarak karena butir memakai <ul>
       * bawaan yang kehilangan gaya daftar di aplikasi. */
      '#pembaruan-dialog .pembaruan-butir{margin:0;padding-left:20px;list-style:disc outside;display:grid;gap:7px;}',
      '#pembaruan-dialog .pembaruan-butir li{margin:0;line-height:1.55;}',
      '#pembaruan-dialog .history-modal-body p{margin:0;line-height:1.55;}',
      '#pembaruan-dialog .pembaruan-bagian{display:grid;gap:8px;}',
      '#pembaruan-dialog .pembaruan-bagian + .pembaruan-bagian{margin-top:14px;}',
      '#pembaruan-dialog .pembaruan-bagian h4{margin:0;font-size:13px;line-height:1.4;color:#173b78;}',
      'body[data-theme="dark"] #pembaruan-dialog .pembaruan-bagian h4{color:#9dc8ff;}'
    ].join('');
    /* document.head bisa tidak ada pada DOM tiruan di uji; jatuh ke body. */
    const induk = document.head || document.body;
    if (induk && typeof induk.appendChild === 'function') induk.appendChild(gaya);
  }

  function pastikanDialogPembaruan() {
    if (document.getElementById('pembaruan-dialog')) return;
    pasangGayaPembaruan();
    const modal = document.createElement('div');
    modal.id = 'pembaruan-dialog';
    modal.className = 'history-modal centered-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'pembaruan-judul');
    modal.innerHTML = `
      <div class="history-modal-card">
        <div class="history-modal-head">
          <div>
            <h3 id="pembaruan-judul">Pembaruan</h3>
            <p id="pembaruan-pesan"></p>
          </div>
          <button class="history-close" id="pembaruan-tutup" type="button" aria-label="Tutup">×</button>
        </div>
        <div class="history-modal-body" id="pembaruan-isi"></div>
        <div class="admin-export-actions" id="pembaruan-aksi" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));padding:0 18px 18px;"></div>
      </div>`;
    document.body.appendChild(modal);
    document.getElementById('pembaruan-tutup')?.addEventListener('click', () => jawabPembaruan(-1));
  }

  function tutupDialogPembaruan(pilihan) {
    const modal = document.getElementById('pembaruan-dialog');
    modal?.classList.add('hidden');
    const kirim = pembaruanJawab;
    pembaruanJawab = null;
    if (typeof kirim === 'function') kirim(pilihan);
  }

  function jawabPembaruan(pilihan) {
    tutupDialogPembaruan(pilihan);
  }

  function renderIsiPembaruan(data) {
    const isi = document.getElementById('pembaruan-isi');
    if (!isi) return;
    const catatan = data.catatan || null;
    const daftarButir = daftar => '<ul class="pembaruan-butir">'
      + daftar.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>';
    const daftarParagraf = daftar => daftar.map(p => '<p>' + esc(p) + '</p>').join('');
    const bagian = [];

    /* Sub-judul catatan rilis ("## Kode aktivasi", …) dulu hilang sama sekali:
     * lib/catatan-rilis.js hanya menyimpan heading pertama sebagai judul, jadi
     * isinya tampil sebagai satu dinding teks. Sekarang tiap bagian dirender
     * dengan sub-judulnya sendiri. */
    const daftarBagian = catatan && Array.isArray(catatan.bagian)
      ? catatan.bagian.filter(b => b && ((Array.isArray(b.butir) && b.butir.length)
        || (Array.isArray(b.paragraf) && b.paragraf.length)))
      : [];
    if (daftarBagian.length) {
      daftarBagian.forEach(b => {
        const sub = (b.judul ? '<h4>' + esc(b.judul) + '</h4>' : '')
          + (b.butir.length ? daftarButir(b.butir) : '')
          + (b.paragraf.length ? daftarParagraf(b.paragraf) : '');
        bagian.push('<div class="pembaruan-bagian">' + sub + '</div>');
      });
    } else {
      if (catatan && Array.isArray(catatan.butir) && catatan.butir.length) bagian.push(daftarButir(catatan.butir));
      if (catatan && Array.isArray(catatan.paragraf) && catatan.paragraf.length) bagian.push(daftarParagraf(catatan.paragraf));
    }
    /* Judul catatan rilis tidak diulang: sudah menjadi judul modal + baris pesan. */
    isi.innerHTML = bagian.join('') || '<p>Tidak ada rincian.</p>';
  }

  function tayangkanDialogPembaruan(data) {
    pastikanDialogPembaruan();
    const modal = document.getElementById('pembaruan-dialog');
    if (!modal) return Promise.resolve(-1);
    document.getElementById('pembaruan-judul').textContent = data.judul || 'Pembaruan';
    document.getElementById('pembaruan-pesan').textContent = data.pesan || '';
    renderIsiPembaruan(data);
    const aksi = document.getElementById('pembaruan-aksi');
    aksi.innerHTML = '';
    (data.tombol || ['OK']).forEach((label, i) => {
      const tombol = document.createElement('button');
      tombol.type = 'button';
      tombol.className = i === (Number(data.bawaan) || 0) ? 'btn-blue' : 'btn-outline';
      tombol.textContent = label;
      tombol.addEventListener('click', () => jawabPembaruan(i));
      aksi.appendChild(tombol);
    });
    modal.classList.remove('hidden');
    return new Promise(resolve => { pembaruanJawab = resolve; });
  }

  function pasangDialogPembaruan() {
    if (!window.bospDesktop || typeof window.bospDesktop.onTanyaPembaruan !== 'function') return;
    window.bospDesktop.onTanyaPembaruan(async data => {
      if (!data || !data.id) return;
      const pilihan = await tayangkanDialogPembaruan(data);
      /* -1 (tombol ×) dianggap tombol batal, bukan "setuju". */
      const akhir = pilihan < 0 ? Number(data.batal != null ? data.batal : 0) : pilihan;
      window.bospDesktop.jawabPembaruan({ id: data.id, pilihan: akhir });
    });
  }
  pasangDialogPembaruan();

  $('#settings-update-open')?.addEventListener('click', async () => {
    tutupMenuPengaturanSidebar();
    if (!window.bospDesktop || typeof window.bospDesktop.cekPembaruan !== 'function') {
      toast('Cek update hanya tersedia pada aplikasi desktop.', true);
      return;
    }
    const button = $('#settings-update-open');
    if (button) button.disabled = true;
    try { await window.bospDesktop.cekPembaruan(); }
    catch (error) { toast('Cek pembaruan gagal: ' + error.message, true); }
    finally { if (button) button.disabled = false; }
  });
  $('#admin-change-password')?.addEventListener('click', async () => {
    const message = $('#admin-account-message');
    message.classList.remove('hidden'); message.textContent = 'Menyimpan password...'; message.className = 'login-message';
    const res = await fetch('/api/admin/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: $('#admin-current-password').value, newPassword: $('#admin-new-password').value }) });
    const data = await res.json(); message.textContent = data.message || data.error || 'Selesai'; message.className = res.ok ? 'login-message success' : 'login-message error';
  });
  $('#admin-link-google')?.addEventListener('click', () => { window.location.href = '/auth/google'; });
  $$('.account-password-toggle').forEach(btn => btn.addEventListener('click', () => {
    const input = $('#' + btn.dataset.target);
    if (!input) return;
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    btn.innerHTML = visible
      ? '<svg class="settings-inline-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
      : '<svg class="settings-inline-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a14.8 14.8 0 0 1-3 3.8M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6"/></svg>';
    btn.setAttribute('aria-label', visible ? 'Tampilkan password' : 'Sembunyikan password');
  }));

  /* ========== KONTROL SESI (tampilan saja) ==========
   * Bagian PENGATURAN AKUN yang mendaftar perangkat yang sedang memakai akun, bisa
   * dimuat ulang, dan bisa dicabut satu per satu. Isinya HANYA metadata aman: tidak
   * pernah ada token sesi, kata sandi, atau alamat IP yang dirender.
   *
   * Rute backend:
   *   GET  /api/admin/sessions
   *        → 200 { sessions: [{ id, username, role, npsp, namaSekolah,
   *                             createdAt, lastActivity, expiresAt, current }] }
   *   POST /api/admin/sessions/revoke dengan body { id }
   * Jawaban 404/501 diperlakukan sebagai "belum tersedia" (bukan galat pengguna),
   * sehingga UI tetap jujur bila frontend berjalan terhadap server lama.
   *
   * Polling dibuat terisolasi: satu timer, hanya hidup selama panel PENGATURAN AKUN
   * terbuka dan tab peramban terlihat; 401 hanya menampilkan tawaran masuk ulang,
   * tidak pernah memaksa logout sendiri.
   */
  const KONTROL_SESI_URL = '/api/admin/sessions';
  const KONTROL_SESI_POLL_MS = 60000;
  let kontrolSesiTimer = null;
  let kontrolSesiSerial = 0;
  let kontrolSesiSibuk = false;

  function kontrolSesiPanel() {
    return document.getElementById('panel-admin-account');
  }
  function kontrolSesiTerbuka() {
    const panel = kontrolSesiPanel();
    const modal = document.getElementById('account-settings-modal');
    return Boolean(panel && modal && !modal.classList.contains('hidden')
      && !panel.classList.contains('hidden'));
  }
  function kontrolSesiWaktu(nilai) {
    const ms = typeof nilai === 'number' ? nilai : Date.parse(String(nilai || ''));
    if (!Number.isFinite(ms)) return '—';
    try {
      return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ms));
    } catch (_) {
      return new Date(ms).toLocaleString('id-ID');
    }
  }
  // Email/nama akun disamarkan: cukup untuk dikenali pemiliknya, tidak untuk dipanen.
  function kontrolSesiAkun(nilai) {
    const teks = String(nilai || '').trim();
    if (!teks) return 'Akun ini';
    const at = teks.indexOf('@');
    if (at > 0) return `${teks.slice(0, Math.min(2, at))}***${teks.slice(at)}`;
    return teks.length <= 3 ? teks : `${teks.slice(0, 2)}***`;
  }
  function kontrolSesiPerangkat(nilai) {
    const teks = String(nilai || '').trim();
    if (!teks) return 'Perangkat tidak dikenal';
    // Server boleh mengirim label siap pakai; hanya uraian user-agent yang diringkas.
    if (!/mozilla|applewebkit|windows nt|android|iphone/i.test(teks) || teks.length < 40) return teks.slice(0, 60);
    const browser = /Edg\//.test(teks) ? 'Edge'
      : /OPR\//.test(teks) ? 'Opera'
      : /Chrome\//.test(teks) ? 'Chrome'
      : /Firefox\//.test(teks) ? 'Firefox'
      : /Safari\//.test(teks) ? 'Safari'
      : 'Peramban';
    const os = /Windows/.test(teks) ? 'Windows'
      : /Android/.test(teks) ? 'Android'
      : /iPhone|iPad|iOS/.test(teks) ? 'iOS'
      : /Mac OS X/.test(teks) ? 'macOS'
      : /Linux/.test(teks) ? 'Linux'
      : '';
    return os ? `${browser} · ${os}` : browser;
  }
  function kontrolSesiNormalisasi(butir) {
    const row = butir && typeof butir === 'object' ? butir : {};
    return {
      id: String(row.id || row.sessionId || row.sid || '').trim(),
      akun: row.label || row.account || row.email || row.username || row.nama || '',
      role: String(row.role || '').trim(),
      perangkat: row.device || row.userAgent || row.agent || '',
      sekolah: row.namaSekolah || row.schoolName || row.sekolah || '',
      npsn: row.npsn || '',
      wilayah: [row.kecamatan, row.kabupaten].filter(Boolean).join(' · '),
      mulai: row.createdAt || row.created_at || row.startedAt || '',
      terakhir: row.lastActivity || row.lastSeenAt || row.last_seen_at || row.lastActiveAt || row.updatedAt || '',
      berakhir: row.expiresAt || row.expires_at || row.expiry || '',
      sekarang: Boolean(row.current || row.isCurrent || row.thisDevice)
    };
  }
  function kontrolSesiStatus(teks) {
    const el = document.getElementById('session-control-status');
    if (el) el.textContent = teks;
  }
  function kontrolSesiCatatan(teks, jenis) {
    const el = document.getElementById('session-control-note');
    if (!el) return;
    el.className = 'session-control-note' + (teks ? ` ${jenis || ''}`.trimEnd() : ' hidden');
    if (!teks) { el.textContent = ''; return; }
    el.textContent = teks;
  }
  function kontrolSesiRender(daftar) {
    const list = document.getElementById('session-control-list');
    const count = document.getElementById('session-control-count');
    if (!list) return;
    if (count) count.textContent = `${daftar.length} akun`;
    if (!daftar.length) {
      list.innerHTML = '<li class="session-control-empty">Tidak ada akun aktif pada wilayah Anda.</li>';
      return;
    }
    list.innerHTML = daftar.map(item => {
      const akun = kontrolSesiAkun(item.akun);
      const lokasi = [item.sekolah, item.npsn ? `NPSN ${item.npsn}` : '', item.wilayah].filter(Boolean).join(' · ');
      const judul = [
        `<b>${esc(akun)}</b>`,
        item.role ? `<span class="session-control-badge">${esc(item.role)}</span>` : '',
        item.sekarang ? '<span class="session-control-badge current">Perangkat ini</span>' : '<span class="session-control-badge other">Perangkat lain</span>'
      ].join('');
      const meta = [
        lokasi ? `<span class="session-control-account-location">${esc(lokasi)}</span>` : '',
        `<span>Perangkat: ${esc(kontrolSesiPerangkat(item.perangkat))}</span>`,
        `<span>Aktif terakhir: ${esc(kontrolSesiWaktu(item.terakhir))}</span>`,
        `<span>Session berakhir: ${esc(kontrolSesiWaktu(item.berakhir))}</span>`
      ].filter(Boolean).join('');
      const label = akun;
      return '<li class="session-control-row">'
        + '<div class="session-control-account"><div class="session-control-title"><svg class="ico-sm"><use href="#i-lock"/></svg>' + judul + '</div>'
        + `<div class="session-control-meta">${meta}</div></div>`
        + `<button type="button" class="session-control-revoke" data-session-revoke="${escAttr(item.id)}"`
        + ` data-session-current="${item.sekarang ? '1' : '0'}" data-session-label="${escAttr(label)}"`
        + (item.id ? '' : ' disabled')
        + ` aria-label="Cabut sesi akun ${escAttr(label)}"><svg class="ico-sm"><use href="#i-trash"/></svg>Cabut sesi ini</button>`
        + '</li>';
    }).join('');
  }
  function kontrolSesiHentikanPolling() {
    if (kontrolSesiTimer) { clearInterval(kontrolSesiTimer); kontrolSesiTimer = null; }
  }
  function kontrolSesiMulaiPolling() {
    kontrolSesiHentikanPolling();
    kontrolSesiTimer = setInterval(() => {
      if (document.hidden) return;
      if (!kontrolSesiTerbuka()) { kontrolSesiHentikanPolling(); return; }
      kontrolSesiMuat(false);
    }, KONTROL_SESI_POLL_MS);
  }
  async function kontrolSesiMuat(tampilkanMemuat) {
    const list = document.getElementById('session-control-list');
    if (!list) return;
    const serial = ++kontrolSesiSerial;
    kontrolSesiCatatan('');
    if (tampilkanMemuat) {
      kontrolSesiStatus('Memuat sesi…');
      list.innerHTML = '<li class="session-control-loading">Memuat sesi…</li>';
    }
    try {
      const res = await fetch(KONTROL_SESI_URL, { headers: { Accept: 'application/json' } });
      if (serial !== kontrolSesiSerial) return;
      if (res.status === 401) {
        kontrolSesiHentikanPolling();
        kontrolSesiStatus('Sesi login tidak sah.');
        list.innerHTML = '<li class="session-control-empty">Tidak ada data sesi.</li>';
        kontrolSesiCatatan('Sesi login berakhir. Muat ulang halaman untuk masuk kembali.', 'error');
        return;
      }
      if (res.status === 404 || res.status === 501) {
        kontrolSesiHentikanPolling();
        kontrolSesiStatus('Belum tersedia.');
        list.innerHTML = '<li class="session-control-empty">Kontrol sesi belum tersedia di server ini.</li>';
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (serial !== kontrolSesiSerial) return;
      const sumber = Array.isArray(data.sessions) ? data.sessions
        : Array.isArray(data.items) ? data.items
        : Array.isArray(data) ? data : [];
      const daftar = sumber.map(kontrolSesiNormalisasi);
      kontrolSesiRender(daftar);
      kontrolSesiStatus(`Daftar akun diperbarui ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`);
    } catch (e) {
      if (serial !== kontrolSesiSerial) return;
      kontrolSesiStatus('Gagal memuat.');
      kontrolSesiCatatan('Daftar sesi tidak dapat dimuat. Coba lagi sebentar lagi.', 'error');
    }
  }
  async function kontrolSesiCabut(id, label, sekarang) {
    if (!id || kontrolSesiSibuk) return;
    const tanya = sekarang
      ? 'Cabut sesi perangkat ini? Anda akan langsung keluar dari akun ini.'
      : `Cabut sesi ${label}? Perangkat tersebut akan langsung keluar dan harus masuk ulang.`;
    if (!window.confirm(tanya)) return;
    kontrolSesiSibuk = true;
    const tombol = document.querySelector(`[data-session-revoke="${String(id).replace(/["\\]/g, '\\$&')}"]`);
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Mencabut…'; }
    kontrolSesiCatatan('');
    try {
      const res = await fetch(`${KONTROL_SESI_URL}/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ id })
      });
      if (!res.ok) {
        if (res.status === 401) {
          kontrolSesiCatatan('Sesi login berakhir. Muat ulang halaman untuk masuk kembali.', 'error');
        } else if (res.status === 404 || res.status === 501) {
          kontrolSesiCatatan('Pencabutan sesi belum tersedia di server ini.', 'error');
        } else {
          kontrolSesiCatatan('Sesi gagal dicabut. Coba lagi.', 'error');
        }
        return;
      }
      toast(sekarang ? 'Sesi perangkat ini dicabut. Silakan masuk ulang.' : 'Sesi berhasil dicabut.');
      if (sekarang) { showLoggedOut(); return; }
      await kontrolSesiMuat(true);
    } catch (e) {
      kontrolSesiCatatan('Sesi gagal dicabut. Periksa koneksi lalu coba lagi.', 'error');
    } finally {
      kontrolSesiSibuk = false;
      if (tombol && tombol.isConnected) tombol.disabled = false;
    }
  }
  function kontrolSesiBuka() {
    const bagian = document.getElementById('session-control');
    if (!bagian) return;
    // Endpoint /api/admin/sessions khusus admin; akun sekolah tidak diberi bagian ini.
    const admin = isAdminUser(state.currentUser);
    bagian.classList.toggle('hidden', !admin);
    if (!admin) { kontrolSesiHentikanPolling(); return; }
    if (!kontrolSesiTerbuka()) { kontrolSesiHentikanPolling(); return; }
    kontrolSesiMuat(true);
    kontrolSesiMulaiPolling();
  }
  function kontrolSesiTutup() {
    kontrolSesiHentikanPolling();
  }
  document.getElementById('session-control-refresh')?.addEventListener('click', () => kontrolSesiMuat(true));
  document.getElementById('session-control-list')?.addEventListener('click', event => {
    const tombol = event.target.closest('[data-session-revoke]');
    if (!tombol || tombol.disabled) return;
    kontrolSesiCabut(tombol.dataset.sessionRevoke, tombol.dataset.sessionLabel || 'ini', tombol.dataset.sessionCurrent === '1');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { kontrolSesiHentikanPolling(); return; }
    if (!kontrolSesiTerbuka() || !isAdminUser(state.currentUser)) return;
    kontrolSesiMuat(false);
    kontrolSesiMulaiPolling();
  });

  /* ---------- Paket PRO (permintaan pemilik 2026-09-22) ----------
   * Pemilik: "ubah menjadi 1 tahun saja tidak menampilkan free dan bulanan ... jangan
   * menampilkan modal kaya yang sekarang ... langsung menampilkan ke pemilihan pembayaran
   * langsung dengan detail fitur fitur yang bisa diaksesnya" — dan "user tidak kemana mana
   * lagi, hanya disitu saja semuanya".
   *
   * Karena itu:
   *   - HANYA satu paket: PRO 12 bulan. Kartu FREE dan PRO Bulanan TIDAK ditampilkan lagi.
   *   - ANGKA TIDAK ditulis ulang di sini. Semuanya diambil dari GET /api/pro/info, yang
   *     membacanya dari lib/pro-pricing.js. Satu sumber angka, tidak bisa saling menyimpang.
   *   - Daftar bank & QRIS muncul dari jendela Midtrans (Snap) yang terbuka DI ATAS halaman
   *     ini, jadi sekolah tidak berpindah halaman dan tidak kehilangan tempatnya.
   *   - TIDAK ADA tombol bayar palsu: bila server belum siap (kunci Midtrans belum ada),
   *     tombolnya diganti keterangan jujur, bukan dipalsukan bisa diklik.
   *   - Batas FREE tetap berlaku di belakang layar (lib/lifetime-quota-contract.js): kartunya
   *     tidak ditampilkan, tetapi aturan jatahnya tidak diubah sama sekali di sini.
   */
  function rpAja(n) {
    return 'Rp' + Number(n || 0).toLocaleString('id-ID');
  }

  function installProPlansStyles() {
    if (document.getElementById('bosp-pro-plans-style')) return;
    const style = document.createElement('style');
    style.id = 'bosp-pro-plans-style';
    // Bentuk kartu mengikuti kartu sesi verifikasi (public/style.css) supaya kesan 3D-nya
    // sama; public/style.css TIDAK disentuh. Tinggi kartu disamakan dengan panel PENGATURAN
    // AKUN (679px, terukur di docs/tests/evidence/shots/step7/eyes-chain.json).
    /* Riwayat: 2026-12-02 popup dibuat DUA kolom (kiri "Keterangan paket", kanan
     * "Pilih metode pembayaran" + "Aktivasi dengan kode dari admin"), lalu kartu no. 1
     * dihapus pada 2026-12-04 atas arahan pemilik. Yang tersisa kartu no. 2 dan no. 3
     * bertumpuk, jadi modal dipersempit — 1060px menyisakan ruang kosong di kanan-kiri. */
    style.textContent = '#pro-plans-modal .history-modal-card{width:min(780px,calc(100vw - 32px))}'
      /* Tinggi TIDAK lagi dipaku 679px seperti panel Pengaturan Akun. Dengan dua kartu,
       * kolom kanan memuat kotak pembayaran + kotak aktivasi bertumpuk, jadi tingginya
       * ditentukan isi — kalau dipaku, tombol "Aktifkan PRO" jatuh di bawah lipatan
       * (terukur 2026-12-02: isi 738px vs ruang 604px). Batas atas tetap layar. */
      + '#pro-plans-modal .history-modal-card{height:auto;max-height:calc(100vh - 24px)}'
      /* Tanpa kolom harga: satu kolom saja, jadi kartu tidak perlu lebar/tinggi penuh. */
      + '#pro-plans-modal.pro-satu-kolom .history-modal-card{width:min(560px,calc(100vw - 32px));height:auto;max-height:calc(100vh - 44px)}'
      + '#pro-plans-modal.pro-satu-kolom .history-modal-body{max-height:calc(100vh - 150px)}'
      + '.modal-tengah{align-items:center;justify-content:center;padding:12px}'
      + '.modal-tengah .history-modal-card{height:679px;max-height:calc(100vh - 44px);display:flex;flex-direction:column}'
      + '.modal-tengah .history-modal-head{flex:0 0 auto}'
      + '.modal-tengah .history-modal-body{flex:1 1 auto;min-height:0;max-height:none;overflow:auto;display:flex;flex-direction:column}'
      /* Dua kartu: kiri keterangan paket, kanan tumpukan bayar + aktivasi.
       * Lebar kolom kiri sedikit lebih besar karena berisi rincian harga dan daftar isi paket.
       * align-items:stretch (bukan start) supaya KEDUA kolom berakhir di garis bawah yang sama —
       * dengan start, kartu kiri berhenti lebih pendek dan tepi bawahnya jadi bergerigi. */
      /* Satu kolom: kartu no. 2 (pembayaran) dan no. 3 (aktivasi kode) bertumpuk. */
      + '.pro-produk{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:stretch}'
      /* Isi kartu kiri yang lebih pendek mengisi sisa tinggi. space-between (bukan center):
       * rincian harga menempel di DASAR kartu — seperti gambar acuan pemilik — sehingga sisa
       * tinggi tersebar jadi jarak antar bagian, bukan pita kosong di bawah "Total dibayar". */
      /* flex-start (bukan space-between): setelah catatan pindah ke kartu kanan, kolom KANAN
       * yang jadi penentu tinggi baris, sehingga space-between menyebar sisa ruang ke SETIAP
       * celah dan terbaca sebagai pita kosong. Dengan flex-start isi menempel atas, dan sisa
       * ruang dikumpulkan di SATU tempat: di atas garis "Harga paket" (margin-top:auto). */
      + '#pro-kolom-keterangan .pro-kartu{flex:1 1 auto;justify-content:flex-start}'
      + '#pro-kolom-keterangan .pro-rinci{margin-top:auto}'
      /* Keterangan pesanan (banner status + catatan) tidak lagi menumpuk di dalam kartu kanan,
       * karena tinggi banner bergantung panjang nomor pesanan dan membuat kolom kanan melar
       * sendirian. Letaknya di bawah kedua kartu, selebar modal. */
      + '.pro-bawah{grid-column:1 / -1;display:flex;flex-direction:column;gap:8px;min-width:0}'
      + '.pro-kolom{display:flex;flex-direction:column;gap:8px;min-width:0;border:1px solid #d9e6f6;border-radius:16px;padding:12px 14px;background:linear-gradient(180deg,#fbfdff,#f4f9ff)}'
    /* Pesan hasil "Cek status" harus terbaca, bukan catatan abu-abu kecil di dasar kolom. */
    + '.pro-catatan.tampil{background:#eef4ff;border:1px solid #cfe0f7;border-radius:10px;padding:9px 11px;font-size:12.5px;line-height:1.45;color:#16264c}'
    + 'body[data-theme="dark"] .pro-catatan.tampil{background:#152340;border-color:#2a3d5e;color:#dbe7fb}'
      + '.pro-kolom-judul{display:flex;align-items:center;gap:9px;margin:0;font-size:17px;font-weight:800;color:#16264c;letter-spacing:-.01em}'
      + '.pro-kolom-judul .nomor{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:linear-gradient(150deg,#4aa8ff,#125bd3);color:#fff;font-size:12.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center}'
      + '.pro-kolom-judul svg{width:19px;height:19px;color:#125bd3}'
      + 'body[data-theme="dark"] .pro-kolom{border-color:#2a3d5e;background:linear-gradient(180deg,#152340,#111c33)}'
      + 'body[data-theme="dark"] .pro-kolom-judul{color:#eef4ff}'
      /* Di layar sempit dua kolom tidak terbaca: menumpuk jadi satu kolom. */
      + '@media (max-width:920px){.pro-produk{grid-template-columns:minmax(0,1fr)}}'
      + '.pro-kartu{border:1px solid #d7e4f7;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:9px;background:linear-gradient(158deg,#f8fbff 0%,#e9f1ff 100%);box-shadow:0 10px 20px -12px rgba(29,52,89,.28)}'
      + '.pro-tanda{display:inline-flex;align-items:center;gap:9px;align-self:flex-start;font-size:15px;font-weight:800;color:#0b5c2e;background:#e7f6ec;border:1px solid #bfe6cd;border-radius:999px;padding:7px 15px}'
      + '.pro-tanda .bulat{width:19px;height:19px;border-radius:50%;background:#16a34a;color:#fff;display:inline-flex;align-items:center;justify-content:center}'
      + '.pro-tanda svg{width:12px;height:12px}'
      + '.pro-nama-paket{font-size:24px;font-weight:800;color:#16264c;letter-spacing:-.01em}'
      + '.pro-harga{display:block;font-size:68px;font-weight:800;color:#125bd3;line-height:1.02;letter-spacing:-.025em}'
      + '.pro-satuan{display:block;color:#5b6b86;font-size:16.5px;font-weight:600;margin-top:4px}'
      + '.pro-setara{display:inline-block;margin-top:8px;background:#dfeaff;color:#125bd3;border-radius:8px;padding:7px 14px;font-size:15.5px;font-weight:800}'
      + '.pro-punya{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:13px;font-size:15.5px;color:#4a5875;line-height:1.4}'
      + '.pro-punya li{display:flex;gap:10px;align-items:flex-start}'
      + '.pro-punya .bulat{flex:0 0 auto;width:23px;height:23px;border-radius:50%;background:#125bd3;color:#fff;display:inline-flex;align-items:center;justify-content:center;margin-top:0}'
      + '.pro-punya svg{width:13px;height:13px}'
      + '.pro-rinci{border-top:1px solid #cfdbec;margin-top:10px;padding-top:10px;font-size:17px;color:#3d4a63}'
      + '.pro-rinci>div{display:flex;justify-content:space-between;gap:10px;padding:4px 0}'
      + '.pro-rinci .total{margin-top:8px;background:#dfeaff;border-radius:10px;padding:13px 16px;font-weight:800;color:#125bd3;font-size:22px}'
      /* Kolom kanan ikut setinggi baris; kotak pembayaran menempel atas, kotak aktivasi menempel
       * bawah, jadi tepi bawahnya rata dengan kartu kiri. */
      + '.pro-kanan{display:flex;flex-direction:column;justify-content:space-between;gap:16px;min-width:0}'
      + '.pro-judul{font-size:16px;font-weight:800;color:#16264c;margin:0}'
      + '.pro-kotak{width:100%;padding:12px 14px;border:1px solid #dbe4f0;border-radius:11px;background:#fff;font:inherit;font-size:14.5px;font-weight:700;color:#16264c;cursor:pointer}'
      + '.pro-kotak:focus{outline:2px solid #9cc2ff;outline-offset:1px}'
      + '.pro-metode-satu{display:flex;gap:12px;align-items:center;padding:11px 13px;border:1.5px solid #125bd3;border-radius:12px;background:#eef4ff}'
      + '.pro-metode-satu .radio{flex:0 0 auto;width:19px;height:19px;border-radius:50%;background:#125bd3;box-shadow:inset 0 0 0 4px #fff}'
      + '.pro-metode-satu .merek{flex:0 0 auto;width:60px;height:40px;border-radius:8px;background:#fff;border:1px solid #e2eaf6;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:900;letter-spacing:-.02em}'
      + '.pro-metode-satu .label{font-size:16px;font-weight:800;color:#16264c;display:block}'
      + '.pro-metode-satu .ket{font-size:13.5px;color:#647087;display:block;line-height:1.4;margin-top:2px}'
      + '.pro-cara{border:1px solid #dbe4f0;border-radius:14px;background:#f7fafe;padding:14px}'
      + '.pro-cara-judul{display:flex;align-items:center;gap:9px;font-size:13px;font-weight:800;color:#16264c;margin:0 0 11px}'
      + '.pro-cara-judul svg{width:17px;height:17px;color:#125bd3}'
      + '.pro-cara ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}'
      + '.pro-cara li{display:flex;gap:11px;font-size:12px;color:#3d4a63;line-height:1.5}'
      + '.pro-nomor{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#dbe7fb;color:#125bd3;font-size:11.5px;font-weight:800;display:flex;align-items:center;justify-content:center}'
      + '.pro-bayar-tombol{width:100%;height:auto;min-height:52px;padding:12px 16px;font-size:16.5px;font-weight:800;white-space:normal;display:flex;align-items:center;justify-content:center;gap:10px;border-radius:12px}'
      + '.pro-bayar-tombol svg{width:22px;height:22px}'
      + '.pro-bayar-tombol[disabled]{background:#f4f7fb;border-color:#dbe4f0;color:#8a97ab;box-shadow:none;cursor:default;transform:none}'
      + '.pro-catatan{margin:0;font-size:13px;line-height:1.5;color:#647087;display:block}'
      + '.pro-catatan.dgn-ikon{display:flex;gap:8px;align-items:flex-start}'
      + '.pro-catatan .ikon-kecil{flex:0 0 auto;margin-top:2px;color:#8a97ab}'
      + '.pro-catatan .ikon-kecil svg{width:14px;height:14px}'
      + '.pro-status{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:800;color:#0b5c2e;background:#e7f6ec;border:1px solid #bfe6cd;border-radius:999px;padding:6px 12px;margin:0}'
      + '.pro-kepala{display:flex;align-items:center;gap:12px}'
      + '.pro-kepala .kotak-ikon{width:46px;height:46px;border-radius:12px;background:#125bd3;color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto}'
      + '.pro-kepala .kotak-ikon svg{width:25px;height:25px}'
      /* Judul popup ikut dibesarkan supaya sebanding dengan isi kartu yang kini lebih tebal. */
      + '#pro-plans-modal .history-modal-head{padding:13px 18px 11px}'
      + '#pro-plans-modal .history-modal-head h3{font-size:21px;letter-spacing:-.01em}'
      + '#pro-plans-modal .history-modal-head p{font-size:13.5px}'
       + 'body[data-theme="dark"] .pro-kartu{background:linear-gradient(158deg,#152340,#111c33);border-color:#2a3d5e;box-shadow:0 10px 20px -12px rgba(0,0,0,.5)}'
      + 'body[data-theme="dark"] .pro-nama-paket,body[data-theme="dark"] .pro-judul,body[data-theme="dark"] .pro-metode-satu .label{color:#eef4ff}'
      + 'body[data-theme="dark"] .pro-harga{color:#7fb0ff}'
      + 'body[data-theme="dark"] .pro-satuan,body[data-theme="dark"] .pro-punya,body[data-theme="dark"] .pro-catatan{color:#91a2bd}'
      + 'body[data-theme="dark"] .pro-setara,body[data-theme="dark"] .pro-rinci .total{background:#1b2c4d;color:#9cc2ff}'
      + 'body[data-theme="dark"] .pro-rinci{color:#c2cfe4;border-top-color:#2a3d5e}'
      + 'body[data-theme="dark"] .pro-kotak{background:#141f36;border-color:#2a3d5e;color:#eef4ff}'
      + 'body[data-theme="dark"] .pro-metode-satu{background:#182b4d;border-color:#3b6fd4}'
      + 'body[data-theme="dark"] .pro-metode-satu .merek{background:#22345a;border-color:#2a3d5e}'
      + 'body[data-theme="dark"] .pro-metode-satu .ket{color:#91a2bd}'
      + 'body[data-theme="dark"] .pro-cara{background:#141f36;border-color:#2a3d5e}'
      + 'body[data-theme="dark"] .pro-cara-judul{color:#eef4ff}'
      + 'body[data-theme="dark"] .pro-cara li{color:#c2cfe4}'
      + 'body[data-theme="dark"] .pro-nomor{background:#22345a;color:#9cc2ff}'
      + 'body[data-theme="dark"] .pro-bayar-tombol[disabled]{background:#141f36;border-color:#2a3d5e;color:#8fa1bb}'
      + '.pro-banner{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:8px 13px;font-size:13.5px;line-height:1.45}'
      + '.pro-banner .bulat{flex:0 0 auto;width:20px;height:20px;border-radius:50%;color:#fff;display:inline-flex;align-items:center;justify-content:center;margin-top:1px}'
      + '.pro-banner svg{width:11px;height:11px}'
      + '.pro-banner-ok{background:#e7f6ec;border:1px solid #bfe6cd;color:#0b5c2e}'
      + '.pro-banner-ok .bulat{background:#16a34a}'
      + '.pro-banner-tunggu{background:#fdf4e3;border:1px solid #f3ddb0;color:#8a5a06}'
      + '.pro-banner-tunggu .bulat{background:#e9a115}'
      + '.pro-bayar-tombol.pro-perpanjang{background:#eef4ff;border:1.5px solid #125bd3;color:#125bd3}'
      + '.pro-tombol-baru{text-align:center;background:#f4f7fb;color:#8a97ab;cursor:default}'
      + 'body[data-theme="dark"] .pro-banner-ok{background:#14301f;border-color:#2c5a3c;color:#9fdcb4}'
      + 'body[data-theme="dark"] .pro-banner-tunggu{background:#33280f;border-color:#5c4a1f;color:#f0cf8a}'
      + 'body[data-theme="dark"] .pro-bayar-tombol.pro-perpanjang{background:#182b4d;border-color:#3b6fd4;color:#9cc2ff}'
      + 'body[data-theme="dark"] .pro-tombol-baru{background:#141f36;color:#8fa1bb}'
      /* Aksen PRO lebih variatif, tetap mempertahankan ukuran dan struktur komponen. */
      + '.pro-kartu{border-color:#75cde8;background:radial-gradient(ellipse at 0% 0%,rgba(43,211,226,.15),transparent 38%),linear-gradient(150deg,#effcff 0%,#fff 54%,#f6efff 100%);box-shadow:0 0 0 1px rgba(55,181,222,.12),0 14px 25px -15px rgba(54,87,158,.38),inset 0 2px 0 #fff}'
      + '.pro-harga{color:#1746b0}.pro-setara{background:linear-gradient(100deg,#dff8ff,#ebe4ff);color:#5639b4}'
      + '.pro-punya .bulat{background:linear-gradient(145deg,#54dcbc,#12a677 55%,#096450);box-shadow:0 0 10px rgba(36,190,144,.25),inset 0 1px 0 rgba(255,255,255,.6)}'
      + '.pro-rinci .total{background:linear-gradient(100deg,#dceaff,#eaf4ff 46%,#ffeccc);color:#3949b5}'
      + '.pro-cara{border-color:#b99be9;background:linear-gradient(145deg,#f4efff,#fff 68%,#eefaff);box-shadow:0 0 0 1px rgba(136,91,211,.08),0 10px 18px -13px rgba(102,70,154,.32),inset 0 1px 0 #fff}'
      + '.pro-cara-judul svg{color:#7950d0}.pro-nomor{background:linear-gradient(145deg,#d6c4ff,#a77be8);color:#38227f;box-shadow:0 2px 0 rgba(255,255,255,.8) inset,0 3px 6px rgba(91,57,151,.18)}'
      + '.pro-metode-satu{border-color:#58cfe2;background:linear-gradient(110deg,#e9fcff,#f3efff 70%,#fff8eb);box-shadow:0 0 0 1px rgba(46,184,209,.12),0 8px 16px -12px rgba(35,103,168,.3)}'
      + '.pro-metode-satu .radio{background:linear-gradient(145deg,#22c5dc,#226be0 60%,#7544d1);box-shadow:inset 0 0 0 4px #fff,0 0 9px rgba(52,158,237,.3)}'
      + '.pro-bayar-tombol:not([disabled]){border:1px solid #b3e5ff;background:linear-gradient(100deg,#15c5da 0%,#1679e8 52%,#8546d7 100%);box-shadow:0 2px 0 rgba(255,255,255,.68) inset,0 -4px 0 rgba(28,31,105,.3) inset,0 0 15px rgba(62,160,236,.3),0 10px 18px rgba(70,67,160,.24);color:#fff}'
      + '.pro-aktivasi-tombol{width:100%;min-height:50px;border:1px solid #b6f5df;border-radius:12px;background:linear-gradient(180deg,#48dd8a 0%,#1fb463 52%,#0f8f4d 100%);color:#fff;font-family:inherit;font-size:14.5px;font-weight:800;box-shadow:0 2px 0 rgba(255,255,255,.66) inset,0 -4px 0 rgba(19,40,100,.28) inset,0 0 16px rgba(38,187,194,.3),0 10px 18px rgba(69,78,157,.25);text-shadow:0 1px 2px rgba(16,37,93,.4);cursor:pointer;transition:transform .13s ease,filter .13s ease,box-shadow .13s ease}'
      + '.pro-aktivasi-tombol:hover{transform:translateY(-1px);filter:brightness(1.06);box-shadow:0 0 17px rgba(48,201,211,.42),0 12px 20px rgba(69,78,157,.3)}'
      + '.pro-aktivasi-tombol:active{transform:translateY(1px)}'
      + '.pro-banner-ok{box-shadow:0 0 12px rgba(39,190,111,.12)}.pro-banner-tunggu{box-shadow:0 0 12px rgba(230,161,21,.13)}'
      + 'body[data-theme="dark"] .pro-kartu{border-color:rgba(61,202,235,.42);background:radial-gradient(ellipse at 0% 0%,rgba(24,153,171,.16),transparent 38%),linear-gradient(150deg,#152d49 0%,#111e3a 58%,#282044 100%)}'
      + 'body[data-theme="dark"] .pro-cara{border-color:rgba(172,128,249,.42);background:linear-gradient(145deg,rgba(66,44,107,.45),#142441 68%,rgba(18,65,82,.5))}'
      + 'body[data-theme="dark"] .pro-metode-satu{border-color:rgba(63,205,225,.48);background:linear-gradient(110deg,rgba(14,75,91,.58),rgba(51,41,91,.58) 70%,rgba(89,62,24,.35))}'
      + 'body[data-theme="dark"] .pro-rinci .total{background:linear-gradient(100deg,rgba(18,91,112,.55),rgba(67,48,113,.55) 68%,rgba(103,70,25,.42));color:#c4d5ff}'
      + 'body[data-theme="dark"] .pro-bayar-tombol:not([disabled]),body[data-theme="dark"] .pro-aktivasi-tombol{border-color:#73e3f4;background:linear-gradient(100deg,#0e9eb3 0%,#1766c9 52%,#7040c2 100%);color:#fff}'
      + 'body[data-theme="dark"] .pro-kotak:focus{outline-color:#b28bff}'

      /* ── TOMBOL "Aktifkan PRO": bug putih kosong saat kursor diarahkan (2026-12-02) ──
       * public/style.css:5980-5985 masih menyimpan desain tombol LAMA (putih 3D, tulisan biru).
       * Aturan `.pro-aktivasi-tombol:hover` di sana memasang gradien putih, dan karena
       * kekhususannya (.kelas:pseudo) lebih tinggi daripada aturan dasar di berkas ini
       * (.kelas), gradien hijau-biru tertimpa → tinggal papan putih dengan tulisan putih
       * yang tak terbaca. style.css adalah zona beku, jadi tidak disentuh: di sini gradien
       * dipasang ulang lewat penyebut ber-ID (#pro-plans-modal) yang mengalahkan aturan itu,
       * dan efek hovers dihapus — tinggal berkedip (brightness) seperti tombol Cek status. */
      + '#pro-plans-modal .pro-aktivasi-tombol{margin:0;border:1px solid #0e8749;border-bottom:4px solid #0a6b3a;background:linear-gradient(180deg,#4ade8c 0%,#20b565 52%,#0f8f4d 100%);color:#fff;min-height:52px;font-size:17px;border-radius:13px;text-shadow:0 1px 2px rgba(6,64,35,.45);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 6px 14px rgba(16,120,70,.28)}'
      + '#pro-plans-modal .pro-aktivasi-tombol:hover{background:linear-gradient(180deg,#4ade8c 0%,#20b565 52%,#0f8f4d 100%);color:#fff;transform:translateY(-1px);filter:brightness(1.08);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 10px 18px rgba(16,120,70,.32)}'
      + '#pro-plans-modal .pro-aktivasi-tombol:active{transform:translateY(1px);border-bottom-width:1px}'
      + 'body[data-theme="dark"] #pro-plans-modal .pro-aktivasi-tombol,body[data-theme="dark"] #pro-plans-modal .pro-aktivasi-tombol:hover{background:linear-gradient(180deg,#38c47a 0%,#189a55 52%,#0b6f3d 100%);color:#fff;border-color:#0b6f3d}'
      /* Tombol "Cek status pembayaran" punya aturan hover sendiri di style.css
       * (.btn-blue-action:hover) yang menimpanya dengan gradien biru polos. Samakan:
       * gradien tetap, cuma berkedip. */
      + '#pro-plans-modal .pro-bayar-tombol:not([disabled]):not(.pro-perpanjang){border:1px solid #1f63c9;border-bottom:4px solid #143f8c;border-radius:13px;box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 7px 16px rgba(30,70,160,.26)}'
      + '#pro-plans-modal .pro-bayar-tombol:not([disabled]):not(.pro-perpanjang):hover{background:linear-gradient(100deg,#15c5da 0%,#1679e8 52%,#8546d7 100%);transform:translateY(-1px);filter:brightness(1.07)}'
      /* Tombol Batal putih bertepi bawah tebal, seperti acuan pemilik. */
      + '#pro-plans-modal #pro-batal-tombol{background:linear-gradient(180deg,#ffffff,#e9f1ff);border:1px solid #b9d3f2;border-bottom:3px solid #a8c6e8;color:#125bd3;font-weight:800;border-radius:12px;min-height:46px;box-shadow:0 3px 8px rgba(30,70,160,.10)}'
      + '#pro-plans-modal #pro-batal-tombol:hover{filter:brightness(1.03)}';
    document.head.appendChild(style);
  }

  let proInfoCache = null;
  // Kode metode yang dipilih SEKOLAH di halaman ini (permintaan pemilik 2026-09-22:
  // "gua mau kan pilih metode pembayaran agar user pilih yang mereka mau").
  let proMetodeDipilih = null;
  let proPajakTerlihat = false;

  async function proAmbilInfo(paksa) {
    if (proInfoCache && !paksa) return proInfoCache;
    const r = await fetch('/api/pro/info', { headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.ok) return null;
    proInfoCache = j;
    return j;
  }

  async function proAmbilStatus() {
    try {
      const r = await fetch('/api/auth/me', { cache: 'no-store', headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' } });
      if (!r.ok) return null;
      const j = await r.json();
      return j.pro || null;
    } catch (_) { return null; }
  }

  function proMuatSnapJs(url, clientKey) {
    return new Promise((resolve, reject) => {
      if (window.snap && typeof window.snap.pay === 'function') return resolve();
      const lama = document.getElementById('bosp-snap-js');
      if (lama) {
        lama.addEventListener('load', () => resolve());
        lama.addEventListener('error', () => reject(new Error('SNAP_JS_GAGAL')));
        return;
      }
      const s = document.createElement('script');
      s.id = 'bosp-snap-js';
      s.src = url;
      s.setAttribute('data-client-key', clientKey || '');
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('SNAP_JS_GAGAL'));
      document.head.appendChild(s);
    });
  }

  function proPesanKode(kode) {
    if (kode === 'PRO_PAYMENT_NOT_CONFIGURED') return 'Pembayaran belum aktif di server ini. Hubungi admin kecamatan.';
    if (kode === 'PRO_ACCOUNT_NOT_LINKED') return 'Akun sekolah ini belum terhubung ke basis data, jadi paket PRO belum bisa dibeli. Hubungi admin kecamatan.';
    if (kode === 'PRO_METODE_TIDAK_DIKENAL') return 'Pilih dulu metode pembayarannya.';
    if (kode === 'MIDTRANS_CREATE_FAILED') return 'Gagal meminta pembayaran ke Midtrans. Coba lagi sebentar lagi.';
    return 'Pembayaran belum bisa dimulai. Coba lagi, atau hubungi admin kecamatan.';
  }

  // ── STATUS PRO DI MENU AKUN ───────────────────────────────────────────────
  // Permintaan pemilik 2026-09-22: "kotak yang isi tulisan PRO nya buang saja ... kalimat
  // 'Upgrade to Pro' menjadi 'Paket Pro Aktif' dan dibawahnya kasih keterangan masa aktifnya
  // ... jangan kaya sekarang yang menampilkan teks saat cursor diarahkan."
  // Jadi: TIDAK ada kotak/lencana lagi, masa aktif ditulis sebagai BARIS KEDUA yang terlihat,
  // dan TIDAK memakai atribut title (tooltip) sama sekali.
  // index.html dan style.css zona beku, jadi gayanya disuntik dari sini (JS), bukan dari HTML.
  function installProBadgeStyles() {
    if (document.getElementById('bosp-pro-badge-css')) return;
    const s = document.createElement('style');
    s.id = 'bosp-pro-badge-css';
    s.textContent = [
      '.pro-menu-isi{display:flex;flex-direction:column;gap:1px;min-width:0}',
      '.pro-menu-nama{display:block}',
      '.pro-menu-masa{display:block;font-size:10.5px;font-weight:600;color:#4d7c5f}',
      'body[data-theme="dark"] .pro-menu-masa{color:#7ecfa4}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ── SATU PINTU STATUS PRO UNTUK SELURUH HALAMAN ────────────────────────────
   * Permintaan pemilik 2026-12-02: kunci fitur FREE (kwitansi, tambah baris SPPD,
   * dua kartu unduh) dan buka lagi begitu akun jadi PRO. Fitur-fitur itu hidup di
   * berkas berbeda (kwitansi-ui.js, sppd-ui.js, label-pro-unduh.js), jadi statusnya
   * TIDAK boleh ditebak sendiri-sendiri — kalau begitu, satu tempat akan tertinggal
   * dan fitur PRO tetap terkunci sesudah pembayaran. Semua membaca dari sini.
   *
   * Statusnya berasal dari /api/auth/me, yang sekarang menggabungkan kode aktivasi
   * luring (lokal) dan pembayaran Midtrans (server) — lihat lib/pro-status-lokal.js.
   */
  window.bospPro = {
    /** Apakah fitur PRO boleh dipakai sekarang. */
    aktif() {
      const peran = String(state.currentUser?.role || '');
      if (peran === 'SUPER_ADMIN') return true;
      return Boolean(state.proStatus && state.proStatus.aktif);
    },
    status() { return state.proStatus || null; },
    /** Membuka popup paket PRO — dipanggil saat tombol terkunci ditekan. */
    minta() { openProPlans(); },
    /** Membaca ulang status dari server (dipakai sesudah aktivasi/pembayaran). */
    async segarkan() { return proSegarkanLencana(); },
    /** Keterangan singkat untuk pesan "terkunci". */
    pesan() {
      const sampai = state.proStatus && state.proStatus.proUntil
        ? new Date(state.proStatus.proUntil).toLocaleDateString('id-ID') : '';
      return sampai ? 'Fitur ini khusus paket PRO. Paket aktif sampai ' + sampai + '.' : 'Fitur ini khusus paket PRO.';
    }
  };

  function proTerapkanMenuAkun(pro) {
    installProBadgeStyles();
    /* Status terbaru dari /api/auth/me disimpan di state — inilah yang dibaca
     * window.bospPro.aktif(). Tanpa ini, halaman yang baru dimuat ulang tidak pernah
     * tahu akun sudah PRO, sehingga kunci fitur FREE tetap menutup fitur PRO. */
    if (pro) state.proStatus = pro;
    // Memberi tahu bagian lain (kunci unduh, kwitansi, SPPD) supaya menggambar ulang.
    try {
      document.dispatchEvent(new CustomEvent('bosp:pro-berubah', {
        detail: { aktif: Boolean(pro && pro.aktif), status: pro || null }
      }));
    } catch (_) { /* CustomEvent tidak tersedia bukan alasan menghentikan halaman */ }
    // Status belum diketahui (server tidak menjawab / gagal membaca) → JANGAN mengubah tulisan.
    // Menurunkan tulisan ke "Upgrade to Pro" saat data tidak ada adalah bug 2026-09-22:
    // akun yang sudah PRO terlihat seperti belum PRO hanya karena satu permintaan gagal.
    if (!pro) return;
    const aktif = Boolean(pro.aktif);
    const tombol = document.getElementById('account-upgrade');
    document.querySelectorAll('.pro-chip').forEach(x => x.remove());
    const label = tombol && tombol.querySelector('span');
    const sampai = aktif && pro.proUntil ? new Date(pro.proUntil).toLocaleDateString('id-ID') : '';
    if (tombol) {
      tombol.removeAttribute('title');
      if (label) {
        label.removeAttribute('title');
        if (aktif) {
          label.className = 'pro-menu-isi';
          label.innerHTML = '<span class="pro-menu-nama">Paket Pro Aktif</span>'
            + '<span class="pro-menu-masa">Aktif sampai ' + sampai + '</span>';
        } else {
          label.className = '';
          label.textContent = 'Paket PRO';
        }
      }
    }
    const settingsProNavLabel = document.getElementById('settings-pro-open-label');
    const settingsProNavUntil = document.getElementById('settings-pro-open-until');
    if (settingsProNavLabel) settingsProNavLabel.textContent = aktif ? 'Paket Pro Aktif' : 'Paket PRO';
    if (settingsProNavUntil) settingsProNavUntil.textContent = aktif && sampai ? 'Aktif sampai ' + sampai : '';
    const settingsProLabel = document.getElementById('settings-pro-label');
    const settingsProDescription = document.getElementById('settings-pro-description');
    const settingsProStatus = document.getElementById('settings-pro-status');
    if (settingsProLabel) settingsProLabel.textContent = aktif ? 'Paket PRO Aktif' : 'Paket PRO Belum Aktif';
    if (settingsProDescription) settingsProDescription.textContent = aktif
      ? 'Paket PRO aktif sampai ' + sampai + '. Kelola rincian dan status paket dari sini.'
      : 'Aktifkan paket PRO untuk membuka fitur tambahan akun sekolah.';
    settingsProStatus?.classList.toggle('hidden', !isSchoolRole(state.currentUser));
    const settingsProManage = document.getElementById('settings-pro-manage');
    if (settingsProManage) settingsProManage.textContent = aktif ? 'Lihat / Kelola Paket PRO' : 'Aktifkan Paket PRO';
  }

  // Status PRO dimuat saat item sidebar membuka panel Paket PRO.

  // Membaca status terbaru dari server lalu memasang lencananya.
  async function proSegarkanLencana() {
    const pro = await proAmbilStatus();
    if (pro) state.proStatus = pro;
    proTerapkanMenuAkun(pro);
    return pro;
  }

  async function proBayar() {
    const tombol = document.getElementById('pro-bayar-tombol');
    const status = document.getElementById('pro-bayar-status');
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Menyiapkan pembayaran ...'; }
    try {
      const r = await fetch('/api/pro/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tahun: 1, metode: proMetodeDipilih })
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || !j.ok) {
        if (status) status.textContent = proPesanKode(j && j.code);
        return;
      }
      await proMuatSnapJs(j.snapJsUrl, j.clientKey);
      if (status) status.textContent = 'Jendela pembayaran Midtrans sedang dibuka ...';
      window.snap.pay(j.token, {
        onSuccess: () => {
          if (status) status.textContent = 'Pembayaran diterima. Memverifikasi ke Midtrans ...';
          toast('Pembayaran diterima. Paket PRO sedang diverifikasi.');
          proTungguAktivasi(j.orderId);
        },
        onPending: () => {
          if (status) status.textContent = 'Pembayaran belum selesai. Selesaikan sesuai instruksi di jendela Midtrans.';
          // Di QRIS/VA jendela sering ditutup sebelum dana masuk; penyelarasan tetap dijalankan
          // supaya paket aktif tanpa perlu sekolah membuka halaman ini lagi.
          proTungguAktivasi(j.orderId);
        },
        onError: () => {
          if (status) status.textContent = 'Pembayaran gagal di sisi Midtrans. Coba lagi atau hubungi admin kecamatan.';
        },
        onClose: () => {
          if (status) status.textContent = 'Jendela pembayaran ditutup. Pesanan tetap tersimpan — tekan "Cek status pembayaran" kapan saja.';
          proMuatUlangPanel();
        }
      });
    } catch (error) {
      if (status) status.textContent = 'Gagal menyiapkan pembayaran: ' + ((error && error.message) || error);
    } finally {
      // Label dikembalikan sesuai keadaan tombol: akun yang sudah PRO memakai "Perpanjang 12 bulan".
      if (tombol) { tombol.disabled = false; tombol.textContent = tombol.classList.contains('pro-perpanjang') ? 'Perpanjang 12 bulan' : 'Bayar sekarang'; }
    }
  }

  // Setelah bayar, status PRO datang dari notifikasi Midtrans ke SERVER. Jendela di sini
  // hanya MENANYAKAN status berkala — tidak pernah mengaktifkan sendiri dari peramban.
  async function proTungguAktivasi(orderId) {
    const status = document.getElementById('pro-bayar-status');
    // Setiap putaran MENANYAKAN status ke Midtrans lewat server (bukan menunggu pengabaran
    // webhook yang bisa hilang). Begitu Midtrans menyatakan lunas, paket ikut aktif.
    for (let i = 0; i < 6; i++) {
      await new Promise(r => setTimeout(r, 5000));
      const j = await proSinkron(orderId);
      if (j.ok && j.aktif) {
        proSuksesBaru = true;
        toast('Pembayaran berhasil. Paket PRO aktif sampai ' + new Date(j.proUntil).toLocaleDateString('id-ID') + '.');
        await proSegarkanLencana();
        await proMuatUlangPanel();
        return;
      }
      if (status) status.textContent = 'Menunggu pembayaran terverifikasi ... (' + (i + 1) + '/6)';
    }
    if (status) status.textContent = 'Pembayaran belum terverifikasi Midtrans. Kalau sudah dibayar, tekan "Cek status pembayaran" lagi beberapa saat kemudian.';
    await proMuatUlangPanel();
  }

  // Ikon digambar sendiri (SVG di dalam berkas) — tidak mengambil gambar dari luar,
  // supaya tidak ada permintaan ke CDN dan tidak ada logo pihak lain yang perlu diunggah.
  function proIkon(kode) {
    if (kode === 'qris') return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm8-2h3v3h-3v-3zm5 0h3v3h-3v-3zm-5 5h3v3h-3v-3zm5 0h3v3h-3v-3z"/></svg>';
    if (kode === 'echannel') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 10l9-6 9 6"/><path d="M5 10v9M19 10v9M9.5 19v-5h5v5"/><path d="M3 21h18"/></svg>';
  }

  const PRO_CEK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>';
  const PRO_KUNCI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>';
  const PRO_KARTU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></svg>';
  const PRO_JAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  // Menyala hanya setelah pembayaran berhasil di peramban ini, supaya halaman bisa berkata
  // "Pembayaran berhasil" — bukan sekadar "sudah PRO" yang membingungkan.
  let proSuksesBaru = false;

  function proIsiKanan(info, status) {
    const t = info || {};
    // Status bisa datang dari /api/pro/info (t.pro) atau dari /api/auth/me. Dipakai yang ada.
    const pro = status || t.pro || {};
    const aktif = Boolean(pro && pro.aktif);
    const metode = Array.isArray(t.metode) ? t.metode : [];
    const terpilih = metode.filter(m => m.kode === proMetodeDipilih)[0] || null;
    const bolehBeli = t.bolehBeli !== false;
    /* Dua jalan membayar, satu pemilih metode: kunci Midtrans ada di server ini
     * (t.configured), atau pesanan dibuatkan Edge Function lalu dibayar di peramban
     * (t.online). Bedanya hanya siapa yang memegang kunci — bagi sekolah tampilannya sama. */
    const bisaBayar = Boolean(t.configured || t.online);
    const terakhir = t.terakhir || null;
    // "Menunggu" hanya untuk pesanan yang MASIH masuk akal ditunggu. VA kedaluwarsa 24 jam;
    // setelah itu pesanan lama tidak boleh lagi menghalangi sekolah membuat pesanan baru.
    const umurJam = terakhir && terakhir.created_at ? (Date.now() - new Date(terakhir.created_at).getTime()) / 3600000 : 0;
    const menunggu = !aktif && terakhir && terakhir.status === 'PENDING' && umurJam < 24;
    /* Daftar isi paket (syaratPro/punya) dihapus bersama kartu no. 1 pada 2026-12-04;
     * teksnya masih bisa diambil dari riwayat git kalau nanti diperlukan lagi. */
    /* Nominal di baris "Harga paket" HANYA perlu saat pajak ikut ditampilkan
     * (Harga paket + PPN = Total dibayar). Sebelum pembayaran dimulai rincian pajak
     * belum dibuka, sehingga baris itu dan "Total dibayar" menampilkan angka yang
     * sama persis — Rp149.900 dua kali (keluhan pemilik 2026-12-05). Karena itu
     * ketika pajak tidak terlihat, baris pertama menjelaskan MASA PAKET, bukan
     * mengulang nominal yang sudah ada di Total dibayar. */
    const rinci = t.gross
      ? '<div class="pro-rinci"><div><span>Harga paket</span><span>' + (proPajakTerlihat ? rpAja(t.dpp) : 'Untuk ' + (Number(t.bulan) || 12) + ' bulan') + '</span></div>'
        + (proPajakTerlihat ? '<div><span>' + (t.keteranganPajak || 'PPN') + '</span><span>' + rpAja(t.pajak) + '</span></div>' : '')
        + '<div class="total"><span>Total dibayar</span><span>' + (proPajakTerlihat ? rpAja(t.gross) : rpAja(t.dpp)) + '</span></div></div>'
      : '';
    const kotakPilih = metode.length
      ? '<select class="pro-kotak" id="pro-metode-pilih" aria-label="Pilih metode pembayaran">'
        + metode.map(m => '<option value="' + m.kode + '"' + (m.kode === proMetodeDipilih ? ' selected' : '') + '>' + m.label + '</option>').join('')
        + '</select>'
      : '';
    const kartuMetode = terpilih
      ? '<div class="pro-metode-satu"><span class="radio"></span>'
        + '<span class="merek" style="color:' + (terpilih.warna || '#125bd3') + '">' + (terpilih.merek || 'BANK') + '</span>'
        + '<span><span class="label">' + terpilih.label + '</span>'
        + '<span class="ket">' + (terpilih.catatan || '') + '</span></span></div>'
      : '';
    /* Kotak "Cara pembayaran" DIHAPUS (permintaan pemilik 2026-12-02). Tata cara bayar
     * bukan urusan modal ini: halaman pembayaran yang dibuat Edge Function pro-buat-pesanan
     * sudah menuliskan langkahnya sendiri untuk metode yang dipilih ("Pindai kode QR dari
     * aplikasi bank atau e-wallet…", nomor VA, dan seterusnya). Dua salinan langkah di dua
     * tempat cepat berbeda, dan yang di modal tidak pernah bisa ikut berubah saat Midtrans
     * mengubah halamannya. Data `langkah` per metode tetap ada di lib/midtrans.js untuk
     * dipakai jalur lain. */

    // ── PENGUMUMAN STATUS: inilah yang menjawab "akun anda sudah PRO / pembayaran sukses".
    let banner = '';
    if (aktif) {
      banner = '<div class="pro-banner pro-banner-ok"><span class="bulat">' + PRO_CEK + '</span><span>'
        + (proSuksesBaru ? '<b>Pembayaran berhasil.</b> ' : '')
        + 'Akun ini <b>sudah PRO</b> sampai <b>' + new Date(pro.proUntil).toLocaleDateString('id-ID') + '</b> — tidak perlu membayar lagi.'
        + '</span></div>';
    } else if (menunggu) {
      banner = '<div class="pro-banner pro-banner-tunggu"><span class="bulat">' + PRO_JAM + '</span><span>'
        + 'Pesanan <b>' + terakhir.order_id + '</b> belum dibayar. Kalau sudah, tekan '
        + '<b>Cek status pembayaran</b>.'
        + '</span></div>';
    }

    // ── TOMBOL: saat sudah PRO, tombol bayar DIGANTI tombol perpanjang, bukan "Bayar sekarang"
    //    lagi. Saat ada pembayaran menunggu, pesanan baru ditahan supaya tidak bayar dua kali.
    let aksi = '';
    if (!bolehBeli) {
      aksi = '<button type="button" class="btn-blue-action pro-bayar-tombol" disabled>' + PRO_KARTU + 'Khusus akun sekolah</button>';
    } else if (!bisaBayar) {
      /* Tidak ada cara membayar di perangkat ini: jangan gambar tombol bayar yang mustahil
       * dipakai. Kalau masih ada URL status, tombol cek tetap ditawarkan. */
      aksi = t.statusUrl
        ? '<button type="button" class="btn-blue-action pro-bayar-tombol" id="pro-cek-tombol">' + PRO_KARTU + 'Cek status pembayaran</button>'
        : '<button type="button" class="btn-blue-action pro-bayar-tombol" disabled>' + PRO_KARTU + 'Pembayaran belum aktif</button>';
    } else if (aktif) {
      aksi = '<button type="button" class="btn-blue-action pro-bayar-tombol pro-perpanjang" id="pro-bayar-tombol">' + PRO_KARTU + 'Perpanjang 12 bulan</button>'
        + '<p class="pro-catatan">Perpanjangan bersifat pilihan dan menambah dari tanggal berakhir '
        + '(' + new Date(pro.proUntil).toLocaleDateString('id-ID') + '), bukan dari hari ini.</p>';
    } else if (menunggu) {
      // Ada pesanan yang belum dibayar. Sekolah boleh MEMBATALKANNYA untuk memilih metode
      // lain (permintaan pemilik 2026-11-06) — kalau tidak, tombol bayar terkunci 24 jam.
      aksi = '<button type="button" class="btn-blue-action pro-bayar-tombol" id="pro-cek-tombol">' + PRO_KARTU + 'Cek status pembayaran</button>'
        + '<button type="button" class="pro-kotak" id="pro-batal-tombol">Batalkan pesanan &amp; pilih metode lain</button>';
    } else {
      aksi = '<button type="button" class="btn-blue-action pro-bayar-tombol" id="pro-bayar-tombol">' + PRO_KARTU + 'Bayar sekarang</button>';
      // Akun yang MASIH FREE tetapi pernah membuat pesanan (mis. notifikasi webhook tidak sampai,
      // atau pesanannya sudah lama) tetap bisa memeriksa nasib pembayarannya kapan saja.
      if (terakhir) aksi += '<button type="button" class="pro-kotak" id="pro-cek-tombol">Cek status pembayaran terakhir</button>';
    }

    const belumTerhubung = pro && pro.terhubung === false;
    /* Kartu harga selalu digambar: sekarang desktop pun bisa membayar (lewat Edge Function),
     * jadi angka paket bukan lagi informasi yang mustahil dipakai. */
    /* KARTU KETERANGAN PAKET DIHAPUS (arahan pemilik 2026-12-04: "hapus kartu no 1
     * keterangan paket pro, biarkan kedua kartu no 2 dan 3"). Nomor 2 dan 3 sengaja
     * TIDAK diubah supaya sama dengan sebutan pemilik; tinggi, susunan, dan isi kedua
     * kartu itu juga tidak disentuh. Satu hal yang tetap dibawa pindah: rincian harga
     * (harga paket, pajak, total) sekarang menempel di kartu pembayaran — tanpa itu
     * modal meminta uang tanpa menyebut jumlahnya. */
    return ('<div class="pro-kanan" id="pro-kolom-bayar">'

      + '<div class="pro-kolom" id="pro-kartu-bayar">'
       /* Nomor kartu 1 dan 2 (permintaan pemilik 2026-12-05). Kartu no. 1 lama — daftar
        * isi paket — sudah dihapus 2026-12-04, tetapi nomornya tidak ikut dirapikan
        * sehingga modal masih memulai dari "2" dan "3". */
       + '<p class="pro-kolom-judul"><span class="nomor">1</span>' + PRO_KARTU + 'Pilih metode pembayaran</p>'
      + (bisaBayar
        ? (rinci + kotakPilih + kartuMetode + aksi)
        : aksi)
      /* Catatan pembatalan pindah KE DALAM kartu no. 2 (2026-12-02, "biar kelihatan padat").
       * Sebelumnya ia di blok bawah, sehingga di antara tombol Batal dan kartu no. 3
       * tersisa pita kosong terukur 57px. Di sini ia mengisi ruang itu — sama seperti
       * acuan pemilik — dan TIDAK menambah tinggi baris, karena kolom kanan masih lebih
       * pendek daripada kartu kiri. */
      + (menunggu ? '<p class="pro-catatan" id="pro-catatan-batal">Nomor lama tidak bisa dipakai lagi setelah dibatalkan.</p>' : '')
      /* Status pembayaran ("Pembayaran lewat halaman Midtrans…", "Menunggu pembayaran
       * terverifikasi…") ikut ke dalam kartu ini. Dulu ia blok tersendiri di bawah kedua
       * kartu: selain menambah tinggi total, pesannya jauh dari tombol yang menyebabkannya.
       * Elemennya tetap ber-id sama, jadi seluruh kode yang menulis status tidak berubah. */
      + '<p class="pro-catatan" id="pro-bayar-status"></p>'
      + '</div>'

      + '<div class="pro-kolom" id="pro-kolom-kode">'
       + '<p class="pro-kolom-judul"><span class="nomor">2</span>' + PRO_KUNCI + 'Aktivasi dengan kode dari admin</p>'
      + proIsiAktivasi(status, t, !bisaBayar, true)
      + '</div>'

      + '</div>'

      /* KETERANGAN PESANAN — di bawah kedua kartu, selebar modal (permintaan pemilik
       * 2026-12-02: "keterangan order simpan di bawah antara kedua kartu, agar tidak
       * mengganggu kartu yang sudah rata"). Dulu banner ini duduk di dalam kartu kanan,
       * sehingga tinggi kolom kanan bergantung panjang nomor pesanan dan tepi bawah kedua
       * kartu tidak pernah rata. */
      + '<div class="pro-bawah" id="pro-keterangan-order">'
      + banner
      /* Catatan pembatalan sudah pindah ke dalam kartu no. 2 (lihat proIsiKanan). Di sini
       * hanya tinggal pengumuman status + catatan yang memang selebar modal. */
      + (belumTerhubung ? '<p class="pro-catatan dgn-ikon"><span class="ikon-kecil">' + PRO_KUNCI + '</span><span>Akun sekolah ini belum terhubung ke basis data, jadi paket PRO belum bisa dibeli. Hubungi admin Kecamatan.</span></p>' : '')
      + (!bolehBeli ? '<p class="pro-catatan dgn-ikon"><span class="ikon-kecil">' + PRO_KUNCI + '</span><span>Paket PRO dibeli oleh akun sekolah. Akun ini bukan akun sekolah, jadi tombol bayar tidak ditampilkan.</span></p>' : '')
      + '</div>');
  }

  /* Kolom kanan modal PRO saat server tidak punya kunci Midtrans (desktop luring):
     yang ditampilkan aktivasi kode, bukan metode pembayaran yang mustahil dipakai. */
  /**
   * @param {object} status status PRO yang sedang berlaku
   * @param {object} info   jawaban /api/pro/info
   * @param {boolean} tampilkanCek gambar tombol "Cek status pembayaran" di sini. Diset false
   *        kalau kolom pembayaran di atas sudah punya tombol yang sama — dua tombol dengan
   *        id yang sama akan saling menimpa.
   * @param {boolean} judulLuar true bila judul kotak sudah digambar oleh pemanggil
   *        (kolom ketiga popup), supaya tidak muncul dua judul bertumpuk.
   */
  function proIsiAktivasi(status, info, tampilkanCek, judulLuar) {
    const aktif = status && status.aktif;
    const sampai = status && status.proUntil ? String(status.proUntil).slice(0, 10) : '';
    const tombolCek = (tampilkanCek && info && info.statusUrl)
      ? '<p class="pro-cara-judul">' + PRO_KARTU + '<span>Sudah membayar di perangkat lain?</span></p>'
        + '<button class="pro-kotak" id="pro-cek-tombol" type="button">Cek status pembayaran</button>'
        + '<p class="pro-catatan">Tekan tombol ini setelah pembayaran terkonfirmasi. Paket aktif tanpa menutup aplikasi.</p>'
      : '';
    /* Dulu di sini ada kotak "Masukkan kode dari admin" berisi tiga langkah bernomor —
     * judulnya mengulang judul kartu, dan langkahnya memakan ~200px tinggi. Sejak kartu
     * aktivasi turun ke bawah kartu pembayaran (2026-12-02), ruangnya sempit: tiga langkah
     * itu diganti satu kalimat yang membawa isi yang sama. */
    return (judulLuar ? '' : '<p class="pro-judul pro-judul-kedua">Atau aktivasi dengan kode dari admin</p>')
      + '<p class="pro-catatan">Tempel kode dari admin, lalu tekan <b>Aktifkan PRO</b> — tanpa internet, berlaku sampai tanggal pada kode.</p>'
      + '<input class="pro-kotak" id="pro-kode" type="text" autocomplete="off" spellcheck="false" placeholder="Tempel kode aktivasi di sini" />'
      + '<button class="pro-aktivasi-tombol" id="pro-aktivasi-tombol" type="button">Aktifkan PRO</button>'
      + '<p class="pro-catatan" id="pro-aktivasi-status">' + (aktif ? 'Paket PRO aktif sampai ' + sampai + '.' : 'Belum aktif.') + '</p>'
      + tombolCek;
  }

  async function proAktivasi() {
    const input = document.getElementById('pro-kode');
    const statusEl = document.getElementById('pro-aktivasi-status');
    const tombol = document.getElementById('pro-aktivasi-tombol');
    const kode = String((input && input.value) || '').trim();
    if (!kode) {
      if (statusEl) { statusEl.textContent = 'Kode aktivasi masih kosong.'; statusEl.style.color = '#b91c1c'; }
      return;
    }
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Memeriksa…'; }
    try {
      const res = await fetch('/api/pro/aktivasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kode })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Aktivasi gagal.');
      if (statusEl) { statusEl.textContent = data.message || 'Paket PRO aktif.'; statusEl.style.color = '#0b5c2e'; }
      toast(data.message || 'Paket PRO aktif');
      const info = await proAmbilInfo(true);
      const status = await proSegarkanLencana();
      if (info) proPasang(info, status);
      if (status && status.aktif) state.proStatus = status;
      if (status && status.aktif && state.pendingProModule) {
        const targetModule = state.pendingProModule;
        state.pendingProModule = null;
        switchModule(targetModule, { proVerified: true });
      }
      setTab(state.current);
    } catch (error) {
      if (statusEl) { statusEl.textContent = error.message; statusEl.style.color = '#b91c1c'; }
    } finally {
      if (tombol) { tombol.disabled = false; tombol.textContent = 'Aktifkan PRO'; }
    }
  }

  // Menggambar ulang isi + memasang ulang pengendali. Dipakai saat dibuka, saat pilihan metode
  // berubah, dan setelah status pembayaran terselaraskan.
  function proPasang(info, status) {
    /* Dulu, kalau server tidak punya kunci Midtrans (keadaan desktop), kartu dikecilkan
     * menjadi satu kolom 560px. Sekarang popup SELALU tiga kotak menyamping, dan kotak
     * pembayaran diganti keterangan yang jujur — jadi pengecilan itu dibuang. */
    const modalPro = document.getElementById('pro-plans-modal');
    if (modalPro) modalPro.classList.remove('pro-satu-kolom');
    const isi = document.getElementById('pro-produk');
    if (isi) isi.classList.remove('satu-kolom');
    if (!isi) return;
    const t = info || {};
    const metode = Array.isArray(t.metode) ? t.metode : [];
    if (proMetodeDipilih === null && metode.length) proMetodeDipilih = metode[0].kode;
    isi.innerHTML = proIsiKanan(info, status);
    const pilih = document.getElementById('pro-metode-pilih');
    if (pilih) pilih.addEventListener('change', (ev) => {
      proMetodeDipilih = ev.target.value;
      proPasang(info, status);
    });
    const tombol = document.getElementById('pro-bayar-tombol');
    if (tombol && info && (info.configured || info.online) && !tombol.disabled) {
      tombol.addEventListener('click', () => {
        /* Pajak baru dibuka saat pengguna benar-benar memulai pembayaran. */
        proPajakTerlihat = true;
        proPasang(info, status);
        const tombolBayar = document.getElementById('pro-bayar-tombol');
        if (!tombolBayar || tombolBayar.disabled) return;
        /* Kalau kunci Midtrans ada di server ini, Snap dimuat di jendela aplikasi.
         * Kalau tidak (desktop), pesanan dibuatkan Edge Function dan halaman pembayaran
         * dibuka di peramban — kunci tidak pernah ikut ke perangkat sekolah. */
        if (info.configured) proBayar();
        else proBayarOnline();
      });
    }
    const aktivasiTombol = document.getElementById('pro-aktivasi-tombol');
    if (aktivasiTombol) aktivasiTombol.addEventListener('click', proAktivasi);
    const cek = document.getElementById('pro-cek-tombol');
    if (cek) cek.addEventListener('click', () => proCekStatus(t.terakhir && t.terakhir.order_id));
    const batal = document.getElementById('pro-batal-tombol');
    if (batal) batal.addEventListener('click', () => proBatalkan(t.terakhir && t.terakhir.order_id));
    const ket = document.getElementById('pro-bayar-status');
    /* Satu baris saja: kalimat lama (tiga baris) sekarang duduk di bawah kedua kartu, dan
     * setiap baris tambahan di sana menambah tinggi seluruh modal. */
    if (ket && info && !info.configured && info.statusUrl) ket.textContent = 'Pembayaran lewat halaman Midtrans di peramban. Setelah membayar, tekan Cek status pembayaran.';
    else if (ket && info && !info.configured) ket.textContent = 'Pembayaran belum aktif di server ini (kunci Midtrans belum terpasang) — hubungi admin kecamatan.';
    else if (ket && !info) ket.textContent = 'Rincian paket gagal dimuat. Coba tutup lalu buka lagi halaman ini.';
  }

  // Memuat ulang panel dengan data SEGAR (cache dilewati) — dipakai setelah pembayaran.
  async function proMuatUlangPanel() {
    proInfoCache = null;
    if (!document.getElementById('pro-produk')) return;
    const [info, status] = await Promise.all([proAmbilInfo(true), proAmbilStatus()]);
    if (!document.getElementById('pro-produk')) return;
    proPasang(info, status);
  }

  // Menanyakan status pesanan LANGSUNG ke Midtrans lewat server. Dipakai karena notifikasi
  // (webhook) bisa tidak pernah sampai: di uji sandbox pemilik tidak ada satu pun baris [pro]
  // di log, sehingga pembayaran lunas menggantung dan sekolah bisa membayar dua kali.
  async function proSinkron(orderId) {
    try {
      const r = await fetch('/api/pro/sinkron', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderId ? { orderId } : {})
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || !j.ok) return { ok: false, pesan: (j && j.error) || 'Gagal memeriksa status pembayaran.' };
      return j;
    } catch (error) {
      return { ok: false, pesan: 'Gagal memeriksa status: ' + ((error && error.message) || error) };
    }
  }

  /* Pembayaran daring dari desktop. Pesanan dibuat Edge Function (pemegang kunci Midtrans),
   * lalu halaman pembayaran dibuka di peramban bawaan. Sesudah itu sekolah menekan
   * "Cek status pembayaran" — bukan menunggu notifikasi, karena notifikasi bisa tidak sampai. */
  async function proBayarOnline() {
    const ket = document.getElementById('pro-bayar-status');
    const tombol = document.getElementById('pro-bayar-tombol');
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Menyiapkan pembayaran…'; }
    if (ket) { ket.style.color = ''; ket.textContent = 'Menyiapkan pesanan…'; }
    try {
      const res = await fetch('/api/pro/pesanan-online', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metode: proMetodeDipilih || undefined })
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j || !j.ok) {
        if (ket) { ket.style.color = '#b91c1c'; ket.textContent = (j && (j.error || j.code)) || 'Gagal menyiapkan pembayaran.'; }
        if (tombol) { tombol.disabled = false; tombol.textContent = 'Bayar sekarang'; }
        return;
      }
      const buka = window.bospDesktop && typeof window.bospDesktop.bukaTautan === 'function';
      if (j.redirectUrl && buka) {
        const hasil = await window.bospDesktop.bukaTautan(j.redirectUrl);
        if (ket) {
          ket.style.color = '';
          ket.textContent = (hasil && hasil.ok)
            ? 'Halaman pembayaran dibuka di peramban. Setelah membayar, tekan "Cek status pembayaran".'
            : 'Halaman pembayaran tidak bisa dibuka otomatis. Salin alamat ini ke peramban: ' + j.redirectUrl;
        }
      } else if (ket) {
        ket.style.color = '';
        ket.textContent = 'Pesanan dibuat. Buka alamat pembayaran ini di peramban: ' + (j.redirectUrl || '-');
      }
      await proMuatUlangPanel();
    } catch (error) {
      if (ket) { ket.style.color = '#b91c1c'; ket.textContent = 'Gagal menyiapkan pembayaran: ' + ((error && error.message) || error); }
      if (tombol) { tombol.disabled = false; tombol.textContent = 'Bayar sekarang'; }
    }
  }

  // Tombol "Cek status pembayaran".
  async function proCekStatus(orderId) {
    const ket = document.getElementById('pro-bayar-status');
    const tombolAwal = document.getElementById('pro-cek-tombol');
    const labelAwal = tombolAwal ? tombolAwal.innerHTML : '';
    /* Umpan balik harus terlihat DI TOMBOL. Dulu satu-satunya tanda adalah paragraf
     * abu-abu di bawah kolom, sehingga tombol terasa mati saat diklik (2026-12-02). */
    if (tombolAwal) { tombolAwal.disabled = true; tombolAwal.textContent = 'Memeriksa status…'; }
    if (ket) { ket.classList.add('tampil'); ket.style.color = ''; ket.textContent = 'Memeriksa pesanan ke server…'; }
    let j;
    try {
      j = await proSinkron(orderId);
    } finally {
      const lagi = document.getElementById('pro-cek-tombol');
      if (lagi) { lagi.disabled = false; lagi.innerHTML = labelAwal; }
    }
    if (j.ok && j.aktif) {
      proSuksesBaru = true;
      toast('Pembayaran berhasil. Paket PRO aktif sampai ' + new Date(j.proUntil).toLocaleDateString('id-ID') + '.');
      await proSegarkanLencana();
      await proMuatUlangPanel();
      return;
    }
    if (!ket) return;
    if (!j.ok) { ket.textContent = j.pesan; return; }
    /* Pesan dari server didahulukan: di desktop, "belum ada pesanan" bisa berarti
     * "server belum bisa dihubungi", dan dua keadaan itu butuh tindakan berbeda. */
    if (j.status === 'PENDING') { ket.textContent = j.message || ('Pembayaran belum masuk untuk pesanan ' + (j.orderId || '') + '.'); return; }
    if (j.status === 'NONE') { ket.textContent = j.message || 'Belum ada pesanan paket PRO untuk akun ini.'; return; }
    ket.textContent = 'Status pesanan terakhir: ' + (j.status || 'tidak diketahui') + (j.sudahDiaktifkan ? ' (sudah pernah diaktifkan)' : '') + '.';
    if (!j.aktif) await proMuatUlangPanel();
  }

  /* Membatalkan pesanan yang masih menunggu supaya sekolah bisa memilih metode lain.
   * Server yang memutuskan boleh/tidaknya (menanyakan status ke Midtrans lebih dulu); di sini
   * hanya meminta, lalu memuat ulang panel. Kalau ternyata sudah dibayar, server menjawab
   * PRO_SUDAH_DIBAYAR dan kita arahkan ke jalur penyelarasan yang sama seperti "Cek status". */
  async function proBatalkan(orderId) {
    const ket = document.getElementById('pro-bayar-status');
    const tombol = document.getElementById('pro-batal-tombol');
    const setuju = window.confirm('Batalkan pesanan ini dan pilih metode pembayaran lain?\n\nNomor pembayaran yang sudah terbit tidak bisa dipakai lagi.');
    if (!setuju) return;
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Membatalkan ...'; }
    if (ket) ket.textContent = 'Membatalkan pesanan ...';
    try {
      const r = await fetch('/api/pro/batal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderId ? { orderId } : {})
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j && j.ok) {
        toast('Pesanan dibatalkan. Silakan pilih metode pembayaran lain.');
        await proMuatUlangPanel();
        return;
      }
      if (j && j.code === 'PRO_SUDAH_DIBAYAR') {
        if (ket) ket.textContent = 'Pembayaran pesanan ini ternyata sudah masuk — memverifikasi paket ...';
        await proSinkron(orderId);
        await proMuatUlangPanel();
        return;
      }
      if (ket) ket.textContent = (j && j.error) || 'Gagal membatalkan pesanan. Coba lagi sebentar lagi.';
    } catch (error) {
      if (ket) ket.textContent = 'Gagal membatalkan pesanan: ' + ((error && error.message) || error);
    } finally {
      const lagi = document.getElementById('pro-batal-tombol');
      if (lagi) { lagi.disabled = false; lagi.textContent = 'Batalkan pesanan & pilih metode lain'; }
    }
  }

  async function openProPlans() {
    proPajakTerlihat = false;
    installProPlansStyles();
    document.getElementById('pro-plans-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'pro-plans-modal';
    wrap.className = 'history-modal modal-tengah';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Paket PRO');
    wrap.innerHTML = '<div class="history-modal-card">'
      + '<div class="history-modal-head"><div class="pro-kepala"><span class="kotak-ikon">' + PRO_KARTU + '</span><div><h3>Paket PRO</h3>'
      + '<p>Bayar daring lewat Midtrans, atau aktifkan dengan kode dari admin.</p></div></div>'
      + '<button type="button" class="history-close" id="pro-plans-close" aria-label="Tutup">&times;</button></div>'
      + '<div class="history-modal-body"><div class="pro-produk" id="pro-produk"></div></div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', ev => { if (ev.target === wrap) wrap.remove(); });
    document.getElementById('pro-plans-close').addEventListener('click', () => wrap.remove());

      const [info, status] = await Promise.all([proAmbilInfo(), proAmbilStatus()]);
      if (status) state.proStatus = status;
      if (!document.getElementById('pro-produk')) return; // sudah ditutup sebelum selesai memuat

    // Sengaja TIDAK memilih metode lebih dulu (permintaan pemilik: "kotak pilihan ... dan
    // saat dipilih ia akan menampilkan cara pembayarannya").
    proPasang(info, status);
  }

  $('#theme-toggle')?.addEventListener('click', () => {
    const current = document.body.dataset.theme === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
  $('#account-theme-toggle')?.addEventListener('click', () => {
    const sub = $('#theme-menu');
    const toggle = $('#account-theme-toggle');
    if (!sub || !toggle) return;
    const open = sub.classList.toggle('hidden');
    toggle.setAttribute('aria-expanded', String(!open));
  });
  $$('.theme-menu-item').forEach(btn => btn.addEventListener('click', () => {
    applyTheme(btn.dataset.themeChoice);
    $('#theme-menu')?.classList.add('hidden');
    $('#account-theme-toggle')?.setAttribute('aria-expanded', 'false');
  }));
  updateSidebarYear();
  tampilkanVersiAplikasi();
  const initialTheme = localStorage.getItem(THEME_KEY) || 'system';
  applyTheme(initialTheme, false);


  /* ---------- sidebar ---------- */
  document.querySelectorAll('.nav-item[data-module]').forEach(btn => {
    btn.addEventListener('click', () => switchModule(btn.dataset.module));
  });
  document.querySelectorAll('[data-nav-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const group = document.getElementById(button.getAttribute('aria-controls'));
      if (!group) return;
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      group.hidden = expanded;
    });
  });

  async function bukaDialogUnduhPersediaan() {
    if (!await pastikanAksesPro('rincian-barang')) return;
    const modal = $('#persediaan-unduh-modal');
    if (!modal) return;
    const nama = activeRegionalSchoolName() || state.meta?.namaSekolah || 'Sekolah aktif';
    $('#persediaan-unduh-sekolah-nama').textContent = nama;
    $('#persediaan-unduh-status').textContent = '';
    // Unduh semua sekolah = satu lingkup admin; akun sekolah hanya punya dirinya sendiri.
    $('#persediaan-unduh-semua')?.classList.toggle('hidden', !isRegionalEditorUser());
    modal.classList.remove('hidden');
  }
  function tutupDialogUnduhPersediaan() { $('#persediaan-unduh-modal')?.classList.add('hidden'); }
  async function unduhTemplatePersediaan(mode) {
    const sekolahBtn = $('#persediaan-unduh-sekolah');
    const semuaBtn = $('#persediaan-unduh-semua');
    const status = $('#persediaan-unduh-status');
    [sekolahBtn, semuaBtn].forEach(btn => { if (btn) btn.disabled = true; });
    try {
      const body = JSON.parse(payload());
      const admin = isRegionalEditorUser();
      if (admin && !String(body.npsn || '').trim()) body.npsn = String(state.regionalSelectedNpsn || '').trim();
      if (mode === 'SEKOLAH') {
        if (!body.npsn) throw new Error('Pilih sekolah dulu pada pager PERSEDIAAN.');
        body.rincianOverrides = (state['rincian-barang'] || []).filter(row => row.rowType === 'item')
          .map(row => ({ kodePersediaan: row.kodePersediaan, jumlahBeban: row.jumlahBeban }));
        await download('/api/export-persediaan-template', 'Template Persediaan Barang.xlsx', () => JSON.stringify(body));
        tutupDialogUnduhPersediaan();
      } else {
        if (!admin) throw new Error('Pilihan semua sekolah hanya tersedia untuk akun admin.');
        const headers = await download('/api/admin/export-persediaan-zip', 'Template Persediaan Semua Sekolah.zip', () => JSON.stringify({ periodeId: body.periodeId || '' }));
        const berkas = Number(headers && headers.get('X-Persediaan-Files') || 0);
        const dilewati = Number(headers && headers.get('X-Persediaan-Skipped') || 0);
        const pesan = dilewati > 0
          ? `${berkas} berkas diunduh, ${dilewati} sekolah dilewati. Lihat "INFO - sekolah belum bisa diunduh.txt" di dalam ZIP.`
          : `${berkas || 'Semua'} berkas template persediaan diunduh.`;
        if (status) status.textContent = pesan;
        toast(pesan, dilewati > 0);
        tutupDialogUnduhPersediaan();
      }
    } catch (error) {
      if (status) status.textContent = error.message;
      toast(error.message, true);
    } finally { [sekolahBtn, semuaBtn].forEach(btn => { if (btn) btn.disabled = false; }); }
  }
  $('#dl-persediaan')?.addEventListener('click', bukaDialogUnduhPersediaan);
  $('#persediaan-unduh-close')?.addEventListener('click', tutupDialogUnduhPersediaan);
  $('#persediaan-unduh-sekolah')?.addEventListener('click', () => unduhTemplatePersediaan('SEKOLAH'));
  $('#persediaan-unduh-semua')?.addEventListener('click', () => unduhTemplatePersediaan('SEMUA'));

  /**
   * Kategori R1: saat pindah tab, isi area konten langsung diganti penanda memuat.
   * Tanpa ini, tabel tab SEBELUMNYA tetap terlihat seolah sudah siap selama request
   * berjalan — itulah yang membuat terasa seperti "menampilkan tab lain dulu".
   * Data di state tidak dihapus; hanya tampilannya, dan langsung digantikan hasil
   * render berikutnya.
   */
  function showEditorLoading(moduleKey) {
    const mod = MODULES[moduleKey];
    const tbody = $('#table-body');
    if (!tbody) return;
    const colSpan = mod && Array.isArray(mod.fields) ? Math.max(mod.fields.length, 1) : 12;
    tbody.innerHTML = '<tr><td colspan="' + colSpan + '" class="empty-note">Memuat ' + esc((mod && mod.tableTitle) || 'data') + '\u2026</td></tr>';
  }

  function showViewLoading(label) {
    const host = $('#view-wrap');
    if (!host) return;
    host.innerHTML = '<div class="empty-note">Memuat ' + esc(label || 'data') + '\u2026</div>';
  }

  async function pastikanAksesPro(mod) {
    const role = String(state.currentUser?.role || '');
    if (role === 'SUPER_ADMIN') return true;
    // Permintaan pemilik 2026-11-27: tab PERSEDIAAN diaktifkan juga di akun admin.
    // Datanya BHP sekolah dalam cakupan (bukan data pribadi akun), jadi gerbang PRO
    // sekolah tidak berlaku untuk peran admin regional.
    if (['ADMIN_KECAMATAN', 'ADMIN_KABUPATEN'].includes(role)) return true;
    if (!['USER', 'SEKOLAH'].includes(role)) {
      toast('Tab ini hanya tersedia untuk akun sekolah.', true);
      return false;
    }
    const status = await proAmbilStatus();
    if (!status) {
      toast('Status paket PRO belum bisa diverifikasi. Coba lagi.', true);
      return false;
    }
    state.proStatus = status;
    if (status.aktif) return true;
    state.pendingProModule = mod;
    openProPlans();
    return false;
  }

  function switchModule(mod, opsi = {}) {
    if (mod === 'pengaturan' || mod === 'email-reset-admin') {
      bukaPanelPengaturan();
      $('#panel-settings')?.classList.remove('settings-subview');
      $$('.spanel').forEach(section => section.classList.remove('active'));
      saveLastModule(state.currentUser, 'pengaturan');
      if (mod === 'email-reset-admin') pilihTabPengaturan('reset-email');
      else if (!document.querySelector('.tabs .tab.active:not(.hidden)')) pilihTabPengaturan('kode');
      kontrolSesiTutup();
      loadSettings();
      return;
    }
    /* KEPUTUSAN PEMILIK 2026-12-01: tab PERSEDIAAN dan SPPD dibuka untuk SEMUA akun,
     * termasuk FREE. Sebelumnya keduanya dijaga pastikanAksesPro() dan akun FREE
     * dilempar ke halaman paket. Pembatas PRO sekarang ada di unduhan (tab UNDUH),
     * bukan di tab kerjanya. Jangan pasang kembali pagar di sini tanpa keputusan baru. */
    const previousModule = state.current;
    if (!['rincian-barang', 'persediaan'].includes(mod)) state.previousNonProModule = mod;
    state.current = mod;
    state.page = 1;
    if (REGIONAL_SCHOOL_TABS.has(mod) || REGIONAL_VIEWER_SCHOOL_TABS.has(mod)) state.regionalSchoolIndex = 0;
    document.body.dataset.module = mod;
    saveLastModule(state.currentUser, mod);
    if ($('#view-title')?.textContent.trim() === 'Sheet') $('#view-title').textContent = 'Viewer';
    // Berlaku untuk semua role yang membuka tab editor — akun sekolah sendiri
    // (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
    // ADMIN_KECAMATAN). Hanya nama tampilan yang disesuaikan; hak akses, filter
    // scope, dan data tidak berubah.
    applyRkasNaming();
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.module === mod));
    $$('.panel').forEach(p => p.classList.remove('active'));
    if (!SHEET_MODULES[mod]) {
      // Batalkan respons viewer yang terlambat saat pindah ke editor/pengaturan.
      state.viewModule = null;
      sheetRequestSerial++;
    }

    if (mod === 'arkas' || mod === 'bku' || mod === 'bhp' || mod === 'rincian-barang') {
      $('#panel-editor').classList.add('active');
        if (isRegionalEditorUser() && (mod === 'bku' || mod === 'bhp' || mod === 'rincian-barang')) {
          // Hanya saat benar-benar BERGANTI tab, supaya muat ulang tab yang sama
          // tidak berkedip penanda memuat.
          if (previousModule !== mod) showEditorLoading(mod);
          const select = $('#editor-regional-school-select');
          if (select) select.classList.remove('hidden');
          // Riwayat yang baru dipilih sudah berisi payload lengkap BKU/BHP.
          // Render langsung agar tidak tertimpa request periode aktif yang berbeda.
        // Dulu ada cabang if/else yang dua-duanya memanggil hal yang sama — sudah
        // dirapikan supaya tidak menyesatkan.
        const muat = loadRegionalEditorDataset(mod);
        // PERSEDIAAN admin dihitung dari BHP sekolah terpilih, jadi hitung SETELAH
        // payload sekolah itu selesai dimuat (kalau tidak, tabelnya kosong).
        if (mod === 'rincian-barang') Promise.resolve(muat).then(() => loadRincianBarangEditor());
        } else {
        const select = $('#editor-regional-school-select');
        if (select) select.classList.add('hidden');
        if (mod === 'rincian-barang') {
          if (previousModule !== mod) showEditorLoading(mod);
          loadRincianBarangEditor();
        } else {
          renderEditor();
        }
      }
    } else if (SHEET_MODULES[mod]) {
      $('#panel-view').classList.add('active');
      state.viewModule = mod;
      state.viewMax = 200;
      // Hanya saat benar-benar BERGANTI tab, supaya muat ulang tab yang sama tidak
      // berkedip penanda memuat.
      if (previousModule !== mod) showViewLoading(SHEET_MODULES[mod].title);
      loadSheetView();
    } else if (mod === 'admin-account') {
      bukaPanelPengaturan();
      pilihTabPengaturan('account');
      // Muat daftar sesi + mulai polling hanya selama tab AKUN terbuka.
      kontrolSesiBuka();
    } else if (mod === 'unduh') {
      $('#panel-unduh').classList.add('active');
    } else if (mod === 'impor-paket') {
      // Tab impor paket punya panel sendiri (permintaan pemilik 2026-11-27), tidak lagi
      // menumpang di atas tabel BKU/BHP. Info kelengkapan dimuat saat tab dibuka.
      $('#panel-impor-paket').classList.add('active');
      muatInfoPaket();
      // Perangkat yang menunggu persetujuan ikut dimuat: tanpa persetujuan,
      // kiriman sekolah ditolak, jadi keadaannya harus terlihat dari tab ini.
      muatPerangkat();
    } else if (mod === 'kelola-akun') {
      // Panel KELOLA AKUN dibuat dari JS (lihat pastikanPanelKelolaAkun) dan datanya
      // dimuat saat tab dibuka, sama seperti tab impor paket.
      bukaKelolaAkun();
    } else if (mod === 'persediaan') {
      aktifkanPersediaan();
    }
    if (mod !== 'admin-account') kontrolSesiTutup();
  }

  /**
   * Panel PERSEDIAAN dibuat oleh `kwitansi-ui.js` (index.html zona beku), jadi saat
   * tab tersimpan yang terakhir adalah PERSEDIAAN panelnya bisa BELUM ada ketika
   * halaman dimuat. Tanpa percobaan ulang, area konten akan kosong melompong —
   * itu bug yang pernah terjadi pada tab lain. Jadi: tunggu sebentar, lalu menyerah
   * dengan kembali ke BKU (bukan meninggalkan halaman kosong).
   */
  function aktifkanPersediaan(percobaan) {
    const n = percobaan || 0;
    const panel = document.getElementById('panel-persediaan');
    if (panel) {
      panel.classList.add('active');
      if (window.BospKwitansi && typeof window.BospKwitansi.tampilkan === 'function') {
        window.BospKwitansi.tampilkan();
      }
      return;
    }
    if (n < 40) {
      setTimeout(() => aktifkanPersediaan(n + 1), 150);
      return;
    }
    switchModule('bku');
  }

  /* ========== EDITOR BKU/BHP ========== */
  const fileInput = $('#file-input');
  const regionalFileInput = $('#regional-file-input');
  const importBox = $('#import-box');
  function isRegionalUploadUser() { return Boolean(state.currentUser && state.currentUser.role === 'ADMIN_KECAMATAN'); }
  /*
   * Fitur batch multi-file memang diperuntukkan bagi semua admin, tetapi untuk
   * sementara hanya diaktifkan untuk akun Pro: Super Admin dan Admin Kecamatan
   * Purwadadi. Admin kecamatan lain tetap memakai jalur satu file (upload koreksi).
   */
  function isMultiFileUploadUser() {
    const user = state.currentUser;
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN') return true;
    return user.role === 'ADMIN_KECAMATAN' && /purwadadi/i.test(String(user.kecamatan || ''));
  }
  function isRegionalEditorUser() { return Boolean(state.currentUser && ['ADMIN_KECAMATAN', 'ADMIN_KABUPATEN', 'SUPER_ADMIN'].includes(state.currentUser.role)); }
  let regionalEditorRequest = 0;
  /**
   * Nama sekolah aktif (sekolah yang sedang dipilih / diikuti tombol pager).
   * Hanya untuk role admin regional — akun sekolah tidak punya pilihan sekolah.
   * Mengembalikan string kosong bila namanya belum diketahui.
   */
  function activeRegionalSchoolName() {
    const regional = Boolean(state.currentUser && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(state.currentUser.role));
    if (!regional) return '';
    const npsn = String(state.regionalSelectedNpsn || state.selectedHistoryNpsn || '').trim();
    if (!npsn) return '';
    const found = (state.regionalSyncedSchools || []).find(school => String(school.npsn || '').trim() === npsn);
    const fromList = found && found.nama ? found.nama : '';
    const fromHistory = String(state.selectedHistoryNpsn || '').trim() === npsn ? (state.selectedHistorySchoolName || '') : '';
    return String(fromList || fromHistory || '').trim();
  }

  /**
   * Menempelkan nama sekolah aktif di sebelah judul tabel.
   * Elemen dibuat dari JS dan disisipkan sebagai anak judul, BUKAN ditambahkan ke
   * index.html atau style.css, supaya markup dan CSS yang sudah ada tidak diubah
   * dan tata letak baris judul tetap sama.
   */
  function renderTitleScope(hostSelector, elementId) {
    const host = document.querySelector(hostSelector);
    if (!host) return;
    let scope = document.getElementById(elementId);
    if (!scope) {
      scope = document.createElement('span');
      scope.id = elementId;
      const base = window.getComputedStyle(host);
      scope.style.fontSize = base.fontSize;
      scope.style.fontWeight = base.fontWeight;
      scope.style.color = base.color;
      scope.style.whiteSpace = 'nowrap';
      host.appendChild(scope);
    }
    const name = activeRegionalSchoolName();
    scope.textContent = name ? '\u00a0' + name : '';
  }

  function renderRegionalSchoolSelectors() {
    // Kolom pencarian TIDAK lagi diisi otomatis dengan nama sekolah.
    // Sebelumnya nama sekolah ditulis paksa ke kolom pencarian sehingga terlihat
    // seperti filter yang aktif, padahal itu jejak navigasi — dan satu-satunya cara
    // berpindah sekolah jadi terasa seperti harus mengetik manual. Sekarang nama
    // sekolah aktif tampil di sebelah judul tabel (renderTitleScope), dan kolom
    // pencarian dibiarkan kosong untuk dipakai user mencari sekolah tertentu.
    // Dropdown sekolah tetap disinkronkan dengan NPSN yang sedang aktif.
    const viewSelect = $('#regional-school-select');
    if (viewSelect) viewSelect.value = String(state.regionalSelectedNpsn || '');
    renderTitleScope('#table-title', 'table-title-scope');
    renderTitleScope('#view-title', 'view-title-scope');
  }
  function normalizeSchoolSearch(value) { return String(value || '').trim().toLowerCase(); }
  function resolveRegionalSchoolSearch(value) {
    const q = normalizeSchoolSearch(value);
    if (!q) return null;
    const found = state.regionalSyncedSchools.find(s => normalizeSchoolSearch(s.nama).includes(q) || normalizeSchoolSearch(s.npsn) === q);
    return found ? found.npsn : null;
  }
  async function loadRegionalEditorSchools() {
    if (state.regionalSchoolsLoaded) return state.regionalSyncedSchools;
    if (state.regionalSchoolsRequest) return state.regionalSchoolsRequest;
    state.regionalSchoolsRequest = (async () => {
      const res = await fetch('/api/admin/region/editor-schools');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar sekolah tersinkron gagal dimuat');
      state.regionalSyncedSchools = Array.isArray(data.schools) ? data.schools : [];
      state.regionalSchoolsLoaded = true;
      if (!state.regionalSelectedNpsn && state.regionalSyncedSchools[0]) {
        state.regionalSelectedNpsn = String(state.regionalSyncedSchools[0].npsn);
        state.selectedHistoryNpsn = state.regionalSelectedNpsn;
        state.selectedHistorySchoolName = state.regionalSyncedSchools[0].nama || state.regionalSelectedNpsn;
      }
      renderRegionalSchoolSelectors();
      return state.regionalSyncedSchools;
    })();
    try { return await state.regionalSchoolsRequest; }
    finally { state.regionalSchoolsRequest = null; }
  }
  async function loadRegionalEditorDataset(module) {
    // `rincian-barang` ikut: PERSEDIAAN admin memakai BHP sekolah terpilih, sumber yang sama.
    if (!isRegionalEditorUser() || !['bku', 'bhp', 'rincian-barang'].includes(module)) return;
    const serial = ++regionalEditorRequest;
    try {
      if (!state.regionalSyncedSchools.length) await loadRegionalEditorSchools();
      else renderRegionalSchoolSelectors();
      const npsn = state.regionalSelectedNpsn;
      const baseUrl = npsn ? '/api/admin/region/editor-dataset?npsn=' + encodeURIComponent(npsn) : '/api/admin/region/editor-dataset';
      const url = state.historyGroupId ? baseUrl + (baseUrl.includes('?') ? '&' : '?') + 'historyGroupId=' + encodeURIComponent(state.historyGroupId) : baseUrl;
      const res = await fetch(url);
      const data = await res.json();
      if (serial !== regionalEditorRequest || state.current !== module) return;
      if (!res.ok) throw new Error(data.error || 'Dataset sekolah gagal dimuat');
      const selectedSchool = npsn && Array.isArray(data.schools) ? data.schools.find(s => String(s.npsn) === String(npsn)) : null;
      state.meta = { ...(state.meta || {}), ...(data.school || {}), npsn: data.mode === 'single' ? data.npsn : '', namaSekolah: data.mode === 'single' ? data.school?.nama : (data.school?.nama || ''), periode: data.periode || state.meta.periode };
      state.bku = Array.isArray(data.bku) ? data.bku : [];
      state.bhp = Array.isArray(data.bhp) ? data.bhp : [];
      if (Array.isArray(data.schools) && data.schools.length) state.regionalSyncedSchools = data.schools;
      if (state.regionalSelectedNpsn) {
        const index = regionalSchoolList().findIndex(s => String(s.npsn) === String(state.regionalSelectedNpsn));
        if (index >= 0) state.regionalSchoolIndex = index;
      }
      renderRegionalSchoolPager();
      const sourceFor = type => {
        const item = (data.datasets || []).find(d => String(d.datasetType || d.dataset_type || '').toUpperCase() === type && d.source_filename);
        return item ? item.source_filename : null;
      };
      // File review tetap dipisahkan per tab; jangan menyalin filename BKU ke BHP.
      state.files.bku = sourceFor('BKU');
      state.files.bhp = sourceFor('BHP');
      state.uploadStatus.bku = state.bku.length ? 'success' : 'idle';
      state.uploadStatus.bhp = state.bhp.length ? 'success' : 'idle';
      renderEditor();
    } catch (e) {
      if (serial !== regionalEditorRequest || state.current !== module) return;
      state.bku = []; state.bhp = [];
      renderEditor();
      toast('Gagal memuat data sekolah: ' + e.message, true);
    }
  }
  function syncUploadControl() {
    const regional = isRegionalUploadUser();
    const button = $('#btn-upload');
    const hint = $('#import-hint');
    if (button) button.textContent = regional ? 'Ganti PDF' : 'Ganti PDF';
    if (hint) hint.textContent = isMultiFileUploadUser()
      ? 'Unggah beberapa PDF sekaligus (maks. 50), atau satu PDF untuk sekolah terpilih'
      : (regional ? 'Upload ulang PDF untuk memperbaiki data sekolah terpilih' : 'Unggah file PDF BKU atau BHP');
  }
  // Admin Kecamatan memakai #regional-file-input (`multiple`) untuk batch banyak PDF.
  // Sebelum ini handleRegionalFiles() tidak pernah dipasang ke event mana pun, sehingga
  // jalur upload multi-file tidak bisa dijangkau dari UI sama sekali.
  function openPdfPicker() {
    if (isMultiFileUploadUser() && regionalFileInput) regionalFileInput.click();
    else fileInput.click();
  }
  async function takePdfFiles(files) {
    const list = Array.from(files || []);
    if (!list.length) return;
    // >1 file = batch regional (staging lalu Sinkron). 1 file tetap jalur koreksi sekolah.
    if (isMultiFileUploadUser() && list.length > 1) return handleRegionalFiles(list);
    return handleFile(list[0]);
  }
  $('#btn-upload').addEventListener('click', e => { e.stopPropagation(); openPdfPicker(); });
  importBox.addEventListener('click', () => openPdfPicker());
  fileInput.addEventListener('change', () => { if (fileInput.files.length) handleFile(fileInput.files[0]); });
  regionalFileInput.addEventListener('change', async () => {
    const list = Array.from(regionalFileInput.files || []);
    if (!list.length) return;
    if (isMultiFileUploadUser() && list.length > 1) await handleRegionalFiles(list);
    else { await handleFile(list[0]); regionalFileInput.value = ''; }
  });
  ['dragover', 'drop'].forEach(ev => importBox.addEventListener(ev, e => e.preventDefault()));
  importBox.addEventListener('dragover', () => importBox.classList.add('dragover'));
  importBox.addEventListener('dragleave', () => importBox.classList.remove('dragover'));
  importBox.addEventListener('drop', e => {
    importBox.classList.remove('dragover');
    takePdfFiles(e.dataTransfer.files);
  });

  async function handleRegionalFiles(files) {
    if (!files.length) return;
    if (files.length > 50) { toast('Maksimal 50 file per batch', true); return; }
    toast('Memproses ' + files.length + ' PDF regional ...');
    const fd = new FormData();
    files.forEach(file => fd.append('pdfs', file));
    try {
      const res = await fetch('/api/admin/region/upload-multi', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        const detail = data.errors && data.errors.length ? ` (${data.errors.map(x => x.filename + ': ' + x.error).join('; ')})` : '';
        throw new Error((data.error || 'Upload multi-file gagal') + detail);
      }
      const first = Array.isArray(data.groups) ? data.groups[0] : null;
      if (first) {
        state.meta = { npsn: first.npsn, namaSekolah: first.school, periode: `${first.year}-S${first.semester}`, kecamatan: state.currentUser.kecamatan || state.meta.kecamatan || '', kabupaten: 'Subang', provinsi: 'Jawa Barat' };
        state.bku = first.bku || [];
        state.bhp = first.bhp || [];
        // Sumber PDF diambil dari berkas yang benar-benar membentuk kelompok ini.
        // Menebak dari nama berkas saja bisa gagal (mis. "20232668.pdf" tanpa kata
        // BKU/BHP), dan tab akan tampak kosong padahal barisnya sudah dimuat.
        const sourceLabel = (Array.isArray(first.files) && first.files.length ? first.files : files.map(x => x.name)).join(', ');
        state.files.bku = state.bku.length ? sourceLabel : null;
        state.files.bhp = state.bhp.length ? sourceLabel : null;
        state.uploadStatus.bku = state.bku.length ? 'success' : 'idle';
        state.uploadStatus.bhp = state.bhp.length ? 'success' : 'idle';
        // Sekolah aktif ikut dipindah ke kelompok pertama supaya tab regional
        // punya konteks sekolah dan tidak tampil kosong.
        state.regionalSelectedNpsn = first.npsn || state.regionalSelectedNpsn || null;
        // Mendarat di editor yang benar-benar memuat baris PDF pertama. Sebelumnya
        // selalu pindah ke REKAP, dan tab itu butuh sekolah aktif yang belum dipilih
        // sehingga admin melihat layar kosong walau unggahannya berhasil.
        state.current = state.bku.length ? 'bku' : (state.bhp.length ? 'bhp' : state.current);
      }
      state.regionalStaged = Array.isArray(data.groups) ? data.groups : [];
      persistWorkbook();
      syncUploadControl();
      renderRegionalSchoolSelectors();
      toast(`${state.regionalStaged.length} kelompok file siap disinkronkan`);
      switchModule(state.current);
    } catch (e) { toast('Gagal: ' + e.message, true); }
    finally { regionalFileInput.value = ''; }
  }

  async function handleFile(file) {
    const uploadModule = state.current;
    state.uploadStatus[uploadModule] = 'idle';
    renderEditor();
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      state.uploadStatus[uploadModule] = 'failed';
      renderEditor();
      toast('File harus berformat PDF', true);
      return;
    }
    const isArkas = uploadModule === 'arkas';
    toast('Memproses ' + (isArkas ? 'PDF RKAS ' : '') + file.name + ' ...');
    const fd = new FormData();
    fd.append('pdf', file);
    try {
      const url = isArkas ? '/api/upload-arkas' : (isRegionalUploadUser() ? '/api/admin/region/upload-correction' : '/api/upload');
      if (isRegionalUploadUser() && !isArkas) fd.append('npsn', state.regionalSelectedNpsn || state.meta.npsn || '');
      const res = await fetch(url, { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload gagal');
       if (isArkas) {
         state.pdfReviewFilename = data.filename || file.name;
         Object.assign(state.meta, data.meta || {});

        applyAccountRegionMeta();
        state.arkas = normalizeArkasRows(data.rows);
        state.arkasMeta = data.meta || {};
        state.arkasFile = data.filename || file.name;
        state.files.arkas = state.arkasFile;
        state.uploadStatus.arkas = 'success';
        persistWorkbook();
         switchModule('arkas');
         // Teks ini tampil untuk semua role pengguna tab editor: akun sekolah
         // sendiri (USER / SEKOLAH) dan editor regional (SUPER_ADMIN,
         // ADMIN_KABUPATEN, ADMIN_KECAMATAN). Hanya sebutannya yang berubah.
         addNotification('PDF RKAS siap direview', state.arkasFile + ' berhasil dimuat.', 'success');
         toast(state.arkas.length + ' baris RKAS berhasil diimpor');

        return;
      }
       if (isRegionalUploadUser()) {
         state.pdfReviewFilename = data.filename || file.name;
         Object.assign(state.meta, data.meta || {});

        state.bku = data.bku || [];
        state.bhp = data.bhp || [];
        // PDF koreksi hanya mengaktifkan tab yang benar-benar mendapat data.
        // Jangan membuat Review PDF palsu di tab lain.
        if (state.bku.length) state.files.bku = data.filename || file.name;
        if (state.bhp.length) state.files.bhp = data.filename || file.name;
        state.uploadStatus.bku = state.bku.length ? 'success' : 'idle';
        state.uploadStatus.bhp = state.bhp.length ? 'success' : 'idle';
        persistWorkbook();
        renderEditor();
         addNotification('PDF baru siap direview', state.pdfReviewFilename + ' berhasil dimuat ke editor.', 'success');
         toast('Data koreksi berhasil dimuat ke editor. Klik Sinkron untuk menyimpan.');
         return;

      }
       state.pdfReviewFilename = data.filename || file.name;
       Object.assign(state.meta, data.meta || {});
       applyAccountRegionMeta();

      if (data.bku && data.bku.length) { state.bku = data.bku; state.files.bku = data.filename || file.name; }
      else state.files.bku = null;
      if (data.bhp && data.bhp.length) { state.bhp = data.bhp; state.files.bhp = data.filename || file.name; }
      else state.files.bhp = null;
      state.viewEdits.PAJAK = {};
      autoFillBKU(state.bku);
      // Auto-fill nomor bukti harus ikut masuk ke staging runtime agar engine PAJAK membacanya.
      const stageRes = await fetch('/api/stage-payload', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ npsn: state.meta.npsn, meta: state.meta, periode: computePeriode(state.bku), bku: state.bku, bhp: state.bhp, derivedSnapshot: state.derivedSnapshot, adminPeriod: state.activeAdminPeriod || null, metadata: { rekap_edits: state.viewEdits['Rekap_Semester I'] || {}, document_edits: state.documentEdits } })
      });
      const stageData = await stageRes.json().catch(() => ({}));
      if (stageRes.ok && stageData.derived) state.derivedSnapshot = stageData.derived;
      state.current = (data.bku && data.bku.length) ? 'bku' : (data.bhp && data.bhp.length ? 'bhp' : state.current);
      if (data.bku && data.bku.length) state.uploadStatus.bku = 'success';
      if (data.bhp && data.bhp.length) state.uploadStatus.bhp = 'success';
      persistWorkbook();
      switchModule(state.current);
       addNotification('PDF baru siap direview', state.pdfReviewFilename + ' berhasil dimuat ke editor.', 'success');
       toast((data.bku ? data.bku.length : 0) + ' baris BKU, ' + (data.bhp ? data.bhp.length : 0) + ' baris BHP diimpor');

    } catch (e) {
      state.uploadStatus[uploadModule] = 'failed';
      renderEditor();
      toast('Gagal: ' + e.message, true);
    }
  }

  /* Auto-fill: saldo awal dapat kode rekening; baris transaksi tanpa bukti dapat BBU */
  function nextNoBukti(rows) {
    let max = 0;
    for (const r of rows) {
      const m = /^(BBU|BNU)\s*(\d+)/i.exec(String(r.nomorBukti || '').trim());
      if (m) max = Math.max(max, parseInt(m[2], 10));
    }
    return 'BBU' + String(max + 1).padStart(2, '0');
  }
  function autoFillBKU(rows) {
    const st = state.settings || {};
    const saldoCode = st.saldoKode || '4.1.4.17.002';
    const penerimaanCode = st.penerimaanKode || '4.2.01.01.04.001';
    let maxBbu = 0;
    let maxBnu = 0;
    for (const r of rows) {
      const m = /^(BBU|BNU)\s*(\d+)/i.exec(String(r.nomorBukti || '').trim());
      if (!m) continue;
      if (/^BNU/i.test(m[1])) maxBnu = Math.max(maxBnu, parseInt(m[2], 10));
      else maxBbu = Math.max(maxBbu, parseInt(m[2], 10));
    }
    let firstBank = false, firstTunai = false;
    const nextExistingBnu = start => {
      for (let j = start; j < rows.length; j++) {
        const m = /^BNU\s*\d+/i.exec(String(rows[j].nomorBukti || '').trim());
        if (m) return String(rows[j].nomorBukti).trim();
      }
      return '';
    };
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const r = rows[rowIndex];
      const u = String(r.uraian || '').trim();
      const isSaldoBank = /^Saldo\s+Bank/i.test(u);
      const isSaldoTunai = /^Saldo\s+(Tunai|Kas)/i.test(u);
      const isTerimaDana = /^Terima\s+Dana\b/i.test(u);
      const isTerimaNonDana = /^Terima\b/i.test(u) && !isTerimaDana;
      const isTerimaPajak = /^Terima\s+(PPN|Pajak)\b/i.test(u);
      const isSetorPajak = /^Setor\s+(PPN|Pajak)\b/i.test(u);
      if (isSaldoBank && !firstBank) { firstBank = true; if (!r.kodeRekening) r.kodeRekening = saldoCode; }
      else if (isSaldoTunai && !firstTunai) { firstTunai = true; if (!r.kodeRekening) r.kodeRekening = saldoCode; }
      else if (isTerimaDana && !r.kodeRekening) r.kodeRekening = penerimaanCode;

      // Penerimaan pajak memakai BNU. Jika parser sebelumnya memberi BBU,
      // ubah ke BNU agar pasangan setor di bawahnya dapat berbagi bukti yang sama.
      if (isTerimaNonDana) {
        // Semua Terima selain Terima Dana mengambil BNU kelompok belanja
        // berikutnya; ini mencakup PPN, pajak, dan Terima SIPLah biasa.
        r.nomorBukti = nextExistingBnu(rowIndex + 1);
        continue;
      }
      // Semua baris Setor mengikuti pola manual: nomor bukti kosong.
      if (isSetorPajak || /^Setor\b/i.test(u)) {
        r.nomorBukti = '';
        continue;
      }

      const isNontrans = /^(Saldo\s+(Bank|Tunai|Kas|Awal)|Bunga\s+Bank|Pajak\s+Bunga)/i.test(u);
      const isSetor = /(^|\s)Setor/i.test(u);
      if (!r.nomorBukti && r.kodeRekening && !isNontrans && !isSetor) {
        maxBbu += 1;
        r.nomorBukti = 'BBU' + String(maxBbu).padStart(2, '0');
      }
    }
  }

  /* Nama yang tampil memakai istilah RKAS (Rencana Kegiatan dan Anggaran
   * Sekolah). Label sidebar dan judul modul ARKAS berada di zona beku
   * (public/index.html serta region MODULES di public/app.js), jadi penyesuaian
   * dilakukan di lapisan tampilan tanpa menyentuh berkas/region itu — penjaga
   * zona beku tetap utuh.
   * Lingkup role: berlaku untuk semua role yang membuka tab editor — akun sekolah
   * sendiri (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
   * ADMIN_KECAMATAN). Ini penyesuaian nama tampilan saja; hak akses, filter scope,
   * dan data tidak berubah.
   * Pengenal internal sengaja TIDAK diubah karena memutus fungsi: key modul
   * 'arkas', data-module="arkas", datasetType 'ARKAS', endpoint /api/upload-arkas
   * dan /api/export-arkas, nama sheet ARKAS di template, serta kelas CSS arkas-*. */
  function applyRkasNaming() {
    const button = document.querySelector('.nav-item[data-module="arkas"]');
    if (!button) return;
    for (const node of Array.from(button.childNodes)) {
      if (node.nodeType === 3 && node.textContent.trim() === 'ARKAS') node.textContent = 'RKAS';
    }
  }

  /* Ganti sebutan ARKAS -> RKAS pada judul yang sudah dirender. Hanya simpul teks
   * yang diubah, supaya lencana nama sekolah di sebelah judul tetap utuh. */
  function applyRkasText(element) {
    if (!element) return;
    for (const node of Array.from(element.childNodes)) {
      if (node.nodeType === 3 && /ARKAS/.test(node.textContent)) {
        node.textContent = node.textContent.replace(/ARKAS/g, 'RKAS');
      }
    }
  }

  /* Laporan Rincian Barang: kode dan hierarki dihitung server dari baris BHP.
   * Sisa stok disimpan lokal per NPSN; hanya kolom jumlah beban yang dapat diedit. */
  const KUNCI_SISA_PERSEDIAAN = 'bosp.persediaan.sisa';
  function npsnPersediaan() { return String(state.meta?.npsn || ''); }
  function muatSisaPersediaan() {
    try {
      const semua = JSON.parse(localStorage.getItem(KUNCI_SISA_PERSEDIAAN) || '{}');
      return semua[npsnPersediaan()] || {};
    } catch (_) { return {}; }
  }
  function simpanSisaPersediaan(peta) {
    try {
      const semua = JSON.parse(localStorage.getItem(KUNCI_SISA_PERSEDIAAN) || '{}');
      semua[npsnPersediaan()] = peta;
      localStorage.setItem(KUNCI_SISA_PERSEDIAAN, JSON.stringify(semua));
    } catch (_) { /* localStorage opsional */ }
  }
  function badanPersediaan(sisa) {
    return {
      // Admin regional: `state.meta.npsn` bisa kosong saat payload dimuat per kecamatan,
      // jadi sekolah terpilih dipakai sebagai cadangan supaya scope tetap terkirim.
      npsn: npsnPersediaan() || String(state.regionalSelectedNpsn || ''), meta: state.meta || {},
      items: (state.bhp || []).map((row, index) => ({
        tanggal: row.tanggal || '', indeks: index, uraian: row.uraian || '',
        kodeRekening: row.kodeRekening || '', kodeBelanja: row.kodeRekening || '',
        jumlah: row.jumlah, hargaSatuan: row.hargaSatuan, realisasi: row.realisasi,
        idBarang: row.idBarang || '', sisa: sisa[index] !== undefined ? sisa[index] : 0
      }))
    };
  }
  function hitungRingkasanRincian(rows) {
    const items = (rows || []).filter(row => row && row.rowType === 'item');
    (rows || []).filter(row => row && row.rowType === 'category').forEach(category => {
      const prefix = String(category.kodePersediaan || '');
      const children = items.filter(item => String(item.kodePersediaan || '').startsWith(prefix + '.'));
      category.beban = children.reduce((total, item) => total + parseMoney(item.beban), 0);
      category.totalSaldoAkhir = children.reduce((total, item) => total + parseMoney(item.totalSaldoAkhir), 0);
    });
    return rows;
  }
  async function loadRincianBarangEditor() {
    const mod = 'rincian-barang';
    try {
      const response = await fetch('/api/persediaan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(badanPersediaan(muatSisaPersediaan()))
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 402 || data.code === 'PRO_REQUIRED') {
          state.pendingProModule = mod;
          openProPlans();
          switchModule(state.previousNonProModule || 'bku', { proVerified: true });
          return;
        }
        const error = new Error(data.error || 'Gagal memetakan data BHP ke Persediaan.');
        error.status = response.status;
        error.code = data.code;
        throw error;
      }
      const sisa = muatSisaPersediaan();
      const itemSequence = new Map();
      let kategori7 = 0, kategori9 = 0, kategori12 = 0;
      state[mod] = (data.baris || []).map(row => {
        if (!row.barang) {
          if (row.level === 2) kategori7++;
          else if (row.level === 3) kategori9++;
          else kategori12++;
          return { rowType: 'category', hierarchyLevel: row.level, kodePersediaan: row.kode, uraian: row.uraian, jumlahBeli: '', satuanBeli: '', hargaBeli: '', pembelian: row.beli || 0, jumlahSaldoAkhir: '', satuanSaldoAkhir: '', hargaSaldoAkhir: '', totalSaldoAkhir: row.saldo || 0, jumlahBeban: '', satuanBeban: '', hargaBeban: '', beban: row.beban || 0 };
        }
        const seq = (itemSequence.get(row.kode) || 0) + 1;
        itemSequence.set(row.kode, seq);
        const code = row.kode + '.' + String(seq).padStart(3, '0');
        const jumlahBeli = Number(row.jumlah) || 0;
        const harga = Number(row.harga) || 0;
        const jumlahSaldoAkhir = Math.max(0, Math.min(Number(sisa[code]) || 0, jumlahBeli));
        const jumlahBeban = Math.max(0, jumlahBeli - jumlahSaldoAkhir);
        return { rowType: 'item', hierarchyLevel: row.level, kodePersediaan: code, uraian: row.uraian, subUraian: '', jumlahBeli, satuanBeli: row.satuan || '', hargaBeli: harga, pembelian: row.beli || 0, jumlahSaldoAkhir, satuanSaldoAkhir: row.satuan || '', hargaSaldoAkhir: harga, totalSaldoAkhir: jumlahSaldoAkhir * harga, jumlahBeban, satuanBeban: row.satuan || '', hargaBeban: harga, beban: jumlahBeban * harga };
      });
      hitungRingkasanRincian(state[mod]);
      state.rincianHierarchyCounts = [kategori7, kategori9, kategori12];
      if ((data.belumTerpetakan || []).length) toast(data.belumTerpetakan.length + ' baris BHP belum memiliki mapping kode persediaan.', true);
      renderEditor();
    } catch (error) {
      if (error && (error.status === 402 || error.code === 'PRO_REQUIRED')) {
        state.pendingProModule = mod;
        openProPlans();
        switchModule(state.previousNonProModule || 'bku', { proVerified: true });
        return;
      }
      state[mod] = [];
      renderEditor();
      toast('Gagal memuat Rincian Barang: ' + error.message, true);
    }
  }

  function renderEditor() {
    applyAccountRegionMeta();
    if (state.current === 'arkas') {
      state.arkas = normalizeArkasRows(state.arkas);
    }
    const mod = MODULES[state.current];
    const rows = state[state.current] || [];
    const dataRows = state.current === 'arkas' ? rows.filter(r => r.rowType !== 'total') : rows;

    /* Periode header dihitung SEKALI di sini dan dipakai judul + subjudul, supaya
     * bar atas dan subjudul tidak pernah bertentangan. */
    const infoPeriode = infoPeriodeTampilan();
    $('#page-title').textContent = mod.title;
    // ARKAS selalu satu tahun anggaran (Januari–Desember), jadi tahunnya saja yang ikut;
    // BKU/BHP memakai rentang bulan periode datanya.
    $('#page-subtitle').textContent = state.current === 'arkas'
      ? 'Periode Januari s/d Desember ' + (infoPeriode && infoPeriode.tahun ? infoPeriode.tahun : new Date().getFullYear())
      : (infoPeriode ? 'Periode ' + infoPeriode.rangeLabel : mod.period);
    const admin = isAdminUser(state.currentUser);
    const regionalEditor = admin && (state.current === 'bku' || state.current === 'bhp');
    const exportOnlyEditor = state.current === 'rincian-barang';
    const editorPanel = $('#panel-editor');
    releaseAdminBootState();
    // Pemilik (2026-09-13): "sekarang bener bro ga salah dalam posisi dan ukuran cardnya.
    // yang salah gua kurang kalimat 'MENGGANTIKAN POSISI CARD UNGGAH PDF' dalam mode ringkas.
    // jadi sekarang kelihatan banyak ruang kosong tampilannya."
    // Karena itu mode ringkas DIPAKAI kembali (dialah yang menghapus ruang kosong), dan kartu
    // SALDO & PENERIMAAN dipindahkan ke slot yang SAMA dengan tempat card unggah PDF berada —
    // menggantikan POSISINYA. Tidak ada satu pun ukuran/lebar yang dikarang di sini: yang
    // dipakai hanya slot yang sudah ada (#editor-import-slot) milik tata letak aplikasi.
    if (editorPanel) editorPanel.classList.toggle('regional-editor-compact', regionalEditor);
    const kartuRingkas = editorPanel ? editorPanel.querySelector('.cards-row') : null;
    const slotKartuRingkas = $('#editor-import-slot');
    const kolomKartu = editorPanel ? editorPanel.querySelector('.summary-col') : null;
    if (kartuRingkas && slotKartuRingkas && kolomKartu) {
      if (regionalEditor) slotKartuRingkas.appendChild(kartuRingkas);
      else if (kartuRingkas.parentElement !== kolomKartu) kolomKartu.insertBefore(kartuRingkas, kolomKartu.firstElementChild);
    }
    const identitas = $('#school-info');
    if (identitas) identitas.classList.toggle('hidden', exportOnlyEditor);
    const summaryCards = editorPanel ? editorPanel.querySelector('.cards-row') : null;
    if (summaryCards) summaryCards.classList.toggle('hidden', exportOnlyEditor);
    const miniSummary = $('#rincian-toolbar-summary');
    if (miniSummary) miniSummary.classList.toggle('hidden', !exportOnlyEditor);
    const importBoxEl = $('#import-box');
    const importSlot = $('#editor-import-slot');
    const schoolImportSlot = $('#school-import-slot');
    if (importBoxEl) {
      if (regionalEditor && importSlot) importSlot.appendChild(importBoxEl);
      else if (schoolImportSlot) schoolImportSlot.appendChild(importBoxEl);
      // Peran admin: card unggah PDF disembunyikan. Fungsinya pindah ke tombol toolbar
      // (khusus Admin Kecamatan), jadi tidak ada kemampuan yang hilang.
      importBoxEl.classList.toggle('hidden', regionalEditor || exportOnlyEditor);
    }
    // Panel impor paket .bosp TIDAK lagi menumpang di tab BKU/BHP (permintaan pemilik
    // 2026-11-27): ia punya tab sendiri (#panel-impor-paket) dan dimuat saat tab itu
    // dibuka, jadi renderEditor tidak boleh menyentuhnya.
    // B.1 nomor 1 (2026-09-18): tata letak per peran sudah FINAL di titik ini — kelas compact,
    // posisi kartu ringkas, serta posisi dan sembunyi/tampilnya card unggah PDF. Baru sekarang
    // `role-pending` dilepas. Terukur sebelum perbaikan ini: card unggah PDF sempat tampil
    // 76,6-133,2 ms (lebar penuh 1584 px) karena kelas dilepas lebih awal daripada penyembunyian.
    document.body.classList.replace('role-pending', admin ? 'role-admin' : 'role-school');
    syncUploadControl();
    const displayName = admin ? adminDisplayName(state.currentUser) : (state.meta.namaSekolah || 'SD NEGERI SIDAMEKAR');
    const displayScope = admin ? adminDisplayScope(state.currentUser) : displayName;
    document.querySelectorAll('[data-school]').forEach(el => { el.textContent = displayScope; });
    // Judul bar atas memakai tahun/semester periode yang sedang dibuka (bukan konstanta).
    $('#brand-title').textContent = admin ? displayName : judulKertasKerja(infoPeriode);
    $('#brand-school').textContent = displayScope;
    const avatarLabel = $('#avatar');
    if (avatarLabel) avatarLabel.textContent = (admin ? displayName : (state.meta.namaSekolah || 'SD')).slice(0, 2).toUpperCase();
    $('#table-title').textContent = mod.tableTitle;
    // Nama sekolah aktif tampil di sebelah judul tabel. Berjalan untuk seluruh
    // tab editor: ARKAS, BKU, dan BHP.
    renderTitleScope('#table-title', 'table-title-scope');
    $('#row-count').textContent = dataRows.length + ' baris';
    $('#btn-excel').title = state.current === 'arkas' ? 'Unduh hasil mapping RKAS (file terpisah)' : 'Unduh Excel BOSP';
    // Semua unduhan dipusatkan di tab UNDUH. Tombol toolbar BKU/BHP
    // disembunyikan untuk sekolah maupun seluruh role admin.
    const hideEditorDownloads = ['bku', 'bhp', 'rincian-barang'].includes(state.current);
    $('#btn-excel').classList.toggle('hidden', hideEditorDownloads);
    // Tombol "Unduh PDF" di toolbar editor sudah dihapus: fungsinya tidak
    // berhubungan dengan tab editor mana pun (di ARKAS pun ia mengunduh PDF
    // BKU/BHP), dan seluruh unduhan sudah dipusatkan di tab UNDUH.

    $('#si-npsn').textContent = state.meta.npsn || '-';
    $('#si-nama').textContent = state.meta.namaSekolah || '-';
    const schoolKecamatan = state.meta.kecamatan || (state.currentUser && state.currentUser.kecamatan) || '';
    const schoolKabupaten = state.meta.kabupaten || (state.currentUser && state.currentUser.kabupaten) || 'Subang';
    const schoolProvinsi = state.meta.provinsi || (state.currentUser && state.currentUser.provinsi) || 'Jawa Barat';
    $('#si-kecamatan').textContent = state.meta.alamat || (schoolKecamatan ? `Kec. ${schoolKecamatan}` : '-');
    $('#si-kabupaten').textContent = schoolKabupaten;
    $('#si-provinsi').textContent = `Kab. ${schoolKabupaten}, Prov. ${schoolProvinsi}`;
    const showSourceFund = state.current === 'bku' || state.current === 'bhp';
    $('#si-sumber-label').textContent = showSourceFund ? 'SUMBER DANA' : (state.current === 'rincian-barang' ? 'LAPORAN' : 'TRIWULAN');
    $('#si-sumber').textContent = showSourceFund ? (state.meta.sumberDana || '-') : (state.current === 'rincian-barang' ? 'Persediaan dari BHP' : (state.meta.triwulan || 'I, II, III dan IV'));
    const addressBlock = $('#school-info .si-address-block');
    if (addressBlock) addressBlock.setAttribute('aria-label', 'Alamat sekolah');

    $('#sum-1-label').textContent = mod.sum1.label;
    $('#sum-2-label').textContent = mod.sum2.label;
    $('#sum-1-value').textContent = mod.sum1.calc(dataRows);
    $('#sum-2-value').textContent = mod.sum2.calc(dataRows);
    if (state.current === 'rincian-barang') {
      const itemRows = dataRows.filter(row => row.rowType === 'item');
      const totalBeli = sum(itemRows, 'pembelian');
      $('#page-title').textContent = 'RINCIAN BARANG PERSEDIAAN';
      $('#page-subtitle').textContent = 'Pemetaan dari data BHP';
      $('#table-title').textContent = 'Rincian Barang Persediaan';
      // Judul mengikuti sekolah aktif, persis seperti BKU/BHP:
      // "Rincian Barang Persediaan — SD NEGERI SIDAMEKAR".
      renderTitleScope('#table-title', 'table-title-scope');
      const jumlah = document.getElementById('rincian-toolbar-count');
      const pembelian = document.getElementById('rincian-toolbar-purchase');
      if (jumlah) jumlah.textContent = itemRows.length.toLocaleString('id-ID');
      if (pembelian) pembelian.textContent = fmtNum(totalBeli);
      const info = $('#page-info');
      if (info) info.textContent = dataRows.length.toLocaleString('id-ID') + ' baris · Total pembelian ' + fmtNum(totalBeli);
    }

    const fname = state.current === 'arkas' ? state.arkasFile : state.files[state.current];
    const uploadStatus = state.uploadStatus[state.current] || 'idle';
    const hasCurrentTabPdf = Boolean(fname && uploadStatus !== 'failed');
    // Aturan tombol toolbar per peran (permintaan pemilik 2026-09-13):
    //   Super Admin & Admin Kabupaten -> tombolnya TIDAK ADA sama sekali
    //                                   (Review Data / Review PDF dibatalkan untuk keduanya).
    //   Admin Kecamatan               -> tombolnya GANTI PUNGSI menjadi pengunggah PDF,
    //                                   sebab card unggah PDF-nya dihapus untuk peran admin.
    //   Sekolah                       -> tetap Review PDF seperti sebelumnya.
    const peranSekarang = state.currentUser ? state.currentUser.role : '';
    const tombolDitiadakan = exportOnlyEditor || peranSekarang === 'SUPER_ADMIN' || peranSekarang === 'ADMIN_KABUPATEN';
    const tombolUnggahKecamatan = peranSekarang === 'ADMIN_KECAMATAN';
    const addButton = $('#btn-add-row');
    if (tombolDitiadakan) {
      addButton.className = 'btn-outline hidden';
      addButton.innerHTML = '';
      addButton.dataset.action = '';
    } else if (tombolUnggahKecamatan) {
      addButton.className = 'btn-review-pdf';
      addButton.innerHTML = '<img class="numbered-icon" src="/ref-assets/Penggantian%20Icon/6.png" alt="" />'
        + (fname ? 'Ganti PDF' : 'Pilih/Unggah PDF');
      addButton.dataset.action = 'upload-pdf';
    } else if (hasCurrentTabPdf) {
      addButton.className = 'btn-review-pdf';
      addButton.innerHTML = '<img class="numbered-icon" src="/ref-assets/Penggantian%20Icon/6.png" alt="Review PDF" />Review PDF';
      addButton.dataset.action = 'review-pdf';
    } else if (uploadStatus === 'failed') {
      addButton.className = 'btn-viled-file';
      addButton.innerHTML = '<svg class="ico"><use href="#i-warning"/></svg>Viled File';
      addButton.dataset.action = 'viled-file';
    } else {
      // ARKAS/BKU/BHP read-only: tidak ada aksi "Tambah Baris", jadi tombolnya
      // disembunyikan. Status Review PDF dan Viled File di atas tetap berfungsi.
      addButton.className = 'btn-outline hidden';
      addButton.innerHTML = '';
      addButton.dataset.action = '';
    }
    if (fname) {
      $('#import-file').textContent = fname;
        const importedCount = state.current === 'arkas' ? rows.filter(r => r.rowType !== 'total').length : rows.length;
        $('#import-hint').textContent = importedCount + ' baris PDF telah diimpor ke tabel';

      $('#btn-upload').textContent = 'Ganti PDF';
    } else {
      const jumlahBarisAda = state.current === 'arkas' ? rows.filter(r => r.rowType !== 'total').length : rows.length;
      if (jumlahBarisAda > 0) {
        // Data ADA tetapi nama berkas sumbernya tidak tercatat — lazim pada data
        // lama yang disinkronkan sebelum nama berkas ikut dikirim. Kotak ini tidak
        // boleh berbunyi "Belum ada file PDF": tabel berisi data tidak boleh
        // mengaku belum pernah ada berkas, karena pengguna lalu merasa belum pernah
        // mengunggah apa pun dan kehilangan jejak asal datanya.
        // Cakupan role: berlaku untuk akun sekolah sendiri (USER / SEKOLAH) maupun
        // editor regional (SUPER_ADMIN, ADMIN_KABUPATEN, ADMIN_KECAMATAN) — hanya
        // teks tampilan yang dibedakan, bukan hak akses atau filter scope.
        $('#import-file').textContent = 'Berkas PDF tidak tercatat';
        $('#import-hint').textContent = jumlahBarisAda + ' baris dari sinkronisasi; nama berkas sumber belum tercatat';
      } else {
        $('#import-file').textContent = 'Belum ada file PDF';
        // Tampil untuk akun sekolah sendiri (USER / SEKOLAH) dan editor regional
        // (SUPER_ADMIN, ADMIN_KABUPATEN, ADMIN_KECAMATAN); hanya sebutan namanya.
        $('#import-hint').textContent = 'Unggah file PDF ' + (state.current === 'arkas' ? 'RKAS' : state.current.toUpperCase());
      }
      $('#btn-upload').textContent = 'Pilih PDF';
    }

    renderTable(mod, rows);
  }

  const PAGE_SIZE = 16;
  /* Jarak aman saat tombol pager menggulir ke baris tujuan (supaya baris tidak
   * tertutup bilah judul tabel). Dipakai DUA tempat yang harus sejalan: saat
   * menggulir, dan saat menebak halaman dari posisi gulir — kalau tidak sejalan,
   * label meleset satu halaman tepat setelah tombol pager ditekan.
   * Pager baris ini dipakai semua role yang membukanya: akun sekolah sendiri
   * (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
   * ADMIN_KECAMATAN). Sengaja tidak digate ke admin; hanya tampilan, tidak
   * membuka akses data apa pun. */
  const PAGER_SCROLL_OFFSET = 42;

  function renderTable(mod, rows) {
    const head = $('#table-head');
    head.innerHTML = '';
    const tr = document.createElement('tr');
     const showSyntheticNo = state.current !== 'arkas';
     if (showSyntheticNo) {
       const thNo = document.createElement('th');
       thNo.textContent = 'NO';
       tr.appendChild(thNo);
     }
     mod.fields.forEach(f => {
       const th = document.createElement('th');
       let label = state.current === 'arkas' && f[0] === 'noUrut' ? 'NO' : f[1];
       // Label BHP ini hanya untuk tampilan tabel; struktur data/download tetap sama.
       if (state.current === 'bhp' && f[0] === 'jumlah') {
         label = 'Qty';
         th.classList.add('bhp-qty-head');
       }
       if (state.current === 'bhp' && ['kodeKegiatan', 'nomorBukti', 'hargaSatuan'].includes(f[0])) {
         label = ({ kodeKegiatan: 'KODE\nKEGIATAN', nomorBukti: 'NOMOR\nBUKTI', hargaSatuan: 'HARGA\nSATUAN' })[f[0]];
         th.classList.add('bhp-wrap-head');
       }
       th.textContent = label;
       tr.appendChild(th);
     });
     // ARKAS, BKU, dan BHP memuat data resmi ARKAS pemerintah sehingga bersifat
     // read-only (docs/SCOPE-GABUNGAN-BOSP.md §2.2 & §3): kolom AKSI tidak dirender
     // di ketiga tab editor ini. Tidak mengubah state maupun hasil download.
     const showAction = false;
    if (showAction) {
      const thAct = document.createElement('th');
      thAct.textContent = 'AKSI';
      tr.appendChild(thAct);
    }
    head.appendChild(tr);

      const isArkas = state.current === 'arkas';
      const isRincian = state.current === 'rincian-barang';
      if (isRincian) {
        const groups = [['KODE REKENING', 1], ['URAIAN', 1], ['PEMBELIAN', 4], ['SALDO AKHIR', 4], ['BEBAN PERSEDIAAN', 4]];
        const top = document.createElement('tr');
        const bottom = document.createElement('tr');
        const nomor = document.createElement('th');
        nomor.textContent = 'NO'; nomor.rowSpan = 2; top.appendChild(nomor);
        for (const [title, span] of groups) {
          const th = document.createElement('th'); th.textContent = title; th.colSpan = span;
          if (span === 1) th.rowSpan = 2;
          top.appendChild(th);
          if (span > 1) ['Jumlah', 'Satuan', 'Harga', 'Total'].forEach(label => { const sub = document.createElement('th'); sub.textContent = label; bottom.appendChild(sub); });
        }
        head.replaceChildren(top, bottom);
        const subheader = bottom;
        for (const groupRow of [top, bottom]) Array.from(groupRow.children).forEach((cell, index) => {
          if (groupRow === bottom || (index >= 2 && index <= 4)) cell.classList.add('num');
        });
        const isItemRow = row => row && row.rowType === 'item';
        mod.fields = mod.fields.filter(field => field[0] !== 'subUraian');
      }
      const totalRows = isArkas ? rows.filter(r => r.rowType !== 'total') : rows;

    const totalRowsCount = totalRows.length;
    const totalPages = Math.max(1, Math.ceil(totalRowsCount / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;
    const start = (state.page - 1) * PAGE_SIZE;
    // ARKAS, BKU, dan BHP memakai satu area scroll vertikal yang sama.
    // Row total ARKAS tetap ditampilkan paling bawah, tetapi tidak dihitung sebagai data.
    const isEditorScroll = state.current === 'bku' || state.current === 'arkas' || state.current === 'bhp' || isRincian;
    const displayRows = isArkas ? [...totalRows, ...rows.filter(r => r.rowType === 'total')] : rows;
    const slice = isEditorScroll ? displayRows : rows.slice(start, start + PAGE_SIZE);
    const renderStart = isEditorScroll ? 0 : start;

    const tbody = $('#table-body');
    tbody.innerHTML = '';
    slice.forEach((row, i) => {
      const gi = renderStart + i; // indeks global (sebelum pagination)
       const trB = document.createElement('tr');
       if (state.current !== 'arkas') {
         const tdNo = document.createElement('td');
         tdNo.textContent = gi + 1;
         trB.appendChild(tdNo);
       }
        if (state.current === 'arkas' && row.rowType) trB.classList.add('arkas-row-' + row.rowType);
        if (isRincian) {
          const code = String(row.kodePersediaan || '');
          const digits = code.replace(/\D/g, '').length;
          if (row.rowType === 'category') trB.classList.add('rincian-row-category');
          if (row.rowType === 'item') trB.classList.add('rincian-row-item');
          if (digits === 7) trB.classList.add('rincian-code-7');
          else if (digits === 9) trB.classList.add('rincian-code-9');
          else if (digits === 12) trB.classList.add('rincian-code-12');
        }


       if (isRincian) {
          const kode = String(row.kodePersediaan || '');
          const digits = kode.replace(/\D/g, '').length;
          if (row.rowType === 'category') trB.classList.add('rincian-row-category');
          if (row.rowType === 'item') trB.classList.add('rincian-row-item');
          if (digits === 7) trB.classList.add('rincian-code-7');
          else if (digits === 9) trB.classList.add('rincian-code-9');
          else if (digits === 12) trB.classList.add('rincian-code-12');
          const add = (value, field, editable) => {
            const cell = document.createElement('td');
            cell.dataset.field = field;
            cell.className = ['jumlahBeban','jumlahBeli','jumlahSaldoAkhir','hargaBeli','pembelian','totalSaldoAkhir','hargaBeban','beban'].includes(field) ? 'num' : '';
            cell.textContent = value === undefined || value === null || value === '' ? '' : (typeof value === 'number' ? fmtNum(value) : String(value));
            if (editable) {
              cell.contentEditable = 'true';
              cell.classList.add('rincian-editable');
              cell.addEventListener('blur', () => {
                const n = Math.max(0, Math.round(parseMoney(cell.textContent)));
                row.jumlahBeban = Math.min(n, parseMoney(row.jumlahBeli));
                row.beban = row.jumlahBeban * parseMoney(row.hargaBeban);
                row.jumlahSaldoAkhir = Math.max(0, parseMoney(row.jumlahBeli) - row.jumlahBeban);
                row.totalSaldoAkhir = row.jumlahSaldoAkhir * parseMoney(row.hargaSaldoAkhir);
                const sisa = muatSisaPersediaan();
                sisa[row.kodePersediaan] = row.jumlahSaldoAkhir;
                simpanSisaPersediaan(sisa);
                hitungRingkasanRincian(rows);
                persistWorkbook();
                renderTable(mod, rows);
              });
            }
            trB.appendChild(cell);
          };
          add(row.kodePersediaan, 'kodePersediaan', false);
          add(row.uraian, 'uraian', false);
          add(row.jumlahBeli, 'jumlahBeli', false); add(row.satuanBeli, 'satuanBeli', false); add(row.hargaBeli, 'hargaBeli', false); add(row.pembelian, 'pembelian', false);
          add(row.jumlahSaldoAkhir, 'jumlahSaldoAkhir', false); add(row.satuanSaldoAkhir, 'satuanSaldoAkhir', false); add(row.hargaSaldoAkhir, 'hargaSaldoAkhir', false); add(row.totalSaldoAkhir, 'totalSaldoAkhir', false);
          add(row.jumlahBeban, 'jumlahBeban', row.rowType === 'item'); add(row.satuanBeban, 'satuanBeban', false); add(row.hargaBeban, 'hargaBeban', false); add(row.beban, 'beban', false);
        } else if (isRincian) {
          const add = (value, field, editable) => {
            const cell = document.createElement('td');
            cell.dataset.field = field;
            cell.className = ['jumlahBeban','jumlahBeli','jumlahSaldoAkhir','hargaBeli','pembelian','totalSaldoAkhir','hargaBeban','beban'].includes(field) ? 'num' : '';
            cell.textContent = value === undefined || value === null || value === '' ? '' : (typeof value === 'number' ? fmtNum(value) : String(value));
            if (editable) {
              cell.contentEditable = 'true';
              cell.classList.add('rincian-editable');
              cell.addEventListener('blur', () => {
                const jumlahBeban = Math.min(Math.max(0, Math.round(parseMoney(cell.textContent))), parseMoney(row.jumlahBeli));
                row.jumlahBeban = jumlahBeban;
                row.beban = jumlahBeban * parseMoney(row.hargaBeban);
                row.jumlahSaldoAkhir = Math.max(0, parseMoney(row.jumlahBeli) - jumlahBeban);
                row.totalSaldoAkhir = row.jumlahSaldoAkhir * parseMoney(row.hargaSaldoAkhir);
                const sisa = muatSisaPersediaan();
                sisa[row.kodePersediaan] = row.jumlahSaldoAkhir;
                simpanSisaPersediaan(sisa);
                hitungRingkasanRincian(rows);
                persistWorkbook();
                renderTable(mod, rows);
              });
            }
            trB.appendChild(cell);
          };
          add(row.kodePersediaan, 'kodePersediaan', false);
          add(row.uraian, 'uraian', false);
          add(row.jumlahBeli, 'jumlahBeli', false); add(row.satuanBeli, 'satuanBeli', false); add(row.hargaBeli, 'hargaBeli', false); add(row.pembelian, 'pembelian', false);
          add(row.jumlahSaldoAkhir, 'jumlahSaldoAkhir', false); add(row.satuanSaldoAkhir, 'satuanSaldoAkhir', false); add(row.hargaSaldoAkhir, 'hargaSaldoAkhir', false); add(row.totalSaldoAkhir, 'totalSaldoAkhir', false);
          add(row.jumlahBeban, 'jumlahBeban', row.rowType === 'item'); add(row.satuanBeban, 'satuanBeban', false); add(row.hargaBeban, 'hargaBeban', false); add(row.beban, 'beban', false);
        } else if (isArkas && row.rowType === 'total') {

         // Mengikuti PDF: label Jumlah membentang dari NO sampai TARIF HARGA,
         // lalu lima angka tetap berada pada JUMLAH dan TRIWULAN 1-4.
         const label = document.createElement('td');
         label.colSpan = 7;
         label.className = 'arkas-total-label';
         label.textContent = 'Jumlah';
         trB.appendChild(label);
         ['jumlah', 'triwulan1', 'triwulan2', 'triwulan3', 'triwulan4'].forEach(field => {
           const td = document.createElement('td');
           td.className = 'num nowrap arkas-total-value';
           td.textContent = fmtNum(parseMoney(row[field]));
           td.dataset.field = field;
           trB.appendChild(td);
         });
       } else {
          mod.fields.forEach(f => {
            const td = document.createElement('td');
             // ARKAS, BKU, dan BHP read-only: data hanya masuk lewat impor PDF,
             // bukan lewat penyuntingan sel. Berlaku untuk SEMUA role yang membuka
             // tab editor — akun sekolah sendiri (USER / SEKOLAH) maupun editor
             // regional (SUPER_ADMIN, ADMIN_KABUPATEN, ADMIN_KECAMATAN) — dan ini
             // pengurangan kemampuan, bukan pembukaan akses: tidak ada role yang
             // jadi bisa melihat atau mengubah data baru karenanya.
             td.contentEditable = 'false';
            const cls = [];
           // NPSN BHP hanya diisi pada tampilan dari sekolah aktif; state/download tetap utuh.
            const derivedKdjns = f[0] === 'kdjns' && !row.kdjns ? String(row.idBarang || '').trim().slice(0, 11) : '';
            const rawValue = row[f[0]] || derivedKdjns || (f[0] === 'npsn' && (state.current === 'bku' || state.current === 'bhp') ? (state.meta.npsn || '') : '');
            if (f[2]) cls.push('num');
           if (NOWRAP_FIELDS.has(f[0])) cls.push('nowrap');
           td.className = cls.join(' ');
           td.textContent = f[2] && rawValue !== '' ? fmtNum(parseMoney(rawValue)) : rawValue;
             td.dataset.field = f[0];
             trB.appendChild(td);
         });
       }

       if (showAction) {

         const tdAct = document.createElement('td');
         tdAct.className = 'act';
         const btn = document.createElement('button');
         btn.className = 'btn-del';
         btn.innerHTML = '<svg class="ico"><use href="#i-trash"/></svg>Hapus';
         btn.addEventListener('click', () => {
           rows.splice(gi, 1);
           persistWorkbook();
           renderTable(mod, rows);
         });
         tdAct.appendChild(btn);
         trB.appendChild(tdAct);
       }

      tbody.appendChild(trB);
    });

    $('#empty-note').classList.toggle('hidden', totalRowsCount > 0);
    $('#row-count').textContent = totalRowsCount + ' baris';
    $('#sum-1-value').textContent = mod.sum1.calc(totalRows);
    $('#sum-2-value').textContent = mod.sum2.calc(totalRows);
    if (isRegionalSchoolNavigation()) renderRegionalSchoolPager();
    else { hideSchoolPager(); renderPager(totalRowsCount, totalPages); }

    // Judul yang sudah dirender memakai istilah RKAS, bukan ARKAS.
    applyRkasText($('#page-title'));
    applyRkasText($('#table-title'));

    // Tabel ini SATU elemen yang dipakai bersama seluruh tab editor (ARKAS, BKU,
    // BHP). Sisa pengaturan lebar dari render sebelumnya wajib dibersihkan lebih
    // dulu, supaya tab lain tidak mewarisi "table-layout: fixed" dan lebar piksel
    // milik tab BKU.
    const editorTable = head.closest('table');
    if (editorTable) {
      editorTable.style.tableLayout = '';
      editorTable.style.width = '';
      editorTable.style.minWidth = '';
      editorTable.style.maxWidth = '';
    }

    // Tab BKU: kolom URAIAN dipangkas supaya seluruh tabel mengisi lebar panel
    // tanpa scroll kiri-kanan — tampil penuh seperti tab ARKAS dan BHP.
    // Kolom lain mengikuti isi terpanjangnya, URAIAN menyerap sisa ruang.
    // Tab arkas/bhp tidak disentuh. Hanya tampilan: struktur data, state, dan
    // hasil unduhan tetap sama.
    if (state.current === 'rincian-barang' && editorTable) {
      editorTable.style.width = '100%';
      editorTable.style.minWidth = '1380px';
      editorTable.querySelectorAll('td[data-field="uraian"]').forEach(cell => { cell.style.minWidth = '320px'; cell.style.whiteSpace = 'normal'; });
    }
    if (state.current === 'bku') {
      const table = editorTable;
      const wrap = table ? table.parentElement : null;
      if (table && wrap && wrap.clientWidth > 320) {
        const trs = Array.from(table.querySelectorAll('tr'));
        const cellsOf = idx => trs.map(tr => tr.children[idx]).filter(cell => cell);
        const contentW = idx => cellsOf(idx).reduce((m, cell) => Math.max(m, cell.scrollWidth + 2), 0);
        const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
        const widths = [
          44,                            // 0 NO
          clamp(contentW(1), 60, 84),    // 1 NPSN
          clamp(contentW(2), 72, 92),    // 2 TANGGAL
          clamp(contentW(3), 84, 128),   // 3 KODE KEGIATAN
          clamp(contentW(4), 92, 138),   // 4 KODE REKENING
          clamp(contentW(5), 80, 128),   // 5 NOMOR BUKTI
          0,                             // 6 URAIAN — dihitung ulang di bawah
          clamp(contentW(7), 92, 132),   // 7 PENERIMAAN
          clamp(contentW(8), 92, 132),   // 8 PENGELUARAN
          clamp(contentW(9), 96, 140)    // 9 SALDO
        ];
        // Bila masih kurang ruang, yang dikorbankan lebih dulu adalah kolom teks
        // (KODE KEGIATAN, KODE REKENING, NOMOR BUKTI) sampai batas bawahnya —
        // supaya kolom nominal tetap utuh terbaca.
        const lower = [44, 60, 72, 84, 92, 80, 110, 92, 92, 96];
        const inner = Math.max(320, wrap.clientWidth - 2);
        let othersW = widths.reduce((s, x) => s + x, 0); // URAIAN masih 0
        const budget = inner - lower[6];
        for (const i of [3, 4, 5]) {
          if (othersW <= budget) break;
          const bisa = widths[i] - lower[i];
          const kurang = Math.min(Math.max(bisa, 0), othersW - budget);
          widths[i] -= kurang;
          othersW -= kurang;
        }
        widths[6] = Math.max(lower[6], inner - othersW); // URAIAN menyerap sisa
        for (let i = 0; i < widths.length; i++) {
          for (const cell of cellsOf(i)) {
            cell.style.width = widths[i] + 'px';
            cell.style.minWidth = widths[i] + 'px';
            cell.style.maxWidth = widths[i] + 'px';
            // Uraian panjang dipatahkan agar tidak melebarkan tabel.
            if (i === 6) cell.style.wordBreak = 'break-word';
          }
        }
        table.style.tableLayout = 'fixed';
        table.style.width = wrap.clientWidth + 'px';
      }
    }

    // Label pager baris diselaraskan dengan baris yang benar-benar terlihat, dan
    // pendengar gulirnya dipasang SEKALI untuk tabel editor ini (tabelnya satu
    // elemen bersama ARKAS/BKU/BHP, jadi tidak boleh dipasang berulang).
    // Cakupan role: SEMUA role yang memakai pager baris — akun sekolah sendiri
    // (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
    // ADMIN_KECAMATAN). Sengaja TIDAK digate ke admin: yang paling terdampak
    // justru akun sekolah, sedangkan pada editor regional label ini tersembunyi.
    // Pengurangan/perbaikan tampilan saja; tidak menambah akses data apa pun.
    const wrapGulir = document.querySelector('#panel-editor .table-wrap');
    if (wrapGulir && !wrapGulir.dataset.pagerLabelBound) {
      wrapGulir.dataset.pagerLabelBound = '1';
      wrapGulir.addEventListener('scroll', () => jadwalkanLabelPager(), { passive: true });
    }
    syncLabelPagerBaris();
  }

  // Tab editor yang punya navigasi antar sekolah. ARKAS belum termasuk: endpoint
  // data regional per sekolah belum melayani ARKAS, jadi pager di sana akan jadi
  // tombol mati (persis masalah yang baru diperbaiki).
  // PERSEDIAAN (`rincian-barang`) ikut sejak 2026-11-27 (permintaan pemilik): pager
  // sekolahnya harus sama dengan BKU/BHP, karena datanya juga dihitung dari BHP
  // sekolah yang sedang dibuka.
  const REGIONAL_SCHOOL_TABS = new Set(['bku', 'bhp', 'rincian-barang']);
  // Tab viewer yang punya navigasi antar sekolah. REKAP SEMESTER (rekap) dan
  // REKAP BELANJA (belanja) sengaja TIDAK termasuk karena keduanya rekap agregat,
  // bukan data per sekolah.
  const REGIONAL_VIEWER_SCHOOL_TABS = new Set(['pajak', 'ro', 'barekon', 'lam', 'sptjm']);
  function isRegionalSchoolNavigation() {
    return Boolean(state.currentUser && ['ADMIN_KECAMATAN', 'ADMIN_KABUPATEN', 'SUPER_ADMIN'].includes(state.currentUser.role)
      && (REGIONAL_SCHOOL_TABS.has(state.current) || REGIONAL_VIEWER_SCHOOL_TABS.has(state.current)));
  }
  function regionalSchoolList() {
    const source = Array.isArray(state.regionalSyncedSchools) ? state.regionalSyncedSchools : [];
    return source.filter(s => s && s.npsn).slice().sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'id-ID'));
  }
  function selectRegionalSchool(index) {
    const schools = regionalSchoolList();
    if (!schools.length) return;
    const safeIndex = Math.max(0, Math.min(schools.length - 1, index));
    const selected = schools[safeIndex];
    state.regionalSchoolIndex = safeIndex;
    state.regionalSelectedNpsn = String(selected.npsn);
    state.selectedHistoryNpsn = String(selected.npsn);
    state.selectedHistorySchoolName = selected.nama || selected.npsn;
    // Pindah sekolah juga mengganti isi tabel, jadi beri penanda memuat supaya
    // data sekolah sebelumnya tidak terlihat seolah sudah siap.
    if (state.current === 'rincian-barang') {
      // Ganti sekolah saat di tab PERSEDIAAN: muat BHP sekolah itu, lalu hitung ulang.
      showEditorLoading('rincian-barang');
      Promise.resolve(loadRegionalEditorDataset('rincian-barang')).then(() => loadRincianBarangEditor());
    } else if (REGIONAL_SCHOOL_TABS.has(state.current)) {
      showEditorLoading(state.current);
      loadRegionalEditorDataset(state.current);
    } else {
      showViewLoading(SHEET_MODULES[state.current] && SHEET_MODULES[state.current].title);
      loadSheetView();
    }
  }
  /**
   * Fase 4 Bug B: pager sekolah punya elemen SENDIRI, terpisah dari pager baris
   * (#page-info / #pager). Sebelumnya keduanya menulis ke elemen yang sama sehingga
   * saling menimpa. Elemen dibuat dari JS supaya index.html tidak perlu diubah.
   */
  function schoolPagerBox(editorMode) {
    const footer = editorMode ? $('#table-footer') : $('#view-table-footer');
    if (!footer) return null;
    const infoId = editorMode ? 'school-page-info' : 'view-school-page-info';
    const pagerId = editorMode ? 'school-pager' : 'view-school-pager';
    let info = document.getElementById(infoId);
    if (!info) {
      info = document.createElement('span');
      info.id = infoId;
      footer.insertBefore(info, footer.firstChild);
    }
    let pager = document.getElementById(pagerId);
    if (!pager) {
      pager = document.createElement('div');
      pager.id = pagerId;
      pager.className = 'pager';
      footer.appendChild(pager);
    }
    return { footer, info, pager };
  }

  /**
   * Menyembunyikan pager sekolah buatan JS ketika yang dipakai adalah pager baris.
   * Tanpa ini, tampilan pager sekolah dari tab sebelumnya tertinggal di footer dan
   * terlihat seolah masih aktif padahal tombolnya tidak terhubung ke apa pun.
   */
  function hideSchoolPager() {
    ['school-page-info', 'view-school-page-info', 'school-pager', 'view-school-pager'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    ['page-info', 'pager'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('hidden');
    });
    // Footer viewer HANYA dipakai oleh pager sekolah — tidak ada pager baris yang
    // mengisinya. Kalau tidak disembunyikan, teks bawaan index.html
    // ("Menampilkan 0 dari 0 sekolah") ikut nongol karena tidak ada yang menimpanya.
    const viewRowInfo = $('#view-page-info');
    if (viewRowInfo) viewRowInfo.textContent = '';
    const viewRowPager = $('#view-pager');
    if (viewRowPager) viewRowPager.innerHTML = '';
    const viewFooter = $('#view-table-footer');
    if (viewFooter) viewFooter.classList.add('hidden');
  }

  function renderRegionalSchoolPager() {
    const editorMode = REGIONAL_SCHOOL_TABS.has(state.current);
    const rowInfo = editorMode ? $('#page-info') : $('#view-page-info');
    const rowPager = editorMode ? $('#pager') : $('#view-pager');
    const box = schoolPagerBox(editorMode);
    if (!box) return;
    const enabled = isRegionalSchoolNavigation();
    // Pager baris dan pager sekolah saling MENGGANTIKAN, bukan saling menimpa.
    if (rowInfo) rowInfo.classList.toggle('hidden', enabled);
    if (rowPager) rowPager.classList.toggle('hidden', enabled);
    // Saat pager sekolah yang dipakai, label baris tidak boleh menyisakan kalimat
    // dari tab sebelumnya — termasuk teks bawaan index.html yang tidak pernah
    // ditimpa ("Menampilkan 1 - 0 dari 0 baris"). Angka bawaan itu BUKAN angka
    // nyata, dan pernah membuat pembacaan lewat alat pemeriksa jadi keliru.
    // Berlaku untuk role editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
    // ADMIN_KECAMATAN) — hanya tampilan, tidak mengubah data maupun filter scope.
    if (enabled && rowInfo) rowInfo.textContent = '';
    box.info.classList.toggle('hidden', !enabled);
    box.pager.classList.toggle('hidden', !enabled);
    box.footer.classList.toggle('hidden', !enabled);
    if (!enabled) return;
    const schools = regionalSchoolList();
    const total = schools.length;
    if (!total) {
      // Daftar sekolah belum diketahui (mis. baru login / baru pindah ke tab ini).
      // Jangan tampilkan angka menyesatkan "0 dari 0 sekolah": sembunyikan saja
      // seluruh footer sampai daftarnya benar-benar ada.
      box.info.textContent = '';
      box.pager.innerHTML = '';
      box.info.classList.add('hidden');
      box.pager.classList.add('hidden');
      box.footer.classList.add('hidden');
      return;
    }
    box.info.classList.remove('hidden');
    box.pager.classList.remove('hidden');
    const currentNpsn = String(state.regionalSelectedNpsn || state.selectedHistoryNpsn || '');
    let index = schools.findIndex(s => String(s.npsn) === currentNpsn);
    if (index < 0) index = 0;
    state.regionalSchoolIndex = index;
    box.info.textContent = 'Menampilkan ' + (index + 1) + ' dari ' + total + ' sekolah';
    box.pager.innerHTML = '';
    const makeArrow = (target, disabled, icon) => {
      const button = document.createElement('button');
      button.className = 'page-btn';
      button.disabled = disabled;
      button.setAttribute('aria-label', icon === 'chev-l' ? 'Sekolah sebelumnya' : 'Sekolah berikutnya');
      button.innerHTML = '<svg class="ico"><use href="#i-' + icon + '"/></svg>';
      if (!disabled) button.addEventListener('click', () => selectRegionalSchool(target));
      box.pager.appendChild(button);
    };
    makeArrow(index - 1, index <= 0, 'chev-l');
    // Tombol nomor HANYA menampilkan nomor urut sekolah yang sedang aktif.
    // Fungsi pindah sekolah sepenuhnya ada di tombol panah, jadi elemen ini
    // sengaja memakai <span> — bukan <button> — sehingga tidak bisa diklik.
    const indicator = document.createElement('span');
    indicator.className = 'page-btn active';
    indicator.setAttribute('aria-current', 'true');
    indicator.title = 'Sekolah ' + (index + 1) + ' dari ' + total;
    indicator.style.cursor = 'default';
    indicator.textContent = String(index + 1);
    box.pager.appendChild(indicator);
    makeArrow(index + 1, index >= total - 1, 'chev-r');
  }

  function renderPager(total, totalPages) {
    const info = $('#page-info');
    if (total === 0) {
      info.textContent = 'Menampilkan 0 baris';
    } else {
      const start = (state.page - 1) * PAGE_SIZE + 1;
      const end = Math.min(state.page * PAGE_SIZE, total);
      info.textContent = 'Menampilkan ' + start + ' - ' + end + ' dari ' + total + ' baris';
    }
    if (state.current === 'rincian-barang') {
      const totalBeli = sum((state['rincian-barang'] || []).filter(row => row.rowType === 'item'), 'pembelian');
      info.textContent = total.toLocaleString('id-ID') + ' baris · Total pembelian ' + fmtNum(totalBeli);
    }
    const pager = $('#pager');
    pager.innerHTML = '';
    const mk = (label, page, opts) => {
      const b = document.createElement('button');
      b.className = 'page-btn' + (opts.active ? ' active' : '');
      if (opts.disabled) b.disabled = true;
      if (opts.icon) b.innerHTML = '<svg class="ico"><use href="#i-' + opts.icon + '"/></svg>';
      else b.textContent = label;
      // Nomor halaman disimpan supaya penanda "halaman aktif" bisa diselaraskan
      // dengan posisi gulir nyata (lihat syncLabelPagerBaris). Tidak mengubah
      // perilaku tombolnya. Berlaku untuk semua role yang memakai pager baris:
      // akun sekolah (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN,
      // ADMIN_KABUPATEN, ADMIN_KECAMATAN); sengaja tidak digate ke admin.
      if (!opts.icon) b.dataset.page = String(page);
      if (!opts.disabled && !opts.active) {
        b.addEventListener('click', () => {
          state.page = page;
          const modeGulir = state.current === 'bku' || state.current === 'arkas' || state.current === 'bhp';
          if (!modeGulir) {
            // Tab viewer benar-benar memotong data per halaman, jadi tabelnya
            // memang harus dirender ulang.
            renderTable(MODULES[state.current], state[state.current]);
            return;
          }
          // Tab editor sudah memuat SELURUH baris, jadi berpindah halaman cukup
          // menggulir: yang dibangun ulang hanya tombol pagernya, bukan ratusan
          // baris tabel. Sebelumnya satu klik membongkar dan membuat ulang seluruh
          // tabel (mis. 405-544 baris) padahal datanya tidak berubah.
          // Tombol pager tetap dibangun ulang supaya panah maju/mundur dan penanda
          // halaman aktifnya ikut menyesuaikan nomor halaman yang baru.
          // Berlaku untuk semua role yang memakai pager baris: akun sekolah sendiri
          // (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
          // ADMIN_KECAMATAN). Hanya tampilan; data dan hasil unduhan tidak berubah.
          renderPager(total, totalPages);
          const target = document.querySelector('#table-body tr:nth-child(' + ((page - 1) * PAGE_SIZE + 1) + ')');
          const wrap = document.querySelector('#panel-editor .table-wrap');
          if (target && wrap) wrap.scrollTo({ top: Math.max(0, target.offsetTop - PAGER_SCROLL_OFFSET), behavior: 'smooth' });
          jadwalkanLabelPager();
        });
      }
      return b;
    };
    pager.appendChild(mk('', state.page - 1, { icon: 'chev-l', disabled: state.page <= 1 }));
    const pages = [];
    for (let p = 1; p <= totalPages; p++) {
      if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - state.page) <= 1) pages.push(p);
    }
    let prev = 0;
    for (const p of pages) {
      if (p - prev > 1) {
        const e = document.createElement('span');
        e.className = 'page-ellipsis';
        e.textContent = '…';
        pager.appendChild(e);
      }
      pager.appendChild(mk(String(p), p, { active: p === state.page }));
      prev = p;
    }
    pager.appendChild(mk('', state.page + 1, { icon: 'chev-r', disabled: state.page >= totalPages }));
  }

  /* Label pager baris ("Menampilkan X - Y dari N baris") sebelumnya dihitung HANYA
   * dari nomor halaman (state.page), padahal tab editor menampilkan SELURUH baris
   * sekaligus dan dibaca dengan menggulir. Akibatnya label tidak berubah saat
   * digulir — padahal tidak ada baris yang disembunyikan, sehingga kata
   * "Menampilkan" jadi tidak jujur.
   *
   * Fungsi di bawah menghitung ulang label dari baris PERTAMA yang benar-benar
   * terlihat di area gulir, tetapi tetap memakai satuan PAGE_SIZE supaya angkanya
   * tetap sama dengan tombol pager (1-16, 33-48, ... 529-544 di ujung).
   *
   * Murni tampilan: state.page, isi data, dan hasil unduhan tidak diubah. Berlaku
   * untuk semua role yang memakai pager baris — akun sekolah sendiri (USER /
   * SEKOLAH) maupun editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
   * ADMIN_KECAMATAN) — karena label ini memang dipakai mereka.
   */
  let jadwalLabelPager = 0;
  function jadwalkanLabelPager() {
    if (jadwalLabelPager) return;
    jadwalLabelPager = requestAnimationFrame(() => {
      jadwalLabelPager = 0;
      syncLabelPagerBaris();
    });
  }

  /* Indeks baris pertama yang terlihat, dicari dengan pembelahan (bukan menelusuri
   * seluruh baris) supaya tetap ringan walau tabelnya ratusan baris. */
  /* Baris acuan halaman, yaitu baris pertama yang tepinya sudah melewati
   * "tepi atas area gulir + PAGER_SCROLL_OFFSET" — patokan yang SAMA dengan yang
   * dipakai tombol pager saat menggulir. Dengan begitu, tepat setelah tombol
   * halaman N ditekan, label kembali menyebut halaman N (bukan N-1).
   * Kalau memakai patokan tepi atas polos atau tepi bawah, baris SEBELUM tujuan
   * masih ikut terhitung: terukur, klik halaman 34 menghasilkan label 513-528
   * yang berarti halaman 33.
   * Cakupan role sama dengan pemanggilnya: semua role yang memakai pager baris —
   * akun sekolah sendiri (USER / SEKOLAH) maupun editor regional (SUPER_ADMIN,
   * ADMIN_KABUPATEN, ADMIN_KECAMATAN). Sengaja tidak digate ke admin; hanya
   * perhitungan tampilan, tidak membuka akses data apa pun. */
  function barisPertamaTerlihat(wrap, baris) {
    const acuan = wrap.getBoundingClientRect().top + PAGER_SCROLL_OFFSET;
    let bawah = 0;
    let atasIdx = baris.length - 1;
    let hasil = -1;
    while (bawah <= atasIdx) {
      const tengah = (bawah + atasIdx) >> 1;
      if (baris[tengah].getBoundingClientRect().top >= acuan) { hasil = tengah; atasIdx = tengah - 1; }
      else bawah = tengah + 1;
    }
    return hasil < 0 ? 0 : hasil;
  }

  function syncLabelPagerBaris() {
    // Hanya tab editor: di sanalah seluruh baris dirender sekaligus.
    if (!(state.current === 'bku' || state.current === 'arkas' || state.current === 'bhp')) return;
    const info = $('#page-info');
    const pager = $('#pager');
    const body = $('#table-body');
    const wrap = document.querySelector('#panel-editor .table-wrap');
    if (!info || !pager || !body || !wrap) return;
    // Saat pager sekolah yang dipakai, label ini disembunyikan. Kalimat sisa dari
    // render sebelumnya TIDAK BOLEH tertinggal di dalamnya — teks bawaan index.html
    // ("Menampilkan 1 - 0 dari 0 baris") maupun "Menampilkan 0 baris" dari render
    // yang lebih tua. Tidak terlihat pengguna, tetapi pernah membuat pembacaan lewat
    // alat pemeriksa jadi keliru. Jadi dikosongkan, bukan sekadar dilewati.
    if (info.classList.contains('hidden')) { info.textContent = ''; return; }
    const baris = Array.from(body.children);
    // Baris total ARKAS tidak dihitung sebagai data, sama seperti di renderPager.
    const barisTotal = state.current === 'arkas'
      ? (state.arkas || []).filter(r => r && r.rowType === 'total').length
      : 0;
    const total = baris.length - barisTotal;
    if (total <= 0) return;
    const totalHalaman = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const halaman = Math.min(totalHalaman, Math.floor(barisPertamaTerlihat(wrap, baris) / PAGE_SIZE) + 1);
    const mulai = (halaman - 1) * PAGE_SIZE + 1;
    const akhir = Math.min(halaman * PAGE_SIZE, total);
    info.textContent = 'Menampilkan ' + mulai + ' - ' + akhir + ' dari ' + total + ' baris';
    pager.querySelectorAll('.page-btn[data-page]').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.page) === halaman);
    });
  }

  // saat sel diedit: isi otomatis no bukti / kode saldo / kode penerimaan (tanpa re-render)
  function onCellEdit(row, field, td) {
    const u = String(row.uraian || '').trim();
    const st = state.settings || {};
    const saldoCode = st.saldoKode || '4.1.4.17.002';
    const penerimaanCode = st.penerimaanKode || '4.2.01.01.04.001';
    const sibling = sel => td.parentElement.querySelector(sel);
    if (field === 'uraian') {
      let code = null;
      if (/^Saldo\s+(Bank|Tunai|Kas|Awal)/i.test(u)) code = saldoCode;
      else if (/^Terima\s+Dana\b/i.test(u)) code = penerimaanCode;
      if (code && !row.kodeRekening) {
        row.kodeRekening = code;
        const cell = sibling('td[data-field="kodeRekening"]');
        if (cell) cell.textContent = code;
      }
    }
    if (state.current !== 'arkas' && field === 'kodeRekening' && row.kodeRekening && !row.nomorBukti && !/^(Saldo\s+(Bank|Tunai|Kas|Awal)|Bunga\s+Bank|Pajak\s+Bunga)/i.test(u) && !/(^|\s)Setor/i.test(u)) {
      row.nomorBukti = nextNoBukti(state.bku);
      const cell = sibling('td[data-field="nomorBukti"]');
      if (cell) cell.textContent = row.nomorBukti;
    }
    const mod = MODULES[state.current];
    const rows = state[state.current];
    $('#sum-1-value').textContent = mod.sum1.calc(rows);
    $('#sum-2-value').textContent = mod.sum2.calc(rows);
    persistWorkbook();
  }

  $('#btn-add-row').addEventListener('click', () => {
    // ARKAS, BKU, dan BHP memuat data resmi ARKAS sehingga read-only: tombol ini
    // tinggal dua fungsi, yaitu Review PDF dan memperbaiki berkas yang gagal
    // (Viled File). Aksi "Tambah Baris" sudah dihapus, jadi sengaja tidak ada lagi
    // jalur yang bisa menyisipkan baris baru dari aplikasi.
      const action = $('#btn-add-row').dataset.action || '';
      if (action === 'upload-pdf') {
        // Admin Kecamatan: card unggah PDF-nya dihapus, jadi tombol inilah pengunggahnya.
        openPdfPicker();
        return;
      }
      if (action === 'review-pdf') {
        openPdfReview();
        return;
      }
    if (action === 'viled-file') {
      fileInput.click();
      return;
    }
  });

  /* ---------- unduh (editor) ---------- */
  function payload() {
    const clean = arr => arr.map(r => {
      const o = {};
      for (const [k, v] of Object.entries(r)) if (v !== undefined && v !== '') o[k] = String(v).trim();
      return o;
    });
    return JSON.stringify({ npsn: state.meta.npsn, meta: state.meta, periode: computePeriode(state.bku), bku: clean(state.bku), bhp: clean(state.bhp), metadata: { document_edits: state.documentEdits || {} } });
  }
  function payloadArkas() {
    const clean = state.arkas.map(r => {
      const o = {};
      for (const [k, v] of Object.entries(r)) if (v !== undefined && v !== '') o[k] = String(v).trim();
      return o;
    });
    return JSON.stringify({ npsn: (state.arkasMeta || state.meta).npsn, meta: state.arkasMeta || state.meta, arkas: clean });
  }
  function payloadFull() {
    const clean = arr => arr.map(r => {
      const o = {};
      for (const [k, v] of Object.entries(r)) if (v !== undefined && v !== '') o[k] = String(v).trim();
      return o;
    });
    const p = { npsn: state.meta.npsn, meta: state.meta, bku: clean(state.bku), bhp: clean(state.bhp), metadata: { document_edits: state.documentEdits || {} } };
    const periode = computePeriode(state.bku);
    if (periode) p.periode = periode;
    return JSON.stringify(p);
  }
  async function download(url, filename, bodyFactory) {
    updateDownloadProgress(0, 0);
    let stagedProgress = 0;
    /* Progres hanya "menunggu server": naik 1% per 500 ms sampai 95%, dan 100%
     * baru muncul saat berkas benar-benar diterima. Tidak ada lagi durasi buatan
     * 60 detik untuk export-full — dulu berkas sudah siap di server tetapi
     * penyimpanan sengaja ditahan sampai animasinya penuh, sehingga "Template
     * Lengkap" terasa jauh lebih lambat daripada "Template Persediaan". */
    const stagedTimer = setInterval(() => {
      if (stagedProgress >= 95) return;
      stagedProgress += 1;
      updateDownloadProgress(stagedProgress, 100);
    }, 500);
    let res;
    try {
      res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: bodyFactory ? bodyFactory() : payload() });
    } catch (error) {
      clearInterval(stagedTimer);
      updateDownloadProgress(0, 0, true);
      throw error;
    }
    if (!res.ok) {
      clearInterval(stagedTimer);
      let msg = 'Ekspor gagal';
      try { msg = (await res.json()).error || msg; } catch (e) { /* ignore */ }
      throw new Error(msg);
    }
      let blob;
      const total = Number(res.headers.get('Content-Length') || 0);
      const reader = res.body && res.body.getReader ? res.body.getReader() : null;
      if (reader) {
        const chunks = [];
        let loaded = 0;
        let next;
        while (!(next = await reader.read()).done) {
          chunks.push(next.value); loaded += next.value.byteLength;
          if (typeof window.updateDownloadProgress === 'function') window.updateDownloadProgress(loaded, total);
        }
        blob = new Blob(chunks, { type: res.headers.get('Content-Type') || 'application/octet-stream' });
      } else blob = await res.blob();
      clearInterval(stagedTimer);
      updateDownloadProgress(1, 1);
      const disposition = res.headers.get('Content-Disposition') || '';
      const utf8Name = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
      const plainName = /filename="?([^";]+)"?/i.exec(disposition);
      const serverFilename = utf8Name ? decodeURIComponent(utf8Name[1]) : plainName ? plainName[1].trim() : '';
      const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = serverFilename || filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
     // Header dikembalikan supaya pemanggil bisa melaporkan jumlah berkas / sekolah
     // yang dilewati (mis. unduh template persediaan semua sekolah).
     return res.headers;
   }
   function bindDownload(sel, url, filename, bodyFactory) {
    $(sel).addEventListener('click', async () => {
      const btn = $(sel);
      btn.disabled = true;
      try { await download(url, filename, bodyFactory); }
      catch (e) { toast(e.message, true); }
      btn.disabled = false;
    });
  }
  $('#btn-excel').addEventListener('click', async () => {
    // Tombol ini tetap dipakai untuk RKAS; BKU/BHP diarahkan ke tab UNDUH.
    if (state.current === 'bku' || state.current === 'bhp') return;
    // Keputusan pemilik 2026-09-17 (keputusan 83): UNDUHAN RKAS ADMIN KECAMATAN
    // DIMATIKAN. Tab RKAS-nya tetap ada seperti sebelumnya — yang dimatikan hanya
    // jalur unduhnya, dan hanya untuk role itu.
    // SENGAJA tidak menghapus rute /api/export-arkas maupun baris pemanggilnya di
    // bawah: dua berkas uji mengunci keberadaannya
    // (scripts/test-rkas-export-payload-contract.js dan
    // scripts/test-editor-readonly-and-rkas-naming-contract.js).
    if (state.current === 'arkas' && state.currentUser?.role === 'ADMIN_KECAMATAN') {
      toast('Unduhan RKAS dimatikan untuk akun Admin Kecamatan.', true);
      return;
    }
    const btn = $('#btn-excel'); btn.disabled = true;
    try {
      // Nama berkas RKAS mengikuti sekolah yang mengunduh (permintaan pemilik 2026-09-12),
      // mis. "RKAS SDN PANTIWINAYA.xlsx". Dipakai di sisi browser karena nama dari
      // Content-Disposition tidak terbaca saat unduhan lewat fetch + blob.
      const namaSekolahRkas = String(
        (state.arkasMeta && state.arkasMeta.namaSekolah)
        || (state.meta && state.meta.namaSekolah)
        || ''
      ).replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ').replace(/\s+/g, ' ').trim();
      if (state.current === 'arkas') await download('/api/export-arkas', 'RKAS ' + (namaSekolahRkas || 'Sekolah') + '.xlsx', payloadArkas);
      else await download('/api/export-excel', 'KertasKerjaBOSP_' + state.current.toUpperCase() + '.xlsx');
    } catch (e) { toast(e.message, true); }
    btn.disabled = false;
  });
  function bindTopDownload(sel, url, filename) {
    $(sel).addEventListener('click', async () => {
      adminExportKind = adminExportKindFromUrl(url);
      if (isAdminScopedExportUser()) return openAdminExportModal();
      const btn = $(sel);
      btn.disabled = true;
      try { await download(url, filename); }
      catch (e) { toast(e.message, true); }
      btn.disabled = false;
    });
  }
  bindTopDownload('#dl-excel', '/api/export-excel', 'KertasKerjaBOSP_BKU.xlsx');
  // Tombol PDF di kartu Unduh juga memakai satu modal admin yang sama.
  bindTopDownload('#dl-pdf', '/api/export-pdf', 'KertasKerjaBOSP.pdf');
  let adminExportOptions = null;
  let adminExportMode = null;
  let adminExportKind = 'full';
  let adminExportSchoolReady = false;
  function isAdminScopedExportUser() {
    return Boolean(state.currentUser && ['ADMIN_KECAMATAN', 'ADMIN_KABUPATEN', 'SUPER_ADMIN'].includes(state.currentUser.role));
  }
  function closeAdminExportModal() {
    $('#admin-export-modal')?.classList.add('hidden');
    adminExportMode = null;
    adminExportSchoolReady = false;
    updateDownloadProgress(0, 0, true);
  }
  function updateDownloadProgress(loaded, total, reset = false) {
    const targets = [
      ['#admin-download-progress', '#admin-download-progress-bar', '#admin-download-progress-label'],
      ['#download-progress', '#download-progress-bar', '#download-progress-label']
    ].map(([wrapSel, barSel, labelSel]) => ({ wrap: $(wrapSel), bar: $(barSel), label: $(labelSel) })).filter(item => item.wrap && item.bar && item.label);
    if (!targets.length) return;
    const percent = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
    for (const { wrap, bar, label } of targets) {
      if (reset) {
        wrap.classList.add('hidden'); wrap.classList.remove('is-active'); bar.style.width = '0%'; label.textContent = '';
        continue;
      }
      wrap.classList.remove('hidden');
      wrap.classList.toggle('is-active', total <= 0);
      bar.style.width = total > 0 ? percent + '%' : '42%';
      // Persentase selalu berada tepat sebelum teks "Mengunduh".
      label.textContent = (total > 0 ? percent : 0) + '% Mengunduh…';
    }
  }
  window.updateDownloadProgress = updateDownloadProgress;
  function adminExportKindFromUrl(url) {
    return String(url || '').includes('export-pdf') ? 'pdf' : String(url || '').includes('export-full') ? 'full' : 'excel';
  }
  function fillAdminExportSelect(select, items, placeholder, valueFn, labelFn) {
    if (!select) return;
    select.innerHTML = items.length ? items.map(item => '<option value="' + escAttr(valueFn(item)) + '">' + esc(labelFn(item)) + '</option>').join('') : '<option value="">' + esc(placeholder) + '</option>';
  }
  async function openAdminExportModal() {
    const modal = $('#admin-export-modal');
    if (!modal) return;
    try {
      const res = await fetch('/api/admin/export-options');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pilihan export admin gagal dimuat');
      adminExportOptions = data;
      adminExportMode = null;
      adminExportSchoolReady = false;
      $('#admin-export-actions')?.classList.add('hidden');
      ['school', 'kecamatan', 'kabupaten'].forEach(kind => $('#admin-export-' + kind + '-field')?.classList.add('hidden'));
      const modes = $('#admin-export-modes');
      modes.innerHTML = (data.modes || []).map(mode => '<button type="button" class="btn-green admin-export-mode" data-admin-export-mode="' + escAttr(mode) + '">' + esc(adminExportModeLabel(mode)) + '</button>').join('');
      fillAdminExportSelect($('#admin-export-school-select'), data.schools || [], 'Tidak ada sekolah', item => item.npsn, item => item.nama + ' (' + item.npsn + ')');
      fillAdminExportSelect($('#admin-export-kecamatan-select'), data.kecamatan || [], 'Tidak ada kecamatan', item => item.id, item => item.nama);
      fillAdminExportSelect($('#admin-export-kabupaten-select'), data.kabupaten || [], 'Tidak ada kabupaten', item => item.id, item => item.nama);
      fillAdminExportSelect($('#admin-export-period-select'), data.periods || [], 'Pilih periode', item => item.id, item => item.nama_periode || ('Semester ' + item.semester + ' ' + item.tahun_anggaran));
      $('#admin-export-period-field')?.classList.toggle('hidden', state.currentUser.role !== 'SUPER_ADMIN');
      $('#admin-export-status').textContent = 'Pilih cakupan untuk ' + (adminExportKind === 'pdf' ? 'Unduh PDF' : adminExportKind === 'excel' ? 'Unduh Excel' : 'Unduh Template Lengkap') + '. Periode diambil otomatis dari data tersimpan.';
      $('#admin-export-excel')?.classList.toggle('hidden', adminExportKind !== 'excel');
      $('#admin-export-pdf')?.classList.toggle('hidden', adminExportKind !== 'pdf');
      modal.classList.remove('hidden');
    } catch (e) { toast(e.message, true); }
  }
  function adminExportModeLabel(mode) { return mode === 'SCHOOL' ? 'Unduh Per Sekolah' : mode === 'KECAMATAN' ? 'Unduh 1 Kecamatan' : 'Unduh 1 Kabupaten'; }
  function selectAdminExportMode(mode) {
    if (mode === 'KECAMATAN') {
      adminExportMode = mode;
      runAdminExport(mode, adminExportKind);
      return;
    }
    adminExportMode = mode;
    adminExportSchoolReady = mode === 'SCHOOL';
    ['school', 'kecamatan', 'kabupaten'].forEach(kind => $('#admin-export-' + kind + '-field')?.classList.toggle('hidden', kind !== 'school'));
    document.querySelectorAll('.admin-export-mode').forEach(btn => {
      const active = btn.dataset.adminExportMode === mode;
      btn.classList.toggle('active', active);
      if (active && mode === 'SCHOOL') btn.textContent = 'Unduh Sekarang';
    });
    $('#admin-export-actions')?.classList.add('hidden');
    $('#admin-export-status').textContent = 'Pilih sekolah, lalu klik Unduh Sekarang.';
  }
  async function runAdminExport(mode, kind) {
    const btn = document.querySelector('[data-admin-export-mode="' + mode + '"]');
    if (btn) btn.disabled = true;
    const status = $('#admin-export-status');
    try {
      const body = { mode };
      if (mode === 'SCHOOL') body.npsn = $('#admin-export-school-select')?.value || '';
      if (mode === 'KECAMATAN') body.kecamatanId = $('#admin-export-kecamatan-select')?.value || '';
      if (mode === 'KABUPATEN') body.kabupatenId = $('#admin-export-kabupaten-select')?.value || '';
      if (state.currentUser.role === 'SUPER_ADMIN') body.periodeId = $('#admin-export-period-select')?.value || '';
      status.textContent = 'Menyiapkan file…';
      // Tutup modal sebelum request supaya progres terlihat di tab UNDUH.
      $('#admin-export-modal')?.classList.add('hidden');
      adminExportMode = null;
      adminExportSchoolReady = false;
      updateDownloadProgress(0, 0);
      const endpoint = kind === 'full' ? '/api/admin/export-full' : kind === 'excel' ? '/api/admin/export-excel' : '/api/admin/export-pdf';
      const extension = kind === 'pdf' ? '.pdf' : '.xlsx';
      await download(endpoint, 'Admin ' + adminExportModeLabel(mode) + extension, () => JSON.stringify(body));
      updateDownloadProgress(1, 1);
      toast('File admin berhasil diunduh.');
      setTimeout(() => updateDownloadProgress(0, 0, true), 1200);
    } catch (e) { updateDownloadProgress(0, 0, true); toast(e.message, true); }
    finally { if (btn) btn.disabled = false; }
  }
  $('#admin-export-close')?.addEventListener('click', closeAdminExportModal);
  $('#admin-export-modes')?.addEventListener('click', event => {
    const btn = event.target.closest('[data-admin-export-mode]');
    if (!btn) return;
    if (btn.dataset.adminExportMode === 'SCHOOL' && adminExportSchoolReady) {
      runAdminExport('SCHOOL', adminExportKind);
      return;
    }
    selectAdminExportMode(btn.dataset.adminExportMode);
  });
  $('#admin-export-excel')?.addEventListener('click', () => { if (adminExportMode) runAdminExport(adminExportMode, 'excel'); });
  $('#admin-export-pdf')?.addEventListener('click', () => { if (adminExportMode) runAdminExport(adminExportMode, 'pdf'); });

  /* ========== PAKET .bosp UNTUK ADMIN KECAMATAN (F2) ==========
   * Sekolah mengekspor satu periode menjadi satu berkas kecil, lalu berkasnya
   * dibawa sendiri ke kecamatan (tanpa jaringan). Daftar periode diambil dari
   * dataset yang sudah Sinkron, jadi tombol ini tidak pernah menawarkan periode
   * yang kosong. */
  let paketEksporPeriode = [];
  async function openPaketEksporModal() {
    const modal = $('#paket-ekspor-modal');
    if (!modal) return;
    const select = $('#paket-ekspor-periode');
    const info = $('#paket-ekspor-info');
    const tombolUnduh = $('#paket-ekspor-unduh');
    select.innerHTML = '<option value="">Memuat…</option>';
    select.disabled = true;
    tombolUnduh.disabled = true;
    info.textContent = 'Membaca data tersinkron…';
    modal.classList.remove('hidden');
    /* Keadaan perangkat dibaca bersamaan: menentukannya tidak bergantung pada
     * daftar periode, jadi tidak perlu ditunggu berurutan. */
    muatStatusSinkron().catch(() => {});
    try {
      const res = await fetch('/api/sekolah/paket-periode');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar periode gagal dimuat.');
      paketEksporPeriode = data.periode || [];
      if (!paketEksporPeriode.length) {
        select.innerHTML = '<option value="">Belum ada data</option>';
        info.textContent = 'Belum ada data tersimpan. Klik Simpan dulu, baru ekspor atau kirim paket.';
        return;
      }
      select.innerHTML = paketEksporPeriode
        .map(p => '<option value="' + escAttr(p.id) + '">' + esc(p.nama + (p.jenis ? ' • ' + p.jenis : '')) + '</option>')
        .join('');
      select.disabled = false;
      tombolUnduh.disabled = false;
      info.textContent = 'Pilih periode, lalu Unduh Paket untuk berkasnya, atau Kirim ke Admin untuk mengirim langsung.';
    } catch (e) {
      info.textContent = e.message;
    }
  }
  async function unduhPaketSekolah() {
    const select = $('#paket-ekspor-periode');
    const info = $('#paket-ekspor-info');
    const tombol = $('#paket-ekspor-unduh');
    const periodeId = select && select.value;
    if (!periodeId) return;
    const pilihan = paketEksporPeriode.find(p => String(p.id) === String(periodeId)) || {};
    const npsn = (state.meta && state.meta.npsn) || (state.currentUser && state.currentUser.npsn) || '';
    const nama = 'BOSP-' + npsn + '-' + pilihan.tahun + '-S' + pilihan.semester + '.bosp';
    tombol.disabled = true;
    info.textContent = 'Menyiapkan paket…';
    try {
      await download('/api/sekolah/ekspor-paket', nama, () => JSON.stringify({ periodeId }));
      updateDownloadProgress(1, 1);
      info.textContent = 'Paket siap: ' + nama + '. Kirim berkas ini ke admin kecamatan.';
      toast('Paket sekolah berhasil diunduh.');
      setTimeout(() => updateDownloadProgress(0, 0, true), 1200);
    } catch (e) {
      updateDownloadProgress(0, 0, true);
      info.textContent = e.message;
      toast(e.message, true);
    } finally {
      tombol.disabled = false;
    }
  }
  $('#nav-ekspor-paket')?.addEventListener('click', () => {
    document.querySelector('[data-nav-toggle="kerja"]')?.setAttribute('aria-expanded', 'true');
    $('#nav-group-kerja')?.removeAttribute('hidden');
    openPaketEksporModal();
  });
  $('#paket-ekspor-close')?.addEventListener('click', () => $('#paket-ekspor-modal')?.classList.add('hidden'));
  $('#paket-ekspor-unduh')?.addEventListener('click', unduhPaketSekolah);

  /* ===== SINKRON LANGSUNG KE ADMIN =====
   * Ditaruh di dalam tab Ekspor Paket karena tab itu memang sudah mengurus
   * periode yang sama. Bedanya cuma tujuan: "Unduh Paket" menaruh berkas di
   * komputer, "Kirim ke Admin" mengirim isi yang sama ke Supabase.
   *
   * Perangkat harus diaktifkan SEKALI dengan kode aktivasi 8 karakter — kode
   * yang sama seperti saat membuat akun. Sesudah itu tokennya tersimpan
   * terenkripsi dan tidak perlu dimasukkan lagi.
   */
  let sinkronStatus = null;

  /* Gaya untuk kolom kode di tab Ekspor Paket ikut dihapus bersama kolomnya
   * (2026-12-12). Yang tersisa hanya warna teks status. */
  function gayaSinkronSekali() {
    if (document.getElementById('bosp-sinkron-style')) return;
    const s = document.createElement('style');
    s.id = 'bosp-sinkron-style';
    s.textContent = [
      '#sinkron-perangkat-info.sinkron-aktif{color:#1c6b3f}',
      '#sinkron-perangkat-info.sinkron-tunggu{color:#9a6209}',
    ].join('');
    document.head.appendChild(s);
  }

  function kabarSinkron(teks, jenis) {
    const p = $('#sinkron-perangkat-info');
    if (!p) return;
    p.textContent = teks || '';
    p.classList.toggle('sinkron-aktif', jenis === 'aktif');
    p.classList.toggle('sinkron-tunggu', jenis === 'tunggu');
  }

  /* Sejak 2026-12-12 kolom kode aktivasi TIDAK ADA LAGI di tab ini. Satu-satunya
   * pintu memasukkan kode adalah popup peringatan musik: di situ kode dipakai
   * sekali, dan statusnya ikut tampil. Tab ini hanya memberi tahu hasilnya.
   * Kuncinya juga `terdaftar` (bukan `terpasang`): server tidak pernah mengirim
   * `terpasang`, sehingga dulu tab ini selalu mengaku "belum aktif" walau
   * perangkat sudah disetujui admin. */
  function gambarkanStatusSinkron() {
    const kotak = $('#sinkron-aktivasi-kotak');
    if (kotak) kotak.classList.add('hidden');
    const d = sinkronStatus;
    if (!d || !d.terdaftar) {
      kabarSinkron('Perangkat ini belum terdaftar. Masukkan kode aktivasi di popup peringatan musik yang muncul saat aplikasi dibuka.');
      return;
    }
    if (d.status === 'AKTIF') {
      kabarSinkron('Kode aktivasi sudah masuk dan perangkat ini sudah aktif.', 'aktif');
    } else if (d.status === 'MENUNGGU') {
      kabarSinkron('Kode aktivasi sudah masuk. Menunggu persetujuan.', 'tunggu');
    } else {
      kabarSinkron('Perangkat ini dicabut admin. Minta kode aktivasi baru, lalu masukkan di popup peringatan musik.');
    }
  }

  async function muatStatusSinkron() {
    gayaSinkronSekali();
    try {
      const res = await fetch('/api/sinkron/status', { headers: { Accept: 'application/json' } });
      const data = await res.json();
      sinkronStatus = res.ok ? data : null;
    } catch (_) { sinkronStatus = null; }
    gambarkanStatusSinkron();
    return sinkronStatus;
  }

  /* Catatan 2026-12-12: fungsi tampilkanKotakAktivasi() dan aktifkanPerangkat()
   * DIHAPUS. Kolom "kode aktivasi 8 karakter" beserta tombol "Aktifkan" tidak
   * boleh ada di tab Ekspor Paket — satu-satunya pintu memasukkan kode adalah
   * popup peringatan musik (public/peringatan-hak-cipta.js), yang memakai rute
   * /api/sinkron/aktifkan yang sama dan sekalian menampilkan statusnya. */

  async function kirimPaketKeAdmin() {
    const select = $('#paket-ekspor-periode');
    const info = $('#paket-ekspor-info');
    const tombol = $('#paket-ekspor-kirim');
    const periodeId = select && select.value;
    if (!periodeId) return;

    if (!sinkronStatus) await muatStatusSinkron();
    /* Tanpa kolom kode di sini: arahkan ke popup peringatan musik, jangan
     * memunculkan isian yang sama untuk kedua kalinya. */
    if (!sinkronStatus || !sinkronStatus.terdaftar) {
      const pesan = 'Perangkat ini belum terdaftar. Masukkan kode aktivasi di popup peringatan musik, lalu coba lagi.';
      if (info) info.textContent = pesan;
      toast(pesan, true);
      return;
    }
    if (sinkronStatus.status !== 'AKTIF') {
      const pesan = sinkronStatus.status === 'MENUNGGU'
        ? 'Kode aktivasi sudah masuk. Menunggu persetujuan.'
        : 'Perangkat ini dicabut admin. Minta kode aktivasi baru, lalu masukkan di popup peringatan musik.';
      if (info) info.textContent = pesan;
      toast(pesan, true);
      return;
    }

    if (tombol) tombol.disabled = true;
    if (info) info.textContent = 'Mengirim ke admin…';
    try {
      const res = await fetch('/api/sinkron/kirim', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ periodeId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Kirim ke admin gagal');
      const jumlah = data.jumlahBaris ? ' (' + data.jumlahBaris + ' baris)' : '';
      if (info) info.textContent = 'Terkirim ke admin' + jumlah + '.';
      toast('Data terkirim ke admin kecamatan' + jumlah + '.');
      addNotification('Terkirim ke admin', 'Data periode terpilih sudah diterima admin kecamatan.', 'success');
    } catch (e) {
      if (info) info.textContent = e.message;
      toast(e.message, true);
      /* Token bisa saja dicabut admin di tengah jalan. */
      if (/dicabut|Menunggu|tidak dikenal/i.test(e.message)) muatStatusSinkron();
    } finally {
      if (tombol) tombol.disabled = false;
    }
  }

  $('#paket-ekspor-kirim')?.addEventListener('click', kirimPaketKeAdmin);

  $('#dl-full').addEventListener('click', async () => {
    if (isAdminScopedExportUser()) {
      adminExportKind = 'full';
      return openAdminExportModal();
    }
    const btn = $('#dl-full');
    btn.disabled = true;
    try { await download('/api/export-full', 'Template Kertas Kerja BOSP Lengkap.xlsx', payloadFull); }
    catch (e) { toast(e.message, true); }
    btn.disabled = false;
  });

  /* ========== KELOLA AKUN ADMIN KECAMATAN (usulan no. 4) ==========
   * Satu layar untuk admin kecamatan, mengikuti wilayahnya sendiri:
   *   - daftar sekolah di kecamatannya beserta status akunnya,
   *   - setujui / tolak pendaftaran yang menunggu,
   *   - aktifkan / nonaktifkan akun, beri sandi sementara,
   *   - lepas ikatan perangkat bila akun itu yang mengikat perangkat ini.
   *
   * Seluruh pembatasan wilayah ada di server (lib/akun-kecamatan.js); layar ini hanya
   * menampilkan apa yang dikirim dan tidak pernah mengirim kecamatanId sendiri.
   *
   * Panel + tombol menu dibuat dari JS (pola yang sudah dipakai untuk tab lain) supaya
   * public/index.html yang masuk zona beku tidak perlu disentuh. Kelas CSS yang dipakai
   * juga kelas yang sudah ada (paket-impor-*, btn-*), jadi style.css pun tidak berubah. */
  let kelolaAkunData = null;
  let kelolaAkunSibuk = false;

  function pastikanPanelKelolaAkun() {
    if (document.getElementById('panel-kelola-akun')) return;
    // Tombol menu: menumpang setelah IMPOR PAKET, hanya tampil untuk ADMIN_KECAMATAN.
    const navImpor = document.getElementById('nav-impor-paket');
    if (navImpor && navImpor.parentNode && !document.getElementById('nav-kelola-akun')) {
      const nav = document.createElement('button');
      nav.className = 'nav-item hidden';
      nav.type = 'button';
      nav.id = 'nav-kelola-akun';
      nav.dataset.module = 'kelola-akun';
      nav.title = 'KELOLA AKUN';
      nav.setAttribute('aria-label', 'KELOLA AKUN');
      nav.innerHTML = '<svg class="nav-ico"><use href="#i-user"/></svg>KELOLA AKUN';
      navImpor.parentNode.insertBefore(nav, navImpor.nextSibling);
    }
    const anchor = document.getElementById('panel-impor-paket');
    if (!anchor || !anchor.parentNode) return;
    const panel = document.createElement('section');
    panel.id = 'panel-kelola-akun';
    panel.className = 'panel';
    panel.innerHTML = `
      <div class="page-head">
        <h2>KELOLA AKUN</h2>
        <p class="period" id="kelola-akun-wilayah">Akun sekolah di wilayah kecamatan Anda</p>
      </div>
      <div class="paket-impor-card" aria-label="Kelola akun sekolah kecamatan">
        <div class="paket-impor-head">
          <div class="paket-impor-copy">
            <h3>Akun Sekolah</h3>
            <p id="kelola-akun-ringkasan">Memuat data akun…</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
            <button class="btn-outline" id="btn-kelola-akun-muat" type="button">Muat Ulang</button>
            <button class="btn-blue" id="btn-kelola-akun-setujui-semua" type="button">Setujui Semua yang Menunggu</button>
            <button class="btn-outline" id="btn-kelola-akun-aktifkan-semua" type="button">Aktifkan Semua</button>
            <button class="btn-ghost" id="btn-kelola-akun-audit" type="button">Jejak Audit Wilayah</button>
          </div>
        </div>
        <div class="paket-impor-tabel-wrap">
          <table class="paket-impor-tabel" id="kelola-akun-tabel">
            <thead>
              <tr>
                <th scope="col">Sekolah</th>
                <th scope="col">NPSN</th>
                <th scope="col">Akun</th>
                <th scope="col">Status</th>
                <th scope="col">Tindakan</th>
              </tr>
            </thead>
            <tbody id="kelola-akun-tbody"></tbody>
          </table>
        </div>
        <p class="paket-impor-status" id="kelola-akun-status" role="status"></p>
        <div class="paket-impor-ringkasan hidden" id="kelola-akun-hasil"></div>
      </div>
      <div class="paket-impor-card hidden" id="kelola-akun-audit-card" aria-label="Jejak audit wilayah">
        <div class="paket-impor-head">
          <div class="paket-impor-copy">
            <h3>Jejak Audit Wilayah</h3>
            <p id="kelola-akun-audit-ringkasan">Perubahan akun terakhir di kecamatan Anda.</p>
          </div>
          <button class="btn-outline" id="btn-kelola-akun-audit-tutup" type="button">Tutup</button>
        </div>
        <div class="paket-impor-tabel-wrap">
          <table class="paket-impor-tabel" id="kelola-akun-audit-tabel">
            <thead>
              <tr>
                <th scope="col">Waktu</th>
                <th scope="col">Tindakan</th>
                <th scope="col">Sekolah</th>
              </tr>
            </thead>
            <tbody id="kelola-akun-audit-tbody"></tbody>
          </table>
        </div>
      </div>`;
    anchor.parentNode.insertBefore(panel, anchor.nextSibling);
    document.getElementById('btn-kelola-akun-muat')?.addEventListener('click', () => muatKelolaAkun());
    document.getElementById('kelola-akun-tbody')?.addEventListener('click', tanganiAksiKelolaAkun);
    document.getElementById('btn-kelola-akun-setujui-semua')?.addEventListener('click', () => aksiMassalKelolaAkun('setujui'));
    document.getElementById('btn-kelola-akun-aktifkan-semua')?.addEventListener('click', () => aksiMassalKelolaAkun('aktifkan'));
    document.getElementById('btn-kelola-akun-audit')?.addEventListener('click', () => muatAuditKelolaAkun());
    document.getElementById('btn-kelola-akun-audit-tutup')?.addEventListener('click', () => {
      document.getElementById('kelola-akun-audit-card')?.classList.add('hidden');
    });
  }

  /* ---------- Kelola Akun: aksi massal + jejak audit (item 7) ----------
   * Dua tombol di atas tabel untuk kecamatan dengan banyak sekolah. Hasilnya per
   * sekolah ditampilkan apa adanya: yang berhasil dan yang perlu ditangani manual,
   * supaya admin tidak menebak-nebak. */
  function tampilkanHasilMassal(hasil) {
    const el = document.getElementById('kelola-akun-hasil');
    if (!el) return;
    const gagal = (hasil.hasil || []).filter(h => !h.ok);
    el.classList.remove('hidden');
    el.innerHTML = '<strong>' + esc(String(hasil.berhasil || 0)) + ' berhasil</strong>'
      + (hasil.gagal ? ' · ' + esc(String(hasil.gagal)) + ' perlu ditangani manual' : '')
      + (hasil.sisa ? ' · ' + esc(String(hasil.sisa)) + ' belum diproses (ulangi tombolnya)' : '')
      + (gagal.length ? '<ul>' + gagal.slice(0, 20).map(g => '<li>' + esc(g.npsn || '-') + ' — ' + esc(g.code || 'GAGAL') + '</li>').join('') + '</ul>' : '');
  }

  async function aksiMassalKelolaAkun(jenis) {
    const setujui = jenis === 'setujui';
    const teks = setujui
      ? 'Setujui SEMUA pendaftaran yang menunggu di wilayah ini?'
      : 'Aktifkan SEMUA akun sekolah yang masih nonaktif di wilayah ini?';
    if (!window.confirm(teks)) return;
    setKelolaAkunStatus(setujui ? 'Menyetujui massal…' : 'Mengaktifkan massal…');
    try {
      const res = await fetch(setujui ? '/api/kecamatan/pengajuan/setujui-massal' : '/api/kecamatan/akun/aktif-massal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(setujui ? {} : { aktif: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menjalankan aksi massal.');
      tampilkanHasilMassal(data);
      setKelolaAkunStatus(setujui ? 'Penyetujuan massal selesai.' : 'Pengaktifan massal selesai.', 'ok');
      await muatKelolaAkun();
    } catch (error) {
      setKelolaAkunStatus(error.message, 'galat');
    }
  }

  async function muatAuditKelolaAkun() {
    const kartu = document.getElementById('kelola-akun-audit-card');
    const tbody = document.getElementById('kelola-akun-audit-tbody');
    const ringkas = document.getElementById('kelola-akun-audit-ringkasan');
    if (!kartu || !tbody) return;
    kartu.classList.remove('hidden');
    tbody.innerHTML = '<tr><td colspan="3">Memuat jejak audit…</td></tr>';
    try {
      const res = await fetch('/api/kecamatan/audit-log?batas=50');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat jejak audit.');
      const baris = Array.isArray(data.audit) ? data.audit : [];
      if (ringkas) ringkas.textContent = baris.length + ' peristiwa terakhir di kecamatan Anda.';
      if (!baris.length) {
        tbody.innerHTML = '<tr><td colspan="3">Belum ada jejak audit di wilayah ini.</td></tr>';
        return;
      }
      tbody.innerHTML = baris.map(a => '<tr>'
        + '<td>' + esc(String(a.waktu || '-').replace('T', ' ').slice(0, 19)) + '</td>'
        + '<td>' + esc(String(a.action || '-')) + '</td>'
        + '<td>' + esc((a.namaSekolah || a.npsn || '-')) + '</td>'
        + '</tr>').join('');
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="3">' + esc(error.message) + '</td></tr>';
    }
  }

  function setKelolaAkunStatus(teks, jenis) {
    const el = document.getElementById('kelola-akun-status');
    if (!el) return;
    el.textContent = teks || '';
    el.classList.toggle('galat', jenis === 'galat');
    el.classList.toggle('ok', jenis === 'ok');
  }

  function statusAkunBaris(baris) {
    if (baris.akun) {
      return baris.akun.aktif ? 'Aktif' : 'Nonaktif';
    }
    if (baris.pengajuan) return 'Menunggu persetujuan';
    return 'Belum ada akun';
  }

  function tombolAksiKelolaAkun(baris) {
    if (!baris.akun && !baris.pengajuan) return '<span class="paket-impor-status">—</span>';
    const tombol = [];
    if (baris.pengajuan) {
      tombol.push(`<button class="btn-blue" type="button" data-aksi="setujui" data-id="${escAttr(baris.pengajuan.id)}">Setujui</button>`);
      tombol.push(`<button class="btn-outline" type="button" data-aksi="tolak" data-id="${escAttr(baris.pengajuan.id)}">Tolak</button>`);
    }
    if (baris.akun) {
      tombol.push(`<button class="btn-outline" type="button" data-aksi="sandi" data-id="${escAttr(baris.akun.id)}">Sandi Sementara</button>`);
      tombol.push(baris.akun.aktif
        ? `<button class="btn-outline" type="button" data-aksi="nonaktif" data-id="${escAttr(baris.akun.id)}">Nonaktifkan</button>`
        : `<button class="btn-blue" type="button" data-aksi="aktifkan" data-id="${escAttr(baris.akun.id)}">Aktifkan</button>`);
      if (baris.akun.terikatDiPerangkatIni) {
        tombol.push(`<button class="btn-ghost" type="button" data-aksi="lepas" data-id="${escAttr(baris.akun.id)}">Lepas Ikatan</button>`);
      }
    }
    return tombol.join(' ');
  }

  function renderKelolaAkun(data) {
    const tbody = document.getElementById('kelola-akun-tbody');
    const ringkasan = document.getElementById('kelola-akun-ringkasan');
    const wilayah = document.getElementById('kelola-akun-wilayah');
    if (!tbody) return;
    kelolaAkunData = data;
    const w = data.wilayah || {};
    if (wilayah) {
      wilayah.textContent = 'Kec. ' + (w.kecamatan || '-') + (w.kabupaten ? ' · ' + w.kabupaten : '');
    }
    if (ringkasan) {
      ringkasan.textContent = data.jumlahSekolah + ' sekolah di wilayah ini · '
        + data.sudahPunyaAkun + ' sudah punya akun · ' + data.menunggu + ' menunggu persetujuan';
    }
    const baris = Array.isArray(data.baris) ? data.baris : [];
    if (!baris.length) {
      tbody.innerHTML = '<tr><td colspan="5">Belum ada sekolah di wilayah ini. Impor master sekolah dulu.</td></tr>';
      return;
    }
    tbody.innerHTML = baris.map(b => {
      const namaAkun = b.akun ? esc(b.akun.username) : (b.pengajuan ? esc(b.pengajuan.username) : '—');
      const status = statusAkunBaris(b);
      return `<tr>
        <td>${esc(b.namaSekolah || '-')}</td>
        <td>${esc(b.npsn || '-')}</td>
        <td>${namaAkun}</td>
        <td>${esc(status)}${b.akun && b.akun.terikatDiPerangkatIni ? ' · perangkat ini' : ''}</td>
        <td>${tombolAksiKelolaAkun(b)}</td>
      </tr>`;
    }).join('');
  }

  async function muatKelolaAkun() {
    pastikanPanelKelolaAkun();
    setKelolaAkunStatus('Memuat data akun…');
    try {
      const res = await fetch('/api/kecamatan/akun');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat data akun.');
      renderKelolaAkun(data);
      setKelolaAkunStatus('');
    } catch (e) {
      setKelolaAkunStatus(e.message, 'galat');
    }
  }

  async function kirimAksiKelolaAkun(aksi, id) {
    if (kelolaAkunSibuk) return;
    const peta = {
      setujui: { url: '/api/kecamatan/pengajuan/' + encodeURIComponent(id) + '/setujui', body: {}, pesan: 'Pendaftaran disetujui.' },
      tolak: { url: '/api/kecamatan/pengajuan/' + encodeURIComponent(id) + '/tolak', body: {}, pesan: 'Pendaftaran ditolak.' },
      sandi: { url: '/api/kecamatan/akun/' + encodeURIComponent(id) + '/sandi-sementara', body: {}, pesan: 'Sandi sementara dibuat.' },
      aktifkan: { url: '/api/kecamatan/akun/' + encodeURIComponent(id) + '/aktif', body: { aktif: true }, pesan: 'Akun diaktifkan.' },
      nonaktif: { url: '/api/kecamatan/akun/' + encodeURIComponent(id) + '/aktif', body: { aktif: false }, pesan: 'Akun dinonaktifkan.' },
      lepas: { url: '/api/kecamatan/akun/' + encodeURIComponent(id) + '/lepas-ikatan', body: {}, pesan: 'Ikatan perangkat dilepas.' }
    };
    const rencana = peta[aksi];
    if (!rencana) return;
    kelolaAkunSibuk = true;
    setKelolaAkunStatus('Memproses…');
    try {
      const res = await fetch(rencana.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rencana.body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Tindakan gagal.');
      const hasil = document.getElementById('kelola-akun-hasil');
      if (hasil) {
        // Sandi sementara hanya ditampilkan SEKALI di layar ini; tidak disimpan di server
        // dalam bentuk terbaca dan tidak pernah dikirim lewat jaringan luar.
        hasil.innerHTML = data.sandiSementara
          ? `<span class="terima">Sandi sementara <b>${esc(data.username)}</b> · <code>${esc(data.sandiSementara)}</code></span>`
            + `<span>${esc(data.catatan || '')}</span>`
          : '';
        hasil.classList.toggle('hidden', !data.sandiSementara);
      }
      setKelolaAkunStatus(rencana.pesan, 'ok');
      toast(rencana.pesan);
      await muatKelolaAkun();
    } catch (e) {
      setKelolaAkunStatus(e.message, 'galat');
      toast(e.message, true);
    } finally {
      kelolaAkunSibuk = false;
    }
  }

  function tanganiAksiKelolaAkun(ev) {
    const tombol = ev.target.closest('button[data-aksi]');
    if (!tombol) return;
    const aksi = tombol.dataset.aksi;
    const id = tombol.dataset.id;
    if (aksi === 'tolak') {
      const yakin = window.confirm('Tolak pendaftaran ini? Sekolah harus mendaftar ulang.');
      if (!yakin) return;
    }
    if (aksi === 'lepas') {
      const yakin = window.confirm('Lepas ikatan perangkat dari akun ini? Perangkat ini bisa dipakai akun lain setelahnya.');
      if (!yakin) return;
    }
    kirimAksiKelolaAkun(aksi, id);
  }

  async function bukaKelolaAkun() {
    pastikanPanelKelolaAkun();
    const panel = document.getElementById('panel-kelola-akun');
    if (!panel) {
      toast('Panel Kelola Akun gagal disiapkan.', true);
      return;
    }
    panel.classList.add('active');
    await muatKelolaAkun();
  }

  /* ========== IMPOR PAKET .bosp DI KECAMATAN (F4) ==========
   * Panel ini hanya tampil untuk ADMIN_KECAMATAN. Alurnya sengaja dua langkah
   * (pilih berkas → Impor) supaya admin melihat periode aktif dan daftar berkas
   * lebih dulu; impor langsung saat memilih berkas terlalu mudah salah semester.
   * Laporan per berkas ditampilkan apa adanya dari server, termasuk alasan tolak. */
  let paketImporFiles = [];
  let paketImporInfo = null;
  let paketImporSibuk = false;

  function ukuranBerkas(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }
  function setPaketStatus(teks, jenis) {
    const el = $('#paket-impor-status');
    if (!el) return;
    el.textContent = teks || '';
    el.classList.toggle('galat', jenis === 'galat');
    el.classList.toggle('ok', jenis === 'ok');
  }
  function renderDaftarPaket() {
    const daftar = $('#paket-impor-daftar');
    const tombol = $('#btn-paket-impor');
    const bersih = $('#btn-paket-bersihkan');
    if (!daftar || !tombol) return;
    daftar.innerHTML = paketImporFiles.map((f, i) => '<li><span>' + esc(f.name) + '</span><span>' + ukuranBerkas(f.size) + '</span>'
      + '<button type="button" data-paket-hapus="' + i + '" aria-label="Buang ' + escAttr(f.name) + '">×</button></li>').join('');
    daftar.classList.toggle('hidden', !paketImporFiles.length);
    tombol.disabled = paketImporSibuk || !paketImporFiles.length;
    if (bersih) bersih.classList.toggle('hidden', !paketImporFiles.length || paketImporSibuk);
    if (paketImporFiles.length) setPaketStatus(paketImporFiles.length + ' berkas siap diimpor.', 'ok');
  }
  function tambahBerkasPaket(list) {
    const masuk = Array.from(list || []);
    const bukan = masuk.filter(f => !/\.bosp$/i.test(f.name || ''));
    const pakai = masuk.filter(f => /\.bosp$/i.test(f.name || ''));
    const kunci = new Set(paketImporFiles.map(f => f.name + '|' + f.size));
    for (const f of pakai) {
      if (kunci.has(f.name + '|' + f.size)) continue;
      kunci.add(f.name + '|' + f.size);
      paketImporFiles.push(f);
    }
    if (paketImporFiles.length > 50) {
      paketImporFiles = paketImporFiles.slice(0, 50);
      setPaketStatus('Maksimal 50 berkas per batch; sisanya diabaikan.', 'galat');
    } else if (bukan.length) {
      setPaketStatus(bukan.length + ' berkas diabaikan karena bukan .bosp.', 'galat');
    } else if (!paketImporFiles.length) {
      setPaketStatus('Belum ada berkas dipilih.');
    }
    renderDaftarPaket();
  }
  function renderKelengkapanPaket(data) {
    const angka = $('#paket-kelengkapan-angka');
    const isi = $('#paket-kelengkapan-isi');
    const bar = $('#paket-kelengkapan-bar');
    const belum = $('#paket-kelengkapan-belum');
    const tombol = $('#btn-paket-teruskan');
    if (!angka || !belum) return;
    const r = data.ringkasan || { total: 0, sudahMasuk: 0, belumMasuk: 0 };
    angka.textContent = r.sudahMasuk + ' dari ' + r.total + ' sekolah masuk';
    const persen = r.total ? Math.round((r.sudahMasuk / r.total) * 100) : 0;
    if (isi) isi.style.width = persen + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(persen));
    const daftar = Array.isArray(data.sekolah) ? data.sekolah : [];
    if (!r.total) {
      belum.innerHTML = '<span class="lengkap">Master sekolah kosong — impor master sekolah dulu.</span>';
    } else if (!r.belumMasuk) {
      belum.innerHTML = '<span class="lengkap">Semua sekolah sudah masuk periode ini.</span>';
    } else {
      belum.innerHTML = daftar.filter(s => !s.masuk)
        .map(s => '<span><b>' + esc(s.npsn || '-') + '</b> · ' + esc(s.nama || '-') + '</span>')
        .join('');
    }
    if (tombol) {
      tombol.disabled = paketTersibukTeruskan || !r.sudahMasuk || !data.periode;
      tombol.textContent = r.sudahMasuk ? 'Teruskan ' + r.sudahMasuk + ' Sekolah' : 'Teruskan ke Kabupaten';
      tombol.title = r.belumMasuk
        ? r.belumMasuk + ' sekolah belum masuk dan tidak ikut diteruskan.'
        : 'Semua sekolah pada periode ini akan diteruskan.';
    }
  }
  async function muatInfoPaket() {
    const periodeEl = $('#paket-impor-periode');
    const hint = $('#paket-impor-hint');
    if (!periodeEl) return;
    try {
      const res = await fetch('/api/admin/region/status-paket');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Info periode gagal dimuat.');
      paketImporInfo = data;
      const p = data.periode;
      periodeEl.textContent = p ? (p.nama_periode || ('Semester ' + p.semester + ' ' + p.tahun_anggaran)) : 'Belum diset';
      const r = data.ringkasan || {};
      if (hint) {
        hint.textContent = r.total
          ? 'Master sekolah: ' + r.total + ' SD Negeri • ' + (r.sudahMasuk || 0) + ' sudah masuk, ' + (r.belumMasuk || 0) + ' belum.'
          : 'Master sekolah kosong. Impor master sekolah dulu sebelum menerima paket.';
      }
      renderKelengkapanPaket(data);
      if (!p) setPaketStatus('Periode aktif kecamatan belum diset. Semua paket akan ditolak sampai periode ditetapkan.', 'galat');
    } catch (e) {
      periodeEl.textContent = '-';
      if (hint) hint.textContent = e.message;
      const statusKelengkapan = $('#paket-kelengkapan-status');
      if (statusKelengkapan) statusKelengkapan.textContent = e.message;
    }
  }
  let paketTersibukTeruskan = false;
  async function teruskanPaket() {
    const tombol = $('#btn-paket-teruskan');
    const status = $('#paket-kelengkapan-status');
    if (paketTersibukTeruskan) return;
    paketTersibukTeruskan = true;
    if (tombol) tombol.disabled = true;
    if (status) { status.textContent = 'Meneruskan data ke kabupaten…'; status.classList.remove('galat', 'ok'); }
    try {
      // Rute lama, tanpa parameter tambahan: ia meneruskan SELURUH dataset SYNCED
      // pada periode aktif di cakupan kecamatan ini.
      const res = await fetch('/api/admin/region/forward', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Penerusan gagal.');
      const jumlah = Array.isArray(data.forwarded) ? data.forwarded.length : 0;
      if (status) { status.textContent = jumlah + ' dataset diteruskan ke kabupaten.'; status.classList.add('ok'); }
      toast(jumlah + ' dataset diteruskan ke kabupaten.');
      state.regionalSchoolsLoaded = false;
      state.regionalSchoolsRequest = null;
      await muatInfoPaket();
      if (status && !status.textContent) status.textContent = 'Tidak ada dataset SYNCED untuk diteruskan.';
    } catch (e) {
      if (status) { status.textContent = e.message; status.classList.add('galat'); }
      toast(e.message, true);
    } finally {
      paketTersibukTeruskan = false;
      const sekarang = $('#btn-paket-teruskan');
      if (sekarang && paketImporInfo) renderKelengkapanPaket(paketImporInfo);
    }
  }
  $('#btn-paket-teruskan')?.addEventListener('click', teruskanPaket);

  /* ---------- tarik data sekolah dari server ----------
   * Panel Kelengkapan Paket membaca basis data LOKAL. Data sekolah berakhir di
   * Supabase, jadi tanpa tombol ini panelnya selalu "0 dari N sekolah masuk".
   * Server yang menyusun daftar NPSN dari master kecamatan; halaman ini tidak
   * mengirim daftar sekolah sendiri.
   */
  let paketTersibukTarik = false;
  async function tarikDariServer() {
    if (paketTersibukTarik) return;
    const tombol = $('#btn-paket-tarik');
    const status = $('#paket-kelengkapan-status');
    paketTersibukTarik = true;
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Menarik…'; }
    if (status) { status.textContent = 'Menarik data sekolah dari server. Untuk kecamatan besar ini bisa lama.'; status.classList.remove('galat', 'ok'); }
    try {
      const res = await fetch('/api/admin/region/tarik', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Penarikan gagal.');
      const b = data.baris || { bku: 0, bhp: 0 };
      let pesan = data.sekolah + ' sekolah diperbarui · ' + data.ditulis + ' dataset · '
        + b.bku + ' baris BKU, ' + b.bhp + ' baris BHP.';
      if (data.dilewati && data.dilewati.length) pesan += ' ' + data.dilewati.length + ' NPSN dilewati.';
      if (data.gagal && data.gagal.length) pesan += ' ' + data.gagal.length + ' dataset gagal ditulis.';
      if (data.dipotong) pesan += ' Sebagian baris dipotong karena melebihi batas server.';
      if (!data.ditulis) pesan = 'Server belum punya data untuk periode aktif ini. ' + pesan;
      if (status) { status.textContent = pesan; status.classList.add(data.ditulis ? 'ok' : 'galat'); }
      toast(data.ditulis ? data.sekolah + ' sekolah ditarik' : 'Belum ada data di server', !data.ditulis);
      await muatInfoPaket();
      renderPerangkat();
    } catch (e) {
      if (status) { status.textContent = e.message; status.classList.add('galat'); }
      toast(e.message, true);
    } finally {
      paketTersibukTarik = false;
      const sekarang = $('#btn-paket-tarik');
      if (sekarang) { sekarang.disabled = false; sekarang.textContent = 'Tarik dari Server'; }
    }
  }
  $('#btn-paket-tarik')?.addEventListener('click', tarikDariServer);

  /* ---------- perangkat sekolah (persetujuan admin kecamatan) ----------
   * Kenapa ada di tab Impor: tab ini yang mengurus "data masuk dari sekolah".
   * Perangkat yang belum disetujui membuat kiriman sekolah ditolak, jadi
   * persetujuannya satu paket dengan pekerjaan impor, bukan menu terpisah.
   *
   * Datanya dari Edge Function `aktivasi-sekolah` lewat /api/admin/region/perangkat.
   * Kalau BOSP_KUNCI_ADMIN belum diisi di .env, server menjawab 503 dan pesannya
   * ditampilkan apa adanya — bukan gagal diam-diam. */
  let paketPerangkat = [];
  let paketPerangkatSibuk = false;
  /* Alasan daftar perangkat gagal dimuat ('' = tidak ada galat).
   *
   * Kenapa perlu dipisah dari daftar kosong: rute /api/admin/region/perangkat
   * menjawab 503 KUNCI_ADMIN_BELUM_DIISI kalau BOSP_KUNCI_ADMIN belum ada di .env
   * laptop ini. Dulu kegagalan itu tetap dirender sebagai "Belum ada perangkat
   * terdaftar di kecamatan ini" + "Sekolah belum ada yang mengaktifkan sinkron",
   * padahal daftarnya memang tidak pernah terbaca. Pemilik membacanya sebagai
   * "laptop admin belum terikat\" (laporan 2026-12-14). Sekarang kegagalan
   * dikatakan sebagai kegagalan. */
  let paketPerangkatGalat = '';

  function setPerangkatStatus(teks, jenis) {
    const el = $('#paket-perangkat-status');
    if (!el) return;
    el.textContent = teks || '';
    el.classList.toggle('galat', jenis === 'galat');
    el.classList.toggle('ok', jenis === 'ok');
  }

  function labelStatusPerangkat(status) {
    if (status === 'AKTIF') return 'Aktif';
    if (status === 'MENUNGGU') return 'Menunggu persetujuan';
    if (status === 'DICABUT') return 'Dicabut';
    return status || '-';
  }

  function tanggalPendek(nilai) {
    if (!nilai) return '-';
    const d = new Date(nilai);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function renderPerangkat() {
    const isi = $('#paket-perangkat-isi');
    const angka = $('#paket-perangkat-angka');
    if (!isi) return;

    const menunggu = paketPerangkat.filter(p => p.status === 'MENUNGGU');
    const aktif = paketPerangkat.filter(p => p.status === 'AKTIF');
    if (angka) {
      if (paketPerangkatGalat) angka.textContent = 'Daftar perangkat tidak bisa dimuat.';
      else if (paketPerangkat.length) angka.textContent = menunggu.length + ' menunggu persetujuan · ' + aktif.length + ' aktif · ' + paketPerangkat.length + ' total';
      else angka.textContent = 'Belum ada perangkat terdaftar di kecamatan ini.';
    }

    if (!paketPerangkat.length) {
      /* Gagal memuat ≠ tidak ada perangkat. Menampilkan "belum ada" saat daftarnya
       * tidak terbaca membuat admin mengira laptopnya tidak terikat. */
      isi.innerHTML = paketPerangkatGalat
        ? '<span class="lengkap">Daftar perangkat tidak bisa dibaca: ' + esc(paketPerangkatGalat) + '</span>'
        /* "tab Ekspor Paket" sudah tidak berlaku sejak 2026-12-10: satu-satunya
         * pintu kode aktivasi sekarang popup peringatan musik. */
        : '<span class="lengkap">Sekolah belum ada yang mengaktifkan sinkron. Perangkat muncul di sini setelah sekolah memasukkan kode aktivasi di popup peringatan musik (bisa dibuka lagi dengan Ctrl+Shift+A).</span>';
    } else {
      isi.innerHTML = paketPerangkat.map(p => {
        const bisaPilih = p.status === 'MENUNGGU';
        return '<span class="paket-perangkat-baris">'
          + '<input type="checkbox" class="pilih-perangkat" value="' + esc(p.id) + '"' + (bisaPilih ? '' : ' disabled') + ' aria-label="Pilih perangkat ' + esc(p.npsn) + '" />'
          + '<b>' + esc(p.npsn || '-') + '</b>'
          + ' · ' + esc(p.nama || '-')
          + ' · <i>' + esc(labelStatusPerangkat(p.status)) + '</i>'
          + ' · ' + esc(p.perangkat || 'tanpa nama perangkat')
          + ' · ' + esc(tanggalPendek(p.dibuat_pada))
          + '</span>';
      }).join('');
    }

    segarkanPilihanPerangkat();
  }

  async function muatPerangkat() {
    if (paketPerangkatSibuk) return;
    paketPerangkatSibuk = true;
    setPerangkatStatus('Memuat daftar perangkat…');
    try {
      const res = await fetch('/api/admin/region/perangkat');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar perangkat gagal dimuat.');
      paketPerangkat = Array.isArray(data.perangkat) ? data.perangkat : [];
      paketPerangkatGalat = '';
      renderPerangkat();
      const r = data.ringkasan || {};
      setPerangkatStatus(r.menunggu
        ? r.menunggu + ' perangkat menunggu persetujuan. Selama belum disetujui, kiriman sekolah ditolak.'
        : 'Tidak ada perangkat yang menunggu persetujuan.', r.menunggu ? undefined : 'ok');
    } catch (e) {
      paketPerangkat = [];
      paketPerangkatGalat = e.message || 'Daftar perangkat gagal dimuat.';
      renderPerangkat();
      setPerangkatStatus(e.message, 'galat');
    } finally {
      paketPerangkatSibuk = false;
      renderPerangkat();
    }
  }

  /* Pencabutan: tombol ini yang membuat token perangkat berhenti berlaku.
   * Dipakai saat laptop sekolah hilang atau bendahara berganti mesin.
   * Sengaja HANYA perangkat yang dipilih — tidak ada "cabut semua", karena
   * tindakan ini langsung memutus sinkron seluruh sekolah kalau salah tekan. */
  async function cabutPerangkat() {
    if (paketPerangkatSibuk) return;
    const ids = Array.from(document.querySelectorAll('.pilih-perangkat:checked')).map(el => el.value);
    if (!ids.length) { setPerangkatStatus('Pilih dulu perangkat yang mau dicabut.', 'galat'); return; }

    paketPerangkatSibuk = true;
    const tombol = $('#btn-perangkat-cabut');
    if (tombol) tombol.disabled = true;
    setPerangkatStatus('Mencabut ' + ids.length + ' perangkat…');
    try {
      const res = await fetch('/api/admin/region/cabut-perangkat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pencabutan perangkat gagal.');
      const jumlah = Number(data.dicabut || 0);
      setPerangkatStatus(jumlah + ' perangkat dicabut. Perangkat itu harus aktivasi ulang untuk bisa mengirim lagi.', 'ok');
      toast(jumlah + ' perangkat dicabut');
      paketPerangkatSibuk = false;
      await muatPerangkat();
    } catch (e) {
      setPerangkatStatus(e.message, 'galat');
      toast(e.message, true);
    } finally {
      paketPerangkatSibuk = false;
      renderPerangkat();
    }
  }

  /* 2026-12-10: tombol "Setujui" DIHAPUS dari layar ini. Persetujuan perangkat
   * hanya ada di alat pembuat kode aktivasi (alat-pro), supaya kecamatan kerja
   * di satu tempat dan bisa membereskan seluruh antrean dengan sekali klik.
   * Yang tinggal di sini hanya daftar (melihat keadaan) dan Cabut (memutus
   * perangkat yang hilang), karena pencabutan bukan persetujuan. */
  function segarkanPilihanPerangkat() {
    const dipilih = document.querySelectorAll('.pilih-perangkat:checked').length;
    const cabut = $('#btn-perangkat-cabut');
    if (cabut) {
      cabut.disabled = paketPerangkatSibuk || !dipilih;
      cabut.textContent = dipilih ? 'Cabut ' + dipilih + ' Perangkat' : 'Cabut Terpilih';
    }
  }

  document.addEventListener('change', e => {
    if (e.target && e.target.classList && e.target.classList.contains('pilih-perangkat')) segarkanPilihanPerangkat();
  });

  $('#btn-perangkat-muat')?.addEventListener('click', muatPerangkat);
  $('#btn-perangkat-cabut')?.addEventListener('click', cabutPerangkat);

  function renderLaporanPaket(data) {
    const laporan = $('#paket-impor-laporan');
    const tbody = $('#paket-impor-tbody');
    const ringkasan = $('#paket-impor-ringkasan');
    if (!laporan || !tbody || !ringkasan) return;
    const hasil = Array.isArray(data.hasil) ? data.hasil : [];
    const label = { diterima: 'Diterima', ditolak: 'Ditolak', perlu_tinjau: 'Perlu tinjau' };
    tbody.innerHTML = hasil.map(h => {
      const baris = (h.baris && (h.baris.bku || h.baris.bhp)) ? (h.baris.bku || 0) + ' BKU · ' + (h.baris.bhp || 0) + ' BHP' : '-';
      return '<tr>'
        + '<td data-label="Berkas">' + esc(h.berkas || '-') + '</td>'
        + '<td data-label="NPSN">' + esc(h.npsn || '-') + '</td>'
        + '<td data-label="Sekolah">' + esc(h.sekolah || '-') + '</td>'
        + '<td data-label="Periode">' + esc(h.periode || '-') + '</td>'
        + '<td data-label="Baris" class="num">' + esc(baris) + '</td>'
        + '<td data-label="Status"><span class="st ' + escAttr(h.status || '') + '">' + esc(label[h.status] || h.status || '-') + '</span></td>'
        + '<td data-label="Alasan"><div class="alasan">' + esc(h.alasan || (h.status === 'diterima' ? 'Tersimpan.' : '-'))
        + (h.kode ? '<span class="kode">' + esc(h.kode) + '</span>' : '') + '</div></td>'
        + '</tr>';
    }).join('');
    const r = data.ringkasan || {};
    ringkasan.innerHTML = '<span class="terima">' + (r.diterima || 0) + ' diterima</span>'
      + '<span class="tolak">' + (r.ditolak || 0) + ' ditolak</span>'
      + '<span class="tinjau">' + (r.perluTinjau || 0) + ' perlu tinjau</span>';
    laporan.classList.remove('hidden');
  }
  async function jalankanImporPaket() {
    if (!paketImporFiles.length || paketImporSibuk) return;
    paketImporSibuk = true;
    renderDaftarPaket();
    setPaketStatus('Mengimpor ' + paketImporFiles.length + ' berkas…');
    const fd = new FormData();
    paketImporFiles.forEach(f => fd.append('pakets', f, f.name));
    try {
      const res = await fetch('/api/admin/region/impor-paket', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Impor paket gagal.');
      renderLaporanPaket(data);
      const r = data.ringkasan || {};
      setPaketStatus((r.diterima || 0) + ' diterima, ' + (r.ditolak || 0) + ' ditolak, ' + (r.perluTinjau || 0) + ' perlu tinjau.', (r.ditolak ? 'galat' : 'ok'));
      paketImporFiles = [];
      renderDaftarPaket();
      // Sekolah yang baru masuk harus langsung muncul di pemilih sekolah editor.
      state.regionalSchoolsLoaded = false;
      state.regionalSchoolsRequest = null;
      muatInfoPaket();
      toast((r.diterima || 0) + ' paket sekolah diimpor.');
    } catch (e) {
      setPaketStatus(e.message, 'galat');
      toast(e.message, true);
    } finally {
      paketImporSibuk = false;
      const input = $('#paket-file-input');
      if (input) input.value = '';
      renderDaftarPaket();
    }
  }
  const paketFileInput = $('#paket-file-input');
  $('#btn-paket-pilih')?.addEventListener('click', () => paketFileInput && paketFileInput.click());
  $('#paket-impor-drop')?.addEventListener('click', () => paketFileInput && paketFileInput.click());
  $('#paket-impor-drop')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (paketFileInput) paketFileInput.click(); }
  });
  paketFileInput?.addEventListener('change', () => {
    tambahBerkasPaket(paketFileInput.files);
    paketFileInput.value = '';
  });
  $('#paket-impor-daftar')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-paket-hapus]');
    if (!btn || paketImporSibuk) return;
    paketImporFiles.splice(Number(btn.dataset.paketHapus), 1);
    if (!paketImporFiles.length) setPaketStatus('');
    renderDaftarPaket();
  });
  $('#btn-paket-bersihkan')?.addEventListener('click', () => {
    if (paketImporSibuk) return;
    paketImporFiles = [];
    setPaketStatus('');
    renderDaftarPaket();
  });
  $('#btn-paket-impor')?.addEventListener('click', jalankanImporPaket);
  const paketDrop = $('#paket-impor-drop');
  if (paketDrop) {
    ['dragenter', 'dragover'].forEach(ev => paketDrop.addEventListener(ev, e => { e.preventDefault(); paketDrop.classList.add('dragover'); }));
    ['dragleave', 'dragend'].forEach(ev => paketDrop.addEventListener(ev, () => paketDrop.classList.remove('dragover')));
    paketDrop.addEventListener('drop', e => {
      e.preventDefault();
      paketDrop.classList.remove('dragover');
      tambahBerkasPaket(e.dataTransfer && e.dataTransfer.files);
    });
  }

  /* ========== VIEWER SHEET ========== */
  // Satu filter bersama dipakai oleh REKAP SEMESTER dan REKAP BELANJA.
  let viewSearchTimer = null;
  $('#view-search').addEventListener('keydown', e => {
    if (e.key === 'Enter') e.preventDefault();
  });
  $('#view-search').addEventListener('input', () => {
    clearTimeout(viewSearchTimer);
    viewSearchTimer = setTimeout(() => {
      const typedSearch = $('#view-search').value.trim();
      const accountValues = [state.currentUser && state.currentUser.username, state.currentUser && state.currentUser.email, state.currentUser && state.currentUser.googleEmail]
        .map(value => String(value || '').trim().toLowerCase())
        .filter(Boolean);
      const mod = SHEET_MODULES[state.viewModule];
      const isRekapSearch = Boolean(mod && REKAP_SHEETS.has(mod.sheet));
      const isRegionalSearch = Boolean(mod && SEARCH_SHEETS.has(mod.sheet) && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(state.currentUser?.role));
      const isSearchReset = !typedSearch && Boolean(mod && SEARCH_SHEETS.has(mod.sheet));
      if (isRekapSearch && typedSearch) {
        const npsn = resolveRegionalSchoolSearch(typedSearch);
        state.selectedHistoryNpsn = npsn;
        state.selectedHistorySchoolName = typedSearch;
        state.viewSearch = null;
      } else {
        if (isSearchReset && isRekapSearch) {
          state.selectedHistoryNpsn = null;
          state.selectedHistorySchoolName = null;
        }
        state.viewSearch = isRegionalSearch
          ? (typedSearch || null)
          : (accountValues.includes(typedSearch.toLowerCase()) ? null : (typedSearch || null));
      }
      if (state.viewSearch === null && !isRekapSearch) $('#view-search').value = '';
      state.viewMax = 3000;
      if (isSearchReset) {
        state.viewCache = null;
        const resetWrap = $('#view-wrap');
        if (resetWrap) resetWrap.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
      if (!isSearchReset && state.viewCache && mod && state.viewCache.sheet === mod.sheet && mod.sheet !== 'RO' && !DOC_SHEETS.has(mod.sheet)) {
        try {
          renderSheetView(state.viewCache.data, mod.sheet);
        } catch (e) {
          console.error('render cache:', e);
          $('#view-wrap').innerHTML = '<div class="empty-note">Gagal memuat: ' + esc(e.message) + '</div>';
        }
      } else {
        loadSheetView();
      }
    }, 250);
  });

  const REKAP_SHEETS = new Set(['Rekap_Semester I', 'REKAP BELANJA']);
  // Filter regional hanya dipakai di REKAP SEMESTER dan REKAP BELANJA. Tab PAJAK dan
  // RO tidak lagi memakainya karena untuk role regional (SUPER_ADMIN, ADMIN_KABUPATEN,
  // ADMIN_KECAMATAN) tab itu sudah punya dropdown "sekolah tersinkron"; akun sekolah
  // memang sejak awal tidak menampilkan kolom ini. Menyingkirkannya dari daftar juga
  // mencegah filter pencarian rekap terbawa ke PAJAK/RO saat pindah tab.
  const SEARCH_SHEETS = new Set(['Rekap_Semester I', 'REKAP BELANJA']);
  const TRANSACTION_CONTEXT_SHEETS = new Set(['PAJAK', 'RO']);

  /* ---- perbaikan teks header (cacat penulisan di template, diperbaiki saat render) ---- */
  const HEADER_FIXES = [
    [/^Kterangan$/i, 'Keterangan'],
    [/^NOMOR\.\s*BUKTI$/i, 'NOMOR BUKTI'],
    [/^#$/, 'NO']
  ];
  function fixHeaderText(t) {
    let fixed = String(t == null ? '' : t).replace(/&amp;/gi, '&');
    for (const [re, rep] of HEADER_FIXES) if (re.test(fixed)) return rep;
    return fixed;
  }
  function fixVisibleLabel(t) {
    return String(t == null ? '' : t).replace(/&amp;/gi, '&');
  }
  // kolom identitas: nilainya angka tapi BUKAN uang → jangan diberi pemisah ribuan
  const ID_COL_RE = /NPSN|KODE|KDJNS|KDRO|NOMOR|NO\.|^NO$|ID BARANG|TAHUN|NIP/i;
  const MONEY_HEADER_RE = /JUMLAH|TOTAL|SALDO|SALUR|BELANJA|PENDAPATAN|PENERIMAAN|PENGELUARAN|REALISASI|HARGA|TARIF|PAJAK|SISA|JML|NILAI|DANA/i;
  function isIdColumn(labels) {
    return (labels || []).some(t => ID_COL_RE.test(String(t)));
  }
  function isMoneyColumn(labels) {
    return (labels || []).some(t => MONEY_HEADER_RE.test(String(t))) && !isIdColumn(labels);
  }
  function fmtCellNumber(v, forceZero = false) {
    const t = String(v == null ? '' : v).trim();
    if (!/^-?\d+$/.test(t)) return null;
    const n = parseInt(t, 10);
    if (n === 0 && !forceZero) return '0';
    if (Math.abs(n) < 1000 && !forceZero) return null;
    return n.toLocaleString('id-ID');
  }

  let sheetRequestSerial = 0;
// Kategori R1 (performa): daftar URL yang requestnya sedang berjalan. Dipakai
// untuk mencegah klik berulang pada tab yang sama mengirim request identik
// yang bertumpuk dan saling menunggu di server.
const viewLoading = new Set();
  async function loadSheetView() {
    const mod = SHEET_MODULES[state.viewModule];
    if (!mod) return;
    const requestSerial = ++sheetRequestSerial;
    if ($('#view-title') && !mod.title) $('#view-title').textContent = 'Viewer';
    const requestedModule = state.viewModule;
    const viewWrap = $('#view-wrap');
    const viewChart = $('#view-chart');
    if (viewChart) {
      viewChart.innerHTML = '';
      viewChart.classList.add('hidden');
    }
    const previousViewHTML = viewWrap ? viewWrap.innerHTML : '';
    const previousViewClass = viewWrap ? viewWrap.className : '';
    // Deklarasikan sebelum try dan sebelum seluruh request logic agar tidak ada TDZ.
    const regionalViewer = Boolean(state.currentUser && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(state.currentUser.role));
    $('#view-title').textContent = mod.title;
    // Nama sekolah aktif tampil di sebelah judul tabel viewer (PAJAK, RO, dst).
    renderTitleScope('#view-title', 'view-title-scope');
    try {
      const isRekap = REKAP_SHEETS.has(mod.sheet);
      const isDoc = DOC_SHEETS.has(mod.sheet);
      const npsn = state.meta.npsn || '';
      const schoolViewer = Boolean(state.currentUser && ['USER', 'SEKOLAH'].includes(state.currentUser.role));
      const searchInput = $('#view-search');
      const accountValues = [state.currentUser && state.currentUser.username, state.currentUser && state.currentUser.email, state.currentUser && state.currentUser.googleEmail]
        .map(value => String(value || '').trim().toLowerCase())
        .filter(Boolean);
      if (regionalViewer && searchInput && accountValues.includes(String(searchInput.value || '').trim().toLowerCase())) {
        searchInput.value = '';
        state.viewSearch = null;
        if (REKAP_SHEETS.has(mod.sheet)) {
          state.selectedHistoryNpsn = null;
          state.selectedHistorySchoolName = null;
        }
      }
      const isRegionalDataset = regionalViewer && (mod.sheet === 'BKU' || mod.sheet === 'BHP');
      const regionalSingleSchool = regionalViewer && DOC_SHEETS.has(mod.sheet);
      // Kategori R1 (performa): tab PAJAK/RO/dokumen butuh satu sekolah terpilih.
      // Kalau daftar sekolah tersinkron sudah kita pegang dari request sebelumnya,
      // tentukan sekolahnya SEKARANG supaya tidak perlu dua kali bolak-balik ke
      // server (request pertama hanya untuk mendapatkan daftar sekolah).
      const needsSchoolForUrl = ['PAJAK', 'RO'].includes(mod.sheet) || DOC_SHEETS.has(mod.sheet);
      if (regionalViewer && needsSchoolForUrl && !state.regionalSelectedNpsn
        && Array.isArray(state.regionalSyncedSchools) && state.regionalSyncedSchools[0]) {
        state.regionalSelectedNpsn = state.regionalSyncedSchools[0].npsn;
        state.selectedHistoryNpsn = state.regionalSelectedNpsn;
        state.selectedHistorySchoolName = state.regionalSyncedSchools[0].nama || state.regionalSelectedNpsn;
      }
      const max = isRekap ? 3000 : (isDoc ? 400 : (mod.sheet === 'RO' ? 5000 : state.viewMax));
      let url = '/api/sheet/' + encodeURIComponent(mod.sheet) + '?max=' + max;
      if (regionalViewer && SEARCH_SHEETS.has(mod.sheet) && state.viewSearch) url += '&q=' + encodeURIComponent(state.viewSearch);
      // Admin regional melihat agregat/payload semua sekolah dalam scope; jangan kirim NPSN dari state lokal.
      // Akun sekolah wajib mengirim NPSN session, termasuk pada sheet rekap.
      if (npsn && !regionalViewer && (schoolViewer || !REKAP_SHEETS.has(mod.sheet))) url += '&npsn=' + encodeURIComponent(npsn);
      const ignoreHistoryForLiveRo = regionalViewer && state.currentUser?.role === 'ADMIN_KECAMATAN' && mod.sheet === 'RO';
      if (regionalViewer && state.historyGroupId && !ignoreHistoryForLiveRo && !String(state.historyGroupId).startsWith('SUMMARY|')) url += '&historyGroupId=' + encodeURIComponent(state.historyGroupId);
      if (regionalViewer && state.historyGroupId && !ignoreHistoryForLiveRo && String(state.historyGroupId).startsWith('SUMMARY|')) url += '&historyGroupId=' + encodeURIComponent(state.historyGroupId);
      const adminHistorySummary = regionalViewer && state.currentUser?.role === 'ADMIN_KECAMATAN' && String(state.historyGroupId || '').startsWith('SUMMARY|');
      const liveAdminRo = regionalViewer && state.currentUser?.role === 'ADMIN_KECAMATAN' && mod.sheet === 'RO';
      const schoolNavigationNpsn = regionalViewer && REGIONAL_VIEWER_SCHOOL_TABS.has(state.current) ? state.regionalSelectedNpsn : null;
      const transactionContextNpsn = regionalViewer && !liveAdminRo && !adminHistorySummary && state.selectedHistoryNpsn && TRANSACTION_CONTEXT_SHEETS.has(mod.sheet) ? state.selectedHistoryNpsn : null;
      const selectedNpsn = regionalSingleSchool ? state.regionalSelectedNpsn : (schoolNavigationNpsn || transactionContextNpsn);
      if (selectedNpsn) url += '&npsn=' + encodeURIComponent(selectedNpsn);
      // Kategori R1 (performa):
      //  1) kalau request dengan URL identik sedang berjalan, jangan kirim lagi —
      //     klik berulang pada tab yang sama sebelumnya membuat request bertumpuk
      //     dan saling menunggu di server;
      //  2) kalau hasil URL ini sudah ada di cache sesi, pakai langsung tanpa
      //     menyentuh server. Cache dibuang otomatis oleh wrapper fetch setiap
      //     ada request yang mengubah data.
      if (viewLoading.has(url)) return;
      const cachedView = state.viewCache && state.viewCache.url === url ? state.viewCache.data : null;
      let data;
      if (cachedView) {
        data = cachedView;
      } else {
        viewLoading.add(url);
        const controller = new AbortController();
        const requestTimeout = setTimeout(() => controller.abort(), 45000);
        let response;
        try {
          response = await fetch(url, { signal: controller.signal });
        } finally {
          clearTimeout(requestTimeout);
          viewLoading.delete(url);
        }
        data = await response.json();
      }
      if (requestSerial !== sheetRequestSerial || state.viewModule !== requestedModule) return;
      if (data.error) throw new Error(data.error);
      if (regionalViewer && Array.isArray(data.regionalSchools)) {
        state.regionalSchools = data.regionalSchools;
        state.regionalSyncedSchools = Array.isArray(data.regionalSyncedSchools) ? data.regionalSyncedSchools : [];
        // Daftar sekolah baru diketahui setelah respons pertama, jadi judul
        // disegarkan lagi di sini supaya nama sekolah langsung muncul.
        renderTitleScope('#view-title', 'view-title-scope');
        const selectedBefore = state.regionalSelectedNpsn;
        const needsRegionalSchoolSelection = ['PAJAK', 'RO'].includes(mod.sheet) || DOC_SHEETS.has(mod.sheet);
        if (needsRegionalSchoolSelection && !state.regionalSelectedNpsn && state.regionalSyncedSchools[0]) {
          state.regionalSelectedNpsn = state.regionalSyncedSchools[0].npsn;
          state.selectedHistoryNpsn = state.regionalSelectedNpsn;
          state.selectedHistorySchoolName = state.regionalSyncedSchools[0].nama || state.regionalSelectedNpsn;
        }
        if (needsRegionalSchoolSelection && !selectedBefore && state.regionalSelectedNpsn) {
          loadSheetView();
          return;
        }
        const sel = $('#regional-school-select');
        if (sel) {
          sel.innerHTML = '<option value="">Pilih sekolah yang sudah sinkron...</option>' + state.regionalSyncedSchools.map(s => '<option value="' + escAttr(s.npsn) + '">' + esc(s.nama) + ' (' + esc(s.npsn) + ')</option>').join('');
          sel.value = state.regionalSelectedNpsn || '';
           sel.classList.toggle('hidden', !needsRegionalSchoolSelection);
        }
      }
      state.viewCache = { sheet: mod.sheet, url, data };
      if (data.emptyState) {
        $('#view-wrap').innerHTML = '<div class="empty-note regional-empty-note">' + esc(data.emptyMessage || 'Belum ada data sinkronisasi.') + '</div>';
        const emptySearch = $('#view-search');
        if (emptySearch) {
          const keepSearch = Boolean(data.keepSearch && SEARCH_SHEETS.has(mod.sheet) && regionalViewer);
          emptySearch.classList.toggle('hidden', !keepSearch);
          if (keepSearch) {
            emptySearch.placeholder = state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN' ? 'Cari kecamatan / nama sekolah...' : 'Cari nama sekolah...';
          }
        }
        return;
      }

      const sw = $('#view-search');
      if (regionalViewer && sw) {
        const accidentalAccountValue = [state.currentUser && state.currentUser.username, state.currentUser && state.currentUser.email, state.currentUser && state.currentUser.googleEmail]
          .map(value => String(value || '').trim().toLowerCase())
          .filter(Boolean);
        const currentSearch = String(state.viewSearch || sw.value || '').trim().toLowerCase();
        if (!currentSearch || accidentalAccountValue.includes(currentSearch)) {
          state.viewSearch = null;
          sw.value = '';
        }
      }
      if (SEARCH_SHEETS.has(mod.sheet) && !schoolViewer) {
        sw.classList.remove('hidden');
        sw.placeholder = state.currentUser && state.currentUser.role === 'ADMIN_KABUPATEN'
          ? 'Cari kecamatan / nama sekolah...'
          : 'Cari nama sekolah...';
      } else {
        sw.classList.add('hidden');
        if (!SEARCH_SHEETS.has(mod.sheet)) {
          sw.value = '';
          state.viewSearch = null;
        }
      }

      renderSheetView(data, mod.sheet);
      renderSchoolRekapChart(data, mod.sheet);
      if (isRegionalSchoolNavigation()) renderRegionalSchoolPager();
      else hideSchoolPager();
    } catch (e) {
      if (requestSerial !== sheetRequestSerial || state.viewModule !== requestedModule) return;
      if (viewWrap && previousViewHTML) {
        viewWrap.innerHTML = previousViewHTML;
        viewWrap.className = previousViewClass;
      }
      toast('Gagal memuat ' + mod.title + ': ' + (e.name === 'AbortError' ? 'server terlalu lama merespons' : e.message), true);
    }
  }

  function detectKecamatanCol(rows) {
    for (const row of rows.slice(0, 6)) {
      const cell = (row.cells || []).find(c => /^(?:kecamatan|kec\.?|kec)$/i.test(String(c.v || '').trim()));
      if (cell) return cell.c;
    }
    return 'F';
  }

  function renderSheetView(data, sheetName) {
    const wrap = $('#view-wrap');
    const prevHTML = wrap.innerHTML;
    const prevClass = wrap.className;
    try {
      wrap.innerHTML = '';
      wrap.className = prevClass;
      wrap.classList.toggle('pajak-view', sheetName === 'PAJAK');
    // Rekap_Semester I: lebar kolom & gaya judul mengikuti template Excel (warna header tetap)
    wrap.classList.toggle('rekap-tpl', sheetName === 'Rekap_Semester I');
    // RO: header mengikuti gaya tabel BKU; lebar kolom agar tabel muat tanpa scroll
    wrap.classList.toggle('ro-tpl', sheetName === 'RO');
    // REKAP BELANJA: lebar mengikuti isi & tabel muat penuh (hanya tampilan)
    wrap.classList.toggle('belanja-tpl', sheetName === 'REKAP BELANJA');
    const schoolViewer = Boolean(state.currentUser && ['USER', 'SEKOLAH'].includes(state.currentUser.role));
    const regionalViewer = Boolean(state.currentUser && ['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(state.currentUser.role));
    wrap.classList.toggle('lam-compact-view', (schoolViewer || regionalViewer) && sheetName === 'LAM BA REKON');
    const schoolCompactRekap = schoolViewer && sheetName === 'Rekap_Semester I';
    /* Tombol "Tampilan Cetak" sudah dihapus 2026-09-18 (keputusan 65 + 66),
       jadi tidak ada lagi yang perlu ditampilkan atau disembunyikan di sini.
       DOC_SHEETS tetap dipakai untuk kebutuhan lain di berkas ini. */
    // Kolom tanpa nilai tampilan yang disembunyikan per sheet (hanya tampilan):
    // Rekap_Semester I: D (Status), E (Alamat), N (spasi sebelum grup Tunai)
    // REKAP BELANJA: K, L (spasi antar grup SALDO dan PENDAPATAN)
    const rekapSkipCols = new Set();
    if (sheetName === 'Rekap_Semester I') {
      rekapSkipCols.add(colNum('D'));
      rekapSkipCols.add(colNum('E'));
      rekapSkipCols.add(colNum('N'));
    } else if (sheetName === 'REKAP BELANJA') {
      rekapSkipCols.add(colNum('K'));
      rekapSkipCols.add(colNum('L'));
    }
    const editablePajak = sheetName === 'PAJAK';
    const pajakEdits = state.viewEdits.PAJAK || {};
    const rekapSchoolEdit = schoolViewer && sheetName === 'Rekap_Semester I';
    const rekapSchoolEdits = state.viewEdits['Rekap_Semester I'] || {};
    const rekapSelectedNpsn = regionalViewer && REKAP_SHEETS.has(sheetName) ? String(state.selectedHistoryNpsn || '').trim() : '';

    if (DOC_SHEETS.has(sheetName)) {
      renderDocView(wrap, sheetName, data);
      return;
    }

    // ---- pemisah zona header vs data ----
    let dataStart = Infinity;
    for (const row of (data.rows || [])) {
      const cs = (row.cells || []);
      const filled = cs.filter(c => String(c.v == null ? '' : c.v).trim() !== '').length;
      if (cs.some(c => /^-?\d+$/.test(String(c.v == null ? '' : c.v).trim())) && filled >= 3) { dataStart = row.r; break; }
    }
    // ---- filter pencarian (kecamatan / nama sekolah) di sisi klien ----
    let viewRows = data.rows || [];
    if (state.viewSearch) {
      const ql = state.viewSearch.toLowerCase();
      const kecCol = detectKecamatanCol(data.rows);
      // kolom teks yang bisa dicari: nama sekolah (NAMA SEKOLAH / NMSKL) & rincian objek (RO)
      const textCols = new Set([kecCol]);
      for (const row of (data.rows || [])) {
        if (row.r >= dataStart) break;
        for (const cell of (row.cells || [])) {
          if (/NAMA SEKOLAH|NMSKL|RINCIAN OBJEK/i.test(String(cell.v || ''))) textCols.add(cell.c);
        }
      }
      viewRows = viewRows.filter(row =>
        row.r < dataStart ||
        (row.cells || []).some(c =>
          textCols.has(c.c) && String(c.v || '').toLowerCase().includes(ql)));
    }

    // label header per kolom (semua nilai di zona header, baris nyasar dilewati) — untuk grafik
    const headerLabels = {};
    for (const row of viewRows) {
      if (row.r >= dataStart) break;
      const filledN = (row.cells || []).filter(c => String(c.v == null ? '' : c.v).trim() !== '').length;
      if (filledN < 2) continue;
      for (const cell of (row.cells || [])) {
        const t = String(cell.v == null ? '' : cell.v).trim();
        if (t) (headerLabels[cell.c] = headerLabels[cell.c] || []).push(t);
      }
    }

    const merges = [];
    for (const m of (data.merges || [])) {
      const mm = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(m);
      if (!mm) continue;
      merges.push({ c0: colNum(mm[1]), r0: +mm[2], c1: colNum(mm[3]), r1: +mm[4] });
    }
    const mergeAt = (r, c) => merges.find(m => m.r0 <= r && r <= m.r1 && m.c0 <= c && c <= m.c1);

    const grid = new Map();
    const formula = new Map();
    let maxCol = 1;
    for (const row of viewRows) {
      for (const cell of (row.cells || [])) {
        if (cell.v !== null && cell.v !== undefined && cell.v !== '') {
          grid.set(row.r + ':' + cell.c, String(cell.v));
        }
        if (cell.f) formula.set(row.r + ':' + cell.c, cell.f);
        // maxCol hanya dari sel BERISI — hindari kolom kosong (kotak tak terpakai) ikut dirender
        if (cell.v !== null && cell.v !== undefined && String(cell.v).trim() !== '') {
          maxCol = Math.max(maxCol, colNum(cell.c));
        }
      }
    }
    const rows = viewRows.map(r => r.r);
    const rowByR = new Map(viewRows.map(x => [x.r, x]));
    const rekapStatus = row => {
      if (!rekapSchoolEdit || row.r < dataStart) return null;
      const cell = col => (row.cells || []).find(x => x.c === col);
      const value = col => {
        const key = row.r + ':' + col;
        return Object.prototype.hasOwnProperty.call(rekapSchoolEdits, key) ? rekapSchoolEdits[key] : (cell(col)?.v || '0');
      };
      const shownSelisih = value('R');
      const diff = Object.prototype.hasOwnProperty.call(rekapSchoolEdits, row.r + ':O') || Object.prototype.hasOwnProperty.call(rekapSchoolEdits, row.r + ':P')
        ? parseMoney(value('M')) - parseMoney(value('O')) - parseMoney(value('P'))
        : parseMoney(shownSelisih);
      return { diff, valid: diff === 0 };
    };

    // Lebar kolom viewer mengikuti ukuran kolom template seperti baseline semula.
    const colWidths = {};
    for (const cw of (data.cols || [])) {
      for (let i = cw.min; i <= cw.max; i++) {
        // Rekap_Semester I, RO & REKAP BELANJA: tanpa batas minimum 60px agar
        // proporsinya persis template Excel
        const wpx = cw.width ? Math.round(cw.width * 7 + 8) : 100;
        colWidths[i] = (sheetName === 'Rekap_Semester I' || sheetName === 'RO' || sheetName === 'REKAP BELANJA') ? wpx : Math.max(60, wpx);
      }
    }
    // Penyesuaian lebar tampilan (hanya aplikasi, bukan download):
    // NOMOR dipadatkan (maks 3 digit), NPSN dilebarkan agar 8 digit penuh
    if (sheetName === 'Rekap_Semester I' || sheetName === 'REKAP BELANJA') {
      colWidths[1] = 42; // NOMOR
      colWidths[2] = 95; // NPSN
    }
    const belanjaNominalCols = new Set(['E', 'F', 'G', 'H', 'I', 'J', 'M', 'N', 'O', 'P', 'Q', 'R']);
    if (schoolViewer && sheetName === 'REKAP BELANJA') {
      const panjangTeks = col => Math.max(0, ...viewRows.filter(row => row.r >= dataStart).map(row => {
        const cell = (row.cells || []).find(c => c.c === col);
        const edited = cell && rekapSchoolEdits[row.r + ':' + col];
        return String(edited !== undefined ? edited : (cell && cell.v || '')).trim().length;
      }));
      for (const col of belanjaNominalCols) {
        colWidths[colNum(col)] = Math.max(colWidths[colNum(col)] || 100, Math.min(220, panjangTeks(col) * 8 + 26));
      }
      // Kolom SALDO yang berada di TENGAH tabel — kolom J, penutup blok E-J —
      // dipangkas supaya tabel REKAP BELANJA tidak meluber ke kanan. Kolom SALDO
      // yang satunya (R) dibiarkan, karena memangkas yang di tengah sudah cukup
      // dan kolom paling kanan lebih terasa bila berubah.
      // Cakupan role: HANYA akun sekolah sendiri (USER / SEKOLAH), mengikuti
      // schoolViewer di atas. Editor regional (SUPER_ADMIN, ADMIN_KABUPATEN,
      // ADMIN_KECAMATAN) tidak melewati cabang ini, jadi lebarnya tetap memakai
      // template apa adanya dan tidak terpengaruh.
      // Hanya lebar tampilan untuk akun sekolah: isi data, perhitungan, state, dan
      // hasil unduhan tidak berubah. Pangkasan berhenti di lebar minimum angka
      // terpanjang kolom itu, supaya nominal tidak terpotong elipsis.
      const kolomSaldoTengah = colNum('J');
      const lebarSaldoTengah = colWidths[kolomSaldoTengah] || 100;
      const lebarMinimumSaldo = panjangTeks('J') * 7 + 14;
      colWidths[kolomSaldoTengah] = Math.max(lebarMinimumSaldo, lebarSaldoTengah - 12);
    }
    /* REKAP SEMESTER (akun sekolah): kolom angka tidak boleh terpotong.
     * Lebar template kolom G (Saldo Awal) hanya 81px, sedangkan nominal
     * "6.903.636" butuh ±89px. Aturan #view-wrap.rekap-tpl td:nth-child(-n+6)
     * di public/style.css (berkas zona beku) memberi text-overflow:ellipsis pada
     * enam sel pertama; karena kolom D (Status) dan E (Alamat) disembunyikan untuk
     * akun sekolah, urutan itu jatuh tepat pada kolom Saldo Awal → nominalnya
     * tampil "6.903.6…" (keluhan pemilik 2026-12-05). Di sini lebar kolom angka
     * dinaikkan mengikuti isi terpanjang, sebatas kebutuhan angkanya saja. */
    if (schoolCompactRekap) {
      const kolomAngkaRekap = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'O', 'P', 'Q', 'R'];
      const panjangAngka = kol => Math.max(0, ...viewRows.filter(row => row.r >= dataStart).map(row => {
        const cell = (row.cells || []).find(c => c.c === kol);
        const edited = cell && rekapSchoolEdits[row.r + ':' + kol];
        return String(edited !== undefined ? edited : (cell && cell.v || '')).trim().length;
      }));
      for (const kol of kolomAngkaRekap) {
        const i = colNum(kol);
        colWidths[i] = Math.max(colWidths[i] || 100, Math.min(150, panjangAngka(kol) * 7 + 26));
      }
    }

    // PAJAK: kolom aktual Siplah adalah kolom Excel O (td ke-15).
    // Hanya O yang dipadatkan; kolom NTPN lain tetap otomatis/template.
    const pajakCompactCols = new Set();
    if (sheetName === 'PAJAK') {
      const actualSiplahCol = 'O';
      const values = viewRows
        .filter(row => row.r >= dataStart)
        .flatMap(row => (row.cells || []).filter(cell => cell.c === actualSiplahCol).map(cell => String(cell.v == null ? '' : cell.v).trim()))
        .filter(Boolean);
      if (values.length && values.every(value => /^siplah$/i.test(value))) {
        pajakCompactCols.add(actualSiplahCol);
      }
    }
    wrap.classList.toggle('pajak-compact-ntpn', sheetName === 'PAJAK' && pajakCompactCols.size > 0);

    const table = document.createElement('table');
    const tbody = document.createElement('tbody');
    const renderedCells = new Set();
    const lastHdrRow = Math.max(0, ...rows.filter(r => r < dataStart));
    // baris judul = baris header pertama dengan merge sangat lebar (>= 50% lebar tabel)
    let titleR = null;
    const titleTh = Math.max(4, Math.round(maxCol * 0.5));
    for (const r of rows) {
      if (r >= dataStart) break;
      const wide = merges.find(m => m.r0 === r && (m.c1 - m.c0 + 1) >= titleTh);
      if (wide) { titleR = r; break; }
    }
    for (const r of rows) {
      const rowObj = rowByR.get(r);
      const cellsArr = (rowObj.cells || []);
      const filledCount = cellsArr.filter(c => String(c.v == null ? '' : c.v).trim() !== '').length;
      const isHdrRow = r < dataStart;
      // lewati baris nyasar berisi < 2 sel (kecuali baris judul) agar tampilan bersih
      if (filledCount < 2 && !(isHdrRow && r === titleR)) continue;
      const isTitle = isHdrRow && r === titleR;
      const isFrzRow = isHdrRow && !isTitle; // header di bawah judul → dibekukan vertikal
       const rowStatus = rekapStatus(rowObj);
       const rowNpsn = String((cellsArr.find(cell => String(cell.c || '').toUpperCase() === 'B') || {}).v || '').trim();
       const isSelectedRekapRow = Boolean(rekapSelectedNpsn && !isHdrRow && rowNpsn === rekapSelectedNpsn);

       const tr = document.createElement('tr');
       tr.dataset.r = r;
       if (isTitle) tr.classList.add('hdr-title');
       if (isFrzRow) tr.classList.add('frz-row');
       if (isSelectedRekapRow) { tr.classList.add('rekap-selected-school'); tr.dataset.selectedNpsn = rowNpsn; }

      if (rekapSchoolEdit && !isHdrRow && rowStatus) tr.classList.add(rowStatus.valid ? 'rekap-row-valid' : 'rekap-row-invalid');
      for (let c = 1; c <= maxCol; c++) {
        if (rekapSkipCols.has(c)) continue;
        if (renderedCells.has(r + ':' + c)) {
          // sel yang dicakup colSpan/rowSpan: browser sudah otomatis mencadangkan kolomnya,
          // menambah sel kosong justru menggeser kolom berikutnya (penyebab tabel acak-acakan)
          continue;
        }
        const mg = mergeAt(r, c);
        const key = r + ':' + numCol(c);
        const v = grid.get(key);
        const f = formula.get(key);
        const td = document.createElement('td');
        const colKey = numCol(c);
        const status = rekapStatus(rowObj);
        td.style.minWidth = (pajakCompactCols.has(colKey) ? 64 : (colWidths[c] || 100)) + 'px';
        // Rekap_Semester I: lebar kolom eksplisit mengikuti template Excel;
        // maxWidth (non-merge) mencegah isi teks memaksa kolom melebar
        // Rekap_Semester I & REKAP BELANJA: lebar kolom eksplisit mengikuti template;
        // maxWidth (non-merge) mencegah isi teks memaksa kolom melebar
        if (sheetName === 'Rekap_Semester I' || sheetName === 'REKAP BELANJA') {
          td.style.width = (colWidths[c] || 100) + 'px';
          if (!mg && !(schoolViewer && sheetName === 'REKAP BELANJA' && belanjaNominalCols.has(colKey))) td.style.maxWidth = (colWidths[c] || 100) + 'px';
        }
        if (isHdrRow) td.className = 'vh'; // header seragam biru royal
        if (rekapSchoolEdit && !isHdrRow && status && (colKey === 'R' || colKey === 'S')) {
          td.classList.add(status.valid ? 'rekap-valid' : 'rekap-invalid');
        }
        if (rekapSchoolEdit && !isHdrRow && status) td.dataset.status = status.valid ? 'valid' : 'invalid';
        if (rekapSchoolEdit && !isHdrRow && (colKey === 'O' || colKey === 'P')) td.classList.add('rekap-editable');
        if (schoolCompactRekap && !isHdrRow && ['G','H','I','J','K','L','M','O','P','Q','R'].includes(colKey)) {
          td.classList.add('school-rekap-num');
          /* Nominal tidak boleh dipangkas elipsis. Aturan ellipsis ada di
           * public/style.css (zona beku) untuk enam sel pertama; inline ini
           * menimpanya hanya untuk kolom angka, dan kolomnya sudah dilebarkan
           * mengikuti isi di atas sehingga tidak menimpa sel sebelah. */
          td.style.overflow = 'visible';
          td.style.textOverflow = 'clip';
        }
        if (schoolCompactRekap && !isHdrRow && (colKey === 'O' || colKey === 'P')) td.classList.add('school-rekap-bank-safe');
        if (schoolCompactRekap && !isHdrRow && colKey === 'S') td.classList.add('school-rekap-keterangan');
        if (sheetName === 'PAJAK') {
          const labelsForCol = (headerLabels[colKey] || []).join(' ');
          const compactHeaderCell = isHdrRow && (c === 15 || (mg && mg.r0 === r && mg.c0 <= 15 && mg.c1 >= 15));
          // Kolom teks URAIAN rata kiri; "Jumlah Belanja" adalah kolom ANGKA
          // sehingga tidak ikut kena (tetap rata kanan via .num)
          if (/^URAIAN|URAIAN\/BELANJA/i.test(labelsForCol)) td.classList.add('pajak-text-left');
          if (pajakCompactCols.has(colKey)) td.classList.add('pajak-ntpn');
          if (compactHeaderCell && pajakCompactCols.has('O')) td.classList.add('pajak-compact-header');
          if (/NILAI\s*PPN|NILAI\s*PPH\s*21|NILAI\s*PPH\s*22|NILAI\s*PPH\s*23|PAJAK\s*DAERAH/i.test(labelsForCol)) td.classList.add('pajak-tax-equal');
        }
        if (mg && mg.r0 === r && mg.c0 === c) {
          // colSpan hanya menghitung kolom yang benar-benar dirender (kolom yang
          // disembunyikan seperti N di Rekap_Semester I tidak ikut dihitung)
          let visibleSpan = 0;
          for (let cc = mg.c0; cc <= mg.c1; cc++) if (!rekapSkipCols.has(cc)) visibleSpan++;
          td.colSpan = Math.max(1, visibleSpan);
          td.rowSpan = mg.r1 - mg.r0 + 1;
          for (let rr = mg.r0; rr <= mg.r1; rr++) {
            for (let cc = mg.c0; cc <= mg.c1; cc++) renderedCells.add(rr + ':' + cc);
          }
        } else if (mg) {
          renderedCells.add(r + ':' + c);
          continue;
        }
        // ---- teks sel: perbaikan header, penyaring angka nyasar, format ribuan ----
        let text = Object.prototype.hasOwnProperty.call(pajakEdits, key) ? pajakEdits[key] : (Object.prototype.hasOwnProperty.call(rekapSchoolEdits, key) ? rekapSchoolEdits[key] : (v || ''));
        text = fixVisibleLabel(text);
        if (rekapSchoolEdit && !isHdrRow && colKey === 'Q' && status) text = String(parseMoney(text));
        if (rekapSchoolEdit && !isHdrRow && colKey === 'R' && status) text = String(status.diff);
        if (rekapSchoolEdit && !isHdrRow && colKey === 'S' && status) text = status.valid ? 'VALID' : 'INVALID';
        if (isHdrRow) {
          text = fixHeaderText(String(text).trim());
          // Rekap_Semester I & REKAP BELANJA: header "NOMOR" disingkat menjadi "NO"
          if ((sheetName === 'Rekap_Semester I' || sheetName === 'REKAP BELANJA') && /^NOMOR$/i.test(text)) text = 'NO';
          // angka bulat nyasar di zona header (artefak template) tidak ditampilkan
          if (/^-?\d+$/.test(text)) text = '';
        } else if (text !== '') {
          const labels = headerLabels[numCol(c)] || [];
          const moneyCol = isMoneyColumn(labels);
          const fmt = moneyCol ? fmtCellNumber(text, true) : (isIdColumn(labels) ? null : fmtCellNumber(text));
          if (fmt !== null) {
            text = fmt;
            td.classList.add('num');
          }
          if (moneyCol) td.classList.add('num');
        }
        if (f) {
          if (!isHdrRow) td.className = (td.className ? td.className + ' ' : '') + 'f';
          td.title = '=' + f;
        }
        if (editablePajak && !isHdrRow && c >= 24 && c <= 28) {
          const sourceCol = c - 15;
          const disetorCol = c - 10;
          const sourceCell = grid.get(r + ':' + numCol(sourceCol));
          const inputCell = Object.prototype.hasOwnProperty.call(pajakEdits, r + ':' + numCol(disetorCol))
            ? pajakEdits[r + ':' + numCol(disetorCol)]
            : grid.get(r + ':' + numCol(disetorCol));
          if (sourceCell !== undefined && sourceCell !== null && sourceCell !== '') text = fmtNum(parseMoney(sourceCell) - parseMoney(inputCell));
        }
        td.textContent = text;
        if (!isHdrRow) td.dataset.cell = key;
        const rekapEditable = rekapSchoolEdit && !isHdrRow && (colKey === 'O' || colKey === 'P');
        if ((editablePajak && !isHdrRow && c >= 14 && c <= 23) || rekapEditable) {
          td.contentEditable = 'true';
          td.classList.add('sheet-editable');
          td.addEventListener('input', () => {
            const rowKey = key.split(':')[0];
            if (rekapEditable) {
              state.viewEdits['Rekap_Semester I'] = state.viewEdits['Rekap_Semester I'] || {};
              state.viewEdits['Rekap_Semester I'][key] = td.textContent;
              const getCell = col => document.querySelector('#view-wrap td[data-cell="' + rowKey + ':' + col + '"]');
              const num = col => parseMoney(getCell(col)?.textContent || '0');
              const tunai = num('O'), bank = num('P');
              const saldo = num('M');
              const jumlahSaldo = getCell('Q');
              const selisih = getCell('R');
              const keterangan = getCell('S');
              const total = tunai + bank;
              const diff = saldo - total;
              if (jumlahSaldo) jumlahSaldo.textContent = fmtNum(total);
              if (selisih) { selisih.textContent = fmtNum(diff); selisih.dataset.status = diff === 0 ? 'valid' : 'invalid'; }
              if (keterangan) { keterangan.textContent = diff === 0 ? 'VALID' : 'INVALID'; keterangan.dataset.status = diff === 0 ? 'valid' : 'invalid'; }
              const tr = td.closest('tr');
              if (tr) { tr.classList.toggle('rekap-row-valid', diff === 0); tr.classList.toggle('rekap-row-invalid', diff !== 0); }
              [selisih, keterangan].forEach(cell => { if (cell) { cell.classList.toggle('rekap-valid', diff === 0); cell.classList.toggle('rekap-invalid', diff !== 0); } });
              persistWorkbook();
              // Dokumen BA REKON/SPTJM membaca O/P dari REKAP SEMESTER
              // sebelum Sinkron; stage ulang setiap kali sekolah mengedit O/P.
              if (state.bku.length || state.bhp.length) {
                fetch('/api/stage-payload', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    npsn: state.meta.npsn, meta: state.meta, periode: computePeriode(state.bku),
                    bku: state.bku, bhp: state.bhp, derivedSnapshot: state.derivedSnapshot,
                    metadata: { rekap_edits: state.viewEdits['Rekap_Semester I'] || {}, document_edits: state.documentEdits }
                  })
                }).catch(() => {});
              }
              return;
            }
            state.viewEdits.PAJAK = state.viewEdits.PAJAK || {};
            state.viewEdits.PAJAK[key] = td.textContent;
            const colNum = c;
            const targetCol = colNum === 14 ? 24 : colNum === 16 ? 25 : colNum === 18 ? 26 : colNum === 20 ? 27 : colNum === 22 ? 28 : null;
            if (targetCol) {
              const input = parseMoney(td.textContent);
              const dipungutCol = targetCol - 15;
              const source = document.querySelector('#view-wrap td[data-cell="' + rowKey + ':' + numCol(dipungutCol) + '"]');
              const sourceVal = source ? parseMoney(source.textContent) : 0;
              const formulaCell = document.querySelector('#view-wrap td[data-cell="' + rowKey + ':' + numCol(targetCol) + '"]');
              if (formulaCell) formulaCell.textContent = fmtNum(sourceVal - input);
            }
            persistWorkbook();
          });
        }
        tr.appendChild(td);
      }
      if (isHdrRow && r === lastHdrRow) tr.classList.add('hdr-last');
      tbody.appendChild(tr);
    }
    if (tbody.rows.length === 0) {
      wrap.innerHTML = '<div class="empty-note">Tidak ada data untuk ditampilkan.</div>';
      return;
    }
    table.appendChild(tbody);
    wrap.appendChild(table);
    applyFreeze(table, titleR);
    if (rekapSelectedNpsn) {
      const selectedRow = tbody.querySelector('tr.rekap-selected-school');
      if (selectedRow) setTimeout(() => {
        const wrapRect = wrap.getBoundingClientRect();
        const rowRect = selectedRow.getBoundingClientRect();
        const targetTop = wrap.scrollTop + (rowRect.top - wrapRect.top) - Math.max(0, (wrap.clientHeight - selectedRow.offsetHeight) / 2);
        wrap.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      }, 0);
    }

    // RO: JML, NMSKL, KECAMATAN (dan KODE REKENING) menyesuaikan lebar dengan isi
    // terpanjangnya — mengikuti data sekolah aktif; RINCIAN OBJEK (kolom D)
    // menyerap sisa ruang kontainer agar seluruh tabel muat tanpa scroll.
    // Hanya tampilan aplikasi; download tidak terpengaruh.
    if (sheetName === 'RO' && wrap.clientWidth > 200) {
      const trs = Array.from(table.querySelectorAll('tr')).filter(tr => !tr.classList.contains('hdr-title'));
      const cellsOf = idx => trs.map(tr => tr.children[idx]).filter(td => td);
      const contentW = idx => cellsOf(idx).reduce((m, td) => Math.max(m, td.scrollWidth + 2), 0);
      const cap = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
      const widths = [
        82,                          // A NPSN
        69,                          // B KDJNS
        cap(contentW(2), 119, 240),  // C KODE REKENING — ikut isi agar kode tidak terpotong
        300,                         // D RINCIAN OBJEK — placeholder, dihitung ulang
        100,                         // E BLOK BELANJA
        cap(contentW(5), 70, 200),   // F JML — ikut nominal terpanjang
        cap(contentW(6), 110, 340),  // G NMSKL — ikut nama sekolah terpanjang
        cap(contentW(7), 100, 280)   // H KECAMATAN — ikut kecamatan terpanjang
      ];
      const othersW = widths.reduce((s, x) => s + x, 0) - widths[3];
      widths[3] = Math.max(180, wrap.clientWidth - othersW - 1); // D menyerap sisa
      for (let i = 0; i < widths.length; i++) {
        for (const td of cellsOf(i)) {
          td.style.width = widths[i] + 'px';
          td.style.minWidth = widths[i] + 'px';
          td.style.maxWidth = widths[i] + 'px';
        }
      }
      table.style.width = wrap.clientWidth + 'px';
    }

    return viewRows.filter(x => x.r >= dataStart).length;
    } catch (e) {
      console.error('renderSheetView:', sheetName, e);
      // Jangan biarkan area viewer blank: pulihkan tampilan sebelumnya, lalu beri tahu pemanggil.
      wrap.innerHTML = prevHTML;
      wrap.className = prevClass;
      throw e;
    }
  }

  function renderSchoolRekapChart(data, sheetName) {
    const container = $('#view-chart');
    const schoolViewer = Boolean(state.currentUser && ['USER', 'SEKOLAH'].includes(state.currentUser.role));
    const isTarget = sheetName === 'Rekap_Semester I' || sheetName === 'REKAP BELANJA';
    if (!container) return;
    container.innerHTML = '';
    container.classList.remove('school-dashboard-visible');
    document.body.classList.toggle('school-rekap-layout', schoolViewer && isTarget);
    if (!schoolViewer || !isTarget || !data || !Array.isArray(data.rows)) {
      container.classList.add('hidden');
      return;
    }
    const table = $('#view-wrap table');
    const dataRows = table ? Array.from(table.querySelectorAll('tbody tr')).filter(tr => !tr.classList.contains('hdr-title') && !tr.classList.contains('frz-row')) : [];
    const npsn = String(state.currentUser.npsn || state.meta.npsn || '').trim();
    const row = dataRows.find(tr => Array.from(tr.querySelectorAll('td[data-cell]')).some(td => String(td.dataset.cell || '').endsWith(':B') && String(td.textContent || '').trim() === npsn)) || dataRows[0];
    if (!row) {
      container.classList.add('hidden');
      return;
    }
    const cell = col => Array.from(row.querySelectorAll('td[data-cell]')).find(td => String(td.dataset.cell || '').endsWith(':' + col));
    const number = col => {
      const raw = String(cell(col)?.textContent || '').trim().replace(/[^\d-]/g, '');
      return raw ? parseInt(raw, 10) : 0;
    };
    const semester = sheetName === 'Rekap_Semester I';
    const salur = number(semester ? 'H' : 'E');
    const barjas = number(semester ? 'I' : 'G');
    const bmm = number(semester ? 'J' : 'H');
    const bma = number(semester ? 'K' : 'I');
    const totalBelanja = semester ? number('L') : number('G') + number('H') + number('I');
    const sisa = semester ? number('M') : number('J');
    const bank = Number(data.schoolBank ?? number('P'));
    const schoolName = String(cell(semester ? 'C' : 'D')?.textContent || state.meta.namaSekolah || 'Sekolah').trim();
    const fmt = value => value.toLocaleString('id-ID');
    const pct = salur > 0 ? ((totalBelanja / salur) * 100).toFixed(2).replace('.', ',') + '%' : '0,00%';
    const box = document.createElement('div');
    box.className = 'school-rekap-dashboard';
    const metrics = [
      { asset: 'ICON JUMLAH SALUR.png', label: 'JUMLAH SALUR', value: salur, note: 'Total dana yang telah disalurkan' },
      { asset: 'ICON TOTAL BELANJA.png', label: 'TOTAL BELANJA', value: totalBelanja, note: 'Total belanja terealisasi' },
      { asset: 'ICON SISA DANA.png', label: 'SISA DANA', value: sisa, note: 'Sisa dana tersedia' },
      { asset: 'ICON PERSENTASE SERAPAN.png', label: 'PERSENTASE SERAPAN', valueText: pct, note: 'Dari total dana salur' },
      { asset: 'ICON SISA BANK.png', label: 'SISA DI BANK', value: bank, note: 'Dana tersimpan di bank' }
    ];
    const metricGrid = document.createElement('div');
    metricGrid.className = 'school-metric-grid';
    metrics.forEach(item => {
      const card = document.createElement('div');
      card.className = 'school-metric-card';
      card.style.setProperty('--metric-color', item.color);
      const icon = document.createElement('img'); icon.className = 'school-metric-icon'; icon.src = '/ref-assets/rencana%20perubahan%20UI/Icon%20Card/' + encodeURIComponent(item.asset); icon.alt = item.label;
      const body = document.createElement('div'); body.className = 'school-metric-body';
      const label = document.createElement('span'); label.className = 'school-metric-label'; label.textContent = item.label;
      const value = document.createElement('strong'); value.className = 'school-metric-value'; value.textContent = item.valueText || fmt(item.value); value.title = value.textContent;
      const note = document.createElement('small'); note.textContent = item.note;
      if (item.asset === 'ICON SISA BANK.png') card.dataset.metric = 'bank';
      body.append(label, value, note); card.append(icon, body); metricGrid.appendChild(card);
    });
    box.appendChild(metricGrid);

    /* Card SISA DI BANK bisa dipakai mengunggah rekening koran bank. Nilai yang
     * diambil = saldo pada TRANSAKSI TERAKHIR di bulan penutup periode, lalu
     * diisikan ke kolom P REKAP SEMESTER. Baris ringkasan "Saldo Akhir" di dasar
     * berkas tidak dipakai, karena bank bisa mencetak sampai tanggal hari itu
     * padahal periode yang diminta lebih pendek.
     * Tampilan card sengaja tidak diubah: tidak ada tombol, ikon, atau teks baru.
     * Lingkup role: blok ini hanya berjalan untuk akun sekolah (USER/SEKOLAH),
     * sebab renderSchoolRekapChart hanya aktif saat schoolViewer. Role
     * SUPER_ADMIN, ADMIN_KABUPATEN, dan ADMIN_KECAMATAN tidak mendapat card ini,
     * jadi jalur unggah ini tidak terbuka bagi admin. */
    const bankCard = semester ? metricGrid.querySelector('[data-metric="bank"]') : null;
    if (bankCard) {
      const bankValue = bankCard.querySelector('.school-metric-value');
      const bankInput = document.createElement('input');
      bankInput.type = 'file';
      bankInput.accept = 'application/pdf,.pdf';
      bankInput.style.display = 'none';
      bankCard.appendChild(bankInput);
      bankCard.title = 'Klik atau tarik berkas rekening koran (PDF asli dari bank) ke sini untuk mengisi Sisa di Bank.';
      const kirimRekeningKoran = async file => {
        if (!file) return;
        const form = new FormData();
        form.append('pdf', file, file.name || 'rekening-koran.pdf');
        let res;
        try {
          res = await fetch('/api/bank-statement', { method: 'POST', body: form });
        } catch (e) {
          toast('Rekening koran gagal diunggah: ' + e.message, true);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          // Berkas scan atau tidak dikenali: tidak ada nilai yang diubah.
          toast(data.error || 'Rekening koran tidak dapat dibaca.', true);
          return;
        }
        const target = cell('P');
        if (!target) { toast('Kolom Sisa di Bank belum tampil di tabel.', true); return; }
        target.textContent = fmt(data.saldo);
        // Memakai jalur edit kolom O/P yang sudah ada supaya Q/R/S, persistWorkbook,
        // dan staging ke server (BA REKON & SPTJM) ikut berjalan seperti edit manual.
        target.dispatchEvent(new Event('input', { bubbles: true }));
        if (bankValue) { bankValue.textContent = fmt(data.saldo); bankValue.title = bankValue.textContent; }
        toast('Sisa di Bank ' + data.periode.namaBulan + ' ' + data.periode.tahun + ' (transaksi ' + data.tanggalTerakhir + ') terisi: ' + fmt(data.saldo));
      };
      bankCard.addEventListener('click', () => bankInput.click());
      bankInput.addEventListener('change', () => {
        const berkas = bankInput.files && bankInput.files[0];
        bankInput.value = '';
        kirimRekeningKoran(berkas);
      });
      bankCard.addEventListener('dragover', e => { e.preventDefault(); });
      bankCard.addEventListener('drop', e => {
        e.preventDefault();
        kirimRekeningKoran(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
      });
    }

    const parts = [
      { label: 'Bel. Barjas', value: barjas, color: '#2563eb' },
      { label: 'Belanja Modal Peralatan & Mesin', value: bmm, color: '#16a34a' },
      { label: 'Belanja Modal Aset Tetap Lainnya', value: bma, color: '#eab308' }
    ];
    const partTotal = Math.max(1, barjas + bmm + bma);
    const panels = document.createElement('div'); panels.className = 'school-chart-panel-grid';

    const donutPanel = document.createElement('section'); donutPanel.className = 'school-chart-panel';
    const donutTitle = document.createElement('h3'); donutTitle.textContent = 'RINCIAN BELANJA'; donutPanel.appendChild(donutTitle);
    const donutSub = document.createElement('p'); donutSub.textContent = 'Perbandingan jenis belanja'; donutPanel.appendChild(donutSub);
    const donutBody = document.createElement('div'); donutBody.className = 'school-donut-layout';
    const donut = document.createElement('div'); donut.className = 'school-donut';
    let angle = 0;
    donut.style.background = 'conic-gradient(' + parts.map(part => { const start = angle; angle += part.value / partTotal * 360; return part.color + ' ' + start + 'deg ' + angle + 'deg'; }).join(', ') + ')';
    const donutLabels = document.createElement('div'); donutLabels.className = 'school-donut-labels';
    angle = 0;
    parts.forEach(part => {
      const percent = part.value / partTotal * 100;
      const mid = angle + (percent / 100 * 180);
      const radius = 35;
      const radians = mid * Math.PI / 180;
      const x = 50 + radius * Math.sin(radians);
      const y = 50 - radius * Math.cos(radians);
      const label = document.createElement('span');
      label.textContent = percent.toFixed(1).replace('.', ',') + '%';
      label.style.left = x + '%';
      label.style.top = y + '%';
      if (percent < 7) label.classList.add('is-small');
      donutLabels.appendChild(label);
      angle += percent / 100 * 360;
    });
    donut.appendChild(donutLabels);
    donutBody.appendChild(donut);
    const legend = document.createElement('div'); legend.className = 'school-donut-legend';
    parts.forEach(part => {
      const line = document.createElement('div');
      line.innerHTML = '<i style="background:' + part.color + '"></i><span>' + part.label + '<b>Rp ' + fmt(part.value) + '</b><small>(' + (part.value / partTotal * 100).toFixed(1).replace('.', ',') + '%)</small></span>';
      legend.appendChild(line);
    });
    donutBody.appendChild(legend); donutPanel.appendChild(donutBody);
    const totalNote = document.createElement('div'); totalNote.className = 'school-chart-total'; totalNote.textContent = 'Total Belanja: Rp ' + fmt(totalBelanja); donutPanel.appendChild(totalNote);

    const makeAxis = (maxValue, steps) => {
      const axis = document.createElement('div'); axis.className = 'school-chart-axis';
      for (let i = steps; i >= 0; i--) { const label = document.createElement('span'); label.textContent = fmt(Math.round(maxValue * i / steps)); axis.appendChild(label); }
      return axis;
    };
    const makeGrid = (steps) => {
      const grid = document.createElement('div'); grid.className = 'school-chart-grid-lines';
      for (let i = 0; i <= steps; i++) grid.appendChild(document.createElement('i'));
      return grid;
    };
    const comparePanel = document.createElement('section'); comparePanel.className = 'school-chart-panel';
    const compareTitle = document.createElement('h3'); compareTitle.textContent = 'PERBANDINGAN DANA'; comparePanel.appendChild(compareTitle);
    const compareSub = document.createElement('p'); compareSub.textContent = 'Salur vs Belanja'; comparePanel.appendChild(compareSub);
    const compareMax = Math.max(1, salur, totalBelanja);
    const compareChart = document.createElement('div'); compareChart.className = 'school-compare-chart';
    compareChart.appendChild(makeAxis(compareMax, 4)); compareChart.appendChild(makeGrid(4));
    const compareBars = document.createElement('div'); compareBars.className = 'school-compare-bars';
    [{ label: 'Jumlah Salur', value: salur, color: '#2563eb' }, { label: 'Total Belanja', value: totalBelanja, color: '#16a34a' }].forEach(item => {
      const group = document.createElement('div'); group.className = 'school-compare-bar';
      const val = document.createElement('strong'); val.textContent = fmt(item.value);
      const bar = document.createElement('div'); bar.style.height = Math.max(8, item.value / compareMax * 180) + 'px'; bar.style.background = item.color;
      const label = document.createElement('span'); label.textContent = item.label;
      group.append(val, bar, label); compareBars.appendChild(group);
    });
    compareChart.appendChild(compareBars); comparePanel.appendChild(compareChart);
    const compareLegend = document.createElement('div'); compareLegend.className = 'school-chart-legend';
    compareLegend.innerHTML = '<span><i style="background:#2563eb"></i>Jumlah Salur</span><span><i style="background:#16a34a"></i>Total Belanja</span>';
    comparePanel.appendChild(compareLegend);

    const trendPanel = document.createElement('section'); trendPanel.className = 'school-chart-panel';
    const trendTitle = document.createElement('h3'); trendTitle.textContent = 'TREND PENYALURAN & BELANJA'; trendPanel.appendChild(trendTitle);
    const trendSub = document.createElement('p'); trendSub.textContent = 'Perkembangan dana di Semester I'; trendPanel.appendChild(trendSub);
    const trendMax = Math.max(1, salur, totalBelanja, sisa);
    const trend = document.createElement('div'); trend.className = 'school-trend-chart';
    trend.appendChild(makeAxis(trendMax, 4)); trend.appendChild(makeGrid(4));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 640 250'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const chartSeries = [{ label: 'Jumlah Salur', value: salur, color: '#2563eb' }, { label: 'Total Belanja', value: totalBelanja, color: '#16a34a' }, { label: 'Sisa Dana', value: sisa, color: '#db2777' }];
    const yFor = value => 220 - (value / trendMax * 180);
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); polyline.setAttribute('fill', 'none'); polyline.setAttribute('stroke', '#94a3b8'); polyline.setAttribute('stroke-width', '3'); polyline.setAttribute('stroke-linecap', 'round'); polyline.setAttribute('stroke-linejoin', 'round'); svg.appendChild(polyline);
    const pointNodes = []; const labelNodes = [];
    chartSeries.forEach((item) => {
      const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); point.setAttribute('r', '6'); point.setAttribute('fill', item.color); point.setAttribute('stroke', '#fff'); point.setAttribute('stroke-width', '3'); svg.appendChild(point); pointNodes.push(point);
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text'); text.setAttribute('text-anchor', 'middle'); text.textContent = fmt(item.value); svg.appendChild(text); labelNodes.push(text);
    });
    const resizeTrendSvg = () => {
      const renderedWidth = Math.round(svg.getBoundingClientRect().width || 0);
      const plotWidth = Math.max(180, renderedWidth || trend.clientWidth - 42);
      const xPoints = [plotWidth * 0.12, plotWidth * 0.5, plotWidth * 0.88];
      svg.setAttribute('viewBox', '0 0 ' + plotWidth + ' 250');
      const pointCoords = chartSeries.map((item, index) => [xPoints[index], yFor(item.value)]);
      polyline.setAttribute('points', pointCoords.map(point => point.join(',')).join(' '));
      pointNodes.forEach((point, index) => { point.setAttribute('cx', xPoints[index]); point.setAttribute('cy', pointCoords[index][1]); });
      labelNodes.forEach((text, index) => { text.setAttribute('x', xPoints[index]); text.setAttribute('y', Math.max(18, pointCoords[index][1] - 13)); });
    };
    trend.appendChild(svg); resizeTrendSvg();
    if (typeof ResizeObserver === 'function') new ResizeObserver(resizeTrendSvg).observe(trend);
    const trendLabels = document.createElement('div'); trendLabels.className = 'school-trend-labels'; trendLabels.innerHTML = '<span></span><span>Semester I</span><span></span>'; trend.appendChild(trendLabels);
    trendPanel.appendChild(trend);
    const trendLegend = document.createElement('div'); trendLegend.className = 'school-chart-legend';
    trendLegend.innerHTML = '<span><i style="background:#2563eb"></i>Jumlah Salur</span><span><i style="background:#16a34a"></i>Total Belanja</span><span><i style="background:#db2777"></i>Sisa Dana</span>';
    trendPanel.appendChild(trendLegend);

    panels.append(donutPanel, comparePanel, trendPanel); box.appendChild(panels); container.appendChild(box); container.classList.remove('hidden'); container.classList.add('school-dashboard-visible');
  }

  /* Grafik batang rekap per sekolah (legacy regional search chart) */
  function buildRekapChart(container, viewRows, headerLabels, dataStart) {
    container.innerHTML = '';
    const rows = viewRows.filter(x => x.r >= dataStart);
    if (!rows.length) { container.classList.add('hidden'); return; }
    const toNum = s => { const t = String(s == null ? '' : s).replace(/[^\d-]/g, ''); return t === '' ? 0 : parseInt(t, 10); };
    const valAt = (row, c) => { const cell = (row.cells || []).find(x => x.c === c); return cell ? toNum(cell.v) : 0; };
    // kandidat kolom dari semua label header; pilih kolom dengan total data terbesar (mengatasi
    // sheet dengan beberapa grup / tingkat header, mis. REKAP BELANJA yang datanya di grup kedua)
    const cands = re => Object.keys(headerLabels).filter(c => (headerLabels[c] || []).some(v => re.test(v)));
    const pickByData = re => {
      const list = cands(re);
      let best = null, bestSum = 0;
      for (const c of list) {
        const sum = rows.reduce((a, row) => a + valAt(row, c), 0);
        if (Math.abs(sum) > Math.abs(bestSum)) { best = c; bestSum = sum; }
      }
      return best;
    };
    const namaCol = cands(/NAMA SEKOLAH/i)[0] || null;
    const cols = [
      { key: 'SALUR', col: pickByData(/JUMLAH SALUR|^SALUR$/i) },
      { key: 'BELANJA', col: pickByData(/TOTAL BELANJA|^BELANJA$|BARJAS|BELANJA MODAL/i) },
      { key: 'SISA', col: pickByData(/^SISA$|SISA DANA|^SALDO$/i) },
      { key: 'SALDO AWAL', col: pickByData(/SALDO AWAL/i) }
    ].filter(x => x.col);
    if (!cols.length) { container.classList.add('hidden'); return; }
    const SVGNS = 'http://www.w3.org/2000/svg';
    const COLOR = { 'SALUR': '#3b82f6', 'BELANJA': '#ef4444', 'SISA': '#22c55e', 'SALDO AWAL': '#f59e0b' };
    const box = document.createElement('div');
    box.className = 'rekap-chart';
    for (const row of rows) {
      const nameCell = (row.cells || []).find(c => c.c === namaCol);
      const schoolName = (nameCell && nameCell.v) ? String(nameCell.v) : ('Sekolah r' + row.r);
      const data = cols.map(x => ({ label: x.key, value: valAt(row, x.col), color: COLOR[x.key] || '#3b82f6' }));
      const max = Math.max(1, ...data.map(d => d.value));

      const card = document.createElement('div');
      card.className = 'chart-card';
      const title = document.createElement('div');
      title.className = 'chart-title';
      title.textContent = 'REKAP ' + schoolName;
      card.appendChild(title);

      // 1) empat kotak statistik (seperti referensi)
      const stats = document.createElement('div');
      stats.className = 'chart-stats';
      data.forEach(d => {
        const st = document.createElement('div');
        st.className = 'stat-box';
        st.style.borderTopColor = d.color;
        const v = document.createElement('div');
        v.className = 'stat-value';
        v.style.color = d.color;
        v.textContent = d.value.toLocaleString('id-ID');
        const l = document.createElement('div');
        l.className = 'stat-label';
        l.textContent = d.label;
        st.appendChild(v);
        st.appendChild(l);
        stats.appendChild(st);
      });
      card.appendChild(stats);

      // 2) grafik batang (seperti referensi: batang putih berbingkai, nilai di atas, label di bawah)
      const W = 760, H = 340, padL = 20, padR = 20, padT = 52, padB = 48;
      const innerW = W - padL - padR, innerH = H - padT - padB;
      const n = data.length, slot = innerW / n;
      const barW = Math.min(96, slot * 0.58);
      const svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.setAttribute('style', 'width:100%;height:auto;display:block');

      // sumbu dasar
      const axis = document.createElementNS(SVGNS, 'line');
      axis.setAttribute('x1', padL); axis.setAttribute('x2', W - padR);
      axis.setAttribute('y1', H - padB); axis.setAttribute('y2', H - padB);
      axis.setAttribute('stroke', '#64748b'); axis.setAttribute('stroke-width', '2');
      svg.appendChild(axis);

      data.forEach((d, i) => {
        const cx = padL + slot * i + slot / 2;
        const h = Math.max(6, (d.value / max) * innerH);
        const y = H - padB - h;
        const x = cx - barW / 2;
        const depth = Math.min(8, barW * .1);
        // Batang 3D yang tetap berada di dalam batas kolom agar sudutnya bersih.
        const front = document.createElementNS(SVGNS, 'rect');
        front.setAttribute('x', x); front.setAttribute('y', y);
        front.setAttribute('width', barW); front.setAttribute('height', h);
        front.setAttribute('rx', '6');
        front.setAttribute('fill', d.color);
        front.setAttribute('stroke', d.color);
        front.setAttribute('stroke-width', '2');
        // Bevel saja; tanpa bayangan eksternal agar sudut grafik tetap bersih.
        front.removeAttribute('style');
        svg.appendChild(front);
        const top = document.createElementNS(SVGNS, 'polygon');
        top.setAttribute('points', `${x + depth},${y - depth} ${x + barW - depth},${y - depth} ${x + barW},${y} ${x},${y}`);
        // Highlight bevel tipis; jangan buat strip abu terpisah di bawah nominal.
        top.setAttribute('fill', 'rgba(255,255,255,.14)');
        top.setAttribute('stroke', 'none');
        svg.appendChild(top);
        const side = document.createElementNS(SVGNS, 'polygon');
        side.setAttribute('points', `${x + barW - depth},${y - depth} ${x + barW},${y} ${x + barW},${H - padB} ${x + barW - depth},${H - padB - depth}`);
        side.setAttribute('fill', 'rgba(0,0,0,.12)');
        side.setAttribute('stroke', 'none');
        svg.appendChild(side);
        // nilai di atas batang
        const val = document.createElementNS(SVGNS, 'text');
        val.setAttribute('x', cx + depth / 2); val.setAttribute('y', y - depth - 12);
        val.setAttribute('text-anchor', 'middle');
        val.setAttribute('font-size', '15'); val.setAttribute('font-weight', '700');
        val.setAttribute('fill', '#0f172a');
        val.textContent = d.value.toLocaleString('id-ID');
        svg.appendChild(val);
        // label kategori di bawah
        const lbl = document.createElementNS(SVGNS, 'text');
        lbl.setAttribute('x', cx); lbl.setAttribute('y', H - padB + 22);
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('font-size', '14'); lbl.setAttribute('font-weight', '700');
        lbl.setAttribute('fill', '#334155');
        lbl.textContent = d.label;
        svg.appendChild(lbl);
      });

      card.appendChild(svg);
      box.appendChild(card);
    }
    container.appendChild(box);
    container.classList.remove('hidden');
  }

  /* Freeze vertikal (sesuai permintaan): baris header di bawah judul menempel saat scroll */
  function applyFreeze(table, titleR) {
    try {
      const trs = Array.from(table.rows);
      if (!trs.length) return;
      let top = 0;
      for (const tr of trs) {
        if (tr.classList.contains('hdr-title')) continue;
        if (!tr.classList.contains('frz-row')) break;
        for (const td of Array.from(tr.cells)) {
          td.style.position = 'sticky';
          td.style.top = top + 'px';
          td.classList.add('frz-top');
        }
        top += tr.offsetHeight; // hanya 1-3 baris header — murah, tidak hang
      }
    } catch (e) {
      // freeze hanyalah pelengkap tampilan — jangan pernah merusak/hang aplikasi
      console.error('applyFreeze:', e);
    }
  }

  function colNum(col) {
    let n = 0;
    for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n;
  }
  function numCol(n) {
    let s = '';
    while (n) { n -= 1; s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26); }
    return s;
  }

  /* ========== RENDER DOKUMEN (BA REKON / LAM BA REKON / SPTJM) ========== */

  function docVal(data, r, c) {
    const row = (data.rows || []).find(x => x.r === r);
    if (!row) return '';
    const cell = (row.cells || []).find(x => x.c === c);
    return cell && cell.v !== null && cell.v !== undefined ? String(cell.v) : '';
  }
  function documentEditorEnabled() {
    return Boolean(state.currentUser && ['USER', 'SEKOLAH'].includes(state.currentUser.role));
  }
  function documentEditValue(key, fallback) {
    return Object.prototype.hasOwnProperty.call(state.documentEdits || {}, key)
      ? String(state.documentEdits[key] || '')
      : String(fallback || '');
  }
  function documentEditAttr(key) {
    return documentEditorEnabled()
      ? ' data-document-edit="' + escAttr(key) + '" contenteditable="true" spellcheck="false"'
      : '';
  }
  function bindDocumentEdits(root) {
    if (!documentEditorEnabled()) return;
    root.querySelectorAll('[data-document-edit]').forEach(el => {
      const key = el.dataset.documentEdit;
      el.addEventListener('input', () => {
        state.documentEdits[key] = el.textContent;
        persistWorkbook();
      });
      el.addEventListener('blur', () => {
        if (!state.bku.length && !state.bhp.length) return;
        fetch('/api/stage-payload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            npsn: state.meta.npsn, meta: state.meta, periode: computePeriode(state.bku),
            bku: state.bku, bhp: state.bhp, derivedSnapshot: state.derivedSnapshot,
            metadata: { rekap_edits: state.viewEdits['Rekap_Semester I'] || {}, document_edits: state.documentEdits }
          })
        }).catch(() => {});
      });
    });
  }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function fmtRupiah(v) {
    const s = String(v == null ? '' : v).trim();
    if (!/^-?\d+$/.test(s)) return s;
    return 'Rp. ' + parseInt(s, 10).toLocaleString('id-ID');
  }
  function fmtLam(v) {
    const s = String(v == null ? '' : v).trim();
    if (!/^-?\d+$/.test(s)) return s;
    const n = parseInt(s, 10);
    return n === 0 ? '-' : n.toLocaleString('id-ID');
  }

  function renderDocView(wrap, sheetName, data) {
    if (sheetName === 'BA REKON') renderBarekon(wrap, data);
    else if (sheetName === 'SPTJM') renderSptjm(wrap, data);
    else if (sheetName === 'LAM BA REKON') renderLam(wrap, data);
  }

  function docInfoHtml(data, r) {
    const label = norm(docVal(data, r, 'A'));
    let val = docVal(data, r, 'E');
    if (!val) val = docVal(data, r, 'F');
    return '<div class="doc-info"><span class="di-label">' + esc(label) + '</span><span class="di-colon">:</span><span class="di-val">' + esc(norm(val)) + '</span></div>';
  }

  // Baris rincian A/B/C/D: label = gabungan A+B+C (tanpa token "Rp."/":"), jumlah = sel numerik pertama di E..J
  function docAmountRowsHtml(data, rows) {
    let out = '';
    for (const r of rows) {
      const cells = {};
      for (const c of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']) cells[c] = docVal(data, r, c);
      const labelParts = ['A', 'B', 'C'].map(c => cells[c]).filter(v => v && norm(v) !== ':' && !/^Rp\.?$/i.test(norm(v)));
      const label = norm(labelParts.join(' '));
      if (!label) continue;
      let amt = '';
      for (const c of ['E', 'F', 'G', 'H', 'I', 'J']) {
        const v = cells[c];
        if (v !== null && v !== undefined && /^-?\d+$/.test(String(v).trim())) { amt = String(v).trim(); break; }
      }
      const cls = ['doc-line'];
      if (!/^[A-D]\./.test(label) && !/^Terdiri/.test(label)) cls.push('doc-line-sub');
      if (/^(Jumlah|Sisa|Terdiri|[A-D]\.)/.test(label)) cls.push('doc-line-bold');
      if (/^Jumlah|^[A-D]\.\s*Sisa/.test(label)) cls.push('doc-hl');
      const amtHtml = amt ? '<span class="doc-line-amt">' + esc(fmtRupiah(amt)) + '</span>' : '';
      out += '<div class="' + cls.join(' ') + '"><span class="doc-line-label">' + esc(label) + '</span>' + amtHtml + '</div>';
    }
    return out;
  }

  function docSign2Html(data, labelRow, nameRow, nipRow) {
    const col = (c, nipPad) => {
      const label = norm(docVal(data, labelRow, c));
      const name = norm(docVal(data, nameRow, c));
      const nip = norm(docVal(data, nipRow, c) + (nipPad ? ' ' + docVal(data, nipRow, nipPad) : ''));
      // BA REKON: kolom tanpa nama (Tim BOS Kecamatan) memakai garis tanda tangan;
      // kolom Bendahara menampilkan nama langsung di bawah ruang tanda tangan.
      const sign = name
        ? '<div class="doc-sign-name doc-sign-underlined">' + esc(name) + '</div>'
        : '<div class="doc-sign-line"></div>';
      return '<div class="doc-sign-col"><div class="doc-sign-label">' + esc(label) + '</div><div class="doc-sign-space"></div>' + sign + '<div class="doc-sign-nip">' + esc(nip) + '</div></div>';
    };
    return '<div class="doc-sign">' + col('B') + col('G', 'H') + '</div>';
  }

  function renderBarekon(wrap, data) {
    const el = document.createElement('div');
    el.className = 'doc-sheet';
    const h = [];
    h.push('<div class="doc-title">' + esc(docVal(data, 1, 'A')) + '</div>');
    h.push('<div class="doc-subtitle">' + esc(docVal(data, 2, 'A')) + '</div>');
    const baText = documentEditValue('BA REKON!A5', norm(docVal(data, 5, 'A')));
    const baSplit = baText.split(/Kabupaten\s+Subang\s+telah\s+melakukan\s+Rekonsiliasi/i);
    const baPrefix = (baSplit[0] || '').trim() || 'Pada hari ini, Kamis tanggal Sepuluh Bulan April Tahun Dua Ribu Dua Puluh Lima, Kami Pengelola BOS';
    const baAutoSuffix = baSplit.length > 1
      ? 'Kabupaten Subang telah melakukan Rekonsiliasi Realisasi BOS Reguler ' + (baText.match(/Realisasi BOS Reguler\s+(.+?)(?:,\s*kepada:)?$/i)?.[1] || '').replace(/,\s*kepada:$/i, '') + ', kepada:'
      : '';
    h.push('<p class="doc-para"><span class="doc-editable-para"' + documentEditAttr('BA REKON!A5') + '>' + esc(baPrefix) + '</span> ' + (baAutoSuffix ? '<span class="doc-auto-text">' + esc(baAutoSuffix) + '</span>' : '') + '</p>');
    h.push(docInfoHtml(data, 7));
    h.push(docInfoHtml(data, 8));
    h.push(docInfoHtml(data, 9));
    h.push('<p class="doc-para">' + esc(norm(docVal(data, 11, 'A'))) + '</p>');
    h.push(docAmountRowsHtml(data, [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]));
    h.push('<p class="doc-para">' + esc(norm(docVal(data, 27, 'A'))) + '</p>');
    h.push(docSign2Html(data, 30, 36, 37));
    el.innerHTML = h.join('');
    wrap.appendChild(el);
    bindDocumentEdits(el);
  }

  function renderSptjm(wrap, data) {
    const el = document.createElement('div');
    el.className = 'doc-sheet';
    const h = [];
    h.push('<div class="doc-title">' + esc(docVal(data, 1, 'A')) + '</div>');
    h.push('<div class="doc-nomor doc-editable-number"' + documentEditAttr('SPTJM!A2') + '>' + esc(documentEditValue('SPTJM!A2', norm(docVal(data, 2, 'A')))) + '</div>');
    h.push(docInfoHtml(data, 4));
    h.push(docInfoHtml(data, 5));
    h.push(docInfoHtml(data, 6));
    h.push(docInfoHtml(data, 7));
    h.push('<p class="doc-para">' + esc(norm(docVal(data, 9, 'A'))) + '</p>');
    h.push(docAmountRowsHtml(data, [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]));
    h.push('<p class="doc-para">' + esc(norm(docVal(data, 25, 'A'))) + '</p>');
    h.push('<p class="doc-para">' + esc(norm(docVal(data, 26, 'A'))) + '</p>');
    const place = norm(docVal(data, 29, 'G'));
    const role = norm(docVal(data, 30, 'G'));
    const name = norm(docVal(data, 35, 'G'));
    const nip = norm(docVal(data, 36, 'G') + ' ' + docVal(data, 36, 'H'));
    h.push('<div class="doc-sign-right"><div class="doc-sign-place">' + esc(place) + '</div>' +
      '<div class="doc-sign-role">' + esc(role) + '</div><div class="doc-sign-space"></div>' +
      '<div class="doc-sign-name doc-sign-underlined">' + esc(name) + '</div><div class="doc-sign-nip">' + esc(nip) + '</div></div>');
    el.innerHTML = h.join('');
    wrap.appendChild(el);
    bindDocumentEdits(el);
  }

  function renderLam(wrap, data) {
    const el = document.createElement('div');
    el.className = 'doc-sheet doc-lam';
    const h = [];
    h.push('<div class="doc-title">' + esc(docVal(data, 2, 'A')) + '</div>');
    h.push('<div class="doc-subtitle">' + esc(docVal(data, 3, 'A')) + '</div>');
    for (const r of [5, 6, 7]) {
      h.push('<div class="doc-info"><span class="di-label">' + esc(norm(docVal(data, r, 'B'))) + '</span><span class="di-val">' + esc(norm(docVal(data, r, 'C'))) + '</span></div>');
    }
    h.push('<table class="doc-table"><thead><tr>' +
      '<th>' + esc(norm(docVal(data, 9, 'B'))) + '</th>' +
      '<th>' + esc(norm(docVal(data, 9, 'C'))) + '</th>' +
      '<th class="ta-r">' + esc(norm(docVal(data, 9, 'D'))) + '</th></tr></thead><tbody>');
    for (const row of (data.rows || [])) {
      const r = row.r;
      if (r < 10) continue;
      const kd = norm(docVal(data, r, 'B')).replace(/\s+/g, '');
      const nm = norm(docVal(data, r, 'C'));
      const jml = docVal(data, r, 'D');
      if (!kd && !nm) continue;
      h.push('<tr><td class="ta-kd">' + esc(kd) + '</td><td>' + esc(nm) + '</td><td class="ta-r">' + esc(fmtLam(jml)) + '</td></tr>');
    }
    h.push('</tbody></table>');
    el.innerHTML = h.join('');
    wrap.appendChild(el);
  }

  /* ========== PENGATURAN ========== */
  $$('.tab[data-stab]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.tab[data-stab]').forEach(b => b.classList.remove('active'));
      $$('.spanel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      $('#stab-' + btn.dataset.stab)?.classList.add('active');
      if (btn.dataset.stab === 'template') loadTemplates();
      if (btn.dataset.stab === 'reset-email') loadEmailResetRequests();
      if (btn.dataset.stab === 'backup') loadBackupList();
      if (btn.dataset.stab === 'account' && isAdminUser(state.currentUser)) kontrolSesiBuka();
      else kontrolSesiTutup();
      if (btn.dataset.stab === 'pro' && isSchoolRole(state.currentUser)) proSegarkanLencana();
    });
  });

  /* ---------- Cadangan & pemulihan basis data (PENGATURAN → BACKUP) ----------
   * Semua operasi lokal. Pemulihan hanya menyiapkan penanda; penukaran berkas
   * dilakukan lib/db-local.js saat aplikasi dibuka ulang. */
  let backupSibuk = false;
  function ukuranTeks(bytes) {
    const n = Number(bytes || 0);
    if (!n) return '-';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
    return (n / 1024 / 1024).toFixed(1) + ' MB';
  }
  function setBackupStatus(pesan, jenis) {
    const el = $('#backup-status');
    if (!el) return;
    el.textContent = pesan || '';
    el.classList.remove('galat', 'ok');
    if (jenis) el.classList.add(jenis);
  }
  function renderBackupList(backups) {
    const tbody = $('#backup-table tbody');
    if (!tbody) return;
    if (!Array.isArray(backups) || !backups.length) {
      tbody.innerHTML = '<tr><td colspan="4">Belum ada cadangan. Klik "Cadangkan Sekarang".</td></tr>';
      return;
    }
    tbody.innerHTML = backups.map(b => '<tr>'
      + '<td>' + esc(b.name) + '</td>'
      + '<td class="num">' + esc(ukuranTeks(b.dbBytes)) + '</td>'
      + '<td class="num">' + esc(b.totalRows == null ? '-' : b.totalRows) + '</td>'
      + '<td><button class="link-add" type="button" data-backup-restore="' + escAttr(b.name) + '">Pulihkan</button>'
      + ' <button class="link-add" type="button" data-backup-download="' + escAttr(b.name) + '">Unduh</button></td>'
      + '</tr>').join('');
  }
  async function loadBackupList() {
    try {
      const res = await fetch('/api/settings/backup/list');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar cadangan gagal dibaca.');
      renderBackupList(data.backups);
      const info = $('#backup-dir-info');
      if (info) info.textContent = 'Folder cadangan: ' + (data.backupDir || '-') + ' • disimpan maksimal ' + (data.keep || 7) + ' cadangan terbaru.';
      setBackupStatus('');
    } catch (e) {
      setBackupStatus(e.message, 'galat');
    }
  }
  async function jalankanCadangan() {
    if (backupSibuk) return;
    backupSibuk = true;
    const tombol = $('#backup-run');
    if (tombol) tombol.disabled = true;
    setBackupStatus('Membuat cadangan…');
    try {
      const res = await fetch('/api/settings/backup/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cadangan gagal dibuat.');
      renderBackupList(data.backups);
      setBackupStatus('Cadangan dibuat: ' + ukuranTeks(data.dbBytes) + ' • ' + (data.totalRows || 0) + ' baris data.', 'ok');
      toast('Cadangan basis data dibuat.');
    } catch (e) {
      setBackupStatus(e.message, 'galat');
      toast(e.message, true);
    } finally {
      backupSibuk = false;
      if (tombol) tombol.disabled = false;
    }
  }
  async function pulihkanCadangan(nama, label) {
    const yakin = window.confirm('Pulihkan cadangan "' + label + '"?\n\nData yang sekarang dipakai akan dicadangkan dulu, lalu diganti saat aplikasi dibuka ulang.');
    if (!yakin) return;
    setBackupStatus('Menyiapkan pemulihan…');
    try {
      const res = await fetch('/api/settings/backup/restore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: nama }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pemulihan gagal disiapkan.');
      setBackupStatus('Cadangan "' + data.name + '" siap dipulihkan. Tutup aplikasi lalu buka kembali.', 'ok');
      toast('Tutup dan buka ulang aplikasi untuk menyelesaikan pemulihan.');
    } catch (e) {
      setBackupStatus(e.message, 'galat');
      toast(e.message, true);
    }
  }
  async function unggahCadangan(berkas) {
    if (!berkas) return;
    const yakin = window.confirm('Pulihkan basis data dari berkas "' + berkas.name + '"?\n\nBerlaku saat aplikasi dibuka ulang.');
    if (!yakin) { const el = $('#backup-upload'); if (el) el.value = ''; return; }
    setBackupStatus('Mengunggah berkas cadangan…');
    try {
      const isi = new FormData();
      isi.append('file', berkas);
      const res = await fetch('/api/settings/backup/upload', { method: 'POST', body: isi });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Berkas cadangan ditolak.');
      setBackupStatus('Berkas diterima (' + ukuranTeks(data.bytes) + '). Tutup aplikasi lalu buka kembali untuk memulihkan.', 'ok');
      toast('Tutup dan buka ulang aplikasi untuk menyelesaikan pemulihan.');
    } catch (e) {
      setBackupStatus(e.message, 'galat');
      toast(e.message, true);
    } finally {
      const el = $('#backup-upload');
      if (el) el.value = '';
    }
  }
  $('#backup-run')?.addEventListener('click', jalankanCadangan);
  $('#backup-upload')?.addEventListener('change', event => unggahCadangan(event.target.files && event.target.files[0]));
  $('#backup-table')?.addEventListener('click', event => {
    const pulih = event.target.closest('[data-backup-restore]');
    if (pulih) { pulihkanCadangan(pulih.dataset.backupRestore, pulih.dataset.backupRestore); return; }
    const unduh = event.target.closest('[data-backup-download]');
    if (unduh) download('/api/settings/backup/download?name=' + encodeURIComponent(unduh.dataset.backupDownload), 'bosp-' + unduh.dataset.backupDownload + '.db');
  });

  /* ---------- Template Kertas Kerja ----------
   * Unggahan disimpan server sebagai versi baru (tidak menimpa versi lama),
   * divalidasi minimal 11 sheet + sheet inti, lalu diikat ke periode.
   * Sumber aturan: lib/template-registry.js + docs/SCOPE-GABUNGAN-BOSP.md §5. */
  const TEMPLATE_JENIS_LABEL = {
    SEKOLAH: 'Sekolah',
    ADMIN_PERSEKOLAH: 'Admin persekolahan',
    ADMIN_LENGKAP: 'Admin lengkap'
  };
  function templatePeriodeLabel(item) {
    const tahun = item && item.tahunAnggaran ? item.tahunAnggaran : '-';
    if (item && Number(item.semester) === 1) return tahun + ' / Smt I';
    if (item && Number(item.semester) === 2) return tahun + ' / Smt II';
    return tahun + ' / setahun';
  }
  function setTemplateMessage(message, isError) {
    const el = $('#tpl-status');
    if (!el) return;
    el.textContent = message || '';
    el.classList.toggle('hidden', !message);
    el.classList.toggle('error', Boolean(isError));
  }
  function templateBoundKey(item) {
    const semester = item.semester === null || item.semester === undefined ? '-' : item.semester;
    return item.jenis + '|' + item.tahunAnggaran + '|' + semester;
  }
  function renderTemplateTable(data) {
    const body = $('#tpl-table tbody');
    if (!body) return;
    body.innerHTML = '';
    const items = (data && data.templates) || [];
    if (!items.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 7;
      td.textContent = 'Belum ada template yang diunggah. Unduhan masih memakai template bawaan.';
      tr.appendChild(td);
      body.appendChild(tr);
      return;
    }
    const boundIndex = (data && data.boundIndex) || {};
    items.forEach(item => {
      const tr = document.createElement('tr');
      const addCell = (text, className) => {
        const td = document.createElement('td');
        td.textContent = text;
        if (className) td.className = className;
        tr.appendChild(td);
        return td;
      };
      const isBound = boundIndex[templateBoundKey(item)] === item.templateId;
      addCell(item.originalFilename || item.templateId);
      addCell(TEMPLATE_JENIS_LABEL[item.jenis] || item.jenis || '-');
      addCell(templatePeriodeLabel(item));
      addCell(isBound ? item.status + ' (terikat)' : item.status);
      addCell(String((item.validation && item.validation.sheetCount) || 0) + ' sheet');
      addCell(item.uploadedAt ? String(item.uploadedAt).replace('T', ' ').slice(0, 16) : '-');
      const actions = document.createElement('td');
      const bindButton = document.createElement('button');
      bindButton.type = 'button';
      bindButton.className = 'link-add';
      bindButton.textContent = isBound ? 'Terikat' : 'Ikat ke periode';
      bindButton.disabled = isBound || item.status === 'RETIRED' || item.status === 'ARCHIVED';
      bindButton.addEventListener('click', () => bindTemplate(item));
      actions.appendChild(bindButton);
      if (item.status === 'AKTIF') {
        const retireButton = document.createElement('button');
        retireButton.type = 'button';
        retireButton.className = 'link-add';
        retireButton.textContent = 'Pensiunkan';
        retireButton.addEventListener('click', () => changeTemplateStatus(item, 'RETIRED'));
        actions.appendChild(retireButton);
      }
      tr.appendChild(actions);
      body.appendChild(tr);
    });
  }
  async function loadTemplates() {
    const body = $('#tpl-table tbody');
    if (body) body.innerHTML = '<tr><td colspan="7">Memuat template...</td></tr>';
    try {
      const res = await fetch('/api/admin/templates');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar template gagal dimuat');
      renderTemplateTable(data);
      setTemplateMessage('');
    } catch (e) {
      if (body) body.innerHTML = '<tr><td colspan="7">Gagal memuat template.</td></tr>';
      setTemplateMessage(e.message, true);
    }
  }
  async function bindTemplate(item) {
    setTemplateMessage('Mengikat ' + (item.originalFilename || item.templateId) + ' ke periode...');
    try {
      const res = await fetch('/api/admin/templates/' + encodeURIComponent(item.templateId) + '/bind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jenis: item.jenis, tahunAnggaran: item.tahunAnggaran, semester: item.semester })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Template gagal diikat ke periode');
      setTemplateMessage('Template diikat ke periode ' + templatePeriodeLabel(item) + '.');
      await loadTemplates();
    } catch (e) { setTemplateMessage(e.message, true); }
  }
  async function changeTemplateStatus(item, status) {
    try {
      const res = await fetch('/api/admin/templates/' + encodeURIComponent(item.templateId) + '/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status template gagal diubah');
      setTemplateMessage('Status template diubah menjadi ' + status + '.');
      await loadTemplates();
    } catch (e) { setTemplateMessage(e.message, true); }
  }
  /* Nama berkas pada baris "Berkas template" di modal unggah template.
   * Input file-nya sendiri tetap asli (dipakai FormData), hanya tampilannya
   * diganti tombol "Pilih File" bergaya 3D. */
  function perbaruiNamaBerkasTemplate() {
    const label = $('#template-file-name');
    if (!label) return;
    const input = $('#template-file');
    const berkas = input && input.files && input.files[0] ? input.files[0] : null;
    if (!berkas) {
      label.textContent = 'Tidak ada file yang dipilih';
      label.classList.remove('ada');
      label.removeAttribute('title');
      return;
    }
    const mb = berkas.size ? (berkas.size / 1048576).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' MB' : '';
    label.textContent = mb ? berkas.name + ' • ' + mb : berkas.name;
    label.title = berkas.name;
    label.classList.add('ada');
  }

  function openTemplateUploadModal() {
    const modal = $('#template-upload-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    const tahun = $('#template-tahun');
    if (tahun && !tahun.value) tahun.value = String(new Date().getFullYear());
    const status = $('#template-upload-status');
    if (status) { status.textContent = ''; status.classList.remove('error'); }
    const file = $('#template-file');
    if (file) file.value = '';
    perbaruiNamaBerkasTemplate();
  }
  function closeTemplateUploadModal() {
    $('#template-upload-modal')?.classList.add('hidden');
  }
  $('#tpl-upload-open')?.addEventListener('click', openTemplateUploadModal);
  $('#tpl-refresh')?.addEventListener('click', loadTemplates);
  $('#template-upload-close')?.addEventListener('click', closeTemplateUploadModal);
  $('#template-file')?.addEventListener('change', perbaruiNamaBerkasTemplate);
  $('#template-upload-reset')?.addEventListener('click', () => {
    const file = $('#template-file');
    if (file) file.value = '';
    const jenis = $('#template-jenis');
    if (jenis) jenis.value = 'SEKOLAH';
    const tahun = $('#template-tahun');
    if (tahun) tahun.value = String(new Date().getFullYear());
    const semester = $('#template-semester');
    if (semester) semester.value = '1';
    const catatan = $('#template-catatan');
    if (catatan) catatan.value = '';
    const status = $('#template-upload-status');
    if (status) { status.textContent = ''; status.classList.remove('error'); }
    perbaruiNamaBerkasTemplate();
  });
  $('#template-upload-modal')?.addEventListener('click', event => {
    if (event.target && event.target.id === 'template-upload-modal') closeTemplateUploadModal();
  });
  $('#template-upload-submit')?.addEventListener('click', async () => {
    const status = $('#template-upload-status');
    const button = $('#template-upload-submit');
    const failUpload = message => {
      if (status) { status.textContent = message; status.classList.add('error'); }
      toast(message, true);
    };
    const fileField = $('#template-file');
    const file = fileField && fileField.files ? fileField.files[0] : null;
    if (!file) return failUpload('Pilih berkas template .xlsx terlebih dahulu.');
    if (!/\.xlsx$/i.test(file.name)) return failUpload('Template harus berformat .xlsx.');
    const fd = new FormData();
    fd.append('template', file);
    fd.append('jenis', $('#template-jenis') ? $('#template-jenis').value : 'SEKOLAH');
    fd.append('tahunAnggaran', $('#template-tahun') ? $('#template-tahun').value : '');
    fd.append('semester', $('#template-semester') ? $('#template-semester').value : '');
    fd.append('catatan', $('#template-catatan') ? $('#template-catatan').value : '');
    if (button) button.disabled = true;
    if (status) { status.textContent = 'Mengunggah dan memvalidasi template...'; status.classList.remove('error'); }
    try {
      const res = await fetch('/api/admin/templates', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Template gagal diunggah');
      const id = data.template ? data.template.templateId : '';
      if (status) status.textContent = 'Template tersimpan sebagai versi baru (' + id + '). Klik "Ikat ke periode" untuk memakainya di unduhan.';
      toast('Template berhasil diunggah dan divalidasi');
      await loadTemplates();
    } catch (e) { failUpload(e.message); }
    finally { if (button) button.disabled = false; }
  });

  /* Desktop sekolah hanya dapat mengelola template milik instalasinya sendiri. */
  function pasangPengaturanSekolah() {
    const panel = $('#panel-settings');
    if (!panel) return;
    panel.querySelectorAll('.tabs .tab[data-stab]').forEach(tab => {
      tab.classList.toggle('hidden', tab.dataset.stab !== 'template');
      tab.classList.toggle('active', tab.dataset.stab === 'template');
    });
    panel.querySelectorAll('.spanel').forEach(section => {
      section.classList.toggle('active', section.id === 'stab-template');
    });
  }

  /* ---------- Kunci admin server (khusus peran admin) ----------
   *
   * Kenapa ada: kartu Perangkat Sekolah dan tombol Tarik dari Server butuh
   * BOSP_KUNCI_ADMIN. Kunci itu sengaja tidak ditanam di installer, dan dulu
   * satu-satunya jalan mengisinya adalah .env di folder aplikasi (dilindungi
   * Windows) atau variabel lingkungan. Sekarang admin menempelkannya sekali di
   * sini; tersimpan di %APPDATA%\BOSP\.env dan dipakai lagi setiap aplikasi
   * mulai, jadi akun admin lain yang login di laptop ini tidak perlu mengisi.
   *
   * Hanya peran admin yang melihat kartu ini. Akun sekolah tidak.
   */
  function pasangKartuKunciAdmin() {
    const panel = $('#panel-settings');
    if (!panel) return;
    /* Tiga syarat, semuanya harus benar:
     *  1. aplikasi desktop — kunci disimpan di %APPDATA%\BOSP\.env laptop ini,
     *     jadi tidak ada artinya di versi web;
     *  2. peran admin — akun sekolah tidak boleh melihat apalagi mengisi kunci ini;
     *  3. bukan peran sekolah (penjagaan ganda terhadap peran campuran). */
    const admin = Boolean(window.bospDesktop) && isAdminUser(state.currentUser) && !isSchoolRole(state.currentUser);
    const lama = $('#kartu-kunci-admin');
    if (!admin) { if (lama) lama.remove(); return; }
    if (lama) return;
    if (!document.getElementById('kunci-admin-gaya')) {
      const gaya = document.createElement('style');
      gaya.id = 'kunci-admin-gaya';
      gaya.textContent = [
        '#kartu-kunci-admin{margin:0 0 16px;padding:16px 18px;border:1px solid rgba(29,78,137,.18);border-radius:14px;background:#fff;box-shadow:0 1px 2px rgba(16,42,67,.06)}',
        '#kartu-kunci-admin h3{margin:0 0 4px;font-size:15px;color:#123a63}',
        '#kartu-kunci-admin p{margin:0;font-size:12.5px;line-height:1.5;color:#41566b}',
        '#kartu-kunci-admin .kunci-baris{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}',
        '#kartu-kunci-admin input{flex:1 1 260px;min-width:0;padding:9px 12px;border:1px solid #c3d2e2;border-radius:9px;font-size:13px}',
        '#kartu-kunci-admin button{padding:9px 18px;border:0;border-radius:9px;background:#1f6feb;color:#fff;font-weight:600;font-size:13px;cursor:pointer}',
        '#kartu-kunci-admin button:disabled{opacity:.6;cursor:default}',
        '#kunci-admin-status{margin-top:10px;font-size:12.5px;font-weight:600;color:#41566b}',
        '#kunci-admin-status.galat{color:#b42318}',
        '#kunci-admin-status.beres{color:#067647}',
        'body[data-theme="dark"] #kartu-kunci-admin{background:#162b40;border-color:rgba(120,170,220,.25)}',
        'body[data-theme="dark"] #kartu-kunci-admin h3{color:#dbe9f7}',
        'body[data-theme="dark"] #kartu-kunci-admin p,body[data-theme="dark"] #kunci-admin-status{color:#a9c2d8}'
      ].join('');
      document.head.appendChild(gaya);
    }
    const kartu = document.createElement('section');
    kartu.id = 'kartu-kunci-admin';
    kartu.innerHTML = [
      '<h3>Kunci Admin Server</h3>',
      '<p>Dipakai untuk membaca daftar perangkat sekolah dan menarik data dari server. ',
      'Kuncinya sama dengan secret <strong>BOSP_KUNCI_ADMIN</strong> di Supabase. ',
      'Isi sekali di tiap laptop; setelah itu akun admin mana pun yang login di laptop ini tidak perlu mengisi lagi.</p>',
      /* Ditulis terang-terangan supaya tidak tertukar: BOSP_KUNCI_ADMIN dan kode
       * aktivasi 8 karakter adalah dua benda berbeda. Kode aktivasi yang ditempel
       * di sini akan DITOLAK (diuji ke server), dan satu-satunya tempat memasukkan
       * kode aktivasi tetap popup peringatan musik. */
      '<p style="margin-top:6px;">Ini <strong>bukan</strong> kode aktivasi. Kode aktivasi 8 karakter tetap dimasukkan di ',
      'popup peringatan musik (bisa dibuka lagi dengan Ctrl+Shift+A).</p>',
      '<div class="kunci-baris">',
      '<input id="kunci-admin-input" type="password" autocomplete="off" spellcheck="false" placeholder="Tempel kunci admin (bukan kode aktivasi)" aria-label="Kunci admin server" />',
      '<button id="kunci-admin-simpan" type="button">Simpan &amp; Uji</button>',
      '</div>',
      '<p id="kunci-admin-status" role="status" aria-live="polite">Memeriksa kunci…</p>'
    ].join('');
    const tabs = panel.querySelector('.tabs');
    if (tabs && tabs.parentNode === panel) panel.insertBefore(kartu, tabs);
    else panel.appendChild(kartu);

    function tulisStatus(teks, jenis) {
      const el = $('#kunci-admin-status');
      if (!el) return;
      el.textContent = teks;
      el.className = jenis || '';
    }
    async function muatStatus() {
      try {
        const res = await fetch('/api/admin/kunci', { headers: { Accept: 'application/json' } });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        if (!data.terisi) {
          tulisStatus('Belum diisi. Daftar perangkat sekolah tidak bisa dibaca sampai kunci ini diisi.');
        } else if (data.sumber === 'lingkungan') {
          tulisStatus('Sudah terisi dari variabel Windows (' + data.panjang + ' karakter).');
        } else {
          tulisStatus('Sudah terisi (' + data.panjang + ' karakter).', 'beres');
        }
      } catch (_) {
        tulisStatus('Status kunci tidak bisa dibaca. Coba buka ulang halaman ini.');
      }
    }
    $('#kunci-admin-simpan').addEventListener('click', async () => {
      const input = $('#kunci-admin-input');
      const tombol = $('#kunci-admin-simpan');
      const nilai = String(input ? input.value : '').trim();
      if (!nilai) { tulisStatus('Tempel dulu kuncinya.', 'galat'); return; }
      tombol.disabled = true;
      tulisStatus('Menguji kunci ke server…');
      try {
        const res = await fetch('/api/admin/kunci', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kunci: nilai })
        });
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.error || 'Kunci tidak diterima.');
        if (input) input.value = '';
        tulisStatus('Kunci diterima. ' + Number(data.jumlah || 0) + ' perangkat terbaca dari server.', 'beres');
        toast('Kunci admin disimpan');
        if (typeof muatPerangkat === 'function' && $('#perangkat-isi')) muatPerangkat();
      } catch (e) {
        tulisStatus(e.message, 'galat');
      } finally {
        tombol.disabled = false;
      }
    });
    muatStatus();
  }

  async function loadSettings() {
    // Panel PENGATURAN kini terbuka untuk seluruh role admin, tetapi /api/settings
    // tetap khusus SUPER_ADMIN (lihat scripts/verify-authorization.js). Kartu kode
    // referensi disembunyikan untuk role lain supaya tidak menampilkan "-" kosong
    // atau memicu toast error.
    /* Dipanggil SEBELUM cabang peran sekolah: fungsinya juga MELEPAS kartu bila
     * akun yang login bukan admin. Kalau ditaruh sesudah cabang itu, kartu milik
     * admin sebelumnya bisa tertinggal di layar setelah akun sekolah masuk. */
    pasangKartuKunciAdmin();
    if (Boolean(window.bospDesktop) && state.currentUser && ['USER', 'SEKOLAH'].includes(state.currentUser.role)) {
      pasangPengaturanSekolah();
      await loadTemplates();
      return;
    }
    const isSuperAdmin = Boolean(state.currentUser && state.currentUser.role === 'SUPER_ADMIN');
    document.querySelectorAll('.settings-meta .sum-card').forEach(card => card.classList.toggle('hidden', !isSuperAdmin));
    try {
      if (isSuperAdmin) {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        state.settings = data;
        $('#set-saldokode').textContent = data.saldoKode;
        $('#set-penerimaankode').textContent = data.penerimaanKode;
      }
      // kode rekening (pengaturan)
      const kr = await (await fetch('/api/sheet/KODE%20REKENING?max=600')).json();
      state.krRows = (kr.rows || []).map(r => ({ row: r.r, A: cellVal(r, 'A'), B: cellVal(r, 'B'), C: cellVal(r, 'C') }));
      state.krOriginal = JSON.parse(JSON.stringify(state.krRows));
      renderKRTable();
      // daftar sekolah
      const ds = await (await fetch('/api/sheet/DAFTAR%20SEKOLAH?max=1200')).json();
      state.dsRows = (ds.rows || []).map(r => ({ row: r.r, cells: r.cells }));
      state.dsOriginal = JSON.parse(JSON.stringify(state.dsRows));
      renderDSTable('');
    } catch (e) {
      toast('Gagal memuat pengaturan: ' + e.message, true);
    }
  }
  function cellVal(row, col) {
    const c = (row.cells || []).find(x => x.c === col);
    return c && c.v !== null ? String(c.v) : '';
  }

  function renderKRTable() {
    const tbody = $('#kr-table tbody');
    tbody.innerHTML = '';
    state.krRows.forEach((r, i) => {
      if (r.row < 4) return; // lewati judul/header
      const tr = document.createElement('tr');
      ['A', 'B', 'C'].forEach(col => {
        const td = document.createElement('td');
        td.contentEditable = 'true';
        td.textContent = r[col] || '';
        td.addEventListener('input', () => { r[col] = td.textContent; });
        tr.appendChild(td);
      });
      const tdX = document.createElement('td');
      tdX.className = 'act';
      const b = document.createElement('button');
      b.className = 'btn-del';
      b.textContent = 'Hapus';
      b.addEventListener('click', () => { state.krRows.splice(i, 1); renderKRTable(); });
      tdX.appendChild(b);
      tr.appendChild(tdX);
      tbody.appendChild(tr);
    });
  }

  $('#kr-add').addEventListener('click', () => {
    state.krRows.push({ row: 0, A: '', B: '', C: '' });
    renderKRTable();
    const tbody = $('#kr-table tbody');
    if (tbody.lastElementChild) tbody.lastElementChild.scrollIntoView();
  });

  $('#kr-save').addEventListener('click', async () => {
    const cells = {};
    const appendRows = [];
    let maxRow = 0;
    for (const r of state.krRows) {
      if (r.row > 0) {
        maxRow = Math.max(maxRow, r.row);
        const orig = state.krOriginal.find(o => o.row === r.row);
        [['A', 'KODE REKENING'], ['B', 'RINCIAN OBJEK'], ['C', 'BLOK BELANJA']].forEach(([col, label]) => {
          const nv = (r[col] || '').trim();
          const ov = orig ? (orig[col] || '').trim() : '';
          if (nv !== ov) cells[col + r.row] = nv;
        });
      } else {
        appendRows.push([(r.A || '').trim(), (r.B || '').trim(), (r.C || '').trim()]);
      }
    }
    if (!Object.keys(cells).length && !appendRows.length) { toast('Tidak ada perubahan'); return; }
    try {
      const res = await fetch('/api/sheet/KODE%20REKENING/save', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cells, appendRows })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simpan gagal');
      toast('Perubahan KODE REKENING disimpan');
      loadSettings();
    } catch (e) { toast(e.message, true); }
  });

  async function loadEmailResetRequests() {
    const tbody = $('#email-reset-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="8">Memuat pengajuan...</td></tr>';
    try {
      const res = await fetch('/api/admin/email-reset-requests');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat pengajuan');
      tbody.innerHTML = '';
      if (!data.requests.length) { tbody.innerHTML = '<tr><td colspan="8">Tidak ada pengajuan pending.</td></tr>'; return; }
      data.requests.forEach(item => {
        const tr = document.createElement('tr');
        const values = [item.npsn, item.new_email, item.nama_kepala, item.nip_kepala, item.nama_bendahara, item.nip_bendahara, new Date(item.created_at).toLocaleString('id-ID')];
        values.forEach(value => { const td = document.createElement('td'); td.textContent = value || '-'; tr.appendChild(td); });
        const action = document.createElement('td');
        const approve = document.createElement('button'); approve.className = 'btn-green'; approve.textContent = 'Accept';
        approve.addEventListener('click', () => reviewEmailReset(item.id, 'approve'));
        const reject = document.createElement('button'); reject.className = 'btn-danger-action'; reject.textContent = 'Reject';
        reject.addEventListener('click', () => reviewEmailReset(item.id, 'reject'));
        action.append(approve, reject); tr.appendChild(action); tbody.appendChild(tr);
      });
    } catch (e) { tbody.innerHTML = `<tr><td colspan="8">${String(e.message || 'Gagal').replace(/[<>]/g, '')}</td></tr>`; }
  }
  async function reviewEmailReset(id, action) {
    if (action === 'reject' && !window.confirm('Tolak pengajuan reset email ini?')) return;
    const res = await fetch(`/api/admin/email-reset-requests/${encodeURIComponent(id)}/${action}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: action === 'reject' ? 'Ditolak admin setelah verifikasi.' : null })
    });
    const data = await res.json();
    if (!res.ok) return toast(data.error || 'Aksi gagal', true);
    toast(action === 'approve' ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.');
    loadEmailResetRequests();
  }
  $('#email-reset-refresh')?.addEventListener('click', loadEmailResetRequests);
  $('#ds-search').addEventListener('input', e => renderDSTable(e.target.value.trim()));

  function renderDSTable(filter) {
    const tbody = $('#ds-table tbody');
    tbody.innerHTML = '';
    const f = filter.toLowerCase();
    let shown = 0;
    for (const row of state.dsRows) {
      if (row.row < 3) continue;
      const vals = (row.cells || []).map(c => String(c.v || '')).join(' | ').toLowerCase();
      if (f && !vals.includes(f)) continue;
      shown++;
      if (shown > 400) break;
      const tr = document.createElement('tr');
      const cellAt = col => { const c = (row.cells || []).find(x => x.c === col); return c && c.v !== null ? String(c.v) : ''; };
      const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
      const moneyCols = new Set(['G', 'H', 'I']);
      cols.forEach(col => {
        const td = document.createElement('td');
        td.contentEditable = 'true';
        const raw = cellAt(col);
        if (moneyCols.has(col)) {
          td.classList.add('num');
          td.textContent = raw === '' ? '' : fmtNum(parseMoney(raw));
        } else {
          td.textContent = raw;
        }
        td.addEventListener('input', () => {
          const idx = (row.cells || []).findIndex(x => x.c === col);
          if (idx >= 0) row.cells[idx].v = td.textContent;
          else row.cells.push({ c: col, v: td.textContent });
        });
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
  }

  $('#ds-save').addEventListener('click', async () => {
    const cells = {};
    for (const row of state.dsRows) {
      const orig = state.dsOriginal.find(o => o.row === row.row);
      const origCells = orig ? orig.cells : [];
      for (const cell of (row.cells || [])) {
        const nv = String(cell.v || '').trim();
        const oc = origCells.find(x => x.c === cell.c);
        const ov = oc ? String(oc.v || '').trim() : '';
        if (nv !== ov && cell.c) cells[cell.c + row.row] = nv;
      }
    }
    if (!Object.keys(cells).length) { toast('Tidak ada perubahan'); return; }
    try {
      const res = await fetch('/api/sheet/DAFTAR%20SEKOLAH/save', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cells })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simpan gagal');
      toast('Perubahan DAFTAR SEKOLAH disimpan');
      loadSettings();
    } catch (e) { toast(e.message, true); }
  });

  /* ---------- init ---------- */
  try { pasangCangkangDesktop(); } catch (error) { console.error('[cangkang]', error); }
  async function bootApplication(restore = true, adminMode = false) {
    const schoolSession = isSchoolRole(state.currentUser);
    // Akun sekolah memulai dari state bersih lalu memulihkan dataset tersinkron
    // dari server. Draft lokal tidak dipakai sebagai sumber PDF tanpa metadata sumber.
    if (schoolSession) {
      state.bku = [];
      state.bhp = [];
      state.arkas = [];
      state.arkasMeta = {};
      state.arkasFile = null;
      state.files = { bku: null, bhp: null, arkas: null };
      state.uploadStatus = { bku: 'idle', bhp: 'idle', arkas: 'idle' };
      state.viewEdits = {};
      state.documentEdits = {};
      state.regionalStaged = [];
      state.current = 'bku';
    }
    const hasSavedWorkbook = !adminMode && !schoolSession && restore && restoreWorkbook();
    const hasSavedSchoolArkas = schoolSession && restore && restoreSchoolArkasOnly();
    if (schoolSession) await hydrateSchoolEditorFromDb();
    restoreNotice = false;
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (!data.error) state.settings = data;
    } catch (e) { /* abaikan */ }
    const savedModule = readLastModule(state.currentUser);
    const allowedInitialModule = savedModule === 'arkas' && state.currentUser?.role === 'ADMIN_KABUPATEN' ? 'bku' : savedModule;
    // A-11 / SEK-07 (scope B.1 nomor 6) — perbaikan 2026-09-18:
    // Sebelumnya modul tersimpan hanya dipakai untuk jalur ADMIN (`adminMode`); akun sekolah
    // selalu mendarat di bku/bhp/arkas, sehingga "tab terakhir setelah reload" TIDAK pernah
    // dipulihkan untuk mereka (itu yang diminta SEK-07). Sekarang keduanya memakai modul
    // tersimpan lebih dulu, dan baru jatuh ke logika lama bila tidak ada/ tidak sah.
    const initialModule = adminMode
      ? (allowedInitialModule || 'bku')
      : (allowedInitialModule || (hasSavedWorkbook ? (['bku', 'bhp', 'arkas'].includes(state.current) ? state.current : 'bku') : (hasSavedSchoolArkas ? 'arkas' : 'bku')));
    switchModule(initialModule);
    if (restoreNotice && !schoolSession) {
      toast('Workbook terakhir dipulihkan dari penyimpanan lokal');
      restoreNotice = false;
    }
  }
  (async () => {
    try {
      const gres = await fetch('/api/auth/google-status');
      if (gres.ok) {
        const g = await gres.json();
        state.googleConfigured = !!g.configured;
        // Satu instalasi satu akun. Keterangan ikatan TIDAK ditampilkan di kotak login;
        // muncul hanya lewat tombol "Cek di sini" setelah ada yang mencoba akun lain.
        if (g.ikatan && g.ikatan.username) {
          state.ikatanPerangkat = g.ikatan;
          $('#device-binding-reset-open')?.classList.remove('hidden');
          const daftar = $('#show-register');
          if (daftar) daftar.style.display = 'none';
          const kolom = $('#login-username');
          if (kolom && !kolom.value) kolom.value = g.ikatan.username;
        }
// Versi desktop luring: jangan tawarkan jalur yang memang tidak tersedia.
        if (g.mode === 'desktop-offline') {
          document.querySelectorAll('.btn-google, .login-divider').forEach(el => el.classList.add('hidden'));
          const forgotEmail = $('#forgot-email-link');
          if (forgotEmail) forgotEmail.classList.add('hidden');
          const pemulihanOpen = $('#pemulihan-akun-open');
          if (pemulihanOpen) pemulihanOpen.classList.remove('hidden');
        }
      }
    } catch (e) { state.googleConfigured = false; }
    const qp = new URLSearchParams(window.location.search);
    const googleFail = qp.get('login') === 'google-fail';
    const googleActive = qp.get('login') === 'google-active';
    const sessionHandoff = qp.get('session_handoff');
    const adminGoogleLinked = qp.get('admin-google') === 'linked';
    const adminGoogleConflict = qp.get('admin-google') === 'conflict';
    const adminGoogleUpdateFailed = qp.get('admin-google') === 'update-failed';
    const schoolGoogleLinked = qp.get('school-google') === 'linked';
    const schoolGoogleConflict = qp.get('school-google') === 'conflict';
    const schoolGoogleUpdateFailed = qp.get('school-google') === 'update-failed';
    const schoolGoogleInvalid = qp.get('school-google') === 'invalid';
    const googleRegisterMode = qp.get('register') === 'google';
    try {
      let res = await fetch('/api/auth/me', { cache: 'no-store', headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' } });
      if (!res.ok && sessionHandoff) {
        res = await fetch('/api/auth/google-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: sessionHandoff })
        });
        if (res.ok) window.history.replaceState({}, '', '/');
      }
      if (!res.ok) {
        showLoggedOut();
        if (googleFail) {
          const message = $('#login-message');
          message.textContent = 'Login Google dibatalkan atau tidak selesai. Silakan coba lagi.';
          message.className = 'login-message error';
        } else if (googleActive) {
          const message = $('#login-message');
          message.textContent = 'Akun ini sedang aktif di perangkat atau browser lain.';
          message.className = 'login-message error';
        } else if (googleRegisterMode) {
          await showGoogleRegisterMode();
        }
        return;
      }
        const data = await res.json();
      try {
        const mauSimpan = $('#simpan-password');
        const aktifSimpan = Boolean(mauSimpan && mauSimpan.checked);
        await fetch('/api/auth/simpan-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ aktif: aktifSimpan, password: $('#login-password').value })
        });
        if (!aktifSimpan) localStorage.removeItem('bosp:lastUser');
      } catch (_) { /* penyimpanan kredensial tidak boleh menggagalkan login */ }
      showLoggedIn(data.user);
      await bootApplication(true, isAdminUser(data.user));
      // Pemasangan tulisan status PRO yang SEBENARNYA: blok ini memakai /api/auth/me yang
      // mengirim `pro`, jadi berlaku setiap halaman dimuat ulang — bukan hanya sesudah login.
      proTerapkanMenuAkun(data.pro);
      if (isAdminUser(data.user) && (data.user.mustChangePassword || adminGoogleLinked)) {
        // A-11 (scope B.1 nomor 6): pemaksaan ke PENGATURAN AKUN TIDAK BOLEH menimpa modul
        // terakhir milik pengguna. Tanpa ini, nilai tersimpan berubah jadi 'admin-account'
        // sehingga "kembali ke tab terakhir setelah reload" tak pernah bisa berlaku lagi.
        const keepModule = readLastModule(data.user);
        switchModule('admin-account');
        if (keepModule) saveLastModule(data.user, keepModule);
      }
      if (adminGoogleLinked) toast(`Email Google berhasil ditautkan: ${data.user.googleEmail || 'email tersimpan'}.`);
      if (adminGoogleConflict) toast('Email Google sudah digunakan akun lain.', true);
      if (adminGoogleUpdateFailed) toast('Email Google dipilih, tetapi penyimpanan akun gagal. Email login belum berubah.', true);
      if (schoolGoogleLinked) {
        // Sama seperti di atas: pemaksaan sesaat jangan mengotori modul terakhir pengguna.
        const keepModule = readLastModule(data.user);
        switchModule('admin-account');
        if (keepModule) saveLastModule(data.user, keepModule);
        toast(`Email Google sekolah berhasil ditautkan: ${data.user.googleEmail || 'email tersimpan'}.`);
      }
      if (schoolGoogleConflict) toast('Email Google sudah digunakan akun lain.', true);
      if (schoolGoogleUpdateFailed) toast('Email Google dipilih, tetapi akun sekolah gagal diperbarui.', true);
      if (schoolGoogleInvalid) toast('Sesi akun sekolah tidak valid. Silakan login ulang.', true);
    } catch (e) { showLoggedOut(); }
  })();

  /* ========== JEMBATAN TAB PERSEDIAAN (KWITANSI) ==========
   * Seluruh isi tab PERSEDIAAN ada di berkas terpisah `kwitansi-ui.js` supaya berkas
   * ini tidak bertambah besar. Di sini hanya dibuka hal-hal yang memang dibutuhkan
   * modul itu (state baris BKU hasil pemetaan PDF, pengalih tab, dan alat tampilan).
   * `index.html` dan `style.css` TIDAK disentuh: menu dan panelnya dibuat dari JS.
   */
  window.BospApp = {
    state,
    switchModule,
    toast,
    esc,
    sum,
    fmtNum,
    parseMoney,
    hitungRingkasanRincian,
    // Baris BKU hasil pemetaan PDF — sumber kwitansi, sama seperti yang tampil di tab BKU.
     barisBku: () => (state.bku || []).map(r => ({ ...r })),
     // Baris RKAS yang sedang dipegang aplikasi — dipakai SPPD hanya sebagai
     // fallback uraian bila kode kegiatan tidak ada di referensi utama.
     barisArkas: () => (state.arkas || []).filter(r => r && r.rowType !== 'total').map(r => ({ ...r })),
     metaSekolah: () => ({ ...(state.meta || {}) }),
    userAktif: () => state.currentUser || null
  };

  /* ========== PEMUTAR MUSIK — modulnya di public/musik-ui.js ==========
   * Modul UI dipisah mengikuti pola kwitansi-ui.js / sppd-ui.js / arkas-folder.js:
   * public/index.html dan public/style.css masuk ZONA BEKU, jadi tombol topbar, judul
   * di tengah header, panel popup, dan seluruh gayanya dibuat dari berkas itu.
   * Di sini hanya penyalur: dipasang setelah sesi siap, dijeda saat keluar akun.
   */
  function pastikanPemutarMusik() {
    function pasangKalauSiap() { if (window.bospMusik) window.bospMusik.pasang(); }
    if (window.bospMusik) { pasangKalauSiap(); return; }
    var skrip = document.getElementById("bosp-musik-js");
    if (skrip) {
      // Skrip sudah disuntik tetapi belum selesai dimuat: tunggu, jangan pasang ganda.
      var coba = 0;
      var tunggu = setInterval(function () {
        coba += 1;
        if (window.bospMusik) { clearInterval(tunggu); pasangKalauSiap(); }
        else if (coba > 50) clearInterval(tunggu);
      }, 100);
      return;
    }
    skrip = document.createElement("script");
    skrip.id = "bosp-musik-js";
    skrip.src = "musik-ui.js?v=4";
    skrip.defer = true;
    skrip.addEventListener("load", pasangKalauSiap);
    document.head.appendChild(skrip);
  }

  function sembunyikanPemutarMusik() {
    if (window.bospMusik) { window.bospMusik.lepas(); return; }
    var akar = document.getElementById("bosp-musik");
    if (akar) akar.classList.add("bm-sembunyi");
    var info = document.getElementById("bosp-musik-info");
    if (info) info.classList.add("bm-sembunyi");
    var tb = document.getElementById("btn-musik-topbar");
    if (tb) tb.classList.remove("bm-jalan");
  }

  /* ===== PERINGATAN HAK CIPTA LAGU — modulnya di public/peringatan-hak-cipta.js =====
   * Pola sama dengan pemutar musik: index.html dan style.css ZONA BEKU, jadi
   * popup, gayanya, dan penanda "jangan ingatkan lagi" semuanya dibuat modul itu.
   */
  function pastikanPeringatanHakCipta() {
    function pasangKalauSiap() { if (window.bospPeringatan) window.bospPeringatan.pasang(); }
    if (window.bospPeringatan) { pasangKalauSiap(); return; }
    var skrip = document.getElementById("bosp-peringatan-js");
    if (skrip) {
      var coba = 0;
      var tunggu = setInterval(function () {
        coba += 1;
        if (window.bospPeringatan) { clearInterval(tunggu); pasangKalauSiap(); }
        else if (coba > 50) clearInterval(tunggu);
      }, 100);
      return;
    }
    skrip = document.createElement("script");
    skrip.id = "bosp-peringatan-js";
    skrip.src = "peringatan-hak-cipta.js?v=4";
    skrip.defer = true;
    skrip.addEventListener("load", pasangKalauSiap);
    document.head.appendChild(skrip);
  }

  function sembunyikanPeringatanHakCipta() {
    if (window.bospPeringatan) window.bospPeringatan.lepas();
  }

  (function muatModulPersediaan() {
    if (document.getElementById('bosp-kwitansi-js')) return;
    const s = document.createElement('script');
    s.id = 'bosp-kwitansi-js';
    s.src = 'kwitansi-ui.js?v=2';
    s.defer = true;
    document.head.appendChild(s);
  })();

  // Sub-tab SPPD di dalam PERSEDIAAN (berkas terpisah, pola sama seperti kwitansi-ui.js).
  (function muatModulSppd() {
    if (document.getElementById('bosp-sppd-js')) return;
    const s = document.createElement("script");
    s.id = 'bosp-sppd-js';
    s.src = 'sppd-ui.js?v=2';
    s.defer = true;
    document.head.appendChild(s);
  })();
})();

