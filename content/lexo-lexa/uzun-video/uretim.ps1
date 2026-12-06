# Uzun video uretimi (tek dil): ses -> zamanlama -> goruntu render -> miksaj.  Kullanim (uzun-video klasorunde):
#   .\uretim.ps1 -Lang en                 # tam uretim (ses + render + miksaj)
#   .\uretim.ps1 -Lang es -SkipAudio      # ses zaten uretildiyse (ses\es\s01-k1.mp3 var) sadece timing+render+miksaj
#   .\uretim.ps1 -Lang en -Dry            # internetsiz boru hatti testi (sine ses)
# Gereken: python (edge-tts), node, ffmpeg, Google Chrome.  Cikti: h1-s01-k1\out\H1-S01-K1-<dil>.mp4
param([string]$Lang = 'en', [string]$Part = 's01-k1', [string]$Folder = 'h1-s01-k1', [switch]$SkipAudio, [switch]$Dry)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:PYTHONUTF8 = '1'; [Console]::OutputEncoding = [Text.Encoding]::UTF8
$json = "lang/$Lang/$Part.json"
if (-not (Test-Path $json)) { throw "Yok: $json" }
if (-not $SkipAudio) {
  if ($Dry) { python ortak/ses_uret_uzun.py $json --dry } else { python ortak/ses_uret_uzun.py $json }
  if ($LASTEXITCODE -ne 0) { throw 'ses uretimi basarisiz' }
}
python ortak/build_timing.py $json --out "$Folder/timing.js"
if ($LASTEXITCODE -ne 0) { throw 'timing basarisiz' }
$env:ANIM_LANG = $Lang; $env:ANIM_PART = $Part
try { Set-Location $Folder; .\run.ps1 } finally { Set-Location $PSScriptRoot }
