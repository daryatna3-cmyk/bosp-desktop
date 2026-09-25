# Dokumentasi Project BOSP

> **Dirapikan 2026-09-16.** Halaman depan `docs/` sekarang **6 berkas** (sebelumnya 23). Semua dokumen historis **dipindahkan** ke `arsip/` — tidak ada yang dihapus, jadi jejak buktinya masih utuh.
>
> **Diperbarui 2026-09-21.** §3 ditambah runbook **`PEMASANGAN-VPS-IDCLOUDHOST.md`** (sebelumnya terlewat); §4 dibetulkan — penyedia terpilih **IDCloudhost**, bukan Biznet Gio (keputusan **101**, karena `README` ini terakhir dirapikan 2026-09-16 sedangkan pergantian penyedia terjadi 2026-09-19); dan **§6 diperluas menjadi "Aturan kerja"** — seluruh aturan yang tadinya terpecah antara blueprint §9 dan dokumen keputusan kini **terkumpul di halaman ini**, sehingga tidak perlu membuka dokumen lain untuk tahu aturannya.

---

## 1. Chat/akun baru? Buka SATU berkas ini saja

**`DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`** — **DOKUMEN TUNGGAL BOSP**.

Strukturnya A–H: **A** keputusan yang masih berlaku · **B** yang masih hidup (siap dikerjakan / izin menyusul saat dikerjakan / butuh akun / arsip) · **C** kontradiksi antar-dokumen · **D** butir yang menunggu keputusan pemilik — **✅ kini nol baris (2026-09-18)** · **E** urutan kerja · **F** dokumen yang aman diabaikan · **G–H** lampiran.

**Tidak ada satu kalimat pun di dokumen itu yang menyuruhmu membuka berkas lain untuk memutuskan.** Kalau kamu merasa harus mencari ke tempat lain, itu cacat dokumen — laporkan, jangan ikuti.

### Kalimat pembuka untuk chat/akun baru — salin apa adanya

```text
Baca dulu docs/README.md (termasuk §6 Aturan kerja), lalu
docs/DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md Bagian B (B.1 s/d B.7) dan Bagian E,
plus BOSP-PROJECT-CANONICAL-PLAN.md blok NEXT ACTION.
Jangan baca docs/arsip/.

Lanjutkan sisa scope. Kerjakan bertahap, satu langkah satu commit.
Sebelum menyentuh server.js atau public/app.js, jalankan
node docs/tests/tools/frozen-zone.js --check.
```

> Dua paragraf di bawah ini menjelaskan **kanal resmi** (§2) dan **aturan kerja** (§6) — cukup itu, tidak perlu berkas lain.

---

## 2. Tiga kanal resmi — hanya ini yang boleh ditambahi isi baru

| Kanal | Isi | Aturan |
|---|---|---|
| `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` | Keputusan, status, kontradiksi, urutan kerja | **Ini dokumen tunggal untuk membaca & memutuskan** |
| `SCOPE-GABUNGAN-BOSP.md` | Seluruh scope jadi satu (konsep/arsitektur + perbaikan/performa/pager). **Bagian V.13 = scope eksekusi modul SPPD** (siap dikerjakan, disusun 2026-09-25) | Scope baru **ditambahkan sebagai bagian baru di sini**, bukan berkas baru |
| `audit/AUDIT-GABUNGAN.md` | Seluruh riwayat audit jadi satu (kronologis, isi apa adanya) | Audit baru **ditambahkan di sini**, bukan berkas baru |

Dokumen teknis di root project: `../BOSP-PROJECT-CANONICAL-PLAN.md` (roadmap/status per tahap) dan `../README.md` (pengantar teknis + cara menjalankan).

---

## 3. Dokumen pendukung yang masih aktif

