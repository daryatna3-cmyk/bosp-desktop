$f = 'D:\tes\backup\database-data-2026-08-23.sql'
$all = Get-Content $f
Write-Output ('lines=' + $all.Count)
$needles = 'purwadadi','accounts','password_hash','@domain'
for ($i = 0; $i -lt $all.Count; $i++) {
  $t = $all[$i]
  foreach ($nd in $needles) {
    if ($t -match $nd -and $t.Length -lt 600) {
      Write-Output ("L{0} [{1}]: {2}" -f ($i+1), $nd, $t.Substring(0, [Math]::Min(300, $t.Length)))
    }
  }
}
