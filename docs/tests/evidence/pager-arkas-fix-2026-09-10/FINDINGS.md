# FINDINGS — Verifikasi READ-ONLY pager tab ARKAS

Tanggal: 2026-09-10 · Aplikasi: http://localhost:3000 (KERTAS KERJA BOSP 2026)
Sesi: Chrome user (bukan built-in) · Login: ADMIN KECAMATAN Purwadadi

## 0. Kondisi awal & metode
- Tab yang sudah terbuka (`http://localhost:3000/`) dimuat ulang lebih dulu, karena perbaikan ada di `public/app.js` versi statis.
- Setelah reload, skrip yang termuat: `app.js?v=68` dan `periode-resolver.js?v=1`.
- Sesi login TIDAK hilang setelah reload: `GET /api/auth/me` → **200**, `role: ADMIN_KECAMATAN`, `username: kec.purwadadi@domain.com`. Chrome password manager tidak sampai perlu dipakai.
- **Temuan penting:** sebelum reload (memakai app.js lama di memori) kondisi lama masih terlihat — di tab ARKAS masih tampil "Menampilkan 5 dari 6 sekolah" + panah pager sekolah. Jadi perbaikan ini **baru berlaku setelah halaman dimuat ulang**, sesuai konteks tugas. Seluruh pengujian di bawah dilakukan pada app.js v68 setelah reload.

## 1. Urutan BKU → ARKAS
| Posisi | Teks footer yang tampil | Panah pager sekolah | Pager baris |
|---|---|---|---|
| di BKU (sebelum pindah) | `Menampilkan 4 dari 6 sekolah` | ADA, 2 tombol (Sebelumnya/Berikutnya) + 1 penanda nomor "4" | tersembunyi (`#pager` hidden) |
| **setelah pindah ke ARKAS** | **`Menampilkan 0 baris`** | **TIDAK ADA** (`#school-pager` class `hidden`, tidak terlihat) | `#pager` terlihat: penanda "1" + 2 panah (keduanya `disabled`) |

- Tidak ada teks "Menampilkan N dari 6 sekolah" yang terlihat di panel ARKAS (penghitungan elemen teks sekolah terlihat = 0).
- ARKAS memang punya 0 baris untuk sekolah aktif (SD NEGERI KORANJI — header kartu: `Data ARKAS SD NEGERI KORANJI 0 baris`), sehingga panah pager baris yang `disabled` adalah perilaku BENAR, bukan pager sekolah rusak.

## 2. Urutan PAJAK → ARKAS dan RO → ARKAS
Hasil **identik** dengan poin 1:
- PAJAK → ARKAS: dari `Menampilkan 4 dari 6 sekolah` + `#view-school-pager` (2 panah + penanda "4") → ARKAS `Menampilkan 0 baris`, `#school-pager` hidden, hanya `#pager` (panah baris, disabled).
- RO → ARKAS: dari panel viewer (`Menampilkan 0 dari 0 sekolah`, `#view-pager` tanpa tombol) → ARKAS `Menampilkan 0 baris`, `#school-pager` hidden.
- Pengecekan tambahan: transisi dijalankan 2× lagi dan diukur pada 0 s / 0.6 s / 1.5 s / 3.5 s setelah klik — state ARKAS konsisten (pager sekolah selalu tersembunyi, pager baris terlihat). Tidak ada kondisi "pager sekolah tertinggal" di ARKAS pada satu pun waktu pengukuran.

## 3. Tidak ada tombol pager sekolah tertinggal di ARKAS
- Elemen `#school-pager` masih ada di DOM (warisan template) tetapi selalu ber-class `hidden` saat ARKAS aktif → tidak terlihat dan tidak dapat diklik.
- Total tombol pager yang terlihat di panel ARKAS: 2 tombol, keduanya tanpa `aria-label` sekolah dan keduanya `disabled` → milik pager BARIS (`#pager`), bukan pager sekolah.
- Kesimpulan poin 3: **tidak ada tombol pager sekolah yang tertinggal dan tidak berfungsi di ARKAS.**

## 4. BKU & PAJAK tetap benar (regresi)
| Tab | Teks footer | Pager sekolah | Uji klik panah kanan |
|---|---|---|---|
| BKU | `Menampilkan 1 dari 6 sekolah` → `2` → `3` | 1 penanda nomor + 2 panah (prev `disabled` di sekolah 1) | **Berfungsi**: 1 → 2 (judul `SD NEGERI EKABAKTI`), 2 → 3 (judul `SD NEGERI KALIMEKAR`) |
| PAJAK | `Menampilkan 3 dari 6 sekolah` → `4` | 1 penanda nomor + 2 panah | **Berfungsi**: 3 → 4, judul berubah `PAJAK SD NEGERI KALIMEKAR` → `PAJAK SD NEGERI KORANJI` |

Bentuk pager sekolah di kedua tab tetap persis seperti yang diharapkan: **1 penanda nomor + 2 tombol panah**, dan panahnya berfungsi (nomor dan judul sekolah berubah).

