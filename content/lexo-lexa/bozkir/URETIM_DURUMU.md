# Bozkır — Üretim Durumu ve Yayın Günü Listesi (14 Aralık 2026)

Kural (Özbekistan kalıbı): önce EN+TR metin; sonra EN ses ve DB yükleme (kapalı); video, oyun kelimeleri ve vitrin işleri "zamanı gelince"; yayın günü birlikte açılış.

## Hazır (repoda; henüz commit edilmedi)
| Parça | Dosya / yer | Durum |
|---|---|---|
| Plan ve kurallar | `PROJE.md`, `SERI_BELGESI.md`, `SEZON_PLANI.md`, `DOGRULAMA_LISTESI.md`, `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md`, `TASLAK_ORIJINAL.md` | tamam (14 Aralık) |
| Metin EN + TR | `season-46.txt` … `season-54.txt`, `.tr.txt` | **YOK** (sıradaki iş) |
| Kitap JSON (EN, TR) | `season-NN.json`, `season-NN.tr.json` | YOK |
| Üretim betikleri | `build_tr.py`, `tr_check.py`, `ses_uret_bozkir.py`, `yukle_bozkir.py`, `oyun_icerik_bozkir.py` | Özbekistan kopyası, S46–S54/`bozkir`/story 6 olarak uyarlandı; çalıştırılmadı |
| Karakterler | `gorseller/karakterler/*.svg` | YOK |
| Backend `STORIES` | `backend/app/api/routes/cartoon.py` | 6. hikâye eklenmedi |
| Rozetler | yeni migration `lexo_season_46..54` | yazılmadı |
| Dijital Kitap vitrini | `web/src/lib/bookApi.ts`, `mobile/src/api/books.ts`, kapak `bozkir.svg` | eklenmedi |

## Doğrulama durumu
DOGRULAMA_LISTESI.md: Kutadgu Bilig, Divan, Burana/Balasagun, Taş Rabat, Farabi, Yesevi/Türkistan (6 ana nokta) web'den kontrol edildi; S46–S54 ayrıntıları ("doğrulanmadı" bölümü) sezon yazılırken kontrol edilecek.

## Zamanı gelince (sırayla)
1. Metin: S46 → S54 (her sezonda önce ilgili ⚠ maddeleri web'den kontrol).
2. EN json, TR json ve hiza (`build_tr.py`, `tr_check.py`).
3. EN ses (`ses_uret_bozkir.py`), sonra DB yükleme kapalı (`yukle_bozkir.py`).
4. Backend `STORIES` 6. hikâye, `MAX_SEASON=54`; rozet migration; Dijital Kitap vitrini ve kapak.
5. Web ve mobil okuyucu sahneleri (`BookScene…`, `BookCast.tsx`, `castArt.ts`): kalpak, keçe, yurt, Kaşgar çinisi.
6. Oyun içeriği `--yaz` (yayın günü).
7. Çizgi film (EN, altyazısız) zamanı gelince; Lexo & Lexa video ekranı/landing sekmeleri o gün.
8. Yayın günü `--yayinla`.

## Açık kararlar (Behçet; önerilenler geçerli)
SERI_BELGESI.md §9 (10 madde). Hikâye 5 finaline (S45E10) bağlanma: S46E1 yazılırken `ozbekistan/season-45.txt` son bölümü okunur.
