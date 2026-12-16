# Hikâye 13 — Seri Belgesi (Anadolu'da: Yurdun Yolu)

## 1. Kimlik
- Slug `anadolu` · Hikâye no 13 · STORIES indeksi 12 · S109–S117 (90 bölüm) · rozet 🌾 · migration `161_lexo_story_badges_anadolu.sql`.
- Başlık TR: **Anadolu'da: Yurdun Yolu** · EN: **In Anatolia: The Road Home**.
- Defter: on üçüncü cilt *The Book of the Open Door* (akşam göğü rengi kapak, altın şerit, kapıda anahtar ve buğday başağı). Hikâye 12 S108E10'un son sahnesinde Lexa bu defteri çıkarır ("From the coast to Anatolia, a new notebook").
- Halka kapanışı: S117 İstanbul, Hikâye 2'nin ilk şehri. Son bölümde Dede'nin sayfaları tamamlanır.

## 2. Amaç ve ana tema
Hizmet, adalet ve vakıf kültürü: çivisiz cami ve ahşap ustalığı, Amasya'da müzikle şifa, Divriği darüşşifası, kervansaraylar, Ahlat ve Malazgirt (yalnız dua ve hazırlık), Söğüt, İznik medresesi, Bursa külliyesi ve imareti, Manisa şehzade eğitimi ve Mesir macunu şenliği, Edirne Selimiye ve şifahane. Her bölümde 5 İngilizce kelime.

## 3. Değişmez kurallar (Hikâye 2–12 ile aynı)
1. Peygamber ve kutsal şahsiyet çizilmez, konuşturulmaz; siluet/gölge/ses de yok.
2. Tarihî kişiler (Mimar Sinan, Alparslan, Ertuğrul, Osman, Orhan, Şeyh Edebali, Emir Sultan, Hafsa Sultan, Gevher Nesibe vb.) **figür olarak konuşmaz, yürümez, sakallı tasvir edilmez**; yalnız ses, ışık, kitap, mektup, defter, kalem tutan el, bina/türbe (dıştan). Veli/âlim: yalnız ses ve ışık. Her sezon sonu `beard|sakal|walked|yürü` + kişi adı taraması.
3. Savaş, şiddet, siyaset, sınır, mezhep ve etnik köken yok. **S113: yalnız dua, hazırlık, sonrası ve barış; savaş anlatılmaz.** Malazgirt'te çatışma, ölü sayısı, taraf adı geçmez.
4. Cami kuralı: Lexa turkuaz başörtüsü, Lexo uzun sade giysi, ayakkabı çıkarılır, Zeytin kapıda bekler; ibadet salonu içi çizilmez; medrese/türbe dıştan.
5. Yer adları Türkçe; hayvana, yoksula, yolcuya, misafire merhamet; 9+ yaş; ilaç/doz yok, alkol yok.
6. Rivayet ve doğrulanamayan ayrıntılar hedge'li ("people say", "a guide told them"): Osman Bey'in rüyası, Mesir macunu efsanesi, Bimarhane müzik tedavisi.
7. Kaynaklardan alıntı yok; metin tamamen orijinal.

## 4. Seviye merdiveni
Taslak sezon çiftleri (A2, A2, B1, B1, B2, B2, C1, C1, C2) ile uyumlu rehber merdiveni: S109 A2 (≈260), S110 A2+ (≈300), S111 B1 (≈360), S112 B1+ (≈420), S113 B2 (≈470), S114 B2+ (≈500), S115 C1 (≈530), S116 C1+ (≈545), S117 C2 (≈560). Her bölümde 5 hedef kelime, her biri ≥2 kez (taslakta 3'lü kullan).

## 5. Köprüler
- **Giriş:** Hikâye 12 S108E10 (Sinop kıyısı, on ikinci cilt kapanır, on üçüncü defter çıkar) → S109E1 Sinop Rıhtımı'nda defterin ilk sayfası açılır. Taslakta başlangıç noktası Sinop; uyumlu, çelişki yok.
- **Çıkış:** Final, kapalı kapı yok; Dede'nin sayfaları tamamlanır, defterler masada toplanır.
- **İçeri bağlar:** S113E10 "Konya'dan Gelen Mektup" → Hikâye 2; S117E4 "Balkanlar'a Açılan Kapı" → Hikâye 4; S117E7 İstanbul → Hikâye 2'nin ilk şehri.

## 6. Yerel dostlar (kurgusal)
- S109 Sinop–Kastamonu: **Efe** (balıkçı çocuk), **Kayıkçı Dede Rıfat**, **Teyze Nazlı** (komşu), **Usta Halim** (ahşap ustası), **Çırak Kenan**.
- Taslakta verilenler: **Efe** (Sinoplu balıkçı çocuk, S109–S117'de uğurlayan/karşılayan dost), **Selma** (Kayserili kervansaray bekçisinin kızı, S112). **Selma adı Balkanlar'da da geçiyor: farklı karakter, soyadı/ev ile ayrılır (Kayserili Selma).**
- Diğer sezonların dostları sezon başında SEZON_PLANI'na yazılır ve `git grep -w` ile taranır.

## 7. Açık kararlar (Behçet)
1. Hikâye 13 başlığı (TR/EN) ve rozet 🌾.
2. S113'te Alparslan yalnız dua ve hazırlık içinde anılır (ses/mektup/ışık), Malazgirt adı sadece yer adı olarak.
3. Bimarhane tarih kontrolü: müzik ve su sesiyle tedavi anlatımı "people say" ile hedge'lenir.
4. `pack-titles.json` `upcoming` sayısı (Behçet'e sorulur).
