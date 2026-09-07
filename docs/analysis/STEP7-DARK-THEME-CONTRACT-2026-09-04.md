# STEP 7 — DARK THEME CONTRACT

Tanggal audit: 2026-09-04  
Status historis: **AUDIT SELESAI — IMPLEMENTASI TELAH DITERAPKAN (2026-09-05/06)**
_Status final 2026-09-07: **STEP 7 DONE 100% — USER VISUAL ACCEPTANCE DITERIMA**._ User mengonfirmasi tema gelap/terang dan hasil STEP 6–8 sudah cocok. Audit lintas role/tab dan bukti final tercatat di `AUDIT-STEP8-REVIEW-PRINT-2026-09-07.md`; kontrak ini tetap menjadi acuan scope dan non-goals. Gap material terhadap reference yang pernah dicatat adalah sejarah desain, bukan blocker acceptance final user.
Scope: perubahan warna/UI saja; tidak mengubah logic, data, layout, mapping angka, role scope, atau struktur navigasi.

## 1. Reference yang dipakai

- `sample/ref/rencana perubahan UI/THEMA GELAP UNTUK SEMUA TAB.png`
- `docs/analysis/reference/ui-design-spec.md` §0 (shared frame + 3D toolkit) dan §8 (consistency checklist)
- `BOSP-PROJECT-CANONICAL-PLAN.md` STEP 7

## 2. Kesimpulan visual reference

Reference menunjukkan **dark navy 3D dashboard untuk semua tab dan semua role**, bukan sekadar mengganti background halaman.

### Tetap sama (non-goals)

- Struktur DOM, urutan menu, nama tab, role isolation, filter, pagination, tabel, chart, dan dokumen.
- Nominal, formula, mapping kolom, engine, API, upload/sync, dan state bisnis.
- Ukuran/posisi/layout utama kecuali penyesuaian warna, border, shadow, dan contrast yang diperlukan agar terbaca.
- Asset icon card yang sudah disetujui user.

### Berubah menjadi dark theme

1. **Global frame**
   - Page/content background: deep navy gradient sekitar `#080f1f → #0b1427`.
   - Text utama: pale blue-white sekitar `#e5edf9`.
   - Muted text: `#91a2bd`.
   - Border/grid: `#253653` / `#1f2d46`.

2. **Topbar**
   - Deep navy translucent/solid background, bukan putih.
   - Bottom border navy-blue dan shadow hitam lembut.
   - Search pill: `#17243a`, border `#2a3d5e`, placeholder muted blue.
   - Icon buttons tetap menggunakan asset yang ada; hanya chip/container/hover yang berubah.

3. **Sidebar**
   - Navy lebih dalam dengan gradient dan inner highlight.
   - Active nav tetap royal blue glowing pill.
   - Normal nav text/icon pale blue-gray.
   - Logo/asset tidak diubah.

4. **Card 3D**
   - Card base: `#14213a → #101b30`.
   - Border: `#2a3d5e`.
   - Outer shadow lebih gelap + inset top highlight biru redup + inset bottom shade.
   - Radius 12–16px tetap dipertahankan.
   - Berlaku pada school-info, summary card, import box, table card, document paper, chart card, dashboard sekolah, metric card, chart panel, modal, dropdown.

5. **Tabel**
   - Header tetap biru/navy gradient agar hierarki jelas.
   - Body rows: `#101b30` dan alternating `#0d1729`.
   - Text `#d5e0ef`, grid `#1f2d46`/`#2a3d5e`.
   - Hover/selected: `#162d55`.
   - Editable focus: `#35445a` dengan text pale.
   - Status/validasi tetap memakai warna semantik; jangan dibuat abu-abu semua.

6. **Chart/dashboard sekolah**
   - `.school-rekap-dashboard`, `.school-metric-card`, `.school-chart-panel` harus memiliki dark base, border, shadow, dan text tokens.
   - Donut/chart data colors tetap dipertahankan (blue/green/yellow/pink); grid/axis/legend menggunakan muted dark-theme tokens.
   - Icon PNG glossy tetap dipertahankan tanpa recolor.
   - Persentase donut harus tetap terbaca pada segmen warna.

