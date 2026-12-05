# Endülüs: Çift Dilli Ses ve Altyazı Planı

Hikâye 2'nin `SES_VE_ALTYAZI_PLANI.md` kalıbıyla aynıdır. Farklar ve durum:

## Kararlar (Hikâye 2'den devralınan)
- Her bölüm için EN ve TR ses. Çizgi film: EN ses + EN yazı, TR ses + TR yazı olarak iki ayrı video. Çizgi filmde alt yazı yok (Behçet kararı, 4 Aralık 2026); dijital kitapta alt yazı yok.
- Kitap sesi: EN `en-US-JennyNeural` −8%; TR için vidIQ Derya (voiceId `NNn9dv8zq2kUo7d3JSGG`); `Lexa`→`Leksa`, `Lexo`→`Lekso` okunuş düzeltmesi TTS girişinde.
- Video sesi: vidIQ George EN, Derya TR.

## Üretim hattı (hazır)
| Adım | Komut (PowerShell, `content/lexo-lexa/endulus`) | Durum |
|---|---|---|
| EN json | `python ..\kitap\build_book.py season-19.txt` … `season-27.txt` | tamam (0 uyarı) |
| TR json + hiza | `python build_tr.py 19 … 27` ve `python tr_check.py 19 … 27` | tamam, TAMAM |
| Ses (EN/TR) | `python ses_uret_endulus.py --sezon 19 --only 1 --dil both` | yazıldı, çalıştırılmadı |
| DB yükleme | `python yukle_endulus.py --sezon 19` (kapalı yükler) | yazıldı, çalıştırılmadı |
| Oyun kelimeleri | `python oyun_icerik_endulus.py` (kuru çalışma), yayın günü `--yaz` | kuru çalışma tamam: 450 kelime, 90 hikâye |

## Zaman çizelgesi
- Ses ve video "zamanı gelince" üretilir (kredi ve sıra Hikâye 2 TR seslendirmesinden sonra).
- TR ses: vidIQ kredisi yenilenince; EN ses: edge-tts ile hemen üretilebilir.
- DB tarafında migration gerekmez (138 yeterli); seri kodu `endulus`, `story_no=3`.
