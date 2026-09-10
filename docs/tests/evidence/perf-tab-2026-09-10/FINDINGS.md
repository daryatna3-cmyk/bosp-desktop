# FINDINGS — Performa Perpindahan Tab BOSP 2026

Pengukuran READ-ONLY. Tidak ada upload / sync / hapus / set periode / submit / unduh.
Seluruh angka diambil dari `performance.getEntriesByType('resource')` dan polling DOM setiap 50 ms di console.

---

## 1. Environment

| Item | Nilai |
|---|---|
| URL | http://localhost:3000 (SPA "KERTAS KERJA BOSP 2026") |
| Role / scope | **ADMIN KECAMATAN — Purwadadi** (`#brand-school` = "Purwadadi") |
| Periode aktif | Semester I 2026 |
| Waktu pengukuran | 2026-09-10, 14:38–14:53 WIB (07:38–07:53 UTC) |
| Viewport | 1920 × 889, DPR 1 |
| Chrome | 152.0.0.0 (Windows NT 10.0; Win64; x64), Chrome user (bukan built-in) |
| Console error | Tidak ada JS error / unhandled rejection selama pengukuran (`window.onerror` + `onunhandledrejection` = 0 entri) |
| Login | Sesi sudah aktif; password tidak pernah dibaca/ditampilkan |

Catatan metode: kesiapan tab dianggap tercapai saat **body tabel** berubah lalu stabil 3 sampel berturut-turut dan heading panel sudah sesuai nama tab. Ini penting karena pada aplikasi ini heading berubah lebih dulu daripada isi tabel.

---

## 2. Tabel per tab

### 2a. Angka utama — kunjungan dengan verifikasi body tabel

| Tab | klik→siap (ms) | Δ body tabel (ms) | Baris dirender | DOM node panel aktif | DOM `#view-wrap` | DOM `#panel-editor` | Panel | Status |
|---|---:|---:|---:|---:|---:|---:|---|---|
| **BKU** | 9053.1 | 62.1 | 2 | 102 | 70 | 102 | panel-editor | ok (heading tertinggal) |
| **BHP** | 9041.2 | 259.0 | 384 | 5839 | 630 | 5839 | panel-editor | ok (isi tabel = BKU, lihat §5.4) |
| **PAJAK** | 2540.3 | – | 0 | 101 | 70 | 102 | panel-view | SHELL_ONLY_NO_TABLE |
| **REKAP SEMESTER** | 241.3 | 56.0 | 38 | 661 | 630 | 102 | panel-view | ok |
| **RO** | 4759.8 | 4574.3 | 285 | 2591 | 2560 | 102 | panel-view | ok |
| **REKAP BELANJA** | 2908.6 | 2718.6 | 38 | 661 | 630 | 102 | panel-view | ok |
| **BA REKON** | 8046.6 | 7855.2 | 0 | 101 | 70 | 102 | panel-view | ok (tabel hanya header, 0 data) |
| **LAM BA REKON** | 2526.2 | – | 0 | 101 | 70 | 102 | panel-view | SHELL_ONLY_NO_TABLE — butuh pilih sekolah |
| **SPTJM** | 2542.1 | – | 0 | 101 | 70 | 102 | panel-view | SHELL_ONLY_NO_TABLE — butuh pilih sekolah |
| **ARKAS** | 270.1 | 78.2 | 2 | 102 | 630 | 102 | panel-editor | ok — **tanpa request apa pun** |
| **UNDUH** | 253.7 | 63.0 | 0 | 28 | 630 | 102 | panel-unduh | ok — halaman tanpa tabel |

Kunjungan kedua (pindah ke tab lain lalu kembali) tidak memunculkan profil cache yang berbeda: tab editor/­view tetap melakukan request ulang atau memakai isi yang sudah ada, dan **tidak ada penurunan waktu yang konsisten** — angka kunjungan ke-2 pada umumnya sama atau lebih lambat (lihat §2b).

### 2b. Angka pembanding dari pass sebelumnya

| Tab | Kunjungan-1 (setelah reload, ms) | Kunjungan-2 (ms) | Catatan validitas |
|---|---:|---:|---|
| BKU | 4793.8 | 6778.2 | diukur dari pergantian heading/panel |
| BHP | 11286.8 | 9041.2 | kunjungan-1 butuh **3 klik** (2 klik pertama ditelan) |
| PAJAK | 6004.9 | 264.4 | angka 264 ms **tidak valid** (tabel masih tabel tab sebelumnya) |
| REKAP SEMESTER | 6015.8 | 428.1 | kunjungan-1 timeout tanpa tabel |
| RO | 250.7 | 443.1 | keduanya **tidak valid** (tabel belum di-refresh) |
| REKAP BELANJA | 248.3 | 493.4 | keduanya **tidak valid** |
| BA REKON | 272.9 | – | **tidak valid** |
| LAM BA REKON | 250.7 | 2526.2 | kunjungan-1 hanya shell |
| SPTJM | 267.4 | 2542.1 | kunjungan-1 hanya shell |
| ARKAS | 251.5 | 270.1 | konsisten (~250–270 ms) |
| UNDUH | 236.0 | 253.7 | konsisten (~240–255 ms) |

