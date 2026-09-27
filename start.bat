@echo off
title BOSP PDF Mapper
cd /d "%~dp0"
echo ============================================
echo   BOSP PDF Mapper
echo   Buka browser: http://localhost:3000
echo   Tekan Ctrl+C untuk menghentikan server
echo ============================================
echo.

REM Cek Node.js terpasang
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js tidak ditemukan. Install dulu dari https://nodejs.org
    pause
    exit /b 1
)

REM ---------------------------------------------------------------------------
REM Server sudah jalan? Jangan dinyalakan dua kali.
REM `node server.js` yang kedua akan gagal dengan EADDRINUSE (:3000 sudah dipakai)
REM dan di layar hanya tampak "error" - padahal aplikasinya justru sedang hidup.
REM Jadi diperiksa dulu; kalau sudah ada, cukup dibuka browsernya.
REM ---------------------------------------------------------------------------
set "PIDLAMA="
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /r /c:"LISTENING" ^| findstr ":3000 "') do set "PIDLAMA=%%p"
if defined PIDLAMA (
    echo [INFO] Server SUDAH BERJALAN di http://localhost:3000  ^(PID %PIDLAMA%^)
    echo        Tidak perlu dinyalakan lagi - jendela ini bisa ditutup.
    echo        Kalau memang mau memulai ulang, matikan dulu yang lama:
    echo            taskkill /PID %PIDLAMA% /F
    echo.
    echo        Membuka browser...
    start "" "http://localhost:3000"
    pause
    exit /b 0
)

REM Install dependency jika node_modules belum ada
if not exist "node_modules" (
    echo [INFO] node_modules belum ada, menjalankan npm install...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install gagal. Coba manual: npm install
        pause
        exit /b 1
    )
)

echo [INFO] Menjalankan server...
echo        (Hentikan dengan Ctrl+C, JANGAN tutup jendela pakai tombol X -
echo         kalau ditutup pakai X, proses node bisa tertinggal dan memegang port 3000.)
echo.
call npm start
pause
