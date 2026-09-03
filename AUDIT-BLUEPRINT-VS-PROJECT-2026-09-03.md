# AUDIT BLUEPRINT VS KONDISI PROJECT — 2026-09-03

> Audit read-only: membandingkan `BOSP-PROJECT-CANONICAL-PLAN.md` dengan kondisi aktual project `D:\tes`, mengaudit seluruh file/dokumen, dan mencatat kejanggalan. **Tidak ada perubahan kode/file yang dilakukan selama audit ini.**

| Field | Nilai |
|---|---|
| Tanggal audit | 2026-09-03 |
| Mode | Read-only (tidak ada write/commit) |
| HEAD aktual | `72019fd Build school rekap dashboard charts` (2026-09-03 19:33 +0700) |
| Jumlah commit repo | 115 |
| Branch | `master` |
| Dokumen acuan | `BOSP-PROJECT-CANONICAL-PLAN.md` (450 baris) |
| Auditee | Seluruh file & dokumen project (root, `public/`, `lib/`, `scripts/`, `sample/`, `step3/`, `shots/`, `audit/`, `verification-popup-period/`, `supabase/`, dll.) |

---

## 0. RINGKASAN EKSEKUTIF

1. **Blueprint tertinggal 8 commit dari kondisi aktual** — kontrol dokumen menulis HEAD `52586b9`, padahal HEAD aktual `72019fd`.
2. **Blueprint kontradiktif secara internal soal STEP 6** — Tabel 3.1/3.2 masih menulis Grafik `NOT STARTED`, sementara bagian Roadmap STEP 6 (baris 291-301), bagian BLOCKED (baris 357), dan NEXT ACTION (baris 361) menulis STEP 6 `DONE 100%` / lanjut STEP 7.
3. **Klaim STEP 6 `DONE 100%` premature** — status itu ditulis sendiri pada commit `72019fd` (commit yang sama dengan kode chart-nya), **tanpa user verification tercatat** di Lock History, dan bertentangan dengan pernyataan user bahwa hasil STEP 6 **belum sesuai reference**.
4. **Bukti tidak terversi** — screenshot bukti STEP 6 (`step3/s6d_*.png`) berada di folder untracked, tidak pernah di-commit.
5. **Rantai dokumen status lama hilang dari disk** — `PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, `STATUS-COMPARE-2026-09-01.md` dirujuk banyak dokumen (termasuk README) tetapi **tidak ada** di workspace.
6. **Banyak artefak eksplorasi di root tidak terdokumentasi** (js/json audit, screenshots, log) — sebagian di-ignore `.gitignore`, sebagian untracked.

---

## 1. TEMUAN A — Kontrol blueprint vs git aktual

### A1. HEAD dan milestone basi

| Field di blueprint (baris) | Klaim blueprint | Kondisi aktual |
|---|---|---|
| Latest committed HEAD (L19) | `52586b9 Fix ARKAS year gate and preserve source fund` | `72019fd Build school rekap dashboard charts` |
| Previous milestone (L20) | `11064ca Summarize regional history and manual search` | Milestone sebelum HEAD = `6257091 Close role filter matrix milestone` |
| Last update (L21) | 2026-09-03 | tanggal benar, tapi isi kontrol tidak diperbarui |

8 commit antara `52586b9` dan HEAD (urut tua → baru):

```text
e92e20f Verify role filters and align canonical blueprint
e4fe57f Harden Super Admin regional filters
2c3e5c2 Fix regional search reset state
ebaa8ee Record Super Admin search reset verification
489eb54 Fix rekap auto-scroll and reset UX
c0d298b Record Admin Kabupaten audit results
6257091 Close role filter matrix milestone
72019fd Build school rekap dashboard charts
```

### A2. Evidence register dan changelog tidak lengkap

- Evidence register commits (L371-376) hanya memuat 4 commit: `a1bffca`, `95a0630`, `11064ca`, `52586b9`.
- Changelog (L442-449) memuat `c0d298b` (STEP 3) tetapi **tidak memuat** `6257091` dan `72019fd`.
- Akibatnya dua commit milestone terbaru (penutupan role matrix dan pembangunan grafik sekolah) **tidak tercatat sama sekali** di blueprint → melanggar Aturan Dokumentasi No. 1 & 2 (L429-430): setiap perubahan source/UI wajib memperbarui blueprint dan menyebut bukti.
- `git log` file blueprint: bagian STEP 6 `DONE 100%` + bukti `step3/s6d_*.png` **baru ditambahkan pada commit `72019fd` itu sendiri** (`git log -S "s6d_semester_design"`), artinya blueprint diperbarui sebagian di commit yang sama, tetapi kontrol, tabel 3.2, dan changelog-nya dilewatkan.

### A3. Working tree

- Tidak ada modifikasi file tracked (`git status` bersih untuk tracked).
- Banyak file/folder untracked (lihat Temuan E).
- Log `bosp-auth*.log` dan banyak artefak lain di-ignore `.gitignore` (lihat E3).

---

## 2. TEMUAN B — Kontradiksi internal blueprint soal STEP 6

| Lokasi (baris) | Isi | Konflik dengan |
|---|---|---|
| L125 (Tabel 3.1) | "Tahap PENDING/NOT STARTED: 3+ — **Grafik**, tema gelap, release/security" | STEP 6 roadmap L293 `DONE 100%` |
| L139 (Tabel 3.2 STEP 6) | "Grafik akun sekolah — ⏳ **NOT STARTED**" | STEP 6 roadmap L293 |
| L194 (sisa sprint) | "Regression/E2E penuh ... chart ..." | tidak konflik, tetapi menyiratkan chart belum selesai diuji |
| L195 (sisa sprint) | "STEP 3 role matrix sudah ditutup; **lanjutkan ke STEP 6** sesuai roadmap" | STEP 6 sudah ditulis `DONE 100%` |
| L357 (BLOCKED) | "STEP 3 role matrix **dan STEP 6 grafik akun sekolah** sudah ditutup DONE 100%" | L139 `NOT STARTED` |
| L359-365 (NEXT ACTION) | "1. **Lanjutkan STEP 7** tema gelap" | L139 `NOT STARTED` untuk STEP 6 (tidak mungkin lompat ke STEP 7 bila STEP 6 belum mulai); juga bertentangan dengan permintaan user untuk menyelesaikan STEP 6 dulu |

Pola umum: **bagian Roadmap/aksi (L291-365) diperbarui, tetapi bagian Dashboard status (L115-141) dan changelog tidak** — kemungkinan besar akibat update blueprint parsial pada commit `72019fd` tanpa membaca ulang seluruh dokumen (melanggar aturan L438: baca Current Phase + Status per tahap + NEXT ACTION sebelum task baru).

Catatan minor: label fase saat ini "PHASE 8 — Close metadata..." (L148) tidak selaras dengan penomoran STEP 0-9 (STEP 8 = regression, STEP 5 = metadata/sumber dana). Naming fase vs step perlu disinkronkan.

---

## 3. TEMUAN C — STEP 6 grafik sekolah: klaim vs realitas

### C1. Yang terverifikasi ADA di kode (konsisten dengan sebagian klaim)

- Fungsi `renderSchoolRekapChart()` di `public/app.js` L2500-2596; dipanggil di L2078 setelah `renderSheetView`.
- Gate tampil (L2502-2506): hanya role `USER`/`SEKOLAH` DAN sheet target `REKAP TRIWULAN` (label UI **REKAP SEMESTER**, lihat L559: `rekap: { sheet: 'REKAP TRIWULAN', title: 'REKAP SEMESTER' }`) atau `REKAP BELANJA`. → sesuai klaim "hanya akun sekolah & 2 tab".
- Komponen: 5 metric cards (L2542-2548: JUMLAH SALUR, TOTAL BELANJA, SISA DANA, PERSENTASE SERAPAN, SISA DI BANK), panel `RINCIAN BELANJA` donut conic-gradient + legend (L2565-2579), `PERBANDINGAN DANA` bar (L2581-2586), `TREND PENYALURAN & BELANJA` (L2588-2593). → sesuai deskripsi L296.
- CSS pendukung di `public/style.css` L824-854 (`.school-rekap-dashboard`, `.school-metric-grid`, `.school-donut-*`, `.school-compare-*`, `.school-trend-*`).
- Nama sheet internal `REKAP TRIWULAN` memang dipakai engine/server (server.js L74-75, L2175-2182), sedangkan UI menampilkan label `REKAP SEMESTER` (index.html L310). Bukan kejanggalan fungsi, tetapi **harus dipastikan konsisten saat rework** karena reference menyebut "REKAP SEMESTER".

### C2. Yang TIDAK mendukung klaim `DONE 100%`

1. **Tidak ada user verification** untuk grafik di Lock History (L199-210 hanya mencatat verifikasi user untuk ringkasan/pencarian admin dan sumber dana). Aturan anti-klaim L35: tanpa browser/live/user acceptance, status maksimal `PENDING VERIFICATION`.
2. **User menyatakan (2026-09-03, setelah HEAD) hasil STEP 6 belum sama dengan reference** — ini membatalkan klaim "Desain mengikuti referensi" (L296).
3. **Bukti screenshot tidak terversi**: `step3/` adalah folder untracked. Klaim bukti L301 (`step3/s6d_semester_design.png`, `step3/s6d_belanja_design.png`, `step3/s6d_mobile375.png`) hanya ada di disk.
4. **Dua generasi screenshot grafik** ada di `step3/` tanpa penjelasan mana yang final:
   - Generasi lama: `s6_header_school.png`, `s6b_semester_chart.png`, `s6b_mobile375.png`, `s6_mobile_375_belanja.png`, `s6_rekap_belanja_chart_zero.png`, `s6c_login_wall.png`.
   - Generasi baru (diklaim): `s6d_semester_design.png`, `s6d_belanja_design.png`, `s6d_mobile375.png`.
   - Tidak ada dokumen yang menjelaskan perbedaan/iterasi s6 → s6d.
5. **Perbandingan piksel reference vs implementasi tidak dapat dilakukan otomatis di sesi ini** (image analysis untuk file lokal tidak tersedia). Reference `sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png` ADA di disk dan harus diverifikasi visual oleh user/browser saat rework.

### C3. Catatan teknis untuk dicek saat rework STEP 6

- **Potensi nilai duplikat**: pada jalur REKAP BELANJA (`semester=false`), `totalBelanja` membaca kolom `J` (L2529) dan `sisa` juga membaca kolom `J` (L2530) → kartu SISA DANA bisa sama persis dengan TOTAL BELANJA. Untuk jalur semester, `sisa` = `M`, `totalBelanja` = `L` (tidak bermasalah). **Harus diverifikasi terhadap struktur tabel REKAP BELANJA aktual** sebelum dianggap benar.
- Kolom lain jalur REKAP BELANJA: `bank` membaca `Q` (L2531) — perlu cek silang dengan struktur sheet.
- Ikon kartu memakai karakter unicode geometri (`▣ ▰ ◔ ♜`) — perlu cek apakah sesuai gaya reference.
- `pct` = totalBelanja/salur (L2534); pastikan definisi "persentase serapan" sesuai reference.

**Rekomendasi status**: STEP 6 harus diturunkan menjadi 🟡 `IN PROGRESS` / 🟠 `PENDING VERIFICATION` dan dikerjakan ulang terhadap reference sampai user menyatakan cocok — bukan lanjut STEP 7.

---

## 4. TEMUAN D — Dokumen rujukan hilang / basi

### D1. File yang dirujuk tetapi TIDAK ADA di disk (diverifikasi glob)

| File rujukan | Disorot di | Catatan |
|---|---|---|
| `PROJECT-STATUS-AKTUAL.md` | README.md:32; AUDIT-SINKRON-2026-09-01.md; AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md | Tidak ada |
| `HANDOVER.md` | README.md:32; AUDIT-SINKRON; AUDIT-SHARE-CHAT | Tidak ada |
| `STATUS-COMPARE-2026-09-01.md` | AUDIT-SINKRON:11,86-87,149; AUDIT-SHARE-CHAT | AUDIT-SINKRON:148 mengklaim sudah di-commit, tapi tidak ada di disk |
| `Kondisi aplikasi sekarang.txt` | AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md:9 | Tidak ada |
| `ANALISIS-RILIS-STATUS-TERKINI.md` | AUDIT-WORKBOOK-VS-ADMIN-KECAMATAN.md:9 | Tidak ada |
| Screenshot referensi lama `sample/ref/*.png` (mis. `1. REFERENCE BUAT TAB BKU.png`, `REKAP BELANJA.png`, `REKAP TRIWULAN.png`, `STPJM.png`, 7 screenshot di ui-design-spec) | sample/ref/ui-design-spec.md, ui-diff-report.md, audit-report.md | Tidak ada — hanya tersisa ikon/logo, `REFERENCE SUSUNAN CARD UNTUK VERIFIKASI.png`, dan `rencana perubahan UI/` |

→ Banyak dokumen audit lama tidak dapat direproduksi penuh karena bahan bakunya hilang; yang tersisa hanya ringkasannya dalam .md.

### D2. README basi

- README.md:22 merujuk HEAD `78e8082` (commit ada di history, tetapi sudah 37+ commit di belakang) dan L32 menyuruh membaca `PROJECT-STATUS-AKTUAL.md`/`HANDOVER.md` yang tidak ada.
- README memakai kerangka "Fase 3A-6" sedangkan blueprint memakai "STEP 0-9" → dua bahasa perencanaan berbeda tanpa peta padanan.
- README.md:26-30 menyatakan golden formal "belum final" sementara L22 menyebut "Golden Test formal juga PASS" — ketegangan internal (dijelaskan GOLDEN-TEST-BASELINE: Opsi B baseline 2026 PASS, bukan pasangan workbook 2025).

### D3. Ketidakrapian dokumen lain

- `GOLDEN-TEST-BASELINE-2026-08-28.md`: nama file bertanggal 08-28, isi L3 "Tanggal baseline: 2026-08-30".
- `sample/ref/ui-diff-report.md:121-125`: baseline REKAP BELANJA **tidak valid** (file referensi ternyata duplikat screenshot REKAP TRIWULAN) — belum ada baseline yang sah untuk tab ini.

---

## 5. TEMUAN E — Inventori file project

### E1. Struktur inti (tracked, sehat)

`server.js`, `public/` (app.js ~3223 baris, index.html, style.css), `lib/` (parser, supabase adapter, kontrak), `scripts/` (test & utility), `supabase/` (migration SQL + README), `template/`, `package.json` (42 skrip npm test/verify), `start.bat`. Semua test yang diklaim blueprint (L382-391) memang terdaftar di package.json: `test-source-fund`, `test-history-summary`, `test-history-cross-tab`, `test-stage1-regional-editor`, `test-stage1-ro-aggregate`, `test-regional-scope`, `test-regional-upload`, `verify-regional-empty`, `server.js syntax`, `public/app.js syntax`.

### E2. Artefak eksplorasi di root (untracked / tidak terdokumentasi)

- Skrip/jsone audit ad-hoc: `admin_extra.js/.json`, `audit_arkas_detail.js`, `audit_arkas_tabs.js`, `audit_school1_detail.json`, `audit_school1_tabs.json`, `audit_school2_detail.json`, `audit_school2_tabs.json`, `baseA_amounts.js/.json`, `kab_audit.js/.json`, `nonzero_scan.js`, `nonzero_school2.json`, `walk_no_history.js`, `walk_school2.json`, `walkA_school1.js/.json`.
- Folder evidence/eksplorasi: `audit/`, `step3/`, `shots/` (sebagian), `verification-popup-period/`, `backup/` (ignored), `golden/`, `temp/`, `_private/` (ignored, berisi credential sementara), `Contoh File Pdf/` (98 PDF sampel).
- Dokumen audit terbaru yang BELUM di-commit: `AUDIT-E2E-ROLE-HANDOVER-2026-09-02.md`, `AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md`, `AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md`.
- Workbook `1. REKAPAN Kertas Kerja 2025 Semester I SDN KEC. PURWADADI.xlsx` dan `Akun Admin.xlsx` untracked/ignored.

**Kesesuaian aturan blueprint L432**: artefak eksplorasi belum di-commit (aman), tetapi keberadaannya tidak dicatat di mana pun; dokumen audit terbaru (02 Sep) sebaiknya segera di-commit atau dipindah ke arsip agar tidak hilang.

### E3. Kebijakan `.gitignore` (relevan)

Meng-ignore: `.env*`, `node_modules/`, `*.log`, `/template/current.xlsx`, `/backup/`, `/sample/*.xlsx`, `/supabase/.env`, `/_private/`, `/Akun Admin.xlsx`, `/*.png`, `/*.jpg`, `audit-*.json`, `*-result.json`, dll. → screenshot/artefak di root memang sengaja tidak terversi; folder `step3/` **tidak** di-ignore (tetap untracked karena belum pernah `git add`).

---

## 6. TEMUAN F — Konflik klaim antar dokumen audit lama

| Isu | Dokumen A | Dokumen B | Keterangan |
|---|---|---|---|
| `test-bank-recap-propagation` | AUDIT-SINKRON-2026-09-01.md:54 → PASS | AUDIT-SHARE-CHAT-VS-PROJECT-2026-09-02.md:88-90 → FAIL (assert literal `rekap_edits` vs kode `rawRekapEdits`) | Dua hasil beda tanggal; perlu cek kondisi saat ini |
| REKAP SEMESTER (grup sama) | WEB-AUDIT-SEKOLAH-2026-09-01: Selisih 0 / VALID / Bank 6.903.636 | WEB-AUDIT-2026-09-01 (Kecamatan): keterangan `SELISIH`, Bank 0 | AUDIT-SINKRON menutup sebagai "bukan bug dataset terbaru"; commit `13a1341` kemudian mengubah engine BA/SPTJM mengikuti rekap |
| Jejak HEAD dokumen status | AUDIT-SINKRON (01 Sep): `78e8082` clean | AUDIT-SHARE-CHAT (02 Sep): `7bceca3` + tree kotor; README basi | Rantai: `78e8082` → ... → `7bceca3` → ... → `72019fd` (HEAD) |
| Golden test | README:22 "Golden formal PASS" | README:26 "belum final" | Dijelaskan GOLDEN-TEST-BASELINE (Opsi B, baseline 2026) |
| Tanggal baseline golden | nama file 08-28 | isi 08-30 | minor |
| Data Sidamekar → Kabupaten | audit lama: "tidak diterima" | AUDIT-E2E-ROLE-HANDOVER-2026-09-02:46-53 → **ditarik kembali** (ditemukan via filter `purwadadi`) | koreksi resmi sudah dicatat |
| Referensi REKAP BELANJA | ui-diff-report:121-125 → baseline tidak valid (duplikat TRIWULAN) | — | belum ada pengganti |

Tidak ditemukan kontradiksi antar dokumen soal STEP 6 grafik karena tidak ada dokumen audit grafik selain blueprint itu sendiri (tidak ada file audit terpisah untuk s6/s6d).

---

## 7. KESIMPULAN & REKOMENDASI (urutan kerja sebelum lanjut STEP 6)

1. **Perbaiki blueprint dulu** (satu commit terpisah):
   - Kontrol: HEAD → `72019fd`, previous milestone → `6257091`.
   - Tabel 3.1/3.2: STEP 6 → 🟡 IN PROGRESS (bukan DONE, bukan NOT STARTED); sesuaikan NEXT ACTION → "Rework STEP 6 terhadap reference", hapus "lanjut STEP 7".
   - Tambahkan changelog + evidence register untuk `6257091` dan `72019fd` serta keputusan audit ini.
2. **Bandingkan visual reference** (`sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png`) dengan implementasi (perlu verifikasi mata user/browser — sesi ini tidak dapat memproses gambar).
3. **Rework STEP 6** sampai cocok dengan reference, periksa juga: pemetaan kolom SISA vs TOTAL BELANJA (app.js L2529-2530), ikon kartu, konsistensi label REKAP SEMESTER vs sheet REKAP TRIWULAN.
4. Setelah cocok: jalankan syntax + contract test terkait, **screenshot baru**, minta **user verification**, baru ubah status blueprint menjadi DONE + commit bukti.
5. **Rapikan dokumentasi**: commit dokumen audit 02 Sep yang belum masuk git; buat ulang atau hapus referensi ke `PROJECT-STATUS-AKTUAL.md`/`HANDOVER.md`/`STATUS-COMPARE` yang tidak ada; perbarui README (HEAD, fase vs step).
6. Setelah STEP 6 benar-benar terversi + tervalidasi, baru lanjut STEP 7 (tema gelap) sesuai reference `THEMA GELAP UNTUK SEMUA TAB.png`.

---

## 8. BUKTI UTAMA (lokasi)

- Blueprint: `BOSP-PROJECT-CANONICAL-PLAN.md` L19-21, L115-141, L148-196, L199-210, L291-301, L357-365, L371-391, L442-449.
- Kode chart: `public/app.js` L2500-2596 (render), L2078 (pemicu), L559-561 (label modul); CSS `public/style.css` L824-854.
- Git: HEAD `72019fd`; `git log -S "s6d_semester_design"` → `72019fd`; 8 commit gap `52586b9..72019fd`; total 115 commit.
- Reference visual STEP 6: `sample/ref/rencana perubahan UI/GRAFIK REKAP SEMESTER DAN REKAP BELANJA untuk akun sekolah.png` (ada).
- Bukti screenshot: `step3/s6d_*.png` (diklaim), `step3/s6b_*.png` & `s6_*.png` (generasi lama) — semua untracked.
