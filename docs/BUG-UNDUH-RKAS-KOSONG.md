# BUG: HASIL UNDUH RKAS KOSONG — DIAGNOSIS

Dilaporkan pemilik: **2026-09-12**. Berkas bukti: `RKAS_Hasil_Mapping (4).xlsx`
(unduhan 2026-09-12 18.07, 40.696 byte).

Status: **sebabnya sudah ditemukan dan dibuktikan. Perbaikan BELUM dikerjakan** — menunggu izin pemilik,
karena ini menyentuh jalur unduhan (§4-E).

---

## 1. Apa yang sebenarnya terjadi (dari berkas bukti)

Diperiksa langsung sampai tingkat sel, dibandingkan dengan template dan dengan unduhan lama yang masih bagus:

| | Sel berisi | Sel di baris data (≥18) |
|---|---|---|
| **Hasil unduh hari ini** | **36** | **0** |
| Unduhan 2026-08-19 (pembanding) | 3.589 | 3.552 |
| `template/template RKAS.xlsx` | 34 | 0 |

Jadi yang terjadi bukan "berkasnya rusak" dan bukan "isinya salah tempat":

```text
Blok identitas TERISI   : C4 = 20233101, C5 = SD NEGERI PANTIWINAYA,
                          C7 = Subang, C8 = Jawa Barat, C9 = I,II,III dan IV
Blok data BARIS 18 KE BAWAH : KOSONG SAMA SEKALI (0 sel)
C6 (Alamat)                 : KOSONG
```

Artinya: berkasnya **sah**, templatenya benar, identitas sekolah ikut tertulis — **hanya seluruh baris
RKAS-nya tidak pernah ditulis**.

> **Catatan kejujuran:** pemeriksaan gua yang pertama sempat menyimpulkan "identitas pun kosong". Itu
> **keliru** — gua waktu itu hanya menghitung sel bertipe `<v>`, sedangkan penulis ekspor menulis teks
> sebagai *inline string* yang tidak punya `<v>`. Setelah dihitung ulang dengan benar, identitasnya
> **ada**. Kesimpulan yang dipakai di dokumen ini adalah hasil hitung ulang.

## 2. Sebabnya

Rantainya begini:

```text
1. Browser menekan unduh RKAS  →  POST /api/export-arkas        (server.js:2587)
2. Rute memakai resolveSchoolExportPayload()                   (server.js:2589)
3. Di mode produksi, pungsi itu MENGABAIKAN kiriman browser
   dan mengambil data dari basis data                          (server.js:1192-1199)
4. Yang dipakai: loadSchoolDbPayload()                          (server.js:1150)
5. loadSchoolDbPayload mengisi meta, periode, bku, bhp,
   derivedSnapshot, datasets — TIDAK PERNAH mengisi `arkas`     (server.js:1174-1189
                                                                 + lib/supabase.js:156-223)
6. exportArkas membaca `payload.arkas`                          (lib/xlsx-ops.js:873)
7. Karena kosong → tidak ada baris yang ditulis                 (lib/xlsx-ops.js:891-895)
   → berkas keluar tanpa data
```

**Inti masalahnya satu baris:** `exportArkas` butuh `payload.arkas`, sedangkan pemuat payload dari basis
data **tidak punya medan itu sama sekali**. Pungsi `getSchoolTransactionPayload` hanya memutar
`['BKU','BHP']` (`lib/supabase.js:176`).

### Kenapa layarnya tetap tampil normal

Tab RKAS di layar **tidak** memakai `loadSchoolDbPayload`. Ada rute terpisah
`/api/school/editor-dataset` (`server.js:1407`) yang **secara khusus** menambahkan data RKAS:

```text
server.js:1143  loadSchoolArkasFromDb()          ← ini yang mengambil RKAS
server.js:1412  const arkas = await loadSchoolArkasFromDb(school, periode);
server.js:1421  arkas: arkas ? arkas.rows : [],
```

Jadi: **layar punya data, unduhan tidak** — karena jalur unduhan tidak memakai bantuan yang sama.

### Kenapa terasa "sekarang" saja rusak

Perhatikan dua bukti dari berkas pembanding:

