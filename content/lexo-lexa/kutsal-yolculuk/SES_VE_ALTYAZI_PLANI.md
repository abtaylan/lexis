# Kutsal Yolculuk: Çift Dilli Ses ve Altyazı Planı

## Gereksinim
- Her bölüm için 2 seslendirme: İngilizce (EN) ve Türkçe (TR).
- Altyazı: **yalnızca çizgi filmde** (EN anlatımda TR altyazı, TR anlatımda EN altyazı). Dijital kitapta altyazı yok (4 Aralık kararı).

## 1. Metin formatı (Türkçe çeviri)
Her sezon dosyasının yanına `season-XX.tr.txt` eklenir. Yapı EN dosyayla birebir aynı olur:
- Aynı `=== SxEy | Başlık | Seviye` başlığı. Başlık Türkçe olur, bölüm kodu aynı kalır.
- `@text` bloğunda paragraf sayısı ve her paragraftaki cümle sayısı EN ile aynı olur. Altyazı eşlemesi cümle düzeyinde yapılacağı için bu şart.
- `@words` öğrenilecek İngilizce kelimeleri aynen korur. Tanım ve örnek alanları Türkçe olur.
- `@quiz` soruları ve şıkları Türkçe olur. Doğru şık EN ile aynı sırada kalır.
- Dinî ifadeler tutarlı çevrilir ("peace be upon him" = "aleyhisselam" / "sallallahu aleyhi ve sellem"), özel adlar Türkçe yazımıyla (Kudüs, Halep, Şam, Medine, Mekke).

Doğrulama: `build_book.py` benzeri bir kontrol, EN ve TR dosyalardaki paragraf ve cümle sayılarını karşılaştırır, uyuşmazlıkta hata verir.

## 2. Ses üretimi
- EN: mevcut hat (`ses_uret_kitap.py`, edge-tts en-US-JennyNeural, -8%).
- TR: aynı betik, Türkçe ses (örn. tr-TR-EmelNeural). Sesi kullanıcı onaylayacak.
- Her cümle için ayrı zaman bilgisi alınır (edge-tts cümle/kelime sınırı olayları). Çıktı: bölüm başına `.mp3` + `.vtt`/`.json` zaman dosyası.
- Çıktılar `book-audio` bucket'ına: `kutsal-yolculuk/{en|tr}/SxEy.mp3`.

## 3. Altyazı eşleme
- EN sesin zaman çizelgesi EN cümlelerle, TR sesin zaman çizelgesi TR cümlelerle üretilir.
- EN anlatımda gösterilen TR altyazı: cümle `i` için TR cümle `i`, EN sesin cümle `i` zamanlamasıyla.
- TR anlatımda gösterilen EN altyazı: cümle `i` için EN cümle `i`, TR sesin cümle `i` zamanlamasıyla.
- Bu yüzden her cümle çifti birbirinin karşılığı olmalı (bkz. bölüm 1).

## 4. Veri tabanı (öneri, `series='kutsal-yolculuk'`)
- `cartoon_book_chapters`: `text_tr`, `title_tr`, `audio_url_en`, `audio_url_tr`, `subs_en` (jsonb: cümle + başlangıç/bitiş), `subs_tr` (jsonb).
- Mevcut Hikâye 1 satırlarına dokunulmaz; yeni sütunlar boş kalabilir.

## 5. Arayüz
- Okuyucuda dil seçici: "EN anlatım / TR anlatım".
- "Altyazı" onay kutusu, varsayılan kapalı, tercih hatırlanır.
- Video üretiminde (günlük görev) iki ayrı sürüm: EN ses + TR altyazı ve TR ses + EN altyazı. Altyazıyı gömmek mi yoksa platformun altyazı parçası olarak yüklemek mi gerektiği kullanıcıyla netleştirilecek. Hikâye 1 videoları altyazısızdı.

