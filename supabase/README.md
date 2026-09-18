# Supabase — panduan berkas & urutan menjalankan

> **Kenapa berkas ini diperluas (2026-09-17).** Sebelumnya README ini hanya memuat **Fase 1**.
> Berkas fase 3 sampai 6 — yang **menambah kolom** ke `bku`/`bhp` dan membuat tabel baru —
> **urutannya tidak tercatat di satu tempat pun.** Akibatnya sempat muncul kesimpulan salah
> bahwa `supabase/schema.sql` *"sudah usang"*. Padahal **bukan**: ia memang berkas **Fase 1**,
> dan menyebut dirinya begitu di **baris 1**. Kolom-kolom tambahan itu datang dari fase
> berikutnya, jadi ini **urutan yang dirancang**, bukan pembusukan. Bagian di bawah menutup celah itu.

## Aturan umum

- **Cara menjalankan:** buka **Supabase SQL Editor** pada projectnya, tempel seluruh isi berkas, lalu **Run**.
- **Urutannya penting.** Menjalankan fase 3 sebelum fase 1 akan gagal.
- **Idempoten.** Hampir semua berkas memakai `if not exists`, jadi aman dijalankan ulang.
  Pengecualian ditandai di bawah.
- **Cadangkan dulu** sebelum menjalankan apa pun yang mengubah skema. Lihat bagian *Cadangan & pemulihan*.

## Urutan lengkap

### Fase 1 — dasar

| # | Berkas | Prasyarat — **kutipan sumbernya** |
|---|---|---|
| 1 | `schema.sql` | — · baris 1: `Fase 1 Supabase schema` |
| 2 | `grants-service-role-readonly.sql` | setelah no. 1 |
| 3 | `seed-purwadadi.sql` | **baris 4:** *"Jalankan setelah schema.sql di Supabase SQL Editor."* |
| 4 | `seed-all-schools.sql` | **baris 3:** *"Jalankan setelah schema.sql dan seed-purwadadi.sql (aman diulang)."* → jadi **sesudah** no. 3, bukan penggantinya |
| 5 | `grants-school-auto-account.sql` | **baris 2:** *"Jalankan setelah grants-service-role-readonly.sql."* |
| 6 | `admin-account-columns.sql` | tidak dinyatakan di berkasnya. **Batch git 2026-08-21** — sama dengan `schema.sql`; butuh `public.users` dari no. 1 |
| 7 | `constraints-school-account.sql` | **baris 2:** *"Jalankan setelah akun lama diverifikasi tidak memiliki duplikat."* |
| 8 | `email-reset-requests.sql` | setelah no. 6 |

> **`seed-*.sql` tidak ada di git — dan itu SENGAJA.** `.gitignore` memuat `supabase/seed-*.sql`
> dengan alasan **"generated PII seed output"**, dan alasannya benar: `seed-purwadadi.sql` memuat
> **nama kepala sekolah, NIP, dan nama bendahara**. **Konsekuensinya yang perlu diingat:** hasil
> `git clone` **tidak** memuat master wilayah, jadi untuk membangunnya ulang diperlukan
> `template/current.xlsx`.

### Fase 3 — periode & dataset transaksi

| # | Berkas | Prasyarat — **kutipan sumbernya** |
|---|---|---|
| 9 | `phase3a-period-dataset.sql` | tidak dinyatakan. **baris 2:** *"Jalankan hanya setelah review."* |
| 10 | `phase3b-schema-fix.sql` | tidak dinyatakan di berkasnya. **Dibutuhkan oleh no. 18** — `phase6-verified-boleh-diperbaiki.sql` baris 91 dan 95 memakai `kode_kegiatan` + `nomor_bukti` pada `INSERT` ke `bku`. **Batch git 2026-08-27** |
| 11 | `phase3b-deploy-grants.sql` | tidak dinyatakan. **baris 2:** *"Jalankan … sebelum memakai upload multi-file/persistence."* |
| 12 | `phase3b-rpc-fix.sql` | **baris 2:** *"Jalankan setelah phase3b-deploy-grants.sql."* |
| 13 | `lifetime-quota.sql` | tidak dinyatakan di berkasnya. **Harus sebelum no. 17**, yang baris 4-nya menyatakan *"Melanjutkan supabase/lifetime-quota.sql"*. **Batch git 2026-08-27** |

> **Kenapa no. 10 ada.** `phase3b-schema-fix.sql` menambah `kode_kegiatan` + `nomor_bukti` ke `bku`.
> Header-nya (baris 8) mencatat sebabnya: `/api/sync-payload` — tombol **Sinkron sekolah** — gagal dengan
> `REST 400: column "kode_kegiatan" of relation "bku" does not exist`. Baris 10-11 mengakui hal ini:
> kolom itu **sudah** ada di Fase 1 untuk `bhp` (baris 89 dan 91 `schema.sql`), tetapi **tidak** untuk `bku` (baris 66-82).

### Fase 4 — workflow & periode aktif

| # | Berkas | Prasyarat — **kutipan sumbernya** |
|---|---|---|
| 14 | `phase4-admin-active-period.sql` | **baris 2:** *"Jalankan setelah phase3a-period-dataset.sql."* |
| 15 | `phase4-workflow-forwarded.sql` | **baris 2:** *"Jalankan setelah phase3a-period-dataset.sql dan phase4-admin-active-period.sql."* |

### Fase 5 — ARKAS

| # | Berkas | Prasyarat — **kutipan sumbernya** |
|---|---|---|
| 16 | `phase5-arkas-dataset.sql` | **baris 2:** *"Jalankan setelah phase3a-period-dataset.sql pada environment staging/live."* |

