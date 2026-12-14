# Bozkır (Hikâye 6) — Kapsam ve Süreç (Hikâye 2–5 ile birebir)

Hedef (Behçet, 14 Aralık 2026): Hikâye 2–5'te ne varsa Bozkır'da da olacak. Dijital kitap, kitap iç resimleri ve İngilizce seslendirme **web ve mobilde** yapılacak; çizgi film bölümleri zamanı gelince üretilecek. Durum sütunu: ✔ yapıldı, ○ sırada, ⏳ zamanı gelince.

## 1. Planlama ve belgeler
| # | Alt başlık | Durum |
|---|---|---|
| 1.1 | Seri belgesi, sezon planı (90 bölüm), karakter ve ses planları, devir belgesi (PROJE.md) | ✔ |
| 1.2 | Doğrulama listesi: 6 ana nokta web'den kontrol edildi | ✔ |
| 1.3 | Behçet kararları (SERI_BELGESI §9, 10 madde); alınamazsa önerilen geçerli | ○ |
| 1.4 | Her sezondan önce ilgili "doğrulanacak" maddelerin web kontrolü | ○ (sezon başına) |

## 2. Metin (dijital kitabın temeli)
| # | Alt başlık | Durum |
|---|---|---|
| 2.1 | EN metin `season-46…54.txt`: 9 sezon × 10 bölüm, her bölüm 5 hedef kelime (≥2 kez), 2 quiz, seviyeye göre uzunluk (A2≈260 … C2≈560) | ○ |
| 2.2 | TR metin `season-NN.tr.txt`, EN ile cümle hizalı | ○ |
| 2.3 | EN json (`build_book.py`), TR json (`build_tr.py`), hiza kontrolü (`tr_check.py`), kelime tekrarı uyarısı 0 | ○ (betikler hazır) |
| 2.4 | Hassasiyet listesi (SERI_BELGESI §8) ve dinî/tarihî gözden geçirme (⚠ maddeler) | ○ (sezon sonu) |
| 2.5 | S46E1'in Özbekistan S45E10 finaliyle uyumlanması | ○ |

## 3. Kitap iç resimleri (web + mobil)
Mevcut durum (koddan): sayfa resimlerini web'de `BookScene.tsx` (`Scene`), karakterleri `BookCast.tsx` ve `castArt.ts` çiziyor; yalnız Kutsal Yolculuk'un bölüm başına sahne planı var (`BookSceneKY.tsx`). Endülüs, Balkanlar ve Özbekistan genel, metne bakarak mekân/gün saati/hava seçen sahneyi kullanıyor.
| # | Alt başlık | Durum |
|---|---|---|
| 3.1 | **Taban (Hikâye 3–5 ile aynı):** Bozkır bölümlerinin mevcut `Scene` ile kendiliğinden resimlenmesini doğrula (web ve mobil okuyucu) | ○ |
| 3.2 | **Bozkır'a özel sahne planı (öneri):** bölüm başına mekân/ışık/motif (yurt, dağ geçidi, Kaşgar çarşısı, Burana kulesi, yayla, külliye kubbesi, bozkır) — `BookSceneKY` kalıbında `bozkirPlan(season, episode)`; yeni ortamlar: `steppe`, `yurt`, `bazaar` | ○ karar |
| 3.3 | Yerel dostlar için sayfa karakterleri (Aybek, Gülnar, Usta Toktor, Bermet Apa… `BookCast` isim listesi) ve kıyafet kuralı (kalpak, keçe, mont, turkuaz eşarp) | ○ |
| 3.4 | Karakter kartları: `gorseller/karakterler_uret.py` kopyası, SVG'ler, `karakterler.html` | ○ |
| 3.5 | Çizim kuralları sahnelerde: Yesevi yalnız ışık/ses, Mahmud ve Yusuf figürsüz (kalem tutan el), Farabi onaya göre; cami/türbe dıştan | ○ |
| 3.6 | Bölüm açılış resmi (`OpenerArt`) ve sayfa resimleri web'de; aynı sahneler mobil okuyucuda (`digital-book-reader.tsx`) | ○ |
| 3.7 | Kapak `web/public/book-covers/bozkir.svg` (söz ve rüzgâr: kalem, kâğıt, yurt) ve mobil karşılığı | ○ |

## 4. İngilizce seslendirme
| # | Alt başlık | Durum |
|---|---|---|
| 4.1 | EN kitap sesi `ses_uret_bozkir.py` (edge-tts, Jenny −8%, `Lexa→Leksa`, `Lexo→Lekso` okunuş düzeltmesi), önce 1 bölüm denemesi | ○ (betik hazır) |
| 4.2 | Yer/kişi adı okunuş sözlüğü (Oş, Özgen, Taş Rabat, Balasagun, Kutadgu Bilig…) | ○ |
| 4.3 | 9 sezon × 10 bölüm ses + zaman çizelgesi (`season-NN.audio.en.json`) | ○ |
| 4.4 | TR ses: **yok** (7 Aralık kararı); videoda altyazı yok | — |

