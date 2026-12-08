# PROJE: Lexo & Lexa UZUN VİDEO (YouTube, yatay 16:9, 12 dilde tam dublaj)

Devir belgesi (güncel: 6 Aralık 2026, gece). Yeni sohbete şunu yaz:
"content/lexo-lexa/uzun-video/PROJE.md dosyasını oku ve §11'deki sıradaki adımdan devam et."
Yeni sohbette ayrıca Behçet bu belgeye dayanarak günlük **planlı görev** kuracak (§12 taslak).

---
## 1. Neden (vidIQ analizi, 6 Aralık 2026, @lexiswordsapp)
- 3 abone, 4.189 toplam izlenme, 67 video; son 3 ayda ~213 dk izlenme süresi, ortalama izlenme 16 sn; ~%93'ü Shorts akışı.
- YPP yeni başvuru eşiği (1 Şubat 2027'den): 1.000 abone + 8.000 saat (ya da 90 günde 20 milyon Shorts izlenmesi). Hedef kısa vadede GELİR değil: izlenme saati, abone ve uygulamaya trafik.
- YouTube "generic/repetitive/şablon" içeriği demonetize eder (slayt + ses dahil) → uzun videolarda özgün animasyon ve özgün hikâye şart; yalnızca durağan görsel + ses YAPILMAZ.
- Shorts üretimi DEĞİŞMEDEN devam eder (hikâye/sezon planına dokunulmaz, ekleme yapılmaz). Shorts = huni, uzun video = izlenme saati.

## 2. Kararlar (Behçet; güncel hâl)
1. Shorts'tan uzun videoya (ek olarak) geçiş: EVET. Uzun videolar YATAY 16:9 (1920×1080); dikey sadece Shorts.
2. Görüntü: 2B/2.5B animasyon (mevcut tarayıcı-canvas motoru); karakterler yatay kadraja yeniden yerleştirilir.
3. **12 dil, TAM DUBLAJ** (anlatım o dilde, ekrandaki yazılar o dilde): EN, ES, DE, FR, IT, PT, RU, AR, NL, JA, KO, ZH. **TR YOK** (sistem sesi güzel değil, vidIQ kredisi harcanmayacak). Sistemin amacı tüm dilleri öğretmek.
4. Ses: edge-tts (Microsoft sesleri, kredisiz), Behçet'in PC'sinde üretilir (bulutta ağ engelli). Kullanılan vidIQ kredisi: 0.
5. Tek kanal (@lexiswordsapp); her dil için ayrı oynatma listesi (12 liste).
6. **Birim:** her sezonda 10 bölüm var → sezon başına **2 uzun video** (Kısım 1 = bölüm 1–5, Kısım 2 = bölüm 6–10). Gerçek süre ses dosyalarından: 10–24 dk (§3).
7. **Başlangıç: Hikâye 1'den (S1)**, sırayla Hikâye 2, Hikâye 3. Hikâye 4 (Balkanlar) ve 5 (Özbekistan) bitince kuyruğun SONUNA eklenir (Behçet ayrı sohbetlerde yürütüyor).
8. Gömülü altyazı yok (çizgi film kuralı); ekran içi yazı + kelime vurgulu "chunk" yazıları var (S10E01 örneğindeki gibi). Dile göre yazı o dilde.
9. Örnek (S10E01 "The Blue Box", 2 dk) izlendi, beğenildi: yatay yerleşim, ses ve yöntem onaylı. Klasör: `uzun-video/ornek-s10e01/` (referans; render ~5,4 kare/sn, `run.ps1` ile).

## 3. Kapsam ve süreler (EN ses dosyalarından hesaplandı)
| Hikâye | Sezonlar | Kısım süresi (EN) | Kısım sayısı |
|---|---|---|---|
| 1 Lexo & Lexa (korsan serisi, B1→C2 kelime seviyesi artar) | S1–S9 | 17,7–24,3 dk | 18 |
| 2 Kutsal Yolculuk | S10–S18 | 10,2–23,2 dk | 18 |
| 3 Endülüs | S19–S27 | 11,7–23,0 dk | 18 |
| 4 Balkanlar (sonra ekle) | S28–S36 | – | 18 |
| 5 Özbekistan (sonra ekle) | S37–S45 | – | 18 |
- Şimdilik 54 kısım × 12 dil = **648 video ≈ 1,8 yıl** (günde 1). Hikâye 4–5 eklenince 1.080 video.
- Metin kaynağı: `kitap/season-01..09.txt`, `kutsal-yolculuk/season-10..18.txt`, `endulus/season-19..27.txt` (EN) — ses/zaman: `*.audio.json` / `*.audio.en.json` (cümle başlangıç-bitiş, `kind: title|sentence`, `p`/`s` indeksleri). EN mp3'ler PC'de: `kitap/audio/`, `kutsal-yolculuk/audio/en/`, `endulus/audio/en/` (git dışı).
- Not: Hikâye 1 kitap metni (bölüm ~4 dk) Shorts bölümünün (~80 sn) GENİŞ hâli; dikey Shorts sahneleri yatay videoya doğrudan çevrilmez, yeniden yazılır (karakter çizimleri yeniden kullanılır).
- Aynı kısım 12 dilde çıkacak; farklı süreler (DE uzun, ZH kısa) sahneleri bozmaz çünkü sahneler `at(cümleNo)`'ya bağlıdır.

## 4. Yayın mantığı (günlük görev bunu uygular)
- Günde 1 uzun video. **Dil rotasyonu:** EN → ES → DE → FR → IT → PT → RU → AR → NL → JA → KO → ZH → (başa).
- **Her dilin kendi kuyruğu sıralıdır:** o dilin oynatma listesi hikâye sırasıyla ilerler (H1-S1-K1, H1-S1-K2, H1-S2-K1 …). Bugünün dili belli olunca onun sıradaki yayınlanmamış kısmı seçilir.
- Kayıt defteri: `uzun-video/yayin-defteri.json` (dil → yayınlanan kısımlar, tarih, YouTube linki). Görev her çalışmada okuyup/yazar; aynı (kısım, dil) ikilisi ASLA tekrar üretilmez.
- Ilk 12 gün aynı görsel 12 dilde çıkar (aynı kısım). Tekrar/şablon riski izlenecek: gerekirse diller kısım olarak kaydırılır (ör. her dil bir önceki dilden 1–2 kısım geride başlar). Karar: başlangıçta SIRALI, vidIQ ölçümüne göre ayarla.
- Hikâye 4/5 hazır olunca `kuyruk` listesinin sonuna eklenir; defter sayesinde plan bozulmaz.
- Yeni kısım ihtiyacı: her dil kendi kuyruğunda ilerlediğinden en geç **12 günde bir yeni kısmın sahnesi** hazır olmalı (pratikte 3 kısım önde çalışılır).

## 5. Üretim hattı (bir KISIM için; 12 dile çoğalır)
1. **Sahne yazımı (Claude, 1 kez/kısım):** yatay (1920×1080) sahneler; cümle numarasına bağlı kamera/kompozisyon; bölüm başına ~15–25 plan. Dilden bağımsız.
2. **Metin çevirisi (Claude):** EN cümle listesi → 11 dile, cümle sayısı BİREBİR aynı (`lang/<kod>/<sezon>-k<1|2>.json`: başlık, cümleler, ekran balonları, final kartı kelimeleri ve tanımları). Özel adlar çevrilmez (Lexo, Lexa, Rook, Barnaby, Zeytin…). Okunuş sözlüğü (`say`): edge-tts "Lexa/Lexo"yu yanlış okuyabilir; her dil için fonetik yazım (ör. TR deneyimi: "Leksa/Lekso").
3. **Ses (Behçet PC, edge-tts, kredisiz):** `ses_uret_uzun.py` (yazılacak; `kitap/ses_uret_kitap.py` kalıbı) → `<dil>/<kısım>.mp3` + zaman çizelgesi JSON (başlık + cümle başlangıç/bitişleri). Bölümler arası 1,5 sn sessizlik + bölüm başlık kartı.
4. **Zamanlama:** `build_timing.py` (örnekte var, `--lang` ile genişletilecek) → `timing.js`.
5. **Render (Behçet PC):** `node engine/render.js video 6 --format 16:9` + `ANIM_LANG=<kod>`; ~20 dk video ≈ 36.000 kare ≈ 1–2 saat (işçi sayısını artır). `mix.ps1` (müzik + ses; sidechain, loudnorm).
6. **Yükleme (Claude in Chrome / YouTube Studio):** başlık, açıklama, dil, oynatma listesi, bölüm (chapter) zaman damgaları, kapak (§8). Yayın modu: bkz. §10-1.
7. **Defter + ölçüm:** `yayin-defteri.json` güncelle; 2–3 haftada bir vidIQ ile ölç.

## 6. Dile bağlı teknik işler (BİR KEZ yapılacak, ilk sohbetin başında)
- Fontlar: motorda **CJK yok** → Noto Sans JP/KR/SC (alt küme veya tam) ekle (`engine/fonts/`, `engine/video/boot.js` FONTS listesi). Kiril: Inter'in Kiril desteğini ve Bungee başlık yedek fontunu doğrula. Arapça: Noto Naskh Arabic mevcut.
- **Arapça RTL:** `F.captions` ve final kartı için sağdan-sola düzen; balon ve başlık metinleri de.
- **CJK yazı:** boşluksuz; kelime yerine karakter/anlamlı küme ile "chunk" ve vurgulu hedef kelime.
- Çok dilli yazı katmanı: sahneler metni `L(key)` ile okur; `lang/<kod>.js` + `ANIM_LANG`; `score.js` kelime/chunk üretimi dile göre (örnek `score.js` EN-only).
- edge-tts ses adayları (HİÇBİRİ test edilmedi, PC'de `edge-tts --list-voices` ve 3 cümlelik denemeyle doğrula): EN en-US-JennyNeural (kitap sesi), ES es-MX-DaliaNeural / es-ES-ElviraNeural, DE de-DE-KatjaNeural, FR fr-FR-DeniseNeural, IT it-IT-ElsaNeural, PT pt-BR-FranciscaNeural, RU ru-RU-SvetlanaNeural, AR ar-SA-ZariyahNeural / ar-EG-SalmaNeural, NL nl-NL-ColetteNeural, JA ja-JP-NanamiNeural, KO ko-KR-SunHiNeural, ZH zh-CN-XiaoxiaoNeural. Tek anlatıcı (kitaplardaki gibi); ritim: -8% hız.
- Çeviri kalitesi: doğal çeviri benden; ana dili konuşan kontrolü yok. İlk yayınlardan yorum/geri bildirim izle; CJK ve Arapçada özellikle dikkat.

## 7. Sahne üretim stratejisi (en büyük iş yükü)
- Yük: 1 kısım = 5 bölüm ≈ 20 dk animasyon. Hız için **hikâye başına "mekân/prop kiti"** (örn. H1: gemi güvertesi, kamara, ada, mağara; H2: durak şehirleri; H3: Endülüs mekânları) + yatay sahne yardımcıları (üçte bir kuralı, karakter yerleşimi, geniş arka planlar). `ornek-s10e01/props.js` + `film.js` kalıbı genişletilir.
- Karakter/mekân kuralları: KARAKTER_TASARIM.md (her hikâyede), Hikâye 2/3 için DINI_INCELEME ve kutsal şahsiyet kuralı (§12).
- Sıra: kısım n sahnesi yazılırken n−1 çevrilip n−2 render/yüklenir (boru hattı).

## 8. YouTube yayın şablonu
- Başlık: `[Hikâye adı] — Season X, Part 1 (Episodes 1–5) | Learn <Dil> with Lexo & Lexa` (dilde yerelleştir, 12 dil).
- Açıklama (sabit, profesyonel): 2 cümle özet + bölüm zaman damgaları (chapters) + o kısmın 5 kelimesi + uygulama linki (lexiswords.com) + "A Lexis Production" + Shorts'taki hikâyeye çağrı. Dil başına ayrı metin.
- Video dili: ses diline göre ayarla. Oynatma listesi: dil başına 1 ("Lexo & Lexa — Full Story (<Dil>)"); gerekirse hikâye bazlı alt liste.
- Kapak: motorun `stills` ile yatay kapak; üstte dilde başlık + Lexo/Lexa.
- Yapay zekâ/değiştirilmiş içerik etiketi: YouTube formunda uygun şekilde işaretle.
- Shorts açıklamalarına "Full Season" linkini sonra ekle (huni).
- Final kartı (video sonu): 5 hedef kelime; **kelime videonun dilinde, anlam İngilizce** (öneri; bkz. §10-2).

## 9. Müzik
- Çizgi film kuralı: yalnızca 3 telifsiz parça (hidden-agenda, sneaky-adventure, ghostly-gathering; `yayin-kuyrugu/_uretim/muzik/`), bölüme göre seç, 20 dk için döngü + yumuşak geçişler, loudnorm -20, ses sidechain.
- UYARI: Kelime Shorts videolarında eski müzik YouTube telif ihlali aldı; 6 Aralık'ta orada tek parça `lexis-track.mp3` kullanılmaya başlandı. Uzun videolar telif nedeniyle monetize edilemezse tüm izlenme saati boşa gider → ilk 2–3 videodan sonra YouTube Studio "Telif" durumunu kontrol et; sorun çıkarsa `lexis-track.mp3`'e geç (karar §10-3).

## 10. Açık kararlar (yeni sohbette Behçet'ten alınacak)
1. Yayın modu: Shorts'ta "Yayınla" serbest (30 Kasım kararı). Uzun videolar için de doğrudan yayın mı, ilk 3 video taslak mı? (Öneri: ilk 3 taslak → onay → sonra serbest.)
2. Final kartı: kelime videonun dilinde, anlam İngilizce (öneri). Alternatif: kaynak dil seçimi/iki dilli.
3. Müzik: 3 telifsiz parça (çizgi film kuralı) mı, `lexis-track.mp3` mü?
4. Dil kuyruğu: sıralı (öneri) mı, kaydırmalı mı (§4)?
5. Yayın saati (günlük) ve render zamanlaması: bilgisayar geceleri kapalı olabiliyor → 20 dk video render'ı 1–2 saat; üretimi önceden (2 gün ilerde) yap.
6. Bölüm başlık kartları (her bölüm girişinde 3 sn) ve "A Lexis Production" girişi uzun videolara eklensin mi?
7. Çeviri doğrulama: ilk dillerde ana dili konuşan biri kontrol etsin mi?

## 11. Sıradaki adımlar (yeni sohbet)
1. §10 kararlarını al (varsayılanları öner).
2. Yatay motor altyapısı: `lang/` yapısı, `ANIM_LANG`, çok dilli `score.js`, fontlar (CJK/Kiril), RTL, CJK chunk. Test: `ornek-s10e01` metnini ES/AR/ZH/JA ile tek sahnede çiz (sheet).
3. `ses_uret_uzun.py` + PC'de 12 dil için ses seçimi (Behçet dinler).
4. İlk kısım: **Hikâye 1, Sezon 1, Kısım 1 (S1E1–E5, 17,7 dk EN)**: sahneler + EN → 11 dil çeviri; EN ve ES ile pilot yayın; ölç.
5. Defter + yükleme şablonu; planlı görevi kur (Behçet).
6. İlerleyen: 12 günde bir yeni kısım sahnesi (boru hattı), Hikâye 4–5 ekleme.

## 10b. Varsayılan kararlar (7 Aralık 2026 oturumu; Behçet itiraz etmedikçe geçerli)
1. Yayın modu: ilk 3 uzun video TASLAK (Behçet onaylar) → sonra doğrudan yayın.
2. Final kartı: kelime videonun dilinde, anlam İngilizce.
3. Müzik: 3 telifsiz parça; ilk 2–3 videodan sonra YouTube Studio "Telif" kontrolü, sorun varsa `lexis-track.mp3`.
4. Dil kuyruğu: başlangıçta SIRALI; vidIQ ölçümüne göre kaydırmalı.
5. Yayın saati: günlük 19:07 TR (Shorts 14:47 ve Threads 18:23 görevleriyle çakışmasın); render 2 gün önceden.
6. Her bölüm girişinde 3 sn başlık kartı + kısa "A Lexis Production" girişi: EVET.
7. Çeviri doğrulama: ilk yayınlardan sonra yorum/geri bildirimle; ayrı kontrolcü yok.

## 11b. İlerleme günlüğü
- 6 Aralık gece: PROJE.md, yayin-defteri.json, ornek-s10e01 hazırlandı.
- 7 Aralık (adım 1 + adım 2 başladı): §10b varsayılanları yazıldı. `ortak/diller.js` (12 dil kaydı: edge-tts ses adayı, RTL/CJK bayrağı, font, okunuş sözlüğü `say`) ve `ortak/chunker.js` (dile duyarlı kelime/chunk üretimi; CJK için Intl.Segmenter, hedef kelime eşleme) yazıldı; `node ortak/test_chunker.js` EN/ES/AR/JA/ZH/KO için çalışıyor.
- 7 Aralık (adım 2 devamı, ornek-s10e01 motoru üzerinde; Chrome'da henüz denenmedi): Arapça sağdan sola çizim motorda ZATEN vardı (gfx.js `layoutText`). Eklenenler: (a) Noto Sans SC/JP/KR (değişken, 100–900) `engine/fonts/`'a indirildi + `boot.js` FONTS (git'e girmez; yeniden indirmek için `python ortak/fonts_indir.py <fonts klasörü>`); (b) `gfx.js`: 'cjk' yazı türü, `G.lang` (`?lang=` / `ANIM_LANG`), dile göre CJK fontu; (c) `render.js --lang <kod>` / `ANIM_LANG`; (d) `film.js` `F.captions` dile duyarlı (RTL'de kelime sırası ters, CJK'de boşluksuz, EN/ES vb. büyük harf); (e) `score.js` artık `ortak/chunker.js` kullanıyor (`S.LANG/RTL/CJK`, `VT.hedef` ile dile özel hedef kelimeler); `index.html` ortak/ betiklerini yüklüyor. NOT: ornek-s10e01/ortak/ ortak/'ın KOPYASIDIR (render sunucusu üst klasörü sunmaz); ortak/ değişince kopyala.
- 7 Aralık: dil paketi yapısı: `ornek-s10e01/lang/<kod>.js` = { lines (32 cümle, EN ile birebir), hedef (dile özel hedef kelime biçimleri), tx (ekran yazıları: başlık, balonlar, defter satırı, final kartı kelimeleri) }. `score.js` paketi okur (cümle sayısı uyuşmazsa hata verir); `scenes.js`/`props.js` sabit İngilizce yerine `S.TX` kullanır; final kartında kelime videonun dilinde, anlam İngilizce (§10b-2). Paketler: en, es, ar, ja, zh (ZH/JA/AR/ES çevirileri benim; ana dil kontrolü yok). `ortak/chunker.js` Arapça harekeleri (tashkeel) yok sayar. Test: `$env:ANIM_LANG="ja"; node engine/render.js sheet 0 125 20`. Zamanlar şimdilik EN sesinden (diğer dillerin sesi adım 3).
- 7 Aralık: ES/AR/JA/ZH sheet testi YAPILDI (PC, Chrome): CJK fontları, Arapça RTL (kelime sırası, noktalama, balonlar), hedef kelime vurgusu, final kartı doğru çalışıyor. Bulunan tek sorun: defter sayfasındaki "Start where two seas meet" satırı taşıyordu (EN'de de vardı) → props.js'te iki satıra bölünüp sığdırıldı (yeniden sheet ile doğrulanmadı). Küçük not: AR final kartında kelimeler sola hizalı (RTL'de sağa hizalamak istenirse scenes.js).
- 7 Aralık (adım 3 başladı): `ortak/ses_uret_uzun.py` yazıldı (dry modda test edildi; edge-tts gerçek çağrısı PC'de denenmedi). Modlar: `--list-voices` (aday sesler var mı), `--sample` (12 dil × 3 cümle → `ortak/ses_ornek/<dil>.mp3`, Behçet dinler), `lang/<dil>/<kısım>.json` (→ `ses/<dil>/<kısım>.mp3` + `.audio.json`: chapter kartı ≥3 sn, bölüm arası 1,5 sn, cümle zamanları). Lexo/Lexa seste `say` sözlüğüyle fonetik okunur, ekranda orijinal kalır.
- 7 Aralık: PC'de `--list-voices` ve `--sample` çalıştı (edge-tts 7.4.2). Sonuç: 10/12 aday ses katalogda VAR; Almanca Katja ve Fransızca Denise katalogdan kalkmış (örnek üretimi yine de çalıştı ama güvenilmez) → `diller.js`'te de-DE-TanjaNeural ve fr-FR-YvetteNeural'e çevrildi (iki kopya). Behçet 12 örneği dinleyip onaylayacak (de/fr örnekleri yeni sesle tekrar üretilmeli: `--sample --lang de`, `--lang fr`). Windows notları: `pip` başlatıcısı bozuk → `python -m pip`; betik artık UTF-8 okuyor.
- 7 Aralık: `ortak/build_timing.py` yazıldı (dry veriyle test edildi): çevrilmiş kısım JSON'u + `ses/<dil>/<kısım>.audio.json` → `timing.js` (`VT.lines` [t0,t1,c,p,s], `VT.chapters` [başlık kartı t0/cardEnd, i0/i1 cümle aralığı], `VT.end`). Cümle sayısı uyuşmazsa hata verir. Not: gerçek kısımlarda dil paketi (`lang/<kod>.js`) yalnızca `tx` + `hedef` taşıyacak; cümleler VT'den gelecek (score.js'te `PACK.lines` kontrolü buna göre gevşetilecek).
- score.js çok bölümlü kısım desteği: `VT.chapters` varsa `S.MULTI`, `S.CHAPTERS`, `S.atC(c,k,f)`, `S.chapterAt(t)`, `S.captionsOn(t)`; `film.js` `F.chapterCard` (bölüm başlık kartı, `diller.js` `bolum` etiketi 12 dilde); `PACK.lines` artık opsiyonel (yoksa cümleler VT'den). Node'da sahte 2 bölümlü VT ile doğrulandı; görsel doğrulama PC'de (sheet) bekliyor.
- 7 Aralık (gece): **H1-S01-K1 TAMAM (EN + ES üretildi).** 5 bölüm sahnesi (e1–e5.js) + 11 dil çevirisi (`lang/<kod>/s01-k1.json`, `h1-s01-k1/lang/<kod>.js`) yazıldı. Tek komutla üretim: `uzun-video` klasöründe `.\uretim.ps1 -Lang <kod>` (ses → timing → render → mix → `yayin-kuyrugu/<kod>/` teslimi; ~90 dk/dil; `-SkipAudio`, `-Dry`). EN 17,7 dk (−20,9 LUFS), ES 19,3 dk (−20,4 LUFS), 1920×1080/30fps. Sahne kontrolü (12'şer kare) temiz. Bulunan/giderilen hata: vurgulanan (aktif) kelime %10 büyüyünce komşu kelimeye değiyordu (JUSTSPEAKERS) → `film.js` kelime boşluğu 28→48 (h1-s01-k1 ve ornek-s10e01). EN/ES bu düzeltme ÖNCESİ render edildi (izlemede fark edilmedi, yeniden render gerekmez); DE ve sonrası düzeltmeli.
- Yayın kuyruğu düzeni (planlı görev bunu okur; git dışı, `uzun-video/.gitignore`): `yayin-kuyrugu/<dil>/H1-S01-K1.mp4`, `H1-S01-K1-aciklama.md` (ilk satır `TITLE: …`, ikinci `LANGUAGE: <dil>`, `---` sonrası açıklama gövdesi; bölüm zaman damgaları gerçek sesten), `H1-S01-K1-kapak.png` (1280×720). Üreticiler: `ortak/kapak_uret.py` (Pillow+raqm; arka plan `ortak/kapak/arka.png` motor çizimi; 12 dil kapağı HAZIR), `ortak/aciklama_uret.py` (sesi olan dil için; `uretim.ps1` her dilin sonunda otomatik çalıştırır ve mp4'ü kuyruğa kopyalar). Başlık: `Lexo & Lexa: <kısım adı> — <Sezon 1, Kısım 1 (Bölüm 1–5) yerelleştirilmiş> | <Dil öğren> with Lexo & Lexa`. Açıklamalar 11 dilde benim çevirim, ana dil kontrolü yok.
- Yayın: günde 1 uzun video, rotasyon en, es, de, fr, it, pt, ru, ar, nl, ja, ko, zh (7 Aralık = en). Mod `taslak` (özel yükleme); ilk 3 video onaylanınca `yayin-defteri.json` `mod` → `yayin`. Bekleme yok: hazır olan dil o günün sırası gelince yüklenir; sırası gelen dil hazır değilse görev üretimi ilerletir (tek dil/oturum yetmez, render PC'de elle). Kuyrukta HAZIR olması gereken: en (7 Ara), es (8 Ara), de (9 Ara), fr, it, pt…; Behçet geceleri `.\uretim.ps1 -Lang de; …` ile 2 gün önden üretir.
- Sırada (kısım 2 ve sonrası): (a) Behçet kalan 10 dili sırayla render eder (DE→FR→IT→PT→RU→NL; AR/JA/KO/ZH önce `sheet` ile görsel kontrol); (b) kapak/açıklama üreticileri yeni kısım için `--part s01-k2 --folder h1-s01-k2` ile çalışır (kapak_uret.py başlığı `tx.title`'dan alır; arka plan aynı kalabilir); (c) H1-S01-K2 (S1E6–E10) sahneleri + 11 dil çevirisi (kalıp: `h1-s01-k1/` kopyala, e1–e5.js'i yeni bölümlerle değiştir; her dilin kuyruğu 12 günde bir yeni kısım ister: S01-K1 12 günde biter → S01-K2 sahneleri ÖNCEDEN hazır olmalı, en geç 19 Aralık'a kadar); (d) 3 videodan sonra YouTube telif kontrolü (yedek `lexis-track.mp3`); (e) 2–3 hafta sonra vidIQ ölçümü, dil sırası ayarı.

- 8 Aralık: 12 dilin tamamı H1-S01-K1 hazır (yayin-kuyrugu/<dil>/ mp4+aciklama+kapak; RU 19,8 dk, AR/JA/KO/ZH önizleme sonrası üretildi). `yayin-defteri.json` hazir güncel (en hariç). `ortak/aciklama_uret.py` artık `TAGS:` satırı (videonun dilinde 11 etiket) ve açıklamanın ilk cümlesinde anahtar kelime üretir (§11c); EN açıklaması elle yazılmıştı, olduğu gibi kaldı. `ortak/ses_uret_uzun.py`: edge-tts 10 deneme (15→90 sn bekleme), tırnak/tire/soru işareti sadeleştirme, önbellekli devam; Svetlana (RU) aralıklı bağlantı kesiyor, gerekirse sesi `ru-RU-DmitryNeural` yap.
- 8 Aralık BULGU: mp4'ler 440–550 MB; planlı görev bulutta >400 MB aktaramıyor, Chrome file_upload 10 MB sınırlı → videoyu Behçet Studio'ya ELLE yükler (Studio taslak başlığı dosya adı: `h1-s01-k1\out\H1-S01-K1-<dil>.mp4`), planlı görev (19:07) videoyu Studio'da bulup başlık/açıklama/TAGS/kapak/liste/görünürlüğü tamamlar (görev prompt'u buna göre güncellendi). Video Studio'da yoksa görev hiçbir şey yüklemez, üretimi ilerletir.

## 12. Planlı görev taslağı (Behçet kuracak)
Günlük görev adımları: (a) `yayin-defteri.json` + bugünkü dil → sıradaki kısmı seç; (b) çeviri/ses/sahne hazır mı kontrol et, hazır değilse raporla ve atla; (c) PC'de render + mix (veya önceden render edilmiş dosyayı al); (d) YouTube'a yükle (§8 şablonu, §10-1 modu); (e) defteri güncelle ve kısa rapor ver. Klasör bağlantısı: PROJELER\lexis\lexis (repo) görevine bağlı olmalı.

## 13. Değişmez içerik kuralları (tüm hikâyeler)
- Peygamberler ve kutsal şahsiyetler (imam/evliya dahil) çizilmez/silüet/ses olmaz; mekân, ışık, ses ile anlatılır. Savaş/şiddet/ölüm gösterilmez; 9+; ibadetle şaka yok; camilerde giyim kuralı (Lexo ihramlı, Lexa başörtülü vb.). Hikâye 2/3 metinleri DINI_INCELEME/DOGRULAMA listelerine göre.
- Çizgi film videolarında gömülü altyazı yok.
- Hikâye 4/5 (Balkanlar S28–S36, Özbekistan S37–S45) ayrı sohbetlerde; tamamlanınca bu kuyruğa eklenecek (`balkanlar/PROJE.md`, `ozbekistan/PROJE.md`).

## 14. Ölçüm (başlangıç 6 Aralık)
Toplam izlenme süresi (3 ayda ~213 dk), uzun video ortalama izlenme süresi/%, dil bazlı izlenme, Shorts → uzun video geçişi, aramadan gelen izlenme, abone (3). 2–3 hafta sonra vidIQ ile yeniden ölç.

## 11c. YouTube açıklama/etiket kuralı (7 Aralık 2026, Behçet onayı; vidIQ açıklama puanı 100)
- Her <kisim>-aciklama.md'de `TAGS:` satırı olur: en az 10 etiket, VİDEONUN DİLİNDE (kanalın varsayılan Türkçe etiketlerini silip bunları gir): learn <dil>, <dil> vocabulary, <dil> story, learn <dil> with stories, <dil> listening practice, seviye (B1…), language learning, vocabulary, animated story for learners, Lexo and Lexa, Lexis (dile çevrilmiş biçimleriyle).
- Açıklamanın İLK 200 KARAKTERİNDE bu etiketlerden anahtar kelimeler geçer (örn. "Learn English vocabulary with a story! …"). Sonra bölüm zaman damgaları, 5 kelime, linkler, hashtag'ler.
- Başlık değişmez (§8 şablonu aynen kalır); vidIQ "çok uzun/duygu yok" uyarısı yok sayılır.
- Yükleme görevi (adım 4) etiketleri de Studio'da girer.
