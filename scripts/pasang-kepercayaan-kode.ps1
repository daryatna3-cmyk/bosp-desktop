#Requires -Version 5.1
<#
.SYNOPSIS
   Memasang sertifikat publik BOSP sebagai sertifikat terpercaya di laptop ini.

.DESCRIPTION
   Dijalankan SEKALI di setiap laptop yang akan memasang aplikasi BOSP. Tanpa langkah
   ini, Windows menulis "Unknown publisher" saat installer dijalankan, karena
   sertifikatnya diterbitkan sendiri (self-signed) sehingga rantainya berakhir di akar
   yang tidak dikenal Windows.

   Dua tempat pemasangan, keduanya perlu:
     * Trusted Root Certification Authorities -> membuat rantai sertifikat dianggap sah
     * Trusted Publishers                      -> membuat penerbitnya dikenali

   Skrip ini memilih tempat pemasangan sendiri:
     * dijalankan sebagai Administrator -> untuk SEMUA pengguna laptop (paling tuntas)
     * tanpa Administrator               -> hanya untuk pengguna yang sedang login
       (cukup, karena installer BOSP dipasang per pengguna: perMachine=false)

.PARAMETER Cer
   Berkas .cer hasil scripts/buat-sertifikat-kode.ps1.

.PARAMETER Mesin
   Paksa pemasangan untuk semua pengguna. Butuh Administrator.

.PARAMETER Hapus
   Cabut kembali sertifikatnya dari kedua tempat.

.EXAMPLE
   .\scripts\pasang-kepercayaan-kode.ps1 -Cer .\sertifikat\bosp-kode.cer
#>
[CmdletBinding()]
param(
  [string]$Cer,
  [switch]$Mesin,
  [switch]$Hapus
)

$ErrorActionPreference = 'Stop'

$admin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
  [Security.Principal.WindowsBuiltInRole]::Administrator)

if ($Mesin -and -not $admin) {
  Write-Host 'Pilihan -Mesin butuh Administrator. Jalankan PowerShell sebagai Administrator,' -ForegroundColor Red
  Write-Host 'atau lepaskan -Mesin untuk memasang hanya bagi pengguna ini.' -ForegroundColor Red
  exit 1
}

if ($admin -or $Mesin) {
  $lokasi = @('Cert:\LocalMachine\Root', 'Cert:\LocalMachine\TrustedPublisher')
  $lingkup = 'SEMUA pengguna laptop ini'
} else {
  $lokasi = @('Cert:\CurrentUser\Root', 'Cert:\CurrentUser\TrustedPublisher')
  $lingkup = 'pengguna yang sedang login saja'
}

if ($Hapus) {
  $n = 0
  foreach ($l in $lokasi) {
    Get-ChildItem $l -ErrorAction SilentlyContinue | Where-Object { $_.Subject -like '*Kertas Kerja BOSP*' } | ForEach-Object {
      Remove-Item -LiteralPath $_.PSPath -Force
      $n++
      Write-Host ("  dicabut dari {0}: {1}" -f $l, $_.Thumbprint)
    }
  }
  Write-Host ("Selesai. {0} entri dicabut." -f $n) -ForegroundColor Green
  exit 0
}

if (-not $Cer) { throw 'Sebutkan berkas sertifikatnya: -Cer .\sertifikat\bosp-kode.cer' }
if (-not (Test-Path -LiteralPath $Cer)) { throw "Berkas tidak ditemukan: $Cer" }

$jalur = (Resolve-Path -LiteralPath $Cer).Path
$sert = New-Object System.Security.Cryptography.X509Certificates.X509Certificate2($jalur)

Write-Host ("Memasang sertifikat untuk: {0}" -f $lingkup) -ForegroundColor Cyan
foreach ($l in $lokasi) {
  Import-Certificate -FilePath $jalur -CertStoreLocation $l | Out-Null
  Write-Host ("  dipasang ke {0}" -f $l) -ForegroundColor Green
}

Write-Host ''
Write-Host 'SELESAI' -ForegroundColor Green
Write-Host ("  Subjek     : {0}" -f $sert.Subject)
Write-Host ("  Thumbprint : {0}" -f $sert.Thumbprint)
Write-Host ("  Berlaku    : {0:yyyy-MM-dd} s/d {1:yyyy-MM-dd}" -f $sert.NotBefore, $sert.NotAfter)

# Bukti, bukan janji: sertifikat yang barusan dipasang langsung dipakai memeriksa
# installer kalau berkasnya ada di folder dist.
$installer = Get-ChildItem (Join-Path (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)) 'dist') `
  -Filter 'BOSP-Setup-*.exe' -File -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($installer) {
  $sig = Get-AuthenticodeSignature -LiteralPath $installer.FullName
  Write-Host ''
  Write-Host ("Pemeriksaan installer: {0}" -f $installer.Name) -ForegroundColor Cyan
  Write-Host ("  Status         : {0}" -f $sig.Status) $(if ($sig.Status -eq 'Valid') { 'Green' } else { 'Yellow' })
  Write-Host ("  Penanda tangan : {0}" -f $sig.SignerCertificate.Subject)
  if ($sig.Status -ne 'Valid') {
    Write-Host '  Catatan: kalau pemasangan tadi hanya untuk pengguna ini, status Valid baru' -ForegroundColor Yellow
    Write-Host '  terlihat pada pemeriksaan sebagai pengguna tersebut.' -ForegroundColor Yellow
  }
}

Write-Host ''
Write-Host 'Catatan: kalau installer DIBUAT ULANG dengan sertifikat berbeda,' -ForegroundColor Yellow
Write-Host 'pasang lagi .cer yang baru di laptop ini.' -ForegroundColor Yellow
