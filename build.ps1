#Requires -Version 5.1
<#
.SYNOPSIS
   Build installer BOSP dengan SEMUA folder kerja DAN cache dipindah ke drive D:.

.DESCRIPTION
   Kenapa skrip ini ada: `electron-builder` menyiapkan installer NSIS di %TEMP%
   (folder nsXXXX.tmp berisi app-64.7z + 7z-out, sekitar 0,8-1 GB per percobaan),
   dan menyimpan unduhan alat bantunya di %LOCALAPPDATA%\electron-builder\Cache.
   Kalau build gagal di tengah, folder %TEMP% itu TIDAK dihapus, sehingga drive C:
   menyusut terus setiap kali build. Terukur 2026-11-30: 76 folder = 20 GB.

   Skrip ini:
     1. mengarahkan TEMP/TMP ke D:\bosp-temp selama build,
     2. mengarahkan SEMUA cache build ke D:\bosp-cache (electron, electron-builder,
        npm) supaya C: tidak lagi tersentuh sama sekali,
     3. menjalankan `npm run nsis:patch` lalu `npm run dist`,
     4. membersihkan folder kerja temp di akhir — termasuk saat build gagal,
        (folder cache SENGAJA dibiarkan supaya build berikutnya tidak mengunduh ulang
         Electron 130 MB; hapus manual kalau mau ruangnya kembali),
     5. menandatangani installer kalau sertifikatnya diberikan,
     6. memeriksa hasil tanda tangan, lalu mencetak sha256 untuk manifest pembaruan,
     7. melaporkan ruang C: dan ukuran cache C: sebelum/sesudah sebagai bukti.

.PARAMETER TempRoot
   Folder kerja sementara saat build. Bawaan D:\bosp-temp. Dikosongkan di akhir,
   foldernya sendiri tetap ada.

.PARAMETER CacheRoot
   Folder cache build (electron zip, nsis, winCodeSign, npm). Bawaan D:\bosp-cache.
   Isinya TIDAK dihapus otomatis.

.PARAMETER SkipPatch
   Lewati `nsis:patch` (mis. build ulang cepat setelah patch sudah dijalankan).

.PARAMETER KeepTemp
   Jangan hapus folder kerja temp di akhir (untuk menelusuri build yang gagal).

.PARAMETER CertPath
   Berkas sertifikat penanda tangan kode (.pfx). Kalau diisi, installer ditandatangani.
   Kalau kosong, variabel lingkungan CSC_LINK / CSC_KEY_PASSWORD yang dipakai.

.PARAMETER CertPassword
   Kata sandi .pfx. Kalau kosong, diambil dari CSC_KEY_PASSWORD.

.PARAMETER NamaSertifikat
   Nama subjek sertifikat yang sudah terpasang di penyimpanan Windows
   (Cert:\CurrentUser\My), mis. "Next's Studio". Dipakai kalau .pfx dan sandinya
   tidak tersedia: tidak ada kunci pribadi yang disalin ke folder proyek.

.PARAMETER TsaServer
   Server timestamp penanda tangan. Bawaan http://timestamp.digicert.com.
   Kalau server ini tidak terjangkau (DNS/proksi memblokir), build TETAP jalan
   tanpa cap waktu: tanda tangannya sah, hanya masa berlakunya ikut tanggal
   sertifikat, bukan tanggal penandatanganan.

.PARAMETER TanpaTimestamp
   Paksa tanpa cap waktu, tanpa memeriksa server lebih dulu.

.EXAMPLE
   .\build.ps1
   Build penuh, bersih-bersih otomatis, tanpa tanda tangan.

.EXAMPLE
   .\build.ps1 -CertPath .\sertifikat\bosp.pfx -CertPassword 'rahasia'
   Build penuh + installer ditandatangani, lalu hasil tanda tangannya diperiksa.

.EXAMPLE
   .\build.ps1 -KeepTemp
   Build penuh, folder D:\bosp-temp dibiarkan untuk diperiksa.
