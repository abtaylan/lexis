"""Basılabilir kelime kartı PDF üretimi (Kelime Kartı Oluştur, Aralık 2026).

Amaç: kullanıcı ister sistemin genel kelime havuzundan (general_word_pool,
seviye başına ~600 kelime), ister kendi kelime listesinden (words) kart
destesi oluşturup PDF olarak indirebilsin; çıktı alıp kesip fiziksel olarak
çalışabilsin (sistem çökse / bağlantı kopsa bile kelimelere erişim).

Sayfa düzeni
------------
- A4 dikey, sayfa başına 3x3 = 9 kart, kart ölçüsü 63x88 mm (standart
  oyun kartı). Kesim işaretleri ızgaranın dışında.
- Her ön yüz sayfasını, aynı kartların ARKA yüz sayfası izler. Arka yüz
  sayfasında sütunlar AYNALANIR (sol<->sağ), böylece yazıcıda "çift taraflı,
  uzun kenardan çevir" seçildiğinde ön ve arka yüz üst üste denk gelir.
- İsteğe bağlı ilk sayfa: deste bilgisi + baskı ayarları + Leitner kutusu
  ile çalışma yöntemi.

Şablonlar (kullanıcı önizlemede görüp seçer, web tarafındaki HTML önizleme
bileşeni AYNI renk/yerleşimi taklit eder — biri değişirse diğeri de):
- classic : beyaz kart, lacivert çerçeve + alt marka şeridi
- vivid   : seviye rengiyle dolu ön yüz, açık tonlu arka yüz
- minimal : mürekkep dostu, sadece ince siyah çizgi, arka yüzde not satırları

Yazı tipi/yazı sistemi: rapor export'u (report_export_service.py) ile aynı
gömülü fontlar kullanılır — Latin/Kiril/Yunan/Arapça için DejaVuSans,
Japonca/Çince/Korece için NotoSansCJKjp. Arapça metin arabic_reshaper +
python-bidi ile şekillendirilir; satır kaydırma MANTIKSAL metin üzerinde
yapılır, şekillendirme her satıra ayrı uygulanır (aksi halde satır sırası
ters döner).
"""

from __future__ import annotations

import io
import re
from dataclasses import dataclass
from pathlib import Path

import arabic_reshaper
from bidi.algorithm import get_display
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import Color, HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas as rl_canvas
from PIL import Image

_FONTS_DIR = Path(__file__).resolve().parent.parent / "assets" / "fonts"

_FONTS_READY = False


def _ensure_fonts() -> None:
    global _FONTS_READY
    if _FONTS_READY:
        return
    registered = set(pdfmetrics.getRegisteredFontNames())
    if "DejaVuSans" not in registered:
        pdfmetrics.registerFont(TTFont("DejaVuSans", str(_FONTS_DIR / "DejaVuSans.ttf")))
    if "DejaVuSans-Bold" not in registered:
        pdfmetrics.registerFont(TTFont("DejaVuSans-Bold", str(_FONTS_DIR / "DejaVuSans-Bold.ttf")))
    if "NotoSansCJKjp" not in registered:
        pdfmetrics.registerFont(TTFont("NotoSansCJKjp", str(_FONTS_DIR / "NotoSansCJKjp-Regular.ttf")))
    _FONTS_READY = True


# ── Sabitler ────────────────────────────────────────────────────────────
PAGE_W, PAGE_H = A4
CARD_W, CARD_H = 63 * mm, 88 * mm
COLS, ROWS = 3, 3
CARDS_PER_PAGE = COLS * ROWS
GRID_W, GRID_H = CARD_W * COLS, CARD_H * ROWS
MARGIN_X = (PAGE_W - GRID_W) / 2
MARGIN_Y = (PAGE_H - GRID_H) / 2
PAD = 5 * mm

NAVY = HexColor("#071C44")
BLUE = HexColor("#378ADD")
INK = HexColor("#1F2937")
MUTED = HexColor("#6B7280")
LINE = HexColor("#D1D5DB")

# CEFR seviyeleri — general_word_pool.cefr_level (A1, A2, B1, B2, C1),
# her seviye ~600 kelime hedefiyle. Kendi listesindeki kelimeler bu
# havuzla eşleşirse aynı seviyeyi alır, eşleşmezse "own" (Listem).
CEFR_LEVELS = ("A1", "A2", "B1", "B2", "C1")
LEVELS = CEFR_LEVELS

# Seviye renkleri — web önizlemesindeki LEVEL_COLORS ile aynı tutulmalı.
LEVEL_COLORS: dict[str, tuple[str, str]] = {
    # seviye: (koyu/dolgu, açık ton)
    "A1": ("#2E9E6A", "#E7F6EE"),
    "A2": ("#1C9A9A", "#E3F5F5"),
    "B1": ("#378ADD", "#E6F0FB"),
    "B2": ("#4F5BD5", "#ECEEFB"),
    "C1": ("#7A4FD6", "#F0EAFB"),
    "own": ("#E07A2E", "#FDF0E6"),
}

TEMPLATES = ("classic", "vivid", "minimal")

