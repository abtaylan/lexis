# Hint Yolunda — Üretim Durumu ve Yayın Günü Listesi (15 Aralık 2026)

Kural (Bozkır kalıbı): önce EN+TR metin; sonra EN ses ve DB yükleme (kapalı); video, oyun kelimeleri ve vitrin işleri "zamanı gelince"; yayın günü birlikte açılış.

## Hazır (repoda; henüz commit edilmedi)
| Parça | Dosya / yer | Durum |
|---|---|---|
| Plan ve kurallar | `PROJE.md`, `SERI_BELGESI.md`, `SEZON_PLANI.md`, `DOGRULAMA_LISTESI.md`, `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md`, `KAPSAM_SUREC.md`, `TASLAK_ORIJINAL.md` | tamam |
| Metin EN + TR | `season-55.txt` / `.tr.txt` | **S55–S63 tamam (9 sezon, 90 bölüm)** (her biri 10 bölüm, build uyarısı 0, tr_check TAMAM) |
| Metin S63 | `season-63.txt` + `.tr.txt` | TAMAM (build 0 uyarı, tr_check TAMAM). Hikâye 8 köprüsü: son satır "denizin öte yanı" |
| Kitap JSON | `season-55.json`, `season-55.tr.json` | S55–S63 var; diğerleri metinle birlikte |
| Üretim betikleri | `build_tr.py`, `tr_check.py`, `ses_uret_hint.py` (NUM 0–63), `yukle_hint.py`, `oyun_icerik_hint.py` | uyarlandı; S55 ile kuru çalıştırıldı |
| Karakterler | `gorseller/karakterler_uret.py` → `karakterler/*.svg` (23 kart) | üretildi; 6 kart gözle kontrol edildi |
| Kapak | `web/public/book-covers/hint.svg` | yapıldı, render kontrol edildi |
| Backend `STORIES` | `backend/app/api/routes/cartoon.py` (story 6, `hint`, 55, 9) | eklendi |
| Web/mobil/landing metinleri | `cartoonApi.ts`, `mobile/.../cartoon.ts`, `bookApi.ts`, `books.ts`, landing 3 dosya | eklendi; landing `tsc` temiz |
| Rozetler | `supabase/migrations/153_lexo_story_badges_hint.sql` | yazıldı, **uygulanmadı** (Behçet'in onayı gerekir) |
| `.gitignore` | `hint/audio/`, `hint/audio_dry/` | eklendi |

## Zamanı gelince (sırayla)
1. Metin: TAMAM. Sıradaki: ses (ses_uret_hint.py, Behçet'in PC'sinde), DB yükleme, oyun içeriği (yayın günü), çizgi film.
2. EN ses (`ses_uret_hint.py`, Behçet'in PC'sinde), sonra DB yükleme kapalı (`yukle_hint.py`).
3. Rozet migration 153'ü uygula (onayla).
4. Web ve mobil okuyucu sahneleri / karakter sanatı (`BookCast`, `castArt`): kalpak yerine Hint dönemi giyim, kubbe, bahçe, çini.
5. Oyun içeriği `oyun_icerik_hint.py --yaz` (yayın günü).
6. Çizgi film (EN, altyazısız) zamanı gelince.
7. Yayın günü: `cartoon_books` VE `cartoon_book_chapters` yayınla (rehber §6 SQL); doğrulama 90/90/0/90/90/90.

## Açık kararlar
SERI_BELGESI.md §9. Not: Zeynep adı Bozkır S49 vaha çocuğuyla çakışıyor (farklı kurgusal kişi); gerekirse yeniden adlandır.

## Güvenlik
Supabase Secret key sohbete yapıştırılmışsa yenile (rotate).
