# Balkanlar: Çift Dilli Ses ve Altyazı Planı

Hikâye 2 ve 3'ün `SES_VE_ALTYAZI_PLANI.md` kalıbıyla aynıdır (Endülüs dosyası temel alındı, 6 Aralık 2026). Farklar ve durum:

## Kararlar (Hikâye 2/3'ten devralınan)
- Her bölüm için EN ve TR ses. Çizgi film: EN ses + EN yazı, TR ses + TR yazı olarak iki ayrı video. Çizgi filmde alt yazı yok; dijital kitapta alt yazı yok.
- Kitap sesi: EN `en-US-JennyNeural` −8%; TR için vidIQ Derya (voiceId `NNn9dv8zq2kUo7d3JSGG`); `Lexa`→`Leksa`, `Lexo`→`Lekso` okunuş düzeltmesi TTS girişinde (betikte hazır). Özel adlar: Defne, Hasan Usta, Plovdiv, Ohri vb. için okunuş denemesi ilk TR ses turunda yapılır.
- Video sesi: vidIQ George EN, Derya TR.
- **TR metinler şimdiden yazılır (EN ile cümle hizalı); TR seslendirme zamanı gelince yapılır.** EN ses edge-tts ile hemen üretilebilir.

## Üretim hattı (hazır)
| Adım | Komut (PowerShell, `content/lexo-lexa/balkanlar`) | Durum |
|---|---|---|
| EN json | `python ..\kitap\build_book.py season-28.txt` … `season-36.txt` | S28 tamam |
| TR json + hiza | `python build_tr.py 28 … 36` ve `python tr_check.py 28 … 36` | S28 tamam |
| Ses (EN/TR) | `python ses_uret_balkanlar.py --sezon 28 --only 1 --dil both` | yazıldı, çalıştırılmadı |
| DB yükleme | `python yukle_balkanlar.py --sezon 28` (kapalı yükler) | yazıldı, çalıştırılmadı |
| Oyun kelimeleri | `python oyun_icerik_balkanlar.py` (kuru çalışma), yayın günü `--yaz` | yazıldı |

## Zaman çizelgesi
- Ses ve video "zamanı gelince" üretilir (sıra: Hikâye 2 TR seslendirmesi → Endülüs → Balkanlar).
- DB tarafında migration gerekmez (138 yeterli); seri kodu `balkanlar`, `story_no=4`. Rozet migration'ı taslağı: `yayin-gunu/140_lexo_balkanlar_badges.sql`.
