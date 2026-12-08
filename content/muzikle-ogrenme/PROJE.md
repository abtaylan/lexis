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


## 4b. Seviye planı: her seviyeden şarkı (8 Aralık 2026)

Her dilde A1→C2 şarkı olacak. Seviye, söz zorluğunu, tempoyu ve türü belirler. Sözler her zaman orijinal, gerçek şarkıya benzemeyen metinler (Suno bunu telif filtresiyle de kontrol ediyor).

| Seviye | Söz içeriği | Dilbilgisi | Tempo / tür | Süre |
|---|---|---|---|---|
| A1 | günlük rutin, renkler, aile, yemek; çok tekrar | şimdiki/geniş zaman, "I am/I have" | yavaş-orta, çocuk pop | 1:00–1:30 |
| A2 | alışveriş, hobi, hafta sonu, geçmiş basit | geçmiş zaman, "going to" | orta, neşeli pop | 1:30–2:00 |
| B1 | olay anlatımı, plan, deneyim | present perfect, "will", bağlaçlar | orta, pop/folk | 2:00–2:30 |
| B2 | fikir bildirme, karşılaştırma, hayaller | koşul cümleleri, pasif | orta-hızlı, pop/rock | 2:30–3:00 |
| C1 | soyut konular, deyimler, phrasal verbs | karmaşık yapılar, devrik cümle | indie/akustik | 3:00 |
| C2 | nadir kelime, söz oyunu, mecaz | ince anlam farkları, edebi yapı | rap/şiirsel baladlar | 3:00 |

- Hedef: dil başına seviye başına en az 3 şarkı (18 şarkı/dil). MVP: önce A1, A2, B1 (3 dil × 3 seviye × 2-3 şarkı).
- Hedef kelimeler mevcut Lexis kelime listesinin o seviyesinden seçilir; şarkı sözü bu kelimeleri tekrar edecek şekilde yazılır.
- Üst seviyelerde (C1–C2) söz kalitesi riski yüksek: anadil kontrolü zorunlu, doğal olmayan söz yayınlanmaz.
- Telif/lisans notu: Gemini (Lyria) ve Suno ücretsiz çıktıları prototiptir; yayın için Suno Pro (indirilen şarkı) kullanılacak.

## 4c. Clip modunda oyunlar

Bir şarkı oynarken veya bittikten sonra seçilen mod:

1. **Boşluk doldurma** (çekirdek): şarkı çalarken satırdaki eksik kelimeyi seç (kolay) veya yaz (zor). Boşluk sayısı seviyeye göre: A1 satır başına 1, C2 satır başına 3+.
2. **Karaoke / takip**: akan sözler, şarkıcının söylediği kelime vurgulanır, çeviri aç/kapat.
3. **Dokun-çevir**: kelimeye dokun → anlam + kelime defterine ekle (SM-2 tekrarına düşer).
4. **Satır sıralama**: karışık satırları doğru sıraya diz (dinleme + hafıza).
5. **Kelime eşleştirme**: şarkıdaki hedef kelimeler ↔ anlamlar (kısa mini oyun, şarkı sonrası).
6. **Dinle-yaz** (B1+): çalan satırı dinleyip yaz (dikte); yazım ve dinleme.
7. **Söyle / telaffuz** (sonra): mikrofonla söyleme; Telaffuz bölümüyle birleşir.
8. **Yardımcılar**: yavaşlatma (0.75x), satır tekrarı (loop), çeviri açık/kapalı, ipucu.

Puanlama: doğru cevap XP, seri (streak), günlük görev entegrasyonu; her şarkı sonunda 5 sorulu mini quiz.


### 4c-1. Ana oyun akışı: "müzik durur, boşluğu bul" (Behçet'in tarifi, 8 Aralık 2026)

