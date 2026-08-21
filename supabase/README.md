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
4. Jalankan `grants-service-role-readonly.sql`.
5. Jalankan `seed-all-schools.sql` untuk seluruh 1.058 sekolah valid dari 30 kecamatan (sudah mencakup Purwadadi).
6. Jalankan `grants-school-auto-account.sql` agar backend dapat membuat user `SEKOLAH` otomatis.
7. Jalankan `constraints-school-account.sql` agar satu sekolah hanya punya satu akun.
8. Jalankan `email-reset-requests.sql` untuk fitur pengajuan lupa email dan approval admin. Jika Supabase menampilkan peringatan `Potential issue detected`, pilih `Run query`; file ini hanya membuat/mengubah schema, fungsi, index, trigger, dan permission—tidak menghapus tabel atau data sekolah.
9. Pastikan tabel berikut muncul:
   - `kabupaten`
   - `kecamatan`
   - `schools`
   - `users`
   - `bku`
   - `bhp`
   - `audit_log`
9. Jangan kirim `service_role key`, database password, atau secret ke chat.
10. Setelah schema berhasil, simpan URL project dan key yang sesuai di `.env` lokal. Jangan commit `.env`.

Master sekolah di luar Purwadadi belum membuat akun. Akun dibuat hanya setelah user menyelesaikan Google OAuth dan verifikasi NPSN.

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

Target dari source `current.xlsx`: 30 kecamatan dan 1.058 sekolah valid (baris header tidak dihitung).
