# Lexo & Lexa — Yeni Hikâye Ekleme Rehberi (Görev Listesi)

Hazırlanış: 15 Aralık 2026. Son güncelleme: 15 Aralık 2026, Hikâye 8 "Denizlerin Ötesinde" (S64–S72) ve sticker paketi tamamlandıktan sonra (Hikâye 7 dersleri dahil). Kaynak: Hikâye 6 "Bozkır Yolunda" (S46–S54) ve Hikâye 7 "Hint Yolunda" uçtan uca eklenirken yapılan işler, sonradan düzeltilen eksikler ve işe yarayan yöntemler. Bu belge, bir sonraki hikâyede aynı eksiklerin tekrar edilmemesi için yazıldı.

**Durum özeti (15 Aralık 2026):** Hikâye 1–7 sistemde yüklü ve yayında (DB'de 7 seri × 9 kitap, hepsi `is_published=true`); çizgi film videoları yalnız ilk hikâyelerde var. Sıradaki hikâye **Hikâye 8**: `first_season = 64` (S64–S72), STORIES indeksi 7. Hint'in son satırı Hikâye 8'e köprüdür: *"The sea is the last road without dust. Follow it to the other side of the water."* ("denizin öte yanı"); Hikâye 8'in ilk bölümü (S64E1) bu köprüden devam etmeli (Hint S63E10: Zeynep Surat'ta kalır, Lexa'ya mermer çiçeği verir, Lexa'nın elinde Balkh gülü fidanı vardı).

> **Yeni sohbette kullanım:** Bu dosyayı ve hikâyenin kendi md dosyalarını (`Hikaye_NN_*.md`, varsa taslak/plan) ver. Claude bu listeyi baştan sona, soru sormadan uygular. Her büyük hikâye için yeni sohbet aç (token tasarrufu).
>
> **Hazır başlangıç istemi:** "Lexo&Lexa Hikâye N (slug: `<slug>`, S<ilk>–S<son>). Ekli `YENI_HIKAYE_EKLEME_REHBERI.md` ve `Hikaye_NN_*.md` dosyalarına göre baştan sona uygula; en yakın örnek `content/lexo-lexa/hint/` (Hikâye 7). Sezon sezon ilerle, 'devam' dediğimde sıradaki adıma geç."
>
> **Kopyalanacak en yakın örnek:** `content/lexo-lexa/hint/` (belgeler, `build_tr.py`, `tr_check.py`, `ses_uret_hint.py`, `yukle_hint.py`, `oyun_icerik_hint.py`, `gorseller/`). Bozkır klasörü de aynı yapıdadır.

---

## 0. Çalışma kuralları (Behçet'in kalıcı tercihleri)

- Türkçe yaz. Ortam: Windows/PowerShell, repo `D:\PROJELER\lexis\lexis`.
- **Commit'leri toplu at (günlük 100 işlem kotası):** Her bölüm, sezon veya sticker için ayrı commit/push YOK. Bir hikâyenin (veya en fazla bir büyük aşamanın) işi bitince TEK commit + TEK push. Dosyalar çalışma klasöründe birikir, `git push` hikâye bitince yapılır. Landing'e dokunan değişiklikler (sticker, kapak) gerçek build tetikler, bu yüzden son tek pakette gider. Sezon sonlarında git komutu verme; yalnız durum özeti ve açık maddeleri yaz, komutları hikâyenin sonunda ver.
- Dosya değişince **PowerShell git komutlarını** hikâye bitiminde yaz (pull / add / commit / push). Önce `git pull --rebase --autostash`, sonra push. Push reddedilirse `git pull --rebase` + `git push`; çakışma çıkarsa dur, çıktıyı iste.
- Adım adım onay isteme; kendi başına ilerle. "devam" = bir sonraki adım.
- **Kredi/ücret harcayan araçları (vidIQ, Windsor, Suno vb.) kullanmadan önce sor.** Müzik için vidIQ kullanılmaz (Suno kullanılır), vidIQ yalnız video içindir.
- Bir özellik tüm dillerde olmalı; olmayan dilde gizle veya "yakında" yaz.
- UI işi varsa: alttaki mavi tam genişlik **Geri** çubuğu, üstte ayrı geri linki YOK; Geri = menü hiyerarşisinde bir üst sayfa. Çocuk modu web = mobil son hâli.
- Bu ortamdan (cihaz kabuğu / bulut) **edge-tts ve çoğu dış site çalışmaz** (ağ izin listesi). Ses üretimi Behçet'in PC'sinde yapılır.
- Gizli anahtarı (Supabase Secret key) **sohbete yapıştırma**; yapıştırıldıysa iş sonunda yenilemesini hatırlat. Anahtarı ben girmem/kullanmam; Behçet PowerShell'de `$env:` ile verir.
- Canlı veritabanına yazan her işlem (migration, `UPDATE`) yapılacaksa kısaca ne yapılacağını söyle; Behçet açıkça istediyse uygula.
- **Araç yöntemi (cihaz):** Repo cihaz kabuğunda `$HOME/mnt/lexis/lexis` altındadır (`device_bash`); buluttaki `Bash` repoyu görmez. `device_bash` ve `device_commit_files` ToolSearch ile yüklenir. Küçük düzenleme: cihazda Python okuma-değiştirme-yazma (`open(p,'w',encoding='utf-8',newline='')`, her yamada `assert s.count(a)==1`). Büyük yeni dosya (sezon metni): bulutta `/home/claude/...` içinde yaz, `/mnt/user-data/outputs/`'a kopyala, `device_commit_files` (`devicePath` = `D:\PROJELER\lexis\lexis\content\lexo-lexa\<slug>\season-NN.txt`, `force: true`). Dosyayı yeniden yazarken eski içeriği araç çıktısından değil dosyadan oku (çıktı kesilebilir).
- **Canlı DB işleri (Supabase MCP):** Proje id `mrxeuxscyztpiuagsumh`. Migration `apply_migration`, doğrulama/yayın `execute_sql` ile Claude tarafından yapılabilir (Behçet "uygula/yayınla" dediğinde). `yukle_<slug>.py` ise Secret key gerektirdiği için Behçet'in PC'sinde çalışır.
- **Kod doğrulama:** Her değişiklikten sonra `cd landing; npx tsc --noEmit -p .` (ve `web`, `mobile` için aynısı), değişen dosyada `npx eslint <dosya>`; backend için `python3 -m py_compile backend/app/api/routes/cartoon.py`. Mobilde başka çalışmalardan (Sınavlar bölümü: `dashboard.tsx`, `exam-results.tsx`, `live-exams.tsx`, `mock.tsx`, `BadgeShowcase.tsx`) kalan tür hataları olabilir; hikâye dosyalarında (`cartoon`, `books`, `lexo-lexa`) hata olmaması yeterlidir, ilgisiz hatalara dokunma.

## 1. Her hikâye için parametreler (en başta belirle ve sabitle)

| Parametre | Örnek (Bozkır) | Not |
|---|---|---|
| Hikâye no (1 tabanlı) | 6 | `story_no` |
| STORIES indeksi (0 tabanlı) | 5 | `cartoon.py::STORIES` `story` alanı |
| Seri anahtarı (slug) | `bozkir` | klasör, DB `series`, vitrin `slug` |
| Sezon aralığı | S46–S54 | `first_season = (no-1)*9+1`, 9 sezon, sezon başı 10 bölüm = 90 bölüm |
| Seviye merdiveni | S46 A2 → S54 C2 | bölüm başı hedef kelime ≈260→≈560, her bölümde 5 hedef kelime, her biri ≥2 kez |
| Klasör | `content/lexo-lexa/<slug>/` | |
| Başlık TR / EN | "Bozkır Yolunda: Söz ve Rüzgârın Kitabı" / "On the Steppe Road: The Book of Words and Wind" | 13 dilde çevrilecek |
| Rozet ikonu | 🐎 | migration'da |
| Defter/kapak teması | yeşil-altın defter, rüzgâr | kapak SVG |

Sezon numaraları **genel ve süreklidir** (Hikâye 7 → S55–S63). Hikâye N için `first_season = 9*(N-1)+1`.

---

## 2. Aşama A — Plan ve belgeler (`content/lexo-lexa/<slug>/`)

Önceki hikâyenin (en yenisi) klasöründen kopyala ve uyarla:

`PROJE.md`, `SERI_BELGESI.md`, `SEZON_PLANI.md`, `DOGRULAMA_LISTESI.md`, `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md`, `URETIM_DURUMU.md`, `KAPSAM_SUREC.md`, `TASLAK_ORIJINAL.md` (verilen hikâye md'sinin korunmuş kopyası).

Yapılacaklar:
1. Verilen hikâye md'sini oku; sezon/bölüm planını (9 sezon × 10 bölüm), yerel dostları, hedef kelime ve seviye merdivenini `SEZON_PLANI.md`'ye yaz.
2. Doğrulanması gereken tarihsel/coğrafi iddiaları `DOGRULAMA_LISTESI.md`'ye çıkar; metin yazmadan önce ilgili maddeleri web'den kontrol et, kaynakları not al. Emin olunmayan rivayetleri metinde "bazıları der / bir rehber söylemişti" gibi hedge'le.
3. Açık kararları (Behçet'e ait) `SERI_BELGESI.md` §9'a yaz; varsayılanla ilerle, sonda sor.
4. İçerik kuralları (her hikâyede geçerli):
   - Peygamber ve kutsal şahsiyet çizilmez/konuşturulmaz; evliya/âlimler yalnız ışık, ses, kalem tutan el, kitap olarak anılır (figür/gölge/silüet yok).
   - Cami kuralı: Lexa turkuaz başörtüsü, Lexo uzun sade giysi, ayakkabı çıkarılır, Zeytin kapıda bekler; ibadet salonu içi çizilmez; türbe/medrese dıştan.
   - Savaş, siyaset, sınır ve etnik köken tartışması yok; 9+ yaş; ilaç/doz içeriği yok.
   - Defter (Dede'nin defteri) devam eden ana motiftir; her hikâyenin son bölümü bir sonrakine köprü kurar.
5. Önceki hikâyenin son bölümü ile bu hikâyenin ilk bölümü arasındaki köprü tutarlılığını **kontrol et** (Bozkır'da bu hiç doğrulanmadı: S46E1 ↔ S45E10).

## 3. Aşama B — Metin üretimi (önce EN + TR metin)

Format (`season-NN.txt` EN, `season-NN.tr.txt` TR):

```
# SEASON NN | Başlık | Seviye          (TR dosyada: # SEZON NN | ... | SEVİYE)
(yorum satırı)
=== SxEy | Bölüm başlığı | Seviye
@words
word | type | definition | extra forms         (TR dosyada tür/tanım Türkçe, başlık kelime ve biçimler İngilizce kalır)
@text
paragraf (boş satır = yeni paragraf)
@quiz
Q | doğru ; yanlış ; yanlış                     (bölüm başına 2 soru)
```

Kurallar:
- Önce her sezonu EN yaz, sonra TR: **TR, EN ile cümle cümle 1:1 hizalı** (her paragrafta cümle sayısı aynı).
- Sezon sırası: S(ilk) → S(son), her sezon bitince build + kontrol; sonra sıradaki.
- Hedef kelimeler: bölümde tam başlık biçimi veya listelenen ekstra biçimlerle **en az 2 kez** geçmeli (build "az kullanilan" uyarısı verir; uyarı **0** olana kadar cümle ekle/değiştir).
- Cümle bölücü tuzakları: `.'` / `."` sonrası büyük harf cümleyi böler (TR'de aynen yansıt); tırnak içinde nokta yerine virgül kullanmak cümleyi tek tutar; noktalı virgül TR'de cümleleri birleştirir; TR yapı EN ile birebir olmalı.
- Yerel dostlar sezon başına 2–3 kişi; hepsi `KARAKTER_TASARIM.md` ve `SEZON_PLANI.md`'de listelenir (karakter kartları bunlardan üretilecek).
- Kopyala/yapıştır kuralı: kaynaklardan alıntı yok; hepsi orijinal metin (telif).
- **Tarihî kişiler (usta, âlim, ressam, şair):** figür olarak konuşan/yürüyen/sakallı tasvir edilmez; yalnız ses, fırça/kalem tutan el, kitap, perde ardı. Hint S57E4'te Bihzad önce "sakalı gri yaşlı usta" yazılmıştı, sonradan "perde ardından fırça tutan el ve ses"e çevrildi. **Her sezon bittikten sonra** metinde `beard|sakal|walked|yürü` + tarihî kişi adı taraması yap.
- Seviye merdiveni örneği (Hint): S55 A2, S56 A2+, S57 B1, S58 B1+, S59 B2, S60 B2+, S61 C1, S62 C1+, S63 C2; sezon kelime sayıları ≈2400 → 4300. Hedef kelimeleri taslakta **baştan 3 kez** kullan (Hint'te her sezonda 5–9 bölümde "az kullanılan" uyarısı çıktı, hepsi sonradan yamalandı).
- Cümle bölücü ek kural: kapanış tırnağından sonra **küçük harf** (`...?" he asked.`) cümleyi bölmez, **büyük harf** (`...?" Lexo asked.`) böler; TR bunu aynen yansıtmalı. İç içe tırnak ve TR'de noktalı virgül kullanma.
- Yerel dost/isim çakışması: yeni hikâyedeki adlar önceki hikâyelerle çakışmasın (Hint'te "Zeynep" Bozkır S49'daki Zeynep ile aynı çıktı); çakışırsa farklı karakterse not düş veya adı değiştir.

Komutlar (cihazda `$HOME/mnt/lexis/lexis/content/lexo-lexa/<slug>`; PowerShell'de aynı klasör):

```
python3 ../kitap/build_book.py season-NN.txt     # EN: kelime sayısı + hedef kelime kullanımı + JSON üretir
python3 build_tr.py NN                            # TR JSON
python3 tr_check.py NN                            # tek başına çalıştır; "TAMAM" beklenir
```

`tr_check.py` uyuşmazlık verirse: ilgili bölüm/paragrafı bul, genelde virgül/noktalı virgül birleşmesi veya `.'` bölünmesidir. Cihaz kabuğu 120–180 sn ile sınırlı; sezonları ayrı çağır.

Toplu yama yöntemi: bulutta Python ile (eski, yeni) çiftleri listesi, her biri `count==1` assert; sonra `device_commit_files` ile cihaza.

**Sezon başına çalışma sırası (Hint'te kanıtlandı):** (1) sezonun ⚠ doğrulama maddelerini web'den kontrol et → (2) EN yaz → cihaza commit → (3) `build_book` → "az kullanilan" uyarılarını tek toplu yamayla gider → (4) TR'yi cümle cümle yansıt → cihaza commit → (5) `build_tr` + `tr_check` (TAMAM) → (6) `URETIM_DURUMU.md` güncelle → (7) Behçet'e durum + açık maddeler (git komutu YOK, commit hikâye sonunda tek seferde). Rivayet/tahmin içeren yerleri metinde hedge'le ("people say", "guides say", "some say").

## 4. Aşama C — Seslendirme (EN) — Behçet'in PC'sinde

- Betik: `ses_uret_<slug>.py` (edge-tts, `en-US-JennyNeural`, −8%). **TR seslendirme yok** (`--dil en`).
- ⚠ Betikteki `NUM` sayı listesi (EN ve TR) **sezon numarasına kadar** olmalı; yeni hikâyede listeyi sezon aralığına kadar uzat (Bozkır'da 45'te bitiyordu, S46+ çökerdi). Önce internetsiz deneme: `--only 1 --dry` (çıktı `audio_dry/`).
- Komutlar (Behçet PowerShell):
```
cd D:\PROJELER\lexis\lexis\content\lexo-lexa\<slug>
pip install edge-tts
python ses_uret_<slug>.py --sezon <ilk> --only 1 --dil en
python ses_uret_<slug>.py --sezon <ilk> ... <son> --dil en     # kaldığı yerden devam eder
# veya PowerShell döngüsü:
foreach ($s in <ilk>..<son>) { python ses_uret_<slug>.py --sezon $s --dil en }
```
- Üretim sonrası kontrol: `audio/en` altında 90 mp3 + 9 adet `season-NN.audio.en.json` (Hint'te Behçet üretti ve `yukle` ile yükledi).
- Çıktı: `audio/en/sNNeMM.mp3`, `season-NN.audio.en.json` (cümle zaman damgaları). 90 mp3 ≈ 130 MB.
- `.gitignore`'a ekle: `content/lexo-lexa/<slug>/audio/` ve `.../audio_dry/` (aksi hâlde `git add` 130 MB'ı alır). Yalnız `.audio.en.json` dosyaları commit edilir.

## 5. Aşama D — Görseller

1. **Karakter kartları:** `gorseller/karakterler_uret.py` = önceki hikâyenin üreticisinin kopyası; `C = [person(...)]` listesi bu hikâyenin dostlarıyla doldurulur (Dede dahil), başlık/defter rengi/kıyafet (kalpak, keçe vb.) uyarlanır. Çalıştır → `karakterler/*.svg` + `karakterler.html`. Birkaç kartı PNG'ye çevirip gözle kontrol et. Dosya adı üretiminde Türkçe harfler sadeleştirilir.
2. **Kapak:** `web/public/book-covers/<slug>.svg`, `viewBox 0 0 360 520`, gökyüzü gradyanı, hikâyeye özgü siluet (örn. yurt), başlık kutusu (Georgia), "LEXO & LEXA", defter. Önceki kapağı şablon al; render edip bak.
3. Okuyucu sahneleri (`BookScene`/`BookCast`/`castArt`) genel motorla çalışır; hikâyeye özel sahne gerekmedikçe dokunma (Bozkır'da yapılmadı).
4. **Sticker & Atölye mağazası — ZORUNLU GÖREV, atlanamaz (Hint'te ve Deniz'in ilk turunda unutuldu): 7 ürün üretilmeden hikâye "bitti" sayılmaz; üretim adımları §5.5'te.** Mağaza (otomatik, 15 Aralık 2026): paket listesi `packs.json`'dan gelir; elle kod yazılmaz. Yeni hikâyenin dosyalarını `<hikaye-id>-<tür>.jpg/.pdf` adıyla (`sticker`, `words-all`, `bookmark`, `bookmarks-all`, `cards`, `coloring`, `stamps`, `mosques`; her dosyanın önizleme `.jpg`'si şart) HEM `web/public/stickers/` HEM `landing/public/stickers/` içine koy ve deploy et: build öncesi `scripts/gen-sticker-packs.mjs` `packs.json`'u üretir, paket web + mobilde (uygulama güncellemesi gerekmeden) "YENİ" rozetiyle görünür. Hikâye listesi/sırası/başlığı/simgesi `public/stickers/pack-titles.json` içindedir (iki klasörde de): `{ "upcoming": <duyurulmamış yoldaki hikâye sayısı>, "stories": [{ "id", "tr", "en", "icon" }] }`. Yeni hikâye gelince `stories`'e bir satır ekle (dosyaları yoksa mağazada "Yakında" karosu olarak görünür; dosyaları gelince otomatik açılır), `upcoming` sayısını düşür. Üstteki hikâye/ürün sayıları `packs.json`'dan otomatik hesaplanır.

## 6. Aşama E — Veritabanı yükleme (Behçet çalıştırır)

Betik: `yukle_<slug>.py` (`SERIES`, `STORY_NO`, sezon aralığı uyarlı). Önce tek sezon, sonra hepsi:

```
cd D:\PROJELER\lexis\lexis\content\lexo-lexa\<slug>
$env:SUPABASE_URL = "https://mrxeuxscyztpiuagsumh.supabase.co"
$env:SUPABASE_SERVICE_KEY = "<Secret key (sb_secret_...)>"    # Publishable key DEĞİL
python yukle_<slug>.py --sezon <ilk>
python yukle_<slug>.py
```

- Proje: `lexis` (id `mrxeuxscyztpiuagsumh`). Tablolar `cartoon_books` / `cartoon_book_chapters`; ses bucket `book-audio`.
- Varsayılan **kapalı** (`is_published=false`), tekrar çalıştırılabilir (upsert).
- ⚠ **Yayınlarken hem kitap hem bölüm satırları açılmalı.** RLS bölüm okuması için `cartoon_book_chapters.is_published = true` **ve** kitabın `is_published = true` ister. Sadece kitabı açınca sezon sayfası boş görünür (Bozkır'da yaşandı). `--yayinla` ikisini açar mı kontrol et; elle:
```sql
update cartoon_books set is_published = true where series = '<slug>';
update cartoon_book_chapters set is_published = true
 where book_id in (select id from cartoon_books where series = '<slug>');
```
- Yüklemeyi Behçet çalıştırır; Claude sonra Supabase MCP `execute_sql` ile doğrular. Tablo sütun adları: `cartoon_book_chapters.audio_path` / `audio_path_tr` (**`audio_url` yoktur**). Ses dosyası sayısı: `select count(*) from storage.objects where bucket_id='book-audio' and name like '<slug>/%'` (90 beklenir).
- Yükleme doğrulama sorgusu (90/90/0/90/90/90 beklenir: bölüm, EN ses, TR ses=0, TR metin, yayın, quiz=2):
```sql
select count(*) chapters, count(audio_path) en_audio, count(audio_path_tr) tr_audio,
       count(*) filter (where paragraphs_tr is not null) tr_text,
       count(*) filter (where is_published) pub,
       count(*) filter (where jsonb_array_length(quiz)=2) quiz2
from cartoon_book_chapters where book_id in (select id from cartoon_books where series='<slug>');
```

## 7. Aşama F — Kod/entegrasyon kontrol listesi (HEPSİ gerekli; Bozkır'da bazıları sonradan eklendi)

Aşağıdaki her yerde "son hikâye" listeleri vardır; yeni hikâyeyi hepsine ekle. `git grep -n "<önceki-slug>"` ve `git grep -n "story5\|STORY_COUNT"` ile eksik kalan yer olup olmadığını **mutlaka** tara.

**Backend** `backend/app/api/routes/cartoon.py`
- [ ] `STORIES` listesine satır: `{"story": <idx>, "key": "<slug>", "first_season": <ilk>, "seasons": 9, "title": {"tr": ..., "en": ...}}` (`MAX_SEASON` otomatik).
- [ ] `game_story` içindeki kitap sorgusu `.in_("series", [...])` ve yorum satırına yeni slug.
- [ ] Rozet migration (`supabase/migrations/<sonraki-numara>_lexo_story_badges_<slug>.sql`): `generate_series(ilk, son)`, kalıp `141_lexo_story_badges_balkanlar.sql`; `ON CONFLICT DO NOTHING`. Numarayı `ls supabase/migrations` ile kontrol et (Bozkır için 149 oldu). Önceki hikâyelerin rozetlerinin eksik olup olmadığına da bak (Özbekistan 37–45 eksikti; 149 ikisini birden kapsadı). Uygulama: Supabase MCP `apply_migration` (Behçet onaylarsa) — dosyayı da repoya ekle.

**Web** (`web/`)
- [ ] `web/src/lib/bookApi.ts`: `SERIES` listesine kayıt (slug, 2 dilli title, tagline şehir/yer listesi, gradient, `mascot:false`, `cover:'/book-covers/<slug>.svg'`).
- [ ] `web/src/lib/cartoonApi.ts`: `STORY_COUNT` = yeni sayı; `CARTOON_STORY` tipine `storyN: string` ve **13 dilin hepsine** `storyN` değeri; `storyTitle()` dizisi ve tipi. (13 dil: tr en de fr es it pt nl ru ar ja ko zh.)
- [ ] `web/src/app/(app)/lexo-lexa/page.tsx`: hikâye kartları `Array.from({ length: STORY_COUNT })` ile üretilmeli (eskiden sabit `[0,1,2,3,4]` idi → yeni kart görünmüyordu). `STORY_COUNT` import edilmiş olmalı.
- [ ] `web/public/book-covers/<slug>.svg`.

**Mobil** (`mobile/`)
- [ ] `mobile/src/api/books.ts`: `SERIES` kaydı (`colors` 2 renk).
- [ ] `mobile/src/api/cartoon.ts`: web ile aynı (`STORY_COUNT`, `CARTOON_STORY`, `storyTitle`).
- [ ] `mobile/src/app/(app)/lexo-lexa.tsx`: hikâye kartları `STORY_COUNT`'tan (sabit dizi yok).
- [ ] Yeni sürüm gerekir (OTA/store); web ile aynı çocuk-modu davranışı.

**Landing** (`landing/`, ayrı proje)
- [ ] `landing/src/lib/lexoLexaStrings.ts`: tip + 13 dilde `storyN`.
- [ ] `landing/src/components/LexoLexa.tsx` (Hint sonrası **kaydırılabilir hikâye şeridi** tasarımı): yalnız `STORIES` dizisine `{ start: <ilk sezon>, color: '#hex', known: [] }` eklenir; şerit kendiliğinden uzar (artık `[0..N-1]` düğme dizisi yok). Başlık `lexoLexaStrings.ts` içinde `story<N>` anahtarından okunur: 13 dilin hepsine ekle (eksik dilde başlık boş görünür); tip `LexoLexaStoryStrings` içine `story<N>: string` ekle.
- [ ] `landing/src/lib/lexoLexaStrings.ts`: sezon kartında "Yakında" **yoktur** (rozet kaldırıldı); henüz detayı yazılmamış sezonlarda `coming` metni 13 dilde "bu sezonun 10 bölümü dijital kitap olarak Lexis'te hazır" der. Sezon başına elle takip gerekmez; yeni hikâyede bu metne dokunma.
- [ ] `landing/src/components/KidsStories.tsx` (`/cocuk`): `Key` tipine ve `SERIES`'e kart (renk, lucide ikon). `status: 'live'` = dijital kitap yayında (Hikâye 1–7 hepsi `live`); yalnız sistemde hiç içeriği olmayan seriler `soon` (Siyer Yolunda, İlahi Grubu). **Yayın gününde `soon` → `live` çevirmeyi unutma** (Hint'te kart önce `soon` kalmıştı).
- [ ] `landing/src/lib/kidsLandingStrings.ts`: tip alanı + 13 dilde kart adı.
- [ ] `cd landing; npm run build` ile derle (Bozkır'da geçti).

**Yetişkin ve çocuk modu**: Dijital Kitap listesi `SERIES`'ten beslenir; çocuk modu aynı sayfaları kullanır. Yine de canlıda her ikisinde hikâye görünüyor mu gözle kontrol ettir.

**Oyun içeriği** — **yalnız yayın günü**: `python content/lexo-lexa/<slug>/oyun_icerik_<slug>.py` (kuru, rapor) → beklenen: 450 kelime, 90 hikâye; `--yaz` ile `backend/app/data/lexo_game_content.json`'a yazar (oyun havuzu yayın durumuna bakmaz, kelimeler hemen oyuna girer).

## 8. Aşama G — Yayın günü

Karar (Behçet): hikâyeler genelde **birlikte** canlıya alınır; ama Behçet "dijital kitap yayınlansın" derse kitap+bölümler hemen açılır (Bozkır'da öyle yapıldı), landing kartı da `live` yapılır (dijital kitap yayında olduğu için; çizgi film videoları sonra eklenir, sezon kartında "Yakında" etiketi yoktur).

Sıra:
1. Backend deploy (VPS, Docker Compose) → `STORIES`.
2. Web deploy (`app.lexiswords.com`).
3. Landing deploy (`lexiswords.com`, `/cocuk`).
4. Mobil yeni sürüm.
5. Kitap + bölüm satırlarını yayına aç (bkz. §6 SQL).
6. Oyun içeriği `--yaz`.
7. Canlıda gözle kontrol: yetişkin landing hikâye sekmesi; `/cocuk` kartı; web Çizgi Film sayfasında hikâye kartı; Dijital Kitap'ta kapak + 9 sezon + sezon sayfasında 10 bölüm; bir bölümde İngilizce ses çalıyor mu, cümle vurgusu; çocuk modunda kitap listesi.
8. Supabase Secret key'i yenile (sohbette paylaşıldıysa).

## 9. Çizgi film bölümleri (ayrı iş, "zamanı gelince")

- Çizgi film üretimi dijital kitaptan bağımsızdır; metin/ses/DB bitince beklemeden yayın yapılabilir.
- ⚠ **Numaralama tuzağı:** `yayin-kuyrugu/` dosyaları video sırasıyla (`S01E11`, `S01E12` …) numaralanır; DB'ye girerken **kitap numarasına** çevrilmeli (kitapta S1 yalnız 10 bölüm; "The Worst Waiter" kitapta S2E2 ama DB'ye S1E12 girmişti, düzeltildi). Yayın scripti kuyruk adını DB numarası olarak kullanıyorsa elle düzelt. `published_at` boş kalan bölüm listede yanlış sıralanır; tarih ver.
- Çizgi film için kredi harcayan araç kullanmadan önce sor; videoda altyazı yok; EN ve TR ayrı video.

## 10. Bitirme denetimi (sohbeti kapatmadan)

- [ ] Her sezonda: build uyarısı 0, `tr_check` TAMAM.
- [ ] 9 `season-NN.audio.en.json` var; 90 mp3 üretildi; DB sorgusu beklenen sayıları veriyor.
- [ ] Kod listesi (§7) tamam; `git grep` ile eski sabit diziler (`[0, 1, 2, 3, 4]`, `length: 5`) kalmadı.
- [ ] `STORY_COUNT` web ve mobilde güncel; landing derleniyor.
- [ ] Git: `git pull --rebase --autostash`, `git add` (yalnız ilgili yollar), `commit`, `push`; `git status` temiz (ilgisiz izlenmeyen dosyalara dokunma).
- [ ] `URETIM_DURUMU.md` güncel (neyin canlıda, neyin açık olduğu).
- [ ] **Sticker & Atölye:** `<slug>-` önekli 7 ürün (sticker, words-all, bookmark, bookmarks-all, coloring, cards, stamps) × (.jpg + .pdf) = 14 dosya hem `web/public/stickers/` hem `landing/public/stickers/` içinde; `pack-titles.json` (iki klasörde aynı) güncel; `packs.json` iki projede yeniden üretildi; `packs.json`'da yeni paket `items: 7`, `soon: false`. Mobil elle kod gerektirmez (`packs.json`'u lexiswords.com'dan okur).
- [ ] Tarihî kişi/figür taraması (§3) yapıldı; hiçbir usta/âlim/ressam yüzlü, sakallı veya yürüyen figür olarak yazılmadı.
- [ ] `tsc --noEmit` landing, web, mobil (yalnız ilgili dosyalarda hata yok), `py_compile` cartoon.py; değişen landing dosyalarında eslint.
- [ ] Landing'de "Yakında" yazan yer kalmadı (`git grep -n -i "yakında" -- landing/src/components/LexoLexa.tsx KidsStories.tsx`); yalnız içeriği olmayan seriler soon.
- [ ] Behçet'e açık kalanları tek listede söyle: deploy'lar, mobil sürüm, oyun içeriği günü, çizgi film, anahtar yenileme, doğrulanmayan noktalar.

## 11. Bozkır'da sonradan düzeltilen hatalar (tekrar etme)

1. Ses betiği sayı listesi 45'te bitiyordu → S46+ çökerdi.
2. Ses klasörü `.gitignore`'da yoktu → 131 MB commit riski.
3. `STORY_COUNT` ve `story6` başlıkları web/mobilde eksikti → sezonlar önceki hikâyenin altına düşerdi.
4. Lexo-Lexa sayfasında kartlar sabit `[0..4]` dizisiydi → yeni kart hiç görünmüyordu.
5. Landing (yetişkin sekmesi + `/cocuk` kartı) ayrı projede olduğu için unutulmuştu.
6. Kitap yayına açıldı ama bölüm satırları kapalı kaldı → sezon sayfası boş.
7. Rozet migration'ı yazıldı ama uygulanmadı; Özbekistan rozetleri de hiç eklenmemişti.
8. Çizgi film kuyruğu numaralaması kitaptan farklıydı (S2E2 eksik göründü).
9. Secret key sohbete yapıştırıldı → yenileme gerekti.
10. Sticker & Atölye paketleri ve S(ilk)E1 köprü kontrolü yapılmadı. (Hint'te ve Deniz'de de tekrar etti: ancak Behçet hatırlatınca yapıldı; artık §10 denetim listesinde zorunlu madde.)

## 12. Hint'te (Hikâye 7) eklenen dersler (tekrar etme)

11. Tarihî usta (Bihzad) ilk yazımda sakallı, yürüyen figür olarak yazılmıştı; figürsüz kural taraması sezon sonunda yapılmalı.
12. Hedef kelimeler ilk taslakta ≥2 kez kullanılmadığı için her sezonda toplu yama gerekti; taslağı 3'lü kullanımla yaz.
13. Landing'de dört ayrı "Yakında" izi vardı: `KidsStories` kart durumu, hikâye sekmesinde `· Yakında` eki, sezon kartı rozeti ve `coming` metni. Yayın günü hepsini birlikte düzelt.
14. Landing hikâye seçicisi 7 hikâyede yetersiz kalmıştı (3 sütunlu ızgara); 13+ hikâye için kaydırılabilir şeride çevrildi (`LexoLexa.tsx`). Yeni hikâye eklemek artık tek satır + `story<N>` başlıkları.
15. `STORY_COUNT` ve landing/`/cocuk` listeleri `git grep` ile kontrol edildi; sabit diziler kalmadı. Bu taramayı her hikâyede tekrarla.
16. Çakışan karakter adı (Zeynep) ve doğrulanamayan tarihî aralıklar (S59E8 yardım rakamı, S60 Delhi anlatıları) açık maddeler olarak `URETIM_DURUMU.md`'ye yazılmalı, sessizce geçilmemeli.
17. Mobilde `tsc` ilgisiz hatalar verirse (Sınavlar bölümü) yalnız hikâye dosyalarına bak; başka çalışmaların dosyalarına dokunma.

### 5.5 Sticker ürünlerini üretme (7 ürün kuralı)
Her hikâyede tam 7 ürün olmalı: sticker, words-all, bookmark, bookmarks-all, coloring, cards, stamps.
`content/lexo-lexa/sticker_uret/uret.py` hepsini üretir (kelimeler season-NN.json'dan, karakterler
gorseller/karakterler/*.svg'den, ikonlar icons.py'den). Yeni hikâye: `uret.py` içindeki `STORIES`'e giriş
ekle (slug, first sezon, şehirler, 2 karakter), `icons.py`'ye 12 ikon ekle, sonra `python3 uret.py <paket>`
çalıştır (coloring için önce `pdftoppm -r 300 -png -singlefile web/public/stickers/balkans-coloring.pdf /tmp/balkans-coloring-300`).
Sonra `pack-titles.json`'a hikâyeyi ekle; `node scripts/gen-sticker-packs.mjs` manifesti günceller.

**Adım adım (Deniz'de çalışan akış, 15 Aralık 2026):**
1. `icons.py`'ye hikâyeye özgü 12 ikonluk liste ekle (`DENIZ`); sıra: ikon 0 = sticker sayfasının ilk ikonu, 2–11 = ayraç ikonları, son = STAR; hazır ikonları (`BOZKIR[7][1]` kitap, `BOZKIR[8][1]` fener) yeniden kullanabilirsin; ikonları `g()` ile sar.
2. `uret.py`: `from icons import ... DENIZ` + `STORIES['deniz']` (`slug` = içerik klasörü, `first` = ilk sezon, `label`, `region`, 9 şehir = 9 sezonun durağı, `chars` = hikâyenin 2 yerel kahramanı [karakter svg adı, AD, GÜÇ, renk], `obj` = boyama sayfasındaki 2 ikon adı). Tarihî kişi/kutsal figür kart karakteri OLMAZ; yalnız kurgusal dostlar.
3. Çalıştırma ortamı: bulut çalışma alanı (cihazda `cairosvg` ve Google fontları yok). `pip install --break-system-packages cairosvg`; gerekli dosyaları `device_stage_files` ile getir (mascots `lexo|lexa-{merhaba,mutlu,dusunuyor,saskin}.png`, `season-NN.json` ×9, iki karakter svg'si, `balkans-coloring.pdf`, `uret.py`, `icons.py`) — klasör yapısı `/mnt/user-data/uploads/lexis/...` altında repo ile aynı kalmalı; `pdftoppm -r 300 -png -singlefile balkans-coloring.pdf /tmp/balkans-coloring-300`; `python3 uret.py <paket> all`.
4. Görsel kontrol: sticker/ayraç/kart/damga/boyama/kelime ve ayraç-sezon sayfalarının JPG'lerini yan yana birleştirip bak (taşan yazı, boş ikon, yanlış şehir var mı).
5. Çıktıları `/mnt/user-data/outputs/` altına kopyala (`device_commit_files` yalnız oradan okur), cihazda `web/public/stickers/` içine yaz; sonra `cp web/public/stickers/<paket>-* landing/public/stickers/` ve `pack-titles.json`'u iki klasörde aynı tut.
6. `cd web && node scripts/gen-sticker-packs.mjs` ve `cd landing && node scripts/gen-sticker-packs.mjs`; çıktı "N paket (+0 yakında)" olmalı.
7. Git: `uret.py`, `icons.py`, `web/public/stickers`, `landing/public/stickers` yollarını ekle; deploy (web + landing) sonrası mağazada ve mobilde "YENİ" rozetiyle görünür.

## 13. Deniz'de (Hikâye 8) eklenen dersler (tekrar etme)

18. **Sticker & Atölye 7 ürün** metin/DB/kod bitince unutuldu; Behçet "yalnız sticker bölümü eksik kaldı" diye hatırlattı. Hikâye metni bittiği anda §5.5 akışını çalıştır; bitirme denetiminde (§10) ilk bakılan madde olsun.
19. Cihazda (Windows) sticker üretimi çalışmaz; üretim bulutta yapılır, dosyalar `/mnt/user-data/outputs/` üzerinden cihaza yazılır (`uploads` yolu `device_commit_files`'ta reddedilir).
20. Dijital kitap yayına açılırken kitap (`cartoon_books`) VE bölüm (`cartoon_book_chapters`) satırlarının ikisi de `is_published=true` yapılır; doğrulama sorgusu: yayında bölüm sayısı = 90.
21. `pack-titles.json`'daki `upcoming` sayısı (henüz duyurulmamış yolda olan hikâye) yeni hikâye eklendiğinde Behçet'e sorularak ayarlanır; kendiliğinden azaltma.
22. Mobilin sticker ekranı paketleri `https://lexiswords.com/stickers/packs.json`'dan okur: landing deploy edilmeden mobilde görünmez.

## 14. Afrika'da (Hikâye 9) notlar (15 Aralık 2026)

23. Hikâye 9: `slug=afrika`, `first_season=73` (S73–S81), STORIES indeksi 8, rozet 🐪, migration `155_lexo_story_badges_afrika.sql`. Kod entegrasyonu tek yamayla (Python, `assert count==1`) yapıldı: backend `STORIES` + `.in_("series", [...])`, web/mobil `bookApi`/`books`/`STORY_COUNT=9`/`story9` (13 dil), landing `STORIES` şeridi, `KidsStories`, `kidsLandingStrings` (`afrika`); tsc landing/web/mobil temiz.
24. Betikler (`ses_uret`, `yukle`, `oyun_icerik`) önceki hikâyeden `sed` ile üretilir (slug, sezon aralığı, STORY_NO); sonra `grep -n "64\|72"` benzeri taramayla sabit sezon kalmadığı doğrulanır.
25. `pack-titles.json` satırı kod aşamasında eklendi (mağazada "Yakında" karosu); `upcoming` sayısına dokunulmadı, Behçet'e sorulacak.
26. Önceki hikâyedeki bir yan karakterin torunu/akrabası yeni hikâyede ana arkadaş olabilir (Juma): çakışma tuzağını çözer; SERI_BELGESI §7'ye yazılır.

## Ek notlar (Hikâye 11 sonrası, 16 Aralık 2026)
- Dijital Kitap kartında `tagline` ülke değil, hikâyenin ŞEHİR listesidir (TR'de Kudüs, Gazze, Halep gibi Türkçe adlar; EN'de Jerusalem, Gaza vb.). Kart tagline'ı kesilmez (line-clamp/numberOfLines yok), uzun liste alt satıra iner.
- Yayın sırası: git push → Vercel (landing+web) yeşil → backend deploy → rozet migration (159 gibi) → `yukle_<slug>.py` (kapalı yükler) → doğrulama SQL → yayına alma SQL → oyun içeriği `--yaz` + push → mobil sürüm → Secret key yenile.
- Landing/web `tsc` ve `npm run build` yerel diskte çok yavaş olabilir; asıl doğrulama Vercel build'idir (`list_deployments`, commit SHA ile).
- `pack-titles.json` içindeki `upcoming` sayısı her yeni hikâyede Behçet'e sorulur.
