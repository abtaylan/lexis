# Lexo & Lexa Okuma Serisi — üretim hattı

## Kararlar (3 Aralık 2026)
- Hedef: herkes (global site, yabancı dil bilen küçükler dahil). Tüm seri kitaplaşacak: 9 sezon = 9 kitap, 90 bölüm = 90 bölüm.
- Önce dijital: uygulama (mobil+web) kitaplığı, sesli kitap. Mobil build, diğer sohbetteki geliştirmeyle birlikte alınacak.
- Ses: videolardaki George değil, günlük kelime videolarındaki standart okuma sesi (en-US-JennyNeural, edge-tts, -8%).
- Sonra: aynı karakterlerle A1/A2 "First Readers" (çocuk hattı).

## Dosyalar
- `season-XX.txt`   : yazar formatı (metin, kelimeler, quiz). Düzenlemek istediğin yer burası.
- `build_book.py`   : txt -> json (cümle bölme, kelime vurgusu, kontrol raporu: kelime tekrarı, cümle uzunluğu).
- `ses_uret_kitap.py`: json -> bölüm mp3'leri + cümle zaman damgaları (`season-XX.audio.json`).

## Çalıştırma (PowerShell, bu klasörde)
    pip install edge-tts
    python build_book.py season-01.txt
    python ses_uret_kitap.py season-01.json --only 1     # önce 1 bölüm dene
    python ses_uret_kitap.py season-01.json              # hepsi (kaldığı yerden devam eder)
ffmpeg PATH'te olmalı.

## Uygulama veri modeli (öneri, migration 135)
- cartoon_books(id, season, title, level, description, cover_url, is_published)
- cartoon_book_chapters(id, book_id, episode, title, text_json, audio_url, audio_seconds, timeline_json, episode_id -> cartoon_episodes)
- Okuyucu: tıklanan kelime -> anlam + "listeme ekle" (mevcut cartoon.py akışı), cümle vurgulu sesli kitap (timeline_json), bölüm sonu quiz.
