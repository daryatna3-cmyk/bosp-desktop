# RAW MEASUREMENTS — REVISI 8

- **Tanggal/waktu:** 2026-09-18, 21:46–21:53 WIB (Asia/Jakarta)
- **Target:** `http://localhost:3000/`
- **Tab yang dipakai:** tab Chrome yang SUDAH terbuka (`tab-vtab-58414013`). Tidak ada tab/jendela baru dibuka, tidak ada tab ditutup, server tidak dijalankan/dimatikan/di-restart.
- **Peran aktif:** **ADMIN KECAMATAN** (Purwadadi) — kec.purwadadi@domain.com
- **Catatan metodologi:** halaman di-reload sekali di tab yang sama agar bundel terbaru termuat (sebelum reload, sidebar masih menampilkan tombol "RESET EMAIL" dari bundel lama). Halaman login tidak muncul, tidak ada kredensial yang diketik.
- Berkas mentah: `r8-a.json`, `r8-b.json` (+ `r8-a-partA.json`, `r8-a-partB.json`, `r8-a-partC-viewer.json`, `r8-b-resetemail.json`, `r8-b-subtabs.json`).

---

## BAGIAN A — scope B.1 nomor 5

### A-09 — judul modul tidak tertinggal

Judul yang **terlihat** (yang benar-benar tampak oleh pengguna) selalu milik modul yang aktif:

| Menu sidebar | Judul panel/modul yang terlihat | Sumber judul | `#page-title` di DOM | `#page-title` terlihat? | Cocok? |
|---|---|---|---|---|---|
| RKAS | RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) | `#page-title` | RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) | ya | ya |
| BKU | BUKU KAS UMUM (BKU) | `#page-title` | BUKU KAS UMUM (BKU) | ya | ya |
| PAJAK | PAJAK SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | **tidak** (stale, tersembunyi) | ya (terlihat) |
| REKAP SEMESTER | REKAP SEMESTER SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | tidak (stale) | ya (terlihat) |
| RO | RO SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | tidak (stale) | ya (terlihat) |
| REKAP BELANJA | REKAP BELANJA SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | tidak (stale) | ya (terlihat) |
| BA REKON | BA REKON SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | tidak (stale) | ya (terlihat) |
| LAM BA REKON | LAM BA REKON SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | tidak (stale) | ya (terlihat) |
| SPTJM | SPTJM SD NEGERI BALEWINAYA | `#view-title` | BUKU KAS UMUM (BKU) | tidak (stale) | ya (terlihat) |
| BHP | BARANG HABIS PAKAI (BHP) | `#page-title` | BARANG HABIS PAKAI (BHP) | ya | ya |
| UNDUH | UNDUH | heading panel aktif | BARANG HABIS PAKAI (BHP) | tidak (stale) | ya (terlihat) |
| PENGATURAN | PENGATURAN | heading panel aktif | RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) | tidak (stale) | ya (terlihat) |

- **Tidak ada tab yang judulnya salah/tertinggal secara terlihat.** Selalu 1 elemen `#page-title` di DOM (milik panel editor BKU/BHP/RKAS); saat modul non-editor aktif, elemen itu disembunyikan dan judul terlihat berasal dari `#view-title`/heading panel yang sudah benar.
- Temuan kosmetik (DOM, bukan tampilan): `#page-title`/`#view-title` milik panel lama masih menyimpan teks modul sebelumnya (`display:none`, `offsetParent = null`).

**Setelah ukuran layar berubah** (modul aktif: REKAP SEMESTER):

| Lebar viewport | Judul terlihat | `#view-title` terlihat |
|---|---|---|
| 1024 px | REKAP SEMESTER SD NEGERI BALEWINAYA | ya |
| 760 px | REKAP SEMESTER SD NEGERI BALEWINAYA | ya |
| 600 px | REKAP SEMESTER SD NEGERI BALEWINAYA | ya |
| 375 px | REKAP SEMESTER SD NEGERI BALEWINAYA | ya |
| 1920 px (kembali) | REKAP SEMESTER SD NEGERI BALEWINAYA | ya |

→ judul tetap judul modul aktif pada semua lebar; tidak tertinggal. (Viewport dikembalikan ke 1920×889.)

**Kesimpulan A-09: LULUS** — tidak ada tab yang salah judul.

### A-10 — fallback "Sheet" pada viewer

