# Dokumentasi Project BOSP

> **Dirapikan 2026-09-16.** Halaman depan `docs/` sekarang **6 berkas** (sebelumnya 23). Semua dokumen historis **dipindahkan** ke `arsip/` — tidak ada yang dihapus, jadi jejak buktinya masih utuh.

---

## 1. Chat/akun baru? Buka SATU berkas ini saja

**`DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md`** — **DOKUMEN TUNGGAL BOSP**.

Strukturnya A–H: **A** keputusan yang masih berlaku · **B** yang masih hidup (siap dikerjakan / izin menyusul saat dikerjakan / butuh akun / arsip) · **C** kontradiksi antar-dokumen · **D** butir yang menunggu keputusan pemilik — **✅ kini nol baris (2026-09-18)** · **E** urutan kerja · **F** dokumen yang aman diabaikan · **G–H** lampiran.

**Tidak ada satu kalimat pun di dokumen itu yang menyuruhmu membuka berkas lain untuk memutuskan.** Kalau kamu merasa harus mencari ke tempat lain, itu cacat dokumen — laporkan, jangan ikuti.

---

## 2. Tiga kanal resmi — hanya ini yang boleh ditambahi isi baru

| Kanal | Isi | Aturan |
|---|---|---|
| `DAFTAR-BUTUH-KEPUTUSAN-2026-09-12.md` | Keputusan, status, kontradiksi, urutan kerja | **Ini dokumen tunggal untuk membaca & memutuskan** |
| `SCOPE-GABUNGAN-BOSP.md` | Seluruh scope jadi satu (konsep/arsitektur + perbaikan/performa/pager) | Scope baru **ditambahkan sebagai bagian baru di sini**, bukan berkas baru |
| `audit/AUDIT-GABUNGAN.md` | Seluruh riwayat audit jadi satu (kronologis, isi apa adanya) | Audit baru **ditambahkan di sini**, bukan berkas baru |

Dokumen teknis di root project: `../BOSP-PROJECT-CANONICAL-PLAN.md` (roadmap/status per tahap) dan `../README.md` (pengantar teknis + cara menjalankan).

---

## 3. Dokumen pendukung yang masih aktif

| Dokumen | Isi |
|---|---|
| `CHECKLIST-RILIS.md` | Daftar periksa kesiapan rilis — seluruhnya bagian STEP 9 |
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
- ⚠️ Penyedia yang **sudah dipilih**: **Biznet Gio NEO Lite `SS 2.2`** — ringkasannya di `SCOPE-GABUNGAN-BOSP.md` Bagian **S.4b** dan **S.4c**. Angka di berkas arsip ini masih ada yang memakai asumsi lama (*"5 bulan menganggur"*) — **jangan dikutip**; yang berlaku **selalu hidup**.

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

## 6. Aturan penyimpanan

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
