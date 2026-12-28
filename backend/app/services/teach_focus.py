"""Sınıf çalışma programının öğrenciye özel kısmı. Kural tabanlı: yapay zekâ çağrısı YOK.

Kaynak: öğrencinin kendi ödevlerinde ilk denemede yanlış yaptığı kelimeler ve son
denemelerindeki zayıf bölümler. Sonuç yalnız öğrencinin kendisine gösterilir.
"""

from collections import Counter

WEAK_PCT = 60
MIN_QUESTIONS = 3
MAX_WORDS = 10
MAX_SECTIONS = 3


def weak_words(submissions: list[dict]) -> list[str]:
    """En sık ve en yeni yanlışlar önce. submissions: {detail, finished_at}."""
    counts: Counter[str] = Counter()
    for sub in sorted(submissions, key=lambda s: s.get("finished_at") or "", reverse=True):
        wrong = (sub.get("detail") or {}).get("first_wrong")
        if isinstance(wrong, list):
            counts.update(dict.fromkeys((w for w in wrong if isinstance(w, str) and w), 1))
    return [w for w, _ in counts.most_common(MAX_WORDS)]


def weak_sections(sessions: list[dict]) -> list[dict]:
    """sessions: {by_category: {kategori: {correct, total}}}. En zayıf bölümler."""
    total: dict[str, list[int]] = {}
    for s in sessions:
        for category, v in (s.get("by_category") or {}).items():
            acc = total.setdefault(category, [0, 0])
            acc[0] += v.get("correct", 0)
            acc[1] += v.get("total", 0)
    rows = [
        {"category": c, "pct": round(100 * ok / n)}
        for c, (ok, n) in total.items()
        if n >= MIN_QUESTIONS and c != "writing" and 100 * ok / n < WEAK_PCT
    ]
    return sorted(rows, key=lambda r: r["pct"])[:MAX_SECTIONS]
