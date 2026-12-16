# Bağdat (Hikâye 11) — Üretim Durumu (16 Aralık 2026)

| Parça | Durum |
|---|---|
| Belgeler (Aşama A) | yazıldı (PROJE, SERI_BELGESI, SEZON_PLANI, DOGRULAMA_LISTESI, KARAKTER_TASARIM, SES_VE_ALTYAZI_PLANI, KAPSAM_SUREC, TASLAK_ORIJINAL) |
| Betikler (build_tr, tr_check, ses_uret_bagdat, yukle_bagdat, oyun_icerik_bagdat) | hazır, S91–S99'a uyarlandı (Nil'den) |
| Metin EN + TR | **S91 tamam** (EN 2571 kelime, build uyarısı 0, build_tr + tr_check TAMAM); S92–S99 bekliyor |
| EN ses / DB / rozet | bekliyor |
| Kod entegrasyonu | bekliyor |
| Kapak + karakter kartları | bekliyor |
| Sticker & Atölye 7 ürün | bekliyor (ZORUNLU) |

## Açık maddeler
1. SERI_BELGESI §8 kararları (özellikle S90E10 ↔ S91E1 köprüsü, Gazâlî, çay).
2. DOGRULAMA_LISTESI "bekliyor" maddeleri.
3. Hikâye 10'dan kalan: Hacca Meryem ve Aisha'nın dönüşü.
4. Supabase Secret key sohbete yapıştırılırsa yenile.

## S91 (Bağdat I: Yuvarlak Şehir, A2)
- 10 bölüm, EN ~257 kelime/bölüm (2571); build uyarısı 0; tr_check TAMAM.
- Dostlar: Harun (kâğıtçı çocuk) ve dedesi (kâğıt ustası, adsız), Ammo Tariq (su taşıyıcı), Teyze Jamila (han sahibi), Ammo Layth (gece bitki çaycısı), Wasim (kervan rehberi, yalnız E1), kadın/erkek adsız balıkçı ve baharatçı. Tarihî kişi yok; kurucu yalnız "the first builder" (adsız), figürsüz.
- Köprü: S91E1 gemi yolculuğunu tek cümlede özetler (liman adı yok), Şam'dan çöl kervanı; Dede'nin mektubu gri defterin ilk sayfasında ("Kitapların doğduğu şehre git"). Hacca Meryem/Aisha anılmadı (açık madde).
- Yuvarlak Şehir "people say" ve "more than twelve hundred years ago" ile hedge'li; yıl, ölçü, tuğla sayısı yok; "eski surlar yok artık" (DOGRULAMA #2). Su taşıyıcılar "in those days, people say" (#3). Kâğıt anlatımı genel, aile/yıl yok (#4). Gece çaycısı: "herb drink", nane-tarçın; başlıkta "Tea" korundu (#5, SERI_BELGESI §8.5).
- S91E10 sonu: yarın Bilgelik Evi'ne gidiliyor → S92E1.
- Taramada `beard/sakal/walked/yürü`: sonuç temiz.

