# Supabase — Fase 1

## Keputusan pilot

- Database: Supabase PostgreSQL
- Pilot: satu kecamatan
- Rekomendasi kecamatan awal: **Purwadadi**
- Alasan: sample PDF dan E2E aplikasi yang sudah lulus menggunakan sekolah di Purwadadi.
- Master wilayah: input manual/terkontrol

## Urutan pengerjaan

1. Buat project baru di Supabase.
2. Buka **SQL Editor**.
3. Jalankan seluruh isi `supabase/schema.sql`.
4. Pastikan tabel berikut muncul:
   - `kabupaten`
   - `kecamatan`
   - `schools`
   - `users`
   - `bku`
   - `bhp`
   - `audit_log`
5. Jangan kirim `service_role key`, database password, atau secret ke chat.
6. Setelah schema berhasil, simpan URL project dan key yang sesuai di `.env` lokal. Jangan commit `.env`.

## Catatan keamanan

- Password pada `users.password_hash` harus berupa hash, bukan password mentah.
- Jangan mengisi akun sekolah ke tabel `users` dengan password dari Excel sebelum ada migrator yang memetakan hash secara benar.
- RLS belum diaktifkan pada fase ini karena akses sementara masih melewati server API. RLS dan scope role dikunci pada Fase 2 setelah middleware otorisasi selesai.
- Jalur lama `current.xlsx` tetap dipertahankan sampai migrasi transaksi dan master data selesai diverifikasi.

## Validasi setelah schema

Di SQL Editor, jalankan:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('kabupaten', 'kecamatan', 'schools', 'users', 'bku', 'bhp', 'audit_log')
order by table_name;
```

Hasil yang diharapkan: 7 baris.
