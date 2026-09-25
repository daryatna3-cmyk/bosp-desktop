# Bedah Berkas Excel Ber-makro — `APLIKASI SPPD 5.2 2025.xlsm`

> Pekerjaan ini **BACA-SAJA**. Berkas sumber tidak diubah, tidak ditimpa, tidak dipindahkan, dan tidak ada perintah git yang dijalankan.

> ⚠️ **CATATAN MUTU BERKAS INI (dicek 2026-09-25).** **Isi/angkanya sudah benar dan terverifikasi** (jumlah sel berrumus tiap lembar cocok dengan hitungan langsung dari XML: Menu 0 · Data sppd 594 · BKU SPPD 0 · Cetak SPPD 61 · Daftar Penerima SPPD 61 · Data Daftar Penerima 432 · **total 1.148**). Yang **cacat hanya penyajiannya**, 4 butir:
> 1. **§11** menampilkan **0 rumus bersama** tiap lembar — itu **salah**; angka yang benar: Data sppd **108**, Daftar Penerima SPPD **5**, total **113**.
> 2. **§10** memecah pasangan `Daftar Penerima SPPD → Menu` jadi dua baris, satu di antaranya berlabel keliru `"NIP. "&Menu`; kolom **Baris** pada "Rincian pola per kolom" juga mencetak `undefined–undefined`.
> 3. **§12** menampilkan rumus sebagai `A4!A4  =>  ==UPPER(...)` — ada **`=` ganda** dan labelnya alamat sel, bukan nama lembar.
> 4. Sebagian **em dash tampil sebagai `â€”`** (UTF-8 ganda) dan beberapa tanda kutip tampil `â€œ`/`â€`.
>
> **Jangan tertukar:** huruf-huruf rusak itu **hanya di berkas laporan ini**, bukan di berkas `.xlsm` pemilik. Berkas aslinya **tidak tersentuh** (SHA-256 `EB75C3E5…B5046BB`).

**Identitas berkas yang dibedah**

| Item | Nilai |
|---|---|
| Path | `D:\tes\APLIKASI SPPD 5.2 2025.xlsm` |
| Ukuran | 249.548 byte (0,24 MB) menurut keterangan; terverifikasi 249.548 byte |
| Terakhir diubah | 18/09/2026 01.18.46 (tidak berubah setelah pembacaan) |
| SHA-256 | `EB75C3E5C35C58E098EB89C721DC5116E82447E8656BB37ADC3B76077B5046BB` |
| Jenis | Excel Macro-Enabled Workbook (`.xlsm`) â€” memuat `xl/vbaProject.bin` |
| Jumlah entri di dalam arsip ZIP | 46 entri |
| Jumlah lembar | 6 |
| Jumlah defined name | 24 |
| Total sel berrumus | 1.148 |

