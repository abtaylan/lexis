# LEXIS — YENİ OYUN MODELLERİ GÖREVİ

Tarih: 26 Aralık 2026 · Durum: Planlama tamam, kodlama başlamadı
Kaynak: rakip araştırması (Duolingo, Quizlet, Wordwall, Blooket, Gimkit, Memrise, Drops, Clozemaster, Lingo Legend, LingoClip, English Arena, Duello) + Lexis'e özel fikirler.
Rapor: "Lexis — Yeni Oyun Modelleri Araştırması" (Claude Docs).

---

## 0. DEĞİŞMEZ KURALLAR (her oyun için)

1. Her oyun AYRI chatte yapılır, adım adım ilerler. Bu dosya tek kaynak; oyun bitince durum tablosu (bölüm 6) güncellenir.
2. 13 dilin hepsinde çalışır (tr, en, ar, ru, de, fr, es, it, ja, pt, nl, ko, zh). Bir dilde veri yoksa o dilde gizle / "yakında" yaz.
3. Web ve mobil birebir aynı. Çocuk modunda da mobilin son haliyle aynı olur (menü, renk, Geri, logo).
4. Geri standardı: sayfanın ALTINDA mavi (çocukta turuncu) tam genişlik çubuk, bir ÜST menü sayfasına döner; üstte ayrı küçük geri butonu YOK. Oyun başlığı girilen oyunun adını yazar.
5. Aylık ücretli üçüncü taraf servis yok; sunucu gerekiyorsa mevcut Hostinger VPS / mevcut Supabase. Yapay zekâ token harcayan canlı özellik yok (içerik gerekiyorsa önceden üretilip veriye yazılır).
6. Mevcut altyapı yeniden kullanılır: general_word_pool (474K), game_grammar_sentences, exam_word_cards, Kelime Setlerim (word_sets), Düello odaları, Odak Odası, ligler, XP/seri, offline paketler.
7. Git: oyun bitene kadar commit/push yok; oyun bitince TEK commit + TEK push (günlük 100 işlem kotası). PowerShell komutlarını Claude yazar. Landing'e dokunan değişiklik gerçek build tetikler, o yüzden landing EN SONA.
8. Terminal/VS Code komutu kullanıcıdan istenmez; test/render/otomasyon Claude'a aittir. OTA ile yayın mümkünse OTA (runtime 1.1.3 uyumlu, yeni native paket yok). iOS build kotası 1 Ocak 2027'de yenilenir.
9. Tam dosya yolu + tam dosya içeriği verilir (diff yok).

---

## 1. OYUN LİSTESİ (22 oyun, 5 aile)

Efor: K kısa (1 chat), O orta (1-2 chat), U uzun (3+ chat). Köken: R = rakipten esinli, Ö = Lexis'e özel / piyasada yok.

### Aile A — Platform: tek yatırım, çok oyun
| Kod | Oyun | Köken | Efor |
|---|---|---|---|
| A1 | **Her Sete Her Oyun** — Kelime Setlerim'deki bir set, tek dokunuşla 13 Lexo oyununun herhangi birine kaynak olur (kaynak seçici: Sistem / Setlerim / Zayıf kelimeler) | Ö (Wordwall "şablon değiştir" mantığı) | O |

### Aile B — Çok oyunculu / sosyal
| Kod | Oyun | Köken | Efor |
|---|---|---|---|
| B1 | **Kandır Beni** — herkes bir kelime için sahte tanım yazar, gerçek tanım havuzdan karışır, herkes doğrusunu bulur; kandırdığın kişi başına puan | Ö | O |
| B2 | **Babil Düellosu** — iki oyuncu FARKLI hedef dil öğrenir; aynı kavramı (Türkçe anlam) kendi dillerinde yarışarak yazar; dil çiftleri arası lig | Ö (13 dil avantajı) | O |
| B3 | **Düello Survival & Eleme** — 3 can, yanlış = can kaybı; 4-8 kişilik odada son kalan kazanır; "ilk 50 puan" modu | R (English Arena) | K |
| B4 | **Bozuk Telefon** — cümle zincirleme çevrilir (A dili → B dili → C dili…), sonda ilk cümle ile son cümle karşılaştırılır, en çok bozan/koruyan puan alır | Ö | O |
| B5 | **Anlat Bakalım (Tabu)** — yasak kelimeleri kullanmadan hedef dilde anlat; yasak liste havuz tanımı + örnek cümlesinden üretilir; 2-8 kişi, aynı oda/yerel mod | R/Ö (Heads Up + Duello) | O |
| B6 | **Takım Canlı (Lexis Live)** — öğretmen kodu, takımlar, herkese farklı şıklar, birlikte zincir | R (Quizlet Live) | O |
| B7 | **Ortak Kaçış Odası** — Odak Odası'ndaki 2-4 kişi, Lexo&Lexa hikâye ipuçlarıyla kelime bulmacalarını çözüp odadan çıkar | Ö (Gimkit One Way Out'un dil hali) | U |
| B8 | **Lav Kaçışı** — tüm oda ortak: doğru cevap kulenin yükselmesini sağlar, yanlış lavı yükseltir | R (Gimkit Floor is Lava) | O |

