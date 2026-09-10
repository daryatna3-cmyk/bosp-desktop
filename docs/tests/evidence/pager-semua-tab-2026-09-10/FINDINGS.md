# FINDINGS — Verifikasi Pager Sekolah, Teks Sisa, Kecepatan Pindah Tab

- Aplikasi: http://localhost:3000 (SPA "KERTAS KERJA BOSP 2026"), server baru di-restart.
- Browser: Chrome user (bukan built-in). Tab: `tab-vtab-58407901`.
- Login: ADMIN KECAMATAN Purwadadi — `kec.purwadadi@domain.com`. Password diisi Chrome password manager (35 karakter), lalu klik **Masuk**. `/api/auth/me` → **200 authenticated:true**.
- Dataset: **6 sekolah tersinkron** (SD NEGERI CIDANGDEUR 20232668, SD NEGERI EKABAKTI 20232762, SD NEGERI KALIMEKAR 20232848, SD NEGERI KORANJI, SD NEGERI SIDAMEKAR 20233250, +1).
- Sifat pengujian: **READ-ONLY**. Tidak ada unggah/sinkron/atur periode/simpan sel/hapus/unduh yang dilakukan. Hanya klik tab, klik panah pager, dan muat ulang halaman.
- Catatan lingkungan: setiap kali halaman dimuat ulang, aplikasi membuka panel **PENGATURAN AKUN** lebih dulu (akun ini `mustChangePassword:true`). Panel itu tidak diubah.

## Model DOM pager (hasil identifikasi)

| Panel aktif | Container footer | Info | Pager | Isi pager |
|---|---|---|---|---|
| `#panel-editor` (ARKAS, BKU, BHP) | `#table-footer` | `#school-page-info` | `#school-pager` | 2 `<button>` panah (aria-label "Sekolah sebelumnya"/"Sekolah berikutnya") + 1 `<span class="page-btn active">` nomor |
| `#panel-view` (PAJAK, RO, BA REKON, LAM BA REKON, SPTJM, REKAP SEMESTER, REKAP BELANJA) | `#view-table-footer` | `#view-school-page-info` | `#view-school-pager` | sama: 2 panah + 1 span nomor |
| `#panel-unduh` (UNDUH) | — | — | — | tidak ada footer sama sekali |

Sumber teks sisa: `#view-page-info` berisi **"Menampilkan 0 dari 0 sekolah"**. Elemen ini normalnya ber-class `hidden`; pada REKAP SEMESTER / REKAP BELANJA class `hidden` **hilang** sehingga teksnya tampil.

---

## 1. Tabel per tab — pager, jumlah tombol, teks info, waktu

Waktu = dari klik menu sampai tabel berisi data (dataAtMs). "Dingin" = kunjungan pertama, "Hangat" = kunjungan kedua (dilakukan < 30 detik setelah kunjungan pertama).

| Tab | Pager sekolah tampil? | Tombol panah | Tombol nomor | Teks info pager | Waktu dingin | Waktu hangat | Durasi request |
|---|---|---|---|---|---|---|---|
| ARKAS | **TIDAK** (school pager `hidden`; `#school-page-info` hidden). Footer `#table-footer` tetap tampil tapi berisi *row pager*: 3 tombol + teks "Menampilkan 0 baris" | 0 (school) / 3 (row pager) | 0 | tidak ada info sekolah (yang tampil "Menampilkan 0 baris") | 85 ms | 7 ms | – (tidak ada request) |
| BKU | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 2301 ms | 598 ms | `editor-dataset` 1790 ms → 17 ms |
| BHP | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 275 ms | 254 ms | `editor-dataset` 13 ms → 13 ms |
| PAJAK | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 1732 ms | 846 ms | `sheet/PAJAK` 832 ms → (cached, 0 request) |
| RO | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 889 ms | 896 ms | `sheet/RO` 510 ms → 523 ms |
| BA REKON | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 438 ms | 441 ms | `sheet/BA REKON` 396 ms → 402 ms |
| LAM BA REKON | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 552 ms | 617 ms | `sheet/LAM BA REKON` 451 ms → 505 ms |
| SPTJM | **YA** | 2 | 1 ("1") | "Menampilkan 1 dari 6 sekolah" | 410 ms | 347 ms | `sheet/SPTJM` 364 ms → 315 ms |
| REKAP SEMESTER | **TIDAK ada pager** (0 panah, 0 nomor) — **tetapi footer TAMPIL dengan teks sisa** | 0 | 0 | **"Menampilkan 0 dari 0 sekolah"** ← teks sisa tampil | 702 ms | 617 ms | `sheet/Rekap_Semester I` 614 ms → 535 ms |
| REKAP BELANJA | **TIDAK ada pager** (0 panah, 0 nomor) — **tetapi footer TAMPIL dengan teks sisa** | 0 | 0 | **"Menampilkan 0 dari 0 sekolah"** ← teks sisa tampil | 641 ms | 636 ms | `sheet/REKAP BELANJA` 562 ms → 555 ms |
| UNDUH | **TIDAK** (tidak ada elemen footer yang tampil sama sekali) | 0 | 0 | – | 30 ms | 5 ms | – |

