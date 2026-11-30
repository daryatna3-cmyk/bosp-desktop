@echo off
chcp 65001 >nul
title Buat Pintasan Desktop - Kode Aktivasi PRO
cd /d "%~dp0"

if not exist "%~dp0gembok.ico" (
  echo.
  echo   Berkas ikon gembok.ico tidak ada di folder ini.
  echo   Jalankan ulang dari folder alat-pro.
  echo.
  pause
  exit /b 1
)

if not exist "%~dp0Buat Kode PRO.cmd" (
  echo.
  echo   Berkas "Buat Kode PRO.cmd" tidak ditemukan.
  echo.
  pause
  exit /b 1
)

echo.
echo   Membuat pintasan "Kode Aktivasi PRO" di Desktop...
echo   (jalankan berkas ini lagi kalau folder proyek ini dipindah atau diganti nama)

powershell -NoProfile -ExecutionPolicy Bypass -Command "$alat = (Resolve-Path -LiteralPath '%~dp0').Path; $d = [Environment]::GetFolderPath('Desktop'); if (-not $d) { Write-Host '  Desktop tidak ditemukan.'; exit 1 }; $lnk = Join-Path $d 'Kode Aktivasi PRO.lnk'; $ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut($lnk); $s.TargetPath = (Join-Path $alat 'Buat Kode PRO.cmd'); $s.WorkingDirectory = $alat; $s.IconLocation = (Join-Path $alat 'gembok.ico') + ',0'; $s.Description = 'Pembuat kode aktivasi paket PRO Kertas Kerja BOSP'; $s.WindowStyle = 1; $s.Save(); if (Test-Path -LiteralPath $lnk) { Write-Host ''; Write-Host ('  Selesai: ' + $lnk); Write-Host '  Klik dua kali pintasan itu untuk membuka alat.'; exit 0 } else { Write-Host '  Gagal membuat pintasan.'; exit 1 }"

if errorlevel 1 (
  echo.
  echo   Pintasan gagal dibuat. Coba jalankan berkas ini dengan klik kanan
  echo   lalu "Run as administrator", atau buat pintasannya manual.
  echo.
  pause
  exit /b 1
)

echo.
pause
