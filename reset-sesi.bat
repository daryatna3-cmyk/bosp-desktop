@echo off
title Reset Sesi Login BOSP
cd /d "%~dp0"
echo ============================================
echo   RESET SESI LOGIN - BOSP PDF Mapper
echo ============================================
echo.
echo Pakai ini kalau login DITOLAK dengan pesan:
echo   "Akun ini sedang aktif di perangkat atau browser lain."
echo.
echo Sebabnya: server masih menyimpan sesi lama (masa berlakunya 7 hari),
echo sedangkan browser Anda sudah tidak memegang cookie sesi itu. Karena
echo aturannya satu akun satu sesi aktif, login baru ditolak terus dan
echo Anda tidak bisa keluar lewat aplikasi untuk melepasnya.
echo.
echo Skrip ini: hentikan server - hapus data sesi (dibackup dulu) -
echo nyalakan server lagi. Setelah itu Anda bisa login seperti biasa.
echo.
set /p LANJUT=Lanjutkan? (Y/N):
if /i not "%LANJUT%"=="Y" (
    echo Dibatalkan.
    pause
    exit /b 0
)

set "PIDLAMA="
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /r /c:"LISTENING" ^| findstr ":3000 "') do set "PIDLAMA=%%p"
if defined PIDLAMA (
    echo [INFO] Menghentikan server lama ^(PID %PIDLAMA%^)...
    taskkill /PID %PIDLAMA% /T /F >nul 2>nul
    timeout /t 2 /nobreak >nul
) else (
    echo [INFO] Tidak ada server yang sedang berjalan.
)

if exist "data\sessions.json" (
    copy /y "data\sessions.json" "data\sessions.json.bak" >nul
    del /q "data\sessions.json"
    echo [INFO] Data sesi lama dihapus. Backup: data\sessions.json.bak
) else (
    echo [INFO] Tidak ada data\sessions.json - sudah bersih.
)

echo.
echo [INFO] Menyalakan server kembali...
call "%~dp0start.bat"
