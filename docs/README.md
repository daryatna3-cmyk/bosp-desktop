# Dokumentasi Project BOSP

Dokumen root yang valid hanya:

- `../BOSP-PROJECT-CANONICAL-PLAN.md` — single source of truth status, roadmap, acceptance, dan next action.
- `../README.md` — pengantar teknis dan cara menjalankan project.

## Folder

- `audit/` — seluruh laporan audit, hasil perbandingan, catatan role, dan laporan audit web.
- `analysis/` — analisa desain, kontrak STEP, deployment checklist, dan referensi desain UI.
- `tests/` — baseline test, fixture golden, bukti screenshot/JSON, temuan popup, dan helper/probe test.

## Aturan penyimpanan

1. Jangan membuat dokumen status baru di root.
2. Audit baru masuk `docs/audit/`.
3. Analisa/kontrak/checklist masuk `docs/analysis/`.
4. Fixture, screenshot, JSON probe, dan script test masuk `docs/tests/`.
5. Aset yang dibaca runtime tetap berada di `sample/`, `template/`, `Contoh File Pdf/`, `public/`, atau folder source terkait.
6. Artefak sementara/log/screenshot duplikat dikirim ke Recycle Bin, bukan dihapus permanen.
