# Laporan Pengukuran Waktu Render Per Tab (Peran ADMIN_KECAMATAN)

- **Tanggal ukur:** 2026-09-19 (Asia/Jakarta)
- **URL:** http://localhost:3000/
- **Akun:** ADMIN KECAMATAN — Purwadadi (memakai sesi login yang SUDAH ADA; tidak ada login ulang)
- **Sekolah terpilih (tetap, tidak diganti selama pengukuran):** SD NEGERI MITRABAKTI
- **Bukti sekolah terpilih:** `#si-npsn` = **20233023**, `#si-nama` = SD NEGERI MITRABAKTI, `#row-count` = **1004 baris**, pager = "Sekolah 12 dari 35"
- **Metode:** pilih sekolah lewat pager sekolah (11× tombol "Sekolah berikutnya", dari Sekolah 1 → Sekolah 12)
- **Tidak ada data yang diubah.** Tidak ada tombol Simpan / Hapus / Upload / Sinkron / Unduh / Reset yang diklik.

## 1. Status pengamat longtask

Pengamat longtask **DIDUKUNG** dan berhasil dipasang:

```js
window.__lt = [];
new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push({start: e.startTime, dur: e.duration})))
  .observe({entryTypes:['longtask']});
```

Total entri longtask yang terkumpul selama sesi pengukuran: **20 entri**.

## 2. Cara ukur (yang benar-benar dijalankan)

1. Pilih sekolah sekali di awal (SD NEGERI MITRABAKTI, 20233023) lewat pager sekolah, lalu **tidak diganti lagi**.
2. Untuk setiap tab: `t0 = performance.now()` → klik `nav button[data-module="<tab>"]` → **polling tiap 50 ms** di konteks halaman.
   - `tMuncul` = polling pertama ketika panel aktif punya `tbody tr` dengan teks tidak kosong.
   - `tSelesai` = polling pertama ketika jumlah `tbody tr` **tidak berubah selama 400 ms** berturut-turut.
   - `msSampaiMuncul = tMuncul - t0`, `msSampaiStabil = tSelesai - t0`.
3. Bila tab target kebetulan sedang aktif, terlebih dulu di-"pre-clear" dengan membuka menu **UNDUH** (menu ini hanya berpindah tampilan, tidak mengunduh apa pun), agar render yang diukur adalah render masuk tab yang baru.
4. Untuk tab yang **tidak punya tabel `tbody`** (BA REKON, SPTJM), dipakai varian berbasis isi: yang dipantau adalah panjang `innerText` panel aktif, bukan jumlah baris.

Panel aktif yang dipakai aplikasi: `#panel-editor` untuk **BKU** dan **BHP**; `#panel-view` untuk PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM.

## 3. Tabel hasil (diurutkan dari PALING BERAT ke paling ringan berdasarkan msSampaiStabil)

| # | Tab | ms sampai baris muncul | ms sampai stabil | jumlah baris | jumlah node DOM | longtask (jumlah / total ms) | NPSN yang tampil |
|---|-----|----------------------|------------------|--------------|-----------------|------------------------------|------------------|
| 1 | **PAJAK** | 9.727 | **10.167** | 1.518 | 51.870 | 1 / 1.133 | heading: 20233023 — isi tabel: **33 NPSN berbeda** |
| 2 | **REKAP SEMESTER** | 858 | **1.272** | 38 | 8.490 | 0 / 0 | heading: 20233023 — isi tabel: 35 NPSN (semua sekolah) |
| 3 | **BKU** | 126 | **1.085** | 1.004 | 55.957 | 1 / 399 | 20233023 (1 sekolah saja) |
| 4 | **RO** | 630 | **1.033** | 285 | 10.431 | 1 / 87 | 20233023 (1 sekolah saja) |
| 5 | **REKAP BELANJA** | 500 | **910** | 38 | 8.501 | 0 / 0 | heading: 20233023 — isi tabel: 35 NPSN (semua sekolah) |
| 6 | **BHP** | 147 | **818** | 535 | 51.870 | 0 / 0 | 20233023 (1 sekolah saja) |
| 7 | **LAM BA REKON** | 228 | **647** | 286 | 9.034 | 0 / 0 | heading: 20233023 — tabel tidak punya kolom NPSN |
| 8 | **SPTJM** | n/a — dokumen (tidak ada baris tabel); konten muncul 62 ms | **581** | 0 (dokumen) | 7.938 | 0 / 0 | heading: 20233023 (dokumen) |
| 9 | **BA REKON** | n/a — dokumen (tidak ada baris tabel); konten muncul 67 ms | **484** | 0 (dokumen) | 7.941 | 0 / 0 | heading: 20233023 (dokumen) |

