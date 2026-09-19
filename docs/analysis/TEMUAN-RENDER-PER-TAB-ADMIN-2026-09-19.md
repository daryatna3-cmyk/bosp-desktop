# Temuan: berat render per tab — peran ADMIN (2026-09-19)

**Tujuan:** mencari tab mana yang masih membuat aplikasi berat saat menampilkan data, sebagai bahan diskusi sebelum perbaikan apa pun dikerjakan.
**Peran:** HANYA admin. Diukur pada akun **ADMIN_KECAMATAN Purwadadi** (sesi milik pemilik). Akun sekolah **tidak** ikut diukur di sini.

> Angka di dokumen ini **tidak boleh** dipakai untuk membenarkan pekerjaan peran sekolah. Butir peran sekolah (`SEK-08`) diukur terpisah, untuk sekolah saja.

---

## Cara ukur

- Alat: pembacaan DOM langsung di halaman aplikasi (`http://localhost:3000`), di sesi admin pemilik.
- Keadaan: sekolah **dikunci pada SD NEGERI MITRABAKTI (NPSN 20233023)** — BKU 1.004 baris, sekolah terberat yang terukur — supaya semua tab dibandingkan pada keadaan yang sama.
- Ukuran: `ms` dari klik menu tab sampai jumlah `tbody tr` **tidak berubah selama 400 ms** (polling 50 ms). Dicatat juga jumlah baris, jumlah node DOM, dan longtask pada rentang itu.
- Berkas mentah: `docs/tests/evidence/admin-render-per-tab-2026-09-19/raw-measurements.json` (+ laporan dan tangkapan layar di folder yang sama).

---

## Hasil (sebelum perbaikan PAJAK)

| # | Tab | ms sampai stabil | baris | node DOM | longtask | NPSN yang tampil |
|---|---|---|---|---|---|---|
| 1 | **PAJAK** | **10.167** | 1.516 | 51.870 * | **1 / 1.133 ms** | **33 NPSN** |
| 2 | REKAP SEMESTER | 1.272 | 38 | 8.490 | 0 | 35 NPSN |
| 3 | **BKU** | **1.085** | **1.004** | **55.957** | **1 / 399 ms** | 1 (20233023) |
| 4 | RO | 1.033 | 285 | 10.431 | 1 / 87 ms | 1 sekolah |
| 5 | REKAP BELANJA | 910 | 38 | 8.501 | 0 | 35 NPSN |
| 6 | BHP | 818 | 535 | 51.870 * | 0 | 1 (20233023) |
| 7 | LAM BA REKON | 647 | 286 | 9.034 | 0 | tanpa kolom NPSN |
| 8 | SPTJM | 581 | — (dokumen) | 7.938 | 0 | dokumen |
| 9 | BA REKON | 484 | — (dokumen) | 7.941 | 0 | dokumen |

\* Angka node DOM BHP dan PAJAK terbaca **sama persis (51.870)** padahal jumlah barisnya berbeda jauh. Kemungkinan artefak pengukuran — **belum dipastikan**, jadi jangan dipakai sebagai angka pasti.

**Bacaan:** PAJAK memang terberat, ±10× tab berikutnya. Sisa terberat setelah itu adalah **BKU 1.004 baris** — dan BKU yang memegang dua rekor lain: node DOM terbanyak (55.957) dan longtask terbesar (399 ms).

---

## Perbaikan PAJAK — keputusan pemilik, dan hasilnya

Pemilik memutuskan: pada akun admin, tab PAJAK **harus benar-benar menyaring satu sekolah yang dipilih** (mengikuti tab BKU), bukan menampilkan semua sekolah tersinkron. Dilaksanakan commit `64b31fe`.

Akar masalahnya: baris sekolah terpilih sudah diterapkan lebih dulu, lalu **ditimpa** oleh blok yang menerapkan seluruh sekolah tersinkron (`server.js`, blok `entries`) — PAJAK bukan anggota `isRegionalSingleSchoolSheet` (isinya hanya BA REKON, LAM BA REKON, SPTJM), jadi pilihan sekolah tidak berpengaruh apa pun pada isi tabel; hanya judulnya berubah.

