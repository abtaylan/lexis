# Lexis — Telaffuz Bölümü Planı

**Tarih:** 7 Aralık 2026
**Durum:** Aşama 1 backend + mobil ekran + web sayfası + Lexo & Lexa "Dinle ve Bul" oyunu yazıldı (bu branch), gerçek cihaz/tarayıcıda test edilmedi. Cümle okuma, sesli düello ve sesli rol yapma (Aşama 2/3) yapılmadı.
**İlke:** Duolingo modeli — kelimeyi dinle, söyle, anında geri bildirim al. Ücretsiz çalışsın, ses kaydı sunucuya gitmesin.

## 1. Kararlar

| Konu | Karar |
|---|---|
| Ses tanıma | Cihaz içi (on-device). Mobil: `expo-speech-recognition` (`requiresOnDeviceRecognition: true`). Web: Web Speech API. Maliyet 0. |
| Ses kaydı | Sunucuya gönderilmez, saklanmaz. Sunucuya yalnızca `is_correct` gider (mevcut `/attempt` sözleşmesi). |
| İlk diller | Türkçe + İngilizce. Çince/Arapça/Japonca ayrı değerlendirme (Aşama 3). |
| Ücretsiz kota | Gerekmez (maliyet yok). Telaffuz herkese açık. |
| Öncelik | Önce "her seviyeye 600 kelime" görevi; mikrofon izni native olduğu için 1.1.0 mağaza sürümünde çıkar. |
| Çocuk/yaş kapısı | Yaş kapısını geçemeyen hesaplarda mikrofon özelliği kapalı. Android'de cihaz buluta düşebileceği için `requiresOnDeviceRecognition` zorunlu; desteklenmeyen dilde özellik kapalı. |
| Sürüm | App Store Connect'teki taslak 1.0.11, Clip + Telaffuz + Özbekistan bitene kadar ilerletilmeyecek. |

## 2. Mod envanteri (mevcut yapıya eşleme)

Mevcut `games.py` zaten şunları barındırıyor: `multiple_choice`, `typing`, `matching`, `listening`, `sprint`, `wordle`, `sentence_building`, `fill_blank`, `true_false`, `word_chain`, `lingo`, `grammar_sentence`. Yeni oyunların çoğu ayrı bir mod yerine mevcut akışı yeniden kullanır.

| Telaffuz etkinliği | Karşılığı | Durum |
|---|---|---|
| Dinle ve yaz (dikte) | Mevcut `listening` modu | Var, değişiklik yok |
| Dinle ve seç | `multiple_choice` + sesli okuma | Aşama 0 (OTA), yalnızca istemci |
| **Dinle ve söyle** | Yeni `speaking` modu | Backend hazır (bu branch) |
| **Gör ve söyle** | Yeni `speak_recall` modu | Backend hazır (bu branch) |
| Cümle okuma | `sentence_building` verisi + `_example_contains_word` | Aşama 2 |
| Sesli düello | `duels` altyapısı + `speaking` | Aşama 2 |
| Sesli rol yapma | `roleplay` ekranına mikrofon | Aşama 3 |
| Lexo & Lexa `listen` oyunu | Çocuk oyunu; mikrofon yok | Değişmez |

Yeni mod eklemenin sabit izi (Lingo ile aynı desen): migration → `GameMode` enum → `xp_service` (kaynak tipi + tutar) → mobil `game.tsx` → `gameStrings.ts` (dil dosyaları).

## 3. Backend (bu branch'te yapıldı)

- `supabase/migrations/142_speaking_game_modes.sql`: `game_mode` ve `xp_source_type` enum'larına `speaking`, `speak_recall`, `game_speaking`, `game_speak_recall`.
- `backend/app/schemas/games.py`: `GameMode.speaking`, `GameMode.speak_recall`.
- `backend/app/services/xp_service.py`: XP kaynakları ve tutarları: `game_speaking` 10, `game_speak_recall` 12 (listening 8, typing 8; üretim ve hatırlama gerektirdiği için üstte).
- `next-word` ve `/attempt` akışına dokunulmadı: iki mod da varsayılan dalı kullanır.
- XP kuralı değişmez: yalnızca ilk denemede doğruysa XP (`LEXIS_XP_YENI_KURALLAR.md`); bunu sunucu `game_attempts` geçmişinden hesaplar.

