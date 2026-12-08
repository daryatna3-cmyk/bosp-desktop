# Rencana bertahap: sinkronisasi aplikasi desktop ke Supabase

**Status:** Rencana arsitektur terdokumentasi; **pelaksanaan sinkron dataset ditunda** sampai pemilik menyatakan tampilan dan fitur desktop stabil. Sejak 2026-12-01 sebagian rencana sudah jalan di luar urutan tahap (PRO/Midtrans dan klaim akun) — lihat **Status per 2026-12-08** di bawah; kalimat "belum ada perubahan kode atau konfigurasi cloud" di baris ini berlaku untuk audit 2026-12-01 saja, bukan keadaan sekarang.

**Audit ulang 2026-12-01:** dokumen ini diperiksa terhadap kode web (`D:\tes`) dan desktop (`D:\bosp-desktop`) yang berjalan hari ini. Hasilnya: alur sinkron kedua aplikasi **sudah identik**; yang berbeda hanya adapter tujuan dan pemegang kredensial. Tahap 0 dinyatakan selesai, dan bagian "Peta kesetaraan alur" ditambahkan di bawah. Tidak ada satu pun perubahan kode atau konfigurasi cloud yang dilakukan dalam audit ini.

**Status per 2026-12-08 — diperiksa ulang terhadap kode, git, dan keterangan pemilik.** Sebagian rencana ini sudah dijalankan di luar urutan tahap karena kebutuhan rilis desktop:

- **PRO lewat Midtrans — ter-deploy, tetapi BELUM terbukti jalan di Production.** Keadaan yang dibaca langsung dari dashboard 2026-12-08 (bukan dari README):
  - **Empat** fungsi ter-deploy di project `srjvzhywfpsqeoczddnx` (NextS Studio Project, branch `main`, badge PRODUCTION): `midtrans-notifikasi` (5 deployment), `pro-buat-pesanan` (7), `pro-pesanan` (1), `pro-status` (5). Lulus uji sandbox 2026-12-01 — rincian `supabase/functions/README-DEPLOY.md` §6.
  - **Verify JWT keempat fungsi = OFF.** Ini yang membuat desktop bisa memanggil tanpa header `Authorization`. Konsekuensi: siapa pun yang tahu URL bisa membuat pesanan `PENDING` atau membaca status per NPSN. Uang tetap aman karena aktivasi hanya lewat `midtrans-notifikasi` (tanda tangan) dan `activate_pro` (khusus `service_role`).
  - **URL notifikasi Production sudah benar:** `https://srjvzhywfpsqeoczddnx.supabase.co/functions/v1/midtrans-notifikasi`. URL VPS lama tidak lagi dipakai. Notifikasi berulang & notifikasi menghubungkan akun: kosong.
  - **Redirect Snap sudah dibereskan 2026-12-08:** `payment_settings.finish_url` dan `error_url` (panel sub-tab "Sistem") yang tadinya `http://example.com` sekarang **kosong** dan tersimpan — diverifikasi lewat reload penuh. Snap memakai halaman selesai bawaannya. Finish Redirect URL di menu Pembayaran tetap kosong (tidak dipakai karena fungsi tidak mengirim `callbacks.finish`).
  - **Hak `EXECUTE` sudah aman** (dibaca dari SQL Editor 2026-12-08): `activate_pro`, `consume_lifetime_quota`, `approve_email_reset_request`, `reject_email_reset_request` = `false` untuk `anon` dan `authenticated`, `true` hanya untuk `service_role`. Pencabutan ini dilakukan langsung di project — **tidak ada di berkas SQL repo**, jadi hilang kalau project dibangun ulang dari migrasi.
  - `rls_auto_enable()` masih `true` untuk `anon`/`authenticated` (helper bawaan Supabase; risikonya bukan baca data).
  - **Belum ada pembayaran sukses:** `midtrans-notifikasi` 0 invocation; 5 baris terakhir `pro_orders` semuanya `CANCELED` dengan `pro_until_after = NULL`. PRO pada NPSN `20233250` (`pro_until 2027-09-22 11:27:05+00`) adalah sisa data uji 2026-12-01, bukan hasil bayar. `subscription_plan`/`pro_until` berada di `public.users`, bukan tabel sekolah.
- **Klaim akun "satu NPSN satu akun" lintas perangkat — SELESAI** 2026-12-04/05: `lib/akun-cloud.js` + `supabase/migrations/2026-12-04-klaim-akun-sekolah.sql`, memakai kunci **anon** (bukan service_role) dan tiga fungsi `security definer`.
- **Sinkron dataset BKU/BHP ke Supabase (Tahap 1–4) — BELUM DIMULAI.** Desktop masih menulis ke SQLite (`lib/db-local.js`, `replaceTransactionDataset`) dan layar admin masih membaca SQLite; fungsi `sesi` dan `sinkron` belum ada. Inilah sisa pekerjaan inti dokumen ini.
- **Baris "belum ada Edge Function" di Temuan audit #7 sudah basi** — lihat koreksinya di temuan itu.

**Pemicu mulai:** lanjutkan pekerjaan sinkronisasi hanya setelah pemilik menyatakan perubahan tampilan dan fitur tambahan desktop sudah selesai/stabil. Sampai saat itu, untuk **jalur sinkron dataset** dokumen ini menjadi rencana saja — jangan menjalankan migrasi dataset, membuat gerbang `sesi`/`sinkron`, atau membuat project cloud baru sebelum audit keadaan cloud saat itu. Larangan lama "membuat Edge Function / mengubah konfigurasi Midtrans" **tidak lagi berlaku untuk jalur PRO**, karena jalur itu sudah berjalan dan teruji (lihat Status per 2026-12-08).

**Keputusan platform:** gunakan project Supabase yang saat ini dipakai versi web; tidak membuat project baru dan tidak memindahkan database dari nol. Desktop tetap memakai SQLite lokal untuk kerja/offline, sementara Supabase menjadi lapisan berbagi dataset.

## Tujuan — mengikuti alur web yang telah diputuskan

