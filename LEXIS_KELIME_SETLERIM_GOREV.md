# LEXIS — KELİME SETLERİM (görev dosyası, 24 Aralık 2026)

Yeni sohbette bu dosyayı oku ve adım adım ilerle. Her faz ayrı commit/push değil; faz bitince toplu commit (günlük 100 işlem kotası).

## 1. Amaç
Kullanıcı kendi kelimelerini (Quizlet/Excel/yapıştır) Lexis'e yükler, setlere böler, setleri "Çalışma Planları" altında haftalara/konulara ayırır ve Lexis'in mevcut oyunlarıyla çalışır.
Talep: kullanıcı kelimeleri Quizlet'e yüklemiş, "ilk hafta / ikinci hafta" diye gruplayabiliyor; Lexis'te karşılığı yok.

## 2. Kesin kararlar (Behçet, 24 Aralık 2026)
- Bölüm adı: **Kelime Setlerim**. Konum: **Pekiştir → Kelime Setlerim** (web sol menü + mobil Pekiştir hub'ında yatay menünün 1. kartı). Alt tab çubuğuna yeni sekme EKLENMEZ.
- Gruplama kutusu "Klasör" ADIYLA OLMAZ. Seçilen ad: **Çalışma Planları** (örnek plan: "1. Hafta", "2. Hafta", "YDS Kelimeleri"). Plan içinde setler durur. (Ad 13 dilde çevrilir; alternatif: Koleksiyonlar.)
- 13 dilin HEPSİNDE açık (tr,en,ar,ru,de,fr,es,it,ja,pt,nl,ko,zh). "Yakında" yok. Set tek bir dil çiftine bağlı; HERHANGİ bir hedef dil seçilebilir (yalnız İngilizce değil). Arayüz metinleri 13 dilde.
- Çevrimdışı: setler cihazda saklanır, offline modda çalışır (bkz. lexis-offline-mod).
- Paylaşım: bağlantı/kod ile. Lexis Teach temeli (öğretmen "bu hafta 1. set" atar).
- Çocuk modu İLK SÜRÜMDE VAR (aşağıda 6).
- Geri: bir üst sayfa (Plan → Kelime Setlerim → Pekiştir hub). Altta mavi tam genişlik Geri + Ana Menü çubuğu; üstte ayrı geri linki yok.
- Web ve mobil birebir aynı yapı; çocuk modunda web = mobilin son hali.

## 3. Premium sınırları (öneri, mevcut bronz/gümüş/altın paketlerine bağlı)
| Paket | Set | Toplam kart | Çalışma Planı | Paylaşım kodu üretme |
|---|---|---|---|---|
| Ücretsiz | 3 | 100 | 1 | Yok (koda katılabilir) |
| Bronz | 10 | 500 | 5 | Var |
| Gümüş | 30 | 2.000 | 20 | Var |
| Altın | Sınırsız | Sınırsız | Sınırsız | Var |
Çocuk modunda limit ana hesaba bağlı (ana hesap premium ise çocuk da premium).

## 4. Ekranlar
1. Kelime Setlerim ana ekranı: "+ Yeni set", "+ Yeni plan", "İçe aktar"; üstte Çalışma Planları (kart: ad, set sayısı, ilerleme), altta planı olmayan setler (kart: ad, kart sayısı, ilerleme %, dil çifti).
2. Çalışma Planı: içindeki setler, setleri taşı/sırala, plan ilerlemesi.
3. Set detayı: kart listesi, düzenle/sil, "Çalış", "Paylaş", "Seti böl".
4. "Seti böl": 31 kartlık seti "her sette N kart" diye otomatik böler ve plan oluşturur (Quizlet'te elle yapılan iş tek tuş).
5. İçe aktarma: yapıştır ("kelime – anlam", Quizlet dışa aktarım biçimi: tab/;/virgül), Excel/CSV. Sonraki faz: fotoğraftan okuma, boş anlam/örnek cümle/ses otomatik doldurma (kendi sözlük+ses altyapımız; aylık ücretli 3. taraf servis YOK).
6. Çalış: mevcut oyunlar seçili setin kelimeleriyle çalışır (kelime kartları, test, Kelime Oyunu, Adam Asmaca, Harf Çemberi vb.). Yeni oyun yazılmaz; oyun motoru "kelime kaynağı = set" alır. Yanlışlar Pekiştir özelliklerine (Lexo'ya Öğret, Karıştırma Haritası, Hata Kartı) beslenir.

## 5. Veri modeli (öneri; sunucu = mevcut backend/DB, ek aylık maliyet yok)
- word_sets(id, user_id, name, source_lang, target_lang, plan_id null, created_at, updated_at, share_code null)
- word_set_items(id, set_id, term, meaning, example null, audio_url null, position)
- study_plans(id, user_id, name, position)
- word_set_progress(user_id, set_id, item_id, box/ease, last_seen)
- Premium limitleri sunucuda doğrulanır (istemciye güvenme).
- Offline: cihazda yerel kopya + senkron kuyruğu.

## 6. Çocuk modu (ilk sürümde)
- Çocuk menüsünde çocuğa uygun ad: **Kelime Kutum** (Çalışma Planları = "Hafta Kutularım" gibi çocuk dili; menü rengi/kart rengi çocuk temasıyla, tıklanınca açılan ekran aynı renk tonunda).
- Çocuk ana (ebeveyn) hesabın set listesinden ebeveyn seçtiği setleri çalışır; çocuk kendi set de oluşturabilir ama paylaşım kodu ÜRETEMEZ ve herkese açık içerik görmez (gizlilik/güvenlik). Ebeveyn yönetir.
- Çalışma ekranları Dünya Turu/Oyun Parkı çocuk tasarımıyla (maskot, yıldız/XP, ses efektleri). Geri mekanizması web=mobil aynı.
- 9 yaş ve üzeri hedef.

## 7. Fazlar
1. Temel: DB + API, set/plan oluşturma, yapıştırarak yükleme, kart ve test modu, premium limitleri, 13 dil metinleri. Web + mobil birlikte. Çocuk menüsü girişi.
2. Oyun entegrasyonu: mevcut oyunlar set kaynaklı, "Seti böl", Pekiştir beslemesi, offline senkron.
3. Excel/CSV, fotoğraf, otomatik doldurma.
4. Paylaşım kodu + Lexis Teach (öğretmen atama).

## 8. Kabul ölçütleri
- 13 dilde menü ve ekran metinleri eksiksiz; herhangi bir hedef dil çifti seçilebilir.
- Quizlet dışa aktarımı yapıştırılınca doğru kartlar oluşur.
- Seti böl → plan + N set; Geri bir üst sayfaya döner.
- Ücretsiz limit aşılınca premium yönlendirmesi; çocuk modu ana hesabın paketini izler.
- Çocuk modunda web mobille birebir; çevrimdışı çalışır.

## 9. Uygulama durumu (24 Aralık 2026)
- Faz 1–2 TAMAM (backend, mobil, web, çocuk modu, offline okuma, Seti böl, "Oyunlarda kullan" = Pekiştir/oyun beslemesi). Migration 162 canlıda uygulandı.
- Faz 3: web'de CSV/TSV/TXT dosya yükleme; "Eksikleri otomatik doldur" (örnek cümle + kelime türü, kendi `general_word_pool` havuzumuzdan, ücretsiz). Mobilde dosya seçici YOK (native paket + yeni build gerekir); Excel'den kopyala-yapıştır (Tab) çalışıyor.
- İPTAL: fotoğraftan kelime alma (yapılmayacak). Lexis Teach ödev atama: ayrı iş, bu görevden çıkarıldı. Paylaşım kodu (üret/katıl) hazır.
- Kelime ekleme akışı: kullanıcı seti kendisi adlandırır; kelime türü (isim/fiil…) isteğe bağlı etiket; ekleme sırasında set seçilir.
