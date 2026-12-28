# LEXIS TEACH — Kurum / Öğretmen Platformu Görev Dosyası

> Durum: tasarım + altyapı kararları hazır, uygulama başlamadı (27 Aralık 2026).
> Yeni chat başlangıç promptu en altta. Bu dosya repo köküne konur: `LEXIS_TEACH_KURUM_PLATFORMU_GOREV.md`

## 0. Kullanıcı kuralları (her zaman geçerli)
- Türkçe iletişim, onay beklemeden otonom ilerle, kod yazarken tam dosya yolu + tam dosya içeriği (diff yok).
- Kod değişince PowerShell git komutlarını yaz. Commit/push TOPLU: günlük 100 işlem kotası var, fazlar bitince tek commit; push'u kullanıcı "push" deyince yap.
- Geri butonu standardı: altta mavi tam genişlik çubuk, bir ÜST sayfaya döner (geçmiş değil). Üstte ayrı "← Geri" yok. Çocuk modunda turuncu.
- 13 dil kuralı: tr, en, ar, ru, de, fr, es, it, ja, pt, nl, ko, zh. İçeriği olmayan dilde bölüm gizlenmez, "yakında gelecek" yazılır. Arayüz metinleri 13 dilde eksiksiz.
- Mobil alt menüde 6 bölüm; 7. bölüm eklenmez. Teach, mevcut menülere sığar (aşağıda).
- Aylık ücretli 3. parti servis yok (Supabase hariç, zaten kullanılıyor). Canlı yapay zekâ token harcayan özellik yok.
- Kredi/ücret harcayan araç kullanmadan önce sor. Müzik için vidIQ değil Suno.
- Web çocuk modu mobille birebir aynı kalır; Teach çocuk hesaplarında öğretmen ekranlarını göstermez, sadece öğrenci tarafı (ödevlerim) çalışır.

## 1. Amaç
Dershane, okul, kurs ve bireysel öğretmenlerin sınıf kurup öğrencilere Lexis içinden ödev, ders programı ve sınava göre çalışma programı atayabildiği, ilerlemeyi raporlayabildiği platform. Öğrenci tarafı mevcut Lexis uygulaması içinde çalışır. Ders Takip sistemi (derstakipsistemi.com.tr, eşinin din kültürü paneli) ile bağlantı OPSİYONEL; Teach önce kendi başına çalışır.

