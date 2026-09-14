# ROLLING FINDINGS — Audit Transisi Lebar Kolom (Kertas Kerja BOSP 2026)

App: http://localhost:3000 (lokal). Browser: Chrome pengguna (profil tersimpan, autofill). Bukan built-in.
Metode: viewport di-resize 1920→375 (turunan) lalu 375→1920 (naikan), tinggi 1080, jeda render 350 ms per titik.
Titik turun: 1920,1680,1440,1280,1100,1024,900,768,640,480,375. Titik naik: 480,640,768,900,1024,1280,1440,1680,1920.
Tidak ada berkas sumber proyek yang diubah. Audit saja.

Status ringkas: 2 dari 4 role berhasil login. Bukti tersimpan sebelum berpindah role.

---

## 1) ROLE SEKOLAH — SD NEGERI BALEWINAYA / NPSN 20232585 — **BERHASIL** (login autofill `sdn_balewinaya@gmail.com`)

### BKU (full turun+naik, 20 titik) — TIDAK ADA GEJALA
- Kolom (10): NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO.
- `table-layout` = **fixed** di SEMUA titik; `min-width` computed **1480px**; inline `width` = **1582px** konstan di 20 titik.
- Lebar header IDENTIK di 20 titik: `[44.02, 79.05, 92.05, 119.06, 124.08, 119.06, 705.44, 96.05, 106.06, 96.14]` — jumlah 1581.01.
- `#data-table` rect.width = **1582** di SEMUA lebar viewport. Wrapper (`.table-wrap`) clientWidth menyusut (1582→1342→1102→942→778→702→802→670→542→454→349) → **horizontal scroll** aktif (scrollWidth tetap 1582). Tidak ada kolom yang dipangkas.
- `gap_after_saldo_px` = **0.5** konstan; `gap_table_vs_wrapper_right_px` = 0 pada 1920 (negatif saat wrapper < 1582); `sum(header)` 1581.01; `extra_vs_sum` = **0.99** konstan.
- **AKSI: TIDAK ADA di DOM** (th/td: tidak ada; `inHeaderIndex` = -1; `inBody` = false). Tidak ada `colgroup`. Tidak ada sel kosong setelah SALDO. URAIAN **tidak** menyerap ruang tambahan.
- **Histeresis: TIDAK ADA** — nilai pada naik 480..1920 identik dengan turun. 1920-down == 1920-up.
- Catatan anomali kecil: wrapper clientWidth non-monoton (1024→702 px, 900→802 px) — kemungkinan media query sidebar; tidak memengaruhi lebar kolom.

### Tab lain (sweep 1920 / 1024 / 640 / 375)
| Tab | Kolom | 1920 | 1024 | 640 | 375 | Perubahan lebar kolom |
|---|---|---|---|---|---|---|
| RKAS | 12 | 1582 | 1480 | 1480 | 1480 | **YA** (menyusut 1582→1480 lalu beku) |
| BHP | 12 | 1582 | 1536 | 1536 | 1536 | **YA** (menyusut 1582→1536; Uraian 466→420) |
| PAJAK | 11 | 3409 | 3409 | 3409 | 3409 | TIDAK (sudah overflow, scroll di semua lebar) |
| REKAP SEMESTER | 1 (container) | 1563.8 | 1563.8 | 1563.8 | 1563.8 | TIDAK |
| RO | 1 (container) | 953.38 | 953.38 | 953.38 | 953.38 | TIDAK |
| REKAP BELANJA | 10 | 1582 | 1577 | 1577 | 1577 | Sedikit (kolom 3/4/5 menyusut) |
| LAM BA REKON | 3 | [190,401,92] | [190,309,92] | [190,213,92] | [190,**36**,92] | **YA — kolom tengah kolaps 401→309→213→36** |
| BA REKON | 0 tabel | — | — | — | — | tidak ada tabel ter-render |
| SPTJM | 0 tabel | — | — | — | — | tidak ada tabel ter-render |

---

## 2) ADMIN KECAMATAN Purwadadi — **BERHASIL** (login autofill `kec.purwadadi@domain.com`)

