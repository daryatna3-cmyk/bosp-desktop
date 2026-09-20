# RAW MEASUREMENTS — REVISI 9
## A-11 — Reload kembali ke tab terakhir (scope B.1 nomor 6)

- **Tanggal:** 2026-09-18
- **URL:** http://localhost:3000/
- **Sesi:** ADMIN KECAMATAN — Purwadadi (`body.class = "role-admin"`)
- **Kunci scope aktif:** `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1:kecamatan:<user-active>`
- **Konteks:** ada perubahan kecil di `app.js` pada logika penentuan modul awal; fokus verifikasi = jalur admin.

### Metode reload (penting)
Reload dilakukan sebagai **muat ulang dokumen penuh** (navigasi ke `http://localhost:3000/`), lalu diverifikasi:
- `performance.timeOrigin` **berubah** pada setiap reload → dokumen benar-benar dimuat ulang;
- `app.js?v=68` **transferSize = 282243 (> 0)** → berkas diambil dari **jaringan, bukan dari cache**.

> Catatan: shortcut **Ctrl+Shift+R tidak memicu reload** pada lingkungan ini (`performance.timeOrigin` tidak berubah antar pemanggilan), sehingga laporan ini memakai metode navigasi dokumen di atas. Judul editor (`#page-title`) baru ter-update **±2 detik** setelah klik (pemuatan async); semua pengukuran menunggu 2,5–2,8 detik agar tidak menangkap nilai transisi.

---

## 1. Tabel hasil

| Modul | Sebelum reload (`data-module` + judul terlihat) | Sesudah reload (`data-module` + judul terlihat) | KEMBALI? |
|---|---|---|---|
| **BHP** | `bhp` — "BARANG HABIS PAKAI (BHP)" (panel-editor) | `admin-account` — "PENGATURAN AKUN" (panel-admin-account) | **tidak** |
| **PAJAK** | `pajak` — "PAJAK SD NEGERI BALEWINAYA" (panel-view) | `admin-account` — "PENGATURAN AKUN" (panel-admin-account) | **tidak** |
| **UNDUH** | `unduh` — "UNDUH" (panel-unduh) | `admin-account` — "PENGATURAN AKUN" (panel-admin-account) | **tidak** |
| **PENGATURAN** | `pengaturan` — "PENGATURAN" (panel-settings) | `admin-account` — "PENGATURAN AKUN" (panel-admin-account) | **tidak** |
| **BA REKON** | `barekon` — "BA REKON SD NEGERI BALEWINAYA" (panel-view) | `admin-account` — "PENGATURAN AKUN" (panel-admin-account) | **tidak** |

Panel aktif setelah reload selalu `panel-admin-account`; **tidak ada item sidebar yang aktif** (`nav-active` kosong).

Pengulangan (langkah 4): **BHP** dan **PAJAK** diuji ulang masing-masing 2× — hasil identik (tetap kembali ke `admin-account`), jadi temuan **konsisten**, bukan kebetulan satu kali.

---

## 2. Kesimpulan tegas

# ❌ A-11 **GAGAL**

Reload **tidak** kembali ke tab/modul terakhir. Untuk `role-admin` (ADMIN KECAMATAN), setiap reload dokumen **selalu mendarat di modul `admin-account` (PENGATURAN AKUN)**.

**Modul yang gagal (semua 5 dari 5):** BHP, PAJAK, UNDUH, PENGATURAN, BA REKON.

### Bukti tambahan yang menguatkan (bukan sekadar salah-baca)
1. Nilai yang tersimpan memang benar sebelum reload. Saat modul diklik, kunci scope aktif ikut ter-update dengan benar: `bhp` → `pajak` → `unduh` → `pengaturan` → `barekon` (dibaca tepat sebelum reload).
2. Setelah reload, aplikasi **menimpa** nilai tersimpan tersebut menjadi `admin-account`.

Contoh urutan terukur pada kunci `...kecamatan:<user-active>`:

| Titik ukur | Nilai kunci | `data-module` |
|---|---|---|
| Setelah klik PAJAK | `pajak` | `pajak` |
| Setelah reload | `admin-account` (ditimpa) | `admin-account` |
| Setelah klik UNDUH | `unduh` | `unduh` |
| Setelah reload | `admin-account` (ditimpa) | `admin-account` |
| Setelah klik BA REKON | `barekon` | `barekon` |
| Setelah reload | `admin-account` (ditimpa) | `admin-account` |

Jadi persistensi saat **klik** bekerja, tetapi **restorasi saat load** untuk jalur admin salah → inilah regresi pada "logika penentuan modul awal" yang dimaksud.

---

## 3. Isi `localStorage` — kunci berawalan `bosp-last-module`

**(identitas pengguna disensor menjadi `<user>`; nilai = nama modul)**

| Kunci (disensor) | Nilai |
|---|---|
| `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1` | `bku` |
| `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1:kabupaten:<user>` | `belanja` |
| `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1:kecamatan:<user-active>` | `admin-account` |
| `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1:kecamatan:<user-2>` | `bhp` |
| `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1:school:<user>` (×6, 6 sekolah berbeda) | `bku`, `bku`, `bku`, `unduh`, `bku`, `unduh` |
| `bosp-last-module-v1:bosp-pdf-mapper-workbook-v1:super-admin` | `admin-account` |

Catatan: kunci scope aktif (`kecamatan:<user-active>`) berakhir bernilai `admin-account` karena ditimpa saat reload.

---

## 4. Template & galat console

| Item | Nilai |
|---|---|
| `D:\tes\template\current.xlsx` — mtime **sebelum** | `08/09/2026 23.48.13` (nilai mentah dari `Get-Item`) |
| `D:\tes\template\current.xlsx` — mtime **sesudah** | `08/09/2026 23.48.13` (identik) |
| Ukuran | 8.838.575 byte (sama sebelum & sesudah) |
| SHA-256 (sesudah) | `2D4AAC96C4FA63D3BB113F0FF94E63D13D1047CBB872D35F202094F9932EDF79` |
| Berubah? | **tidak** — berkas tidak disentuh/dipulihkan |
| Galat console (JS) | **tidak ada** (`errors: []`) |

---

## 5. Berkas tersimpan

| Berkas | Keterangan |
|---|---|
| `docs/tests/evidence/ui17-nomor14-2026-09-18/r9.json` | Data terstruktur per modul (disimpan bertahap tiap modul selesai) |
| `docs/tests/evidence/ui17-nomor14-2026-09-18/restore-pengaturan-r9.png` | Screenshot **setelah reload** pada uji modul PENGATURAN |
| `docs/tests/evidence/ui17-nomor14-2026-09-18/RAW-MEASUREMENTS-REVISI9.md` | Ringkasan ini |

Screenshot `restore-pengaturan-r9.png` memperlihatkan kondisi **sesudah reload**: yang tampil adalah **PENGATURAN AKUN** (`panel-admin-account`) dengan **tidak ada** item sidebar aktif — bukan panel PENGATURAN (`panel-settings`) seperti sebelum reload.

**Tidak diukur:** tidak ada item yang gagal diukur; seluruh 5 modul berhasil diukur sebelum & sesudah reload.
