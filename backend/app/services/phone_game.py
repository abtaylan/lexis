"""
backend/app/services/phone_game.py

B4 "Bozuk Telefon": cümle iki dil arasında sırayla çevrilir (B, A, B, A…); her halka havuzdaki
doğru çeviriyle karşılaştırılır. Saf kurallar; veritabanı erişimi yok.
"""

import random
from datetime import datetime, timedelta

from app.services.babel_game import fold

TURN_SECS = 75
BOT_SECS = 5
MIN_HOPS = 4
MAX_PLAYERS = 8
MAX_BOTS = 3


def new_player(pid: str, user_id: str | None, name: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "bot": bot, "left": False}


def _letters(text: str, lang: str) -> str:
    return "".join(ch for ch in fold(text, lang) if ch.isalnum())


def similarity(text: str, reference: str, lang: str) -> int:
    """Harf ikilisi (Dice) benzerliği, 0-100. Büyük/küçük harf, aksan ve noktalama sayılmaz."""
    a, b = _letters(text, lang), _letters(reference, lang)
    if not a or not b:
        return 0
    if a == b:
        return 100
    pa = [a[i : i + 2] for i in range(len(a) - 1)]
    pb = [b[i : i + 2] for i in range(len(b) - 1)]
    total, hit = len(pa) + len(pb), 0
    for pair in pa:
        if pair in pb:
            pb.remove(pair)
            hit += 1
    return round(200 * hit / total) if total else 0


def hop_count(players: int) -> int:
    """Herkese en az bir sıra ve zincir ana dilde bitsin diye çift sayı."""
    n = max(MIN_HOPS, players)
    return n + n % 2


def hop_lang(state: dict, i: int) -> str:
    return state["b"] if i % 2 == 0 else state["a"]


def active(state: dict) -> list[dict]:
    return [p for p in state["players"] if not p["left"]]


def turn_player(state: dict) -> dict:
    return next(p for p in state["players"] if p["pid"] == state["turn"])


def seen_text(state: dict) -> str:
    return state["hops"][-1]["text"] if state["hops"] else state["refs"][state["a"]]


def _next_turn(state: dict, now: datetime) -> None:
    i = len(state["hops"])
    if i >= state["total"] or len(active(state)) < 2:
        state.update(status="done", turn=None, deadline=None)
        return
    order = state["order"]
    alive = {p["pid"] for p in active(state)}
    # Ayrılanın sırası bir sonrakine geçer.
    pid = next(order[(i + k) % len(order)] for k in range(len(order)) if order[(i + k) % len(order)] in alive)
    bot = next(p for p in state["players"] if p["pid"] == pid)["bot"]
    state.update(status="turn", turn=pid,
                 deadline=(now + timedelta(seconds=BOT_SECS if bot else TURN_SECS)).isoformat())


def start(state: dict, refs: dict, now: datetime, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    order = [p["pid"] for p in state["players"]]
    rng.shuffle(order)
    state.update(refs=refs, order=order, hops=[], total=hop_count(len(order)))
    _next_turn(state, now)


def add_hop(state: dict, text: str, now: datetime, skipped: bool = False) -> None:
    lang = hop_lang(state, len(state["hops"]))
    ref = state["refs"][lang]
    # Atlanan halka 0 alır; zincir kopmasın diye sonraki oyuncu doğru cümleyi görür.
    state["hops"].append({"pid": state["turn"], "lang": lang, "text": ref if skipped else text.strip(),
                          "sim": 0 if skipped else similarity(text, ref, lang), "skipped": skipped})
    _next_turn(state, now)


def bot_text(reference: str, rng: random.Random | None = None) -> str:
    """Lexo doğru cümleden bir kelime düşürür (boşluksuz dillerde bir harf)."""
    rng = rng or random.Random()
    words = reference.split()
    if len(words) > 3:
        words.pop(rng.randrange(1, len(words)))
        return " ".join(words)
    if len(words) <= 1 and len(reference) > 4:
        i = rng.randrange(1, len(reference) - 1)
        return reference[:i] + reference[i + 1 :]
    return reference


def tick(state: dict, now: datetime, rng: random.Random | None = None) -> None:
    if state["status"] != "turn":
        return
    if len(active(state)) < 2:
        state.update(status="done", turn=None, deadline=None)
        return
    player = turn_player(state)
    if player["left"]:
        _next_turn(state, now)
    elif now >= datetime.fromisoformat(state["deadline"]):
        if player["bot"]:
            add_hop(state, bot_text(state["refs"][hop_lang(state, len(state["hops"]))], rng), now)
        else:
            add_hop(state, "", now, skipped=True)


def results(state: dict) -> dict:
    """Oyuncu puanı = halkalarının ortalama benzerliği; breaker = tek halkada en çok düşüren."""
    sims: dict[str, list[int]] = {}
    previous, drops = 100, []
    for hop in state["hops"]:
        sims.setdefault(hop["pid"], []).append(hop["sim"])
        drops.append((previous - hop["sim"], hop["pid"]))
        previous = hop["sim"]
    scores = {pid: round(sum(v) / len(v)) for pid, v in sims.items()}
    keeper = max(scores, key=scores.get) if scores and max(scores.values()) > 0 else None
    worst = max(drops, key=lambda d: d[0]) if drops else (0, None)
    final = state["hops"][-1]["sim"] if state["hops"] else 0
    return {"scores": scores, "keeper": keeper, "breaker": worst[1] if worst[0] > 0 else None, "final": final}


def view(state: dict, me: dict, now: datetime) -> dict:
    status = state["status"]
    mine = status == "turn" and state["turn"] == me["pid"]
    seconds = None
    if status == "turn":
        seconds = max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds() + 0.999))
    done = status == "done"
    return {
        "status": status,
        "a": state["a"],
        "b": state["b"],
        "step": len(state["hops"]),
        "total": state["total"],
        "seconds_left": seconds,
        "turn": state["turn"],
        "read": seen_text(state) if mine else None,
        "read_lang": (hop_lang(state, len(state["hops"]) - 1) if state["hops"] else state["a"]) if mine else None,
        "write_lang": hop_lang(state, len(state["hops"])) if mine else None,
        # Zincir yalnız oyun bitince açılır.
        "original": state["refs"].get(state["a"]) if done else None,
        "chain": state["hops"] if done else [],
        "results": results(state) if done else None,
        "me": {"pid": me["pid"]},
        "players": [{k: p[k] for k in ("pid", "name", "bot", "left")} for p in state["players"]],
    }
