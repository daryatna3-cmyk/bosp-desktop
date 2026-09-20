# RAW MEASUREMENTS — UI17 / Nomor 14 (REVISI 4)

Tanggal: 2026-09-18 (Asia/Jakarta)
Aplikasi: http://localhost:3000/ (dibuka di tab baru; server TIDAK dijalankan/dimatikan/di-restart)
Berkas: `D:\tes\docs\tests\evidence\ui17-nomor14-2026-09-18\RAW-MEASUREMENTS-REVISI4.md`

## 0. SESI / LABEL PERAN

- Cara masuk: **hanya KLIK tombol "Masuk"** (kolom username/password sudah terisi oleh sesi yang disiapkan pemilik). Tidak ada kredensial yang diketik, tidak ada berkas kredensial yang dibaca, tidak ada email/sandi yang dicatat.
- **Label peran yang tampil di bilah atas: `SD NEGERI BALEWINAYA` — NPSN 20232585, Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat** (akun sekolah).
  - Bilah atas: "Kertas Kerja 2026 Semester I / SD NEGERI BALEWINAYA"
  - Menu akun: "SD NEGERI BALEWINAYA" (peran = akun sekolah, bukan "ADMIN KECAMATAN/Purwadadi")
  - Kartu identitas: "KABUPATEN / KOTA: Subang", "SUMBER DANA: BOSP Reguler"
- Viewport default sesi ini: 1920 × 945, dpr 1. Modul default saat boot: `body[data-module="bku"]` (dipulihkan dari `localStorage` `bosp-last-module-v1:*`).

### Catatan metodologi (penting untuk menafsirkan angka)

1. Tab baru yang saya buka sendiri **ditutup oleh lingkungan di tengah sesi** (dua kali). Pengukuran dilanjutkan pada satu-satunya tab agen yang tersisa (`tab-vtab-58414008`, sudah login sebagai akun sekolah di atas). Tab milik pemilik tidak pernah dinavigasi/di-reload.
2. **Iframe tidak bisa dipakai** sebagai "viewport palsu": `http://localhost:3000/` menolak dimuat di dalam iframe (`ERR_CONNECTION_REFUSED`), sementara `fetch()` ke URL yang sama berhasil (200). Karena itu semua pengukuran lebar pada TUGAS B dilakukan dengan **resize viewport asli**.
3. **Latensi panggilan alat** setelah navigasi/reload terukur ≈ 0,4–6 detik, sehingga "screenshot tepat pada 300 ms / 1 s / 3 s" tidak bisa dijamin dari sisi alat. Solusi yang dipakai: sebuah *recorder* yang dijalankan dari tab pengendali memantau `#school-info` (dan elemen lain) di tab target **setiap 50 ms sejak t≈0**, dan sebuah overlay di dalam halaman target menuliskan `t=<ms>` (dihitung dari `performance.timeOrigin`) sehingga **setiap screenshot melabeli waktunya sendiri**. Untuk screenshot tambahan dipakai offset terkendali (`tunggu N ms` sebelum screenshot).
4. `t` = milidetik sejak awal navigasi (`Date.now() - performance.timeOrigin`). Semua angka waktu di bawah memakai basis ini.

---

## TUGAS A — KARTU IDENTITAS SAAT MEMUAT DATA (hard reload, modul BKU & BHP)

Kartu identitas = `#school-info` di dalam `.top-row` (induk langsung: `#panel-editor`).
Terlihat/tidaknya ditentukan oleh `getComputedStyle('.top-row').display` (bukan `hidden`).

### A-1. Kronologi run #1 (hard reload, modul BKU, pencatatan 50 ms, hanya perubahan)

| t (ms) | readyState | .top-row | #school-info | isi teks kartu | bodyLen |
|---|---|---|---|---|---|
| 62 | loading | flex | **TIDAK** | `-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-` (masih tanda hubung) | 501 |
| 210 | interactive | flex | **TIDAK** | `-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-` (tanda hubung) | 596 |
| 251 | complete | flex | **TAMPIL** | `-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-` (**terlihat, seluruhnya tanda hubung**) | 598 |
| 2705 | complete | flex | **TAMPIL** | `SD NEGERI BALEWINAYA NPSN: 20232585 Kec. Purwadadi Kab. Subang, Prov. Jawa Barat KABUPATEN / KOTA Subang SUMBER DANA BOSP Reguler` (**terisi**) | 42457 |

API pada run ini (resource timing, ms sejak awal navigasi):
`/api/auth/google-status` 89→102 · `/api/auth/me` 118→147 · **`/api/school/editor-dataset` 155→1868 (durasi 1713 ms)** · `/api/settings` 1873→1876.
Navigation timing: ttfb 11 ms · DOMContentLoaded 108 ms · load 279 ms.

