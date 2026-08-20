# Analisis Perubahan Style dan Warna Dashboard

## Status dan batasan scope

- **Mode kerja:** analisis, perundingan, dan implementasi bertahap.
- **Perubahan kode:** perubahan kontrol tab dan perapihan tabel sudah dilakukan; skin visual navy 3D masih ditunda.
- **Referensi target:** gambar pertama — nuansa dashboard navy 3D, glow biru, card ber-depth, tombol glossy, dan tabel ber-header royal blue.
- **Tampilan saat ini:** gambar kedua — dashboard dalam tema gelap dengan card dan tabel yang lebih datar.
- **Cakupan penerapan:** seluruh tab dashboard, bukan hanya ARKAS.
- **File yang direncanakan untuk skin visual:** hanya `public/style.css`.
- **File yang sudah berubah pada tahap pendahuluan/perapihan tabel:** `public/index.html`, `public/app.js`, dan `public/style.css`.

### Yang sengaja tidak diubah

- Susunan layout dan posisi elemen.
- Lebar sidebar, tinggi topbar, padding utama, dan ukuran area konten.
- Urutan menu dan susunan toolbar.
- Struktur HTML, ID elemen, dan class yang sudah ada.
- Parser, API, state, upload PDF, edit data, pagination, dan export.
- Isi/data, nama sekolah, jumlah baris, dan perhitungan angka.
- Fungsi atau perilaku tombol.
- Penambahan hamburger, search bar global, foto sekolah, card baru, atau elemen UI baru.

## 1. Kesimpulan singkat

Struktur project sudah cukup untuk mendapatkan karakter visual gambar pertama tanpa mengubah layout. Fokus redesign adalah membuat sistem visual yang konsisten di seluruh tab melalui CSS:

1. **Background:** navy gelap berlapis dengan gradient halus dan glow terkontrol.
2. **Card:** gradient navy, border biru, bevel, inner highlight, dan shadow 3D.
3. **Tombol:** gradient biru/hijau, outline, highlight, shadow, dan state hover/active yang konsisten.
4. **Tabel:** header royal blue, body dark navy yang mudah dibaca, garis grid biru, zebra row, hover, dan warna kategori yang konsisten.
5. **Sidebar/topbar:** hanya warna, background, border, shadow, ikon, dan active state yang disesuaikan; posisi dan ukurannya tetap.
6. **Typography/icon:** hanya warna, bobot, dan kontras yang disesuaikan; tidak mengganti struktur atau aset.

Hasil yang dituju adalah **layout sekarang dengan skin visual seperti gambar pertama**, diterapkan konsisten ke BKU, BHP, ARKAS, PAJAK, REKAP TRIWULAN, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, UNDUH, dan PENGATURAN.

---

## 2. Rencana perubahan CSS-only per kategori visual

### A. Background global dan area konten

**Target visual:** navy gelap bernuansa biru, dengan gradient halus dan glow biru seperti referensi pertama.

**Selector yang diarahkan:** `body`, `.app-shell`, `.main-col`, `.content`, serta token `:root` dan `body[data-theme="dark"]` di `public/style.css`.

**Perubahan yang diusulkan:**

- Menggeser background dari hitam kebiruan datar ke navy berlapis.
- Menambahkan gradient vertikal/radial yang halus pada area konten.
- Menetapkan satu palet global: navy dasar, blue royal, cyan highlight, border blue-muted, dan text high-contrast.
- Menjaga agar glow tidak berlebihan dan tidak mengganggu keterbacaan.

**Yang tidak berubah:** padding, posisi panel, tinggi area, dan struktur konten.

---

### B. Sidebar dan topbar — visual saja

**Target visual:** sidebar/topbar navy gelap seperti referensi pertama, dengan active item, ikon, dan aksen biru yang lebih terang.

**Selector yang diarahkan:** `.sidebar`, `.side-logo`, `.sidebar-label`, `.nav-item`, `.nav-item.active`, `.nav-item:hover`, `.nav-ico`, `.topbar`, `.doc-block`, `.icon-btn`, `.avatar`, `.search-pill` jika elemen tersebut memang sudah ada.

