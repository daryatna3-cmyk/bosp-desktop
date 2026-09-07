# Laporan: Pemeriksaan Bug Blank Putih (PAJAK → SPTJM)

Tanggal: 25 Agustus 2026
Yang diperiksa: `public/app.js`, `server.js`, script verifikasi, dan server live di port 3000.

## 1. Kesimpulan singkat

- **Diagnosis "Ahli Pembuat Situs" benar**: blank putih berasal dari respons render tab yang tumpang tindih (race condition). Respons paling lambat (biasanya PAJAK/SPTJM yang memicu komputasi engine di server) datang belakangan dan menimpa tab aktif dengan data/template kosong.
- **Perbaikan parsial (serial guard) sudah terpasang dan benar** untuk jalur utama, dan **sudah ada di file `app.js` yang disajikan server live**.
- **Perbaikan BELUM lengkap**: masih ada 2 cacat residual yang bisa memunculkan blank/wrong data, dan 1 faktor di sisi browser yang kemungkinan besar membuat user masih melihat blank sekarang.

## 2. Verifikasi yang sudah dilakukan

| Pemeriksaan | Hasil |
|---|---|
| `sheetRequestSerial` di `public/app.js` (baris 1421) | Ada |
| Guard respons basi di `loadSheetView` sukses (baris 1440) | Ada |
| Guard respons basi di jalur error (baris 1463) | Ada |
| `app.js` yang disajikan server live mengandung fix | YA (`FIX ADA`) |
| `Cache-Control` static | `public, max-age=0` + ETag |
| `node --check` server.js / app.js / engine.js | LULUS |
| `verify-pajak-original.js` | SEMUA PASS |
| `verify-regional-empty-state.js` | SEMUA PASS |
| `emptyState` di server | Tidak pernah di-set (cabang mati di frontend) |

## 3. Sisa cacat yang masih bisa bikin blank / salah tampil

### Cacat A — Cache viewer tidak dikunci ke sheet-nya dan tidak di-reset saat pindah tab
- `state.viewCache` diisi bebas tanpa identitas sheet (baris 1442) dan **tidak dikosongkan** di `switchModule()` (baris 792–810).
- Jalur pencarian (baris 1375–1387) me-render `state.viewCache` dengan nama sheet **tab aktif saat ini** (baris 1382).
- Akibat: debounce pencarian yang masih tertunda saat user pindah tab → data sheet lain dirender dengan judul sheet baru (data salah, self-correct saat fetch selesai). Tidak blank permanen, tapi bug nyata.

### Cacat B — `renderSheetView` mengosongkan container SEBELUM membangun tabel, dan jalur pencarian tidak dilindungi try/catch
- Baris 1478: `wrap.innerHTML = ''` langsung di awal render.
- Pemanggilan dari `loadSheetView` (baris 1461) terlindungi try/catch (baris 1462) → error ditampilkan.
- Pemanggilan dari **jalur pencarian (baris 1382) TIDAK terlindungi** → jika render melempar exception (contoh nyata: baris 1616 `row.cells.find` tanpa `|| []` pada cabang REKAP BELANJA; atau bentuk data berubah di masa depan), `#view-wrap` tertinggal **kosong = blank putih permanen tanpa pesan error**.
- Ini satu-satunya jalur tersisa yang bisa menghasilkan blank permanen.

### Cacat C (minor) — dead code
- Baris 1427: `const requestedSheet = mod.sheet;` tidak pernah dipakai.

## 4. Faktor browser — kemungkinan besar penyebab user masih blank SEKARANG

- `app.js` terakhir diubah pukul 15:17 (setelah pesan "Ahli" 15:14). Server menyajikan versi baru, tapi browser hanya revalidasi saat **reload**.
- Tab browser yang sudah terbuka sejak sebelum 15:17 masih menjalankan **JS lama (tanpa fix)** sampai di-refresh paksa.
- **Aksi yang harus dilakukan user: hard refresh (Ctrl+F5) atau buka ulang tab aplikasi.**

## 5. Server: cacat non-fatal

- `if (!entry.engineCache)` (server.js ±baris 1323) tidak atomik — dua request dependen pertama yang datang bersamaan (mis. PAJAK + SPTJM) sama-sama menjalankan `computeEngine` (kerja ganda, hasil akhir sama). Tidak terlihat user, hanya boros.

## 6. Rekomendasi penyelesaian (yang belum sempat dikerjakan "Ahli")

1. Key-kan cache per sheet: `state.viewCache = { sheet: mod.sheet, data }` lalu cek `cache.sheet === SHEET_MODULES[state.viewModule].sheet` sebelum render dari cache; atau kosongkan `state.viewCache` di `switchModule`.
2. Jadikan `renderSheetView` exception-safe: bangun tabel pada node terpisah, baru `wrap.replaceChildren(node)` setelah berhasil; bungkus badan render dalam try/catch dan pulihkan tampilan lama bila gagal.
3. Hapus `requestedSheet` yang tidak terpakai.

## 7. Skrip verifikasi relevan (semua lulus hari ini)

```powershell
cd D:\tes
node --check server.js
node --check public/app.js
node scripts/verify-pajak-original.js
node scripts/verify-regional-empty-state.js
```
