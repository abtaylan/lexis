# Lexis mobil — Çevrimdışı mod (23 Aralık 2026)

Karar: yeni native paket YOK (expo-sqlite eklenmedi) → tamamı JS, OTA (EAS Update) ile yayınlanır; runtimeVersion değişmemeli.
Sıra: önce backend (değişiklik yok bu işte), sonra OTA.

## Mimari (mobile/src/lib/offline/*)
- network.ts: ağ durumu (expo-network korumalı require + axios ağ hatasından çıkarım), useOnlineStatus().
- cache.ts: GET yanıtları dosya sisteminde (expo-file-system/legacy), anahtar = URL+parametreler. Çıkışta temizlenir.
- queue.ts: izinli yazmalar (makale/Lexo oyunu tamamlama, şarkı oynatma, gün tamamlama, sınav konu denemeleri, bildirim okundu, push token, çalışma notları, Kelime Atölyesi sonuçları) çevrimdışıyken sıraya alınır, bağlantı gelince `x-lexis-replay` başlığıyla sırayla gönderilir. Kelime review/çalışma oturumu mevcut utils/offlineOutbox ile devam eder.
- localWords.ts: tüm kelime listesinden /words (arama, filtre, sayfa) ve /words/due/today yerel türetme.
- media.ts: ses indirme (Şarkılar paketi), clip.tsx yerel kopyayı kullanır.
- packs.ts: 6 indirme paketi (Kelime/Tekrar, Oyunlar, Sınav, Okuma+Dilbilgisi+Notlar+Çizgi film+Kitaplar, Program/İlerleme, Şarkılar). Açılışta kelime+ilerleme paketi 12 saatte bir kendiliğinden tazelenir.
- api/client.ts: yanıt interceptor'ı önbelleğe yazar / ağ yoksa önbellekten döner / izinli yazmaları sıraya alır.
- components/OfflineManager.tsx: ince "İnternet yok" şeridi, bağlantı gelince senkron, internet şart ekranlarda "İnternet gerekli" + mavi Geri çubuğu.
- app/(app)/offline-content.tsx: Profil → "Çevrimdışı içerik" (indir / yer kullanımı / sil).
- i18n/offlineStrings.ts: 13 dil.
- app/_layout.tsx: sorgu önbelleği 30 gün, persist anahtarı lexis_query_cache_v2, çevrimdışıyken retry yok.

## İnternet şart (bilerek)
düello, ligler, arkadaşlar/sosyal, mesajlar, odak odası, rol yapma, kamera tarama, canlı sınavlar, premium satın alma.

## Bilinen sınırlar
- Sunucu oturumlu klasik oyunlar (Adam Asmaca/Lingo vb. /games/sessions, /harf, /mock, /exams/sessions) yerel motor ister; bu işte yok → önbellekten açılmaz.
- Rastgele örnekleyen uç noktalar (Lexo havuzları) çevrimdışıyken son indirilen seti tekrar verir.
- Kitap sesleri bu sürümde indirilmiyor (yalnız metin); şarkı sesleri "Şarkılar" paketiyle iner.
