# Cabang kerja: BOSP versi DESKTOP / LURING

Folder ini adalah **duplikat terpisah** dari aplikasi yang sudah hidup di
`https://kertas-kerja.my.id`. Tujuannya membuat versi desktop (EXE) yang bisa dipasang
dan dipakai **tanpa internet**.

Asal duplikat: commit `7137ef3`, dibuat 2026-11-24. Repo asli **tidak disentuh**.

## Aturan wajib (supaya aplikasi produksi tidak terganggu)

1. **JANGAN pernah menaruh kunci produksi di folder ini.** Tidak ada `.env` di sini —
   dan memang harus tetap begitu sampai Tahap 2 selesai. Yang terlarang: `MIDTRANS_SERVER_KEY`
   produksi, `SUPABASE_SERVICE_KEY` produksi, `DATABASE_URL` produksi, `GOOGLE_CLIENT_SECRET`
   produksi.
2. **Jangan arahkan ke Supabase produksi.** Untuk percobaan, `SUPABASE_URL` dibiarkan kosong
   (aplikasi akan menolak jalan — itu benar, karena versi desktop tidak boleh memakai basis data
   daring). Sesudah Tahap 1, sumber data adalah berkas SQLite lokal.
3. **Jangan menjalankan skrip migrasi/seed** (`supabase/*.sql`, `scripts/seed-*`) ke project
   Supabase mana pun.
4. **Port lokal: pakai 3100 atau lebih**, jangan 3000 (port itu dipakai server lokal repo asli).
5. **Jangan `git push` ke mana pun.** Repo ini tanpa remote — biarkan begitu.

## Peta pekerjaan

Rencana lengkap ada di [`docs/RENCANA-APLIKASI-DESKTOP.md`](docs/RENCANA-APLIKASI-DESKTOP.md).

| Tahap | Inti | Status |
|---|---|---|
| 0 | Inventaris + ruang lingkup | belum |
| 1 | `lib/db-local.js` (SQLite) menggantikan Supabase | belum |
| 2 | Login lokal, buang Google/Midtrans/kuota | belum |
| 3 | Jalur data `%APPDATA%\BOSP\` + backup otomatis | belum |
| 4 | Cangkang Electron | belum |
| 5 | Migrasi data lama (opsional) | belum |
| 6 | Uji kontrak + golden + uji manual | belum |
| 7 | Installer NSIS | belum |

## Yang belum boleh dilakukan

Aplikasi **belum bisa dijalankan** sampai Tahap 1 selesai: seluruh pembacaan data masih
memanggil `lib/supabase.js` (DB-first), dan berkas `.env` sengaja tidak ada. Jadi
`npm start` di sini akan gagal dengan pesan "Supabase belum dikonfigurasi" — itu perilaku
yang diharapkan, bukan bug.
