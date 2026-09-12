# BUG: HASIL UNDUH RKAS KOSONG — DIAGNOSIS

Dilaporkan pemilik: **2026-09-12**. Berkas bukti: `RKAS_Hasil_Mapping (4).xlsx`
(unduhan 2026-09-12 18.07, 40.696 byte).

Status: **SUDAH DIPERBAIKI — commit `d9a9964`.** Izin pemilik diberikan 2026-09-12 dengan satu catatan:
**jangan sentuh jalur unduhan tab UNDUH**, dan **kunci** jalur itu. Keduanya dipatuhi — lihat §6.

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

## 6. Apa yang dikerjakan (commit `d9a9964`)

### 6.1 Perbaikan — hanya jalur tombol unduh Excel di tab RKAS

```text
loadSchoolDbPayload   diberi opsi forRkasExport, BAWAANNYA false
                      → saat menyala: meta.alamat diisi + RKAS dimuat lewat
                        loadSchoolArkasFromDb (pungsi yang SUDAH ADA, dipakai layar)
resolveSchoolExportPayload  meneruskan opsi itu (bawaan false)
/api/export-arkas     satu-satunya pemanggil yang menyalakannya
```

**Tidak ada pungsi baru yang ditulis.** RKAS diambil lewat `loadSchoolArkasFromDb` yang sudah dipakai
layar — jadi jalur data antara layar dan unduhan kini sama.

### 6.2 Tiga unduhan tab UNDUH TIDAK disentuh — dan buktinya

Pemilik meminta jalur itu tidak disentuh dan **dikunci**. Yang dikerjakan:

1. **Kodenya tidak diubah sama sekali.** Bukti: `git diff d9a9964 -- server.js public/app.js` hanya
   memuat hunk di sekitar baris **977, 1001, dan 1005** (pungsi kuota). **Tidak ada** hunk yang
   menyentuh region terkunci.
2. **Jatah kuota tetap bisa dibedakan tanpa menyentuh rute.** Pemetaan rute → jatah ditaruh di pungsi
   bersama (`QUOTA_ACTION_BY_PATH` + `quotaActionFor`), bukan di dalam rutenya.
3. **Jalur itu dikunci di zona beku** — lima region baru:

```text
server.js:2579-2600  TERKUNCI  UNDUH card 1: /api/export-excel (Excel BKU, PAJAK & BHP)
server.js:2623-2635  TERKUNCI  UNDUH card 2: /api/export-pdf (PDF BKU & BHP)
server.js:3523-3543  TERKUNCI  UNDUH card 3: /api/export-full (Template Lengkap)
public/app.js:2685-2698  TERKUNCI  bindTopDownload + pemasangan card 1 & 2
public/app.js:2820-2830  TERKUNCI  penangan tombol dl-full
```

**Bukti kunci itu benar-benar bekerja** (bukan sekadar tercatat): satu baris komentar disisipkan ke
dalam region terkunci → penjaga **GAGAL**; setelah dikembalikan → **ZONA BEKU UTUH**, dan berkasnya
kembali sama persis. Jadi siapa pun yang menyentuh jalur ini mulai sekarang akan ditahan penjaga.

### 6.3 Uji

```text
scripts/test-rkas-export-payload-contract.js   uji kontrak baru untuk perbaikan ini
seluruh scripts/test-*.js                       56 lulus / 56 total
frozen-zone --check                             ZONA BEKU UTUH (12 region)
```

### 6.4 Satu hal yang belum bisa gua buktikan sendiri

Gua **belum** bisa membuktikan hasil unduhannya secara langsung dari akun sekolah sungguhan — itu
butuh login dan basis data produksi. Yang sudah pasti terbukti: **penyebabnya hilang**, karena
`payload.arkas` kini terisi dari sumber yang sama dengan yang dipakai layar. **Mohon buktikan sekali**
dengan mengunduh RKAS dari akun sekolah, lalu bandingkan dengan berkas 19 Agustus yang sudah benar.

**Satu perbedaan kecil yang perlu lu tau:** dari berkas hari ini terlihat basis data menyimpan
`kabupaten = "Subang"` dan `provinsi = "Jawa Barat"`, sedangkan berkas 19 Agustus memakai teks bawaan
template (`"Kab. Subang"`, `"Prov. Jawa Barat"`). Setelah perbaikan, nilai yang menang adalah **nilai
basis data**. Kalau lu ingin teks persis seperti dulu, bilang saja — tinggal disesuaikan.
