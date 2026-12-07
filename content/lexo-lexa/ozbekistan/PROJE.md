# PROJE: Lexo & Lexa Özbekistan'da — İpeğin ve Yıldızların Yolu (Hikâye 5, S37–S45)

Bu dosya yeni sohbetlerde devam etmek için devir belgesidir. Yeni sohbete şunu yaz: "content/lexo-lexa/ozbekistan/PROJE.md dosyasını oku ve oradaki sıradaki adımdan devam et."

## 1. Durum (6 Aralık 2026)
- Repo: `C:\Users\ytt\OneDrive\Masaüstü\PROJELER\lexis\lexis` (GitHub `abtaylan/lexis`), klasör: `content/lexo-lexa/ozbekistan/`.
- HAZIR (commit 41c5ea5, pushlandı): `SERI_BELGESI.md`, `SEZON_PLANI.md` (9 sezon × 10 bölüm başlık/olay + Ek A Türk devletleri izleri), `DOGRULAMA_LISTESI.md`.
- HAZIR (6 Aralık 2026, gece, henüz commit edilmediyse commitlenecek): `season-37.txt/.tr.txt/.json/.tr.json` (S37 Taşkent tam), üretim betikleri (`build_tr.py`, `tr_check.py`, `ses_uret_ozbekistan.py`, `yukle_ozbekistan.py`, `oyun_icerik_ozbekistan.py`), `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md`, `URETIM_DURUMU.md`, karakter SVG'leri, kapak `web/public/book-covers/ozbekistan.svg`, backend `STORIES` (4. ve 5. hikâye), migration 140, Dijital Kitap vitrin kartı. Ayrıntı: URETIM_DURUMU.md.
- YOK: S45 metni; ses/video/oyun yazımı (zamanı gelince); Lexo & Lexa video ekranı/landing sekmeleri.
- Yazım kuralı değişti (Behçet, 6 Aralık 2026): Hikâye 5 metni (EN+TR) Hikâye 4 beklemeden yazılır; ses/video/oyun "zamanı gelince". S37E1, Balkan finali (S36E10) kesinleşince gerekirse uyarlanır. Canlıya çıkış: Hikâye 3, 4 ve 5 birlikte.

## 2. Özet
Mostar'daki Balkan finalinde (S36E10) Dede'den ipek sarılı bir paket gelir; içinde dördüncü defter *The Book of Silk and Stars*. Lexo ve Lexa Taşkent'ten başlayıp Fergana Vadisi, Semerkant, Buhara ve Hive'de ipeğin, kâğıdın, yıldızların ve bilginin izini sürer; final Hive/Harezm'de (algebra, algoritma, Harezmi). Çatı sembolleri: ipek (zanaat, sabır) ve yıldız (bilgi). Her sezonda en az bir ipek ve bir yıldız bölümü.

| Sezon | Durak | Seviye |
|---|---|---|
| S37 | Taşkent | A2 |
| S38 | Fergana Vadisi (Margilan, Rişton, Kokand) | A2+ |
| S39 | Semerkant I: Registan (+Afrasiyab) | B1 |
| S40 | Semerkant II: Uluğ Bey ve yıldızlar | B1+ |
| S41 | Semerkant III: Şahi Zinda ve kâğıt | B2 |
| S42 | Buhara I: Kalyan ve medreseler | B2+ |
| S43 | Buhara II: bilginler, çarşı, kale (+Rabat-ı Melik) | C1 |
| S44 | Hive I: İçan Kale | C1+ |
| S45 | Hive II ve Harezm: algebra, finale | C2 |
Küresel sezon numaraları: S37–S45; rozet `lexo_season_{n}`; backend `STORIES` 5. hikâye (`story: 4, key: 'ozbekistan', first_season: 37, seasons: 9`).