| Dokumen | Isi |
|---|---|
| `CHECKLIST-RILIS.md` | Daftar periksa kesiapan rilis — seluruhnya bagian STEP 9 |
| `PANDUAN-SEKOLAH.md` | **Panduan satu halaman untuk sekolah** — alur harian (masuk → unggah PDF → Review PDF → Sinkron → unduh Excel), batas 30 MB, dan apa yang harus disiapkan saat menghubungi admin. Dibuat 2026-09-21 |
| `PEMASANGAN-VPS-IDCLOUDHOST.md` | **Runbook VPS IDCloudhost** — 12 langkah dari pesan VPS sampai **uji terima 13 butir**, jebakan, dan prosedur hemat biaya (Langkah 12, **diparkir**). Dipakai untuk **apa pun yang menyangkut server**. |
| `PINDAH-LAPTOP.md` | **Runbook pindah laptop** — berkas yang tidak ikut lewat git (`.env`, `data/`, `template/`, `_private/`, `backup/`, `sample/`), kunci SSH, salinan riwayat git, **peringatan dokumen sekolah di riwayat git**, dan alat `periksa-laptop` · `siapkan-pindah` · `banding-hash` · `periksa-region`. Dibuat **2026-09-25** |
| `CHECKLIST-PINDAH-PC.md` | **Checklist pindah ke PC baru** — urutan langkah yang bisa dicentang: **Fase 0** sambil menunggu PC jadi · **Fase 1** di laptop lama (segarkan salinan SSD tepat sebelum pindah) · **Fase 2** di PC baru · **Fase 3** verifikasi akhir, plus daftar "jangan dilakukan". Dibuat **2026-09-25** |
| `HITUNGAN-UKURAN-DATA-SUPABASE.md` | Hitungan ukuran data + batas Free |
| `SUPABASE-FREE-DAN-KEEPALIVE.md` | Soal kuota Free dan penjaga agar project tidak dijedah |
| `analysis/DEPLOYMENT-CHECKLIST.md` | Gate staging & production + prosedur rollback (bagian STEP 9) |
| `analysis/ANALISIS-STYLE-REFERENSI-ARKAS.md` | Analisis style/warna referensi ARKAS |
| `analysis/STEP7-DARK-THEME-CONTRACT-2026-09-04.md` | Kontrak tema gelap STEP 7 |
| `analysis/LAPORAN-GAP-SKIN-STEP7-11-TAB-2026-09-04.md` | Gap skin tema gelap per 11 tab |
| `analysis/reference/` (3 berkas) | Acuan desain: `ui-design-spec.md`, `ui-diff-report.md`, `audit-report.md` |
| `tests/` | Laporan uji, bukti mentah (screenshot/JSON), dan alat penjaga |

---

## 4. `arsip/` — jejak sejarah, **JANGAN** dibaca untuk memutuskan

Semuanya sudah tidak berlaku. Isinya disimpan supaya jejak bukti tidak hilang — **jangan dikutip sebagai keadaan sekarang**.

**Laporan status & rencana lama** (semua sudah ditutup, biasanya masih memuat label `IN PROGRESS`/`PENDING` — itu arsip, bukan pekerjaan):

- `STATUS-PEKERJAAN-BOSP.md` · `VALIDASI-SCOPE-LAMA.md` · `RENCANA-KERJA-BOSP.md` · `PEMBERSIHAN-2026-09-10.md`

**Indeks lama — bukan kanal, bukan pintu masuk:**

- `RANGKUMAN-AUDIT.md` · `RANGKUMAN-SCOPE.md` · `RANGKUMAN-RENCANA-KERJA-BERTAHAP.md`
- ⚠️ Ketiganya hanya **menyalin angka** dari dokumen sumber. Frasa *"masih terbuka"* / *"menunggu keputusan"* di dalamnya **BUKAN pekerjaan yang sedang berjalan** — itu penyebab utama kebingungan. Jangan dipakai menghitung sisa pekerjaan.

**Audit yang sudah ditutup:**

- `AUDIT-RESPONSIF-2026-09-13.md` (tata letak 375–1920 px) · `AUDIT-TRANSISI-TABEL-2026-09-14.md` (transisi lebar/kolom) · `AUDIT-URUTAN-UNDUH-ADMIN-KECAMATAN-2026-09-14.md` (ditutup `f30a2c1`) · `AUDIT-TEMPLATE-ADMIN-PAJAK-BHP-2026-09-14.md` (ditutup) · `BUG-UNDUH-RKAS-KOSONG.md` (sudah diperbaiki)

**Scope yang sudah ditutup/dibatalkan:**

- `SCOPE-PERBAIKAN-UI-2026-09-13.md` (UI-01…UI-18) · `SCOPE-VALIDASI-PER-ROLE-2026-09-14.md` (A/KEC/KAB/SEK) · `SCOPE-GABUNGAN-UI-RESPONSIF-BERTAHAP-2026-09-14.md` (NEXT-01…06 + TAHAP 1–6)
- `BANDING-PENYIMPANAN-PDF.md` — **penyimpanan berkas PDF mati permanen** (keputusan pemilik, ditegaskan 2026-09-15). Catatan resminya ada di `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` Bagian 1 nomor 14. **Jangan usulkan lagi.**

**Riset harga hosting (bahan mentah, sudah diolah):**