APP_URL = "https://lexiswords.com"


# ── Kart verisi ──────────────────────────────────────────────────────────
@dataclass
class CardData:
    word: str
    meaning: str
    example: str = ""
    word_type: str = ""
    level: str = "own"  # A1 | A2 | B1 | B2 | C1 | own
    number: int = 0


def level_badge(card: CardData, lang: str) -> str:
    """Kartın sol üstündeki etiket: CEFR seviyesi, yoksa "Listem"."""
    return card.level if card.level in CEFR_LEVELS else label(lang, "own")


# ── Kart üzerindeki kısa etiketler (öğrencinin ANA diline göre) ──────────
_LABELS: dict[str, dict[str, str]] = {
    "tr": {"beginner": "Başlangıç", "intermediate": "Orta", "advanced": "İleri", "own": "Listem",
           "meaning": "Anlamı", "example": "Örnek", "note": "Notum", "word": "Kelime"},
    "en": {"beginner": "Beginner", "intermediate": "Intermediate", "advanced": "Advanced", "own": "My list",
           "meaning": "Meaning", "example": "Example", "note": "My note", "word": "Word"},
    "de": {"beginner": "Anfänger", "intermediate": "Mittelstufe", "advanced": "Fortgeschritten", "own": "Meine Liste",
           "meaning": "Bedeutung", "example": "Beispiel", "note": "Notiz", "word": "Wort"},
    "fr": {"beginner": "Débutant", "intermediate": "Intermédiaire", "advanced": "Avancé", "own": "Ma liste",
           "meaning": "Sens", "example": "Exemple", "note": "Note", "word": "Mot"},
    "es": {"beginner": "Principiante", "intermediate": "Intermedio", "advanced": "Avanzado", "own": "Mi lista",
           "meaning": "Significado", "example": "Ejemplo", "note": "Nota", "word": "Palabra"},
    "it": {"beginner": "Principiante", "intermediate": "Intermedio", "advanced": "Avanzato", "own": "La mia lista",
           "meaning": "Significato", "example": "Esempio", "note": "Nota", "word": "Parola"},
    "pt": {"beginner": "Iniciante", "intermediate": "Intermediário", "advanced": "Avançado", "own": "Minha lista",
           "meaning": "Significado", "example": "Exemplo", "note": "Nota", "word": "Palavra"},
    "ru": {"beginner": "Начальный", "intermediate": "Средний", "advanced": "Продвинутый", "own": "Мой список",
           "meaning": "Значение", "example": "Пример", "note": "Заметка", "word": "Слово"},
    "nl": {"beginner": "Beginner", "intermediate": "Gemiddeld", "advanced": "Gevorderd", "own": "Mijn lijst",
           "meaning": "Betekenis", "example": "Voorbeeld", "note": "Notitie", "word": "Woord"},
    "ar": {"beginner": "مبتدئ", "intermediate": "متوسط", "advanced": "متقدم", "own": "قائمتي",
           "meaning": "المعنى", "example": "مثال", "note": "ملاحظة", "word": "كلمة"},
    "ja": {"beginner": "初級", "intermediate": "中級", "advanced": "上級", "own": "マイリスト",
           "meaning": "意味", "example": "例文", "note": "メモ", "word": "単語"},
    "ko": {"beginner": "초급", "intermediate": "중급", "advanced": "고급", "own": "내 목록",
           "meaning": "뜻", "example": "예문", "note": "메모", "word": "단어"},
    "zh": {"beginner": "初级", "intermediate": "中级", "advanced": "高级", "own": "我的列表",
           "meaning": "意思", "example": "例句", "note": "笔记", "word": "单词"},
}


def label(lang: str, key: str) -> str:
    return _LABELS.get(lang, _LABELS["en"]).get(key) or _LABELS["en"][key]


