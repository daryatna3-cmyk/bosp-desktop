# BUKU KEPUTUSAN — satu halaman validasi

Diperbarui: **2026-09-15 (versi ketujuh)**. Menggantikan versi keenam.
Nama berkas tetap `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` supaya tautan lama tidak putus.

> ## Kenapa versi kelima salah
> Versi kelima mengambil hasil **lacak otomatis** lalu menaruh **semua** butir yang tidak ketemu jejak keputusan ke satu keranjang "belum diputuskan". Itu salah: dokumen sumber memakai **lima** keadaan berbeda, dan cuma satu di antaranya yang benar-benar menunggu keputusan lu.
>
> | Keadaan sebenarnya | Versi kelima menyebutnya | Yang benar |
> |---|---|---|
> | Sudah beres dikerjakan | "belum diputuskan" | tidak perlu apa-apa lagi |
> | Sudah lu putuskan, pekerjaannya belum jalan | "belum diputuskan" | tinggal dikerjakan |
> | Butuh **izin** menyentuh berkas beku | "belum diputuskan" | izin ≠ keputusan |
> | Butuh **akses akun** | "belum diputuskan" | aktifkan akunnya |
> | Benar-benar belum ada arah | "belum diputuskan" | **ini yang menunggu lu** |

> ## Cara pakai — cukup halaman ini, tidak perlu membuka dokumen lain
> - **Bagian 1** — sudah beres. **Jangan ditanya lagi.**
> - **Bagian 2** — sudah lu putuskan, tinggal dikerjakan. Lu tidak perlu memutuskan apa pun.
> - **Bagian 3** — cuma butuh izin. Sekali bilang "boleh", selesai.
> - **Bagian 4** — cuma butuh akun diaktifkan.
> - **Bagian 5** — **yang benar-benar menunggu keputusan lu.** 15 baris (13 soal arah + 2 tinggal konfirmasi).
> - **Bagian 6** — arsip, bukan antrean.
> - **Bagian 7** — dokumen yang saling bertabrakan, mana yang berlaku.

---

# BAGIAN 1 — sudah beres, jangan ditanya lagi (14)

| # | Pekerjaan | Buktinya |
|---|---|---|
| 1 | T6a — kirim nama berkas saat Sinkron | `RANGKUMAN-RENCANA-KERJA-BERTAHAP`, bagian B: Langkah 1 selesai (`4ccd27d`) |
| 2 | T6b — pesan jujur bila berkas tidak tercatat | bagian B: Langkah 2 selesai (`4ccd27d`) — bagian B juga mencatat header lama yang menyebut keduanya "tertahan" sudah **dinyatakan keliru** |
| 3 | T2 — pangkas kolom SALDO tengah REKAP BELANJA | bagian B: Langkah 3 selesai (`69550ac`) |
| 4 | T7 — bersihkan teks bawaan | bagian B: Langkah 4 selesai (`d2972f2`) |
| 5 | T5 — label ikut gulir | bagian B: Langkah 5 selesai (`f30a3e0`, `dcd4c36`, `62c885c`) |
| 6 | T3-A — pager tanpa bangun ulang | bagian B: Langkah 6 selesai (`5cc8eab`) |
| 7 | Bukti unduh RKAS | `SCOPE-VALIDASI-PER-ROLE`, bagian F butir 10: "sudah beres; jangan diminta lagi" |
| 8 | REKAP BELANJA meluber 10 px | bagian F butir 9: sudah beres |
| 9 | Data lama ARKAS menggantung | bagian F butir 12: sudah ditutup |
| 10 | Comparator golden + inventaris fixture | `RANGKUMAN-RENCANA-KERJA-BERTAHAP`, bagian E: comparator selesai (`PASS bosp-2026-sample`) |
| 11 | **Pengukuran** audit transisi Admin Kecamatan — sudah selesai (12→10 kolom, `fixed`, 1582 px) | `SCOPE-VALIDASI-PER-ROLE`, bagian A, anak-bagian "Bukti audit A-14 sampai A-17". **Penting: yang beres di sini hanya pengukurannya** — perbaikannya belum: A-14 menunggu keputusan lu (Bagian 5 nomor 10), sedangkan A-15/A-16/A-17 menunggu dikerjakan (Bagian 2 nomor 9) |
| 12 | Zona beku — sidik jari template + 12/12 region | `audit/AUDIT-GABUNGAN.md` bagian 30 · commit `52b6823`, `2c36aae` |
| 13 | Reset sandi lewat admin + layanan surel tidak perlu | `CHECKLIST-RILIS` bagian 2.7 — sudah diputuskan 2026-09-12 dan tercentang |
| 14 | **Penyimpanan berkas PDF permanen — DIBATALKAN PERMANEN**, ditegaskan ulang oleh pemilik 2026-09-15 ("tidak butuh penyimpanan berkas PDF"). **Jangan diusulkan lagi.** | Jejaknya berlapis: `VALIDASI-SCOPE-LAMA` (keputusan pemilik: buang scope ini) · blueprint (dicabut 2026-09-12) · `SCOPE-GABUNGAN-BOSP` §K.6 · `SCOPE-PERBAIKAN-UI` bagian 1 ("DIBATALKAN — lu putuskan 2026-09-12") · `docs/README.md` (banding penyimpanan PDF: tidak dipakai). **Satu-satunya syarat buka kembali:** kalau kelak ada permintaan "Kabupaten/Kecamatan mau membuka PDF milik sekolah" (§K.6.2) |

