# Özbekistan: Çift Dilli Ses ve Altyazı Planı

Endülüs ve Hikâye 2 planlarıyla aynıdır (`../endulus/SES_VE_ALTYAZI_PLANI.md`). Özet ve farklar:

## Kararlar (devralınan)
- Her bölüm için EN ve TR **metin ve ses**. Metin şimdiden hazırlanır; **seslendirme zamanı gelince** yapılır.
- Çizgi film: EN ses + EN yazı, TR ses + TR yazı olarak iki ayrı video. Çizgi filmde ve dijital kitapta alt yazı yok.
- Kitap sesi: EN `en-US-JennyNeural` −8%; TR için vidIQ Derya (voiceId `NNn9dv8zq2kUo7d3JSGG`); `Lexa`→`Leksa`, `Lexo`→`Lekso` okunuş düzeltmesi TTS girişinde. Video sesi: vidIQ George EN, Derya TR.
- Özbek adları için TR okuma notu: Rustam, Dilnoza, doppi, non, patir, madrasa (medrese) olduğu gibi okunur; TTS bozarsa `ses_uret_ozbekistan.py` içindeki okunuş sözlüğüne eklenir.

## Üretim hattı (hazır)
| Adım | Komut (PowerShell, `content/lexo-lexa/ozbekistan`) | Durum |
|---|---|---|
| EN json | `python ..\kitap\build_book.py season-37.txt` | S37 tamam (0 uyarı) |
| TR json + hiza | `python build_tr.py 37` ve `python tr_check.py 37` | S37 tamam, TAMAM |
| Ses (EN/TR) | `python ses_uret_ozbekistan.py --sezon 37 --only 1 --dil both` | yazıldı, çalıştırılmadı |
| DB yükleme | `python yukle_ozbekistan.py --sezon 37` (kapalı yükler; `series=ozbekistan`, `story_no=5`) | yazıldı, çalıştırılmadı |
| Oyun kelimeleri | `python oyun_icerik_ozbekistan.py` (kuru çalışma), yayın günü `--yaz` | S37: 50 kelime, 10 hikâye (kuru çalışma) |

## Zaman çizelgesi
- Ses ve video "zamanı gelince" üretilir; sıra Hikâye 3 ve 4'ten sonradır. TR ses: vidIQ kredisi yenilenince; EN ses: edge-tts ile hemen üretilebilir.
- DB tarafında yeni tablo gerekmez (migration 138 yeterli); seri kodu `ozbekistan`, `story_no=5`.