# Kılavuz sayfası metinleri — şimdilik tr + en; diğer diller en'e düşer.
_GUIDE: dict[str, dict[str, object]] = {
    "tr": {
        "title": "Lexis Kelime Kartları",
        "deck": "Deste",
        "count": "{n} kart · {p} yaprak (ön + arka)",
        "print_title": "Nasıl yazdırılır?",
        "print": [
            "Kâğıt: A4. Mümkünse 250–300 g/m² mat kart (bristol) kâğıdı kullan.",
            "Ölçek: %100 / \"Gerçek boyut\" seç; \"Sayfaya sığdır\" seçeneğini kapat.",
            "Çift taraflı yazdır: \"Uzun kenardan çevir\". Bu kılavuzu basmak istemezsen 3. sayfadan başla.",
            "Tek taraflı yazıcıda: önce tek sayfaları bas, kâğıtları çevirip aynı sıra ile çift sayfaları bas.",
            "Kenardaki kesim işaretlerini takip ederek makas veya maket bıçağıyla kes.",
        ],
        "study_title": "Leitner kutusu ile çalış",
        "study": [
            "5 bölmeli bir kutu (veya 5 zarf) hazırla. Bütün kartlar 1. bölmeden başlar.",
            "Kelimeye bak, anlamını söyle, kartı çevirip kontrol et.",
            "Bildiysen kartı bir sonraki bölmeye ilerlet; bilemediysen 1. bölmeye geri koy.",
            "1. bölme her gün, 2. bölme 2 günde bir, 3. bölme haftada bir, 4. bölme 2 haftada bir, 5. bölme ayda bir tekrar edilir.",
            "5. bölmeyi de geçen kart artık kalıcı hafızanda. Tebrikler!",
        ],
        "day": "gün",
        "footer": "Bu kartlar Lexis uygulamasındaki aralıklı tekrar mantığının kâğıt hâlidir. Kelimelerine her yerden ulaş: lexiswords.com",
    },
    "en": {
        "title": "Lexis Word Cards",
        "deck": "Deck",
        "count": "{n} cards · {p} sheets (front + back)",
        "print_title": "How to print",
        "print": [
            "Paper: A4. If possible use 250–300 gsm matte card stock.",
            "Scale: choose 100% / \"Actual size\"; turn off \"Fit to page\".",
            "Print double-sided: \"Flip on long edge\". To skip this guide, start printing from page 3.",
            "Single-sided printer: print odd pages first, flip the stack and print even pages in the same order.",
            "Cut along the crop marks with scissors or a craft knife.",
        ],
        "study_title": "Study with a Leitner box",
        "study": [
            "Prepare a box with 5 compartments (or 5 envelopes). All cards start in box 1.",
            "Look at the word, say the meaning, flip the card to check.",
            "If you knew it, move the card to the next box; if not, put it back in box 1.",
            "Review box 1 daily, box 2 every 2 days, box 3 weekly, box 4 every 2 weeks, box 5 monthly.",
            "A card that passes box 5 is in your long-term memory. Well done!",
        ],
        "day": "days",
        "footer": "These cards are the paper version of Lexis spaced repetition. Reach your words anywhere: lexiswords.com",
    },
}


def guide_text(lang: str) -> dict[str, object]:
    return _GUIDE.get(lang, _GUIDE["en"])


# ── Yazı sistemi yardımcıları ────────────────────────────────────────────
_CJK_RE = re.compile(r"[぀-ヿ㐀-䶿一-鿿가-힯ᄀ-ᇿ豈-﫿＀-￯]")
_ARABIC_RE = re.compile(r"[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]")


def _font(text: str, bold: bool = False) -> str:
    if _CJK_RE.search(text or ""):
        return "NotoSansCJKjp"
    return "DejaVuSans-Bold" if bold else "DejaVuSans"


def _shape(text: str) -> str:
    if _ARABIC_RE.search(text or ""):
        return get_display(arabic_reshaper.reshape(text))
    return text


def _is_rtl(text: str) -> bool:
    return bool(_ARABIC_RE.search(text or ""))


def _width(text: str, font: str, size: float) -> float:
    return pdfmetrics.stringWidth(_shape(text), font, size)


def _wrap(text: str, font: str, size: float, max_w: float) -> list[str]:
    """Mantıksal metni satırlara böler. Boşluksuz (CJK) metinde harf harf böler."""
    text = " ".join((text or "").split())
    if not text:
        return []
    lines: list[str] = []
    cur = ""
    tokens = text.split(" ")
    for tok in tokens:
        cand = f"{cur} {tok}" if cur else tok
        if _width(cand, font, size) <= max_w:
            cur = cand
            continue
        if cur:
            lines.append(cur)
            cur = ""
        # Tek başına sığmayan token -> karakter karakter böl
        if _width(tok, font, size) <= max_w:
            cur = tok
        else:
            piece = ""
            for ch in tok:
                if _width(piece + ch, font, size) <= max_w:
                    piece += ch
                else:
                    if piece:
                        lines.append(piece)
                    piece = ch
            cur = piece
    if cur:
        lines.append(cur)
    return lines


