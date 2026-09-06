# Audit Dark Theme vs Reference STEP 7

**Tanggal:** 2026-09-05  
**Mode:** read-only; tidak ada kode, data, layout, asset, atau logic yang diubah.  
**Reference:** `sample/ref/rencana perubahan UI/THEMA GELAP UNTUK SEMUA TAB.png`  
**Current render:** browser lokal `http://localhost:3000`, dark mode, view BKU, ARKAS, REKAP SEMESTER, UNDUH, account dropdown, dan PENGATURAN AKUN.

## Kesimpulan utama

Dark theme project saat ini **sudah konsisten dan berfungsi di seluruh view**, tetapi masih berbeda dari reference pada karakter visual utama:

- Reference = **dark glass dashboard** dengan lapisan transparan, colored ambient glow, dan depth yang lebih terasa.
- Current project = **opaque dark navy dashboard** dengan gradient solid, border, dan shadow yang sudah rapi tetapi lebih datar.

Gap terbesar bukan layout atau struktur. Gap terbesar adalah **material treatment**: translucency, ambient background lighting, glass highlight, depth, dan beberapa state.

## Prioritas gap

| Prioritas | Area | Kondisi sekarang | Target reference |
|---|---|---|---|
| P0 | Glass/translucency | Card/panel opaque dengan gradient `#14213a → #101b30`; tidak ada `backdrop-filter` | Surface semi-transparan sehingga ambient background terlihat melalui layer |
| P0 | Ambient background | Background hampir flat deep navy; glow hanya samar di kanan atas | Glow warna biru, violet, teal, dan gold/tan menyebar di canvas |
| P1 | Card depth | Sudah ada border/shadow/inset, tetapi terasa seperti solid panel | Layered glass, highlight edge, shadow lebih dalam, dan perbedaan surface yang lebih kaya |
| P1 | Autofill password | State autofill masih berpotensi memunculkan warna terang/teks hitam | Autofill harus tetap dark navy dengan teks pale |
| P1 | Chart depth | Chart/dashboard terbaca, tetapi panel dan series masih flat | Panel glass, grid/axis muted, glow ringan pada series/metric |
| P2 | Shadow/bevel consistency | Hanya sebagian elemen yang memiliki depth kuat | Semua surface utama mengikuti satu resep bevel/shadow yang konsisten |
| P2 | Light-theme token leakage | Sebagian token legacy light masih ada di `:root`; komponen baru/khusus berisiko mengambilnya | Semua target dark component harus memakai token scoped dark |
| P3 | Hover/focus | Fungsional dan kontras baik; glow masih terbatas | State aktif/hover lebih menyatu dengan glass skin tanpa membuat kotak berlebihan |

## Temuan detail

### 1. Global frame dan background — P0

**Current:**

- `body[data-theme="dark"]` memakai deep navy `#080f1f`.
- `.content` memiliki radial blue glow yang tipis dan gradient vertikal.
- Sebagian besar canvas tetap menjadi bidang navy gelap yang relatif rata.

**Reference:**

- Background reference memiliki beberapa sumber cahaya warna:
  - deep navy sebagai base;
  - bright blue di area navigasi/active state;
  - violet/purple di beberapa panel;
  - teal/green pada area tertentu;
  - gold/tan pada bagian atas dan accent card.
- Warna ambient terasa menyebar di belakang panel, bukan hanya satu radial glow.

**Kekurangan:**

- Belum ada ambient glow multi-warna yang cukup terlihat.
- Surface opaque menutup cahaya background, sehingga efek glass tidak muncul.
- Perbedaan antara background, shell, content, dan card belum cukup kaya.

**Yang bisa diperbaiki CSS-only:**

- Menambah beberapa radial gradient ber-opacity rendah pada `body/app-shell/main-col/content`.
- Menggunakan pseudo-element background-only bila elemen existing memang sudah memiliki pseudo-element; jangan menambah markup.
- Menjaga glow tetap di belakang konten agar tidak mengganggu keterbacaan.

### 2. Card dan panel — P0/P1

**Current:**

- Surface utama memakai gradient solid `#14213a → #101b30`.
- Border `#2a3d5e` konsisten.
- Sudah ada outer shadow, inset top highlight, dan inset bottom shade.
- Depth sudah terlihat, tetapi panel masih terasa seperti blok solid.

**Reference:**

