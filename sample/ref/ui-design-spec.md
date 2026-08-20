# Kertas Kerja BOSP 2026 — UI Design Spec (from 7 reference screenshots)

> App: **Kertas Kerja BOSP 2026** — web app for school budget working papers (SD NEGERI KORANJI, Kab. Subang).
> Primary style source: **BKU tab (image 1)** — it defines the "3D" look (extruded cards, beveled edges, gradients, shadows, glossy highlights) that must be applied consistently across **all** tabs.
> All hex values below are **approximate reconstructions** from the screenshots; tune to taste but keep the ratios.

---

## 0. Shared Layout & Design Tokens (apply to EVERY tab)

### 0.1 Global page frame
```
┌────────────────────────────────────────────────────────────────┐
│ TOP HEADER BAR  (white, ~64px tall, full width)                │
├──────────┬─────────────────────────────────────────────────────┤
│ SIDEBAR  │  MAIN CONTENT                                       │
│ (dark    │  bg: light gray #eef1f6 → #f7f9fc (subtle gradient) │
│  navy,   │  ┌────────────────────────────────────────────────┐ │
│  ~240px  │  │ white content card(s), rounded 12–16px,        │ │
│  wide)   │  │ drop shadow 0 8px 24px rgba(15,42,76,.10)      │ │
│          │  └────────────────────────────────────────────────┘ │
└──────────┴─────────────────────────────────────────────────────┘
```

### 0.2 Top header bar (identical on all 7 tabs)
- **Background:** white (`#ffffff`), thin bottom border `1px solid #e2e8f0`, optional soft shadow `0 2px 8px rgba(15,42,76,.06)`.
- **Left:** small blue icon chip (rounded square, `~36×36px`, bright blue `#2b6cb0`–`#3182ce` gradient, white glyph — pencil/page/ledger). Text stack: **"Kertas Kerja 2026 Semester I"** (13–14px, semibold, `#1a202c`) over **"SD NEGERI KORANJI"** (11–12px, regular, `#718096`).
- **Center:** global search bar — pill `border-radius: 999px`, `bg #f1f5f9`, height ~40px, width ~420px, placeholder **"Cari menu, data, atau dokumen..."** (`#94a3b8`), magnifying-glass icon on the right in blue `#3182ce`.
- **Right cluster (icons, ~36px each, muted blue-gray `#475569`):** 🔔 bell with small blue badge circle `#3b82f6` containing white **"3"**; 📁 yellow folder icon (`#eab308`/amber); 📊 bar-chart icon (multicolor: green/blue/red bars); 👤 avatar — blue circle `#2b6cb0` with white initials **"SD"** + small down-chevron.

### 0.3 Left sidebar (identical on all 7 tabs)
- **Background:** deep navy **vertical gradient** `#16294a` (top) → `#1e3a5f` (mid) → `#0f2b4c` (bottom) — the classic "extruded dark panel" feel. Width ~240px, full height under header. Optional 1px inner highlight on left edge for bevel: `inset 3px 0 0 rgba(255,255,255,.05)`.
- **Logo block (top):** shield/hexagon emblem with gold border (`#d69e2e`, 2px) containing white open-book + orange graduation cap / laurel motif. Beside it: **"KERTAS KERJA BOSP 2026"** (bold, white, 13–14px, caps) + **"SD NEGERI KORANJI"** (10–11px, `#a0aec0`).
- **Section label:** **"MENU UTAMA"** — 10px, uppercase, letterspaced, `#718096`/gray.
- **Menu items (vertical, ~40px tall, 13px text):** icon (20px, white/`#a0aec0`) + label (white `#e2e8f0` for normal, `#a0aec0` hover). Items in order: BKU, PAJAK, REKAP TRIWULAN, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, PENGATURAN (gear, separated slightly).
- **Active item:** **bright blue "pill/capsule"** — `border-radius: 8–10px`, gradient `#3182ce → #2b6cb0`, white bold text, left accent bar 4px `#63b3ed`, shadow `0 4px 12px rgba(49,130,206,.45)` (this pill is the "embossed button" look).
- **Bottom security box:** darker navy inset card (`#0d2240` bg, `border: 1px solid rgba(255,255,255,.08)`, radius 10px, inset shadow) with green shield-check icon (`#38a169`) + **"Sistem Aman & Terpercaya"** (11px semibold white) + **"Data tersimpan dengan aman dan terenkripsi"** (10px `#94a3b8`), small green glow dot bottom-right.

