# Audit Urutan Unduh Admin Kecamatan — 2026-09-14

## Status

**Temuan terverifikasi dari file unduhan yang diberikan pemilik.** Tidak ada kode yang diubah.

File yang diperiksa:

`1. Rekap Kertas Kerja Semester I 2026 Kec Purwadadi Tahun 2026 (5).xlsx`

Fokus: urutan **NPSN** pada sheet **BKU, PAJAK, BHP**, dan **RO**.

---

## 1. Hasil langsung dari workbook

### 1.1 Urutan awal empat sheet

| Sheet | Header NPSN | Jumlah baris ber-NPSN | NPSN unik | NPSN pertama | Urutan awal berikutnya |
|---|---:|---:|---:|---|---|
| BKU | baris 5, kolom A | 12.438 | 32 | **20233051** | 20232919 → 20232792 → 20233101 → 20233160 → 20233115 |
| PAJAK | baris 2, kolom A | 1.461 | 32 | **20233051** | 20232919 → 20232792 → 20233101 → 20233160 → 20233115 |
| BHP | baris 5, kolom A | 5.192 | 32 | **20233051** | 20232919 → 20232792 → 20233101 → 20233160 → 20233115 |
| RO | baris 2, kolom A | 9.056 | 32 | **20233051** | 20232919 → 20232792 → 20233101 → 20233160 → 20233115 |

**Bukti ekstraksi XML workbook:** `docs/tests/audit-unduh-npsn-2026-09-14.txt`.

### 1.2 Batas pergantian sekolah

Urutan awal blok sekolah pada BKU:

```text
baris 12   NPSN 20233051
baris 378  NPSN 20232919
baris 607  NPSN 20232792
baris 897  NPSN 20233101
baris 1258 NPSN 20233160
baris 1884 NPSN 20233115
baris 2132 NPSN 20233548
baris 2420 NPSN 20233541
baris 2865 NPSN 20233540
baris 3188 NPSN 20233224
baris 3496 NPSN 20233216
baris 3886 NPSN 20233191
baris 4253 NPSN 20233161
baris 4839 NPSN 20233157
baris 5124 NPSN 20233153
baris 5450 NPSN 20233152
baris 6029 NPSN 20233151
baris 6529 NPSN 20233114
baris 6739 NPSN 20233106
baris 7117 NPSN 20233103
baris 7406 NPSN 20233087
baris 7661 NPSN 20233023
baris 8661 NPSN 20232944
baris 9236 NPSN 20232918
baris 9567 NPSN 20232585
baris 9876 NPSN 20232597
baris 10281 NPSN 20232848
baris 10575 NPSN 20232762
baris 10835 NPSN 20232668
baris 11218 NPSN 20233069
baris 11470 NPSN 20232932
baris 12014 NPSN 20233250
```

PAJAK, BHP, dan RO memakai **urutan NPSN yang sama**, hanya nomor baris dan jumlah transaksi per sekolah yang berbeda. Ini membuktikan bahwa RO memang mewarisi urutan yang sama dari jalur data BKU; masalahnya bukan hanya sheet BKU.

### 1.3 Kesimpulan workbook

- File unduhan **bukan** tersusun menurut abjad nama sekolah.
- Sheet **BKU, PAJAK, BHP, dan RO** tidak memiliki urutan mandiri; semuanya mengikuti urutan blok NPSN yang sama.
- NPSN pertama adalah **20233051**, lalu **20232919**, **20232792**, dan seterusnya.
- NPSN sekolah yang pada aplikasi tampil di posisi alfabetis awal, misalnya **20232585**, baru muncul jauh setelah 24 blok pertama pada BKU (baris 9.567).
- Karena RO memakai NPSN dari BKU, RO ikut tidak alfabetis. Pengamatan pemilik tentang RO benar.

---

## 2. Akar masalah di kode

### 2.1 Query dataset sengaja mengembalikan yang terakhir diunggah lebih dulu

Di `lib/supabase.js:389–395`:

```js
const rows = await request('transaction_datasets', {
  select: 'id,school_id,periode_id,dataset_type,status,source_filename,uploaded_at,...',
  school_id: `in.(${batch.join(',')})`,
  status: allowedStatuses,
  ...(periodeId ? { periode_id: `eq.${String(periodeId).trim()}` } : {}),
  order: 'uploaded_at.desc',
  limit: '10000'
});
```