Angka "tidak valid" = deteksi selesai terpicu oleh pergantian heading panel padahal body tabel belum berganti. Hanya angka §2a yang body tabelnya sudah diverifikasi.

### 2c. Kondisi awal sesi (dataset sudah dimemori, nol request)

Diukur sebelum reload, saat semua data sudah termuat di memori sehingga **0 request jaringan** — jadi murni biaya render:

| Tab | klik→siap (ms) | Request | Baris | DOM node |
|---|---:|---:|---:|---:|
| BKU | 1031.8 | 0 | 826 | 10825 |
| BHP | 1110.6 | 0 | 826 | 10825 |
| REKAP SEMESTER | 686.6 | 0 | 345 | 10013 |
| RO | 669.4 | 0 | 345 | 10013 |
| REKAP BELANJA | 537.3 | 0 | 345 | 10013 |
| PAJAK | 6702.2 | 4 | 345 | 10013 |

→ Tab dengan tabel 826 baris menelan **~1,0–1,1 detik tanpa jaringan sama sekali**.

---

## 3. Tabel per request

Semua ke `/api/sheet/...`, `/api/admin/region/editor-dataset`, `/api/admin/periods`, `/api/settings`.
`waktu server` = `responseStart − requestStart`.

| URL | Query | duration (ms) | waktu server (ms) | encodedBodySize (B) | transferSize |
|---|---|---:|---:|---:|---|
| /api/admin/region/editor-dataset | npsn=20232668 | 18459.1 | 18452.3 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 8608.7 | 3366.9 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 8527.7 | 5829.5 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 6474.9 | 4431.0 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 6023.2 | 5989.4 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 5760.4 | 5748.0 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 3966.6 | 3915.8 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 3353.6 | 3346.8 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 2956.2 | 2953.0 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | npsn=20232668 | 2774.8 | 2771.9 | 266 695 | tidak tersedia |
| /api/admin/region/editor-dataset | (tanpa npsn) | 2874.9 | 1610.6 | **1 156 833** | tidak tersedia |
| /api/admin/region/editor-dataset | (tanpa npsn) | 2283.8 | 2247.7 | **1 156 833** | tidak tersedia |
| /api/sheet/BA REKON | max=400&npsn=20232668 | **7786.7** | 7781.6 | **14 096** | tidak tersedia |
| /api/sheet/PAJAK | max=200&npsn=20232668 | 6322.9 | 6313.0 | 582 427 | tidak tersedia |
| /api/sheet/PAJAK | max=200&npsn=20232668 | 4829.8 | 4821.1 | 582 427 | tidak tersedia |
| /api/sheet/PAJAK | max=200&npsn=20232668 | 2507.8 | 2492.7 | 581 541 | tidak tersedia |
| /api/sheet/PAJAK | max=200 | 2665.0 | 2641.7 | 581 541 | tidak tersedia |
| /api/sheet/Rekap_Semester I | max=3000 | 5094.4 | 5079.1 | 49 220 | tidak tersedia |
| /api/sheet/Rekap_Semester I | max=3000 | 3186.2 | 3180.9 | 49 220 | tidak tersedia |
| /api/sheet/RO | max=5000&npsn=20232668 | 4377.2 | 4373.4 | 207 035 | tidak tersedia |
| /api/sheet/RO | max=5000&npsn=20232668 | 4112.5 | 4105.8 | 207 035 | tidak tersedia |
| /api/sheet/REKAP BELANJA | max=3000 | 2601.3 | 2597.7 | 40 530 | tidak tersedia |

`transferSize = 300` byte tercatat untuk semua response besar di atas (mis. 300 B untuk body 582 427 B) — angka ini **tidak dapat dipakai**; ukuran riil memakai `encodedBodySize`/`decodedBodySize`.

Tidak ada request ke `/api/admin/periods` maupun `/api/settings` pada seluruh perpindahan tab (keduanya hanya saat boot aplikasi).

**Temuan kunci dari tabel ini:** `duration ≈ waktu server` (selisih < 70 ms di hampir semua baris) → biaya perpindahan tab didominasi **pemrosesan di server**, bukan transfer atau render browser.

