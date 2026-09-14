# AUDIT WAKTU BOOT — akun ADMIN (http://localhost:3000)

Metode: Chrome pengguna (autofill), tab `tab-vtab-58411365`, `window.innerWidth = 1280`.
Sampler `boot-sampler.js`: `setInterval` 50 ms, `tMs = performance.now()` relatif time origin dokumen bersangkutan.
Server tidak dijalankan/dihentikan; berkas proyek tidak diubah. Angka apa adanya (tidak dibulatkan).
Sesi cookie dipakai satu akun pada satu waktu; setiap akun di-logout setelah selesai.

Selector bukti: baris tabel = `#panel-editor tbody tr`; catatan kosong = `#empty-note` (kelas `empty-note`);
kartu = `#card-1` / `#card-2`; kotak unggah = `#import-box`; panel = `#panel-editor`.

---

## 1. ADMIN KECAMATAN Purwadadi (kec.purwadadi@domain.com)

### Skenario A — LOGIN dari halaman login yang PRISTIN (reload dulu dalam keadaan logout)
Status: SELESAI. Bukti: `admin-kecamatan-purwadadi__boot-timeline.json` (3001 sampel), `admin-kecamatan-purwadadi__boot-network.json`

Kondisi pra-login (terbukti dari DOM): `#app-shell` = `app-shell hidden`; `#panel-editor` = `panel active`
(TANPA `regional-editor-compact`); `.top-row` = `flex`; `.cards-row` = `grid`; `#import-box` = `flex`;
`#card-1` = "SALDO 0"; `#card-2` = "PENERIMAAN 0"; `#v-nama`/`#v-npsn` = "-";
`#import-file` = "Belum ada file PDF"; `#btn-upload` = "Ganti PDF"; `#row-count` = "0 baris"; tbody = 0 baris.
→ **Ini persis keadaan yang dilaporkan pemilik.**

| Peristiwa | tMs | selisih |
|---|---|---|
| klik "Masuk" | 45037.8 | — |
| `#app-shell` tampil (tidak `hidden`) | 46140.1 | **+1102.3 ms** dari klik |
| `#empty-note` TERLIHAT | 46140.1 | mulai kosong |
| `regional-editor-compact` terpasang + `.top-row`→`none` + `.cards-row`→`none` + `#import-box`→`none` | **56900.6** | **+10760.5 ms** sejak shell tampil |
| baris tabel pertama (`tbody tr` = 309, `#row-count` = "309 baris", tabel = "Data BKU SD NEGERI BALEWINAYA") | 56900.6 | +11862.8 ms dari klik |
| `#empty-note` hilang | 56900.6 | durasi kosong 10760.5 ms |
| `activeModule` null → "bku" | 46140.1 | — |
| `#editor-import-slot` 0 → 2 anak | 56900.6 | — |

`panelEditorClass` hanya punya 2 keadaan: `panel active` → `panel active regional-editor-compact`.
→ Mode ringkas TIDAK pernah terpasang lebih dulu; ringkas + data muncul BERSAMAAN pada tMs 56900.6.
Celah sampling 56533.9 → 56900.6 (366.7 ms, >> interval 50 ms) = main thread terblok saat render 309 baris.

Jaringan (hanya `/api/`):
| URL | startTime | duration | status |
|---|---|---|---|
| /api/auth/google-status | 97.5 | 28.1 | 200 |
| /api/auth/me | 137.1 | 16.8 | **401** (belum login, benar) |
| /api/auth/login | 45039.4 | 1002.7 | 200 |
| /api/admin/periods | 46043.7 | 1602.6 | 200 |
| /api/settings | 46044.2 | 10.0 | **403** ❗ |
| /api/admin/region/editor-schools | 46059.4 | **10682.5** | 200 ← paling lama |
| /api/admin/region/editor-dataset?npsn=20232585 | 56744.4 | 13.0 | 200 |

Navigation: responseEnd 11.3 · domContentLoadedEventEnd 98.2 · loadEventEnd 177.7. Paint: first-paint = FCP = 128. `longtask`: kosong.

### Skenario B — MUAT ULANG saat sudah login
Status: SELESAI, hasil BERBEDA. Bukti: `admin-kecamatan-purwadadi__boot-timeline-reload2.json`, `admin-kecamatan-purwadadi__boot-network-login.json`
Pada reload, `document.body.dataset.module` = **"admin-account"** → `#panel-admin-account` terlihat, `#panel-editor` TIDAK terlihat,
dan `regional-editor-compact` tetap `false` selama 77 detik (tMs 8837.5 → 85552) sampai menu BKU diklik manual
(klik manual: langsung `panel active regional-editor-compact` + 309 baris karena data sudah dimuat di latar belakang).
Reload pertama sesi: `/api/admin/region/editor-schools` = **23832.3 ms**, `/api/admin/region/editor-dataset` = 10.5 ms.

