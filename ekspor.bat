@echo off
title BOSP - Ekspor Data Supabase
cd /d "%~dp0"
echo ============================================
echo   Ekspor data lama dari Supabase
echo   (butuh internet, dijalankan sekali saja)
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js tidak ditemukan. Install dulu dari https://nodejs.org
    pause
    exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\ekspor-panduan.ps1"
echo.
pause