Sekolah tetap mengolah/memetakan data dan menyimpan salinan lokal di SQLite desktop. Saat online, tombol **Sinkron** mengirim dataset ke Supabase. Akun admin desktop membaca dataset yang sama dari Supabase sesuai peran dan status alur kerja. Tidak ada kirim file lewat WhatsApp dan tidak perlu VPS web untuk menjalankan mesin mapping, karena mesin/template sudah ikut aplikasi desktop.

Desktop tidak mengubah makna alur bisnis web. Perbedaannya adalah **lokasi mesin kerja**: web menjalankan mapping dan template kerja di VPS; desktop menjalankan mapping memakai aplikasi/template terpasang. Supabase tetap menjadi penyimpanan bersama untuk dataset yang sudah disinkronkan.

## Kondisi awal yang sudah diperiksa

- Desktop memakai SQLite lokal di `lib/db-local.js`. Endpoint desktop `/api/sync-payload` (`server.js:4013`) memanggil `persistPayloadDatasets()` (`server.js:362`), dan helper itu menulis ke adapter SQLite lokal—bukan ke Supabase. Seed database installer adalah salinan master/data awal untuk instalasi, bukan sinkron cloud antar-laptop.
- Keputusan sasaran cloud: gunakan project Supabase versi web yang sudah ada (project yang sama, schema/data/account yang sudah ada sejauh kompatibel); jangan membuat project baru. Sebelum pelaksanaan, audit skema dan migrasi aktif lalu tambahkan hanya perubahan yang memang diperlukan dan disetujui.
- Versi web di `D:\tes` sudah memiliki alur cloud: `/api/sync-payload` → `persistPayloadDatasets()` (`D:\tes\server.js:235`) → RPC `replace_transaction_dataset` di Supabase (`D:\tes\lib\supabase.js:260`); web adapter REST memakai `SUPABASE_SERVICE_ROLE_KEY` di sisi server.
- Versi web juga sudah membaca dataset Supabase untuk editor/riwayat admin melalui pembacaan regional yang dibatasi role/scope. Pengolahan sheet dan ekspor web menggunakan template/mesin mapping di VPS.
- **Mesin mapping dan template sudah ikut aplikasi desktop**, jadi penggantian peran VPS sudah terjadi pada bagian ini: `template/`, `lib/xlsx-ops.js`, `lib/exporter.js`, `lib/pajak-export.js` ada di project desktop, dan `template/**` ikut dipaketkan (`package.json`). Yang belum pindah peran hanyalah penulisan ke Supabase.
- Keputusan alur/status yang berlaku ada di `D:\tes\docs\SCOPE-GABUNGAN-BOSP.md` §G.2.4.2, §H, §K.3, dan Buku Keputusan. Keep-alive Supabase Free lewat cron-job.org langsung ke fungsi Supabase telah dicatat pemilik terpasang. Itu terpisah dari VPS web.
- Keputusan tentang isi yang boleh dilihat serta kapan akses naik/turun mengikuti status dataset `SYNCED → FORWARDED → VERIFIED/LOCKED`. Sinkron ulang mengikuti penanda koreksi terpisah dan aturan yang telah diputuskan; jangan menggantinya dengan alur file import baru.
- `SUPABASE_SERVICE_ROLE_KEY` tidak boleh dimasukkan ke installer atau aplikasi desktop. Versi web dapat menyimpannya karena ia berjalan di server terkendali; desktop terpasang adalah klien yang dapat diperiksa pengguna.

### Temuan audit 2026-12-01 (terverifikasi pada kode)

1. **Satu baris impor adalah satu-satunya pemisah alur.** `server.js` desktop mengambil seluruh fungsi dataset dari `require('./lib/db-local')`; `server.js` web mengambilnya dari `require('./lib/supabase')`. `server.js` desktop **tidak memiliki satu pun rujukan** ke `lib/supabase`.
2. **Fungsi `persistPayloadDatasets()` kedua project sama isinya.** Desktop 68 baris, web 65 baris; **40 baris pertama identik** (pemecahan baris per periode, pengelompokan BKU/BHP, penentuan periode aktif, `assertGroupsMatchActivePeriod`). Perbedaan mulai baris 41, yaitu blok penyimpanan: desktop membungkus panggilan yang sama dengan `try/catch`.
3. **Argumen penulisan identik, termasuk checksum.** Keduanya memanggil `replaceTransactionDataset({ schoolId, periodeId, datasetType, rows, sourceFilename, sourceHash, parserVersion, uploadedBy, metadata })` dengan rumus `sourceHash = sha256(JSON.stringify({ files, type, rows }))`. Artinya `source_hash` web dan desktop dapat dibandingkan langsung.
4. **Aturan status sudah diport, bukan dibuat baru.** RPC `phase3a-period-dataset.sql` menyatakan `VERIFIED`/`LOCKED` immutable; `phase6-verified-boleh-diperbaiki.sql:56-86` mengubahnya menjadi hanya `LOCKED` yang immutable, status `FORWARDED`/`VERIFIED` tidak diturunkan, dan `correction_state = 'CORRECTED'`. Adapter lokal desktop menulis aturan phase6 itu persis (`lib/db-local.js`, `replaceTransactionDataset`).
5. **RPC hanya boleh dijalankan `service_role`.** `phase3a-period-dataset.sql:194-195`: `revoke all ... from public` lalu `grant execute ... to service_role`. Jadi sinkron web adalah penulisan berhak istimewa di sisi server, bukan operasi klien.
6. **phase6 SUDAH terpasang di project aktif — dipasang dan diverifikasi ulang 2026-12-01 di SQL Editor `srjvzhywfpsqeoczddnx` (NextS Studio Project, branch `main`, plan FREE).** Isi `D:\tes\supabase\phase6-verified-boleh-diperbaiki.sql` dijalankan apa adanya (idempoten, dibungkus `begin/commit`), lalu diperiksa dengan empat kueri di bagian "Cara memastikan phase6 benar-benar terpasang" — bukan dari banner "Success". Hasil terukur:
   - **Kueri 1 → 3 baris:** `corrected_at` (`timestamp with time zone`, default `NULL`), `corrected_by` (`uuid`, default `NULL`), `correction_state` (`text`, default `'NONE'::text`). Sebelumnya tabel hanya 19 kolom dan ketiganya tidak ada.
   - **Kueri 2 → 1 baris:** fungsi terpasang bertanda tangan `replace_transaction_dataset(uuid,uuid,text,jsonb,text,text,text,uuid,jsonb)`, `gerbang_hanya_locked=true`, `gerbang_verified_locked=false`, `ada_penanda_koreksi=true`, `status_tidak_diturunkan=true`. Artinya `VERIFIED` tidak lagi terkunci, `FORWARDED`/`VERIFIED` tidak diturunkan, dan penanda `CORRECTED` aktif. `panjang_definisi=4095` (satu karakter di bawah batas 4096) tetapi keempat uji pola mengevaluasi benar, jadi badan fungsi tersimpan utuh.
   - **Kueri 3 → 2 baris:** `postgres` dan `service_role` boleh, tidak ada baris `anon`/`authenticated`. **Kueri 4:** `proacl` hanya `postgres=X/postgres` dan `service_role=X/postgres`, tanpa entri `=X/...` (PUBLIC tidak ikut).
   - **Akibatnya:** aturan cloud sekarang **sama** dengan adapter lokal desktop (`lib/db-local.js`, hanya `LOCKED` yang immutable). Blocker Tahap 2 yang tercatat di draf sebelumnya **sudah tidak ada**.
   - **Catatan kenapa sebelumnya sempat terbaca "belum terpasang":** (a) organisasi punya **dua project** — `Nexts Studio Cadangan` (`wntljohztlxzndynjyqm`, **paused**) dan `NextS Studio Project` (`srjvzhywfpsqeoczddnx`, aktif); mudah tertukar; (b) berkas phase6 dibungkus `begin`/`commit`, jadi **satu galat saja membatalkan seluruh berkas** dan `ALTER TABLE` ikut batal sementara skrip tampak "sudah dijalankan". Pelajarannya tetap berlaku: **setelah menjalankan migrasi, periksa keadaan dengan kueri, jangan percaya banner.**
