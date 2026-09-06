# Laporan Gap Skin STEP 7 — 11 Tab vs Referensi

**Tanggal:** 2026-09-04  
**Scope:** analisis visual saja; tidak ada perubahan kode.  
**Baseline:** 11 screenshot project saat ini yang dikirim user.  
**Referensi tunggal:** `sample/ref/rencana perubahan UI/THEMA GELAP UNTUK SEMUA TAB.png`.

## Kesimpulan singkat

Project saat ini **sudah memiliki dark navy dasar**, tetapi belum sepenuhnya meniru skin referensi. Kekurangan utamanya bukan struktur atau susunan, melainkan:

1. depth card dan panel masih lebih datar;
2. glow/border biru pada frame, card, active navigation, dan table container masih kurang konsisten;
3. topbar dan content background belum memiliki lapisan navy/radial glow sekuat referensi;
4. header tabel sudah biru, tetapi belum seragam dalam intensitas gradient, highlight, dan border;
5. body tabel, footer, pagination, dan dokumen belum seluruhnya memakai satu resep surface yang sama;
6. chart/dashboard, modal, dropdown, filter, dan verification surface masih memiliki beberapa override lama yang berbeda;
7. file CSS memiliki beberapa blok dark-theme bertumpuk, sehingga selector lama dan selector final saling menimpa.

**Yang bukan gap STEP 7:** hamburger, global search, foto sekolah, penggantian logo/icon, perubahan ukuran, pemindahan card, perubahan grid, dan penambahan elemen. Semua itu dilarang oleh kontrak.

---

## Target skin yang dipakai

Referensi menunjukkan sistem visual berikut:

- frame: deep navy berlapis, bukan sekadar satu warna gelap;
- content: gradient navy dengan radial blue glow halus;
- sidebar: navy lebih dalam, inner highlight, divider biru lembut;
- active nav: royal-blue gradient, highlight tipis, border, dan glow;
- topbar: navy translucent/solid, bottom border biru, shadow gelap;
- card: navy gradient, border blue-muted, inset top highlight, inset bottom shade, outer shadow;
- tabel: header royal-blue gradient, body dark navy, grid biru tipis, zebra dark, hover blue;
- semantic ARKAS rows: pink/hijau/kuning tetap terlihat tetapi dibuat versi dark;
- tombol: blue/green/red semantic gradient dengan glossy highlight dan dark shadow;
- dokumen/chart/modal/dropdown: memakai surface dark yang sama;
- teks: heading pale white, label/subtitle muted blue, angka utama high contrast;
- icon/image: tetap asset existing, tanpa recolor atau penggantian.

---

## Gap bersama yang terlihat di semua tab

| Area | Kondisi project sekarang | Kekurangan terhadap referensi | Prioritas |
|---|---|---|---|
| Frame body/content | Sudah dark navy, tetapi beberapa area tampak satu bidang gelap | Referensi memiliki beberapa layer navy dan radial glow yang membuat panel utama lebih terangkat | Tinggi |
| Sidebar | Sudah navy dan active item biru | Gradient/inner highlight, divider, dan blue glow belum selalu terasa sekuat referensi | Tinggi |
| Topbar | Sudah dark | Bottom border dan depth/shadow masih kurang menyatu dengan frame referensi | Tinggi |
| Active nav | Sudah royal blue | Glow dan bevel perlu lebih konsisten; normal nav juga perlu muted blue-white yang seragam | Tinggi |
| Card/panel | Sudah memakai gradient/border pada sebagian besar selector | Resep 3D belum konsisten: ada panel yang hanya berganti background tanpa inset highlight dan bottom shade | Tinggi |
| Border | Sudah biru-muted di beberapa komponen | Intensitas border berbeda-beda antara editor, viewer, dokumen, chart, dan download card | Sedang |
| Shadow/glow | Ada shadow dan glow | Beberapa card terlalu flat; referensi memakai kombinasi shadow gelap + highlight biru tipis | Tinggi |
| Judul/label | Umumnya sudah terang | Muted label dan subtitle masih tidak seragam antar tab | Sedang |
| Table header | Umumnya sudah royal blue | Gradient/highlight/border perlu dinormalisasi ke satu resep | Tinggi |
| Table body | Sudah dark zebra | Beberapa viewer/table perlu konsistensi row-alt, grid, hover, dan text color | Tinggi |
| Pagination/footer | Sudah ada dark treatment | Footer dan active page belum selalu memiliki depth/glow yang sama seperti reference | Sedang |
| Controls | Banyak tombol sudah diberi gradient | Beberapa outline/ghost/button state masih tampak flat atau berbeda resep | Sedang |
| Modal/dropdown | Sebagian sudah dark | Perlu satu surface/border/shadow token yang konsisten | Sedang |
| Chart/dashboard | Sudah ada dark selectors | Axis/grid/legend/panel depth masih perlu diseragamkan; asset icon tetap dipertahankan | Tinggi |
| Verification surface | Ada override lama yang sengaja masih memakai bidang biru muda | Ini adalah bright surface yang belum mengikuti dark skin penuh; perlu keputusan sesuai scope verification | Sedang |

