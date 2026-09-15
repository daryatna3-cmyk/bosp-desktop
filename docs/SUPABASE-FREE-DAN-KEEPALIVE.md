# SUPABASE FREE, KEEP-ALIVE, DAN KEBIJAKAN CADANGAN — POSTUR SEMENTARA

Disusun: **2026-09-15**. Menjawab keputusan pemilik:

> *"gua untuk sementara mau pake supabase free kecuali sudah semua kecamatan masuk. untuk mencegah project paused gimana kalau kita pakai aktivitas database secara otomatis lewat cron-job.org... dan untuk siapa yang boleh memulihkan, akun sekolah selama belum dilock admin."*

Dokumen ini adalah **catatan resmi** untuk postur sementara ini. Ia **menunda** keputusan Bagian A nomor 41 (*Supabase Pro wajib*) — **bukan membatalkannya**.

---

## 1. Keputusan pemilik, 2026-09-15

| # | Keputusan |
|---|---|
| 1 | **Pakai Supabase Free** sampai **semua kecamatan masuk**. Pemicu naik ke Pro = seluruh kecamatan memakai aplikasi |
| 2 | **Kebijakan cadangan ditunda** — frekuensi, retensi, dan salinan kedua belum ditetapkan, karena belum pasti semua kecamatan memakai aplikasi |
| 3 | **Keep-alive basis data otomatis lewat penjadwal luar (cron-job.org)** supaya proyek Free tidak dijeda, agar pengguna tidak kena error saat sinkron |
| 4 | **Yang boleh memulihkan: akun sekolah**, selama **belum dikunci admin** |
| 5 | **Cakupan uji: 1–5 kecamatan.** Akun dibuat **hanya untuk 1 kecamatan**; kecamatan lain masuk lewat **sesi verifikasi** |
| 6 | **Pemakaian aplikasi: 2× setahun (per semester)**, paling banyak 4× |

Cakupan uji 1 kecamatan pertama **cocok dengan keadaan basis data sekarang**: Purwadadi, **34 sekolah** berdata.

---

## 2. Fakta resmi — dan rencanamu terbukti benar

Semua dari **halaman resmi Supabase**, dibaca **2026-09-15**.

### 2.1 Penjedaan proyek Free

Sumber: **https://supabase.com/docs/guides/platform/free-project-pausing**

- Supabase menjeda proyek Free yang **aktivitasnya rendah selama 7 hari**.
- Yang dihitung: **aktivitas pengguna ke basis data**. Kutipannya: *"Typically a few user requests to the database each day over the previous week is enough to keep the project from being paused."*
- Cara mencegahnya **memang** persis seperti usulanmu — kutipannya: *"Generate a sufficient amount of activity by making API calls to your project or sending requests via your connected application."*
- **Dua email peringatan** dikirim ke pemilik proyek: satu **±1 minggu sebelum** jeda berlaku, satu lagi **setelah** dijeda.
  → **Artinya: pastikan alamat email pemilik proyek benar-benar dibaca.** Peringatan ini adalah jaring pengaman terakhir kalau keep-alive gagal.
- **Proyek yang dijeda masih bisa dihidupkan sampai 1 tahun** setelah jeda, dan **data serta konfigurasinya kembali seperti semula**.
  → Jadi jeda **tidak menghapus data**. Yang terjadi adalah pengguna kena error sampai proyek dihidupkan.
- Proyek berbayar **tidak bisa dijeda** sama sekali.

### 2.2 Paket Free

Sumber: **https://supabase.com/pricing**

- Ukuran basis data **500 MB** per proyek · egress 5 GB · penyimpanan berkas 1 GB · 50.000 pengguna aktif bulanan · **2 proyek**.

### 2.3 Cadangan — ini bagian yang paling perlu kau sadari

Sumber: **https://supabase.com/docs/guides/platform/backups**

- Kutipannya: *"We automatically back up all **Pro, Team, and Enterprise** Plan projects on a daily basis."*
- **Paket Free TIDAK dapat cadangan otomatis apa pun.** Tidak harian, tidak mingguan — tidak ada.
- Supabase sendiri menyarankan: *"We recommend that free tier plan projects regularly export their data using the Supabase CLI `db dump` command and **maintain off-site backups**."*
- Proyek berbayar pun baru dapat: Pro **7 hari**, Team 14 hari, Enterprise 30 hari. PITR ≈ **US$100/bulan** untuk 7 hari.
- **Saat pemulihan dijalankan, proyek tidak bisa diakses** — downtime harus direncanakan.

### 2.4 cron-job.org

Sumber: **https://cron-job.org/en/faq/**

