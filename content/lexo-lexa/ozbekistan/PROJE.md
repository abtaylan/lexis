# PROJE: Lexo & Lexa Özbekistan'da — İpeğin ve Yıldızların Yolu (Hikâye 5, S37–S45)

Bu dosya yeni sohbetlerde devam etmek için devir belgesidir. Yeni sohbete şunu yaz: "content/lexo-lexa/ozbekistan/PROJE.md dosyasını oku ve oradaki sıradaki adımdan devam et."

## 1. Durum (6 Aralık 2026)
- Repo: `C:\Users\ytt\OneDrive\Masaüstü\PROJELER\lexis\lexis` (GitHub `abtaylan/lexis`), klasör: `content/lexo-lexa/ozbekistan/`.
- HAZIR (commit 41c5ea5, pushlandı): `SERI_BELGESI.md`, `SEZON_PLANI.md` (9 sezon × 10 bölüm başlık/olay + Ek A Türk devletleri izleri), `DOGRULAMA_LISTESI.md`.
- YOK: hiçbir `season-NN.txt` / `.tr.txt` yazılmadı; backend/mobil/web entegrasyonu yapılmadı.
- Hikâye 4 (Balkanlar) bitmeden Hikâye 5 yazımı başlamaz (S36E10 geçişi Balkan finaline bağlı). Canlıya çıkış: Hikâye 3, 4 ve 5 birlikte, hepsi bitince.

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
**Güncelleme (6 Aralık 2026, gece):** S37 Taşkent kaynak kontrolü yapıldı → `DOGRULAMA_LISTESI.md` sonundaki "S37 Taşkent — kaynak kontrolü" bölümü (ekmek, Çorsu, metro, Kükeldaş, Hazreti İmam). Yazım hâlâ BEKLİYOR: Hikâye 4'ten yalnızca `balkanlar/season-28.txt` var; S36E10 yazılmadan S37 başlamaz. Kalan: "doppi" doğrulaması. §4 kararları için önerilen seçenekler geçerli (Behçet itiraz etmedi).

1. Hikâye 4 finali netleşince S36E10 (paket) metnini S37E1 ile eşle.
2. Karar maddelerini netleştir (§4).
3. S37 Taşkent için kaynak kontrolü (Kükeldaş, Hazreti İmam külliyesi, metro, Çorsu) ve yerel kelime doğrulaması ("non", "doppi" vb.).
4. S37'yi yaz (10 bölüm EN + TR, A2), sonra sırayla S38…S45; her sezondan sonra hizalama/kelime kontrolü ve git komutları.
5. Hassasiyet kontrol listesi (SERI_BELGESI.md §8) her sezonda işaretlenir.

## 7. Çalışma notları
- Behçet Türkçe konuşur; tam dosya yolları, PowerShell git komutları; onay sormadan ilerle; yeni büyük iş yeni sohbette.
- Endülüs ve Balkan yazımı ayrı sohbetlerde; aynı dosyalara dokunma.
- Son commit: 41c5ea5.