---

## Gap per 11 tab

### 1. ARKAS

**Status:** dark skin dasar sudah terlihat, tetapi masih paling jelas berbeda dari referensi utama.

Yang masih kurang:

- school-info card perlu surface navy 3D yang lebih dalam dan inset highlight yang lebih konsisten;
- summary card biru/orange perlu depth dan accent glow seperti referensi;
- PDF/import card perlu menyatu dengan surface navy, sementara accent merah tetap dipertahankan;
- table container perlu border/glow biru yang lebih kuat;
- header tabel perlu royal-blue gradient yang lebih seragam dari kiri ke kanan;
- body row dark dan semantic pink/hijau/kuning perlu konsisten pada seluruh baris kategori;
- footer/pagination perlu surface navy dan active page glow yang sama dengan active nav;
- judul, label, angka, dan subtitle perlu token contrast yang sama dengan tab lain.

**Tidak perlu dilakukan:** menambah foto sekolah, mengubah susunan school card, menambah hamburger/search, mengganti logo/icon.

### 2. BKU

**Status:** struktur dan dark skin dasar sudah tersedia, tetapi tabel/editor masih belum sepenuhnya terasa sebagai satu panel 3D.

Yang masih kurang:

- school-info, metric card, dan PDF card belum selalu memakai depth yang sama;
- table toolbar dan table footer perlu surface yang lebih jelas berbeda dari body tabel;
- header biru perlu highlight/bevel yang konsisten;
- editable cell hover/focus perlu tetap terbaca tanpa terlihat seperti warna abu-abu terpisah;
- tombol Review PDF, Unduh Excel, Unduh PDF perlu satu resep shadow/gloss;
- row text dan grid line perlu lebih dekat ke pale-blue/dark-grid referensi.

### 3. PAJAK

**Status:** tab ini terutama berupa viewer table dan membutuhkan normalisasi skin shared.

Yang masih kurang:

- panel/viewer background dan table wrapper perlu surface dark yang lebih terangkat;
- table header harus memakai resep royal-blue yang sama dengan ARKAS/BKU;
- body rows perlu dark navy zebra, bukan hanya warna gelap umum;
- text panjang pada kolom uraian perlu muted/pale contrast yang konsisten;
- editable/highlight state perlu memakai blue focus token yang sama;
- border luar tabel dan grid internal perlu terlihat tetapi tidak terlalu terang.

### 4. REKAP SEMESTER

**Status:** paling bergantung pada skin dashboard/chart bersama.

Yang masih kurang:

- outer dashboard/table panel perlu dark navy 3D dengan border/glow;
- header grouped table perlu royal-blue gradient bertingkat yang konsisten;
- row data perlu dark body dan selected/validasi tetap semantic;
- metric card perlu surface, border, dan shadow yang sama dengan referensi;
- chart panel perlu background navy yang jelas berbeda dari dashboard shell;
- chart axis/grid/legend/label perlu muted blue-white, bukan warna default/light;
- donut center perlu mengikuti surface panel, bukan warna light hard-coded;
- icon PNG glossy tetap dipertahankan tanpa recolor.

### 5. RO

**Status:** viewer table sudah dapat mengikuti skin shared, tetapi baseline terang sebelumnya menunjukkan area besar yang mudah tetap putih jika selector tidak lengkap.

Yang masih kurang:

- seluruh `#view-wrap` dan table wrapper harus selalu memiliki dark surface;
- title row/group header perlu surface navy, bukan white/light fallback;
- header RO perlu royal-blue gradient yang sama dengan tabel lain;
- body text, grid, zebra, hover, dan selected state perlu konsisten;
- kolom panjang dan numeric cell perlu pale-blue contrast;
- outer border dan shadow panel perlu mengikuti resep table-card.

### 6. REKAP BELANJA

**Status:** membutuhkan dua kelompok skin sekaligus: grouped table dan dashboard chart.

Yang masih kurang:

- grouped header pendapatan/belanja perlu blue gradient dan divider yang lebih tegas;
- body row dan saldo/angka perlu dark navy dengan grid biru tipis;
- dashboard shell, metric cards, dan chart panels perlu depth yang sama;
- donut, bar, dan trend chart perlu grid/axis/legend dark-theme yang seragam;
- semantic data colors blue/green/yellow/pink harus tetap dipertahankan;
- chart panel border dan shadow belum boleh jatuh kembali ke token light.

### 7. BA REKON

**Status:** document sheet sudah memiliki dark treatment, tetapi perlu diperiksa agar seluruh surrounding panel dan isi dokumen konsisten.

Yang masih kurang:

- outer document viewer dan document sheet harus sama-sama dark navy;
- paper-like inner sheet perlu border/inset highlight yang tidak terlalu terang;
- teks dokumen harus pale white dengan muted secondary text;
- highlighted total/summary rows perlu blue surface dan border yang jelas;
- document table/border/grid harus memakai dark-grid token yang sama dengan tabel data;
- tidak boleh ada white fallback pada wrapper atau modal viewer.

### 8. LAM BA REKON

**Status:** pola gap sama dengan BA REKON, terutama pada document table.

Yang masih kurang:

- document sheet dan surrounding panel perlu satu gradient navy;
- header document table perlu royal blue;
- body document table perlu dark navy zebra/grid;
- angka total dan highlight perlu blue-white contrast;
- border dokumen perlu blue-muted, bukan border light default;
- shadow/inset highlight perlu mengikuti semua document panel lain.

### 9. SPTJM

**Status:** document-heavy; skin harus fokus pada keterbacaan teks dan highlight ringkasan.

Yang masih kurang:

- background sheet dan wrapper harus tetap dark saat scrolling;
- heading dokumen perlu pale white dan hierarchy tetap jelas;
- isi paragraf perlu muted/pale text yang tidak tenggelam;
- blue highlight untuk jumlah/total perlu memakai hover/selected token reference;
- border, shadow, dan inset pada dokumen harus sama dengan BA REKON/LAM BA REKON;
- tidak boleh ada section putih yang muncul dari rule dokumen lama.

### 10. BHP

**Status:** editor/table tab; secara visual harus mengikuti BKU dengan accent dan label BHP existing.

Yang masih kurang:

- school-info/metric/PDF cards perlu resep surface yang sama dengan BKU;
- table header harus royal blue konsisten;
- body rows, grid, hover, editable focus, dan action/delete text perlu contrast dark;
- selector khusus BHP perlu dicek agar tidak memiliki fallback warna sendiri yang berbeda;
- ada selector lama `body[data-theme="dark"] body[data-module="bhp"] thead th` yang secara CSS tidak match karena `body` tidak menjadi descendant dari `body`; aturan header BHP perlu dinormalisasi tanpa mengubah struktur.