- Interval minimum: **setiap 1 menit** (60 kali per jam), dan itu sudah termasuk paket gratis.
- Bisa mengirim **header khusus** — jadi kunci API bisa ditaruh di header.

---

## 3. Keputusan teknis: apakah usulanmu bisa jalan?

**Bisa, dan memang itu cara yang disarankan Supabase sendiri.** Tapi ada satu jebakan yang harus dihindari.

### 3.1 Jebakan: `/healthz` sekarang TIDAK menyentuh basis data

Rute itu ada di `server.js:3479`:

```js
app.get('/healthz', (req, res) => {
  res.json({ ok: true, service: 'bosp-pdf-mapper', dbConfigured: supabaseConfigured(), uptime_s: Math.floor(process.uptime()) });
});
```

Isinya hanya membaca **status konfigurasi** (`dbConfigured`), bukan membaca tabel. Jadi kalau cron-job.org diarahkan ke `/healthz` **apa adanya**, tidak ada satu pun kueri ke basis data yang terjadi — **proyek tetap akan dijeda.**

### 3.2 Cara 1 — perpanjang `/healthz` **(rekomendasi gua)**

Tambah pembacaan nyata ke Supabase, tapi **hanya bila diminta** (`?deep=`) dan **dengan token**, supaya pemeriksaan platform hosting tetap ringan dan tidak bisa disalahgunakan orang lain.

- **Di mana:** `server.js:3479` — **di luar zona beku.** Wilayah zona beku terdekat adalah `3563–3593` (`/api/export-full`), jadi rute ini boleh diubah.
- **Keuntungan:** kunci `service_role` **tidak pernah keluar** dari server aplikasi — cron-job.org hanya menyimpan token yang cuma bisa memicu satu pembacaan ringan. Bonus: permintaan ini sekaligus **membangunkan aplikasinya**, bukan cuma basis datanya.
- **Kekurangan:** perlu ubah kode + deploy.

### 3.3 Cara 2 — tanpa mengubah kode aplikasi

Buat satu fungsi di Supabase, lalu panggil dari cron-job.org memakai **kunci anon**.

```sql
-- Opsi 2: tanpa mengubah kode aplikasi.
-- JANGAN jalankan tanpa persetujuan pemilik: ini menulis ke basis data produksi.
create or replace function public.keepalive()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'ok', true,
    'sekolah', (select count(*) from public.schools),
    'waktu', now()
  );
$$;

revoke all on function public.keepalive() from public;
grant execute on function public.keepalive() to anon, service_role;
```

Pengaturan di cron-job.org:

```text
URL     : https://<project-ref>.supabase.co/rest/v1/rpc/keepalive
Method  : POST
Headers : apikey: <SUPABASE_ANON_KEY>
          Authorization: Bearer <SUPABASE_ANON_KEY>
Jadwal  : setiap 6 jam (4× sehari)
```

### 3.4 Yang **tidak boleh** dilakukan

**Jangan menaruh `SUPABASE_SERVICE_ROLE_KEY` di cron-job.org.** Kunci itu menembus seluruh aturan keamanan basis data — siapa pun yang membacanya dari server pihak ketiga bisa membaca, mengubah, dan menghapus seluruh data 34 sekolah. **Kunci anon** justru dirancang untuk dipakai di tempat terbuka, jadi itu yang aman.

### 3.5 Jadwal yang disarankan

**Setiap 6 jam (4× sehari).** Alasannya: patokannya *"a few user requests ... each day"*, jadi 4× sehari memberi margin jelas (28 permintaan/minggu) tanpa membebani apa pun. Biaya lalu lintasnya tidak berarti — satu permintaan ≈ 1 KB, jadi **± 0,12 MB/bulan** dari kuota 5 GB.

---

## 4. Apakah Free cukup untuk 1–5 kecamatan?

Basis hitungan: pengukuran nyata **2026-09-15** (lihat `docs/HITUNGAN-UKURAN-DATA-SUPABASE.md`) — satu kecamatan = 34–35 sekolah, **± 0,353 MB per sekolah per semester** (diska, sudah termasuk `bku`, `bhp`, snapshot turunan, dan `arkas`), ditambah `audit_log` terukur **± 0,124 MB per sekolah per semester**.

Jumlah sekolah nyata: **1.058** di **30 kecamatan** → rata-rata **35,3 sekolah/kecamatan**. Karena itu: 1 kecamatan ≈ 35 sekolah · 5 kecamatan ≈ 176 sekolah · 30 kecamatan = 1.058 sekolah.

| Skenario | Sekolah | 1 semester | 1 tahun (2 semester) | Terhadap batas 500 MB |
|---|---:|---:|---:|---|
| **1 kecamatan** | 35 | **≈ 17 MB** | **≈ 33 MB** | 6,6 % — sangat lega |
| **5 kecamatan** | 176 | **≈ 84 MB** | **≈ 168 MB** | 34 % — lega |
| **30 kecamatan (semua)** | 1.058 | **≈ 505 MB** | **≈ 1.009 MB** | **101 % / 202 % — lewat batas** |