**Terukur sesudah perbaikan** (cara ukur sama, sekolah diganti bergantian):

| Uji | Sekolah terpilih | ms sampai stabil | baris data | NPSN berbeda |
|---|---|---|---|---|
| 1 | SD NEGERI KORANJI (20232932) | **574** | 91 | **1** |
| 2 | SD NEGERI MITRABAKTI (20233023) | **627** | 128 | **1** |

- Isi PAJAK **berubah** saat sekolah diganti — sebelumnya sama saja (1.516 baris / 33 NPSN) walau sekolah diganti.
- Verifikasi lanjutan: dari 91 baris data Uji 1, **91/91** ber-NPSN 20232932; tidak ada baris sisa sekolah lain.
- **Waktu turun dari ~10.167 ms menjadi 574–627 ms.** Sebabnya: komputasi engine untuk 35 sekolah tidak lagi dijalankan, karena respons berhenti setelah satu sekolah.

Yang **tidak** disentuh: jalur akun sekolah (`public/app.js` tidak berubah sama sekali) dan rute unduhan (rute export membaca datanya lewat jalurnya sendiri).

---

## Temuan tambahan yang dicatat, BELUM diperiksa

1. **Nomor dokumen SPTJM diduga salah.** Saat tab menampilkan **SD NEGERI MITRABAKTI**, nomor dokumen SPTJM terbaca `800.1.11.1/026-SDN.Balewinaya.Purwadadi` — memuat nama sekolah lain. Penyebab **belum diperiksa**; jangan ditebak dulu. Perlu diperiksa pada peran admin, terpisah dari pekerjaan lain.
2. **Hitungan node DOM BHP = PAJAK (51.870)** — kemungkinan artefak ukur (lihat catatan * di atas).
3. **BA REKON dan SPTJM bukan tabel.** Keduanya tidak punya `tbody`/`table`; isinya dokumen DIV/SPAN. Karena itu kolom "baris" tidak berlaku. (Angka 584/581 ms yang tercatat adalah waktu sampai isi dokumen tampil.)
4. **Catatan metodologis:** pada klik pertama ke sebuah tab, jendela "tidak berubah 400 ms" bisa terpenuhi saat tabel masih kosong. Pengukuran ulang dilakukan setelah pergantian sekolah supaya render benar-benar terbangun.

---

## Batas yang belum terverifikasi

- **Belum ada pengukuran durasi render untuk BKU 1.004 baris sesudah perbaikan PAJAK** — angka 1.085 ms di atas diukur sebelum perbaikan.
- Belum ada pengukuran untuk **BA REKON/SPTJM yang berisi data lengkap** (keduanya hanya terukur sebagai dokumen tanpa tabel).
- Semua angka diambil dari **satu akun** (ADMIN_KECAMATAN Purwadadi) dan satu sekolah terberat. Peran **SUPER_ADMIN** dan **ADMIN_KABUPATEN** (cakupan lebih luas) **belum diukur** — bisa jadi lebih berat, belum ada buktinya.
- Pengukuran ini **bukan** pengukuran CPU/profiling; ia mengukur waktu sampai tampilan stabil di peramban, yang dipengaruhi juga oleh panggilan API dan jaringan lokal.

---

## Urutan berat (untuk diskusi perbaikan)

1. PAJAK — **sudah ditangani** (`64b31fe`): 10.167 → ~600 ms.
2. **BKU 1.004 baris** — 1.085 ms, 55.957 node DOM, longtask 399 ms. Kandidat berikutnya untuk `A-08`, dan sekarang jadi tabel admin terberat yang tersisa.
3. REKAP SEMESTER / RO / REKAP BELANJA — kisaran 0,9–1,3 detik, tanpa longtask besar.
4. BHP / LAM BA REKON / SPTJM / BA REKON — di bawah 1 detik; kemungkinan tidak perlu diprioritaskan.

---

# TAMBAHAN (2026-09-19, malam) — BEBAN MUAT PERTAMA, inilah masalah sebenarnya