def _fit_block(text: str, bold: bool, max_w: float, max_h: float,
               start: float, minimum: float, leading: float = 1.22) -> tuple[str, float, list[str]]:
    """Metni verilen kutuya sığacak en büyük punto ile satırlara böler.
    En küçük puntoda da sığmazsa son satırı '…' ile keser."""
    font = _font(text, bold)
    # Boşlukla ayrılmış (CJK olmayan) her sözcüğün tek satıra sığması tercih
    # edilir — "internatio/nalization" gibi sözcük ortasından bölmektense
    # puntoyu küçült. CJK metinde harf harf bölmek doğal olduğu için atlanır.
    words = [w for w in (text or "").split() if not _CJK_RE.search(w)]
    size = start
    while size >= minimum:
        lines = _wrap(text, font, size, max_w)
        longest = max((_width(w, font, size) for w in words), default=0)
        if len(lines) * size * leading <= max_h and (longest <= max_w or size - 0.5 < minimum):
            return font, size, lines
        size -= 0.5
    size = minimum
    lines = _wrap(text, font, size, max_w)
    max_lines = max(1, int(max_h // (size * leading)))
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        last = lines[-1]
        while last and _width(last + "…", font, size) > max_w:
            last = last[:-1]
        lines[-1] = last + "…"
    return font, size, lines


def _draw_lines(c: rl_canvas.Canvas, lines: list[str], font: str, size: float,
                x_center: float | None, x_left: float, top: float, color: Color,
                leading: float = 1.22, max_w: float | None = None) -> float:
    """Satırları üstten aşağı çizer; ortalı (x_center) ya da sola/sağa yaslı.
    Arapça satırlar sağa yaslanır. Son satırın alt y'sini döner."""
    c.setFillColor(color)
    c.setFont(font, size)
    y = top - size
    for ln in lines:
        shaped = _shape(ln)
        if x_center is not None:
            c.drawCentredString(x_center, y, shaped)
        elif _is_rtl(ln) and max_w is not None:
            c.drawRightString(x_left + max_w, y, shaped)
        else:
            c.drawString(x_left, y, shaped)
        y -= size * leading
    return y + size * leading - size


# ── Ortak parçalar ───────────────────────────────────────────────────────
def _qr_drawing(size: float) -> Drawing:
    qr = QrCodeWidget(APP_URL)
    qr.barLevel = "M"
    b = qr.getBounds()
    w, h = b[2] - b[0], b[3] - b[1]
    d = Drawing(size, size, transform=[size / w, 0, 0, size / h, 0, 0])
    d.add(qr)
    return d


def _level_colors(level: str) -> tuple[Color, Color]:
    dark, light = LEVEL_COLORS.get(level, LEVEL_COLORS["own"])
    return HexColor(dark), HexColor(light)


def _pill(c: rl_canvas.Canvas, x: float, y: float, text: str, fill: Color, fg: Color,
          size: float = 6.5, stroke: Color | None = None) -> float:
    """(x, y) sol-alt köşeli küçük etiket; genişliğini döner."""
    font = _font(text, True)
    w = _width(text, font, size) + 4 * mm
    h = size + 2.6 * mm
    c.setFillColor(fill)
    if stroke is not None:
        c.setStrokeColor(stroke)
        c.setLineWidth(0.6)
        c.roundRect(x, y, w, h, h / 2, stroke=1, fill=1)
    else:
        c.roundRect(x, y, w, h, h / 2, stroke=0, fill=1)
    c.setFillColor(fg)
    c.setFont(font, size)
    c.drawCentredString(x + w / 2, y + (h - size) / 2 + size * 0.18, _shape(text))
    return w


def _brand(c: rl_canvas.Canvas, x: float, y: float, color: Color, size: float = 7) -> None:
    c.setFillColor(color)
    c.setFont("DejaVuSans-Bold", size)
    c.drawString(x, y, "LEXIS")


def _number(c: rl_canvas.Canvas, x_right: float, y: float, n: int, color: Color) -> None:
    if n:
        c.setFillColor(color)
        c.setFont("DejaVuSans", 6.5)
        c.drawRightString(x_right, y, f"#{n}")


# ── Maskotlar (Lexo & Lexa) ──────────────────────────────────────────────
# Aralık 2026: kartlara Lexo ve Lexa ikonları eklendi. Karakter kelimeden
# deterministik seçilir (harf kodları toplamı çift -> Lexo, tek -> Lexa; web
# önizlemesi AYNI kuralı kullanır, bkz. word-cards/page.tsx::mascotWho).
# "minimal" şablon mürekkep dostu kalsın diye gri tonlu basılır.
_MASCOT_DIR = Path(__file__).resolve().parent.parent / "assets" / "mascots"
_MASCOT_CACHE: dict[tuple[str, str, bool], ImageReader] = {}


def mascot_who(word: str) -> str:
    return "lexo" if sum(ord(ch) for ch in word) % 2 == 0 else "lexa"


def _mascot_image(who: str, pose: str, gray: bool) -> ImageReader | None:
    key = (who, pose, gray)
    if key not in _MASCOT_CACHE:
        path = _MASCOT_DIR / f"{who}-{pose}.png"
        if not path.exists():
            return None
        img = Image.open(path).convert("RGBA")
        if gray:
            r, g, b, a = img.split()
            lum = Image.merge("RGB", (r, g, b)).convert("L")
            img = Image.merge("RGBA", (lum, lum, lum, a))
        _MASCOT_CACHE[key] = ImageReader(img)
    return _MASCOT_CACHE[key]


def _mascot(c: rl_canvas.Canvas, x: float, y: float, card: CardData, pose: str,
            h: float, gray: bool = False) -> None:
    """(x, y) sol-alt köşe, yükseklik h; genişlik oranı korunur. Görsel yoksa sessizce atlar."""
    img = _mascot_image(mascot_who(card.word), pose, gray)
    if img is None:
        return
    iw, ih = img.getSize()
    c.drawImage(img, x, y, width=h * iw / ih, height=h, mask="auto")


# ── Şablon: classic ─────────────────────────────────────────────────────
def _classic_front(c, x, y, card: CardData, lang: str) -> None:
    dark, light = _level_colors(card.level)
    c.setStrokeColor(NAVY)
    c.setLineWidth(1.2)
    c.setFillColor(white)
    c.roundRect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, 3 * mm, stroke=1, fill=1)
    # alt marka şeridi
    strip_h = 9 * mm
    c.setFillColor(NAVY)
    c.roundRect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, strip_h, 3 * mm, stroke=0, fill=1)
    c.rect(x + 2 * mm, y + 2 * mm + strip_h - 3 * mm, CARD_W - 4 * mm, 3 * mm, stroke=0, fill=1)
    _brand(c, x + PAD, y + 2 * mm + 3.2 * mm, white)
    _number(c, x + CARD_W - PAD, y + 2 * mm + 3.2 * mm, card.number, HexColor("#AFC3E6"))
    # seviye etiketi
    _pill(c, x + PAD, y + CARD_H - PAD - 6 * mm, level_badge(card, lang), light, dark)
    _mascot(c, x + CARD_W - PAD - 13 * mm, y + CARD_H - PAD - 14 * mm, card, "merhaba", 14 * mm)
    # kelime
    inner_w = CARD_W - 2 * PAD
    font, size, lines = _fit_block(card.word, True, inner_w, 34 * mm, 24, 11)
    block_h = len(lines) * size * 1.22
    top = y + 2 * mm + strip_h + (CARD_H - 4 * mm - strip_h - 12 * mm) / 2 + block_h / 2 + 2 * mm
    _draw_lines(c, lines, font, size, x + CARD_W / 2, x + PAD, top, NAVY)
    if card.word_type:
        c.setFillColor(MUTED)
        c.setFont(_font(card.word_type), 8)
        c.drawCentredString(x + CARD_W / 2, top - block_h - 4.5 * mm, _shape(card.word_type))


