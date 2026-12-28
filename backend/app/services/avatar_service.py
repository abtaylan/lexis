"""Profil resmi: yüklenen görseli kare JPEG'e çevirir ve 'avatars' kovasında saklar.

Görsel yeniden kodlandığı için EXIF (konum vb.) bilgisi dosyada kalmaz.
"""

import io
import uuid

from PIL import Image, ImageOps

BUCKET = "avatars"
SIZE = 512
MAX_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 50_000_000
FORMATS = {"JPEG", "PNG", "WEBP"}


def to_square_jpeg(data: bytes) -> bytes:
    """Geçersiz ya da çok büyük görselde ValueError verir."""
    if len(data) > MAX_BYTES:
        raise ValueError("Görsel 8MB sınırını aşıyor.")
    try:
        img = Image.open(io.BytesIO(data))
        if img.format not in FORMATS or img.width * img.height > MAX_PIXELS:
            raise ValueError("Desteklenmeyen görsel.")
        img = ImageOps.exif_transpose(img).convert("RGBA")
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError("Desteklenmeyen görsel.") from exc
    background = Image.new("RGB", img.size, (255, 255, 255))
    background.paste(img, mask=img.getchannel("A"))
    square = ImageOps.fit(background, (SIZE, SIZE))
    out = io.BytesIO()
    square.save(out, "JPEG", quality=85)
    return out.getvalue()


def _db():
    # Geç içe aktarma: görsel işleme testleri ortam değişkeni istemeden çalışsın.
    from app.core.database import supabase_admin

    return supabase_admin


def remove_files(user_id: str, keep: str | None = None) -> None:
    """Kullanıcının eski avatar dosyalarını siler (hata işlemi durdurmaz)."""
    try:
        bucket = _db().storage.from_(BUCKET)
        paths = [f"{user_id}/{f['name']}" for f in bucket.list(user_id) or []]
        paths = [p for p in paths if p != keep]
        if paths:
            bucket.remove(paths)
    except Exception as exc:
        print(f"AVATAR_REMOVE WARNING (user={user_id}): {exc}")


def save_avatar(user_id: str, data: bytes) -> str:
    path = f"{user_id}/{uuid.uuid4().hex}.jpg"
    bucket = _db().storage.from_(BUCKET)
    bucket.upload(path, to_square_jpeg(data), {"content-type": "image/jpeg"})
    url = bucket.get_public_url(path)
    _db().table("profiles").update({"avatar_url": url}).eq("id", user_id).execute()
    remove_files(user_id, keep=path)
    return url


def delete_avatar(user_id: str) -> None:
    _db().table("profiles").update({"avatar_url": None}).eq("id", user_id).execute()
    remove_files(user_id)
