$f = Join-Path $env:TEMP 'served-style.css'
curl.exe -s -o $f "http://localhost:3000/style.css"
$fi = Get-Item $f
Write-Output ("bytes=" + $fi.Length)
$pats = 'backdrop-filter','school-rekap-dashboard','school-metric-card','school-chart-panel','rgba(139, 92, 246','rgba(45, 212, 191','rgba(251, 191, 36','--gold','decor-dots','ambient','rgba(52, 103, 206','--surface-1','#f8fafc','#ffffff','rgba(255, 255, 255'
foreach ($p in $pats) {
  $c = (Select-String -Path $f -Pattern $p -AllMatches | Measure-Object).Count
  Write-Output ("{0} => {1}" -f $p, $c)
}