#>
[CmdletBinding()]
param(
  [string]$TempRoot = 'D:\bosp-temp',
  [string]$CacheRoot = 'D:\bosp-cache',
  [switch]$SkipPatch,
  [switch]$KeepTemp,
  [string]$CertPath,
  [string]$CertPassword,
  [string]$NamaSertifikat,
  [string]$TsaServer = 'http://timestamp.digicert.com',
  [switch]$TanpaTimestamp
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot

function Tulis($teks, $warna = 'Gray') { Write-Host $teks -ForegroundColor $warna }

function UkuranFolder($path) {
  if (-not (Test-Path -LiteralPath $path)) { return 0 }
  $s = (Get-ChildItem -LiteralPath $path -Recurse -Force -File -ErrorAction SilentlyContinue |
        Measure-Object -Property Length -Sum).Sum
  if ($null -eq $s) { return 0 } else { return $s }
}

# Folder dibuat dengan jalur cadangan: sebagian lingkungan (sesi terbatas / Group
# Policy) melarang membuat folder di akar drive. Cadangannya folder di dalam project,
# yang tetap berada di D: sehingga C: tidak tersentuh.
function SiapkanFolder($path, $nama) {
  if (Test-Path -LiteralPath $path) { return $path }
  try {
    New-Item -ItemType Directory -Force -Path $path -ErrorAction Stop | Out-Null
    Tulis "Folder $nama dibuat: $path" 'DarkGray'
    return $path
  }
  catch {
    $cadangan = Join-Path $ProjectRoot ("_" + $nama)
    Tulis "Tidak bisa memakai $path ($($_.Exception.Message))" 'Yellow'
    Tulis "Beralih ke folder cadangan di dalam project: $cadangan" 'Yellow'
    New-Item -ItemType Directory -Force -Path $cadangan | Out-Null
    return $cadangan
  }
}

# Folder temp build dihapus lewat `rd` kalau perlu: berkas hasil NSIS sering
# mewarisi ACL yang membuat Remove-Item ditolak ("Access to the path ... denied"),
# sedangkan `rd /s /q` berhasil. Dicoba berulang karena berkas bisa masih
# dipegang proses yang baru saja selesai.
function BersihkanTemp($path) {
  if (-not (Test-Path -LiteralPath $path)) { return }
  for ($i = 1; $i -le 3; $i++) {
    Get-ChildItem -LiteralPath $path -Force -ErrorAction SilentlyContinue | ForEach-Object {
      if ($_.PSIsContainer) {
        Remove-Item -LiteralPath $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
        if (Test-Path -LiteralPath $_.FullName) {
          cmd /c "rd /s /q `"$($_.FullName)`"" 2>$null | Out-Null
        }
      } else {
        Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue
      }
    }
    if (-not (Get-ChildItem -LiteralPath $path -Force -ErrorAction SilentlyContinue)) { return }
    Start-Sleep -Seconds 2
  }
}

$TempRoot  = SiapkanFolder $TempRoot  'build-temp'
$CacheRoot = SiapkanFolder $CacheRoot 'build-cache'

# Cache yang letaknya di C: kalau tidak dialihkan. Diukur sebelum build supaya
# laporannya membuktikan angka ini TIDAK berubah sesudahnya.
$cacheC = @(
  "$env:LOCALAPPDATA\electron",
  "$env:LOCALAPPDATA\electron-builder",
  "$env:LOCALAPPDATA\npm-cache"
)
$cacheCSebelum = 0
foreach ($c in $cacheC) { $cacheCSebelum += (UkuranFolder $c) }

$bebasSebelum = (Get-PSDrive C).Free
$tempSebelum = UkuranFolder $TempRoot

$tempLama = $env:TEMP
$tmpLama = $env:TMP
$env:TEMP = $TempRoot
$env:TMP = $TempRoot

# Semua cache alat build dipindah ke D:. Nama variabelnya dari dokumentasi paket:
#   ELECTRON_BUILDER_CACHE  -> builder-util/out/util.js (cache nsis, winCodeSign, 7z)
#   electron_config_cache   -> @electron/get (zip Electron)
#   npm_config_cache        -> npm (cache paket + log)
$env:ELECTRON_BUILDER_CACHE = Join-Path $CacheRoot 'electron-builder'
$env:ELECTRON_CACHE         = Join-Path $CacheRoot 'electron'
$env:electron_config_cache  = Join-Path $CacheRoot 'electron'
$env:npm_config_cache       = Join-Path $CacheRoot 'npm'

# Zip Electron (130 MB) diunduh lewat @electron/get, yang menentukan folder cache
# dari env-paths('electron').cache -> %LOCALAPPDATA%\electron\Cache. Jalur itu TIDAK
# membaca ELECTRON_BUILDER_CACHE (getCacheDirectory hanya memakainya kalau
# allowEnvVarOverride=true, dan jalur unduhan Electron tidak memintanya).
# Jadi LOCALAPPDATA-nya sendiri yang dialihkan selama build, lalu dikembalikan.
$localAppDataLama = $env:LOCALAPPDATA
$env:LOCALAPPDATA = Join-Path $CacheRoot 'localappdata'
foreach ($d in @($env:ELECTRON_BUILDER_CACHE, $env:ELECTRON_CACHE, $env:npm_config_cache, $env:LOCALAPPDATA)) {
  if (-not (Test-Path -LiteralPath $d)) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
}

$versi = (Get-Content (Join-Path $ProjectRoot 'package.json') -Raw | ConvertFrom-Json).version
Tulis ''
Tulis "TEMP build  : $TempRoot" 'Cyan'
Tulis "Cache build : $CacheRoot" 'Cyan'
Tulis "Versi       : $versi" 'Cyan'

# Tanda tangan kode: electron-builder membaca CSC_LINK + CSC_KEY_PASSWORD.
if (-not $CertPath -and $env:CSC_LINK) { $CertPath = $env:CSC_LINK }
if (-not $CertPassword -and $env:CSC_KEY_PASSWORD) { $CertPassword = $env:CSC_KEY_PASSWORD }
if ($CertPath) {
  $pfx = (Resolve-Path -LiteralPath $CertPath -ErrorAction Stop).Path
  $env:CSC_LINK = $pfx
  if ($CertPassword) { $env:CSC_KEY_PASSWORD = $CertPassword }
  Tulis "Tanda tangan: $pfx" 'Cyan'
} elseif ($NamaSertifikat) {
  # Menandatangani dengan sertifikat yang SUDAH terpasang di penyimpanan Windows
  # (Cert:\CurrentUser\My). Tidak perlu .pfx dan tidak perlu sandi, jadi tidak ada
  # salinan kunci pribadi yang dibuat atau ditinggal di folder proyek.
  $adaCert = Get-ChildItem Cert:\CurrentUser\My |
    Where-Object { $_.Subject -like "*$NamaSertifikat*" -and $_.HasPrivateKey } |
    Select-Object -First 1
  if (-not $adaCert) {
    throw "Sertifikat '$NamaSertifikat' dengan kunci pribadi tidak ada di Cert:\CurrentUser\My"
  }
  Tulis "Tanda tangan: sertifikat '$($adaCert.Subject)' dari penyimpanan Windows (tanpa .pfx)" 'Cyan'
} else {
  # Kutip ganda di dalam teks dipakai lewat kutip tunggal: `\"` menutup string dan
  # membuat "Unknown" dibaca sebagai nilai -ForegroundColor (build gagal 2026-11-30).
  Tulis 'Tanda tangan: TIDAK ADA sertifikat (installer akan dicap "Unknown publisher")' 'Yellow'
}
Tulis ''

# Cap waktu (timestamp) membuktikan KAPAN installer ditandatangani. electron-builder
# memakainya lewat network ("The specified timestamp server either could not be
# reached" kalau DNS/proksi memblokir). Karena itu servernya diperiksa dulu:
#   terjangkau   -> cap waktu dipakai (paling benar)
#   tidak        -> build TETAP jalan tanpa cap waktu; tanda tangan sah sampai
#                   sertifikat kedaluwarsa, bukan selamanya
# Caranya: ELECTRON_BUILDER_OFFLINE=true membuat builder melewati cap waktu
# (windowsSignToolManager.js:195) tanpa mematikan bagian lain.
$offlineLama = $env:ELECTRON_BUILDER_OFFLINE
if ($CertPath -or $NamaSertifikat) {
  $pakaiTimestamp = $false
  if (-not $TanpaTimestamp) {
    try {
      Invoke-WebRequest -Uri $TsaServer -Method Head -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop | Out-Null
      $pakaiTimestamp = $true
    }
    catch {
      if ($_.Exception.Response) { $pakaiTimestamp = $true }
    }
  }
  if ($pakaiTimestamp) {
    Tulis "Cap waktu   : $TsaServer (terjangkau)" 'Cyan'
  } else {
    Tulis "Cap waktu   : DILEWATI - $TsaServer tidak terjangkau dari sini" 'Yellow'
    Tulis "              Tanda tangan tetap sah sampai sertifikat kedaluwarsa." 'Yellow'
    $env:ELECTRON_BUILDER_OFFLINE = 'true'
  }
}

$kodeKeluar = 0
$galat = $null

# Kulit installer (build/skin/out/*.bmp) mencetak nomor versi ke dalam GAMBAR.
# Kalau tidak dibuat ulang setiap build, halaman "Selamat datang" akan terus
# menampilkan versi saat bitmap itu dibuat — inilah sebab installer 3.0.11
# menampilkan "1.0.16". Karena itu kulit WAJIB dibangkitkan dari package.json
# sebelum NSIS dijalankan, lalu dicocokkan.
try {
  Tulis '== kulit installer (build/skin/gen.py) ==' 'Yellow'
  $genSkin = Join-Path $ProjectRoot 'build\skin\gen.py'
  & python $genSkin
  if ($LASTEXITCODE -ne 0) { throw "gen.py gagal (exit $LASTEXITCODE) - kulit installer tidak bisa dibuat" }
  $penandaVersi = Join-Path $ProjectRoot 'build\skin\out\versi.txt'
  $versiKulit = if (Test-Path -LiteralPath $penandaVersi) { (Get-Content -Raw -LiteralPath $penandaVersi).Trim() } else { '(tidak ada)' }
  if ($versiKulit -ne $versi) {
    throw "kulit installer mencetak versi '$versiKulit', seharusnya '$versi'. Build dihentikan supaya kotak instal tidak menampilkan versi lama."
  }
  Tulis "Kulit installer: versi $versiKulit cocok" 'Cyan'

  if (-not $SkipPatch) {
    Tulis '== nsis:patch ==' 'Yellow'
    & npm.cmd run nsis:patch
    if ($LASTEXITCODE -ne 0) { throw "nsis:patch gagal (exit $LASTEXITCODE)" }
  } else {
    Tulis '== nsis:patch dilewati (-SkipPatch) ==' 'DarkGray'
  }

  Tulis '== electron-builder (npm run dist) ==' 'Yellow'
  if ($NamaSertifikat) {
    # Tanpa .pfx: signtool memilih sertifikat dari penyimpanan Windows lewat /n.
    Tulis "  sertifikat  : $NamaSertifikat (penyimpanan Windows)" 'DarkGray'
    & npm.cmd run dist -- ('--config.win.signtoolOptions.certificateSubjectName=' + $NamaSertifikat)
  } else {
    & npm.cmd run dist
  }
  if ($LASTEXITCODE -ne 0) { throw "electron-builder gagal (exit $LASTEXITCODE)" }
}
catch {
  $galat = $_.Exception.Message
  $kodeKeluar = 1
  Tulis ''
  Tulis "BUILD GAGAL: $galat" 'Red'
}
finally {
  $env:TEMP = $tempLama
  $env:TMP = $tmpLama
  if ($localAppDataLama) { $env:LOCALAPPDATA = $localAppDataLama }
  if ($null -eq $offlineLama) { Remove-Item Env:\ELECTRON_BUILDER_OFFLINE -ErrorAction SilentlyContinue }
  else { $env:ELECTRON_BUILDER_OFFLINE = $offlineLama }

  $sisa = UkuranFolder $TempRoot
  if ($KeepTemp) {
    Tulis ''
    Tulis "Folder kerja dibiarkan (-KeepTemp): $TempRoot ($([math]::Round($sisa/1MB,0)) MB)" 'Yellow'
  } else {
    BersihkanTemp $TempRoot
    $sisaSetelah = UkuranFolder $TempRoot
    Tulis ''
    Tulis "Folder kerja dibersihkan: $([math]::Round(($sisa - $sisaSetelah)/1MB,0)) MB dari $TempRoot" 'DarkGray'
  }

  $cacheCSesudah = 0
  foreach ($c in $cacheC) { $cacheCSesudah += (UkuranFolder $c) }
  $bedaCache = [math]::Round(($cacheCSesudah - $cacheCSebelum)/1MB,1)
  Tulis ("Cache di C: {0} MB -> {1} MB (selisih {2} MB)" -f `
    [math]::Round($cacheCSebelum/1MB,0), [math]::Round($cacheCSesudah/1MB,0), $bedaCache) 'DarkGray'
  Tulis ("Cache build di D: {0} MB" -f [math]::Round((UkuranFolder $CacheRoot)/1MB,0)) 'DarkGray'

  $bebasSesudah = (Get-PSDrive C).Free
  Tulis ("Ruang C:   {0} GB -> {1} GB" -f [math]::Round($bebasSebelum/1GB,2), [math]::Round($bebasSesudah/1GB,2)) 'DarkGray'

  if ($kodeKeluar -eq 0) {
    $hasil = Get-ChildItem (Join-Path $ProjectRoot 'dist') -Filter 'BOSP-Setup-*.exe' -File -ErrorAction SilentlyContinue |
             Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($hasil) {
      $sha = (Get-FileHash -LiteralPath $hasil.FullName -Algorithm SHA256).Hash.ToLower()
      Tulis ''
      Tulis 'BUILD SELESAI' 'Green'
      Tulis ("  Berkas : {0}" -f $hasil.FullName) 'Green'
      Tulis ("  Ukuran : {0} MB" -f [math]::Round($hasil.Length/1MB,1)) 'Green'
      Tulis ("  sha256 : {0}" -f $sha) 'Green'

      # Tanda tangan diperiksa dari berkasnya sendiri, bukan dari kata "berhasil".
      Tulis ''
      try {
        $sig = Get-AuthenticodeSignature -LiteralPath $hasil.FullName
        if ($CertPath -or $NamaSertifikat) {
          Tulis ("  Tanda tangan : {0}" -f $sig.Status) $(if ($sig.Status -eq 'Valid') { 'Green' } else { 'Red' })
          Tulis ("  Penanda tangan: {0}" -f $sig.SignerCertificate.Subject) 'DarkGray'
          if ($sig.Status -ne 'Valid') {
            Tulis '  PERIKSA: status bukan Valid. Sertifikat tidak dipercaya di komputer ini,' 'Yellow'
            Tulis '           atau signtool gagal menempelkan tanda tangan.' 'Yellow'
          }
        } else {
          Tulis ("  Tanda tangan : {0} (tanpa sertifikat)" -f $sig.Status) 'Yellow'
        }
      }
      catch {
        Tulis "  Tanda tangan : tidak bisa diperiksa ($($_.Exception.Message))" 'Yellow'
      }

      Tulis ''
      Tulis '  Isi manifest pembaruan:' 'DarkGray'
      Tulis ('  { "version": "' + $versi + '", "url": "<tautan exe>", "sha256": "' + $sha + '", "notes": "..." }') 'DarkGray'
    } else {
      Tulis ''
      Tulis 'BUILD SELESAI, tetapi berkas BOSP-Setup-*.exe tidak ditemukan di dist\.' 'Yellow'
    }
  }
}

exit $kodeKeluar