7. **Controls/state**
   - Buttons: blue/green/red semantic gradients tetap, dengan shadow dark-theme.
   - Input/select/search: dark surface + pale text + blue focus ring.
   - Account menu/theme menu/modal/toast/dropdown: dark surface, navy border, pale text.
   - Scrollbar tetap hidden sesuai keputusan sebelumnya; scrolling tidak boleh dimatikan.

## 3. Existing implementation audit

### Sudah tersedia

- Theme persistence: `localStorage` key `bosp-theme`.
- Theme choices: `light`, `dark`, `system`.
- Runtime attribute: `body[data-theme="dark"]`.
- Existing dark selectors mencakup: body/app-shell/main-col/topbar/content, cards, table/header/body/hover/editable, inputs/select/textarea, account menu, toast, document sheet, sidebar, active nav, buttons, tabs, filter controls.
- Existing dark tokens: `--bg`, `--ink`, `--muted`, `--line`, `--grid`, `--row-alt`, `--blue-hover`.

### Gap yang harus ditutup saat implementasi

- Dark overrides untuk `.school-rekap-dashboard`, `.school-metric-card`, `.school-chart-panel`, `.school-donut` center/legend, chart axis/grid/labels, comparison bars container, trend labels.
- Dark override untuk seluruh 3D surfaces yang belum termasuk selector existing (cek `.chart-card`, `.doc-sheet`, `.filter-card`, `.period-calendar-card`, popup/dropdown, verification panels).
- Konsistensi token: kurangi hard-coded light `#fff`, `#f8fafc`, `#e7edf5`, `#e2e8f0`, `#94a3b8` pada komponen dark-target.
- Verify topbar/header icon chip container dan active nav tetap memiliki contrast reference.
- Verify light theme tidak berubah.

## 4. Token contract (proposed)

```css
body[data-theme="dark"] {
  --bg: #080f1f;
  --surface-1: #14213a;
  --surface-2: #101b30;
  --surface-3: #172640;
  --ink: #e5edf9;
  --ink-strong: #eef4ff;
  --muted: #91a2bd;
  --line: #253653;
  --grid: #1f2d46;
  --row-alt: #0d1729;
  --hover: #162d55;
  --focus: #4f83e8;
  --shadow-dark: 0 12px 28px rgba(0,0,0,.28), inset 0 1px 0 rgba(143,177,230,.08), inset 0 -2px 0 rgba(0,0,0,.18);
}
```

Do not replace the existing light tokens globally. Dark tokens are scoped under `body[data-theme="dark"]`.

## 5. Acceptance checks before STEP 7 can be DONE

- [x] Toggle Dark applies to every tab: ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, settings/modal surfaces.
- [x] All roles see the same dark visual treatment; role/data behavior unchanged.
- [x] No bright white surface remains unintentionally except approved icon/image assets and semantic controls.
- [x] Text, borders, table grid, chart axis/legend, input focus, active nav pass contrast review.
- [x] 3D bevel/shadow remains visible on dark surfaces without glowing/overexposure.
- [x] Light theme regression check PASS.
- [x] Desktop, tablet, mobile viewport check PASS; no horizontal overflow; scrolling remains functional.
- [x] Syntax/contract tests PASS.
- [x] User visual verification diterima pada 2026-09-07; STEP 7 boleh ditandai DONE 100%.

## 6. Implementation order

1. Add/normalize dark tokens only under `body[data-theme="dark"]`.
2. Patch shared frame: body, topbar, content, sidebar, nav, controls.
3. Patch reusable surfaces: table/card/modal/dropdown/document.
4. Patch school dashboard chart surfaces and labels.
5. Run light/dark regression across roles and viewports.
6. Capture evidence and ask user for visual acceptance.

**Current decision:** do not modify code until this contract is accepted as the implementation baseline.

---

# ADDENDUM — DETAIL DOKUMEN LAMA YANG WAJIB DIPERTAHANKAN

Sumber utama addendum ini: `ANALISIS-STYLE-REFERENSI-ARKAS.md`, terutama bagian §1–§7 dan §12. Dokumen lama tersebut masih ada di project dan menjadi referensi desain yang lebih rinci.

## A. Arah visual yang sebenarnya

