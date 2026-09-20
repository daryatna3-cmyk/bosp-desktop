# LAPORAN PENGUKURAN LEBAR KOLOM TABEL (hanya ukur — tidak ada perubahan data)

- Target: https://kertas-kerja.my.id
- Metode: muat ulang paksa (Ctrl+Shift+R) di awal, lalu evaluasi JS di halaman
  (`getBoundingClientRect().width`, `clientWidth`, `scrollWidth`, `window.innerWidth`)
  + screenshot tiap langkah.
- Tinggi viewport: 800 px (kecuali 1920 → 900 px).
- Tidak ada tombol Simpan / Sinkron / Hapus yang ditekan, tidak ada berkas diunggah/diunduh,
  tidak ada pengaturan akun diubah, tidak ada sandi diisi.

---

## 1. Peran/akun yang berhasil diukur

| Peran | Status | Identitas sesi |
|---|---|---|
| Akun sekolah (role-school) | BERHASIL DIUKUR | SD NEGERI SIDAMEKAR — NPSN 20233250, Kec. Purwadadi, Kab. Subang, Prov. Jawa Barat. Judul "Kertas Kerja 2026 Semester I" |
| ADMIN_KECAMATAN | TIDAK BISA DIAKSES | Tidak ada pengalih peran/akun pada sesi ini (lihat HAMBATAN) |

---

## 2. BAGIAN 1 — LAM BA REKON

Wadah: `#view-wrap` · Tabel: `#view-wrap table` (class `doc-table`) · Jumlah kolom: 3
Kolom ke-1/2/3 = sel pada baris `<tr>` pertama (baris header). Nilai baris data pertama identik.

| Viewport (px) | Lebar tabel (px) | Kolom 1 (px) | Kolom 2 (px) | Kolom 3 (px) | wrap clientWidth | wrap scrollWidth | Wadah bisa digeser mendatar? | Kolom ke-2 TERPOTONG? |
|---|---|---|---|---|---|---|---|---|
| 375 | 1137.13 | 190 | 854.13 | 92 | 349 | 1152 | YA | TIDAK |
| 600 | 1137.13 | 190 | 854.13 | 92 | 574 | 1152 | YA | TIDAK |
| 900 | 1137.13 | 190 | 854.13 | 92 | 802 | 1164 | YA | TIDAK |
| 1366 | 1137.13 | 190 | 854.13 | 92 | 1028 | 1309 | YA | TIDAK |
| 1920 | 1137.13 | 190 | 854.13 | 92 | 1582 | 1586 | YA | TIDAK |

Catatan mentah: `overflow-x` wadah = `auto` pada semua lebar. Lebar tabel dan lebar kolom
ke-1/2/3 tidak berubah pada seluruh lebar viewport. Pemeriksaan terpotong memakai
`scrollWidth > clientWidth` pada sel kolom ke-2 → selalu `false`.

---

## 3. BAGIAN 2 — BKU

Wadah: `#panel-editor .table-wrap` · Tabel: `#data-table` · Jumlah kolom: 10
Kolom ke-10 = sel ke-10 baris header.

| Viewport (px) | Lebar tabel (px) | Kolom ke-10 (px) | wrap clientWidth | wrap scrollWidth | Wadah bisa digeser mendatar? |
|---|---|---|---|---|---|
| 375 | 1582 | 96.14 | 349 | 1582 | YA |
| 600 | 1582 | 96.14 | 574 | 1582 | YA |
| 900 | 1582 | 96.14 | 802 | 1582 | YA |
| 1366 | 1582 | 96.14 | 1028 | 1582 | YA |
| 1920 | 1582 | 96.14 | 1582 | 1582 | TIDAK (scrollWidth = clientWidth, pas) |

Lebar seluruh kolom (header, px) — identik pada 375/600/900/1366/1920:
`[44.02, 80.05, 92.05, 119.06, 126.08, 119.06, 702.44, 96.05, 106.06, 96.14]`
(urutan: NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO)

Catatan mentah: `overflow-x` wadah = `auto`; pada 1920 wadah tepat selebar tabel (1582) sehingga tidak perlu digeser.

---

## 4. BAGIAN 3 — UJI BERPINDAH TAB

Lebar uji langkah 1–3 dan 5a–5c = **1366**; langkah 4 dan 5d = **375**.

