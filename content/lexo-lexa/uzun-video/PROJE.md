# PROJE: Lexo & Lexa Uzun Video (YouTube) — EN / ES / AR

Devir belgesi. Yeni sohbete şunu yaz: "content/lexo-lexa/uzun-video/PROJE.md dosyasını oku ve sıradaki adımdan devam et."

## 1. Neden (6 Aralık 2026 vidIQ analizi, @lexiswordsapp)
- 3 abone, 4.189 toplam izlenme, 67 video. Son 3 ayda (1 Eylül–6 Aralık): 3.960 izlenme, hepsi Shorts, ~213 dakika izlenme süresi, ortalama izlenme 16 sn; izlenmelerin ~%93'ü Shorts akışından.
- Aylık izlenme: Eylül 505, Ekim 1.873, Kasım 492, Aralık'ın ilk 6 günü 1.087 (etkileşimli izlenme ve süre artıyor).
- Ülkeler: TR 1.649 izlenme (etkileşim oranı ~%7); MX/AR/ES toplam ~450 izlenme ama etkileşim oranı ~%38. En iyi video: fZKlRxjxhdU (721 izlenme, 295 etkileşimli) → nedenini incele.
- YPP yeni başvuru eşikleri 1 Şubat 2027'den itibaren: 1.000 abone + 8.000 saat (ya da 90 günde 20 milyon Shorts). Bugünkü seviyeden uzak; hedef kısa vadede GELİR değil, uygulamaya trafik, abone ve izlenme saati.
- YouTube "generic/repetitive/template" içeriği demonetize ediyor (slayt gösterisi, şablon hikâye dahil) → uzun videolarda özgün animasyon ve özgün hikâye şart; yalnızca durağan görsel + ses yapılmaz.

