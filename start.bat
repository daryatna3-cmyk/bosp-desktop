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
call npm start
pause
