#Requires -Version 5.1
<#
.SYNOPSIS
   Membuat sertifikat penanda tangan kode (self-signed) untuk installer BOSP.

.DESCRIPTION
   Sertifikat ini dipakai build.ps1 untuk menandatangani installer, sehingga
   Windows mengenali siapa penerbitnya dan tidak lagi menulis "Unknown publisher".

   PENTING — batas kemampuannya, jangan salah paham:
     * Sertifikat self-signed HANYA dipercaya di komputer yang sudah dipasangi
       sertifikat publiknya (lihat scripts/pasang-kepercayaan-kode.ps1).
     * Di komputer yang belum dipasangi, Windows TETAP menulis "Unknown publisher".
     * Satu-satunya cara hilang di SEMUA komputer tanpa memasang apa pun adalah
       sertifikat dari CA publik (OV/EV code signing, berbayar tahunan).

   Berkas hasil:
     <OutDir>\bosp-kode.pfx  -> dipakai build.ps1 (-CertPath). RAHASIA, jangan dibagikan.
     <OutDir>\bosp-kode.cer  -> dipasang di laptop sekolah (boleh dibagikan).

.PARAMETER Nama
   Nama penerbit yang tampil di Windows, mis. "Kertas Kerja BOSP".

.PARAMETER Password
   Kata sandi .pfx. Wajib: .pfx tanpa sandi ditolak alat penanda tangan.

.PARAMETER OutDir
   Folder hasil. Bawaan: <project>\sertifikat.

.PARAMETER Tahun
   Masa berlaku sertifikat dalam tahun. Bawaan 3.

.EXAMPLE
   .\scripts\buat-sertifikat-kode.ps1 -Password 'ganti-sandi-ini'
#>
[CmdletBinding()]
param(
  [string]$Nama = 'Kertas Kerja BOSP',
  [Parameter(Mandatory = $true)][string]$Password,
  [string]$OutDir,
  [int]$Tahun = 3
)

$ErrorActionPreference = 'Stop'
if (-not $OutDir) {
  $OutDir = Join-Path (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)) 'sertifikat'
}
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

Write-Host "Membuat sertifikat penanda tangan kode untuk: $Nama" -ForegroundColor Cyan

# EKU 1.3.6.1.5.5.7.3.3 = Code Signing. Tanpa EKU ini sertifikat tidak bisa
# menandatangani EXE (signtool menolak dengan "no usable signing certificate").
$cert = New-SelfSignedCertificate `
  -Type CodeSigningCert `
  -Subject "CN=$Nama" `
  -KeyUsage DigitalSignature `
  -KeyLength 3072 `
  -HashAlgorithm SHA256 `
  -TextExtension @('2.5.29.37={text}1.3.6.1.5.5.7.3.3', '2.5.29.19={text}') `
  -CertStoreLocation 'Cert:\CurrentUser\My' `
  -NotAfter (Get-Date).AddYears($Tahun)

$pfx = Join-Path $OutDir 'bosp-kode.pfx'
$cer = Join-Path $OutDir 'bosp-kode.cer'
$sandi = ConvertTo-SecureString -String $Password -Force -AsPlainText

Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $sandi | Out-Null
Export-Certificate  -Cert $cert -FilePath $cer | Out-Null

Write-Host ''
Write-Host 'SELESAI' -ForegroundColor Green
Write-Host ("  Subjek     : {0}" -f $cert.Subject) 'Green'
Write-Host ("  Thumbprint : {0}" -f $cert.Thumbprint) 'Green'
Write-Host ("  Berlaku    : {0:yyyy-MM-dd} s/d {1:yyyy-MM-dd}" -f $cert.NotBefore, $cert.NotAfter) 'Green'
Write-Host ("  .pfx       : {0}   (RAHASIA - jangan di-commit/dibagikan)" -f $pfx)
Write-Host ("  .cer       : {0}   (boleh dibagikan ke laptop sekolah)" -f $cer)
Write-Host ''
Write-Host 'Langkah berikutnya:' -ForegroundColor Cyan
Write-Host '  1. Build bertanda tangan:'
Write-Host ("       .\build.ps1 -CertPath `"{0}`" -CertPassword '<sandi>'" -f $pfx)
Write-Host '  2. Di setiap laptop sekolah, jalankan sebagai Administrator:'
Write-Host ("       .\scripts\pasang-kepercayaan-kode.ps1 -Cer `"{0}`"" -f $cer)
Write-Host ''
Write-Host 'Tanpa langkah 2, laptop itu TETAP menulis "Unknown publisher".' -ForegroundColor Yellow
