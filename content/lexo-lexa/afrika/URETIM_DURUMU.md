# Afrika (Hikâye 9) — Üretim Durumu (15 Aralık 2026)

| Parça | Durum |
|---|---|
| Belgeler (Aşama A) | yazıldı |
| Betikler (ses, yükleme, oyun) | hazır, S73–S81'e uyarlandı (Deniz'den sed ile; aranmış sabit sezon kalmadı) |
| Metin EN + TR | **S73–S81 tamam, Hikâye 9 metni bitti** (S81 EN 6758 kelime, build uyarısı 0, build_tr + tr_check TAMAM) |
| EN ses / DB / rozet | bekliyor |
| Kod entegrasyonu (backend `STORIES` story 8, web/mobil `STORY_COUNT=9`, bookApi/books, landing şerit + `/cocuk` kartı `soon`, 13 dilde `story9` ve `afrika`) | yapıldı; tsc landing/web/mobil temiz, `py_compile` temiz; migration 155 dosyası yazıldı, **uygulanmadı** |
| `.gitignore` (afrika/audio, audio_dry) | eklendi |
| Kapak (`web/public/book-covers/afrika.svg`) + 30 karakter kartı (`gorseller/karakterler/*.svg`, `karakterler.html`) | yazıldı (15 Aralık 2026), gözle kontrol edildi |
| Sticker & Atölye 7 ürün (web + landing), `pack-titles.json` (afrika satırı zaten vardı) | üretildi, gözle kontrol edildi (15 Aralık 2026); `uret.py`/`icons.py` AFRIKA girişleri eklendi; manifest güncellendi |

## Açık maddeler
1. DOGRULAMA_LISTESI.md içindeki "bekliyor" maddeleri; S73E3 (safari), S74E2 ve S74E4 doğrulandı.
2. SERI_BELGESI §9 kararları.
3. Köprü: S73E1 Hikâye 8'in son sahnesinden devam eder (Malindi rıhtımı, Tarık ve Mei gemiyi onarır). Hikâye 8 S72E10'da Tarık, Mei ve Amani rıhtımdaydı; Mei'nin kâsesine değinildi.
4. Juma adı: Hikâye 8'deki yaşlı balıkçı Mzee Juma ile aynı aile (torun) olarak yazıldı.
5. Supabase Secret key sohbete yapıştırılırsa yenile.