- `HARGA-HOSTING-RISET-2026-09-16.md` — 6 penyedia terkelola (Fly.io, Northflank, Railway, Render, Zeabur, Koyeb)
- `HARGA-PENYEDIA-INDONESIA-2026-09-16.md` — penyedia Indonesia (Biznet Gio, IDCloudHost, DewaVPS, Qwords, Rumahweb, CloudKilat, Nevacloud)
- ⚠️ Penyedia yang **sudah dipilih**: **IDCloudhost Cloud VPS eXtreme 2 Core / 2 GB / 20 GB (Jakarta) + Ubuntu 24.04 LTS** — **keputusan 101 (2026-09-19)**, menggantikan Biznet Gio (keputusan 84). Alasannya: **VM di-Stop = tagihan hanya penyimpanan**, sehingga pola 2 bulan jalan + 10 bulan menganggur turun dari Rp1.308.000/tahun menjadi ≈ Rp299.000/tahun. Runbook-nya `PEMASANGAN-VPS-IDCLOUDHOST.md`; ringkasan perbandingannya di `SCOPE-GABUNGAN-BOSP.md` Bagian **S.4b** dan **S.4c**. Angka di berkas arsip ini masih ada yang memakai asumsi lama (*"5 bulan menganggur"*) — **jangan dikutip**.
  **Catatan 2026-09-20:** prosedur hemat biaya (Langkah 12) **DIPARKIR** — VM dibiarkan **jalan terus**, jadi soal tagihan saat VM di-Stop tidak lagi memblokir apa pun. Yang tetap berlaku: disiplin **Stop dari panel, jangan Delete**, dan **risiko saldo** (saldo habis → VM terminated).

> Tautan antar-berkas di dalam `arsip/` **masih berfungsi** karena semuanya dipindahkan bersama. Tautan dari luar `arsip/` yang menunjuk berkas lama perlu awalan `arsip/` — sudah diperbaiki 2026-09-16.

---

## 5. `tests/` — laporan uji, bukti, dan alat penjaga

| Isi | Keterangan |
|---|---|
| `tests/GOLDEN-TEST-BASELINE-2026-08-28.md` | Baseline regression parser/engine |
| `tests/REPORT-CEK-BLANK-SCREEN.md` | Diagnosis blank screen (Cacat A & B) |
| `tests/verification-popup-period/FINDINGS-2026-09-01.md` | Temuan popup Atur Periode |
| `tests/evidence/` | Bukti per topik: laporan `.md` + bukti mentah `.png`/`.json` + skrip probe sekali pakai |
| `tests/tools/frozen-zone.js` | Penjaga zona beku + batas role (`--check`, `--role-audit`, `--school-guard`, `--init`) |
| `tests/tools/frozen-zone-baseline.json` | Baseline hash berkas + region |

> Bukti mentah (screenshot, hasil ukur, skrip probe) **bukan laporan** — yang jadi rujukan resmi adalah berkas `.md`-nya.
>
> ⚠️ Pasangan berkas `*-down` dan `*-up` di bukti transisi **identik byte-per-byte justru karena itu yang dibuktikan tesnya** (tidak ada histeresis). Itu bukan duplikat — jangan dibersihkan.

---

## 6. Aturan kerja — WAJIB (cukup di halaman ini)

> **Semua aturan yang mengikat pekerjaan di project ini dikumpulkan di sini.** Sumber panjangnya hanya dua — `../BOSP-PROJECT-CANONICAL-PLAN.md` **§9** (alur kerja + aturan dokumentasi 1–15) dan `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` **Bagian A** (keputusan 18, 38–40) — tetapi kamu **tidak perlu** membukanya untuk tahu aturannya.

### 6.0 Cara membaca status — WAJIB, sebelum menyebut apa pun "sudah" atau "belum"

> **Ini aturan yang paling sering dilanggar, dan penyebab utama kebingungan.** Masalahnya bukan dokumennya kurang, tapi **status dibaca dari tempat yang salah**. Aturan ini mengikat **setiap sesi, setiap akun, dan setiap orang** yang mengerjakan project ini.

**Sumber status dan keputusan HANYA dokumen ini:** `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`

| Pertanyaan | Hanya boleh dijawab dari |
|---|---|
| Pekerjaan/scope ini sudah beres atau belum? | **B.7** (per baris), dan **B.1 / B.2** untuk scope UI |
| Ada keputusan yang menunggu pemilik? | **Bagian D** |
| Ada pertentangan antar-dokumen? | **Bagian C** |

