# Lexis — Sınav İçerikleri: Kalan İşler (devir notu)

Tarih: 15 Aralık 2026. Bu dosya, sınav (YDS / YÖKDİL) soru içeriği işini yeni bir chatte takip etmek için hazırlandı.
Kod tarafı (backend, web, mobil, landing) hazır. Kalan iş, soru bankasının üretilmesi ve yüklenmesi.

## 1. Durum özeti

| Konu | Durum |
|---|---|
| Deneme sınavı altyapısı (başlat/bitir/analiz/günlük tekrar/tür pratiği) | Hazır |
| Canlı sınav altyapısı (anket, geri sayım, 15 dk giriş, sıralama, premium kapısı) | Hazır |
| Sınav sonuç analizi, hedef puan, tür bazlı 10 soru pratiği | Hazır |
| Landing "Sınavlar" bölümü (13 dil) | Hazır |
| Canlıdaki veritabanı doğrulaması | Kullanıcı doğruladı, başarılı |
| **Soru bankası** | **Sadece `yds-en-01` var. Geri kalan 99 deneme + 16 canlı sınav yok** |
| İngilizce dışı diller için soru bankası | Yok, bu diller sitede "YAKINDA" görünüyor |

## 2. Üretilecek içerik (İngilizce, `lang=en`)

### 2.1 Deneme sınavları (practice havuzu): 100 dosya
- **YDS:** 25 deneme (`mock_no` 1–25). `yds-en-01` hazır, kalan 24.
- **YÖKDİL Fen:** 25 deneme
- **YÖKDİL Sağlık:** 25 deneme
- **YÖKDİL Sosyal:** 25 deneme
- Her deneme **80 soru**, süre **180 dk**.
- Kısa test (ücretsiz, 20 soru) ve tam test (80 soru, premium) aynı 80 soruluk denemeden türetiliyor; ayrıca üretim gerekmez.

### 2.2 Canlı sınavlar (live havuzu): 16 sınav × 80 soru
- Yılda 4 sezon (Şubat, Mayıs, Ağustos, Kasım) × 4 tür (YDS, YÖKDİL Fen, Sağlık, Sosyal) = **16 sınav**.
- Sorular deneme havuzundan ayrı olmalı; aynı soru iki havuza girmesin.
- Kullanıcıya soru sayısı pakete göre kısılıyor: Bronz 40, Gümüş 60, Altın 80. Bu yüzden 80 soru eşit aralıklı örneklenecek, her kategoriden dengeli çıkması için sıralama/kategori dağılımı düzgün olmalı.

## 3. Soru dağılımı (blueprint), kodda zorunlu

**YDS (80):** vocab 6, grammar 10, cloze 10 (2 grup × 5), sentence_completion 10, translation_en_tr 3, translation_tr_en 3, reading 20 (4 grup × 5), dialogue 5, close_meaning 4, paragraph_completion 4, irrelevant_sentence 5.

**YÖKDİL (80):** vocab_grammar 20, cloze 10 (2 grup × 5), sentence_completion 11, translation_en_tr 6, translation_tr_en 6, paragraph_completion 6, irrelevant_sentence 6, reading 15 (3 grup × 5).

Kaynak: `backend/app/services/mock_blueprints.py` (`blueprint_for`). Dağılım tutmazsa dosya reddedilir.

## 4. JSON biçimi

Örnek dosya: `backend/app/data/mock_exams/yds-en-01.json`

```json
{
  "exam_type": "yds",
  "lang": "en",
  "field": null,
  "mock_no": 1,
  "source": "claude-authored",
  "questions": [
    {
      "position": 1,
      "category": "vocab",
      "group": null,
      "passage": null,
      "question_text": "The committee decided to ---- the proposal because ...",
      "options": [
        {"id": "a", "text": "inhabit"},
        {"id": "b", "text": "assemble"},
        {"id": "c", "text": "endorse"},
        {"id": "d", "text": "reject"},
        {"id": "e", "text": "predict"}
      ],
      "correct": "d",
      "explanation": "Türkçe kısa açıklama."
    }
  ]
}
```

