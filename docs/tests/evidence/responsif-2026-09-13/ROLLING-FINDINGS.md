# Rolling Findings — Verifikasi Tata Letak Responsif (localhost:3000)

Updated: 2026-09-13 · Tab: `tab-vtab-58411422` (user Chrome, built-in disabled per user override)

## Scope
Measure layout while shrinking viewport width gradually, for account SEKOLAH then ADMIN.
Report: screenshots per account/tab/width, per-width observations, breakpoint where layout breaks,
and the firm answer about SALDO & PENERIMAAN cards on ADMIN BKU/BHP at 1920 & 1400.

## Environment notes
- Built-in browser disabled → used user's Chrome per explicit user override.
- Server verified alive by user (GET / → 200, ~53,090 bytes). No server restart attempted.
- Measurement harness: `window.__M()` installed in page; auto-records on every `resize` into `window.__rec`.
  Fields: iw, ovX (documentElement.scrollWidth - innerWidth), docH, tab, c1/c2 (cards), si (#school-info),
  ib (#import-box), pe (panel-editor), kids (panel-editor children boxes), trunc (text truncation list).
- Viewport height fixed at 1000 px for all steps (except initial 1080).

## Completed

### SEKOLAH (sdn_koranji@gmail.com)
- Logged in successfully. Data auto-loaded. Tab BKU active by default.
- **BKU — 18 widths done** (1920,1700,1500,1400,1280,1200,1100,1024,960,900,860,800,760,700,640,600,480,375).
  - All 18 screenshots saved as `sekolah__bku__<width>.png`.
  - Numeric data: `sekolah__bku__measure.json`.
- **BHP — 7 widths done** (1920,1280,1024,900,760,600,375).
  - All 7 screenshots saved as `sekolah__bhp__<width>.png`.
  - Numeric data: `sekolah__bhp__measure.json`.
  - BHP cards are labelled JUMLAH PDF / REALISASI TOTAL (not SALDO/PENERIMAAN).

### Key SEKOLAH numbers (cards always `shown:true`, `ovX:0` at every width)
| w | c1 w | c2 w | c1 x | #school-info w | #import-box w |
|---|---|---|---|---|---|
|1920|189|189|1502|1176|390|
|1700|189|189|1282|956|390|
|1500|189|189|1082|756|390|
|1400|189|189|982|656|390|
|1280|189|189|862|536|390|
|1200|154|154|860|542|320|
|1100|384|384|300|780|780|
|1024|346|346|300|704|704|
|960|314|314|300|640|640|
|900|396|396|80|804|804|
|860|376|376|80|764|764|
|800|346|346|80|704|704|
|760|326|326|80|664|664|
|700|296|296|80|604|604|
|640|266|266|80|544|544|
|600|282|282|12|576|576|
|480|222|222|12|456|456|
|375|170|170|12|351|351|

Layout shape change: two-column top row (school-info left, cards+import right) for ≥1280;
collapses to a single stacked column (cards full width, then import-box) at ≤1100.
Sidebar collapses to icon-only at ≤900 (visual check). No horizontal overflow at any width.

## Remaining
1. Logout from SEKOLAH, login as ADMIN (kec.binong@domain.com).
2. ADMIN: select a school via `#regional-school-select` / `#editor-regional-school-select`.
3. ADMIN BKU: 18 widths (same list) + screenshots + measurements.
4. ADMIN BHP: 7 key widths + screenshots + measurements.
5. ADMIN RKAS: 1920 and 900 — verify #import-box still visible.
6. Write final report (tables, breakpoint, firm answer, comparison).

## Saved files so far
- `sekolah__bku__*.png` (18), `sekolah__bhp__*.png` (7)
- `sekolah__bku__measure.json`, `sekolah__bhp__measure.json`
- `BLOCKED__builtin-browser-disabled.md` (superseded)

## Blockers
None currently.


---

# RESUME SESSION 2 — AKUN ADMIN

## Keadaan awal yang ditemukan saat resume
- Tab lama tertutup (`tab-vtab-58411422` hilang). Tab baru: `tab-vtab-58411490`.
- Server hidup; app langsung terbuka TANPA layar login, tetapi sesi yang aktif adalah
  **`kec.purwadadi@domain.com · Purwadadi`** (ADMIN KECAMATAN lain), bukan `kec.binong@domain.com`.
- Saat pertama diperiksa, `#panel-admin-account` (PENGATURAN AKUN) yang aktif; panel editor/view tersembunyi.
  Setelah menekan nav **BKU**, editor tampil lagi.

## LANGKAH A — sekolah berdata
- Setelah BKU dibuka, editor ADMIN memuat data: **309 baris**.
- Sekolah terpilih: **SD NEGERI BALEWINAYA** (dari `#si-nama`).
- Catatan penting: pemilih sekolah `#editor-regional-school-select` TIDAK memunculkan saran.
  Endpoint yang dipanggil typeahead ini — **`/api/admin/region/editor-schools`** — MENGGANTUNG
  (tidak merespons; `AbortError` setelah 6 detik) untuk akun Purwadadi, sedangkan
  **`/api/admin/region/schools`** merespons normal (200, 43 sekolah).
  Untuk akun Binong (sesi sebelumnya) endpoint yang sama mengembalikan `{"schools":[]}` (kosong).
  Jadi pemilih sekolah admin tidak dapat dipakai untuk memilih sekolah; data sekolah muncul
  lewat mekanisme lain (editor memuat dataset sekolah pertama).

## LANGKAH B — DIAGNOSE KARTU (hasil apa adanya, tab BKU, iw=1920, 309 baris)
Nilai yang diminta, persis:

| Ekspresi | Hasil |
|---|---|
| `getComputedStyle(document.querySelector('.cards-row')).display` | **`none`** |
| `document.querySelector('.cards-row').parentElement.className` | **`""`** (kosong / tanpa kelas) |
| `document.querySelector('.cards-row').parentElement.parentElement.className` | **`"editor-head-row"`** |
| `document.querySelector('#panel-editor').classList.contains('regional-editor-compact')` | **`true`** |
| `getComputedStyle(document.querySelector('#school-info')).display` | **`grid`** |
| `getComputedStyle(document.querySelector('#import-box')).display` | **`none`** |
| `document.querySelector('#editor-import-slot').children.length` | **`2`** |
| kelas anak pertama `#editor-import-slot` | **`cards-row`** (tag `DIV`) |

Konteks tambahan:
- `#panel-editor` className = `"panel active regional-editor-compact"`
- `#editor-import-slot` display = `block`
- `#card-1` (SALDO) dan `#card-2` (PENERIMAAN) ada di DOM tetapi berukuran 0x0, `shown:false`,
  disembunyikan oleh leluhur `.cards-row` yang `display:none`.
- `#school-info` sendiri `display:grid` tetapi tidak terlihat karena leluhurnya `display:none`.
- `#import-box` `display:none` pada elemennya sendiri.
- Anak-anak `#panel-editor` yang visible hanya: `page-head` dan `table-card` (baris `.top-row` hilang).

**Kesimpulan LANGKAH B (apa adanya):** kartu hilang BUKAN karena lebar viewport, melainkan karena
mode ringkas regional aktif — `#panel-editor` memiliki kelas `regional-editor-compact`, dan pada mode itu
`.cards-row` (berisi `#card-1`/`#card-2`) beserta `#import-box` diberi `display:none`.
Kartu tetap tidak tampak meskipun dataset sekolah sudah berisi 309 baris.

---

# LAPORAN AKHIR — 2026-09-13

Analisis lanjutan atas seluruh bukti di folder ini sudah selesai dan ditulis berdiri sendiri di:

**`docs/arsip/AUDIT-RESPONSIF-2026-09-13.md`**

Ringkas hasil lanjutan (rincian + bukti angka + baris kode ada di dokumen itu):

- **F1 (tinggi)** — kartu SALDO & PENERIMAAN tidak pernah tampil untuk akun ADMIN BKU/BHP, di **semua** lebar
  375–1920 (`c1.w=0`, `c1.s=false` pada 17/17 rekaman). Sebab: `public/app.js:2033` memindahkan `.cards-row`
  ke `#editor-import-slot`, padahal `public/style.css:566` menyembunyikannya lewat selektor keturunan
  `#panel-editor.regional-editor-compact .cards-row` — dan slot itu tetap di dalam `#panel-editor`.
  Jadi commit `781b1af` belum menyelesaikan maksud pemilik.
- **F2 (tinggi)** — pada ≤900 px, `page-head` akun admin melar **589 px** (dari 123 px di 960 px) sehingga
  `table-card` menyusut 593 → **129 px** (800–900) dan → **0 px** di 760/700/640, sementara `docH` tetap 1000
  sehingga tabel **tidak bisa di-scroll**. Sebab: `public/style.css:569` (`flex: 0 1 520px`, 2 id + 1 kelas)
  mengalahkan `public/style.css:573` (`flex-basis: auto`, di dalam `@media max-width:900px`, 1 id);
  saat `.editor-head-row` jadi `flex-direction: column` (`style.css:572`), `flex-basis` itu menjadi TINGGI.
  Bukti aritmetika: 520 + 18 + 51 = **589** (sama dengan nilai terukur).
- **F3 (sedang)** — kartu identitas sekolah di akun admin justru **muncul** di ≤1100 px dan **hilang** di ≥1201 px
  (kebalikan dari yang dikehendaki), karena `.top-row { display: grid/flex !important }` di
  `style.css:4451-4457`, `4587-4592`, `4494-4499`, `4613-4616`, `4756` mengalahkan `style.css:567` (tanpa `!important`).
- **F5** — akun SEKOLAH **tidak ada kerusakan**: 18/18 lebar BKU dan 7/7 lebar BHP, kartu selalu tampil,
  `ovX=0` di semua lebar.
- Semua perbaikan F1–F3 **wajib membuka kunci `public/style.css`** (zona beku seluruh-berkas) — perbaikan
  dari `app.js` saja tidak cukup tanpa melanggar aturan "jangan tambah properti tata letak inline".

**CELAH SCOPE YANG DITEMUKAN PEMILIK (2026-09-13, setelah laporan ditulis).** Audit ini ternyata
**tidak pernah mencakup dua hal**, dan itu kelalaian di scope tertulis — bukan langkah yang terlewat:

1. **Sidebar pada lebar kecil.** Scope task 69 tidak pernah menyebut sidebar; `ROLLING-FINDINGS` hanya
   mencatat satu baris tanpa angka ("Sidebar collapses to icon-only at ≤900 (visual check)").
2. **Seluruh tab selain BKU/BHP/RKAS** (PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON,
   SPTJM, UNDUH, PENGATURAN, PENGATURAN AKUN, modal RIWAYAT). Daftar "Remaining" di sesi ini pun tidak
   pernah memuatnya.

Satu-satunya butir soal ponsel di seluruh dokumen proyek — `docs/CHECKLIST-RILIS.md:206`
("Uji dari **telepon** — banyak sekolah akan memakai ponsel") — masih **belum dicentang** dan tanpa kriteria.

Empat temuan sidebar (**G1–G4**) sudah bisa dibuktikan **dari kode tanpa browser**, jadi sudah ditulis
di `docs/arsip/AUDIT-RESPONSIF-2026-09-13.md` **§11** bersama peta cakupan tab × lebar dan daftar ukur yang
siap dijalankan. Yang paling tajam: mulai ≤900 px label menu hilang (`style.css:1700`, `1702`) sementara
**tidak satu pun** dari 13 tombol menu punya atribut `title` (`index.html:309-323`) — dan RKAS serta
LAM BA REKON memakai simbol ikon yang **sama persis** (`#i-file`, `index.html:18`), sehingga keduanya
tak bisa dibedakan saat label disembunyikan.

**CATATAN PENTING — mana yang masih kosong.** Analisis di atas dihitung dari berkas angka yang sudah
ada di folder ini, bukan dari pengukuran baru di browser. Yang **belum** diukur: ADMIN BHP 5 lebar (1280, 1024, 900, 760, 600, 375) dan tanpa data angka sama sekali;
ADMIN RKAS 900 px; ADMIN BKU 1920 (hanya screenshot, baris angka belum masuk `measure.json`); 360 px;
seluruh tab di luar BKU/BHP/RKAS; dan sidebar pada semua lebar (lihat §11 dokumen temuan).
Belum ada perbaikan yang dikerjakan — dokumen ini murni catatan temuan untuk didiskusikan.
