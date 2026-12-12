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

      /* baris Kode Aktivasi (arahan pemilik 2026-12-10): kolomnya pindah dari
       * Pengaturan Akun ke popup ini, supaya sekolah melihatnya di tempat yang
       * memang selalu dibuka, bukan di menu yang harus dicari. */
      '#bosp-peringatan-hak-cipta .hc-aktivasi{display:flex;align-items:center;gap:10px;margin-top:13px;',
      'padding:8px 12px;border-radius:14px;border:1px solid #b9d6f5;',
      'background:linear-gradient(180deg,#f4f9ff,#e6f0fd)}',
      '#bosp-peringatan-hak-cipta .hc-kunci{flex:0 0 auto;display:inline-flex;align-items:center;',
      'justify-content:center;color:#c9922a}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi label{flex:0 0 auto;font-size:13px;font-weight:800;color:#102a4c}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi input{flex:1 1 auto;min-width:0;height:34px;padding:0 11px;',
      'border-radius:9px;border:1.5px solid #2f8fe6;background:#fff;font-size:13px;color:#102a4c;',
      'text-transform:uppercase;letter-spacing:1.7px;font-variant-numeric:tabular-nums}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi input::placeholder{text-transform:none;letter-spacing:0;',
      'color:#8aa0ba;font-style:italic}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi input:focus{outline:0;box-shadow:0 0 0 3px rgba(47,143,230,.22)}',
      '/* pengganti kolom sesudah kode masuk: status, bukan kolom kosong */',
      '#bosp-peringatan-hak-cipta .hc-aktivasi-status{display:flex;align-items:center;gap:9px;margin-top:13px;',
      'padding:10px 14px;border-radius:14px;border:1px solid #f0cf8b;',
      'background:linear-gradient(180deg,#fff8e8,#fdeec9);color:#8a5a05;font-size:12.4px;font-weight:700;',
      'line-height:1.42}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi-status .hc-titik{flex:0 0 auto;width:9px;height:9px;border-radius:50%;',
      'background:#e8a20c;box-shadow:0 0 0 4px rgba(232,162,12,.18)}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi-status.hc-siap{border-color:#9fd6a8;',
      'background:linear-gradient(180deg,#f0fbf1,#dff3e2);color:#166534}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi-status.hc-siap .hc-titik{background:#22a244;',
      'box-shadow:0 0 0 4px rgba(34,162,68,.18)}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi-galat{margin:7px 2px 0;font-size:11.8px;color:#b91c1c;font-weight:700}',
      /* dipakai untuk menyembunyikan baris; nama kelas sendiri supaya tidak
       * bergantung pada .hidden milik style.css */
      '#bosp-peringatan-hak-cipta .hc-off{display:none!important}',

      /* layar sempit: ilustrasi di atas */
       '@media (max-width:560px){',
      '#bosp-peringatan-hak-cipta .hc-aktivasi{flex-wrap:wrap;gap:7px}',
      '#bosp-peringatan-hak-cipta .hc-aktivasi input{flex:1 1 100%}',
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
       /* Baris NPSN hanya dibuka untuk akun admin: akun sekolah sudah punya NPSN
        * di sesinya, jadi tidak perlu ditanyakan lagi. */
       + '    <div class="hc-aktivasi hc-off" id="hc-aktivasi-npsn">'
       + '      <span class="hc-kunci"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"'
       + '        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
       + '        <path d="M3 21h18"/><path d="M5 21V8l7-4 7 4v13"/><path d="M10 21v-5h4v5"/></svg></span>'
       + '      <label for="hc-npsn">NPSN Sekolah :</label>'
       + '      <input id="hc-npsn" type="text" maxlength="8" inputmode="numeric" autocomplete="off" spellcheck="false"'
       + '        placeholder="Contoh: 20233250">'
       + '    </div>'
       + '    <div class="hc-aktivasi" id="hc-aktivasi">'
       + '      <span class="hc-kunci"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"'
       + '        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
       + '        <circle cx="8" cy="8" r="4"/><path d="M11 11l9 9"/><path d="M17 17l2-2"/><path d="M14 14l2-2"/></svg></span>'
       + '      <label for="hc-kode">Kode Aktivasi :</label>'
       + '      <input id="hc-kode" type="text" maxlength="8" autocomplete="off" spellcheck="false"'
       + '        placeholder="Masukkan kode aktivasi di sini...">'
       + '    </div>'
       + '    <div class="hc-aktivasi-status hc-off" id="hc-aktivasi-status"></div>'
       + '    <p class="hc-aktivasi-galat hc-off" id="hc-aktivasi-galat"></p>'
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

  /* --------------------------------------------------- kode aktivasi perangkat
   * Satu kode 8 karakter dari Admin Kecamatan melakukan tiga hal: perangkat
   * terdaftar, token tersimpan, dan musik Drive siap. Kolomnya HANYA muncul
   * selama perangkat belum terdaftar; sesudah kode pertama masuk, kolom itu
   * diganti status supaya tidak ada yang mengira harus mengisi ulang.
   *
   * Akun admin tidak punya urusan ini, jadi kalau server menolak (401/403)
   * seluruh baris disembunyikan — bukan ditampilkan kosong. */
  function tampilkanKolom(akar, admin) {
    var baris = akar.querySelector('#hc-aktivasi');
    var status = akar.querySelector('#hc-aktivasi-status');
    var npsn = akar.querySelector('#hc-aktivasi-npsn');
    if (baris) baris.classList.remove('hc-off');
    if (status) status.classList.add('hc-off');
    /* Akun admin tidak punya NPSN sendiri, jadi NPSN sekolah pangkal kodenya
     * ditanyakan di sini — memakai kode yang sama, bukan pintu yang lain. */
    if (npsn) npsn.classList.toggle('hc-off', !admin);
  }

  function sembunyikanNpsn(akar) {
    var npsn = akar.querySelector('#hc-aktivasi-npsn');
    if (npsn) npsn.classList.add('hc-off');
  }

  function tampilkanStatus(akar, status) {
    var baris = akar.querySelector('#hc-aktivasi');
    var kotak = akar.querySelector('#hc-aktivasi-status');
    if (!baris || !kotak) return;
    baris.classList.add('hc-off');
    sembunyikanNpsn(akar);
    kotak.classList.remove('hc-off');
    kotak.classList.toggle('hc-siap', status === 'AKTIF');
    kotak.textContent = '';
    var titik = document.createElement('span');
    titik.className = 'hc-titik';
    var teks = document.createElement('span');
    /* Dua kalimat ini yang dibaca sekolah setelah kode masuk (arahan pemilik
     * 2026-12-12): AKTIF harus menyebut kode sudah masuk DAN perangkat aktif;
     * MENUNGGU cukup menyebut kode sudah masuk. */
    teks.textContent = status === 'AKTIF'
      ? 'Kode aktivasi sudah masuk dan perangkat ini sudah aktif.'
      : 'Kode aktivasi sudah masuk. Menunggu persetujuan.';
    kotak.appendChild(titik);
    kotak.appendChild(teks);
  }

  function pesanGalat(akar, teks) {
    var galat = akar.querySelector('#hc-aktivasi-galat');
    if (!galat) return;
    galat.textContent = teks || '';
    galat.classList.toggle('hc-off', !teks);
  }

  /* ------------------------------------------------------- keadaan perangkat
   *
   * Kenapa tidak lagi membaca langsung di dalam tampilkan(): membaca
   * /api/sinkron/status butuh perjalanan ke server (yang sekaligus menanyakan
   * keadaan ke Supabase). Kalau popup menunggu jawaban itu sambil menampilkan
   * kolom kode, sekolah yang perangkatnya SUDAH aktif sempat melihat kolom
   * kosong lebih dulu — persis kedipan yang dikeluhkan pemilik 2026-12-12.
   *
   * Sekarang: jawaban terakhir disimpan (ingatan + localStorage), dipakai
   * seketika saat popup dibuka, lalu diperbarui diam-diam di latar belakang.
   * Kalau belum pernah ada jawaban sama sekali, yang tampil "Memeriksa status
   * perangkat…" — bukan kolom kode yang mungkin salah.
   *
   * Keadaan milik akun ADMIN sengaja tidak disimpan: akun admin tidak terikat
   * perangkat (lib/ikatan-akun.js) dan tampilannya punya kolom NPSN sendiri, jadi
   * kalau akun sekolah memakai laptop yang sama, jawaban lama milik admin tidak
   * boleh sempat berkedip di layar sekolah. Membacanya juga tidak perlu jaringan
   * — rutenya lokal — sehingga tidak ada jeda yang perlu ditutup dengan simpanan. */
  var KUNCI_KEADAAN = 'bosp.peringatanHakCipta.keadaan';
  var keadaanTerakhir = bacaKeadaanTersimpan();
  var janjiKeadaan = null;

  function bacaKeadaanTersimpan() {
    try {
      var mentah = localStorage.getItem(KUNCI_KEADAAN);
      if (!mentah) return null;
      var isi = JSON.parse(mentah);
      if (!isi || typeof isi !== 'object') return null;
      if (isi.admin) return null;
      if (isi.jenis !== 'status' && isi.jenis !== 'kolom' && isi.jenis !== 'tanpa-akun') return null;
      if (isi.jenis === 'status' && isi.status !== 'MENUNGGU' && isi.status !== 'AKTIF') return null;
      return isi;
    } catch (_) { return null; }
  }

  function simpanKeadaan(isi) {
    keadaanTerakhir = isi;
    if (isi && isi.admin) return;   /* lihat catatan di atas */
    try { localStorage.setItem(KUNCI_KEADAAN, JSON.stringify(isi)); } catch (_) { /* mode privat */ }
  }

  function ambilKeadaan() {
    if (janjiKeadaan) return janjiKeadaan;
    janjiKeadaan = (async function () {
      try {
        var res = await fetch('/api/sinkron/status', { headers: { Accept: 'application/json' } });
        /* Belum ada sesi, atau peran yang tidak berurusan dengan perangkat:
         * tidak ada yang perlu diaktifkan di sini. */
        if (res.status === 401 || res.status === 403) return { jenis: 'tanpa-akun' };
        var d = await res.json();
        /* Akun admin memakai jalur yang SAMA dengan sekolah (kode 8 karakter →
         * menunggu persetujuan). Bedanya hanya satu kolom: NPSN sekolah pangkal
         * kodenya, karena akun admin tidak punya NPSN sendiri. `peran` dikirim
         * rute status supaya popup tahu kolom itu perlu dibuka atau tidak. */
        var admin = Boolean(d && d.peran === 'ADMIN');
        if (d && d.terdaftar && (d.status === 'MENUNGGU' || d.status === 'AKTIF')) {
          return { jenis: 'status', status: d.status, admin: admin };
        }
        /* Belum terdaftar, atau sudah dicabut: kolom dibuka lagi. */
        return { jenis: 'kolom', admin: admin };
      } catch (_) {
        /* Jaringan mati: jangan menebak, pakai jawaban terakhir yang tersimpan. */
        return null;
      } finally {
        janjiKeadaan = null;
      }
    })();
    return janjiKeadaan;
  }

  /* Dipanggil lebih awal — saat shell aplikasi siap — supaya saat popup muncul
   * jawabannya biasanya sudah ada di tangan, bukan baru mulai dijemput. */
  function siapkanKeadaan() {
    if (janjiKeadaan) return;
    ambilKeadaan().then(function (k) { if (k) simpanKeadaan(k); }).catch(function () { });
  }

  function tampilkanMemeriksa(akar) {
    var baris = akar.querySelector('#hc-aktivasi');
    var kotak = akar.querySelector('#hc-aktivasi-status');
    if (!baris || !kotak) return;
    baris.classList.add('hc-off');
    sembunyikanNpsn(akar);
    kotak.classList.remove('hc-off');
    kotak.classList.remove('hc-siap');
    kotak.textContent = 'Memeriksa status perangkat…';
  }

  function sembunyikanAktivasi(akar) {
    var baris = akar.querySelector('#hc-aktivasi');
    var kotak = akar.querySelector('#hc-aktivasi-status');
    if (baris) baris.classList.add('hc-off');
    sembunyikanNpsn(akar);
    if (kotak) kotak.classList.add('hc-off');
  }

  function terapkanKeadaan(akar, k) {
    if (!k) return;
    if (k.jenis === 'status') tampilkanStatus(akar, k.status);
    else if (k.jenis === 'tanpa-akun') sembunyikanAktivasi(akar);
    else tampilkanKolom(akar, k.admin);
  }

  async function bacaKeadaan(akar) {
    var baris = akar.querySelector('#hc-aktivasi');
    if (!baris) return;

    /* 1. Tampilkan apa yang sudah diketahui — tanpa menunggu jaringan. */
    if (keadaanTerakhir) terapkanKeadaan(akar, keadaanTerakhir);
    else tampilkanMemeriksa(akar);

    /* 2. Perbarui diam-diam; kalau berubah, tampilan ikut berubah. */
    var k = await ambilKeadaan();
    if (!k) {
      /* Tidak bisa menghubungi server: kalau belum ada jawaban tersimpan,
       * buka kolom kode supaya perangkat baru tetap punya jalan masuk. */
      if (!keadaanTerakhir) tampilkanKolom(akar);
      return;
    }
    simpanKeadaan(k);
    terapkanKeadaan(akar, k);
  }

  /* Mengembalikan { adaKode, ok }. Pemanggil memutuskan menutup atau tidak. */
  async function kirimKode(akar) {
    var input = akar.querySelector('#hc-kode');
    if (!input) return { adaKode: false, ok: true };
    var kode = String(input.value || '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '');
    /* Kolom NPSN hanya terbuka untuk akun admin. Kalau terlihat, NPSN wajib —
     * tanpa NPSN server tidak tahu kode ini pangkalnya sekolah mana. */
    var barisNpsn = akar.querySelector('#hc-aktivasi-npsn');
    var kolomNpsn = akar.querySelector('#hc-npsn');
    var perluNpsn = Boolean(barisNpsn && !barisNpsn.classList.contains('hc-off') && kolomNpsn);
    var npsn = perluNpsn ? String(kolomNpsn.value || '').replace(/\D/g, '') : '';
    if (!kode && !npsn) return { adaKode: false, ok: true };
    if (!kode) {
      pesanGalat(akar, 'Kode aktivasi wajib diisi.');
      return { adaKode: true, ok: false };
    }
    if (kode.length !== 8) {
      pesanGalat(akar, 'Kode aktivasi harus 8 karakter.');
      return { adaKode: true, ok: false };
    }
    if (perluNpsn && npsn.length < 6) {
      pesanGalat(akar, 'NPSN sekolah wajib diisi (6–12 angka).');
      return { adaKode: true, ok: false };
    }
    pesanGalat(akar, '');
    try {
      var isi = { kode: kode };
      if (perluNpsn) isi.npsn = npsn;
      var res = await fetch('/api/sinkron/aktifkan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(isi)
      });
      var d = {};
      try { d = await res.json(); } catch (_) { d = {}; }
      if (!res.ok) {
        pesanGalat(akar, d.error || d.alasan || 'Kode aktivasi belum bisa dipakai.');
        return { adaKode: true, ok: false };
      }
      input.value = '';
      var statusBaru = String(d.status || 'MENUNGGU');
      tampilkanStatus(akar, statusBaru);
      /* Simpan: buka popup berikutnya langsung menampilkan status ini. Hasil
       * aktivasi jalur admin tidak disimpan (lihat catatan KUNCI_KEADAAN). */
      simpanKeadaan({ jenis: 'status', status: statusBaru, admin: perluNpsn });
      return { adaKode: true, ok: true };
    } catch (e) {
      pesanGalat(akar, 'Tidak bisa menghubungi server: ' + ((e && e.message) || e));
      return { adaKode: true, ok: false };
    }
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

  function tampilkan(paksa) {
    if (sedangTampil) return false;
    if (!paksa && sudahDisembunyikan()) return false;

    pasangGaya();

    var akar = document.getElementById(ID_AKAR);
    if (!akar) {
      akar = buatKartu();
      document.body.appendChild(akar);

      var centang = akar.querySelector('#hc-jangan-ingatkan');
      /* Satu-satunya tombol penutup: "Mengerti". Tombol X dihapus atas
       * permintaan pemilik — ia selalu terpotong dan tidak diperlukan.
       *
       * "Mengerti" sekaligus mengirim kode aktivasi kalau kolomnya diisi, jadi
       * tidak perlu tombol tambahan di sampingnya. Kalau kode ditolak, popup
       * TIDAK ditutup supaya pesan galatnya terbaca. */
      akar.querySelector('.hc-ok').addEventListener('click', async function () {
        var tombol = akar.querySelector('.hc-ok');
        if (tombol) tombol.disabled = true;
        var hasil = await kirimKode(akar);
        if (tombol) tombol.disabled = false;
        /* Ada kode yang dikirim: biarkan popup terbuka. Berhasil → status
         * "menunggu persetujuan" tampil menggantikan kolom; gagal → galatnya
         * terbaca. Menutup hanya berlaku kalau kolomnya memang kosong. */
        if (hasil.adaKode) return;
        tutup(akar, centang);
      });

      /* Kolom NPSN (admin) hanya menerima angka. */
      var npsnInput = akar.querySelector('#hc-npsn');
      if (npsnInput) {
        npsnInput.addEventListener('input', function () {
          npsnInput.value = npsnInput.value.replace(/\D/g, '').slice(0, 12);
          pesanGalat(akar, '');
        });
        npsnInput.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          akar.querySelector('#hc-kode').focus();
        });
      }
      /* Enter di kolom kode = menekan "Mengerti". */
      var kodeInput = akar.querySelector('#hc-kode');
      if (kodeInput) {
        kodeInput.addEventListener('input', function () {
          kodeInput.value = kodeInput.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8);
          pesanGalat(akar, '');
        });
        kodeInput.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          akar.querySelector('.hc-ok').click();
        });
      }
      /* Klik latar gelap juga menutup — tanpa menyimpan centang, karena
       * menutup bukan berarti "jangan ingatkan lagi". */
      akar.addEventListener('click', function (e) {
        if (e.target === akar) tutup(akar, null);
      });
    }

    akar.classList.remove('hc-sembunyi');
    sedangTampil = true;
    document.addEventListener('keydown', onEscape, true);

    /* Keadaan aktivasi dibaca setiap popup dibuka, bukan sekali saat modul
     * dimuat: status bisa berubah di server (MENUNGGU → AKTIF). */
    bacaKeadaan(akar);

    var tombol = akar.querySelector('.hc-ok');
    if (tombol) { try { tombol.focus({ preventScroll: true }); } catch (_) { tombol.focus(); } }
    return true;
  }

  /* ------------------------------------------------------------- pemasangan */
  /* Penanda "Jangan ingatkan lagi" hanya membungkam PERINGATAN HAK CIPTA.
   * Ia tidak boleh mengunci sekolah yang belum pernah memasukkan kode
   * aktivasi: kolom kodenya hanya ada di popup ini, jadi kalau popup-nya
   * hilang sama sekali, perangkat itu tidak akan pernah bisa dipakai —
   * kirim data dan musik ikut mati tanpa jalan keluar. */
  async function tampilkanBilaPerlu() {
    if (!sudahDisembunyikan()) { tampilkan(); return; }
    /* Memakai hasil jemputan yang sama dengan popup — satu permintaan, bukan dua. */
    var k = await ambilKeadaan();
    if (!k) return;                       /* tanpa jaringan: hormati penanda */
    simpanKeadaan(k);
    if (k.jenis === 'kolom') tampilkan(true);   /* perangkat belum terdaftar */
  }

  /* ------------------------------------------------------------- pintasan
   * Ctrl+Shift+A memunculkan kembali popup ini setelah ditutup.
   *
   * Kenapa berlaku juga saat "Jangan ingatkan lagi" dicentang: popup ini
   * satu-satunya pintu memasukkan kode aktivasi, jadi tanpa jalan kembali,
   * perangkat yang belum terdaftar tidak punya cara mengisinya.
   *
   * Kenapa Ctrl+Shift+A: pintasan aplikasi yang sudah terpakai adalah
   * Ctrl+Shift+U (cek pembaruan), Ctrl+Shift+M (perkecil jendela),
   * Ctrl+Shift+F (perbesar), Ctrl+P (pratinjau cetak), F5, F11, dan
   * Ctrl+Shift+I (alat pengembang). Huruf A masih bebas. */
  function onPintasan(e) {
    if (!e || !(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey) return;
    if (String(e.key || '').toLowerCase() !== 'a') return;
    e.preventDefault();
    tampilkan(true);
  }

  function pasang() {
    if (sudahDipasang) { tampilkanBilaPerlu(); return; }
    sudahDipasang = true;

    /* Dipasang di fase capture: kolom kode, tombol, dan input lain tidak bisa
     * menelannya lebih dulu. */
    document.addEventListener('keydown', onPintasan, true);

    /* Muncul setelah shell aplikasi siap, bukan di layar masuk.
     * Keadaan perangkat dijemput LEBIH DULU: saat popup muncul, jawabannya
     * biasanya sudah ada sehingga status tampil tanpa jeda. */
    window.addEventListener('bosp:login-ready', function () {
      siapkanKeadaan();
      tampilkanBilaPerlu();
    });

    /* Kalau modul ini dimuat setelah sesi sudah siap (mis. skrip disuntik
     * belakangan), event di atas tidak akan pernah datang lagi. Patokannya
     * #app-shell yang sudah tidak .hidden — bukan layar masuk. */
    var shell = document.getElementById('app-shell');
    if (shell && !shell.classList.contains('hidden')) {
      siapkanKeadaan();
      tampilkanBilaPerlu();
    }
  }

  function lepas() {
    var akar = document.getElementById(ID_AKAR);
    if (akar && !akar.classList.contains('hc-sembunyi')) {
      akar.classList.add('hc-sembunyi');
    }
    sedangTampil = false;
    document.removeEventListener('keydown', onEscape, true);
    /* Keluar akun: buang jawaban tersimpan. Satu instalasi satu akun, tapi
     * kalau admin masuk lalu keluar lagi, status sekolah sebelumnya tidak boleh
     * terbawa ke akun berikutnya. */
    keadaanTerakhir = null;
    try { localStorage.removeItem(KUNCI_KEADAAN); } catch (_) { }
  }

  window.bospPeringatan = {
    pasang: pasang,
    tampilkan: tampilkan,
    /* buka tanpa peduli penanda "jangan ingatkan lagi" — dipakai kalau ada
     * tempat lain yang perlu menawarkan kolom kode aktivasi */
    buka: function () { return tampilkan(true); },
    lepas: lepas,
    /* untuk pengujian / pengaturan: paksa muncul lagi */
    lupakan: function () {
      try { localStorage.removeItem(KUNCI_SIMPAN); } catch (_) { }
    },
    disembunyikan: sudahDisembunyikan,
    /* pintasan untuk membuka popup ini lagi setelah ditutup */
    pintasan: 'Ctrl+Shift+A'
  };
})();
