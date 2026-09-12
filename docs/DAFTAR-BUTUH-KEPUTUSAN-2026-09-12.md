# DAFTAR YANG MENUNGGU KEPUTUSAN PEMILIK — **SCOPE BARU SAJA**

Diperbarui: **2026-09-12** (versi kedua).

> **Kenapa dokumen ini ditulis ulang:** versi pertama mencampur **scope lama** yang sudah beres ke
> dalam daftar "menunggu keputusan". Itu keliru dan pemilik sudah menegur. **Versi ini hanya memuat
> scope baru.** Scope lama dipindahkan ke bagian tersendiri di bawah, dan isinya **hanya dua hal**.

## Batas scope yang ditegaskan pemilik (2026-09-12)

```text
SCOPE BARU  → yang sedang dibangun sekarang (Bagian H, I, J, K)
SCOPE LAMA  → tinggal DUA hal:
              1. STEP 9 — rilis, keamanan, cadangan, deployment
              2. menghidupkan kembali scope yang pernah dibatalkan:
                 tempat penyimpanan berkas PDF
              Selain dua itu, scope lama BERES.
```

---

# BAGIAN 1 — SCOPE BARU: yang masih menunggu lu

Cuma **tiga**. Dua di antaranya pilihan, satu perlu dipastikan.

## 1. Tempat penyimpanan berkas PDF — **gua sudah kasih saran, lu belum pilih**

Ini jawaban atas permintaan lu *"minta saran mana yang aman dan jelaskan perbandingan keduanya"*.
Sudah ditulis lengkap di **[BANDING-PENYIMPANAN-PDF.md](BANDING-PENYIMPANAN-PDF.md)**.

**Saran gua: Supabase Storage, bucket TERTUTUP + URL bertanda tangan.**

Alasan utamanya satu: **ia tidak bergantung pada keputusan hosting A/B yang belum lu ambil.** Cara
disk bergantung pada pilihan itu, dan beberapa platform sudah gugur karena tidak punya diska permanen
(DigitalOcean App Platform: *"tidak mendukung volume"*).

| Yang harus lu putuskan | Pilihan |
|---|---|
| Cara simpan | Supabase Storage *(saran gua)* atau disk server |
| Lama URL bertanda tangan | saran gua **pendek** (5–15 menit) |
| Seberapa sering ekspor cadangan berkas | saran gua **harian**, disimpan di luar Supabase |

**Satu hal yang berlaku di dua pilihan itu** (dari dokumen resmi Supabase): cadangan basis data
**tidak** memuat berkas di Storage. Jadi berkasnya **tetap tidak tercadangkan** kalau tidak diurus
sendiri. Ini bukan alasan memilih salah satu — dua-duanya sama-sama perlu cadangan terpisah.

## 2. Kuota FREE 3× seumur hidup — **satu hal perlu lu pastikan**

Sudah gua catat di **K.5**. Yang masih perlu lu pastikan hanya ini:

> Catatan lama menyebut batas FREE ada pada **unduh template lengkap**. Apakah batas template lengkap
> itu **tetap berlaku berdampingan** dengan batas **3× Excel BKU/PAJAK/BHP** yang baru ini, atau
> **digantikan**?

Gua **belum menyentuh kodenya** sebelum ini jelas — salah tafsir di titik ini langsung mengubah apa
yang boleh dilakukan sekolah. Yang sudah jelas dan tidak perlu ditanyakan lagi: **3× dihitung seumur
hidup akun**, **yang dibatasi adalah unduhan — bukan unggahan**, dan **unggahan tetap bebas**.

## 3. Langganan PRO — **dua hal**, dan ini scope baru

Pemilik menegaskan topik langganan dipegang **sebagai scope baru saja**, tidak dicampur dengan
catatan PRO di dokumen lama.

| # | Yang belum ditetapkan |
|---|---|
| a | **Lama masa berlaku PRO** |
| b | **Cara naik PRO setelah membayar** — otomatis, atau ditandai admin? |

Catatan pelaksanaan: tabel `lifetime-quota` dan pungsi `consumeLifetimeQuota`
(`lib/supabase.js:20`) memang sudah dibangun untuk kuota seumur hidup. Perlu diperiksa apakah
migrasinya sudah jalan — catatan lama menyebut belum, dan isinya masih mengunci maksimal **1**
unggahan.

---

# BAGIAN 2 — SCOPE BARU: sudah lu putuskan, tinggal dikerjakan

| # | Keputusan lu | Status pengerjaan |
|---|---|---|
| 1 | **B5 — bentuk status "perbaikan"** = **kolom penanda terpisah** (saran b) | **belum dikerjakan** — tercatat di `SCOPE-GABUNGAN` K.3 |
| 2 | **B6 — Super Admin TIDAK melihat ARKAS** (saran b), cakupan hanya ARKAS | **belum dikerjakan** — tercatat di `SCOPE-GABUNGAN` K.4 |
| 3 | **A2 — izin batching** `forwardRegionalTransactionDatasets` | **SELESAI** — commit `5fb70de`, uji kontrak 54/54, tiga penjaga lulus |
| 4 | **A3 — 1 baris ARKAS lama** | **SELESAI** — lu hapus sendiri; gua tidak menyentuh data produksi |
| 5 | **B12 — rapikan catatan K1–K14** | **SELESAI** — 13 ditutup, 1 perlu satu pemeriksaan (lihat bawah) |

