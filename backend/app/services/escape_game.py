"""
backend/app/services/escape_game.py

B7 "Ortak Kaçış Odası": 1-4 kişi sırayla 4 kilit açar; sohbet gerektirmeden ortak oynanır.
match  : her oyuncu kendi kelimelerinin anlamını seçer; hepsi seçilince kontrol edilir.
letters: hedef kelimenin harfleri oyunculara bölünür, ortak yuvalara sırayla dizilir.
Yanlış deneme ve ipucu süreden düşer. Saf durum makinesi; veritabanı erişimi yok.
"""

import random
from datetime import datetime, timedelta

MAX_PLAYERS = 4
GAME_SECS = 420
PENALTY_SECS = 20
HINT_SECS = 30
DECOYS = 2
LOCKS = ("match", "letters", "match", "letters")


def new_player(pid: str, user_id: str | None, name: str) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "left": False, "right": 0, "wrong": 0}


def _members(state: dict) -> list[str]:
    return [p["pid"] for p in state["players"] if not p["left"]]


def _letter_word(word: str, learn: str) -> str:
    """Harf harf dizilebilecek tek kelime (baştaki İngilizce/Almanca vb. artikel atılır); uygun değilse ""."""
    parts = (word or "").strip().split()
    if len(parts) == 2 and len(parts[0]) <= 4:
        parts = parts[1:]
    if len(parts) != 1:
        return ""
    w = parts[0]
    if learn == "tr":
        w = w.replace("İ", "i").replace("I", "ı")
    w = w.lower()
    low, high = (2, 8) if learn in ("ja", "zh", "ko") else (4, 9)
    return w if w.isalpha() and low <= len(w) <= high else ""


def can_build(pairs: list, learn: str) -> bool:
    return len(pairs) >= 24 and sum(1 for w, _ in pairs if _letter_word(w, learn)) >= 2


def start(state: dict, pairs: list, now: datetime, rng: random.Random | None = None) -> None:
    """pairs: (kelime, anlam); anlamlar birbirinden farklı. Önce can_build ile kontrol edilir."""
    rng = rng or random.Random()
    members = _members(state)
    size = 6 if len(members) == 3 else 4
    pool = rng.sample(pairs, len(pairs))
    spell = sorted(rng.sample([(x, m) for w, m in pool if (x := _letter_word(w, state["learn"]))], 2), key=lambda c: len(c[0]))
    used = {m for _, m in spell}
    rest = [(w, m) for w, m in pool if m not in used and _letter_word(w, state["learn"]) not in {x for x, _ in spell}]
    locks = []
    for kind in LOCKS:
        if kind == "match":
            cards, decoys, rest = rest[:size], rest[size:size + DECOYS], rest[size + DECOYS:]
            meanings = [m for _, m in cards + decoys]
            rng.shuffle(meanings)
            locks.append({"type": "match", "pool": meanings,
                          "words": [{"w": w, "m": m, "owner": members[i % len(members)], "pick": None, "fixed": False}
                                    for i, (w, m) in enumerate(cards)]})
        else:
            word, clue = spell.pop(0)
            owners = [members[i % len(members)] for i in range(len(word))]
            rng.shuffle(owners)
            tiles = [{"id": i, "ch": ch, "owner": owners[i]} for i, ch in enumerate(word)]
            for _ in range(20):
                rng.shuffle(tiles)
                if "".join(t["ch"] for t in tiles) != word:
                    break
            locks.append({"type": "letters", "word": word, "clue": clue, "tiles": tiles, "slots": []})
    state.update(status="play", locks=locks, lock=0, won=None, event=None,
                 deadline=(now + timedelta(seconds=GAME_SECS)).isoformat())


def _penalty(state: dict, secs: int) -> None:
    state["deadline"] = (datetime.fromisoformat(state["deadline"]) - timedelta(seconds=secs)).isoformat()


def _event(state: dict, kind: str) -> None:
    state["event"] = {"n": (state["event"] or {}).get("n", 0) + 1, "kind": kind}


def _open(state: dict) -> None:
    _event(state, "opened")
    state["lock"] += 1
    if state["lock"] >= len(state["locks"]):
        state.update(status="done", won=True)


