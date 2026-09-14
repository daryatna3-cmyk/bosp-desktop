# Audit Transisi Semua Role — Laporan

- **Target**: http://localhost:3000 (Aplikasi Kertas Kerja BOSP 2026)
- **Tanggal**: 2026-09-14
- **Browser**: Chrome pengguna. ⚠️ *Built-in browser dinonaktifkan di Accio Work Settings > Browser, sehingga audit dialihkan ke Chrome pengguna (origin localhost sama, sesi tersimpan tetap terpakai).*
- **Mode**: READ-ONLY ketat — tidak ada upload, sync, ubah periode, submit, hapus, perubahan akun, atau perubahan data.
- **Urutan viewport**: turun 1920→1680→1440→1280→1100→1024→900→768→640→480→375, lalu naik 480→640→768→900→1024→1280→1440→1680→1920 (height 1080).

---

## 1. Ringkasan Status Per Role

| Role | Status | Modul diuji | Catatan |
|---|---|---|---|
| **ADMIN KECAMATAN** (Purwadadi) | ✅ **AUDITED** | BKU | Sesi sudah aktif saat halaman dibuka; tidak ada login yang dilakukan |
| SEKOLAH | ⛔ **BLOCKED** | — | Sesi role tidak tersedia; butuh logout + re-auth Google OAuth |
| ADMIN KABUPATEN | ⛔ **BLOCKED** | — | Idem |
| SUPER ADMIN | ⛔ **BLOCKED** | — | Idem |

> **Peringatan lintas-role**: tidak ada satu pun kesimpulan untuk Sekolah / Admin Kabupaten / Super Admin yang diambil dari hasil Admin Kecamatan. Setiap role harus diukur pada sesi terautentikasinya sendiri.

---

## 2. ADMIN KECAMATAN — BKU (Fokus Utama)

**Header aktif**: `ADMIN KECAMATAN | Purwadadi | Semester I 2026` (badge notifikasi: 4)
**Menu aktif**: `BKU` (highlighted di MENU UTAMA)
**Judul**: `BUKU KAS UMUM (BKU)` — Periode Januari s/d Juni 2026
**Dataset**: SD NEGERI BALEWINAYA / NPSN 20232585 — 309 baris — footer "Menampilkan 1 dari 34 sekolah"
**Tab yang tampil**: tidak ada sub-tab bar di DOM (`visibleTabs = []`); "tab" yang berperan adalah modul sidebar aktif = **BKU**.

### Kolom (identik di SEMUA titik ukur)
`NO · NPSN · TANGGAL · KODE KEGIATAN · KODE REKENING · NOMOR BUKTI · URAIAN · PENERIMAAN · PENGELUARAN · SALDO` → **10 kolom**

Tidak ada kolom yang hilang, disembunyikan, atau di-stack di lebar manapun (1920 s/d 375).

### Karakteristik tabel
| Properti | Nilai | Catatan |
|---|---|---|
| `table-layout` | **fixed** | konsisten di semua viewport |
| `table.style.width` (inline) | **1582px** | **TIDAK berubah** saat resize |
| `rect.width` tabel | **1582** | tetap |
| Wrapper | `div.table-wrap` (`overflow-x: auto`) | satu-satunya scroll ancestor |
| Overflow halaman | **false** di semua lebar | `documentElement.scrollWidth == clientWidth` |

### Pass TURUN (1920 → 375)

