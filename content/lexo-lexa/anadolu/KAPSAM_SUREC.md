# Hikâye 13 — Kapsam ve Süreç

Kapsam: önce dijital kitap (EN metin + EN ses, TR metin; TR ses yok), sonra video ("zamanı gelince"). Sıra: doğrulama → EN → build_book → TR → tr_check → sonraki sezon. Yayın günü: backend, web, landing, mobil, kitap+bölüm satırları, oyun içeriği, sticker mağazası, canlı kontrol, anahtar yenileme.

Süreç (rehber §3): sezon başına (1) ⚠ doğrulama, (2) EN yaz, (3) `build_book` ve "az kullanilan" 0, (4) TR cümle cümle, (5) `build_tr` + `tr_check` TAMAM, (6) figürsüz tarama, (7) URETIM_DURUMU güncelle.

## Commit kuralı (16 Aralık 2026)
Günlük 100 işlem kotası nedeniyle commit/push yalnız hikâye bitince, tek seferde yapılır. Sezon başına commit yok.

## Üç haneli sezon notu
`build_book.py` (`S(\d+)E(\d+)`), `build_tr.py` ve `yukle` betikleri üç haneli sezonla çalışır; dosya adı `season-109.txt`. Ses betiği sayı yazımı 100+ için düzeltildi.
