/* pemulihan-akun.js — halaman pemulihan akun lewat pintasan + tampilan baru
 * dialog "Lepas Ikatan Perangkat".
 *
 * Semua perubahan di berkas ini bersifat MENAMBAH: app.js tidak diubah samasekali.
 *   - dua tautan di kartu login disembunyikan lewat CSS
 *   - Ctrl + Shift + X membuka halaman pemulihan akun (memanggil tombol yang
 *     sudah terpasang di app.js, jadi alurnya tetap sama)
 *   - Ctrl + Shift + Z tetap milik dialog lepas ikatan (sudah ada di app.js)
 *   - tampilan dialog disesuaikan dengan desain pemilik memakai ikon
 *     gear.png dan gembok.png dari folder ref
 */
(function () {
  'use strict';

  var GALERI = '/ref-assets/';
  var gayaTerpasang = false;

  function pasangGaya() {
    if (gayaTerpasang || document.getElementById('bosp-pemulihan-css')) return;
    var css = ''
      /* dua pintu masuk lama tidak ditampilkan; halaman tetap bisa dibuka
       * lewat pintasan */
      + '#device-binding-reset-open,#pemulihan-akun-open,#forgot-email-link{display:none !important}'

      /* ---------- kartu dialog (padat, tanpa ruang kosong) ---------- */
      /* transform lama (translate -50%,-50%) harus dimatikan, kalau tidak kartu
       * tergeser setengah keluar layar; z-index harus di atas lapisan blur. */
      + '#device-binding-reset.device-binding-reset{position:fixed;left:0;top:0;right:0;bottom:0;margin:auto;width:min(620px,94vw);height:auto;max-height:92vh;'
      + 'transform:none !important;z-index:5000 !important;height:fit-content !important;min-height:0 !important;'
      + 'background:#fff;border:1px solid #e3ecf7;border-radius:18px;box-shadow:0 24px 60px rgba(12,34,64,.28);padding:0;overflow:auto}'
      + '#device-binding-reset.device-binding-reset:not(.hidden){display:block}'

      /* ---------- kepala ---------- */
      + '#device-binding-reset .dbk-head{position:relative;display:flex;align-items:center;gap:14px;padding:14px 18px 12px}'
      + '#device-binding-reset .dbk-head::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;'
      + 'background:linear-gradient(90deg,#2f6bff,#8b5cf6,#ec4899,#22c55e)}'
      /* emblem bawaan disembunyikan oleh aturan responsif lama; di sini harus tampil */
      + '#device-binding-reset .dbk-emblem{display:block !important;position:relative;flex:0 0 124px;width:124px;height:96px;margin:0}'
      + '#device-binding-reset .dbk-emblem > span{display:none !important}'
      + '#device-binding-reset .dbk-emblem img{position:absolute;object-fit:contain}'
      + '#device-binding-reset .dbk-emblem .dbk-img-gear{left:0;top:0;width:96px;height:96px;filter:drop-shadow(0 6px 10px rgba(18,60,120,.22))}'
      + '#device-binding-reset .dbk-emblem .dbk-img-gembok{left:50px;top:22px;width:74px;height:74px;filter:drop-shadow(0 8px 12px rgba(18,60,120,.24))}'
      /* garis pemisah tipis antara ikon dan judul, seperti gambar acuan */
      + '#device-binding-reset .dbk-titles{flex:1;min-width:0;text-align:left;border-left:1px solid #d7e3f2;padding-left:14px;padding-right:34px}'
      + '#device-binding-reset .dbk-titles h2{margin:0 0 3px;font-size:19px;line-height:1.2;font-weight:800;color:#0f2a4a}'
      + '#device-binding-reset .dbk-titles p{margin:0;font-size:11.5px;line-height:1.45;color:#4a5b70}'
      + '#device-binding-reset .dbk-close{position:absolute;right:12px;top:12px;width:30px;height:30px;border-radius:50%;'
      + 'display:grid;place-items:center;background:#fff;border:1px solid #e6eef9;color:#64748b;box-shadow:0 6px 14px rgba(12,34,64,.10);cursor:pointer}'
      + '#device-binding-reset .dbk-close:hover{color:#334155;background:#f8fbff}'
      + '#device-binding-reset .dbk-close svg{width:14px;height:14px}'

      /* ---------- isi ---------- */
      + '#device-binding-reset .dbk-body{padding:10px 18px 0;background:#fbfdff}'
      + '#device-binding-reset .dbk-field{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #e6eef9;border-radius:12px;'
      + 'padding:10px 12px;box-shadow:0 6px 16px rgba(12,34,64,.05)}'
      + '#device-binding-reset .dbk-field-main{flex:1;min-width:0}'
      + '#device-binding-reset .dbk-field label{display:block;font-size:12px;font-weight:800;color:#12325c;margin-bottom:5px}'
      /* ikon "Kode Pelepasan" yang disiapkan pemilik (folder ref), tanpa kotak biru */
      + '#device-binding-reset .dbk-ico{display:grid !important;place-items:center;flex:0 0 46px;width:46px;height:46px;margin:0;'
      + 'border-radius:0;background:none;box-shadow:none;border:0}'
      + '#device-binding-reset .dbk-ico img{width:100%;height:100%;object-fit:contain;display:block}'
      + '#device-binding-reset .dbk-ico svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'
      + '#device-binding-reset .dbk-input textarea{width:100%;box-sizing:border-box;min-height:40px;height:40px;padding:8px 11px;'
      + 'font:inherit;font-size:13px;line-height:1.5;color:#12325c;background:#fff;border:2px solid #e9b949;border-radius:10px;resize:none}'
      + '#device-binding-reset .dbk-input textarea::placeholder{color:#94a3b8}'
      + '#device-binding-reset .dbk-input textarea:focus{outline:none;border-color:#f0a500;box-shadow:0 0 0 3px rgba(240,165,0,.16)}'
      /* catatan kecil bawaan style.css dihapus sesuai permintaan pemilik */
      + '#device-binding-reset .dbk-field-main .dbk-input::after{content:none !important;display:none !important}'
      + '#device-binding-reset .device-binding-reset-message{margin:8px 0 0;font-size:12px}'

      /* ---------- kaki ---------- */
      + '#device-binding-reset .dbk-foot{display:flex;gap:10px;padding:10px 18px 12px;background:#fbfdff;border-top:1px solid #eef4fb}'
      + '#device-binding-reset .dbk-btn{border-radius:11px;font-weight:800;font-size:12.5px;padding:10px 14px;cursor:pointer;border:1px solid transparent}'
      + '#device-binding-reset .dbk-btn-ghost{flex:0 0 34%;background:#fff;color:#1d4ed8;border-color:#dbe6f6}'
      + '#device-binding-reset .dbk-btn-ghost:hover{background:#f4f8ff}'
      + '#device-binding-reset .dbk-btn-primary{flex:1;color:#fff;border:0;background:linear-gradient(90deg,#2f6bff,#9b3ff0);'
      + 'box-shadow:0 10px 22px rgba(86,63,232,.26)}'
      + '#device-binding-reset .dbk-btn-primary:hover{filter:brightness(1.05)}'
      + '#device-binding-reset .dbk-btn[disabled]{opacity:.65;cursor:default}'

      /* layar sempit: ikon mengecil supaya judul tetap terbaca */
      + '@media (max-width:600px){'
      + '#device-binding-reset.device-binding-reset{border-radius:16px}'
      + '#device-binding-reset .dbk-head{gap:10px;padding:12px 14px 10px}'
      + '#device-binding-reset .dbk-emblem{flex:0 0 96px;width:96px;height:78px}'
      + '#device-binding-reset .dbk-emblem .dbk-img-gear{width:76px;height:76px}'
      + '#device-binding-reset .dbk-emblem .dbk-img-gembok{left:40px;top:18px;width:58px;height:58px}'
      + '#device-binding-reset .dbk-titles h2{font-size:16.5px;margin-bottom:2px}'
      + '#device-binding-reset .dbk-titles p{font-size:11px}'
      + '#device-binding-reset .dbk-titles{padding-left:11px;padding-right:28px}'
      + '#device-binding-reset .dbk-body{padding:8px 14px 0}'
      + '#device-binding-reset .dbk-foot{padding:8px 14px 10px;gap:8px}'
      + '#device-binding-reset .dbk-btn{font-size:12px;padding:9px 10px}'
      + '}';
    var el = document.createElement('style');
    el.id = 'bosp-pemulihan-css';
    el.textContent = css;
    document.head.appendChild(el);
    gayaTerpasang = true;
  }

  /* Ganti lambang SVG bawaan dengan dua ikon yang disiapkan pemilik. */
  function pasangIkonDialog() {
    var dialog = document.getElementById('device-binding-reset');
    if (!dialog) return;
    /* ikon di kiri kolom kode memakai berkas "Ikon Kode Pelepasan.png" milik
     * pemilik (folder ref), bukan gembok bawaan HTML */
    var ico = dialog.querySelector('.dbk-ico');
    if (ico && !ico.querySelector('.dbk-img-kode')) {
      ico.innerHTML = '<img class="dbk-img-kode" src="' + GALERI
        + 'Ikon%20Kode%20Pelepasan.png" alt="Kode pelepasan" />';
    }
    var emblem = dialog.querySelector('.dbk-emblem');
    if (!emblem || emblem.querySelector('.dbk-img-gear')) return;
    var gear = document.createElement('img');
    gear.className = 'dbk-img-gear';
    gear.src = GALERI + 'gear.png';
    gear.alt = '';
    var gembok = document.createElement('img');
    gembok.className = 'dbk-img-gembok';
    gembok.src = GALERI + 'gembok.png';
    gembok.alt = '';
    emblem.appendChild(gear);
    emblem.appendChild(gembok);
    var deskripsi = document.getElementById('device-binding-reset-description');
    if (deskripsi) deskripsi.textContent = 'Masukan kode yang dibagikan admin dikolom bawah ini';
    var kode = document.getElementById('device-binding-reset-code');
    if (kode) kode.setAttribute('placeholder', 'Tempel kodenya disini');
  }

  /* Ctrl + Shift + X → halaman pemulihan akun.
   * Tombol #pemulihan-akun-open disembunyikan, tapi pendengarnya tetap ada di
   * app.js, jadi klik programatik menjalankan alur yang sama persis. */
  function pasangPintasan() {
    document.addEventListener('keydown', function (event) {
      if (!event.ctrlKey || !event.shiftKey || event.altKey) return;
      var tombol = String(event.key).toLowerCase();
      if (tombol !== 'x') return;
      event.preventDefault();
      var pemicu = document.getElementById('pemulihan-akun-open');
      if (pemicu) pemicu.click();
    });
  }

  function pasang() {
    pasangGaya();
    pasangIkonDialog();
    pasangPintasan();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pasang);
  } else {
    pasang();
  }
})();