`uploaded_at.desc` menempatkan dataset yang terakhir diunggah/sinkron di awal hasil query.

### 2.2 `latest` mempertahankan urutan query

Di `lib/supabase.js:399–403`:

```js
const latest = new Map();
for (const dataset of Array.isArray(datasets) ? datasets : []) {
  const key = `${dataset.school_id}|${dataset.periode_id}|${dataset.dataset_type}`;
  if (!latest.has(key)) latest.set(key, dataset);
}
```

`Map` mempertahankan urutan insert. Karena data masuk dari query `uploaded_at.desc`, urutan dataset terakhir-sinkron tetap menjadi urutan `latest.values()`.

### 2.3 `payloads` juga mempertahankan urutan tersebut

Di `lib/supabase.js:404–424`:

```js
const payloads = new Map();
for (const dataset of latest.values()) {
  ...
  if (!payloads.has(key)) payloads.set(key, { ... });
  ...
}
return [...payloads.values()];
```

Tidak ada sorting alfabetis berdasarkan nama sekolah atau NPSN sebelum `payloads` dikembalikan.

### 2.4 Server ekspor memakai urutan `payloads` mentah

Di `server.js:1399–1408`:

```js
const payloads = await listRegionalTransactionPayloads(...);
...
const entries = payloads
  .map(payload => ({ payload, school: schoolById.get(String(payload.schoolId)) }))
  .filter(item => item.school);
...
for (const { payload, school } of entries) {
  const npsn = String(school.npsn || '').trim();
  bku.push(...(payload.bku || []).map(row => ({ ...row, npsn })));
  bhp.push(...(payload.bhp || []).map(row => ({ ...row, npsn })));
}
```

`entries` tidak diurutkan. Akibat langsungnya:

- `bku` mengikuti urutan `entries`;
- `bhp` mengikuti urutan `entries`;
- `pajak` dibangun dari `payload.bku`, sehingga mengikuti urutan BKU;
- RO juga dibangun dari jalur payload yang sama.

### 2.5 Jalur RO memiliki komentar yang benar tetapi implementasi tidak mengikutinya

Di `server.js:1411–1417`, kode sudah membuat daftar sekolah terurut:

```js
const syncedSchools = entries
  .map(({ school }) => school)
  .filter(Boolean)
  .sort(compareRegionalSchoolMasterOrder);
```

Namun di `server.js:1449–1451`, daftar tersebut hanya dimasukkan ke metadata `adminSchools`:

```js
adminSchools: syncedSchools.map(school => ({ ... }))
```

Sementara itu, `lib/admin-exporter.js:132–139` membangun RO dari data transaksi BKU:

```js
function roRows(payload) {
  const out = [];
  for (const row of payload.bku || []) {
    ...
    out.push({ A: text(row.npsn), ... });
  }
  return out;
}
```

`roRows()` **tidak memakai `payload.adminSchools` untuk menyusun urutan sekolah**. Karena itu komentar “RO admin mengikuti urutan sekolah yang benar-benar sinkron” belum tercapai oleh implementasi.

### 2.6 Ringkasan dan daftar sekolah juga berpotensi memakai urutan yang berbeda

`server.js:1433–1440` mengisi `schools` dari `selectedSchools`, sedangkan `adminEntries` tetap dari `entries`. Ini membuat sumber urutan antarkomponen tidak tunggal:

- katalog sekolah (`selectedSchools`) dapat mengikuti urutan UI/master;
- payload transaksi (`entries`) mengikuti urutan sinkronisasi terakhir;
- sheet BKU/BHP/PAJAK/RO dibangun dari payload transaksi.

Inilah mengapa aplikasi bisa tampil alfabetis tetapi workbook tidak.

---

## 3. Temuan yang sudah pasti vs yang belum perlu ditebak

### Sudah pasti

1. NPSN pertama pada BKU, PAJAK, BHP, dan RO adalah **20233051**.
2. Keempat sheet memiliki urutan blok NPSN yang sama.
3. Urutan itu bukan urutan alfabetis nama sekolah.
4. Query sumber menggunakan `uploaded_at.desc`.
5. Ekspor BKU dan BHP mengiterasi `entries` tanpa sorting.
6. RO dibangun dari `payload.bku`, bukan daftar sekolah terurut.

### Belum perlu ditebak