def _classic_back(c, x, y, card: CardData, lang: str, qr: Drawing) -> None:
    dark, _ = _level_colors(card.level)
    c.setStrokeColor(NAVY)
    c.setLineWidth(1.2)
    c.setFillColor(white)
    c.roundRect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, 3 * mm, stroke=1, fill=1)
    inner_w = CARD_W - 2 * PAD
    top = y + CARD_H - PAD - 1 * mm
    # Anlam
    c.setFillColor(dark)
    c.setFont(_font(label(lang, "meaning"), True), 6.5)
    c.drawString(x + PAD, top - 6.5, _shape(label(lang, "meaning").upper()))
    font, size, lines = _fit_block(card.meaning, True, inner_w, 30 * mm, 15, 8)
    bottom = _draw_lines(c, lines, font, size, None, x + PAD, top - 9.5, NAVY, max_w=inner_w)
    # Örnek
    if card.example:
        y_div = bottom - 3.5 * mm
        c.setStrokeColor(LINE)
        c.setLineWidth(0.6)
        c.line(x + PAD, y_div, x + CARD_W - PAD, y_div)
        c.setFillColor(dark)
        c.setFont(_font(label(lang, "example"), True), 6.5)
        c.drawString(x + PAD, y_div - 3 * mm - 4, _shape(label(lang, "example").upper()))
        avail = (y_div - 3 * mm - 7) - (y + 16 * mm)
        f2, s2, l2 = _fit_block(card.example, False, inner_w, max(avail, 8 * mm), 8.5, 6.5)
        _draw_lines(c, l2, f2, s2, None, x + PAD, y_div - 3 * mm - 7, INK, max_w=inner_w)
    # alt: QR + site
    qs = 10 * mm
    renderPDF.draw(qr, c, x + CARD_W - PAD - qs, y + 4 * mm)
    c.setFillColor(MUTED)
    c.setFont("DejaVuSans", 6)
    c.drawString(x + PAD, y + 6.5 * mm, "lexiswords.com")
    _brand(c, x + PAD, y + 9.5 * mm, NAVY, 7)
    _mascot(c, x + CARD_W / 2 - 5 * mm, y + 3.5 * mm, card, "mutlu", 12 * mm)


# ── Şablon: vivid ───────────────────────────────────────────────────────
def _vivid_front(c, x, y, card: CardData, lang: str) -> None:
    dark, light = _level_colors(card.level)
    c.setFillColor(dark)
    c.roundRect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, 4 * mm, stroke=0, fill=1)
    # dekoratif daireler
    # dekoratif daireler — kartın yuvarlak köşeli alanına kırpılır
    c.saveState()
    clip = c.beginPath()
    clip.roundRect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, 4 * mm)
    c.clipPath(clip, stroke=0, fill=0)
    c.setFillColor(Color(1, 1, 1, alpha=0.12))
    c.circle(x + CARD_W - 8 * mm, y + CARD_H - 10 * mm, 14 * mm, stroke=0, fill=1)
    c.circle(x + 9 * mm, y + 12 * mm, 9 * mm, stroke=0, fill=1)
    c.restoreState()
    _pill(c, x + PAD, y + CARD_H - PAD - 6 * mm, level_badge(card, lang), white, dark)
    inner_w = CARD_W - 2 * PAD
    font, size, lines = _fit_block(card.word, True, inner_w, 38 * mm, 26, 11)
    block_h = len(lines) * size * 1.22
    top = y + CARD_H / 2 + block_h / 2
    _draw_lines(c, lines, font, size, x + CARD_W / 2, x + PAD, top, white)
    if card.word_type:
        c.setFillColor(light)
        c.setFont(_font(card.word_type), 7.5)
        c.drawCentredString(x + CARD_W / 2, top - block_h - 4 * mm, _shape(card.word_type))
    _brand(c, x + PAD, y + PAD, white)
    _number(c, x + CARD_W - PAD, y + PAD, card.number, light)
    _mascot(c, x + CARD_W / 2 - 7 * mm, y + 4 * mm, card, "merhaba", 17 * mm)