Catatan: angka tidak dibulatkan. Nilai `longtask total ms` adalah penjumlahan durasi longtask yang **mulai** dalam rentang `t0..tSelesai`.
Catatan: "jumlah node DOM" = `document.getElementsByTagName('*').length` **seluruh dokumen** (bukan hanya panel aktif), jadi tab yang isinya kecil tetap ikut menghitung panel lain yang masih tersimpan di DOM. Untuk BHP dan PAJAK angkanya sama (51.870) karena isi kedua panel itu sama-sama ada di DOM saat diukur.

## 4. Tab PALING berat dan yang ringan

**Paling berat:**
1. **PAJAK — 10.167 ms.** Jauh paling berat. Ada **1 longtask raksasa 1.133 ms** (main thread diblokir >1 detik). Penyebab jelas: tab ini merender **1.518 baris** untuk **33 sekolah sekaligus** (lihat uji khusus PAJAK di bawah). Baris pertama baru muncul di 9.727 ms dan tabel langsung muncul utuh (9.727 → 10.167), jadi pengguna melihat tabel kosong ±9,7 detik.
2. **REKAP SEMESTER — 1.272 ms** (38 baris, tapi isinya rekap 35 sekolah).
3. **BKU — 1.085 ms.** 1.004 baris, 1 longtask 399 ms, dan jumlah node DOM tertinggi (55.957). Tapi baris pertama sudah muncul di 126 ms sehingga secara *persepsi* terasa lebih cepat daripada REKAP SEMESTER.
4. **RO — 1.033 ms** (285 baris, 1 longtask kecil 87 ms).

**Ringan (di bawah 1 detik):**
- **REKAP BELANJA — 910 ms** (38 baris, tanpa longtask)
- **BHP — 818 ms** (535 baris, tanpa longtask)
- **LAM BA REKON — 647 ms** (286 baris, tanpa longtask)
- **SPTJM — 581 ms** (dokumen, tanpa longtask)
- **BA REKON — 484 ms** (dokumen, tanpa longtask) ← paling ringan

Kesimpulan singkat: **PAJAK adalah satu-satunya tab yang benar-benar membuat aplikasi berat** (≈10× lebih lambat dari tab terberat berikutnya, dan satu-satunya dengan longtask > 1 detik). Tab kedua/ketiga (REKAP SEMESTER, BKU, RO) berada di kisaran ~1 detik dan masih wajar. Sisanya di bawah 1 detik dan tidak memicu longtask.

## 5. Uji tambahan khusus PAJAK (apakah menyaring sekolah terpilih?)

Diukur dengan sekolah terpilih = **SD NEGERI MITRABAKTI (20233023)**:

- **Jumlah baris tabel PAJAK:** **1.518 baris** (`tbody tr`), dengan 1.516 sel NPSN terisi.
- **Jumlah NPSN berbeda yang tampil di tabel:** **33 NPSN berbeda** (dari 35 sekolah yang tersedia di kecamatan).
- Distribusi baris terbanyak: `20233023` (Mitrabakti) = **256 baris**, lalu `20232932` = 91, `20233250` = 85, `20233160` = 82, `20233161` = 74.

**Bukti/kesimpulan: tab PAJAK TIDAK menyaring sekolah yang dipilih.** Meski header menampilkan "PAJAK SD NEGERI MITRABAKTI" dan dropdown bernilai 20233023, tabel di bawahnya memuat data **33 sekolah** sekaligus (2 sekolah dari 35 tidak punya baris). Inilah sumber utama beratnya tab PAJAK: aplikasi merender pajak seluruh kecamatan, bukan hanya sekolah terpilih.

## 6. Tab yang tidak menampilkan tabel (dicatat apa adanya)

