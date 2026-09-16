# Audit Template Admin PAJAK/BHP — 2026-09-14

## Kesimpulan

Perubahan template yang dilakukan pada `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` **akan terbawa pada unduhan Admin Kecamatan berikutnya**, selama proses unduh memakai jalur `export-full` dan template tersebut tetap menjadi fallback aktif.

File unduhan `(7)` belum memakai perubahan terakhir karena dibuat sebelum template Admin Lengkap diperbarui.

## Bukti file

| File | Waktu perubahan | Ukuran | SHA-256 |
|---|---:|---:|---|
| `Downloads/... (7).xlsx` | 2026-09-14 13:19:59 | 9,062,791 bytes | `c35ba76f7c83a516f467b783e146dc211de56dcdcac368a225f7cfde17a59da0` |
| `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx` | 2026-09-14 13:49:08 | 9,659,451 bytes | `ea02f3d5aa4260df61b9f844713b36efe59730d8b573d4963d405fdcc74c31c9` |
| `template/template-bku-pajak-bhp-Admin.xlsx` | 2026-09-11 03:14:20 | 7,806,376 bytes | `b56ffb203a2f99760fb4bd37587bb6954a0b67239c77a8a82e14c54db2cc5038` |

## Bukti kapasitas sheet PAJAK

Hasil pembacaan XML workbook:

- File `(7)`: sheet `PAJAK` berhenti di baris **1503**.
- `Template Kertas Kerja BOSP Admin Lengkap.xlsx` terbaru: sheet `PAJAK` berhenti di baris **5646**.
- `template-bku-pajak-bhp-Admin.xlsx`: sheet `PAJAK` berhenti di baris **5000**.
- File `(7)` memiliki blok `SDN WARGAWINAYA` pada baris **1488–1492**, lalu berhenti. Ini menjelaskan pajak WARGAWINAYA yang tidak seluruhnya terbawa: workbook yang dipakai saat itu masih memiliki kapasitas PAJAK lama.

## Jalur template yang dipakai server

Di `server.js`:

- `server.js:86` menetapkan fallback `ADMIN_TEMPLATE_XLSX` ke `template/Template Kertas Kerja BOSP Admin Lengkap.xlsx`.
- `server.js:3519–3523` memilih template:
  - `kind === 'excel'` → `PAJAK_ADMIN_TEMPLATE_XLSX` → `template-bku-pajak-bhp-Admin.xlsx`.
  - `kind === 'full'` Admin Kecamatan → `ADMIN_TEMPLATE_XLSX` → `Template Kertas Kerja BOSP Admin Lengkap.xlsx`.
- `server.js:3524–3539` mencoba template registry periode lebih dulu. Saat `template/registry.json` belum ada, `resolveTemplatePath()` mengembalikan `null`, sehingga fallback `ADMIN_TEMPLATE_XLSX` dipakai.
- Template tidak dibaca sekali lalu disimpan sebagai isi workbook lama. `fullExport()` membuka file `baseFile` pada setiap request (`lib/xlsx-ops.js:533–534`). Restart bukan syarat untuk membaca perubahan file, tetapi restart tetap diperlukan bila proses lama masih berjalan atau path/environment berbeda.

## Apakah perubahan border BHP akan hilang?

Tidak untuk sel/baris yang sudah ada di template:

- `lib/xlsx-ops.js:658–681` menulis nilai BHP dengan `replaceCellsBatch()`.
- `replaceCellsBatch()` mempertahankan atribut style `s="..."` dari sel lama (`lib/xlsx-ops.js:324–330`).
- Jika baris tambahan perlu dibuat, `ensureSheetRows()` menyalin baris template beserta style dan formula (`lib/xlsx-ops.js:404–422`).

Artinya border BHP yang diperbaiki pada template Admin Lengkap akan ikut ke hasil unduhan berikutnya. Border hanya berisiko tidak muncul bila lu mengubah file template yang bukan dipakai oleh jalur unduhan atau mengubah area yang tidak memiliki sel/baris template.

## Catatan PAJAK

- `lib/xlsx-ops.js:688–715` menulis hasil engine PAJAK ke cell target A–W.
- Kolom X–AB sengaja tidak ditimpa karena merupakan formula/cache bawaan template.
- Karena file `(7)` masih berkapasitas 1503 baris, blok sekolah terakhir terpotong walaupun data engine dapat lebih panjang.
- Dengan template Admin Lengkap terbaru yang berkapasitas 5646 baris, blok PAJAK agregat memiliki ruang yang jauh lebih besar.

## Verifikasi yang dijalankan

- `node --check server.js` — PASS.
- Template registry contract tests — PASS.
- Admin export contract tests — PASS.
- Admin export sheet-cache contract tests — PASS.
- Download PAJAK tests — PASS.
- Frozen-zone: seluruh file/region kode ekspor tetap OK. Satu-satunya item yang berubah adalah file template Admin Lengkap yang memang diedit user; ini bukan perubahan kode runtime.

## Tindakan validasi berikutnya

Unduh ulang melalui **Unduh → Template Lengkap / export-full** setelah template terbaru tersimpan. File baru harus diverifikasi pada:

1. sheet `PAJAK`, blok `SDN WARGAWINAYA` sampai baris terakhirnya;
2. sheet `BHP`, border pada baris data dan baris tambahan;
3. urutan sekolah alfabetis yang sebelumnya sudah dinyatakan aman.

Jangan memakai file `(7)` sebagai bukti template terbaru karena timestamp-nya lebih awal daripada perubahan template Admin Lengkap.
