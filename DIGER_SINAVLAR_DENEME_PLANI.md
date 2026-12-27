# Diğer Sınavlar: Deneme Altyapısı ve İçerik Planı (27 Aralık 2026)

Kapsam: YDS/YÖKDİL dışındaki 16 uluslararası sınav için gerçek formatta hazır denemeler. Konuşma bölümü yok. Canlı sınav yok. Her sınava 10 deneme.

## Kurallar (değişmez)
- Claude API / Gemini / ücretli TTS KULLANMA (kredi harcar). İçerik elle yazılır.
- Kod değişince PowerShell git komutları verilir; commit/push toplu atılır.
- Bir özellik tüm dillerde olmalı; olmayan yerde "yakında" yazılır.
- Cihazda silme yok: dosyalar `_to_delete/` altına taşınır.

## Mevcut durum (DB, 27 Aralık)
- `exam_catalog`: 18 sınav yayında, hepsinde soru havuzu var (IELTS 148, TOEFL 154, Goethe 737, TestDaF 264, DELE 544, SIELE 456, DELF 541, TCF 462, CELI 531, CILS 469, JLPT 1020, TOPIK 1000, NT2 1024, CAPLE 641, CELPE-Bras 359, TORFL 1008, HSK 1002, Arabic 1000).
- Hazır deneme (`mock_questions`, pool=practice) YALNIZCA yds/yokdil için var. Deneme altyapısı (`mock_exams.py`, `mock_blueprints.py`, `check_mock_json.py`, web `mock/[type]`, mobil `ExamFlowScreen`) yds/yokdil'e kilitli.
- `mock_questions`: exam_type text, category text, options jsonb, correct_option NOT NULL, passage, group_key. CHECK kısıtı yok: yeni exam_type eklemek için şema değişikliği gerekmez.

## Teknik tasarım
1. `mock_blueprints.py`: `ielts`, `toefl` (sonra diğerleri) için BLUEPRINT, bölüm süreleri, şık sayısı (IELTS T/F/NG = 3 şık, çoktan seçmeli = 4, TOEFL = 4).
2. `mock_exams.py`: `_check` ve `catalog` sınav listesini blueprint sözlüğünden okur; puanlama sınava özel ölçek (IELTS 0-9 band, TOEFL 0-6 yeni ölçek, diğerleri yüzde/CEFR) sonuç ekranında gösterilir, `score` yüzde olarak saklanır.
3. `check_mock_json.py`: blueprint'e göre sınava özel denetim (şık sayısı, bölüm dağılımı, passage/grup kuralları).
4. Dinleme: ses dosyası YOK. Soru `passage` alanında transkript tutulur, `category=listening`. Web `speechSynthesis`, mobil `expo-speech` ile cihaz sesi okur, metin cevaptan sonra açılır. Dil kodu sınavın diline göre ayarlanır.
5. Yazma: `category=writing`, `correct_option='w'` (puanlamaya girmez). `options` jsonb alanında `{min_words, minutes, rubric[]}`, `question_text` görev, `passage` veri/grafik tablosu, `explanation` model cevap. Arayüz: sayaçlı editör, kelime sayacı, süre bitince kilit; bitince model cevap + puanlama kriterleri ile kendini değerlendirme listesi. Yapay zekâ ile puanlama yok (kredi); sonra ayrıca sorulur.
6. Web `mock/[type]/page.tsx` ve mobil ExamFlowScreen: bölüm geçişi (sekmeli), bölüm süresi, yazma editörü, dinleme oynatıcısı.
7. "Diğer Sınavlar" kartı: Hazır deneme sayısı + "Denemeler" düğmesi; denemesi olmayan sınavda mevcut davranış korunur.

## Sınav formatları (konuşma hariç)
| Sınav | Bölümler | Soru/Süre |
|---|---|---|
| IELTS Academic | Okuma (3 metin), Dinleme (4 bölüm), Yazma T1+T2 | 40 + 40 soru, 60/30 dk, 20+40 dk |
| TOEFL iBT (2026) | Okuma (Complete the Words, Daily Life, Academic), Dinleme, Yazma (Build a Sentence, E-mail, Academic Discussion) | bölüm sayıları blueprint'te |
| Goethe / TestDaF | Lesen, Hören, Schreiben (+ Sprachbausteine) | |
| DELE / SIELE | Comprensión lectora, auditiva, Expresión escrita | |
| DELF / TCF | CO, CE, EE, Structures de la langue (TCF) | |
| CELI / CILS | Comprensione scritta, ascolto, produzione scritta | |
| JLPT / HSK / TOPIK | Okuma, dinleme, dilbilgisi/kelime (yazma: HSK 3+, TOPIK II) | |
| NT2 / CAPLE / CELPE-Bras / TORFL / Arabic | sınav kılavuzuna göre bölümler | |

Kılavuz doğrulaması: her sınav için resmi kılavuzdan bölüm/süre/soru sayısı doğrulanır, sonra blueprint yazılır (YDS'te yapıldığı gibi).

## Sıra
1. IELTS, TOEFL (altyapı + 1 pilot deneme + onay + kalan 9'ar deneme)
2. Goethe, TestDaF, DELE, SIELE, DELF, TCF, CELI, CILS
3. JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arabic

## Üretim kapasitesi (dürüst not)
16 sınav x 10 deneme x ~80 soru ≈ 12.800 soru, hepsi elle yazılacak. Büyük iş: birkaç oturuma bölünür, her sınav bittiğinde tek commit.
