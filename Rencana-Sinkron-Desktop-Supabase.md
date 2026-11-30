# Rencana bertahap: sinkronisasi aplikasi desktop ke Supabase

**Status:** Rencana arsitektur terdokumentasi; **pelaksanaan ditunda** sampai pemilik menyatakan tampilan dan fitur desktop stabil. Belum ada perubahan kode atau konfigurasi cloud.

**Pemicu mulai:** lanjutkan pekerjaan sinkronisasi hanya setelah pemilik menyatakan perubahan tampilan dan fitur tambahan desktop sudah selesai/stabil. Sampai saat itu, dokumen ini menjadi rencana saja—jangan mengubah project Supabase, membuat Edge Function, menjalankan migrasi, mengubah konfigurasi Midtrans, atau membuat project cloud baru.

**Keputusan platform:** gunakan project Supabase yang saat ini dipakai versi web; tidak membuat project baru dan tidak memindahkan database dari nol. Desktop tetap memakai SQLite lokal untuk kerja/offline, sementara Supabase menjadi lapisan berbagi dataset.

## Tujuan — mengikuti alur web yang telah diputuskan

Sekolah tetap mengolah/memetakan data dan menyimpan salinan lokal di SQLite desktop. Saat online, tombol **Sinkron** mengirim dataset ke Supabase. Akun admin desktop membaca dataset yang sama dari Supabase sesuai peran dan status alur kerja. Tidak ada kirim file lewat WhatsApp dan tidak perlu VPS web untuk menjalankan mesin mapping, karena mesin/template sudah ikut aplikasi desktop.

Desktop tidak mengubah makna alur bisnis web. Perbedaannya adalah **lokasi mesin kerja**: web menjalankan mapping dan template kerja di VPS; desktop menjalankan mapping memakai aplikasi/template terpasang. Supabase tetap menjadi penyimpanan bersama untuk dataset yang sudah disinkronkan.

## Kondisi awal yang sudah diperiksa

- Desktop memakai SQLite lokal di `lib/db-local.js`. Endpoint desktop `/api/sync-payload` saat ini memanggil `persistPayloadDatasets()`, tetapi helper itu menulis ke adapter SQLite lokal—bukan ke Supabase. Seed database installer adalah salinan master/data awal untuk instalasi, bukan sinkron cloud antar-laptop.
- Keputusan sasaran cloud: gunakan project Supabase versi web yang sudah ada (project yang sama, schema/data/account yang sudah ada sejauh kompatibel); jangan membuat project baru. Sebelum pelaksanaan, audit skema dan migrasi aktif lalu tambahkan hanya perubahan yang memang diperlukan dan disetujui.
- Versi web di `D:\tes` sudah memiliki alur cloud: `/api/sync-payload` → `persistPayloadDatasets()` → RPC `replace_transaction_dataset` di Supabase; web adapter REST memakai `SUPABASE_SERVICE_ROLE_KEY` di sisi server.
- Versi web juga sudah membaca dataset Supabase untuk editor/riwayat admin melalui pembacaan regional yang dibatasi role/scope. Pengolahan sheet dan ekspor web menggunakan template/mesin mapping di VPS.
- Keputusan alur/status yang berlaku ada di `D:\tes\docs\SCOPE-GABUNGAN-BOSP.md` §G.2.4.2, §H, §K.3, dan Buku Keputusan. Keep-alive Supabase Free lewat cron-job.org langsung ke fungsi Supabase telah dicatat pemilik terpasang. Itu terpisah dari VPS web.
- Keputusan tentang isi yang boleh dilihat serta kapan akses naik/turun mengikuti status dataset `SYNCED → FORWARDED → VERIFIED/LOCKED`. Sinkron ulang mengikuti penanda koreksi terpisah dan aturan yang telah diputuskan; jangan menggantinya dengan alur file import baru.
- `SUPABASE_SERVICE_ROLE_KEY` tidak boleh dimasukkan ke installer atau aplikasi desktop. Versi web dapat menyimpannya karena ia berjalan di server terkendali; desktop terpasang adalah klien yang dapat diperiksa pengguna.

## Alur sasaran — port perilaku web, bukan membuat proses baru

