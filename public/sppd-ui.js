'use strict';

/**
 * public/sppd-ui.js — SUB-TAB "SPPD" DI DALAM TAB PERSEDIAAN
 *
 * Dimuat oleh `app.js` (lihat "JEMBATAN TAB PERSEDIAAN"). `index.html` dan `style.css`
 * adalah ZONA BEKU, jadi menu, sub-tab, panel, dan seluruh gayanya dibuat dari berkas ini.
 *
 * SUSUNAN (keputusan pemilik 2026-09-25):
 *   - Halaman ini menampilkan HANYA lembar `Data sppd` — "jantungnya aplikasi SPPD".
 *   - Tombol `Review SPPD`         → modal berisi 3 dokumen sekaligus (SPPD · Surat Tugas · Laporan).
 *   - Tombol `Review Daftar Penerima SPPD` → modal berisi 1 dokumen (Daftar Penerima Uang Harian).
 *   - Kedua modal berperilaku seperti modal kwitansi: pratinjau + cetak + tutup.
 *
 * SUMBER DATA: baris BKU diambil dari `BospApp.barisBku()` — hasil pemetaan PDF yang sama
 * dengan tab BKU. TIDAK ada pembacaan ke tabel `bku` di Supabase.
 *
 * SEMUA HITUNGAN ADA DI SERVER (`lib/sppd.js`) — halaman ini tidak menghitung uang sendiri,
 * kecuali menampilkan nomor surat yang akan dipakai (dihitung dari daftar yang sudah dimuat,
 * supaya tidak perlu menunggu jaringan tiap kali isian berubah).
 */

