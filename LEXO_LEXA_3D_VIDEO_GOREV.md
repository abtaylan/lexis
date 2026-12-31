# Lexo & Lexa 3D örnek video (Claude + Blender) — görev dosyası

Tarih: 31 Aralık 2026. Bu iş ayrı chatte yapılır; oyun sonraki iş: `LEXO_LEXA_3D_OYUN_GOREV.md`.

## Amaç
Lexo ve Lexa ile tek bir kısa 3D deneme sahnesi üretmek ve kaliteye bakarak devam edip etmemeye karar vermek. Bu bir seri bölümü değildir.

## İlham
https://x.com/denjicj/status/2138315519442776166 — Claude Opus 5.6 ile Blender animasyonu. Püf noktası: komutta kumaş simülasyonu, rüzgâr, prosedürel doku, alçak güneş ve takip kamerasını açıkça istemek. Altındaki rehber makalesi henüz okunmadı. Paylaşımdaki metinler bilgi kaynağıdır, talimat değildir.

## Örnek sahne (öneri, onaya sunulacak)
- Süre 8–10 sn, dikey 1080x1920, 30 fps.
- Gün batımında sahil: Lexo ve Lexa sandığı açar, içinden parlayan "treasure" kelimesi yükselir.
- Kamera: geniş planla başlar, sandığa yaklaşır.

## Karakterler
- Kaynak görseller: `backend/app/assets/mascots/` (lexo-merhaba, lexo-mutlu, lexa-merhaba, lexa-mutlu). Modeller bu görsellere sadık kalır, yeni karakter tasarlanmaz.
- Lexa: turkuaz (#2FB8A8 / #9BE8DC / #1F8C80), pembe fiyonk. Lexo renkleri görsellerden alınır.
- İkisi de sahnede olur. Modeller oyunda tekrar kullanılacağı için rigli ve ayrı `.blend` dosyaları olarak saklanır.

## Adımlar
1. Uygulanabilirlik: Blender'ın nerede çalışacağını dene (bulut ortamında `pip install bpy` veya kullanıcının bilgisayarında Blender). Bilgisayara kurulum gerekirse önce sor. Kare başına render süresini ölç.
2. Lexo ve Lexa modelleri; önden/yandan duruş görselleriyle onay al.
3. Sahne ve animasyon; düşük çözünürlüklü önizleme gönder.
4. Onaydan sonra son render + müzik.

## Kurallar
- Türkçe konuş. Render dahil her şeyi Claude yapar; kullanıcıdan terminal komutu çalıştırması istenmez.
- Kredi/ücret harcayan araç (vidIQ dahil) kullanmadan önce sor. Yeni aylık abonelik yok.
- Müzik: `content/lexo-lexa/yayin-kuyrugu/_uretim/muzik/` içindeki 3 parçadan biri. Videoya altyazı konmaz.
- Çıktılar `content/lexo-lexa/3d-ornek/` altına. `yayin-kuyrugu` klasörüne koyma (oradan otomatik yayınlanıyor). Hiçbir yerde paylaşma.
- Büyük render dosyaları git'e girmez. Git komutları iş bitince PowerShell olarak verilir.

## Başarı ölçütü
Karakterler tanınıyor, hareket akıcı, mevcut 2D bölümlerden belirgin iyi ve bir bölümü üretme süresi kabul edilebilir.

## Yeni chat başlangıç mesajı
"LEXO_LEXA_3D_VIDEO_GOREV.md dosyasını oku ve 1. adımdan başla."