| Viewport | Kolom | table-layout | table.style.width | rect.width tabel | wrapper clientWidth | wrapper scrollWidth | Overflow H | Gap kanan | Wrapper x |
|---|---|---|---|---|---|---|---|---|---|
| 1920 | 10 | fixed | 1582px | 1582 | 1582 | 1582 | ❌ tidak | 0 | 309 |
| 1680 | 10 | fixed | 1582px | 1582 | 1342 | 1582 | ✅ 240px | −240 | 309 |
| 1440 | 10 | fixed | 1582px | 1582 | 1102 | 1582 | ✅ 480px | −480 | 309 |
| 1280 | 10 | fixed | 1582px | 1582 | 942 | 1582 | ✅ 640px | −640 | 309 |
| 1100 | 10 | fixed | 1582px | 1582 | 778 | 1582 | ✅ 804px | −804 | 301 |
| 1024 | 10 | fixed | 1582px | 1582 | 702 | 1582 | ✅ 880px | −880 | 301 |
| 900 | 10 | fixed | 1582px | 1582 | 802 | 1582 | ✅ 780px | −780 | 81 |
| 768 | 10 | fixed | 1582px | 1582 | 670 | 1582 | ✅ 912px | −912 | 81 |
| 640 | 10 | fixed | 1582px | 1582 | 542 | 1582 | ✅ 1040px | −1040 | 81 |
| 480 | 10 | fixed | 1582px | 1582 | 454 | 1582 | ✅ 1128px | −1128 | 13 |
| 375 | 10 | fixed | 1582px | 1582 | 349 | 1582 | ✅ 1233px | −1233 | 13 |

### Pass NAIK (480 → 1920)

| Viewport | Kolom | table-layout | table.style.width | rect.width tabel | wrapper clientWidth | wrapper scrollWidth | Overflow H | Gap kanan | Wrapper x |
|---|---|---|---|---|---|---|---|---|---|
| 480 | 10 | fixed | 1582px | 1582 | 454 | 1582 | ✅ 1128px | −1128 | 13 |
| 640 | 10 | fixed | 1582px | 1582 | 542 | 1582 | ✅ 1040px | −1040 | 81 |
| 768 | 10 | fixed | 1582px | 1582 | 670 | 1582 | ✅ 912px | −912 | 81 |
| 900 | 10 | fixed | 1582px | 1582 | 802 | 1582 | ✅ 780px | −780 | 81 |
| 1024 | 10 | fixed | 1582px | 1582 | 702 | 1582 | ✅ 880px | −880 | 301 |
| 1280 | 10 | fixed | 1582px | 1582 | 942 | 1582 | ✅ 640px | −640 | 309 |
| 1440 | 10 | fixed | 1582px | 1582 | 1102 | 1582 | ✅ 480px | −480 | 309 |
| 1680 | 10 | fixed | 1582px | 1582 | 1342 | 1582 | ✅ 240px | −240 | 309 |
| 1920 | 10 | fixed | 1582px | 1582 | 1582 | 1582 | ❌ tidak | 0 | 309 |

### Simetri turun vs naik
**Simetris sempurna** — setiap lebar menghasilkan metrik identik pada pass turun dan pass naik (`mismatchedPoints: []`). Tidak ada hystérésis / carry-over state.

### 1920 akhir == 1920 awal?
**YA — identik.**

| Aspek | Awal (1920) | Akhir (1920) | Sama? |
|---|---|---|---|
| Jumlah & judul kolom | 10 (NO…SALDO) | 10 (NO…SALDO) | ✅ |
| table-layout | fixed | fixed | ✅ |
| table.style.width | 1582px | 1582px | ✅ |
| rect.width tabel | 1582 | 1582 | ✅ |
| wrapper clientWidth | 1582 | 1582 | ✅ |
| wrapper scrollWidth | 1582 | 1582 | ✅ |
| Overflow horizontal | tidak | tidak | ✅ |
| Gap kanan | 0 | 0 | ✅ |
| wrapper x | 309 | 309 | ✅ |

---

## 3. Temuan Kunci

