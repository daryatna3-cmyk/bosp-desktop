@echo off
setlocal
title BOSP - Siapkan Berkas Rilis
cd /d "%~dp0"

echo ============================================
echo   Siapkan berkas unggahan pembaruan
echo ============================================
echo.
echo Taruh installer hasil build di folder ini dulu (mis. BOSP-Setup-1.1.0.exe),
echo lalu jalankan:
echo.
echo   siapkan-rilis.bat BOSP-Setup-1.1.0.exe 1.1.0 "Catatan perubahan"
echo.
echo Contoh:
echo   siapkan-rilis.bat BOSP-Setup-1.1.0.exe 1.1.0 "Perbaikan tampilan login"
echo.

if "%~1"=="" (
    echo [INFO] Belum ada argumen. Jalankan seperti contoh di atas.
    pause
    exit /b 1
)

set EXE=%~1
set VERSI=%~2
set CATATAN=%~3

if "%VERSI%"=="" (
    echo [MASALAH] Versi belum diisi. Contoh: siapkan-rilis.bat %EXE% 1.1.0 "catatan"
    pause
    exit /b 1
)

node scripts\siapkan-rilis.js --exe "%EXE%" --versi "%VERSI%" --catatan "%CATATAN%"
echo.
pause
endlocal
