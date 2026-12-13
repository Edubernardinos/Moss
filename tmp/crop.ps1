Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\welcome4.png')
$rect = New-Object System.Drawing.Rectangle 1700, 0, 220, 60
$bmp = New-Object System.Drawing.Bitmap 440, 120
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 440, 120), $rect, [System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\winbtns.png', [System.Drawing.Imaging.ImageFormat]::Png)
$rect2 = New-Object System.Drawing.Rectangle 420, 200, 120, 120
$bmp2 = New-Object System.Drawing.Bitmap 360, 360
$g2 = [System.Drawing.Graphics]::FromImage($bmp2)
$g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g2.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 360, 360), $rect2, [System.Drawing.GraphicsUnit]::Pixel)
$bmp2.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\rowicon.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $g2.Dispose(); $bmp2.Dispose(); $img.Dispose()
