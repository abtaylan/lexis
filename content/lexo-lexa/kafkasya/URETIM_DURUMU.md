# Kafkasya (Hikâye 12) — Üretim Durumu (16 Aralık 2026)

| Parça | Durum |
|---|---|
| Belgeler (Aşama A) | yazıldı (PROJE, SERI_BELGESI, SEZON_PLANI, DOGRULAMA_LISTESI, KARAKTER_TASARIM, SES_VE_ALTYAZI_PLANI, KAPSAM_SUREC, TASLAK_ORIJINAL) |
| Betikler (build_tr, tr_check, ses_uret_kafkasya, yukle_kafkasya, oyun_icerik_kafkasya) | hazır, S100–S108'e uyarlandı (Bağdat'tan); ses betiğinde 100+ sayı yazımı düzeltildi |
| Metin EN + TR | **S100 tamam**; S101–S108 bekliyor |
| EN ses / DB / rozet | bekliyor |
| Kod entegrasyonu | bekliyor |
| Kapak + karakter kartları | bekliyor |
| Sticker & Atölye 7 ürün | bekliyor (ZORUNLU) |

## Açık maddeler
1. SERI_BELGESI §8 kararları (özellikle S99E10 ↔ S100E1 köprüsü, Gence kapıları, Yangın Kulesi, Dede'nin Anahtarı).
2. DOGRULAMA_LISTESI "bekliyor" maddeleri.
3. Supabase Secret key sohbete yapıştırılırsa yenile.

## S100 (Gence: Nizami'nin Bahçesi, A2)
- 10 bölüm, EN 2492 kelime (ort. ≈249); build uyarısı 0; build_tr + tr_check TAMAM; figürsüz tarama temiz.
- Dostlar: Gunel (nar satıcısı kız) ve annesi, Ammo Sabir (bahçıvan), Teyze Aysel (çay bahçesi, misafir kapısı), Nigar (halıcı). Adlar önceki hikâyelerle çakışmıyor.
- Köprü: S100E1 kervan vadide yol ayrımına gelir, kuzeye döner; Dede'nin mektubu defterin ilk sayfasında ("Önce kuzeye git, bahçeler ve şairler diyarını bul"). Shirin ve Davood Tebriz'de anılır. (S99E10 kervan batıya gidiyordu; bu çelişki yol ayrımıyla çözüldü, SERI_BELGESI §5.)
- Aras köprüsü adsız, yaş hedge'li ("rehberler anlaşamaz"), sınır/devlet yok. Gence'nin kapıları: savaş hikâyesi anlatılmadı, yalnız kervan kapısı ve çan (§8.3). Nizami yalnız "people say", anıt ve kitap; masal kendi masalımız ("in the style of"), şiir metni yok.
- E1, E3 ve E5 ≈230 kelime (hedef ≈260'ın biraz altı); istenirse bir paragraf eklenebilir.
- Commit YOK, hikâye sonunda tek seferde.

## S101 (Şeki: İpek Yolu, A2+)
- 10 bölüm, EN 3150 kelime (ort. ≈315); build uyarısı 0; build_tr + tr_check TAMAM; figürsüz tarama temiz.
- Dostlar: Elnur (ipek böceği çocuğu) ve ailesi, Teyze Gül (komşu), Teyze Fidan (baklava), Usta Tural (şebeke), Ammo Aslan (kervansaray bekçisi). Adlar çakışmıyor.
- Sarayın yaşı ve şebeke parça sayısı hedge'li; saray resimlerindeki av/savaş sahneleri anlatılmadı. Yolcunun üç hakkı (E9) ve komşuluk/yoksula pay vurgusu işlendi.
- Köprü: E10'da Elnur ham ipekle Bakü'ye gelir; S102 Bakü'de başlar.
- Commit YOK, hikâye sonunda tek seferde.

## S102 (Bakü: Şirvanşahlar Sarayı, B1)
- 10 bölüm, EN 3760 kelime (ort. ≈376); build uyarısı 0; build_tr + tr_check TAMAM; figürsüz tarama temiz.
- Dostlar: Murad (şehir rehberi çocuk, pusula), Teyze Sevil (hamam), Kaptan Rafik (balıkçı), Elnur (E1–E10, dönüş). Adlar çakışmıyor.
- E7 başlığı yumuşatıldı: Eski Ateş Avlusu (Ateşgah adı geçmez, dıştan). E6'da küçük balıklar suya bırakılır, avdan dula pay verilir (merhamet).
- Köprü: Murad pusulayı Lexa'ya emanet eder ('geri getireceğim' sözü, S108'de kullanılabilir), Dede'nin notu: kuzeye, sur halkı karşılayacak. S103 Derbent'te başlar.
- Commit YOK.

## S103 (Derbent: Hazar Kapısı, B1+)
- 10 bölüm, EN 4668 kelime (ort. ≈467); build uyarısı 0; build_tr + tr_check TAMAM.
- Dostlar: Dede Rasul (kapı bekçisi), Patimat (bağ kızı), Teyze Zarema (pilav), Ayshat (öğretmen). Adlar çakışmıyor (Khadija başka hikâyede, kullanılmadı).
- Üzüm yalnız yenir/kurutulur/suyu içilir (alkol yok). Mahalle, kasaba, misafirlik ve kapı bekçiliği teması. Sınır/devlet adı yok.
- Köprü: E10'da kervan bozkırdan İdil'e (Volga) gider, Bulgar'a feribotla geçilecek. Dede Rasul 'kapı içeriden açılır' der.
- Commit YOK.

## S104 (Bulgar: İbn Fadlan'ın Yolculuğu, B2)
- 10 bölüm, EN 4993 kelime (ort. ≈499, hedef ≈470'in üstünde); build uyarısı 0; build_tr + tr_check TAMAM.
- Dostlar: Bulat (kayıkçı çocuk, babası mavna sahibi), Alsu (kürk tüccarı kızı, yün çorap), Usta Rinat (yalnız anılır), Gabdel (ciltçi ve çadır kâhyası). Adlar çakışmıyor.
- İbn Fadlan yalnız defter kopyası olarak, Almış yalnız mektup ve mühür olarak; hanlık çadırı dıştan, han görünmez. Savaş, Hazar/siyaset, kale talebi, cenaze/kurban anlatılmadı. Sofrada ayran ve darı lapası, alkol yok.
- Köprü: E10'da Bulat'ın babasının mavnasıyla İdil'in bir koluna girilir; Kazan 'kitaplar kasabası'. Lexa Dede'ye mektup yazdı, Tebriz'e gidecek bir kurye bulunca verecek (S105+).
- Commit YOK.

## S105 (Kazan: Medreseler, B2+)
- 10 bölüm, EN 5666 kelime (ort. ≈567, hedef ≈500'ün üstünde); build uyarısı 0; build_tr + tr_check TAMAM; figür taraması temiz (yalnız çocuklar yürüyor).
- Dostlar: Gülsüm (öğretmen kızı, S106–S108'de devam), Ustaz Ildar (yalnız ses), Usta Marat (matbaacı), Teyze Zilya (nakışçı), Kerim (çan parlatan). Adlar çakışmıyor.
- Kul Şerif Camii yalnız avludan ve dıştan; yeniden inşa edilmiş cami olarak, kuşatma/savaş anlatılmadı, Söyembikâ efsanesi anlatılmadı. Tukay yalnız kitap ve ses; şiir metni yok, kendi sözleriyle özet. Çak-çak, semaver, alkol yok.
- Köprü: E10'da vapurdan inip Gülsüm'le doğuya, Başkurdistan eteklerine; Murad'ın pusulası anıldı.
- Commit YOK.

## S106 (Başkurdistan: Bal Ülkesi, C1)
- 10 bölüm, EN 5791 kelime (ort. ≈579, hedef ≈530); build uyarısı 0; build_tr + tr_check TAMAM.
- Dostlar: Dede Akhmet (arıcı), Aygul (torunu), İldus (amca, şenlik düzenleyicisi), gezgin anlatıcı (adsız), kervan lideri (adsız); Gülsüm devam eder. Adlar çakışmıyor.
- Yabani arıcılık yaşayan ağaç oyuğunda, "yarıdan fazlasını alma" kuralı. Kımız yalnız adıyla anıldı, ayran ikram edildi. At yarışında bahis yok, ödül battaniye ve bal. Destan: kurgusal sözlü masal, metin alıntısı yok. Yaralı tay bölümü (E9). Tarihî kişi yok.
- Köprü: E10'da İldus onları bozkır kenarındaki kervana teslim eder, kervan "çeşmeli sarayı olan yarımada"ya (Kırım) gider. Aygul'dan oyma kuş, Dede Akhmet'ten bal kavanozu (yarısı ilk ihtiyaç sahibine; S107–S108'de kullanılabilir).
- Commit YOK.

## S107 (Bahçesaray: Gaspıralı'nın Okulu, C1+)
- 10 bölüm, EN 5800 kelime (ort. ≈580, hedef ≈545); build uyarısı 0; build_tr + tr_check TAMAM.
- Dostlar: Edem (çocuk, S108'de uğurlar), büyükannesi (adsız), Hoca Server (yeni usul öğretmeni), Teyze Aliye (şekerci), Remzi (matbaa çırağı); Gülsüm devam eder. Adlar çakışmıyor.
- Gaspıralı yalnız gazete ve masasındaki lamba olarak (portre/ses/figür yok). Gözyaşı Çeşmesi hedge'li, hüzünlü hikâye anlatılmadı. Han Sarayı camisi yalnız dıştan. Düğünde alkol yok.
- Kefe yalnız liman olarak; köle pazarı, savaş, siyaset yok. E9: Lexa Dede Akhmet'in balının yarısını ihtiyaç sahibi küçük kıza verdi (yarısı kaldı).
- Köprü: E10'da Kefe limanında gemi iki gün sonra denizin güney kıyısına kalkacak; Edem rıhtımda (S108E1 uğurlama).
- Commit YOK.

## S108 — Karadeniz'i Geçerken (C2)
- EN+TR tamam, 10 bölüm, 5686 kelime, 0 uyarı, build_tr/tr_check TAMAM.
- Kefe → Sinop deniz yolu; kaptan Yılmaz, Cabbar, Sevda, Nazife; Edem rıhtımda; Gülsüm gemiyle döner.
- E7 Dede'nin Anahtarı (pirinç anahtar, yalnız el yazısı); E9 pusula kuryeyle Murad'a; E10 cilt kapanır, köprü cümlesi: "Kıyıdan Anadolu'ya, yeni bir defter".
- Şekil/sakal taraması temiz (sakal yalnız kurgusal denizcide). Metin aşaması bitti.
