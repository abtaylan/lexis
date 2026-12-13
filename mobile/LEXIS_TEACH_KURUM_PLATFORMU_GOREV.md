# Lexis Teach — Kurum / Öğretmen Platformu ve Ders Takip Entegrasyonu (görev dosyası)

Tarih: 12 Aralık 2026. Bu dosya yeni sohbette ele alınacak işin kaynağıdır. Önce analiz ve karar, sonra uygulama. İletişim Türkçe. Kod değişikliğinde tam dosya yolu + tam dosya içeriği ve PowerShell git komutları.

## Kullanıcının fikri (kendi sözleriyle özet)
1. Kurumlar için "Lexis Teach" adında ayrı bir platform yapılsın; öğretmen/kurum Lexis içinden ödev oluştursun, öğrencilere oradan verilsin.
2. Alternatif/ek: Behçet'in eşi için yaptığı **Ders Takip Sistemi** ile Lexis bağlansın; ödev Ders Takip üzerinden verilip Lexis'e atanabilsin.
3. Soru: Bu kapsamda Lexis'e yeni çok alan gelir mi, gelirse iyi olur mu?

## Ön değerlendirme (yeni sohbette doğrulanacak)
**Gelir, ve mantıklı bir yön.** Gerekçeler:
- Kurum anlaşmaları ve kurum kodu zaten karara bağlandı (8 Aralık premium genişleme planı). Ödev özelliği kurumun "neden Lexis?" sorusunun en güçlü cevabı olur: kurum sadece premium üyelik değil, **sınıf yönetimi + takip + rapor** alır.
- Öğrenci tarafında günlük kullanım ve tutunma artar (ödev = geri dönüş sebebi).
- Lexis'in mevcut içeriği (kelime, oyun, sınav, hikâye, Kelime Atölyesi, Müzikle Öğren, Telaffuz) ödeve çevrilebilir; yeni içerik üretmeden değer katar.

**Riskler / dikkat:**
- Tek geliştirici: kapsam büyürse mevcut uygulamanın cilası (çocuk modu, UI, geri butonu mimarisi) geri kalır. Önce küçük MVP.
- Çocuk ve öğrenci verisi: KVKK, veli onayı, öğretmenin hangi öğrenci verisini görebileceği; kurum hesabı ve veri sahipliği.
- Satış ve destek yükü: kurum müşterisi kurulum, eğitim, fatura, destek ister.
- Ayrı platform ayrı bakım yükü demektir; Lexis içinde "öğretmen modu" çoğu zaman daha ucuz başlangıç.

## Önerilen aşamalar (tartışılıp karara bağlanacak)
- **Aşama 0 — Keşif:** Mevcut kurum kodu, kullanıcı rolleri, veritabanı, panel ve Ders Takip uygulamasının yapısı incelenir.
- **Aşama 1 — MVP "Sınıf + Ödev":** Mevcut Lexis içinde öğretmen rolü. Sınıf kodu, öğrenci katılımı, ödev atama (kelime listesi / oyun / test / hikâye), teslim ve tamamlama durumu, basit rapor. Ayrı platform YOK.
- **Aşama 2 — Lexis Teach paneli:** Öğretmen/kurum için ayrı web paneli (sınıf yönetimi, toplu ödev, ilerleme raporu, dışa aktarma).
- **Aşama 3 — Ders Takip entegrasyonu:** Ders Takip → Lexis ödev atama (API/webhook), Lexis tamamlama durumu → Ders Takip'e geri akış. Tek yönlü başla, sonra çift yönlü.
- **Aşama 4 — Kurum özellikleri:** Toplu kullanıcı içe aktarma, kurum raporları, premium/kurum kodu ile bağlama, faturalama.

## Görevler (sırayla)

### Görev 1 — Mevcut durum envanteri (kod ve veri)
- Lexis'te kullanıcı rolleri, kurum kodu mekanizması (`premium_program`), abonelik ve admin panel yapısını çıkar.
- Ders Takip Sistemi: nerede, hangi teknoloji, veritabanı, kullanıcı modeli, API var mı, eşinin kullandığı gerçek akış ne. (Kod/dosya yolunu Behçet verecek.)
- Çıktı: kısa mimari özet + entegrasyona uygun noktalar.

