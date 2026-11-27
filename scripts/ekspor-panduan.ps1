# ekspor-panduan.ps1 — panduan ekspor data Supabase (Tahap 5).
#
# Dipanggil oleh ekspor.bat. Tugasnya:
#   1. minta URL project Supabase
#   2. minta service role key (disamarkan, tidak ditampilkan)
#   3. jalankan scripts/ekspor-supabase.js
#   4. hapus kredensial dari sesi ini setelah selesai
#
# Kunci TIDAK ditulis ke berkas mana pun dan tidak masuk ke folder project.

$ErrorActionPreference = 'Stop'
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

Write-Host '============================================'
Write-Host '  Ekspor data dari Supabase (sekali saja)'
Write-Host '============================================'
Write-Host ''
Write-Host 'Ambil dua nilai ini di dashboard Supabase:'
Write-Host '  Project Settings (ikon gerigi) -> API'
Write-Host '   - Project URL          (mis. https://abcd1234.supabase.co)'
Write-Host '   - service_role secret  (bagian "Project API keys")'
Write-Host ''
Write-Host 'PERINGATAN: service_role adalah kunci rahasia penuh.'
Write-Host 'Jangan dikirim lewat chat, jangan disimpan di folder project.'
Write-Host ''

$url = Read-Host 'Project URL'
if ([string]::IsNullOrWhiteSpace($url)) {
  Write-Host 'URL kosong — dibatalkan.'
  exit 1
}
$url = $url.Trim().TrimEnd('/')
if ($url -notmatch '^https?://') {
  Write-Host 'URL harus dimulai dengan https:// — dibatalkan.'
  exit 1
}

$secure = Read-Host 'Service role key (ketikan tidak terlihat)' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
if ([string]::IsNullOrWhiteSpace($key)) {
  Write-Host 'Key kosong — dibatalkan.'
  exit 1
}

$env:SUPABASE_URL = $url
$env:SUPABASE_SERVICE_ROLE_KEY = $key.Trim()
$tanggal = Get-Date -Format 'yyyy-MM-dd'
$out = Join-Path $env:USERPROFILE "Desktop\bosp-export-$tanggal.bosp"

Write-Host ''
Write-Host '[1/2] Memeriksa URL dan kunci...'
& node 'scripts\cek-supabase.js'
$cek = $LASTEXITCODE
if ($cek -ne 0) {
  Write-Host ''
  Write-Host 'Pemeriksaan gagal — ekspor dibatalkan supaya tidak mengulang galat yang sama.'
  Remove-Item Env:\SUPABASE_URL -ErrorAction SilentlyContinue
  Remove-Item Env:\SUPABASE_SERVICE_ROLE_KEY -ErrorAction SilentlyContinue
  exit 1
}
Write-Host ''
Write-Host '[2/2] Membaca tabel (hanya membaca)...'
try {
  & node "scripts\ekspor-supabase.js" --out $out
  $kode = $LASTEXITCODE
} finally {
  Remove-Item Env:\SUPABASE_URL -ErrorAction SilentlyContinue
  Remove-Item Env:\SUPABASE_SERVICE_ROLE_KEY -ErrorAction SilentlyContinue
  $key = $null
}

Write-Host ''
if ($kode -eq 0) {
  Write-Host "Berkas ekspor siap: $out"
  Write-Host 'Langkah berikutnya (di komputer desktop):'
  Write-Host "  node scripts\impor-bosp.js --from `"$out`" --dry-run"
} else {
  Write-Host "Ekspor gagal (kode $kode). Periksa pesan di atas."
}
exit $kode
