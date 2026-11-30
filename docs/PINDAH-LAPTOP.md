# PINDAH LAPTOP — Kertas Kerja BOSP
> **Mau langsung langkah-langkahnya?** Buka **[CHECKLIST-PINDAH-PC.md](CHECKLIST-PINDAH-PC.md)** — urutan yang bisa dicentang (4 fase).
> Dokumen yang sedang lu baca ini adalah **rujukan**: alasan, ukuran, dan batasan-batasannya.

Runbook ini membuat proyek bisa **dipindah antar laptop dengan bebas dan aman**, tanpa menebak-nebak
berkas mana yang harus dibawa. Dibuat 2026-09-25. Contoh jalur memakai `D:\tes` — sesuaikan bila beda.

---

## 0. Ringkasan cepat

```text
laptop LAMA                                              laptop BARU
-----------                                              -----------
npm run siapkan-pindah -- --tujuan "E:\bosp-pindah"
   -> .env · data/ · template/ · _private/ · backup/ · sample/ · Akun Admin.xlsx
   -> + MANIFEST-PINDAH.txt (sha256 tiap berkas, sudah DIBUKTIKAN cocok)
   -> + CARA-PAKAI.txt
git clone --mirror . "E:\bosp-pindah\bosp-riwayat.git"    (salinan riwayat)
pindahkan kunci SSH lewat USB (TERPISAH)                  pasang Node.js 22
                                                          git clone "E:\bosp-pindah\bosp-riwayat.git" bosp
                                                          npm install
                                                          salin isi folder pindahan ke folder proyek
                                                          pasang kunci SSH ke ~/.ssh/bosp_vps2
                                                          npm run periksa-laptop   -> harus SIAP
                                                          npm start                -> localhost:3000
```

---

## 1. Keadaan sekarang (yang harus diketahui)

| Hal | Keadaan |
|---|---|
| Riwayat git | **581 commit**, cabang `master`, tanpa remote |
| Node.js | **v22.23.2** — `package.json` sudah menyatakan `engines: { "node": ">=22" }` |
| Berkas di luar git | ± **244 MB** (data, template, backup, sample, `_private`) |
| Kode aplikasi | **tidak memaku jalur** — pakai `__dirname`/relatif, jadi aman dipindah folder |

---

## 2. ✅ SELESAI — dokumen sekolah SUDAH dibersihkan dari riwayat git (2026-11-30)

`git ls-files sample` menunjukkan **8 dokumen sekolah NYATA** ikut terlacak sejak awal:

```text
sample/BKU KORANJI.pdf              sample/RKAS SDN KORANJI.pdf
sample/BHP KKORANJI.pdf             sample/RKAS SDN SIDAMEKAR.pdf
sample/RKAS SDN KALIMEKAR.pdf       sample/SAMPEL BKU SIDA.pdf
sample/SAMPEL BHP SIDA.pdf          sample/sample-bku-bhp.pdf
```

ditambah **63 gambar referensi** — total **72 MB** di dalam riwayat. `.gitignore` dulu hanya
mengecualikan `/sample/*.xlsx`, sehingga PDF-nya ikut ke **setiap commit sejak awal**.

**Konsekuensinya:**

- **JANGAN push ke remote PUBLIK.**
- Remote **privat** pun berarti data keuangan sekolah dititipkan ke pihak ketiga — pertimbangkan izin/etika.
- Menghapus berkasnya sekarang **tidak** menghapusnya dari riwayat; itu perlu penulisan ulang riwayat.

**Pilihan (pilih satu sesuai kebijakan lu):**

| Pilihan | Caranya | Catatan |
|---|---|---|
| **A. Salinan riwayat ke perangkat sendiri — DISARANKAN** | `git clone --mirror . "E:\bosp-riwayat.git"` (disk lain / USB / laptop kedua) | Dapat cadangan riwayat penuh **tanpa** menitipkan data sekolah ke mana pun |
| B. Remote privat | buat repo privat → `git remote add origin <url>` → `git push -u origin master` | Data sekolah ikut terunggah; pastikan benar-benar privat |
| C. Bersihkan riwayat | `git filter-repo` / BFG untuk membuang `sample/*.pdf`, lalu force-push | Paling bersih, tetapi **menulis ulang 581 commit** — jangan tanpa cadangan & rencana |

