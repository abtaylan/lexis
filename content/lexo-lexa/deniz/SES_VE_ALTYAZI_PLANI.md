# Hikâye 8 — Ses ve Altyazı Planı

- EN seslendirme: `ses_uret_deniz.py` (edge-tts `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- NUM sayı listesi 0–99 arası otomatik üretilir (S64–S72 destekli).
- Önce `--only 1 --dry` (internetsiz boru hattı testi), sonra `--sezon 64 --only 1 --dil en`, sonra 64–72.
- Çıktı: `audio/en/sNNeMM.mp3` (90 adet ≈ 130 MB) ve `season-NN.audio.en.json`.
- `.gitignore`: `content/lexo-lexa/deniz/audio/`, `.../audio_dry/`.
- Video: altyazı yok; EN ve TR ayrı (çizgi film, sonra).
