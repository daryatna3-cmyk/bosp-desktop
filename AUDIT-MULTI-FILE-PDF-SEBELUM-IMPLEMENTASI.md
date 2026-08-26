# Audit Read-only Multi-file PDF

## Kesimpulan singkat

**Rekomendasi: GO untuk multi-file berbasis tab dan role**, bukan GO untuk satu input campuran semua fungsi.

Aplikasi sudah memisahkan tiga fungsi upload:

```text
Tab ARKAS → parser ARKAS → state/output ARKAS
Tab BKU   → parser BKU/BHP → state/output BKU/BHP
Tab BHP   → parser BKU/BHP → state/output BKU/BHP
```

Pada akun sekolah, multi-file harus dibatasi pada sekolah/periode yang sedang dikerjakan. Pada akun Admin Kecamatan, multi-file lintas NPSN justru adalah kebutuhan utama: beberapa file BKU/BHP dari banyak sekolah digabung untuk menghasilkan sheet regional seperti workbook referensi kecamatan.

Multi-file dapat ditambahkan tanpa mengubah render/mapping apabila menjadi lapisan orchestrator sesuai konteks role:

```text
beberapa PDF pada fungsi yang sama
→ parse satu per satu dengan parser/deteksi yang sudah ada
→ validasi sesuai role dan tujuan batch
→ agregasikan bku[]/bhp[] per sekolah untuk Admin Kecamatan
→ kirim ke rekap regional/dataset
→ render/mapping sheet tetap memakai struktur yang sudah ada
```

**ARKAS tidak dicampur ke endpoint BKU/BHP**, tetapi tetap dapat memiliki multi-file terpisah di masa depan jika kebutuhan ARKAS regional memang disetujui.

## 1. Scope audit

Sumber yang diaudit secara read-only:

- Folder `Contoh File Pdf/ARKAS`
- Folder `Contoh File Pdf/BHP GABUNGAN`
- Folder `Contoh File Pdf/BKU GABUNGAN`
- Folder `Contoh File Pdf/BKU SEKOLAH SEBELUM DIGABUNG`
- Folder `sample`
- `lib/parser.js`
- `server.js` route upload
- `public/index.html` input file
- `public/app.js` handler upload/state/render
- `lib/engine.js` dan kontrak dataset Fase 3A

Tidak dilakukan:

- Tidak mengubah file.
- Tidak meng-upload ke server.
- Tidak mengubah render/mapping.
- Tidak menjalankan Supabase live.
- Tidak menyentuh `_private`.

## 2. Inventarisasi contoh PDF

Parser berhasil membaca seluruh **98 PDF** contoh:

| Jenis hasil parser | Jumlah | Parser/endpoint saat ini |
|---|---:|---|
| ARKAS | 34 | `parseArkasPdf` → `/api/upload-arkas` |
| BKU | 35 | `parsePdf` → `result.bku[]` |
| BHP | 28 | `parsePdf` → `result.bhp[]` |
| BKU+BHP dalam satu PDF | 1 | `parsePdf` → dua array sekaligus |
| Gagal parse | 0 | — |

Distribusi sumber utama:

- ARKAS: 32 file di folder contoh + 2 sample RKAS.
- BHP Gabungan: 27 file.
- BKU Gabungan: 28 file.
- BKU sekolah sebelum digabung: 6 file bulanan.
- Sample tambahan: BKU, BHP, RKAS, dan satu PDF BKU+BHP.

Semua 98 file berhasil diparse tanpa fallback parser.

## 3. Perbedaan tiap jenis PDF

### 3.1 ARKAS

Ciri:

- Parser khusus `parseArkasPdf`.
- Output `{ meta, rows, pages, parser }`.
- Menghasilkan baris group/detail/total dan kolom RKAS/triwulan.
- Frontend menyimpan ke `state.arkas`.
- Endpoint berbeda: `/api/upload-arkas`.
- Tidak menghasilkan `bku[]` atau `bhp[]`.

Kesimpulan:

- Jangan dicampur dengan batch BKU/BHP.
- Multi-file ARKAS adalah fitur terpisah dengan aturan berbeda.
- Untuk tahap pertama, ARKAS tetap satu file.

### 3.2 BKU Gabungan

Ciri hasil audit:

