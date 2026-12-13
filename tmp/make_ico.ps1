
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('C:\\Users\\eduardo\\Desktop\\temp\\estudo-app\\icon.png')
$bmp = New-Object System.Drawing.Bitmap 256, 256
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, 0, 0, 256, 256)
$bmp.Save('C:\\Users\\eduardo\\Desktop\\temp\\estudo-app\\build\\icon256.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $src.Dispose()
