# Deploy Edge Function PRO + Midtrans

Dua function di folder ini menggantikan peran VPS untuk pembayaran PRO.

| Function | Peran | Verifikasi JWT |
|---|---|---|
| `pro-buat-pesanan` | Membuat transaksi Snap (Server Key tidak pernah ke desktop) | **ya** (bawaan) |
| `midtrans-notifikasi` | Menerima webhook Midtrans, verifikasi tanda tangan, aktivasi PRO | **tidak** (`--no-verify-jwt`) |

## 1. Secret

```bash
supabase secrets set \
  MIDTRANS_SERVER_KEY=<server key> \
  MIDTRANS_CLIENT_KEY=<client key> \
  MIDTRANS_MODE=sandbox
```

`SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` sudah tersedia otomatis di Edge Function — jangan diset manual.

**Jangan** menaruh `MIDTRANS_SERVER_KEY` di installer desktop atau di repo.

## 2. Deploy

```bash
supabase functions deploy pro-buat-pesanan
supabase functions deploy midtrans-notifikasi --no-verify-jwt
```

## 3. Daftarkan URL notifikasi di dasbor Midtrans

Settings → Payment → Notification URL:

```
https://<project-ref>.supabase.co/functions/v1/midtrans-notifikasi
```

Untuk project ini: `https://srjvzhywfpsqeoczddnx.supabase.co/functions/v1/midtrans-notifikasi`

Lalu pakai tombol **Test notification** di dasbor Midtrans. Kalau tes tidak sampai, alur ini belum boleh dipakai produksi — periksa apakah Midtrans bisa menjangkau domain `*.supabase.co`.

## 4. Uji di sandbox

1. `POST /functions/v1/pro-buat-pesanan` dengan body `{"npsn":"<npsn uji>","metode":"qris"}`.
2. Buka `redirectUrl` yang dikembalikan, bayar dengan simulator Midtrans.
3. Periksa `pro_orders`: `status` jadi `PAID`, `pro_until_after` terisi **sekali**.
4. Kirim notifikasi yang sama dua kali → `pro_until_after` tidak boleh berubah.
5. Bayar dengan nominal berbeda → harus ditolak `AMOUNT_MISMATCH`.

## 5. Fungsi status (`pro-status`)

Fungsi ketiga, terpisah dari pembayaran. Tugasnya hanya membaca `subscription_plan` dan
`pro_until` sebuah sekolah, lalu dibalas ke desktop supaya status PRO dari pembayaran
ikut terlihat saat aplikasi dipakai luring.

```bash
supabase functions deploy pro-status
```

Lalu set URL-nya di mesin desktop (bukan rahasia, jadi boleh ada di `.env` atau variabel lingkungan):

```
BOSP_PRO_STATUS_URL=https://<project-ref>.supabase.co/functions/v1/pro-status
```

Tanpa variabel itu, aplikasi tetap jalan dan hanya memakai status yang tersimpan lokal.

Aturannya di sisi desktop: **hanya menaikkan**. Kode aktivasi luring tidak tercatat di
Supabase, jadi jawaban "FREE" tidak boleh memadamkan PRO yang sah diberikan lewat kode.
Fungsi ini juga tidak membalas nama, email, atau data sekolah lain — hanya plan, tanggal,
dan status aktif.

## 6. Yang belum dikerjakan

- **Status PRO belum turun ke desktop.** Aktivasi terjadi di Supabase, sedangkan desktop membaca `users.subscription_plan` dari basis data lokal. Sampai ada jalur baca (adapter sinkron Tahap 3 atau satu fungsi status ringkas), sekolah yang sudah bayar tetap terlihat FREE saat memakai aplikasi desktop.
- **Belum ada pembatasan laju.** Siapa pun yang tahu URL bisa membuat banyak pesanan `PENDING`. Belum berbahaya untuk uang (tidak ada yang aktif tanpa pembayaran sah), tetapi mengotori tabel.
- **Belum ada token perangkat.** Function menentukan sekolah dari `npsn` di body lalu mencocokkannya ke tabel `schools`; identitas pembeli tidak diverifikasi. Yang menentukan PRO adalah baris pesanan yang dibuat server, jadi uangnya aman — tetapi pencatatan "siapa yang mengklik bayar" belum bisa dipercaya.
