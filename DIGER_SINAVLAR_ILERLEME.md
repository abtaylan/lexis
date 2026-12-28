# Diger Sinavlar (IELTS / TOEFL ve digerleri) - ilerleme ve devam notu (27 Aralik 2026)

## Bitenler
- Backend: cert_profiles.py (ielts, toefl), cert_mocks.py (/api/v1/cert-mock), exam_analysis.py, scripts/cert/upload_cert_mock.py
- Web: web/src/app/(app)/cert-mock/[exam]/page.tsx, ExamAnalysisPanel, ExamFlow butonu
- Mobil: mobile/src/app/(app)/cert-mock.tsx, components/exams/ExamAnalysisPanel.tsx, api/mock.ts (certMockApi), ExamFlowScreen butonu
- Icerik (backend/app/data/cert_exams/): ielts-1.json ... ielts-4.json (her biri 40 okuma + 40 dinleme + 2 yazma, etiketli)

## Icerik yazim akisi (hizli)
1. backend/app/data/cert_exams/src/ielts-N/ altina reading.txt, listening.txt, writing.txt yaz (bicim: src/txt2json.py basindaki aciklama)
2. cd backend/app/data/cert_exams/src ; python txt2json.py ielts N ; python build_cert_mock.py ielts N
   (build dogrular: sayilar, secenekler, aciklama >= 25 karakter, etiketler; cikti ../ielts-N.json)