- Umumnya satu PDF sudah berisi beberapa bulan/transaksi.
- Banyak file memiliki periode metadata `JULI 2023` tetapi rentang tanggal sampai Desember 2023.
- Contoh `BKU GABUNGAN/BALEWINAYA.pdf` memiliki 79 baris duplikat berdasarkan fingerprint baris sederhana. Ini berarti dedup tidak boleh dilakukan sembarangan; sebagian mungkin adalah transaksi sah yang identik secara isi.
- Output parser: `bku[]`.

Risiko multi-file:

- Menggabungkan dua PDF gabungan bisa menggandakan transaksi.
- Metadata periode hanya satu label dan tidak selalu menggambarkan seluruh rentang tanggal.
- Urutan transaksi harus dipertahankan/dinormalisasi sebelum engine.

### 3.3 BHP Gabungan

Ciri:

- Satu PDF berisi banyak transaksi BHP untuk satu sekolah.
- Output parser: `bhp[]`.
- Hampir seluruh contoh memakai NPSN sekolah dan periode `JULI 2023`.
- Beberapa file memiliki baris identik; jumlah duplikat hasil fingerprint sederhana berbeda-beda. Ini bukan bukti otomatis bahwa transaksi harus dihapus.

Risiko multi-file:

- BHP bisa datang sebagai file terpisah dari BKU.
- BHP dan BKU harus digabung pada dataset sekolah + periode yang sama, bukan sekadar berdasarkan nama file.
- Dedup berdasarkan seluruh isi row dapat menghapus transaksi sah yang kebetulan identik.

### 3.4 BKU sekolah sebelum digabung

Ciri nyata dari contoh `BKU SEKOLAH SEBELUM DIGABUNG`:

| File | Periode | Baris BKU | Rentang tanggal |
|---|---|---:|---|
| JANUARI.pdf | JANUARI 2026 | 5 | 01-01-2026 – 31-01-2026 |
| FEBRUARI.pdf | FEBRUARI 2026 | 4 | 01-02-2026 – 28-02-2026 |
| MARET.pdf | MARET 2026 | 41 | 01-03-2026 – 31-03-2026 |
| APRIL.pdf | APRIL 2026 | 244 | 01-04-2026 – 30-04-2026 |
| MEI.pdf | MEI 2026 | 19 | 01-05-2026 – 31-05-2026 |
| JUNI.pdf | JUNI 2026 | 127 | 01-06-2026 – 30-06-2026 |

Semua file tersebut:

- NPSN: `20233250`.
- Sekolah: `SD NEGERI SIDAMEKAR`.
- Tidak memiliki duplikat row internal berdasarkan fingerprint sederhana.
- Dapat digabung secara logis menjadi satu BKU Semester I 2026, tetapi hanya bila user memang memilih keenam file tersebut.

Risiko:

- Jika salah satu file gabungan Juli–Desember 2023 ikut dipilih, batch menjadi lintas tahun/periode.
- Jika file Januari–Juni dipilih dua kali, transaksi akan terduplikasi.
- Urutan file yang dipilih browser tidak boleh dianggap sebagai urutan transaksi final; server harus mengurutkan berdasarkan tanggal dan `source_row` setelah validasi.

## 4. Alur aplikasi saat ini

### Frontend

`public/index.html` hanya menerima satu file:

```html
<input type="file" id="file-input" accept=".pdf,application/pdf" hidden />
```

`public/app.js` mengambil `fileInput.files[0]`, lalu:

```text
FormData.append('pdf', file)
→ fetch('/api/upload' atau '/api/upload-arkas')
→ mengganti state.bku/state.bhp atau state.arkas
→ render editor yang sama
```

State file sekarang juga scalar:

```js
files: { bku: null, bhp: null, arkas: null }
```

### Backend

`server.js` memakai:

```js
upload.single('pdf')
```

untuk `/api/upload` dan `/api/upload-arkas`.

`/api/upload` memanggil `parsePdf(buffer)` dan menerima output:

```js
{ meta, bku, bhp, pages, filename }
```

Lalu payload runtime tetap berbentuk:

```js
{ meta, periode, bku: [], bhp: [] }
```

Ini berarti render/mapping tidak perlu diubah jika multi-file hanya menggabungkan array sebelum payload diteruskan.

## 5. Risiko dan kontrol wajib

