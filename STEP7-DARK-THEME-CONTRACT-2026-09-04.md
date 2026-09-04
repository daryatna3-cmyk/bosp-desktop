# STEP 7 — DARK THEME CONTRACT

Tanggal audit: 2026-09-04  
Status: **AUDIT SELESAI — IMPLEMENTASI BELUM DIMULAI**  
Scope: perubahan warna/UI saja; tidak mengubah logic, data, layout, mapping angka, role scope, atau struktur navigasi.

## 1. Reference yang dipakai

- `sample/ref/rencana perubahan UI/THEMA GELAP UNTUK SEMUA TAB.png`
- `sample/ref/ui-design-spec.md` §0 (shared frame + 3D toolkit) dan §8 (consistency checklist)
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

- [ ] Toggle Dark applies to every tab: ARKAS, BKU, PAJAK, REKAP SEMESTER, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP, UNDUH, settings/modal surfaces.
- [ ] All roles see the same dark visual treatment; role/data behavior unchanged.
- [ ] No bright white surface remains unintentionally except approved icon/image assets and semantic controls.
- [ ] Text, borders, table grid, chart axis/legend, input focus, active nav pass contrast review.
- [ ] 3D bevel/shadow remains visible on dark surfaces without glowing/overexposure.
- [ ] Light theme regression check PASS.
- [ ] Desktop, tablet, mobile viewport check PASS; no horizontal overflow; scrolling remains functional.
- [ ] Syntax/contract tests PASS.
- [ ] User visual verification required before marking STEP 7 DONE.

## 6. Implementation order

1. Add/normalize dark tokens only under `body[data-theme="dark"]`.
2. Patch shared frame: body, topbar, content, sidebar, nav, controls.
3. Patch reusable surfaces: table/card/modal/dropdown/document.
4. Patch school dashboard chart surfaces and labels.
5. Run light/dark regression across roles and viewports.
6. Capture evidence and ask user for visual acceptance.

**Current decision:** do not modify code until this contract is accepted as the implementation baseline.
