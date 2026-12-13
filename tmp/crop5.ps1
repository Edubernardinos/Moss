Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\build_icon_welcome.png')
$rect = New-Object System.Drawing.Rectangle 820, 30, 280, 230
$bmp = New-Object System.Drawing.Bitmap 560, 460
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 560, 460), $rect, [System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\build_icon_crop.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()