7. **Belum ada Edge Function dibuat.** `D:\tes\supabase` berisi 24 berkas `.sql` + `schema.sql`; tidak ada direktori `functions/`. Gerbang Tahap 1 benar-benar dari nol. — **BASI per 2026-12-08:** repo desktop sekarang punya `supabase/functions/` berisi empat fungsi (`pro-buat-pesanan`, `midtrans-notifikasi`, `pro-status`, `pro-pesanan`), dan **keempatnya terbukti ter-deploy** di project (dibaca dari dashboard: "Viewing 4 functions in total"). Yang masih benar-benar dari nol hanyalah gerbang **sinkron dataset**: fungsi `sesi` + `sinkron`.
8. **`supabase/**/*` ikut dipaketkan ke installer** (`package.json`, blok `files`). Tidak berisi rahasia, tetapi salinannya akan menyimpang dari cloud dan tidak dipakai runtime. Perlu diputuskan: tetap dibawa atau dikeluarkan.

## Peta kesetaraan alur web ↔ desktop

| Tahap alur | Web (VPS) | Desktop (sekarang) | Setara? |
|---|---|---|---|
| Klik Sinkron di klien | `POST /api/sync-payload` (`app.js:605`) | endpoint yang sama, `app.js:605` tidak berubah | Ya |
| Pisah periode & kelompokkan | `persistPayloadDatasets()` | fungsi yang sama (40 baris identik) | Ya |
| Periode aktif | `alignPeriodForSchool` / gate `strict` | sama (`BOSP_PERIOD_GATE`, bawaan `auto`) | Ya |
| Checksum sumber | `sha256({files,type,rows})` | rumus sama | Ya |
| Tulis dataset | RPC `replace_transaction_dataset` via PostgREST | fungsi lokal dengan aturan phase6 yang sama | Kontrak ya, tujuan beda |
| Kredensial | `service_role` di server VPS | tidak ada (tidak butuh, menulis lokal) | **Beda** |
| Admin membaca data sekolah lain | baca Supabase sesuai role/scope | baca SQLite lokal, hanya data laptop itu | **Beda** |

Kesimpulan yang menggantikan draf sebelumnya: desktop **bukan** membangun alur sinkron baru. Ia sudah menjalankan alur web dengan tujuan penyimpanan berbeda. Yang tersisa dua hal: memindahkan tujuan tulis ke Supabase (tukar adapter) dan memberi desktop cara membuktikan identitas tanpa membawa `service_role` (gerbang).

## Alur sasaran — port perilaku web, bukan membuat proses baru

1. **Sekolah memetakan/mengolah dan menyimpan data.** Di desktop mesin/template ada lokal; data lokal tetap tersedia saat offline.
2. **Sekolah menekan Sinkron ketika online.** Desktop mengirim dataset sekolah sendiri per periode/jenis yang memang disinkronkan (BKU/BHP; ARKAS mengikuti batasan web yang berlaku). NPSN, periode, metadata/revisi, dan validasi tetap mengikuti kontrak web.
3. **Supabase menyimpan versi bersama** memakai aturan transaksi, idempotensi, checksum/metadata, dan status yang sama dengan jalur web. Keberhasilan ditampilkan hanya setelah penyimpanan cloud dikonfirmasi. Offline/gagal tidak menghapus atau merusak data lokal.
4. **Admin membaca data dari Supabase, bukan mengimpor file ke DB lokal.** Data sekolah langsung muncul di daftar/editor/riwayat admin yang berhak sesuai status dan cakupan. Admin Kecamatan meneruskan sinkron; Admin Kabupaten memvalidasi atau mengunci sesuai alur web. Status itu menentukan ketersediaan data lintas-peran.
5. **Mesin mapping, template ekspor, dan pembuatan output admin tetap berjalan di desktop** memakai template lokal yang sudah dipaketkan. VPS web tidak diperlukan untuk menjalankan pemetaan, render, atau ekspor desktop.

