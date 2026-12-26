"""
backend/app/services/gold_game.py

C4 "Altın Avı": herkes kendi soru akışında; doğru cevap bir sandık açtırır (altın, ikiye
katlama, kalkan, çalma, kayıp). Süre bitince en çok altını olan kazanır.
Saf durum makinesi; veritabanı erişimi yok.
"""

import random
from datetime import datetime, timedelta

MAX_PLAYERS = 8
MAX_BOTS = 3
GAME_SECS = 180
WRONG_WAIT = 2
BOT_EVERY = (5, 9)
BOT_RIGHT = 0.65
CHESTS = [("gold", 40), ("big", 10), ("double", 8), ("shield", 12), ("steal", 20), ("lose", 10)]


def new_player(pid: str, user_id: str | None, name: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "bot": bot, "left": False, "gold": 0, "shield": False,
            "right": 0, "asked": 0, "phase": "question", "q": None, "last": None, "wait": None, "next": None}


def _question(state: dict, player: dict, rng: random.Random) -> None:
    deck = state["deck"]
    word, meaning = rng.choice(deck)
    wrong = rng.sample([m for _, m in deck if m != meaning], 3)
    options = [*wrong, meaning]
    rng.shuffle(options)
    player["q"] = {"id": rng.randrange(1, 10**9), "prompt": word, "options": options, "answer": options.index(meaning)}
    player["phase"] = "question"


def start(state: dict, deck: list, now: datetime, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    state.update(status="play", deck=deck, log=[], deadline=(now + timedelta(seconds=GAME_SECS)).isoformat())
    for p in state["players"]:
        if p["bot"]:
            p["next"] = (now + timedelta(seconds=rng.randint(*BOT_EVERY))).isoformat()
        else:
            _question(state, p, rng)


def _log(state: dict, kind: str, by: dict, amount: int = 0, target: dict | None = None) -> None:
    state["log"] = [*state["log"], {"type": kind, "by": by["pid"], "amount": amount, "target": target and target["pid"]}][-6:]


def _victims(state: dict, thief: dict) -> list[dict]:
    return [p for p in state["players"] if p["pid"] != thief["pid"] and not p["left"] and p["gold"] > 0]


def _chest(state: dict, p: dict, rng: random.Random) -> str:
    kind = rng.choices([k for k, _ in CHESTS], weights=[w for _, w in CHESTS])[0]
    if (kind == "steal" and not _victims(state, p)) or (kind in ("double", "lose") and p["gold"] == 0):
        kind = "gold"
    if kind == "steal":
        return kind
    amount = 0
    if kind in ("gold", "big"):
        amount = rng.choice([20, 30, 40, 50]) if kind == "gold" else 80
        p["gold"] += amount
    elif kind == "double":
        amount = p["gold"]
        p["gold"] += amount
    elif kind == "lose":
        amount = max(1, p["gold"] // 4)
        p["gold"] -= amount
    else:
        p["shield"] = True
    p["last"] = {"type": kind, "amount": amount, "target": None}
    if kind != "gold":
        _log(state, kind, p, amount)
    return kind


def _rob(state: dict, thief: dict, victim: dict) -> None:
    if victim["shield"]:
        victim["shield"] = False
        kind, amount = "blocked", 0
    else:
        amount = min(victim["gold"], max(10, victim["gold"] // 4))
        victim["gold"] -= amount
        thief["gold"] += amount
        kind = "stole"
    thief["last"] = {"type": kind, "amount": amount, "target": victim["pid"]}
    _log(state, kind, thief, amount, victim)


def answer(state: dict, p: dict, qid: int, choice: int, now: datetime, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    q = p["q"]
    if state["status"] != "play" or p["phase"] != "question" or not q or q["id"] != qid:
        return  # tekrar gönderilen ya da eski soru
    if p["wait"] and now < datetime.fromisoformat(p["wait"]):
        return
    p["asked"] += 1
    if choice == q["answer"]:
        p["right"] += 1
        p["phase"], p["last"] = "chest", None
    else:
        p["last"] = {"type": "wrong", "amount": 0, "target": None, "answer": q["options"][q["answer"]], "prompt": q["prompt"]}
        p["wait"] = (now + timedelta(seconds=WRONG_WAIT)).isoformat()
        _question(state, p, rng)


def open_chest(state: dict, p: dict, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    if state["status"] != "play" or p["phase"] != "chest":
        return
    if _chest(state, p, rng) == "steal":
        p["phase"] = "steal"
    else:
        _question(state, p, rng)


def steal(state: dict, p: dict, target: str, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    if state["status"] != "play" or p["phase"] != "steal":
        return
    victims = _victims(state, p)
    victim = next((v for v in victims if v["pid"] == target), None)
    if victim:
        _rob(state, p, victim)
    elif victims:
        return  # geçersiz hedef: yeniden seçsin
    _question(state, p, rng)


def tick(state: dict, now: datetime, rng: random.Random | None = None) -> None:
    if state["status"] != "play":
        return
    rng = rng or random.Random()
    deadline = datetime.fromisoformat(state["deadline"])
    for bot in state["players"]:
        while bot["bot"] and datetime.fromisoformat(bot["next"]) <= min(now, deadline):
            bot["asked"] += 1
            if rng.random() < BOT_RIGHT:
                bot["right"] += 1
                if _chest(state, bot, rng) == "steal":
                    _rob(state, bot, max(_victims(state, bot), key=lambda v: (v["gold"], rng.random())))
            bot["next"] = (datetime.fromisoformat(bot["next"]) + timedelta(seconds=rng.randint(*BOT_EVERY))).isoformat()
    if now >= deadline:
        state["status"] = "done"


def winner(state: dict) -> str | None:
    best = max((p for p in state["players"] if not p["left"]), key=lambda p: (p["gold"], p["right"]), default=None)
    return best["pid"] if best and best["gold"] > 0 else None


def view(state: dict, me: dict, now: datetime) -> dict:
    playing = state["status"] == "play"
    q = me["q"] if playing and me["phase"] == "question" else None
    return {
        "status": state["status"],
        "seconds_left": max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds())) if playing else None,
        "players": [{k: p[k] for k in ("pid", "name", "bot", "left", "gold", "shield", "right")} for p in state["players"]],
        "log": state.get("log", []),
        "winner": winner(state) if state["status"] == "done" else None,
        "me": {"pid": me["pid"], "phase": me["phase"], "last": me["last"],
               "question": q and {"id": q["id"], "prompt": q["prompt"], "options": q["options"]}},
    }
