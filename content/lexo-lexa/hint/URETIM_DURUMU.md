# Hint Yolunda — Üretim Durumu ve Yayın Günü Listesi (15 Aralık 2026)

Kural (Bozkır kalıbı): önce EN+TR metin; sonra EN ses ve DB yükleme (kapalı); video, oyun kelimeleri ve vitrin işleri "zamanı gelince"; yayın günü birlikte açılış.

## Durum (15 Aralık 2026, akşam)
**Hint (Hikâye 7) dijital kitap olarak YAYINDA.** Metin, ses, DB, rozetler, kod ve landing tamam; yalnız çizgi film videoları ve bazı görseller kaldı.

| Parça | Durum |
|---|---|
| Metin EN + TR (S55–S63, 90 bölüm) | tamam; build uyarısı 0, tr_check TAMAM. S57E4'te Bihzad figürsüz (perde ardından fırça tutan el ve ses) yapıldı |
| EN ses | 90 mp3 üretildi ve `book-audio` kovasına yüklendi (90 dosya) |
| DB | `yukle_hint.py` ile yüklendi; 9 kitap + 90 bölüm yayında; doğrulama 90/90/0/90/90/90 (bölüm, EN ses, TR ses, TR metin, yayın, quiz) |
| Rozetler | migration 153 uygulandı (`lexo_season_55`…`63`) |
| Kod | backend `STORIES`, web/mobil `STORY_COUNT=7`, landing; `tsc` landing/web temiz, mobilde yalnız ilgisiz (Sınavlar) hatalar |
| Landing | Hikâye 2–7 kartları `live`; hikâye seçici kaydırılabilir şerit; sezon "Yakında" etiketi kaldırıldı |

## Kalanlar
1. Çizgi film videoları (EN, altyazısız); kredi harcayan araç kullanmadan önce Behçet'e sor.
2. Oyun içeriği `python oyun_icerik_hint.py --yaz` (ayrı onayla; oyun havuzuna yazar).
3. Okuyucu sahne/karakter sanatı (`BookCast`, `castArt`): Hint dönemi giyim, kubbe, bahçe, çini.
4. Sticker ve Atölye paketleri (Hint için yapılmadı).
5. Doğrulanmayan noktalar: S59E8 (1920'ler Hindistan yardım aralığı), S60 Delhi anlatıları (yalnız genel kaynaklarla kontrol edildi).
6. Zeynep adı Bozkır S49 vaha çocuğuyla çakışıyor (farklı kurgusal kişi); gerekirse yeniden adlandır.
7. Hikâye 8 köprüsü: S63E10 son satırı "denizin öte yanı"; S64E1 buradan devam etmeli.

## Açık kararlar
SERI_BELGESI.md §9. Not: Zeynep adı Bozkır S49 vaha çocuğuyla çakışıyor (farklı kurgusal kişi); gerekirse yeniden adlandır.

## Güvenlik
Supabase Secret key sohbete yapıştırılmışsa yenile (rotate).
