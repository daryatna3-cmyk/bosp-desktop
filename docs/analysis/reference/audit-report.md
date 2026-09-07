# AUDIT VISUAL — APLIKASI vs REFERENSI (Tab BKU)

**Tanggal:** 2026-08-16 · **Basis:** Ref `1. REFERENCE BUAT TAB BKU.png` (1632×964) + 9 referensi lain + gambar user (alicdn) · **App live:** http://localhost:3000 (fresh reload, data termuat: 325 baris, SD NEGERI BLENDUNG)
**Screenshots app tersimpan:** `audit-current-1-bku-top.png` (1600×950, state awal), `audit-current-2-bku-table.png`, `audit-current-3-bku-loaded.png` (state termuat)

> Metode: sampling piksel eksak (System.Drawing) pada PNG referensi & screenshot app + computed styles dari DOM live. Semua hex di bawah adalah hasil ukur piksel nyata, bukan tebakan.

---

## A. HEADER APLIKASI (Topbar) — VERDICT: BEDA STRUKTUR + WARNA

| Aspek | REFERENSI (ukur) | APP (ukur) | Beda? |
|---|---|---|---|
| Struktur global | **Sidebar navy full-height (0–964px); topbar hanya di kanan sidebar (x≥294)** | **Topbar putih full-width 1600px (h=69), sidebar di BAWAH topbar (y=69)** | **YA — paling mendasar** |
| Logo/teks kiri | Emblem emas + "KERTAS KERJA / BOSP 2026 / SD NEGERI KORANJI" **menempel di kolom navy sidebar** (tanpa kotak terpisah) | **Pill biru gradient membulat** (254×48, radius 10, glow biru, gradien #1E3A5F→#1D4ED8) berisi logo + teks, mengambang di topbar putih | **YA — app = pill mengambang; ref = bagian kolom navy** |
| Ikon pensil | **Kotak biru ROUNDED-SQUARE** + teks "Kertas Kerja 2026 Semester I" | **Ikon bulat (CIRCLE)** biru + teks sama | YA — persegi vs lingkaran |
| Search bar | **PUTIH** di atas header putih (pixel #FCFDFE) | **ABU terang #F1F5F9** (pill radius 999, border #E2E8F0), placeholder abu #94A7B8, kaca pembesar biru | YA (ref putih, app abu) |
| Ikon kanan | Bell hitam + badge biru "3"; folder KUNING; bar-chart warna-warni; semua di **rounded-square container** | 3 tombol putih 38×38 (border, radius 10): bell abu #475569 + badge "3", folder kuning (#FFD54F), chart sederhana | SEDIKIT — container sama, warna ikon beda (bell hitam vs abu) |
| Profil | Lingkaran biru "SD" + panah bawah | Lingkaran biru #3C8ED5 "SD" + panah | Sama |

**Kesimpulan A:** Header app TIDAK meniru struktur ref. Di ref, pojok kiri-atas adalah kolom sidebar navy (logo di dalamnya); di app ada topbar full-width dengan pill biru mengambang + logo diulang lagi di atas sidebar. Search bar app abu, ref putih. Ikon pensil app lingkaran, ref kotak.

---

## B. SIDEBAR — VERDICT: BEDA WARNA, LEBAR, TEKS, IKON

| Aspek | REFERENSI (ukur) | APP (ukur) | Beda? |
|---|---|---|---|
| Lebar | **294px = 18,0%** (1632px) | **236px = 14,75%** (1600px) | YA — lebih sempit |
| Warna bg | **Navy hampir-hitam #001E58** (R=0; sampel #001C54→#002C72, gradien halus L→R) | **Navy lebih terang #1B3458/#1D395E** (R≈27–29), flat | **YA — terang & kurang kontras** |
| Posisi | Full-height, logo di atasnya (satu blok dgn header) | Di bawah topbar, logo diulang (duplikat) | YA |
| Teks item | **PUTIH** | **ABU #A0AEBE** (rgb 160,174,192) | YA — kontras turun |
| Label "MENU UTAMA" | Putih/light-blue kecil | Abu #718096, 10px, 700 | SEDIKIT |
| Aktif (BKU) | Gradient **royal vivid #4778F9→#033DDE** | Gradient **#2D75BD→#2663A2** (kusam) | YA — ref lebih pekat/saturasi |
| Kotak keamanan | Navy #002660, ikon shield-hijau, teks putih, dot hijau | #0D2240, radius 10, border putih 8%, teks + dot hijau | Sama konsep |
| Tekstur | Gradien vertikal halus + ujung kiri rounded | Polos | SEDIKIT |

**Kesimpulan B:** Sidebar app = navy lebih terang, lebih sempit, teks abu (bukan putih), item aktif biru kusam (bukan royal). Ref: navy gelap pekat + teks putih → kontras tinggi. App: semua "dicuci" ke abu.

---

## C. HEADER TABLE — VERDICT: SALAH WARNA (PALING MENCOLOK)

| Aspek | REFERENSI (ukur) | APP (ukur) | Beda? |
|---|---|---|---|
| Warna baris header | **ROYAL BLUE #003DBB / #0244C4** (R=0, G≈60–68, B≈187–196) | **NAVY sidebar #1D395E** (R≈29, G≈57, B≈94) — menyatu dengan sidebar | **YA — sangat berbeda** |
| Tinggi | 39px (band y480–519) | 34px (th h=34) | SEDIKIT |
| Kolom | # NPSN TANGGAL KODE KEGIATAN KODE REKENING NOMOR BUKTI URAIAN PENERIMAAN PENGELUARAN SALDO AKSI (11) | Sama 11 kolom, urutan sama | Sama |
| Teks | PUTIH caps | PUTIH caps, font 11.5px Inter 700 | Sama |
| Lebar tabel | Muat di 1632px (konten ≈1308px) | **Tabel 1500–1603px → SALDO/AKSI terpotong di viewport ≤1600px** (butuh ≈1870px) | YA — kolom terlalu lebar |
| Zebra row | Putih / abu sangat terang bergantian | Putih (data tampil) | Sama |
| Tombol Aksi | Putih + border abu, ikon trash merah + teks "Hapus" merah | Sama konsep | Sama |
| **Pagination** | **ADA**: "Menampilkan 1–16 dari 455 baris" + < 1 2 3 … 29 > | **TIDAK ADA** (tidak ada tfoot, tidak ada "Menampilkan…") — 325 baris dirender utuh di dalam card scroll | **YA — footer hilang** |

**Kesimpulan C:** Header tabel app memakai navy sidebar (#1D395E) — BUKAN royal blue #003DBB seperti referensi. Ini perbedaan warna paling mencolok di halaman. Ditambah pagination yang hilang dan tabel yang overflow di lebar normal.

---

## D. IKON SIDEBAR — VERDICT: WARNA SALAH TOTAL (HITAM, NYARIS TAK TERLIHAT)

**Warna ikon (ukur piksel):**
- REFERENSI: **PUTIH MURNI #FFFFFF** di semua item (BKU y195 #FFFFFF; PAJAK, REKAP TRIWULAN, BHP terbukti putih).
- APP: **HITAM MURNI #000000** (fill CSS `#000`, stroke `none`). Sampel: BKU (26,195)=#000000, PAJAK (28,235)=#000000, BHP (27,525)=#000000, UNDUH (27,573)=#000000. Ikon hitam di atas navy #1B3458 → **hampir tidak terlihat**.
- **REKAP TRIWULAN di APP: IKON TIDAK TERLIHAT SAMA SEKALI** — simbol `#i-chart` terdiri dari 3 `<line>` (butuh stroke), tapi CSS `stroke:none` → tidak tergambar (zona ikon = warna bg murni, tanpa tinta).

**Bentuk ikon (ref = deskripsi piksel asli; app = data SVG sprite `#i-*`):**

| Item | REFERENSI (bentuk) | APP (bentuk, SVG sprite) | Cocok? |
|---|---|---|---|
| BKU | Folder putih | Folder (`i-folder`) | ✓ bentuk |
| PAJAK | Dokumen + garis horizontal | Receipt (dokumen + garis + kaki zigzag) | ≈ |
| REKAP TRIWULAN | Bar chart 3 batang (putih) | Chart 3 garis — **TIDAK TERGAMBAR** | ✗ HILANG |
| RO | **Clipboard (papan + klip)** | **File polos (`i-file`)** | ✗ BEDA |
| REKAP BELANJA | **Shopping bag** | **Wallet (`i-wallet`)** | ✗ BEDA |
| BA REKON | Dokumen + garis | File + kaca pembesar (`i-filesearch`) | ≈ (beda detail) |
| LAM BA REKON | Dokumen 3 garis | File polos (`i-file`) | ≈ |
| SPTJM | Pensil diagonal | Pensil (`i-pencil`) | ✓ |
| BHP | Kubus/box outline | Box (`i-box`) — tinta hitam | ✓ bentuk, ✗ warna |
| UNDUH | Kotak + panah bawah | Download tray + panah | ✓ |
| PENGATURAN | Gear | Gear (`i-gear`) | ✓ |

**Kesimpulan D:** Masalah #1 = WARNA: ref putih, app hitam (nyaris tak terlihat; ikon REKAP TRIWULAN malah hilang total karena stroke:none). Masalah #2 = bentuk: RO (clipboard→file) dan REKAP BELANJA (shopping bag→wallet) salah ikon.

---

## KESAN PERTAMA & TOP 10 PERBEDAAN (prioritas)

1. **WARNA HEADER TABEL** — royal blue #003DBB (ref) vs navy sidebar #1D395E (app). Yang paling langsung terlihat: baris header tabel app "menghilang" ke latar sidebar.
2. **IKON SIDEBAR HITAM/NYARIS TAK TERLIHAT** (ref: putih #FFFFFF) — termasuk ikon REKAP TRIWULAN yang tidak tergambar sama sekali (stroke:none), dan ikon aktif BKU juga hitam di atas gradien biru.
3. **SKELETON LAYOUT** — ref: kolom sidebar navy full-height dengan logo di atasnya, topbar hanya di kanan; app: topbar putih full-width dengan pill biru mengambang (254px, radius 10) + logo **duplikat** di atas sidebar di bawah topbar.
4. **NAVY SIDEBAR** — ref #001E58 (hampir hitam, kontras tinggi, gradien halus) vs app #1B3458 (lebih terang, flat) + lebar 18,0% vs 14,75%.
5. **TEXT SIDEBAR** — ref putih vs app abu #A0AEBE (kontras rendah).
6. **ITEM AKTIF** — ref gradien royal #4778F9→#033DDE vs app gradien kusam #2D75BD→#2663A2.
7. **PAGINATION HILANG** — ref "Menampilkan 1–16 dari 455 baris" + nomor halaman; app tanpa footer/tfoot sama sekali (325 baris dalam satu card scroll).
8. **TOOLBAR TABEL** — "Tambah Baris": ref = tombol putih ber-border abu; app = teks link tanpa border. Badge "455 baris": ref ABU (#F3F6FC); app BIRU terang (#DBEAFE). Judul "Data BKU": ref biru gelap; app hitam pekat #0F1731. Ikon "Unduh Excel": ref logo Excel; app dokumen generik.
9. **KARTU INFO & SUMMARY** — ref: ikon walet polos biru/emas (#EEA815) di kartu horizontal; app: ikon dalam KOTAK berwarna (biru/oranye) di kartu vertikal. Label info app di dalam PILL biru muda (#DBEAFE); ref label polos + ikon outline. Kotak PDF app punya border kiri merah + kotak ikon pink; ref ikon PDF merah polos. Judul halaman: ref navy; app #0F172A (nyaris hitam).
10. **PROPORSI TABEL** — tabel app 1500–1603px → SALDO/AKSI terpotong di viewport ≤1600px (perlu ≈1870px); ref muat di 1632px. Tinggi th 34px vs 39px. Ditambah: search bar app abu #F1F5F9 vs putih, ikon pensil lingkaran vs kotak, latar konten app #EEF1F6 (abu netral) vs ref biru-keabu #EFF4FC–#F1F5FD.

---

## Catatan data (bukan bug UI)
- Sekolah: app "SD NEGERI BLENDUNG" (ref "SD NEGERI KORANJI") — data akun berbeda, wajar.
- Periode app tampil "Januari s/d Juni 2025" sementara header "BOSP 2026" — inkonsistensi tahun di data.
- App sempat render state kosong (0 baris, semua "-", "Belum ada file PDF") lalu termuat data (325 baris, SALDO 1.393.900, PENERIMAAN 221.055.786) — state awal vs termuat.
