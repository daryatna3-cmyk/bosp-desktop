# FINDINGS — Verifikasi tampilan judul tabel + kolom pencarian (BOSP 2026)

Tanggal uji: 10 Sep 2026 · Aplikasi: `http://localhost:3000` (SPA "KERTAS KERJA BOSP 2026")
Akun: ADMIN KECAMATAN Purwadadi (`kec.purwadadi@domain.com`) — `/api/auth/me` = **200 authenticated**, role `ADMIN_KECAMATAN`.
Tab browser: **`tab-vtab-58407901`** (tab Chrome user yang sudah ada, dipakai ulang — tidak membuka tab baru).
Periode aktif: Semester I 2026. Seluruh aksi **READ-ONLY** (hanya klik menu tab, klik tombol pager, muat ulang halaman, baca DOM/API).

> Catatan penting: sebelum halaman dimuat ulang, `public/app.js` versi lama masih aktif (elemen `#table-title-scope` / `#view-title-scope` **belum ada**). Setelah **satu kali reload**, kedua elemen baru muncul dan terisi nama sekolah → perubahan terbukti ter-deploy.

---

## 1. Tabel per tab

Format kolom pencarian: `value` | `placeholder` | terlihat?

| Tab | Kolom pencarian — SEBELUM klik pager | Kolom pencarian — SESUDAH klik pager | Teks judul lengkap (textContent) | Teks elemen scope | NPSN aktif (request terakhir) | Jumlah baris | Console error |
|---|---|---|---|---|---|---|---|
| **ARKAS** (editor) | `#editor-regional-school-select` → value=`""`, ph=`Cari nama sekolah / NPSN...`, **tidak terlihat** (di-hide untuk ARKAS) | pager **disabled** (0 baris) → tidak dapat diklik; value tetap `""` | `Data ARKAS SD NEGERI CIDANGDEUR` | `#table-title-scope` = `" SD NEGERI CIDANGDEUR"` | tidak ada request data ARKAS; NPSN aktif = **20232668** (dropdown + `#si-npsn`) | `#row-count` = **0 baris** (tbody 1 baris empty-state) | 0 |
| **BKU** (editor) | `#editor-regional-school-select` → value=`""`, ph=`Cari nama sekolah / NPSN...`, **terlihat** | school-pager "1 dari 1 sekolah", tombol next **disabled** → tidak dapat diklik; value tetap `""` | `Data BKU SD NEGERI CIDANGDEUR` | `#table-title-scope` = `" SD NEGERI CIDANGDEUR"` | `/api/admin/region/editor-dataset?npsn=20232668` | `#row-count` = **383 baris** | 0 |
| **BHP** (editor) | `#editor-regional-school-select` → value=`""`, ph=`Cari nama sekolah / NPSN...`, **terlihat** | school-pager "1 dari 1 sekolah", tombol next **disabled** → tidak dapat diklik; value tetap `""` | `Data BHP SD NEGERI CIDANGDEUR` | `#table-title-scope` = `" SD NEGERI CIDANGDEUR"` | `/api/admin/region/editor-dataset?npsn=20232668` | `#row-count` = **243 baris** | 0 |
| **PAJAK** (viewer) | `#view-search` → value=`""`, ph=`Cari nama sekolah...`, **terlihat** | school-pager "1 dari 6 sekolah" → klik **next**: judul jadi `PAJAK SD NEGERI EKABAKTI`; value **tetap `""`** | `PAJAK SD NEGERI CIDANGDEUR` | `#view-title-scope` = `" SD NEGERI CIDANGDEUR"` | `/api/sheet/PAJAK?max=200&npsn=20232668` → setelah next `npsn=20232762` | viewer: `#view-page-info` = "1 dari 6 sekolah" (chip `#row-count` milik panel editor, tidak relevan) | 0 |
| **RO** (viewer) | `#view-search` → value=`""`, ph=`Cari nama sekolah...`, **terlihat** | school-pager "1 dari 6 sekolah" → klik **next** 3× (KALIMEKAR, KORANJI): value **tetap `""`** | `RO SD NEGERI CIDANGDEUR` | `#view-title-scope` = `" SD NEGERI CIDANGDEUR"` | `/api/sheet/RO?max=5000&npsn=20232668` | viewer: `#view-page-info` = "1 dari 6 sekolah" | 0 |

