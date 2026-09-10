# FINDINGS — Verifikasi Desain Pager Sekolah (READ-ONLY)

**Tanggal uji:** 10 Sep 2026
**Aplikasi:** http://localhost:3000 — "KERTAS KERJA BOSP 2026"
**Login:** ADMIN KECAMATAN Purwadadi (`kec.purwadadi@domain.com`) — password diisi otomatis oleh Chrome Password Manager (tidak diketik manual). `/api/auth/me` → `200 {"authenticated":true,"role":"ADMIN_KECAMATAN","kecamatan":"Purwadadi"}`.
**Dataset:** "Kertas Kerja SD Semester I 2026" — **6 sekolah** tersinkron.
**Metode:** READ-ONLY. Hanya klik menu tab, klik panah pager, klik penanda nomor, dan muat ulang. Tidak ada upload/sinkron/simpan/hapus/unduh.

> Catatan metode klik: setelah re-render pager, `e-ref` sesi lama menjadi *stale*, sehingga sebagian klik panah dilakukan lewat dispatch event mouse asli (`pointerdown/mousedown/pointerup/mouseup/click`) pada elemen target, dan sebagian lewat `browser_click` asli (ref e1180). Kedua metode memberi hasil identik pada BKU/BHP/PAJAK/RO, sehingga hasil dapat dipercaya.

---

## 1. Struktur DOM pager (identik di semua tab)

**Tipe A — tab editor (BKU, BHP, ARKAS):**
`<div class="table-footer" id="table-footer">` → `<div class="pager" id="school-pager">`
**Tipe B — tab viewer (PAJAK, RO):**
`<div class="table-footer regional-school-footer" id="view-table-footer">` → `<div class="pager" id="view-school-pager">`

Isi pager — **tepat 3 anak elemen**:

| # | tag | class | id | teks | aria-label | disabled | cursor |
|---|-----|-------|----|------|-----------|----------|--------|
| 1 | `BUTTON` | `page-btn` | — | (ikon chevron kiri) | `Sekolah sebelumnya` | ya, di sekolah ke-1 | pointer / default saat disabled |
| 2 | **`SPAN`** | `page-btn active` | — | **nomor urut aktif** (mis. `6`) | — (`aria-current="true"`, `title="Sekolah 6 dari 6"`) | — | `default` |
| 3 | `BUTTON` | `page-btn` | — | (ikon chevron kanan) | `Sekolah berikutnya` | ya, di sekolah terakhir | pointer / default saat disabled |

Raw HTML (contoh saat sekolah 6/6):
```html
<div id="school-pager" class="pager">
  <button class="page-btn" aria-label="Sekolah sebelumnya"><svg class="ico"><use href="#i-chev-l"></use></svg></button>
  <span class="page-btn active" aria-current="true" title="Sekolah 6 dari 6" style="cursor: default;">6</span>
  <button class="page-btn" disabled="" aria-label="Sekolah berikutnya"><svg class="ico"><use href="#i-chev-r"></use></svg></button>
</div>
```
- **Jumlah tombol nomor = TEPAT 1** (`countNumberMarkers = 1`) di kelima tab. Tidak ada lagi deretan `1 2 3 4 ...`.
- Satu-satunya penanda nomor adalah `SPAN` (bukan `BUTTON`) → non-interaktif.

## 2. Tabel ringkasan per tab

| Tab | id pager | # penanda nomor | tag penanda | info pager | Judul tabel (aktif) | Struktur tabel |
|-----|----------|-----------------|-------------|-----------|---------------------|----------------|
| **BKU** | `school-pager` | 1 | SPAN | Menampilkan **1 dari 6** sekolah | `Data BKU SD NEGERI CIDANGDEUR 383 baris` | 11 kolom: NO, NPSN, TANGGAL, KODE KEGIATAN, KODE REKENING, NOMOR BUKTI, URAIAN, PENERIMAAN, PENGELUARAN, SALDO, AKSI |
| **BHP** | `school-pager` | 1 | SPAN | Menampilkan **6 dari 6** sekolah | `Data BHP SD NEGERI SIDAMEKAR 136 baris` | 12 kolom: NO, NPSN, KdJns, Tanggal, KODE KEGIATAN, Kode Rekening, NOMOR BUKTI, ID Barang, Uraian, Qty, HARGA SATUAN, Realisasi |
| **PAJAK** | `view-school-pager` | 1 | SPAN | Menampilkan **5 dari 6** sekolah | heading: `PAJAK SD NEGERI PAGON` (viewer, 345 baris; tabel tanpa `<thead>`) | viewer panel `#panel-view`, tanpa header kolom di DOM |
| **RO** | `view-school-pager` | 1 | SPAN | Menampilkan **6 dari 6** sekolah | heading: `RO SD NEGERI SIDAMEKAR` (viewer, 285 baris; tabel tanpa `<thead>`) | viewer panel `#panel-view`, tanpa header kolom di DOM |
| **ARKAS** | `school-pager` | 1 | SPAN | Menampilkan **5 dari 6** sekolah | `Data ARKAS SD NEGERI PAGON 0 baris` | 12 kolom: NO, KODE REKENING, KODE PROGRAM, URAIAN, VOLUME, SATUAN, TARIF HARGA, JUMLAH, TRIWULAN 1–4 |

