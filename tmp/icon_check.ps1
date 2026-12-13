Add-Type -AssemblyName System.Drawing
$exe = 'C:\Users\eduardo\Desktop\temp\estudo-app\dist\win-unpacked\Moss.exe'
$ico = [System.Drawing.Icon]::ExtractAssociatedIcon($exe)
$bmp = $ico.ToBitmap()
$bmp.Save('C:\Users\eduardo\Desktop\temp\estudo-app\tmp\exe_icon.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output ($bmp.Width.ToString() + 'x' + $bmp.Height.ToString())
