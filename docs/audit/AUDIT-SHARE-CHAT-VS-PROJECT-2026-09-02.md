# Laporan Audit — Riwayat Chat Share vs Project `D:\tes`

> Tanggal audit: 2026-09-02
> Sumber chat: https://www.accio.com/work/share/XdfP9PbH0Awk
> Mode: read-only + test lokal. Tidak ada perubahan source, database, atau deployment.
> Acuan kondisi aktual: `git log/status` pada `D:\tes`, pembacaan kode (`lib/parser.js`, `lib/engine.js`, `server.js`, `public/app.js`), dan eksekusi parser terhadap `sample/BKU KORANJI.pdf` + baterai test lokal.

---

## 1. Ringkasan kondisi project aktual

| Item | Kondisi |
|---|---|
| Branch / HEAD | `master` @ `7bceca3` (2026-09-02 11:40 +0700) — **2 commit dari chat sudah masuk** |
| Commit chat yang ada di log | `13a1341` fix: sync BA and SPTJM balances with recap; `7bceca3` fix: lock BA period sentence to active period |
| Working tree | **KOTOR — belum di-commit**: `lib/parser.js` (+12/−1, fix baris saldo) dan `public/app.js` (+1/−1, kirim `adminPeriod` saat stage-payload) |
| Status docs (PROJECT-STATUS-AKTUAL, HANDOVER, STATUS-COMPARE, README) | Terakhir diperbarui 2026-09-01 12:38, menyebut HEAD `78e8082` → **belum memuat 2 commit hari ini + perubahan yang belum di-commit** |
| Bukti audit chat tersimpan | `docs/tests/evidence/audit/01-folder-riwayat.png`, `docs/tests/evidence/audit/02-ba-rekon-after-refresh.png` (2026-09-02 12:11–12:16) |

Kesimpulan awal: **riwayat chat itu nyata dan sinkron dengan repo ini.** Titik putus di chat (fix parser KORANJI + periode otomatis sebelum Sinkron "belum tuntas karena quota habis") persis terlihat di working tree: kedua perubahan ada di file tetapi **belum diverifikasi dan belum di-commit**.

---

## 2. Yang SUDAH BERES (terverifikasi)

### 2.1 Commit dari chat — terkonfirmasi di kode
- `13a1341` — BA REKON & SPTJM ikut REKAP SEMESTER:
  - `lib/engine.js`: `BA REKON` baris 24/25 kolom F = `rtO`/`rtP` (Sisa Kas Tunai / Sisa di Bank), baris 16 kolom I = `rtH`; `SPTJM` baris 22/23 kolom F = `rtO`/`rtP`. Terbaca di kode (sekitar baris 396–397 dan 516–517).
- `7bceca3` — kalimat periode BA dikunci otomatis, prefix tetap bisa diedit:
  - `lib/engine.js`: prefix diambil dari `documentEdits['BA REKON!A5']` dipotong di `Kabupaten Subang telah melakukan Rekonsiliasi`, lalu suffix `docPi.baNarrativePeriod` ditambahkan otomatis (baris ±402–410). Teks `Triwulan I Tahun 2025` lama tidak bisa ikut tersimpan lagi.
- `a73c724` (sebelumnya) — engine periode juga dipakai dokumen regional Admin: payload dokumen admin memakai `adminPeriod: regionalActivePeriod` dari DB (`server.js` ±1955/1985/2020).

### 2.2 Test lokal yang saya jalankan hari ini
Sebanyak **25 script PASS**, 1 script FAIL (lihat §4.1), syntax `server.js`, `public/app.js`, `lib/parser.js`, `lib/engine.js`, `lib/supabase.js` semua PASS. Test yang disebut PASS di chat juga PASS di sini:

```text
test-document-metadata  PASS
test-phase3a-model      PASS
test-period-resolver    PASS
test-golden             PASS
```

### 2.3 Akun sekolah pertama (audit di chat) — konsisten
Folder riwayat BHP+BKU & ARKAS, semua modul terbuka, konsistensi tunai/bank (`Rp. 0` / `Rp. 6.903.636`), persistence setelah refresh — semua PASS sesuai catatan chat. Screenshot bukti tersimpan di `docs/tests/evidence/audit/`.

### 2.4 Bug KORANJI #1 — terbukti nyata, akar masalah sesuai klaim chat
Saya parse `sample/BKU KORANJI.pdf` (544 baris, SD NEGERI KORANJI, NPSN 20232932) dengan parser **HEAD** vs **working-tree**:

| Ukuran | HEAD (committed) | Working-tree (fix belum commit) |
|---|---|---|
| `Saldo Bank Bulan Januari 2026` | penerimaan **70.775.000** (salah) | penerimaan kosong, saldo 70.775.000 (benar) |
| `Saldo Bank Bulan Februari s.d. Mei 2026` | penerimaan 70.775.000 / 67.186.000 / 43.965.800 / 38.542.800 (salah) | penerimaan kosong (benar) |
| `totalPenerimaan` engine | **365.429.237** (terinflasi) | **74.184.637** (wajar) |
| `jmlSalur` | 70.775.000 | 70.775.000 |

→ Klaim chat benar: parser membaca baris `Saldo …` bulanan sebagai penerimaan dan menggandakan angka; fix di working tree sudah menghilangkan duplikasi itu.

---

## 3. Yang BELUM beres (titik putus chat masih terbuka)

### 3.1 Fix parser KORANJI — belum tuntas (belum commit/test/validasi)
- Perubahan ada di `lib/parser.js` tapi **belum di-commit** dan **belum ada regression test baru** yang mengunci perilaku ini.
- Temuan tambahan saat verifikasi: **pemilihan saldo awal engine belum robust**.
  - Engine memakai baris saldo **pertama di file** sebagai saldo awal (`saldoFirst`). PDF KORANJI memuat baris `Saldo Bank/Tunai Bulan Desember 2025` (saldo 0, tanggal 01-01-2026) di awal, sehingga rekomputasi offline menghasilkan `saldoAwal = 0` — padahal angka UI di audit chat adalah `Saldo Awal 70.775.000` (dari payload yang baris saldo pembukanya Januari 2026).
  - Artinya hasil engine **peka terhadap urutan/filter baris saldo**. Setelah fix di-commit, wajib ada test yang memastikan baris saldo di luar periode aktif (mis. "Bulan Desember 2025") tidak menimpa saldo awal periode aktif, dan hasil recompute == angka yang tampil di REKAP.

### 3.2 Teks periode otomatis SEBELUM Sinkron — fix tidak lengkap / inert
- Perubahan `public/app.js` (belum commit) mengirim `adminPeriod` ke `/api/stage-payload` (`app.js` baris ±1350; variabel `state.activeAdminPeriod` valid ada di frontend).
- **Tetapi handler `/api/stage-payload` di `server.js` (baris 1681–1695) tidak menyimpan `body.adminPeriod`** — payload staging yang dibangun di baris 16890 tidak memuat `adminPeriod`.
- Jalur yang benar-benar menyuntik periode aktif untuk dokumen sekolah ada di `server.js` ±1934–1937, dan itu **hanya untuk sheet regional single-school saat Supabase terkonfigurasi** — bukan jaminan untuk semua jalur tampilan sebelum Sinkron.
- Kesimpulan: perubahan app.js saja **tidak menyelesaikan** "teks periode otomatis langsung aktif setelah upload, sebelum klik Sinkron". Perlu backend ikut menyimpan `adminPeriod` pada stage/sync payload (dan/atau render selalu memakai `activePeriodForSchool` untuk dokumen sekolah), lalu test + commit.

### 3.3 LAM BA REKON tidak konsisten dengan REKAP/BA/SPTJM — belum ada keputusan
- `LAM BA REKON` diisi dari agregat `byKode` (kode rekening pada baris BKU), sedangkan REKAP/BA REKON/SPTJM memakai belanja "koreksi akuntansi": `totalBelanja = max(terklasifikasi, saldoAwal + jmlSalur − saldoAkhir)`, dan selisihnya dibuang ke kolom Barjas.
- Pada KORANJI: belanja terklasifikasi = BBJ 41.171.382 + BMM 3.660.000 + BMA 14.826.800 = 59.658.182 → ini yang muncul di LAM; REKAP/BA menampilkan 130.433.182 (111.946.382 BBJ). Selisih ~70.775.000 berasal dari baris tanpa/berbeda kode yang "dinaikkan" ke BBJ oleh engine.
- Perlu keputusan: LAM ikut engine yang sama (agar satu sumber angka), atau status bisnis LAM memang berbeda dan didokumentasikan. Chat menandainya PARTIAL/BLOCKER — masih berlaku.

### 3.4 Item chat lain yang belum tuntas
- Akun sekolah kedua (KORANJI) **belum dinyatakan 100% lulus**; validasi ulang di browser setelah fix di-commit belum dilakukan.
- Audit Admin Kecamatan dan Admin Kabupaten (tahap lanjutan di chat) **belum dijalankan**.
- Gate 5–7 (Staging / Soft Launch / Production) di chat memang belum disimpulkan — konsisten dengan dokumen status (masih OPEN), begitu juga backup/restore drill, RLS/akses silang, dan session persistence formal.

---

## 4. Kejanggalan / anomali yang ditemukan

