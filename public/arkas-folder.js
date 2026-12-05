/* arkas-folder.js — Jalur A: tombol "Ambil dari ARKAS".
 *
 * Berkas ini SENGAJA berdiri sendiri dan tidak menyentuh app.js:
 *   - tombolnya disisipkan ke .import-box lewat DOM, bukan mengubah index.html
 *   - gayanya disuntikkan sebagai <style>, bukan mengubah style.css
 *   - panelnya memakai kelas modal riwayat yang sudah ada (.history-modal, dst)
 *   - daftar draf disisipkan ke panel riwayat lewat listener sendiri, jadi
 *     loadDatasetHistory() milik app.js tetap berjalan apa adanya
 *
 * Yang dikirim ke server hanya permintaan pindai/simpan; berkas PDF tetap di
 * folder user dan tidak pernah diunggah.
 */
(function () {
  'use strict';

  var modalId = 'arkas-modal';
  var state = { tahun: null, data: null, sibuk: false };

  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function gaya() {
    if (document.getElementById('arkas-gaya')) return;
    var css = ''
      + '.arkas-folder{font-family:ui-monospace,Consolas,monospace;font-size:11px;color:#475569;word-break:break-all;margin:2px 0 8px}'
      + '.arkas-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}'
      + '.arkas-warn{border:1px solid #fcd34d;background:#fffbeb;color:#92400e;border-radius:10px;padding:8px 10px;font-size:12px;margin:6px 0}'
      + '.arkas-ok{border:1px solid #86efac;background:#f0fdf4;color:#166534;border-radius:10px;padding:8px 10px;font-size:12px;margin:6px 0}'
      + '.arkas-sem{border:1px solid #dbe3ef;border-radius:12px;padding:10px 12px;margin:10px 0;background:#f8fbff}'
      + '.arkas-sem h4{margin:0 0 6px;font-size:13px}'
      + '.arkas-bulan{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}'
      + '.arkas-chip{font-size:10px;font-weight:700;border-radius:999px;padding:3px 8px;border:1px solid #cbd5e1;color:#64748b;background:#fff}'
      + '.arkas-chip.penuh{border-color:#86efac;background:#dcfce7;color:#166534}'
      + '.arkas-chip.sebagian{border-color:#fcd34d;background:#fef3c7;color:#92400e}'
      + '.arkas-berkas{font-size:11px;color:#475569;margin:6px 0 0}'
      + '.arkas-berkas span{display:inline-block;margin-right:10px}'
      + '.arkas-sec-title{font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#64748b;margin:2px 0 8px}'
      + '.history-status.draft{color:#1d4ed8;background:#dbeafe}'
      + '.arkas-hasil{font-size:12px;margin-top:8px}';
    var el = document.createElement('style');
    el.id = 'arkas-gaya';
    el.textContent = css;
    document.head.appendChild(el);
  }

  /* Topbar adalah area geser jendela Electron (.shell-drag
   * -webkit-app-region:drag). Di dalam area itu Chromium MENELAN semua event
   * mouse: tombol tidak bisa diklik dan title-nya tidak muncul sebagai tooltip.
   * app.js menandai .shell-no-drag sekali jalan saat start, untuk tombol yang
   * sudah ada di index.html. Tombol di sini dibuat SESUDAH itu, jadi kalau tidak
   * ditandai sendiri, ia jadi satu-satunya ikon topbar yang mati tanpa tooltip
   * (laporan pemilik 2026-12-01). */
  function tandaiBolehKlik(el) {
    if (el && !el.classList.contains('shell-no-drag')) el.classList.add('shell-no-drag');
  }

  function rapikanNoDrag() {
    var bilah = document.querySelector('.topbar');
    if (!bilah || !bilah.classList.contains('shell-drag')) return;
    bilah.querySelectorAll('button, input, a, select, .account-menu').forEach(tandaiBolehKlik);
  }

  /* Tombol masuk ke topbar, di sebelah kiri ikon Notifikasi. Ikonnya memakai
   * berkas "icon folder riwayat.png" yang sudah tersedia di ref-assets. */
  function pasangTombol() {
    if (document.getElementById('btn-arkas-folder')) return;
    var aksi = document.querySelector('.top-actions');
    if (!aksi) return;
    var tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.id = 'btn-arkas-folder';
    tombol.className = 'icon-btn shell-no-drag';
    tombol.title = 'Ambil BKU/BHP dari ARKAS';
    tombol.setAttribute('aria-label', 'Ambil BKU/BHP dari ARKAS');
    tombol.setAttribute('aria-haspopup', 'dialog');
    /* title dipasang di tombol DAN di gambarnya: kalau kursor berhenti tepat di
     * <img>, Chromium memakai title elemen yang di-hover, bukan induknya. */
    tombol.innerHTML = '<img src="/ref-assets/Icon%20Top%20Bar/icon%20folder%20riwayat.png" class="icon-img icon-img-3d" alt="Ambil dari ARKAS" title="Ambil BKU/BHP dari ARKAS" />';
    tombol.addEventListener('click', function () { bukaPanel(); });
    aksi.insertBefore(tombol, aksi.firstChild);
  }

  /* Susunan topbar yang diminta pemilik: ikon ARKAS paling kiri, lalu Riwayat,
   * Sinkron, dan Notifikasi + Tema menempel di kiri ikon Keluar.
   * Penggeseran dilakukan di DOM, jadi index.html tidak perlu diubah. */
  function susunTopbar() {
    var aksi = document.querySelector('.top-actions');
    var keluar = document.getElementById('topbar-exit');
    if (!aksi || !keluar) return;
    ['notification-toggle', 'theme-toggle'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode === aksi) { tandaiBolehKlik(el); aksi.insertBefore(el, keluar); }
    });
    var arkas = document.getElementById('btn-arkas-folder');
    if (arkas) {
      tandaiBolehKlik(arkas);
      if (aksi.firstChild !== arkas) aksi.insertBefore(arkas, aksi.firstChild);
    }
    rapikanNoDrag();
  }

  function pastikanModal() {
    if (document.getElementById(modalId)) return;
    var modal = document.createElement('div');
    modal.id = modalId;
    modal.className = 'history-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'arkas-title');
    modal.innerHTML = ''
      + '<div class="history-modal-card">'
      + '  <div class="history-modal-head"><div>'
      + '    <h3 id="arkas-title">Ambil BKU/BHP dari ARKAS</h3>'
      + '    <p id="arkas-subtitle">Simpan hasil cetak ARKAS ke folder aplikasi, lalu ambil dari sini.</p>'
      + '  </div><button class="history-close" id="arkas-close" type="button" aria-label="Tutup">&times;</button></div>'
      + '  <div class="history-modal-body" id="arkas-body"></div>'
      + '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) tutupPanel();
    });
    document.getElementById('arkas-close').addEventListener('click', tutupPanel);
  }

  function tutupPanel() {
    var modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
  }

  function bukaPanel() {
    pastikanModal();
    var modal = document.getElementById(modalId);
    modal.classList.remove('hidden');
    pindai();
  }

  function bulanPunya(semester) {
    var bku = (semester.bulanAdaBku || []).slice();
    var bhp = (semester.bulanAdaBhp || []).slice();
    return { bku: bku, bhp: bhp };
  }

  function chipBulan(nama, adaBku, adaBhp) {
    var kelas = adaBku && adaBhp ? 'penuh' : (adaBku || adaBhp ? 'sebagian' : '');
    var tanda = adaBku && adaBhp ? '' : (adaBku ? ' · BHP kurang' : (adaBhp ? ' · BKU kurang' : ''));
    return '<span class="arkas-chip ' + kelas + '">' + esc(nama) + tanda + '</span>';
  }

  function tampilkan(data) {
    state.data = data;
    state.tahun = data.tahun;
    var body = document.getElementById('arkas-body');
    if (!body) return;

    var berkas = Array.isArray(data.berkas) ? data.berkas : [];
    var warn = Array.isArray(data.peringatan) ? data.peringatan : [];
    var bagian = [];

    bagian.push('<div class="arkas-bar"><strong>Tahun ' + esc(data.tahun) + '</strong>'
      + '<span style="font-size:11px;color:#64748b">' + berkas.length + ' berkas terpakai</span>'
      + '<button class="btn-ghost" type="button" id="arkas-pindai-ulang">Pindai ulang</button></div>');
    /* Jalur folder DITAMPILKAN dan bisa dibuka langsung. Kalau folder Dokumen
     * dialihkan (OneDrive / "Dokumen"), user tidak perlu menebak di mana PDF-nya
     * harus ditaruh — dia membuka folder yang benar-benar dipindai. */
    bagian.push('<div class="arkas-folder">' + esc(data.folder.tahunDir)
      + (window.bospDesktop && window.bospDesktop.bukaFolderArkas
        ? ' <button class="btn-ghost" type="button" id="arkas-buka-folder" style="margin-left:8px">Buka folder</button>'
        : '')
      + '</div>');

    if (warn.length) {
      bagian.push('<div class="arkas-warn"><strong>Peringatan</strong><br>' + warn.map(esc).join('<br>') + '</div>');
    }
    /* Berkas milik sekolah lain: DITOLAK sejak pemindaian, seperti tombol Upload
     * PDF. Ditampilkan paling atas supaya jelas kenapa bulannya kosong. */
    var tolak = Array.isArray(data.ditolak) ? data.ditolak : [];
    if (tolak.length) {
      bagian.push('<div class="arkas-warn" style="border-color:#dc2626;background:#fef2f2">'
        + '<strong style="color:#b91c1c">Berkas ditolak — bukan milik sekolah ini</strong><br>'
        + tolak.map(function (d) { return esc(d.nama) + ' — ' + esc(d.alasan); }).join('<br>')
        + '<br><span style="color:#b91c1c">Pindahkan berkas itu dari folder Kertas Kerja BOSP, lalu tekan Pindai ulang.</span></div>');
    }
    var diabaikan = Array.isArray(data.diabaikan) ? data.diabaikan : [];
    if (diabaikan.length) {
      bagian.push('<div class="arkas-warn"><strong>Berkas dilewati</strong><br>'
        + diabaikan.map(function (d) { return esc(d.nama) + ' — ' + esc(d.alasan); }).join('<br>') + '</div>');
    }
    if (!berkas.length) {
      bagian.push('<div class="arkas-warn">'
        + (tolak.length
          ? 'Tidak ada berkas milik sekolah ini di folder itu. Yang ada hanya berkas sekolah lain, dan semuanya ditolak.'
          : 'Belum ada berkas PDF di folder itu. Simpan hasil cetak BKU dan BHP dari ARKAS ke folder tersebut, satu berkas per bulan, lalu tekan Pindai ulang.')
        + '</div>');
    }

    (data.semester || []).forEach(function (s) {
      var punya = bulanPunya(s);
      /* `s.angka` dari server berupa angka Romawi ('I'/'II'), bukan 1/2. Dulu di
       * sini `Number(s.angka) === 1 ? 1 : 7`: Number('II') = NaN, NaN === 1
       * selalu salah, jadi SEMUA semester menampilkan chip Juli-Desember —
       * Semester I ikut tampil juli-desember walau isinya Januari-Juni, dan
       * tombol draf mengirim NaN sehingga server menolak "Semester harus 1 atau
       * 2" (laporan pemilik 2026-12-03). */
      var nomorSemester = String(s.angka).toUpperCase() === 'II' ? 2 : 1;
      var awal = nomorSemester === 1 ? 1 : 7;
      var chips = '';
      for (var i = 0; i < 6; i += 1) {
        var nomor = awal + i;
        var nama = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'][nomor - 1];
        chips += chipBulan(nama, punya.bku.indexOf(nama) >= 0, punya.bhp.indexOf(nama) >= 0);
      }
      var adaBerkas = punya.bku.length > 0 || punya.bhp.length > 0;
      /* Tombol draf SELALU bisa diklik. Arahan pemilik 2026-12-03: draf boleh
       * disimpan walaupun bulannya belum lengkap — yang menolak karena kurang
       * bulan hanya tombol Sinkron. Kalau semester itu belum punya berkas sama
       * sekali, server yang menjawab "Belum ada berkas untuk Semester ...",
       * jadi sekolah tetap dapat penjelasan, bukan tombol mati tanpa sebab. */
      var tombol = '<button class="btn-blue" type="button" data-arkas-draf="' + nomorSemester + '">Simpan Draf</button>'
        + (adaBerkas ? '' : '<span class="arkas-berkas" style="margin-left:8px">belum ada berkas semester ini</span>');
      bagian.push('<div class="arkas-sem">'
        + '<h4>' + esc(s.nama) + (s.lengkap ? ' · lengkap' : ' · belum lengkap') + '</h4>'
        + '<div class="arkas-bulan">' + chips + '</div>'
        + (s.lengkap
          ? '<div class="arkas-ok">Siap disinkronkan: semua bulan sudah punya BKU dan BHP.</div>'
          : '<div class="arkas-warn">Sinkron ditolak sampai lengkap: ' + esc((s.bulanKurang || []).join(', ')) + ' belum ada BKU dan/atau BHP-nya.</div>')
        + '<div class="arkas-berkas">'
        + '<span>BKU: ' + (punya.bku.length ? esc(punya.bku.join(', ')) : '—') + '</span>'
        + '<span>BHP: ' + (punya.bhp.length ? esc(punya.bhp.join(', ')) : '—') + '</span>'
        + '</div>'
        + '<div class="arkas-hasil" id="arkas-hasil-' + esc(s.angka) + '"></div>'
        + '<div class="arkas-bar" style="margin-top:8px">' + tombol + '</div>'
        + '</div>');
    });

    /* Daftar "Berkas terpakai" yang menyebut nama berkas satu per satu (nama berkas,
     * jenis data, dan bulannya) DIHAPUS atas arahan pemilik 2026-12-03: daftar bulan
     * per semester di atasnya sudah menunjukkan berkas mana yang terbaca, jadi daftar
     * itu hanya mengulang keterangan yang sama. */

    body.innerHTML = bagian.join('');
    var ulang = document.getElementById('arkas-pindai-ulang');
    if (ulang) ulang.addEventListener('click', function () { pindai(); });
    var buka = document.getElementById('arkas-buka-folder');
    if (buka) buka.addEventListener('click', function () {
      window.bospDesktop.bukaFolderArkas().then(function (hasil) {
        if (hasil && hasil.ok === false && body) {
          body.insertAdjacentHTML('afterbegin', '<div class="arkas-warn">' + esc(hasil.error || 'Folder tidak dapat dibuka') + '</div>');
        }
      }).catch(function () { });
    });
    body.querySelectorAll('[data-arkas-draf]').forEach(function (tombol) {
      tombol.addEventListener('click', function () { simpanDraf(Number(tombol.getAttribute('data-arkas-draf')), tombol); });
    });
  }

  async function pindai() {
    var body = document.getElementById('arkas-body');
    if (body) body.innerHTML = '<div class="history-empty">Memindai folder...</div>';
    try {
      var res = await fetch('/api/arkas/pindai', { headers: { accept: 'application/json' } });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Folder tidak dapat dipindai.');
      tampilkan(data);
    } catch (error) {
      if (body) body.innerHTML = '<div class="arkas-warn">' + esc(error.message) + '</div>';
    }
  }

  async function simpanDraf(semester, tombol) {
    if (!state.tahun || state.sibuk) return;
    var hasil = document.getElementById('arkas-hasil-' + semester);
    state.sibuk = true;
    if (tombol) { tombol.disabled = true; tombol.textContent = 'Menyimpan...'; }
    try {
      var res = await fetch('/api/arkas/simpan-draf', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ tahun: state.tahun, semester: semester })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Draf gagal disimpan.');
      var baris = (data.tersimpan || []).map(function (t) { return t.jenis + ' ' + t.baris + ' baris'; }).join(' · ');
      var kurang = Array.isArray(data.bulanKurang) && data.bulanKurang.length
        ? '<div class="arkas-warn">Belum lengkap: ' + esc(data.bulanKurang.join(', ')) + '. Sinkron akan ditolak sampai semua bulan terisi.</div>'
        : '';
      if (hasil) {
        hasil.innerHTML = '<div class="arkas-ok">Draf tersimpan untuk ' + esc(data.periode.nama) + ' — ' + esc(baris)
          + '. Muncul di Folder Riwayat Data dengan status DRAFT.</div>' + kurang;
      }
      if (tombol) tombol.textContent = 'Perbarui Draf';
    } catch (error) {
      if (hasil) hasil.innerHTML = '<div class="arkas-warn">' + esc(error.message) + '</div>';
      if (tombol) tombol.textContent = 'Simpan Draf';
    } finally {
      state.sibuk = false;
      if (tombol) tombol.disabled = false;
    }
  }

  /* Draf di panel riwayat: disisipkan di atas daftar yang sudah ada tanpa
   * mengubah loadDatasetHistory(). */
  async function sisipkanDraf() {
    var body = document.getElementById('history-modal-body');
    if (!body) return;
    var lama = document.getElementById('arkas-draf-section');
    if (lama) lama.remove();
    try {
      var res = await fetch('/api/arkas/draf', { headers: { accept: 'application/json' } });
      var data = await res.json();
      if (!res.ok || !Array.isArray(data.items) || !data.items.length) return;
      var bagian = document.createElement('div');
      bagian.id = 'arkas-draf-section';
      bagian.innerHTML = '<div class="arkas-sec-title">Draf — belum disinkron</div>'
        + data.items.map(function (d) {
          var jumlah = d.jumlah || {};
          /* Kartu draf dibuat bisa diklik (laporan pemilik 2026-12-03): dulu tidak
           * ada penanda apa pun, jadi klik tidak melakukan apa-apa. */
          return '<div class="history-item"><div class="history-item-main" data-arkas-buka="' + esc(d.periode) + '" style="cursor:pointer" title="Tampilkan data draf ini">'
            + '<div class="history-item-title">' + esc(d.periode) + '</div>'
            + '<div class="history-item-meta">'
            + '<span>BHP + BKU</span>'
            + '<span class="history-status draft">DRAFT</span>'
            + '<span>BKU ' + esc(jumlah.bku || 0) + ' · BHP ' + esc(jumlah.bhp || 0) + ' baris</span>'
            + '<span>Update: ' + esc(new Date(d.diperbarui).toLocaleString('id-ID')) + '</span>'
            + '<span>' + (d.kurang && d.kurang.length ? 'Kurang ' + d.kurang.length + ' bulan' : 'Lengkap') + '</span>'
            + '</div></div></div>';
        }).join('');
      body.insertBefore(bagian, body.firstChild);
      bagian.querySelectorAll('[data-arkas-buka]').forEach(function (kartu) {
        kartu.addEventListener('click', function () {
          var periode = kartu.getAttribute('data-arkas-buka');
          var modal = document.getElementById('history-modal');
          if (modal) modal.classList.add('hidden');
          document.dispatchEvent(new CustomEvent('bosp:buka-draf', { detail: { periode: periode } }));
        });
      });
    } catch (_) {}
  }

  function pasang() {
    gaya();
    pastikanModal();
    pasangTombol();
    susunTopbar();
    setTimeout(susunTopbar, 400);
    window.addEventListener('load', susunTopbar);
    /* Cangkang desktop (app.js) bisa menandai .shell-drag sesudah berkas ini
     * jalan, misalnya setelah status login selesai dimuat. Karena itu penandaan
     * no-drag diulang beberapa kali, bukan sekali. */
    [800, 1500, 3000].forEach(function (jeda) { setTimeout(rapikanNoDrag, jeda); });
    document.addEventListener('click', function (ev) {
      var tombol = ev.target.closest && ev.target.closest('#btn-history-folder');
      if (!tombol) return;
      setTimeout(sisipkanDraf, 400);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pasang);
  } else {
    pasang();
  }
})();