3. Yukleme (kullanici calistirir): python scripts/cert/upload_cert_mock.py app/data/cert_exams/ielts-N.json --yaz  (--yaz'siz kuru calisma)

## Kalanlar
- IELTS 5-10
- TOEFL 1-10: build_cert_mock.py icinde NEED['toefl'] = reading 30 / listening 30 / writing 7 (2 gorev + 5 'Build a Sentence' MCQ, category 'structure'), ek etiketler gerekebilir. Profil cert_profiles.py'de hazir.
- Diger 14 sinav (Goethe, TestDaF, DELE, SIELE, DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapca): her biri icin dogrulanmis profil + dil/TTS + denemeler. Olcek cok buyuk (140 deneme); once her sinavdan 1-3 deneme ile baslamak onerilir.
- Son tur: calistirma testleri (backend, UI, uctan uca), dil secici (es/it/fr/ar) kontrolu, Vercel deploy kontrolu.
- Kural: mock_generator.py ve kredi harcayan arac onaysiz kullanilmaz.

## Yukleme oncesi zorunlu migration (27 Aralik 2026)
mock_questions.exam_type kisiti yalnizca yds/yokdil kabul ediyordu. IELTS/TOEFL/diger sinavlar yuklenmeden once
Supabase SQL Editor'de `backend/scripts/cert/migration_mock_exam_types.sql` bir kez calistirilmali.
Sonra: `python scripts/cert/upload_cert_mock.py app/data/cert_exams/ielts-N.json --yaz` (N=1..10).
IELTS 1-10 TAMAM (ielts-1..10.json). Siradaki: TOEFL 1.

## TOEFL (27 Aralık 2026)
- TOEFL Mock 1–10 yazıldı ve doğrulandı (her biri 67 madde): backend/app/data/cert_exams/toefl-1..10.json
- Yükleme (kullanıcı çalıştırır, backend/ içinden): `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/toefl-$i.json --yaz }`
- Sıradaki: diğer 14 sınav (Goethe, TestDaF, DELE, SIELE, DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapça) için profil + 1–3 mock.

## Diğer 14 sınav — altyapı (27 Aralık 2026)
- Genel tam deneme altyapısı eklendi: cert_profiles.py (goethe profili, lang=de), build_cert_mock.py (NEED + LANG tablosu), web/mobil CERT_LANG (sesli okuma dili + hasMock listesi).
- Yeni sınav eklemek için: (1) cert_profiles.py'ye profil, (2) build_cert_mock.py NEED/LANG, (3) web+mobil CERT_LANG ve ExamFlow hasMock listesi, (4) içerik src/<exam>-N/.
- Goethe B2: resmi süreler doğrulandı (Lesen 65 dk, Hören ~40 dk, Schreiben 75 dk; Sprechen yok). Madde sayıları Lexis uyarlaması (30/30/2).
- Goethe Mock 1 ve 2 yazıldı ve doğrulandı (62 madde). Yükleme: python scripts/cert/upload_cert_mock.py app/data/cert_exams/goethe-1.json --yaz
- Kalan: Goethe 3–10, TestDaF, DELE, SIELE, DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapça. Almanca/İspanyolca vb. metinler için ana dil konuşuru kontrolü önerilir.


## Goethe B2 tamamlandı (27 Aralık 2026)
- Goethe Mock 1–10 hazır (her biri 62 madde: Okuma 30, Dinleme 30, Yazma 2). Mock 1–2 DB'de, 3–10 yüklenmeyi bekliyor.
- Kullanıcı kararı: her sınav 10'lu deneme olarak üretilecek.
- Sıradaki: TestDaF, DELE, SIELE, DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapça (her biri için önce resmî format doğrulaması + profil, sonra 10 mock).

## TestDaF tamamlandı (27 Aralık 2026)
- TestDaF Mock 1–10 hazır (okuma 30, dinleme 30, yazma 1 görev; her biri 61 madde). Profil `cert_profiles.py`, build ayarları `build_cert_mock.py`, ön yüz bağlantıları (web/mobil CERT_LANG, ExamFlow hasMock) eklendi.
- Yükleme bekliyor: `testdaf-1.json … testdaf-10.json`.
- Kalan sınavlar (her biri 10 deneme): DELE, SIELE, DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapça.

## DELE B2 tamamlandı (27 Aralık 2026)
- DELE B2 Mock 1–10 hazır (her biri 68 madde: okuma 36, dinleme 30, yazma 2 görev). Yükleme bekliyor.
- Ön yüz: CERT_LANG (web+mobil) ve hasMock (ExamFlow, ExamFlowScreen) içine `dele` eklendi.
- Kalan: SIELE, DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapça.

## SIELE Global tamamlandı (27 Aralık 2026)
- Format: Okuma 60 dk / 38 madde (5 görev, A1→C1), Dinleme 55 dk / 38 madde (6 görev), Yazma 2 görev; konuşma yok.
- Profil: `backend/app/services/cert_profiles.py` → `siele`.
- İçerik: `backend/app/data/cert_exams/siele-1.json … siele-10.json` (kaynak: `src/siele-N/`), her biri 78 madde.
- Ön yüz: web + mobil `CERT_LANG` (siele: es) ve `hasMock` listesine `siele` eklendi.
- Yükleme: `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/siele-$i.json --yaz }`
- Sıradaki: DELF, TCF, CELI, CILS, JLPT, HSK, TOPIK, NT2, CAPLE, CELPE-Bras, TORFL, Arapça.

## DELF B2 tamamlandı (27 Aralık 2026)
- DELF B2 Mock 1–10 hazır (`backend/app/data/cert_exams/delf-1.json … delf-10.json`), her biri 43 madde: Okuma 22 (2×11), Dinleme 20 (2×10, transkript TTS), Yazma 1 görev (60 dk, 250+ kelime, model cevaplı).
- Profil: `cert_profiles.py` → `delf`; derleyici: `build_cert_mock.py` NEED/LANG; ön yüz: CERT_LANG ve hasMock'a `delf` eklendi.
- Konuşma (production orale) kapsam dışı. Metinler yerel doğrulama olmadan hazırlanmıştır.
- Yükleme: `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/delf-$i.json --yaz }`

## TCF Tout public (fr) — Deneme 1–10 HAZIR
- Biçim: Okuma 29 + Dinleme 29 + Yapılar 18 (yazma aşamasında "Cümle kurma") + Yazma 3 görev (60/120/120 kelime). Konuşma yok.
- Dosyalar: backend/app/data/cert_exams/tcf-1.json … tcf-10.json (her biri 79 madde, derleme OK)
- Yükleme: `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/tcf-$i.json --yaz }`
- Not: İçerik Claude tarafından yazıldı; anadil gözden geçirmesi önerilir.

## CELI 2 (B1) — Mock 1-10 (tamam)
- Format: Okuma 30 (5/10/10/5), Dinleme 20 (5/10/5), Yazma 2 görev (e-posta 60 kelime + kompozisyon 100 kelime); sözlü bölüm dahil değil.
- Dosyalar: `backend/app/data/cert_exams/celi-1.json … celi-10.json` (kaynak: `src/celi-N/`), profil `cert_profiles.py` içinde "celi".
- Yükleme: `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/celi-$i.json --yaz }`
- Not: metinler yerli uzman gözden geçirmesi önerilir.

## CILS Due (B2) — 10 deneme tamam
- Format: Okuma 30 (3 metin x 10) + Dinleme 24 (3 x 8, transcript TTS) + Yapılar 20 + Yazma 2 görev = 76 madde.
- Dosyalar: `backend/app/data/cert_exams/cils-1..10.json`, kaynak `src/cils-N/`.
- Yükleme (backend klasöründen): `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/cils-$i.json --yaz }`
- Not: İçerik ana dili İtalyanca olan bir uzman tarafından gözden geçirilmeli.

## JLPT N2 — 10 deneme tamam
- Format: Dil Bilgisi ve Okuma 50 (kanji okunuşu, yazım, bağlam, eş anlam, dilbilgisi, keigo, metin içi boşluk, 3 okuma) + Dinleme 24 (3 x 8, transcript TTS ja-JP) = 74 madde; yazma/konuşma bölümü yok.
- Dosyalar: `backend/app/data/cert_exams/jlpt-1..10.json`, kaynak `src/jlpt-N/`, profil `cert_profiles.py` içinde "jlpt".
- Yükleme (backend klasöründen): `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/jlpt-$i.json --yaz }`
- Not: İçerik ana dili Japonca olan bir uzman tarafından gözden geçirilmeli.

## HSK 5 (汉语水平考试五级) — 10 deneme TAMAM (28 Aralık 2026)
- Format: Dinleme 45 (20 kısa diyalog + 25 uzun diyalog/konuşma/röportaj) / Okuma 45 (15 boşluk doldurma + 10 metinle uyumlu cümle + 20 anlama) / Cümle sıralama 8 / Yazma 2 (80 karakter) = 100 madde.
- Dosyalar: backend/app/data/cert_exams/hsk-1..10.json (kaynak: src/hsk-N/*.txt). Deneme 1 ücretsiz, 2–10 premium.
- Çince yazma sözcük sayacı karakter bazlı (web, mobil, backend, builder).
- Yükleme: backend klasöründen `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/hsk-$i.json --yaz }`
- NOT: Çince içerik anadil uzmanı kontrolü gerektirir (özellikle cümle sıralama maddeleri).

## TOPIK II (Korece) — 10 mock hazır (28 Aralık 2026)
- Format: Dinleme 50 (60 dk) + Okuma 50 (70 dk) + Yazma 4 görev (50 dk: 51/52 boşluk, 53 grafik 200–300 karakter, 54 kompozisyon 600–700 karakter) = 104 madde.
- Dosyalar: `backend/app/data/cert_exams/topik-1.json … topik-10.json` (kaynak: `src/topik-N/`). Mock 1 ücretsiz, 2–10 premium.
- Ön yüz: web + mobil CERT_LANG `topik: 'ko'`, ExamFlow hasMock listesine eklendi.
- Yükleme (backend klasöründen): `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/topik-$i.json --yaz }`
- Not: Korece içerik yerli uzman incelemesinden geçmedi; yazma Q51/52 modelleri kısa.

## NT2 (Staatsexamen NT2 Programma II, B2) — 10 mock (28 Aralık 2026)
- Format: Lezen 30 (6 metin x 5 soru, 75 dk) + Luisteren 30 (6 parça x 5 soru, 60 dk, TTS) + Schrijven 4 görev (100 dk) = 64 madde. Spreken kapsam dışı.
- Dosyalar: backend/app/data/cert_exams/nt2-1..10.json (kaynak: src/nt2-N/). Mock 1 ücretsiz, 2-10 premium.
- Yükleme (backend klasöründen): foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/nt2-$i.json --yaz }
- Not: İçerik Claude tarafından yazıldı; anadil Hollandaca uzman gözden geçirmesi önerilir.

## CAPLE DIPLE B2 (Portekizce) — 10 deneme TAMAM (28 Aralık 2026)
- Format: Leitura 24 (4 metin x 6, 75 dk) + Oral 20 (4 parça x 5, 40 dk, TTS) + Estrutura 20 (4 grup x 5) + Yazma 2 görev (35 + 40 dk) = 66 madde. Konuşma (produção oral) kapsam dışı.
- Dosyalar: backend/app/data/cert_exams/caple-1.json ... caple-10.json (kaynaklar src/caple-N/).
- Ön yüz: cert-mock (web+mobil) CERT_LANG `caple: 'pt'`, ExamFlow/ExamFlowScreen hasMock listesine 'caple' eklendi.
- Yükleme: `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/caple-$i.json --yaz }` (backend klasöründen).
- Not: içerik ana dili Portekizce olan biri tarafından gözden geçirilmedi; Mock 1 ücretsiz, 2-10 premium.

## Celpe-Bras (Brezilya Portekizcesi) — 10 deneme TAMAM (28 Aralık 2026)
- Resmî yapı: yazılı bölüm 3 saat, 4 görev (1: video, 2: ses, 3-4: yazılı metin) + 20 dk sözlü. Sözlü kapsam dışı.
- Bizdeki karşılık: Dinleme 12 (2 parça x 6, TTS, 30 dk) + Okuma 12 (2 metin x 6, 50 dk) + Yazma 4 görev (100 dk; her görev bir dinleme/okuma girdisine bağlı, DATA alanında özetle verilir) = 28 madde. Görevler 100/100/120/150 kelime min.
- Dosyalar: backend/app/data/cert_exams/celpe_bras-1.json ... celpe_bras-10.json (kaynaklar src/celpe_bras-N/). Profil anahtarı `celpe_bras`.
- Ön yüz: CERT_LANG `celpe_bras: 'pt'`, hasMock listelerine 'celpe_bras' eklendi.
- Yükleme: `foreach ($i in 1..10) { python scripts/cert/upload_cert_mock.py app/data/cert_exams/celpe_bras-$i.json --yaz }`
- Not: içerik ana dili Brezilya Portekizcesi olan biri tarafından gözden geçirilmedi. Mock 1 ücretsiz, 2-10 premium.

## TORFL (ТРКИ-2 / B2, Rusça) — 28 Aralık 2026
- Anahtar: `torfl`, dil `ru`; konuşma alt testi hariç.
- Yapı (67 madde): Okuma 25 (5 metin x 5, 60 dk) + Dinleme 20 (4 x 5, 35 dk, TTS) + Leksika-Gramer 20 + Yazma 2 görev (110 dk; mektup 90 / kompozisyon 150 kelime alt sınır).
- 10 deneme üretildi (`backend/app/data/cert_exams/torfl-1..10.json`), ön yüz bağlandı (`torfl: 'ru'`, hasMock).
- Not: içerik ana dil incelemesinden geçmedi.

## Arapça Yeterlilik (arabic_prof) — TAMAM
- Anahtar: `arabic_prof` (ALPT/AUC tarzı, MSA; konuşma hariç). Resmî tek standart sınav yok, format uyarlandı.
- Yapı (62 madde): Okuma 20 (45 dk) + Dinleme 20 (35 dk, TTS) + Dil bilgisi 20 + Yazma 2 görev (90 dk).
- 10 deneme: `backend/app/data/cert_exams/arabic_prof-1..10.json` (1. ücretsiz, 2–10 premium).
- Not: içerik Claude tarafından yazıldı; ana dili Arapça olan biri tarafından gözden geçirilmesi önerilir.
