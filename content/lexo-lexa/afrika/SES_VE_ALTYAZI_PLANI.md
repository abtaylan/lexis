# Hikâye 9 — Ses ve Altyazı Planı

- EN seslendirme: `ses_uret_afrika.py` (edge-tts `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- NUM sayı listesi 0–99 arası otomatik üretilir (S73–S81 destekli).
- Önce `--only 1 --dry` (internetsiz boru hattı testi), sonra `--sezon 73 --only 1 --dil en`, sonra 73–81.
- Çıktı: `audio/en/sNNeMM.mp3` (90 adet ≈ 130 MB) ve `season-NN.audio.en.json`.
- `.gitignore`: `content/lexo-lexa/afrika/audio/`, `.../audio_dry/`.
- Video: altyazı yok; EN ve TR ayrı (çizgi film, sonra).