1. **Sekolah memetakan/mengolah dan menyimpan data.** Di desktop mesin/template ada lokal; data lokal tetap tersedia saat offline.
2. **Sekolah menekan Sinkron ketika online.** Desktop mengirim dataset sekolah sendiri per periode/jenis yang memang disinkronkan (BKU/BHP; ARKAS mengikuti batasan web yang berlaku). NPSN, periode, metadata/revisi, dan validasi tetap mengikuti kontrak web.
3. **Supabase menyimpan versi bersama** memakai aturan transaksi, idempotensi, checksum/metadata, dan status yang sama dengan jalur web. Keberhasilan ditampilkan hanya setelah penyimpanan cloud dikonfirmasi. Offline/gagal tidak menghapus atau merusak data lokal.
4. **Admin membaca data dari Supabase, bukan mengimpor file ke DB lokal.** Data sekolah langsung muncul di daftar/editor/riwayat admin yang berhak sesuai status dan cakupan. Admin Kecamatan meneruskan sinkron; Admin Kabupaten memvalidasi atau mengunci sesuai alur web. Status itu menentukan ketersediaan data lintas-peran.
5. **Mesin mapping, template ekspor, dan pembuatan output admin tetap berjalan di desktop** memakai template lokal yang sudah dipaketkan. VPS web tidak diperlukan untuk menjalankan pemetaan, render, atau ekspor desktop.

**Koreksi terhadap draf sebelumnya:** pertanyaan “admin lihat cloud atau menekan Impor ke SQLite?” tidak perlu dibuka ulang sebagai keputusan bisnis—alur web yang ada membaca dataset bersama langsung dari Supabase dan mengikuti statusnya. Desktop boleh mempertahankan cache lokal untuk offline/performa, tetapi cache itu hanya implementasi teknis; bukan alur impor manual baru.
## Tahapan implementasi dan gerbang kelulusan

### Tahap 0 — Petakan kontrak web dan selisih implementasi desktop

- Petakan kontrak payload, periode, status, audit, dataset BKU/BHP, dan metadata dari web ke adapter lokal desktop; jangan membuka ulang keputusan bisnis yang sudah tercatat.
- Untuk lingkup awal, ikuti jalur sekolah dan Admin Kecamatan yang sudah diprioritaskan. ARKAS per sekolah tetap di luar scope sampai syarat uji yang dicatat di keputusan 14 terpenuhi.
- Catat dengan eksplisit setiap perbedaan antara keputusan pemilik, implementasi lokal web, implementasi desktop, dan keadaan produksi. Keputusan 76 (Admin Kabupaten/Super Admin memilih satu kecamatan) sudah ada tetapi penerapannya ditunda; source web yang masih agregat bukan alasan untuk menyalin perilaku agregat ke desktop.
- Inventaris ketergantungan VPS web—login/callback, akun dan master yang dipakai, sinkron, template, mapping, ekspor, backup, dan cron. Keep-alive yang memanggil Supabase langsung tidak sama dengan layanan web yang mungkin masih diperlukan.

**Gerbang:** matriks selisih source-vs-keputusan selesai, serta seluruh jalur sekolah dan Admin Kecamatan yang akan dipindah ke desktop terpetakan.
### Tahap 1 — Sediakan gerbang cloud yang aman bagi desktop

**Belum dimulai; ditahan sampai pemicu stabilitas pada bagian Status terpenuhi.**

- Login lokal desktop dan identitas Supabase adalah dua hal berbeda. Tetapkan cara desktop membuktikan sesi pengguna ke gerbang cloud tanpa menanam `service_role` di installer.
- Pola pilihan untuk diuji terlebih dahulu: Supabase Edge Function pada project yang sama sebagai gerbang backend desktop. Simpan `service_role`/secret hanya di secrets Edge Function; Function memverifikasi identitas, role, NPSN, dan scope sebelum membaca/menulis. Alternatif akses langsung dengan public key + Supabase Auth/RLS hanya dipilih jika audit RLS membuktikan semua aturan aman. Jangan gunakan anon/public key sebagai bukti identitas.
- Pastikan akun desktop yang sudah ada dapat dipetakan secara aman ke school/admin ID dan scope yang benar; jangan percaya NPSN/role yang hanya dikirim dari UI klien.
- Mode lokal harus tetap bisa membuka database dan mengolah data tanpa internet; fungsi sinkron cloud tentu menunggu jaringan.

**Gerbang:** sekolah tidak dapat mengaku sebagai NPSN lain, admin tidak dapat membaca di luar scope, perangkat tidak mengandung secret, dan login/pemetaan akun tidak bergantung diam-diam pada server web yang nantinya hendak dihentikan.
### Tahap 2 — Verifikasi kebijakan akses dan transaksi database

**Belum dimulai; audit dilakukan saat pelaksanaan dimulai agar mengikuti kondisi project saat itu.**

