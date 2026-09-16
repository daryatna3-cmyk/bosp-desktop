# RENCANA KERJA PERBAIKAN BOSP

> **Status arsip per 2026-09-14:** rencana ini **sudah tidak berjalan**. Langkah 0–6 selesai; Langkah 7–8 berstatus arsip/non-aktif. Status aktif project: STEP 0–8 = `DONE 100%`, hanya **STEP 9** yang tersisa (lihat `../BOSP-PROJECT-CANONICAL-PLAN.md`).

Tanggal: 2026-09-11
HEAD saat rencana ini dibuat: `a9e782c`
Status (diperbarui 2026-09-12): **Langkah 0–6 SUDAH dikerjakan.** Commit `69550ac`, `d2972f2`,
`f30a3e0`, `dcd4c36`, `5cc8eab`, `62c885c`, dan **Langkah 1–2 lewat `4ccd27d`**. Langkah 7 diusulkan
belum perlu, Langkah 8 sedang ditutup.

> **KOREKSI 2026-09-12.** Sebelumnya header ini menyatakan **Langkah 1–2 "tertahan"**. Itu **keliru**:
> keduanya **sudah dikerjakan** dalam satu commit `4ccd27d`, bersama uji kontrak
> `scripts/test-sync-sourcefilename-contract.js`. Bukti di kode sekarang:
> `public/app.js:448–453` (nama berkas ikut dikirim saat Sinkron) dan `public/app.js:1984–2001`
> (pesan "Berkas PDF tidak tercatat" dibedakan dari "Belum ada file PDF").
>
> **Pengingat nomor baris:** nomor di dokumen ini direkam saat baseline dan **sudah bergeser** —
> termasuk yang tertulis di §B.3. Yang berlaku adalah **potongan kodenya**, bukan nomornya.

| Langkah | Status |
|---|---|
| 0 — persiapan & pengaman | **selesai** |
| 1 — T6a kirim nama berkas | **selesai** (`4ccd27d`, 2026-09-12) |
| 2 — T6b pesan jujur | **selesai** (`4ccd27d`, 2026-09-12) |
| 3 — T2 pangkas kolom SALDO | **selesai** (`69550ac`) |
| 4 — T7 bersihkan teks bawaan | **selesai** (`d2972f2`) |
| 5 — T5 label ikut gulir | **selesai** (`f30a3e0`, `dcd4c36`, `62c885c`) |
| 6 — T3-A pager tanpa bangun ulang | **selesai** (`5cc8eab`) |
| 7 — T3-B simpan hasil ukur | **diusulkan belum perlu** — lihat `STATUS-PEKERJAAN-BOSP.md` 9.3 |
| 8 — verifikasi & dokumentasi | sedang ditutup |

Sumber temuan: `docs/arsip/STATUS-PEKERJAAN-BOSP.md` (Bagian 1.9, 1.10, dan 8).
Rencana ini **bukan scope baru** — isinya cara mengerjakan temuan yang sudah tercatat di sana.

---

## A. Prinsip urutan kerja

1. **Risiko terkecil dulu.** Yang cuma menyentuh tampilan dan tidak menyentuh jalur unduhan
   dikerjakan lebih dulu, supaya kalau ada masalah, yang dipertaruhkan kecil.
2. **Satu langkah = satu commit.** Setiap langkah bisa berhenti dan ditinjau tanpa
   meninggalkan pekerjaan setengah jalan.
3. **Setiap langkah wajib punya uji kontrak sendiri** (`scripts/test-*.js`), bukan hanya
   pemeriksaan mata. Pelajaran dari C.3: test harus menguji kemampuan yang diklaim.
4. **Setiap langkah wajib lulus tiga penjaga sebelum commit:**
   `--check` (zona beku utuh), `--school-guard` (tiap hunk punya penanda), `--role-audit`
   (tidak ada UI yang terbuka untuk role sekolah).
5. **Langkah yang menunggu keputusan pemilik tidak dikerjakan sepihak** — ditandai
   **BUTUH KEPUTUSAN** dan dilewati sampai ada jawaban.

## B. Peta zona beku (diverifikasi 2026-09-11)

Nomor baris di dalam `docs/tests/tools/frozen-zone.js` adalah nomor **saat baseline direkam**
dan sudah bergeser. Yang berlaku adalah **potongan kodenya**, jadi selalu cari lewat isi
potongan, bukan lewat nomor. Peta di bawah adalah hasil pencarian ulang di kode sekarang.

