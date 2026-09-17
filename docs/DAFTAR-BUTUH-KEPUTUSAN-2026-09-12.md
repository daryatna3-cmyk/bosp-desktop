# DOKUMEN TUNGGAL BOSP — keputusan · status · urutan

Diperbarui: **2026-09-16 (versi kesebelas)**. Nama berkas tetap `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` supaya tidak ada tautan putus dan tidak ada berkas baru.

> ## Cara pakai — cukup halaman ini
> Dokumen ini **menggantikan semua dokumen pintu** untuk urusan membaca dan memutuskan. Tiga bagian yang perlu kau lihat:
>
> 1. **Bagian B** — apa yang sebenarnya masih hidup. Item yang sudah mati dikelompokkan, tidak dijelaskan satu per satu.
> 2. **Bagian D** — **yang benar-benar menunggu keputusanmu.** Ini satu-satunya bagian yang butuh jawabanmu.
> 3. **Bagian E** — urutan kerja, kalau kau mau lanjut.
>
> Kalau ada satu saja kalimat di halaman ini yang menyuruhmu membuka dokumen lain **untuk memutuskan**, itu cacat — bilang saja, aku perbaiki.
> Rujukan ke dokumen lain di sini hanya sebagai **bukti**, bukan sebagai tempat keputusan.

---

# A. KEPUTUSAN YANG BERLAKU

Semua baris di bawah **sudah kau putuskan**. Tidak perlu ditanyakan lagi.

| # | Keputusanmu | Tanggal | Akibatnya sekarang |
|---|---|---|---|
| 1 | PRO menempel ke akun **Admin Kecamatan** atau akun **Sekolah**; Super Admin, Admin Kabupaten, dan Purwadadi terbuka selamanya | 2026-09-12 | kuota hanya berlaku di dua jenis akun itu |
| 2 | Kuota FREE: unduh **Excel BKU/PAJAK/BHP dibatasi 3× seumur hidup** | 2026-09-12 | kodenya sudah ada (`f9f2452`), tapi **batas ini belum berlaku** — ada dua penghalang: (a) migrasi basis data belum dijalankan, dan (b) **penegakannya masih mati**: tanpa `BOSP_ENFORCE_LIFETIME_QUOTA=true` pungsi kuota melewati pemeriksaan |
| 3 | Batas FREE **1 unduh template lengkap** seumur akun tetap berlaku berdampingan | 2026-09-12 | dua batas berjalan bersama |
| 4 | Setelah membayar, akun **otomatis jadi PRO** dan cukup ditandai di tampilan akun | 2026-09-12 | cara naik PRO sudah ditetapkan; yang belum hanya rincian penagihan |
| 5 | **PRO: DIJUAL** | 2026-09-12 | butuh penagihan; rinciannya belum (Bagian D) |
| 6 | Reset sandi **lewat persetujuan admin**; layanan surel **tidak perlu** | 2026-09-12 | tidak ada pekerjaan tersisa di sini |
| 7 | Tambahkan **10 digit NPSN** pada kolom NPSN agar bisa dicari | 2026-09-12 | sudah dikerjakan |
| 8 | **Rute unduhan admin (BKU & BHP) DITUTUP** — tidak ada lagi jalur unduh di tab itu | 2026-09-14 | sudah dikerjakan (`f30a2c1`) |
| 9 | **RKAS berhenti di kecamatan** — tidak diteruskan ke Super Admin dan Kabupaten | 2026-09-12 | sudah dikerjakan |
| 10 | **Tab RKAS disembunyikan untuk Admin Kabupaten** saja — tidak dicabut, tidak diperluas | 2026-09-12 | sudah dikerjakan (`44d9bf3`) |
| 11 | **Tab RKAS dibiarkan seperti sekarang** — Super Admin tetap melihat, Kabupaten tetap sembunyi, tidak dicabut dan tidak diperluas | 2026-09-12 | ini **penjelas nomor 10**, bukan keputusan yang berbeda |
| 12 | **Super Admin tidak melihat ARKAS sama sekali** (pilihan b) | 2026-09-12 | keputusannya ada, implementasinya belum |
| 13 | **Data lama ARKAS yang menggantung DITUTUP** | 2026-09-12 | kau menghapusnya sendiri |
| 14 | **Jalur data ARKAS per sekolah DITUNDA** sampai pengujian memuat data 56 sekolah | 2026-09-12 | belum dikerjakan, dan itu memang disengaja |
| 15 | Status "perbaikan" saat sekolah sinkron ulang memakai **kolom penanda terpisah** (pilihan b) | 2026-09-12 | keputusannya ada, implementasinya belum |
| 16 | **Pilihan sekolah terbawa antar tab bukan cacat** — perilaku sekarang sudah benar | 2026-09-12 | tidak ada pekerjaan |
| 17 | **Isolasi state antar tab SENGAJA tidak dikerjakan** | 2026-09-12 | bukan tertunda — memang tidak akan dikerjakan |
| 18 | **Perubahan zona beku disahkan**, dengan aturan mengikat: zona beku hanya dibuka kalau kau memintanya sendiri | 2026-09-12 | berlaku sampai sekarang |
| 19 | **Pengecualian pagar role disahkan** | 2026-09-12 | berlaku |
| 20 | **UI-02, UI-05, UI-09, UI-11, UI-12, UI-13, UI-14, UI-15, UI-16 diterima / boleh** | 2026-09-13 | keputusan ada; sebagian implementasinya belum |
| 21 | **UI-03, UI-08, UI-10, UI-18 (versi lama) ditutup / ditolak / diganti** | 2026-09-13 | UI-18 lama diganti T-01…T-05 |
| 22 | Tabel **PAJAK bukan cacat** — 28 kolom itu konsekuensi isi | 2026-09-13 | tidak ada pekerjaan |
| 23 | **A-02** teks memuat disetujui · **A-03** kartu SALDO admin tidak ditampilkan · **A-11** keputusan lama dipertahankan · **A-13** tidak dikerjakan dulu | 2026-09-13 | berlaku |
| 24 | **KEC-04** tombol "Ganti PDF" sesuai keputusan lama · **KAB-06** ditutup · **KAB-07** tidak dikerjakan dulu · **SEK-01** tidak perlu diubah | 2026-09-13 | berlaku |
| 25 | **15 butir "jangan diungkit lagi"** (kartu SALDO admin, UI-08, UI-10/T1, Review Data, card unggah Kab/SA, isolasi pilihan sekolah, penyimpanan PDF, elipsis Uraian BHP, overflow REKAP BELANJA, bukti unduh RKAS, kolom BANK, data lama ARKAS, UI-18 lama, kolom AKSI, pangkas kolom BKU) | 2026-09-14 | daftar larangan; jangan dimasukkan lagi ke backlog |
| 26 | **Review Data DIBATALKAN** — pekerjaan sebelumnya dibuang | 2026-09-13 | membatalkan keputusan Review Data 2026-09-12 |
| 27 | Card unggah & tombol toolbar per peran — **hanya berlaku tab BKU & BHP** | 2026-09-13 | tab RKAS kembali seperti semula |
| 28 | **Penyimpanan berkas PDF DIBATALKAN PERMANEN** — *"tidak butuh penyimpanan berkas PDF"* | 2026-09-12, ditegaskan 2026-09-15 | mati. Satu-satunya syarat buka kembali: kalau Kabupaten/Kecamatan perlu membuka PDF milik sekolah |
| 29 | **Scope "akun sekolah unggah 2 berkas" DIBUANG** | 2026-09-12 | mati |
| 30 | **Unggah banyak berkas Kabupaten & Super Admin DIBATALKAN** | 2026-09-12 | mati |
| 31 | **Tab PAJAK lambat: premisnya terbantah** | 2026-09-12 | tidak ada pekerjaan |
| 32 | **PAJAK-INDEP & RO-INDEP dibatalkan** · **kolom BANK di REKAP BELANJA tidak dikerjakan** | 2026-09-12 | mati |
| 33 | **Konteks riwayat setelah refresh sudah beres** | 2026-09-12 | tidak ada pekerjaan |
| 34 | **E3 ditunda** (khusus akun sekolah) · **E4 batal untuk sekolah, tunda untuk admin sampai data 56 sekolah** | 2026-09-12 | berlaku |
| 35 | **E5**: Purwadadi terbuka permanen; admin kecamatan lain kalau akunnya PRO | 2026-09-12 | dijalankan lewat konsep PRO |
| 36 | **Bagian L (penataan struktur project) DITUNDA** — tidak boleh dikerjakan sebelum STEP 9 selesai | 2026-09-15 | mati sementara, punya urutan internal sendiri |
| 37 | **Rencana menghidupkan project lama untuk SMPN DIBATALKAN** | 2026-09-15 | sekolah SMPN ditangani di project ini |
| 38 | **Zona beku**: baseline + seluruh region diselaraskan; topik region ditutup | 2026-09-15 | 12/12 region menunjuk kode sasarannya |
| 39 | **Aturan nomor 15** — setiap balasan sesudah mengerjakan sesuatu wajib memuat scope lanjutan, daftar keputusan yang belum diputuskan, dan dokumen yang diperbarui | 2026-09-15 | berlaku untuk semua balasan berikutnya |
| 40 | Semua keputusan pemilik **terpusat di dokumen ini** | 2026-09-15 | dokumen lain hanya jadi bukti |
| 41 | **Supabase Pro wajib** — bukan demi ruang, tapi demi **cadangan**; paket Free tidak punya cadangan otomatis sama sekali | 2026-09-12 | ⚠️ **DITUNDA 2026-09-15 oleh nomor 48.** Berlaku lagi begitu seluruh kecamatan memakai aplikasi |
| 42 | **Hosting: pilihan B** — platform terkelola, **satu container + satu diska permanen**. Catatan yang menyertai: **tidak butuh penyimpanan berkas PDF** | 2026-09-15 | **DISKA PERMANEN DIPULIHKAN 2026-09-16 (keputusan 72)** setelah keputusan 67 terbukti keliru — aplikasi memang menulis berkas kerja ke diska (`template/current.xlsx`, versi template admin). Syarat teknis yang ikut mengikat: instance dikunci **satu** — keharusan teknis, karena sesi & payload ada di memori (`server.js:93`, `:94`, `:106`, `:107`) — serta **bukan** layanan berbasis fungsi |
| 43 | **Pengelolaan sistem hanya oleh admin** — **jam kesiapan tidak perlu ditetapkan**; sekolah yang lupa email atau sandi menghubungi **adminnya masing-masing** | 2026-09-15 | menutup pertanyaan "siapa mengoperasikan", **dan** menghapus kebutuhan janji jam layanan |
| 44 | **Pemberitahuan gangguan lewat grup WA** | 2026-09-15 | jalur pemberitahuan resmi kalau server bermasalah |
| 45 | **Lama masa berlaku PRO: 12 bulan** | 2026-09-15 | dihitung dari tanggal pembayaran; penandanya wajib terlihat di akun sekolah **dan** layar admin |
| 46 | **Empat hal susulan rincian PRO disetujui** — pengingat 30 hari sebelum berakhir · kalau habis turun ke FREE dan data tidak pernah dihapus · perpanjangan manual · masa tenggang tidak perlu | 2026-09-15 | jadi pedoman; tidak perlu dibahas lagi |
| 47 | **Konsekuensi dari nomor 43:** memasukkan data awal tiap sekolah, memperbarui template setiap periode, dan jalur bantuan sekolah — **semuanya dijalankan admin**; sekolah tidak menghubungi pusat | 2026-09-15 | menutup tiga butir yang sebelumnya berdiri sendiri. Kalau ada yang tidak sesuai maksudmu, sebut saja |
| 48 | **Postur biaya ditunda: pakai Supabase Free** sampai **seluruh kecamatan masuk** — menunda nomor 41, bukan membatalkannya | 2026-09-15 | Free cukup dengan margin besar: 1 kecamatan ≈ **17 MB/semester**, 5 kecamatan ≈ **84 MB/semester**, batas Free **500 MB** |
| 49 | **Kebijakan cadangan ditunda** — frekuensi · retensi · salinan kedua belum ditetapkan, karena belum pasti semua kecamatan memakai aplikasi. Dibuka lagi bersamaan naik ke Pro | 2026-09-15 | ⚠️ Konsekuensinya: **selama paket Free, data TIDAK punya cadangan sama sekali** |
| 50 | **Keep-alive basis data lewat penjadwal luar (cron-job.org)** — metode yang dipilih: **fungsi `keepalive` di Supabase, dipanggil cron-job.org 3× sehari (Kustom `59 7,12,19 * * *` → 07.59 · 12.59 · 19.59 WIB) memakai kunci anon** | 2026-09-15 | **bukan** `/healthz` (tidak menyentuh basis data, dan bergantung aplikasi hidup) · **bukan** `service_role` (menembus keamanan). SQL + pengaturan cron-job.org sudah siap di `docs/SUPABASE-FREE-DAN-KEEPALIVE.md` §3.3; ✅ **PEMILIK MENGONFIRMASI SUDAH DIJALANKAN 2026-09-17** — 3× sehari (**07.59 · 12.59 · 19.59 WIB**). Catatan lama *"belum dijalankan"* **sudah tidak berlaku**; yang tersisa hanya pemilik memeriksa apakah jam di cron-job.org persis segitu. **Koreksi:** baris ini pernah menulis *"belum dijalankan"*, dan itulah yang bertabrakan dengan §3.5 sampai Bagian D nomor 11 ditutup |
| 51 | **Yang boleh memulihkan: akun sekolah**, atas dataset miliknya sendiri, **selama belum dikunci admin** | 2026-09-15 | sudah **tidak bertentangan lagi** — kode diselaraskan lewat `supabase/phase6-verified-boleh-diperbaiki.sql` (VERIFIED boleh diperbaiki; LOCKED hanya SA). **SQL belum dijalankan** |
| 52 | **Cakupan uji: 1–5 kecamatan.** Akun dibuat **hanya untuk 1 kecamatan**; kecamatan lain masuk lewat **sesi verifikasi** | 2026-09-15 | cocok dengan keadaan basis data: Purwadadi, 34 sekolah berdata. **Diperjelas keputusan 75** — yang benar-benar diuji tetap **1 kecamatan** |
| 53 | **Pemakaian aplikasi 2× setahun (per semester)**, paling banyak 4× | 2026-09-15 | dasar kenapa Free cukup, **dan** kenapa keep-alive wajib |
| 54 | **LAM BA REKON vs REKAP — bukan beda engine.** Sebabnya **kesalahan input**: berkas PDF yang **tidak berurutan menurut bulan** membuat **pendapatan terkalikan**. **Sudah diperbaiki** | 2026-09-15 | menutup temuan `docs/audit/AUDIT-GABUNGAN.md:772-775` yang menandainya PARTIAL/BLOCKER. ⏳ **Verifikasi lapangan belum dilakukan** |
| 55 | **PRO (b): langganan TAHUNAN per sekolah** · **PRO (c): batas kuota PRO = unduh TANPA BATAS** | 2026-09-15 | dua dari tiga butir PRO yang gua ajukan di giliran pertama |
| 56 | **PRO (d): cara bayar VA/QRIS lewat Midtrans** — dipakai **untuk uji coba memakai Simulator Midtrans**, bukan transfer bank dulu | 2026-09-15 | konsekuensinya perlu kode pembayaran yang sekarang **tidak ada sama sekali** (`package.json` tanpa stripe/midtrans/xendit) |
| 57 | **Test `test-bank-recap-propagation` TIDAK perlu dikerjakan** — ternyata **sudah lulus**: `BANK recap propagation tests: PASS` (dijalankan 2026-09-15), berkasnya sudah memakai pola baru `rekap_edits: rawRekapEdits` | 2026-09-15 | temuan *"satu test GAGAL"* di `AUDIT-GABUNGAN.md:786-789` **basi**; yang tersisa cuma membersihkan barisnya |
| 58 | **Janji kalau server mati — kerangkanya DISETUJUI.** Enam jenis kendala dibedakan: **(1) error aplikasi · (2) update sistem · (3) update fitur · (4) proyek Supabase dijeda · (5) hosting aplikasi mati · (6) kuota habis.** Angka dijanjikan **hanya untuk 1–3**; **4–6 tanpa angka** dan **pemilik sendiri yang mengurus** | 2026-09-15 | ⏳ **Angka 1–3 belum ditetapkan** — pemilik akan menanyakannya langsung. Kanal pemberitahuan tetap **grup WA** |
| 59 | **Sebab kekeliruan "BKU admin 12 kolom" DITEMUKAN — bukan cacat aplikasi, melainkan salah label pada berkas ukur.** Elemen `#data-table` dipakai bersama beberapa modul; berkas mentah 2026-09-14 merekam **skema modul BHP** (11 field + kolom `NO` = 12) sementara field `module` tertulis `"BKU"`. Pengukuran ulang 2026-09-16 pada peran yang sama: **BKU = 10 kolom**, tanpa kolom berubah atau tersembunyi, di 1920/1366/900/375 | 2026-09-16 | Bukti: `docs/tests/evidence/audit-ulang-2026-09-16/` (`bku-dom.json` + `ROLLING-FINDINGS.md` §3 & §7) · label `Qty`/`HARGA SATUAN` hanya dirender pada cabang `state.current === 'bhp'` (`public/app.js:2255-2266`) · field modul `bhp` = `public/app.js:668-678` |
| 60 | **Tur akun 2026-09-16: skema kolom TIDAK pernah berubah di peran mana pun.** BKU = **10 kolom** di **keempat peran** (Sekolah · Kecamatan · Kabupaten · Super Admin). Tab lain: BHP **12** · RKAS **12** · LAM BA REKON **3** · PAJAK **11 sel header** · REKAP BELANJA **10 sel header** — tidak ada tab yang menambah atau menyembunyikan kolom saat lebar viewport berubah | 2026-09-16 | **Satu** temuan yang sah: ✅ **(C1)** LAM BA REKON kolom tengah **401 → 36 px** @375 — cacat, dikonfirmasi pemilik 2026-09-16 (terbukti di akun sekolah; belum diukur di kabupaten). ❌ **(C3) DIBATALKAN PEMILIK:** kolom PAJAK sudah dipadatkan — Σ `min-width` 11 kolomnya = **1745 px**, jadi tak mungkin muat di area konten 1582 px; geser horizontal memang tak terhindarkan. ❌ **(C4) DIBATALKAN PEMILIK:** REKAP BELANJA yang tidak menyusut itu justru perilaku yang **diminta** (keputusan 61). Bukti: `docs/tests/evidence/audit-ulang-2026-09-16/akun-tour-ROLLING-FINDINGS.md` |
| 61 | **KEBIJAKAN LEBAR TABEL — kolom TIDAK BOLEH MENYUSUT saat layar diperkecil.** Tabel tetap lebar lalu **digeser** di dalam wrapper. Alasannya (kata pemilik): kalau kolom menyusut, data/teksnya menumpuk dan tidak lagi terbaca | 2026-09-16 | berlaku untuk **semua** tabel (sekolah · kecamatan · kabupaten). Menutup **SEK-03** dan **SEK-04**, dan membatalkan temuan (C4) "REKAP BELANJA kabupaten tidak menyusut" — tidak menyusut itu **memang** yang diminta. Efek samping: kolom tengah LAM BA REKON tidak lagi kolaps ke 36 px |
| 62 | ~~**PRO (c) — ANGKA HARGA DITAHAN.**~~ ✅ **DITUTUP 2026-09-16 → keputusan 86 (harga ditetapkan).** Pemilik mau membahas **pilihan layanan server** lebih dulu, karena harga bergantung pada biaya hosting yang belum ditetapkan | 2026-09-16 | menahan **bagian harga saja**. Yang sudah beres: (b) tahunan per sekolah (55) · kuota unduh tanpa batas (55) · (d) VA/QRIS Midtrans (56). Yang masih kosong: (e) (f)
<omitted chars="2412" />

