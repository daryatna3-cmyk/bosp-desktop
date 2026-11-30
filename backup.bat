@echo off
title BOSP PDF Mapper - Backup Sekarang
cd /d "%~dp0"
echo ============================================
echo   BOSP PDF Mapper - Backup Sekarang
echo   Cadangan disimpan di %%APPDATA%%\BOSP\backup
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js tidak ditemukan.
    pause
    exit /b 1
)

node scripts\backup-now.js
echo.
pause