### B.1 Berkas yang di-hash utuh — tidak boleh berubah sama sekali

`lib/engine.js`, `lib/xlsx-ops.js`, `lib/exporter.js`, `lib/admin-exporter.js`,
`lib/parser.js`, `lib/sync-period-gate.js`, `lib/transaction-dataset-contract.js`,
`lib/regional-upload-contract.js`, `lib/lifetime-quota-contract.js`,
**`public/index.html`**, **`public/style.css`**, `public/account-settings.css`,
`public/periode-resolver.js`, `template/current.xlsx`, dan seluruh berkas template `.xlsx`.

### B.2 Potongan yang terkunci di dalam `public/app.js`

| Potongan (baris sekarang) | Isinya |
|---|---|
| `564–616` | definisi kolom & mapping tabel (MODULES, SHEET_MODULES, DOC_SHEETS) |
| `1898–1919` | render sel tabel, di dalam `renderEditor` |
| `2370–2401` | payload export + header download |
| `2415–2456` | download: fetch, blob, nama berkas (`payloadArkas`, `payloadFull`, `download`) |
| `2504–2524` | `bindTopDownload` — bilah progres unduhan |

### B.3 Fungsi yang dibutuhkan rencana ini — statusnya

| Fungsi | Baris sekarang | Status |
|---|---|---|
| `syncPayload` | `416–454` | **bebas** — dipakai Langkah 1 |
| `renderEditor` | `1871–1967` | sebagian beku: `1898–1919` terkunci, sisanya bebas |
| ⇢ cabang `else` "Belum ada file PDF" | `1958–1963` | **bebas** — dipakai Langkah 2 |
| `hideSchoolPager` | `2234–2252` | **bebas** |
| `renderTable` | `1971–2166` | **bebas** — dipakai Langkah 3 dan 7 |
| `renderPager` | `2312–2359` | **bebas** — dipakai Langkah 5 dan 6 |
| `onCellEdit` | `2362–2388` | sebagian beku: `2370–2401` terkunci |
| `hydrateSchoolEditorFromDb` | `529–581` | sebagian beku: `564–616` terkunci |

**Kesimpulan penting:** `renderPager` dan `renderTable` **tidak terkunci**. Perbaikan label
(Langkah 5) dan pager (Langkah 6) boleh langsung menyunting kedua fungsi itu — tidak perlu
akal-akalan fungsi baru di luar wilayah beku seperti yang sempat dikhawatirkan. Yang wajib
dijaga adalah **tidak menyentuh** potongan di tabel B.2.

---

## C. Langkah kerja

### Langkah 0 — Persiapan dan pengaman (tanpa mengubah kode)

**Tujuan:** memastikan pekerjaan bisa diuji bolak-balik tanpa merusak berkas zona beku.

Yang dilakukan:

1. **Cadangkan `template/current.xlsx`** ke folder `_private/` sebelum pengujian apa pun yang
   memakai login akun sekolah.
   *Alasannya:* login akun sekolah menulis ulang kolom Q sheet DAFTAR SEKOLAH dari teks biasa
   menjadi hash (`server.js:653–655`). Berkas itu ada di daftar zona beku, jadi `--check` akan
   melaporkan perubahan. Setelah pengujian selesai, cadangan dikembalikan supaya berkasnya
   kembali persis seperti baseline.
2. **Catat bahwa login admin tidak menyentuh berkas beku.** Kredensial admin dibaca dari basis
   data (`server.js:659–666`), bukan dari sheet. Jadi menguji sebagai admin aman.
3. **Siapkan dua sesi uji:** satu akun sekolah (SDN KORANJI) dan satu akun admin kecamatan
   (`kec.purwadadi@domain.com`, sandi lewat autofill Chrome). Setiap langkah diuji di keduanya
   bila menyangkut tampilan bersama.
4. **Catat keadaan awal** untuk pembanding: angka yang sudah terukur ada di Bagian 1 dan 8
   dokumen audit.

**Selesai bila:** cadangan ada, dan `node docs/tests/tools/frozen-zone.js --check` melaporkan
zona beku UTUH.

---

### Langkah 1 — T6a: kirim nama berkas saat Sinkron

**Tujuan:** menghentikan hilangnya jejak berkas sumber. Ini temuan paling berdampak: 16 dataset
di Kecamatan Purwadadi semuanya ber-`source_filename` kosong.