**Deploy sırası:** önce migration (Supabase), sonra backend. `ALTER TYPE ... ADD VALUE` değerleri ayrı çalıştırılmalı; aynı transaction içinde yeni değer kullanılmaz (bu migration kullanmıyor).

## 4. Mobil

**Yazıldı (test edilmedi):** `mobile/src/app/(app)/telaffuz.tsx` (tek dosyalık ekran: Dinle ve seç, Dinle ve söyle, Gör ve söyle), `mobile/src/lib/speechScore.ts` (puanlama, birim testleri geçti), `game.tsx` mod listesinde "Telaffuz" kartı, `expo-speech-recognition ~57.1.1` + `app.json` plugin/izin metinleri. `tsc --noEmit` yeni hata vermiyor (dashboard.tsx ve BadgeShowcase.tsx'teki 2 eski hata duruyor). Ekran metinleri 13 arayüz dilinin hepsinde var (`mobile/src/i18n/telaffuzStrings.ts`, ilk sürüm çeviri; ana dil konuşuru gözden geçirmeli).

**Dil kuralı (7 Aralık 2026, kullanıcı kararı):** Özellik her dilde görünür. Öğrenilen dilde konuşma tanıma henüz yoksa kart gizlenmez ya da silikleştirilmez; "Yakında" rozeti ve açıklama gösterilir. Şu an konuşma etkinlikleri yalnızca Türkçe ve İngilizce öğrenenlere açık; diğer 11 dil "Yakında" görür. "Dinle ve seç" tüm dillerde çalışır. Çocuk hesabı ve cihaz desteği yokluğu dilden bağımsız engellerdir, kartı kapatır.

**Tasarım kararları:** Her kelimede yalnızca ilk deneme sunucuya gider; sonraki denemeler serbest pratiktir (XP kuralı). Ses tanıma cihaz içi zorunlu; desteklenmiyorsa konuşma etkinlikleri kapalı. Yaş cevabı yoksa ya da çocuk ise kapalı. "Dinle ve seç" mevcut `multiple_choice` oturumunu kullanır (yeni backend modu gerekmez).

**Web (yazıldı, test edilmedi):** `web/src/app/(app)/telaffuz/page.tsx`, Web Speech API. Web'de cihaz içi tanıma garantisi yok (Chrome sesi sağlayıcının sunucusuna gönderebilir); bu yüzden konuşma etkinliklerinden önce bilgilendirme + "13 yaşında veya daha büyüğüm" onayı alınır (localStorage `lexis_speech_consent_v1`). Web'de yaş kapısı olmadığı için bu onay mobildeki yaş ekranının yerini tutan zayıf bir önlemdir; hukuki/mağaza değerlendirmesinde gözden geçirilmeli. Firefox'ta konuşma tanıma yoktur, tarayıcı notu gösterilir. `web/src/lib/speechScore.ts` ve `telaffuzStrings.ts` mobil dosyaların kopyasıdır; ortak değişiklikte ikisini birlikte güncelle.

**Lexo & Lexa "Dinle ve Bul" (yazıldı):** `mobile/.../lexo-listen.tsx` ve `web/.../lexo-games/listen/page.tsx`; cihaz TTS'i (İngilizce), 6 tur, mikrofon yok. `listen` oyunu `cartoon.py::GAME_IDS` içine eklendi; bu, "tüm oyunları oyna" rozetini (`lexo_all_games`) kazanmak için bu oyunun da oynanmasını gerektirir (mevcut rozetler etkilenmez). `gamesT` yalnızca TR/EN metin içerir (mevcut yapı).

**Kalan işler:** cümle okuma, sesli düello, sesli rol yapma (Aşama 2/3), gerçek cihaz ve tarayıcı testi (TR/EN, izin reddi, uçak modu), mağaza gizlilik formları, çevirilerin ana dil gözden geçirmesi.

### 4.1 Ayrıntılar (plan)

**Paket ve izinler (native, mağaza sürümü gerekir):**
- `mobile/package.json`: `expo-speech-recognition` ekle.
- `mobile/app.json` → `plugins`: `expo-speech-recognition` plugini; iOS `NSMicrophoneUsageDescription` ve `NSSpeechRecognitionUsageDescription`, Android `RECORD_AUDIO`. İzin metinleri `app.json` içinde yazılır (en az TR + EN; çok dilli izin metni gerekip gerekmediği mevcut `app.json` yapısına bakılarak netleştirilecek).
- Yeni EAS build gerekir. OTA yetmez (`runtimeVersion` değişir).

**Ekranlar:**
- `mobile/src/app/(app)/game.tsx` (2673 satır): `gameMode` listesine `speaking` ve `speak_recall` ekle. `speaking` mevcut `listening` bloğunu (`Speech.speak`, otomatik seslendirme) kullanır; yazma kutusu yerine mikrofon butonu gelir. `speak_recall` `typing` yerleşimini kullanır; yazma kutusu yerine mikrofon.
- Mod seçim listesi (`modeListeningLabel` civarı): iki yeni kart.
- `mobile/src/i18n/gameStrings.ts`: yeni etiketler (mod adı, "Mikrofona dokun ve söyle", "Tekrar dene", izin reddedildi, bu dilde desteklenmiyor). 13 dilin hepsi.
- Mobil geri butonu standardı: mavi, tam genişlik, sayfanın altında, bir önceki ekrana döner.
- Web: `web/src/app/(app)/game/page.tsx` aynı mantık (Web Speech API); tarayıcı desteği yoksa mod gizlenir.

**Puanlama (istemci):**
1. Tanıyıcıdan en fazla 5 alternatif iste (`maxAlternatives`).
2. Metni normalize et: küçük harf, noktalama ve (dile göre) aksan temizliği. Türkçe için `tr` yerelinde küçük harfe çevir (`İ`/`ı`).
3. Hedef kelime ile her alternatif arasında normalize Levenshtein benzerliği hesapla.
4. Kabul eşiği: 3 harf ve altı tam eşleşme; 4+ harfte benzerlik ≥ 0.8; alternatiflerden herhangi biri eşikten geçerse doğru.
5. 0–100 puanı ekranda göster; `is_correct` yalnızca eşiğe göre `/attempt`'e gider.
6. Bu ölçüm "anlaşıldın mı"yı ölçer. Hece düzeyinde telaffuz analizi değildir (Aşama 3, ücretli servis).

**Bilinen sınırlar:**
- On-device tanıma dil/cihaza göre değişir; uygulama açılışta desteği sorgulamalı ve desteklenmeyen dilde modu gizlemeli.
- İstemci `is_correct`'i gönderdiği için typing/listening ile aynı güven modeline sahip. Sömürü riski görülürse Faz 2'de günlük yumuşak XP tavanı eklenir (bkz. `LEXIS_XP_YENI_KURALLAR.md` §3).

## 5. Aşamalar

| Aşama | İçerik | Dağıtım |
|---|---|---|
| 0 | "Dinle ve seç" etkinliği; mevcut oyunlara "ses ile oyna" seçeneği | OTA |
| 1 | `speaking` + `speak_recall` (TR/EN), izinler, web desteği | 1.1.0 mağaza sürümü |
| 2 | Cümle okuma (zayıf kelimeyi renkle göster), SRS bağlantısı, sesli düello, günlük görevler | OTA |
| 3 | Sesli rol yapma, hece düzeyi puanlama, ek diller (Çince/Arapça/Japonca ayrı değerlendirme) | Sürüme göre |

## 6. Mağaza ve gizlilik

- On-device modda ses cihazdan çıkmaz. Yine de Android'de sistem tanıyıcısı buluta düşebilir; Play Veri Güvenliği formu ve App Store gizlilik etiketi doldurulmadan önce gerçek cihazda ağ trafiği ile doğrulanmalı.
- Yaş kapısını geçemeyen hesaplarda mikrofon özelliği kapalı kalır.
- Yaş derecelendirmesi (9+ hedefi) cevapları mikrofon/ses toplama sorularını etkileyebilir; 1.0.11 taslağını göndermeden önce bu cevaplar güncellenmeli.

## 7. Test kontrol listesi

- iOS ve Android gerçek cihazda TR ve EN: doğru söyleme, yanlış söyleme, sessizlik, gürültü.
- İzin reddedilince akış çökmemeli, yazma moduna yönlendirmeli.
- Uçak modunda on-device tanıma çalışıyor mu?
- İkinci denemede XP verilmiyor (sunucu kuralı).
- Migration 142 prod'a uygulandıktan sonra `POST /games/sessions` ile `mode=speaking` 201 dönmeli.
