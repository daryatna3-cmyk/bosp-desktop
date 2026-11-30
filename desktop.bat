@echo off
chcp 65001 >nul
title Kertas Kerja BOSP - Mode Pengembangan
cd /d "%~dp0"

rem ---------------------------------------------------------------
rem  Menjalankan aplikasi dari kode sumber (mode pengembangan).
rem  Bukan aplikasi hasil instalasi. Jendela ini boleh ditutup
rem  setelah aplikasinya terbuka.
rem ---------------------------------------------------------------

set "AKAR=%~dp0"
if "%AKAR:~-1%"=="\" set "AKAR=%AKAR:~0,-1%"
set "ELEKTRON=%AKAR%\node_modules\electron\dist\electron.exe"

if not exist "%ELEKTRON%" (
  echo.
  echo   Electron belum terpasang di folder ini.
  echo.
  echo   Jalankan sekali di folder proyek:
  echo     npm install
  echo.
  pause
  exit /b 1
)

if not exist "%AKAR%\package.json" (
  echo.
  echo   package.json tidak ditemukan. Jalankan berkas ini dari folder proyek BOSP.
  echo.
  pause
  exit /b 1
)

rem Aplikasi hasil instalasi memakai kunci satu-instance yang sama, jadi
rem kalau ia sedang terbuka, yang difokuskan malah versi instalasi.
tasklist /FI "IMAGENAME eq Kertas Kerja BOSP.exe" /NH 2>nul | find /I "Kertas" >nul
if not errorlevel 1 (
  echo.
  echo   PERHATIAN: aplikasi Kertas Kerja BOSP hasil instalasi sedang berjalan.
  echo   Tutup dulu jendelanya, kalau tidak yang muncul tetap versi instalasi.
  echo.
  timeout /t 6 /nobreak >nul
)

echo.
echo   Membuka Kertas Kerja BOSP versi pengembangan...
echo   Folder : %AKAR%
echo.

start "" "%ELEKTRON%" "%AKAR%"
exit /b 0