---

# BAGIAN 2 — sudah lu putuskan, tinggal dikerjakan (12)

Semua baris di bawah **sudah punya keputusan lu**. Yang kurang cuma pengerjaan. Sumber utamanya `SCOPE-VALIDASI-PER-ROLE` — baris 1–9 dari **bagian G** (daftar "yang sudah boleh dikerjakan tanpa keputusan baru"), baris 10–12 dari **bagian B, C, dan D** dokumen yang sama (bukan bagian G).

| # | Pekerjaan | Status di dokumen sumber |
|---|---|---|
| 1 | Boot/loading admin — teks disetujui "Memuat data sekolah terpilih…" | A-01/A-02: bisa dikerjakan + verifikasi |
| 2 | Kartu identitas admin disembunyikan di BKU/BHP | A-04: bisa dikerjakan + verifikasi |
| 3 | Sidebar label & tooltip layar kecil | A-05/A-06: bisa dikerjakan + verifikasi |
| 4 | Toolbar/pemilih sekolah tidak melewati tepi ≤600 px | A-07/SEK-05: bisa dikerjakan + verifikasi |
| 5 | Judul modul aktif & fallback viewer "Sheet" | A-09/A-10: bisa dikerjakan + verifikasi |
| 6 | Restore tab terakhir setelah reload | A-11/SEK-07: bisa dikerjakan + verifikasi |
| 7 | Cache endpoint sekolah admin (panggilan ganda) | A-12: bisa dikerjakan, tanpa verifikasi tampilan |
| 8 | Render tabel besar bertahap — syarat ukuran tidak berubah | A-08/SEK-08: bisa dikerjakan + verifikasi |
| 9 | Kunci lebar kolom BKU + reset setelah resize | A-15/A-16/A-17: **setelah A-14** disetujui |
| 10 | Pulihkan tabel Kecamatan + kolom lewat scroll + loading-nya | `SCOPE-VALIDASI-PER-ROLE` **bagian B** — KEC-02 (baru jalan setelah KEC-01), KEC-03, KEC-05 |
| 11 | Pola yang sama untuk Kabupaten/Super Admin | bagian **C** — KAB-02, KAB-03, KAB-04 |
| 12 | BKU sekolah jangan rusak + sidebar sekolah | bagian **D** — SEK-02, SEK-06 |