## 3. Kalıcı kurallar (özet; ayrıntı SERI_BELGESI.md)
- Peygamber ve kutsal şahsiyetler çizilmez; imam/âlim/evliya (İmam Buhari, Kusam bin Abbas dahil) çizilmez, anıları dıştan ve saygılı; Osman Mushafı yalnızca "çok eski bir kitap". Tarihî bilim insanları (Harezmi, Birûnî, İbn Sina, Uluğ Bey, Kâşî) çizilebilir, kısa ve saygılı.
- Savaş, işgal, şiddet, ölüm yok: Moğol akını, Timur seferleri, Uluğ Bey'in sonu, Sovyet dönemi, Kusam bin Abbas şehadet anlatısı, hanedan savaşları işlenmez. Timur ana karakter olmaz.
- Güncel siyaset, sınır, milliyet, Aral Gölü işlenmez. Köhne Ürgenç Türkmenistan'dadır: yalnızca "Harezm vahası".
- Yaş 9+, ibadet ve kutsal konularda şaka yok, cami kuralı (başörtü, uzun giysi, ayakkabı, Zeytin dışarıda); türbe/medrese dıştan.
- Doğruluk: Kalyan Minaresi (1127), Magoki Attari, Rabat-ı Melik **Karahanlı**dır, Selçuklu değil; çerçeve "Karahanlı → Selçuklu üstünlüğü → Harezmşah". DOGRULAMA_LISTESI.md'deki "doğrulanacak" her madde yazımdan önce web'den kontrol edilir.
- Her bölüm: 5 hedef kelime (≥2 kez), 2 quiz; kelime sayısı A2≈260 … C2≈560; 10 bölüm/sezon; kısaltma yok.

## 4. Onay bekleyen kararlar (Behçet) — SERI_BELGESI.md §9
Başlık ("Türkistan" adı?); rota (Termez, Şehrisebz, Nurata eklenecek mi, hangi sezon çıkar); Timur/Gur-i Emir yalnızca bilim-mimari; İmam Buhari külliyesi dıştan; Osman Mushafı geçsin mi; Aral Gölü hiç işlenmesin; S45'in bir sonraki hikâyeye kapı açıp açmayacağı. Alınamazsa "önerilen" seçenekler geçerlidir; not düş.