## 6. Sıra
1. TR çeviri: S10→S18, sezon sezon (yaklaşık 35.000 sözcük). Kontrol betiğiyle doğrulanır.
2. TR ses seçimi ve deneme bölümü.
3. Ses ve zaman dosyaları (EN ve TR).
4. DB sütunları, yükleme, okuyucu arayüzü.
5. Video hattına çift dil ve altyazı adımı.

## Kararlar (4 Aralık 2026)
- **Türkçe sürümde kelime ve quiz:** Quiz soruları ve şıkları Türkçe olacak, İngilizce sürümle aynı yapıda. Türkçe izleyen çocuklar ve Türkçe öğrenenler soruları Türkçe görecek. Tanımlar Türkçe. Hedef kelimelerin kendisi (İngilizce) metinde korunur.
- **Türkçe ses:** Günlük kelime videolarındaki ses: `tr-TR-EmelNeural`, hız `-8%` (`video-studio/ses_uret.py`). İngilizce ses de aynı betikteki `en-US-JennyNeural`, `-8%`. Böylece iki dil aynı hatla ve aynı hızla üretilir.
- ~~Altyazı videoya gömülmez~~ **Güncellendi (4 Aralık, öğleden sonra):** Altyazı çizgi filme gömülür (burned-in). Kaynak: DB'deki cümle hizalı EN↔TR metin + ses zaman çizelgeleri (`timeline` / `timeline_tr`).
- Dijital kitapta altyazı yok; okuyucuda yalnızca anlatım dili seçilir (EN/TR), TR düğmesi yalnızca TR sesi olan bölümde görünür.

## Durum (4 Aralık 2026, öğleden sonra)
- **Metin:** TR çeviri S10–S18 bitti (`tr_check.py` hepsinde TAMAM); `build_tr.py` → `season-NN.tr.json` (EN ile cümle cümle hizalı).
- **DB:** migration `138_book_bilingual_columns`. Yeni kolonlar: `title_tr`, `paragraphs_tr`, `words_tr`, `quiz_tr`, `audio_path_tr`, `audio_duration_ms_tr`, `timeline_tr`. `subs_en/subs_tr` yok; çizgi film altyazısı cümle eşleşmesinden türetilir.
- **Yükleme:** `yukle_ky.py` (varsayılan kapalı, `--yayinla` ile açılır). S10–S18 yüklendi ve yayında (90 bölüm, EN metin + TR metin).
- **EN ses:** S10–S18 tamam (`audio/en`, Storage `kutsal-yolculuk/en/`).
- **TR ses:** Yalnızca **S10 (10 bölüm)** hazır ve yayında (`audio/tr/s10e01–10.mp3`, `season-10.audio.tr.json`). Üretim: vidIQ Derya sesi (voiceId `NNn9dv8zq2kUo7d3JSGG`), `vidiq_to_ky.py` ile cümle boşlukları (0,30 sn cümle, 0,80 sn paragraf, 1,00 sn başlık sonrası) eklenerek kesilir. TTS girişinde `Lexa`→`Leksa`, `Lexo`→`Lekso` düzeltmesi yapılır (görünen metin değişmez).
- **TR ses planı:** S11–S18 (80 bölüm, ~4.700 kredi) vidIQ kredisi yenilenince (2 Ocak 2027) üretilecek. Edge TTS ile üretilecekse önce `ses_uret_ky.py`'ye Lekso/Leksa değişimi eklenmeli.
- **Web okuyucu:** Açık kitap tasarımı, bölüm başına özel sahne kapağı (`BookSceneKY.tsx`), EN/TR anlatım seçici (TR yalnızca TR sesi varsa), altyazı yok.
- **Oyun:** S10–S18 kelimeleri (450) ve hikâyeleri (90) `backend/app/data/lexo_game_content.json` dosyasına `oyun_icerik_ky.py` ile eklendi (S1–S9 ile toplam 900 kelime, 180 hikâye). Hikâye Sırası oyunu KY için yayındaki kitap bölümlerini sayar.
- **Mobil:** Dijital kitap okuyucusu mobilde yok; 1.0.10 build'iyle eklenecek, aynı alanlar kullanılacak.
