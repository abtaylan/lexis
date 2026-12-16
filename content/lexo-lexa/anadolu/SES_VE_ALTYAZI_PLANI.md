# Hikâye 13 — Ses ve Altyazı Planı

- EN seslendirme: `ses_uret_anadolu.py` (edge-tts `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- NUM sayı listesi 0–119 arası üretilir; üç haneli sezonlar için `_en`/`_tr` "one hundred ..." / "yüz ..." yazar (S109–S117 destekli). Bağdat betiğinden farkı budur.
- Önce `--only 1 --dry` (internetsiz boru hattı testi), sonra `--sezon 109 --only 1 --dil en`, sonra 109–117.
- Çıktı: `audio/en/sNNNeMM.mp3` biçimi betiğe göre (90 adet ≈ 130 MB) ve `season-NNN.audio.en.json`.
- `.gitignore`: `content/lexo-lexa/anadolu/audio/`, `.../audio_dry/`.
- Video: altyazı yok; EN ve TR ayrı (çizgi film, sonra).