### Riwayat klik pager yang terekam (bukti mentah)
| Aksi | Judul sebelum | Judul sesudah | `#view-search` sebelum | `#view-search` sesudah | Request npsn | `#regional-school-select` |
|---|---|---|---|---|---|---|
| PAJAK next | `PAJAK SD NEGERI CIDANGDEUR` | `PAJAK SD NEGERI EKABAKTI` | `""` | `""` | 20232668 → 20232762 | 20232668 → **20232762** (cocok) |
| RO next | `RO SD NEGERI EKABAKTI` | `RO SD NEGERI KALIMEKAR` | `""` | `""` | 20232762 → 20232848 | tetap **20232762** (TIDAK cocok) |
| RO next | `RO SD NEGERI KALIMEKAR` | `RO SD NEGERI KORANJI` | `""` | `""` | 20232848 → 20232932 | tetap **20232762** (TIDAK cocok) |
| RO prev ×4 (reset) | `RO SD NEGERI KORANJI` | `RO SD NEGERI CIDANGDEUR` | `""` | `""` | → 20232668 | tetap **20232762** (TIDAK cocok) |

### Struktur tabel & toolbar (pembanding "sebelum vs sesudah")
Dibandingkan dengan state SEBELUM reload (app.js lama), tab BHP:
- Header kolom (urutannya identik, 12 kolom): `NO, NPSN, KdJns, Tanggal, KODE KEGIATAN, Kode Rekening, NOMOR BUKTI, ID Barang, Uraian, Qty, HARGA SATUAN, Realisasi` → **sama**.
- Baris pertama (isi sel identik): `1 | 20232668 | 1.1.12.01.0 | 2026-04-08 | 03.03.14. | 5.1.02.01.01.0026 | BNU34 | 1.1.12.01.03.0003.029 56-1-510201010026 | Belanja Cetak dan Penjilidan Kertas- | 35 | 10.000 | 350.000` → **sama**.
- Toolbar: `Tambah Baris` (terlihat), `Unduh Excel` (hidden), `Unduh PDF` (hidden) → **sama** seperti sebelumnya.

---

## 2. Daftar screenshot

| File | CDN |
|---|---|
| `shots/00-initial.png` (kondisi sebelum reload / app.js lama) | https://sc02.alicdn.com/kf/Ae0bcebbba5854d0dbac849e0fd1fd597B.png |
| `shots/01-arkas.png` | https://sc02.alicdn.com/kf/A100b24df45cf4fa6ac20d9beed3d6993J.png |
| `shots/02-bku.png` | https://sc02.alicdn.com/kf/Aa24b6ad52a114e24ad1b0bd28d5a79a0D.png |
| `shots/03-bhp.png` | https://sc02.alicdn.com/kf/Ac8d36b694d8a4d5abc196523ca505effV.png |
| `shots/04-pajak.png` | https://sc02.alicdn.com/kf/Ab6e0eec24f4c4655bb0bee3240f2078du.png |
| `shots/05-ro.png` | https://sc02.alicdn.com/kf/Ab29a47ca46564b6ab40b532c92f938b4H.png |

