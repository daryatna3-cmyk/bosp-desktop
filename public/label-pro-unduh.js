'use strict';

/*
 * Penanda "PRO" + KUNCI pada dua kotak unduh di tab UNDUH.
 *
 * Kenapa berkas terpisah: index.html dan style.css tidak diubah untuk urusan tampilan
 * tambahan (pola yang sama dengan arkas-folder.js dan pemulihan-akun.js). Berkas ini
 * hanya menyisipkan <style> + lencana ke dalam kartu yang sudah ada.
 *
 * Riwayat permintaan pemilik:
 *   2026-12-01 (pertama) : tab PERSEDIAAN/SPPD dibuka untuk akun FREE, pembatas PRO
 *                          dipindah ke unduhan template.
 *   2026-12-01 (revisi)  : penandanya cukup teks "PRO" warna kuning emas, di pojok
 *                          kanan atas tiap kotak, dimiringkan 45 derajat berlawanan
 *                          arah jarum jam.
 *   2026-12-02           : teks PRO terlalu mepet ke pojok -> digeser masuk. Tombol
 *                          unduh di kedua kartu itu DIKUNCI untuk akun FREE dan
 *                          terbuka sendiri begitu akun jadi PRO.
 */

(function pasangLabelProUnduh() {
  const PENANDA = 'bosp-label-pro-unduh';
  const KELAS = 'pro-badge-unduh';
  const TEKS = 'PRO';
  const TOMBOL = ['dl-full', 'dl-persediaan'];
  // Kunci hanya dipasang sekali per tombol, dan dilepas lagi saat status jadi PRO.
  const TANDA_KUNCI = 'data-pro-terkunci';

  function sisipkanGaya() {
    if (document.getElementById(PENANDA)) return;
    const gaya = document.createElement('style');
    gaya.id = PENANDA;
    gaya.textContent = [
      // Kartu harus jadi acuan posisi supaya penanda bisa menempel di pojoknya.
      '.dl-card{position:relative;overflow:hidden;}',
      '.' + KELAS + '{',
      /* Dulu top:10px right:10px. Karena teksnya diputar -45 derajat, sudut atasnya
       * tetap menyentuh pojok kartu sehingga terlihat menempel. Sekarang digeser
       * masuk (22px) dan diberi bantalan sendiri supaya terbaca sebagai lencana,
       * bukan sebagai tulisan yang terpotong. */
      '  position:absolute;top:22px;right:22px;',
      '  transform:rotate(-45deg);transform-origin:center;',
      '  font-size:13px;font-weight:800;letter-spacing:.16em;',
      '  padding:3px 10px 3px 12px;border-radius:999px;',
      '  background:linear-gradient(180deg,rgba(255,244,205,.92),rgba(255,232,163,.92));',
      '  color:#a97a08;',
      '  text-shadow:0 1px 0 #fff8e1;',
      '  box-shadow:0 1px 0 rgba(255,255,255,.85) inset,0 1px 4px rgba(150,110,10,.22);',
      '  pointer-events:none;user-select:none;',
      '  line-height:1;',
      '}',
      '@media (max-width:520px){.' + KELAS + '{font-size:11px;top:14px;right:14px;padding:2px 8px 2px 9px;}}',
      /* Keadaan terkunci: tombol tetap bisa ditekan, tetapi jelas belum aktif. */
      '.dl-card .btn-green[' + TANDA_KUNCI + ']{filter:grayscale(.6);opacity:.9}'
    ].join('');
    document.head.appendChild(gaya);
  }

  /** Apakah akun ini punya PRO. Satu sumber: window.bospPro milik app.js. */
  function proAktif() {
    try {
      return Boolean(window.bospPro && window.bospPro.aktif());
    } catch (_) { return false; }
  }

  /** Menandai kedua tombol unduh sesuai status PRO terbaru. */
  function terapkanKunci() {
    const boleh = proAktif();
    TOMBOL.forEach(function (id) {
      const tombol = document.getElementById(id);
      if (!tombol) return;
      if (boleh) {
        tombol.removeAttribute(TANDA_KUNCI);
        tombol.removeAttribute('aria-disabled');
        if (tombol.dataset.judulAsli) {
          tombol.textContent = tombol.dataset.judulAsli;
          delete tombol.dataset.judulAsli;
        }
        return;
      }
      tombol.setAttribute(TANDA_KUNCI, '1');
      tombol.setAttribute('aria-disabled', 'true');
      // Judul asli disimpan supaya bisa dipulihkan tanpa menebak teksnya.
      if (!tombol.dataset.judulAsli) tombol.dataset.judulAsli = tombol.textContent.trim();
      tombol.textContent = tombol.dataset.judulAsli + ' · PRO';
    });
  }

  /* Klik pada tombol terkunci: jangan mengunduh, buka halaman paket PRO. Ditangkap
   * pada fase CAPTURE supaya pendengar milik app.js (yang mengunduh berkas) tidak
   * sempat berjalan. */
  function jagaKlik(e) {
    const tombol = e.target.closest('#' + TOMBOL[0] + ',#' + TOMBOL[1]);
    if (!tombol || !tombol.hasAttribute(TANDA_KUNCI)) return;
    if (proAktif()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    let pesan = 'Unduhan ini khusus paket PRO.';
    try {
      if (window.bospPro && typeof window.bospPro.pesan === 'function') pesan = window.bospPro.pesan();
    } catch (_) { /* pakai pesan bawaan */ }
    if (window.APP && typeof window.APP.toast === 'function') window.APP.toast(pesan, true);
    try { if (window.bospPro) window.bospPro.minta(); } catch (_) { /* abaikan */ }
  }

  function pasang() {
    sisipkanGaya();
    TOMBOL.forEach(function (id) {
      const tombol = document.getElementById(id);
      if (!tombol) return;
      const kartu = tombol.closest('.sum-card');
      if (!kartu) return;
      // Jangan menumpuk kalau fungsi ini jalan lebih dari sekali.
      if (!kartu.querySelector('.' + KELAS)) {
        const lencana = document.createElement('span');
        lencana.className = KELAS;
        lencana.textContent = TEKS;
        lencana.setAttribute('aria-hidden', 'true');
        kartu.insertBefore(lencana, kartu.firstChild);
      }
    });
    terapkanKunci();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pasang, { once: true });
  } else {
    pasang();
  }
  // Kartu unduh bisa dirender ulang setelah data termuat; penandaan diulang supaya
  // label dan kuncinya tidak hilang. Tidak mengubah isi kartu selain menambah penanda.
  [400, 1200, 2500].forEach(function (jeda) { setTimeout(pasang, jeda); });
  // Begitu status PRO berubah (kode aktivasi / pembayaran), kunci dilepas tanpa
  // perlu menutup aplikasi.
  document.addEventListener('bosp:pro-berubah', pasang);
  document.addEventListener('click', jagaKlik, true);
})();