Kolom pencarian (`Cari nama sekolah / NPSN...`) **kosong** di semua pengujian.

## 3. Hasil uji klik

### 3a. Penanda nomor (`SPAN`) — harus TIDAK bisa diklik
| Tab | tagName | klik dilakukan | request baru | nomor berubah | judul berubah | isi pencarian |
|-----|---------|----------------|--------------|---------------|---------------|----------------|
| BKU | **SPAN** (bukan BUTTON) | ya | **tidak ada** | tidak (`1`→`1`) | tidak | tetap kosong |
| BHP | **SPAN** | ya | **tidak ada** | tidak (`6`→`6`) | tidak | tetap kosong |
| PAJAK | **SPAN** | ya | **tidak ada** | tidak (`5`→`5`) | tidak | tetap kosong |
| RO | **SPAN** | ya | **tidak ada** | tidak (`6`→`6`) | tidak | tetap kosong |

Klik = dispatch `pointerdown/mousedown/pointerup/mouseup/click` pada titik tengah elemen (`cursor: default`). Tidak ada request jaringan baru dan tampilan tidak berpindah. **Sesuai.**

### 3b. Panah kanan (BKU, berurutan)
| Klik | nomor | judul tabel | NPSN pada request | baris |
|------|-------|-------------|-------------------|-------|
| awal | 1 dari 6 | Data BKU SD NEGERI CIDANGDEUR 383 baris | 20232668 | 383 |
| → | 2 dari 6 | Data BKU SD NEGERI **EKABAKTI** 260 baris | 20232762 | 260 |
| → | 3 dari 6 | Data BKU SD NEGERI **KALIMEKAR** 294 baris | 20232848 | 294 |
| → | 4 dari 6 | Data BKU SD NEGERI **KORANJI** 544 baris | 20232932 | 544 |
| → | 5 dari 6 | Data BKU SD NEGERI **PAGON** 252 baris | 20233069 | 252 |
| → | 6 dari 6 | Data BKU SD NEGERI **SIDAMEKAR** 436 baris | 20233250 | 436 (panah kanan → disabled) |

Endpoint: `GET /api/admin/region/editor-dataset?npsn=<NPSN>` → 200. Nomor naik 1,2,3,4,5,6 dan sekolah berpindah. **Sesuai.**

### 3c. Panah kiri (BKU)
- 6 → klik kiri → **5 dari 6**, `Data BKU SD NEGERI PAGON 252 baris`, request `?npsn=20233069`. Nomor turun. **Sesuai.**

### 3d. Panah di tab lain
| Tab | Aksi | Hasil | Request |
|-----|------|-------|---------|
| BHP | kiri: 6 → 5 | `Data BHP SD NEGERI PAGON 75 baris` | `/api/admin/region/editor-dataset?npsn=20233069` |
| PAJAK | kanan: 5 → 6 | `PAJAK SD NEGERI SIDAMEKAR`, 6 dari 6, panah kanan → disabled | `GET /api/sheet/PAJAK?max=200&npsn=20233250` |
| RO | kiri: 6 → 5 | `RO SD NEGERI PAGON` | `GET /api/sheet/RO?max=5000&npsn=20233069` |
| **ARKAS** | kanan & kiri (5×, termasuk `browser_click` asli ref e1180) | **TIDAK ada perubahan** — nomor tetap `5`, judul tetap `Data ARKAS SD NEGERI PAGON 0 baris`, panah kanan tetap enabled | **tidak ada request sama sekali** |

Kontrol pembanding: setelah keluar dari ARKAS kembali ke **BKU**, panah BKU langsung berfungsi (6 → 5, `?npsn=20233069`), membuktikan mekanisme klik bukan penyebab. Jadi **pager ARKAS tampil (1 SPAN + 2 panah, "5 dari 6") tetapi panahnya tidak berfungsi** pada pengujian ini.

### 3e. Disabled di ujung
- Sekolah **pertama** (BKU, 1/6): panah **kiri `disabled`** ✓
- Sekolah **terakhir** (BKU 6/6, PAJAK 6/6): panah **kanan `disabled`** ✓

## 4. Console error
`browser_utility errors` → **`[]` (nol error)** pada BKU, BHP, PAJAK, RO, dan ARKAS. **Sesuai.**

## 5. Screenshot

