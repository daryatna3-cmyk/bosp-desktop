# Pemasangan VPS IDCloudhost — dari nol sampai aplikasi jalan

**Target:** Project BOSP PDF Mapper jalan di internet, siap untuk **uji beban 1 kecamatan (Purwadadi, 34 sekolah)**.
**Penyedia & paket (keputusan pemilik 2026-09-19):** **IDCloudhost — Cloud VPS eXtreme, 2 Core / 2 GB / 20 GB**, region **South-JKT**.
**OS:** **Ubuntu 24.04 LTS** (64-bit) — bukan Windows Server.
**Status dokumen ini:** ⏳ **RENCANA YANG BELUM DIUJI.** Ditulis tanpa akses ke VPS mana pun. Setiap langkah harus diverifikasi saat dijalankan.
**Urutan kerja:** **langganan (isi saldo) dulu → baru pemasangan.** Lihat blok di bawah.

---

## Urutan yang benar: langganan dulu, pemasangan kemudian

**Pemasangan terjadi DI DALAM server, jadi servernya harus ada lebih dulu.** Tapi "langganan" di IDCloudhost **bukan kontrak bulanan** — sistemnya **Pay-as-you-go**: saldo diisi lebih dulu, lalu dipotong **sesuai pemakaian**. *(Sumber: panduan resmi "Cara Order Cloud VPS eXtreme IDCloudHost" — 21 Mei 2025, diperbarui 27 Nov 2025.)*

| # | Tahap | Bayar? | Keterangan |
|---|---|---|---|
| **A** | **Daftar akun + verifikasi email** | **Gratis** | `console.idcloudhost.com` → **Sign Up** → klik tautan verifikasi di email |
| **B** | **Kesiapan di laptop** — kunci SSH, **domain**, **pekerjaan kode** | **Gratis** *(kecuali domain)* | Bisa dikerjakan **sekarang**, tanpa VPS sama sekali. **Google OAuth TIDAK di sini** |
| **C** | **Isi saldo (top up)** | **Bayar** | Min. **Rp55.000** untuk syarat **FREE CREDIT** — isi **Campaign Code** dari halaman promo resmi. **Ini bukan pembelian domain** |
| **D** | **Deploy VM** — inilah "langganan"-nya | Saldo terpotong sesuai pemakaian | Pilih OS, region **South-JKT**, prosesor Intel/AMD → dapat IP publik |
| **E** | **Pemasangan** (Langkah 2–11 di bawah) — **termasuk Google OAuth di Langkah 8** | Saldo berjalan | Dikerjakan lewat SSH setelah VM hidup |

> ### ⚠️ Koreksi urutan (2026-09-20) — Google OAuth bukan urusan tahap B
>
> Sebelumnya dokumen ini menaruh **Google OAuth di tahap B, dan itu keliru** — justru itulah yang membuat pemilik **mandeg**: saat mengisi **Branding**, Google meminta alamat halaman utama, kebijakan privasi, dan syarat layanan, yang **belum ada** sebelum server hidup. Menaruhnya terlalu awal = dinding buntu.
>
> **Sekarang Google OAuth hanya ada di SATU tempat: Langkah 8** — setelah domain menunjuk ke server dan halamannya bisa dibuka. Penjelasan rincinya tetap di **0c**, tapi **0c dikerjakan saat Langkah 8, bukan sekarang.** Jadi kau **tidak akan lagi dilempar ke Google di tengah jalan.**

**Kerjakan A dan B lebih dulu** — keduanya gratis, dan B-lah yang menentukan apakah pemasangan nanti lancar sekali jalan atau tersendat. **Jangan deploy (D) lalu ditinggal berhari-hari**, walau biayanya kecil; deploy saat kau memang siap mengerjakan E. **Tarifnya ditentukan UKURAN, bukan kelas server** — milik pemilik 2026-09-20: **2 CPU / 2 GB / 20 GB = Rp149.000/bulan ≈ Rp204/jam**, dan angka itu **sama untuk semua kelas server**. Lihat **catatan angka** di bawah.

Salah satu isi tahap **B** belum selesai dan itu perkara kode, bukan perkara VPS — **`template/current.xlsx` (8,63 MB, buku akun seluruh sekolah) belum ikut tercadang**: masuk `.gitignore` dan tidak disentuh `scripts/backup-restore.js`. Itu **B.7 nomor 7**, dan karena model hemat biaya ini menggantungkan server pada saldo, berkas itu **wajib** punya salinan di luar server sebelum VM boleh ditidurkan lama.

> **Catatan angka — DIKOREKSI KEDUA KALINYA pada 2026-09-20, dan kali ini BERDASARKAN LAYAR CONSOLE PEMILIK SENDIRI.**
>
> **Temuan yang membatalkan dugaan saya.** Kata pemilik: *"mau pilih kelas server manapun harganya tetap ga akan berubah bro."* Ia melampirkan **dua tangkapan layar console-nya** — satu dengan **Kelas server = `Dasar Standar`**, satu dengan **Kelas server = `AMD eXtreme`** — dan **kartu `Ukuran` di kedua tangkapan itu harganya IDENTIK**.
>
> ## Harga ditentukan UKURAN, bukan KELAS SERVER. Kelas hanya mengubah kecepatan CPU, bukan biaya.
>
> **Isi kartu `Ukuran` (sama untuk semua kelas):**
>
> | Ukuran | Harga | Per jam |
> |---|---|---|
> | 1 CPU / RAM 1 GB / DISK 20 GB | *(harga tercoret & abu-abu — tampak tidak bisa dipilih)* | Rp132/jam |
> | **2 CPU / RAM 2 GB / DISK 20 GB** | **Rp149.000/bulan** | **Rp204/jam** |
> | 2 CPU / RAM 2 GB / DISK 40 GB | Rp193.000/bulan | Rp264/jam |
> | 2 CPU / RAM 4 GB / DISK 60 GB | Rp356.000/bulan | Rp488/jam |
>
> **Kelas server yang tersedia (label di console):** `Dasar Standar` · `Intel eXtreme` (*"5x Lebih Cepat"*) · `AMD eXtreme` (*"6x Lebih Cepat"*). Ketiganya menghasilkan **Rp149.000 yang sama** untuk 2/2/20.
>
> ### → Karena harganya sama, ambil yang TERCEPAT: `AMD eXtreme` (6x).
>
> Tidak ada alasan membayar sama untuk CPU yang lebih lambat. *(Ini juga membenarkan pilihan awal pemilik, yang sempat saya kesampingkan.)*
>
> ❌ **DICABUT — dua klaim saya yang terbukti SALAH:**
> 1. *"Basic Standard Rp87.000/bulan, menghemat Rp62.000/bulan"* — **tidak berlaku di console.** Harga Rp87.000 untuk 2/2/20 **tidak muncul** di layar pemilik.
> 2. *"Daya tahan saldo 1,8 bulan kalau pilih Basic Standard"* — **batal.** Dengan **Rp149.000**, daya tahan tetap **≈1,04 bulan**.
>
> **Pelajaran yang saya catat hitam-putih:** halaman harga IDCloudhost sendiri memperingatkan *"harga yang ditampilkan adalah simulasi"* — dan **terbukti memang simulasi**. Saya **dua kali** membangun rekomendasi di atas halaman harga itu, dan **dua kali keliru**. Sejak sini: **hanya angka di console yang saya pakai.**
>
> Tarif penyimpanan saat VM di-stop (Rp0,856/jam ≈ Rp625/bulan untuk disk 1–80 GiB) berasal dari **jawaban support**; satuan per-GiB **belum dikonfirmasi tertulis** — untuk disk 20 GB, **perkiraan Rp6.250–12.500/bulan** saat menganggur. Konfirmasikan di panel/invoice sebelum mengandalkannya. **Harga domain** ada di **Langkah 0b** — dibaca dari halaman domain resmi 2026-09-19; perhatikan bahwa angka *daftar* umumnya hanya berlaku **tahun pertama**, sedangkan **perpanjangan** biasanya lebih mahal (kolomnya dibedakan di tabel itu).

---

## Langkah 0 — Kesiapan di laptop (= tahap B)

Enam butir, dan **siapa mengerjakan apa** sengaja ditulis supaya jelas — baca kolom "Siapa":

| # | Persiapan | Bayar? | Siapa | Butuh VPS? |
|---|---|---|---|---|
| **0a** | Kunci SSH (ed25519) | Gratis | **Kamu** | Tidak |
| **0b** | Domain | Bayar | **Kamu** | Tidak |
| **0c** | Alamat balikan Google OAuth | Gratis | **Kamu** | ⏭️ **BUKAN SEKARANG** — dikerjakan di **Langkah 8** |
| **0d** | **Dua pekerjaan kode**: halaman `/privacy` + `/terms`, dan perluasan cadangan `template/current.xlsx` | Gratis | **SAYA** | Tidak |
| **0e** | Saldo IDCloudhost | Bayar | **Kamu** | — (tahap C) |
| **0f** | Akun admin 1 kecamatan untuk uji beban | Gratis | **Kamu** | — |

**Yang bisa kau kerjakan SEKARANG: 0a (kunci SSH), 0b (beli domain), 0e (saldo), 0f (akun uji).** 0c **belum — itu nanti di Langkah 8.** 0d pekerjaan saya.

> ### Cara membaca semua perintah di dokumen ini
>
> **Satu baris perintah = satu perintah.** Ketik satu baris, tekan **Enter**, **tunggu selesai**, baru ketik baris berikutnya. **Jangan ditempel bersamaan** — hasilnya berantakan dan sulit dilacak.
>
> **Tanda perintah sudah selesai:** muncul kembali prompt `PS C:\Users\USER>`. Kalau belum muncul, perintahnya masih jalan — jangan ketik apa pun dulu.
>
> **Baris yang diawali `#` itu penjelasan, bukan perintah.** Jangan diketik. *(Ini kesalahan saya di versi sebelumnya — maaf, itu memang menyesatkan.)*
>
> Aturan ini berlaku juga untuk Langkah 2–11 nanti.

### 0a. Kunci SSH — "kunci rumah" untuk masuk server

**Apa itu:** cara masuk server **tanpa kata sandi**. Kau dapat **dua berkas**:

- `bosp_vps` → kunci **privat**. **Jangan pernah dikirim ke siapa pun, jangan di-unggah.** Kalau bocor, orang lain bisa masuk servermu.
- `bosp_vps.pub` → kunci **publik**. Ini yang ditempel di panel IDCloudhost.

**Diperiksa langsung di laptopmu (2026-09-19):** `ssh-keygen` sudah tersedia (`C:\WINDOWS\System32\OpenSSH\ssh-keygen.exe`), dan folder `C:\Users\USER\.ssh` **belum ada** — jadi ini kunci pertama, **tidak ada risiko menimpa kunci lama**.

#### 0a-1 · Buka PowerShell

1. Tekan tombol **Windows** + **X** bersamaan.
2. Pilih **Terminal** (atau **Windows PowerShell**).
3. Jendela dengan tulisan berakhiran `>` terbuka. **Ini tempat mengetik semua perintah.**
   *(Hak administrator tidak diperlukan untuk langkah ini.)*

#### 0a-2 · Perintah ke-1: buat foldernya dulu

4. Ketik **satu baris** ini, lalu tekan **Enter**:

```powershell
New-Item -ItemType Directory -Path $env:USERPROFILE\.ssh -Force
```

Muncul keterangan bahwa folder sudah dibuat. Kalau foldernya sudah ada, perintah ini **tidak menghapus apa pun** — aman diulang.

> ⚠️ **Kenapa langkah ini harus ada.** `ssh-keygen` **tidak bisa** membuat folder induknya sendiri. Kalau `C:\Users\USER\.ssh` belum ada, perintah di 0a-3 gagal dengan `Saving key "..." failed: No such file or directory`, **kunci tidak terbentuk**, dan perintah berikutnya lalu melapor `Cannot find path '...\bosp_vps.pub' because it does not exist`. **Diuji langsung di laptop pemilik, 2026-09-19** — inilah yang terjadi di percobaan pertama. Langkah ini yang memperbaikinya.

#### 0a-3 · Perintah ke-2: buat kuncinya

5. Ketik atau tempel **satu baris** ini, lalu tekan **Enter**:

```powershell
ssh-keygen -t ed25519 -C "bosp-vps" -f $env:USERPROFILE\.ssh\bosp_vps
```

6. Muncul **pertanyaan passphrase** — itu kata sandi untuk kunci itu sendiri. Pertanyaannya muncul **dua kali** (mengisi, lalu mengulang):
   - **Mau kosong:** langsung tekan **Enter** saja — dua kali.
   - **Mau diisi:** ketik, Enter, ketik ulang, Enter. **Itu pilihanmu** — mengisi lebih aman, tapi harus diketik setiap kali masuk server.
   - ⚠️ **Saat mengetik passphrase, layar tidak menampilkan apa pun** — tidak ada titik atau bintang, kursor seperti diam. **Itu normal**, bukan macet. Lanjut saja.
7. Kalau berhasil, muncul keterangan seperti ini — **inilah tanda berhasilnya** (contoh keluaran nyata dari uji langsung di laptopmu, 2026-09-19):

```
Generating public/private ed25519 key pair.
Your identification has been saved in C:\Users\USER\.ssh\bosp_vps
Your public key has been saved in C:\Users\USER\.ssh\bosp_vps.pub
The key fingerprint is:
SHA256:Q5G/33/w/M3NQ48oL3ydylbFlVYpT2R2f5czRK2TCiI bosp-vps
The key's randomart image is:
+--[ED25519 256]--+
|        ..    o*B|
|        ..   .+=*|
       … (gambar acak disingkat) …
+----[SHA256]-----+
```

   Sidik jari (`SHA256:...`) dan gambar acak itu **berbeda di setiap kunci** — punyamu akan lain. **Tanda sudah beres: prompt `PS C:\Users\USER>` muncul lagi.**

> ⚠️ **Kalau ditanya `Overwrite (y/n)?`** — berarti berkas dengan nama itu sudah ada. Jawab **`n`**, lalu ulangi **langkah 5** dengan nama lain (mis. ganti `bosp_vps` jadi `bosp_vps2`). **Jangan jawab `y` kalau tidak yakin** — kunci lama tertimpa dan kau kehilangan akses yang bergantung padanya.

#### 0a-4 · Perintah ke-3: lihat kunci publiknya

8. **Pastikan prompt `PS C:\Users\USER>` sudah muncul** (tanda perintah sebelumnya selesai). Baru ketik: `Get-Content $env:USERPROFILE\.ssh\bosp_vps.pub` lalu **Enter**.
9. Muncul **satu baris panjang** sepanjang ±91 karakter, bentuknya seperti ini — ini **contoh dari uji**, punyamu berbeda:

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIKB0baJ6V8f75CWV6lGswntJD3p0frYaaTMIrZrrvnvB bosp-vps
```

   Disalin **seluruhnya** — dari `ssh-ed25519` di depan sampai `bosp-vps` di belakang.

#### 0a-5 · Salin dan simpan kunci publik

10. **Cara yang aman — salin lewat clipboard, jangan disorot pakai mouse.** Ketik **satu baris** ini, lalu **Enter**:

```powershell
Get-Content $env:USERPROFILE\.ssh\bosp_vps.pub | Set-Clipboard
```

   Kunci publiknya **langsung masuk clipboard**, lengkap, tanpa kau perlu menyorot apa pun. Baris ini tidak menampilkan apa-apa di layar — itu normal.

   > ⚠️ **Kenapa lebih baik lewat clipboard.** Menyorot di jendela terminal memang berisiko kehilangan karakter, terutama kalau barisnya terpotong ke baris baru — `Set-Clipboard` menghilangkan risiko itu seluruhnya, dan hasilnya pasti utuh.
   >
   > *(Catatan 2026-09-20: naskah ini **sempat** menyebut “salinan pemilik kehilangan 1 karakter” sebagai bukti. **Klaim itu salah dan sudah dicabut** — salinan pemilik terbukti utuh. Kegagalannya ada di cara saya memeriksa, bukan di salinan pemilik. Rinciannya di status 0a di bawah dan di riwayat dokumen.)*
11. Tempel hasilnya ke catatan aman (Notepad, WhatsApp ke diri sendiri, dll), lalu **periksa panjangnya**. Baris lengkap = **89 karakter**, terdiri dari `ssh-ed25519` (11) + spasi (1) + **68 karakter acak** + spasi (1) + `bosp-vps` (8). *(Berkasnya sendiri 91 byte di disk, karena ada penanda baris baru di belakang.)* **Kunci publik bukan rahasia** — tidak masalah disimpan di mana saja.
12. Isi inilah yang nanti ditempel ke panel IDCloudhost saat **deploy VM** — **Langkah 1c poin 12**.

#### 0a-6 · Perintah ke-4: periksa hasilnya

13. Ketik: `Get-ChildItem $env:USERPROFILE\.ssh` lalu **Enter** — pastikan **dua berkas** benar-benar terbentuk.

Harus muncul dua baris: **`bosp_vps`** (±444 byte) dan **`bosp_vps.pub`** (±91 byte).

| Berkas | Ukuran saat diuji | Boleh dibagikan? |
|---|---|---|
| `bosp_vps` (privat) | 444 byte | ❌ **Jangan pernah** — tidak ke siapa pun, tidak ke saya, tidak ke panel mana pun |
| `bosp_vps.pub` (publik) | 91 byte | ✅ Ya — ini yang ditempel di panel IDCloudhost |

**Yang kau perlukan dari seluruh langkah ini cuma satu hal: isi `bosp_vps.pub`.** Dua berkasnya sendiri bisa kau tinggalkan di tempatnya.

> **Status 0a: ✅ SELESAI 2026-09-20 — kunci yang ada di laptop SAH dan UTUH.**
>
> Kunci dibuat di laptop pemilik *(setelah gagal sekali karena folder `.ssh` belum ada — lihat 0a-2)*, komentarnya `bosp-vps` sesuai perintah. **Diperiksa langsung dari berkasnya** `C:\Users\USER\.ssh\bosp_vps.pub` (bukan dari salinan chat): baris **89 karakter**, base64 **68 karakter** → biner **51 byte**, tipe `ssh-ed25519`, panjang kunci **32 byte**, **nol byte sisa** → **SAH**.
>
> **Salinan yang dikirim pemilik lewat chat JUGA UTUH** — diperiksa dengan mengekstrak langsung dari **catatan percakapan yang tersimpan** (bukan dengan mengetik ulang): base64 **68 karakter**, biner **51 byte**, kunci **32 byte**, sisa **0** → **SAH**. Jadi kunci di laptop **dan** salinan di chat dua-duanya benar, dan keduanya identik.
>
> ⚠️ **Koreksi kesalahan saya (penting untuk tidak terulang).** Sebelumnya (commit `7593182`) dokumen ini menyatakan salinan chat **terpotong 1 karakter di posisi ke-42**. **Itu keliru dan sudah dicabut.** Sebabnya: saya **mengetik ulang** string itu ke dalam skrip pemeriksa, dan **satu karakter hilang saat saya mengetik** — lalu saya “memverifikasi” hasil ketikan saya sendiri, bukan pesan aslinya. Pemeriksaan itu **tidak independen**, jadi hasilnya hanya membuktikan salah ketik saya, bukan membuktikan apa pun tentang salinan pemilik.
>
> **Pelajaran yang berlaku untuk seluruh dokumen ini: jangan pernah mengetik ulang sebuah artefak untuk memeriksanya. Ekstrak langsung dari sumbernya** — berkas, transkrip, atau keluaran perintah. *(Cara yang benar untuk kunci: baca `C:\Users\USER\.ssh\bosp_vps.pub` langsung, atau ambil dari catatan percakapan.)*
>
> **Kunci publik itu sengaja TIDAK disalin ke dokumen ini** — sumbernya tetap `C:\Users\USER\.ssh\bosp_vps.pub` di laptop. Yang tersisa untuk 0a: **tempel isinya ke panel saat deploy VM** — **Langkah 1c poin 12**.

#### Kalau masih gagal — baca pesannya

| Pesan yang muncul | Artinya | Yang dilakukan |
|---|---|---|
| `Cannot find path '...\bosp_vps.pub' because it does not exist` | kunci belum terbentuk | jalankan **0a-2** dulu, lalu **0a-3** |
| `Saving key "..." failed: No such file or directory` | folder induknya tidak ada | jalankan **0a-2** dulu, lalu ulangi **0a-3** |
| `Overwrite (y/n)?` | nama berkas sudah dipakai | jawab **`n`**, ganti nama di **0a-3** |
| `Permission denied` | tidak punya hak tulis ke folder itu | pastikan yang login adalah pemilik akun Windows ini |

### 0b. Domain — beli sekarang, arahkan NANTI

**Kenapa perlu:** HTTPS (*gembok* di browser) butuh domain, dan `scripts/deployment-check.js` **menolak jalan** kalau `BASE_URL` bukan `https://`. Ini syarat, bukan pelengkap.

**Yang kau putuskan: namanya.** Itu soal brand, bukan teknis. Kalau bingung, pola yang gampang diingat: `bosp-<sesuatu>.my.id`.

**Harga resmi IDCloudhost** — dibaca dari halaman domain mereka, **2026-09-19**:

| Ekstensi | Daftar (tahun pertama) | **Perpanjangan (tiap tahun)** |
|---|---|---|
| **`.my.id`** | **Rp10.000** | **Rp30.000** ← termurah untuk jangka panjang |
| `.web.id` | Rp10.000 | Rp55.000 |
| `.biz.id` | Rp10.000 | Rp75.000 |
| `.sch.id` | Rp50.000 | Rp55.000 |
| `.or.id` | Rp50.000 | Rp55.000 |
| `.id` | Rp225.000 | Rp250.000 |
| `.co.id` | Rp275.000 | Rp310.000 |

**Syarat dokumen** — dari panduan resmi *"Syarat dan Cara Pendaftaran Domain Indonesia"* (30 Juli 2026):

- **`.id`, `.biz.id`, `.web.id`** → panduan resminya menyatakan **tidak perlu dokumen tambahan**: *"Domain dapat langsung diproses setelah pemesanan dilakukan."*
- **`.sch.id`** (untuk sekolah resmi) → butuh **surat keterangan kepala sekolah/pimpinan lembaga** + **KTP penanggung jawab**, dengan verifikasi **2×24 jam hari kerja**.
- **`.my.id` tidak disebut** di daftar itu. Karena itu **konfirmasi dulu ke support** — jangan mengandaikan.

**Praktisnya:** untuk sistem **lintas-sekolah** seperti ini, `.sch.id` kurang cocok karena secara aturan milik **satu** sekolah, sedangkan aplikasimu melayani **satu kecamatan**. **`.my.id` paling masuk akal** — murah dan cepat.

**PENTING — jangan bingung nanti:** setelah domain dibeli, **DNS-nya belum diarahkan**. Mengarahkan domain butuh **IP VPS**, dan IP itu baru ada setelah deploy (tahap D). Pengarahannya ada di **Langkah 8**. Jadi: **beli sekarang, arahkan nanti.**

**Tambah anggaran:** domain menambah biaya tahunan di luar hosting — `.my.id` ≈ **Rp30.000/tahun** saat perpanjangan.