- Card terlihat seperti dark glass: ada lapisan permukaan, highlight edge, inner light, dan background glow yang terasa melewati/menyentuh panel.
- Surface tidak hanya berbeda warna; ada perbedaan material antara background, card, table, toolbar, dan modal.

**Selector yang perlu diprioritaskan saat implementasi:**

- `.school-info`
- `.sum-card`
- `.import-box`
- `.table-card`
- `.chart-card`
- `.doc-sheet`
- `.filter-card`
- `.settings-meta .sum-card`
- `.school-rekap-dashboard`
- `.school-metric-card`
- `.school-chart-panel`
- `.dl-card`
- `.account-settings-card`
- `.account-settings-section`
- `.account-menu`
- `.theme-menu`
- `.validation-menu`
- `.history-modal-card`
- `.period-calendar-card`
- `.period-calendar-popover`

**Kekurangan:**

- Belum ada `backdrop-filter`/semi-transparency pada target surface.
- Highlight panel masih terlalu seragam dan kurang mengikuti ambient color.
- Shadow belum selalu membedakan panel yang bertumpuk.
- Beberapa card khusus masih bisa mengambil style legacy light jika selector dark tidak menang.

### 3. Sidebar dan topbar — P1

**Current:**

- Sidebar dan topbar sudah deep navy dengan border dan shadow.
- Active nav sudah royal-blue glowing pill.
- Icon asset tetap terlihat dan posisi tidak berubah.
- Topbar hover wrapper sudah diarahkan transparan.

**Reference:**

- Topbar lebih terasa sebagai glass strip dengan light edge dan ambient blue glow.
- Sidebar memiliki depth/inner highlight yang lebih kuat, terutama area logo dan active item.
- Active nav reference lebih luminous tetapi tetap memiliki dark lower shade.

**Kekurangan:**

- Topbar masih lebih solid daripada glass.
- Sidebar background belum memiliki ambient glow lokal yang cukup.
- Active nav sudah paling dekat dengan reference, tetapi highlight/bottom shade masih bisa dibuat lebih kaya.
- Icon chip harus tetap transparan sesuai keputusan user; jangan mengembalikan kotak hover di wrapper icon.

### 4. Tabel dan viewer — P1

**Current:**

- Header sudah royal-blue gradient dengan teks putih.
- Body sudah dark navy dengan zebra row.
- Grid biru-muted dan hover/focus sudah ada.
- Semantic ARKAS pink/hijau/kuning sudah dipertahankan.

**Reference:**

- Header lebih vivid dan menyatu dengan glow biru.
- Body table tetap dark tetapi terasa lebih layered/glass.
- Footer/pagination memiliki panel depth yang lebih jelas.
- Category rows tetap semantic, dengan glow/edge yang lebih terkontrol.

**Kekurangan:**

- Table body masih opaque dan belum memiliki surface layering.
- Table toolbar dan footer masih terlalu mirip panel biasa.
- Shadow table card belum cukup memisahkan table dari background.
- Hover/focus sudah benar secara fungsi tetapi bisa memakai highlight glass yang lebih lembut.

**Catatan:** jumlah kolom, urutan, lebar, tinggi, scroll, pagination, data, dan struktur tidak boleh diubah.

### 5. Dashboard dan chart — P1

**Current:**

- `.school-rekap-dashboard`, `.school-metric-card`, dan `.school-chart-panel` sudah memakai dark base, border, shadow, dan text tokens.
- Donut center sudah dark.
- Legend, axis, grid, label, dan text sudah cukup terbaca.
- Warna data tetap dipertahankan.

**Reference:**

- Metric card memakai accent yang lebih luminous.
- Chart panel memiliki material glass dan separation lebih kuat.
- Grid/axis lebih muted agar data series menjadi fokus.
- Glow pada data/metric lebih terkontrol.

**Kekurangan:**

- Panel chart masih flat dibanding reference.
- Series chart belum memiliki glow/edge yang cukup.
- Metric card belum memiliki perbedaan depth/accent yang sekuat reference.
- Donut/legend sudah terbaca, tetapi belum memiliki glass halo yang halus.

### 6. UNDUH dan PDF/import cards — P1

**Current:**

- Tiga card UNDUH sudah dark navy dengan border/shadow.
- Tombol green/blue sudah glossy.
- Asset icon bernomor sudah terpasang.
- Container icon sudah dibuat transparan untuk menghindari kotak tambahan.

**Reference:**