- Tidak perlu menentukan nama “terakhir sinkron” dari timestamp karena file hasil unduh sudah cukup membuktikan gejalanya, sedangkan timestamp tidak disertakan dalam workbook.
- Tidak perlu mengubah query menjadi `nama.asc` secara langsung; sorting ideal dilakukan setelah daftar `entries` terbentuk dengan comparator master yang sama dengan UI, agar semua sheet memakai satu urutan.
- Tidak perlu mengubah urutan baris transaksi di dalam masing-masing sekolah; yang perlu diseragamkan adalah urutan **blok sekolah**.

---

## 4. Scope perbaikan yang tepat

### DL-01 — Satu master order untuk semua sheet ekspor admin

Buat satu `orderedEntries` dari `entries` menggunakan comparator master sekolah yang sama dengan UI.

Urutan ini menjadi sumber bersama untuk:

- BKU;
- BHP;
- PAJAK;
- RO;
- Rekap Semester;
- Rekap Belanja;
- Daftar Sekolah, bila scope unduh memang harus sama.

### DL-02 — Jangan mengurutkan berdasarkan waktu sinkron untuk tampilan workbook

`uploaded_at.desc` boleh tetap dipakai untuk **memilih dataset terbaru per sekolah/dataset_type**. Itu fungsi yang benar.

Yang salah adalah membiarkan urutan hasil query menjadi urutan workbook.

Pemisahan yang dibutuhkan:

1. query desc untuk memilih dataset terbaru;
2. setelah dataset terpilih, urutkan sekolah untuk presentasi workbook.

### DL-03 — Perbaiki RO agar memakai urutan sekolah master

Jangan hanya mengisi `adminSchools` sebagai metadata. `roRows()` perlu menerima urutan sekolah terurut atau payload BKU yang sudah disusun ulang berdasarkan `orderedEntries`.

Dengan begitu RO tidak lagi mengambil urutan kebetulan dari blok BKU.

### DL-04 — Verifikasi tiga sheet inti memakai NPSN

Setelah perbaikan, untuk Admin Kecamatan Purwadadi:

- NPSN pertama di BKU, PAJAK, BHP, dan RO harus sama;
- urutan blok NPSN harus sama antarsheet;
- urutan tersebut harus cocok dengan urutan alfabetis aplikasi;
- NPSN terakhir sinkron tidak boleh otomatis menjadi NPSN pertama hanya karena `uploaded_at` terbaru.

### DL-05 — Verifikasi bahwa data transaksi tidak berubah

Perbaikan hanya boleh mengubah urutan blok sekolah.

Yang wajib tetap sama:

- jumlah baris transaksi tiap NPSN;
- isi transaksi tiap NPSN;
- nilai nominal;
- urutan transaksi di dalam satu sekolah, kecuali ada scope terpisah;
- jumlah NPSN unik.

---

## 5. Scope yang tidak perlu dikerjakan untuk masalah ini

- Tidak perlu mengubah UI aplikasi yang sudah tampil alfabetis.
- Tidak perlu mengubah status `SYNCED`, `FORWARDED`, `VERIFIED`, atau `LOCKED`.
- Tidak perlu mengambil dataset lama; `uploaded_at.desc` tetap boleh memilih dataset terbaru.
- Tidak perlu mengurutkan setiap transaksi berdasarkan nama sekolah pada setiap sheet secara terpisah — gunakan satu `orderedEntries` bersama.
- Tidak perlu mengubah struktur kolom BKU, PAJAK, BHP, atau RO.
- Tidak perlu mengembalikan kolom AKSI.

---

## 6. Verifikasi pemilik setelah perbaikan

Pemilik perlu memeriksa satu file unduhan Admin Kecamatan Purwadadi dan memastikan:

- [ ] BKU dimulai dari sekolah pertama sesuai daftar alfabetis di aplikasi.
- [ ] PAJAK dimulai dari NPSN yang sama dengan BKU.
- [ ] BHP dimulai dari NPSN yang sama dengan BKU.
- [ ] RO dimulai dari NPSN yang sama dengan BKU dan nama sekolahnya ikut benar.
- [ ] Sekolah terakhir sinkron tidak lagi otomatis berada di urutan pertama.
- [ ] Jumlah dan isi transaksi tidak berubah; yang berubah hanya urutan blok sekolah.

**Status:** audit selesai dicatat; perbaikan kode belum dilakukan dan belum ada commit.
