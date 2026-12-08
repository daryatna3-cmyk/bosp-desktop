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
 * Lagu dibaca dari %APPDATA%\BOSP\musik lewat server (lib/musik.js); halaman tidak
 * bisa membuka file:// karena contextIsolation aktif.
 */
(function () {
  'use strict';
  if (window.bospMusik) return;

  var KUNCI = 'bosp-musik-v2';
  var URUTAN_ULANG = ['semua', 'satu', 'off'];
  var IKON = '/ref-assets/Ikon%20Musik.png';

  var state = { terbuka: false, volume: 0.7, nama: '', urut: false, ulang: 'semua', posisi: 0 };
  var daftar = [];
  var folder = '';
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
      /* --- kerangka popup --- */
      '#bosp-musik{position:fixed;right:18px;bottom:18px;z-index:40;width:330px;max-width:calc(100vw - 36px);',
      'font-size:13px;line-height:1.4;color:#0d2b52;font-family:inherit}',
      '#bosp-musik.bm-sembunyi{display:none!important}',
      '#bosp-musik .bm-card{position:relative;border:3px solid #2f7fd8;border-radius:18px;padding:0;',
      'background:linear-gradient(180deg,#eef6ff 0%,#d6e8fd 55%,#c7ddfa 100%);',
      'box-shadow:0 20px 44px -14px rgba(9,45,95,.55),inset 0 2px 0 rgba(255,255,255,.95)}',
      /* bar judul */
      '#bosp-musik .bm-bar{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 12px;',
      'border-radius:14px 14px 0 0;background:linear-gradient(180deg,#5aa5f0 0%,#2a76d6 45%,#1257b4 100%);',
      'color:#fff;text-shadow:0 1px 2px rgba(0,20,60,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}',
      '#bosp-musik .bm-bar img.bm-logo{width:24px;height:24px;object-fit:contain;filter:drop-shadow(0 1px 1px rgba(0,20,60,.4))}',
      '#bosp-musik .bm-bar-judul{flex:1 1 auto;min-width:0;font-weight:700;font-size:13px;overflow:hidden;',
      'text-overflow:ellipsis;white-space:nowrap}',
      '#bosp-musik .bm-bar-btn{width:26px;height:22px;border-radius:7px;border:1px solid rgba(9,45,95,.55);',
      'cursor:pointer;font-size:14px;line-height:1;font-weight:700;color:#fff;padding:0;',
      'background:linear-gradient(180deg,#8fc4f7,#2a6fc9);box-shadow:inset 0 1px 0 rgba(255,255,255,.75)}',
      '#bosp-musik .bm-bar-btn:hover{filter:brightness(1.08)}',
      '#bosp-musik .bm-bar-btn.bm-tutup{background:linear-gradient(180deg,#ff8a80,#d32f2f);border-color:#8e1c1c}',
      /* isi */
      '#bosp-musik .bm-isi{padding:10px 11px 11px;display:flex;flex-direction:column;gap:9px}',
      '#bosp-musik .bm-waktu{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:700;color:#12539f}',
      '#bosp-musik .bm-rel{flex:1 1 auto;min-width:0;display:flex;align-items:center}',
      /* slider */
      '#bosp-musik input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:14px;background:transparent;outline:none;cursor:pointer;margin:0}',
      '#bosp-musik input[type=range]::-webkit-slider-runnable-track{height:9px;border-radius:6px;',
      'background:linear-gradient(180deg,#cfe3fa,#a9caf1);border:1px solid #7ba7dd;box-shadow:inset 0 1px 2px rgba(9,45,95,.25)}',
      '#bosp-musik input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-4px;',
      'border-radius:50%;border:1px solid #0d3f86;background:radial-gradient(circle at 35% 30%,#bfe0ff,#3f86d6 65%,#1559b8);',
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 1px 2px rgba(9,45,95,.45)}',
      '#bosp-musik #bm-vol{height:12px}',
      '#bosp-musik #bm-vol::-webkit-slider-runnable-track{height:7px}',
      '#bosp-musik #bm-vol::-webkit-slider-thumb{width:13px;height:13px;margin-top:-3px}',
      /* kendali */
      '#bosp-musik .bm-kendali{display:flex;align-items:center;gap:8px}',
      '#bosp-musik .bm-bulat{width:38px;height:38px;border-radius:50%;border:2px solid #0d3f86;cursor:pointer;padding:0;',
      'display:flex;align-items:center;justify-content:center;color:#fff;',
      'background:radial-gradient(circle at 34% 26%,#a9d6ff 0%,#4b93e6 48%,#14539f 100%);',
      'box-shadow:inset 0 2px 0 rgba(255,255,255,.85),0 3px 6px rgba(9,45,95,.35)}',
      '#bosp-musik .bm-bulat svg{width:18px;height:18px;filter:drop-shadow(0 1px 1px rgba(0,20,60,.5))}',
      '#bosp-musik .bm-bulat:hover{filter:brightness(1.08)}',
      '#bosp-musik .bm-bulat.bm-besar{width:50px;height:50px}',
      '#bosp-musik .bm-bulat.bm-besar svg{width:22px;height:22px}',
      '#bosp-musik .bm-pisah{width:1px;height:30px;background:rgba(18,83,159,.28);margin:0 2px}',
      '#bosp-musik .bm-pil{border:1px solid #7ba7dd;border-radius:9px;background:linear-gradient(180deg,#f4faff,#cfe3fa);',
      'color:#12539f;font-size:11px;font-weight:700;padding:5px 8px;cursor:pointer;white-space:nowrap}',
      '#bosp-musik .bm-pil:hover{filter:brightness(1.04)}',
      '#bosp-musik .bm-pil.aktif{background:linear-gradient(180deg,#5aa5f0,#1257b4);border-color:#0d3f86;color:#fff;',
      'text-shadow:0 1px 1px rgba(0,20,60,.4)}',
      /* baris bawah */
      '#bosp-musik .bm-bawah{display:flex;align-items:center;gap:7px}',
      '#bosp-musik .bm-vol-ikon{color:#12539f;display:flex;align-items:center}',
      '#bosp-musik .bm-vol-ikon svg{width:16px;height:16px}',
      '#bosp-musik .bm-tombol{border:1px solid #7ba7dd;border-radius:10px;padding:5px 10px;cursor:pointer;',
      'font-size:11px;font-weight:700;color:#0d3f86;background:linear-gradient(180deg,#ffffff,#d7e8fd);',
      'box-shadow:inset 0 1px 0 #fff;white-space:nowrap}',
      '#bosp-musik .bm-tombol:hover{filter:brightness(1.04)}',
      '#bosp-musik .bm-sembunyi{display:none!important}',
      '#bosp-musik .bm-kabar{margin:0;font-size:11px;line-height:1.35;color:#12539f;font-weight:600;',
      'padding:6px 8px;border:1px solid #9dc0ea;border-radius:9px;background:linear-gradient(180deg,#f4faff,#dbeafc)}',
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
      + '    <img class="bm-logo" src="' + IKON + '" alt="">'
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
      + '    <div class="bm-bawah">'
      + '      <span class="bm-vol-ikon" aria-hidden="true">' + ikon('suara') + '</span>'
      + '      <span class="bm-rel"><input type="range" id="bm-vol" min="0" max="100" step="1" value="70" aria-label="Volume"></span>'
      + '    </div>'
      + '    <div class="bm-kendali bm-bawah-aksi">'
      + '      <button type="button" class="bm-tombol" id="bm-folder" title="Buka folder musik di Explorer">Folder</button>'
      + '      <button type="button" class="bm-tombol" id="bm-muat" title="Baca ulang isi folder">Muat ulang</button>'
      + '    </div>'
      /* Pesan galat punya barisnya sendiri: dulu ia satu baris flex dengan
       * tombol Folder/Muat ulang sehingga teksnya membungkus 4 baris dan
       * tinggi panel ikut melar. */
      + '    <p class="bm-kabar bm-sembunyi" id="bm-kabar"></p>'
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
    el('bm-vol').addEventListener('input', function () {
      var nilai = Math.min(1, Math.max(0, Number(this.value) / 100));
      state.volume = nilai;
      siapkanAudio().volume = nilai;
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
    el('bm-folder').addEventListener('click', async function () {
      if (!(window.bospDesktop && typeof window.bospDesktop.bukaFolderMusik === 'function')) {
        kabar('Folder musik hanya bisa dibuka dari aplikasi desktop.', true);
        return;
      }
      try {
        var hasil = await window.bospDesktop.bukaFolderMusik();
        if (hasil && hasil.ok === false) kabar('Folder tidak dapat dibuka: ' + (hasil.error || 'tidak diketahui'), true);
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
      a.src = '/api/musik/berkas/' + encodeURIComponent(nama);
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
        kabar('Lagu tidak bisa diputar: ' + (e && e.message ? e.message : 'ditolak'), true);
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
  function judulLagu() {
    return state.nama ? state.nama.replace(/\.[^.]+$/, '') : 'Pemutar musik';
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
      var res = await fetch('/api/musik/daftar');
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Daftar musik gagal dibaca');
      daftar = Array.isArray(data.berkas) ? data.berkas : [];
      folder = String(data.folder || '');
      if (data.terpotong && manual) kabar('Folder berisi ' + (data.jumlah || '?') + ' berkas; hanya sebagian dipakai.', true);
      /* Daftar lagu tidak lagi ditampilkan di panel, jadi petunjuk folder
       * kosong dipindah ke baris pesan supaya tombol Folder tetap masuk akal. */
      if (manual && !daftar.length) {
        kabar('Belum ada lagu di folder musik. Klik Folder, taruh MP3/OGG/WAV di sana, lalu Muat ulang.', false);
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