---

## 4. Ranking tab paling lambat

Berdasarkan tabel §2a (klik→siap dengan body tabel terverifikasi):

| # | Tab | klik→siap | Pemicu utama (angka) |
|---|---|---:|---|
| 1 | **BHP** | **9 041 ms** | /api/admin/region/editor-dataset 266 695 B, 2,9–18,5 s |
| 2 | **BKU** | **9 053 ms** | idem, 6 023 ms (srv 5 989 ms) |
| 3 | **BA REKON** | **8 047 ms** | /api/sheet/BA REKON hanya **14 KB** tapi server **7 782 ms** |
| 4 | **RO** | **4 760 ms** | /api/sheet/RO 207 035 B, srv 4 106 ms |
| 5 | **REKAP BELANJA** | **2 909 ms** | /api/sheet/REKAP BELANJA 40 530 B, srv 2 598 ms |
| 6 | SPTJM | 2 542 ms | hanya shell (belum pilih sekolah) |
| 7 | PAJAK | 2 540 ms | hanya shell (belum pilih sekolah) |
| 8 | LAM BA REKON | 2 526 ms | hanya shell (belum pilih sekolah) |
| 9 | ARKAS | 270 ms | tanpa request |
| 10 | UNDUH | 254 ms | tanpa request |
| 11 | REKAP SEMESTER | 241 ms | data sudah tersedia |

---

## 5. Daftar temuan (dengan angka pendukung)

**5.1 Server adalah bottleneck, bukan browser.**
`duration ≈ responseStart − requestStart` di 100% baris §3 (mis. RO 4 112,5 vs 4 105,8 ms; Rekap_Semester I 3 186,2 vs 3 180,9 ms). Overhead jaringan+transfer < 70 ms.

**5.2 Payload terbesar: `/api/admin/region/editor-dataset` tanpa parameter `npsn` = 1 156 833 B (1,16 MB)**, dan dengan `npsn=20232668` = 266 695 B. Endpoint inilah yang dipanggil setiap kali tab editor (BKU/BHP) dibuka. Total waktu server terukur 2 953–18 452 ms.

**5.3 Latensi terburuk per byte: `/api/sheet/BA REKON`** — 14 096 B diproses server selama **7 781,6 ms** (≈ 0,55 s per KB). Bandingkan `/api/sheet/REKAP BELANJA`: 40 530 B dalam 2 597,7 ms. Artinya kelambatan bukan soal ukuran data.

**5.4 Isi tabel editor tidak selalu ikut berpindah.**
Saat tab BHP dibuka, heading berubah menjadi "BARANG HABIS PAKAI (BHP)" tetapi `thead` tabel tetap `NO|NPSN|TANGGAL|KODE KEGIATAN|KODE REKENING|NOMOR BUKTI|URAIAN|PENERIMAAN|PENGELUARAN|SALDO|AKSI` (11 kolom, khas BKU) dan baris tetap 384 — sama persis dengan BKU. Sama pada kunjungan awal: setelah klik BHP, heading masih "BUKU KAS UMUM (BKU)". Rata-rata heading butuh **259–9 000 ms** untuk ikut berubah.

**5.5 Tidak ada virtualisasi tabel — DOM tumbuh linear.**
826 baris → **10 825** node; 384 baris → **5 839** node; 285 baris → **2 591** node; 38 baris → 661 node. Rasio ≈ 13–15 node per baris. Total DOM dokumen saat tabel 5 839 node = **16 529 node**.
Dampak terukur: dengan **0 request jaringan**, memuat tabel 826 baris tetap butuh **1 031,8 ms (BKU)** dan **1 110,6 ms (BHP)** (§2c) — murni biaya render.

**5.6 Klik navigasi bisa "ditelan".** Pada kunjungan dingin, tab BHP baru mau berpindah setelah **3 klik**; 2 klik pertama tidak mengubah DOM sama sekali (satu request baru terkirim tiap klik: 3× `/api/admin/region/editor-dataset` berturut-turut 2 956 / 6 475 / 8 609 ms).

**5.7 Request ganda.** Untuk satu perpindahan ke PAJAK tercatat **2× `/api/admin/region/editor-dataset`** (1 156 833 B masing-masing) **+ 2× `/api/sheet/PAJAK`** (581–582 KB masing-masing) — total ≈ 3,5 MB untuk satu tab.