**Catatan:** `RANGKUMAN-RENCANA-KERJA-BERTAHAP` menaruh seluruh poin ini sebagai 🗄️ **arsip/nonaktif**. Jadi kalau lu ingin ini dikerjakan, itu **keputusan membuka arsip** — bukan keputusan baru soal isinya. Isinya sendiri sudah final.

---

# BAGIAN 3 — cuma butuh izin, bukan keputusan (4)

Ini **bukan** pertanyaan arah. Semuanya sudah lu putuskan; yang menghalangi cuma satu hal: berkasnya masuk **zona beku**, dan aturan project bilang zona beku hanya dibuka kalau lu memintanya sendiri.

| # | Pekerjaan | Berkas yang perlu dibuka | Cukup bilang |
|---|---|---|---|
| 1 | UI-04 kepala halaman melar 589 px | `public/style.css` | "boleh" |
| 2 | UI-05 kartu identitas admin di BKU/BHP | `public/style.css` | "boleh" |
| 3 | UI-09 elemen melewati tepi ≤600 px | `public/index.html` | "boleh" |
| 4 | UI-12 LAM/SPTJM terpotong | `public/style.css` | "boleh" |

Sumber: `RANGKUMAN-RENCANA-KERJA-BERTAHAP`, bagian G.2 baris E — yang mencatat keempatnya sebagai "sisa perbaikan UI yang butuh izin zona beku". Induk scope-nya berstatus arsip, jadi izin saja belum cukup untuk memulai: lu perlu juga **membuka arsipnya**.

---

# BAGIAN 4 — cuma butuh akun diaktifkan (2)

Bukan keputusan, bukan izin kode — cuma login.

| # | Yang diperlukan | Kenapa |
|---|---|---|
| 1 | Login/aktifkan **Admin Kabupaten Subang** di Chrome | `SCOPE-VALIDASI-PER-ROLE` bagian G: "bukti akses yang masih diperlukan" |
| 2 | Login/aktifkan **Super Admin** di Chrome | sama |

| 3 | Setelah kedua akun aktif — ini lanjutan otomatis, bukan keputusan | **T-05** (audit transisi Kabupaten & Super Admin) plus butir **A-18, KAB-01, KAB-05, KEC-06**, yang di dokumen sumber semuanya berstatus **AUDIT/PENDING AKSES** |

Dokumen `SCOPE-VALIDASI-PER-ROLE` memperingatkan: *"jangan menyimpulkan dua role tersebut dari hasil Kecamatan."*

---

# BAGIAN 5 — benar-benar menunggu keputusan lu (15 baris)