### 0.4 Typography (global)
- Sans-serif stack: `Inter`, `Segoe UI`, `system-ui`, `-apple-system`, `sans-serif`.
- Page titles: 20–24px, 700–800, `#1a202c`. Section labels: 11–12px, 600, uppercase, `#718096`.
- Numbers (money): tabular figures, semibold, `#1a202c` (or white on dark headers).
- Tables: 12–13px, regular.

### 0.5 "3D" toolkit (the signature BKU look — reuse everywhere)
1. **Extruded cards** = white `#fff` base, `border-radius: 12–16px`, plus **double shadow**: outer `0 10px 25px -5px rgba(15,42,76,.18)` **+** inner top highlight `inset 0 1px 0 rgba(255,255,255,.9)` and inner bottom shade `inset 0 -2px 0 rgba(15,42,76,.06)` → reads as a raised slab.
2. **Beveled/embossed accents** = thin light edge on top-left (`rgba(255,255,255,.6)`) + darker edge bottom-right (`rgba(15,42,76,.25)`), e.g. on icon chips and pills.
3. **Gradients:** header/CTA = `#2b6cb0 → #4299e1` (blue); dark panels = navy `#16294a → #0f2b4c`; green buttons = `#2f855a → #48bb78`; gold accents = `#b7791f → #f6e05e`.
4. **Glossy highlight:** diagonal white overlay `linear-gradient(135deg, rgba(255,255,255,.35), rgba(255,255,255,0) 45%)` on icon chips / button tops.
5. **Buttons:** `border-radius: 8–10px`, `font-weight: 600`, shadow `0 4px 10px rgba(15,42,76,.25)`, subtle 1px darker bottom border (pressed = translateY(1px), shadow reduced).

---

## 1. BKU TAB — PRIMARY REFERENCE (the "3D" look to replicate)

URL ref: `S6ef26dd4131541ff89583d07837dc21bQ.jpg` — **BUKU KAS UMUM (BKU)**

### 1.1 Overall layout
Single-scroll dashboard inside the shared frame (white header + navy sidebar + light-gray content `#eef1f6`). Content column (max ~1200px, padding 24–32px) stacks top→bottom:
1. **Page title row** — "BUKU KAS UMUM (BKU)" 22px 800 `#1a202c` + subtitle "Januari s/d Juni 2026" 13px `#718096`.
2. **Summary card row** (2 extruded cards, side-by-side, right-aligned with school-info card area; actually 2 cards sit **top-right**, above the school info).
3. **School Information card** (large white card, full width).
4. **PDF Import Status box** (smaller card, full width).
5. **Data BKU table card** (full width, the dominant element).

### 1.2 The 3D styling (detail — this is the canonical look)
- **Summary cards** (`SALDO`, `PENERIMAAN`): white, `border-radius: 14px`, **thick beveled edge** = 2px top/left highlight `rgba(255,255,255,.95)` + 2px bottom/right shade `rgba(15,42,76,.14)`; **drop shadow** `0 12px 28px -6px rgba(15,42,76,.22)`. Icon chip inside: 44×44px rounded square with **blue gradient `#2b6cb0 → #4299e1`**, glossy diagonal overlay, white glyph.
- **School info card:** white `#fff`, radius 14px, same bevel+shadow recipe, slight `background: linear-gradient(180deg,#ffffff, #f8fafc)` for a lifted feel.
- **Table card:** white, radius 14px, shadow `0 8px 24px rgba(15,42,76,.12)`, thin border `1px solid #e2e8f0`.
- **Buttons** (all pill-ish radius 8px, glossy top edge):
  - **"+ Tambah Baris"** → white bg `#fff`, blue border 2px `#3182ce`, blue text `#2b6cb0`, hover fill `#ebf4ff`.
  - **"Unduh Excel"** → green gradient `#2f855a → #48bb78`, white text, shadow `0 4px 10px rgba(47,133,90,.4)`.
  - **"Unduh PDF"** → blue gradient `#2b6cb0 → #4299e1`, white text, shadow `0 4px 10px rgba(43,108,176,.4)`.
  - **"Ganti PDF"** → outlined blue (white bg, 2px `#3182ce` border, blue text).