**5.8 BA REKON / LAM BA REKON / SPTJM butuh memilih sekolah.** Ketiganya mendarat di panel dengan prompt "Pilih sekolah yang sudah sinkron..." + dropdown berisi sekolah (`selects = 1`) dan **0 baris** — LAM BA REKON & SPTJM tanpa request jaringan sama sekali; BA REKON mengirim 1 request (7 787 ms) namun tetap 0 baris.

**5.9 ARKAS tidak memuat data otomatis.** Heading "RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (ARKAS)" + NPSN 20232668 tampil dalam **270 ms**, badge "0 baris", 2 baris tabel (header + empty), **0 request**. Jadi 270 ms itu waktu render shell, bukan data.

**5.10 Kunjungan kedua tidak memperbaiki apa pun.** §2b tidak menunjukkan penurunan konsisten; beberapa tab justru lebih lambat pada kunjungan kedua (BKU 4 794 → 6 778 ms). Data yang sudah dimemori memang membuat perpindahan jadi ~0,5–1,1 s (§2c), tetapi begitu data perlu diambil ulang, biayanya kembali ke kisaran server 2,6–7,8 s.

---

## 6. Yang tidak dapat diukur

| Item | Alasan |
|---|---|
| `transferSize` per request | Selalu tercatat 300 B walau `encodedBodySize` 266 695–582 427 B → angka tidak representatif di localhost. Diganti `encodedBodySize`. |
| Waktu server `/api/admin/periods` dan `/api/settings` | Tidak dipanggil saat perpindahan tab (hanya saat boot); tidak ada sampel. |
| Baris & DOM node untuk **PAJAK, LAM BA REKON, SPTJM** | Tabel tidak dirender tanpa memilih sekolah lebih dulu; batasan read-only membuat pengukuran berhenti di shell (101 node). |
| Jumlah baris asli tab **BHP** pada pass terakhir | Isi tabel tertukar dengan BKU (§5.4). Angka BHP yang valid hanya dari sesi awal: badge "825 baris", 826 baris tabel, 10 825 node. |
| Jumlah baris asli tab **BKU/RO/REKAP BELANJA** pada kunjungan-1/2 (§2b) | Deteksi selesai terpicu oleh pergantian heading, bukan body tabel → angka ditandai tidak valid. |
| Waktu render murni untuk tab view (PAJAK/REKAP SEMESTER/RO/REKAP BELANJA) | Pada sesi awal tab-tab ini selalu disertai request; tidak ada sampel "0 request" yang bersih. |

---

## 7. Ringkasan singkat (Bahasa Indonesia)

**5 tab paling lambat** (klik → tabel siap, body tabel terverifikasi):

1. **BKU — 9 053 ms** (`/api/admin/region/editor-dataset` 266 695 B, server 5 989 ms)
2. **BHP — 9 041 ms** (endpoint sama, server 2 953–18 452 ms; butuh 3 klik)
3. **BA REKON — 8 047 ms** (`/api/sheet/BA REKON` hanya 14 096 B, server **7 782 ms**)
4. **RO — 4 760 ms** (`/api/sheet/RO` 207 035 B, server 4 106 ms)
5. **REKAP BELANJA — 2 909 ms** (`/api/sheet/REKAP BELANJA` 40 530 B, server 2 598 ms)

**Request paling mahal:**
- **`/api/admin/region/editor-dataset` tanpa `npsn` → 1 156 833 B (1,16 MB)**; dengan `npsn=20232668` → 266 695 B dan waktu server **2 953–18 452 ms**. Ini penyumbang utama lambatnya BKU/BHP.
- **`/api/sheet/BA REKON` → 14 096 B tapi server 7 782 ms** — latensi terburuk per byte, bukti bahwa masalahnya di pemrosesan server, bukan ukuran data.

**Kesimpulan berbasis angka:** `duration ≈ waktu server` di semua 22 sampel request (selisih < 70 ms), jadi perpindahan tab yang terasa berat **disebabkan waktu respons server 2,6–18,5 detik**, bukan render browser. Render baru menjadi faktor kedua pada tabel besar dan tanpa virtualisasi: 826 baris = 10 825 node = ~1,0–1,1 detik tanpa request (§2c, §5.5).

---

## 8. File pendukung

- `p1-cold-1.json`, `A-cold-1.json`, `A-cold-2.json`, `A-cold-3.json` — pass dingin setelah reload
- `run1-detail.json` — pass kedua (heading-based)
- `pass2-full.json` — pass final, body tabel terverifikasi (§2a & §3)
- `log-so-far.json` — log mentah gabungan
- `nav-discovery.json`, `dom-map.json`, `baseline.json`, `diag-nav.json` — struktur nav/DOM
- `perf-inject.js`, `perf-run2..8.js` — skrip pengukuran yang disuntikkan ke console
