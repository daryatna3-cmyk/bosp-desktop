# AUDIT TRANSISI TABEL — 2026-09-14

> **Status arsip per 2026-09-14:** temuan audit ini **bukan pekerjaan aktif** dan tidak dihitung sebagai status STEP 0–9. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa. Lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`.

## Status

Audit ini mengulang pengujian yang sebelumnya terlalu dangkal: bukan hanya mengukur layar penuh, tetapi **menurunkan viewport bertahap lalu menaikkannya kembali**. Fokus utama adalah perubahan lebar kolom, perubahan jumlah kolom, ruang kosong setelah kembali ke layar penuh, serta hubungan dengan kolom `AKSI`.

**Status keseluruhan:** belum selesai untuk semua role. Hasil terverifikasi baru:

- **SEKOLAH — SD NEGERI BALEWINAYA, NPSN 20232585:** selesai.
- **ADMIN KECAMATAN Purwadadi:** selesai dan menemukan bug nyata.
- **ADMIN KABUPATEN Subang:** pending — kredensial belum berhasil dipilih di popup autofill.
- **SUPER ADMIN:** pending — kredensial belum berhasil dipilih di popup autofill.

Tidak ada berkas sumber aplikasi yang diubah.

Bukti mentah: `docs/tests/evidence/audit-transisi-role-2026-09-14/`.

---

## 1. Metode yang benar-benar dijalankan

Viewport diturunkan dengan urutan:

`1920 → 1680 → 1440 → 1280 → 1100 → 1024 → 900 → 768 → 640 → 480 → 375`

Lalu dinaikkan kembali:

`480 → 640 → 768 → 900 → 1024 → 1280 → 1440 → 1680 → 1920`

Pada tiap titik diukur:

- jumlah dan judul header;
- lebar setiap header/body cell;
- `table-layout`, `table.style.width`, `rect.width`, `scrollWidth`;
- ukuran dan `scrollWidth` `.table-wrap`;
- keberadaan `AKSI` di DOM;
- `colgroup`;
- ruang kosong antara sisi kanan tabel dan sisi kanan wadah;
- kolom terakhir yang terlihat sebelum horizontal scroll.

Jadi pengujian ini membedakan tiga hal yang sebelumnya tercampur:

1. tabel memang lebih lebar dari viewport dan **seharusnya** di-scroll;
2. lebar kolom memang berubah karena responsif;
3. tabel/struktur kolom berubah saat turun lalu **gagal dipulihkan** saat naik.

---

## 2. Temuan utama — ADMIN KECAMATAN Purwadadi

### 2.1 Ini bug yang lu maksud: layout tidak pulih

| Fase | Jumlah kolom | Skema yang tampil | `table-layout` | Lebar tabel | `table.style.width` |
|---|---:|---|---|---:|---|
| 1920 saat turun pertama | 12 | `NO, NPSN, KdJns, Tanggal, KODE KEGIATAN, Kode Rekening, NOMOR BUKTI, ID Barang, Uraian, Qty, HARGA SATUAN, Realisasi` | `auto` | 1582 | kosong |
| 1680–1440 saat turun | 12 | sama seperti di atas | `auto` | 1480 | kosong |
| 1280 dan lebih kecil | 10 | `NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO` | `fixed` | 1480 | `1102px` |
| 1920 saat naik kembali | **10** | skema 10 kolom tetap | **`fixed`** | **1480** | **`1102px`** |

Pada 1920 saat naik kembali:

- wrapper: **1582 px**;
- tabel: **1480 px**;
- ruang kosong di kanan tabel: **102 px**;
- `headerCount`: **10**, bukan kembali ke 12;
- `table-layout`: tetap **`fixed`**;
- `table.style.width`: tetap **`1102px`**.

Ini bukan sekadar tabel yang harus digeser. Ini **state tampilan yang tertinggal dari fase layar kecil**.

### 2.2 Apa perbedaan yang terlihat di gambar pertama?

Gambar pertama memang menunjukkan sebagian kolom BKU keluar dari viewport. Tetapi temuan yang lebih dalam baru terlihat setelah pengujian turun-naik:

- pada admin kecamatan, tabel awal bukan memakai struktur BKU sekolah 10 kolom;
- saat layar mengecil, tiga kolom `KdJns`, `ID Barang`, dan `Qty` hilang dari DOM;
- `HARGA SATUAN` dan `Realisasi` juga hilang bersama skema itu;
- yang tersisa adalah skema BKU 10 kolom;
- ketika viewport dikembalikan ke 1920, skema 12 kolom tidak dipulihkan dan tabel menyisakan **102 px** ruang kosong.

Jadi kejanggalannya adalah **perubahan struktur + stale inline width**, bukan hanya clipping visual.

---

## 3. Pembanding — AKUN SEKOLAH

Akun sekolah diuji dengan rangkaian turun-naik yang sama.

### 3.1 BKU sekolah stabil

- Header selalu **10 kolom** dengan urutan:
  `NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO`.
- `table-layout`: **`fixed`** pada seluruh 20 titik.
- `table.style.width`: **1582 px** pada seluruh 20 titik.
- Lebar header stabil:
  `[44.02, 79.05, 92.05, 119.06, 124.08, 119.06, 705.44, 96.05, 106.06, 96.14]`.
- `#data-table` tetap **1582 px**; `.table-wrap` yang menyusut sehingga horizontal scroll aktif.
- Setelah kembali ke 1920, tabel kembali ke kondisi sama seperti sebelum dikecilkan.
- Tidak ada histeresis pada BKU sekolah.

