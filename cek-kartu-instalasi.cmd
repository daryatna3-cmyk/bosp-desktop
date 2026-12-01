@echo off
setlocal
rem ===========================================================================
rem  cek-kartu-instalasi.cmd  -  MELIHAT kartu "Proses Instalasi" tanpa memasang
rem  apa pun. Kartu dijalankan dari skrip milik aplikasi yang SEDANG terpasang,
rem  lalu penanda palsu ditulis setelah 18 detik supaya kartu menutup sendiri
rem  seolah pemasangan selesai.
rem
rem  Cara pakai: klik dua kali. Tidak ada berkas aplikasi yang diubah.
rem ===========================================================================
set "APPDIR=%LOCALAPPDATA%\Programs\Kertas Kerja BOSP"
set "SKRIP=%APPDIR%\resources\app\lib\pasang-ui.ps1"
set "IKON=%APPDIR%\resources\app\sample\ref\icon untuk pembaharuan\Ikon Instal Pembaharuan.png"
set "MARKER=%TEMP%\bosp-lihat-kartu.txt"
set "LOG=%TEMP%\bosp-lihat-kartu.log"
rem  explorer.exe dipakai sebagai pengganti exe BOSP supaya uji ini tidak membuka aplikasi.
set "APP=C:\Windows\explorer.exe"

if not exist "%SKRIP%" (
  echo Skrip kartu tidak ditemukan:
  echo   %SKRIP%
  echo Aplikasi BOSP belum terpasang di folder itu.
  pause
  exit /b 1
)

if exist "%MARKER%" del "%MARKER%"
if exist "%LOG%" del "%LOG%"

echo Menampilkan kartu instalasi... akan menutup sendiri sekitar 20 detik.
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Sleep -Seconds 18; Set-Content -LiteralPath '%MARKER%' -Value '0' -Encoding ASCII"

powershell -NoProfile -ExecutionPolicy Bypass -File "%SKRIP%" -Aplikasi "%APP%" -Penanda "%MARKER%" -Tema terang -PerkiraanDetik 20 -UkuranByte 252114840 -IkonPasang "%IKON%" -Log "%LOG%"

echo.
echo --- catatan kartu ---
if exist "%LOG%" (type "%LOG%") else (echo catatan tidak terbentuk)
if exist "%MARKER%" del "%MARKER%"
echo.
pause