def _check(state: dict) -> None:
    lock = state["locks"][state["lock"]]
    if lock["type"] == "match":
        if any(w["pick"] is None for w in lock["words"]):
            return
        wrong = [w for w in lock["words"] if w["pick"] != w["m"]]
        if not wrong:
            _open(state)
            return
        for w in wrong:
            w["pick"] = None
    else:
        if len(lock["slots"]) < len(lock["word"]):
            return
        chars = {t["id"]: t["ch"] for t in lock["tiles"]}
        if "".join(chars[i] for i in lock["slots"]) == lock["word"]:
            _open(state)
            return
        lock["slots"] = []
    _penalty(state, PENALTY_SECS)
    _event(state, "wrong")


def _current(state: dict, lock_no: int, kind: str | None = None) -> dict | None:
    if state["status"] != "play" or state["lock"] != lock_no:
        return None  # takım bu kilidi çoktan geçmiş
    lock = state["locks"][lock_no]
    return lock if kind in (None, lock["type"]) else None


def pick(state: dict, p: dict, lock_no: int, item: int, meaning: str) -> None:
    lock = _current(state, lock_no, "match")
    if not lock or not 0 <= item < len(lock["words"]) or meaning not in lock["pool"]:
        return
    word = lock["words"][item]
    if word["owner"] != p["pid"] or word["fixed"]:
        return
    word["pick"] = meaning
    p["right"] += 1
    _check(state)


def place(state: dict, p: dict, lock_no: int, tile: int) -> None:
    lock = _current(state, lock_no, "letters")
    if not lock or tile in lock["slots"]:
        return
    if not any(t["id"] == tile and t["owner"] == p["pid"] for t in lock["tiles"]):
        return
    lock["slots"].append(tile)
    p["right"] += 1
    _check(state)


def undo(state: dict, lock_no: int) -> None:
    lock = _current(state, lock_no, "letters")
    if lock and lock["slots"]:
        lock["slots"].pop()


def hint(state: dict, lock_no: int) -> None:
    lock = _current(state, lock_no)
    if not lock:
        return
    if lock["type"] == "match":
        word = next((w for w in lock["words"] if w["pick"] != w["m"]), None)
        if not word:
            return
        word.update(pick=word["m"], fixed=True)
    else:
        chars = {t["id"]: t["ch"] for t in lock["tiles"]}
        good = []
        for i, tile in enumerate(lock["slots"]):
            if chars[tile] != lock["word"][i]:
                break
            good.append(tile)
        need = lock["word"][len(good)]
        good.append(next(t["id"] for t in lock["tiles"] if t["ch"] == need and t["id"] not in good))
        lock["slots"] = good
    _penalty(state, HINT_SECS)
    _check(state)


def leave(state: dict, p: dict) -> None:
    """Ayrılanın kelime ve harfleri kalanlara dağıtılır."""
    p["left"] = True
    members = _members(state)
    if state["status"] != "play" or not members:
        return
    i = 0
    for lock in state["locks"]:
        for item in lock.get("words") or lock.get("tiles"):
            if item["owner"] == p["pid"]:
                item["owner"] = members[i % len(members)]
                i += 1


def tick(state: dict, now: datetime) -> None:
    if state["status"] == "play" and now >= datetime.fromisoformat(state["deadline"]):
        state.update(status="done", won=False)


def view(state: dict, me: dict, now: datetime) -> dict:
    live = state["status"] == "play"
    out_lock = None
    if live:
        lock = state["locks"][state["lock"]]
        if lock["type"] == "match":
            out_lock = {"type": "match", "pool": lock["pool"],
                        "words": [{k: w[k] for k in ("w", "owner", "pick", "fixed")} for w in lock["words"]]}
        else:
            chars = {t["id"]: t["ch"] for t in lock["tiles"]}
            out_lock = {"type": "letters", "clue": lock["clue"], "length": len(lock["word"]),
                        "slots": [chars[i] for i in lock["slots"]],
                        "tiles": [{"id": t["id"], "ch": t["ch"]} for t in lock["tiles"]
                                  if t["owner"] == me["pid"] and t["id"] not in lock["slots"]]}
    return {
        "status": state["status"], "won": state.get("won"), "learn": state["learn"], "native": state["native"],
        "lock_no": state.get("lock", 0), "lock_count": len(LOCKS), "lock": out_lock, "event": state.get("event"),
        "seconds_left": max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds())) if live else None,
        "players": [{k: p[k] for k in ("pid", "name", "left")} for p in state["players"]],
        "me": {"pid": me["pid"]},
    }