Pemilik mengoreksi arah: yang dirasa berat **bukan** tabel BKU 1.004 baris, melainkan **lamanya data tampil pada muat pertama setelah masuk (login) dan setelah refresh**. Bagian ini menjawab itu.
**Peran:** hanya ADMIN_KECAMATAN (akun `kec.purwadadi@domain.com`, cakupan Purwadadi). SUPER_ADMIN dan ADMIN_KABUPATEN **jalur tampilannya berbeda** — belum diukur dan tidak dicampur ke sini.

## Keadaan pengukuran
- Server **dimuat ulang** lebih dulu supaya cache-nya **dingin** (menyerupai keadaan setelah login baru). Login memakai isian tersimpan di peramban — tanpa menebak sandi.
- Dicatat dari Navigation/Resource Timing, ms sejak navigation start.

## Hasil

**Muat ulang (boot):** shell/sidebar tampil cepat, tapi data tabel pertama baru muncul jauh kemudian.

| Peristiwa | ms sejak mulai navigasi |
|---|---|
| domContentLoaded | 160 |
| first-contentful-paint / shell terlihat | 200–260 |
| **baris placeholder** | ~5.850 |
| **data tabel pertama (309 baris) tampil** | **~9.341** |

Penyebab tunggalnya: **`/api/admin/region/editor-schools` = 9.048 ms** (berjalan solo, jadi angka ini murni — bukan efek tumpang tindih). Setelah itu `editor-dataset?npsn=20232585` hanya 25 ms.

**Klik-pertama tiap tab (tab dingin, server dingin) — panggilan `/api/` terberat:**

| Endpoint | Durasi dingin |
|---|---|
| `/api/sheet/RO?max=5000&npsn=20232585` | **13.015 ms** |
| `/api/sheet/Rekap_Semester I?max=3000` | **12.546 ms** |
| `/api/sheet/REKAP BELANJA?max=3000` | **12.216 ms** |
| `/api/sheet/PAJAK?max=200&npsn=20232585` | **9.977 ms** |
| `/api/admin/region/editor-schools` | **9.048 ms** |
| `/api/sheet/SPTJM` · `/api/sheet/BA REKON` · `/api/sheet/LAM BA REKON` | 942 · 857 · 805 ms |

**Setelah server panas (permintaan ulang):** endpoint yang sama kembali dalam **20–594 ms**, dan seluruh tab selesai **486–1.065 ms**.

## Kesimpulan: kelambatan ada di SERVER, bukan di render tabel

- Selisih antara waktu-tampil-total dan durasi panggilan API hanya ~460–620 ms untuk 38–309 baris → **render tabel sendiri di bawah ~200 ms**.
- Bukti server meng-cache sangat jelas: `PAJAK` 9.977 ms → **39 ms** saat diulang; `RO` 13.015 ms → **39 ms**.
- Artinya begitu data tersedia, UI responsif. Yang mahal adalah **biaya hitung/parse PERTAMA di server** (pembangunan cache `editor-schools` + perhitungan sheet PAJAK/RO/Rekap Semester/Rekap Belanja).

## Batas yang belum terverifikasi
- Angka dingin `RO`, `Rekap_Semester I`, `REKAP BELANJA`, dan `PAJAK` diambil saat beberapa permintaan **berjalan tumpang tindih**, sehingga bisa **terinflasi** oleh saling-rebut. Yang benar-benar solo hanya `editor-schools` (9.048 ms). Untuk angka dingin solo tiap endpoint sheet, pengukuran harus diulang satu per satu dari server yang baru dinyalakan.
- **Belum** diukur untuk peran SUPER_ADMIN dan ADMIN_KABUPATEN (jalur berbeda, ada scope sendiri).
- Belum ada pengukuran ulang BKU 1.004 baris (sengaja diturunkan prioritasnya oleh pemilik).
- `BA REKON` dan `SPTJM` menampilkan pemilih sekolah (bukan tabel), jadi kolom "jumlah baris" tidak berlaku.

## Urutan prioritas baru (menggantikan urutan lama)