**Status 2026-11-30:** pilihan C sudah dijalankan. Seluruh dokumen keuangan sekolah (Contoh File Pdf/ 93 berkas, sample/*.pdf 8 berkas, rekap kecamatan, dan 2 xlsx bukti audit — total 104 berkas) dihapus dari **seluruh riwayat** dengan `git filter-branch`, lalu `gc`. Riwayat bersih, dan `.gitignore` sekarang mengunci jalur-jalurnya supaya tidak masuk lagi.

Berkas aslinya **tetap ada di laptop pengembang** (tidak ter-track). Cadangan riwayat sebelum penulisan ulang: `D:\bosp-backup-riwayat-20261130-1606.bundle` — hapus sendiri kalau sudah yakin.

Sejak **2026-09-25** `.gitignore` sudah menambah `/sample/*.pdf` supaya dokumen **baru** tidak ikut lagi.

---

## 3. Berkas yang TIDAK ikut lewat git (wajib dibawa)

| Item | Ukuran | Kalau lupa |
|---|---|---|
| `.env` | kecil | aplikasi tidak jalan; login Google gagal |
| `data/` | 0,47 MB | `data/referensi/kode-*.json` hilang ⇒ **uraian kwitansi jadi kosong** |
| `template/` | 49 MB | `current.xlsx` (buku kerja hidup) + riwayat versinya hilang |
| `_private/` | 29 MB | kredensial admin & roster sumber |
| `backup/` | 69 MB | |
| `sample/` | 95 MB | |
| `Akun Admin.xlsx` | — | ada di root proyek |

**Tidak perlu dibawa:** `node_modules/` — cukup `npm install` di laptop baru.

---

## 4. Kunci SSH (pindahkan TERPISAH)

- Berkas: `~/.ssh/bosp_vps2` (tanpa passphrase). Dipakai untuk `bosp@` **dan** `daryatna@` (sudo NOPASSWD).
- **Jangan** taruh di folder pindahan, cloud, atau WhatsApp/email. Pakai USB, lalu jaga.
- Tanpa kunci ini lu tetap bisa **kerja lokal**, tetapi **tidak bisa deploy/SSH**.

---

## 5. Langkah lengkap

**Di laptop LAMA**

1. `git status` → pastikan tidak ada perubahan yang belum ter-commit.
2. `npm run siapkan-pindah -- --tujuan "E:\bosp-pindah"` → menyalin + **membuktikan dengan sha256** + menulis `MANIFEST-PINDAH.txt` & `CARA-PAKAI.txt`.
3. Salinan riwayat: `git clone --mirror . "E:\bosp-pindah\bosp-riwayat.git"` (pilihan A).
4. Pindahkan kunci SSH ke USB, terpisah dari folder pindahan.
5. Setelah selesai, **hapus folder pindahan** dari media perantara (isinya rahasia).

**Di laptop BARU**

6. Pasang **Node.js 22**.
7. Dapatkan kode: `git clone "E:\bosp-pindah\bosp-riwayat.git" bosp` — atau salin folder proyek termasuk `.git`.
8. `npm install`
9. Salin isi folder pindahan ke dalam folder proyek (menimpa/melengkapi).
10. Pasang kunci SSH ke `~/.ssh/bosp_vps2`.
11. `npm run periksa-laptop` → harus **SIAP**.
12. `npm start` → buka `http://localhost:3000`.
13. **Sebelum deploy pertama:** `npm run banding-hash` → periksa daftar-masuknya dulu.

---

## 6. Alat yang disediakan (semua sudah ter-commit, tidak memaku jalur)

| Perintah | Gunanya |
|---|---|
| `npm run periksa-laptop` | daftar periksa kesiapan laptop: Node, dependensi, `.env` lengkap, `data/referensi`, `template/current.xlsx`, remote git, rahasia yang ter-commit, dokumen sekolah di riwayat, zona beku |
| `npm run siapkan-pindah -- --tujuan "<folder>"` | menyalin berkas non-git + membuktikan dengan sha256 + menulis manifest & petunjuk |
| `npm run banding-hash` | bandingkan hash lokal vs server → **daftar-masuk** deploy |
| `npm run periksa-region` | apakah nomor baris 12 region zona beku masih menunjuk kode yang benar |
| `npm run cari-region` | cari nomor baris baru kalau ada region yang bergeser |
| `node docs/tests/tools/frozen-zone.js --check` | **ZONA BEKU UTUH?** |

Kunci SSH & host bisa diatur lewat env bila berbeda: `BOSP_SSH_KEY`, `BOSP_SSH_HOST`, `BOSP_REMOTE_DIR`.

---

## 7. Yang berubah di SERVER: TIDAK ADA

Server tidak peduli laptop mana yang mengunggah. **Produksi tetap hidup** dan **pengguna tidak
ter-logout** — sesi login disimpan di server (`/srv/bosp/data/sessions.json`), bukan di laptop.

Yang berubah hanya **cara lu mengunggah**:

- kunci SSH harus ada di laptop baru;
- skrip bantu deploy harus tersedia — sekarang **sudah ter-commit** di `scripts/deploy/`, jadi ikut sendiri.

---

## 8. Jangan dilakukan

- ❌ Menjadikan `node_modules/`, `data/`, `template/`, `_private/` ikut ter-commit.
- ❌ Menaruh `.env` atau kunci SSH di cloud/pesan.
- ❌ Push ke remote publik (§2).
- ❌ Menjalankan hal yang **menulis** data dari laptop baru dengan `.env` yang sama — ia menunjuk
  **Supabase produksi yang sama**.
- ❌ Deploy dari laptop baru sebelum `npm run periksa-laptop` melaporkan **SIAP**.

---

## 9. Salinan riwayat yang sudah dibuat (2026-09-25)

Atas pilihan pemilik (**opsi A**), salinan riwayat penuh sudah dibuat di laptop ini:

```text
D:\bosp-riwayat.git     761,27 MB · 584 commit · HEAD fc4a5cd
```

Diverifikasi: **jumlah commit dan HEAD sama** dengan repo asli, dan `git fsck --connectivity-only` **exit 0**.

⚠️ **Salinan ini berada di DISK YANG SAMA dengan proyeknya** — laptop ini hanya punya `C:` dan `D:`.

| Melindungi dari | TIDAK melindungi dari |
|---|---|
| salah hapus folder proyek | disk rusak |
| folder rusak | laptop hilang / dicuri |
| pemasangan ulang Windows di `C:` | kebakaran / bencana |

⇒ **Segera salin folder `D:\bosp-riwayat.git` ke perangkat lain** (USB / disk eksternal).
Kalau tidak keberatan menitipkan data sekolah ke pihak ketiga, buat remote privat dan push dari salinan ini.

Cara memakainya di laptop baru (folder itu adalah repo *bare* yang bisa langsung di-clone):

```text
git clone "D:\bosp-riwayat.git" bosp
cd bosp
npm install
```

Setelah punya salinan di perangkat lain, `D:\bosp-riwayat.git` boleh dihapus dari laptop ini
untuk menghemat 761 MB.

---

## 10. Keadaan salinan pindahan per 2026-09-25 (yang NYATA ada di disk)

### Yang harus dibawa ke laptop baru

```text
E:\bosp-pindah\                    302 berkas · 658,22 MB · SEMUA COCOK (sha256)
   ├─ .env · data\ · template\ · _private\ · backup\ · sample\ · tmp\
   ├─ Akun Admin.xlsx
   ├─ APLIKASI SPPD 5.2 2025.xlsm
   ├─ KWITANSI LPJ 2024 BLENDUNG.xlsm
   ├─ GAMBAR REFERECE KWITANSI.png
   ├─ riwayat-git.bosp.bundle       391,2 MB   <-- SELURUH riwayat git (584 commit)
   ├─ MANIFEST-PINDAH.txt           sha256 tiap berkas
   └─ CARA-PAKAI.txt
```

**Berkas `riwayat-git.bosp.bundle` sudah diverifikasi git sendiri:**

```text
git bundle verify  ->  "... is okay"  +  "The bundle records a complete history."
HEAD di dalam bundle: e5d509c   (= HEAD repo saat ini)
```

Jadi **folder `E:\bosp-pindah` sudah LENGKAP**: kode + riwayat + seluruh berkas non-git.
Yang **tidak** ada di sana hanya `node_modules/` (cukup `npm install`) dan **kunci SSH** (pindahkan terpisah).

### Di laptop baru — urutannya

```text
mkdir bosp
cd bosp
git clone "E:\bosp-pindah\riwayat-git.bosp.bundle" .
npm install
:: lalu salin isi E:\bosp-pindah ke folder ini (menimpa/melengkapi)
:: pasang kunci SSH ke %USERPROFILE%\.ssh\bosp_vps2
npm run periksa-laptop      -> harus SIAP
npm start                   -> http://localhost:3000
```

`git clone` dari bundle menghasilkan repo **penuh dengan riwayat**, sama seperti repo aslinya.

### Dua salinan lama yang sudah BASI — jangan dipakai

| Folder | Ukuran | Keadaan |
|---|---|---|
| `D:\bosp-riwayat.git` | 761 MB | **BASI** — HEAD `fc4a5cd`, ketinggalan 1 commit |
| `E:\bosp-riwayat.git` | 761 MB | **BASI** — HEAD `fc4a5cd`, ketinggalan 1 commit |

Keduanya tidak bisa disegarkan di tempat (`git remote update` gagal membuat `FETCH_HEAD`:
*Permission denied*), dan **sudah digantikan oleh bundle** yang lebih kecil (391 MB) dan terkini.
⇒ **Boleh dihapus keduanya** untuk menghemat **±1,5 GB**. Kalau ingin tetap ada salinan berbentuk
repo, buat ulang dari bundle di atas, bukan memakai keduanya.

### Catatan penting tentang E:

`fsutil` melaporkan `C:`, `D:`, dan `E:` **semuanya "Fixed Drive"**, dan tanpa hak admin
(`Get-Disk`, `Get-Partition`, `Get-Volume`, `Win32_DiskDrive` semuanya *Access denied*)
**tidak bisa dipastikan E: itu disk fisik yang terpisah atau hanya partisi lain di disk yang sama**. ✅ **SUDAH DIPASTIKAN PEMILIK 2026-09-25: `E:` adalah SSD EKSTERNAL yang dicolok ke laptop (bukan flashdisk)** — jadi salinan ini memang berada di **perangkat terpisah** dan **melindungi dari kerusakan disk internal laptop**. ⇒ paragraf "Kalau E: ternyata partisi di disk yang sama…" di bawah **tidak berlaku lagi**. Sisa saran yang masih relevan: sesekali **cabut SSD-nya**, supaya satu insiden (maling · kebakaran · lonjakan listrik) tidak menghabiskan laptop dan salinannya sekaligus.

⇒ Kalau E: ternyata **partisi di disk yang sama**, salinan ini belum melindungi dari **disk rusak**.
Cara memastikannya: buka **Disk Management** (`diskmgmt.msc`) dan lihat apakah `D:` dan `E:`
berada di baris **Disk yang sama** (Disk 0 / Disk 1). Kalau sama, salin juga folder ini ke
**flashdisk/disk eksternal** yang benar-benar perangkat lain.