Jumlah baris tabel saat terverifikasi: BKU 383 (sekolah 1) / 294 (sekolah 3), BHP 243 / 90, PAJAK 345, RO 285, LAM BA REKON 286, REKAP SEMESTER 38, REKAP BELANJA 38. BA REKON & SPTJM tidak merender `<table>` (tampilan dokumen/preview) — pagernya tetap tampil.

**Sesuai harapan?**
- YA untuk: BKU, BHP, PAJAK, RO, BA REKON, LAM BA REKON, SPTJM (pager tampil, 1 nomor + 2 panah).
- YA untuk: REKAP SEMESTER, REKAP BELANJA, UNDUH (pager sekolah tidak tampil).
- ARKAS dilaporkan apa adanya: **pager sekolah tidak tampil** (sesuai perkiraan).

---

## 2. Teks sisa "Menampilkan 0 dari 0 sekolah"

Sampling teks footer pada 4 titik waktu setelah klik tab:

| Tab | t=0 ms | t≈0,5 s | t≈1,5 s | t≈3 s |
|---|---|---|---|---|
| **PAJAK** | footer TIDAK tampil; konten "PAJAK SD NEGERI CIDANGDEUR Memuat PAJAK…" | footer TIDAK tampil (t=534) | footer TIDAK tampil (t=1521) | footer TIDAK tampil (t=3034) |
| **BA REKON** | footer TIDAK tampil; konten "Memuat BA REKON…" | footer TIDAK tampil (t=517) | `#view-table-footer` tampil → "Menampilkan 1 dari 6 sekolah 1" (t=1517) | "Menampilkan 1 dari 6 sekolah 1" (t=3031) |

**Pada PAJAK dan BA REKON: teks "Menampilkan 0 dari 0 sekolah" TIDAK PERNAH tampil.**

**Namun ada temuan:** teks sisa itu **TAMPIL** di tab **REKAP SEMESTER** dan **REKAP BELANJA**.
Bukti DOM (saat tab REKAP SEMESTER aktif):
```
#view-table-footer  visible=true   text="Menampilkan 0 dari 0 sekolah"
#view-page-info      class="" (TIDAK hidden)  visible=true   text="Menampilkan 0 dari 0 sekolah"
#view-school-page-info  class="hidden"  visible=false
pager visible=false, jumlah .page-btn=0
```
Sama persis untuk REKAP BELANJA (`#view-page-info` visible=true, `viewSchoolPageInfo` visible=false, 0 tombol).

➡ **Kesimpulan poin 2: GAGAL sebagian.** Tidak ada teks sisa pada PAJAK & BA REKON, tetapi teks sisa "Menampilkan 0 dari 0 sekolah" muncul nyata (visible) pada REKAP SEMESTER dan REKAP BELANJA.

---

## 3. Isi tabel tab sebelumnya tertinggal? (BKU → PAJAK)

| Waktu setelah klik | Isi area konten | Jumlah `<table>` | Baris |
|---|---|---|---|
| t=0 ms | "PAJAK SD NEGERI CIDANGDEUR **Memuat PAJAK…**" | 0 | 0 |
| t=534 ms | "…Memuat PAJAK…" | 0 | 0 |
| t=1521 ms | "…Memuat PAJAK…" | 0 | 0 |
| t=3034 ms | "…Memuat PAJAK…" | 0 | 0 |
| setelah data muncul | "PAJAK SD NEGERI CIDANGDEUR" + tabel | 1 | 345 |