**Perubahan yang diusulkan:**

- Mengubah background sidebar dan topbar menjadi gradient navy-blue yang lebih dalam.
- Menguatkan warna teks dan ikon agar lebih jelas di atas background gelap.
- Membuat active navigation memakai gradient royal blue, highlight tipis, border halus, dan glow.
- Menyesuaikan warna badge, avatar, ikon topbar, divider, dan border agar satu palet dengan referensi.
- Mengatur shadow/glow visual pada topbar dan active item tanpa mengubah dimensi atau posisi.

**Yang tidak dilakukan:**

- Tidak menambah tombol hamburger.
- Tidak menambah search pill baru.
- Tidak mengubah urutan menu, lebar sidebar, tinggi topbar, padding, gap, atau posisi elemen.
- Tidak mengubah fungsi account menu dan tombol topbar.

---

### C. Judul halaman dan teks UI

**Target visual:** judul, subtitle, label, dan angka memiliki kontras yang tepat terhadap background navy.

**Selector yang diarahkan:** `.page-head`, `.page-head h2`, `.period`, `.si-label`, `.si-item b`, `.sum-label`, `.sum-value`, `.import-file`, `.import-hint`, `.table-toolbar`, dan label UI lain yang sudah ada.

**Perubahan yang diusulkan:**

- Mengubah warna judul menjadi putih/blue-white yang lebih tegas.
- Mengubah subtitle dan label menjadi muted-blue yang tetap terbaca.
- Menyesuaikan warna angka utama agar kontras tinggi.
- Menggunakan text-shadow hanya jika diperlukan untuk keterbacaan, bukan untuk mengubah layout.

**Yang tidak berubah:** ukuran font, line-height, margin, padding, dan posisi teks.


---

### D. Judul halaman

#### Target gambar pertama

- Judul `RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (ARKAS)` lebih menonjol dan terasa sebagai bagian dari panel header.
- Subtitle periode berada tepat di bawah judul dengan kontras yang cukup.
- Area judul terlihat lebih dekat dengan kartu utama dan tidak terlalu banyak ruang kosong.

#### Kondisi project saat ini

- Markup judul berada di `.page-head` pada `public/index.html`.
- Nilai judul diisi dinamis oleh `renderEditor()` di `public/app.js`.
- CSS dark mode sudah mengatur warna judul menjadi terang.
- Secara struktur sudah benar, tetapi ukuran, jarak, dan bobot visual masih lebih datar dibanding target.

#### Usulan perubahan

- Pertahankan teks dinamis dan jangan hardcode nama sekolah/periode.
- Naikkan sedikit bobot/kontras judul, tetapi jangan memakai glow teks berlebihan.
- Kurangi jarak kosong antara judul dan top row.
- Tambahkan alignment yang konsisten dengan panel kartu di bawahnya.

**Prioritas:** wajib, tetapi hanya perubahan CSS/spacing.

---

### D. Semua card dashboard

**Target visual:** card memiliki nuansa raised/3D seperti referensi pertama tanpa mengubah ukuran atau susunannya.

**Selector yang diarahkan:** `.school-info`, `.sum-card`, `.import-box`, `.table-card`, `.chart-card`, `.doc-sheet`, `.stat-box`, `.settings-meta .sum-card`, dan card lain yang sudah tersedia.

**Perubahan yang diusulkan:**

- Menggunakan gradient navy yang berbeda tipis antara permukaan card dan background.
- Menambahkan border biru-muted/blue-glow yang tipis.
- Menambahkan kombinasi outer shadow, inner top highlight, dan inner bottom shade.
- Menggunakan radius yang sudah ada; tidak mengubah ukuran atau posisi card.
- Membedakan accent card dengan warna blue/cyan, orange/gold, green, dan red sesuai fungsi yang sudah ada.
- Menjaga warna isi card, angka, label, dan icon agar kontras.

**Yang tidak dilakukan:**

- Tidak menambah foto sekolah.
- Tidak menambah card baru.
- Tidak mengubah grid, jumlah kolom, urutan card, lebar, tinggi, padding, atau gap.
- Tidak mengubah ID atau isi data dinamis.

