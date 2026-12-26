"""
backend/app/services/shop_game.py

E2 "Lexo'nun Dükkânı": her gün DAY_CUSTOMERS müşteri. "new" = yeni mal: kelimenin anlamını
bilirsen rafa ürün olarak eklenir. "order" = müşteri anlamı söyler, raftan doğru ürünü verirsin.
Jetonla süs alınır; satış sayısı dükkân seviyesini, seviye de kelime zorluğunu belirler.
Saf durum makinesi; veritabanı erişimi yok.
"""

import random
from datetime import date, timedelta

DAY_CUSTOMERS = 12
MIN_SHELF = 4
NEW_CHANCE = 0.45
LEVEL_SALES = (0, 10, 25, 50, 90, 140, 220, 320)
LEVEL_CEFR = ("A1", "A1", "A2", "B1", "B1", "B2", "C1", "C1")
DECOR = {"plant": (40, "🪴"), "lamp": (80, "🏮"), "cat": (150, "🐈"), "awning": (250, "⛱️"), "fountain": (500, "⛲")}


def new_state() -> dict:
    return {"items": {}, "coins": 0, "sales": 0, "day": None, "served": 0, "correct": 0, "bonus": 0,
            "streak": 0, "last_done": None, "owned": [], "customer": None, "n": 0, "last": None}


def level(state: dict) -> int:
    return sum(1 for need in LEVEL_SALES if state["sales"] >= need)


def cefr(state: dict) -> str:
    return LEVEL_CEFR[level(state) - 1]


def new_day(state: dict, today: date) -> None:
    if state["day"] != today.isoformat():
        state.update(day=today.isoformat(), served=0, correct=0, bonus=0, customer=None, last=None)


def next_customer(state: dict, pool: list, rng: random.Random | None = None) -> None:
    """pool: (kelime, anlam) çiftleri, anlamlar farklı. Bekleyen müşteri varsa dokunmaz."""
    if state["customer"] or state["served"] >= DAY_CUSTOMERS:
        return
    rng = rng or random.Random()
    items = state["items"]
    stocked = {i["m"] for i in items.values()}
    fresh = [(w, m) for w, m in pool if w not in items and m not in stocked]
    if fresh and (len(items) < MIN_SHELF or rng.random() < NEW_CHANCE):
        word, meaning = rng.choice(fresh)
        others = list({m for _, m in pool if m != meaning})
        kind, answer, options, prompt = "new", meaning, [meaning, *rng.sample(others, min(3, len(others)))], word
    elif len(items) >= MIN_SHELF:
        weak = sorted(items, key=lambda w: (items[w]["stars"], rng.random()))[:6]
        word = rng.choice(weak)
        kind, answer, prompt = "order", word, items[word]["m"]
        options = [word, *rng.sample([w for w in items if w != word], 3)]
    else:
        return
    rng.shuffle(options)
    state["n"] += 1
    state["customer"] = {"n": state["n"], "type": kind, "word": word, "prompt": prompt, "answer": answer, "options": options}


def answer(state: dict, n: int, choice: int, today: date) -> bool:
    """Cevabı işler; bu cevapla gün tamamlandıysa True."""
    c = state["customer"]
    if not c or c["n"] != n or not 0 <= choice < len(c["options"]):
        return False
    ok = c["options"][choice] == c["answer"]
    word, coins = c["word"], 0
    meaning = c["answer"] if c["type"] == "new" else c["prompt"]
    if c["type"] == "new":
        if ok:
            state["items"][word] = {"m": meaning, "stars": 1}
            coins = 2
    else:
        item = state["items"][word]
        if ok:
            coins = 5 + item["stars"]
            item["stars"] = min(3, item["stars"] + 1)
        else:
            item["stars"] = max(1, item["stars"] - 1)
    if ok:
        state["sales"] += 1
        state["correct"] += 1
        state["coins"] += coins
    state["served"] += 1
    state["customer"] = None
    state["last"] = {"ok": ok, "type": c["type"], "word": word, "meaning": meaning, "coins": coins}
    if state["served"] < DAY_CUSTOMERS:
        return False
    yesterday = (today - timedelta(days=1)).isoformat()
    state["streak"] = state["streak"] + 1 if state["last_done"] == yesterday else 1
    state["last_done"] = today.isoformat()
    state["bonus"] = 10 + 2 * min(state["streak"], 7)
    state["coins"] += state["bonus"]
    return True


def buy(state: dict, item: str) -> bool:
    if item not in DECOR or item in state["owned"] or state["coins"] < DECOR[item][0]:
        return False
    state["coins"] -= DECOR[item][0]
    state["owned"].append(item)
    return True


def view(state: dict, today: date) -> dict:
    lv = level(state)
    c = state["customer"]
    alive = state["last_done"] in (today.isoformat(), (today - timedelta(days=1)).isoformat())
    return {
        "coins": state["coins"], "sales": state["sales"], "level": lv,
        "next_level": LEVEL_SALES[lv] if lv < len(LEVEL_SALES) else None,
        "served": state["served"], "total": DAY_CUSTOMERS, "correct": state["correct"], "bonus": state["bonus"],
        "streak": state["streak"] if alive else 0,
        "shelf": [{"word": w, "meaning": i["m"], "stars": i["stars"]} for w, i in reversed(list(state["items"].items()))][:200],
        "shelf_count": len(state["items"]),
        "decor": [{"id": k, "price": price, "emoji": emoji, "owned": k in state["owned"]} for k, (price, emoji) in DECOR.items()],
        "customer": c and {k: c[k] for k in ("n", "type", "prompt", "options")},
        "last": state["last"],
    }
