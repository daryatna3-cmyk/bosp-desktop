# Pengukuran Ulang Performa Tab BKU / BHP / PAJAK / RO

Tanggal: 2026-09-10 · Aplikasi: http://localhost:3000 (KERTAS KERJA BOSP 2026)
Login: `kec.purwadadi@domain.com` → `/api/auth/me` = `{"authenticated":true,...,"role":"ADMIN_KECAMATAN","kecamatan":"Purwadadi"}` (login OK, `/api/auth/login` 1241 ms).
Metode: `window.fetch` dibungkus + Resource Timing (lihat `harness.js`). Tab difokuskan (`visibilityState=visible`). **READ-ONLY**: hanya klik menu, pindah tab, refresh. Tidak ada upload/sinkron/atur periode/simpan/hapus.

> Catatan penting: setelah server di-restart, halaman bootstrap login **sudah** memanggil `editor-dataset` sekali (ini cache-miss sejati). Untuk memperoleh cache-miss yang bersih, dipakai sekolah yang belum pernah dimuat: **SD NEGERI EKABAKTI (npsn=20232762)**; sekolah default adalah **SD NEGERI CIDANGDEUR (npsn=20232668)**. Karena itu angka "dingin" tersedia dari bootstrap login dan dari sekolah baru.

---

## 1. Tabel ringkasan angka

| Modul | Kunjungan dingin (ms) | Kunjungan hangat (ms) | Jumlah request / pindah tab | Durasi `editor-dataset` | Durasi `/api/sheet/<nama>` |
|---|---|---|---|---|---|
| **BKU** | 1428 (bootstrap login, cache kosong) · 6569 (sekolah baru) | 18 – 574 (cache hit) · satu outlier 2149 | **1** | dingin 1428 → hangat **18–574** | – |
| **BHP** | sama endpoint `editor-dataset` dgn BKU (berbagi cache) → 574 | 26 – 1379 | **1** | dingin 6569 → hangat **26–574** | – |
| **PAJAK** | 6375 / 6682 | 718 – 3124 | **1** | – | dingin 6375–6682 → hangat **718–3124** |
| **RO** | 2616 – 2860 | 505 – 726 | **1** | – | dingin 2616–2860 → hangat **505–726** |

BKU & BHP memakai endpoint yang sama (`/api/admin/region/editor-dataset?npsn=...`); PAJAK & RO memakai `/api/sheet/PAJAK?max=200` dan `/api/sheet/RO?max=5000`.

Distribusi seluruh sampel `editor-dataset` (n=17): min **18**, median **1428**, maks **8503** ms.
Distribusi `sheet/PAJAK` (n=8): min **718**, median **4078**, maks **8464** ms.
Distribusi `sheet/RO` (n=8): min **505**, median **2670**, maks **5108** ms.

Variasi sangat besar (≥100x) pada endpoint yang sama. Lonjakan terbesar terjadi saat dua request berat jalan bersamaan (mis. PAJAK 6375 + editor-dataset 4912 paralel) — konkurensi memperbesar angka.

## 2. BKU & BHP — `/api/admin/region/editor-dataset`

| | Sebelumnya | Sekarang | Perubahan |
|---|---|---|---|
| Dingin | 3299 ms | **1428 ms** (bootstrap login) | **−56,7 %** |
| Hangat | 4898 ms | **18–574 ms** saat cache hit (median keseluruhan 1428 ms; ada sampel "hangat" 2149 ms) | **−88 % s/d −99 %** (best case) |

Bukti cache bekerja (sekolah 20232762, urutan berurutan):
`BKU 6569 → BHP 574` dan `BKU 2818 → BHP 416 → BKU 176` (ms). Jadi begitu cache hangat, editor-dataset turun ke sub-detik.
Namun panggilan pertama setelah idle / cache-miss **masih 1,9–8,5 s** (6569, 8503, 5292, 6449, 4912, 2818, 2149), jadi tidak selalu lebih baik dari 3299 ms lama.

## 3. PAJAK — `/api/sheet/PAJAK`

| | Sebelumnya | Sekarang | Perubahan |
|---|---|---|---|
| Dingin | 4356 ms | 6375 / 6682 ms | **+15 % s/d +53 %** (lebih lambat) |
| Hangat | 939 ms | 718 – 3124 ms (min 718, tetapi sampel lain 2186 / 2275 / 3124) | best case **−23,5 %**, typikal **+133 % s/d +233 %** |

Kesimpulan: **tidak membaik**. Rata-rata/median PAJAK (4078 ms) jauh di atas 939 ms. Payload terbesar (581.848 byte) → paling lambat.

