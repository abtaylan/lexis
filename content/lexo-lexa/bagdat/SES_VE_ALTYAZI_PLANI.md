# Hikâye 11 — Ses ve Altyazı Planı

- EN seslendirme: `ses_uret_bagdat.py` (edge-tts `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- NUM sayı listesi 0–99 arası otomatik üretilir (S91–S99 destekli).
- Önce `--only 1 --dry` (internetsiz boru hattı testi), sonra `--sezon 91 --only 1 --dil en`, sonra 91–99.
- Çıktı: `audio/en/sNNeMM.mp3` (90 adet ≈ 130 MB) ve `season-NN.audio.en.json`.
- `.gitignore`: `content/lexo-lexa/bagdat/audio/`, `.../audio_dry/`.
- Video: altyazı yok; EN ve TR ayrı (çizgi film, sonra).