| 66 | **Ctrl+P DIPERSEMPIT: hanya BA REKON dan SPTJM.** **LAM BA REKON TIDAK** — pencetakannya hanya menghasilkan **1 halaman**, tidak semua baris terbawa (temuan pemilik 2026-09-16) | 2026-09-16 | melengkapi keputusan 65. ⚠️ **Sebab LAM hanya 1 halaman belum diketahui** — perlu diperiksa. Kemungkinan bersinggungan dengan **UI-12 "LAM/SPTJM terpotong"** (B.2 nomor 4), tetapi **belum dibuktikan** |

| 67 | ~~**M.1 — SYARAT "SATU DISKA PERMANEN" DICABUT dari keputusan 42**~~ ❌ **DIBATALKAN 2026-09-16 oleh keputusan 72 — M.1 SALAH.** Isi aslinya: pemilik menyatakan tidak butuh diska karena PDF tidak disimpan. **Yang keliru adalah inferensi gua**, bukan keterangan pemilik: "PDF tidak disimpan" **tidak** berarti "tidak ada yang ditulis ke diska" | 2026-09-16 | bukti yang membatalkannya ada di `SCOPE-GABUNGAN-BOSP` **Bagian M.7**. Temuan `os.tmpdir()` + `multer.memoryStorage()` di baris ini **tetap benar** — hanya saja ia tidak menghapus kebutuhan diska |
| 68 | **D1 (e) (f) (g) (h) (i) DISETUJUI — mengikuti usulan gua 2026-09-16.** (e) tidak ada tombol berhenti, berhenti = tidak memperpanjang · (f) kuitansi otomatis saat PAID: nomor · sekolah · NPSN · kecamatan · periode · nominal · tanggal · LUNAS · (g) tampilkan **masa berlaku**, bukan bar kuota (PRO tak terbatas); sisa kuota hanya untuk FREE · (h) yang habis hanya masa berlaku → turun FREE, data tidak dihapus, plus **unduhan darurat 1× per periode** · (i) aplikasi **tidak** menghitung/melaporkan pajak; kalau nanti perlu PPN, satu angka di Pengaturan yang dicetak di kuitansi | 2026-09-16 | **menutup Bagian D nomor 1.** Pekerjaannya masuk ruang lingkup PRO (Bagian G). ⚠️ Dua hal yang menyertai dan **belum** diputuskan: (1) penegakan kuota FREE masih **mati** (`BOSP_ENFORCE_LIFETIME_QUOTA`) sehingga PRO belum punya gigi; (2) harga **(c)** tetap ditahan (keputusan 62) |
| 69 | **D8 DISETUJUI — mengikuti usulan gua 2026-09-16.** (a) **penjaga `--check` diperketat**: selain mencari teks, juga memeriksa rentang terekam dan penanda `mustInclude` · (b) **label region `server.js` 2977-3069 diperbaiki** sesuai isinya (blok itu tidak memuat satu pun pendaftaran rute) | 2026-09-16 | menutup Bagian D nomor 8. ⚠️ Memperketat penjaga **mengubah perilakunya** — ia bisa mulai menolak perubahan yang sekarang lolos. Dan `--role-audit` tetap **tidak bisa dijalankan** di lingkungan ini (EPERM), jadi gerbang itu belum tertutup |

| 70 | **IZIN BERKAS DIBERIKAN 2026-09-16 untuk perbaikan ber-scope.** Yang diizinkan dibuka: `public/style.css` · `public/app.js` · `docs/tests/tools/frozen-zone.js`. **Pagar keras dari pemilik: JANGAN menyentuh berkas lain di luar scope — terutama JALUR UNDUHAN** | 2026-09-16 | ⚠️ **Jalur unduhan yang dilarang disentuh** (bukti 2026-09-16): pungsi `sendAdminExport` (`server.js:3492`) · rute `/api/admin/export-excel` (`server.js:3568`) · ekspor berbasis `os.tmpdir()` di `server.js:2632`, `:2651`, `:3580` · `lib/` yang dipakai ekspor (`writePajakWorkbook`, `exportArkas`, `fullExport`) · `scripts/test-download-*.js`. **Kalau perbaikan scope ternyata menuntut menyentuh salah satunya: BERHENTI dan tanya dulu** |

| 71 | **D2 — JANJI WAKTU DISETUJUI** ("D2 aman bro untuk janjinya"). Error aplikasi: diberitahu maksimal **2 jam**, diupayakan beres **1×24 jam** · Update sistem: henti **±30 menit**, dijadwalkan di luar jam pemakaian · Update fitur: diberitahu **≥3 hari** sebelumnya, dikerjakan di luar jam pemakaian | 2026-09-16 | ⚠️ Angka ini **usulan, bukan hasil ukur** — dasarnya keputusan 53 (pemakaian 2× setahun). Menutup Bagian D nomor 2. Kanal pemberitahuan tetap **grup WA** (keputusan 58) |