- Arkada şarkı klibi/görsel çalar; önde söz satırları akar.
- Bulunacak kelimenin yerinde boş alt çizgi (____) görünür.
- Şarkı tam o kelimeye gelince **müzik durur**, ekranda **4 şık** çıkar; oyuncu doğru kelimeyi seçer.
- Doğruysa müzik kaldığı yerden devam eder (kelime yerine oturur, XP); yanlışsa kısa geri bildirim, doğrusu gösterilir ve şarkı devam eder (veya satır tekrarlanır).
- Zorluk seviyeye göre: A1 satır başına en fazla 1 boşluk, ipucu/çeviri açık; üst seviyelerde çok boşluk, şık tuzakları (benzer ses/yazım), çeviri kapalı.
- Veri gereksinimi (`lyrics.json`): her satırda `blanks[]` = {word_index, start, end, answer, distractors[3]}. Müzik tam `start` zamanında duraklatılır (`words[]` zaman damgası şart). Boşluk kelimeleri `target_words`'tan seçilir.
- Çoğu oyun bu akışın varyantı: karaoke (boşluk yok), yazarak doldurma (şık yok), sıralama vb.


### 4c-2. Model 2 — "Akışlı" (Behçet'in tarifi, 8 Aralık 2026)

- Şarkı DURMAZ, akmaya devam eder. Boşluk kelimesi söylendiği an o soru için **60 saniye** süre başlar; oyuncu bu sürede 4 şıktan doğrusunu seçer. Süre dolarsa yanlış sayılır (varsayım).
- **Can sistemi:** yanlış şık (veya süre dolması) = 1 can kaybı. Ücretsiz sürümde günde **5 can**; premium'da **sınırsız**. Canlar bitince oyun biter (günlük yenilenir).
- **Çarpan kotası:** şarkı boyunca hatasız ilerledikçe kota dolar (sayaç gibi). Hata yapılırsa kota **sıfırlanır**. Şarkı sonunda kota dolu (hiç hata yok) ise puan çarpanla katlanır.
- **Çarpan seviyeye göre** (öneri tablo; "zor seviyelerde X4, X6, X8, X10" isteğinden): A1–A2 = X2, B1 = X4, B2 = X6, C1 = X8, C2 = X10.
- Birden fazla soru aynı anda bekleyebilir (şarkı aktıkça sorular birikir); her sorunun 60 sn'si kendi anından başlar.
- **KARARLAR (Behçet, 8 Aralık 2026):** (1) süre dolması 1 can götürür; (2) kota = "art arda doğru": çarpan yalnız tüm şarkı hatasız bitirilirse uygulanır; (3) can TÜM soru modellerinde geçerli (Model 1 yanlış = −1; eşleştirme yanlış çift = −1; sıralama hatalı kontrol = −1; dinle-yaz %60 altı = −1; karaoke soru içermez); (4) aynı anda birden çok bekleyen soru serbest; (5) çarpanlar X2–X10; sonradan netleşti: çarpan şarkı seviyesine değil OYUN ZORLUĞUNA bağlı (bkz. §4e).

### 4c-3. Prototip (test aşaması)

`prototip/index.html` içinde 6 mod birlikte test edilir: Model 1 durdurmalı, Model 2 akışlı (can + çarpan), karaoke + dokun-çevir, satır sıralama, kelime eşleştirme, dinle-yaz. Test bitince şarkı üretimine ve genel yapıya (DB, backend, mobil/web) geçilir.

## 4d. Şarkı videosu / akan yazı formatı

İki ayrı çıktı var:

1. **Uygulama içi oynatıcı (esas):** video dosyası YOK. Ses (`audio.mp3`) + `lyrics.json` ile uygulama sözleri kendisi çizer: akan satırlar, aktif kelime renk/boyut vurgusu, kelimeye dokunma. Böylece çeviri dili, seviye ve oyun modu anında değişir; her dil için ayrı video üretmek gerekmez.
2. **Sosyal medya klipleri (tanıtım):** aynı `lyrics.json`'dan 9:16 karaoke videosu üretilir (akan satırlar, kelime kelime vurgu, arka plan görseli). Üretim: kod tabanlı (Remotion/HyperFrames benzeri) şablon, `start/end` zamanlarından otomatik; elle video editleme yok. Her şarkıdan 15–30 sn'lik nakarat klibi.
- Akan yazı için `lyrics.json` gereksinimi: satır + kelime zaman damgası (`words[]`), vurgulanacak hedef kelimeler (`target_words`), çeviri satırı. Mevcut şema bunu karşılıyor; `align.py` doldurur.
- Görsel stil: Lexo & Lexa karakterli arka planlar (marka tutarlılığı); karakter/IP kullanımı mevcut çizgi film kurallarına uyar.