---

### E. Metric card dan PDF card

**Target visual:** card metric dan PDF memiliki accent warna berbeda tetapi tetap berada dalam satu sistem navy 3D.

**Selector yang diarahkan:** `.sum-card`, `.sum-ico`, `.sum-label`, `.sum-value`, `.import-box`, `.pdf-icon`, `.import-file`, `.import-hint`, `.btn-ghost`.

**Perubahan yang diusulkan:**

- Metric data memakai accent biru/cyan.
- Total nominal memakai accent orange/gold.
- PDF import memakai accent merah yang tetap harmonis dengan background navy.
- Menyesuaikan border, glow, bevel, shadow, dan warna teks.
- Mempertahankan aset ikon yang sudah dipakai.

**Yang tidak berubah:** susunan metric/PDF card, ukuran card/icon, isi nilai, dan fungsi upload/ganti PDF.

---

### F. Toolbar dan seluruh tombol

**Target visual:** tombol terlihat glossy/raised seperti referensi pertama, tetapi posisi, ukuran, label, dan fungsi tetap sama.

**Selector yang diarahkan:** `.btn-green`, `.btn-blue`, `.btn-outline`, `.btn-ghost`, `.btn-review-pdf`, `.btn-viled-file`, `.btn-del`, `.page-btn`, `.link-add`, serta `.table-toolbar`.

**Perubahan yang diusulkan:**

- Tombol biru memakai gradient royal blue/cyan, border halus, highlight atas, dan blue shadow.
- Tombol hijau memakai gradient green dengan highlight dan shadow hijau.
- Tombol outline memakai background navy gelap dengan border blue dan teks blue-white.
- Tombol merah/delete mempertahankan fungsi destruktif tetapi memakai red accent yang jelas.
- State hover memakai brightness/glow ringan; state active memakai shadow lebih kecil agar terasa ditekan.
- Toolbar diberi background, border, dan shadow yang lebih kuat tanpa mengubah susunannya.

**Yang tidak berubah:** dimensi tombol, padding, gap, label, handler, urutan, dan posisi toolbar.

---

### G. Header dan isi semua tabel

**Target visual:** seluruh tabel memiliki header royal blue, body navy yang terbaca, grid biru tipis, dan accent kategori yang konsisten seperti referensi pertama.

**Selector yang diarahkan:** `table`, `thead th`, `tbody td`, `tbody tr`, `#data-table`, `#view-wrap table`, `#view-wrap td`, `.doc-table`, `.table-card`, `.table-toolbar`, dan selector baris kategori ARKAS yang sudah ada.

**Perubahan yang diusulkan:**

- Header semua tabel memakai gradient royal blue dengan teks putih.
- Body tabel memakai dua tingkat navy/blue untuk zebra row.
- Border cell memakai blue-muted yang tipis tetapi terlihat.
- Hover memakai blue highlight yang jelas.
- Focus/editable cell memakai blue/cyan highlight tanpa menghilangkan keterbacaan teks.
- Warna group1/group2/group3 ARKAS dipertahankan sebagai semantic highlight, dengan versi yang tetap terbaca di mode dark.
- Warna tabel dokumen dan viewer diselaraskan agar tidak terasa berasal dari tema yang berbeda.
- Warna angka, kode, label, dan tombol aksi disesuaikan dengan palet navy/blue/red.

**Yang tidak berubah:** jumlah kolom, nama kolom, urutan kolom, lebar minimum, tinggi layout, scroll, pagination logic, data, dan struktur tabel.

---

### H. Footer tabel dan pagination

**Target visual:** footer tetap berada di posisi sekarang, tetapi memakai navy surface, border biru, dan pagination active royal blue.

**Selector yang diarahkan:** `.table-footer`, `#page-info`, `.pager`, `.page-btn`, `.page-btn.active`, `.page-ellipsis`.

**Perubahan yang diusulkan:**

- Mengubah warna footer menjadi navy surface yang berbeda tipis dari body tabel.
- Mengubah border atas menjadi blue-muted.
- Membuat tombol page aktif royal blue dengan glow ringan.
- Membuat tombol page normal menggunakan navy surface dan border biru.

