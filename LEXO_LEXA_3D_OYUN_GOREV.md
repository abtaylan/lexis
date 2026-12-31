# Lexo & Lexa 3D görünümlü oyun — görev dosyası

Tarih: 31 Aralık 2026. Video denemesi (`LEXO_LEXA_3D_VIDEO_GOREV.md`) bittikten sonra, ayrı chatte yapılır.

## Fikir (öneri, onaya sunulacak): "Lexo & Lexa Kelime Koşusu"
- Üç şeritli koşu. Ekranda anlam görünür, oyuncu doğru kelimenin kapısından geçer.
- Lexo koşar; arka arkaya 5 doğruda Lexa yardıma gelir (kalkan / çift puan).
- 3 yanlışta tur biter. Yanlışlar tur sonunda tekrar gösterilir.

## Yaklaşım
- Video işindeki Blender modellerinden koşma/zıplama/sevinme kareleri (sprite) render edilir; oyun web'de canvas ile oynatılır.
- Mobilde mevcut Lexo oyunları nasıl yapılmışsa o yol izlenir; OTA ile yayınlanabilmesi için yeni native paket eklenmez.
- Video denemesi beğenilmezse maskot görselleriyle 2D yapılır.

## Önce oku
- `LEXIS_YENI_OYUNLAR_GOREV.md` bölüm 0 (değişmez kurallar: 13 dil, web = mobil, altta Geri çubuğu, tek commit, ek aylık ücret yok).
- `web/src/app/(app)/lexo-games/` (mevcut oyunlar; aynısı tekrar yapılmasın).

## Adımlar
1. Fikri ve ekran taslağını onaya sun.
2. Sprite üretimi.
3. Web prototipi (sistem kelime havuzu), onay.
4. Mobil, 13 dil, XP, kaynak seçici (Sistem / Setlerim / Zayıf kelimeler).
5. Onaydan sonra yayın; git komutları PowerShell olarak.
