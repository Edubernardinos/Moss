$j = Get-Content 'tmp\obs_parts.json' -Raw | ConvertFrom-Json
foreach ($p in $j.PSObject.Properties) {
  Write-Output ('### ' + $p.Name + ' len=' + $p.Value.Length)
}
