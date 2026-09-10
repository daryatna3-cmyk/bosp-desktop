# FINDINGS — "PAJAK nya ga kebawa" pada unduhan Excel

Tanggal: 2026-09-11 · Aplikasi: `D:\tes` · Tanpa kuota unduhan (semua pengujian dijalankan offline lewat Node)

## 0. Pertanyaan yang harus dijawab

User melaporkan: **"lu masih salah pakai template bro, itu masih BKU/BHP hasil downloadnya. sementara PAJAK nya ga kebawa"**
(Laporan sebelumnya: kartu unduhan sudah berubah nama dan fungsinya diarahkan ke template gabungan.)

Dua kemungkinan yang harus dipisahkan:

1. **Kodenya yang salah** — template gabungan tidak benar-benar dipakai, atau nilai PAJAK dari engine tidak pernah ikut ditulis.
2. **Kode benar tetapi belum aktif** — proses server yang melayani user masih memuat kode lama.

## 1. Uji pakai DATA DB ASLI, bukan payload buatan

Skrip sementara (`%TEMP%\bosp-pajak-realdata.js`) memanggil fungsi produksi
`lib/supabase.js` + `lib/engine.js` dengan data sungguhan dari Supabase.

```text
Sekolah: SD NEGERI CIDANGDEUR / id=db12f7b4-...  (kecamatan Purwadadi)
Periode: 2026-S1 (8bdef28b-...)
bku rows: 383 | bhp rows: 243
bentuk field baris BKU: ["tanggal","kodeKegiatan","kodeRekening","nomorBukti","uraian","penerimaan","pengeluaran","saldo","sourceRow"]
kandidat sumber PAJAK (^Terima kecuali Terima Dana): 55
HASIL engine.compute -> sheet: PAJAK, RO, Rekap_Semester I, REKAP BELANJA, BA REKON, LAM BA REKON, SPTJM
overrides.PAJAK jumlah: 880
contoh: 4:A="20232668"  4:B="SD NEGERI CIDANGDEUR"  4:C="2026-04-24"  4:D="06.05.08."  4:E="5.1.02.01.01.0029"  4:F="BNU39"
```

**Kesimpulan poin 1:** dengan data nyata, `overrides.PAJAK` **terisi 880 sel** (55 baris × 16 kolom).
Snapshot tersimpan di DB juga sudah berisi `PAJAK` dengan jumlah sel yang sama — jadi tidak ada jalur cache basi yang mengosongkan PAJAK.

## 2. Uji TULIS ke template gabungan (dua-duanya)

Skrip `%TEMP%\bosp-pajak-write-test.js` menulis workbook lalu **membaca ulang** sel PAJAK hasilnya.

| Uji | Template | error | Sheet hasil | A4 | B4 | G4 | H4 |
|---|---|---|---|---|---|---|---|
| A. akun sekolah (`admin=false`) | `template-bku-pajak-bhp.xlsx` | – | **BKU, PAJAK, BHP** | `20232668` | `SD NEGERI CIDANGDEUR` | `Terima Pembelian Bahan Habis Pakai … (Transaksi SIPLah)` | `512500` |
| B. akun admin (`admin=true`) | `template-bku-pajak-bhp-Admin.xlsx` | – | **BKU, PAJAK, BHP** | `20232668` | `SD NEGERI CIDANGDEUR` | `Terima Pembelian Bahan Habis Pakai …` | `512500` |

**Kesimpulan poin 2:** kedua template gabungan benar-benar mengisi sheet PAJAK. Baris 4 dan 5 terisi, bukan kosong.

Ketiga berkas template yang dipakai jalur unduh juga diperiksa isinya:

| Berkas | Jumlah sheet | BKU | BHP | PAJAK |
|---|---|---|---|---|
| `template-bku-bhp.xlsx` (lama) | 2 | ✔ | ✔ | ✘ |
| `template-bku-pajak-bhp.xlsx` | 3 (BKU 31.413 · PAJAK 1.503 · BHP 26.631 baris) | ✔ | ✔ | ✔ |
| `template-bku-pajak-bhp-Admin.xlsx` | 3 (BKU 31.413 · PAJAK **5.000** · BHP 26.631 baris) | ✔ | ✔ | ✔ |

## 3. Simulasi jalur admin lengkap (banyak sekolah + offset baris)

Skrip `%TEMP%\bosp-admin-sim.js` mereplikasi isi loop `sendAdminExport(req, res, 'excel')` untuk mode **KECAMATAN** dengan data DB asli.