| 72 | **KOREKSI — SYARAT DISKA PERMANEN PULIH; keputusan 67 DIBATALKAN.** Aplikasi **memang menulis berkas kerja ke diska**: `template/current.xlsx` (DAFTAR SEKOLAH & KODE REKENING) dibuat lalu ditulis berulang, plus **versi template admin** + registry, plus penulisan workbook | 2026-09-16 | memulihkan syarat di keputusan 42. Bukti: dibuat `server.js:286-288` · dibaca `:291-294` · ditulis `:693`, `:932`, `:1125`, `:1952` · versi template `lib/template-registry.js:77-81`, `:204` · workbook `lib/xlsx-ops.js:486`, `:791`, `:898`. `docs/CHECKLIST-RILIS.md:34` **yang benar**. **Rekomendasi M.2 & M.6.3 jadi tidak sah** — Cloud Run **tanpa volume** tidak boleh. Celah yang mungkin menutupnya: jalur DB-first (`scripts/test-db-first-loader.js`) — **belum diverifikasi** |

| 73 | **STRATEGI LAYANAN BERTAHAP (Free → Pro) — niat pemilik, dicatat apa adanya.** (1) Layanan dinaikkan **hanya kalau Free sudah tidak memungkinkan**, bukan dari awal. (2) **Hanya 1 kecamatan yang dibuatkan akun**; sekolah di luar itu masuk lewat **login Google + sesi verifikasi** — supaya pemilik bisa **mengukur pertumbuhan pengguna** dan tahu sampai mana takaran Free. (3) **Data tidak menumpuk: cukup 1 semester** — yang dibutuhkan hanya **berkas Excel hasil per semester**. (4) **Tidak mau langganan bulanan** karena **5 bulan akan menganggur** dan tidak terpakai | 2026-09-16 | ⚠️ **KOREKSI 2026-09-16 → keputusan 82: jumlahnya bukan 5 bulan, melainkan 10 bulan mati (hanya 2 bulan jalan per tahun).** Jadi alasan pemilik **lebih kuat** daripada yang tertulis di sini. **Sisa sel di baris ini tetap berlaku.** ⚠️ **Konsekuensi yang wajib diikuti dokumen:** setiap perhitungan/kesimpulan yang memakai **seluruh kabupaten SETAHUN penuh** (mis. "±1 GB/tahun tidak muat di Free") **bukan kebutuhan uji dan bukan kebutuhan pemilik** — ia mencampur **retensi** (2 semester) dengan **cakupan**. Beban yang benar = **1 semester saja**. Rincian angka ulangnya di `SCOPE-GABUNGAN-BOSP` Bagian N |

| 74 | **PEMINDAHAN BUKU IDENTITAS KE SUPABASE — DIBATALKAN.** Usulan gua: pindahkan **DAFTAR SEKOLAH (identitas + akun: kolom P/Q/R)** dan **KODE REKENING** dari `template/current.xlsx` ke tabel Supabase lalu lepaskan berkasnya, supaya diska permanen tidak lagi wajib. **Kau tolak karena risikonya besar** (*"mending ga usah saja bro kalau resikonya besar ke gitu"*). **Catatan: usulan ini datang dari gua, bukan dari pemilik — jadi jangan diungkit lagi sebagai antrean** | 2026-09-16 | **Keputusan 42 dan 72 tetap berlaku apa adanya: diska permanen TETAP wajib, instance TETAP satu.** Dua alasan penolakan yang tercatat: (1) risiko **terkunci total** — akun login ada di dalam berkas, dan cadangan Supabase **tidak** mencakup berkas itu; (2) usulan itu **menuntut menyentuh jalur unduhan** yang dilarang keputusan **70**. Rincian risiko, cara menekannya, dan urutan bertahapnya **tetap tersimpan** di `SCOPE-GABUNGAN-BOSP` **Bagian P** sebagai catatan — **bukan** sebagai antrean pekerjaan. **Ikut tertutup:** pemverifikasian jalur DB-first yang disebut di keputusan 72 sebagai celah penutup syarat diska — tujuannya hilang bersama usulan ini, jadi **tidak perlu dikejar** |

| 75 | **CAKUPAN UJI DIPERJELAS: takarannya 1–5 kecamatan, tapi yang BENAR-BENAR diuji hanya 1 kecamatan.** Kata pemilik: *"cakupan uji 1–5 kecamatan tapi tetap 1 kecamatan yang benar benar gua uji bro karena hanya kecamatan purwadadi 35 akun yang gua punya data untuk tes uji"* | 2026-09-16 | **Melengkapi keputusan 52, bukan mengubahnya.** Boleh memakai **1–5 kecamatan** sebagai batas atas rencana, tetapi **klaim "sudah teruji" hanya sah untuk 1 kecamatan**. Beban yang **terukur** tetap **34 sekolah** (`HITUNGAN-UKURAN-DATA-SUPABASE.md` §2.1). Catatan satuan: pemilik menyebut **35 akun**, basis data mencatat **34 sekolah berdata** + **32 baris `users`** — **beda satuan**, tidak dipertentangkan. Ukuran server kedua skala: `SCOPE-GABUNGAN-BOSP` **Bagian Q** |

| 76 | **CAKUPAN PER PERAN DILURUSKAN — Admin Kabupaten & Super Admin hanya bekerja pada 1 KECAMATAN, bukan agregat kabupaten.** Kata pemilik: *"kabupaten jalur unduh hanya perkecamatan … kabupaten hanya perlu data unduhan perkecamatan … untuk tampilan kabupaten harusnya cuma menampilkan 1 kecamatan yang dipilih saja tidak memuat semua sekolah … kabupaten login klik folder riwayat/pilihan kecamatan pilih 1 kecamatan nah itu lah yang ditampilkan jadi kaya mengakses akun perkecamatan … bukan login perkecamatan tapi aksesnya yang dia pake."* Dan pemilik menyebut jalur unduh 1 kabupaten yang ada di proyek sebagai **kesalahannya sendiri** | 2026-09-16 | **Rancangan, BELUM diterapkan — pemilik menundanya sendiri** (*"pokus di akun sekolah dan kecamatan dulu… nanti akun kabupaten dan SA tinggal comot"*). **Kode sekarang masih agregat** (bukti: `server.js:1273-1278` mode `KABUPATEN` tersedia untuk ADMIN_KABUPATEN · `:1390-1395` `selectedSchools = catalog.schools` · `:1152-1156` `regionScopeFor` = `{kabupatenId}` → tampilan tab kabupaten memuat seluruh kabupaten · `public/app.js:2993-2994` pemilih kecamatan **dan** kabupaten sudah ada). **Akibat ke hitungan:** cakupan per permintaan selalu **1 kecamatan (34 sekolah)** → **ukuran server 2 GB / 2 vCPU / diska 20 GB untuk semua peran sejak awal** (Q.7.5); saran 4 GB/8 GB di Bagian Q.5 **batal**. Dari dua dinding di Q.4: **dinding 2 (kapasitas template PAJAK 5.646) batal** — tapi **marginnya nol**, unduhan 1 kecamatan sudah menyentuh 5.646; **dinding 1 (plafon 50.000 baris per permintaan) tetap risiko laten** — pada 1 kecamatan baru 26,1% plafon, tetapi **jalur agregatnya masih hidup di kode hari ini**, jadi ia baru aman setelah kode itu dirapikan. **Pembersihannya menyentuh jalur unduhan (keputusan 70) + region zona beku `server.js:2977-3069` → belum boleh dikerjakan tanpa izin.** Rincian: `SCOPE-GABUNGAN-BOSP` **Bagian Q.7** |

| 77 | **UKURAN SERVER DIKUNCI: 2 GB RAM / 2 vCPU / diska 20 GB.** Kata pemilik: *"Ukuran server 2 GB / 2 vCPU / diska 20 GB. gas saja"* | 2026-09-16 | spek beres; **layanan belum diputuskan** — rekomendasi gua **Fly.io region Singapura (`sin`)**: ≈ **US$17,46/bulan saat jalan**, ≈ **US$3,00/bulan saat mesin dimatikan** (hanya diskanya). Daftar harga + yang gugur: `SCOPE-GABUNGAN-BOSP` **Bagian R**. ⚠️ Harga Fly.io yang beredar di dokumen lama **SALAH** — itu harga region AS, bukan Singapura (Bagian R.0) |
| 78 | **LETAK PEMILIH KECAMATAN untuk Admin Kabupaten = SAMA dengan letak pemilih sekolah milik Admin Kecamatan.** Kata pemilik: *"pemilih kecamatan diletakkan kabupaten sama dengan letak pemilih sekolah admin kecamatan. cuma pungsinya yang berbeda"* | 2026-09-16 | yang berbeda **hanya pungsi**: kabupaten **memilih kecamatan**, kecamatan **memilih sekolah**. Bagian dari rancangan keputusan 76 |
| 79 | **MODE UNDUH `KABUPATEN` DIHAPUS SAAT PEMBERSIHAN — bukan sekarang.** Dan **folder riwayat TIDAK diubah** | 2026-09-16 | *"mode unduh KABUPATEN nanti tinggal hapus saja unduh 1 kabupaten. sekalian dengan pembersihan — bukan sekarang"* · *"pada folder riwayat tidak usah diubah karena sudah ada kotak pemilih kecamatan"*. **Menyentuh jalur unduhan (keputusan 70) + region beku → butuh izinmu saat itu.** ✅ **DIKERJAKAN 2026-09-17** (izin diberikan lewat **keputusan 91**, commit `69b0990`) |
| 80 | **ADMIN KECAMATAN TETAP PUNYA TAB RKAS, DAN UNDUHAN RKAS-NYA TIDAK MEMAKAN JATAH 1×.** Kata pemilik: *"kalau untuk admin kecamatan masih punya tab RKAS dan jangan memakan jatah 1x"* | 2026-09-16 | ⚠️ **Kode hari ini masih memakannya:** jalur RKAS jatuh ke jatah `DOWNLOAD` (1× seumur hidup) — `server.js:2658`, karena `QUOTA_ACTION_BY_PATH` (`:984-986`) hanya memuat `/api/export-excel`. **Perbaikannya menyentuh jalur unduhan → butuh izin**, dan baru relevan kalau saklar kuota dinyalakan. ⚠️ **DIPERBARUI 2026-09-16 → keputusan 83: unduhan RKAS Admin Kecamatan DIMATIKAN**, jadi pertanyaan jatah 1× tidak relevan lagi. **Tab RKAS-nya tetap ada.** |
| 81 | **RANCANGAN "KABUPATEN & SA COMOT AKSES KECAMATAN" DITUNDA** sampai **semua dokumen beres dirapikan** | 2026-09-16 | *"Rancangan kabupaten 'comot akses kecamatan' nanti saja setelah semua dokumen beres untuk dirapihkan"*. Jadi **bukan antrean sekarang** |

| 82 | **WAKTU PAKAI: 2 BULAN JALAN + 10 BULAN MATI per tahun.** Koreksi pemilik atas hitungan gua: *"lu hanya menghitung 1 semester dalam 1 tahun… jadi 2 bulan jalan + 10 bulan mati"* — yang jalan hanya **bulan akhir semester**, dan setahun ada 2 semester | 2026-09-16 | **Menggantikan angka "5 bulan menganggur"** yang masih tertulis di `SCOPE-GABUNGAN-BOSP` Bagian **N.5** dan di keputusan **73** nomor 4 — keduanya sudah diberi catatan koreksi. **Akibat biaya (Fly.io Singapura, angka Bagian R):** 2 × US$17,46 + 10 × US$3,00 ≈ **US$64,92/tahun**, + ≈ US$9,60 kalau snapshot dibiarkan hidup. Rincian: Bagian **S.3** |