1. **`/api/admin/region/editor-schools` (9,0 detik)** — ini yang menahan data pertama saat boot; muncul di setiap login/refresh.
2. **`/api/sheet/RO` · `/api/sheet/Rekap_Semester I` · `/api/sheet/REKAP BELANJA` · `/api/sheet/PAJAK`** (10–13 detik dingin) — ini yang menahan klik-pertama tiap tab.
3. Tabel BKU 1.004 baris — **diturunkan**, bukan sasaran sekarang.

---

# BEDAH `/api/admin/region/editor-schools` — apa yang mahal, dan apa yang akan disentuh

Ditelusuri 2026-09-19 (peran ADMIN, akun Purwadadi). **Belum ada perubahan kode** — ini pembedahan dan usulan.

## Cara kerja endpoint sekarang (`server.js:1746–1768`)

Tiga langkah:

| Langkah | Hasil ukur (probe read-only) | Catatan |
|---|---|---|
| 1. `activePeriodForAdmin(user)` | **0 ms**, 0 permintaan | bukan masalah |
| 2. `listSchoolsInScope(...)` | **2.398 ms**, **1** permintaan, 18 KB | satu query, tapi mahal di sisi basis data |
| 3. `listRegionalTransactionPayloads(...)` | **21.308 ms**, **72** permintaan, **18.853 baris**, **15,02 MB** | ← inilah biayanya |
| **Total** | **~23,7 s** (probe) / **9,0 s** (browser, permintaan solo) | angka mutlak berubah-ubah; porsinya yang penting |

## Akar masalahnya: 18.853 baris diunduh, lalu dibuang

`listRegionalTransactionPayloads` (`lib/supabase.js:380–425`) mengerjakan **jauh lebih banyak** daripada yang dibutuhkan:

1. Ambil daftar dataset dari `transaction_datasets` — **1 permintaan, murah**.
2. Lalu, **untuk setiap dataset**: panggil `requestAllRows('bku'|'bhp', { dataset_id })` dan susun payload lengkap **setiap baris** (`lib/supabase.js:405–423`).

Dengan 35 sekolah × BKU+BHP ≈ **70 dataset** → ~70 unduhan baris → **18.853 baris / 15,02 MB**. Itu ~90% dari seluruh waktu.

**Tetapi endpoint ini tidak butuh satu baris pun.** Lihat `server.js:1752–1755`: hasilnya cuma dipakai untuk membentuk himpunan NPSN yang **sudah tersinkron**, lalu seluruh baris dibuang. Respons akhirnya hanya `{sekolah: npsn, nama, kecamatan, kabupaten}`.

## Jalur ringan yang menjawab pertanyaan yang sama

Query metadata saja (tanpa mengambil baris), diukur dari probe:

```text
135 ms · 1 permintaan · 70 baris dataset (transaction_datasets, status SYNCED/FORWARDED/VERIFIED/LOCKED)
```

Jadi 18.853 baris yang tidak terpakai itu bisa hilang seluruhnya tanpa mengubah jawabannya.

## Perbaikan yang diusulkan (belum dikerjakan)

Tambahkan opsi `includeRows` (bawaan **true**) pada `listRegionalTransactionPayloads`, lalu endpoint ini memanggilnya dengan `includeRows: false` sehingga cukup berhenti setelah langkah daftar dataset. Cara ini dipilih karena **menjamin semantik himpunan "tersinkron" identik** — query, penyaring status, dan aturan "dataset terbaru per sekolah" tetap sama persis; yang dilewati hanya pengambilan baris.

**Perkiraan dampak:** 9,0 s → **≈2,5 s** (≈72% lebih cepat), dan **15 MB transfer hilang**. Sisa ~2,4 s adalah `listSchoolsInScope` (satu query) — itu **di luar** usulan ini dan akan menjadi sasaran berikutnya.

## Jalur yang DISENTUH

