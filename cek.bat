@echo off
title BOSP - Cek Kunci Supabase
cd /d "%~dp0"
echo ============================================
echo   Cek URL ^& kunci Supabase
echo   (tidak mengekspor apa pun)
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js tidak ditemukan.
    pause
    exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\cek-panduan.ps1"
echo.
pause