### Screenshot
`admin-kecamatan-purwadadi__boot-0300ms.png` = keadaan PERSIS seperti laporan pemilik.
`-1000ms.png`, `-3000ms.png`, `-6000ms.png` = sudah normal (309 baris SD NEGERI BALEWINAYA).
Jujur: nama berkas mengikuti permintaan, tetapi waktu tangkap sebenarnya ≈ +1 s s/d +12 s setelah klik Masuk —
+0,3 s tidak mungkin dicapai karena latensi antar-panggilan alat (navigasi/injeksi baru terjadi ≈ 5–6 s setelah load).

---

## 2. ADMIN KABUPATEN Subang (kab.subang@domain.com)

### Skenario A — LOGIN dari halaman login PRISTIN
Status: SELESAI. Bukti: `admin-kabupaten-subang__boot-timeline.json` (5374 sampel), `admin-kabupaten-subang__boot-network.json`

| Peristiwa | tMs | selisih |
|---|---|---|
| klik "Masuk" | 107027.0 | — |
| `#app-shell` tampil | 109897.3 | **+2870.3 ms** dari klik (`/api/auth/login` 2852.5 ms) |
| `#empty-note` TERLIHAT | 109897.3 | mulai kosong |
| sekolah terpilih otomatis (`tableTitle` = "Data BKU SD NEGERI SIDAMEKAR") | 117182.6 | setelah editor-schools selesai |
| `regional-editor-compact` terpasang + data (436 baris) + `#empty-note` hilang | **126905.3** | **+17008.0 ms** sejak shell tampil |
| baris tabel pertama | 126905.3 | +19878.3 ms dari klik |

Jaringan:
| URL | startTime | duration | status |
|---|---|---|---|
| /api/auth/google-status | 110.2 | 8.1 | 200 |
| /api/auth/me | 119.7 | 12.6 | **401** |
| /api/auth/login | 107027.5 | 2852.5 | 200 |
| /api/admin/periods | 109883.0 | 844.2 | 200 |
| /api/settings | 109883.3 | 17.6 | **403** ❗ |
| /api/admin/region/editor-schools | 109904.3 | 7264.0 | 200 |
| /api/admin/region/editor-dataset?npsn=20233250 | 117170.0 | **9568.1** | 200 ← paling lama |

Navigation: responseEnd 17.1 · domContentLoadedEventEnd 111 · loadEventEnd 141.2. Paint: FP = FCP = 172. `longtask`: kosong.

### Skenario B (reload) kabupaten
TIDAK DIKERJAKAN secara terpisah (anggaran iterasi habis). Untuk kecamatan sudah terbukti reload mendarat di modul
PENGATURAN, bukan BKU.

### Screenshot
`admin-kabupaten-subang__boot-0300ms.png` = keadaan kosong yang sama (identitas "-", SALDO 0, PENERIMAAN 0,
"Belum ada file PDF", tabel "0 baris", "Menampilkan 1 - 0 dari 0 baris", judul "Data BKU SD NEGERI SIDAMEKAR").
`-1000ms.png`, `-3000ms.png`, `-6000ms.png` = sudah normal (436 baris).

---

## 3. Akun SEKOLAH (pembanding)
TIDAK DIKERJAKAN. Alasan: Chrome autofill hanya memuat dua kredensial admin
(`kec.purwadadi@domain.com` dan `kab.subang@domain.com`); kredensial akun sekolah tidak tersedia untuk dipilih,
dan tugas melarang mencari kata sandi di berkas proyek. Jadi pembanding akun sekolah tidak bisa dibuat.

---

## 4. TEMUAN UTAMA (kontra terhadap sebagian dugaan awal)
1. **Keadaan kosong/tata letak sekolah MEMANG terlihat pengguna** — bukan sekadar ada di DOM — dan bertahan lama:
   10.760,5 ms (kecamatan) dan 17.008,0 ms (kabupaten) sejak shell tampil sampai mode ringkas terpasang.
2. **Mode ringkas TIDAK diterapkan lebih dulu di `renderEditor()` awal.** Terbukti empiris: `regional-editor-compact`
   baru terpasang BERSAMAAN dengan masuknya data (tMs 56900.6 / 126905.3), bukan setelah `/api/settings`.
   `/api/settings` selalu **403** untuk admin, jadi boot admin kemungkinan tidak melewati jalur school-mode itu.
3. Yang ditunggu selama layar kosong: **`/api/admin/region/editor-schools` lalu
   `/api/admin/region/editor-dataset?npsn=…`** (dan untuk kabupaten juga `/api/auth/login` 2,85 s + `/api/admin/periods` 844 ms).
4. Tidak ada spinner indikator pada fase ini; satu-satunya penanda adalah teks `#empty-note`
   "Belum ada data. Upload file PDF untuk memetakan baris secara otomatis." — dan justru itu menyesatkan
   (pengguna disuruh mengunggah PDF padahal aplikasi sedang menunggu API).
5. **Reload ≠ login**: pada reload admin mendarat di modul PENGATURAN (`admin-account`), mode ringkas tidak pernah
   terpasang; pada login admin mendarat di BKU dengan tata letak sekolah yang tampil ~11–17 detik.