- Cocokkan skema cloud aktual, SQL migrasi/RPC, dan skema SQLite dengan kontrak web. Jangan menganggap catatan repo membuktikan sendiri keadaan dashboard Supabase saat ini.
- Ikuti model akses yang dipakai aplikasi web: sekolah mengelola dataset sendiri; admin membaca/menulis hanya sesuai peran, scope, dan status workflow. Terapkan status `SYNCED → FORWARDED → VERIFIED/LOCKED` beserta penanda koreksi terpisah sebagaimana keputusan pemilik.
- Audit langsung RLS dan hak akses Supabase. Catatan proyek menyebut keadaan RLS belum dapat dipastikan dari repo; maka ini gerbang keselamatan sebelum desktop berbicara langsung ke API, bukan alasan mengubah alur pengguna.
- Pastikan RPC tulis atomik/idempoten dan aturan VERIFIED/LOCKED sesuai migrasi yang benar-benar terpasang; dokumen proyek pernah mencatat migration pemulihan sebagai belum dijalankan pada pemeriksaan terdahulu, jadi cek keadaan aktual sebelum bergantung padanya.

**Gerbang:** tes API langsung membuktikan akses lintas sekolah/wilayah ditolak, status/koreksi konsisten dengan keputusan, dan keadaan kebijakan cloud aktual terdokumentasi.
### Tahap 3 — Sinkron sekolah dari desktop ke alur cloud yang sama

**Tahap ini ditahan** sampai pemicu stabilitas pada bagian Status terpenuhi. Semua butir di bawah masih rencana; jangan mulai implementasi sebelum itu.

- Ganti backend desktop `/api/sync-payload` agar dataset lokal yang dipetakan disimpan ke cloud lewat gerbang aman Tahap 1; SQLite desktop tetap menjadi salinan kerja/offline.
- Pertahankan kontrak web per NPSN, periode, jenis dataset, metadata sumber/hash, parser version, dan normalisasi baris. Jangan kirim database seed, kredensial, atau seluruh file template sebagai pengganti dataset.
- Terapkan aturan status, lock, dan sinkron ulang yang benar-benar diputuskan. Keputusan 51 menyatakan sekolah boleh memperbaiki miliknya selama belum `LOCKED`; keputusan koreksi menyatakan status tertinggi tetap terjaga dengan penanda koreksi, agar kabupaten tidak kehilangan akses hanya karena sekolah memperbaiki data. Sinkron ulang bukan membuat jalur penerusan baru yang berbeda.
- Buat operasi idempoten dan jelas tangani timeout/hasil tak pasti, retry, respons parsial, konflik, serta kegagalan jaringan. UI menyatakan sukses hanya setelah cloud commit dikonfirmasi; jangan menghapus salinan SQLite bila unggah gagal.

**Gerbang:** tes sinkron pertama dan ulang, retry setelah putus, NPSN yang dimanipulasi, periode/status terkunci, koreksi dataset FORWARDED/VERIFIED, dan kegagalan cloud lulus tanpa kehilangan data atau turunnya akses admin.
### Tahap 4 — Data Supabase terlihat di akun admin desktop

Tahap ini juga ditahan sampai pemicu stabilitas terpenuhi dan Tahap 1–3 lulus.

- Hubungkan daftar dataset, periode aktif, status kelengkapan, dan tampilan regional admin ke sumber Supabase.
- Filter cakupan dilakukan server-side; desktop hanya meminta data yang diizinkan.
- Data sekolah yang baru sinkron menjadi tersedia tanpa file. Tetapkan apakah UI otomatis refresh, polling ringan, atau memakai tombol **Muat ulang**.
- Jika cache lokal admin diperlukan, simpan cache terpisah/teridentifikasi sebagai salinan baca; jangan diam-diam menimpa dataset cloud atau data lokal admin.

**Gerbang:** setelah sekolah A sinkron, admin yang tepat dapat melihatnya setelah mekanisme refresh yang disepakati; admin wilayah lain tidak dapat melihatnya.

### Tahap 5 — Offline, antrean, dan pemulihan

- Saat offline, tombol Sinkron menjelaskan status dan mempertahankan data lokal; mapping/template lokal tetap bisa dipakai tanpa internet.
- Retry saat jaringan pulih aman dari duplikasi dan menghormati status cloud; operasi yang hasilnya belum diketahui harus diperiksa sebelum dikirim ulang.
- Jangan gunakan last-write-wins diam-diam. Konflik harus menjaga aturan koreksi, VERIFIED dan LOCKED yang sudah diputuskan.
- Pertahankan backup SQLite lokal. Untuk Supabase Free, keep-alive hanya aktivitas database—bukan backup. Proyek web mencatat backup terjadwal di VPS dan salinan mingguan di laptop; pastikan mekanisme tersebut tetap tersedia atau diganti sebelum VPS dihentikan.

