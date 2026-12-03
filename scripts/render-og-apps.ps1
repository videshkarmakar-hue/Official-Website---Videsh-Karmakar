<#
  Renders the per-app share cards (public/og/apps/<slug>.jpg) so they share the
  visual language of the main site card (public/og-image.png):
  dark base, faint grid, hairline rounded frame, letterspaced eyebrow,
  serif app name, tagline, short accent rule, domain footer and a rounded,
  desaturated developer portrait panel on the right.

  Usage (from the project root):
    npm run og:cards                                  # every app in the catalog
    npm run og:cards -- -Only imvory                   # one card

The app list is read fresh from src/data/portfolioData.ts on every run (via
`node scripts/generate-app-pages.mjs --manifest`), so an app added to the
catalog gets a card without touching this script. Pass -Manifest to render
from a specific app list instead. The portrait is downloaded once into the
temp folder and reused.
#>
[CmdletBinding()]
param(
  [string]$Manifest = "",
  [string]$PortraitUrl = "https://cdn.phototourl.com/member/2026-11-17-5a49e987-e682-44a4-be07-82fb958b4929.png",
  [string]$OutDir = "",
  [string]$Only = ""
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if (-not $OutDir) { $OutDir = Join-Path $root "public\og\apps" }

# Default: rebuild the list from the catalog every time, so a new app always gets a card.
if (-not $Manifest) {
  $Manifest = Join-Path $root ".tmp-apps.json"
  Push-Location $root
  node scripts/generate-app-pages.mjs --manifest | Out-Null
  Pop-Location
  if (-not (Test-Path $Manifest)) { throw "Could not build the app list from src/data/portfolioData.ts" }
}
elseif (-not (Test-Path $Manifest)) {
  throw "Manifest not found: $Manifest"
}
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir -Force | Out-Null }

$portraitFile = Join-Path $env:TEMP "vk-portrait.png"
if (-not (Test-Path $portraitFile)) {
  Invoke-WebRequest -Uri $PortraitUrl -OutFile $portraitFile -UseBasicParsing
}

$W = 1200; $H = 630; $S = 2   # render at 2x, downsample for crisp text
$CW = $W * $S; $CH = $H * $S

# ---------- helpers ----------
function RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function MeasureText($g, [string]$text, $font) {
  # MeasureString ignores the world transform, so this is already in final-card units.
  return $g.MeasureString($text, $font).Width
}

function WrapLines($g, [string]$text, $font, [single]$maxWidth) {
  $words = ($text -split '\s+') | Where-Object { $_ -ne "" }
  $lines = New-Object System.Collections.Generic.List[string]
  $line = ""
  foreach ($word in $words) {
    $try = if ($line) { "$line $word" } else { $word }
    if ((MeasureText $g $try $font) -le $maxWidth) { $line = $try }
    else { if ($line) { $lines.Add($line) }; $line = $word }
  }
  if ($line) { $lines.Add($line) }
  return $lines
}

function NewFontOr([string[]]$families, [single]$size, [System.Drawing.FontStyle]$style) {
  foreach ($f in $families) {
    try { return New-Object System.Drawing.Font($f, $size, $style, [System.Drawing.GraphicsUnit]::Pixel) } catch { }
  }
  return New-Object System.Drawing.Font("Segoe UI", $size, $style, [System.Drawing.GraphicsUnit]::Pixel)
}

function HasNonLatin([string]$text) { return ($text -match '[^\u0000-\u024F]') }

# ---------- shared textures ----------
$bgColor   = [System.Drawing.Color]::FromArgb(255, 12, 20, 29)
$gridColor = [System.Drawing.Color]::FromArgb(14, 255, 255, 255)
$frameCol  = [System.Drawing.Color]::FromArgb(34, 255, 255, 255)
$eyebrowCol = [System.Drawing.Color]::FromArgb(178, 196, 216, 233)
$nameCol   = [System.Drawing.Color]::FromArgb(250, 240, 245, 250)
$tagCol    = [System.Drawing.Color]::FromArgb(222, 208, 222, 236)
$ruleCol   = [System.Drawing.Color]::FromArgb(190, 216, 230, 243)
$footCol   = [System.Drawing.Color]::FromArgb(160, 188, 205, 222)

