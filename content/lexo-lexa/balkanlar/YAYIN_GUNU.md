# Balkanlar — Yayın Günü Kontrol Listesi (uygulama tarafı HAZIR, UYGULANMADI)

Karar (Behçet): Hikâye 3 (Endülüs), 4 (Balkanlar) ve 5 (Özbekistan) TAMAMEN bitince birlikte canlıya alınır; önce "Yakında" duyurusu yapılmaz. Bu yüzden Endülüs'te yapılan backend/vitrin/landing değişiklikleri Balkanlar için şimdi UYGULANMADI; aşağıda Endülüs'teki karşılıklarıyla birlikte listelendi. Yayın günü (ya da Behçet "Yakında kartı da olsun" derse) sırayla uygulanır.

## A. Backend
1. `backend/app/api/routes/cartoon.py` → `STORIES` listesine ekle (Endülüs satırının altına):
   `{"story": 3, "key": "balkanlar", "first_season": 28, "seasons": 9, "title": {"tr": "Balkanlar'da: Köprülerin Yolu", "en": "The Balkans: The Road of Bridges"}},`
   (`MAX_SEASON` otomatik 36 olur.)
2. Aynı dosyada `game_story` içindeki kitap sorgusu: `.in_("series", ["kutsal-yolculuk", "endulus"])` → listeye `"balkanlar"` ekle.
3. Rozet migration'ı: `yayin-gunu/140_lexo_balkanlar_badges.sql` dosyasını `supabase/migrations/` altına taşı (numarayı kontrol et; Özbekistan sonrasına kalır).
4. `backend/app/data/lexo_game_content.json`: `python content/lexo-lexa/balkanlar/oyun_icerik_balkanlar.py --yaz` (önce kuru çalışma: 450 kelime, 90 hikâye bekleniyor).

## B. İçerik yükleme
`$env:SUPABASE_URL`, `$env:SUPABASE_SERVICE_KEY` → `python yukle_balkanlar.py` (kapalı) → ses hazır olunca `--yayinla`. Ses: `python ses_uret_balkanlar.py --sezon 28 --only 1 --dil en` ile dene.

## C. Web (`web/`)
- `web/src/lib/bookApi.ts`: Dijital Kitap vitrin listesine (`endulus` kaydının altına):
  `{ slug: 'balkanlar', title: { tr: 'Balkanlar\'da: Köprülerin Yolu', en: 'The Balkans: The Road of Bridges' }, tagline: { tr: 'Edirne · Filibe · Sofya · Üsküp · Ohri · Berat · Prizren · Saraybosna · Mostar', en: 'Edirne · Plovdiv · Sofia · Skopje · Ohrid · Berat · Prizren · Sarajevo · Mostar' }, gradient: 'from-sky-600 via-emerald-500 to-amber-500', mascot: false, cover: '/book-covers/balkanlar.svg' }`
- `web/public/book-covers/balkanlar.svg`: kapak (taş köprü kemeri, kırmızı defter, nehir; geçici tasarım).
- Okuyucu sahneleri: `BookScene`/`BookCast`/`castArt` için `kutsal-yolculuk` kalıbı (Endülüs için de yapılmadıysa birlikte); Balkanlar karakter SVG'leri `gorseller/karakterler/*.svg`.
- Lexo & Lexa sayfası ve Yol Haritası: hikâye listesi sunucudan (`STORIES`) geldiği için backend ekleyince 4. hikâye kartı çıkar; sezon sekmeleri 9'luk gruplara bölünür (kontrol et).

## D. Mobil (`mobile/`)
- `mobile/src/api/books.ts`: aynı vitrin kaydı (`colors: ['#0284C7', '#10B981']`, `mascot: false`).
- Lexo & Lexa ekranı ve Dijital Kitap okuyucusu: web ile aynı; OTA staging → test → `eas-promote-production.yml`.
- Geri butonu standardı geçerli (alt mavi BackBar, önceki ekrana döner); üstte ayrı "← Geri" linki eklenmez.

