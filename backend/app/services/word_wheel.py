"""
backend/app/services/word_wheel.py

D2 "Çark Bulmaca": bir kelimenin harflerinden kurulabilen kelimelerle küçük çengel ızgara.
Yalnız harf temelli diller; ja/zh/ko için "yakında". Veritabanı erişimi yok.
"""

import random
import re
import unicodedata
from collections import Counter

from app.services.babel_game import _ARTICLES

LANGS = {"en", "tr", "de", "fr", "es", "it", "pt", "nl", "ru", "ar"}
MIN_LEN, MAX_LEN = 3, 7
BASE_MIN = 5
MIN_WORDS, MAX_WORDS = 4, 7
MAX_SIDE = 9


def normalize(word: str, lang: str) -> str:
    """Küçük harf (tr: İ→i, I→ı), arapçada harekesiz. Boşluk/noktalama içeren kelime elenir ("")."""
    w = unicodedata.normalize("NFC", (word or "").strip())
    article = _ARTICLES.get(lang)
    if article:  # "das Buch" -> "Buch"
        w = re.sub(rf"^{article}(?=\S)", "", w, flags=re.IGNORECASE)
    if lang == "tr":
        w = w.replace("İ", "i").replace("I", "ı")
    w = w.lower()
    if lang == "ar":
        w = re.sub("[\u064b-\u0652\u0670\u0640]", "", w)
    return w if w.isalpha() and MIN_LEN <= len(w) <= MAX_LEN else ""


def vocabulary(rows: list[dict], lang: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for r in rows:
        w = normalize(r.get("word", ""), lang)
        if w:
            out.setdefault(w, (r.get("meaning") or "").strip())
    return out


def subwords(base: str, words) -> list[str]:
    have = Counter(base)
    return [w for w in words if len(w) <= len(base) and not (Counter(w) - have)]


def _fits(grid: dict, word: str, row: int, col: int, horizontal: bool) -> int:
    """Yerleşebiliyorsa kesişim sayısı, yoksa -1."""
    dr, dc = (0, 1) if horizontal else (1, 0)
    if (row - dr, col - dc) in grid or (row + dr * len(word), col + dc * len(word)) in grid:
        return -1
    crosses = 0
    for i, ch in enumerate(word):
        r, c = row + dr * i, col + dc * i
        if (r, c) in grid:
            # Art arda iki dolu hücre = aynı yönde bir kelimenin üstüne biniyor.
            if grid[(r, c)] != ch or (i and (r - dr, c - dc) in grid):
                return -1
            crosses += 1
        elif (r + dc, c + dr) in grid or (r - dc, c - dr) in grid:
            return -1  # yan yana değen harfler yeni (anlamsız) kelime oluşturur
    return crosses if crosses < len(word) else -1


def _size(grid: dict, word: str, row: int, col: int, horizontal: bool) -> tuple[int, int]:
    cells = [*grid, (row, col), (row, col + len(word) - 1) if horizontal else (row + len(word) - 1, col)]
    rows, cols = [r for r, _ in cells], [c for _, c in cells]
    return max(rows) - min(rows) + 1, max(cols) - min(cols) + 1


def layout(words: list[str]) -> list[dict]:
    """İlk kelime yatay; sonrakiler var olan bir harfle dik kesişir. Sığmayan atlanır."""
    grid: dict = {}
    placed: list[dict] = []

    def put(word: str, row: int, col: int, horizontal: bool) -> None:
        for i, ch in enumerate(word):
            grid[(row, col + i) if horizontal else (row + i, col)] = ch
        placed.append({"word": word, "row": row, "col": col, "dir": "h" if horizontal else "v"})

    for word in words:
        if len(placed) == MAX_WORDS:
            break
        if not placed:
            put(word, 0, 0, True)
            continue
        options = []
        for (r, c), ch in grid.items():
            for i, letter in enumerate(word):
                if letter != ch:
                    continue
                for horizontal in (True, False):
                    row, col = (r, c - i) if horizontal else (r - i, c)
                    crosses = _fits(grid, word, row, col, horizontal)
                    if crosses < 1:
                        continue
                    height, width = _size(grid, word, row, col, horizontal)
                    if height <= MAX_SIDE and width <= MAX_SIDE:
                        options.append((-crosses, height * width, row, col, horizontal))
        if options:
            _, _, row, col, horizontal = min(options)
            put(word, row, col, horizontal)
    if not placed:
        return []
    top, left = min(r for r, _ in grid), min(c for _, c in grid)
    return [{**p, "row": p["row"] - top, "col": p["col"] - left} for p in placed]


def build(vocab: dict[str, str], rng: random.Random | None = None, tries: int = 150) -> dict | None:
    rng = rng or random.Random()
    bases = [w for w in vocab if len(w) >= BASE_MIN]
    rng.shuffle(bases)
    for base in bases[:tries]:
        subs = subwords(base, vocab)
        if len(subs) < MIN_WORDS:
            continue
        others = [w for w in subs if w != base]
        rng.shuffle(others)
        others.sort(key=len, reverse=True)
        head, tail = others[: len(others) // 2], others[len(others) // 2 :]
        rng.shuffle(head)
        placed = layout([base, *head, *tail])
        if len(placed) < MIN_WORDS:
            continue
        used = {p["word"] for p in placed}
        letters = list(base)
        rng.shuffle(letters)
        return {
            "letters": letters,
            "rows": max(p["row"] + (len(p["word"]) if p["dir"] == "v" else 1) for p in placed),
            "cols": max(p["col"] + (len(p["word"]) if p["dir"] == "h" else 1) for p in placed),
            "words": [{**p, "meaning": vocab[p["word"]]} for p in placed],
            "bonus": [w for w in subs if w not in used],
        }
    return None
