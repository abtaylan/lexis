# PROJE: Lexo & Lexa Bozkır Yolunda — Türkçenin İzinde (Hikâye 6, S46–S54)

Bu dosya yeni sohbetlerde devam etmek için devir belgesidir. Yeni sohbete şunu yaz: "content/lexo-lexa/bozkir/PROJE.md dosyasını oku ve oradaki sıradaki adımdan devam et."

## 1. Durum (14 Aralık 2026)
- Repo: `D:\PROJELER\lexis\lexis` (GitHub `abtaylan/lexis`), klasör: `content/lexo-lexa/bozkir/`.
- HAZIR (bu sohbet, henüz commit edilmedi): `PROJE.md`, `SERI_BELGESI.md`, `SEZON_PLANI.md` (9 sezon × 10 bölüm, Behçet'in taslağından), `DOGRULAMA_LISTESI.md` (6 ana nokta web'den kontrol edildi), `KARAKTER_TASARIM.md`, `SES_VE_ALTYAZI_PLANI.md`, `URETIM_DURUMU.md`, `TASLAK_ORIJINAL.md` (Behçet'in ilk md'si, değişmeden), üretim betikleri (`build_tr.py`, `tr_check.py`, `ses_uret_bozkir.py`, `yukle_bozkir.py`, `oyun_icerik_bozkir.py`; Özbekistan kopyası, S46–S54 ve `bozkir`/story 6 olarak uyarlandı, çalıştırılmadı).
- YOK: hiçbir sezon metni (EN/TR), ses, video, oyun, DB yükleme, karakter SVG'leri, kapak.
- Kural (Özbekistan'dan devralınan): önce metin (EN+TR), sonra EN ses ve DB yükleme (kapalı), yayın günü birlikte açılış. TR ses yok, videoda altyazı yok.

**Kapsam ve süreç (Hikâye 2–5 ile birebir; ana/alt başlıklar ve durum): `KAPSAM_SUREC.md`.**

## 2. Özet
Hive'deki Özbekistan finalinden (S45E10) sonra Dede'nin beşinci defteri açılır. Lexo ve Lexa doğuya, Oş'tan Tanrı Dağları'na, Kaşgar'a, Balasagun'a, Talas ve Taraz'a, Otrar'a ve Türkistan şehrine gider; Sırderya bozkırında yurt sofrasıyla kapanır, ardından Pamir'e (Hikâye 7) dönülür. Tema **dil, söz ve ilim**: Divanü Lügati't-Türk, Kutadgu Bilig, Farabi, Ahmed Yesevi'nin hikmetleri. Lexa yolculuk boyunca çok dilli kendi sözlüğünü yazar.

| Sezon | Durak | Seviye |
|---|---|---|
| S46 | Fergana'dan Oş'a | A2 |
| S47 | Tanrı Dağları, kervan yolu (Naryn, Taş Rabat) | A2+ |
| S48 | Kaşgar I: Sözün Hazinesi | B1 |
| S49 | Kaşgar II: İpek ve Ses | B1+ |
| S50 | Balasagun: Mutluluk Veren Bilgi | B2 |
| S51 | Talas ve Taraz | B2+ |
| S52 | Otrar ve Farabi | C1 |
| S53 | Türkistan şehri: Hikmetin Sesi | C1+ |
| S54 | Bozkırın Sofrası | C2 |
Küresel sezon numaraları: S46–S54; rozet `lexo_season_{n}`; backend `STORIES` 6. hikâye (`story: 5, key: 'bozkir', first_season: 46, seasons: 9`); DB: `series='bozkir'`, `story_no=6`.

## 3. Behçet'in taslağında bulduğum tutarsızlıklar (önerilenle düzeltildi)
1. **Başlangıç noktası:** Taslak "Özbekistan'ın bittiği yer (Fergana)" diyor, ama Özbekistan S45 finali Hive/Harezm'de bitiyor (Fergana S38). Öneri: S46E1 Hive'den dönüşü tek paragrafla geçer (Dede'nin boş beyaz defteri, ilk satır "Doğuya."), sonra Fergana Vadisi'nden Oş'a yol.
2. **Defter sırası:** Taslak "Altıncı Cilt" diyor; Özbekistan'da defter dördüncüydü, bu hikâyede **beşinci defter**. S54E10 başlığı: "Defterin Beşinci Cildi Kapanır". (Hikâye numarası 6, defter numarası 5.)
3. **Seviye etiketleri:** Taslak A2, A2, B1, B1, B2, B2, C1, C1, C2 diyor; Özbekistan'da (ve Balkanlar'da) 9 basamak var: A2, A2+, B1, B1+, B2, B2+, C1, C1+, C2. Bozkır aynı merdiveni kullanır, kelime sayıları Özbekistan'la aynı (A2≈260 … C2≈560).
4. **Zeytin:** Taslak karakter listesinde Zeytin yok; Hikâye 2–5'te var. Devam eder (kapıda bekler, hayvana merhamet).

## 4. Kalıcı kurallar (özet; ayrıntı SERI_BELGESI.md)
- Peygamber ve kutsal şahsiyetler çizilmez, siluet/gölge/ses de yok. Veli ve âlimler: **Ahmed Yesevi yalnızca ışık ve ses (hikmetler), asla figür**; Kaşgarlı Mahmud ve Yusuf Has Hacib kitapları, kalem tutan el ve ses üzerinden; Farabi (filozof ve bilim insanı) Harezmi/İbn Sina kalıbıyla kısa ve saygılı çizilebilir (§9'da Behçet onayı bekliyor).
- Savaş, işgal, şiddet, ölüm yok: Talas Muharebesi, Moğol akını, Otrar'ın sonu, Manas destanının savaş sahneleri anlatılmaz. Zarar ve onarım "zaman, deprem, hava" diliyle.
- Güncel siyaset, sınır, milliyet ve köken tartışmaları yok: Kaşgar yalnızca "Kaşgar şehri"; Farabi ve Yesevi'nin kökeni/milliyeti anlatılmaz; "bugünkü ülke" adlandırması yapılmaz (yer adları Türkçe).
- Yaş 9+, ibadet ve kutsal konularda şaka yok, cami kuralı (başörtü, uzun giysi, ayakkabı, Zeytin dışarıda); türbe ve medrese dıştan.
- Her bölüm: 5 hedef kelime (≥2 kez), 2 quiz; kelime sayıları seviyeye göre; 10 bölüm/sezon; kısaltma yok; hayvana, yoksula, yolcuya, misafire merhamet her sezonda.
- DOGRULAMA_LISTESI.md'deki "doğrulanacak" ve SEZON_PLANI'ndaki ⚠ maddeler yazımdan önce web'den kontrol edilir; sonuçlar sezon notlarına yazılır.

## 5. Üretim hattı (Özbekistan kalıbı)
Referans: `content/lexo-lexa/ozbekistan/`, `kitap/`.
1. `season-NN.txt` (EN) ve `season-NN.tr.txt` (TR, cümle hizalı). Format: `=== SxEy | Title | Level`, `@words`, `@text`, `@quiz`; başlık `# SEASON NN | Title | Level`.
2. EN json: `python ..\kitap\build_book.py season-46.txt` (bkz. `kitap/README_KITAP.md`).
3. TR: `python build_tr.py 46 47 ...` ve `python tr_check.py 46 ...` (cümle sayısı eşleşmeli).
4. Oyun içeriği: `oyun_icerik_bozkir.py` (kuru çalışma varsayılan, `--yaz` yalnız yayın günü).
5. Ses: `ses_uret_bozkir.py` (EN edge-tts `en-US-JennyNeural`; TR ses yok).
6. DB: `yukle_bozkir.py` (kapalı yükler; metin+kelime+quiz+EN ses).
7. Backend/istemci: `cartoon.py::STORIES` 6. hikâye, `MAX_SEASON=54`; rozet migration `lexo_season_46..54` (mevcut en son migration numarasından sonraki numara); Dijital Kitap "Hikaye6", kapak `web/public/book-covers/bozkir.svg`.
8. Yayın günü: yalnız Bozkır (Hikâye 3–5 yayında); OTA staging → test → production; Railway ve Vercel deploy.

## 6. Sıradaki adımlar
1. Behçet'in kararları (SERI_BELGESI §9) alınamazsa **önerilenler geçerli**; not düş.
2. S46 metnini yaz (A2, ≈260 kelime/bölüm): önce DOGRULAMA_LISTESI.md'de S46 için "doğrulanacak" Özgen minaresi (E9) ve Oş maddelerini web'den kontrol et. S46E1 Özbekistan S45E10 ile uyumlanır (S45'in son bölümünü oku).
3. Sonra sırayla S47…S54; her sezonda karakter SVG'lerine yerel dostlar (`gorseller/karakterler_uret.py`, Özbekistan'dan kopyalanacak), kelime tekrarı uyarısı 0, hassasiyet listesi (SERI_BELGESI §8).
4. Tüm metin bitince: EN ses, DB yükleme (kapalı), oyun kelimeleri, kapak, Dijital Kitap vitrini/backend/rozet; video zamanı gelince.

## 7. Çalışma notları
- Behçet Türkçe konuşur; tam dosya yolları ve tam dosya içerikleri, PowerShell git komutları; onay sormadan ilerle; yeni büyük iş yeni sohbette.
- Aynı anda yazılan diğer hikâye sohbetlerinde aynı dosyalara dokunma.
- Sonraki hikâyeler: Hikâye 7 Hint, 8 Hint Okyanusu–Çin, 9 Afrika, 10 Mısır–Kuzey Afrika, 11 Irak–İran, 12 Kafkasya–İdil–Kırım, 13 Anadolu final (14 Aralık 2026 kararı). S54E10 Pamir'e dönüş ile Hikâye 7'ye köprü kurar.