Target bukan "hitamkan semua background". Targetnya adalah **layout saat ini dengan skin navy 3D seperti reference**:

- navy gelap berlapis dengan gradient halus;
- glow biru terkontrol;
- card navy ber-depth;
- tombol glossy;
- tabel dengan header royal blue;
- body tabel dark navy yang tetap terbaca;
- active navigation royal blue glowing pill;
- aksen cyan, blue, green, gold/orange, dan red sesuai fungsi.

Dark theme harus terasa sebagai **satu sistem visual lintas tab**, bukan kumpulan override warna yang berbeda-beda.

## B. Batas keras: CSS-only

Eksekusi skin visual yang disepakati hanya mengubah:

- `public/style.css` — token warna, background, card, tombol, tabel, sidebar/topbar, icon color, border, shadow, bevel, hover, focus.

File yang tidak boleh disentuh untuk skin STEP 7:

- `public/index.html`
- `public/app.js`
- `server.js`
- `lib/parser.js`
- `lib/engine.js`
- `lib/xlsx-ops.js`
- endpoint API
- template Excel/PDF

Tidak boleh menambah markup, ID, class, event handler, data, atau asset baru.

## C. Yang sengaja tidak berubah

- susunan layout dan posisi elemen;
- lebar sidebar, tinggi topbar, padding utama, ukuran area konten;
- urutan menu dan susunan toolbar;
- struktur HTML, ID, dan class;
- parser, API, state, upload PDF, edit data, pagination, export;
- isi/data, nama sekolah, jumlah baris, dan perhitungan angka;
- fungsi/perilaku tombol;
- penambahan hamburger, global search baru, foto sekolah, card baru, atau elemen UI baru;
- jenis font, ukuran font, ukuran icon, bentuk icon, dan posisi icon;
- path `/ref-assets` serta asset icon yang sudah ada.

## D. Paket implementasi yang harus dipenuhi

### Paket A — Background dan surface

- body, shell, main column, content: navy-blue berlapis dengan gradient/radial glow halus;
- card, toolbar, tabel, viewer, dokumen: dark surfaces yang berbeda tipis agar depth terlihat;
- border: blue-muted;
- highlight: cyan/blue transparan;
- shadow: dark shadow + blue glow terkontrol;
- tidak mengubah padding, posisi panel, tinggi area, atau struktur.

### Paket B — Semua card

Selector target minimal:

`.school-info`, `.sum-card`, `.import-box`, `.table-card`, `.chart-card`, `.doc-sheet`, `.stat-box`, `.settings-meta .sum-card`, `.school-rekap-dashboard`, `.school-metric-card`, `.school-chart-panel`, modal, popup, filter card.

Setiap card memakai resep yang sama:

- gradient navy;
- border blue-muted/blue-glow tipis;
- outer shadow;
- inset top highlight;
- inset bottom shade;
- radius existing tetap;
- accent blue/cyan, orange/gold, green, red sesuai fungsi;
- tidak mengubah jumlah kolom, urutan, lebar, tinggi, padding, gap, atau isi card.

### Paket C — Toolbar dan tombol

Selector target minimal:

`.btn-green`, `.btn-blue`, `.btn-outline`, `.btn-ghost`, `.btn-review-pdf`, `.btn-viled-file`, `.btn-del`, `.page-btn`, `.link-add`, `.table-toolbar`.

- tombol biru: royal-blue/cyan glossy;
- tombol hijau: green glossy;
- tombol outline: dark/navy surface + border biru + text blue-white;
- tombol delete: red accent;
- hover: brightness/glow ringan;
- active: shadow lebih kecil/pressed feel;
- tidak mengubah dimensi, padding, gap, label, handler, urutan, atau posisi.

### Paket D — Tabel

Selector target minimal:

`table`, `thead th`, `tbody td`, `tbody tr`, `#data-table`, `#view-wrap table`, `#view-wrap td`, `.doc-table`, `.table-card`, `.table-toolbar`, selector kategori ARKAS.

