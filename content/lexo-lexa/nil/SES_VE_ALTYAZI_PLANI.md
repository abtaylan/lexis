# Hikâye 10 — Ses ve Altyazı Planı

- EN seslendirme: `ses_uret_nil.py` (edge-tts `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- NUM sayı listesi 0–99 arası otomatik üretilir (S82–S90 destekli).
- Önce `--only 1 --dry` (internetsiz boru hattı testi), sonra `--sezon 82 --only 1 --dil en`, sonra 82–90.
- Çıktı: `audio/en/sNNeMM.mp3` (90 adet ≈ 130 MB) ve `season-NN.audio.en.json`.
- `.gitignore`: `content/lexo-lexa/nil/audio/`, `.../audio_dry/`.
- Video: altyazı yok; EN ve TR ayrı (çizgi film, sonra).