### A-2. Kronologi run #2 (hard reload, modul BKU, pencatatan 50 ms, semua polling)

Catatan: buffer recorder dibatasi 400 sampel terakhir (≈20 s), sehingga sampel paling awal (t<746 ms) tergeser keluar; keadaan awal tetap terverifikasi lewat run #1 dan lewat screenshot.

| t (ms) | readyState | .top-row | #school-info | isi teks kartu | bodyLen |
|---|---|---|---|---|---|
| 746 | complete | flex | **TAMPIL** | `- NPSN: - - - KABUPATEN / KOTA - SUMBER DANA -` (**terlihat, tanda hubung**) | 552 |
| 2043 | complete | flex | **TAMPIL** | `SD NEGERI BALEWINAYA NPSN: 20232585 Kec. Purwadadi Kab. Subang, Prov. Jawa Barat KABUPATEN / KOTA Subang SUMBER DANA BOSP Reguler` (**terisi**) | 42413 |

API run ini: `/api/auth/google-status` 120→141 · `/api/auth/me` 157→212 · **`/api/school/editor-dataset` 223→1901 (durasi 1678 ms)** · `/api/settings` 1906→1911.
Navigation timing: DOMContentLoaded 64 ms · load 273 ms.

### A-3. Verifikasi visual (screenshot, label waktu dibaca dari overlay di dalam gambar)

| Berkas | t terbaca di overlay | topRow | si (kartu) | Isi kartu | Fase |
|---|---|---|---|---|---|
| `sekolah-load-234ms-login-phase.png` | t=234 ms | flex | TIDAK | `[- \| NPSN -]` | Layar **login** ("Selamat Datang") masih tampil |
| `sekolah-load-486ms-dash-phase.png` | t=486 ms | flex | **TAMPIL** | `[- \| NPSN -]`, KABUPATEN/KOTA `-`, SUMBER DANA kosong, SALDO 0, PENERIMAAN 0, "Belum ada file PDF / Unggah file PDF BKU atau BHP" | **Kartu tampil, tanda hubung** |
| `sekolah-load-300ms.png` | t=796 ms | flex | **TAMPIL** | `[- \| NPSN -]` + KABUPATEN/KOTA `-` + SUMBER DANA kosong | **Kartu tampil, tanda hubung** |
| `sekolah-load-1s.png` | t=939 ms | flex | **TAMPIL** | `[- \| NPSN -]` + KABUPATEN/KOTA `-` + SUMBER DANA kosong | **Kartu tampil, tanda hubung** |
| `sekolah-load-3s.png` | t=2430 ms | flex | **TAMPIL** | terisi penuh (sekolah, NPSN, Kec./Kab., Subang, BOSP Reguler, SALDO 14.714.000, PENERIMAAN 65.550.000, "SDN BALEWINAYA BHP.pdf — 309 baris PDF telah diimpor ke tabel") | **Sudah terisi** |
| `sekolah-load-selesai.png` | t=1769 ms (label overlay tertinggal satu frame; log polling run ini mencatat pengisian pada t≈2043 ms) | flex | **TAMPIL** | terisi penuh + tabel 309 baris | **Selesai / terisi** |

### A-4. Kesimpulan TUGAS A

- Urutan fase (konsisten pada kedua run, modul BKU): **layar login (t < ≈250 ms) → shell aplikasi + kartu identitas TAMPIL dengan tanda hubung (t≈250 ms) → kartu terisi setelah `/api/school/editor-dataset` selesai (t≈2,0–2,7 s)**.
- **Lama kartu tampil bertanda hubung:** mulai **t≈251 ms** (saat `.top-row` menjadi `display:flex` dan `#school-info` punya tinggi > 0) sampai terisi:
  - run #1 → **≈2,45 s** (251 ms → 2705 ms)
  - run #2 → **≈1,79 s** (≈250 ms → 2043 ms; diukur dari awal kartu tampil, respons dataset berakhir 1901 ms)
  - Jadi **± 1,8–2,5 detik** — durasi ini mengikuti lama permintaan `/api/school/editor-dataset` (1,68–1,71 s pada dua run ini).