| # | Yang ditanyakan | Pilihannya | Sumber |
|---|---|---|---|
| 1 | **Hosting A atau B** | — **(perlu konfirmasi, lihat bagian 7 C1)** | `CHECKLIST-RILIS` bagian 3.3 |
| 2 | Siapa yang mengoperasikan | Siapa menyetujui reset, siapa menjawab sekolah, jam berapa siap | bagian 3.3 |
| 3 | Kalau server mati, janji ke sekolah apa | Berapa lama boleh mati, dan diberitahu bagaimana | bagian 3.3 |
| 4 | Kebijakan cadangan | (a) berapa sering · (b) berapa lama disimpan · (c) siapa saja yang boleh memulihkan | bagian 2.4 |
| 5 | **PRO dijual — rinciannya** (keputusan "PRO: DIJUAL" sudah ada di bagian 3.1) | (a) **lama masa berlaku** — dokumen menulis tegas "**Belum ditetapkan pemilik**" · (b) model penagihan: langganan tahunan atau sekali bayar per periode · (c) harga + batas kuota PRO · (d) cara bayar (transfer/VA, QRIS, e-wallet) + penyedia · (e) aktivasi: otomatis atau admin menandai manual · (f) cara memperbarui & menghentikan · (g) kuitansi/bukti bayar · (h) tampilkan batas kuota & sisa pemakaian · (i) apa yang terjadi kalau kuota habis di tengah periode · (j) kewajiban pajaknya · (k) **4 hal yang diminta diputuskan sekalian:** pengingat 30 hari sebelum berakhir · kalau habis **turun ke FREE** dan data tidak pernah dihapus · perpanjangan **manual** · masa tenggang tidak perlu | `CHECKLIST-RILIS` bagian 3.2 · `SCOPE-GABUNGAN-BOSP` §K.5.2 |
| 6 | Siapa yang memasukkan data awal tiap sekolah | — | bagian 7 |
| 7 | Siapa yang mengurus pembaruan template setiap periode baru | — | bagian 7 |
| 8 | Jalur bantuan | Sekolah menghubungi siapa, lewat apa | bagian 7 |
| 9 | **A-14 / KEC-01** — struktur BKU admin | Semua role admin wajib 10 kolom seperti baseline sekolah? (usulan: `NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO`) | `SCOPE-VALIDASI-PER-ROLE` bagian G |
| 10 | **SEK-03** — tabel sekolah selain BKU | Semua tabel sekolah ikut dikunci lebar kolomnya, atau hanya BKU? | bagian G |
| 11 | **SEK-04** — LAM BA REKON kolom tengah | Dikunci + scroll, atau dibiarkan? | bagian G |
| 12 | **UI-17** — kolom pencarian admin | Pindah ke kanan: hanya BKU/BHP atau semua editor admin? Pemilih sekolah ikut pindah? | bagian G |
| 13 | **SEK-09** — bentuk akhir SPTJM/LAM | Melipat/menyempit tanpa isi yang hilang | bagian D |
| 14 | Celah uji penjaga zona beku + label region | (a) `--check` juga diperiksa rentangnya (mengubah perilaku penjaga), atau dibiarkan? · (b) label `server.js` 2972-3064 diperbaiki atau rentangnya dipersempit? | `audit/AUDIT-GABUNGAN.md` bagian 30 |

| 16 | **Konfirmasi batas FREE** | Bahwa batas FREE memang **hanya** pada unduh template lengkap; unduhan lain (per-sheet, PDF, RKAS) **bebas**, dan unggahan **bebas** | `SCOPE-GABUNGAN-BOSP` §G.3 butir 2 — tercatat di sana sebagai "yang belum diputuskan pemilik" |

**Ringkasnya: 13 baris betul-betul soal arah + 2 baris tinggal dikonfirmasi (nomor 1 dan 16).** Sisanya di halaman ini bukan keputusan.

---

# BAGIAN 6 — arsip, bukan antrean (7)

Tidak dibuka kecuali lu memberi validasi eksplisit. Sumbernya `RANGKUMAN-RENCANA-KERJA-BERTAHAP` bagian C dan G.2.

| # | Isi | Status |
|---|---|---|
| 1 | TAHAP 1–6 (UI/responsif) | 🗄️ arsip/non-aktif |
| 2 | NEXT-01…NEXT-06 — implementasinya ada di `da5cb04` | 🗄️ arsip/non-aktif |
| 3 | Langkah 7–8 (T3-B + verifikasi opsional) | 🗄️ arsip/non-aktif |
| 4 | Fixture pasangan tahun 2025 (golden test) | temuan terbuka, sifat arsip — hanya bila payload 2025 terekonkiliasi |
| 5 | Performa lanjutan (PAJAK, `editor-dataset`) | temuan audit, arsip |
| 6 | Penataan dokumen/evidence (TAHAP 6) | 🗄️ arsip/non-aktif |
| 7 | **A-13** — `/api/settings` membalas 403 untuk admin | status di dokumen sumber: **TIDAK DIKERJAKAN DULU**, dengan syarat buka kembali yang eksplisit: hanya kalau pemilik menetapkan bahwa admin memang harus membaca endpoint itu |

---

# BAGIAN 7 — dokumen yang bertabrakan, mana yang berlaku (12)