## 4. Jumlah request per perpindahan tab

Urutan uji: `BKU → PAJAK → RO → BHP → PAJAK → BKU` → **1 request setiap pindah tab (6/6)**.
Kasus "2x request per pindah tab" **tidak muncul lagi** → **−50 % (2 → 1)**.
Catatan: bila sebuah modul diklik ulang < ~10 detik setelah kunjungan sebelumnya, request = **0** (cache sisi klien), jadi maksimum tetap 1 — tidak pernah 2.

## 5. Ringkasan persentase vs angka pembanding

| Item | Sebelum | Sekarang | Δ |
|---|---|---|---|
| editor-dataset dingin (BKU/BHP) | 3299 | 1428 | **−56,7 %** |
| editor-dataset hangat (BKU/BHP) | 4898 | 18–574 | **−88 % … −99 %** (best case) |
| sheet/PAJAK dingin | 4356 | 6375–6682 | **+46 % / +53 %** |
| sheet/PAJAK hangat | 939 | 718–3124 | **−23,5 %** (best) … **+233 %** |
| request per pindah tab | 2x | 1x | **−50 %** |
| sheet/RO | (tidak ada pembanding) | dingin 2616–2860 → hangat 505–726 | tidak dapat dihitung |

## 6. Yang tidak dapat diukur (beserta alasan)

1. **Angka "dingin" murni untuk PAJAK pada sekolah default 20232668** — cache server sudah terisi sebelum pengukuran terkontrol; sampel PAJAK pertama (6375 ms) tumpang-tindih dengan request editor-dataset, jadi tidak bersih. Sampel dingin bersih hanya dari sekolah baru 20232762 (6682 ms).
2. **Nilai `transferSize` Resource Timing tidak dapat dipakai** — selalu dilaporkan 300 byte untuk semua respons (termasuk payload editor-dataset 266 KB). Ukuran body dipakai dari pembungkus `fetch` (`arrayBuffer().byteLength`).
3. **TTL cache server tidak dapat ditentukan** — teramati hit cepat (≤0,9 s) bila dipanggil berulang dalam hitungan detik, tetapi miss (1,9–8,5 s) setelah idle; mekanisme/TTL pasti tidak diungkap server.
4. **Jumlah baris tabel tidak stabil** (tampak ter-virtualisasi: 348–732), sehingga penanda "tabel berisi data" mengandalkan kombinasi selesainya request data + adanya baris.
5. **Perbandingan antar-sekolah tidak apple-to-apple** — angka lama 3299/4898 & 4356/939 tidak menyebut sekolah; angka terukur di sini mencakup dua sekolah.

## 7. Kesimpulan jujur

**Sebagian membaik — per modul:**

- **BKU & BHP (`editor-dataset`): MEMBAIK.** Cache berjalan: setelah cache hangat, request turun ke 18–574 ms (sebelumnya hangat 4898 ms → perbaikan besar). Cache-miss pertama tetap 1,9–8,5 s, jadi belum konsisten.
- **RO (`/api/sheet/RO`): MEMBAIK (tanpa pembanding lama).** Hangat 505–726 ms, dingin 2,6–2,9 s.
- **PAJAK (`/api/sheet/PAJAK`): TIDAK MEMBAIK.** Masih 718–3124 ms saat hangat (median 4078 ms), sedangkan pembanding hangat sebelumnya 939 ms. Endpoint ini tetap yang paling lambat.
- **Request per pindah tab: MEMBAIK.** Kini 1x (sebelumnya 2x).
- **Console error: 0** selama seluruh pengukuran.

Request yang **masih lambat**: `/api/sheet/PAJAK` (0,7–8,5 s) dan panggilan `editor-dataset` yang belum hangat (1,9–8,5 s). `/api/admin/region/editor-schools` juga cukup lambat (1489 / 2914 ms) tetapi tidak termasuk lingkup tugas.

Karena variasi sangat tinggi dan pembanding lama tidak menyebut sekolah yang sama, hasil ini **tidak boleh diringkas sebagai "berhasil" secara menyeluruh**. Bukti kuat hanya untuk: (a) cache editor-dataset bekerja saat hangat, (b) hitungan request per tab sudah 1x. Untuk PAJAK, angka tidak mendukung klaim perbaikan.

---

### Berkas lampiran
- `harness.js` — skrip harness (pembungkus `fetch`, pembaca Resource Timing, timer klik→tabel).
- `raw_measurements.json` — data mentah seluruh sampel (timeline Resource Timing 2 sesi, sampel pembungkus, ukuran body, hitungan request per tab, error konsol).