- **Kapan tepatnya terisi:** pada run #2 pengisian pertama terekam **t = 2043 ms**, yaitu **≈142 ms setelah** respons dataset berakhir (1901 ms). Pada run #1 pengisian terekam **t = 2705 ms** (respons dataset berakhir 1868 ms; resolusi pencatatan 50 ms).
- **Total waktu boot:** DOMContentLoaded 64–108 ms; event `load` 273–279 ms; **aplikasi siap dengan data (kartu + tabel) ≈2,0–2,7 s**.
- Kartu **tidak pernah** tampil kosong-tanpa-tanda-hubung: sebelum data ada isinya selalu rangkaian `-` (`NPSN: -`, `Kec. -`, alamat kosong, `KABUPATEN / KOTA -`, `SUMBER DANA -`).
- Pola konsisten pada pengulangan: **ya** (dua run independen + tiga screenshot pada tiga run berbeda menunjukkan fase tanda hubung yang sama).
- Modul BHP: kartu identitas yang sama (`#school-info` / `.top-row`) dipakai bersama; pada sesi akun sekolah ini `.top-row` `display:flex` dan `#school-info` terisi (`SD NEGERI BALEWINAYA`, NPSN 20232585, Kec. Purwadadi, Kab. Subang) baik pada BKU maupun BHP, `#page-title` berubah menjadi `BARANG HABIS PAKAI (BHP)`. Perbedaan fase boot BKU vs BHP tidak terukur terpisah: setelah boot modul sudah aktif dan data sekolah sudah termuat pada kedua modul (keduanya membaca `#panel-editor` yang sama), sehingga kronologi tanda hubung→terisi di atas berlaku untuk keduanya; **waktu boot khusus BHP = tidak diukur** (tidak ada boot ulang terpisah saat berpindah modul).
---

## TUGAS B — UKUR BARIS JUDUL (modul BKU & BHP) PADA 10 LEBAR VIEWPORT

Metode: viewport asli di-resize per lebar (lebar × tinggi 900), lalu diukur pada **kedua modul** dalam satu langkah (BKU diukur, modul BHP di-klik, diukur, lalu kembali ke BKU). Semua rect dalam px, koordinat viewport.

| Viewport | Modul | `#page-title` x,y,w,h | Judul 2 baris? | `#editor-import-slot` offsetW × offsetH, rect (x,y,w,h) | Slot nempel tepi kanan `.editor-head-row`? (gap) | Judul & kotak berdampingan? | Judul ∩ kotak (luas irisan) | `.editor-head-row` flexWrap / direction / tinggi | row clientW / scrollW | kelas `#panel-editor` | doc scrollW / clientW |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1920 | BKU | 308, 92, **247 × 26** | tidak | 520 × **0**, (1372,115,520,0) | ya (gap 0) | ya (satu baris, `sameRow`) | 0 (slot h=0) | wrap / row / **45** | 1584 / 1584 | `panel active` | 1920 / 1920 |
| 1920 | BHP | 308, 92, **287 × 26** | tidak | 520 × **0**, (1372,115,520,0) | ya (gap 0) | ya | 0 | wrap / row / 45 | 1584 / 1584 | `panel active` | 1920 / 1920 |
| 1440 | BKU | 308, 92, **247 × 26** | tidak | 520 × **0**, (892,115,520,0) | ya (gap 0) | ya | 0 | wrap / row / 45 | 1104 / 1104 | `panel active` | 1440 / 1440 |
| 1440 | BHP | 308, 92, **287 × 26** | tidak | 520 × **0**, (892,115,520,0) | ya (gap 0) | ya | 0 | wrap / row / 45 | 1104 / 1104 | `panel active` | 1440 / 1440 |
| 1200 | BKU | 300, 86, **247 × 26** | tidak | 520 × **0**, (660,109,520,0) | ya (gap 0) | ya | 0 | wrap / row / 45 | 880 / 880 | `panel active` | 1200 / 1200 |
| 1200 | BHP | 300, 86, **287 × 26** | tidak | 520 × **0**, (660,109,520,0) | ya (gap 0) | ya | 0 | wrap / row / 45 | 880 / 880 | `panel active` | 1200 / 1200 |
| **1100** | BKU | 300, 86, **247 × 26** | tidak | 520 × **0**, (300,149,520,0) | **TIDAK (gap 260)** | **tidak — slot turun ke barisnya sendiri** | 0 | wrap / row / **63** | 780 / 780 | `panel active` | 1100 / 1100 |
| 1100 | BHP | 300, 86, **287 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 260) | tidak — turun | 0 | wrap / row / 63 | 780 / 780 | `panel active` | 1100 / 1100 |
| 1024 | BKU | 300, 86, **247 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 184) | tidak — turun | 0 | wrap / row / 63 | 704 / 704 | `panel active` | 1024 / 1024 |
| 1024 | BHP | 300, 86, **287 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 184) | tidak — turun | 0 | wrap / row / 63 | 704 / 704 | `panel active` | 1024 / 1024 |
| 960 | BKU | 300, 86, **247 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 120) | tidak — turun | 0 | wrap / row / 63 | 640 / 640 | `panel active` | 960 / 960 |
| 960 | BHP | 300, 86, **287 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 120) | tidak — turun | 0 | wrap / row / 63 | 640 / 640 | `panel active` | 960 / 960 |
| 901 | BKU | 300, 86, **247 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 61) | tidak — turun | 0 | wrap / row / 63 | 581 / 581 | `panel active` | 901 / 901 |
| 901 | BHP | 300, 86, **287 × 26** | tidak | 520 × **0**, (300,149,520,0) | TIDAK (gap 61) | tidak — turun | 0 | wrap / row / 63 | 581 / 581 | `panel active` | 901 / 901 |
| 800 | BKU | 80, 84, **247 × 26** | tidak | **704 × 0**, (80,147,704,0) | ya (gap 0, kini selebar baris) | tidak — baris jadi kolom | 0 | wrap / **column** / **63** | 704 / 704 | `panel active` | 800 / 800 |
| 800 | BHP | 80, 84, **287 × 26** | tidak | 704 × **0**, (80,147,704,0) | ya (gap 0) | tidak — kolom | 0 | wrap / column / 63 | 704 / 704 | `panel active` | 800 / 800 |
| 600 | BKU | 12, 138, **202 × 21** | tidak | **576 × 0**, (12,196,576,0) | ya (gap 0) | tidak — kolom | 0 | wrap / **column** / **58** | 576 / 576 | `panel active` | 600 / 600 |
| 600 | BHP | 12, 138, **235 × 21** | tidak | 576 × **0**, (12,196,576,0) | ya (gap 0) | tidak — kolom | 0 | wrap / column / 58 | 576 / 576 | `panel active` | 600 / 600 |
| 375 | BKU | 12, 184, **202 × 21** | tidak | **351 × 0**, (12,242,351,0) | ya (gap 0) | tidak — kolom | 0 | wrap / **column** / **58** | 351 / 351 | `panel active` | 375 / 375 |
| 375 | BHP | 12, 184, **235 × 21** | tidak | 351 × **0**, (12,242,351,0) | ya (gap 0) | tidak — kolom | 0 | wrap / column / 58 | 351 / 351 | `panel active` | 375 / 375 |

