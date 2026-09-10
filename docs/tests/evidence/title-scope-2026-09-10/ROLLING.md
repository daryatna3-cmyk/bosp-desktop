# ROLLING FINDINGS — verifikasi judul tabel + kolom pencarian (BOSP)

Scope (asli): verifikasi READ-ONLY perubahan tampilan judul tabel (nama sekolah di sebelah judul)
+ kolom pencarian kosong, per tab ARKAS / BKU / BHP / PAJAK / RO.
App: http://localhost:3000 (SPA "KERTAS KERJA BOSP 2026"). Login ADMIN KECAMATAN Purwadadi (sesi sudah aktif, /api/auth/me = 200).
Tab browser dipakai: tab-vtab-58407901 (Chrome user, sudah ada, dipakai ulang — tidak buka tab baru).

## Status item
- [x] Reload halaman -> elemen baru `#table-title-scope` & `#view-title-scope` MUNCUL (sebelum reload tidak ada).
- [x] ARKAS: title/scope/rowcount/search dicatat
- [x] BKU: title/scope/rowcount/search dicatat
- [x] BHP: title/scope/rowcount/search dicatat
- [x] PAJAK: title/scope/search + PAGER CLICK (next) dicatat
- [x] RO: title/scope/search + PAGER CLICK (next x3, prev x4) dicatat
- [x] NPSN aktif vs request /api/sheet|editor-dataset vs dropdown dicatat
- [x] Console errors: kosong (dicek 1x; perlu cek final)
- [ ] Screenshot per tab (ARKAS, BKU, BHP, PAJAK, RO)
- [ ] Tulis FINDINGS.md final

## Data terukur (active school = SD NEGERI CIDANGDEUR / 20232668)

| Tab | panel | judul lengkap | scope text | row-count | search input (value | placeholder | visible) | pager | NPSN request | dropdown value |
|---|---|---|---|---|---|---|---|---|---|---|
| ARKAS | editor | `Data ARKAS SD NEGERI CIDANGDEUR` | ` SD NEGERI CIDANGDEUR` | 0 baris | `` | Cari nama sekolah / NPSN... | HIDDEN | page-pager 1, next disabled (0 baris) | (tidak ada request) | 20232668 |
| BKU | editor | `Data BKU SD NEGERI CIDANGDEUR` | ` SD NEGERI CIDANGDEUR` | 383 baris | `` | Cari nama sekolah / NPSN... | visible | school-pager "1 dari 1 sekolah", next disabled | editor-dataset?npsn=20232668 | 20232668 |
| BHP | editor | `Data BHP SD NEGERI CIDANGDEUR` | ` SD NEGERI CIDANGDEUR` | 243 baris | `` | Cari nama sekolah / NPSN... | visible | school-pager "1 dari 1 sekolah", next disabled | editor-dataset?npsn=20232668 | 20232668 |
| PAJAK | view | `PAJAK SD NEGERI CIDANGDEUR` | ` SD NEGERI CIDANGDEUR` | (chip editor 243) | `` | Cari nama sekolah... | visible | school-pager "1 dari 6 sekolah" -> next OK | /api/sheet/PAJAK?max=200&npsn=20232668 | 20232668 |
| RO | view | `RO SD NEGERI CIDANGDEUR` | ` SD NEGERI CIDANGDEUR` | (chip editor 243) | `` | Cari nama sekolah... | visible | school-pager "1 dari 6 sekolah" -> next/prev OK | /api/sheet/RO?max=5000&npsn=20232668 | 20232762 (STALE) |

## Temuan kunci
1. Kolom pencarian TIDAK terisi otomatis.
   - PAJAK: sebelum klik pager value=""; setelah next (ke SD NEGERI EKABAKTI) value tetap "".
   - RO: sebelum/sesudah next value tetap "".
2. Nama sekolah muncul di sebelah judul via elemen baru (table-title-scope / view-title-scope).
3. Pager editor (BKU/BHP) = school-pager "1 dari 1 sekolah" (mode single) -> tombol next DISABLED
   (state.regionalSyncedSchools ditimpa `data.schools` = 1 sekolah saat mode single). ARKAS 0 baris -> next disabled.
   Jadi klik pager hanya bisa diuji di PAJAK/RO (school-pager 6 sekolah).
4. DESYNC dropdown `#regional-school-select` di tab RO: judul "RO SD NEGERI KALIMEKAR" (npsn=20232848)
   tapi dropdown tetap "SD NEGERI EKABAKTI (20232762)". Penyebab: response /api/sheet/RO TIDAK memuat
   `regionalSyncedSchools` (PAJAK memuat 6) sehingga blok rebuild dropdown di loadSheetView tidak jalan.
5. Riwayat Data "Kertas Kerja SD Semester I 2026" TIDAK bisa dimuat (GET /api/dataset-history/group/...
   -> 404). Multi-sekolah (6 sekolah) diperoleh dari endpoint sync (/api/admin/region/editor-schools).

## File
- cap.js (skrip capture DOM)
- shots/00-initial.png
