"""
backend/app/services/teamlive_game.py

B6 "Takım Canlı": takımlar aynı anda kendi zincirini kurar. Takımın sorusu herkese
görünür ama şıklar üyelere dağıtılır; doğru şık yalnız bir kişidedir. Doğru dokunuş
zinciri uzatır, yanlış dokunuş sıfırlar. Saf durum makinesi; veritabanı erişimi yok.
"""

import random
from datetime import datetime, timedelta

MAX_PLAYERS = 12
MAX_BOTS = 6
TARGET = 10
GAME_SECS = 300
BOT_EVERY = (4, 7)
BOT_RIGHT = 0.8  # doğru şık bottaysa doğru dokunma olasılığı


def new_player(pid: str, user_id: str | None, name: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "bot": bot, "left": False, "team": None,
            "options": [], "right": 0, "wrong": 0, "next": None}


def playing(state: dict) -> list[dict]:
    return [p for p in state["players"] if not p.get("teacher")]


def _members(state: dict, team: int) -> list[dict]:
    return [p for p in state["players"] if p["team"] == team and not p["left"]]


def _question(state: dict, team: dict, rng: random.Random) -> None:
    members = _members(state, team["id"])
    if not members:
        return
    deck = state["deck"]
    word, meaning = rng.choice([c for c in deck if c[0] != team.get("prompt")])
    each = 4 if len(members) == 1 else 3
    others = [m for _, m in deck if m != meaning]
    pool = [meaning, *rng.sample(others, min(len(others), each * len(members) - 1))]
    rest = pool[1:]
    holder = rng.randrange(len(members))
    for i, p in enumerate(members):
        take = each - 1 if i == holder else each
        p["options"], rest = rest[:take], rest[take:]
        if i == holder:
            p["options"].append(meaning)
        rng.shuffle(p["options"])
    team.update(prompt=word, answer=meaning, qn=team.get("qn", 0) + 1)


def start(state: dict, deck: list, now: datetime, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    for i in range(state["bots"]):
        if len(playing(state)) >= MAX_PLAYERS:
            break
        state["players"].append(new_player(f"bot{i}", None, "Lexo" if i == 0 else f"Lexo {i + 1}", bot=True))
    people = playing(state)
    rng.shuffle(people)
    count = max(1, min(state["team_count"], len(people)))
    for i, p in enumerate(people):
        p["team"] = i % count
        if p["bot"]:
            p["next"] = (now + timedelta(seconds=rng.randint(*BOT_EVERY))).isoformat()
    state.update(status="play", deck=deck, winner=None, deadline=(now + timedelta(seconds=GAME_SECS)).isoformat(),
                 teams=[{"id": i, "chain": 0, "best": 0, "mistake": None} for i in range(count)])
    for team in state["teams"]:
        _question(state, team, rng)


def answer(state: dict, p: dict, qn: int, choice: int, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    if state["status"] != "play" or p["team"] is None:
        return
    team = state["teams"][p["team"]]
    if team["qn"] != qn or not 0 <= choice < len(p["options"]):
        return  # takım arkadaşı bu soruyu çoktan geçmiş
    if p["options"][choice] == team["answer"]:
        p["right"] += 1
        team["chain"] += 1
        team["best"] = max(team["best"], team["chain"])
        team["mistake"] = None
        if team["chain"] >= TARGET:
            state.update(status="done", winner=team["id"])
            return
    else:
        p["wrong"] += 1
        team["chain"] = 0
        team["mistake"] = {"by": p["pid"], "prompt": team["prompt"], "answer": team["answer"]}
    _question(state, team, rng)


def leave(state: dict, p: dict, rng: random.Random | None = None) -> None:
    """Oyun sırasında ayrılan: doğru şık onda kalmasın diye takıma yeni soru."""
    p["left"] = True
    if state["status"] == "play" and p["team"] is not None:
        _question(state, state["teams"][p["team"]], rng or random.Random())


def _leader(state: dict) -> int | None:
    def key(team: dict) -> tuple[int, int]:
        return team["best"], sum(p["right"] for p in state["players"] if p["team"] == team["id"])

    ranked = sorted(state["teams"], key=key, reverse=True)
    if key(ranked[0])[1] == 0 or (len(ranked) > 1 and key(ranked[0]) == key(ranked[1])):
        return None
    return ranked[0]["id"]


def tick(state: dict, now: datetime, rng: random.Random | None = None) -> None:
    if state["status"] != "play":
        return
    rng = rng or random.Random()
    deadline = datetime.fromisoformat(state["deadline"])
    bots = [p for p in state["players"] if p["bot"]]
    while state["status"] == "play" and bots:
        bot = min(bots, key=lambda p: datetime.fromisoformat(p["next"]))
        at = datetime.fromisoformat(bot["next"])
        if at > min(now, deadline):
            break
        team = state["teams"][bot["team"]]
        if team["answer"] in bot["options"] and rng.random() < BOT_RIGHT:
            answer(state, bot, team["qn"], bot["options"].index(team["answer"]), rng)
        elif rng.random() < 0.03 and team["answer"] not in bot["options"]:
            answer(state, bot, team["qn"], rng.randrange(len(bot["options"])), rng)
        bot["next"] = (at + timedelta(seconds=rng.randint(*BOT_EVERY))).isoformat()
    if state["status"] == "play" and now >= deadline:
        state.update(status="done", winner=_leader(state))


def view(state: dict, me: dict, now: datetime) -> dict:
    live = state["status"] == "play"
    team = state["teams"][me["team"]] if live and me["team"] is not None else None
    return {
        "status": state["status"], "target": TARGET, "team_count": state["team_count"], "bots": state["bots"],
        "seconds_left": max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds())) if live else None,
        "players": [{k: p.get(k) for k in ("pid", "name", "bot", "left", "team", "teacher", "right", "wrong")} for p in state["players"]],
        "teams": [{"id": t["id"], "chain": t["chain"], "best": t["best"], "mistake": t["mistake"]} for t in state.get("teams", [])],
        "winner": state.get("winner"),
        "me": {"pid": me["pid"], "team": me["team"], "teacher": bool(me.get("teacher")),
               "question": team and {"qn": team["qn"], "prompt": team["prompt"], "options": me["options"]}},
    }
