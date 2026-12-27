# LEXIS — Yazma Atölyesi (Essay Dersleri) — TAM KAPSAMLI GÖREV DOSYASI

Başlangıç: 27 Aralık 2026. Karar: **Seçenek D**. Tasarım tuvali: "Lexis Essay Dersleri: tasarım seçenekleri" (https://claude.ai/artifact/57fHNgj6UKGtFDtCbGDshm), ekranlar D1–D5 (D5 = web).
Bu dosyayı okuyan Claude: önce bu dosyanın tamamını oku, sonra Faz 1'den başla. Adım adım, her faz sonunda aşağıdaki durum tablosunu güncelle.

## 0. Kullanıcı kuralları (bozma)
- Arayüz ve iletişim Türkçe. Kullanıcı Behçet, onaysız adım adım otonom ilerle, kod yazarken TAM dosya yolu + TAM dosya içeriği ver (diff/parça yok), değişiklik olunca PowerShell git komutlarını yaz.
- Canlı yapay zekâ/token harcayan özellik YOK (içerik önceden yazılır). Aylık ücretli üçüncü taraf servis YOK.
- Bir özellik 13 dilin hepsinde olmalı (tr, en, ar, ru, de, fr, es, it, ja, pt, nl, ko, zh). İçeriği olmayan dilde bölüm gizlenmez, "yakında gelecek" yazar. Arayüz metinleri 13 dilde hazır olur.
- Geri standardı (web+mobil): sayfanın altında mavi tam genişlik Geri çubuğu (çocuk modunda turuncu), bir ÜST menü sayfasına döner. Üstte ayrı "← Geri" linki/butonu EKLEME. Alt çubuk olan yerde başka küçük buton olmasın.
- Mobil alt menü 6 bölüm; yeni ana bölüm/7. sekme EKLEME. Bu özellik Sınavlar altında yaşar.
- Web ve mobil aynı yapı/davranış. Çocuk modunda web mobille birebir aynı.
- Git: toplu commit, tek push; push'u kullanıcı söyleyince yap (Vercel günlük 100 kotası; landing değişikliği gerçek build tetikler).
- Büyük iş ayrı chatte: bu görev kendi chatinde ilerler.
- Terminal komutu çalıştırmayı kullanıcıdan isteme; render/otomasyonu sen yap.

## 1. Amaç ve konum
Sınavlarda (IELTS, TOEFL, Cambridge) iyi essay yazmak; ayrıca iş hayatı, akademi ve günlük hayatta iyi yazı yazmak. Gramer Rehberi gibi: ders -> renkli örnek -> alıştırma -> yazma görevi. Kullanıcı yazarken taslak iskeleti ve kalıp cümleler (başlangıç, geçiş, karşı görüş, öneri, sonuç) önerilir.
Konum: Sınavlar -> Sınav Çalışmaları -> **Yazma Atölyesi** (mevcut ekranlar: exam-grammar.tsx, exam-tactics, exam-topic-practice, mock.tsx vb. yanında; kalıp olarak mobile/src/app/(app)/exam-grammar.tsx ve exam-grammar-detail.tsx'i örnek al).

## 2. Dört yol ve müfredat (toplam 38 ders)
Her ders 4 adım: (1) Kural/kısa anlatım, (2) Renkli örnek (bölümler renkli), (3) Türk öğrencilerin sık hatası, (4) Küçük alıştırma. Çoğunun sonunda küçük yazma görevi.

### Yol 1 — Sınav Essay (sarı #FFE8B8) — 12 ders (İngilizce, B1->C1)
1. Sınavları tanı: IELTS Task 2 (250+ kelime, ~40 dk, 4 kriter x %25: Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy), yeni TOEFL 2026 yazma (Build a Sentence, Write an Email, Write for an Academic Discussion 100+ kelime; uzun essay kalktı), Cambridge C1/C2 essay (Content, Communicative Achievement, Organisation, Language)
2. Soruyu oku, soru tipini bul (IELTS 5 tip: opinion/agree-disagree, discussion, advantages-disadvantages, problem-solution, two-part)
3. Fikir üret ve 5 dakikada plan yap
4. Thesis cümlesi
5. Giriş paragrafı (hook + arka plan + thesis)
6. Gelişme paragrafı: PEEL (Point, Evidence, Explain, Link)
7. Karşı görüş ve cevap (concession/refutation)
8. Sonuç paragrafı
9. Bağlaçlar ve tutarlılık (Coherence & Cohesion)
10. Kelime ve akademik ton (Lexical Resource)
11. Gramer çeşitliliği ve doğruluk (Grammatical Range)
12. Sınava özel görevler: TOEFL Build a Sentence / Write an Email / Academic Discussion, Cambridge essay register'ı, zamanlı deneme + model essay karşılaştırma

### Yol 2 — İş Yazışması (mavi #CFE9FF) — 10 ders
1 Ton ve resmiyet seviyeleri; 2 E-posta yapısı; 3 Konu satırı ve açılış cümlesi; 4 Rica ve talep; 5 Şikâyet ve özür; 6 Teklif (proposal) yazma; 7 Toplantı notu ve takip e-postası; 8 Kısa rapor; 9 Yönetici özeti (Executive summary); 10 Sadeleştirme (plain English) ve son düzeltme

### Yol 3 — Akademik Makale (mor #DCD3FF) — 9 ders
1 Akademik ton; 2 Argüman yapısı; 3 Kaynak ve atıf; 4 Paraphrase ve intihalden kaçınma; 5 Abstract yazma; 6 Giriş ve araştırma sorusu; 7 Temkinli dil (hedging: may suggest, appears to); 8 Karşılaştırma ve eleştiri; 9 Sonuç ve sınırlılıklar

### Yol 4 — Günlük & Blog (yeşil #CDEFD9) — 7 ders
1 Hikâye anlatımı; 2 Blog girişi (hook); 3 Görüş yazısı; 4 Kişisel e-posta/mesaj; 5 İnceleme (review) yazma; 6 Betimleme; 7 Kısa metin/caption

## 3. Renk kodlu kalıp sistemi (her yerde AYNI)
| Kategori | Zemin | Koyu metin |
|---|---|---|
| Başlangıç (opening) | #FFE8B8 | #4A3300 |
| Geçiş (transition) | #CFE9FF | #0E3A66 |
| Karşı görüş (counter) | #DCD3FF | #2A1A70 |
| Öneri (recommend) | #CDEFD9 | #0F4A2A |
| Sonuç (conclusion) | #FFD6DD | #6B1325 |
Vurgu çizgileri: sarı #E0A21B, mavi #4C9BE8, mor #7B5CFA, yeşil #3DAE6B, pembe #E8647A. Marka: mavi #4C6FFF / #3B5BDB, lacivert #0B1330, açık zemin #F5F7FF, kenarlık #D6DEFF. Başlık fontu Space Grotesk, gövde IBM Plex Sans (web; mobilde uygulamanın mevcut fontu).
Bu renkler hem yazma ekranında (paragraf zemini, cümle içi kalıp vurgusu) hem Kalıp Kütüphanesi'nde hem ders örneklerinde aynı anlama gelir.

## 4. Kalıp Kütüphanesi (içerik hedefi ~150 kalıp)
Kategori başına ~30. Her kalıp: text (örn. "I would recommend that ..."), meaning_tr, formality (formal | neutral | business), example (tam cümle), tip_tr (kısa ipucu), tracks (hangi yollarda gösterilir), blocks (hangi paragraf türünde önerilir).
Örnekler: Başlangıç "This essay argues that ..."; Geçiş "Nevertheless, ..." / "In addition, ..."; Karşı görüş "Admittedly, ..." / "It could be argued that ..."; Öneri "I would recommend that ..." / "One effective way to ... is to ..." / "Would it be possible to ...?"; Sonuç "In conclusion, ..." / "All things considered, ...".
Filtre: Hepsi, Resmî, Nötr, İş e-postası. İpucu kartları (örn. "iş yazısında should yerine would recommend daha yumuşak").

## 5. Taslak iskeletleri (essay_templates)
Her taslak: bloklar (ad, renk, kelime hedefi, kısa ipucu, önerilen kalıp kategorileri).
- Görüş essay'i (Opinion, ~250): Giriş (hook+thesis, ~40) / Gelişme 1 (ana fikir+örnek) / Gelişme 2 (karşı görüş+cevap) / Sonuç (özet+son söz, ~35)
- Tartışma (Discussion), Avantaj-Dezavantaj, Problem-Çözüm, İki parçalı soru (IELTS 5 tip hepsi)
- TOEFL Academic Discussion (100+ kelime), TOEFL Email, Cambridge discursive essay
- İş: teklif e-postası (selamlama, amaç, fayda, talep, kapanış), yönetici özeti (durum, bulgu, öneri, sonraki adım), şikâyet/özür, takip e-postası, kısa rapor
- Akademik: abstract, giriş+araştırma sorusu, argüman paragrafı
- Günlük: blog yazısı, görüş yazısı, inceleme

## 6. Ekranlar (mobil + web, tuvale bak)
- **D1 Yazma Atölyesi ana ekran:** 4 renkli yol kartı (ders sayısı), "Devam et" kartı + ilerleme, Kalıp Kütüphanesi ve Taslaklarım kısayolları.
- **Ders ekranı:** adım göstergesi (4 adım), kural kartı, renkli örnek (bölüm etiketleri), "Türk öğrencilerin sık hatası" turuncu kutu, alıştırma, Devam butonu.
- **D2 Taslak seç:** üstte yol filtreleri (Sınav, İş, Akademik, Günlük), taslak kartları (blokları renkli şerit), seçilene "Bu taslakla yazmaya başla".
- **D3 Yazma ekranı:** üstte kelime sayacı + renkli ilerleme şeridi, biten paragraflar kendi renginde, aktif paragraf vurgulu, aktif paragrafa uygun kalıp önerileri, alt palet (Başlangıç/Geçiş/Karşı görüş/Öneri/Sonuç), dokununca kalıp imlece eklenir, yazılan metinde kalıplar aynı renkle işaretlenir, "Kendimi kontrol et", "Sonraki: ..." butonları.
- **D4 Kalıp Kütüphanesi:** kategori çipleri (renkli), resmiyet filtresi, kalıp kartı (sol renkli çizgi, Türkçe karşılık, örnek, ipucu).
- **D5 Web:** 3 sütun: sol taslak iskeleti + yollar, orta yazı alanı, sağ kalıp paleti + kontrol listesi + ipucu. Mobilde bunlar ayrı ekranlara bölünür.
- Zamanlı deneme modu (IELTS/TOEFL): sayaç, kelime hedefi, bitince kendini puanlama (kriter yıldızları) + model essay karşılaştırma.
- Her ekranda altta mavi Geri çubuğu (bir üst sayfaya).

## 7. Geri bildirim sistemi (token harcamaz)
Kural tabanlı "Kendimi kontrol et" (istemci tarafında JS, sunucu/AI yok):
- kelime sayısı vs hedef; paragraf sayısı; thesis/hook cümlesi var mı (paragraf başı kalıp eşleşmesi); bağlaç çeşitliliği (kullanılan farklı bağlaç sayısı, "and/but/so" aşırı kullanımı); aynı kelimenin tekrarı; cümle uzunluğu çeşitliliği; sonuç paragrafı var mı; kalıp kullanımı (hangi kategoriler kullanıldı).
- Kriter bazlı kendini puanlama: IELTS 4 kriter, Cambridge 4 alt ölçek, TOEFL rubric; her kriter için "bu puan ne demek" açıklaması.
- Model essay ile yan yana karşılaştırma (modelde renkli bölümler).
- Taslaklar kullanıcıya özel saklanır (essay_drafts).
Not: AI ile puanlama ileride ücretli/premium opsiyon olabilir; şimdi YAPILMAZ.

## 8. Veri modeli (supabase/migrations; son numara 172_lexo_dukkani.sql, bir sonraki 173; ls ile doğrula)
Örnek şema: 027_grammar_reference.sql (grammar_categories/grammar_topics, RLS: published herkese, admin yönetir). Aynısını uygula.
- essay_tracks(id, slug, name_tr, color, sort_order, learning_lang)
- essay_lessons(id, track_id, slug, learning_lang default 'en', title_tr, summary_tr, level a2/b1/b2/c1, exam_relevance text[], steps jsonb (kural/örnek/hata/alıştırma), writing_task jsonb, status draft/published, source_type, sort_order)
- essay_templates(id, slug, track_id, title_tr, learning_lang, blocks jsonb, word_target, status, sort_order)
- essay_phrases(id, learning_lang, category opening/transition/counter/recommend/conclusion, text, meaning_tr, formality, example, tip_tr, tracks text[], blocks text[], sort_order)
- essay_drafts(id, user_id, template_id, title, blocks_content jsonb, word_count, status, updated_at) — RLS: yalnızca sahibi okur/yazar.
- essay_progress(user_id, lesson_id, step, completed_at) veya mevcut ilerleme tablosuna uyumlu (Gramer ilerleme yapısına bak).
Backend: backend/app/api/routes/essay.py (grammar.py _grammar_area_enabled gibi dil kontrolü: içerik olmayan dilde boş liste, UI "yakında gelecek" gösterir). Uç noktalar: GET /essay/tracks, /essay/lessons?track=, /essay/lessons/{slug}, /essay/templates, /essay/phrases?category=&formality=, GET/POST/PUT/DELETE /essay/drafts, POST /essay/progress. Kayıt: backend router listesine ekle.

## 9. Dosya haritası
Mobil (mobile/src/app/(app)/): essay-home.tsx, essay-lesson.tsx, essay-templates.tsx, essay-write.tsx, essay-phrases.tsx, essay-drafts.tsx. API: mobile/src/api (types.ts'e tipler, essayApi). Sınavlar menüsüne (Sınav Çalışmaları) "Yazma Atölyesi" girişi. Metinler: useLocale() çeviri dosyaları, 13 dil.
Web (web/src/app/(app)/): essay, essay/[slug], essay/yaz, essay/kaliplar, essay/taslaklar. Mobille aynı davranış, çocuk modu uyumu (bu bölüm yetişkin/sınav alanı; çocuk modunda gizli olabilir, mevcut Sınavlar bölümünün çocuk modu kuralına uy).
Landing: landing/src/lib/i18n.tsx (12 dil, aynı anahtar seti), web-craft kuralları (Reveal, prefers-reduced-motion), FAQPage/JSON-LD tutarlılığı, yeni bölüm/özellik kartı.

## 10. İçerik üretim kuralları
- İçerik önceden yazılır (canlı AI yok), Claude üretir, kullanıcı örnek/konu seçimlerine müdahale edebilir.
- Önce İngilizce (learning_lang='en'). Açıklamalar Türkçe, örnekler/kalıplar İngilizce. Diğer diller sonra (10 dil planıyla uyumlu).
- Her ders: 1 kural kartı (kısa), 1 renkli örnek (gerçekçi, sınav/iş bağlamlı), 1 "Türk öğrencilerin sık hatası", 3-5 alıştırma (bağlaç seç, cümleleri sırala, renkli bölümleri etiketle, kalıbı tamamla, zayıf cümleyi düzelt), 1 yazma görevi.
- Sınav bilgisi doğrula: IELTS Task 2 250+ kelime/~40 dk; yeni TOEFL 2026 yazma formatı; Cambridge C1/C2 kriterleri. Emin olmadığın sınav bilgisini WebSearch ile kontrol et, tarih/sürüm yaz.
- Telif: gerçek sınav sorularını/örnek essay'leri kopyalama; özgün soru ve model essay yaz.
- Seed: Gramer içeriğinin yüklendiği yolu bul (admin ekranı/seed script/migration) ve aynısını kullan; JSON dosyaları content/essay/<yol>/<ders-slug>.json altında dursun.

## 11. Fazlar ve iş listesi
**Faz 1 — Şema + backend:** migration(lar), RLS, essay.py, router kaydı, küçük seed (1 yol, 2 ders, 10 kalıp, 1 taslak) ile uçtan uca test.
**Faz 2 — İçerik:** (a) kalıp kütüphanesi ~150; (b) taslak iskeletleri; (c) Yol 1 dersleri 1-12; (d) Yol 2; (e) Yol 3; (f) Yol 4; her paket sonrası seed'e yükle. Öncelik: Yol 1 + kalıplar + taslaklar.
**Faz 3 — Mobil:** ekranlar, API, kontrol motoru (istemci), 13 dil metinleri, Sınavlar menüsüne giriş, Geri standardı. OTA ile yayınlanabilir mi kontrol et (yeni native modül yok); iOS build kotası 1 Ocak 2027'de yenileniyor.
**Faz 4 — Web:** aynı ekranlar, 3 sütun düzen, aynı kontrol motoru.
**Faz 5 — Landing:** özellik kartı/bölümü, 12 dil i18n, SEO (IELTS/TOEFL essay yazma), sosyal içerik fikri.
**Faz 6 — Doğrulama:** 13 dilde menü/"yakında" kontrolü, Geri davranışı, taslak kaydetme, erişilebilirlik (kontrast, dokunma hedefi >=44px), build kontrolü, toplu commit + PowerShell git komutları, push kullanıcı onayıyla.

## 12. Durum tablosu (her faz sonunda güncelle)
| Faz | Durum |
|---|---|
| Tasarım (Seçenek D, mobil D1-D4 + web D5) | TAMAM |
| 1 Şema/backend | TAMAM (27 Ara): migration 173 canlıda, `essay.py`, `essay_seed.py`, sahte DB testi geçti; commit 16a116e7 push edildi |
| 2 İçerik (kalıplar, taslaklar, Yol 1-4) | TAMAM (28 Ara): 61 ders (sınav 31, akademik 13, iş 10, günlük 7), 318 kalıp, 26 şablon; her derste yazma görevi uzunluğunda en az bir model metin |
| 3 Mobil | KOD TAMAM (27 Ara): 6 ekran `essay-*`, `api/essay.ts`, `lib/essayCheck.ts`, `lib/essayTypes.ts`, `i18n/essayStrings.ts` (13 dil), pano + Sınav Hazırlık girişi, Geri çubuğu. Kontrol motoru test edildi; cihazda denenmedi; commit 7ccf9918 ile depoda |
| 4 Web | KOD TAMAM (27 Ara): `/essay`, `/essay/[slug]`, `/essay/sablonlar`, `/essay/yaz` (3 sütun), `/essay/kaliplar`, `/essay/taslaklar`; sol menü + Sınav Hazırlık kartı; Geri kuralları. tsc ve eslint temiz; tarayıcıda denenmedi; commit 8f31b61c push edildi |
| 5 Landing | KOD TAMAM (27 Ara): `EssayWorkshop` bölümü (13 dil), SSS 7. soru, IELTS/TOEFL essay anahtar kelimeleri, FAQPage JSON-LD; tsc ve eslint temiz. Sosyal medya fikri: "1 dakikada renkli paragraf" serisi (giriş-örnek-sonuç kalıpları renk renk). 28 Ara: bölüm 13 dilde güncel sayılarla yenilendi, "yakında" notu kaldırıldı (push bekliyor) |
| 6 Doğrulama + push | KISMEN (28 Ara): 13 dil metin anahtarları tam; web tsc temiz (eslint 1 uyarı); mobil essay tsc hataları yalnız eski `.expo/types` yüzünden; İngilizce metinlere harper.js denetimi (gerçek hata bulunmadı); mobilde 40px sekme 44px yapıldı. Web gözle kontrol edildi (28 Ara). Kalan: telefonda kontrol. CI "Backend Tests/Lint" essay dışı dosyalardan kırmızı |

## 13. Yeni chat başlangıç promptu
"Lexis Yazma Atölyesi (Essay Dersleri) görevine başlıyoruz. Repo kökündeki LEXIS_ESSAY_GOREV.md dosyasının tamamını oku. Tasarım Seçenek D kararlaştırıldı (tuval: https://claude.ai/artifact/57fHNgj6UKGtFDtCbGDshm, D1-D5). Faz 1'den (şema + backend) başla, ardından Faz 2'de önce Sınav Essay yolu ve kalıp kütüphanesini doldur. Adım adım, onay beklemeden ilerle, her faz sonunda durum tablosunu güncelle. Mobil ve web birlikte, Geri standardı ve 13 dil kuralına dikkat."

## 14. Uygulama notları (Faz 1-2)
- İçerik `backend/app/data/essay/` altında (`content/essay/` değil: backend deploy paketine girsin diye). Push sonrası ilk `/essay` isteğinde DB'ye upsert edilir.
- İçerik yalnız `native_lang=tr` + yayında dersi olan `learning_lang` (şimdilik en) için açılır; diğerlerinde `GET /essay/tracks` `available:false` döner -> istemci "yakında gelecek" yazar.
- Taslaklar API'de `template_slug` ile gider/gelir. Kelime sayısı sunucuda hesaplanır.
- `GET /essay/tracks` -> `{available, tracks[{slug,name_tr,color,lesson_count,completed_count}], continue_lesson_slug}`.
- Ders `steps`: `rule{title_tr,body_md}`, `example{intro_tr,segments[{category,label_tr,text}]}`, `mistake{wrong,correct,note_tr}`, `exercises[]`.
- Alıştırma tipleri: `choice` (answer=indeks), `order` (answer=doğru sıradaki item indeksleri), `label` (answer=kategori), `fill` (answers[]), `rewrite` (sample_answer, otomatik puanlanmaz).
- Paragraf tipleri (kalıp `blocks` ile eşleşir): intro, body, counter, conclusion, greeting, purpose, request, closing.
- Sınav bilgisi 27 Aralık 2026 itibarıyla (TOEFL yeni format: 21 Ocak 2026).

## Hazırlık Yazma Yolu (27 Aralık 2026)

Ana sayfa 5 aşamalı numaralı yola çevrildi (web + mobil): Paragraf (6) → Essay iskeleti (6) → Essay türleri (7) → Argüman (9) → Sınav (6). Sıra ve 13 dil metinleri: web ve mobil `src/lib/essayPath.ts`. +15 ders (toplam 61), +5 şablon (toplam 26). Kitaplardan metin kopyalanmaz; içerik özgün yazılır. Canlı ve telefon kontrolü bekliyor.

## Yeni tema ve ayrıntılı ders formatı (27 Aralık 2026, akşam)
- Ana sayfa web+mobil YDS deneme sayfası diline çevrildi (koyu başlık, rakam kutuları, sekmeler, kart ızgarası).
- Ders formatı genişledi: steps.sections, vocab, models, mistakes; writing_task.checklist_tr, extra_prompts_en.
- Derinlik ölçüsü: exam/prep-advantages (9 bölüm, 16 kalıp, 2 model essay, 8 hata, 16 alıştırma). Kullanıcı onayından sonra diğer yol dersleri aynı derinliğe taşınacak.
- Açık lisanslı kitaplardan (OpenStax, LibreTexts ESL) metin alınmadı: görülen lisanslar ticari kullanıma kapalı. İçerik özgün.

## Bölümlü ders yapısı (27 Aralık 2026, gece)
- 4 adım kaldırıldı. Ders = İçindekiler + bölümler (konu, kelime, örnek, model, sık hata, alıştırma x8, yazı görevi). Kod: `lessonUnits` (essayPath.ts), ilerleme sınırı 1-60 (migration 177, canlıya uygulandı).
- Tam kapsamlı ders ölçüsü: en az 8 konu bölümü, 14 kelime, 16 alıştırma, 6 sık hata, model metin, kontrol listesi, 4 ek konu.
- Tam kapsamlı (61/61): sınav 31, akademik 13, iş 10, günlük 7 ders (7-10 bölüm, 16 kalıp/kelime, 6-8 hata, 16 alıştırma, model metinler). Kalıp kütüphanesi 318 (yeni dosya phrases_plus.json); 26 taslağın bölüm ipuçları ayrıntılandırıldı. Çoktan seçmeli şıklar karıştırıldı.
- Tarayıcı kontrolü (28 Ara): şablonlar, kalıp kütüphanesi, taslaklar, yazma ekranı (taslak kalıcı) ve ders alıştırması çalışıyor.
- Kalan: telefonda (TestFlight / Play dahili test) gözle kontrol.
