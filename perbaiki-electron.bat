@echo off
setlocal EnableDelayedExpansion
title BOSP - Perbaiki Electron
cd /d "%~dp0"

echo ============================================
echo   Perbaiki pemasangan Electron
echo   Gejala: "Electron failed to install correctly"
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [MASALAH] Node.js tidak ditemukan. Pasang Node.js LTS dulu.
    pause
    exit /b 1
)

echo [1/3] Menghapus paket Electron yang tidak lengkap...
if exist "node_modules\electron" rmdir /s /q "node_modules\electron"

echo [2/3] Memasang ulang Electron ^(unduh ~110 MB, butuh internet^)...
call npm install electron@38 --save-dev --no-audit --no-fund
if errorlevel 1 (
    echo.
    echo [MASALAH] Pemasangan gagal. Periksa internet/antivirus, lalu ulangi.
    pause
    exit /b 1
)

echo [3/3] Memeriksa hasil...
if exist "node_modules\electron\dist\electron.exe" (
    echo.
    echo SELESAI. Electron terpasang.
    echo Jalankan desktop.bat.
    echo.
) else (
    echo.
    echo [MASALAH] Masih belum lengkap.
    echo Tanpa internet: salin folder node_modules\electron\dist dari laptop lain
    echo ke  %CD%\node_modules\electron\dist
    echo.
)
pause
endlocal
