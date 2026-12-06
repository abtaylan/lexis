# Balkanlar — Karakter, Kıyafet ve Mekân Tasarımı (S28–S36)

Temel kural: Hikâye 2 ve Hikâye 3'ün `KARAKTER_TASARIM.md` dosyaları geçerlidir (maskot yapısı, renk kimliği, cami kuralı, Zeytin). Burada yalnızca Balkanlar'a özel olanlar yazılıdır. Hazırlanma: 6 Aralık 2026 (Endülüs kalıbı).

## 1. Lexo ve Lexa kıyafeti
- Temel: Hikâye 2/3'teki yolculuk kıyafeti (sırt çantası, Lexo'da teleskop, ortak defter kılıfı). Defter bu seride **kırmızı kapaklı üçüncü defter**, kapakta altın harflerle "The Book of Bridges".
- İklim: Balkan dağ havası; kısa yağmurluk ve yürüyüş ayakkabısı, kış sezonlarında hafif mont. Lexo mor, Lexa turkuaz kimliğini korur.

| Sezon | Lexo | Lexa |
|---|---|---|
| S28 Edirne | Hafif yağmurluk, uzun sade palto (cami) | Hafif yağmurluk, hafif başörtüsü (cami) |
| S29 Filibe, Gül Vadisi | Hasır şapka | Güneş şapkası, gül rengi eşarp |
| S30 Sofya | Hafif mont | Atkı |
| S31 Üsküp | Yelek | Hafif ceket |
| S32 Ohri | Rüzgârlık (göl) | Rüzgârlık, şapka |
| S33 Berat, Tiran | Hafif ceket | Hafif şal |
| S34 Prizren | Mont (yağmur) | Mont, yağmurluk |
| S35 Vişegrad, Saraybosna | Atkı ve mont | Atkı ve mont |
| S36 Mostar | Hafif ceket, sağlam yürüyüş ayakkabısı | Turkuaz eşarp |

- Lexo'nun "köprüden geçerken gözlerini kapatma" alışkanlığı (S28E4'te başladı) sezonlar boyunca azalır; S36'da kendi isteğiyle açık gözle geçer.

## 2. Cami, tekke ve diğer ibadethaneler (tüm seri)
- Cami: Lexa girerken hafif başörtüsü (turkuaz tonlu) takar, Lexo uzun sade giysi giyer, ayakkabılar çıkarılır, Zeytin kapıda bekler. İçeride şaka yok; anlatım sakin ve kısa.
- Tekke, türbe, kilise ve sinagog: dıştan ve saygılı, kısa; içeride ayin/sema/ibadet sahnesi çizilmez.
- Peygamber, evliya, aziz ve kutsal şahsiyetler çizilmez; silüet/gölge/ses de yok. Mimar Sinan, Mimar Hayreddin, Gazi Hüsrev Bey, Evliya Çelebi gibi tarihî kişiler ayrı karakter olarak çizilmez; anlatıda "insanlar söyler" diliyle anılır, eserleri (yapı, kitap, köprü) gösterilir.

## 3. Yerel dostlar
- Üslup: Hikâye 2/3 ile aynı (basit, canlı renkli, kalın çizgili; gerçekçi yüz yok).
- 22 karakterin (Dede dahil) SVG kartı: `gorseller/karakterler/*.svg`, özet sayfa `gorseller/karakterler.html`. Yeniden üretmek için: `python gorseller/karakterler_uret.py` (PNG için `pip install playwright`).
- Dede'nin defteri bu seride kırmızıdır (notebook rengi kırmızı).
- Kurgusal yerel dostlar: Hasan Usta + Defne (S28), Rada + Boyan (S29), Lyuba + Kiril (S30), Ali Usta + Elena (S31), Petar + Marija (S32), Ilir + Nene Drita + Besa (S33), Ardian + Fjolla (S34), Mirza + Lejla (S35), Emir + Sabina (S36). Gerçek kişi değildir.

## 4. Mekân paleti (şehre göre)
Edirne nehir mavisi, taş gri ve kubbe altını · Filibe gül pembesi, Roma taşı kremi ve yeşil tepeler · Sofya mineral su mavisi, kış grisi ve kırmızı tuğla · Üsküp bakır turuncusu, taş köprü gri-bej ve çarşı kahvesi · Ohri göl mavisi, kale taşı ve ahşap kahve · Berat beyaz evler, pencere sıraları ve nehir yeşili · Prizren gümüş gri, yağmur mavisi ve kırmızı kiremit · Saraybosna kahve kahvesi, bakır cezve ve nehir sisi · Mostar zümrüt yeşili Neretva, beyaz taş köprü ve gün batımı altını.
Her şehir için 3 ana arka plan: sokak/çarşı, simge yapı (köprü ya da cami), doğa/gece.

## 5. İkon seti (uygulama)
Lexo-Yolcu, Lexa-Yolcu (Hikâye 2/3 ile aynı), Zeytin, kırmızı defter (kapalı/açık), sezon başına tamamlanmış sayfa, köprü ikonu (rozet: 🌉). Kapak: bkz. URETIM_DURUMU.md.
