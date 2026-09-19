# VPS Indonesia — 2 pertanyaan: billing per jam & tagihan saat server dimatikan

**Semua halaman diakses: 16 September 2026 (Asia/Jakarta).**
Fokus: apakah bisa "bayar hanya saat jalan" + apakah data disk selamat saat server di-power-off.
Metode: halaman resmi provider saja. curl.exe untuk halaman statis; halaman client-rendered
yang tidak bisa dibaca ditandai "tidak bisa dipastikan" (tidak ada akses browser di sesi ini).

## Tabel inti

| Provider | Plan | Harga tercetak (IDR) | Harga per jam | Ditagih saat power-off? | Disk selamat saat off? | Sumber | Akses |
|---|---|---|---|---|---|---|---|
| Biznet Gio — NEO Lite | `SS 2.2` (2 Core / 2 GB / 60 GB SSD) | Rp109.000/bulan | Tidak disebutkan untuk NEO Lite (skema *hourly* ada, harga/jam tidak dicetak) | Tidak disebutkan di halaman resmi | Tidak disebutkan; data hilang PERMANEN saat layanan di-*delete* | https://www.biznetgio.com/pricelist | 16 Sep 2026 |
| Biznet Gio — kebijakan | Layanan NEO | — | "Skema pembayaran dengan paket per jam (Hourly) atau bulanan (Monthly) atau per semester (Semi-Annually) atau tahunan (Annually) tersedia sesuai dengan jenis produk yang tersedia di portal" | — | — | https://www.biznetgio.com/legal#ketentuan-pembayaran | 16 Sep 2026 |
| Biznet Gio — Cara berhenti ditagih | NEO Lite / Lite Pro | — | — | Satu-satunya cara menghentikan tagihan menurut KB resmi = **delete** layanan | "layanan yang sudah di lakukan delete tidak bisa di kembalikan kembali dan tidak bisa di lakukan refund"; "seluruh datanya akan dihapus secara PERMANEN" | https://kb.biznetgio.com/id_ID/informasi/cara-delete-layanan-melalui-portal-biznet-gio | 16 Sep 2026 |
| IDCloudHost | Cloud VPS eXtreme — Basic Standard (2 Core / 2 GB / 20 GB) | Rp 87.000/bln | **Rp 120/Jam** (tercetak) | ⚠️ **DIKOREKSI 2026-09-19: hanya penyimpanan** (≈Rp625/bln per GiB) — lihat blok KOREKSI di bawah | ✅ **Selamat** — VM di-stop, bukan dihapus; IP publik tetap | https://idcloudhost.com/pricing/ | 16 Sep 2026 |
| IDCloudHost | Cloud VPS eXtreme — Intel eXtreme / AMD eXtreme (2 Core / 2 GB / 20 GB) | Rp 149.000/bln | **Rp 204/Jam** (tercetak) | ⚠️ **DIKOREKSI 2026-09-19: hanya penyimpanan** — kebijakan Cloud VPS yang sama | ✅ **Selamat** — VM di-stop, bukan dihapus; IP publik tetap | https://idcloudhost.com/pricing/ | 16 Sep 2026 |
| CloudKilat (Biznet Gio) | Kilat VPS (spesifikasi & nama paket tidak terbaca) | Rp 90.000 / 180.000 / 360.000 / 720.000 / 1.440.000 / 2.880.000 per bulan | Tidak ada penyebutan hourly di halaman | Tidak bisa dipastikan | Tidak bisa dipastikan | https://www.cloudkilat.com/id/kilat-vps/ | 16 Sep 2026 |
| Rumahweb | VPS Indonesia paket `M` (1 vCPU / 2 GB RAM / 40 GB SSD) | Rp 120.000/bulan | Tidak ada | Tidak disebutkan di halaman resmi | Tidak disebutkan; non-payment → suspend di jatuh tempo, dibatalkan maks. 7 hari setelahnya | https://www.rumahweb.com/vps-murah/ · https://www.rumahweb.com/service-level-agreement-sla/ | 16 Sep 2026 |
| Dewaweb / DewaVPS | Konfigurator (1 CPU Core + 1 GB RAM + 1 GB NVMe) | Rp 85.000 total (CPU Rp30.000 + RAM Rp30.000 + Storage Rp25.000); Public IP Rp30.000/bulan; Block Storage Rp1.000/GB | **Billing per jam ada** — "Billing dihitung per jam sesuai pemakaian" | Tidak disebutkan di halaman resmi | Tidak disebutkan | https://www.dewavps.com/ | 16 Sep 2026 |
| Qwords | Cloud VPS KVM `SC2` (1 Core / 2 GB RAM / 50 GB SSD RAID10) | Rp 195.000/bulan (dari Rp 265.000) | Tidak ada (siklus 1/3/6/12 bulan) | Tidak disebutkan di halaman resmi | Tidak disebutkan | https://www.qwords.com/vps-indonesia/cloud-vps-kvm-ssd/ | 16 Sep 2026 |

## Kutipan resmi yang penting