| # | Hal | Yang bertabrakan | Yang berlaku |
|---|---|---|---|
| C1 | **Hosting A atau B** | `CHECKLIST-RILIS` bagian 3.3 masih menaruhnya "menunggu keputusan"; `RANGKUMAN-RENCANA-KERJA-BERTAHAP` bagian D mencatat hosting **B** sebagai **sudah diputuskan** | **perlu lu konfirmasi** — kalau benar sudah B, aku pindahkan ke Bagian 1 |
| C2 | T6a & T6b | header lama bilang "tertahan"; koreksi resmi bilang keliru | **selesai** (`4ccd27d`) — sudah masuk Bagian 1 |
| C3 | Review Data | §K.10.1 bilang selesai; §K.11 membatalkan | **dibatalkan** |
| C4 | Penyimpanan berkas PDF permanen | `VALIDASI-SCOPE-LAMA` bilang "**DIBALIKKAN 2026-09-12**, dihidupkan lagi"; `STATUS-PEKERJAAN-BOSP` bilang "DIHIDUPKAN LAGI"; §G.2.4 membuka scope baru — **vs** blueprint ("**DIBATALKAN 2026-09-12**"), `SCOPE-PERBAIKAN-UI` bagian 1 ("DIBATALKAN — lu putuskan 2026-09-12"), `docs/README.md` ("dibatalkan, tidak dipakai"), dan keputusan pemilik di `VALIDASI-SCOPE-LAMA` ("buang scope penyimpanan berkas PDF permanen") | **DIBATALKAN — selesai.** Pemilik menegaskannya lagi 2026-09-15: *"tidak butuh penyimpanan berkas PDF."* Ini bukan konflik yang menunggu keputusan; ini 4 dokumen yang belum mencatat keputusan yang sudah ada. Sudah masuk **Bagian 1 nomor 14** |
| C5 | Card unggah banyak berkas Kab/SA | §G.2.2b bilang jadi Review PDF; §K.11 membatalkan | **dibatalkan** |
| C6 | UI-18 lama (menyamaratakan semua tabel `auto`) | dokumen UI masih menaruhnya butuh keputusan | **diganti T-01…T-05** — jangan dikunci serentak |
| C7 | Render tabel besar | `STATUS-PEKERJAAN` bilang perlu keputusan | **boleh dikerjakan** selama dimensi/lebar/urutan/scroll tidak berubah |
| C8 | NEXT-01…06 & TAHAP 1–6 | dokumen UI bilang "menunggu validasi" | **arsip/non-aktif** |
| C9 | ARKAS jalur data per sekolah | `VALIDASI-SCOPE-LAMA` bilang terbuka | **ditunda** sampai data ARKAS 56 sekolah masuk |
| C10 | Unduh RKAS kosong | §K.7 (judul bagiannya: "BUG BARU: hasil unduh RKAS kosong") vs §K.9.5 | **sudah beres** — buktinya di §K.9.5 (berkas unduhan dari pemilik berisi 3.864 sel di baris data) **dan** di `SCOPE-VALIDASI-PER-ROLE` §F butir 10 ("Bukti unduh RKAS — sudah beres; jangan diminta lagi") |
| C11 | Audit Kabupaten/Super Admin | dokumen per-role bilang "pending akses"; blueprint bilang audit 4 role selesai | **auditnya selesai; yang kurang akunnya** → Bagian 4 |
| C12 | **Kartu SALDO & PENERIMAAN untuk admin** | `SCOPE-VALIDASI-PER-ROLE` A-03: "kartu tidak ditampilkan untuk admin", status TIDAK PERLU/DITUTUP — **vs** §K.11 tabel keputusan 2026-09-13: card SALDO & PENERIMAAN **"muncul lagi"** untuk Super Admin, Admin Kabupaten, dan Admin Kecamatan | **perlu lu putuskan** — dua dokumen menyebut hal yang sama dengan kesimpulan berlawanan |

---