### 1.3 Colors of major elements
| Element | Approx color |
|---|---|
| Content background | `#eef1f6 → #f7f9fc` (subtle vertical gradient) |
| Header bar | `#ffffff`, bottom border `#e2e8f0` |
| Sidebar | navy gradient `#16294a → #1e3a5f → #0f2b4c` |
| Active menu pill (BKU) | `#3182ce → #2b6cb0` gradient, text white |
| Summary card icons | blue `#2b6cb0 → #4299e1` |
| Green button | `#2f855a → #48bb78` |
| Blue button | `#2b6cb0 → #4299e1` |
| Red trash / delete | `#e53e3e` (`#fc8181` hover bg) |
| Table header | dark navy `#1e3a5f` (matches sidebar) |
| Row hover / selected | `#ebf4ff` / light blue tint |

### 1.4 Table style — "Data BKU"
- **Card header row:** left = title **"Data BKU"** 16px 700 `#1a202c` + **row-count pill** (rounded-full, `bg #e2e8f0`, text 12px 600 `#475569`): **"455 baris"**. Right = the 3 action buttons above.
- **Column header row:** **dark navy bar `#1e3a5f`**, white 12px 700 uppercase-ish text, height ~42px. Columns: `# | NPSN | TANGGAL | KODE KEGIATAN | KODE REKENING | NOMOR BUKTI | URAIAN | PENERIMAAN | PENGELUARAN | SALDO | AKSI`.
- **Body rows:** 10+ rows; **alternating** white / `#f7fafc` (very light gray); thin cell borders `1px #edf2f7` (grid lines); hover row = `#ebf4ff` tint.
- **Fonts:** 12–13px; URAIAN normal weight; money columns (PENERIMAAN/PENGELUARAN/SALDO) right-aligned, tabular, semibold.
- **Aksi column:** red trash icon `#e53e3e` + link text **"Hapus"** (12px, `#e53e3e`).
- **Footer:** left "**Menampilkan 1 - 16 dari 455 baris**" (12px `#718096`); right pagination — chevrons + page numbers **1** (active = blue pill `#3182ce`, white text), 2, 3, …, 29.

### 1.5 Summary cards (the showcase 3D elements)
- **Card 1 — SALDO:** wallet icon chip (blue gradient), label **"SALDO"** 12px 600 uppercase `#718096`, value **0** 24px 800 `#1a202c`.
- **Card 2 — PENERIMAAN:** money-bag icon chip (blue gradient), label **"PENERIMAAN"**, value **310.798.057** (Indonesian thousands dot format: `.` separator, no "Rp" prefix on card).
- Number format rule: `#.###` (dots as thousand separators), e.g. `310.798.057`.

### 1.6 School Information card (white card)
- Grid of label/value pairs, 12px 600 uppercase labels `#718096` / 14px 600 values `#1a202c`:
  - **NPSN:** 20232932 · **DESA/KECAMATAN:** Koranji, Kec. Purwadadi · **PROVINSI:** Prov. Jawa Barat · **NAMA SEKOLAH:** SD NEGERI KORANJI · **KABUPATEN / KOTA:** Kab. Subang · **SUMBER DANA:** BOSP Reguler Perubahan.
- Card title maybe "Data Sekolah" (small caps header row on the card).

### 1.7 PDF Import Status box
- Compact white card; left: **red PDF icon** (`#e53e3e` document glyph) + filename **"KORANJI.pdf"** (13px 600 `#1a202c`); middle text **"455 baris PDF telah diimpor ke tabel"** (12px `#64748b`); right: **"Ganti PDF"** outlined button (blue).