### 3.2 Kolom AKSI bukan sumber ruang kosong pada BKU sekolah

Bukti DOM pada semua titik BKU sekolah:

- `<th>`/`<td>` `AKSI`: **tidak ada**;
- `inHeaderIndex`: `-1`;
- `inBody`: `false`;
- `colgroup`: tidak ada;
- sel kosong setelah `SALDO`: tidak ada;
- gap normal setelah `SALDO`: **0,5 px**;
- lebar `URAIAN`: **705,44 px** dan tetap.

Kesimpulan yang aman:

> Dugaan “kolom AKSI hanya disembunyikan lalu lebarnya diwariskan ke URAIAN” **tidak terbukti pada akun sekolah**.

Namun ini **tidak membatalkan** temuan admin kecamatan: admin memiliki masalah berbeda, yaitu skema 12→10 dan lebar inline yang tidak di-reset.

---

## 4. Akar masalah yang terlihat di kode

### 4.1 Kolom AKSI memang dimatikan, bukan sekadar CSS hide

Di `public/app.js:2190–2198`:

```js
const showAction = false;
if (showAction) {
  // pembuatan <th> AKSI
}
```

Dengan nilai `false`, header dan cell AKSI **tidak dibuat** oleh renderer.

CSS juga memiliki aturan penyembunyian `.act` di `public/style.css:708–714`, tetapi pada jalur renderer saat ini tidak ada cell AKSI yang dibuat untuk BKU/BHP/ARKAS. Jadi bukti web yang sah menunjukkan AKSI bukan kolom kosong yang tersisa di BKU sekolah.

### 4.2 BKU menulis lebar kolom dan lebar tabel secara dinamis

Di `public/app.js:2307–2357`:

- lebar kolom dihitung ulang dari `wrap.clientWidth`;
- kolom lain diberi `width`, `minWidth`, dan `maxWidth` inline;
- `table-layout` diubah menjadi `fixed`;
- `table.style.width` ditulis menjadi `wrap.clientWidth`.

Bagian pentingnya:

```js
cell.style.width = widths[i] + 'px';
cell.style.minWidth = widths[i] + 'px';
cell.style.maxWidth = widths[i] + 'px';
table.style.tableLayout = 'fixed';
table.style.width = wrap.clientWidth + 'px';
```

Ini sesuai dengan data admin: setelah fase kecil, tabel menyimpan `fixed` dan `1102px`, lalu tidak kembali ke struktur/ukuran awal.

### 4.3 Ada logika yang secara eksplisit membuang tiga kolom admin

Bukti web admin kecamatan menunjukkan perubahan 12→10 kolom. Pada jalur aplikasi, komentar renderer menyebut BKU/BHP/ARKAS sebagai satu tabel editor bersama, sementara field yang dirender bergantung pada modul/role/dataset. Hasilnya, admin kecamatan pada awal pengukuran menerima skema 12 kolom yang berisi field BHP, lalu pada breakpoint tertentu kembali ke 10 kolom BKU.

