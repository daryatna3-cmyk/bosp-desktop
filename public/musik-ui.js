/* musik-ui.js — pemutar musik mini BOSP.
 *
 * Dipisah dari app.js mengikuti pola yang sudah dipakai kwitansi-ui.js, sppd-ui.js,
 * dan arkas-folder.js: public/index.html dan public/style.css masuk ZONA BEKU, jadi
 * tombol topbar, judul di tengah header, panel popup, dan seluruh gayanya dibuat
 * dari berkas ini.
 *
 * Bentuknya mengikuti gambar acuan pemilik (2026-12-07):
 *   - ikon pemutar ada di TOPBAR, paling kiri, di samping ikon "Ambil dari ARKAS";
 *   - judul lagu + tombol maju/mundur tampil di TENGAH topbar;
 *   - panel popup tetap di pojok kanan bawah, berkulit biru mengkilap seperti acuan.
 *
 * Lagu dibaca dari dua sumber, keduanya lewat server:
 *   - %APPDATA%\BOSP\musik  (lib/musik.js), dan
 *   - folder Google Drive pemilik (lib/musik-drive.js, service account).
 * Halaman tidak bisa membuka file:// karena contextIsolation aktif, dan tidak
 * pernah menerima URL Drive: yang dipakai hanya id opak lewat proxy lokal.
 */