def _vivid_back(c, x, y, card: CardData, lang: str, qr: Drawing) -> None:
    dark, light = _level_colors(card.level)
    c.setFillColor(light)
    c.roundRect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, 4 * mm, stroke=0, fill=1)
    # üst bant: kelimenin küçük hali (arka yüzde hangi kart olduğunu görmek için)
    band_h = 11 * mm
    c.setFillColor(dark)
    c.roundRect(x + 2 * mm, y + CARD_H - 2 * mm - band_h, CARD_W - 4 * mm, band_h, 4 * mm, stroke=0, fill=1)
    c.rect(x + 2 * mm, y + CARD_H - 2 * mm - band_h, CARD_W - 4 * mm, 4 * mm, stroke=0, fill=1)
    inner_w = CARD_W - 2 * PAD
    fw, sw, lw = _fit_block(card.word, True, inner_w, 6 * mm, 11, 7)
    _draw_lines(c, lw[:1], fw, sw, x + CARD_W / 2, x + PAD, y + CARD_H - 2 * mm - (band_h - sw) / 2 + 1, white)
    top = y + CARD_H - 2 * mm - band_h - 4 * mm
    font, size, lines = _fit_block(card.meaning, True, inner_w, 28 * mm, 15, 8)
    bottom = _draw_lines(c, lines, font, size, x + CARD_W / 2, x + PAD, top, dark)
    if card.example:
        box_top = bottom - 4 * mm
        max_box = box_top - (y + 16 * mm)
        if max_box > 8 * mm:
            f2, s2, l2 = _fit_block(card.example, False, inner_w - 2 * mm, max_box - 4 * mm, 8.5, 6.5)
            box_h = len(l2) * s2 * 1.22 + 4.5 * mm
            c.setFillColor(white)
            c.roundRect(x + PAD - 1.5 * mm, box_top - box_h, inner_w + 3 * mm, box_h, 2.5 * mm, stroke=0, fill=1)
            _draw_lines(c, l2, f2, s2, None, x + PAD + 0.5 * mm, box_top - 2 * mm, INK, max_w=inner_w - 2 * mm)
    qs = 10 * mm
    renderPDF.draw(qr, c, x + CARD_W - PAD - qs, y + 4 * mm)
    _brand(c, x + PAD, y + 9.5 * mm, dark, 7)
    c.setFillColor(MUTED)
    c.setFont("DejaVuSans", 6)
    c.drawString(x + PAD, y + 6.5 * mm, "lexiswords.com")
    _mascot(c, x + CARD_W / 2 - 5 * mm, y + 3.5 * mm, card, "mutlu", 12 * mm)


# ── Şablon: minimal ─────────────────────────────────────────────────────
def _minimal_front(c, x, y, card: CardData, lang: str) -> None:
    c.setStrokeColor(INK)
    c.setLineWidth(0.7)
    c.rect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, stroke=1, fill=0)
    c.setFillColor(INK)
    badge = level_badge(card, lang)
    c.setFont(_font(badge, True), 7)
    c.drawString(x + PAD, y + CARD_H - PAD - 4, _shape(badge.upper()))
    _number(c, x + CARD_W - PAD, y + CARD_H - PAD - 4, card.number, MUTED)
    _mascot(c, x + CARD_W - PAD - 11 * mm, y + CARD_H - PAD - 4 * mm - 13 * mm, card, "merhaba", 13 * mm, gray=True)
    # Leitner kutu işaretleri: 1-5 (öğrenci ilerledikçe işaretler)
    bx = x + PAD
    for i in range(5):
        c.setStrokeColor(MUTED)
        c.setLineWidth(0.5)
        c.rect(bx + i * 4.2 * mm, y + PAD, 3 * mm, 3 * mm, stroke=1, fill=0)
        c.setFillColor(MUTED)
        c.setFont("DejaVuSans", 4.5)
        c.drawCentredString(bx + i * 4.2 * mm + 1.5 * mm, y + PAD + 3.6 * mm, str(i + 1))
    c.setFillColor(INK)
    c.setFont("DejaVuSans-Bold", 6.5)
    c.drawRightString(x + CARD_W - PAD, y + PAD + 0.8 * mm, "LEXIS")
    inner_w = CARD_W - 2 * PAD
    font, size, lines = _fit_block(card.word, True, inner_w, 38 * mm, 22, 10)
    block_h = len(lines) * size * 1.22
    top = y + CARD_H / 2 + block_h / 2 + 2 * mm
    _draw_lines(c, lines, font, size, x + CARD_W / 2, x + PAD, top, INK)
    # ince alt çizgi
    c.setStrokeColor(INK)
    c.setLineWidth(0.5)
    c.line(x + CARD_W / 2 - 8 * mm, top - block_h - 2.5 * mm, x + CARD_W / 2 + 8 * mm, top - block_h - 2.5 * mm)
    if card.word_type:
        c.setFillColor(MUTED)
        c.setFont(_font(card.word_type), 7)
        c.drawCentredString(x + CARD_W / 2, top - block_h - 6.5 * mm, _shape(card.word_type))


