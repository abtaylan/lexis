import io

import pytest
from PIL import Image

from app.services.avatar_service import SIZE, to_square_jpeg


def _png(width: int, height: int) -> bytes:
    out = io.BytesIO()
    Image.new("RGBA", (width, height), (10, 20, 30, 128)).save(out, "PNG")
    return out.getvalue()


def test_square_jpeg():
    img = Image.open(io.BytesIO(to_square_jpeg(_png(900, 300))))
    assert img.format == "JPEG"
    assert img.size == (SIZE, SIZE)


def test_rejects_non_image():
    with pytest.raises(ValueError):
        to_square_jpeg(b"not an image")