**Sebabnya (sudah dilacak):** isi kiriman Sinkron akun sekolah (`public/app.js:436`) tidak
memuat `sourceFiles` maupun `filename`. Server lalu menyimpan `source_filename` sebagai teks
kosong (`server.js:260` dan `266`).

**Berkas yang disentuh:** `public/app.js` baris `436` — **bebas**. Server tidak perlu diubah;
`server.js:2507` sudah menerima `sourceFiles`, dan `server.js:260, 266` sudah benar.

**Yang dikerjakan:** sertakan daftar nama berkas PDF yang sedang dipakai (mis. dari
`state.files.bku` dan `state.files.bhp`) pada body Sinkron, sehingga server menyimpannya.

**Cara uji:** kontrak baru `scripts/test-sync-payload-sourcefilename-contract.js` — memastikan
isi kiriman Sinkron memuat `sourceFiles` berisi nama berkas, dan tetap memuat seluruh medan
lama (tidak ada yang hilang).

**Verifikasi:** satu siklus Sinkron terkendali, lalu periksa langsung ke basis data bahwa
`source_filename` terisi. **Butuh persetujuan** karena menulis ke basis data produksi.

**Risiko:** rendah. Hanya menambah isi kiriman.

**Selesai bila:** dataset hasil Sinkron baru punya `source_filename` terisi, dan data
BKU/BHP/ARKAS-nya tetap sama seperti sebelum perubahan.

---

### Langkah 2 — T6b: pesan jujur bila berkasnya tidak tercatat

**Tujuan:** menyembuhkan yang **sudah** terjadi. Langkah 1 hanya memperbaiki Sinkron
berikutnya; dataset yang sudah ada (termasuk 16 milik Purwadadi) tetap tidak bernama berkas.

**Berkas yang disentuh:** `public/app.js` baris `1958–1963` (cabang `else` di `renderEditor`) —
**bebas**.

**Yang dikerjakan:** bedakan dua keadaan yang sekarang dianggap sama:

| Keadaan | Pesan sekarang | Pesan yang benar |
|---|---|---|
| Belum ada data sama sekali | "Belum ada file PDF" | tetap "Belum ada file PDF" |
| Data ada, nama berkas tidak tercatat | "Belum ada file PDF" ← **keliru** | mis. "Berkas PDF tidak tercatat" + keterangan jumlah baris |

**Cara uji:** perluas `scripts/test-editor-readonly-and-rkas-naming-contract.js` atau kontrak
baru — pastikan saat data ada tetapi nama berkas kosong, teksnya bukan "Belum ada file PDF".

**Verifikasi:** di browser, tab BKU akun admin dan akun sekolah berhenti berbunyi
"Belum ada file PDF" saat barisnya terisi.

**Risiko:** rendah. Hanya teks di layar; tidak mengubah data maupun hasil unduhan.

**Selesai bila:** tidak ada lagi tabel berisi data yang mengaku belum pernah ada berkas.

---

### Langkah 3 — T2: pangkas kolom SALDO tengah pada REKAP BELANJA

**Tujuan:** menghilangkan scroll kiri-kanan 10 px.

**Berkas yang disentuh:** `public/app.js` baris `3068–3077` — **bebas**.

**Yang dikerjakan:** kurangi lebar kolom **J** (SALDO penutup blok pertama, yang di tengah)
sekitar 5–6 px. Bila masih meluber, susulkan kolom **R** (SALDO paling kanan). Tidak menyentuh
kolom identitas (NOMOR, NPSN, Kec, Nama Sekolah).

**Cara uji:** kontrak lebar REKAP BELANJA — total lebar tidak melebihi lebar panel, dan angka
SALDO terpanjang tetap muat (tidak kena elipsis).

**Verifikasi:** di browser, `scrollWidth` tab REKAP BELANJA sama dengan `clientWidth`.

**Risiko:** rendah. Hanya lebar tampilan, khusus akun sekolah.

**Selesai bila:** selisih 0 px dan angka SALDO masih terbaca penuh.

---

### Langkah 4 — T7: bersihkan teks bawaan yang tidak pernah ditimpa

**Tujuan:** menghilangkan teks `Menampilkan 1 - 0 dari 0 baris` yang tertinggal di dalam
halaman. Tidak terlihat pengguna (tersembunyi), tetapi bisa menyesatkan siapa pun yang memeriksa
halaman — dan itu sudah pernah menghasilkan kesimpulan audit yang keliru.

