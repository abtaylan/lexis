# Hikâye 12 — Ses ve Altyazı Planı

- EN seslendirme: `ses_uret_kafkasya.py` (edge-tts `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- NUM sayı listesi 0–119 arası üretilir; üç haneli sezonlar için `_en`/`_tr` "one hundred ..." / "yüz ..." yazar (S100–S108 destekli). Bağdat betiğinden farkı budur.
- Önce `--only 1 --dry` (internetsiz boru hattı testi), sonra `--sezon 100 --only 1 --dil en`, sonra 100–108.
- Çıktı: `audio/en/sNNNeMM.mp3` biçimi betiğe göre (90 adet ≈ 130 MB) ve `season-NNN.audio.en.json`.
- `.gitignore`: `content/lexo-lexa/kafkasya/audio/`, `.../audio_dry/`.
- Video: altyazı yok; EN ve TR ayrı (çizgi film, sonra).