```text
sekolah dalam kecamatan: 35
dataset sinkron: 6
  20232848 SD NEGERI KALIMEKAR  -> sel PAJAK=783  barisMax=52  rowOffset=0
  20232762 SD NEGERI EKABAKTI   -> sel PAJAK=464  barisMax=32  rowOffset=50
  20232668 SD NEGERI CIDANGDEUR -> sel PAJAK=880  barisMax=58  rowOffset=80
  20233069 SD NEGERI PAGON       -> sel PAJAK=544  barisMax=37  rowOffset=136
  20232932 SD NEGERI KORANJI     -> sel PAJAK=1456 barisMax=94  rowOffset=171
  20233250 SD NEGERI SIDAMEKAR   -> sel PAJAK=1360 barisMax=88  rowOffset=263

sheet pada berkas hasil: BKU, PAJAK, BHP
PAJAK baris4            : A=20232848 B=SD NEGERI KALIMEKAR  G=Terima PPh 23 4% Sewa Kendaraan-Roda Empat …
PAJAK baris5            : A=20232848 B=SD NEGERI KALIMEKAR
PAJAK blok-2 mulai baris 54 : A=20232762 B=SD NEGERI EKABAKTI
```

**Kesimpulan poin 3:** keenam sekolah mendarat di sheet PAJAK pada blok barisnya masing-masing
(blok sekolah ke-2 mulai baris 54 = 4 + offset 50), dan berkas hasilnya berisi tiga sheet: BKU, PAJAK, BHP.

## 4. Kode baru boot bersih

Instance kedua dijalankan di port terpisah (tanpa mengganggu server yang sedang melayani user):

```text
healthz(3101)            = {"ok":true,"service":"bosp-pdf-mapper","dbConfigured":true,"uptime_s":5}
post export-excel(3101)  = {"error":"Sesi login tidak ditemukan.","code":"AUTH_REQUIRED"}
```

Route terdaftar (menjawab `AUTH_REQUIRED`, bukan 404) dan tidak ada galat saat memuat modul.
Instance uji ini langsung dihentikan kembali.

## 5. Akar masalah yang sebenarnya: SERVER YANG JALAN LEBIH TUA DARI PERBAIKANNYA

Semua bukti di atas diambil dari **kode di disk**. Yang melayani user adalah **proses Node yang sudah jalan sejak sebelum perbaikan**.

| Bukti | Nilai |
|---|---|
| Waktu sekarang (jam mesin) | `Fri Sep 11 2026 01:32:29 GMT+0700` |
| `GET /healthz` port 3000 | `uptime_s = 15545` (≈ 4 jam 19 menit) |
| → proses server mulai | **2026-09-10 21:13:24** (PID 20816, pemilik port 3000) |
| `server.js` terakhir ditulis | **2026-09-11 01:13:28** — ± 4 jam **sesudah** proses mulai |
| `lib/pajak-export.js` dibuat | **2026-09-11 00:55:19** — sesudah proses mulai |
| Commit unduhan PAJAK | `6f4ea56` 00:27 · `eee81a7` 01:01 · **`2c49cf8` 01:16** — semuanya sesudah proses mulai |

Pada 21:13 (saat server dijalankan) `server.js` **belum** memuat `require('./lib/pajak-export')`
(baris 29) dan belum memuat pemilihan `PAJAK_ADMIN_TEMPLATE_XLSX`. Node membaca berkas modul
**sekali saat start**, jadi seluruh logika PAJAK — dan bahkan berkas template gabungan yang baru
dibuat jam 00:27 — **tidak ikut termuat** oleh proses itu. Itulah sebabnya unduhan yang diuji user
masih berperilaku BKU/BHP saja: yang menjawab bukan kode yang ada di repo sekarang.

Konsisten dengan gejala lain: berkas statis (`public/index.html`, `public/app.js`) **selalu dibaca
segar dari disk**, sehingga user tetap melihat kartu berlabel "Excel BKU, PAJAK & BHP" dan pager
model baru — padahal server di belakangnya masih versi lama. Tampilan depan sudah baru, mesinnya belum.

## 6. Tindakan

- Restart proses server (tutup jendela `start.bat`, jalankan lagi) supaya kode baru termuat.
- Sesi login **disimpan di memori** (`const sessions = new Map()` — `server.js`), jadi setelah restart
  user perlu login ulang sekali. Data transaksi tidak terpengaruh: sumbernya Supabase, bukan memori.
- Tidak ada perubahan kode yang diperlukan untuk keluhan ini; kode di disk sudah terverifikasi benar.

## 7. Batas pengujian (jujur)

- Proses yang sedang jalan **tidak bisa dibaca isinya** secara langsung. Kesimpulan poin 5 dibangun dari
  tiga fakta yang saling menguatkan: `uptime_s` server, waktu tulis berkas kode, dan aturan Node yang
  memuat modul hanya saat start. Ketiganya menunjuk ke satu arah.
- Pengujian poin 1–3 **offline** (langsung memanggil modul), bukan lewat HTTP, supaya **tidak memakai
  kuota unduhan** user. Perilaku HTTP-nya (`/api/export-excel`, `/api/admin/export-excel`) belum
  diuji ulang di browser setelah server di-restart.
- Belum diuji: berkas hasil di Excel/WPS sungguhan (pengujian di sini membaca XML di dalam `.xlsx`).