## Satu pemeriksaan murah yang belum bisa ditutup dari kode (K3)

Bukan keputusan, hanya perlu dilihat sekali. Pertanyaannya: **konteks folder Riwayat bertahan atau
tidak setelah halaman dimuat ulang?** Kode tidak bisa menjawabnya — `persistWorkbook()` menyimpan
keadaan *workbook* (data, meta, berkas), **bukan** konteks Riwayat, dan tidak ada `state.history`
di `app.js`.

```text
1. Akun admin → folder Riwayat → pilih satu sekolah/periode
2. Tekan F5
3. Konteksnya masih terbuka (beres) atau kembali ke daftar (belum beres)?
```

---

# BAGIAN 3 — SCOPE LAMA: **tinggal dua**, tidak ada yang lain

| # | Item | Status |
|---|---|---|
| 1 | **STEP 9** — rilis, keamanan, cadangan, deployment | **belum dikerjakan** — memang sengaja paling akhir |
| 2 | **Menghidupkan kembali scope tempat penyimpanan berkas PDF** | **sedang diputuskan** — menunggu pilihan di Bagian 1 butir 1 |

---

# LAMPIRAN — yang sudah tertutup, jangan ditanyakan lagi

| Butir | Kenapa tertutup |
|---|---|
| **RENCANA KERJA §E butir 1** (izin siklus Sinkron) | **Kodenya sudah dikerjakan** — commit `4ccd27d`. Yang tersisa hanya verifikasi opsional |
| **RENCANA KERJA §E butir 2** (cara (a) atau (b)) | **Usang** — sudah dikerjakan dengan **cara (a)**; `public/index.html` tidak disentuh |
| **RENCANA KERJA §E butir 3** (pagar role Langkah 5) | **Sudah disahkan** 2026-09-12 |
| **E1** pilihan sekolah antar tab | = **Bug B Fase 6**, sudah diputuskan **sengaja tidak dikerjakan**. Dokumen `VALIDASI-SCOPE-LAMA` belum diperbarui |
| **E4** simpan hasil pembacaan template | = **C.1**, sudah **DIBATALKAN (sudah diukur)**. Dokumen `VALIDASI-SCOPE-LAMA` belum diperbarui |
| **E2** pengesahan zona beku | **Disahkan** — lihat `STATUS-PEKERJAAN` K10 |
| **E3** render tabel bertahap | = **Tahap E (Tier 3)**, dan itu **scope lama**. Bagian paling boros sudah dibereskan 2026-09-12 |
| **CHECKLIST-RILIS §3.3 & penutup** | **Scope lama.** Pemilik menyatakan sudah dibahas; **tidak diangkat lagi di sini** |
| **item 66 & 74** (STATUS) | Sudah **dibatalkan** 2026-09-12 — diganti pendekatan Review PDF |
| **C5, E5, D1** (VALIDASI-SCOPE-LAMA) | Sudah ditutup/dibatalkan 2026-09-12 |
| **RENCANA KERJA Langkah 1 & 2** (T6a & T6b) | **Sudah dikerjakan** — `4ccd27d`, padahal header masih menulis "tertahan". Header sudah gua betulkan |

## Koreksi gua sendiri, supaya tidak terulang

1. **`lib/supabase.js` bukan zona beku.** Gua sempat bilang begitu; setelah menjalankan penjaganya
   sendiri, berkas itu **tidak** ada di daftar yang di-hash utuh. Izin lu tetap dicatat, tetapi
   alasannya bukan "zona beku".
2. **B10 keliru.** Gua menyamakan **E4** (*menyimpan hasil pembacaan template*) dengan **Langkah 7 /
   T3-B** (*menyimpan hasil ukur lebar kolom*). **Itu dua hal berbeda.** Sudah gua betulkan.
3. **Daftar versi pertama terlalu luas.** Ia menarik butir dari **dokumen scope lama**
   (`VALIDASI-SCOPE-LAMA`, `CHECKLIST-RILIS`, `STATUS` Bagian 3) yang statusnya sudah usang, lalu
   menyajikannya seolah masih menunggu keputusan. Itu kesalahan gua — dan versi ini memperbaikinya.
4. **`§4-E` ternyata ada**, di **root** `BOSP-PROJECT-CANONICAL-PLAN.md` (bagian *"E. Aturan izin
   perubahan (LOCKED 2026-09-10)"*), **bukan** di dalam `docs/`. Dokumen-dokumen di `docs/` merujuknya
   tanpa menyebut letaknya.
5. **Bukti-bukti lama tadi belum bersumber resmi.** Saat menyusun daftar pertama, sebagian butir gua
   ambil dari ringkasan dokumen. Untuk daftar ini, tiap butir sudah diperiksa ulang langsung ke kode,
   riwayat Git, atau pengukuran — bukan dari ingatan.