- Download/PDF card memiliki accent warna dan glass depth yang lebih jelas.
- Card terasa lebih menyatu dengan canvas bercahaya.
- Tombol memiliki highlight top dan shadow pressed yang lebih nyata.

**Kekurangan:**

- Card masih opaque dan belum menangkap ambient glow.
- Accent icon/card belum memiliki halo yang konsisten.
- Deskripsi dan label masih sedikit terlalu redup pada beberapa kondisi.

### 7. Pengaturan Akun dan dropdown — P1/P2

**Current:**

- Account card, section password, section Google, dropdown, dan status sudah dark.
- Input, placeholder, focus ring, button, dan status sudah ditangani.
- Icon container sudah dibuat transparan.

**Kekurangan:**

- Account card masih solid, belum glass.
- Section card belum memiliki perbedaan translucency yang cukup dari outer card.
- Dropdown sudah dark tetapi belum memiliki ambient edge/glass highlight seperti reference.
- Autofill password masih perlu regression khusus agar tidak bocor menjadi light/black text.

### 8. Modal, popup, history, period calendar, toast — P2

**Current:**

- Sebagian besar sudah dark gradient, border, shadow, dan muted text.
- State menu/dropdown sudah konsisten.

**Kekurangan:**

- Belum memakai material glass yang sama dengan card utama.
- Beberapa popup masih terlihat sebagai dark solid box.
- Header/body/footer popup belum selalu memiliki layered separation.

### 9. Controls dan state — P2/P3

**Sudah baik:**

- Button blue/green/red mempertahankan semantic color.
- Input dark dengan blue focus ring.
- Active nav kuat.
- Tooltip native tetap tersedia untuk memberi nama tombol.
- Topbar wrapper hover sudah diarahkan transparan.

**Kekurangan:**

- Hover state beberapa control masih punya rule legacy yang menimpa visual reference pada komponen non-topbar.
- Focus ring baik untuk aksesibilitas tetapi belum selalu memakai glow yang sama dengan reference.
- Active/pressed state pagination dan toolbar bisa lebih konsisten dengan bevel card.

## Audit lintas view

| View | Status skin saat ini | Gap utama |
|---|---|---|
| BKU | Dark konsisten; tabel/document terbaca | Opaque surface, belum glass/ambient glow |
| ARKAS | Paling mendekati karena active nav/table kuat | Card sekolah, toolbar, table depth, ambient glow |
| REKAP SEMESTER | Dashboard/chart sudah dark dan readable | Chart panel/metric card flat, series glow kurang |
| UNDUH | Card dan button konsisten | Download card opaque, accent/glass depth kurang |
| Account dropdown | Dark surface dan text baik | Belum glass, hover edge masih perlu review |
| PENGATURAN AKUN | Input/button readable | Outer/inner card solid, autofill perlu diuji lagi |
| PAJAK/RO/REKAP BELANJA | Shared table skin tersedia | Perlu memastikan viewer/filter surface tidak mengambil light token |
| BA REKON/LAM BA REKON/SPTJM | Document skin tersedia | Document sheet masih solid, highlight belum glass |
| BHP | Dark table/header tersedia | Selector khusus BHP perlu konsistensi dengan shared token |

## Yang tidak termasuk gap / tidak boleh diubah

- Tidak perlu menambah hamburger atau search baru.
- Tidak perlu menambah foto sekolah/card baru.
- Tidak perlu mengubah susunan sidebar/topbar/card/table.
- Tidak perlu mengubah ukuran atau posisi icon.
- Tidak perlu mengganti data, role, API, logic, handler, pagination, parser, upload, export, atau formula.
- Icon asset yang sudah disetujui tetap dipertahankan; hanya container/skin yang boleh disesuaikan.

## Rekomendasi urutan implementasi jika disetujui

1. **P0:** ambient background multi-layer dan token glass scoped di `body[data-theme="dark"]`.
2. **P0:** reusable glass surface untuk seluruh selector card/panel/modal/dropdown.
3. **P1:** table/toolbar/footer dan document surface.
4. **P1:** dashboard metric/chart/donut/glow.
5. **P1:** account settings/autofill regression.
6. **P2:** hover/focus/active polish dan popup consistency.
7. **Verification:** semua 11 tab, semua role yang tersedia, light-theme regression, desktop/mobile, no overflow, no console errors.

## Status audit

**Audit selesai.** Tidak ada file aplikasi yang diubah selama audit ini. Implementasi baru sebaiknya menunggu review user terhadap checklist di atas.