- S92 (Beytülhikme, A2+): EN 2990 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM; figürsüz tarama temiz (sadece kurgusal kişiler). Ses/kapak/kart/sticker/DB sonra.
- S93 (Nizamiye Medresesi, B1): EN 4312 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM; figürsüz tarama temiz. Adlar: Ziad, Dalia, Ustaz Munir (yalnız ses), Ammo Jabir, Tamim, Basim (Samir/Omar/Hassan önceki hikâyelerde kullanıldığı için değiştirildi). Gazâlî yalnız hocanın sesinde, 'people say' ile anıldı; Nizamülmülk hiç konuşmaz, siyaset/suikast yok.
- S94 (Basra, B1+): EN 4192 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM. Halil yalnız kitap/'people say'; Sinbad açıkça kurgu karakter olarak anlatıldı ('a character in a story'); inci dalışı sade, tehlike ve zor çalışma koşulları işlenmedi. Adlar: Reis Salman, Yara, Ammo Fadil, Ammo Jabir (S93'ten).
- S95 (Samarra, B2): EN 4511 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM. Minare yalnız dışarıdan (duvar yanındaki patika), Lexa firuze eşarp, ibadet salonu iç mekânı yok; Samarra 'kısa süreli başkent', neden hedge'li (tarihçiler farklı söyler); hasta ziyaretinde ilaç/doz yok. Adlar: Usta Naji, Teyze Widad, Omran (yeni, çakışma yok). Commit YOK, hikâye sonunda tek seferde.
- S96 (Nişabur, B2+): EN 4615 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM (ilk denemede). Hayyam ve Attâr yalnız anlatıdan/'people say' ile anılır, hiçbiri görünmez veya konuşmaz; Ustad Babak yalnız ses (kamış perde arkasında); rubai metni yazılmaz, yalnız biçim/tema anlatılır (şarap yok); Attâr dükkânında ilaç/doz yok; rasathane yeri 'bilginler tartışır' diye hedge'li. Adlar: Davood, Laleh, Ustad Babak (çakışma yok). Commit YOK, hikâye sonunda tek seferde.
- S97 (İsfahan, C1): EN 5404 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM. Meydan 'yaklaşık dört yüz yıl önce' (rehber), Selçuklu kubbesi 'rehber/people say', kuzey kubbenin amacı 'bilginler tartışır'; camiler yalnız dışarıdan (ayakkabı çıkarılır, Lexa firuze eşarp, iç mekân yok); köprü yaşları belirsiz; ölçü/siyaset yok. Yeni dostlar: Shirin (kervana katılır, çini siparişiyle Şiraz'a), Usta Kamran, Arash (hat), Teyze Parvin. Commit YOK.
- S98 (Şiraz, C1+): EN 5637 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM. Sadî/Gülistan yalnız kendi sözlerimizle özetlendi (alıntı yok, tarih 'yedi yüzyıldan fazla önce'); Hâfız bahçesi dışarıdan, şiir metni yok, fal anlatılmadı, 'şarap' sözcüğü hiç geçmiyor; gül suyu: aile atölyesi, bakır kazan, buhar, doz/ilaç yok. Yeni dostlar: Soraya, Nasrin, Ustad Farhad (yalnız ses, perde ardında). Shirin kervanda. Commit YOK.
- S99 (Tebriz, C2): EN 6167 kelime, build_book 0 uyarı; TR build_tr + tr_check TAMAM. Tebriz çarşısı: kapalı tuğla çarşı, tonozlar 'yaklaşık altı yüzyıl önce' (rehber/insanlar hedge'i), 'yirmiden fazla han' sayısı verilmedi; siyaset yok. Yeni dostlar: Reza (çocuk bakkal), Hossein (halıcı), Mehdi (han görevlisi); Davood Tebriz'de kalır, Shirin ilkbahara kadar Tebriz'de (bitmemiş çini hediyesi, geri dönüş sözü). E9 Dede'nin yeni mektubu (ulakla), E10 on birinci cilt kapanır; defter on ikinci boş cilt; köprü: 'kuzeye ve batıya' (yer adı yok). Commit YOK.

## Entegrasyon (16 Aralık 2026)
- Kod: backend cartoon.py (STORIES story 10 + rozet filtresi), migration 159_lexo_story_badges_bagdat.sql (canlıya UYGULANMADI), web/mobil bookApi/books + cartoonApi/cartoon (STORY_COUNT=11, story11 x13 dil), landing (LexoLexa, KidsStories, kidsLandingStrings, lexoLexaStrings), pack-titles.json (upcoming sayısı Behçet onayına bırakıldı, dokunulmadı).
- Görsel: web/public/book-covers/bagdat.svg, 25 karakter kartı (gorseller/karakterler), Sticker & Atölye 7 ürün x (jpg+pdf) web+landing, packs.json yenilendi.
- Bekleyen: ses (PC), DB yükleme, yayın günü oyun içeriği, deploy sırası, Secret key rotasyonu.
