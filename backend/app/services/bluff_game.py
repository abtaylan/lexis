"""
backend/app/services/bluff_game.py

B1 "Kandır Beni" oyun kuralları (26 Aralık 2026). Veritabanından bağımsız saf durum makinesi:
lobby -> write -> vote -> reveal -> (write ...) -> done.
Puan: doğru anlamı bulan +2; sahte anlamına kanan her oyuncu için yazara +1.
"""

import random
import re
import unicodedata
from datetime import UTC, datetime, timedelta
from difflib import SequenceMatcher

WRITE_SECONDS = 90
VOTE_SECONDS = 60
REVEAL_SECONDS = 20
MAX_PLAYERS = 8
MAX_BOTS = 3
CORRECT_POINTS = 2
FOOL_POINTS = 1
BOT_CORRECT_CHANCE = 0.35
MIN_OPTIONS = 4
BOT_NAMES = ["Lexo", "Lexa", "Kâmil"]

_URL_OR_CONTACT = re.compile(r"(https?://|www\.|\S+@\S+\.\w+|\d[\d\s-]{7,}\d)", re.IGNORECASE)


def normalize(text: str) -> str:
    t = unicodedata.normalize("NFKC", text or "").casefold()
    return " ".join("".join(ch if ch.isalnum() else " " for ch in t).split())


def clean_fake(text: str) -> str | None:
    """Sahte anlam kabul edilebilir mi: 1-160 karakter, bağlantı/iletişim bilgisi yok."""
    t = " ".join((text or "").split())
    if not normalize(t) or len(t) > 160 or _URL_OR_CONTACT.search(t):
        return None
    return t


def too_close(fake: str, answer: str) -> bool:
    a, b = normalize(fake), normalize(answer)
    return a == b or SequenceMatcher(None, a, b).ratio() >= 0.85


def new_player(pid: str, user_id: str | None, name: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "bot": bot, "score": 0, "fooled": 0, "correct": 0, "left": False}


def active_humans(state: dict) -> list[dict]:
    return [p for p in state["players"] if not p["bot"] and not p["left"]]


def _deadline(now: datetime, seconds: int) -> str:
    return (now + timedelta(seconds=seconds)).isoformat()


def start_round(state: dict, index: int, now: datetime) -> None:
    rnd = state["rounds"][index]
    state["round"] = index
    state["status"] = "write"
    state["deadline"] = _deadline(now, WRITE_SECONDS)
    state["votes"] = {}
    state["options"] = []
    bots = [p for p in state["players"] if p["bot"]]
    state["fakes"] = {p["pid"]: text for p, text in zip(bots, rnd["decoys"], strict=False)}


def _open_vote(state: dict, now: datetime) -> None:
    rnd = state["rounds"][state["round"]]
    groups: dict[str, dict] = {}
    for pid, text in state["fakes"].items():
        g = groups.setdefault(normalize(text), {"text": text, "authors": [], "truth": False})
        g["authors"].append(pid)
    groups.pop(normalize(rnd["answer"]), None)
    options = [*groups.values(), {"text": rnd["answer"], "authors": [], "truth": True}]
    used = {normalize(o["text"]) for o in options}
    for text in rnd["decoys"]:  # az oyuncuda seçenek sayısını tamamla (sahipsiz sahte)
        if len(options) >= MIN_OPTIONS:
            break
        if normalize(text) not in used:
            used.add(normalize(text))
            options.append({"text": text, "authors": [], "truth": False})
    random.shuffle(options)
    state["options"] = [{"id": str(i), **o} for i, o in enumerate(options)]
    state["status"] = "vote"
    state["deadline"] = _deadline(now, VOTE_SECONDS)


def _close_vote(state: dict, now: datetime) -> None:
    for p in state["players"]:
        if p["bot"]:
            choices = [o for o in state["options"] if p["pid"] not in o["authors"]]
            truth = [o for o in choices if o["truth"]]
            wrong = [o for o in choices if not o["truth"]] or truth
            pick = truth[0] if truth and random.random() < BOT_CORRECT_CHANCE else random.choice(wrong)
            state["votes"][p["pid"]] = pick["id"]
    players = {p["pid"]: p for p in state["players"]}
    options = {o["id"]: o for o in state["options"]}
    for pid, oid in state["votes"].items():
        opt = options[oid]
        if opt["truth"]:
            players[pid]["score"] += CORRECT_POINTS
            players[pid]["correct"] += 1
            continue
        for author in opt["authors"]:
            if author != pid:
                players[author]["score"] += FOOL_POINTS
                players[author]["fooled"] += 1
    state["status"] = "reveal"
    state["deadline"] = _deadline(now, REVEAL_SECONDS)


def advance(state: dict, now: datetime) -> None:
    if state["status"] != "reveal":
        return
    nxt = state["round"] + 1
    if nxt >= len(state["rounds"]):
        state["status"] = "done"
        state["deadline"] = None
    else:
        start_round(state, nxt, now)


def tick(state: dict, now: datetime | None = None) -> None:
    """Süresi dolan ya da herkesin oynadığı aşamayı ilerletir."""
    now = now or datetime.now(UTC)
    status = state["status"]
    if status not in ("write", "vote", "reveal"):
        return
    expired = now >= datetime.fromisoformat(state["deadline"])
    humans = active_humans(state)
    if status == "write" and (expired or all(p["pid"] in state["fakes"] for p in humans)):
        _open_vote(state, now)
    elif status == "vote" and (expired or all(p["pid"] in state["votes"] for p in humans)):
        _close_vote(state, now)
    elif status == "reveal" and expired:
        advance(state, now)


def view(state: dict, me: dict, is_host: bool, now: datetime | None = None) -> dict:
    """Oyuncuya gösterilecek hâl: oylama bitmeden doğru cevap ve yazarlar gizlidir."""
    now = now or datetime.now(UTC)
    status = state["status"]
    pid = me["pid"]
    names = {p["pid"]: p["name"] for p in state["players"]}
    done_map = state.get("fakes", {}) if status == "write" else state.get("votes", {})
    left = None
    if state.get("deadline"):
        left = max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds()))
    out = {
        "status": status,
        "lang": state["lang"],
        "round": state.get("round", 0),
        "total": state["total"],
        "seconds_left": left,
        "word": None,
        "me": {"pid": pid, "host": is_host, "fake": None, "vote": None},
        "players": [
            {"pid": p["pid"], "name": p["name"], "bot": p["bot"], "score": p["score"], "fooled": p["fooled"],
             "correct": p["correct"], "left": p["left"],
             "done": status in ("write", "vote") and (p["pid"] in done_map or (p["bot"] and status == "vote"))}
            for p in state["players"]
        ],
        "options": [],
    }
    if status in ("write", "vote", "reveal"):
        out["word"] = state["rounds"][state["round"]]["word"]
        out["me"]["fake"] = state["fakes"].get(pid)
        out["me"]["vote"] = state["votes"].get(pid)
    if status == "vote":
        out["options"] = [{"id": o["id"], "text": o["text"], "mine": pid in o["authors"]} for o in state["options"]]
    if status == "reveal":
        out["options"] = [
            {"id": o["id"], "text": o["text"], "mine": pid in o["authors"], "truth": o["truth"],
             "authors": [names[a] for a in o["authors"]],
             "voters": [names[v] for v, oid in state["votes"].items() if oid == o["id"]]}
            for o in state["options"]
        ]
    return out
