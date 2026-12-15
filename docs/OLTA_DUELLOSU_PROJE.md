# Olta Düellosu (Balık Tutma) — Proje Notu

Durum: TAMAMLANDI — backend, web ve mobil canlıda/kodda hazır (15 Aralık 2026). Tasarım ve kararlar aşağıda; uygulama notları dosyanın sonundaki 'Uygulama Durumu' bölümünde. Karar: her oyun ayrı chatte üretilir; bu dosya yeni chatin başlangıç belgesidir.
Yeni chata şunu yaz: "docs/OLTA_DUELLOSU_PROJE.md dosyasını oku ve Olta Düellosu'nu uygula."

## Fikir
İki oyuncu karşılıklı iskelelerden/teknelerden olta atar. Ekranda bir kelime (veya anlam) çıkar; **kelimeyi ilk doğru bilen oltayı çeker ve balığı tutar**. Yanlış cevap oltayı bir an "dolaştırır" (kısa kilit). Tur sonunda en çok balık tutan kazanır.
İki mod:
1. **Kişiye karşı düello** (gerçek rakip, mevcut düello odası/davet akışıyla).
2. **Sisteme karşı** (bot rakip; rakip yoksa/istenmezse bot katılır).

## Mevcut altyapı (repoda kontrol edildi)
- Backend: `backend/app/api/routes/duels.py`, şema `backend/app/schemas/duels.py`. Düello `mode` alanı şu an `multiple_choice | wordle | lingo` (`pattern` ile kısıtlı). Turlar `start_duel` içinde önceden üretilir, `rounds/current` polling ile çekilir, `rounds/begin`, `rounds/answer` uçları var.
- Bot: `_fill_duel_with_bot_if_needed`, `_submit_bot_answer`, `_auto_answer_bots` (bot zorluk seviyeleriyle cevap verir).
- İstemci: web `web/src/app/(app)/duels/page.tsx` ve `duels/[id]/page.tsx`; mobil `duels.tsx`, `duel-room.tsx`.
- Tek oyunculu oyunlar `games.py` + `web/.../game`, mobil `game.tsx`, `lexo-games.tsx`.
- Kelime sorusu üretimi (`_generate_rounds`) ve "hedef dilde sor, ana dile referans verme" kuralı mevcut; yeni mod bunu aynen kullanır.

## Önerilen mimari
- Yeni düello modu: `fishing` (şema `pattern`ine ekle; DB check constraint varsa migration).
- Tur mantığı çoktan seçmeli düelloya benzer ama **hız belirleyici**: tur başında soru + 4 şık; **ilk doğru cevap veren turu (balığı) kazanır**, ikinci oyuncunun o turdaki cevabı geçersiz. Sunucu zaman damgasıyla karar verir (istemci saatine güvenme). Eşitlikte sunucuya önce ulaşan.
- Yanlış cevap: o oyuncuya 1,5–2 sn kilit (oltası dolanır); aynı turda tekrar deneyebilir, rakip hâlâ doğru cevaplayabilir.
- Süre dolarsa balık kaçar (kimse puan almaz).
- Balık türü/boyutu: kelime zorluğuna göre (kolay = küçük balık 1 puan, orta 2, zor 3, nadir "altın balık" bonus tur). Skor = balık puanı toplamı.
- Maç: 10 tur (ayarlanabilir), en çok puan kazanır; bitişte XP/ödül mevcut düello ödül akışıyla.
- Bot modu: bot cevap süresi zorluğa göre (kolay 6–9 sn, orta 3–6 sn, zor 1,5–3 sn, doğruluk %60/80/92). Mevcut `_submit_bot_answer` mantığı "gecikmeli cevap" olarak genişletilir; bot da sunucu zaman damgasıyla yarışır.
- Gerçek zamanlılık: mevcut polling yeterli başlangıç (500–800 ms). Sonradan Supabase Realtime/WebSocket ile iyileştirilebilir (açık karar).