| 83 | **TAB RKAS: Super Admin ikut disembunyikan · UNDUHAN RKAS ADMIN KECAMATAN DIMATIKAN.** Kata pemilik: *"Tab RKAS Super Admin sembunyikan"* dan *"unduhan RKAS admin kecamatan matikan"* | 2026-09-16 | **Menutup Bagian D nomor 10** (yang tadinya bertabrakan dengan keputusan 10/11 + Bagian J.7) dan **memperbarui keputusan 80**: untuk Admin Kecamatan **tab-nya tetap ada**, tetapi **unduhan RKAS-nya dimatikan** — sehingga pertanyaan "jatah 1×" **tidak relevan lagi** (tidak ada unduhan = tidak ada jatah yang termakan). **Pengerjaannya menyentuh jalur unduhan (keputusan 70) + region beku → butuh izinmu**, dan masuk **batch pembersihan** bersama keputusan 79. ✅ **DIKERJAKAN 2026-09-17** (izin lewat **keputusan 91**, commit `69b0990`) |
| 84 | **PENYEDIA DIPILIH: Biznet Gio NEO Lite (`SS 2.2` — 2 core / 2 GB / 60 GB SSD), Rp109.000/bulan.** Kata pemilik: *"udah bro gua pake Biznet Gio (Neo Lite) 🇮🇩 saja lah"* | 2026-09-16 | ⚠️ **Dua hal yang wajib kau tahu, dan gua tidak menutupinya:** (1) Ini **VPS sewa sendiri = pilihan A**, sedangkan **keputusan 42 memilih B (platform terkelola)** — jadi **sebagian keputusan 42 berpindah**: OS, HTTPS, restart saat proses mati, dan pemasangan tiap rilis **jadi tanggungan kita sendiri**. Itu bukan salah, tapi konsekuensinya nyata. (2) ✅ **DUA PERTANYAAN ITU SUDAH DIJAWAB RESMI oleh Biznet Gio 2026-09-16:** *"untuk NEO Lite akan terdapat tagihan sesuai dengan billing cycle yang digunakan ya Pak, bulanan atau tahunan"* → **mematikan server TIDAK menghentikan tagihan**, dan **NEO Lite tidak punya skema per jam**. Jadi pola **"10 bulan mati = Rp0" resmi TIDAK berlaku** di penyedia ini — angkanya di **keputusan 88**. Spesifikasinya **melampaui** spek keputusan 77 (60 GB vs 20 GB) — tidak masalah |
| 85 | **USULAN "SERVERLESS + GOOGLE DRIVE / SUPABASE STORAGE" DITOLAK.** Usulan dari luar: pindahkan `current.xlsx` ke Drive/Supabase Storage supaya server jadi stateless, lalu taruh di paket gratis | 2026-09-16 | **Alasan penolakan (rinci di `SCOPE-GABUNGAN-BOSP` Bagian T):** (1) **premisnya salah** — sesi login & aturan "satu akun satu sesi" ada **di memori** (`server.js:93-96`), jadi memindahkan berkas **tidak** membuatnya stateless; (2) **mengulang keputusan 74** (pemindahan buku identitas — sudah kau tolak dengan risiko yang sama) dan **bertabrakan dengan 42+72** serta Bagian M.5; (3) **risiko saling menimpa** pada berkas yang memuat **username, hash sandi, peran** — **sekurang-kurangnya 7 titik penulisan langsung**, termasuk **editor sel admin** yang bisa menulis sel apa pun (`server.js:693`, `:932`, `:1125`, `:1952`, `:2068`, `:3436`, `:3653`); (4) **belum diuji**: Excel bolak-balik lewat Sheets API berisiko merusak formula/format, dan **format itu produknya**. **Yang tetap layak diambil:** simpan **SALINAN** `current.xlsx` sebagai cadangan, dan pastikan **pola tagihan** penyedia — bukan mengubah arsitektur |

| 86 | **HARGA PRO DITETAPKAN + PEMBANDING 3 KARTU UNTUK PENGGUNA.** Kata pemilik: *"untuk harga pro kita buat pembanding untuk user dalam tampilan atau popup 3 card free dengan ketentuannya pro/bulan kasih harga 14.900 dan pro/tahun kasih harga 149.900"* | 2026-09-16 | **Menutup keputusan 62.** Angka: **PRO bulanan Rp14.900** · **PRO tahunan Rp149.900** — tahunan **≈ hemat 2 bulan** (12 × 14.900 = Rp178.800 → hemat **Rp28.900 / 16,2%**; 149.900 ÷ 14.900 = **10,06 bulan**). Bentuk tampilan: **3 kartu** (FREE · PRO bulanan · PRO tahunan). **Tempatnya sudah ada dan masih kosong:** tombol **"Upgrade to Pro"** (`public/index.html:373-375`) yang pengendali kliknya masih placeholder (`public/app.js:1567`). **Draf isi kartu + hitungan untung-rugi: `SCOPE-GABUNGAN-BOSP` Bagian U.** ⚠️ **Dua penghalang sebelum kartunya benar-benar berfungsi:** (a) **kode pembayaran belum ada sama sekali** (`package.json` tanpa midtrans/xendit/stripe) padahal cara bayarnya sudah ditetapkan **VA/QRIS Midtrans** (keputusan 56); (b) migrasi `phase6-free-excel-quota-pro.sql` **belum dijalankan**, jadi **penandaan PRO belum bisa jalan**. **Kalau penjualan dijalankan, muncul layanan ke-3: Midtrans** — **biaya transaksinya belum kucek** |

| 87 | **DUA PENGHALANG PRO DIKERJAKAN SAMBIL BERJALAN.** Kata pemilik: *"untuk dua penghalang kita kerjakan sambil berjalan keputusannya"* | 2026-09-16 | Yang dimaksud: (a) **kode pembayaran belum ada** walau cara bayarnya sudah ditetapkan VA/QRIS Midtrans (keputusan 56); (b) **migrasi `phase6-free-excel-quota-pro.sql` belum dijalankan**, jadi penandaan PRO belum bisa jalan. **Pembagian tugasnya dicatat di papan kerja:** gua — kerangka integrasi Midtrans mode simulator + **kartu pembanding 3 kartu**; kau — **menjalankan SQL migrasi di Supabase** (butuh akses akunmu) dan **mendaftar akun Midtrans** untuk kunci sandbox. ⚠️ **Temuan riset tagihan (Bagian S.4b) yang mengubah gambarannya:** **tidak ada satu pun penyedia yang menyatakan resmi bahwa server dimatikan = tagihan berhenti.** Yang hitam-putih justru **kebalikannya** — Nevacloud menulis sendiri *"Tagihan layanan tetap berjalan meskipun dengan status Power Off (OFF)"* — dan jalur resmi Biznet Gio untuk berhenti ditagih adalah **delete permanen**, yang **menghapus data**. Jadi **pola "10 bulan mati = Rp0" belum terbukti di mana pun** — **dan sejak 2026-09-16 jawaban resmi Biznet Gio sudah turun: tagihan mengikuti billing cycle, jadi pola itu TIDAK berlaku di sana (keputusan 88)**. Rencananya disiapkan untuk **selalu hidup**: **bulanan Rp1.308.000/tahun**, atau **± Rp1.177.200/tahun** dengan diskon tahunan 10% |

| 88 | **JAWABAN RESMI BIZNET GIO: TAGIHAN MENGIKUTI BILLING CYCLE.** Kata pemilik, menyampaikan jawaban mereka: *"untuk NEO Lite akan terdapat tagihan sesuai dengan billing cycle yang digunakan ya Pak, bulanan atau tahunan. itu jawaban dikedua pertanyaan lu bro"* | 2026-09-16 | **Ini menutup kedua pertanyaan di keputusan 84 — dan mematikan pola "10 bulan mati = Rp0" secara RESMI, bukan lagi dugaan.** Artinya: **mematikan server tidak menghentikan tagihan**, dan **NEO Lite tidak punya skema per jam** (sesuai temuan Bagian S.4c). **Yang berlaku sekarang:** aplikasi jalan **selalu hidup**, biayanya **bulanan 12 × Rp109.000 = Rp1.308.000/tahun**, atau **tahunan dengan promo mereka (kode `DISKON10`, diskon 10%) ≈ Rp1.177.200/tahun ≈ Rp98.100/bulan**. **Saran gua: ambil TAHUNAN** — itu satu-satunya penghematan yang **terbukti** (hemat ± **Rp130.800/tahun**), dan tidak ada gunanya menunda karena tagihan jalan terus. ⚠️ **Dua hal yang ikut berlaku:** (a) **mematikan server saat libur tidak lagi punya nilai hemat** — hanya nilai keamanan; (b) **jangan pakai "delete" untuk menghentikan tagihan** — jalur resmi mereka itu *"tidak bisa di kembalikan kembali dan tidak bisa di lakukan refund"*, dan isi diskanya adalah **buku akun** (Bagian P) |

| 89 | **HOSTING DIAMBIL BULANAN DULU — 1 BULAN, UNTUK UJI 1 KECAMATAN.** Kata pemilik: *"Hosting gua ambil 1 bulan dulu untuk uji tes 1kecamatan saja untuk merasakan berat apa tidaknya aplikasi dilayanan Hosting yang dipilih bro"* | 2026-09-17 | **Menggantikan saran tahunan gua** (keputusan 88) — dan **alasannya kuat**: mengukur berat aplikasi di penyedia baru dulu, daripada langsung mengikat 12 bulan. **Biaya tahap ini: 1 × Rp109.000.** Konsekuensi yang harus kau tahu: **promo tahunan (kode `DISKON10`, hemat ± Rp130.800/tahun) tidak terpakai** selama belum diambil — tapi itu harga wajar untuk membeli informasi sebelum berkomitmen. **Pemicu naik ke tahunan:** setelah uji 1 kecamatan menunjukkan bebannya bisa diterima. Cakupan uji: **Purwadadi, 34 sekolah** — sama dengan cakupan uji di keputusan 51 dan `SUPABASE-FREE-DAN-KEEPALIVE` §1 |

| 90 | **PEMBAYARAN DIUJI PAKAI SIMULATOR MIDTRANS.** Kata pemilik: *"Pembayaran. kita uji coba dulu pake simulator Midtrans bro"* | 2026-09-17 | **Mengisi celah keputusan 87(a)** — kode pembayaran memang belum ada, jadi yang dibangun dan diuji adalah **kerangka + mode simulator**, bukan pembayaran sungguhan. **Keputusan 56 tetap berlaku** (VA/QRIS lewat Midtrans); ini hanya menetapkan **tahap pengujiannya**. **Yang dibutuhkan dari pemilik:** akun Midtrans + **kunci sandbox** — tanpa itu hanya jalur simulator yang bisa dibuktikan |

| 91 | **IZIN DIBERIKAN: pembersihan 79 + 83 DIKERJAKAN; 76 tetap DITUNDA.** Kata pemilik: *"79, 83 dan 76 gas saja bro itu masih aman dizona beku karena hanya jalur unduhan tinggal hapus saja tombol unduh lengkap 1 kabupatennya karena itu tidak menyentuh hasil unduhan yang sekarang."* | 2026-09-17 | **Dikerjakan dan lulus uji — commit `69b0990`.** (a) **Keputusan 79:** mode `KABUPATEN` dihapus dari `adminExportModesForRole` (`server.js:1273`) → tombolnya hilang dari modal unduh admin, **dan** permintaan langsung pun ditolak `403 ADMIN_EXPORT_MODE_FORBIDDEN`, karena `server.js:1351-1352` memvalidasi terhadap daftar yang sama. (b) **Keputusan 83:** tab RKAS disembunyikan untuk `SUPER_ADMIN` (`public/app.js:1085`, memperluas aturan lama yang hanya menyembunyikannya untuk `ADMIN_KABUPATEN`), dan unduhan RKAS `ADMIN_KECAMATAN` dimatikan di `public/app.js:3031` — **tab-nya tetap ada**, hanya jalur unduhnya yang ditutup. **Keputusan 76 tetap DITUNDA** sesuai arahan. **Dua hal yang perlu kau tahu:** (1) **`server.js` dan `public/app.js` BUKAN berkas zona beku** — keduanya hanya punya *region* terkunci, jadi klaimmu benar dan tidak ada berkas beku yang tersentuh (zona beku tetap **UTUH**); (2) rute `/api/export-arkas` dan baris pemanggilnya **sengaja TIDAK dihapus**, karena **dua berkas uji mengunci keberadaannya** (`scripts/test-rkas-export-payload-contract.js` dan `test-editor-readonly-and-rkas-naming-contract.js`) — mematikannya cukup lewat gerbang role, bukan penghapusan |

| 92 | **MIGRASI `phase6-free-excel-quota-pro.sql` GAGAL DIJALANKAN — sebabnya ditemukan dan sudah diperbaiki.** Laporan pemilik: `ERROR: 42703: column "subscription_plan" does not exist` (LINE 39) | 2026-09-17 | **Sebabnya:** berkas itu **mengandaikan `supabase/lifetime-quota.sql` sudah dijalankan**, padahal **belum** — dan kolom `subscription_plan`, `free_upload_used`, `free_download_used` memang **tidak ada** di `supabase/schema.sql` (tabel `users` baris 46-64 tidak memuatnya). Jadi migrasi itu memakai kolom yang belum pernah dibuat. **Perbaikan:** ditambahkan **Bagian 0** di berkas migrasinya yang membuat ketiga kolom itu beserta batasannya — **isinya diambil dari `lifetime-quota.sql`** — supaya berkas ini bisa dijalankan **sendiri**. Semua perintahnya `if not exists` / `drop constraint if exists` → **aman diulang**. **Pemilik tinggal menjalankan ulang berkas itu.** ⚠️ **Satu lagi yang juga belum pernah dijalankan:** `supabase/phase6-verified-boleh-diperbaiki.sql` (keputusan 51) |