| Berkas | Bagian | Di zona beku? |
|---|---|---|
| `server.js` | hanya di dalam rute `/api/admin/region/editor-schools` (~baris 1751–1755) | **Tidak.** Region terjaga di `server.js` = 2254–2300, 2623–2644, 2668–2680, 2977–3069, 3563–3593 — semuanya jauh di bawah/atas baris ini |
| `lib/supabase.js` | hanya menambah parameter `includeRows` (bawaan `true`) pada `listRegionalTransactionPayloads` | **Tidak.** `lib/supabase.js` **bukan** salah satu dari 19 berkas terjaga (yang terjaga: `lib/engine.js`, `lib/xlsx-ops.js`, `lib/exporter.js`, `lib/admin-exporter.js`, `lib/parser.js`, `lib/sync-period-gate.js`, `lib/transaction-dataset-contract.js`, `lib/regional-upload-contract.js`, `lib/lifetime-quota-contract.js`, `public/index.html`, `public/style.css`, `public/account-settings.css`, `public/periode-resolver.js`, + 5 template) |

## Jalur yang TIDAK disentuh (sengaja)

- **`public/app.js` — nol perubahan.** Bentuk respons tetap `{schools:[{npsn, nama, kecamatan, kabupaten}]}`, jadi sisi tampilan tidak perlu ikut berubah. Ini juga yang menjaga **jalur akun sekolah tetap utuh**.
- **`listRegionalTransactionPayloads` tetap utuh untuk pemakai lain** yang memang butuh barisnya: `server.js:1370`, `server.js:1405`, `server.js:1788/1789` (editor-dataset), `server.js:2745/2750` (sheet). Bawaannya `true` supaya semuanya tidak berubah.
- **Rute unduhan/ekspor** (`/api/export-excel`, `/api/export-pdf`, `/api/export-full`, `export routes admin`) — tidak menyentuh endpoint ini.
- **`lib/engine.js`** (perhitungan sheet) — tidak perlu, karena endpoint ini tidak menghitung sheet.
- **Akun sekolah** — endpoint ini hanya dipakai jalur admin.

## Risiko semantik yang harus dijaga saat mengeksekusi

1. **Penyaring status per peran wajib sama.** `listRegionalTransactionPayloads` memilih status menurut `regionalRole` (`ADMIN_KABUPATEN` → `FORWARDED,VERIFIED,LOCKED`; selain itu → `SYNCED,FORWARDED,VERIFIED,LOCKED`). Perbaikan harus mempertahankannya.
2. **Jangan memakai `listDatasetHistory` mentah-mentah sebagai gantinya**: fungsi itu juga membaca `arkas_datasets` (`lib/supabase.js:314–331`), yang akan **menambah** sekolah ke himpunan tersinkron — itu mengubah perilaku. Karena itu opsinya adalah `includeRows: false` pada fungsi yang sudah dipakai, bukan mengganti fungsi.
3. **Uji yang harus lulus:** himpunan sekolah tersinkron hasil perbaikan = hasil sebelumnya (bandingkan daftar NPSN sebelum vs sesudah), 61/61 tes lulus, penjaga zona beku **UTUH**, penjaga peran lolos tanpa perubahan di `public/app.js`, dan **hasil unduhan tidak berubah**.

## Batas yang belum terverifikasi

- Angka probe (23,7 s) dan angka browser (9,0 s) **berbeda** karena kondisi beban saat pengukuran tidak sama (probe berjalan bersamaan dengan server aktif). Yang dapat diandalkan adalah **porsinya**: ~70 unduhan baris = ~90% biaya.
- Perkiraan "≈2,5 s" **belum diukur** — itu hitungan dari komponen (2,4 s + 0,135 s), bukan hasil setelah perbaikan.
- `listSchoolsInScope` 2,4 s untuk 1 query belum ditelusuri lebih dalam (kenapa satu query bisa 2,4 s).

---

# PERBAIKAN DILAKSANAKAN: `editor-schools` pakai `includeRows: false` (2026-09-19)

Perubahan: `lib/supabase.js` — `listRegionalTransactionPayloads` menerima opsi **`includeRows` (bawaan `true`)**; `server.js` — rute `/api/admin/region/editor-schools` memanggilnya dengan **`includeRows: false`**. Hanya satu titik pemanggil yang memakai `false`.