## E. Landing (`landing/`)
- `landing/src/lib/lexoLexaStrings.ts`: `story4` alanı (13 dil) ve `landing/src/components/LexoLexa.tsx`: 4. hikâye sekmesi (`SEASONS_PER_STORY = 9`). Başlıklar:
  tr Balkanlar'da: Köprülerin Yolu · en The Balkans: The Road of Bridges · de Der Balkan: Der Weg der Brücken · fr Les Balkans : Le Chemin des ponts · es Los Balcanes: El camino de los puentes · it I Balcani: Il cammino dei ponti · pt Os Bálcãs: O caminho das pontes · nl De Balkan: De weg van de bruggen · ru Балканы: Путь мостов · ar البلقان: درب الجسور · ja バルカン：橋の道 · ko 발칸: 다리의 길 · zh 巴尔干：桥梁之路
- "YAKINDA" etiketi yalnızca yayın tarihi duyurulduğunda.

## F. Çizgi film ve uzun video
- Günlük "Lexo & Lexa bölüm üretimi" görevi S28'den itibaren eklenir (Hikâye 3 bitince). EN ve TR ayrı video; YouTube, Instagram, Facebook; alt yazı yok.
- `content/lexo-lexa/uzun-video/yayin-defteri.json` → `kuyruk` metnine "H4-S28-K1 … H4-S36-K2" eklenir (Hikâye 4 hazır olunca; o klasör başka sohbette yönetiliyor, dokunulmadı).

## GÜNCELLEME (6 Aralık 2026, akşam)
Özbekistan sohbeti, Hikâye 4+5 için ortak entegrasyonu uygulamaya başladı (commit bekliyor): `supabase/migrations/140_lexo_story_badges_4_5.sql` (sezon 28–45 rozetleri), `cartoon.py::STORIES` (balkanlar + ozbekistan) ve web/mobil vitrin kayıtları. Bu yüzden `yayin-gunu/140_lexo_balkanlar_badges.sql` taslağı GEREKSİZ; migration'a EKLENMEZ (aynı rozet kodlarını yeniden yazar). Backend/vitrin kısmı ortak commit olduğundan, canlıya çıkış kararı (3-4-5 birlikte) yayın gününde ayrıca onaylanır.

## DURUM (6 Aralık 2026, gece — Balkanlar sohbetinde uygulandı)
- A (backend): STORIES, game_story listesi, rozet migration (Özbekistan sohbeti) hazır; `lexo_game_content.json` Balkanlar eklendi (+450 kelime, +90 hikâye; toplam 1800/360). TAMAM.
- C/D (web, mobil): `balkanlar` vitrin kaydı eklendi (bookApi.ts, books.ts); kapak `web/public/book-covers/balkanlar.svg` (geçici tasarım). TAMAM.
- E (landing): `story4` (Balkanlar) ve `story5` (Özbekistan) 13 dilde eklendi, 5 hikâye sekmesi (başlangıç sezonları 28 ve 37). TAMAM.
- B (ses + yükleme): BU ORTAMDA YAPILAMADI (edge-tts'e ağ erişimi yok). Behçet'in bilgisayarında: `python ses_uret_balkanlar.py --sezon 28 --only 1 --dil both` dene, sonra tüm sezonlar; sonra `yukle_balkanlar.py` ve `--yayinla`.
- Canlıya çıkış onayı (3-4-5 birlikte) ve OTA/deploy: Behçet'te.

## DURUM 2 (7 Aralık 2026, gece)
- Web ve mobil Lexo & Lexa ekranları 5 hikâyeye çıkarıldı: `cartoonApi.ts` / `cartoon.ts` (`STORY_COUNT = 5`, `story4`/`story5` 13 dilde, `storyTitle()`), `lexo-lexa/page.tsx` ve `lexo-lexa.tsx` (5 sekme). Derleme/tsc çalıştırılmadı; Behçet'te `npm run build` / `tsc` ile kontrol edilecek.
- Dijital Kitap: yalnızca `SERIES` kaydı gerekiyordu (balkanlar eklendi); okuyucu sahneleri `plain` ile çalışır.
- Commit: 1992c3c (S36, oyun içeriği, kapak, landing). Bu turun dosyaları commit bekliyor.