### BKU (full turun+naik, 20 titik) — **BUG TERVERIFIKASI: LAYOUT TIDAK PULIH**
- Skema kolom **BERUBAH** dengan lebar viewport:
  - Lebar (1920–1440): **12 kolom** — NO, NPSN, KdJns, Tanggal, KODE KEGIATAN, Kode Rekening, NOMOR BUKTI, ID Barang, Uraian, Qty, HARGA SATUAN, Realisasi. `table-layout: auto`, inline width **null**, table 1582 (1920) / 1480 (1680,1440).
  - ≤1280: **10 kolom** (skema sekolah) — KdJns/ID Barang/Qty **hilang dari DOM**; `table-layout` berubah jadi **fixed**; inline `width` menjadi **1102px**.
- **Bukti JSON (titik 1280-down dst.):** `inlineWidth: "1102px"`, `tableLayout: "fixed"`, `headerCount: 10`.
- **Naik kembali ke 1920 (step_index 8, arah up):** `headerCount` tetap **10**, `inlineWidth` tetap **"1102px"`, `tableLayout` tetap **"fixed"**, `rectWidth` = **1480** padahal wrapper clientWidth = **1582** → **`gap_table_vs_wrapper_right_px` = +102 px (ruang kosong di kanan)**.
- Artinya: setelah viewport dikecilkan lalu dikembalikan ke full, (a) 2 kolom tidak kembali, (b) lebar tabel terpaku 1480 px (bukan 1582), (c) tersisa ruang kosong ~102 px di sisi kanan tabel. **Ini persis gejala yang dilaporkan pemilik.**
- `gap_after_saldo_px` = 0.5 (sejak skema 10 kolom). `extra_vs_sum` = 0.98.
- Layout tetap 1582 di 1920 HANYA pada titik turun pertama (fresh render). Turun ke-2 (1280) sudah mengubah state permanen.

---

## 3) ADMIN KABUPATEN Subang — **BELUM / PENDING**
## 4) SUPER ADMIN — **BELUM / PENDING**

---

## Temuan terverifikasi vs dugaan

**Terverifikasi (bukti JSON + screenshot):**
1. BKU role kecamatan: `inline width` + `table-layout` di-set saat viewport mengecil dan **tidak pernah dikembalikan** → tabel berhenti di 1480 px, ruang kosong ~102 px pada 1920, dan 2 kolom hilang permanen.
2. BKU role sekolah: `table-layout: fixed` + inline width 1582 px konstan, kolom identik 20/20 titik (tidak ada histeresis). Tidak ada kolom yang dipangkas / tidak ada ruang kosong setelah SALDO.
3. **Kolom AKSI TIDAK ADA di DOM** pada BKU role sekolah (bukan sekadar disembunyikan) — tidak ada `<th>`/`<td>` AKSI, tidak ada `colgroup`, dan tidak ada sisa lebar setelah SALDO (gap 0.5 px). Dugaan "AKSI masih menyisakan lebar" **tidak terbukti** untuk role sekolah.
4. Lebar kolom memang berubah saat layar dikecilkan pada: **BKU kecamatan** (12→10 kolom), **RKAS**, **BHP**, **REKAP BELANJA**, dan paling ekstrem **LAM BA REKON** (kolom tengah 401→36 px).
5. Beberapa tabel sudah `overflow-x: auto` dan ber-scroll horizontal (BKU sekolah, PAJAK, RKAS/BHP saat sempit) — jadi mekanisme scroll sudah ada, tetapi **lebar kolom belum dikunci** dan state inline tidak di-reset.

**Dugaan yang belum terbukti / perlu uji lanjut:**
- "URAIAN menyerap ruang bekas AKSI" — TIDAK terbukti pada role sekolah (URAIAN konstan 705.44 px).
- Apakah role kabupaten & super admin mengalami pola sama seperti kecamatan — **belum diuji**.

**Yang belum berhasil:**
- Login ADMIN KABUPATEN dan SUPER ADMIN: belum tercapai. Chrome autofill hanya bersedia mengisi kredensial pada saat halaman login dimuat (on-load); dropdown autofill tidak dapat dinavigasi lewat papan ketik di sesi ini. Kredensial role tersebut tidak ditebak.
- Tables sweep untuk kecamatan/kabupaten/superadmin: belum.

## Berkas tersimpan
- `SD_BALEWINAYA__bku-transition.json` (20 titik)
- `SD_BALEWINAYA__tables-sweep.json`
- `SD_BALEWINAYA__bku-1920-down.png`, `SD_BALEWINAYA__bku-375.png`, `SD_BALEWINAYA__bku-1920-up.png`
- `ADMIN_KECAMATAN_PURWADADI__bku-transition.json` (20 titik)
- `ADMIN_KECAMATAN_PURWADADI__bku-375.png`, `ADMIN_KECAMATAN_PURWADADI__bku-1920-up.png`

---

## Status akhir role (per 2026-09-14)

| # | Role | Login | BKU transition | Screenshot | Tables sweep |
|---|---|---|---|---|---|
| 1 | SEKOLAH — SD NEGERI BALEWINAYA (NPSN 20232585) | **BERHASIL** (`sdn_balewinaya@gmail.com`, autofill) | **SELESAI** (20 titik, tanpa histeresis) | **SELESAI** (1920↓, 375, 1920↑) | **SELESAI** (1920/1024/640/375) |
| 2 | ADMIN KECAMATAN Purwadadi | **BERHASIL** (`kec.purwadadi@domain.com`, autofill) | **SELESAI** (20 titik, BUG terverifikasi) | **SELESAI** (375, 1920↑) | belum |
| 3 | ADMIN KABUPATEN Subang | **GAGAL — tidak dapat memilih kredensial** | — | — | — |
| 4 | SUPER ADMIN | **GAGAL — tidak dapat memilih kredensial** | — | — | — |

### Alasan role 3 & 4 gagal (bukan salah password)
- Autofill Chrome hanya mengisi kredensial **terakhir dipakai** saat field diklik (klik → `kec.purwadadi@domain.com`; sebelumnya `sdn_balewinaya@gmail.com`).
- Daftar kredensial tersimpan (popup autofill Chrome) **tidak dapat dinavigasi secara andal** lewat keyboard pada sesi otomasi ini: `ArrowDown` bersifat tidak konsisten (kadang mengisi entri pertama, kadang tidak mengisi apa pun, dan tidak pernah mencapai entri ke-2/ke-3).
- Password TIDAK ditebak dan TIDAK diubah (sesuai instruksi). Tidak ada klik "Sign in"/probe bypass.
- Tidak ada penyimpanan kredensial role di localStorage/sessionStorage aplikasi (hanya kunci `bosp-*` notifikasi + tema), sehingga username role lain tidak dapat diturunkan dari sana.

### Tindakan yang diperlukan pengguna untuk menuntaskan role 3 & 4
1. Buka http://localhost:3000 di jendela Chrome ini (tab sudah terbuka, sesi sedang logout).
2. Klik field **Username**, lalu **pilih akun ADMIN KABUPATEN / SUPER ADMIN** pada popup autofill (atau ketik username-nya dan biarkan Chrome mengisi password).
3. Klik **Masuk**, lalu beri tahu untuk melanjutkan pengukuran (audit akan dilanjutkan tanpa membuka tab baru).

### Kesimpulan audit (sementara, 2 role terverifikasi)
- **Dugaan pemilik TERBUKTI untuk role kecamatan**: layout tidak pulih setelah viewport dikecilkan lalu dibesarkan — kolom berkurang (12→10), `inline width` tabel terpaku di 1102px/fixed, tabel berhenti di 1480px dan menyisakan **~102px ruang kosong** pada wrapper 1582px di 1920.
- **Dugaan "AKSI disembunyikan dan lebarnya diwariskan ke URAIAN" TIDAK terbukti** pada role sekolah: tidak ada th/td AKSI di DOM, tidak ada colgroup, gap setelah SALDO tetap 0.5px, dan URAIAN tidak melebar (705.44px konstan).
- Akar masalah yang teridentifikasi: aplikasi menulis **inline `width` + `table-layout: fixed` saat viewport mengecil, dan tidak meresetnya saat viewport kembali besar**, sekaligus menghapus beberapa kolom dari DOM pada breakpoint ≤1280.
- Rekomendasi perbaikan (untuk nanti, bukan dilakukan sekarang): kunci lebar kolom via `colgroup`/`table-layout: fixed` dengan `min-width` tetap, biarkan `.table-wrap` yang `overflow-x: auto`, dan **jangan** menulis ulang `table.style.width` per-breakpoint; jangan hapus kolom dari DOM saat mengecil.
