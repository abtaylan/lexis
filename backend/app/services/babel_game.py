"""
backend/app/services/babel_game.py

B2 "Babil Düellosu": iki oyuncu farklı dil öğrenir; aynı kavramı kendi dilinde yazarak yarışır.
Saf kurallar (durum makinesi + cevap karşılaştırma); veritabanı erişimi yok.
"""

import random
import re
import unicodedata
from datetime import datetime, timedelta

ROUNDS = 10
QUESTION_SECS = 25
REVEAL_SECS = 5
HINT_AFTER = 12
FIRST_POINTS = 15
SECOND_POINTS = 10
MIN_LEAGUE_ROUNDS = 3
BOT_NAME = "Lexo"
BOT_HIT = 0.6
BOT_DELAY = (7.0, 20.0)

_LATIN = {"tr", "en", "de", "fr", "es", "it", "pt", "nl"}
_ARTICLES = {
    "en": r"(to|a|an|the)\s+",
    "de": r"(der|die|das|ein|eine|sich)\s+",
    "fr": r"((le|la|les|un|une|des|se)\s+|l['’]|s['’])",
    "es": r"(el|la|los|las|un|una)\s+",
    "it": r"((il|lo|la|i|gli|le|un|uno|una)\s+|l['’]|un['’])",
    "pt": r"(o|a|os|as|um|uma)\s+",
    "nl": r"(de|het|een)\s+",
}
_BRACKETS = re.compile(r"\[[^\]]*\]|\([^)]*\)|（[^）]*）|【[^】]*】")
_SPLIT = re.compile(r"[,;/|、，；،؛]")
_EDGE = " \t\n.!?¿¡\"'“”‘’~～…·。！？-"


def pieces(raw: str) -> list[str]:
    """Anlam metnini seçeneklere böler; köşeli/normal parantez açıklamaları atılır."""
    text = _BRACKETS.sub(" ", unicodedata.normalize("NFKC", raw or ""))
    out = [" ".join(p.split()).strip(_EDGE) for p in _SPLIT.split(text)]
    return [p for p in out if p]


def display(raw: str) -> str:
    return ", ".join(pieces(raw)[:3])


def fold(text: str, lang: str) -> str:
    """Karşılaştırma biçimi: büyük/küçük harf, artikel, aksan ve yazım farkları yok sayılır."""
    s = unicodedata.normalize("NFKC", text or "")
    if lang == "tr":
        s = s.replace("I", "ı").replace("İ", "i")
    s = " ".join(s.casefold().split()).strip(_EDGE)
    article = _ARTICLES.get(lang)
    if article:
        s = re.sub(rf"^{article}(?=\S)", "", s)
    if lang in _LATIN or lang == "ar":
        s = "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")
    if lang == "tr":
        s = s.replace("ı", "i")
    elif lang == "ru":
        s = s.replace("ё", "е")
    elif lang == "ar":
        s = re.sub(r"^ال(?=..)", "", s.replace("ـ", "").replace("ى", "ي"))
    elif lang == "ja":
        s = "".join(chr(ord(ch) - 0x60) if "ァ" <= ch <= "ヶ" else ch for ch in s)
        s = re.sub(r"^を", "", s)
    if lang in ("ja", "zh", "ko"):
        s = s.replace(" ", "")
    return s


def accepted(raws: list[str], lang: str) -> list[str]:
    out: list[str] = []
    for raw in raws:
        for p in pieces(raw):
            f = fold(p, lang)
            if f and f not in out:
                out.append(f)
            if lang == "ja" and f.endswith("する") and len(f) > 3 and f[:-2] not in out:
                out.append(f[:-2])
    return out


def is_correct(text: str, lang: str, answers: list[str]) -> bool:
    return fold(text, lang) in answers


def hint(word: str, lang: str) -> str:
    first = pieces(word)[0] if pieces(word) else word
    article = _ARTICLES.get(lang)
    if article:
        first = re.sub(rf"^{article}(?=\S)", "", first, flags=re.IGNORECASE)
    return " ".join([first[:1]] + ["_" if ch != " " else " " for ch in first[1:]]) if first else ""