### Görev 2 — Ürün tanımı ve karar tablosu
- Kimler kullanacak: öğretmen, öğrenci, veli, kurum yöneticisi. Her rolün yapabildiği ve göremediği şeyler.
- Ödev türleri: kelime listesi çalışma, oyun hedefi, test/sınav, hikâye okuma, telaffuz, Kelime Atölyesi tekrarı. Hangileri MVP'de?
- Ödev yaşam döngüsü: oluştur → ata → teslim süresi → otomatik tamamlanma (Lexis ölçer) → öğretmene rapor → hatırlatma bildirimi.
- Çocuk modu ile ilişkisi (çocuk öğrenci hesapları, yaş ve veli onayı).
- Premium/kurum kodu ile ilişkisi (öğretmen hesabı ücretli mi, öğrenciler kurum premium'una otomatik mi geçer).

### Görev 3 — Veri ve gizlilik tasarımı
- Tablolar: sınıf, üyelik, ödev, atama, ilerleme, rapor. Mevcut tablolarla ilişki.
- KVKK ve çocuk verisi: açık rıza, veri sahibi kim, silme, öğretmenin göreceği alanlar, kurum çıkınca veriye ne olur.
- Güvenlik: kurum bazlı izolasyon (RLS / yetkilendirme), davet ve sınıf kodu kötüye kullanımı.

### Görev 4 — Ders Takip entegrasyon tasarımı
- Seçenekler: (a) Lexis'in kendi ödev modülü, Ders Takip sadece bağlantı linki verir; (b) Ders Takip'ten Lexis API'sine ödev gönderme; (c) iki yönlü senkron.
- Kimlik eşleme (öğrenci Ders Takip'te kim, Lexis'te kim), yetkilendirme (API anahtarı / OAuth), hata ve tekrar deneme.
- Eşiyle gerçek kullanım senaryosu: ödev nasıl veriliyor, sonuç nasıl takip ediliyor.

### Görev 5 — MVP uygulama planı
- Aşama 1 için dosya dosya iş listesi (backend, web, mobil), süre tahmini, test planı, yayın sırası (web önce mi, mobil OTA mı store build mü).
- Tüm dillerde olma kuralı: ödev özelliği 12 dilde ya da olmayan dilde "yakında gelecek".
- Geri butonu standardına uy (alttaki mavi Geri + Ana Menü çubuğu, bir üst sayfaya dönüş).

### Görev 6 — Ticari taraf (kısa)
- Fiyatlandırma: öğretmen/sınıf başına mı, öğrenci başına mı, kurum paketi mi. Mevcut bronz/gümüş/altın fiyatlarıyla ilişki.
- Hedef ilk müşteriler (Behçet'in bağlantıları: kurumlar, yurtlar, kurslar) ve pilot planı.
- Tanıtım materyali (premium farklar tablosu ve kurum PDF'i ile birleşik).

## Açık sorular (Behçet'e sorulacak)
1. İlk hedef kurum türü: okul, kurs, yurt, dernek/vakıf, bireysel öğretmen?
2. Öğrenciler hangi yaş grubunda? Çocuk modu bununla ilişkili mi?
3. Ders Takip Sistemi şu an kaç kullanıcı, kimler (eşi + öğrencileri?) ve kodu nerede?
4. "Lexis Teach" ayrı marka ve ayrı alan adı mı olsun, yoksa lexiswords.com içinde bir bölüm mü?
5. Öğretmen hesabı ücretsiz mi ücretli mi?
6. Veli rolü şart mı?

## Mevcut bağlam (kısa)
- Premium: Bronz/Gümüş/Altın, aylık + yıllık; kurum için kod üretimi var, ayrı kurum hesabı yok (şimdilik); sosyal medya takip şartı kaldırıldı.
- Web'de reklam yok. Roleplay tamamen premium.
- Çocuk modu, UI/marketing yenileme, menü haritası ve geri butonu mimarisi ayrı görev dosyasında (`LEXIS_YENI_GOREVLER_2026-12-11.md`); Teach işi onlarla çakışmamalı, önce menü haritası çıkması iyi olur.
- Geri butonu kuralı: Geri = menü hiyerarşisinde bir üst sayfa (geçmiş veya Dashboard değil).