## S73 (Swahili Kıyısı, A2)
- EN 2540 kelime, 0 uyarı; TR build_tr + tr_check TAMAM.
- Tarihî kişi yok; yalnız kurgusal dostlar (Juma, Mzee Juma, Bibi Mwanaidi, Mwalimu Rajab, Mama Rehema). Taramada yalnız "walked/yürüdü" kurgusal çocuklar için.
- Safari kelimesi "people say … Arabic safar" kalıbıyla yazıldı (kaynaklar DOGRULAMA #1).
- S73E4'te "sugar" Arapça kökenli bilgisi "Dede says" ile anlatı kipinde verildi.

## S74 (Kilwa, Armağanlar Adası, A2+)
- 10 bölüm, EN ~310 kelime/bölüm; build uyarısı 0; tr_check TAMAM.
- Arkadaşlar: Juma, Bibi Zawadi (altın tartıcı), Mzee Omari (fener bekçisi), hikâye anlatıcı. Sultan figürsüz (yalnızca anlatıcının sesi); cami yalnızca dıştan/avlu, Zeytin gölgede bekler.
- Kilwa Büyük Camii, İbn Battuta 1331 ziyareti ve Armağanların Babası: doğrulandı (DOGRULAMA #5, #6).
- Köprü: S74E10 → Zanzibar rüzgârı, S75 Zanzibar'a açılır.

## S75 (Zanzibar, Taş Şehir, B1)
- Dostlar: Rashidi (Juma'nın kuzeni), Bwana Hamza, Mama Zuhura, Bi Neema, Mzee Baraka, Amina. Köle ticareti konusu hiç geçmez. Cami yok.
- Köprü: S75E10 → Kızıldeniz'e, S76 Sevâkin; Juma S76 sonunda kıyıda kalır.

## S76 (Kızıldeniz ve Harar, B1+)
- Dostlar: Memur Hilal (yalnız ses), Salim (dalgıç), Abdi ve ailesi, Hassan (kervan başı), Nasra, Hacca Meryem. Rota: Sevâkin → Zeyla → Harar → kıyıya kervan → Sevâkin'de hac kervanı.
- Juma E10'da Sevâkin'de dhow ile kalır (vedalaştı; ip kangalı hediye). Kuralı: Harar mescitlerinde iç mekân yok, Zeytin gölgede bekler, mescit sayısı verilmez.
- Köprü: S77 Sahra kervanı, Hacca Meryem'in kervanı batıya ve çöle gider.

## S77 (Sahra Kervanı, B2)
- Dostlar: Amastan (Tuareg rehber, çivit mavisi, peçe), Takama (deve bakıcısı), Elhadj Boubé (Agadez minare bekçisi), vaha nine, feribotçu. Hacca Meryem ve deve Sabr devam eder.
- Rota: tuz madeni → kervan düzeni → yıldız haritası → kum fırtınası → vaha → Agadez → tuz-darı takası → Nijer kıyısı (Amastan ve Takama vedalaşır; Lexa'nın bileğine çivit şerit).
- Minare camiye girilmez, Zeytin kapı gölgesinde bekler. Tuz-altın hikâyesi hedge'li.
- Köprü: S78 Gao, Nijer boyunca.

## S78 (Gao: Hac Dönüşü, B2+)
- Dostlar: Hacı Salif (hacdan dönen ev sahibi), Fati (pazar ölçü bekçisi), Boubacar (kano dümencisi), Hoca Salma (okuma halkası), çoban kız. Hacca Meryem ve Sabr devam eder.
- Askia yalnız anlatı, mektup ve türbe olarak anılır; yüzü hiç anlatılmaz. Türbe avlusunda ibadet odalarına girilmez, Zeytin gölgede bekler. Tarih "people say" ile hedge'li. Köle ticareti geçmez.
- E4: Lexo Juma'nın ip kangalını saklar, bileğine Suakin'e mektup düğümü atar. E10: Fati Lexa'ya küçük pirinç ağırlık, Boubacar Lexo'ya kürek, Hoca Salma levha verir.
- Köprü: S79 Djenné (sel öncesi varış). TR notu: tr_check her `. ` / `."` sonunu sayar; "..." dedi. kalıbı yerine "dedi ki: ..." kullan.

## S79 (Djenné: Çamur Camii, C1)
- Dostlar: Usta Barey (yapı ustası), Oumar (çamur taşıyan oğlan), Nene Kadidia (hikâye anlatıcı), çömlekçi. Hacca Meryem devam eder.
- Büyük Cami yalnız dıştan; çocuklar dışarıda, Zeytin gölgede. Ezan dışarıdan dinlenir. Büyü/kurban/güvenlik konuları geçmez; efsane "ilk duvar" olarak yumuşatıldı ve hedge'li.
- E4: çamur şenliği (Lexa kayıp oturur). E7: sel öncesi set onarımı, barınak/dayanışma. E10: Barey herkese şenlik duvarından kuru kil parçası verir; develer yüksek yoldan (Sabr), hacılar tekneyle Timbuktu'ya.
- Köprü: S80 Timbuktu kapısında develer ve tekne buluşur.

## S80 (Timbuktu: Kitaplar Şehri, C1+)
- Dostlar: Muhtar (sandık bekçisi, mavi kapılı ev), Hoca Idrissa (ders halkası, Sankore dış avlusu), Madam Fatouma (kütüphane bekçisi), Aisha (kurgusal yazıcı kız, çırak; S81'e katılır), Sidi Alpha (amca, mürekkep ustası). Hacca Meryem devam eder.
- Ahmed Baba yalnız ad/söz/kitap olarak anılır ("people say"; çizilmez). Cami yalnız dıştan, çocuklar avluda, Zeytin gölgede. Kitap gömme "ağızdan ağıza hikâye", tarih/olay/çatışma yok; yalnız kuraklık ve nem. Tıp/doz içeriği yok (risale dilbilgisi).
- E3: Muhtar Lexa'ya misafir odasındaki defter sandığının anahtarını verir. E10: söylenti (güneyde büyük hac kervanı), Aisha kervana davet edilir; Lexa "Yarın yola çıkıyoruz" yazar.
- Köprü: S81 Mali — kervan, Aisha, Niani'den Kahire'ye.

## S81 (Mali: Altın Kervan, C2)
- Dostlar: Seydou (kervan bölüm lideri, Lexa'ya beyaz çizgili gri çöl çakılı verir), Mariam (aşçı), Kamil (Kahire müstensihi, Aisha'nın ikinci hocası). Hacca Meryem, Aisha, Sabr, Zeytin devam eder.
- Mansa Musa figür değil: yalnız tellal sesi, altın torbaları ve kervan. Rakamlar hedge'li ("people say"); kölelik/savaş/siyaset yok.
- E6: Kahire'ye varış (piramitler uzaktan). E8: hediye kitaplar, Kamil Aisha'ya şiir cildi adar. E10: Lexa "Altın Yol Kitabı burada bitiyor" yazar; hacı topluluğu kutsal şehirlere yola çıkar.
- Köprü: Hikâye 10 (kutsal şehirler yolu).

## Bitirme denetimi (15 Aralık 2026)
- 9 sezonda build uyarısı 0, `tr_check` TAMAM (S73–S81). `py_compile cartoon.py` temiz. `STORY_COUNT=9` web ve mobilde; kalan `length: 5` / `[0,1,2,3,4]` kalıpları ilgisiz (yıldız/ilerleme çubuğu).
- Landing'de Afrika `soon` (doğru: ses + DB + yayın günü gelene kadar). Kapak, 30 karakter kartı, 7 sticker ürünü hazır.
- Açık: EN ses (`ses_uret_afrika.py`, Behçet'in PC'si, 90 mp3), DB yükleme (`yukle_afrika.py`), migration 155 (uygulanmadı), oyun içeriği (yayın günü), deploy (web + landing), mobil sürüm, anahtar yenileme, `pack-titles.json` `upcoming` sayısı, SERI_BELGESI §8/§9 kararları.