**Kesimpulan:** rencanamu **tepat**. Free cukup dengan margin besar untuk **1–5 kecamatan**, bahkan sampai penuh setahun. Batas 500 MB baru terlanggar saat **seluruh kecamatan** masuk — dan itu tepat pemicu yang kau sebut sendiri.

Angka pembanding berguna: **Free cukup sampai sekitar 15 kecamatan untuk satu tahun penuh** (≈ 524 sekolah). Di atas itu, tiap semester tambahan mendekatkan ke batas.

---

## 5. Risiko yang harus kau sadari (bukan usulan, cuma peringatan)

### 5.1 Data 34 sekolah sekarang TIDAK punya cadangan sama sekali

Ini konsekuensi langsung dari paket Free, dan ia **tetap berlaku meski kebijakan cadangan ditunda**. Kalau proses sinkron salah, atau ada yang memulihkan data keliru, **tidak ada tempat untuk kembali**.

Dan risikonya kini **naik**, karena keputusan nomor 4 membuka pemulihan bagi akun sekolah. Satu pemulihan yang salah = data hilang permanen.

### 5.2 Jaring pengaman murah yang bisa dipakai sekarang, tanpa membuat kebijakan

Aplikasi **sudah punya skrip cadangan**: `scripts/backup-restore.js` (memakai `pg_dump`/`psql`, ada checksum, wajib `--confirm`). Ini bukan kebijakan cadangan — ini cuma jaring pengaman manual.

**Tapi skrip itu belum bisa jalan.** `DATABASE_URL` **tidak ada** di `.env` — isinya hanya 6 kunci: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

Jadi langkah paling murah yang bisa diambil: **ambil connection string dari Supabase Dashboard → Settings → Database, isi `DATABASE_URL`, lalu jalankan satu dump manual** sebelum setiap unggahan massal per semester. Ukurannya cuma ± 20 MB, dan itu sudah memenuhi saran resmi Supabase untuk paket Free.

Satu hal yang **perlu kau cek sendiri** saat mengisi `DATABASE_URL`: jenis koneksi yang diterima jaringanmu (langsung atau lewat pooler) — pengalaman tiap orang berbeda, dan itu tidak bisa kutebak dari sini.

---

## 6. Konflik yang butuh keputusanmu

**Aturanmu: sekolah boleh memulihkan "selama belum dilock admin". Kode yang ada sekarang lebih ketat.**

Fungsi `replace_transaction_dataset` di `supabase/phase3a-period-dataset.sql:126` menolaknya saat status dataset **`VERIFIED` ATAU `LOCKED`**:

```sql
if v_existing_status in ('VERIFIED', 'LOCKED') then
  raise exception 'DATASET_IMMUTABLE';
end if;
```

Keadaan sekarang di basis data: **64 VERIFIED · 2 LOCKED · 2 SYNCED**.

Artinya menurut kode yang ada, akun sekolah hanya bisa memulihkan **2 dataset** (yang SYNCED). Menurut aturanmu, **64 dataset VERIFIED seharusnya juga bisa** — karena kau hanya menyebut "belum dilock admin", dan VERIFIED bukan LOCKED.

**Pertanyaan yang perlu kau jawab:** apakah **VERIFIED juga membuka** pemulihan untuk sekolah (berarti kode harus diubah), atau pemulihan sekolah berhenti di **SYNCED saja** dan VERIFIED tetap mengunci?

Ini **belum kuubah di kode** — itu perubahan perilaku, jadi kutunggu keputusanmu.

---

## 7. Sumber

| Fakta | Sumber |
|---|---|
| Penjedaan 7 hari, peringatan email, pemulihan 1 tahun | https://supabase.com/docs/guides/platform/free-project-pausing |
| Batas Free 500 MB, egress 5 GB, 1 GB berkas, 2 proyek | https://supabase.com/pricing |
| Cadangan harian hanya Pro/Team/Enterprise; saran `db dump` untuk Free; PITR ~US$100/bulan; downtime saat pemulihan | https://supabase.com/docs/guides/platform/backups |
| Interval minimum + header khusus cron-job.org | https://cron-job.org/en/faq/ |
| Ukuran data nyata per tabel | `docs/HITUNGAN-UKURAN-DATA-SUPABASE.md` (diukur 2026-09-15 dari basis data produksi) |
| Jumlah kecamatan (30), sekolah (1.058), periode (1) | diukur 2026-09-15 dari basis data produksi |