➡ **Tidak ada tabel/baris BKU yang tertinggal.** Yang tampil adalah teks "Memuat PAJAK…" (placeholder), bukan tabel BKU. **LULUS.**

Sebagai pembanding, transisi BKU→BA REKON juga bersih: t=0/0,5 s konten "Memuat BA REKON…".

---

## 4. Kecepatan (klik menu → tabel berisi data)

Lihat kolom "Dingin/Hangat" pada tabel poin 1. Ringkasan:

- BKU: 2301 ms (dingin, `editor-dataset` 1790 ms) → 598 ms (hangat, 17 ms)
- BHP: 275 ms → 254 ms
- PAJAK: **1732 ms** (dingin, `sheet/PAJAK` 832 ms) → **846 ms** (hangat, memakai cache, 0 request baru)
- PAJAK kunjungan pertama-sekali (server baru restart, cache app kosong): `sheet/PAJAK` **6410 ms** — jauh di atas rentang pembanding.
- RO: 889/896 ms; BA REKON: 438/441 ms; LAM BA REKON: 552/617 ms; SPTJM: 410/347 ms.

**Perbandingan dengan baseline:** hangat BKU/BHP 18–574 ms → BKU hangat 598 ms (sedikit di atas), BHP 254–275 ms (dalam rentang). PAJAK baseline 718–3124 ms → 846 ms (hangat) dan 1732 ms (dingin) **dalam rentang**; namun beban dingin pertama 6410 ms **di luar rentang**.

**Durasi request per tab** (durasi resource, ms):
`/api/admin/region/editor-dataset` — BKU 1790→17, BHP 13→13.
`/api/sheet/<nama>` — PAJAK 832 (dingin pertama 6410), RO 510→523, BA REKON 396→402, LAM BA REKON 451→505, SPTJM 364→315, Rekap_Semester I 614→535, REKAP BELANJA 562→555.
Untuk UNDUH dan ARKAS tidak ada request baru.
Catatan: PAJAK hangat tidak memicu request baru (data di-cache aplikasi) — ini yang membuat kunjungan kedua cepat.

---

## 5. Panah pager berfungsi

**PAJAK** (pager `#view-school-pager`):
- Sebelum: judul "PAJAK SD NEGERI CIDANGDEUR", footer "Menampilkan **1** dari 6 sekolah", nomor "1"
- Setelah klik panah kanan: judul **"PAJAK SD NEGERI EKABAKTI"**, footer "Menampilkan **2** dari 6 sekolah", nomor "2"
✅ nomor **dan** judul tabel berubah. Tidak ada teks "0 dari 0 sekolah".

**BA REKON** (pager `#view-school-pager`):
- Sebelum: "BA REKON SD NEGERI EKABAKTI", "Menampilkan **2** dari 6 sekolah"
- Setelah klik panah kanan: **"BA REKON SD NEGERI KALIMEKAR"**, "Menampilkan **3** dari 6 sekolah"
✅ nomor **dan** judul tabel berubah.

(Setelah pindah sekolah, tombol panah kiri kembali aktif — konsisten.)

---

## 6. Console error

- `console.*` level error: **0 pesan**.
- JS exception (page errors): **0**.

✅ **LULUS** (nol console error pada sesi pengujian ini).

---

## 7. Screenshot

Semua di folder `shots/`:

| File | Isi |
|---|---|
| `shots/ARKAS.png` | Tab ARKAS (footer + konten) |
| `shots/BKU.png` | Tab BKU |
| `shots/BHP.png` | Tab BHP |
| `shots/PAJAK_loaded.png` | Tab PAJAK, data sudah muncul |
| `shots/RO.png` | Tab RO |
| `shots/BA_REKON.png` | Tab BA REKON |
| `shots/LAM_BA_REKON.png` | Tab LAM BA REKON |
| `shots/SPTJM.png` | Tab SPTJM |
| `shots/REKAP_SEMESTER.png` | Tab REKAP SEMESTER (memperlihatkan teks sisa) |
| `shots/REKAP_BELANJA.png` | Tab REKAP BELANJA (memperlihatkan teks sisa) |
| `shots/UNDUH.png` | Tab UNDUH |
| `shots/PAJAK_attempt_NOT_loading_frame.png` | Percobaan tangkapan "0 s" PAJAK — **tertangkap setelah data muncul** (bukan frame loading) |

