"""
backend/app/services/arena_game.py

B3 "Kelime Arenası" kuralları. Veritabanından bağımsız saf durum makinesi:
lobby -> question -> reveal -> (question ...) -> done.
survival: 3 can; yanlış ya da cevapsız = 1 can gider; tek kişi kalınca biter.
race: doğru +10, o turda ilk doğru bilene +5; 50 puana ilk ulaşan kazanır.
"""

import random
from datetime import UTC, datetime, timedelta

QUESTION_SECONDS = 15
REVEAL_SECONDS = 5
MAX_QUESTIONS = 30
MAX_PLAYERS = 8
MAX_BOTS = 3
LIVES = 3
TARGET = 50
RIGHT_POINTS = 10
FIRST_BONUS = 5
BOT_CORRECT_CHANCE = 0.65
BOT_NAMES = ["Lexo", "Lexa", "Kâmil"]
MODES = ("survival", "race")


def new_player(pid: str, user_id: str | None, name: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "bot": bot, "score": 0, "correct": 0,
            "lives": LIVES, "left": False}


def alive(state: dict) -> list[dict]:
    return [p for p in state["players"] if not p["left"] and (state["mode"] == "race" or p["lives"] > 0)]


def active_humans(state: dict) -> list[dict]:
    return [p for p in state["players"] if not p["bot"] and not p["left"]]


def start_question(state: dict, index: int, now: datetime) -> None:
    state["round"] = index
    state["status"] = "question"
    state["started"] = now.isoformat()
    state["deadline"] = (now + timedelta(seconds=QUESTION_SECONDS)).isoformat()
    state["answers"] = {}
    # Botların cevabı ve "düşünme süresi" tur başında belirlenir.
    answer = state["questions"][index]["answer"]
    options = state["questions"][index]["options"]
    state["bots"] = {}
    for p in alive(state):
        if p["bot"]:
            right = random.random() < BOT_CORRECT_CHANCE
            pick = answer if right else random.choice([i for i in range(len(options)) if i != answer])
            state["bots"][p["pid"]] = [pick, round(random.uniform(3, 10), 2)]


def answer(state: dict, pid: str, option: int, now: datetime) -> None:
    elapsed = (now - datetime.fromisoformat(state["started"])).total_seconds()
    state["answers"][pid] = [option, round(elapsed, 2)]


def _resolve(state: dict, now: datetime) -> None:
    right = state["questions"][state["round"]]["answer"]
    answers = {**state["bots"], **state["answers"]}
    playing = alive(state)
    correct = [p for p in playing if answers.get(p["pid"], [None])[0] == right]
    first = min(correct, key=lambda p: answers[p["pid"]][1], default=None)
    for p in playing:
        ok = p in correct
        if ok:
            p["correct"] += 1
            p["score"] += RIGHT_POINTS + (FIRST_BONUS if state["mode"] == "race" and p["pid"] == first["pid"] else 0)
        elif state["mode"] == "survival":
            p["lives"] -= 1
    state["last"] = {p["pid"]: p in correct for p in playing}
    state["status"] = "reveal"
    state["deadline"] = (now + timedelta(seconds=REVEAL_SECONDS)).isoformat()


def ranking(state: dict) -> list[dict]:
    def key(p: dict) -> tuple:
        if state["mode"] == "survival":
            return (not p["left"], p["lives"], p["score"])
        return (not p["left"], p["score"])

    return sorted(state["players"], key=key, reverse=True)


def is_over(state: dict) -> bool:
    if state["round"] + 1 >= len(state["questions"]):
        return True
    if not any(not p["bot"] for p in alive(state)):  # oynayan insan kalmadı
        return True
    if state["mode"] == "survival":
        return len(alive(state)) <= 1
    return any(p["score"] >= TARGET for p in state["players"])


def tick(state: dict, now: datetime | None = None) -> None:
    now = now or datetime.now(UTC)
    status = state["status"]
    if status not in ("question", "reveal"):
        return
    expired = now >= datetime.fromisoformat(state["deadline"])
    if status == "question":
        humans = [p for p in alive(state) if not p["bot"]]
        if expired or all(p["pid"] in state["answers"] for p in humans):
            _resolve(state, now)
    elif expired:
        if is_over(state):
            state["status"] = "done"
            state["deadline"] = None
        else:
            start_question(state, state["round"] + 1, now)


def view(state: dict, me: dict, now: datetime | None = None) -> dict:
    """Oyuncuya gösterilen hâl: soru açıkken doğru cevap gizlidir."""
    now = now or datetime.now(UTC)
    status = state["status"]
    pid = me["pid"]
    left = None
    if state.get("deadline"):
        left = max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds()))
    players = ranking(state) if status == "done" else state["players"]
    out = {
        "status": status, "mode": state["mode"], "round": state.get("round", 0), "seconds_left": left,
        "word": None, "options": [], "answer": None,
        "me": {"pid": pid, "host": False, "pick": None},
        "players": [
            {"pid": p["pid"], "name": p["name"], "bot": p["bot"], "score": p["score"], "correct": p["correct"],
             "lives": max(0, p["lives"]), "left": p["left"],
             "last": state.get("last", {}).get(p["pid"]) if status == "reveal" else None}
            for p in players
        ],
    }
    if status in ("question", "reveal"):
        q = state["questions"][state["round"]]
        out["word"] = q["word"]
        out["options"] = q["options"]
        mine = state["answers"].get(pid)
        out["me"]["pick"] = mine[0] if mine else None
        if status == "reveal":
            out["answer"] = q["answer"]
    return out