**Koreksi terhadap draf sebelumnya:** pertanyaan “admin lihat cloud atau menekan Impor ke SQLite?” tidak perlu dibuka ulang sebagai keputusan bisnis—alur web yang ada membaca dataset bersama langsung dari Supabase dan mengikuti statusnya. Desktop boleh mempertahankan cache lokal untuk offline/performa, tetapi cache itu hanya implementasi teknis; bukan alur impor manual baru.
## Rancangan gerbang Edge Function (isi Tahap 1)

**Belum diimplementasikan.** Bagian ini rancangan alur, bukan catatan pekerjaan yang sudah jalan.

### Prinsip yang mengunci rancangan

- Kunci `service_role` hanya hidup di **Function Secrets**; tidak pernah masuk installer, tidak pernah dikirim ke desktop.
- Identitas diverifikasi dari **keputusan server**, bukan dari kiriman klien: NPSN, role, dan scope diambil ulang dari database, lalu dibandingkan dengan klaim token. Body permintaan tidak pernah dipercaya sebagai bukti identitas.
- Function berbicara ke database lewat RPC yang sudah ada (`replace_transaction_dataset`), bukan INSERT manual. RPC itulah yang menegakkan `LOCKED` dan `correction_state`.

### Alur satu kali Sinkron

1. **Desktop login lokal seperti sekarang.** Token sesi perangkat dibuat oleh server desktop, disimpan di SQLite; kata sandi tidak disimpan di Function.
2. **Penukaran identitas.** Satu kali per sesi, desktop memanggil `POST /functions/v1/sesi` membawa kredensial yang sudah dipakai login lokal. Function memverifikasi ke tabel `users`, lalu mengembalikan token akses berumur 30 menit (lihat "Keputusan: umur token") berisi `sub` (user id), `role`, `school_id`/`kecamatan_id`/`kabupaten_id`, dan `exp`. Token ini ditandatangani rahasia Function; kata sandi tidak ikut ke mana pun setelah itu.
3. **Sinkron.** Desktop memanggil `POST /functions/v1/sinkron` dengan header `Authorization: Bearer <token>` dan payload yang **sama** dengan yang dikirim ke `/api/sync-payload` hari ini (`npsn`, `periode`, `bku`, `bhp`, `sourceFiles`, metadata).
4. **Verifikasi di Function.** Periksa tanda tangan + `exp` token; ambil ulang user dan sekolah dari DB; bandingkan `npsn` payload dengan `school_id` milik user. Tidak cocok → `403 SCHOOL_SCOPE_FORBIDDEN`. Peran admin dicek dari DB, bukan dari body.
5. **Gerbang status.** Function memastikan periode yang dituju bukan `LOCKED`, dan meneruskan penulisan lewat RPC agar aturan phase6 (`FORWARDED`/`VERIFIED` tidak diturunkan, `correction_state = 'CORRECTED'`) tetap satu sumber kebenaran.
6. **Idempotensi.** Sebelum menulis, bandingkan `source_hash` tersimpan dengan yang dikirim. Sama → balas `unchanged` tanpa menyentuh baris. Beda → tulis, lalu kembalikan `dataset_id`, `status`, `correction_state`, dan `source_hash` yang tersimpan.
7. **Biaya dan jejak.** Kuota pemakaian dan `audit_log` dicatat di sisi Function, memakai `actor` = user id dari token—bukan dari body.
8. **Jawaban ke desktop.** Desktop baru menampilkan "tersinkron" setelah function mengembalikan hasil commit. Timeout atau balasan tak jelas → status antrean `unknown`, diperiksa dulu sebelum dikirim ulang.

### Yang wajib tersedia sebelum function ditulis