def new_player(pid: str, user_id: str | None, name: str, lang: str, native: str, bot: bool = False) -> dict:
    return {"pid": pid, "user_id": user_id, "name": name, "lang": lang, "native": native, "bot": bot,
            "score": 0, "correct": 0, "left": False}


def prompt_lang(player: dict) -> str:
    """Soru ana dilde gösterilir; ana dil öğrenilen dille aynıysa cevap görünmesin diye başka dil."""
    if player["native"] != player["lang"]:
        return player["native"]
    return "en" if player["lang"] != "en" else "tr"


def active(state: dict) -> list[dict]:
    return [p for p in state["players"] if not p["left"]]


def start_question(state: dict, idx: int, now: datetime, rng: random.Random | None = None) -> None:
    rng = rng or random.Random()
    state.update(status="question", round=idx, solved=[], started=now.isoformat(),
                 deadline=(now + timedelta(seconds=QUESTION_SECS)).isoformat(), bot_at=None)
    if any(p["bot"] for p in state["players"]) and rng.random() < BOT_HIT:
        state["bot_at"] = (now + timedelta(seconds=rng.uniform(*BOT_DELAY))).isoformat()


def solve(state: dict, pid: str) -> None:
    if pid in state["solved"]:
        return
    player = next(p for p in state["players"] if p["pid"] == pid)
    player["score"] += FIRST_POINTS if not state["solved"] else SECOND_POINTS
    player["correct"] += 1
    state["solved"].append(pid)


def winner(state: dict) -> str | None:
    """Kalan tek oyuncu ya da yüksek puan; eşitlikte kimse."""
    left = active(state)
    if len(left) == 1:
        return left[0]["pid"]
    ranked = sorted(left, key=lambda p: p["score"], reverse=True)
    if len(ranked) < 2 or ranked[0]["score"] == ranked[1]["score"]:
        return None
    return ranked[0]["pid"]


def tick(state: dict, now: datetime, rng: random.Random | None = None) -> None:
    """Süreye bağlı geçişler; okuma sırasında çağrılır."""
    if state["status"] in ("lobby", "done"):
        return
    if len(active(state)) < 2:
        state.update(status="done", deadline=None)
        return
    if state["status"] == "question":
        bot = next((p for p in active(state) if p["bot"]), None)
        if bot and state.get("bot_at") and now >= datetime.fromisoformat(state["bot_at"]):
            solve(state, bot["pid"])
        everyone = all(p["pid"] in state["solved"] for p in active(state))
        if everyone or now >= datetime.fromisoformat(state["deadline"]):
            state.update(status="reveal", deadline=(now + timedelta(seconds=REVEAL_SECS)).isoformat())
    elif state["status"] == "reveal" and now >= datetime.fromisoformat(state["deadline"]):
        if state["round"] + 1 >= len(state["questions"]):
            state.update(status="done", deadline=None)
        else:
            start_question(state, state["round"] + 1, now, rng)


def view(state: dict, me: dict, now: datetime) -> dict:
    status = state["status"]
    q = state["questions"][state["round"]] if status in ("question", "reveal") and state["questions"] else None
    seconds = None
    if status == "question":
        seconds = max(0, int((datetime.fromisoformat(state["deadline"]) - now).total_seconds() + 0.999))
    show_hint = bool(q) and status == "question" and QUESTION_SECS - seconds >= HINT_AFTER
    return {
        "status": status,
        "round": state.get("round", 0),
        "total": len(state["questions"]) or ROUNDS,
        "seconds_left": seconds,
        "prompt": q["shown"][prompt_lang(me)] if q else None,
        "hint": hint(q["shown"][me["lang"]], me["lang"]) if show_hint else None,
        "answers": {p["lang"]: q["shown"][p["lang"]] for p in state["players"]} if q and status == "reveal" else {},
        "solved": state.get("solved", []),
        "winner": winner(state) if status == "done" else None,
        "me": {"pid": me["pid"], "lang": me["lang"]},
        "players": [{k: p[k] for k in ("pid", "name", "lang", "bot", "score", "correct", "left")} for p in state["players"]],
    }