### 4.1 Satu test di repo GAGAL: `test-bank-recap-propagation` (npm run test-bank-recap)
- Error: `AssertionError: server must accept rekap edits from sync payload`.
- Penyebab: **test statis yang mencocokkan string literal lama**. Test mengharuskan `server.js` memuat persis `rekap_edits: body.rekapEdits`, tetapi kode sudah di-refactor menjadi `rawRekapEdits` (`server.js` baris 1710: `const rawRekapEdits = body.rekapEdits && …`) dengan **semantik sama** (sync-payload tetap membaca `body.rekapEdits` → `metadata.rekap_edits`).
- Dampak fungsional: tidak ada. Dampak repo: suite tidak hijau; test perlu diperbarui ke pola baru atau dihapus. Asersi lain di test yang sama (baris 19–20 terhadap `public/app.js`) sudah cocok dengan kode.

### 4.2 Dokumen status tidak sinkron dengan HEAD aktual
- `PROJECT-STATUS-AKTUAL.md`, `HANDOVER.md`, `STATUS-COMPARE-2026-09-01.md`, `README.md` (terakhir 2026-09-01) menyatakan HEAD `78e8082` dan "tracked clean". Aktual: HEAD `7bceca3` + working tree kotor (`lib/parser.js`, `public/app.js`).
- Dokumen juga mencantumkan daftar test baseline PASS tanpa menyertakan `test-bank-recap` yang sekarang merah.

### 4.3 Dokumen audit lama sudah kedaluwarsa oleh commit hari ini
- `AUDIT-JALUR-PERIODE-ADMIN-2026-09-01.md` (1 Sep 20:39) menyimpulkan jalur teks periode admin "belum tersambung untuk dokumen dan belum bisa Triwulan". Sebagian besar kesimpulan itu sudah diatasi oleh `a73c724` + `13a1341` + `7bceca3` (2 Sep). Dokumen bersejarah, belum diperbarui.
- `WEB-AUDIT-*.md` (1 Sep) & screenshot `audit_*.png`/`audit_s_*.png` adalah bukti audit kemarin (SD SIDAMEKAR dkk) — tetap valid sebagai histori, bukan status hari ini.

### 4.4 Catatan kecil non-material
- Zona waktu: label jam di chat share (mis. commit "00:40") berbeda dari jam commit git (`7bceca3` 11:40 +0700). Tidak memengaruhi isi — kemungkinan beda rendering zona waktu share.
- Angka REKAP di UI (Saldo Awal 70.775.000, Bank 11.116.818) sebagian berasal dari metadata persisten `rekap_edits` (kolom O/P) — bukan murni hasil recompute engine dari baris BKU. Saat menguji ulang setelah commit, pastikan perbandingan dilakukan pada payload yang sama (DB dataset vs staging) supaya tidak salah menyimpulkan.

---

## 5. Rekomendasi prioritas

1. **Tuntaskan & commit fix parser + app.js**:
   - Terima & simpan `adminPeriod` di `/api/stage-payload` (dan sync-payload) di `server.js`, atau buat render dokumen sekolah selalu menyuntik `activePeriodForSchool`.
   - Perbaiki pemilihan saldo awal engine: baris `Saldo … Bulan Desember 2025` (di luar periode aktif) tidak boleh menjadi `saldoAwal` periode aktif.
   - Tambah regression test parser dengan fixture KORANJI (baris saldo → bukan penerimaan) + test saldo awal.
2. **Perbarui test stale** `test-bank-recap-propagation.js` agar suite hijau.
3. **Putuskan kebijakan LAM BA REKON** (satu engine dengan REKAP/BA/SPTJM atau didokumentasikan sebagai angka berbeda).
4. **Sinkronkan dokumen status** (`PROJECT-STATUS-AKTUAL`, `HANDOVER`) ke HEAD baru + daftar gate tersisa + status 1 test merah.
5. **Lanjutkan gate yang tersisa**: validasi ulang sekolah 2 → audit Admin Kecamatan → Admin Kabupaten → backup/restore drill → RLS/akses silang → session persistence → staging/soft launch/production (sesuai checklist chat tahap 1–7).

---

## 6. Lampiran — cara verifikasi ulang

Script audit sekali pakai yang saya buat (tersisa di `temp/`, aman dihapus):
- `temp/parser-head.js` — salinan `lib/parser.js` dari HEAD (`git show HEAD:lib/parser.js`).
- `temp/audit-koranji.js` — mem-parse `sample/BKU KORANJI.pdf` dengan parser HEAD vs working-tree, lalu menjalankan `engine.compute`; output: `temp/audit-koranji-out.txt`.
- `temp/test-results.txt` — hasil baterai test lokal.

Perintah reproduksi:
```powershell
node temp/audit-koranji.js   # banding parser HEAD vs working-tree pada PDF KORANJI
npm run test-bank-recap      # satu-satunya test merah (assert literal stale)
```
