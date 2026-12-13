Add-Type -AssemblyName System.Drawing
foreach ($f in @('tmp\obs.png', 'tmp\app.png')) {
  $i = [System.Drawing.Image]::FromFile((Resolve-Path $f))
  Write-Output ($f + ' ' + $i.Width + 'x' + $i.Height)
  $i.Dispose()
}