**Gerbang:** uji offline, putus jaringan di tengah upload, pemulihan DB lokal, dan pemulihan cloud dari backup lulus latihan.
### Tahap 6 — Pilot dan penerimaan pengguna

- Mulai dengan cakupan yang sudah benar-benar diuji di proyek web: satu kecamatan (Purwadadi) dan akun sekolah/Admin Kecamatan. Uji county/SA selection terpisah hanya setelah keputusan 76 dibuka kembali untuk penerapan; jangan menyalin aggregate yang masih ada di source web.
- Cocokkan jumlah baris, nilai, metadata periode, hasil rekap, dataset source dan status di desktop sekolah, Supabase, serta desktop admin.
- Uji NPSN tak cocok, sekolah di luar kecamatan, duplikasi, data lebih lama, koreksi sesudah forward/verify, lock, putus jaringan, serta cloud sementara tidak tersedia.
- Jangan build/rilis sebelum acceptance pengguna selesai.

**Gerbang:** alur setara web terbukti untuk sekolah dan Admin Kecamatan; akses di luar scope gagal; salinan lokal dan pemulihan teruji.
### Tahap 7 — Alih operasi dari web/VPS ke desktop

**Tahap akhir; belum dimulai. Jangan matikan VPS sebagai bagian dari dokumentasi/perencanaan ini.**

- Pastikan desktop tidak bergantung pada endpoint VPS untuk login, pemetaan akun, sinkron cloud, pembacaan admin, periode, ekspor atau fungsi runtime lainnya.
- Keep-alive Supabase yang tercatat memakai cron-job.org langsung ke Supabase; namun status aktual job harus dicek sebelum keputusan operasi, dan itu tidak membuktikan aplikasi desktop telah tersambung.
- Inventaris serta backup berkas VPS yang memang harus dipertahankan (termasuk master/template kerja dan akun bila relevan), lalu uji restore/rollback.
- VPS web baru aman dihentikan setelah semua gerbang cloud dan uji sekolah-admin lulus serta tidak ada dependensi operasional yang tersisa. Mematikan VPS bukan menghapus Supabase.
- **Midtrans tanpa VPS/domain sendiri (rancangan, ditunda):** gunakan Edge Function pada project Supabase yang sama untuk membuat Snap transaction/token memakai Server Key yang disimpan sebagai Function Secret. Desktop membuka hosted Snap payment URL/halaman Midtrans. Jangan pernah menaruh Server Key di installer; jangan mengaktifkan PRO hanya dari redirect/UI client—hanya setelah status diverifikasi server-side.
- URL HTTPS bawaan Edge Function Supabase direncanakan menjadi endpoint publik untuk HTTP(S) notification/webhook, yang memverifikasi status lalu memperbarui transaksi di database; ini menghindari hosting/domain terpisah untuk backend pembayaran. Sebelum produksi, uji keterjangkauan endpoint dari Midtrans, verifikasi notifikasi, retry/duplikasi, redirect kembali ke desktop, dan kecocokan dengan konfigurasi/approval Midtrans. Rancangan ini **belum diuji atau diterapkan**.

**Gerbang:** desktop sekolah-admin lulus ujung-ke-ujung saat VPS web tidak tersedia; Supabase dan mekanisme backup/pemulihan tetap sehat.

## Rancangan Midtrans melalui Supabase (belum diimplementasikan)

Setelah desktop stabil, pembayaran desktop dapat memakai **project Supabase yang sama** melalui Edge Function:

1. Desktop meminta function membuat transaksi; function menentukan order/nominal yang sah dan memanggil Snap memakai Server Key dari secrets.
2. Function mengembalikan token/URL hosted Snap; desktop membuka halaman pembayaran Midtrans di browser.
3. Midtrans mengirim notifikasi ke endpoint HTTPS function yang dapat dijangkau publik. Function memverifikasi notifikasi dan status transaksi, lalu memperbarui catatan pembayaran/PRO di database secara idempoten.
4. Redirect kembali ke desktop hanya untuk kenyamanan UX; bukan bukti pembayaran. Aplikasi membaca status server yang sudah terverifikasi.

