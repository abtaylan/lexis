"""
backend/app/services/lava_game.py

B8 "Lav Kaçışı": tüm oda ortak. Herkes kendi sorusunu çözer; doğru cevap ortak kuleyi
yükseltir, yanlış cevap lavı yükseltir, lav zamanla da yükselir. Kule hedef kata
ulaşırsa oda kazanır, lav kuleye yetişirse ya da süre biterse kaybeder.
Saf durum makinesi; veritabanı erişimi yok.
"""

import random
from datetime import datetime, timedelta

MAX_PLAYERS = 12
MAX_BOTS = 6
START_HEIGHT = 5
FLOORS_PER_PLAYER = 15
LAVA_SECS = 16.0  # tek oyuncuda bir kat lav süresi; oyuncu sayısına bölünür
GAME_SECS = 420
BOT_EVERY = (5, 8)
BOT_RIGHT = 0.8


def new_player(pid: str, user_id: str | None, name: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "bot": bot, "left": False,
            "q": None, "last": None, "right": 0, "wrong": 0, "next": None}


def _question(state: dict, p: dict, rng: random.Random) -> None:
    deck = state["deck"]
    old = p["q"] or {}
    word, meaning = rng.choice([c for c in deck if c[0] != old.get("prompt")])
    options = [meaning, *rng.sample([m for _, m in deck if m != meaning], 3)]
    rng.shuffle(options)
    p["q"] = {"qn": old.get("qn", 0) + 1, "prompt": word, "options": options, "answer": meaning}


def _lava_step(state: dict) -> timedelta:
    active = sum(1 for p in state["players"] if not p["left"])
    return timedelta(seconds=LAVA_SECS / max(1, active))


def start(state: dict, deck: list, now: datetime, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    for i in range(state["bots"]):
        if len(state["players"]) >= MAX_PLAYERS:
            break
        state["players"].append(new_player(f"bot{i}", None, "Lexo" if i == 0 else f"Lexo {i + 1}", bot=True))
    state.update(status="play", deck=deck, won=None, height=START_HEIGHT, lava=0,
                 goal=START_HEIGHT + FLOORS_PER_PLAYER * len(state["players"]),
                 deadline=(now + timedelta(seconds=GAME_SECS)).isoformat())
    state["lava_at"] = (now + _lava_step(state)).isoformat()
    for p in state["players"]:
        if p["bot"]:
            p["next"] = (now + timedelta(seconds=rng.randint(*BOT_EVERY))).isoformat()
        else:
            _question(state, p, rng)


def _check(state: dict) -> None:
    if state["height"] >= state["goal"]:
        state.update(status="done", won=True)
    elif state["lava"] >= state["height"]:
        state.update(status="done", won=False)


def _score(state: dict, p: dict, ok: bool) -> None:
    p["right" if ok else "wrong"] += 1
    state["height" if ok else "lava"] += 1
    _check(state)


def answer(state: dict, p: dict, qn: int, choice: int, rng: random.Random | None = None) -> None:
    q = p["q"]
    if state["status"] != "play" or not q or q["qn"] != qn or not 0 <= choice < len(q["options"]):
        return
    ok = q["options"][choice] == q["answer"]
    p["last"] = {"qn": qn, "ok": ok, "prompt": q["prompt"], "answer": q["answer"]}
    _score(state, p, ok)
    if state["status"] == "play":
        _question(state, p, rng or random.Random())


def tick(state: dict, now: datetime, rng: random.Random | None = None) -> None:
    """Zamanı gelen lav yükselişlerini ve bot cevaplarını sırayla işler."""
    if state["status"] != "play":
        return
    rng = rng or random.Random()
    deadline = datetime.fromisoformat(state["deadline"])
    end = min(now, deadline)
    while state["status"] == "play":
        lava_at = datetime.fromisoformat(state["lava_at"])
        bots = [p for p in state["players"] if p["bot"]]
        bot = min(bots, key=lambda p: datetime.fromisoformat(p["next"])) if bots else None
        bot_at = datetime.fromisoformat(bot["next"]) if bot else None
        if bot_at and bot_at < lava_at:
            if bot_at > end:
                break
            _score(state, bot, rng.random() < BOT_RIGHT)
            bot["next"] = (bot_at + timedelta(seconds=rng.randint(*BOT_EVERY))).isoformat()
        else:
            if lava_at > end:
                break
            state["lava"] += 1
            state["lava_at"] = (lava_at + _lava_step(state)).isoformat()
            _check(state)
    if state["status"] == "play" and now >= deadline:
        state.update(status="done", won=False)


def view(state: dict, me: dict, now: datetime) -> dict:
    live = state["status"] == "play"
    q = me["q"] if live else None
    return {
        "status": state["status"], "bots": state["bots"], "won": state.get("won"),
        "height": state.get("height", START_HEIGHT), "lava": state.get("lava", 0), "goal": state.get("goal", 0),
        "seconds_left": max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds())) if live else None,
        "players": [{k: p[k] for k in ("pid", "name", "bot", "left", "right", "wrong")} for p in state["players"]],
        "me": {"pid": me["pid"], "last": me["last"],
               "question": q and {"qn": q["qn"], "prompt": q["prompt"], "options": q["options"]}},
    }