### 1.8 Icons / special elements
- Wallet, money-bag, trash, magnifier, bell+badge, folder, chart, avatar "SD", pencil-page chip, chevrons, plus-sign on Tambah Baris, download glyphs on Unduh buttons, refresh icon.

---

## 2. BA REKON TAB (document view)

URL ref: `S04cd5df468f541519bc8848621dafa5aw.jpg`

### 2.1 Overall layout
Shared frame; main content = **document workspace** on light-gray bg. Top of content: page title **"BA REKON — dokumen"** (18px 700 `#1a202c`) with **"Muat 200 baris lagi"** button (blue outline `#3182ce`, refresh icon, top-right). Center: a **white "sheet of paper" document card** (max-width ~800–900px, shadow `0 10px 30px rgba(15,42,76,.15)`, radius 12px, generous padding 40–48px) — like a paper on a desk.

### 2.2 Document content (formal letter, Times-ish or serif-leaning body)
- Title centered bold: **"BERITA ACARA REKONSILIASI REALISASI BOS REGULER TRIWULAN I TAHUN 2025"**.
- Body text (12–13px, `#333`): intro paragraph "Pada hari Kamis, 10 April 2025 … dilakukan rekonsiliasi …" then **school identity block**: Nama Satuan Pendidikan / Kode Organisasi (20232585) / Alamat-Kecamatan (Kec. Purwadadi).
- **Financial breakdown sections (A/B/C/D + Terdiri Atas)** — letter-style list with bold labels and `Rp.` amounts:
  - **A. Saldo Awal Dana BOS:** Rp. 0
  - **B. Penerimaan Dana BOS:** 1. Tahap I Rp. 67.925.000 · 2. Tahap II Rp. 0 → **Jumlah Penerimaan Triwulan I** highlighted light-blue box (bg `#ebf4ff`, 1px `#bee3f8` border, radius 6px, bold) = Rp. 67.925.000
  - **C. Pengeluaran Dana BOS:** 3 jenis belanja, each Rp. 0 → **Jumlah** (light-blue highlight) Rp. 0
  - **D. Sisa Dana BOS (A + B − C)** (light-blue highlight) Rp. 67.925.000
  - **Terdiri Atas:** Sisa Kas Tunai Rp. 0 · Sisa di Bank Rp. 0
- Closing paragraph about keeping expenditure evidence; then **signatories two-column** (left "Tim BOS Kecamatan" with blank name/NIP lines; right "Bendahara" — Name: RAHYA, S.Pd, M.Pd; NIP: 19781020 202221 1 004).
- 3D/paper cues: page card has **subtle top-light bevel** (`inset 0 1px 0 #fff`), outer shadow; section highlights = soft blue tints (not loud).

### 2.3 Colors
| Element | Approx color |
|---|---|
| Sidebar / active pill (BA REKON) | navy gradient / blue pill `#3182ce→#2b6cb0` |
| Document paper | `#ffffff` |
| Content bg behind paper | `#eef1f6` |
| Highlight boxes | `#ebf4ff` bg, `#bee3f8` border, text `#2b6cb0` bold |
| Body text | `#333333` / `#4a5568` |
| Title | `#1a202c` |

### 2.4 Typography
- Doc title: 16–18px bold, centered, dark; body 12–13px; labels bold; amounts bold; underline rows for signature names (blank lines).

---

## 3. SPTJM TAB (document view)

URL ref: `Sa181537595014cc0be433a99370cbfcdv.jpg`

### 3.1 Overall layout
Identical frame & workspace to BA REKON. Page title **"SPTJM — dokumen"** + same **"Muat 200 baris lagi"** blue-outline button. White paper card centered.

