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
