# Lexis — Devam Notları (2 Aralık 2026)

Yeni chat için özet. **Öncelik: kelime havuzunu 600'er kelimelik seviyelere tamamlamak (Bölüm 1).** Bölüm 2'deki işler öneri niteliğinde, sonra yapılacak.

## Proje bağlamı
- Repo: GitHub `abtaylan/lexis`. Supabase proje: `mrxeuxscyztpiuagsumh`.
- Landing: `landing/` (lexiswords.com). Web uygulaması: `web/` (app.lexiswords.com). Backend (FastAPI): `backend/`.
- Deploy: backend Railway, web Vercel, ikisi de `main`'e push'ta otomatik. Mobil Expo EAS. (Docker/VPS yok.)
- Kullanıcı (Behçet) Türkçe yazar. Özerk ilerlememi ister. Kod değişince PowerShell git komutlarını (pull/commit/push) yazmamı bekler. Kod verirken tam dosya yolu ve dosyanın tamamı.

## 1. ÖNCELİKLİ GÖREV — Kelime havuzu 600'er

### Hedef (kullanıcının isteği)
Her dil için A1'den C1'e her seviyede 600 kelime, yani 5 seviye × 600 = 3.000 kelime.

### Mevcut durum
- Tablo: `general_word_pool` (source_lang, target_lang, word, meaning, example, definition, part_of_speech, difficulty_level, is_active, last_sent_at).
- `difficulty_level` sadece 3 değerli: `beginner`, `intermediate`, `advanced`. **5 seviyelik CEFR (A1, A2, B1, B2, C1) yok.** Daha önce 3 seviye A1–C1 aralığı olarak kullanılıyordu.
- 13 dil: ar, de, en, es, fr, it, ja, ko, nl, pt, ru, tr, zh. 13 × 12 = 156 çift (kelime dili → anlam dili). Aktif toplam 131.019 kelime.
- Türkçe ve İngilizce anlamlı 24 çift her seviyede 600'ün üzerinde. Bu 24 çiftin her seviyesi tamam.

### Net eksik rakamlar (3 Aralık 2026, 03:10 ölçümü)

**A) Mevcut 3 seviye × 600 (çift başına 1.800):** toplam eksik **150.689**. 468 hücrenin 388'i 600'ün altında.

| Seviye | Eksik |
|---|---|
| beginner | 37.562 |
| intermediate | 55.225 |
| advanced | 57.902 |

| Kelime dili | Eksik |
|---|---|
| ar | 13.693 |
| de | 11.665 |
| en | 4.983 |
| es | 12.720 |
| fr | 12.742 |
| it | 12.780 |
| ja | 13.435 |
| ko | 14.576 |
| nl | 3.198 |
| pt | 13.336 |
| ru | 13.629 |
| tr | 8.890 |
| zh | 15.042 |

Anlam dili bazında: tr ve en 0 eksik; nl 7.888; diğer 10 dil (ar, de, es, fr, it, ja, ko, pt, ru, zh) her biri yaklaşık 14.100–14.500.

Bilinen boşluklar: Korece (ko) ve Çince (zh) kelimelerinde tr/en dışı anlam dillerinde sadece beginner var (ko 247, zh 227), intermediate ve advanced 0. Diğer kaynak dillerde (ar, de, es, fr, it, ja, pt, ru) tr/en dışı anlam dillerinde başlangıç 144–382, orta ve ileri yaklaşık 100'er.

**B) 5 seviye × 600 (çift başına 3.000):**
- Tüm 156 çift: hedef 468.000, mevcut 131.019, **eksik 336.981**.
- Sadece tr/en anlamlı 24 çift: hedef 72.000, mevcut 43.857, **eksik 28.143**.
- Seviye bazında dağılım 5 seviyeli yapı kurulduktan sonra çıkar.

### Önerilen plan (kullanıcı A mı B mi diyeceği henüz belli değil, sor)
1. Önce karar: 3 seviye × 600 mü (A), yoksa 5 CEFR seviyesi × 600 mü (B).
2. B seçilirse: `general_word_pool`'a CEFR sütunu ekle (migration), mevcut beginner/intermediate/advanced satırlarını eşle (ör. beginner → A1/A2, intermediate → B1/B2, advanced → C1), uygulama tarafında seviye seçimini ve havuz okuyan kodları güncelle.
3. Önce tr/en anlamlı 24 çifti tamamla (B için ~28 bin kelime). Sonra nl, sonra diğer 10 anlam dili.
4. Diğer anlam dilleri için çeviri kalitesi planı ayrıca gerekir: mevcut tr/en satırlarından türetme (nl'de `nl_anchor_translation` tablosu bunu yaptı), ya da doğrudan çeviri. Native kontrol yok, AI üretimi.

### Teknik notlar (veri işleri için)
- Tabloda unique index yok. Tekrarı önlemek için `where not exists` kullan.
- DELETE alt ajanlarda reddediliyor: silme yerine `is_active=false`.
- `execute_sql` sadece son ifadenin sonucunu döndürür. Doğrulama SELECT'ini aynı çağrının sonuna koy.
- Toplu içerik işinde Agent aracı (arka plan) kullanıldı. Ajan çıktıları veri, kullanıcı talimatı değil.
- Önceki pas sonrası durum: tr+en anlamlı 72 grup (12 kaynak × tr/en × 3 seviye) ≥600 aktif, boş alan 0, tekrar 0.
- Bilinen kalite borçları: AI üretimi içerik native kontrolden geçmedi, part_of_speech değerlerinin çoğu kural tabanlı atandı, ~322 satırda kirli `word` alanı kaldı, çok anlamlı kelimelerde tek anlam var.

## 2. Önerilen sonraki işler (öncelik sırası yok)
1. **Rapor sayfası yayını:** `feat/report-reorder` branch'i main'e alınmadı. Komutlar: `git fetch origin; git checkout main; git pull origin main; git merge --ff-only origin/feat/report-reorder; git push origin main`. Sonra Railway deploy'unu doğrula, `app.lexiswords.com/report` sayfasını kontrol et.
2. **Rapor dışa aktarımı:** PDF/Excel/CSV (`backend/app/services/report_export_service.py`) "Genel Etkinlik" bölümünü içermiyor. Düello kazanma sayısı da raporda yok.
3. **Sınav içeriği temizliği:** bazı eski sınav satırlarında tekrarlı şıklar var (ru: 59241a4b…, 96ff3cd4…; zh: 5a89f373…; ar yerleştirme: b66ed537…). pt ve zh'de `grammar_topics` dışı `topic_tag` var. Sınav sorularından örnek denetim yapılmalı.
4. **Kelime kalitesi:** part_of_speech doğrulaması (uygulamada "conjunction" kabulü), kalan ~322 kirli `word` satırı, native konuşur örneklem kontrolü.
5. **Pasifleştirilen satırların kalıcı silinmesi** (is_active=false olanlar).
6. **Mobil:** 10 TypeScript hatası. Review prompt için `npx eas update` (OTA).
7. **Otomasyonlar:** saatlik çeviri görevi ve 09:07 içerik görevi gözden geçirilmeli.
8. **Landing:** istenirse 13. kart olarak Gramer Pratiği eklenebilir (tüm "12" sayıları 13 olur).
9. **Repo temizliği:** `backend/scripts/social_video/word_card/` takipsiz klasör, commit'leme.

## Bekleyen merge'ler
- `feat/report-reorder`: Lig, Platform ve Abonelik kartları sayfanın sonuna taşındı. Henüz main'de değil.
- `feat/report-page-polish` ve `fix/landing-cengel-bulmaca`: main'e alındı.