### Fase 6 — perbaikan & kuota

| # | Berkas | Prasyarat — **kutipan sumbernya** |
|---|---|---|
| 17 | `phase6-free-excel-quota-pro.sql` | **baris 4:** *"Melanjutkan supabase/lifetime-quota.sql"* → jadi harus **setelah no. 13**. ✅ **SUDAH DIJALANKAN 2026-09-17** (keputusan 94 & 95) — kolom `subscription_plan`, `pro_until`, `free_upload_used`, `free_download_used`, `free_excel_download_used` terverifikasi ada dan terisi bawaan aman. Catatan lama *"berkas ini belum dijalankan di mana pun"* di baris 2 berkasnya kini **basi** dan sudah diperbaiki |
| 18 | `phase6-verified-boleh-diperbaiki.sql` | **baris 21:** *"Menggantikan penegakan aturan di phase3b-rpc-fix.sql."* → jadi harus **setelah no. 12**. **Berkas termuda di git (2026-09-15)**, ditambahkan sesudah no. 17 (2026-09-12) |

## Sumber urutan ini — bagaimana angka-angkanya ditentukan

Setiap baris di atas berdiri di atas salah satu dari tiga bukti:

1. **Pernyataan di dalam berkasnya sendiri** — dikutip beserta nomor barisnya.
2. **Ketergantungan objek** — berkas B memakai kolom atau fungsi yang dibuat berkas A.
3. **Tanggal penambahan berkas di git** — untuk berkas yang tidak menyatakan apa pun.
   Diperoleh dari `git log --diff-filter=A --name-only --date=short -- supabase/`.

⚠️ **Batas kejujuran:** untuk berkas yang **tidak menyatakan urutannya**, posisinya **diturunkan**
dari bukti 2 dan 3 — **bukan dikutip**. Buktinya ikut ditulis di tabel, jadi kalau ada yang terasa
janggal, bisa dibantah dengan dasar.

## Berkas perkakas — bukan migration, tidak mengubah data

| Berkas | Sifat |
|---|---|
| `validate-history-readonly.sql` | **hanya SELECT.** Aman dijalankan berulang. |
| `check-google-linked-accounts.sql` | **hanya SELECT.** Audit akun yang sudah ditautkan ke Google. |
| `backup-cadangan.sql` | **hanya membaca.** Kueri cadangan manual untuk paket Free. |
| `verify-row-counts.sql` | **hanya SELECT.** Daftar tabel yang ada, jumlah baris per tabel, dan rincian peran + paket + kuota akun. |

## Cadangan & pemulihan

Jalankan dari **folder proyek `D:\tes`**, bukan dari folder lain:

```bash
node scripts/backup-restore.js backup
node scripts/backup-restore.js verify backup/database/<cap-waktu>
node scripts/backup-restore.js rehearsal --confirm
```

`rehearsal` = cadangkan → verifikasi checksum → pulihkan ke basis data **target terpisah**,
lalu cadangannya ditinggal di diska. Sengaja begitu supaya terbukti cadangannya benar-benar
bisa dipulihkan **sebelum** dipakai sungguhan.

**Target latihan harus dibiarkan KOSONG** — jangan jalankan berkas SQL apa pun di sana lebih
dulu. `psql` yang membangun semuanya dari cadangan. Tujuan `RESTORE_DATABASE_URL` diambil dari
`.env`, jadi `--target` tidak perlu ditulis di perintah.

> ⚠️ **Satu baris `ERROR: schema "public" already exists` itu WAJAR.** `schema.sql` memuat
> `CREATE SCHEMA public;`, sedangkan `public` sudah ada di setiap project Supabase. `psql`
> tetap lanjut dan seluruh tabel serta data terpasang. Sudah diuji 2026-09-17: pemulihan
> selesai penuh dengan 12 dari 12 tabel berjumlah baris identik dengan sumber.

**Jalankan di terminal biasa**, bukan lewat perintah berbatas waktu — pemulihan penuh lebih
lama dari 5 menit.

## Catatan keamanan

- `users.password_hash` **wajib** berupa hash, bukan kata sandi mentah.
- **Jangan** mengisi akun sekolah ke `users` dengan kata sandi dari Excel sebelum ada migrator
  yang memetakan hash dengan benar.
- `service_role key`, kata sandi basis data, dan berkas `.env` **jangan** dikirim ke obrolan
  atau di-commit.
- RLS belum diaktifkan pada Fase 1 karena akses masih lewat server API. RLS dan scope peran
  dikunci setelah middleware otorisasi selesai.
- Jalur lama `current.xlsx` tetap dipertahankan sampai migrasi transaksi dan master data
  selesai diverifikasi.

## Validasi setelah Fase 1

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('kabupaten', 'kecamatan', 'schools', 'users', 'bku', 'bhp', 'audit_log')
order by table_name;
```

Hasil yang diharapkan: **7 baris**.

## Validasi master seluruh kabupaten

```sql
select kab.nama as kabupaten,
       count(distinct k.id) as jumlah_kecamatan,
       count(s.id) as jumlah_sekolah
from schools s
join kecamatan k on k.id = s.kecamatan_id
join kabupaten kab on kab.id = k.kabupaten_id
where kab.nama = 'Subang'
group by kab.nama;
```

Target dari `current.xlsx`: **30 kecamatan** dan **1.058 sekolah** valid (baris header tidak dihitung).

Master sekolah di luar Purwadadi belum membuat akun. Akun dibuat hanya setelah pengguna
menyelesaikan Google OAuth dan verifikasi NPSN.
