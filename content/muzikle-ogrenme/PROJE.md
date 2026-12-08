# Lexis — Müzikle Dil Öğrenme (LingoClip benzeri) — Proje Kapsamı

> Durum: FİKİR / KAPSAM AŞAMASI (6 Aralık 2026). Henüz kod yok.
> Bu dosya yeni sohbette projeyi kaldığı yerden sürdürmek için devir notudur.
> Konum: `content/muzikle-ogrenme/PROJE.md`

## 1. Neden

- Yabancı dilde müzik dinleyip sözleri takip etmek, kelime/dinleme/telaffuz öğrenmenin doğal ve sevilen bir yolu.
- Rakip/örnek: **LingoClip (LyricsTraining)** — şarkıyı oynatırken sözlerdeki boşlukları doldurma, karaoke modu, kelimeye dokunup çeviri, günlük sınırlı ücretsiz oyun + premium.
- Lexis'in amacı sadece İngilizce değil, **sistemdeki tüm dilleri** öğretmek. Özellik tüm dillerde çalışmalı.

## 2. Kritik karar: GERÇEK ŞARKI KULLANMAYACAĞIZ

- Gerçek şarkıda iki ayrı hak var: ses kaydı (plak şirketi) + beste/söz (yayıncı, söz yazarı). Sözleri müzikle senkron göstermek ayrıca lisans gerektirebilir.
- Lisanslı söz sağlayıcıları (Musixmatch, LyricFind) var ama kapsam hak sahibine bağlı, eksik/ülkeye göre değişken. 13 dilde güvenilir katalog zor ve pahalı.
- **Karar:** Müziği ve sözleri BİZ üretiriz (AI müzik + kendi yazdığımız sözler). Böylece söz lisansı sorunu da biter ve içerik kelime listemize/seviyemize (A1–C2) göre kurgulanabilir (LingoClip'ten daha öğretici).
- Gerçek şarkı / YouTube klip gömme / üçüncü taraf söz API'si bu projede KULLANILMAZ (değiştirmek için ayrı hukuki değerlendirme gerekir).

## 3. AI müzik hakları (araştırma özeti, Aralık 2026 — yayından önce GÜNCEL şartları yeniden kontrol et)

- Suno: ücretsiz planda şarkının sahibi Suno, yalnızca ticari olmayan kullanım. Ticari hak ücretli planda (Pro/Premier) ve abonelik sırasında üretilen şarkılar için.
- Eylül 2026 şartlarıyla ticari hak yalnızca Suno üzerinden İNDİRİLEN şarkılar için: Pro ayda ~20, Premier ayda ~60 indirme. 13 dil × çok şarkı için ciddi darboğaz — indirme planı/maliyet hesabı şart.
- Ticari kullanım hakkı ≠ telif koruması garantisi. Suno çıktıların üçüncü taraf haklarını ihlal etmeyeceğini garanti etmiyor; hak talebinde sorumluluk bize ait olabilir.
- Alternatifler (hepsi için ayrı lisans şartı kontrolü): ElevenLabs Music (plana göre kısıtlı), vidIQ `generate_music` aracı (şart ve fiyatı doğrulanmadı).
- Her şarkı için **üretim kaydı** tut: araç, plan, tarih, prompt, indirme kanıtı (hak talebinde ispat).
- Not: hukuki tavsiye değildir; ticari lansmandan önce bir avukata danışılması önerilir.

## 4. Ürün kapsamı (MVP)

- Dil: önce 3 dil (belirlenecek, bkz. §8), sonra sistemdeki 13 dile genişleme.
- Her dilde 5–10 şarkı, seviyeye göre etiketli (A1–C2).
- Şarkı sözleri: bizim yazdığımız, hedef kelimeleri tekrar eden, doğal ama basit metinler. Sözler mevcut kelime listeleriyle (kelime/seviye) ilişkilendirilir.
- Oyun modları:
  1. **Boşluk doldurma** (dinle, eksik kelimeyi seç/yaz) — LingoClip çekirdeği
  2. **Karaoke / takip** (söz satırı senkron vurgulanır)
  3. **Dokun-çevir** (kelimeye basılı tut → anlam + kelime defterine ekle)
- Zorluk: kolay (az boşluk, çoktan seçmeli) → zor (çok boşluk, yazma).
- Entegrasyon: yeni öğrenilen kelimeler mevcut kelime/SM-2 tekrar sistemine düşer; XP/quest sistemine bağlanır.
- Ücretsiz/premium: günlük sınırlı ücretsiz şarkı, premium sınırsız (mevcut abonelik yapısına uyumlu; kesin model sonra).
- Platform: mobil (Expo) + web.

## 5. Teknik taslak

- İçerik üretimi (offline pipeline, repo içinde `content/muzikle-ogrenme/<dil>/<sarki-id>/`):
  - `lyrics.json`: satırlar, her satırda başlangıç/bitiş zamanı, hedef kelimeler, çeviri (TR + diğer arayüz dilleri)
  - `audio.mp3`: üretilmiş şarkı
  - `meta.json`: dil, seviye, başlık, araç/plan/tarih/prompt (telif kaydı)
- Zamanlama (senkron): AI şarkıdan satır/kelime zaman damgası çıkarma (forced alignment / transkripsiyon aracı) — araç seçimi açık karar.
- Backend (FastAPI): `songs` tablosu (dil, seviye, ses URL, lyrics JSON), `song_plays` (kullanıcı ilerleme/skor), uç noktalar: liste, detay, skor kaydı. Ses dosyaları mevcut depolama/CDN düzenine konur.
- Mobil: yeni ekran(lar) `mobile/src/app/(app)/` altında; geri butonu standardı (mavi, tam genişlik, ALTTA, önceki ekrana döner); i18n 13 dil.
- Web: aynı özellik web'de (web `src/lib` API katmanı).
- Mevcut yapılar: kelime defteri, `games.py`, quests/XP — yeniden kullan, yeni sistem kurma.

## 6. Dil kalitesi riski

- AI, az kaynaklı dillerde (Arapça, Korece, Japonca vb.) telaffuzu/vurguyu bozabilir; yanlış telaffuzla öğretmek ürünü zedeler.
- Her dil için yayından önce **anadili konuşan biri tarafından dinleme kontrolü** (listeleme yöntemi: kısa kontrol listesi). Geçemeyen şarkı yayınlanmaz.
- Sözler hedef dilde doğal olmalı (çeviri kokmamalı): yazarken o dil için ayrı kontrol.
- RTL (Arapça) ve CJK (Japonca/Korece/Çince) için söz gösterimi/font/kesme noktaları uzun-video projesindeki çözümlere bakılabilir (`content/lexo-lexa/uzun-video/PROJE.md` dil teknik bölümü).

## 7. İçerik kuralları

- Sözler çocuk dostu / genel izleyici: şiddet, cinsellik, siyaset, din dalgası yok (uygulama yaş hedefi düşük tutuluyor; 9+ hedefi için bkz. yaş derecelendirmesi notları).
- Gerçek sanatçı/şarkı/marka adı yok; "X tarzında" prompt'u yok (stil klonlama riski).
- AI müzik etiketi: mağaza/platform kurallarına göre "AI ile üretildi" bilgisi gerekirse eklenir.

## 8. Açık kararlar (yeni sohbette ilk sorulacaklar)

1. İlk 3 dil hangileri? (öneri: EN, ES, DE — içerik/kelime altyapısı en olgun olanlar; hangisi yetkilisi karar verir)
2. Müzik aracı: Suno mu, vidIQ `generate_music` mi, başka mı? (indirme limiti/maliyet/lisans karşılaştırması)
3. Senkron zamanlama aracı nasıl çıkarılacak?
4. Ücretsiz/premium sınırı ne olsun?
5. Başlangıç şarkı sayısı ve türü (çocuk şarkısı tarzı mı, pop mu, ritmik tekrar mı?).


## 8b. Varsayılan kararlar (7 Aralık 2026 — itiraz yoksa bunlarla devam)

1. **İlk 3 dil:** EN, ES, DE (kelime/içerik altyapısı en olgun olanlar).
2. **Müzik aracı:** Suno Pro ile başla. Teyit (Aralık 2026): Pro ayda 20, Premier ayda 60 indirme; ticari hak yalnızca Suno'dan İNDİRİLEN şarkılarda, ücretsiz plan = 7 ömür boyu deneme indirmesi, ticari değil. Plan: 3 dil × 5 şarkı = 15 indirme → tek Pro ayına sığar; 13 dile genişlemede Premier veya aylara yayma. İndirme kanıtı `meta.json > music.download_proof` alanına.
3. **Senkron zamanlama:** Whisper tabanlı kelime zaman damgası (word timestamps) + elle düzeltme; sonuç `lyrics.json > lines[].start/end` ve `words[]` alanlarına yazılır. Elle düzeltme aracı gerekirse sonra.
4. **Ücretsiz/premium:** günde 2 şarkı ücretsiz, premium sınırsız (taslak; abonelik yapısına göre netleşir).
5. **Şarkı türü:** önce çocuk-şarkısı tarzı, ritmik tekrarlı, A1–A2 (telaffuz net, hedef kelime tekrarı yüksek); pop tarzı sonra.

## 8c. İlerleme

- [x] `lyrics.json` / `meta.json` şeması + ilk deneme sözleri: `en/en-a1-001-morning/` (sözler taslak, müzik YOK, zaman damgası YOK).
- [x] ES + DE deneme sözleri taslağı: `es/es-a1-001-manana/`, `de/de-a1-001-morgen/` (anadil kontrolü bekliyor)
- [x] Zaman damgası betiği: `tools/align.py` (faster-whisper; `python content/muzikle-ogrenme/tools/align.py <şarkı klasörü>`)
- [ ] Suno'da şarkı üret → indir (kaydı `meta.json`'a yaz) → `audio.mp3` olarak koy.
- [ ] Whisper ile zaman damgası çıkar → `lyrics.json` doldur.
- [ ] Anadilinden dinleme kontrolü.

## 9. Sonraki adımlar

1. Açık kararları (§8) netleştir.
2. 1 dilde 1 deneme şarkısı: söz yaz → müzik üret → zamanlama çıkar → `lyrics.json` formatını doğrula.
3. Anadilinden dinleme kontrolü ile kaliteyi ölç; olumluysa 3 dile 5'er şarkı.
4. Backend tabloları + uç noktalar (Supabase migration).
5. Mobil + web oyun ekranı (boşluk doldurma önce).
6. Hukuki kontrol + güncel lisans şartı doğrulaması → yayın.
7. Kalan 10 dile genişleme.

## 9b. Notlar

- Yeni büyük iş: yeni sohbette, bu dosyayı okuyarak başla.
- Kapsam, Telaffuz/konuşma bölümü ve uzun-video projesindeki devir dosyası düzenini izler.
