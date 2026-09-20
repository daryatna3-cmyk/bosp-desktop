
## A-12 — /api/admin/region/editor-schools tidak boleh ganda (cache sesi) — B.1 nomor 7

- **Peran aktif:** ADMIN KECAMATAN — Purwadadi, Semester I 2026 (sekolah: SD NEGERI BALEWINAYA / 20232585)
- **Metode:** `performance.getEntriesByType('resource')` difilter `name` mengandung `/api/admin/region/editor-schools`
- **Reload:** hard reload (Ctrl+Shift+R, bypass cache), loadState `load` — tidak muncul halaman login
- **Tab:** memakai tab Chrome yang sudah terbuka; tidak ada tab baru dibuka; tidak ada tab ditutup; server tidak disentuh

### Hitungan awal (setelah reload selesai)
| # | name | startTime (ms) | duration (ms) | initiatorType | transferSize |
|---|------|---------------:|--------------:|---------------|-------------:|
| 1 | http://localhost:3000/api/admin/region/editor-schools | 277 | 6841.8 | fetch | 3641 |

**Jumlah awal = 1**

### Interaksi yang dilakukan (berurutan)
- Menu sidebar: **BKU → BHP → BKU → PAJAK → BKU**
- Kotak `#editor-regional-school-select` (tampil untuk peran ini, type=search, placeholder "Cari nama sekolah / NPSN..."): tulis `SD` → `NEGERI`, ulang **3 kali** (clearFirst tiap ketik)
- Tab/menu **DAFTAR SEKOLAH** dibuka–ditutup **2 kali**; tombol **"Ganti PDF"** (#btn-upload) diklik 2x (dialog file dinetralkan dengan Escape)

### Hitungan akhir (setelah semua interaksi)
| # | name | startTime (ms) | duration (ms) | initiatorType | transferSize |
|---|------|---------------:|--------------:|---------------|-------------:|
| 1 | http://localhost:3000/api/admin/region/editor-schools | 277 | 6841.8 | fetch | 3641 |

**Jumlah akhir = 1**

### Perbandingan
- awal **1** → akhir **1** → **delta 0** → hasil pertama **ter-cache selama sesi**, tidak ada panggilan ganda.
- Sebagai pembanding, endpoint lain (`/api/admin/region/editor-dataset`) memang terpanggil berulang (23 panggilan `/api/*` total teramati) — jadi instrumen pengukuran terbukti sensitif dan bukan false-negative.

### Bukti fungsi masih jalan
- `#regional-school-select`: **36 option** (1 placeholder + **35 sekolah tersinkron**) — daftar tidak kosong.
- Pencarian berfungsi: ketik `BLENDUNG` → tabel berubah ke **SD NEGERI BLENDUNG**, footer `Menampilkan 2 dari 35 sekolah`; di-clear → `Menampilkan 1 dari 35 sekolah`.
- Data BKU tampil: **309 baris**, kartu SALDO `14.714.000`.
- **Galat console:** tidak ada (`errors: []`).

### Status template
- `D:\tes\template\current.xlsx` — mtime sebelum **2026-09-08 23:48:13** (8.838.575 byte) → sesudah **2026-09-08 23:48:13** (8.838.575 byte) → **tidak berubah**. Tidak ada berkas yang diubah/dipulihkan.

### Tidak terukur
- Dropdown hasil pencarian sekolah tidak muncul sebagai elemen hasil terpisah untuk peran ADMIN KECAMATAN (pencarian bekerja dengan mengganti sekolah aktif, bukan menampilkan daftar hasil) — "daftar hasil dropdown" **tidak diukur**.

### KESIMPULAN: **A-12 LULUS** ✅
Permintaan ke `/api/admin/region/editor-schools` tetap **1** setelah hard reload + seluruh interaksi → ter-cache per sesi, tanpa panggilan ganda.

**Bukti tersimpan:** `sekolah-cache-r11.png`, `r11.json`
