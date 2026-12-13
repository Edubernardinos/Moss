Add-Type -AssemblyName System.Drawing
function Resize($src, $dst, $w) {
  $img = [System.Drawing.Image]::FromFile($src)
  $h = [int]($img.Height * $w / $img.Width)
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, $w, $h)
  $bmp.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}
Resize 'C:\Users\eduardo\Desktop\temp\estudo-app\png_fundo\Fundo Abstrato Verde Floresta com Contornos Orgânicos.png' 'C:\Users\eduardo\Desktop\temp\estudo-app\tmp\fundo_ref.png' 700
Resize 'C:\Users\eduardo\Downloads\Tela de Boas-vindas Moss em Verde Oliva (1).png' 'C:\Users\eduardo\Desktop\temp\estudo-app\tmp\welcome_ref.png' 900