### BA REKON
- **Pengukuran tabel GAGAL/tidak berlaku:** polling baris tabel berhenti karena timeout **60.049 ms** tanpa satu pun `tbody tr` (`finalRows` = 0).
- **Yang sebenarnya muncul:** sebuah **dokumen "BERITA ACARA REKONSILIASI — REALISASI BOS REGULER SEMESTER I TAHUN 2026"** untuk SD NEGERI MITRABAKTI (KodeOrganisasi 20233023, Kec. Purwadadi).
- Konten dokumen tampil pada **67 ms** dan stabil pada **484 ms**; panjang teks dokumen 1.323 karakter.
- Struktur DOM: hanya **DIV 32, SPAN 36, P 3** — **tidak ada elemen `<table>`, tidak ada `<tbody>`, tidak ada `<iframe>`, tidak ada `<canvas>`**. Jadi dokumen ini dirender dengan DIV/SPAN, bukan tabel.

### SPTJM
- **Pengukuran tabel tidak berlaku:** tidak ada `tbody tr` sama sekali (tab ini juga lolos dari pengukuran berbasis tabel).
- **Yang sebenarnya muncul:** dokumen **"SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK"** untuk SD NEGERI MITRABAKTI (KodeOrganisasi 20233023).
- Konten tampil pada **62 ms** dan stabil pada **581 ms**; panjang teks dokumen 1.571 karakter.
- Struktur DOM: **DIV 28, SPAN 37, P 3** — tanpa `<table>`/`<tbody>`/`<iframe>`/`<canvas>`.
- **Observasi apa adanya (tidak ditebak):** nomor dokumen pada SPTJM tertulis `Nomor : 800.1.11.1/026-SDN.Balewinaya.Purwadadi` (menyebut Balewinaya), padahal sekolah yang ditampilkan di dokumen adalah **SD NEGERI MITRABAKTI (20233023)**. Ini kemungkinan bug penomoran dokumen, dicatat sebagai temuan.

## 7. Catatan/keterbatasan yang perlu diketahui

1. **BKU sudah pernah terbuka saat tahap pemilihan sekolah.** Karena itu, sebelum diukur, BKU di-"pre-clear" (pindah ke menu UNDUH) lalu dibuka kembali, supaya yang diukur adalah render masuk tab yang baru. Meski begitu, data BKU bisa saja masih tersimpan di cache aplikasi, sehingga angka BKU 1.085 ms kemungkinan adalah skenario "hangat", bukan render dari nol.
2. `distinctNpsn` yang dihitung dari `innerText` panel **tercemar dropdown** "Pilih sekolah yang sudah sinkron..." yang memuat 35 opsi sekolah. Karena itu uji NPSN per tabel dihitung **hanya dari sel `tbody tr`** (`analysisResults[*].distinctNpsnInTable`).
3. Menu **UNDUH** dipakai hanya sebagai "tab netral" untuk membersihkan tampilan sebelum mengukur; menu ini tidak mengunduh file dan tidak mengubah data.
4. Semua angka mentah per tab — **termasuk jejak waktu tiap polling** — tersimpan di `raw-measurements.json`.

## 8. Berkas hasil

| Berkas | Keterangan |
|---|---|
| `raw-measurements.json` | Semua angka mentah: `summary` (9 tab), `measureResults` (pengukuran berbasis tabel + timeline tiap polling), `measureResults2` (pengukuran berbasis isi/dokumen + timeline tiap polling), `analysisResults` (NPSN per tabel, header tabel, baris pertama/terakhir) |
| `ba-rekon-document-state.png` | Tangkapan layar tab BA REKON (dokumen Berita Acara Rekonsiliasi, bukan tabel) |
| `sptjm-document-state.png` | Tangkapan layar tab SPTJM (dokumen Surat Pernyataan Tanggung Jawab Mutlak) |

Tangkapan layar (tautan CDN):
- BA REKON: ![BA REKON - dokumen Berita Acara Rekonsiliasi](https://sc02.alicdn.com/kf/Ae2c43fe5633c4f6d93fd9630fddfb768R.png)
- SPTJM: ![SPTJM - dokumen Surat Pernyataan Tanggung Jawab Mutlak](https://sc02.alicdn.com/kf/A31127bd8d20c4388848f23e7bf582123U.png)
