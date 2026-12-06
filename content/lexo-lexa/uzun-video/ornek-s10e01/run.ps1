# Tek komut: goruntuyu render et + sesi karistir. Gereken: node, ffmpeg, Google Chrome.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not $env:CHROME_PATH) {
  foreach ($p in @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")) { if (Test-Path $p) { $env:CHROME_PATH = $p; break } }
}
if (-not $env:CHROME_PATH) { throw 'Chrome bulunamadi: $env:CHROME_PATH = "C:\...\chrome.exe" ayarla' }
Write-Host "Chrome: $env:CHROME_PATH"
node engine/render.js video 4
.\mix.ps1
