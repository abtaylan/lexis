# Görev: 56 yeni İngilizce Suno şarkısını mobil + web'e entegre et (30 Aralık 2026)

Durum: 56 MP3 indirildi -> `suno-56-en-mp3/<Başlık> (EN).mp3` (Suno indirme sayısı ~11 kaldı).
Yapılacaklar (sırayla):
1. Mevcut hat: `tools/new_song.py`, `align.py` (faster-whisper), `seed_songs.py`; şema `en/<id>/lyrics.json`, `meta.json`. Mevcut şarkıların (en/en-a1-101-...) mobilde/webde nasıl çalıştığına bak, aynısını uygula.
2. Her şarkı için söz metnini Suno'dan al (şarkı sayfası "Lyrics"), klasör aç, hizala, meta üret. Seviye A1-C2 ve tema (Anadolu-Balkan, Karadeniz, Hac, Gazze/Kudüs, Siyer, Doğu Türkistan...) etiketle.
3. DB seed + mobil + web'e yansıt (kural: bir özellik tüm dillerde; yoksa "yakında").
4. Kurallar: din bilgini incelemesi YouTube/Lexis yayınından önce; Arapça ayet/hadis müziğe konmaz.
5. Git: tek commit + tek push (günlük 100 işlem kotası). PowerShell komutlarını yaz.
Sonra: YouTube yeni oynatma listesi (videosuz, Gemini ile temaya göre kapak resmi), ardından Spotify (RouteNote).