# LAMPIRAN 1 — pilihan yang sudah disiapkan

**Untuk nomor 5(d) — cara mengaktifkan PRO setelah dibayar** (`CHECKLIST-RILIS` bagian 3.2 menulis dua pilihan):

| | (a) Otomatis | (b) Admin menandai manual |
|---|---|---|
| Yang perlu dibangun | integrasi penyedia pembayaran (tidak ada sama sekali di `package.json` sekarang) | tombol admin di `public/index.html` (berkas zona beku) |
| Risiko | kerja paling besar dari seluruh daftar rilis | membuka berkas beku untuk perubahan tampilan |

Saran: **(b) dulu**, karena (a) menuntut integrasi pembayaran yang belum ada sama sekali. Tapi ini tetap keputusan lu.

---

# LAMPIRAN 2 — koreksi gua sendiri

**Dari versi kelima ke keenam (2026-09-15):**

1. **Versi kelima mencampur lima keadaan jadi satu.** Semua butir tanpa jejak keputusan dijejalkan ke "belum diputuskan", padahal dokumen sumber membedakan: sudah beres · sudah diputuskan tapi belum dikerjakan · butuh izin · butuh akses · benar-benar belum ada arah. Akibatnya kelihatan jauh lebih banyak yang menggantung daripada kenyataannya, dan pekerjaan yang sudah beres ikut tercetak sebagai menunggu.
2. **Hosting A/B ditaruh sebagai penghambat nomor satu** — padahal `RANGKUMAN-RENCANA-KERJA-BERTAHAP` sudah mencatat hosting **B** sebagai **sudah diputuskan**. Sekarang masuk bagian 7 C1 untuk lu konfirmasi.
3. **T6a/T6b masuk daftar menunggu keputusan** — padahal keduanya **selesai** (`4ccd27d`) dan header lama yang bilang "tertahan" sudah **dinyatakan keliru** secara resmi.
4. **UI-01/04/06/07 masuk daftar keputusan** — padahal di dokumen sumbernya berstatus **"sudah boleh dikerjakan tanpa keputusan baru"**. Sekarang masuk Bagian 2.
5. **UI-18 lama masuk daftar keputusan** — padahal sudah **diganti** T-01…T-05 dan masuk daftar "jangan diungkit lagi".
6. **Butir audit (`AUDIT/PENDING AKSES`: A-18, KAB-01, KAB-05, KEC-06) disebut keputusan** — padahal yang kurang **akun**, bukan keputusan. Sekarang masuk Bagian 4.

**Dipertahankan dari versi keempat:**

7. `lib/supabase.js` **bukan** zona beku — sempat dinyatakan begitu.
8. B10 keliru — sempat menyamakan E4 (cache pembacaan template) dengan Langkah 7 / T3-B.
9. Versi pertama terlalu luas — menarik butir dari dokumen scope lama yang catatannya basi.
10. §4-E ada di `BOSP-PROJECT-CANONICAL-PLAN.md` di akar repo, bukan di `docs/`.
11. Pemeriksaan pertama berkas RKAS salah — identitas sekolah sebenarnya ada, yang kosong hanya baris datanya (salah hitung sel `<v>` vs *inline string*).
12. Uji "perubahan nyata" pada penjaga sempat keliru — penjaganya membaca diff dengan benar; string yang dicari memang tidak ada.
13. **Ditambahkan 2026-09-15:** saat menyelaraskan baseline zona beku, sempat kusebut "semua 12 region bergeser" dan "`--init` bisa diam-diam mengunci kode yang salah". Keduanya **salah** — yang benar 9 region terekam + 3 definisi tool, dan `--init` **gagal tertutup** (menolak, tidak menulis apa pun).

**Ditambahkan pada versi ketujuh (2026-09-15, sesudah membaca Bagian G.3 dan Bagian K langsung):**