Properti slot (computed): pada ≥901 px → `flex: 0 1 520px; flex-basis: 520px; min-width: 360px; width: 520px`; pada ≤900 px (mis. 800) → `flex: 0 1 auto; flex-basis: auto; min-width: 0px`; pada ≤600 px → `flex: 0 1 100%; flex-basis: 100%; min-width: 0px`. `display:block` sepanjang waktu.

### Jawaban langsung TUGAS B

1. **Judul dua baris / terhimpit (h > 40 px): TIDAK ADA** pada satu pun dari 10 lebar. Tinggi `#page-title` selalu **26 px** (≥901 px) atau **21 px** (≤600 px) → selalu satu baris.
2. **Kapan kotak turun ke barisnya sendiri:** pada **≤1100 px** slot sudah turun (1100 → gap 260; 1024 → 184; 960 → 120; 901 → 61; semuanya `sameRow = false`, tinggi baris naik 45 → 63 px). Pada **1200 px ke atas** slot masih sebaris dengan judul **dan** menempel tepat di tepi kanan `.editor-head-row` (gap 0). Ambang peralihan ada di antara 1200 dan 1100 px (baris 880 px: 342 (copy judul) + 18 (gap) + 520 (slot) = 880 → masih pas; di 780 px tidak muat lagi).
3. **Berdampingan atau turun:** ≥1200 px berdampingan (satu baris); ≤1100 px turun.
4. **Irisan rect judul × rect kotak: 0 px² di semua lebar** — karena slot selalu **tinggi 0** (kosong). Jadi tidak pernah ada overlap.
5. **`flex-wrap` `.editor-head-row` = `wrap` di semua 10 lebar** (bahkan saat `flex-direction` menjadi `column` ≤900 px — media query hanya mengubah direction/align-items).
6. **`#panel-editor` selalu `class="panel active"`** (tanpa `regional-editor-compact` pada sesi akun sekolah ini).
7. **`scrollWidth` vs `clientWidth`: identik di semua lebar** — baris (mis. 1584/1584, 780/780, 351/351), `#panel-editor` (mis. 1584/1584), dan `document.documentElement` (mis. 1920/1920) → tidak ada overflow horizontal.
8. **Tinggi `.editor-head-row`: 45 px** (1920–1200), **63 px** (1100, 1024, 960, 901, 800), **58 px** (600, 375).
9. **Kotak unggah PDF: `#editor-import-slot` pada sesi ini SELALU KOSONG** (`offsetWidth 520 / offsetHeight 0`, `childCount 0`) — jadi **kotak unggah PDF tidak berada di dalam `#editor-import-slot`** dan tidak bisa "terlihat" di sana. Keberadaan sebenarnya kotak PDF (`.import-box`, berisi `#import-file`, `#import-hint`, `#btn-upload` "Ganti PDF"):
   - **Fase sebelum data (tanda hubung):** blok selebar konten di bawah kartu identitas — `.import-box`/`.import-info` rect **(385, 361, 1388 × 32)**, `#import-file` (385,361,1388×16) teks "Belum ada file PDF", `#import-hint` (385,379,1388×14) teks "Unggah file PDF BKU atau BHP", tombol "Ganti PDF" (1785,362,90×30). **`inSlot=false`, `inHeadRow=false`.**
   - **Fase setelah data:** `.import-box` pindah ke kolom kanan di bawah kartu SALDO/PENERIMAAN — rect **(1502, 251, 390 × 72)**, `#import-file` (1579,264,194×16) teks "SDN BALEWINAYA BHP.pdf", `#import-hint` (1579,282,194×28) teks "309 baris PDF telah diimpor ke tabel", tombol `#btn-upload` "Ganti PDF" (1785,272,90×30). **`inSlot=false`, `inHeadRow=false`.**
   → Karena itu pertanyaan "apakah kotak menempel tepi kanan `.editor-head-row` atau turun ke barisnya sendiri" dijawab untuk **wadahnya** (`#editor-import-slot`): menempel tepi kanan (gap 0) pada ≥1200 px, turun ke baris sendiri pada 1100–901 px, dan menjadi selebar baris (kolom) pada ≤900 px. **Posisi kotak PDF yang sebenarnya (`.import-box`) = tidak pernah di dalam slot; tidak diukur per-lebar** (hanya diukur pada 1920 px, dua fase).