## 4e. İki bağımsız eksen: şarkı seviyesi × oyun zorluğu (8 Aralık 2026, Behçet'in düzeltmesi)
- **Şarkı seviyesi (A1–C2):** şarkıdaki kelime/dil bilgisi seviyesi. Sadece içeriği belirler.
- **Oyun zorluğu (Basic · Normal · Advance · Extreme · Pro):** oyunun ne kadar zor oynandığı. Kullanıcı HER oyunun başlangıç ekranında ikisini ayrı seçer; örn. A1 şarkıda Pro oynayıp tüm sözleri gizleyerek yarışabilir. **Çarpan zorluğa bağlıdır** (şarkı seviyesine değil).

| Zorluk | Çarpan | Model 1–2 boşluk/satır | Şarkı hızı | Çeviri | Karaoke maske | Sıralama | Eşleştirme | Dinle-yaz |
|---|---|---|---|---|---|---|---|---|
| Basic | X2 | 1 | 1.0x | var | yok | 4 satır, tam metin | 4 çift | 3 satır, ipucu: ilk harfler, sınırsız dinleme, eşik %50 |
| Normal | X4 | 2 | 1.0x | var | yok | 5 satır | 5 çift | 3 satır, ipucu: kelime sayısı, eşik %60 |
| Advance | X6 | 3 | 1.15x | var | %30 gizli | 6 satır | 6 çift | 4 satır, ipucu yok, 3 dinleme, eşik %60 |
| Extreme | X8 | 4 | 1.3x | yok | %60 gizli | 8 satır, yalnız ilk 2 kelime | 8 çift, 60 sn | 5 satır, 2 dinleme, yavaş yok, eşik %70 |
| Pro | X10 | 2 soru/satır, **söz yok** | 1.5x | yok | hepsi gizli (dokununca açılır) | 8 satır, yalnız ses (A, B, C…) | 8 çift, 60 sn, kelimeler sesli (🔊) | 6 satır, 1 dinleme, eşik %80 |

- Tüm puanlı modlarda (1,2,4,5,6) hatasız bitiş = çarpan; karaoke soru içermediği için can/çarpan yok. 60 sn kuralı Model 1–2'de tüm zorluklarda geçerli.
- Can tüm soru modlarında geçerli; süre dolması da can götürür (Model 2, eşleştirme Extreme/Pro).
- Ek boşlukların çeldiricileri şarkının kendi kelime havuzundan benzer uzunlukta seçilir; ilk boşluk elle kürate edilmiştir (üretimde daha çok kürate boşluk eklenecek).
- Açık: C2/Pro'da cevaplanan kelime ekranda açılıyor (geri bildirim); tam gizleme istenirse kapatılır.

## 4f. Altyapı (8 Aralık 2026) — kuruldu, canlıya ALINMADI
- `supabase/migrations/143_lexis_clip.sql`: `clip_songs` (lyrics jsonb, license_status), `clip_plays`, `clip_lives` (günlük can), XP kaynağı `clip_play`, `clip-audio` storage bucket.
- `backend/app/api/routes/clips.py` (`/api/v1/clips`): `GET /songs`, `GET /songs/{id}`, `GET /lives`, `POST /lives/consume`, `POST /plays`. Çarpan ve XP sunucuda hesaplanır (10 XP/doğru; hatasız + Model 1/2'de seviye çarpanı; aynı şarkı+mod+zorluk için günde İLK oyun XP verir).
- Kural: `license_status='prototype_noncommercial'` şarkılar yayına (is_published) ALINMAZ; yalnız Suno Pro ile üretilenler `commercial_ok` olur.
- Puan/can kuralları `backend/app/services/clip_rules.py` içinde (saf fonksiyonlar), testi `backend/tests/test_clip_rules.py` (12 test geçti).
- Şarkı yükleme: `python content/muzikle-ogrenme/tools/seed_songs.py` (kuru çalışma) / `--apply` (migration 143 uygulandıktan sonra; ses → `clip-audio` bucket, satır → `clip_songs`). Prototip lisanslı şarkılar yüklenir ama `is_published=false` kalır; yayın için meta.json `status: commercial_ok`.
- Mobil API istemcisi: `mobile/src/api/clips.ts` (tipler, zorluk tablosu, `clipsApi`). Ekranlar prototip testleri bitince yapılacak (geri butonu standardı: mavi, tam genişlik, altta, önceki ekrana; dil yoksa "yakında gelecek").
- Dikkat: yayınlanmamış şarkıları uygulamada test etmek için admin/test bayrağı gerekecek (şimdilik liste sadece is_published şarkıları döndürür).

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
- [x] Prototip ses: `en/en-a1-001-morning/audio.mp3` (Gemini ücretsiz, 8 Aralık; ticari DEĞİL, yayına girmez). Suno denemesi telif filtresine takıldı, bekletiliyor.
- [ ] (yayın için) Suno Pro'da şarkı üret → indir (kaydı `meta.json`'a yaz) → `audio.mp3` olarak koy.
- [x] Whisper ile zaman damgası çıkarıldı (8 Aralık, Behçet'in PC'sinde): EN A1 deneme şarkısı, 57 kelime, %100 eşleşme. Not: `av<17` gerekli (av 19, faster-whisper 1.2.1 ile uyumsuz); `python -m pip` kullan (venv launcher bozuk). Ses 130 sn, sözler 16.9–53.4 sn arası; kalan kısım büyük olasılıkla tekrar/enstrümantal.
- [x] `blanks[]` eklendi (satır başına 1 boşluk + 3 çeldirici, `pause_at` = kelimenin başlangıcı). Sıradaki: Clip oyun prototipi.
- [ ] Anadilinden dinleme kontrolü.