Ekstraksi mentah disimpan di `D:\tes\tmp\_sppd_dump\` (salinan XML, bukan berkas asli).

## Cara pembacaan (metode)

1. Berkas `.xlsm` dibuka sebagai arsip ZIP memakai modul `jszip` yang sudah terpasang di `D:\tes\node_modules`, lalu **setiap part XML mentah** diekstrak ke `D:\tes\tmp\_sppd_dump\`.
2. Part XML dibaca **apa adanya** (bukan hasil tebakan dan bukan lewat API tingkat tinggi seperti `exceljs`): `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/worksheets/sheet1..6.xml`, `xl/sharedStrings.xml`, `xl/tables/table1.xml`, `xl/tables/table2.xml`, `xl/styles.xml`, `xl/worksheets/_rels/*.rels`.
3. Nilai teks diselesaikan lewat `xl/sharedStrings.xml` (622 entri) dengan indeks `t="s"`. Isi sel, rumus (`<f>`), rentang gabung (`<mergeCell>`), validasi data (`<dataValidation>`), dan pengaturan cetak (`<pageSetup>`, `<printOptions>`, `<pageMargins>`) diambil langsung dari elemen XML-nya.
4. Yang berisi rumus dihitung dari jumlah sel yang memiliki elemen `<f>` — termasuk **sel anak rumus bersama** (`t="shared"`), karena Excel juga menghitungnya sebagai sel berrumus.

---

## 1. Daftar 6 lembar

| # | Nama lembar | sheetId | r:id | Berkas XML | dimension | baris terpakai (ada isi) | maxRow elemen `<row>` | kolom terakhir berisi | sel berisi | sel berrumus |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `Menu` | 3 | rId1 | `xl/worksheets/sheet1.xml` | `A1:AO48` | **17** | 27 | AH | 47 | **0** |
| 2 | `Data sppd` | 2 | rId2 | `xl/worksheets/sheet2.xml` | `A2:AE373` | **171** | 373 | AB | 1166 | **594** |
| 3 | `BKU SPPD` | 5 | rId3 | `xl/worksheets/sheet3.xml` | `A1:I100` | **70** | 100 | I | 514 | **0** |
| 4 | `Cetak SPPD` | 1 | rId4 | `xl/worksheets/sheet4.xml` | `A1:AC175` | **83** | 175 | AC | 164 | **61** |
| 5 | `Daftar Penerima SPPD` | 6 | rId5 | `xl/worksheets/sheet5.xml` | `A1:W25` | **19** | 25 | W | 93 | **61** |
| 6 | `Data Daftar Penerima` | 7 | rId6 | `xl/worksheets/sheet6.xml` | `B3:J996` | **56** | 996 | J | 496 | **432** |

Catatan:
- **Urutan** = urutan tampil di `<sheets>` pada `xl/workbook.xml` (tab kiri → kanan). **sheetId** adalah atribut `sheetId` pada `<sheet>` dan berbeda dari urutan tab — jadi jangan disamakan.
- "baris terpakai" = jumlah baris yang punya **minimal satu sel berisi** (teks/angka/rumus). "baris ber-elemen `<row>`" juga dicantumkan karena banyak baris hanya diberi format/border tanpa isi.

---

## 2. SEMUA defined names (24 buah)

Jumlah ini cocok dengan yang dinyatakan pemilik berkas: **24 defined name** (termasuk 2 `_FilterDatabase` dan 2 `Print_Area`).

| # | Nama | Menunjuk (formula/rentang) | Cakupan (scope) | Tersembunyi |
|---|---|---|---|---|
| 1 | `_xlnm._FilterDatabase` | `'BKU SPPD'!$A$8:$H$26` | localSheetId=2 (BKU SPPD) | ya |
| 2 | `_xlnm._FilterDatabase` | `'Data Daftar Penerima'!$B$6:$J$215` | localSheetId=5 (Data Daftar Penerima) | ya |
| 3 | `alamat` | `Menu!$I$9` | GLOBAL | tidak |
| 4 | `data1` | `'Data Daftar Penerima'!$B$1:$J$215` | GLOBAL | tidak |
| 5 | `data2` | `'Data Daftar Penerima'!$J$6:$J$215` | GLOBAL | tidak |
| 6 | `dinas` | `Menu!$I$15` | GLOBAL | tidak |
| 7 | `kab` | `Menu!$I$14` | GLOBAL | tidak |
| 8 | `kabupaten` | `Menu!$B$14` | GLOBAL | tidak |
| 9 | `kec` | `Menu!$I$13` | GLOBAL | tidak |
| 10 | `kel` | `Menu!$I$12` | GLOBAL | tidak |
| 11 | `kelurahan` | `Menu!$B$12` | GLOBAL | tidak |
| 12 | `ks` | `Menu!$I$18` | GLOBAL | tidak |
| 13 | `nipks` | `Menu!$I$19` | GLOBAL | tidak |
| 14 | `nomor` | `Table2[Nomor Surat]` | localSheetId=1 (Data sppd) | tidak |
| 15 | `Nomor` | `Table2[Nomor Surat]` | GLOBAL | tidak |
| 16 | `npsn` | `Menu!$I$8` | GLOBAL | tidak |
| 17 | `nsekolah` | `Menu!$I$7` | GLOBAL | tidak |
| 18 | `pegawai` | `Table3[]` | GLOBAL | tidak |
| 19 | `pos` | `Menu!$I$11` | GLOBAL | tidak |
| 20 | `_xlnm.Print_Area` | `'Cetak SPPD'!$A$4:$Y$177` | localSheetId=3 (Cetak SPPD) | tidak |
| 21 | `_xlnm.Print_Area` | `'Daftar Penerima SPPD'!$A$3:$K$26` | localSheetId=4 (Daftar Penerima SPPD) | tidak |
| 22 | `telp` | `Menu!$I$10` | GLOBAL | tidak |
| 23 | `upt` | `Menu!$I$16` | GLOBAL | tidak |
| 24 | `VII_B2` | `'Data Daftar Penerima'!$J$8:$J$215` | GLOBAL | tidak |

Bukti mentah (verbatim dari `xl/workbook.xml`):

```xml
<definedNames>
<definedName name="_xlnm._FilterDatabase" localSheetId="2" hidden="1">'BKU SPPD'!$A$8:$H$26</definedName>
<definedName name="_xlnm._FilterDatabase" localSheetId="5" hidden="1">'Data Daftar Penerima'!$B$6:$J$215</definedName>
<definedName name="alamat">Menu!$I$9</definedName>
<definedName name="data1">'Data Daftar Penerima'!$B$1:$J$215</definedName>
<definedName name="data2">'Data Daftar Penerima'!$J$6:$J$215</definedName>
<definedName name="dinas">Menu!$I$15</definedName>
<definedName name="kab">Menu!$I$14</definedName>
<definedName name="kabupaten">Menu!$B$14</definedName>
<definedName name="kec">Menu!$I$13</definedName>
<definedName name="kel">Menu!$I$12</definedName>
<definedName name="kelurahan">Menu!$B$12</definedName>
<definedName name="ks">Menu!$I$18</definedName>
<definedName name="nipks">Menu!$I$19</definedName>
<definedName name="nomor" localSheetId="1">Table2[Nomor Surat]</definedName>
<definedName name="Nomor">Table2[Nomor Surat]</definedName>
<definedName name="npsn">Menu!$I$8</definedName>
<definedName name="nsekolah">Menu!$I$7</definedName>
<definedName name="pegawai">Table3[]</definedName>
<definedName name="pos">Menu!$I$11</definedName>
<definedName name="_xlnm.Print_Area" localSheetId="3">'Cetak SPPD'!$A$4:$Y$177</definedName>
<definedName name="_xlnm.Print_Area" localSheetId="4">'Daftar Penerima SPPD'!$A$3:$K$26</definedName>
<definedName name="telp">Menu!$I$10</definedName>
<definedName name="upt">Menu!$I$16</definedName>
<definedName name="VII_B2">'Data Daftar Penerima'!$J$8:$J$215</definedName>
</definedNames>
<
```

Catatan penting:
- `data1`, `data2`, dan `VII_B2` semuanya menunjuk ke lembar **`Data Daftar Penerima`**, bukan ke lembar `Daftar Penerima SPPD`.
- `data1` = `'Data Daftar Penerima'!$B$1:$J$215` (pangkalnya **`$B$1`**, yaitu satu baris di atas judul `DATABASE SISWA` di `B3`).
- `data2` = `'Data Daftar Penerima'!$J$6:$J$215` (mulai dari baris header `Rombel`).
- `VII_B2` = `'Data Daftar Penerima'!$J$8:$J$215` (mulai dari baris data pertama), sedangkan `data2` mulai di `$J$6`. Keduanya berakhir di baris **215**, padahal data hanya sampai baris **61**.
- `nomor` bersifat lokal untuk lembar `Data sppd` (localSheetId=1), sedangkan `Nomor` bersifat global — keduanya berisi formula sama `Table2[Nomor Surat]`.
- Nama `kabupaten` menunjuk `Menu!$B$14` (label teks "Kabupaten"), sedangkan `kab` menunjuk `Menu!$I$14` (isinya "Subang"). Jadi `kabupaten&" "&kab` = "Kabupaten Subang".
- `kabupaten/kec/kelurahan` = label; `kab/kec/kel` = nilai isian.

---

## 3. Print area + pageSetup tiap lembar

| Lembar | Print area | Orientasi | paperSize (mentah) | Skala | Print options | Margin (L/R/T/B) |
|---|---|---|---|---|---|---|
| `Menu` | **tidak ada** | landscape | 256 | tidak diset | â€” | 0.7/0.7/0.75/0.75 |
| `Data sppd` | **tidak ada** | portrait | tidak diset (default) | tidak diset | â€” | 0.7/0.7/0.75/0.75 |
| `BKU SPPD` | **tidak ada** | landscape | 9 | tidak diset | â€” | 0.39/0.39/0.39/0.39 |
| `Cetak SPPD` | 'Cetak SPPD'!$A$4:$Y$177 (definisi lokal, localSheetId=3) | portrait | 10000 | tidak diset | horizontalCentered=1 | 0/0/0.39370078740157483/0 |
| `Daftar Penerima SPPD` | 'Daftar Penerima SPPD'!$A$3:$K$26 (definisi lokal, localSheetId=4) | landscape | 10000 | 83% | horizontalCentered=1 | 0/0/0.98425196850393704/0 |
| `Data Daftar Penerima` | **tidak ada** | landscape | 5 | 95% | â€” | 0.70866141732283472/0.70866141732283472/0.74803149606299213/0.74803149606299213 |

Catatan kode `paperSize` mentah: `9` = A4, `5` = Legal. Nilai `256` (Menu) dan `10000` (Cetak SPPD, Daftar Penerima SPPD) adalah **nilai non-standar di luar enumerasi OOXML biasa** — Excel menampilkannya sebagai ukuran kertas kustom/printer-specific, jadi di sini hanya dilaporkan nilai mentahnya tanpa ditafsirkan lebih jauh.

Hanya **2 lembar** yang punya print area: `Cetak SPPD` (`$A$4:$Y$177`) dan `Daftar Penerima SPPD` (`$A$3:$K$26`). Lembar lain tidak punya print area (`_xlnm.Print_Area` tidak ada untuknya), sehingga Excel memakai seluruh rentang terpakai.

---

## 4. Lembar `Menu`

- `dimension` = `A1:AO48`, `maxRow` = 27, kolom terakhir berisi = `AH`.
- 47 sel berisi, **0 rumus**.
- `sheetView`: gridline **disembunyikan** (`showGridLines="0"`), zoom 112%.
- Kolom 42 dst. (`AP`) **disembunyikan**; kolom 1–40 lebar 3,57.
- `pageSetup`: landscape, paperSize 256, tanpa `printOptions`.

### 4a. Semua sel berisi teks/kunci (identitas sekolah + daftar nama)

| Sel | Jenis | Isi (mentah dari XML) |
|---|---|---|
| `A1` | teks | `Surat Perintah Pejalanan Dinas (SPPD)` |
| `S1` | teks | `UPDATE` |
| `S2` | teks | `VERSI 5.2 2025` â€” numFmt: `DATE#14` |
| `B5` | teks | ` DATA SEKOLAH` |
| `X5` | teks | `DATA PERJALANAN DINAS` |
| `B7` | teks | `Nama Sekolah` |
| `H7` | teks | `:` |
| `I7` | teks | `SD Nengeri Sidamekar` |
| `B8` | teks | `NPSN` |
| `H8` | teks | `:` |
| `I8` | teks | `20233250` |
| `B9` | teks | `Alamat ` |
| `H9` | teks | `:` |
| `I9` | teks | `Jln Zaenal Mufti, Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi` |
| `B10` | teks | `No Telepon` |
| `H10` | teks | `:` |
| `I10` | teks | `-` |
| `B11` | teks | `Kode POS` |
| `H11` | teks | `:` |
| `I11` | angka | `41261` |
| `B12` | teks | `Kelurahan` |
| `H12` | teks | `:` |
| `I12` | teks | `Wanakerta` |
| `B13` | teks | `Kecamatan` |
| `H13` | teks | `:` |
| `I13` | teks | `Purwadadi` |
| `B14` | teks | `Kabupaten` |
| `H14` | teks | `:` |
| `I14` | teks | `Subang` |
| `B15` | teks | `Instansi` |
| `H15` | teks | `:` |
| `I15` | teks | `Dinas Pendidikan dan Kebudayaan` |
| `B16` | teks | `UPT` |
| `H16` | teks | `:` |
| `I16` | teks | `Satuan Pendidikan Formal` |
| `B18` | teks | `Nama Kepala Sekolah` |
| `H18` | teks | `:` |
| `I18` | teks | `DYAN NUR GUNAWAN, S.Pd` |
| `B19` | teks | `NIP Kepala Sekolah` |
| `H19` | teks | `:` |
| `I19` | teks | `19841026 201410 1 002` |
| `B20` | teks | `Nama Bendahara` |
| `H20` | teks | `:` |
| `I20` | teks | `KOKOM KOMALASARI, S.Pd.I` |
| `B21` | teks | `NIP Bendahara` |
| `H21` | teks | `:` |
| `I21` | teks | `19850405 202321 2 013` |

### 4b. Merge pada `Menu` (30)

`I20:V20`, `I21:V21`, `X17:AE17`, `B5:V5`, `A1:R3`, `I13:V13`, `I15:V15`, `I16:V16`, `B12:G12`, `B14:G14`, `I14:V14`, `X5:AE5`, `X9:AE9`, `X13:AE13`, `I19:V19`, `AE1:AH1`, `S1:V1`, `S2:V3`, `W1:Z1`, `W2:Z3`, `AA1:AD1`, `AA2:AD3`, `I11:V11`, `I12:V12`, `I18:V18`, `AE2:AH3`, `I7:V7`, `I8:V8`, `I10:V10`, `I9:V9`

### 4c. Semua dataValidation di `Menu`

| # | sqref (rentang) | type | formula1 (sumber) | allowBlank | showErrorMessage |
|---|---|---|---|---|---|
| 1 | `B12:G12` | list | `"Kelurahan,Desa"` | 1 | 1 |
| 2 | `B14:G14` | list | `"Kabupaten,Kota"` | 1 | 1 |

Bukti mentah (verbatim dari `xl/worksheets/sheet1.xml`):

```xml
<dataValidations count="2">
<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="B12:G12" xr:uid="{00000000-0002-0000-0000-000000000000}">
<formula1>"Kelurahan,Desa"</formula1>
</dataValidation>
<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="B14:G14" xr:uid="{00000000-0002-0000-0000-000001000000}">
<formula1>"Kabupaten,Kota"</formula1>
</dataValidation>
</dataValidations
```

Catatan: validasi **Kelurahan/Desa** dan **Kabupaten/Kota** tertulis pada `sqref="B12:G12"` dan `sqref="B14:G14"`, yaitu pada **sel label gabungan** (`B12:G12` dan `B14:G14` adalah merged cell berisi tulisan "Kelurahan"/"Kabupaten"), bukan pada sel nilai `I12`/`I14`. Sumber daftarnya adalah literal inline `"Kelurahan,Desa"` dan `"Kabupaten,Kota"` (bukan rentang sel).

### 4d. Lain-lain di `Menu`

- Hyperlink: `<hyperlink ref="S1:V1" r:id="rId1" display="VERSI">` menuju `https://drive.google.com/drive/folders/1yEDZmkLwdzOsxi-1exa25Eam0l3ojBuc?usp=sharing` (terpasang pada sel gabungan `S1:V1` yang berisi teks "UPDATE").
- `S2` berisi teks `VERSI 5.2 2025` (sel bertipe string, meski gaya selnya memakai numFmt 14/date — pada sel teks format tanggal tidak berefek).
- `I11` (Kode POS) berisi **angka** `41261`, bukan teks.
- Sel ber-angka lain di baris 1–3 (mis. `A1`=68 adalah indeks shared string yang sudah diselesaikan menjadi teks; nilai numerik nyata mis. `S1`=250, `S2` lama, tidak ada) — lihat tabel 4a.
- Gambar/tombol: `Menu` memakai `xl/drawings/drawing1.xml` yang memuat teks tombol: **BKU SPPD**, **DATA SPPD**, **DATA PEGAWAI**, **CETAK SPPD**, **CETAK DAFTAR SPPD**.

---

## 5. Lembar `Data sppd`

- `dimension` = `A2:AE373`, `maxRow` = 373, kolom terakhir berisi = `AB`.
- 1.166 sel berisi, **594 sel berrumus** (572 sel nilai biasa).
- Rumus bersama (`t="shared"`) di lembar ini: **108 sel**.
- `pageSetup`: portrait, tanpa `paperSize` eksplisit, tanpa print area.
- Merge: `AA3:AB3`.
- Kolom **E, F, I, J, L, M, N(?) dst.** sebagian disembunyikan (`hidden="1"`) — lihat dump kolom pada lampiran.

### 5a. Nama tabel & definisinya

Lembar ini memuat **dua** tabel Excel:

| Berkas | displayName (nama tabel) | ref | headerRowCount | totalsRowCount | autoFilter | style | Jumlah kolom | Lembar pemilik |
|---|---|---|---|---|---|---|---|---|
| `xl/tables/table1.xml` | **`Table2`** | `A4:Q58` | tidak ditulis (default 1) | tidak ditulis (default 0) | `A4:Q58` | TableStyleMedium2 | 17 | `Data sppd` |
| `xl/tables/table2.xml` | **`Table3`** | `S4:V19` | tidak ditulis (default 1) | tidak ditulis (default 0) | `S4:V19` | TableStyleMedium4 | 4 | `Data sppd` |

Bukti mentah `xl/tables/table1.xml` (tabel **Table2**, yang membungkus lembar `Data sppd`):

```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="xr xr3" xmlns:xr="http://schemas.microsoft.com/office/spreadsheetml/2014/revision" xmlns:xr3="http://schemas.microsoft.com/office/spreadsheetml/2016/revision3" id="2" xr:uid="{00000000-000C-0000-FFFF-FFFF00000000}" name="Table2" displayName="Table2" ref="A4:Q58" totalsRowShown="0" headerRowDxfId="33">
<autoFilter ref="A4:Q58" xr:uid="{00000000-0009-0000-0100-000002000000}"/>
<tableColumns count="17">
<tableColumn id="1" xr3:uid="{00000000-0010-0000-0000-000001000000}" name="No" dataDxfId="32"/>
<tableColumn id="2" xr3:uid="{00000000-0010-0000-0000-000002000000}" name="Nomor Surat" dataDxfId="31"/>
<tableColumn id="3" xr3:uid="{00000000-0010-0000-0000-000003000000}" name="Tanggal Buat" dataDxfId="30">
<calculatedColumnFormula>'BKU SPPD'!A9</calculatedColumnFormula>
</tableColumn>
<tableColumn id="4" xr3:uid="{00000000-0010-0000-0000-000004000000}" name="Pegawai yang diperintah" dataDxfId="29"/>
<tableColumn id="12" xr3:uid="{00000000-0010-0000-0000-00000C000000}" name="Pangkat golongan" dataDxfId="28">
<calculatedColumnFormula>IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")</calculatedColumnFormula>
</tableColumn>
<tableColumn id="13" xr3:uid="{00000000-0010-0000-0000-00000D000000}" name="Jabatan" dataDxfId="27">
<calculatedColumnFormula>IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")</calculatedColumnFormula>
</tableColumn>
<tableColumn id="5" xr3:uid="{00000000-0010-0000-0000-000005000000}" name="Maksud perjalanan dinas" dataDxfId="26">
<calculatedColumnFormula>VLOOKUP(N5,$AA$5:$AB$373,2,0)</calculatedColumnFormula>
</tableColumn>
<tableColumn id="6" xr3:uid="{00000000-0010-0000-0000-000006000000}" name="Tempat tujuan" dataDxfId="25"/>
<tableColumn id="7" xr3:uid="{00000000-0010-0000-0000-000007000000}" name="Tanggal berangkat" dataDxfId="24">
<calculatedColumnFormula>Table2[[#This Row],[Tanggal Buat]]</calculatedColumnFormula>
</tableColumn>
<tableColumn id="8" xr3:uid="{00000000-0010-0000-0000-000008000000}" name="Tanggal Kembali" dataDxfId="23">
<calculatedColumnFormula>Table2[[#This Row],[Tanggal Buat]]</calculatedColumnFormula>
</tableColumn>
<tableColumn id="9" xr3:uid="{00000000-0010-0000-0000-000009000000}" name="Waktu" dataDxfId="22"/>
<tableColumn id="10" xr3:uid="{00000000-0010-0000-0000-00000A000000}" name="Hari" dataDxfId="21">
<calculatedColumnFormula>TEXT(C5,"dddd")</calculatedColumnFormula>
</tableColumn>
<tableColumn id="11" xr3:uid="{C10CA595-5DAE-4DE8-84D0-E1A9F7C35F4E}" name="NIP" dataDxfId="20">
<calculatedColumnFormula>IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")</calculatedColumnFormula>
</tableColumn>
<tableColumn id="14" xr3:uid="{4F01626A-CFC0-46CB-99B8-69CDDC7D28EF}" name="Kode Kegiatan" dataDxfId="19"/>
<tableColumn id="15" xr3:uid="{7B8CB20A-D7C4-4C4F-932B-4ACCF2FBBD1C}" name="No Bukti" dataDxfId="18" dataCellStyle="Koma">
<calculatedColumnFormula>'BKU SPPD'!D9</calculatedColumnFormula>
</tableColumn>
<tableColumn id="16" xr3:uid="{AB7A246C-5213-44CD-BB78-AED098B68983}" name="Kolom1" dataDxfId="17" dataCellStyle="Koma">
<calculatedColumnFormula>'BKU SPPD'!G9</calculatedColumnFormula>
</tableColumn>
<tableColumn id="17" xr3:uid="{9B3A29AB-FDC5-4235-8E97-C415062EBCD8}" name="Kolom2" dataDxfId="16" dataCellStyle="Koma"/>
</tableColumns>
<tableStyleInfo name="TableStyleMedium2" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/>
</table>
```

### 5b. SEMUA header kolom Table2 (urut A → Q, sesuai sel baris 4)

| # | Sel | Nama kolom | id di XML tabel |
|---|---|---|---|
| 1 | `Data sppd!A4` | No | 1 |
| 2 | `Data sppd!B4` | Nomor Surat | 2 |
| 3 | `Data sppd!C4` | Tanggal Buat | 3 |
| 4 | `Data sppd!D4` | Pegawai yang diperintah | 4 |
| 5 | `Data sppd!E4` | Pangkat golongan | 12 |
| 6 | `Data sppd!F4` | Jabatan | 13 |
| 7 | `Data sppd!G4` | Maksud perjalanan dinas | 5 |
| 8 | `Data sppd!H4` | Tempat tujuan | 6 |
| 9 | `Data sppd!I4` | Tanggal berangkat | 7 |
| 10 | `Data sppd!J4` | Tanggal Kembali | 8 |
| 11 | `Data sppd!K4` | Waktu | 9 |
| 12 | `Data sppd!L4` | Hari | 10 |
| 13 | `Data sppd!M4` | NIP | 11 |
| 14 | `Data sppd!N4` | Kode Kegiatan | 14 |
| 15 | `Data sppd!O4` | No Bukti | 15 |
| 16 | `Data sppd!P4` | Kolom1 | 16 |
| 17 | `Data sppd!Q4` | Kolom2 | 17 |

Penting: urutan `<tableColumn>` **di dalam XML tabel tidak sama** dengan urutan kolom di lembar. Urutan penyimpanan XML: id 1..11 lebih dulu (No … NIP), baru id 12..17 (Pangkat golongan, Jabatan, Kode Kegiatan, No Bukti, Kolom1, Kolom2). Urutan visual yang benar adalah yang di atas (sesuai alamat sel `A4..Q4`).

### 5c. Dua baris contoh isi (baris 5 dan 6)

| Sel | Baris 5 (contoh ke-1) | Sel | Baris 6 (contoh ke-2) |
|---|---|---|---|
| `A5` | `1` | `A6` | `2` |
| `B5` | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` | `B6` | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `C5` | `=='BKU SPPD'!A9` â†’ `12-08-2024` | `C6` | `=='BKU SPPD'!A10` â†’ `12-08-2024` |
| `D5` | `DYAN NUR GUNAWAN, S.Pd` | `D6` | `KOKOM  KOMALASARI, S.Pd.I` |
| `E5` | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â†’ `Penata Muda Tk. I, III/b` | `E6` | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â†’ `PPPK` |
| `F5` | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â†’ `Kepala Sekolah` | `F6` | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â†’ `Bendahara BOS` |
| `G5` | `==VLOOKUP(N5,$AA$5:$AB$373,2,0)` â†’ `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` | `G6` | `==VLOOKUP(N6,$AA$5:$AB$373,2,0)	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=0 ref=G6:G36` â†’ `` |
| `H5` | `BJB` | `H6` | `BJB` |
| `I5` | `==Table2[[#This Row],[Tanggal Buat]]` â†’ `12-08-2024` | `I6` | `==Table2[[#This Row],[Tanggal Buat]]` â†’ `12-08-2024` |
| `J5` | `==Table2[[#This Row],[Tanggal Buat]]` â†’ `12-08-2024` | `J6` | `==Table2[[#This Row],[Tanggal Buat]]` â†’ `12-08-2024` |
| `K5` | `09.00 s/d Selesai` | `K6` | `09.00 s/d Selesai` |
| `L5` | `==TEXT(C5,"dddd")` â†’ `Senin` | `L6` | `==TEXT(C6,"dddd")	[cached=Senin] SHARED si=1 ref=L6:L36` â†’ `` |
| `M5` | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â†’ `19841026 201410 1 002` | `M6` | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â†’ `19850405 202321 2 013` |
| `N5` | `=='BKU SPPD'!B9` â†’ `07.05.06.` | `N6` | `=='BKU SPPD'!B10` â†’ `07.05.06.` |
| `O5` | `=='BKU SPPD'!D9` â†’ `BPU229` | `O6` | `=='BKU SPPD'!D10` â†’ `BPU230` |
| `P5` | `=='BKU SPPD'!G9` â†’ `95000` | `P6` | `=='BKU SPPD'!G10` â†’ `120000` |
| `Q5` | `1` | `Q6` | `2` |

### 5d. Blok bantu di luar tabel

- `S4:V19` = tabel **Table3** (`Nama`, `NIP`, `Golongan`, `Jabatan`) → dipakai defined name `pegawai` = `Table3[]`.
- `X5:X17` = daftar golongan untuk validasi kolom `U`.
- `AA4:AB4` = header `Kode Kegiatan` / `Uraian`; `AA5:AB173` = **169 baris** referensi kode kegiatan (referensi RKAS).
- `AA3` = "Referensi Kode SD - Manajemen Aplikasi RKAS".

### 5e. dataValidation di `Data sppd`

1. `sqref="U5:U19"` â€” type `list` â€” **formula1: `$X$5:$X$17`**
2. `sqref="D5:D58"` â€” type `list` â€” **formula1: `$S$5:$S$19`**

### 5f. Jumlah baris terpakai

- Baris berisi: **171** baris (`maxRow` elemen `<row>` = 373; 373 adalah batas blok referensi kode `AA5:AB373` yang sebagian kosong).
- Tabel `Table2` sendiri hanya mencakup `A4:Q58` → **1 baris header + 54 baris data** (baris 5 s.d. 58).

---

## 6. Lembar `Cetak SPPD`

- `dimension` = `A1:AC175`, `maxRow` = 175, kolom terakhir berisi = `AC`.
- 164 sel berisi, **61 sel berrumus**.
- 53 merge; `printOptions` = `horizontalCentered="1"`.
- `pageSetup`: **portrait**, paperSize 10000, tanpa skala.
- Print area: **`$A$4:$Y$177`**.
- Gridline disembunyikan, zoom normal 100%.

### 6a. Baris kepala surat (PEMERINTAH DAERAH / DINAS / SATUAN PENDIDIKAN FORMAL / nama sekolah)

| Sel | Isi |
|---|---|
| `Cetak SPPD!A4` | `==UPPER("PEMERINTAH DAERAH "&kabupaten&" "&kab)` â€” hasil tersimpan: `PEMERINTAH DAERAH KABUPATEN SUBANG` |
| `Cetak SPPD!A5` | `==UPPER(dinas)` â€” hasil tersimpan: `DINAS PENDIDIKAN DAN KEBUDAYAAN` |
| `Cetak SPPD!A6` | `==UPPER(upt)` â€” hasil tersimpan: `SATUAN PENDIDIKAN FORMAL` |
| `Cetak SPPD!A7` | `==UPPER(nsekolah)` â€” hasil tersimpan: `SD NENGERI SIDAMEKAR` |
| `Cetak SPPD!A8` | `==alamat` â€” hasil tersimpan: `Jln Zaenal Mufti, Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi` |
| `Cetak SPPD!A63` | `==UPPER("PEMERINTAH DAERAH "&kabupaten&" "&kab)` â€” hasil tersimpan: `PEMERINTAH DAERAH KABUPATEN SUBANG` |
| `Cetak SPPD!A64` | `==UPPER(dinas)` â€” hasil tersimpan: `DINAS PENDIDIKAN DAN KEBUDAYAAN` |
| `Cetak SPPD!A65` | `==UPPER(upt)` â€” hasil tersimpan: `SATUAN PENDIDIKAN FORMAL` |
| `Cetak SPPD!A66` | `==UPPER(nsekolah)` â€” hasil tersimpan: `SD NENGERI SIDAMEKAR` |
| `Cetak SPPD!A67` | `==alamat` â€” hasil tersimpan: `Jln Zaenal Mufti, Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi` |

Kepala surat ini **berulang** di dalam lembar yang sama (blok dokumen kedua), jadi alamat selnya berbeda:

| Baris | Sel blok SPPD | Sel blok SURAT TUGAS | Rumus (sama) | Hasil tersimpan |
|---|---|---|---|---|
| PEMERINTAH DAERAH … | `Cetak SPPD!A4` | `Cetak SPPD!A63` | `=UPPER("PEMERINTAH DAERAH "&kabupaten&" "&kab)` | PEMERINTAH DAERAH KABUPATEN SUBANG |
| DINAS … | `Cetak SPPD!A5` | `Cetak SPPD!A64` | `=UPPER(dinas)` | DINAS PENDIDIKAN DAN KEBUDAYAAN |
| SATUAN PENDIDIKAN FORMAL | `Cetak SPPD!A6` | `Cetak SPPD!A65` | `=UPPER(upt)` | SATUAN PENDIDIKAN FORMAL |
| Nama sekolah | `Cetak SPPD!A7` | `Cetak SPPD!A66` | `=UPPER(nsekolah)` | SD NENGERI SIDAMEKAR |
| Alamat | `Cetak SPPD!A8` | `Cetak SPPD!A67` | `=alamat` | Jln Zaenal Mufti, Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi |

Definisi name yang dipakai: `kabupaten`, `kab`, `dinas`, `upt`, `nsekolah`, `alamat` — semuanya mengambil dari lembar `Menu`.

### 6b. Batas ketiga dokumen di dalam lembar `Cetak SPPD`

Semua di bawah ini berada pada **satu lembar yang sama**; batas ditentukan dari sel judul/penanda yang ada di XML.

| Dokumen | Baris | Bukti sel penanda |
|---|---|---|
| **1. SPPD** (Surat Perintah Perjalanan Dinas) | `Cetak SPPD!10` – `Cetak SPPD!59` | `B10`="Nomor", `B11`="Lembar ke", `B13`="SURAT PERINTAH PERJALANAN DINAS", `B14`="(SPPD)", `B15`–`B31` nomor urut 1.–9., `B32`="Coret yang tidak perlu", `C58`/`C59` catatan "PERHATIAN …" |
| **2. SURAT TUGAS** | `Cetak SPPD!63` – `Cetak SPPD!107` | `A63:A67` kepala surat berulang, `A71`="S  U  R  A  T     T  U  G  A  S", `A72`=`="NOMOR : "&F10`, `B74` kalimat penugasan, `C76`–`K90` identitas tugas, `B93` kalimat penutup, `P99`–`P107` blok tanda tangan |
| **3. LAPORAN PERJALANAN DINAS** | `Cetak SPPD!124` – `Cetak SPPD!175` | `A124`="LAPORAN PERJALANAN DINAS", `A125`=`="TAHUN "&A1`, `A127`="Kepada Yth.", `A128`="Dasar", `A130`="LAPORAN HASIL PELAKSANAAN TUGAS:", `A132`–`A135` butir 1.–4., `A138`="URAIAN HASIL PERJALANAN DINAS:", `A139`/`A148`/`A157` butir 1./2./3., `Q168`–`Q175` blok tanda tangan |

Catatan: baris `60`–`62`, `108`–`123`, dan `176`–`177` **tidak punya sel berisi** (jadi batas dokumen di atas presisi terhadap isi, bukan terhadap rentang berformat). Print area `$A$4:$Y$177` lebih luas 2 baris dari isi terakhir (`Q175`).

### 6c. Sel yang menarik data dari `Data sppd`

Tidak ada satu pun sel di `Cetak SPPD` yang menyebut nama lembar lain secara eksplisit. Pengambilan data dilakukan lewat **tabel `Table2`** (tabel di `Data sppd`) dan lewat named range dari `Menu`.

- Pemilih baris: `Cetak SPPD!W1` = `1` (angka), berlabel `Cetak SPPD!T1` = "Nomor Urut" (merge `T1:V2`).
- Pola rumus: `VLOOKUP($W$1,Table2[],kolom,0)` → kolom ke-`n` pada tabel `Table2` di `Data sppd`.

| Sel | Kolom Table2 | Rumus |
|---|---|---|
| `Cetak SPPD!F10` | 2 | `=VLOOKUP($W$1,Table2[],2,0)` |
| `Cetak SPPD!N16` | 4 | `=VLOOKUP($W$1,Table2[],4,0)` |
| `Cetak SPPD!N17` | 5 | `=VLOOKUP($W$1,Table2[],5,0)` |
| `Cetak SPPD!N19` | 6 | `=VLOOKUP($W$1,Table2[],6,0)` |
| `Cetak SPPD!N21` | 7 | `=VLOOKUP($W$1,Table2[],7,0)` |
| `Cetak SPPD!N24` | 8 | `="b. "&VLOOKUP($W$1,Table2[],8,0)` |
| `Cetak SPPD!O26` | 9 | `=VLOOKUP($W$1,Table2[],9,0)` |
| `Cetak SPPD!O27` | 10 | `=VLOOKUP($W$1,Table2[],10,0)` |
| `Cetak SPPD!U34` | 3 | `=": "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` |
| `Cetak SPPD!C43` | 3 | `="Pada Tanggal "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` |
| `Cetak SPPD!N43` | 3 | `="Tanggal "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` |
| `Cetak SPPD!C51` | 3 | `="Tanggal "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` |
| `Cetak SPPD!K78` | 13 | `=VLOOKUP($W$1,Table2[],13,0)` |
| `Cetak SPPD!K84` | 12 | `=VLOOKUP($W$1,Table2[],12,0)` |
| `Cetak SPPD!K86` | 3 | `=TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` |
| `Cetak SPPD!K88` | 11 | `=VLOOKUP($W$1,Table2[],11,0)` |
| `Cetak SPPD!K90` | 8 | `=VLOOKUP($W$1,Table2[],8,0)` |
| `Cetak SPPD!P99` | 3 | `=kec&", "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` |
| `Cetak SPPD!B82` | 7 | `="Untuk  "&VLOOKUP($W$1,Table2[],7,0)& " Pada :"` |

Named range dari `Menu` yang dipakai di `Cetak SPPD`: `kabupaten` (`A4`, `A63`), `kab` (`A4`, `A63`), `dinas` (`A5`, `A64`), `upt` (`A6`, `A65`), `nsekolah` (`A7`, `A66`, `A72`, `N15`, `N23`, `N29`, `P35`, `C42`, `C49`, `P100`, `B74`, `B82`(tidak), `E127`), `alamat` (`A8`, `A67`), `kec` (`U33`, `P99`), `ks` (`P39`), `nipks` (`P40`).

### 6d. Rumus yang menghitung LAMA PERJALANAN

Inti perhitungannya ada di **baris 25–27**, memakai tiga sel:

| Sel | Isi | Peran |
|---|---|---|
| `Cetak SPPD!O26` | `=VLOOKUP($W$1,Table2[],9,0)` | Tanggal berangkat (kolom 9 `Table2` = `Tanggal berangkat` pada `Data sppd`) |
| `Cetak SPPD!O27` | `=VLOOKUP($W$1,Table2[],10,0)` | Tanggal harus kembali (kolom 10 `Table2` = `Tanggal Kembali`) |
| `Cetak SPPD!N25` | `="a. "&O27-O26+1` | **Lama perjalanan (hari)** = tanggal kembali − tanggal berangkat **+ 1** |

Label pendamping: `C25`="a. ", `D25`="Lamanya perjalangan dinas" (salah ketik di berkas aslinya, ditulis apa adanya), `O25`="hari", `N26`="b.", `N27`="c.".

Di `Data sppd`, `Tanggal berangkat` dan `Tanggal Kembali` **keduanya** berisi rumus `=Table2[[#This Row],[Tanggal Buat]]` (`Data sppd!I5` dan `Data sppd!J5`), sehingga lama perjalanan yang dihitung aplikasi ini selalu **1 hari** untuk semua record (terlihat pada hasil tersimpan: `Cetak SPPD!N25` = "a. 1").

### 6e. SEMUA sel berisi teks atau rumus di `Cetak SPPD`, berurutan

| Sel | Jenis | Isi (mentah dari XML) |
|---|---|---|
| `A1` | angka | `2025` |
| `T1` | teks | `Nomor Urut` |
| `W1` | angka | `1` |
| `A4` | rumus | `==UPPER("PEMERINTAH DAERAH "&kabupaten&" "&kab)` â€” hasil tersimpan: `PEMERINTAH DAERAH KABUPATEN SUBANG` |
| `A5` | rumus | `==UPPER(dinas)` â€” hasil tersimpan: `DINAS PENDIDIKAN DAN KEBUDAYAAN` |
| `A6` | rumus | `==UPPER(upt)` â€” hasil tersimpan: `SATUAN PENDIDIKAN FORMAL` |
| `A7` | rumus | `==UPPER(nsekolah)` â€” hasil tersimpan: `SD NENGERI SIDAMEKAR` |
| `A8` | rumus | `==alamat` â€” hasil tersimpan: `Jln Zaenal Mufti, Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi` |
| `B10` | teks | `Nomor` |
| `E10` | teks | `:` |
| `F10` | rumus | `==VLOOKUP($W$1,Table2[],2,0)` â€” hasil tersimpan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `B11` | teks | `Lembar ke` |
| `E11` | teks | `:` |
| `F11` | angka | `1` |
| `B13` | teks | `SURAT PERINTAH PERJALANAN DINAS` |
| `B14` | teks | `(SPPD)` |
| `B15` | teks | `1.` |
| `C15` | teks | `Pejabat yang memberi perintah` |
| `N15` | rumus | `=="KSPF "&nsekolah` â€” hasil tersimpan: `KSPF SD Nengeri Sidamekar` |
| `B16` | teks | `2.` |
| `C16` | teks | `Nama / NIP pegawai yang diberi perintah` |
| `N16` | rumus | `==VLOOKUP($W$1,Table2[],4,0)` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `B17` | teks | `3.` |
| `C17` | teks | `a.` |
| `D17` | teks | `Jabatan & Gol Ruang Gaji menurut ` |
| `N17` | rumus | `==VLOOKUP($W$1,Table2[],5,0)` â€” hasil tersimpan: `Penata Muda Tk. I, III/b` |
| `D18` | teks | `PP No. 6 Tahun 1997` |
| `C19` | teks | `b.` |
| `D19` | teks | `Jabatan / Instansi` |
| `N19` | rumus | `==VLOOKUP($W$1,Table2[],6,0)` â€” hasil tersimpan: `Kepala Sekolah` |
| `C20` | teks | `c.` |
| `D20` | teks | `Tingkat Biaya Perjalanan Dinas` |
| `N20` | teks | `Anggaran BOS` |
| `B21` | teks | `4.` |
| `C21` | teks | `Maksud perjalanan dinas` |
| `N21` | rumus | `==VLOOKUP($W$1,Table2[],7,0)` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `B22` | teks | `5.` |
| `C22` | teks | `Alat angkut yang dipergunakan` |
| `N22` | teks | `Kendaraan Pribadi` |
| `B23` | teks | `6.` |
| `C23` | teks | `a. ` |
| `D23` | teks | `Tempat berangkat` |
| `N23` | rumus | `=="a. "&nsekolah` â€” hasil tersimpan: `a. SD Nengeri Sidamekar` |
| `C24` | teks | `b. ` |
| `D24` | teks | `Tempat tujuan` |
| `N24` | rumus | `=="b. "&VLOOKUP($W$1,Table2[],8,0)` â€” hasil tersimpan: `b. BJB` |
| `B25` | teks | `7.` |
| `C25` | teks | `a. ` |
| `D25` | teks | `Lamanya perjalangan dinas` |
| `N25` | rumus | `=="a. "&O27-O26+1` â€” hasil tersimpan: `a. 1` |
| `O25` | teks | `hari` |
| `C26` | teks | `b.` |
| `D26` | teks | `Tanggal berangkat` |
| `N26` | teks | `b.` |
| `O26` | rumus | `==VLOOKUP($W$1,Table2[],9,0)` â€” hasil tersimpan: `12-08-2024` |
| `C27` | teks | `c.` |
| `D27` | teks | `Tanggal harus kembali` |
| `N27` | teks | `c.` |
| `O27` | rumus | `==VLOOKUP($W$1,Table2[],10,0)` â€” hasil tersimpan: `12-08-2024` |
| `B28` | teks | `8.` |
| `C28` | teks | `Pembebanan Anggaran` |
| `C29` | teks | `a. ` |
| `D29` | teks | `Instansi` |
| `N29` | rumus | `=="a. "&nsekolah` â€” hasil tersimpan: `a. SD Nengeri Sidamekar` |
| `C30` | teks | `b.` |
| `D30` | teks | `Mata Anggaran` |
| `N30` | teks | `b. 5.2.2.15.01` |
| `B31` | teks | `9.` |
| `C31` | teks | `Kerangan lain-lain` |
| `N31` | teks | `Lihat Lembar berikutnya` |
| `B32` | teks | `Coret yang tidak perlu` |
| `P33` | teks | `Dikeluarkan di` |
| `U33` | rumus | `==": "&kec` â€” hasil tersimpan: `: Purwadadi` |
| `P34` | teks | `Pada tanggal` |
| `U34` | rumus | `==": "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` â€” hasil tersimpan: `: 12 Agustus 2024` |
| `P35` | rumus | `=="KSPF "&nsekolah` â€” hasil tersimpan: `KSPF SD Nengeri Sidamekar` |
| `P39` | rumus | `==ks` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `P40` | rumus | `=="NIP. "&nipks` â€” hasil tersimpan: `NIP. 19841026 201410 1 002` |
| `B41` | teks | `I` |
| `C41` | teks | `Berangkat` |
| `N41` | teks | `Tiba di` |
| `C42` | rumus | `=="Dari "&nsekolah` â€” hasil tersimpan: `Dari SD Nengeri Sidamekar` |
| `N42` | rumus | `==VLOOKUP($W$1,Table2[],8,0)` â€” hasil tersimpan: `BJB` |
| `C43` | rumus | `=="Pada Tanggal "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` â€” hasil tersimpan: `Pada Tanggal 12 Agustus 2024` |
| `N43` | rumus | `=="Tanggal "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` â€” hasil tersimpan: `Tanggal 12 Agustus 2024` |
| `C47` | rumus | `==P39` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `N47` | teks | `…...................................` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `C48` | rumus | `==P40` â€” hasil tersimpan: `NIP. 19841026 201410 1 002` |
| `N48` | teks | `NIP.` |
| `B49` | teks | `II` |
| `C49` | rumus | `=="Tiba di "&nsekolah` â€” hasil tersimpan: `Tiba di SD Nengeri Sidamekar` |
| `C50` | teks | `( Tempat Kedudukan )` |
| `C51` | rumus | `=="Tanggal "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` â€” hasil tersimpan: `Tanggal 12 Agustus 2024` |
| `C56` | rumus | `==C47` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `C57` | rumus | `==C48` â€” hasil tersimpan: `NIP. 19841026 201410 1 002` |
| `C58` | teks | `PERHATIAN : Pejabat yang berwenang memberi SPPD Pegawai yang melakukan Perjalanan Dinas para Pejabat yang menyerahkan tanggal tiba ` |
| `C59` | teks | `serta Bendaharawan bertanggungjawab berdasarkan peraturan – peraturan keuangan Negara apabila Negara menderita kerugian akibat kesalahan.` |
| `A63` | rumus | `==UPPER("PEMERINTAH DAERAH "&kabupaten&" "&kab)` â€” hasil tersimpan: `PEMERINTAH DAERAH KABUPATEN SUBANG` |
| `A64` | rumus | `==UPPER(dinas)` â€” hasil tersimpan: `DINAS PENDIDIKAN DAN KEBUDAYAAN` |
| `A65` | rumus | `==UPPER(upt)` â€” hasil tersimpan: `SATUAN PENDIDIKAN FORMAL` |
| `A66` | rumus | `==UPPER(nsekolah)` â€” hasil tersimpan: `SD NENGERI SIDAMEKAR` |
| `A67` | rumus | `==alamat` â€” hasil tersimpan: `Jln Zaenal Mufti, Kp Sidamukti Desa Wanakerta Kecamatan Purwadadi` |
| `A71` | teks | `S  U  R  A  T     T  U  G  A  S` |
| `A72` | rumus | `=="NOMOR : "&F10` â€” hasil tersimpan: `NOMOR : KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `B74` | rumus | `=="Yang Bertandatangan Kepala SPF "&nsekolah &" Kabupaten Subang Menugaskan Kepada: "` â€” hasil tersimpan: `Yang Bertandatangan Kepala SPF SD Nengeri Sidamekar Kabupaten Subang Menugaskan Kepada: ` |
| `C76` | teks | `Nama` |
| `J76` | teks | `:` |
| `K76` | rumus | `==N16` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `C78` | teks | `NIP ` |
| `J78` | teks | `:` |
| `K78` | rumus | `==VLOOKUP($W$1,Table2[],13,0)` â€” hasil tersimpan: `19841026 201410 1 002` |
| `C80` | teks | `Jabatan` |
| `J80` | teks | `:` |
| `K80` | rumus | `==N19` â€” hasil tersimpan: `Kepala Sekolah` |
| `B82` | rumus | `=="Untuk  "&VLOOKUP($W$1,Table2[],7,0)& " Pada :"` â€” hasil tersimpan: `Untuk  Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil) Pada :` |
| `C84` | teks | `Hari` |
| `J84` | teks | `:` |
| `K84` | rumus | `==VLOOKUP($W$1,Table2[],12,0)` â€” hasil tersimpan: `Senin` |
| `C86` | teks | `Tanggal` |
| `J86` | teks | `:` |
| `K86` | rumus | `==TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` â€” hasil tersimpan: `12 Agustus 2024` |
| `C88` | teks | `Waktu` |
| `J88` | teks | `:` |
| `K88` | rumus | `==VLOOKUP($W$1,Table2[],11,0)` â€” hasil tersimpan: `09.00 s/d Selesai` |
| `C90` | teks | `Tempat` |
| `J90` | teks | `:` |
| `K90` | rumus | `==VLOOKUP($W$1,Table2[],8,0)` â€” hasil tersimpan: `BJB` |
| `B93` | teks | `Demikian  untuk  dilaksanakan  dengan  penuh  rasa  tanggung  jawab  dan  segera  memberi  laporannya.` |
| `P99` | rumus | `==kec&", "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")` â€” hasil tersimpan: `Purwadadi, 12 Agustus 2024` |
| `P100` | rumus | `=="Kepala SPF "&nsekolah` â€” hasil tersimpan: `Kepala SPF SD Nengeri Sidamekar` |
| `P106` | rumus | `==C56` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `P107` | rumus | `==C57` â€” hasil tersimpan: `NIP. 19841026 201410 1 002` |
| `A124` | teks | `LAPORAN PERJALANAN DINAS` |
| `A125` | rumus | `=="TAHUN "& A1` â€” hasil tersimpan: `TAHUN 2025` |
| `A127` | teks | `Kepada Yth. ` |
| `E127` | rumus | `==": "&P100` â€” hasil tersimpan: `: Kepala SPF SD Nengeri Sidamekar` |
| `A128` | teks | `Dasar` |
| `E128` | rumus | `==": "&" Surat Perintah Perjalanan Dinas Nomor: "&F10` â€” hasil tersimpan: `:  Surat Perintah Perjalanan Dinas Nomor: KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `A130` | teks | `LAPORAN HASIL PELAKSANAAN TUGAS:` |
| `A132` | teks | `1.` |
| `B132` | teks | `Tujuan perjalanan` |
| `H132` | teks | `:` |
| `I132` | rumus | `==N21` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `A133` | teks | `2.` |
| `B133` | teks | `Tempat tujuan` |
| `H133` | teks | `:` |
| `I133` | rumus | `==K90` â€” hasil tersimpan: `BJB` |
| `A134` | teks | `3.` |
| `B134` | teks | `Pada Hari dan tanggal` |
| `H134` | teks | `:` |
| `I134` | rumus | `==K86` â€” hasil tersimpan: `12 Agustus 2024` |
| `A135` | teks | `4.` |
| `B135` | teks | `Nama Petugas` |
| `H135` | teks | `:` |
| `I135` | rumus | `==N16` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `A138` | teks | `URAIAN HASIL PERJALANAN DINAS:` |
| `A139` | teks | `1.` |
| `A148` | teks | `2.` |
| `A157` | teks | `3.` |
| `Q168` | teks | `Purwadadi,` |
| `T168` | rumus | `==K86` â€” hasil tersimpan: `12 Agustus 2024` |
| `Q169` | teks | `Yang melaksanakan tugas` |
| `Q174` | rumus | `==N16` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `Q175` | rumus | `=="NIP: "&K78` â€” hasil tersimpan: `NIP: 19841026 201410 1 002` |

---

## 7. Lembar `Daftar Penerima SPPD`

- `dimension` = `A1:W25`, `maxRow` = 25, kolom terakhir berisi = `W`.
- 93 sel berisi, **61 sel berrumus**.
- 17 merge; `printOptions` = `horizontalCentered="1"`; `pageSetup` **landscape**, paperSize 10000, `scale="83"`.
- Print area: **`$A$3:$K$26`**.
- `sheetView` memakai mode `pageBreakPreview`; kolom L s.d. V disembunyikan.

### 7a. Header kolom berurutan (baris 11)

| Sel | Header |
|---|---|
| `Daftar Penerima SPPD!A11` | NO |
| `Daftar Penerima SPPD!B11` | NAMA |
| `Daftar Penerima SPPD!C11` | NIP |
| `Daftar Penerima SPPD!D11` | JABATAN |
| `Daftar Penerima SPPD!E11` | VOLUME (Jumlah Hari) |
| `Daftar Penerima SPPD!F11` | VOLUME (Jumlah Unit) |
| `Daftar Penerima SPPD!G11` | JUMLAH HARGA SATUAN |
| `Daftar Penerima SPPD!H11` | JUMLAH KOTOR |
| `Daftar Penerima SPPD!I11` | PPH 23*) |
| `Daftar Penerima SPPD!J11` | JUMLAH PENERIMAAN |
| `Daftar Penerima SPPD!K11` | TANDA TANGAN |

Baris 4 (di atas header) juga berisi header teknis pembantu: `M4`="TGL", `N4`="BKU", `O4`="NAMA", `P4`="TGL", `Q4`="TUJUAN", `R4`="HARI", `S4`="NIP", `T4`="NIP", `U4`="NO SURAT" (kolom M–U disembunyikan).

### 7b. Pemilih dan rumus kunci (INDEX / SMALL / IF)

- `Daftar Penerima SPPD!G1` (merge `G1:J1`) = `KP.06.01 /15-SDN.Sidamekar.Purwadadi` → **kunci pemilihan** nomor surat; berlabel `D1`="PILIH NOMOR SURAT".
- Pola rumus: `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(x)),n),"")`
  - `data1` = `'Data Daftar Penerima'!$B$1:$J$215` (tabel sumber)
  - `data2` = `'Data Daftar Penerima'!$J$6:$J$215` (kolom kunci `Rombel`/**NO SURAT**)
  - `ROW(x)` dipakai sebagai **penomoran ke-n** (bukan nomor baris), mis. `ROW(D1)`=1, `ROW(G1)`=7, `ROW(O2)`=2 dst.
  - indeks kolom `n` = posisi kolom di dalam `data1` (B=2 … J=10).

Contoh pemetaan `ROW(...)` → urutan hasil di `M6:N10`:

| Sel | Rumus | Hasil tersimpan |
|---|---|---|
| `M6` | `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(F1)),4),"")` | 12-08-2024 |
| `N6` | `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(G1)),5),"")` | BPU229 |
| `M7` | `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(O2)),4),"")` | 12-08-2024 |
| `N7` | `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(P2)),5),"")` | BPU230 |
| `C7` | `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(D1)),2),"")` | Perjalanan dinas … |
| `B12` | `=IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(D1)),3),"")` | DYAN NUR GUNAWAN, S.Pd |

Baris identitas penerima memakai 4 baris × 6 kolom rumus: kolom `B`, `C`, `D`, `G`, `H`, `J` untuk baris `12:15`.

### 7c. Baris JUMLAH (baris 16)

| Sel | Isi |
|---|---|
| `Daftar Penerima SPPD!A16` | `JUMLAH` (teks, merge `A16:D16`) |
| `Daftar Penerima SPPD!E16` | 1 (angka, bukan rumus) |
| `Daftar Penerima SPPD!F16` | `=SUM(F12:F15)` → 4 |
| `Daftar Penerima SPPD!G16` | `=SUM(G12:G15)` → 455000 |
| `Daftar Penerima SPPD!H16` | `=SUM(H12:H15)` → 455000 |
| `Daftar Penerima SPPD!I16` | `=SUM(I12:I12)` → 0 (**hanya 1 sel `I12`, padahal `I13:I15` kosong**) |
| `Daftar Penerima SPPD!J16` | `=SUM(J12:J15)` → 455000 |

### 7d. Blok tanda tangan & lain-lain

| Sel | Isi |
|---|---|
| `I18` | `=kec&", "&TEXT(M6,"dd mmmm yyyy")` → Purwadadi, 12 Agustus 2024 |
| `B19` | `Setuju Bayar,` |
| `I19` | `="Lunas Bayar Tgl"&", "&TEXT(M6,"dd mmmm yyyy")` → Lunas Bayar Tgl, 12 Agustus 2024 |
| `B20` | `="KSPF "&(nsekolah)` → KSPF SD Nengeri Sidamekar |
| `I20` | `Bendahara` |
| `B24` | `=ks` → DYAN NUR GUNAWAN, S.Pd (Kepala Sekolah) |
| `I24` | `=Menu!I20` → KOKOM KOMALASARI, S.Pd.I |
| `B25` | `="NIP. "&nipks` → NIP. 19841026 201410 1 002 |
| `I25` | `="NIP. "&Menu!I21` → NIP. 19850405 202321 2 013 |
| `C9` | `=N6&", "&N7&", "&N8&", "&N9` → BPU229, BPU230, BPU231, BPU232 |
| `A4` | `="BANTUAN OPERASIONAL SEKOLAH (BOS) "&UPPER(nsekolah)` |
| `A3` | `DAFTAR PENERIMA UANG HARIAN PERJALANAN DINAS` (merge `A3:K3`) |
| `A6` | `Rincian Objek`, `C6` = `Belanja Perjalanan Dinas Dalam Kota / Dalam Daerah` |
| `A8` | `Kode Rekening`, `C8` = `5.1.02.04.01.0003` |
| `A9` | `Nomor Bukti` |
| `A12` | `=IF(B12="","",1)` → 1 |
| `A13` | `=IF(B13="","",A12+1)` → 2 |
| `A14`–`A15` | rumus bersama `=IF(B14="","",A13+1)` → 3, 4 |
| `E12` | `=IF(B12="","",1)`; `F12` = `=E12`; `E13` = `=IF(D13="","",E12)`; `F13` = `=E13`; `E14:E15`, `F14:F15` = rumus bersama |

### 7e. SEMUA sel berisi teks atau rumus di `Daftar Penerima SPPD`, berurutan

| Sel | Jenis | Isi (mentah dari XML) |
|---|---|---|
| `D1` | teks | `PILIH NOMOR SURAT` |
| `G1` | teks | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `A3` | teks | `DAFTAR PENERIMA UANG HARIAN PERJALANAN DINAS` |
| `A4` | rumus | `=="BANTUAN OPERASIONAL SEKOLAH (BOS) "&UPPER(nsekolah)` â€” hasil tersimpan: `BANTUAN OPERASIONAL SEKOLAH (BOS) SD NENGERI SIDAMEKAR` |
| `M4` | teks | `TGL` |
| `N4` | teks | `BKU` |
| `O4` | teks | `NAMA` |
| `P4` | teks | `TGL` |
| `Q4` | teks | `TUJUAN` |
| `R4` | teks | `HARI` |
| `S4` | teks | `NIP` |
| `T4` | teks | `NIP` |
| `U4` | teks | `NO SURAT` |
| `A6` | teks | `Rincian Objek` â€” numFmt: `@\ * ":"` |
| `C6` | teks | `Belanja Perjalanan Dinas Dalam Kota / Dalam Daerah` |
| `M6` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(F1)),4),"")` â€” hasil tersimpan: `12-08-2024` |
| `N6` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(G1)),5),"")` â€” hasil tersimpan: `BPU229` |
| `C7` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(D1)),2),"")` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `M7` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(O2)),4),"")` â€” hasil tersimpan: `12-08-2024` |
| `N7` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(P2)),5),"")` â€” hasil tersimpan: `BPU230` |
| `A8` | teks | `Kode Rekening` â€” numFmt: `@\ * ":"` |
| `C8` | teks | `5.1.02.04.01.0003` |
| `M8` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(O3)),4),"")` â€” hasil tersimpan: `13-08-2024` |
| `N8` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(P3)),5),"")` â€” hasil tersimpan: `BPU231` |
| `A9` | teks | `Nomor Bukti` â€” numFmt: `@\ * ":"` |
| `C9` | rumus | `==N6&", "&N7&", "&N8&", "&N9` â€” hasil tersimpan: `BPU229, BPU230, BPU231, BPU232` |
| `M9` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(O4)),4),"")` â€” hasil tersimpan: `13-08-2024` |
| `N9` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(P4)),5),"")` â€” hasil tersimpan: `BPU232` |
| `M10` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(O5)),4),"")` |
| `N10` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(P5)),5),"")` |
| `A11` | teks | `NO ` |
| `B11` | teks | `NAMA` |
| `C11` | teks | `NIP` |
| `D11` | teks | `JABATAN` |
| `E11` | teks | `VOLUME (Jumlah Hari)` |
| `F11` | teks | `VOLUME (Jumlah Unit)` |
| `G11` | teks | `JUMLAH HARGA SATUAN      ` |
| `H11` | teks | `JUMLAH KOTOR` |
| `I11` | teks | `PPH 23*)` |
| `J11` | teks | `JUMLAH PENERIMAAN` |
| `K11` | teks | `TANDA TANGAN` |
| `A12` | rumus | `==IF(B12="","",1)` â€” hasil tersimpan: `1` |
| `B12` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(D1)),3),"")` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `C12` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(J1)),8),"")` â€” hasil tersimpan: `19841026 201410 1 002` |
| `D12` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(H1)),6),"")` â€” hasil tersimpan: `Kepala Sekolah` |
| `E12` | rumus | `==IF(B12="","",1)` â€” hasil tersimpan: `1` |
| `F12` | rumus | `==E12` â€” hasil tersimpan: `1` |
| `G12` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(I1)),7),"")` â€” hasil tersimpan: `95000` |
| `H12` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(J1)),7),"")` â€” hasil tersimpan: `95000` |
| `J12` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(U1)),7),"")` â€” hasil tersimpan: `95000` |
| `A13` | rumus | `==IF(B13="","",A12+1)` â€” hasil tersimpan: `2` |
| `B13` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(M2)),3),"")` â€” hasil tersimpan: `KOKOM  KOMALASARI, S.Pd.I` |
| `C13` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(S2)),8),"")` â€” hasil tersimpan: `19850405 202321 2 013` |
| `D13` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(Q2)),6),"")` â€” hasil tersimpan: `Bendahara BOS` |
| `E13` | rumus | `==IF(D13="","",E12)` â€” hasil tersimpan: `1` |
| `F13` | rumus | `==E13` â€” hasil tersimpan: `1` |
| `G13` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(R2)),7),"")` â€” hasil tersimpan: `120000` |
| `H13` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(S2)),7),"")` â€” hasil tersimpan: `120000` |
| `J13` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(U2)),7),"")` â€” hasil tersimpan: `120000` |
| `A14` | rumus | `==IF(B14="","",A13+1)	[cached=3] SHARED si=0 ref=A14:A15` |
| `B14` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(M3)),3),"")` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `C14` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(S3)),8),"")` â€” hasil tersimpan: `19841026 201410 1 002` |
| `D14` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(Q3)),6),"")` â€” hasil tersimpan: `Kepala Sekolah` |
| `E14` | rumus | `==IF(D14="","",E13)	[cached=1] SHARED si=1 ref=E14:E15` |
| `F14` | rumus | `==E14	[cached=1] SHARED si=2 ref=F14:F15` |
| `G14` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(R3)),7),"")` â€” hasil tersimpan: `120000` |
| `H14` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(S3)),7),"")` â€” hasil tersimpan: `120000` |
| `J14` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(U3)),7),"")` â€” hasil tersimpan: `120000` |
| `A15` | rumus | `==	[cached=4] SHARED si=0 ref=` |
| `B15` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(M4)),3),"")` â€” hasil tersimpan: `HERYANTI, S.Pd` |
| `C15` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(S4)),8),"")` â€” hasil tersimpan: `-` |
| `D15` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(Q4)),6),"")` â€” hasil tersimpan: `-` |
| `E15` | rumus | `==	[cached=1] SHARED si=1 ref=` |
| `F15` | rumus | `==	[cached=1] SHARED si=2 ref=` |
| `G15` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(R4)),7),"")` â€” hasil tersimpan: `120000` |
| `H15` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(S4)),7),"")` â€” hasil tersimpan: `120000` |
| `J15` | rumus | `==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(U4)),7),"")` â€” hasil tersimpan: `120000` |
| `A16` | teks | `JUMLAH` |
| `E16` | angka | `1` â€” numFmt: `_(* #,##0_);_(* \(#,##0\);_(* "-"??_);_(@_)` |
| `F16` | rumus | `==SUM(F12:F15)` â€” hasil tersimpan: `4` |
| `G16` | rumus | `==SUM(G12:G15)` â€” hasil tersimpan: `455000` |
| `H16` | rumus | `==SUM(H12:H15)` â€” hasil tersimpan: `455000` |
| `I16` | rumus | `==SUM(I12:I12)	[cached=0] SHARED si=3 ref=I16` |
| `J16` | rumus | `==SUM(J12:J15)` â€” hasil tersimpan: `455000` |
| `I18` | rumus | `==kec&", "&TEXT(M6,"dd mmmm yyyy")` â€” hasil tersimpan: `Purwadadi, 12 Agustus 2024` |
| `B19` | teks | `Setuju Bayar,` |
| `I19` | rumus | `=="Lunas Bayar Tgl"&", "&TEXT(M6,"dd mmmm yyyy")` â€” hasil tersimpan: `Lunas Bayar Tgl, 12 Agustus 2024` |
| `B20` | rumus | `=="KSPF "&(nsekolah)` â€” hasil tersimpan: `KSPF SD Nengeri Sidamekar` |
| `I20` | teks | `Bendahara` |
| `B24` | rumus | `==ks` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `I24` | rumus | `==Menu!I20` â€” hasil tersimpan: `KOKOM KOMALASARI, S.Pd.I` |
| `B25` | rumus | `=="NIP. "&nipks` â€” hasil tersimpan: `NIP. 19841026 201410 1 002` |
| `I25` | rumus | `=="NIP. "&Menu!I21` â€” hasil tersimpan: `NIP. 19850405 202321 2 013` |

---

## 8. Lembar `Data Daftar Penerima`

- `dimension` = `B3:J996`, `maxRow` = 996, kolom terakhir berisi = `J`.
- 496 sel berisi, **432 sel berrumus** (semuanya rumus biasa, tidak ada rumus bersama).
- `pageSetup`: **landscape**, paperSize 5 (**Legal**), `scale="95"`.
- `sheetView`: gridline disembunyikan, header baris/kolom disembunyikan (`showRowColHeaders="0"`), posisi awal `topLeftCell="A26"`.
- Merge: `B3:J3` dan `B6:J7` s.d. `J6:J7` (9 merge untuk baris header dua tingkat).
- Tidak punya print area dan tidak punya dataValidation.

### 8a. Header kolom & judul

| Sel | Isi |
|---|---|
| `Data Daftar Penerima!B3` | `DATABASE SISWA` (merge `B3:J3`) |
| `Data Daftar Penerima!B6` | `No` |
| `Data Daftar Penerima!C6` | `KEGIATAN` |
| `Data Daftar Penerima!D6` | `NAMA` |
| `Data Daftar Penerima!E6` | `TGL` |
| `Data Daftar Penerima!F6` | `BKU` |
| `Data Daftar Penerima!G6` | `Jenis Kelamin` |
| `Data Daftar Penerima!H6` | `Tempat Lahir` |
| `Data Daftar Penerima!I6` | `Tanggal Lahir` |
| `Data Daftar Penerima!J6` | `Rombel` |

Catatan: meski judulnya `DATABASE SISWA` dan headernya `Jenis Kelamin` / `Tempat Lahir` / `Tanggal Lahir` / `Rombel`, **isinya bukan data siswa**. Isi kolom `G`,`H`,`I`,`J` sesungguhnya menarik `Jabatan`, `Uang Harian (Kolom1)`, `NIP`, dan `Nomor Surat` dari `Data sppd`. Jadi header di lembar ini **tidak cocok** dengan data yang ditarik.

### 8b. Isi acuan (pemetaan rumus)

Baris data pertama = baris `8`; setiap baris memakai **8 rumus** yang menunjuk ke `'Data sppd'` baris `5` + (baris − 8).

| Sel | Rumus | Hasil tersimpan |
|---|---|---|
| `B8` | `1` (angka) | 1 |
| `C8` | `='Data sppd'!G5` | Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil) |
| `D8` | `='Data sppd'!D5` | DYAN NUR GUNAWAN, S.Pd |
| `E8` | `='Data sppd'!C5` | 12-08-2024 |
| `F8` | `='Data sppd'!O5` | BPU229 |
| `G8` | `='Data sppd'!F5` | Kepala Sekolah |
| `H8` | `='Data sppd'!P5` | 95000 |
| `I8` | `='Data sppd'!M5` | 19841026 201410 1 002 |
| `J8` | `='Data sppd'!B5` | KP.06.01 /15-SDN.Sidamekar.Purwadadi |

Baris terakhir berisi = baris `61` (record ke-54, menunjuk `'Data sppd'!…58`). Jadi **54 baris data** × 8 rumus = **432 rumus**, cocok persis dengan jumlah sel berrumus lembar ini.

### 8c. Nama rentang yang dipakai

| Nama | Menunjuk | Dipakai oleh |
|---|---|---|
| `data1` | `'Data Daftar Penerima'!$B$1:$J$215` | `INDEX(data1,…)` di `Daftar Penerima SPPD` |
| `data2` | `'Data Daftar Penerima'!$J$6:$J$215` | `IF(data2=$G$1,ROW(data2))` di `Daftar Penerima SPPD` |
| `VII_B2` | `'Data Daftar Penerima'!$J$8:$J$215` | **Tidak dipakai oleh rumus mana pun** di seluruh berkas (lihat bagian 10) |
| `_xlnm._FilterDatabase` (lokal) | `'Data Daftar Penerima'!$B$6:$J$215` | autofilter internal Excel |

Temuan: rentang `data2` dan `VII_B2` berakhir di baris **215** sedangkan isi berhenti di baris **61** — sehingga 154 baris kosong ikut masuk ke dalam rentang pencarian `IF(data2=$G$1,…)`. Selain itu `data1` mulai di `$B$1` (di atas judul), berbeda dari `_FilterDatabase` yang mulai di `$B$6`.

### 8d. SEMUA sel berisi teks atau rumus di `Data Daftar Penerima`, berurutan

| Sel | Jenis | Isi (mentah dari XML) |
|---|---|---|
| `B3` | teks | `DATABASE SISWA` |
| `B6` | teks | `No` |
| `C6` | teks | `KEGIATAN` |
| `D6` | teks | `NAMA` |
| `E6` | teks | `TGL` |
| `F6` | teks | `BKU` |
| `G6` | teks | `Jenis Kelamin` |
| `H6` | teks | `Tempat Lahir` |
| `I6` | teks | `Tanggal Lahir` |
| `J6` | teks | `Rombel` |
| `B8` | angka | `1` |
| `C8` | rumus | `=='Data sppd'!G5` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D8` | rumus | `=='Data sppd'!D5` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `E8` | rumus | `=='Data sppd'!C5` â€” hasil tersimpan: `12-08-2024` |
| `F8` | rumus | `=='Data sppd'!O5` â€” hasil tersimpan: `BPU229` |
| `G8` | rumus | `=='Data sppd'!F5` â€” hasil tersimpan: `Kepala Sekolah` |
| `H8` | rumus | `=='Data sppd'!P5` â€” hasil tersimpan: `95000` |
| `I8` | rumus | `=='Data sppd'!M5` â€” hasil tersimpan: `19841026 201410 1 002` |
| `J8` | rumus | `=='Data sppd'!B5` â€” hasil tersimpan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `B9` | angka | `2` |
| `C9` | rumus | `=='Data sppd'!G6` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D9` | rumus | `=='Data sppd'!D6` â€” hasil tersimpan: `KOKOM  KOMALASARI, S.Pd.I` |
| `E9` | rumus | `=='Data sppd'!C6` â€” hasil tersimpan: `12-08-2024` |
| `F9` | rumus | `=='Data sppd'!O6` â€” hasil tersimpan: `BPU230` |
| `G9` | rumus | `=='Data sppd'!F6` â€” hasil tersimpan: `Bendahara BOS` |
| `H9` | rumus | `=='Data sppd'!P6` â€” hasil tersimpan: `120000` |
| `I9` | rumus | `=='Data sppd'!M6` â€” hasil tersimpan: `19850405 202321 2 013` |
| `J9` | rumus | `=='Data sppd'!B6` â€” hasil tersimpan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `B10` | angka | `3` |
| `C10` | rumus | `=='Data sppd'!G7` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D10` | rumus | `=='Data sppd'!D7` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `E10` | rumus | `=='Data sppd'!C7` â€” hasil tersimpan: `13-08-2024` |
| `F10` | rumus | `=='Data sppd'!O7` â€” hasil tersimpan: `BPU231` |
| `G10` | rumus | `=='Data sppd'!F7` â€” hasil tersimpan: `Kepala Sekolah` |
| `H10` | rumus | `=='Data sppd'!P7` â€” hasil tersimpan: `120000` |
| `I10` | rumus | `=='Data sppd'!M7` â€” hasil tersimpan: `19841026 201410 1 002` |
| `J10` | rumus | `=='Data sppd'!B7` â€” hasil tersimpan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `B11` | angka | `4` |
| `C11` | rumus | `=='Data sppd'!G8` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D11` | rumus | `=='Data sppd'!D8` â€” hasil tersimpan: `HERYANTI, S.Pd` |
| `E11` | rumus | `=='Data sppd'!C8` â€” hasil tersimpan: `13-08-2024` |
| `F11` | rumus | `=='Data sppd'!O8` â€” hasil tersimpan: `BPU232` |
| `G11` | rumus | `=='Data sppd'!F8` â€” hasil tersimpan: `-` |
| `H11` | rumus | `=='Data sppd'!P8` â€” hasil tersimpan: `120000` |
| `I11` | rumus | `=='Data sppd'!M8` â€” hasil tersimpan: `-` |
| `J11` | rumus | `=='Data sppd'!B8` â€” hasil tersimpan: `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `B12` | angka | `5` |
| `C12` | rumus | `=='Data sppd'!G9` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D12` | rumus | `=='Data sppd'!D9` â€” hasil tersimpan: `ENCAR NURHAYATI,S.Pd` |
| `E12` | rumus | `=='Data sppd'!C9` â€” hasil tersimpan: `13-08-2024` |
| `F12` | rumus | `=='Data sppd'!O9` â€” hasil tersimpan: `BPU278` |
| `G12` | rumus | `=='Data sppd'!F9` â€” hasil tersimpan: `Guru Kelas` |
| `H12` | rumus | `=='Data sppd'!P9` â€” hasil tersimpan: `150000` |
| `I12` | rumus | `=='Data sppd'!M9` â€” hasil tersimpan: `19691215 200801 2 007` |
| `J12` | rumus | `=='Data sppd'!B9` â€” hasil tersimpan: `KP.06.01 /20-SDN.Sidamekar.Purwadadi` |
| `B13` | angka | `6` |
| `C13` | rumus | `=='Data sppd'!G10` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D13` | rumus | `=='Data sppd'!D10` â€” hasil tersimpan: `RUNENGSIH LIAMARIA,S.Pd` |
| `E13` | rumus | `=='Data sppd'!C10` â€” hasil tersimpan: `13-08-2024` |
| `F13` | rumus | `=='Data sppd'!O10` â€” hasil tersimpan: `BPU279` |
| `G13` | rumus | `=='Data sppd'!F10` â€” hasil tersimpan: `Guru Kelas` |
| `H13` | rumus | `=='Data sppd'!P10` â€” hasil tersimpan: `90000` |
| `I13` | rumus | `=='Data sppd'!M10` â€” hasil tersimpan: `19690615 200701 2 012` |
| `J13` | rumus | `=='Data sppd'!B10` â€” hasil tersimpan: `KP.06.01 /20-SDN.Sidamekar.Purwadadi` |
| `B14` | angka | `7` |
| `C14` | rumus | `=='Data sppd'!G11` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran` |
| `D14` | rumus | `=='Data sppd'!D11` â€” hasil tersimpan: `FINA NURMALIA, S.Pd` |
| `E14` | rumus | `=='Data sppd'!C11` â€” hasil tersimpan: `13-08-2024` |
| `F14` | rumus | `=='Data sppd'!O11` â€” hasil tersimpan: `BPU290` |
| `G14` | rumus | `=='Data sppd'!F11` â€” hasil tersimpan: `Guru Kelas` |
| `H14` | rumus | `=='Data sppd'!P11` â€” hasil tersimpan: `120000` |
| `I14` | rumus | `=='Data sppd'!M11` â€” hasil tersimpan: `0` |
| `J14` | rumus | `=='Data sppd'!B11` â€” hasil tersimpan: `KP.06.01 /21-SDN.Sidamekar.Purwadadi` |
| `B15` | angka | `8` |
| `C15` | rumus | `=='Data sppd'!G12` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran` |
| `D15` | rumus | `=='Data sppd'!D12` â€” hasil tersimpan: `HERU SUHADA, S.Pd` |
| `E15` | rumus | `=='Data sppd'!C12` â€” hasil tersimpan: `13-08-2024` |
| `F15` | rumus | `=='Data sppd'!O12` â€” hasil tersimpan: `BPU291` |
| `G15` | rumus | `=='Data sppd'!F12` â€” hasil tersimpan: `Guru PJOK` |
| `H15` | rumus | `=='Data sppd'!P12` â€” hasil tersimpan: `100000` |
| `I15` | rumus | `=='Data sppd'!M12` â€” hasil tersimpan: `0` |
| `J15` | rumus | `=='Data sppd'!B12` â€” hasil tersimpan: `KP.06.01 /21-SDN.Sidamekar.Purwadadi` |
| `B16` | angka | `9` |
| `C16` | rumus | `=='Data sppd'!G13` â€” hasil tersimpan: `Pembinaan dan Peningkatan Kompetensi Tenaga Pelaksana Sekolah (Tenaga Ekstrakurikuler, TU, Laboratorium, Perustakaan, dan UKS)` |
| `D16` | rumus | `=='Data sppd'!D13` â€” hasil tersimpan: `FINA NURMALIA, S.Pd` |
| `E16` | rumus | `=='Data sppd'!C13` â€” hasil tersimpan: `14-08-2024` |
| `F16` | rumus | `=='Data sppd'!O13` â€” hasil tersimpan: `BPU288` |
| `G16` | rumus | `=='Data sppd'!F13` â€” hasil tersimpan: `Guru Kelas` |
| `H16` | rumus | `=='Data sppd'!P13` â€” hasil tersimpan: `120000` |
| `I16` | rumus | `=='Data sppd'!M13` â€” hasil tersimpan: `0` |
| `J16` | rumus | `=='Data sppd'!B13` â€” hasil tersimpan: `KP.06.01 /23-SDN.Sidamekar.Purwadadi` |
| `B17` | angka | `10` |
| `C17` | rumus | `=='Data sppd'!G14` â€” hasil tersimpan: `Pembinaan dan Peningkatan Kompetensi Tenaga Pelaksana Sekolah (Tenaga Ekstrakurikuler, TU, Laboratorium, Perustakaan, dan UKS)` |
| `D17` | rumus | `=='Data sppd'!D14` â€” hasil tersimpan: `HERU SUHADA, S.Pd` |
| `E17` | rumus | `=='Data sppd'!C14` â€” hasil tersimpan: `14-08-2024` |
| `F17` | rumus | `=='Data sppd'!O14` â€” hasil tersimpan: `BPU289` |
| `G17` | rumus | `=='Data sppd'!F14` â€” hasil tersimpan: `Guru PJOK` |
| `H17` | rumus | `=='Data sppd'!P14` â€” hasil tersimpan: `100000` |
| `I17` | rumus | `=='Data sppd'!M14` â€” hasil tersimpan: `0` |
| `J17` | rumus | `=='Data sppd'!B14` â€” hasil tersimpan: `KP.06.01 /23-SDN.Sidamekar.Purwadadi` |
| `B18` | angka | `11` |
| `C18` | rumus | `=='Data sppd'!G15` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D18` | rumus | `=='Data sppd'!D15` â€” hasil tersimpan: `NENENG YAYAH HOLILAH M, S.Pd` |
| `E18` | rumus | `=='Data sppd'!C15` â€” hasil tersimpan: `15-08-2024` |
| `F18` | rumus | `=='Data sppd'!O15` â€” hasil tersimpan: `BPU300` |
| `G18` | rumus | `=='Data sppd'!F15` â€” hasil tersimpan: `Guru Kelas` |
| `H18` | rumus | `=='Data sppd'!P15` â€” hasil tersimpan: `120000` |
| `I18` | rumus | `=='Data sppd'!M15` â€” hasil tersimpan: `19740514 202221 2 006` |
| `J18` | rumus | `=='Data sppd'!B15` â€” hasil tersimpan: `KP.06.01 /25-SDN.Sidamekar.Purwadadi` |
| `B19` | angka | `12` |
| `C19` | rumus | `=='Data sppd'!G16` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D19` | rumus | `=='Data sppd'!D16` â€” hasil tersimpan: `TUTI CASWATI, S.Pd` |
| `E19` | rumus | `=='Data sppd'!C16` â€” hasil tersimpan: `15-08-2024` |
| `F19` | rumus | `=='Data sppd'!O16` â€” hasil tersimpan: `BPU301` |
| `G19` | rumus | `=='Data sppd'!F16` â€” hasil tersimpan: `Guru Kelas` |
| `H19` | rumus | `=='Data sppd'!P16` â€” hasil tersimpan: `100000` |
| `I19` | rumus | `=='Data sppd'!M16` â€” hasil tersimpan: `19660412 198902 2 002` |
| `J19` | rumus | `=='Data sppd'!B16` â€” hasil tersimpan: `KP.06.01 /25-SDN.Sidamekar.Purwadadi` |
| `B20` | angka | `13` |
| `C20` | rumus | `=='Data sppd'!G17` â€” hasil tersimpan: `Peningkatan Kompetensi Kepala Sekolah` |
| `D20` | rumus | `=='Data sppd'!D17` â€” hasil tersimpan: `DYAN NUR GUNAWAN, S.Pd` |
| `E20` | rumus | `=='Data sppd'!C17` â€” hasil tersimpan: `16-08-2024` |
| `F20` | rumus | `=='Data sppd'!O17` â€” hasil tersimpan: `BPU286` |
| `G20` | rumus | `=='Data sppd'!F17` â€” hasil tersimpan: `Kepala Sekolah` |
| `H20` | rumus | `=='Data sppd'!P17` â€” hasil tersimpan: `120000` |
| `I20` | rumus | `=='Data sppd'!M17` â€” hasil tersimpan: `19841026 201410 1 002` |
| `J20` | rumus | `=='Data sppd'!B17` â€” hasil tersimpan: `KP.06.01 /27-SDN.Sidamekar.Purwadadi` |
| `B21` | angka | `14` |
| `C21` | rumus | `=='Data sppd'!G18` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk memperkuat numerasi` |
| `D21` | rumus | `=='Data sppd'!D18` â€” hasil tersimpan: `KOKOM  KOMALASARI, S.Pd.I` |
| `E21` | rumus | `=='Data sppd'!C18` â€” hasil tersimpan: `16-08-2024` |
| `F21` | rumus | `=='Data sppd'!O18` â€” hasil tersimpan: `BPU294` |
| `G21` | rumus | `=='Data sppd'!F18` â€” hasil tersimpan: `Bendahara BOS` |
| `H21` | rumus | `=='Data sppd'!P18` â€” hasil tersimpan: `120000` |
| `I21` | rumus | `=='Data sppd'!M18` â€” hasil tersimpan: `19850405 202321 2 013` |
| `J21` | rumus | `=='Data sppd'!B18` â€” hasil tersimpan: `KP.06.01 /29-SDN.Sidamekar.Purwadadi` |
| `B22` | angka | `15` |
| `C22` | rumus | `=='Data sppd'!G19` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk memperkuat literasi` |
| `D22` | rumus | `=='Data sppd'!D19` â€” hasil tersimpan: `0` |
| `E22` | rumus | `=='Data sppd'!C19` â€” hasil tersimpan: `16-08-2024` |
| `F22` | rumus | `=='Data sppd'!O19` â€” hasil tersimpan: `BPU295` |
| `G22` | rumus | `=='Data sppd'!F19` â€” hasil tersimpan: `-` |
| `H22` | rumus | `=='Data sppd'!P19` â€” hasil tersimpan: `120000` |
| `I22` | rumus | `=='Data sppd'!M19` â€” hasil tersimpan: `-` |
| `J22` | rumus | `=='Data sppd'!B19` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B23` | angka | `16` |
| `C23` | rumus | `=='Data sppd'!G20` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk memperkuat literasi` |
| `D23` | rumus | `=='Data sppd'!D20` â€” hasil tersimpan: `0` |
| `E23` | rumus | `=='Data sppd'!C20` â€” hasil tersimpan: `16-08-2024` |
| `F23` | rumus | `=='Data sppd'!O20` â€” hasil tersimpan: `BPU296` |
| `G23` | rumus | `=='Data sppd'!F20` â€” hasil tersimpan: `-` |
| `H23` | rumus | `=='Data sppd'!P20` â€” hasil tersimpan: `100000` |
| `I23` | rumus | `=='Data sppd'!M20` â€” hasil tersimpan: `-` |
| `J23` | rumus | `=='Data sppd'!B20` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B24` | angka | `17` |
| `C24` | rumus | `=='Data sppd'!G21` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D24` | rumus | `=='Data sppd'!D21` â€” hasil tersimpan: `0` |
| `E24` | rumus | `=='Data sppd'!C21` â€” hasil tersimpan: `19-08-2024` |
| `F24` | rumus | `=='Data sppd'!O21` â€” hasil tersimpan: `BPU302` |
| `G24` | rumus | `=='Data sppd'!F21` â€” hasil tersimpan: `-` |
| `H24` | rumus | `=='Data sppd'!P21` â€” hasil tersimpan: `120000` |
| `I24` | rumus | `=='Data sppd'!M21` â€” hasil tersimpan: `-` |
| `J24` | rumus | `=='Data sppd'!B21` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B25` | angka | `18` |
| `C25` | rumus | `=='Data sppd'!G22` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D25` | rumus | `=='Data sppd'!D22` â€” hasil tersimpan: `0` |
| `E25` | rumus | `=='Data sppd'!C22` â€” hasil tersimpan: `19-08-2024` |
| `F25` | rumus | `=='Data sppd'!O22` â€” hasil tersimpan: `BPU303` |
| `G25` | rumus | `=='Data sppd'!F22` â€” hasil tersimpan: `-` |
| `H25` | rumus | `=='Data sppd'!P22` â€” hasil tersimpan: `100000` |
| `I25` | rumus | `=='Data sppd'!M22` â€” hasil tersimpan: `-` |
| `J25` | rumus | `=='Data sppd'!B22` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B26` | angka | `19` |
| `C26` | rumus | `=='Data sppd'!G23` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D26` | rumus | `=='Data sppd'!D23` â€” hasil tersimpan: `0` |
| `E26` | rumus | `=='Data sppd'!C23` â€” hasil tersimpan: `20-08-2024` |
| `F26` | rumus | `=='Data sppd'!O23` â€” hasil tersimpan: `BPU280` |
| `G26` | rumus | `=='Data sppd'!F23` â€” hasil tersimpan: `-` |
| `H26` | rumus | `=='Data sppd'!P23` â€” hasil tersimpan: `150000` |
| `I26` | rumus | `=='Data sppd'!M23` â€” hasil tersimpan: `-` |
| `J26` | rumus | `=='Data sppd'!B23` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B27` | angka | `20` |
| `C27` | rumus | `=='Data sppd'!G24` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D27` | rumus | `=='Data sppd'!D24` â€” hasil tersimpan: `0` |
| `E27` | rumus | `=='Data sppd'!C24` â€” hasil tersimpan: `20-08-2024` |
| `F27` | rumus | `=='Data sppd'!O24` â€” hasil tersimpan: `BPU281` |
| `G27` | rumus | `=='Data sppd'!F24` â€” hasil tersimpan: `-` |
| `H27` | rumus | `=='Data sppd'!P24` â€” hasil tersimpan: `90000` |
| `I27` | rumus | `=='Data sppd'!M24` â€” hasil tersimpan: `-` |
| `J27` | rumus | `=='Data sppd'!B24` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B28` | angka | `21` |
| `C28` | rumus | `=='Data sppd'!G25` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran` |
| `D28` | rumus | `=='Data sppd'!D25` â€” hasil tersimpan: `0` |
| `E28` | rumus | `=='Data sppd'!C25` â€” hasil tersimpan: `20-08-2024` |
| `F28` | rumus | `=='Data sppd'!O25` â€” hasil tersimpan: `BPU292` |
| `G28` | rumus | `=='Data sppd'!F25` â€” hasil tersimpan: `-` |
| `H28` | rumus | `=='Data sppd'!P25` â€” hasil tersimpan: `120000` |
| `I28` | rumus | `=='Data sppd'!M25` â€” hasil tersimpan: `-` |
| `J28` | rumus | `=='Data sppd'!B25` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B29` | angka | `22` |
| `C29` | rumus | `=='Data sppd'!G26` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran` |
| `D29` | rumus | `=='Data sppd'!D26` â€” hasil tersimpan: `0` |
| `E29` | rumus | `=='Data sppd'!C26` â€” hasil tersimpan: `20-08-2024` |
| `F29` | rumus | `=='Data sppd'!O26` â€” hasil tersimpan: `BPU293` |
| `G29` | rumus | `=='Data sppd'!F26` â€” hasil tersimpan: `-` |
| `H29` | rumus | `=='Data sppd'!P26` â€” hasil tersimpan: `100000` |
| `I29` | rumus | `=='Data sppd'!M26` â€” hasil tersimpan: `-` |
| `J29` | rumus | `=='Data sppd'!B26` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B30` | angka | `23` |
| `C30` | rumus | `=='Data sppd'!G27` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk memperkuat literasi` |
| `D30` | rumus | `=='Data sppd'!D27` â€” hasil tersimpan: `0` |
| `E30` | rumus | `=='Data sppd'!C27` â€” hasil tersimpan: `20-08-2024` |
| `F30` | rumus | `=='Data sppd'!O27` â€” hasil tersimpan: `BPU297` |
| `G30` | rumus | `=='Data sppd'!F27` â€” hasil tersimpan: `-` |
| `H30` | rumus | `=='Data sppd'!P27` â€” hasil tersimpan: `120000` |
| `I30` | rumus | `=='Data sppd'!M27` â€” hasil tersimpan: `-` |
| `J30` | rumus | `=='Data sppd'!B27` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B31` | angka | `24` |
| `C31` | rumus | `=='Data sppd'!G28` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk memperkuat literasi` |
| `D31` | rumus | `=='Data sppd'!D28` â€” hasil tersimpan: `0` |
| `E31` | rumus | `=='Data sppd'!C28` â€” hasil tersimpan: `20-08-2024` |
| `F31` | rumus | `=='Data sppd'!O28` â€” hasil tersimpan: `BPU298` |
| `G31` | rumus | `=='Data sppd'!F28` â€” hasil tersimpan: `-` |
| `H31` | rumus | `=='Data sppd'!P28` â€” hasil tersimpan: `100000` |
| `I31` | rumus | `=='Data sppd'!M28` â€” hasil tersimpan: `-` |
| `J31` | rumus | `=='Data sppd'!B28` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B32` | angka | `25` |
| `C32` | rumus | `=='Data sppd'!G29` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D32` | rumus | `=='Data sppd'!D29` â€” hasil tersimpan: `0` |
| `E32` | rumus | `=='Data sppd'!C29` â€” hasil tersimpan: `22-08-2024` |
| `F32` | rumus | `=='Data sppd'!O29` â€” hasil tersimpan: `BPU304` |
| `G32` | rumus | `=='Data sppd'!F29` â€” hasil tersimpan: `-` |
| `H32` | rumus | `=='Data sppd'!P29` â€” hasil tersimpan: `120000` |
| `I32` | rumus | `=='Data sppd'!M29` â€” hasil tersimpan: `-` |
| `J32` | rumus | `=='Data sppd'!B29` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B33` | angka | `26` |
| `C33` | rumus | `=='Data sppd'!G30` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D33` | rumus | `=='Data sppd'!D30` â€” hasil tersimpan: `0` |
| `E33` | rumus | `=='Data sppd'!C30` â€” hasil tersimpan: `27-08-2024` |
| `F33` | rumus | `=='Data sppd'!O30` â€” hasil tersimpan: `BPU282` |
| `G33` | rumus | `=='Data sppd'!F30` â€” hasil tersimpan: `-` |
| `H33` | rumus | `=='Data sppd'!P30` â€” hasil tersimpan: `150000` |
| `I33` | rumus | `=='Data sppd'!M30` â€” hasil tersimpan: `-` |
| `J33` | rumus | `=='Data sppd'!B30` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B34` | angka | `27` |
| `C34` | rumus | `=='Data sppd'!G31` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D34` | rumus | `=='Data sppd'!D31` â€” hasil tersimpan: `0` |
| `E34` | rumus | `=='Data sppd'!C31` â€” hasil tersimpan: `27-08-2024` |
| `F34` | rumus | `=='Data sppd'!O31` â€” hasil tersimpan: `BPU283` |
| `G34` | rumus | `=='Data sppd'!F31` â€” hasil tersimpan: `-` |
| `H34` | rumus | `=='Data sppd'!P31` â€” hasil tersimpan: `90000` |
| `I34` | rumus | `=='Data sppd'!M31` â€” hasil tersimpan: `-` |
| `J34` | rumus | `=='Data sppd'!B31` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B35` | angka | `28` |
| `C35` | rumus | `=='Data sppd'!G32` â€” hasil tersimpan: `Peningkatan Kompetensi Kepala Sekolah` |
| `D35` | rumus | `=='Data sppd'!D32` â€” hasil tersimpan: `0` |
| `E35` | rumus | `=='Data sppd'!C32` â€” hasil tersimpan: `29-08-2024` |
| `F35` | rumus | `=='Data sppd'!O32` â€” hasil tersimpan: `BPU287` |
| `G35` | rumus | `=='Data sppd'!F32` â€” hasil tersimpan: `-` |
| `H35` | rumus | `=='Data sppd'!P32` â€” hasil tersimpan: `120000` |
| `I35` | rumus | `=='Data sppd'!M32` â€” hasil tersimpan: `-` |
| `J35` | rumus | `=='Data sppd'!B32` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B36` | angka | `29` |
| `C36` | rumus | `=='Data sppd'!G33` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D36` | rumus | `=='Data sppd'!D33` â€” hasil tersimpan: `0` |
| `E36` | rumus | `=='Data sppd'!C33` â€” hasil tersimpan: `29-08-2024` |
| `F36` | rumus | `=='Data sppd'!O33` â€” hasil tersimpan: `BPU305` |
| `G36` | rumus | `=='Data sppd'!F33` â€” hasil tersimpan: `-` |
| `H36` | rumus | `=='Data sppd'!P33` â€” hasil tersimpan: `100000` |
| `I36` | rumus | `=='Data sppd'!M33` â€” hasil tersimpan: `-` |
| `J36` | rumus | `=='Data sppd'!B33` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B37` | angka | `30` |
| `C37` | rumus | `=='Data sppd'!G34` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D37` | rumus | `=='Data sppd'!D34` â€” hasil tersimpan: `0` |
| `E37` | rumus | `=='Data sppd'!C34` â€” hasil tersimpan: `29-08-2024` |
| `F37` | rumus | `=='Data sppd'!O34` â€” hasil tersimpan: `BPU306` |
| `G37` | rumus | `=='Data sppd'!F34` â€” hasil tersimpan: `-` |
| `H37` | rumus | `=='Data sppd'!P34` â€” hasil tersimpan: `120000` |
| `I37` | rumus | `=='Data sppd'!M34` â€” hasil tersimpan: `-` |
| `J37` | rumus | `=='Data sppd'!B34` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B38` | angka | `31` |
| `C38` | rumus | `=='Data sppd'!G35` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D38` | rumus | `=='Data sppd'!D35` â€” hasil tersimpan: `0` |
| `E38` | rumus | `=='Data sppd'!C35` â€” hasil tersimpan: `29-08-2024` |
| `F38` | rumus | `=='Data sppd'!O35` â€” hasil tersimpan: `BPU307` |
| `G38` | rumus | `=='Data sppd'!F35` â€” hasil tersimpan: `-` |
| `H38` | rumus | `=='Data sppd'!P35` â€” hasil tersimpan: `100000` |
| `I38` | rumus | `=='Data sppd'!M35` â€” hasil tersimpan: `-` |
| `J38` | rumus | `=='Data sppd'!B35` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B39` | angka | `32` |
| `C39` | rumus | `=='Data sppd'!G36` â€” hasil tersimpan: `Peningkatan Kompetensi Guru untuk memahami tentang perundungan, kekerasan, dan kekerasan seksual` |
| `D39` | rumus | `=='Data sppd'!D36` â€” hasil tersimpan: `0` |
| `E39` | rumus | `=='Data sppd'!C36` â€” hasil tersimpan: `30-08-2024` |
| `F39` | rumus | `=='Data sppd'!O36` â€” hasil tersimpan: `BPU299` |
| `G39` | rumus | `=='Data sppd'!F36` â€” hasil tersimpan: `-` |
| `H39` | rumus | `=='Data sppd'!P36` â€” hasil tersimpan: `120000` |
| `I39` | rumus | `=='Data sppd'!M36` â€” hasil tersimpan: `-` |
| `J39` | rumus | `=='Data sppd'!B36` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B40` | angka | `33` |
| `C40` | rumus | `=='Data sppd'!G37` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D40` | rumus | `=='Data sppd'!D37` â€” hasil tersimpan: `0` |
| `E40` | rumus | `=='Data sppd'!C37` â€” hasil tersimpan: `31-08-2024` |
| `F40` | rumus | `=='Data sppd'!O37` â€” hasil tersimpan: `BPU284` |
| `G40` | rumus | `=='Data sppd'!F37` â€” hasil tersimpan: `-` |
| `H40` | rumus | `=='Data sppd'!P37` â€” hasil tersimpan: `150000` |
| `I40` | rumus | `=='Data sppd'!M37` â€” hasil tersimpan: `-` |
| `J40` | rumus | `=='Data sppd'!B37` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B41` | angka | `34` |
| `C41` | rumus | `=='Data sppd'!G38` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D41` | rumus | `=='Data sppd'!D38` â€” hasil tersimpan: `0` |
| `E41` | rumus | `=='Data sppd'!C38` â€” hasil tersimpan: `31-08-2024` |
| `F41` | rumus | `=='Data sppd'!O38` â€” hasil tersimpan: `BPU285` |
| `G41` | rumus | `=='Data sppd'!F38` â€” hasil tersimpan: `-` |
| `H41` | rumus | `=='Data sppd'!P38` â€” hasil tersimpan: `90000` |
| `I41` | rumus | `=='Data sppd'!M38` â€” hasil tersimpan: `-` |
| `J41` | rumus | `=='Data sppd'!B38` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B42` | angka | `35` |
| `C42` | rumus | `=='Data sppd'!G39` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D42` | rumus | `=='Data sppd'!D39` â€” hasil tersimpan: `0` |
| `E42` | rumus | `=='Data sppd'!C39` â€” hasil tersimpan: `02-09-2024` |
| `F42` | rumus | `=='Data sppd'!O39` â€” hasil tersimpan: `BPU325` |
| `G42` | rumus | `=='Data sppd'!F39` â€” hasil tersimpan: `-` |
| `H42` | rumus | `=='Data sppd'!P39` â€” hasil tersimpan: `120000` |
| `I42` | rumus | `=='Data sppd'!M39` â€” hasil tersimpan: `-` |
| `J42` | rumus | `=='Data sppd'!B39` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B43` | angka | `36` |
| `C43` | rumus | `=='Data sppd'!G40` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D43` | rumus | `=='Data sppd'!D40` â€” hasil tersimpan: `0` |
| `E43` | rumus | `=='Data sppd'!C40` â€” hasil tersimpan: `02-09-2024` |
| `F43` | rumus | `=='Data sppd'!O40` â€” hasil tersimpan: `BPU326` |
| `G43` | rumus | `=='Data sppd'!F40` â€” hasil tersimpan: `-` |
| `H43` | rumus | `=='Data sppd'!P40` â€” hasil tersimpan: `120000` |
| `I43` | rumus | `=='Data sppd'!M40` â€” hasil tersimpan: `-` |
| `J43` | rumus | `=='Data sppd'!B40` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B44` | angka | `37` |
| `C44` | rumus | `=='Data sppd'!G41` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D44` | rumus | `=='Data sppd'!D41` â€” hasil tersimpan: `0` |
| `E44` | rumus | `=='Data sppd'!C41` â€” hasil tersimpan: `09-09-2024` |
| `F44` | rumus | `=='Data sppd'!O41` â€” hasil tersimpan: `BPU333` |
| `G44` | rumus | `=='Data sppd'!F41` â€” hasil tersimpan: `-` |
| `H44` | rumus | `=='Data sppd'!P41` â€” hasil tersimpan: `100000` |
| `I44` | rumus | `=='Data sppd'!M41` â€” hasil tersimpan: `-` |
| `J44` | rumus | `=='Data sppd'!B41` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B45` | angka | `38` |
| `C45` | rumus | `=='Data sppd'!G42` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D45` | rumus | `=='Data sppd'!D42` â€” hasil tersimpan: `0` |
| `E45` | rumus | `=='Data sppd'!C42` â€” hasil tersimpan: `12-09-2024` |
| `F45` | rumus | `=='Data sppd'!O42` â€” hasil tersimpan: `BPU334` |
| `G45` | rumus | `=='Data sppd'!F42` â€” hasil tersimpan: `-` |
| `H45` | rumus | `=='Data sppd'!P42` â€” hasil tersimpan: `100000` |
| `I45` | rumus | `=='Data sppd'!M42` â€” hasil tersimpan: `-` |
| `J45` | rumus | `=='Data sppd'!B42` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B46` | angka | `39` |
| `C46` | rumus | `=='Data sppd'!G43` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D46` | rumus | `=='Data sppd'!D43` â€” hasil tersimpan: `0` |
| `E46` | rumus | `=='Data sppd'!C43` â€” hasil tersimpan: `16-09-2024` |
| `F46` | rumus | `=='Data sppd'!O43` â€” hasil tersimpan: `BPU331` |
| `G46` | rumus | `=='Data sppd'!F43` â€” hasil tersimpan: `-` |
| `H46` | rumus | `=='Data sppd'!P43` â€” hasil tersimpan: `90000` |
| `I46` | rumus | `=='Data sppd'!M43` â€” hasil tersimpan: `-` |
| `J46` | rumus | `=='Data sppd'!B43` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B47` | angka | `40` |
| `C47` | rumus | `=='Data sppd'!G44` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D47` | rumus | `=='Data sppd'!D44` â€” hasil tersimpan: `0` |
| `E47` | rumus | `=='Data sppd'!C44` â€” hasil tersimpan: `18-09-2024` |
| `F47` | rumus | `=='Data sppd'!O44` â€” hasil tersimpan: `BPU332` |
| `G47` | rumus | `=='Data sppd'!F44` â€” hasil tersimpan: `-` |
| `H47` | rumus | `=='Data sppd'!P44` â€” hasil tersimpan: `90000` |
| `I47` | rumus | `=='Data sppd'!M44` â€” hasil tersimpan: `-` |
| `J47` | rumus | `=='Data sppd'!B44` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B48` | angka | `41` |
| `C48` | rumus | `=='Data sppd'!G45` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D48` | rumus | `=='Data sppd'!D45` â€” hasil tersimpan: `0` |
| `E48` | rumus | `=='Data sppd'!C45` â€” hasil tersimpan: `20-09-2024` |
| `F48` | rumus | `=='Data sppd'!O45` â€” hasil tersimpan: `BPU335` |
| `G48` | rumus | `=='Data sppd'!F45` â€” hasil tersimpan: `-` |
| `H48` | rumus | `=='Data sppd'!P45` â€” hasil tersimpan: `100000` |
| `I48` | rumus | `=='Data sppd'!M45` â€” hasil tersimpan: `-` |
| `J48` | rumus | `=='Data sppd'!B45` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B49` | angka | `42` |
| `C49` | rumus | `=='Data sppd'!G46` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D49` | rumus | `=='Data sppd'!D46` â€” hasil tersimpan: `0` |
| `E49` | rumus | `=='Data sppd'!C46` â€” hasil tersimpan: `01-10-2024` |
| `F49` | rumus | `=='Data sppd'!O46` â€” hasil tersimpan: `BPU350` |
| `G49` | rumus | `=='Data sppd'!F46` â€” hasil tersimpan: `-` |
| `H49` | rumus | `=='Data sppd'!P46` â€” hasil tersimpan: `120000` |
| `I49` | rumus | `=='Data sppd'!M46` â€” hasil tersimpan: `-` |
| `J49` | rumus | `=='Data sppd'!B46` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B50` | angka | `43` |
| `C50` | rumus | `=='Data sppd'!G47` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D50` | rumus | `=='Data sppd'!D47` â€” hasil tersimpan: `0` |
| `E50` | rumus | `=='Data sppd'!C47` â€” hasil tersimpan: `01-10-2024` |
| `F50` | rumus | `=='Data sppd'!O47` â€” hasil tersimpan: `BPU351` |
| `G50` | rumus | `=='Data sppd'!F47` â€” hasil tersimpan: `-` |
| `H50` | rumus | `=='Data sppd'!P47` â€” hasil tersimpan: `120000` |
| `I50` | rumus | `=='Data sppd'!M47` â€” hasil tersimpan: `-` |
| `J50` | rumus | `=='Data sppd'!B47` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B51` | angka | `44` |
| `C51` | rumus | `=='Data sppd'!G48` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D51` | rumus | `=='Data sppd'!D48` â€” hasil tersimpan: `0` |
| `E51` | rumus | `=='Data sppd'!C48` â€” hasil tersimpan: `09-10-2024` |
| `F51` | rumus | `=='Data sppd'!O48` â€” hasil tersimpan: `BPU368` |
| `G51` | rumus | `=='Data sppd'!F48` â€” hasil tersimpan: `-` |
| `H51` | rumus | `=='Data sppd'!P48` â€” hasil tersimpan: `90000` |
| `I51` | rumus | `=='Data sppd'!M48` â€” hasil tersimpan: `-` |
| `J51` | rumus | `=='Data sppd'!B48` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B52` | angka | `45` |
| `C52` | rumus | `=='Data sppd'!G49` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D52` | rumus | `=='Data sppd'!D49` â€” hasil tersimpan: `0` |
| `E52` | rumus | `=='Data sppd'!C49` â€” hasil tersimpan: `09-10-2024` |
| `F52` | rumus | `=='Data sppd'!O49` â€” hasil tersimpan: `BPU369` |
| `G52` | rumus | `=='Data sppd'!F49` â€” hasil tersimpan: `-` |
| `H52` | rumus | `=='Data sppd'!P49` â€” hasil tersimpan: `90000` |
| `I52` | rumus | `=='Data sppd'!M49` â€” hasil tersimpan: `-` |
| `J52` | rumus | `=='Data sppd'!B49` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B53` | angka | `46` |
| `C53` | rumus | `=='Data sppd'!G50` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D53` | rumus | `=='Data sppd'!D50` â€” hasil tersimpan: `0` |
| `E53` | rumus | `=='Data sppd'!C50` â€” hasil tersimpan: `10-10-2024` |
| `F53` | rumus | `=='Data sppd'!O50` â€” hasil tersimpan: `BPU370` |
| `G53` | rumus | `=='Data sppd'!F50` â€” hasil tersimpan: `-` |
| `H53` | rumus | `=='Data sppd'!P50` â€” hasil tersimpan: `100000` |
| `I53` | rumus | `=='Data sppd'!M50` â€” hasil tersimpan: `-` |
| `J53` | rumus | `=='Data sppd'!B50` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B54` | angka | `47` |
| `C54` | rumus | `=='Data sppd'!G51` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D54` | rumus | `=='Data sppd'!D51` â€” hasil tersimpan: `0` |
| `E54` | rumus | `=='Data sppd'!C51` â€” hasil tersimpan: `14-10-2024` |
| `F54` | rumus | `=='Data sppd'!O51` â€” hasil tersimpan: `BPU371` |
| `G54` | rumus | `=='Data sppd'!F51` â€” hasil tersimpan: `-` |
| `H54` | rumus | `=='Data sppd'!P51` â€” hasil tersimpan: `100000` |
| `I54` | rumus | `=='Data sppd'!M51` â€” hasil tersimpan: `-` |
| `J54` | rumus | `=='Data sppd'!B51` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B55` | angka | `48` |
| `C55` | rumus | `=='Data sppd'!G52` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D55` | rumus | `=='Data sppd'!D52` â€” hasil tersimpan: `0` |
| `E55` | rumus | `=='Data sppd'!C52` â€” hasil tersimpan: `17-10-2024` |
| `F55` | rumus | `=='Data sppd'!O52` â€” hasil tersimpan: `BPU372` |
| `G55` | rumus | `=='Data sppd'!F52` â€” hasil tersimpan: `-` |
| `H55` | rumus | `=='Data sppd'!P52` â€” hasil tersimpan: `100000` |
| `I55` | rumus | `=='Data sppd'!M52` â€” hasil tersimpan: `-` |
| `J55` | rumus | `=='Data sppd'!B52` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B56` | angka | `49` |
| `C56` | rumus | `=='Data sppd'!G53` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D56` | rumus | `=='Data sppd'!D53` â€” hasil tersimpan: `0` |
| `E56` | rumus | `=='Data sppd'!C53` â€” hasil tersimpan: `08-11-2024` |
| `F56` | rumus | `=='Data sppd'!O53` â€” hasil tersimpan: `BPU373` |
| `G56` | rumus | `=='Data sppd'!F53` â€” hasil tersimpan: `-` |
| `H56` | rumus | `=='Data sppd'!P53` â€” hasil tersimpan: `120000` |
| `I56` | rumus | `=='Data sppd'!M53` â€” hasil tersimpan: `-` |
| `J56` | rumus | `=='Data sppd'!B53` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B57` | angka | `50` |
| `C57` | rumus | `=='Data sppd'!G54` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `D57` | rumus | `=='Data sppd'!D54` â€” hasil tersimpan: `0` |
| `E57` | rumus | `=='Data sppd'!C54` â€” hasil tersimpan: `08-11-2024` |
| `F57` | rumus | `=='Data sppd'!O54` â€” hasil tersimpan: `BPU374` |
| `G57` | rumus | `=='Data sppd'!F54` â€” hasil tersimpan: `-` |
| `H57` | rumus | `=='Data sppd'!P54` â€” hasil tersimpan: `120000` |
| `I57` | rumus | `=='Data sppd'!M54` â€” hasil tersimpan: `-` |
| `J57` | rumus | `=='Data sppd'!B54` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B58` | angka | `51` |
| `C58` | rumus | `=='Data sppd'!G55` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D58` | rumus | `=='Data sppd'!D55` â€” hasil tersimpan: `0` |
| `E58` | rumus | `=='Data sppd'!C55` â€” hasil tersimpan: `11-11-2024` |
| `F58` | rumus | `=='Data sppd'!O55` â€” hasil tersimpan: `BPU401` |
| `G58` | rumus | `=='Data sppd'!F55` â€” hasil tersimpan: `-` |
| `H58` | rumus | `=='Data sppd'!P55` â€” hasil tersimpan: `100000` |
| `I58` | rumus | `=='Data sppd'!M55` â€” hasil tersimpan: `-` |
| `J58` | rumus | `=='Data sppd'!B55` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B59` | angka | `52` |
| `C59` | rumus | `=='Data sppd'!G56` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D59` | rumus | `=='Data sppd'!D56` â€” hasil tersimpan: `0` |
| `E59` | rumus | `=='Data sppd'!C56` â€” hasil tersimpan: `14-11-2024` |
| `F59` | rumus | `=='Data sppd'!O56` â€” hasil tersimpan: `BPU398` |
| `G59` | rumus | `=='Data sppd'!F56` â€” hasil tersimpan: `-` |
| `H59` | rumus | `=='Data sppd'!P56` â€” hasil tersimpan: `90000` |
| `I59` | rumus | `=='Data sppd'!M56` â€” hasil tersimpan: `-` |
| `J59` | rumus | `=='Data sppd'!B56` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B60` | angka | `53` |
| `C60` | rumus | `=='Data sppd'!G57` â€” hasil tersimpan: `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `D60` | rumus | `=='Data sppd'!D57` â€” hasil tersimpan: `0` |
| `E60` | rumus | `=='Data sppd'!C57` â€” hasil tersimpan: `15-11-2024` |
| `F60` | rumus | `=='Data sppd'!O57` â€” hasil tersimpan: `BPU399` |
| `G60` | rumus | `=='Data sppd'!F57` â€” hasil tersimpan: `-` |
| `H60` | rumus | `=='Data sppd'!P57` â€” hasil tersimpan: `90000` |
| `I60` | rumus | `=='Data sppd'!M57` â€” hasil tersimpan: `-` |
| `J60` | rumus | `=='Data sppd'!B57` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `B61` | angka | `54` |
| `C61` | rumus | `=='Data sppd'!G58` â€” hasil tersimpan: `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `D61` | rumus | `=='Data sppd'!D58` â€” hasil tersimpan: `0` |
| `E61` | rumus | `=='Data sppd'!C58` â€” hasil tersimpan: `16-11-2024` |
| `F61` | rumus | `=='Data sppd'!O58` â€” hasil tersimpan: `BPU400` |
| `G61` | rumus | `=='Data sppd'!F58` â€” hasil tersimpan: `-` |
| `H61` | rumus | `=='Data sppd'!P58` â€” hasil tersimpan: `100000` |
| `I61` | rumus | `=='Data sppd'!M58` â€” hasil tersimpan: `-` |
| `J61` | rumus | `=='Data sppd'!B58` â€” hasil tersimpan: `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |

---

## 9. Lembar `BKU SPPD`

- `dimension` = `A1:I100`, `maxRow` = 100, kolom terakhir berisi = `I`.
- 514 sel berisi, **0 rumus** (seluruhnya nilai/teks statis — hasil tempel).
- `autoFilter` = `A8:H26`; defined name `_xlnm._FilterDatabase` (lokal) = `'BKU SPPD'!$A$8:$H$26`.
- 12 merge: `A1:H1`, `A2:H2`, `A3:B3`, `A4:B4`, `A5:B5`, `A6:B6`, `A7:B7`, `C3:H3` … `C7:H7`.
- `pageSetup`: **landscape**, paperSize 9 (**A4**), hDpi/vDpi 300, margin 0,39" semua sisi.
- Tidak ada print area, tidak ada dataValidation.

### 9a. Header kolom berurutan (baris 8)

| Sel | Header |
|---|---|
| `BKU SPPD!A8` | TANGGAL |
| `BKU SPPD!B8` | KODE KEGIATAN |
| `BKU SPPD!C8` | KODE REKENING |
| `BKU SPPD!D8` | *(kosong — tidak ada sel berisi)* |
| `BKU SPPD!E8` | *(kosong — tidak ada sel berisi)* |
| `BKU SPPD!F8` | PENERIMAAN |
| `BKU SPPD!G8` | PENGELUARAN |
| `BKU SPPD!H8` | SALDO |

Kolom `D` (No Bukti) dan `E` (Uraian) **tidak punya teks header** di baris 8 — memang kosong di XML, hanya berisi data. (Teks "No Bukti"/"Uraian" ada di sharedStrings karena dipakai di lembar lain, bukan di sel `BKU SPPD!D8`/`E8`.)

### 9b. Baris identitas (baris 3–7)

| Sel | Label | Sel | Isi |
|---|---|---|---|
| `A1` | `B U K U   K A S   U M U M   T A H U N A N` (merge `A1:H1`) | | |
| `A2` | `TAHUN : 2023` (merge `A2:H2`) | | |
| `A3` | `NPSN` | `C3` | `:` (nilai **kosong**) |
| `A4` | `Nama Sekolah` | `C4` | `:` (nilai **kosong**) |
| `A5` | `Alamat` | `C5` | `:` (nilai **kosong**) |
| `A6` | `Kabupaten/Kota` | `C6` | `:` (nilai **kosong**) |
| `A7` | `Provinsi` | `C7` | `:` (nilai **kosong**) |

### 9c. Dua baris contoh (baris 9 dan 10)

| Sel | Baris 9 | Baris 10 |
|---|---|---|
| `A` | `12-08-2024` (teks, numFmt `[$-421]dd mmmm yyyy;@`) | `12-08-2024` |
| `B` | `07.05.06.` | `07.05.06.` |
| `C` | `5.1.02.04.01.0003` | `5.1.02.04.01.0003` |
| `D` | `BPU229` | `BPU230` |
| `E` | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F` | `0` | `0` |
| `G` | `95000` | `120000` |
| `H` | `94880000` | `94760000` |

Catatan: kolom `A` berisi **teks** tanggal (`t="s"`), bukan tanggal serial. Urutan nilai `G`/`H` (mis. 95000 → 94880000) menunjukkan `H` adalah saldo berjalan, bukan hasil rumus (lembar ini tidak punya rumus sama sekali).

### 9d. SEMUA sel berisi di `BKU SPPD`, berurutan

| Sel | Jenis | Isi (mentah dari XML) |
|---|---|---|
| `A1` | teks | `B U K U   K A S   U M U M   T A H U N A N` |
| `A2` | teks | `TAHUN : 2023` |
| `A3` | teks | `NPSN` |
| `C3` | teks | `:` |
| `A4` | teks | `Nama Sekolah` |
| `C4` | teks | `:` |
| `A5` | teks | `Alamat` |
| `C5` | teks | `:` |
| `A6` | teks | `Kabupaten/Kota` |
| `C6` | teks | `:` |
| `A7` | teks | `Provinsi` |
| `C7` | teks | `:` |
| `A8` | teks | `TANGGAL` |
| `B8` | teks | `KODE KEGIATAN` |
| `C8` | teks | `KODE REKENING` |
| `F8` | teks | `PENERIMAAN` |
| `G8` | teks | `PENGELUARAN` |
| `H8` | teks | `SALDO` |
| `A9` | teks | `12-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B9` | teks | `07.05.06.` |
| `C9` | teks | `5.1.02.04.01.0003` |
| `D9` | teks | `BPU229` |
| `E9` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F9` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G9` | angka | `95000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H9` | angka | `94880000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A10` | teks | `12-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B10` | teks | `07.05.06.` |
| `C10` | teks | `5.1.02.04.01.0003` |
| `D10` | teks | `BPU230` |
| `E10` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F10` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G10` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H10` | angka | `94760000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A11` | teks | `13-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B11` | teks | `07.05.06.` |
| `C11` | teks | `5.1.02.04.01.0003` |
| `D11` | teks | `BPU231` |
| `E11` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F11` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G11` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H11` | angka | `94640000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A12` | teks | `13-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B12` | teks | `07.05.06.` |
| `C12` | teks | `5.1.02.04.01.0003` |
| `D12` | teks | `BPU232` |
| `E12` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F12` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G12` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H12` | angka | `94520000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A13` | teks | `13-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B13` | teks | `04.06.02.` |
| `C13` | teks | `5.1.02.04.01.0003` |
| `D13` | teks | `BPU278` |
| `E13` | teks | `Uang Harian Perjalanan Dinas Jabatan Fungsional Dalam Kota-Jenjang Pelaksana` |
| `F13` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G13` | angka | `150000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H13` | angka | `93080000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A14` | teks | `13-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B14` | teks | `04.06.02.` |
| `C14` | teks | `5.1.02.04.01.0003` |
| `D14` | teks | `BPU279` |
| `E14` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F14` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G14` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H14` | angka | `92990000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A15` | teks | `13-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B15` | teks | `04.06.11.` |
| `C15` | teks | `5.1.02.04.01.0003` |
| `D15` | teks | `BPU290` |
| `E15` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F15` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G15` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H15` | angka | `92870000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A16` | teks | `13-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B16` | teks | `04.06.11.` |
| `C16` | teks | `5.1.02.04.01.0003` |
| `D16` | teks | `BPU291` |
| `E16` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F16` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G16` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H16` | angka | `92770000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A17` | teks | `14-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B17` | teks | `04.06.07.` |
| `C17` | teks | `5.1.02.04.01.0003` |
| `D17` | teks | `BPU288` |
| `E17` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F17` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G17` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H17` | angka | `83803000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A18` | teks | `14-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B18` | teks | `04.06.07.` |
| `C18` | teks | `5.1.02.04.01.0003` |
| `D18` | teks | `BPU289` |
| `E18` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F18` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G18` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H18` | angka | `83703000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A19` | teks | `15-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B19` | teks | `06.05.14.` |
| `C19` | teks | `5.1.02.04.01.0003` |
| `D19` | teks | `BPU300` |
| `E19` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F19` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G19` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H19` | angka | `81122000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A20` | teks | `15-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B20` | teks | `06.05.14.` |
| `C20` | teks | `5.1.02.04.01.0003` |
| `D20` | teks | `BPU301` |
| `E20` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F20` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G20` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H20` | angka | `81022000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A21` | teks | `16-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B21` | teks | `04.06.06.` |
| `C21` | teks | `5.1.02.04.01.0003` |
| `D21` | teks | `BPU286` |
| `E21` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F21` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G21` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H21` | angka | `76620000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A22` | teks | `16-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B22` | teks | `04.06.13.` |
| `C22` | teks | `5.1.02.04.01.0003` |
| `D22` | teks | `BPU294` |
| `E22` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F22` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G22` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H22` | angka | `76500000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A23` | teks | `16-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B23` | teks | `04.06.14.` |
| `C23` | teks | `5.1.02.04.01.0003` |
| `D23` | teks | `BPU295` |
| `E23` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F23` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G23` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H23` | angka | `76380000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A24` | teks | `16-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B24` | teks | `04.06.14.` |
| `C24` | teks | `5.1.02.04.01.0003` |
| `D24` | teks | `BPU296` |
| `E24` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F24` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G24` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H24` | angka | `76280000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A25` | teks | `19-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B25` | teks | `06.05.14.` |
| `C25` | teks | `5.1.02.04.01.0003` |
| `D25` | teks | `BPU302` |
| `E25` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F25` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G25` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H25` | angka | `74710500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A26` | teks | `19-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B26` | teks | `06.05.14.` |
| `C26` | teks | `5.1.02.04.01.0003` |
| `D26` | teks | `BPU303` |
| `E26` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F26` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G26` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H26` | angka | `74610500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A27` | teks | `20-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B27` | teks | `04.06.02.` |
| `C27` | teks | `5.1.02.04.01.0003` |
| `D27` | teks | `BPU280` |
| `E27` | teks | `Uang Harian Perjalanan Dinas Jabatan Fungsional Dalam Kota-Jenjang Pelaksana` |
| `F27` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G27` | angka | `150000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H27` | angka | `73730500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A28` | teks | `20-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B28` | teks | `04.06.02.` |
| `C28` | teks | `5.1.02.04.01.0003` |
| `D28` | teks | `BPU281` |
| `E28` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F28` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G28` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H28` | angka | `73640500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A29` | teks | `20-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B29` | teks | `04.06.11.` |
| `C29` | teks | `5.1.02.04.01.0003` |
| `D29` | teks | `BPU292` |
| `E29` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F29` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G29` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H29` | angka | `73520500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A30` | teks | `20-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B30` | teks | `04.06.11.` |
| `C30` | teks | `5.1.02.04.01.0003` |
| `D30` | teks | `BPU293` |
| `E30` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F30` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G30` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H30` | angka | `73420500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A31` | teks | `20-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B31` | teks | `04.06.14.` |
| `C31` | teks | `5.1.02.04.01.0003` |
| `D31` | teks | `BPU297` |
| `E31` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F31` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G31` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H31` | angka | `73300500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A32` | teks | `20-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B32` | teks | `04.06.14.` |
| `C32` | teks | `5.1.02.04.01.0003` |
| `D32` | teks | `BPU298` |
| `E32` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F32` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G32` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H32` | angka | `73200500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A33` | teks | `22-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B33` | teks | `06.05.14.` |
| `C33` | teks | `5.1.02.04.01.0003` |
| `D33` | teks | `BPU304` |
| `E33` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F33` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G33` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H33` | angka | `71484500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A34` | teks | `27-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B34` | teks | `04.06.02.` |
| `C34` | teks | `5.1.02.04.01.0003` |
| `D34` | teks | `BPU282` |
| `E34` | teks | `Uang Harian Perjalanan Dinas Jabatan Fungsional Dalam Kota-Jenjang Pelaksana` |
| `F34` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G34` | angka | `150000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H34` | angka | `70334500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A35` | teks | `27-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B35` | teks | `04.06.02.` |
| `C35` | teks | `5.1.02.04.01.0003` |
| `D35` | teks | `BPU283` |
| `E35` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F35` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G35` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H35` | angka | `70244500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A36` | teks | `29-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B36` | teks | `04.06.06.` |
| `C36` | teks | `5.1.02.04.01.0003` |
| `D36` | teks | `BPU287` |
| `E36` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F36` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G36` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H36` | angka | `70053500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A37` | teks | `29-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B37` | teks | `06.05.14.` |
| `C37` | teks | `5.1.02.04.01.0003` |
| `D37` | teks | `BPU305` |
| `E37` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F37` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G37` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H37` | angka | `69953500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A38` | teks | `29-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B38` | teks | `06.05.14.` |
| `C38` | teks | `5.1.02.04.01.0003` |
| `D38` | teks | `BPU306` |
| `E38` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F38` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G38` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H38` | angka | `69833500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A39` | teks | `29-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B39` | teks | `06.05.14.` |
| `C39` | teks | `5.1.02.04.01.0003` |
| `D39` | teks | `BPU307` |
| `E39` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F39` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G39` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H39` | angka | `69733500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A40` | teks | `30-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B40` | teks | `04.06.41.` |
| `C40` | teks | `5.1.02.04.01.0003` |
| `D40` | teks | `BPU299` |
| `E40` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F40` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G40` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H40` | angka | `69613500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A41` | teks | `31-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B41` | teks | `04.06.02.` |
| `C41` | teks | `5.1.02.04.01.0003` |
| `D41` | teks | `BPU284` |
| `E41` | teks | `Uang Harian Perjalanan Dinas Jabatan Fungsional Dalam Kota-Jenjang Pelaksana` |
| `F41` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G41` | angka | `150000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H41` | angka | `63897000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A42` | teks | `31-08-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B42` | teks | `04.06.02.` |
| `C42` | teks | `5.1.02.04.01.0003` |
| `D42` | teks | `BPU285` |
| `E42` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F42` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G42` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H42` | angka | `63807000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A43` | teks | `02-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B43` | teks | `07.05.06.` |
| `C43` | teks | `5.1.02.04.01.0003` |
| `D43` | teks | `BPU325` |
| `E43` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F43` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G43` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H43` | angka | `61450000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A44` | teks | `02-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B44` | teks | `07.05.06.` |
| `C44` | teks | `5.1.02.04.01.0003` |
| `D44` | teks | `BPU326` |
| `E44` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F44` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G44` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H44` | angka | `61330000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A45` | teks | `09-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B45` | teks | `06.05.14.` |
| `C45` | teks | `5.1.02.04.01.0003` |
| `D45` | teks | `BPU333` |
| `E45` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F45` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G45` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H45` | angka | `54318000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A46` | teks | `12-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B46` | teks | `06.05.14.` |
| `C46` | teks | `5.1.02.04.01.0003` |
| `D46` | teks | `BPU334` |
| `E46` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F46` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G46` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H46` | angka | `54218000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A47` | teks | `16-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B47` | teks | `04.06.02.` |
| `C47` | teks | `5.1.02.04.01.0003` |
| `D47` | teks | `BPU331` |
| `E47` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F47` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G47` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H47` | angka | `54128000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A48` | teks | `18-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B48` | teks | `04.06.02.` |
| `C48` | teks | `5.1.02.04.01.0003` |
| `D48` | teks | `BPU332` |
| `E48` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F48` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G48` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H48` | angka | `54038000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A49` | teks | `20-09-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B49` | teks | `06.05.14.` |
| `C49` | teks | `5.1.02.04.01.0003` |
| `D49` | teks | `BPU335` |
| `E49` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F49` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G49` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H49` | angka | `53938000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A50` | teks | `01-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B50` | teks | `07.05.06.` |
| `C50` | teks | `5.1.02.04.01.0003` |
| `D50` | teks | `BPU350` |
| `E50` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F50` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G50` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H50` | angka | `49180000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A51` | teks | `01-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B51` | teks | `07.05.06.` |
| `C51` | teks | `5.1.02.04.01.0003` |
| `D51` | teks | `BPU351` |
| `E51` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F51` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G51` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H51` | angka | `49060000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A52` | teks | `09-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B52` | teks | `04.06.02.` |
| `C52` | teks | `5.1.02.04.01.0003` |
| `D52` | teks | `BPU368` |
| `E52` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F52` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G52` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H52` | angka | `37431000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A53` | teks | `09-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B53` | teks | `04.06.02.` |
| `C53` | teks | `5.1.02.04.01.0003` |
| `D53` | teks | `BPU369` |
| `E53` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F53` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G53` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H53` | angka | `37341000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A54` | teks | `10-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B54` | teks | `06.05.14.` |
| `C54` | teks | `5.1.02.04.01.0003` |
| `D54` | teks | `BPU370` |
| `E54` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F54` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G54` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H54` | angka | `37241000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A55` | teks | `14-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B55` | teks | `06.05.14.` |
| `C55` | teks | `5.1.02.04.01.0003` |
| `D55` | teks | `BPU371` |
| `E55` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F55` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G55` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H55` | angka | `37141000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A56` | teks | `17-10-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B56` | teks | `06.05.14.` |
| `C56` | teks | `5.1.02.04.01.0003` |
| `D56` | teks | `BPU372` |
| `E56` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F56` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G56` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H56` | angka | `37041000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A57` | teks | `08-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B57` | teks | `07.05.06.` |
| `C57` | teks | `5.1.02.04.01.0003` |
| `D57` | teks | `BPU373` |
| `E57` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F57` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G57` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H57` | angka | `36921000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A58` | teks | `08-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B58` | teks | `07.05.06.` |
| `C58` | teks | `5.1.02.04.01.0003` |
| `D58` | teks | `BPU374` |
| `E58` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F58` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G58` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H58` | angka | `36801000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A59` | teks | `11-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B59` | teks | `06.05.14.` |
| `C59` | teks | `5.1.02.04.01.0003` |
| `D59` | teks | `BPU401` |
| `E59` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F59` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G59` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H59` | angka | `28402000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A60` | teks | `14-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B60` | teks | `04.06.02.` |
| `C60` | teks | `5.1.02.04.01.0003` |
| `D60` | teks | `BPU398` |
| `E60` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F60` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G60` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H60` | angka | `22412000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A61` | teks | `15-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B61` | teks | `04.06.02.` |
| `C61` | teks | `5.1.02.04.01.0003` |
| `D61` | teks | `BPU399` |
| `E61` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F61` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G61` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H61` | angka | `17453500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A62` | teks | `16-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B62` | teks | `06.05.14.` |
| `C62` | teks | `5.1.02.04.01.0003` |
| `D62` | teks | `BPU400` |
| `E62` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F62` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G62` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H62` | angka | `17353500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A63` | teks | `18-11-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B63` | teks | `06.05.14.` |
| `C63` | teks | `5.1.02.04.01.0003` |
| `D63` | teks | `BPU402` |
| `E63` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F63` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G63` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H63` | angka | `17253500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A64` | teks | `02-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B64` | teks | `07.05.06.` |
| `C64` | teks | `5.1.02.04.01.0003` |
| `D64` | teks | `BPU413` |
| `E64` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F64` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G64` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H64` | angka | `15715000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A65` | teks | `02-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B65` | teks | `07.05.06.` |
| `C65` | teks | `5.1.02.04.01.0003` |
| `D65` | teks | `BPU414` |
| `E65` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F65` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G65` | angka | `120000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H65` | angka | `15595000` â€” numFmt: `#,##0;\(#,##0\)` |
| `A66` | teks | `06-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B66` | teks | `06.05.14.` |
| `C66` | teks | `5.1.02.04.01.0003` |
| `D66` | teks | `BPU423` |
| `E66` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F66` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G66` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H66` | angka | `10174500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A67` | teks | `10-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B67` | teks | `04.06.02.` |
| `C67` | teks | `5.1.02.04.01.0003` |
| `D67` | teks | `BPU428` |
| `E67` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F67` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G67` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H67` | angka | `9054500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A68` | teks | `10-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B68` | teks | `04.06.02.` |
| `C68` | teks | `5.1.02.04.01.0003` |
| `D68` | teks | `BPU429` |
| `E68` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non Eselon` |
| `F68` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G68` | angka | `90000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H68` | angka | `8964500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A69` | teks | `13-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B69` | teks | `06.05.14.` |
| `C69` | teks | `5.1.02.04.01.0003` |
| `D69` | teks | `BPU424` |
| `E69` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F69` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G69` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H69` | angka | `7625500` â€” numFmt: `#,##0;\(#,##0\)` |
| `A70` | teks | `20-12-2024` â€” numFmt: `[$-421]dd\ mmmm\ yyyy;@` |
| `B70` | teks | `06.05.14.` |
| `C70` | teks | `5.1.02.04.01.0003` |
| `D70` | teks | `BPU425` |
| `E70` | teks | `Uang Harian Perjalanan Dinas Dalam Kota antar kecamatan-Non ASN` |
| `F70` | angka | `0` â€” numFmt: `#,##0;\(#,##0\)` |
| `G70` | angka | `100000` â€” numFmt: `#,##0;\(#,##0\)` |
| `H70` | angka | `817000` â€” numFmt: `#,##0;\(#,##0\)` |

---

## 10. Semua rumus yang menyebut lembar lain (cross-sheet)

**Jumlah sel rumus yang menyebut lembar lain secara eksplisit: 650 sel.**

| Lembar asal | Menyebut lembar | Jumlah sel |
|---|---|---|
| `Data sppd` | `BKU SPPD` | **216** |
| `Daftar Penerima SPPD` | `Menu` | **1** |
| `Daftar Penerima SPPD` | `"NIP. "&Menu` | **1** |
| `Data Daftar Penerima` | `Data sppd` | **432** |

Rincian pola per kolom:

| Lembar | Kolom sel | Baris | Pola rumus | Jumlah |
|---|---|---|---|---|
| `Data sppd` | C | undefinedâ€“undefined | `='BKU SPPD'!A#` | 54 |
| `Data sppd` | N | undefinedâ€“undefined | `='BKU SPPD'!B#` | 54 |
| `Data sppd` | O | undefinedâ€“undefined | `='BKU SPPD'!D#` | 54 |
| `Data sppd` | P | undefinedâ€“undefined | `='BKU SPPD'!G#` | 54 |
| `Daftar Penerima SPPD` | I | undefinedâ€“undefined | `=Menu!I#` | 1 |
| `Daftar Penerima SPPD` | I | undefinedâ€“undefined | `="NIP. "&Menu!I#` | 1 |
| `Data Daftar Penerima` | C | undefinedâ€“undefined | `='Data sppd'!G#` | 54 |
| `Data Daftar Penerima` | D | undefinedâ€“undefined | `='Data sppd'!D#` | 54 |
| `Data Daftar Penerima` | E | undefinedâ€“undefined | `='Data sppd'!C#` | 54 |
| `Data Daftar Penerima` | F | undefinedâ€“undefined | `='Data sppd'!O#` | 54 |
| `Data Daftar Penerima` | G | undefinedâ€“undefined | `='Data sppd'!F#` | 54 |
| `Data Daftar Penerima` | H | undefinedâ€“undefined | `='Data sppd'!P#` | 54 |
| `Data Daftar Penerima` | I | undefinedâ€“undefined | `='Data sppd'!M#` | 54 |
| `Data Daftar Penerima` | J | undefinedâ€“undefined | `='Data sppd'!B#` | 54 |

Catatan: rumus yang hanya memakai **tabel terstruktur** (`Table2[...]`, `Table3[]`) atau **named range** (`data1`, `data2`, `nsekolah`, …) **tidak dihitung** sebagai cross-sheet oleh alat ini, karena teks rumusnya tidak memuat nama lembar — meskipun secara data mereka mengambil dari lembar lain (`Table2`/`Table3` ada di `Data sppd`, named range ada di `Menu`/`Data Daftar Penerima`). Lihat bagian 5, 6c, 7b, dan 8b untuk jalur data itu.

Daftar lengkap 650 rumus (satu baris per sel, verbatim dari `<f>`):

Daftar lengkapnya ada di **Lampiran B** di bawah (650 baris, satu baris per sel). Rumus verbatimnya juga tersalin di Lampiran B.

---

## 11. Bukti: jumlah sel berrumus per lembar

| # | Lembar | Sel berrumus | Sel bernilai biasa | Sel berisi total | Sel bergaya tapi kosong |
|---|---|---|---|---|---|
| 1 | `Menu` | **0** | 47 | 47 | 573 |
| 2 | `Data sppd` | **594** | 572 | 1166 | 644 |
| 3 | `BKU SPPD` | **0** | 514 | 514 | 293 |
| 4 | `Cetak SPPD` | **61** | 103 | 164 | 4164 |
| 5 | `Daftar Penerima SPPD` | **61** | 32 | 93 | 203 |
| 6 | `Data Daftar Penerima` | **432** | 64 | 496 | 8432 |
| | **TOTAL** | **1148** | **1332** | **2480** | â€” |

| Lembar | Sel rumus biasa (`<f>` berisi) | Sel rumus bersama (`t="shared"`) |
|---|---|---|
| `Menu` | 0 | 0 |
| `Data sppd` | 594 | 0 |
| `BKU SPPD` | 0 | 0 |
| `Cetak SPPD` | 61 | 0 |
| `Daftar Penerima SPPD` | 61 | 0 |
| `Data Daftar Penerima` | 432 | 0 |

Catatan: 113 sel di seluruh berkas memakai bentuk **rumus bersama** (`<f t="shared" si="n">`) â€” 108 di `Data sppd` dan 5 di `Daftar Penerima SPPD`. Sel anak rumus bersama hanya menyimpan `si` tanpa teks rumus; teks lengkapnya ada di sel induk yang tercatat pada atribut `ref` (mis. `Data sppd!G6` dengan `ref="G6:G36"`, `Daftar Penerima SPPD!A14` dengan `ref="A14:A15"`).

---

## 12. Bukti: salinan mentah rumus terpenting (verbatim)

Diambil apa adanya dari elemen `<f>` di XML lembar (karakter `<`/`>`/`"` sudah di-unescape dari entitas XML). Tanda `=>` di dalam komentar blok bukan bagian rumus.

**Cetak SPPD!A4 â€” kepala surat PEMERINTAH DAERAH**

```
A4!A4  =>  ==UPPER("PEMERINTAH DAERAH "&kabupaten&" "&kab)
```

**Cetak SPPD!A5 â€” DINAS**

```
A5!A5  =>  ==UPPER(dinas)
```

**Cetak SPPD!A6 â€” SATUAN PENDIDIKAN FORMAL**

```
A6!A6  =>  ==UPPER(upt)
```

**Cetak SPPD!A7 â€” nama sekolah**

```
A7!A7  =>  ==UPPER(nsekolah)
```

**Cetak SPPD!F10 â€” ambil Nomor Surat dari tabel Table2 (Data sppd)**

```
F10!F10  =>  ==VLOOKUP($W$1,Table2[],2,0)
```

**Cetak SPPD!O26 â€” tanggal berangkat**

```
O26!O26  =>  ==VLOOKUP($W$1,Table2[],9,0)
```

**Cetak SPPD!O27 â€” tanggal harus kembali**

```
O27!O27  =>  ==VLOOKUP($W$1,Table2[],10,0)
```

**Cetak SPPD!N25 â€” LAMA PERJALANAN (hari)**

```
N25!N25  =>  =="a. "&O27-O26+1
```

**Cetak SPPD!U34 â€” tanggal surat (format Indonesia)**

```
U34!U34  =>  ==": "&TEXT(VLOOKUP($W$1,Table2[],3,0),"dd mmmm yyyy")
```

**Cetak SPPD!A72 â€” nomor SURAT TUGAS**

```
A72!A72  =>  =="NOMOR : "&F10
```

**Cetak SPPD!K78 â€” NIP petugas**

```
K78!K78  =>  ==VLOOKUP($W$1,Table2[],13,0)
```

**Data sppd!E5 â€” VLOOKUP ke tabel pegawai (Table3 di Data sppd)**

```
E5!E5  =>  ==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")
```

**Data sppd!G5 â€” VLOOKUP kode kegiatan ke blok AA:AB**

```
G5!G5  =>  ==VLOOKUP(N5,$AA$5:$AB$373,2,0)
```

**Data sppd!C5 â€” tarik tanggal dari lembar BKU SPPD (cross-sheet)**

```
C5!C5  =>  =='BKU SPPD'!A9
```

**Data Daftar Penerima!C8 â€” tarik dari lembar Data sppd (cross-sheet)**

```
C8!C8  =>  =='Data sppd'!G5
```

**Daftar Penerima SPPD!B12 â€” INDEX/SMALL/IF kunci daftar penerima**

```
B12!B12  =>  ==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(D1)),3),"")
```

**Daftar Penerima SPPD!G12 â€” ambil harga satuan**

```
G12!G12  =>  ==IFERROR(INDEX(data1,SMALL(IF(data2=$G$1,ROW(data2)),ROW(I1)),7),"")
```

**Daftar Penerima SPPD!A12 â€” penomoran otomatis**

```
A12!A12  =>  ==IF(B12="","",1)
```

**Daftar Penerima SPPD!I16 â€” baris JUMLAH (rentang hanya I12)**

```
I16!I16  =>  ==SUM(I12:I12)	[cached=0] SHARED si=3 ref=I16
```

**Daftar Penerima SPPD!I25 â€” NIP bendahara, cross-sheet ke Menu**

```
I25!I25  =>  =="NIP. "&Menu!I21
```

---

## 13. Bagian yang TIDAK TERBACA

| Bagian | Status | Sebab |
|---|---|---|
| `xl/vbaProject.bin` (31.744 byte) | **TIDAK TERBACA** | Berisi kode makro VBA dalam kontainer OLE/binary terkompresi, bukan XML. Tidak ada API pembaca VBA yang tersedia, dan sesuai instruksi bagian ini tidak dicoba dibaca. **Seluruh logika makro di balik tombol-tombol lembar tidak dapat dilaporkan.** |
| `xl/printerSettings/printerSettings1.bin` â€¦ `printerSettings5.bin` (\+-8 KB masing-masing) | **TIDAK TERBACA** | Binary `.bin` (struktur DEVMODE printer), bukan XML. Hanya keberadaan dan relasinya yang bisa dipastikan (`sheet1`â†’printerSettings1, `sheet2`â†’printerSettings2, `sheet4`â†’printerSettings3, `sheet5`â†’printerSettings4, `sheet6`â†’printerSettings5). |
| `xl/media/image1.jpeg`, `image2.jpeg`, `image3.jpeg` (37.496 / 51.263 / 26.085 byte) | **TIDAK TERBACA (isi gambar)** | Berkas gambar biner. Hanya ukuran dan keberadaannya yang dilaporkan; isi visualnya tidak ditafsirkan. |
| `xl/metadata.xml`, `xl/calcChain.xml`, `xl/theme/theme1.xml`, `xl/styles.xml` | Terbaca sebagian | File XML berhasil diekstrak dan ada, tetapi tidak dibedah isinya secara rinci karena di luar cakupan permintaan. `xl/calcChain.xml` mengonfirmasi rantai hitung untuk `i="6"` (Daftar Penerima SPPD) dan `i="7"` (Data Daftar Penerima); `xl/styles.xml` dipakai untuk membaca `numFmt` tiap sel. |

**Tidak ada sel** yang gagal dibaca: seluruh 6 lembar berhasil di-parse, dan semua nilai teks berhasil diselesaikan lewat `xl/sharedStrings.xml` (622 entri, tanpa indeks menggantung). Tidak ada sel yang ditandai `TIDAK TERBACA` pada listing sel.

Catatan tambahan: sel gabungan melaporkan teks hanya pada sel kiri-atas; sel lain di dalam rentang gabungan tidak berisi apa pun di XML (karena itu jumlah "sel berisi" jauh lebih kecil daripada jumlah "sel bergaya").

---

## Lampiran A — Sel berisi & berrumus lembar `Data sppd` (mentah dari XML)

Lembar lain sudah dilisting penuh di bagian 4a, 6e, 7e, 8d, dan 9d di atas.

### `Data sppd` â€” 1.166 sel berisi, 594 di antaranya rumus

| Sel | Jenis | Isi (mentah dari XML) |
|---|---|---|
| `AA3` | teks | `Referensi Kode SD - Manajemen Aplikasi RKAS` |
| `A4` | teks | `No` |
| `B4` | teks | `Nomor Surat` |
| `C4` | teks | `Tanggal Buat` |
| `D4` | teks | `Pegawai yang diperintah` |
| `E4` | teks | `Pangkat golongan` |
| `F4` | teks | `Jabatan` |
| `G4` | teks | `Maksud perjalanan dinas` |
| `H4` | teks | `Tempat tujuan` |
| `I4` | teks | `Tanggal berangkat` |
| `J4` | teks | `Tanggal Kembali` |
| `K4` | teks | `Waktu` |
| `L4` | teks | `Hari` |
| `M4` | teks | `NIP` |
| `N4` | teks | `Kode Kegiatan` |
| `O4` | teks | `No Bukti` |
| `P4` | teks | `Kolom1` |
| `Q4` | teks | `Kolom2` |
| `S4` | teks | `Nama` |
| `T4` | teks | `NIP` |
| `U4` | teks | `Golongan` |
| `V4` | teks | `Jabatan` |
| `AA4` | teks | `Kode Kegiatan` |
| `AB4` | teks | `Uraian` |
| `A5` | angka | `1` |
| `B5` | teks | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `C5` | rumus | `=='BKU SPPD'!A9` â€” hasil tersimpan: `12-08-2024` |
| `D5` | teks | `DYAN NUR GUNAWAN, S.Pd` |
| `E5` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `Penata Muda Tk. I, III/b` |
| `F5` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Kepala Sekolah` |
| `G5` | rumus | `==VLOOKUP(N5,$AA$5:$AB$373,2,0)` â€” hasil tersimpan: `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `H5` | teks | `BJB` |
| `I5` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `12-08-2024` |
| `J5` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `12-08-2024` |
| `K5` | teks | `09.00 s/d Selesai` |
| `L5` | rumus | `==TEXT(C5,"dddd")` â€” hasil tersimpan: `Senin` |
| `M5` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19841026 201410 1 002` |
| `N5` | rumus | `=='BKU SPPD'!B9` â€” hasil tersimpan: `07.05.06.` |
| `O5` | rumus | `=='BKU SPPD'!D9` â€” hasil tersimpan: `BPU229` |
| `P5` | rumus | `=='BKU SPPD'!G9` â€” hasil tersimpan: `95000` |
| `Q5` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S5` | teks | `DYAN NUR GUNAWAN, S.Pd` |
| `T5` | teks | `19841026 201410 1 002` |
| `U5` | teks | `Penata Muda Tk. I, III/b` |
| `V5` | teks | `Kepala Sekolah` |
| `X5` | teks | `Pembina Utama Muda, IV/c` |
| `AA5` | teks | `02.` |
| `AB5` | teks | `Pengembangan Standar Isi` |
| `A6` | angka | `2` |
| `B6` | teks | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `C6` | rumus | `=='BKU SPPD'!A10` â€” hasil tersimpan: `12-08-2024` |
| `D6` | teks | `KOKOM  KOMALASARI, S.Pd.I` |
| `E6` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `PPPK` |
| `F6` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Bendahara BOS` |
| `G6` | rumus | `==VLOOKUP(N6,$AA$5:$AB$373,2,0)	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=0 ref=G6:G36` |
| `H6` | teks | `BJB` |
| `I6` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `12-08-2024` |
| `J6` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `12-08-2024` |
| `K6` | teks | `09.00 s/d Selesai` |
| `L6` | rumus | `==TEXT(C6,"dddd")	[cached=Senin] SHARED si=1 ref=L6:L36` |
| `M6` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19850405 202321 2 013` |
| `N6` | rumus | `=='BKU SPPD'!B10` â€” hasil tersimpan: `07.05.06.` |
| `O6` | rumus | `=='BKU SPPD'!D10` â€” hasil tersimpan: `BPU230` |
| `P6` | rumus | `=='BKU SPPD'!G10` â€” hasil tersimpan: `120000` |
| `Q6` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S6` | teks | `ENCAR NURHAYATI,S.Pd` |
| `T6` | teks | `19691215 200801 2 007` |
| `U6` | teks | `Penata Tk. I, III/d` |
| `V6` | teks | `Guru Kelas` |
| `X6` | teks | `Pembina Tk. I, IV/b` |
| `AA6` | teks | `02.02.` |
| `AB6` | teks | `Pengembangan Perpustakaan` |
| `A7` | angka | `3` |
| `B7` | teks | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `C7` | rumus | `=='BKU SPPD'!A11` â€” hasil tersimpan: `13-08-2024` |
| `D7` | teks | `DYAN NUR GUNAWAN, S.Pd` |
| `E7` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `Penata Muda Tk. I, III/b` |
| `F7` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Kepala Sekolah` |
| `G7` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=0 ref=` |
| `H7` | teks | `BJB` |
| `I7` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `J7` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `K7` | teks | `13.00 s/d Selesai` |
| `L7` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M7` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19841026 201410 1 002` |
| `N7` | rumus | `=='BKU SPPD'!B11` â€” hasil tersimpan: `07.05.06.` |
| `O7` | rumus | `=='BKU SPPD'!D11` â€” hasil tersimpan: `BPU231` |
| `P7` | rumus | `=='BKU SPPD'!G11` â€” hasil tersimpan: `120000` |
| `Q7` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S7` | teks | `TUTI CASWATI, S.Pd` |
| `T7` | teks | `19660412 198902 2 002` |
| `U7` | teks | `Pembina, IV/a` |
| `V7` | teks | `Guru Kelas` |
| `X7` | teks | `Pembina, IV/a` |
| `AA7` | teks | `02.02.01.` |
| `AB7` | teks | `Kegiatan pemberdayaan perpustakaan terutama untuk pengembangan minat baca peserta didik` |
| `A8` | angka | `4` |
| `B8` | teks | `KP.06.01 /15-SDN.Sidamekar.Purwadadi` |
| `C8` | rumus | `=='BKU SPPD'!A12` â€” hasil tersimpan: `13-08-2024` |
| `D8` | teks | `HERYANTI, S.Pd` |
| `E8` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F8` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G8` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=0 ref=` |
| `H8` | teks | `BJB` |
| `I8` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `J8` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `K8` | teks | `13.00 s/d Selesai` |
| `L8` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M8` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N8` | rumus | `=='BKU SPPD'!B12` â€” hasil tersimpan: `07.05.06.` |
| `O8` | rumus | `=='BKU SPPD'!D12` â€” hasil tersimpan: `BPU232` |
| `P8` | rumus | `=='BKU SPPD'!G12` â€” hasil tersimpan: `120000` |
| `Q8` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S8` | teks | `RUNENGSIH LIAMARIA,S.Pd` |
| `T8` | teks | `19690615 200701 2 012` |
| `U8` | teks | `Penata Tk. I, III/d` |
| `V8` | teks | `Guru Kelas` |
| `X8` | teks | `Penata Tk. I, III/d` |
| `AA8` | teks | `02.03.` |
| `AB8` | teks | `Pelaksanaan Kegiatan Pembelajaran dan Ekstrakurikuler` |
| `A9` | angka | `5` |
| `B9` | teks | `KP.06.01 /20-SDN.Sidamekar.Purwadadi` |
| `C9` | rumus | `=='BKU SPPD'!A13` â€” hasil tersimpan: `13-08-2024` |
| `D9` | teks | `ENCAR NURHAYATI,S.Pd` |
| `E9` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `Penata Tk. I, III/d` |
| `F9` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru Kelas` |
| `G9` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=0 ref=` |
| `H9` | teks | `SDN Tarunakarya` |
| `I9` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `J9` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `K9` | teks | `08.00 s/d Selesai` |
| `L9` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M9` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19691215 200801 2 007` |
| `N9` | rumus | `=='BKU SPPD'!B13` â€” hasil tersimpan: `04.06.02.` |
| `O9` | rumus | `=='BKU SPPD'!D13` â€” hasil tersimpan: `BPU278` |
| `P9` | rumus | `=='BKU SPPD'!G13` â€” hasil tersimpan: `150000` |
| `Q9` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S9` | teks | `KOKOM KOMALASARI, S.Pd.I` |
| `T9` | teks | `19850405 202321 2 013` |
| `U9` | teks | `PPPK` |
| `V9` | teks | `Guru PAI` |
| `X9` | teks | `Penata, III/c` |
| `AA9` | teks | `02.03.01.` |
| `AB9` | teks | `Penyusunan Kurikulum` |
| `A10` | angka | `6` |
| `B10` | teks | `KP.06.01 /20-SDN.Sidamekar.Purwadadi` |
| `C10` | rumus | `=='BKU SPPD'!A14` â€” hasil tersimpan: `13-08-2024` |
| `D10` | teks | `RUNENGSIH LIAMARIA,S.Pd` |
| `E10` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `Penata Tk. I, III/d` |
| `F10` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru Kelas` |
| `G10` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=0 ref=` |
| `H10` | teks | `SDN Tarunakarya` |
| `I10` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `J10` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `K10` | teks | `08.00 s/d Selesai` |
| `L10` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M10` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19690615 200701 2 012` |
| `N10` | rumus | `=='BKU SPPD'!B14` â€” hasil tersimpan: `04.06.02.` |
| `O10` | rumus | `=='BKU SPPD'!D14` â€” hasil tersimpan: `BPU279` |
| `P10` | rumus | `=='BKU SPPD'!G14` â€” hasil tersimpan: `90000` |
| `Q10` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S10` | teks | `NENENG YAYAH HOLILAH M, S.Pd` |
| `T10` | teks | `19740514 202221 2 006` |
| `U10` | teks | `PPPK` |
| `V10` | teks | `Guru Kelas` |
| `X10` | teks | `Penata Muda Tk. I, III/b` |
| `AA10` | teks | `02.06.` |
| `AB10` | teks | `Pengembangan Profesi Pendidik dan Tenaga Kependidikan` |
| `A11` | angka | `7` |
| `B11` | teks | `KP.06.01 /21-SDN.Sidamekar.Purwadadi` |
| `C11` | rumus | `=='BKU SPPD'!A15` â€” hasil tersimpan: `13-08-2024` |
| `D11` | teks | `FINA NURMALIA, S.Pd` |
| `E11` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F11` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru Kelas` |
| `G11` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran] SHARED si=0 ref=` |
| `H11` | teks | `SDN Pantiwinaya` |
| `I11` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `J11` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `K11` | teks | `08.00 s/d Selesai` |
| `L11` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M11` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `0` |
| `N11` | rumus | `=='BKU SPPD'!B15` â€” hasil tersimpan: `04.06.11.` |
| `O11` | rumus | `=='BKU SPPD'!D15` â€” hasil tersimpan: `BPU290` |
| `P11` | rumus | `=='BKU SPPD'!G15` â€” hasil tersimpan: `120000` |
| `Q11` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S11` | teks | `FINA NURMALIA, S.Pd` |
| `U11` | teks | `-` |
| `V11` | teks | `Guru Kelas` |
| `X11` | teks | `Penata Muda, III/a` |
| `AA11` | teks | `02.06.01.` |
| `AB11` | teks | `Kegiatan diskusi kolaborasi pengembangan RPP dalam Komunitas Belajar (termasuk KKG/MGMP/MGMPS/MGPMPK)` |
| `A12` | angka | `8` |
| `B12` | teks | `KP.06.01 /21-SDN.Sidamekar.Purwadadi` |
| `C12` | rumus | `=='BKU SPPD'!A16` â€” hasil tersimpan: `13-08-2024` |
| `D12` | teks | `HERU SUHADA, S.Pd` |
| `E12` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F12` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru PJOK` |
| `G12` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran] SHARED si=0 ref=` |
| `H12` | teks | `SDN Pantiwinaya` |
| `I12` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `J12` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `13-08-2024` |
| `K12` | teks | `08.00 s/d Selesai` |
| `L12` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M12` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `0` |
| `N12` | rumus | `=='BKU SPPD'!B16` â€” hasil tersimpan: `04.06.11.` |
| `O12` | rumus | `=='BKU SPPD'!D16` â€” hasil tersimpan: `BPU291` |
| `P12` | rumus | `=='BKU SPPD'!G16` â€” hasil tersimpan: `100000` |
| `Q12` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S12` | teks | `HERU SUHADA, S.Pd` |
| `U12` | teks | `-` |
| `V12` | teks | `Guru PJOK` |
| `X12` | teks | `Pengatur Tk. I, II/d` |
| `AA12` | teks | `03.` |
| `AB12` | teks | `Pengembangan Standar Proses` |
| `A13` | angka | `9` |
| `B13` | teks | `KP.06.01 /23-SDN.Sidamekar.Purwadadi` |
| `C13` | rumus | `=='BKU SPPD'!A17` â€” hasil tersimpan: `14-08-2024` |
| `D13` | teks | `FINA NURMALIA, S.Pd` |
| `E13` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F13` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru Kelas` |
| `G13` | rumus | `==	[cached=Pembinaan dan Peningkatan Kompetensi Tenaga Pelaksana Sekolah (Tenaga Ekstrakurikuler, TU, Laboratorium, Perustakaan, dan UKS)] SHARED si=0 ref=` |
| `H13` | teks | `SDN Sidamekar` |
| `I13` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-08-2024` |
| `J13` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-08-2024` |
| `K13` | teks | `13.00 s/d Selesai` |
| `L13` | rumus | `==	[cached=Rabu] SHARED si=1 ref=` |
| `M13` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `0` |
| `N13` | rumus | `=='BKU SPPD'!B17` â€” hasil tersimpan: `04.06.07.` |
| `O13` | rumus | `=='BKU SPPD'!D17` â€” hasil tersimpan: `BPU288` |
| `P13` | rumus | `=='BKU SPPD'!G17` â€” hasil tersimpan: `120000` |
| `Q13` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `X13` | teks | `Pengatur, II/c` |
| `AA13` | teks | `03.01.` |
| `AB13` | teks | `Penerimaan Peserta Didik Baru` |
| `A14` | angka | `10` |
| `B14` | teks | `KP.06.01 /23-SDN.Sidamekar.Purwadadi` |
| `C14` | rumus | `=='BKU SPPD'!A18` â€” hasil tersimpan: `14-08-2024` |
| `D14` | teks | `HERU SUHADA, S.Pd` |
| `E14` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F14` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru PJOK` |
| `G14` | rumus | `==	[cached=Pembinaan dan Peningkatan Kompetensi Tenaga Pelaksana Sekolah (Tenaga Ekstrakurikuler, TU, Laboratorium, Perustakaan, dan UKS)] SHARED si=0 ref=` |
| `H14` | teks | `SDN Sidamekar` |
| `I14` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-08-2024` |
| `J14` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-08-2024` |
| `K14` | teks | `13.00 s/d Selesai` |
| `L14` | rumus | `==	[cached=Rabu] SHARED si=1 ref=` |
| `M14` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `0` |
| `N14` | rumus | `=='BKU SPPD'!B18` â€” hasil tersimpan: `04.06.07.` |
| `O14` | rumus | `=='BKU SPPD'!D18` â€” hasil tersimpan: `BPU289` |
| `P14` | rumus | `=='BKU SPPD'!G18` â€” hasil tersimpan: `100000` |
| `Q14` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `S14` | teks | `KOKOM  KOMALASARI, S.Pd.I` |
| `T14` | teks | `19850405 202321 2 013` |
| `U14` | teks | `PPPK` |
| `V14` | teks | `Bendahara BOS` |
| `X14` | teks | `Pengatur Muda Tk. I, II/b` |
| `AA14` | teks | `03.01.01.` |
| `AB14` | teks | `Pelaksanaan Pendaftaran Peserta Didik Baru (PPDB)` |
| `A15` | angka | `11` |
| `B15` | teks | `KP.06.01 /25-SDN.Sidamekar.Purwadadi` |
| `C15` | rumus | `=='BKU SPPD'!A19` â€” hasil tersimpan: `15-08-2024` |
| `D15` | teks | `NENENG YAYAH HOLILAH M, S.Pd` |
| `E15` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `PPPK` |
| `F15` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru Kelas` |
| `G15` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `H15` | teks | `SDN Pantiwinaya` |
| `I15` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `15-08-2024` |
| `J15` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `15-08-2024` |
| `K15` | teks | `08.00 s/d Selesai` |
| `L15` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M15` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19740514 202221 2 006` |
| `N15` | rumus | `=='BKU SPPD'!B19` â€” hasil tersimpan: `06.05.14.` |
| `O15` | rumus | `=='BKU SPPD'!D19` â€” hasil tersimpan: `BPU300` |
| `P15` | rumus | `=='BKU SPPD'!G19` â€” hasil tersimpan: `120000` |
| `Q15` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `X15` | teks | `PPPK` |
| `AA15` | teks | `03.01.02.` |
| `AB15` | teks | `Pendataan ulang bagi Peserta Didik lama` |
| `A16` | angka | `12` |
| `B16` | teks | `KP.06.01 /25-SDN.Sidamekar.Purwadadi` |
| `C16` | rumus | `=='BKU SPPD'!A20` â€” hasil tersimpan: `15-08-2024` |
| `D16` | teks | `TUTI CASWATI, S.Pd` |
| `E16` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `Pembina, IV/a` |
| `F16` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Guru Kelas` |
| `G16` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `H16` | teks | `SDN Pantiwinaya` |
| `I16` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `15-08-2024` |
| `J16` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `15-08-2024` |
| `K16` | teks | `08.00 s/d Selesai` |
| `L16` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M16` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19660412 198902 2 002` |
| `N16` | rumus | `=='BKU SPPD'!B20` â€” hasil tersimpan: `06.05.14.` |
| `O16` | rumus | `=='BKU SPPD'!D20` â€” hasil tersimpan: `BPU301` |
| `P16` | rumus | `=='BKU SPPD'!G20` â€” hasil tersimpan: `100000` |
| `Q16` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `X16` | teks | `-` |
| `AA16` | teks | `03.01.03.` |
| `AB16` | teks | `Pelaksanaan kegiatan orientasi siswa baru yang bersifat akademik dan pengenalan lingkungan tanpa kekerasan` |
| `A17` | angka | `13` |
| `B17` | teks | `KP.06.01 /27-SDN.Sidamekar.Purwadadi` |
| `C17` | rumus | `=='BKU SPPD'!A21` â€” hasil tersimpan: `16-08-2024` |
| `D17` | teks | `DYAN NUR GUNAWAN, S.Pd` |
| `E17` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `Penata Muda Tk. I, III/b` |
| `F17` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Kepala Sekolah` |
| `G17` | rumus | `==	[cached=Peningkatan Kompetensi Kepala Sekolah] SHARED si=0 ref=` |
| `H17` | teks | `BJB` |
| `I17` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `J17` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `K17` | teks | `09.00 s/d Selesai` |
| `L17` | rumus | `==	[cached=Jumat] SHARED si=1 ref=` |
| `M17` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19841026 201410 1 002` |
| `N17` | rumus | `=='BKU SPPD'!B21` â€” hasil tersimpan: `04.06.06.` |
| `O17` | rumus | `=='BKU SPPD'!D21` â€” hasil tersimpan: `BPU286` |
| `P17` | rumus | `=='BKU SPPD'!G21` â€” hasil tersimpan: `120000` |
| `Q17` | angka | `1` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `AA17` | teks | `03.02.` |
| `AB17` | teks | `Pengembangan Perpustakaan` |
| `A18` | angka | `14` |
| `B18` | teks | `KP.06.01 /29-SDN.Sidamekar.Purwadadi` |
| `C18` | rumus | `=='BKU SPPD'!A22` â€” hasil tersimpan: `16-08-2024` |
| `D18` | teks | `KOKOM  KOMALASARI, S.Pd.I` |
| `E18` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `PPPK` |
| `F18` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `Bendahara BOS` |
| `G18` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk memperkuat numerasi] SHARED si=0 ref=` |
| `H18` | teks | `BJB` |
| `I18` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `J18` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `K18` | teks | `09.00 s/d Selesai` |
| `L18` | rumus | `==	[cached=Jumat] SHARED si=1 ref=` |
| `M18` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `19850405 202321 2 013` |
| `N18` | rumus | `=='BKU SPPD'!B22` â€” hasil tersimpan: `04.06.13.` |
| `O18` | rumus | `=='BKU SPPD'!D22` â€” hasil tersimpan: `BPU294` |
| `P18` | rumus | `=='BKU SPPD'!G22` â€” hasil tersimpan: `120000` |
| `Q18` | angka | `2` â€” numFmt: `_-* #,##0_-;\-* #,##0_-;_-* "-"??_-;_-@_-` |
| `AA18` | teks | `03.02.01.` |
| `AB18` | teks | `Pelaksanaan kegiatan publikasi berkala sekolah (Majalah Sekolah, Majalah Dinding)` |
| `A19` | angka | `15` |
| `B19` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C19` | rumus | `=='BKU SPPD'!A23` â€” hasil tersimpan: `16-08-2024` |
| `E19` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F19` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G19` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk memperkuat literasi] SHARED si=0 ref=` |
| `I19` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `J19` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `L19` | rumus | `==	[cached=Jumat] SHARED si=1 ref=` |
| `M19` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N19` | rumus | `=='BKU SPPD'!B23` â€” hasil tersimpan: `04.06.14.` |
| `O19` | rumus | `=='BKU SPPD'!D23` â€” hasil tersimpan: `BPU295` |
| `P19` | rumus | `=='BKU SPPD'!G23` â€” hasil tersimpan: `120000` |
| `AA19` | teks | `03.02.02.` |
| `AB19` | teks | `Pembeliaan Buku Lembar Kerja Siswa` |
| `A20` | angka | `16` |
| `B20` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C20` | rumus | `=='BKU SPPD'!A24` â€” hasil tersimpan: `16-08-2024` |
| `E20` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F20` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G20` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk memperkuat literasi] SHARED si=0 ref=` |
| `I20` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `J20` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-08-2024` |
| `L20` | rumus | `==	[cached=Jumat] SHARED si=1 ref=` |
| `M20` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N20` | rumus | `=='BKU SPPD'!B24` â€” hasil tersimpan: `04.06.14.` |
| `O20` | rumus | `=='BKU SPPD'!D24` â€” hasil tersimpan: `BPU296` |
| `P20` | rumus | `=='BKU SPPD'!G24` â€” hasil tersimpan: `100000` |
| `AA20` | teks | `03.02.03.` |
| `AB20` | teks | `Penyediaan atau pembiayaan langganan platform perpustakaan digital` |
| `A21` | angka | `17` |
| `B21` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C21` | rumus | `=='BKU SPPD'!A25` â€” hasil tersimpan: `19-08-2024` |
| `E21` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F21` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G21` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `I21` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `19-08-2024` |
| `J21` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `19-08-2024` |
| `L21` | rumus | `==	[cached=Senin] SHARED si=1 ref=` |
| `M21` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N21` | rumus | `=='BKU SPPD'!B25` â€” hasil tersimpan: `06.05.14.` |
| `O21` | rumus | `=='BKU SPPD'!D25` â€” hasil tersimpan: `BPU302` |
| `P21` | rumus | `=='BKU SPPD'!G25` â€” hasil tersimpan: `120000` |
| `AA21` | teks | `03.03.` |
| `AB21` | teks | `Pelaksanaan Kegiatan Pembelajaran dan Ekstrakurikuler` |
| `A22` | angka | `18` |
| `B22` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C22` | rumus | `=='BKU SPPD'!A26` â€” hasil tersimpan: `19-08-2024` |
| `E22` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F22` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G22` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `I22` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `19-08-2024` |
| `J22` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `19-08-2024` |
| `L22` | rumus | `==	[cached=Senin] SHARED si=1 ref=` |
| `M22` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N22` | rumus | `=='BKU SPPD'!B26` â€” hasil tersimpan: `06.05.14.` |
| `O22` | rumus | `=='BKU SPPD'!D26` â€” hasil tersimpan: `BPU303` |
| `P22` | rumus | `=='BKU SPPD'!G26` â€” hasil tersimpan: `100000` |
| `AA22` | teks | `03.03.01.` |
| `AB22` | teks | `Penyusunan Silabus / Tujuan Pembelajaran` |
| `A23` | angka | `19` |
| `B23` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C23` | rumus | `=='BKU SPPD'!A27` â€” hasil tersimpan: `20-08-2024` |
| `E23` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F23` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G23` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=0 ref=` |
| `I23` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `J23` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `L23` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M23` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N23` | rumus | `=='BKU SPPD'!B27` â€” hasil tersimpan: `04.06.02.` |
| `O23` | rumus | `=='BKU SPPD'!D27` â€” hasil tersimpan: `BPU280` |
| `P23` | rumus | `=='BKU SPPD'!G27` â€” hasil tersimpan: `150000` |
| `AA23` | teks | `03.03.02.` |
| `AB23` | teks | `Pengembangan Kegiatan Literasi dan Numerasi` |
| `A24` | angka | `20` |
| `B24` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C24` | rumus | `=='BKU SPPD'!A28` â€” hasil tersimpan: `20-08-2024` |
| `E24` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F24` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G24` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=0 ref=` |
| `I24` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `J24` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `L24` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M24` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N24` | rumus | `=='BKU SPPD'!B28` â€” hasil tersimpan: `04.06.02.` |
| `O24` | rumus | `=='BKU SPPD'!D28` â€” hasil tersimpan: `BPU281` |
| `P24` | rumus | `=='BKU SPPD'!G28` â€” hasil tersimpan: `90000` |
| `AA24` | teks | `03.03.04.` |
| `AB24` | teks | `Pengembangan pembelajaran berbasis projek (termasuk P5)` |
| `A25` | angka | `21` |
| `B25` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C25` | rumus | `=='BKU SPPD'!A29` â€” hasil tersimpan: `20-08-2024` |
| `E25` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F25` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G25` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran] SHARED si=0 ref=` |
| `I25` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `J25` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `L25` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M25` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N25` | rumus | `=='BKU SPPD'!B29` â€” hasil tersimpan: `04.06.11.` |
| `O25` | rumus | `=='BKU SPPD'!D29` â€” hasil tersimpan: `BPU292` |
| `P25` | rumus | `=='BKU SPPD'!G29` â€” hasil tersimpan: `120000` |
| `AA25` | teks | `03.03.05.` |
| `AB25` | teks | `Penyelenggaraan Perbaikan/Pengayaan (Remedial)` |
| `A26` | angka | `22` |
| `B26` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C26` | rumus | `=='BKU SPPD'!A30` â€” hasil tersimpan: `20-08-2024` |
| `E26` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F26` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G26` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran] SHARED si=0 ref=` |
| `I26` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `J26` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `L26` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M26` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N26` | rumus | `=='BKU SPPD'!B30` â€” hasil tersimpan: `04.06.11.` |
| `O26` | rumus | `=='BKU SPPD'!D30` â€” hasil tersimpan: `BPU293` |
| `P26` | rumus | `=='BKU SPPD'!G30` â€” hasil tersimpan: `100000` |
| `AA26` | teks | `03.03.06.` |
| `AB26` | teks | `Pelaksanaan Ekstrakurikuler Kepramukaan` |
| `A27` | angka | `23` |
| `B27` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C27` | rumus | `=='BKU SPPD'!A31` â€” hasil tersimpan: `20-08-2024` |
| `E27` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F27` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G27` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk memperkuat literasi] SHARED si=0 ref=` |
| `I27` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `J27` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `L27` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M27` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N27` | rumus | `=='BKU SPPD'!B31` â€” hasil tersimpan: `04.06.14.` |
| `O27` | rumus | `=='BKU SPPD'!D31` â€” hasil tersimpan: `BPU297` |
| `P27` | rumus | `=='BKU SPPD'!G31` â€” hasil tersimpan: `120000` |
| `AA27` | teks | `03.03.07.` |
| `AB27` | teks | `Pelaksanaan Kegiatan Ekstrakurikuler (diluar Kepramukaan)` |
| `A28` | angka | `24` |
| `B28` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C28` | rumus | `=='BKU SPPD'!A32` â€” hasil tersimpan: `20-08-2024` |
| `E28` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F28` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G28` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk memperkuat literasi] SHARED si=0 ref=` |
| `I28` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `J28` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-08-2024` |
| `L28` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M28` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N28` | rumus | `=='BKU SPPD'!B32` â€” hasil tersimpan: `04.06.14.` |
| `O28` | rumus | `=='BKU SPPD'!D32` â€” hasil tersimpan: `BPU298` |
| `P28` | rumus | `=='BKU SPPD'!G32` â€” hasil tersimpan: `100000` |
| `AA28` | teks | `03.03.08.` |
| `AB28` | teks | `Program Pembinaan Kesiswaan dan Kepemimpinan Siswa` |
| `A29` | angka | `25` |
| `B29` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C29` | rumus | `=='BKU SPPD'!A33` â€” hasil tersimpan: `22-08-2024` |
| `E29` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F29` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G29` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `I29` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `22-08-2024` |
| `J29` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `22-08-2024` |
| `L29` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M29` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N29` | rumus | `=='BKU SPPD'!B33` â€” hasil tersimpan: `06.05.14.` |
| `O29` | rumus | `=='BKU SPPD'!D33` â€” hasil tersimpan: `BPU304` |
| `P29` | rumus | `=='BKU SPPD'!G33` â€” hasil tersimpan: `120000` |
| `AA29` | teks | `03.03.12.` |
| `AB29` | teks | `Penyelenggaraan: pencegahan penyalahgunaan narkotika, psikotropika, zat adiktif (narkoba), minuman keras, merokok, dan HIV AIDS` |
| `A30` | angka | `26` |
| `B30` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C30` | rumus | `=='BKU SPPD'!A34` â€” hasil tersimpan: `27-08-2024` |
| `E30` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F30` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G30` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=0 ref=` |
| `I30` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `27-08-2024` |
| `J30` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `27-08-2024` |
| `L30` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M30` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N30` | rumus | `=='BKU SPPD'!B34` â€” hasil tersimpan: `04.06.02.` |
| `O30` | rumus | `=='BKU SPPD'!D34` â€” hasil tersimpan: `BPU282` |
| `P30` | rumus | `=='BKU SPPD'!G34` â€” hasil tersimpan: `150000` |
| `AA30` | teks | `03.03.13.` |
| `AB30` | teks | `Konsultasi peningkatan mutu pendidikan (Konsultan & Psikolog)` |
| `A31` | angka | `27` |
| `B31` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C31` | rumus | `=='BKU SPPD'!A35` â€” hasil tersimpan: `27-08-2024` |
| `E31` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F31` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G31` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=0 ref=` |
| `I31` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `27-08-2024` |
| `J31` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `27-08-2024` |
| `L31` | rumus | `==	[cached=Selasa] SHARED si=1 ref=` |
| `M31` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N31` | rumus | `=='BKU SPPD'!B35` â€” hasil tersimpan: `04.06.02.` |
| `O31` | rumus | `=='BKU SPPD'!D35` â€” hasil tersimpan: `BPU283` |
| `P31` | rumus | `=='BKU SPPD'!G35` â€” hasil tersimpan: `90000` |
| `AA31` | teks | `03.03.14.` |
| `AB31` | teks | `Penyelenggaraan Pesantren Kilat dan Kegiatan Keagamaan Sejenis` |
| `A32` | angka | `28` |
| `B32` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C32` | rumus | `=='BKU SPPD'!A36` â€” hasil tersimpan: `29-08-2024` |
| `E32` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F32` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G32` | rumus | `==	[cached=Peningkatan Kompetensi Kepala Sekolah] SHARED si=0 ref=` |
| `I32` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `J32` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `L32` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M32` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N32` | rumus | `=='BKU SPPD'!B36` â€” hasil tersimpan: `04.06.06.` |
| `O32` | rumus | `=='BKU SPPD'!D36` â€” hasil tersimpan: `BPU287` |
| `P32` | rumus | `=='BKU SPPD'!G36` â€” hasil tersimpan: `120000` |
| `AA32` | teks | `03.03.15.` |
| `AB32` | teks | `Pengembangan kegiatan pelibatan orang tua/wali/keluarga di pembelajaran` |
| `A33` | angka | `29` |
| `B33` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C33` | rumus | `=='BKU SPPD'!A37` â€” hasil tersimpan: `29-08-2024` |
| `E33` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F33` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G33` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `I33` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `J33` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `L33` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M33` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N33` | rumus | `=='BKU SPPD'!B37` â€” hasil tersimpan: `06.05.14.` |
| `O33` | rumus | `=='BKU SPPD'!D37` â€” hasil tersimpan: `BPU305` |
| `P33` | rumus | `=='BKU SPPD'!G37` â€” hasil tersimpan: `100000` |
| `AA33` | teks | `03.03.16.` |
| `AB33` | teks | `Penyusunan Pembagian Tugas Guru dan Jadwal Pelajaran` |
| `A34` | angka | `30` |
| `B34` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C34` | rumus | `=='BKU SPPD'!A38` â€” hasil tersimpan: `29-08-2024` |
| `E34` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F34` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G34` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `I34` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `J34` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `L34` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M34` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N34` | rumus | `=='BKU SPPD'!B38` â€” hasil tersimpan: `06.05.14.` |
| `O34` | rumus | `=='BKU SPPD'!D38` â€” hasil tersimpan: `BPU306` |
| `P34` | rumus | `=='BKU SPPD'!G38` â€” hasil tersimpan: `120000` |
| `AA34` | teks | `03.03.18.` |
| `AB34` | teks | `Pengayaan TIK untuk memfasilitasi kegiatan pembelajaran` |
| `A35` | angka | `31` |
| `B35` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C35` | rumus | `=='BKU SPPD'!A39` â€” hasil tersimpan: `29-08-2024` |
| `E35` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F35` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G35` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=0 ref=` |
| `I35` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `J35` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `29-08-2024` |
| `L35` | rumus | `==	[cached=Kamis] SHARED si=1 ref=` |
| `M35` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N35` | rumus | `=='BKU SPPD'!B39` â€” hasil tersimpan: `06.05.14.` |
| `O35` | rumus | `=='BKU SPPD'!D39` â€” hasil tersimpan: `BPU307` |
| `P35` | rumus | `=='BKU SPPD'!G39` â€” hasil tersimpan: `100000` |
| `AA35` | teks | `03.03.19.` |
| `AB35` | teks | `Pelaksanaan Lomba Lomba` |
| `A36` | angka | `32` |
| `B36` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C36` | rumus | `=='BKU SPPD'!A40` â€” hasil tersimpan: `30-08-2024` |
| `E36` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F36` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G36` | rumus | `==	[cached=Peningkatan Kompetensi Guru untuk memahami tentang perundungan, kekerasan, dan kekerasan seksual] SHARED si=0 ref=` |
| `I36` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `30-08-2024` |
| `J36` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `30-08-2024` |
| `L36` | rumus | `==	[cached=Jumat] SHARED si=1 ref=` |
| `M36` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N36` | rumus | `=='BKU SPPD'!B40` â€” hasil tersimpan: `04.06.41.` |
| `O36` | rumus | `=='BKU SPPD'!D40` â€” hasil tersimpan: `BPU299` |
| `P36` | rumus | `=='BKU SPPD'!G40` â€” hasil tersimpan: `120000` |
| `AA36` | teks | `03.03.20.` |
| `AB36` | teks | `Pelaksanaan Program-Program Sekolah Lainnya` |
| `A37` | angka | `33` |
| `B37` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C37` | rumus | `=='BKU SPPD'!A41` â€” hasil tersimpan: `31-08-2024` |
| `E37` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F37` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G37` | rumus | `==VLOOKUP(N37,$AA$5:$AB$373,2,0)	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=G37:G58` |
| `I37` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `31-08-2024` |
| `J37` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `31-08-2024` |
| `L37` | rumus | `==TEXT(C37,"dddd")	[cached=Sabtu] SHARED si=3 ref=L37:L58` |
| `M37` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N37` | rumus | `=='BKU SPPD'!B41` â€” hasil tersimpan: `04.06.02.` |
| `O37` | rumus | `=='BKU SPPD'!D41` â€” hasil tersimpan: `BPU284` |
| `P37` | rumus | `=='BKU SPPD'!G41` â€” hasil tersimpan: `150000` |
| `AA37` | teks | `03.03.21.` |
| `AB37` | teks | `Perayaan Hari Besar Agama, Nasional, dan Daerah` |
| `A38` | angka | `34` |
| `B38` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C38` | rumus | `=='BKU SPPD'!A42` â€” hasil tersimpan: `31-08-2024` |
| `E38` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F38` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G38` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I38` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `31-08-2024` |
| `J38` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `31-08-2024` |
| `L38` | rumus | `==	[cached=Sabtu] SHARED si=3 ref=` |
| `M38` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N38` | rumus | `=='BKU SPPD'!B42` â€” hasil tersimpan: `04.06.02.` |
| `O38` | rumus | `=='BKU SPPD'!D42` â€” hasil tersimpan: `BPU285` |
| `P38` | rumus | `=='BKU SPPD'!G42` â€” hasil tersimpan: `90000` |
| `AA38` | teks | `03.03.22.` |
| `AB38` | teks | `Penyelenggaraan Pembelajaran aktif, kreatif, efektif, dan nyaman` |
| `A39` | angka | `35` |
| `B39` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C39` | rumus | `=='BKU SPPD'!A43` â€” hasil tersimpan: `02-09-2024` |
| `E39` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F39` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G39` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=2 ref=` |
| `I39` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `02-09-2024` |
| `J39` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `02-09-2024` |
| `L39` | rumus | `==	[cached=Senin] SHARED si=3 ref=` |
| `M39` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N39` | rumus | `=='BKU SPPD'!B43` â€” hasil tersimpan: `07.05.06.` |
| `O39` | rumus | `=='BKU SPPD'!D43` â€” hasil tersimpan: `BPU325` |
| `P39` | rumus | `=='BKU SPPD'!G43` â€” hasil tersimpan: `120000` |
| `AA39` | teks | `03.04.` |
| `AB39` | teks | `Pelaksanaan Kegiatan Asesmen/Evaluasi Pembelajaran` |
| `A40` | angka | `36` |
| `B40` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C40` | rumus | `=='BKU SPPD'!A44` â€” hasil tersimpan: `02-09-2024` |
| `E40` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F40` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G40` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=2 ref=` |
| `I40` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `02-09-2024` |
| `J40` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `02-09-2024` |
| `L40` | rumus | `==	[cached=Senin] SHARED si=3 ref=` |
| `M40` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N40` | rumus | `=='BKU SPPD'!B44` â€” hasil tersimpan: `07.05.06.` |
| `O40` | rumus | `=='BKU SPPD'!D44` â€” hasil tersimpan: `BPU326` |
| `P40` | rumus | `=='BKU SPPD'!G44` â€” hasil tersimpan: `120000` |
| `AA40` | teks | `03.04.01.` |
| `AB40` | teks | `Pelaksanaan supervisi pembelajaran semua mapel/guru di sekolah` |
| `A41` | angka | `37` |
| `B41` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C41` | rumus | `=='BKU SPPD'!A45` â€” hasil tersimpan: `09-09-2024` |
| `E41` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F41` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G41` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I41` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `09-09-2024` |
| `J41` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `09-09-2024` |
| `L41` | rumus | `==	[cached=Senin] SHARED si=3 ref=` |
| `M41` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N41` | rumus | `=='BKU SPPD'!B45` â€” hasil tersimpan: `06.05.14.` |
| `O41` | rumus | `=='BKU SPPD'!D45` â€” hasil tersimpan: `BPU333` |
| `P41` | rumus | `=='BKU SPPD'!G45` â€” hasil tersimpan: `100000` |
| `AA41` | teks | `03.04.02.` |
| `AB41` | teks | `Pelaksanaan Evaluasi kegiatan ekstrakurikuler` |
| `A42` | angka | `38` |
| `B42` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C42` | rumus | `=='BKU SPPD'!A46` â€” hasil tersimpan: `12-09-2024` |
| `E42` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F42` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G42` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I42` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `12-09-2024` |
| `J42` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `12-09-2024` |
| `L42` | rumus | `==	[cached=Kamis] SHARED si=3 ref=` |
| `M42` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N42` | rumus | `=='BKU SPPD'!B46` â€” hasil tersimpan: `06.05.14.` |
| `O42` | rumus | `=='BKU SPPD'!D46` â€” hasil tersimpan: `BPU334` |
| `P42` | rumus | `=='BKU SPPD'!G46` â€” hasil tersimpan: `100000` |
| `AA42` | teks | `03.05.` |
| `AB42` | teks | `Pelaksanaan  Administrasi Kegiatan Sekolah` |
| `A43` | angka | `39` |
| `B43` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C43` | rumus | `=='BKU SPPD'!A47` â€” hasil tersimpan: `16-09-2024` |
| `E43` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F43` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G43` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I43` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-09-2024` |
| `J43` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-09-2024` |
| `L43` | rumus | `==	[cached=Senin] SHARED si=3 ref=` |
| `M43` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N43` | rumus | `=='BKU SPPD'!B47` â€” hasil tersimpan: `04.06.02.` |
| `O43` | rumus | `=='BKU SPPD'!D47` â€” hasil tersimpan: `BPU331` |
| `P43` | rumus | `=='BKU SPPD'!G47` â€” hasil tersimpan: `90000` |
| `AA43` | teks | `03.05.02.` |
| `AB43` | teks | `Penyelenggaraan UKS, penyediaan alat peralatan UKS dan bahan/obat-obatan penunjang kesehatan sekolah` |
| `A44` | angka | `40` |
| `B44` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C44` | rumus | `=='BKU SPPD'!A48` â€” hasil tersimpan: `18-09-2024` |
| `E44` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F44` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G44` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I44` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `18-09-2024` |
| `J44` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `18-09-2024` |
| `L44` | rumus | `==	[cached=Rabu] SHARED si=3 ref=` |
| `M44` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N44` | rumus | `=='BKU SPPD'!B48` â€” hasil tersimpan: `04.06.02.` |
| `O44` | rumus | `=='BKU SPPD'!D48` â€” hasil tersimpan: `BPU332` |
| `P44` | rumus | `=='BKU SPPD'!G48` â€” hasil tersimpan: `90000` |
| `AA44` | teks | `03.06.` |
| `AB44` | teks | `Pengembangan Profesi Pendidik dan Tenaga Kependidikan` |
| `A45` | angka | `41` |
| `B45` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C45` | rumus | `=='BKU SPPD'!A49` â€” hasil tersimpan: `20-09-2024` |
| `E45` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F45` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G45` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I45` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-09-2024` |
| `J45` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `20-09-2024` |
| `L45` | rumus | `==	[cached=Jumat] SHARED si=3 ref=` |
| `M45` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N45` | rumus | `=='BKU SPPD'!B49` â€” hasil tersimpan: `06.05.14.` |
| `O45` | rumus | `=='BKU SPPD'!D49` â€” hasil tersimpan: `BPU335` |
| `P45` | rumus | `=='BKU SPPD'!G49` â€” hasil tersimpan: `100000` |
| `AA45` | teks | `03.10.` |
| `AB45` | teks | `Penyelenggaraan Kegiatan Peningkatan Komptetensi Keahlian` |
| `A46` | angka | `42` |
| `B46` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C46` | rumus | `=='BKU SPPD'!A50` â€” hasil tersimpan: `01-10-2024` |
| `E46` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F46` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G46` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=2 ref=` |
| `I46` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `01-10-2024` |
| `J46` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `01-10-2024` |
| `L46` | rumus | `==	[cached=Selasa] SHARED si=3 ref=` |
| `M46` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N46` | rumus | `=='BKU SPPD'!B50` â€” hasil tersimpan: `07.05.06.` |
| `O46` | rumus | `=='BKU SPPD'!D50` â€” hasil tersimpan: `BPU350` |
| `P46` | rumus | `=='BKU SPPD'!G50` â€” hasil tersimpan: `120000` |
| `AA46` | teks | `04.` |
| `AB46` | teks | `Pengembangan pendidik dan tenaga kependidikan` |
| `A47` | angka | `43` |
| `B47` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C47` | rumus | `=='BKU SPPD'!A51` â€” hasil tersimpan: `01-10-2024` |
| `E47` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F47` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G47` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=2 ref=` |
| `I47` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `01-10-2024` |
| `J47` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `01-10-2024` |
| `L47` | rumus | `==	[cached=Selasa] SHARED si=3 ref=` |
| `M47` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N47` | rumus | `=='BKU SPPD'!B51` â€” hasil tersimpan: `07.05.06.` |
| `O47` | rumus | `=='BKU SPPD'!D51` â€” hasil tersimpan: `BPU351` |
| `P47` | rumus | `=='BKU SPPD'!G51` â€” hasil tersimpan: `120000` |
| `AA47` | teks | `04.06.` |
| `AB47` | teks | `Pengembangan Profesi Pendidik dan Tenaga Kependidikan` |
| `A48` | angka | `44` |
| `B48` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C48` | rumus | `=='BKU SPPD'!A52` â€” hasil tersimpan: `09-10-2024` |
| `E48` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F48` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G48` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I48` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `09-10-2024` |
| `J48` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `09-10-2024` |
| `L48` | rumus | `==	[cached=Rabu] SHARED si=3 ref=` |
| `M48` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N48` | rumus | `=='BKU SPPD'!B52` â€” hasil tersimpan: `04.06.02.` |
| `O48` | rumus | `=='BKU SPPD'!D52` â€” hasil tersimpan: `BPU368` |
| `P48` | rumus | `=='BKU SPPD'!G52` â€” hasil tersimpan: `90000` |
| `AA48` | teks | `04.06.01.` |
| `AB48` | teks | `Pelaksanaan kegiatan komunitas belajar di satuan pendidikan` |
| `A49` | angka | `45` |
| `B49` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C49` | rumus | `=='BKU SPPD'!A53` â€” hasil tersimpan: `09-10-2024` |
| `E49` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F49` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G49` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I49` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `09-10-2024` |
| `J49` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `09-10-2024` |
| `L49` | rumus | `==	[cached=Rabu] SHARED si=3 ref=` |
| `M49` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N49` | rumus | `=='BKU SPPD'!B53` â€” hasil tersimpan: `04.06.02.` |
| `O49` | rumus | `=='BKU SPPD'!D53` â€” hasil tersimpan: `BPU369` |
| `P49` | rumus | `=='BKU SPPD'!G53` â€” hasil tersimpan: `90000` |
| `AA49` | teks | `04.06.02.` |
| `AB49` | teks | `Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)` |
| `A50` | angka | `46` |
| `B50` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C50` | rumus | `=='BKU SPPD'!A54` â€” hasil tersimpan: `10-10-2024` |
| `E50` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F50` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G50` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I50` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `10-10-2024` |
| `J50` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `10-10-2024` |
| `L50` | rumus | `==	[cached=Kamis] SHARED si=3 ref=` |
| `M50` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N50` | rumus | `=='BKU SPPD'!B54` â€” hasil tersimpan: `06.05.14.` |
| `O50` | rumus | `=='BKU SPPD'!D54` â€” hasil tersimpan: `BPU370` |
| `P50` | rumus | `=='BKU SPPD'!G54` â€” hasil tersimpan: `100000` |
| `AA50` | teks | `04.06.03.` |
| `AB50` | teks | `Pengembangan diri guru dan tenaga kependidikan materi lain di luar PMM` |
| `A51` | angka | `47` |
| `B51` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C51` | rumus | `=='BKU SPPD'!A55` â€” hasil tersimpan: `14-10-2024` |
| `E51` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F51` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G51` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I51` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-10-2024` |
| `J51` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-10-2024` |
| `L51` | rumus | `==	[cached=Senin] SHARED si=3 ref=` |
| `M51` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N51` | rumus | `=='BKU SPPD'!B55` â€” hasil tersimpan: `06.05.14.` |
| `O51` | rumus | `=='BKU SPPD'!D55` â€” hasil tersimpan: `BPU371` |
| `P51` | rumus | `=='BKU SPPD'!G55` â€” hasil tersimpan: `100000` |
| `AA51` | teks | `04.06.04.` |
| `AB51` | teks | `Pengembangan diri guru dan tenaga kependidikan materi lain melalui PMM` |
| `A52` | angka | `48` |
| `B52` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C52` | rumus | `=='BKU SPPD'!A56` â€” hasil tersimpan: `17-10-2024` |
| `E52` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F52` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G52` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I52` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `17-10-2024` |
| `J52` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `17-10-2024` |
| `L52` | rumus | `==	[cached=Kamis] SHARED si=3 ref=` |
| `M52` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N52` | rumus | `=='BKU SPPD'!B56` â€” hasil tersimpan: `06.05.14.` |
| `O52` | rumus | `=='BKU SPPD'!D56` â€” hasil tersimpan: `BPU372` |
| `P52` | rumus | `=='BKU SPPD'!G56` â€” hasil tersimpan: `100000` |
| `AA52` | teks | `04.06.05.` |
| `AB52` | teks | `Peningkatan Kompetensi Guru` |
| `A53` | angka | `49` |
| `B53` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C53` | rumus | `=='BKU SPPD'!A57` â€” hasil tersimpan: `08-11-2024` |
| `E53` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F53` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G53` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=2 ref=` |
| `I53` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `08-11-2024` |
| `J53` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `08-11-2024` |
| `L53` | rumus | `==	[cached=Jumat] SHARED si=3 ref=` |
| `M53` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N53` | rumus | `=='BKU SPPD'!B57` â€” hasil tersimpan: `07.05.06.` |
| `O53` | rumus | `=='BKU SPPD'!D57` â€” hasil tersimpan: `BPU373` |
| `P53` | rumus | `=='BKU SPPD'!G57` â€” hasil tersimpan: `120000` |
| `AA53` | teks | `04.06.06.` |
| `AB53` | teks | `Peningkatan Kompetensi Kepala Sekolah` |
| `A54` | angka | `50` |
| `B54` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C54` | rumus | `=='BKU SPPD'!A58` â€” hasil tersimpan: `08-11-2024` |
| `E54` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F54` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G54` | rumus | `==	[cached=Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)] SHARED si=2 ref=` |
| `I54` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `08-11-2024` |
| `J54` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `08-11-2024` |
| `L54` | rumus | `==	[cached=Jumat] SHARED si=3 ref=` |
| `M54` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N54` | rumus | `=='BKU SPPD'!B58` â€” hasil tersimpan: `07.05.06.` |
| `O54` | rumus | `=='BKU SPPD'!D58` â€” hasil tersimpan: `BPU374` |
| `P54` | rumus | `=='BKU SPPD'!G58` â€” hasil tersimpan: `120000` |
| `AA54` | teks | `04.06.07.` |
| `AB54` | teks | `Pembinaan dan Peningkatan Kompetensi Tenaga Pelaksana Sekolah (Tenaga Ekstrakurikuler, TU, Laboratorium, Perustakaan, dan UKS)` |
| `A55` | angka | `51` |
| `B55` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C55` | rumus | `=='BKU SPPD'!A59` â€” hasil tersimpan: `11-11-2024` |
| `E55` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F55` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G55` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I55` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `11-11-2024` |
| `J55` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `11-11-2024` |
| `L55` | rumus | `==	[cached=Senin] SHARED si=3 ref=` |
| `M55` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N55` | rumus | `=='BKU SPPD'!B59` â€” hasil tersimpan: `06.05.14.` |
| `O55` | rumus | `=='BKU SPPD'!D59` â€” hasil tersimpan: `BPU401` |
| `P55` | rumus | `=='BKU SPPD'!G59` â€” hasil tersimpan: `100000` |
| `AA55` | teks | `04.06.08.` |
| `AB55` | teks | `Fasilitasi kepesertaan Guru dalam berbagai kegiatan prestasi guru` |
| `A56` | angka | `52` |
| `B56` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C56` | rumus | `=='BKU SPPD'!A60` â€” hasil tersimpan: `14-11-2024` |
| `E56` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F56` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G56` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I56` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-11-2024` |
| `J56` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `14-11-2024` |
| `L56` | rumus | `==	[cached=Kamis] SHARED si=3 ref=` |
| `M56` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N56` | rumus | `=='BKU SPPD'!B60` â€” hasil tersimpan: `04.06.02.` |
| `O56` | rumus | `=='BKU SPPD'!D60` â€” hasil tersimpan: `BPU398` |
| `P56` | rumus | `=='BKU SPPD'!G60` â€” hasil tersimpan: `90000` |
| `AA56` | teks | `04.06.09.` |
| `AB56` | teks | `Kegiatan Magang Guru di Sekolah Lain ` |
| `A57` | angka | `53` |
| `B57` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C57` | rumus | `=='BKU SPPD'!A61` â€” hasil tersimpan: `15-11-2024` |
| `E57` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F57` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G57` | rumus | `==	[cached=Kegiatan Komunitas Belajar antar sekolah (termasuk KKG, MGMP, MGMPS, MGMPK, KKKS, atau MKKS)] SHARED si=2 ref=` |
| `I57` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `15-11-2024` |
| `J57` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `15-11-2024` |
| `L57` | rumus | `==	[cached=Jumat] SHARED si=3 ref=` |
| `M57` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N57` | rumus | `=='BKU SPPD'!B61` â€” hasil tersimpan: `04.06.02.` |
| `O57` | rumus | `=='BKU SPPD'!D61` â€” hasil tersimpan: `BPU399` |
| `P57` | rumus | `=='BKU SPPD'!G61` â€” hasil tersimpan: `90000` |
| `AA57` | teks | `04.06.11.` |
| `AB57` | teks | `Peningkatan Kompetensi Guru untuk keterlibatan orangtua/wali dan masyarakat dalam pembelajaran` |
| `A58` | angka | `54` |
| `B58` | teks | `KP.06.01 /30-SDN.Sidamekar.Purwadadi` |
| `C58` | rumus | `=='BKU SPPD'!A62` â€” hasil tersimpan: `16-11-2024` |
| `E58` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],3,0),"-")` â€” hasil tersimpan: `-` |
| `F58` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],4,0),"-")` â€” hasil tersimpan: `-` |
| `G58` | rumus | `==	[cached=Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan] SHARED si=2 ref=` |
| `I58` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-11-2024` |
| `J58` | rumus | `==Table2[[#This Row],[Tanggal Buat]]` â€” hasil tersimpan: `16-11-2024` |
| `L58` | rumus | `==	[cached=Sabtu] SHARED si=3 ref=` |
| `M58` | rumus | `==IFERROR(VLOOKUP(Table2[[#This Row],[Pegawai yang diperintah]],Table3[],2,0),"-")` â€” hasil tersimpan: `-` |
| `N58` | rumus | `=='BKU SPPD'!B62` â€” hasil tersimpan: `06.05.14.` |
| `O58` | rumus | `=='BKU SPPD'!D62` â€” hasil tersimpan: `BPU400` |
| `P58` | rumus | `=='BKU SPPD'!G62` â€” hasil tersimpan: `100000` |
| `AA58` | teks | `04.06.12.` |
| `AB58` | teks | `Peningkatan Kompetensi Guru untuk pengelolaan lingkungan pembelajaran yang aman dan nyaman` |
| `AA59` | teks | `04.06.13.` |
| `AB59` | teks | `Peningkatan Kompetensi Guru untuk memperkuat numerasi` |
| `AA60` | teks | `04.06.14.` |
| `AB60` | teks | `Peningkatan Kompetensi Guru untuk memperkuat literasi` |
| `AA61` | teks | `04.06.22.` |
| `AB61` | teks | `Peningkatan Kompetensi Guru untuk memahami konten pembelajaran dan cara mengajarkannya` |
| `AA62` | teks | `04.06.23.` |
| `AB62` | teks | `Peningkatan Kompetensi Guru untuk memahami Kurikulum dan cara mengajarkannya` |
| `AA63` | teks | `04.06.24.` |
| `AB63` | teks | `Peningkatan Kompetensi Guru untuk pengembangan diri melalui kebiasaan refleksi` |
| `AA64` | teks | `04.06.25.` |
| `AB64` | teks | `Peningkatan Kompetensi Guru untuk pembelajaran berorientasi pada peserta didik` |
| `AA65` | teks | `04.06.26.` |
| `AB65` | teks | `Peningkatan Kompetensi Guru untuk meamahami kematangam moral, emosi, dan spiritaul untuk berperilaku sesuai kode etik guru` |
| `AA66` | teks | `04.06.27.` |
| `AB66` | teks | `Peningkatan Kompetensi Guru untuk asesmen, umpan balik dan pelaporan yang berpusat pada peserta didik` |
| `AA67` | teks | `04.06.31.` |
| `AB67` | teks | `Peningkatan Kompetensi Guru untuk Pemahaman Profil Pelajar Pancasila: Bertakwa Kepada Tuhan YME dan Berakhlak Mulia` |
| `AA68` | teks | `04.06.32.` |
| `AB68` | teks | `Peningkatan Kompetensi Guru untuk Pemahaman Profil Pelajar Pancasila: Gotong Royong` |
| `AA69` | teks | `04.06.33.` |
| `AB69` | teks | `Peningkatan Kompetensi Guru untuk Pemahaman Profil Pelajar Pancasila: Kreativitas` |
| `AA70` | teks | `04.06.34.` |
| `AB70` | teks | `Peningkatan Kompetensi Guru untuk Pemahaman Profil Pelajar Pancasila: Nalar Kritis` |
| `AA71` | teks | `04.06.35.` |
| `AB71` | teks | `Peningkatan Kompetensi Guru untuk Pemahaman Profil Pelajar Pancasila: Kebinekaan Global` |
| `AA72` | teks | `04.06.36.` |
| `AB72` | teks | `Peningkatan Kompetensi Guru untuk Pemahaman Profil Pelajar Pancasila: Kemandirian` |
| `AA73` | teks | `04.06.41.` |
| `AB73` | teks | `Peningkatan Kompetensi Guru untuk memahami tentang perundungan, kekerasan, dan kekerasan seksual` |
| `AA74` | teks | `04.06.42.` |
| `AB74` | teks | `Peningkatan Kompetensi Guru untuk memahami tentang disiplin positif (dan menghindari hukuman fisik)` |
| `AA75` | teks | `04.06.43.` |
| `AB75` | teks | `Peningkatan Kompetensi Guru untuk memahami penyalahgunaan narkotika, psikotropika, zat adiktif (narkoba), minuman keras, merokok, dan HIV AIDS` |
| `AA76` | teks | `04.06.44.` |
| `AB76` | teks | `Peningkatan Kompetensi Guru untuk memahami toleransi/kesetaraan/moderasi beragama dan budaya` |
| `AA77` | teks | `04.06.45.` |
| `AB77` | teks | `Peningkatan Kompetensi Guru untuk memahami komitmen dan nilai-nilai kebangsaan` |
| `AA78` | teks | `04.06.46.` |
| `AB78` | teks | `Peningkatan Kompetensi Guru untuk memahami sikap inklusif, toleran, dan kesertaan gender (termasuk pendidikan inklusif/disabilitas)` |
| `AA79` | teks | `05.` |
| `AB79` | teks | `Pengembangan sarana dan prasarana sekolah` |
| `AA80` | teks | `05.02.` |
| `AB80` | teks | `Pengembangan Perpustakaan` |
| `AA81` | teks | `05.02.01.` |
| `AB81` | teks | `Pemeliharaan buku/koleksi perpustakaan` |
| `AA82` | teks | `05.02.02.` |
| `AB82` | teks | `Pengadaan buku/koleksi perpustakaan (selain buku teks, pengayaan, dan referensi)` |
| `AA83` | teks | `05.02.03.` |
| `AB83` | teks | `Pengadaan Buku Teks Utama/Pendamping Peserta Didik` |
| `AA84` | teks | `05.02.04.` |
| `AB84` | teks | `Pengadaan Buku Teks Utama/Pendamping Guru` |
| `AA85` | teks | `05.02.05.` |
| `AB85` | teks | `Pengadaan buku pengayaan dan referensi` |
| `AA86` | teks | `05.03.` |
| `AB86` | teks | `Pembiayaan Kegiatan Pembelajaran dan Ekstrakurikuler` |
| `AA87` | teks | `05.05.` |
| `AB87` | teks | ` Pelaksanaan Administrasi Kegiatan Sekolah` |
| `AA88` | teks | `05.05.01.` |
| `AB88` | teks | `Penyediaan atau pembuatan media pembelajaran` |
| `AA89` | teks | `05.05.02.` |
| `AB89` | teks | `Pengembangan sekolah sehat, sekolah aman, sekolah ramah anak, sekolah inklusi, sekolah adiwiyata dan sejenisnya` |
| `AA90` | teks | `05.07.` |
| `AB90` | teks | `Pembiayaan Langganan Daya dan Jasa` |
| `AA91` | teks | `05.08.` |
| `AB91` | teks | `Pemeliharaan Sarana dan Prasarana Sekolah` |
| `AA92` | teks | `05.08.01.` |
| `AB92` | teks | `Pemeliharaan Prasarana Lahan, Bangunan dan Ruang` |
| `AA93` | teks | `05.08.02.` |
| `AB93` | teks | `Pengadaan Peralatan Sekolah diluar diluar komponen penyediaan alat multimedia pembelajaran` |
| `AA94` | teks | `05.08.03.` |
| `AB94` | teks | `Pemeliharaan Peralatan Sekolah` |
| `AA95` | teks | `05.08.04.` |
| `AB95` | teks | `Pengadaan Perlengkapan Sekolah diluar komponen penyediaan alat multimedia pembelajaran` |
| `AA96` | teks | `05.08.05.` |
| `AB96` | teks | `Pemeliharaan Perlengkapan Sekolah` |
| `AA97` | teks | `05.08.06.` |
| `AB97` | teks | `Penyediaan prasarana akses/fasilitas bagi Peserta Didik Penyandang Disabilitas` |
| `AA98` | teks | `05.08.09.` |
| `AB98` | teks | `Pengadaan Perlengkapan Daya dan Jasa Sekolah (instalasi air, listrik, telepon, internet, termasuk genset/panel surya)` |
| `AA99` | teks | `05.08.10.` |
| `AB99` | teks | `Pemeliharaan Perlengkapan Daya dan Jasa Sekolah (instalasi air, listrik, internet, termasuk genset/panel surya)` |
| `AA100` | teks | `05.08.11.` |
| `AB100` | teks | `Pengadaan seragam untuk peserta didik, pendidik, dan tenaga kependidikan yang menjadi inventaris sekolah` |
| `AA101` | teks | `05.08.12.` |
| `AB101` | teks | `Tindakan tanggap darurat dampak bencana (tidak termasuk perbaikan setelah lewat tanggap darurat)` |
| `AA102` | teks | `05.09.` |
| `AB102` | teks | `Penyediaan Alat Multi Media Pembelajaran` |
| `AA103` | teks | `05.09.01.` |
| `AB103` | teks | `Pengadaan Komputer Desktop/Work-station untuk Pembelajaran, Administrasi dan Perpustakaan` |
| `AA104` | teks | `05.09.02.` |
| `AB104` | teks | `Pengadaan Komputer Laptop, Notebook untuk Pembelajaran, Administrasi dan Perpustakaan` |
| `AA105` | teks | `05.09.04.` |
| `AB105` | teks | `Pengadaan Printer, Printer+Scanner, dan Scanner` |
| `AA106` | teks | `05.09.05.` |
| `AB106` | teks | `Pengadaan Proyektor, Layar Proyektor, dan Layar LCD/LED >= 32"` |
| `AA107` | teks | `06.` |
| `AB107` | teks | `Pengembangan standar pengelolaan` |
| `AA108` | teks | `06.01.` |
| `AB108` | teks | `Penerimaan Peserta Didik Baru` |
| `AA109` | teks | `06.02.` |
| `AB109` | teks | `Pengembangan Perpustakaan` |
| `AA110` | teks | `06.03.` |
| `AB110` | teks | `Pelaksanaan Kegiatan Pembelajaran dan Ekstrakurikuler` |
| `AA111` | teks | `06.04.` |
| `AB111` | teks | `Pelaksanaan Kegiatan Asesmen/Evaluasi Pembelajaran` |
| `AA112` | teks | `06.05.` |
| `AB112` | teks | ` Pelaksanaan Administrasi Kegiatan Sekolah` |
| `AA113` | teks | `06.05.01.` |
| `AB113` | teks | `Penyusunan perencanaan program satuan pendidikan (Visi Misi Sekolah, RKJM, RKT, RKAS)` |
| `AA114` | teks | `06.05.02.` |
| `AB114` | teks | `Pengembangan dan Pelaksanaan Program Kerja Kepala Sekolah` |
| `AA115` | teks | `06.05.03.` |
| `AB115` | teks | `Pendataan Dapodik` |
| `AA116` | teks | `06.05.04.` |
| `AB116` | teks | `Pelaksanaan Monitoring Program/Kegiatan Sekolah` |
| `AA117` | teks | `06.05.05.` |
| `AB117` | teks | `Pelaksanaan Supervisi Administrasi Tata Usaha` |
| `AA118` | teks | `06.05.06.` |
| `AB118` | teks | `Konsumsi Rapat Kedinasan dan Tamu Sekolah (diluar kegiatan lain)` |
| `AA119` | teks | `06.05.07.` |
| `AB119` | teks | `Pengadaan Bahan Pembelajaran dan Praktik (termasuk Kejuruan/Bengkel)` |
| `AA120` | teks | `06.05.08.` |
| `AB120` | teks | `Pembelian Bahan Habis Pakai untuk mendukung pembelajaran dan administrasi sekolah (termasuk ATK, Tinta Printer, Kabel Ekstension, dsb)` |
| `AA121` | teks | `06.05.09.` |
| `AB121` | teks | `Pembelian bahan habis pakai/alat penunjang kebersihan dan sanitasi sekolah` |
| `AA122` | teks | `06.05.10.` |
| `AB122` | teks | `Pembelian Bahan Habis Pakai (termasuk Suku Cadang Alat) untuk Kegiatan Rumah Tangga Sekolah` |
| `AA123` | teks | `06.05.11.` |
| `AB123` | teks | `Pengelolaan dan operasional rutin sekolah dalam pembelajaran jarak jauh` |
| `AA124` | teks | `06.05.12.` |
| `AB124` | teks | `Pengembangan dan pemeliharaan Website Sekolah (termasuk media sosial sekolah)` |
| `AA125` | teks | `06.05.13.` |
| `AB125` | teks | `Pengembangan Sistem Informasi untuk menunjang Manajemen Sekolah` |
| `AA126` | teks | `06.05.14.` |
| `AB126` | teks | `Transportasi atau perjalanan dinas dalam rangka koordinasi dan pelaporan ke Dinas Pendidikan` |
| `AA127` | teks | `06.06.` |
| `AB127` | teks | `Pengembangan Profesi Pendidik dan Tenaga Kependidikan` |
| `AA128` | teks | `06.06.01.` |
| `AB128` | teks | `Kegiatan kerjasama dengan sekolah bertaraf internasional untuk peningkatan kompetensi guru` |
| `AA129` | teks | `06.07.` |
| `AB129` | teks | `Pembiayaan Langganan Daya dan Jasa` |
| `AA130` | teks | `06.07.01.` |
| `AB130` | teks | `Pembayaran daya listrik` |
| `AA131` | teks | `06.07.02.` |
| `AB131` | teks | `Penambahan daya listrik` |
| `AA132` | teks | `06.07.03.` |
| `AB132` | teks | `Pembayaran langganan air` |
| `AA133` | teks | `06.07.04.` |
| `AB133` | teks | `Pembayaran biaya telepon` |
| `AA134` | teks | `06.07.05.` |
| `AB134` | teks | `Pembayaran jasa internet` |
| `AA135` | teks | `06.07.06.` |
| `AB135` | teks | `Penambahan daya internet` |
| `AA136` | teks | `06.07.07.` |
| `AB136` | teks | `Pembelian Bahan Bakar Minyak/Gas untuk keperluan pembelajaran/RT Sekolah` |
| `AA137` | teks | `06.07.08.` |
| `AB137` | teks | `Pembayaran Retribusi keamanan dan sampah` |
| `AA138` | teks | `06.07.09.` |
| `AB138` | teks | `Pembayaran langganan koran dan majalah` |
| `AA139` | teks | `06.07.10.` |
| `AB139` | teks | `Sewa genset` |
| `AA140` | teks | `06.07.12.` |
| `AB140` | teks | `Belanja Sewa Rumah/Gedung/Gudang/Parkir/tanah (diluar bangunan utama sekolah, kecuali untuk Sekolah Swasta)` |
| `AA141` | teks | `06.08.` |
| `AB141` | teks | `Pemeliharaan Sarana dan Prasarana Sekolah` |
| `AA142` | teks | `07.` |
| `AB142` | teks | `Pengembangan standar pembiayaan` |
| `AA143` | teks | `07.03.` |
| `AB143` | teks | `Pelaksanaan Kegiatan Pembelajaran dan Ekstrakurikuler` |
| `AA144` | teks | `07.05.` |
| `AB144` | teks | `Pelaksanaan Administrasi Kegiatan Sekolah` |
| `AA145` | teks | `07.05.01.` |
| `AB145` | teks | `Bea materai, administrasi bank` |
| `AA146` | teks | `07.05.02.` |
| `AB146` | teks | `Penggandaan laporan dan/atau surat-menyurat` |
| `AA147` | teks | `07.05.03.` |
| `AB147` | teks | `Penyelenggaraan sosialisasi dan pelaporan program, kegiatan hasil-hasil, dan pengelolaan keuangan sekolah` |
| `AA148` | teks | `07.05.04.` |
| `AB148` | teks | `Penyelenggaraan kegiatan inventarisasi dan pendokumentasian nilai aset semua sarpras sekolah pada tahun berjalan` |
| `AA149` | teks | `07.05.05.` |
| `AB149` | teks | `Penggalangan, pengelolaan dan pelaporan pendanaan dari pihak ketiga (masyarakat umum, dunia industri, dan CSR)` |
| `AA150` | teks | `07.05.06.` |
| `AB150` | teks | `Perjalanan dinas dalam rangka mengambil dana BOS di Bank (untuk sekolah terpencil)` |
| `AA151` | teks | `07.07.` |
| `AB151` | teks | `Pembiayaan Langganan Daya dan Jasa` |
| `AA152` | teks | `07.12.` |
| `AB152` | teks | `Pembayaran Honor` |
| `AA153` | teks | `07.12.01.` |
| `AB153` | teks | `Pembayaran honor Guru/Pendidik` |
| `AA154` | teks | `07.12.02.` |
| `AB154` | teks | `Pembayaran honor Tenaga Kependidikan (selain pendidik)` |
| `AA155` | teks | `07.12.03.` |
| `AB155` | teks | `Pembayaran Honor tenaga administrasi` |
| `AA156` | teks | `07.12.04.` |
| `AB156` | teks | `Pembayaran honor Tenaga Penunjang atau pelaksana` |
| `AA157` | teks | `08.` |
| `AB157` | teks | `Pengembangan dan implementasi sistem penilaian` |
| `AA158` | teks | `08.01.` |
| `AB158` | teks | `Penerimaan Peserta Didik Baru` |
| `AA159` | teks | `08.03.` |
| `AB159` | teks | `Pelaksanaan Kegiatan Pembelajaran dan Ekstrakurikuler` |
| `AA160` | teks | `08.03.01.` |
| `AB160` | teks | `Seleksi Siswa Program Bilingual` |
| `AA161` | teks | `08.03.02.` |
| `AB161` | teks | `Seleksi Peserta Didik Program Kelas Akselerasi` |
| `AA162` | teks | `08.04.` |
| `AB162` | teks | `Pelaksanaan Kegiatan Asesmen dan Evaluasi Pembelajaran` |
| `AA163` | teks | `08.04.01.` |
| `AB163` | teks | `Persiapan, uji coba, simulasi, dan pelaksanaan Asesmen Nasional` |
| `AA164` | teks | `08.04.03.` |
| `AB164` | teks | `Penyusunan kisi-kisi dan penyusunan soal penilaian formatif (ulangan harian)` |
| `AA165` | teks | `08.04.04.` |
| `AB165` | teks | `Pelaksanaan penilaian formatif (ulangan harian)` |
| `AA166` | teks | `08.04.05.` |
| `AB166` | teks | `Penyusunan kisi-kisi dan penyusunan soal penilaian sumatif (ulangan tengah semester/akhir semester/kenaikan kelas)` |
| `AA167` | teks | `08.04.06.` |
| `AB167` | teks | `Pelaksanaan penilaian sumatif (ulangan tengah semester/akhir semester/kenaikan kelas)` |
| `AA168` | teks | `08.04.07.` |
| `AB168` | teks | `Penyusunan Kisi-Kisi dan Penyusunan Soal Penilaian/Asesmen Sekolah (Akhir Sekolah)` |
| `AA169` | teks | `08.04.08.` |
| `AB169` | teks | `Penyiapan, Uji Coba, dan Pelaksanaan Penilaian/Asesmen Sekolah (Akhir Sekolah) - Termasuk Asesmen Sekolah Berbasis Komputer` |
| `AA170` | teks | `08.04.09.` |
| `AB170` | teks | `Penyusunan Kriteria Kenaikan Kelas` |
| `AA171` | teks | `08.04.10.` |
| `AB171` | teks | `Penyusunan Kompetensi Ketuntasan Minimal` |
| `AA172` | teks | `08.06.` |
| `AB172` | teks | `Pengembangan Profesi Pendidik dan Tenaga Kependidikan` |
| `AA173` | teks | `08.06.01.` |
| `AB173` | teks | `Fasilitasi pengembangan kompetensi guru melalui diseminasi PSP (IHT, Pelatihan, Penugasan, Pengembangan Portofolio, Pelaksanaan P5, dan Workshop)` |

---

## Lampiran B — Daftar lengkap rumus cross-sheet (650 baris)

```
Data sppd!C5  ==================  ='BKU SPPD'!A9
Data sppd!N5  ==================  ='BKU SPPD'!B9
Data sppd!O5  ==================  ='BKU SPPD'!D9
Data sppd!P5  ==================  ='BKU SPPD'!G9
Data sppd!C6  ==================  ='BKU SPPD'!A10
Data sppd!N6  ==================  ='BKU SPPD'!B10
Data sppd!O6  ==================  ='BKU SPPD'!D10
Data sppd!P6  ==================  ='BKU SPPD'!G10
Data sppd!C7  ==================  ='BKU SPPD'!A11
Data sppd!N7  ==================  ='BKU SPPD'!B11
Data sppd!O7  ==================  ='BKU SPPD'!D11
Data sppd!P7  ==================  ='BKU SPPD'!G11
Data sppd!C8  ==================  ='BKU SPPD'!A12
Data sppd!N8  ==================  ='BKU SPPD'!B12
Data sppd!O8  ==================  ='BKU SPPD'!D12
Data sppd!P8  ==================  ='BKU SPPD'!G12
Data sppd!C9  ==================  ='BKU SPPD'!A13
Data sppd!N9  ==================  ='BKU SPPD'!B13
Data sppd!O9  ==================  ='BKU SPPD'!D13
Data sppd!P9  ==================  ='BKU SPPD'!G13
Data sppd!C10  =================  ='BKU SPPD'!A14
Data sppd!N10  =================  ='BKU SPPD'!B14
Data sppd!O10  =================  ='BKU SPPD'!D14
Data sppd!P10  =================  ='BKU SPPD'!G14
Data sppd!C11  =================  ='BKU SPPD'!A15
Data sppd!N11  =================  ='BKU SPPD'!B15
Data sppd!O11  =================  ='BKU SPPD'!D15
Data sppd!P11  =================  ='BKU SPPD'!G15
Data sppd!C12  =================  ='BKU SPPD'!A16
Data sppd!N12  =================  ='BKU SPPD'!B16
Data sppd!O12  =================  ='BKU SPPD'!D16
Data sppd!P12  =================  ='BKU SPPD'!G16
Data sppd!C13  =================  ='BKU SPPD'!A17
Data sppd!N13  =================  ='BKU SPPD'!B17
Data sppd!O13  =================  ='BKU SPPD'!D17
Data sppd!P13  =================  ='BKU SPPD'!G17
Data sppd!C14  =================  ='BKU SPPD'!A18
Data sppd!N14  =================  ='BKU SPPD'!B18
Data sppd!O14  =================  ='BKU SPPD'!D18
Data sppd!P14  =================  ='BKU SPPD'!G18
Data sppd!C15  =================  ='BKU SPPD'!A19
Data sppd!N15  =================  ='BKU SPPD'!B19
Data sppd!O15  =================  ='BKU SPPD'!D19
Data sppd!P15  =================  ='BKU SPPD'!G19
Data sppd!C16  =================  ='BKU SPPD'!A20
Data sppd!N16  =================  ='BKU SPPD'!B20
Data sppd!O16  =================  ='BKU SPPD'!D20
Data sppd!P16  =================  ='BKU SPPD'!G20
Data sppd!C17  =================  ='BKU SPPD'!A21
Data sppd!N17  =================  ='BKU SPPD'!B21
Data sppd!O17  =================  ='BKU SPPD'!D21
Data sppd!P17  =================  ='BKU SPPD'!G21
Data sppd!C18  =================  ='BKU SPPD'!A22
Data sppd!N18  =================  ='BKU SPPD'!B22
Data sppd!O18  =================  ='BKU SPPD'!D22
Data sppd!P18  =================  ='BKU SPPD'!G22
Data sppd!C19  =================  ='BKU SPPD'!A23
Data sppd!N19  =================  ='BKU SPPD'!B23
Data sppd!O19  =================  ='BKU SPPD'!D23
Data sppd!P19  =================  ='BKU SPPD'!G23
Data sppd!C20  =================  ='BKU SPPD'!A24
Data sppd!N20  =================  ='BKU SPPD'!B24
Data sppd!O20  =================  ='BKU SPPD'!D24
Data sppd!P20  =================  ='BKU SPPD'!G24
Data sppd!C21  =================  ='BKU SPPD'!A25
Data sppd!N21  =================  ='BKU SPPD'!B25
Data sppd!O21  =================  ='BKU SPPD'!D25
Data sppd!P21  =================  ='BKU SPPD'!G25
Data sppd!C22  =================  ='BKU SPPD'!A26
Data sppd!N22  =================  ='BKU SPPD'!B26
Data sppd!O22  =================  ='BKU SPPD'!D26
Data sppd!P22  =================  ='BKU SPPD'!G26
Data sppd!C23  =================  ='BKU SPPD'!A27
Data sppd!N23  =================  ='BKU SPPD'!B27
Data sppd!O23  =================  ='BKU SPPD'!D27
Data sppd!P23  =================  ='BKU SPPD'!G27
Data sppd!C24  =================  ='BKU SPPD'!A28
Data sppd!N24  =================  ='BKU SPPD'!B28
Data sppd!O24  =================  ='BKU SPPD'!D28
Data sppd!P24  =================  ='BKU SPPD'!G28
Data sppd!C25  =================  ='BKU SPPD'!A29
Data sppd!N25  =================  ='BKU SPPD'!B29
Data sppd!O25  =================  ='BKU SPPD'!D29
Data sppd!P25  =================  ='BKU SPPD'!G29
Data sppd!C26  =================  ='BKU SPPD'!A30
Data sppd!N26  =================  ='BKU SPPD'!B30
Data sppd!O26  =================  ='BKU SPPD'!D30
Data sppd!P26  =================  ='BKU SPPD'!G30
Data sppd!C27  =================  ='BKU SPPD'!A31
Data sppd!N27  =================  ='BKU SPPD'!B31
Data sppd!O27  =================  ='BKU SPPD'!D31
Data sppd!P27  =================  ='BKU SPPD'!G31
Data sppd!C28  =================  ='BKU SPPD'!A32
Data sppd!N28  =================  ='BKU SPPD'!B32
Data sppd!O28  =================  ='BKU SPPD'!D32
Data sppd!P28  =================  ='BKU SPPD'!G32
Data sppd!C29  =================  ='BKU SPPD'!A33
Data sppd!N29  =================  ='BKU SPPD'!B33
Data sppd!O29  =================  ='BKU SPPD'!D33
Data sppd!P29  =================  ='BKU SPPD'!G33
Data sppd!C30  =================  ='BKU SPPD'!A34
Data sppd!N30  =================  ='BKU SPPD'!B34
Data sppd!O30  =================  ='BKU SPPD'!D34
Data sppd!P30  =================  ='BKU SPPD'!G34
Data sppd!C31  =================  ='BKU SPPD'!A35
Data sppd!N31  =================  ='BKU SPPD'!B35
Data sppd!O31  =================  ='BKU SPPD'!D35
Data sppd!P31  =================  ='BKU SPPD'!G35
Data sppd!C32  =================  ='BKU SPPD'!A36
Data sppd!N32  =================  ='BKU SPPD'!B36
Data sppd!O32  =================  ='BKU SPPD'!D36
Data sppd!P32  =================  ='BKU SPPD'!G36
Data sppd!C33  =================  ='BKU SPPD'!A37
Data sppd!N33  =================  ='BKU SPPD'!B37
Data sppd!O33  =================  ='BKU SPPD'!D37
Data sppd!P33  =================  ='BKU SPPD'!G37
Data sppd!C34  =================  ='BKU SPPD'!A38
Data sppd!N34  =================  ='BKU SPPD'!B38
Data sppd!O34  =================  ='BKU SPPD'!D38
Data sppd!P34  =================  ='BKU SPPD'!G38
Data sppd!C35  =================  ='BKU SPPD'!A39
Data sppd!N35  =================  ='BKU SPPD'!B39
Data sppd!O35  =================  ='BKU SPPD'!D39
Data sppd!P35  =================  ='BKU SPPD'!G39
Data sppd!C36  =================  ='BKU SPPD'!A40
Data sppd!N36  =================  ='BKU SPPD'!B40
Data sppd!O36  =================  ='BKU SPPD'!D40
Data sppd!P36  =================  ='BKU SPPD'!G40
Data sppd!C37  =================  ='BKU SPPD'!A41
Data sppd!N37  =================  ='BKU SPPD'!B41
Data sppd!O37  =================  ='BKU SPPD'!D41
Data sppd!P37  =================  ='BKU SPPD'!G41
Data sppd!C38  =================  ='BKU SPPD'!A42
Data sppd!N38  =================  ='BKU SPPD'!B42
Data sppd!O38  =================  ='BKU SPPD'!D42
Data sppd!P38  =================  ='BKU SPPD'!G42
Data sppd!C39  =================  ='BKU SPPD'!A43
Data sppd!N39  =================  ='BKU SPPD'!B43
Data sppd!O39  =================  ='BKU SPPD'!D43
Data sppd!P39  =================  ='BKU SPPD'!G43
Data sppd!C40  =================  ='BKU SPPD'!A44
Data sppd!N40  =================  ='BKU SPPD'!B44
Data sppd!O40  =================  ='BKU SPPD'!D44
Data sppd!P40  =================  ='BKU SPPD'!G44
Data sppd!C41  =================  ='BKU SPPD'!A45
Data sppd!N41  =================  ='BKU SPPD'!B45
Data sppd!O41  =================  ='BKU SPPD'!D45
Data sppd!P41  =================  ='BKU SPPD'!G45
Data sppd!C42  =================  ='BKU SPPD'!A46
Data sppd!N42  =================  ='BKU SPPD'!B46
Data sppd!O42  =================  ='BKU SPPD'!D46
Data sppd!P42  =================  ='BKU SPPD'!G46
Data sppd!C43  =================  ='BKU SPPD'!A47
Data sppd!N43  =================  ='BKU SPPD'!B47
Data sppd!O43  =================  ='BKU SPPD'!D47
Data sppd!P43  =================  ='BKU SPPD'!G47
Data sppd!C44  =================  ='BKU SPPD'!A48
Data sppd!N44  =================  ='BKU SPPD'!B48
Data sppd!O44  =================  ='BKU SPPD'!D48
Data sppd!P44  =================  ='BKU SPPD'!G48
Data sppd!C45  =================  ='BKU SPPD'!A49
Data sppd!N45  =================  ='BKU SPPD'!B49
Data sppd!O45  =================  ='BKU SPPD'!D49
Data sppd!P45  =================  ='BKU SPPD'!G49
Data sppd!C46  =================  ='BKU SPPD'!A50
Data sppd!N46  =================  ='BKU SPPD'!B50
Data sppd!O46  =================  ='BKU SPPD'!D50
Data sppd!P46  =================  ='BKU SPPD'!G50
Data sppd!C47  =================  ='BKU SPPD'!A51
Data sppd!N47  =================  ='BKU SPPD'!B51
Data sppd!O47  =================  ='BKU SPPD'!D51
Data sppd!P47  =================  ='BKU SPPD'!G51
Data sppd!C48  =================  ='BKU SPPD'!A52
Data sppd!N48  =================  ='BKU SPPD'!B52
Data sppd!O48  =================  ='BKU SPPD'!D52
Data sppd!P48  =================  ='BKU SPPD'!G52
Data sppd!C49  =================  ='BKU SPPD'!A53
Data sppd!N49  =================  ='BKU SPPD'!B53
Data sppd!O49  =================  ='BKU SPPD'!D53
Data sppd!P49  =================  ='BKU SPPD'!G53
Data sppd!C50  =================  ='BKU SPPD'!A54
Data sppd!N50  =================  ='BKU SPPD'!B54
Data sppd!O50  =================  ='BKU SPPD'!D54
Data sppd!P50  =================  ='BKU SPPD'!G54
Data sppd!C51  =================  ='BKU SPPD'!A55
Data sppd!N51  =================  ='BKU SPPD'!B55
Data sppd!O51  =================  ='BKU SPPD'!D55
Data sppd!P51  =================  ='BKU SPPD'!G55
Data sppd!C52  =================  ='BKU SPPD'!A56
Data sppd!N52  =================  ='BKU SPPD'!B56
Data sppd!O52  =================  ='BKU SPPD'!D56
Data sppd!P52  =================  ='BKU SPPD'!G56
Data sppd!C53  =================  ='BKU SPPD'!A57
Data sppd!N53  =================  ='BKU SPPD'!B57
Data sppd!O53  =================  ='BKU SPPD'!D57
Data sppd!P53  =================  ='BKU SPPD'!G57
Data sppd!C54  =================  ='BKU SPPD'!A58
Data sppd!N54  =================  ='BKU SPPD'!B58
Data sppd!O54  =================  ='BKU SPPD'!D58
Data sppd!P54  =================  ='BKU SPPD'!G58
Data sppd!C55  =================  ='BKU SPPD'!A59
Data sppd!N55  =================  ='BKU SPPD'!B59
Data sppd!O55  =================  ='BKU SPPD'!D59
Data sppd!P55  =================  ='BKU SPPD'!G59
Data sppd!C56  =================  ='BKU SPPD'!A60
Data sppd!N56  =================  ='BKU SPPD'!B60
Data sppd!O56  =================  ='BKU SPPD'!D60
Data sppd!P56  =================  ='BKU SPPD'!G60
Data sppd!C57  =================  ='BKU SPPD'!A61
Data sppd!N57  =================  ='BKU SPPD'!B61
Data sppd!O57  =================  ='BKU SPPD'!D61
Data sppd!P57  =================  ='BKU SPPD'!G61
Data sppd!C58  =================  ='BKU SPPD'!A62
Data sppd!N58  =================  ='BKU SPPD'!B62
Data sppd!O58  =================  ='BKU SPPD'!D62
Data sppd!P58  =================  ='BKU SPPD'!G62
Daftar Penerima SPPD!I24  ======  =Menu!I20
Daftar Penerima SPPD!I25  ======  ="NIP. "&Menu!I21
Data Daftar Penerima!C8  =======  ='Data sppd'!G5
Data Daftar Penerima!D8  =======  ='Data sppd'!D5
Data Daftar Penerima!E8  =======  ='Data sppd'!C5
Data Daftar Penerima!F8  =======  ='Data sppd'!O5
Data Daftar Penerima!G8  =======  ='Data sppd'!F5
Data Daftar Penerima!H8  =======  ='Data sppd'!P5
Data Daftar Penerima!I8  =======  ='Data sppd'!M5
Data Daftar Penerima!J8  =======  ='Data sppd'!B5
Data Daftar Penerima!C9  =======  ='Data sppd'!G6
Data Daftar Penerima!D9  =======  ='Data sppd'!D6
Data Daftar Penerima!E9  =======  ='Data sppd'!C6
Data Daftar Penerima!F9  =======  ='Data sppd'!O6
Data Daftar Penerima!G9  =======  ='Data sppd'!F6
Data Daftar Penerima!H9  =======  ='Data sppd'!P6
Data Daftar Penerima!I9  =======  ='Data sppd'!M6
Data Daftar Penerima!J9  =======  ='Data sppd'!B6
Data Daftar Penerima!C10  ======  ='Data sppd'!G7
Data Daftar Penerima!D10  ======  ='Data sppd'!D7
Data Daftar Penerima!E10  ======  ='Data sppd'!C7
Data Daftar Penerima!F10  ======  ='Data sppd'!O7
Data Daftar Penerima!G10  ======  ='Data sppd'!F7
Data Daftar Penerima!H10  ======  ='Data sppd'!P7
Data Daftar Penerima!I10  ======  ='Data sppd'!M7
Data Daftar Penerima!J10  ======  ='Data sppd'!B7
Data Daftar Penerima!C11  ======  ='Data sppd'!G8
Data Daftar Penerima!D11  ======  ='Data sppd'!D8
Data Daftar Penerima!E11  ======  ='Data sppd'!C8
Data Daftar Penerima!F11  ======  ='Data sppd'!O8
Data Daftar Penerima!G11  ======  ='Data sppd'!F8
Data Daftar Penerima!H11  ======  ='Data sppd'!P8
Data Daftar Penerima!I11  ======  ='Data sppd'!M8
Data Daftar Penerima!J11  ======  ='Data sppd'!B8
Data Daftar Penerima!C12  ======  ='Data sppd'!G9
Data Daftar Penerima!D12  ======  ='Data sppd'!D9
Data Daftar Penerima!E12  ======  ='Data sppd'!C9
Data Daftar Penerima!F12  ======  ='Data sppd'!O9
Data Daftar Penerima!G12  ======  ='Data sppd'!F9
Data Daftar Penerima!H12  ======  ='Data sppd'!P9
Data Daftar Penerima!I12  ======  ='Data sppd'!M9
Data Daftar Penerima!J12  ======  ='Data sppd'!B9
Data Daftar Penerima!C13  ======  ='Data sppd'!G10
Data Daftar Penerima!D13  ======  ='Data sppd'!D10
Data Daftar Penerima!E13  ======  ='Data sppd'!C10
Data Daftar Penerima!F13  ======  ='Data sppd'!O10
Data Daftar Penerima!G13  ======  ='Data sppd'!F10
Data Daftar Penerima!H13  ======  ='Data sppd'!P10
Data Daftar Penerima!I13  ======  ='Data sppd'!M10
Data Daftar Penerima!J13  ======  ='Data sppd'!B10
Data Daftar Penerima!C14  ======  ='Data sppd'!G11
Data Daftar Penerima!D14  ======  ='Data sppd'!D11
Data Daftar Penerima!E14  ======  ='Data sppd'!C11
Data Daftar Penerima!F14  ======  ='Data sppd'!O11
Data Daftar Penerima!G14  ======  ='Data sppd'!F11
Data Daftar Penerima!H14  ======  ='Data sppd'!P11
Data Daftar Penerima!I14  ======  ='Data sppd'!M11
Data Daftar Penerima!J14  ======  ='Data sppd'!B11
Data Daftar Penerima!C15  ======  ='Data sppd'!G12
Data Daftar Penerima!D15  ======  ='Data sppd'!D12
Data Daftar Penerima!E15  ======  ='Data sppd'!C12
Data Daftar Penerima!F15  ======  ='Data sppd'!O12
Data Daftar Penerima!G15  ======  ='Data sppd'!F12
Data Daftar Penerima!H15  ======  ='Data sppd'!P12
Data Daftar Penerima!I15  ======  ='Data sppd'!M12
Data Daftar Penerima!J15  ======  ='Data sppd'!B12
Data Daftar Penerima!C16  ======  ='Data sppd'!G13
Data Daftar Penerima!D16  ======  ='Data sppd'!D13
Data Daftar Penerima!E16  ======  ='Data sppd'!C13
Data Daftar Penerima!F16  ======  ='Data sppd'!O13
Data Daftar Penerima!G16  ======  ='Data sppd'!F13
Data Daftar Penerima!H16  ======  ='Data sppd'!P13
Data Daftar Penerima!I16  ======  ='Data sppd'!M13
Data Daftar Penerima!J16  ======  ='Data sppd'!B13
Data Daftar Penerima!C17  ======  ='Data sppd'!G14
Data Daftar Penerima!D17  ======  ='Data sppd'!D14
Data Daftar Penerima!E17  ======  ='Data sppd'!C14
Data Daftar Penerima!F17  ======  ='Data sppd'!O14
Data Daftar Penerima!G17  ======  ='Data sppd'!F14
Data Daftar Penerima!H17  ======  ='Data sppd'!P14
Data Daftar Penerima!I17  ======  ='Data sppd'!M14
Data Daftar Penerima!J17  ======  ='Data sppd'!B14
Data Daftar Penerima!C18  ======  ='Data sppd'!G15
Data Daftar Penerima!D18  ======  ='Data sppd'!D15
Data Daftar Penerima!E18  ======  ='Data sppd'!C15
Data Daftar Penerima!F18  ======  ='Data sppd'!O15
Data Daftar Penerima!G18  ======  ='Data sppd'!F15
Data Daftar Penerima!H18  ======  ='Data sppd'!P15
Data Daftar Penerima!I18  ======  ='Data sppd'!M15
Data Daftar Penerima!J18  ======  ='Data sppd'!B15
Data Daftar Penerima!C19  ======  ='Data sppd'!G16
Data Daftar Penerima!D19  ======  ='Data sppd'!D16
Data Daftar Penerima!E19  ======  ='Data sppd'!C16
Data Daftar Penerima!F19  ======  ='Data sppd'!O16
Data Daftar Penerima!G19  ======  ='Data sppd'!F16
Data Daftar Penerima!H19  ======  ='Data sppd'!P16
Data Daftar Penerima!I19  ======  ='Data sppd'!M16
Data Daftar Penerima!J19  ======  ='Data sppd'!B16
Data Daftar Penerima!C20  ======  ='Data sppd'!G17
Data Daftar Penerima!D20  ======  ='Data sppd'!D17
Data Daftar Penerima!E20  ======  ='Data sppd'!C17
Data Daftar Penerima!F20  ======  ='Data sppd'!O17
Data Daftar Penerima!G20  ======  ='Data sppd'!F17
Data Daftar Penerima!H20  ======  ='Data sppd'!P17
Data Daftar Penerima!I20  ======  ='Data sppd'!M17
Data Daftar Penerima!J20  ======  ='Data sppd'!B17
Data Daftar Penerima!C21  ======  ='Data sppd'!G18
Data Daftar Penerima!D21  ======  ='Data sppd'!D18
Data Daftar Penerima!E21  ======  ='Data sppd'!C18
Data Daftar Penerima!F21  ======  ='Data sppd'!O18
Data Daftar Penerima!G21  ======  ='Data sppd'!F18
Data Daftar Penerima!H21  ======  ='Data sppd'!P18
Data Daftar Penerima!I21  ======  ='Data sppd'!M18
Data Daftar Penerima!J21  ======  ='Data sppd'!B18
Data Daftar Penerima!C22  ======  ='Data sppd'!G19
Data Daftar Penerima!D22  ======  ='Data sppd'!D19
Data Daftar Penerima!E22  ======  ='Data sppd'!C19
Data Daftar Penerima!F22  ======  ='Data sppd'!O19
Data Daftar Penerima!G22  ======  ='Data sppd'!F19
Data Daftar Penerima!H22  ======  ='Data sppd'!P19
Data Daftar Penerima!I22  ======  ='Data sppd'!M19
Data Daftar Penerima!J22  ======  ='Data sppd'!B19
Data Daftar Penerima!C23  ======  ='Data sppd'!G20
Data Daftar Penerima!D23  ======  ='Data sppd'!D20
Data Daftar Penerima!E23  ======  ='Data sppd'!C20
Data Daftar Penerima!F23  ======  ='Data sppd'!O20
Data Daftar Penerima!G23  ======  ='Data sppd'!F20
Data Daftar Penerima!H23  ======  ='Data sppd'!P20
Data Daftar Penerima!I23  ======  ='Data sppd'!M20
Data Daftar Penerima!J23  ======  ='Data sppd'!B20
Data Daftar Penerima!C24  ======  ='Data sppd'!G21
Data Daftar Penerima!D24  ======  ='Data sppd'!D21
Data Daftar Penerima!E24  ======  ='Data sppd'!C21
Data Daftar Penerima!F24  ======  ='Data sppd'!O21
Data Daftar Penerima!G24  ======  ='Data sppd'!F21
Data Daftar Penerima!H24  ======  ='Data sppd'!P21
Data Daftar Penerima!I24  ======  ='Data sppd'!M21
Data Daftar Penerima!J24  ======  ='Data sppd'!B21
Data Daftar Penerima!C25  ======  ='Data sppd'!G22
Data Daftar Penerima!D25  ======  ='Data sppd'!D22
Data Daftar Penerima!E25  ======  ='Data sppd'!C22
Data Daftar Penerima!F25  ======  ='Data sppd'!O22
Data Daftar Penerima!G25  ======  ='Data sppd'!F22
Data Daftar Penerima!H25  ======  ='Data sppd'!P22
Data Daftar Penerima!I25  ======  ='Data sppd'!M22
Data Daftar Penerima!J25  ======  ='Data sppd'!B22
Data Daftar Penerima!C26  ======  ='Data sppd'!G23
Data Daftar Penerima!D26  ======  ='Data sppd'!D23
Data Daftar Penerima!E26  ======  ='Data sppd'!C23
Data Daftar Penerima!F26  ======  ='Data sppd'!O23
Data Daftar Penerima!G26  ======  ='Data sppd'!F23
Data Daftar Penerima!H26  ======  ='Data sppd'!P23
Data Daftar Penerima!I26  ======  ='Data sppd'!M23
Data Daftar Penerima!J26  ======  ='Data sppd'!B23
Data Daftar Penerima!C27  ======  ='Data sppd'!G24
Data Daftar Penerima!D27  ======  ='Data sppd'!D24
Data Daftar Penerima!E27  ======  ='Data sppd'!C24
Data Daftar Penerima!F27  ======  ='Data sppd'!O24
Data Daftar Penerima!G27  ======  ='Data sppd'!F24
Data Daftar Penerima!H27  ======  ='Data sppd'!P24
Data Daftar Penerima!I27  ======  ='Data sppd'!M24
Data Daftar Penerima!J27  ======  ='Data sppd'!B24
Data Daftar Penerima!C28  ======  ='Data sppd'!G25
Data Daftar Penerima!D28  ======  ='Data sppd'!D25
Data Daftar Penerima!E28  ======  ='Data sppd'!C25
Data Daftar Penerima!F28  ======  ='Data sppd'!O25
Data Daftar Penerima!G28  ======  ='Data sppd'!F25
Data Daftar Penerima!H28  ======  ='Data sppd'!P25
Data Daftar Penerima!I28  ======  ='Data sppd'!M25
Data Daftar Penerima!J28  ======  ='Data sppd'!B25
Data Daftar Penerima!C29  ======  ='Data sppd'!G26
Data Daftar Penerima!D29  ======  ='Data sppd'!D26
Data Daftar Penerima!E29  ======  ='Data sppd'!C26
Data Daftar Penerima!F29  ======  ='Data sppd'!O26
Data Daftar Penerima!G29  ======  ='Data sppd'!F26
Data Daftar Penerima!H29  ======  ='Data sppd'!P26
Data Daftar Penerima!I29  ======  ='Data sppd'!M26
Data Daftar Penerima!J29  ======  ='Data sppd'!B26
Data Daftar Penerima!C30  ======  ='Data sppd'!G27
Data Daftar Penerima!D30  ======  ='Data sppd'!D27
Data Daftar Penerima!E30  ======  ='Data sppd'!C27
Data Daftar Penerima!F30  ======  ='Data sppd'!O27
Data Daftar Penerima!G30  ======  ='Data sppd'!F27
Data Daftar Penerima!H30  ======  ='Data sppd'!P27
Data Daftar Penerima!I30  ======  ='Data sppd'!M27
Data Daftar Penerima!J30  ======  ='Data sppd'!B27
Data Daftar Penerima!C31  ======  ='Data sppd'!G28
Data Daftar Penerima!D31  ======  ='Data sppd'!D28
Data Daftar Penerima!E31  ======  ='Data sppd'!C28
Data Daftar Penerima!F31  ======  ='Data sppd'!O28
Data Daftar Penerima!G31  ======  ='Data sppd'!F28
Data Daftar Penerima!H31  ======  ='Data sppd'!P28
Data Daftar Penerima!I31  ======  ='Data sppd'!M28
Data Daftar Penerima!J31  ======  ='Data sppd'!B28
Data Daftar Penerima!C32  ======  ='Data sppd'!G29
Data Daftar Penerima!D32  ======  ='Data sppd'!D29
Data Daftar Penerima!E32  ======  ='Data sppd'!C29
Data Daftar Penerima!F32  ======  ='Data sppd'!O29
Data Daftar Penerima!G32  ======  ='Data sppd'!F29
Data Daftar Penerima!H32  ======  ='Data sppd'!P29
Data Daftar Penerima!I32  ======  ='Data sppd'!M29
Data Daftar Penerima!J32  ======  ='Data sppd'!B29
Data Daftar Penerima!C33  ======  ='Data sppd'!G30
Data Daftar Penerima!D33  ======  ='Data sppd'!D30
Data Daftar Penerima!E33  ======  ='Data sppd'!C30
Data Daftar Penerima!F33  ======  ='Data sppd'!O30
Data Daftar Penerima!G33  ======  ='Data sppd'!F30
Data Daftar Penerima!H33  ======  ='Data sppd'!P30
Data Daftar Penerima!I33  ======  ='Data sppd'!M30
Data Daftar Penerima!J33  ======  ='Data sppd'!B30
Data Daftar Penerima!C34  ======  ='Data sppd'!G31
Data Daftar Penerima!D34  ======  ='Data sppd'!D31
Data Daftar Penerima!E34  ======  ='Data sppd'!C31
Data Daftar Penerima!F34  ======  ='Data sppd'!O31
Data Daftar Penerima!G34  ======  ='Data sppd'!F31
Data Daftar Penerima!H34  ======  ='Data sppd'!P31
Data Daftar Penerima!I34  ======  ='Data sppd'!M31
Data Daftar Penerima!J34  ======  ='Data sppd'!B31
Data Daftar Penerima!C35  ======  ='Data sppd'!G32
Data Daftar Penerima!D35  ======  ='Data sppd'!D32
Data Daftar Penerima!E35  ======  ='Data sppd'!C32
Data Daftar Penerima!F35  ======  ='Data sppd'!O32
Data Daftar Penerima!G35  ======  ='Data sppd'!F32
Data Daftar Penerima!H35  ======  ='Data sppd'!P32
Data Daftar Penerima!I35  ======  ='Data sppd'!M32
Data Daftar Penerima!J35  ======  ='Data sppd'!B32
Data Daftar Penerima!C36  ======  ='Data sppd'!G33
Data Daftar Penerima!D36  ======  ='Data sppd'!D33
Data Daftar Penerima!E36  ======  ='Data sppd'!C33
Data Daftar Penerima!F36  ======  ='Data sppd'!O33
Data Daftar Penerima!G36  ======  ='Data sppd'!F33
Data Daftar Penerima!H36  ======  ='Data sppd'!P33
Data Daftar Penerima!I36  ======  ='Data sppd'!M33
Data Daftar Penerima!J36  ======  ='Data sppd'!B33
Data Daftar Penerima!C37  ======  ='Data sppd'!G34
Data Daftar Penerima!D37  ======  ='Data sppd'!D34
Data Daftar Penerima!E37  ======  ='Data sppd'!C34
Data Daftar Penerima!F37  ======  ='Data sppd'!O34
Data Daftar Penerima!G37  ======  ='Data sppd'!F34
Data Daftar Penerima!H37  ======  ='Data sppd'!P34
Data Daftar Penerima!I37  ======  ='Data sppd'!M34
Data Daftar Penerima!J37  ======  ='Data sppd'!B34
Data Daftar Penerima!C38  ======  ='Data sppd'!G35
Data Daftar Penerima!D38  ======  ='Data sppd'!D35
Data Daftar Penerima!E38  ======  ='Data sppd'!C35
Data Daftar Penerima!F38  ======  ='Data sppd'!O35
Data Daftar Penerima!G38  ======  ='Data sppd'!F35
Data Daftar Penerima!H38  ======  ='Data sppd'!P35
Data Daftar Penerima!I38  ======  ='Data sppd'!M35
Data Daftar Penerima!J38  ======  ='Data sppd'!B35
Data Daftar Penerima!C39  ======  ='Data sppd'!G36
Data Daftar Penerima!D39  ======  ='Data sppd'!D36
Data Daftar Penerima!E39  ======  ='Data sppd'!C36
Data Daftar Penerima!F39  ======  ='Data sppd'!O36
Data Daftar Penerima!G39  ======  ='Data sppd'!F36
Data Daftar Penerima!H39  ======  ='Data sppd'!P36
Data Daftar Penerima!I39  ======  ='Data sppd'!M36
Data Daftar Penerima!J39  ======  ='Data sppd'!B36
Data Daftar Penerima!C40  ======  ='Data sppd'!G37
Data Daftar Penerima!D40  ======  ='Data sppd'!D37
Data Daftar Penerima!E40  ======  ='Data sppd'!C37
Data Daftar Penerima!F40  ======  ='Data sppd'!O37
Data Daftar Penerima!G40  ======  ='Data sppd'!F37
Data Daftar Penerima!H40  ======  ='Data sppd'!P37
Data Daftar Penerima!I40  ======  ='Data sppd'!M37
Data Daftar Penerima!J40  ======  ='Data sppd'!B37
Data Daftar Penerima!C41  ======  ='Data sppd'!G38
Data Daftar Penerima!D41  ======  ='Data sppd'!D38
Data Daftar Penerima!E41  ======  ='Data sppd'!C38
Data Daftar Penerima!F41  ======  ='Data sppd'!O38
Data Daftar Penerima!G41  ======  ='Data sppd'!F38
Data Daftar Penerima!H41  ======  ='Data sppd'!P38
Data Daftar Penerima!I41  ======  ='Data sppd'!M38
Data Daftar Penerima!J41  ======  ='Data sppd'!B38
Data Daftar Penerima!C42  ======  ='Data sppd'!G39
Data Daftar Penerima!D42  ======  ='Data sppd'!D39
Data Daftar Penerima!E42  ======  ='Data sppd'!C39
Data Daftar Penerima!F42  ======  ='Data sppd'!O39
Data Daftar Penerima!G42  ======  ='Data sppd'!F39
Data Daftar Penerima!H42  ======  ='Data sppd'!P39
Data Daftar Penerima!I42  ======  ='Data sppd'!M39
Data Daftar Penerima!J42  ======  ='Data sppd'!B39
Data Daftar Penerima!C43  ======  ='Data sppd'!G40
Data Daftar Penerima!D43  ======  ='Data sppd'!D40
Data Daftar Penerima!E43  ======  ='Data sppd'!C40
Data Daftar Penerima!F43  ======  ='Data sppd'!O40
Data Daftar Penerima!G43  ======  ='Data sppd'!F40
Data Daftar Penerima!H43  ======  ='Data sppd'!P40
Data Daftar Penerima!I43  ======  ='Data sppd'!M40
Data Daftar Penerima!J43  ======  ='Data sppd'!B40
Data Daftar Penerima!C44  ======  ='Data sppd'!G41
Data Daftar Penerima!D44  ======  ='Data sppd'!D41
Data Daftar Penerima!E44  ======  ='Data sppd'!C41
Data Daftar Penerima!F44  ======  ='Data sppd'!O41
Data Daftar Penerima!G44  ======  ='Data sppd'!F41
Data Daftar Penerima!H44  ======  ='Data sppd'!P41
Data Daftar Penerima!I44  ======  ='Data sppd'!M41
Data Daftar Penerima!J44  ======  ='Data sppd'!B41
Data Daftar Penerima!C45  ======  ='Data sppd'!G42
Data Daftar Penerima!D45  ======  ='Data sppd'!D42
Data Daftar Penerima!E45  ======  ='Data sppd'!C42
Data Daftar Penerima!F45  ======  ='Data sppd'!O42
Data Daftar Penerima!G45  ======  ='Data sppd'!F42
Data Daftar Penerima!H45  ======  ='Data sppd'!P42
Data Daftar Penerima!I45  ======  ='Data sppd'!M42
Data Daftar Penerima!J45  ======  ='Data sppd'!B42
Data Daftar Penerima!C46  ======  ='Data sppd'!G43
Data Daftar Penerima!D46  ======  ='Data sppd'!D43
Data Daftar Penerima!E46  ======  ='Data sppd'!C43
Data Daftar Penerima!F46  ======  ='Data sppd'!O43
Data Daftar Penerima!G46  ======  ='Data sppd'!F43
Data Daftar Penerima!H46  ======  ='Data sppd'!P43
Data Daftar Penerima!I46  ======  ='Data sppd'!M43
Data Daftar Penerima!J46  ======  ='Data sppd'!B43
Data Daftar Penerima!C47  ======  ='Data sppd'!G44
Data Daftar Penerima!D47  ======  ='Data sppd'!D44
Data Daftar Penerima!E47  ======  ='Data sppd'!C44
Data Daftar Penerima!F47  ======  ='Data sppd'!O44
Data Daftar Penerima!G47  ======  ='Data sppd'!F44
Data Daftar Penerima!H47  ======  ='Data sppd'!P44
Data Daftar Penerima!I47  ======  ='Data sppd'!M44
Data Daftar Penerima!J47  ======  ='Data sppd'!B44
Data Daftar Penerima!C48  ======  ='Data sppd'!G45
Data Daftar Penerima!D48  ======  ='Data sppd'!D45
Data Daftar Penerima!E48  ======  ='Data sppd'!C45
Data Daftar Penerima!F48  ======  ='Data sppd'!O45
Data Daftar Penerima!G48  ======  ='Data sppd'!F45
Data Daftar Penerima!H48  ======  ='Data sppd'!P45
Data Daftar Penerima!I48  ======  ='Data sppd'!M45
Data Daftar Penerima!J48  ======  ='Data sppd'!B45
Data Daftar Penerima!C49  ======  ='Data sppd'!G46
Data Daftar Penerima!D49  ======  ='Data sppd'!D46
Data Daftar Penerima!E49  ======  ='Data sppd'!C46
Data Daftar Penerima!F49  ======  ='Data sppd'!O46
Data Daftar Penerima!G49  ======  ='Data sppd'!F46
Data Daftar Penerima!H49  ======  ='Data sppd'!P46
Data Daftar Penerima!I49  ======  ='Data sppd'!M46
Data Daftar Penerima!J49  ======  ='Data sppd'!B46
Data Daftar Penerima!C50  ======  ='Data sppd'!G47
Data Daftar Penerima!D50  ======  ='Data sppd'!D47
Data Daftar Penerima!E50  ======  ='Data sppd'!C47
Data Daftar Penerima!F50  ======  ='Data sppd'!O47
Data Daftar Penerima!G50  ======  ='Data sppd'!F47
Data Daftar Penerima!H50  ======  ='Data sppd'!P47
Data Daftar Penerima!I50  ======  ='Data sppd'!M47
Data Daftar Penerima!J50  ======  ='Data sppd'!B47
Data Daftar Penerima!C51  ======  ='Data sppd'!G48
Data Daftar Penerima!D51  ======  ='Data sppd'!D48
Data Daftar Penerima!E51  ======  ='Data sppd'!C48
Data Daftar Penerima!F51  ======  ='Data sppd'!O48
Data Daftar Penerima!G51  ======  ='Data sppd'!F48
Data Daftar Penerima!H51  ======  ='Data sppd'!P48
Data Daftar Penerima!I51  ======  ='Data sppd'!M48
Data Daftar Penerima!J51  ======  ='Data sppd'!B48
Data Daftar Penerima!C52  ======  ='Data sppd'!G49
Data Daftar Penerima!D52  ======  ='Data sppd'!D49
Data Daftar Penerima!E52  ======  ='Data sppd'!C49
Data Daftar Penerima!F52  ======  ='Data sppd'!O49
Data Daftar Penerima!G52  ======  ='Data sppd'!F49
Data Daftar Penerima!H52  ======  ='Data sppd'!P49
Data Daftar Penerima!I52  ======  ='Data sppd'!M49
Data Daftar Penerima!J52  ======  ='Data sppd'!B49
Data Daftar Penerima!C53  ======  ='Data sppd'!G50
Data Daftar Penerima!D53  ======  ='Data sppd'!D50
Data Daftar Penerima!E53  ======  ='Data sppd'!C50
Data Daftar Penerima!F53  ======  ='Data sppd'!O50
Data Daftar Penerima!G53  ======  ='Data sppd'!F50
Data Daftar Penerima!H53  ======  ='Data sppd'!P50
Data Daftar Penerima!I53  ======  ='Data sppd'!M50
Data Daftar Penerima!J53  ======  ='Data sppd'!B50
Data Daftar Penerima!C54  ======  ='Data sppd'!G51
Data Daftar Penerima!D54  ======  ='Data sppd'!D51
Data Daftar Penerima!E54  ======  ='Data sppd'!C51
Data Daftar Penerima!F54  ======  ='Data sppd'!O51
Data Daftar Penerima!G54  ======  ='Data sppd'!F51
Data Daftar Penerima!H54  ======  ='Data sppd'!P51
Data Daftar Penerima!I54  ======  ='Data sppd'!M51
Data Daftar Penerima!J54  ======  ='Data sppd'!B51
Data Daftar Penerima!C55  ======  ='Data sppd'!G52
Data Daftar Penerima!D55  ======  ='Data sppd'!D52
Data Daftar Penerima!E55  ======  ='Data sppd'!C52
Data Daftar Penerima!F55  ======  ='Data sppd'!O52
Data Daftar Penerima!G55  ======  ='Data sppd'!F52
Data Daftar Penerima!H55  ======  ='Data sppd'!P52
Data Daftar Penerima!I55  ======  ='Data sppd'!M52
Data Daftar Penerima!J55  ======  ='Data sppd'!B52
Data Daftar Penerima!C56  ======  ='Data sppd'!G53
Data Daftar Penerima!D56  ======  ='Data sppd'!D53
Data Daftar Penerima!E56  ======  ='Data sppd'!C53
Data Daftar Penerima!F56  ======  ='Data sppd'!O53
Data Daftar Penerima!G56  ======  ='Data sppd'!F53
Data Daftar Penerima!H56  ======  ='Data sppd'!P53
Data Daftar Penerima!I56  ======  ='Data sppd'!M53
Data Daftar Penerima!J56  ======  ='Data sppd'!B53
Data Daftar Penerima!C57  ======  ='Data sppd'!G54
Data Daftar Penerima!D57  ======  ='Data sppd'!D54
Data Daftar Penerima!E57  ======  ='Data sppd'!C54
Data Daftar Penerima!F57  ======  ='Data sppd'!O54
Data Daftar Penerima!G57  ======  ='Data sppd'!F54
Data Daftar Penerima!H57  ======  ='Data sppd'!P54
Data Daftar Penerima!I57  ======  ='Data sppd'!M54
Data Daftar Penerima!J57  ======  ='Data sppd'!B54
Data Daftar Penerima!C58  ======  ='Data sppd'!G55
Data Daftar Penerima!D58  ======  ='Data sppd'!D55
Data Daftar Penerima!E58  ======  ='Data sppd'!C55
Data Daftar Penerima!F58  ======  ='Data sppd'!O55
Data Daftar Penerima!G58  ======  ='Data sppd'!F55
Data Daftar Penerima!H58  ======  ='Data sppd'!P55
Data Daftar Penerima!I58  ======  ='Data sppd'!M55
Data Daftar Penerima!J58  ======  ='Data sppd'!B55
Data Daftar Penerima!C59  ======  ='Data sppd'!G56
Data Daftar Penerima!D59  ======  ='Data sppd'!D56
Data Daftar Penerima!E59  ======  ='Data sppd'!C56
Data Daftar Penerima!F59  ======  ='Data sppd'!O56
Data Daftar Penerima!G59  ======  ='Data sppd'!F56
Data Daftar Penerima!H59  ======  ='Data sppd'!P56
Data Daftar Penerima!I59  ======  ='Data sppd'!M56
Data Daftar Penerima!J59  ======  ='Data sppd'!B56
Data Daftar Penerima!C60  ======  ='Data sppd'!G57
Data Daftar Penerima!D60  ======  ='Data sppd'!D57
Data Daftar Penerima!E60  ======  ='Data sppd'!C57
Data Daftar Penerima!F60  ======  ='Data sppd'!O57
Data Daftar Penerima!G60  ======  ='Data sppd'!F57
Data Daftar Penerima!H60  ======  ='Data sppd'!P57
Data Daftar Penerima!I60  ======  ='Data sppd'!M57
Data Daftar Penerima!J60  ======  ='Data sppd'!B57
Data Daftar Penerima!C61  ======  ='Data sppd'!G58
Data Daftar Penerima!D61  ======  ='Data sppd'!D58
Data Daftar Penerima!E61  ======  ='Data sppd'!C58
Data Daftar Penerima!F61  ======  ='Data sppd'!O58
Data Daftar Penerima!G61  ======  ='Data sppd'!F58
Data Daftar Penerima!H61  ======  ='Data sppd'!P58
Data Daftar Penerima!I61  ======  ='Data sppd'!M58
Data Daftar Penerima!J61  ======  ='Data sppd'!B58
```