### Risiko P0 — salah fungsi/tab

Bukan berarti NPSN berbeda selalu salah. Yang harus dicegah adalah file masuk ke fungsi yang salah.

Kontrol:

- Tab ARKAS tetap memakai parser/output ARKAS.
- Tab BKU/BHP tetap memakai parser yang dapat mendeteksi BKU, BHP, atau satu PDF yang berisi keduanya.
- Batch Admin Kecamatan boleh berisi banyak NPSN karena memang untuk agregasi sekolah regional.
- Batch akun sekolah tetap dibatasi pada NPSN sekolah yang sedang login.
- Jika file terdeteksi tidak sesuai fungsi/tab, tolak atau minta user memilih fungsi yang benar.

### Risiko P0 — scope regional dan NPSN

Untuk Admin Kecamatan, NPSN berbeda adalah normal, tetapi setiap NPSN harus:

- berada pada kecamatan akun;
- memenuhi aturan jenjang/status yang berlaku;
- lolos validasi `meta.npsn` dan master sekolah;
- disimpan sebagai kelompok sekolah terpisah, bukan dicampur menjadi satu identitas sekolah.

Untuk akun sekolah, semua file tetap harus NPSN yang sama dengan session.

### Risiko P0 — periode/tahun berbeda

Periode berbeda bukan selalu error, karena Admin Kecamatan dapat mengumpulkan beberapa periode untuk membuat rekap semester/tahun. Yang wajib dilakukan:

- Ambil tanggal transaksi minimum/maksimum dan metadata periode setiap file.
- Kelompokkan data berdasarkan `NPSN + periode_id`, bukan satu array global.
- Jangan menggabungkan Juli–Desember 2023 dengan Januari–Juni 2026 ke dataset yang sama.
- Untuk Admin Kecamatan, batch lintas periode boleh diterima hanya jika hasil akhirnya dikelompokkan per periode dan target sheet memang meminta agregasi itu.
- Tampilkan ringkasan periode agar admin dapat memastikan cakupan batch.

### Risiko P0 — upload parsial

Kontrol:

```text
parse semua → validasi semua → merge di memori → baru commit/publish
```

Jika satu file gagal, tidak boleh ada sebagian file yang masuk ke state/server.

### Risiko P1 — duplikasi

Kontrol minimum:

- Hash file untuk menolak file identik yang dipilih dua kali.
- Fingerprint row hanya sebagai peringatan/review, bukan auto-delete.
- Tampilkan jumlah baris kandidat duplikat.
- User harus dapat memilih “lanjutkan” atau “batalkan”.

### Risiko P1 — urutan transaksi

Kontrol:

- Simpan `source_file` dan `source_file_index` pada metadata batch.
- Gabungkan sesuai urutan tanggal, lalu `source_file_index`, lalu `source_row`.
- Jangan bergantung pada urutan `FileList` browser.

### Risiko P1 — meta sekolah tertimpa

Kontrol:

- Ambil meta dari file pertama hanya setelah semua file lolos validasi.
- Field meta yang tidak ada di file pertama boleh dilengkapi file lain hanya bila nilainya konsisten.
- Jangan memakai nama file sebagai identitas sekolah.

### Risiko P1 — periode runtime lama

Saat ini `payloadPeriod()` dapat memakai metadata eksplisit atau menurunkan periode dari BKU. Multi-file harus menghasilkan satu periode yang jelas sebelum `setPayloadEntry()`.

### Risiko P2 — storage/UI

State sekarang menyimpan satu nama file. Multi-file perlu menyimpan:

```js
files: {
  bku: [{ name, size, hash, pages, rows, periode }],
  bhp: [{ name, size, hash, pages, rows, periode }],
  arkas: null
}
```

Namun bentuk transaksi tetap:

```js
bku: []
bhp: []
```

Jadi renderer tidak perlu diubah.

## 6. Rekomendasi desain minimal

### Tahap 1 — multi-file per fungsi/role