### Aile C — Hız ve arcade
| Kod | Oyun | Köken | Efor |
|---|---|---|---|
| C1 | **Eşleştirme Çılgınlığı** — süreye karşı kelime-anlam eşleştir, haftalık skor tablosu (lig bağlantılı) | R (Duolingo Match Madness, Quizlet Match) | K |
| C2 | **Kelime Meteoru** — meteor olarak düşen anlamı kelimeyi YAZARAK yok et (Kelime Yağmuru'nun yazma sürümü) | R (Quizlet Gravity/Blast) | K |
| C3 | **Zirve Yarışı** — doğru cevap yukarı tırmandırır, yanlış düşürür; 6 zirve = A1…C2 | R (Gimkit Don't Look Down) | O |
| C4 | **Altın Avı (çal/koru)** — sandık aç, rakipten altın çal; Hazine Avı'nın çok oyunculu hali | R (Blooket Gold Quest) | O |
| C5 | **Sepet Atölyesi** — kelimeleri kategoriye sürükle (isim/fiil/sıfat, tema, CEFR); hız ve sıralama şablonları | R (Wordwall group sort, rank order) | K |

### Aile D — Bulmaca ve günlük alışkanlık
| Kod | Oyun | Köken | Efor |
|---|---|---|---|
| D1 | **Günlük Dört Grup** — 16 kelimeyi 4 gizli kategoriye ayır; her gün herkese aynı; kategoriler önceden üretilip tabloya yazılır | Ö (NYT Connections'ın dil sürümü) | O |
| D2 | **Çark Bulmaca** — harf çarkında kaydır, ızgarayı doldur (Wordscapes mantığı); mevcut Çengel/Harf Çemberi'nden ayrı | R (Wordscapes, Word Connect) | O |
| D3 | **Hangi Dil?** — kelime/cümle okunur (TTS), 13 dilden hangisi? Yakın diller zor seviye | Ö | K |
| D4 | **Ödünç Kelime Dedektifi** — Türkçedeki Arapça/Farsça/Fransızca kökenli kelimeyi gör, kaynağını ve hedef dildeki karşılığını bul | Ö (Türk pazarı) | O |

### Aile E — Oyun dünyası ve derin yapı
| Kod | Oyun | Köken | Efor |
|---|---|---|---|
| E1 | **Kelime Destesi Savaşı** — Kelime Setlerim'den deste, doğru bilinen kart saldırı kartı olur, canavar sav (kart RPG) | R (Lingo Legend) | U |
| E2 | **Lexo'nun Dükkânı** — doğru bilinen kelimeler müşteri/ürün/dükkân büyümesi olur; günlük geri dönüş sebebi | Ö (Blooket Café'nin kalıcı hali) | U |
| E3 | **Yazı Sistemi Atölyesi** — Arapça/Japonca/Korece/Çince için harf, radikal, hece parçalarını birleştirerek karakter kur | R/Ö (Duolingo Hangeul tile'dan genişletilmiş) | U |
| E4 | **Kule Savunma** — doğru cevap asker/kule; dalga savunma, Lexo&Lexa dünyası | R (Blooket Tower Defense) | U |

Not (kapsam dışı / ertelenenler): Görsel Tara (token maliyeti nedeniyle kapalı), Duolingo Video Call benzeri canlı yapay zekâ konuşma (token maliyeti), native video (Memrise).

---

## 2. ÖNERİLEN SIRA (fazlar)

**Faz 1 — Hızlı kazanımlar (altyapıyı yeniden kullanır):** A1, C1, B3, C2, C5, D3
**Faz 2 — Sosyal çekirdek:** B1, B2, B5, B4, D1
**Faz 3 — Orta ölçekli oyunlar:** D4, D2, C3, C4, B6, B8
**Faz 4 — Büyük yatırımlar:** B7, E2, E1, E3, E4

İlk chat için öneri: **A1 Her Sete Her Oyun** (diğer oyunların kaynak seçicisini de hazırlar), sonra B1 Kandır Beni.

---

## 3. HER OYUN İÇİN STANDART ŞABLON

Yeni chatte her oyun için sırayla şu bölümler doldurulur:

1. **Tasarım kartı:** amaç, oynanış döngüsü (1 cümle), tur/süre/puan, kazanma-kaybetme, zorluk kademeleri (A1…C2).
2. **Veri:** hangi tablo/endpoint (yeni tablo gerekiyorsa migration numarası; son migration 162).
3. **Modlar:** tek kişi / düello odası / sistem rakibi (bot) / günlük; çocuk modu var mı.
4. **Dil kapsamı:** 13 dil kontrol listesi; veri eksik dil → gizle/"yakında".
5. **UI:** mobil ekran(lar), web sayfa(lar), Geri çubuğu, menü yeri (Oyunlar / Pekiştir / Sınavlar), çocuk modu görünümü.
6. **Metinler:** 13 dilde i18n anahtarları (mobil ve web string dosyaları byte-identical).
7. **Ödül:** XP, seri, görev (quests), rozet; lig bağlantısı.
8. **Offline:** çevrimdışı pakete girer mi.
9. **Kontrol:** py_compile, web+mobil tsc (sadece dokunulan dosyalar), 13×N string eşitliği, örnek test.
10. **Teslim:** tek commit + PowerShell komutları, OTA komutu (gerekiyorsa), durum tablosu güncelle.

---

## 4. ORTAK ALTYAPI (önce bunlar, çoğu oyun kullanır)

- **Kaynak seçici bileşeni:** Sistem havuzu (dil + CEFR + sınav etiketi) / Kelime Setlerim / Zayıf kelimeler. A1 ile gelir; sonraki oyunlar bunu kullanır.
- **Oyun kabuğu (shell):** başlık, can/süre, skor, sonuç ekranı, XP/seri/görev yazımı, tekrar oyna, Geri çubuğu. Yeni oyunlar tek tek yazmaz, kabuğu kullanır.
- **Oda altyapısı:** mevcut düello odaları genişletilir (mod: survival, eleme, sahte-tanım, takım). Yeni mod = oda mod anahtarı + tur mantığı.
- **Bot rakip:** oda boşken sistem rakibi (Hayalet Düello mantığı) — tek başına da oynanabilsin.
- **Günlük içerik hattı:** D1 ve benzeri günlük oyunlar için önceden üretilen içerik tablosu + günlük görevle doldurma (token canlıda harcanmaz).

---

## 5. YAYIN VE LANDING

- Oyunlar bittikçe mobil OTA (runtime 1.1.3 uyumlu ise) ve web deploy. Yeni native paket gerektiren bir şey çıkarsa 1 Ocak 2027 iOS build kotasına bağlanır.
- **TÜM oyunlar bitince** landing güncellemesi tek iş olarak yapılır: oyun sayısı ve oyun modu sayıları ("6 oyun modu" vb. sayısal ifadeler), Hero istatistikleri, Features/Showcase ekran görüntüleri, FAQ, 12 dilde i18n (`dictionaries` anahtar eşitliği), JSON-LD (SoftwareApplication, FAQPage), mağaza açıklamaları ve ekran görüntüleri, sosyal medya tanıtım içerikleri. web-craft kuralları geçerli (animasyonlar prefers-reduced-motion uyumlu, X `sameAs` değişmez).
- Landing değişikliği gerçek Vercel build tetikler: tek commit, tek push.

---

## 6. DURUM TABLOSU (her oyun bitince güncelle)

| Kod | Oyun | Faz | Durum | Chat/tarih | Commit |
|---|---|---|---|---|---|
| A1 | Her Sete Her Oyun | 1 | Kod tamam, cihazda test bekliyor (Hikâye Sırası yalnız Sistem kaynağıyla; oyun sonuçları set ilerlemesine yazılmıyor) | 26 Aralık 2026 | 36796a6 |
| C1 | Eşleştirme Çılgınlığı | 1 | Kod tamam, cihazda test bekliyor (migration 164 uygulandı; çevrimdışı yok) | 26 Aralık 2026 | b48d185 |
| B3 | Düello Survival & Eleme | 1 | Kod tamam, cihazda test bekliyor ("Kelime Arenası"; migration 165 uygulandı; çocuk modunda kapalı) | 26 Aralık 2026 | 0ae2a8c |
| C2 | Kelime Meteoru | 1 | Kod tamam, cihazda test bekliyor (migration yok; çevrimdışı yok; çocuk modunda açık) | 26 Aralık 2026 | ccb0246 |
| C5 | Sepet Atölyesi | 1 | Kod tamam, cihazda test bekliyor (tür/seviye sepetleri + seviye sıralaması; konu modu "yakında"; migration yok) | 26 Aralık 2026 | 201e8e2 |
| D3 | Hangi Dil? | 1 | Kod tamam, cihazda test bekliyor (normal + zor; cihaz sesi yoksa cümle yazılı; migration yok) | 26 Aralık 2026 | 195615d |
| B1 | Kandır Beni | 2 | Yayında (web + backend), cihazda test bekliyor | 26 Aralık 2026 | dba2806; 163 uygulandı; çocuk modunda kapalı |
| B2 | Babil Düellosu | 2 | Kod tamam, cihazda test bekliyor (iki hesap ya da Lexo botu; haftalık dil ligi; çocuk modunda menüde yok; migration 166) | 26 Aralık 2026 | 7420653 |
| B5 | Anlat Bakalım | 2 | Kod tamam, cihazda test bekliyor (tek telefonda 2-4 takım; yasak kelimeler tanım+örnekten; migration yok) | 26 Aralık 2026 | `b2151a3` |
| B4 | Bozuk Telefon | 2 | Kod tamam, cihazda test bekliyor (2-8 kişi oda, Lexo oyuncuları; cümle ana dil ↔ öğrenilen dil; migration 167 uygulandı) | 26 Aralık 2026 | `973f0de` |
| D1 | Günlük Dört Grup | 2 | Kod tamam, cihazda test bekliyor (günün 16 kelimesi öğrenilen dilde, 4 hata hakkı; 23 kategori kodda; migration yok) | 26 Aralık 2026 | `61888dc` |
| D4 | Ödünç Kelime Dedektifi | 3 | Kod tamam, cihazda test bekliyor (54 alıntı kelime kodda; kaynak dil + hedef dildeki karşılık; migration yok) | 26 Aralık 2026 | 7136243 |
| D2 | Çark Bulmaca | 3 | Kod tamam, cihazda test bekliyor (en,tr,de,fr,es,it,pt,nl,ru,ar; ja/zh/ko "yakında"; migration yok) | 26 Aralık 2026 | fc4b698 |
| C3 | Zirve Yarışı | 3 | Kod tamam, cihazda test bekliyor (13 dil; C2 zirvesi C1 kelimeleriyle ters yönde; ilerleme cihazda; migration yok) | 26 Aralık 2026 | 5284db7 |
| C4 | Altın Avı | 3 | Kod tamam, cihazda test bekliyor (çok oyunculu + bot, 3 dk; migration 168; çocuk modunda gizli) | 26 Aralık 2026 | 3486008 |
| B6 | Takım Canlı | 3 | Kod tamam, cihazda test bekliyor (2–4 takım, bot, öğretmen modu; migration 169; çocuk modunda gizli) | 26 Aralık 2026 | ed34feb |
| B8 | Lav Kaçışı | 3 | Kod tamam, cihazda test bekliyor (ortak oda + bot; migration 170; çocuk modunda gizli) | 26 Aralık 2026 | ebfe7de |
| B7 | Ortak Kaçış Odası | 4 | Kod tamam, cihazda test bekliyor (1–4 kişi, 4 kilit; Odak Odası'ndan da girilir; migration 171; çocuk modunda gizli) | 26 Aralık 2026 | c30fe1b |
| E2 | Lexo'nun Dükkânı | 4 | Kod tamam, cihazda test bekliyor (Lexo oyunlarında; günde 12 müşteri, süsleme; web/mobil ortak kayıt; migration 172) | 26 Aralık 2026 | 4ffab72 |
| E1 | Kelime Destesi Savaşı | 4 | Kod tamam, cihazda test bekliyor (Lexo oyunlarında "Kart Savaşı"; Setlerim/zayıf/sistem destesi; migration yok) | 26 Aralık 2026 | 2b23ab2 |
| E3 | Yazı Sistemi Atölyesi | 4 | Kod tamam, cihazda test bekliyor (Lexo oyunlarında "Yazı Atölyesi"; Arapça/Japonca/Korece/Çince; sabit içerik, migration yok) | 26 Aralık 2026 | 21abd82 |
| E4 | Kule Savunma | 4 | Kod tamam, cihazda test bekliyor (Lexo oyunlarında; 5 dalga, okçu/buz kulesi; migration yok) | 26 Aralık 2026 | b35457b |
| — | Landing + mağaza + sosyal güncelleme | Son | Tüm oyunlar bitince | | |

---

## 7. YENİ CHAT BAŞLANGIÇ PROMPTU

> `LEXIS_YENI_OYUNLAR_GOREV.md` dosyasını oku. Önce bölüm 0 kurallarını ve bölüm 4 ortak altyapıyı uygula. Bu chatte sadece **[OYUN KODU – ADI]** oyununu yap: bölüm 3 şablonuna göre tasarım kartını çıkar, mevcut koda (mobile/src/app/(app), web/src/app/(app), backend/app/api/routes) bakarak yeniden kullanılacak yapıları bul, sonra mobil+web+backend+13 dil metinlerini eksiksiz yaz. Onay sormadan ilerle; bitince kontrolleri çalıştır, durum tablosunu güncelle, tek commit için PowerShell komutlarını ve gerekiyorsa OTA komutunu ver.