**Dua cara, pilih satu — BUTUH KEPUTUSAN:**

| Cara | Berkas | Akibat |
|---|---|---|
| **(a) lewat JS saat aplikasi dimulai** ← disarankan | fungsi baru di `public/app.js` — **bebas** | tidak menyentuh berkas beku sama sekali |
| (b) ubah teks aslinya | `public/index.html:544` dan `564` | berkas zona beku berubah → **baseline harus direkam ulang** |

**Cara uji:** kontrak baru — setelah aplikasi dimuat, `#page-info` dan `#view-page-info` tidak
lagi berisi kalimat sisa.

**Verifikasi:** di browser, kedua elemen kosong atau bertanda hubung sampai diisi nilai nyata.

**Risiko:** rendah.

**Penting:** recorder baseline **tidak dijalankan** tanpa persetujuan pemilik, karena
`--init` akan menimpa catatan zona beku yang selama ini jadi bukti.

---

### Langkah 5 — T5: label mengikuti isi yang benar-benar terlihat

**Tujuan:** label "Menampilkan X - Y dari N baris" berhenti berbohong.

**Sebabnya (sudah dilacak):** label dihitung hanya dari nomor halaman pager
(`public/app.js:2312–2320`, satuan 16 baris), sedangkan tab editor menampilkan seluruh baris
(`public/app.js:2016–2019`). Jadi label melacak tombol yang terakhir diklik, bukan isi yang
terlihat — dan tidak berubah saat digulir.

**Berkas yang disentuh:** `public/app.js` `renderPager` baris `2312–2359` — **bebas**.

**Yang dikerjakan:** hitung label **dan** penanda halaman yang menyala dari baris pertama yang
benar-benar terlihat di area gulir, tetap memakai satuan 16 baris supaya angkanya tetap
familiar: 1-16, 33-48, sampai 529-544 di ujung.

**Cakupan dampak (hasil audit banding):** hanya pemakai pager baris — akun sekolah (BKU, BHP,
RKAS) dan akun admin pada RKAS. Pada admin BKU/BHP label ini memang tersembunyi.

**Cara uji:** kontrak baru — label dihitung dari baris terlihat, bukan dari nomor halaman.

**Verifikasi:** di browser — gulir mengubah label; akhir guliran memberi angka terakhir yang
benar; klik pager tetap membuat label dan penanda selaras.

**Risiko:** sedang.

**Pagar role — SUDAH DISAHKAN pemilik 2026-09-12.** Hunk ini menyentuh penanda
`page-info`/`page-btn`/`pager`, dan `--role-audit` menggolongkannya "UI/FILTER" yang wajib
digate ke admin. Padahal perbaikan ini justru **dibutuhkan akun sekolah**; menggatenya ke admin
akan membuat cacatnya tetap ada bagi yang paling terdampak. Pengecualian ini sah dengan syarat
hanya menyangkut penyajian/teks, tidak mengubah data maupun hasil unduhan, tidak menambah
akses data atau filter scope, dan setiap hunk menulis terang cakupan role-nya. Tercatat di
aturan izin perubahan (§4-E).

---

### Langkah 6 — T3-A: tombol pager berhenti membangun ulang tabel

**Tujuan:** menghapus pekerjaan boros terbesar. Sekarang setiap klik pager menjalankan
`renderTable` lagi (`public/app.js:2332`) — seluruh 405–544 baris dibongkar dan dibuat ulang —
padahal datanya tidak berubah, lalu baru menggulir (`public/app.js:2334–2336`).

**Berkas yang disentuh:** `public/app.js` `renderPager` baris `2312–2359` — **bebas**.

**Yang dikerjakan:** klik pager cukup menggulir ke baris tujuan dan menyelaraskan label serta
penanda halaman, tanpa membangun ulang tabel.

**Prasyarat:** Langkah 5 selesai — karena tanpa render ulang, label dan penanda halaman harus
diperbarui sendiri.

**Cara uji:** kontrak baru — menekan tombol pager tidak memanggil `renderTable`, tetapi posisi
gulir berpindah dan label benar.

**Verifikasi:** di browser — klik pager tetap memindahkan tampilan, label cocok, dan pindah tab
berikutnya tetap normal.

**Risiko:** sedang. Menyentuh fungsi yang dipakai semua tab editor.