**Semua berkas lain BUKAN sumber status.** `../BOSP-PROJECT-CANONICAL-PLAN.md` (§3/§4/§7), `CHECKLIST-RILIS.md`, `SCOPE-GABUNGAN-BOSP.md`, `audit/`, `analysis/`, dan seluruh `arsip/` hanya **riwayat, analisis, atau bukti**. Kalau di dalamnya ada kalimat *"belum dikerjakan"*, *"masih terbuka"*, atau *"masih hidup di kode"*, itu **bukan status yang berlaku** — **jangan dikutip sebagai status dan jangan diangkat jadi scope baru.**

**Empat langkah wajib sebelum menyebut status apa pun:**
1. Buka **B.7**, ambil barisnya apa adanya.
2. **Bandingkan tanggal sisir B.7 dengan tanggal bukti terbaru** yang kamu punya. Kalau buktimu **lebih baru** dari tanggal sisir, baris itu **BASI** — **perbarui dulu, jangan dipakai untuk menjawab.**
3. Kalau ragu, cari di **Changelog blueprint (§10)** kejadian setelah tanggal sisir. **Bukti terbaru menang.**
4. **Jangan membuat penomoran sendiri** (mis. "scope 1–5"). Selalu pakai **label dokumen**: "B.7 baris 14", "Bagian D-c".

**Dua kewajiban saat menutup pekerjaan:** tulis **tanggal + bukti** di baris B.7 yang berubah; dan kalau menemukan baris yang berbenturan, **jangan menyimpulkan sendiri** — betulkan barisnya beserta buktinya, lalu naikkan pertentangannya ke **Bagian C**.

### 6.1 Alur kerja wajib — satu arah, tidak boleh dilompati

```text
Blueprint
  → Current Phase / Current Sprint
  → Task + acceptance criteria
  → Source change
  → Syntax check
  → Contract / regression test
  → Browser / E2E verification bila diperlukan
  → Update blueprint pada perubahan yang sama
  → Commit
  → Next phase
```

### 6.2 Sepuluh aturan yang paling sering dipakai

| # | Aturan | Sumber | Akibat kalau dilanggar |
|---|---|---|---|
| 1 | **Satu langkah = satu commit.** Kerjakan **bertahap**; jangan menggabung beberapa scope dalam satu giliran. | pemilik, 2026-09-20 | koneksi putus → pekerjaan terulang dari awal |
| 2 | **Blueprint diperbarui pada commit yang sama** (`../BOSP-PROJECT-CANONICAL-PLAN.md`): **+1 baris Changelog (§10)**, perbarui status §3/§4/§7, dan segarkan blok `NEXT ACTION` bila berubah. | §9 aturan 11 | langkah dianggap **belum selesai** |
| 3 | **Sebelum menyentuh `server.js` / `public/app.js` — wajib:** `node docs/tests/tools/frozen-zone.js --check` → harus **ZONA BEKU UTUH**; `--role-audit` → harus **AUDIT ROLE LULUS** (0 hunk UI/filter tanpa gate admin). | §9 aturan 14 | kode terkunci bisa rusak tanpa terdeteksi |
| 4 | **Zona beku hanya dibuka kalau pemilik memintanya sendiri.** Menemukan cacat **bukan** izin memperbaikinya. | keputusan 18 | pelanggaran batas izin |
| 5 | **Jalur unduhan tidak boleh disentuh tanpa izin** (keputusan 70). Batas role: perubahan **performa** berlaku semua role; perubahan **UI/filter** hanya role admin. | §9 aturan 14 + keputusan 70 | unduhan sekolah rusak (pernah terjadi) |
| 6 | **Status wajib eksplisit** — hanya nilai resmi: `LOCKED`, `DONE 100%`, `IN PROGRESS`, `PENDING VERIFICATION`, `NOT STARTED`, `BLOCKED`. Dilarang "hampir selesai" / "sudah diperbaiki". **Test gagal ⇒ tidak boleh DONE.** | §9 aturan 9 & 12 | status palsu → pekerjaan ditagih ulang |
| 7 | **Setiap perubahan wajib ada buktinya** — commit, test, browser, atau verifikasi pemilik. | §9 aturan 2 | klaim tanpa bukti |
| 8 | **Setiap balasan sesudah mengerjakan sesuatu wajib memuat 3 hal:** (a) scope tahap selanjutnya, (b) keputusan yang belum diputuskan pemilik, (c) dokumen pegangan yang diperbarui. Tidak lengkap ⇒ balasan **dianggap belum selesai**. | §9 aturan 15 (= keputusan 39) | pemilik kehilangan jejak langkah berikutnya |
| 9 | **Jangan membuat dokumen status / audit / scope baru** — status → `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`; audit → `audit/AUDIT-GABUNGAN.md`; scope → `SCOPE-GABUNGAN-BOSP.md`. | §9 aturan 13 + §6.4 di bawah | dokumen saling bertabrakan |
| 10 | **Jangan menghapus bukti** (audit, workbook, screenshot, pasangan `*-down`/`*-up` yang identik). Artefak sementara → **Recycle Bin**, bukan hapus permanen. | §9 aturan 3 + §6.4 di bawah | jejak bukti hilang permanen |

