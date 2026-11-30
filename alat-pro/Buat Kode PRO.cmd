@echo off
chcp 65001 >nul
title Pembuat Kode Aktivasi PRO
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js tidak ditemukan di PATH.
  echo   Install Node.js dulu, atau jalankan lewat npm: npm run alat:kode-pro
  echo.
  pause
  exit /b 1
)

node "%~dp0server-kode-pro.js" --buka
if errorlevel 1 pause
