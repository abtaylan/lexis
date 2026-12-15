# Deniz (Hikâye 8) — Üretim Durumu (15 Aralık 2026)

| Parça | Durum |
|---|---|
| Belgeler (Aşama A) | yazıldı |
| Betikler (ses, yükleme, oyun) | hazır, S64–S72'ye uyarlandı |
| Metin EN + TR | **S64 tamam** (EN 2637 kelime, build uyarısı 0, tr_check TAMAM) · S65–S72: sırada |
| EN ses / DB / rozet | bekliyor |
| Kod entegrasyonu (backend `STORIES`, web/mobil `STORY_COUNT=8`, bookApi/books, landing şerit + `/cocuk` kartı `soon`) | yapıldı; tsc landing/web/mobil temiz, `py_compile` temiz; migration 154 dosyası yazıldı, **uygulanmadı** |
| Kapak (`web/public/book-covers/deniz.svg`) ve karakter kartları (25 SVG) | üretildi; kapak gözle kontrol edilmedi |

## Açık maddeler
1. DOGRULAMA_LISTESI.md içindeki tüm ⚠ maddeleri.
2. SERI_BELGESI §9 kararları.
3. Köprü: S64E1 gemide açılır ve Zeynep'in mermer çiçeğine değinir. Hint S63E7'de nahuda İdris'in gemisi hacıları alıyordu; S64'te gemi ticaret yüküyle Malabar'a gidiyor. Hacıların gemiden nasıl ayrıldığı yazılmadı, istenirse S64E1'e bir cümle eklenir.
3b. S64E3'te anonim yaşlı denizci 'gri sakallı' yazıldı (tarihî kişi değil, taramada sorun yok).
4. Supabase Secret key sohbete yapıştırılırsa yenile.


## S65 (Seylan ve Maldivler, A2+)
- EN 3041 kelime, 0 uyarı; TR build_tr + tr_check TAMAM.
- İbn Battuta bölümü (S65E7): yalnızca defter ve anlatıcı sesi, figür yok; ayrıntılar "insanlar söyler" ile temkinli yazıldı.
- Doğrulama: Maldivler kauri parası ve kadılık için web taraması yapıldı (DOGRULAMA_LISTESI satır 3-5).


## S66 (Açe, B1)
- EN 4028 kelime, 0 uyarı; TR build_tr + tr_check TAMAM.
- Tarihî figür çizilmedi. Sultanlar yalnızca mektup/mühür/ses; Açe–Osmanlı ilişkisi "insanlar söyler" kalıbıyla, savaş ve silah anlatılmadı.


## S67 (Malakka, B1+)
- EN 4029 kelime, 0 uyarı; TR build_tr + tr_check TAMAM.
- Tarihî figür yok. Pak Salleh masalı (fare geyiği) halk masalı. Jawi ek harf sayısı verilmedi, yalnızca "birkaç yeni harf, noktalı".


## S68 (Cava, B2)
- EN 4616 kelime, 0 uyarı; TR build_tr + tr_check TAMAM.
- S68E3 Dokuz Veli: isim ve yüz verilmedi, yalnızca rehberin sözlü anlatımı. Din bilgini kontrolü hâlâ önerilir. Dokuz Veli kararı Behçet'te.
- S68E5 Karagöz: Türk gölge oyunu referansı (Lexo anlatır).

## S69 (Zheng He Filosu, B2+)
- S69 EN+TR tamam: 5190 kelime, 0 uyarı, tr_check TAMAM. Bölümler: Nanjing Rıhtımı, Dev Geminin İnşası, Bir Amiralin Yolu, Armağan Taşıyan Bir Filo, Zürafanın Yolculuğu, Cava Limanında Bir Dua, Pusula Yönleri Kitabı, Rüzgâr Tüccarı, Geminin Doktoru, Kanton'a Dönüş.
- Dostlar: Usta Liang, Salih (zürafa bakıcısı), Doktor Lin, tüccar İbrahim. Zheng He yalnızca ses/kayıt/isim olarak anıldı: yüz, portre, yürüyüş, sakal yok.
- Zaman çerçevesi: filo geçmişte kalmış bir olay; arkadaşlar Nanjing tersanesinde anıları, kayıtları ve zürafa resmi hikâyesini dinler.
- DOGRULAMA_LISTESI satır 14-16 güncellendi (16 hedge'li, genel bilgi).
- Sıradaki: S70 (Kanton, C1, Mei) → aşağıda tamam.

## S70 (Kanton: Işık Minaresi, C1)
- S70 EN+TR tamam: 4931 kelime, 0 uyarı, tr_check TAMAM. Mei E3'te tanışır (varsayılan), E10'da Zeytun'a kadar gemiye katılır. Dostlar: Bao (gözcü), Bay Wu (çaycı; EN'de "Master Wu", çünkü "Mr." cümle sayımını bozar), Mei'nin amcası ve büyükannesi.
- Minare/fener ve mavi-beyaz porselen satırları (17, 18) güncellendi; hedge'ler uygulandı.
- Sıradaki: S71 (Zeytun, C1+, Katip Tahir, Usta Fang).

## S71 (Zeytun: Dünyanın Büyük Limanı, C1+)
- S71 EN+TR tamam: 4511 kelime (bölüm başı ≈450, hedef ≈545'in altında; istenirse genişletilir), 0 uyarı, tr_check TAMAM.
- Dostlar: Jun (Mei'nin kuzeni, çömlekçi), Kaptan Lin (pusulalı gemi), katip Tahir (defter), Usta Fang (kâğıt/baskı). Zeytun sahnesi: Qingjing Camii taş kapısı, çok dilli mezar taşı, kâğıt para, baskı.
- Doğrulama satırları 19-22 güncellendi. 21 (yazıt dilleri) için ayrıntı kontrolü önerilir.
- Sıradaki: S72 (Büyük filo batıya, C2): Hürmüz, Aden, Cidde, Doğu Afrika, Malindi.

## S72 (Büyük Filo Batıya, C2)
- S72 EN+TR tamam: 5111 kelime (bölüm başı ≈510), 0 uyarı, tr_check TAMAM. Metin aşaması S64–S72 bitti.
- Sıradaki: ses üretimi (kendi PC'nde), yükleme (Secret key'i sen $env: ile), kapak kontrolü, yayın günü.

## Sticker & Atölye (15 Aralık 2026)
- 7 ürün üretildi (sticker, words-all, bookmark, bookmarks-all, coloring, cards, stamps; hepsi jpg+pdf) → `web/public/stickers` + `landing/public/stickers`; `pack-titles.json` ve `packs.json` güncellendi (8 paket, deniz 7 ürün).
- Kart karakterleri: Tarık ve Mei (kurgusal dostlar; tarihî kişi yok). Şehir damgaları: Calicut, Ceylon, Aceh, Malacca, Java, Nanjing, Canton, Zaytun, Malindi.
- Canlıya çıkış: git push + web ve landing deploy; mobil kendiliğinden görür.