## Ekran / tasarım
- Karşılıklı iki iskele veya tekne, ortada göl; her oyuncunun oltası ve oltayla yukarı çekilen balık animasyonu. Skor çubuğu üstte: iki oyuncunun avatarı + tutulan balıklar (sepet).
- Altta soru kartı + 4 şık (büyük dokunma alanı). İlk doğru cevapta o taraftaki olta fırlayıp balığı çeker, rakipte "kaçırdı" animasyonu.
- Mobilde React Native Reanimated/SVG, web'de SVG/CSS animasyonu. Çocuk modu için daha sade balıklar (ayrı karar).
- **Zorunlu tema (karar 12 Aralık):** oyun yol haritası tarzı adım adım ilerleme temasına sahip olmalı: ✓ tamamlanan, ▶ "Devam et" aktif, 🔒 kilitli düğümler, sonraki bölüm "Yakında" kartı. Sisteme karşı mod bu yol haritasında bölümlere ayrılır (bölüm = gölün/rakibin zorluğu; her düğüm bir maç).
- Geri butonu: kullanıcının standardı (web alt Geri/Ana Menü çubuğu; mobil altta mavi tam genişlik BackBar, bir üst sayfaya döner). Üstte ayrı küçük geri linki yok.
- 13 dilde metin; bir dilde hazır değilse gizle/"yakında" (kullanıcı kuralı). Web ve mobil aynı olmalı (çocuk modu varsa birebir).

## Uygulama adımları
1. DB: `duels.mode` kısıtını ve gerekiyorsa tur tablosuna `winner_id`, `answered_at`, `fish_points` alanlarını ekleyen migration.
2. Backend: `fishing` tur üretimi (`_generate_rounds` yeniden kullan), `answer` ucunda "ilk doğru kazanır" atomik güncelleme (`UPDATE ... WHERE winner_id IS NULL`), bot gecikmeli cevabı, skor/bitiş.
3. Tek oyunculu "sisteme karşı" yol haritası: bölümler, ilerleme kaydı, kilit açma (yeni uç + ilerleme tablosu).
4. Web: oyun sayfası + düello odasında yeni mod seçeneği + yol haritası ekranı.
5. Mobil: aynı ekranlar.
6. 13 dil metinleri, ses efektleri (su sıçrama/çekme), test.
7. Kullanıcı kuralı: web ve mobil birlikte teslim; bitince git komutları PowerShell olarak verilecek.

## Kararlar (Behçet onayladı, 15 Aralık 2026)
1. **Maç uzunluğu:** 10 balık ya da 3 dakika, hangisi önce biterse. Her kelimeye 10 saniye süre.
2. **Sisteme karşı yol haritası:** 5 bölüm; ilk üçü bot kolay / orta / zor (4. ve 5. bölüm zorluk ve gölü artırır).
3. **Ücretsiz/premium:** ücretsiz kullanıcı günde 3 maç, premium sınırsız.
4. **Çocuk modu:** ilk sürümde KAPALI; sonra mobil ve web birlikte eklenecek.
5. **Kelime kaynağı:** seçili seviyeyle sınırlı DEĞİL; tüm kelimelerden gelir: kullanıcının kendi havuzu, sistem havuzu ve kelime kartları.

## Hâlâ açık (teknik, yeni chatte karar verilebilir)
- Gerçek zamanlılık: polling ile başla, sonra Realtime/WebSocket.
- Balık türü/değer tablosu ve bot hız/doğruluk sayıları.

## Uygulama Durumu (15 Aralık 2026)
- **Backend:** `fishing.py` (yol haritası + tur 'fish' uç noktası), `fishing_config.py`, migration 156 Supabase'de uygulandı, Railway'de canlı. Testler: `tests/test_fishing_rules.py` (5 geçti).
- **Web:** `/fishing` yol haritası, Düello'da Olta modu, `FishingArena` + `FishingScene`, sesler, 13 dil.
- **Mobil:** `fishing.tsx`, `FishingArena`/`FishingScene` (react-native-svg + reanimated), sesler, 13 dil; Kelime Oyunu ekranında Olta kartı.
- **Landing:** 16. oyun olarak Olta Düellosu, 13 dil.
- **Bilinçli kararlar:** kelimeler sistem havuzundan (`general_word_pool`, Düello ile aynı kural); rakip hamlesi polling ile; Olta menüde Düellolar'ın alt sayfası (Geri → Düellolar).
- **Sonraya bırakılanlar:** Realtime'a geçiş, kullanıcı listelerinden kelime, canlı denge ayarı (balık hızı/süre/puan).
