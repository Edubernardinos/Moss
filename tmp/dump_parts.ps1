$j = Get-Content 'tmp\obs_parts.json' -Raw | ConvertFrom-Json
foreach ($p in $j.PSObject.Properties) {
  $v = $p.Value
  if ($v -is [System.Array]) { $s = ($v | ForEach-Object { $_ }) -join "`n" }
  else { $s = [string]$v }
  [IO.File]::WriteAllText((Join-Path 'tmp' ('part_' + $p.Name + '.txt')), $s, [Text.UTF8Encoding]::new($false))
  Write-Output ('wrote part_' + $p.Name + '.txt ' + $s.Length)
}
