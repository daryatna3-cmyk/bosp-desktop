/* aktivasi-kode-ui.js — bagian "Kode Aktivasi" di PENGATURAN AKUN.

 * Satu kode 8 karakter dari admin kecamatan melakukan tiga hal sekaligus:
 *   1. mengaktifkan perangkat (sinkron ke admin),
 *   2. menyiapkan token yang dipakai "Kirim ke Admin",
 *   3. menarik konfigurasi musik Drive dari server, lalu menyimpannya
 *      terenkripsi di komputer ini.
 *
 * Kunci Google tidak pernah diketik di sini dan tidak pernah dikirim ke halaman:
 * server yang mengirimkannya ke perangkat yang sudah AKTIF, sekali, saat
 * aktivasi. */
(function () {
  'use strict';

  function el(id) { return document.getElementById(id); }

  function pesan(teks, gagal) {
    var kotak = el('aktivasi-note');
    if (!kotak) return;
    kotak.textContent = teks || '';
    kotak.classList.toggle('hidden', !teks);
    kotak.style.color = gagal ? '#b91c1c' : '#166534';
  }

  function setStatus(teks) {
    var s = el('aktivasi-status');
    if (s) s.textContent = teks;
  }

  async function bacaStatus() {
    try {
      var r = await fetch('/api/musik/drive/status');
      var d = await r.json();
      if (d && d.terpasang) {
        setStatus('Musik Drive: terpasang' + (d.clientEmail ? ' (' + d.clientEmail + ')' : '') + '.');
      } else {
        setStatus('Musik Drive: belum terpasang di perangkat ini. Masukkan Kode Aktivasi untuk mengaktifkan.');
      }
    } catch (_) {
      setStatus('Status musik Drive belum bisa dibaca.');
    }
  }

  async function aktifkan() {
    var kodeEl = el('aktivasi-kode');
    var kode = kodeEl ? String(kodeEl.value || '').trim().toUpperCase() : '';
    if (!kode) { pesan('Kode Aktivasi masih kosong.', true); return; }
    pesan('Mengaktifkan perangkat…', false);
    try {
      var r = await fetch('/api/sinkron/aktifkan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kode: kode })
      });
      var d = await r.json();
      if (!r.ok) { pesan(d.error || 'Aktivasi gagal.', true); return; }
      if (kodeEl) kodeEl.value = '';
      var musik = d.musikDrive || null;
      if (musik && musik.terpasang) {
        pesan('Perangkat aktif. Musik Drive siap (' + musik.folder + ' folder).', false);
      } else if (musik && musik.galat) {
        pesan('Perangkat aktif, tetapi musik Drive belum siap: ' + musik.galat, true);
      } else {
        pesan('Perangkat aktif.', false);
      }
      await bacaStatus();
    } catch (e) {
      pesan('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : e), true);
    }
  }

  async function perbarui() {
    pesan('Menarik konfigurasi musik…', false);
    try {
      var r = await fetch('/api/musik/drive/segarkan', { method: 'POST' });
      var d = await r.json();
      if (!r.ok) {
        pesan(d.code === 'BELUM_AKTIF'
          ? 'Perangkat ini belum diaktifkan. Masukkan Kode Aktivasi dulu, lalu tekan Aktifkan Sekarang.'
          : (d.error || 'Gagal memperbarui musik Drive.'), true);
        return;
      }
      pesan('Musik Drive diperbarui (' + ((d.musikDrive && d.musikDrive.folder) || 0) + ' folder).', false);
      await bacaStatus();
    } catch (e) {
      pesan('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : e), true);
    }
  }

  async function lepas() {
    try {
      var r = await fetch('/api/musik/drive/lepas', { method: 'POST' });
      if (!r.ok) { pesan('Gagal melepas musik Drive.', true); return; }
      pesan('Musik Drive dilepas dari perangkat ini.', false);
      await bacaStatus();
    } catch (e) {
      pesan('Tidak bisa menghubungi server: ' + (e && e.message ? e.message : e), true);
    }
  }

  function terlihat() {
    var bagian = el('account-aktivasi-section');
    if (!bagian || bagian.classList.contains('hidden')) return false;
    var modal = el('account-settings-modal');
    if (modal && modal.classList.contains('hidden')) return false;
    return true;
  }

  function ikat() {
    if (!el('account-aktivasi-section') || el('aktivasi-simpan').dataset.siap === '1') return;
    el('aktivasi-simpan').dataset.siap = '1';

    var kodeEl = el('aktivasi-kode');
    if (kodeEl) {
      kodeEl.addEventListener('input', function () {
        kodeEl.value = kodeEl.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8);
      });
      kodeEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); aktifkan(); }
      });
    }
    el('aktivasi-simpan').addEventListener('click', aktifkan);
    el('aktivasi-perbarui').addEventListener('click', perbarui);
    el('aktivasi-lepas').addEventListener('click', lepas);
  }

  /* Status hanya ditanyakan saat bagian ini benar-benar terlihat. Sebelum
   * login, permintaan itu pasti ditolak server dan pesannya hanya
   * membingungkan. */
  function segarkanBilaTerlihat() {
    ikat();
    if (terlihat()) bacaStatus();
  }

  document.addEventListener('DOMContentLoaded', segarkanBilaTerlihat);
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#settings-account-open')) setTimeout(segarkanBilaTerlihat, 100);
  });
})();
