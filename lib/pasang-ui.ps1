# ============================================================================
# pasang-ui.ps1 — kartu "Proses Instalasi" untuk pembaruan Kertas Kerja BOSP.
#
# Kenapa berkas terpisah, bukan jendela Electron?
# Installer NSIS selalu mematikan proses yang berkas .exe-nya berada di dalam
# folder pemasangan ($INSTDIR) — lihat allowOnlyOneInstallerInstance.nsh
# (FIND_PROCESS mencocokkan Path.StartsWith($INSTDIR)). Artinya jendela milik
# aplikasi pasti mati ~1 detik setelah pemasangan dimulai. Skrip ini dijalankan
# dari %TEMP% oleh powershell.exe di System32, jadi tidak ikut dimatikan dan
# bisa menampilkan progres sampai selesai, lalu memastikan aplikasi menyala lagi.
#
# Parameter:
#   -Installer        berkas BOSP-Setup-x.y.z.exe
#   -Aplikasi         exe aplikasi yang harus dibuka lagi setelah pemasangan
#   -Tema             'terang' | 'gelap' (kosong = ikut tema Windows)
#   -PerkiraanDetik   perkiraan lama pemasangan (dasar bar progres)
#   -UkuranByte       ukuran installer, untuk baris "x MB / y MB"
#   -Log              berkas catatan (opsional)
# ============================================================================