(function () {
  'use strict';
  if (window.bospMusik) return;

  var KUNCI = 'bosp-musik-v2';
  var URUTAN_ULANG = ['semua', 'satu', 'off'];
  /* Ikon pemutar dari pemilik aplikasi (sample/ref/Ikon Pemutar Musik Berkilau.png),
   * sudah diperkecil ke 144x144 = 43 KB. Berkas aslinya 1254x1254 = 1,7 MB: terlalu
   * berat untuk tombol 36px dan ikut membebani setiap kali panel dibuka.
   * Salinan kecilnya ada di public/assets/ dan ikut dipaketkan installer. */
  var IKON = '/assets/ikon-musik-berkilau.png';
  var SVG_FOLDER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 015.5 5h3.4l1.8 2h7.8A2.5 2.5 0 0121 9.5v7A2.5 2.5 0 0118.5 19h-13A2.5 2.5 0 013 16.5v-9z" fill="#ffc247" stroke="#b4741a" stroke-width="1.2"/><path d="M3 10.2h18" stroke="#fff2c8" stroke-width="1.4"/></svg>';
  var SVG_FOLDER_BARU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 015.5 5h3.4l1.8 2h7.8A2.5 2.5 0 0121 9.5v7A2.5 2.5 0 0118.5 19h-13A2.5 2.5 0 013 16.5v-9z" fill="#ffc247" stroke="#b4741a" stroke-width="1.2"/><path d="M12 10.4v5M9.5 12.9h5" stroke="#0b6b2f" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var SVG_ULANG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#1f6fd2" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 10-2.6 5.9"/><path d="M20 4.5V10h-5.2"/></svg>';
  var SVG_SEMUA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5z" fill="#9fd0ff" stroke="#0b3f86" stroke-width="1.2"/><path d="M3.6 12.4l8.4 4.7 8.4-4.7" fill="none" stroke="#0b3f86" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.6 16.6l8.4 4.7 8.4-4.7" fill="none" stroke="#0b3f86" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var SVG_NOTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.5" cy="17" r="3" fill="#4b93e6" stroke="#0b3f86" stroke-width="1.2"/><circle cx="17" cy="15" r="3" fill="#4b93e6" stroke="#0b3f86" stroke-width="1.2"/><path d="M10.5 17V6.5L20 4.5V15" fill="none" stroke="#0b3f86" stroke-width="1.8" stroke-linejoin="round"/></svg>';

  var state = { terbuka: false, volume: 0.7, nama: '', urut: false, ulang: 'semua', posisi: 0, sumber: 'semua' };
  var daftar = [];
  var sumberList = [];
  var folder = '';
  var infoDrive = null;
  var memuat = false;
  var audio = null;
  var geser = false;
  var pulihPosisi = -1;
  var simpanTerakhir = 0;
  var pengamatTopbar = null;
  var sudahPasang = false;
  var sudahTutupLuar = false;
  var sudahPintasan = false;

  /* ---------- ikon inline ---------- */
  function svg(isi, kelas) {
    return '<svg class="' + (kelas || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">' + isi + '</svg>';
  }
  var IKON_SVG = {
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',
    prev: '<path d="M7 4h2v16H7zM20 4v16L9 12z"/>',
    next: '<path d="M15 4h2v16h-2zM4 4l11 8L4 20z"/>',
    acak: '<path d="M17 3h4v4h-2V6.41l-3.29 3.3-1.42-1.42L17.59 5H17zM3 5h3.17l12 12H21v2h-3.17L3 7zM3 19h3.17l3.29-3.29 1.41 1.42L7.59 20.41 8 21H3zM17 17h2v-1.59l-2 2V17zm4 0v4h-4v-2h1.59L21 16.41V17z"/>',
    suara: '<path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12z"/>',
    daftar: '<path d="M11 6h11v2H11zM11 11h11v2H11zM11 16h11v2H11zM4 6h3v2H4zM4 11h3v2H4zM4 16h3v2H4z"/>'
  };
  function ikon(nama, kelas) { return svg(IKON_SVG[nama] || '', kelas); }

  /* ---------- state ---------- */
  function baca() {
    try {
      var mentah = localStorage.getItem(KUNCI);
      if (!mentah) return;
      var simpan = JSON.parse(mentah);
      if (!simpan || typeof simpan !== 'object') return;
      state.terbuka = simpan.terbuka === true;
      var vol = Number(simpan.volume);
      state.volume = Number.isFinite(vol) ? Math.min(1, Math.max(0, vol)) : 0.7;
      state.nama = typeof simpan.nama === 'string' ? simpan.nama : '';
      state.urut = Boolean(simpan.urut);
      state.ulang = URUTAN_ULANG.indexOf(simpan.ulang) >= 0 ? simpan.ulang : 'semua';
      state.posisi = Number(simpan.posisi) > 0 ? Number(simpan.posisi) : 0;
      state.sumber = typeof simpan.sumber === 'string' && simpan.sumber ? simpan.sumber : 'semua';
    } catch (_) { /* state rusak: pakai bawaan */ }
  }

  function simpan(paksa) {
    var sekarang = Date.now();
    if (!paksa && sekarang - simpanTerakhir < 2000) return;
    simpanTerakhir = sekarang;
    try { localStorage.setItem(KUNCI, JSON.stringify(state)); } catch (_) { /* kuota penuh */ }
  }

  function detik(nilai) {
    var total = Math.max(0, Math.floor(Number(nilai) || 0));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function el(id) { return document.getElementById(id); }

  /* ---------- gaya (kulit biru mengkilap seperti gambar acuan) ---------- */
  function gaya() {
    if (el('bosp-musik-style')) return;
    var s = document.createElement('style');
    s.id = 'bosp-musik-style';
    s.textContent = [
      /* --- tombol topbar --- */
      '#btn-musik-topbar{position:relative}',
      '#btn-musik-topbar .icon-img{width:36px;height:36px;object-fit:contain}',
      '#btn-musik-topbar[aria-expanded="true"]{background:rgba(43,108,176,.12)}',
      '#btn-musik-topbar.bm-jalan::after{content:"";position:absolute;top:5px;right:5px;width:8px;height:8px;',
      'border-radius:50%;background:#2f855a;box-shadow:0 0 0 2px #fff}',
      /* --- kerangka: bingkai biru tebal mengilap (acuan gambar pemilik) --- */
      '#bosp-musik{position:fixed;right:14px;bottom:14px;z-index:40;width:320px;max-width:calc(100vw - 28px);',
      'font-size:12px;line-height:1.35;color:#0d2b52;font-family:inherit}',
      '#bosp-musik.bm-sembunyi{display:none!important}',
      '#bosp-musik .bm-card{position:relative;border-radius:18px;padding:4px;',
      'background:linear-gradient(180deg,#8ecbff 0%,#2f86e0 40%,#0e4da9 100%);',
      'box-shadow:0 16px 32px -12px rgba(7,38,84,.6),inset 0 2px 0 rgba(255,255,255,.9),',
      'inset 0 -2px 5px rgba(0,20,60,.4)}',
      '#bosp-musik .bm-card::before{content:"";position:absolute;left:2px;right:2px;top:2px;height:38%;',
      'border-radius:16px 16px 60% 60%;pointer-events:none;',
      'background:linear-gradient(180deg,rgba(255,255,255,.48),rgba(255,255,255,0))}',
      /* bar judul */
      '#bosp-musik .bm-bar{position:relative;display:flex;align-items:center;gap:6px;padding:5px 6px 5px 7px;',
      'border-radius:14px 14px 8px 8px;background:linear-gradient(180deg,#54a1f4 0%,#1f6fd2 46%,#0a4699 100%);',
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 2px 4px rgba(4,28,66,.35);color:#fff}',
      '#bosp-musik .bm-logo-cincin{flex:0 0 auto;width:22px;height:22px;border-radius:50%;display:flex;',
      'align-items:center;justify-content:center;background:radial-gradient(circle at 36% 26%,#ff8ea0,#a3132b 62%,#5c0517);',
      'box-shadow:inset 0 1px 2px rgba(255,255,255,.55),0 1px 2px rgba(4,28,66,.5)}',
      '#bosp-musik .bm-logo-cincin img.bm-logo{width:13px;height:13px;object-fit:contain;',
      'filter:drop-shadow(0 1px 1px rgba(0,0,0,.55))}',
      '#bosp-musik .bm-bar-judul{flex:1 1 auto;min-width:0;font-weight:800;font-size:12px;letter-spacing:.1px;',
      'color:#fff;text-shadow:0 1px 2px rgba(3,24,60,.55);overflow:hidden;',
      'text-overflow:ellipsis;white-space:nowrap}',
      '#bosp-musik .bm-bar-btn{width:23px;height:19px;border-radius:6px;border:1px solid #0b3f86;cursor:pointer;',
      'font-size:12px;line-height:1;font-weight:800;color:#fff;padding:0;',
      'background:linear-gradient(180deg,#a6d4ff,#2f80dd 55%,#1552ac);',
      'box-shadow:inset 0 2px 0 rgba(255,255,255,.85),inset 0 -2px 3px rgba(3,26,64,.45),0 2px 4px rgba(3,26,64,.4);',
      'text-shadow:0 1px 1px rgba(3,26,64,.55)}',
      '#bosp-musik .bm-bar-btn:hover{filter:brightness(1.08)}',
      '#bosp-musik .bm-bar-btn.bm-tutup{background:linear-gradient(180deg,#ff9c92,#e53935 55%,#a01712);border-color:#7d0f0b}',
      /* isi: panel terang berlekuk di dalam bingkai */
      '#bosp-musik .bm-isi{position:relative;margin-top:4px;padding:7px 7px 8px;border-radius:11px;',
      'background:linear-gradient(180deg,#ffffff 0%,#eaf4ff 42%,#d3e7fd 100%);',
      'box-shadow:inset 0 1px 3px rgba(255,255,255,.95),inset 0 -1px 5px rgba(9,45,95,.18),0 1px 0 rgba(255,255,255,.6);',
      'display:flex;flex-direction:column;gap:6px}',
      '#bosp-musik .bm-waktu{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;color:#0b3f86;',
      'text-shadow:0 1px 0 rgba(255,255,255,.9)}',
      '#bosp-musik #bm-dur{text-align:right;min-width:28px;font-variant-numeric:tabular-nums}',
      '#bosp-musik #bm-now{min-width:28px;font-variant-numeric:tabular-nums}',
      '#bosp-musik .bm-rel{flex:1 1 auto;min-width:0;display:flex;align-items:center}',
      /* slider: alur berlekuk + kenop bulat mengilap */
      '#bosp-musik input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:12px;',
      'background:transparent;outline:none;cursor:pointer;margin:0}',
      '#bosp-musik input[type=range]::-webkit-slider-runnable-track{height:7px;border-radius:5px;',
      'background:linear-gradient(180deg,#b9d5f5,#e8f3ff 55%,#c3dcf8);border:1px solid #6ea3dd;',
      'box-shadow:inset 0 1px 3px rgba(9,45,95,.35),inset 0 -1px 0 rgba(255,255,255,.9)}',
      '#bosp-musik input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-4px;',
      'border-radius:50%;border:1px solid #0b3f86;',
      'background:radial-gradient(circle at 34% 26%,#f2faff 0%,#a8d4ff 22%,#3f86d6 62%,#0f4a9e 100%);',
      'box-shadow:inset 0 1px 1px rgba(255,255,255,.95),0 1px 3px rgba(9,45,95,.5)}',
      '#bosp-musik #bm-progress{height:13px}',
      '#bosp-musik #bm-progress::-webkit-slider-runnable-track{height:9px;border-radius:6px}',
      '#bosp-musik #bm-progress::-webkit-slider-thumb{width:17px;height:17px;margin-top:-5px}',
      '#bosp-musik #bm-vol{height:11px}',
      '#bosp-musik #bm-vol::-webkit-slider-runnable-track{height:6px}',
      '#bosp-musik #bm-vol::-webkit-slider-thumb{width:12px;height:12px;margin-top:-4px}',
      /* kendali: tombol bulat 3D */
      '#bosp-musik .bm-kendali{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '#bosp-musik .bm-bulat{width:34px;height:34px;border-radius:50%;border:1px solid #0b3f86;cursor:pointer;padding:0;',
      'display:flex;align-items:center;justify-content:center;color:#fff;',
      'background:radial-gradient(circle at 34% 24%,#d6ebff 0%,#6fb0ee 34%,#2a6fc9 66%,#0d4088 100%);',
      'box-shadow:inset 0 2px 0 rgba(255,255,255,.9),inset 0 -3px 5px rgba(3,26,64,.45),0 3px 6px rgba(6,34,74,.45)}',
      '#bosp-musik .bm-bulat svg{width:15px;height:15px;filter:drop-shadow(0 1px 1px rgba(3,26,64,.55))}',
      '#bosp-musik .bm-bulat:hover{filter:brightness(1.08)}',
      '#bosp-musik .bm-bulat.bm-besar{width:42px;height:42px}',
      '#bosp-musik .bm-bulat.bm-besar svg{width:19px;height:19px}',
      '#bosp-musik .bm-pisah{display:none}',
      '#bosp-musik .bm-pil{border:1px solid #8fbdf0;border-radius:12px;padding:5px 10px;cursor:pointer;',
      'background:linear-gradient(180deg,#ffffff,#e2f0ff 52%,#c1dcfa);color:#0b3f86;',
      'font-family:inherit;font-size:11px;font-weight:800;white-space:nowrap;',
      'box-shadow:inset 0 1px 0 #fff,0 1px 3px rgba(6,34,74,.24);text-shadow:0 1px 0 rgba(255,255,255,.9)}',
      '#bosp-musik .bm-pil:hover{filter:brightness(1.04)}',
      '#bosp-musik .bm-pil.aktif{background:linear-gradient(180deg,#8ccbff,#2a7bdd 58%,#0f4c9e);',
      'border-color:#0b3f86;color:#fff;text-shadow:0 1px 2px rgba(3,26,64,.55)}',
      /* baris volume */
      '#bosp-musik .bm-bawah{display:flex;align-items:center;gap:6px}',
      '#bosp-musik .bm-vol-ikon{color:#0b3f86;display:flex;align-items:center}',
      '#bosp-musik .bm-vol-ikon svg{width:14px;height:14px;filter:drop-shadow(0 1px 1px rgba(6,34,74,.35))}',
      /* tombol bawah: tiga kolom seperti acuan */
      '#bosp-musik .bm-bawah-aksi{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}',
      '#bosp-musik .bm-tombol{display:flex;align-items:center;justify-content:center;gap:5px;',
      'border:1px solid #8fbdf0;border-radius:12px;padding:9px 3px;cursor:pointer;font-family:inherit;',
      'font-size:11px;font-weight:800;color:#0b3f86;background:linear-gradient(180deg,#ffffff,#e2f0ff 52%,#c1dcfa);',
      'box-shadow:inset 0 1px 0 #fff,0 1px 3px rgba(6,34,74,.24);white-space:nowrap;',
      'text-shadow:0 1px 0 rgba(255,255,255,.9)}',
      '#bosp-musik .bm-tombol:hover{filter:brightness(1.04)}',
      '#bosp-musik .bm-tombol svg{width:14px;height:14px;flex:0 0 auto}',
      /* pemilih folder: kisi dua kolom, tiap nama folder = tombol */
      '#bosp-musik .bm-sumber{display:grid;grid-template-columns:1fr 1fr;gap:5px}',
      '#bosp-musik .bm-chip{display:flex;align-items:center;gap:5px;min-width:0;',
      'border:1px solid #8fbdf0;border-radius:12px;padding:8px 7px;cursor:pointer;font-family:inherit;',
      'font-size:11px;font-weight:800;color:#0b3f86;background:linear-gradient(180deg,#ffffff,#e2f0ff 52%,#c1dcfa);',
      'box-shadow:inset 0 1px 0 #fff,0 1px 3px rgba(6,34,74,.24);text-shadow:0 1px 0 rgba(255,255,255,.9)}',
      '#bosp-musik .bm-chip:hover{filter:brightness(1.04)}',
      '#bosp-musik .bm-chip.aktif{background:linear-gradient(180deg,#8ccbff,#2a7bdd 58%,#0f4c9e);',
      'border-color:#0b3f86;color:#fff;text-shadow:0 1px 1px rgba(3,26,64,.55)}',
      '#bosp-musik .bm-chip .bm-ikon{flex:0 0 auto;width:16px;height:16px;display:flex;',
      'align-items:center;justify-content:center;filter:drop-shadow(0 1px 1px rgba(3,26,64,.35))}',
      '#bosp-musik .bm-chip .bm-ikon svg{width:16px;height:16px}',
      '#bosp-musik .bm-chip .bm-teks{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;',
      'white-space:nowrap;text-align:left}',
      '#bosp-musik .bm-chip .bm-hapus{flex:0 0 auto;margin-left:1px;opacity:.75;font-weight:800;font-size:13px;',
      'line-height:1}',
      '#bosp-musik .bm-chip .bm-hapus:hover{opacity:1}',
      '#bosp-musik .bm-sumber > .bm-chip:only-child{grid-column:1 / -1}',
      '#bosp-musik .bm-sembunyi{display:none!important}',
      '#bosp-musik .bm-kabar{margin:0;font-size:10.5px;line-height:1.3;color:#0d3f86;font-weight:700;',
      'padding:5px 6px;border:1px solid #9dc0ea;border-radius:8px;',
      'background:linear-gradient(180deg,#f7fbff,#dbeafc);box-shadow:inset 0 1px 0 #fff}',
      '#bosp-musik .bm-kabar.bm-kabar-salah{color:#a8322a;border-color:#e0a9a1;',
      'background:linear-gradient(180deg,#fff1ef,#ffdfda)}',
      /* cetak: player & tombol topbar tidak boleh ikut */
      '@media print{#bosp-musik,#btn-musik-topbar{display:none!important}}',
      'body.cetak-kwitansi #bosp-musik,body.cetak-kwitansi #btn-musik-topbar,',
      'body.sp-cetak #bosp-musik,body.sp-cetak #btn-musik-topbar,',
      'html.sp-cetak #bosp-musik,html.sp-cetak #btn-musik-topbar{display:none!important}',
    ].join('');
    document.head.appendChild(s);
  }

  /* ---------- tombol di topbar (paling kiri, sebelum ikon ARKAS) ---------- */
  function tombolTopbar() {
    var aksi = document.querySelector('.top-actions');
    if (!aksi) return null;
    var tombol = el('btn-musik-topbar');
    if (!tombol) {
      tombol = document.createElement('button');
      tombol.type = 'button';
      tombol.id = 'btn-musik-topbar';
      tombol.className = 'icon-btn shell-no-drag';
      tombol.title = 'Pemutar musik';
      tombol.setAttribute('aria-label', 'Pemutar musik');
      tombol.setAttribute('aria-expanded', 'false');
      tombol.innerHTML = '<img src="' + IKON + '" class="icon-img icon-img-3d" alt="Pemutar musik" title="Pemutar musik" />';
      tombol.addEventListener('click', function () { aturTerbuka(!state.terbuka); });
    }
    if (aksi.firstElementChild !== tombol) aksi.insertBefore(tombol, aksi.firstElementChild);
    tombol.classList.remove('hidden');
    pantauSusunanTopbar(aksi, tombol);
    return tombol;
  }

  /* modul lain (arkas-folder.js) juga menata ulang .top-actions dan mendorong
   * tombolnya sendiri ke paling kiri. Pengamat ini menjaga ikon musik tetap di
   * posisi paling kiri tanpa perlu mengubah berkas modul itu. */
  function pantauSusunanTopbar(aksi, tombol) {
    if (pengamatTopbar || typeof MutationObserver !== 'function') return;
    pengamatTopbar = new MutationObserver(function () {
      if (!document.body.contains(tombol)) return;
      if (aksi.firstElementChild === tombol) return;
      pengamatTopbar.disconnect();
      aksi.insertBefore(tombol, aksi.firstElementChild);
      pengamatTopbar.observe(aksi, { childList: true });
    });
    pengamatTopbar.observe(aksi, { childList: true });
  }

  /* ---------- popup ---------- */
  function panel() {
    if (el('bosp-musik')) return el('bosp-musik');
    var akar = document.createElement('div');
    akar.id = 'bosp-musik';
    akar.className = 'bm-sembunyi';
    akar.setAttribute('role', 'dialog');
    akar.setAttribute('aria-label', 'Pemutar musik');
    akar.innerHTML =
      '<div class="bm-card">'
      + '  <div class="bm-bar">'
      + '    <span class="bm-logo-cincin"><img class="bm-logo" src="' + IKON + '" alt=""></span>'
      + '    <span class="bm-bar-judul" id="bm-judul">Pemutar musik</span>'
      + '    <button type="button" class="bm-bar-btn" id="bm-min" title="Kecilkan" aria-label="Kecilkan">–</button>'
      + '    <button type="button" class="bm-bar-btn bm-tutup" id="bm-tutup" title="Tutup" aria-label="Tutup">×</button>'
      + '  </div>'
      + '  <div class="bm-isi">'
      + '    <div class="bm-waktu">'
      + '      <span id="bm-now">0:00</span>'
      + '      <span class="bm-rel"><input type="range" id="bm-progress" min="0" max="1000" step="1" value="0" aria-label="Posisi lagu"></span>'
      + '      <span id="bm-dur">0:00</span>'
      + '    </div>'
      + '    <div class="bm-kendali">'
      + '      <button type="button" class="bm-bulat" id="bm-prev" title="Sebelumnya" aria-label="Sebelumnya">' + ikon('prev') + '</button>'
      + '      <button type="button" class="bm-bulat bm-besar" id="bm-play" title="Putar" aria-label="Putar">' + ikon('play') + '</button>'
      + '      <button type="button" class="bm-bulat" id="bm-next" title="Berikutnya" aria-label="Berikutnya">' + ikon('next') + '</button>'
      + '      <span class="bm-pisah"></span>'
      + '      <button type="button" class="bm-pil" id="bm-acak" title="Acak">Acak</button>'
      + '      <button type="button" class="bm-pil" id="bm-ulang" title="Ulang">Ulang: semua</button>'
      + '    </div>'
      /* Pesan galat punya barisnya sendiri: dulu ia satu baris flex dengan
       * tombol Folder/Muat ulang sehingga teksnya membungkus 4 baris dan
       * tinggi panel ikut melar. */
      + '    <p class="bm-kabar bm-sembunyi" id="bm-kabar"></p>'
      /* Pemilih folder: klik nama folder untuk memutar lagu dari folder itu saja. */
      + '    <div class="bm-sumber bm-sembunyi" id="bm-sumber" role="group" aria-label="Pilih folder musik"></div>'
      + '    <div class="bm-kendali bm-bawah-aksi">'
      + '      <button type="button" class="bm-tombol" id="bm-tambah" title="Tambah folder musik dari komputer">'
      + SVG_FOLDER_BARU + 'Tambah</button>'
      + '      <button type="button" class="bm-tombol" id="bm-folder" title="Buka folder yang sedang dipilih di Explorer">'
      + SVG_FOLDER + 'Buka folder</button>'
      + '      <button type="button" class="bm-tombol" id="bm-muat" title="Baca ulang isi folder">'
      + SVG_ULANG + 'Muat ulang</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    document.body.appendChild(akar);

    el('bm-min').addEventListener('click', function () { aturTerbuka(false); });
    el('bm-tutup').addEventListener('click', function () { jeda(); aturTerbuka(false); });
    el('bm-play').addEventListener('click', function () {
      var a = siapkanAudio();
      if (a && !a.paused) { jeda(); return; }
      putar();
    });
    el('bm-prev').addEventListener('click', function () { pindah(-1); });
    el('bm-next').addEventListener('click', function () { pindah(1); });
    el('bm-acak').addEventListener('click', function () {
      state.urut = !state.urut;
      perbarui();
      simpan(true);
    });
    el('bm-ulang').addEventListener('click', function () {
      var pos = URUTAN_ULANG.indexOf(state.ulang);
      state.ulang = URUTAN_ULANG[(pos + 1) % URUTAN_ULANG.length];
      perbarui();
      simpan(true);
    });
    el('bm-progress').addEventListener('input', function () {
      geser = true;
      var a = siapkanAudio();
      if (Number(a.duration) > 0) {
        a.currentTime = (Number(this.value) / 1000) * Number(a.duration);
        waktu();
      }
    });
    el('bm-progress').addEventListener('change', function () { geser = false; });
    el('bm-tambah').addEventListener('click', function () { tambahSumber(); });
    el('bm-folder').addEventListener('click', async function () {
      if (!(window.bospDesktop && typeof window.bospDesktop.bukaFolderMusik === 'function')) {
        kabar('Folder musik hanya bisa dibuka dari aplikasi desktop.', true);
        return;
      }
      try {
        var aktif = sumberAktif();
        var jalur = aktif && aktif.jalur ? aktif.jalur : '';
        var hasil = (jalur && typeof window.bospDesktop.bukaFolderMusikDi === 'function')
          ? await window.bospDesktop.bukaFolderMusikDi(jalur)
          : await window.bospDesktop.bukaFolderMusik();
        if (hasil && hasil.ok === false) kabar('Folder tidak dapat dibuka: ' + (hasil.error || 'tidak diketahui'), true);
        else if (aktif && aktif.jenis === 'drive') kabar('Folder Drive tidak punya jendela Explorer di komputer ini.', false);
      } catch (e) { kabar('Folder tidak dapat dibuka: ' + e.message, true); }
    });
    el('bm-muat').addEventListener('click', function () { muat(true); });
    return akar;
  }

  function kabar(pesan, salah) {
    var p = el('bm-kabar');
    if (!p) return;
    p.textContent = pesan || '';
    p.classList.toggle('bm-sembunyi', !pesan);
    p.classList.toggle('bm-kabar-salah', Boolean(salah));
  }

  /* ---------- audio ---------- */
  function siapkanAudio() {
    if (audio) return audio;
    var a = new Audio();
    a.preload = 'metadata';
    a.volume = Math.min(1, Math.max(0, state.volume));
    a.addEventListener('loadedmetadata', function () {
      if (pulihPosisi > 0 && Number(a.duration) > 0) {
        a.currentTime = Math.min(pulihPosisi, Math.max(0, Number(a.duration) - 1));
      }
      pulihPosisi = -1;
      waktu();
    });
    a.addEventListener('timeupdate', function () {
      waktu();
      if (Number(a.duration) > 0) { state.posisi = a.currentTime; simpan(false); }
    });
    a.addEventListener('play', perbarui);
    a.addEventListener('pause', perbarui);
    a.addEventListener('ended', habis);
    a.addEventListener('error', function () {
      if (!state.nama) return;
      kabar('Lagu ini tidak bisa diputar: ' + state.nama, true);
      perbarui();
    });
    audio = a;
    return a;
  }

  function waktu() {
    var a = audio;
    var kini = el('bm-now');
    var dur = el('bm-dur');
    var prog = el('bm-progress');
    if (!kini || !dur || !prog) return;
    var total = a ? Number(a.duration) : 0;
    var posisi = a ? Number(a.currentTime) : 0;
    if (!Number.isFinite(total)) total = 0;
    if (!Number.isFinite(posisi)) posisi = 0;
    kini.textContent = detik(posisi);
    dur.textContent = total > 0 ? detik(total) : '0:00';
    if (!geser) prog.value = String(total > 0 ? Math.round((posisi / total) * 1000) : 0);
  }

  function pilih(nama, mainkan, posisi) {
    if (!nama) return;
    var ada = daftar.some(function (b) { return b.nama === nama; });
    if (!ada) return;
    var a = siapkanAudio();
    var berganti = state.nama !== nama;
    state.nama = nama;
    a.volume = Math.min(1, Math.max(0, state.volume));
    if (berganti) {
      a.pause();
      a.src = urlBerkas(nama);
      pulihPosisi = Number(posisi) > 0 ? Number(posisi) : -1;
      if (!(Number(posisi) > 0)) state.posisi = 0;
      a.load();
    } else if (Number(posisi) > 0) {
      a.currentTime = Number(posisi);
    }
    kabar('', false);
    simpan(true);
    perbarui();
    if (mainkan) putar();
  }

  function putar() {
    var a = siapkanAudio();
    if (!a.src) {
      var pertama = daftar.length ? daftar[0].nama : '';
      if (!pertama) { kabar('Folder musik masih kosong.', true); return; }
      pilih(pertama, true, 0);
      return;
    }
    var janji = a.play();
    if (janji && typeof janji.catch === 'function') {
      janji.catch(function (e) {
        var pesan = e && e.message ? e.message : 'ditolak';
        /* Klik putar dua kali (atau pindah lagu saat play() masih menunggu)
         * membatalkan promise ini dengan AbortError. Itu bukan kegagalan, jadi
         * jangan ditampilkan sebagai galat — dulu pesan "The play() request was
         * interrupted by a call to pause()" muncul di panel untuk kasus ini. */
        if ((e && e.name === 'AbortError') || /interrupted by a call to pause|interrupted by a new load/i.test(pesan)) return;
        kabar('Lagu tidak bisa diputar: ' + pesan, true);
        perbarui();
      });
    }
  }

  function jeda() { if (audio) audio.pause(); }

  function tujuan(arah) {
    if (!daftar.length) return '';
    var kini = daftar.findIndex(function (b) { return b.nama === state.nama; });
    if (kini < 0) return daftar[0].nama;
    if (state.urut) {
      if (daftar.length === 1) return daftar[0].nama;
      var acak = kini;
      while (acak === kini) acak = Math.floor(Math.random() * daftar.length);
      return daftar[acak].nama;
    }
    var n = kini + arah;
    if (n >= daftar.length) n = 0;
    if (n < 0) n = daftar.length - 1;
    return daftar[n].nama;
  }

  function pindah(arah) {
    var nama = tujuan(arah);
    if (nama) pilih(nama, true, 0);
  }

  function habis() {
    if (state.ulang === 'satu' && audio) { audio.currentTime = 0; putar(); return; }
    var kini = daftar.findIndex(function (b) { return b.nama === state.nama; });
    var terakhir = kini >= 0 && kini === daftar.length - 1;
    if (state.ulang === 'off' && !state.urut && terakhir) { perbarui(); return; }
    var nama = tujuan(1);
    if (nama) pilih(nama, true, 0);
  }

  /* ---------- tampilan ---------- */
  function cariBerkas(nama) {
    for (var i = 0; i < daftar.length; i += 1) {
      if (daftar[i].nama === nama) return daftar[i];
    }
    return null;
  }

  /* Sumber menentukan rute aliran: lokal lewat /api/musik/berkas,
   * Drive lewat proxy /api/musik/drive/berkas (id opak, bukan URL Drive). */
  function urlBerkas(nama) {
    var b = cariBerkas(nama);
    if (b && String(b.sumber || '').indexOf('drive:') === 0 && b.id) {
      return '/api/musik/drive/berkas/' + encodeURIComponent(b.id);
    }
    if (b && b.sumber) {
      return '/api/musik/berkas/' + encodeURIComponent(b.sumber) + '/' + encodeURIComponent(nama);
    }
    return '/api/musik/berkas/' + encodeURIComponent(nama);
  }

  function judulLagu() {
    var b = state.nama ? cariBerkas(state.nama) : null;
    if (b && b.judul) return b.judul;
    return state.nama ? state.nama.replace(/\.[^.]+$/, '') : 'Pemutar musik';
  }

  /* ---------- pemilih folder ----------
   * Nama folder ditampilkan sebagai tombol: klik = putar lagu dari folder itu
   * saja. Isinya: "Semua", folder lokal yang didaftarkan user, lalu folder Drive. */

  function ikonSumber(jenis) {
    if (jenis === 'drive') return SVG_NOTA;
    if (jenis === 'semua') return SVG_SEMUA;
    return SVG_FOLDER;
  }

  function sumberAktif() {
    for (var i = 0; i < sumberList.length; i += 1) {
      if (sumberList[i].id === state.sumber) return sumberList[i];
    }
    return null;
  }

  function gambarSumber() {
    var kotak = el('bm-sumber');
    if (!kotak) return;
    kotak.innerHTML = '';
    var jumlahLokal = 0;
    for (var j = 0; j < sumberList.length; j += 1) if (sumberList[j].jenis === 'lokal') jumlahLokal += 1;
    for (var i = 0; i < sumberList.length; i += 1) {
      var s = sumberList[i];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bm-chip' + (state.sumber === s.id ? ' aktif' : '');
      b.setAttribute('data-sumber', s.id);
      b.title = s.jalur ? s.jalur : (s.nama + ' (Google Drive)');
      var ikon = document.createElement('span');
      ikon.className = 'bm-ikon';
      ikon.innerHTML = ikonSumber(s.jenis);
      b.appendChild(ikon);
      var teks = document.createElement('span');
      teks.className = 'bm-teks';
      teks.textContent = s.nama + (s.jumlah ? ' (' + s.jumlah + ')' : '');
      b.appendChild(teks);
      b.addEventListener('click', function () {
        pilihSumber(this.getAttribute('data-sumber'));
      });
      /* Folder lokal boleh dilepas dari daftar; Drive tidak (diatur di server). */
      if (s.jenis === 'lokal' && jumlahLokal > 1) {
        var x = document.createElement('span');
        x.className = 'bm-hapus';
        x.textContent = '\u00d7';
        x.title = 'Lepaskan folder ini dari daftar';
        x.setAttribute('data-hapus', s.id);
        x.addEventListener('click', function (ev) {
          ev.stopPropagation();
          hapusSumber(this.getAttribute('data-hapus'));
        });
        b.appendChild(x);
      }
      kotak.appendChild(b);
    }
    kotak.classList.toggle('bm-sembunyi', !sumberList.length);
  }

  function pilihSumber(id) {
    if (!id || id === state.sumber) return;
    state.sumber = id;
    simpan(true);
    gambarSumber();
    muat(true);
  }

  async function muatSumber() {
    try {
      var res = await fetch('/api/musik/sumber');
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar folder gagal dibaca');
      sumberList = Array.isArray(data.sumber) ? data.sumber : [];
      infoDrive = data.drive || infoDrive;
    } catch (e) {
      sumberList = [];
      kabar('Daftar folder musik: ' + e.message, true);
    }
    var ada = false;
    for (var i = 0; i < sumberList.length; i += 1) if (sumberList[i].id === state.sumber) ada = true;
    if (!ada) {
      state.sumber = 'semua';
      simpan(true);
    }
    gambarSumber();
  }

  async function hapusSumber(id) {
    try {
      var res = await fetch('/api/musik/lokal/hapus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Folder tidak dapat dilepas');
      if (state.sumber === id) state.sumber = 'semua';
      await muatSumber();
      muat(false);
    } catch (e) {
      kabar(e.message, true);
    }
  }

  async function kirimFolder(jalur) {
    try {
      var res = await fetch('/api/musik/lokal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jalur: jalur })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Folder ditolak');
      await muatSumber();
      for (var i = 0; i < sumberList.length; i += 1) {
        if (sumberList[i].jalur === data.jalur) state.sumber = sumberList[i].id;
      }
      simpan(true);
      gambarSumber();
      muat(false);
      kabar((data.sudahAda ? 'Folder itu sudah terdaftar: ' : 'Folder ditambahkan: ') + data.jalur, false);
    } catch (e) {
      kabar(e.message, true);
    }
  }

  /* Memilih folder lagu dari komputer. Di aplikasi desktop memakai dialog
   * Explorer; di peramban biasa jatuh ke isian jalur. */
  async function tambahSumber() {
    if (window.bospDesktop && typeof window.bospDesktop.pilihFolderMusik === 'function') {
      try {
        var hasil = await window.bospDesktop.pilihFolderMusik();
        if (!hasil || hasil.ok === false) {
          if (!(hasil && hasil.batal)) kabar('Folder tidak dipilih: ' + ((hasil && hasil.error) || 'tidak diketahui'), true);
          return;
        }
        await kirimFolder(hasil.folder);
      } catch (e) {
        kabar('Folder tidak dapat dipilih: ' + e.message, true);
      }
      return;
    }
    var manual = window.prompt('Jalur folder musik (contoh: D:\\Lagu):', '');
    if (manual) await kirimFolder(manual);
  }

  function perbarui() {
    var jalan = Boolean(audio && !audio.paused && !audio.ended && audio.src);
    var tombol = el('bm-play');
    if (tombol) {
      tombol.innerHTML = ikon(jalan ? 'pause' : 'play');
      tombol.title = jalan ? 'Jeda' : 'Putar';
      tombol.setAttribute('aria-label', tombol.title);
    }
    var barJudul = el('bm-judul');
    if (barJudul) {
      barJudul.textContent = judulLagu();
      barJudul.title = state.nama || '';
    }
    var acak = el('bm-acak');
    if (acak) acak.classList.toggle('aktif', state.urut);
    var ulang = el('bm-ulang');
    if (ulang) {
      ulang.textContent = state.ulang === 'satu' ? 'Ulang: 1 lagu' : state.ulang === 'off' ? 'Ulang: mati' : 'Ulang: semua';
      ulang.classList.toggle('aktif', state.ulang !== 'off');
    }
    var vol = el('bm-vol');
    if (vol) vol.value = String(Math.round(Math.min(1, Math.max(0, state.volume)) * 100));
    var tb = el('btn-musik-topbar');
    if (tb) {
      tb.classList.toggle('bm-jalan', jalan);
      tb.setAttribute('aria-expanded', state.terbuka ? 'true' : 'false');
    }
  }

  function aturTerbuka(nilai) {
    state.terbuka = Boolean(nilai);
    var akar = el('bosp-musik');
    if (akar) akar.classList.toggle('bm-sembunyi', !state.terbuka);
    var tb = el('btn-musik-topbar');
    if (tb) tb.setAttribute('aria-expanded', state.terbuka ? 'true' : 'false');
    simpan(true);
    if (state.terbuka) {
      perbarui();
      waktu();
      if (!daftar.length) muat(false);
    }
  }

  /* ---------- daftar berkas ---------- */
  async function muat(manual) {
    if (memuat) return;
    memuat = true;
    try {
      if (manual) await muatSumber();
      /* Tombol "Muat ulang" memaksa pemindaian Drive yang baru; pemuatan biasa
       * memakai cache 10 menit di server supaya tidak memanggil Drive terus. */
      var kueri = '?sumber=' + encodeURIComponent(state.sumber || 'semua') + (manual ? '&segarkan=1' : '');
      var res = await fetch('/api/musik/daftar' + kueri);
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar musik gagal dibaca');
      daftar = Array.isArray(data.berkas) ? data.berkas : [];
      folder = String(data.folder || '');
      infoDrive = data.drive || null;
      if (data.terpotong && manual) kabar('Daftar lagu terpotong; hanya sebagian dipakai.', true);
      /* Daftar lagu tidak lagi ditampilkan di panel, jadi petunjuk folder
       * kosong dipindah ke baris pesan supaya tombol Folder tetap masuk akal. */
      if (manual && !daftar.length) {
        /* Pemasangan Drive bersifat PER KOMPUTER: kunci service account disimpan
         * terenkripsi di %APPDATA%\BOSP\data dan tidak pernah ikut installer.
         * Tanpa keterangan ini, laptop kedua terlihat "Drive-nya hilang". */
         /* Perangkat yang belum memasukkan kode aktivasi tidak akan pernah
          * mendapat lagu. Sejak 2026-12-10 kolom kodenya ada di popup
          * peringatan musik, jadi petunjuknya menunjuk ke sana. */
         var belumAktif = Boolean(infoDrive && infoDrive.terpasang === false);
         var sebab = infoDrive && infoDrive.galat ? (' Drive: ' + infoDrive.galat) : '';
         kabar(belumAktif
           ? 'Musik belum aktif di perangkat ini. Masukkan Kode Aktivasi di popup peringatan musik, lalu tekan Mengerti.' + sebab
           : 'Belum ada lagu. Taruh MP3/OGG/WAV di folder musik, atau pasang folder Drive.' + sebab, false);
      }
      if (state.nama && !daftar.some(function (b) { return b.nama === state.nama; })) {
        state.nama = '';
        state.posisi = 0;
        simpan(true);
      }
      if (state.nama && !(audio && audio.src)) pilih(state.nama, false, state.posisi);
    } catch (e) {
      if (manual) kabar('Musik: ' + e.message, true);
    } finally {
      memuat = false;
      perbarui();
      waktu();
    }
  }

  /* ---------- tutup dengan klik di luar (sama seperti popup lain) ---------- */
  function pasangTutupLuar() {
    if (sudahTutupLuar) return;
    sudahTutupLuar = true;
    /* Fase capture supaya klik tetap menutup walau ada handler lain yang
     * memanggil stopPropagation (banyak modul memakainya di dalam aplikasi). */
    document.addEventListener('mousedown', function (e) {
      if (!state.terbuka) return;
      var akar = el('bosp-musik');
      if (!akar || akar.classList.contains('bm-sembunyi')) return;
      var t = e.target;
      if (akar.contains(t)) return;
      var tb = el('btn-musik-topbar');
      if (tb && tb.contains(t)) return;      /* tombol topbar: biar dia yang menutup */
      aturTerbuka(false);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.terbuka) aturTerbuka(false);
    });
  }

  /* ---------- pintasan papan ketik ----------
   * Ctrl + Panah kiri/kanan  : lagu sebelumnya / berikutnya
   * Ctrl + Panah atas/bawah  : putar / jeda
   * Nonaktif saat fokus di kolom isian supaya tidak mengganggu pengetikan. */
  function sedangMengetik(t) {
    if (!t || !t.tagName) return false;
    var tag = t.tagName.toLowerCase();
    if (tag === 'textarea' || tag === 'select') return true;
    if (tag === 'input') {
      var jenis = String(t.type || 'text').toLowerCase();
      return jenis !== 'range' && jenis !== 'checkbox' && jenis !== 'radio' && jenis !== 'button';
    }
    return Boolean(t.isContentEditable);
  }

  function pasangPintasan() {
    if (sudahPintasan) return;
    sudahPintasan = true;
    document.addEventListener('keydown', function (e) {
      if (!e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      var arah = e.key;
      if (arah !== 'ArrowLeft' && arah !== 'ArrowRight' && arah !== 'ArrowUp' && arah !== 'ArrowDown') return;
      if (sedangMengetik(e.target)) return;
      /* Jangan menyerobot saat ada dialog/modal lain yang terbuka. */
      if (document.querySelector('.history-modal:not(.hidden), .account-settings-modal:not(.hidden)')) return;
      e.preventDefault();
      if (arah === 'ArrowLeft') { pindah(-1); return; }
      if (arah === 'ArrowRight') { pindah(1); return; }
      var a = siapkanAudio();
      if (a && !a.paused) { jeda(); return; }
      putar();
    });
  }

  /* ---------- pasang / lepas ---------- */
  function pasang() {
    baca();
    gaya();
    tombolTopbar();
    panel();
    if (sudahPasang) { aturTerbuka(state.terbuka); return; }
    sudahPasang = true;
    pasangTutupLuar();
    pasangPintasan();
    perbarui();
    waktu();
    aturTerbuka(state.terbuka);
    muatSumber();
    muat(false);
  }

  function lepas() {
    jeda();
    var akar = el('bosp-musik');
    if (akar) akar.classList.add('bm-sembunyi');
    var tb = el('btn-musik-topbar');
    if (tb) tb.classList.remove('bm-jalan');
    state.terbuka = false;
    simpan(true);
  }

  window.bospMusik = { pasang: pasang, lepas: lepas };
})();
