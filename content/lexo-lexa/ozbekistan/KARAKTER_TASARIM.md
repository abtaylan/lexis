# Özbekistan — Karakter, Kıyafet ve Mekân Tasarımı (S37–S45)

Temel kural: Hikâye 2'nin `kutsal-yolculuk/KARAKTER_TASARIM.md` ve Endülüs'ün `KARAKTER_TASARIM.md` dosyaları geçerlidir (maskot yapısı, renk kimliği, cami kuralı, Zeytin). Burada yalnızca Özbekistan'a özel olanlar yazılıdır.

## 1. Lexo ve Lexa kıyafeti
- Temel: yolculuk kıyafeti (sırt çantası, Lexo'da teleskop, ortak defter kılıfı). Defter bu seride **koyu mavi kapaklı dördüncü defter**, kapakta küçük yıldızlar ve "The Book of Silk and Stars"; ipek kumaşa sarılı gelir.
- Sıcak iklim (yaz): hafif, açık renkli giysi; Lexo mor, Lexa turkuaz kimliğini korur. S37E2'den itibaren ikisinin de **doppi** (dört köşeli nakışlı takke, koyu mavi, beyaz desen) hediyesi var; Zeytin'e çok küçük bir doppi S37E10'da verilir.

| Sezon | Lexo | Lexa |
|---|---|---|
| S37 Taşkent | Hafif gömlek, doppi; cami/külliyede uzun pantolon ve sade gömlek | Hafif elbise/gömlek, doppi; külliyede turkuaz eşarp |
| S38 Fergana Vadisi | Hasır şapka | Hasır şapka, ipek eşarp (hediye) |
| S39–S41 Semerkant | Açık renk gömlek, güneş şapkası | Güneş şapkası, hafif şal |
| S42–S43 Buhara | Hafif ceket (akşam) | Hafif şal |
| S44–S45 Hive | Hafif giysi, güneş şapkası | Turkuaz eşarp, güneş şapkası |

## 2. Cami ve kutsal mekân (tüm seri)
- Lexa girerken hafif başörtüsü (turkuaz); Lexo uzun sade giysi; ayakkabılar çıkarılır; Zeytin kapıda bekler (espri anı, saygısızlık değil). Medrese ve türbeler dıştan ve sakin; namaz salonu içi çizilmez.
- Osman Mushafı ve kutsal emanet iddiaları metne girmez; yalnızca "çok eski bir kitap ve onu koruyan insanlar" (S37E9). İmam/âlim/evliya çizilmez.

## 3. Yerel dostlar
- Üslup: Hikâye 2 ile aynı (basit, canlı renkli, kalın çizgili; gerçekçi yüz yok). Kart üretimi: `python gorseller/karakterler_uret.py` → `gorseller/karakterler/*.svg` + `karakterler.html` (PNG için `pip install playwright`). Yeni sezon yazıldıkça karakter listesi `C = [...]` dizisine eklenir.
- Hazır (S37): Dede, Fırıncı Rustam, kızı Dilnoza (ikisi de doppi), Kitap bekçisi (S37E9; adı yok). Taslak: SEZON_PLANI.md'deki diğer yerel dostlar sezon yazılırken eklenir.
- Tarihî kişiler (Harezmi, Birûnî, İbn Sina, Uluğ Bey, Kâşî vb.) çizilebilir ama kısa ve saygılı karşılaşmalarda.

## 4. Mekân paleti (şehre göre)
Taşkent kum rengi tuğla, çarşı kubbesinin turkuazı, yıldızlı metro parlaklığı · Fergana yeşil vadi, ipek kırmızı-mavi, seramik mavisi · Semerkant turkuaz-mavi çini ve altın · Buhara kum-kahve tuğla, gökyüzü mavisi, minare · Hive çamur-sarı sur, mavi çini, ahşap sütun · Harezm gece gökyüzü ve altın.
Her şehir için 3 ana arka plan: sokak/çarşı, simge yapı, doğa/gece.

## 5. İkon seti (uygulama)
Lexo-Yolcu, Lexa-Yolcu, Zeytin, koyu mavi defter (kapalı/açık), ipek iplik, sezon başına tamamlanmış sayfa. Kapak: `web/public/book-covers/ozbekistan.svg` (ipek ve yıldız; geçici tasarım).
