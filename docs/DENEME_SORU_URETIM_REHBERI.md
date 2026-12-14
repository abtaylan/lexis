# YDS / YÖKDİL deneme sorusu üretim rehberi (Gemini vb.)

Her deneme TEK JSON dosyası (80 soru): `backend/app/data/mock_exams/<tür>-<dil>[-<alan>]-<no>.json`
Örnekler: `yds-en-02.json`, `yokdil-en-fen-01.json`, `yokdil-en-saglik-01.json`, `yokdil-en-sosyal-01.json`.
Örnek dosya: `yds-en-01.json`. Yüklemeden önce denetle:
`python backend/scripts/check_mock_json.py backend/app/data/mock_exams/yds-en-02.json`
Sunucu açılışında dosya otomatik yüklenir (aynı deneme zaten 80 satırsa atlanır).

## Biçim
```json
{"exam_type":"yds","lang":"en","field":null,"mock_no":2,"source":"gemini","questions":[
 {"position":1,"category":"vocab","group":null,"passage":null,"question_text":"...",
  "options":[{"id":"a","text":"..."},{"id":"b","text":"..."},{"id":"c","text":"..."},{"id":"d","text":"..."},{"id":"e","text":"..."}],
  "correct":"c","explanation":"Türkçe, 1-2 cümle."}]}
```
YÖKDİL için `"exam_type":"yokdil"` ve `"field":"fen"|"saglik"|"sosyal"`.

## Kategori dağılımı (sıra bu sırayla, position 1..80)
YDS: vocab 6, grammar 10, cloze 10 (2 metin × 5), sentence_completion 10, translation_en_tr 3, translation_tr_en 3,
reading 20 (4 metin × 5), dialogue 5, close_meaning 4, paragraph_completion 4, irrelevant_sentence 5.
YÖKDİL: vocab_grammar 20, cloze 10, sentence_completion 11, translation_en_tr 6, translation_tr_en 6,
paragraph_completion 6, irrelevant_sentence 6, reading 15 (3 metin × 5). Metinler alanın konusunda (fen/sağlık/sosyal).

## Kurallar
- Tam 5 şık (a–e), tek doğru; doğru şıkların konumu dengeli dağılsın.
- cloze/reading: aynı metindeki 5 soruya aynı `group` değeri ve aynı `passage`; cloze sorusu "Blank (1)" biçiminde.
- irrelevant_sentence: `passage` içinde (I)–(V) numaralı 5 cümle; şıklar sırayla "I","II","III","IV","V".
- Gerçek ÖSYM sorusu/telifli metin kopyalama; özgün yaz. Gemini çıktısındaki doğru şıkları MUTLAKA bir kez daha kontrol et.

## Canlı sınav soruları (rezerv havuz)

Canlı sınavın 80 sorusu deneme havuzundan AYRI yazılır (aynı JSON biçimi, aynı kategori dağılımı). Yükleme (admin token ile):

1. `POST /api/v1/live/admin/schedule-year` `{"year": 2027}` → yıl için 16 sınav açar (4 sezon × YDS + YÖKDİL Fen/Sağlık/Sosyal; Şubat/Mayıs/Ağustos/Kasım; her biri için 3 pazar 10:00 anket seçeneği, anket ilk tarihten 5 gün önce kapanır).
2. `GET /api/v1/live/exams` → sınav `id`'lerini al.
3. `POST /api/v1/live/admin/exams/{id}/questions` `{"questions": [ ...80 soru... ]}` → sorular yüklenir (dağılım doğrulanır).
4. İsteğe bağlı: `/admin/exams/{id}/poll` (seçenekleri değiştir), `/admin/exams/{id}/schedule` (tarihi anketsiz sabitle), `/admin/exams/{id}/cancel`.

Kural: soru yüklenmeden sınav "Sorular hazırlanıyor" görünür ve kimse giremez.