**Yang tidak berubah:** posisi footer, tinggi footer, cara pagination bekerja, jumlah halaman, dan area scroll.

---

### I. Typography, icon, dan micro-detail

**Target visual:** font dan ikon tetap sama, tetapi kontras dan accent warnanya lebih dekat dengan referensi pertama.

**Selector yang diarahkan:** `.ico`, `.nav-ico`, `.icon-btn`, `.menu-item-ico`, `.sum-ico`, `.pdf-icon`, label, value, dan text color yang sudah ada.

**Perubahan yang diusulkan:**

- Mengubah ikon sidebar menjadi putih/blue-white agar tidak tenggelam.
- Mengubah ikon topbar dan card ke accent biru, cyan, orange, green, atau red sesuai fungsi.
- Menguatkan warna angka utama dan judul.
- Menggunakan glow hanya pada elemen utama: active nav, card, tombol, dan border tabel.
- Merapikan override dark theme yang saling tumpang tindih hanya di `public/style.css`.

**Yang tidak berubah:** jenis font, ukuran font, ukuran ikon, bentuk ikon, dan posisi ikon.

---

## 3. File yang akan diubah saat eksekusi

### Satu-satunya file yang direncanakan untuk diubah

- `public/style.css`
  - token warna dan background;
  - sidebar dan topbar;
  - seluruh card;
  - seluruh tombol;
  - seluruh tabel dan footer pagination;
  - icon, border, shadow, bevel, hover, dan focus state.

### File yang tidak akan disentuh

- `public/index.html`
- `public/app.js`
- `server.js`
- `lib/parser.js`
- `lib/engine.js`
- `lib/xlsx-ops.js`
- endpoint API
- template Excel/PDF

### Batas teknis

Perubahan akan dibuat dengan selector CSS yang sudah tersedia. Tidak ada penambahan markup, ID, class, event handler, data, atau asset baru.

---

## 4. Paket perubahan visual yang disepakati untuk dibahas

### Paket A — Background dan surface

1. Background body, shell, main column, dan content menjadi navy-blue berlapis.
2. Card, toolbar, tabel, viewer, dan dokumen memakai surface navy yang sedikit berbeda agar memiliki depth.
3. Border memakai blue-muted dan highlight memakai cyan/blue transparan.
4. Shadow memakai kombinasi dark shadow dan blue glow yang terkontrol.

### Paket B — Card

1. Semua card mengikuti resep 3D yang sama: gradient, border, inner highlight, inner shade, dan outer shadow.
2. Card metric memakai accent blue/cyan atau orange/gold sesuai fungsi yang sudah ada.
3. PDF card memakai red accent.
4. Tidak ada perubahan susunan, dimensi, atau isi card.

### Paket C — Tombol

1. Tombol biru menjadi royal-blue glossy.
2. Tombol hijau menjadi green glossy.
3. Tombol outline menjadi dark/navy surface dengan border biru.
4. Tombol delete tetap red accent.
5. Hover, focus, dan active state diberi brightness/glow/shadow yang konsisten.
6. Tidak ada perubahan label, handler, posisi, atau ukuran tombol.

### Paket D — Tabel

1. Header semua tabel menjadi royal blue dengan teks putih.
2. Body semua tabel memakai dark navy/blue zebra row.
3. Grid memakai garis biru tipis.
4. Hover/focus memakai blue highlight.
5. Warna baris kategori ARKAS tetap dipertahankan dan disesuaikan kontrasnya.
6. Viewer, tabel dokumen, dan tabel pengaturan mengikuti palet yang sama.
7. Tidak ada perubahan jumlah kolom, urutan kolom, data, scroll, atau pagination logic.

### Paket E — Sidebar/topbar/teks/icon

1. Sidebar dan topbar mendapat navy gradient, border, dan shadow yang lebih serasi.
2. Active nav mendapat royal-blue gradient dan glow.
3. Ikon dan teks mendapat kontras yang lebih tinggi.
4. Judul, subtitle, label, dan angka memakai warna high-contrast/muted-blue.
5. Tidak ada perubahan layout, ukuran, posisi, font, atau aset.

