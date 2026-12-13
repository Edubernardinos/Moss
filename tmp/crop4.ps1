Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\chips_test.png')
$rect = New-Object System.Drawing.Rectangle 0, 455, 330, 110
$bmp = New-Object System.Drawing.Bitmap 660, 220
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 660, 220), $rect, [System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\chips_prev.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()