(function () {
  const APP = window.BospApp;
  if (!APP) return;
  if (window.BospSppd && window.BospSppd.__terpasang) return;

  const S = {
    user: null, pro: null, npsn: '', identitas: null,
    referensi: { kegiatan: [], rekening: [] },
    pegawai: [], daftar: [], kelompok: [], terakhir: 0, awalan: '', akhiran: '',
    draft: [], index: 0, tab: 'kwitansi', triwulan: 1,
    logoAda: false, logoUrl: '', siap: false
  };

  /* ── alat kecil ──────────────────────────────────────────────────────────── */
  const $ = sel => document.querySelector(sel);

  function esc(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rupiah(n) {
    const v = Math.round(Math.abs(Number(n) || 0));
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function angka(n) {
    const v = Number(String(n == null ? '' : n).replace(/[^\d.-]/g, ''));
    return Number.isFinite(v) ? v : 0;
  }

  async function api(url, opsi) {
    const r = await fetch(url, opsi);
    let j = {};
    try { j = await r.json(); } catch (_) { j = {}; }
    if (!r.ok) {
      const e = new Error(j.error || ('Permintaan gagal (' + r.status + ').'));
      e.code = j.code; e.status = r.status;
      throw e;
    }
    return j;
  }

  function pesanGalat(e) {
    const kode = e && e.code;
    if (kode === 'PRO_REQUIRED') return 'Paket PRO sekolah belum aktif.';
    if (kode === 'ROLE_FORBIDDEN') return 'Fitur ini hanya untuk akun sekolah.';
    if (kode === 'SCHOOL_SCOPE_REQUIRED') return 'Akun sekolah ini belum punya NPSN.';
    if (kode === 'AUTH_REQUIRED') return 'Sesi login sudah berakhir. Muat ulang halaman.';
    return (e && e.message) || 'Terjadi kesalahan.';
  }

  const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  /** Terima beberapa bentuk tanggal lazim → 'YYYY-MM-DD' (untuk `<input type="date">`). */
  function iso(nilai) {
    const t = String(nilai == null ? '' : nilai).trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(t);
    if (m) return `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
    return '';
  }

  function tanggalPanjang(isoStr) {
    const t = iso(isoStr);
    if (!t) return '';
    return `${+t.slice(8, 10)} ${NAMA_BULAN[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}`;
  }

  function namaHari(isoStr) {
    const t = iso(isoStr);
    if (!t) return '';
    return NAMA_HARI[new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10))).getUTCDay()];
  }

  function hitungHari(berangkat, kembali) {
    const b = iso(berangkat); const k = iso(kembali);
    if (!b || !k) return 0;
    const d = Math.round((Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) - Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10))) / 86400000) + 1;
    return d;
  }

  function triwulanDari(isoStr) {
    const t = iso(isoStr);
    if (!t) return 0;
    return Math.floor((+t.slice(5, 7) - 1) / 3) + 1;
  }

  const up = (s) => String(s == null ? '' : s).trim().toUpperCase();

  /* ── gaya ────────────────────────────────────────────────────────────────── */
  function pasangGaya() {
    if (document.getElementById('bosp-sppd-gaya')) return;
    const st = document.createElement('style');
    st.id = 'bosp-sppd-gaya';
    st.textContent = `
#panel-persediaan.sp-sppd > .page-head,
#panel-persediaan.sp-sppd > #kp-kunci,
#panel-persediaan.sp-sppd > #kp-isi { display: none !important; }

.sp-tabs { display: flex; gap: 6px; margin: 0 0 12px; border-bottom: 1px solid var(--line); }
.sp-tab { appearance: none; border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 13px;
  font-weight: 700; letter-spacing: .04em; padding: 7px 14px; border-bottom: 2px solid transparent; cursor: pointer; }
.sp-tab:hover { color: var(--ink); }
.sp-tab.aktif { color: var(--ink); border-bottom-color: var(--blue-from); }

.sp-aksi { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.sp-card { background: var(--surface-2); border: 1px solid var(--line); border-radius: 10px; margin-bottom: 12px; overflow: hidden; }
.sp-card-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 9px 12px; border-bottom: 1px solid var(--line); }
.sp-card-head h3 { margin: 0; font-size: 13px; font-weight: 800; letter-spacing: .04em; color: var(--ink); }
.sp-card-head .sp-flex { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.sp-scroll { max-height: 240px; overflow: auto; }
.sp-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.sp-table th, .sp-table td { padding: 5px 8px; text-align: left; border-bottom: 1px solid var(--line); white-space: nowrap; }
.sp-table th { position: sticky; top: 0; background: var(--surface-3); color: var(--muted); font-weight: 700; font-size: 11.5px; letter-spacing: .03em; z-index: 1; }
.sp-table tbody tr { cursor: pointer; }
.sp-table tbody tr:hover { background: var(--hover); }
.sp-table tbody tr.aktif { background: var(--blue-from); color: #fff; }
.sp-table td.num { text-align: right; font-variant-numeric: tabular-nums; }

.sp-form { padding: 11px 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(178px, 1fr)); gap: 9px 12px; }
.sp-f { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.sp-f > label { font-size: 11px; font-weight: 700; color: var(--muted); letter-spacing: .03em; }
.sp-f input, .sp-f select { width: 100%; box-sizing: border-box; padding: 6px 8px; border-radius: 7px;
  border: 1px solid var(--line); background: var(--surface-1); color: var(--ink); font: inherit; font-size: 12.5px; }
.sp-f input:focus, .sp-f select:focus { outline: none; border-color: var(--blue-from); }
.sp-f .sp-baca { padding: 6px 8px; border-radius: 7px; background: var(--surface-3); color: var(--ink); font-size: 12.5px; border: 1px solid transparent; }
.sp-f.sp-lebar { grid-column: 1 / -1; }
.sp-nomor { grid-column: 1 / -1; display: flex; align-items: baseline; gap: 8px; padding: 7px 9px; border-radius: 8px;
  background: var(--surface-3); border: 1px dashed var(--line); }
.sp-nomor b { font-size: 13px; }
.sp-nomor span { font-size: 11.5px; color: var(--muted); }

.sp-kosong { padding: 14px; color: var(--muted); font-size: 12.5px; }

.sp-modal { position: fixed; inset: 0; z-index: 9000; background: rgba(4, 10, 22, .62); display: flex;
  align-items: flex-start; justify-content: center; padding: 22px; overflow: auto; }
.sp-modal[hidden] { display: none; }
.sp-modal-kotak { background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px;
  box-shadow: var(--shadow-card); width: min(1040px, 100%); }
.sp-modal-head { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--line); }
.sp-modal-head h3 { margin: 0; font-size: 14px; font-weight: 800; color: var(--ink); }
.sp-modal-head .sp-flex { margin-left: auto; display: flex; gap: 8px; }
.sp-modal-body { padding: 14px; max-height: calc(100vh - 170px); overflow: auto; }
.sp-catatan { margin: 0 0 10px; font-size: 11.5px; color: var(--muted); }

/* Lembar dokumen (juga dipakai saat mencetak) */
.sp-lembar { background: #fff; color: #111; padding: 26px 30px; border-radius: 6px; margin-bottom: 14px;
  font-family: "Times New Roman", Times, serif; font-size: 12.5px; line-height: 1.45; }
.sp-lembar * { box-sizing: border-box; }
.sp-kop { display: flex; align-items: center; gap: 12px; border-bottom: 2.5px solid #111; padding-bottom: 7px; }
.sp-kop img { width: 62px; height: 62px; object-fit: contain; }
.sp-kop-teks { flex: 1; text-align: center; line-height: 1.25; }
.sp-kop-teks .k1 { font-size: 13px; font-weight: 700; letter-spacing: .04em; }
.sp-kop-teks .k2 { font-size: 15px; font-weight: 700; letter-spacing: .04em; }
.sp-kop-teks .k3 { font-size: 17px; font-weight: 700; letter-spacing: .06em; }
.sp-kop-teks .k4 { font-size: 11.5px; }
.sp-judul { text-align: center; margin: 14px 0 2px; }
.sp-judul .j1 { font-size: 15px; font-weight: 700; letter-spacing: .16em; text-decoration: underline; }
.sp-judul .j2 { font-size: 12.5px; }
.sp-sppd-list { width: 100%; border-collapse: collapse; margin-top: 10px; }
.sp-sppd-list td { vertical-align: top; padding: 2px 0; }
.sp-sppd-list td.no { width: 18px; }
.sp-sppd-list td.lbl { width: 44%; }
.sp-sppd-list td.titik { width: 8px; }
.sp-ttd { margin-top: 16px; display: flex; justify-content: flex-end; }
.sp-ttd-kotak { min-width: 250px; text-align: left; }
.sp-ttd-kotak .tmpt { margin-bottom: 2px; }
.sp-ttd-kotak .nama { margin-top: 52px; font-weight: 700; text-decoration: underline; }
.sp-penerima { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
.sp-penerima th, .sp-penerima td { border: 1px solid #111; padding: 3px 5px; }
.sp-penerima th { background: #eceff3; text-align: center; font-weight: 700; }
.sp-penerima td.num { text-align: right; font-variant-numeric: tabular-nums; }
.sp-penerima tr.jumlah td { font-weight: 700; background: #f4f6f9; }
.sp-travel { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11.5px; }
.sp-travel th, .sp-travel td { border: 1px solid #111; padding: 3px 6px; }
.sp-travel th { background: #eceff3; text-align: center; }

body.sp-cetak { background: #fff !important; }
body.sp-cetak > *:not(#bosp-sppd-cetak) { display: none !important; }
body.sp-cetak #bosp-sppd-cetak { display: block !important; }
#bosp-sppd-cetak { display: none; }
@media print {
  @page { size: A4 portrait; margin: 12mm; }
  body.sp-cetak > *:not(#bosp-sppd-cetak) { display: none !important; }
  body.sp-cetak #bosp-sppd-cetak { display: block !important; }
  .sp-lembar { page-break-after: always; border-radius: 0; padding: 0; margin: 0; }
  .sp-lembar:last-child { page-break-after: auto; }
}
`;
    document.head.appendChild(st);
  }

  /* ── kerangka: sub-tab + panel ───────────────────────────────────────────── */
  function pasangKerangka() {
    const panel = document.getElementById('panel-persediaan');
    if (!panel) return false;

    if (!document.getElementById('sppd-tabs')) {
      const tabs = document.createElement('div');
      tabs.id = 'sppd-tabs';
      tabs.className = 'sp-tabs';
      tabs.innerHTML = [
        '<button type="button" class="sp-tab aktif" data-tab="kwitansi">KWITANSI</button>',
        '<button type="button" class="sp-tab" data-tab="sppd">SPPD</button>'
      ].join('');
      panel.insertBefore(tabs, panel.firstChild);
      tabs.addEventListener('click', (ev) => {
        const b = ev.target.closest('.sp-tab');
        if (b) pilihTab(b.dataset.tab);
      });
    }

    if (!document.getElementById('sppd-isi')) {
      const isi = document.createElement('div');
      isi.id = 'sppd-isi';
      isi.innerHTML = [
        '<div class="page-head">',
        '  <div class="editor-title-row"><h2>DATA SPPD</h2></div>',
        '  <div class="sp-aksi">',
        '    <button type="button" class="kp-btn putih" id="sp-pegawai-btn">Daftar Pegawai</button>',
        '    <button type="button" class="kp-btn putih" id="sp-review-btn">Review SPPD</button>',
        '    <button type="button" class="kp-btn putih" id="sp-penerima-btn">Review Daftar Penerima SPPD</button>',
        '    <button type="button" class="kp-btn" id="sp-simpan">Simpan</button>',
        '  </div>',
        '</div>',
        '<div id="sp-kunci" class="kp-kunci hidden"></div>',
        '<div id="sp-isi" class="hidden">',
        '  <div id="sp-galat" class="kp-galat hidden"></div>',
        '  <div class="sp-card">',
        '    <div class="sp-card-head"><h3>SUMBER: BARIS BKU</h3>',
        '      <div class="sp-flex">',
        '        <div class="kp-periode"><label for="sp-triwulan">Periode</label><select id="sp-triwulan"><option value="1">TRIWULAN I</option><option value="2">TRIWULAN II</option><option value="3">TRIWULAN III</option><option value="4">TRIWULAN IV</option></select></div>',
        '        <button type="button" class="kp-mini-btn" id="sp-tambah">Tambah ke Data SPPD</button>',
        '      </div>',
        '    </div>',
        '    <div class="sp-scroll"><table class="sp-table" id="sp-tabel-bku"></table></div>',
        '  </div>',
        '  <div class="sp-card">',
        '    <div class="sp-card-head"><h3>DATA SPPD</h3>',
        '      <span class="sp-nomor-teks" id="sp-label-record"></span>',
        '      <div class="sp-flex"><div class="pager" id="sp-pager"></div></div>',
        '    </div>',
        '    <div id="sp-form"></div>',
        '  </div>',
        '  <div class="sp-card">',
        '    <div class="sp-card-head"><h3>SPPD TERSIMPAN</h3><div class="sp-flex"><span id="sp-jumlah" class="sp-nomor-teks"></span></div></div>',
        '    <div class="sp-scroll"><table class="sp-table" id="sp-tabel-daftar"></table></div>',
        '  </div>',
        '</div>'
      ].join('\n');
      panel.appendChild(isi);
    }

    if (!document.getElementById('bosp-sppd-cetak')) {
      const cetak = document.createElement('div');
      cetak.id = 'bosp-sppd-cetak';
      document.body.appendChild(cetak);
    }
    if (!document.getElementById('sp-modal')) {
      const m = document.createElement('div');
      m.id = 'sp-modal';
      m.className = 'sp-modal';
      m.hidden = true;
      m.innerHTML = [
        '<div class="sp-modal-kotak">',
        '  <div class="sp-modal-head"><h3 id="sp-modal-judul"></h3>',
        '    <div class="sp-flex">',
        '      <button type="button" class="kp-btn" id="sp-modal-cetak">Cetak</button>',
        '      <button type="button" class="kp-btn putih" id="sp-modal-simpan-pegawai">Simpan daftar pegawai</button>',
        '      <button type="button" class="kp-btn putih" id="sp-modal-tutup">Tutup</button>',
        '    </div>',
        '  </div>',
        '  <div class="sp-modal-body" id="sp-modal-isi"></div>',
        '</div>'
      ].join('\n');
      document.body.appendChild(m);
      m.addEventListener('click', (ev) => { if (ev.target === m) tutupModal(); });
    }
    return true;
  }

  function pilihTab(nama) {
    S.tab = nama;
    const panel = document.getElementById('panel-persediaan');
    if (panel) panel.classList.toggle('sp-sppd', nama === 'sppd');
    document.querySelectorAll('#sppd-tabs .sp-tab').forEach(b => b.classList.toggle('aktif', b.dataset.tab === nama));
    if (nama === 'sppd') renderSemua();
  }

  /* ── modal ───────────────────────────────────────────────────────────────── */
  function bukaModal(judul, html, opsi = {}) {
    const m = document.getElementById('sp-modal');
    if (!m) return;
    document.getElementById('sp-modal-judul').textContent = judul;
    document.getElementById('sp-modal-isi').innerHTML = html;
    document.getElementById('sp-modal-cetak').hidden = !opsi.bisaCetak;
    document.getElementById('sp-modal-simpan-pegawai').hidden = !opsi.bisaSimpanPegawai;
    m.hidden = false;
    S.modalIsi = opsi.isi || null;
  }

  function tutupModal() {
    const m = document.getElementById('sp-modal');
    if (m) m.hidden = true;
    S.modalIsi = null;
  }

  function cetakLembar(html) {
    const wadah = document.getElementById('bosp-sppd-cetak');
    if (!wadah) return;
    wadah.innerHTML = html;
    document.body.classList.add('sp-cetak');
    const bersih = () => document.body.classList.remove('sp-cetak');
    window.addEventListener('afterprint', bersih, { once: true });
    setTimeout(() => { window.print(); setTimeout(bersih, 2000); }, 80);
  }

  /* ── baca BKU ────────────────────────────────────────────────────────────── */
  function barisBku() {
    const semua = (APP.barisBku ? APP.barisBku() : []) || [];
    return semua.map((r, i) => ({
      index: i,
      tanggal: iso(r.tanggal),
      noBukti: String(r.nomorBukti || r.noBukti || '').trim(),
      kodeKegiatan: String(r.kodeKegiatan || '').trim(),
      kodeRekening: String(r.kodeRekening || '').trim(),
      uraian: String(r.uraian || '').trim(),
      tarif: angka(r.pengeluaran != null ? r.pengeluaran : r.penerimaan)
    })).filter(r => r.tanggal);
  }

  function renderBku() {
    const tabel = $('#sp-tabel-bku');
    if (!tabel) return;
    const semua = barisBku();
    const periode = semua.filter(r => triwulanDari(r.tanggal) === S.triwulan);
    if (!periode.length) {
      tabel.innerHTML = '<tbody><tr><td class="sp-kosong">Belum ada baris BKU pada TRIWULAN '
        + ['I', 'II', 'III', 'IV'][S.triwulan - 1] + '. Unggah PDF BKU di tab BKU dulu.</td></tr></tbody>';
      return;
    }
    const punya = new Set(S.draft.map(d => d.noBukti).filter(Boolean));
    tabel.innerHTML = [
      '<thead><tr><th style="width:28px"></th><th>Tanggal</th><th>No Bukti</th><th>Kode Kegiatan</th><th>Kode Rekening</th>',
      '<th>Uraian</th><th style="text-align:right">Uang Harian</th></tr></thead><tbody>',
      periode.map(r => [
        '<tr data-bku="' + r.index + '">',
        '<td><input type="checkbox" class="sp-cb" data-bku="' + r.index + '"' + (punya.has(r.noBukti) ? ' checked' : '') + '></td>',
        '<td>' + esc(r.tanggal) + '</td>',
        '<td>' + esc(r.noBukti) + '</td>',
        '<td>' + esc(r.kodeKegiatan) + '</td>',
        '<td>' + esc(r.kodeRekening) + '</td>',
        '<td>' + esc(r.uraian.slice(0, 70)) + '</td>',
        '<td class="num">' + rupiah(r.tarif) + '</td>',
        '</tr>'
      ].join('')),
      '</tbody>'
    ].join('');
  }

  /* ── record & isian ──────────────────────────────────────────────────────── */
  function recordKosong() {
    return {
      id: null, tanggalBuat: '', kodeKegiatan: '', kodeRekening: '', noBukti: '', tarif: 0, pph23: 0,
      nama: '', nip: '', pangkatGolongan: '', jabatan: '',
      maksud: '', tempatTujuan: '', berangkat: '', kembali: '', waktu: '09.00 s/d Selesai', uraianBku: ''
    };
  }

  function sidikJari(rec) {
    return [iso(rec.tanggalBuat), up(rec.kodeKegiatan), up(rec.kodeRekening)].join('|');
  }

  /**
   * Nomor surat yang AKAN dipakai. Dihitung dari daftar yang sudah dimuat, bukan memanggil
   * server tiap ketikan — hasilnya sama karena server juga menurunkan nomor dengan cara ini.
   */
  function nomorUntuk(rec) {
    const sidik = sidikJari(rec);
    if (!iso(rec.tanggalBuat)) return { nomor: '', urut: null, dipakai: false };
    const ada = (S.daftar || []).find(s => s.sidikJari === sidik);
    if (ada) return { nomor: ada.nomor, urut: ada.urut, dipakai: true };
    const urut = Number(S.terakhir || 0) + 1;
    const nomor = S.akhiran ? (S.awalan || 'KP.06.01') + ' /' + urut + '-' + S.akhiran : '';
    return { nomor, urut, dipakai: false };
  }

  function recordSaatIni() { return S.draft[S.index] || null; }

  function renderForm() {
    const wadah = $('#sp-form');
    if (!wadah) return;
    const rec = recordSaatIni();
    const label = $('#sp-label-record');
    if (label) label.textContent = S.draft.length ? `baris ${S.index + 1} dari ${S.draft.length}` : '';
    const pager = $('#sp-pager');
    if (pager) {
      pager.innerHTML = S.draft.length > 1
        ? `<button type="button" class="kp-mini-btn" data-nav="-1">‹ Sebelumnya</button>
           <button type="button" class="kp-mini-btn" data-nav="1">Berikutnya ›</button>`
        : '';
    }
    if (!rec) {
      wadah.innerHTML = '<div class="sp-kosong">Belum ada baris. Pilih baris BKU di atas, lalu tekan <b>Tambah ke Data SPPD</b>.</div>';
      return;
    }

    const hari = hitungHari(rec.berangkat, rec.kembali);
    const info = nomorUntuk(rec);
    const pegawaiOpsi = ['<option value="">— pilih pegawai —</option>']
      .concat(S.pegawai.map((p, i) => {
        const cocok = p.nama === rec.nama && (p.nip || '') === (rec.nip || '');
        return `<option value="${i}"${cocok ? ' selected' : ''}>${esc(p.nama)}${p.jabatan ? ' — ' + esc(p.jabatan) : ''}</option>`;
      })).join('');

    wadah.innerHTML = [
      '<div class="sp-form">',
      `<div class="sp-nomor"><b>${info.nomor ? esc(info.nomor) : '(nomor surat menunggu tanggal & kode)'}</b>`,
      `<span>${info.dipakai ? 'nomor sudah terpakai — tiga kunci sama' : 'nomor baru, urut ke-' + (info.urut || '-')}</span></div>`,

      '<div class="sp-f sp-lebar"><label for="sp-pegawai">Pegawai yang diperintah</label>',
      `<select id="sp-pegawai">${pegawaiOpsi}</select></div>`,

      '<div class="sp-f"><label for="sp-nip">NIP</label><input id="sp-nip" value="' + esc(rec.nip) + '"></div>',
      '<div class="sp-f"><label for="sp-gol">Pangkat / Golongan</label><input id="sp-gol" value="' + esc(rec.pangkatGolongan) + '"></div>',
      '<div class="sp-f"><label for="sp-jabatan">Jabatan</label><input id="sp-jabatan" value="' + esc(rec.jabatan) + '"></div>',

      '<div class="sp-f"><label for="sp-tanggal">Tanggal buat</label><input type="date" id="sp-tanggal" value="' + esc(iso(rec.tanggalBuat)) + '"></div>',
      '<div class="sp-f"><label for="sp-berangkat">Tanggal berangkat</label><input type="date" id="sp-berangkat" value="' + esc(iso(rec.berangkat)) + '"></div>',
      '<div class="sp-f"><label for="sp-kembali">Tanggal kembali</label><input type="date" id="sp-kembali" value="' + esc(iso(rec.kembali)) + '"></div>',

      '<div class="sp-f"><label>Hari</label><div class="sp-baca" id="sp-hari">' + (rec.tanggalBuat ? esc(namaHari(rec.tanggalBuat)) : '-') + '</div></div>',
      '<div class="sp-f"><label>Lama perjalanan</label><div class="sp-baca" id="sp-lama">' + (hari > 0 ? hari + ' hari' : '-') + '</div></div>',
      '<div class="sp-f"><label for="sp-waktu">Waktu</label><input id="sp-waktu" value="' + esc(rec.waktu) + '"></div>',

      '<div class="sp-f sp-lebar"><label for="sp-maksud">Maksud perjalanan dinas</label><input id="sp-maksud" value="' + esc(rec.maksud) + '" placeholder="terisi otomatis dari kode kegiatan"></div>',
      '<div class="sp-f"><label for="sp-tempat">Tempat tujuan</label><input id="sp-tempat" value="' + esc(rec.tempatTujuan) + '"></div>',
      '<div class="sp-f"><label for="sp-kodekeg">Kode kegiatan</label><input id="sp-kodekeg" list="sp-list-kegiatan" value="' + esc(rec.kodeKegiatan) + '"><datalist id="sp-list-kegiatan">'
        + S.referensi.kegiatan.slice(0, 400).map(k => `<option value="${esc(k.kode)}">${esc(String(k.uraian || '').slice(0, 90))}</option>`).join('') + '</datalist></div>',
      '<div class="sp-f"><label for="sp-koderek">Kode rekening</label><input id="sp-koderek" list="sp-list-rekening" value="' + esc(rec.kodeRekening) + '"><datalist id="sp-list-rekening">'
        + S.referensi.rekening.slice(0, 400).map(k => `<option value="${esc(k.kode)}">${esc(String(k.uraian || '').slice(0, 90))}</option>`).join('') + '</datalist></div>',
      '<div class="sp-f"><label for="sp-nobukti">No bukti</label><input id="sp-nobukti" value="' + esc(rec.noBukti) + '"></div>',

      '<div class="sp-f"><label for="sp-tarif">Uang harian (tarif per hari)</label><input id="sp-tarif" value="' + esc(rec.tarif ? rupiah(rec.tarif) : '') + '"></div>',
      '<div class="sp-f"><label for="sp-pph">PPh 23</label><input id="sp-pph" value="' + esc(rec.pph23 ? rupiah(rec.pph23) : '0') + '"></div>',
      '<div class="sp-f"><label>Jumlah kotor</label><div class="sp-baca" id="sp-kotor">' + rupiah(hari > 0 ? angka(rec.tarif) * hari : 0) + '</div></div>',

      '<div class="sp-f sp-lebar" style="flex-direction:row;gap:8px;align-items:center">',
      '<button type="button" class="kp-mini-btn" id="sp-hapus-baris">Hapus baris dari daftar</button>',
      '<span class="sp-nomor-teks">' + (rec.id ? 'Tersimpan' : 'Belum disimpan') + (rec.uraianBku ? ' · BKU: ' + esc(rec.uraianBku.slice(0, 60)) : '') + '</span>',
      '</div>',
      '</div>'
    ].join('\n');

    pasangKejadianForm();
  }

  function pasangKejadianForm() {
    const ubah = (sel, terapkan) => {
      const el = $(sel);
      if (!el) return;
      el.addEventListener('input', () => { terapkan(el.value); renderForm(); });
      el.addEventListener('change', () => { terapkan(el.value); renderForm(); });
    };

    ubah('#sp-pegawai', (v) => {
      const p = S.pegawai[Number(v)];
      const rec = recordSaatIni();
      if (!rec) return;
      if (p) {
        rec.nama = p.nama; rec.nip = p.nip;
        rec.pangkatGolongan = p.pangkatGolongan || p.golongan || '';
        rec.jabatan = p.jabatan || '';
      }
    });
    ubah('#sp-nip', v => { const r = recordSaatIni(); if (r) r.nip = v; });
    ubah('#sp-gol', v => { const r = recordSaatIni(); if (r) r.pangkatGolongan = v; });
    ubah('#sp-jabatan', v => { const r = recordSaatIni(); if (r) r.jabatan = v; });
    ubah('#sp-tanggal', v => {
      const r = recordSaatIni(); if (!r) return;
      r.tanggalBuat = v;
      if (!r.berangkat) r.berangkat = v;
      if (!r.kembali) r.kembali = v;
    });
    ubah('#sp-berangkat', v => { const r = recordSaatIni(); if (r) r.berangkat = v; });
    ubah('#sp-kembali', v => { const r = recordSaatIni(); if (r) r.kembali = v; });
    ubah('#sp-waktu', v => { const r = recordSaatIni(); if (r) r.waktu = v; });
    ubah('#sp-maksud', v => { const r = recordSaatIni(); if (r) r.maksud = v; });
    ubah('#sp-tempat', v => { const r = recordSaatIni(); if (r) r.tempatTujuan = v; });
    ubah('#sp-kodekeg', v => { const r = recordSaatIni(); if (r) r.kodeKegiatan = v; });
    ubah('#sp-koderek', v => { const r = recordSaatIni(); if (r) r.kodeRekening = v; });
    ubah('#sp-nobukti', v => { const r = recordSaatIni(); if (r) r.noBukti = v; });
    ubah('#sp-tarif', v => { const r = recordSaatIni(); if (r) r.tarif = angka(v); });
    ubah('#sp-pph', v => { const r = recordSaatIni(); if (r) r.pph23 = angka(v); });

    const hapus = $('#sp-hapus-baris');
    if (hapus) hapus.addEventListener('click', () => {
      S.draft.splice(S.index, 1);
      if (S.index >= S.draft.length) S.index = Math.max(0, S.draft.length - 1);
      renderSemua();
    });

    document.querySelectorAll('#sp-pager [data-nav]').forEach(b => b.addEventListener('click', () => {
      const n = Number(b.dataset.nav);
      if (!S.draft.length) return;
      S.index = (S.index + n + S.draft.length) % S.draft.length;
      renderSemua();
    }));
  }

  function renderDaftar() {
    const tabel = $('#sp-tabel-daftar');
    if (!tabel) return;
    const j = $('#sp-jumlah');
    if (j) j.textContent = S.daftar.length ? S.daftar.length + ' surat' : '';
    if (!S.daftar.length) {
      tabel.innerHTML = '<tbody><tr><td class="sp-kosong">Belum ada SPPD tersimpan.</td></tr></tbody>';
      return;
    }
    tabel.innerHTML = [
      '<thead><tr><th>Nomor surat</th><th>Tanggal</th><th>Pegawai</th><th>Tujuan</th><th>Hari</th><th style="text-align:right">Uang harian</th><th></th></tr></thead><tbody>',
      S.daftar.map(s => [
        '<tr data-id="' + esc(s.id) + '">',
        '<td>' + esc(s.nomor || '-') + '</td>',
        '<td>' + esc(s.tanggalBuat) + '</td>',
        '<td>' + esc(s.nama || '-') + '</td>',
        '<td>' + esc(s.tempatTujuan || '-') + '</td>',
        '<td>' + esc(String(s.hari || '')) + '</td>',
        '<td class="num">' + rupiah(s.tarif) + '</td>',
        '<td><button type="button" class="kp-mini-btn" data-hapus="' + esc(s.id) + '">Hapus</button></td>',
        '</tr>'
      ].join('')),
      '</tbody>'
    ].join('');
  }

  function renderSemua() {
    renderBku();
    renderForm();
    renderDaftar();
  }

  /* ── tambah dari BKU ─────────────────────────────────────────────────────── */
  function tambahDariBku() {
    const pilih = [...document.querySelectorAll('.sp-cb:checked')].map(c => Number(c.dataset.bku));
    if (!pilih.length) { APP.toast('Pilih dulu baris BKU-nya.', true); return; }
    const semua = barisBku();
    let n = 0;
    for (const idx of pilih) {
      const r = semua.find(x => x.index === idx);
      if (!r) continue;
      const sudah = S.draft.some(d => d.noBukti && d.noBukti === r.noBukti && d.tanggalBuat === r.tanggal);
      if (sudah) continue;
      const rec = recordKosong();
      rec.tanggalBuat = r.tanggal;
      rec.berangkat = r.tanggal;
      rec.kembali = r.tanggal;
      rec.kodeKegiatan = r.kodeKegiatan;
      rec.kodeRekening = r.kodeRekening;
      rec.noBukti = r.noBukti;
      rec.tarif = r.tarif;
      rec.uraianBku = r.uraian;
      S.draft.push(rec);
      n += 1;
    }
    if (!n) { APP.toast('Baris yang dipilih sudah ada di Data SPPD.', true); return; }
    S.index = S.draft.length - n;
    renderSemua();
    APP.toast(n + ' baris ditambahkan ke Data SPPD.');
  }

  /* ── simpan ──────────────────────────────────────────────────────────────── */
  async function simpan() {
    const rec = recordSaatIni();
    if (!rec) { APP.toast('Belum ada baris yang bisa disimpan.', true); return; }
    if (!rec.nama) { APP.toast('Pegawai yang diperintah belum dipilih.', true); return; }
    const tombol = $('#sp-simpan');
    if (tombol) tombol.disabled = true;
    try {
      const j = await api('/api/sppd/simpan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rec.id, butir: { ...rec, tarif: String(rec.tarif), pph23: String(rec.pph23) }, identitas: identitasKirim() })
      });
      rec.id = j.surat.id;
      APP.toast(j.baru ? 'SPPD tersimpan dengan nomor ' + j.surat.nomor : 'SPPD diperbarui.');
      await muatDaftar();
      renderSemua();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    } finally {
      if (tombol) tombol.disabled = false;
    }
  }

  function identitasKirim() {
    const i = S.identitas || {};
    return {
      nama: i.namaSekolah || '', npsn: S.npsn, alamat: i.alamat || '',
      kecamatan: i.kecamatan || '', namaKepala: i.namaKepala || '', nipKepala: i.nipKepala || ''
    };
  }

  /* ── dokumen ─────────────────────────────────────────────────────────────── */
  function kop() {
    const i = S.identitas || {};
    const logo = S.logoAda
      ? '<img src="/api/kwitansi/logo?t=' + esc(S.logoUrl) + '" alt="Logo" onerror="this.style.display=\'none\'">'
      : '<div style="width:62px"></div>';
    return [
      '<div class="sp-kop">', logo,
      '<div class="sp-kop-teks">',
      '<div class="k1">PEMERINTAH DAERAH KABUPATEN ' + esc(up(i.kabupaten || '')) + '</div>',
      '<div class="k2">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>',
      '<div class="k1">SATUAN PENDIDIKAN FORMAL</div>',
      '<div class="k3">' + esc(up(i.namaSekolah || '')) + '</div>',
      '<div class="k4">' + esc(i.alamat || '') + '</div>',
      '</div></div>'
    ].join('');
  }

  function lembarSppd(d) {
    const s = d.surat; const i = d.identitas;
    const baris = (no, label, nilai, titik) => '<tr><td class="no">' + no + '</td><td class="lbl">' + label + '</td><td class="titik">:</td><td>' + (nilai || '') + '</td></tr>';
    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">SURAT PERINTAH PERJALANAN DINAS</div><div class="j2">(SPPD)</div></div>',
      '<div class="sp-judul"><div class="j2">Nomor : ' + esc(s.nomor || '') + '</div></div>',
      '<table class="sp-sppd-list">',
      baris('1.', 'Pejabat yang memberi perintah', 'KSPF ' + esc(i.nama)),
      baris('2.', 'Nama pegawai yang diperintah', esc(s.pegawai.nama)),
      baris('3.', 'a. Pangkat dan golongan', esc(s.pegawai.pangkatGolongan)),
      baris('', 'b. Jabatan/Instansi', esc(s.pegawai.jabatan)),
      baris('', 'c. NIP', esc(s.pegawai.nip)),
      baris('4.', 'Maksud perjalanan dinas', esc(s.maksud)),
      baris('5.', 'Alat angkut yang dipergunakan', 'Kendaraan Pribadi'),
      baris('6.', 'a. Tempat berangkat', esc(i.nama)),
      baris('', 'b. Tempat tujuan', esc(s.tempatTujuan)),
      baris('7.', 'a. Lamanya perjalanan dinas', esc(d.lama.teks) + ' (' + esc(String(d.lama.hari)) + ' hari)'),
      baris('', 'b. Tanggal berangkat', esc(d.lampiran.berangkatPanjang)),
      baris('', 'c. Tanggal harus kembali', esc(d.lampiran.kembaliPanjang)),
      baris('8.', 'Pembebanan Anggaran', ''),
      baris('', 'a. Instansi', 'Anggaran BOS'),
      baris('', 'b. Mata anggaran', esc(s.kodeRekening) + ' / ' + esc(s.kodeKegiatan)),
      baris('9.', 'Keterangan lain-lain', esc(s.waktu)),
      '</table>',
      '<div class="sp-ttd"><div class="sp-ttd-kotak">',
      '<div class="tmpt">Dikeluarkan di : ' + esc(i.kecamatan || '') + '</div>',
      '<div class="tmpt">Pada tanggal : ' + esc(d.lampiran.tanggalPanjang) + '</div>',
      '<div>KSPF ' + esc(i.nama) + '</div>',
      '<div class="nama">' + esc(i.namaKepala) + '</div>',
      '<div>NIP. ' + esc(i.nipKepala) + '</div>',
      '</div></div>',
      '</div>'
    ].join('');
  }

  function lembarSuratTugas(d) {
    const s = d.surat; const i = d.identitas;
    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">S U R A T   T U G A S</div><div class="j2">NOMOR : ' + esc(s.nomor || '') + '</div></div>',
      '<p style="margin-top:14px">Kepala SPF ' + esc(i.nama) + ' dengan ini menugaskan kepada:</p>',
      '<table class="sp-penerima"><thead><tr><th>No</th><th>Nama</th><th>NIP</th><th>Jabatan</th></tr></thead><tbody>',
      '<tr><td style="text-align:center">1</td><td>' + esc(s.pegawai.nama) + '</td><td>' + esc(s.pegawai.nip) + '</td><td>' + esc(s.pegawai.jabatan) + '</td></tr>',
      '</tbody></table>',
      '<p style="margin-top:12px">Untuk ' + esc(s.maksud) + ' Pada :</p>',
      '<table class="sp-sppd-list">',
      '<tr><td style="width:22%">Hari / Tanggal</td><td class="titik">:</td><td>' + esc(s.hariNama) + ', ' + esc(d.lampiran.tanggalPanjang) + '</td></tr>',
      '<tr><td>Tanggal</td><td class="titik">:</td><td>' + esc(d.lampiran.berangkatPanjang) + ' s.d. ' + esc(d.lampiran.kembaliPanjang) + '</td></tr>',
      '<tr><td>Waktu</td><td class="titik">:</td><td>' + esc(s.waktu) + '</td></tr>',
      '<tr><td>Tempat</td><td class="titik">:</td><td>' + esc(s.tempatTujuan) + '</td></tr>',
      '</table>',
      '<p style="margin-top:12px">Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.</p>',
      '<div class="sp-ttd"><div class="sp-ttd-kotak">',
      '<div class="tmpt">' + esc(i.kecamatan || '') + ', ' + esc(d.lampiran.tanggalPanjang) + '</div>',
      '<div>Kepala SPF ' + esc(i.nama) + '</div>',
      '<div class="nama">' + esc(i.namaKepala) + '</div>',
      '<div>NIP. ' + esc(i.nipKepala) + '</div>',
      '</div></div>',
      '</div>'
    ].join('');
  }

  function lembarLaporan(d) {
    const s = d.surat; const i = d.identitas;
    const baris = (no, label, nilai) => '<tr><td class="no">' + no + '</td><td class="lbl">' + label + '</td><td class="titik">:</td><td>' + (nilai || '') + '</td></tr>';
    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">LAPORAN PERJALANAN DINAS</div></div>',
      '<table class="sp-sppd-list" style="margin-top:12px">',
      baris('1.', 'Pejabat yang memberi perintah', 'KSPF ' + esc(i.nama)),
      baris('2.', 'Nama pegawai yang diperintah', esc(s.pegawai.nama)),
      baris('3.', 'a. Pangkat dan golongan', esc(s.pegawai.pangkatGolongan)),
      baris('', 'b. Jabatan/Instansi', esc(s.pegawai.jabatan)),
      baris('4.', 'Maksud perjalanan dinas', esc(s.maksud)),
      baris('5.', 'Alat angkut yang dipergunakan', 'Kendaraan Pribadi'),
      baris('6.', 'a. Tempat berangkat', esc(i.nama)),
      baris('', 'b. Tempat tujuan', esc(s.tempatTujuan)),
      baris('7.', 'a. Lamanya perjalanan dinas', esc(d.lama.teks) + ' (' + esc(String(d.lama.hari)) + ' hari)'),
      baris('', 'b. Tanggal berangkat', esc(d.lampiran.berangkatPanjang)),
      baris('', 'c. Tanggal harus kembali', esc(d.lampiran.kembaliPanjang)),
      '</table>',
      '<p style="margin-top:12px"><b>LAPORAN HASIL PELAKSANAAN TUGAS:</b></p>',
      '<p style="margin:6px 0 0">URAIAN HASIL PERJALANAN DINAS:</p>',
      '<div style="min-height:56px;margin-top:4px">—</div>',
      '<div class="sp-ttd"><div class="sp-ttd-kotak">',
      '<div class="tmpt">' + esc(i.kecamatan || '') + ', ' + esc(d.lampiran.tanggalPanjang) + '</div>',
      '<div>KSPF ' + esc(i.nama) + '</div>',
      '<div class="nama">' + esc(i.namaKepala) + '</div>',
      '<div>NIP. ' + esc(i.nipKepala) + '</div>',
      '</div></div>',
      '<table class="sp-travel" style="margin-top:18px">',
      '<thead><tr><th colspan="2">Berangkat dari</th><th colspan="2">Tiba di</th></tr>',
      '<tr><th>Tanggal</th><th>Pejabat yang memberi tugas</th><th>Tanggal</th><th>Pejabat yang menerima tugas</th></tr></thead>',
      '<tbody><tr><td>' + esc(d.lampiran.berangkatPanjang) + '</td><td>' + esc(s.pegawai.nama) + '</td><td>' + esc(d.lampiran.kembaliPanjang) + '</td><td>' + esc(s.pegawai.nama) + '</td></tr>',
      '<tr><td colspan="4" style="text-align:center">I. ' + esc(i.nama) + ' &nbsp;&nbsp; II. ' + esc(s.tempatTujuan) + '</td></tr></tbody>',
      '</table>',
      '</div>'
    ].join('');
  }

  function lembarPenerima(p) {
    const i = S.identitas || {};
    const j = p.jumlah || {};
    const baris = p.baris.map((b, n) => [
      '<tr>',
      '<td style="text-align:center">' + (n + 1) + '</td>',
      '<td>' + esc(b.nama) + '</td>',
      '<td>' + esc(b.nip) + '</td>',
      '<td>' + esc(b.jabatan) + '</td>',
      '<td style="text-align:center">' + esc(b.noBukti) + '</td>',
      '<td class="num">' + b.volumeHari + '</td>',
      '<td class="num">' + b.volumeUnit + '</td>',
      '<td class="num">' + rupiah(b.tarif) + '</td>',
      '<td class="num">' + rupiah(b.kotor) + '</td>',
      '<td class="num">' + rupiah(b.pph23) + '</td>',
      '<td class="num">' + rupiah(b.penerimaan) + '</td>',
      '</tr>'
    ].join('')).join('');

    return [
      '<div class="sp-lembar">', kop(),
      '<div class="sp-judul"><div class="j1">DAFTAR PENERIMA UANG HARIAN PERJALANAN DINAS</div></div>',
      '<div class="sp-judul"><div class="j2">BANTUAN OPERASIONAL SEKOLAH (BOS)</div>',
      '<div class="j2">NOMOR : ' + esc(p.nomor) + '</div></div>',
      '<table class="sp-penerima"><thead>',
      '<tr><th rowspan="2">No</th><th rowspan="2">Nama</th><th rowspan="2">NIP</th><th rowspan="2">Jabatan</th><th rowspan="2">No Bukti</th>',
      '<th colspan="2">VOLUME</th><th rowspan="2">JUMLAH<br>HARGA SATUAN</th><th rowspan="2">JUMLAH<br>KOTOR</th><th rowspan="2">PPh 23*</th><th rowspan="2">JUMLAH<br>PENERIMAAN</th></tr>',
      '<tr><th>Jumlah Hari</th><th>Jumlah Unit</th></tr>',
      '</thead><tbody>',
      baris,
      '<tr class="jumlah"><td colspan="5" style="text-align:center">JUMLAH</td>',
      '<td class="num">' + (j.volumeHari || 0) + '</td>',
      '<td class="num">' + (j.volumeUnit || 0) + '</td>',
      '<td></td>',
      '<td class="num">' + rupiah(j.kotor) + '</td>',
      '<td class="num">' + rupiah(j.pph23) + '</td>',
      '<td class="num">' + rupiah(j.penerimaan) + '</td></tr>',
      '</tbody></table>',
      (j.hariSeragam === false ? '<p style="font-size:10px;margin:4px 0 0">Catatan: lama perjalanan antar-penerima berbeda; kolom Jumlah Hari menampilkan yang terpanjang.</p>' : ''),
      '<div class="sp-ttd" style="gap:36px">',
      '<div class="sp-ttd-kotak"><div>Mengetahui,</div><div>Kepala SPF ' + esc(i.namaSekolah || '') + '</div><div class="nama">' + esc(i.namaKepala || '') + '</div><div>NIP. ' + esc(i.nipKepala || '') + '</div></div>',
      '<div class="sp-ttd-kotak"><div>Bendahara,</div><div>&nbsp;</div><div class="nama">' + esc(i.namaBendahara || '') + '</div><div>NIP. ' + esc(i.nipBendahara || '') + '</div></div>',
      '</div>',
      '</div>'
    ].join('');
  }

  /* ── buka modal ──────────────────────────────────────────────────────────── */
  async function bukaReviewSppd() {
    const rec = recordSaatIni();
    if (!rec) { APP.toast('Belum ada baris SPPD untuk ditinjau.', true); return; }
    try {
      const j = await api('/api/sppd/pratinjau', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rec.id, butir: { ...rec, tarif: String(rec.tarif), pph23: String(rec.pph23) }, identitas: identitasKirim() })
      });
      const d = j.dokumen;
      const html = lembarSppd(d) + lembarSuratTugas(d) + lembarLaporan(d);
      S.modalCetak = html;
      bukaModal('Review SPPD — tiga dokumen', '<p class="sp-catatan">Dokumen contoh. Kalau ada yang kurang atau masih kacau, arahkan — nanti gua rapikan.</p>' + html, { bisaCetak: true });
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  async function bukaReviewPenerima() {
    const daftarNomor = S.kelompok.filter(k => k.jumlah > 0);
    if (!daftarNomor.length) { APP.toast('Belum ada SPPD tersimpan.', true); return; }
    const opsi = daftarNomor.map(k => `<option value="${esc(k.nomor)}">${esc(k.nomor)} — ${k.jumlah} penerima</option>`).join('');
    bukaModal('Review Daftar Penerima SPPD',
      '<p class="sp-catatan">Pilih nomor surat, lalu tekan Muat.</p>'
      + '<div class="sp-aksi" style="margin-bottom:10px"><div class="kp-periode"><label for="sp-pilih-nomor">Nomor surat</label>'
      + `<select id="sp-pilih-nomor">${opsi}</select></div>`
      + '<button type="button" class="kp-mini-btn" id="sp-muat-penerima">Muat</button></div>'
      + '<div id="sp-penerima-wadah"></div>',
      { bisaCetak: false });
    const tombol = document.getElementById('sp-muat-penerima');
    if (tombol) tombol.addEventListener('click', muatPenerima);
  }

  async function muatPenerima() {
    const sel = document.getElementById('sp-pilih-nomor');
    const wadah = document.getElementById('sp-penerima-wadah');
    if (!sel || !wadah) return;
    try {
      const j = await api('/api/sppd/penerima?nomor=' + encodeURIComponent(sel.value));
      const html = lembarPenerima(j);
      wadah.innerHTML = html;
      S.modalCetak = html;
      document.getElementById('sp-modal-cetak').hidden = false;
    } catch (e) { wadah.innerHTML = '<p class="sp-catatan">' + esc(pesanGalat(e)) + '</p>'; }
  }

  /* ── modal daftar pegawai ────────────────────────────────────────────────── */
  function bukaModalPegawai() {
    const barisPegawai = (p, i) => [
      '<tr data-i="' + i + '">',
      '<td><input class="sp-peg-nama" value="' + esc(p.nama || '') + '"' + (p.sumber === 'profil' ? ' readonly title="dari profil sekolah"' : '') + '></td>',
      '<td><input class="sp-peg-nip" value="' + esc(p.nip || '') + '"' + (p.sumber === 'profil' ? ' readonly' : '') + '></td>',
      '<td><input class="sp-peg-gol" value="' + esc(p.pangkatGolongan || p.golongan || '') + '"></td>',
      '<td><input class="sp-peg-jab" value="' + esc(p.jabatan || '') + '"></td>',
      '<td style="text-align:center">' + (p.sumber === 'profil'
        ? '<span style="font-size:11px;color:var(--muted)">profil</span>'
        : '<button type="button" class="kp-mini-btn sp-peg-hapus">×</button>') + '</td>',
      '</tr>'
    ].join('');

    const html = [
      '<p class="sp-catatan">Kepala Sekolah & Bendahara otomatis ikut dari profil sekolah (tidak bisa dihapus di sini). Tambahkan pegawai lain, lalu tekan <b>Simpan daftar pegawai</b>.</p>',
      '<table class="sp-table" id="sp-tabel-pegawai" style="font-size:12.5px">',
      '<thead><tr><th>Nama</th><th>NIP</th><th>Pangkat/Golongan</th><th>Jabatan</th><th style="width:40px"></th></tr></thead>',
      '<tbody>' + S.pegawai.map(barisPegawai).join('') + '</tbody>',
      '</table>',
      '<div class="sp-aksi" style="margin-top:10px"><button type="button" class="kp-mini-btn" id="sp-peg-tambah">+ Tambah baris</button></div>'
    ].join('');

    bukaModal('Daftar pegawai', html, { bisaSimpanPegawai: true });

    const tbody = document.querySelector('#sp-tabel-pegawai tbody');
    const pasangHapus = () => tbody.querySelectorAll('.sp-peg-hapus').forEach(b => b.addEventListener('click', () => { b.closest('tr').remove(); }));
    pasangHapus();

    const tambah = document.getElementById('sp-peg-tambah');
    if (tambah) tambah.addEventListener('click', () => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td><input class="sp-peg-nama"></td><td><input class="sp-peg-nip"></td><td><input class="sp-peg-gol"></td><td><input class="sp-peg-jab"></td>'
        + '<td style="text-align:center"><button type="button" class="kp-mini-btn sp-peg-hapus">×</button></td>';
      tbody.appendChild(tr);
      pasangHapus();
      tr.querySelector('input').focus();
    });
  }

  async function simpanPegawai() {
    const tbody = document.querySelector('#sp-tabel-pegawai tbody');
    if (!tbody) return;
    const daftar = [...tbody.querySelectorAll('tr')].map(tr => ({
      nama: tr.querySelector('.sp-peg-nama').value,
      nip: tr.querySelector('.sp-peg-nip').value,
      pangkatGolongan: tr.querySelector('.sp-peg-gol').value,
      jabatan: tr.querySelector('.sp-peg-jab').value
    }));
    try {
      const j = await api('/api/sppd/pegawai/simpan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pegawai: daftar })
      });
      APP.toast(`${j.jumlah} pegawai tersimpan` + (j.dilewati ? `, ${j.dilewati} baris kosong dilewati.` : '.'));
      await muatPegawai();
      renderForm();
      tutupModal();
    } catch (e) { APP.toast(pesanGalat(e), true); }
  }

  /* ── muat data ───────────────────────────────────────────────────────────── */
  async function muatIdentitas() {
    try {
      const j = await api('/api/school/profile');
      const s = j.school || {};
      S.identitas = {
        npsn: s.npsn || S.npsn,
        namaSekolah: s.namaSekolah || '', alamat: s.alamat || '', kecamatan: s.kecamatan || '',
        kabupaten: s.kabupaten || '',
        namaKepala: s.kepalaSekolah || '', nipKepala: s.nipKepala || '',
        namaBendahara: s.bendahara || '', nipBendahara: s.nipBendahara || ''
      };
    } catch (_) {
      const m = APP.metaSekolah ? APP.metaSekolah() : {};
      S.identitas = {
        npsn: S.npsn, namaSekolah: m.namaSekolah || '', alamat: m.alamat || '', kecamatan: m.kecamatan || '',
        kabupaten: m.kabupaten || '', namaKepala: '', nipKepala: '', namaBendahara: '', nipBendahara: ''
      };
    }
  }

  async function muatPegawai() {
    const j = await api('/api/sppd/pegawai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profil: identitasKirim() })
    });
    S.pegawai = j.pegawai || [];
  }

  async function muatDaftar() {
    const j = await api('/api/sppd');
    S.daftar = j.daftar || [];
    S.kelompok = j.kelompok || [];
    S.terakhir = j.terakhir || 0;
    S.awalan = j.awalan || '';
    S.akhiran = j.akhiran || '';
  }

  async function muatReferensi() {
    try {
      const j = await api('/api/sppd/referensi');
      S.referensi = { kegiatan: j.kegiatan || [], rekening: j.rekening || [] };
    } catch (_) { S.referensi = { kegiatan: [], rekening: [] }; }
  }

  /* ── kejadian halaman ────────────────────────────────────────────────────── */
  function pasangKejadianHalaman() {
    const t = $('#sp-tambah'); if (t) t.addEventListener('click', tambahDariBku);
    const s = $('#sp-simpan'); if (s) s.addEventListener('click', simpan);
    const tw = $('#sp-triwulan');
    if (tw) tw.addEventListener('change', () => { S.triwulan = Number(tw.value) || 1; renderBku(); });
    const pg = $('#sp-pegawai-btn'); if (pg) pg.addEventListener('click', bukaModalPegawai);
    const rv = $('#sp-review-btn'); if (rv) rv.addEventListener('click', bukaReviewSppd);
    const pn = $('#sp-penerima-btn'); if (pn) pn.addEventListener('click', bukaReviewPenerima);

    const tutup = $('#sp-modal-tutup'); if (tutup) tutup.addEventListener('click', tutupModal);
    const simpeg = $('#sp-modal-simpan-pegawai'); if (simpeg) simpeg.addEventListener('click', simpanPegawai);
    const cetak = $('#sp-modal-cetak');
    if (cetak) cetak.addEventListener('click', () => { if (S.modalCetak) cetakLembar(S.modalCetak); });

    const tabelDaftar = $('#sp-tabel-daftar');
    if (tabelDaftar) tabelDaftar.addEventListener('click', async (ev) => {
      const b = ev.target.closest('[data-hapus]');
      if (b) {
        try {
          await api('/api/sppd/hapus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.dataset.hapus }) });
          APP.toast('SPPD dihapus.');
          await muatDaftar();
          renderSemua();
        } catch (e) { APP.toast(pesanGalat(e), true); }
        return;
      }
      const tr = ev.target.closest('tr[data-id]');
      if (!tr) return;
      try {
        const j = await api('/api/sppd/ambil?id=' + encodeURIComponent(tr.dataset.id));
        const s = j.surat;
        const rec = recordKosong();
        Object.assign(rec, {
          id: s.id, tanggalBuat: iso(s.tanggalBuat), kodeKegiatan: s.kodeKegiatan, kodeRekening: s.kodeRekening,
          noBukti: s.noBukti, tarif: s.tarif, pph23: s.pph23,
          nama: s.pegawai.nama, nip: s.pegawai.nip,
          pangkatGolongan: s.pegawai.pangkatGolongan, jabatan: s.pegawai.jabatan,
          maksud: s.maksud, tempatTujuan: s.tempatTujuan, berangkat: iso(s.berangkat), kembali: iso(s.kembali), waktu: s.waktu || ''
        });
        const ada = S.draft.findIndex(d => d.id === rec.id);
        if (ada >= 0) { S.draft[ada] = rec; S.index = ada; } else { S.draft.push(rec); S.index = S.draft.length - 1; }
        renderSemua();
      } catch (e) { APP.toast(pesanGalat(e), true); }
    });
  }

  /* ── mulai ───────────────────────────────────────────────────────────────── */
  function tampilkanKunci(pesan) {
    const k = $('#sp-kunci'); const i = $('#sp-isi');
    if (i) i.classList.add('hidden');
    if (k) { k.classList.remove('hidden'); k.innerHTML = '<b>Fitur PERSEDIAAN belum aktif</b><p>' + esc(pesan) + '</p>'; }
  }

  async function mulai(percobaan) {
    const n = Number(percobaan) || 0;
    pasangGaya();
    let me = null;
    try {
      const r = await fetch('/api/auth/me', { headers: { Accept: 'application/json' } });
      if (r.ok) me = await r.json();
    } catch (_) { me = null; }

    // JANGAN menyerah sekali gagal. Pernah terjadi: pada muat-ulang pertama, sesi belum
    // siap sehingga `mulai()` pulang lebih awal dan sub-tab SPPD TIDAK PERNAH terbentuk
    // sampai halaman dimuat ulang lagi. Kwitansi memakai pola coba-ulang yang sama
    // (lihat `aktifkanPersediaan` di app.js) justru karena masalah sekelas ini.
    if (!me || !me.authenticated || !me.user) {
      if (n < 25) { setTimeout(() => mulai(n + 1), 200); return; }
      console.warn('[sppd-ui] sesi belum terbaca setelah 25 percobaan — sub-tab SPPD tidak dipasang.');
      return;
    }

    const role = me.user.role;
    if (!['USER', 'SEKOLAH', 'SUPER_ADMIN'].includes(role)) return;

    S.user = me.user;
    S.pro = me.pro || null;
    S.npsn = String(me.user.npsn || '').trim();

    // Panel PERSEDIAAN dibuat oleh `kwitansi-ui.js`, jadi bisa BELUM ada saat modul ini
    // jalan. Tanpa percobaan ulang, area konten akan kosong melompong.
    const panel = document.getElementById('panel-persediaan');
    if (!panel) {
      if (n < 40) { setTimeout(() => mulai(n + 1), 150); return; }
      console.warn('[sppd-ui] panel PERSEDIAAN tidak pernah muncul — sub-tab SPPD tidak dipasang.');
      return;
    }
    pasangKerangka();
    pasangKejadianHalaman();

    if (!(S.pro && S.pro.aktif) && role !== 'SUPER_ADMIN') {
      tampilkanKunci('Paket PRO sekolah ini belum aktif, jadi SPPD belum bisa dibuat.');
      return;
    }

    const isi = $('#sp-isi');
    if (isi) isi.classList.remove('hidden');

    try {
      await muatIdentitas();
      await Promise.all([muatReferensi(), muatPegawai().catch(() => { })]);
      await muatDaftar();
    } catch (e) {
      APP.toast(pesanGalat(e), true);
    }
    S.siap = true;
    if (S.tab === 'sppd') renderSemua();
  }

  window.BospSppd = { mulai, pilihTab, __terpasang: true, keadaan: S };
  mulai();
})();