---

## 5. Hal yang sebaiknya dipertahankan

- Nama dan urutan menu yang sekarang.
- ARKAS tetap memakai panel editor yang sama dengan BKU/BHP.
- Upload PDF, parsing, editing cell, tambah/hapus baris, export Excel, dan export PDF.
- Data sekolah dan periode tetap dinamis dari `state.meta`/hasil upload.
- Warna kategori baris ARKAS sebagai penanda semantic.
- Theme selector `light/dark/system` dan account menu.
- Aksesibilitas dasar: tombol tetap berupa `<button>`, input tetap punya ID, dan alt text aset tidak dihilangkan.

---

## 6. Risiko dan perhatian implementasi

1. **Selector global:** karena style akan diterapkan ke semua tab, perubahan pada selector umum seperti `thead th`, `.table-card`, `.sum-card`, dan `body[data-theme="dark"]` harus diuji pada editor, viewer, dokumen, dan pengaturan.
2. **Override dark theme bertingkat:** `public/style.css` memiliki beberapa blok dark theme. Selector yang tumpang tindih harus dirapikan agar warna final konsisten.
3. **Keterbacaan kategori:** warna group ARKAS harus tetap terbaca di atas background dark dan tidak rusak oleh aturan zebra/hover.
4. **Aset tidak berubah:** tidak ada pemindahan atau penggantian aset; path `/ref-assets` tetap seperti sekarang.
5. **Tidak mengubah layout:** perubahan padding, width, height, gap, margin, grid, flex, atau positioning harus dihindari kecuali benar-benar diperlukan untuk memperbaiki konflik warna—dan harus dibahas terlebih dahulu.
6. **Risiko lintas tab:** selector harus diperiksa agar tidak membuat tombol, tabel, atau dokumen di tab lain kehilangan kontras.

---

## 7. Keputusan scope untuk dirundingkan

Scope yang saya tangkap dari arahan user adalah:

> **Menerapkan skin visual seperti gambar pertama ke semua tab, hanya melalui CSS: background, warna surface, card, tombol, tabel, sidebar/topbar, icon, border, shadow, hover, dan focus. Tidak mengubah susunan layout, posisi, ukuran, struktur HTML, fungsi, data, atau asset.**

### Konfirmasi detail visual yang sudah disepakati

1. **Baris kategori ARKAS:** tetap mengikuti karakter referensi pertama—pink, hijau, dan kuning—tetapi dibuat sedikit lebih gelap agar menyatu dengan dark theme navy.
2. **Glow:** dibuat cukup kuat seperti screenshot pertama, terutama pada active navigation, card, tombol utama, border tabel, dan panel penting.
3. **Tabel viewer/dokumen:** body tabel ikut memakai dark navy penuh, bukan hanya header dan border.
4. **Mode tema:** skin visual akan disiapkan agar dapat konsisten pada `light`, `dark`, dan `system`; namun eksekusi pertama difokuskan pada mode `dark` terlebih dahulu.

### Status sebelum eksekusi skin visual

Eksekusi skin CSS **ditunda sementara**. Sebelum perubahan visual diterapkan, user ingin menyelesaikan perubahan pada beberapa tab terlebih dahulu agar skin final tidak mengganggu pekerjaan tersebut.

### Perubahan tab pendahuluan yang sudah diterapkan

Perubahan berikut sudah dikerjakan sebelum skin visual:

