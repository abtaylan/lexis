# Hint: Çift Dilli Ses ve Altyazı Planı

Bozkır, Özbekistan ve Endülüs planlarıyla aynıdır. Özet ve farklar:

## Kararlar (devralınan)
- Her bölüm için EN ve TR **metin**; ses yalnızca **EN** (TR seslendirme yok). Dijital kitapta ve çizgi filmde altyazı yok.
- Kitap sesi: EN `en-US-JennyNeural` −8%. TTS girişinde `Lexa`→`Leksa`, `Lexo`→`Lekso` (yalnız tr- seslerde).
- Okuma notu (ad/yer): Çolpan, Mirzo, Belh (Balkh), Herat, Gevherşad (Gawhar Shad), Bihzad, Nevâî (Navai), Gazne (Ghazni), Biruni, Kabil (Kabul), Babür (Babur), Hayber (Khyber), Lahor (Lahore), Şalimar, Delhi, Agra, Hayderabad, Golkonda, Çarminar (Charminar), Gucerat (Gujarat), Surat. TTS bozarsa `ses_uret_hint.py` içindeki okunuş sözlüğüne eklenir.

## Üretim hattı (PowerShell, `content/lexo-lexa/hint`)
| Adım | Komut | Durum |
|---|---|---|
| EN json | `python ..\kitap\build_book.py season-55.txt` | S55 metni hazır; diğerleri bekliyor |
| TR json + hiza | `python build_tr.py 55` ve `python tr_check.py 55` | betik hazır |
| EN ses | `python ses_uret_hint.py --sezon 55 --only 1 --dil en` (önce `--dry`) | `NUM` listesi 63'e uzatıldı |
| DB yükleme | `python yukle_hint.py --sezon 55` (kapalı; `series=hint`, `story_no=7`) | betik hazır |
| Oyun kelimeleri | `python oyun_icerik_hint.py` (kuru), yayın günü `--yaz` | betik hazır |

DB tarafında yeni tablo gerekmez; seri kodu `hint`, `story_no=7`.