- header: royal blue gradient, text putih;
- body: dua tingkat dark navy/blue zebra;
- grid: blue-muted tipis;
- hover: blue highlight;
- editable focus: blue/cyan highlight;
- kategori ARKAS pink/hijau/kuning dipertahankan sebagai semantic highlight, tetapi disetel lebih gelap agar terbaca di dark navy;
- viewer, tabel dokumen, pengaturan ikut palet yang sama;
- tidak mengubah jumlah/urutan kolom, lebar minimum, tinggi layout, scroll, pagination logic, data, atau struktur tabel.

### Paket E — Sidebar, topbar, teks, icon

Selector target minimal:

`.sidebar`, `.side-logo`, `.sidebar-label`, `.nav-item`, `.nav-item.active`, `.nav-item:hover`, `.nav-ico`, `.topbar`, `.doc-block`, `.icon-btn`, `.avatar`, `.search-pill`, `.page-head`, `.page-head h2`, `.period`, `.si-label`, `.si-item b`, `.sum-label`, `.sum-value`, `.import-file`, `.import-hint`, `.ico`, `.menu-item-ico`, `.sum-ico`, `.pdf-icon`.

- sidebar/topbar: navy gradient lebih dalam;
- text/icon: high contrast blue-white;
- active nav: royal-blue gradient + highlight + border + glow;
- badge/avatar/divider mengikuti palet;
- judul: white/blue-white tegas;
- subtitle/label: muted blue;
- angka utama: high contrast;
- glow hanya pada active nav, card, tombol, border tabel, panel penting;
- tidak mengubah ukuran, posisi, font, bentuk, atau asset.

## E. Kontrak warna dari dokumen lama

Palet approximate, harus dipertahankan rasionya:

```css
/* dark surface */
--dark-bg: #080f1f;
--dark-surface-1: #14213a;
--dark-surface-2: #101b30;
--dark-surface-3: #172640;
--dark-sidebar-top: #16294a;
--dark-sidebar-bottom: #0f2b4c;

/* text */
--dark-ink: #e5edf9;
--dark-ink-strong: #eef4ff;
--dark-muted: #91a2bd;

/* line/grid/state */
--dark-line: #253653;
--dark-grid: #1f2d46;
--dark-row-alt: #0d1729;
--dark-hover: #162d55;
--dark-focus: #4f83e8;

/* semantic accents */
--royal-blue: #3182ce;
--royal-blue-deep: #2b6cb0;
--cyan-highlight: #4299e1;
--green-from: #2f855a;
--green-to: #48bb78;
--gold-from: #b7791f;
--gold-to: #f6e05e;
--danger: #e53e3e;
```

All values are approximate reconstructions; preserve relative contrast and hierarchy rather than treating them as pixel-perfect requirements.

## F. Risiko implementasi yang wajib dicek

1. Selector global seperti `thead th`, `.table-card`, `.sum-card`, dan `body[data-theme="dark"]` menyentuh editor, viewer, dokumen, dan pengaturan.
2. `public/style.css` memiliki beberapa blok dark theme yang tumpang tindih; final cascade harus dirapikan agar tidak ada override kontradiktif.
3. Warna kategori ARKAS tidak boleh rusak oleh zebra/hover.
4. Aset tidak boleh dipindah/diganti; `/ref-assets` tetap.
5. Hindari perubahan padding, width, height, gap, margin, grid, flex, dan positioning.
6. Jangan menambah markup atau memakai CSS pseudo-element sebagai pengganti elemen UI baru.
7. Pastikan mode `light` tidak berubah.
8. Uji semua tab: ARKAS, BKU, BHP, PAJAK, REKAP TRIWULAN/SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, UNDUH, PENGATURAN.

## G. Urutan kerja yang dikunci

1. Baseline visual light mode sebelum patch.
2. Rapikan/normalisasi dark tokens di `public/style.css` saja.
3. Patch background/surface shared frame.
4. Patch card, toolbar, button, table, footer/pagination.
5. Patch sidebar/topbar/text/icon.
6. Patch dashboard/chart surfaces tanpa mengubah chart/data.
7. Uji dark mode seluruh tab dan role.
8. Uji light/system regression.
9. Uji desktop/tablet/mobile: no horizontal overflow, scroll tetap aktif.
10. User visual verification.

STEP 7 baru boleh ditandai DONE setelah semua gate di atas dan user acceptance terpenuhi.