| | Berkas hari ini | Berkas 2026-08-19 |
|---|---|---|
| C7 (Kabupaten) | `Subang` | `Kab. Subang` ← **teks bawaan template, tidak ditimpa** |
| C6 (Alamat) | **kosong** | `Kp. Sidamukti, Kec. Purwadadi` |

Berkas lama masih memakai **kiriman dari browser** (mode uji, `BOSP_TEST_MODE === 'true'` di
`server.js:1194`), dan pada jalur itu `state.arkas` dari layar ikut terkirim — jadi datanya ada.
Berkas hari ini memakai **jalur basis data**. Jadi:

> **Ini bukan kerusakan baru pada kode RKAS — ini sisi lain dari alur DB-first.** Selama aplikasi
> berjalan di mode uji, cacat ini tertutup. Begitu berjalan di mode produksi, cacatnya muncul.

## 3. Dampak — senjata yang perlu diketahui

| Yang diperiksa | Hasil |
|---|---|
| Apakah unduhan lain ikut rusak? | **Tidak.** `resolveSchoolExportPayload` juga dipakai `/api/export-excel`, `/api/export-pdf`, dan `/api/export-full` (`server.js:2565`, `2608`, `3509`) — tetapi tidak satu pun membaca `payload.arkas` |
| Apakah template lengkap memuat sheet RKAS? | **Tidak.** Sheet di `template/current.xlsx`: DAFTAR SEKOLAH, KODE REKENING, BKU, PAJAK, Rekap_Semester I, RO, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM, BHP — **tanpa RKAS** |
| Jadi yang terdampak | **hanya `/api/export-arkas`** |

## 4. Cacat kedua yang ketemu sekalian (lebih kecil)

**`C6` (Alamat) akan selalu kosong** pada semua unduhan jalur basis data, karena `loadSchoolDbPayload`
tidak pernah mengisi `alamat` di `meta` (`server.js:1180-1188` — hanya npsn, namaSekolah, kecamatan,
kabupaten, provinsi, sumberDana), sedangkan `exportArkas` menulis `C6` dari `meta.alamat`
(`lib/xlsx-ops.js:877`).

Kolom `alamat` **ada** di master sekolah (`lib/supabase.js:506`, `532`, `634`), jadi ini murni karena
tidak diikutkan — bukan karena datanya tidak ada.

## 5. Usulan perbaikan (belum dikerjakan)

**Sasarannya: hanya hasil `/api/export-arkas` yang berubah. Unduhan lain tetap byte-identik.**

```text
1. loadSchoolDbPayload — tambahkan satu langkah:
   ambil RKAS lewat loadSchoolArkasFromDb(school, period) yang SUDAH ADA (server.js:1143),
   lalu pasang hasilnya sebagai payload.arkas (+ arkasMeta, arkasFile).
   → tidak perlu menulis pungsi baru; pungsinya sudah ada dan sudah terbukti dipakai layar.

2. Sekalian: ikutkan meta.alamat dari school.alamat, supaya C6 terisi.

3. Cakupan sengaja DIBATASI:
   pemberian arkas hanya dilakukan untuk jalur unduhan RKAS,
   supaya tiga unduhan lain (Excel, PDF, template lengkap) tidak berubah sama sekali.
```

**Berkas yang disentuh:** `server.js` sekitar baris 1174-1189 dan pemanggil di rute export-arkas.

**Zona beku:** tidak ada yang disentuh. Region beku di `server.js` adalah **2249-2295** dan
**2972-3064**; perubahan ini di sekitar baris 1174-1190 dan 2589 — **di luar keduanya**. Meski begitu,
karena **hasil unduhan** yang berubah, §4-E mewajibkan konfirmasi pemilik lebih dulu.

**Rencana uji:**

```text
1. Uji kontrak baru: payload dari loadSchoolDbPayload WAJIB memuat `arkas`,
   dan tiga jalur unduhan lain TIDAK terpengaruh.
2. Bandingkan hasil unduh sesudah perbaikan dengan berkas 2026-08-19:
   blok identitas (C4, C5, C6) terisi dan baris data ≥18 kembali berisi.
3. Ketiga penjaga: --check (zona beku UTUH), --school-guard, --role-audit.
4. Seluruh scripts/test-*.js harus tetap lulus.
5. Verifikasi akhir: unduh RKAS dari akun sekolah sungguhan, periksa jumlah baris.
```
