# Lexis Dijital Kitap: çok dilli metin ve seslendirme görevi

Başlangıç: 28 Aralık 2026.

## Kararlar
- Türkçe metin ve seslendirmeyle başlanır; diğer diller aynı yapıyla sırayla devam eder.
- Seslendirme ücretsiz Edge TTS ile yapılır. TR sesi: `tr-TR-EmelNeural`, -8% (betiklerdeki mevcut ayar).
- Bu karar, hikâye klasörlerindeki eski "TR seslendirme yok" notlarının yerine geçer.

## Mevcut durum (kod + canlı DB, 28 Aralık)
- Veri: `cartoon_books` / `cartoon_book_chapters`, ses: `book-audio` bucket. TR alanları `*_tr` sütunlarında (migration 138).
- Web: `web/src/app/(app)/digital-book/**`, `web/src/lib/bookApi.ts` (Supabase'ten doğrudan okur).
- Mobil: `digital-book.tsx`, `digital-book-reader.tsx`, `mobile/src/api/books.ts`; backend `backend/app/api/routes/books.py`.
- İçerik: `content/lexo-lexa/<slug>/` (+ Hikâye 1: `content/lexo-lexa/kitap/`).

| Kapsam | Bölüm | TR metin | TR ses (DB) | TR ses (PC'de hazır) |
|---|---|---|---|---|
| Hikâye 1 | 90 | yok | yok | yok |
| Kutsal Yolculuk (2) | 90 | var | 10 (S10) | 10 |
| Balkanlar (4) | 90 | var | yok | 90 |
| Deniz (8) | 90 | var | yok | 90 |
| Diğer 9 hikâye | 810 | var | yok | yok |

- Balkanlar, Deniz ve KY S10 yerel seslerinde cümle sayısı güncel TR metinle uyuşuyor (cümle içeriği ayrıca karşılaştırılmadı).

## Tespit edilen eksikler
1. Okuyucu (web + mobil) TR'yi yalnızca `audio_path_tr` doluysa açıyor. TR metni olan 1070 bölümde Türkçe görünmüyor.
2. Dil seçimi `en | tr` ve `*_tr` sütunlarına bağlı; üçüncü bir dil eklenemiyor.
3. TR paragraflarda hedef kelime vurgusu (`highlights`) yok.
4. Olası hata (canlıda doğrulanacak): yayında 1170 bölüm var; bölüm indeksi sorgusu (`fetchChapterIndex`, `list_books`) sayfalama yapmıyor. Supabase varsayılan 1000 satır sınırı geçerliyse bazı sezonlarda bölüm sayısı eksik görünür.
5. Her hikâyenin ayrı `ses_uret_*.py` / `yukle_*.py` kopyası var.

## Plan

### Faz 0: Hazırlık
- [x] Madde 4'ü doğrula ve düzelt (sayfalama).

### Faz 1: Türkçe metni görünür yap
- [x] Web + mobil: dil seçici ses olmasa da görünsün; ses yoksa oynatıcı gizlensin ve "Türkçe ses yakında" yazsın.
- [ ] İlk açılışta arayüz dili TR ise TR seçili gelsin mi: karar bekliyor (varsayılan: evet).
- [ ] Mobil yayın: OTA veya yeni sürüm.

### Faz 2: Ses hattı
- [x] Tek ortak betik: `content/lexo-lexa/kitap_ses.py --hikaye --sezon --dil` (üret + yükle, kaldığı yerden devam).
- [x] GitHub Actions iş akışı (elle tetiklenen): PC'de komut çalıştırmaya gerek kalmaz. `SUPABASE_SERVICE_KEY` GitHub secret olarak Behçet tarafından eklenir.
- [x] Tek bölümlük deneme (Edge TTS'in GitHub sunucusunda çalıştığı ve telaffuz: Lexo/Lexa, yer adları). Çalışmazsa PC'de çift tıkla çalışan betik.
- [x] Hazır 180 sesi yükle (önce yerel JSON = DB metni kontrolü; yükleme metni de üstüne yazar).
- [x] Kalan 900 bölümü üret (KY S10 dahil hepsi Emel sesiyle).
- [x] Doğrulama SQL: hikâye başına `count(audio_path_tr)` = 90, zaman çizelgesi cümle sayısı = metin.

### Faz 3: Hikâye 1 Türkçesi
- [x] 90 bölüm TR metin (EN ile cümle cümle hizalı), kelime tanımı, quiz; `title_tr`.
- [x] Ses + yükleme.

### Faz 4: Çok dilli altyapı
- [x] Yeni tablo `cartoon_book_chapter_translations` (chapter_id, lang, title, paragraphs, words, quiz, timeline, audio_path, audio_duration_ms, is_published) + RLS.
- [x] Karar değişti (28 Aralık): TR `*_tr` sütunlarında kalır, tablo yalnız diğer 11 dil için.
- [x] API ve okuyucular `lang` parametresiyle çalışır; dil listesi bölümde var olan çevirilerden gelir; olmayan dilde "yakında".
- [x] Arapça için sağdan sola düzen.
- [ ] Japonca/Çince için sayfalama ve kelime vurgusu (boşluksuz metin).

### Faz 5: Diğer diller
- Toplu hat (28 Aralık): `content/lexo-lexa/ceviri_uret.py` + `.github/workflows/kitap-ceviri.yml` (ücretsiz Google çevirisi, 429 gelince durur, 3 saatte bir devam eder). Çeviriler yayınsız; onaydan sonra `is_published` açılır.
Önerilen sıra: de, fr, es, it, pt, nl, ru, ar, ja, ko, zh. Her dil: çeviri -> kontrol -> tek bölüm ses denemesi -> toplu ses -> yayın.

## Kapasite
- Bugün: depolama toplam yaklaşık 2,1 GB, veritabanı 290 MB.
- Tahmin: dil başına yaklaşık 1,8 GB ses (64 kbps); 13 dil yaklaşık 23 GB. Supabase Pro'da 100 GB dosya depolama dahil.

## Risk
- `edge-tts` Microsoft'un resmi bir API'si değil; kısıtlanabilir veya kesilebilir, ticari kullanım koşulları net değil. Üretilen mp3'ler bizde kaldığı için yayındaki sesler etkilenmez.

## Karar (28 Aralık)
- Diğer diller TR ile aynı yapıda: çeviri metin, İngilizce hedef kelimeler + o dilde tür/tanım, o dilde quiz.

## Eski açık karar
- Diğer dillerde metin "o dili öğrenme" sürümü mü (5 hedef kelime o dilde vurgulu), yoksa yalnız çeviri + dinleme mi? Faz 4'ten önce netleşmeli.