## 8d. vidIQ müzik seçeneği (8 Aralık 2026 — fiyat teyit edildi, lisans HÂLÂ doğrulanmadı)

- vidIQ `vidiq_audio_generate`: Lyria 3 Pro = 25 kredi/şarkı (10-180 sn, kendi sözlerimizi alır), MiniMax Music 2.6 = 40 kredi/şarkı. Hesap bakiyesi 8 Aralık'ta 730 kredi (~29 Lyria şarkısı); yenilenen kısım 2 Ocak 2027'de sıfırlanıyor.
- Lyria çıktıları SynthID filigranlı; Google çıktının sahipliğini üstlenmediğini söylüyor ama bu açık bir ticari lisans değil. vidIQ üzerinden üretilen şarkının ticari/uygulama içi kullanım şartı vidIQ'nun kendi şartlarından ayrıca doğrulanmalı.
- Karar: lisans netleşmeden vidIQ ile ÜRETİM yapılmaz (kredi harcanmaz). Suno Pro ana plan olarak kalır; vidIQ yalnızca iç prototip/dinleme denemesi için düşünülebilir (yayına girmez).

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

- (8 Aralık) Test bayrağı: `GET /clips/songs?include_unpublished=true` ve `GET /clips/songs/{id}` yalnız admin/admin_readonly rolünde yayınlanmamış (prototype_noncommercial) şarkıları döndürür; admin bu şarkılarda oyun sonucu da kaydedebilir. Normal kullanıcı yalnız yayınlanmışları görür.

## 4g. Can bitince devam + Akışlı mod (8 Aralık, kullanıcı kararı)
- **Devam hakkı (ücretsiz hesap, tüm modlarda):** Canlar bitince şarkı yarım kalır; kullanıcı devam etmek isterse 1. kez **reklam** izler (3 can verilir). Tekrar bitip devam isterse **25 XP**, sonra **50 XP**, **75 XP**… (her seferinde bir öncekinden fazla). XP yetmezse devam yok, **şarkıdan çıkmak zorunda**. Sayaç gün + şarkı bazında. Premium'da can bitmez.
- Sunucu: `GET/POST /clips/lives/continue`, tablo `clip_continues` (migration 143), kural `clip_rules.continue_plan`. Prototipte reklam 5 sn sahte geri sayım; XP bakiyesi test için localStorage.
- **Model 2 Akışlı = durdurmalı mantık:** müzik akar, boşluktaki kelime söylenir, **sonraki kelime başlarken müzik durur** ve 60 sn başlar (süre dolarsa can gider). Model 1'den farkı: Model 1 kelimeden ÖNCE durur (süre yok), Model 2 kelime söylendikten SONRA durur (60 sn).
- Oyun açılışında "çarpan kotası" yazısı yok; yerine ilerleme çubuğu (yeşil doğru, kırmızı yanlış, n/toplam). Çarpan yalnız hatasız bitişte.
- Prototipteki "TEST: can doldur" düğmesi gerçek üründe olmayacak (sadece test için canı 5'e doldurur ve devam sayacını sıfırlar).
