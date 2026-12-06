# out\video.mp4 (sessiz yatay goruntu) + ..\ses\<dil>\<kisim>.mp3 (anlatim) + muzik -> out\H1-S01-K1-<dil>.mp4
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$lang = if ($env:ANIM_LANG) { $env:ANIM_LANG } else { 'en' }
$part = if ($env:ANIM_PART) { $env:ANIM_PART } else { 's01-k1' }
$inv = [Globalization.CultureInfo]::InvariantCulture
$dur = (ffprobe -v error -show_entries format=duration -of csv=p=0 out\video.mp4).Trim()
$fade = ([double]::Parse($dur, $inv) - 2.5).ToString('0.00', $inv)
$voice = Join-Path $PSScriptRoot "..\ses\$lang\$part.mp3"
if (-not (Test-Path $voice)) { throw "Ses yok: $voice (once ses_uret_uzun.py)" }
$music = Join-Path $PSScriptRoot '..\..\yayin-kuyrugu\_uretim\muzik\sneaky-adventure.mp3'
$outName = ('H1-' + $part.ToUpper() + '-' + $lang)
ffmpeg -y -v error -stream_loop -1 -i $music -af "aresample=48000,atrim=0:$dur,loudnorm=I=-20:TP=-2:LRA=7,afade=t=in:d=1,afade=t=out:st=${fade}:d=2.5" out\mus.wav
ffmpeg -y -v error -i $voice -af "highpass=f=80,acompressor=threshold=-20dB:ratio=3,volume=1.3,aresample=48000,apad=whole_dur=$dur" -ac 2 out\voc.wav
ffmpeg -y -v error -i out\mus.wav -i out\voc.wav -filter_complex "[0:a]aformat=channel_layouts=stereo[m];[1:a]asplit[v1][v2];[m][v1]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400:makeup=1[md];[md][v2]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=0:$dur[a]" -map "[a]" out\mix.wav
ffmpeg -y -v error -i out\video.mp4 -i out\mix.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "out\$outName.mp4"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of default=nw=1 "out\$outName.mp4"
Write-Host "HAZIR: $PSScriptRoot\out\$outName.mp4"