**Screenshot PAJAK "0 s" → tidak dapat dipastikan / tidak berhasil ditangkap.**
Alasan terukur: state loading PAJAK hanya bertahan ±3,1 detik (`loadEndedAtMs = 3085`, `sheet/PAJAK` 2046 ms), sedangkan latensi satu kali `browser_screenshot` ±13 detik (klik pada `performance.now()=11569` → pembacaan berikutnya `24548`). Karena itu setiap tangkapan selalu jatuh setelah loading selesai. Bukti file: `PAJAK_attempt_NOT_loading_frame.png` dan `PAJAK_loaded.png` berukuran **identik 670742 byte** → keduanya frame yang sudah termuat.
Bukti state "0 s" tetap tersedia dalam bentuk **DOM** (poin 2 & 3): "PAJAK SD NEGERI CIDANGDEUR Memuat PAJAK…", 0 tabel, footer tidak tampil.

---

## Kesimpulan jujur per poin

1. **Pager sekolah per tab — LULUS (dengan catatan).** Tampil di BKU, BHP, PAJAK, RO, BA REKON, LAM BA REKON, SPTJM — masing-masing **2 panah + 1 penanda nomor**, teks "Menampilkan 1 dari 6 sekolah". Tidak tampil (tanpa panah/nomor) di REKAP SEMESTER, REKAP BELANJA, UNDUH. ARKAS: pager sekolah tidak tampil (hanya row pager "Menampilkan 0 baris" dengan 3 tombol) — sesuai perkiraan.
2. **Teks sisa — GAGAL sebagian.** Bersih di PAJAK dan BA REKON (dan tidak pernah muncul selama loading), **tetapi "Menampilkan 0 dari 0 sekolah" TAMPIL di REKAP SEMESTER dan REKAP BELANJA** (`#view-page-info` kehilangan class `hidden`). Ini pelanggaran aturan "teks sisa tidak boleh muncul".
3. **Isi tabel tab sebelumnya — LULUS.** BKU→PAJAK: pada 0 s / 0,5 s / 1,5 s / 3 s hanya tampil "Memuat PAJAK…" (0 tabel), tidak ada baris BKU yang tertinggal.
4. **Kecepatan — LULUS dengan catatan.** Semua kunjungan hangat berada di rentang wajar (BHP 254 ms, BKU 598 ms, PAJAK 846 ms, RO 896 ms, BA REKON 441 ms, LAM 617 ms, SPTJM 347 ms, REKAP/UNDUH < 710 ms). PAJAK dingin 1732 ms (dalam rentang pembanding). **Catatan:** beban paling dingin (server baru restart) `sheet/PAJAK` = 6410 ms — di luar rentang 718–3124 ms; BKU dingin 2301 ms juga dipengaruhi `editor-dataset` 1790 ms.
5. **Panah pager — LULUS.** PAJAK 1/6→2/6 (CIDANGDEUR→EKABAKTI), BA REKON 2/6→3/6 (EKABAKTI→KALIMEKAR); nomor dan judul tabel berubah.
6. **Console error — LULUS.** 0 error, 0 exception.
7. **Screenshot — sebagian.** 11 tab tersedia. Screenshot "PAJAK 0 s" **tidak dapat dipastikan** karena latensi screenshot (±13 s) melebihi durasi loading (±3,1 s); state 0 s dibuktikan lewat DOM, bukan piksel.

### Hal yang tidak dapat dipastikan
- **Isi piksel semua screenshot**: analisis citra tidak tersedia di sesi ini, jadi file screenshot disimpan sebagai bukti tetapi tidak diverifikasi secara visual oleh agen. Verifikasi dilakukan lewat DOM.
- **Screenshot PAJAK "0 s"**: lihat alasan di atas (latensi tangkapan > durasi loading).
- Rangkaian pengukuran label "dingin" untuk tab panel-view (PAJAK/RO/BA REKON/LAM/SPTJM) diambil setelah aplikasi pernah memuat tab tersebut, sehingga sebagian sudah memakai cache aplikasi; angka "dingin" yang benar-benar dari nol hanya PAJAK `sheet 6410 ms` dan BKU `editor-dataset 1790 ms` (diukur setelah muat ulang penuh).
