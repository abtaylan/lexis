"""
backend/app/services/which_lang.py

D3 "Hangi Dil?": bir cümle okunur, 13 dilden hangisi olduğu bulunur.
Cümleler dil bilgisi oyununun hazır çevirilerinden gelir (13 dilin hepsinde var).
"""

import random

LANGS = ["tr", "en", "ar", "ru", "de", "fr", "es", "it", "ja", "pt", "nl", "ko", "zh"]
CLOSE_GROUPS = [["es", "pt", "it", "fr"], ["de", "nl", "en"], ["zh", "ja", "ko"]]
ROUNDS = 10
OPTIONS = 4


def group_of(lang: str) -> list[str]:
    return next((g for g in CLOSE_GROUPS if lang in g), [lang])


def pick_targets(hard: bool, rounds: int = ROUNDS, rng: random.Random | None = None) -> list[str]:
    """Zor seviyede yalnız yakın akrabası olan diller sorulur. Havuz bitmeden dil tekrar etmez."""
    rng = rng or random.Random()
    pool = [x for g in CLOSE_GROUPS for x in g] if hard else LANGS
    out: list[str] = []
    while len(out) < rounds:
        out += rng.sample(pool, len(pool))
    return out[:rounds]


def options_for(target: str, hard: bool, rng: random.Random | None = None) -> list[str]:
    rng = rng or random.Random()
    family = group_of(target)
    others = [x for x in LANGS if x not in family]
    near = [x for x in family if x != target] if hard else []
    near = rng.sample(near, min(OPTIONS - 1, len(near)))
    out = [target, *near, *rng.sample(others, OPTIONS - 1 - len(near))]
    rng.shuffle(out)
    return out


def build_rounds(sentence_ids: list, rows: list[dict], hard: bool, ui: str, rng: random.Random | None = None) -> list[dict]:
    """rows: seçilen cümlelerin tüm dillerdeki satırları {sentence_id, lang, sentence}."""
    rng = rng or random.Random()
    by_id: dict = {}
    for r in rows:
        by_id.setdefault(r["sentence_id"], {})[r["lang"]] = (r.get("sentence") or "").strip()
    out = []
    for sid, lang in zip([s for s in sentence_ids if s in by_id], pick_targets(hard, rng=rng), strict=False):
        text = by_id[sid].get(lang)
        if not text:
            continue
        meaning = by_id[sid].get(ui if ui != lang else "en")
        out.append({"id": str(sid), "lang": lang, "text": text, "options": options_for(lang, hard, rng),
                    "meaning": meaning if meaning != text else None})
    return out