14. **Penyimpanan berkas PDF dicatat "dibatalkan"** di versi keenam — padahal §K.6.2 hanya memuat **saran gua** ("saran gua: BATALKAN") dan ditutup dengan "bila pemilik menyetujui…". Statusnya **menunggu persetujuan lu**, bukan sudah dibatalkan. Sudah dipindahkan ke Bagian 5 nomor 15.
15. **Butir "konfirmasi batas FREE" terlewat sama sekali.** §G.3 mendaftar **tiga** hal yang belum diputuskan pemilik; versi keenam hanya membawa dua. Yang hilang: konfirmasi bahwa batas FREE memang hanya pada unduh template lengkap, sementara unduhan lain (per-sheet, PDF, RKAS) bebas serta unggahan bebas. Sudah jadi Bagian 5 nomor 16.
16. **Lama masa berlaku PRO nyaris kutulis sebagai "tinggal konfirmasi 12 bulan".** §K.5.2 menulis tegas: "**Belum ditetapkan pemilik.**" — angka 12 bulan itu **bahan penyusunan**, bukan keputusan. Sudah masuk Bagian 5 nomor 5 tanpa menyiratkan apa pun.

**Ditambahkan pada versi kedelapan (2026-09-15, sesudah audit independen):**

Audit itu dijalankan **bukan** oleh penulis halaman ini, dan hasilnya **FAIL** dengan 8 temuan. Semuanya sudah diperbaiki:

17. **Kepala Bagian 7 masih menulis "(11)"** padahal isinya sudah C1–C12. Sudah jadi (12).
18. **Rujukan "bagian 30" tidak bisa ditemukan** saat dicari di `AUDIT-GABUNGAN.md`, karena judul bagian itu tidak memuat ordinalnya. Diperbaiki dengan menambahkan baris ordinal di kepala bagian tersebut, mengikuti cara rujukan "bagian 28" dan "bagian 29" yang sudah dipakai.
19. **Baris 11 Bagian 1 mencampur pengukuran dengan perbaikan.** "Bukti audit A-14 sampai A-17" dipakai sebagai bukti *sudah beres*, padahal A-14 masih menunggu keputusan lu (Bagian 5) dan A-15/A-16/A-17 masih menunggu dikerjakan (Bagian 2). Sekarang baris itu menyebut tegas: yang beres hanya **pengukurannya**.
20. **Baris 13 Bagian 2 adalah duplikat baris 8** — keduanya soal render tabel bertahap. Duplikatnya dibuang, jadi Bagian 2 sekarang **12 baris**.
21. **Baris 10–12 Bagian 2 tidak menyebut bagian sumbernya.** ID-ID itu ada di **bagian B, C, dan D** dokumen per-role, bukan di bagian G. Sudah ditambahkan.
22. **A-13 sempat tidak masuk golongan mana pun.** Sekarang ada di Bagian 6 beserta syarat buka kembalinya. Begitu pula **A-18, KAB-01, KAB-05, KEC-06** yang sebelumnya hanya muncul di catatan riwayat — sekarang tercantum di Bagian 4 sebagai lanjutan setelah akun diaktifkan.
23. **C10 dan baris 7 Bagian 1 menunjuk sumber berbeda** untuk hal yang sama (unduh RKAS). C10 sekarang menyebut kedua sumbernya.
24. **Urutan baris Changelog blueprint:** entri v7 tercatat **di atas** entri v6 — tidak sengaja. Entri terbaru (v8) sudah diletakkan paling bawah, dan urutan yang benar dicatat di baris itu.

**Akibat ke angka:** yang berlaku sekarang **Bagian 1 = 14 · Bagian 2 = 12 · Bagian 3 = 4 · Bagian 4 = 2 (+1 lanjutan) · Bagian 5 = 15 · Bagian 6 = 7 · Bagian 7 = 12.** Lampiran 2 ini memuat **25 butir koreksi diri**. Angka 43/37/10 (versi kelima) dan 14/11 (versi keenam) **tidak berlaku lagi**.

