"""
backend/app/services/summit_game.py

C3 "Zirve Yarışı": 6 zirve (A1…C2). A1–C1 soruları "kelime → anlam", son zirve (C2)
havuzda ayrı C2 kelimesi olmadığı için C1 kelimeleriyle ters yönde ("anlam → kelime").
Veritabanı erişimi yok.
"""

import random

LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"]
ROUNDS = 15


def pool_level(peak: int) -> str:
    return LEVELS[max(0, min(peak, 4))]


def questions(rows: list[dict], peak: int, rng: random.Random | None = None, count: int = ROUNDS) -> list[dict]:
    rng = rng or random.Random()
    reverse = peak >= 5
    pairs: dict[str, str] = {}
    seen: set[str] = set()
    for r in rows:
        word, meaning = (r.get("word") or "").strip(), (r.get("meaning") or "").strip()
        if word and meaning and word not in pairs and meaning not in seen:
            pairs[word] = meaning
            seen.add(meaning)
    if len(pairs) < 4:
        return []
    out = []
    for word, meaning in rng.sample(list(pairs.items()), min(count, len(pairs))):
        answer = word if reverse else meaning
        others = [x for x in (pairs if reverse else pairs.values()) if x != answer]
        options = [*rng.sample(others, 3), answer]
        rng.shuffle(options)
        out.append({"prompt": meaning if reverse else word, "answer": answer, "options": options, "reverse": reverse})
    return out
