# cek-panduan.ps1 — tanya URL & kunci, lalu jalankan pemeriksaan tanpa ekspor.
# Kunci tidak ditampilkan dan tidak ditulis ke berkas.

$ErrorActionPreference = 'Stop'
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

Write-Host 'Masukkan lagi URL dan service role key Supabase.'
Write-Host 'Hasilnya hanya menampilkan bentuk kunci, bukan isinya.'
Write-Host ''

$url = Read-Host 'Project URL'
if ([string]::IsNullOrWhiteSpace($url)) { Write-Host 'URL kosong.'; exit 1 }
$url = $url.Trim().TrimEnd('/')

$secure = Read-Host 'Service role key (ketikan tidak terlihat)' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
if ([string]::IsNullOrWhiteSpace($key)) { Write-Host 'Kunci kosong.'; exit 1 }

$env:SUPABASE_URL = $url
$env:SUPABASE_SERVICE_ROLE_KEY = $key.Trim()
try {
  & node 'scripts\cek-supabase.js'
  $kode = $LASTEXITCODE
} finally {
  Remove-Item Env:\SUPABASE_URL -ErrorAction SilentlyContinue
  Remove-Item Env:\SUPABASE_SERVICE_ROLE_KEY -ErrorAction SilentlyContinue
  $key = $null
}
exit $kode