### 3.2 Document content — "SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK"
- Centered bold title **"SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK"**; below: **"Nomor : ………"** (dotted underline).
- Identity block: **Nama Satuan Pendidikan:** SD NEGERI BALEWINAYA · **Kode Organisasi:** 20233585 · **Nomor/tanggal DPA-SKPD:** – · **Sub Kegiatan Dana BOS:** 1.01.02.03.04.14 Pengelolaan Dana BOS Sekolah Menengah Pertama.
- Formal declaration paragraph (signatory responsible for accuracy of receipts/expenditures, Semester I TA 2025).
- **Financial summary** (same A/B/C/D structure as BA REKON, semester wording): A. Saldo Awal Rp. 0 · B. Penerimaan (Tahap I Rp. 67.925.000, Tahap II Rp. 0, **Jumlah Penerimaan Semester I** highlighted light-blue = Rp. 67.925.000) · C. Pengeluaran (3 jenis belanja Rp. 0, **Jumlah** highlighted = Rp. 0) · D. **Sisa Dana BOS (A + B − C)** highlighted = Rp. 67.925.000 · Terdiri Atas: Sisa Kas Tunai Rp. 0, Sisa di Bank Rp. 0.
- Closing: declaration + "Demikian surat pernyataan ini dibuat dengan sebenarnya."
- Signature block bottom-right: date line **"Subang, 15 Juli 2024"**, name/NIP blank lines.

### 3.3 Colors / 3D
Same as §2: white paper card on `#eef1f6`, navy sidebar, active SPTJM = blue pill, light-blue highlight boxes `#ebf4ff`/`#bee3f8`. No table — pure document. Serif/traditional feel for title (can use Georgia/serif for the letter, sans for UI chrome).

---

## 4. LAM BA REKON TAB (document + recap table)

URL ref: `Sbbe810cb830e49ca897ab58166dd08069.jpg`

### 4.1 Overall layout
Frame identical; title **"LAM BA REKON — dokumen"** + "Muat 200 baris lagi" blue-outline button. White paper card containing a **rekap table**.

### 4.2 Document content — "REKAPITULASI REALISASI BOS REGULER TRIWULAN I TAHUN 2025"
- Centered bold title + subtitle line **"JENJANG PENDIDIKAN SEKOLAH MENENGAH PERTAMA"**.
- Identity block: Nama Satuan Pendidikan (SD NEGERI BALEWINAYA) · Kode Organisasi (20232585) · Alamat/Kecamatan (Kec. Purwadadi).

### 4.3 Table style (3 columns)
- **Header row: dark navy/blue bar** (`#1e3a5f`-ish, or bright blue `#2b6cb0`), white 12px bold: **KdRO | NmRO | JUMLAH**.
- Body rows: white / `#f7fafc` alternating, thin `1px #edf2f7` grid lines, 13 rows visible. KdRO = accounting codes (e.g. 4.1.4.17., 5.1.02.01.01.0001), NmRO = description (PENDAPATAN DANA BOS, BELANJA BARANG DAN JASA, itemized belanja…), JUMLAH = "–" (hyphen, no data). Left-align KdRO/NmRO, right-align JUMLAH.
- Money format: `Rp`/`-` placeholders; empty = `–`.

---

## 5. RO TAB (data-grid view)

URL ref: `Se650812210564558a209fc91a902aea7F.jpg`

### 5.1 Overall layout
Frame identical. Content = **"RO"** title 22px 800 `#1a202c` + gray subtitle **"Tampilan sesuai template — formula dipertahankan (klik sel untuk melihat formula)"** 12–13px `#718096`. Below: a **white info/status bar card** then the **table card** (full width, white, radius 14px, shadow).

### 5.2 Status bar (white bar with elements)
- Left: blue document icon + **"RO — 21793 baris (ditampilkan 200)"** (13px 600 `#334155`) — row-count pill style.
- Right: label **"Kecamatan:"** (12px `#64748b`) + dropdown **"Semua Kecamatan"** (white, 1px `#cbd5e1` border, radius 8px, chevron) + **"Muat 200 baris lagi"** button (blue outline `#3182ce`, refresh icon).

### 5.3 Table — "RINCIAN OBJEK BELANJA (RO)" (title above table, 14px 700, with → arrow)
- **Header row: dark blue bar**, white 12px 700 text: **NPSN | KDJNS | KODE REKENING | RINCIAN OBJEK | BLOK BELANJA | JML | NMSKL | KECAMATAN**.
- Body: ~21 rows visible, white/`#f7fafc` alternating, `1px #edf2f7` grid; monospace/tabular codes; BLOK BELANJA shows tag **"BHP"** (or blank); JML right-aligned amounts (6.982.500, 86.000, 326.626…, `0`); NMSKL = school name (SD NEGERI SIDAMEKAR); KECAMATAN = "Kec. Purwadadi".
- Hover row = light blue tint `#ebf4ff`.

