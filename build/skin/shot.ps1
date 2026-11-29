param(
  [Parameter(Mandatory = $true)][string]$Exe,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$Delay = 3,
  [int]$Page = 0,
  [switch]$Click,
  [int]$ClickX = -1,
  [int]$ClickY = -1
)

Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32Shot {
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, uint msg, IntPtr wp, IntPtr lp);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr wp, IntPtr lp);
  [DllImport("user32.dll")] public static extern IntPtr GetDlgItem(IntPtr h, int id);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extra);
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
}
"@

$proc = Start-Process -FilePath $Exe -PassThru
Start-Sleep -Seconds $Delay
$proc.Refresh()
$hwnd = $proc.MainWindowHandle
if ($hwnd -eq [IntPtr]::Zero) {
  $hwnd = (Get-Process -Id $proc.Id).MainWindowHandle
}
if ($hwnd -eq [IntPtr]::Zero) {
  Write-Output "no-window"
  Stop-Process -Id $proc.Id -Force
  exit 1
}

if ($ClickX -ge 0 -and $ClickY -ge 0) {
  $pt = New-Object Win32Shot+POINT
  $pt.X = $ClickX; $pt.Y = $ClickY
  [Win32Shot]::ClientToScreen($hwnd, [ref]$pt) | Out-Null
  [Win32Shot]::SetForegroundWindow($hwnd) | Out-Null
  Start-Sleep -Milliseconds 300
  [Win32Shot]::SetCursorPos($pt.X, $pt.Y) | Out-Null
  Start-Sleep -Milliseconds 200
  [Win32Shot]::mouse_event(0x0002, 0, 0, 0, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 120
  [Win32Shot]::mouse_event(0x0004, 0, 0, 0, [UIntPtr]::Zero)
  Start-Sleep -Milliseconds 900
}

if ($Page -gt 0) {
  # press "Next" of the NSIS frame directly: BM_CLICK on id 1
  for ($i = 0; $i -lt $Page; $i++) {
    $btn = (Get-Process -Id $proc.Id).MainWindowHandle
    $idok = [Win32Shot]::GetDlgItem($btn, 1)
    if ($idok -ne [IntPtr]::Zero) { [Win32Shot]::SendMessage($idok, 0x00F5, [IntPtr]::Zero, [IntPtr]::Zero) }
    Start-Sleep -Milliseconds 700
  }
  Start-Sleep -Milliseconds 800
}

$proc.Refresh()
$hwnd = (Get-Process -Id $proc.Id).MainWindowHandle
[Win32Shot]::SetForegroundWindow($hwnd) | Out-Null
Start-Sleep -Milliseconds 400

$r = New-Object Win32Shot+RECT
[Win32Shot]::GetWindowRect($hwnd, [ref]$r) | Out-Null
$w = $r.Right - $r.Left
$h = $r.Bottom - $r.Top
if ($w -le 0 -or $h -le 0) { Write-Output "bad-rect"; Stop-Process -Id $proc.Id -Force; exit 1 }

$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$hdc = $g.GetHdc()
[Win32Shot]::PrintWindow($hwnd, $hdc, 2) | Out-Null
$g.ReleaseHdc($hdc)
$g.Dispose()
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Write-Output "saved $Out ${w}x${h}"