| 93 | **HARAPAN TES YANG BASI DIBETULKAN.** `scripts/test-rkas-export-payload-contract.js` gagal terus — **sebelum** perubahan 2026-09-17, dan sudah kubiarkan sejak wilayah terkuncinya diperluas | 2026-09-17 | Tes itu menuntut penjaga memuat label `'UNDUH card 3: /api/export-full'`, sedangkan label aslinya sudah menjadi `'UNDUH card 3: rute /api/admin/export-* + /api/export-full'`. Ketika wilayah terkuncinya dilebarkan, label diperbarui **tapi harapan tesnya tidak** — jadi gerbang rilis merah tanpa sebab nyata. **Sudah diselaraskan**, dan ketiga tes lulus (`EXIT=0`). **Catatan:** ini menemukan bahwa gerbang `scripts/test-*.js` sempat **merah** — jadi jangan menganggap lulus-nya otomatis |

| 94 | **MIGRASI BERHASIL · KEEP-ALIVE DIPASTIKAN · URUTAN KERJA DIMINTA DIPRIORITASKAN.** Kata pemilik: *"hasil Migrasi. Success. No rows returned"* · *"Keepalive di cron-job.org memang 07.59 · 12.59 · 19.59"* · *"76 gas saja bro. tapi lihat urutan scope dengan yang lain. gau mau yang lebih penting didahulukan"* | 2026-09-17 | (a) **Migrasi:** pemilik melaporkan **Success**. *"No rows returned"* itu **normal** — berkasnya berisi perintah DDL, dan `SELECT` pemeriksaannya memang sengaja dikomentari di baris 169-172. ⚠️ **Aku TIDAK bisa memastikannya dari sini:** percobaan membaca skema lewat REST mengembalikan **0 tabel**, jadi hasilnya **tidak dapat disimpulkan** — pemilik perlu menjalankan `SELECT` pemeriksaan itu sendiri untuk memastikan. (b) **Keep-alive:** jam dikonfirmasi pemilik → **07.59 · 12.59 · 19.59**; catatan yang tadinya menggantung sudah ditutup. (c) **Prioritas — dan ini mengubah rencana:** keputusan **76 tidak ada di urutan kerja Bagian E**. Ia terdaftar di **B.5 (arsip — bukan antrean)**, dan keputusan 76 sendiri menundanya sampai akun sekolah & kecamatan beres. Menurut dokumen ini, yang **lebih penting didahulukan**: **STEP 9** (migrasi ✅ → **variabel lingkungan produksi** → **cadangan + latihan restore** → monitoring → rilis bertahap), lalu **`template/backups/` yang berisi sandi sekolah dalam teks biasa** — sudah terverifikasi ada, 1 berkas, dan Bagian E menandainya *"bisa jalan tanpa keputusan baru"*. Sesudah itu baru **76** dan pekerjaan UI di B.1/B.2 |

| 95 | **MIGRASI TERVERIFIKASI · GERBANG HIJAU PENUH · CONTOH KUNCI MIDTRANS DIBUAT.** Kata pemilik: *"Gerbang merah soal ARKAS rapihkan bro selama itu tidak merubah hasil unduhan."* dan *"Kunci sandbox Midtrans buatkan contoh kalimatnya bro. soalnya dulu gua buat sama dengan project lama tidak terpakai di project ini."* | 2026-09-17 | (a) **Migrasi terbukti mendarat** — pemilik menjalankan `SELECT` pemeriksaannya dan kolom `subscription_plan`, `pro_until`, `free_upload_used`, `free_download_used`, `free_excel_download_used` **semuanya ada**, terisi bawaan aman (`FREE`, `null`, `0`, `0`, `0`). (b) **Gerbang dirapikan sampai benar-benar hijau:** dijalankan **seluruh 61 berkas `scripts/test-*.js`** — ditemukan **2 merah**, keduanya **bukan bug** melainkan kontrak lama yang sengaja diubah keputusan 79 & 83: `test-admin-export-contract.js` (menuntut `KABUPATEN` masih ada di matriks mode) dan `test-arkas-tab-hidden-for-admin-kabupaten-contract.js` (menuntut tab RKAS disembunyikan **hanya** untuk ADMIN_KABUPATEN). Keduanya diperbarui ke kontrak baru, **tanpa menyentuh hasil unduhan** — sekarang **61/61 lulus**. ⚠️ **Ditemukan hal yang perlu kau tahu:** tes `test-rkas-export-payload-contract.js` (keputusan 93) **tidak muncul** di daftar merah putaran ini karena sudah diperbaiki lebih dulu — jadi totalnya 3 tes yang harus diselaraskan, bukan 1. (c) **Contoh kunci Midtrans** ditambahkan ke `.env.example` (berkas ini memang **tidak** di-*gitignore*), lengkap dengan nama kunci, penanda mode, dua alamat bawaan mode uji, dan kartu uji dari dokumentasi resmi Midtrans. Nama variabelnya **konvensi kita sendiri**, sedangkan alamat dan kartu ujinya **terverifikasi dari dokumentasi resmi Midtrans** |

| 96 | **JUMLAH AKUN 32 · MIDTRANS TERISI · 76 DIGESER · IZIN B.2 DIBERIKAN · KARTU DITENGAHKAN.** Kata pemilik: *"Semua Akun Admin@domain.com sengaja gua ganti untuk menunjukan bahwa semua akun admin sudah ada semua. dah benar bro 32 akun. dan akun sekolah yang gua buat itu tersimpan di tamplate bro"* · *"MIDTRANS sudah diIsi di .env"* · *"76 Setuju digeser ke belakang, setelah cadangan"* · *"Tampilan kartu. simpan ditengah seperti pengaturan akun dan kurang panjang kartunya."* · *"berkas B.2 gas saja."* | 2026-09-17 | (a) **DUA ANGKA ITU SAMA-SAMA BENAR — dan menghitung hal yang BERBEDA.** **32** = **seluruh akun ADMIN**; **35** = **akun SEKOLAH** untuk cakupan Purwadadi. Nama `Semua Akun Admin@domain.com` itu **sengaja** dipakai pemilik sebagai penanda bahwa semua akun admin sudah ada. ⚠️ **KOREKSI 2026-09-17:** versi pertama baris ini menulis angka 35 *"perlu dianggap tidak akurat"* — **ITU SALAH dan sudah ditarik.** Pemilik menegaskan angka 35 memang benar. (b) **Akun sekolah tersimpan di `template/`** — jadi **bukan** di tabel `users`. Inilah sebabnya `SELECT` pada `public.users` hanya mengembalikan baris admin; **bukan** karena akun sekolah belum dibuat. **Jangan salah ukur beban:** beban uji = **35 akun sekolah**, sedangkan **32** itu jumlah akun pengelola. (c) **Kartu modal ditengahkan** seperti panel PENGATURAN AKUN dan dibuat lebih pendek (620 px), berlaku untuk kartu harga PRO **dan** kartu profil sekolah. (d) **Izin B.2 diberikan** → UI-04, UI-05, UI-09, UI-12 boleh dikerjakan, termasuk membuka kunci `public/style.css` dan `public/index.html`. ⚠️ **Konsekuensi yang wajib dikerjakan bersamaan:** begitu berkas zona beku diubah, `frozen-zone --check` akan **merah sampai sidik jarinya disegarkan** — dan penyegarannya lewat **satu nilai `sha256`**, **bukan** `--init`. (e) **MIDTRANS terisi di `.env`** — terverifikasi ada dan tidak kosong (mode `sandbox`; merchant 10, client 27, server 35 karakter). **Nilainya tidak pernah ditampilkan.** |

| 97 | **KARTU SELESAI · EKSPOR CSV BUKAN CADANGAN · SKEMA `bku` MELENCENG · LATIHAN PULIH DISIAPKAN.** Kata pemilik: *"Kartu cukup bro, biar nanti kalimatnya dibetulkan karena modul/fitur lain gua belum dimasukan ke project ini."* · *"Hasil kueri dah gua kirim filenya"* · *"DATABASE_URL jaringannya IPv4"* · *"Latihan pulih gas saja."* | 2026-09-17 | (a) **Kartu paket: BERHENTI di sini.** Ukuran **1050×679** dan pengisian ruangnya sudah kau setujui; kalimat fiturnya **sengaja dibiarkan** dan akan dibetulkan setelah modul/fitur lain masuk ke proyek. (b) ⚠️ **Berkas CSV yang kau kirim BUKAN cadangan.** Isinya hasil **bagian 4** (alias `cadangan_bku`) — ekspor manual **satu tabel** dari **12 tabel**, ukuran **8,96 MB**, dan JSON-nya **lengkap** (ditutup rapi). Berguna sebagai bukti kuerinya jalan, **tetapi tidak bisa dipulihkan**: tidak ada `schema.sql`, `data.sql`, maupun `manifest.json`, jadi `verify` akan menolaknya. **Yang paling penting justru tidak ada di situ: akun, peran, dan kuota (`users`).** (c) ⚠️ **TEMUAN BARU: `supabase/schema.sql` sudah melenceng dari basis data nyata.** `bku` di produksi memuat **4 kolom yang tidak ada di `schema.sql:66-82`**: `dataset_id`, `periode_id`, `nomor_bukti`, `kode_kegiatan`. **Akibatnya: kalau basis data dibangun ulang dari `supabase/schema.sql`, keempat kolom itu hilang.** Cadangan lewat `pg_dump` **tidak** terpengaruh, karena ia membaca skema yang hidup. Perlu keputusan: menyegarkan `schema.sql`. (d) **`DATABASE_URL` wajib lewat SESSION POOLER, bukan Direct connection.** Jaringannya **IPv4**, sedangkan Direct connection di paket Free itu **IPv6** — akan gagal dengan pesan yang membingungkan. Bentuknya `postgresql://postgres.[PROJECT-REF]:[SANDI]@[POOLER-HOST]:5432/postgres`; host **wajib disalin dari tombol Connect**, tidak bisa dikarang dari region. **Jangan** pakai Transaction pooler (port 6543). (e) ✅ **Latihan pulih disiapkan:** aksi baru **`rehearsal`** di `scripts/backup-restore.js` — cadangkan → verifikasi checksum → pulihkan ke target terpisah, **satu perintah**. ⏳ **Belum dijalankan**, karena `DATABASE_URL` belum ada di `.env`. (f) **`pg_dump` sudah masuk PATH User** lewat `setx` (PATH **696 karakter**, tidak terpotong), **tetapi proses yang sudah terbuka sebelum perubahan belum melihatnya.** Karena itu skrip sekarang mencari jalur bakunya sendiri — **terbukti jalan**: diuji dengan alamat palsu dan `pg_dump` **benar-benar berjalan** (erornya dari lapisan jaringan, bukan "tidak ditemukan"). |

---

# B. APA YANG MASIH HIDUP

## B.1 🔧 Keputusan sudah ada, tinggal dikerjakan (16)

