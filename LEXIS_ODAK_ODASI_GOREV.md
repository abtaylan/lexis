# Lexis — Odak Odası (ortak çalışma odası) görev dosyası

Durum: KARARLAR ALINDI, uygulamaya hazırlık (14 Aralık 2026).
Kapsam: Yeni Özellikler listesi, madde 1. Madde 2 (Karakterim) bu özelliğin bağımlılığıdır.

## 1. Özellik özeti
Kullanıcılar aynı sanal odada kendi masalarında oturur, 25 dk odak sayacı başlatır, sessizce çalışır.
Oda içinde: kullanıcı adları + durum noktası (çalışıyor / mola), "Sen" vurgusu, lofi müzik aç/kapa, canlı oda ve kişi sayısı.
Sohbet YOK (sessiz çalışma).

## 2. Koddaki mevcut durum (keşif)
- 3B kütüphane yok: mobil ve webde three / expo-gl / react-three-fiber kurulu değil.
- Karakterler SVG: `mobile/src/components/KidAvatar.tsx`, `DressedMascot.tsx` (Lexo/Lexa + `outfit`), web'de `web/src/components/kids/KidAvatar.tsx`.
  Kıyafet verisi `kid_tour_outfit` (migration 147) ve `backend/app/api/routes/kid_tour.py` içinde.
- Gerçek zamanlı yok, bilinçli polling: `backend/app/api/routes/duels.py` docstring'i; mobil `duel-room.tsx` 2 sn'de bir poll ediyor.
- Ses: mobilde `expo-audio` kurulu (lofi için kullanılabilir).
- Mobil: Expo 57 / RN 0.86 / reanimated 4.5; web: Next 16 / React 19; backend FastAPI + Supabase.
- XP kuralları: `LEXIS_XP_YENI_KURALLAR.md` (odak ödülü bu dosyaya göre ayarlanacak).

## 3. Önerilen mimari (taslak)
Görsel: İzometrik "2.5D" oda, SVG + reanimated (web'de SVG/CSS). Mevcut SVG karakter ve kıyafet sistemini yeniden kullanır, ekstra kütüphane gerekmez, web ve mobil birebir aynı çıkar.
Gerçek 3B (three.js / expo-gl) ikinci aşama seçeneği; ağır ve web-mobil eşitliğini zorlaştırır.

Veri (taslak tablolar):
- `focus_rooms` (id, tema, kapasite, dil/kategori, aktif)
- `focus_sessions` (user_id, room_id, started_at, planned_min, ended_at, status: active|completed|abandoned)
- Katılım = heartbeat: istemci 15-20 sn'de bir `POST /focus/heartbeat`; son 45 sn içinde sinyali olan kullanıcı "odada" sayılır.

API (taslak): `POST /focus/rooms/join` (oda ata), `GET /focus/rooms/{id}` (oturanlar + durumlar), `POST /focus/sessions/start|complete|leave`, `POST /focus/heartbeat`.

XP: yalnızca TAMAMLANAN oturum XP verir; günlük üst sınır; heartbeat kesilirse "abandoned".

## 4. Kararlar / riskler
1. (KARAR: bot yok, yalnızca gerçek kullanıcı) Boş oda sorunu: az kullanıcıyla oda boş görünür. Seçenekler: (a) düello'daki gibi bot oturanlar, (b) geçmiş oturumların anonim tekrarı, (c) sadece gerçek kullanıcılar + "bugün N kişi odaklandı" sayacı. Botlar kullanıcıya belli edilmeli mi karar verilecek.
2. Çocuk modu / yaş 9: gerçek ad yerine takma ad, sohbet yok, raporlama/engelleme, ebeveyn güvenliği.
3. Lofi müzik: telif. Royalty-free veya AI ile üretilmiş (bkz. `lexis-muzik-ile-ogrenme`) parçalar.
4. Bağımlılık: Karakterim (madde 2) tamamlanmadan odada mevcut Lexo/Lexa ve kıyafetleri kullanılır.
5. Premium: ücretsiz mi, kısmen premium mi (bkz. premium genişleme planı).
6. Çok dillilik: yeni metinler 13 dilde olmalı; hazır olmayan dilde özellik "yakında" yazar.
7. Web ve mobil birebir aynı olacak; Geri butonu standardı (alttaki mavi Geri + Ana Menü çubuğu) uygulanacak.

## 5. Behçet'in önerileri
KARARLAR (14 Aralık 2026, Behçet):
1. 3B: kütüphane kurulacak (three.js tabanlı), Lexis'te 3B formatına geçiş olacak. 2.5D SVG yolu seçilmedi.
2. Karakterler: Lexo/Lexa dışında, odaya özel YENİ 3B karakterler üretilecek (voxel/blok tarzı, referans görseldeki gibi).
3. Canlı bağlantı: oda ve düello gibi oyunlar için gerçek zamanlı bağlantı (presence/broadcast) sisteme eklenecek; polling yetmez.
4. Müzik: telifsiz, benzer alternatif lofi parçalar üretilecek; Behçet dinleyip seçecek.
5. Boş oda: BOT YOK. Yalnızca gerçek kullanıcılar.
6. Çocuk modu: takma ad, sohbet yok, raporla/engelle.
7. Premium: ÜCRETSİZ.

## 6. Aşamalar (taslak)
A. Tasarım kararlarının kesinleşmesi (bu dosya)
B. Veritabanı + API + heartbeat
C. Oda ekranı (mobil + web), sayaç, durum noktaları
D. Müzik, XP, çocuk modu uyarlaması
E. Mağaza ekran görüntüsü ve landing kartı

## İlerleme (14 Aralık 2026, akşam)
- Faz B backend: tamam (focus.py, migration 148 uygulandı) — `ec37aab`
- Web oda ekranı: tamam (`/focus`, Realtime + 5 sn polling, 13 dil, rapor/engel, sidebar) — `03e6a37`
- Mobil oda ekranı: tamam (`focus.tsx`, 4 sn polling, BackBar, dashboard "Yarış ve arkadaşlar") — `d75b6e3`
- Çocuk modu: web+mobil "Pekiştir" merkezine giriş; takma ad (username), sohbet yok, rapor/engel var.
- Sıradaki: 3D kütüphane testi (kullanıcı cihazda test edecek), yeni 3D karakterler, XP kuralları gözden geçirme, landing/mağaza kartı, müzik (Suno, en son).


## Güncel durum (14 Aralık 2026, akşam)
- Ad: **Birlikte Çalış**, menü grubu Pekiştir (web + mobil + çocuk modu kartı).
- Oturum uygulama genelinde yaşar (layout seviyesinde provider + üst süre göstergesi).
- Oda boyutu katılırken seçilir: **4 / 8 / 12 kişilik** (en fazla 12). Aynı boyuttaki odalar eşleşir. Boş koltuklar boş masa olarak görünür.
- Web: 3D kütüphane odası (yazı tahtası, öğretmen masası, boş masalar). Karakterler Karakterim'den gelir (`focus_presence.outfit`).
- Mobil: 2D SVG oda görünümü (RoomView) + Karakterim editörü; native 3D (expo-gl) eklenmedi (cihaz testi/yeni build riski) — istenirse sonraki aşama.
- Karakterim: migration 150, `/api/v1/character`, web+mobil editör, 13 dil, XP kilitleri.
- Kalan: canlı doğrulama (Railway), XP kuralları gözden geçirme, landing kartları, müzik (Suno, en son).
