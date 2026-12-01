'use strict';

/*
 * Penanda "PRO" pada dua kotak unduh di tab UNDUH.
 *
 * Kenapa berkas terpisah: index.html dan style.css tidak diubah untuk urusan tampilan
 * tambahan (pola yang sama dengan arkas-folder.js dan pemulihan-akun.js). Berkas ini
 * hanya menyisipkan <style> + satu penanda ke dalam kartu yang sudah ada.
 *
 * Permintaan pemilik:
 *   2026-12-01 (pertama) : tab PERSEDIAAN/SPPD dibuka untuk akun FREE, pembatas PRO
 *                          dipindah ke unduhan template.
 *   2026-12-01 (revisi)  : penandanya cukup teks "PRO" warna kuning emas, di pojok
 *                          kanan atas tiap kotak, dimiringkan 45 derajat berlawanan
 *                          arah jarum jam.
 */

(function pasangLabelProUnduh() {
  const PENANDA = 'bosp-label-pro-unduh';
  const KELAS = 'pro-badge-unduh';
  const TEKS = 'PRO';
  const TOMBOL = ['dl-full', 'dl-persediaan'];

  function sisipkanGaya() {
    if (document.getElementById(PENANDA)) return;
    const gaya = document.createElement('style');
    gaya.id = PENANDA;
    gaya.textContent = [
      // Kartu harus jadi acuan posisi supaya penanda bisa menempel di pojoknya.
      '.dl-card{position:relative;overflow:hidden;}',
      '.' + KELAS + '{',
      '  position:absolute;top:10px;right:10px;',
      '  transform:rotate(-45deg);transform-origin:center;',
      '  font-size:14px;font-weight:800;letter-spacing:.14em;',
      '  color:#d4a017;',
      '  text-shadow:0 1px 0 #fff8e1,0 -1px 0 #b8860b;',
      '  pointer-events:none;user-select:none;',
      '  line-height:1;',
      '}',
      '@media (max-width:520px){.' + KELAS + '{font-size:11px;top:6px;right:6px;}}'
    ].join('');
    document.head.appendChild(gaya);
  }

  function pasang() {
    sisipkanGaya();
    TOMBOL.forEach(function (id) {
      const tombol = document.getElementById(id);
      if (!tombol) return;
      const kartu = tombol.closest('.sum-card');
      if (!kartu) return;
      // Jangan menumpuk kalau fungsi ini jalan lebih dari sekali.
      if (kartu.querySelector('.' + KELAS)) return;
      const lencana = document.createElement('span');
      lencana.className = KELAS;
      lencana.textContent = TEKS;
      lencana.setAttribute('aria-hidden', 'true');
      kartu.insertBefore(lencana, kartu.firstChild);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pasang, { once: true });
  } else {
    pasang();
  }
  // Kartu unduh bisa dirender ulang setelah data termuat; penandaan diulang supaya
  // label tidak hilang. Tidak mengubah isi kartu selain menambah penanda.
  [400, 1200, 2500].forEach(function (jeda) { setTimeout(pasang, jeda); });
})();