### 0c. Alamat balikan Google OAuth

> ### ⏭️ JANGAN DIKERJAKAN SEKARANG — ini pekerjaan **Langkah 8**
>
> Bagian ini **dipindahkan urutannya pada 2026-09-20**. Alasannya: saat mengisi **Branding**, Google meminta halaman utama, kebijakan privasi, dan syarat layanan — dan itu **baru ada setelah server hidup**. Dikerjakan terlalu awal = **dinding buntu**, bukan sekadar bertele-tele.
>
> **Kapan dikerjakan:** setelah **Langkah 8** (domain menunjuk ke server + HTTPS aktif + halaman `/privacy` dan `/terms` sudah bisa dibuka). **Yang dilakukan sekarang hanya 0a (kunci SSH) dan 0b (beli domain).**

> ### ⛔ PRASYARAT — jangan dikerjakan sebelum domain sudah dibeli
> Langkah ini **butuh domain**, karena alamat yang harus didaftarkan berbentuk `https://<domainmu>/auth/google/callback`. **Kalau domainnya belum ada, langkah ini belum bisa dikerjakan** — dan tidak ada cara mengakalinya: dokumentasi resmi Google menyatakan ujung domain (TLD) harus terdaftar di *Public Suffix List*, dan **alamat IP mentah tidak diterima** (hanya `localhost` yang dikecualikan).
>
> **Inilah sebab sebenarnya 0c terasa memusingkan:** langkahnya sendiri cuma 5–6 klik, tapi `<domainmu>` belum bisa diisi. **Urutan yang benar: 0b (beli domain) dulu → baru 0c.**

**Kabar baik: kau TIDAK perlu membuat OAuth baru.** `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` **sudah ada** di `.env` lokalmu *(diperiksa 2026-09-20: Client ID 72 karakter, milik proyek Google nomor **308805121802**)*. Yang perlu dilakukan hanya **menambahkan satu alamat** ke client yang sudah ada.

#### Nama menu di konsol Google sudah berubah — ini yang bikin tersesat

Sejak 2024 halaman **OAuth consent screen** tidak ada lagi, digantikan **Google Auth platform**. Nama lama yang tertulis di panduan-panduan lama **tidak akan kau temukan**:

| Nama lama (sudah tidak ada) | Nama sekarang | Tautan langsung |
|---|---|---|
| APIs & Services → **Credentials** | **Google Auth platform → Clients** | `https://console.developers.google.com/auth/clients` |
| APIs & Services → **OAuth consent screen** | **Google Auth platform → Branding · Audience · Data Access** | `.../auth/branding` · `.../auth/audience` · `.../auth/scopes` |

*(Sumber: panduan resmi Google "Manage OAuth Clients" & "Configure the OAuth consent screen", diambil 2026-09-20.)*

#### 0c-1 · Buka client yang benar

1. Buka **`https://console.developers.google.com/auth/clients`**
2. **Pastikan proyeknya benar.** Di bar paling atas konsol, pilih proyek yang nomornya sama dengan **angka di depan `GOOGLE_CLIENT_ID` di `.env`-mu** — untuk proyek ini: **`308805121802`**. *(Nomor proyek bukan rahasia; ia memang terlihat di setiap alamat login Google.)*
3. Klik client bertipe **Web application** — **bukan** Android/iOS/Desktop.

#### 0c-2 · Tambahkan alamat balikan — INI SATU-SATUNYA YANG WAJIB

4. Di halaman detail client, cari **Authorized redirect URIs** → klik **ADD URI**
5. Isi **tepat** begini, ganti `namadomainmu` dengan domain yang kau beli:

```
https://namadomainmu/auth/google/callback
```

   - Jalur `/auth/google/callback` diambil dari kode: `server.js:2118` → `BASE_URL + '/auth/google/callback'`.
   - **Tanpa** spasi, **tanpa** garis miring di belakang, dan **jangan** menambahkan `www` kalau domainmu memang tanpa `www`. Alamat yang didaftarkan harus **sama persis** dengan yang dipakai aplikasi, atau Google menolak dengan galat `redirect_uri_mismatch`.
6. Klik **SAVE**.

> ✅ **"Authorized JavaScript origins" TIDAK perlu diisi — lewati saja.** Diperiksa `2026-09-20`: aplikasimu **tidak memakai JavaScript Google di sisi browser** (tidak ada `accounts.google.com`, `gsi/client`, maupun `client_id` di folder `public/`). Alurnya murni *server-side redirect* (passport-google-oauth20, `server.js:2148`). Mengisi kolom itu tidak merusak apa pun, tapi **tidak diperlukan** — dan kolom yang tidak perlu itu salah satu sebab langkah ini terasa bertele-tele.

#### 0c-3 · Branding — tiga kolom URL yang bikin mandeg

Saat membuka **Audience**, Google menahan kau lebih dulu di **Branding** dan meminta **tiga alamat**. **Sebelum domainmu ada, tidak ada satu pun yang bisa diisi** — dan di sinilah orang mandeg.

7. Buka **`https://console.developers.google.com/auth/branding`** (atau ikuti saja wizard yang menahanmu tadi).
8. Isi **App information** apa adanya (nama aplikasi + email dukungan), lalu **App domain** persis seperti tabel di bawah.

| Kolom yang diminta | Isi dengan | Catatan |
|---|---|---|
| **Application home page** | `https://namadomainmu` | Halaman depan = halaman login aplikasimu. Cukup domainnya saja — **tanpa** `/login` di belakang |
| **Application privacy policy link** | `https://namadomainmu/privacy` | **Wajib berisi.** Menurut dokumentasi resmi Google, kebijakan privasi harus **terlihat pengguna** dan **berada di domain yang sama** dengan halaman utama |
| **Application terms of service link** | `https://namadomainmu/terms` | Sama seperti di atas |
| **Authorized domains** *(kalau muncul)* | `namadomainmu` | **Tanpa** `https://`, **tanpa** garis miring, **tanpa** jalur — hanya namanya, mis. `bosp-ku.my.id` |

> ⚠️ **`/privacy` dan `/terms` itu halaman yang BELUM ADA di aplikasimu.** Diperiksa 2026-09-20: `server.js` **tidak punya rute** `/privacy` maupun `/terms` — jadi dua alamat itu **akan 404** kalau dibuka. Halaman itu harus dibuat dulu sebelum alamatnya didaftarkan. *(Pembuatannya pekerjaan kode — lihat 0d.)*

> ⚠️ **Yang belum bisa saya pastikan:** apakah Google memeriksa halaman itu **sudah hidup** saat alamatnya didaftarkan. Karena itu urutan yang **aman dan tidak mungkin gagal** adalah: **buat dulu halaman `/privacy` dan `/terms`-nya, baru daftarkan alamatnya.** Kalau kau ingin mencoba lebih cepat, alamat boleh diisi lebih dulu — tapi bila publikasinya ditolak, inilah tersangka pertamanya.

9. Klik **SAVE**.

#### 0c-4 · Pastikan aplikasinya boleh dipakai semua sekolah — bukan "Testing"

10. Buka **`https://console.developers.google.com/auth/audience`**
11. Periksa **Publishing status**:
   - **Testing** → hanya akun yang kau daftarkan di **Test users** yang bisa login. Jumlah test user terbatas, jadi **tidak cukup untuk 34 sekolah**. Tekan **PUBLISH APP**.
   - **In production** → beres, lanjut.

**Dan ini kabar bagusnya:** aplikasimu hanya memakai scope **`profile`** dan **`email`** (`server.js:2148`) — dua-duanya **non-sensitif**. Menurut panduan resmi Google, aplikasi yang hanya memakai scope non-sensitif **tidak memerlukan peninjauan/verifikasi** dan **langsung terbit** begitu tombol **Publish app** ditekan. *(Status "In production" muncul setelah menekan tombol itu — sumber: "Manage App Audience", diambil 2026-09-20.)*

> Kalau halaman itu masih berkata **"Google Auth platform not configured yet"**, ikuti wizard **GET STARTED**: App name → User support email → Audience → Contact Information → setujui kebijakan → **Create**.

#### Dua hal yang bikin "sudah disimpan tapi masih gagal"

- ⏳ **Perubahan perlu waktu.** Dokumentasi resmi Google: perubahan setelan ini bisa berlaku **5 menit sampai beberapa jam**. Jadi kalau langsung gagal, **tunggu dulu** — belum tentu salah.
- 📏 **Aturan alamat yang sah** (dokumentasi resmi): wajib `https://` (`localhost` dikecualikan), **tidak boleh alamat IP mentah**, tidak boleh wildcard `*`, tidak boleh fragmen `#`, ujung domain harus ada di *Public Suffix List* — **`.my.id` memenuhi itu**.

> ⚠️ **Risiko khusus untuk model hemat biaya ini — jangan diabaikan.** Dokumentasi resmi Google menyatakan **client OAuth yang tidak dipakai selama 6 bulan akan dihapus otomatis** (email peringatan dikirim **30 hari sebelumnya**). Kalau server ditidurkan lama dan **tidak ada login sama sekali dalam 6 bulan**, client-nya bisa hilang — dan seluruh login sekolah berhenti. Jadi: **jangan abaikan email peringatan dari Google**, atau jadwalkan login percobaan secara berkala. *(Ini persis jenis hal yang baru ketahuan saat sekolah pertama gagal login.)*

### 0d. Dua pekerjaan kode — keduanya pekerjaan SAYA

Kau **tidak perlu menyentuh apa pun** di sini. Ada **dua** pekerjaan kode yang belum selesai, dan keduanya menahan langkah berikutnya:

**0d-1 · Halaman `/privacy` dan `/terms`** *(ini yang diminta di 0c-3)*

- Aplikasimu **belum punya** kedua rute itu (diperiksa 2026-09-20: tidak ada rute `/privacy` maupun `/terms` di `server.js`), padahal Google meminta alamatnya saat mengisi **Branding**.
- Rencana: tambahkan **dua halaman sederhana yang benar-benar bisa dibuka**, isinya menjelaskan **data apa yang disimpan** aplikasi ini *(login Google: nama + email; data keuangan sekolah)* dan **bagaimana data itu dikelola**.
- Isinya adalah **pernyataan resmi**, jadi **draf saya harus kau setujui lebih dulu** sebelum dipakai — jangan langsung kupasang.
- **Status: BELUM dikerjakan.**

**0d-2 · Perluasan cadangan `template/current.xlsx`** *(B.7 nomor 7)*

- **Masalahnya:** `template/current.xlsx` (8,63 MB) adalah **buku akun seluruh sekolah** (username, hash sandi, peran). Berkas itu **tidak ada di git** (masuk `.gitignore`) dan **tidak disentuh** `scripts/backup-restore.js` — jadi **saat ini tidak punya cadangan sama sekali**.
- **Kenapa mendesak:** model hemat biaya ini menggantungkan server pada **saldo**. Kalau VM di-*terminate* karena saldo habis, buku akun itu **hilang** dan semua akun sekolah harus dibuat ulang.
- **Rencananya:** perluas `scripts/backup-restore.js` + `scripts/test-backup-restore-contract.js` supaya berkas itu ikut tersalin ke luar server, dibuktikan lewat **latihan pulih sungguhan**. Berkasnya **tetap di `.gitignore`** — yang diperlukan salinan, bukan commit.
- **Status: BELUM dikerjakan** (B.7 nomor 7).

### 0e. Saldo IDCloudhost → tahap C

Rinciannya di **Langkah 1b**. Ringkasnya: **min. Rp55.000** untuk memenuhi syarat promo **FREE CREDIT**, isi **± Rp100.000** supaya cukup sekitar 1 bulan pemakaian, dan **masukkan `Campaign Code`** — kodenya cari di halaman promo resmi.

### 0f. Akun admin 1 kecamatan

Siapkan **satu akun admin kecamatan (Purwadadi)** untuk **uji beban** di **B.7 nomor 18**. Tanpa akun ini uji beban tidak bisa jalan — dan keputusan naik RAM/kapasitas jadi sekadar menebak.

### Yang TIDAK boleh ikut diunggah ke server

Diukur 2026-09-19 — ini yang membuang ruang diska tanpa guna:

| Folder | Ukuran | Alasan |
|---|---|---|
| `.git/` | **416,7 MB** | riwayat git, tidak dibutuhkan untuk menjalankan aplikasi |
| `docs/` | **170,4 MB** | dokumen kerja, bukan bagian aplikasi |
| `node_modules/` | **176,8 MB** | dipasang ulang di server (`npm ci`) |
| `_private/` | **29,1 MB** | berkas privat lokal |
| `backup/` | **69,5 MB** | cadangan lokal |
| `template/backups/` | **8,34 MB** | sisa migrasi sandi — **memuat sandi sekolah dalam teks biasa**, jangan disebar |

Yang **harus** ikut: `server.js`, `lib/`, `scripts/`, `public/`, `package.json`, `package-lock.json`, dan **`template/` (7 berkas, 49,2 MB)**.

---

## Langkah 1 — Daftar akun, isi saldo, lalu deploy VM

*(Mengikuti panduan resmi "Cara Order Cloud VPS eXtreme IDCloudHost" — 21 Mei 2025, diperbarui 27 Nov 2025. **Urutannya penting: saldo diisi SEBELUM deploy.**)*

### 1a. Daftar akun (gratis)

1. Buka **https://console.idcloudhost.com** → pilih menu **Sign Up** → isi formulir pendaftaran.
2. Buka email yang masuk → klik **Confirm My Account** → kau diarahkan kembali ke Console untuk login.
3. Login → isi **nama lengkap** → **Continue**.

> **Dua jalur pendaftaran yang berbeda.** Tombol **Login → create a new account** di halaman utama `idcloudhost.com` mengarah ke **Client Area**; sedangkan console VPS memakai pendaftaran di `console.idcloudhost.com`. Untuk keperluan ini pakai jalur **Console**.

### 1b. Isi saldo — di sinilah uang keluar

4. Pilih **metode pembayaran** → isi saldo billing. Kata panduan resminya: *"Saldo ini akan digunakan untuk deploy VPS."*
5. **Manfaatkan promo.** Panduan resmi menyebut pengguna baru / billing account baru bisa mendapat **FREE CREDIT** dengan syarat **top up pertama minimal Rp55.000** dan **memasukkan kode promo pada kolom `Campaign Code`**. **Kode aktifnya cari sendiri di halaman promo resmi** — **jangan pakai kode yang tidak jelas asalnya**, dan periksa betul tulisannya (panduan menyarankan refresh halaman atau hubungi support bila bonus tidak muncul).
6. Klik **Complete Sign Up** → akun siap dipakai deploy.

> ✅ **TERKONFIRMASI 2026-09-20 — promonya nyata dan ukurannya jelas.** Pemilik melakukan **top up pertama Rp55.000** dengan Campaign Code, dan saldo menjadi **Rp155.000** — jadi bonus yang masuk **Rp100.000**. Ini menghapus keraguan yang dulu saya tulis ("periksa betul, bonusnya mungkin tidak muncul"): dengan kode promo yang benar, **Rp55.000 → Rp155.000**.

**Berapa yang diisi pertama kali?** Saldo pemilik **Rp155.000** (top up Rp55.000 + bonus Rp100.000, terkonfirmasi 2026-09-20).

- **Harga yang berlaku: Rp149.000/bulan ≈ Rp204/jam** — **sama untuk ketiga kelas server**, karena yang menentukan harga adalah **Ukuran**, bukan kelas (dibuktikan dua tangkapan layar pemilik, 2026-09-20).
- **Daya tahan saldo: ≈ 1,04 bulan** pemakaian penuh (Rp155.000 ÷ Rp149.000) — atau **≈ 31,7 hari** pada Rp204/jam. Itu **pas-pasan** untuk **1 bulan uji beban** (keputusan 89) dan **tanpa sisa untuk uji ulang** → **top up lagi sebelum uji beban selesai**, jangan menunggu saldo mendekati nol (saldo habis = VM di-*terminate*). **Penghematannya lewat `Stop`**: matikan VM saat tidak dipakai, saldo bertahan jauh lebih lama. **Tidak ada penghematan lewat kelas server** — itu sudah terbukti tidak mengubah harga.
- **VM di-stop** hanya menagih penyimpanan: **perkiraan Rp6.250–12.500/bulan** untuk disk 20 GB *(dari jawaban support; satuan per-GiB belum dikonfirmasi tertulis)*. **Bukan Rp20.500/bulan** seperti yang sempat saya tulis di baris ini — **angka lama itu salah hitung**: Rp0,856/jam × 720 jam = **Rp616**, bukan Rp20.500.

### 1c. Deploy VM

7. Klik tombol **Deploy VM**.
8. **`Jenis`** (Inggris: `Type`) → pilih **`Sistem operasi`**; lalu **`Sistem Operasi`** → **Ubuntu** versi **24.04 LTS** (64-bit). ✅ **Dikonfirmasi dari tangkapan layar pemilik 2026-09-20 — pilihannya sudah BENAR.**

    > ⚠️ **Jangan tersesat di kolom `Jenis`** — tiga pilihannya:
    > - ✅ **`Sistem operasi`** — VM kosong, OS saja. **Inilah yang kita pakai** (nginx, Node 22, dan aplikasi kita pasang sendiri di Langkah 3–7).
    > - ❌ **`Katalog aplikasi`** — VM dengan aplikasi siap pakai. **Bukan** yang kita mau: aplikasi kita milik sendiri, bukan dari katalog mereka.
    > - ❌ **`Disk kosong (untuk booting ISO)`** — untuk memasang dari ISO sendiri. Tidak perlu.
    >
    > **OS-nya jangan diganti:** hindari Debian/CentOS/AlmaLinux/CloudLinux/Rocky/Kali/Windows. **Seluruh panduan ini ditulis untuk Ubuntu** (`apt`, `systemd`, `certbot --nginx`, NodeSource) — ganti OS berarti seluruh Langkah 2–11 harus kau sesuaikan sendiri.

