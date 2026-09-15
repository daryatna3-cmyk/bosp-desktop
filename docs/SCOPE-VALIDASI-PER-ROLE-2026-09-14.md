# SCOPE VALIDASI PER ROLE — 2026-09-14

> **Status arsip per 2026-09-14:** dokumen ini adalah jejak scope, **bukan pekerjaan aktif**. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa (lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`). Frasa "masih terbuka / menunggu / belum dikerjakan" di bawah berarti terbuka **di dokumen ini**, dan hanya dibuka kembali bila pemilik memberi keputusan eksplisit.

## Tujuan dokumen

Dokumen ini memecah scope supaya pemilik bisa memvalidasi satu per satu:

1. **Semua admin** — berlaku untuk ADMIN KECAMATAN, ADMIN KABUPATEN, dan SUPER ADMIN.
2. **Hanya ADMIN KECAMATAN**.
3. **Hanya SUPER ADMIN + ADMIN KABUPATEN**.
4. **Hanya akun SEKOLAH**.

Setiap scope diberi status:

- **KEPUTUSAN LU** — arah belum boleh ditebak.
- **BISA LANGSUNG DIKERJAKAN** — keputusan sudah ada; tinggal implementasi.
- **VERIFIKASI LU SETELAHNYA** — boleh dikerjakan, tetapi hasil visual/perilaku perlu diperiksa pemilik.
- **AUDIT/PENDING AKSES** — belum boleh dijadikan hasil semua role karena akun atau bukti belum lengkap.
- **TIDAK PERLU / DITUTUP** — jangan dikerjakan dan jangan diungkit lagi.
- **DIGANTI** — scope lama tidak dipakai lagi; gunakan scope pengganti yang lebih tepat.

> **Aturan penting:** daftar ini hanya membawa scope yang masih relevan. Scope yang sudah BERES, DIBATALKAN, atau DIABAIKAN dari dokumen lama tidak dihidupkan kembali.

---

## A. SEMUA ADMIN

Berlaku untuk ADMIN KECAMATAN, ADMIN KABUPATEN, dan SUPER ADMIN. Untuk dua role terakhir, beberapa item masih menunggu akses akun agar dapat diverifikasi.

| ID | Scope | Status | Keputusan / batasan |
|---|---|---|---|
| A-01 | Admin tidak menampilkan layout akun sekolah saat boot | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Gunakan mode admin sebelum data datang. Kartu identitas/SALDO 0/PENERIMAAN 0/empty PDF tidak boleh muncul sebagai keadaan awal admin. |
| A-02 | Penanda loading admin yang jujur | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Teks yang disetujui: **“Memuat data sekolah terpilih…”**. Jangan tampilkan kalimat akun sekolah “Belum ada data. Upload file PDF…” saat admin sedang menunggu API. |
| A-03 | Kartu SALDO/PENERIMAAN admin | **TIDAK PERLU / DITUTUP** | Keputusan pemilik: kartu tidak ditampilkan untuk admin. Jangan menghidupkan lagi sebagai usulan. |
| A-04 | Kartu identitas sekolah admin di BKU/BHP | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Tidak tampil untuk admin pada BKU dan BHP di seluruh lebar. Ini berbeda dari akun sekolah. |
| A-05 | Sidebar ikon tanpa label pada lebar kecil | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Nama menu harus tersedia lewat `title`/`aria-label` dari lapisan aplikasi. Ikon kembar RKAS/LAM perlu dibedakan tanpa mengubah fungsi. |
| A-06 | Label RESET EMAIL/PENGATURAN meluber | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Berlaku untuk role admin yang memiliki dua tombol tersebut. Pastikan label tidak keluar dari rel sidebar dan tidak menimpa tabel. Jika role tidak memiliki tombolnya, catat “tidak relevan”, bukan bug. |
| A-07 | Elemen toolbar/pemilih sekolah melewati tepi layar ≤600 px | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Dikecilkan/dibungkus, bukan dihapus. Target: `#btn-print-document`, `#view-search`, dan pemilih sekolah tidak melewati viewport. |
| A-08 | Render tabel besar bertahap | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Boleh untuk semua admin selama tidak mengubah ukuran tabel, lebar kolom, urutan kolom, atau perilaku horizontal scroll. |
| A-09 | Judul halaman tidak boleh tertinggal dari tab sebelumnya | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Semua admin harus melihat judul modul aktif yang benar setelah pindah tab dan setelah ukuran layar berubah. |
| A-10 | Judul viewer “Sheet” | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Ganti fallback “Sheet” dari lapisan aplikasi. Tidak mengubah struktur data. |
| A-11 | Reload kembali ke tab terakhir | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Simpan modul/tab terakhir, bukan memisahkan state sekolah antar tab. Keputusan lama bahwa pilihan sekolah mengikuti perpindahan tab tetap dipertahankan. |
| A-12 | Panggilan `/api/admin/region/editor-schools` ganda | **BISA LANGSUNG DIKERJAKAN — TANPA VERIFIKASI TAMPILAN** | Cache hasil pertama selama sesi agar tidak memanggil endpoint dua kali. Tidak mengubah UI atau hak akses. |
| A-13 | `/api/settings` 403 | **TIDAK DIKERJAKAN DULU** | Jangan mengubah izin. Bisa jadi 403 memang benar untuk admin. Buka lagi hanya jika pemilik menetapkan bahwa admin memang harus membaca endpoint itu. |
| A-14 | Struktur BKU sama di semua role admin dan sekolah | **KEPUTUSAN LU + VERIFIKASI LU** | Usulan baseline: 10 kolom sekolah: `NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO`. Konfirmasi di §E. |
| A-15 | Lebar kolom BKU dikunci; wrapper yang scroll | **BISA LANGSUNG DIKERJAKAN SETELAH A-14** | Lebar kolom tidak berubah saat viewport turun/naik. Tabel boleh lebih lebar daripada wrapper dan digeser horizontal. |
| A-16 | Reset inline width/layout setelah resize | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | `table-layout: fixed`, `table.style.width`, dan style cell dari layar kecil tidak boleh tertinggal ketika kembali ke layar besar. |
| A-17 | Responsive tidak boleh menghapus kolom dari DOM | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Breakpoint hanya mengecilkan wrapper/menyalakan scroll. Tidak boleh mengubah jumlah header/cell. |
| A-18 | Audit transisi semua admin | **AUDIT/PENDING AKSES** | Admin Kecamatan sudah terukur. Admin Kabupaten dan Super Admin belum terukur; jangan klaim semua admin selesai sebelum dua akun itu aktif. |

### Bukti audit A-14 sampai A-17

Pada ADMIN KECAMATAN Purwadadi:

- turun 1920: **12 kolom**, `auto`, tabel **1582 px`;
- ≤1280: **10 kolom**, `fixed`, `table.style.width = 1102px`;
- naik kembali 1920: tetap **10 kolom**, tetap `fixed`, tabel **1480 px`;
- wrapper kembali **1582 px**, sehingga sisa ruang **102 px**.

Pada SEKOLAH:

- BKU tetap **10 kolom**;
- `table-layout = fixed` pada **20/20 titik**;
- `table.style.width = 1582 px` pada **20/20 titik**;
- lebar `URAIAN = 705,44 px` tetap.

---

## B. HANYA ADMIN KECAMATAN

Scope ini tidak boleh otomatis diterapkan ke Super Admin/Kabupaten karena perilaku tombol dan dataset mereka berbeda.

| ID | Scope | Status | Keputusan / batasan |
|---|---|---|---|
| KEC-01 | Perbaiki skema BKU Admin Kecamatan yang berubah 12→10 | ⚠️ **SALAH LABEL — baca catatan koreksi di bawah** | Konfirmasi bahwa BKU Kecamatan harus memakai 10 kolom baseline sekolah, bukan 12 kolom berisi `KdJns`, `ID Barang`, `Qty`, `HARGA SATUAN`, `Realisasi`. |
| KEC-02 | Pulihkan tabel setelah turun-naik viewport | ⚠️ **PREMIS DIRAGUKAN — baca catatan koreksi di bawah** | Setelah 1920→375→1920, struktur dan ukuran harus sama dengan 1920 awal. Tidak boleh tersisa ruang kosong 102 px. |

> ### ⚠️ CATATAN KOREKSI — 2026-09-16
>
> Klaim "BKU Admin Kecamatan **12 kolom**" pada KEC-01 **TIDAK TEREPRODUKSI**. Pengukuran ulang berbasis DOM (bukan screenshot) pada 1920 / 1366 / 900 / 375 menunjukkan BKU Admin Kecamatan = **10 kolom tetap**, tanpa kolom yang berubah atau tersembunyi, `table-layout: fixed`, inline `width: 1582px`.
>
> Sebab kekeliruannya sudah terbukti: berkas ukur 2026-09-14 merekam **skema modul BHP** (11 field + kolom `NO` = 12 kolom) pada elemen `#data-table` yang dipakai bersama beberapa modul, lalu memberi label `module: "BKU"` — **salah label**, bukan cacat tampilan.
>
> Ruang kosong **102 px** pada KEC-02 juga **tidak tereproduksi** (wrapper 1582 px = lebar tabel 1582 px → sisa 0 px), tetapi angka itu **benar tercatat** di berkas mentah 2026-09-14, sehingga belum dapat dipastikan apakah sudah terperbaiki atau hanya keadaan sesaat saat skema berpindah.
>
> Bukti: `docs/tests/evidence/audit-ulang-2026-09-16/` · keputusan **59** di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`.
| KEC-03 | Pertahankan kolom BKU yang berada di luar layar melalui scroll | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Kolom tidak dihapus ketika layar menyempit. Pengguna menggeser `.table-wrap`, bukan kehilangan kolom. |
| KEC-04 | Tombol `Ganti PDF` tetap sesuai keputusan lama | **TIDAK PERLU / SUDAH DIPUTUSKAN** | Jangan menghidupkan kembali Review Data atau card unggah yang sudah dibatalkan. Tombol Admin Kecamatan mengikuti putusan fungsi yang sudah ada. |
| KEC-05 | Loading dataset sekolah terpilih | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Admin Kecamatan memakai “Memuat data sekolah terpilih…”, bukan empty-state sekolah. |
| KEC-06 | Audit ulang Admin Kecamatan seluruh tab dan transisi | **AUDIT/PENDING** | BKU sudah menemukan bug. BHP/RKAS/PAJAK/REKAP/RO/REKAP BELANJA/LAM/BA REKON/SPTJM perlu dipastikan setelah struktur BKU diperbaiki. |

### Yang tidak perlu dikerjakan khusus Kecamatan

- Jangan membuat kolom `AKSI` kembali.
- Jangan memangkas kolom BKU agar muat layar.
- Jangan memindahkan data ke kolom `URAIAN` sebagai kompensasi.
- Jangan menerapkan fix dengan menghapus `KdJns`, `ID Barang`, atau `Qty` hanya berdasarkan breakpoint; masalahnya adalah sumber struktur kolom yang salah, bukan kebutuhan mobile.

---

## C. HANYA SUPER ADMIN + ADMIN KABUPATEN

| ID | Scope | Status | Keputusan / batasan |
|---|---|---|---|
| KAB-01 | Audit login/boot admin Kabupaten dan Super Admin | **AUDIT/PENDING AKSES** | Belum ada hasil transisi yang sah. Pemilik perlu mengaktifkan role dari autofill atau login manual. |
| KAB-02 | Pastikan layout admin tidak pernah menampilkan layout sekolah saat boot | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Satu perbaikan umum A-01/A-02, tetapi wajib diverifikasi pada kedua role. |
| KAB-03 | Kartu identitas sekolah tidak tampil di BKU/BHP | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Mengikuti keputusan UI-05. Jangan menampilkan kartu sekolah dalam mode agregat/admin. |
| KAB-04 | Sidebar dan toolbar layar kecil | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Terapkan hanya pada elemen yang memang ada di role tersebut. Jangan menganggap tombol Kecamatan ada di sini. |
| KAB-05 | Struktur BKU dan reset transisi | **AUDIT/PENDING AKSES → lalu BISA DIKERJAKAN** | Jangan menyalin kesimpulan Kecamatan sebelum diukur. Setelah login, lakukan siklus turun-naik yang sama dan bandingkan header/width/gap. |
| KAB-06 | Card Review Data / unggah banyak berkas | **TIDAK PERLU / DITUTUP** | Review Data dibatalkan; keputusan lama tentang card/peran sudah final. Jangan diungkit lagi. |
| KAB-07 | `/api/settings` 403 | **TIDAK DIKERJAKAN DULU** | Sama seperti A-13; tidak mengubah izin tanpa keputusan pemilik. |

### Catatan pembeda Kabupaten/SA

Pada audit boot sebelumnya, jeda yang terukur untuk Kabupaten adalah **17.008,0 ms**, tetapi itu adalah bukti boot lama, bukan hasil transisi tabel. Jangan memakai angka itu sebagai hasil audit tabel. Audit transisi Kabupaten dan Super Admin tetap pending.

---

## D. HANYA SEKOLAH

| ID | Scope | Status | Keputusan / batasan |
|---|---|---|---|
| SEK-01 | Pertahankan kartu identitas, SALDO/PENERIMAAN, dan card PDF | **TIDAK PERLU PERUBAHAN** | Pemilik sudah menyatakan akun sekolah aman karena semua card digunakan. Jangan menerapkan mode ringkas admin ke sekolah. |
| SEK-02 | BKU tidak boleh berubah lebar saat viewport turun/naik | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Jadikan kondisi sekolah sebagai baseline: 10 kolom fixed, lebar kolom stabil, wrapper yang scroll. Audit membuktikan kondisi ini sudah stabil; perubahan kode admin tidak boleh merusaknya. |
| SEK-03 | RKAS/BHP/REKAP BELANJA/LAM yang berubah lebar | **KEPUTUSAN LU** | Apakah semua tabel sekolah harus mengikuti prinsip BKU: lebar kolom dikunci, wrapper scroll? Usulan ini tidak boleh dijalankan sebelum lu memilih karena beberapa perubahan lama adalah perilaku `auto`, bukan otomatis cacat. |
| SEK-04 | LAM BA REKON kolom tengah kolaps pada layar kecil | **KEPUTUSAN LU + VERIFIKASI LU** | Audit sekolah menunjukkan kolom tengah berubah **401→309→213→36 px** pada titik kecil. Pilih: kunci lebar dan scroll, atau pertahankan perilaku sekarang. |
| SEK-05 | Elemen toolbar/print/search tidak melewati tepi layar | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Dikecilkan/dibungkus, bukan dihapus. Berlaku hanya pada elemen yang tampil di akun sekolah. |
| SEK-06 | Sidebar label/tooltip | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Jika label memang hilang pada layar kecil, tambahkan nama melalui `title`/`aria-label`. Ukuran target sentuh tidak diubah karena UI-08 ditolak. |
| SEK-07 | Judul tab, fallback “Sheet”, dan tab terakhir setelah reload | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Tidak mengubah card atau dataset sekolah. Tab terakhir harus dipulihkan setelah reload. |
| SEK-08 | Render bertahap tabel besar | **BISA LANGSUNG DIKERJAKAN + VERIFIKASI LU** | Boleh selama dimensi tabel, lebar kolom, urutan kolom, dan scroll tetap sama. |
| SEK-09 | SPTJM/LAM visual | **KEPUTUSAN LU + VERIFIKASI LU** | UI-12 diterima sebagai usulan, tetapi bentuk akhirnya harus dipastikan: melipat/menyempit tanpa membuat isi hilang. Jangan memangkas isi. |

### Bukti baseline sekolah

BKU sekolah pada audit transisi:

```text
headerCount = 10
layout = fixed
table.style.width = 1582px
URAIAN = 705,44px
gap_after_saldo = 0,5px
AKSI in DOM = false
colgroup = tidak ada
histeresis = tidak ada pada 20 titik turun-naik
```

---

## E. SCOPE LINTAS ROLE (PERLU DIBACA, BUKAN ROLE BARU)

Beberapa scope memang menyentuh semua role. Agar tidak dipaksa masuk ke satu role saja:

| Scope | Berlaku | Status |
|---|---|---|
| Tabel boleh horizontal-scroll ketika sempit | Semua role bertabel | **BISA DIKERJAKAN**, tetapi tidak boleh mengubah ukuran kolom yang sudah disetujui |
| Judul modul aktif | Semua role | **BISA DIKERJAKAN + verifikasi** |
| Fallback viewer “Sheet” | Semua role yang membuka viewer | **BISA DIKERJAKAN + verifikasi** |
| Restore tab terakhir setelah reload | Semua role | **BISA DIKERJAKAN + verifikasi** |
| Render tabel besar bertahap | Semua role yang memiliki tabel besar | **BISA DIKERJAKAN + verifikasi**, syarat dimensi tetap |
| Sidebar tooltip/nama menu | Semua role yang memakai sidebar | **BISA DIKERJAKAN + verifikasi** |
| Resize toolbar ≤600 | Semua role yang menampilkan elemen sasaran | **BISA DIKERJAKAN + verifikasi** |

---

## F. SCOPE YANG TIDAK PERLU DIKERJAKAN / JANGAN DIUNGKIT LAGI

Daftar ini sengaja ditulis supaya tidak masuk lagi ke backlog:

1. **Kartu SALDO/PENERIMAAN admin** — pemilik menolak tampilnya kartu admin.
2. **UI-08 ukuran target sentuh** — pemilik menolak perubahan ukuran.
3. **UI-10 / T1 PAJAK pangkas kolom** — sudah diputuskan bukan cacat; PAJAK 28 kolom adalah konsekuensi isi.
4. **Review Data** — sudah dibatalkan.
5. **Card unggah banyak berkas Kabupaten/Super Admin** — sudah dibatalkan/ditutup.
6. **Pilihan sekolah terisolasi antar tab** — sengaja dibiarkan mengikuti perpindahan tab; bukan cacat.
7. **Penyimpanan permanen PDF asli** — dibatalkan.
8. **Elipsis Uraian BHP** — sengaja; tidak dikerjakan.
9. **REKAP BELANJA meluber 10 px** — sudah beres.
10. **Bukti unduh RKAS** — sudah beres; jangan diminta lagi.
11. **Kolom BANK REKAP BELANJA** — tidak dikerjakan berdasarkan keputusan lama.
12. **Data lama ARKAS menggantung** — sudah ditutup/pemilik sudah menghapus.
13. **UI-18 lama: menyamakan semua tabel `auto` dengan memberi lebar tetap** — **diganti** oleh T-01 sampai T-05. Jangan langsung mengunci semua tabel `auto` karena dapat mengubah ukuran yang belum disetujui.
14. **Mengembalikan kolom AKSI** — tidak ada scope untuk menghidupkan kembali kolom itu.
15. **Memangkas kolom BKU agar muat mobile** — bukan solusi. Solusi yang diminta adalah kolom tetap + horizontal scroll.

---

## G. VALIDASI YANG DIMINTA DARI PEMILIK

Tolong validasi hanya item berikut; item di §F dianggap tidak perlu dikerjakan.

### Keputusan utama

- [ ] **A-14 / KEC-01:** BKU admin semua role harus sama dengan baseline sekolah 10 kolom.
- [ ] **SEK-03:** semua tabel sekolah yang masih `auto` juga harus dikunci seperti BKU, atau hanya BKU yang wajib dikunci?
- [ ] **SEK-04:** LAM BA REKON kolom tengah dikunci + scroll, atau dibiarkan?
- [ ] **UI-17:** kolom pencarian admin dipindah kanan — berlaku BKU/BHP saja atau semua editor admin; pemilih sekolah ikut pindah atau tidak?
- [ ] **T-05:** lanjutkan audit Kabupaten dan Super Admin setelah lu memilih akun pada popup autofill.

### Yang sudah boleh dikerjakan tanpa keputusan baru

- [ ] A-01/A-02 boot/loading admin.
- [ ] A-04 kartu identitas admin BKU/BHP disembunyikan konsisten.
- [ ] A-05/A-06 sidebar label dan tooltip.
- [ ] A-07/SEK-05 elemen toolbar tidak melewati viewport.
- [ ] A-09/A-10 judul modul dan fallback “Sheet”.
- [ ] A-11/SEK-07 restore tab terakhir setelah reload.
- [ ] A-12 cache endpoint sekolah admin.
- [ ] A-15/A-16/A-17 setelah A-14 disetujui.
- [ ] A-08/SEK-08 render bertahap tanpa mengubah ukuran tabel.

### Bukti akses yang masih diperlukan

- [ ] Login/aktifkan **ADMIN KABUPATEN Subang** di Chrome.
- [ ] Login/aktifkan **SUPER ADMIN** di Chrome.
- [ ] Setelah itu jalankan T-05; jangan menyimpulkan dua role tersebut dari hasil Kecamatan.

---

## H. STATUS IMPLEMENTASI

- Tidak ada perbaikan kode yang dikerjakan dalam penyusunan dokumen ini.
- Tidak ada commit baru.
- Bukti audit terbaru berada di `docs/tests/evidence/audit-transisi-role-2026-09-14/`.
- Audit terbaru sudah membuktikan bug transisi Admin Kecamatan, tetapi belum membuktikan dua role admin lainnya.