## 2. Mevcut altyapı (repo incelemesi)
- `organizations` + `organization_members` (043): roller `owner | admin | member`, RLS sadece üyeler görür. `070_organization_b2b_package.sql` B2B paketi. Route: `backend/app/api/routes/organizations.py` (kurum oluştur, üye ekle/sil, consent, rapor, rapor e-posta).
- Web: `web/src/app/(app)/organizations/page.tsx` ve `[orgId]` var. Teach bunun üstüne kurulur, ayrı sistem kurulmaz.
- `schedule.py` (kişisel program: şablonlar, kaynaklar, roadmap, kaçırılan, gün tamamlama, ICS feed) ve `study_program.py` (haftalık plan, haftalık quiz) ve `exam_reminders.py` var. Öğrenci tarafındaki takvim/çalışma programı bunlardan beslenir.
- Web rotası `web/src/app/a/[week]` ve `(app)/schedule` mevcut.
- Son migration `173_essay_workshop.sql` (Essay) ve `174_exam_calendar_plans.sql` (ÖSYM takvimi + sınav planları). Teach migrationları **175'ten** başlar (başlamadan `ls supabase/migrations | tail` ile doğrula).
- Domain: landing `https://www.lexiswords.com` (apex 308 ile www'ye), uygulama şu an `lexis-web.vercel.app` (`landing/src/lib/config.ts → APP_URL`). Backend FastAPI prefix'i route dosyalarına bakılarak doğrulanacak (`/api/v1/...`).

## 3. URL / path mimarisi

### 3.1 Karar: ayrı uygulama değil, mevcut web uygulamasında `/teach` alanı
Neden: tek oturum (Supabase auth), tek i18n, tek deploy, ek maliyet yok. Alt alan adı sadece takma ad olarak eklenir.

| Amaç | Adres | Not |
|---|---|---|
| Tanıtım (pazarlama) | `www.lexiswords.com/teach` | landing, 12 dil i18n, web-craft stili (Dark Navy + Ribbon), reduced-motion zorunlu |
| Öğretmen paneli | `app.lexiswords.com/teach/...` (şimdilik `lexis-web.vercel.app/teach/...`) | giriş zorunlu |
| İsteğe bağlı kısa takma ad | `teach.lexiswords.com` → `/teach` rewrite | Vercel domain + rewrite, kod değişmez |
| Sınıfa katılma bağlantısı | `lexiswords.com/j/{KOD}` → uygulama `/join/{KOD}` | kısa, QR için uygun, mobilde deep link |
| Öğrenci ödev sayfası | `/homework`, `/homework/{id}` | öğrenci uygulama içinde |

`app.lexiswords.com` alt alanı henüz yoksa ilk aşamada `lexis-web.vercel.app` kullanılır; domain bağlandığında sadece `APP_URL` env değişir.

### 3.2 Web rota ağacı (Next.js, `web/src/app/(app)/teach/`)
```
/teach                                  Teach ana sayfa (kurum seçici + özet)
/teach/classes                          Sınıflarım
/teach/classes/new                      Sınıf oluştur
/teach/classes/[classId]                Sınıf detayı (öğrenciler, ilerleme)
/teach/classes/[classId]/students/[uid] Öğrenci detayı
/teach/classes/[classId]/invite         Davet kodu / QR / bağlantı
/teach/assignments                      Tüm ödevler
/teach/assignments/new                  Ödev oluştur (sihirbaz)
/teach/assignments/[id]                 Ödev sonuçları
/teach/timetable                        Ders programı (öğretmen düzenler)
/teach/study-plans                      Çalışma programı şablonları
/teach/study-plans/[id]                 Çalışma programı detay/düzenle
/teach/exams                            Sınav takvimi (otomatik tarihler)
/teach/reports                          Raporlar (sınıf/öğrenci/dönem)
/teach/settings                         Kurum ayarları, üyeler, roller, Ders Takip bağlantısı
```
Öğrenci rotaları (mevcut uygulamada):
```
/join/[code]                            Sınıfa katıl
/homework                               Ödevlerim
/homework/[id]                          Ödev ekranı (mevcut oyun/alıştırma ekranlarını açar)
/schedule                               Mevcut takvim, sınıf programı da burada görünür
```
Mobil: aynı yapı `mobile/src/app/(app)/teach/*` (öğretmen, sade) ve `homework`, `join`. Menüye yeni bölüm EKLENMEZ: öğrenci için "Ödevlerim" mevcut bir bölümün altına; öğretmen için Profil/Kurum altına "Lexis Teach" girişi.

### 3.3 Backend API (FastAPI) — yeni dosya `backend/app/api/routes/teach.py`
Prefix `/teach` (mevcut route kayıt desenine göre ana router'a eklenir).
```
POST   /teach/classes                         sınıf oluştur
GET    /teach/classes                         kurumdaki sınıflarım
GET    /teach/classes/{id}                    detay + öğrenciler + özet
PATCH  /teach/classes/{id}                    ad/dil/seviye/arşiv
POST   /teach/classes/{id}/invite             yeni davet kodu üret (süre, limit)
POST   /teach/join                            {code} ile sınıfa katıl (öğrenci)
DELETE /teach/classes/{id}/students/{uid}     öğrenciyi çıkar
POST   /teach/assignments                     ödev oluştur
GET    /teach/assignments?class_id=           liste
GET    /teach/assignments/{id}/results        sonuçlar
GET    /teach/my/assignments                  öğrencinin ödevleri
POST   /teach/my/assignments/{id}/submit      sonuç gönder (oyun/alıştırma bittiğinde)
GET    /teach/timetable?class_id=             ders programı
PUT    /teach/timetable/{class_id}            ders programını kaydet
GET    /teach/exams                           sınav takvimi (kaynaktan çekilmiş)
POST   /teach/study-plans/generate            sınav tarihinden geriye plan üret
GET    /teach/reports/class/{id}              sınıf raporu
GET    /teach/reports/class/{id}/export       CSV/PDF dışa aktarma
```
Yetki: her istekte kullanıcının `organization_members.role` ve sınıf sahipliği kontrol edilir; yazma işlemleri service-role backend'den (mevcut desen), RLS okuma savunması.

## 4. Veri modeli (migration 175+)
Mevcut `organizations/organization_members` kullanılır. Rol genişletmesi: `owner | admin | teacher | member` (CHECK güncellenir; öğrenci = `member`).
- `teach_classes`: id, org_id, owner_id (öğretmen), name, target_language, level (A1–C2), exam_type (nullable: yds/yokdil/ielts/toefl…), archived, created_at.
- `teach_class_members`: class_id, user_id, role (`teacher|student`), joined_at. PK (class_id, user_id).
- `teach_invites`: id, class_id, code (6–8 karakter, karışmayan alfabe), expires_at, max_uses, uses, active.
- `teach_assignments`: id, class_id, created_by, type (`word_set|exam_set|game|lesson|essay`), payload jsonb (set id, oyun id, soru sayısı…), due_at, title, created_at.
- `teach_assignment_targets`: assignment_id, user_id (null = tüm sınıf).
- `teach_submissions`: assignment_id, user_id, status, score, correct, total, duration_sec, finished_at, detail jsonb.
- `teach_timetable_entries`: class_id, weekday, start_time, end_time, title, room, note.
- `exam_calendar`: id, exam_code, name, exam_date, application_open, application_close, result_date, source_url, source_name, fetched_at, verified boolean. (sınav tarihleri tablosu — bölüm 6)
- `teach_study_plans` ve `teach_study_plan_items`: class veya kullanıcı için, exam_calendar'a bağlı, haftalık görevler.
- RLS: öğretmen yalnız kendi kurumu/sınıfı; öğrenci yalnız kendi sınıf/ödev/sonucu. Öğrenciler arası sonuç görünmez.
- Gizlilik: öğrenci verisi kurumla paylaşım rızası mevcut `consent` akışına bağlanır (`/organizations/{id}/consent`); rızasız öğrenci raporda anonim.
- 13 dil: ödev içeriği öğrencinin hedef diline göre mevcut set/oyun/sınav verisinden gelir; o dilde içerik yoksa ödev oluşturma ekranında seçenek "yakında gelecek" gösterilir.

## 5. Ekranlar
Öğretmen: Sınıflarım, Sınıf detayı (öğrenci listesi, ilerleme, zayıf kelimeler, son aktiflik), Ödev oluştur sihirbazı (içerik seç → sınıf/öğrenci → bitiş tarihi → önizleme), Ders programı, Çalışma programı, Sınav takvimi, Raporlar, Ayarlar.
Öğrenci: sınıfa katıl, Ödevlerim (bekleyen/tamamlanan), ödev ekranı (mevcut oyun/alıştırma), takvim kartı (bugünün görevi, sınava kalan gün).
Tasarım: önce renkli seçenek tuvali (kullanıcı seçer), sonra uygulama. Web 3 sütun, mobil sade. Alt mavi Geri çubuğu. Marka renkleri #3B5BDB/#4C6FFF, lacivert #0B1330.

## 6. Ders programı, sınav tarihleri, çalışma programı (kullanıcı kararı, 27 Aralık)
1. **Ders programı:** kullanıcı (öğretmen) kendisi düzenler; `teach_timetable_entries` + sürükle-bırak haftalık ızgara. Öğrenci takviminde sınıf dersleri görünür.
2. **Sınav tarihleri otomatik çekilir.** Tahmin yok, yalnız resmî kaynak:
   - YDS / YÖKDİL / YDS e-YDS: ÖSYM sınav takvimi sayfası (ösym.gov.tr).
   - IELTS, TOEFL, PTE vb.: resmî/yetkili merkez sayfaları; kesin tarih aralığı yoksa "tarihler merkeze göre değişir" göster.
   - Çekme yöntemi: haftalık zamanlanmış görev (mevcut VPS/cron; ücretsiz) → `exam_calendar` tablosuna yaz, `source_url` ve `fetched_at` sakla. Sayfa yapısı değişirse yazma yapma, admin'e uyarı; `verified=false` olan tarih kullanıcıya "doğrulanmadı" etiketiyle çıkar.
   - Karar bekleyen: kaynak listesi ve hangi sınavlar (ilk fazda YDS/YÖKDİL).
3. **Çalışma programı yeniden tasarlanır:** sınav tarihinden geriye doğru haftalara bölünür, öğrencinin seviyesi/zayıf konularına göre günlük görev; mevcut `study_program.py` ve `schedule.py` yeniden kullanılır, kırılmadan genişletilir. Tasarım önce tuvalde seçilir.

## 7. Dijital kitap sesleri (kullanıcı kararı, ayrı iş ama Teach ödevine bağlanabilir)
- Türkçe metin + Türkçe seslendirme ile başla; diğer diller aynı yapıyla sonra.
- Seslendirme Edge TTS (ücretsiz). Resmî API olmadığı için sesler ÖNCEDEN üretilip MP3 olarak kalıcı saklanır (canlı üretim yok). Ses hızı yavaşlatılır (örn. rate -10%/-15%, deneyerek). Depolama: mevcut dosya/depolama düzeni (VPS veya Supabase Storage; ek aylık maliyet yok).
- Teach'te "Dinleme/okuma ödevi" tipi olarak eklenebilir (assignment type `book`). Ayrı chatte yürütülür.

## 8. Fazlar
| Faz | İş | Durum |
|---|---|---|
| 0 | Kod keşfi: organizations route/web, route kaydı prefix'i, ls migrations | Tamam (27 Aralık) |
| 1 | Şema (175) + RLS + roller | Kod tamam, canlıya uygulandı (27 Aralık). Not: 174 (ÖSYM takvimi) canlıda henüz yok |
| 2 | Backend `teach.py` (sınıf, davet, katılma, ödev, sonuç) | Kod tamam, testler geçti; deploy edilmedi |
| 3 | Tasarım tuvali (renkli seçenekler, web + mobil) → kullanıcı seçer | Tamam: menü yapısı ve prototip (bölüm 11) ile devam edildi |
| 4 | Web öğretmen ekranları + öğrenci Ödevlerim/Katıl | Kod tamam (27 Aralık): Bugün, Sınıflarım, Ödevler, öğrenci Ödevlerim/Katıl, giriş yönlendirmesi, admin "Teach açık", `teacher` rolü. Diğer menüler "yakında". tsc+lint temiz; tarayıcıda denenmedi |
| 5 | Mobil öğrenci tarafı + sade öğretmen ekranları (Geri standardı, 13 dil) | Kod tamam (27 Aralık): Ödevlerim, ödev çözme, kodla katılma, öğretmen sınıf kodu + sonuç görünümü; telefonda denenmedi |
| 6 | Ders programı + sınav takvimi (otomatik çekme) + çalışma programı yeniden tasarımı | Kod tamam (27 Aralık): ders programı (web sürükle-bırak), sınıfa çalışma programı, sınav tarihleri sayfası, öğrenci görünümü (web+mobil); migration 178. Yapılmadı: tarihlerin otomatik çekilmesi (176 ile elle girildi), zayıf konuya göre kişiselleştirme. Denenmedi |
| 7 | Raporlar + dışa aktarma + rıza/gizlilik | Kod tamam (27 Aralık): sınıf raporu (dönem, CSV, yazdır), çocuk modundan katılımda veli PIN onayı (migration 179). Yapılmadı: öğrenci karnesi, ısı haritası, zor kelimeler. Not: sunucu çocuk hesabını tanımıyor, onay istemcideki çocuk moduna bağlı. Denenmedi |
| 8 | Landing `/teach` sayfası (12 dil, web-craft) + `/j/{kod}` kısa bağlantı | Kod tamam (27 Aralık): /teach (13 dil), /j/{kod} yönlendirmesi, footer + sitemap, davet linkleri kısa adrese çevrildi. Yapılmadı: mobil deep link, QR. Tarayıcıda denenmedi |
| 9 | Ders Takip bağlantısı (opsiyonel), OTA/build gereksinimi kontrolü | Build kontrolü yapıldı (27 Aralık): Teach yeni native modül istemiyor; OTA yerine sıradaki 1.1.3 build'ine (iOS + Android, aynı commit) girecek. Ders Takip bağlantısı: yapılmadı, kapsam kararı bekliyor |

Not: Mobil değişiklik JS ise OTA yeterli; native modül gerekirse build gerekir (iOS Expo kotası 1 Ocak 2027'de yenileniyor).

### Güncel durum (28 Aralık 2026) — yukarıdaki tablodaki "yapılmadı / yakında" notlarının yerine geçer

- Teach ayrı alan: öğretmen girişi, sol menü, ana panel. Bölüm 11 menüsündeki tüm ekranlar web'de yazıldı ve push edildi (son commit 3814413e; canlı ders: canlı quiz, çıkış bileti, tahta; dosyalar; bildirim ayarları dahil).
- Migration 175–186 (Teach) canlı veritabanında. Sıradaki boş numara: 187.
- Dosyalar VPS yerine özel Supabase deposunda (teach-files, 10 MB, sınıf başına 50).
- Öğretmen ekranları web'de; mobilde öğrenci tarafı var (ödev, duyuru, soru, çıkış bileti, canlı quiz, dosyalar). Mobil için yeni build gerekiyor.
- Kalan: Ders Takip bağlantısı (kapsam kararı bekliyor), gerçek öğretmen + öğrenci hesabıyla uçtan uca deneme, mobil deep link ve QR.

## Faz 0 bulguları (27 Aralık 2026)
- Route kaydı `backend/app/main.py`: `/api/v1/organizations`; Teach `prefix="/api/v1/teach"` ile eklenir. Son migration 173, Teach 175'ten başlar.
- RLS (043): `organization_members_select_same_org` politikası kendi tablosunu sorguluyor; anon/authenticated okumada "infinite recursion" hatası beklenir (canlıda denenmedi; backend service-role kullandığı için görünmüyor olabilir). 175'te `SECURITY DEFINER` yardımcı fonksiyonla düzeltilecek, Teach politikaları da bunu kullanacak.
- Gizlilik: `GET /organizations/{id}/members` her üyeye tüm üyelerin e-postasını döndürüyor. Öğrenciler `member` olacağı için Faz 2'de e-posta ve liste yalnız yönetici/öğretmene açılacak.
- Rol: `invite_member` yalnız `admin|member` kabul ediyor; `teacher` için CHECK (043) + route + şema + web rol etiketleri güncellenecek.
- Kurum oluşturma yalnız admin'e açık: bireysel öğretmen kendi başına sınıf açamaz (açık soru 6).
- `member_limit` tüm üyeleri sayıyor; öğrenciler de limite girer.
- Mobilde organizations ekranı yok; Teach mobil tarafı sıfırdan.
- Çalışma ağacında commit edilmemiş Essay değişiklikleri var; Teach commit'inde yalnız Teach dosyaları eklenecek.

## Kararlar (27 Aralık 2026, açık soruların cevapları)
1. Owner/admin tüm sınıfları, teacher yalnız kendi sınıfını görür.
2. Öğrenci mevcut Lexis hesabı + davet koduyla katılır.
3. Fiyat her kurumla ayrı belirlenir (elle anlaşma).
4. Sınav tarihleri: tüm sınavlar (Faz 6).
5. Adres: `app.lexiswords.com/teach`.
6. Teach anlaşmasından sonra öğretmenler sınırsız sınıf ve öğrenci ekler (`organizations.teach_enabled`; admin açar).

## Faz 1-2 notları
- `exam_calendar` tablosu ve ÖSYM tarihleri ayrı işte eklendi (`174_exam_calendar_plans.sql`, `routes/exam_calendar.py`). Faz 6 bunun üstüne kurulur; diğer sınavlar (IELTS, TOEFL...) henüz yok.
- Plandan farklar: `teach_class_members.role` yok (sınıf öğretmeni = `teach_classes.owner_id`); tüm sınıf ödevi `targeted=false`; `teach_study_plans` Faz 6'da.
- Katılırken `accept_share` onayı zorunlu (öğretmen kullanıcı adını ve ödev sonuçlarını görür). Kurum raporu rızası ayrı ve isteğe bağlı kaldı.
- Faz 4'te: admin kurum sayfasına "Teach açık" kutusu; davet formuna `teacher` rolü ve 13 dilde rol etiketi.
- `app.lexiswords.com` bağlanırken: Vercel domain, backend `ALLOWED_ORIGINS` (VPS env), Supabase Auth redirect URL'leri.
- Sıra: önce 174 ve 175 canlıya, sonra backend deploy.

## 9. Açık sorular (cevaplandı)
1. Rol sınırı: öğretmen sınıfı yalnız kendi mi görsün, kurum yöneticisi hepsini mi? (öneri: owner/admin hepsini, teacher kendi sınıfını)
2. Öğrenci hesabı: sınıfa katılmak için mevcut Lexis hesabı şart mı, yoksa öğretmenin oluşturduğu kullanıcı adı/şifre var mı? (öneri: önce mevcut hesap + kod; çocuklar için ebeveyn onayı ayrı)
3. Teach ücretli mi? Premium genişleme planıyla (bronz/gümüş/altın, kurum anlaşmaları) ilişkisi nasıl?
4. İlk fazda hangi sınav tarihleri otomatik çekilsin (öneri: YDS, YÖKDİL)?
5. `app.lexiswords.com` alt alanı açılsın mı, yoksa şimdilik `lexis-web.vercel.app` mi?
6. Bireysel öğretmen kurumunu kendi açabilsin mi, yoksa kurum açma yalnız admin'de mi kalsın?

## 10. Yeni chat başlangıç promptu
```
Lexis Teach (kurum/öğretmen platformu) görevine başlıyoruz. Repo kökündeki LEXIS_TEACH_KURUM_PLATFORMU_GOREV.md dosyasının tamamını oku. Faz 0'dan başla (organizations route ve web sayfası, route kayıt prefix'i, migration numarası doğrulaması), bölüm 9'daki açık soruları tek mesajda sor, cevaptan sonra Faz 1-2'yi (şema + backend) onay beklemeden yap. Faz 3'te renkli tasarım seçenekleri hazırla, ben seçeyim. Adım adım, her faz sonunda durum tablosunu güncelle. Mobil ve web birlikte, Geri standardı ve 13 dil kuralına dikkat. Commit/push toplu, ben "push" diyene kadar push yok.
```


## 11. Menü yapısı ve ek modüller (27 Aralık 2026, onay bekliyor)

Kullanıcı: renkten çok iç tasarım, ana/alt menüler, renkli panolar, analiz ve güzel ödev atama önemli; eksik bölümleri Claude bulup eklesin.
Prototip (tıklanabilir): https://claude.ai/artifact/8zxZWkXgvo9EtXiGRFAJa7

| Ana menü | Alt menüler | Durum (backend) |
|---|---|---|
| Bugün | Özet, Bugünkü program | mevcut uçlar + timetable |
| Sınıflarım | Sınıflar, Öğrenciler, Gruplar, Yoklama, Davet ve katılım | Gruplar ve Yoklama yeni tablo |
| Ödevler | Ödev ver, Tüm ödevler, Değerlendirme, Şablonlar, Rubrikler | Değerlendirme/Şablon/Rubrik yeni |
| Kütüphane | Kelime setleri, Soru bankası, Dosyalar, Ders planları | Soru bankası, Dosyalar (VPS), Ders planı yeni |
| Canlı Ders | Canlı yarışma, Çıkış bileti, Akıllı tahta | yeni |
| Takvim | Ders programı, Sınav tarihleri, Çalışma programı | 174 + timetable |
| Analiz | Sınıf analizi, Isı haritası, Zor kelimeler, Öğrenci karnesi, Raporlar | yeni uçlar |
| İletişim | Duyurular, Soru kutusu, Veli bilgilendirme | yeni; serbest öğretmen-öğrenci DM yok |
| Motivasyon | Sınıf ligi, Rozet ve sertifika, Sınıf hedefi | yeni |
| Kurum | Öğretmenler, Kurum analizi, Anlaşma (yalnız owner/admin) | kısmen mevcut |
| Ayarlar | Profil, Bildirimler | mevcut |

Öğrenci tarafı: Ödevlerim, Takvim, Duyurular, Karnem, Sınıfım (çocuk hesabına öğretmen ekranı gösterilmez; yeni mobil alt menü bölümü yok).
Canlı AI token harcayan özellik yok.

### Ana sayfa girişi
landing başlığında "Öğretmen Girişi" (13 dil) → https://app.lexiswords.com/login (kod yazıldı, push bekliyor).
Faz 4'te: öğretmen rolü olan kullanıcı girişten sonra /teach'e yönlendirilecek.