9. **`Lokasi`** → **Indonesia → `SouthJKT-a`**. Ini bukan pilihan — panduan resmi menyatakan *"VPS eXtreme hanya tersedia di South-JKT"*. ✅ **Dikonfirmasi dari layar pemilik: opsi `Singapura` tampil nonaktif/abu-abu, dan `SouthJKT-a` sudah terpilih benar.**
10. **Kolom `Kelas server` (Inggris: `Server class`)** menampilkan **tiga kartu**: **`Dasar Standar`** · **`Intel eXtreme`** (*"5x Lebih Cepat"*) · **`AMD eXtreme`** (*"6x Lebih Cepat"*). **Klik `AMD eXtreme`.**

    > 📌 **Kenapa BUKAN `Dasar Standar`: harga ketiganya SAMA.** Diverifikasi dari **tangkapan layar console pemilik sendiri (2026-09-20)**: dengan `Dasar Standar` dipilih maupun `AMD eXtreme` dipilih, kartu **`Ukuran` menampilkan harga yang identik**. Jadi membayar jumlah yang sama untuk CPU yang lebih lambat itu **sia-sia** → ambil **`AMD eXtreme` (6x)**, yang tertinggi di antara ketiganya.
    >
    > 📌 **Soal nama kolom:** panduan resmi order Cloud VPS eXtreme menulis *"Pilih jenis prosesor: Intel atau AMD"* ([tautan](https://idcloudhost.com/panduan/order-cloud-vps-extreme/)) dan **tidak menyebut opsi termurah sama sekali** — itulah sebabnya kolom ini sulit ditemukan. Nama yang sebenarnya (**`Kelas server`** / **`Server class`**) terbaca di panduan resmi lain ([Cara Install WAHA](https://idcloudhost.com/panduan/cara-install-waha-di-idcloudhost/)). Urutan layar: **Lokasi → Kelas server → Ukuran → Public IPv4 → VPC network**.

11. **Lihat kartu `Ukuran` (Inggris: `Size`)** — di situlah **CPU / RAM / DISK** dan **harganya** muncul. Pilih **2 CPU / 2 GB RAM / 20 GB DISK** (keputusan 77 & 101) = **Rp149.000/bulan · Rp204/jam**. **Angka di kartu `Ukuran` itulah satu-satunya yang sah.**

    > ⚠️ **Kartu termurah (1 CPU / RAM 1 GB / 20 GB, Rp132/jam) tampil TERCORET dan abu-abu** di layar pemilik — tampaknya **tidak bisa dipilih**. Kalau memang begitu, **titik terendah yang tersedia adalah Rp149.000/bulan** — dan itu memang yang dibutuhkan, karena **RAM 1 GB tidak cukup** untuk aplikasi ini.
    >
    > ⚠️ **Harga di halaman harga resmi TIDAK sama dengan console.** Halaman itu menulis **Basic Standard 2/2/20 = Rp87.000/bulan** dan memperingatkan sendiri *"harga yang ditampilkan adalah simulasi"*; di console pemilik, **2/2/20 = Rp149.000**. **Pegang angka console, buang angka halaman harga.**

    > 📌 **`Public IPv4`**: centang **"Create a public IPv4 address for the resource"** — di layar itu tertulis **Free**. Alamat IP-nya baru muncul **setelah VM dibuat** (lihat **1d**).
12. Tempel **kunci SSH publik** (isi `bosp_vps.pub` dari Langkah 0). Kalau panel memaksa kata sandi root, isi yang kuat lalu **segera** ganti ke kunci setelah bisa masuk.
13. **Tunggu proses build selesai** (status berubah dari *Building* menjadi **Running**/*Active* — beberapa menit).

### 1d. Di mana alamat IP publiknya?

**Di Console, bukan di email, bukan di halaman invoice.**

14. Login **`https://console.idcloudhost.com`** → buka menu **Compute** (di sebagian tampilan bernama **Virtual Machine**).
15. **Daftar VM** langsung menampilkan kolom **Public IPv4** — itu alamat IP-nya. Kalau statusnya masih *Building*, tunggu sampai **Running**.
16. **Klik nama VM-nya** → halaman **detail** menampilkan **Public IP**, plus *username* dan informasi lain VM itu.

Bentuknya **4 kelompok angka**, mis. `103.150.xx.xx` — **salin utuh**, itu yang dipakai untuk `ssh root@<IP>`.

> ⚠️ **JANGAN klik "unassign" / ikon *disable* pada Public IPv4.** Menurut panduan resmi IDCloudhost, **IP publik yang tidak terpasang ke VM ditagih Rp25.000/bulan**. Kalau IP-nya terlepas, kau kehilangan alamatnya **dan** kena biaya tambahan.
>
> ⚠️ **Jangan menekan Delete pada VM** untuk apa pun. **Stop** = mesin mati, data tetap ada, tagihan hanya penyimpanan. **Delete = permanen, data hilang.**

> **Stop vs Delete:** **Stop** = mesin mati, diska tetap ada, tagihan hanya penyimpanan. **Delete** = permanen, data hilang. Untuk menghemat, selalu **Stop** — dan **jaga saldo selalu tersedia** supaya VM tidak di-*terminate*.

---

## Langkah 2 — Masuk pertama & pengerasan dasar

### 🔴 PRASYARAT YANG BELUM TERPENUHI — kunci ditolak server (diagnosis 2026-09-20)

**Gejala:** perintah masuk terus dijawab

```
root@103.55.37.172: Permission denied (publickey,password).
```

**Yang SEHAT** (diperiksa agen langsung dari laptop pemilik): port 22 terbuka · banner IDCloudhost muncul · `SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.19` (Ubuntu 24.04 LTS) · **pasangan kunci lokal utuh** — `bosp_vps` (444 byte) dan `bosp_vps.pub` (91 byte) punya fingerprint **sama**: **`SHA256:Qexzi1uuW1QC9I8OTPUgX9JXAbEm+atkt/AootlU5Gw`**.

**Diagnosis — keluaran `ssh -v` berbicara sendiri:**

```
debug1: Next authentication method: publickey
debug1: Offering public key: C:\Users\USER\.ssh\bosp_vps ED25519 SHA256:Qexzi1uuW1QC9I8OTPUgX9JXAbEm+atkt/AootlU5Gw
debug1: Authentications that can continue: publickey,password
root@103.55.37.172: Permission denied (publickey,password).
```

1. 🔄 **DIBATALKAN LAGI (paling akhir, 2026-09-20) — kunci privat MEMANG ber-kata-sandi.** Bukti langsung dari layar pemilik: `ssh -i ~/.ssh/bosp_vps daryatna@103.55.37.172` menampilkan **`Enter passphrase for key 'C:\Users\USER\.ssh\bosp_vps':`**. Jadi hipotesis **pertama** agen ("kata sandi pada kunci privat") **BENAR**, dan "koreksi" agen di atasnya — yang menyatakan kunci **tidak** ber-kata-sandi — **adalah yang keliru**. **Kesalahan cara berpikir agen:** menyimpulkan dari keluaran `ssh -v` yang **sudah tidak bisa dibaca ulang** untuk diperiksa, lalu mengutipnya sebagai bukti. **Aturan baru: jangan mengutip bukti dari keluaran alat yang sudah tidak bisa dibaca ulang — kalau tidak bisa ditunjukkan, jangan disebut "terbukti".**
2. ❌ **Server MENOLAK kunci itu.** Tidak ada baris `Server accepts key`; server langsung menawarkan metode lain. Artinya: **kunci publik yang benar-benar terpasang di VM BUKAN `bosp_vps.pub`.**
3. ⚠️ **Server masih menerima `password`** → kemungkinan besar **ada kata sandi root** yang dibuat saat deploy.

**Kesimpulan: masalahnya bukan di laptop pemilik, melainkan di kunci yang terpasang di VM.** Dua tempat yang harus dicurigai: (a) isi kolom SSH key saat deploy, (b) daftar kunci di console — pemilik melaporkan sempat memasukkan kunci **dua kali** dan tidak bisa menghapusnya.

#### ⚠️ KOREKSI KEDUA (2026-09-20): kemungkinan besar pengguna BUKAN `root`

Pemilik mencoba `ssh root@103.55.37.172` **dan tetap ditolak**. Penyebab paling masuk akal — **dan ini kesalahan dokumen agen:**

Jalur deploy Cloud VPS IDCloudhost meminta **`Username` + `Password` sendiri**. Panduan resmi mereka mencontohkan `ssh wahu@103.67.78.94` — **bukan `root`**. Langkah 1c/1d dokumen ini **tidak pernah menyuruh mencatat nama pengguna itu**, dan Langkah 2 **langsung memakai `root@`**. Kalau `PermitRootLogin` dimatikan di image tersebut, `root` akan **selalu** gagal walaupun daftar metode sshd tetap berbunyi `publickey,password` — **persis gejala yang kita lihat.**

**Kredensialnya ada di console, bukan di tebakan:**

1. Buka **Console → Compute / Virtual Machine** → **klik nama VM-nya**
2. Halaman **detail VM** menampilkan **Username** dan **Password** (panduan resmi IDCloudhost: *"Selain Username dan Password yang dimasukkan sebelumnya…"*)
3. **Catat keduanya** → itulah yang dipakai untuk masuk

> **Ini kelalaian dokumen yang saya akui:** seluruh Langkah 2 ditulis dengan asumsi `root` + kunci. **Yang benar: Username + Password dari halaman detail VM harus dicatat sejak Langkah 1d.**

#### 🐞 Kalau daftar VM di console error — halaman detail tak bisa dibuka

Gejala yang dialami pemilik 2026-09-20 — panel daftar VM menampilkan:

```
Terjadi kesalahan :
Gagal menjalankan 'removeChild' pada 'Node': Node yang akan dihapus bukan anak dari node ini. (NotFoundError)
```

**Ini bug TAMPILAN (front-end) milik console IDCloudhost — bukan server pemilik, bukan akunnya, bukan kesalahannya.** `NotFoundError` dari `removeChild` adalah galat **JavaScript**: skrip halaman mencoba menghapus elemen DOM yang sudah tidak ada — biasanya karena data daftar gagal dimuat ulang, tab yang sudah lama terbuka, atau **ekstensi peramban** yang menyisipkan elemen ke dalam halaman. **Akibatnya: daftar VM kosong → halaman detail VM tak bisa dibuka → `Username`/`Password` tak bisa dibaca.**

**Urutan perbaikan, dari yang paling murah:**

1. **Muat ulang keras**: `Ctrl + Shift + R` — **jangan** sekadar F5
2. **Keluar lalu masuk lagi** ke console
3. **Jendela Incognito/Private** — ekstensi (penerjemah, pemblokir iklan, pengelola sandi) adalah penyebab tersering galat `removeChild`. Kalau di Incognito normal → **matikan ekstensi** di jendela biasa
4. **Peramban lain** (Edge/Firefox) atau perangkat lain
5. **Masih error?** Ini bug di sisi mereka → **support IDCloudhost 24/7**

> **DIKOREKSI 2026-09-20 (malam): halaman detail VM TIDAK selalu menampilkan `Password`.** Kata pemilik: *"pass gua masih hapal bru, cuma kalau nyari di halaman yang lu tunjukan kagak ada"* — jadi **kata sandinya sendiri TIDAK hilang**; yang tidak ketemu adalah **`Username`**-nya. Klaim saya sebelumnya ("halaman detail VM menampilkan Username dan Password") berasal dari panduan resmi yang memakai jalur **App Catalog** — **tidak berlaku untuk VM yang dibuat lewat `Jenis` = `Sistem operasi`**.
>
> **Karena kata sandi sudah diingat, yang perlu dicari HANYA nama penggunanya.** Tiga tempat, berurutan:
>
> 1. **Halaman detail VM** — cari kolom **`Username`** saja (kolom `Password` mungkin memang tidak ada untuk VM jenis ini)
> 2. **Email konfirmasi dari IDCloudhost** saat VM dibuat — cari di kotak masuk kata kunci **IDCloudhost**, **Cloud VPS**, atau **VM**. Banyak panel mengirim rincian akses (pengguna, kata sandi, IP) ke email
> 3. **Ingatan pemilik sendiri** — kolom `Username` itu diisi pemilik saat deploy, jadi namanya pilihannya sendiri
>
> **Setelah dapat, uji langsung:** `ssh <username-itu>@103.55.37.172` → masukkan kata sandi yang sudah diingat.
>
> **Kalau `Username` tetap tidak ketemu / catatan deploy memang tidak pernah menanyakan `Username`:** berarti VM dibuat **hanya dengan kunci** (memakai `root`). Dalam hal itu, kuncinya belum terpasang dengan benar → cari tombol **Reset password / Reset Root Password** di halaman VM, atau minta support memasang kunci publik **`SHA256:Qexzi1uuW1QC9I8OTPUgX9JXAbEm+atkt/AootlU5Gw`**.

#### 🎯 TEMUAN AKHIR 2026-09-20 — dan sudah TERLAKSANA: penggunanya `daryatna`

**✅ BERHASIL MASUK 2026-09-20.** Pemilik login memakai **kata sandi yang ia ingat**, dan dashboard sambutan IDCloudhost menampilkan:

| | |
|---|---|
| Hostname | **`web-kertas-kerja`** |
| OS | **Ubuntu 24.04.5 LTS** · kernel `6.8.0-139-generic` |
| IP | privat `10.175.213.3` · **publik `103.55.37.172`** |
| RAM | **1,9 G** · **Disk 19 G** → **spec 2 GB / 20 GB terkonfirmasi benar** |

> **⚠️ Prompt-nya `$`, bukan `#`** → **`daryatna` adalah pengguna BIASA, bukan root.** Karena itu **Langkah 2 WAJIB diawali `sudo -i`**; tanpa itu `apt-get`, `useradd`, `ufw`, dan `fallocate` akan gagal.

Pemilik mengonfirmasi: kolom **`Username`** saat deploy diisi **`daryatna`**. **Agen menguji langsung `ssh -i bosp_vps daryatna@103.55.37.172` → tetap `Permission denied (publickey,password)`.** Artinya **kunci memang tidak terpasang**, untuk pengguna mana pun — **bukan** sekadar `root` yang diblokir. **Karena kata sandi pemilik masih diingat, jalur tercepat adalah masuk dengan kata sandi**, lalu memasang kuncinya.

**Urutan yang ditempuh:**

1. `ssh daryatna@103.55.37.172` → masukkan **kata sandi yang diingat**
2. Setelah masuk → `sudo -i` (Langkah 2 butuh root: `apt-get`, `useradd`, `ufw`, `fallocate`)
3. Dari **PowerShell baru** di laptop, pasang kunci yang benar:
   ```powershell
   Get-Content $env:USERPROFILE\.ssh\bosp_vps.pub | ssh daryatna@103.55.37.172 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
   ```
4. Uji: `ssh -i $env:USERPROFILE\.ssh\bosp_vps daryatna@103.55.37.172` → harus masuk **tanpa** diminta kata sandi
5. **Kalau kata sandi ditolak juga** → kemungkinan yang diingat adalah kata sandi **akun IDCloudhost**, bukan kata sandi VM → jalan terakhir: **Reset password** di panel, atau **bangun ulang VM** (belum ada apa pun terpasang, jadi tidak ada yang hilang)

#### 🔑 KEPUTUSAN FINAL: pakai kunci BARU tanpa passphrase untuk otomatisasi

**Hasil uji agen (satu koneksi saja, sengaja dihemat agar tidak memicu pemblokiran):**

- **Port 22 masih melayani** → banner `SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.19` muncul = **tidak ada pemblokiran** (fail2ban/rate-limit) terhadap IP laptop
- **Pengguna `daryatna` menerima `publickey,password`** — dibuktikan `ssh -o PreferredAuthentications=none daryatna@103.55.37.172` → `daryatna@103.55.37.172: Permission denied (publickey,password).`
- Percobaan dengan kunci lama berakhir **`Connection closed by 103.55.37.172 port 22`** — bukan `Permission denied`, melainkan koneksi **ditutup server pada tahap autentikasi**. Penyebab pastinya belum dapat dipastikan (passphrase salah, atau kunci tidak terpasang sehingga jatah percobaan habis lalu server menutup koneksi). **Tidak dilanjutkan** — mengejar kunci ini tidak deterministik.

**Cacat rencana yang baru disadari:** kunci lama **ber-passphrase**, jadi **setiap login tetap menanyakan passphrase — agen pun tidak bisa mengetiknya.** Rencana "pasang kunci lalu agen ambil alih" **tidak bisa jalan dengan kunci lama**, meskipun kuncinya berhasil dipasang.

**Keputusan: buat kunci baru TANPA passphrase, khusus untuk otomatisasi.** Tiga perintah, tanpa hak Administrator, hasilnya pasti:

1. `ssh-keygen -t ed25519 -f $env:USERPROFILE\.ssh\bosp_vps2 -C "bosp-vps-baru"` → **Enter dua kali** (kosongkan passphrase)
2. `Get-Content $env:USERPROFILE\.ssh\bosp_vps2.pub | ssh daryatna@103.55.37.172 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"` → **kata sandi VM sekali** (tidak tampil saat diketik)
3. `ssh -i $env:USERPROFILE\.ssh\bosp_vps2 daryatna@103.55.37.172 "echo TERHUBUNG"` → harus tercetak **`TERHUBUNG`**

> **Konsekuensi keamanan yang dinyatakan terbuka:** kunci tanpa passphrase berarti **siapa pun yang memegang berkas `bosp_vps2` bisa masuk server tanpa kata sandi tambahan**. Untuk laptop pribadi ini umumnya dapat diterima; **kalau pemilik ingin lebih ketat**, jalur alternatifnya adalah memuat kunci ber-passphrase ke `ssh-agent` sekali — tapi itu **butuh hak Administrator** (`Start-Service ssh-agent`).

#### Cara masuk — dari yang paling cepat

1. **Pakai Username + Password dari halaman detail VM** (jangan `root`, kecuali console memang menulis `root`):
   ```
   ssh <USERNAME_DARI_CONSOLE>@103.55.37.172
   ```
   Server akan meminta kata sandi → masukkan yang tertera di halaman itu. Berhasil → lanjut ke nomor 2.
2. **Pasang kunci yang benar**, dari PowerShell di laptop (kunci publik dialirkan, tidak perlu ditempel manual):
   ```powershell
   Get-Content $env:USERPROFILE\.ssh\bosp_vps.pub | ssh <USERNAME>@103.55.37.172 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
   ```
3. **Bandingkan fingerprint di console.** Buka daftar SSH key di console dan bandingkan dengan **`SHA256:Qexzi1uuW1QC9I8OTPUgX9JXAbEm+atkt/AootlU5Gw`**. Kalau yang terpasang berbeda, **itulah bug-nya**.
4. **Tidak punya kata sandi?** Pakai **Console/VNC per-VM** di panel IDCloudhost — ia memberi terminal langsung di browser — atau **reset kata sandi root** dari panel.
5. **Semuanya gagal?** Hubungi **support IDCloudhost (24/7)**: minta kunci publik di atas dipasang, atau kata sandi root VM-nya direset.

> **Catatan — DIKOREKSI LAGI:** kuncinya **ber-kata-sandi**, jadi **`ssh-agent` kembali relevan** — memuat kunci sekali membuat kau (dan agen) tidak perlu mengetik passphrase berulang kali.
>
> **Yang sekarang BELUM pasti:** apakah kunci itu **sudah terpasang** di server. Bukti lama yang menyatakan "server menolak kunci" **TIDAK SAHIH** — diuji dengan opsi `BatchMode`, dan `BatchMode` **mati total ketika kunci ber-kata-sandi** (kunci tidak pernah ditawarkan, lalu muncul `Permission denied`). **Kemungkinan besar kunci sudah terpasang dengan benar** dan yang kurang hanya passphrase-nya.
>
> **Uji penentu, satu perintah:** `ssh -i ~/.ssh/bosp_vps daryatna@103.55.37.172` → masukkan **passphrase**. Masuk = kunci terpasang benar (selesai). `Permission denied` = baru kunci memang tidak terpasang.

### ⚡ Cara cepat — SATU blok tempel, bukan 24 baris terpisah

Pemilik tersesat ketika Langkah 2 disajikan sebagai 24 baris terpisah (*"kagak ngerti gua bro langkah selanjutnya itu"*). Karena itu ada dua cara. **Cara cepat (disarankan):**

**Langkah pertama — masuk (kau yang mengetik, karena ada kata sandi kunci):**

```bash
ssh -i ~/.ssh/bosp_vps root@<IP_VPS>
```

**Langkah kedua — setelah prompt berubah jadi `root@...:~#`, tempel SELURUH blok berikut sekaligus lalu Enter.** Ini **satu skrip**, bukan 24 perintah terpisah. `set -e` membuatnya berhenti sendiri kalau ada yang gagal, dan tiap bagian mencetak penanda `===[ n/6 ]===` supaya jelas sudah sampai mana:

```bash
set -e
export DEBIAN_FRONTEND=noninteractive

echo "===[ 1/6 ]=== perbarui sistem - BISA 2-5 MENIT, jangan tutup jendela"
apt-get update -qq
apt-get -y -o Dpkg::Options::="--force-confdef" -o Dpkg::Options::="--force-confold" upgrade

echo "===[ 2/6 ]=== zona waktu"
timedatectl set-timezone Asia/Jakarta
date

echo "===[ 3/6 ]=== pengguna bosp + kunci SSH"
id bosp >/dev/null 2>&1 || useradd -m -s /bin/bash -G sudo bosp
mkdir -p /home/bosp/.ssh
cp /root/.ssh/authorized_keys /home/bosp/.ssh/authorized_keys
chown -R bosp:bosp /home/bosp/.ssh
chmod 700 /home/bosp/.ssh
chmod 600 /home/bosp/.ssh/authorized_keys

echo "===[ 4/6 ]=== tembok api"
ufw allow OpenSSH >/dev/null
ufw allow 80 >/dev/null
ufw allow 443 >/dev/null
ufw --force enable
ufw status verbose | head -12

echo "===[ 5/6 ]=== swap 2 GB"
if swapon --show 2>/dev/null | grep -q swapfile; then echo "swap sudah aktif, dilewati"; else
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
fi
grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
sysctl -w vm.swappiness=10 >/dev/null
grep -q '^vm.swappiness' /etc/sysctl.conf || echo 'vm.swappiness=10' >> /etc/sysctl.conf

echo "===[ 6/6 ]=== PEMERIKSAAN HASIL"
free -m
echo "--- kunci terpasang di root: jumlah baris + fingerprint ---"
wc -l /root/.ssh/authorized_keys
ssh-keygen -lf /root/.ssh/authorized_keys
echo "--- kunci milik pengguna bosp ---"
ls -l /home/bosp/.ssh/
test -f /var/run/reboot-required && echo ">>> PERLU REBOOT: jalankan:  reboot" || echo ">>> tidak perlu reboot"
echo "=== SELESAI ==="
```

> **Dua perbedaan dari daftar bertahap di bawah:** (a) `adduser` yang **interaktif** (minta kata sandi dua kali) diganti **`useradd -m -s /bin/bash -G sudo bosp`** — **tanpa kata sandi**, karena `bosp` masuk pakai kunci; ini lebih aman **dan** tidak bisa digantung oleh prompt; (b) seluruh langkah dibuat **idempoten** — aman dijalankan ulang kalau koneksi putus di tengah.
>
> **Kalau koneksi putus di tengah `apt-get upgrade`:** sambung lagi, jalankan `dpkg --configure -a`, lalu **ulangi seluruh blok** (aman, karena idempoten).

### 📋 Daftar perintah bertahap (versi panjang — kalau kau lebih suka satu per satu)

```bash
ssh -i ~/.ssh/bosp_vps root@<IP_VPS>

# 1) Perbarui sistem
apt-get update && apt-get upgrade -y

# 2) Zona waktu
timedatectl set-timezone Asia/Jakarta

# 3) Pengguna non-root untuk jalankan aplikasi
adduser bosp
usermod -aG sudo bosp

# 4) Pindahkan kunci SSH ke pengguna bosp (jalankan sebagai root)
mkdir -p /home/bosp/.ssh
cp ~/.ssh/authorized_keys /home/bosp/.ssh/authorized_keys   # kalau kunci sudah ada di root
chown -R bosp:bosp /home/bosp/.ssh
chmod 700 /home/bosp/.ssh && chmod 600 /home/bosp/.ssh/authorized_keys

# 5) Tembok api
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw --force enable
ufw status
```

> ### 🔑 Kunci SSH terpasang DUA KALI? **Aman — tidak perlu diapa-apakan**
>
> Pertanyaan pemilik 2026-09-20: *"gua masukan kunci SSH 2x ga papa kan. kirain yang tadi buat pertama kali kehapus ternyata masih tersimpan dan tidak bisa dihapus."*
>
> **Jawaban: tidak apa-apa.** Berkas `authorized_keys` memang **boleh memuat banyak baris**, dan kalau **baris yang sama muncul dua kali**, SSH tetap memakai salah satunya. **Kunci pribadimu tetap bisa masuk** — tidak ada yang rusak, tidak ada yang perlu diperbaiki. Duplikat kunci **tidak** memperlambat login dan **tidak** menimbulkan galat.
>
> **Yang perlu dipastikan cuma SATU hal: kedua baris itu kunci yang SAMA.** Setelah bisa masuk, jalankan:
>
> ```bash
> ssh-keygen -lf /root/.ssh/authorized_keys
> ```
>
> Kalau barisnya muncul **dua kali dengan fingerprint identik** → beres, biarkan saja. Kalau ada **fingerprint yang tidak kau kenali**, baru itu masalah (berarti ada kunci lain yang juga bisa login) dan baris itu harus dihapus.
>
> **Cara membersihkan (kalau memang mau):** buka dengan `nano /root/.ssh/authorized_keys`, hapus **satu** baris, simpan. Duplikat **tidak** wajib dibersihkan.
>
> **Soal "tidak bisa dihapus" di console:** itu **perilaku tampilan console saja** — kunci yang sudah menempel ke VM biasanya ditolak untuk dihapus dari daftar. **Itu tidak mempengaruhi apa pun.** Kunci di server dan daftar kunci di console adalah dua hal berbeda.
>
> **Catatan:** langkah **4** di atas menyalin `authorized_keys` root ke `/home/bosp/.ssh/`. Kalau root punya baris ganda, salinannya juga ganda — dan itu **tetap aman**. Kalau nanti kau membersihkan yang di root, **ulangi langkah 4** supaya salinan `bosp` ikut bersih.

**Swap 2 GB — wajib, bukan kemewahan.** RAM-nya cuma 2 GB, dan aplikasi ini **menahan unggahan di memori** (`multer.memoryStorage()` di `server.js:2213, 2217, 2375, 2519`; batas berkas 30 MB / 60 MB / 20 MB) plus `express.json({ limit: '25mb' })` di `server.js:431`. Tanpa swap, satu unggahan besar bisa mematikan prosesnya.

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
sysctl -w vm.swappiness=10
echo 'vm.swappiness=10' >> /etc/sysctl.conf
free -m   # pastikan baris Swap sudah 2047
```

---

> ### ⚠️ BATAS KEMAMPUAN AGEN (ditemukan 2026-09-20): perintah ber-`sudo` TIDAK bisa dijalankan agen
>
> **Diuji dan terbukti.** Seluruh perintah yang dimulai dengan `sudo` **ditolak kebijakan tool agen**:
>
> ```
> Error: Security check failed: ... policy forbids commands starting with 'sudo'
> ```
>
> Ini terjadi **walaupun** pengguna `daryatna` sudah punya **sudo tanpa kata sandi** (`sudo -n true` → `SUDO_TANPA_SANDI`). Jadi hambatannya bukan di server, melainkan di sisi agen.
>
> **Agen TIDAK mengakalinya** — tidak menyamarkan `sudo`, tidak memindahkannya ke dalam berkas skrip untuk menghindari pemeriksaan, dan tidak memindahkan hak akses ke root lewat jalur lain. Semua itu sama dengan menembus pengamanannya sendiri, dan tidak dilakukan.
>
> **Pola kerja baru sejak sini:**
>
> 1. **Agen menyiapkan skrip** — idempoten, `set -e`, penanda progres `===[ n/x ]===`
> 2. **Agen mengunggahnya** dengan `scp` ke beranda `daryatna`, lalu **memverifikasi tanpa menjalankan**: `file` (pastikan tidak CRLF) + `bash -n` (uji sintaks)
> 3. **Pemilik menjalankan SATU baris** di PowerShell:
>    ```
>    ssh -i $env:USERPROFILE\.ssh\bosp_vps2 daryatna@103.55.37.172 "sudo -n bash /home/daryatna/<skrip>.sh"
>    ```
> 4. **Agen memverifikasi hasilnya** lewat SSH biasa (perintah **tanpa** `sudo`) dan melaporkan apa adanya
>
> **Yang TETAP bisa dikerjakan agen sendiri** (tanpa `sudo`): membaca keadaan server, memverifikasi hasil, mengunggah berkas ke beranda `daryatna`, menjalankan `npm`, dan mengedit berkas milik `daryatna`.
>
> **Konsekuensi untuk penempatan aplikasi:** ringkasan di bagian akhir dokumen memakai **`/srv/bosp`** (dibuat root), sehingga langkah itu **butuh pemilik**. Kalau ingin lebih banyak bagian dikerjakan agen, aplikasi bisa diletakkan di beranda `daryatna` — **tetapi itu perubahan rencana dan harus diputuskan pemilik, bukan agen.**

> ### 🚨 TEMUAN PENTING 2026-09-20: VM ini TIDAK punya IPv6 — nginx gagal start karenanya
>
> **Gejala saat Langkah 3 dijalankan pertama kali:**
>
> ```
> nginx: [emerg] socket() [::]:80 failed (97: Address family not supported by protocol)
> Job for nginx.service failed because the control process exited with error code.
> dpkg: error processing package nginx (--configure): ... returned error exit status 1
> E: Sub-process /usr/bin/dpkg returned an error code (1)
> ```
>
> **Bukti penyebab — diverifikasi dari server, bukan dugaan:**
>
> | Pemeriksaan | Hasil |
> |---|---|
> | `/proc/sys/net/ipv6/conf/all/disable_ipv6` | **berkasnya tidak ada sama sekali** → seluruh pohon `/proc/sys/net/ipv6` tidak tersedia ⇒ kernel/VM **tanpa IPv6** |
> | `ip -6 addr show scope global` | **kosong** — tidak ada alamat IPv6 global |
> | Konfigurasi bawaan nginx | mendengarkan di `listen [::]:80` → gagal membuat socket IPv6 |
>
> **Akibat berantai:** paket `nginx` berhenti **setengah terpasang** (status dpkg **`iF`**), dan **Node.js 22 belum sempat dipasang** karena skrip berhenti di tahap 1.
>
> **Cacat yang saya akui:** dokumen ini **maupun skrip agen menganggap konfigurasi bawaan nginx pasti berhasil** — IPv6 tidak pernah dipertimbangkan sedikit pun. Sekarang dicatat.
>
> **Perbaikan — Langkah 3b** (`/home/daryatna/langkah3b-perbaiki-nginx.sh`, 99 baris, `bash -n` → SYNTAX-OK). Enam tahap: (1) cetak diagnosa lengkap, (2) **buang semua baris `listen ... [::]`** di seluruh `/etc/nginx` — cadangan ke **`/var/backups/nginx-ipv6/`** yang **sengaja diletakkan di luar `/etc/nginx`**, sebab berkas `.bak` di dalam `sites-enabled/` **akan ikut dimuat nginx** dan menimbulkan galat `duplicate default_server`, (3) `nginx -t`, (4) `dpkg --configure -a` untuk menyelesaikan paket tertunda, (5) `systemctl enable` + `restart nginx` + 20 baris log bila masih gagal, (6) lanjutkan **Node.js 22** + pemeriksaan akhir. Skrip ini **sengaja TANPA `set -e`** supaya satu kegagalan tidak menyembunyikan keadaan tahap lain — semuanya dilaporkan sekaligus.
>
> **⚠️ Berdampak ke langkah berikutnya:** konfigurasi nginx buatan kita (Langkah 7) **tidak boleh memakai `listen [::]`**, dan `certbot --nginx` harus dijalankan dengan sadar bahwa **hanya IPv4** yang tersedia.

## Langkah 3 — Pasang runtime & alat

```bash
apt-get install -y ca-certificates curl gnupg nginx postgresql-client

# Node.js 22 LTS (lokalmu jalan di v22.23.2 — samakan versinya)
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs

node -v    # harus v22.x
npm -v
pg_dump --version   # wajib ada — dipakai scripts/backup-restore.js
```

| Alat | Kenapa wajib |
|---|---|
| **Node.js 22 LTS** | `package.json` tidak mengunci `engines`, dan laptopmu di v22.23.2 — menyamakan versi menghindari beda perilaku |
| **`postgresql-client`** | `scripts/backup-restore.js` memanggil **`pg_dump`** dan **`psql`** (baris 76–77, 110–111). Tanpa ini cadangan & latihan pulih **gagal total** |
| **nginx** | pintu masuk HTTPS + penerus ke aplikasi |
| **`ca-certificates`/`curl`/`gnupg`** | untuk pemasangan Node dari repositori NodeSource |

**Catatan Certbot:** pasang lewat paket distro (`apt-get install -y certbot python3-certbot-nginx`) **atau** lewat snap seperti panduan resmi di **certbot.eff.org**. Pakai salah satu, jangan dua-duanya.

---

## Langkah 4 — Unggah kode ke server

**Penting:** proyek ini **tidak punya `git remote`** (diperiksa 2026-09-19: `git remote -v` kosong). Jadi **tidak bisa `git clone`** — kode diunggah langsung dari laptop.

### 4a. Bungkus di laptop (PowerShell, dari `D:\tes`)

```powershell
tar --exclude=.git --exclude=docs --exclude=node_modules --exclude=_private `
    --exclude=backup --exclude=template/backups --exclude=.env `
    -czf bosp-deploy.tar.gz .

scp bosp-deploy.tar.gz bosp@<IP_VPS>:/tmp/
```

*(Altérnatif kalau kau punya `rsync` di Git Bash: `rsync -avz --delete --exclude='.git' --exclude='docs' --exclude='node_modules' --exclude='_private' --exclude='backup' --exclude='template/backups' --exclude='.env' ./ bosp@<IP_VPS>:/srv/bosp/`)*

### 4a-bis. Kendala nyata saat mengunggah (2026-09-20) — wajib dibaca sebelum mengulang

1. **Batas 5 menit per perintah tool.** Unggahan **278 MB** (seluruh proyek, termasuk `Contoh File Pdf/`) **tidak muat** — kena batas waktu di tengah jalan dan berkas sisanya tertinggal di `/tmp`. Yang **berhasil**: **120 MB dalam 151 detik**. Jadi unggahan harus **dipecah** menjadi bagian yang masing-masing muat di bawah 5 menit.

2. **Proses latar belakang DIMATIKAN** ketika panggilan tool berakhir. Percobaan dengan `Start-Process -WindowStyle Hidden` sempat berjalan (20 MB dalam 25 detik) lalu **berhenti begitu panggilan selesai** — cara ini **tidak dapat dipakai**. (Terbukti: ukuran berkas di server **mandek** di 21.266.432 byte.)

3. **`Contoh File Pdf/` (160 MB) SENGAJA BELUM diunggah.** Bukti dari kode: folder itu **hanya** dibaca `findProjectPdf()` (`server.js:2637–2651`) untuk fitur **Review PDF**, dan kegagalannya **ditangani** (`catch (_) { continue; }`). Artinya **aplikasi tetap berjalan** tanpa folder itu — hanya berkas contohnya yang tidak dapat ditinjau. Kalau nanti diperlukan, unggah per subfolder: **ARKAS 18 MB · BHP GABUNGAN 61 MB · BKU GABUNGAN 78 MB · BKU SEKOLAH SEBELUM DIGABUNG 3 MB**.

4. **Perbaikan atas dokumen:** `npm ci` dijalankan **sebagai `bosp`** lewat **`runuser -u bosp --`**, **bukan sebagai root** seperti pada 4b di bawah. Kalau dijalankan sebagai root, seluruh `node_modules` menjadi milik root dan aplikasi yang berjalan sebagai `bosp` **bisa gagal membacanya**.

5. **`Akun Admin.xlsx` (berisi kredensial admin) TIDAK boleh ikut tarball.** Perintah `tar` pada 4a di bawah **tidak mengecualikannya** — itu **lubang pada dokumen ini**. Pemakaian yang benar: **sebutkan berkas yang diikutkan secara eksplisit** (daftar-masuk), bukan mengandalkan daftar pengecualian. Dibuktikan berhasil: tarball 243 entri, pemeriksaan otomatis menyatakan **BERSIH** (tanpa `.env`, `Akun Admin.xlsx`, `_private`, `node_modules`, `.git`).

6. **`data/referensi/` WAJIB ikut — ini pernah terlupakan dan bikin dua kolom kwitansi salah (2026-09-24).** `lib/kwitansi.js:40-42` membaca daftar acuan dari **folder sisi server** `data/referensi/` (bukan dari `public/`). Kalau folder itu tidak ada, `bacaDaftar()` menelan galat (`:47-56`) → `uraianRekening()`/`uraianKegiatan()` kosong → kolom **"Untuk Pembayaran"** dan **keterangan kegiatan** jatuh ke **uraian mentah baris BKU**. Dua berkas yang wajib ada: **`kode-rekening.json`** (29.336 B) dan **`kode-kegiatan.json`** (17.901 B). ⚠️ **Sumber yang SAH ada di `public/data/`** — kedua berkas itu **dilacak git** dengan hash `3e5d9ce9616c2c692f2fe7a46105960d11a1a161b4ac756c4b5e4a00490df47d` dan `d5399d22e607a4fe5d4c6f6b03a21b2e0f745a273e16c16239e9ae44edf1dee9`, **byte-identik** dengan `data/referensi/`. **`data/` di-`.gitignore` (`.gitignore:13`), jadi clone bersih TIDAK punya `data/referensi/` — salin dari `public/data/` saat memasang.** ✅ **SEJAK 2026-09-24 PENYALINAN ITU TIDAK LAGI WAJIB:** `lib/kwitansi.js:49` kini punya **jalur cadangan** `REFERENSI_CADANGAN` ke `public/data/`, jadi acuan **ikut sendiri bersama pemasangan kode**; penyalinan manual hanya menyisakan **peringatan cadangan di log** (sengaja, supaya penyimpangan tetap terlihat). Karena blok cadangan menyisipkan baris, `bacaDaftar()` yang dulu `:47-56` kini di **`:54-71`** (peringatan cadangan `:61`, peringatan gagal total `:68`), dan rantai `untukPembayaran` yang dulu `:262-266` kini di **`:276-279`**. Sesudah memasang, **restart layanan wajib** (daftar di-cache di memori dan `[]` bersifat *truthy*, jadi proses lama **tidak** akan memuat ulang). Cara memastikan sudah benar: `GET /api/kwitansi/acuan` menjawab `{"ok":true,"rekening":279,"kegiatan":169}`. Rincian lengkap: `docs/audit/AUDIT-GABUNGAN.md` bagian 12.

### 4b. Buka di server

```bash
sudo mkdir -p /srv/bosp && sudo chown bosp:bosp /srv/bosp
tar -xzf /tmp/bosp-deploy.tar.gz -C /srv/bosp
cd /srv/bosp && npm ci --omit=dev
ls template/    # harus ada current.xlsx + 6 template lain; TIDAK ada folder backups/
rm /tmp/bosp-deploy.tar.gz
```

**Unggah `.env` secara terpisah** (jangan pernah masuk tarball, jangan pernah masuk git):

```bash
# dari laptop:
scp .env bosp@<IP_VPS>:/tmp/bosp.env

# di server:
sudo mv /tmp/bosp.env /srv/bosp/.env
sudo chown bosp:bosp /srv/bosp/.env
chmod 600 /srv/bosp/.env      # rahasia: Google secret, Supabase service role, Midtrans server key
```

---

> ### ⏰ PRASYARAT DOMAIN — ternyata dibutuhkan LEBIH AWAL dari dugaan saya
>
> **Koreksi urutan 2026-09-20.** Semula saya menyatakan domain baru diperlukan di **Langkah 8**. **Itu keliru** — tabel di bawah ini ada di dokumen ini sendiri, dan artinya domain dibutuhkan **di Langkah 5**:
>
> | Kunci | Nilai | Kalau salah |
> |---|---|---|
> | `NODE_ENV` | `production` | pemeriksaan produksi **tidak berjalan sama sekali** |
> | `BASE_URL` | `https://<domain>` | gagal: *"BASE_URL production harus HTTPS"* |
> | `COOKIE_SECURE` | `true` | gagal: *"COOKIE_SECURE production harus true"* |
>
> Jadi **`scripts/deployment-check.js` menuntut `BASE_URL` ber-`https` saat mode produksi** ⇒ **domain diperlukan pada Langkah 5, bukan Langkah 8.**
>
> **Konsekuensinya: DNS A record sebaiknya dipasang SEDINI MUNGKIN**, karena propagasi DNS adalah bagian paling lama dan ia berjalan sendiri sementara kita mengerjakan langkah lain:
>
> | Tipe | Nama | Nilai |
> |---|---|---|
> | `A` | `@` (domain utama) | **`103.55.37.172`** |
> | `A` | `www` | **`103.55.37.172`** |
>
> **🚨 DIPERIKSA 2026-09-20 — record yang ada sekarang SALAH ALAMAT.** Domain yang dipakai: **`kertas-kerja.my.id`**. Resolusi lewat `1.1.1.1` menjawab:
>
> ```
> A  kertas-kerja.my.id      -> 103.214.112.181
> A  www.kertas-kerja.my.id  -> 103.214.112.181
> ```
>
> **`103.214.112.181` BUKAN VPS kita** — itu halaman parkir bawaan pendaftar domain. **Kedua record A itu harus DIUBAH menjadi `103.55.37.172`** (mengubah, bukan menambah record baru).
>
> **Kalau dibiarkan:** `certbot --nginx` **akan gagal** — tantangan HTTP-01 diarahkan ke server yang salah — dan `https://kertas-kerja.my.id` **tidak akan pernah** menunjuk ke aplikasi. Tambahan: **`103.55.37.172` dan `103.214.112.181` sama-sama milik IDCloudhost**, jadi ini murni salah pilih alamat, bukan salah penyedia.
>
> **CARA MEMPERBAIKI — temuan 2026-09-20 dari pemeriksaan peramban pemilik:**
>
> - **`my.idcloudhost.com` kini dialihkan ke `portal.idcloudhost.com`** (Client Area baru). Halaman `portal.idcloudhost.com/masuk` adalah form **email + sandi** biasa, dan form itu sendiri menulis: *"Pelanggan lama my.idcloudhost.com? Pakai email dan sandi yang sama."*
> - **Chrome pemilik TIDAK punya sesi login** IDCloudhost saat diperiksa ⇒ **perubahan DNS belum dapat dikerjakan agen**. Pemeriksaan **berhenti di dinding login tanpa mengetik atau meminta kata sandi apa pun**, sesuai aturan.
> - **Urutan yang benar:** pemilik **masuk sendiri** di Chrome → **baru** agen melanjutkan ke **Domain → DNS Management untuk `kertas-kerja.my.id`** dan mengubah record A-nya.
> - **Ada widget "Tantangan keamanan" Cloudflare** di halaman masuk — pemilik perlu menyelesaikannya sendiri.
> - **JANGAN menambah record A baru.** Yang lama harus **diubah**, sebab dua record A yang berbeda membuat domain menunjuk ke **dua alamat sekaligus** dan **tantangan HTTP-01 certbot akan gagal**.
>
> **📧 Email kontak yang ditetapkan pemilik 2026-09-20: `daryatna3@gmail.com`.** Dipakai untuk **dua** keperluan: (a) `certbot -m` — pemberitahuan kedaluwarsa sertifikat; (b) alamat kontak pada halaman **`/privacy`** dan **`/terms`** (pekerjaan **0d-1**). Karena itu **keputusan ini menutup dua hal sekaligus**.
>
> **🚨 TEMUAN BESAR — dari tangkapan layar pemilik, 2026-09-20: record A-nya `Proxied`.**
>
> Pemilik sudah membuka sendiri halaman pengelolaannya. Judul halamannya **"DNS — DNSCloudID"**, dengan nameserver **`rama.ns.dnscloud.id`** dan **`sari.ns.dnscloud.id`** — jadi zona DNS domain ini dilayani **DNSCloud.id**, bukan nameserver IDCloudhost biasa. Isi zonanya:
>
> | NAMA | TIPE | TTL | NILAI | PROXY |
> |---|---|---|---|---|
> | `@` | A | 300 | `103.214.112.181` | **`Proxied`** |
> | `@` | NS | 3600 | `rama.ns.dnscloud.id` · `sari.ns.dnscloud.id` | — |
> | `www` | A | 300 | `103.214.112.181` | **`Proxied`** |
>
> **Tiga konsekuensi yang harus dipahami sebelum Langkah 8:**
>
> 1. Karena **`Proxied`**, domain **TIDAK akan menyelesaikan ke `103.55.37.172`** walaupun nilai A-nya diubah — yang muncul adalah IP proksi DNSCloud.id. ⇒ **verifikasi dari luar lewat `Resolve-DnsName` tidak dapat dipakai** untuk memastikan perubahan berhasil.
> 2. **Tantangan HTTP-01 `certbot` harus melewati proksi.** Bisa berhasil (proksi umumnya meneruskan `/.well-known/acme-challenge/`), bisa juga tidak (bila proksi mengintersepsi atau mengalihkan ke HTTPS sendiri). **Belum dapat dipastikan dari luar.**
> 3. **Saran: matikan `Proxied` (jadikan DNS-only) pada kedua record A selama pemasangan awal.** DNS menunjuk langsung ke VPS, `certbot` bekerja normal, dan hasilnya bisa diverifikasi. Proksi dapat dinyalakan lagi setelah HTTPS terbukti jalan.
>
> **CARA MENGUBAH — ada jebakannya:**
>
> - **Cara mengubah — DIKOREKSI 2026-09-20 dari hasil kerja agen langsung di panel.** Klik tombol **`Ubah`** pada baris yang dituju; klik itu **memuat record tersebut ke form di bawah tabel** (Nama / Tipe / TTL / Nilai), lalu **`Simpan`** melakukan **upsert** ke `POST /api/saya/domain-portal/{id}/dns`. **Klaim saya sebelumnya — bahwa "form di bawah tabel MENAMBAH record sehingga timbul dua record A" — TERBUKTI SALAH.** Agen memverifikasi lewat dua cara: membaca handler React-nya, dan menghitung record setelah menyimpan — **jumlahnya tetap 3, tidak ada duplikat**. Form itu **adalah** form edit.
> - **TTL: paket Gratis DNSCloud.id menuntut TTL ≥ 900 detik.** Menyimpan `www` dengan TTL aslinya **300 ditolak** (`HTTP 400 — TTL terendah pada paket Gratis adalah 900 detik`), sehingga `www` disetel **3600** agar sama dengan `@`. Ini satu-satunya penyimpangan dari aturan "jangan sentuh TTL", dan **dipaksa oleh sistem**.
> - **Proxy TIDAK ada di dalam form edit.** Proxy diatur lewat tombol **`Proxied` pada kolom PROXY** (keterangan: *"Proxy menyala — klik untuk matikan (DNS kembali menerbitkan alamat asal)"*).
> - Yang diubah **hanya NILAI** pada kedua record A: `103.214.112.181` → **`103.55.37.172`**.
> - **Jangan sentuh** record `NS`, jangan ubah TTL, jangan ubah nameserver, jangan sentuh DNSSEC.
>
> **Dua pilihan bila domain belum siap:**
>
> 1. **Tunggu domain** — jalur dokumen: Langkah 5 diisi nilai produksi sebenarnya, selesai sekali jalan.
> 2. **Uji dulu tanpa mode produksi** — `NODE_ENV` dibiarkan kosong, `BASE_URL=http://103.55.37.172`, `COOKIE_SECURE=false`. Aplikasi jalan dan bisa dibuka lewat IP, **tetapi** `deployment-check.js` **tidak menjalankan pemeriksaan produksi**, dan **login Google tidak bisa** (Google hanya mengizinkan `http` untuk localhost). Setelah domain siap, ketiga nilai itu diganti.
>
> **⚠️ KOREKSI CATATAN LAMA.** `.env.example` menulis *"DATABASE_URL … sampai sekarang BELUM diisi"*. **Diverifikasi 2026-09-20 dengan membaca HANYA NAMA KUNCI (tanpa satu pun nilai): `DATABASE_URL` SUDAH ADA di `.env`.** Yang **benar-benar belum ada hanya tiga**: **`COOKIE_SECURE`**, **`BOSP_TEST_MODE`**, **`BOSP_ENFORCE_LIFETIME_QUOTA`**.

> ### 🧭 DUA berkas `.env` — jangan tertukar (ditegaskan 2026-09-20)
>
> | Berkas | Isinya | Boleh diubah? |
> |---|---|---|
> | **`D:\tes\.env`** (laptop) | konfigurasi **kerja lokal** — `BASE_URL=http://localhost:3000` | **JANGAN diubah.** Nilai itu **memang benar** untuk menjalankan aplikasi di laptop. |
> | **`/srv/bosp/.env`** (server) | konfigurasi **produksi** — `BASE_URL=https://kertas-kerja.my.id`, `COOKIE_SECURE=true`, dst. | Inilah yang dipakai aplikasi di server. **Sudah disetel Langkah 5.** |
>
> Pemilik sempat bingung pada 2026-09-20 karena membuka berkas **laptop** dan melihat `BASE_URL=http://localhost` — **itu benar dan harus dibiarkan begitu.** Aplikasi di server memakai berkasnya sendiri.
>
> **Cara memverifikasi `BASE_URL` di server TANPA membaca berkasnya** — penting, sebab `/srv/bosp/.env` ber-izin `600` milik `bosp` sehingga **`daryatna` tidak dapat membacanya** (dan itu memang disengaja; jangan dilonggarkan hanya demi memeriksa):
>
> ```
> curl -s -i https://kertas-kerja.my.id/auth/google | grep -i "^location"
> ```
>
> Aplikasi menyusun alamat balikan sebagai `BASE_URL + '/auth/google/callback'`, sehingga `Location` yang keluar **membuktikan** nilai `BASE_URL` di server. Hasil 2026-09-20:
>
> ```
> Location: https://accounts.google.com/o/oauth2/v2/auth?...&redirect_uri=https%3A%2F%2Fkertas-kerja.my.id%2Fauth%2Fgoogle%2Fcallback&scope=profile%20email&client_id=...
> ```
>
> `redirect_uri` = **`https://kertas-kerja.my.id/auth/google/callback`** ⇒ **`BASE_URL` di server sudah BENAR**, bukan `localhost`. Sekaligus membuktikan tiga hal lain: **sertifikat HTTPS sah** (permintaan dilayani normal), **HSTS aktif** (`Strict-Transport-Security` terkirim), dan **kredensial Google sudah terpasang** (login Google hidup).

## Langkah 5 — Setel `.env` untuk produksi

Kunci yang dipakai proyek (dari `.env.example` + `.env` yang ada): `GOOGLE_CLIENT_ID` · `GOOGLE_CLIENT_SECRET` · `BASE_URL` · `SUPABASE_URL` · `SUPABASE_ANON_KEY` · `SUPABASE_SERVICE_ROLE_KEY` · `COOKIE_SECURE` · `BOSP_TEST_MODE` · `BOSP_ENFORCE_LIFETIME_QUOTA` · `DATABASE_URL` · `MIDTRANS_MODE` · `MIDTRANS_MERCHANT_ID` · `MIDTRANS_CLIENT_KEY` · `MIDTRANS_SERVER_KEY` · `RESTORE_DATABASE_URL` *(khusus latihan pulih)* · `PORT` *(opsional)* · `BOSP_BACKUP_DIR` *(opsional)* · `NODE_ENV`.

**Nilai yang WAJIB untuk produksi** — semuanya dituntut `scripts/deployment-check.js`:

| Kunci | Nilai | Kalau salah |
|---|---|---|
| `NODE_ENV` | `production` | pemeriksaan produksi **tidak berjalan sama sekali** |
| `BASE_URL` | `https://<domain>` | gagal: *"BASE_URL production harus HTTPS"* |
| `COOKIE_SECURE` | `true` | gagal: *"COOKIE_SECURE production harus true"* |
| `BOSP_ENFORCE_LIFETIME_QUOTA` | `true` | gagal: *"BOSP_ENFORCE_LIFETIME_QUOTA production harus true"* |
| `BOSP_TEST_MODE` | `false` | gagal: *"BOSP_TEST_MODE tidak boleh true di production"* |
| `PORT` | `3000` | tanpa ini pun jalan (default 3000 di `server.js:352`) |
| `BOSP_BACKUP_DIR` | `/srv/bosp-backup` | **disarankan** — cadangan di luar folder aplikasi, supaya tidak ikut tertimpa saat unggah ulang |
| `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` | dari `.env` lokal | wajib (diminta `deployment-check.js`) |

Tentang `COOKIE_SECURE`: di `server.js:98` nilainya **otomatis menyala** kalau `BASE_URL` diawali `https://`, dan saat menyala aplikasi mengirim header **HSTS** (`server.js:402`) serta menandai cookie sesi `Secure` (`server.js:595`). Jadi begitu HTTPS aktif, tandai `true` secara eksplisit **dan** biarkan `BASE_URL` https — dua-duanya.

**Verifikasi env (perhatikan caranya):**

```bash
cd /srv/bosp
set -a; . ./.env; set +a
NODE_ENV=production npm run deployment-check      # harus keluar: Deployment env check PASS (production)
```

⚠️ **`deployment-check.js` TIDAK membaca `.env` sendiri** (tidak ada `dotenv` di berkas itu — sudah saya periksa). Karena itu baris `set -a; . ./.env; set +a` **wajib**; tanpa itu ia melapor "belum lengkap" padahal `.env` sudah benar.

---

## Langkah 6 — Jalankan sebagai layanan (systemd)

```bash
sudo mkdir -p /srv/bosp-tmp && sudo chown bosp:bosp /srv/bosp-tmp
sudo nano /etc/systemd/system/bosp.service
```

```ini
[Unit]
Description=BOSP PDF Mapper
After=network.target

[Service]
Type=simple
User=bosp
WorkingDirectory=/srv/bosp
EnvironmentFile=/srv/bosp/.env
Environment=NODE_ENV=production
Environment=TMPDIR=/srv/bosp-tmp
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now bosp
systemctl status bosp --no-pager
journalctl -u bosp -n 40 --no-pager
curl -s http://127.0.0.1:3000/healthz
```

Dua hal yang sengaja diatur seperti ini:

1. **Satu instance saja.** `Type=simple` menjalankan **satu** proses. **Jangan** pakai mode cluster (`pm2 -i` atau sejenisnya) — sesi login dan aturan "satu akun satu sesi" disimpan **di memori** (`server.js:93-96`), jadi dua proses akan saling melempar sesi dan pengguna ter-logout acak.
2. **`TMPDIR` diarahkan ke diska.** Empat tempat menulis berkas sementara ke `os.tmpdir()` (`server.js:2748, 2767, 3630, 3709`). Pada sebagian image Ubuntu `/tmp` itu **RAM-backed**, dan dengan RAM 2 GB itu berbahaya. Menyetel `TMPDIR=/srv/bosp-tmp` memindahkannya ke diska 20 GB yang lega.

---

## Langkah 7 — nginx sebagai pintu masuk

```bash
sudo nano /etc/nginx/sites-available/bosp
```

```nginx
server {
    listen 80;
    server_name <domain>;

    # WAJIB. Bawaan nginx cuma 1 MB — unggahan template 60 MB & unggahan biasa 30 MB akan ditolak 413.
    client_max_body_size 70m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # WAJIB: server.js:408 membaca x-forwarded-for untuk alamat IP pengguna.
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Ekspor buku kerja besar butuh waktu
        proxy_read_timeout 300s;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/bosp /etc/nginx/sites-enabled/bosp
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

| Setelan | Kenapa persis begitu |
|---|---|
| `client_max_body_size 70m` | batas di aplikasi: **60 MB** (unggahan template, `server.js:2376`), **30 MB** (unggahan utama & regional, `server.js:2214, 2218`), **20 MB** (rekening koran, `server.js:2520`), `express.json` **25 MB** (`server.js:431`) |
| `X-Forwarded-For` | `server.js:408` memakainya untuk mengenali IP pengguna |
| `proxy_read_timeout 300s` | ekspor besar; bawaan nginx 60 detik bisa memutus di tengah |

*Catatan teknis:* aplikasi **tidak** menyetel `trust proxy` (sudah diperiksa). Untuk cookie ini tidak masalah — `Secure` dipasang eksplisit (`server.js:595`), bukan disimpulkan dari protokol koneksi.

---

## Langkah 8 — Domain, HTTPS, dan alamat balikan Google

1. **DNS:** buat record **A** untuk `<domain>` (atau subdomain, mis. `bosp.<domain>`) menunjuk ke **IP VPS**. Tunggu sampai menyebar (`nslookup <domain>`).
2. **Sertifikat:** ikuti panduan resmi **certbot.eff.org**, atau cara distro:

```bash
sudo certbot --nginx -d <domain>
sudo certbot renew --dry-run     # pastikan pembaruan otomatis bekerja
```

3. **Setelah HTTPS aktif**, pastikan di `.env`: `BASE_URL=https://<domain>` dan `COOKIE_SECURE=true`, lalu:

```bash
sudo systemctl restart bosp
```

4. **Google Cloud Console — kerjakan seluruhnya di sini, sekarang (bukan lebih awal).** Panduan rinci beserta nama menu yang benar ada di **0c**: `0c-1` buka client · `0c-2` tambah `https://<domain>/auth/google/callback` · `0c-3` isi Branding (4 kolom) · `0c-4` **PUBLISH APP**. Ringkasnya:
   - **Authorized redirect URI:** `https://<domain>/auth/google/callback`
     *(jalur ini dari kode: `server.js:2118` menyusun `BASE_URL + '/auth/google/callback'`)*
   - **Authorized JavaScript origins:** **tidak perlu diisi** — aplikasi ini tidak memakai JavaScript Google di sisi browser *(diperiksa 2026-09-20: nol kemunculan `accounts.google.com`/`gsi/client`/`client_id` di `public/`)*
   - **Menu lama sudah tidak ada:** `APIs & Services → Credentials` kini **Google Auth platform → Clients**; `OAuth consent screen` kini **Branding / Audience / Data Access**

   Tanpa langkah ini, login Google **gagal di produksi** — dan ini kesalahan yang baru ketahuan saat pengguna pertama mencoba login.

---

## Langkah 9 — Hak akses berkas & kebersihan template

```bash
sudo chown -R bosp:bosp /srv/bosp
ls -l /srv/bosp/template/current.xlsx    # harus dimiliki bosp dan bisa ditulis
```

**Kenapa ini penting:** `template/current.xlsx` bukan berkas pasif — ia **buku akun** (username, hash sandi, peran) dan **ditulis ulang** aplikasi di 10 titik (login yang memigrasi sandi, suntingan admin, ganti email, suntingan massal). Kalau pemiliknya salah, semua suntingan admin **gagal senyap** dan perubahannya hilang saat layanan di-restart.

Kalau berkasnya belum ada saat boot pertama, `server.js:287` menyalinnya dari `template/Template Kertas Kerja BOSP.xlsx`. Pastikan folder `template/` **bisa ditulis**, bukan cuma berkasnya.

```bash
# pastikan tidak ada folder backups yang ikut terunggah
ls /srv/bosp/template/backups 2>/dev/null && echo "ADA — hapus (memuat sandi teks biasa)" || echo "bersih"
```

---

## Langkah 10 — Penjadwal: cadangan & pemantauan

```bash
sudo mkdir -p /srv/bosp-backup && sudo chown bosp:bosp /srv/bosp-backup
crontab -u bosp -e
```

```cron
# Cadangan database harian 01:30 WIB ke /srv/bosp-backup (dari BOSP_BACKUP_DIR)
30 1 * * * cd /srv/bosp && set -a && . ./.env && set +a && /usr/bin/node scripts/backup-restore.js backup >> /srv/bosp-backup/cron.log 2>&1

# Pemantauan: panggil /healthz tiap 5 menit, catat ke log sistem kalau gagal
*/5 * * * * curl -fsS -m 10 http://127.0.0.1:3000/healthz > /dev/null || logger -t bosp-healthz "healthz GAGAL"

# Retensi cadangan — MASIH DITUNDA (keputusan 49). Aktifkan hanya setelah kau memutuskan umur simpannya.
# find /srv/bosp-backup -maxdepth 1 -type d -mtime +30 -exec rm -rf {} +
```

> ### 🚨 KOREKSI 2026-09-20 — perintah cadangan di cron ini SALAH dan tidak akan pernah berjalan
>
> Baris aslinya berbunyi `/usr/bin/node scripts/backup-restore.js` **tanpa subperintah apa pun**. Dari kode `scripts/backup-restore.js:137–146`:
>
> ```js
> const [action, input, ...flags] = process.argv.slice(2);
>   if (action === 'backup') backup(input || undefined);
>   else if (action === 'verify') verify(input);
>   else if (action === 'restore') restore(...);
>   else if (action === 'rehearsal') { ... }
>   else { usage(); process.exitCode = 2; }
> ```
>
> Tanpa subperintah, `action` bernilai `undefined` ⇒ masuk ke cabang `else` ⇒ **hanya mencetak cara pakai lalu keluar dengan kode 2**. Artinya **cadangan harian tidak akan pernah terbentuk**, dan `cron.log` hanya akan berisi teks cara pakai. **Diperbaiki menjadi `... backup-restore.js backup`.**
>
> Ironisnya dokumen ini sendiri memperingatkan *"Cadangan yang belum pernah diuji-pulih bukan cadangan"* — sementara cron-nya bahkan **tidak pernah membuat cadangan sama sekali.** Skrip `langkah9-10-izin-cadangan.sh` **membuat cadangan pertama secara nyata** (bukan sekadar menjadwalkan) dan **memverifikasinya**, supaya klaim "cadangan sudah jalan" punya bukti.

Tiga catatan yang menentukan berhasil-tidaknya:

1. **`set -a; . ./.env; set +a` wajib** — sama seperti `deployment-check`, skrip cadangan butuh `DATABASE_URL` dan `BOSP_BACKUP_DIR` dari `.env`.
2. **Keep-alive Supabase TIDAK dipasang di server ini.** Menurut `docs/SUPABASE-FREE-DAN-KEEPALIVE.md`, penjaganya adalah **cron-job.org (layanan luar)** yang memanggil fungsi `keepalive` di Supabase 3× sehari. **Jangan arahkan cron-job.org ke `/healthz`** — endpoint itu hanya membaca status konfigurasi, **tidak menyentuh tabel**, jadi tidak akan mencegah proyek Free dijeda. Konsekuensi bagusnya: **VM boleh tidur 10 bulan tanpa Supabase dijeda.**
3. **Retensi sengaja non-aktif.** Baris `find ... -mtime +30 -exec rm -rf` itu **menghapus permanen** — karena kebijakan retensi masih ditunda (keputusan 49), biarkan non-aktif sampai kau memutuskannya. Untuk gambaran ruang: satu set cadangan ≈ **13,8 MB** (data 13,57 MB + skema 0,19 MB).

**Latihan pulih — jangan ditunda.** Cadangan yang belum pernah diuji-pulih bukan cadangan:

```bash
cd /srv/bosp
set -a; . ./.env; set +a
node scripts/backup-restore.js rehearsal --confirm --target "<RESTORE_DATABASE_URL>"
```

Skrip menolak kalau targetnya sama dengan `DATABASE_URL` sumber (baris 107) — jadi siapkan database latih terpisah.

---

## Langkah 11 — Uji terima (jalankan semuanya sebelum bilang "jadi")

| # | Uji | Cara | Harapan |
|---|---|---|---|
| 1 | Layanan hidup | `systemctl is-active bosp` | `active` |
| 2 | Aplikasi menjawab | `curl -s http://127.0.0.1:3000/healthz` | JSON sehat, **tanpa keterangan sensitif** |
| 3 | Env produksi | `set -a; . ./.env; set +a; NODE_ENV=production npm run deployment-check` | `Deployment env check PASS (production)` |
| 4 | HTTPS | `curl -I https://<domain>` | `200`, ada header `Strict-Transport-Security` |
| 5 | Cookie | login admin di browser → DevTools → Cookies | cookie sesi ada dan **`Secure`** |
| 6 | Unggah 30 MB | unggah berkas ±30 MB | **tidak** `413` |
| 7 | Unggah template 60 MB | menu pengaturan template | **tidak** `413` |
| 8 | Ekspor | ekspor 1 xlsx + 1 PDF | berkas jadi, tidak terputus |
| 9 | Login Google | login pakai akun Google sekolah | berhasil (kalau gagal → cek Langkah 8 poin 4) |
| 10 | Cadangan | jalankan perintah cron manual | set baru muncul di `/srv/bosp-backup` |
| 11 | Latihan pulih | perintah `rehearsal` di Langkah 10 | selesai tanpa galat |
| 12 | Restart | `sudo systemctl restart bosp` | naik sendiri; **pengguna yang sedang login ter-logout** (sesi di memori — B.7 nomor 15) |
| 13 | Memori | `free -m` saat beban uji | sisa RAM aman, swap tidak habis |

**Lakukan 12 dan 13 di luar jam sekolah.** Restart memutus sesi yang sedang berjalan (`CHECKLIST-RILIS` 9.2).

---

## Langkah 12 — Prosedur hemat biaya (inilah alasan pindah penyedia)

> ### ⛔ DIPARKIR — keputusan pemilik 2026-09-20
>
> Kata pemilik: *"udah bro, biarkan saja aplikasi berjalan. karena gua mau buat modul lain agar user bisa menggunakan aplikasi ini tiap hari/bulan agar tidak menggur. … yang penting gimana caranya ini aplikasi cepat beres dari scope yang tersisa agar gua bisa lanjut ke pembuatan modul lain."*
>
> **Akibatnya:** rencana **2 bulan jalan + 10 bulan menganggur** beserta seluruh perhitungan biaya masa menganggur di langkah ini **TIDAK DIPAKAI LAGI**. Aplikasi **jalan terus**. Arah proyek berpindah dari *menekan biaya masa menganggur* menjadi *menambah modul supaya aplikasinya dipakai terus*.
>
> **Yang TETAP berlaku dari langkah ini:**
> - Disiplin **Stop dari panel, jangan Delete** — kalau VM perlu dimatikan sewaktu-waktu (isi diskanya buku akun).
> - **Risiko saldo** tetap nyata: jaga saldo di atas perkiraan tagihan.
> - **IP publik tidak lepas saat Stop** (jawaban support) — dan domain `kertas-kerja.my.id` sudah menunjuk ke IP itu, jadi DNS cukup disetel sekali.
>
> **Yang BELUM terpakai dan tidak lagi menghambat apa pun:** pertanyaan **biaya saat VM di-Stop** (FAQ resmi vs jawaban support — lihat bagian peringatan di bawah). Selama VM tidak pernah dimatikan, pertanyaan itu **tidak memblokir pekerjaan apa pun**.
>
> **Yang gugur karena parkir ini:** alasan nomor satu pindah penyedia (keputusan 101 — pola 2 bulan jalan + 10 bulan mati). **Keputusan 101 sendiri tetap berlaku soal paketnya** (Cloud VPS eXtreme Basic Standard, 2 Core / 2 GB / 20 GB, Jakarta, Ubuntu 24.04 LTS) — VM-nya sudah dibeli dan sedang jalan, tidak ada yang perlu dibatalkan.
>
> **Yang HARUS ditinjau ulang karena arah baru ini:** keputusan **53** (pemakaian 2× setahun) adalah dasar kenapa paket **Supabase Free** dianggap cukup (keputusan **48**) dan kenapa kebijakan cadangan boleh **ditunda** (keputusan **49**). Kalau pemakaian benar-benar naik menjadi tiap hari/bulan, **dua penundaan itu kehilangan dasarnya** dan perlu dibuka lagi. Presisi yang perlu dipegang: **frekuensi pemakaian tidak menambah ukuran data** — yang menambah data adalah **unggahan per semester** (keputusan 73 nomor 3: cukup 1 semester) — jadi batas 500 MB tetap dinilai dari **jumlah sekolah × jumlah semester yang disimpan**, bukan dari seringnya orang login.

**Siklus:** 2 bulan jalan + 10 bulan menganggur (pola keputusan 82).

| Momen | Yang dilakukan | Biaya |
|---|---|---|
| 2 bulan pemakaian | VM **Start** | **Rp149.000/bulan** — **sama untuk ketiga kelas server**; yang menentukan harga adalah **Ukuran** (2 CPU / 2 GB / 20 GB) |
| Sewaktu-waktu butuh sehari | **Start**, pakai, **Stop** lagi | **± Rp204/jam → ± Rp4.896/hari** |
| 10 bulan menganggur | VM **Stop** dari panel — **jangan Delete** | hanya penyimpanan, **perkiraan Rp6.250–12.500/bulan** untuk disk 20 GB *(dari jawaban support; satuan per-GiB belum dikonfirmasi tertulis — cek di panel)* |

**Yang membuat ini aman (jawaban support 2026-09-19):**
- VM **boleh** menganggur lama dalam keadaan stop — *"bisa saja kak di usahakan saldo anda cukup agar tidak terjadi terminated pada vm anda"*.
- **IP publik tidak lepas dan tidak berubah saat stop** — *"saat stop ip public tidak akan lepas atau berubah kak"*. DNS dan alamat balikan Google **cukup disetel sekali**.

**Satu-satunya risiko: saldo.** Jaga saldo selalu di atas perkiraan tagihan penyimpanan (≈ Rp12.500/bulan → ≈ Rp125.000 untuk 10 bulan), dan ingat S&K mereka: *"VPS akan dilakukan SUSPENDED apabila sampai jatuh tempo tidak melunasi pembayaran."*

### ⚠️ PERINGATAN BIAYA SAAT STOP — ditemukan 2026-09-20, BELUM SELESAI

Tabel di atas mengandaikan bulan menganggur hanya dikenai **biaya penyimpanan ≈ Rp6.250–12.500/bulan**. **Itu belum terbukti, dan ada bukti resmi yang berlawanan.**

**FAQ resmi mereka** (halaman Cloud VPS IDCloudHost, dibaca dan dibaca-ulang dari tangkapan layarnya 2026-09-20 — pertanyaan *"Apakah akan terkena biaya untuk instance yang dihentikan?"*):

> "Benar, mesin virtual dalam keadaan berhenti terus untuk mencadangkan sumber daya sistem khusus (RAM, penyimpanan SSD NVMe, alias IP, CPU) dan karenanya dikenakan biaya hingga Anda menghancurkan mesin virtual. Jika Anda tidak ingin terkena biaya untuk hal ini maka pada mesin virtual silakan gunakan tombol DESTROY."

Artinya menurut FAQ: **VM yang di-Stop tetap ditagih penuh**, dan **satu-satunya cara berhenti ditagih adalah DESTROY** — padahal DESTROY melepas IP publik, hal yang justru ingin dihindari tabel di atas. Perhatikan juga: kalimat FAQ itu **cocok** dengan jawaban support yang dikutip di atas (*"saat stop ip public tidak akan lepas atau berubah"*) — IP dipertahankan **karena** sumber dayanya masih dibayar.

**Harga publik yang terbaca 2026-09-20** (angka simulasi mereka): **Basic Standard Rp87.000/bln (Rp120/jam)** · **Intel eXtreme & AMD eXtreme Rp149.000/bln (Rp204/jam)**. Semua angka ini **cocok** dengan tabel di atas dan **cocok** dengan paket yang dipakai: **AMD eXtreme, 2 CPU / RAM 2 GB / DISK 20 GB, Rp149.000/bln = Rp204/jam**.

**Saldo akun (dilaporkan pemilik 2026-09-20): Rp152.144**, dan menurut pemilik saldo **hanya berkurang sedikit** sejak langganan pertama. VM masih muda: `uptime` 14 jam 35 menit saat diperiksa (boot 2026-09-20 03:52), lalu lintas pertama di log Nginx 05:08 hari yang sama. Pembacaan yang masuk akal: **penagihan berjalan per jam dari saldo** (bukan potong Rp149.000 di muka) — sebab potongan di muka Rp149.000 tidak akan disebut "berkurang sedikit".

**Daya tahan saldo — hasilnya sama di kedua model penagihan, jadi kokoh:**
- Model per jam: Rp152.144 ÷ Rp204/jam = **745,8 jam ≈ 31 hari**.
- Model potong bulanan: Rp152.144 ÷ Rp149.000 = **1,02 bulan ≈ 31 hari**.

**Konsekuensi langsung ke siklus Langkah 12:** rencana **"2 bulan jalan"** belum terdanai. 60,8 hari × (Rp204 × 24) = **≈ Rp298.000**, sedangkan saldo **Rp152.144** → **kurang ≈ Rp146.000**. Artinya **saldo saat ini menutup ≈ 1 bulan**, bukan 2.

**Dua sumber bertentangan:** jawaban support (angka per-jam ≈ Rp625/bulan) melawan FAQ publik (tagihan penuh sampai DESTROY). Selisihnya besar: 10 bulan menganggur bisa berarti **≈ Rp1.490.000**, bukan **≈ Rp125.000**. **Jangan pakai tabel biaya di atas sebagai dasar keputusan sebelum salah satu dikonfirmasi.** Perlu dicatat: FAQ adalah **pernyataan kebijakan resmi perusahaan**, sedangkan yang satunya jawaban lisan support — secara bukti, FAQ berbobot lebih.

**Temuan yang melemahkan alasan "jangan Delete" (2026-09-20):** aplikasi ini **berjalan di domain, bukan di IP mentah** — `kertas-kerja.my.id` → **103.55.37.172** (A record, TTL 3600), dengan sertifikat Let's Encrypt untuk `kertas-kerja.my.id` + `www.` **valid sampai 2026-12-18**. Karena itu, kalau kelak **DESTROY** dipilih, yang perlu dikerjakan hanya: **(1)** ubah A record ke IP baru, **(2)** terbitkan sertifikat ulang di VM baru (sudah ada langkahnya di dokumen ini). **Alamat OAuth Google memakai domain, bukan IP**, jadi tidak berubah. Jadi "supaya IP tidak lepas" bukan lagi alasan sekuat yang diasumsikan tabel di atas.

**Uji penentu yang TIDAK butuh login, invoice, maupun support:**
1. Catat saldo sekarang: **Rp152.144**. Pastikan VM sedang **jalan**.
2. **Stop** VM dari panel (bukan Destroy), lalu **diamkan 24 jam**.
3. Catat saldo lagi. **VM tetap ditagih penuh → saldo turun ≈ Rp4.900.** **Hanya penyimpanan yang ditagih → saldo praktis tidak bergerak (≈ Rp20).**
4. Setelah itu **Start** kembali.

Catatan risiko uji ini: selama 24 jam itu **aplikasi tidak bisa dipakai sekolah**. Kalau tidak boleh mati, jalur lain: minta jawaban **tertulis** ke support dengan pertanyaan persis — *"Kalau VM saya Stop (bukan Destroy), berapa tepatnya tagihan per bulan? Apakah RAM/CPU tetap ditagih?"*

### Kapan naik ke RAM lebih besar

Naik paket **hanya kalau datanya menuntut** — jangan menebak. Pemicunya:
- `free -m` menunjukkan swap terpakai besar saat uji beban, **atau**
- ada `413`/kegagalan di unggahan bertumpuk (batas unggahan ditahan di RAM), **atau**
- ekspor besar memutus koneksi.

Lini yang sama menyediakan **2 Core / 4 GB / 60 GB = Rp225.000/bulan** (dibaca dari halaman harga mereka 2026-09-19). Walaupun dinaikkan, dengan pola tidur setahunnya masih jauh di bawah penyedia sebelumnya.

**Diska bukan pemicu.** Diukur 2026-09-19: aplikasi + dependensi + template cuma **0,23 GB**, dan OS ≈3–4 GB *(estimasi)* — dari 20 GB tersisa **≈ 15 GB bebas**.

---

## Batas jujur dokumen ini

1. **Belum pernah dijalankan.** Ditulis tanpa akses ke VPS mana pun. Semua langkah harus diverifikasi saat eksekusi.
2. **Tarif penyimpanan saat stop belum tertulis jelas.** Angka Rp0,856/jam ≈ Rp625/bulan berasal dari jawaban support; halaman publik mereka tidak mencetaknya. Perkiraan 20 GB: **Rp6.250–12.500/bulan** (tergantung dibaca per GiB atau flat) — **konfirmasikan di panel**.
3. **Harga domain sekarang ADA di Langkah 0b** (halaman domain resmi, dibaca 2026-09-19) — tapi hati-hati: harga domain umumnya **harga promosi tahun pertama**, dan di tabel itu kolom **perpanjangan** sudah dipisah. **Tetap cek di panel sebelum membayar.**
4. **Ukuran OS (≈3–4 GB) adalah estimasi**, bukan hasil ukur mesin ini.
5. **Retensi cadangan masih ditunda** (keputusan 49) — baris penghapusan otomatis sengaja non-aktif.
6. **Yang belum ditutup dan bisa menghapus akun:** buku akun `template/current.xlsx` (8,63 MB) **belum ikut tercadang** — masuk `.gitignore` dan tidak disentuh `scripts/backup-restore.js`. Selama saldo VM diandalkan, berkas ini **harus** punya salinan di luar server (B.7 nomor 7).
7. **RAM belum terbukti cukup.** Diska terbukti lega; RAM hanya bisa dibuktikan oleh uji beban 1 kecamatan (nomor 18) — dan itulah gunanya langganan 1 bulan (keputusan 89).

---

## Lampiran — urutan perintah ringkas

```bash
# 1. Tembok api & dasar
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
timedatectl set-timezone Asia/Jakarta
# (+ swapfile 2 GB)

# 2. Runtime
apt-get install -y nginx postgresql-client ca-certificates curl gnupg
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs

# 3. Kode
sudo mkdir -p /srv/bosp && sudo chown bosp:bosp /srv/bosp
tar -xzf /tmp/bosp-deploy.tar.gz -C /srv/bosp && cd /srv/bosp && npm ci --omit=dev
# .env: chmod 600

# 4. Layanan
sudo systemctl daemon-reload && sudo systemctl enable --now bosp

# 5. nginx + HTTPS
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d <domain>

# 6. Penjadwal
crontab -u bosp -e   # cadangan 01:30 + healthz */5

# 7. Verifikasi
set -a; . ./.env; set +a; NODE_ENV=production npm run deployment-check
```

| Kebutuhan | Tempat |
|---|---|
| Panel/console VPS, start/stop, saldo | `console.idcloudhost.com` |
| Panduan start/stop/restart resmi | halaman panduan IDCloudhost (kutipan biaya penyimpanan diambil dari sini) |
| Sertifikat SSL | `certbot.eff.org` |
| Node.js | `deb.nodesource.com` |
| Keep-alive Supabase | cron-job.org (luar server) — lihat `docs/SUPABASE-FREE-DAN-KEEPALIVE.md` |

---

## Riwayat dokumen

| Tanggal | Perubahan |
|---|---|
| 2026-09-19 | **Dokumen dibuat.** Menutup pekerjaan **B.7 nomor 19** (rencana pemasangan VPS). Target: IDCloudhost Cloud VPS eXtreme 2 Core / 2 GB / 20 GB + **Ubuntu 24.04 LTS**. Semua angka yang bisa diverifikasi dicantumkan sumbernya; yang belum diverifikasi ditandai **estimasi** atau **perkiraan**. Isi khusus: batas unggah nginx 70m, `TMPDIR` ke diska, swap 2 GB, satu instance systemd, dan prosedur stop/start hemat biaya |
| 2026-09-19 | **Langkah 1 ditulis ulang mengikuti panduan resmi + ditambah blok "Urutan yang benar".** Setelah membaca panduan resmi *Cara Order Cloud VPS eXtreme*, ketahuan sistemnya **Pay-as-you-go** dan **saldo diisi sebelum deploy** — tiga hal berubah: (a) nama paket "Basic Standard" **dihapus** dari target (nama di console berbeda dari halaman harga; patokannya **angka 2/2/20**); (b) lokasi "Jakarta" diganti **region South-JKT** — satu-satunya region untuk lini eXtreme; (c) ditambahkan pilihan **prosesor Intel/AMD** *(belum bisa dibandingkan dari sumber resmi)* dan **promo FREE CREDIT** (top up pertama min. **Rp55.000** + isi `Campaign Code`). Blok **"Urutan yang benar"** ditambahkan di awal dokumen karena pertanyaan "langganan dulu atau pemasangan dulu" muncul saat eksekusi |
| 2026-09-20 | **AKAR MASALAH "Basic Standard tidak ketemu" DITEMUKAN: nama kolomnya `Server class`, bukan "Prosesor".** Pemicu: pemilik *"coba linknya kirim bro gua ga nemu yang standar itu"*. **Sebabnya dokumen ini sendiri:** langkah 1c poin 10 berbunyi *"Pilih jenis prosesor: Intel atau AMD"* — **mengikuti panduan resmi IDCloudhost yang juga menulis begitu dan TIDAK menyebut Basic Standard sama sekali** — jadi pemilik mencari di kolom yang salah. **Nama kolom sebenarnya** terbaca di panduan resmi lain ([Cara Install WAHA, 29 Apr 2026](https://idcloudhost.com/panduan/cara-install-waha-di-idcloudhost/)): **`Server Class: Basic Standard / Intel Extreme / AMD Extreme`**, dengan urutan layar **Location → Server class → Size → Public IPv4 → VPC network**. **Ditambahkan:** tautan halaman harga resmi, tautan panduan order, tautan panduan WAHA, dan **tangkapan layar resmi** ([April 2026](https://is3.cloudhost.id/idcloudhost-web/2026/04/Screenshot-2026-04-27-114852.png)) yang memperlihatkan ketiga kartu Server class + kartu Size + centang `Public IPv4` (**Free**). **Konflik sumber yang saya nyatakan terbuka:** halaman harga (2026-09-20) menulis **Basic Standard 2/2/20 = Rp87.000**, sedangkan tangkapan layar resmi (April 2026) menunjukkan pada Intel eXtreme kartu **Rp87.000 = 1 CPU / 1 GB RAM / 20 GB** dan **2/2/20 = Rp149.000**. Aturan putusan yang saya tulis: baca **kartu `Size`** setelah memilih Basic Standard — kalau Rp87.000 untuk 2/2/20 ambil, kalau tidak jatuh ke AMD eXtreme Rp149.000, dan **jangan** ambil kalau Rp87.000 hanya memberi RAM 1 GB |
| 2026-09-20 | **DIBETULKAN — pemilik BELUM memesan VM; Rp149.000 itu harga di LAYAR PILIHAN, bukan tagihan.** Commit `1dd85b1` menulis *"pemilik memilih AMD → tertagih Rp149.000"* — **itu keliru**. Kata pemilik: *"gua belum membuat/langganan VM bro. cuma tadi mau nunjukan sama lu takut gua salah pilih."* **Diperbaiki di 6 tempat** di dokumen ini + 1 di checklist. **Temuan baru halaman harga (dibaca ulang 2026-09-20): ketiga varian 2/2/20 = Basic Standard Rp87.000 · Intel eXtreme Rp149.000 · AMD eXtreme Rp149.000** — jadi **Intel dan AMD SAMA harganya**, merek prosesor **tidak** mempengaruhi biaya; yang menentukan biaya hanya **Basic Standard vs eXtreme**. Kata vendor: Basic Standard *"skala kecil hingga menengah"*, Intel eXtreme *"4-5x lebih cepat"*, AMD eXtreme *"6-8x lebih cepat"*. **Rekomendasi digeser ke Basic Standard** (spec sama, hemat Rp62.000/bulan, daya tahan 1,0 → 1,8 bulan). Dua catatan jujur: halaman harga itu sendiri menulis **"harga yang ditampilkan adalah simulasi"**, dan **saya belum memverifikasi** apakah varian CPU bisa dinaikkan di tempat atau harus dibangun ulang |
| 2026-09-20 | **🔴 CADANGAN PERTAMA GAGAL — folder cadangan KOSONG. Sedang didiagnosa.** `LANGKAH 9 + 10 SELESAI` tercetak, crontab terpasang (2 baris) dan kedua layanan aktif, **tetapi** bagian 4/6 melaporkan *"backup-restore: manifest.json tidak ditemukan."* **Verifikasi agen atas berkasnya sendiri:** `/srv/bosp-backup/20260920002145/` **benar-benar kosong** (`total 8`, hanya `.` dan `..`) — **tanpa `schema.sql`, tanpa `data.sql`, tanpa `manifest.json`**. **Yang sudah disingkirkan sebagai sebab (dengan bukti, bukan dugaan):** `pg_dump` **TERPASANG** (`PostgreSQL 16.15`) · izin `/srv/bosp-backup` dan subfoldernya **`bosp:bosp`** (benar) · env **benar** (banner `injected env (0)`, artinya variabel sudah ada di lingkungan sebelum dotenvx jalan). **Cara kerja `backup()` dari kode:** folder dibuat di **baris 63**, `pg_dump` dipanggil **dua kali** di **baris 76–77**, `manifest.json` ditulis di **baris 83** ⇒ karena folder ada tetapi manifest tidak, **`pg_dump`-lah yang gagal**. **`run()` memakai `stdio: 'inherit'`** (baris 53) sehingga pesan galat aslinya **muncul di layar pemilik pada bagian 3/6** — bagian yang belum dilaporkan. ~~**Hipotesis utama:** IPv6~~ — **HIPOTESIS INI SALAH, dan dibuktikan salah oleh log.** **PENYEBAB SEBENARNYA (terbukti dari `/tmp/diagnosa-cadangan.log`):** > **`pg_dump: error: aborting because of server version mismatch`** > **`detail: server version: 17.6; pg_dump version: 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)`** **Hipotesis IPv6 gugur dengan bukti:** host pooler `aws-0-ap-southeast-1.pooler.supabase.com` **PUNYA alamat IPv4** (`52.74.252.201`, `52.77.146.31`, `54.255.219.82`) dan **tidak punya IPv6** — jadi IPv6 tidak pernah menjadi penghalang. Yang lebih menentukan: **koneksi ke basis data BERHASIL** (auth lolos — terbukti karena nama versi server 17.6 bisa dibaca); `pg_dump` hanya menolak jalan karena aturan versi. **Akar masalah:** `/usr/bin/pg_dump` adalah *symlink* ke `/usr/share/postgresql-common/pg_wrapper`, dan **hanya `postgresql-16` yang terpasang** (`/usr/lib/postgresql/16/bin`), sehingga wrapper memilih 16. Padahal **Ubuntu 24.04 tidak menyediakan klien 17** — perlu repo PGDG. **Pelajaran:** kegagalan `pg_dump` di sini **bukan** soal jaringan/izin/kredensial sama sekali, melainkan **versi klien lebih rendah daripada versi server**. **Perbaikan:** pasang `postgresql-client-17` dari repo resmi PostgreSQL, bersihkan folder cadangan kosong, lalu **jalankan + verifikasi cadangan yang nyata** (`perbaiki-cadangan.sh`, 118 baris, `bash -n` bersih, MD5 `93188c4c5e5b36a8a615da878a82a867` = identik dengan berkas lokal) |
| 2026-09-20 | **✅ CADANGAN VPS DIPERBAIKI & TERBUKTI JALAN — penyebabnya VERSI `pg_dump`, bukan IPv6 · NAMA APLIKASI DIGANTI jadi “Kertas Kerja BOSP”.** **Cadangan:** setelah `postgresql-client-17` dipasang → **`Backup verify PASS`**; isi `/srv/bosp-backup/20260920033725/`: `data.sql` **14 MB** · `schema.sql` **45 KB** · `manifest.json` **403 byte**; crontab `bosp` **2 baris** tetap utuh; `cron` / `bosp` / `nginx` ketiganya **active**. **Sebab sebenarnya** (dari `/tmp/diagnosa-cadangan.log`): `pg_dump: error: aborting because of server version mismatch` · `server version: 17.6; pg_dump version: 16.15`. **Dua dugaan yang GUGUR:** (1) endpoint database langsung Supabase **tidak** dipakai — `.env` memakai **pooler** `aws-0-ap-southeast-1.pooler.supabase.com` yang **punya alamat IPv4** (`52.74.252.201`, `52.77.146.31`, `54.255.219.82`) dan **tidak punya IPv6**, jadi kekhawatiran IPv6 tidak pernah berlaku; (2) izin berkas dan kredensial **benar** — koneksi berhasil sampai auth lolos, terbukti dari nama versi server yang bisa terbaca. Akar masalah: `/usr/bin/pg_dump` adalah *symlink* ke `pg_wrapper`, hanya `postgresql-16` yang terpasang, sedangkan **Ubuntu 24.04 tidak menyediakan klien 17** ⇒ perlu repo PGDG. **Aturan baru:** versi mayor `pg_dump` **wajib ≥** versi server; kalau Supabase naik ke PostgreSQL 18, gejala akan berulang **persis sama** (folder cadangan kosong + `manifest.json tidak ditemukan`). **Nama aplikasi:** `<title>` diubah `KERTAS KERJA BOSP 2026` → **`Kertas Kerja BOSP`** (permintaan pemilik) supaya sama persis dengan *App name* di Google Console. **Cara menaikkan perubahan judul ke server: cukup menaruh SATU berkas statis** — `server.js:422` menyajikan folder `public/` lewat `express.static`, dan baris 424 mematikan cache untuk `index.html`, jadi **tidak perlu restart layanan**. **Google:** Google menegaskan *“Without verification, only your application domain will be visible to users”* ⇒ domain yang muncul di layar izin itu **perilaku normal**, bukan kerusakan; dan `scope=profile email` pada `/auth/google` berarti aplikasi ini **hanya meminta scope dasar**, sehingga **tidak wajib verifikasi** untuk bisa dipakai siapa pun. **Utang tetap:** `template/current.xlsx` (8,63 MB) masih **belum** tercadang (B.7 nomor 7) |
| 2026-09-20 | **✅ LOGIN GOOGLE BERHASIL · halaman `/privacy.html` + `/terms.html` HIDUP · 🚨 BUG CADANGAN DITEMUKAN DI DOKUMEN.** Kata pemilik: *"udah bro sekarang bisa login pake google. tahap selanjutnya apa bro"*. **Verifikasi agen dari luar:** `https://kertas-kerja.my.id/privacy.html` → `<title>Kebijakan Privasi — Kertas Kerja BOSP</title>`; `/terms.html` → `<title>Syarat dan Ketentuan — Kertas Kerja BOSP</title>`; **`/auth/google` kini menyajikan halaman login Google** (CSS Google Sans) — **`redirect_uri_mismatch` HILANG**, konsisten dengan laporan pemilik. **Halaman statis dipasang lewat `public/` aplikasi** (`langkah9-halaman-statis.sh`, 2021 byte) — **tanpa menyentuh kode, tanpa menyentuh nginx, tanpa restart**. **PENGHEMATAN PENTING:** rencana awal saya menambahkan `location` di nginx **DIBATALKAN** karena berkas `/etc/nginx/sites-available/bosp` **sudah diubah certbot** (blok HTTPS + pengalihan) ⇒ menimpanya **akan merusak sertifikat**. Alternatif tanpa nginx dipilih, dan **terbukti cukup**. **🚨 BUG DOKUMEN YANG DITEMUKAN:** perintah cadangan di Langkah 10 berbunyi `node scripts/backup-restore.js` **tanpa subperintah**; dari kode (`backup-restore.js:137–146`) tanpa subperintah skrip hanya menjalankan `usage()` lalu **`exitCode = 2`** ⇒ **cadangan harian tidak akan pernah terbentuk.** Diperbaiki menjadi `... backup`, **ditambahkan blok koreksi beserta kutipan kodenya**, dan skrip `langkah9-10-izin-cadangan.sh` (102 baris, `bash -n` → exit 0) **membuat cadangan pertama secara nyata lalu memverifikasinya** — sebab dokumen ini sendiri menuntut *"cadangan yang belum pernah diuji-pulih bukan cadangan"* |
| 2026-09-20 | **✅ HTTPS AKTIF & `BASE_URL` SUDAH BENAR — kebingungan pemilik soal `.env` dijawab dengan bukti.** Kata pemilik: *"LANGKAH 8 SELESAI bro file .env belum diperbaharui ya sama lu BASE_URL=http: nya masih localhost dan apalagi yang gua harus masukan di file itu"*. **Jawaban: yang ia lihat adalah `.env` di LAPTOP (`D:\tes\.env`), dan nilai `http://localhost:3000` di situ MEMANG BENAR** — itu konfigurasi kerja lokal, jangan diubah. Aplikasi di server memakai berkasnya sendiri. **Verifikasi HTTPS dari luar:** `https://kertas-kerja.my.id` → **200** dengan `ssl_verify=0` (sertifikat sah), `HTTP/1.1 302` dari `nginx/1.24.0 (Ubuntu)`, dan **`Strict-Transport-Security`** terkirim (HSTS aktif). **Cara membuktikan `BASE_URL` di server tanpa membacanya** (karena izin `600` milik `bosp` — dan **pemeriksaan awal saya dengan `grep` MENGHASILKAN `Permission denied`, bukan "kunci kosong"; kesimpulan "kosong" itu **DIBATALKAN** karena hanya kegagalan izin): memakai `curl -s -i https://kertas-kerja.my.id/auth/google` lalu membaca `Location`. Aplikasi menyusun alamat balikan dari `BASE_URL + '/auth/google/callback'`, dan hasilnya **`redirect_uri=https://kertas-kerja.my.id/auth/google/callback`** ⇒ **`BASE_URL` di server sudah `https://kertas-kerja.my.id`**. Sekaligus membuktikan **kredensial Google terpasang** (`client_id` muncul, `scope=profile email`). **Ditambahkan blok "🧭 DUA berkas `.env`"** pada bagian Langkah 5 berisi tabel pembeda berkas laptop vs server, peringatan agar berkas laptop **tidak** diubah, dan **cara verifikasi tanpa membaca berkas**. **Catatan berkas:** `/srv/bosp/.env` **1589 byte**, terakhir diubah **Sep 20 05:33** — bertepatan dengan dijalankannya Langkah 5 |
| 2026-09-20 | **🎉 APLIKASI HIDUP DI INTERNET — `http://kertas-kerja.my.id` menyajikan halaman login BOSP.** Kata pemilik: *"LANGKAH 6 + 7 SELESAI dah pake saja ini bro daryatna3@gmail.com"* ⇒ **email kontak ditetapkan: `daryatna3@gmail.com`** (dipakai `certbot -m` **dan** halaman `/privacy` + `/terms`). **Langkah 6 + 7 digabung jadi SATU skrip** (`langkah6-7-layanan-nginx.sh`, 134 baris) supaya pemilik tidak bolak-balik — keduanya sama-sama butuh root dan saling menyambung. **VERIFIKASI AGEN dari sisi server:** layanan `bosp` **`active` + `enabled`** · aplikasi **`healthz: 200`** di `127.0.0.1:3000` · `sites-enabled` hanya **`bosp`** (default dibuang) · konfigurasi memuat **`listen 80;` saja** dan **nol** baris `listen [::]` · mendengarkan di **`0.0.0.0:80`** dan **`0.0.0.0:3000`** · `http://kertas-kerja.my.id` dari dalam server → **200**. **VERIFIKASI DARI LUAR (laptop pemilik):** `http://kertas-kerja.my.id` → **200**, dan isinya benar-benar aplikasi kita — `<title>KERTAS KERJA BOSP 2026</title>`, `login-hero-title: KEUANGAN SEKOLAH`, `login-card-title: Selamat Datang`. **Skrip Langkah 8** (`langkah8-https.sh`, 72 baris, `bash -n` → SYNTAX-OK) siap, dengan **tiga penyimpangan yang disengaja dari dokumen beserta alasannya**: (a) `-d www.kertas-kerja.my.id` supaya www tercakup; (b) **`--redirect`** — tanpa ini halaman tetap terbuka lewat http **tetapi login gagal**, sebab `COOKIE_SECURE=true` membuat cookie hanya dikirim via HTTPS; (c) `-m`/`--agree-tos` supaya tidak ada tanya-jawab interaktif. **Catatan verifikasi:** `journalctl -u bosp` **tidak terbaca** oleh `daryatna` (bukan anggota grup `adm`/`systemd-journal`) — itu normal, **bukan** tanda layanan bermasalah, sebab `healthz: 200` sudah membuktikan aplikasinya jalan. **Kesalahan proses yang kuulangi dan kucatat:** perintah SSH panjang satu-baris **rusak lagi** karena PowerShell memecahnya sehingga sebagian perintah **tereksekusi di laptop pemilik** (`'$k' is not recognized`, `grep not found`, `msys-2.0.dll` crash). **Solusi tetap yang dipakai sejak sini: TULIS SKRIP, scp, lalu jalankan `bash /home/daryatna/<skrip>.sh`** — tidak ada lagi perintah panjang yang bisa dirusak |
| 2026-09-20 | **✅ DNS SELESAI & TERVERIFIKASI — domain sudah menunjuk ke VPS kita.** Kata pemilik: *"pusing gua bro mending lu saja yang kerjakan langsung di web"* ⇒ agen peramban melanjutkan sendiri di panel pemilik (sudah login sebagai `daryatna3@gmail.com`). **Jalur menu:** `portal.idcloudhost.com` → **Domain** → `kertas-kerja.my.id` → halaman detail → bagian **`DNS`** (badge **DNSCloud.ID**). **Hasil akhir: `@ A 3600 103.55.37.172` dan `www A 3600 103.55.37.172`, keduanya `DNS saja` (proxy DIMATIKAN).** Record tetap **3** — **tidak ada duplikat**. **VERIFIKASI AGEN DARI LUAR (bukan dari kata agen peramban):** `kertas-kerja.my.id → 103.55.37.172` lewat `1.1.1.1`; `www.kertas-kerja.my.id → 103.55.37.172`; **query langsung ke nameserver otoritatif `rama.ns.dnscloud.id` juga `103.55.37.172`**; dan **`http://kertas-kerja.my.id` → `HTTP 200`** (nginx sudah menjawab). **Empat koreksi dari hasil kerja agen:** (1) **klaim saya bahwa "form bawah tabel MENAMBAH record" TERBUKTI SALAH** — klik `Ubah` memuat record ke form itu dan `Simpan` melakukan **upsert**; diverifikasi lewat handler React **dan** hitungan record yang tetap 3; (2) **paket Gratis menuntut TTL ≥ 900** — `www` TTL 300 **ditolak `HTTP 400`**, disetel **3600**; (3) **proxy tidak ada di form edit**, diatur lewat tombol `Proxied` di kolom PROXY; (4) **pemilik sudah lebih dulu mengubah `@`** menjadi `103.55.37.172` (TTL 3600) sebelum agen bekerja. Yang **tidak** disentuh: record `NS` (`terkunci:true`), nameserver, **DNSSEC tetap Nonaktif** |
| 2026-09-20 | **🚨 TEMUAN BESAR: record A domain `Proxied` (DNSCloud.id) — dan pemilik sudah menemukan halaman DNS-nya sendiri.** Kata pemilik: *"itu bukan bro DNS nya bro"* sambil melampirkan tangkapan layar halaman **"DNS — DNSCloudID"**. **Isi zona terbaca lengkap:** `@ A 300 103.214.112.181 Proxied` · `@ NS 3600 rama.ns.dnscloud.id + sari.ns.dnscloud.id` · `www A 300 103.214.112.181 Proxied`. **Yang paling penting dan belum pernah diketahui sebelumnya: kedua record A berstatus `Proxied`** ⇒ (a) domain **tidak akan menyelesaikan ke `103.55.37.172`** walau nilai A diubah, karena yang tampil adalah IP proksi ⇒ **`Resolve-DnsName` tidak bisa dipakai memverifikasi**; (b) **tantangan HTTP-01 `certbot` harus melewati proksi** — bisa berhasil, bisa tidak, **belum dapat dipastikan dari luar**; (c) **saran: matikan `Proxied` menjadi DNS-only selama pemasangan awal**, lalu nyalakan lagi setelah HTTPS terbukti jalan. **Jebakan UI yang dicatat:** form di bawah tabel **MENAMBAH** record (bukan mengubahnya) ⇒ wajib memakai tombol **`Ubah`** per baris, kalau tidak akan ada **dua record A untuk `@`** dan certbot gagal. Ditambahkan juga larangan menyentuh `NS`/TTL/nameserver/DNSSEC |
| 2026-09-20 | **Dinding login IDCloudhost ditemukan: Chrome pemilik TIDAK punya sesi aktif.** Pemilik memilih agar **agen yang mengerjakan perubahan DNS lewat Chrome-nya**. Agen peramban membuka `my.idcloudhost.com` → **dialihkan ke `portal.idcloudhost.com`** → halaman belum-masuk → klik *Masuk ke akun* → `portal.idcloudhost.com/masuk` (form email + sandi, plus **widget "Tantangan keamanan" Cloudflare**). **Agen BERHENTI di situ** sesuai aturan: **tidak mengetik, tidak meminta, tidak mencari kata sandi siapa pun**, dan **tidak ada satu pun record DNS dibaca atau diubah**. **Dua temuan yang dicatat:** (a) **`my.idcloudhost.com` kini dialihkan ke `portal.idcloudhost.com`**, dan form masuknya menyatakan *"Pelanggan lama my.idcloudhost.com? Pakai email dan sandi yang sama."*; (b) **tab login dibiarkan terbuka** sehingga pemilik tinggal masuk, lalu agen dapat dilanjutkan. **Ditambahkan bagian "CARA MEMPERBAIKI"** pada blok prasyarat domain, termasuk peringatan **jangan menambah record A baru** (dua record A berbeda ⇒ tantangan HTTP-01 `certbot` gagal). Berkas tangkapan layar agen **tersimpan di `D:\tes\idcloudhost-login-required.png`** — **di dalam folder proyek**, tetapi **tidak akan ter-commit** karena `.gitignore` memuat `/*.png`; berkas itu dapat dihapus kapan saja |
| 2026-09-20 | **✅ LANGKAH 5 SELESAI & TERVERIFIKASI · DNS masih belum diperbaiki · panduan DNS resmi TIDAK ditemukan.** Kata pemilik: *"LANGKAH 5 SELESAI langkah yang lainnya kagak ngerti gua bro"*. **Verifikasi agen:** `/srv/bosp/.env` **1589 byte**, izin **`-rw-------` (600)**, milik **`bosp:bosp`** · **`/srv/bosp-backup`** ada milik `bosp:bosp` · **`/tmp/bosp.env` sudah dibersihkan** · **`daryatna` TIDAK dapat membacanya** ⇒ izin terbukti benar, bukan sekadar terpasang. **Konsekuensi yang harus dicatat:** karena izin 600 milik `bosp`, **agen tidak bisa memeriksa isi `.env` dari akun `daryatna`** — verdict `deployment-check` **harus** datang dari layar pemilik atau dari skrip yang berjalan sebagai root ⇒ **direncanakan dijalankan ulang di awal Langkah 6**. **DNS diperiksa ulang: MASIH `103.214.112.181`** — belum diubah. **Pemilik menyatakan tidak memahami langkah DNS itu**, sehingga ditawarkan **tiga jalur**: (a) dikerjakan agen lewat Chrome pemilik **dengan izinnya**, (b) dikerjakan pemilik sendiri di panel, (c) minta support IDCloudhost 24/7 memakai **kalimat siap-pakai**. **Catatan proses:** pencarian panduan DNS resmi IDCloudhost **tidak menemukan halaman relevan**, dan **dua URL panduan yang saya tebak langsung 404** (`/panduan/cara-mengelola-dns-domain/` dan `/panduan/mengubah-nameserver-domain/`) ⇒ **tidak ada tautan panduan DNS yang diberikan**, dan instruksi ditulis **tanpa mengarang nama menu** |
| 2026-09-20 | **DOMAIN DITETAPKAN: `kertas-kerja.my.id` · 🚨 record A-nya SALAH ALAMAT · skrip Langkah 5 siap.** Pemilik menyerahkan domain **`kertas-kerja.my.id`**. **DIPERIKSA lewat `Resolve-DnsName -Server 1.1.1.1`: kedua record A (`@` dan `www`) mengarah ke `103.214.112.181` — halaman parkir bawaan pendaftar, BUKAN VPS kita (`103.55.37.172`).** Keduanya **harus diubah**, bukan ditambah. Kalau dibiarkan: `certbot --nginx` gagal (tantangan HTTP-01 menuju server yang salah) dan domain tidak akan pernah menunjuk ke aplikasi. Catatan: kedua IP itu **sama-sama milik IDCloudhost** ⇒ salah pilih alamat, bukan salah penyedia. **Skrip Langkah 5 dibuat dan diverifikasi:** `/home/daryatna/langkah5-env-produksi.sh` (79 baris, `bash -n` → SYNTAX-OK) — memindahkan `/tmp/bosp.env` ke `/srv/bosp/.env` dengan **`chown bosp:bosp` + `chmod 600`**, menyetel **`NODE_ENV=production` · `BASE_URL=https://kertas-kerja.my.id` · `COOKIE_SECURE=true` · `BOSP_TEST_MODE=false` · `BOSP_ENFORCE_LIFETIME_QUOTA=true` · `PORT=3000` · `BOSP_BACKUP_DIR=/srv/bosp-backup`**, menyiapkan folder cadangan, lalu menjalankan `deployment-check.js`. **Aturan pribadi yang dipatuhi skrip ini: tidak pernah mencetak nilai rahasia — hanya NAMA kunci**, tanpa nilai, tanpa panjang, tanpa potongan (**diperiksa: `awk`/`length` tidak dipakai; `cut -d= -f1` satu-satunya pencetak**). **`deployment-check.js` juga diperiksa lebih dulu:** tidak ada `console.log` yang mencetak KEY/SECRET/PASSWORD/TOKEN/URL ⇒ aman dijalankan tanpa membocorkan rahasia ke layar |
| 2026-09-20 | **✅ LANGKAH 4b SELESAI & TERVERIFIKASI · `Contoh File Pdf/` DIBUANG atas keputusan pemilik · domain dibutuhkan di LANGKAH 5 (koreksi urutan).** **Verifikasi agen dari sisi server, bukan dari kata "selesai":** `/srv/bosp` milik **`bosp:bosp`** · **`node_modules` 192 paket** semuanya milik `bosp` (perbaikan `runuser` terbukti berhasil, bukan root) · **`template/` memuat `current.xlsx` + 7 template, tanpa folder `backups`** · total **300 MB** · tarball di `/tmp` **sudah dibersihkan** · `Contoh File Pdf` **tidak ada** · `dotenv`/`express`/`pdfjs-dist` terpasang. **Keputusan pemilik:** *"Contoh File Pdf/ lu buang saja karena itu bahan untuk uji coba dulu pertama kali buat project"* ⇒ **160 MB itu TIDAK diunggah** (sejalan dengan temuan kode bahwa folder itu hanya dibaca `findProjectPdf()`). **Pemilik bertanya:** *"untuk domain kapan lu butuhkan bro"*. **Jawaban mengoreksi ucapan saya sendiri:** domain dibutuhkan **di Langkah 5, bukan Langkah 8**, sebab `deployment-check.js` menuntut `BASE_URL` **https** saat `NODE_ENV=production`. **Ditambahkan blok "⏰ PRASYARAT DOMAIN"** berisi tabel tuntutan produksi, **record DNS A yang harus dipasang** (`@` dan `www` → `103.55.37.172`) supaya propagasi berjalan lebih awal, dan **dua pilihan** (tunggu domain, atau uji dulu tanpa mode produksi via IP dengan dua konsekuensinya). **Koreksi catatan lama:** `.env.example` mengklaim `DATABASE_URL` belum diisi, padahal **diverifikasi sudah ada** — yang benar-benar belum ada hanya **`COOKIE_SECURE`, `BOSP_TEST_MODE`, `BOSP_ENFORCE_LIFETIME_QUOTA`** (diperiksa dengan **hanya membaca nama kunci, tanpa satu pun nilai**). **`.env` sudah diunggah ke `/tmp/bosp.env`** (1448 byte) — **tanpa agen membaca isinya** |
| 2026-09-20 | **✅ LANGKAH 3 SELESAI (terverifikasi ujung ke ujung) · kode terunggah (120 MB) · 5 kendala unggahan dicatat.** **Langkah 3b berhasil** — diverifikasi agen dari server **dan** dari luar: `nginx` **`active`** + **`enabled`**, paket berstatus **`ii`** (tidak lagi `iF`), baris `[::]` **hilang** (sisa hanya `listen 80 default_server;`), `HTTP/1.1 200 OK` dari dalam, mendengarkan di **`0.0.0.0:80`**, **`node v22.23.2`** & **`npm 10.9.8`** (persis sama dengan laptop), **`psql 16.15`**. **Port 80 dari internet → `200`** (lewat `curl.exe`; `Invoke-WebRequest` gagal karena **proksi di laptop pemilik**, bukan karena server — diulang setelah `DefaultWebProxy = $null` → 200). **Langkah 4:** tarball **120 MB / 243 entri** terunggah **utuh** — ukuran lokal dan server **sama persis** (125.591.749 byte), `gzip -t` → **TARBALL-UTUH**, 151 detik. **Lima kendala nyata ditemukan dan dicatat** dalam blok baru **4a-bis**: (1) **batas 5 menit per perintah tool** memaksa unggahan dipecah; (2) **proses latar belakang dimatikan** saat panggilan selesai (`Start-Process -WindowStyle Hidden` mandek di 21.266.432 byte) ⇒ cara itu batal; (3) **`Contoh File Pdf/` 160 MB sengaja belum diunggah** — bukti: hanya dibaca `findProjectPdf()` (`server.js:2637–2651`) dan kegagalannya **ditangani** (`catch (_) { continue; }`), jadi aplikasi tetap jalan; (4) **`npm ci` dijalankan sebagai `bosp`** via `runuser`, bukan root seperti tertulis di 4b — kalau root, `node_modules` jadi milik root dan `bosp` gagal membacanya; (5) **lubang dokumen yang saya temukan sendiri: perintah `tar` pada 4a tidak mengecualikan `Akun Admin.xlsx` (kredensial admin)** ⇒ dipakai **daftar-masuk eksplisit**, terbukti BERSIH |
| 2026-09-20 | **🚨 TEMUAN: VM ini TIDAK punya IPv6 — nginx gagal start, paket berhenti setengah terpasang.** Pemicu: Langkah 3 gagal dengan *"nginx: [emerg] socket() [::]:80 failed (97: Address family not supported by protocol)"* diikuti *"Job for nginx.service failed"*, `dpkg: error processing package nginx (--configure)`, dan `E: Sub-process /usr/bin/dpkg returned an error code (1)`. **Bukti dari server (bukan dugaan):** `/proc/sys/net/ipv6/conf/all/disable_ipv6` **tidak ada sama sekali** → seluruh pohon `/proc/sys/net/ipv6` tidak tersedia; `ip -6 addr show scope global` **kosong**; konfigurasi bawaan nginx mendengarkan di `listen [::]:80`. **Akibat berantai:** paket `nginx` berstatus **`iF`** (setengah terpasang) dan **Node.js 22 belum terpasang** karena skrip berhenti di tahap 1. **Cacat yang saya akui:** dokumen dan skrip agen **sama-sama menganggap konfigurasi bawaan nginx pasti berhasil** — IPv6 tidak pernah dipertimbangkan. **Dibuat Langkah 3b** (`/home/daryatna/langkah3b-perbaiki-nginx.sh`, 99 baris, `bash -n` → SYNTAX-OK): buang semua baris `listen [::]` + cadangan ke **`/var/backups/nginx-ipv6/`** yang **sengaja di luar `/etc/nginx`** (berkas `.bak` di dalam `sites-enabled/` akan **ikut dimuat nginx** dan memicu `duplicate default_server`) · `nginx -t` · `dpkg --configure -a` · `enable/restart nginx` + 20 baris log · lanjut Node 22. **Skrip ini sengaja TANPA `set -e`** agar satu kegagalan tidak menyembunyikan keadaan tahap lain. **Dicatat sebagai konsekuensi:** konfigurasi nginx buatan sendiri di Langkah 7 **tidak boleh** memakai `listen [::]`, dan `certbot` harus dijalankan sadar **hanya IPv4** tersedia |
| 2026-09-20 | **✅ LANGKAH 2 SELESAI & DIVERIFIKASI · ⚠️ perintah `sudo` TIDAK bisa dijalankan agen · pola kerja baru disepakati.** **Kunci baru `bosp_vps2` bekerja** dan `daryatna` terbukti punya **sudo tanpa kata sandi**, jadi agen bisa masuk dan membaca server sendiri. **Langkah 2 dijalankan pemilik lewat SATU baris** — agen menyiapkan skrip, mengunggahnya (`scp`), memverifikasi dengan `file` + **`bash -n` → SYNTAX-OK** (tanpa menjalankan), lalu pemilik menjalankan `sudo -n bash /home/daryatna/langkah2-setup.sh`. **Hasil diverifikasi agen dari sisi server, bukan dari kata pemilik:** zona waktu **`Asia/Jakarta (WIB, +0700)`** · pengguna **`bosp`** ada (uid=1002, grup **sudo**) · **swap 2047 MB** aktif · ufw **`ENABLED=yes`** · **tidak perlu reboot**. **Batas kemampuan agen yang ditemukan dan tidak diakali:** perintah ber-`sudo` ditolak kebijakan tool (`policy forbids commands starting with 'sudo'`) **walaupun server mengizinkan**; agen **tidak** menyamarkan `sudo` atau memindahkannya ke dalam skrip untuk menghindari pemeriksaan — itu sama dengan menembus pengamanannya. **Ditambahkan blok "⚠️ BATAS KEMAMPUAN AGEN"** berisi buktinya, larangan mengakali, **pola kerja baru 4 langkah** (agen siapkan skrip → unggah + verifikasi sintaks → pemilik jalankan satu baris → agen verifikasi hasil), daftar yang tetap bisa dikerjakan agen, dan konsekuensi bagi penempatan aplikasi (`/srv/bosp` butuh pemilik; alternatif beranda `daryatna` **harus diputuskan pemilik**). **Koreksi diri:** agen sempat menyebut `/home/bosp/bosp` sebagai lokasi aplikasi padahal **dokumen memakai `/srv/bosp`** — dikoreksi. **Skrip Langkah 3** (`nginx`, `postgresql-client`, Node 22 via NodeSource) sudah disiapkan, diunggah, dan **`bash -n` → SYNTAX-OK** |
| 2026-09-20 | **🔑 KEPUTUSAN FINAL: kunci BARU tanpa passphrase — karena kunci lama ber-passphrase membuat otomatisasi mustahil.** Pemicu: setelah pemilik memasukkan passphrase, hasilnya **`Connection closed by 103.55.37.172 port 22`** — koneksi **ditutup server pada tahap autentikasi** (bukan `Permission denied`). **Tiga temuan uji agen (satu koneksi, sengaja dihemat):** (1) **port 22 masih melayani** — banner muncul ⇒ **tidak ada pemblokiran** IP laptop; (2) `daryatna` menerima **`publickey,password`** (dibuktikan dengan `PreferredAuthentications=none`); (3) penyebab pasti `Connection closed` **belum dapat dipastikan** (passphrase salah, atau kunci tidak terpasang sehingga jatah percobaan habis), dan **tidak dilanjutkan karena tidak deterministik**. **Cacat rencana yang baru disadari — dan ini penting:** kunci lama **ber-passphrase**, jadi **setiap login tetap menanyakan passphrase, dan agen pun tidak bisa mengetiknya** ⇒ rencana "pasang kunci lalu agen ambil alih" **tidak bisa jalan** walau kuncinya berhasil dipasang. **Keputusan:** buat **kunci baru tanpa passphrase** (`bosp_vps2`), pasang lewat kata sandi VM, uji dengan `echo TERHUBUNG`. **Konsekuensi keamanan dinyatakan terbuka**: kunci tanpa passphrase = siapa pun yang memegang berkasnya bisa masuk; alternatif lebih ketat adalah `ssh-agent` (butuh hak Administrator) |
| 2026-09-20 | **🔄 HIPOTESIS PERTAMA TERBUKTI BENAR — kunci privat MEMANG ber-kata-sandi; "koreksi" agen yang membantahnya DICABUT.** Bukti langsung dari pemilik: menjalankan `ssh -i ~/.ssh/bosp_vps daryatna@103.55.37.172` memunculkan **`Enter passphrase for key 'C:\Users\USER\.ssh\bosp_vps':`** — tidak mungkin muncul kalau kunci tidak ber-kata-sandi. **Riwayat bolak-balik agen yang harus dicatat jujur:** (1) agen menyimpulkan "kunci ber-kata-sandi" dari `Permission denied` semata; (2) lalu agen **mencabutnya sendiri** dengan mengutip keluaran `ssh -v`; (3) kini bukti langsung pemilik membuktikan **(1) benar dan (2) keliru**. **Akar kesalahannya bukan pada kesimpulan pertama, melainkan pada cara membuktikan:** agen mengutip keluaran alat yang **sudah tidak bisa dibaca ulang** lalu menyebutnya "terbukti". **Aturan baru yang dicatat:** jangan menyebut sesuatu "terbukti" kalau buktinya tidak bisa ditunjukkan ulang. **Yang perlu ditinjau ulang karena ini:** klaim "server menolak kunci ⇒ kunci tidak terpasang" **tidak sahih** — pengujiannya memakai `BatchMode`, dan `BatchMode` mematikan kunci ber-passphrase sehingga kunci **tidak pernah ditawarkan**. **Kemungkinan besar kunci sudah terpasang benar.** Uji penentu: masukkan passphrase pada `ssh -i … daryatna@103.55.37.172` |
| 2026-09-20 | **✅ MASUK BERHASIL — masalah kredensial SELESAI.** Pemilik berhasil login memakai kata sandi yang ia ingat, setelah nama penggunanya ditemukan. **Dashboard sambutan IDCloudhost yang dikirim pemilik mengonfirmasi:** hostname **`web-kertas-kerja`**, **Ubuntu 24.04.5 LTS**, kernel `6.8.0-139-generic`, IP privat `10.175.213.3` (publik `103.55.37.172`), RAM **1,9 G**, disk **19 G** → **spec 2 GB / 20 GB terkonfirmasi benar**, `Uptime 38 minutes`, `CPU Load 0.00`. **Temuan penting dari prompt:** yang tampil adalah **`$`, bukan `#`** → **`daryatna` pengguna BIASA, bukan root** ⇒ **Langkah 2 WAJIB diawali `sudo -i`**, kalau tidak `apt-get`/`useradd`/`ufw`/`fallocate` akan gagal. **Kritik proses dari pemilik** — *"coba lain kali kalau buat langkah itu yang jelas agar gua tidak bertanya berulang kali"* — **saya terima dan catat sebagai aturan kerja baru**: satu tindakan per langkah, perintah dengan nilai nyata (bukan placeholder), **sebutkan jendela mana** untuk mengetiknya, beri **penanda berhasil yang eksplisit**, dan **jangan pernah menyusun rencana bertingkat dari asumsi yang belum diverifikasi** — asumsi `root` inilah yang membuang waktu pemilik berjam-jam |
| 2026-09-20 | **🎯 Pengguna VM terkonfirmasi: `daryatna` — dan kunci tetap ditolak, jadi memang tidak terpasang.** Pemilik menjawab pertanyaan agen: kolom `Username` saat deploy diisi **`daryatna`**. **Agen menguji langsung `ssh -i bosp_vps daryatna@103.55.37.172`** (BatchMode, read-only) → **`Permission denied (publickey,password)`**. **Yang terbukti dari uji ini:** penolakan **bukan** hanya karena `root` diblokir — **kunci memang tidak ada** untuk pengguna mana pun. **Ditambahkan blok 🎯 TEMUAN AKHIR** berisi urutan 5 langkah: masuk dengan kata sandi yang sudah diingat → `sudo -i` (Langkah 2 butuh root) → pasang kunci lewat pipa `Get-Content` dari PowerShell baru → uji login tanpa kata sandi → dan jalur terakhir bila kata sandi ditolak (kemungkinan yang diingat adalah kata sandi **akun** IDCloudhost, bukan VM → Reset password / bangun ulang) |
| 2026-09-20 | **Dikoreksi: halaman detail VM TIDAK selalu menampilkan `Password` — yang hilang hanya `Username`.** Kata pemilik: *"pass gua masih hapal bru, cuma kalau nyari di halaman yang lu tunjukan kagak ada"*. **Klaim saya sebelumnya salah sumber:** "halaman detail VM menampilkan Username dan Password" itu dari panduan resmi yang memakai jalur **App Catalog**, dan **tidak berlaku untuk VM dengan `Jenis` = `Sistem operasi`** (yang kita pakai). **Kesimpulan yang meringankan:** kata sandi pemilik **tidak hilang** — jadi **tidak perlu reset apa pun**, cukup temukan **`Username`**-nya. Ditambahkan **tiga tempat mencari berurutan**: (1) kolom `Username` di halaman detail VM, (2) **email konfirmasi IDCloudhost** saat VM dibuat (cari kata kunci *IDCloudhost* / *Cloud VPS* / *VM*), (3) ingatan pemilik — karena kolom itu diisi sendiri saat deploy. Ditambah jalur cadangan bila `Username` memang tak pernah ditanyakan (VM dibuat hanya dengan kunci → cari **Reset password** atau minta support memasang kunci) |
| 2026-09-20 | **Bug tampilan console IDCloudhost ditemukan — daftar VM gagal render, sehingga kredensial tak bisa dibaca.** Pemicu: pemilik mengirim tangkapan layar panel daftar VM yang menampilkan *"Terjadi kesalahan: Gagal menjalankan 'removeChild' pada 'Node': Node yang akan dihapus bukan anak dari node ini. (NotFoundError)"*, dan berkata *"ga nemu pass nya bro, dan itu kenapa bisa gagal"*. **Dipisahkan dua kegagalan yang berbeda** supaya tidak tertukar: (1) **SSH gagal** — sebabnya di sisi server (kunci yang terpasang bukan `bosp_vps.pub`, dan pengguna mungkin bukan `root`); (2) **console gagal** — `removeChild`/`NotFoundError` adalah **galat JavaScript di front-end console IDCloudhost**, bukan server/akun/kelaiaan pemilik; biasanya dipicu data daftar gagal dimuat ulang, tab lama, atau **ekstensi peramban**. **Akibatnya kredensial tak bisa dibaca** — karena halaman detail VM (satu-satunya tempat `Username`/`Password` ditampilkan) tak bisa dibuka. **Ditambahkan blok 🐞** berisi penjelasan sebab + **5 langkah perbaikan berurutan** (muat ulang keras `Ctrl+Shift+R` · keluar-masuk · Incognito · peramban lain · support 24/7) + catatan bila detail VM terbuka tetapi tanpa kata sandi (kemungkinan VM dibuat hanya dengan kunci → cari Reset password, atau minta support memasang `SHA256:Qexzi1uuW1QC9I8OTPUgX9JXAbEm+atkt/AootlU5Gw`) |
| 2026-09-20 | **🔴 KESALAHAN DOKUMEN DIAKUI: Langkah 2 ditulis dengan asumsi masuk sebagai `root` — kemungkinan besar pengguna yang benar adalah Username yang dipilih saat deploy.** Pemicu: pemilik mencoba `ssh root@103.55.37.172` dengan kata sandi dan **tetap ditolak** — *"root@103.55.37.172: Permission denied (publickey,password) pusing bro salah mulu"*. **Akar masalah:** jalur deploy Cloud VPS IDCloudhost **meminta `Username` + `Password` sendiri** (panduan resmi mencontohkan `ssh wahu@103.67.78.94`, **bukan `root`**), tetapi **Langkah 1c/1d dokumen ini tidak pernah menyuruh mencatat nama pengguna itu**, dan Langkah 2 langsung memakai `root@`. Kalau `PermitRootLogin` dimatikan, `root` **selalu** gagal sementara daftar metode sshd tetap `publickey,password` — **persis gejala yang terlihat.** **Ditambahkan:** blok **KOREKSI KEDUA** berisi langkah memperoleh kredensial dari **halaman detail VM di console** (yang menurut panduan resmi menampilkan **Username** dan **Password**), dan **cara masuk nomor 1 diganti** dari `ssh root@…` menjadi `ssh <USERNAME_DARI_CONSOLE>@…`; perintah pasang kunci juga disesuaikan. **Pelajaran:** dokumen ini menetapkan asumsi yang tidak pernah diverifikasi (`root`) lalu menurunkannya ke 24 perintah — satu asumsi salah membatalkan seluruh langkah |
| 2026-09-20 | **🔴 KLAIM SAYA DICABUT + PENYEBAB ASLI DITEMUKAN: kunci di server BUKAN `bosp_vps.pub`.** Pemicu: pemilik melaporkan *"bentar bro ini malah gini terus Permission denied (publickey,password)"*. **Diagnosa agen** (daftar kunci lokal + fingerprint + `ssh -v`): (1) pasangan kunci lokal **UTUH** — `bosp_vps` 444 byte & `bosp_vps.pub` 91 byte, fingerprint **sama** `SHA256:Qexzi1uuW1QC9I8OTPUgX9JXAbEm+atkt/AootlU5Gw`; (2) **kunci privat TIDAK ber-kata-sandi** — dibuktikan baris `Offering public key:` muncul tanpa `Load key`/`incorrect passphrase`; **klaim saya sebelumnya ("kata sandi pada kunci privat") TERBUKTI SALAH dan dicabut**; (3) **server MENOLAK kunci** — tidak ada `Server accepts key`, langsung `Authentications that can continue: publickey,password` → **kunci publik yang terpasang di VM bukan `bosp_vps.pub`**; (4) server masih menerima **`password`** → kemungkinan ada kata sandi root dari deploy. **Ditambahkan 5 jalur pemulihan** berurutan: coba kata sandi deploy (`ssh root@...` tanpa `-i`) · pasang kunci yang benar lewat pipa `Get-Content ... | ssh ...` · bandingkan fingerprint di console · Console/VNC per-VM atau reset kata sandi root dari panel · support IDCloudhost 24/7. Blok `ssh-agent` **dihapus** karena tidak lagi relevan. **Pelajaran yang saya catat:** saya menyimpulkan "kunci ber-kata-sandi" dari satu kali `Permission denied` **tanpa menjalankan `ssh -v`** — menyimpulkan sebab dari gejala, bukan dari bukti |
| 2026-09-20 | **Langkah 2 tidak bisa dijalankan agen (kunci privat ber-kata-sandi) + cara cepat SATU blok tempel ditambahkan.** **Pemeriksaan langsung oleh agen** terhadap `103.55.37.172`: port 22 **terbuka**, banner `SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.19` (konsisten dengan Ubuntu 24.04 LTS), ping ICMP tidak balas (normal). Tetapi **login agen ditolak**: `Permission denied (publickey,password)` — **bukan** karena server bermasalah, melainkan karena **kunci privat pemilik ber-kata-sandi** sehingga tidak bisa dibuka non-interaktif (`BatchMode`). **Agen tidak meminta/menyimpan kata sandi kunci** → **perintah masuk harus dijalankan pemilik.** **Ditambahkan:** (a) blok peringatan di kepala Langkah 2 dengan bukti mentahnya; (b) **cara memberi agen akses tanpa menyerahkan kata sandi** lewat `ssh-agent` (`Get-Service ssh-agent` → `Start-Service ssh-agent` → `ssh-add`); (c) **⚡ cara cepat: SATU blok skrip untuk ditempel** — pemicunya pemilik tersesat saat langkah disajikan sebagai 24 baris terpisah (*"kagak ngerti gua bro langkah selanjutnya itu"*); blok itu memakai `set -e`, mencetak penanda `===[ n/6 ]===`, **idempoten** (aman diulang), dan mengganti `adduser` interaktif dengan `useradd -m -s /bin/bash -G sudo bosp` **tanpa kata sandi** (lebih aman + tidak bisa digantung prompt); (d) cara pulih kalau koneksi putus di tengah `apt-get upgrade` (`dpkg --configure -a` lalu ulangi blok). **Daftar bertahap yang lama tetap ada** sebagai versi panjang di bawahnya, ditandai jelas |
| 2026-09-20 | **Kunci SSH terpasang dua kali — dinyatakan AMAN, plus cara memeriksanya.** Pertanyaan pemilik: *"gua masukan kunci SSH 2x ga papa kan. kirain yang tadi buat pertama kali kehapus ternyata masih tersimpan dan tidak bisa dihapus."* **Jawaban: tidak apa-apa.** `authorized_keys` boleh memuat banyak baris; baris identik yang muncul dua kali **tidak merusak apa pun** — SSH tetap memakai salah satunya dan kunci pribadi tetap bisa masuk. **Ditambahkan blok baru di Langkah 2** berisi: (a) pernyataan aman; (b) **satu-satunya hal yang perlu dipastikan** — kedua baris itu kunci yang **sama**, diperiksa dengan `ssh-keygen -lf /root/.ssh/authorized_keys` (dua baris fingerprint identik = beres); (c) peringatan kalau ada fingerprint tak dikenal, itu baru masalah; (d) cara membersihkan dengan `nano` — **tidak wajib**; (e) penjelasan bahwa **"tidak bisa dihapus" itu perilaku tampilan console saja** dan tidak mempengaruhi apa pun — daftar kunci di console dan kunci di server adalah dua hal berbeda; (f) pengingat bahwa langkah 4 menyalin `authorized_keys` root ke milik `bosp`, jadi kalau root dibersihkan, **langkah 4 harus diulang** |
| 2026-09-20 | **Kolom `Jenis` VERIFIED + dua pilihan pemilik dikonfirmasi benar.** Pemilik mengirim tangkapan layar layar deploy dan bertanya *"itu benar ga pilihannya bro"*. **Ya — ketiganya benar:** `Jenis` = **`Sistem operasi`** ✅, `Sistem Operasi` = **Ubuntu 24.04 LTS** ✅, `Lokasi` = **Indonesia → `SouthJKT-a`** ✅ (opsi `Singapura` tampil **nonaktif/abu-abu**, konsisten dengan pernyataan panduan resmi *"VPS eXtreme hanya tersedia di South-JKT"*). **Yang DITAMBAHKAN ke dokumen:** kolom **`Jenis`** sebelumnya **sama sekali tidak disebut** di panduan ini, padahal ia kolom pertama yang muncul dan punya tiga cabang yang menyesatkan — `Sistem operasi` (dipakai ✅) vs `Katalog aplikasi` (VM berisi aplikasi siap pakai ❌) vs `Disk kosong (untuk booting ISO)` ❌. Ditambahkan juga peringatan **jangan ganti OS**: seluruh Langkah 2–11 ditulis untuk Ubuntu (`apt`, `systemd`, `certbot --nginx`, NodeSource). **Nama zona diperjelas** dari "South-JKT" menjadi **`SouthJKT-a`** (label yang benar-benar tampil di console) |
| 2026-09-20 | **REKOMENDASI SAYA TERBUKTI SALAH — "Basic Standard menghemat Rp62.000/bulan" DICABUT.** Pemilik membantah dengan bukti: *"mau pilih kelas server manapun harganya tetap ga akan berubah bro"*, disertai **dua tangkapan layar console-nya** (Kelas server = `Dasar Standar`, lalu = `AMD eXtreme`) yang **kartu `Ukuran`-nya berharga identik**. **Kesimpulan yang benar: harga ditentukan UKURAN, bukan kelas server** — 2 CPU / 2 GB / 20 GB = **Rp149.000/bulan** untuk kelas manapun. Kartu termurah (1 CPU / 1 GB / 20 GB) **tercoret & abu-abu**, jadi titik terendah yang tersedia adalah Rp149.000. **Diperbaiki di 6 tempat** + 1 di checklist; rekomendasi berbalik ke **`AMD eXtreme`** (harga sama, 6x, tercepat) — yang justru pilihan awal pemilik. **Daya tahan 1,04 bulan tidak berubah.** **Akar kesalahan yang saya akui:** halaman harga IDCloudhost sendiri menulis *"harga yang ditampilkan adalah simulasi"*, dan saya **dua kali** menyusun rekomendasi di atas halaman itu — **dua kali keliru**. Aturan baru: **hanya angka console yang sah** |
| 2026-09-20 | **KESALAHAN SAYA: selisih harga dua paket identik tidak pernah saya sampaikan.** Pemicu: pemilik melaporkan pilihannya — *"Prosesor: AMD · 2 Core / 2 GB / 20 GB · **Rp149.000/bulan**"* — padahal dokumen ini menulis **Rp87.000/bulan**. **Ternyata bukan salah pemilik:** halaman harga resmi mencantumkan **dua paket dengan spec identik** — **Basic Standard Rp87.000/bln** dan **Intel/AMD eXtreme Rp149.000/bln (+71%, +Rp62.000/bulan)**. Langkah 1c poin 10 dulu berbunyi *"kalau harganya berbeda, ambil yang lebih murah"* **tanpa mencantumkan angkanya** — jadi pemilik memilih prosesor tanpa bisa membandingkan biaya. **Diperbaiki:** poin 10 kini memuat **kedua harga** dan menyatakan merek prosesor **tidak berpengaruh** pada aplikasi ini; poin 11 mencatat pilihan pemilik; tabel angka diberi **kolom dua paket**; **Langkah 12** diperbarui ke **Rp204/jam → Rp4.896/hari**. **Daya tahan dihitung ulang: Rp155.000 ÷ Rp149.000 ≈ 1,04 bulan** (sebelumnya saya tulis 1,8 bulan dengan basis harga yang salah) → **pas-pasan untuk 1 bulan uji beban, tanpa sisa uji ulang.** **Kesalahan hitung saya ikut dibetulkan:** klaim *"Rp0,856/jam ≈ Rp20.500/bulan"* **salah** (Rp0,856 × 720 = **Rp616**); angka benar ada di rentang dokumen sendiri, **Rp6.250–12.500/bulan** untuk disk 20 GB. **Ditambahkan bagian baru 1d — lokasi alamat IP publik** (menu **Compute/Virtual Machine** → kolom **Public IPv4** → klik nama VM untuk detail), plus peringatan resmi: **IP yang tidak terpasang ke VM ditagih Rp25.000/bulan**, jadi **jangan unassign**; dan **jangan Delete** (permanen) |
| 2026-09-20 | **CACAT URUTAN DIPERBAIKI — Google OAuth dikeluarkan dari tahap B, dikumpulkan jadi satu di Langkah 8.** Pemicu: pemilik *"lu suruh gua beli domain di idcloudhost... nah kelanjutan nya mana? ini malah loncat ke Google ya stres lah gua disana"*. **Dua cacat nyata di dokumen ini:** (1) Google OAuth muncul **DUA KALI** — di tahap B (0c) dan lagi di Langkah 8 dengan panduan **berbeda**; (2) menaruhnya di tahap B bikin **dinding buntu**, karena Branding meminta halaman utama/privacy/terms yang **belum ada sebelum server hidup**. **Diperbaiki:** tabel urutan A–E — Google dikeluarkan dari baris **B**, ditandai berada di dalam **E (Langkah 8)**, plus baris **C** diberi penegasan **"Rp55.000 itu saldo, BUKAN pembelian domain"** (pemilik sempat mencampur keduanya) · tabel 0a–0f: baris **0c** ditandai **⏭️ BUKAN SEKARANG — dikerjakan di Langkah 8**, baris **0d** diperbarui jadi dua pekerjaan kode · blok **koreksi urutan** ditambahkan · **banner ⏭️ di kepala 0c** · **Langkah 8 poin 4** diarahkan ke 0c, memakai nama menu baru, dan **langkah JavaScript origins dibatalkan** karena tidak dipakai |
| 2026-09-20 | **0c-3 "Branding" ditambahkan + 0d diperluas jadi dua pekerjaan kode.** Pemicu: pemilik membuka Audience dan **mandeg** karena Google menahan di **Branding** yang meminta `Application home page`, `Application privacy policy link`, dan `Application terms of service link`. Diperiksa: aplikasimu **tidak punya rute `/privacy` maupun `/terms`** — jadi dua alamat yang diminta Google **akan 404**. **Ditambahkan:** tabel **0c-3** berisi isian yang benar untuk keempat kolom (home page · privacy · terms · **Authorized domains** yang harus **tanpa** `https://` dan tanpa jalur) + peringatan bahwa halaman itu belum ada + kejujuran bahwa **apakah Google memeriksa halaman sudah hidup belum bisa dipastikan**, sehingga urutan amannya: buat halaman dulu, baru daftarkan. **0c-4** (publish) dinomori ulang jadi langkah 10–11. **0d** dipecah jadi **0d-1** (halaman `/privacy` + `/terms`, draf harus disetujui pemilik) dan **0d-2** (perluasan cadangan, B.7 nomor 7) |
| 2026-09-20 | **0c ditulis ulang — nama menu Google sudah usang + prasyarat domain dinyatakan di depan.** Pemicu: pemilik berkata *"didokumen ga jelas bro gua ikutin caranya malah bikin pusing"*. **Dua sebab keseleo:** (1) prasyaratnya tidak pernah dinyatakan — 0c **butuh domain** (`https://<domainmu>/auth/google/callback`), jadi selama domain belum dibeli langkahnya **mustahil diselesaikan**; (2) nama menu yang tertulis **sudah tidak ada lagi** sejak 2024 — "APIs & Services → Credentials" dan "OAuth consent screen" kini **Google Auth platform → Clients / Branding / Audience / Data Access**, jadi pemilik mencari menu yang tidak eksis. **Diperbaiki:** blok ⛔ prasyarat di kepala 0c · tabel nama-lama→nama-baru beserta tautan langsung · nomor proyek **308805121802** (dari `.env`) supaya proyeknya tidak salah pilih · **langkah "Authorized JavaScript origins" DILEWATI** karena diperiksa tidak dipakai (nol kemunculan `accounts.google.com`/`gsi/client`/`client_id` di `public/`; alurnya server-side murni, `server.js:2148`) · status publikasi dipindah ke **Audience** + tombol **Publish app** · **kepastian scope non-sensitif** (`profile`+`email`) → **tanpa peninjauan Google, langsung terbit** (panduan resmi) · catatan **5 menit–beberapa jam** sampai setelan berlaku · aturan alamat sah (https, tanpa IP mentah/wildcard/fragmen) · **peringatan baru: client OAuth yang tidak dipakai 6 bulan dihapus otomatis** — berbahaya untuk model server ditidurkan. Semua klaim bersumber panduan resmi Google, diambil **2026-09-20** |
| 2026-09-20 | **KOREKSI KESALAHAN SAYA — klaim “salinan pemilik terpotong” dicabut.** Pemilik menolak klaim itu dan meminta bukti. Buktinya membenarkan pemilik: saya ekstrak langsung dari **catatan percakapan yang tersimpan** (berkas tool-result `sessions_history`), dan pesan pemilik (role `user`) memuat base64 **68 karakter → biner 51 byte → kunci 32 byte → sisa 0** → **SAH**, identik dengan berkas `C:\Users\USER\.ssh\bosp_vps.pub`. **Akar kesalahan:** saya **mengetik ulang** string itu ke dalam skrip pemeriksa dan kehilangan satu karakter saat mengetik (`5`), lalu memverifikasi hasil ketikan saya sendiri — bukan pesan aslinya. Pemeriksaannya tidak independen. **Diperbaiki:** klaim keliru dicabut dari 0a-5 dan status 0a; ditambahkan aturan **“jangan mengetik ulang artefak untuk memeriksanya — ekstrak langsung dari sumbernya”**. Anjuran `Set-Clipboard` tetap dipertahankan (berguna), tapi alasan “terbukti dari salinan pemilik” **dihapus** karena terbukti tidak benar |
| 2026-09-19 | **Langkah 0 diperluas jadi 0a–0f (panduan pemula) + harga domain akhirnya dicantumkan.** Pemicu: pemilik bertanya *"B Siapkan di laptop: kunci SSH, domain, Google OAuth, + pekerjaan kode gimana bro gua kaga ngerti"* — tahap B tidak cukup jelas untuk dijalankan sendiri. Yang berubah: (a) tabel 0a–0f dengan kolom **"Siapa"**, supaya jelas mana pekerjaan pemilik dan mana pekerjaan agen — **0d (pekerjaan kode) pekerjaan agen, bukan pemilik**; (b) **0a** dijelaskan sebagai "kunci rumah" (privat vs publik, jangan diunggah); (c) **0b** ditambah **harga domain** (halaman domain, 2026-09-19; kolom *daftar* dipisah dari *perpanjangan*) + **syarat dokumen** (panduan resmi 30 Juli 2026): `.id`/`.biz.id`/`.web.id` tanpa dokumen, `.sch.id` perlu surat kepala sekolah + KTP, dan **`.my.id` tidak disebut** sehingga wajib dikonfirmasi ke support; ditegaskan **DNS diarahkan nanti** karena butuh IP dari tahap D; (d) **0c** ditulis sebagai penambahan alamat balikan ke client yang **sudah ada**, plus peringatan status consent screen **Testing vs In production**; (e) catatan sumber angka diperbaiki — sebelumnya menulis "harga domain tidak dicantumkan", padahal sekarang dicantumkan |
| 2026-09-19 | **0a dipecah jadi langkah bernomor 0a-1…0a-5 + aturan "satu baris = satu perintah" ditambahkan.** Pemicu: pemilik bertanya *"perintah PowerShell nya bisa step by step ga gua bingung apakah perintah itu semua langsung dijalankan bersamaan apa bertahap"* — kode blok dua-baris dengan komentar `#` sebelumya menyesatkan. Yang berubah: (a) blok aturan baca perintah ditaruh sebelum 0a — **satu baris satu perintah**, tanda selesai = prompt `PS C:\Users\USER>` kembali, dan **baris berawalan `#` bukan perintah**; (b) 0a jadi **5 tahap bernomor 12 langkah**: buka PowerShell (Win+X) → perintah ke-1 → pertanyaan passphrase (termasuk catatan layar **tidak menampilkan apa pun** saat mengetik) → perintah ke-2 → salin/simpan kunci publik → perintah ke-3 memeriksa hasil; (c) ditambah peringatan **`Overwrite (y/n)?`**; (d) ditambah tabel **berkas mana boleh dibagikan** (privat ❌ / publik ✅). **Diperiksa langsung di laptop pemilik:** `ssh-keygen` ada di `C:\WINDOWS\System32\OpenSSH\`, dan `C:\Users\USER\.ssh` **belum ada** sehingga ini kunci pertama tanpa risiko menimpa |