## 5. Veritabanı ve backend
| # | Alt başlık | Durum |
|---|---|---|
| 5.1 | Supabase yükleme `yukle_bozkir.py` (`series=bozkir`, `story_no=6`): metin, kelime, quiz, EN ses; **kapalı** (`is_published=false`) | ○ (betik hazır) |
| 5.2 | `cartoon.py::STORIES` yeni satır (`story: 5, key: "bozkir", first_season: 46, seasons: 9`, TR/EN başlık); `MAX_SEASON` 54 olur | ○ |
| 5.3 | Rozet migration `lexo_season_46..54` (en son 147'den sonraki numara) | ○ |
| 5.4 | Dijital Kitap vitrini: `web/src/lib/bookApi.ts` ve `mobile/src/api/books.ts` içinde `SERIES` kaydı (slug `bozkir`, kapak, başlıklar 13 dil gerekiyorsa) | ○ |
| 5.5 | "Yakında" davranışı: DB'de yayında değilken kart soluk, yayına alınınca açılır | ○ (otomatik) |

## 6. Web ve mobil okuyucu işlevleri (Bozkır'da da çalışmalı)
Vurgulu kelimede anlam, EN/TR anlatım, sayfa çevirme, sesli okuma, bölüm sonu mini quiz, XP, kelimeyi listeye ekleme, "okundu" işareti. Yeni kod gerekmez; 5.4 ve 3.x tamamlanınca Bozkır otomatik görünür. Mobil için yeni build ve OTA (staging → test → production) gerekir.
| # | Alt başlık | Durum |
|---|---|---|
| 6.1 | Web: `digital-book/bozkir/...` sayfaları | ○ |
| 6.2 | Mobil: `digital-book`, `digital-book-reader` | ○ |
| 6.3 | Geri butonu ve çocuk modu kuralları (web = mobil) Bozkır sayfalarında da geçerli | ○ (kontrol) |

## 7. Lexo & Lexa'nın diğer bölümleri (Hikâye 5'te olanlar)
| # | Alt başlık | Durum |
|---|---|---|
| 7.1 | Oyunlar: `oyun_icerik_bozkir.py` (S46–S54 → +450 kelime, +90 hikâye), yayın günü `--yaz` | ○ (betik hazır) |
| 7.2 | Yol haritası (`lexo-roadmap`, web roadmap): API `stories` listesinden otomatik | ○ (5.2 ile) |
| 7.3 | Sticker & Hobi Atölyesi: Bozkır paketi (yurt, kalpak, Divan, kâğıt, Taş Rabat damgaları; şehir adları Türkçe) | ⏳ karar |
| 7.4 | İlahi bölümü ve haftalık makale ile bağ (Mukam gecesi → ilahi köprüsü, S49E6) | ⏳ |
| 7.5 | Landing / video ekranı sekmeleri (13 dil) ve duyuru | ⏳ yayın günü |

## 8. Çizgi film (zamanı gelince)
| # | Alt başlık | Durum |
|---|---|---|
| 8.1 | Bölüm senaryosu (kitap metninden), EN anlatım vidIQ George, altyazısız, "A Lexis Production" girişi | ⏳ |
| 8.2 | Karakterler ve kıyafetler çizgi film için (Lexo/Lexa kalpak, mont; Aybek) | ⏳ |
| 8.3 | Üretim ve yayın görevi: sıra Hikâye 1–2 devam ediyorsa Bozkır kuyruğa sonra eklenir; YouTube/Instagram/Facebook; Bozkır oynatma listeleri | ⏳ |
| 8.4 | Uzun video (12 dil dublaj) kuyruğuna ekleme | ⏳ |

## 9. Yayın günü
1. Tüm metin + EN ses + DB (kapalı) tamam, kapak ve iç resimler hazır.
2. `python yukle_bozkir.py --yayinla`, oyun `--yaz`, rozet migration uygulanmış.
3. Backend (Railway) ve web (Vercel) deploy; mobil OTA staging → test → production.
4. Web, mobil, dijital kitap, oyunlar ve yol haritasında göründüğünü doğrula; "bu hikâye tamamlandı" kaydı.

## Önerilen sıra
Metin S46→S54 (her sezon: doğrulama, EN, TR, json, uyarı 0) → karakter kartları → kapak → EN ses → DB (kapalı) → backend STORIES + rozet + vitrin → iç resim planı (3.2) → oyun → yayın günü. Bu sıra Özbekistan'da işleyen sırayla aynıdır; iç resimde tek fark 3.2'deki Bozkır'a özel sahne planıdır.
