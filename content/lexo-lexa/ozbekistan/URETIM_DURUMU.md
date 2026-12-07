# Özbekistan — Üretim Durumu ve Yayın Günü Listesi (6 Aralık 2026)

Kural (Behçet, 6 Aralık 2026): Endülüs'ün sistemdeki hâli örnek alınır. İngilizce ve Türkçe metin şimdiden hazırlanır; **seslendirme, video ve oyun kelimeleri "zamanı gelince"** yapılır. O zamana kadar Özbekistan Dijital Kitap vitrininde ve yol haritasında **Yakında** görünür.

## Hazır (repoda)
| Parça | Dosya / yer | Durum |
|---|---|---|
| Plan ve kurallar | `SERI_BELGESI.md`, `SEZON_PLANI.md`, `DOGRULAMA_LISTESI.md`, `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md` | tamam |
| Metin EN + TR (hizalı) | `season-37.txt`, `season-37.tr.txt` | **S37–S45 tamam (tüm metin bitti)** (her biri 10 bölüm, 0 uyarı, TAMAM); ses/video/oyun/DB bekliyor |
| Kitap JSON (EN, TR) | `season-37.json`, `season-37.tr.json` | S37–S43 üretildi |
| Üretim betikleri | `build_tr.py`, `tr_check.py`, `ses_uret_ozbekistan.py`, `yukle_ozbekistan.py`, `oyun_icerik_ozbekistan.py` | hazır (ses/yükleme/oyun yazımı çalıştırılmadı) |
| Karakterler | `gorseller/karakterler/*.svg` (Dede, Rustam, Dilnoza, Kitap bekçisi, Zulfiya, Anvar, Bahodir, Madina), `karakterler.html` | S37 kadrosu hazır; her yeni sezonda `karakterler_uret.py` içindeki `C = [...]` listesine eklenir |
| Backend | `backend/app/api/routes/cartoon.py::STORIES`: Hikâye 4 `balkanlar` (S28–36) ve Hikâye 5 `ozbekistan` (S37–45); Hikâye Sırası oyunu yayındaki kitap bölümlerini de sayar | eklendi |
| Rozetler | `supabase/migrations/140_lexo_story_badges_4_5.sql` (`lexo_season_28..45`) | **yazıldı, Supabase'e henüz uygulanmadı** |
| Dijital Kitap vitrini | `web/src/lib/bookApi.ts`, `mobile/src/api/books.ts`: Özbekistan kartı; kapak `web/public/book-covers/ozbekistan.svg` (geçici tasarım) | eklendi, DB'de yayında kitap olmadığı için "Yakında" |
| Yol Haritası (web/mobil) | API'deki `stories` listesinden dinamik | Hikâye 4 ve 5 otomatik "Yakında" görünür |

"Yakında" mantığı Endülüs ile aynı: DB'de `ozbekistan` kitapları yayında değilken (RLS) kart soluk ve "Yakında"; bölümler yayına alınınca kendiliğinden açılır.

## Bilerek yapılmayanlar (zamanı gelince)
- **Lexo & Lexa video ekranı ve landing sekmeleri** (`lexo-lexa.tsx` mobil/web, `LexoLexa.tsx`, 13 dilli `lexoLexaStrings.ts`, `STORY_COUNT`): 3 hikâyeye göre yazılı ve çizgi film bölümü içindir. Hikâye 4–5'in videosu çıkmadan eklenmez (5 sekme sığmıyor, kaydırmalı tasarım gerekir).
- **Günlük yayın görevi** ("Lexo & Lexa günlük bölüm paylaşımı"): Endülüs için "EK" bölümü var. Özbekistan videoları sırası gelince aynı kalıpla (series=ozbekistan, sezon 37–45, EN/TR ayrı video, YouTube playlist "Özbekistan (EN)/(TR)") eklenir. Şimdi dokunulmadı.

## Zamanı gelince (sırayla)
1. **EN ses:** `python ses_uret_ozbekistan.py --sezon 37 --only 1 --dil en` ile dene, sonra tüm sezonlar.
2. **TR ses:** vidIQ Derya ile (kredi yenilenince; Endülüs TR sesinden sonra).
3. **DB yükleme (kapalı):** `$env:SUPABASE_URL`, `$env:SUPABASE_SERVICE_KEY`, sonra `python yukle_ozbekistan.py` (ses yoksa `--ses-yok`). Önce 140 numaralı migration Supabase'e uygulanmalı.
4. **Web okuyucu:** `BookSceneKY.tsx` kalıbıyla `BookSceneOzbekistan` (bölüm başına sahne planı), `BookCast.tsx` isim listesi ve kıyafet kuralı (doppi, cami/külliyede eşarp), `castArt.ts`.
5. **Mobil okuyucu:** 1.0.10 build'iyle birlikte.
6. **Oyun:** `python content/lexo-lexa/ozbekistan/oyun_icerik_ozbekistan.py --yaz` (yazılan sezon sayısı × 50 kelime).
7. **Çizgi film:** günlük bölüm üretimi Hikâye 3 ve 4'ten sonra Özbekistan'a geçirilir; EN ve TR ayrı video, alt yazı yok; YouTube, Instagram, Facebook.
8. **Yayına alma:** Hikâye 3, 4 ve 5 birlikte; `python yukle_ozbekistan.py --yayinla`; Lexo & Lexa video ekranı/landing sekmeleri o gün eklenir.
9. **Kapak:** `ozbekistan.svg` geçici; kesin kapak (ipek, yıldız, Registan/Hive silüeti) çizim aşamasında.

## Açık kararlar (Behçet; önerilenler geçerli)
SERI_BELGESI.md §9 maddeleri. Hikâye 4'ün S36E10'u yazılınca S37E1 ile eşlenecek: S37E1 7 Aralık'ta S36E10 ile uyumlandı (paket Mostar'da Dede'den alınır, bir hafta sonra evde açılır; ipek koyu mavi-pembe-altın).
- 7 Aralık 2026: rozetler Supabase'e uygulandı (migration 140, lexo_season_28–45 = 18 satır; 141 kapsandığı için gereksiz). STORIES backend'de 5 hikâye olarak zaten var.
- 7 Aralık 2026 (Balkanlar kalıbıyla eşlendi): oyun içeriği `lexo_game_content.json`'a yazıldı (+450 kelime, +90 hikâye; toplam 2250/450); `yukle_ozbekistan.py` Balkanlar gibi varsayılan olarak yalnız EN ses yükler (`--tr-ses` ile TR de); metin/kelime/quiz S37–S45 Supabase'e KAPALI yüklendi (90 bölüm, TR dolu). Backend/vitrin/web/mobil/landing/rozet entegrasyonu Balkanlar commit'leriyle zaten hazır. KALAN: EN ses üretimi (Behçet'in bilgisayarında, internet gerekir): `python ses_uret_ozbekistan.py --sezon 37 --only 1 --dil en`, sonra 37–45 hepsi; sonra `python yukle_ozbekistan.py` (ses dahil), en son `--yayinla` (3-4-5 birlikte canlıya çıkış kararıyla).
- 7 Aralık 2026 (öğleden sonra): EN ses 90/90 bölüm üretildi ve Supabase'e yüklendi (S37–S45; 24–42 dk/sezon, toplam ~4,7 saat; TR ses yok, yalnız metin), zaman çizelgeleri tamam, hepsi KAPALI. Kalan: yayın günü --yayinla, final kapak, video/landing işleri.
