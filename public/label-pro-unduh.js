'use strict';

/*
 * Label "Hanya untuk akun PRO" pada dua kotak unduh di tab UNDUH.
 *
 * Kenapa berkas terpisah: index.html dan style.css tidak diubah untuk urusan tampilan
 * tambahan (pola yang sama dengan arkas-folder.js dan pemulihan-akun.js). Berkas ini
 * hanya menyisipkan <style> + satu penanda ke dalam kartu yang sudah ada.
 *
 * Permintaan pemilik 2026-12-01: tab PERSEDIAAN/SPPD dibuka untuk akun FREE, sehingga
 * pembatas PRO dipindahkan ke unduhan template — kotak "Template Lengkap (Semua Sheet)"
 * dan "Template Persediaan Barang".
 */

(function pasangLabelProUnduh() {
  const PENANDA = 'bosp-label-pro-unduh';
  const KELAS = 'pro-badge-unduh';
  const TEKS = 'Hanya untuk akun PRO';
  const TOMBOL = ['dl-full', 'dl-persediaan'];

  function sisipkanGaya() {
    if (document.getElementById(PENANDA)) return;
    const gaya = document.createElement('style');
    gaya.id = PENANDA;
    gaya.textContent = [
      '.' + KELAS + '{',
      '  display:inline-flex;align-items:center;gap:6px;',
      '  margin:8px 0 10px;padding:3px 10px;',
      '  font-size:11px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;',
      '  color:#7a4b00;background:linear-gradient(180deg,#ffe9a8,#ffd166);',
      '  border:1px solid #e0a800;border-radius:999px;',
      '  box-shadow:0 1px 0 rgba(0,0,0,.06);white-space:nowrap;',
      '}',
      '.' + KELAS + '::before{content:"";width:7px;height:7px;border-radius:50%;background:#b8860b;}',
      '@media (max-width:520px){.' + KELAS + '{font-size:10px;padding:2px 8px;}}'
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
      // Ditaruh tepat di atas tombol unduh, di bawah keterangan kartu.
      kartu.insertBefore(lencana, tombol);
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