Temuan ini harus diperbaiki di sumber penyusunan kolom/dataset, bukan dengan memangkas tampilan lebih lanjut.

### 4.4 CSS dasar menahan lebar minimum tabel

Di `public/style.css:680–681`:

```css
#data-table { width: 100%; min-width: 1480px; }
```

Ini sendiri bukan bug — tabel memang boleh lebih lebar dari viewport dan di-scroll. Masalahnya adalah `app.js` kemudian menulis lebar dan layout inline yang berubah-ubah, lalu tidak selalu membersihkannya ketika struktur kembali ke kondisi desktop.

---

## 5. Temuan lain dari sweep tab sekolah

Sweep awal tab lain berhasil untuk akun sekolah pada titik 1920/1024/640/375. Temuan yang relevan dengan permintaan “kunci lebar kolom”:

- **RKAS:** lebar tabel berubah **1582 → 1480** lalu tetap;
- **BHP:** berubah **1582 → 1536**; kolom `Uraian` menyusut;
- **REKAP BELANJA:** berubah sedikit, sekitar **1582 → 1577**;
- **LAM BA REKON:** kolom tengah berubah ekstrem **401 → 309 → 213 → 36 px**;
- **PAJAK:** sudah sangat lebar dan horizontal-scroll sejak layar besar;
- **BA REKON** dan **SPTJM:** tidak memiliki tabel ter-render pada pengukuran tersebut.

Angka-angka ini adalah **hasil akun sekolah saja**, bukan perbandingan semua role. Admin kabupaten dan super admin belum boleh dianggap sama sebelum diuji.

---

## 6. Scope perbaikan yang benar — belum dikerjakan

### T-01 — Satu struktur kolom BKU per modul, semua role

**Tujuan:** BKU admin tidak boleh memulai dengan 12 kolom bergaya BHP lalu berubah menjadi 10 kolom saat layar kecil.

**Kriteria selesai:**

- BKU selalu memakai struktur 10 kolom yang sama antara sekolah, admin kecamatan, admin kabupaten, dan super admin;
- perubahan viewport tidak menghapus atau menambah kolom;
- perbedaan role hanya pada data dan hak aksi, bukan struktur header BKU.

**Verifikasi pemilik:** **WAJIB** — pastikan BKU admin memang harus sama dengan BKU sekolah: `NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO`.

### T-02 — Kunci lebar kolom BKU; scroll hanya di wrapper

**Tujuan:** saat viewport menyempit, lebar kolom tetap; `.table-wrap` yang horizontal-scroll.

**Kriteria selesai:**

- lebar setiap kolom BKU tidak berubah antara 1920 dan 375;
- tabel boleh lebih lebar daripada wrapper;
- tidak ada pemangkasan kolom;
- `scrollWidth` tabel tetap berdasarkan lebar kolom yang dikunci;
- setelah layar dibesarkan, tabel kembali memenuhi wadah tanpa ruang sisa.

**Catatan:** implementasi sebaiknya memakai satu sumber lebar kolom (`colgroup` atau aturan fixed yang konsisten), bukan menghitung ulang `wrap.clientWidth` setiap render.

### T-03 — Reset state inline ketika modul/viewport berubah

**Tujuan:** `table-layout: fixed`, `width: 1102px`, dan style cell yang dibuat saat layar kecil tidak boleh tertinggal saat layar besar.

**Kriteria selesai:**

- 1920 turun pertama dan 1920 naik setelah 375 menghasilkan struktur, lebar, dan header yang sama;
- tidak ada gap tabel-ke-wrapper yang bukan margin desain;
- tidak ada inline width lama yang menimpa ukuran desktop.

**Verifikasi pemilik:** **WAJIB** — cek langsung screenshot 1920 sebelum dan sesudah siklus resize.

### T-04 — Jangan jadikan responsive sebagai penghapus kolom

**Tujuan:** breakpoint hanya mengubah area terlihat/scroll, bukan menghapus kolom dari DOM.

**Kriteria selesai:**

- semua header dan cell tetap ada di DOM pada 1920, 1024, 640, dan 375;
- kolom yang berada di luar layar hanya bisa diakses dengan horizontal scroll;
- tidak ada perubahan jumlah kolom akibat viewport.

### T-05 — Audit ulang semua role setelah T-01 sampai T-04

**Role:** sekolah, admin kecamatan Purwadadi, admin kabupaten Subang, super admin.