| # | Pekerjaan | Dasar keputusan |
|---|---|---|
| 1 | Boot/loading admin — teks disetujui "Memuat data sekolah terpilih…" | A-01/A-02 |
| 2 | Kartu identitas admin disembunyikan di BKU/BHP | A-04 |
| 3 | Sidebar label & tooltip layar kecil | A-05/A-06 |
| 4 | Toolbar/pemilih sekolah tidak melewati tepi ≤600 px | A-07/SEK-05 |
| 5 | Judul modul aktif & fallback viewer "Sheet" | A-09/A-10 |
| 6 | Restore tab terakhir setelah reload | A-11/SEK-07 |
| 7 | Cache endpoint sekolah admin (panggilan ganda) | A-12 |
| 8 | Render tabel besar bertahap — syarat ukuran/lebar/urutan/scroll tidak berubah | A-08/SEK-08 |
| 9 | Kunci lebar kolom BKU + reset setelah resize | A-15/A-16/A-17 — **penghalangnya sudah lepas 2026-09-16:** A-14 (Bagian D nomor 3) sudah tertutup karena pengukuran menunjukkan tidak ada cacat. Pekerjaan ini **boleh jalan** |
| 10 | Pulihkan tabel Kecamatan + kolom lewat scroll + loading-nya | KEC-03, KEC-05 — **KEC-02 keluar 2026-09-16** (tidak ada ruang kosong sisa, jadi tidak ada yang perlu dipulihkan). Ditambah **keputusan 61** untuk perilaku lebar kolom |
| 11 | Pola yang sama untuk Kabupaten/Super Admin | KAB-02, KAB-03, KAB-04 |
| 12 | BKU sekolah jangan rusak + sidebar sekolah | SEK-02, SEK-06 |
| 13 | Kolom pencarian admin dipindah dari kiri ke kanan; saat mobile turun ke bawah dan **judul halaman tidak boleh menumpuk** | keputusan **63**. ⚠️ Butuh **`public/app.js`**, bukan cuma CSS — aturan responsif baris judul itu disuntik dari `public/app.js:94-104`, dan berkas itu memuat region **zona beku** |
| 14 | Kotak pemilih sekolah dipindah ke kanan di tab **BA REKON, LAM BA REKON, SPTJM** | keputusan **64**. Berkas: `public/index.html` (`#regional-school-select`) + `public/app.js`/CSS |
| 15 | Tombol **"Tampilan Cetak" dihapus**; fungsinya lewat **Ctrl+P** — **hanya BA REKON dan SPTJM**; LAM BA REKON dikecualikan karena cuma tercetak 1 halaman | keputusan **65** + **66**. Berkas: `public/index.html:557` + `public/app.js:810-830` |
| 16 | Penjaga zona beku **diperketat** (periksa rentang terekam + `mustInclude`) · **label region** `server.js` 2977-3069 diperbaiki | keputusan **69**. Berkas: `docs/tests/tools/frozen-zone.js` |

**Catatan penting:** keputusan untuk semua poin di atas **sudah ada** — kau tidak perlu memutuskan apa pun. Yang kau perlukan hanya **membuka arsipnya** (memberi izin mulai).

**Catatan hitung:** B.1 dan B.2 memuat beberapa pekerjaan yang **sama** — A-04 = UI-05 (kartu identitas admin disembunyikan), dan A-07/SEK-05 = UI-09 (elemen melewati tepi ≤600 px). Jadi angka 12 dan 4 di atas bukan 16 pekerjaan berbeda.

## B.2 🔑 Keputusan sudah ada, cuma butuh izin (4)

| # | Pekerjaan | Berkas yang perlu dibuka |
|---|---|---|
| 1 | UI-04 kepala halaman melar 589 px | `public/style.css` |
| 2 | UI-05 kartu identitas admin di BKU/BHP | `public/style.css` |
| 3 | UI-09 elemen melewati tepi ≤600 px | `public/index.html` |
| 4 | UI-12 LAM/SPTJM terpotong | `public/style.css` |

## B.3 👤 Bukan keputusan, cuma butuh akun (2)

| # | Yang diperlukan | Lanjutannya |
|---|---|---|
| 1 | Login/aktifkan **Admin Kabupaten Subang** | setelah dua akun aktif: **T-05** + butir A-18, KAB-01, KAB-05, KEC-06 yang semuanya berstatus *audit menunggu akses* |
| 2 | Login/aktifkan **Super Admin** | idem |

## B.4 ❓ Butuh keputusanmu — lihat Bagian D

Tiga baris. Itu **satu-satunya** bagian yang butuh jawabanmu, dan hanya **dua** di antaranya yang menghambat rilis. Satu baris lain **ditunda** atas permintaanmu sendiri.

## B.5 🗄️ Arsip — bukan antrean (10)

TAHAP 1–6 (UI/responsif) · NEXT-01…06 (implementasinya sudah ada di `da5cb04`) · Langkah 7–8 (T3-B) · fixture pasangan tahun 2025 · performa lanjutan (PAJAK, `editor-dataset`) · penataan dokumen/evidence (TAHAP 6) · **A-13** (`/api/settings` 403 — tidak dikerjakan dulu; buka hanya kalau kau menetapkan admin memang harus membaca endpoint itu) · **pemindahan buku identitas ke Supabase** (keputusan **74** — usulan gua, kau tolak karena risikonya besar; **jangan diungkit lagi**) · **cakupan kabupaten = 1 kecamatan per waktu** (keputusan **76** — ditunda pemilik sampai akun sekolah & kecamatan beres; pembersihan jalur unduhan butuh izinmu lebih dulu) · **hapus mode unduh `KABUPATEN`** (keputusan **79**) · **tab RKAS Super Admin disembunyikan + unduhan RKAS Admin Kecamatan dimatikan** (keputusan **83**) — tiga terakhir ini **dikerjakan sekaligus saat pembersihan**, dan **butuh izinmu** karena menyentuh jalur unduhan (keputusan 70) + region beku.

---

# C. PERTENTANGAN — SUDAH DISELESAIKAN

Empat belas pasangan dokumen pernah saling bertabrakan. **Tiga belas sudah beres**, dan **satu** (nomor 14) ternyata **bukan pertentangan** melainkan beda cara ukur. Nomor 12 (hosting A/B) sudah keluar dari daftar tunggu karena diputuskan lewat keputusan **42** — tidak ada lagi yang menunggu jawabanmu di bagian ini.

| # | Yang diperebutkan | Yang berlaku | Dasarnya |
|---|---|---|---|
| 1 | Penyimpanan berkas PDF — "dihidupkan lagi" vs "dibatalkan" | **DIBATALKAN PERMANEN** | keputusanmu, ditegaskan 2026-09-15 |
| 2 | Review Data — "SELESAI" (2026-09-12) vs "DIBATALKAN" (2026-09-13) | **DIBATALKAN** | bagian yang lebih baru menang |
| 3 | Konteks riwayat setelah refresh — "belum diperbaiki" vs "BERES" | **BERES** | `STATUS-PEKERJAAN-BOSP` tabel penutupan K3, dan masuk daftar jangan-diungkit |
| 4 | Jalur data ARKAS per sekolah — "terbuka" vs "ditunda" | **DITUNDA** sampai data 56 sekolah | keputusan lanjutan 2026-09-12 (kedua), sub-bagian **H.1** di `SCOPE-GABUNGAN-BOSP` bagian H |
| 5 | Performa Tahap D & C.1 — "BELUM" vs "SELESAI" | **Tahap D SELESAI, C.1 DIBATALKAN** | tabel penutupan K1 |
| 6 | Bug B Fase 6 (isolasi state antar tab) — "PENDING" vs "SENGAJA tidak dikerjakan" | **SENGAJA tidak dikerjakan** | keputusanmu; bukan tertunda |
| 7 | Template PAJAK — "BLOCKED" vs "terpasang & terverifikasi" | **selesai lewat jalur lain** | tabel penutupan K5 |
| 8 | Zona beku (C.7) — "SELESAI" vs "perlu konfirmasi user" | **DISAHKAN pemilik** | keputusanmu 2026-09-12 |
| 9 | ARKAS/BKU/BHP read-only — "DONE" vs "masih bisa disunting" | **benar-benar diperbaiki** | tabel penutupan K14 (`1b905a8`) |
| 10 | "PENDING VERIFICATION: 0" vs ada 3 butir yang menunggu | **angka 0 hanya untuk STEP 6–8** | tabel penutupan K7 |
| 11 | Reset sandi & PRO dijual — "sudah diputuskan" vs "masih menunggu" | **SUDAH DIPUTUSKAN** (2026-09-12) — bagian yang bilang menunggu itu stale | `CHECKLIST-RILIS` bagian 3.1 |
| 12 | Hosting A/B — "menunggu keputusan" vs "sudah diputuskan" | **SUDAH DIPUTUSKAN: B** (platform terkelola, satu container) — keputusan **42**, dengan **syarat diska permanen DIPULIHKAN 2026-09-16** (keputusan **72**; pencabutan lewat keputusan 67 **dibatalkan**). Yang keliru adalah catatan lama di baris ini: dokumen ringkasannya benar, dan **penanda di `CHECKLIST-RILIS` bagian 1 & 3.3 yang masih basi** | bukan lagi pertanyaan. Penanda basinya dibersihkan 2026-09-15 |
| 13 | **Kartu SALDO & PENERIMAAN untuk admin** — "tidak ditampilkan" (2026-09-14) vs "muncul lagi" (2026-09-13) | **TIDAK DITAMPILKAN** — dan jangan dihidupkan lagi | `SCOPE-VALIDASI-PER-ROLE` baris A-03 (*"kartu tidak ditampilkan untuk admin"*) + §F nomor 1; juga sudah masuk daftar 15 butir jangan-diungkit. Keputusanmu sudah ada, jadi ini **bukan** pertanyaan |
| 14 | **BKU 12→10 kolom** vs "tidak pernah berubah, tetap 10 kolom"; dan **PAJAK 11 vs 28 kolom** | **PEMILIK BENAR; angka lama salah ukur, dan sebabnya sudah terbukti (2026-09-16).** Berkas ukur 2026-09-14 merekam **skema modul BHP** — 11 field + kolom `NO` = **12 kolom** — pada elemen `#data-table` yang dipakai bersama beberapa modul, lalu diberi label `module: "BKU"`. Pengukuran ulang: **BKU = 10 kolom** di 1920/1366/900/375 | bukan lagi pertanyaan. Sisa satu mata rantai: apakah label `module` itu di-hardcode di `audit-lib.js` |

## Beda rinci — bukan pertentangan

| Hal | Angka yang berbeda | Penjelasan |
|---|---|---|
| Jumlah zona beku | 19 berkas + 5/7/12 region | **yang berlaku: 19 berkas + 12 region**, dan seluruh region sudah diselaraskan 2026-09-15 |
| Jumlah skrip uji yang lulus | 36/37 sampai 61/61 | beda tanggal, bukan bertentangan — jumlah ujinya sendiri bertambah |
| Tally Buku Keputusan antar versi | Bagian 1 = 13/14 · Bagian 5 = 14/15/16 | riwayat versi; yang berlaku angka di dokumen ini |
| Tally status scope UI | BERES 104 · DIBATALKAN 20 · DITAHAN 10 · TERBUKA 20 | ringkasan di dokumen UI; bukan pertentangan |
| Lebar tabel PAJAK | 3923,91 px vs 3409,06 px vs 3982,344 px | beda lebar viewport & beda role saat diukur |

---

# D. YANG BENAR-BENAR MENUNGGU KEPUTUSANMU — **SEKARANG 0 BARIS**

> ⚠️ **Diperbarui 2026-09-17 (terakhir). Bagian ini KOSONG — tidak ada satu pun baris yang menunggumu.** Dua baris terakhir ditutup 2026-09-17: nomor **2** (pemilik menegaskan kembali aturan yang sudah ada: **kendala 1–3 tanyakan ke gua, 4–6 diurus sendiri** — jadi memang bukan keputusan yang menunggu) dan nomor **11** (keep-alive Supabase dikonfirmasi pemilik sudah terpasang, **3× sehari**). **Nomor baris lama sengaja TIDAK digeser** supaya rujukan lama tetap sah: nomor **1, 3, 4, 5, 6, 7, dan 8 sudah tertutup 2026-09-16** (ditandai ✅), nomor **9** ditutup keputusan 84, nomor **10** ditutup keputusan 83.

> **Yang sempat keliru:** nomor 5 versi sebelumnya menanyakan *"aktivasi PRO: otomatis atau ditandai admin"* — padahal itu **sudah kau putuskan** 2026-09-12 (`SCOPE-GABUNGAN-BOSP` §K.5.1: *"setelah membayar, akun OTOMATIS menjadi PRO, dan cukup ditandai di tampilan akun"*). Pertanyaan itu sudah dibuang. Sebaliknya nomor 1 **bukan** "tinggal konfirmasi": dokumen aslinya memang masih menunggu. **Catatan penomoran:** catatan ini memakai penomoran **sebelum** keputusanmu 2026-09-15 — sesudah D1–D3 dan D5a/D5j kau putuskan, Bagian D menyusut jadi 8 baris; sesudah keputusan 2026-09-15 berikutnya (Free · keep-alive · pemulihan sekolah) ia menjadi **9 baris**; sesudah keputusan giliran pertama (LAM · test · PRO b/c/d) ia menjadi **8 baris** karena *konflik gerbang pemulihan* keluar dari daftar.