10. **Tidak diukur:** perilaku `#editor-import-slot`/`.import-box` pada akun **kecamatan/regional** (sesi yang tersedia hanya akun sekolah), dan lebar `#page-title` bila judulnya berbeda (hanya dua judul diuji: "BUKU KAS UMUM (BKU)" 247/202 px dan "BARANG HABIS PAKAI (BHP)" 287/235 px).

---

## TUGAS C — STATUS BERKAS TEMPLATE

| | Nilai |
|---|---|
| Berkas | `D:\tes\template\current.xlsx` |
| mtime SEBELUM | `2026-09-08T23:48:13.5836933+07:00` (8.838.575 byte) |
| mtime SESUDAH | `2026-09-08T23:48:13.5836933+07:00` (8.838.575 byte) |
| Perubahan | **TIDAK BERUBAH** (mtime & ukuran identik) |

Tidak ada berkas yang diubah/dipulihkan. Satu-satunya operasi tulis adalah pembuatan berkas bukti (screenshot + .md + skrip probe) di folder evidence ini.

---

## BERKAS YANG DISIMPAN (sesi ini, revisi 4)

Screenshot fase muat: `sekolah-load-300ms.png`, `sekolah-load-1s.png`, `sekolah-load-3s.png`, `sekolah-load-selesai.png`
Screenshot pendukung (nama deskriptif, tidak menghapus berkas): `sekolah-load-234ms-login-phase.png`, `sekolah-load-486ms-dash-phase.png`
Screenshot per lebar: `sekolah-1920-r4.png`, `sekolah-1440-r4.png`, `sekolah-1200-r4.png`, `sekolah-1100-r4.png`, `sekolah-1024-r4.png`, `sekolah-960-r4.png`, `sekolah-901-r4.png`, `sekolah-800-r4.png`, `sekolah-600-r4.png`, `sekolah-375-r4.png`
Skrip pengukuran: `probe-a.js`, `probe-b.js`, `probe-d.js`, `openprobe.js`, `tabprobe.js`, `sweep.js`, `sweep2.js`
Laporan: `RAW-MEASUREMENTS-REVISI4.md` (berkas ini; berkas lama tidak dihapus)

---

## JSON MENTAH

Legenda kunci: `t`=ms sejak awal navigasi (`Date.now()-performance.timeOrigin`) · `rs`=document.readyState · `topRow`=getComputedStyle('.top-row').display · `si`=#school-info terlihat (offsetParent≠null && tinggi>0) · `slot`={offW,offH,rect} · `gapRight`=rect kanan `.editor-head-row` − rect kanan slot · `sameRow`=true bila rect judul & slot saling menumpuk secara vertikal · `interArea`=luas irisan rect judul×slot · `rowH`=tinggi `.editor-head-row` · `wrap`=flex-wrap · `dir`=flex-direction · `rowCW/rowSW`=clientWidth/scrollWidth baris · `docSW/docCW` · `pe`=class `#panel-editor`.