def _minimal_back(c, x, y, card: CardData, lang: str, qr: Drawing) -> None:
    c.setStrokeColor(INK)
    c.setLineWidth(0.7)
    c.rect(x + 2 * mm, y + 2 * mm, CARD_W - 4 * mm, CARD_H - 4 * mm, stroke=1, fill=0)
    inner_w = CARD_W - 2 * PAD
    top = y + CARD_H - PAD - 1 * mm
    font, size, lines = _fit_block(card.meaning, True, inner_w, 24 * mm, 14, 8)
    bottom = _draw_lines(c, lines, font, size, None, x + PAD, top, INK, max_w=inner_w)
    if card.example:
        f2, s2, l2 = _fit_block(card.example, False, inner_w - 3 * mm, 20 * mm, 8.5, 6.5)
        y0 = bottom - 3 * mm
        c.setStrokeColor(INK)
        c.setLineWidth(1)
        c.line(x + PAD, y0, x + PAD, y0 - len(l2) * s2 * 1.22)
        bottom = _draw_lines(c, l2, f2, s2, None, x + PAD + 3 * mm, y0, INK, max_w=inner_w - 3 * mm)
    # Not satırları (kullanıcının kendi notu için)
    c.setFillColor(MUTED)
    c.setFont(_font(label(lang, "note")), 6)
    note_top = min(bottom - 4 * mm, y + 34 * mm)
    c.drawString(x + PAD, note_top, _shape(label(lang, "note")))
    c.setStrokeColor(LINE)
    c.setLineWidth(0.5)
    ly = note_top - 5 * mm
    while ly > y + 15 * mm:
        c.line(x + PAD, ly, x + CARD_W - PAD, ly)
        ly -= 5.5 * mm
    c.setFillColor(MUTED)
    c.setFont("DejaVuSans", 5.5)
    c.drawString(x + PAD, y + PAD, "lexiswords.com")
    _mascot(c, x + CARD_W - PAD - 9 * mm, y + 3.5 * mm, card, "mutlu", 10 * mm, gray=True)


_RENDERERS = {
    "classic": (_classic_front, _classic_back),
    "vivid": (_vivid_front, _vivid_back),
    "minimal": (_minimal_front, _minimal_back),
}


# ── Sayfa yerleşimi ──────────────────────────────────────────────────────
def _cell_origin(index: int, mirrored: bool) -> tuple[float, float]:
    row, col = divmod(index, COLS)
    if mirrored:
        col = COLS - 1 - col
    x = MARGIN_X + col * CARD_W
    y = PAGE_H - MARGIN_Y - (row + 1) * CARD_H
    return x, y


def _crop_marks(c: rl_canvas.Canvas) -> None:
    c.setStrokeColor(HexColor("#9CA3AF"))
    c.setLineWidth(0.4)
    L = 5 * mm
    gap = 1.5 * mm
    xs = [MARGIN_X + i * CARD_W for i in range(COLS + 1)]
    ys = [MARGIN_Y + j * CARD_H for j in range(ROWS + 1)]
    for xv in xs:
        c.line(xv, MARGIN_Y - gap - L, xv, MARGIN_Y - gap)
        c.line(xv, PAGE_H - MARGIN_Y + gap, xv, PAGE_H - MARGIN_Y + gap + L)
    for yv in ys:
        c.line(MARGIN_X - gap - L, yv, MARGIN_X - gap, yv)
        c.line(PAGE_W - MARGIN_X + gap, yv, PAGE_W - MARGIN_X + gap + L, yv)


