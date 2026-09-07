# Audit STEP 8 — Review PDF & Tampilan Cetak

Tanggal: 2026-09-07
Metode: built-in browser pada `http://localhost:3000`, sesi akun sekolah SD NEGERI KORANJI (NPSN 20232932), read-only; tidak upload, submit, sync, delete, atau menekan tombol cetak native.

## Kesimpulan

- **Review PDF: PASS** — dibuka sebagai tab browser penuh melalui endpoint native `application/pdf`, tanpa modal dan tanpa iframe.
- **Tampilan Cetak desktop: PASS** — BA REKON, LAM BA REKON, dan SPTJM membuka tab penuh berisi toolbar, tombol Cetak, dan dokumen.
- **Tampilan Cetak mobile 390 px: PASS** — `.print-page` menjadi scroll container yang benar; dokumen F4 dapat digeser, toolbar tetap terlihat, halaman tidak overflow.
- **Console/network: PASS** — 0 exception/error; endpoint sheet dan Review PDF sukses 200 pada audit.

## Bukti Review PDF

| Modul | Hasil |
|---|---|
| BKU setelah hard reload | `GET /api/review-pdf?filename=BKU+KORANJI.pdf` → native `application/pdf` |
| ARKAS | `GET /api/review-pdf?filename=RKAS+SDN+KORANJI.pdf` → native `application/pdf` |
| Modal/iframe lama | `#pdf-review-modal` tidak ada; iframe viewer tidak digunakan |

Perubahan sumber:

- `openPdfReview()` memakai `window.open(url, '_blank', 'noopener,noreferrer')` ke endpoint PDF langsung.
- Fallback filename memakai `state.files[state.current]`, sehingga modul ARKAS tidak mengambil file BKU.
- `restoreSchoolArkasOnly()` memulihkan `saved.files.bku/bhp/arkas` dari localStorage.
- Cache-bust frontend dinaikkan ke `app.js?v=60`.

## Bukti Tampilan Cetak

Ketiga dokumen berikut PASS pada desktop 1280 px:

- BA REKON
- LAM BA REKON
- SPTJM

Masing-masing tab baru memiliki:

- `.print-toolbar` dengan judul dan tombol `Cetak` (`window.print()`);
- `.print-page`;
- satu `.doc-sheet`;
- tidak ada modal tengah.

Pada mobile 390×844:

- `.print-page.clientWidth = 370`;
- `.print-page.scrollWidth = 818` karena dokumen F4 794 px;
- `scrollLeft` berhasil bergerak sampai 448 px;
- `documentElement.scrollWidth = innerWidth = 390`;
- toolbar tetap terlihat dan tidak overlap.

Perubahan CSS inline pada tab cetak:

- `body` dipaksa `display:block`;
- `.print-page` memakai `width:100%; overflow-x:auto` pada layar kecil;
- saat `@media print`, dokumen kembali `width:100%` tanpa bayangan/padding aplikasi.

## Test kode dan kontrak

PASS:

- `node --check public/app.js`
- `node --check server.js`
- `git diff --check`
- `test-document-metadata`
- `test-school-hydration-contract`
- `test-db-first-contract`
- `test-security-hardening-contract`
- `test-history-summary`
- `test-history-cross-tab`

Kegagalan baseline yang tidak disebabkan perubahan Review PDF/cetak:

1. `test-golden`: mismatch kapitalisasi `LAM BA REKON!A2` — expected `Triwulan I Tahun 2026`, actual `TRIWULAN I TAHUN 2026`.
2. `verify-regional-empty`: satu assertion lama gagal pada `regional rekap dan RO share one search filter`; assertion lain PASS.

Kedua baseline tersebut tidak diubah karena tidak terkait scope UI ini.

## Status STEP yang benar setelah audit

- **STEP 6:** implementasi/rework dan browser structural scope tercatat PASS; tetap bukan `DONE 100%` sebelum user acceptance visual terhadap reference grafik.
- **STEP 7:** sweep dark/light lintas role/tab sebelumnya PASS pada scope yang diuji; fitur Review PDF/cetak sekarang PASS pada scope final ini. Status keseluruhan tetap membutuhkan user acceptance visual terhadap material reference glass/ambient glow.
- **STEP 8:** regression slice Review PDF + Tampilan Cetak PASS, termasuk desktop/mobile/console/network. Full release matrix lintas semua kombinasi role/periode/modul tetap belum diklaim DONE 100% karena dua baseline test di atas dan cakupan responsive penuh belum seluruhnya dijalankan.