param(
  [Parameter(Mandatory = $true)][string]$Aplikasi,
  [Parameter(Mandatory = $true)][string]$Penanda,
  [string]$Tema = '',
  [int]$PerkiraanDetik = 60,
  [int64]$UkuranByte = 0,
  [int]$BatasDetik = 900,
  [string]$IkonPasang = '',
  [string]$Log = ''
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase

function Catat([string]$pesan) {
  if (-not $Log) { return }
  try {
    $baris = '[' + (Get-Date).ToString('HH:mm:ss.fff') + '] ' + $pesan
    Add-Content -Path $Log -Value $baris -Encoding UTF8
  } catch { }
}

Catat ('kartu instalasi mulai; penanda=' + $Penanda + '; aplikasi=' + $Aplikasi)

# ---------------------------------------------------------------- tema
$pilih = $Tema
if ($pilih -ne 'terang' -and $pilih -ne 'gelap') {
  $terang = 1
  try {
    $terang = (Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name AppsUseLightTheme -ErrorAction Stop).AppsUseLightTheme
  } catch { }
  $pilih = if ($terang -eq 0) { 'gelap' } else { 'terang' }
}

if ($pilih -eq 'gelap') {
  $w = @{
    KARTU1 = '#07182C'; KARTU2 = '#0A2444'; KARTU3 = '#081A31'
    KARTU_GARIS = '#17406C'
    TINTA = '#EAF3FF'; LEMBUT = '#9DB4D3'; SAMAR = '#7D93B4'
    TREK = '#10253D'; TREK_GARIS = '#1A3A5E'
    BAR1 = '#6A7BFF'; BAR2 = '#B45CFF'
    SELESAI1 = '#22C07A'; SELESAI2 = '#63E6A0'
      GALAT = '#FF8585'
    TOMBOL_TEKS = '#CFE6FF'; TOMBOL_GARIS = '#2F6BA8'; TOMBOL_LATAR = '#12304F'; TOMBOL_HOVER = '#1B4370'
    INFO_LATAR = '#14385E'; INFO_GARIS = '#2C5C8C'; INFO_TINTA = '#B7CFE8'
    PENDAR_A = '#3C8CFF'; PENDAR_B = '#965AFF'
  }
} else {
  $w = @{
    KARTU1 = '#FFFFFF'; KARTU2 = '#F4F8FF'; KARTU3 = '#E6EFFF'
    KARTU_GARIS = '#D8E6FB'
    TINTA = '#0F2440'; LEMBUT = '#55688A'; SAMAR = '#7F92B0'
    TREK = '#DFE9F8'; TREK_GARIS = '#CFDFF4'
    BAR1 = '#4F7BFF'; BAR2 = '#BF4FF0'
    SELESAI1 = '#12A05A'; SELESAI2 = '#3FD07F'
    GALAT = '#D64B4B'
    TOMBOL_TEKS = '#17427A'; TOMBOL_GARIS = '#B7CDEE'; TOMBOL_LATAR = '#EEF4FF'; TOMBOL_HOVER = '#DFEAFF'
    INFO_LATAR = '#EAF2FF'; INFO_GARIS = '#D3E3FA'; INFO_TINTA = '#35507A'
    PENDAR_A = '#78B4FF'; PENDAR_B = '#C496FF'
  }
}

# ---------------------------------------------------------------- xaml
$xaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Proses Instalasi" Width="600" Height="254"
        WindowStyle="None" AllowsTransparency="True" Background="Transparent"
        ResizeMode="NoResize" ShowInTaskbar="True" Topmost="True"
        WindowStartupLocation="CenterScreen"
        TextOptions.TextFormattingMode="Display" UseLayoutRounding="True"
        FontFamily="Segoe UI">
  <Border Margin="20" CornerRadius="20" BorderThickness="1" BorderBrush="{TEMA:KARTU_GARIS}">
    <Border.Background>
      <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
        <GradientStop Color="{TEMA:KARTU1}" Offset="0"/>
        <GradientStop Color="{TEMA:KARTU2}" Offset="0.55"/>
        <GradientStop Color="{TEMA:KARTU3}" Offset="1"/>
      </LinearGradientBrush>
    </Border.Background>
    <Border.Effect>
      <DropShadowEffect Color="#18395F" BlurRadius="24" ShadowDepth="6" Opacity="0.42"/>
    </Border.Effect>

    <Grid>
      <Ellipse Width="340" Height="260" HorizontalAlignment="Left" VerticalAlignment="Top"
               Margin="-110,-120,0,0" IsHitTestVisible="False" Opacity="0.55">
        <Ellipse.Fill>
          <RadialGradientBrush>
            <GradientStop Color="{TEMA:PENDAR_A}" Offset="0"/>
            <GradientStop Color="#00FFFFFF" Offset="1"/>
          </RadialGradientBrush>
        </Ellipse.Fill>
      </Ellipse>
      <Ellipse Width="320" Height="240" HorizontalAlignment="Right" VerticalAlignment="Bottom"
               Margin="0,0,-110,-110" IsHitTestVisible="False" Opacity="0.45">
        <Ellipse.Fill>
          <RadialGradientBrush>
            <GradientStop Color="{TEMA:PENDAR_B}" Offset="0"/>
            <GradientStop Color="#00FFFFFF" Offset="1"/>
          </RadialGradientBrush>
        </Ellipse.Fill>
      </Ellipse>

      <Grid>
        <Border Margin="1" VerticalAlignment="Top" Height="96" CornerRadius="19,19,72,38"
                IsHitTestVisible="False" Opacity="0.65">
          <Border.Background>
            <LinearGradientBrush StartPoint="0,0" EndPoint="0.9,1">
              <GradientStop Color="#BFFFFFFF" Offset="0"/>
              <GradientStop Color="#38FFFFFF" Offset="0.42"/>
              <GradientStop Color="#00FFFFFF" Offset="1"/>
            </LinearGradientBrush>
          </Border.Background>
        </Border>
        <Border Margin="1" CornerRadius="19" BorderThickness="1" BorderBrush="#38FFFFFF"
                IsHitTestVisible="False" Opacity="0.85"/>
        <Grid Margin="18,15,18,13">
        <Grid.RowDefinitions>
          <RowDefinition Height="*"/>
          <RowDefinition Height="Auto"/>
        </Grid.RowDefinitions>

        <Grid Grid.Row="0">
          <Grid.ColumnDefinitions>
            <ColumnDefinition Width="96"/>
            <ColumnDefinition Width="*"/>
            <ColumnDefinition Width="Auto"/>
          </Grid.ColumnDefinitions>

          <!-- Ikon perangkat 3D milik proyek; Canvas tetap tersedia sebagai fallback. -->
          <Border Grid.Column="0" Width="96" Height="96" VerticalAlignment="Top" CornerRadius="22"
                  BorderThickness="1" BorderBrush="#6699C8F2" IsHitTestVisible="False">
            <Border.Background>
              <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
                <GradientStop Color="#EFFFFFFF" Offset="0"/>
                <GradientStop Color="#88DDEEFF" Offset="0.48"/>
                <GradientStop Color="#5590BCEB" Offset="1"/>
              </LinearGradientBrush>
            </Border.Background>
          </Border>
          <Image x:Name="ikonPasang" Grid.Column="0" Width="86" Height="86" VerticalAlignment="Top"
                 Margin="5,2,5,0" Stretch="Uniform" Visibility="Collapsed" IsHitTestVisible="False">
            <Image.Effect>
              <DropShadowEffect Color="#1D426E" BlurRadius="12" ShadowDepth="5" Opacity="0.34"/>
            </Image.Effect>
          </Image>
          <Canvas x:Name="ikonCadangan" Grid.Column="0" Width="96" Height="96" VerticalAlignment="Top" IsHitTestVisible="False">
            <Ellipse Canvas.Left="4" Canvas.Top="66" Width="88" Height="24" Opacity="0.20">
              <Ellipse.Fill>
                <RadialGradientBrush>
                  <GradientStop Color="{TEMA:PENDAR_A}" Offset="0"/>
                  <GradientStop Color="#00FFFFFF" Offset="1"/>
                </RadialGradientBrush>
              </Ellipse.Fill>
            </Ellipse>
            <Ellipse Canvas.Left="0" Canvas.Top="58" Width="96" Height="24" StrokeThickness="2.4" Opacity="0.8">
              <Ellipse.Stroke>
                <LinearGradientBrush StartPoint="0,0" EndPoint="1,0">
                  <GradientStop Color="#8FE6FF" Offset="0"/>
                  <GradientStop Color="{TEMA:BAR1}" Offset="0.55"/>
                  <GradientStop Color="{TEMA:BAR2}" Offset="1"/>
                </LinearGradientBrush>
              </Ellipse.Stroke>
            </Ellipse>
            <Border Canvas.Left="6" Canvas.Top="12" Width="66" Height="48" CornerRadius="9">
              <Border.Background>
                <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
                  <GradientStop Color="#6FB6FF" Offset="0"/>
                  <GradientStop Color="#1A72DC" Offset="0.6"/>
                  <GradientStop Color="#0A4BA8" Offset="1"/>
                </LinearGradientBrush>
              </Border.Background>
            </Border>
            <Border Canvas.Left="9" Canvas.Top="15" Width="60" Height="16" CornerRadius="7" Background="#FFFFFF" Opacity="0.18"/>
            <TextBlock Canvas.Left="6" Canvas.Top="21" Width="66" Text="&#x2699;" FontFamily="Segoe UI Symbol"
                       FontSize="24" Foreground="#FFFFFF" TextAlignment="Center"/>
            <Border Canvas.Left="60" Canvas.Top="2" Width="26" Height="26" CornerRadius="8">
              <Border.Background>
                <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
                  <GradientStop Color="#8A7BFF" Offset="0"/>
                  <GradientStop Color="#B455F5" Offset="1"/>
                </LinearGradientBrush>
              </Border.Background>
            </Border>
            <TextBlock Canvas.Left="60" Canvas.Top="5" Width="26" Text="&#x2193;" FontSize="14" FontWeight="Bold"
                       Foreground="#FFFFFF" TextAlignment="Center"/>
          </Canvas>

          <!-- judul + penjelasan + bar + angka -->
          <StackPanel Grid.Column="1" Margin="12,2,16,0">
            <TextBlock x:Name="judul" Text="Proses Instalasi" FontSize="20" FontWeight="SemiBold"
                       Foreground="{TEMA:TINTA}" TextTrimming="CharacterEllipsis"/>
            <TextBlock x:Name="sub" Text="Mohon tunggu, pembaruan sedang dipasang..."
                       FontSize="12" Foreground="{TEMA:LEMBUT}" Margin="0,3,0,0" TextTrimming="CharacterEllipsis"/>
            <Border x:Name="trek" Height="13" CornerRadius="7" Background="{TEMA:TREK}"
                    BorderBrush="{TEMA:TREK_GARIS}" BorderThickness="1" Margin="0,12,0,0" ClipToBounds="True">
            <Border x:Name="isi" Width="0" HorizontalAlignment="Left" CornerRadius="6">
              <Border.Background>
                <LinearGradientBrush StartPoint="0,0" EndPoint="0,1">
                  <GradientStop Color="#AAFFFFFF" Offset="0"/>
                  <GradientStop Color="{TEMA:BAR1}" Offset="0.38"/>
                  <GradientStop Color="{TEMA:BAR2}" Offset="1"/>
                </LinearGradientBrush>
              </Border.Background>
              <Border.Effect>
                <DropShadowEffect Color="{TEMA:BAR1}" BlurRadius="10" ShadowDepth="2" Opacity="0.35"/>
              </Border.Effect>
            </Border>

            </Border>
            <StackPanel Orientation="Horizontal" Margin="0,8,0,0">
              <TextBlock x:Name="meta1" FontSize="11.5" Foreground="{TEMA:LEMBUT}" Text="&#x2193; menyiapkan"/>
              <TextBlock x:Name="pemisah1" Text="  •  " FontSize="11.5" Foreground="{TEMA:SAMAR}"/>
               <TextBlock x:Name="meta2" FontSize="11.5" Foreground="{TEMA:LEMBUT}" Text="&#x26A1; menghitung"/>
               <TextBlock x:Name="pemisah2" Text="  •  " FontSize="11.5" Foreground="{TEMA:SAMAR}"/>
              <TextBlock x:Name="meta3" FontSize="11.5" Foreground="{TEMA:LEMBUT}" Text="&#x23F1; &#177; menit"/>
            </StackPanel>
          </StackPanel>

          <TextBlock x:Name="persen" Grid.Column="2" Text="0%" FontSize="42" FontWeight="Bold"
                     Foreground="{TEMA:TINTA}" VerticalAlignment="Top" HorizontalAlignment="Right"
                     Margin="0,-4,0,0"/>
        </Grid>

        <!-- kaki: keterangan + tombol -->
        <Grid Grid.Row="1" Margin="0,12,0,0">
          <Grid.ColumnDefinitions>
            <ColumnDefinition Width="*"/>
            <ColumnDefinition Width="Auto"/>
          </Grid.ColumnDefinitions>
          <Border Grid.Column="0" CornerRadius="10" Background="{TEMA:INFO_LATAR}"
                  BorderBrush="{TEMA:INFO_GARIS}" BorderThickness="1" Padding="9,6">
            <StackPanel Orientation="Horizontal">
              <TextBlock Text="&#x24D8;" FontSize="12" Foreground="{TEMA:INFO_TINTA}" Margin="0,0,7,0"/>
              <TextBlock x:Name="info" Text="Jangan tutup aplikasi selama proses instalasi berlangsung."
                         FontSize="11" Foreground="{TEMA:INFO_TINTA}" VerticalAlignment="Center"
                         TextTrimming="CharacterEllipsis"/>
            </StackPanel>
          </Border>
          <Button x:Name="tombol" Grid.Column="1" Content="Sembunyikan" FontSize="12" FontWeight="SemiBold"
                  Foreground="{TEMA:TOMBOL_TEKS}" Cursor="Hand" Padding="16,7" Margin="10,0,0,0">
            <Button.Template>
              <ControlTemplate TargetType="Button">
                <Border x:Name="bingkai" CornerRadius="10" Background="{TEMA:TOMBOL_LATAR}"
                        BorderBrush="{TEMA:TOMBOL_GARIS}" BorderThickness="1">
                  <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"
                                    Margin="{TemplateBinding Padding}"/>
                </Border>
                <ControlTemplate.Triggers>
                  <Trigger Property="IsMouseOver" Value="True">
                    <Setter TargetName="bingkai" Property="Background" Value="{TEMA:TOMBOL_HOVER}"/>
                  </Trigger>
                </ControlTemplate.Triggers>
              </ControlTemplate>
            </Button.Template>
          </Button>
         </Grid>
       </Grid>
     </Grid>
    </Grid>
   </Border>
 </Window>
'@

foreach ($kunci in $w.Keys) { $xaml = $xaml.Replace('{TEMA:' + $kunci + '}', $w[$kunci]) }

$pembaca = New-Object System.Xml.XmlNodeReader ([xml]$xaml)
$jendela = [Windows.Markup.XamlReader]::Load($pembaca)

$elJudul = $jendela.FindName('judul')
$elSub = $jendela.FindName('sub')
$elTrek = $jendela.FindName('trek')
$elIsi = $jendela.FindName('isi')
$elPersen = $jendela.FindName('persen')
$elMeta1 = $jendela.FindName('meta1')
$elMeta2 = $jendela.FindName('meta2')
$elMeta3 = $jendela.FindName('meta3')
$elPemisah1 = $jendela.FindName('pemisah1')
$elPemisah2 = $jendela.FindName('pemisah2')
$elInfo = $jendela.FindName('info')
$elTombol = $jendela.FindName('tombol')
# Titik pemisah ikut disembunyikan kalau bagian di sebelahnya kosong,
# supaya keadaan "selesai" tidak menyisakan titik menggantung.
function RapikanPemisah {
  $elPemisah1.Visibility = if ([string]::IsNullOrWhiteSpace($elMeta2.Text)) { [System.Windows.Visibility]::Collapsed } else { [System.Windows.Visibility]::Visible }
  $elPemisah2.Visibility = if ([string]::IsNullOrWhiteSpace($elMeta3.Text)) { [System.Windows.Visibility]::Collapsed } else { [System.Windows.Visibility]::Visible }
}

$elIkonPasang = $jendela.FindName('ikonPasang')
$elIkonCadangan = $jendela.FindName('ikonCadangan')

if ($IkonPasang -and (Test-Path -LiteralPath $IkonPasang)) {
  try {
    $sumberIkon = New-Object System.Windows.Media.Imaging.BitmapImage
    $sumberIkon.BeginInit()
    $sumberIkon.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
      $sumberIkon.UriSource = [System.Uri]::new($IkonPasang, [System.UriKind]::Absolute)

    $sumberIkon.EndInit()
    $elIkonPasang.Source = $sumberIkon
    $elIkonPasang.Visibility = [System.Windows.Visibility]::Visible
    $elIkonCadangan.Visibility = [System.Windows.Visibility]::Collapsed
  } catch { Catat ('ikon 3D tidak bisa dimuat; gunakan ilustrasi bawaan: ' + $_.Exception.Message) }
}

$elTombol.Add_Click({ $jendela.Hide() })
$jendela.Add_MouseLeftButtonDown({ try { $jendela.DragMove() } catch { } })

# ---------------------------------------------------------------- pantau penanda
# Pembungkus .cmd yang menjalankan installer menulis berkas penanda berisi kode
# keluar installer begitu pemasangan benar-benar selesai. Kartu ini hanya
# membaca penanda itu, jadi kalau skrip ini gagal dimuat, pemasangan tetap jalan.
$ukuranTeks = if ($UkuranByte -gt 0) { ('{0:N1} MB' -f ($UkuranByte / 1MB)) } else { '' }

$mulai = Get-Date
$script:selesai = $false
Catat ('kartu menunggu penanda: ' + $Penanda)

# ---------------------------------------------------------------- timer
$timer = New-Object System.Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(150)
$script:tutupPada = $null

$timer.Add_Tick({
  $lewat = ((Get-Date) - $mulai).TotalSeconds

  if (-not $script:selesai) {
    $kode = $null
    if (Test-Path -LiteralPath $Penanda) {
      try {
        $isi = (Get-Content -LiteralPath $Penanda -Raw -ErrorAction Stop)
        $kode = [int]($isi.Trim())
      } catch { $kode = 0 }
    }

    if ($null -ne $kode) {
      $script:selesai = $true
      Catat ('penanda terbaca; exit=' + $kode + ' selama=' + [Math]::Round($lewat, 1) + ' dtk')
      if ($kode -ne 0) {
        $elJudul.Text = 'Instalasi gagal'
        $elSub.Text = ('Pemasangan berhenti (kode ' + $kode + ').')
        $elInfo.Text = 'Pasang manual dari berkas pembaruan yang tersimpan.'
        $elPersen.Foreground = $w['GALAT']
        $elPersen.Text = 'Gagal'
        $elPersen.FontSize = 20
        $elTombol.Content = 'Tutup'
        $script:tutupPada = (Get-Date).AddSeconds(9)
        return
      }
      $elJudul.Text = 'Instalasi selesai'
      $elSub.Text = 'Aplikasi dibuka kembali otomatis.'
      $elInfo.Text = 'Versi baru sudah terpasang di perangkat Anda.'
      $elPersen.Text = '100%'
      $elPersen.Foreground = $w['SELESAI1']
      $elIsi.Background = New-Object System.Windows.Media.SolidColorBrush ([System.Windows.Media.ColorConverter]::ConvertFromString($w['SELESAI2']))
      $elIsi.Width = [Math]::Max(0, $elTrek.ActualWidth - 2)
      $elMeta1.Text = '✓ pemasangan selesai'
      $elMeta2.Text = ''
      $elMeta3.Text = ''
      RapikanPemisah
      $elTombol.Content = 'Tutup'
      $script:tutupPada = (Get-Date).AddSeconds(2.4)
      return
    }

    if ($lewat -gt $BatasDetik) {
      $script:selesai = $true
      Catat ('penanda tidak muncul dalam ' + $BatasDetik + ' dtk; kartu ditutup')
      $elInfo.Text = 'Pemasangan lebih lama dari perkiraan. Cek aplikasi beberapa saat lagi.'
      $script:tutupPada = (Get-Date).AddSeconds(6)
      return
    }

    # perkiraan: bar berhenti di 96% sampai penanda muncul
    $rasio = [Math]::Min(0.96, ($lewat / [Math]::Max(8, $PerkiraanDetik)))
    $persenKini = [int][Math]::Round($rasio * 100)
    $lebar = [Math]::Max(0, $elTrek.ActualWidth - 2)
    $elIsi.Width = [Math]::Max(4, $lebar * $rasio)
    $elPersen.Text = ('' + $persenKini + '%')

    $terpakai = if ($UkuranByte -gt 0) { $UkuranByte * $rasio } else { 0 }
    if ($UkuranByte -gt 0) {
      $elMeta1.Text = ('↓ {0:N1} MB / {1}' -f ($terpakai / 1MB), $ukuranTeks)
      $laju = if ($lewat -gt 0.5) { ($terpakai / $lewat) / 1MB } else { 0 }
      $elMeta2.Text = ('⚡ {0:N1} MB/s' -f $laju)
    } else {
      $elMeta1.Text = '↓ menulis berkas aplikasi'
      $elMeta2.Text = '⚡ pemasangan berjalan'
    }
    $sisa = [Math]::Max(0, $PerkiraanDetik - $lewat)
    $elMeta3.Text = ('⏱ ± 00:{0:00}' -f [int]$sisa)
  }

  if ($script:tutupPada -and (Get-Date) -ge $script:tutupPada) {
    $timer.Stop()
    $jendela.Close()
  }
})

$timer.Start()
[void]$jendela.ShowDialog()

# ---------------------------------------------------------------- pastikan aplikasi hidup
Start-Sleep -Milliseconds 400
$nama = [System.IO.Path]::GetFileNameWithoutExtension($Aplikasi)
$hidup = @(Get-Process -Name $nama -ErrorAction SilentlyContinue)
if ($hidup.Count -eq 0) {
  Catat 'aplikasi belum hidup; dibuka manual oleh skrip'
  try { Start-Process -FilePath $Aplikasi -ArgumentList '--updated' } catch { Catat ('gagal membuka aplikasi: ' + $_.Exception.Message) }
} else {
  Catat ('aplikasi sudah hidup setelah pemasangan: ' + $hidup.Count + ' proses')
}
Catat 'kartu instalasi selesai'