## 5. Sweep semua tab (13 item navigasi)
| Tab | Panel | Teks "Menampilkan…" | Pager terlihat |
|---|---|---|---|
| ARKAS (editor) | panel-editor | `0 baris` | `#pager` (baris) — tanpa panah sekolah |
| BKU | panel-editor | `N dari 6 sekolah` (lihat catatan A) | `#school-pager` ✔ |
| PAJAK (viewer) | panel-view | `4 dari 6 sekolah` | `#view-school-pager` ✔ |
| REKAP SEMESTER | panel-view | `4 dari 6 sekolah` | `#view-school-pager` ✔ |
| RO | panel-view | `4 dari 6 sekolah` | `#view-school-pager` ✔ |
| BHP (editor) | panel-editor | `4 dari 6 sekolah` | `#school-pager` ✔ |
| REKAP BELANJA / BA REKON / LAM BA REKON / SPTJM | panel-view | `0 dari 0 sekolah` | `#view-pager` **tanpa tombol** (lihat catatan B) |
| UNDUH / RESET EMAIL / PENGATURAN | panel khusus | — | tidak ada pager |

- Satu-satunya panel editor non-navigasi (ARKAS) bersih dari pager sekolah. Panel viewer yang punya daftar sekolah (PAJAK, REKAP SEMESTER, RO) tetap menampilkan pager sekolahnya, dan yang tidak punya sekolah (REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM) tidak menampilkan tombol apa pun.

**Catatan A (observasi, bukan bug yang dimaksud):** saat berpindah ARKAS → BKU, footer BKU sempat menampilkan state ARKAS (`Menampilkan 0 baris` + `#pager`) lalu berubah sendiri menjadi pager sekolah setelah data sekolah selesai dimuat. Jeda bervariasi (terukur: sudah benar pada 0.6 s di satu percobaan, baru benar pada ~3.5 s di percobaan lain). Pager yang muncul sementara itu adalah pager BARIS yang sah — tidak ada panah sekolah yang tertinggal/mati, jadi tidak memenuhi pola masalah yang dilaporkan.

**Catatan B:** pada 4 tab viewer tanpa sekolah, elemen teks menampilkan "Menampilkan 0 dari 0 sekolah" tetapi tidak ada tombol panah sama sekali (0 tombol) → tidak ada pager tidak berfungsi.

## 6. Console error
- `console.error` yang tertangkap: **0** (kosong).
- Uncaught page errors (`browser_utility errors`): **0** (kosong).

## 7. Screenshot
| Berkas (folder keluaran) | URL |
|---|---|
| `bk-u-baseline.png` — BKU, pager sekolah aktif ("Menampilkan 3 dari 6 sekolah", penanda 3, 2 panah) | https://sc02.alicdn.com/kf/Aa1a181762fc54a4ca39020f32ac00aefb.png |
| `pajak-baseline.png` — PAJAK, pager sekolah aktif ("Menampilkan 4 dari 6 sekolah", penanda 4, 2 panah) | https://sc02.alicdn.com/kf/A221463f359fd44e7941d3ad82cb02104o.png |
| `arkas-after-bku.png` — ARKAS sesudah masuk dari BKU (footer `Menampilkan 0 baris`, tanpa panah sekolah) | https://sc02.alicdn.com/kf/A18f724862c97426ab993ef7cb32eedcef.png |

## 8. Kesimpulan jujur
- **Masalah pager sekolah tertinggal di ARKAS: SUDAH HILANG** setelah halaman dimuat ulang memakai `app.js?v=68`. Diukur pada 4 transisi berbeda (BKU→ARKAS, PAJAK→ARKAS, RO→ARKAS, dan BKU→ARKAS ulangan) serta pada beberapa titik waktu: footer ARKAS hanya menampilkan info pager BARIS (`Menampilkan 0 baris`) dan tidak ada panah pager sekolah yang terlihat maupun dapat diklik. Tidak ditemukan satupun tombol pager sekolah yang tertinggal dan tidak berfungsi di ARKAS.
- **Pager sekolah di BKU dan PAJAK: MASIH BERFUNGSI.** Bentuknya tetap 1 penanda nomor + 2 tombol panah; klik panah kanan benar-benar mengubah nomor penanda dan judul sekolah (BKU 1→2→3, PAJAK 3→4).
- **Tidak ada regresi** yang terdeteksi pada tab lain; 0 console error dan 0 uncaught error.
- **Penting:** perbaikan hanya aktif setelah halaman di-reload. Halaman yang masih memuat app.js lama tetap memperlihatkan gejala lama (terbukti sebelum reload). Sesi login tidak perlu diulang (cookie masih valid).

## 9. Tidak dapat dipastikan
- **Perilaku setelah hard-refresh dengan cache browser aktif** (Ctrl+F5 vs reload biasa) tidak dapat dipastikan; pengujian ini memakai navigasi ulang biasa ke `http://localhost:3000/` yang sudah cukup memuat `app.js?v=68` (versi ter-cache-bust), sehingga versi berkas terbaru pasti terpakai.
- **Apakah angka "Menampilkan 0 baris" di ARKAS benar secara data** (yakni sekolah aktif memang belum punya baris ARKAS) tidak dapat dipastikan secara independen — tugas bersifat read-only dan tidak boleh menyinkronkan/mengubah periode. Yang dapat dipastikan: teks tersebut berformat pager BARIS, bukan pager sekolah, dan konsisten dengan header kartu `Data ARKAS SD NEGERI KORANJI 0 baris`.

## BATAS yang dipatuhi
READ-ONLY: tidak ada upload, sinkronisasi, pengaturan periode, simpan sel, hapus, atau unduh. Hanya navigasi ulang halaman, klik tab, dan klik panah pager.
