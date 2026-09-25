# CHECKLIST PINDAH KE PC BARU

Dokumen ini = **langkah yang dikerjakan**, urut, bisa dicentang.
Rujukan/detail (alasan · ukuran · batasan): **[PINDAH-LAPTOP.md](PINDAH-LAPTOP.md)**.

**Keadaan saat checklist ini dibuat (2026-09-25):** proyek masih dikerjakan di **laptop lama**,
sambil menunggu PC dirakit. SSD eksternal (`E:`) sudah berisi salinan lengkap dan **sudah dicabut**.

> ⚠️ **Inti yang harus diingat:** selama masih ada pekerjaan baru di laptop ini, salinan di SSD
> **akan menjadi basi**. Salinan basi **tidak merusak apa pun** — yang berbahaya adalah **lupa
> menyegarkan tepat sebelum pindah**. Itu sebabnya ada FASE 0.

---

## FASE 0 — SELAGI MENUNGGU PC JADI (di laptop ini)

Kerjakan proyek seperti biasa. **Tidak ada yang perlu diubah.**

Satu kebiasaan saja: **segarkan salinan setiap kali ada kemajuan penting** (modul selesai, deploy
selesai, keputusan besar).

```text
colok SSD E:
cd D:\tes
npm run siapkan-pindah -- --tujuan "E:\bosp-pindah"
```

Aman dijalankan berulang — **idempoten**: berkas yang isinya sudah sama **dilewati** (ditandai
`COCOK*`), jadi hanya yang berubah yang disalin. Bundle riwayat git dibuat ulang otomatis dan
diverifikasi git. Hasil yang benar: **`HASIL: SEMUA COCOK (dibuktikan dengan sha256)`**.

### Mau tahu dulu, belum siap menyegarkan? (baca-saja)

Pemeriksaan **tanpa menulis apa pun** ke SSD. Perhatikan: **dua bagian diperiksa terpisah**, karena
salinan bisa **terbaru di berkas** tetapi **basi di riwayat**.

**a. Berkas non-git** — bandingkan hash tiap berkas dengan `MANIFEST-PINDAH.txt` di dalam SSD
(di dalamnya sudah tercatat **sha256 setiap berkas**).

> Belum ada perintah satu-langkah untuk ini — pemeriksaan yang dilakukan asisten **2026-09-25**
> memakai skrip sementara di `tmp/`, yang **tidak dijanjikan selalu ada**. Dua cara yang tersedia
> sekarang: (i) jalankan `siapkan-pindah` — ia **aman & idempoten**, berkas yang sudah identik
> ditandai **`COCOK*`**, jadi yang tersisa tanpa tanda itulah yang berubah; atau (ii) minta
> **mode `--periksa` (baca-saja)** ditambahkan ke `siapkan-pindah.js` — **menunggu keputusan pemilik**
> (AUDIT §15.27).

**b. Riwayat git** — bandingkan ref bundle dengan commit laptop:

```text
git bundle list-heads "E:\bosp-pindah\riwayat-git.bosp.bundle"
git rev-parse HEAD
```

Beda hash ⇒ **bundle basi**; cek juga apakah masih menyambung (harus keluar `ya`):

```text
git merge-base --is-ancestor <hash-bundle> HEAD ; if ($?) { "ya" }
```

> **Keadaan terukur 2026-09-25 (contoh nyata):** berkas non-git **301/301 identik** ✅ ·
> bundle **commit ke-585**, laptop **commit ke-588** ⇒ **riwayat tertinggal 3 commit** ⚠️
> (ketiganya dokumen). Jadi jawabannya bisa **terbagi dua** — jangan berhenti di satu angka.

---

## FASE 1 — DI LAPTOP LAMA (saat PC sudah siap)

### ☐ 1. Pastikan tidak ada pekerjaan yang belum ter-commit

```text
cd D:\tes
git status
```

Harus **bersih** (yang muncul hanya daftar berkas tak-terlacak seperti `tmp/`, bukan berkas
berubah). Kalau ada yang berubah: commit dulu sebelum pindah.

### ☐ 2. Segarkan salinan + riwayat ke SSD  ← **langkah paling penting**

```text
npm run siapkan-pindah -- --tujuan "E:\bosp-pindah"
```

**Wajib berakhir `HASIL: SEMUA COCOK (dibuktikan dengan sha256)`.**
Kalau ada `BEDA` → **jangan lanjut**, jalankan ulang; kalau tetap `BEDA`, laporkan dulu.

### ☐ 3. Siapkan kunci SSH (terpisah!)

Ambil dari: `%USERPROFILE%\.ssh\bosp_vps2`

Salin ke **flashdisk terpisah** — **bukan** ke folder `E:\bosp-pindah`. Jangan lewat WhatsApp,
email, atau cloud.