## 2. Kararlar (Behçet, 6 Aralık 2026)
- Uzun videoya geçiş: evet. TR video YAPILMAYACAK.
- Diller: İngilizce, İspanyolca, Arapça. TEK kanal (@lexiswordsapp), dil başına AYRI oynatma listesi (ör. "Lexo & Lexa — Full Seasons (EN/ES/AR)").
- Ses: vidIQ kredisi harcamadan üretilebilen sesler (edge-tts, kullanıcının PC'sinde). Bulutta edge-tts ağı engelli; ses üretimi PC'de (device_bash ile PC) yapılır. Aday sesler (bu oturumda test EDİLEMEDİ, PC'de doğrulanacak): EN en-US-JennyNeural (kitap sesi); ES es-MX-DaliaNeural veya es-ES-ElviraNeural; AR ar-SA-ZariyahNeural veya ar-EG-SalmaNeural.
- Dördüncü dil önerisi (sonra): Portekizce (pt-BR) — Brezilya büyük İngilizce öğrenen pazar; önce 3 dil kanıtlansın.

## 3. Biçim (Behçet kararı, 6 Aralık 2026)
- Dikey (9:16) videolar Shorts içindir. UZUN VİDEOLAR YATAY (16:9, 1920×1080) olacak; karakterler (Lexo, Lexa, Zeytin vb.) yatay sahneye uygun yeniden yerleştirilir.
- Görüntü: 2B/2.5B animasyon (mevcut motor). Yalnızca ses ya da durağan görsel yok.
- Teknik durum (inceleme, 6 Aralık): motor formatı destekliyor (`U.FORMATS`, `U.formatSize`, `render.js video --format 16:9` / `ANIM_FORMAT`; varsayılan 1920×1080). ANCAK mevcut bölüm sahneleri (scenes.js) 1080×1920 koordinatlarıyla sabit yazılmış (örn. x:540, y:1520); bu yüzden dikey bölümler yataya doğrudan çevrilmez. Karakter çizimleri (film.js: F.lexo, F.LEXA, pal/bow vb.) yeniden kullanılır; sahne yerleşimi (kompozisyon, kamera, ekran yazısı genişliği) yatay için yeniden yazılır.
- Yol: (a) yatay sahne yardımcıları kütüphanesi (üçte bir kuralı, karakterleri sol/sağ yerleştirme, geniş arka planlar, `W`/`H`'a göre ölçekleme); (b) uzun videolar yeni yazılmış yatay sahnelerle, kitap metinlerinden (Hikâye 2, 3) üretilir; (c) Hikâye 1 dikey Shorts bölümleri Shorts olarak kalır, "Full Season" birleştirmesi dikey kalacaksa ayrı bir deneme olarak yapılır (siyah bantlı; asıl hedef yatay).
- Videoda altyazı kuralı: çizgi film bölümlerinde gömülü altyazı yok, ekran içi yazılar var (kalıcı karar, 2 Aralık). ES/AR için aynı kural.
- Müzik: yalnız 3 telifsiz parça. Kural: URETIM_REHBERI.md.

## 3b. Ses ve kredi
- Anlatım: edge-tts (Microsoft sesleri) → vidIQ KREDİSİ HARCANMAZ (kitap sesleriyle aynı yöntem). Kredi yalnızca vidIQ George ile üretilen günlük Shorts bölümlerinde (EN) ve vidIQ Derya TR kitap sesinde gider; bu proje ikisine de bağlı değil.
- Uzun videolar için toplam vidIQ kredisi: 0. Maliyet yalnızca kendi bilgisayarında render süresi.
- Ödünleşim: edge-tts sesleri George kadar ifadeli değil; pilotta dinleyip karar ver.

## 4. Pilot (güncel)
- Pilot: YATAY, ~10–15 dk, tek hikâye seçkisi: Hikâye 2 (Kutsal Yolculuk) Sezon 10'un kitap metninden ilk 3–4 bölüm (EN ses hazır: en-US-JennyNeural; TR yok). Gerekçe: metin, ses ve zaman damgaları (season-10.audio.json) hazır; yalnız yatay sahneler yazılır. Alternatif: Hikâye 1 S01 (sahneler dikey; yatay sahne yeniden yazımı gerekir).
- Pilot sonrası ES ve AR: metin çevirisi + edge-tts + aynı sahneler (yalnız ekran yazıları çevrilir).
- 2–3 hafta sonra vidIQ ile ölç.

## 5. Başarı ölçütleri (başlangıç değerleri 6 Aralık)
Toplam izlenme süresi 3 ayda ~213 dk (hedef: pilotla ayda yüzlerce dakika), Shorts'tan uzun videoya geçen izleyici, aramadan gelen izlenme (160), abone (3).

## 6. Sıradaki adımlar
1. Yatay sahne kütüphanesi: `F.lexo/F.LEXA` karakterlerini 16:9'da deneme (tek sahne render, `--format 16:9`); karakter ölçek/konum standardı belirle.
2. Pilot senaryosu: Kutsal Yolculuk S10 ilk 3–4 bölüm → yatay sahne listesi; ses/zaman: season-10.audio.json.
3. fZKlRxjxhdU (en iyi video) incele.
4. PC'de edge-tts ES ve AR ses adaylarını dene; Behçet seçsin.
5. ES/AR metin çevirisi (pilot bölümleri).
6. YouTube dil bazlı oynatma listeleri + açıklama şablonu; Shorts açıklamalarına Full Season linki.
7. 2–3 hafta sonra ölç.

## 7. Notlar
- vidIQ kredisi: George EN sesi kredi harcar; ES/AR için edge-tts kullanılacak (kredisiz).
- Hikâye 2 TR sesi (S11–S18) vidIQ krediyle Ocak'ta planlıydı; bu proje TR video yapmıyor, kitap TR sesi ayrı iş.
- Tüm Lexo & Lexa içerik kuralları (kutsal şahsiyet çizilmez, savaş/şiddet yok, 9+) aynen geçerli.