**Ditambahkan pada versi kesembilan (2026-09-15, sesudah pemilik menegaskan keputusan penyimpanan PDF):**

25. **Penyimpanan berkas PDF masih kutaruh sebagai keputusan yang menunggu** di versi kedelapan (Bagian 5 nomor 15). Itu salah, dan pemilik yang menangkapnya. Keputusannya **sudah ada dan berlapis**: `VALIDASI-SCOPE-LAMA` mencatat *"Keputusan Bapak: buang scope penyimpanan berkas PDF permanen"*, blueprint menandainya **DIBATALKAN 2026-09-12**, `SCOPE-PERBAIKAN-UI` bagian 1 menulis *"DIBATALKAN — lu putuskan 2026-09-12"*, `docs/README.md` menulis *"dibatalkan, tidak dipakai"*. Yang membuatnya **tampak hidup lagi** adalah **empat dokumen yang belum mencatat keputusan itu**: `VALIDASI-SCOPE-LAMA` D1 (*"DIBALIKKAN… dihidupkan lagi"*), `STATUS-PEKERJAAN-BOSP` baris PDF-ORI (*"DIHIDUPKAN LAGI 2026-09-12"*), dan `SCOPE-GABUNGAN-BOSP` §G.2.4 beserta instruksi *"URUTAN PENGERJAAN — JANGAN DIBALIK"* yang menyuruh G.2.4 diselesaikan **lebih dulu**. Keempatnya sudah ditutup 2026-09-15. PDF kini ada di **Bagian 1 nomor 14**, dengan **satu** syarat buka kembali: bila kelak Kabupaten/Kecamatan perlu membuka PDF milik sekolah.

**Cara ketiganya ketemu:** dari permintaan lu untuk mengulang periksa. Ketiganya ada di `SCOPE-GABUNGAN-BOSP` §G.3 dan Bagian K — bagian yang **belum pernah kubaca langsung** saat menyusun versi kelima dan keenam, hanya lewat lacak otomatis. Jadi ini pola yang sama dengan kesalahan versi kelima, bukan kejadian terpisah.

---

# CATATAN METODE

- **Yang sudah dibaca langsung pada versi ketujuh:** `SCOPE-GABUNGAN-BOSP` §G.3 (daftar "yang belum diputuskan pemilik"), §K.5.2, §K.6 beserta K.6.1/K.6.2, §K.9.5, §K.10.1, §K.10.3, §K.10.4, §K.11, §K.11.1, dan §L.
- **Yang masih setengah:** untuk §K.1–§K.4, §K.7, §K.8, dan §K.9.1–§K.9.4, baru **judul bagiannya** yang terbaca. Judul itu sendiri sudah menyatakan keputusannya (mis. "K.2 … DITUTUP", "K.8 Bug C-b DITUTUP", "K.9.1 Kuota FREE 3× — SELESAI DI KODE"), tetapi isi penuhnya belum dibaca. Bilang kalau mau butir-butir itu kustatuskan satu per satu.
- Bagian 1, 2, 3, 4, dan 5 di halaman ini **dibaca langsung dari dokumen sumbernya** pada 2026-09-15: `SCOPE-VALIDASI-PER-ROLE-2026-09-14.md`, `RANGKUMAN-RENCANA-KERJA-BERTAHAP.md`, dan `CHECKLIST-RILIS.md`.
- Lokasi butir ditulis sebagai **nama dokumen + judul bagian**, bukan nomor baris — beberapa dokumen sendiri mencatat nomornya sudah bergeser, dan `RANGKUMAN-RENCANA-KERJA-BERTAHAP` menegaskan: *"yang berlaku adalah potongan kodenya, bukan nomornya"*.
- Halaman ini tidak menambah scope baru dan tidak menghidupkan kembali scope yang sudah ditutup.
- Status resmi tetap di `BOSP-PROJECT-CANONICAL-PLAN.md`; daftar scope resmi tetap `SCOPE-GABUNGAN-BOSP.md`.