$apps = Get-Content $Manifest -Raw -Encoding UTF8 | ConvertFrom-Json
if ($Only) { $apps = $apps | Where-Object { $_.slug -eq $Only } }
$total = ($apps | Measure-Object).Count
$written = @()

foreach ($app in $apps) {
  $bmp = New-Object System.Drawing.Bitmap($CW, $CH)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.ScaleTransform($S, $S)

  # base + soft light behind the portrait
  $g.Clear($bgColor)
  $glow = New-Object System.Drawing.Drawing2D.GraphicsPath
  $glow.AddEllipse(760, -240, 780, 620)
  $pgb = New-Object System.Drawing.Drawing2D.PathGradientBrush($glow)
  $pgb.CenterColor = [System.Drawing.Color]::FromArgb(40, 150, 168, 186)
  $pgb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 12, 20, 29))
  $g.FillPath($pgb, $glow)

  # faint grid
  $gridPen = New-Object System.Drawing.Pen($gridColor, 1)
  for ($x = 60; $x -lt 1150; $x += 78) { $g.DrawLine($gridPen, $x, 40, $x, 592) }
  for ($y = 42; $y -lt 596; $y += 78) { $g.DrawLine($gridPen, 48, $y, 1152, $y) }

  # hairline frame
  $framePen = New-Object System.Drawing.Pen($frameCol, 1.4)
  $frame = RoundedPath 32 32 1136 566 26
  $g.DrawPath($framePen, $frame)

  # ---------- text block (left) ----------
  $left = 96
  $maxWidth = 588
  $y = 190

  # eyebrow: category, uppercase + tracking
  $cat = [string]$app.category
  if (-not $cat) { $cat = "Software / Web Applications" }
  # built from a codepoint: this file is ASCII-only so ANSI/UTF-8 script parsing cannot mangle it
  $middleDot = [string][char]0x00B7
  $cat = ($cat -replace [regex]::Escape($middleDot), '/').ToUpperInvariant()
  $eyebrow = NewFontOr @("Segoe UI", "Arial") 12.5 ([System.Drawing.FontStyle]::Regular)
  $cursor = [single]$left
  foreach ($glyph in $cat.ToCharArray()) {
    $str = [string]$glyph
    $g.DrawString($str, $eyebrow, (New-Object System.Drawing.SolidBrush($eyebrowCol)), $cursor, $y)
    $cursor += $g.MeasureString($str, $eyebrow).Width - 1.6 + 3.3
    if ($cursor -gt ($left + $maxWidth)) { break }
  }
  $y += 48

  # app name: serif, scaled down until it fits
  $name = [string]$app.appName
  $nameFamily = if (HasNonLatin $name) { @("Nirmala UI", "Segoe UI") } else { @("Times New Roman", "Georgia") }
  $size = if (HasNonLatin $name) { 62 } else { 62 }
  $nameFont = NewFontOr $nameFamily $size ([System.Drawing.FontStyle]::Regular)
  while ($size -gt 32 -and (MeasureText $g $name $nameFont) -gt $maxWidth) {
    $size -= 2
    $nameFont.Dispose()
    $nameFont = NewFontOr $nameFamily $size ([System.Drawing.FontStyle]::Regular)
  }
  # a very long name still shrinks only so far; truncate so it can never reach the portrait
  if ((MeasureText $g $name $nameFont) -gt $maxWidth) {
    $ellipsis = [string][char]0x2026
    while ($name.Length -gt 1 -and (MeasureText $g ($name + $ellipsis) $nameFont) -gt $maxWidth) {
      $name = $name.Substring(0, $name.Length - 1)
    }
    $name = $name.TrimEnd(' ', ',', '.') + $ellipsis
  }
  $nameMetrics = $g.MeasureString($name, $nameFont)
  $g.DrawString($name, $nameFont, (New-Object System.Drawing.SolidBrush($nameCol)), $left, $y)
  $y += [math]::Round($nameMetrics.Height * 0.84) + 40

  # tagline: sans, up to two lines
  $tag = [string]$app.tagline
  if ($tag) {
    $tagFont = NewFontOr @("Segoe UI") 23 ([System.Drawing.FontStyle]::Regular)
    $tagBrush = New-Object System.Drawing.SolidBrush($tagCol)
    $lines = WrapLines $g $tag $tagFont 566
    $shown = $lines
    if ($lines.Count -gt 2) {
      $shown = @($lines[0], (($lines[1..($lines.Count - 1)] -join " ") -replace '\s+\S*$', ''))
      $ellipsis = [string][char]0x2026
      if (-not $shown[1].EndsWith($ellipsis)) { $shown[1] = $shown[1].TrimEnd(',', '.', ' ') + $ellipsis }
    }
    foreach ($line in $shown) {
      $g.DrawString($line, $tagFont, $tagBrush, $left, $y)
      $y += 34
    }
    $y += 16
    $tagFont.Dispose()
  }

  # accent rule
  $rulePen = New-Object System.Drawing.Pen($ruleCol, 2)
  $g.DrawLine($rulePen, $left, $y + 6, $left + 84, $y + 6)

  # ---------- portrait panel (right) ----------
  $px = 740; $py = 95; $pw = 378; $ph = 440; $pr = 28
  $panel = RoundedPath $px $py $pw $ph $pr
  $g.SetClip($panel)
  $img = [System.Drawing.Image]::FromFile($portraitFile)
  $scale = [math]::Max($pw / $img.Width, $ph / $img.Height)
  $dw = $img.Width * $scale; $dh = $img.Height * $scale
  $dx = $px + ($pw - $dw) * 0.42
  $dy = $py + ($ph - $dh) / 2
  $attrs = New-Object System.Drawing.Imaging.ImageAttributes
  $cm = New-Object System.Drawing.Imaging.ColorMatrix
  $sat = 0.28; $lumR = 0.299; $lumG = 0.587; $lumB = 0.114
  $sr = (1 - $sat) * $lumR; $sg = (1 - $sat) * $lumG; $sb = (1 - $sat) * $lumB
  $cm.Matrix00 = $sr + $sat; $cm.Matrix01 = $sr; $cm.Matrix02 = $sr
  $cm.Matrix10 = $sg; $cm.Matrix11 = $sg + $sat; $cm.Matrix12 = $sg
  $cm.Matrix20 = $sb; $cm.Matrix21 = $sb; $cm.Matrix22 = $sb + $sat
  $cm.Matrix33 = 0.94
  $attrs.SetColorMatrix($cm)
  $destRect = New-Object System.Drawing.Rectangle([int]$dx, [int]$dy, [int]$dw, [int]$dh)
  $g.DrawImage($img, $destRect, 0, 0, $img.Width, $img.Height, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
  $img.Dispose()
  $g.ResetClip()

  $panelPen = New-Object System.Drawing.Pen(([System.Drawing.Color]::FromArgb(46, 255, 255, 255)), 1.3)
  $g.DrawPath($panelPen, $panel)

  # ---------- footer ----------
  $footFont = NewFontOr @("Segoe UI") 16 ([System.Drawing.FontStyle]::Regular)
  $g.DrawString("videshkarmakarlive.vercel.app", $footFont, (New-Object System.Drawing.SolidBrush($footCol)), $left, 552)

  # ---------- save ----------
  $g.Dispose()
  $final = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $fg = [System.Drawing.Graphics]::FromImage($final)
  $fg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $fg.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $fg.DrawImage($bmp, 0, 0, $W, $H)
  $fg.Dispose(); $bmp.Dispose()

  # JPEG keeps each card near the site card's weight in chat previews
  $target = Join-Path $OutDir ("{0}.jpg" -f $app.slug)
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [int64]88)
  $final.Save($target, $codec, $encParams)
  $final.Dispose()
  $written += $app.slug
}

Write-Host ("rendered {0}/{1} app cards: {2}" -f $written.Count, $total, ($written -join ", "))