| # | Yang ditanyakan | Pilihan | Menghambat rilis? |
|---|---|---|---|
| 1 | ~~**Rincian PRO — sisa (e)(f)(g)(h)(i)**~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 68.** Kelimanya mengikuti usulan gua. Harga **(c)** ~~tetap ditahan sampai pembahasan layanan server (keputusan 62)~~ ✅ **DITETAPKAN 2026-09-16 → keputusan 86: PRO bulanan Rp14.900 · PRO tahunan Rp149.900** | ✅ ya |
| 2 | ~~**Angka janji kalau server mati**~~ | ✅ **TERTUTUP 2026-09-17 — pemilik menegaskan ulang aturannya, dan memang bukan keputusan yang menunggu.** Bunyinya: *"1-3 kalau ada error dan apapun itu gua akan menanyakan semuanya ke lu yang mengerjakannya"* → jadi **kendala 1–3 ditanyakan ke gua**, **4–6 diurus pemilik sendiri**. Kerangkanya sudah disetujui (keputusan 58). Tiga angka usulanku tetap berlaku sebagai bahan, bukan sebagai pertanyaan | tidak |
| 3 | ~~**A-14 / KEC-01** — BKU admin semua role wajib 10 kolom?~~ | ✅ **TERTUTUP 2026-09-16 — tidak butuh keputusanmu lagi.** Pengukuran: BKU = **10 kolom** di **keempat peran**, tidak ada kolom berubah atau tersembunyi di lebar mana pun → **tidak ada cacat**. Sekaligus menutup **KEC-02** | tidak |
| 4 | ~~**SEK-03** — semua tabel sekolah dikunci, atau hanya BKU?~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 61: SEMUA tabel, kolom tidak menyusut.** Jadi pilihan (a). Tidak butuh keputusan lagi | tidak |
| 5 | ~~**SEK-04** — LAM BA REKON kolom tengah~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 61.** Cacatnya sah dan terukur: `NMRO` menyusut **401 px → 36 px** pada 375 (`KDRO` tetap 190, `JUMLAH` tetap 92; wrapper 349/349 sehingga tidak bisa digeser). Dengan kebijakan 61 kolom itu tidak menyusut lagi, jadi cacatnya hilang tanpa perbaikan khusus | tidak |
| 6 | ~~**UI-17** — kolom pencarian admin~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 63, 64, dan 65.** (a) admin saja · (b) pindah dari kiri ke **kanan**, dan saat layar diperkecil **turun ke bawah** dengan judul halaman **tidak boleh menumpuk** · (c) ⚠️ **premis audit DICABUT** — tidak ada kotak pemilih sekolah di tab BKU/BHP. Ditambah dua scope baru: pemilih sekolah di BA REKON/LAM BA REKON/SPTJM ikut ke kanan, dan tombol "Tampilan Cetak" dihapus diganti Ctrl+P | tidak |
| 7 | ~~**SEK-09** — bentuk akhir SPTJM/LAM~~ | ✅ **TERTUTUP 2026-09-16 — tidak butuh keputusan lagi.** SPTJM tidak memuat tabel dan teks panelnya **identik 1.523 karakter** di keempat lebar (halaman tidak pernah melebar) → tidak ada isi yang hilang. LAM BA REKON juga identik 20.936 karakter; satu-satunya masalahnya kolom 36 px, dan itu sudah tertutup lewat **keputusan 61** | tidak |
| 8 | ~~**Celah uji penjaga zona beku + label region**~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 69.** (a) penjaga diperketat (periksa rentang + `mustInclude`) · (b) label region `server.js` 2977-3069 diperbaiki | tidak |
| 9 | ~~**Layanan hosting mana yang dipakai** untuk spek keputusan 77~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 84: Biznet Gio NEO Lite `SS 2.2`** (2 core / 2 GB / 60 GB, Rp109.000/bulan). **Dua hal menyusul dan keduanya penting:** (a) ini **VPS self-managed** → **sebagian keputusan 42 (pilihan B) berpindah ke A**, jadi OS/HTTPS/restart/deploy jadi tanggungan kita; (b) ✅ **dua pertanyaan itu SUDAH DIJAWAB Biznet Gio 2026-09-16:** tagihan mengikuti **billing cycle** (bulanan/tahunan) → **mematikan server tidak menghentikan tagihan**, dan **tidak ada skema per jam** untuk NEO Lite (**keputusan 88**) | ✅ ya — **harga PRO (keputusan 62) sudah bisa dibahas** |
| 10 | ~~**Tab RKAS untuk Super Admin: tetap ada atau ikut disembunyikan?**~~ | ✅ **SUDAH KAU PUTUSKAN 2026-09-16 → keputusan 83: DISEMBUNYIKAN.** Sekaligus **unduhan RKAS Admin Kecamatan dimatikan**. Jadi keputusan 10/11 + Bagian J.7 **diperluas**: bukan cuma Admin Kabupaten, Super Admin juga. Pengerjaannya masuk batch pembersihan dan butuh izin karena menyentuh jalur unduhan | tidak |
| 11 | ~~**Konfirmasi: keep-alive Supabase sudah benar-benar terpasang atau belum?**~~ | ✅ **TERTUTUP 2026-09-17 — pemilik mengonfirmasi sudah dijalankan, 3× sehari.** Untuk jamnya pemilik lupa, jadi yang kucatat adalah jadwal di `docs/SUPABASE-FREE-DAN-KEEPALIVE.md` §3.5 — *"Yang terpasang: Kustom `59 7,12,19 * * *` — 3× sehari"*, **07.59 · 12.59 · 19.59 WIB**, diset pemilik 2026-09-15. ✅ **Pemilik sudah memastikan 2026-09-17: di cron-job.org memang `07.59 · 12.59 · 19.59`** — jadi tidak ada lagi yang menggantung di baris ini. Sisa satu pekerjaan dokumen: **keputusan 50 masih menulis "belum dijalankan"** — itu sumber tabrakan yang tadi kusebut, dan sudah dibetulkan 2026-09-17 | tidak |

**Ringkasnya: NOL baris.** Seluruh Bagian D sudah tertutup. **Yang masih menahan pekerjaan sekarang bukan keputusan, melainkan IZIN MEMBUKA BERKAS** — Bagian B.2 dan B.1 nomor 13 — **plus dua hal yang bukan keputusan:** (a) **menutup keputusan 50 yang bilang keep-alive "belum dijalankan"** (pemilik sudah mengonfirmasi terpasang 2026-09-17), dan (b) menunggu pemilik mengirim jawaban tertulis Biznet Gio... **sudah tidak perlu** — jawabannya sudah turun dan tercatat di **keputusan 88**.

**KELUAR dari daftar ini 2026-09-15:** *Konflik gerbang pemulihan* — kau putuskan **VERIFIED masih boleh diperbaiki**, **LOCKED hanya SA**. Dikerjakan di `supabase/phase6-verified-boleh-diperbaiki.sql`.

## D-a · Saran gua untuk kebijakan cadangan — **DITUNDA** (dipakai kalau nanti dibuka)

Fakta resmi dari Supabase, dibaca 2026-09-15 dari halaman *Database Backups* di `supabase.com/docs/guides/platform/backups`:

- cadangan harian **otomatis** untuk Pro, Team, dan Enterprise;
- **Pro hanya menyimpan 7 hari** · Team 14 hari · Enterprise sampai 30 hari;
- Point-in-Time Recovery (PITR) itu tambahan berbayar: 7 hari **≈ US$100/bulan**, 14 hari ≈ US$200, 28 hari ≈ US$400;
- saat pemulihan dijalankan, **project tidak bisa diakses** — jadi downtime harus direncanakan, dan lamanya tergantung ukuran basis data;
- paket Free **tidak punya** cadangan otomatis sama sekali.

**Saran gua:**

| Hal | Saran | Alasan |
|---|---|---|
| (a) berapa sering | **harian**, satu kali di jam sepi (mis. 02.00 WIB), **plus sekali sebelum setiap perubahan besar** | Supabase Pro cuma menyimpan 7 hari, jadi cadangan sendiri yang menentukan seberapa jauh bisa mundur. Cadangan sebelum perubahan besar karena migrasi & rilis itulah yang paling sering merusak |
| (b) berapa lama disimpan | **30 hari** | menutup kasus "kerusakan baru ketahuan berminggu-minggu". Data 34 sekolah (satu kecamatan) kecil, jadi biaya penyimpanannya kecil |
| (c) siapa boleh memulihkan | ~~satu orang saja: lu~~ → **SUDAH KAU PUTUSKAN 2026-09-15: akun sekolah, selama belum dikunci admin** (Bagian A nomor 51) | saran lamaku dibatalkan. ⚠️ Bentrok dengan kode — lihat Bagian D nomor 2 |
| (d) salinan kedua | **wajib di luar server aplikasi** (object storage) | kalau server aplikasinya yang rusak atau hilang, cadangan di server yang sama ikut hilang |
| tambahan | **latihan memulihkan sekali sebelum rilis**, lalu diulang tiap 3 bulan | supaya tidak pertama kali mencoba saat sedang darurat |
| PITR | **saran gua: jangan dulu** | US$100/bulan untuk 7 hari lebih besar dari seluruh biaya layanan lain. Kehilangan maksimal 1 hari data BOS masih bisa diterima. Bisa ditinjau kalau nanti ada kebutuhan nyata |

**Satu hal yang harus diingat:** aplikasinya **tidak punya penjadwal sendiri** (tidak ada cron/`setInterval`), jadi penjadwal cadangan harus dari luar — dari platform tempatnya ditaruh atau layanan penjadwal.

## D-b · Pilihan konkret untuk rincian PRO huruf b–i (nomor 1)

| Huruf | Pertanyaannya | Pilihan | Saran gua |
|---|---|---|---|
| b | Bagaimana menagihnya? | (1) **langganan tahunan** per sekolah · (2) sekali bayar per periode sekolah · (3) bulanan | **(1)** — ikut tahun anggaran: 34 transaksi setahun (satu kecamatan), bukan 408 |
| c | Harga + batas kuota PRO | (1) **PRO = unduh tanpa batas** · (2) PRO = kuota besar (mis. 100×/tahun) | **(1)** — paling gampang dijelaskan ke sekolah, dan tidak perlu penegakan kuota baru |
| d | Cara bayar + penyedia | (1) **transfer bank manual + bukti** · (2) VA/QRIS lewat penyedia (Midtrans/Xendit) · (3) tunai lewat kecamatan | **(1)** dulu — kodenya belum punya pembayaran sama sekali, dan volumenya kecil |
| e | Cara memperbarui & menghentikan | (1) **perpanjangan manual oleh admin saat dibayar** · (2) perpanjangan otomatis | **(1)** — konsisten dengan keputusan "naik PRO otomatis setelah ditandai" |
| f | Kuitansi | (1) **kuitansi bernomor dari admin** (PDF/Excel) · (2) tanpa kuitansi | **(1)** — sekolah butuh bukti untuk laporan |
| g | Tampilkan batas & sisa kuota | (1) **di akun sekolah + layar admin** · (2) hanya layar admin | **(1)** — ini sudah **diwajibkan** keputusanmu (§K.5.1: penanda masa berlaku wajib terlihat) |
| h | Kalau kuota habis | (1) **tombol unduh jadi nonaktif + ajakan naik PRO** · (2) tombol tetap aktif, baru ditolak saat diklik | **(1)** — lebih jujur, sekolah tidak merasa dikelabui |
| i | Kewajiban pajak | (1) **tulis "belum termasuk pajak" di kuitansi** · (2) abaikan dulu | **(1)** — murah, dan mencegah salah tulis di dokumen resmi |

## D-c · DITUNDA atas permintaanmu (1 baris)

| Yang ditanyakan | Keadaan |
|---|---|
| **Kebijakan cadangan** — (a) berapa sering · (b) berapa lama disimpan · (c) salinan kedua di mana | **Ditunda 2026-09-15** karena belum pasti semua kecamatan memakai aplikasi. Yang **sudah** kau putuskan hanya satu: **siapa boleh memulihkan** → Bagian A nomor 51. Dibuka kembali bersamaan naik ke Pro |

**Yang berlaku selama ditunda:** data **tidak punya cadangan sama sekali** (paket Free). Jaring pengaman termurah tanpa membuat kebijakan: jalankan `scripts/backup-restore.js` manual sebelum tiap unggahan massal. **Dua penghalang terukur (2026-09-15):** `DATABASE_URL` **belum ada** di `.env` (isinya baru 6 kunci), **dan** `pg_dump`/`psql` **tidak terpasang** di laptop ini — jadi mengisi `DATABASE_URL` saja **tidak cukup**. Rinciannya di `docs/SUPABASE-FREE-DAN-KEEPALIVE.md` §5.2.

---

# E. URUTAN KERJA

