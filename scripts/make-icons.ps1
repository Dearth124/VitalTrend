# Draws VitalTrend's icons: a red heart with a white drop inside.
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File scripts\make-icons.ps1
# Creates (in assets\):
#   icon.png               1024x1024, white background (iPhone + store icon; no transparency allowed)
#   adaptive-icon.png      1024x1024, transparent, artwork shrunk to Android's safe zone
#   splash-icon.png        1024x1024, transparent (shown on a white splash screen)
#   notification-icon.png  96x96, white heart on transparent (Android requires white-only)

Add-Type -AssemblyName System.Drawing

$assets = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets'
New-Item -ItemType Directory -Force $assets | Out-Null

$red = [System.Drawing.Color]::FromArgb(255, 179, 38, 30)   # #B3261E
$white = [System.Drawing.Color]::White

function Get-HeartPoints([double]$cx, [double]$cy, [double]$s) {
  # Classic heart curve: x = 16 sin^3 t, y = 13 cos t - 5 cos 2t - 2 cos 3t - cos 4t
  $pts = New-Object 'System.Collections.Generic.List[System.Drawing.PointF]'
  for ($i = 0; $i -lt 360; $i++) {
    $t = $i * [Math]::PI / 180
    $x = 16 * [Math]::Pow([Math]::Sin($t), 3)
    $y = 13 * [Math]::Cos($t) - 5 * [Math]::Cos(2 * $t) - 2 * [Math]::Cos(3 * $t) - [Math]::Cos(4 * $t)
    $pts.Add((New-Object System.Drawing.PointF ([single]($cx + $s * $x)), ([single]($cy - $s * $y))))
  }
  return , $pts.ToArray()
}

function Get-DropPoints([double]$cx, [double]$cy, [double]$half) {
  # Teardrop with its point at the top.
  $pts = New-Object 'System.Collections.Generic.List[System.Drawing.PointF]'
  for ($i = 0; $i -lt 360; $i++) {
    $t = $i * [Math]::PI / 180
    $px = [Math]::Cos($t)
    $py = [Math]::Sin($t) * [Math]::Sin($t / 2)
    $pts.Add((New-Object System.Drawing.PointF ([single]($cx + $half * 0.95 * $py)), ([single]($cy - $half * $px))))
  }
  return , $pts.ToArray()
}

function New-Icon([string]$path, [int]$size, [double]$scale, [bool]$opaque, [bool]$monochrome) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  if ($opaque) { $g.Clear($white) } else { $g.Clear([System.Drawing.Color]::Transparent) }

  $k = $size / 1024.0
  $heartColor = if ($monochrome) { $white } else { $red }
  # The heart curve's visual middle sits 2.7 units below its origin; shift so it's centred.
  $s = 22 * $scale
  $heart = Get-HeartPoints (512 * $k) ((512 - 2.7 * $s) * $k) ($s * $k)
  $g.FillPolygon((New-Object System.Drawing.SolidBrush $heartColor), $heart)

  if (-not $monochrome) {
    $drop = Get-DropPoints (512 * $k) ((512 - 11 * $scale) * $k) (150 * $scale * $k)
    $g.FillPolygon((New-Object System.Drawing.SolidBrush $white), $drop)
  }

  $g.Dispose()
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "Made $path"
}

function New-FeatureGraphic([string]$path) {
  # Google Play feature graphic: 1024x500, heart on the left, name + tagline on the right.
  $bmp = New-Object System.Drawing.Bitmap 1024, 500
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear($white)
  $s = 11
  $g.FillPolygon((New-Object System.Drawing.SolidBrush $red), (Get-HeartPoints 230 (250 - 2.7 * $s) $s))
  $g.FillPolygon((New-Object System.Drawing.SolidBrush $white), (Get-DropPoints 230 245 75))
  $dark = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 17, 17, 17))
  $g.DrawString('VitalTrend', (New-Object System.Drawing.Font 'Segoe UI', 64, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)), $dark, 430, 150)
  $g.DrawString("Blood pressure & blood sugar,`nmade simple.", (New-Object System.Drawing.Font 'Segoe UI', 36, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)), $dark, 434, 250)
  $g.Dispose()
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "Made $path"
}

$store = Join-Path $assets 'store'
New-Item -ItemType Directory -Force $store | Out-Null
New-FeatureGraphic (Join-Path $store 'feature-graphic.png')
New-Icon (Join-Path $store 'play-icon-512.png') 512 1.0 $true $false

New-Icon (Join-Path $assets 'icon.png') 1024 1.0 $true $false
New-Icon (Join-Path $assets 'adaptive-icon.png') 1024 0.62 $false $false
New-Icon (Join-Path $assets 'splash-icon.png') 1024 1.0 $false $false
New-Icon (Join-Path $assets 'notification-icon.png') 96 1.0 $false $true