**Biznet Gio, Ketentuan Pembayaran → Layanan NEO** (https://www.biznetgio.com/legal#ketentuan-pembayaran):
> "Skema pembayaran dengan paket per jam (*Hourly*) atau bulanan (*Monthly*) atau per semester
> (*Semi-Annually*) atau tahunan (*Annually*) tersedia sesuai dengan jenis produk yang tersedia di
> portal Layanan https://portal.biznetgio.com."

Halaman yang sama juga mengatur perpindahan antar-flavor:
> "Dari flavor per jam ke flavor per bulan dengan spesifikasi lebih tinggi: Harga per bulan langsung
> ditagihkan." · "Dari flavor per bulan ke flavor per jam dengan spesifikasi lebih tinggi: Harga per jam
> baru langsung berlaku. Biaya layanan per bulan yang sudah dibayarkan sebelumnya tidak dapat dikembalikan."

**Biznet Gio KB — cara berhenti ditagih** (https://kb.biznetgio.com/id_ID/informasi/cara-delete-layanan-melalui-portal-biznet-gio):
> "Jika layanan yang sudah di lakukan delete tidak bisa di kembalikan kembali dan tidak bisa di lakukan
> refund sesuai dengan TnC Kebijakan Layanan Biznet Gio kami."
> "serta seluruh datanya akan dihapus secara PERMANEN. Sumber daya dan data yang telah dihapus tidak
> dapat dipulihkan dengan cara apa pun."

**Rumahweb SLA** (https://www.rumahweb.com/service-level-agreement-sla/):
> "Layanan yang habis masa berlakunya akan dikenakan suspend tepat pada tanggal jatuh tempo pembayaran
> dan akan dibatalkan layanannya maksimal 7 hari setelah tanggal jatuh tempo."

**Qwords MSA** (https://www.qwords.com/master-service-agreement):
> "Semua layanan yang disewa oleh Pelanggan di Qwords tidak dapat direfund, termasuk Biaya Setup,
> One Time Fee, Biaya Berlangganan, Biaya Upgrade, Layanan Tambahan, Biaya Administrasi, Biaya Keterlambatan."

## Pembanding dari riset sebelumnya (sesi yang sama, 16 Sep 2026)

**Nevacloud** (https://nevacloud.com/docs/nevacloud-dashboard/pay-as-you-go/) — satu-satunya provider
Indonesia dalam riset ini yang menjawab eksplisit:
> "Tagihan tetap berjalan selama layanan masih ada di *dashboard*, termasuk dalam kondisi berikut:
> Running / Active (ON), Power Off (OFF), Suspended."
> "Tagihan layanan tetap berjalan meskipun dengan status Power Off (OFF) dan Suspended, karena:
> Menghindari penyalahgunaan sumber daya. Tetap menggunakan sumber daya berupa storage dan IP."
> "Untuk menghentikan tagihan sepenuhnya, layanan harus di-Destroy (dihapus permanen) melalui dashboard."
Harga: mulai Rp72/jam; maksimum tagihan per bulan 672 jam (≈28 hari).
Halaman harga: https://nevacloud.com/harga/ (harga per paket dirender via JS — hanya rentang "Mulai dari Rp 42.240/bulan" yang terbaca di HTML).

## Kesimpulan 2 pertanyaan

- **Q1 (hourly):** IDCloudHost (Rp120/Rp204 per jam, tercetak) dan DewaVPS ("Billing dihitung per jam")
  menjawab YA secara eksplisit. Biznet Gio menjawab YA untuk skema (legal page) tetapi **tidak mencetak
  harga per jam untuk NEO Lite**. CloudKilat, Rumahweb, Qwords: tidak ada harga per jam.
- **Q2 (tagihan saat off):** Tidak ada satu pun dari Biznet Gio / IDCloudHost / CloudKilat / Rumahweb /
  Dewaweb / Qwords yang menyatakan secara eksplisit apa yang terjadi saat instance di-power-off.
  Sinyal terkuat: Biznet Gio (KB) hanya menyediakan **delete permanen** sebagai cara menghentikan tagihan
  → power-off bukan cara menghentikan tagihan. Nevacloud menyatakannya hitam-putih: **tetap ditagih saat
  Power Off**.

---

# KOREKSI 2026-09-19 — jawaban IDCloudhost SUDAH TURUN: STOP VM = hanya bayar penyimpanan

**Pertanyaan lama di berkas ini ("Tidak bisa dipastikan" pada baris 15 & kesimpulan Q2) TERJAWAB sekarang.**

**Kutipan resmi** — halaman panduan IDCloudhost, diakses 2026-09-19
(https://idcloudhost.com/panduan/cara-melakukan-management-start-stop-restart-pada-server-private-cloud/):
> "Setelah itu akan ada pemberitahuan bahwa, anda akan menonaktifkan VM terkait, dengan itu anda **hanya akan dikenakan biaya untuk penyimpanan saja**."

**Tarif penyimpanan saat VM di-stop** (jawaban support IDCloudhost yang diterima pemilik, 2026-09-19):
- Disk **1–80 GiB**: **Rp0,856/jam** · ≈ **Rp625/bulan**
- Disk **81+ GiB**: **Rp1,712/jam** · ≈ **Rp1.250/bulan**

⚠️ **Batas kejujuran:** tarif ini **dari jawaban support**, dan **tidak ditemukan tercetak di halaman publik** (halaman harganya berupa konfigurator). Angka bulanan ≈ tarif per jam × 730, jadi pembacaan paling masuk akal: **per GiB**. Konfirmasikan hitam-putih saat order.

**Harga paket (terbaca ulang 2026-09-19**, https://idcloudhost.com/pricing/): Basic Standard **2 Core / 2 GB / 20 GB = Rp87.000/bln · Rp120/jam** · 2 Core / 2 GB / 40 GB = Rp100.000/bln · 2 Core / 4 GB / 60 GB = Rp225.000/bln. (Tidak berubah dari 2026-09-16.)

**Hitungan pola keputusan 82 — 2 bulan jalan + 10 bulan mati:**

| | Jalan (2 bln) | Menganggur (10 bln) | Setahun |
|---|---|---|---|
| **IDCloudhost** Basic Standard 20 GB | 2 × Rp87.000 = **Rp174.000** | 10 × Rp12.500 = **Rp125.000** | **≈ Rp299.000** |
| *Biznet Gio* NEO Lite `SS 2.2` (keputusan 84) | — | tetap ditagih penuh (keputusan 88) | **Rp1.308.000** |

→ **Selisih ≈ Rp1.009.000/tahun (±77%).** Inilah pertama kalinya penghematan "10 bulan menganggur" bisa **dihitung**, bukan diharapkan. *(Kalau tarif Rp625 ternyata flat per disk, bukan per GiB, biaya menganggur jadi Rp6.250 → total ≈ Rp180.250. **Kesimpulannya tidak berubah** pada kedua pembacaan.)*

**✅ TERJAWAB 2026-09-19 — jawaban support IDCloudhost yang diteruskan pemilik:**

1. **VM boleh menganggur lama dalam keadaan stop** — asalkan **saldo cukup** supaya tidak *terminated*: *"bisa saja kak di usahakan saldo anda cukup agar tidak terjadi terminated pada vm anda"*. → Tidak ada penghapusan otomatis selama tagihan penyimpanan terbayar; **satu-satunya pemicu terminated = saldo habis.**
2. **IP publik TIDAK lepas dan TIDAK berubah saat stop**: *"saat stop ip public tidak akan lepas atau berubah kak"*. → **DNS tidak perlu diubah** setiap kali VM dihidupkan/dimatikan, dan **alamat balikan Google OAuth tetap sah**.
3. **Tarif penyimpanan:** belum ada angka tertulis kedua; yang berlaku tetap tabel dari support (Rp0,856/jam ≈ Rp625/bulan untuk disk 1–80 GiB). Ditagih ke **saldo** → jaga saldo di atas ≈ **Rp12.500/bulan** (≈ Rp125.000 untuk 10 bulan menganggur).

⚠️ **Risiko yang TERSISA — utang yang harus ditutup, bukan penghalang.** Jaminan "tidak terminated" bersyarat **saldo cukup**, jadi buku akun bergantung pada orang yang ingat mengisi saldo. Keadaan yang diperiksa 2026-09-19:
- `template/current.xlsx` = **8.631 KB (≈ 8,63 MB)**, terakhir diubah 2026-09-08 — memuat **username, hash sandi, dan peran**.
- Berkas itu **masuk `.gitignore`** (`.gitignore:12:/template/current.xlsx`) → **tidak ada di riwayat git**, tidak bisa dipulihkan dari repo.
- `scripts/backup-restore.js` hanya mencadangkan **Supabase**, **tidak** berkas ini.

→ Selama itu belum ditutup, **satu saldo kosong = kehilangan akun seluruh sekolah.** Jalan keluarnya sudah tercatat: **B.7 nomor 7** — perluas cadangan supaya `current.xlsx` ikut tersalin ke luar server.

**S&K yang terbaca** (https://idcloudhost.com/tos/): *"VPS akan dilakukan SUSPENDED apabila sampai jatuh tempo tidak melunasi pembayaran."* → tagihan penyimpanan yang kecil pun, kalau tidak dibayar, berujung suspend.

**Windows Server di IDCloudhost** (panduan resmi mereka): *"NOTE : Sistem operasi Windows Server yang kami sediakan belum termasuk dengan lisensi."* → lisensi = **biaya tambahan**.

**Windows di Biznet Gio** (pridelist, terbaca 2026-09-19): Windows **hanya ada di lini "NEO Lite Pro - Windows"** — `SS.2.1` 1 Core / 2 GB / 40 GB = **Rp378.000/bulan**. Lini NEO Lite yang kita pilih (`SS 2.2` 2 Core / 2 GB / 60 GB = **Rp109.000/bulan** — terkonfirmasi masih berlaku 2026-09-19) **tidak menyediakan Windows**.