```json
{
  "session": {
    "app": "http://localhost:3000/",
    "login": "klik tombol Masuk saja (kredensial sudah terisi oleh sesi pemilik)",
    "roleLabel": "SD NEGERI BALEWINAYA — NPSN 20232585, Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat (akun sekolah)",
    "topbar": "Kertas Kerja 2026 Semester I / SD NEGERI BALEWINAYA",
    "viewportDefault": {"w": 1920, "h": 945, "dpr": 1},
    "bodyModuleSaatBoot": "bku"
  },

  "taskA": {
    "catatan": "pencatatan 50 ms dari tab pengendali; run#2 buffer 400 sampel terakhir sehingga t<746 ms tergeser",
    "run1_hardReload_BKU": {
      "samples": [
        {"t": 62, "rs": "loading", "topRow": "flex", "si": false, "siNama": "-", "siNpsn": "-", "siText": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "titleRect": {"w": 0, "h": 0}, "bodyLen": 501},
        {"t": 210, "rs": "interactive", "topRow": "flex", "si": false, "siNama": "-", "siText": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "bodyLen": 596},
        {"t": 251, "rs": "complete", "topRow": "flex", "si": true, "siNama": "-", "siNpsn": "-", "siText": "-NPSN: - -- KABUPATEN / KOTA- SUMBER DANA-", "bodyLen": 598},
        {"t": 2705, "rs": "complete", "topRow": "flex", "si": true, "siNama": "SD NEGERI BALEWINAYA", "siNpsn": "20232585", "siText": "SD NEGERI BALEWINAYA NPSN: 20232585 Kec. Purwadadi Kab. Subang, Prov. Jawa Barat KABUPATEN / KOTA Subang SUMBER DANA BOSP Reguler", "titleRect": {"x": 308, "y": 92, "w": 247, "h": 26}, "bodyLen": 42457}
      ],
      "api": [
        {"n": "/api/auth/google-status", "start": 89, "end": 102},
        {"n": "/api/auth/me", "start": 118, "end": 147},
        {"n": "/api/school/editor-dataset", "start": 155, "end": 1868, "dur": 1713},
        {"n": "/api/settings", "start": 1873, "end": 1876}
      ],
      "nav": {"ttfb": 11, "dom": 108, "load": 279},
      "dashPhase": {"startT": 251, "endT": 2705, "durMs": 2454}
    },
    "run2_hardReload_BKU": {
      "samples": [
        {"t": 746, "rs": "complete", "topRow": "flex", "si": true, "siNama": "-", "siNpsn": "-", "siText": "- NPSN: - - - KABUPATEN / KOTA - SUMBER DANA -", "bodyLen": 552},
        {"t": 2043, "rs": "complete", "topRow": "flex", "si": true, "siNama": "SD NEGERI BALEWINAYA", "siNpsn": "20232585", "siText": "SD NEGERI BALEWINAYA NPSN: 20232585 Kec. Purwadadi Kab. Subang, Prov. Jawa Barat KABUPATEN / KOTA Subang SUMBER DANA BOSP Reguler", "bodyLen": 42413}
      ],
      "api": [
        {"n": "/api/auth/google-status", "start": 120, "end": 141},
        {"n": "/api/auth/me", "start": 157, "end": 212},
        {"n": "/api/school/editor-dataset", "start": 223, "end": 1901, "dur": 1678},
        {"n": "/api/settings", "start": 1906, "end": 1911}
      ],
      "nav": {"dom": 64, "load": 273},
      "fillT": 2043,
      "fillDelayAfterApiEndMs": 142
    },
    "screenshots": [
      {"file": "sekolah-load-234ms-login-phase.png", "overlayT": 234, "fase": "layar login", "si": false},
      {"file": "sekolah-load-486ms-dash-phase.png", "overlayT": 486, "fase": "kartu tampil, tanda hubung", "si": true, "teks": "- / NPSN: - / KABUPATEN-KOTA: - / SUMBER DANA kosong / SALDO 0 / PENERIMAAN 0 / 'Belum ada file PDF — Unggah file PDF BKU atau BHP'"},
      {"file": "sekolah-load-300ms.png", "overlayT": 796, "fase": "kartu tampil, tanda hubung", "si": true},
      {"file": "sekolah-load-1s.png", "overlayT": 939, "fase": "kartu tampil, tanda hubung", "si": true},
      {"file": "sekolah-load-3s.png", "overlayT": 2430, "fase": "sudah terisi", "si": true},
      {"file": "sekolah-load-selesai.png", "overlayT": 1769, "catatan": "label overlay tertinggal satu frame; log polling run ini mencatat pengisian pada t≈2043 ms", "fase": "selesai / terisi + tabel 309 baris", "si": true}
    ],
    "kesimpulan": "Kartu identitas TAMPIL dengan tanda hubung mulai t≈251 ms; terisi pada t≈2043 ms (run#2) dan t≈2705 ms (run#1) setelah /api/school/editor-dataset selesai (1901/1868 ms). Lama tanda hubung ±1,8–2,5 s; total boot sampai data siap ≈2,0–2,7 s (event load 273–279 ms).",
    "bhp": {"status": "tidak diukur terpisah (tidak ada boot ulang terpisah saat berpindah modul); kartu #school-info/.top-row identik dan sudah terisi pada modul BHP"}
  },

  "taskB": {
    "method": "resize viewport asli (lebar × 900), ukur BKU lalu klik modul BHP lalu ukur lagi; rect dalam px viewport",
    "widths": [
      {"vw": 1920, "bku": {"title": [308,92,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [1372,115,520,0], "kids": 0}, "gapRight": 0, "sameRow": true, "interArea": 0, "rowH": 45, "wrap": "wrap", "dir": "row", "rowCW": 1584, "rowSW": 1584, "pe": "panel active", "docSW": 1920, "docCW": 1920, "panelCW": 1584, "panelSW": 1584, "slotFlex": "0 1 520px", "slotMinW": "360px"},
                   "bhp": {"title": [308,92,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [1372,115,520,0], "kids": 0}, "gapRight": 0, "sameRow": true, "interArea": 0, "rowH": 45, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 1440, "bku": {"title": [308,92,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [892,115,520,0], "kids": 0}, "gapRight": 0, "sameRow": true, "interArea": 0, "rowH": 45, "wrap": "wrap", "dir": "row", "rowCW": 1104, "rowSW": 1104, "pe": "panel active", "docSW": 1440, "docCW": 1440, "panelCW": 1104, "panelSW": 1104, "slotFlex": "0 1 520px", "slotMinW": "360px"},
                   "bhp": {"title": [308,92,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [892,115,520,0]}, "gapRight": 0, "sameRow": true, "rowH": 45, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 1200, "bku": {"title": [300,86,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [660,109,520,0], "kids": 0}, "gapRight": 0, "sameRow": true, "interArea": 0, "rowH": 45, "wrap": "wrap", "dir": "row", "rowCW": 880, "rowSW": 880, "pe": "panel active", "docSW": 1200, "docCW": 1200, "panelCW": 880, "panelSW": 880},
                   "bhp": {"title": [300,86,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [660,109,520,0]}, "gapRight": 0, "sameRow": true, "rowH": 45, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 1100, "bku": {"title": [300,86,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0], "kids": 0}, "gapRight": 260, "sameRow": false, "interArea": 0, "rowH": 63, "wrap": "wrap", "dir": "row", "rowCW": 780, "rowSW": 780, "pe": "panel active", "docSW": 1100, "docCW": 1100, "panelCW": 780, "panelSW": 780},
                   "bhp": {"title": [300,86,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0]}, "gapRight": 260, "sameRow": false, "rowH": 63, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 1024, "bku": {"title": [300,86,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0], "kids": 0}, "gapRight": 184, "sameRow": false, "interArea": 0, "rowH": 63, "wrap": "wrap", "dir": "row", "rowCW": 704, "rowSW": 704, "pe": "panel active", "docSW": 1024, "docCW": 1024, "panelCW": 704, "panelSW": 704},
                   "bhp": {"title": [300,86,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0]}, "gapRight": 184, "sameRow": false, "rowH": 63, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 960, "bku": {"title": [300,86,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0], "kids": 0}, "gapRight": 120, "sameRow": false, "interArea": 0, "rowH": 63, "wrap": "wrap", "dir": "row", "rowCW": 640, "rowSW": 640, "pe": "panel active", "docSW": 960, "docCW": 960, "panelCW": 640, "panelSW": 640},
                   "bhp": {"title": [300,86,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0]}, "gapRight": 120, "sameRow": false, "rowH": 63, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 901, "bku": {"title": [300,86,247,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0], "kids": 0}, "gapRight": 61, "sameRow": false, "interArea": 0, "rowH": 63, "wrap": "wrap", "dir": "row", "rowCW": 581, "rowSW": 581, "pe": "panel active", "docSW": 901, "docCW": 901, "panelCW": 581, "panelSW": 581},
                   "bhp": {"title": [300,86,287,26], "titleLines": 1, "slot": {"offW": 520, "offH": 0, "rect": [300,149,520,0]}, "gapRight": 61, "sameRow": false, "rowH": 63, "wrap": "wrap", "dir": "row", "pe": "panel active"}},
      {"vw": 800, "bku": {"title": [80,84,247,26], "titleLines": 1, "slot": {"offW": 704, "offH": 0, "rect": [80,147,704,0], "kids": 0}, "gapRight": 0, "sameRow": false, "interArea": 0, "rowH": 63, "wrap": "wrap", "dir": "column", "alignItems": "stretch", "rowCW": 704, "rowSW": 704, "pe": "panel active", "docSW": 800, "docCW": 800, "panelCW": 704, "panelSW": 704, "slotFlex": "0 1 auto", "slotMinW": "0px"},
                   "bhp": {"title": [80,84,287,26], "titleLines": 1, "slot": {"offW": 704, "offH": 0, "rect": [80,147,704,0]}, "gapRight": 0, "sameRow": false, "rowH": 63, "wrap": "wrap", "dir": "column", "pe": "panel active"}},
      {"vw": 600, "bku": {"title": [12,138,202,21], "titleLines": 1, "slot": {"offW": 576, "offH": 0, "rect": [12,196,576,0], "kids": 0}, "gapRight": 0, "sameRow": false, "interArea": 0, "rowH": 58, "wrap": "wrap", "dir": "column", "alignItems": "stretch", "rowCW": 576, "rowSW": 576, "pe": "panel active", "docSW": 600, "docCW": 600, "panelCW": 576, "panelSW": 576, "slotFlex": "0 1 100%", "slotMinW": "0px"},
                   "bhp": {"title": [12,138,235,21], "titleLines": 1, "slot": {"offW": 576, "offH": 0, "rect": [12,196,576,0]}, "gapRight": 0, "sameRow": false, "rowH": 58, "wrap": "wrap", "dir": "column", "pe": "panel active"}},
      {"vw": 375, "bku": {"title": [12,184,202,21], "titleLines": 1, "slot": {"offW": 351, "offH": 0, "rect": [12,242,351,0], "kids": 0}, "gapRight": 0, "sameRow": false, "interArea": 0, "rowH": 58, "wrap": "wrap", "dir": "column", "alignItems": "stretch", "rowCW": 351, "rowSW": 351, "pe": "panel active", "docSW": 375, "docCW": 375, "panelCW": 351, "panelSW": 351, "slotFlex": "0 1 100%", "slotMinW": "0px"},
                   "bhp": {"title": [12,184,235,21], "titleLines": 1, "slot": {"offW": 351, "offH": 0, "rect": [12,242,351,0]}, "gapRight": 0, "sameRow": false, "rowH": 58, "wrap": "wrap", "dir": "column", "pe": "panel active"}}
    ],
    "kotakUnggahPDF": {
      "diDalamEditorImportSlot": false,
      "slotSelaluKosong": {"offW": 520, "offH": 0, "childCount": 0},
      "faseSebelumData": {"importBox": [385,361,1388,32], "importFile": {"rect": [385,361,1388,16], "text": "Belum ada file PDF"}, "importHint": {"rect": [385,379,1388,14], "text": "Unggah file PDF BKU atau BHP"}, "btnGanti": {"rect": [1785,362,90,30]}, "inSlot": false, "inHeadRow": false, "ukurPadaVw": 1920, "ukurPadaT": 891},
      "faseSetelahData": {"importBox": [1502,251,390,72], "importFile": {"rect": [1579,264,194,16], "text": "SDN BALEWINAYA BHP.pdf"}, "importHint": {"rect": [1579,282,194,28], "text": "309 baris PDF telah diimpor ke tabel"}, "btnGanti": {"id": "btn-upload", "rect": [1785,272,90,30], "text": "Ganti PDF"}, "inSlot": false, "inHeadRow": false, "ukurPadaVw": 1920, "ukurPadaT": 5442}
    },
    "mediaQueryRelevan": [
      "@media (max-width:900px) { .editor-head-row { align-items: stretch; flex-direction: column } #editor-import-slot { min-width:0; flex-basis:auto } }",
      "@media (max-width:600px) { .app-shell { flex-direction: column } ... }"
    ]
  },

  "taskC": {
    "file": "D:\\tes\\template\\current.xlsx",
    "mtimeBefore": "2026-09-08T23:48:13.5836933+07:00",
    "mtimeAfter": "2026-09-08T23:48:13.5836933+07:00",
    "sizeBefore": 8838575,
    "sizeAfter": 8838575,
    "changed": false
  }
}
```