### 11. UNDUH

**Status:** download cards sudah merupakan card visual, tetapi perlu masuk penuh ke sistem surface STEP 7.

Yang masih kurang:

- download card perlu navy gradient, blue-muted border, inset highlight, dan dark shadow;
- icon container existing tetap dipertahankan, hanya surface/card skin yang boleh berubah;
- deskripsi perlu muted blue-white;
- tombol Excel/PDF/template perlu semantic green/blue gradient dan hover/active state yang seragam;
- grid background harus menyatu dengan content frame;
- tidak boleh ada white/light fallback pada card atau area kosong panel.

---

## Prioritas perbaikan skin, tanpa mengubah struktur

### Prioritas 1 — shared frame

Selector utama:

- `body[data-theme="dark"]`
- `.app-shell`
- `.main-col`
- `.content`
- `.topbar`
- `.sidebar`
- `.side-logo`
- `.sidebar-label`
- `.nav-item`
- `.nav-item.active`
- `.search-pill`
- `.icon-btn`

Tujuan: membuat semua tab langsung terlihat berasal dari satu sistem navy 3D.

### Prioritas 2 — reusable surfaces

Selector utama:

- `.school-info`
- `.sum-card`
- `.import-box`
- `.table-card`
- `.table-toolbar`
- `.table-footer`
- `.doc-sheet`
- `.chart-card`
- `.filter-card`
- `.stat-box`
- `.download-grid .dl-card`
- modal/dropdown/history/period popup

Tujuan: menghilangkan perbedaan depth dan fallback light antar komponen.

### Prioritas 3 — tabel dan state

Selector utama:

- `thead th`
- `tbody td`
- `tbody tr`
- `#view-wrap td`
- `.doc-table td/th`
- `.page-btn`
- `.page-btn.active`
- `[contenteditable]:focus`
- `.arkas-row-group1/2/3`
- `.btn-blue/.btn-green/.btn-outline/.btn-ghost/.btn-del`

Tujuan: semua tab data memakai header, body, grid, hover, focus, semantic row, footer, dan button state yang sama.

### Prioritas 4 — dashboard/document special surfaces

Selector utama:

- `.school-rekap-dashboard`
- `.school-metric-card`
- `.school-chart-panel`
- `.school-donut`
- `.school-donut-legend`
- `.school-chart-grid-lines`
- `.school-trend-chart`
- `.doc-sheet`
- `.doc-hl`
- `.doc-table`

Tujuan: chart dan dokumen tidak terasa memakai skin berbeda dari editor/table.

---

## Catatan implementasi CSS saat ini

`public/style.css` sekarang memiliki beberapa blok `body[data-theme="dark"]` yang bertumpuk, termasuk blok lama, blok dark-theme utama, `STEP 7 — FINAL DARK NAVY 3D CASCADE`, dan `STEP 7 VISUAL MATCH PASS`. Secara runtime blok paling bawah menang untuk selector yang sama, tetapi tumpukan ini menyebabkan:

- sulit mengetahui token mana yang aktif;
- risiko tab tertentu memakai override lama;
- beberapa selector khusus tidak match atau tertimpa;
- visual antar tab belum terjamin satu resep.

Ini adalah masalah konsistensi CSS, bukan alasan untuk mengubah struktur. Langkah aman berikutnya adalah konsolidasi **di dalam `public/style.css` saja**, dengan tetap mempertahankan semua dimensi/layout dan asset existing.

## Hal yang belum bisa dinilai dari screenshot

- hover/active/focus semua control;
- account menu, theme menu, period popup, history modal;
- light-theme regression;
- semua role pada setiap tab;
- viewport tablet/mobile untuk semua tab.

Bagian tersebut harus diverifikasi lewat render/browser, bukan diasumsikan dari screenshot statis.