| Menu viewer | `#view-title` t≈0 ms (sebelum data) | t≈400 ms | t≈2.000 ms (sesudah data) | teks persis "Sheet"? |
|---|---|---|---|---|
| BA REKON | BA REKON SD NEGERI BALEWINAYA | idem | idem | **tidak** |
| LAM BA REKON | LAM BA REKON SD NEGERI BALEWINAYA | idem | idem | **tidak** |
| SPTJM | SPTJM SD NEGERI BALEWINAYA | idem | idem | **tidak** |

- Teks persis `Sheet` **tidak ditemukan** pada `#view-title` (maupun judul viewer) sebelum/sesudah data dimuat.
- Satu-satunya teks "SHEET" di DOM adalah header kolom tabel TEMPLATE (`TH` "SHEET") dan label opsi unduhan "Template Lengkap (Semua Sheet)" — label sah, bukan fallback judul viewer.

**Kesimpulan A-10: LULUS**

---

## BAGIAN B — pemindahan RESET EMAIL ke PENGATURAN

1. **Menu sidebar (sesudah reload):** RKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, PENGATURAN. → **tidak ada menu tersendiri "RESET EMAIL"**.
2. **Sub-tab pada PENGATURAN:** **KODE REKENING, DAFTAR SEKOLAH, TEMPLATE, RESET EMAIL** (sesuai harapan untuk peran admin).
3. **Sub-tab RESET EMAIL:**
   - Keterangan: “Pengajuan reset email — verifikasi data sekolah sebelum menyetujui perubahan email”.
   - Tabel tampil; kolom: `NPSN | EMAIL BARU | KEPALA | NIP KEPALA | BENDAHARA | NIP BENDAHARA | DIBUAT | AKSI`.
   - Isi: **keadaan kosong** — 0 baris data, satu baris pesan “Tidak ada pengajuan pending.”
   - **Tombol "Muat ulang":** ada, dapat diklik, memicu `GET /api/admin/email-reset-requests` → **HTTP 200** (256 ms). Tidak ada perubahan isi tabel dan **tidak ada teks status/notifikasi** yang muncul (`.toast` tetap `toast hidden`, kosong pada 300 ms & 1.800 ms). Server tidak mengembalikan galat.
4. **Sub-tab lain:** KODE REKENING (tabel KODE REKENING/RINCIAN OBJEK/BLOK BELANJA + tombol "Tambah Kode"/"Simpan Perubahan"), DAFTAR SEKOLAH (tabel 18 kolom), TEMPLATE (tabel TEMPLATE/JENIS/PERIODE/STATUS/SHEET/DIUNGGAH/AKSI + "Muat Ulang"/"Unggah Template", isi "Belum ada template yang diunggah…") — semuanya dapat dibuka dan isinya tampil. (KODE REKENING & DAFTAR SEKOLAH: header tabel tampil, 0 baris data saat diukur.)
5. **Screenshot:** `pengaturan-reset-email-r8.png`, `pengaturan-template-r8.png` (tersimpan di folder bukti ini).

**Kesimpulan B: LULUS**

---

## BAGIAN C — status template & galat console

- `D:\tes\template\current.xlsx`
  - **Sebelum:** LastWriteTimeUtc `2026-09-09 16:48:13`, ukuran `8.838.575` byte
  - **Sesudah:** LastWriteTimeUtc `2026-09-09 16:48:13`, ukuran `8.838.575` byte
  - → **tidak berubah**; tidak ada berkas yang diubah/dipulihkan oleh proses pengujian.
- **Galat console:** `browser_utility errors` → **tidak ada** (daftar kosong) setelah membuka sub-tab RESET EMAIL dan mengklik "Muat ulang".

## Ringkasan status

| Item | Hasil |
|---|---|
| A-09 judul tidak tertinggal | **LULUS** (0 tab salah judul yang terlihat) |
| A-10 fallback "Sheet" | **LULUS** |
| B pemindahan RESET EMAIL ke PENGATURAN | **LULUS** |
| C mtime template | tidak berubah (tidak berubah sebelum→sesudah) |
| Galat console | tidak ada |

Yang tidak diukur: kartu/aksi AKSI pada baris pengajuan reset email (tidak ada baris data / pengajuan pending), dan perilaku tombol "Unggah Template" (di luar lingkup permintaan).