**Tab minimal:** BKU, BHP, RKAS, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, LAM BA REKON, BA REKON, SPTJM.

**Lebar:** 1920, 1680, 1440, 1280, 1100, 1024, 900, 768, 640, 480, 375; turun lalu naik kembali.

**Kriteria selesai:** setiap kombinasi role/tab yang ter-render memiliki bukti header, array lebar kolom, table/wrapper width, dan status scroll.

---

## 7. Yang membutuhkan verifikasi pemilik

> ⚠️ **KOREKSI 2026-09-16 — klaim "12 kolom admin" SALAH LABEL.** Kelima kolom itu (`KdJns`, `ID Barang`, `Qty`, `HARGA SATUAN`, `Realisasi`) adalah **skema modul BHP** (11 field + kolom `NO` = 12), **bukan** skema BKU. Elemen `#data-table` dipakai bersama beberapa modul, sehingga berkas ukur merekam render BHP lalu menandainya `module: "BKU"`.
>
> Pengukuran ulang berbasis DOM (bukan screenshot) pada peran **ADMIN KECAMATAN / Purwadadi**, tab BKU, di 1920 / 1366 / 900 / 375: **10 kolom tetap**, tanpa kolom berubah atau tersembunyi, `table-layout: fixed`, inline `width: 1582px`.
>
> Ruang kosong **102 px** (butir 4 di bawah) juga **tidak tereproduksi** (wrapper 1582 px = lebar tabel 1582 px → sisa 0 px), tetapi angka itu benar tercatat di berkas mentah 2026-09-14 → belum dapat dipastikan apakah sudah terperbaiki atau hanya keadaan sesaat saat skema berpindah.
>
> Bukti: `docs/tests/evidence/audit-ulang-2026-09-16/` · keputusan **59** di `docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`.

1. **Konfirmasi struktur BKU admin:** harus sama dengan sekolah 10 kolom, atau ada alasan bisnis mengapa admin memerlukan skema 12 kolom? Data audit menunjukkan skema 12 kolom admin mengandung `KdJns`, `ID Barang`, `Qty`, `HARGA SATUAN`, `Realisasi`, yang bukan struktur BKU sekolah.
2. **Konfirmasi target lebar:** apakah lebar BKU sekolah saat ini adalah baseline yang harus dipakai semua role? Bukti sekolah: lebar tabel **1582 px**, dengan `URAIAN` **705,44 px**.
3. **Konfirmasi perilaku saat kecil:** tabel tetap dengan lebar kolom terkunci dan di-scroll horizontal — ini sesuai permintaan lu, tetapi perlu lu cek visual di 375 px.
4. **Konfirmasi setelah kembali full:** tidak boleh ada ruang kosong 102 px pada admin kecamatan.
5. **Konfirmasi semua role:** admin kabupaten dan super admin belum berhasil diukur karena popup autofill belum bisa dipilih otomatis. Jangan anggap perilakunya sama dengan kecamatan sebelum ada bukti.

---

## 8. Kesimpulan audit yang sah saat ini

- Lu benar bahwa audit sebelumnya mentah karena mengukur full screen dan scrollWidth, tetapi tidak menguji **transisi turun-naik**.
- **Bug yang lu maksud terbukti pada ADMIN KECAMATAN Purwadadi:** setelah diperkecil, BKU berubah dari 12 menjadi 10 kolom, berubah menjadi fixed dengan inline width 1102 px, lalu ketika kembali ke 1920 hanya menjadi tabel 1480 px di dalam wrapper 1582 px — menyisakan **102 px ruang kosong**.
- Pada akun sekolah, BKU tidak mengalami bug itu: 10 kolom dan lebar 1582 px stabil selama 20 titik.
- Dugaan “kolom AKSI hanya disembunyikan lalu menyisakan ruang” **tidak terbukti pada BKU sekolah**; AKSI tidak ada di DOM dan tidak ada gap setelah SALDO.
- Masalah utama admin adalah **skema kolom yang salah + state inline/layout yang tidak di-reset**, bukan sekadar sisa kolom AKSI.
- Admin kabupaten dan super admin masih pending; hasil “semua role” belum boleh diklaim selesai.

**Status pekerjaan:** audit dicatat, perbaikan belum dilakukan, tidak ada commit baru.
