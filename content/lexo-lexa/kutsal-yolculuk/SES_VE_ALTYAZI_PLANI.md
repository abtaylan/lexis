# Kutsal Yolculuk: Çift Dilli Ses ve Altyazı Planı

## Gereksinim
- Her bölüm için 2 seslendirme: İngilizce (EN) ve Türkçe (TR).
- Altyazı özelliği: EN anlatımda TR altyazı, TR anlatımda EN altyazı.
- Altyazılar varsayılan kapalı. Kullanıcı işaretleyince (toggle) görünür.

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
- **Altyazı:** Videoya gömülmez. Platformdan ayrı altyazı parçası olarak yüklenir (YouTube: .vtt/.srt altyazı dosyası; altyazı simgesiyle açılır/kapanır). EN videoya TR parçası, TR videoya EN parçası.
- Kitap okuyucuda altyazı seçeneği yine cümle tabanlı JSON ile çalışır (bölüm 4).