![ARKAS](https://sc02.alicdn.com/kf/A100b24df45cf4fa6ac20d9beed3d6993J.png)
![BKU](https://sc02.alicdn.com/kf/Aa24b6ad52a114e24ad1b0bd28d5a79a0D.png)
![BHP](https://sc02.alicdn.com/kf/Ac8d36b694d8a4d5abc196523ca505effV.png)
![PAJAK](https://sc02.alicdn.com/kf/Ab6e0eec24f4c4655bb0bee3240f2078du.png)
![RO](https://sc02.alicdn.com/kf/Ab29a47ca46564b6ab40b532c92f938b4H.png)

---

## 3. Kesimpulan per poin

### Poin 1 — Kolom pencarian harus KOSONG → **SESUAI (tidak terisi otomatis)**
- Semua kolom pencarian ber-nilai `""` (kosong) di seluruh tab, sebelum maupun sesudah interaksi.
- Bukti terkuat: pada **PAJAK** dan **RO**, tombol pager **berhasil diklik** (school-pager 6 sekolah) dan judul berpindah sekolah, namun `#view-search` **tetap `""`** — bukan diisi nama sekolah tujuan.
- Di **BKU/BHP** jalur pager tidak dapat diuji karena tombol next **disabled** (lihat "tidak dapat dipastikan"). Nilai kolom tetap `""` sebelum & sesudah.
- Sesuai dengan kode `renderRegionalSchoolSelectors()` versi baru: "Kolom pencarian TIDAK lagi diisi otomatis dengan nama sekolah".

### Poin 2 — Nama sekolah muncul di sebelah judul tabel → **SESUAI**
- Elemen baru ada dan terisi:
  - editor: `#table-title-scope` → `" SD NEGERI CIDANGDEUR"` (menempel pada `#table-title`)
  - viewer: `#view-title-scope` → `" SD NEGERI CIDANGDEUR"` (menempel pada `#view-title`)
- textContent total judul: `Data ARKAS SD NEGERI CIDANGDEUR`, `Data BKU SD NEGERI CIDANGDEUR`, `Data BHP SD NEGERI CIDANGDEUR`, `PAJAK SD NEGERI CIDANGDEUR`, `RO SD NEGERI CIDANGDEUR`.
- Terbukti juga di-deploy ulang: sebelum reload elemen scope tidak ada; sesudah reload muncul.

### Poin 3 — Nama sekolah di judul cocok dengan sekolah aktif → **SESUAI untuk ARKAS, BKU, BHP, PAJAK · TIDAK SESUAI untuk RO**
- ARKAS: judul `SD NEGERI CIDANGDEUR` ↔ NPSN aktif 20232668 ↔ `#regional-school-select` = 20232668 → **cocok**.
- BKU: judul `SD NEGERI CIDANGDEUR` ↔ request `editor-dataset?npsn=20232668` ↔ dropdown 20232668 → **cocok**.
- BHP: judul `SD NEGERI CIDANGDEUR` ↔ request `editor-dataset?npsn=20232668` ↔ dropdown 20232668 → **cocok**.
- PAJAK: judul `SD NEGERI CIDANGDEUR` ↔ `/api/sheet/PAJAK?...npsn=20232668` ↔ dropdown 20232668 → **cocok**. Setelah pager next: judul `SD NEGERI EKABAKTI` ↔ `npsn=20232762` ↔ dropdown 20232762 → **cocok**.
- RO: **TIDAK SESUAI.** Judul & request sudah berpindah (mis. `RO SD NEGERI KALIMEKAR` / `npsn=20232848`), tetapi `#regional-school-select` **tetap** `20232762` (SD NEGERI EKABAKTI).
  - **Penyebab (dari respons API):** `/api/sheet/RO` **tidak mengirim** `regionalSyncedSchools`/`regionalSchools`, sedangkan `/api/sheet/PAJAK` mengirim 6 sekolah. Blok yang me-rebuild & menyetel nilai `#regional-school-select` di `loadSheetView()` hanya berjalan bila respons memuat `regionalSyncedSchools` → di RO dropdown tidak pernah disinkronkan.
  - Ini masalah pada tab **RO**; judul tabel sendiri (`#view-title` + scope) tetap benar.

### Poin 4 — Jumlah baris tetap tampil (chip `#row-count`) dan wajar → **SESUAI untuk tab editor**
- ARKAS `0 baris` (memang tidak ada data ARKAS pada dataset aktif → wajar), BKU `383 baris`, BHP `243 baris` — chip `#row-count` ada dan nilainya wajar/positif.
- Catatan: chip `#row-count` hanya hidup di panel **editor**. Pada tab viewer **PAJAK/RO** yang tampil adalah `#view-page-info` ("Menampilkan 1 dari 6 sekolah"); nilai `#row-count` saat viewer aktif masih menyimpan angka editor terakhir (243). Bukan regresi dari perubahan yang diuji, tetapi perlu diketahui.

### Poin 5 — Nol console error → **SESUAI**
- `browser_utility(errors)` = `[]` (kosong) pada beberapa titik pemeriksaan (terminasi uji).

### Poin 6 — Screenshot per tab → **SESUAI**
- ARKAS, BKU, BHP, PAJAK, RO tersimpan di `shots/` (judul + kolom pencarian terlihat).

---

## 4. Yang tidak boleh berubah — konfirmasi

| Item | Status |
|---|---|
| Struktur tabel, urutan kolom, isi sel (BHP, dibanding state app.js lama) | **Tidak berubah** (12 kolom & baris pertama identik) |
| Posisi kartu/panel | **Tidak dapat dipastikan secara piksel** — tidak ada baseline koordinat yang tersimpan sebelum perubahan. Yang dapat dipastikan: urutan DOM & class kartu (`page-head`, `school-info`, `summary-col`, `table-card`) utuh, tidak ada elemen yang hilang/berpindah urutan. |
| Tombol toolbar (Tambah Baris, Unduh Excel/PDF, pager) | **Tidak berubah** — `Tambah Baris` terlihat, `Unduh Excel`/`Unduh PDF` tetap hidden, pager tetap di footer tabel. |
| Hasil download | **Tidak diuji** (sesuai batas: tidak ada klik unduhan). |

---

## 5. Hal yang tidak dapat dipastikan (jujur)

1. **Uji klik pager di tab editor ARKAS/BKU/BHP tidak dapat dilakukan.**
   - ARKAS: 0 baris → pager baris ("Menampilkan 0 baris") tombol next **disabled**.
   - BKU/BHP: yang tampil adalah *school-pager* ("Menampilkan 1 dari 1 sekolah") dan tombol next **disabled**, karena `loadRegionalEditorDataset()` menimpa `state.regionalSyncedSchools` dengan `data.schools` (mode `single` = 1 sekolah) dari `/api/admin/region/editor-dataset?npsn=...`.
   - Karena itu pernyataan "kolom pencarian tetap kosong setelah klik pager" hanya dapat dibuktikan langsung di **PAJAK** dan **RO** (school-pager 6 sekolah, tombol aktif).
2. **Dataset "Kertas Kerja SD Semester I 2026" tidak dapat dimuat.** Klik item di folder Riwayat Data memicu `GET /api/dataset-history/group/8bdef28b-13cc-48d2-8a69-895db94bf9ba` → **404** (`{"error","code"}`). Daftar >1 sekolah (6 sekolah) akhirnya diperoleh dari endpoint sinkron `/api/admin/region/editor-schools`, bukan dari folder Riwayat Data.
3. **Posisi kartu/panel secara piksel** tidak dapat dibandingkan (tidak ada baseline koordinat pra-perubahan).

---

## 6. Ringkasan satu baris per masalah
- **Bermasalah:** tab **RO** → `#regional-school-select` tidak sinkron dengan sekolah aktif (response `/api/sheet/RO` tanpa `regionalSyncedSchools`).
- **Tidak dapat diuji:** klik pager di **ARKAS, BKU, BHP** (tombol next disabled pada kondisi data saat ini).
- **Sisanya sesuai:** kolom pencarian kosong & tidak terisi otomatis, nama sekolah tampil di sebelah judul (`*-title-scope`), NPSN judul = NPSN request = dropdown (kecuali RO), chip `#row-count` wajar, 0 console error.

## 7. Artefak pendukung
- `cap.js` — skrip pengambilan snapshot DOM yang dipakai berulang.
- `ROLLING.md` — catatan progres/data mentah.
- `shots/*.png` — 6 screenshot.