---

## 6. REKAP TRIWULAN TAB (aggregate grid)

URL ref: `S3c3be540a7b04f72990039b820f9ed70M.jpg`

### 6.1 Overall layout
Frame identical. Title **"REKAP TRIWULAN"** 22px 800 + same template subtitle. Status bar: blue doc icon + **"REKAP TRIWULAN — 1000 baris (ditampilkan 1000)"** + right side "Kecamatan:" dropdown (**"Semua Kecamatan"**) + "Muat 200 baris lagi" blue-outline button.

### 6.2 Table style
- **Header: blue bar, white bold 12px, multi-row header** — note **"JUMLAH SALUR"** spans two levels: top cell shows "0" small, with sub-header **"BELANJA"** beneath it (two-tier header row). Columns: **NOMOR | NPSN | NAMA SEKOLAH | STATUS | ALAMAT | KECAMATAN | SALDO AWAL | JUMLAH SALUR (BELANJA) | TOTAL**.
- Body: 21+ rows, white/`#f7fafc` alternating, thin gray grid lines, 12–13px.
- Sample rows: NOMOR 1–21 sequential; NPSN 20232589…; NAMA SEKOLAH "SD NEGERI BANTAR…"; STATUS **"Negeri"**; ALAMAT street text; KECAMATAN "Kec. Binong"; SALDO AWAL & JUMLAH SALUR values like 87.875.000 / 0; TOTAL = same as salur (e.g. 87.875.000).
- Number format: dots as thousands, no Rp symbol (right-aligned).

---

## 7. PAJAK TAB (grid, mostly empty rows)

URL ref: `S37fa66213bd64e7faa7cbb0d4112661c0.jpg`

### 7.1 Overall layout
Frame identical. Title **"PAJAK"** 22px 800 + same template subtitle. Status bar: blue clipboard icon + **"PAJAK — 1000 baris (ditampilkan 200)"** + "Kecamatan:" dropdown + **"Muat 200 baris lagi"** button.

### 7.2 Table style
- **Header: dark navy/blue bar, white bold 12px:** **NPSN | NAMA SEKOLAH | TANGGAL | KODE KEGIATAN | KODE REKENING | NOMOR BUKTI | URAIAN/BELANJA** (7 columns; no Aksi).
- Body: ~15 empty white rows with thin gray grid lines `#edf2f7` — data-entry-ready. One middle row shows a **slight light-blue highlight** (`#ebf4ff`) (selected/focused state).
- No pagination footer visible in this screenshot; keep same footer pattern as BKU when rows exist.

---

## 8. Consistency checklist (developer handoff)

1. **Every tab** = white header (search pill + bell/folder/chart/avatar) + navy gradient sidebar + light-gray content + white rounded cards with the **double bevel shadow recipe** from §1.2.
2. **Active nav item** always the bright-blue pill (`#3182ce→#2b6cb0`, white bold, glow shadow).
3. **Table header bars** = dark navy `#1e3a5f` (BKU, PAJAK, LAM BA REKON) / deep blue; body = white↔`#f7fafc` alternation, `1px #edf2f7` grid, hover `#ebf4ff`.
4. **Primary buttons** gradient blue `#2b6cb0→#4299e1`; success/export green `#2f855a→#48bb78`; destructive red `#e53e3e`; secondary = white with 2px blue border.
5. **3D specifics to carry from BKU everywhere:** extruded card (outer shadow + inner top highlight + inner bottom shade), glossy diagonal overlay on icon chips, beveled 2px light/dark edges, rounded 12–16px corners, tabular number alignment with `.` thousands separators.
6. **Fonts:** sans (Inter/Segoe UI) for UI; formal letter documents (BA REKON, SPTJM, LAM BA REKON body) may use a serif for the title/body to echo printed forms.
