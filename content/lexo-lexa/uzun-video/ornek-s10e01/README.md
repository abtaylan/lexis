# Yatay (16:9) uzun video ornegi — Kutsal Yolculuk S10E01 "The Blue Box"

Amac: uzun-video karari oncesi gorsel/ses kalitesini gormek. Dikey Shorts motoru ayni; sahneler 1920x1080 icin yeniden kuruldu.

## Calistirma (PowerShell)
    cd "C:\Users\ytt\OneDrive\Masaüstü\PROJELER\lexis\lexis\content\lexo-lexa\uzun-video\ornek-s10e01"
    .\run.ps1                                   # render (yaklasik 5-15 dk) + ses karisimi
Once hizli onizleme (opsiyonel, ~1 dk):
    $env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
    node engine/render.js sheet 0 125 20        # out\sheet.png
Cikti: out\S10E01-yatay.mp4 (~2 dk). out\ klasoru git'e eklenmez (.gitignore).

## Dosyalar
score.js (zamanlama, kelime altyazilari) · timing.js (build_timing.py uretir) · film.js (karakterler) · props.js (mutfak, buyuk baba, kutu, defter, harita) · scenes.js (12 sahne + kelime karti) · mix.ps1 (muzik+ses) · s10e01.mp3 (edge-tts, EN)
Muzik: sneaky-adventure.mp3 (3 telifsiz parcadan biri). Ses: kredisiz Microsoft edge-tts.
