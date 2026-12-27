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
Sonra: `python scripts/cert/upload_cert_mock.py app/data/cert_exams/ielts-N.json --yaz` (N=1..7).
IELTS 5, 6, 7 hazir (ielts-5..7.json). Siradaki: IELTS 8.