1. **PAJAK:** judul tetap, tetapi subtitle template, status jumlah baris, dan tombol `Muat 200 baris lagi` dihilangkan dari panel viewer.
2. **REKAP TRIWULAN:** subtitle template, status jumlah baris, tombol `Muat 200 baris lagi`, dan grafik dihilangkan. Kotak pencarian tetap dipertahankan dan dipindahkan ke sisi kanan baris judul `REKAP TRIWULAN`.
3. **RO:** subtitle template, status jumlah baris, kotak pencarian, dan tombol `Muat 200 baris lagi` dihilangkan.
4. **REKAP BELANJA:** subtitle template, status jumlah baris, kotak pencarian, tombol `Muat 200 baris lagi`, dan grafik dihilangkan.
5. **BA REKON:** subtitle template, status `BA REKON — dokumen`, dan tombol `Muat 200 baris lagi` dihilangkan; isi dokumen tetap dipertahankan.
6. **LAM BA REKON:** subtitle template, status `LAM BA REKON — dokumen`, dan tombol `Muat 200 baris lagi` dihilangkan; isi dokumen tetap dipertahankan.
7. **SPTJM:** subtitle template, status `SPTJM — dokumen`, dan tombol `Muat 200 baris lagi` dihilangkan; isi dokumen tetap dipertahankan.

File yang berubah untuk pekerjaan tab pendahuluan:

- `public/index.html`: panel viewer disederhanakan.
- `public/app.js`: kontrol viewer dibuat kondisional per tab dan pemanggilan grafik dihapus.
- `public/style.css`: hanya ditambahkan aturan posisi kotak pencarian REKAP TRIWULAN; belum ada perubahan skin warna/card/background.

Aturan kerja yang dikunci:

- Jangan mulai mengubah `public/style.css` sebelum perubahan tab pendahuluan selesai dan disepakati.
- Perubahan tab pendahuluan akan dipisahkan dari pekerjaan skin visual.
- Setelah perubahan tab pendahuluan selesai, lakukan baseline ulang lalu terapkan skin CSS global.
- Saat skin diterapkan, tetap hanya mengubah style visual dan tidak mengubah layout, posisi, struktur HTML, fungsi, data, atau asset.

### Informasi yang diperlukan sebelum lanjut

Mohon kirim daftar tab yang ingin diubah lebih dulu beserta perubahan masing-masing, misalnya:

- Nama tab: `PAJAK`, `RO`, atau tab lain.
- Bagian yang diubah: judul, kolom tabel, data, tombol, filter, atau perilaku tertentu.
- Hasil akhir yang diinginkan.
- Apakah perubahan tersebut boleh menyentuh `index.html`, `app.js`, atau file backend terkait.

## Rekomendasi urutan kerja

1. Selesaikan perubahan fungsional/struktur pada tab yang kamu pilih.
2. Uji tab-tab tersebut dalam kondisi theme saat ini.
3. Ambil baseline visual terbaru setelah perubahan tab selesai.
4. Terapkan skin dark navy 3D ke seluruh tab.
5. Uji ulang semua tab, termasuk editor, viewer, dokumen, dan pengaturan.
6. Setelah mode dark stabil, baru siapkan penerapan style yang sama untuk `light` dan `system`.

## 8. Perapihan tabel yang sudah diterapkan

1. Semua header kolom tabel editor, viewer, dokumen, dan Pengaturan dibuat rata tengah.
2. Header synthetic `#` pada tabel editor diganti menjadi `NO`.
3. Kolom nominal editor memakai format Indonesia dengan pemisah titik, termasuk nilai `0`.
4. Kolom nominal viewer dikenali dari label seperti JUMLAH, TOTAL, SALDO, SALUR, BELANJA, PENDAPATAN, PENERIMAAN, PENGELUARAN, REALISASI, HARGA, TARIF, PAJAK, SISA, JML, NILAI, dan DANA; nilainya rata kanan dan diformat dengan pemisah titik, termasuk `0`.
5. Kolom nominal Pengaturan (`Pagu`, `Salur Tahap I`, dan `B. Modal`) diformat dan diratakan ke kanan.
6. Lebar tabel editor, viewer, dokumen, dan Pengaturan tetap memakai baseline layout; tidak ada perubahan global `max-content`/auto-width yang dapat mengacak tabel.
7. Teks panjang tetap memakai perilaku pemotongan/ellipsis yang sudah ada; isi teks tidak diubah.
8. Skin visual navy 3D dan glow global belum diterapkan.

## 9. Perubahan khusus tab ARKAS yang sudah diterapkan