**Kebutuhan:** tidak perlu VPS atau domain milik sendiri untuk backend pembayaran, dengan asumsi endpoint HTTPS Edge Function dapat didaftarkan dan dijangkau dari Midtrans. Server Key tidak pernah dikirim ke desktop. Ini rancangan teknis, belum diuji pada akun Midtrans/project Supabase aktif, dan tetap menunggu pemicu stabilitas.

## Yang sudah diputuskan vs gerbang teknis

### Keputusan alur — tidak perlu ditanyakan ulang

- Dataset sekolah disimpan di Supabase agar dapat dibaca admin tanpa pemindahan file.
- Jalur peran/status mengikuti `SYNCED → FORWARDED → VERIFIED/LOCKED`; akses bergantung pada role, scope dan status.
- Sekolah boleh memperbaiki dataset miliknya selama tidak `LOCKED`; penanda koreksi terpisah menjaga status tertinggi dan akses yang sudah dicapai.
- Mesin mapping/template desktop berjalan lokal dari aplikasi terpasang. Supabase adalah lapisan data bersama, bukan tempat mesin mapping harus dijalankan.
- Keputusan 76 untuk Kabupaten/Super Admin memilih satu kecamatan sudah ada, tetapi penerapannya ditunda. Source lama yang agregat bukan spesifikasi desktop.

### Gerbang teknis yang tetap harus dikerjakan

1. **Keamanan akun-klien:** bagaimana desktop terautentikasi ke operasi Supabase dengan aman tanpa membawa `service_role`.
2. **RLS/izin:** audit kebijakan aktual di project Supabase. Repo sendiri menyebut ini belum dapat dipastikan dari kode.
3. **Keselarasan database:** pastikan migrasi SQL dan aturan correction/LOCKED yang dibutuhkan benar-benar terpasang pada project aktif.
4. **Kecocokan adapter:** samakan operasi cloud desktop dengan kontrak SQL/RPC dan model payload web—jangan menganggap adapter SQLite sekarang sudah dapat beralih ke cloud begitu saja.
5. **Penghentian VPS:** verifikasi domain/callback OAuth, autentikasi akun, master/template kerja, backup, dan tugas lain yang mungkin masih berjalan di VPS. Belum ada tindakan mematikan VPS.
## Batas pekerjaan sampai desktop stabil

Sebelum pemilik menyatakan UI dan fitur tambahan desktop stabil, pekerjaan untuk sinkron cloud dan pemindahan pembayaran ke Supabase **tidak dimulai**. Tidak ada pembuatan project, perubahan skema/migrasi aktif, perubahan secret, function deploy, migrasi data, maupun build/rilis khusus rencana ini. Pekerjaan yang boleh dilakukan sebelum pemicu hanya menjaga dokumen rencana ini tetap akurat; implementasi akan dimulai dari audit kondisi cloud saat itu, bukan mengasumsikan status project tetap sama.

## Risiko dan pagar pengaman

- **Pencurian secret dari installer:** dilarang menaruh service-role key di desktop; wajib RLS atau Edge Function terautentikasi.
- **Kehilangan data karena konflik:** pakai revisi/hash, backup, dan aturan konflik eksplisit.
- **Supabase Free dijeda / tak tersedia:** keep-alive dapat membantu menghasilkan aktivitas tetapi bukan jaminan uptime; aplikasi harus tetap bisa bekerja lokal dan menahan antrean.
- **Tidak ada backup otomatis Free:** siapkan dump/backup off-site dan uji pemulihan sebelum data produksi dipindahkan.
- **Ketergantungan VPS tersembunyi:** penghentian dilakukan setelah uji desktop tanpa VPS, bukan hanya karena halaman web tidak dipakai.

## Referensi proyek dan kebijakan

- Desktop: `lib/db-local.js`, `server.js`, `lib/paket-ekspor.js`, `lib/paket-impor.js`.
- Web: `D:\tes\lib\supabase.js`, `D:\tes\server.js` (`persistPayloadDatasets()`), `D:\tes\docs\SUPABASE-FREE-DAN-KEEPALIVE.md`.
- [Supabase Free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Supabase pricing](https://supabase.com/pricing)
- [Supabase backups](https://supabase.com/docs/guides/platform/backups)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Supabase Edge Function secrets](https://supabase.com/docs/guides/functions/secrets)
- [Midtrans Snap integration guide](https://docs.midtrans.com/docs/snap-snap-integration-guide)
- [Midtrans HTTP(S) notifications/webhooks](https://docs.midtrans.com/docs/https-notification-webhooks)
