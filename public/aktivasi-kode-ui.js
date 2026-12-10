/* aktivasi-kode-ui.js — bagian "Kode Aktivasi" di PENGATURAN AKUN.

 * Satu kode 8 karakter dari admin kecamatan melakukan tiga hal sekaligus:
 *   1. mengaktifkan perangkat (sinkron ke admin),
 *   2. menyiapkan token yang dipakai "Kirim ke Admin",
 *   3. menyiapkan musik Drive untuk perangkat ini.
 *
 * Kunci Google tidak pernah diketik di sini dan tidak pernah dikirim ke halaman.
 * Kalau `workerMusik` diisi, lagu diputar lewat Worker dan kunci tetap di server;
 * kalau kosong, aplikasi kembali ke cara 3.1.0 (kunci diunduh sekali saat
 * aktivasi, lalu disimpan terenkripsi di komputer ini). */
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
      if (d && d.terpasang && d.mode === 'worker') {
        /* Jangan menjanjikan "siap": di mode Worker kesiapan bergantung pada
         * persetujuan perangkat di server, dan itu hanya bisa dipastikan lewat
         * "Uji Sambungan". Yang bisa dipastikan dari sini: kuncinya tidak ada
         * di komputer ini. */
        setStatus(d.galat
          ? 'Musik Drive: lewat server, tetapi belum siap — ' + d.galat
          : 'Musik Drive: lewat server, kunci tidak ada di komputer ini. Tekan "Uji Sambungan" untuk memastikan perangkat sudah disetujui.');
      } else if (d && d.terpasang) {
        setStatus('Musik Drive: siap (kunci tersimpan di komputer ini).');
      } else {
        setStatus('Musik Drive: belum aktif di perangkat ini. Masukkan Kode Aktivasi untuk mengaktifkan.');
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
      if (musik && musik.terpasang && musik.mode === 'worker') {
        pesan('Perangkat aktif. Musik Drive siap lewat server, tanpa kunci di komputer ini.', false);
      } else if (musik && musik.terpasang) {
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

  /* "Uji Sambungan": memastikan jalur musik benar-benar hidup sekarang.
   * Di mode Worker, ini menanyakan keadaan perangkat ke server — tidak ada kunci
   * yang perlu ditarik ke komputer ini lagi. */
  async function ujiSambungan() {
    pesan('Menguji sambungan musik…', false);
    try {
      var r = await fetch('/api/musik/drive/segarkan', { method: 'POST' });
      var d = await r.json();
      if (!r.ok) {
        pesan(d.code === 'BELUM_AKTIF'
          ? 'Perangkat ini belum diaktifkan. Masukkan Kode Aktivasi dulu, lalu tekan Aktifkan Sekarang.'
          : (d.error || 'Sambungan musik belum berhasil.'), true);
        return;
      }
      pesan(d.mode === 'worker'
        ? 'Sambungan siap. Lagu diputar lewat server; kunci tidak ada di komputer ini.'
        : 'Sambungan siap. Musik memakai kunci yang tersimpan di komputer ini.', false);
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
    el('aktivasi-perbarui').addEventListener('click', ujiSambungan);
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