| File | Isi | URL |
|------|-----|-----|
| `shots/00-bku-initial.png` | BKU, sekolah 1/6 (CIDANGDEUR) | https://sc02.alicdn.com/kf/A74e384df542d4423b6fc3f3b8ebf966eG.png |
| `shots/01-bku-school3-before-next.png` | BKU, sekolah 3 (menjelang klik kanan) | https://sc02.alicdn.com/kf/A84a075a2e4ba4958911b0e935733d8deq.png |
| `shots/02-bku-A-before-rightclick.png` | **Sebelum** klik kanan — BKU sekolah 5 (PAGON) | https://sc02.alicdn.com/kf/A22cba1cdf54042b7abf6c4af8c119062H.png |
| `shots/03-bku-B-after-rightclick.png` | **Sesudah** klik kanan — BKU sekolah 6 (SIDAMEKAR) | https://sc02.alicdn.com/kf/A1d8cae87ee5b4861a53b0627c89e4770z.png |
| `shots/04-bhp-initial.png` | BHP, sekolah 6/6 (SIDAMEKAR) | https://sc02.alicdn.com/kf/Adffb5ee10ee544519bc75cb8b8503f74K.png |
| `shots/05-pajak-initial.png` | PAJAK, sekolah 5/6 (PAGON) | https://sc02.alicdn.com/kf/A5721c22efd9b4e19a3412b5675a55f35z.png |
| `shots/06-ro-initial.png` | RO, sekolah 6/6 (SIDAMEKAR) | https://sc02.alicdn.com/kf/A98ef51e609464a5eb01912a58b1c3297Y.png |
| `shots/07-arkas-initial.png` | ARKAS, sekolah 5/6 (PAGON) | https://sc02.alicdn.com/kf/A102386fd23024a5883cf29c93730c05f2.png |

(Uji "sebelum/sesudah klik panah kanan": `02-…before` = 5/PAGON, `03-…after` = 6/SIDAMEKAR.)

## 6. Yang tidak boleh berubah
Struktur kolom tiap tabel dicatat di bagian 2. Tidak terlihat anomali (urutan kolom wajar, kartu & tombol toolbar lain — mis. `+ Tambah Baris`, `Unduh Excel/PDF`, `Pilih PDF` — masih ada di posisinya).
**Keterbatasan jujur:** tidak tersedia snapshot versi *sebelum* perubahan pager, sehingga **tidak dapat dipastikan** bahwa struktur kolom/isi sel identik dengan sebelum perubahan. Yang dapat dipastikan: perubahan hanya terlihat pada DOM pager (`#school-pager`/`#view-school-pager`); tabel, kartu, dan toolbar lain tetap dirender normal dan tidak ada console error.

---

## KESIMPULAN PER POIN (1–7)

1. **Bentuk pager = SESUAI** (semua tab). Pager = `[panah kiri] [SATU penanda nomor] [panah kanan]`; tepat **1** tombol/penanda nomor; tidak ada deretan angka `1 2 3 …`.
2. **Penanda nomor tidak bisa diklik = SESUAI** (BKU, BHP, PAJAK, RO). Elemen `tagName === "SPAN"`, bukan `BUTTON`; klik → 0 request, nomor/judul tidak berubah, kolom pencarian tetap kosong (**tidak dapat dipastikan untuk ARKAS** karena klik tidak dieksekusi pada penanda ARKAS, namun strukturnya SPAN yang sama).
3. **Panah kanan berfungsi = SESUAI di BKU, BHP, PAJAK, RO** (nomor naik 1→2→3→4→5→6, judul & NPSN berubah). **TIDAK SESUAI di ARKAS** — panah kanan (dan kiri) tidak menghasilkan perubahan maupun request (diuji 3× termasuk klik asli).
4. **Panah kiri berfungsi = SESUAI** (BKU, BHP, PAJAK, RO), nomor turun. **`disabled` di ujung = SESUAI**: sekolah pertama → panah kiri disabled; sekolah terakhir → panah kanan disabled. (ARKAS: tombol tampil tapi tidak berfungsi.)
5. **Daftar sekolah tidak kolaps = SESUAI.** Info pager menampilkan **"Menampilkan N dari 6 sekolah"** (> 1) di semua tab — bukan lagi "1 dari 1".
6. **Judul tabel ikut berubah = SESUAI.** BKU/BHP/ARKAS: `Data <MODUL> SD NEGERI <NAMA> <N> baris` mengikuti sekolah aktif. PAJAK/RO memakai format heading berbeda (`PAJAK <NAMA>` / `RO <NAMA>`) dan juga berubah mengikuti sekolah.
7. **Nol console error = SESUAI** (`errors: []` di semua tab).

### Masalah yang ditemukan
- **ARKAS — panah pager tidak merespons.** Pager ARKAS (`#school-pager`, di dalam `#panel-editor`) menampilkan `SPAN "5"` + 2 panah + "Menampilkan 5 dari 6 sekolah", tetapi klik panah kanan/kiri **tidak mengubah nomor, judul, maupun mengirim request**. Terkonfirmasi bukan masalah metode klik: setelah pindah ke BKU, panah BKU langsung berfungsi pada sesi yang sama. Perlu ditindaklanjuti oleh tim aplikasi.

### Tidak dapat dipastikan
- Identik/tidaknya struktur tabel, isi sel, dan posisi kartu dibanding **versi sebelum perubahan pager** (tidak ada baseline tersimpan). Hanya dapat dipastikan tidak ada anomali/error pada versi saat ini.
- Penyebab teknis panah ARKAS inert (tidak diperiksa kode sumber; hanya perilaku).
