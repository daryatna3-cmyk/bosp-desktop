/* ============================================================================
 * PERINGATAN HAK CIPTA LAGU — popup saat aplikasi dibuka / setelah masuk.
 *
 * Kenapa dibuat modul sendiri (bukan di index.html / style.css):
 *   public/index.html dan public/style.css masuk ZONA BEKU. Semua elemen dan
 *   gayanya dibuat dari berkas ini, mengikuti pola musik-ui.js.
 *
 * Kapan muncul:
 *   - setiap aplikasi dibuka dan sesi siap (event 'bosp:login-ready'), dan
 *   - setiap kali pengguna masuk.
 *   Kalau kotak "Jangan ingatkan lagi" dicentang, penanda disimpan di
 *   localStorage dan popup tidak muncul lagi di perangkat ini.
 *
 * Catatan: penanda disimpan per perangkat, bukan per akun. Alasannya satu
 * instalasi hanya untuk satu akun sekolah (lihat ikatan-akun di server.js),
 * jadi "per perangkat" dan "per akun" sama saja di sini.
 * ========================================================================= */
(function () {
  'use strict';

  if (window.bospPeringatan) return;   /* jangan pasang dua kali */

  var KUNCI_SIMPAN = 'bosp.peringatanHakCipta.tutup';
  var GAMBAR = 'assets/peringatan-musik-3d.png';
  /* Ikon segitiga dari pemilik (sample/ref/Ikon Peringatan Segitiga Mengilap.png,
   * aslinya 1312x1199 = 1,29 MB) diperkecil ke tinggi 72px di public/assets. */
  var IKON_SEGITIGA = 'assets/peringatan-segitiga.png';
  var ID_AKAR = 'bosp-peringatan-hak-cipta';
  var ID_GAYA = 'bosp-peringatan-gaya';

  var sudahDipasang = false;
  var sedangTampil = false;

  function sudahDisembunyikan() {
    try { return localStorage.getItem(KUNCI_SIMPAN) === '1'; } catch (_) { return false; }
  }

  function tandaiDisembunyikan() {
    try { localStorage.setItem(KUNCI_SIMPAN, '1'); } catch (_) { /* mode privat */ }
  }

  /* ------------------------------------------------------------------ gaya */
  function pasangGaya() {
    if (document.getElementById(ID_GAYA)) return;
    var s = document.createElement('style');
    s.id = ID_GAYA;
    s.textContent = [
      /* lapisan gelap + blur, seperti acuan gambar */
      '#bosp-peringatan-hak-cipta{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;',
      'justify-content:center;padding:24px;box-sizing:border-box;',
      'background:rgba(9,20,38,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}',
      '#bosp-peringatan-hak-cipta.hc-sembunyi{display:none}',
      '#bosp-peringatan-hak-cipta *{box-sizing:border-box}',

      /* kartu: bingkai biru tebal mengilap + permukaan es */
      /* display:flex + overflow pada .hc-dalam, BUKAN pada .hc-kartu: kalau
       * .hc-kartu yang overflow:auto, tombol tutup yang menempel keluar bingkai
       * (top/right negatif) ikut terpotong — itu yang terjadi sebelumnya. */
      '#bosp-peringatan-hak-cipta .hc-kartu{position:relative;display:flex;width:min(600px,100%);',
      'max-height:calc(100vh - 40px);border-radius:24px;padding:3px;',
      'background:linear-gradient(160deg,#5fc2ff 0%,#2f8fe6 38%,#1360c4 100%);',
      'box-shadow:0 22px 50px rgba(5,25,60,.52),0 0 0 1px rgba(255,255,255,.35) inset}',

      '#bosp-peringatan-hak-cipta .hc-dalam{position:relative;width:100%;overflow:auto;border-radius:21px;',
      'padding:18px 20px 14px;',
      'background:radial-gradient(120% 150% at 15% 0%,#ffffff 0%,#eef6ff 46%,#dceafb 100%);',
      'box-shadow:0 -2px 0 rgba(255,255,255,.9) inset}',

      /* Tombol X dihapus. Dulu ia menempel keluar bingkai (top/right negatif) dan
       * tetap terpotong walau guliran sudah dipindah. Menutup lewat "Mengerti",
       * Esc, atau klik latar sudah cukup — jadi tidak ada yang perlu dipotong. */

      /* dua kolom: ilustrasi kiri, teks kanan */
      '#bosp-peringatan-hak-cipta .hc-isi{display:flex;gap:16px;align-items:center}',
      '#bosp-peringatan-hak-cipta .hc-gambar{flex:0 0 34%;max-width:168px;position:relative;',
      'display:flex;align-items:center;justify-content:center}',
      /* panggung cahaya biru di bawah ikon */
      '#bosp-peringatan-hak-cipta .hc-gambar::after{content:"";position:absolute;bottom:6%;left:8%;right:8%;height:16%;',
      'border-radius:50%;background:radial-gradient(50% 50% at 50% 50%,rgba(60,150,255,.55),rgba(60,150,255,0) 70%);',
      'filter:blur(2px)}',
      '#bosp-peringatan-hak-cipta .hc-gambar img{position:relative;z-index:1;width:100%;height:auto;',
      'object-fit:contain;filter:drop-shadow(0 14px 22px rgba(9,52,120,.28))}',

      '#bosp-peringatan-hak-cipta .hc-teks{flex:1 1 auto;min-width:0}',

      /* lencana merah "Peringatan" */
      '#bosp-peringatan-hak-cipta .hc-lencana{display:inline-flex;align-items:center;gap:7px;',
      'padding:6px 16px 6px 10px;border-radius:999px;font-weight:800;font-size:14px;color:#fff;',
      'background:linear-gradient(165deg,#ff5a5a 0%,#e02323 55%,#c31313 100%);',
      'box-shadow:0 6px 14px rgba(200,25,25,.32),0 1px 0 rgba(255,255,255,.5) inset}',
      /* ikon segitiga dari pemilik menggantikan kotak putih bertanda seru */
      '#bosp-peringatan-hak-cipta .hc-lencana .hc-segitiga{display:block;height:20px;width:auto;',
      'object-fit:contain;flex:0 0 auto;',
      'filter:drop-shadow(0 2px 3px rgba(90,10,10,.45))}',

      '#bosp-peringatan-hak-cipta h2{margin:10px 0 7px;font-size:19.5px;line-height:1.24;font-weight:800;',
      'color:#102a4c;letter-spacing:-.2px}',
      '#bosp-peringatan-hak-cipta h2 .hc-merah{color:#e02323}',

      '#bosp-peringatan-hak-cipta .hc-uraian{margin:0 0 12px;font-size:12.6px;line-height:1.58;color:#22364f}',
      '#bosp-peringatan-hak-cipta .hc-uraian .hc-biru{color:#1360c4;font-weight:700}',

      /* strip info */
      '#bosp-peringatan-hak-cipta .hc-info{display:flex;align-items:center;gap:9px;padding:8px 12px;',
      'border-radius:12px;border:1px solid #b9d6f5;background:linear-gradient(180deg,#f2f8ff,#e3eefc);',
      'color:#1b3f6b;font-size:12px;font-style:italic;line-height:1.42}',
      '#bosp-peringatan-hak-cipta .hc-info .hc-bulat{flex:0 0 auto;width:20px;height:20px;border-radius:50%;',
      'display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:12px;',
      'color:#fff;background:linear-gradient(165deg,#4aa3ff,#1360c4)}',

      /* baris bawah: centang + tombol */
      '#bosp-peringatan-hak-cipta .hc-bawah{margin-top:13px;display:flex;align-items:center;justify-content:space-between;',
      'gap:12px;flex-wrap:wrap}',
      '#bosp-peringatan-hak-cipta .hc-ingat{display:inline-flex;align-items:center;gap:8px;cursor:pointer;',
      'font-size:12.5px;color:#33507a;user-select:none}',
      '#bosp-peringatan-hak-cipta .hc-ingat input{width:15px;height:15px;accent-color:#1c74dd;cursor:pointer;margin:0}',
      '#bosp-peringatan-hak-cipta .hc-aksi{display:flex;align-items:center;gap:10px;flex:1 1 200px;justify-content:flex-end}',
      '#bosp-peringatan-hak-cipta .hc-garis{flex:1 1 auto;max-width:48px;height:2px;border-radius:2px;',
      'background:linear-gradient(90deg,rgba(140,175,215,0),#9db8d8)}',
      '#bosp-peringatan-hak-cipta .hc-garis.kiri{background:linear-gradient(90deg,#9db8d8,rgba(140,175,215,0))}',

      '#bosp-peringatan-hak-cipta .hc-ok{display:inline-flex;align-items:center;gap:8px;padding:10px 24px;',
      'border:0;border-radius:999px;cursor:pointer;font-size:14.5px;font-weight:800;color:#fff;',
      'background:linear-gradient(165deg,#4aa3ff 0%,#1c74dd 48%,#0e4fb0 100%);',
      'box-shadow:0 9px 18px rgba(14,79,176,.38),0 1px 0 rgba(255,255,255,.55) inset}',
      '#bosp-peringatan-hak-cipta .hc-ok:hover{filter:brightness(1.07)}',
      '#bosp-peringatan-hak-cipta .hc-ok:active{transform:translateY(1px)}',
      '#bosp-peringatan-hak-cipta .hc-ok:focus-visible{outline:3px solid #7fc0ff;outline-offset:3px}',
      '#bosp-peringatan-hak-cipta .hc-ok .hc-centang{display:inline-flex;align-items:center;justify-content:center;',
      'width:18px;height:18px;border-radius:50%;background:#fff;color:#1360c4;font-size:12px;font-weight:900}',

      /* layar sempit: ilustrasi di atas */
      '@media (max-width:560px){',
      '#bosp-peringatan-hak-cipta{padding:14px}',
      '#bosp-peringatan-hak-cipta .hc-isi{flex-direction:column;gap:8px}',
      '#bosp-peringatan-hak-cipta .hc-gambar{flex:0 0 auto;max-width:124px}',
      '#bosp-peringatan-hak-cipta h2{font-size:17px}',
      '#bosp-peringatan-hak-cipta .hc-dalam{padding:16px 14px 12px}',
      '#bosp-peringatan-hak-cipta .hc-aksi{justify-content:center}',
      '}',

      '@media print{#bosp-peringatan-hak-cipta{display:none!important}}',
    ].join('');
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- markup */
  function buatKartu() {
    var akar = document.createElement('div');
    akar.id = ID_AKAR;
    akar.className = 'hc-sembunyi';
    akar.setAttribute('role', 'dialog');
    akar.setAttribute('aria-modal', 'true');
    akar.setAttribute('aria-labelledby', 'hc-judul');

    akar.innerHTML =
      '<div class="hc-kartu">'
      + '  <div class="hc-dalam">'
      + '    <div class="hc-isi">'
      + '      <div class="hc-gambar"><img src="' + GAMBAR + '" alt=""></div>'
      + '      <div class="hc-teks">'
      + '        <span class="hc-lencana"><img class="hc-segitiga" src="' + IKON_SEGITIGA + '" alt="">Peringatan</span>'
      + '        <h2 id="hc-judul">Dilarang Memublikasikan <span class="hc-merah">Semua Lagu</span> di Aplikasi Ini!</h2>'
      + '        <p class="hc-uraian">Seluruh lagu yang tersedia di aplikasi ini merupakan konten '
      + '          <span class="hc-biru">berhak cipta</span>, sehingga tidak diperbolehkan untuk diperbanyak, '
      + '          disebarluaskan, atau dipublikasikan ke media lain tanpa izin resmi dari pemegang hak cipta.</p>'
      + '        <div class="hc-info"><span class="hc-bulat">i</span>'
      + '          <span>Mari gunakan aplikasi ini secara bijak dan sesuai dengan ketentuan yang berlaku.</span></div>'
      + '      </div>'
      + '    </div>'
      + '    <div class="hc-bawah">'
      + '      <label class="hc-ingat"><input type="checkbox" id="hc-jangan-ingatkan"> Jangan ingatkan lagi</label>'
      + '      <span class="hc-aksi">'
      + '        <span class="hc-garis kiri"></span>'
      + '        <button type="button" class="hc-ok"><span class="hc-centang">&#10003;</span>Mengerti</button>'
      + '        <span class="hc-garis"></span>'
      + '      </span>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    return akar;
  }

  /* -------------------------------------------------------------- kendali */
  function tutup(akar, centang) {
    if (centang && centang.checked) tandaiDisembunyikan();
    akar.classList.add('hc-sembunyi');
    sedangTampil = false;
    document.removeEventListener('keydown', onEscape, true);
  }

  function onEscape(e) {
    if (e.key !== 'Escape') return;
    var akar = document.getElementById(ID_AKAR);
    if (!akar || akar.classList.contains('hc-sembunyi')) return;
    var centang = document.getElementById('hc-jangan-ingatkan');
    tutup(akar, centang);
  }

  function tampilkan() {
    if (sedangTampil) return false;
    if (sudahDisembunyikan()) return false;

    pasangGaya();

    var akar = document.getElementById(ID_AKAR);
    if (!akar) {
      akar = buatKartu();
      document.body.appendChild(akar);

      var centang = akar.querySelector('#hc-jangan-ingatkan');
      /* Satu-satunya tombol penutup: "Mengerti". Tombol X dihapus atas
       * permintaan pemilik — ia selalu terpotong dan tidak diperlukan. */
      akar.querySelector('.hc-ok').addEventListener('click', function () { tutup(akar, centang); });
      /* Klik latar gelap juga menutup — tanpa menyimpan centang, karena
       * menutup bukan berarti "jangan ingatkan lagi". */
      akar.addEventListener('click', function (e) {
        if (e.target === akar) tutup(akar, null);
      });
    }

    akar.classList.remove('hc-sembunyi');
    sedangTampil = true;
    document.addEventListener('keydown', onEscape, true);

    var tombol = akar.querySelector('.hc-ok');
    if (tombol) { try { tombol.focus({ preventScroll: true }); } catch (_) { tombol.focus(); } }
    return true;
  }

  /* ------------------------------------------------------------- pemasangan */
  function pasang() {
    if (sudahDipasang) { tampilkan(); return; }
    sudahDipasang = true;

    /* Muncul setelah shell aplikasi siap, bukan di layar masuk. */
    window.addEventListener('bosp:login-ready', function () { tampilkan(); });

    /* Kalau modul ini dimuat setelah sesi sudah siap (mis. skrip disuntik
     * belakangan), event di atas tidak akan pernah datang lagi. Patokannya
     * #app-shell yang sudah tidak .hidden — bukan layar masuk. */
    var shell = document.getElementById('app-shell');
    if (shell && !shell.classList.contains('hidden')) tampilkan();
  }

  function lepas() {
    var akar = document.getElementById(ID_AKAR);
    if (akar && !akar.classList.contains('hc-sembunyi')) {
      akar.classList.add('hc-sembunyi');
    }
    sedangTampil = false;
    document.removeEventListener('keydown', onEscape, true);
  }

  window.bospPeringatan = {
    pasang: pasang,
    tampilkan: tampilkan,
    lepas: lepas,
    /* untuk pengujian / pengaturan: paksa muncul lagi */
    lupakan: function () {
      try { localStorage.removeItem(KUNCI_SIMPAN); } catch (_) { }
    },
    disembunyikan: sudahDisembunyikan
  };
})();
