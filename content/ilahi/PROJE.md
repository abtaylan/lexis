# Lexo & Lexa — İlahi Bölümü — PROJE (devir notu)

> Konum: `content/ilahi/PROJE.md` · Görev planı: `content/ilahi/GOREV.md` · Söz dosyası: `content/ilahi/SOZLER-INCELEME.md`
> Yeni sohbette: "`content/ilahi/PROJE.md` ve `SOZLER-INCELEME.md` dosyalarını oku ve devam et".
> Son güncelleme: 14 Aralık 2026 · Durum: **100 ilahilik söz taslağı hazır, ilk inceleme düzeltmeleri uygulandı, din bilgini onayı bekleniyor**

## 1. Durum özeti

| Aşama | Durum |
|---|---|
| 0 Hazırlık | Tamam (klasör, belgeler, kod incelemesi, "çocuklara özel" kontrolü) |
| 1 Söz yazımı | **EN söz + TR çeviri taslağı 100/100 yazıldı** (`SOZLER-INCELEME.md`). İlk inceleme (14 Aralık) düzeltmeleri uygulandı. Bilgin onayı bekleniyor |
| 1b Pilotlar | Bismillah (003), Five Times a Day (061), The Blessed Night of Birth (041) — bilgin onayından sonra |
| 2–6 | Başlamadı (TR sürüm sözü, Suno paketi, klip, YouTube, sosyal medya) |

## 2. Katalog (kesinleşen yapı)
100 ilahi = 5 ana başlık × 20. Numaralar `SOZLER-INCELEME.md` ile aynıdır.

| No | Ana başlık |
|---|---|
| 001–020 | Allah, iman ve yaratılış |
| 021–040 | Peygamberler kıssaları |
| 041–060 | Peygamberimiz ve siyer |
| 061–080 | İbadet ve ahlak |
| 081–100 | Mekânlar ve özel günler |