1. **Tabel BKU memakai lebar inline tetap 1582px dengan `table-layout: fixed`** dan **tidak pernah dihitung ulang saat resize** — nilai bertahan persis di 1582px dari 1680px sampai 375px.
2. **Horizontal scroll muncul sejak 1680px** (240px konten tersembunyi) — jauh sebelum breakpoint mobile. Ambang bebas-overflow hanya tercapai di ≥1920px viewport.
3. **Konten tersembunyi maksimal 1233px** pada viewport 375px.
4. **Sidebar bereaksi, tabel tidak**: offset kiri wrapper bergeser 309 → 301 → 81 → 13 (sidebar penuh → lebih sempit → rail ikon → tersembunyi), namun lebar tabel tetap 1582px sehingga gap kanan memburuk.
5. **Tidak ada kolom yang di-drop** di breakpoint mana pun; untuk melihat kolom `SALDO` di layar kecil pengguna wajib scroll horizontal.
6. **Tidak ada horizontal scroll level halaman** — overflow terkurung rapi di `div.table-wrap`, jadi tidak ada jitter halaman; perilaku overflow terlokalisasi dan konsisten.
7. **Transisi turun dan naik simetris**, dan state akhir 1920 identik dengan state awal — tidak ada kebocoran state antar-resize.

---

## 4. BLOCKED — Sekolah, Admin Kabupaten, Super Admin

**Status**: BLOCKED (`auth_required`)

**Bukti yang dikumpulkan:**
- Sesi yang aktif saat load: **hanya** `ADMIN KECAMATAN / Purwadadi`.
- Menu profil (`Akun pengguna`) hanya berisi: `Upgrade to Pro`, `Pengaturan Akun`, `Tema`, `Keluar` — **tidak ada role/account switcher**.
- Penelusuran DOM untuk `'ganti akun'`, `'switch'`, `'role'`, `'masuk sebagai'`, `'pilih akun'`, `'ganti role'` → hanya elemen tersembunyi (form login / register / tabel manajemen akun), bukan kontrol switch yang dapat dipakai.
- Tidak ada state auth di client: `localStorage` tidak menyimpan token/auth, `sessionStorage` kosong, `document.cookie` kosong → sesi disimpan sebagai cookie httpOnly di server.
- `#login-form` (tersembunyi) hanya menyediakan `username/password` + tombol `Login dengan Google`.

**Kesimpulan**: untuk mencapai role lain diperlukan **logout lalu re-autentikasi Google OAuth dengan identitas berbeda**. Tindakan ini:
1. Dilarang eksplisit oleh instruksi tugas (*"jangan … mengubah akun"*), dan
2. Akan mengakhiri sesi Admin Kecamatan yang saat ini terautorisasi, serta
3. Memerlukan pemilihan identitas Google yang tidak dapat dipetakan secara pasti ke role tertentu (email per role tidak diberikan).

Oleh karena itu **tidak dilakukan secara sepihak**. Tidak ada data role lain yang difabrikasi atau disimpulkan dari role Admin Kecamatan.

**Cara membuka blokir (untuk agen utama / pengguna):**
- Buka sesi terpisah untuk tiap role (mis. Chrome profile berbeda atau login manual bergantian), lalu jalankan ulang urutan viewport yang sama; **atau**
- Berikan konfirmasi eksplisit untuk logout + pilih akun Google per role, beserta pemetaan email → role.

---

## 5. Artefak

| File | Isi |
|---|---|
| `audit-report.json` | Laporan terstruktur lengkap (semua 19 titik ukur per role) |
| `REPORT.md` | Laporan ini |
| `measure.js` | Skrip pengukuran yang dijalankan di halaman |
| `evidence/kecamatan-bku-1920.png` | Screenshot 1920px — tabel utuh, tanpa overflow |
| `evidence/kecamatan-bku-375.png` | Screenshot 375px — mode icon-rail, tabel terpotong |
| `evidence/kecamatan-bku-w1920-down.json` | Snapshot mentah titik awal |
| `evidence/kecamatan-bku-w375-down.json` | Snapshot mentah titik terendah |
| `evidence/kecamatan-bku-w1920-up.json` | Snapshot mentah titik akhir |

**CDN screenshot:**
- 1920px: https://sc02.alicdn.com/kf/A6802012750fd4750b57df466ff8b243aK.png
- 375px: https://sc02.alicdn.com/kf/A9d8e1c2f51cf49ccbd7b6380ba18b4a58.png