Kurallar:
- `exam_type`: `yds` veya `yokdil`. YÖKDİL'de `field`: `fen`, `saglik` veya `sosyal`. YDS'de `field: null`.
- Dosya adı: `<tür>-<dil>[-<alan>]-<no>.json`, örn. `yds-en-02.json`, `yokdil-en-fen-01.json`, `yokdil-en-saglik-12.json`.
- 80 soru, `position` 1..80 ardışık.
- Her soruda 5 şık (id: a, b, c, d, e), şıklar birbirinden farklı. `correct` a–e.
- `explanation` zorunlu (Türkçe, kısa).
- `cloze`, `reading`, `irrelevant_sentence` sorularında `passage` zorunlu.
- Ortak metinli gruplarda (`group` alanı, örn. `c1`, `r1`) her grup tam 5 soru.
- Yinelenen soru olmasın. Doğru şık dağılımı dengeli olsun (tek harf 28'den fazla çıkarsa dosya reddedilir).

## 5. Doğrulama ve yükleme akışı

1. **Kontrol:** `python backend/scripts/check_mock_json.py backend/app/data/mock_exams/<dosya>.json` (birden çok dosya verilebilir). Çıktı `OK` değilse hataları düzelt.
2. **Deneme dosyaları:** doğrulanan JSON'ları `backend/app/data/mock_exams/` içine koy, commit/push et. Backend her açılışta (`seed_mock_exams`) eksik denemeleri veritabanına otomatik yükler; zaten yüklü olanı atlar.
3. **Canlı sınavlar:** önce takvim açılır, sonra her sınava sorular yüklenir (aşağıda).

### Canlı sınav takvimi ve soru yükleme (admin yetkili istekler)
- `POST /api/v1/live/admin/schedule-year` gövde `{"year": 2027}`. Yıl için 16 canlı sınavı ve her biri için 3 pazar günü 10:00 anket seçeneğini açar. Mevcutlar atlanır. Bu çağrı yapılmadan canlı sınav listesi boş kalır.
- `POST /api/v1/live/admin/exams/{exam_id}/questions` gövde `{"questions": [...]}`: 80 soruluk dizi (deneme dosyasındaki `questions` ile aynı biçim). Kategori dağılımı blueprint ile aynı olmalı. Sınavda zaten soru varsa 409 döner.
- `exam_id`'leri `GET /api/v1/live/exams` veya Supabase `live_exams` tablosundan al.
- Canlı sınav JSON dosyalarını da `check_mock_json.py` ile doğrula (aynı biçim, `mock_no` önemsiz). Not: şu an canlı soruları repoya koyup otomatik yükleyen bir mekanizma yok, yükleme yukarıdaki admin ucuyla yapılıyor.

## 6. Üretim önerisi (kullanıcı Gemini ile üretiyor)

- Önce tek bir YDS dosyası üret, `check_mock_json.py` ile geçir, sonra aynı komutla toplu üret.
- Gemini'ye `yds-en-01.json` örnek olarak verilip blueprint tablosu (bölüm 3) komuta eklenmeli.
- Her toplu üretimden sonra tüm dosyalar tek komutta kontrol edilir: `python backend/scripts/check_mock_json.py backend/app/data/mock_exams/*.json`
- YÖKDİL alanlarında (fen, sağlık, sosyal) okuma metinleri o alana özgü olmalı.
- Sorular özgün olsun; gerçek YDS/YÖKDİL çıkmış sorularının kopyası olmasın.

## 7. Önemli kısıtlar (kullanıcı kararı)

- `mock_generator.py` (Claude API ile soru üretimi) **kullanıcının açık onayı olmadan çalıştırılmayacak**. Kredi harcar.
- Kredi/ücret harcayan hiçbir aracı önce sormadan kullanma.
- Sınav özellikleri 13 dilde olmalı; sorusu olmayan dillerde sayfa gizlenmez ama "YAKINDA" gösterilir (zaten yapıldı).
- Yanıt dili Türkçe, çalışma otonom.

## 8. İngilizce dışı diller (sonraki aşama, öncelik düşük)

Henüz soru bankası yok; bu diller "yakında" olarak kalıyor.
- YDS: Almanca, Fransızca, Rusça, Arapça
- e-YDS: İspanyolca, İtalyanca
- YÖKDİL Sosyal: Almanca, Arapça, Fransızca

Bu diller açılırken `live_exams.py` içindeki `LANG = "en"` sabiti ve web/mobilde `isExamLocale` (şu an yalnızca tr/en) kontrolü dil bazlı genişletilmeli. Bunlar kod değişikliği gerektirir; soru bankası hazır olunca ayrı iş olarak ele alınmalı.

## 9. Diğer sınavlar (TOEFL, IELTS, DELF, JLPT, HSK vb.)

"Diğer Sınavlar" sayfası kataloğu gösteriyor (kilitli/hazır etiketleriyle), ancak bu sınavların soru bankası yok. Önceliği kullanıcı belirleyecek; YDS/YÖKDİL tamamlandıktan sonra sıraya alınır.

## 10. Kontrol listesi

- [ ] YDS 02–25 üretildi ve doğrulandı (24 dosya)
- [ ] YÖKDİL Fen 01–25 (25 dosya)
- [ ] YÖKDİL Sağlık 01–25 (25 dosya)
- [ ] YÖKDİL Sosyal 01–25 (25 dosya)
- [ ] Dosyalar repoya eklendi, backend yeniden başlatıldı, `mock_questions` satır sayısı kontrol edildi (her deneme 80 satır)
- [ ] `schedule-year` ile yıllık canlı takvim açıldı
- [ ] 16 canlı sınavın 80'er sorusu admin ucuyla yüklendi
- [ ] Web ve mobilde YDS/YÖKDİL deneme listesi ve canlı sınav sayfası gerçek veriyle denendi
- [ ] (Sonra) İngilizce dışı diller ve diğer sınavlar için plan