def _guide_page(c: rl_canvas.Canvas, lang: str, deck_title: str, n_cards: int, n_sheets: int) -> None:
    g = guide_text(lang)
    left = 22 * mm
    width = PAGE_W - 2 * left
    # başlık bandı
    c.setFillColor(NAVY)
    c.rect(0, PAGE_H - 48 * mm, PAGE_W, 48 * mm, stroke=0, fill=1)
    c.setFillColor(white)
    c.setFont("DejaVuSans-Bold", 24)
    c.drawString(left, PAGE_H - 24 * mm, str(g["title"]))
    c.setFont(_font(deck_title), 12)
    c.drawString(left, PAGE_H - 33 * mm, _shape(f"{g['deck']}: {deck_title}"))
    c.setFillColor(HexColor("#AFC3E6"))
    c.setFont("DejaVuSans", 10)
    c.drawString(left, PAGE_H - 40 * mm, str(g["count"]).format(n=n_cards, p=n_sheets))
    for i, who in enumerate(("lexo", "lexa")):
        img = _mascot_image(who, "merhaba" if who == "lexo" else "mutlu", False)
        if img is not None:
            iw, ih = img.getSize()
            hh = 34 * mm
            c.drawImage(img, PAGE_W - left - 2 * hh * iw / ih + i * (hh * iw / ih) + 2 * mm, PAGE_H - 44 * mm, width=hh * iw / ih, height=hh, mask="auto")

    y = PAGE_H - 64 * mm

    def section(title: str, items: list[str], y: float) -> float:
        c.setFillColor(NAVY)
        c.setFont("DejaVuSans-Bold", 13)
        c.drawString(left, y, title)
        y -= 8 * mm
        for i, item in enumerate(items, 1):
            c.setFillColor(BLUE)
            c.circle(left + 3 * mm, y + 1.2 * mm, 3 * mm, stroke=0, fill=1)
            c.setFillColor(white)
            c.setFont("DejaVuSans-Bold", 8)
            c.drawCentredString(left + 3 * mm, y - 0.2 * mm, str(i))
            lines = _wrap(item, "DejaVuSans", 10, width - 10 * mm)
            c.setFillColor(INK)
            c.setFont("DejaVuSans", 10)
            for ln in lines:
                c.drawString(left + 9 * mm, y, ln)
                y -= 5 * mm
            y -= 2.5 * mm
        return y - 4 * mm

    y = section(str(g["print_title"]), list(g["print"]), y)  # type: ignore[arg-type]
    y = section(str(g["study_title"]), list(g["study"]), y)  # type: ignore[arg-type]

    # Leitner kutusu çizimi
    box_w = (width - 4 * 3 * mm) / 5
    intervals = ["1", "2", "7", "14", "30"]
    for i in range(5):
        bx = left + i * (box_w + 3 * mm)
        shade = Color(BLUE.red, BLUE.green, BLUE.blue, alpha=0.15 + i * 0.17)
        c.setFillColor(shade)
        c.roundRect(bx, y - 18 * mm, box_w, 18 * mm, 2.5 * mm, stroke=0, fill=1)
        c.setFillColor(NAVY)
        c.setFont("DejaVuSans-Bold", 16)
        c.drawCentredString(bx + box_w / 2, y - 9 * mm, str(i + 1))
        c.setFont("DejaVuSans", 8)
        c.drawCentredString(bx + box_w / 2, y - 15 * mm, f"{intervals[i]} {g['day']}")
    y -= 28 * mm

    c.setFillColor(MUTED)
    c.setFont("DejaVuSans", 9)
    for ln in _wrap(str(g["footer"]), "DejaVuSans", 9, width):
        c.drawString(left, y, ln)
        y -= 4.5 * mm


def build_word_cards_pdf(
    cards: list[CardData],
    template: str = "classic",
    native_lang: str = "tr",
    deck_title: str = "",
    include_guide: bool = True,
) -> bytes:
    """Kart listesinden basıma hazır PDF üretir (bytes)."""
    _ensure_fonts()
    if template not in _RENDERERS:
        template = "classic"
    front_fn, back_fn = _RENDERERS[template]
    qr = _qr_drawing(10 * mm)

    buf = io.BytesIO()
    c = rl_canvas.Canvas(buf, pagesize=A4)
    c.setTitle(f"Lexis - {deck_title}" if deck_title else "Lexis Word Cards")
    c.setAuthor("Lexis · lexiswords.com")

    n_sheets = (len(cards) + CARDS_PER_PAGE - 1) // CARDS_PER_PAGE
    if include_guide:
        _guide_page(c, native_lang, deck_title or "Lexis", len(cards), n_sheets)
        c.showPage()
        # Çift taraflı baskıda ilk kart sayfası yeni bir yaprağa denk gelsin
        # diye kılavuzun arkası boş bırakılır.
        c.setFillColor(LINE)
        c.setFont("DejaVuSans", 7)
        c.drawCentredString(PAGE_W / 2, 12 * mm, "lexiswords.com")
        c.showPage()

    for p in range(n_sheets):
        chunk = cards[p * CARDS_PER_PAGE:(p + 1) * CARDS_PER_PAGE]
        for side in ("front", "back"):
            _crop_marks(c)
            for i, card in enumerate(chunk):
                x, y = _cell_origin(i, mirrored=(side == "back"))
                if side == "front":
                    front_fn(c, x, y, card, native_lang)
                else:
                    back_fn(c, x, y, card, native_lang, qr)
            c.setFillColor(HexColor("#9CA3AF"))
            c.setFont("DejaVuSans", 6.5)
            c.drawCentredString(PAGE_W / 2, MARGIN_Y / 2 - 3, f"Lexis · {p + 1}/{n_sheets} · {'A' if side == 'front' else 'B'}")
            c.showPage()

    c.save()
    return buf.getvalue()