## Bukti jawabannya TIDAK berubah (uji setara, filter periode sama seperti produksi)

Diuji dengan `periodeId = 8bdef28b-13cc-48d2-8a69-895db94bf9ba` (periode aktif admin, diambil lewat `getActiveAdminPeriod` — jalur yang sama dengan endpoint):

| Cara | ms | permintaan | data | baris diunduh | NPSN tersinkron |
|---|---|---|---|---|---|
| LAMA (`includeRows: true`) | 10.158 | 72 | 15,00 MB | 18.853 | **35** |
| BARU (`includeRows: false`) | **1.791** | **1** | 3,08 MB | **0** | **35** |

```text
NPSN hanya di cara LAMA : tidak ada
NPSN hanya di cara BARU : tidak ada
=> IDENTIK — jawaban endpoint tidak berubah.  (82% lebih cepat, 11,92 MB tidak lagi diunduh)
```

## Hasil sesudah dipasang (diukur di peramban, server dingin, akun Purwadadi)

| Yang diukur | Sebelum | Sesudah | Hasil |
|---|---|---|---|
| `/api/admin/region/editor-schools` | 9.048 ms | **1.522 ms** | **−83% (~5,9× lebih cepat)** ✅ |
| Jumlah sekolah tersinkron (pager BKU) | 35 | **35** | tidak berubah ✅ |
| SD NEGERI MITRABAKTI (20233023), BKU | 1.004 baris | **1.004 baris** | tidak berubah ✅ |
| **Waktu DATA TABEL PERTAMA tampil** | ~9.341 ms | **10.126 ms** | ❌ **BELUM membaik** |

## Temuan terpenting: bebannya PINDAH, bukan hilang

Perbaikan ini berhasil untuk endpoint-nya, **tetapi belum terasa oleh pemakai** — karena ~9 detik itu **berpindah** ke panggilan berikutnya di rantai boot:

```text
/api/admin/region/editor-dataset?npsn=20232585  →  8.161 ms   ← bottleneck baru
```

`editor-dataset` memang perlu data, tapi ia juga memuat payload **seluruh sekolah** dalam cakupan, dan cache-nya (`regionalCache`) masih **dingin** saat muat pertama — jadi ia membayar beban yang sama (15 MB / ~70 permintaan) yang baru saja saya keluarkan dari `editor-schools`.

**Kesimpulan jujur: A-08 belum selesai.** Sasaran berikutnya = `editor-dataset` saat muat pertama (dan setelah itu panggilan `/api/sheet/*`). `editor-schools` sendiri sudah tidak lagi jadi masalah.

## Waktu per tab sesudah perbaikan (sekolah terpilih = Mitrabakti)

| Tab | ms sampai stabil | baris |
|---|---|---|
| BKU | 983 | 1.004 |
| BHP | 988 | 535 |
| PAJAK | 1.221 | 130 |
| REKAP SEMESTER | 2.558 | 38 |
| RO | 1.506 | 285 |
| REKAP BELANJA | 1.465 | 38 |
| BA REKON | 1.001 | dokumen (bukan tabel) |
| LAM BA REKON | 1.052 | 286 |
| SPTJM | 905 | dokumen (bukan tabel) |

Tidak ada tab yang error atau kosong.

## Penjaga (semua hijau)
`ZONA BEKU UTUH` · penjaga role: 1 hunk, ter-gate admin, **`public/app.js` nol perubahan** · **61/61 tes lulus** · `node --check` lolos untuk kedua berkas.

## Batas yang belum terverifikasi
- Pengukuran "shell terlihat" pada run sesudah tidak tertangkap probe (jatuh ke FCP 212 ms) — angka 10.126 ms tetap sah karena terjadi setelah probe aktif.
- Angka 10.126 vs 9.341 ms berada dalam rentang variasi; **klaim yang aman: belum ada perbaikan yang terasa**, bukan "menjadi lebih lambat".
- Beban tiap endpoint sheet saat **dingin solo** masih belum terukur bersih (masih tumpang tindih).