| Langkah | Apa | Kenapa di posisi itu |
|---|---|---|
| 1 | Jawab **Bagian D nomor 1–2** — kebijakan cadangan & rincian PRO; saran gua sudah tersedia di **D-a** dan **D-b** | keduanya menentukan isi langkah 2: `DATABASE_URL` + penjadwal untuk cadangan, dan cara pembayaran menentukan apakah perlu kode pembayaran baru |
| 2 | **STEP 9** — migrasi kuota PRO → 10 variabel lingkungan produksi → cadangan + latihan restore → monitoring → rilis bertahap | `DATABASE_URL` jadi prasyarat skrip cadangan; latihan restore tidak boleh pertama kali saat darurat |
| 3 | Setelah STEP 9: **Bagian L** (penataan struktur project), urutan internal 1–5 | sudah punya urutannya sendiri, dan sengaja ditaruh paling akhir |
| — | Bisa jalan **tanpa** keputusan baru kapan saja | hapus `template/backups/` yang berisi sandi sekolah dalam teks biasa · buka arsip B.1 kalau mau 12 pekerjaan itu dikerjakan |

---

# F. DOKUMEN YANG BOLEH DILUPAKAN

| Dokumen | Status |
|---|---|
| `arsip/RANGKUMAN-SCOPE.md` · `arsip/RANGKUMAN-AUDIT.md` · `arsip/RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` | sudah diserap ke dokumen ini — tidak perlu dibuka untuk memutuskan. ⚠️ Hanya menyalin angka dari dokumen sumber; frasa *"masih terbuka"* di dalamnya **bukan** pekerjaan yang sedang berjalan |
| `arsip/STATUS-PEKERJAAN-BOSP.md` · `arsip/VALIDASI-SCOPE-LAMA.md` · `arsip/RENCANA-KERJA-BOSP.md` · `arsip/SCOPE-PERBAIKAN-UI-2026-09-13.md` · `arsip/SCOPE-VALIDASI-PER-ROLE-2026-09-14.md` · `arsip/SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md` · `arsip/AUDIT-RESPONSIF-2026-09-13.md` · `arsip/AUDIT-TRANSISI-TABEL-2026-09-14.md` · `arsip/AUDIT-URUTAN-UNDUH-ADMIN-KECAMATAN-2026-09-14.md` · `arsip/AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md` · `arsip/BUG-UNDUH-RKAS-KOSONG.md` | riwayat; sudah diserap. Dipindahkan ke `arsip/` 2026-09-16 |
| `arsip/BANDING-PENYIMPANAN-PDF.md` | **tidak dipakai** — penyimpanan PDF mati permanen (keputusan Bagian 1 nomor 14) |
| `docs/arsip/**`, `docs/tests/**`, `docs/analysis/**` | bahan bukti & riwayat. Peta lengkapnya di `docs/README.md` |
| `CHECKLIST-RILIS.md` | **masih berguna** — berisi langkah teknis rilis. Tapi bagian keputusannya sudah tidak berlaku (lihat C nomor 11) |
| `BOSP-PROJECT-CANONICAL-PLAN.md` (blueprint) dan `SCOPE-GABUNGAN-BOSP.md` | rujukan teknis & riwayat keputusan; **bukan** tempat memutuskan |

---

# G. LAMPIRAN — YANG SUDAH MATI (ringkas, tidak perlu dibuka)

| Kelompok | Jumlah | Keadaan |
|---|---|---|
| STEP 0–8 | 8 tahap | DONE 100% |
| Item UI di dokumen UI 2026-09-13 | 104 | BERES |
| Item UI yang dibatalkan / diterima apa adanya | 20 + 6 | DIBATALKAN · DIABAIKAN |
| Scope lama A1–A7 (kecepatan pindah tab, Bug B, test, template PAJAK, zona beku, verifikasi UI, 21 commit) | 7 | selesai / terbukti ada |
| Bagian C lama (C.1–C.7) | 7 | SELESAI (C.8a dibatalkan) |
| Bagian D (unggah rekening koran bank) | D.1–D.9 | SELESAI (D.5/D.6 arsip historis, D.9 tidak dikerjakan) |
| Bagian E (akun sekolah ringan) | E.1–E.5 | SELESAI (E.5 arsip historis) |
| Bagian F | F.1–F.4 (T2, T7, T5, T3-A) selesai · T6a/T6b selesai (`4ccd27d`) | SELESAI |
| Bug A · Bug B Fase 3–5 · Tahap A, B, C.2, D | — | SELESAI / TERPASANG |
| 14 kontradiksi catatan lama (K1–K14) | 14 | ditutup 2026-09-12 |

---

# H. LAMPIRAN KOREKSI DIRI

Dipertahankan supaya kesalahan yang sama tidak terulang.

**Versi kelima (salah pengelompokan):** (1) semua butir tanpa jejak keputusan dijejalkan jadi satu keranjang "belum diputuskan", padahal dokumen sumber membedakan lima keadaan · (2) hosting A/B ditaruh sebagai penghambat nomor satu padahal sudah diputuskan · (3) T6a/T6b dimasukkan sebagai menunggu keputusan padahal sudah selesai · (4) UI-01/04/06/07 dimasukkan sebagai keputusan padahal sudah boleh dikerjakan · (5) UI-18 lama dimasukkan padahal sudah diganti · (6) butir *audit menunggu akses* disebut keputusan padahal yang kurang akun.

**Versi keenam → kesembilan:** (7) penyimpanan PDF masih ditaruh sebagai menunggu keputusan padahal sudah dibatalkan berlapis · (8) butir konfirmasi batas FREE terlewat · (9) lama masa berlaku PRO nyaris ditulis "tinggal konfirmasi 12 bulan" padahal dokumen menulis *"belum ditetapkan pemilik"* · (10) kepala Bagian 7 menulis "(11)" padahal isinya 12 · (11) rujukan "bagian 30" tidak bisa ditemukan · (12) baris "audit transisi" memakai bukti audit sebagai tanda *sudah beres* padahal hanya pengukurannya · (13) satu baris duplikat · (14) A-13 tidak masuk golongan mana pun · (15) entri changelog v7 tercatat di atas v6.

**Dipertahankan dari versi keempat:** (16) `lib/supabase.js` bukan zona beku · (17) E4 pernah disamakan dengan Langkah 7/T3-B · (18) versi pertama terlalu luas, menarik butir dari dokumen scope lama yang catatannya basi · (19) §4-E ada di blueprint akar repo, bukan di `docs/` · (20) pemeriksaan berkas RKAS: identitas sekolah sebenarnya ada · (21) uji "perubahan nyata" pada penjaga: penjaganya membaca diff dengan benar, string yang dicari memang tidak ada · (22) "semua 12 region bergeser" dan "`--init` bisa mengunci kode salah" — keduanya salah; yang benar 9 region + 3 definisi tool, dan `--init` gagal tertutup.

**Versi kesepuluh (dokumen ini):** (23) disusun **sekali** dari tiga penyisiran penuh (keputusan · status scope · pertentangan), bukan ditulis lalu ditemukan bentroknya belakangan · (24) setiap baris "sudah diputuskan" dan "sudah beres" bersumber pada dokumen + judul bagian, bukan pada nomor baris · (25) dua pertentangan yang ternyata hanya beda cara ukur (BKU 12→10, PAJAK 11 vs 28 kolom) sengaja **tidak** dinaikkan jadi pertanyaan keputusan.

**Batas yang kuakui:** dokumen ini kususun dari tiga penyisiran yang dijalankan pencari terpisah, jadi **verifikasi independen dijalankan sebelum dokumen ini diserahkan** kepadamu. Verifikasi pertama mengembalikan **FAIL dengan 16 temuan** — termasuk dua pertanyaan palsu, satu tanggal salah, dan beberapa angka yang bertabrakan. Semuanya sudah diperbaiki dan dicatat di commit yang sama. Rinciannya di butir (26) di bawah.

**Versi kesepuluh, hasil verifikasi:** (26) Bagian D sempat memuat **dua pertanyaan palsu** — kartu SALDO admin (padahal sudah kau putuskan: tidak ditampilkan) dan konfirmasi batas FREE (padahal sudah ditetapkan di K.5.1: dua batas berdampingan). Keduanya sudah dibuang · (27) tanggal SMPN dikoreksi 2026-09-14 → **2026-09-15** · (28) akibat keputusan kuota 3× dilengkapi: **dua** penghalang, bukan satu (migrasi + penegakan masih mati) · (29) label region `server.js` dikoreksi dari 2972-3064 ke rentang yang benar **2977-3069** · (30) angka Bagian D, B.4, B.5, dan rujukan silang dirapikan (14 baris · 5 penghambat · 7 kelompok arsip) · (31) catatan penghitungan ganda B.1/B.2 ditambahkan · (32) rujukan "H.1" dan "D.1–D.9" diperjelas.

---

# H.1 — CATATAN PERAPIAN DOKUMEN & SAMPAH (2026-09-16)

Dibuat supaya chat/akun baru tahu **apa yang berubah dan kenapa**, tanpa perlu menggali riwayat git.

| Yang dikerjakan | Rincian |
|---|---|
| **Halaman depan `docs/`** | **23 berkas → 6 berkas**: `README.md`, `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` (dokumen ini), `SCOPE-GABUNGAN-BOSP.md`, `CHECKLIST-RILIS.md`, `HITUNGAN-UKURAN-DATA-SUPABASE.md`, `SUPABASE-FREE-DAN-KEEPALIVE.md` |
| **Dipindahkan ke `docs/arsip/`** | 17 dokumen historis + 1 yang sudah ada di sana. Daftar lengkapnya di `README.md` bagian 4 |
| **Pintu masuk sekarang satu** | dokumen ini. Indeks lama `RANGKUMAN-AUDIT` / `RANGKUMAN-SCOPE` / `RANGKUMAN-RENCANA-KERJA-BERTAHAP` **ikut diarsipkan** karena hanya menyalin angka dari dokumen sumber — frasa *"masih terbuka"* di dalamnya **bukan** pekerjaan yang sedang berjalan |
| **Dibuang ke Recycle Bin** | `fz1`–`fz9`, `fza`, `fzm.txt` (11 berkas keluaran cek zona beku; **9 di antaranya identik byte-per-byte**) · `cov.js` · `gd.txt` · artefak `$null` · log `bosp-serve.log` · cache `node-compile-cache/` (551 berkas) · `image_generate/canvas-delivery-ledger-*.json` |
| ⚠️ **Koreksi penting** | Semua yang dibuang itu **kecuali satu** adalah berkas yang belum pernah masuk repo atau sudah ditandai `.gitignore`. **`image_generate/canvas-delivery-ledger-*.json` ternyata sempat masuk repo** — jadi penghapusannya adalah perubahan repo yang nyata. Masih bisa dipulihkan dari riwayat git |
| **Sengaja TIDAK dibuang** | `backup/` (3 dump SQL 2026-08-23) · `_private/` (kredensial + data pribadi) · `shots/` (20 screenshot) · 651 berkas bukti mentah di `docs/tests/` |
| **Rujukan diperbaiki** | 5 berkas kanal diperbarui (`SCOPE-GABUNGAN-BOSP.md`, dokumen ini, `README.md` ×2, `BOSP-PROJECT-CANONICAL-PLAN.md`) + tautan internal `arsip/`. Pemeriksaan akhir: **nol rujukan basi** |

## Kenapa dokumen historis TIDAK dihapus, hanya dipindah

Syarat yang dipakai pemilik: hapus kalau **isinya sama dengan dokumen lain** dan **tidak diperlukan lagi**. Waktu diperiksa, syarat itu **tidak terpenuhi**:

- `SCOPE-GABUNGAN-BOSP.md` **nol kali** menyebut `SCOPE-PERBAIKAN-UI` / `SCOPE-VALIDASI-PER-ROLE` / `SCOPE-GABUNGAN-UI-RESPONSIF`.
- `audit/AUDIT-GABUNGAN.md` **tidak punya bagian** untuk `AUDIT-RESPONSIF`, `AUDIT-TRANSISI-TABEL`, `AUDIT-URUTAN-UNDUH`, `AUDIT-TEMPLATE-ADMIN`, atau `BUG-UNDUH-RKAS-KOSONG`.
- Dua berkas riset harga hosting juga **bukan kembar**: `Render` dan `Koyeb` hanya ada di berkas riset, tidak di dokumen scope.

Artinya isi berkas-berkas itu **belum ada di kanal resmi** — menghapusnya berarti **kehilangan isi**, bukan merapikan. Karena itu dipindah, bukan dihapus. Kalau nanti isinya sudah diserap ke kanal resmi dan pemilik tetap ingin berkasnya hilang, `docs/arsip/` boleh dikosongkan kapan saja.
