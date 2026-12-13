param(
  [string]$A, [string]$B,
  [int]$X, [int]$Y, [int]$W, [int]$H
)
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path $A).Path)
$a = $bmp
Write-Output ("value=[" + $a + "]")
Write-Output ("len=" + $a.Length)
Write-Output ("A=[" + $A + "]")
$a = [System.Drawing.Bitmap]::FromFile((Resolve-Path $A).Path)
Write-Output ("A after=[" + $A + "]")