**Kurallar (GOREV ile aynı, güncellenenler kalın):**
- Peygamber/kutsal şahıs tasviri yok; ayet/hadis metni müziğe konmaz (yalnız anlam); mezhebî, siyasi, korkutucu içerik yok.
- Tüm sözleri Suno'dan önce **din bilgini** inceler.
- Stil ağırlıkla a cappella: erkek solist, çocuk korosu, def/davul.
- EN ve TR sürümleri ayrı yazılır.
- **Her ilahi en az 3:00 (GOREV §3'teki 2:30–3:00 yerine).** Yapı: Intro → Kıta1 → Nakarat → Kıta2 → Nakarat → Kıta3 → Nakarat → Kıta4 → Köprü → Nakarat×2 → Outro.
- YouTube'a Gizli kaydedilir; yayın yalnız Behçet'in açık talimatıyla.
- Mevcut Lexo & Lexa videolarında "çocuklara özel DEĞİL", yapay zekâ etiketi Evet (`content/lexo-lexa/uzun-video/uretim-durumu.md`); ilahide de aynı.

## 3. İnceleme turu 1 (14 Aralık 2026) — yapılanlar
Harici incelemenin (DİB / İslâm Ansiklopedisi yaklaşımı) satır düzeltmeleri `SOZLER-INCELEME.md`'ye uygulandı:
- Anlam/çeviri hataları: 002 (Er-Rahim çevirisi, "Names for every girl and boy" → güzel isimler vurgusu), 040 ("we are done" → "we are His servants"), 042 ("we don't mind" → "we love him so"), 059 ("choice" → "care"), 067 ("borrow" → "try"), 069 ("best of letter" → "He knows what is best for me"), 073 ("poem" → "song", "golden mud" → "pure gold"), 079 ("with no news" → "with a smile"), 086 ("spice" → "joy"), 092 ("day's order" → "long, long day").
- Konu/teoloji: 003 (kapanış Bismillah temalı), 007 ("sleepy bed" → "quiet sleep"), 010 ("make a wish" → "make a dua"), 060 ("Allah onlardan razı olsun" duası), 095 ("every man" → "everyone", "bells" → "dusk"), 052 (outro namaz/huzur), 006 ve 013 (kader/hayır vurgusu).
- Diğer: 028 ("sincere task" → "sincere heart"), 035 (dükkân satırı), 048 ("share a meal"), 072 (tabak satırı).

**Henüz yapılmadı / bilgin kararı bekliyor** (incelemenin pedagojik önerileri):
- 005 "plan" yerine "hikmet"; 017 melekler: "iyilikleri yazar, Allah tövbe edeni bağışlar" dengesi; 019 ve 060'daki soyut satırların sadeleştirilmesi.
- 023 ve 030 kıssalarının sonuna günlük davranış dersi satırı; 061 "henüz küçüğüm" tonu (zaten var, güçlendirilebilir).
- İngilizce vurgu/hece ve TR çeviri ritim uyumu (Suno öncesi şarkı bazında).
- 062 abdest: ayak/baş mesh ifadelerinin daha genel hâle getirilmesi.
- Hassas başlıklar: 088 Kurban, 097 Berat, 098 Aşure, 090 Hicrî yılbaşı, 043/045 rivayet benzetmeleri — bilgin çıkar/kalsın/yeniden adlandır kararı verecek.

## 4. Araç zinciri ve uyarlama (Aşama 4)
Müzikle Öğren araçları (`content/muzikle-ogrenme/tools/`): `new_song.py`, `align.py` (faster-whisper), `make_clip.py` (PIL + ffmpeg), `add_blanks.py`/`seed_songs.py` (ilahide boşluk oyunu **yok**). `lyrics.json` ve `meta.json` şemaları aynen kullanılır.

`content/ilahi/tools/make_clip_ilahi.py` için değişiklikler:
1. ID ayrıştırma: `ilahi-en-a1-001-…` → dil, seviye, no; TR sürümde (`ilahi-tr-001-…`) seviye yok. Mevcut `id.split("-")[2]` kırılır.
2. Renk: zümrüt / turkuaz / altın; sekiz köşeli yıldız, hilal, kandil, geometrik desen (figür yok).
3. Başlık ve bitiş kartı metinleri ilahiye uygun ("Lexo & Lexa — İlahi", "Lexis ile ilahi dinle"); TR sürümde Türkçe.
4. Süre = gerçek ses süresi (ffprobe) + 3 sn fade-out (mevcut: son satır end + 4 sn).
5. TR sürümde alt satır çeviri yok, tek satır daha büyük Türkçe söz.
6. Logo, sosyal ikonlar, SRT ve açıklama üretimi yeniden kullanılır; açıklamaya AI bildirimi, chapters, hashtag.
7. Lexo/Lexa karakteri opsiyonel; kullanılırsa yalnız onaylı tasarım ve kıyafet kuralı (GOREV §2.8).

## 5. Üretim kapasitesi (Suno)
- Suno Pro ≈ 20 indirme/ay; kota yaklaşık 8 Ocak 2027'de yenilenir.
- 100 ilahi × 2 dil = 200 üretim ≈ 10 ay. Seçenekler: bir kısmı yalnız TR, plan yükseltme, ya da önce ilk 20–30 ilahi.
- Üretim sırası önerisi: 3 pilot → bilgin onaylı ilahiler, ana başlık başına eşit ilerleme.

## 6. Klasör düzeni
```
content/ilahi/
  GOREV.md
  PROJE.md
  SOZLER-INCELEME.md
```
`tools/`, `en/`, `tr/`, `clips/` ilk ilahi söz paketiyle açılacak.

## 7. Sıradaki adımlar
1. Bilgin `SOZLER-INCELEME.md`'yi inceler (her ilahide "Bilgin notu / ONAY"). Düzeltmeler dosyaya işlenir.
2. `GOREV.md` güncellenir: 100'lük katalog, 3:00 alt sınır, yeni numaralama, EN+TR kota notu.
3. Onaylı 3 pilot: EN söz + TR çeviri + TR sürüm sözü + Suno paketi (stil eki GOREV §3).
4. Pilotlar çıkınca `make_clip_ilahi.py`, ardından toplu üretim.

## 8. Karar günlüğü
- 12 Aralık 2026: Görev dosyası ve Aşama 0 tamamlandı.
- 14 Aralık 2026: Katalog 24 → 100 ilahiye çıkarıldı (5×20); alt süre 3:00; 100 ilahinin EN+TR söz taslağı yazıldı; ilk harici inceleme düzeltmeleri uygulandı; öneri/hassas başlık kararları bilgine bırakıldı.
