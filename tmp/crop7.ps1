Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\welcome_now.png')
$rect = New-Object System.Drawing.Rectangle 900, 200, 900, 700
$bmp = New-Object System.Drawing.Bitmap 900, 700
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 900, 700), $rect, [System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\welcome_crop.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()