1. Header `NO URUT` pada ARKAS ditampilkan sebagai `NO`.
2. Kolom `AKSI` dihapus hanya dari ARKAS; BKU dan BHP tetap mempertahankan kolom aksi.
3. Kolom `URAIAN` diberi ruang lebih besar hanya pada ARKAS, dengan lebar kolom lain dikunci agar kode tidak meluber dan total tabel tetap stabil.
4. Parser PDF ARKAS sekarang mengenali row total tanpa nomor dengan label `Jumlah` dan lima nominal: `JUMLAH` serta `TRIWULAN 1-4`.
5. Row total ditempatkan paling bawah, tidak dihitung sebagai jumlah baris data, dan tidak ikut menggandakan perhitungan card total.
6. Row total ikut dikirim oleh `payloadArkas()` dan ditulis oleh export RKAS ke file Excel.
7. Sample SIDAMEKAR tervalidasi: 295 data + 1 row total; total `139.650.000` dan empat triwulan `34.912.500`.
8. Sample KALIMEKAR tervalidasi: 329 data + 1 row total; total `124.450.000`, `31.914.600`, `30.310.400`, `35.309.000`, dan `26.916.000`.
9. Skin visual navy 3D global tetap belum diterapkan.

## 10. Detail ARKAS terbaru

1. Card ringkasan ARKAS memakai proporsi khusus `.78fr 1.22fr`: JUMLAH DATA dipadatkan dan TOTAL RINCIAN diperlebar.
2. Lebar kolom ARKAS dibuat proporsional khusus ARKAS dengan total 100%: NO 3.2%, KODE REKENING 8%, KODE PROGRAM 8%, URAIAN 32%, VOLUME 6%, SATUAN 6%, TARIF HARGA 8%, JUMLAH 8%, dan tiap TRIWULAN 5.2%.
3. Row Jumlah memakai border atas tipis `1px`, bukan garis tebal.
4. Grid tipis antar-sel editor ARKAS/BKU/BHP tetap dipertahankan.

## 11. Penyesuaian ruang kolom triwulan ARKAS

Ruang hanya dialihkan dari kolom `VOLUME`, `SATUAN`, dan `TARIF HARGA` ke `TRIWULAN 1-4`:

- VOLUME: 5%
- SATUAN: 4.5%
- TARIF HARGA: 6%
- JUMLAH: 8%
- TRIWULAN 1-4: masing-masing 6.325%

Kolom lain dan total lebar tabel tetap. Selector hanya berlaku pada `body[data-module="arkas"]`.

## 12. Penyesuaian tab PAJAK

1. Sel berlabel URAIAN/BELANJA diberi class `pajak-text-left` dan dipaksa rata kiri.
2. Kolom NTPN/Siplah diberi class `pajak-ntpn` dengan lebar padat 64px.
3. Kolom `Nilai PPN`, `Nilai PPh 21`, `Nilai PPh 22`, `Nilai PPh 23`, dan `Pajak Daerah` diberi class `pajak-tax-equal` dengan lebar seragam 112px dan alignment nominal kanan; header tetap center.
4. Semua aturan baru scoped ke `#view-wrap.pajak-view`.

## 13. Koreksi NTPN PAJAK

- Kolom NTPN tidak lagi dipadatkan berdasarkan label `NTPN` secara global.
- Renderer memeriksa isi data setiap kolom NTPN.
- Jika seluruh isi non-kosong kolom tersebut adalah `Siplah`, kolom diberi class compact 64px.
- Jika kolom kosong atau berisi nomor NTPN asli, lebar kembali mengikuti ukuran kolom template/otomatis.
- Perapihan URAIAN/BELANJA rata kiri dan lebar seragam kolom nilai pajak tetap dipertahankan.

## 14. Koreksi final compact NTPN PAJAK

Mode compact NTPN sekarang bersyarat:

- Renderer memeriksa isi setiap kolom berlabel NTPN.
- Jika semua isi non-kosong adalah `Siplah`, wrapper PAJAK diberi mode `pajak-compact-ntpn`, tabel memakai lebar isi (`max-content`), dan kolom tersebut dipadatkan 64px.
- Jika ada nomor NTPN asli atau kolom kosong, mode compact tidak aktif; lebar mengikuti template/otomatis seperti fungsi awal.