**Selesai bila:** tidak ada pembangunan ulang tabel per klik pager, dan seluruh perilaku
pindah tab tidak berubah.

---

### Langkah 7 — T3-B: simpan hasil ukur lebar kolom (opsional)

**Tujuan:** menghapus 5.440 pembacaan `scrollWidth` setiap kali tabel BKU dibangun
(`public/app.js:2118–2164`), yang memaksa browser menghitung ulang tata letak tiap kolom.

**Kapan dikerjakan:** **hanya bila** setelah Langkah 6 masih terasa berat. Ukur dulu, baru
putuskan. Mengukur lebih murah daripada mengerjakan sesuatu yang tidak perlu.

**Berkas yang disentuh:** `public/app.js` baris `2118–2164` — **bebas**.

**Yang dikerjakan:** simpan hasil ukur lebar per tab dan per versi data; pakai lagi selama data
tidak berubah.

**Cara uji:** kontrak — pengukuran hanya sekali per versi data, dan lebar kolom yang dihasilkan
sama persis dengan cara lama.

**Risiko:** sedang. Perlu penanda "data berubah" yang benar, kalau tidak lebarnya bisa basi.

---

### Langkah 8 — Verifikasi penutup dan dokumentasi

1. Jalankan seluruh `scripts/test-*.js` dan `scripts/verify-*.js`. Catat lulus/total beserta
   jumlah scriptnya supaya angkanya bisa dibandingkan lain kali.
2. Jalankan ketiga penjaga: `--check`, `--school-guard`, `--role-audit`.
3. Audit browser lintas role untuk tab yang terdampak — minimal satu akun sekolah dan satu akun
   admin kecamatan.
4. Perbarui `docs/arsip/STATUS-PEKERJAAN-BOSP.md`: pindahkan item yang selesai dari rencana ke
   daftar selesai, lengkap dengan buktinya.
5. Catat keputusan pemilik di aturan izin perubahan (§4-E) — khususnya pengecualian pagar role
   untuk Langkah 5 dan pilihan cara untuk Langkah 4.

---

## D. Titik henti untuk ditinjau

| Setelah langkah | Yang sebaiknya diperiksa pemilik |
|---|---|
| 0 | cadangan berkas template siap |
| 1 | mau atau tidak menjalankan satu siklus Sinkron nyata ke basis data |
| 2 | apakah pesan baru sudah sesuai keinginan |
| 3 | apakah pangkasan kolom SALDO masih nyaman dibaca |
| 4 | pilihan cara (a) lewat JS atau (b) ubah berkas beku |
| 5 | keputusan pengecualian pagar role |
| 6 | apakah perilaku pindah tab masih terasa sama |
| 7 | keputusan lanjut atau cukup sampai Langkah 6 |

## E. Yang menunggu keputusan pemilik

1. **Langkah 1** — ~~izin menjalankan satu siklus Sinkron nyata ke basis data~~. **Kodenya SUDAH
   dikerjakan** (`4ccd27d`). Yang tersisa **bukan izin untuk mengerjakan**, melainkan pilihan
   **verifikasi opsional**: mau menjalankan satu siklus Sinkron nyata untuk membuktikan
   `source_filename` benar-benar terisi pada data baru? Kalau tidak dijalankan, buktinya hanya dari
   uji kontrak — dan itu **tidak menghalangi** apa pun.
2. ~~**Langkah 4** — cara (a) bersih lewat JS, atau cara (b) menyunting `public/index.html`~~
   **USANG — sudah dikerjakan dengan cara (a).** Commit `d2972f2` **hanya** menyentuh
   `public/app.js` + uji kontrak, dan `public/index.html` **tidak disentuh**. Catatan di sini belum
   diperbarui.
3. ~~**Langkah 5** — pengecualian pagar role~~ **SELESAI: disahkan pemilik 2026-09-12**, sudah
   dicatat di aturan izin perubahan (§4-E) beserta syarat-syaratnya.

## F. Yang sengaja TIDAK dikerjakan

| Item | Alasan |
|---|---|
| **T1** menghilangkan scroll tab PAJAK | 28 kolom tidak mungkin muat di 1582 px; teks akan bertumpuk. Sudah dijelaskan di Bagian 1.10 dokumen audit |
| **T4** mengubah elipsis URAIAN BHP | Disengaja agar tinggi baris rata |
| Virtualisasi penuh tabel editor | Baru dipertimbangkan bila Langkah 6 dan 7 masih kurang |
