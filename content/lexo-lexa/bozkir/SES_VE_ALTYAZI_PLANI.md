# Bozkır: Çift Dilli Ses ve Altyazı Planı

Özbekistan ve Endülüs planlarıyla aynıdır (`../ozbekistan/SES_VE_ALTYAZI_PLANI.md`, `../endulus/SES_VE_ALTYAZI_PLANI.md`). Özet ve farklar:

## Kararlar (devralınan)
- Her bölüm için EN ve TR **metin**; ses yalnızca **EN** (7 Aralık 2026 kararı: TR seslendirme yok). Çizgi filmde ve dijital kitapta altyazı yok.
- Kitap sesi: EN `en-US-JennyNeural` −8%. TTS girişinde `Lexa`→`Leksa`, `Lexo`→`Lekso` okunuş düzeltmesi. Video sesi (zamanı gelince): vidIQ George EN.
- Kırgız/Kazak/Türk adları ve yer adları için okuma notu: Aybek, Gülnar, Oş (Osh), Özgen (Uzgen), Naryn, Taş Rabat (Tash Rabat), Kaşgar (Kashgar), Balasagun, Taraz, Otrar, Sayram, Türkistan (Turkestan), Kutadgu Bilig, Divanü Lügati't-Türk; TTS bozarsa `ses_uret_bozkir.py` içindeki okunuş sözlüğüne eklenir (EN metinde yer adları İngilizce yaygın yazımıyla, TR metinde Türkçe yazımıyla).

## Üretim hattı
| Adım | Komut (PowerShell, `content/lexo-lexa/bozkir`) | Durum |
|---|---|---|
| EN json | `python ..\kitap\build_book.py season-46.txt` | bekliyor (metin yok) |
| TR json + hiza | `python build_tr.py 46` ve `python tr_check.py 46` | betik hazır, çalıştırılmadı |
| EN ses | `python ses_uret_bozkir.py --sezon 46 --only 1 --dil en` | betik hazır, çalıştırılmadı |
| DB yükleme | `python yukle_bozkir.py --sezon 46` (kapalı; `series=bozkir`, `story_no=6`) | betik hazır, çalıştırılmadı |
| Oyun kelimeleri | `python oyun_icerik_bozkir.py` (kuru çalışma), yayın günü `--yaz` | betik hazır, çalıştırılmadı |

## Zaman çizelgesi
- Önce tüm metin (EN+TR), sonra EN ses ve kapalı DB yüklemesi, yayın gününde `--yayinla`. Video zamanı gelince.
- DB tarafında yeni tablo gerekmez; seri kodu `bozkir`, `story_no=6`.
