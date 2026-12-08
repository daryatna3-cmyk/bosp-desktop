# Deploy Edge Function PRO + Midtrans

Dua function di folder ini menggantikan peran VPS untuk pembayaran PRO.

| Function | Peran | Verifikasi JWT |
|---|---|---|
| `pro-buat-pesanan` | Membuat transaksi Snap (Server Key tidak pernah ke desktop) | **ya** (bawaan) |
| `midtrans-notifikasi` | Menerima webhook Midtrans, verifikasi tanda tangan, aktivasi PRO | **tidak** (`--no-verify-jwt`) |

## 0. PERANGKAP: kunci Sandbox ≠ kunci Production

Midtrans punya dua lingkungan dengan **kunci berbeda**. Salah pasang tidak membuat
function gagal saat deploy — ia hanya akan menolak semua notifikasi dengan
`SIGNATURE_INVALID`, diam-diam.

| | Sandbox | Production |
|---|---|---|
| Dasbor | `dashboard.sandbox.midtrans.com` | `dashboard.midtrans.com` |
| Server Key | dari Sandbox → Access Keys | dari Production → Access Keys |
| Notification URL | diatur di dasbor Sandbox | diatur di dasbor Production |

`MIDTRANS_MODE` di secret **wajib cocok** dengan asal kunci. Kalau secret memakai kunci
production tetapi notifikasi datang dari transaksi sandbox, tanda tangan tidak akan
pernah cocok.

**Jangan menebak lingkungan dari bentuk kunci.** Kunci sandbox umumnya berawalan
`SB-Mid-server-`, tetapi tidak selalu: pada akun ini kunci sandbox-nya berawalan
`Mid-server-` — sama seperti kunci production. Satu-satunya cara memastikan adalah
menanyakannya ke API Midtrans (baca-saja, tanpa membuat transaksi):

```
GET https://api.sandbox.midtrans.com/v2/uji/status   (Basic auth kunci)
GET https://api.midtrans.com/v2/uji/status           (Basic auth kunci)
```

Kunci yang sah untuk satu lingkungan menjawab `404 Transaction doesn't exist.`;
kunci dari lingkungan lain menjawab `401 Unauthorized`.

Keadaan 2026-12-01 (sesudah pengujian): secret memakai kunci sandbox dari
`D:\.env.local` dengan `MIDTRANS_MODE=sandbox`. Kunci produksi dari `D:\tes\.env`
sudah **digantikan** — simpan salinannya di tempat aman, jangan di repo.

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

## 6. Sudah dikerjakan dan diuji 2026-12-01

Empat fungsi ter-deploy ke `srjvzhywfpsqeoczddnx`. Daftar ini diverifikasi ulang langsung
dari dashboard 2026-12-08 ("Viewing 4 functions in total"): `midtrans-notifikasi` (5 deployment),
`pro-buat-pesanan` (7), `pro-pesanan` (1), `pro-status` (5). Hasil uji yang benar-benar dijalankan:

| Uji | Hasil |
|---|---|
| `GET /pro-status?npsn=20233250` | `200 {"ok":true,"plan":"PRO","aktif":true}` |
| `POST /pro-buat-pesanan {}` | `400 NPSN_INVALID` (tidak membuat transaksi) |
| `POST /pro-buat-pesanan {npsn:20233250}` | `200`, Snap token dibuat, `redirectUrl` → `app.sandbox.midtrans.com` |
| `POST /midtrans-notifikasi` tanda tangan palsu | `401 SIGNATURE_INVALID` |
| `POST /midtrans-notifikasi` settlement sah | `200 PAID`, `pro_until` naik tepat 12 bulan, `pro_until_after` terisi |
| Kirim ulang notifikasi yang sama | `200`, `pro_until` **tidak** bertambah (idempoten) |
| Notifikasi nominal berbeda | `200 AMOUNT_MISMATCH`, pesanan ditandai FAILED |

Dua cacat ditemukan justru lewat uji ini dan sudah diperbaiki:

1. Notifikasi yang dikirim ulang membalas `500` karena menulis kolom `metadata` yang tidak
   ada di `pro_orders`. Midtrans akan terus mengulang kiriman yang dijawab 500 — jadi ini
   bukan cacat kosmetik. Sekarang memakai `raw_notification` (kolom yang memang ada), dan
   isi mentah notifikasi disimpan tanpa `signature_key`.
2. Cabang `AMOUNT_MISMATCH` memakai kolom yang sama, jadi ikut gagal 500 sebelum diperbaiki.

Data uji sudah dibersihkan: `pro_until` sekolah uji dikembalikan ke
`2027-09-22 11:27:05.818147+00` dan baris pesanan uji dihapus.

## 7. Yang belum dikerjakan

- **URL notifikasi di dasbor Midtrans — SELESAI.** Dikonfirmasi pemilik 2026-12-08: tujuan
  notifikasi sudah `https://srjvzhywfpsqeoczddnx.supabase.co/functions/v1/midtrans-notifikasi`,
  bukan lagi `https://kertas-kerja.my.id/api/midtrans/notification`
  di VPS lama. Alamat ini adalah pengaturan **dasbor**, bukan kode — perubahan berikutnya tidak
  akan terlihat di repo, jadi catat di sini setiap kali diubah.
- **Redirection URL Snap — SELESAI (dikosongkan) 2026-12-08.** Di dashboard **Production**
  (`/settings/snap-preference`), `payment_settings.finish_url` dan `payment_settings.error_url`
  sebelumnya `http://example.com`; keduanya diubah menjadi kosong lalu **Simpan perubahan**
  (dialog "Terdapat 2 perubahan") dijalankan. Verifikasi setelah reload penuh: keduanya `""`
  dan tombol simpan kembali `disabled`. Efeknya Snap memakai halaman selesai bawaannya —
  pembeli tidak lagi dilempar ke `example.com`.
  Catatan letak: kedua field ada di panel **sub-tab "Sistem"**, bukan tab bawaan halaman
  (sebelumnya terbaca dari input tersembunyi 0×0). Fungsi tidak mengirim `callbacks.finish`,
  jadi satu-satunya sumber nilai ini adalah dasbor. Kalau nanti diisi URL halaman selesai
  sendiri, isi yang benar — jangan `example.com`.
- **Verify JWT keempat fungsi = OFF** (dibaca dari `Functions → <nama> → Settings`, 2026-12-08).
  Ini bukan kelalaian: desktop memanggil fungsi **tanpa** header `Authorization`/`apikey`
  (`lib/pro-online.js`, `lib/pro-status-sync.js`), jadi fungsi harus menerima tanpa JWT.
  Konsekuensinya: siapa pun yang tahu URL bisa memanggil `pro-buat-pesanan`/`pro-status`.
  Yang menjaga uang tetap `midtrans-notifikasi` (verifikasi tanda tangan) dan
  `activate_pro` yang sudah dicabut dari `anon`/`authenticated`.
- **Belum ada satu pun pembayaran sukses di Production.** Diperiksa 2026-12-08:
  `midtrans-notifikasi` mencatat **0 invocation**, dan 5 baris terakhir `pro_orders`
  semuanya `CANCELED` dengan `pro_until_after = NULL`. Jadi alur bayar → notifikasi →
  `pro_until` belum pernah terbukti di Production, hanya di uji sandbox 2026-12-01.
  Catatan data: sekolah `20233250` berstatus `PRO` dengan `pro_until 2027-09-22 11:27:05+00`
  adalah sisa data uji, bukan hasil pembayaran. `subscription_plan` dan `pro_until` ada di
  tabel **`public.users`**, bukan di tabel sekolah.
- **Belum ada pembatasan laju.** Siapa pun yang tahu URL bisa membuat banyak pesanan
  `PENDING`. Tidak berbahaya untuk uang (tidak ada yang aktif tanpa pembayaran sah),
  tetapi mengotori tabel.
- **Belum ada token perangkat.** Function menentukan sekolah dari `npsn` di body lalu
  mencocokkannya ke tabel `schools`; identitas pembeli tidak diverifikasi. Yang menentukan
  PRO adalah baris pesanan yang dibuat server, jadi uangnya aman — tetapi pencatatan
  "siapa yang mengklik bayar" belum bisa dipercaya.