### ☐ 4. Cabut SSD-nya

Supaya salinan benar-benar terpisah dari laptop (maling · kebakaran · lonjakan listrik).

---

## FASE 2 — DI PC BARU

### ☐ 5. Pasang Node.js versi 22

Cek: `node --version` → harus `v22.x` (`package.json` menyatakan `engines.node >= 22`).

### ☐ 6. Ambil kode + riwayat dari bundle

```text
mkdir D:\bosp
cd D:\bosp
git clone "E:\bosp-pindah\riwayat-git.bosp.bundle" .
git log --oneline -1
```

`git log` harus menampilkan **commit terakhir yang sama** dengan laptop lama. Sama → riwayat utuh.
(Nama folder `D:\bosp` bebas; tidak harus `D:\tes` — kode tidak memaku jalur.)

### ☐ 7. Pasang dependensi

```text
npm install
```

### ☐ 8. Salin SELURUH isi `E:\bosp-pindah` ke `D:\bosp`

Menimpa/melengkapi. Ini yang membawa:
`.env` · `data\` · `template\` · `_private\` · `backup\` · `sample\` · `tmp\` ·
`Akun Admin.xlsx` · `APLIKASI SPPD 5.2 2025.xlsm` · `KWITANSI LPJ 2024 BLENDUNG.xlsm` ·
`GAMBAR REFERECE KWITANSI.png`

Daftar lengkap + sha256 tiap berkas: `E:\bosp-pindah\MANIFEST-PINDAH.txt`.
**Jangan** menyalin `node_modules` (sudah dikerjakan langkah 7).

### ☐ 9. Pasang kunci SSH

Dari flashdisk langkah 3 → ke `%USERPROFILE%\.ssh\bosp_vps2` di PC baru.

### ☐ 10. Periksa kesiapan

```text
npm run periksa-laptop
```

**Harus berakhir `SIAP`.** Kalau ada baris `GAGAL` → jangan lanjut, perbaiki dulu.
Baris **PERINGATAN** tentang 8 dokumen sekolah di riwayat git itu **wajar**, bukan kegagalan.

### ☐ 11. Jalankan aplikasinya

```text
npm start
```

Buka `http://localhost:3000` → login seperti biasa.

---

## FASE 3 — VERIFIKASI AKHIR (sebelum dipakai kerja serius)

### ☐ 12. Zona beku harus UTUH

```text
node docs/tests/tools/frozen-zone.js --check
```

Harus muncul **`ZONA BEKU UTUH`**. Ini membuktikan berkas kritis utuh setelah pindah.

### ☐ 13. Cocokkan dengan server SEBELUM deploy pertama

```text
npm run banding-hash
```

Baca daftar-masuknya. **Jangan deploy** kalau belum yakin — laporkan dulu ke asisten.
Ingat: `--role-audit` **jangan** dijalankan lewat pipa (`| Select-Object`), ia akan salah bilang
"TIDAK DAPAT DISIMPULKAN" padahal langsung = LULUS.

### ☐ 14. Deploy pertama dari PC baru — pakai prosedur yang sama

Titik balik dulu → unggah atomik → buktikan hash → restart → ukur dari internet.
(Asisten yang menyiapkan; jangan langsung unggah tanpa titik balik.)

---

## SETELAH PINDAH

- **Satu mesin untuk deploy.** Pilih satu (laptop lama **atau** PC baru) sebagai mesin deploy,
  supaya tidak ada dua versi yang saling menimpa. `npm run banding-hash` selalu dijalankan dulu.
- **Jangan tinggalkan SSD tercolok.** Cabut bila tidak sedang menyegarkan salinan.
- **Salinan ketiga (opsional).** Idealnya di lokasi berbeda (mis. SSD lain di tempat lain).
  **Jangan** cloud publik — riwayat git memuat **8 dokumen sekolah nyata** (BKU/RKAS).
- `data/sessions.json` ikut tersalin; isinya hanya sesi login **lokal**, jadi boleh dilewati.

---

## JANGAN DILAKUKAN

- ❌ Pindah saat `git status` masih kotor.
- ❌ Menyalin `node_modules` (cukup `npm install`).
- ❌ Menaruh kunci SSH atau `.env` di cloud / WhatsApp / email.
- ❌ Push ke remote publik.
- ❌ Deploy dari mesin baru sebelum `npm run periksa-laptop` bilang **`SIAP`**.
- ❌ Menjalankan hal yang **menulis** data (unggah BKU/BHP, buat akun) dengan `.env` yang sama —
  ia menunjuk **Supabase produksi yang sama**.
- ❌ Mengandalkan salinan SSD yang **belum disegarkan** setelah pekerjaan terakhir.