### 6.3 Enam pelajaran tetap dari kasus nyata — jangan diulang

1. **Hipotesis bukan penyebab.** Jangan menyampaikan dugaan sebagai sebab; tunjukkan dulu kutipan galat / kode / bukti.
2. **"SELESAI" bukan "BERHASIL".** Skrip yang mencetak `SELESAI` padahal gagal itu **cacat desain** — setiap langkah wajib punya **gerbang yang memeriksa hasil nyata**.
3. **`--check` tidak mendeteksi pergeseran rentang** — `OK ≠ rentang benar`. Rentang basi hanya ketahuan saat `--init` menolak.
4. **Jangan mewariskan bendera gerbang tanpa mengujinya ulang** (bendera `--role-audit` EPERM sempat diwariskan berhari-hari padahal sudah tidak berlaku).
5. **Sebut isi tangkapan layar, bukan "gambar itu".** Rujukan yang kabur memaksa pemilik bertanya berulang.
6. **Perubahan di repo lokal ≠ terpasang di server.** Wajib unggah, buktikan hash cocok, lalu ukur ulang dari luar.

> Sumber keenamnya: Changelog `../BOSP-PROJECT-CANONICAL-PLAN.md` tanggal **2026-09-20**.

### 6.4 Aturan penyimpanan (11 butir)

1. **Jangan membuat dokumen status baru.** Status hidup di `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`.
2. **Audit baru → `audit/AUDIT-GABUNGAN.md`.** Bukan berkas baru.
3. **Scope baru → `SCOPE-GABUNGAN-BOSP.md`.** Bukan berkas baru.
4. Analisa/kontrak/checklist mandiri (bukan audit, bukan scope) → `analysis/`.
5. Fixture, screenshot, JSON probe, skrip test → `tests/`.
6. Aset yang dibaca runtime tetap di `sample/`, `template/`, `Contoh File Pdf/`, `public/`, atau folder sumber terkait.
7. Artefak sementara, log, skrip debug sekali pakai, dan screenshot duplikat → **Recycle Bin**, bukan hapus permanen.
8. Setiap perubahan yang sudah dikerjakan wajib memperbarui status di `../BOSP-PROJECT-CANONICAL-PLAN.md` pada commit yang sama.
9. **Dokumen yang sudah tidak berlaku dipindahkan ke `arsip/`** — jangan dibiarkan di halaman depan, dan jangan dihapus selama isinya belum ada di kanal resmi.
10. **Tautan di dalam `docs/` harus relatif terhadap folder dokumen itu sendiri** (mis. `audit/AUDIT-GABUNGAN.md`, bukan `docs/audit/AUDIT-GABUNGAN.md`), dan ke berkas root memakai `../`. Ini pernah membuat seluruh tautan dokumen pintu masuk rusak.
11. **Label status hanya memakai nilai resmi** (`LOCKED`, `DONE 100%`, `IN PROGRESS`, `PENDING VERIFICATION`, `NOT STARTED`, `BLOCKED`). Pada dokumen bertanggal lama, label aktif wajib diberi penanda **arsip** supaya tidak terbaca sebagai pekerjaan yang sedang berjalan.

---

## 7. Kenapa strukturnya begini (2026-09-16)

Sebelum dirapikan, `docs/` berisi 23 berkas di halaman depan dan tiga dokumen saling mengklaim sebagai pintu masuk — `RANGKUMAN-SCOPE` / `RANGKUMAN-AUDIT` / `RANGKUMAN-RENCANA-KERJA-BERTAHAP` di satu sisi, dan `../BOSP-PROJECT-CANONICAL-PLAN.md` di sisi lain — sementara `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` sudah menjadi dokumen tunggal sejak commit `34395ff`. Akibatnya pembaca baru tersesat dan angka *"masih terbuka"* dari indeks lama terbaca sebagai pekerjaan.

Yang dikerjakan: **17 dokumen historis dipindahkan ke `arsip/`**, dan peta ini dijadikan **satu-satunya pintu masuk**. Tidak ada isi dokumen yang dihapus.