### 4a. Urutan BKU (langkah 1→4)

| Langkah | Aksi | Modul aktif | Lebar tabel (px) | Kolom ke-10 (px) | wrap client | wrap scroll |
|---|---|---|---|---|---|---|
| 1 | Pada 1366, tab BKU | bku | 1582 | 96.14 | 1028 | 1582 |
| 2 | Pindah ke tab BHP (pembanding) | bhp | 1563.09 | 41.34 | 1028 | 1563 |
| 3 | Kembali ke tab BKU (masih 1366) | bku | **1480** | **138.45** | 1028 | 1480 |
| 4 | Perkecil ke 375 (BKU) | bku | 1480 | 138.45 | 349 | 1480 |

Lebar seluruh kolom BKU:
- Langkah 1 (1366, sebelum keluar tab): `[44.02, 80.05, 92.05, 119.06, 126.08, 119.06, 702.44, 96.05, 106.06, 96.14]`
- Langkah 3 (1366, setelah kembali): `[63.42, 115.31, 132.61, 171.53, 181.63, 171.53, 213.34, 138.38, 152.8, 138.45]`
- Langkah 4 (375, setelah kembali): `[63.42, 115.31, 132.61, 171.53, 181.63, 171.53, 213.34, 138.38, 152.8, 138.45]`

### 4b. Urutan BHP (langkah 5a→5d)

| Langkah | Aksi | Modul aktif | Lebar tabel (px) | Kolom ke-10 (px) | wrap client | wrap scroll |
|---|---|---|---|---|---|---|
| 5a | Pada 1366, tab BHP | bhp | 1563.09 | 41.34 | 1028 | 1563 |
| 5b | Pindah ke tab BKU | bku | 1480 | 138.45 | 1028 | 1480 |
| 5c | Kembali ke tab BHP (masih 1366) | bhp | 1563.09 | 41.34 | 1028 | 1563 |
| 5d | Perkecil ke 375 (BHP) | bhp | 1563.09 | 41.34 | 349 | 1563 |

Lebar seluruh kolom BHP (12 kolom) — identik pada 1366 dan 375:
`[38.8, 78.83, 118, 96, 92, 118, 92, 270.83, 443.72, 41.34, 92, 80.58]`
(urutan: NO, NPSN, KD.JNS, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, ID BARANG, URAIAN, QTY, HARGA SATUAN, [kolom ke-12])

### 4c. "Sebelum diperkecil" vs "Sesudah diperkecil" (keluar-masuk tab lalu diperkecil)

| Modul | Sebelum diperkecil (1366, setelah keluar-masuk tab) | Sesudah diperkecil (375) | Lebar kolom berubah? |
|---|---|---|---|
| BKU | tabel 1480 px; kolom ke-10 = 138.45 px | tabel 1480 px; kolom ke-10 = 138.45 px | **TIDAK** |
| BHP | tabel 1563.09 px; kolom ke-10 = 41.34 px | tabel 1563.09 px; kolom ke-10 = 41.34 px | **TIDAK** |

### 4d. Bahan pembanding tambahan (baseline vs setelah keluar-masuk tab, keduanya di 1366)

| Modul | 1366 SEBELUM keluar tab | 1366 SETELAH keluar-masuk tab | Berubah? |
|---|---|---|---|
| BKU | tabel 1582 px; kolom ke-10 = 96.14 px | tabel 1480 px; kolom ke-10 = 138.45 px | YA |
| BHP | tabel 1563.09 px; kolom ke-10 = 41.34 px | tabel 1563.09 px; kolom ke-10 = 41.34 px | TIDAK |

---

## 5. BAGIAN 4 — RINGKAS PER PERAN

| Peran | Bagian 1 (LAM) | Bagian 2 (BKU) | Bagian 3 (berpindah tab) |
|---|---|---|---|
| Akun sekolah (SD NEGERI SIDAMEKAR) | Selesai — 5 lebar terukur (tabel tetap 1137.13 px; kolom ke-2 tidak terpotong) | Selesai — 5 lebar terukur (tabel tetap 1582 px; kolom ke-10 tetap 96.14 px) | Selesai — BKU berubah 1582→1480 (kolom ke-10 96.14→138.45) saat keluar-masuk tab; BHP tetap 1563.09/41.34; setelah diperkecil keduanya tidak berubah lagi |
| ADMIN_KECAMATAN | TIDAK BISA DIAKSES | TIDAK BISA DIAKSES | TIDAK BISA DIAKSES |

