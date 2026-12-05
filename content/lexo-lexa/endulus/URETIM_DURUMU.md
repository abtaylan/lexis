# Endülüs — Üretim Durumu ve Yayın Günü Listesi (6 Aralık 2026)

İçerik (S19–S27, EN+TR, plan, doğrulama) tamam. Video, ses, kitap sahneleri ve oyun kelimeleri "zamanı gelince" eklenecek; o zamana kadar Endülüs web portal, landing ve mobilde **Yakında** olarak görünür.

## Hazır (repoda)
| Parça | Dosya / yer | Durum |
|---|---|---|
| Metin EN + TR (hizalı) | `season-19..27.txt`, `.tr.txt` | tamam |
| Kitap JSON (EN, TR) | `season-NN.json`, `season-NN.tr.json` | üretildi, kelime tekrarı uyarısı 0 |
| Üretim betikleri | `build_tr.py`, `tr_check.py`, `ses_uret_endulus.py`, `yukle_endulus.py`, `oyun_icerik_endulus.py` | hazır (ses/yükleme çalıştırılmadı) |
| Karakterler | `gorseller/karakterler/*.svg` (35), `karakterler.html` | hazır (PNG için playwright gerekir) |
| Tasarım ve ses planı | `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md` | hazır |
| Landing | `LexoLexa.tsx`: Hikâye 3 sekmesi, "YAKINDA" | eklendi (13 dil başlıkları) |
| Web portal | Lexo & Lexa sayfası 3. hikâye kartı; Dijital Kitap vitrininde Endülüs kartı (kapak `book-covers/endulus.svg`) | eklendi, Yakında |
| Mobil | Lexo & Lexa ekranı 3. hikâye kartı; Dijital Kitap serisi | eklendi, Yakında |
| Backend | `cartoon.py`: `STORIES` içinde endulus; Hikâye Sırası oyunu yayındaki endulus kitaplarını da sayar | hazır |

"Yakında" mantığı: DB'de `endulus` kitapları yayında değilken (RLS) kart soluk ve "Yakında" görünür; bölümler yayına alınınca kendiliğinden açılır.

## Zamanı gelince (sırayla)
1. **EN ses:** `python ses_uret_endulus.py --sezon 19 --only 1 --dil en` ile dene, sonra tüm sezonlar.
2. **TR ses:** vidIQ Derya ile (Kutsal Yolculuk S11–S18 TR sesinden sonra; Ocak 2027 kredi). Kesme ve zaman çizelgesi için `kutsal-yolculuk/vidiq_to_ky.py` kalıbı kopyalanacak.
3. **DB yükleme (kapalı):** `$env:SUPABASE_URL`, `$env:SUPABASE_SERVICE_KEY`, sonra `python yukle_endulus.py`. Ses yoksa `--ses-yok`.
4. **Web okuyucu:** `BookSceneKY.tsx` kalıbıyla `BookSceneEndulus` (bölüm başına sahne planı), `BookCast.tsx` isim listesi ve kıyafet kuralı, `castArt.ts` üretimi (`cast_ts_uret.py` kalıbı); S27 ve camili sezonlarda başörtüsü kuralı.
5. **Mobil okuyucu:** 1.0.10 build'iyle birlikte (Kutsal Yolculuk ile aynı alanlar).
6. **Oyun:** `python content/lexo-lexa/endulus/oyun_icerik_endulus.py --yaz` (450 kelime, 90 hikâye). Oyun havuzu yayın durumuna bakmaz; bu yüzden yayın gününe saklandı.
7. **Çizgi film:** günlük bölüm üretim görevi Hikâye 2 bitince Endülüs'e geçirilir; EN ve TR ayrı video, alt yazı yok; yalnızca YouTube, Instagram, Facebook.
8. **Yayına alma:** `python yukle_endulus.py --yayinla` (veya sezon sezon `--sezon 19 --yayinla`); landing'de ilgili sezon kartının "Yakında" etiketini ve sezon bilgisini güncelle.
9. **Kapak:** `web/public/book-covers/endulus.svg` geçici tasarım; kesin kapak (Mezquita kemeri, Elhamra, Karaviyyin, yeşil defter) çizim aşamasında değerlendirilecek.

## Açık kararlar (Behçet)
- **Resimler Kitabı (S21):** onaylandı, Kutsal Yolculuk ile bağlantısı olacak; bağlantının biçimi belirlenmedi.
- **Uzun film ve Hikâye 4/5:** ayrı sohbetlerde.
