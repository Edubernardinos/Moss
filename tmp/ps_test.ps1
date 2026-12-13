Add-Type -AssemblyName System.Drawing
try {
  $src = [System.Drawing.Image]::FromFile('C:\Users\eduardo\Desktop\temp\estudo-app\ico.png')
  Write-Output ("size: " + $src.Width + "x" + $src.Height + " fmt:" + $src.RawFormat)
  $bmp = New-Object System.Drawing.Bitmap 256, 256
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($src, 0, 0, 256, 256)
  $bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\build\icon256.png', [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Output "salvou"
} catch {
  Write-Output ("erro: " + $_.Exception.Message)
}