- Tombol/tab ARKAS, BKU, dan BHP tetap terpisah.
- Akun sekolah: multi-file BKU/BHP hanya untuk NPSN sendiri; hasilnya tetap payload sekolah lama.
- Admin Kecamatan: multi-file BKU/BHP boleh lintas NPSN dalam scope kecamatan; hasil internal harus berupa grup `NPSN + periode_id` sebelum agregasi rekap.
- ARKAS tetap memakai endpoint/parser/state ARKAS; multi-file ARKAS regional ditunda sampai kebutuhan dan target output didefinisikan.
- Backend menerima `upload.array('pdf', batas)` pada endpoint/fungsi yang sesuai.
- Parse berurutan dan validasi batch.
- Return payload lama untuk akun sekolah; return struktur agregasi regional baru untuk Admin Kecamatan.
- Render/mapping sheet yang sudah jadi tetap tidak diubah.

### Tahap 2 — preview batch

Sebelum commit, tampilkan:

- jumlah file;
- jenis hasil setiap file: BKU/BHP/BKU+BHP;
- NPSN dan sekolah;
- periode/tahun;
- jumlah baris BKU/BHP;
- konflik/duplikasi;
- rentang tanggal.

### Tahap 3 — commit atomik

Setelah user menekan lanjut:

- sinkronkan payload gabungan;
- bila persistence Supabase sudah dihubungkan, simpan sebagai dataset sekolah + periode;
- simpan metadata file sumber;
- jangan menyimpan file parsial.

## 7. Bentuk output yang harus dipertahankan

Agar render/mapping tidak berubah, output orchestrator harus tetap:

```js
{
  meta: { npsn, namaSekolah, ... },
  bku: [...rowsFromAllBkuFiles],
  bhp: [...rowsFromAllBhpFiles],
  pages: totalPages,
  files: [...fileSummaries],
  batchWarnings: [...warnings]
}
```

Field tambahan `files` dan `batchWarnings` bersifat metadata. Field lama `meta`, `bku`, dan `bhp` dipertahankan.

Untuk ARKAS, tetap:

```js
{
  meta,
  rows,
  pages,
  parser: 'arkas-rkas-v2'
}
```

## 8. Test wajib sebelum implementasi

1. Satu BKU tetap menghasilkan output sama seperti sekarang.
2. Satu BHP tetap menghasilkan output sama seperti sekarang.
3. Satu PDF BKU+BHP tetap mengisi dua array seperti sekarang.
4. Enam PDF Januari–Juni 2026 menghasilkan gabungan 440 baris BKU tanpa perubahan mapping per row.
5. BKU + BHP sekolah/periode yang sama dapat digabung.
6. NPSN berbeda ditolak seluruh batch.
7. Tahun/periode berbeda ditolak atau dipisahkan, tidak digabung diam-diam.
8. ARKAS dicampur dengan BKU ditolak.
9. File PDF duplikat di batch ditolak atau diberi warning kuat.
10. Satu file rusak membuat seluruh batch gagal tanpa mengubah state.
11. Urutan transaksi stabil meski urutan file dipilih berbeda.
12. Render BKU/BHP/PAJAK/RO/Rekap/BA/SPTJM tetap menerima bentuk payload lama.
13. Export lama tetap menghasilkan output yang sama untuk single-file.
14. Tidak ada request Supabase atau perubahan database selama parser/orchestrator test.

## 9. Keputusan audit

### GO terbatas

Multi-file **layak ditambahkan** dengan syarat:

- tahap pertama hanya BKU/BHP;
- ARKAS tetap single-file;
- batch wajib satu sekolah dan satu periode/semester;
- semua file diparse dan divalidasi sebelum merge;
- tidak ada perubahan bentuk `bku[]`/`bhp[]`;
- tidak ada auto-dedup tanpa review;
- render/mapping tidak disentuh;
- persistence dataset Supabase disambungkan setelah orchestrator lokal lulus.

### NO-GO untuk desain berikut

Jangan implementasikan:

- mencampur ARKAS ke parser BKU/BHP;
- memperlakukan NPSN berbeda sebagai satu sekolah;
- menggabungkan seluruh file Admin Kecamatan ke satu array tanpa grup NPSN/periode;
- langsung menggabungkan file berdasarkan nama file;
- menganggap semua PDF dalam folder otomatis satu periode;
- menimpa `state.bku`/`state.bhp` sekolah per file tanpa batch transaction;
- menghapus duplikat hanya berdasarkan row yang tampak sama;
- mengubah engine/render untuk mengakomodasi format file tanpa bukti kebutuhan.

## Status

Audit selesai. Tidak ada implementasi multi-file pada audit ini.
