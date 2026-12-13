Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\build_welcome.png')
Write-Output ($img.Width.ToString() + 'x' + $img.Height.ToString())
$rect = New-Object System.Drawing.Rectangle 1770, 0, 150, 50
$bmp = New-Object System.Drawing.Bitmap 450, 150
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 450, 150), $rect, [System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\bwbtn.png', [System.Drawing.Imaging.ImageFormat]::Png)
$rect2 = New-Object System.Drawing.Rectangle 440, 420, 130, 130
$bmp2 = New-Object System.Drawing.Bitmap 390, 390
$g2 = [System.Drawing.Graphics]::FromImage($bmp2)
$g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g2.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 390, 390), $rect2, [System.Drawing.GraphicsUnit]::Pixel)
$bmp2.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\bwrow.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $g2.Dispose(); $bmp2.Dispose(); $img.Dispose()
