# Goruntuyu render et + sesi karistir (ANIM_LANG / ANIM_PART ortam degiskenleri uretim.ps1'den gelir). Gereken: node, ffmpeg, Google Chrome.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not $env:ANIM_LANG) { $env:ANIM_LANG = 'en' }
if (-not $env:ANIM_PART) { $env:ANIM_PART = 's01-k1' }
if (-not $env:CHROME_PATH) {
  foreach ($p in @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")) { if (Test-Path $p) { $env:CHROME_PATH = $p; break } }
}
if (-not $env:CHROME_PATH) { throw 'Chrome bulunamadi: $env:CHROME_PATH = "C:\...\chrome.exe" ayarla' }
Write-Host "Chrome: $env:CHROME_PATH | dil: $env:ANIM_LANG | kisim: $env:ANIM_PART"
node engine/render.js video 4
if ($LASTEXITCODE -ne 0) { throw 'render basarisiz' }
.\mix.ps1