- Akses project Supabase untuk deploy function dan mengatur secrets (pemilik yang menjalankan, bukan disimpan di jawaban mana pun).
- ~~Konfirmasi migrasi phase6 (`correction_state`, `corrected_at`, `corrected_by`) benar-benar terpasang di project aktif~~ — **SELESAI 2026-12-01**: terpasang dan terverifikasi dengan empat kueri (Temuan audit #6). Kueri pemeriksanya tetap disimpan di bagian "Cara memastikan phase6 benar-benar terpasang" untuk audit ulang kapan pun.
- ~~Keputusan umur token~~ — sudah diputuskan di "Keputusan: umur token". Yang masih harus dibuat: penanda pencabutan per perangkat (tabel perangkat atau kolom di `users`) yang dipanggil saat "lepas ikatan".
- Uji beban payload baris BKU/BHP satu semester penuh terhadap batas waktu dan ukuran function.

### Risiko yang harus dijawab rancangan ini

- **Token dicuri dari laptop:** karena itu umur token pendek, bisa dicabut per perangkat, dan tidak memberi hak apa pun di luar NPSN/scope miliknya.
- **Function jadi satu-satunya jalan:** bila function mati, sekolah tidak bisa sinkron—tetapi tetap bisa bekerja lokal. Jangan pernah menjadikan function sebagai syarat membuka aplikasi.
- **Percaya klaim klien:** dilarang. Setiap field scope di body hanya dipakai sebagai pembanding, bukan sebagai dasar keputusan.

### Keputusan: umur token (ditetapkan 2026-12-01)

| Hal | Nilai | Alasan |
|---|---|---|
| Token akses | **30 menit** | Hanya dipakai saat menekan Sinkron. Cukup panjang untuk satu rangkaian unggah, cukup pendek sehingga token bocor cepat mati. |
| Token penyegar (refresh) | **30 hari**, rotasi sekali pakai | Sekolah tidak perlu mengetik sandi tiap hari; token lama mati begitu dipakai untuk menukar yang baru. |
| Batas absolut | **90 hari** | Setelah itu login ulang manual, walaupun perangkat masih dipakai. Membatasi kerusakan bila perangkat hilang tanpa pernah dilaporkan. |
| Toleransi jam | 2 menit | Jam laptop sekolah sering melenceng; tanpa toleransi, token baru bisa ditolak. |
| Pencabutan | saat "lepas ikatan" | Mencabut token penyegar per perangkat; token akses yang masih hidup otomatis mati dalam ≤30 menit. |

Konsekuensi yang harus diikuti: token penyegar disimpan terenkripsi di sisi OS (Electron `safeStorage`/DPAPI), bukan teks biasa di SQLite. Selama 90 hari sekolah tidak pernah mengetik sandi lagi, jadi jangan memilih umur penyegar yang lebih panjang dari itu.

### Cara memastikan phase6 benar-benar terpasang (hanya baca)

**Status: sudah dijalankan 2026-12-01 dan LULUS** (hasil terukur di Temuan audit #6). Bagian ini dipertahankan sebagai prosedur audit ulang — misalnya setelah restore backup, pindah project, atau saat memeriksa apakah sesi SQL sebelumnya benar-benar ter-commit.

Jalankan di SQL Editor project aktif. Semua kueri di bawah tidak mengubah apa pun.

Di SQL Editor Supabase, beri nama tiap kueri tersimpan dengan pola `NN · fase/topik · keterangan` (mis. `36 · phase3b · RPC fix`) supaya mudah dicari — 46 kueri yang ada sudah dinamai dengan pola ini pada 2026-12-01.

```sql
-- 1. Kolom penanda koreksi harus ada (phase6). Harapan: 3 baris.
select column_name, data_type, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'transaction_datasets'
  and column_name in ('correction_state', 'corrected_at', 'corrected_by')
order by column_name;

-- 2. Versi RPC mana yang sedang terpasang.
select
  case
    when pg_get_functiondef(p.oid) ilike '%v_existing_status = ''LOCKED''%' then 'phase6 (hanya LOCKED)'
    when pg_get_functiondef(p.oid) ilike '%in (''VERIFIED'', ''LOCKED'')%' then 'phase3a/3b (VERIFIED masih terkunci)'
    else 'versi lain — periksa manual'
  end as aturan_gerbang,
  pg_get_functiondef(p.oid) ilike '%correction_state = ''CORRECTED''%' as ada_penanda_koreksi,
  pg_get_functiondef(p.oid) ilike '%transaction_datasets.status in (''FORWARDED'', ''VERIFIED'')%' as status_tidak_diturunkan
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'replace_transaction_dataset';

-- 3. Hak eksekusi: hanya service_role.
select r.rolname,
       has_function_privilege(r.rolname,
         'public.replace_transaction_dataset(uuid,uuid,text,jsonb,text,text,text,uuid,jsonb)',
         'EXECUTE') as boleh
from pg_roles r
where r.rolname in ('anon', 'authenticated', 'service_role')
order by r.rolname;

-- 4. Daftar ACL mentah fungsi (memastikan PUBLIC tidak ikut).
select p.oid::regprocedure as fungsi, p.proacl
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'replace_transaction_dataset';
```

Lulus bila: kueri 1 memberi 3 baris; kueri 2 memberi `phase6 (hanya LOCKED)` dengan dua kolom boolean `true`; kueri 3 memberi `anon=false`, `authenticated=false`, `service_role=true`; kueri 4 tidak memuat entri tanpa nama peran (yaitu `=X/...`, tanda PUBLIC masih boleh).

Bila kolom belum ada atau gerbangnya masih `VERIFIED` terkunci, jalankan `D:\tes\supabase\phase6-verified-boleh-diperbaiki.sql` apa adanya. Berkas itu idempoten (`add column if not exists` + `create or replace`), dibungkus `begin/commit`, tidak menghapus data, dan tidak menyentuh baris di luar dataset yang sedang diganti. Sesudah dijalankan, ulangi kueri 1–4.

### Temuan audit RLS dan hak akses (snapshot 2026-12-01, hanya baca)

Diperiksa langsung di project aktif dengan 6 kueri `select`. **Ini snapshot persiapan, bukan kelulusan gerbang Tahap 2** — audit wajib diulang saat pelaksanaan dimulai.

1. **RLS menyala di seluruh 13 tabel** `public` (`relrowsecurity = true`) dan tidak dipaksa (`relforcerowsecurity = false`). Tabelnya: `admin_period_settings`, `arkas_datasets`, `audit_log`, `bhp`, `bku`, `bosp_periods`, `email_reset_requests`, `kabupaten`, `kecamatan`, `pro_orders`, `schools`, `transaction_datasets`, `users`.
2. **`pg_policies` kosong — nol kebijakan.** Dengan RLS aktif tanpa policy, `anon`/`authenticated` kena default-deny. Ini menjelaskan mengapa web bisa aman tanpa policy: seluruh akses data lewat `service_role` di server, bukan lewat kunci anon.
3. **Hak tabel untuk `anon`/`authenticated` hanya `REFERENCES`, `TRIGGER`, `TRUNCATE`.** Tidak ada `SELECT`/`INSERT`/`UPDATE`/`DELETE` di 13 tabel. Jalur PostgREST langsung ke tabel tertutup.
4. **Hak fungsi adalah celahnya.** Dari 8 fungsi `public`, 7 adalah `security definer` dengan `search_path` dipaku. `anon` boleh `EXECUTE`: `activate_pro`, `consume_lifetime_quota`, `approve_email_reset_request`, `reject_email_reset_request`, `keepalive`, `rls_auto_enable`, `set_updated_at`. Yang benar: `replace_transaction_dataset` → `anon = false`, `authenticated = false`.
5. **Tiga fungsi sensitif tidak memeriksa identitas pemanggil** (dibaca dari `pg_get_functiondef`):
   - `activate_pro(p_user_id uuid, p_months integer)` — tanpa `auth.uid()`/role. Hanya `null`-check. Memperbarui `users.subscription_plan='PRO'` dan `pro_until += p_months`. Pemanggil bebas memilih `p_user_id` dan `p_months` → **eskalasi hak paling langsung**.
   - `consume_lifetime_quota(p_user_id, p_action)` — tanpa cek pemanggil; menaikkan `free_upload_used`/`free_download_used`/`free_excel_download_used` milik user yang ditunjuk. Risikonya menghabiskan kuota orang lain, bukan menambah kuota.
   - `approve_email_reset_request(p_request_id, p_reviewer_id)` — `p_reviewer_id` diterima apa adanya dan hanya dicatat ke `audit_log`. Menyetujui request berstatus `PENDING` mana pun, mengubah `users.username` menjadi `new_email` milik request itu. **Apakah ini bisa berujung pengambilalihan akun belum bisa disimpulkan** dari ketiga fungsi ini saja — pembuatan baris `PENDING` dan cara login memakai `username`/`email` belum diperiksa.
6. **Jalur paparan kunci anon nyata tapi tidak langsung.** Kode klien web tidak memuat kunci anon (hanya `scripts/verify-supabase.js` dan `scripts/periksa-laptop.js` di sisi server yang menyebutnya). Namun `SUPABASE_ANON_KEY` disimpan di **cron-job.org** sebagai header `apikey` untuk `rpc/keepalive` (`D:\tes\docs\SUPABASE-FREE-DAN-KEEPALIVE.md` §3.3) — jadi kunci itu berada di tangan pihak ketiga.
7. **Rekomendasi (belum dijalankan, menunggu keputusan pemilik):** cabut `EXECUTE` dari `anon`/`authenticated` untuk `activate_pro`, `consume_lifetime_quota`, `approve_email_reset_request`, `reject_email_reset_request`, dan `rls_auto_enable`; sisakan `keepalive` untuk cron. Alternatif yang lebih kuat: tambahkan guard `auth.uid()`/role admin di dalam fungsi. Ini perubahan produksi, jadi tidak dijalankan sebagai bagian dari audit.

### Inventaris dependensi VPS (dari kode dan dokumen, 2026-12-01)

Dibaca dari `D:\tes`. **Keadaan VPS yang sebenarnya tidak diperiksa dari sini** — daftar ini menunjukkan apa yang *menurut kode* harus jalan di suatu tempat yang punya domain publik.

| Yang berjalan di web/VPS | Bukti | Sudah ada padanannya di desktop? |
|---|---|---|
| Login Google (OAuth + callback) | `server.js:2584-2587` `callbackURL: BASE_URL + '/auth/google/callback'`; rute `/auth/google` `:2601`, `/auth/google/callback` `:2620`; endpoint `google-session` `:804`, `google-status` `:2465`, `google-pending` `:2470`, `google-register` `:2475`, `google-cancel` `:2549` | **Tidak perlu.** Desktop login lokal: `lib/db-local.js:79-80` menerima `username` atau `google_email` sebagai nama masuk. Tidak ada OAuth di desktop. |
| Pemegang `service_role` untuk tulis dataset | `lib/supabase.js:743-744` | Belum. Ini yang digantikan gerbang Edge Function (Tahap 1). |
| Pembuatan transaksi Midtrans + webhook notifikasi | `server.js:2133-2189` (buat), `:2200` (sinkron status), `:2314` (batal), `:2398` `/api/midtrans/notification`; kunci di `lib/midtrans.js:55-57` | Belum. Desktop punya `lib/midtrans.js`, tetapi **notifikasi dari Midtrans butuh URL HTTPS publik** — tidak bisa ditampung desktop. |
| Cadangan basis data terjadwal | `scripts/backup-restore.js` (`backup`/`verify`/`restore`/`rehearsal`), butuh `DATABASE_URL` + `pg_dump` ≥ versi server; jadwal di crontab VPS, hasil di `/srv/bosp-backup` (`docs/PEMASANGAN-VPS-IDCLOUDHOST.md`) | Belum. Backup SQLite lokal bukan pengganti backup Supabase. |
| Penyajian web statis + API | `server.js` (express, folder `public/`) | Tidak perlu — desktop menyajikan berkasnya sendiri. |
| Keep-alive Supabase | `docs/SUPABASE-FREE-DAN-KEEPALIVE.md` §3.3 — cron-job.org langsung ke `rpc/keepalive` | **Bukan milik VPS.** Tidak terpengaruh. |

**Kesimpulan untuk Tahap 7:** tiga hal tidak otomatis pindah bersama aplikasi desktop — (1) callback OAuth Google, (2) webhook notifikasi Midtrans, (3) cron cadangan basis data. Nomor 1 tidak dibutuhkan desktop. Nomor 2 dan 3 harus punya rumah baru (Edge Function + penjadwal) **sebelum** VPS dimatikan, atau pembayaran PRO dan cadangan berhenti tanpa suara. Selebihnya — mesin mapping, template, ekspor, penulisan dataset — sudah ada di desktop atau pindah ke gerbang Tahap 1.

## Tahapan implementasi dan gerbang kelulusan

### Tahap 0 — Petakan kontrak web dan selisih implementasi desktop

**Status: SELESAI (audit 2026-12-01).** Kontrak payload, periode, status, audit, checksum, dan metadata sudah terpetakan; rinciannya ada di "Temuan audit 2026-12-01" dan "Peta kesetaraan alur" di atas. Yang belum selesai dari tahap ini hanya satu: memastikan keadaan **aktual** project Supabase (RLS, migrasi yang benar-benar terpasang) — itu dipindah ke Tahap 2 karena hanya bisa dijawab dengan akses cloud.

- ~~Petakan kontrak payload, periode, status, audit, dataset BKU/BHP, dan metadata dari web ke adapter lokal desktop~~ — selesai; jangan membuka ulang keputusan bisnis yang sudah tercatat.
- Untuk lingkup awal, ikuti jalur sekolah dan Admin Kecamatan yang sudah diprioritaskan. ARKAS per sekolah tetap di luar scope sampai syarat uji yang dicatat di keputusan 14 terpenuhi.
- Catat dengan eksplisit setiap perbedaan antara keputusan pemilik, implementasi lokal web, implementasi desktop, dan keadaan produksi. Keputusan 76 (Admin Kabupaten/Super Admin memilih satu kecamatan) sudah ada tetapi penerapannya ditunda; source web yang masih agregat bukan alasan untuk menyalin perilaku agregat ke desktop.
- Inventaris ketergantungan VPS web—login/callback, akun dan master yang dipakai, sinkron, template, mapping, ekspor, backup, dan cron. Keep-alive yang memanggil Supabase langsung tidak sama dengan layanan web yang mungkin masih diperlukan.

**Gerbang:** matriks selisih source-vs-keputusan selesai, serta seluruh jalur sekolah dan Admin Kecamatan yang akan dipindah ke desktop terpetakan.
### Tahap 1 — Sediakan gerbang cloud yang aman bagi desktop

**Belum dimulai; ditahan sampai pemicu stabilitas pada bagian Status terpenuhi.**
Gerbang di tahap ini **khusus sinkron dataset**. Fungsi PRO yang sudah ter-deploy tidak dihitung sebagai kemajuan tahap ini, walaupun ia memakai pola yang sama (Function memegang `service_role`).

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

- **Tukar adapter, jangan tulis ulang alur.** Sesudah Tahap 1 lulus, satu-satunya perubahan di `server.js` desktop adalah asal fungsi dataset: dari `require('./lib/db-local')` menjadi adapter cloud yang memanggil gerbang Tahap 1. `persistPayloadDatasets()`, pemecahan periode, pengelompokan, rumus `source_hash`, dan aturan phase6 tidak diubah. SQLite desktop tetap menjadi salinan kerja/offline, dan penulisan lokal tetap terjadi agar data tidak bergantung pada jaringan.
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

### Keadaan nyata di desktop (diperiksa 2026-12-01)

Mesin PRO **sudah lengkap** di desktop; yang tidak bisa dikerjakan desktop hanya dua hal.

| Bagian | Bukti | Status |
|---|---|---|
| Harga dan pajak satu sumber | `lib/pro-pricing.js` — DPP 149.900, PPN 11%, 12 bulan, bulanan `dijual: false` | Ada |
| Pesanan dan aktivasi | `lib/pro-orders.js` (lewat `activate_pro`, bukan tulis `pro_until` sendiri) | Ada |
| Mesin Midtrans | `lib/midtrans.js` — Snap, status, batal, verifikasi tanda tangan | Ada |
| Rute server | `server.js:2592` `/api/pro/info`, `:2638` `/api/pro/aktivasi`, `:2702` `/api/pro/order`, `:2782` `/api/pro/sinkron`, `:2883` `/api/pro/batal`, `:2968` `/api/midtrans/notification` | Ada |
| Membuat transaksi Snap | butuh `MIDTRANS_SERVER_KEY` di `process.env` | **Tidak bisa di desktop** — kunci rahasia tidak boleh ikut ke laptop sekolah |
| Menerima notifikasi Midtrans | `server.js:2968`, butuh URL HTTPS publik | **Tidak bisa di desktop** — server desktop hanya `localhost` |
| Aktivasi PRO | `lib/db-local.js:61` — `activate_pro` melempar `OFFLINE_PRO_DISABLED` | Sengaja dimatikan saat offline |

Artinya rencana "PRO lewat Supabase saja" bukan membangun ulang fitur, melainkan memindahkan dua bagian yang memang tidak boleh ada di desktop ke Edge Function, lalu menyambungkan kembali rute yang sudah ada.

### Prasyarat wajib sebelum pembayaran dihidupkan

**`activate_pro` sekarang bisa dipanggil siapa saja.** Dari audit RLS 2026-12-01: fungsinya `security definer`, `anon` boleh `EXECUTE`, dan di dalamnya tidak ada pemeriksaan `auth.uid()` maupun role — hanya `if p_user_id is null`. Selama ini dibiarkan karena belum ada uang yang mengalir. Begitu pembayaran hidup, lubang ini berubah dari "cacat izin" menjadi **kebocoran uang langsung**: siapa pun yang memegang kunci anon (antara lain tersimpan di cron-job.org) bisa menjadikan akun mana pun PRO tanpa membayar.

Karena itu urutan kerjanya tidak boleh dibalik: **cabut dulu `EXECUTE` dari `anon`/`authenticated` untuk `activate_pro` (dan `consume_lifetime_quota`), baru bangun alurnya.** Sesudah dicabut, hanya `service_role` — yaitu Edge Function — yang bisa mengaktifkan PRO.

**Diperiksa 2026-12-08 di SQL Editor project — SUDAH DICABUT, tetapi belum tercatat di repo.** Hasil `has_function_privilege` per 2026-12-08:

| Fungsi | anon | authenticated | service_role |
|---|---|---|---|
| `activate_pro(uuid,integer)` | false | false | true |
| `consume_lifetime_quota(uuid,text)` | false | false | true |
| `approve_email_reset_request` | false | false | true |
| `reject_email_reset_request` | false | false | true |
| `rls_auto_enable()` | **true** | **true** | true |

Jadi lubang uang yang dikhawatirkan di atas **sudah tertutup di project**. Yang belum: pencabutan itu **tidak ada di berkas migrasi** repo desktop maupun `D:\tes\supabase` (di sana hanya ada `grant execute ... to service_role`, yang tidak mencabut hak bawaan `PUBLIC`). Kalau project dibangun ulang dari migrasi, lubangnya terbuka lagi tanpa jejak. Tindakan yang benar sekarang: **tulis satu migrasi idempoten** berisi `revoke execute ... from anon, authenticated` untuk keempat fungsi bisnis itu, supaya keadaan project dan repo tidak lagi berbeda. `rls_auto_enable()` boleh dibiarkan (helper bawaan, bukan pembaca data).

### Urutan pelaksanaan yang diusulkan

1. **Tutup lubang dulu (produksi, kecil).** `revoke execute ... from anon, authenticated` pada `activate_pro`, `consume_lifetime_quota`, `approve_email_reset_request`, `reject_email_reset_request`, `rls_auto_enable`. `keepalive` tetap untuk cron. Uji ulang dengan kueri hak akses.
2. **Edge Function `pro-buat-pesanan`.** Memverifikasi identitas pemanggil (token perangkat/sesi), **menghitung nominal di server** dari tabel harga — bukan dari kiriman desktop — membuat baris `pro_orders` berstatus `PENDING`, memanggil Snap dengan Server Key dari Function Secret, mengembalikan `token`/`redirect_url`.
3. **Edge Function `midtrans-notifikasi`.** Didaftarkan sebagai *Payment Notification URL* di dasbor Midtrans. Wajib `verify_jwt = false` (Midtrans tidak mengirim JWT), tetapi **wajib memeriksa tanda tangan** `sha512(order_id + status_code + gross_amount + ServerKey)`. Idempoten lewat `pro_until_after`: kalau sudah terisi, jangan aktifkan dua kali. Aktivasi memakai RPC `activate_pro` dengan `service_role`.
4. **Sambung desktop.** `server.js` `/api/pro/order` memanggil Function 2, bukan `midtrans.buatTransaksiSnap` langsung; `MIDTRANS_SERVER_KEY` dihapus dari sisi desktop. Rute `/api/midtrans/notification` di desktop tidak lagi jadi jalur utama (boleh dibiarkan mati atau dihapus). `/api/pro/sinkron` tetap berguna sebagai pemeriksa status bila notifikasi terlambat.
5. **Uji di sandbox lebih dulu.** Nominal kecil, pastikan: notifikasi masuk, `pro_until_after` terisi sekali, pembayaran batal/kedaluwarsa tidak mengaktifkan PRO, dan tombol bayar tidak memberi PRO dari sisi klien.

**Yang belum bisa dijawab dari sini:** apakah endpoint `https://<ref>.supabase.co/functions/v1/...` benar-benar bisa didaftarkan dan dijangkau oleh Midtrans pada akun ini. Itu harus diuji dengan fitur *test notification* di dasbor Midtrans sebelum alur dipakai sungguhan.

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
3. **Keselarasan database:** **LULUS (2026-12-01).** phase6 sudah terpasang dan keempat kueri pemeriksaan memberi hasil yang diharapkan — rincian nilai terukur ada di Temuan audit #6. Aturan cloud kini sama dengan adapter lokal desktop: hanya `LOCKED` yang tidak boleh diperbaiki, `FORWARDED`/`VERIFIED` tidak diturunkan, dan `correction_state='CORRECTED'` mengisi `corrected_at`/`corrected_by`. Tidak ada lagi pekerjaan migrasi yang tertunda di sini; yang tersisa dari Tahap 2 hanya audit RLS/izin (butir 2), bukan lagi phase6.
4. **Kecocokan adapter:** ~~samakan operasi cloud desktop dengan kontrak SQL/RPC dan model payload web~~ — **audit 2026-12-01 menyatakan kontraknya sudah setara**. Sisa pekerjaannya hanya menyediakan adapter cloud yang memanggil gerbang Tahap 1 dengan argumen dan rumus `source_hash` yang sudah dipakai sekarang.
5. **Penghentian VPS:** verifikasi domain/callback OAuth, autentikasi akun, master/template kerja, backup, dan tugas lain yang mungkin masih berjalan di VPS. Belum ada tindakan mematikan VPS. Mesin mapping dan template sudah tidak bergantung VPS, karena sudah ikut aplikasi desktop.
## Batas pekerjaan sampai desktop stabil

Sebelum pemilik menyatakan UI dan fitur tambahan desktop stabil, pekerjaan untuk sinkron cloud dan pemindahan pembayaran ke Supabase **tidak dimulai**. Tidak ada pembuatan project, perubahan skema/migrasi aktif, perubahan secret, function deploy, migrasi data, maupun build/rilis khusus rencana ini. Pekerjaan yang boleh dilakukan sebelum pemicu hanya menjaga dokumen rencana ini tetap akurat; implementasi akan dimulai dari audit kondisi cloud saat itu, bukan mengasumsikan status project tetap sama.

## Risiko dan pagar pengaman

- **Pencurian secret dari installer:** dilarang menaruh service-role key di desktop; wajib RLS atau Edge Function terautentikasi.
- **Kehilangan data karena konflik:** pakai revisi/hash, backup, dan aturan konflik eksplisit.
- **Supabase Free dijeda / tak tersedia:** keep-alive dapat membantu menghasilkan aktivitas tetapi bukan jaminan uptime; aplikasi harus tetap bisa bekerja lokal dan menahan antrean.
- **Tidak ada backup otomatis Free:** siapkan dump/backup off-site dan uji pemulihan sebelum data produksi dipindahkan.
- **Ketergantungan VPS tersembunyi:** penghentian dilakukan setelah uji desktop tanpa VPS, bukan hanya karena halaman web tidak dipakai.

## Referensi proyek dan kebijakan

- Desktop: `lib/db-local.js`, `server.js` (`persistPayloadDatasets()` baris 362, `/api/sync-payload` baris 4013), `lib/supabase.js` (**ada, tidak dipakai** — jangan diaktifkan pada build terpasang karena membaca `SUPABASE_SERVICE_ROLE_KEY`), `lib/paket-ekspor.js`, `lib/paket-impor.js`.
- Web: `D:\tes\lib\supabase.js` (`replaceTransactionDataset` baris 260), `D:\tes\server.js` (`persistPayloadDatasets()` baris 235), `D:\tes\docs\SUPABASE-FREE-DAN-KEEPALIVE.md`.
- SQL kontrak tulis: `D:\tes\supabase\phase3a-period-dataset.sql:94` (RPC awal), `:194-195` (grant hanya `service_role`), `D:\tes\supabase\phase6-verified-boleh-diperbaiki.sql:56-86` (aturan koreksi yang berlaku).
- [Supabase Free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Supabase pricing](https://supabase.com/pricing)
- [Supabase backups](https://supabase.com/docs/guides/platform/backups)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Supabase Edge Function secrets](https://supabase.com/docs/guides/functions/secrets)
- [Midtrans Snap integration guide](https://docs.midtrans.com/docs/snap-snap-integration-guide)
- [Midtrans HTTP(S) notifications/webhooks](https://docs.midtrans.com/docs/https-notification-webhooks)