## 5. Üretim hattı (Endülüs kalıbı)
Referans: `content/lexo-lexa/endulus/`, `kutsal-yolculuk/`, `kitap/`.
1. `season-NN.txt` (EN) ve `season-NN.tr.txt` (TR, cümle hizalı). Format: `=== SxEy | Title | Level`, `@words`, `@text`, `@quiz`; başlık `# SEASON NN | Title | Level`.
2. EN json: `kitap/build_book.py` (bkz. `kitap/README_KITAP.md`).
3. TR: `build_tr.py` kopyala; `python build_tr.py 37 38 ...` → `season-NN.tr.json` (cümle sayısı eşleşmeli).
4. Oyun içeriği: `oyun_icerik_ozbekistan.py` (endulus kopyası; FIRST/LAST = 37/45), kuru çalışma varsayılan, `--yaz` yalnız yayın günü.
5. Ses/video: kutsal-yolculuk SES_VE_ALTYAZI_PLANI.md ve KARAKTER_TASARIM.md (EN George, TR Derya, videoda altyazı yok). Özbekistan için hafif yaz kıyafeti, doppi ve ikat ipek eşarp kurgusal hediye olabilir.
6. Backend/istemci: `cartoon.py::STORIES` 5. hikâye, `MAX_SEASON=45`; rozet migration `lexo_season_37..45` (Balkan migration'ından sonraki numara); Dijital Kitap "Hikaye5", kapak ipek+yıldız.
7. Yayın: Hikâye 3–5 birlikte; OTA staging → test → `eas-promote-production.yml`; Railway ve Vercel deploy.

## 6. Sıradaki adımlar
1. S45 Hive II ve Harezm (C2, final: Harezmli bilgin/algebra-algoritma, Biruni, Pahlavan Mahmud türbesi dıştan, Dede ve dört defter) yaz; önce olguları doğrula (Harezmi, algebra/algoritma kökeni, Biruni). Aynı döngü: `season-45.txt`, `season-45.tr.txt`, `python ..\kitap\build_book.py season-45.txt`, `python tr_check.py 45`, `python build_tr.py 45`. S44 tamam (EN+TR+json, 0 uyarı): Hive, Shavkat ve Gulnora; sayfa "Gizli bir sütun da çatıyı taşır."; ipucu: adı her bilgisayarın tanıdığı kelimenin içinde saklı bilgin (Harezmi).
2. Her sezondan önce DOGRULAMA_LISTESI.md'deki ilgili "doğrulanacak" maddeleri web'den kontrol et ve kaydet (S37 için yapıldı).
3. Her sezonda karakter SVG'lerine yeni yerel dostları ekle (`gorseller/karakterler_uret.py`), kelime tekrarı uyarısı 0 olana kadar düzelt, hassasiyet listesini (SERI_BELGESI §8) işaretle.
4. Balkan S36E10 yazılınca S37E1 geçişini eşle; Behçet kararları (§4) önerilenlerle sürer.
5. Zamanı gelince: ses, yükleme, oyun, video, okuyucu sahneleri (URETIM_DURUMU.md).

**S37 notları:** E7 başlığı planda "The School with Blue Doors" idi; kapı rengi doğrulanamadığı için "The Big Old School" oldu. Metro bölümü Kosmonavtlar istasyonunda (yıldız teması). Doppi: dört köşeli nakışlı takke, hediye olarak E2'de; Zeytin'e küçüğü E10'da. E9'da yalnızca "çok eski bir kitap" dili.

## 7. Çalışma notları
- Behçet Türkçe konuşur; tam dosya yolları, PowerShell git komutları; onay sormadan ilerle; yeni büyük iş yeni sohbette.
- Endülüs ve Balkan yazımı ayrı sohbetlerde; aynı dosyalara dokunma.
- Son commit: bkz. `git log -- content/lexo-lexa/ozbekistan`.

**S38 notları:** Fergana: E1 tren/tünel, E2 ipek böceği (Zulfiya, Margilan), E3 atölye (kozayı kaynatma, bitkisel boya, tezgâh), E4 ikat (önce boya sonra dokuma), E5 Rişton kili/çömlekçi çarkı/fırın (Anvar), E6 mavi sırlı tabak (ishkor = yabani bitki külü; marka adı yok), E7 Kokand Cami (Cuma) Camii: ahşap sütunlar, cami kuralı, E8 Hudayar Han Sarayı (yedi avlu, 100+ oda, bugün müze; taht orada olmadığı için işlenmedi), E9 pilav (aile içi "en yaşlı başlar" kuralı yalnızca bu aile için), E10 sayfa "Sabır, bir ipliği kumaş yapar" + ipucu: mavi çini + yıldızlara bakan kubbe (Semerkant). Yerel dostlar Zulfiya ve Anvar karakter listesine eklendi.

**S39 notları:** Semerkant I Registan (B1). Yerel dostlar Bahodir (çinici) ve Madina (kızı). E2 "Registan = kum yeri" yaygın köken bilgisi (ayrıca doğrulanmadı), E5 Şir-Dor portalındaki çizgili "aslanlar" (kaynaklarda kaplan/aslan ayrımı tartışmalı; metin "kimse bilmiyor" diyor), E6 Tilla-Kari hem medrese hem cami (cami kuralı uygulandı), E7 çarşıya özel isim verilmedi (Siyob adı doğrulanmadı), E8 yankı kısmı kurgusal (gerçek iddia değil, "çocuklar söyler"), E9 çini bulmacası (sekiz uç = 45°), E10 sayfa "Güzellik, bilginin kapısıdır" + ipucu: yıldızlar için yapılmış ev (Uluğ Bey Rasathanesi; büyük kısmı yer altında).

**S40 notları:** Semerkant II Rasathane (B1+). Yerel dost Kamola (astronomi öğretmeni). E1 rasathane 1420'ler, 1908'de Vyatkin buldu, yalnızca yeraltı hendeği kaldı; E2 Uluğ Bey valiydi, "yaklaşık altmış âlim" (kaynaklarda 60–70 aralığı), E3 yıl uzunluğu ~25 sn hata, E4 eğri yarıçapı ~40 m (tarihçiler "inanıyor" diye yumuşatıldı), E5 1018 yıldız, E6 Ay'daki Ulugh Beg krateri, E7 takvim (dini takvim şakası yok), E8 Zeytin kaybolur, Kutup Yıldızı rehber, E9 el-Kâşî 1424'te pi (16 ondalık), E10 sayfa "Bakmak ve yazmak, bilmenin yarısıdır" + ipucu: dut ağacından sayfa yapan usta.

**S41 notları:** Semerkant III Kâğıt Atölyesi (B2). Yerel dostlar Jasur (kâğıt ustası) ve kızı Sevara; yan karakter Usta Hamid (çini onarımcısı). E1 dut kabuğu (Konigil Meros kâğıt atölyesi esinli, kurgusal usta), E2 kâğıdın batıya yolculuğu ("iyi bilinen hikâye", savaş anlatılmadı, tarihçiler anlaşamıyor diye hedge), E3 su çarkı ve çekiç, E4 kamış kalem/mürekkep/hat, E5 Bibi Hanım Camii (1399–1404, 1897 depremi, restorasyon; cami kuralı; kraliçe hikâyesi "kimse doğrusunu söyleyemez"), E6 Şah-ı Zinde (yalnızca dıştan, saygılı; Kusam bin Abbas hikâyesi ANLATILMADI; ~kırk basamak), E7 çini katmanları/sır/kitabe, E8 restorasyon dürüstlüğü, E9 ciltleme, E10 sayfa "Bir sayfa bin kez yolculuk edebilir" + ipucu: büyük kule ve kubbeler denizi (Buhara; Sevara adını söyler).

**S42 notları:** Buhara I "Herkesin Gördüğü Kule" (B2+). Yerel dostlar Usta Kerim (şapka/takke ustası) ve torunu Zarina; yan karakterler Bakhtiyor (kuzen, kervan kampı) ve hancı. E1 kubbeler şehri, E2 Kalyan Minaresi (1127, ~46 m, 14 tuğla bandı; içeri girilmez), E3 Kalyan Camii (cami kuralı), E4 Mir-i Arab Medresesi (yalnızca dıştan), E5 takke işleme, E6 tokiler (Zargaron kuyumcular, doğal havalandırma), E7 Chor Minor (1807; dört kule teorileri "kimse bilmiyor"), E8 deve (hörgüç yağ deposu), E9 kervansaray ve hikâye gecesi, E10 sayfa "Yüksekte durmak uzağı görmektir" + ipucu: havuz, çay, bilge (Buhara II). Ezanın yalnızca sesi anılır.

**S43 notları:** Buhara II "Şifacıların Şehri" (C1). Yerel dostlar eczacı Nodira ve çırağı Farrukh (Zarina, Usta Kerim S42'den); yan karakter kitapçı Anvar (kurgusal). E1 Lab-i Hauz (~1620, Nasreddin heykeli), E2 İbn Sina (~980 civarı doğumlu; kütüphane hikâyesi "ünlü hikâye, her ayrıntı doğru mu kim bilir" diye hedge; kısa ve saygılı), E3 Şifa Kitabı ve Tıbbın Kanunu (Latinceye çeviri, ders kitabı), E4 eczane kavanozları (doz/etiket güvenliği: "doktora git, eczacıya sor"), E5 Ark (tepe 16–20 m, katman katman; savaş/bombalama anlatılmadı), E6 Samani Türbesi (yalnızca dıştan; "kumun altında kaldı" hikâyesi hedge), E7 Magoki Attari (inanç katmanları nötr dille; halı müzesi), E8 kitap çarşısı, E9 gece bahçesi, E10 sayfa "Bilgi, şifa verdiğinde bilgelik olur." + ipucu: kil duvarlı, yüz ahşap sütunlu şehir (Hive).