Alasan ADMIN_KECAMATAN TIDAK BISA DIAKSES (lihat HAMBATAN butir 1): pada sesi ini
`document.body.className = "role-school"`, kontrol admin (`#admin-period-control`) berstatus
`display:none`, dan menu akun hanya berisi Upgrade to Pro, Pengaturan Akun, Profil Sekolah,
Tema, dan Keluar — tidak ada pengalih peran/akun. Berpindah ke akun ADMIN_KECAMATAN hanya
mungkin lewat "Keluar" lalu masuk kembali memakai sandi (tidak dilakukan).

---

## 6. DAFTAR SCREENSHOT

Bagian 1 — LAM BA REKON
- lam-375.png, lam-600.png, lam-900.png, lam-1366.png, lam-1920.png

Bagian 2 — BKU
- bku-375.png, bku-600.png, bku-900.png, bku-1366.png, bku-1920.png

Bagian 3 — uji berpindah tab
- tabswitch-1-bku.png — BKU @1366, sebelum keluar tab (langkah 1)
- tabswitch-1-bhp.png — BHP @1366, setelah pindah dari BKU (langkah 2)
- tabswitch-2-bku.png — BKU @1366, setelah kembali dari BHP (langkah 3)
- tabswitch-3-bku.png — BKU @375, setelah kembali (langkah 4)
- tabswitch-5-bhp.png — BHP @1366, awal urutan BHP (langkah 5a)
- tabswitch-2-bhp.png — BHP @1366, setelah kembali dari BKU (langkah 5c)
- tabswitch-3-bhp.png — BHP @375, setelah kembali (langkah 5d)

Berkas mentah tambahan dari urutan pengambilan (isi = titik yang sama seperti di atas):
- tabswitch-4-bku.png (= BKU @375 setelah kembali)
- tabswitch-6-bhp.png (= BHP @1366 setelah kembali)
- tabswitch-7-bhp.png (= BHP @375 setelah kembali)

Skrip pengukuran: `measure.js` (LAM + BKU), `measure-datatable.js` (tabel `#data-table` generik untuk BKU/BHP).

---

## 7. HAMBATAN (apa adanya)

1. **ADMIN_KECAMATAN tidak dapat diakses dari sesi ini.** Sesi hanya memiliki peran sekolah
   (`body.className = role-school`; `#admin-period-control` display:none). Menu akun tidak
   menyediakan pengalih peran/akun — hanya "Keluar". Berpindah peran berarti logout + login
   ulang dengan sandi, yang tidak boleh dilakukan → ditulis TIDAK BISA DIAKSES, tidak dipaksa.
   Karena itu Bagian 4 hanya terisi untuk akun sekolah; bagian LAM/BKU/berpindah-tab untuk
   ADMIN_KECAMATAN = TIDAK TERUKUR (alasan: peran tidak dapat diakses).
2. **Penamaan screenshot tabswitch "1..5" tidak cocok 1:1 dengan urutan tugas.** Urutan BKU
   memiliki 3 keadaan ber-modul BKU (langkah 1, 3, 4) dan urutan BHP memiliki 3 keadaan ber-modul
   BHP (langkah 5a, 5c, 5d), bukan 5. Karena itu berkas dinamai `tabswitch-<n>-<modul>.png`
   sesuai nomor langkah dan modul yang aktif, dan pemetaannya dicantumkan di Bagian 6.
   (Berkas bernama persis `tabswitch-4-*.png` / `tabswitch-5-bku.png` tidak dibuat karena tidak
   ada langkah ke-4/ke-5 yang menampilkan modul tersebut.)
3. Screenshot hanya menangkap area viewport (bukan halaman penuh).
4. Tinggi viewport disetel 800 px (1920 → 900 px); lebar diuji sesuai daftar tugas.
5. Pengukuran memakai evaluasi JS di halaman (diizinkan oleh peramban). Tidak ada nilai yang
   tidak dapat diambil; tidak ada angka TIDAK TERUKUR pada Bagian 1–3 untuk akun sekolah.
