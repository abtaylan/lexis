# Hint — Kapsam ve Süreç

Kaynak: YENI_HIKAYE_EKLEME_REHBERI.md (15 Aralık 2026). Bu hikâyede rehberin tüm aşamaları (A–G) uygulanır; Bozkır'da sonradan düzeltilen 10 hata baştan önlenmiştir (aşağıdaki tablo).

| Bozkır hatası | Hint'te önlem |
|---|---|
| Ses betiği sayı listesi 45'te bitiyordu | `NUM` 0–63 üretildi (`ses_uret_hint.py`) |
| Ses klasörü `.gitignore`'da yoktu | `hint/audio/` ve `hint/audio_dry/` eklendi |
| `STORY_COUNT` ve `story6` başlıkları eksikti | `STORY_COUNT=7`, 13 dilde `story7` (web, mobil, landing) |
| Kartlar sabit `[0..4]` dizisiydi | web/mobil `STORY_COUNT`'tan üretir; landing `[0..6]` |
| Landing ayrı proje olduğu için unutuldu | `LexoLexa.tsx`, `KidsStories.tsx`, `kidsLandingStrings.ts`, `lexoLexaStrings.ts` güncellendi |
| Kitap açıldı, bölümler kapalı kaldı | Yayın günü SQL'i (rehber §6) URETIM_DURUMU.md'de |
| Rozet migration'ı uygulanmadı | `153_lexo_story_badges_hint.sql` yazıldı; uygulama bekliyor (Behçet onayı) |
| Çizgi film kuyruğu numaralaması | Çizgi film "zamanı gelince"; kitap numarası esas |
| Secret key sohbete yapıştırılıyor | Anahtar yalnız `$env:` ile; yapıştırıldıysa yenile |
| Sticker/Atölye ve köprü kontrolü | Köprü S54E10→S55E1 kontrol edildi; sticker paketi kapsam dışı (Behçet kararı) |

Kapsam dışı (Behçet'e sorulacak): Sticker & Atölye paketleri, çizgi film üretimi, kredi harcayan araçlar (vidIQ, Suno, Windsor).
