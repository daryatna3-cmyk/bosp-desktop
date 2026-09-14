# Dokumentasi Project BOSP

Dokumen root yang valid hanya:

- `../BOSP-PROJECT-CANONICAL-PLAN.md` — single source of truth status, roadmap, acceptance, dan next action.
- `../README.md` — pengantar teknis dan cara menjalankan project.

Dokumen di dalam `docs/`:

- `SCOPE-GABUNGAN-BOSP.md` — **seluruh dokumen scope jadi satu** (konsep/arsitektur + perbaikan/performa/pager).
- `audit/AUDIT-GABUNGAN.md` — **seluruh riwayat audit jadi satu** (kronologis, isi apa adanya).

Dokumen pintu masuk (indeks + ringkasan, **bukan** kanal audit/scope baru):

- `RANGKUMAN-AUDIT.md` — ringkasan seluruh dokumen audit + tautan ke dokumen aslinya.
- `RANGKUMAN-SCOPE.md` — ringkasan seluruh dokumen scope + daftar tertutup / terbuka / butuh keputusan.
- `RANGKUMAN-RENCANA-KERJA-BERTAHAP.md` — ringkasan seluruh dokumen rencana + tampilan gabungan urutan tahap.
- `analysis/` — analisa desain, kontrak STEP, deployment checklist, dan referensi desain UI.
- `tests/` — baseline test, fixture golden, bukti browser/JSON, dan helper/tools penjaga.
- `tests/evidence/` — bukti pengukuran dan verifikasi browser per topik.
- `tests/tools/` — alat penjaga: `frozen-zone.js` (zona beku + batas role) beserta baseline hash-nya.

## Aturan penyimpanan

1. Jangan membuat dokumen status baru di root.
2. **Audit baru ditambahkan ke `audit/AUDIT-GABUNGAN.md`**, bukan sebagai file baru.
3. **Scope baru ditambahkan ke `SCOPE-GABUNGAN-BOSP.md`**, bukan sebagai file baru.
4. Analisa/kontrak/checklist yang berdiri sendiri (bukan audit, bukan scope) masuk `docs/analysis/`.
5. Fixture, screenshot, JSON probe, dan script test masuk `docs/tests/`.
6. Aset yang dibaca runtime tetap berada di `sample/`, `template/`, `Contoh File Pdf/`, `public/`, atau folder source terkait.
7. Artefak sementara, log, script debug sekali pakai, dan screenshot duplikat dikirim ke **Recycle Bin**, bukan dihapus permanen.
8. Setiap perubahan yang sudah dikerjakan wajib memperbarui status di `../BOSP-PROJECT-CANONICAL-PLAN.md` pada commit yang sama.
9. Dokumen `RANGKUMAN-*.md` hanya **indeks + ringkasan**. Temuan baru tetap masuk `audit/AUDIT-GABUNGAN.md`, dan scope baru tetap masuk `SCOPE-GABUNGAN-BOSP.md` — bukan ke dokumen rangkuman.
